import React from 'react';
import { useCart } from '../context/CartContext';

export default function MenuModal({ restaurant, onClose }) {
  const { cart, addToCart, removeFromCart } = useCart();
  if (!restaurant) return null;

  const getItemQuantity = (id) => cart.items.find((i) => i.id === id)?.quantity || 0;

  return (
    <div className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in">
      <div className="bg-white rounded-t-[2rem] sm:rounded-[2.5rem] w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-slide-up">
        
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-gray-100 flex justify-between items-start bg-white sticky top-0 z-10">
          <div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">{restaurant.name}</h2>
            <p className="text-sm text-gray-500 mt-2 font-medium">{restaurant.description}</p>
          </div>
          <button onClick={onClose} className="p-3 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
            ✕
          </button>
        </div>

        {/* Menu Items List */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 bg-white">
          <div className="space-y-6">
            {restaurant.menuItems?.map((item) => {
              const qty = getItemQuantity(item.id);
              return (
                <div key={item.id} className="flex gap-4 sm:gap-6 p-4 sm:p-5 rounded-[1.5rem] border border-gray-100 hover:border-orange-200 shadow-sm hover:shadow-md transition-all bg-white group">
                  
                  {/* Item Image */}
                  <div className="w-28 h-28 sm:w-36 sm:h-36 shrink-0 rounded-2xl bg-gray-50 overflow-hidden relative border border-gray-100">
                    {item.imageUrl ? (
                      <img 
                        src={item.imageUrl} 
                        alt={item.name} 
                        className="w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-110" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-gray-400 font-medium">No Image</div>
                    )}
                    <div className="absolute top-2 left-2">
                      <span className="bg-white/90 backdrop-blur text-gray-800 text-[10px] font-black px-2 py-1 rounded-lg shadow-sm">
                        {item.category}
                      </span>
                    </div>
                  </div>

                  {/* Item Details & Button */}
                  <div className="flex-1 flex flex-col justify-between py-1">
                    <div>
                      <h4 className="font-bold text-gray-900 text-lg sm:text-xl tracking-tight leading-tight">{item.name}</h4>
                      {item.description && (
                        <p className="text-sm text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="flex justify-between items-end mt-4">
                      <p className="font-black text-gray-900 text-xl">₹{item.price.toFixed(2)}</p>
                      
                      <div className="ml-4">
                        {qty === 0 ? (
                          <button 
                            onClick={() => addToCart(restaurant, item)} 
                            className="w-28 py-2.5 bg-white text-orange-600 border-2 border-gray-100 hover:border-orange-500 font-bold rounded-xl transition-all shadow-sm active:scale-95"
                          >
                            ADD
                          </button>
                        ) : (
                          <div className="flex items-center justify-between w-28 bg-orange-500 text-white rounded-xl shadow-md overflow-hidden">
                            <button onClick={() => removeFromCart(item.id)} className="px-4 py-2.5 font-bold hover:bg-orange-600 transition-colors">−</button>
                            <span className="text-sm font-bold">{qty}</span>
                            <button onClick={() => addToCart(restaurant, item)} className="px-4 py-2.5 font-bold hover:bg-orange-600 transition-colors">+</button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}