import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mockPathname = { value: '/' as string };
vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname.value,
  useRouter: () => ({ push: vi.fn() }),
  useParams: () => ({}),
}));

import { FlashSaleSection } from '@/components/flash-sale-section';
import { ProductCard } from '@/components/product-card';
import { CountdownTimer } from '@/components/countdown-timer';
import { ProductVisual } from '@/components/product-visual';
import { SiteChrome } from '@/components/site-chrome';
import { MobileNav } from '@/components/mobile-nav';
import { useCartStore } from '@/store/cart-store';
import { useUIStore } from '@/store/ui-store';
import type { Product } from '@/lib/types';

afterEach(() => {
  useCartStore.setState({ items: [] });
  useUIStore.setState({ mobileNavOpen: false });
});

const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 'p1',
  slug: 'p1',
  name: 'محصول تست',
  nameEn: 'Test',
  brand: 'TestBrand',
  category: 'projector',
  subCategory: 'زیردسته',
  price: 100000,
  oldPrice: 150000,
  rating: 4.5,
  reviewCount: 10,
  stock: 5,
  badge: 'تخفیف',
  shortDesc: 'توضیح کوتاه',
  features: [],
  specs: [],
  tags: [],
  image: '',
  featured: false,
  bestSeller: false,
  isNew: false,
  flashSale: true,
  ...overrides,
});

describe('FlashSaleSection', () => {
  it('renders nothing when products array is empty', () => {
    const { container } = render(<FlashSaleSection products={[]} />);
    expect(container.innerHTML).toBe('');
  });

  it('renders flash sale products when provided', () => {
    const products = [makeProduct(), makeProduct({ id: 'p2', name: 'محصول ۲' })];
    render(<FlashSaleSection products={products} />);
    expect(screen.getByText('محصول تست')).toBeDefined();
    expect(screen.getByText('محصول ۲')).toBeDefined();
  });

  it('renders timer under each product', () => {
    const { container } = render(<FlashSaleSection products={[makeProduct()]} />);
    const timers = container.querySelectorAll('[class*="bg-\\[#2563EB\\]"]');
    expect(timers.length).toBeGreaterThanOrEqual(1);
  });
});

describe('ProductCard flash sale', () => {
  it('uses emerald button when flashSale is true', () => {
    const { container } = render(<ProductCard product={makeProduct()} flashSale />);
    const btns = screen.getAllByRole('button', { name: /افزودن به سبد/i });
    expect(btns.length).toBeGreaterThanOrEqual(1);
    expect(btns[0].className).toContain('bg-emerald-500');
  });

  it('uses primary button when flashSale is false', () => {
    const { container } = render(<ProductCard product={makeProduct({ flashSale: false })} />);
    const btns = screen.getAllByRole('button', { name: /افزودن به سبد/i });
    expect(btns.length).toBeGreaterThanOrEqual(1);
    expect(btns[0].className).toContain('bg-white');
  });
});

describe('CountdownTimer persistence', () => {
  it('stores target in sessionStorage', () => {
    sessionStorage.removeItem('io-flash-sale-target');
    render(<CountdownTimer />);
    const stored = sessionStorage.getItem('io-flash-sale-target');
    expect(stored).not.toBeNull();
    expect(Number(stored)).toBeGreaterThan(Date.now());
  });
});

describe('ProductVisual square', () => {
  it('applies aspect-square when square is true', () => {
    const { container } = render(
      <ProductVisual category="projector" brand="Epson" name="Test" square />
    );
    const box = container.querySelector('div');
    expect(box?.className).toContain('aspect-square');
  });

  it('keeps default aspect when square is false', () => {
    const { container } = render(
      <ProductVisual category="projector" brand="Epson" name="Test" square={false} />
    );
    const box = container.querySelector('div');
    expect(box?.className).not.toContain('aspect-square');
  });
});

describe('SiteChrome', () => {
  it('renders children on public path', () => {
    mockPathname.value = '/';
    useUIStore.setState({ mobileNavOpen: false });
    render(
      <SiteChrome>
        <div data-testid="child">content</div>
      </SiteChrome>
    );
    expect(screen.getByTestId('child')).toBeDefined();
  });

  it('hides chrome wrapper padding on admin path', () => {
    mockPathname.value = '/admin';
    useUIStore.setState({ mobileNavOpen: false });
    const { container } = render(
      <SiteChrome>
        <div data-testid="child">content</div>
      </SiteChrome>
    );
    const main = container.querySelector('main');
    expect(main?.className || '').not.toContain('pt-4');
  });

  it('hides chrome wrapper padding on blog path', () => {
    mockPathname.value = '/blog';
    useUIStore.setState({ mobileNavOpen: false });
    const { container } = render(
      <SiteChrome>
        <div data-testid="child">content</div>
      </SiteChrome>
    );
    const main = container.querySelector('main');
    expect(main?.className || '').not.toContain('pt-4');
  });

  it('keeps padding on public path', () => {
    mockPathname.value = '/';
    useUIStore.setState({ mobileNavOpen: false });
    const { container } = render(
      <SiteChrome>
        <div data-testid="child">content</div>
      </SiteChrome>
    );
    const main = container.querySelector('main');
    expect(main?.className).toContain('pt-24');
  });
});

describe('MobileNav cart preview', () => {
  it('shows cart preview when items exist', async () => {
    useCartStore.setState({
      items: [
        { productId: 'p1', name: 'Test', brand: 'B', price: 100, qty: 1, category: 'projector', image: '' },
      ],
    });
    useUIStore.setState({ mobileNavOpen: true });
    render(<MobileNav />);
    expect(screen.getAllByText('سبد خرید').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Test')).toBeDefined();
  });
});

describe('AdminProducts flash sale', () => {
  it('form state includes flashSale flag', async () => {
    const user = userEvent.setup();
    const AdminProducts = (await import('@/components/admin/admin-products')).AdminProducts;
    render(<AdminProducts />);
    const addBtn = screen.getByText('افزودن محصول جدید');
    await user.click(addBtn);
    const flashSaleSwitch = await screen.findByLabelText('تخفیف شگفت‌انگیز');
    expect(flashSaleSwitch).toBeDefined();
  });
});
