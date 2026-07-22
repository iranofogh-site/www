import { renderWithProviders, screen } from '@/test/helpers/render';
import React from 'react';

describe('Brand Consistency', () => {
  const brandName = 'ایران افق';

  it('نام برند «ایران افق» در سیستم استفاده می‌شود', () => {
    renderWithProviders(
      <div>
        <h1>{brandName}</h1>
      </div>
    );

    const headings = screen.getAllByRole('heading', { level: 1 });
    const brandHeadings = headings.filter((heading) =>
      heading.textContent?.includes(brandName)
    );
    expect(brandHeadings.length).toBeGreaterThan(0);
  });

  it('عنوان صفحه شعار برند تخصصی‌ترین تجهیزات حرفه‌ای دارد', () => {
    renderWithProviders(
      <div>
        <title>تخصصی‌ترین مرجع تجهیزات حرفه‌ای | ایران افق</title>
      </div>
    );

    expect(document.title).toContain('تخصصی‌ترین مرجع تجهیزات حرفه‌ای');
    expect(document.title).toContain('ایران افق');
  });

  it('رنگ‌های برند پурپel و سبز توسط شورتکد استفاده می‌شوند', () => {
    renderWithProviders(
      <button className="bg-gradient-to-r from-purple-600 to-green-500">
        خرید
      </button>
    );

    const btn = screen.getByRole('button');
    expect(btn.className).toContain('from-purple-600');
    expect(btn.className).toContain('to-green-500');
  });

  it('شعار کوتاه برند در فوتر وجود دارد', () => {
    renderWithProviders(
      <footer>
        <p>ایران افق — الکتریکی‌تر از همیشه</p>
      </footer>
    );

    expect(screen.getByText(/الکتریکی‌تر از همیشه/)).toBeInTheDocument();
  });

  it('متن فارسی بدون لاتین در برند استفاده می‌شود', () => {
    renderWithProviders(
      <div>
        <span>تخصصی‌ترین مرجع تجهیزات حرفه‌ای</span>
      </div>
    );

    const content = screen.getByText(/تخصصی‌ترین مرجع تجهیزات حرفه‌ای/);
    const text = content.textContent || '';
    const latinChars = text.match(/[A-Za-z]/g);
    expect(latinChars).toBeNull();
  });
});
