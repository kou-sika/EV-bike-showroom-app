import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Layout from './pages/Layout';
import Dashboard from './pages/Dashboard';
import Models from './pages/Models';
import Stock from './pages/Stock';
import Available from './pages/Available';
import NewDocument from './pages/NewDocument';
import Documents from './pages/Documents';
import TestRides from './pages/TestRides';
import Settings from './pages/Settings';

function Guard({ admin, children }) {
  const { user, ready } = useAuth();
  if (!ready) return <p className="center-note">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/app/available" replace />;
  return children;
}

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/app" element={<Guard><Layout /></Guard>}>
        <Route index element={<Navigate to={user?.role === 'admin' ? 'dashboard' : 'available'} replace />} />
        <Route path="dashboard" element={<Guard admin><Dashboard /></Guard>} />
        <Route path="models" element={<Guard admin><Models /></Guard>} />
        <Route path="stock" element={<Guard admin><Stock /></Guard>} />
        <Route path="settings" element={<Guard admin><Settings /></Guard>} />
        <Route path="available" element={<Available />} />
        <Route path="new" element={<NewDocument />} />
        <Route path="documents" element={<Documents />} />
        <Route path="test-rides" element={<TestRides />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
