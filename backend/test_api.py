import unittest

import httpx

from doctor_ai.api import create_app
from doctor_ai.providers.ollama import OllamaProvider


class FakeOllama:
    base_url = "http://127.0.0.1:11434"

    def __init__(self) -> None:
        self.received: list[dict[str, str]] = []

    async def health(self) -> bool:
        return True

    async def list_models(self) -> list[dict[str, object]]:
        return [{"name": "qwen3:4b", "size": 1, "modified_at": None}]

    async def chat(self, model: str, messages: list[dict[str, str]]) -> str:
        self.received = messages
        return f"reply from {model}"


class LocalApiTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self.provider = FakeOllama()
        transport = httpx.ASGITransport(app=create_app(self.provider))
        self.client = httpx.AsyncClient(transport=transport, base_url="http://testserver")

    async def asyncTearDown(self) -> None:
        await self.client.aclose()

    async def test_health_reports_local_provider(self) -> None:
        response = await self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["ollama"], "connected")

    async def test_models_are_returned_from_provider(self) -> None:
        response = await self.client.get("/api/models")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["models"][0]["name"], "qwen3:4b")

    async def test_chat_forwards_bounded_conversation(self) -> None:
        response = await self.client.post("/api/chat", json={
            "model": "qwen3:4b",
            "message": "Hi",
            "history": [{"role": "user", "content": "Hello"}],
        })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["response"], "reply from qwen3:4b")
        self.assertEqual([item["role"] for item in self.provider.received], ["user", "user"])

    async def test_invalid_model_is_rejected(self) -> None:
        response = await self.client.post("/api/chat", json={"model": "../invalid", "message": "Hi"})
        self.assertEqual(response.status_code, 422)

    def test_provider_refuses_non_loopback_url(self) -> None:
        with self.assertRaises(ValueError):
            OllamaProvider(base_url="http://example.com")


if __name__ == "__main__":
    unittest.main()
