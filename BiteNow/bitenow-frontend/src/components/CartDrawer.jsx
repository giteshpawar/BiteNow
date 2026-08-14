import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { placeOrder } from '../services/api'; 

export default function CartDrawer({ isOpen, onClose }) {
  const { cart, subtotal, clearCart } = useCart();
  const [address, setAddress] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [orderStatus, setOrderStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const deliveryFee = 40.00;
  const total = subtotal + deliveryFee;

  const handleCheckout = async () => {
    if (!address.trim() || !customerName.trim()) {
      alert('Please fill in your name and delivery address');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        restaurantId: cart.restaurantId,
        customerName,
        deliveryAddress: address,
        items: cart.items.map((i) => ({ menuItemId: i.id, quantity: i.quantity })),
      };

      const data = await placeOrder(payload);
      setOrderStatus(`Order #${data.orderId} Confirmed! Your food is ${data.status}.`);
      clearCart();
    } catch (err) {
      console.error(err);
      alert('Failed to place order. Check if the backend is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    // The background overlay uses our new fade-in animation
    <div className="fixed inset-0 z-50 overflow-hidden bg-gray-900/40 backdrop-blur-sm animate-fade-in">
      
      {/* The drawer panel uses our new slide-in animation */}
      <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col animate-slide-in-right">
        
        {/* Header */}
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-white">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Checkout</h2>
          <button onClick={onClose} className="p-3 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
            ✕
          </button>
        </div>

        {/* Content Area */}
        <div className="p-8 flex-1 overflow-y-auto bg-white">
          {orderStatus ? (
            <div className="p-8 bg-green-50 border border-green-100 rounded-[2rem] text-center shadow-sm">
              <span className="text-6xl block mb-4">🎉</span>
              <p className="font-bold text-xl text-green-900">{orderStatus}</p>
              <button onClick={onClose} className="mt-6 text-green-700 font-bold hover:underline">
                Close Cart
              </button>
            </div>
          ) : cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-6">
              <span className="text-7xl">🛒</span>
              <p className="text-xl font-bold text-gray-900">Your cart is empty</p>
              <p className="text-gray-500 text-center">Looks like you haven't added anything to your cart yet.</p>
              <button onClick={onClose} className="px-6 py-3 bg-orange-50 text-orange-600 font-bold rounded-xl hover:bg-orange-100 transition-colors">
                Browse Restaurants
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              
              {/* Restaurant Info */}
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Ordering From</p>
                <p className="font-black text-gray-900 text-xl tracking-tight">{cart.restaurantName}</p>
              </div>

              {/* Items List */}
              <div className="space-y-4">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center p-4 border border-gray-100 rounded-2xl hover:border-orange-200 transition-colors">
                    <div className="flex items-center gap-4">
                      <span className="font-black text-orange-600 bg-orange-50 px-3 py-1.5 rounded-lg">x{item.quantity}</span>
                      <span className="font-bold text-gray-800 text-lg">{item.name}</span>
                    </div>
                    <span className="font-black text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* User Details Form */}
              <div className="pt-4">
                <h3 className="text-lg font-bold text-gray-900 mb-4 tracking-tight">Delivery Details</h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Your Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full border-2 border-gray-100 rounded-2xl p-4 text-base outline-none focus:border-orange-500 transition-colors bg-gray-50/50 hover:bg-gray-50"
                  />
                  <textarea
                    placeholder="Complete Delivery Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows="3"
                    className="w-full border-2 border-gray-100 rounded-2xl p-4 text-base outline-none focus:border-orange-500 transition-colors bg-gray-50/50 hover:bg-gray-50 resize-none"
                  />
                </div>
              </div>

              {/* Bill Details */}
              <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100 space-y-3 text-base">
                <div className="flex justify-between text-gray-500 font-medium">
                  <span>Item Total</span>
                  <span className="text-gray-900">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-500 font-medium">
                  <span>Delivery Fee</span>
                  <span className="text-gray-900">₹{deliveryFee.toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-200 pt-4 mt-2 flex justify-between font-black text-gray-900 text-xl">
                  <span>To Pay</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Checkout Button */}
        {cart.items.length > 0 && !orderStatus && (
          <div className="p-6 bg-white border-t border-gray-100">
            <button
              onClick={handleCheckout}
              disabled={isSubmitting}
              className="w-full bg-orange-500 text-white font-black text-lg py-5 rounded-[1.5rem] hover:bg-orange-600 shadow-lg hover:shadow-orange-500/20 transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-wait"
            >
              {isSubmitting ? 'Processing...' : `Place Order • ₹${total.toFixed(2)}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}