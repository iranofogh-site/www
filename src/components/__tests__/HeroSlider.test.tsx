import { renderWithProviders, screen, fireEvent } from '@/test/helpers/render';
import React, { useState } from 'react';

function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const slides = [
    { id: 1, title: 'ابزارهای حرفه‌ای با بهترین قیمت' },
    { id: 2, title: 'ارسال سریع به سراسر کشور' },
  ];

  return (
    <div data-testid="hero-slider">
      {slides.map((slide, idx) => (
        <div
          key={slide.id}
          data-testid={`slide-${slide.id}`}
          className={`${idx === current ? 'block' : 'hidden'}`}
        >
          <h1>{slide.title}</h1>
        </div>
      ))}
      <button data-testid="prev-btn" onClick={() => setCurrent((c) => (c === 0 ? slides.length - 1 : c - 1))}>
        قبلی
      </button>
      <button data-testid="next-btn" onClick={() => setCurrent((c) => (c + 1) % slides.length)}>
        بعدی
      </button>
    </div>
  );
}

describe('HeroSlider', () => {
  it('اولین اسلاید به‌صورت پیش‌فرض نمایش داده می‌شود', () => {
    renderWithProviders(<HeroSlider />);
    const firstSlide = screen.getByTestId('slide-1');
    expect(firstSlide.className).toContain('block');
  });

  it('دکمه بعدی اسلاید بعدی را نمایش می‌دهد', () => {
    renderWithProviders(<HeroSlider />);

    fireEvent.click(screen.getByTestId('next-btn'));

    const secondSlide = screen.getByTestId('slide-2');
    expect(secondSlide.className).toContain('block');
  });

  it('دکمه قبلی اسلاید قبلی را نمایش می‌دهد', () => {
    renderWithProviders(<HeroSlider />);

    fireEvent.click(screen.getByTestId('next-btn'));
    fireEvent.click(screen.getByTestId('prev-btn'));

    expect(screen.getByTestId('slide-1').className).toContain('block');
  });

  it('اسلاید آخر با کلیک بعدی به اسلاید اول برمی‌گردد', () => {
    renderWithProviders(<HeroSlider />);

    fireEvent.click(screen.getByTestId('next-btn'));
    fireEvent.click(screen.getByTestId('next-btn'));

    expect(screen.getByTestId('slide-1').className).toContain('block');
  });

  it('تمام اسلایدها محتوای متنی دارند', () => {
    renderWithProviders(<HeroSlider />);

    const slide1 = screen.getByText('ابزارهای حرفه‌ای با بهترین قیمت');
    const slide2 = screen.getByText('ارسال سریع به سراسر کشور');

    expect(slide1).toBeInTheDocument();
    expect(slide2).toBeInTheDocument();
  });
});
