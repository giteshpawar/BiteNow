import React from 'react';
import Navbar from './Navbar';
import ScrollToTop from "../components/ScrollToTop";

export default function Layout({ children, onOpenCart }) {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 flex flex-col selection:bg-orange-100 selection:text-orange-900">
      <ScrollToTop/>
      {/* The Navbar is locked in at the top of the layout */}
      <Navbar onOpenCart={onOpenCart} />
      
      {/* The 'children' area is where your page content (like Home.jsx) will be injected */}
      <div className="flex-1 w-full flex flex-col">
        {children}
      </div>

    </div>
  );
}
