import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Navbar({ onOpenCart }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Sync user state with localStorage and close mobile menu on page change
  useEffect(() => {
    const storedUser = localStorage.getItem('bitenow_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setIsMobileMenuOpen(false); 
  }, [location]);

  const { totalItemCount, clearCart } = useCart(); 

  const handleLogout = () => {
    localStorage.clear(); // Safely clears everything (token, user)
    setUser(null);
    clearCart(); // Empties the cart so the next user doesn't see it
    navigate('/');
  };

  const role = user?.role?.toLowerCase();

  return (
    <nav className="bg-white/95 backdrop-blur-lg border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 cursor-pointer group">
            <div className="bg-orange-500 text-white p-2 rounded-xl transform transition-transform group-hover:rotate-12 shadow-sm">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-2xl font-black tracking-tighter text-gray-900">
              Bite<span className="text-orange-500">Now</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            
            {!user && (
              <div className="flex items-center gap-6">
                <Link to="/partner" className="text-gray-500 hover:text-gray-900 font-bold text-sm transition-colors">
                  Add Restaurant
                </Link>
                <Link to="/delivery-auth" className="text-orange-600 hover:text-orange-700 font-bold text-sm transition-colors">
                  Delivery Partner
                </Link>
              </div>
            )}
            
            {role === 'admin' && (
              <Link to="/admin-dashboard" className="text-red-500 hover:text-red-600 font-bold text-sm transition-colors flex items-center gap-1.5">
                <span>🛡️</span> Admin Panel
              </Link>
            )}

            {role === 'restaurant' && (
              <>
                <Link to="/dashboard" className="text-orange-600 hover:text-orange-700 font-bold text-sm transition-colors flex items-center gap-1.5">
                  <span>📊</span> Dashboard
                </Link>
                <Link to="/restaurant-profile" className="text-gray-900 hover:text-orange-500 font-bold text-sm transition-colors flex items-center gap-1.5 border-l border-gray-200 pl-4 ml-4">
                  <span>⚙️</span> Settings
                </Link>
              </>
            )}

            {role === 'deliveryboy' && (
              <Link to="/delivery-dashboard" className="text-orange-600 hover:text-orange-700 font-bold text-sm transition-colors flex items-center gap-1.5">
                <span>🛵</span> Delivery Portal
              </Link>
            )}

            {role === 'customer' && (
              <>
                <Link to="/orders" className="text-gray-900 hover:text-orange-500 font-bold text-sm transition-colors flex items-center gap-1.5">
                  <span>🧾</span> My Orders
                </Link>
                <Link to="/profile" className="text-gray-900 hover:text-orange-500 font-bold text-sm transition-colors flex items-center gap-1.5 border-l border-gray-200 pl-4 ml-4">
                  <span>👤</span> Profile
                </Link>
              </>
            )}

            {/* Auth/Profile Section */}
            {user ? (
              <div className="flex items-center gap-4 border-l border-gray-200 pl-8">
                <div className="text-right">
                  <span className="block text-[10px] uppercase font-black text-gray-400 tracking-wider">{user.role}</span>
                  <span className="font-bold text-gray-900 text-sm">Hi, {user.name}</span>
                </div>
                <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 font-bold text-sm transition-colors bg-gray-50 hover:bg-red-50 px-3 py-1.5 rounded-xl">
                  Logout
                </button>
              </div>
            ) : (
              <div className="border-l border-gray-200 pl-8">
                <Link to="/auth" className="bg-gray-900 text-white hover:bg-orange-500 font-black px-5 py-2.5 rounded-xl text-sm transition-all shadow-sm">
                  Sign In
                </Link>
              </div>
            )}
          </div>

          {/* Cart & Mobile Menu Toggle */}
          <div className="flex items-center gap-3">
            {/* Show cart ONLY to guests or logged-in customers (hide from Admin/Restaurant/Delivery) */}
            {(!user || role === 'customer') && (
              <button 
                onClick={onOpenCart}
                className="group flex items-center gap-2 bg-gray-50 hover:bg-white border border-gray-100 hover:border-orange-500 px-4 py-2 sm:px-6 sm:py-2.5 rounded-full font-bold text-sm transition-all shadow-sm hover:shadow active:scale-95"
              >
                <span className="text-gray-900 group-hover:text-orange-600 hidden sm:block transition-colors">Cart</span>
                <span className="sm:hidden text-lg">🛒</span>
                {totalItemCount > 0 ? (
                  <span className="bg-orange-500 text-white text-xs font-black px-2 py-0.5 rounded-full shadow-sm">
                    {totalItemCount}
                  </span>
                ) : (
                  <span className="bg-gray-200 text-gray-500 text-xs font-bold px-2 py-0.5 rounded-full">0</span>
                )}
              </button>
            )}

            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-gray-500 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-2xl absolute w-full animate-slide-up origin-top">
          <div className="px-4 pt-4 pb-6 space-y-2 flex flex-col">
            
            {user && (
              <div className="py-3 px-4 bg-gray-50 rounded-2xl mb-2 flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">{user.role} Account</p>
                  <p className="font-black text-gray-900 text-base">{user.name}</p>
                </div>
                <button onClick={handleLogout} className="text-red-500 text-xs font-bold bg-white px-3 py-1.5 rounded-xl border border-gray-200">
                  Logout
                </button>
              </div>
            )}

            {!user ? (
              <>
                <Link to="/auth" className="block px-4 py-3 text-white bg-gray-900 font-bold rounded-xl text-center shadow-sm">Sign In / Register</Link>
                <Link to="/partner" className="block px-4 py-3 text-gray-700 font-bold hover:bg-gray-50 rounded-xl">Add Restaurant Partner</Link>
                <Link to="/delivery-auth" className="block px-4 py-3 text-orange-600 font-bold hover:bg-orange-50 rounded-xl">Delivery Partner Portal</Link>
                <div className="border-t border-gray-100 my-2"></div>
                <Link to="/about" className="block px-4 py-3 text-gray-500 font-bold hover:bg-gray-50 rounded-xl text-sm">About Us</Link>
                <Link to="/contact" className="block px-4 py-3 text-gray-500 font-bold hover:bg-gray-50 rounded-xl text-sm">Contact Support</Link>
              </>
            ) : (
              <>
                {role === 'admin' && <Link to="/admin-dashboard" className="block px-4 py-3 text-red-600 font-bold bg-red-50 rounded-xl">🛡️ Admin Panel</Link>}
                {role === 'restaurant' && (
                  <>
                    <Link to="/dashboard" className="block px-4 py-3 text-orange-600 font-bold bg-orange-50 rounded-xl mb-2">📊 Dashboard</Link>
                    <Link to="/restaurant-profile" className="block px-4 py-3 text-gray-700 font-bold bg-gray-50 rounded-xl">⚙️ Settings</Link>
                  </>
                )}
                {role === 'deliveryboy' && <Link to="/delivery-dashboard" className="block px-4 py-3 text-orange-600 font-bold bg-orange-50 rounded-xl">🛵 Delivery Portal</Link>}
                {role === 'customer' && (
                  <>
                    <Link to="/orders" className="block px-4 py-3 text-gray-900 font-bold hover:bg-gray-50 rounded-xl mb-2">🧾 My Orders & Live Tracker</Link>
                    <Link to="/profile" className="block px-4 py-3 text-gray-900 font-bold hover:bg-gray-50 rounded-xl">👤 Wallet & Profile</Link>
                  </>
                )}
                <div className="border-t border-gray-100 my-2"></div>
                <Link to="/about" className="block px-4 py-3 text-gray-500 font-bold hover:bg-gray-50 rounded-xl text-sm">About BiteNow</Link>
                <Link to="/contact" className="block px-4 py-3 text-gray-500 font-bold hover:bg-gray-50 rounded-xl text-sm">Help & Support</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}