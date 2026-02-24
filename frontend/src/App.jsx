import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Editor from './pages/Editor';
import SharedView from './pages/SharedView';
import JoinInvite from './pages/JoinInvite';
import Navbar from './components/Navbar';

function PrivateRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuthStore();
  if (isLoading) return (
    <div className="loading-overlay">
      <div className="flex flex-col items-center gap-4">
        <div className="spinner spinner-lg" />
        <p className="text-secondary text-sm">Loading SlideCraft...</p>
      </div>
    </div>
  );
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuthStore();
  if (isLoading) return null;
  return !isAuthenticated ? children : <Navigate to="/dashboard" replace />;
}

export default function App() {
  const { initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, []);

  return (
    <div className="app bg-mesh">
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/join/:token" element={<JoinInvite />} />
        <Route
          path="/dashboard"
          element={<PrivateRoute><><Navbar /><Dashboard /></></PrivateRoute>}
        />
        <Route
          path="/editor/:id"
          element={<PrivateRoute><Editor /></PrivateRoute>}
        />
        <Route path="/share/:id" element={<SharedView />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
