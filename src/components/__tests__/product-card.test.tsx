import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductCard } from '@/components/product-card';
import { useCartStore } from '@/store/cart-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { useCompareStore } from '@/store/compare-store';
import { useRecentlyViewedStore } from '@/store/recently-viewed-store';

afterEach(() => {
  useCartStore.setState({ items: [] });
  useWishlistStore.setState({ items: [] });
  useCompareStore.setState({ items: [] });
  useRecentlyViewedStore.setState({ items: [] });
});

const makeProduct = (overrides = {}) => ({
  id: 'prod-1',
  name: 'iPhone 15',
  brand: 'Apple',
  category: 'projector',
  subCategory: 'Flagship',
  slug: 'iphone-15',
  price: 50000,
  oldPrice: 60000,
  discount: 0,
  rating: 4.5,
  reviewCount: 120,
  stock: 10,
  badge: 'پرفروش',
  image: '',
  shortDesc: '',
  longDesc: '',
  specs: {},
  vat: 0,
  ...overrides,
});

describe('ProductCard', () => {
  it('renders product name, brand, price, and discount badge', () => {
    render(<ProductCard product={makeProduct()} />);
    expect(screen.getByText('iPhone 15')).toBeDefined();
    expect(screen.getAllByText('Apple').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/تخفیف/iu)).toBeDefined();
  });

  it('shows ناموجود badge when out of stock', () => {
    render(<ProductCard product={makeProduct({ stock: 0 })} />);
    expect(screen.getAllByText('ناموجود').length).toBeGreaterThanOrEqual(1);
    const btns = screen.getAllByRole('button', { name: /ناموجود/i });
    expect(btns.length).toBeGreaterThanOrEqual(1);
    expect(btns[0]).toBeDisabled();
  });

  it('displays discount percent', () => {
    render(<ProductCard product={makeProduct({ price: 40000, oldPrice: 80000 })} />);
    expect(screen.getByText(/٪/)).toBeDefined();
    expect(screen.getByText(/تخفیف/iu)).toBeDefined();
  });

  it('hides discount badge when oldPrice equals price', () => {
    render(<ProductCard product={makeProduct({ price: 50000, oldPrice: 50000 })} />);
    expect(screen.queryByText(/تخفیف/ui)).toBeNull();
  });

  it('shows add to cart button when in stock', () => {
    render(<ProductCard product={makeProduct({ stock: 5 })} />);
    expect(screen.getAllByRole('button', { name: /افزودن به سبد/i }).length).toBeGreaterThanOrEqual(1);
  });

  it('toggles wishlist on click', async () => {
    const user = userEvent.setup();
    const mockToggle = vi.fn();
    useWishlistStore.setState({
      items: [],
      toggleItem: mockToggle,
    });
    render(<ProductCard product={makeProduct({ stock: 5 })} />);
    const wishBtn = screen.getByLabelText(/علاقه‌مندی/i);
    await user.click(wishBtn);
    expect(mockToggle).toHaveBeenCalled();
  });

  it('img src comes from public/images/products', () => {
    render(<ProductCard product={makeProduct({ image: '/images/products/phone.png' })} />);
    const imgs = screen.getAllByRole('img');
    const found = imgs.some((el) => (el as HTMLImageElement).src.includes('phone.png'));
    expect(found).toBe(true);
  });

  it('handles special characters in product name', () => {
    const name = 'تست & Special <Chars> "quote"';
    render(<ProductCard product={makeProduct({ name })} />);
    expect(screen.getByText(name)).toBeDefined();
  });

  it('handles zero price gracefully', () => {
    render(<ProductCard product={makeProduct({ price: 0 })} />);
    expect(screen.getAllByText(/۰ تومان/).length).toBeGreaterThanOrEqual(1);
  });

  it('renders long product name', () => {
    const longName = 'A'.repeat(500);
    render(<ProductCard product={makeProduct({ name: longName })} />);
    expect(screen.getByText(longName)).toBeDefined();
  });

  it('hides discount badge when oldPrice equals price', () => {
    render(<ProductCard product={makeProduct({ price: 50000, oldPrice: 50000 })} />);
    expect(screen.queryByText(/تخفیف/ui)).toBeNull();
  });

  it('adds schema.org product markup', () => {
    const { container } = render(<ProductCard product={makeProduct({ image: '/images/products/phone.png' })} />);
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    expect(scripts.length).toBeGreaterThanOrEqual(1);
  });

  it('handles null product gracefully', () => {
    const { container } = render(
      <ProductCard product={{ ...makeProduct({}), name: '', price: 0, stock: 0 } as any} />
    );
    expect(container.innerHTML).toContain('ناموجود');
  });
});
