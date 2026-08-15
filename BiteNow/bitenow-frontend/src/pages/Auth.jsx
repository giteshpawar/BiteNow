import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../services/api';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

try {
      if (isLogin) {
        const data = await loginUser({ email: formData.email, password: formData.password });
        
        console.log("Login API Response data:", data); // Check F12 Console to see if 'id' is here!

        // Force save id, name, and role cleanly
        const userSession = {
          id: data.id || data.Id, // Handles both casing variants from C#
          name: data.name || data.Name,
          role: data.role || data.Role
        };

        localStorage.setItem('bitenow_token', data.token || data.Token);
        localStorage.setItem('bitenow_user', JSON.stringify(userSession));
        
        if (userSession.role === 'Admin') {
          navigate('/admin-dashboard');
        } else if (userSession.role === 'Restaurant') {
          navigate('/dashboard');
        } else {
          navigate('/'); 
        }
      } else {
        await registerUser(formData);
        setIsLogin(true); 
        alert('Registration successful! Please log in.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 bg-gray-50/50">
      <div className="w-full max-w-md bg-white p-8 rounded-[2rem] shadow-xl border border-gray-100">
        
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-gray-500 mt-2 font-medium">
            {isLogin ? 'Sign in to access your saved addresses and orders.' : 'Join BiteNow to get your favorite food delivered fast.'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-1">Full Name</label>
              <input 
                type="text" 
                required 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full border-2 border-gray-100 rounded-2xl p-4 text-base outline-none focus:border-orange-500 transition-colors bg-gray-50/50" 
                placeholder="John Doe" 
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">Email Address</label>
            <input 
              type="email" 
              required 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full border-2 border-gray-100 rounded-2xl p-4 text-base outline-none focus:border-orange-500 transition-colors bg-gray-50/50" 
              placeholder="you@example.com" 
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">Password</label>
            <input 
              type="password" 
              required 
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full border-2 border-gray-100 rounded-2xl p-4 text-base outline-none focus:border-orange-500 transition-colors bg-gray-50/50" 
              placeholder="••••••••" 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-orange-500 text-white font-black text-lg py-4 rounded-2xl hover:bg-orange-600 shadow-lg hover:shadow-orange-500/20 transition-all mt-4 disabled:opacity-70"
          >
            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="mt-8 text-center text-sm font-medium text-gray-500">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); }} 
            className="text-orange-600 font-bold hover:underline"
          >
            {isLogin ? 'Sign up' : 'Log in'}
          </button>
        </div>
        
      </div>
    </div>
  );
}