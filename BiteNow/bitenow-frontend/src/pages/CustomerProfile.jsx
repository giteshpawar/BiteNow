import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchUserProfile, updateUserProfile, submitFeedback, changeUserPassword, fetchCustomerOrders, addWalletFunds } from '../services/api';
import { useCart } from '../context/CartContext';

export default function CustomerProfile() {
  const navigate = useNavigate();
  const { clearCart } = useCart();
  
  // Navigation State
  const [activeTab, setActiveTab] = useState('wallet');
  
  // Data States
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form States
  const [formData, setFormData] = useState({ name: '', address: '', gender: '', dateOfBirth: '' });
  const [feedbackText, setFeedbackText] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  // Wallet Top-Up State
  const [topUpAmount, setTopUpAmount] = useState('');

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

  const handleTopUpWallet = async (e) => {
    e.preventDefault();
    if (!topUpAmount || isNaN(topUpAmount) || Number(topUpAmount) <= 0) return;
    
    try {
      await addWalletFunds(user.id, Number(topUpAmount));
      alert(`₹${topUpAmount} successfully added to your wallet!`);
      setTopUpAmount(''); 
      loadData(user.id);  
    } catch (err) {
      alert("Failed to add funds.");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    clearCart();
    navigate('/');
  };

  if (loading) return <div className="p-12 text-center text-gray-500 font-bold">Loading Profile...</div>;

  const totalSpent = orders.reduce((sum, order) => sum + order.totalAmount, 0);

  return (
    <div className="flex-1 bg-gray-50 p-4 sm:p-8 min-h-[80vh]">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Navigation */}
        <div className="w-full md:w-64 space-y-2 shrink-0">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 text-center mb-4">
            <div className="w-20 h-20 bg-orange-100 text-orange-600 rounded-full mx-auto flex items-center justify-center text-3xl font-black mb-3">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h3 className="font-black text-gray-900">{user.name}</h3>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>

          <button onClick={() => setActiveTab('wallet')} className={`w-full text-left px-5 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'wallet' ? 'bg-orange-500 text-white shadow-md' : 'text-gray-600 hover:bg-gray-200'}`}>💰 BiteNow Wallet</button>
          
          {/* NEW TRANSACTIONS TAB */}
          <button onClick={() => setActiveTab('transactions')} className={`w-full text-left px-5 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'transactions' ? 'bg-orange-500 text-white shadow-md' : 'text-gray-600 hover:bg-gray-200'}`}>🧾 Transactions</button>
          
          <button onClick={() => setActiveTab('profile')} className={`w-full text-left px-5 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'profile' ? 'bg-gray-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-200'}`}>👤 Edit Profile</button>
          <button onClick={() => setActiveTab('feedback')} className={`w-full text-left px-5 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'feedback' ? 'bg-gray-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-200'}`}>💬 Your Feedback</button>
          <button onClick={() => setActiveTab('security')} className={`w-full text-left px-5 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'security' ? 'bg-gray-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-200'}`}>🔒 Security</button>
          
          <button onClick={handleLogout} className="w-full text-left px-5 py-3 rounded-xl font-bold text-sm text-red-600 hover:bg-red-50 transition-all mt-4">🚪 Logout</button>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white p-6 sm:p-10 rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
          
          {/* 1. WALLET TAB (Only shows Balance & Top Up) */}
          {activeTab === 'wallet' && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-black text-gray-900 mb-6">Your Digital Wallet</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                {/* Current Balance */}
                <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-8 rounded-[2rem] shadow-lg text-white">
                  <p className="text-orange-100 font-bold uppercase tracking-widest text-xs mb-1">Available Funds</p>
                  <h1 className="text-5xl font-black tracking-tighter">₹{user.walletBalance.toFixed(2)}</h1>
                </div>
                
                {/* Total Spent (Loss) */}
                <div className="bg-gray-50 border border-gray-200 p-8 rounded-[2rem] text-gray-900">
                  <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mb-1">Total Lifetime Expenses</p>
                  <h1 className="text-5xl font-black tracking-tighter text-red-500">-₹{totalSpent.toFixed(2)}</h1>
                </div>
              </div>

              {/* Top Up Form */}
              <div className="bg-gray-50 p-6 sm:p-8 rounded-[2rem] border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                  <h4 className="font-black text-gray-900 text-lg">Add Funds</h4>
                  <p className="text-sm text-gray-500 mt-1">Top up your wallet for faster, 1-click checkouts.</p>
                </div>
                <form onSubmit={handleTopUpWallet} className="flex w-full sm:w-auto gap-2">
                  <input 
                    type="number" 
                    placeholder="Amount (₹)" 
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    className="w-full sm:w-36 bg-white border border-gray-200 rounded-xl p-3 text-sm font-bold focus:border-orange-500 outline-none shadow-sm" 
                    required
                    min="1"
                  />
                  <button type="submit" className="bg-gray-900 hover:bg-black text-white font-black px-6 py-3 rounded-xl transition-colors whitespace-nowrap shadow-md">
                    Add Money +
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* 2. NEW TRANSACTIONS TAB (Only shows History) */}
          {activeTab === 'transactions' && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-black text-gray-900 mb-6">Payment History</h2>
              
              {orders.length === 0 ? (
                <div className="text-center p-8 bg-gray-50 rounded-[2rem] border border-gray-100">
                  <span className="text-4xl mb-3 block">🧾</span>
                  <p className="font-bold text-gray-900">No transactions found.</p>
                  <p className="text-sm text-gray-500">Your order payments will appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map(order => (
                    <div key={order.id} className="flex justify-between items-center p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-lg shrink-0">
                          ↙
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">Paid for Order #{order.id}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{new Date(order.orderDate).toLocaleDateString()} • {order.restaurantName}</p>
                        </div>
                      </div>
                      <span className="font-black text-red-600 text-lg">-₹{order.totalAmount.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. EDIT PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-black text-gray-900 mb-6">Personal Details</h2>
              <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-lg">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Full Name</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:border-orange-500 outline-none" required />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Default Delivery Address</label>
                  <textarea value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:border-orange-500 outline-none resize-none" rows="3" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Date of Birth</label>
                    <input type="date" value={formData.dateOfBirth} onChange={e => setFormData({...formData, dateOfBirth: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:border-orange-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Gender</label>
                    <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:border-orange-500 outline-none">
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="bg-gray-900 hover:bg-black text-white font-bold py-3 px-8 rounded-xl mt-4">Save Changes</button>
              </form>
            </div>
          )}

          {/* 4. FEEDBACK TAB */}
          {activeTab === 'feedback' && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-black text-gray-900 mb-2">We Value Your Feedback</h2>
              <p className="text-gray-500 text-sm mb-6">Tell us how we can improve your experience.</p>
              <form onSubmit={handleFeedbackSubmit} className="max-w-lg space-y-4">
                <textarea value={feedbackText} onChange={e => setFeedbackText(e.target.value)} rows="5" className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm focus:border-orange-500 outline-none resize-none" placeholder="Write your suggestions..." required></textarea>
                <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-xl shadow-md">Submit to Admin</button>
              </form>
            </div>
          )}

          {/* 5. SECURITY TAB */}
          {activeTab === 'security' && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-black text-gray-900 mb-6">Password & Security</h2>
              <form onSubmit={handlePasswordChange} className="max-w-md space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">New Password</label>
                  <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:border-gray-900 outline-none" placeholder="Enter new password" required minLength="6" />
                </div>
                <button type="submit" className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-8 rounded-xl mt-2">Reset Password</button>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}