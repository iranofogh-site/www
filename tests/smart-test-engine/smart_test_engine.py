import json
import copy
import time
import random
from datetime import datetime
from typing import Dict, List, Any, Callable

class SmartTestEngine:
    def __init__(self, log_file="spic.txt"):
        self.system_state = {
            "products": {
                100: {"name": "لپ‌تاپ", "price": 12000, "stock": 10},
                200: {"name": "موبایل", "price": 8000, "stock": 5},
                3200: {"name": "کیبورد", "price": 3200, "stock": 3},
            },
            "orders": {
                5001: {"user": "ali", "status": "pending", "total": 0}
            },
            "blog_posts": {
                901: {"title": "آموزش پایتون", "published": False}
            },
            "users": {
                "ali": {"name": "علی", "cart": []}
            }
        }
        self.initial_state = copy.deepcopy(self.system_state)
        self.impact_rules = {
            "product_price_update": {
                "affected_entities": ["products", "orders", "users.cart"],
                "expected_changes": {
                    "products.{id}.price": "new_price",
                    "orders.*.total": "recalculate",
                    "users.*.cart.*.price": "new_price"
                }
            },
            "product_add": {
                "affected_entities": ["products"],
                "expected_changes": {"products.{id}": "exists"}
            },
            "product_delete": {
                "affected_entities": ["products", "orders", "users.cart"],
                "expected_changes": {
                    "products.{id}": "not_exists",
                    "orders.*.items.{id}": "not_exists",
                    "users.*.cart.{id}": "not_exists"
                }
            },
            "order_status_change": {
                "affected_entities": ["orders"],
                "expected_changes": {"orders.{id}.status": "new_status"}
            },
            "blog_publish": {
                "affected_entities": ["blog_posts"],
                "expected_changes": {"blog_posts.{id}.published": True}
            }
        }
        self.log_file = log_file
        self.reset_log()
        self.attempt_counter = 0
        self.failed_operations = []

    def reset_log(self):
        with open(self.log_file, 'w', encoding='utf-8') as f:
            f.write(f"===== شروع موتور تست هوشمند (Smart Test) در {datetime.now()} =====\n\n")

    def log(self, message, level="INFO"):
        timestamp = datetime.now().strftime('%H:%M:%S')
        full = f"[{timestamp}] [{level}] {message}"
        with open(self.log_file, 'a', encoding='utf-8') as f:
            f.write(full + "\n")
        try:
            print(full)
        except Exception:
            pass

    def get_nested_value(self, state: Dict, path: str):
        parts = path.split('.')
        current = state
        for part in parts:
            if part.isdigit():
                part = int(part)
            if isinstance(current, dict) and part in current:
                current = current[part]
            elif isinstance(current, list) and isinstance(part, int) and part < len(current):
                current = current[part]
            else:
                return None
        return current

    def set_nested_value(self, state: Dict, path: str, value):
        parts = path.split('.')
        current = state
        for part in parts[:-1]:
            if part.isdigit():
                part = int(part)
            if part not in current:
                current[part] = {}
            current = current[part]
        last = parts[-1]
        if last.isdigit():
            last = int(last)
        current[last] = value

    def detect_operation_type(self, before: Dict, after: Dict) -> str:
        for pid in before.get("products", {}):
            if pid in after.get("products", {}):
                if before["products"][pid].get("price") != after["products"][pid].get("price"):
                    return "product_price_update"
        for pid in before.get("products", {}):
            if pid not in after.get("products", {}):
                return "product_delete"
        for pid in after.get("products", {}):
            if pid not in before.get("products", {}):
                return "product_add"
        for oid in before.get("orders", {}):
            if oid in after.get("orders", {}):
                if before["orders"][oid].get("status") != after["orders"][oid].get("status"):
                    return "order_status_change"
        for pid in before.get("blog_posts", {}):
            if pid in after.get("blog_posts", {}):
                if before["blog_posts"][pid].get("published") != after["blog_posts"][pid].get("published"):
                    return "blog_publish"
        return "unknown"

    def extract_operation_params(self, before: Dict, after: Dict, op_type: str) -> Dict:
        params = {}
        if op_type == "product_price_update":
            for pid in before.get("products", {}):
                if pid in after.get("products", {}):
                    if before["products"][pid]["price"] != after["products"][pid]["price"]:
                        params["id"] = pid
                        params["new_price"] = after["products"][pid]["price"]
                        params["old_price"] = before["products"][pid]["price"]
                        break
        elif op_type == "product_delete":
            for pid in before.get("products", {}):
                if pid not in after.get("products", {}):
                    params["id"] = pid
                    break
        elif op_type == "product_add":
            for pid in after.get("products", {}):
                if pid not in before.get("products", {}):
                    params["id"] = pid
                    params["product_data"] = after["products"][pid]
                    break
        elif op_type == "order_status_change":
            for oid in before.get("orders", {}):
                if oid in after.get("orders", {}):
                    if before["orders"][oid]["status"] != after["orders"][oid]["status"]:
                        params["id"] = oid
                        params["new_status"] = after["orders"][oid]["status"]
                        break
        elif op_type == "blog_publish":
            for pid in before.get("blog_posts", {}):
                if pid in after.get("blog_posts", {}):
                    if before["blog_posts"][pid]["published"] != after["blog_posts"][pid]["published"]:
                        params["id"] = pid
                        params["published"] = after["blog_posts"][pid]["published"]
                        break
        return params

    def verify_impacts(self, before: Dict, after: Dict, op_type: str, params: Dict) -> (bool, List[str]):
        if op_type not in self.impact_rules:
            self.log(f"⚠️ هیچ قانون تأثیری برای عملیات '{op_type}' تعریف نشده است!", "WARN")
            return True, []
        rules = self.impact_rules[op_type]
        errors = []
        for path_template, expected in rules["expected_changes"].items():
            path = path_template.format(**params) if "{id}" in path_template else path_template
            if expected == "exists":
                if self.get_nested_value(after, path) is None:
                    errors.append(f"موجودیت '{path}' باید وجود داشته باشد، اما وجود ندارد!")
            elif expected == "not_exists":
                if self.get_nested_value(after, path) is not None:
                    errors.append(f"موجودیت '{path}' نباید وجود داشته باشد، اما وجود دارد!")
            elif expected == "recalculate":
                before_val = self.get_nested_value(before, path)
                after_val = self.get_nested_value(after, path)
                if before_val == after_val:
                    errors.append(f"مقدار '{path}' باید تغییر می‌کرد (recalculate)، اما تغییر نکرده است!")
            else:
                if params.get(expected) is not None:
                    after_val = self.get_nested_value(after, path)
                    if after_val != params[expected]:
                        errors.append(f"مقدار '{path}' باید برابر {params[expected]} باشد، ولی {after_val} است!")
                else:
                    before_val = self.get_nested_value(before, path)
                    after_val = self.get_nested_value(after, path)
                    if before_val == after_val:
                        errors.append(f"مقدار '{path}' باید تغییر می‌کرد، ولی تغییری نکرده است!")
        return len(errors) == 0, errors

    def simulate_operation(self) -> Dict:
        new_state = copy.deepcopy(self.system_state)
        operations = [
            lambda: self._simulate_price_update(new_state),
            lambda: self._simulate_product_delete(new_state),
            lambda: self._simulate_product_add(new_state),
            lambda: self._simulate_order_status_change(new_state),
            lambda: self._simulate_blog_publish(new_state),
        ]
        op = random.choice(operations)
        op()
        return new_state

    def _simulate_price_update(self, state):
        pid = random.choice(list(state["products"].keys()))
        old_price = state["products"][pid]["price"]
        new_price = old_price + random.randint(-5000, 5000)
        state["products"][pid]["price"] = max(1000, new_price)
        if random.random() > 0.2:
            for user in state["users"].values():
                for cart_item in user.get("cart", []):
                    if cart_item.get("id") == pid:
                        cart_item["price"] = new_price
        return state

    def _simulate_product_delete(self, state):
        pid = random.choice(list(state["products"].keys()))
        del state["products"][pid]
        for user in state["users"].values():
            user["cart"] = [item for item in user.get("cart", []) if item.get("id") != pid]
        return state

    def _simulate_product_add(self, state):
        new_id = max(state["products"].keys()) + 1
        state["products"][new_id] = {
            "name": f"محصول جدید {new_id}",
            "price": random.randint(1000, 20000),
            "stock": random.randint(1, 20)
        }
        return state

    def _simulate_order_status_change(self, state):
        oid = random.choice(list(state["orders"].keys()))
        new_status = random.choice(["pending", "processing", "shipped", "delivered"])
        state["orders"][oid]["status"] = new_status
        return state

    def _simulate_blog_publish(self, state):
        pid = random.choice(list(state["blog_posts"].keys()))
        state["blog_posts"][pid]["published"] = True
        return state

    def run_smart_test(self, max_attempts=10):
        self.log("🚀 موتور تست هوشمند شروع به کار کرد...")
        while self.attempt_counter < max_attempts:
            self.attempt_counter += 1
            self.log(f"\n🔁 تلاش شماره {self.attempt_counter}", "CYCLE")
            before_state = copy.deepcopy(self.system_state)
            after_state = self.simulate_operation()
            op_type = self.detect_operation_type(before_state, after_state)
            if op_type == "unknown":
                self.log("⚠️ عملیات ناشناخته! ادامه نمی‌دهیم.", "WARN")
                continue
            params = self.extract_operation_params(before_state, after_state, op_type)
            self.log(f"📌 عملیات تشخیص داده شد: {op_type} با پارامترهای {params}", "INFO")
            self.system_state = after_state
            success, errors = self.verify_impacts(before_state, after_state, op_type, params)
            if success:
                self.log(f"✅ تست با موفقیت (سبز) انجام شد! عملیات '{op_type}' به‌درستی روی تمام اندپوینت‌ها اعمال شد.", "PASS")
                self.log(f"🏁 فرآیند پس از {self.attempt_counter} تلاش به پایان رسید.", "FINAL")
                return True
            else:
                self.log(f"❌ تست شکست خورد! خطاهای زیر مشاهده شد:", "FAIL")
                for err in errors:
                    self.log(f"   ⚠️ {err}", "ERROR")
                self.failed_operations.append({
                    "attempt": self.attempt_counter,
                    "operation": op_type,
                    "params": params,
                    "errors": errors,
                    "before": before_state,
                    "after": after_state
                })
                self.log(f"🔄 دیباگ: عملیات را با همان داده‌ها تکرار می‌کنیم (تلاش بعدی)...", "RETRY")
                self.system_state = copy.deepcopy(before_state)
                time.sleep(1)
        self.log(f"⛔ پس از {max_attempts} تلاش، تست به نتیجه نرسید. فایل لاگ را بررسی کنید.", "FATAL")
        return False

    def save_report(self):
        with open("debug_report.json", "w", encoding="utf-8") as f:
            json.dump(self.failed_operations, f, ensure_ascii=False, indent=2)
        self.log("📄 گزارش دیباگ در فایل debug_report.json ذخیره شد.", "INFO")

if __name__ == "__main__":
    engine = SmartTestEngine()
    engine.run_smart_test(max_attempts=10)
    engine.save_report()
