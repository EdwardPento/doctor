from __future__ import annotations

import os
import re
from typing import Literal

from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel, Field

from doctor_ai.providers.ollama import OllamaProvider, OllamaUnavailable

MODEL_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$")


class MessageInput(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=12_000)


class ChatInput(BaseModel):
    model: str = Field(min_length=1, max_length=128)
    message: str = Field(min_length=1, max_length=12_000)
    history: list[MessageInput] = Field(default_factory=list, max_length=40)


class ChatOutput(BaseModel):
    model: str
    response: str


def create_app(provider: OllamaProvider | None = None) -> FastAPI:
    app = FastAPI(title="DOCTOR AI Local API", version="0.1.0", docs_url="/api/docs")
    app.state.ollama = provider or OllamaProvider(
        base_url=os.getenv("DOCTOR_AI_OLLAMA_URL", "http://127.0.0.1:11434"),
        timeout=float(os.getenv("DOCTOR_AI_OLLAMA_TIMEOUT", "180")),
    )
    @app.get("/api/health")
    async def health(request: Request) -> dict[str, object]:
        connected = await request.app.state.ollama.health()
        return {
            "ok": True,
            "ollama": "connected" if connected else "disconnected",
        }

    @app.get("/api/models")
    async def models(request: Request) -> dict[str, list[dict[str, object]]]:
        try:
            return {"models": await request.app.state.ollama.list_models()}
        except OllamaUnavailable as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc

    @app.post("/api/chat", response_model=ChatOutput)
    async def chat(body: ChatInput, request: Request) -> ChatOutput:
        if not MODEL_NAME.fullmatch(body.model):
            raise HTTPException(status_code=422, detail="Invalid model name.")
        provider_instance: OllamaProvider = request.app.state.ollama
        conversation = [item.model_dump() for item in body.history]
        conversation.append({"role": "user", "content": body.message})
        try:
            response = await provider_instance.chat(body.model, conversation)
        except OllamaUnavailable as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc
        return ChatOutput(model=body.model, response=response)

    return app


app = create_app()
