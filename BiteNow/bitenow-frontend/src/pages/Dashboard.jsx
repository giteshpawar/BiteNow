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

  // Form State for Adding/Editing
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
        // UPDATE EXISTING ITEM
        const updated = await updateMenuItem(restaurant.id, editingItem.id, payload);
        setMenuItems(menuItems.map(item => item.id === editingItem.id ? updated : item));
        alert('Item updated successfully!');
      } else {
        // ADD NEW ITEM
        const savedItem = await addMenuItem(restaurant.id, payload);
        setMenuItems([...menuItems, savedItem]);
        alert('Item added successfully!');
      }
      handleCancelEdit(); // Reset form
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
    // Scroll up to the form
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

  // ... (Keep existing Order / Status Handlers) ...
  const handleAcceptOrder = async (orderId) => {
    try {
      await updateOrderStatus(orderId, "Accepted");
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: "Accepted" } : o));
    } catch (err) { alert("Failed to accept order"); }
  };
  const handleCancelOrder = async (orderId) => {
    try {
      await updateOrderStatus(orderId, "Cancelled");
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: "Cancelled" } : o));
    } catch (err) { alert("Failed to cancel order"); }
  };
  const handleToggleStatus = async () => {
    if (!restaurant) return;
    try {
      const updated = await toggleRestaurantStatus(restaurant.id);
      setRestaurant(updated);
    } catch (err) { alert("Failed to update status"); }
  };

  if (loading) return <div className="p-8 text-center text-gray-500 font-bold">Loading Dashboard...</div>;

  const completedOrders = orders.filter(o => o.status === 'Delivered');
  const totalEarnings = completedOrders.reduce((sum, order) => sum + (order.totalAmount - 40), 0);
  
  const reviewedOrders = completedOrders.filter(o => o.restaurantRating > 0);
  const averageRating = reviewedOrders.length > 0 
    ? (reviewedOrders.reduce((sum, o) => sum + o.restaurantRating, 0) / reviewedOrders.length).toFixed(1) : 0;

  const renderStars = (rating) => (
    <div className="flex gap-1 text-lg">
      {[1, 2, 3, 4, 5].map(star => <span key={star} className={star <= rating ? "text-yellow-400" : "text-gray-200"}>★</span>)}
    </div>
  );

  return (
    <div className="flex-1 bg-gray-50/30 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className={`px-3 py-1 text-xs font-black uppercase rounded-full ${restaurant?.isOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {restaurant?.isOpen ? '🟢 Restaurant is OPEN' : '🔴 Restaurant is CLOSED'}
              </span>
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">{restaurant?.name || 'Dashboard'}</h1>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <button onClick={handleToggleStatus} className={`px-5 py-3 rounded-xl font-black text-xs transition-all shadow-md ${restaurant?.isOpen ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'}`}>
              {restaurant?.isOpen ? 'Switch to Offline' : 'Switch to Online'}
            </button>
            <div className="flex bg-white rounded-2xl shadow-sm border border-gray-100 p-1.5 gap-1">
              <button onClick={() => setActiveTab('orders')} className={`px-4 py-2 rounded-xl font-bold text-sm ${activeTab === 'orders' ? 'bg-orange-50 text-orange-600' : 'text-gray-500'}`}>Live Orders</button>
              <button onClick={() => setActiveTab('menu')} className={`px-4 py-2 rounded-xl font-bold text-sm ${activeTab === 'menu' ? 'bg-orange-50 text-orange-600' : 'text-gray-500'}`}>Menu</button>
              <button onClick={() => setActiveTab('earnings')} className={`px-4 py-2 rounded-xl font-bold text-sm ${activeTab === 'earnings' ? 'bg-green-50 text-green-600' : 'text-gray-500'}`}>Earnings</button>
              <button onClick={() => setActiveTab('reviews')} className={`px-4 py-2 rounded-xl font-bold text-sm ${activeTab === 'reviews' ? 'bg-yellow-50 text-yellow-600' : 'text-gray-500'}`}>Reviews</button>
            </div>
          </div>
        </div>

        {/* --- MENU TAB ENHANCED --- */}
        {activeTab === 'menu' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* ADD / EDIT FORM */}
            <div className="lg:col-span-1">
              <div className={`bg-white p-6 rounded-[2rem] shadow-xl border sticky top-32 transition-all ${editingItem ? 'border-orange-400 shadow-orange-500/10' : 'border-gray-100 shadow-gray-100/50'}`}>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black text-gray-900">{editingItem ? 'Edit Menu Item' : 'Add New Item'}</h3>
                  {editingItem && (
                    <button type="button" onClick={handleCancelEdit} className="text-xs font-bold text-gray-500 hover:text-red-500">Cancel Edit ✕</button>
                  )}
                </div>
                
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <input type="text" required placeholder="Item Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border-2 border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-orange-500" />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" required placeholder="Price (₹)" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full border-2 border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-orange-500" />
                    <select required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full border-2 border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-orange-500 bg-white">
                      <option value="">Category</option>
                      <option value="Starters">Starters</option>
                      <option value="Main">Main Course</option>
                      <option value="Breads">Breads</option>
                      <option value="Beverages">Beverages</option>
                      <option value="Desserts">Desserts</option>
                    </select>
                  </div>
                  <input type="url" placeholder="Image URL (Optional)" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="w-full border-2 border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-orange-500" />
                  <textarea required rows="2" placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border-2 border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-orange-500 resize-none" />
                  
                  {editingItem && (
                    <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
                      <input type="checkbox" id="stockStatus" checked={formData.isAvailable} onChange={e => setFormData({...formData, isAvailable: e.target.checked})} className="w-4 h-4 accent-orange-500 cursor-pointer" />
                      <label htmlFor="stockStatus" className="text-sm font-bold text-gray-700 cursor-pointer">Item is currently In Stock</label>
                    </div>
                  )}

                  <button type="submit" disabled={isSubmitting} className={`w-full text-white font-black py-4 rounded-xl transition-colors disabled:opacity-70 ${editingItem ? 'bg-orange-500 hover:bg-orange-600' : 'bg-gray-900 hover:bg-black'}`}>
                    {isSubmitting ? 'Saving...' : editingItem ? 'Save Changes' : 'Publish Item'}
                  </button>
                </form>
              </div>
            </div>

            {/* ENHANCED MENU LIST */}
            <div className="lg:col-span-2 space-y-4">
              {menuItems.map(item => (
                <div key={item.id} className={`bg-white p-5 rounded-2xl border flex flex-col sm:flex-row gap-4 items-start sm:items-center shadow-sm transition-all ${item.isAvailable === false ? 'opacity-75 grayscale-[0.5] border-red-200' : 'border-gray-100'} ${editingItem?.id === item.id ? 'ring-2 ring-orange-500' : ''}`}>
                  
                  <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden shrink-0 relative">
                    {item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-400">No Img</div>}
                    {item.isAvailable === false && (
                       <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><span className="text-[9px] font-black text-white uppercase text-center leading-tight">Out of<br/>Stock</span></div>
                    )}
                  </div>
                  
                  <div className="flex-1 w-full">
                    <div className="flex justify-between items-start">
                      <h4 className={`font-bold text-lg ${item.isAvailable === false ? 'text-gray-500 line-through decoration-red-500/50' : 'text-gray-900'}`}>{item.name}</h4>
                      <span className="font-black text-gray-900 text-lg">₹{item.price.toFixed(2)}</span>
                    </div>
                    <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded uppercase tracking-wider inline-block mt-1">{item.category}</span>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-1">{item.description}</p>
                    
                    {/* EDIT & TOGGLE BUTTONS */}
                    <div className="flex gap-2 mt-4 pt-4 border-t border-gray-50">
                      <button onClick={() => handleEditClick(item)} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg transition-colors">
                        Edit Details
                      </button>
                      <button onClick={() => handleToggleStock(item)} className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${item.isAvailable ? 'bg-red-50 hover:bg-red-100 text-red-600' : 'bg-green-50 hover:bg-green-100 text-green-600'}`}>
                        {item.isAvailable ? 'Mark Out of Stock' : 'Mark In Stock'}
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </div>
        )}

        {/* ... Keep the exact same code for Orders, Earnings, and Reviews tabs here as the last step ... */}
        {/* (Orders Tab) */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {orders.length === 0 ? <p className="text-center p-8 text-gray-500 font-bold">No active orders right now.</p> : orders.map(order => (
               <div key={order.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between gap-6">
                 <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-black text-gray-900 text-xl">Order #{order.id}</h3>
                      <span className="px-3 py-1 text-[10px] font-black uppercase rounded-lg bg-yellow-100 text-yellow-700">{order.status}</span>
                    </div>
                    <p className="font-bold text-gray-700">{order.customerName}</p>
                    <div className="space-y-1 my-3">
                      {order.items.map(item => <p key={item.id} className="text-sm text-gray-600"><span className="font-bold">{item.quantity}x</span> {item.menuItemName}</p>)}
                    </div>
                 </div>
                 <div className="text-right flex flex-col justify-between gap-2">
                    <p className="font-black text-gray-900 text-2xl">₹{order.totalAmount.toFixed(2)}</p>
                    {order.status === 'Pending' && (
                      <div className="flex flex-col gap-2">
                        <button onClick={() => handleAcceptOrder(order.id)} className="bg-orange-500 hover:bg-orange-600 text-white font-black py-2.5 px-4 rounded-xl text-xs">Accept</button>
                        <button onClick={() => handleCancelOrder(order.id)} className="bg-red-50 text-red-600 font-bold py-2 px-4 rounded-xl text-xs">Decline</button>
                      </div>
                    )}
                 </div>
               </div>
            ))}
          </div>
        )}

        {/* (Earnings Tab) */}
        {activeTab === 'earnings' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-br from-green-500 to-green-600 p-8 rounded-[2rem] shadow-lg text-white max-w-sm">
              <p className="text-green-100 font-bold uppercase tracking-widest text-xs mb-1">Total Net Earnings</p>
              <h1 className="text-5xl font-black tracking-tighter">₹{totalEarnings.toFixed(2)}</h1>
            </div>
          </div>
        )}

        {/* (Reviews Tab) */}
        {activeTab === 'reviews' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-br from-yellow-400 to-yellow-500 p-8 rounded-[2rem] shadow-lg text-white max-w-sm">
              <p className="text-yellow-100 font-bold uppercase tracking-widest text-xs mb-1">Average Rating</p>
              <h1 className="text-5xl font-black tracking-tighter">{averageRating} <span className="text-3xl">/ 5</span></h1>
            </div>
            {reviewedOrders.map(order => (
               <div key={order.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                 <div className="flex justify-between items-start mb-3">
                   <span className="font-black text-gray-900">{order.customerName}</span>
                   {renderStars(order.restaurantRating)}
                 </div>
                 <p className="text-sm text-gray-600 italic">"{order.restaurantFeedback || 'No feedback'}"</p>
               </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}