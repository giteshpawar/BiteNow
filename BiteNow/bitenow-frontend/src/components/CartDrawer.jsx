import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { placeOrder, fetchUserProfile, createRazorpayOrder } from '../services/api';

export default function CartDrawer({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { cart, addToCart, removeFromCart, clearCart } = useCart();
  
  const [step, setStep] = useState('cart');
  const [paymentMethod, setPaymentMethod] = useState(null); 
  const [walletBalance, setWalletBalance] = useState(0); 
  
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      navigate('/auth');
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

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleClose = () => onClose();

  // Helper to render the progress indicator
  const renderProgressBar = () => {
    const steps = ['cart', 'details', 'payment'];
    if (step === 'success' || step === 'qr') return null;
    
    const currentIndex = steps.indexOf(step);
    
    return (
      <div className="flex items-center justify-between mt-4 mb-2 relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 rounded-full -z-10"></div>
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-orange-500 rounded-full -z-10 transition-all duration-500" 
          style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
        ></div>
        
        {steps.map((s, i) => (
          <div key={s} className="flex flex-col items-center gap-1 bg-white px-1">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
              i <= currentIndex ? 'bg-orange-500 text-white shadow-md' : 'bg-slate-200 text-slate-500'
            }`}>
              {i + 1}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        // Close if clicking outside the drawer (unless processing payment/success)
        if (e.target === e.currentTarget && !isSubmitting && step !== 'success') handleClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl animate-slide-left overflow-hidden">
        
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 bg-white sticky top-0 z-10">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                {step === 'cart' ? 'Your Order' : step === 'details' ? 'Delivery Details' : step === 'payment' ? 'Payment' : step === 'qr' ? 'Complete Payment' : 'Order Placed'}
              </h2>
              {cart.restaurantName && step !== 'success' && (
                <p className="text-sm font-semibold text-orange-500 mt-1 flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  {cart.restaurantName}
                </p>
              )}
            </div>
            {step !== 'success' && (
              <button onClick={handleClose} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          {renderProgressBar()}
        </div>

        {/* Dynamic Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
          
          {/* STEP 1: CART */}
          {step === 'cart' && (
            cart.items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-5xl">🛒</div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-1">Your cart is empty</h3>
                  <p className="text-slate-500 text-sm">Looks like you haven't added anything yet.</p>
                </div>
                <button onClick={handleClose} className="mt-4 px-6 py-2.5 bg-orange-50 text-orange-600 font-bold rounded-xl hover:bg-orange-100 transition-colors">
                  Browse Restaurants
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-5">
                  {cart.items.map((item) => (
                    <div key={item.id} className="flex justify-between items-start group">
                      <div className="flex-1 pr-4">
                        <h4 className="font-semibold text-slate-900 text-sm leading-tight">{item.name}</h4>
                        <p className="text-sm text-slate-500 font-medium mt-1">₹{item.price.toFixed(2)}</p>
                      </div>
                      
                      {/* Modern Quantity Selector Pill */}
                      <div className="flex items-center bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden shrink-0">
                        <button onClick={() => removeFromCart(item.id)} className="px-3 py-1.5 text-slate-500 hover:bg-slate-50 hover:text-orange-500 transition-colors font-medium">
                          −
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-slate-900">{item.quantity}</span>
                        <button onClick={() => addToCart(cart, item)} className="px-3 py-1.5 text-slate-500 hover:bg-slate-50 hover:text-orange-500 transition-colors font-medium">
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Bill Details */}
                <div className="bg-slate-50 p-5 rounded-2xl space-y-3 mt-8 border border-slate-100">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Bill Summary</h4>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Item Total</span>
                    <span className="text-slate-900 font-semibold">₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Delivery Fee</span>
                    <span className="text-slate-900 font-semibold">₹{deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Taxes & Charges (5%)</span>
                    <span className="text-slate-900 font-semibold">₹{taxes.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-slate-200 pt-3 mt-3 flex justify-between items-center">
                    <span className="font-bold text-slate-900">Grand Total</span>
                    <span className="text-xl font-black text-slate-900">₹{total.toFixed(2)}</span>
                  </div>
                </div>
              </>
            )
          )}

          {/* STEP 2: DETAILS */}
          {step === 'details' && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Contact Details</label>
                <div className="space-y-3">
                  <input type="text" placeholder="Full Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} 
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium placeholder:text-slate-400 shadow-sm" />
                  <input type="tel" placeholder="10-Digit Mobile Number" value={mobileNumber} maxLength="10" onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))} 
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium placeholder:text-slate-400 shadow-sm" />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 mt-6">Delivery Information</label>
                <div className="space-y-3">
                  <textarea rows="3" placeholder="Complete Delivery Address (House No, Building, Street)" value={address} onChange={(e) => setAddress(e.target.value)} 
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium placeholder:text-slate-400 shadow-sm resize-none" />
                  <input type="text" placeholder="Cooking/Delivery Instructions (Optional)" value={instructions} onChange={(e) => setInstructions(e.target.value)} 
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium placeholder:text-slate-400 shadow-sm" />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT */}
          {step === 'payment' && (
            <div className="space-y-4 animate-fade-in">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Select Payment Method</label>
              
              {/* Wallet Button */}
              <button 
                disabled={walletBalance < total}
                onClick={() => { setPaymentMethod('Wallet'); handleFinalizeOrder('Wallet'); }}
                className={`w-full text-left bg-white border-2 p-4 rounded-2xl flex items-center gap-4 transition-all ${
                  walletBalance >= total 
                    ? 'border-slate-100 hover:border-orange-500 hover:shadow-md cursor-pointer' 
                    : 'border-slate-100 opacity-60 cursor-not-allowed bg-slate-50'
                }`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl ${walletBalance >= total ? 'bg-orange-100 text-orange-500' : 'bg-slate-200 text-slate-400'}`}>💰</div>
                <div className="flex-1">
                  <h4 className={`font-bold ${walletBalance >= total ? 'text-slate-900' : 'text-slate-500'}`}>BiteNow Wallet</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Available: ₹{walletBalance.toFixed(2)}</p>
                  {walletBalance < total && <p className="text-[10px] text-red-500 font-bold mt-1">Insufficient funds</p>}
                </div>
              </button>

              {/* Online Button */}
              <button 
                onClick={async () => {
                  setIsSubmitting(true);
                  const res = await loadRazorpayScript();
                  if (!res) {
                    alert('Razorpay SDK failed to load. Are you online?');
                    setIsSubmitting(false);
                    return;
                  }

                  try {
                    const { orderId } = await createRazorpayOrder(total);
                    const options = {
                      key: "rzp_test_TQ9JLpavD7fiuK", 
                      amount: Math.round(total * 100), 
                      currency: "INR",
                      name: "BiteNow Food Delivery",
                      description: "Food Order Payment",
                      image: "https://cdn-icons-png.flaticon.com/512/732/732217.png",
                      order_id: orderId,
                      config: {
                        display: {
                          blocks: {
                            upi: { name: "Pay by Any UPI or QR", instruments: [{ method: "upi" }] },
                          },
                          sequence: ["block.upi"], 
                          preferences: { show_default_blocks: true }
                        }
                      },
                      handler: function (response) { handleFinalizeOrder('Online'); },
                      prefill: { name: customerName, contact: mobileNumber },
                      theme: { color: "#f97316" }
                    };
                    const paymentObject = new window.Razorpay(options);
                    paymentObject.open();
                    setIsSubmitting(false);
                  } catch (err) {
                    alert('Could not open payment gateway.');
                    setIsSubmitting(false);
                  }
                }}
                className="w-full text-left bg-white border-2 border-slate-100 hover:border-blue-500 hover:shadow-md p-4 rounded-2xl flex items-center gap-4 transition-all"
              >
                <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center text-xl">💳</div>
                <div className="flex-1">
                  <h4 className="font-bold text-slate-900">{isSubmitting ? 'Loading Gateway...' : 'Pay Online'}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">UPI, Cards, NetBanking</p>
                </div>
              </button>

              {/* COD Button */}
              <button 
                onClick={() => { setPaymentMethod('POD'); handleFinalizeOrder('POD'); }}
                className="w-full text-left bg-white border-2 border-slate-100 hover:border-emerald-500 hover:shadow-md p-4 rounded-2xl flex items-center gap-4 transition-all"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center text-xl">🛵</div>
                <div className="flex-1">
                  <h4 className="font-bold text-slate-900">Pay on Delivery</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Cash or Scan QR at door</p>
                </div>
              </button>
            </div>
          )}

          {/* STEP 4: SUCCESS */}
          {step === 'success' && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-5 animate-fade-in pb-10">
              <div className="relative">
                <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-xl shadow-emerald-500/30 z-10 relative">
                  <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-20"></div>
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">Order Confirmed!</h3>
                <p className="text-sm font-medium text-slate-500 px-4">
                  {paymentMethod === 'Wallet' ? "Payment deducted from Wallet. The restaurant is preparing your food." 
                   : paymentMethod === 'Online' ? "Payment received successfully. The restaurant is preparing your food." 
                   : "Order placed. Please pay the delivery partner upon arrival."}
                </p>
              </div>
              <button onClick={handleClose} className="mt-8 bg-slate-900 hover:bg-black text-white font-bold px-8 py-3.5 rounded-xl shadow-md w-full transition-colors">
                Track My Order
              </button>
            </div>
          )}
        </div>

        {/* Footer Action Buttons */}
        {step === 'cart' && cart.items.length > 0 && (
          <div className="p-6 border-t border-slate-100 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <button onClick={handleProceedToDetails} className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-500/30 transition-all active:scale-[0.98]">
              Proceed to Checkout • ₹{total.toFixed(2)}
            </button>
          </div>
        )}

        {step === 'details' && (
          <div className="p-6 border-t border-slate-100 bg-white flex gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <button onClick={() => setStep('cart')} className="px-6 py-4 bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold rounded-xl transition-colors">
              Back
            </button>
            <button onClick={handleProceedToPayment} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-500/30 transition-all active:scale-[0.98]">
              Proceed to Payment
            </button>
          </div>
        )}
      </div>
    </div>
  );
}