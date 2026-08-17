import React, { useState, useEffect } from 'react';
import { fetchRestaurantOrders } from '../services/api';

export default function RestaurantCard({ restaurant, onSelect }) {
  const isClosed = !restaurant.isOpen;
  
  const [rating, setRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false); // Added for interactivity

  useEffect(() => {
    let isMounted = true; // Cleanup to prevent memory leaks

    fetchRestaurantOrders(restaurant.id)
      .then(orders => {
        if (!isMounted) return;
        const reviewedOrders = orders.filter(o => o.status === 'Delivered' && o.restaurantRating > 0);
        
        if (reviewedOrders.length > 0) {
          const avg = reviewedOrders.reduce((sum, o) => sum + o.restaurantRating, 0) / reviewedOrders.length;
          setRating(avg.toFixed(1));
          setReviewCount(reviewedOrders.length);
        }
      })
      .catch(err => console.error("Failed to fetch ratings for", restaurant.name, err));

    return () => { isMounted = false; };
  }, [restaurant.id]);

  // Handle keyboard navigation for accessibility
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!isClosed) onSelect();
    }
  };

  return (
    <div 
      role="button"
      tabIndex={isClosed ? -1 : 0}
      onClick={isClosed ? undefined : onSelect}
      onKeyDown={handleKeyDown}
      className={`group bg-white rounded-3xl border border-slate-200/60 overflow-hidden transition-all duration-300 flex flex-col relative focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 ${
        isClosed 
          ? 'opacity-75 grayscale-[0.8] cursor-not-allowed'
          : 'hover:border-orange-200 hover:shadow-xl hover:shadow-orange-900/5 cursor-pointer hover:-translate-y-1'
      }`}
    >
      
      {/* Elegant "Closed" Overlay */}
      {isClosed && (
        <div className="absolute inset-0 z-20 bg-slate-900/10 backdrop-blur-[2px] flex items-center justify-center">
          <div className="bg-slate-900/90 text-white font-semibold px-5 py-2.5 rounded-full text-sm tracking-wide shadow-xl backdrop-blur-md">
            Currently Closed
          </div>
        </div>
      )}

      {/* Image Container with inner padding (Modern App Look) */}
      <div className="h-56 relative overflow-hidden m-2 rounded-[1.25rem] bg-slate-100">
        {restaurant.imageUrl ? (
          <>
            <img 
              src={restaurant.imageUrl} 
              alt={`View menu for ${restaurant.name}`} 
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" 
            />
            {/* Subtle gradient to ensure badge readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-transparent pointer-events-none" />
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 animate-pulse">
            {/* SVG Placeholder */}
            <svg className="w-8 h-8 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm font-medium">No Image</span>
          </div>
        )}
        
        {/* Top Left: Status Badge */}
        <div className="absolute top-3 left-3 z-10">
          <span className={`px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm backdrop-blur-md flex items-center gap-1.5 ${
            restaurant.isOpen ? 'bg-white/95 text-slate-800' : 'bg-white/90 text-red-600'
          }`}>
            <span className={`w-2 h-2 rounded-full ${restaurant.isOpen ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
            {restaurant.isOpen ? 'OPEN' : 'CLOSED'}
          </span>
        </div>

        {/* Top Right: Interactive Favorite Button */}
        <button 
          onClick={(e) => {
            e.stopPropagation(); // Prevents clicking the heart from opening the restaurant
            setIsLiked(!isLiked);
          }}
          className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 shadow-sm backdrop-blur-md text-slate-400 hover:text-red-500 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500"
          aria-label={isLiked ? "Remove from favorites" : "Add to favorites"}
        >
          <svg className={`w-4 h-4 transition-transform ${isLiked ? 'fill-red-500 text-red-500 scale-110' : 'scale-100'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>
      
      {/* Content Area */}
      <div className="p-5 flex flex-col flex-1">
        
        {/* Title and Rating Row */}
        <div className="flex justify-between items-start mb-1 gap-3">
          <h3 className="text-xl font-bold text-slate-900 tracking-tight leading-tight line-clamp-1">
            {restaurant.name}
          </h3>
          
          {/* Refined Rating Badge */}
          {reviewCount > 0 ? (
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-1 rounded-lg shrink-0">
              <svg className="w-3.5 h-3.5 text-orange-500 fill-orange-500" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="font-bold text-slate-700 text-sm">{rating}</span>
              <span className="text-[11px] font-medium text-slate-400">({reviewCount})</span>
            </div>
          ) : (
            <div className="bg-orange-50 border border-orange-100 px-2 py-1 rounded-lg shrink-0">
              <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider">New</span>
            </div>
          )}
        </div>

        <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed flex-1">
          {restaurant.description || `${restaurant.cuisine} • ${restaurant.address}`}
        </p>
        
        {/* Action Button */}
        <button 
          disabled={isClosed}
          tabIndex={-1} // Prevent double tabbing since the card itself is focusable
          className={`w-full mt-5 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
            !isClosed 
              ? 'bg-slate-50 text-slate-800 border border-slate-200 group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-500 active:scale-[0.98]' 
              : 'bg-slate-50 text-slate-400 border border-slate-100 cursor-not-allowed'
          }`}
        >
          {!isClosed ? 'Explore Menu' : 'Unavailable'}
        </button>
      </div>
    </div>
  );
}