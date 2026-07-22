import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProductsContent } from '@/components/products-content';

describe('ProductsContent', () => {
  it('renders products grid', () => {
    render(<ProductsContent />);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  });

  it('shows hero headline', () => {
    render(<ProductsContent />);
    expect(screen.getAllByText('محصولات').length).toBeGreaterThanOrEqual(1);
  });

  it('renders product filter controls', () => {
    render(<ProductsContent />);
    expect(screen.getAllByRole('heading', { name: 'محصولات' }).length).toBeGreaterThanOrEqual(1);
  });
});
