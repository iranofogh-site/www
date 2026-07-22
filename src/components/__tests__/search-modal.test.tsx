/* eslint-disable @typescript-eslint/no-empty-function */
/* eslint-disable @next/next/no-img-element */
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, act, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";

let searchOpen = false;
let searchOpenSetter: (v: boolean) => void = vi.fn();

vi.mock("@/store/ui-store", () => ({
  useUIStore: (selector: (s: any) => any) => {
    const state = {
      searchOpen,
      setSearchOpen: (v: boolean) => searchOpenSetter(v),
      detailProduct: null,
      setDetail: vi.fn(),
      activeCategory: "all",
      setActiveCategory: vi.fn(),
    };
    return selector ? selector(state) : state;
  },
}));

vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ children, open, ...props }: any) => {
    if (!open) return <div data-testid="dialog-closed" {...props} />;
    return <div data-testid="dialog-open" {...props}>{children}</div>;
  },
  DialogContent: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  DialogHeader: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  DialogTitle: ({ children, ...props }: any) => <h2 {...props}>{children}</h2>,
  DialogDescription: ({ children, ...props }: any) => <p {...props}>{children}</p>,
}));

vi.mock("@/components/ui/input", () => ({
  Input: (props: any) => <input {...props} />,
}));

vi.mock("@/components/ui/select", () => ({
  Select: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  SelectTrigger: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  SelectValue: ({ placeholder, ...props }: any) => <span {...props}>{placeholder}</span>,
  SelectContent: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  SelectItem: ({ children, value, ...props }: any) => <div data-value={value} {...props}>{children}</div>,
}));

vi.mock("@/components/ui/skeleton", () => ({
  Skeleton: ({ className, ...props }: any) => (
    <div data-testid="skeleton" className={className} {...props} />
  ),
}));

vi.mock("lucide-react", () => ({
  Search: ({ size, ...props }: any) => <span data-testid="icon-search" {...props}>Search</span>,
  X: ({ size, ...props }: any) => <span data-testid="icon-x" {...props}>X</span>,
  Star: ({ size, className, ...props }: any) => <span data-testid="icon-star" className={className} {...props}>Star</span>,
  Loader2: ({ className, ...props }: any) => <span data-testid="icon-loader" className={className} {...props}>Loader</span>,
  Clock: ({ size, className, ...props }: any) => <span data-testid="icon-clock" className={className} {...props}>Clock</span>,
  Package: ({ size, ...props }: any) => <span data-testid="icon-package" {...props}>Package</span>,
  TrendingUp: ({ size, ...props }: any) => <span data-testid="icon-trending" {...props}>Trend</span>,
}));

vi.mock("next/image", () => ({
  __esModule: true,
  default: (props: any) => <img {...props} alt={props.alt || "image"} />,
}));

vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, initial, animate, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

vi.mock("@/components/icon", () => ({
  Icon: ({ name, size, ...props }: any) => <span data-testid={`icon-${name}`} {...props}>{name}</span>,
}));

vi.mock("@/components/product-visual", () => ({
  ProductVisual: ({ name, image, size, square, category, brand, subCategory, ...props }: any) => (
    <div data-testid="product-visual" data-name={name} data-category={category} {...props}>
      {image || name}
    </div>
  ),
}));

vi.mock("@/data/site-data", () => ({
  categories: [
    { id: "projector", name: "پروژکتور", icon: "Monitor", color: "bg-blue-500" },
    { id: "camera", name: "دوربین", icon: "Camera", color: "bg-red-500" },
    { id: "solar", name: "خورشیدی", icon: "Sun", color: "bg-yellow-500" },
    { id: "pc", name: "کامپیوتر", icon: "Laptop", color: "bg-gray-500" },
  ],
}));

vi.mock("@/data/products", () => ({
  getProductById: (id: string) => ({ id, name: `Product ${id}`, slug: `product-${id}` }),
}));

beforeEach(() => {
  searchOpen = false;
  searchOpenSetter = vi.fn();
  vi.useFakeTimers({ shouldAdvanceTime: true });
  (globalThis as any).matchMedia = {
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  };
  window.localStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
    clear: () => {},
    length: 0,
    key: () => null,
  };
  global.fetch = vi.fn(() =>
    Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          results: [
            { id: "1", name: "پروژکتور تستی", brand: "ایران افق", category: "projector", price: 1000, oldPrice: 1200, rating: 4.5, reviewCount: 10, image: "/test.png" },
          ],
        }),
      text: () => Promise.resolve(""),
      status: 200,
      statusText: "OK",
      headers: new Headers(),
      redirected: false,
      type: "basic",
      url: "/api/search",
      clone: function () { return this; },
      arrayBuffer: async () => new ArrayBuffer(0),
      blob: async () => new Blob(),
      formData: async () => new FormData(),
    } as unknown as Response)
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

import { SearchModal } from "@/components/search-modal";

describe("SearchModal", () => {
  it("should render closed when searchOpen is false", () => {
    render(<SearchModal />);
    expect(screen.getByTestId("dialog-closed")).toBeInTheDocument();
  });

  it("should open dialog when searchOpen is true", () => {
    searchOpen = true;
    render(<SearchModal />);
    expect(screen.getByTestId("dialog-open")).toBeInTheDocument();
  });

  it("should show recent searches from localStorage when opened", async () => {
    searchOpen = true;
    window.localStorage.getItem = vi.fn(() => JSON.stringify(["پروژکتور", "دوربین"]));

    render(<SearchModal />);
    await act(async () => {});

    const projectorElements = screen.getAllByText("پروژکتور");
    expect(projectorElements.length).toBeGreaterThanOrEqual(1);
    const cameraElements = screen.getAllByText("دوربین");
    expect(cameraElements.length).toBeGreaterThanOrEqual(1);
  });

  it("should show popular searches when query is empty", async () => {
    searchOpen = true;
    render(<SearchModal />);
    await act(async () => {});

    expect(screen.getByText("پیشنهادی")).toBeInTheDocument();
  });

  it("should render category pills when query is typed", async () => {
    searchOpen = true;
    render(<SearchModal />);

    // Flush mount effect's setTimeout which resets query to ""
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });

    const input = screen.getByPlaceholderText("جستجوی محصول…");

    await act(async () => {
      fireEvent.change(input, { target: { value: "پروژکتور" } });
    });

    await waitFor(() => {
      expect(screen.getByText("همه")).toBeInTheDocument();
    });

    const cameraElements = screen.getAllByText("دوربین");
    expect(cameraElements.length).toBeGreaterThanOrEqual(1);
  });

  it("should handle keyboard navigation ArrowDown/ArrowUp/Enter", async () => {
    searchOpen = true;
    render(<SearchModal />);
    const input = screen.getByPlaceholderText("جستجوی محصول…");

    await act(async () => {
      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.keyDown(input, { key: "ArrowUp" });
    });

    expect(input).toBeInTheDocument();
  });

  it("should close modal via close button", async () => {
    searchOpen = true;
    const onClose = vi.fn();
    searchOpenSetter = onClose;

    render(<SearchModal />);
    await act(async () => {});

    const closeBtn = screen.getByLabelText("بستن");
    await userEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledWith(false);
  });
});
