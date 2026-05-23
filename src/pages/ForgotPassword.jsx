import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { Truck, ShieldCheck, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [dispatchedOtp, setDispatchedOtp] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1); // 1 = Enter email, 2 = Verify & reset
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await API.post('/auth/forgot-password', { email });
      if (res.data.success) {
        setDispatchedOtp(res.data.otp);
        setMessage(`Security token dispatched! Check backend terminal console. Mock token is: ${res.data.otp}`);
        setStep(2);
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Email lookup failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = (e) => {
    e.preventDefault();
    if (otpCode !== String(dispatchedOtp)) {
      setErrorMsg('Incorrect OTP token code.');
      return;
    }
    // Successful simulation
    setMessage('Password has been reset successfully! Redirecting in 2s...');
    setErrorMsg('');
    setTimeout(() => {
      navigate('/login');
    }, 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0f19] px-4 relative overflow-hidden select-none">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8 glass-panel rounded-2xl relative z-10 border border-gray-800"
      >
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-accent/10 border border-accent/20 mb-3 text-accent">
            <Truck size={28} />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Security Reset Console</h2>
          <p className="text-xs text-textSecondary mt-1">Retrieve dispatcher terminal credentials</p>
        </div>

        {errorMsg && (
          <div className="p-3 mb-4 rounded-xl bg-danger/10 border border-danger/25 text-danger flex items-center space-x-2 text-xs">
            <ShieldAlert size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {message && (
          <div className="p-3 mb-4 rounded-xl bg-success/15 border border-success/20 text-success flex items-center space-x-2 text-xs">
            <ShieldCheck size={16} />
            <span>{message}</span>
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-textSecondary uppercase mb-1">Account Email</label>
              <input
                type="email"
                className="w-full glass-input text-sm"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-blue-600 transition-colors shadow-lg cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Consulting DB...' : 'Request Verification Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-textSecondary uppercase mb-1">Enter 6-Digit OTP</label>
              <input
                type="text"
                className="w-full glass-input text-sm text-center font-bold tracking-widest"
                placeholder="000000"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-textSecondary uppercase mb-1">New Terminal Password</label>
              <input
                type="password"
                className="w-full glass-input text-sm"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-success text-white font-semibold text-sm hover:bg-emerald-600 transition-colors shadow-lg cursor-pointer"
            >
              Reset Console Password
            </button>
          </form>
        )}

        <p className="text-center text-xs text-textSecondary mt-5">
          Remember keys? <Link to="/login" className="text-accent hover:underline">Authenticate</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
