from __future__ import annotations

from typing import Any
from urllib.parse import urlparse

import httpx


class OllamaUnavailable(RuntimeError):
    """Raised when the local Ollama service cannot be reached."""


class OllamaProvider:
    def __init__(self, base_url: str = "http://127.0.0.1:11434", timeout: float = 180.0) -> None:
        parsed = urlparse(base_url)
        if parsed.scheme not in {"http", "https"} or parsed.hostname not in {"localhost", "127.0.0.1", "::1"}:
            raise ValueError("Ollama must use a local loopback address.")
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    async def _request(self, method: str, path: str, **kwargs: Any) -> dict[str, Any]:
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.request(method, f"{self.base_url}{path}", **kwargs)
                response.raise_for_status()
                payload = response.json()
                if not isinstance(payload, dict):
                    raise ValueError("Ollama returned a non-object response.")
                return payload
        except (httpx.HTTPError, ValueError) as exc:
            raise OllamaUnavailable("Ollama is unavailable. Start Ollama and retry.") from exc

    async def health(self) -> bool:
        try:
            await self._request("GET", "/api/tags")
            return True
        except OllamaUnavailable:
            return False

    async def list_models(self) -> list[dict[str, Any]]:
        payload = await self._request("GET", "/api/tags")
        raw_models = payload.get("models", [])
        if not isinstance(raw_models, list):
            raise OllamaUnavailable("Ollama returned an unexpected model list.")
        return [
            {
                "name": model.get("name", ""),
                "size": model.get("size", 0),
                "modified_at": model.get("modified_at"),
            }
            for model in raw_models
            if isinstance(model, dict) and isinstance(model.get("name"), str)
        ]

    async def chat(self, model: str, messages: list[dict[str, str]]) -> str:
        payload = await self._request(
            "POST",
            "/api/chat",
            json={"model": model, "messages": messages, "stream": False},
        )
        message = payload.get("message")
        answer = message.get("content") if isinstance(message, dict) else None
        if not isinstance(answer, str):
            raise OllamaUnavailable("Ollama returned an unexpected response.")
        return answer
