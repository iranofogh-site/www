from __future__ import annotations

import pytest


@pytest.mark.usefixtures("client")
class TestAdminDashboard:
    async def test_dashboard_summary(self, client):
        response = await client.get("/admin/dashboard")
        assert response.status_code == 200
        body = response.json()
        assert "revenue" in body
        assert "orders" in body

    async def test_dashboard_chart_data(self, client):
        response = await client.get("/admin/dashboard/chart-data")
        assert response.status_code == 200
