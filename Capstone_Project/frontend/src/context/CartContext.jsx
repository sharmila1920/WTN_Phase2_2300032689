import React, { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('agridirect_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('agridirect_cart', JSON.stringify(items));
  }, [items]);

  const addItem = (product, quantityKg = 1) => {
    const qty = Math.max(1, Number(quantityKg) || 1);
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        const maxStock = Number(product.availableStockKg || 9999);
        const nextQty = Math.min(maxStock, existing.quantityKg + qty);
        return prev.map((i) => (i.productId === product.id ? { ...i, quantityKg: nextQty } : i));
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          pricePerKg: Number(product.pricePerKg),
          unit: product.unit || 'kg',
          quantityKg: qty,
          availableStockKg: Number(product.availableStockKg || 0),
          farmerName: product.farmerName,
          farmName: product.farmName,
          imageUrl: product.imageUrl,
          organic: product.organic,
        },
      ];
    });
  };

  const updateQty = (productId, quantityKg) => {
    const qty = Number(quantityKg);
    if (qty <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantityKg: qty } : i)));
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearCart = () => setItems([]);

  const subtotal = items.reduce((sum, i) => sum + i.pricePerKg * i.quantityKg, 0);
  const totalCount = items.length;

  return (
    <CartContext.Provider value={{ items, addItem, updateQty, removeItem, clearCart, subtotal, totalCount }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
