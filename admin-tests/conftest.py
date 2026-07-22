from __future__ import annotations

import os
from collections.abc import AsyncGenerator, Generator

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

os.environ.setdefault("ADMIN_TESTS_ENV", "test")

from tests._shared.client import create_test_client  # noqa: E402
from tests._shared.factories import AdminTestDataFactory  # noqa: E402


@pytest.fixture(scope="session")
def factory() -> Generator[AdminTestDataFactory, None, None]:
    yield AdminTestDataFactory()


@pytest_asyncio.fixture(scope="session")
async def client() -> AsyncGenerator[AsyncClient, None]:
    async for test_client in create_test_client():
        yield test_client
