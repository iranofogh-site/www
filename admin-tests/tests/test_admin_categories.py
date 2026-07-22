from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminCategories:
    async def test_create_category(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/categories", json=factory.category)
        assert response.status_code == 201

    async def test_update_category(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/categories", json=factory.category)
        category_id = response.json()["id"]
        response = await client.put(f"/admin/categories/{category_id}", json={"name": "Tech"})
        assert response.status_code == 200
        assert response.json()["name"] == "Tech"

    async def test_delete_category(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/categories", json=factory.category)
        category_id = response.json()["id"]
        response = await client.delete(f"/admin/categories/{category_id}")
        assert response.status_code == 204
