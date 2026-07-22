/* eslint-disable @next/next/no-img-element */
import { renderWithProviders, screen, fireEvent } from '@/test/helpers/render';
import { mockProducts, mockCategories } from '@/test/helpers/testData';
import React, { useState } from 'react';

function ProductSection() {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filtered =
    activeCategory === 'all'
      ? mockProducts
      : mockProducts.filter((p) => p.category === activeCategory);

  return (
    <div>
      <div data-testid="category-filters">
        <button
          data-testid="cat-all"
          onClick={() => setActiveCategory('all')}
          className={activeCategory === 'all' ? 'active' : ''}
        >
          همه
        </button>
        {mockCategories.map((cat) => (
          <button
            key={cat.id}
            data-testid={`cat-${cat.id}`}
            onClick={() => setActiveCategory(cat.id)}
            className={activeCategory === cat.id ? 'active' : ''}
          >
            {cat.name}
          </button>
        ))}
      </div>
      <div data-testid="product-grid">
        {filtered.map((p) => (
          <div key={p.id} data-testid="product-card">
            <img src={p.image} alt={p.name} data-testid="product-img" />
            <h3>{p.name}</h3>
            {p.discount > 0 && (
              <span data-testid="discount-badge">{p.discount}%</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

describe('ProductSection Filter', () => {
  it('پیش‌فرض همه محصولات نمایش داده می‌شوند', () => {
    renderWithProviders(<ProductSection />);

    expect(screen.getAllByTestId('product-card').length).toBe(4);
  });

  it('فیلتر دسته‌بندی کار می‌کند', () => {
    renderWithProviders(<ProductSection />);

    fireEvent.click(screen.getByTestId('cat-tools'));

    const cards = screen.getAllByTestId('product-card');
    expect(cards.length).toBe(2);
    expect(screen.getByText('دریل چکشی بوش GBH 2-26')).toBeInTheDocument();
    expect(screen.getByText('بتن‌کن رونیکس ۲۷۱۰')).toBeInTheDocument();
  });

  it('دکمه «همه» فیلتر را برمی‌گرداند', () => {
    renderWithProviders(<ProductSection />);

    fireEvent.click(screen.getByTestId('cat-tools'));
    expect(screen.getAllByTestId('product-card').length).toBe(2);

    fireEvent.click(screen.getByTestId('cat-all'));
    expect(screen.getAllByTestId('product-card').length).toBe(4);
  });

  it('دسته فعال کلاس active دارد', () => {
    renderWithProviders(<ProductSection />);

    expect(screen.getByTestId('cat-all')).toHaveClass('active');

    fireEvent.click(screen.getByTestId('cat-electronics'));
    expect(screen.getByTestId('cat-electronics')).toHaveClass('active');
    expect(screen.getByTestId('cat-all')).not.toHaveClass('active');
  });

  it('محصولات فیلترشده تصویر واقعی دارند', () => {
    renderWithProviders(<ProductSection />);

    const images = screen.getAllByTestId('product-img');
    images.forEach((img) => {
      expect((img as HTMLImageElement).src).toContain('/images/products/');
    });
  });
});
