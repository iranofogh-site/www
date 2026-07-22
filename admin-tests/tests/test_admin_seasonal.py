from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminSeasonal:
    async def test_create_seasonal_event(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/seasonal", json=factory.seasonal_event)
        assert response.status_code == 201

    async def test_toggle_seasonal_event(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/seasonal", json=factory.seasonal_event)
        event_id = response.json()["id"]
        response = await client.post(f"/admin/seasonal/{event_id}/toggle")
        assert response.status_code in (200, 204)
