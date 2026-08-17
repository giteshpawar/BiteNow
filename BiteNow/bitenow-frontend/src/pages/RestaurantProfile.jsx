import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { 
  fetchMyRestaurant, 
  updateRestaurantDetails, 
  changeUserPassword, 
  setup2FA, 
  enable2FA, 
  disable2FA, 
  fetchUserProfile 
} from '../services/api';

export default function RestaurantProfile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('details');
  const [user, setUser] = useState(null);
  const [fullUser, setFullUser] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form States
  const [formData, setFormData] = useState({ name: '', cuisine: '', address: '', imageUrl: '' });
  const [newPassword, setNewPassword] = useState('');

  // 2FA States
  const [qrCodeUri, setQrCodeUri] = useState('');
  const [totpCode, setTotpCode] = useState('');

  useEffect(() => {
    const session = localStorage.getItem('bitenow_user');
    if (!session) { navigate('/auth'); return; }
    
    const parsedUser = JSON.parse(session);
    if (parsedUser.role !== 'Restaurant') { navigate('/'); return; }
    
    setUser(parsedUser);
    loadRestaurantData(parsedUser.id);
  }, [navigate]);

  const loadRestaurantData = async (ownerId) => {
    try {
      const [restData, userData] = await Promise.all([
        fetchMyRestaurant(ownerId),
        fetchUserProfile(ownerId)
      ]);
      
      setRestaurant(restData);
      setFullUser(userData);
      
      setFormData({
        name: restData.name || '',
        cuisine: restData.cuisine || '',
        address: restData.address || '',
        imageUrl: restData.imageUrl || ''
      });
    } catch (err) {
      console.error("Failed to load restaurant profile", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDetails = async (e) => {
    e.preventDefault();
    try {
      await updateRestaurantDetails(restaurant.id, formData);
      alert('Restaurant details updated successfully!');
      loadRestaurantData(user.id);
    } catch (err) {
      alert('Failed to update details.');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) return alert("Password must be at least 6 characters.");
    try {
      await changeUserPassword(user.id, newPassword);
      alert('Owner password updated successfully!');
      setNewPassword('');
    } catch (err) { 
      alert('Failed to update password.'); 
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 font-sans">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-orange-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Loading Settings...</p>
      </div>
    </div>
  );

  const navTabs = [
    { 
      id: 'details', 
      label: 'Restaurant Details', 
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /> 
    },
    { 
      id: 'security', 
      label: 'Owner Security', 
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /> 
    },
  ];

  return (
    <div className="flex-1 bg-slate-50 min-h-screen pb-12 font-sans">
      
      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Settings & Profile</h1>
            <p className="text-sm font-medium text-slate-500 mt-1">Manage your restaurant details and owner account security.</p>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 flex flex-col md:flex-row gap-8">
        
        {/* SIDEBAR NAVIGATION */}
        <div className="w-full md:w-72 shrink-0 flex flex-col gap-3">
          
          {/* Restaurant Badge */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 text-center relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-orange-500"></div>
            <div className="w-20 h-20 bg-orange-50 rounded-xl mx-auto flex items-center justify-center text-3xl font-black mb-3 border border-orange-100 shadow-sm overflow-hidden">
              {formData.imageUrl ? (
                <img src={formData.imageUrl} alt="Restaurant" className="w-full h-full object-cover" />
              ) : (
                <svg className="w-8 h-8 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              )}
            </div>
            <h3 className="font-bold text-slate-900 text-lg tracking-tight leading-tight">{restaurant?.name || 'Your Restaurant'}</h3>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mt-1.5">Partner Account</p>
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
          
          {/* TAB 1: DETAILS */}
          {activeTab === 'details' && (
            <div className="animate-fade-in bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-2 tracking-tight">Edit Restaurant Profile</h2>
              <p className="text-slate-500 font-medium text-sm mb-6">This information is displayed publicly to customers on the BiteNow app.</p>
              
              <form onSubmit={handleUpdateDetails} className="space-y-5 max-w-xl">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Restaurant Name</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all shadow-sm" required />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cuisine Tags</label>
                  <input type="text" value={formData.cuisine} onChange={e => setFormData({...formData, cuisine: e.target.value})} placeholder="e.g., Indian, Chinese, Fast Food" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all shadow-sm" required />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Restaurant Location / Address</label>
                  <textarea value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none resize-none transition-all shadow-sm" rows="3" required />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cover Image URL</label>
                  <input type="url" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all shadow-sm" placeholder="https://example.com/image.jpg" />
                  {formData.imageUrl && (
                    <div className="mt-4 h-40 rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative">
                      <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute top-2 right-2 bg-slate-900/70 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded">Preview</div>
                    </div>
                  )}
                </div>

                <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-8 rounded-xl shadow-md transition-all active:scale-[0.98] mt-4">
                  Save Changes
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: SECURITY */}
          {activeTab === 'security' && (
            <div className="animate-fade-in space-y-8 max-w-2xl">
              
              {/* Password Section */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-2 tracking-tight">Owner Account Security</h2>
                <p className="text-slate-500 font-medium text-sm mb-6">Update the password used to log in to your restaurant dashboard.</p>
                
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">New Password</label>
                    <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full max-w-md bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none shadow-sm transition-all" placeholder="Enter at least 6 characters" required minLength="6" />
                  </div>
                  <button type="submit" className="bg-slate-900 hover:bg-black text-white font-bold py-3 px-6 rounded-xl shadow-md transition-all active:scale-[0.98]">
                    Update Password
                  </button>
                </form>
              </div>

              {/* 2FA Section */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-2 tracking-tight">Two-Factor Authentication (2FA)</h2>
                <p className="text-sm font-medium text-slate-500 mb-6">Secure your restaurant dashboard with a TOTP app like Google Authenticator or Authy.</p>
                
                {fullUser?.isTwoFactorEnabled ? (
                  <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shrink-0 border border-emerald-200">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                      </div>
                      <div>
                        <h4 className="font-bold text-emerald-900">2FA is Currently Enabled</h4>
                        <p className="text-sm font-medium text-emerald-700 mt-0.5">Your owner account is highly secure.</p>
                      </div>
                    </div>
                    <button 
                      onClick={async () => {
                        await disable2FA(user.id);
                        alert("2FA Disabled.");
                        loadRestaurantData(user.id);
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
                                  loadRestaurantData(user.id);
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