from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminFlashSales:
    async def test_create_flash_sale(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/flash-sales", json=factory.flash_sale)
        assert response.status_code == 201

    async def test_toggle_flash_sale(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/flash-sales", json=factory.flash_sale)
        sale_id = response.json()["id"]
        response = await client.post(f"/admin/flash-sales/{sale_id}/toggle")
        assert response.status_code in (200, 204)
