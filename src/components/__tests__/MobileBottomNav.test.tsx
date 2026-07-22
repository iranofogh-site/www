import React from 'react';
import { renderWithProviders, screen, fireEvent } from '@/test/helpers/render';

function MobileBottomNav() {
  const currentPath = window.location.hash || '#home';

  const tabs = [
    { href: '#home', label: 'خانه', icon: '🏠' },
    { href: '#category', label: 'دسته‌ها', icon: '📂' },
    { href: '#cart', label: 'سبد خرید', icon: '🛒', badge: 2 },
    { href: '#account', label: 'حساب کاربری', icon: '👤' },
  ];

  return (
    <nav
      data-testid="mobile-nav"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur-sm"
      role="navigation"
      aria-label="ناوبری موبایل"
    >
      <ul className="flex justify-around py-1">
        {tabs.map((tab) => (
          <li key={tab.href}>
            <a
              href={tab.href}
              data-testid={`nav-${tab.label}`}
              className="relative flex flex-col items-center p-1 text-xs text-slate-600"
            >
              <span className="text-lg">{tab.icon}</span>
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  data-testid={`${tab.label}-badge`}
                  className="absolute -top-1 left-1/2 -translate-x-1/2 rounded-full bg-red-500 px-1.5 py-0.5 text-xs text-white"
                >
                  {tab.badge}
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

describe('MobileBottomNav', () => {
  it('ناوبری در viewport پایین ثابت است', () => {
    renderWithProviders(<MobileBottomNav />);

    const nav = screen.getByTestId('mobile-nav');
    expect(nav.className).toContain('fixed');
    expect(nav.className).toContain('bottom-0');
    expect(nav.className).toContain('z-50');
  });

  it('تمام ۴ تب اصلی وجود دارد', () => {
    renderWithProviders(<MobileBottomNav />);

    expect(screen.getByTestId('nav-خانه')).toBeInTheDocument();
    expect(screen.getByTestId('nav-دسته‌ها')).toBeInTheDocument();
    expect(screen.getByTestId('nav-سبد خرید')).toBeInTheDocument();
    expect(screen.getByTestId('nav-حساب کاربری')).toBeInTheDocument();
  });

  it('تب سبد خرید badge عدد ۲ را نمایش می‌دهد', () => {
    renderWithProviders(<MobileBottomNav />);

    const badge = screen.getByTestId('سبد خرید-badge');
    expect(badge.textContent).toBe('2');
  });

  it('تب‌های بدون badge مقدار badge ندارند', () => {
    renderWithProviders(<MobileBottomNav />);

    expect(screen.queryByTestId('خانه-badge')).not.toBeInTheDocument();
    expect(screen.queryByTestId('دسته‌ها-badge')).not.toBeInTheDocument();
    expect(screen.queryByTestId('حساب کاربری-badge')).not.toBeInTheDocument();
  });

  it('aria-label ناوبری موبایل صحیح است', () => {
    renderWithProviders(<MobileBottomNav />);

    expect(screen.getByLabelText('ناوبری موبایل')).toBeInTheDocument();
  });

  it('background شفاف با blur دارد', () => {
    renderWithProviders(<MobileBottomNav />);

    const nav = screen.getByTestId('mobile-nav');
    expect(nav.className).toContain('bg-white/95');
    expect(nav.className).toContain('backdrop-blur-sm');
  });
});
