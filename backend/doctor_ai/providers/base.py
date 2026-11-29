from __future__ import annotations

from collections.abc import AsyncIterator
from typing import Any, Protocol


class LLMProvider(Protocol):
    """Provider boundary shared by local and future remote model backends."""

    base_url: str

    async def health(self) -> bool: ...

    async def list_models(self) -> list[dict[str, Any]]: ...

    async def chat(self, model: str, messages: list[dict[str, str]], **options: Any) -> str: ...

    def stream_chat(
        self,
        model: str,
        messages: list[dict[str, str]],
        **options: Any,
    ) -> AsyncIterator[str]: ...
