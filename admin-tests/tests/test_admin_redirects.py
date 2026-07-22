from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminRedirects:
    async def test_create_redirect(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/redirects", json=factory.redirect)
        assert response.status_code == 201

    async def test_remove_redirect(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/redirects", json=factory.redirect)
        redirect_id = response.json()["id"]
        response = await client.delete(f"/admin/redirects/{redirect_id}")
        assert response.status_code == 204
