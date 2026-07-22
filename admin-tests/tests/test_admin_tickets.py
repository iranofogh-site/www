from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminTickets:
    async def test_create_ticket(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/tickets", json=factory.ticket)
        assert response.status_code == 201

    async def test_close_ticket(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/tickets", json=factory.ticket)
        ticket_id = response.json()["id"]
        response = await client.post(f"/admin/tickets/{ticket_id}/close")
        assert response.status_code in (200, 204)
