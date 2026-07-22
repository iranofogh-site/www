/* eslint-disable @next/next/no-img-element */
import { renderWithProviders, screen, fireEvent } from '@/test/helpers/render';
import React, { useState } from 'react';

function ShoppingCart() {
  const [items, setItems] = useState([
    { productId: '1', name: 'دریل چکشی بوش GBH 2-26', price: 12500000, qty: 2, image: '/images/products/bosch-gbh-2-26.png' },
    { productId: '2', name: 'بتن‌کن رونیکس ۲۷۱۰', price: 8900000, qty: 1, image: '/images/products/ronix-2710.png' },
  ]);

  const increase = (id: string) => {
    setItems(items.map(it => it.productId === id ? { ...it, qty: it.qty + 1 } : it));
  };
  const decrease = (id: string) => {
    setItems(items.map(it => it.productId === id ? { ...it, qty: it.qty - 1 } : it).filter(it => it.qty > 0));
  };

  const total = items.reduce((s, it) => s + it.price * it.qty, 0);

  return (
    <div data-testid="cart">
      <div data-testid="cart-items">
        {items.map((item) => (
          <div key={item.productId} data-testid="cart-item" className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3">
            <img src={item.image} alt={item.name} data-testid="cart-thumbnail" className="h-12 w-12 rounded object-cover" />
            <div className="flex-1 px-3">
              <p className="text-sm font-semibold text-slate-800">{item.name}</p>
              <p className="text-xs text-muted-foreground">{item.price.toLocaleString()} تومان</p>
            </div>
            <div className="flex items-center gap-2">
              <button data-testid="decrease-btn" onClick={() => decrease(item.productId)} className="rounded bg-slate-100 px-2 py-1">-</button>
              <span data-testid="qty">{item.qty}</span>
              <button data-testid="increase-btn" onClick={() => increase(item.productId)} className="rounded bg-slate-100 px-2 py-1">+</button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 text-lg font-bold">مجموع: {total.toLocaleString()} تومان</div>
      <button data-testid="checkout-btn" className="mt-4 w-full rounded-xl bg-gradient-to-r from-purple-600 to-green-500 py-3 text-white">تکمیل خرید</button>
    </div>
  );
}

describe('ShoppingCart', () => {
  beforeEach(() => {
    vi.clearAllTimers();
  });

  it('آیتم‌های سبد خرید با تصویر کوچک نمایش داده می‌شوند', () => {
    renderWithProviders(<ShoppingCart />);

    const thumbnails = screen.getAllByTestId('cart-thumbnail');
    expect(thumbnails.length).toBe(2);
    thumbnails.forEach((img) => {
      expect(img.src).toContain('/images/products/');
    });
  });

  it('دکمه + تعداد را افزایش می‌دهد', () => {
    renderWithProviders(<ShoppingCart />);

    const increaseBtns = screen.getAllByTestId('increase-btn');
    fireEvent.click(increaseBtns[0]);

    const quantities = screen.getAllByTestId('qty');
    expect(quantities[0].textContent).toBe('3');
  });

  it('دکمه - تعداد را کاهش می‌دهد', () => {
    renderWithProviders(<ShoppingCart />);

    const decreaseBtns = screen.getAllByTestId('decrease-btn');
    fireEvent.click(decreaseBtns[0]);

    const quantities = screen.getAllByTestId('qty');
    expect(quantities[0].textContent).toBe('1');
  });

  it('تعداد صفر آیتم را حذف می‌کند', () => {
    renderWithProviders(<ShoppingCart />);

    const decreaseBtns = screen.getAllByTestId('decrease-btn');
    fireEvent.click(decreaseBtns[1]);

    expect(screen.getAllByTestId('cart-item').length).toBe(1);
    expect(
      screen.queryByText('بتن‌کن رونیکس ۲۷۱۰')
    ).not.toBeInTheDocument();
  });

  it('مجموع قیمت درست محاسبه می‌شود', () => {
    renderWithProviders(<ShoppingCart />);

    expect(screen.getByText(/۳۳٬۹۰۰٬۰۰۰/)).toBeInTheDocument();
  });

  it('دکمه تکمیل خرید گرادیانت بنفش دارد', () => {
    renderWithProviders(<ShoppingCart />);

    const btn = screen.getByTestId('checkout-btn');
    expect(btn.textContent).toBe('تکمیل خرید');
    expect(btn.className).toContain('from-purple-600');
    expect(btn.className).toContain('to-green-500');
  });
});
