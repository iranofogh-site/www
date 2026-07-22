/* eslint-disable @next/next/no-img-element */
import React, { useState } from 'react';
import { renderWithProviders, screen, fireEvent } from '@/test/helpers/render';

function ProductCarousel({ products }: { products: any[] }) {
  return (
    <div className="relative">
      <div data-testid="carousel-track" className="flex gap-4 overflow-x-auto">
        {products.map((product) => (
          <div
            key={product.id}
            data-testid="product-card"
            className="w-64 flex-shrink-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
          >
            <img
              src={product.image}
              alt={product.name}
              data-testid="product-image"
              className="h-40 w-full rounded-lg object-cover"
              loading="lazy"
            />
            <h3 className="mt-2 text-sm font-medium text-slate-800">{product.name}</h3>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-lg font-bold text-purple-700">
                {product.price.toLocaleString()} تومان
              </span>
              {product.discount > 0 && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">
                  {product.discount}%
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

describe('Product Carousel', () => {
  const sampleProducts = [
    {
      id: '1',
      name: 'دریل چکشی بوش',
      price: 12500000,
      discount: 15,
      image: '/images/products/bosch-gbh-2-26.png',
    },
    {
      id: '2',
      name: 'بتن‌کن رونیکس',
      price: 8900000,
      discount: 10,
      image: '/images/products/ronix-2710.png',
    },
    {
      id: '3',
      name: 'ابزار چندکاره',
      price: 7200000,
      discount: 0,
      image: '/images/products/ronix-3210.png',
    },
  ];

  it('محصولات را به صورت کارت در ردیف افقی نمایش می‌دهد', () => {
    renderWithProviders(<ProductCarousel products={sampleProducts} />);

    const cards = screen.getAllByTestId('product-card');
    expect(cards.length).toBe(3);
  });

  it('تصویر، نام و قیمت هر محصول نمایش داده می‌شود', () => {
    renderWithProviders(<ProductCarousel products={sampleProducts} />);

    const images = screen.getAllByTestId('product-image');
    expect(images.length).toBe(3);
    expect(screen.getByText('دریل چکشی بوش')).toBeInTheDocument();
    expect(screen.getByText('بتن‌کن رونیکس')).toBeInTheDocument();
  });

  it('badge تخفیف فقط وقتی discount > 0 نمایش داده می‌شود', () => {
    renderWithProviders(<ProductCarousel products={sampleProducts} />);

    const discountBadges = screen.getAllByText(/\d+%/);
    expect(discountBadges.length).toBe(2);
  });

  it('برای ۴ محصول، ۴ کارت render می‌شود', () => {
    const fourProducts = [
      ...sampleProducts,
      { id: '4', name: 'س五彩', price: 4500000, discount: 25, image: '/images/products/s5.png' },
    ];

    renderWithProviders(<ProductCarousel products={fourProducts} />);

    const cards = screen.getAllByTestId('product-card');
    expect(cards.length).toBe(4);
  });

  it('برای ≥ ۶ محصول، همگی نمایش داده می‌شوند', () => {
    const sixProducts = [
      ...sampleProducts,
      { id: '4', name: 'آچار بکس', price: 3200000, discount: 5, image: '/images/products/tool-4.png' },
      { id: '5', name: 'سوهار', price: 1800000, discount: 0, image: '/images/products/tool-5.png' },
      { id: '6', name: 'فاربر', price: 2100000, discount: 0, image: '/images/products/tool-6.png' },
    ];

    renderWithProviders(<ProductCarousel products={sixProducts} />);

    const cards = screen.getAllByTestId('product-card');
    expect(cards.length).toBe(6);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });
});
