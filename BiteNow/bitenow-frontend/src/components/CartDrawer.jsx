import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { placeOrder, fetchUserProfile } from '../services/api';

export default function CartDrawer({ isOpen, onClose }) {
  const navigate = useNavigate(); // FIX 1: Added React Router navigation
  const { cart, addToCart, removeFromCart, clearCart } = useCart();
  
  const [step, setStep] = useState('cart');
  const [paymentMethod, setPaymentMethod] = useState(null); 
  const [walletBalance, setWalletBalance] = useState(0); 
  
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // FIX 2: Reset the drawer back to the cart step every time it is opened
  useEffect(() => {
    if (isOpen) {
      setStep('cart');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const subtotal = cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const deliveryFee = cart.items.length > 0 ? 40.00 : 0;
  const taxes = subtotal * 0.05; 
  const total = subtotal + deliveryFee + taxes;

  const handleProceedToDetails = () => {
    const userString = localStorage.getItem('bitenow_user');
    if (!userString) {
      alert('Please Sign In as a Customer to place an order.');
      onClose();
      navigate('/auth'); // FIX 1: Smooth routing without page reload
      return;
    }
    setStep('details');
  };

  const handleProceedToPayment = async () => {
    if (!customerName.trim() || !mobileNumber.trim() || !address.trim()) {
      alert('Please fill in your name, mobile number, and delivery address.');
      return;
    }
    if (mobileNumber.length < 10) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }
    
    try {
      const user = JSON.parse(localStorage.getItem('bitenow_user'));
      const userData = await fetchUserProfile(user.id);
      setWalletBalance(userData.walletBalance);
      setStep('payment');
    } catch (err) {
      console.error("Failed to load wallet balance", err);
      setStep('payment'); 
    }
  };

  const handleFinalizeOrder = async (chosenMethod) => {
    const methodToUse = chosenMethod || paymentMethod;
    setIsSubmitting(true);
    
    try {
      const user = JSON.parse(localStorage.getItem('bitenow_user'));
      const payload = {
        customerId: Number(user.id),
        restaurantId: Number(cart.restaurantId),
        restaurantName: cart.restaurantName || "Partner Restaurant",
        customerName: `${customerName} (Ph: ${mobileNumber})`,
        deliveryAddress: `${address} ${instructions ? `[Note: ${instructions}]` : ''}`,
        totalAmount: Number(total),
        status: "Pending",
        items: cart.items.map((i) => ({ 
          menuItemId: Number(i.id), 
          menuItemName: i.name, 
          quantity: Number(i.quantity), 
          price: Number(i.price) 
        })),
      };

      await placeOrder(payload, methodToUse);
      
      setTimeout(() => {
        setIsSubmitting(false);
        setStep('success');
        clearCart();
      }, 1500);

    } catch (err) {
      alert(err.message || 'Failed to place order.');
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex justify-end animate-fade-in">
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl animate-slide-left overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">
              {step === 'cart' ? 'Your Cart' : step === 'details' ? 'Delivery Details' : step === 'payment' ? 'Payment Method' : step === 'qr' ? 'Complete Payment' : 'Order Placed'}
            </h2>
            {cart.restaurantName && step !== 'success' && <p className="text-xs font-bold text-orange-600 mt-0.5">{cart.restaurantName}</p>}
          </div>
          <button onClick={handleClose} className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">✕</button>
        </div>

        {/* Dynamic Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {step === 'cart' && (
            cart.items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
                <span className="text-6xl">🛒</span>
                <h3 className="text-lg font-bold text-gray-900">Cart is empty</h3>
              </div>
            ) : (
              <>
                <div className="space-y-4 divide-y divide-gray-50">
                  {cart.items.map((item) => (
                    <div key={item.id} className="pt-4 first:pt-0 flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{item.name}</h4>
                        <p className="text-xs text-orange-600 font-bold mt-0.5">₹{item.price.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-xl px-2 py-1">
                        <button onClick={() => removeFromCart(item.id)} className="font-bold text-gray-500 px-1">−</button>
                        <span className="text-xs font-black text-gray-900">{item.quantity}</span>
                        <button onClick={() => addToCart(cart, item)} className="font-bold text-orange-600 px-1">+</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl space-y-2 text-xs font-medium text-gray-500 mt-6">
                  <div className="flex justify-between"><span>Item Total</span><span className="text-gray-900 font-bold">₹{subtotal.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Delivery Partner Fee</span><span className="text-gray-900 font-bold">₹{deliveryFee.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Taxes (5%)</span><span className="text-gray-900 font-bold">₹{taxes.toFixed(2)}</span></div>
                  <div className="border-t border-gray-200 pt-2 flex justify-between text-sm font-black text-gray-900"><span>Grand Total</span><span>₹{total.toFixed(2)}</span></div>
                </div>
              </>
            )
          )}

          {step === 'details' && (
            <div className="space-y-4 animate-fade-in">
              <input type="text" placeholder="Your Full Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-sm outline-none focus:border-orange-500 font-medium" />
              <input type="tel" placeholder="10-Digit Mobile Number" value={mobileNumber} maxLength="10" onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-sm outline-none focus:border-orange-500 font-medium" />
              <textarea rows="3" placeholder="Complete Delivery Address" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-sm outline-none focus:border-orange-500 font-medium resize-none" />
              <input type="text" placeholder="Special Instructions (Optional)" value={instructions} onChange={(e) => setInstructions(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-sm outline-none focus:border-orange-500 font-medium" />
            </div>
          )}

          {step === 'payment' && (
            <div className="space-y-4 animate-fade-in">
              <h3 className="font-bold text-gray-900 mb-2">How would you like to pay?</h3>
              
              <button 
                disabled={walletBalance < total}
                onClick={() => { setPaymentMethod('Wallet'); handleFinalizeOrder('Wallet'); }}
                className={`w-full text-left bg-white border-2 p-5 rounded-2xl flex items-center justify-between group transition-all shadow-sm ${
                  walletBalance >= total ? 'border-orange-200 hover:border-orange-500 bg-orange-50/30' : 'border-gray-100 opacity-60 cursor-not-allowed'
                }`}
              >
                <div>
                  <h4 className="font-black text-orange-600 transition-colors">Pay using BiteNow Wallet</h4>
                  <p className="text-xs text-gray-500 mt-1">Available Balance: ₹{walletBalance.toFixed(2)}</p>
                  {walletBalance < total && <p className="text-xs text-red-500 font-bold mt-1">Insufficient funds. Top up in profile.</p>}
                </div>
                <span className="text-2xl">💰</span>
              </button>

              <button 
                onClick={() => { setPaymentMethod('Online'); setStep('qr'); }}
                className="w-full text-left bg-white border-2 border-gray-100 hover:border-blue-500 p-5 rounded-2xl flex items-center justify-between group transition-all shadow-sm mt-4"
              >
                <div>
                  <h4 className="font-black text-gray-900 group-hover:text-blue-600 transition-colors">Pay Online (UPI / Card)</h4>
                  <p className="text-xs text-gray-500 mt-1">Scan QR code to pay instantly</p>
                </div>
                <span className="text-2xl">📱</span>
              </button>

              <button 
                onClick={() => { setPaymentMethod('POD'); handleFinalizeOrder('POD'); }}
                className="w-full text-left bg-white border-2 border-gray-100 hover:border-green-500 p-5 rounded-2xl flex items-center justify-between group transition-all shadow-sm"
              >
                <div>
                  <h4 className="font-black text-gray-900 group-hover:text-green-600 transition-colors">Pay on Delivery</h4>
                  <p className="text-xs text-gray-500 mt-1">Pay partner via Cash or QR upon arrival</p>
                </div>
                <span className="text-2xl">🛵</span>
              </button>
            </div>
          )}

          {step === 'qr' && (
            <div className="flex flex-col items-center justify-center text-center space-y-6 animate-fade-in py-4">
              <div className="bg-gray-50 p-6 rounded-3xl border border-gray-200 shadow-inner w-full max-w-[280px]">
                <h3 className="font-black text-gray-900 mb-4 text-lg">Scan to Pay ₹{total.toFixed(2)}</h3>
                <div className="w-48 h-48 mx-auto bg-white border-4 border-gray-900 p-2 rounded-xl relative overflow-hidden">
                  <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjZmZmIj48L3JlY3Q+CjxwYXRoIGQ9Ik0wIDBMOCA4Wk04IDBMMCA4WiIgc3Ryb2tlPSIjMDAwIiBzdHJva2Utd2lkdGg9IjEiPjwvcGF0aD4KPC9zdmc+')]"></div>
                </div>
              </div>
              {isSubmitting ? (
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mb-3"></div>
                  <p className="text-sm font-bold text-gray-600">Verifying Payment...</p>
                </div>
              ) : (
                <button onClick={() => handleFinalizeOrder()} className="bg-green-500 hover:bg-green-600 text-white font-black px-8 py-4 rounded-2xl w-full">
                  Payment Done ✓
                </button>
              )}
            </div>
          )}

          {step === 'success' && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 animate-fade-in">
              <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center text-5xl shadow-inner border-4 border-white shadow-xl">✓</div>
              <h3 className="text-3xl font-black text-gray-900">Order Confirmed!</h3>
              <p className="text-sm font-medium text-gray-600">
                {paymentMethod === 'Wallet' ? "Payment deducted from Wallet. Preparing food!" 
                 : paymentMethod === 'Online' ? "Payment received successfully." 
                 : "Order placed. Please pay upon arrival."}
              </p>
              <button onClick={handleClose} className="mt-4 bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-3.5 rounded-xl shadow-md w-full">
                Track My Order
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {step === 'cart' && cart.items.length > 0 && (
          <div className="p-6 border-t border-gray-100 bg-white">
            <button onClick={handleProceedToDetails} className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black py-4 rounded-2xl">
              Checkout • ₹{total.toFixed(2)}
            </button>
          </div>
        )}

        {step === 'details' && (
          <div className="p-6 border-t border-gray-100 bg-white flex gap-3">
            <button onClick={() => setStep('cart')} className="px-6 py-4 bg-gray-100 text-gray-600 font-bold rounded-2xl">Back</button>
            <button onClick={handleProceedToPayment} className="flex-1 bg-gray-900 hover:bg-black text-white font-black py-4 rounded-2xl">
              Proceed to Payment
            </button>
          </div>
        )}
      </div>
    </div>
  );
}