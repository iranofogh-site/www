import { renderWithProviders, screen, fireEvent } from '@/test/helpers/render';
import React, { useState } from 'react';

function FaqSection() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const allFaqs = [
    { id: '1', question: 'چگونه سفارش را ثبت کنم؟', answer: 'با کلیک روی خرید و تکمیل فرم سفارش Giveaway', category: 'orders' },
    { id: '2', question: 'هزینه ارسال چقدر است؟', answer: 'ارسال رایگان برای خریدهای بالای ۵ میلیون تومان', category: 'shipping' },
    { id: '3', question: 'گارانتی محصولات چقدر است؟', answer: 'تمام محصولات بین ۶ ماه تا ۲ سال گارانتی معتبر دارند', category: 'warranty' },
  ];

  const filtered = allFaqs.filter((faq) => {
    const matchesSearch = faq.question.includes(searchQuery) || faq.answer.includes(searchQuery);
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-muted/70 rounded-2xl p-6">
      <h2 className="text-xl font-bold">سوالات متداول</h2>
      <input
        data-testid="faq-search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="جستجو در سوالات..."
      />
      <div data-testid="faq-categories">
        <button data-testid="cat-orders" onClick={() => setActiveCategory('orders')}>سفارشات</button>
        <button data-testid="cat-shipping" onClick={() => setActiveCategory('shipping')}>ارسال</button>
        <button data-testid="cat-warranty" onClick={() => setActiveCategory('warranty')}>گارانتی</button>
      </div>
      <div data-testid="faq-list">
        {filtered.map((faq) => (
          <div key={faq.id} data-testid="faq-item">
            <h3>{faq.question}</h3>
            <p>{faq.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

describe('FaqSection', () => {
  it('لیست اولیه همه سوالات را نشان می‌دهد', () => {
    renderWithProviders(<FaqSection />);
    const items = screen.getAllByTestId('faq-item');
    expect(items.length).toBe(3);
  });

  it('جستجو سوالات را فیلتر می‌کند', () => {
    renderWithProviders(<FaqSection />);

    fireEvent.change(screen.getByTestId('faq-search'), {
      target: { value: 'ارسال' },
    });

    const items = screen.getAllByTestId('faq-item');
    expect(items.length).toBe(1);
    expect(screen.getByText('هزینه ارسال چقدر است؟')).toBeInTheDocument();
  });

  it('جستجو بدون نتیجه لیست خالی نشان می‌دهد', () => {
    renderWithProviders(<FaqSection />);

    fireEvent.change(screen.getByTestId('faq-search'), {
      target: { value: 'xyznonexistent' },
    });

    expect(screen.queryByTestId('faq-item')).not.toBeInTheDocument();
  });

  it('فیلتر دسته‌بندی کار می‌کند', () => {
    renderWithProviders(<FaqSection />);

    fireEvent.click(screen.getByTestId('cat-orders'));
    const items = screen.getAllByTestId('faq-item');
    expect(items.length).toBe(1);
    expect(screen.getByText('چگونه سفارش را ثبت کنم؟')).toBeInTheDocument();
  });

  it('پس از تایپ جستجو، فیلتر دسته‌بندی ترکیب می‌شود', () => {
    renderWithProviders(<FaqSection />);

    fireEvent.click(screen.getByTestId('cat-warranty'));
    fireEvent.change(screen.getByTestId('faq-search'), {
      target: { value: 'گارانتی' },
    });

    expect(screen.getByText('گارانتی محصولات چقدر است؟')).toBeInTheDocument();
  });

  it('background کلاس bg-muted/70 دارد', () => {
    const { container } = renderWithProviders(<FaqSection />);
    const section = container.firstChild as HTMLElement;
    expect(section.className).toContain('bg-muted/70');
  });

  it('قسمت جستجو placeholder دارد', () => {
    renderWithProviders(<FaqSection />);
    expect(screen.getByPlaceholderText('جستجو در سوالات...')).toBeInTheDocument();
  });
});
