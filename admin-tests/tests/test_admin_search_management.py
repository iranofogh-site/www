from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminSearchManagement:
    async def test_update_search_config(self, client, factory: AdminTestDataFactory):
        response = await client.put("/admin/search-management", json=factory.search_config)
        assert response.status_code == 200
