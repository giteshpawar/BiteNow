import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerRestaurant, enable2FA, loginUser } from '../services/api';
import { QRCodeSVG } from 'qrcode.react';

export default function RestaurantAuth() {
  const [formData, setFormData] = useState({ ownerName: '', email: '', password: '', restaurantName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Compulsory 2FA setup states
  const [pendingRegistration, setPendingRegistration] = useState(null);
  const [verifyCode, setVerifyCode] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await registerRestaurant(formData);
      
      // 1. If 2FA is required, show the QR Code screen
      if (data && data.requiresTwoFactorSetup) {
        setPendingRegistration(data);
      } 
      // 2. If NO 2FA is required, auto-login and jump straight to the dashboard!
      else {
        const loginData = await loginUser({ 
          email: formData.email, 
          password: formData.password 
        });

        const userSession = {
          id: loginData.id || loginData.Id,
          name: loginData.name || loginData.Name,
          role: loginData.role || loginData.Role
        };

        localStorage.setItem('bitenow_token', loginData.token || loginData.Token);
        localStorage.setItem('bitenow_user', JSON.stringify(userSession));
        
        navigate('/dashboard'); // Go directly to dashboard
      }
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 bg-gray-50/50">
      <div className="w-full max-w-xl bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100">
        
        <div className="text-center mb-10">
          <span className="bg-orange-50 text-orange-600 font-black px-4 py-1.5 rounded-full text-sm uppercase tracking-widest mb-4 inline-block">
            BiteNow for Business
          </span>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight mt-2">
            {pendingRegistration ? 'Secure Your Restaurant' : 'Partner with us'}
          </h2>
          <p className="text-gray-500 mt-3 font-medium text-lg">
            {pendingRegistration 
              ? 'Scan this QR code with your authenticator app to finalize your dashboard setup.' 
              : "Reach more customers and grow your restaurant's revenue."}
          </p>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold border border-red-100 text-center">
            {error}
          </div>
        )}

        {/* --- COMPULSORY 2FA SETUP SCREEN --- */}
        {pendingRegistration ? (
          <div className="space-y-6 text-center py-2">
            <div className="bg-white p-4 rounded-2xl border border-gray-200 inline-block shadow-sm">
              <QRCodeSVG value={pendingRegistration.qrCodeUri} size={180} />
            </div>

            <div className="space-y-3 text-left">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Enter 6-Digit App Code</label>
              <input 
                type="text" 
                maxLength="6"
                required 
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                className="w-full bg-gray-50 border-2 border-gray-200 rounded-2xl p-4 text-center text-2xl tracking-[0.5em] font-black focus:border-orange-500 outline-none" 
                placeholder="000000"
              />
              <button 
                type="button" 
                disabled={loading}
                onClick={async () => {
                  setLoading(true);
                  setError('');
                  try {
                    await enable2FA(pendingRegistration.userId, verifyCode);
                    
                    // Auto-login after successful setup
                    const loginData = await loginUser({ 
                      email: formData.email, 
                      password: formData.password,
                      twoFactorCode: verifyCode 
                    });

                    const userSession = {
                      id: loginData.id || loginData.Id,
                      name: loginData.name || loginData.Name,
                      role: loginData.role || loginData.Role
                    };

                    localStorage.setItem('bitenow_token', loginData.token || loginData.Token);
                    localStorage.setItem('bitenow_user', JSON.stringify(userSession));
                    navigate('/dashboard');
                  } catch (err) {
                    setError('Invalid code. Please check your app and try again.');
                  } finally {
                    setLoading(false);
                  }
                }}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black py-4 rounded-2xl shadow-md transition-all mt-2"
              >
                {loading ? 'Verifying...' : 'Complete Setup & Go to Dashboard'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">Restaurant Name</label>
              <input 
                type="text" required value={formData.restaurantName}
                onChange={(e) => setFormData({...formData, restaurantName: e.target.value})}
                className="w-full border-2 border-gray-100 rounded-2xl p-4 text-base outline-none focus:border-orange-500 transition-colors bg-white hover:bg-gray-50" 
                placeholder="e.g. Spice Garden Amravati" 
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">Owner's Full Name</label>
              <input 
                type="text" required value={formData.ownerName}
                onChange={(e) => setFormData({...formData, ownerName: e.target.value})}
                className="w-full border-2 border-gray-100 rounded-2xl p-4 text-base outline-none focus:border-orange-500 transition-colors bg-white hover:bg-gray-50" 
                placeholder="Your name" 
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Business Email</label>
                <input 
                  type="email" required value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full border-2 border-gray-100 rounded-2xl p-4 text-base outline-none focus:border-orange-500 transition-colors bg-white hover:bg-gray-50" 
                  placeholder="owner@restaurant.com" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Password</label>
                <input 
                  type="password" required value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full border-2 border-gray-100 rounded-2xl p-4 text-base outline-none focus:border-orange-500 transition-colors bg-white hover:bg-gray-50" 
                  placeholder="••••••••" 
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-gray-900 text-white font-black text-lg py-5 rounded-2xl hover:bg-black shadow-lg hover:shadow-gray-900/20 transition-all mt-6 disabled:opacity-70"
            >
              {loading ? 'Creating Account...' : 'Register Restaurant'}
            </button>
          </form>
        )}

        {!pendingRegistration && (
          <div className="mt-8 text-center text-sm font-medium text-gray-500">
            Already a partner?{' '}
            <Link to="/auth" className="text-orange-600 font-bold hover:underline">
              Log in here
            </Link>
          </div>
        )}
        
      </div>
    </div>
  );
}
