import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { 
  Truck, 
  Plus, 
  Trash2, 
  Edit3, 
  FileText, 
  ShieldAlert, 
  Wrench, 
  Calendar,
  Sparkles,
  Loader2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const FleetManager = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  // Form states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [type, setType] = useState('Truck');
  const [capacity, setCapacity] = useState('');
  const [fuelType, setFuelType] = useState('Diesel');
  const [insuranceExpiry, setInsuranceExpiry] = useState('');
  const [pollutionExpiry, setPollutionExpiry] = useState('');

  // Maintenance Log Form states
  const [showMaintModal, setShowMaintModal] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [cost, setCost] = useState('');
  const [serviceDate, setServiceDate] = useState('');
  const [nextServiceDate, setNextServiceDate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [setToMaintStatus, setSetToMaintStatus] = useState(false);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const res = await API.get('/vehicles');
      if (res.data.success) {
        setVehicles(res.data.data);
      }
    } catch (err) {
      setErrorMsg('Failed to query fleet database records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setVehicleNumber('');
    setType('Truck');
    setCapacity('');
    setFuelType('Diesel');
    setInsuranceExpiry('');
    setPollutionExpiry('');
    setShowModal(true);
  };

  const openEditModal = (v) => {
    setEditingId(v._id);
    setVehicleNumber(v.vehicleNumber);
    setType(v.type);
    setCapacity(v.capacity);
    setFuelType(v.fuelType);
    setInsuranceExpiry(v.insuranceExpiry ? v.insuranceExpiry.substring(0, 10) : '');
    setPollutionExpiry(v.pollutionExpiry ? v.pollutionExpiry.substring(0, 10) : '');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      vehicleNumber,
      type,
      capacity: Number(capacity),
      fuelType,
      insuranceExpiry,
      pollutionExpiry,
    };

    try {
      if (editingId) {
        await API.put(`/vehicles/${editingId}`, payload);
      } else {
        await API.post('/vehicles', payload);
      }
      setShowModal(false);
      fetchVehicles();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error updating vehicle record.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Confirm deletion of this vehicle from terminal registries?')) return;
    try {
      await API.delete(`/vehicles/${id}`);
      fetchVehicles();
    } catch (err) {
      setErrorMsg('Failed to execute delete transaction.');
    }
  };

  const openMaintenanceModal = (v) => {
    setSelectedVehicleId(v._id);
    setServiceType('Standard Servicing');
    setCost('');
    setServiceDate(new Date().toISOString().substring(0, 10));
    setNextServiceDate('');
    setRemarks('');
    setSetToMaintStatus(false);
    setShowMaintModal(true);
  };

  const handleMaintenanceSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/maintenance', {
        vehicleId: selectedVehicleId,
        serviceType,
        cost: Number(cost),
        serviceDate,
        nextServiceDate,
        remarks,
        updateVehicleStatus: setToMaintStatus,
      });
      setShowMaintModal(false);
      fetchVehicles();
      alert('Maintenance schedule logged and alert filters updated.');
    } catch (err) {
      setErrorMsg('Failed to file maintenance request.');
    }
  };

  const filteredVehicles = activeTab === 'All' 
    ? vehicles 
    : vehicles.filter(v => v.type === activeTab);

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center space-x-2 text-textSecondary">
        <Loader2 className="animate-spin text-accent" />
        <span>Parsing vehicle registry charts...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 select-none">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold">Fleet Management</h2>
          <p className="text-sm text-textSecondary mt-0.5">Edit assets registry profiles, view maintenance records, and schedule repairs.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center space-x-2 py-2 px-4 bg-accent hover:bg-blue-600 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-lg shadow-accent/15"
        >
          <Plus size={16} />
          <span>Add Asset</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 mb-4 rounded-xl bg-danger/10 border border-danger/25 text-danger flex items-center space-x-2 text-xs">
          <ShieldAlert size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tabs list */}
      <div className="flex border-b border-gray-800 pb-px space-x-2 overflow-x-auto">
        {['All', 'Container', 'Truck', 'Van', 'Mini Transport'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-2 px-4 border-b-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === tab 
                ? 'border-accent text-accent font-bold' 
                : 'border-transparent text-textSecondary hover:text-textPrimary'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Vehicle Cards Grid */}
      {filteredVehicles.length === 0 ? (
        <p className="text-center text-xs text-textSecondary py-8">No fleet assets registered under this category.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVehicles.map((v) => (
            <motion.div
              key={v._id}
              layout
              className="glass-card p-5 flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">{v.type}</span>
                    <h3 className="text-lg font-bold text-white mt-0.5">{v.vehicleNumber}</h3>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    v.status === 'Available' ? 'bg-success/15 text-success' :
                    v.status === 'On Route' ? 'bg-accent/15 text-accent' :
                    v.status === 'Maintenance' ? 'bg-warning/15 text-warning' : 'bg-gray-800 text-gray-400'
                  }`}>
                    {v.status}
                  </span>
                </div>

                {/* Details */}
                <div className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-2 text-xs text-textSecondary">
                  <div>
                    <span>Capacity:</span>
                    <strong className="block text-white mt-0.5">{v.capacity.toLocaleString()} kg</strong>
                  </div>
                  <div>
                    <span>Fuel Engine:</span>
                    <strong className="block text-white mt-0.5">{v.fuelType}</strong>
                  </div>
                  <div>
                    <span>Insurance Expiry:</span>
                    <strong className={`block mt-0.5 ${
                      new Date(v.insuranceExpiry) <= new Date() ? 'text-danger font-semibold' : 'text-white'
                    }`}>{new Date(v.insuranceExpiry).toLocaleDateString()}</strong>
                  </div>
                  <div>
                    <span>Pollution Expiry:</span>
                    <strong className={`block mt-0.5 ${
                      new Date(v.pollutionExpiry) <= new Date() ? 'text-danger font-semibold' : 'text-white'
                    }`}>{new Date(v.pollutionExpiry).toLocaleDateString()}</strong>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-6 pt-4 border-t border-gray-800/60 flex justify-between items-center text-xs">
                <button
                  onClick={() => openMaintenanceModal(v)}
                  className="flex items-center space-x-1.5 text-warning hover:underline cursor-pointer"
                  title="Schedule Maintenance"
                >
                  <Wrench size={14} />
                  <span>Service Log</span>
                </button>
                <div className="flex space-x-2">
                  <button
                    onClick={() => openEditModal(v)}
                    className="p-2 bg-gray-800/40 border border-gray-700/25 rounded-lg text-textSecondary hover:text-white transition-colors cursor-pointer"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(v._id)}
                    className="p-2 bg-danger/10 border border-danger/20 rounded-lg text-danger hover:bg-danger/20 transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* CRUD Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="fixed inset-0 bg-black z-40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md p-6 glass-panel rounded-2xl border border-gray-800 z-50 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="font-bold text-base mb-4 text-white">
                {editingId ? 'Edit Vehicle Registry' : 'Register New Fleet Asset'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-textSecondary uppercase font-semibold mb-1">Registration Number</label>
                  <input
                    type="text"
                    className="w-full glass-input text-xs uppercase"
                    placeholder="MH-12-AB-1234"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-textSecondary uppercase font-semibold mb-1">Asset Category</label>
                    <select
                      className="w-full glass-input text-xs bg-slate-900"
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                    >
                      <option value="Truck">Truck</option>
                      <option value="Van">Van</option>
                      <option value="Container">Container</option>
                      <option value="Mini Transport">Mini Transport</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-textSecondary uppercase font-semibold mb-1">Capacity (kg)</label>
                    <input
                      type="number"
                      className="w-full glass-input text-xs"
                      placeholder="e.g. 5000"
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-textSecondary uppercase font-semibold mb-1">Engine Fuel Type</label>
                  <select
                    className="w-full glass-input text-xs bg-slate-900"
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                  >
                    <option value="Diesel">Diesel</option>
                    <option value="Petrol">Petrol</option>
                    <option value="CNG">CNG</option>
                    <option value="Electric">Electric</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-textSecondary uppercase font-semibold mb-1">Insurance Expiry</label>
                    <input
                      type="date"
                      className="w-full glass-input text-xs bg-slate-900"
                      value={insuranceExpiry}
                      onChange={(e) => setInsuranceExpiry(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-textSecondary uppercase font-semibold mb-1">Pollution Certificate Expiry</label>
                    <input
                      type="date"
                      className="w-full glass-input text-xs bg-slate-900"
                      value={pollutionExpiry}
                      onChange={(e) => setPollutionExpiry(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex space-x-3 pt-4 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="py-2 px-4 border border-gray-700/50 hover:bg-gray-800 rounded-xl text-textSecondary hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-5 bg-accent text-white font-semibold hover:bg-blue-600 rounded-xl cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Maintenance Scheduler Modal */}
      <AnimatePresence>
        {showMaintModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMaintModal(false)}
              className="fixed inset-0 bg-black z-40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md p-6 glass-panel rounded-2xl border border-gray-800 z-50 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center space-x-2 text-warning mb-4">
                <Wrench size={18} />
                <h3 className="font-bold text-base text-white">Log Vehicle Servicing / Repair</h3>
              </div>
              <form onSubmit={handleMaintenanceSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-textSecondary uppercase font-semibold mb-1">Service Type</label>
                  <input
                    type="text"
                    className="w-full glass-input text-xs"
                    placeholder="e.g. Engine Oil, Brake Inspection, Tire Replace"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-textSecondary uppercase font-semibold mb-1">Total Expense Cost (₹)</label>
                  <input
                    type="number"
                    className="w-full glass-input text-xs"
                    placeholder="e.g. 5000"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-textSecondary uppercase font-semibold mb-1">Service Date</label>
                    <input
                      type="date"
                      className="w-full glass-input text-xs bg-slate-900"
                      value={serviceDate}
                      onChange={(e) => setServiceDate(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-textSecondary uppercase font-semibold mb-1">Next Service Date</label>
                    <input
                      type="date"
                      className="w-full glass-input text-xs bg-slate-900"
                      value={nextServiceDate}
                      onChange={(e) => setNextServiceDate(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-textSecondary uppercase font-semibold mb-1">Remarks / Diagnostics</label>
                  <textarea
                    rows={3}
                    className="w-full glass-input text-xs"
                    placeholder="Provide servicing notes..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="setToMaint"
                    checked={setToMaintStatus}
                    onChange={(e) => setSetToMaintStatus(e.target.checked)}
                    className="h-4 w-4 bg-slate-800 border-gray-700 rounded text-accent focus:ring-accent"
                  />
                  <label htmlFor="setToMaint" className="text-textSecondary cursor-pointer font-medium">
                    Mark asset status as "Maintenance" immediately
                  </label>
                </div>

                <div className="flex space-x-3 pt-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowMaintModal(false)}
                    className="py-2 px-4 border border-gray-700/50 hover:bg-gray-800 rounded-xl text-textSecondary hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-5 bg-warning text-white font-semibold hover:bg-amber-600 rounded-xl cursor-pointer"
                  >
                    Save Service Record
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

export default FleetManager;
