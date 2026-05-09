'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import type { CartItem } from '@/lib/types';

interface CartContextValue {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_STORAGE_KEY = 'qrevix_cart';

function formatUnit(unit: string | undefined, qty: number): string {
  const u = unit || 'piece';
  return qty === 1 ? u : `${u}s`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  }, []);

  const persist = useCallback((newItems: CartItem[]) => {
    setItems(newItems);
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newItems));
    } catch {
      // ignore
    }
  }, []);

  const addItem = useCallback((item: CartItem) => {
    const moq = Math.max(1, item.moq ?? 1);
    const unit = item.unit || 'piece';
    const incoming: CartItem = {
      ...item,
      unit,
      moq,
      quantity: Math.max(moq, item.quantity),
    };

    setItems((prev) => {
      const existing = prev.find((i) => i.productId === incoming.productId);
      let updated: CartItem[];
      if (existing) {
        const merged = Math.max(existing.quantity + item.quantity, moq);
        updated = prev.map((i) =>
          i.productId === incoming.productId ? { ...i, quantity: merged, unit, moq } : i
        );
      } else {
        updated = [...prev, incoming];
      }
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => {
      const updated = prev.filter((i) => i.productId !== productId);
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity < 1) return;
    setItems((prev) => {
      const target = prev.find((i) => i.productId === productId);
      if (!target) return prev;
      const moq = Math.max(1, target.moq ?? 1);
      let nextQty = quantity;
      if (nextQty < moq) {
        nextQty = moq;
        toast(`Minimum order is ${moq} ${formatUnit(target.unit, moq)}`);
      }
      const updated = prev.map((i) =>
        i.productId === productId ? { ...i, quantity: nextQty } : i
      );
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const clearCart = useCallback(() => {
    persist([]);
  }, [persist]);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQuantity, clearCart, itemCount, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
