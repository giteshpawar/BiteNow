import React from 'react';
import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div className="flex-1 bg-slate-50 min-h-screen font-sans pb-20">
      
      {/* Hero Section */}
      <div className="bg-white border-b border-slate-200 py-24 px-4 sm:px-6 lg:px-8 text-center shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-orange-500"></div>
        <div className="max-w-3xl mx-auto space-y-6 relative z-10">
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
            Revolutionizing Food Delivery in <span className="text-orange-500">INDIA</span>
          </h1>
          <p className="text-lg text-slate-500 leading-relaxed font-medium max-w-2xl mx-auto">
            BiteNow is a full-stack, hyper-local food delivery platform designed to connect hungry customers with top-rated local restaurants and fast delivery partners—all in one seamless ecosystem.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 space-y-20">
        
        {/* Developer Info */}
        <div className="bg-white rounded-3xl p-8 md:p-12 border border-slate-200 shadow-sm text-center max-w-4xl mx-auto hover:shadow-md transition-shadow">
          <span className="text-[10px] font-bold text-orange-600 bg-orange-50 border border-orange-100 uppercase tracking-widest px-3 py-1.5 rounded-md mb-4 inline-block">The Developer</span>
          <h3 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">Built by Gitesh Pawar</h3>
          <p className="text-slate-500 mb-8 max-w-2xl mx-auto font-medium leading-relaxed">
            BiteNow was developed from the ground up as a comprehensive technical demonstration. 
            The architecture utilizes an ASP.NET Core API with Entity Framework backend, seamlessly paired with a responsive React and Tailwind CSS frontend.
          </p>
          
          {/* Tech Stack Pills */}
          <div className="flex flex-wrap justify-center gap-2.5">
            {['React.js', 'Tailwind CSS', 'ASP.NET Core', 'Entity Framework', 'SQLite'].map(tech => (
              <span key={tech} className="bg-slate-50 border border-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-bold shadow-sm">
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Workflow Section */}
        <div>
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">How BiteNow Works</h2>
            <p className="text-slate-500 mt-2 font-medium">A synchronized four-part workflow ensuring hot food, happy restaurants, and paid delivery partners.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Step 1: Customer */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:border-orange-300 hover:shadow-md transition-all group">
              <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center mb-6 border border-orange-100 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">The Customer</h4>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Browses local restaurants, builds a cart, and places an order. Funds are securely deducted from their digital BiteNow Wallet.
              </p>
            </div>

            {/* Step 2: Restaurant */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:border-orange-300 hover:shadow-md transition-all group">
              <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center mb-6 border border-orange-100 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">The Restaurant</h4>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Receives the order instantly on their dashboard. They accept the order, prepare the food, and manage their live menu stock.
              </p>
            </div>

            {/* Step 3: Delivery */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:border-orange-300 hover:shadow-md transition-all group">
              <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center mb-6 border border-orange-100 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">Delivery Partner</h4>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Sees accepted orders in their hub. They claim a delivery, pick up the food, and mark it delivered at the customer's location.
              </p>
            </div>

            {/* Step 4: Admin */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:border-orange-300 hover:shadow-md transition-all group">
              <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center mb-6 border border-orange-100 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">The Admin</h4>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Oversees the entire ecosystem via a master dashboard. They manage accounts, monitor data, and review customer feedback.
              </p>
            </div>

          </div>
        </div>

        {/* Call to Action */}
        <div className="bg-slate-900 rounded-3xl p-10 md:p-14 text-center shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-orange-500"></div>
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-orange-500 rounded-full blur-[80px] opacity-20"></div>
          
          <div className="relative z-10">
            <h2 className="text-3xl font-bold text-white mb-3 tracking-tight">Ready to taste the experience?</h2>
            <p className="text-slate-400 font-medium mb-8 max-w-xl mx-auto">Join the platform as a customer, partner, or explore the local restaurants available in your area today.</p>
            <Link 
              to="/" 
              className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-3.5 rounded-xl shadow-md transition-all active:scale-[0.98]"
            >
              Explore Restaurants
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}