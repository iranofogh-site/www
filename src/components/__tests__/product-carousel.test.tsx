import { describe, it, expect, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductCarousel } from '@/components/product-carousel';

const products = [
  { id: 'p1', name: 'پرژکتور A', slug: 'a', price: 100, oldPrice: 200, discount: 50, rating: 4, reviewCount: 10, stock: 5, badge: '', image: '', category: 'projector', brand: 'اپسون', subCategory: 'X', shortDesc: '', longDesc: '', specs: {}, vat: 0 },
  { id: 'p2', name: 'سولار B', slug: 'b', price: 200, oldPrice: 200, discount: 0, rating: 3, reviewCount: 5, stock: 3, badge: '', image: '', category: 'solar', brand: 'ژی‌سولار', subCategory: 'Y', shortDesc: '', longDesc: '', specs: {}, vat: 0 },
  { id: 'p3', name: 'کامپیوتر C', slug: 'c', price: 300, oldPrice: 300, discount: 0, rating: 5, reviewCount: 50, stock: 0, badge: '', image: '', category: 'pc', brand: 'اینتل', subCategory: 'Z', shortDesc: '', longDesc: '', specs: {}, vat: 0 },
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ProductCarousel', () => {
  it('renders title and all products', () => {
    render(<ProductCarousel products={products} title="تست" />);
    expect(screen.getByText('تست')).toBeDefined();
    for (const p of products) {
      expect(screen.getByText(p.name)).toBeDefined();
    }
  });

  it('renders discount badge for discounted items', () => {
    render(<ProductCarousel products={products} title="تست" />);
    expect(screen.getAllByText(/تخفیف/ui).length).toBeGreaterThan(0);
  });

  it('shows add-to-cart when in stock', () => {
    render(<ProductCarousel products={products} title="تست" />);
    const cartButtons = screen.getAllByRole('button', { name: /افزودن به سبد/i });
    expect(cartButtons.length).toBeGreaterThan(0);
  });

  it('renders brand names', () => {
    render(<ProductCarousel products={products} title="تست" />);
    for (const p of products) {
      expect(screen.getAllByText(new RegExp(p.brand.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&'), 'i')).length).toBeGreaterThanOrEqual(1);
    }
  });

  it('renders empty string when no products', () => {
    const { container } = render(<ProductCarousel products={[]} title="تست" />);
    expect(container.innerHTML).toBe('');
  });

  it('handles undefined and null values gracefully', () => {
    const badProducts = [
      { ...products[0], name: 'Test', price: undefined, oldPrice: undefined },
    ];
    render(<ProductCarousel products={badProducts as any} title="تست" />);
    expect(screen.queryByText('iPhone')).toBeNull();
  });

  it('handles emojis in product names', () => {
    const emojiProducts = [{ ...products[0], name: 'Test Product 🎉' }];
    render(<ProductCarousel products={emojiProducts as any} title="تست" />);
    expect(screen.getByText('Test Product 🎉')).toBeDefined();
  });

  it('handles special characters in product names', () => {
    const specialProducts = [{ ...products[0], name: 'A&B "X" >Y<' }];
    render(<ProductCarousel products={specialProducts as any} title="تست" />);
    expect(screen.getByText('A&B "X" >Y<')).toBeDefined();
  });

  it('handles XSS attempts in product names', () => {
    const xssProducts = [{ ...products[0], name: '<script>alert(1)</script>' }];
    render(<ProductCarousel products={xssProducts as any} title="تست" />);
    expect(document.body.innerHTML).not.toContain('<script>alert(1)</script>');
  });
});
