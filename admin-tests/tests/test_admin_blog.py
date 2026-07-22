from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


@pytest.mark.usefixtures("client", "factory")
class TestAdminBlog:
    async def test_create_blog_post(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/blog", json=factory.blog_post)
        assert response.status_code == 201

    async def test_read_blog_post(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/blog", json=factory.blog_post)
        post_id = response.json()["id"]
        response = await client.get(f"/admin/blog/{post_id}")
        assert response.status_code == 200

    async def test_update_blog_post(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/blog", json=factory.blog_post)
        post_id = response.json()["id"]
        response = await client.put(f"/admin/blog/{post_id}", json={"title": "Updated"})
        assert response.status_code == 200
        assert response.json()["title"] == "Updated"

    async def test_delete_blog_post(self, client, factory: AdminTestDataFactory):
        response = await client.post("/admin/blog", json=factory.blog_post)
        post_id = response.json()["id"]
        response = await client.delete(f"/admin/blog/{post_id}")
        assert response.status_code == 204
