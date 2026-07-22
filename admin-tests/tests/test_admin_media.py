from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminMedia:
    async def test_upload_media(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/media", json=factory.media_asset)
        assert response.status_code == 201

    async def test_delete_media(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/media", json=factory.media_asset)
        media_id = response.json()["id"]
        response = await client.delete(f"/admin/media/{media_id}")
        assert response.status_code == 204
