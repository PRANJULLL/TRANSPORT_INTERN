import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { 
  Truck, 
  Users, 
  MapPin, 
  AlertTriangle, 
  TrendingUp, 
  Coins, 
  Fuel, 
  ArrowRight,
  ShieldAlert,
  Loader2
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { motion } from 'framer-motion';

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await API.get('/analytics/dashboard');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        setErrorMsg('Failed to load analytical metrics dashboard.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center space-x-2 text-textSecondary">
        <Loader2 className="animate-spin text-accent" />
        <span>Syncing server logistics parameters...</span>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="p-4 rounded-xl bg-danger/10 border border-danger/25 text-danger flex items-center space-x-2">
        <ShieldAlert />
        <span>{errorMsg}</span>
      </div>
    );
  }

  const { widgets, charts } = stats;

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-r from-accent/15 to-purple-500/5 border border-accent/20 p-5 rounded-2xl">
        <div>
          <h2 className="text-xl font-bold text-textPrimary">Logistics Command System</h2>
          <p className="text-sm text-textSecondary mt-1">Real-time control panel, optimized routing, and predictive fuel indicators.</p>
        </div>
        <div className="mt-3 md:mt-0 flex space-x-3 text-xs">
          <button 
            onClick={() => navigate('/tracking')}
            className="flex items-center space-x-1.5 py-2 px-3 rounded-lg bg-accent text-white font-medium hover:bg-blue-600 transition-colors shadow-lg shadow-accent/10 cursor-pointer"
          >
            <span>Live Radar</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Vehicles Card */}
        <motion.div variants={itemVariants} className="glass-card p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-textSecondary uppercase font-bold tracking-wider">Fleet Size</span>
            <p className="text-2xl font-bold mt-1 text-white">{widgets.totalVehicles}</p>
          </div>
          <div className="p-3 bg-accent/10 border border-accent/20 rounded-xl text-accent">
            <Truck size={22} />
          </div>
        </motion.div>

        {/* Active Deliveries Card */}
        <motion.div variants={itemVariants} className="glass-card p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-textSecondary uppercase font-bold tracking-wider">Active Routes</span>
            <p className="text-2xl font-bold mt-1 text-success">{widgets.activeDeliveries}</p>
          </div>
          <div className="p-3 bg-success/10 border border-success/20 rounded-xl text-success">
            <MapPin size={22} />
          </div>
        </motion.div>

        {/* Delayed Shipments Card */}
        <motion.div variants={itemVariants} className="glass-card p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-textSecondary uppercase font-bold tracking-wider">Delayed Runs</span>
            <p className="text-2xl font-bold mt-1 text-danger">{widgets.delayedShipments}</p>
          </div>
          <div className="p-3 bg-danger/10 border border-danger/20 rounded-xl text-danger">
            <AlertTriangle size={22} />
          </div>
        </motion.div>

        {/* Drivers On Trip Card */}
        <motion.div variants={itemVariants} className="glass-card p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-textSecondary uppercase font-bold tracking-wider">Active Operators</span>
            <p className="text-2xl font-bold mt-1 text-white">{widgets.driversOnRoute}</p>
          </div>
          <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-400">
            <Users size={22} />
          </div>
        </motion.div>
      </div>

      {/* Financials Summary Widget Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div variants={itemVariants} className="glass-card p-4 flex items-center space-x-3.5 border-l-4 border-l-success">
          <div className="p-3 rounded-xl bg-success/10 text-success">
            <TrendingUp size={22} />
          </div>
          <div>
            <span className="text-xs text-textSecondary">Calculated Shipments Revenue</span>
            <p className="text-xl font-bold text-white">₹{widgets.revenue.toLocaleString()}</p>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="glass-card p-4 flex items-center space-x-3.5 border-l-4 border-l-danger">
          <div className="p-3 rounded-xl bg-danger/10 text-danger">
            <Coins size={22} />
          </div>
          <div>
            <span className="text-xs text-textSecondary">Total Operations Expenses</span>
            <p className="text-xl font-bold text-white">₹{widgets.expenses.toLocaleString()}</p>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="glass-card p-4 flex items-center space-x-3.5 border-l-4 border-l-warning">
          <div className="p-3 rounded-xl bg-warning/10 text-warning">
            <Fuel size={22} />
          </div>
          <div>
            <span className="text-xs text-textSecondary">Fuel Consumption History</span>
            <p className="text-xl font-bold text-white">{widgets.fuelConsumption} Liters</p>
          </div>
        </motion.div>
      </div>

      {/* Charts Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart */}
        <motion.div variants={itemVariants} className="glass-card p-5 lg:col-span-2 flex flex-col h-96">
          <h3 className="text-sm font-bold tracking-tight mb-4 text-textPrimary">Logistics & Revenue Performance Trends</h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.monthlyTrends}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCosts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(30, 41, 59, 0.9)', 
                    borderColor: 'rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                    color: '#fff'
                  }} 
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="Revenue" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={2} name="Revenue (₹)" />
                <Area type="monotone" dataKey="Costs" stroke="#ef4444" fillOpacity={1} fill="url(#colorCosts)" strokeWidth={1.5} name="Costs (₹)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Donut Chart - Fleet Utilization */}
        <motion.div variants={itemVariants} className="glass-card p-5 flex flex-col h-96">
          <h3 className="text-sm font-bold tracking-tight mb-4 text-textPrimary">Fleet Utilization Status</h3>
          <div className="flex-1 min-h-0 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.utilization}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {charts.utilization.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(30, 41, 59, 0.9)', 
                    borderColor: 'rgba(255, 255, 255, 0.08)',
                    borderRadius: '8px',
                  }} 
                />
                <Legend 
                  layout="horizontal" 
                  verticalAlign="bottom" 
                  align="center"
                  wrapperStyle={{ fontSize: 11 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Maintenance & Delay Notifications Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Warnings / Maintenance Due alerts */}
        <motion.div variants={itemVariants} className="glass-card p-5">
          <div className="flex items-center justify-between border-b border-gray-700/20 pb-3 mb-4">
            <h4 className="text-sm font-bold text-textPrimary">Immediate Maintenance Concerns</h4>
            <span className="text-xs font-semibold px-2 py-0.5 bg-warning/15 text-warning rounded-full">
              {widgets.maintenanceAlerts} Alerts
            </span>
          </div>
          {widgets.maintenanceAlerts === 0 ? (
            <p className="text-xs text-textSecondary py-4">All vehicles cleared for operations. No maintenance due.</p>
          ) : (
            <div className="space-y-3">
              <div className="p-3 bg-warning/10 border border-warning/20 rounded-xl flex items-start space-x-3 text-xs">
                <AlertTriangle className="text-warning shrink-0 mt-0.5" size={16} />
                <div>
                  <h5 className="font-semibold text-textPrimary">Odometer Limit Trigger - DL-01-AS-9876</h5>
                  <p className="text-textSecondary leading-snug mt-1">Brake pads alignment verification date overdue. Operational safety threshold warning.</p>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Quick Actions Panel */}
        <motion.div variants={itemVariants} className="glass-card p-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-textPrimary border-b border-gray-700/20 pb-3 mb-4">Dispatcher Quick Actions</h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <button 
                onClick={() => navigate('/shipments')}
                className="p-3 bg-bgPrimary hover:bg-bgPrimary/60 border border-gray-700/20 hover:border-gray-600 rounded-xl text-left cursor-pointer transition-all"
              >
                📦 <strong className="block mt-1 text-white font-semibold">Book Order</strong>
                <span className="text-[10px] text-textSecondary">Queue pending shipments</span>
              </button>

              <button 
                onClick={() => navigate('/tracking')}
                className="p-3 bg-bgPrimary hover:bg-bgPrimary/60 border border-gray-700/20 hover:border-gray-600 rounded-xl text-left cursor-pointer transition-all"
              >
                🗺️ <strong className="block mt-1 text-white font-semibold">Track Vehicles</strong>
                <span className="text-[10px] text-textSecondary">Observe simulated GPS</span>
              </button>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-700/10 text-xs flex justify-between items-center text-textSecondary">
            <span>Overall completion rate:</span>
            <strong className="text-success">{charts.completionRate}%</strong>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
