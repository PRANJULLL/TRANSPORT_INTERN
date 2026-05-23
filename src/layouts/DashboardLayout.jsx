import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';
import { markAllRead, clearNotifications } from '../redux/notificationSlice';
import { 
  LayoutDashboard, 
  Truck, 
  Users, 
  Compass, 
  CalendarRange, 
  FileText, 
  Bell, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  ShieldAlert, 
  UserCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const DashboardLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  
  const { user } = useSelector((state) => state.auth);
  const { notifications, unreadCount } = useSelector((state) => state.notifications);

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'light') {
      root.classList.add('light-theme');
    } else {
      root.classList.remove('light-theme');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleMarkAllRead = () => {
    dispatch(markAllRead());
  };

  // Define links based on Role
  const allLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['Admin', 'Transport Manager', 'Dispatcher', 'Driver'] },
    { name: 'Fleet Management', path: '/fleet', icon: Truck, roles: ['Admin', 'Transport Manager'] },
    { name: 'Driver Management', path: '/drivers', icon: Users, roles: ['Admin', 'Transport Manager'] },
    { name: 'Shipments Queue', path: '/shipments', icon: CalendarRange, roles: ['Admin', 'Transport Manager', 'Dispatcher', 'Driver'] },
    { name: 'Live Tracking Map', path: '/tracking', icon: Compass, roles: ['Admin', 'Transport Manager', 'Dispatcher', 'Driver'] },
    { name: 'Reports & Analytics', path: '/reports', icon: FileText, roles: ['Admin', 'Transport Manager', 'Driver'] },
  ];

  const allowedLinks = allLinks.filter(link => link.roles.includes(user?.role || ''));

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar - Desktop */}
      <motion.aside 
        animate={{ width: isSidebarOpen ? 260 : 70 }}
        className="hidden md:flex flex-col h-full bg-bgSecondary border-r border-gray-700/30 text-textSecondary select-none relative z-20"
      >
        {/* Brand Logo */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700/20 h-16">
          <div className="flex items-center space-x-2 overflow-hidden">
            <Truck className="h-6 w-6 text-accent shrink-0" />
            {isSidebarOpen && (
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-bold text-textPrimary whitespace-nowrap text-lg"
              >
                LogiSmart <span className="text-xs text-accent">v1.0</span>
              </motion.span>
            )}
          </div>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-textSecondary hover:text-textPrimary p-1 rounded-lg hover:bg-bgPrimary/40 transition-colors"
          >
            {isSidebarOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {allowedLinks.map((link) => {
            const isActive = location.pathname === link.path;
            const Icon = link.icon;
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center space-x-3 p-2.5 rounded-xl transition-all duration-200 group ${
                  isActive 
                    ? 'bg-accent/15 text-accent border border-accent/20 font-medium' 
                    : 'hover:bg-bgPrimary/50 hover:text-textPrimary border border-transparent'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-accent' : 'text-textSecondary group-hover:text-textPrimary'} />
                {isSidebarOpen && <span className="text-[15px]">{link.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Card footer */}
        {isSidebarOpen && (
          <div className="p-4 border-t border-gray-700/20 bg-bgPrimary/35 flex items-center justify-between">
            <div className="flex items-center space-x-2 overflow-hidden">
              <img 
                src={user?.avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=User'} 
                alt="avatar" 
                className="h-9 w-9 rounded-full bg-slate-700 border border-gray-600 shrink-0"
              />
              <div className="truncate">
                <p className="text-sm font-semibold text-textPrimary leading-none mb-1">{user?.name}</p>
                <span className="text-[10px] bg-accent/20 text-accent font-semibold px-2 py-0.5 rounded-full uppercase">
                  {user?.role}
                </span>
              </div>
            </div>
          </div>
        )}
      </motion.aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-bgPrimary text-textPrimary">
        {/* Top Navbar */}
        <header className="h-16 border-b border-gray-700/20 bg-bgSecondary flex items-center justify-between px-4 select-none relative z-10">
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-textSecondary hover:text-textPrimary p-1 rounded-lg"
            >
              <Menu size={22} />
            </button>
            <h1 className="text-lg font-bold tracking-tight hidden sm:block">
              {allowedLinks.find(link => location.pathname === link.path)?.name || 'Transport Logistics'}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            {/* Quick Role display */}
            <span className="hidden lg:inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gray-700/30 text-textSecondary border border-gray-700/30">
              Session: <strong className="text-textPrimary ml-1.5">{user?.role}</strong>
            </span>

            {/* Light/Dark Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-textSecondary hover:text-textPrimary hover:bg-bgPrimary/50 transition-colors"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} />}
            </button>

            {/* Notification bell dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="p-2 rounded-lg text-textSecondary hover:text-textPrimary hover:bg-bgPrimary/50 transition-colors relative"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-4 w-4 bg-danger text-white rounded-full text-[9px] font-bold flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Overlay Panel */}
              <AnimatePresence>
                {isNotifOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setIsNotifOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      className="absolute right-0 mt-2 w-80 glass-panel border border-gray-700/30 rounded-2xl shadow-xl z-40 p-4 max-h-[400px] overflow-y-auto"
                    >
                      <div className="flex items-center justify-between border-b border-gray-700/20 pb-2 mb-3">
                        <span className="font-bold text-sm">Notifications ({unreadCount})</span>
                        <div className="flex space-x-2">
                          <button onClick={handleMarkAllRead} className="text-xs text-accent hover:underline">
                            Read All
                          </button>
                          <button onClick={() => dispatch(clearNotifications())} className="text-xs text-danger hover:underline">
                            Clear
                          </button>
                        </div>
                      </div>

                      {notifications.length === 0 ? (
                        <p className="text-center text-xs text-textSecondary py-6">No new notifications</p>
                      ) : (
                        <div className="space-y-2.5">
                          {notifications.map((n) => (
                            <div 
                              key={n.id} 
                              className={`p-2.5 rounded-lg border text-xs transition-colors ${
                                n.read 
                                  ? 'bg-bgPrimary/30 border-transparent text-textSecondary' 
                                  : 'bg-accent/10 border-accent/20 text-textPrimary'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-bold truncate">{n.title}</span>
                                <span className="text-[10px] text-textSecondary">
                                  {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="leading-snug">{n.message}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-textSecondary hover:text-danger hover:bg-danger/10 transition-colors"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-bgPrimary">
          {children}
        </main>
      </div>

      {/* Mobile Drawer Navigation overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-30 md:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'tween' }}
              className="fixed top-0 bottom-0 left-0 w-64 bg-bgSecondary border-r border-gray-700/30 p-4 z-40 md:hidden flex flex-col"
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-700/20">
                <span className="font-bold text-textPrimary flex items-center space-x-2">
                  <Truck size={20} className="text-accent" />
                  <span>LogiSmart</span>
                </span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="text-textSecondary hover:text-textPrimary">
                  <X size={20} />
                </button>
              </div>
              <nav className="flex-1 space-y-2">
                {allowedLinks.map((link) => {
                  const isActive = location.pathname === link.path;
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.name}
                      to={link.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center space-x-3 p-3 rounded-xl transition-all ${
                        isActive 
                          ? 'bg-accent/15 text-accent border border-accent/20' 
                          : 'hover:bg-bgPrimary/50 text-textSecondary hover:text-textPrimary'
                      }`}
                    >
                      <Icon size={20} />
                      <span className="text-sm font-medium">{link.name}</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="pt-4 border-t border-gray-700/20 flex items-center space-x-2">
                <img 
                  src={user?.avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=User'} 
                  alt="avatar" 
                  className="h-9 w-9 rounded-full bg-slate-700 border border-gray-600"
                />
                <div className="truncate">
                  <p className="text-sm font-bold text-textPrimary">{user?.name}</p>
                  <span className="text-[10px] text-accent uppercase">{user?.role}</span>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardLayout;
