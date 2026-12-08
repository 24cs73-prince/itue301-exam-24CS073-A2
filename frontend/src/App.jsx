import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import { useAuth } from './context/AuthContext';

// Lazy loaded: agent code goes into a separate chunk
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

function AgentRoute({ children }) {
  const { role } = useAuth();
  if (role !== 'agent') return <Navigate to="/my-parcels" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
        <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
        <Route
          path="/agent"
          element={
            <ProtectedRoute>
              <Suspense fallback={<p className="page">Loading agent tools...</p>}>
                <AgentRoute>
                  <AgentPanel />
                </AgentRoute>
              </Suspense>
            </ProtectedRoute>
          }
        />
        {/* anything else -> /my-parcels */}
        <Route path="*" element={<Navigate to="/my-parcels" replace />} />
      </Routes>
    </>
  );
}
