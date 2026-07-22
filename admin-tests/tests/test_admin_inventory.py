from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminInventory:
    async def test_update_inventory(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/inventory", json=factory.inventory_item)
        inventory_id = response.json()["id"]
        response = await client.put(f"/admin/inventory/{inventory_id}", json={"quantity": 5})
        assert response.status_code == 200
