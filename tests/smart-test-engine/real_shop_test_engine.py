import asyncio
import os
import random
import time
from datetime import datetime
from typing import Any, Dict, Optional

from tests._shared.async_client import create_test_client


def _mask(value: Optional[str]) -> str:
    return "***" if value else ""


class RealShopTestEngine:
    def __init__(self, base_url: Optional[str] = None, admin_username: Optional[str] = None, admin_password: Optional[str] = None):
        self.base_url = base_url or os.getenv("ADMIN_TESTS_BASE_URL", "http://localhost:3000").rstrip("/")
        self.admin_username = admin_username or os.getenv("ADMIN_TESTS_ADMIN_USERNAME", "admin")
        self.admin_password = admin_password or os.getenv("ADMIN_TESTS_ADMIN_PASSWORD", "")
        self.log_file = os.path.join(os.path.dirname(__file__), "shop_real_log.txt")
        self.attempt_number = 0
        self.reset_log()

    def reset_log(self):
        with open(self.log_file, "w", encoding="utf-8") as f:
            f.write(f"===== شروع موتور تست فروشگاه (Real API) در {datetime.now()} =====\n\n")

    def log(self, message: str, step_type: str = "INFO"):
        timestamp = datetime.now().strftime("%H:%M:%S")
        full_msg = f"[{timestamp}] [{step_type}] {message}"
        with open(self.log_file, "a", encoding="utf-8") as f:
            f.write(full_msg + "\n")
        try:
            print(full_msg)
        except Exception:
            pass

    async def _get_client(self):
        print("Using admin credentials:", self.admin_username, _mask(self.admin_password))
        self._generator = create_test_client(self.base_url, self.admin_username, self.admin_password)
        return await self._generator.__anext__()

    async def _close_client(self, client) -> None:
        if hasattr(self, "_generator"):
            await self._generator.aclose()
        else:
            await client.client.aclose()

    async def _ensure_product(self, client) -> Dict[str, Any]:
        payload = {
            "name": f"محصول فروش {datetime.now().strftime('%H%M%S')}",
            "nameEn": "Shop Product",
            "brand": "TestBrand",
            "category": "برق خورشیدی",
            "price": 1000000,
            "stock": 10,
            "bestSeller": False,
            "isNew": True,
            "featured": False,
            "flashSale": False,
        }
        res = await client.post("/api/admin/products", json=payload)
        data = res["data"] if isinstance(res, dict) else res.json()
        product = data.get("product") or data
        return product

    async def _create_order(self, client, product_id: str) -> Dict[str, Any]:
        payload = {
            "customerName": f"Customer {datetime.now().strftime('%H%M%S')}",
            "customerPhone": "09123456789",
            "customerEmail": f"order{datetime.now().strftime('%H%M%S')}@example.com",
            "address": "Test address",
            "city": "Tehran",
            "postalCode": "1234567890",
            "notes": "Test order notes",
            "items": [{"id": product_id, "name": "Test product", "price": 1000000, "qty": 1}],
            "subtotal": 1000000,
            "discount": 0,
            "shipping": 0,
            "total": 1000000,
            "paymentMethod": "cod",
        }
        res = await client.post("/api/admin/orders", json=payload)
        data = res["data"] if isinstance(res, dict) else res.json()
        return data.get("order") or data

    async def _update_status(self, client, order_id: str, status: str):
        res = await client.put(f"/api/admin/orders/{order_id}", json={"status": status})
        status_code = res.get("status") if isinstance(res, dict) else getattr(res, "status_code", 0)
        return status_code == 200

    async def run_full_process(self) -> bool:
        client = await self._get_client()
        try:
            product = await self._ensure_product(client)
            product_id = str(product.get("id") or product.get("slug") or product.get("name"))
            self.log(f"🛒 محصول آماده شد: {product_id}", "PASS")

            order = await self._create_order(client, product_id)
            order_id = str(order.get("id") or order.get("order_id"))
            self.log(f"📋 سفارش ایجاد شد: {order_id}", "PASS")

            ok = await self._update_status(client, order_id, "processing")
            self.log("📋 وضعیت سفارش به 'در حال پردازش' تغییر کرد." if ok else "❌ تغییر وضعیت ناموفق بود.", "PASS" if ok else "FAIL")
            if not ok:
                return False

            ok = await self._update_status(client, order_id, "shipped")
            self.log("🚚 سفارش ارسال شد." if ok else "❌ ارسال سفارش ناموفق بود.", "PASS" if ok else "FAIL")
            if not ok:
                return False

            ok = await self._update_status(client, order_id, "delivered")
            self.log("📬 سفارش تحویل داده شد." if ok else "❌ تحویل سفارش ناموفق بود.", "PASS" if ok else "FAIL")
            return ok
        finally:
            await self._close_client(client)

    async def start_loop(self):
        while True:
            self.attempt_number += 1
            self.log(f"\n🚀 ===== شروع تلاش شماره {self.attempt_number} =====", "CYCLE")
            success = await self.run_full_process()
            if success:
                self.log(f"\n🏆 فرآیند فروشگاه پس از {self.attempt_number} تلاش موفق شد.", "FINAL")
                break
            self.log(f"\n⏳ تلاش {self.attempt_number} ناموفق بود. تلاش مجدد...", "RETRY")
            await asyncio.sleep(2)


if __name__ == "__main__":
    asyncio.run(RealShopTestEngine().start_loop())
