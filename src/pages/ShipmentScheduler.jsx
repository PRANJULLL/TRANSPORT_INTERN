import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { 
  CalendarRange, 
  Plus, 
  Zap, 
  MapPin, 
  Clock, 
  AlertTriangle, 
  Layers, 
  Compass, 
  Wrench,
  Gauge,
  Sparkles,
  ShieldAlert,
  Loader2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ShipmentScheduler = () => {
  const [shipments, setShipments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Selected shipment details for AI Analytics side panel
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [aiData, setAiData] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [pickupName, setPickupName] = useState('');
  const [pickupLat, setPickupLat] = useState('');
  const [pickupLng, setPickupLng] = useState('');
  const [destName, setDestName] = useState('');
  const [destLat, setDestLat] = useState('');
  const [destLng, setDestLng] = useState('');
  const [weight, setWeight] = useState('');
  const [priority, setPriority] = useState('Medium');

  // Allocation Modal states
  const [showAllocModal, setShowAllocModal] = useState(false);
  const [allocShipmentId, setAllocShipmentId] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [selectedDriver, setSelectedDriver] = useState('');

  const fetchShipments = async () => {
    try {
      setLoading(true);
      const res = await API.get('/shipments');
      if (res.data.success) {
        setShipments(res.data.data);
        if (res.data.data.length > 0 && !selectedShipment) {
          handleSelectShipment(res.data.data[0]);
        }
      }
    } catch (err) {
      setErrorMsg('Failed to query shipments queue.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllocOptions = async () => {
    try {
      const [vRes, dRes] = await Promise.all([
        API.get('/vehicles?status=Available'),
        API.get('/drivers?availability=Available'),
      ]);
      if (vRes.data.success) setVehicles(vRes.data.data);
      if (dRes.data.success) setDrivers(dRes.data.data);
    } catch (err) {
      console.error('Failed to pull allocation requirements.');
    }
  };

  useEffect(() => {
    fetchShipments();
    fetchAllocOptions();
  }, []);

  const handleSelectShipment = async (s) => {
    setSelectedShipment(s);
    if (!s.vehicle) {
      setAiData(null);
      return;
    }
    try {
      setAiLoading(true);
      const res = await API.post('/shipments/predict', {
        pickupLocation: s.pickupLocation,
        destination: s.destination,
        weight: s.weight,
        priority: s.priority,
        vehicleId: s.vehicle._id,
      });
      if (res.data.success) {
        setAiData(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  // Route presets macro
  const handlePresetSelect = (preset) => {
    if (preset === 'Noida-Gurgaon') {
      setPickupName('Noida Warehouse Sector 62');
      setPickupLat(28.6273);
      setPickupLng(77.3725);
      setDestName('Gurgaon Delivery Yard B');
      setDestLat(28.4595);
      setDestLng(77.0266);
    } else if (preset === 'CP-Delhi') {
      setPickupName('Okhla Cargo Terminal');
      setPickupLat(28.5355);
      setPickupLng(77.2631);
      setDestName('Connaught Place Depot');
      setDestLat(28.6139);
      setDestLng(77.2090);
    }
  };

  const handleCreateShipment = async (e) => {
    e.preventDefault();
    const payload = {
      pickupLocation: { name: pickupName, lat: Number(pickupLat), lng: Number(pickupLng) },
      destination: { name: destName, lat: Number(destLat), lng: Number(destLng) },
      weight: Number(weight),
      priority,
    };
    try {
      await API.post('/shipments', payload);
      setShowAddModal(false);
      fetchShipments();
    } catch (err) {
      setErrorMsg('Failed to register shipment order.');
    }
  };

  const triggerAutoAssign = async (id) => {
    try {
      const res = await API.post(`/shipments/${id}/auto-assign`);
      if (res.data.success) {
        alert(`Auto allocation successful! Machine learning score: ${res.data.vehicleScore}%`);
        fetchShipments();
        fetchAllocOptions();
        if (selectedShipment?._id === id) {
          handleSelectShipment(res.data.data);
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Auto assign failed: no available assets matched.');
    }
  };

  const openAllocModal = (sId) => {
    setAllocShipmentId(sId);
    setSelectedVehicle('');
    setSelectedDriver('');
    setShowAllocModal(true);
  };

  const handleManualAssign = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/shipments/${allocShipmentId}/assign`, {
        vehicleId: selectedVehicle,
        driverId: selectedDriver,
      });
      setShowAllocModal(false);
      fetchShipments();
      fetchAllocOptions();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Allocation assignment error.');
    }
  };

  const changeStatus = async (sId, nextStatus) => {
    try {
      await API.put(`/shipments/${sId}/status`, {
        status: nextStatus,
        remarks: `Manual dispatcher state override: ${nextStatus}`,
      });
      fetchShipments();
      fetchAllocOptions();
    } catch (err) {
      setErrorMsg('Status transition rejected.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center space-x-2 text-textSecondary">
        <Loader2 className="animate-spin text-accent" />
        <span>Parsing shipments schedules...</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 select-none">
      
      {/* Shipments List Queue */}
      <div className="xl:col-span-2 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold">Shipments Scheduling</h2>
            <p className="text-sm text-textSecondary">Dispatch dashboard, manual overrides, and algorithmic load mapping.</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 py-2 px-4 bg-accent hover:bg-blue-600 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-lg shadow-accent/15"
          >
            <Plus size={16} />
            <span>Book Order</span>
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 mb-4 rounded-xl bg-danger/10 border border-danger/25 text-danger flex items-center space-x-2 text-xs">
            <ShieldAlert size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* shipments list */}
        {shipments.length === 0 ? (
          <p className="text-center text-xs text-textSecondary py-8">No shipments queued.</p>
        ) : (
          <div className="space-y-3.5">
            {shipments.map((s) => {
              const isSelected = selectedShipment?._id === s._id;
              return (
                <div
                  key={s._id}
                  onClick={() => handleSelectShipment(s)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer text-xs ${
                    isSelected 
                      ? 'bg-accent/10 border-accent/40 shadow-md shadow-accent/5' 
                      : 'bg-bgSecondary/85 border-gray-700/20 hover:border-gray-600/35 hover:bg-bgSecondary/90'
                  }`}
                >
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-white text-sm">{s.shipmentId}</span>
                      <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                        s.priority === 'Critical' ? 'bg-danger/15 text-danger' :
                        s.priority === 'High' ? 'bg-warning/15 text-warning' : 'bg-gray-800 text-gray-400'
                      }`}>
                        {s.priority}
                      </span>
                    </div>

                    <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                      s.status === 'Delivered' ? 'bg-success/15 text-success' :
                      s.status === 'In Transit' ? 'bg-accent/15 text-accent' :
                      s.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-gray-800 text-gray-400'
                    }`}>
                      {s.status}
                    </span>
                  </div>

                  {/* Route points */}
                  <div className="space-y-1.5 text-textSecondary">
                    <div className="flex items-center space-x-2">
                      <MapPin size={14} className="text-accent shrink-0" />
                      <span className="truncate">From: <strong className="text-white">{s.pickupLocation.name}</strong></span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin size={14} className="text-purple-400 shrink-0" />
                      <span className="truncate">To: <strong className="text-white">{s.destination.name}</strong></span>
                    </div>
                  </div>

                  <div className="mt-3.5 pt-3.5 border-t border-gray-800/40 flex justify-between items-center text-[10px]">
                    <div className="flex space-x-4">
                      <span>Cargo: <strong className="text-white">{(s.weight / 1000).toFixed(1)}t</strong></span>
                      {s.vehicle ? (
                        <span>Unit: <strong className="text-white">{s.vehicle.vehicleNumber}</strong></span>
                      ) : (
                        <span className="text-gray-500 font-semibold">Unallocated</span>
                      )}
                    </div>

                    {/* Actions block */}
                    <div className="flex space-x-2" onClick={(e) => e.stopPropagation()}>
                      {!s.vehicle && (
                        <>
                          <button
                            onClick={() => triggerAutoAssign(s._id)}
                            className="flex items-center space-x-1 py-1 px-2.5 bg-accent/20 hover:bg-accent text-accent hover:text-white rounded-lg transition-colors font-bold cursor-pointer"
                          >
                            <Zap size={11} />
                            <span>Auto Allocate</span>
                          </button>
                          <button
                            onClick={() => openAllocModal(s._id)}
                            className="py-1 px-2 border border-gray-700/50 hover:bg-gray-800 text-textSecondary hover:text-white rounded-lg cursor-pointer"
                          >
                            Assign Manually
                          </button>
                        </>
                      )}

                      {s.vehicle && s.status === 'Assigned' && (
                        <button
                          onClick={() => changeStatus(s._id, 'In Transit')}
                          className="py-1 px-2.5 bg-success/20 hover:bg-success text-success hover:text-white rounded-lg font-bold cursor-pointer"
                        >
                          Start Dispatch
                        </button>
                      )}
                      {s.status === 'In Transit' && (
                        <div className="flex space-x-1.5">
                          <button
                            onClick={() => changeStatus(s._id, 'Delivered')}
                            className="py-1 px-2.5 bg-emerald-500/25 hover:bg-emerald-600 text-emerald-400 hover:text-white rounded-lg font-bold cursor-pointer"
                          >
                            Mark Delivered
                          </button>
                          <button
                            onClick={() => changeStatus(s._id, 'Delayed')}
                            className="py-1 px-2 bg-warning/15 hover:bg-warning text-warning hover:text-black rounded-lg cursor-pointer"
                          >
                            Flag Delay
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* AI Estimator Side Panel */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-textSecondary border-b border-gray-800 pb-2">Predictive Cargo Analytics</h3>
        
        {selectedShipment ? (
          <div className="glass-card p-5 space-y-5">
            <div>
              <span className="text-[10px] text-textSecondary uppercase font-bold">Selected Order</span>
              <h4 className="text-base font-bold text-white mt-0.5">{selectedShipment.shipmentId}</h4>
            </div>

            {selectedShipment.vehicle ? (
              <>
                {aiLoading ? (
                  <p className="text-xs text-textSecondary py-4">Crunching heuristic model metrics...</p>
                ) : aiData ? (
                  <>
                    {/* Fuel Consumption */}
                    <div className="p-4 bg-accent/5 border border-accent/20 rounded-2xl space-y-2">
                      <div className="flex items-center space-x-2 text-accent font-semibold text-xs">
                        <Gauge size={16} />
                        <span>Predicted Resource Demand</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs pt-1.5">
                        <div>
                          <span className="text-textSecondary text-[10px]">Distance</span>
                          <p className="font-bold text-white mt-0.5">{aiData.distanceKm} km</p>
                        </div>
                        <div>
                          <span className="text-textSecondary text-[10px]">Estimated cost</span>
                          <p className="font-bold text-white mt-0.5">₹{aiData.fuelPrediction.estimatedCost.toLocaleString()}</p>
                        </div>
                        <div className="col-span-2">
                          <span className="text-textSecondary text-[10px]">Estimated Energy Requirement</span>
                          <p className="font-bold text-white mt-0.5">
                            {aiData.fuelPrediction.fuelAmountLiters > 0 
                              ? `${aiData.fuelPrediction.fuelAmountLiters} Liters (Diesel/CNG)`
                              : `${aiData.fuelPrediction.energyKwh} kWh (Electric)`
                            }
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Delay Probability */}
                    <div className="p-4 bg-warning/5 border border-warning/20 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between text-warning font-semibold text-xs">
                        <div className="flex items-center space-x-2">
                          <Clock size={16} />
                          <span>Delay Risk Matrix</span>
                        </div>
                        <span className="text-[10px] bg-warning/15 px-2 py-0.5 rounded-full font-bold">
                          {aiData.delayPrediction.confidenceScore}% Confidence
                        </span>
                      </div>
                      <p className="text-xs text-white pt-1">
                        {aiData.delayPrediction.delayPredicted 
                          ? `⚠️ Risk Detected: Estimated delay of +${aiData.delayPrediction.delayMinutes} mins.`
                          : '✅ Low Risk: Schedule expected to clear within buffer margins.'
                        }
                      </p>
                      
                      {/* Delay factors list */}
                      <div className="pt-2">
                        <span className="text-[10px] uppercase font-bold text-textSecondary tracking-wider block mb-1">Risk Factors Considered:</span>
                        <ul className="space-y-1 text-[10px] text-textSecondary list-disc list-inside">
                          {aiData.delayPrediction.factors.map((f, i) => (
                            <li key={i} className="truncate">{f}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-textSecondary py-4">No AI predictions compiled for this configuration.</p>
                )}
              </>
            ) : (
              <div className="p-4 bg-gray-800/20 border border-gray-700/20 rounded-xl text-center text-xs text-textSecondary">
                💡 Allocate a vehicle to compile AI fuel requirements and route delay probabilities.
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-textSecondary">Select a shipment from the queue to view predictive statistics.</p>
        )}
      </div>

      {/* Booking Add Shipment Modal */}
      <AnimatePresence>
        {showAddModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="fixed inset-0 bg-black z-45"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg p-6 glass-panel rounded-2xl border border-gray-800 z-50 max-h-[95vh] overflow-y-auto"
            >
              <h3 className="font-bold text-base mb-4 text-white">Book New Transport Shipment</h3>
              
              {/* Route presets macros */}
              <div className="mb-4">
                <span className="block text-[10px] uppercase font-bold text-textSecondary mb-2 tracking-widest">Route Presets Quick-Fill</span>
                <div className="flex space-x-2 text-xs">
                  <button 
                    type="button" 
                    onClick={() => handlePresetSelect('Noida-Gurgaon')}
                    className="py-1 px-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg cursor-pointer"
                  >
                    📍 Noida ➔ Gurgaon
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handlePresetSelect('CP-Delhi')}
                    className="py-1 px-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg cursor-pointer"
                  >
                    📍 Okhla ➔ Connaught Place
                  </button>
                </div>
              </div>

              <form onSubmit={handleCreateShipment} className="space-y-4 text-xs">
                {/* Pickup */}
                <div className="p-3 bg-bgPrimary/45 border border-gray-800 rounded-xl space-y-3">
                  <h4 className="font-semibold text-accent text-[11px] uppercase tracking-wider">Pickup Logistics Point</h4>
                  <div>
                    <label className="block text-textSecondary mb-1">Depot Address Name</label>
                    <input
                      type="text"
                      className="w-full glass-input text-xs"
                      placeholder="e.g. Sector 62 Warehouse"
                      value={pickupName}
                      onChange={(e) => setPickupName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-textSecondary mb-1">Latitude</label>
                      <input
                        type="number"
                        step="0.000001"
                        className="w-full glass-input text-xs"
                        placeholder="28.627"
                        value={pickupLat}
                        onChange={(e) => setPickupLat(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-textSecondary mb-1">Longitude</label>
                      <input
                        type="number"
                        step="0.000001"
                        className="w-full glass-input text-xs"
                        placeholder="77.372"
                        value={pickupLng}
                        onChange={(e) => setPickupLng(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Destination */}
                <div className="p-3 bg-bgPrimary/45 border border-gray-800 rounded-xl space-y-3">
                  <h4 className="font-semibold text-purple-400 text-[11px] uppercase tracking-wider">Destination Depot</h4>
                  <div>
                    <label className="block text-textSecondary mb-1">Depot Address Name</label>
                    <input
                      type="text"
                      className="w-full glass-input text-xs"
                      placeholder="e.g. Gurgaon Plant"
                      value={destName}
                      onChange={(e) => setDestName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-textSecondary mb-1">Latitude</label>
                      <input
                        type="number"
                        step="0.000001"
                        className="w-full glass-input text-xs"
                        placeholder="28.459"
                        value={destLat}
                        onChange={(e) => setDestLat(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-textSecondary mb-1">Longitude</label>
                      <input
                        type="number"
                        step="0.000001"
                        className="w-full glass-input text-xs"
                        placeholder="77.026"
                        value={destLng}
                        onChange={(e) => setDestLng(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-textSecondary mb-1 uppercase font-semibold">Cargo Weight (kg)</label>
                    <input
                      type="number"
                      className="w-full glass-input text-xs"
                      placeholder="e.g. 1500"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-textSecondary mb-1 uppercase font-semibold">Shipment Priority</label>
                    <select
                      className="w-full glass-input text-xs bg-slate-900"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical (Express)</option>
                    </select>
                  </div>
                </div>

                <div className="flex space-x-3 pt-4 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="py-2 px-4 border border-gray-700/50 hover:bg-gray-800 rounded-xl text-textSecondary hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-5 bg-accent text-white font-semibold hover:bg-blue-600 rounded-xl cursor-pointer"
                  >
                    Book Route Order
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Manual Allocation Modal overlay */}
      <AnimatePresence>
        {showAllocModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAllocModal(false)}
              className="fixed inset-0 bg-black z-45"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md p-6 glass-panel rounded-2xl border border-gray-800 z-50 text-xs"
            >
              <h3 className="font-bold text-base mb-4 text-white">Manual Resource Allocation</h3>
              <form onSubmit={handleManualAssign} className="space-y-4">
                <div>
                  <label className="block text-textSecondary uppercase font-semibold mb-1">Available Fleet Vehicle</label>
                  <select
                    className="w-full glass-input text-xs bg-slate-900"
                    value={selectedVehicle}
                    onChange={(e) => setSelectedVehicle(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Vehicle --</option>
                    {vehicles.map((v) => (
                      <option key={v._id} value={v._id}>
                        {v.vehicleNumber} ({v.type} - Max: {v.capacity}kg)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-textSecondary uppercase font-semibold mb-1">Available Driver Operator</label>
                  <select
                    className="w-full glass-input text-xs bg-slate-900"
                    value={selectedDriver}
                    onChange={(e) => setSelectedDriver(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Driver --</option>
                    {drivers.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name} (Exp: {d.experience}yrs)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex space-x-3 pt-4 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowAllocModal(false)}
                    className="py-2 px-4 border border-gray-700/50 hover:bg-gray-800 rounded-xl text-textSecondary hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-5 bg-accent text-white font-semibold hover:bg-blue-600 rounded-xl cursor-pointer"
                  >
                    Execute Allocation
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ShipmentScheduler;
