import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchMyRestaurant, addMenuItem, updateMenuItem, fetchRestaurantOrders, updateOrderStatus, toggleRestaurantStatus } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('orders');
  
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', price: '', category: '', description: '', imageUrl: '', isAvailable: true });

  useEffect(() => {
    const userString = localStorage.getItem('bitenow_user');
    if (!userString) { navigate('/auth'); return; }
    
    const user = JSON.parse(userString);
    if (user.role !== 'Restaurant') { navigate('/'); return; }

    fetchMyRestaurant(user.id)
      .then(data => {
        setRestaurant(data);
        setMenuItems(data.menuItems || []);
        fetchRestaurantOrders(data.id)
          .then(orderData => setOrders(orderData))
          .catch(err => console.error("Error fetching orders:", err));
        setLoading(false);
      })
      .catch(err => { console.error(err); setLoading(false); });
  }, [navigate]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!restaurant) return;
    setIsSubmitting(true);
    
    try {
      const payload = { ...formData, price: parseFloat(formData.price) };
      
      if (editingItem) {
        const updated = await updateMenuItem(restaurant.id, editingItem.id, payload);
        setMenuItems(menuItems.map(item => item.id === editingItem.id ? updated : item));
        alert('Item updated successfully.');
      } else {
        const savedItem = await addMenuItem(restaurant.id, payload);
        setMenuItems([...menuItems, savedItem]);
        alert('Item added successfully.');
      }
      handleCancelEdit(); 
    } catch (err) {
      alert(editingItem ? 'Failed to update item.' : 'Failed to add item.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      price: item.price,
      category: item.category,
      description: item.description,
      imageUrl: item.imageUrl || '',
      isAvailable: item.isAvailable
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    setFormData({ name: '', price: '', category: '', description: '', imageUrl: '', isAvailable: true });
  };

  const handleToggleStock = async (item) => {
    try {
      const payload = { ...item, isAvailable: !item.isAvailable };
      const updated = await updateMenuItem(restaurant.id, item.id, payload);
      setMenuItems(menuItems.map(m => m.id === item.id ? updated : m));
    } catch (err) {
      alert('Failed to update stock status.');
    }
  };

  const handleAcceptOrder = async (orderId) => {
    try {
      await updateOrderStatus(orderId, "Accepted");
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: "Accepted" } : o));
    } catch (err) { alert("Failed to accept order."); }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await updateOrderStatus(orderId, "Cancelled");
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: "Cancelled" } : o));
    } catch (err) { alert("Failed to cancel order."); }
  };

  const handleToggleStatus = async () => {
    if (!restaurant) return;
    try {
      const updated = await toggleRestaurantStatus(restaurant.id);
      setRestaurant(updated);
    } catch (err) { alert("Failed to update status."); }
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-orange-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Loading Dashboard...</p>
      </div>
    </div>
  );

  const completedOrders = orders.filter(o => o.status === 'Delivered');
  const totalEarnings = completedOrders.reduce((sum, order) => sum + (order.totalAmount - 40), 0);
  
  const reviewedOrders = completedOrders.filter(o => o.restaurantRating > 0);
  const averageRating = reviewedOrders.length > 0 
    ? (reviewedOrders.reduce((sum, o) => sum + o.restaurantRating, 0) / reviewedOrders.length).toFixed(1) : 0;

  const renderStars = (rating) => (
    <div className="flex gap-1 text-sm text-orange-400">
      {[1, 2, 3, 4, 5].map(star => (
        <span key={star}>{star <= rating ? '★' : '☆'}</span>
      ))}
    </div>
  );

  const tabs = [
    { id: 'orders', label: 'Live Orders', count: orders.filter(o => o.status === 'Pending').length },
    { id: 'menu', label: 'Menu Manager' },
    { id: 'earnings', label: 'Earnings' },
    { id: 'reviews', label: 'Reviews' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{restaurant?.name || 'Restaurant Dashboard'}</h1>
          </div>
          
          <button 
            onClick={handleToggleStatus} 
            className={`px-5 py-2 rounded-lg text-sm font-bold border transition-all shadow-sm flex items-center gap-2 ${
              restaurant?.isOpen 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' 
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${restaurant?.isOpen ? 'bg-emerald-500' : 'bg-slate-400'}`}></div>
            {restaurant?.isOpen ? 'Online (Accepting Orders)' : 'Offline'}
          </button>
        </div>

        {/* TAB NAVIGATION */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
                {tab.count > 0 && (
                  <span className={`py-0.5 px-2 rounded-full text-xs font-bold ${activeTab === tab.id ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-600'}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        {/* --- MENU MANAGER TAB --- */}
        {activeTab === 'menu' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Form Column */}
            <div className="lg:col-span-1">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm sticky top-32">
                <div className="flex justify-between items-center mb-5">
                  <h3 className="font-bold text-lg text-slate-900">{editingItem ? 'Edit Item' : 'Add New Item'}</h3>
                  {editingItem && (
                    <button type="button" onClick={handleCancelEdit} className="text-sm font-medium text-slate-400 hover:text-slate-700 transition-colors">
                      Cancel
                    </button>
                  )}
                </div>
                
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Item Name</label>
                    <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Price (₹)</label>
                      <input type="number" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Category</label>
                      <select required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all">
                        <option value="">Select...</option>
                        <option value="Starters">Starters</option>
                        <option value="Main">Main Course</option>
                        <option value="Breads">Breads</option>
                        <option value="Beverages">Beverages</option>
                        <option value="Desserts">Desserts</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Image URL</label>
                    <input type="url" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all" />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Description</label>
                    <textarea required rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 resize-none transition-all" />
                  </div>
                  
                  <button type="submit" disabled={isSubmitting} className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-sm hover:shadow-md disabled:opacity-70 mt-2">
                    {isSubmitting ? 'Saving...' : editingItem ? 'Update Item' : 'Add to Menu'}
                  </button>
                </form>
              </div>
            </div>

            {/* List Column */}
            <div className="lg:col-span-2 space-y-4">
              {menuItems.map(item => (
                <div key={item.id} className={`bg-white border rounded-2xl p-5 flex flex-col sm:flex-row gap-5 shadow-sm hover:shadow-md transition-shadow ${editingItem?.id === item.id ? 'border-orange-400 ring-2 ring-orange-500/10' : 'border-slate-200'}`}>
                  
                  <div className="w-24 h-24 bg-slate-100 rounded-xl overflow-hidden shrink-0 flex items-center justify-center relative">
                    {item.imageUrl ? <img src={item.imageUrl} alt={item.name} className={`w-full h-full object-cover ${!item.isAvailable && 'opacity-40 grayscale'}`} /> : <span className="text-xs text-slate-400 font-medium">No Img</span>}
                    {item.isAvailable === false && (
                      <span className="absolute bg-slate-900 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded">Out of Stock</span>
                    )}
                  </div>
                  
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <h4 className={`font-bold text-lg leading-tight ${item.isAvailable === false ? 'text-slate-500' : 'text-slate-900'}`}>{item.name}</h4>
                        <span className="font-bold text-slate-900 text-lg">₹{item.price.toFixed(2)}</span>
                      </div>
                      <span className="text-[11px] font-bold text-orange-600 uppercase tracking-wider">{item.category}</span>
                      <p className="text-sm text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">{item.description}</p>
                    </div>
                    
                    <div className="flex items-center gap-3 mt-4 pt-4 border-t border-slate-100">
                      <button onClick={() => handleEditClick(item)} className="text-sm text-slate-600 hover:text-orange-600 font-bold transition-colors">
                        Edit Item
                      </button>
                      <button onClick={() => handleToggleStock(item)} className={`text-sm font-bold transition-colors ${item.isAvailable ? 'text-red-500 hover:text-red-700' : 'text-emerald-600 hover:text-emerald-700'}`}>
                        {item.isAvailable ? 'Mark Out of Stock' : 'Mark In Stock'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- LIVE ORDERS TAB (ROW LAYOUT) --- */}
        {activeTab === 'orders' && (
          <div>
            {orders.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center text-slate-500">
                <span className="text-3xl mb-3 block">🧾</span>
                <p className="font-medium">No active orders right now.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className={`bg-white border rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden ${order.status === 'Pending' ? 'border-orange-300' : 'border-slate-200'}`}>
                    
                    {/* Left Marker for Pending */}
                    {order.status === 'Pending' && (
                      <div className="absolute top-0 left-0 w-1.5 h-full bg-orange-500"></div>
                    )}

                    {/* Column 1: Order ID & Status */}
                    <div className="w-full lg:w-1/4">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-lg text-slate-900">Order #{order.id}</h3>
                        {order.status !== 'Pending' && (
                          <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md ${
                            order.status === 'Accepted' ? 'bg-blue-50 text-blue-700' : 
                            order.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700' : 
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {order.status}
                          </span>
                        )}
                        {order.status === 'Pending' && (
                          <span className="bg-orange-50 text-orange-600 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md animate-pulse">
                            New Order
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-slate-600 flex items-center gap-1.5">
                        <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        {order.customerName}
                      </p>
                    </div>

                    {/* Column 2: Items List */}
                    <div className="w-full lg:flex-1 bg-slate-50 rounded-xl p-4 border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Order Items</p>
                      <div className="space-y-1.5">
                        {order.items.map(item => (
                          <p key={item.id} className="text-sm text-slate-700 line-clamp-1">
                            <span className="font-bold text-orange-500 mr-2">{item.quantity}x</span> 
                            {item.menuItemName}
                          </p>
                        ))}
                      </div>
                    </div>

                    {/* Column 3: Totals & Actions */}
                    <div className="w-full lg:w-48 flex flex-row lg:flex-col justify-between items-center lg:items-end gap-4 shrink-0">
                      <div className="text-left lg:text-right">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Order Total</p>
                        <p className="font-black text-xl text-slate-900">₹{order.totalAmount.toFixed(2)}</p>
                      </div>
                      
                      {order.status === 'Pending' && (
                        <div className="flex gap-2 w-full lg:w-auto">
                          <button onClick={() => handleCancelOrder(order.id)} className="flex-1 lg:flex-none bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors">Decline</button>
                          <button onClick={() => handleAcceptOrder(order.id)} className="flex-1 lg:flex-none bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-xl text-sm font-bold shadow-sm transition-colors">Accept</button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- EARNINGS TAB --- */}
        {activeTab === 'earnings' && (
          <div className="space-y-8 animate-fade-in">
            {/* Summary Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-sm shadow-sm">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Net Earnings</h3>
              <p className="text-4xl font-black text-slate-900 mt-2">₹{totalEarnings.toFixed(2)}</p>
              <p className="text-sm font-medium text-slate-400 mt-6 pt-4 border-t border-slate-100">Calculated after standard delivery partner fees (₹40/order).</p>
            </div>

            {/* Earnings History Table/List */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Earnings History</h3>
              {completedOrders.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
                  <p className="text-sm font-medium text-slate-500">No completed orders yet.</p>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  {completedOrders.map(order => (
                    <div key={order.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-5 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-slate-900">Order #{order.id}</h4>
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded border border-emerald-100">Delivered</span>
                        </div>
                        <p className="text-sm text-slate-500 flex items-center gap-1.5">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                          {order.customerName}
                        </p>
                      </div>
                      <div className="text-left sm:text-right w-full sm:w-auto flex flex-row sm:flex-col justify-between sm:justify-start">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5 hidden sm:block">Net Payout</p>
                          <p className="font-black text-emerald-600 text-lg sm:text-xl">+₹{(order.totalAmount - 40).toFixed(2)}</p>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Customer Paid: ₹{order.totalAmount.toFixed(2)}</p>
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
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-sm shadow-sm flex justify-between items-center">
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Average Rating</h3>
                <p className="text-4xl font-black text-slate-900 mt-2">{averageRating} <span className="text-2xl text-slate-300 font-normal">/ 5</span></p>
              </div>
              <span className="text-4xl text-orange-400">★</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {reviewedOrders.length === 0 ? (
                <p className="text-sm font-medium text-slate-500">No reviews have been submitted yet.</p>
              ) : (
                reviewedOrders.map(order => (
                  <div key={order.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="font-bold text-slate-900 block">{order.customerName}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Order #{order.id}</span>
                      </div>
                      {renderStars(order.restaurantRating)}
                    </div>
                    {order.restaurantFeedback ? (
                      <p className="text-sm text-slate-700 mt-3 leading-relaxed">"{order.restaurantFeedback}"</p>
                    ) : (
                      <p className="text-sm text-slate-400 mt-3 italic">No written feedback provided.</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}