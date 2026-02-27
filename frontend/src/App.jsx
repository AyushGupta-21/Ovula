import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import Home     from './pages/Home';
import Cycle    from './pages/Cycle';
import Shop     from './pages/Shop';
import Explore  from './pages/Explore';
import Profile  from './pages/Profile';
import Login    from './pages/Login';
import Register from './pages/Register';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/"         element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/cycle"    element={<ProtectedRoute><Cycle /></ProtectedRoute>} />
          <Route path="/shop"     element={<ProtectedRoute><Shop /></ProtectedRoute>} />
          <Route path="/explore"  element={<ProtectedRoute><Explore /></ProtectedRoute>} />
          <Route path="/profile"  element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="*"         element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
