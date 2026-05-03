import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Detect from './pages/Detect';
import History from './pages/History';
import Blogs from './pages/Blogs';
import Feedback from './pages/Feedback';
import AdminDashboard from './pages/AdminDashboard';

const LoadingScreen = () => (
  <div style={{ display: 'grid', placeItems: 'center', height: '100vh', color: 'var(--green)', fontWeight: 700 }}>
    Loading SafeURL...
  </div>
);

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return user?.role === 'admin' ? children : <Navigate to="/" replace />;
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={user ? <Navigate to="/detect" replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/detect" replace /> : <Register />} />
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/detect" element={<PrivateRoute><Detect /></PrivateRoute>} />
        <Route path="/history" element={<PrivateRoute><History /></PrivateRoute>} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
