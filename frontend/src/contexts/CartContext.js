import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const addItem = (phone, quantity = 1) => {
    setItems(prev => {
      const existing = prev.find(item => item.phone.id === phone.id);
      if (existing) {
        return prev.map(item =>
          item.phone.id === phone.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { phone, quantity }];
    });
  };

  const removeItem = (phoneId) => {
    setItems(prev => prev.filter(item => item.phone.id !== phoneId));
  };

  const updateQuantity = (phoneId, quantity) => {
    if (quantity <= 0) {
      removeItem(phoneId);
      return;
    }
    setItems(prev =>
      prev.map(item =>
        item.phone.id === phoneId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const total = items.reduce((sum, item) => sum + item.phone.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      total,
      itemCount
    }}>
      {children}
    </CartContext.Provider>
  );
};
