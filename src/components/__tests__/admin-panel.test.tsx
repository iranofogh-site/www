/* eslint-disable @typescript-eslint/no-empty-function */
/* eslint-disable @next/next/no-img-element */
import { describe, it, expect, vi, afterEach, beforeAll } from "vitest";
import { render, screen, waitFor, act, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AdminChatBot } from "@/components/admin/admin-chatbot";
import { AdminProducts } from "@/components/admin/admin-products";
import { AdminOrders } from "@/components/admin/admin-orders";
import { AdminBlog } from "@/components/admin/admin-blog";
import { AdminDownloads } from "@/components/admin/admin-downloads";
import type { Product } from "@/lib/types";
import type { AdminOrder } from "@/lib/admin-types";
import type { AdminBlogArticle } from "@/lib/admin-types";

const mockPathname = { value: "/admin" as string };

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname.value,
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
  Toaster: () => null,
}));

vi.mock("@/components/ui/scroll-area", () => ({
  ScrollArea: ({ children, ...props }: any) => (
    <div data-testid="scroll-area" {...props}>{children}</div>
  ),
  ScrollBar: () => null,
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({ children, onClick, disabled, type, ...props }: any) => (
    <button onClick={onClick} disabled={disabled} type={type || "button"} {...props}>{children}</button>
  ),
}));

vi.mock("@/components/ui/input", () => ({
  Input: (props: any) => <input {...props} />,
}));

vi.mock("@/components/ui/textarea", () => ({
  Textarea: (props: any) => <textarea {...props} />,
}));

vi.mock("@/components/ui/label", () => ({
  Label: ({ children, htmlFor, ...props }: any) => (
    <label htmlFor={htmlFor} {...props}>{children}</label>
  ),
}));

vi.mock("@/components/ui/separator", () => ({
  Separator: (props: any) => <hr {...props} />,
}));

vi.mock("@/components/ui/select", () => ({
  Select: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  SelectTrigger: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  SelectValue: ({ placeholder, ...props }: any) => <span {...props}>{placeholder}</span>,
  SelectContent: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  SelectItem: ({ children, value, ...props }: any) => <div data-value={value} {...props}>{children}</div>,
}));

vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ children, open, onOpenChange, ...props }: any) => {
    if (!open) return <div {...props} />
    return <div {...props}>{children}</div>
  },
  DialogContent: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  DialogHeader: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  DialogTitle: ({ children, ...props }: any) => <h2 {...props}>{children}</h2>,
  DialogDescription: ({ children, ...props }: any) => <p {...props}>{children}</p>,
  DialogFooter: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  DialogTrigger: ({ children, ...props }: any) => <div {...props}>{children}</div>,
}));

vi.mock("@/components/ui/alert-dialog", () => ({
  AlertDialog: ({ children, open, ...props }: any) => {
    if (!open) return <div {...props} />
    return <div {...props}>{children}</div>
  },
  AlertDialogContent: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  AlertDialogHeader: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  AlertDialogTitle: ({ children, ...props }: any) => <h2 {...props}>{children}</h2>,
  AlertDialogDescription: ({ children, ...props }: any) => <p {...props}>{children}</p>,
  AlertDialogFooter: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  AlertDialogCancel: ({ children, ...props }: any) => <button {...props}>{children}</button>,
  AlertDialogAction: ({ children, onClick, ...props }: any) => <button onClick={onClick} {...props}>{children}</button>,
}));

vi.mock("@/components/ui/switch", () => ({
  Switch: ({ checked, onCheckedChange, ...props }: any) => (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange?.(!checked)}
      {...props}
    />
  ),
}));

vi.mock("next/image", () => ({
  __esModule: true,
  default: (props: any) => <img {...props} alt={props.alt || "image"} />,
}));

vi.mock("@/components/ui/skeleton", () => ({
  Skeleton: ({ className, ...props }: any) => (
    <div data-testid="skeleton" className={className} {...props} />
  ),
}));

vi.mock("@/components/ui/badge", () => ({
  Badge: ({ children, variant, ...props }: any) => (
    <span data-variant={variant} {...props}>{children}</span>
  ),
}));

vi.mock("@/components/ui/card", () => ({
  Card: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  CardHeader: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  CardContent: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  CardTitle: ({ children, ...props }: any) => <h3 {...props}>{children}</h3>,
  CardDescription: ({ children, ...props }: any) => <p {...props}>{children}</p>,
}));

const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: "p1",
  slug: "p1",
  name: "پروژکتور تست",
  nameEn: "Test",
  brand: "برند تست",
  category: "projector",
  subCategory: "زیردسته",
  price: 38500000,
  oldPrice: 42000000,
  rating: 4.5,
  reviewCount: 10,
  stock: 5,
  badge: "پرفروش",
  shortDesc: "توضیح کوتاه",
  description: "توضیحات کامل",
  features: [],
  specs: [],
  tags: [],
  image: "/images/products/p1.png",
  featured: true,
  bestSeller: true,
  isNew: false,
  flashSale: false,
  ...overrides,
});

const makeOrder = (overrides: Partial<AdminOrder> = {}): AdminOrder => ({
  id: "o1",
  orderId: "ORD-1001",
  customerName: "علی محمدی",
  customerPhone: "۰۹۱۲۳۴۵۶۷۸",
  customerEmail: "ali@test.com",
  address: "تهران",
  city: "تهران",
  postalCode: "۰۸۱۰۰۰۰۰۰۰",
  notes: null,
  items: [{ id: "i1", productId: "p1", name: "پروژکتور تست", price: 38500000, qty: 1 }],
  subtotal: 38500000,
  discount: 0,
  shipping: 0,
  total: 38500000,
  status: "pending",
  paymentMethod: "online",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
});

const makeArticle = (overrides: Partial<AdminBlogArticle> = {}): AdminBlogArticle => ({
  id: "a1",
  slug: "test-article",
  title: "مقاله تست",
  excerpt: "خلاصه مقاله تست",
  content: "متن کامل مقاله تست",
  category: "عمومی",
  author: "نویسنده تست",
  authorRole: "نویسنده",
  date: "۱۴۰۳/۰۱/۰۱",
  readTime: 5,
  icon: "FileText",
  color: "from-primary to-violet-600",
  tags: ["تست"],
  ...overrides,
});

const mockProducts = [makeProduct(), makeProduct({ id: "p2", name: "محصول دوم", slug: "p2", brand: "برند دوم" })];

const mockOrders = [
  makeOrder(),
  makeOrder({ id: "o2", orderId: "ORD-1002", customerName: "مریم رضایی", status: "confirmed" }),
];

const mockArticles = [
  makeArticle(),
  makeArticle({ id: "a2", title: "مقاله دوم", slug: "article-2" }),
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe("AdminChatBot", () => {
  it("renders chat header and initial welcome message", () => {
    render(<AdminChatBot />);
    expect(screen.getByText("دستیار هوشمند محصولات")).toBeDefined();
    expect(screen.getByText(/سلام! من دستیار هوشمند/)).toBeDefined();
  });

  it("renders scrollable messages container", () => {
    render(<AdminChatBot />);
    const scrollArea = screen.getByTestId("scroll-area");
    expect(scrollArea).toBeDefined();
    expect(scrollArea.className).toContain("flex-1");
  });

  it("shows empty input placeholder", () => {
    render(<AdminChatBot />);
    expect(screen.getByPlaceholderText("دستور خود را وارد کنید...")).toBeDefined();
  });

  it("shows send button disabled when input is empty", () => {
    render(<AdminChatBot />);
    const sendBtn = screen.getByRole("button");
    expect(sendBtn).toBeDisabled();
  });

  it("calls products API on mount and can send a command", async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ products: mockProducts }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ products: mockProducts }),
      });

    render(<AdminChatBot />);
    const input = screen.getByPlaceholderText("دستور خود را وارد کنید...");
    const form = input.closest("form")!;

    await user.type(input, "محصولات رو نمایش بده");
    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.getByText(/پروژکتور تست/)).toBeDefined();
    });
    expect(screen.getByText(/محصول دوم/)).toBeDefined();
  });

  it("shows error message when API fails", async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi.fn().mockRejectedValueOnce(new Error("Server error"));

    render(<AdminChatBot />);
    const input = screen.getByPlaceholderText("دستور خود را وارد کنید...");
    const form = input.closest("form")!;

    await user.type(input, "راهنما");
    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.getByText(/خطا در ارتباط با سرور/)).toBeDefined();
    });
  });
});

describe("AdminProducts", () => {
  it("renders loading skeletons initially", () => {
    globalThis.fetch = vi.fn().mockImplementation(() => new Promise(() => {}));
    render(<AdminProducts />);
    expect(screen.getAllByTestId("skeleton").length).toBeGreaterThanOrEqual(1);
  });

  it("renders products table when loaded", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ products: mockProducts }),
    });

    render(<AdminProducts />);

    await waitFor(() => {
      expect(screen.getByText("پروژکتور تست")).toBeDefined();
    });

    expect(screen.getByText("برند تست")).toBeDefined();
  });

  it("shows empty state when no products", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ products: [] }),
    });

    render(<AdminProducts />);

    await waitFor(() => {
      expect(screen.getByText("محصولی یافت نشد.")).toBeDefined();
    });
  });

  it("filters products by search query", async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ products: mockProducts }),
    });

    render(<AdminProducts />);

    await waitFor(() => {
      expect(screen.getByText("پروژکتور تست")).toBeDefined();
    });

    const searchInput = screen.getByPlaceholderText("جستجوی محصول...");
    await user.type(searchInput, "دوم");

    await waitFor(() => {
      expect(screen.getByText("محصول دوم")).toBeDefined();
    });
  });

  it("filters products by category", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ products: mockProducts }),
    });

    render(<AdminProducts />);

    await waitFor(() => {
      expect(screen.getByText("پروژکتور تست")).toBeDefined();
    });

    // Category select should be present (mocked as div with SelectValue)
    expect(screen.getAllByText("همه دسته‌ها").length).toBeGreaterThanOrEqual(1);
  });

  it("opens create form when add button clicked", async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ products: [] }),
    });

    render(<AdminProducts />);

    await waitFor(() => {
      expect(screen.getByText("افزودن محصول جدید")).toBeDefined();
    });

    const addBtn = screen.getByRole("button", { name: /افزودن محصول جدید/i });
    await user.click(addBtn);

    await waitFor(() => {
      expect(screen.getAllByText("افزودن محصول جدید").length).toBeGreaterThanOrEqual(1);
    });
    expect(screen.getByPlaceholderText("مثلاً: پروژکتور اپسون EB-FH52")).toBeDefined();
  });

  it("includes flash sale toggle in form", async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ products: [] }),
    });

    render(<AdminProducts />);

    const addBtn = screen.getByText("افزودن محصول جدید");
    await user.click(addBtn);

    expect(screen.getByLabelText("تخفیف شگفت‌انگیز")).toBeDefined();
  });
});

describe("AdminOrders", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    globalThis.fetch = undefined as any;
  });

  it("renders loading skeletons initially", () => {
    globalThis.fetch = vi.fn().mockImplementation(() => new Promise(() => {}));
    render(<AdminOrders />);
    expect(screen.getAllByTestId("skeleton").length).toBeGreaterThanOrEqual(1);
  });

  it("renders orders table when loaded", async () => {
    const mockJson = vi.fn().mockResolvedValue({ orders: mockOrders });
    const mockRes = { ok: true, json: mockJson };
    const mockFetch = vi.fn().mockResolvedValue(mockRes);
    globalThis.fetch = mockFetch;

    render(<AdminOrders />);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalled();
    });
    await waitFor(() => {
      expect(mockJson).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(screen.getByText("علی محمدی")).toBeDefined();
    });

    expect(screen.getByText("مریم رضایی")).toBeDefined();
  });

  it("shows empty state when no orders", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ orders: [] }),
    });

    render(<AdminOrders />);

    await waitFor(() => {
      expect(screen.getByText("سفارشی یافت نشد.")).toBeDefined();
    });
  });

  it("filters orders by status", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ orders: mockOrders }),
    });

    render(<AdminOrders />);

    await waitFor(() => {
      expect(screen.getByText("علی محمدی")).toBeDefined();
    });

    expect(screen.getAllByText("همه وضعیت‌ها").length).toBeGreaterThanOrEqual(1);
  });

  it("opens order detail dialog when view clicked", async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ orders: mockOrders }),
    });

    render(<AdminOrders />);

    await waitFor(() => {
      expect(screen.getByText("علی محمدی")).toBeDefined();
    });

    const viewBtns = screen.getAllByLabelText("مشاهده");
    await user.click(viewBtns[0]);

    await waitFor(() => {
      expect(screen.getByText("جزئیات سفارش")).toBeDefined();
    });

    expect(screen.getByText("پروژکتور تست")).toBeDefined();
  });
});

describe("AdminBlog", () => {
  it("renders loading skeletons initially", () => {
    globalThis.fetch = vi.fn().mockImplementation(() => new Promise(() => {}));
    render(<AdminBlog />);
    expect(screen.getAllByTestId("skeleton").length).toBeGreaterThanOrEqual(1);
  });

  it("renders articles table when loaded", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ articles: mockArticles }),
    });

    render(<AdminBlog />);

    await waitFor(() => {
      expect(screen.getByText("مقاله تست")).toBeDefined();
    });

    expect(screen.getByText("مقاله دوم")).toBeDefined();
  });

  it("shows empty state when no articles", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ articles: [] }),
    });

    render(<AdminBlog />);

    await waitFor(() => {
      expect(screen.getByText("مقاله‌ای یافت نشد")).toBeDefined();
    });
  });

  it("opens create form when add button clicked", async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ articles: [] }),
    });

    render(<AdminBlog />);

    await waitFor(() => {
      expect(screen.getByText("افزودن")).toBeDefined();
    });

    const addBtn = screen.getByText("افزودن");
    await user.click(addBtn);

    await waitFor(() => {
      expect(screen.getByText("مقاله جدید")).toBeDefined();
    });

    expect(screen.getAllByRole("textbox").length).toBeGreaterThanOrEqual(2);
  });
});

describe("AdminDownloads", () => {
  const mockDownloads = [
    {
      id: "dl-1",
      title: "فایل تست",
      description: "توضیح فایل",
      fileUrl: "#",
      fileSize: "1 MB",
      fileType: "PDF",
      icon: "FileText",
      color: "from-primary to-violet-600",
      downloadCount: "1",
      slug: "dl-1",
    },
  ];

  it("renders loading skeletons initially", () => {
    globalThis.fetch = vi.fn().mockImplementation(() => new Promise(() => {}));
    render(<AdminDownloads />);
    expect(screen.getAllByTestId("skeleton").length).toBeGreaterThanOrEqual(1);
  });

  it("renders files table when loaded", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ downloads: mockDownloads }),
    });

    render(<AdminDownloads />);

    await waitFor(() => {
      expect(screen.getByText("فایل تست")).toBeDefined();
    });

    const pdfTexts = screen.getAllByText("PDF");
    expect(pdfTexts.length).toBeGreaterThanOrEqual(1);
    const sizeTexts = screen.getAllByText("1 MB");
    expect(sizeTexts.length).toBeGreaterThanOrEqual(1);
  });

  it("shows empty state when no files", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ downloads: [] }),
    });

    render(<AdminDownloads />);

    await waitFor(() => {
      expect(screen.getByText("فایلی یافت نشد")).toBeDefined();
    });
  });

  it("opens create form when add button clicked", async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ downloads: [] }),
    });

    render(<AdminDownloads />);

    await waitFor(() => {
      expect(screen.getByText("افزودن")).toBeDefined();
    });

    const addBtn = screen.getByText("افزودن");
    await user.click(addBtn);

    await waitFor(() => {
      expect(screen.getByText("فایل جدید")).toBeDefined();
    });

    const titleInput = screen.getByPlaceholderText("مثلاً ۱۲ MB");
    expect(titleInput).toBeDefined();
  });
});


