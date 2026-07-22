from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminContactMessages:
    async def test_list_messages(self, client):
        response = await client.get("/admin/contact-messages")
        assert response.status_code == 200

    async def test_mark_message_read(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/contact-messages", json=factory.contact_message)
        message_id = response.json()["id"]
        response = await client.post(f"/admin/contact-messages/{message_id}/read")
        assert response.status_code == 200
