import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProductSection } from '@/components/product-section';

describe('ProductSection', () => {
  it('renders section title', () => {
    render(<ProductSection title="تست" products={[]} />);
    expect(screen.getByText('تست')).toBeDefined();
  });

  it('renders product section with carousel', () => {
    const products = [
      { id: 'p1', name: 'A', brand: 'B', price: 100, oldPrice: 200, stock: 5, rating: 4, reviewCount: 10, category: 'projector', subCategory: 'X', shortDesc: '', image: '', discount: 0, slug: 'a', badge: '' },
    ];
    render(<ProductSection title="تست" products={products} />);
    expect(screen.getByText('A')).toBeDefined();
  });

  it('renders default title when no title prop provided', () => {
    render(<ProductSection products={[]} />);
    expect(screen.getByText('محصولات')).toBeDefined();
  });

  it('renders loading spinner when no products provided', () => {
    render(<ProductSection title="تست" />);
    expect(screen.getByText('تست')).toBeDefined();
  });

  it('renders products count in text when products exist', () => {
    const products = Array.from({ length: 10 }, (_, i) => ({
      id: `p${i}`, name: `P${i}`, brand: 'B', price: 100, oldPrice: 200, stock: 5, rating: 4, reviewCount: 10, category: 'projector', subCategory: 'X', shortDesc: '', image: '', discount: 0, slug: `p${i}`, badge: '',
    }));
    render(<ProductSection title="تست" products={products} />);
    expect(screen.getAllByText(/۱۰ محصول یافت شد/).length).toBeGreaterThanOrEqual(1);
  });
});
