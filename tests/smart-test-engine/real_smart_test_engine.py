import asyncio
import copy
import json
import os
import random
import time
from datetime import datetime
from typing import Any, Dict, List, Optional

from tests._shared.async_client import create_test_client


class RealSmartTestEngine:
    def __init__(self, base_url: Optional[str] = None, admin_username: Optional[str] = None, admin_password: Optional[str] = None):
        self.base_url = base_url or os.getenv("ADMIN_TESTS_BASE_URL", "http://localhost:3000").rstrip("/")
        self.admin_username = admin_username or os.getenv("ADMIN_TESTS_ADMIN_USERNAME", "admin")
        self.admin_password = admin_password or os.getenv("ADMIN_TESTS_ADMIN_PASSWORD", "")
        self.log_file = os.path.join(os.path.dirname(__file__), "smart_real_log.txt")
        self.attempt_counter = 0
        self.max_attempts = 10
        self.reset_log()

    def reset_log(self):
        with open(self.log_file, "w", encoding="utf-8") as f:
            f.write(f"===== شروع موتور تست هوشمند (Real API) در {datetime.now()} =====\n\n")

    def log(self, message: str, level: str = "INFO"):
        timestamp = datetime.now().strftime("%H:%M:%S")
        full = f"[{timestamp}] [{level}] {message}"
        with open(self.log_file, "a", encoding="utf-8") as f:
            f.write(full + "\n")
        try:
            print(full)
        except Exception:
            pass

    async def _get_client(self):
        if not hasattr(self, "_generator"):
            self._generator = create_test_client(self.base_url, self.admin_username, self.admin_password)
        return await self._generator.__anext__()

    async def _close_client(self, client) -> None:
        if hasattr(self, "_generator"):
            await self._generator.aclose()
        else:
            await client.client.aclose()

    async def _list_products(self, client) -> Dict[str, Dict[str, Any]]:
        res = await client.get("/api/admin/products")
        data = res["data"] if isinstance(res, dict) else res.json()
        products = data.get("products", [])
        return {str(p.get("id") or p.get("slug") or p.get("name")): p for p in products}

    async def _list_orders(self, client) -> Dict[str, Dict[str, Any]]:
        res = await client.get("/api/admin/orders")
        data = res["data"] if isinstance(res, dict) else res.json()
        orders = data.get("orders", [])
        return {str(o.get("id") or o.get("order_id")): o for o in orders}

    async def run(self):
        self.attempt_counter = 0
        while self.attempt_counter < self.max_attempts:
            self.attempt_counter += 1
            self.log(f"\n🔁 تلاش شماره {self.attempt_counter}", "CYCLE")
            client = await self._get_client()
            try:
                before_products = await self._list_products(client)
                before_orders = await self._list_orders(client)
                op_ok = await self._simulate_operation(client)
                if not op_ok:
                    self.log("⛔ عملیات ناموفق بود. تلاش مجدد...", "ERROR")
                    await asyncio.sleep(1)
                    continue
                after_products = await self._list_products(client)
                after_orders = await self._list_orders(client)
                op_type = self._detect_operation_type(before_products, after_products, before_orders, after_orders)
                if op_type == "unknown":
                    self.log("⚠️ عملیات ناشناخته!", "WARN")
                    continue
                params = self._extract_params(before_products, after_products, before_orders, after_orders, op_type)
                self.log(f"📌 عملیات تشخیص داده شد: {op_type} | params={params}", "INFO")
                success, errors = self._verify_impacts(before_products, after_products, before_orders, after_orders, op_type, params)
                if success:
                    self.log("✅ تست هوشمند با موفقیت پایان یافت.", "PASS")
                    break
                else:
                    self.log("❌ تأثیرات مورد انتظار را دیدیم:\n" + "\n".join(errors), "FAIL")
                    await asyncio.sleep(2)
            finally:
                await self._close_client(client)

    async def _simulate_operation(self, client) -> bool:
        ops = [self._op_update_product_price, self._op_create_product, self._op_delete_product, self._op_update_order_status]
        op = random.choice(ops)
        return await op(client)

    async def _op_update_product_price(self, client) -> bool:
        res = await client.get("/api/admin/products")
        data = res["data"] if isinstance(res, dict) else res.json()
        products = data.get("products", [])
        if not products:
            self.log("⚠️ محصولی برای تغییر قیمت وجود ندارد.", "WARN")
            return False
        product = random.choice(products)
        product_id = product.get("id") or product.get("slug")
        old_price = product.get("price")
        new_price = max(1000, int(old_price) + random.randint(-5000, 5000)) if old_price is not None else 1000
        payload = {"price": new_price}
        upd = await client.put(f"/api/admin/products/{product_id}", json=payload)
        status_code = upd.get("status") if isinstance(upd, dict) else getattr(upd, "status_code", 0)
        body = upd.get("data") if isinstance(upd, dict) else (await upd.text() if hasattr(upd, "text") else str(upd))
        if status_code == 200:
            self.log(f"✅ قیمت محصول {product_id} از {old_price} به {new_price} تغییر کرد.", "PASS")
            return True
        self.log(f"❌ به‌روزرسانی قیمت محصول ناموفق بود: {status_code} {body}", "FAIL")
        return False

    async def _op_create_product(self, client) -> bool:
        payload = {
            "name": f"محصول جدید {datetime.now().strftime('%H%M%S')}",
            "nameEn": "New Product",
            "brand": "TestBrand",
            "category": "برق خورشیدی",
            "price": random.randint(1000, 20000),
            "stock": random.randint(1, 20),
            "bestSeller": False,
            "isNew": True,
            "featured": False,
            "flashSale": False,
        }
        res = await client.post("/api/admin/products", json=payload)
        status_code = res.get("status") if isinstance(res, dict) else getattr(res, "status_code", 0)
        body = res.get("data") if isinstance(res, dict) else (await res.text() if hasattr(res, "text") else str(res))
        if status_code in (200, 201):
            self.log("✅ محصول جدید ایجاد شد.", "PASS")
            return True
        self.log(f"❌ ایجاد محصول ناموفق بود: {status_code} {body}", "FAIL")
        return False

    async def _op_delete_product(self, client) -> bool:
        res = await client.get("/api/admin/products")
        data = res["data"] if isinstance(res, dict) else res.json()
        products = data.get("products", [])
        if not products:
            self.log("⚠️ محصولی برای حذف وجود ندارد.", "WARN")
            return False
        product = random.choice(products)
        product_id = product.get("id") or product.get("slug")
        dele = await client.delete(f"/api/admin/products/{product_id}")
        status_code = dele.get("status") if isinstance(dele, dict) else getattr(dele, "status_code", 0)
        body = dele.get("data") if isinstance(dele, dict) else (await dele.text() if hasattr(dele, "text") else str(dele))
        if status_code == 200:
            self.log(f"✅ محصول {product_id} حذف شد.", "PASS")
            return True
        self.log(f"❌ حذف محصول ناموفق بود: {status_code} {body}", "FAIL")
        return False

    async def _op_update_order_status(self, client) -> bool:
        res = await client.get("/api/admin/orders")
        data = res["data"] if isinstance(res, dict) else res.json()
        orders = data.get("orders", [])
        if not orders:
            self.log("⚠️ سفارشی برای تغییر وضعیت وجود ندارد.", "WARN")
            return False
        order = random.choice(orders)
        order_id = order.get("id") or order.get("order_id")
        new_status = random.choice(["processing", "shipped", "delivered", "cancelled"])
        upd = await client.put(f"/api/admin/orders/{order_id}", json={"status": new_status})
        status_code = upd.get("status") if isinstance(upd, dict) else getattr(upd, "status_code", 0)
        body = upd.get("data") if isinstance(upd, dict) else (await upd.text() if hasattr(upd, "text") else str(upd))
        if status_code == 200:
            self.log(f"✅ وضعیت سفارش {order_id} به {new_status} تغییر کرد.", "PASS")
            return True
        self.log(f"❌ به‌روزرسانی وضعیت سفارش ناموفق بود: {status_code} {body}", "FAIL")
        return False

    def _detect_operation_type(self, before_products, after_products, before_orders, after_orders):
        added = [pid for pid in after_products if pid not in before_products]
        deleted = [pid for pid in before_products if pid not in after_products]
        if added:
            return "product_add"
        if deleted:
            return "product_delete"
        for pid in before_products:
            if pid in after_products:
                if before_products[pid].get("price") != after_products[pid].get("price"):
                    return "product_price_update"
        for oid in before_orders:
            if oid in after_orders:
                if before_orders[oid].get("status") != after_orders[oid].get("status"):
                    return "order_status_change"
        return "unknown"

    def _extract_params(self, before_products, after_products, before_orders, after_orders, op_type):
        if op_type == "product_add":
            added = [pid for pid in after_products if pid not in before_products]
            return {"id": added[0] if added else None}
        if op_type == "product_delete":
            deleted = [pid for pid in before_products if pid not in after_products]
            return {"id": deleted[0] if deleted else None}
        if op_type == "product_price_update":
            for pid in before_products:
                if pid in after_products and before_products[pid].get("price") != after_products[pid].get("price"):
                    return {"id": pid, "old_price": before_products[pid].get("price"), "new_price": after_products[pid].get("price")}
        if op_type == "order_status_change":
            for oid in before_orders:
                if oid in after_orders and before_orders[oid].get("status") != after_orders[oid].get("status"):
                    return {"id": oid, "new_status": after_orders[oid].get("status")}
        return {}

    def _verify_impacts(self, before_products, after_products, before_orders, after_orders, op_type, params):
        errors: List[str] = []
        if op_type == "product_add":
            pid = params.get("id")
            if pid not in after_products:
                errors.append(f"محصول جدید {pid} باید در لیست محصولات وجود داشته باشد.")
        elif op_type == "product_delete":
            pid = params.get("id")
            if pid in after_products:
                errors.append(f"محصول {pid} نباید بعد از حذف همچنان وجود داشته باشد.")
        elif op_type == "product_price_update":
            pid = params.get("id")
            if pid not in after_products:
                errors.append(f"محصول {pid} باید وجود داشته باشد.")
            else:
                actual = after_products[pid].get("price")
                expected = params.get("new_price")
                if actual != expected:
                    errors.append(f"قیمت محصول {pid} باید {expected} باشد، ولی {actual} است.")
        elif op_type == "order_status_change":
            oid = params.get("id")
            expected = params.get("new_status")
            actual = after_orders.get(oid, {}).get("status")
            if actual != expected:
                errors.append(f"وضعیت سفارش {oid} باید {expected} باشد، ولی {actual} است.")
        return len(errors) == 0, errors


if __name__ == "__main__":
    asyncio.run(RealSmartTestEngine().run())
