from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminTags:
    async def test_create_tag(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/tags", json=factory.tag)
        assert response.status_code == 201

    async def test_delete_tag(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/tags", json=factory.tag)
        tag_id = response.json()["id"]
        response = await client.delete(f"/admin/tags/{tag_id}")
        assert response.status_code == 204
