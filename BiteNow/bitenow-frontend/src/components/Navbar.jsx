import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const navStyle =
  'px-3 py-2 rounded-lg text-sm font-semibold transition-all';

export default function Navbar({ onOpenCart }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { totalItemCount, clearCart } = useCart();

  const [user, setUser] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [profile, setProfile] = useState(false);

  useEffect(() => {
    const data = localStorage.getItem('bitenow_user');

    try {
      setUser(data ? JSON.parse(data) : null);
    } catch {
      setUser(null);
    }

    setMobile(false);
    setProfile(false);
  }, [location]);

  const role = user?.role?.toLowerCase();

  const logout = () => {
    localStorage.removeItem('bitenow_token');
    localStorage.removeItem('bitenow_user');
    clearCart();
    setUser(null);
    navigate('/');
  };

  const active = path =>
    location.pathname === path
      ? 'text-orange-600 bg-orange-50'
      : 'text-gray-600 hover:text-orange-600 hover:bg-orange-50';

  const links = {
    admin: [
      { to: '/admin-dashboard', label: 'Admin Panel' }
    ],
    restaurant: [
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/restaurant-profile', label: 'Settings' }
    ],
    deliveryboy: [
      { to: '/delivery-dashboard', label: 'Delivery Portal' }
    ],
    customer: [
      { to: '/orders', label: 'My Orders' },
      { to: '/profile', label: 'Profile' }
    ]
  };

  const roleLinks = links[role] || [];

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="h-[72px] flex items-center justify-between">

          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>

            <span className="text-2xl font-black tracking-tight text-gray-900">
              Bite<span className="text-orange-500">Now</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">

            {!user && (
              <>
                <NavLink to="/partner" active={active}>
                  Add Restaurant
                </NavLink>

                {/* Example Navbar Link */}
<Link to="/delivery-auth" className="...">
  Delivery Partner
</Link>
              </>
            )}

            {roleLinks.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                active={active}
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">

            {(!user || role === 'customer') && (
              <button
                onClick={onOpenCart}
                className="relative w-11 h-11 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-700 hover:text-orange-600 hover:bg-orange-50 transition"
                aria-label="Open cart"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 4h13m-9 4a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z"
                  />
                </svg>

                {totalItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                    {totalItemCount}
                  </span>
                )}
              </button>
            )}

            {user ? (
              <div className="relative hidden sm:block">

                <button
                  onClick={() => setProfile(!profile)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-gray-50 transition"
                >
                  <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>

                  <div className="text-left">
                    <p className="text-sm font-bold text-gray-900 max-w-[100px] truncate">
                      {user.name}
                    </p>
                    <p className="text-[10px] text-gray-400 uppercase font-semibold">
                      {user.role}
                    </p>
                  </div>

                  <span className="text-gray-400 text-xs">
                    {profile ? '▲' : '▼'}
                  </span>
                </button>

                {profile && (
                  <div className="absolute right-0 mt-2 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl p-2">

                    {role === 'customer' && (
                      <DropLink to="/profile">
                        My Profile
                      </DropLink>
                    )}

                    <DropLink to={roleLinks[0]?.to || '/'}>
                      Dashboard
                    </DropLink>

                    <button
                      onClick={logout}
                      className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="hidden sm:block bg-gray-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-orange-500 transition"
              >
                Sign In
              </Link>
            )}

            <button
              onClick={() => setMobile(!mobile)}
              className="md:hidden w-11 h-11 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-700"
            >
              {mobile ? (
                <span className="text-xl">×</span>
              ) : (
                <span className="text-xl">☰</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {mobile && (
        <div className="md:hidden border-t border-gray-100 bg-white shadow-xl">
          <div className="p-4 space-y-2">

            {user && (
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl mb-3">
                <div>
                  <p className="font-bold text-gray-900">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-400 uppercase">
                    {user.role}
                  </p>
                </div>

                <button
                  onClick={logout}
                  className="text-sm font-bold text-red-500"
                >
                  Logout
                </button>
              </div>
            )}

            {!user ? (
              <>
                <MobileLink to="/auth">
                  Sign In / Register
                </MobileLink>

                <MobileLink to="/partner">
                  Add Restaurant
                </MobileLink>

                <MobileLink to="/delivery-auth">
                  Delivery Partner
                </MobileLink>
              </>
            ) : (
              roleLinks.map(item => (
                <MobileLink
                  key={item.to}
                  to={item.to}
                >
                  {item.label}
                </MobileLink>
              ))
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

function NavLink({ to, active, children }) {
  return (
    <Link
      to={to}
      className={`${navStyle} ${active(to)}`}
    >
      {children}
    </Link>
  );
}

function DropLink({ to, children }) {
  return (
    <Link
      to={to}
      className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-orange-600"
    >
      {children}
    </Link>
  );
}

function MobileLink({ to, children }) {
  return (
    <Link
      to={to}
      className="block px-4 py-3 rounded-xl text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-orange-600"
    >
      {children}
    </Link>
  );
}