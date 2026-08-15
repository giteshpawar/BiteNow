import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchCustomerOrders, updateOrderStatus, rateOrder } from '../services/api';

export default function MyOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Rating State
  const [ratingData, setRatingData] = useState({});

  useEffect(() => {
    const userString = localStorage.getItem('bitenow_user');
    if (!userString) {
      navigate('/auth');
      return;
    }
    const user = JSON.parse(userString);
    if (!user.role || user.role.toLowerCase() !== 'customer') {
      navigate('/auth');
      return;
    }
    loadOrders(user.id);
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
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: "Delivered" } : o));
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const handleRatingChange = (orderId, field, value) => {
    setRatingData({
      ...ratingData,
      [orderId]: {
        ...ratingData[orderId],
        [field]: value
      }
    });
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
      loadOrders(JSON.parse(localStorage.getItem('bitenow_user')).id); // Reload to show updated ratings
    } catch (err) {
      alert("Failed to submit rating.");
    }
  };

  if (loading) return <div className="p-12 text-center text-gray-500 font-bold">Loading your orders...</div>;

  const activeOrders = orders.filter(o => o.status === 'Pending' || o.status === 'Accepted' || o.status === 'OutForDelivery');
  const pastOrders = orders.filter(o => o.status === 'Delivered' || o.status === 'Cancelled');

  // Star Component Helper
  const StarRating = ({ rating, setRating, readOnly = false }) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            onClick={() => !readOnly && setRating(star)}
            className={`text-2xl transition-colors ${readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} ${star <= rating ? 'text-yellow-400' : 'text-gray-200'}`}
          >
            ★
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="flex-1 bg-gray-50/50 p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">My Orders & Live Tracker</h1>
          <p className="text-gray-500 font-medium mt-1">Real-time status and past delivery history.</p>
        </div>
        
        {orders.length === 0 ? (
          <div className="bg-white p-12 rounded-[2.5rem] border border-gray-100 text-center shadow-sm">
            <span className="text-6xl mb-4 block">🧾</span>
            <h3 className="text-xl font-bold text-gray-900">No orders found</h3>
            <p className="text-gray-500 mt-2 text-sm">Hungry? Explore our restaurants and place an order!</p>
          </div>
        ) : (
          <>
            {/* ACTIVE ORDERS */}
            {activeOrders.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                  <span className="w-3 h-3 bg-orange-500 rounded-full animate-ping"></span>
                  Active Delivery Status
                </h2>

                {activeOrders.map(order => (
                  <div key={order.id} className="bg-white p-6 sm:p-8 rounded-[2.5rem] border-2 border-orange-200 shadow-xl shadow-orange-500/5 relative overflow-hidden">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 pb-4 border-b border-gray-100 gap-2">
                      <div>
                        <span className="text-xs font-bold text-orange-600 uppercase tracking-widest">{order.restaurantName || "Restaurant"} • Order #{order.id}</span>
                        <p className="text-sm font-bold text-gray-900 mt-0.5">{new Date(order.orderDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                      
                      <div className={`px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2.5 ${
                        order.status === 'Pending' ? 'bg-yellow-50 text-yellow-700 border border-yellow-200' : 
                        order.status === 'Accepted' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                        'bg-orange-50 text-orange-700 border border-orange-200 animate-pulse'
                      }`}>
                        <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
                        {
                          order.status === 'Pending' ? '⏳ Waiting for Restaurant' : 
                          order.status === 'Accepted' ? '🍳 Preparing Food' : 
                          '🚀 Out for Delivery!'
                        }
                      </div>
                    </div>

                    {order.deliveryBoyName ? (
                      <div className="bg-orange-50 border border-orange-200 p-4 rounded-2xl mb-6 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-orange-600">Assigned Delivery Partner</p>
                          <p className="text-base font-black text-gray-900">{order.deliveryBoyName}</p>
                        </div>
                        <span className="bg-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-sm">On the way</span>
                      </div>
                    ) : (
                      <div className="bg-gray-50 p-3 rounded-xl mb-6 text-xs font-medium text-gray-500">
                        🛵 Waiting for delivery partner to claim order...
                      </div>
                    )}

                    <div className="space-y-2 mb-6">
                      {order.items.map(item => (
                        <div key={item.id} className="flex justify-between items-center text-sm">
                          <span className="font-bold text-gray-800 flex items-center gap-2">
                            <span className="bg-orange-50 text-orange-600 px-2 py-0.5 rounded-md text-xs">{item.quantity}x</span>
                            {item.menuItemName}
                          </span>
                          <span className="font-medium text-gray-600">₹{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4 border-t border-gray-100">
                      <div>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Total</span>
                        <span className="font-black text-gray-900 text-2xl">₹{order.totalAmount.toFixed(2)}</span>
                      </div>
                      {order.status === 'OutForDelivery' && (
                        <button onClick={() => handleMarkDelivered(order.id)} className="w-full sm:w-auto bg-green-500 hover:bg-green-600 text-white font-black px-6 py-3.5 rounded-xl shadow-lg text-sm">
                          Confirm Delivery Received
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* PAST ORDERS */}
            {pastOrders.length > 0 && (
              <div className="space-y-4 pt-4">
                <h2 className="text-xl font-black text-gray-900">Past Orders History</h2>
                <div className="space-y-4">
                  {pastOrders.map(order => (
                    <div key={order.id} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm">
                      <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-50">
                        <div>
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{order.restaurantName} • Order #{order.id}</span>
                          <p className="text-xs font-medium text-gray-500">{new Date(order.orderDate).toLocaleDateString()}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${order.status === 'Cancelled' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                          {order.status}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center pb-4 text-xs">
                        <span className="text-gray-400 font-bold">Total Paid</span>
                        <span className="font-black text-gray-900 text-base">₹{order.totalAmount.toFixed(2)}</span>
                      </div>

                      {/* RATING SECTION */}
                      {order.status === 'Delivered' && (
                        <div className="mt-2 pt-4 border-t border-gray-100 bg-gray-50/50 rounded-2xl p-4">
                          {order.restaurantRating ? (
                            <div className="flex flex-col sm:flex-row gap-6 justify-between">
                              <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Restaurant Rating</p>
                                <StarRating rating={order.restaurantRating} readOnly={true} />
                                {order.restaurantFeedback && <p className="text-xs text-gray-600 mt-1 italic">"{order.restaurantFeedback}"</p>}
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Delivery Partner ({order.deliveryBoyName})</p>
                                <StarRating rating={order.deliveryRating} readOnly={true} />
                                {order.deliveryFeedback && <p className="text-xs text-gray-600 mt-1 italic">"{order.deliveryFeedback}"</p>}
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <h4 className="font-bold text-gray-900 text-sm mb-3">Rate Your Experience</h4>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Food Rating */}
                                <div className="space-y-2">
                                  <label className="text-xs font-bold text-gray-600 block">Food & Restaurant</label>
                                  <StarRating 
                                    rating={ratingData[order.id]?.restaurantRating || 0} 
                                    setRating={(val) => handleRatingChange(order.id, 'restaurantRating', val)} 
                                  />
                                  <input 
                                    type="text" 
                                    placeholder="Any feedback for the chef?" 
                                    value={ratingData[order.id]?.restaurantFeedback || ''}
                                    onChange={(e) => handleRatingChange(order.id, 'restaurantFeedback', e.target.value)}
                                    className="w-full bg-white border border-gray-200 rounded-lg p-2 text-xs outline-none focus:border-orange-500" 
                                  />
                                </div>
                                
                                {/* Delivery Rating */}
                                <div className="space-y-2">
                                  <label className="text-xs font-bold text-gray-600 block">Delivery Partner ({order.deliveryBoyName || "Driver"})</label>
                                  <StarRating 
                                    rating={ratingData[order.id]?.deliveryRating || 0} 
                                    setRating={(val) => handleRatingChange(order.id, 'deliveryRating', val)} 
                                  />
                                  <input 
                                    type="text" 
                                    placeholder="How was the delivery?" 
                                    value={ratingData[order.id]?.deliveryFeedback || ''}
                                    onChange={(e) => handleRatingChange(order.id, 'deliveryFeedback', e.target.value)}
                                    className="w-full bg-white border border-gray-200 rounded-lg p-2 text-xs outline-none focus:border-orange-500" 
                                  />
                                </div>
                              </div>
                              <button 
                                onClick={() => handleSubmitRating(order.id)}
                                className="w-full mt-4 bg-gray-900 hover:bg-black text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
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
      </div>
    </div>
  );
}