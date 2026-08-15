import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchRestaurantById } from '../services/api';
import { useCart } from '../context/CartContext';

export default function MenuPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Filter & Sort States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('default'); // 'default', 'price_asc', 'price_desc'

  useEffect(() => {
    fetchRestaurantById(id)
      .then(data => { setRestaurant(data); setLoading(false); })
      .catch(err => { console.error(err); setLoading(false); });
  }, [id]);

  if (loading) return <div className="p-12 text-center text-gray-500 font-bold">Loading Menu...</div>;
  if (!restaurant) return <div className="p-12 text-center text-red-500 font-bold">Restaurant not found!</div>;

  // Extract unique categories from menu items
  const categories = ['All', ...new Set(restaurant.menuItems?.map(item => item.category).filter(Boolean))];

  // Apply Search, Filter, and Sort
  let filteredItems = restaurant.menuItems?.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }) || [];

  if (sortOrder === 'price_asc') {
    filteredItems.sort((a, b) => a.price - b.price);
  } else if (sortOrder === 'price_desc') {
    filteredItems.sort((a, b) => b.price - a.price);
  }

  return (
    <div className="flex-1 bg-gray-50 pb-20">
      
      {/* Restaurant Hero Section */}
      <div className="bg-gray-900 text-white relative">
        <div className="absolute inset-0 overflow-hidden">
          {restaurant.imageUrl ? (
            <img src={restaurant.imageUrl} alt={restaurant.name} className="w-full h-full object-cover opacity-40" />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-gray-800 to-gray-900"></div>
          )}
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <button onClick={() => navigate(-1)} className="mb-6 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors">
            ← Back
          </button>
          <div className="flex items-center gap-3 mb-3">
            <span className={`px-3 py-1 text-xs font-black uppercase rounded-lg shadow-sm ${restaurant.isOpen ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
              {restaurant.isOpen ? 'Open Now' : 'Closed'}
            </span>
            <span className="bg-orange-500 text-white px-3 py-1 text-xs font-black uppercase rounded-lg shadow-sm">{restaurant.cuisine}</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-2">{restaurant.name}</h1>
          <p className="text-gray-300 font-medium max-w-xl">{restaurant.address}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Search, Filter, and Sort Controls */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between sticky top-24 z-30">
          
          <div className="relative w-full md:w-96">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            <input 
              type="text" 
              placeholder="Search for dishes..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:border-orange-500 outline-none font-medium"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
            {categories.map(cat => (
              <button 
                key={cat} 
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-bold transition-colors ${selectedCategory === cat ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-200'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="w-full md:w-auto shrink-0">
            <select 
              value={sortOrder} 
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-bold text-gray-700 outline-none focus:border-orange-500 cursor-pointer"
            >
              <option value="default">Sort by: Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

        </div>

        {/* Menu Items Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
            <span className="text-6xl mb-4 block">🍽️</span>
            <h3 className="text-xl font-bold text-gray-900">No items found</h3>
            <p className="text-gray-500 text-sm mt-2">Try adjusting your search or category filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map(item => (
              <div key={item.id} className="bg-white rounded-[2rem] border border-gray-100 p-4 shadow-sm hover:shadow-md transition-shadow flex gap-4">
                
                <div className="w-28 h-28 shrink-0 bg-gray-100 rounded-2xl overflow-hidden">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl">🍲</div>
                  )}
                </div>

                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-black text-gray-900 text-base leading-tight">{item.name}</h4>
                      {item.category && <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded uppercase tracking-wider ml-2 shrink-0">{item.category}</span>}
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2">{item.description}</p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-black text-gray-900 text-lg">₹{item.price.toFixed(2)}</span>
                    <button 
  onClick={() => addToCart(restaurant, item)}
  disabled={!restaurant.isOpen || item.isAvailable === false}
  className="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-black px-4 py-2 rounded-xl text-xs transition-colors"
>
  {item.isAvailable === false ? 'Out of Stock' : !restaurant.isOpen ? 'Closed' : 'Add +'}
</button>
                    
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}