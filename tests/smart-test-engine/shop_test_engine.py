import json
import copy
import random
import time
from datetime import datetime

class ECommerceSPIC:
    def __init__(self, log_file="spic.txt"):
        self.product_price = 100_000
        self.inventory_count = 5
        self.order_status = "pending"
        self.cart_items = 0
        self.user_address = None
        self.shipping_cost = 0
        self.payment_confirmed = False
        self.shipping_confirmed = False
        self.delivered = False
        self.attempt_number = 0
        self.log_file = log_file
        self.reset_log()

    def reset_log(self):
        with open(self.log_file, 'w', encoding='utf-8') as f:
            f.write(f"===== شروع مانیتورینگ فرآیند خرید (حلقه تا سبز شدن) در {datetime.now()} =====\n\n")

    def log(self, message, step_type="INFO"):
        timestamp = datetime.now().strftime('%H:%M:%S')
        full_msg = f"[{timestamp}] [{step_type}] {message}"
        with open(self.log_file, 'a', encoding='utf-8') as f:
            f.write(full_msg + "\n")
        try:
            print(full_msg)
        except Exception:
            pass

    def reset_state(self):
        self.product_price = random.randint(80_000, 120_000)
        self.inventory_count = 5
        self.order_status = "pending"
        self.cart_items = 0
        self.user_address = None
        self.shipping_cost = 0
        self.payment_confirmed = False
        self.shipping_confirmed = False
        self.delivered = False
        self.log(f"🔄 ریست کامل وضعیت. قیمت جدید محصول: {self.product_price:,} تومان", "RESET")

    def step_1_add_to_cart(self):
        self.log("🛒 مرحله 1: کاربر در حال افزودن محصول به سبد خرید...", "USER")
        self.cart_items = 1
        self.order_status = "cart_updated"
        return True

    def step_2_admin_confirm_order(self):
        self.log("🧑‍💼 مرحله 2: ادمین در حال بررسی نوسان قیمت و تأیید سفارش...", "ADMIN")
        price_fluctuation = random.choice([-15, -5, 0, 5, 20])
        new_price = self.product_price * (1 + price_fluctuation / 100)
        if abs(price_fluctuation) > 10:
            self.log(f"❌ نوسان شدید قیمت ({price_fluctuation}%)! ادمین سفارش را رد کرد. (قرمز)", "FAIL")
            return False
        self.product_price = int(new_price)
        self.order_status = "admin_approved"
        self.log(f"✅ ادمین قیمت جدید را تأیید کرد: {self.product_price:,} تومان", "PASS")
        return True

    def step_3_user_enter_address(self):
        self.log("📍 مرحله 3: کاربر آدرس تحویل را وارد می‌کند...", "USER")
        self.user_address = "تهران، خیابان ولیعصر، پلاک ۱۲"
        return True

    def step_4_system_calc_shipping(self):
        self.log("📦 مرحله 4: سیستم در حال محاسبه خودکار هزینه ارسال به مقصد...", "SYSTEM")
        self.shipping_cost = random.choice([15_000, 25_000, 35_000])
        self.log(f"✅ هزینه ارسال محاسبه شد: {self.shipping_cost:,} تومان", "PASS")
        return True

    def step_5_user_payment(self):
        self.log("💳 مرحله 5: کاربر در حال انجام پرداخت...", "USER")
        if random.random() < 0.3:
            self.log("❌ خطا در اتصال به درگاه پرداخت! پرداخت ناموفق. (قرمز)", "FAIL")
            return False
        self.payment_confirmed = True
        self.order_status = "payment_done"
        self.log("✅ پرداخت با موفقیت انجام شد.", "PASS")
        return True

    def step_6_system_confirm_payment(self):
        self.log("🏦 مرحله 6: سیستم در حال تأیید واریز مبلغ از سوی بانک...", "SYSTEM")
        if not self.payment_confirmed:
            return False
        self.log("✅ مبلغ واریز شده در حساب فروشنده تأیید شد.", "PASS")
        return True

    def step_7_admin_change_status(self):
        self.log("📋 مرحله 7: ادمین وضعیت سفارش را به 'در حال پردازش' تغییر می‌دهد...", "ADMIN")
        self.order_status = "processing"
        self.log("✅ وضعیت سفارش به 'در حال پردازش' به‌روزرسانی شد.", "PASS")
        return True

    def step_8_system_deduct_inventory(self):
        self.log("📊 مرحله 8: سیستم در حال کسر از موجودی انبار...", "SYSTEM")
        if self.inventory_count <= 0:
            self.log("❌ موجودی انبار به اتمام رسیده است! (قرمز)", "FAIL")
            return False
        self.inventory_count -= 1
        self.log(f"✅ موجودی انبار کاهش یافت. موجودی فعلی: {self.inventory_count}", "PASS")
        return True

    def step_9_admin_confirm_shipping(self):
        self.log("🚚 مرحله 9: ادمین در حال تأیید نهایی ارسال کالا به پست...", "ADMIN")
        if random.random() < 0.2:
            self.log("❌ ادمین امروز فرصت تأیید ارسال را ندارد! (قرمز)", "FAIL")
            return False
        self.shipping_confirmed = True
        self.order_status = "shipped"
        self.log("✅ تأیید نهایی ارسال توسط ادمین انجام شد.", "PASS")
        return True

    def step_10_user_track_live(self):
        self.log("📡 مرحله 10: کاربر در حال رصد زنده وضعیت سفارش در سایت...", "USER")
        tracking_status = f"سفارش شما در وضعیت '{self.order_status}' قرار دارد."
        self.log(f"✅ وضعیت لحظه‌ای: {tracking_status}", "PASS")
        return True

    def step_11_user_receive(self):
        self.log("📬 مرحله 11: کاربر بسته را از مأمور پست تحویل گرفت.", "USER")
        if not self.shipping_confirmed:
            self.log("❌ خطا: سفارش هنوز ارسال نشده که کاربر بخواهد تحویل بگیرد!", "FAIL")
            return False
        return True

    def step_12_system_delivered(self):
        self.log("✅ مرحله 12: سیستم وضعیت نهایی را به 'تحویل داده شده' تغییر داد.", "SYSTEM")
        self.delivered = True
        self.order_status = "delivered"
        self.log("🎉 **فرآیند خرید با موفقیت کامل شد. (سبز)**", "FINAL")
        return True

    def run_full_process(self):
        steps = [
            self.step_1_add_to_cart,
            self.step_2_admin_confirm_order,
            self.step_3_user_enter_address,
            self.step_4_system_calc_shipping,
            self.step_5_user_payment,
            self.step_6_system_confirm_payment,
            self.step_7_admin_change_status,
            self.step_8_system_deduct_inventory,
            self.step_9_admin_confirm_shipping,
            self.step_10_user_track_live,
            self.step_11_user_receive,
            self.step_12_system_delivered
        ]
        for i, step_func in enumerate(steps, 1):
            result = step_func()
            if not result:
                self.log(f"⛔ فرآیند در مرحله {i} متوقف شد (قرمز). شروع مجدد از ابتدا...", "ERROR")
                return False
            time.sleep(0.2)
        return True

    def start_loop(self):
        while True:
            self.attempt_number += 1
            self.log(f"\n🚀 ===== شروع تلاش شماره {self.attempt_number} =====", "CYCLE")
            self.reset_state()
            success = self.run_full_process()
            if success:
                self.log(f"\n🏆🏆🏆 فرآیند پس از {self.attempt_number} بار تلاش، با موفقیت (سبز) به پایان رسید! 🏆🏆🏆", "FINAL")
                break
            else:
                self.log(f"\n⏳ تلاش شماره {self.attempt_number} ناموفق بود. ۲ ثانیه صبر کرده و دوباره امتحان می‌کنم...", "RETRY")
                time.sleep(2)


if __name__ == "__main__":
    tester = ECommerceSPIC()
    tester.start_loop()
