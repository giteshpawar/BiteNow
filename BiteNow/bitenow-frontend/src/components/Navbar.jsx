import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Navbar({ onOpenCart }) {
  const { totalItemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);

  // Check for logged-in user every time the route changes
  useEffect(() => {
    const storedUser = localStorage.getItem('bitenow_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      setUser(null);
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('bitenow_token');
    localStorage.removeItem('bitenow_user');
    setUser(null);
    navigate('/');
  };

  return (
    <nav className="bg-white/80 backdrop-blur-lg border-b border-gray-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-24 items-center">
          
          {/* Brand Logo - Now clickable to go home */}
          <Link to="/" className="flex items-center gap-3 cursor-pointer group">
            <div className="bg-orange-500 text-white p-2.5 rounded-2xl transform transition-transform group-hover:rotate-12">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-3xl font-black tracking-tighter text-gray-900">
              Bite<span className="text-orange-500">Now</span>
            </span>
          </Link>

          {/* Nav Actions */}
          <div className="flex items-center gap-8">
            
            {/* Dynamic Auth Section */}
            {user ? (
              <div className="hidden sm:flex items-center gap-4">
                <span className="font-bold text-gray-900">Hi, {user.name}</span>
                <button 
                  onClick={handleLogout}
                  className="text-gray-400 hover:text-red-500 font-bold text-sm transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link 
                to="/auth" 
                className="text-gray-500 hover:text-orange-500 font-bold text-sm transition-colors hidden sm:block"
              >
                Sign In
              </Link>
            )}

            {/* Cart Button */}
            <button 
              onClick={onOpenCart}
              className="group flex items-center gap-3 bg-white border border-gray-200 hover:border-orange-500 hover:shadow-md px-6 py-3 rounded-full font-bold text-sm transition-all duration-300 active:scale-95"
            >
              <span className="text-gray-900 group-hover:text-orange-600 transition-colors">Cart</span>
              {totalItemCount > 0 ? (
                <span className="bg-orange-500 text-white text-xs font-black px-2.5 py-1 rounded-full shadow-sm">
                  {totalItemCount}
                </span>
              ) : (
                <span className="bg-gray-100 text-gray-400 text-xs font-bold px-2.5 py-1 rounded-full">
                  0
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}