import json
import copy
import random
from datetime import datetime
import time

class SPICTestEngine:
    def __init__(self, log_file="spic.txt"):
        self.original_db = {
            100: {"name": "لپ‌تاپ", "price": 12000},
            200: {"name": "موبایل", "price": 8000},
            300: {"name": "هدفون", "price": 2500},
            3200: {"name": "کیبورد", "price": 3200},
            400: {"name": "ماوس", "price": 500}
        }
        self.current_db = copy.deepcopy(self.original_db)
        self.admin_actions_log = []
        self.log_file = log_file
        self.clear_log()

    def clear_log(self):
        with open(self.log_file, 'w', encoding='utf-8') as f:
            f.write(f"===== شروع لاگ تست ناآگاهانه (SPIC) در {datetime.now()} =====\n\n")

    def log(self, message):
        with open(self.log_file, 'a', encoding='utf-8') as f:
            f.write(f"[{datetime.now().strftime('%H:%M:%S')}] {message}\n")
        try:
            print(message)
        except Exception:
            pass

    def run_admin(self, actions_count=1):
        self.log("🔹 [نقش ادمین] وارد پنل مدیریت شد.")
        possible_actions = [
            {"type": "delete", "id": 200},
            {"type": "update_price", "id": 3200, "new_price": 1500},
            {"type": "update_price", "id": 100, "new_price": 9999},
            {"type": "delete", "id": 400},
            {"type": "add", "id": 999, "name": "تبلت", "price": 7000}
        ]
        chosen_actions = random.sample(possible_actions, min(actions_count, len(possible_actions)))
        for action in chosen_actions:
            try:
                if action["type"] == "delete":
                    deleted_item = self.current_db.pop(action["id"], None)
                    self.admin_actions_log.append(f"حذف محصول {action['id']}")
                    self.log(f"   ✅ ادمین: محصول {action['id']} را حذف کرد.")
                elif action["type"] == "update_price":
                    old_price = self.current_db[action["id"]]["price"]
                    self.current_db[action["id"]]["price"] = action["new_price"]
                    self.admin_actions_log.append(f"ویرایش قیمت محصول {action['id']} به {action['new_price']}")
                    self.log(f"   ✅ ادمین: قیمت محصول {action['id']} را از {old_price} به {action['new_price']} تغییر داد.")
                elif action["type"] == "add":
                    self.current_db[action["id"]] = {"name": action["name"], "price": action["price"]}
                    self.admin_actions_log.append(f"افزودن محصول {action['id']} با نام {action['name']}")
                    self.log(f"   ✅ ادمین: محصول جدید {action['id']} با نام {action['name']} اضافه شد.")
            except KeyError:
                self.log(f"   ⚠️ خطا: محصول {action.get('id')} در دیتابیس وجود ندارد!")
        self.log("🔹 [نقش ادمین] از پنل خارج شد.\n")
        return self.current_db

    def run_developer(self, before_state, after_state):
        self.log("🔸 [نقش برنامه‌نویس] در حال بررسی دیتابیس برای یافتن تغییرات...")
        detected_changes = []
        for pid in before_state:
            if pid not in after_state:
                detected_changes.append(f"محصول {pid} حذف شده است.")
        for pid in after_state:
            if pid not in before_state:
                detected_changes.append(f"محصول جدید {pid} با قیمت {after_state[pid]['price']} اضافه شده است.")
        for pid in before_state:
            if pid in after_state:
                if before_state[pid]["price"] != after_state[pid]["price"]:
                    detected_changes.append(
                        f"قیمت محصول {pid} از {before_state[pid]['price']} به {after_state[pid]['price']} تغییر کرده است."
                    )
        if detected_changes:
            self.log("🔸 برنامه‌نویس تغییرات زیر را کشف کرد:")
            for change in detected_changes:
                self.log(f"   🕵️‍♂️ {change}")
        else:
            self.log("🔸 برنامه‌نویس هیچ تغییری در سیستم پیدا نکرد!")
        self.log("🔸 [نقش برنامه‌نویس] بررسی خود را پایان داد.\n")
        return detected_changes

    def run_customer(self, final_state):
        self.log("🟢 [نقش مشتری] وارد سایت فروشگاهی شد و محصولات را مشاهده کرد.")
        if 200 not in final_state:
            self.log("   👀 مشتری متوجه شد که محصول 200 (موبایل) در سایت نیست (حذف شده).")
        else:
            self.log("   👀 مشتری هنوز محصول 200 را در سایت می‌بیند!")
        if 3200 in final_state:
            self.log(f"   👀 مشتری قیمت محصول 3200 (کیبورد) را {final_state[3200]['price']} مشاهده کرد.")
        else:
            self.log("   ⚠️ مشتری محصول 3200 را در سایت پیدا نکرد (احتمالاً حذف شده)!")
        self.log("🟢 [نقش مشتری] از سایت خارج شد.\n")
        return True

    def judge(self, detected_changes, admin_actions, final_db):
        self.log("⚖️ [داور] در حال مقایسه 'گزارش برنامه‌نویس' با 'عملیات واقعی ادمین'...")
        admin_action_count = len(admin_actions)
        dev_find_count = len(detected_changes)
        if admin_action_count == 0 and dev_find_count == 0:
            result = "PASS (سیستم بدون تغییر)"
        elif admin_action_count == dev_find_count:
            result = "✅ PASS - برنامه‌نویس تمام تغییرات ادمین را به‌درستی تشخیص داد!"
        else:
            result = f"❌ FAIL - برنامه‌نویس فقط {dev_find_count} تغییر پیدا کرد، در حالی که ادمین {admin_action_count} تغییر اعمال کرده بود!"
        self.log(f"⚖️ نتیجه نهایی: {result}")
        self.log("📋 لیست عملیات واقعی ادمین:")
        for act in admin_actions:
            self.log(f"   📌 {act}")
        self.log("\n" + "="*60 + "\n")
        return result

    def run_cycle(self, steps=1):
        counter = 0
        while True:
            counter += 1
            self.log(f"🚀 شروع سیکل شماره {counter}")
            before_state = copy.deepcopy(self.current_db)
            self.run_admin(actions_count=1)
            after_state = copy.deepcopy(self.current_db)
            detected = self.run_developer(before_state, after_state)
            self.run_customer(self.current_db)
            self.judge(detected, self.admin_actions_log, self.current_db)
            self.admin_actions_log = []
            if steps == 1:
                self.log("🏁 تعداد مراحل به اتمام رسید (1 مرحله). خروج از حلقه.")
                break
            elif steps > 1:
                steps -= 1
                if steps == 0:
                    self.log("🏁 تعداد مراحل مشخص‌شده به اتمام رسید. خروج از حلقه.")
                    break
            else:
                time.sleep(2)
                self.log("🔄 ادامه اجرای حلقه بی‌نهایت... (Ctrl+C برای توقف)\n")


if __name__ == "__main__":
    engine = SPICTestEngine()
    engine.run_cycle(steps=3)
