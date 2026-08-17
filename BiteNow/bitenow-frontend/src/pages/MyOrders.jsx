import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchCustomerOrders, updateOrderStatus, rateOrder } from '../services/api';
import DeliveryMap from '../components/DeliveryMap';

export default function MyOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [ratingData, setRatingData] = useState({});

  useEffect(() => {
    const userString = localStorage.getItem('bitenow_user');
    if (!userString) {
      navigate('/auth');
      return;
    }
    const parsedUser = JSON.parse(userString);
    if (!parsedUser.role || parsedUser.role.toLowerCase() !== 'customer') {
      navigate('/auth');
      return;
    }
    
    setUser(parsedUser);
    
    // Initial Load
    loadOrders(parsedUser.id);

    // Auto-Refresh: Fetches live data every 5 seconds
    const interval = setInterval(() => {
      fetchCustomerOrders(parsedUser.id)
        .then(data => setOrders(data))
        .catch(err => console.error(err));
    }, 5000);

    return () => clearInterval(interval); 
  }, [navigate]);

  const loadOrders = async (userId) => {
    try {
      const data = await fetchCustomerOrders(userId);
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkDelivered = async (orderId) => {
    try {
      await updateOrderStatus(orderId, "Delivered");
      loadOrders(user.id);
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const handleRatingChange = (orderId, field, value) => {
    setRatingData({ ...ratingData, [orderId]: { ...ratingData[orderId], [field]: value } });
  };

  const handleSubmitRating = async (orderId) => {
    const data = ratingData[orderId];
    if (!data?.restaurantRating || !data?.deliveryRating) {
      alert("Please provide a star rating for both the restaurant and the delivery partner.");
      return;
    }
    try {
      await rateOrder(orderId, data);
      alert("Thank you for your feedback!");
      loadOrders(user.id); 
    } catch (err) {
      alert("Failed to submit rating.");
    }
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 font-sans">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-orange-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Loading your orders...</p>
      </div>
    </div>
  );

  const activeOrders = orders.filter(o => 
    o.status === 'Pending' || 
    o.status === 'Accepted' || 
    o.status === 'OutForDelivery' || 
    o.status === 'Out For Delivery'
  );
  
  const pastOrders = orders.filter(o => o.status === 'Delivered' || o.status === 'Cancelled');

  // Modern SVG Star Component
  const StarRating = ({ rating, setRating, readOnly = false }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg 
          key={star} 
          onClick={() => !readOnly && setRating(star)} 
          className={`w-6 h-6 transition-colors ${readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} ${star <= rating ? 'text-orange-400 fill-orange-400' : 'text-slate-200 fill-slate-200'}`} 
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );

  return (
    <div className="flex-1 bg-slate-50 min-h-screen pb-12 font-sans">
      
      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Orders</h1>
            <p className="text-sm font-medium text-slate-500 mt-1">Track live deliveries and view past orders.</p>
          </div>
          
          <button 
            onClick={() => loadOrders(user.id)} 
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-semibold py-2 px-4 rounded-xl transition-all shadow-sm active:scale-[0.98]"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Sync Now
          </button>
        </div>
      </header>
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        
        {orders.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center shadow-sm">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
              <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-900">No orders found</h3>
            <p className="text-slate-500 mt-1 text-sm font-medium">Hungry? Explore our restaurants and place an order!</p>
          </div>
        ) : (
          <>
            {/* ACTIVE ORDERS */}
            {activeOrders.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-500"></span>
                  </span>
                  Active Deliveries
                </h2>

                {activeOrders.map(order => {
                  const isOutForDelivery = order.status === 'OutForDelivery' || order.status === 'Out For Delivery';
                  
                  return (
                    <div key={order.id} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                      
                      {/* Top Bar */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 pb-5 border-b border-slate-100 gap-3">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{order.restaurantName || "Restaurant"} • Order #{order.id}</span>
                          <p className="text-sm font-bold text-slate-900 mt-1">{new Date(order.orderDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                        
                        <div className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
                          order.status === 'Pending' ? 'bg-yellow-50 text-yellow-700 border border-yellow-200' : 
                          order.status === 'Accepted' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                          'bg-orange-50 text-orange-700 border border-orange-200'
                        }`}>
                          {order.status === 'Pending' ? 'Waiting for Restaurant' : 
                           order.status === 'Accepted' ? 'Preparing Food' : 
                           'Out for Delivery'}
                        </div>
                      </div>

                      {/* Delivery Partner Info */}
                      {order.deliveryBoyName ? (
                        <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl mb-6 flex items-center justify-between">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Assigned Partner</p>
                            <p className="text-sm font-bold text-slate-900 mt-0.5">{order.deliveryBoyName}</p>
                          </div>
                          <span className="bg-orange-100 text-orange-700 text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border border-orange-200">On the way</span>
                        </div>
                      ) : (
                        <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl mb-6 flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center animate-pulse">
                            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          </div>
                          <p className="text-xs font-medium text-slate-600">Assigning a delivery partner...</p>
                        </div>
                      )}
                      
                      {/* --- LIVE GOOGLE MAP --- */}
                      {isOutForDelivery && (
                        <div className="mb-6 rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                          <DeliveryMap orderStatus={order.status} />
                        </div>
                      )}

                      {/* Item List */}
                      <div className="space-y-2.5 mb-6">
                        {order.items.map(item => (
                          <div key={item.id} className="flex justify-between items-center text-sm">
                            <span className="font-semibold text-slate-700 flex items-center gap-2">
                              <span className="text-orange-500 font-bold">{item.quantity}x</span>
                              {item.menuItemName}
                            </span>
                            <span className="font-medium text-slate-500">₹{(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Total & Action */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-5 border-t border-slate-100">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Total Amount</span>
                          <span className="font-black text-slate-900 text-2xl">₹{order.totalAmount.toFixed(2)}</span>
                        </div>
                        {isOutForDelivery && (
                          <button 
                            onClick={() => handleMarkDelivered(order.id)} 
                            className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-3.5 rounded-xl shadow-sm transition-all active:scale-[0.98] text-sm flex items-center justify-center gap-2"
                          >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            Confirm Delivery
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* PAST ORDERS */}
            {pastOrders.length > 0 && (
              <div className="space-y-4 pt-6">
                <h2 className="text-lg font-bold text-slate-900">Order History</h2>
                <div className="space-y-4">
                  {pastOrders.map(order => (
                    <div key={order.id} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
                      
                      {/* Top Bar */}
                      <div className="flex justify-between items-start mb-5 pb-4 border-b border-slate-100">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">{order.restaurantName} • Order #{order.id}</span>
                          <p className="text-sm font-semibold text-slate-900">{new Date(order.orderDate).toLocaleDateString()}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                          order.status === 'Cancelled' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center pb-2">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Paid</span>
                        <span className="font-black text-slate-900 text-lg">₹{order.totalAmount.toFixed(2)}</span>
                      </div>

                      {/* Ratings Section */}
                      {order.status === 'Delivered' && (
                        <div className="mt-4 pt-5 border-t border-slate-100">
                          {order.restaurantRating ? (
                            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 flex flex-col sm:flex-row gap-6 justify-between">
                              <div className="flex-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Restaurant Experience</p>
                                <StarRating rating={order.restaurantRating} readOnly={true} />
                                {order.restaurantFeedback && <p className="text-sm text-slate-600 mt-2 font-medium">"{order.restaurantFeedback}"</p>}
                              </div>
                              <div className="hidden sm:block w-px bg-slate-200"></div>
                              <div className="flex-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Delivery Experience</p>
                                <StarRating rating={order.deliveryRating} readOnly={true} />
                                {order.deliveryFeedback && <p className="text-sm text-slate-600 mt-2 font-medium">"{order.deliveryFeedback}"</p>}
                              </div>
                            </div>
                          ) : (
                            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                              <h4 className="font-bold text-slate-900 text-sm mb-4">Rate Your Experience</h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Food & Restaurant</label>
                                  <StarRating rating={ratingData[order.id]?.restaurantRating || 0} setRating={(val) => handleRatingChange(order.id, 'restaurantRating', val)} />
                                  <input 
                                    type="text" 
                                    placeholder="Any feedback?" 
                                    value={ratingData[order.id]?.restaurantFeedback || ''} 
                                    onChange={(e) => handleRatingChange(order.id, 'restaurantFeedback', e.target.value)} 
                                    className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 shadow-sm transition-all" 
                                  />
                                </div>
                                <div className="space-y-3">
                                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Delivery Partner</label>
                                  <StarRating rating={ratingData[order.id]?.deliveryRating || 0} setRating={(val) => handleRatingChange(order.id, 'deliveryRating', val)} />
                                  <input 
                                    type="text" 
                                    placeholder="How was the delivery?" 
                                    value={ratingData[order.id]?.deliveryFeedback || ''} 
                                    onChange={(e) => handleRatingChange(order.id, 'deliveryFeedback', e.target.value)} 
                                    className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 shadow-sm transition-all" 
                                  />
                                </div>
                              </div>
                              <button 
                                onClick={() => handleSubmitRating(order.id)} 
                                className="w-full mt-6 bg-slate-900 hover:bg-black text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-md active:scale-[0.98]"
                              >
                                Submit Ratings
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}