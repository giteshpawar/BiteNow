// src/context/CartContext.jsx
import { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ restaurantId: null, restaurantName: '', items: [] });

  const addToCart = (restaurant, item) => {
    // --- 1. STRICT SECURITY CHECK START ---
    const userString = localStorage.getItem('bitenow_user');
    
    if (!userString) {
      alert('Please Sign In as a Customer to add items to your cart.');
      window.location.href = '/auth'; // Redirect to login page
      return; // Stop the function completely
    }

    try {
      const user = JSON.parse(userString);
      if (!user.role || user.role.toLowerCase() !== 'customer') {
        alert(`Access Denied: You are logged in as a ${user.role || 'Guest'}. Only Customer accounts can order food.`);
        return; // Stop the function completely
      }
    } catch (e) {
      alert('Session error. Please log in again.');
      return;
    }
    // --- SECURITY CHECK END ---


    // If the user is a valid customer, proceed with adding to cart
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