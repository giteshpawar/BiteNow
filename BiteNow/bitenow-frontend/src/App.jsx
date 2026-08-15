import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Layout & Global Components
import Layout from './components/Layout';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Auth from './pages/Auth';
import RestaurantAuth from './pages/RestaurantAuth';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import MyOrders from './pages/MyOrders';
import DeliveryDashboard from './pages/DeliveryDashboard';
import DeliveryAuth from './pages/DeliveryAuth';
import CustomerProfile from './pages/CustomerProfile';
import RestaurantProfile from './pages/RestaurantProfile';
import MenuPage from './pages/MenuPage';
import About from './pages/About';
import Contact from './pages/Contact';

function App() {
  // We removed selectedRestaurant state because we now use URL routing for the Menu!
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <BrowserRouter>
      <Layout onOpenCart={() => setIsCartOpen(true)}>
        
        {/* All routes should live inside a single <Routes> block */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/partner" element={<RestaurantAuth />} />
          <Route path="/dashboard" element={<Dashboard />} /> 
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/orders" element={<MyOrders />} />
          <Route path="/delivery-dashboard" element={<DeliveryDashboard />} />
          <Route path="/delivery-auth" element={<DeliveryAuth />} />
          <Route path="/profile" element={<CustomerProfile />} />
          <Route path="/restaurant-profile" element={<RestaurantProfile />} />
          <Route path="/about" element={<About />} />
<Route path="/contact" element={<Contact />} />
          
          {/* Dynamic route for the new Menu Page */}
          <Route path="/restaurant/:id" element={<MenuPage />} />
        </Routes>

        {/* Global Drawers & Footers */}
        <CartDrawer 
          isOpen={isCartOpen} 
          onClose={() => setIsCartOpen(false)} 
        />
        <Footer />

      </Layout>
    </BrowserRouter>
  );
}

export default App;