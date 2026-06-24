import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import Home from './pages/Home';
import Coverage from './pages/Coverage';
import Login from './pages/Login';
import Register from './pages/Register';

// Components
import ShareWidget from './components/ShareWidget';

// Dashboard Components
import DashboardLayout from './pages/Dashboard/DashboardLayout';
import UserHome from './pages/Dashboard/UserHome';
import AddParcel from './pages/Dashboard/AddParcel';
import UserParcels from './pages/Dashboard/UserParcels';
import Payment from './pages/Dashboard/Payment';
import AdminHome from './pages/Dashboard/AdminHome';
import AdminUsers from './pages/Dashboard/AdminUsers';
import AdminRiders from './pages/Dashboard/AdminRiders';
import AdminDeliveries from './pages/Dashboard/AdminDeliveries';
import RiderHome from './pages/Dashboard/RiderHome';
import UserSettings from './pages/Dashboard/UserSettings';

// Private Route Guard
function PrivateRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#090b0f' }}>
        <div style={{ color: '#ff4d6d', fontSize: '1.5rem', fontWeight: 'bold' }}>Loading AdAura Nextgen Agency...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/coverage" element={<Coverage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Dashboard Role-Based Routes */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardLayout />
            </PrivateRoute>
          }
        >
          {/* Default dashboard redirect based on role is handled inside DashboardLayout */}
          <Route path="user" element={<PrivateRoute allowedRoles={['user']}><UserHome /></PrivateRoute>} />
          <Route path="add-parcel" element={<PrivateRoute allowedRoles={['user']}><AddParcel /></PrivateRoute>} />
          <Route path="my-parcels" element={<PrivateRoute allowedRoles={['user']}><UserParcels /></PrivateRoute>} />
          <Route path="pay/:id" element={<PrivateRoute allowedRoles={['user']}><Payment /></PrivateRoute>} />
          
          <Route path="admin" element={<PrivateRoute allowedRoles={['admin']}><AdminHome /></PrivateRoute>} />
          <Route path="manage-users" element={<PrivateRoute allowedRoles={['admin']}><AdminUsers /></PrivateRoute>} />
          <Route path="manage-riders" element={<PrivateRoute allowedRoles={['admin']}><AdminRiders /></PrivateRoute>} />
          <Route path="manage-deliveries" element={<PrivateRoute allowedRoles={['admin']}><AdminDeliveries /></PrivateRoute>} />
          
          <Route path="rider" element={<PrivateRoute allowedRoles={['rider']}><RiderHome /></PrivateRoute>} />
          
          <Route path="settings" element={<UserSettings />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ShareWidget />
    </BrowserRouter>
  );
}

export default App;
