from __future__ import annotations

import os
from collections.abc import AsyncGenerator
from typing import Any, Dict

import httpx

BASE_URL = os.getenv("ADMIN_TESTS_BASE_URL", "http://localhost:3000").rstrip("/")
ADMIN_USERNAME = os.getenv("ADMIN_TESTS_ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_TESTS_ADMIN_PASSWORD", "")
LOGIN_PATH = os.getenv("ADMIN_TESTS_LOGIN_PATH", "/api/admin/login")
TOKEN_COOKIE = os.getenv("ADMIN_TESTS_TOKEN_COOKIE", "admin-token")


class AdminApiClient:
    def __init__(self, base_url=None, cookie_value=None):
        self.base_url = (base_url or BASE_URL).rstrip("/")
        self.cookie_value = cookie_value or ""
        self.client = httpx.AsyncClient(
            base_url=self.base_url,
            headers={"accept": "application/json"},
            cookies={TOKEN_COOKIE: self.cookie_value} if self.cookie_value else {},
            follow_redirects=True,
            timeout=httpx.Timeout(connect=10.0, read=20.0, write=20.0, pool=30.0),
        )

    async def request(self, method, path, **kwargs):
        if path.startswith("http://") or path.startswith("https://"):
            response = await self.client.request(method, path, **kwargs)
        else:
            response = await self.client.request(method, "{0}{1}".format(self.base_url, path), **kwargs)
        try:
            payload = response.json()
        except ValueError:
            payload = response.text
        return {
            "status": response.status_code,
            "ok": response.is_success,
            "data": payload,
            "headers": dict(response.headers),
            "cookies": dict(response.cookies or {}),
        }

    async def get(self, path, **kwargs):
        return await self.request("GET", path, **kwargs)

    async def post(self, path, **kwargs):
        return await self.request("POST", path, **kwargs)

    async def put(self, path, **kwargs):
        return await self.request("PUT", path, **kwargs)

    async def patch(self, path, **kwargs):
        return await self.request("PATCH", path, **kwargs)

    async def delete(self, path, **kwargs):
        return await self.request("DELETE", path, **kwargs)

    async def close(self):
        await self.client.aclose()


async def _login(base_url=None, username=None, password=None, login_path=None):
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
        token = data.get("token") if isinstance(data, dict) else None
        if token:
            return str(token)
        for cookie in response.cookies.jar:
            if cookie.name == TOKEN_COOKIE:
                return str(cookie.value)
    raise RuntimeError("Login succeeded but no admin token was returned.")


async def create_test_client(base_url=None, username=None, password=None, login_path=None):
    resolved_base_url = (base_url or BASE_URL).rstrip("/")
    token = await _login(base_url=resolved_base_url, username=username, password=password, login_path=login_path)
    client = AdminApiClient(resolved_base_url, token)
    try:
        yield client
    finally:
        await client.close()
