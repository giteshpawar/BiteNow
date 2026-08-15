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
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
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

  if (loading) return <div className="p-12 text-center text-gray-500 font-bold">Loading Delivery Hub...</div>;

  // --- CALCULATIONS ---
  const completedDeliveries = myDeliveries.filter(order => order.status === 'Delivered');
  const totalEarnings = completedDeliveries.length * 40.00;

  // Get deliveries that have a delivery rating
  const ratedDeliveries = completedDeliveries.filter(o => o.deliveryRating > 0);
  const averageRating = ratedDeliveries.length > 0 
    ? (ratedDeliveries.reduce((sum, o) => sum + o.deliveryRating, 0) / ratedDeliveries.length).toFixed(1) 
    : 0;

  // Helper for rendering stars
  const renderStars = (rating) => (
    <div className="flex gap-1 text-lg">
      {[1, 2, 3, 4, 5].map(star => <span key={star} className={star <= rating ? "text-yellow-400" : "text-gray-200"}>★</span>)}
    </div>
  );

  return (
    <div className="flex-1 bg-gray-50 p-4 sm:p-8 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Navigation */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-gray-200 pb-6">
          <div>
            <span className="text-orange-600 font-black tracking-widest text-xs uppercase bg-orange-100 px-3 py-1 rounded-full mb-2 inline-block">Delivery Partner Portal</span>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Welcome, {user?.name}</h1>
          </div>
          
          <div className="flex bg-white rounded-2xl p-1.5 shadow-sm border border-gray-200 gap-1 flex-wrap">
            <button onClick={() => setActiveTab('available')} className={`px-4 py-2 rounded-xl font-bold text-sm ${activeTab === 'available' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'}`}>Available</button>
            <button onClick={() => setActiveTab('mine')} className={`px-4 py-2 rounded-xl font-bold text-sm ${activeTab === 'mine' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'}`}>My Deliveries</button>
            <button onClick={() => setActiveTab('earnings')} className={`px-4 py-2 rounded-xl font-bold text-sm ${activeTab === 'earnings' ? 'bg-green-500 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'}`}>Earnings</button>
            {/* NEW REVIEWS TAB */}
            <button onClick={() => setActiveTab('reviews')} className={`px-4 py-2 rounded-xl font-bold text-sm ${activeTab === 'reviews' ? 'bg-yellow-500 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'}`}>Reviews</button>
          </div>
        </div>

        {/* --- REVIEWS TAB --- */}
        {activeTab === 'reviews' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-br from-yellow-400 to-yellow-500 p-8 rounded-[2rem] shadow-lg text-white max-w-sm flex items-center justify-between">
              <div>
                <p className="text-yellow-100 font-bold uppercase tracking-widest text-xs mb-1">Your Average Rating</p>
                <h1 className="text-5xl font-black tracking-tighter">{averageRating} <span className="text-3xl text-yellow-200">/ 5</span></h1>
                <p className="text-xs text-yellow-100 mt-2 font-medium">Based on {ratedDeliveries.length} ratings</p>
              </div>
              <span className="text-6xl drop-shadow-md">🛵</span>
            </div>

            <h3 className="text-xl font-black text-gray-900 mt-8 mb-4">Customer Feedback</h3>
            
            {ratedDeliveries.length === 0 ? (
              <p className="text-sm text-gray-500 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">No reviews yet. Keep making fast deliveries to earn 5-star ratings!</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ratedDeliveries.map(order => (
                  <div key={order.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="font-black text-gray-900">Delivered to: {order.customerName}</span>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Order #{order.id} • {new Date(order.orderDate).toLocaleDateString()}</p>
                      </div>
                      {renderStars(order.deliveryRating)}
                    </div>
                    {order.deliveryFeedback ? (
                      <p className="text-sm text-gray-600 italic bg-gray-50 p-3 rounded-xl border border-gray-100">"{order.deliveryFeedback}"</p>
                    ) : (
                      <p className="text-xs text-gray-400 italic">No text feedback provided.</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ... (Keep your existing Available, Mine, and Earnings tab code here!) ... */}
        {activeTab === 'available' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
            {availableOrders.length === 0 ? (
              <p className="col-span-full text-center p-8">No Orders Available Right Now</p>
            ) : (
              availableOrders.map(order => (
                <div key={order.id} className="bg-white p-6 rounded-[2rem] border border-gray-200 shadow-sm">
                  <div className="mb-4">
                    <span className="text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-lg">Order #{order.id}</span>
                    <p className="font-black text-gray-900 text-base mt-2">Pickup: {order.restaurantName}</p>
                    <p className="text-sm text-gray-700 mt-1">Dropoff: {order.deliveryAddress}</p>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-4">
                    <span className="font-black text-green-600 text-lg">Earn ₹40.00</span>
                    <button onClick={() => handleClaimOrder(order.id)} className="bg-orange-500 hover:bg-orange-600 text-white font-black px-6 py-3 rounded-xl">Accept</button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'mine' && (
          <div className="space-y-6 animate-fade-in">
            {myDeliveries.map(order => (
              <div key={order.id} className="bg-white p-6 rounded-[2rem] border border-gray-200 shadow-sm flex flex-col sm:flex-row justify-between gap-6">
                <div className="flex-1">
                  <h3 className="font-black text-gray-900 text-xl mb-1">Order #{order.id}</h3>
                  <p className="font-bold text-gray-800 text-sm">Pickup: {order.restaurantName}</p>
                  <p className="text-xs text-gray-500">Address: {order.deliveryAddress}</p>
                </div>
                <div className="text-right flex flex-col justify-between gap-4">
                  <span className="font-black text-green-600 text-xl">Payout: ₹40.00</span>
                  {order.status !== 'Delivered' ? (
                    <button onClick={() => handleMarkDelivered(order.id)} className="bg-green-500 text-white font-black py-3 px-6 rounded-xl w-full">Mark as Delivered ✓</button>
                  ) : (
                    <span className="text-xs font-bold text-green-600 bg-green-50 px-4 py-2 rounded-xl text-center">Completed ✓</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'earnings' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-br from-green-500 to-green-600 p-8 rounded-[2rem] shadow-lg text-white max-w-sm">
              <p className="text-green-100 font-bold uppercase tracking-widest text-xs mb-1">Total Payouts</p>
              <h1 className="text-5xl font-black tracking-tighter">₹{totalEarnings.toFixed(2)}</h1>
              <p className="text-xs text-green-200 mt-2 font-medium">From {completedDeliveries.length} completed deliveries</p>
            </div>
            <div className="space-y-3 mt-8">
                {completedDeliveries.map(order => (
                  <div key={order.id} className="flex justify-between items-center p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
                    <div>
                      <p className="font-bold text-gray-900">Delivery for Order #{order.id}</p>
                      <p className="text-xs text-gray-500 mt-1">{new Date(order.orderDate).toLocaleString()}</p>
                    </div>
                    <span className="font-black text-green-600 text-lg">+₹40.00</span>
                  </div>
                ))}
              </div>
          </div>
        )}

      </div>
    </div>
  );
}