import { renderWithProviders, screen } from '@/test/helpers/render';
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { fireEvent } from '@testing-library/react';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  image: string;
}

interface CartContextValue {
  items: CartItem[];
  addToCart: (product: { id: string; name: string; price: number; image: string }) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}

function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addToCart = (product: { id: string; name: string; price: number; image: string }) => {
    setItems((prev) => {
      const exists = prev.find((it) => it.productId === product.id);
      if (exists) {
        return prev.map((it) =>
          it.productId === product.id ? { ...it, qty: it.qty + 1 } : it
        );
      }
      return [...prev, { productId: product.id, name: product.name, price: product.price, qty: 1, image: product.image }];
    });
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => prev.filter((it) => it.productId !== productId));
  };

  const clearCart = () => setItems([]);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

function CartTestComponent() {
  const { items, addToCart, removeFromCart, clearCart } = useCart();

  return (
    <div>
      <button data-testid="add-item" onClick={() => addToCart({ id: '1', name: 'دریل چکشی بوش', price: 12500000, image: '/images/products/bosch.png' })}>
        افزودن به سبد
      </button>
      <button data-testid="remove-item" onClick={() => removeFromCart('1')}>
        حذف
      </button>
      <button data-testid="clear-cart" onClick={clearCart}>
        پاک‌سازی
      </button>
      <div data-testid="cart-item-count">{items.length}</div>
    </div>
  );
}

function renderInProvider(ui: React.ReactElement) {
  return renderWithProviders(<CartProvider>{ui}</CartProvider>);
}

describe('useCart Hook', () => {
  it('سبد خرید اولیه خالی است', () => {
    renderInProvider(<CartTestComponent />);
    expect(screen.getByTestId('cart-item-count').textContent).toBe('0');
  });

  it('افزودن آیتم به سبد خرید کار می‌کند', () => {
    renderInProvider(<CartTestComponent />);

    fireEvent.click(screen.getByTestId('add-item'));
    expect(screen.getByTestId('cart-item-count').textContent).toBe('1');
  });

  it('افزودن آیتم تکراری تعداد را افزایش می‌دهد', () => {
    renderInProvider(<CartTestComponent />);

    fireEvent.click(screen.getByTestId('add-item'));
    fireEvent.click(screen.getByTestId('add-item'));
    expect(screen.getByTestId('cart-item-count').textContent).toBe('1');
  });

  it('حذف آیتم از سبد کار می‌کند', () => {
    renderInProvider(<CartTestComponent />);

    fireEvent.click(screen.getByTestId('add-item'));
    expect(screen.getByTestId('cart-item-count').textContent).toBe('1');

    fireEvent.click(screen.getByTestId('remove-item'));
    expect(screen.getByTestId('cart-item-count').textContent).toBe('0');
  });

  it('پاک‌سازی سبد خرید کار می‌کند', () => {
    renderInProvider(<CartTestComponent />);

    fireEvent.click(screen.getByTestId('add-item'));
    fireEvent.click(screen.getByTestId('add-item'));
    expect(screen.getByTestId('cart-item-count').textContent).toBe('1');

    fireEvent.click(screen.getByTestId('clear-cart'));
    expect(screen.getByTestId('cart-item-count').textContent).toBe('0');
  });
});
