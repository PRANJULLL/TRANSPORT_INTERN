import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginStart, loginSuccess, loginFailure } from '../redux/authSlice';
import API from '../services/api';
import { Truck, ShieldAlert, Key, User } from 'lucide-react';
import { motion } from 'framer-motion';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please fill in all fields.');
      return;
    }

    try {
      dispatch(loginStart());
      setErrorMessage('');
      const response = await API.post('/auth/login', { email, password });
      
      if (response.data.success) {
        dispatch(loginSuccess({
          user: response.data.data,
          token: response.data.data.token,
        }));
        navigate('/');
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed. Please verify credentials.';
      dispatch(loginFailure(msg));
      setErrorMessage(msg);
    }
  };

  const handleQuickFill = (roleEmail) => {
    setEmail(roleEmail);
    setPassword('password123');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0f19] px-4 relative overflow-hidden select-none">
      {/* Abstract Glowing Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 glass-panel rounded-2xl relative z-10 border border-gray-800"
      >
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-2xl bg-accent/10 border border-accent/20 mb-3 text-accent">
            <Truck size={32} />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">LogiSmart Gateway</h2>
          <p className="text-xs text-textSecondary mt-1">Smart Transport & Fleet Analytics System</p>
        </div>

        {errorMessage && (
          <div className="p-3 mb-4 rounded-xl bg-danger/10 border border-danger/25 text-danger flex items-center space-x-2 text-xs">
            <ShieldAlert size={16} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-textSecondary uppercase tracking-wider mb-1.5">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-textSecondary">
                <User size={18} />
              </span>
              <input
                type="email"
                className="w-full pl-10 pr-4 py-2.5 glass-input text-sm"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-semibold text-textSecondary uppercase tracking-wider">Password</label>
              <Link to="/forgot-password" className="text-xs text-accent hover:underline">Forgot?</Link>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-textSecondary">
                <Key size={18} />
              </span>
              <input
                type="password"
                className="w-full pl-10 pr-4 py-2.5 glass-input text-sm"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-blue-600 transition-colors shadow-lg shadow-accent/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Verifying Gateway...' : 'Authenticate Account'}
          </button>
        </form>

        <p className="text-center text-xs text-textSecondary mt-5">
          New terminal user? <Link to="/register" className="text-accent hover:underline">Register console</Link>
        </p>

        {/* Demo Fast Logins Section */}
        <div className="mt-6 pt-5 border-t border-gray-800/40">
          <p className="text-center text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-3">Sandbox Demo Accounts</p>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button 
              onClick={() => handleQuickFill('admin@company.com')}
              className="py-1.5 px-2 bg-gray-800/30 hover:bg-gray-800/60 border border-gray-700/20 hover:border-gray-600/40 rounded-lg text-left truncate text-white"
            >
              👑 <strong className="text-accent">Admin:</strong> admin@...
            </button>
            <button 
              onClick={() => handleQuickFill('manager@company.com')}
              className="py-1.5 px-2 bg-gray-800/30 hover:bg-gray-800/60 border border-gray-700/20 hover:border-gray-600/40 rounded-lg text-left truncate text-white"
            >
              💼 <strong className="text-accent">Manager:</strong> manager@...
            </button>
            <button 
              onClick={() => handleQuickFill('dispatcher@company.com')}
              className="py-1.5 px-2 bg-gray-800/30 hover:bg-gray-800/60 border border-gray-700/20 hover:border-gray-600/40 rounded-lg text-left truncate text-white"
            >
              ⚡ <strong className="text-accent">Dispatcher:</strong> dispatch@...
            </button>
            <button 
              onClick={() => handleQuickFill('driver@company.com')}
              className="py-1.5 px-2 bg-gray-800/30 hover:bg-gray-800/60 border border-gray-700/20 hover:border-gray-600/40 rounded-lg text-left truncate text-white"
            >
              🚛 <strong className="text-accent">Driver:</strong> driver@...
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
