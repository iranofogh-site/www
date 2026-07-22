from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminContent:
    async def test_create_content_page(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/content", json=factory.content_page)
        assert response.status_code == 201

    async def test_update_content_page(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/content", json=factory.content_page)
        page_id = response.json()["id"]
        response = await client.put(f"/admin/content/{page_id}", json={"title": "Careers"})
        assert response.status_code == 200
