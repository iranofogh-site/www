from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminReturns:
    async def test_list_returns(self, client):
        response = await client.get("/admin/returns")
        assert response.status_code == 200

    async def test_update_return_status(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/returns", json=factory.return_request)
        return_id = response.json()["id"]
        response = await client.post(f"/admin/returns/{return_id}/status", json={"status": "approved"})
        assert response.status_code in (200, 204)
