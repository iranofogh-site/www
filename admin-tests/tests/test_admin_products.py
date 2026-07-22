from __future__ import annotations

import pytest

from tests._shared.factories import AdminTestDataFactory


def _product_id(response):
    data = response.json()
    product = data.get("product")
    assert product, data
    return product["id"]


def _category_id(response):
    data = response.json()
    category = data.get("category")
    assert category, data
    return category["id"]


def _page_id(response):
    data = response.json()
    page = data.get("page")
    assert page, data
    return page["id"]


def _shipping_id(response):
    data = response.json()
    item = data.get("shipping") or data.get("method")
    assert item, data
    return item["id"]


def _bundle_id(response):
    data = response.json()
    item = data.get("bundle")
    assert item, data
    return item["id"]


def _coupon_code(response):
    data = response.json()
    coupon = data.get("coupon")
    assert coupon, data
    return coupon["code"]


def _discount_id(response):
    data = response.json()
    item = data.get("discount")
    assert item, data
    return item["id"]


def _flash_sale_id(response):
    data = response.json()
    item = data.get("flashSale") or data.get("flash_sale")
    assert item, data
    return item["id"]


def _download_id(response):
    data = response.json()
    item = data.get("download") or data.get("item")
    assert item, data
    return item["id"]


@pytest.mark.usefixtures("client", "factory")
class TestAdminProducts:
    async def test_create_product(self, client, factory: AdminTestDataFactory):
        response = await client.post("/api/admin/products", json=factory.product)
        assert response.status_code == 201
        assert _product_id(response)

    async def test_update_product(self, client, factory: AdminTestDataFactory):
        create = await client.post("/api/admin/products", json=factory.product)
        assert create.status_code == 201
        product_id = _product_id(create)
        update = await client.put(f"/api/admin/products/{product_id}", json={"price": 30.0})
        assert update.status_code == 200
        assert update.json()["product"]["price"] == 30.0

    async def test_get_and_delete_product(self, client, factory: AdminTestDataFactory):
        create = await client.post("/api/admin/products", json=factory.product)
        assert create.status_code == 201
        product_id = _product_id(create)

        get_product = await client.get(f"/api/admin/products/{product_id}")
        assert get_product.status_code == 200

        delete = await client.delete(f"/api/admin/products/{product_id}")
        assert delete.status_code == 200


@pytest.mark.usefixtures("client", "factory")
class TestAdminCategories:
    async def test_create_and_delete_category(self, client, factory: AdminTestDataFactory):
        create = await client.post("/api/admin/categories", json=factory.category)
        assert create.status_code == 201
        category_id = _category_id(create)

        get_category = await client.get(f"/api/admin/categories/{category_id}")
        assert get_category.status_code == 200

        delete = await client.delete(f"/api/admin/categories/{category_id}")
        assert delete.status_code == 200


@pytest.mark.usefixtures("client", "factory")
class TestAdminPages:
    async def test_create_and_delete_page(self, client, factory: AdminTestDataFactory):
        create = await client.post("/api/admin/pages", json=factory.page)
        assert create.status_code == 201
        page_id = _page_id(create)

        get_page = await client.get(f"/api/admin/pages/{page_id}")
        assert get_page.status_code == 200

        update = await client.put(f"/api/admin/pages/{page_id}", json={"title": "updated"})
        assert update.status_code == 200

        delete = await client.delete(f"/api/admin/pages/{page_id}")
        assert delete.status_code == 200


@pytest.mark.usefixtures("client", "factory")
class TestAdminShipping:
    async def test_create_and_delete_shipping(self, client, factory: AdminTestDataFactory):
        create = await client.post("/api/admin/shipping", json=factory.shipping)
        assert create.status_code == 201
        shipping_id = _shipping_id(create)

        get_shipping = await client.get(f"/api/admin/shipping/{shipping_id}")
        assert get_shipping.status_code == 200

        update = await client.put(f"/api/admin/shipping/{shipping_id}", json={"price": 25000})
        assert update.status_code == 200

        delete = await client.delete(f"/api/admin/shipping/{shipping_id}")
        assert delete.status_code == 200


@pytest.mark.usefixtures("client", "factory")
class TestAdminBundles:
    async def test_create_and_delete_bundle(self, client, factory: AdminTestDataFactory):
        create = await client.post("/api/admin/bundles", json=factory.bundle)
        assert create.status_code == 201
        bundle_id = _bundle_id(create)

        get_bundle = await client.get(f"/api/admin/bundles/{bundle_id}")
        assert get_bundle.status_code == 200

        update = await client.put(f"/api/admin/bundles/{bundle_id}", json={"name": "bundle updated"})
        assert update.status_code == 200

        delete = await client.delete(f"/api/admin/bundles/{bundle_id}")
        assert delete.status_code == 200


@pytest.mark.usefixtures("client", "factory")
class TestAdminCoupons:
    async def test_create_and_delete_coupon(self, client, factory: AdminTestDataFactory):
        create = await client.post("/api/admin/coupons", json=factory.coupon)
        assert create.status_code == 201
        code = _coupon_code(create)

        get_coupon = await client.get(f"/api/admin/coupons/{code}")
        assert get_coupon.status_code == 200

        update = await client.put(f"/api/admin/coupons/{code}", json={"percent": 15})
        assert update.status_code == 200

        delete = await client.delete(f"/api/admin/coupons/{code}")
        assert delete.status_code == 200


@pytest.mark.usefixtures("client", "factory")
class TestAdminDiscounts:
    async def test_create_and_delete_discount(self, client, factory: AdminTestDataFactory):
        create = await client.post("/api/admin/discounts", json=factory.discount)
        assert create.status_code == 201
        discount_id = _discount_id(create)

        get_discount = await client.get(f"/api/admin/discounts/{discount_id}")
        assert get_discount.status_code == 200

        update = await client.put(f"/api/admin/discounts/{discount_id}", json={"percent": 25})
        assert update.status_code == 200

        delete = await client.delete(f"/api/admin/discounts/{discount_id}")
        assert delete.status_code == 200


@pytest.mark.usefixtures("client", "factory")
class TestAdminFlashSales:
    async def test_create_and_delete_flash_sale(self, client, factory: AdminTestDataFactory):
        create = await client.post("/api/admin/flash-sales", json=factory.flash_sale)
        assert create.status_code == 201
        flash_sale_id = _flash_sale_id(create)

        get_flash_sale = await client.get(f"/api/admin/flash-sales/{flash_sale_id}")
        assert get_flash_sale.status_code == 200

        update = await client.put(f"/api/admin/flash-sales/{flash_sale_id}", json={"active": True})
        assert update.status_code == 200

        delete = await client.delete(f"/api/admin/flash-sales/{flash_sale_id}")
        assert delete.status_code == 200


@pytest.mark.usefixtures("client", "factory")
class TestAdminDownloads:
    async def test_create_and_delete_download(self, client, factory: AdminTestDataFactory):
        create = await client.post("/api/admin/downloads", json=factory.download)
        assert create.status_code == 201
        download_id = _download_id(create)

        get_download = await client.get(f"/api/admin/downloads/{download_id}")
        assert get_download.status_code == 200

        update = await client.put(f"/api/admin/downloads/{download_id}", json={"title": "updated download"})
        assert update.status_code == 200

        delete = await client.delete(f"/api/admin/downloads/{download_id}")
        assert delete.status_code == 200
