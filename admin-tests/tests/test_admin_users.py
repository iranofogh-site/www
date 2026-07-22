from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminUsers:
    async def test_create_admin_user(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/users", json=factory.admin_user)
        assert response.status_code == 201

    async def test_list_admin_users(self, client):
        response = await client.get("/admin/users")
        assert response.status_code == 200
