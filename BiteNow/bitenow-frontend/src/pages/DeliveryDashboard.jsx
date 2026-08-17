import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchAvailableDeliveries, fetchDeliveryBoyOrders, updateOrderStatus, assignDeliveryOrder } from '../services/api';

export default function DeliveryDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('available');
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userString = localStorage.getItem('bitenow_user');
    if (!userString) { navigate('/delivery-auth'); return; }
    
    const parsedUser = JSON.parse(userString);
    if (!parsedUser.role || parsedUser.role.toLowerCase() !== 'deliveryboy') { navigate('/'); return; }
    
    setUser(parsedUser);
    loadData(parsedUser.id);
  }, [navigate]);

  const loadData = async (deliveryBoyId) => {
    try {
      const [available, mine] = await Promise.all([
        fetchAvailableDeliveries(),
        fetchDeliveryBoyOrders(deliveryBoyId)
      ]);
      setAvailableOrders(available);
      setMyDeliveries(mine);
    } catch (err) { 
      console.error(err); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleClaimOrder = async (orderId) => {
    try {
      await assignDeliveryOrder(orderId, { deliveryBoyId: user.id, deliveryBoyName: user.name });
      alert('Order claimed successfully!');
      loadData(user.id);
      setActiveTab('mine');
    } catch (err) { alert('Failed to claim order.'); }
  };

  const handleMarkDelivered = async (orderId) => {
    try {
      await updateOrderStatus(orderId, "Delivered");
      loadData(user.id);
    } catch (err) { alert('Failed to update status'); }
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-orange-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Loading Delivery Hub...</p>
      </div>
    </div>
  );

  // --- CALCULATIONS ---
  const completedDeliveries = myDeliveries.filter(order => order.status === 'Delivered');
  const totalEarnings = completedDeliveries.length * 40.00;

  const ratedDeliveries = completedDeliveries.filter(o => o.deliveryRating > 0);
  const averageRating = ratedDeliveries.length > 0 
    ? (ratedDeliveries.reduce((sum, o) => sum + o.deliveryRating, 0) / ratedDeliveries.length).toFixed(1) 
    : 0;

  const renderStars = (rating) => (
    <div className="flex gap-1 text-sm text-orange-400">
      {[1, 2, 3, 4, 5].map(star => (
        <span key={star}>{star <= rating ? '★' : '☆'}</span>
      ))}
    </div>
  );

  const tabs = [
    { id: 'available', label: 'Available Orders', count: availableOrders.length },
    { id: 'mine', label: 'My Deliveries', count: myDeliveries.filter(o => o.status !== 'Delivered').length },
    { id: 'earnings', label: 'Earnings' },
    { id: 'reviews', label: 'Reviews' }
  ];

  return (
    <div className="flex-1 bg-slate-50 min-h-screen pb-12 font-sans">
      
      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Ride Safely ..!</h1>
            <p className="text-sm font-medium text-slate-500 mt-1">Welcome back, {user?.name}</p>
          </div>
          
          <div className="flex items-center">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              Online
            </div>
          </div>
        </div>

        {/* TAB NAVIGATION */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-6 -mb-px overflow-x-auto scrollbar-hide">
            {tabs.map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)} 
                className={`py-3 px-1 border-b-2 font-semibold text-sm transition-colors flex items-center gap-2 whitespace-nowrap ${
                  activeTab === tab.id 
                    ? 'border-orange-500 text-orange-600' 
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                }`}
              >
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={`py-0.5 px-2 rounded-full text-xs font-bold ${activeTab === tab.id ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-600'}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* --- AVAILABLE ORDERS TAB (ROW LAYOUT) --- */}
        {activeTab === 'available' && (
          <div className="animate-fade-in space-y-4">
            {availableOrders.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 border-dashed p-12 text-center">
                <span className="text-3xl mb-3 block">🛵</span>
                <h3 className="text-lg font-bold text-slate-900">No new orders</h3>
                <p className="text-slate-500 text-sm mt-1">Waiting for restaurants to dispatch...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {availableOrders.map(order => (
                  <div key={order.id} className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative overflow-hidden">
                    
                    {/* Left Marker */}
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-orange-500"></div>
                    
                    {/* Column 1: Order ID & Payout */}
                    <div className="w-full lg:w-1/4 pl-2">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-lg text-slate-900">Order #{order.id}</h3>
                      </div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Delivery Payout</p>
                      <p className="text-xl font-black text-emerald-600">₹40.00</p>
                    </div>

                    {/* Column 2: Route Details */}
                    <div className="w-full lg:flex-1 bg-slate-50 rounded-xl p-4 border border-slate-100 relative">
                      {/* Tracking Line */}
                      <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-slate-200 hidden sm:block"></div>
                      
                      <div className="flex gap-3 mb-4 relative z-10">
                        <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center shrink-0 border border-slate-200 shadow-sm">
                          <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pickup From</p>
                          <p className="font-semibold text-slate-900 leading-tight">{order.restaurantName}</p>
                        </div>
                      </div>

                      <div className="flex gap-3 relative z-10">
                        <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center shrink-0 border border-slate-200 shadow-sm">
                          <svg className="w-3.5 h-3.5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Deliver To</p>
                          <p className="font-semibold text-slate-900 leading-tight line-clamp-1">{order.deliveryAddress}</p>
                        </div>
                      </div>
                    </div>

                    {/* Column 3: Action */}
                    <div className="w-full lg:w-48 shrink-0">
                      <button 
                        onClick={() => handleClaimOrder(order.id)} 
                        className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 rounded-xl transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
                      >
                        Accept Order
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- MY DELIVERIES TAB (ROW LAYOUT) --- */}
        {activeTab === 'mine' && (
          <div className="animate-fade-in space-y-4">
            {myDeliveries.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 border-dashed p-12 text-center">
                <p className="text-slate-500 font-medium">You haven't claimed any orders yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {myDeliveries.map(order => (
                  <div key={order.id} className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative overflow-hidden">
                    
                    {/* Left Marker */}
                    <div className={`absolute top-0 left-0 w-1.5 h-full ${order.status === 'Delivered' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>

                    {/* Column 1: Order ID & Status */}
                    <div className="w-full lg:w-1/4 pl-2">
                      <h3 className="font-bold text-lg text-slate-900 mb-2">Order #{order.id}</h3>
                      {order.status === 'Delivered' ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md uppercase tracking-wider">Completed</span>
                      ) : (
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md uppercase tracking-wider animate-pulse">In Progress</span>
                      )}
                    </div>

                    {/* Column 2: Route Details */}
                    <div className="w-full lg:flex-1 bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col sm:flex-row gap-4 sm:gap-8">
                      <div className="flex-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Pickup</p>
                        <p className="font-semibold text-slate-900 leading-tight">{order.restaurantName}</p>
                      </div>
                      <div className="hidden sm:block w-px bg-slate-200"></div>
                      <div className="flex-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Dropoff</p>
                        <p className="font-semibold text-slate-900 leading-tight line-clamp-2">{order.deliveryAddress}</p>
                      </div>
                    </div>

                    {/* Column 3: Action */}
                    <div className="w-full lg:w-56 shrink-0">
                      {order.status !== 'Delivered' ? (
                        <button 
                          onClick={() => handleMarkDelivered(order.id)} 
                          className="bg-slate-900 hover:bg-black text-white font-bold py-3.5 px-4 rounded-xl w-full transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-sm"
                        >
                          Mark Delivered
                          <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        </button>
                      ) : (
                        <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 font-bold py-3.5 px-4 rounded-xl w-full text-center flex items-center justify-center gap-2">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                          Delivered
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- EARNINGS TAB (WITH HISTORY LIST) --- */}
        {activeTab === 'earnings' && (
          <div className="animate-fade-in space-y-8">
            
            {/* Summary Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-sm shadow-sm">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Payouts (Unsettled)</h3>
              <p className="text-4xl font-black text-slate-900 mt-2">₹{totalEarnings.toFixed(2)}</p>
              <p className="text-sm font-medium text-slate-500 mt-6 pt-4 border-t border-slate-100 flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {completedDeliveries.length} Completed Trips
              </p>
            </div>

            {/* Earnings History List */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Earnings History</h3>
              {completedDeliveries.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
                  <p className="text-sm font-medium text-slate-500">No completed trips yet.</p>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  {completedDeliveries.map(order => (
                    <div key={order.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-5 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-slate-900">Order #{order.id}</h4>
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded border border-emerald-100">Delivered</span>
                        </div>
                        <p className="text-sm text-slate-500">
                          {new Date(order.orderDate).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-left sm:text-right w-full sm:w-auto">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5 hidden sm:block">Trip Payout</p>
                        <p className="font-black text-emerald-600 text-lg sm:text-xl">+₹40.00</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- REVIEWS TAB --- */}
        {activeTab === 'reviews' && (
          <div className="animate-fade-in space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-sm shadow-sm flex justify-between items-center">
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Average Rating</h3>
                <p className="text-4xl font-black text-slate-900 mt-2">{averageRating} <span className="text-2xl text-slate-300 font-normal">/ 5</span></p>
              </div>
              <span className="text-4xl text-orange-400">★</span>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Customer Feedback</h3>
              {ratedDeliveries.length === 0 ? (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
                  <p className="text-sm font-medium text-slate-500">No ratings yet. Deliver quickly to earn 5 stars!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {ratedDeliveries.map(order => (
                    <div key={order.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <span className="font-bold text-slate-900 block">To: {order.customerName.split(' ')[0]}</span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Order #{order.id}</span>
                        </div>
                        {renderStars(order.deliveryRating)}
                      </div>
                      {order.deliveryFeedback ? (
                        <p className="text-sm text-slate-700 mt-3 leading-relaxed">"{order.deliveryFeedback}"</p>
                      ) : (
                        <p className="text-sm text-slate-400 mt-3 italic">No written feedback provided.</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}