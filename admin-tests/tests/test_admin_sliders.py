from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminSliders:
    async def test_create_slider(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/sliders", json=factory.slider)
        assert response.status_code == 201

    async def test_disable_slider(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/sliders", json=factory.slider)
        slider_id = response.json()["id"]
        response = await client.post(f"/admin/sliders/{slider_id}/disable")
        assert response.status_code in (200, 204)
