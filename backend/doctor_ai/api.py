from __future__ import annotations

import json
import os
import re
from collections.abc import AsyncIterator
from typing import Literal

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from doctor_ai.providers.base import LLMProvider
from doctor_ai.providers.ollama import OllamaProvider, OllamaUnavailable

MODEL_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$")


class MessageInput(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=12_000)


class GenerationOptions(BaseModel):
    temperature: float = Field(default=0.7, ge=0, le=2)
    num_ctx: int = Field(default=8192, ge=256, le=32768)
    num_predict: int = Field(default=1024, ge=1, le=8192)


class ChatInput(BaseModel):
    model: str = Field(min_length=1, max_length=128)
    message: str = Field(min_length=1, max_length=12_000)
    history: list[MessageInput] = Field(default_factory=list, max_length=40)
    system_prompt: str = Field(default="", max_length=4_000)
    options: GenerationOptions = Field(default_factory=GenerationOptions)


class ChatOutput(BaseModel):
    model: str
    response: str


def build_messages(body: ChatInput) -> list[dict[str, str]]:
    messages: list[dict[str, str]] = []
    if body.system_prompt.strip():
        messages.append({"role": "system", "content": body.system_prompt.strip()})
    messages.extend(item.model_dump() for item in body.history)
    messages.append({"role": "user", "content": body.message})
    return messages


def create_app(provider: LLMProvider | None = None) -> FastAPI:
    app = FastAPI(title="DOCTOR AI Local API", version="0.1.0", docs_url="/api/docs")
    app.state.provider = provider or OllamaProvider(
        base_url=os.getenv("DOCTOR_AI_OLLAMA_URL", "http://127.0.0.1:11434"),
        timeout=float(os.getenv("DOCTOR_AI_OLLAMA_TIMEOUT", "180")),
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            origin.strip()
            for origin in os.getenv(
                "DOCTOR_AI_ALLOWED_ORIGINS",
                "http://localhost:3000,http://127.0.0.1:3000",
            ).split(",")
            if origin.strip()
        ],
        allow_credentials=False,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )

    @app.get("/api/health")
    async def health(request: Request) -> dict[str, object]:
        connected = await request.app.state.provider.health()
        return {
            "ok": True,
            "ollama": "connected" if connected else "disconnected",
        }

    @app.get("/api/models")
    async def models(request: Request) -> dict[str, list[dict[str, object]]]:
        try:
            return {"models": await request.app.state.provider.list_models()}
        except OllamaUnavailable as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc

    @app.post("/api/chat", response_model=ChatOutput)
    async def chat(body: ChatInput, request: Request) -> ChatOutput:
        if not MODEL_NAME.fullmatch(body.model):
            raise HTTPException(status_code=422, detail="Invalid model name.")
        try:
            response = await request.app.state.provider.chat(
                body.model,
                build_messages(body),
                options=body.options.model_dump(),
            )
        except OllamaUnavailable as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc
        return ChatOutput(model=body.model, response=response)

    @app.post("/api/chat/stream")
    async def stream_chat(body: ChatInput, request: Request) -> StreamingResponse:
        if not MODEL_NAME.fullmatch(body.model):
            raise HTTPException(status_code=422, detail="Invalid model name.")
        provider_instance: LLMProvider = request.app.state.provider
        messages = build_messages(body)
        options = body.options.model_dump()

        async def events() -> AsyncIterator[str]:
            try:
                async for token in provider_instance.stream_chat(body.model, messages, options=options):
                    event = json.dumps({"type": "token", "text": token}, ensure_ascii=False)
                    yield f"data: {event}\n\n"
                yield 'data: {"type":"done"}\n\n'
            except OllamaUnavailable as exc:
                event = json.dumps({"type": "error", "message": str(exc)}, ensure_ascii=False)
                yield f"data: {event}\n\n"

        return StreamingResponse(
            events(),
            media_type="text/event-stream",
            headers={"Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no"},
        )

    return app


app = create_app()
