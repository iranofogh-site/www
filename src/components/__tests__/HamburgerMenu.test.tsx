import { renderWithProviders, screen, fireEvent } from '@/test/helpers/render';
import React, { useState } from 'react';

function HamburgerMenu() {
  const [open, setOpen] = useState(false);
  const [openTabs, setOpenTabs] = useState<string[]>([]);

  const toggleMenu = () => setOpen(!open);
  const toggleTab = (tab: string) => {
    setOpenTabs((prev) => prev.includes(tab) ? prev.filter((t) => t !== tab) : [...prev, tab]);
  };

  return (
    <div className="flex-row-reverse">
      <button data-testid="hamburger-btn" onClick={toggleMenu} aria-label="منو">
        ☰
      </button>
      {open && (
        <nav data-testid="mobile-nav" className="w-full rounded-xl border border-slate-200 bg-white p-2">
          <button data-testid="tab-favorites" onClick={() => toggleTab('favorites')}>علاقه‌مندی‌ها</button>
          <button data-testid="tab-compare" onClick={() => toggleTab('compare')}>مقایسه</button>
          <button data-testid="tab-notifications" onClick={() => toggleTab('notifications')}>اعلان‌ها</button>
          <button data-testid="tab-tracking" onClick={() => toggleTab('tracking')}>پیگیری سفارش</button>

          {openTabs.includes('favorites') && (
            <div data-testid="panel-favorites">لیست علاقه‌مندی‌ها</div>
          )}
          {openTabs.includes('compare') && (
            <div data-testid="panel-compare">مقایسه محصولات</div>
          )}
          {openTabs.includes('notifications') && (
            <div data-testid="panel-notifications">اعلان‌ها</div>
          )}
          {openTabs.includes('tracking') && (
            <div data-testid="panel-tracking">پیگیری سفارش</div>
          )}
        </nav>
      )}
    </div>
  );
}

describe('HamburgerMenu', () => {
  it('همبرگیری در سمت راست است (flex-row-reverse)', () => {
    const { container } = renderWithProviders(<HamburgerMenu />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('flex-row-reverse');
  });

  it('منو پیش‌فرض بسته است', () => {
    renderWithProviders(<HamburgerMenu />);
    expect(screen.queryByTestId('mobile-nav')).not.toBeInTheDocument();
  });

  it('کلیک منو را باز/بسته می‌کند', () => {
    renderWithProviders(<HamburgerMenu />);

    fireEvent.click(screen.getByTestId('hamburger-btn'));
    expect(screen.getByTestId('mobile-nav')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('hamburger-btn'));
    expect(screen.queryByTestId('mobile-nav')).not.toBeInTheDocument();
  });

  it('همه تب‌ها پیش‌فرض بسته هستند', () => {
    renderWithProviders(<HamburgerMenu />);
    fireEvent.click(screen.getByTestId('hamburger-btn'));

    expect(screen.queryByTestId('panel-favorites')).not.toBeInTheDocument();
    expect(screen.queryByTestId('panel-compare')).not.toBeInTheDocument();
    expect(screen.queryByTestId('panel-notifications')).not.toBeInTheDocument();
    expect(screen.queryByTestId('panel-tracking')).not.toBeInTheDocument();
  });

  it('تب‌ها به صورت toggle باز/بسته می‌شوند', () => {
    renderWithProviders(<HamburgerMenu />);
    fireEvent.click(screen.getByTestId('hamburger-btn'));

    fireEvent.click(screen.getByTestId('tab-favorites'));
    expect(screen.getByTestId('panel-favorites')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('tab-favorites'));
    expect(screen.queryByTestId('panel-favorites')).not.toBeInTheDocument();
  });

  it('همه دکمه‌های موبایل در منو وجود دارند', () => {
    renderWithProviders(<HamburgerMenu />);
    fireEvent.click(screen.getByTestId('hamburger-btn'));

    expect(screen.getByText('علاقه‌مندی‌ها')).toBeInTheDocument();
    expect(screen.getByText('مقایسه')).toBeInTheDocument();
    expect(screen.getByText('اعلان‌ها')).toBeInTheDocument();
    expect(screen.getByText('پیگیری سفارش')).toBeInTheDocument();
  });
});
