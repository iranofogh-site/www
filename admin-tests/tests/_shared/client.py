from __future__ import annotations

import asyncio
import os
from collections.abc import AsyncGenerator

import httpx

BASE_URL = os.getenv("ADMIN_TESTS_BASE_URL", "http://localhost:3000").rstrip("/")
ADMIN_USERNAME = os.getenv("ADMIN_TESTS_ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_TESTS_ADMIN_PASSWORD", "")
LOGIN_PATH = os.getenv("ADMIN_TESTS_LOGIN_PATH", "/api/admin/login")
TOKEN_COOKIE = os.getenv("ADMIN_TESTS_TOKEN_COOKIE", "admin-token")


class AdminApiClient:
    def __init__(self, base_url: str | None = None, cookies: dict[str, str] | None = None) -> None:
        self.base_url = (base_url or BASE_URL).rstrip("/")
        self.cookies = cookies or {}
        self.client = httpx.AsyncClient(
            base_url=self.base_url,
            headers={"accept": "application/json"},
            cookies=self.cookies,
            follow_redirects=True,
            timeout=httpx.Timeout(connect=10.0, read=20.0, write=20.0, pool=30.0),
        )

    async def request(self, method: str, path: str, **kwargs: object) -> httpx.Response:
        if path.startswith("http://") or path.startswith("https://"):
            return await self.client.request(method, path, **kwargs)
        return await self.client.request(method, f"{self.base_url}{path}", **kwargs)

    async def get(self, path: str, **kwargs: object) -> httpx.Response:
        return await self.request("GET", path, **kwargs)

    async def post(self, path: str, **kwargs: object) -> httpx.Response:
        return await self.request("POST", path, **kwargs)

    async def put(self, path: str, **kwargs: object) -> httpx.Response:
        return await self.request("PUT", path, **kwargs)

    async def patch(self, path: str, **kwargs: object) -> httpx.Response:
        return await self.request("PATCH", path, **kwargs)

    async def delete(self, path: str, **kwargs: object) -> httpx.Response:
        return await self.request("DELETE", path, **kwargs)

    async def aclose(self) -> None:
        await self.client.aclose()


async def _login(base_url: str | None = None, username: str | None = None, password: str | None = None, login_path: str | None = None) -> dict[str, str]:
    base_url = (base_url or BASE_URL).rstrip("/")
    login_path = login_path or LOGIN_PATH
    username = username if username is not None else ADMIN_USERNAME
    password = password if password is not None else ADMIN_PASSWORD
    payload = {
        "username": username,
        "password": password,
    }
    async with httpx.AsyncClient(base_url=base_url, follow_redirects=True) as client:
        response = await client.post(login_path, json=payload)
        if response.status_code == 404:
            raise RuntimeError("Admin login endpoint not found. Verify ADMIN_TESTS_LOGIN_PATH.")
        if response.status_code == 401:
            raise RuntimeError("Invalid admin credentials. Verify ADMIN_TESTS_ADMIN_USERNAME and ADMIN_TESTS_ADMIN_PASSWORD.")
        response.raise_for_status()
        data = response.json()
        cookies = {c.name: c.value for c in response.cookies.jar}
        token = cookies.get(TOKEN_COOKIE) or (data.get("token") if isinstance(data, dict) else None)
        if token:
            return {"token": str(token), "cookies": cookies}
        if cookies:
            return {"token": "", "cookies": cookies}
    raise RuntimeError("Login succeeded but no admin token was returned.")


async def create_test_client(base_url: str | None = None, username: str | None = None, password: str | None = None, login_path: str | None = None) -> AsyncGenerator[AdminApiClient, None]:
    resolved_base_url = (base_url or BASE_URL).rstrip("/")
    login = await _login(base_url=resolved_base_url, username=username, password=password, login_path=login_path)
    client = AdminApiClient(resolved_base_url, cookies=login.get("cookies") or {})
    try:
        yield client
    finally:
        await client.aclose()
