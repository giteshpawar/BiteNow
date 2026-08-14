// src/context/CartContext.jsx
import { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ restaurantId: null, restaurantName: '', items: [] });

  const addToCart = (restaurant, item) => {
    setCart((prev) => {
      // If adding from a different restaurant, reset cart
      const isDifferentRestaurant = prev.restaurantId && prev.restaurantId !== restaurant.id;
      const currentItems = isDifferentRestaurant ? [] : [...prev.items];

      const existingIndex = currentItems.findIndex((i) => i.id === item.id);
      if (existingIndex > -1) {
        currentItems[existingIndex].quantity += 1;
      } else {
        currentItems.push({ ...item, quantity: 1 });
      }

      return {
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        items: currentItems,
      };
    });
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => {
      const updated = prev.items
        .map((i) => (i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);

      return { ...prev, items: updated, ...(updated.length === 0 ? { restaurantId: null, restaurantName: '' } : {}) };
    });
  };

  const clearCart = () => setCart({ restaurantId: null, restaurantName: '', items: [] });

  const totalItemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, totalItemCount, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);