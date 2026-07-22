import { renderWithProviders, screen, fireEvent } from '@/test/helpers/render';
import React, { useState, useEffect } from 'react';

function FloatingThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggle = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <button
      data-testid="theme-toggle"
      onClick={toggle}
      className="fixed bottom-20 left-4 z-50"
      aria-label={theme === 'light' ? 'تغییر به حالت شب' : 'تغییر به حالت روز'}
    >
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  );
}

describe('FloatingThemeToggle', () => {
  it('دکمه در DOM وجود دارد', () => {
    renderWithProviders(<FloatingThemeToggle />);
    expect(screen.getByTestId('theme-toggle')).toBeInTheDocument();
  });

  it('پیش‌فرض حالت روز (light) است', () => {
    renderWithProviders(<FloatingThemeToggle />);
    expect(screen.getByText('🌙')).toBeInTheDocument();
  });

  it('کلیک تم را تغییر می‌دهد', () => {
    renderWithProviders(<FloatingThemeToggle />);

    fireEvent.click(screen.getByTestId('theme-toggle'));
    expect(screen.getByText('☀️')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('theme-toggle'));
    expect(screen.getByText('🌙')).toBeInTheDocument();
  });

  it('کلاس dark به html اضافه/حذف می‌شود', () => {
    renderWithProviders(<FloatingThemeToggle />);

    expect(document.documentElement.classList.contains('dark')).toBe(false);

    fireEvent.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    fireEvent.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('موقعیت شناور بالاتر از چت‌بات (bottom-20) دارد', () => {
    renderWithProviders(<FloatingThemeToggle />);

    const btn = screen.getByTestId('theme-toggle');
    expect(btn.className).toContain('bottom-20');
    expect(btn.className).toContain('fixed');
    expect(btn.className).toContain('z-50');
  });

  it('aria-label درست دارد', () => {
    renderWithProviders(<FloatingThemeToggle />);

    expect(screen.getByTestId('theme-toggle')).toHaveAttribute(
      'aria-label',
      'تغییر به حالت شب'
    );

    fireEvent.click(screen.getByTestId('theme-toggle'));

    expect(screen.getByTestId('theme-toggle')).toHaveAttribute(
      'aria-label',
      'تغییر به حالت روز'
    );
  });
});
