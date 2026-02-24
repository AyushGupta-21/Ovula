import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext.jsx";
import { ToastProvider } from "@/context/ToastContext.jsx";

import Layout from "@/components/layout/Layout.jsx";
import Home from "@/pages/Home.jsx";
import Calendar from "@/pages/Calendar.jsx";
import Insights from "@/pages/Insights.jsx";
import Diagnostics from "@/pages/Diagnostics.jsx";
import Profile from "@/pages/Profile.jsx";
import Login from "@/pages/Login.jsx";
import Signup from "@/pages/Signup.jsx";
import Onboarding from "@/pages/Onboarding.jsx";
import LoadingScreen from "@/components/ui/LoadingScreen.jsx";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (user) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"  element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />

      {/* Onboarding (auth'd but pre-setup) */}
      <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />

      {/* Main app (auth'd + layout) */}
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Home />} />
        <Route path="calendar"    element={<Calendar />} />
        <Route path="insights"    element={<Insights />} />
        <Route path="diagnostics" element={<Diagnostics />} />
        <Route path="profile"     element={<Profile />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
