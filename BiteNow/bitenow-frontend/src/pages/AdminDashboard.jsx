import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchAllUsers, fetchAllRestaurants, deleteUser, deleteRestaurant, fetchAllFeedbacks } from '../services/api';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Security Check
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('bitenow_user'));
    
    if (!user || user.role !== 'Admin') {
      navigate('/');
      return;
    }
    
    loadData();
  }, [navigate]);

  const loadData = async () => {
    setLoading(true);

    try {
      const [usersData, restaurantsData, fData] = await Promise.all([
        fetchAllUsers(),
        fetchAllRestaurants(),
        fetchAllFeedbacks()
      ]);

      setUsers(usersData);
      setRestaurants(restaurantsData);
      setFeedbacks(fData);
    } catch (err) {
      alert("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this user?")) return;
    try {
      await deleteUser(id);
      setUsers(users.filter(u => u.id !== id));
    } catch (err) { alert("Failed to delete user"); }
  };

  const handleDeleteRestaurant = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this restaurant?")) return;
    try {
      await deleteRestaurant(id);
      setRestaurants(restaurants.filter(r => r.id !== id));
    } catch (err) { alert("Failed to delete restaurant"); }
  };

  if (loading) return <div className="p-8 text-center text-gray-500 font-bold">Loading System Data...</div>;

  return (
    <div className="flex-1 bg-gray-900 p-4 sm:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto">
        
        {/* Header & Navigation */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4 border-b border-gray-800 pb-6">
          <div>
            <span className="text-red-500 font-black tracking-widest text-xs uppercase bg-red-500/10 px-3 py-1 rounded-full mb-3 inline-block">System Administrator</span>
            <h1 className="text-4xl font-black text-white tracking-tight">Master Control</h1>
          </div>
          
          <div className="flex flex-wrap bg-gray-800 rounded-2xl p-1.5 gap-1">
            <button onClick={() => setActiveTab('users')} className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-colors ${activeTab === 'users' ? 'bg-white text-gray-900' : 'text-gray-400 hover:text-white'}`}>
              Manage Users ({users.length})
            </button>
            <button onClick={() => setActiveTab('restaurants')} className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-colors ${activeTab === 'restaurants' ? 'bg-white text-gray-900' : 'text-gray-400 hover:text-white'}`}>
              Manage Restaurants ({restaurants.length})
            </button>
            {/* Added the missing Feedback Tab Button */}
            <button onClick={() => setActiveTab('feedback')} className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-colors ${activeTab === 'feedback' ? 'bg-white text-gray-900' : 'text-gray-400 hover:text-white'}`}>
              Customer Feedback ({feedbacks.length})
            </button>
          </div>
        </div>

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map(user => (
              <div key={user.id} className="bg-gray-800 p-6 rounded-[1.5rem] border border-gray-700 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-white">{user.name}</h3>
                    <span className={`text-xs font-black px-2 py-1 rounded-md ${user.role === 'Admin' ? 'bg-red-500/20 text-red-400' : user.role === 'Restaurant' ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'}`}>{user.role}</span>
                  </div>
                  <p className="text-gray-400 text-sm mb-6">{user.email}</p>
                </div>
                {user.role !== 'Admin' && (
                  <button onClick={() => handleDeleteUser(user.id)} className="w-full py-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white font-bold rounded-xl transition-colors">
                    Delete User
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Restaurants Tab */}
        {activeTab === 'restaurants' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {restaurants.map(rest => (
              <div key={rest.id} className="bg-gray-800 p-6 rounded-[1.5rem] border border-gray-700 flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-white">{rest.name}</h3>
                  <p className="text-gray-400 text-sm mt-1">Owner ID: {rest.ownerId} • Status: {rest.isOpen ? 'Open' : 'Closed'}</p>
                </div>
                <button onClick={() => handleDeleteRestaurant(rest.id)} className="px-6 py-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white font-bold rounded-xl transition-colors">
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Feedback Tab (Styled for Dark Mode) */}
        {activeTab === 'feedback' && (
          <div className="space-y-4">
            {feedbacks.length === 0 ? (
              <div className="bg-gray-800 p-12 rounded-[2.5rem] border border-gray-700 text-center">
                <span className="text-6xl mb-4 block">💬</span>
                <h3 className="text-xl font-bold text-white">No Feedback Yet</h3>
                <p className="text-sm text-gray-400 mt-2">When customers submit feedback, it will appear here.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {feedbacks.map(f => (
                  <div key={f.id} className="bg-gray-800 p-6 rounded-[1.5rem] border border-gray-700 shadow-sm transition hover:border-gray-600">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 pb-3 border-b border-gray-700">
                      <div>
                        <span className="font-bold text-white block">{f.customerName}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Customer ID: {f.customerId}</span>
                      </div>
                      <span className="text-xs font-bold text-gray-400 bg-gray-900 px-3 py-1.5 rounded-lg mt-2 sm:mt-0">
                        {new Date(f.submittedAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-300 leading-relaxed bg-gray-900/50 p-4 rounded-xl border border-gray-700">
                      "{f.message}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}