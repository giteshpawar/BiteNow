import React, { useState, useEffect } from 'react';
import { fetchRestaurantOrders } from '../services/api';

export default function RestaurantCard({ restaurant, onSelect }) {
  const isClosed = !restaurant.isOpen;
  
  // State to hold the dynamically calculated rating
  const [rating, setRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);

  useEffect(() => {
    // Fetch orders for this specific restaurant to calculate its real-time rating
    fetchRestaurantOrders(restaurant.id)
      .then(orders => {
        const reviewedOrders = orders.filter(o => o.status === 'Delivered' && o.restaurantRating > 0);
        
        if (reviewedOrders.length > 0) {
          const avg = reviewedOrders.reduce((sum, o) => sum + o.restaurantRating, 0) / reviewedOrders.length;
          setRating(avg.toFixed(1)); // Round to 1 decimal place (e.g., 4.5)
          setReviewCount(reviewedOrders.length);
        }
      })
      .catch(err => console.error("Failed to fetch ratings for", restaurant.name, err));
  }, [restaurant.id]);

  return (
    <div 
      onClick={onSelect}
      className={`group bg-white rounded-[2rem] border border-gray-100 overflow-hidden transition-all duration-500 flex flex-col relative ${
        isClosed 
          ? 'opacity-70 grayscale cursor-not-allowed'
          : 'shadow-sm hover:shadow-2xl hover:shadow-orange-500/10 cursor-pointer hover:-translate-y-1'
      }`}
    >
      
      {/* Big "Closed" Overlay */}
      {isClosed && (
        <div className="absolute inset-0 z-20 bg-black/5 backdrop-blur-[1px] flex items-center justify-center">
          <span className="bg-red-600 text-white font-black px-6 py-2.5 rounded-2xl text-sm uppercase tracking-widest shadow-2xl transform -rotate-6">
            Closed Right Now
          </span>
        </div>
      )}

      <div className="h-60 bg-gray-50 relative overflow-hidden m-2 rounded-[1.5rem]">
        {restaurant.imageUrl ? (
          <img 
            src={restaurant.imageUrl} 
            alt={restaurant.name} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold">No Image</div>
        )}
        
        {/* Status Badge */}
        <div className="absolute top-4 left-4 z-10">
          <span className={`px-4 py-2 rounded-xl text-xs font-black shadow-lg backdrop-blur-md ${
            restaurant.isOpen ? 'bg-white/95 text-gray-900' : 'bg-white/95 text-red-500'
          }`}>
            {restaurant.isOpen ? '🟢 OPEN' : '🔴 CLOSED'}
          </span>
        </div>
      </div>
      
      <div className="p-6 flex flex-col flex-1">
        
        {/* Title and Rating Badge Row */}
        <div className="flex justify-between items-start mb-2 gap-2">
          <h3 className="text-2xl font-bold text-gray-900 tracking-tight leading-none">{restaurant.name}</h3>
          
          {/* Dynamic Rating Badge */}
          {reviewCount > 0 ? (
            <div className="flex items-center gap-1 bg-yellow-50 border border-yellow-100 px-2.5 py-1 rounded-xl shrink-0">
              <span className="text-yellow-500 text-sm">★</span>
              <span className="font-black text-yellow-700 text-sm">{rating}</span>
              <span className="text-[10px] font-bold text-yellow-600/70">({reviewCount})</span>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-xl shrink-0">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">New</span>
            </div>
          )}
        </div>

        <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed flex-1 mt-1">
          {restaurant.description || `${restaurant.cuisine} • ${restaurant.address}`}
        </p>
        
        <button 
          disabled={isClosed}
          className={`w-full mt-6 py-4 rounded-2xl font-bold text-base transition-all duration-300 ${
            !isClosed 
              ? 'bg-gray-50 text-gray-900 group-hover:bg-orange-500 group-hover:text-white active:scale-[0.98]' 
              : 'bg-gray-50 text-gray-400 cursor-not-allowed'
          }`}
        >
          {!isClosed ? 'Explore Menu' : 'Unavailable'}
        </button>
      </div>
    </div>
  );
}