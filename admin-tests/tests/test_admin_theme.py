from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminTheme:
    async def test_get_active_theme(self, client):
        response = await client.get("/admin/theme")
        assert response.status_code == 200

    async def test_activate_theme(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/theme", json=factory.theme_config)
        assert response.status_code in (200, 201)
