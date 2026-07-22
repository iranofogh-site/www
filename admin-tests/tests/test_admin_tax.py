from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminTax:
    async def test_create_tax_rule(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/tax", json=factory.tax_rule)
        assert response.status_code == 201

    async def test_update_tax_rate(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/tax", json=factory.tax_rule)
        rule_id = response.json()["id"]
        response = await client.put(f"/admin/tax/{rule_id}", json={"rate": 10.0})
        assert response.status_code == 200
