from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminCoupons:
    async def test_create_coupon(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/coupons", json=factory.coupon)
        assert response.status_code == 201

    async def test_deactivate_coupon(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/coupons", json=factory.coupon)
        coupon_id = response.json()["id"]
        response = await client.post(f"/admin/coupons/{coupon_id}/deactivate")
        assert response.status_code in (200, 204)
