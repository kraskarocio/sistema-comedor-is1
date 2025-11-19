/* eslint-disable react-refresh/only-export-components */
import { ReactNode, createContext, useContext, useEffect, useState } from 'react';

import { MarketeableKind } from '@/common/constants';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  discount?: number;
  quantity: number;
  urlImage?: string;
  typeItem: MarketeableKind;
}

interface CartContextValue {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  totalPrice: number | undefined;
  setTotalPrice: (price: number) => void;
  cleanTotalPrice: () => void;
}

const LOCAL_STORAGE_KEY = 'cartItems';
const LOCAL_STORAGE_KEY_PRICE = 'totalPrice';

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [totalPrice, setTotalCartPrice] = useState<number>();

  useEffect(() => {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    const storedPrice = localStorage.getItem(LOCAL_STORAGE_KEY_PRICE);
    if (storedPrice) {
      setTotalCartPrice(JSON.parse(storedPrice));
    }
    if (stored) {
      try {
        setCartItems(JSON.parse(stored));
      } catch {
        setCartItems([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const setTotalPrice = (price: number) => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PRICE, JSON.stringify(cartItems));
    setTotalCartPrice(price);
  };

  const cleanTotalPrice = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY_PRICE);
    setTotalCartPrice(undefined);
  };

  const addToCart = (newItem: CartItem) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === newItem.id);
      if (existing) {
        return prev.map((item) => (item.id === newItem.id ? { ...item, quantity: newItem.quantity } : item));
      }
      return [...prev, newItem];
    });
  };

  const removeFromCart = (id: number) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCartItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity } : item)));
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalPrice,
        setTotalPrice,
        cleanTotalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
