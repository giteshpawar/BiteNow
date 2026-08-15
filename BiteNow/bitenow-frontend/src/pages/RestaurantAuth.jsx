import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerRestaurant } from '../services/api';

export default function RestaurantAuth() {
  const [formData, setFormData] = useState({ ownerName: '', email: '', password: '', restaurantName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await registerRestaurant(formData);
      alert('Restaurant created successfully! Please log in to access your dashboard.');
      navigate('/auth'); // Send them to the normal login page
    } catch (err) {
      setError(err.message);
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
            Partner with us
          </h2>
          <p className="text-gray-500 mt-3 font-medium text-lg">
            Reach more customers and grow your restaurant's revenue.
          </p>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold border border-red-100 text-center">
            {error}
          </div>
        )}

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

        <div className="mt-8 text-center text-sm font-medium text-gray-500">
          Already a partner?{' '}
          <Link to="/auth" className="text-orange-600 font-bold hover:underline">
            Log in here
          </Link>
        </div>
        
      </div>
    </div>
  );
}