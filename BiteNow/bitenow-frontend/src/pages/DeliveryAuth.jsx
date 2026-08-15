import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, registerDeliveryBoy } from '../services/api';

export default function DeliveryAuth() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const data = await loginUser({ email: formData.email, password: formData.password });
        
        const userSession = {
          id: data.id || data.Id,
          name: data.name || data.Name,
          role: data.role || data.Role
        };

        if (userSession.role !== 'DeliveryBoy') {
          throw new Error('This account is not registered as a Delivery Partner.');
        }

        localStorage.setItem('bitenow_token', data.token || data.Token);
        localStorage.setItem('bitenow_user', JSON.stringify(userSession));
        
        navigate('/delivery-dashboard');
      } else {
        await registerDeliveryBoy(formData);
        setIsLogin(true);
        alert('Registration successful! Please log in with your credentials.');
        setFormData({ name: '', email: '', password: '' });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 bg-gray-50 flex items-center justify-center p-4 py-16">
      <div className="bg-white w-full max-w-md p-8 rounded-[2.5rem] shadow-xl border border-gray-100">
        
        <div className="text-center mb-8">
          <div className="bg-orange-500 text-white w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-2xl mb-3 shadow-md shadow-orange-500/30">
            🛵
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">
            {isLogin ? 'Delivery Partner Login' : 'Join as Delivery Partner'}
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            {isLogin ? 'Sign in to accept and fulfill food orders' : 'Create an account to start delivering with BiteNow'}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold mb-6 border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Full Name</label>
              <input 
                type="text" 
                required 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl p-3.5 text-sm outline-none focus:border-orange-500 transition-colors font-medium" 
                placeholder="John Doe" 
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Email Address</label>
            <input 
              type="email" 
              required 
              value={formData.email} 
              onChange={e => setFormData({...formData, email: e.target.value})}
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl p-3.5 text-sm outline-none focus:border-orange-500 transition-colors font-medium" 
              placeholder="driver@bitenow.com" 
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Password</label>
            <input 
              type="password" 
              required 
              value={formData.password} 
              onChange={e => setFormData({...formData, password: e.target.value})}
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl p-3.5 text-sm outline-none focus:border-orange-500 transition-colors font-medium" 
              placeholder="••••••••" 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black py-4 rounded-xl transition-all shadow-lg hover:shadow-orange-500/20 disabled:opacity-70 mt-4 text-sm"
          >
            {loading ? 'Please wait...' : (isLogin ? 'Sign In to Portal' : 'Register Delivery Account')}
          </button>
        </form>

        <div className="text-center mt-6 pt-6 border-t border-gray-100 space-y-3">
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(null); }} 
            className="text-xs font-bold text-gray-600 hover:text-orange-600 transition-colors block w-full"
          >
            {isLogin ? "Don't have a delivery account? Sign up" : "Already have an account? Sign in"}
          </button>
          
          <Link to="/" className="text-xs font-bold text-gray-400 hover:text-gray-600 transition-colors block">
            ← Back to Home
          </Link>
        </div>

      </div>
    </div>
  );
}