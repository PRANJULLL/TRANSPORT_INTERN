import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../redux/authSlice';
import API from '../services/api';
import { Truck, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

export const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Dispatcher');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setErrorMsg('Please enter all required fields.');
      return;
    }
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await API.post('/auth/register', { name, email, password, role, phone });
      if (res.data.success) {
        dispatch(loginSuccess({
          user: res.data.data,
          token: res.data.data.token,
        }));
        navigate('/');
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0f19] px-4 py-8 relative overflow-hidden select-none">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md p-8 glass-panel rounded-2xl relative z-10 border border-gray-800"
      >
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-accent/10 border border-accent/20 mb-3 text-accent">
            <Truck size={28} />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Register Terminal Profile</h2>
          <p className="text-xs text-textSecondary mt-1">Connect cargo dispatch systems</p>
        </div>

        {errorMsg && (
          <div className="p-3 mb-4 rounded-xl bg-danger/10 border border-danger/25 text-danger flex items-center space-x-2 text-xs">
            <ShieldAlert size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-textSecondary uppercase mb-1">Full Name</label>
            <input
              type="text"
              className="w-full glass-input text-sm"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-textSecondary uppercase mb-1">Email Address</label>
            <input
              type="email"
              className="w-full glass-input text-sm"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-textSecondary uppercase mb-1">Password</label>
            <input
              type="password"
              className="w-full glass-input text-sm"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-textSecondary uppercase mb-1">Contact Phone</label>
            <input
              type="text"
              className="w-full glass-input text-sm"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-textSecondary uppercase mb-1">Assigned Role</label>
            <select
              className="w-full glass-input text-sm border-gray-700 bg-slate-900 cursor-pointer"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="Admin">Admin (Full Control)</option>
              <option value="Transport Manager">Transport Manager</option>
              <option value="Dispatcher">Dispatcher</option>
              <option value="Driver">Driver (Fleet operator)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-blue-600 transition-colors shadow-lg cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Creating terminal config...' : 'Register Console Profile'}
          </button>
        </form>

        <p className="text-center text-xs text-textSecondary mt-5">
          Already registered? <Link to="/login" className="text-accent hover:underline">Authenticate here</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
