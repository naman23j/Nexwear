import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Orders from './pages/Orders';
import POS from './pages/POS';
import Customers from './pages/Customers';
import Profile from './pages/Profile';
import Forbidden from './pages/Forbidden';
import Register from './pages/Register';
import Landing from './pages/Landing';
import LoadingSpinner from './components/LoadingSpinner';

/** Redirect to landing if not authenticated */
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  if (!user) return <Navigate to="/landing" replace />;
  return children;
};

/** Restrict by allowed roles after authentication */
const RoleRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) {
    toast.error(`You don't have permission to access this page.`);
    return <Navigate to="/forbidden" replace />;
  }
  return children;
};

/** Redirect away from login if already authenticated */
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  if (user) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            {/* Public routes */}
            <Route
              path="/landing"
              element={
                <PublicRoute>
                  <Landing />
                </PublicRoute>
              }
            />

            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />

            <Route
              path="/register"
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }
            />

            <Route
              path="/forbidden"
              element={
                <ProtectedRoute>
                  <Forbidden />
                </ProtectedRoute>
              }
            />

            {/* Protected routes — wrapped in shared Layout */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route
                path="inventory"
                element={
                  <RoleRoute allowedRoles={['admin', 'manager']}>
                    <Inventory />
                  </RoleRoute>
                }
              />
              <Route path="orders" element={<Orders />} />
              <Route path="pos" element={<POS />} />
              <Route
                path="customers"
                element={
                  <RoleRoute allowedRoles={['admin', 'manager']}>
                    <Customers />
                  </RoleRoute>
                }
              />
              <Route path="profile" element={<Profile />} />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/landing" replace />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
