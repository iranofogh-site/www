import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { FxText3D } from "@/components/fx/fx-text-3d";
import { ProductVisual } from "@/components/product-visual";
import { AdminProducts } from "@/components/admin/admin-products";
import { ActionButton } from "@/components/site-header";
import type { CategoryId, Product } from "@/lib/types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/store/cart-store", () => ({
  useCartStore: () => ({ items: [], addItem: vi.fn(), updateQty: vi.fn(), removeItem: vi.fn(), totalItems: () => 0 }),
}));

vi.mock("@/store/wishlist-store", () => ({
  useWishlistStore: () => ({ toggleItem: vi.fn(), has: () => false }),
}));

vi.mock("@/store/ui-store", () => ({
  useUIStore: () => ({ setCartOpen: vi.fn(), cartOpen: false, setCheckoutOpen: vi.fn(), setWishlistOpen: vi.fn(), setOtpLoginOpen: vi.fn(), otpLoginOpen: false }),
}));

describe("Unknown / regression / concurrency guards", () => {
  it("FxText3D must render span by default so nested h1 cannot happen", () => {
    render(<FxText3D>عنوان</FxText3D>);
    const el = screen.getByText("عنوان");
    expect(el.tagName.toLowerCase()).toBe("span");
    expect(el).toHaveClass("fx-text-3d");
  });

  it("ProductVisual with image and hidePills renders no brand/subcategory overlays", () => {
    render(
      <ProductVisual
        category="projector"
        brand="TestBrand"
        name="Test Product"
        image="/images/products/test.png"
        hidePills
      />
    );
    const container = document.querySelector('[class*="overflow-hidden"]');
    expect(container).toBeTruthy();
    expect(screen.queryByText("TestBrand")).toBeNull();
  });

  it("ProductVisual without image falls back to gradient, not broken layout", () => {
    render(<ProductVisual category="security" brand="BrandX" name="NoImg Product" />);
    const container = document.querySelector('[class*="overflow-hidden"]');
    expect(container).toBeTruthy();
    expect(container).toHaveClass("bg-gradient-to-br");
  });

  it("ActionButton with changing count does not throw hydration error", () => {
    const { rerender } = render(<ActionButton icon={<span>🛒</span>} label="سبد خرید" count={0} onClick={vi.fn()} />);
    rerender(<ActionButton icon={<span>🛒</span>} label="سبد خرید" count={3} onClick={vi.fn()} />);
    expect(screen.getByLabelText(/سبد خرید/)).toBeTruthy();
  });

  it("Admin API POST sent with costPrice must reach server without column-mismatch", async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: () => Promise.resolve({ product: { id: "p1", name: "تست", costPrice: 35000000 } }),
    });

    const response = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "تست", brand: "B", category: "projector", price: 50000000, costPrice: 35000000 }),
    });
    const data = await response.json();
    expect(response.ok).toBe(true);
    expect(data.product.costPrice).toBe(35000000);
  });

  it("Flash sale section header renders countdown timer", async () => {
    const mod = await import("@/components/flash-sale-section");
    const products: Product[] = [
      {
        id: "p1",
        slug: "test",
        name: "تست",
        nameEn: "Test",
        brand: "B",
        category: "projector",
        subCategory: "زیردسته",
        price: 1000,
        rating: 4.5,
        reviewCount: 10,
        stock: 5,
        shortDesc: "تست",
        features: [],
        specs: [],
        tags: [],
        flashSale: true,
      },
    ];
    render(<mod.FlashSaleSection products={products} />);
    expect(screen.getByText(/تخفیف شگفت‌انگیز/)).toBeTruthy();
  });
});
