import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser, resetPasswordWith2FA } from '../services/api';

export default function Auth() {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [isForgot, setIsForgot] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Login 2FA States
  const [show2FA, setShow2FA] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');

  // Forgot Password 2FA States
  const [forgotCode, setForgotCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isForgot) {
        await resetPasswordWith2FA({
          email: formData.email,
          twoFactorCode: forgotCode,
          newPassword: newPassword
        });
        alert('Password updated successfully! Please sign in with your new password.');
        setIsForgot(false);
        setFormData({ ...formData, password: '' });
        setForgotCode('');
        setNewPassword('');
      } else if (isLogin) {
        const data = await loginUser({ 
          email: formData.email, 
          password: formData.password,
          twoFactorCode: twoFactorCode 
        });
        
        if (data.requires2FA) {
          setShow2FA(true);
          setLoading(false);
          return;
        }

        const userSession = {
          id: data.id || data.Id,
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
        await registerUser({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: 'Customer'
        });
        
        alert("Account registered successfully! Please sign in.");
        setIsLogin(true);
        setFormData({ ...formData, password: '' });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 bg-gray-50/50 min-h-[80vh]">
      <div className="w-full max-w-md bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
        
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">
            {isForgot ? 'Reset Password' : show2FA ? 'Two-Step Verification' : isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-gray-500 mt-2 font-medium text-sm">
            {isForgot 
              ? 'Enter your email and authenticator code to set a new password.' 
              : show2FA 
              ? 'Secure your session with your authenticator code.' 
              : isLogin 
              ? 'Sign in to access your saved addresses and orders.' 
              : 'Join BiteNow to get your favorite food delivered fast.'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100 text-center animate-fade-in">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* --- FORGOT PASSWORD UI --- */}
          {isForgot ? (
            <div className="space-y-4 animate-fade-in">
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
                <label className="block text-sm font-bold text-gray-900 mb-1">6-Digit Authenticator Code</label>
                <input 
                  type="text" 
                  maxLength="6"
                  required 
                  value={forgotCode}
                  onChange={(e) => setForgotCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full border-2 border-gray-200 rounded-2xl p-4 text-center text-2xl tracking-[0.5em] font-black focus:border-orange-500 outline-none transition-colors bg-gray-50" 
                  placeholder="000000"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-1">New Password</label>
                <input 
                  type="password" 
                  required 
                  minLength="6"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border-2 border-gray-100 rounded-2xl p-4 text-base outline-none focus:border-orange-500 transition-colors bg-gray-50/50" 
                  placeholder="••••••••" 
                />
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-orange-500 text-white font-black text-lg py-4 rounded-2xl hover:bg-orange-600 shadow-lg transition-all disabled:opacity-70 mt-2"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>

              <button 
                type="button" 
                onClick={() => { setIsForgot(false); setError(''); }} 
                className="w-full text-sm font-bold text-gray-500 hover:text-gray-900 mt-2"
              >
                Cancel & Return to Login
              </button>
            </div>
          ) : show2FA ? (
            
            /* --- 2FA LOGIN INPUT UI --- */
            <div className="space-y-4 animate-fade-in">
              <div className="text-center mb-6">
                <span className="text-5xl">🛡️</span>
              </div>
              <div>
                <input 
                  type="text" 
                  maxLength="6"
                  required 
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full border-2 border-gray-200 rounded-2xl p-4 text-center text-3xl tracking-[0.5em] font-black focus:border-orange-500 outline-none transition-colors bg-gray-50" 
                  placeholder="000000"
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-orange-500 text-white font-black text-lg py-4 rounded-2xl hover:bg-orange-600 shadow-lg hover:shadow-orange-500/20 transition-all disabled:opacity-70"
              >
                {loading ? 'Verifying...' : 'Verify & Login'}
              </button>
              
              <button 
                type="button" 
                onClick={() => {
                  setShow2FA(false);
                  setTwoFactorCode('');
                  setError('');
                }} 
                className="w-full text-sm font-bold text-gray-500 hover:text-gray-900 mt-4"
              >
                Cancel & Go Back
              </button>
            </div>
          ) : (
            
            /* --- STANDARD LOGIN / REGISTER UI --- */
            <div className="space-y-4 animate-fade-in">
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
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-bold text-gray-900">Password</label>
                  {isLogin && (
                    <button 
                      type="button" 
                      onClick={() => { setIsForgot(true); setError(''); }} 
                      className="text-xs font-bold text-orange-600 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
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
            </div>
          )}
        </form>

        {!show2FA && !isForgot && (
          <div className="mt-8 text-center text-sm font-medium text-gray-500">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button 
              onClick={() => { setIsLogin(!isLogin); setError(''); }} 
              className="text-orange-600 font-bold hover:underline"
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </div>
        )}
        
      </div>
    </div>
  );
}