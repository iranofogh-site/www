from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminPages:
    async def test_create_page(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/pages", json=factory.page)
        assert response.status_code == 201

    async def test_update_page(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/pages", json=factory.page)
        page_id = response.json()["id"]
        response = await client.put(f"/admin/pages/{page_id}", json={"title": "Privacy"})
        assert response.status_code == 200
