import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import LoadingSpinner from './components/common/LoadingSpinner';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const ResumeAnalyzer = lazy(() => import('./pages/ResumeAnalyzer'));
const InterviewPractice = lazy(() => import('./pages/InterviewPractice'));
const History = lazy(() => import('./pages/History'));
const SharedCritiquePage = lazy(() => import('./pages/SharedCritiquePage'));

function FullScreenLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] dark:bg-surface-950">
      <LoadingSpinner text="Loading Viva Mind..." />
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  return isAuthenticated ? <Navigate to="/" /> : children;
}

function RootRoute() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  return isAuthenticated ? <Layout /> : <LandingPage />;
}

function AppRoutes() {
  return (
    <Suspense fallback={<FullScreenLoader />}>
      <Routes>
        <Route path="/login" element={<PublicRoute><AuthPage /></PublicRoute>} />
        <Route path="/shared/:token" element={<SharedCritiquePage />} />
        <Route path="/" element={<RootRoute />}>
          <Route index element={<DashboardPage />} />
          <Route path="resume" element={<ProtectedRoute><ResumeAnalyzer /></ProtectedRoute>} />
          <Route path="interview" element={<ProtectedRoute><InterviewPractice /></ProtectedRoute>} />
          <Route path="history" element={<ProtectedRoute><History /></ProtectedRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
          <Analytics />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
