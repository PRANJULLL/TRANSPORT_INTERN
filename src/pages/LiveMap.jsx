import React, { useState, useEffect } from 'react';
import API from '../services/api';
import useSocket from '../hooks/useSocket';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation, Loader2, Play, Sparkles, Compass } from 'lucide-react';

// Custom Map center update hook
const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
};

// Custom premium SVG DivIcons for markers
const createPulsingDotIcon = (color) => {
  return L.divIcon({
    html: `
      <div class="relative flex items-center justify-center">
        <div class="absolute w-6 h-6 rounded-full bg-${color}-500/35 animate-ping"></div>
        <div class="w-3.5 h-3.5 rounded-full bg-${color}-500 border border-white shadow-lg"></div>
      </div>
    `,
    className: 'custom-leaflet-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const createTruckIcon = () => {
  return L.divIcon({
    html: `
      <div class="relative p-2 bg-blue-600 border-2 border-white rounded-xl text-white shadow-xl flex items-center justify-center animate-bounce">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-truck"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M19 18h2a1 1 0 0 0 1-1v-5.14a1 1 0 0 0-.29-.7L18.5 8.5a1 1 0 0 0-.7-.3H14"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
      </div>
    `,
    className: 'custom-leaflet-truck',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

export const LiveMap = () => {
  const [activeShipments, setActiveShipments] = useState([]);
  const [selectedShipmentId, setSelectedShipmentId] = useState('');
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchActiveShipments = async () => {
    try {
      setLoading(true);
      const res = await API.get('/shipments');
      if (res.data.success) {
        // Filter for In Transit or Assigned shipments
        const filtered = res.data.data.filter(s => s.status === 'In Transit' || s.status === 'Assigned' || s.status === 'Delayed');
        setActiveShipments(filtered);
        if (filtered.length > 0) {
          setSelectedShipmentId(filtered[0]._id);
          setSelectedShipment(filtered[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveShipments();
  }, []);

  // Set up socket receiver callbacks
  const handleGpsUpdate = (data) => {
    console.log('[Socket GPS event]:', data);
    setActiveShipments((prevList) => {
      const updated = prevList.map((s) => {
        if (s._id === data.shipmentId) {
          // Update status & current coordinate index
          const nextShipment = { ...s, status: data.status, currentCoordinateIndex: data.currentIndex };
          if (selectedShipmentId === data.shipmentId) {
            setSelectedShipment(nextShipment);
          }
          return nextShipment;
        }
        return s;
      });
      return updated;
    });
  };

  useSocket(handleGpsUpdate, null);

  const handleSelectChange = (e) => {
    const sId = e.target.value;
    setSelectedShipmentId(sId);
    const shipment = activeShipments.find(s => s._id === sId);
    setSelectedShipment(shipment || null);
  };

  // Get current position coordinates for the truck marker
  const getTruckPosition = () => {
    if (!selectedShipment || !selectedShipment.routePath) return null;
    const index = selectedShipment.currentCoordinateIndex || 0;
    return selectedShipment.routePath[index] || selectedShipment.pickupLocation;
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center space-x-2 text-textSecondary">
        <Loader2 className="animate-spin text-accent" />
        <span>Synchronizing live GPS radar feeds...</span>
      </div>
    );
  }

  const truckPos = getTruckPosition();
  const mapCenter = truckPos ? [truckPos.lat, truckPos.lng] : [28.6139, 77.2090]; // Delhi fallback

  return (
    <div className="space-y-6 select-none h-[calc(100vh-8.5rem)] flex flex-col">
      {/* Selector and stats header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-bgSecondary/60 p-4 border border-gray-700/20 rounded-2xl">
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <Compass className="text-accent shrink-0" size={24} />
          <div className="w-full">
            <label className="block text-[10px] uppercase font-bold text-textSecondary mb-1">Observe Active Dispatch</label>
            <select
              className="w-full md:w-64 glass-input py-1 px-3 text-xs bg-slate-900 border-gray-800"
              value={selectedShipmentId}
              onChange={handleSelectChange}
            >
              {activeShipments.length === 0 ? (
                <option value="">No Active Dispatches Detected</option>
              ) : (
                activeShipments.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.shipmentId} ({s.pickupLocation.name.split(',')[0]} ➔ {s.destination.name.split(',')[0]})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {selectedShipment && (
          <div className="flex space-x-6 text-xs text-textSecondary w-full md:w-auto justify-between md:justify-end">
            <div>
              <span>Status:</span>
              <strong className="block text-success mt-0.5 uppercase">{selectedShipment.status}</strong>
            </div>
            <div>
              <span>Transport:</span>
              <strong className="block text-white mt-0.5">{selectedShipment.vehicle?.vehicleNumber || 'Pending'}</strong>
            </div>
            <div>
              <span>Operator:</span>
              <strong className="block text-white mt-0.5">{selectedShipment.driver?.name || 'Pending'}</strong>
            </div>
            {selectedShipment.status === 'In Transit' && (
              <div>
                <span>GPS Progress:</span>
                <strong className="block text-accent mt-0.5">
                  {selectedShipment.currentCoordinateIndex || 0} / {selectedShipment.routePath ? selectedShipment.routePath.length - 1 : 0} pings
                </strong>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Map Container */}
      <div className="flex-1 min-h-0 relative rounded-2xl overflow-hidden border border-gray-850">
        {selectedShipment ? (
          <MapContainer 
            center={mapCenter} 
            zoom={12} 
            scrollWheelZoom={true}
          >
            {/* OpenStreetMap Dark Style Tiles */}
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            <RecenterMap center={mapCenter} />

            {/* Pickup Marker */}
            <Marker 
              position={[selectedShipment.pickupLocation.lat, selectedShipment.pickupLocation.lng]}
              icon={createPulsingDotIcon('blue')}
            >
              <Popup>
                <div className="text-xs text-slate-800">
                  <strong>Pickup Depot:</strong><br />
                  {selectedShipment.pickupLocation.name}
                </div>
              </Popup>
            </Marker>

            {/* Destination Marker */}
            <Marker 
              position={[selectedShipment.destination.lat, selectedShipment.destination.lng]}
              icon={createPulsingDotIcon('red')}
            >
              <Popup>
                <div className="text-xs text-slate-800">
                  <strong>Destination Depot:</strong><br />
                  {selectedShipment.destination.name}
                </div>
              </Popup>
            </Marker>

            {/* Truck Sim Marker */}
            {truckPos && (
              <Marker 
                position={[truckPos.lat, truckPos.lng]}
                icon={createTruckIcon()}
              >
                <Popup>
                  <div className="text-xs text-slate-800">
                    <strong>Transit Cargo Unit:</strong><br />
                    Vehicle: {selectedShipment.vehicle?.vehicleNumber}<br />
                    Status: {selectedShipment.status}
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Route Path Polyline */}
            {selectedShipment.routePath && (
              <Polyline 
                positions={selectedShipment.routePath.map(pt => [pt.lat, pt.lng])}
                color="#2563eb"
                weight={4}
                opacity={0.8}
                dashArray="10, 10"
              />
            )}
          </MapContainer>
        ) : (
          <div className="absolute inset-0 bg-[#0f172a] border border-gray-800 rounded-2xl flex flex-col items-center justify-center text-textSecondary text-xs">
            <Navigation size={48} className="text-gray-700 animate-pulse mb-3" />
            <p>No active logistics transits detected.</p>
            <p className="mt-1 text-[10px]">Create or assign a shipment order, and transition it to "In Transit".</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveMap;
