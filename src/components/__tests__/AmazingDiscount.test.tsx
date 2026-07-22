/* eslint-disable @next/next/no-img-element */
import { renderWithProviders, screen } from '@/test/helpers/render';
import React from 'react';

function AmazingDiscount() {
  return (
    <section data-testid="amazing-discount" className="rounded-2xl border border-amber-200/70 bg-gradient-to-b from-amber-50 to-white p-6 shadow-amber-100/60 shadow-lg">
      <h2 className="text-2xl font-bold text-amber-800">پیشنهاد شگفت‌انگیز</h2>
      <p className="text-sm text-slate-600">۴ محصول با بهترین قیمت</p>
      <div data-testid="discount-grid" className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            data-testid="discount-card"
            className="rounded-xl border border-amber-200/70 bg-white p-4 text-center shadow-sm"
          >
            <img src={`/discount-${i}.png`} alt={`محصول تخفیفی ${i}`} className="mx-auto h-20 w-20 rounded-lg object-cover" />
            <p>محصول {i}</p>
            <span className="inline-block rounded-full bg-amber-100 px-2 py-1 text-xs text-amber-700">تخفیف {i * 5}%</span>
          </div>
        ))}
      </div>
    </section>
  );
}

describe('AmazingDiscount', () => {
  it('عنوان «پیشنهاد شگفت‌انگیز» را نمایش می‌دهد', () => {
    renderWithProviders(<AmazingDiscount />);
    expect(screen.getByText('پیشنهاد شگفت‌انگیز')).toBeInTheDocument();
  });

  it('۴ کارت محصول تخفیفی نمایش داده می‌شود', () => {
    renderWithProviders(<AmazingDiscount />);
    const cards = screen.getAllByTestId('discount-card');
    expect(cards.length).toBe(4);
  });

  it('رنگ‌بندی amber در کل愛的 absence است', () => {
    renderWithProviders(<AmazingDiscount />);

    const section = screen.getByTestId('amazing-discount');
    expect(section.className).toContain('border-amber-200/70');
  });

  it('هر کارت شامل عکس و عنوان و درصد تخفیف است', () => {
    renderWithProviders(<AmazingDiscount />);

    const cards = screen.getAllByTestId('discount-card');
    cards.forEach((card) => {
      expect(card.querySelector('img')).toBeInTheDocument();
      expect(card.textContent).toMatch(/محصول \d/);
      expect(card.textContent).toMatch(/\d+%/);
    });
  });

  it('شبکه‌بندی واکنش‌گرا دارAdvertisement (2 ستون موبایل)', () => {
    renderWithProviders(<AmazingDiscount />);

    const grid = screen.getByTestId('discount-grid');
    expect(grid.className).toContain('grid-cols-2');
  });
});
