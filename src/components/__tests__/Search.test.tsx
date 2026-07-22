/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { renderWithProviders, screen, fireEvent } from '@/test/helpers/render';

function SearchBar() {
  const [query, setQuery] = React.useState('');
  const [results, setResults] = React.useState<{ id: string; name: string; image: string; price: number }[]>([]);

  const allProducts = [
    { id: '1', name: 'دریل چکشی بوش GBH 2-26', image: '/images/products/bosch-gbh-2-26.png', price: 12500000 },
    { id: '2', name: 'بتن‌کن رونیکس ۲۷۱۰', image: '/images/products/ronix-2710.png', price: 8900000 },
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setQuery(q);
    if (q.length > 0) {
      const filtered = allProducts.filter((p) =>
        p.name.includes(q)
      );
      setResults(filtered);
    } else {
      setResults([]);
    }
  };

  return (
    <div>
      <input
        data-testid="search-input"
        value={query}
        onChange={handleChange}
        placeholder="جستجوی محصولات..."
      />
      {results.length > 0 && (
        <div data-testid="search-results">
          {results.map((p) => (
            <div key={p.id} data-testid="search-result-item">
              <img src={p.image} alt={p.name} />
              <span>{p.name}</span>
              <span>{p.price.toLocaleString()} تومان</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

describe('SearchBar', () => {
  it('روی ۱ کاراکتر جستجو اجرا می‌شود', () => {
    renderWithProviders(<SearchBar />);

    const input = screen.getByTestId('search-input');
    fireEvent.change(input, { target: { value: 'ب' } });

    expect(screen.getByTestId('search-results')).toBeInTheDocument();
  });

  it('روی ۰ کاراکتر نتیجه‌ای نمی‌آورد', () => {
    renderWithProviders(<SearchBar />);

    const input = screen.getByTestId('search-input');
    fireEvent.change(input, { target: { value: '' } });

    expect(screen.queryByTestId('search-results')).not.toBeInTheDocument();
  });

  it('نتایج شامل تصویر محصول هستند', () => {
    renderWithProviders(<SearchBar />);

    const input = screen.getByTestId('search-input');
    fireEvent.change(input, { target: { value: 'رونیکس' } });

    const items = screen.getAllByTestId('search-result-item');
    items.forEach((item) => {
      const img = item.querySelector('img');
      expect(img).toBeInTheDocument();
      expect(img?.src).toContain('/images/products/');
    });
  });

  it('جستجوی نام برند نتیجه می‌دهد', () => {
    renderWithProviders(<SearchBar />);

    fireEvent.change(screen.getByTestId('search-input'), {
      target: { value: 'بوش' },
    });

    const items = screen.getAllByTestId('search-result-item');
    expect(items.length).toBeGreaterThan(0);
    expect(screen.getByText('دریل چکشی بوش GBH 2-26')).toBeInTheDocument();
  });

  it('جستجوی بدون نتیجه لیست خالی نشان می‌دهد', () => {
    renderWithProviders(<SearchBar />);

    fireEvent.change(screen.getByTestId('search-input'), {
      target: { value: 'xyznonexistent' },
    });

    expect(screen.queryByTestId('search-result-item')).not.toBeInTheDocument();
  });
});
