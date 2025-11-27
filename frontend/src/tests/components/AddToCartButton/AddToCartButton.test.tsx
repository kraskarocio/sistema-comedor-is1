import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Mock, describe, expect, it, vi } from 'vitest';

import { useCart } from '@/contexts/CartContext';
import { Marketeable } from '@/models/Marketeable';

import { AddToCartButton } from '../../../components/AddToCartButton/AddToCartButton';

vi.mock('@/contexts/CartContext', () => ({
  useCart: vi.fn(),
}));

const mockMarketeable: Marketeable = {
  id: 1,
  name: 'Test Product',
  description: 'A product for testing',
  price: 100,
  urlImage: 'test.jpg',
  composedBy: [],
  stock: 5,
  kind: 'PRODUCT',
  categories: [],
};

describe('AddToCartButton', () => {
  it('renders add to cart button initially', () => {
    (useCart as Mock).mockReturnValue({
      addToCart: vi.fn(),
      updateQuantity: vi.fn(),
      cartItems: [],
    });

    render(<AddToCartButton marketeable={mockMarketeable} />);
    const button = screen.getByRole('button', { name: /add to cart/i });
    expect(button).toBeInTheDocument();
  });

  it('calls addToCart when clicked', async () => {
    const addToCart = vi.fn();
    (useCart as Mock).mockReturnValue({
      addToCart,
      updateQuantity: vi.fn(),
      cartItems: [],
    });

    const user = userEvent.setup();
    render(<AddToCartButton marketeable={mockMarketeable} />);
    const button = screen.getByRole('button', { name: /add to cart/i });

    await user.click(button);
    expect(addToCart).toHaveBeenCalledTimes(1);
    expect(addToCart).toHaveBeenCalledWith(expect.objectContaining({ id: mockMarketeable.id, quantity: 1 }));
  });

  it('shows QuantityStepper when item exists in cart', () => {
    (useCart as Mock).mockReturnValue({
      addToCart: vi.fn(),
      updateQuantity: vi.fn(),
      cartItems: [{ id: mockMarketeable.id, quantity: 2 }],
    });

    render(<AddToCartButton marketeable={mockMarketeable} />);
    const stepper = screen.getByRole('spinbutton');
    expect(stepper).toBeInTheDocument();
  });

});
