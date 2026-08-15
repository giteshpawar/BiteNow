import React, { useState, useEffect } from 'react';
import { fetchRestaurants } from '../services/api';
import RestaurantCard from '../components/RestaurantCard';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate(); // <-- 1. Initialize navigate here!
  
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRestaurants()
      .then(data => { setRestaurants(data); setLoading(false); })
      .catch(err => { console.error(err); setLoading(false); });
  }, []);

  return (
    <main className="w-full pb-20">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 text-center">
        <h1 className="text-5xl md:text-6xl font-black text-gray-900 tracking-tight mb-6">
          Craving something <span className="text-orange-500">delicious?</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-500 font-medium max-w-2xl mx-auto">
          Discover the best food in Amravati, crafted by top chefs and delivered fresh to your door.
        </p>
      </div>

      {/* Restaurant Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex justify-between items-end mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Local Favorites</h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 animate-pulse">
            {[1, 2, 3].map(n => (
              <div key={n} className="bg-gray-50 h-80 rounded-[2rem] border border-gray-100"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {restaurants.map(restaurant => {
              const isClosed = restaurant.isOpen === false;

              return (
                <RestaurantCard 
                  key={restaurant.id} 
                  restaurant={restaurant} 
                  onSelect={() => {
                    if (isClosed) {
                      alert("This restaurant is currently closed and not accepting orders.");
                      return;
                    }
                    // <-- 2. Navigate to the new Menu Page URL!
                    navigate(`/restaurant/${restaurant.id}`); 
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}