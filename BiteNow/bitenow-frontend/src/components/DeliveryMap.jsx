import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css'; // CRITICAL: Leaflet CSS

// Default center: Amravati, Maharashtra
const amravatiCenter = { lat: 20.9320, lng: 77.7523 };

// Create our custom scooter icon
const scooterIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/2972/2972185.png",
  iconSize: [40, 40],
  iconAnchor: [20, 20], // Centers the icon perfectly on the coordinate
});

export default function DeliveryMap({ orderStatus }) {
  const [markerPosition, setMarkerPosition] = useState(amravatiCenter);

  // Simulate the delivery boy moving on the map
  useEffect(() => {
    if (orderStatus !== 'OutForDelivery') return;

    const interval = setInterval(() => {
      setMarkerPosition((prev) => ({
        lat: prev.lat + (Math.random() * 0.0005 - 0.0002), // Tiny random movements
        lng: prev.lng + (Math.random() * 0.0005 - 0.0002)
      }));
    }, 3000); // Moves every 3 seconds

    return () => clearInterval(interval);
  }, [orderStatus]);

  return (
    <div className="w-full h-[250px] rounded-[1.5rem] overflow-hidden border-2 border-orange-200 shadow-inner relative z-0">
      
      {/* Tracker Status Badge */}
      <div className="absolute top-4 left-4 z-[1000] bg-white/90 backdrop-blur px-3 py-1.5 rounded-xl shadow-md flex items-center gap-2 pointer-events-none">
        <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
        <span className="text-xs font-black text-gray-900 uppercase tracking-widest">Live GPS Tracker</span>
      </div>
      
      {/* Leaflet Map Component */}
      <MapContainer 
        center={[markerPosition.lat, markerPosition.lng]} 
        zoom={15} 
        scrollWheelZoom={false}
        zoomControl={false} // Hiding default zoom controls for a cleaner look
        style={{ height: '100%', width: '100%', zIndex: 1 }}
      >
        {/* OpenStreetMap Tiles (100% Free) */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Delivery Boy Marker */}
        <Marker 
          position={[markerPosition.lat, markerPosition.lng]} 
          icon={scooterIcon} 
        />
      </MapContainer>

    </div>
  );
}