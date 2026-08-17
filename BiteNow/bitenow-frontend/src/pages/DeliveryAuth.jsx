import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerDeliveryBoy } from '../services/api';

export default function DeliveryAuth() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await registerDeliveryBoy({
        name: formData.name,
        email: formData.email,
        password: formData.password
      });

      alert('Delivery Partner account created successfully! Please sign in.');
      navigate('/auth'); // Redirects straight to your common login portal!
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 bg-slate-50 min-h-[80vh]">
      <div className="w-full max-w-md bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
        
        <div className="text-center mb-8">
          <span className="text-4xl mb-2 block">🛵</span>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Delivery Partner Portal</h2>
          <p className="text-slate-500 mt-2 font-medium text-sm">Register to start accepting deliveries and earning.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100 text-center animate-fade-in">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1">Full Name</label>
            <input 
              type="text" 
              required 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full border-2 border-slate-100 rounded-2xl p-4 text-base outline-none focus:border-orange-500 transition-colors bg-slate-50/50 font-medium" 
              placeholder="Alex Rider" 
            />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1">Email Address</label>
            <input 
              type="email" 
              required 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full border-2 border-slate-100 rounded-2xl p-4 text-base outline-none focus:border-orange-500 transition-colors bg-slate-50/50 font-medium" 
              placeholder="alex@delivery.com" 
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1">Password</label>
            <input 
              type="password" 
              required 
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full border-2 border-slate-100 rounded-2xl p-4 text-base outline-none focus:border-orange-500 transition-colors bg-slate-50/50 font-medium" 
              placeholder="••••••••" 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-orange-500 text-white font-black text-lg py-4 rounded-2xl hover:bg-orange-600 shadow-lg hover:shadow-orange-500/20 transition-all mt-4 disabled:opacity-70"
          >
            {loading ? 'Creating Account...' : 'Register as Delivery Partner'}
          </button>
        </form>

        {/* Switch to Common Login Portal */}
        <div className="mt-8 text-center text-sm font-medium text-slate-500 pt-6 border-t border-slate-100">
          Already have an account?{' '}
          <Link to="/auth" className="text-orange-600 font-bold hover:underline">
            Login here
          </Link>
        </div>
        
      </div>
    </div>
  );
}