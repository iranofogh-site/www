from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminOrders:
    async def test_list_orders(self, client):
        response = await client.get("/admin/orders")
        assert response.status_code == 200

    async def test_update_order_status(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/orders", json=factory.order)
        order_id = response.json()["id"]
        response = await client.post(f"/admin/orders/{order_id}/status", json={"status": "shipped"})
        assert response.status_code in (200, 204)
