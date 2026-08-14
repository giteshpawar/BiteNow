import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Auth from './pages/Auth';
import MenuModal from './components/MenuModal';
import CartDrawer from './components/CartDrawer';

function App() {
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    // BrowserRouter enables URL routing across the app
    <BrowserRouter>
      <Layout onOpenCart={() => setIsCartOpen(true)}>
        
        {/* The Routes switch out the page content based on the URL */}
        <Routes>
          <Route path="/" element={<Home onSelectRestaurant={setSelectedRestaurant} />} />
          <Route path="/auth" element={<Auth />} />
        </Routes>

        {/* Global Overlays (Modals & Drawers remain accessible everywhere) */}
        {selectedRestaurant && (
          <MenuModal 
            restaurant={selectedRestaurant} 
            onClose={() => setSelectedRestaurant(null)} 
          />
        )}

        <CartDrawer 
          isOpen={isCartOpen} 
          onClose={() => setIsCartOpen(false)} 
        />
        
      </Layout>
    </BrowserRouter>
  );
}

export default App;