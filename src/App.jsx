import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import store from './redux/store';
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import FleetManager from './pages/FleetManager';
import DriverManager from './pages/DriverManager';
import ShipmentScheduler from './pages/ShipmentScheduler';
import LiveMap from './pages/LiveMap';
import Reports from './pages/Reports';

// Auth Route Guard
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Route wrapper that injects layout automatically
const LayoutWrapper = ({ children, allowedRoles = [] }) => {
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <DashboardLayout>{children}</DashboardLayout>
    </ProtectedRoute>
  );
};

export const App = () => {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          {/* Public Authentication Terminals */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected Logistics Dashboards */}
          <Route
            path="/"
            element={
              <LayoutWrapper allowedRoles={['Admin', 'Transport Manager', 'Dispatcher', 'Driver']}>
                <Dashboard />
              </LayoutWrapper>
            }
          />
          <Route
            path="/fleet"
            element={
              <LayoutWrapper allowedRoles={['Admin', 'Transport Manager']}>
                <FleetManager />
              </LayoutWrapper>
            }
          />
          <Route
            path="/drivers"
            element={
              <LayoutWrapper allowedRoles={['Admin', 'Transport Manager']}>
                <DriverManager />
              </LayoutWrapper>
            }
          />
          <Route
            path="/shipments"
            element={
              <LayoutWrapper allowedRoles={['Admin', 'Transport Manager', 'Dispatcher', 'Driver']}>
                <ShipmentScheduler />
              </LayoutWrapper>
            }
          />
          <Route
            path="/tracking"
            element={
              <LayoutWrapper allowedRoles={['Admin', 'Transport Manager', 'Dispatcher', 'Driver']}>
                <LiveMap />
              </LayoutWrapper>
            }
          />
          <Route
            path="/reports"
            element={
              <LayoutWrapper allowedRoles={['Admin', 'Transport Manager', 'Driver']}>
                <Reports />
              </LayoutWrapper>
            }
          />

          {/* Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
};

export default App;
