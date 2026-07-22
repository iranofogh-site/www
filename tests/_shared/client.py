import os
from urllib.parse import urlparse

import requests


class AdminAPIClient:
    def __init__(self, base_url=None, username=None, password=None):
        self.base_url = (base_url or os.getenv("BASE_URL") or os.getenv("NEXT_PUBLIC_BASE_URL") or "http://localhost:3000").rstrip("/")
        self.username = username or os.getenv("ADMIN_USERNAME") or os.getenv("TEST_ADMIN_USERNAME") or "admin"
        self.password = password or os.getenv("ADMIN_PASSWORD") or os.getenv("TEST_ADMIN_PASSWORD") or "Admin@123456"
        self.session = requests.Session()
        self._login_with_cookie()

    def _login_with_cookie(self):
        login_url = f"{self.base_url}/api/admin/login"
        payload = {
            "username": self.username,
            "password": self.password,
        }
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json",
        }
        response = self.session.post(login_url, json=payload, headers=headers)
        response.raise_for_status()
        body = response.json()

        # If the backend returned a token manually, attach it for non-cookie flows.
        token = body.get("token") if isinstance(body, dict) else None
        if token:
            self.session.headers.update({
                "Authorization": f"Bearer {token}",
                "x-api-key": token,
            })

    def get(self, path, params=None):
        url = self._url(path)
        response = self.session.get(url, params=params)
        return self._handle(response)

    def post(self, path, json=None, data=None):
        url = self._url(path)
        response = self.session.post(url, json=json, data=data)
        return self._handle(response)

    def put(self, path, json=None):
        url = self._url(path)
        response = self.session.put(url, json=json)
        return self._handle(response)

    def delete(self, path):
        url = self._url(path)
        response = self.session.delete(url)
        return self._handle(response)

    def _url(self, path):
        if not path.startswith("http"):
            path = f"/{path.lstrip('/')}"
        return f"{self.base_url}{path}"

    @staticmethod
    def _handle(response):
        try:
            payload = response.json()
        except ValueError:
            payload = response.text
        return {
            "status": response.status_code,
            "ok": response.ok,
            "data": payload,
            "headers": dict(response.headers),
            "cookies": dict(response.cookies or {}),
        }
