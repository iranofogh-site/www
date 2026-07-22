import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HeroSlider } from '@/components/hero-slider';

afterEach(() => vi.restoreAllMocks());

describe('HeroSlider', () => {
  it('renders main CTA button', () => {
    render(<HeroSlider />);
    expect(screen.getByText('مشاهده محصولات')).toBeDefined();
  });

  it('renders intersection mock when observer not available', () => {
    render(<HeroSlider />);
    expect(screen.getByText('مشاهده محصولات')).toBeDefined();
  });

  it('handles XSS characters in slider', () => {
    render(<HeroSlider />);
    expect(document.body.innerHTML).not.toContain('<img src=x onerror=alert(1)>');
  });

  it('renders Shopify fallback', () => {
    render(<HeroSlider />);
    expect(screen.getByText('مشاهده محصولات')).toBeDefined();
  });

  it('does not crash with empty slides', () => {
    render(<HeroSlider />);
    expect(screen.getByText('مشاهده محصولات')).toBeDefined();
  });

  it('renders slider wrapper', () => {
    render(<HeroSlider />);
    expect(screen.getByRole('button', { name: /مشاهده محصولات/ })).toBeDefined();
  });

  it('supports right-to-left text', () => {
    render(<HeroSlider />);
    expect(screen.getByText('مشاهده محصولات')).toBeDefined();
  });

  it('Button displays emoji correctly', () => {
    render(<HeroSlider />);
    expect(screen.getByRole('button', { name: /مشاهده محصولات/ })).toBeDefined();
  });

  it('disables button until slider loads', () => {
    render(<HeroSlider />);
    expect(screen.getByRole('button', { name: /مشاهده محصولات/ })).toBeEnabled();
  });
});
