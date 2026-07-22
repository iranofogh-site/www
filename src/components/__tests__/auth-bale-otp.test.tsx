/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import * as React from "react";

// ── Mocks برای کامپوننت OtpLoginModal ──────────────────────────────────────
vi.mock("@/store/ui-store", () => ({
  useUIStore: () => ({
    otpLoginOpen: true,
    setOtpLoginOpen: vi.fn(),
  }),
}));

// از ماژول واقعی user-store استفاده می‌کنیم و متدها را با spy جایگزین می‌کنیم
vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ children, open }: any) => (open ? <div>{children}</div> : null),
  DialogContent: ({ children }: any) => <div>{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <h2>{children}</h2>,
  DialogDescription: ({ children }: any) => <p>{children}</p>,
}));

vi.mock("@/components/ui/tabs", () => ({
  Tabs: ({ children }: any) => <div>{children}</div>,
  TabsList: ({ children }: any) => <div>{children}</div>,
  TabsTrigger: ({ children, value }: any) => <button data-tab={value}>{children}</button>,
  TabsContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} {...props}>
      {children}
    </button>
  ),
}));

vi.mock("@/components/ui/input", () => ({
  Input: (props: any) => <input {...props} />,
}));

vi.mock("@/components/ui/label", () => ({
  Label: ({ children, ...props }: any) => <label {...props}>{children}</label>,
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import { OtpLoginModal } from "@/components/otp-login-modal";
import { useUserStore } from "@/store/user-store";

let sendOtpSpy: any;
let verifyOtpSpy: any;

describe("احراز هویت با بله (Bale OTP)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sendOtpSpy = vi.spyOn(useUserStore.getState(), "sendOtp").mockResolvedValue({
      success: true,
      message: "کد تایید ارسال شد",
    });
    verifyOtpSpy = vi.spyOn(useUserStore.getState(), "verifyOtp").mockResolvedValue(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("فرم ورود فقط شماره تماس را دریافت می‌کند (بدون ایمیل)", () => {
    render(<OtpLoginModal />);
    expect(screen.getByPlaceholderText("۰۹۱۲۳۴۵۶۷۸۹")).toBeDefined();
    // دکمه ایمیل نباید وجود داشته باشد
    expect(screen.queryByText("ایمیل")).toBeNull();
  });

  it("ارسال کد تایید شماره تماس را به sendOtp می‌فرستد", async () => {
    render(<OtpLoginModal />);

    const phoneInput = screen.getByPlaceholderText("۰۹۱۲۳۴۵۶۷۸۹");
    fireEvent.change(phoneInput, { target: { value: "09123456789" } });

    const sendBtn = screen.getByText("ارسال کد تایید");
    fireEvent.click(sendBtn);

    await waitFor(() => {
      expect(sendOtpSpy).toHaveBeenCalledWith("09123456789", "phone");
    });
  });

  it("ارسال کد تایید شماره تماس را به sendOtp می‌فرستد", async () => {
    render(<OtpLoginModal />);

    const phoneInput = screen.getByPlaceholderText("۰۹۱۲۳۴۵۶۷۸۹");
    fireEvent.change(phoneInput, { target: { value: "09123456789" } });

    const sendBtn = screen.getByText("ارسال کد تایید");
    fireEvent.click(sendBtn);

    await waitFor(() => {
      expect(sendOtpSpy).toHaveBeenCalledWith("09123456789", "phone");
    });
  });

  it("پس از ارسال موفق، وارد مرحله وارد کردن کد می‌شود", async () => {
    render(<OtpLoginModal />);

    const phoneInput = screen.getByPlaceholderText("۰۹۱۲۳۴۵۶۷۸۹");
    fireEvent.change(phoneInput, { target: { value: "09123456789" } });
    fireEvent.click(screen.getByText("ارسال کد تایید"));

    await waitFor(() => {
      expect(screen.getByText("تایید و ورود")).toBeDefined();
    });
  });

  it("تأیید کد با ورودی صحیح، verifyOtp را صدا می‌زند", async () => {
    render(<OtpLoginModal />);

    fireEvent.change(screen.getByPlaceholderText("۰۹۱۲۳۴۵۶۷۸۹"), {
      target: { value: "09123456789" },
    });
    fireEvent.click(screen.getByText("ارسال کد تایید"));

    await waitFor(() => screen.getByText("تایید و ورود"));

    const codeInput = screen.getByPlaceholderText("____");
    fireEvent.change(codeInput, { target: { value: "12345" } });
    fireEvent.click(screen.getByText("تایید و ورود"));

    await waitFor(() => {
      expect(verifyOtpSpy).toHaveBeenCalledWith("09123456789", "12345", "phone");
    });
  });

  it("ورودی کد کمتر از ۴ رقم باعث خطا می‌شود", async () => {
    render(<OtpLoginModal />);

    fireEvent.change(screen.getByPlaceholderText("۰۹۱۲۳۴۵۶۷۸۹"), {
      target: { value: "09123456789" },
    });
    fireEvent.click(screen.getByText("ارسال کد تایید"));

    await waitFor(() => screen.getByText("تایید و ورود"));

    const codeInput = screen.getByPlaceholderText("____");
    fireEvent.change(codeInput, { target: { value: "12" } });
    fireEvent.click(screen.getByText("تایید و ورود"));

    expect(verifyOtpSpy).not.toHaveBeenCalled();
  });
});

describe("user-store: sendOtp / verifyOtp (Bale)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("sendOtp برای تلفن به اندپوینت درست زنگ می‌زند", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, message: "کد ارسال شد" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await useUserStore.getState().sendOtp("09123456789", "phone");

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/otp/send",
      expect.objectContaining({ method: "POST" })
    );
    expect(result.success).toBe(true);
  });

  it("sendOtp خطای شبکه را مدیریت می‌کند", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("network"))
    );

    const result = await useUserStore.getState().sendOtp("09123456789", "phone");

    expect(result.success).toBe(false);
  });

  it("verifyOtp کد صحیح را تأیید می‌کند", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        user: { id: "u1", name: "تست", email: "", phone: "09123456789" },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const ok = await useUserStore.getState().verifyOtp("09123456789", "12345", "phone");

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/otp/verify",
      expect.objectContaining({ method: "POST" })
    );
    expect(ok).toBe(true);
    expect(useUserStore.getState().isAuthenticated).toBe(true);
  });

  it("verifyOtp کد اشتباه را رد می‌کند", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ success: false, message: "کد اشتباه" }),
      })
    );

    const ok = await useUserStore.getState().verifyOtp("09123456789", "00000", "phone");

    expect(ok).toBe(false);
  });
});
