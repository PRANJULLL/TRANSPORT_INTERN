import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { 
  Users, 
  Plus, 
  Trash2, 
  Edit3, 
  ShieldAlert, 
  Phone, 
  CreditCard,
  Briefcase,
  Loader2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const DriverManager = () => {
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Form states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [experience, setExperience] = useState('');
  const [salary, setSalary] = useState('');
  const [phone, setPhone] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [shift, setShift] = useState('Day');
  const [assignedVehicle, setAssignedVehicle] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [driversRes, vehiclesRes] = await Promise.all([
        API.get('/drivers'),
        API.get('/vehicles'),
      ]);
      
      if (driversRes.data.success) {
        setDrivers(driversRes.data.data);
      }
      if (vehiclesRes.data.success) {
        setVehicles(vehiclesRes.data.data);
      }
    } catch (err) {
      setErrorMsg('Failed to query driver metrics logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setName('');
    setLicenseNumber('');
    setExperience('');
    setSalary('');
    setPhone('');
    setEmergencyContact('');
    setShift('Day');
    setAssignedVehicle('');
    setShowModal(true);
  };

  const openEditModal = (d) => {
    setEditingId(d._id);
    setName(d.name);
    setLicenseNumber(d.licenseNumber);
    setExperience(d.experience);
    setSalary(d.salary);
    setPhone(d.phone);
    setEmergencyContact(d.emergencyContact || '');
    setShift(d.shift);
    setAssignedVehicle(d.assignedVehicle?._id || '');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name,
      licenseNumber,
      experience: Number(experience),
      salary: Number(salary),
      phone,
      emergencyContact,
      shift,
      assignedVehicle: assignedVehicle || null,
    };

    try {
      if (editingId) {
        await API.put(`/drivers/${editingId}`, payload);
      } else {
        await API.post('/drivers', payload);
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error updating driver registry.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete operator profile and license registries?')) return;
    try {
      await API.delete(`/drivers/${id}`);
      fetchData();
    } catch (err) {
      setErrorMsg('Failed to delete operator.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center space-x-2 text-textSecondary">
        <Loader2 className="animate-spin text-accent" />
        <span>Synchronizing driver credentials database...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold">Driver Management</h2>
          <p className="text-sm text-textSecondary mt-0.5">Control operator roster, view driver experience metrics, and assign transport vehicles.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center space-x-2 py-2 px-4 bg-accent hover:bg-blue-600 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-lg shadow-accent/15"
        >
          <Plus size={16} />
          <span>Add Operator</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 mb-4 rounded-xl bg-danger/10 border border-danger/25 text-danger flex items-center space-x-2 text-xs">
          <ShieldAlert size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Driver Cards grid */}
      {drivers.length === 0 ? (
        <p className="text-center text-xs text-textSecondary py-8">No drivers registered on the platform.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {drivers.map((d) => (
            <motion.div
              key={d._id}
              layout
              className="glass-card p-5 flex flex-col justify-between"
            >
              <div>
                {/* Profile Header */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 bg-accent/10 border border-accent/25 rounded-full flex items-center justify-center font-bold text-accent">
                      {d.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white leading-tight">{d.name}</h3>
                      <span className="text-[10px] text-textSecondary font-semibold uppercase">{d.shift} Shift</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    d.availability === 'Available' ? 'bg-success/15 text-success' :
                    d.availability === 'On Trip' ? 'bg-accent/15 text-accent' :
                    d.availability === 'On Leave' ? 'bg-warning/15 text-warning' : 'bg-danger/15 text-danger'
                  }`}>
                    {d.availability}
                  </span>
                </div>

                {/* Details */}
                <div className="mt-4 space-y-2 text-xs text-textSecondary">
                  <div className="flex items-center space-x-2">
                    <CreditCard size={14} className="text-accent" />
                    <span>Licence: <strong className="text-white">{d.licenseNumber}</strong></span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone size={14} className="text-accent" />
                    <span>Contact: <strong className="text-white">{d.phone}</strong></span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Briefcase size={14} className="text-accent" />
                    <span>Experience: <strong className="text-white">{d.experience} Years</strong></span>
                  </div>
                  <div className="pt-2 border-t border-gray-800/40 flex justify-between">
                    <span>Base Salary:</span>
                    <strong className="text-white">₹{d.salary.toLocaleString()}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Vehicle Link:</span>
                    <strong className={d.assignedVehicle ? 'text-accent font-semibold' : 'text-gray-500'}>
                      {d.assignedVehicle ? d.assignedVehicle.vehicleNumber : 'Unassigned'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Actions footer */}
              <div className="mt-6 pt-3 border-t border-gray-850 flex justify-end space-x-2">
                <button
                  onClick={() => openEditModal(d)}
                  className="p-2 bg-gray-850 border border-gray-700/20 rounded-lg text-textSecondary hover:text-white transition-colors cursor-pointer"
                >
                  <Edit3 size={14} />
                </button>
                <button
                  onClick={() => handleDelete(d._id)}
                  className="p-2 bg-danger/10 border border-danger/20 rounded-lg text-danger hover:bg-danger/25 transition-colors cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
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
                {editingId ? 'Edit Operator Credentials' : 'Register Operator Profile'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-textSecondary uppercase font-semibold mb-1">Driver Name</label>
                  <input
                    type="text"
                    className="w-full glass-input text-xs"
                    placeholder="Enter name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-textSecondary uppercase font-semibold mb-1">License Number</label>
                    <input
                      type="text"
                      className="w-full glass-input text-xs uppercase"
                      placeholder="DL-09999"
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-textSecondary uppercase font-semibold mb-1">Contact Phone</label>
                    <input
                      type="text"
                      className="w-full glass-input text-xs"
                      placeholder="Phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-textSecondary uppercase font-semibold mb-1">Experience (Years)</label>
                    <input
                      type="number"
                      className="w-full glass-input text-xs"
                      placeholder="e.g. 5"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-textSecondary uppercase font-semibold mb-1">Base Salary (₹)</label>
                    <input
                      type="number"
                      className="w-full glass-input text-xs"
                      placeholder="e.g. 20000"
                      value={salary}
                      onChange={(e) => setSalary(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-textSecondary uppercase font-semibold mb-1">Shift Schedule</label>
                    <select
                      className="w-full glass-input text-xs bg-slate-900"
                      value={shift}
                      onChange={(e) => setShift(e.target.value)}
                    >
                      <option value="Day">Day</option>
                      <option value="Night">Night</option>
                      <option value="Flexible">Flexible</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-textSecondary uppercase font-semibold mb-1">Emergency Contact</label>
                    <input
                      type="text"
                      className="w-full glass-input text-xs"
                      placeholder="Emergency contact phone"
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-textSecondary uppercase font-semibold mb-1">Assign Transport Vehicle</label>
                  <select
                    className="w-full glass-input text-xs bg-slate-900"
                    value={assignedVehicle}
                    onChange={(e) => setAssignedVehicle(e.target.value)}
                  >
                    <option value="">-- No Assigned Vehicle --</option>
                    {vehicles.map((v) => (
                      <option key={v._id} value={v._id}>
                        {v.vehicleNumber} ({v.type})
                      </option>
                    ))}
                  </select>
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
                    Save Profile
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

export default DriverManager;
