import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/api/Login';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import BookingStatus from './components/BookingStatus';
import AuditoriumList from './components/AuditoriumList';
import Signup from './components/api/Signup';
import BookAuditorium from './components/BookAuditorium';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import AuditoriumDetails from './components/AuditoriumDetails';
import AuditoriumManagement from './components/AuditoriumManagement';
import AuditoriumStatus from './components/AuditoriumStatus';
import AdminAuditoriumList from './components/AdminAuditoriumList';
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const isAuthenticated = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // For admin routes
  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  // For user routes
  if (!requireAdmin && user.role === 'admin') {
    return <Navigate to="/admin-dashboard" replace />;
  }

  return <Layout>{children}</Layout>;
};

const App = () => {
  return (
    <ErrorBoundary>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/auditorium-management" element={<AuditoriumManagement />} />
            <Route path="/auditorium-details" element={<AuditoriumDetails />} />
            <Route 
  path="/auditorium-list" 
  element={
    <ProtectedRoute>
      <AuditoriumList isAdmin={false} />
    </ProtectedRoute>
  } 
/>
// ...existing code...

{/* Admin routes */}
<Route
  path="/admin-dashboard"
  element={
    <ProtectedRoute requireAdmin={true}>
      <AdminDashboard />
    </ProtectedRoute>
  }
/>
<Route 
  path="/admin/auditorium-list" 
  element={
    <ProtectedRoute requireAdmin={true}>
      <AdminAuditoriumList />
    </ProtectedRoute>
  } 
/>
<Route path="/auditorium-management" element={
  <ProtectedRoute requireAdmin={true}>
    <AuditoriumManagement />
  </ProtectedRoute>
} />




        {/* User routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/auditorium-status" element={<AuditoriumStatus />} />

        {/* Admin routes */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute requireAdmin={true}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
          <Route path="/auditorium-details" element={<AuditoriumDetails />} />
  <Route path="/auditorium-management" element={<AuditoriumManagement />} />

        {/* Shared routes with role-based access */}
        <Route
          path="/booking-status"
          element={
            <ProtectedRoute>
              <BookingStatus />
            </ProtectedRoute>
          }
        />

        <Route
          path="/auditorium-list"
          element={
            <ProtectedRoute>
              <AuditoriumList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/book-auditorium"
          element={
            <ProtectedRoute>
              <BookAuditorium />
            </ProtectedRoute>
          }
        />

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </ErrorBoundary>
  );
};

export default App;