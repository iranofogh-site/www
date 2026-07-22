from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminShipping:
    async def test_create_shipping_method(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/shipping", json=factory.shipping_method)
        assert response.status_code == 201

    async def test_update_shipping_method(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/shipping", json=factory.shipping_method)
        method_id = response.json()["id"]
        response = await client.put(f"/admin/shipping/{method_id}", json={"price": 7.0})
        assert response.status_code == 200
