import React from 'react';
import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div className="flex-1 bg-gray-50 pb-20">
      
      {/* Hero Section */}
      <div className="bg-gray-900 text-white py-20 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">
            Revolutionizing Food Delivery in <span className="text-orange-500">Amravati</span>
          </h1>
          <p className="text-lg text-gray-400 leading-relaxed font-medium">
            BiteNow is a full-stack, hyper-local food delivery platform designed to connect hungry customers with top-rated local restaurants and fast delivery partners—all in one seamless ecosystem.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 space-y-24">
        
        {/* Developer Info */}
        <div className="bg-white rounded-[3rem] p-8 md:p-12 border border-gray-100 shadow-xl shadow-gray-200/40 text-center max-w-4xl mx-auto">
          <h2 className="text-sm font-black text-orange-500 uppercase tracking-widest mb-2">The Developer</h2>
          <h3 className="text-3xl font-black text-gray-900 mb-4">Built by Gitesh Pawar</h3>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            BiteNow was developed from the ground up as a comprehensive technical demonstration. 
            The architecture utilizes an ASP.NET Core API with Entity Framework backend, seamlessly paired with a responsive React and Tailwind CSS frontend.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <span className="bg-gray-100 text-gray-800 px-4 py-2 rounded-xl text-sm font-bold">React.js</span>
            <span className="bg-gray-100 text-gray-800 px-4 py-2 rounded-xl text-sm font-bold">Tailwind CSS</span>
            <span className="bg-gray-100 text-gray-800 px-4 py-2 rounded-xl text-sm font-bold">ASP.NET Core</span>
            <span className="bg-gray-100 text-gray-800 px-4 py-2 rounded-xl text-sm font-bold">Entity Framework</span>
            <span className="bg-gray-100 text-gray-800 px-4 py-2 rounded-xl text-sm font-bold">SQLite</span>
          </div>
        </div>

        {/* Workflow Section */}
        <div>
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-gray-900">How BiteNow Works</h2>
            <p className="text-gray-500 mt-2">A synchronized four-part workflow ensuring hot food, happy restaurants, and paid delivery partners.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 bg-orange-100 text-orange-600 font-black text-6xl opacity-20 -m-4 transition-transform group-hover:scale-110">1</div>
              <div className="text-4xl mb-4 relative z-10">👤</div>
              <h4 className="text-xl font-black text-gray-900 mb-2 relative z-10">The Customer</h4>
              <p className="text-sm text-gray-600 relative z-10">
                Browses local restaurants, builds a cart, and places an order. Funds are securely deducted from their digital BiteNow Wallet, and they can track the order status live.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 bg-orange-100 text-orange-600 font-black text-6xl opacity-20 -m-4 transition-transform group-hover:scale-110">2</div>
              <div className="text-4xl mb-4 relative z-10">🏪</div>
              <h4 className="text-xl font-black text-gray-900 mb-2 relative z-10">The Restaurant</h4>
              <p className="text-sm text-gray-600 relative z-10">
                Receives the order instantly on their dashboard. They accept the order, prepare the food, and manage their live menu stock. Earnings are calculated upon delivery.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 bg-orange-100 text-orange-600 font-black text-6xl opacity-20 -m-4 transition-transform group-hover:scale-110">3</div>
              <div className="text-4xl mb-4 relative z-10">🛵</div>
              <h4 className="text-xl font-black text-gray-900 mb-2 relative z-10">Delivery Partner</h4>
              <p className="text-sm text-gray-600 relative z-10">
                Sees accepted orders in their hub. They claim a delivery, pick up the food, and mark it delivered at the customer's location—earning a flat ₹40.00 fee per trip.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 bg-orange-100 text-orange-600 font-black text-6xl opacity-20 -m-4 transition-transform group-hover:scale-110">4</div>
              <div className="text-4xl mb-4 relative z-10">💻</div>
              <h4 className="text-xl font-black text-gray-900 mb-2 relative z-10">The Admin</h4>
              <p className="text-sm text-gray-600 relative z-10">
                Oversees the entire ecosystem via a master dashboard. They manage restaurant accounts, monitor user data, and review customer feedback to maintain quality.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-orange-500 rounded-[3rem] p-12 text-center text-white shadow-xl shadow-orange-500/20">
          <h2 className="text-3xl font-black mb-4">Ready to taste the experience?</h2>
          <Link to="/" className="inline-block bg-white text-orange-600 font-black px-8 py-4 rounded-xl shadow-md hover:scale-105 transition-transform">
            Explore Restaurants
          </Link>
        </div>

      </div>
    </div>
  );
}