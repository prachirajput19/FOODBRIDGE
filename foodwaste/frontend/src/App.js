import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PostFood from './pages/PostFood';
import BrowseFood from './pages/BrowseFood';
import FoodDetail from './pages/FoodDetail';
import MyClaims from './pages/MyClaims';
import IncomingClaims from './pages/IncomingClaims';
import Profile from './pages/Profile';
import Layout from './components/Layout';
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" replace />;
};

const RoleRoute = ({ children, role }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to="/dashboard" replace />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Navigate to="/dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="browse" element={<BrowseFood />} />
        <Route path="food/:id" element={<FoodDetail />} />
        <Route path="profile" element={<Profile />} />

        {/* Restaurant-only routes */}
        <Route path="post-food" element={<RoleRoute role="restaurant"><PostFood /></RoleRoute>} />
        <Route path="incoming-claims" element={<RoleRoute role="restaurant"><IncomingClaims /></RoleRoute>} />

        {/* NGO-only routes */}
        <Route path="my-claims" element={<RoleRoute role="ngo"><MyClaims /></RoleRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#1a1a2e',
              color: '#e2e8f0',
              border: '1px solid #2d3748',
              borderRadius: '12px',
              fontSize: '14px'
            }
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
