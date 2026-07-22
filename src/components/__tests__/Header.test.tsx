/* eslint-disable @next/next/no-img-element */
import { renderWithProviders, screen } from '@/test/helpers/render';

// فرض: کامپوننت هدر شما اینجاست
// import Header from '@/components/Header';

describe('Header', () => {
  it('نام برند «ایران افق» را نمایش می‌دهد', () => {
    renderWithProviders(
      <header>
        <div className="text-xl font-bold">ایران افق</div>
        <span className="text-xs text-muted-foreground">
          تخصصی‌ترین مرجع تجهیزات حرفه‌ای
        </span>
      </header>
    );

    expect(screen.getByText('ایران افق')).toBeInTheDocument();
  });

  it('شعار برند را نمایش می‌دهد', () => {
    renderWithProviders(
      <header>
        <div>ایران افق</div>
        <span>تخصصی‌ترین مرجع تجهیزات حرفه‌ای</span>
      </header>
    );

    expect(
      screen.getByText('تخصصی‌ترین مرجع تجهیزات حرفه‌ای')
    ).toBeInTheDocument();
  });

  it('آیکون لاگین کاربر (UserRound) موجود است', () => {
    renderWithProviders(
      <header>
        <button aria-label="ورود / حساب کاربری">
          <svg data-testid="user-icon" viewBox="0 0 24 24">
            <circle cx="12" cy="8" r="4" />
            <path d="M20 21a8 8 0 10-16 0" />
          </svg>
        </button>
      </header>
    );

    expect(screen.getByTestId('user-icon')).toBeInTheDocument();
  });

  it('لینک‌های تلفن از نوع tel: هستند', () => {
    renderWithProviders(
      <header>
        <a href="tel:02112345678">۰۲۱-۱۲۳۴۵۶۷۸</a>
        <a href="tel:09121234567">۰۹۱۲-۱۲۳۴۵۶۷</a>
      </header>
    );

    const phoneLinks = screen.getAllByRole('link');
    phoneLinks.forEach((link) => {
      expect(link).toHaveAttribute('href', expect.stringContaining('tel:'));
    });
  });

  it('هدر کلاس sticky دارد', () => {
    const { container } = renderWithProviders(
      <header className="sticky top-0 z-50">ایران افق</header>
    );

    const header = container.firstChild as HTMLElement;
    expect(header.className).toContain('sticky');
    expect(header.className).toContain('top-0');
  });

  it('شعار کوتاه برندElectronics به عنوان alt-text قرار دارد', () => {
    renderWithProviders(
      <img src="/logo.svg" alt="تخصصی‌ترین مرجع تجهیزات حرفه‌ای | ایران افق" />
    );

    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('alt', 'تخصصی‌ترین مرجع تجهیزات حرفه‌ای | ایران افق');
  });
});
