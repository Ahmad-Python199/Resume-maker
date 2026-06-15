import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';

// Pages
import Login    from './pages/Login';
import Signup   from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Analyzer  from './pages/Analyzer';
import JobMatch  from './pages/JobMatch';
import Optimizer from './pages/Optimizer';
import Builder   from './pages/Builder';
import Profile   from './pages/Profile';
import History   from './pages/History';

/* Layout wrapping all authenticated pages */
function AppLayout() {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login"  element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected routes */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/analyzer"  element={<Analyzer />} />
            <Route path="/job-match" element={<JobMatch />} />
            <Route path="/optimizer" element={<Optimizer />} />
            <Route path="/builder"   element={<Builder />} />
            <Route path="/profile"   element={<Profile />} />
            <Route path="/history"   element={<History />} />
          </Route>

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
