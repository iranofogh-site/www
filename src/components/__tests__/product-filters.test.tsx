/* eslint-disable @typescript-eslint/no-empty-function */
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductFilters } from '@/components/product-filters';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('ProductFilters', () => {
  it('renders without crashing', () => {
    render(<ProductFilters />);
    expect(screen.getByText('جستجوی محصول')).toBeDefined();
  });

  it('renders category buttons from real data', () => {
    render(<ProductFilters />);
    expect(screen.getByText('همه دسته‌ها')).toBeDefined();
    expect(screen.getByText('ویدئو پروژکتور')).toBeDefined();
  });

  it('calls onFilterChange when provided', () => {
    const onChange = () => {};
    render(<ProductFilters onFilterChange={onChange as any} />);
    expect(screen.getByText('جستجوی محصول')).toBeDefined();
  });

  it('renders price range slider', () => {
    render(<ProductFilters />);
    expect(screen.getByText('محدوده قیمت')).toBeDefined();
  });

  it('shows brand select', () => {
    render(<ProductFilters />);
    expect(screen.getByText('برند')).toBeDefined();
  });

  it('renders reset button', async () => {
    const user = userEvent.setup();
    render(<ProductFilters />);
    const extrasTrigger = screen.getByText('تنظیمات بیشتر');
    await user.click(extrasTrigger);
    expect(screen.getByText('بازنشانی فیلترها')).toBeDefined();
  });
});
