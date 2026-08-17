import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchUserProfile, updateUserProfile, submitFeedback, changeUserPassword, fetchCustomerOrders, addWalletFunds, createRazorpayOrder, setup2FA, enable2FA, disable2FA } from '../services/api';
import { useCart } from '../context/CartContext';
import { QRCodeSVG } from 'qrcode.react';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function CustomerProfile() {
  const navigate = useNavigate();
  const { clearCart } = useCart();
  
  const [activeTab, setActiveTab] = useState('wallet');
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({ name: '', address: '', gender: '', dateOfBirth: '' });
  const [feedbackText, setFeedbackText] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [topUpAmount, setTopUpAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [qrCodeUri, setQrCodeUri] = useState('');
  const [totpCode, setTotpCode] = useState('');

  useEffect(() => {
    const session = localStorage.getItem('bitenow_user');
    if (!session) { navigate('/auth'); return; }
    const parsedUser = JSON.parse(session);
    loadData(parsedUser.id);
  }, [navigate]);

  const loadData = async (id) => {
    try {
      const [profileData, ordersData] = await Promise.all([
        fetchUserProfile(id),
        fetchCustomerOrders(id)
      ]);
      setUser(profileData);
      setOrders(ordersData);
      setFormData({
        name: profileData.name || '',
        address: profileData.address || '',
        gender: profileData.gender || '',
        dateOfBirth: profileData.dateOfBirth ? profileData.dateOfBirth.split('T')[0] : ''
      });
    } catch (err) {
      console.error("Error loading profile");
    } finally {
      setLoading(false);
    }
  };

  const handleTopUpWallet = async (e) => {
    e.preventDefault();
    const amount = Number(topUpAmount);
    if (!amount || amount <= 0) return;

    setIsProcessing(true);

    try {
      const res = await loadRazorpayScript();
      if (!res) {
        alert('Razorpay SDK failed to load. Are you online?');
        setIsProcessing(false);
        return;
      }

      const { orderId } = await createRazorpayOrder(amount);

      const options = {
        key: "Razorpay__KeyId", // Your actual key
        amount: Math.round(amount * 100), 
        currency: "INR",
        name: "BiteNow Wallet",
        description: "Add Funds to Wallet",
        image: "https://cdn-icons-png.flaticon.com/512/732/732217.png",
        order_id: orderId,
        handler: async function (response) {
          try {
            await addWalletFunds(user.id, amount);
            alert(`₹${amount} successfully added to your BiteNow Wallet!`);
            setTopUpAmount(''); 
            loadData(user.id); 
          } catch (err) {
            alert("Payment succeeded, but failed to update wallet. Please contact support.");
          }
        },
        prefill: { name: user.name, email: user.email },
        theme: { color: "#f97316" }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        alert("Payment failed or cancelled.");
      });
      paymentObject.open();

    } catch (err) {
      alert("Could not initialize payment gateway.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, dateOfBirth: formData.dateOfBirth ? formData.dateOfBirth : null };
      await updateUserProfile(user.id, payload);
      alert('Profile updated successfully!');
      loadData(user.id);
    } catch (err) { alert('Failed to update profile.'); }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    try {
      await submitFeedback(user.id, { customerName: user.name, message: feedbackText });
      alert('Feedback sent to Admin successfully!');
      setFeedbackText('');
    } catch (err) { alert('Failed to send feedback.'); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await changeUserPassword(user.id, newPassword);
      alert('Password updated successfully!');
      setNewPassword('');
    } catch (err) { alert('Failed to update password.'); }
  };

  const handleLogout = () => {
    localStorage.clear();
    clearCart();
    navigate('/');
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 font-sans">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-orange-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Loading Profile...</p>
      </div>
    </div>
  );

  const totalSpent = orders.reduce((sum, order) => sum + order.totalAmount, 0);

  // Sidebar Navigation Config with SVGs
  const navTabs = [
    { id: 'wallet', label: 'Digital Wallet', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /> },
    { id: 'transactions', label: 'Transactions', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /> },
    { id: 'profile', label: 'Edit Profile', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /> },
    { id: 'feedback', label: 'Send Feedback', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /> },
    { id: 'security', label: 'Security & 2FA', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /> },
  ];

  return (
    <div className="flex-1 bg-slate-50 min-h-screen pb-12 font-sans">
      
      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex justify-between items-center">
          <div>
          
            <p className="text-sm font-medium text-slate-500 mt-1">Manage your account, orders, and wallet.</p>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 flex flex-col md:flex-row gap-8">
        
        {/* SIDEBAR NAVIGATION */}
        <div className="w-full md:w-72 shrink-0 flex flex-col gap-3">
          
          {/* User Badge */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 text-center relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-orange-500"></div>
            <div className="w-20 h-20 bg-orange-50 text-orange-600 rounded-full mx-auto flex items-center justify-center text-3xl font-black mb-3 border border-orange-100 shadow-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h3 className="font-bold text-slate-900 text-lg tracking-tight">{user.name}</h3>
            <p className="text-sm text-slate-500 font-medium">{user.email}</p>
          </div>

          {/* Navigation Links */}
          <nav className="bg-white rounded-2xl shadow-sm border border-slate-200 p-2 overflow-hidden flex flex-col gap-1">
            {navTabs.map((tab) => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)} 
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                  activeTab === tab.id 
                    ? 'bg-slate-900 text-white shadow-md' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <svg className={`w-5 h-5 ${activeTab === tab.id ? 'text-orange-500' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {tab.icon}
                </svg>
                {tab.label}
              </button>
            ))}
          </nav>

          <button 
            onClick={handleLogout} 
            className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-bold text-sm text-slate-600 bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>

        {/* CONTENT AREA */}
        <div className="flex-1 min-h-[500px]">
          
          {/* TAB 1: WALLET */}
          {activeTab === 'wallet' && (
            <div className="animate-fade-in space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Premium Wallet Card */}
                <div className="bg-slate-900 p-8 rounded-3xl shadow-xl text-white relative overflow-hidden group">
                  <div className="absolute -right-10 -top-10 w-40 h-40 bg-orange-500 rounded-full blur-[80px] opacity-30 group-hover:opacity-50 transition-opacity"></div>
                  <div className="relative z-10">
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-2">Wallet Balance</p>
                    <h1 className="text-5xl font-black tracking-tighter">₹{user.walletBalance.toFixed(2)}</h1>
                    <div className="mt-8 flex items-center justify-between opacity-80">
                      <span className="font-mono text-sm tracking-widest">BiteNow Pay</span>
                      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                  </div>
                </div>
                
                {/* Analytics Card */}
                <div className="bg-white border border-slate-200 p-8 rounded-3xl text-slate-900 flex flex-col justify-center shadow-sm">
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mb-2">Lifetime Spent</p>
                  <h1 className="text-4xl font-black tracking-tighter text-slate-800">₹{totalSpent.toFixed(2)}</h1>
                  <p className="text-sm font-medium text-slate-500 mt-4 pt-4 border-t border-slate-100 flex items-center gap-2">
                    <svg className="w-4 h-4 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                    Across {orders.length} total orders
                  </p>
                </div>
              </div>

              {/* Top Up Section */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                  <h4 className="font-bold text-slate-900 text-lg">Add Funds</h4>
                  <p className="text-sm font-medium text-slate-500 mt-1">Top up your wallet for faster, 1-click checkouts without OTPs.</p>
                </div>
                <form onSubmit={handleTopUpWallet} className="flex w-full sm:w-auto gap-3">
                  <div className="relative w-full sm:w-40">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                    <input 
                      type="number" 
                      placeholder="0.00" 
                      value={topUpAmount}
                      onChange={(e) => setTopUpAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-8 pr-4 text-sm font-bold text-slate-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all shadow-sm" 
                      required
                      min="1"
                    />
                  </div>
                  <button type="submit" disabled={isProcessing} className="bg-slate-900 hover:bg-black disabled:bg-slate-400 text-white font-bold px-6 py-3.5 rounded-xl transition-all active:scale-[0.98] shadow-md whitespace-nowrap">
                    {isProcessing ? 'Processing...' : 'Add Money'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 2: TRANSACTIONS (ROW LAYOUT) */}
          {activeTab === 'transactions' && (
            <div className="animate-fade-in space-y-4">
              <h2 className="text-xl font-bold text-slate-900 mb-2">Payment History</h2>
              
              {orders.length === 0 ? (
                <div className="text-center p-12 bg-white rounded-3xl border border-slate-200 border-dashed">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  </div>
                  <p className="font-bold text-slate-900 text-lg">No transactions yet</p>
                  <p className="text-slate-500 mt-1">Your past orders and payments will appear here.</p>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
                  {orders.map(order => (
                    <div key={order.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-5 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center shrink-0 border border-slate-200">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">Order #{order.id} • <span className="font-medium text-slate-600">{order.restaurantName}</span></p>
                          <p className="text-xs text-slate-400 mt-1">{new Date(order.orderDate).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="text-left sm:text-right w-full sm:w-auto">
                        <span className="font-black text-slate-900 text-lg">-₹{order.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PROFILE */}
          {activeTab === 'profile' && (
            <div className="animate-fade-in bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-6 tracking-tight">Personal Details</h2>
              <form onSubmit={handleUpdateProfile} className="space-y-5 max-w-xl">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all shadow-sm" required />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Default Delivery Address</label>
                  <textarea value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none resize-none transition-all shadow-sm" rows="3" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Date of Birth</label>
                    <input type="date" value={formData.dateOfBirth} onChange={e => setFormData({...formData, dateOfBirth: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all shadow-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Gender</label>
                    <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all shadow-sm appearance-none">
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-8 rounded-xl shadow-md transition-all active:scale-[0.98] mt-4">
                  Save Changes
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: FEEDBACK */}
          {activeTab === 'feedback' && (
            <div className="animate-fade-in bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-2 tracking-tight">Help Us Improve</h2>
              <p className="text-slate-500 font-medium text-sm mb-6">Have an idea or found a bug? Let our admin team know.</p>
              <form onSubmit={handleFeedbackSubmit} className="max-w-xl space-y-4">
                <textarea 
                  value={feedbackText} 
                  onChange={e => setFeedbackText(e.target.value)} 
                  rows="6" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none resize-none transition-all shadow-sm" 
                  placeholder="Describe your suggestion or issue in detail..." 
                  required
                ></textarea>
                <button type="submit" className="bg-slate-900 hover:bg-black text-white font-bold py-3.5 px-8 rounded-xl shadow-md transition-all active:scale-[0.98]">
                  Submit Feedback
                </button>
              </form>
            </div>
          )}

          {/* TAB 5: SECURITY */}
          {activeTab === 'security' && (
            <div className="animate-fade-in space-y-8 max-w-2xl">
              
              {/* Change Password */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-6 tracking-tight">Change Password</h2>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">New Password</label>
                    <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full max-w-md bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none shadow-sm transition-all" placeholder="Enter at least 6 characters" required minLength="6" />
                  </div>
                  <button type="submit" className="bg-slate-900 hover:bg-black text-white font-bold py-3 px-6 rounded-xl shadow-md transition-all active:scale-[0.98]">
                    Update Password
                  </button>
                </form>
              </div>

              {/* 2FA Setup */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-2 tracking-tight">Two-Factor Authentication (2FA)</h2>
                <p className="text-sm font-medium text-slate-500 mb-6">Add an extra layer of security to your account using an authenticator app.</p>
                
                {user.isTwoFactorEnabled ? (
                  <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shrink-0 border border-emerald-200">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                      </div>
                      <div>
                        <h4 className="font-bold text-emerald-900">2FA is Currently Enabled</h4>
                        <p className="text-sm font-medium text-emerald-700 mt-0.5">Your account is highly secure.</p>
                      </div>
                    </div>
                    <button 
                      onClick={async () => {
                        await disable2FA(user.id);
                        alert("2FA Disabled.");
                        loadData(user.id);
                      }} 
                      className="text-sm font-bold text-red-600 bg-white border border-red-200 px-5 py-2.5 rounded-xl hover:bg-red-50 hover:border-red-300 transition-colors shadow-sm"
                    >
                      Disable 2FA
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {!qrCodeUri ? (
                      <button 
                        onClick={async () => {
                          const data = await setup2FA(user.id);
                          setQrCodeUri(data.qrCodeUri);
                        }} 
                        className="bg-white border border-slate-200 hover:border-orange-500 text-slate-700 hover:text-orange-600 font-bold py-4 px-6 rounded-2xl flex items-center gap-3 transition-all shadow-sm"
                      >
                        <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>
                        Set up Two-Factor Authentication
                      </button>
                    ) : (
                      <div className="bg-slate-50 border border-slate-200 p-8 rounded-3xl space-y-8 shadow-inner">
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                          <div className="shrink-0 text-center sm:text-left">
                            <span className="inline-block bg-orange-100 text-orange-600 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3 border border-orange-200">Step 1</span>
                            <h4 className="font-bold text-slate-900">Scan this QR code</h4>
                            <p className="text-sm text-slate-500 mt-1 max-w-[200px] mx-auto sm:mx-0">Open your Authenticator App and scan the image.</p>
                          </div>
                          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                            <QRCodeSVG value={qrCodeUri} size={150} />
                          </div>
                        </div>
                        
                        <div className="border-t border-slate-200 pt-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
                          <div className="shrink-0 text-center sm:text-left sm:w-[200px]">
                            <span className="inline-block bg-orange-100 text-orange-600 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3 border border-orange-200">Step 2</span>
                            <h4 className="font-bold text-slate-900">Verify the code</h4>
                            <p className="text-sm text-slate-500 mt-1">Enter the 6-digit PIN generated by your app.</p>
                          </div>
                          <div className="flex-1 flex gap-3 w-full max-w-xs">
                            <input 
                              type="text" 
                              maxLength="6"
                              placeholder="000000"
                              value={totpCode}
                              onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                              className="w-full bg-white border border-slate-200 rounded-xl p-3 text-center text-xl tracking-[0.5em] font-black outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 shadow-sm transition-all"
                            />
                            <button 
                              onClick={async () => {
                                try {
                                  await enable2FA(user.id, totpCode);
                                  alert("2FA successfully enabled!");
                                  setQrCodeUri('');
                                  setTotpCode('');
                                  loadData(user.id);
                                } catch (err) { alert("Invalid Code. Try again."); }
                              }}
                              disabled={totpCode.length !== 6}
                              className="bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold px-6 rounded-xl shadow-md transition-all active:scale-[0.98]"
                            >
                              Verify
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}