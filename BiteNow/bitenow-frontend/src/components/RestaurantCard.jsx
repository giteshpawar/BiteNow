import React from 'react';

export default function RestaurantCard({ restaurant, onSelect }) {
  return (
    <div className="group bg-white rounded-[2rem] shadow-sm hover:shadow-2xl hover:shadow-orange-500/10 border border-gray-100 overflow-hidden cursor-pointer transition-all duration-500 flex flex-col">
      <div className="h-60 bg-gray-50 relative overflow-hidden m-2 rounded-[1.5rem]">
        {restaurant.imageUrl ? (
          <img 
            src={restaurant.imageUrl} 
            alt={restaurant.name} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
        )}
        
        <div className="absolute top-4 left-4">
          <span className={`px-4 py-2 rounded-xl text-xs font-black shadow-lg backdrop-blur-md ${
            restaurant.isOpen ? 'bg-white/95 text-gray-900' : 'bg-white/95 text-red-500'
          }`}>
            {restaurant.isOpen ? '🟢 OPEN' : '🔴 CLOSED'}
          </span>
        </div>
      </div>
      
      <div className="p-6 flex flex-col flex-1">
        <h3 className="text-2xl font-bold text-gray-900 mb-2 tracking-tight">{restaurant.name}</h3>
        <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed flex-1">{restaurant.description}</p>
        
        <button 
          onClick={onSelect}
          disabled={!restaurant.isOpen}
          className={`w-full mt-6 py-4 rounded-2xl font-bold text-base transition-all duration-300 active:scale-[0.98] ${
            restaurant.isOpen 
              ? 'bg-gray-50 text-gray-900 group-hover:bg-orange-500 group-hover:text-white' 
              : 'bg-gray-50 text-gray-300 cursor-not-allowed'
          }`}
        >
          {restaurant.isOpen ? 'Explore Menu' : 'Unavailable'}
        </button>
      </div>
    </div>
  );
}