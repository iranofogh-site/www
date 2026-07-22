from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminCustomers:
    async def test_list_customers(self, client):
        response = await client.get("/admin/customers")
        assert response.status_code == 200

    async def test_update_customer_status(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/customers", json=factory.customer)
        customer_id = response.json()["id"]
        response = await client.post(f"/admin/customers/{customer_id}/block")
        assert response.status_code in (200, 204)
