from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminWallet:
    async def test_list_wallet_transactions(self, client):
        response = await client.get("/admin/wallet")
        assert response.status_code == 200

    async def test_create_wallet_transaction(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/wallet", json=factory.wallet_transaction)
        assert response.status_code == 201
