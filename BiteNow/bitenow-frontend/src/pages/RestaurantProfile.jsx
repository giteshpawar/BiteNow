import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchMyRestaurant, updateRestaurantDetails, changeUserPassword } from '../services/api';

export default function RestaurantProfile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('details');
  const [user, setUser] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form States
  const [formData, setFormData] = useState({ name: '', cuisine: '', address: '', imageUrl: '' });
  const [newPassword, setNewPassword] = useState('');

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
      const restData = await fetchMyRestaurant(ownerId);
      setRestaurant(restData);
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

  if (loading) return <div className="p-12 text-center text-gray-500 font-bold">Loading Settings...</div>;

  return (
    <div className="flex-1 bg-gray-50 p-4 sm:p-8 min-h-[80vh]">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Navigation */}
        <div className="w-full md:w-64 space-y-2">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 text-center mb-4">
            <div className="w-20 h-20 bg-orange-100 rounded-full mx-auto flex items-center justify-center text-3xl font-black mb-3 overflow-hidden">
              {formData.imageUrl ? (
                <img src={formData.imageUrl} alt="Restaurant" className="w-full h-full object-cover" />
              ) : (
                <span className="text-orange-600">🏪</span>
              )}
            </div>
            <h3 className="font-black text-gray-900 leading-tight">{restaurant?.name || 'Your Restaurant'}</h3>
            <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mt-1">Partner Account</p>
          </div>

          <button onClick={() => setActiveTab('details')} className={`w-full text-left px-5 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'details' ? 'bg-orange-500 text-white shadow-md' : 'text-gray-600 hover:bg-gray-200'}`}>🏪 Restaurant Details</button>
          <button onClick={() => setActiveTab('security')} className={`w-full text-left px-5 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'security' ? 'bg-gray-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-200'}`}>🔒 Owner Security</button>
          <button onClick={handleLogout} className="w-full text-left px-5 py-3 rounded-xl font-bold text-sm text-red-600 hover:bg-red-50 transition-all mt-4">🚪 Logout</button>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white p-6 sm:p-10 rounded-[2.5rem] shadow-sm border border-gray-100">
          
          {/* Details Tab */}
          {activeTab === 'details' && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-black text-gray-900 mb-2">Edit Restaurant Profile</h2>
              <p className="text-gray-500 text-sm mb-6">This information is displayed publicly to customers on the BiteNow app.</p>
              
              <form onSubmit={handleUpdateDetails} className="space-y-4 max-w-lg">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Restaurant Name</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:border-orange-500 outline-none" required />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Cuisine Tags (e.g., Indian, Chinese, Fast Food)</label>
                  <input type="text" value={formData.cuisine} onChange={e => setFormData({...formData, cuisine: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:border-orange-500 outline-none" required />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Restaurant Location / Address</label>
                  <textarea value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:border-orange-500 outline-none resize-none" rows="3" required />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Cover Image URL</label>
                  <input type="url" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:border-orange-500 outline-none" placeholder="https://example.com/image.jpg" />
                  {formData.imageUrl && (
                    <div className="mt-3 h-32 rounded-xl overflow-hidden border border-gray-200">
                      <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-xl mt-4 shadow-md">Save Changes</button>
              </form>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-black text-gray-900 mb-2">Owner Account Security</h2>
              <p className="text-gray-500 text-sm mb-6">Update the password used to log in to your restaurant dashboard.</p>
              
              <form onSubmit={handlePasswordChange} className="max-w-md space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">New Password</label>
                  <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:border-gray-900 outline-none" placeholder="Enter new password" required minLength="6" />
                </div>
                <button type="submit" className="bg-gray-900 hover:bg-black text-white font-bold py-3 px-8 rounded-xl mt-2">Update Password</button>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}