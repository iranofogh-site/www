from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminSettings:
    async def test_get_setting(self, client):
        response = await client.get("/admin/settings/site_name")
        assert response.status_code == 200

    async def test_update_setting(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/settings", json=factory.setting)
        assert response.status_code in (200, 201)
