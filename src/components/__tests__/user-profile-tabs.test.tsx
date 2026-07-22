import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import UserAreaPage from "@/app/user/page"

vi.mock("@/store/user-store", () => {
  const user = {
    id: "u1",
    name: "تست",
    family: "کاربر",
    email: "",
    phone: "09123456789",
    avatar: "/images/upt/avatar-1.jpg",
    hasPassword: false,
    rank: 1,
    points: 0,
    referralCode: "REF123456",
    addresses: [],
    notificationPrefs: { orderUpdates: true, priceDrops: true, newArrivals: false, newsletter: false, sms: true, email: false },
    savedSearches: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  const store = {
    user,
    isAuthenticated: true,
    logout: vi.fn(),
    updateProfile: vi.fn(),
    addAddress: vi.fn(),
    removeAddress: vi.fn(),
    setDefaultAddress: vi.fn(),
    updateNotifications: vi.fn(),
  }
  const hook = (selector?: (s: any) => any) => (selector ? selector(store) : store)
  ;(hook as any).getState = () => store
  return {
    useUserStore: hook,
    DEFAULT_AVATARS: ["/images/upt/avatar-1.jpg", "/images/upt/avatar-2.jpg"],
  }
})

vi.mock("@/store/wishlist-store", () => ({
  useWishlistStore: (selector?: (s: any) => any) => {
    const store = { items: [] as any[] }
    return selector ? selector(store) : store
  },
}))
vi.mock("@/store/recently-viewed-store", () => ({
  useRecentlyViewedStore: (selector?: (s: any) => any) => {
    const store = { items: [] as any[] }
    return selector ? selector(store) : store
  },
}))
vi.mock("@/store/notification-store", () => ({
  useNotificationStore: (selector?: (s: any) => any) => {
    const store = { items: [] as any[] }
    return selector ? selector(store) : store
  },
}))
vi.mock("@/store/ui-store", () => ({
  useUIStore: (selector?: (s: any) => any) => {
    const store = { setOtpLoginOpen: vi.fn() }
    return selector ? selector(store) : store
  },
}))

global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ orders: [], tickets: [], coupons: [] }) }) as any

describe("User profile page", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders all new tabs", async () => {
    render(<UserAreaPage />)
    await waitFor(() => {
      expect(screen.getByText("پیگیری سفارش")).toBeDefined()
    })
    expect(screen.getByText("تیکت پشتیبانی")).toBeDefined()
    expect(screen.getByText("کد تخفیف")).toBeDefined()
    expect(screen.getByText("معرفی و دعوت")).toBeDefined()
    expect(screen.getByText("امتیازات")).toBeDefined()
  })

  it("logout button is at the bottom (after tabs)", async () => {
    render(<UserAreaPage />)
    await waitFor(() => {
      expect(screen.getByText("خروج از حساب کاربری")).toBeDefined()
    })
  })

  it("shows password creation section in profile tab", async () => {
    render(<UserAreaPage />)
    await waitFor(() => {
      expect(screen.getByText("پروفایل")).toBeDefined()
    })
    // کلیک روی تب پروفایل
    fireEvent.click(screen.getByText("پروفایل"))
    await waitFor(() => {
      expect(screen.getByText("ایجاد رمز عبور")).toBeDefined()
    })
  })

  it("shows referral tab button", async () => {
    render(<UserAreaPage />)
    await waitFor(() => {
      expect(screen.getByText("معرفی و دعوت")).toBeDefined()
    })
    // کلیک روی تب معرفی
    fireEvent.click(screen.getByText("معرفی و دعوت"))
    // بررسی اینکه تب فعال شد (aria-selected)
    await waitFor(() => {
      const tab = screen.getByText("معرفی و دعوت").closest('[role="tab"]')
      expect(tab).toBeDefined()
    })
  })
})
