import asyncio
import copy
import os
import random
import time
from datetime import datetime
from contextlib import asynccontextmanager
from typing import Any, Dict, Optional, List

from tests._shared.async_client import create_test_client


class RealSPICTestEngine:
    def __init__(self, base_url: Optional[str] = None, admin_username: Optional[str] = None, admin_password: Optional[str] = None):
        self.base_url = base_url or os.getenv("ADMIN_TESTS_BASE_URL", "http://localhost:3000").rstrip("/")
        self.admin_username = admin_username or os.getenv("ADMIN_TESTS_ADMIN_USERNAME", "admin")
        self.admin_password = admin_password or os.getenv("ADMIN_TESTS_ADMIN_PASSWORD", "")
        self.log_file = os.path.join(os.path.dirname(__file__), "spic_real_log.txt")
        self.admin_actions_log: List[str] = []
        self.reset_log()

    def reset_log(self):
        with open(self.log_file, "w", encoding="utf-8") as f:
            f.write(f"===== شروع تست ناآگاهانه SPIC (Real API) در {datetime.now()} =====\n\n")

    def log(self, message: str):
        with open(self.log_file, "a", encoding="utf-8") as f:
            f.write(f"[{datetime.now().strftime('%H:%M:%S')}] {message}\n")
        try:
            print(message)
        except Exception:
            pass

    async def _get_client(self):
        return self._client_ctx()

    @asynccontextmanager
    async def _client_ctx(self):
        self._generator = create_test_client(self.base_url, self.admin_username, self.admin_password)
        client = await self._generator.__anext__()
        try:
            yield client
        finally:
            if hasattr(self, "_generator"):
                await self._generator.aclose()

    async def _list_products(self, client) -> Dict[str, Any]:
        res = await client.get("/api/admin/products")
        data = res["data"] if isinstance(res, dict) else res.json()
        products = data.get("products", [])
        return {str(p.get("id") or p.get("slug") or p.get("name")): p for p in products}

    async def run_admin(self, actions_count: int = 1):
        self.log("🔹 [نقش ادمین] وارد پنل مدیریت شد.")
        actions = [
            self._admin_delete_product,
            self._admin_update_price,
            self._admin_create_product,
        ]
        chosen = random.sample(actions, min(actions_count, len(actions)))
        for action in chosen:
            await action()
        self.log("🔹 [نقش ادمین] از پنل خارج شد.\n")

    async def _admin_delete_product(self):
        async with await self._get_client() as client:
            before = await self._list_products(client)
            if not before:
                self.log("   ⚠️ لیست محصولات خالی است.", "WARN")
                return
            pid = random.choice(list(before.keys()))
            res = await client.delete(f"/api/admin/products/{pid}")
            status_code = res.get("status") if isinstance(res, dict) else getattr(res, "status_code", 0)
            if status_code == 200:
                self.admin_actions_log.append(f"حذف محصول {pid}")
                self.log(f"   ✅ ادمین: محصول {pid} را حذف کرد.")
            else:
                self.log(f"   ❌ حذف محصول {pid} ناموفق بود: {status_code}", "FAIL")

    async def _admin_update_price(self):
        async with await self._get_client() as client:
            before = await self._list_products(client)
            if not before:
                self.log("   ⚠️ لیست محصولات خالی است.", "WARN")
                return
            pid = random.choice(list(before.keys()))
            new_price = random.randint(1000, 20000)
            res = await client.put(f"/api/admin/products/{pid}", json={"price": new_price})
            status_code = res.get("status") if isinstance(res, dict) else getattr(res, "status_code", 0)
            if status_code == 200:
                self.admin_actions_log.append(f"ویرایش قیمت محصول {pid} به {new_price}")
                self.log(f"   ✅ ادمین: قیمت محصول {pid} به {new_price} تغییر داد.")
            else:
                self.log(f"   ❌ به‌روزرسانی قیمت {pid} ناموفق بود: {status_code}", "FAIL")

    async def _admin_create_product(self):
        async with await self._get_client() as client:
            payload = {
                "name": f"محصول SPIC {datetime.now().strftime('%H%M%S')}",
                "nameEn": "SPIC Product",
                "brand": "SPICBrand",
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
            if status_code in (200, 201):
                data = res.get("data") if isinstance(res, dict) else None
                if data is None:
                    try:
                        data = await res.json()
                    except Exception:
                        data = {}
                pid = data.get("product", {}).get("id") or data.get("product", {}).get("slug")
                self.admin_actions_log.append(f"افزودن محصول {pid}")
                self.log(f"   ✅ ادمین: محصول جدید {pid} اضافه شد.")
            else:
                self.log(f"   ❌ ایجاد محصول ناموفق بود: {status_code}", "FAIL")

    async def run_developer(self, before: Dict[str, Any], after: Dict[str, Any]):
        self.log("🔸 [نقش برنامه‌نویس] در حال بررسی تغییرات...")
        detected: List[str] = []
        for pid in before:
            if pid not in after:
                detected.append(f"محصول {pid} حذف شده است.")
        for pid in after:
            if pid not in before:
                detected.append(f"محصول جدید {pid} با قیمت {after[pid].get('price')} اضافه شده است.")
        for pid in before:
            if pid in after and before[pid].get("price") != after[pid].get("price"):
                detected.append(f"قیمت محصول {pid} از {before[pid].get('price')} به {after[pid].get('price')} تغییر کرده است.")
        if detected:
            self.log("🔸 برنامه‌نویس تغییرات زیر را کشف کرد:")
            for change in detected:
                self.log(f"   🕵️ {change}")
        else:
            self.log("🔸 برنامه‌نویس هیچ تغییری پیدا نکرد!")
        self.log("🔸 [نقش برنامه‌نویس] بررسی خود را پایان داد.\n")
        return detected

    async def run_customer(self, final_state: Dict[str, Any]):
        self.log("🟢 [نقش مشتری] وارد سایت فروشگاهی شد.")
        sample_id = "200"
        if sample_id not in final_state:
            self.log(f"   👀 مشتری متوجه شد که محصول {sample_id} در سایت نیست.")
        else:
            self.log(f"   👀 مشتری هنوز محصول {sample_id} را در سایت می‌بیند!")
        keyboard_id = "3200"
        if keyboard_id in final_state:
            self.log(f"   👀 مشتری قیمت محصول {keyboard_id} را {final_state[keyboard_id].get('price')} مشاهده کرد.")
        else:
            self.log(f"   ⚠️ مشتری محصول {keyboard_id} را پیدا نکرد!")
        self.log("🟢 [نقش مشتری] از سایت خارج شد.\n")

    def judge(self, detected_changes: List[str], admin_actions: List[str], final_db: Dict[str, Any]):
        self.log("⚖️ [داور] در حال مقایسه گزارش برنامه‌نویس با عملیات واقعی ادمین...")
        admin_count = len(admin_actions)
        dev_count = len(detected_changes)
        if admin_count == 0 and dev_count == 0:
            result = "PASS (سیستم بدون تغییر)"
        elif admin_count == dev_count:
            result = "✅ PASS - برنامه‌نویس تمام تغییرات ادمین را تشخیص داد!"
        else:
            result = f"❌ FAIL - برنامه‌نویس فقط {dev_count} تغییر پیدا کرد، در حالی که ادمین {admin_count} تغییر اعمال کرده بود!"
        self.log(f"⚖️ نتیجه نهایی: {result}")
        self.log("📋 لیست عملیات واقعی ادمین:")
        for act in admin_actions:
            self.log(f"   📌 {act}")
        self.log("\n" + "=" * 60 + "\n")
        return result

    async def run_cycle(self, steps: int = 1):
        counter = 0
        while True:
            counter += 1
            self.log(f"🚀 شروع سیکل شماره {counter}")
            async with await self._get_client() as client:
                before = await self._list_products(client)
                await self.run_admin(actions_count=1)
                after = await self._list_products(client)
                detected = await self.run_developer(before, after)
                await self.run_customer(after)
                self.judge(detected, self.admin_actions_log, after)
                self.admin_actions_log = []
            if steps == 1:
                self.log("🏁 پایان سیکل.", "FINAL")
                break
            steps -= 1
            if steps == 0:
                self.log("🏁 پایان مراحل.", "FINAL")
                break
            await asyncio.sleep(2)


if __name__ == "__main__":
    asyncio.run(RealSPICTestEngine().run_cycle(steps=3))
