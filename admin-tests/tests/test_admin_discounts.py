from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminDiscounts:
    async def test_create_discount(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/discounts", json=factory.discount)
        assert response.status_code == 201

    async def test_disable_discount(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/discounts", json=factory.discount)
        discount_id = response.json()["id"]
        response = await client.post(f"/admin/discounts/{discount_id}/disable")
        assert response.status_code in (200, 204)
