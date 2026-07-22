from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminComments:
    async def test_list_comments(self, client):
        response = await client.get("/admin/comments")
        assert response.status_code == 200

    async def test_approve_comment(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/comments", json=factory.comment)
        comment_id = response.json()["id"]
        response = await client.post(f"/admin/comments/{comment_id}/approve")
        assert response.status_code == 200
