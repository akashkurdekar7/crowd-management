import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SitesProvider } from './context/SitesContext.tsx';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import LoginPage from './pages/LoginPage';
import { AuthProvider } from './context/AuthContext.tsx';

import { lazy, Suspense } from 'react';
import Loader from './components/ui/Loader';
const OverviewPage = lazy(() => import('./pages/OverviewPage'));
const CrowdEntriesPage = lazy(() => import('./pages/CrowdEntriesPage'));

function PageLoader() {
  return <Loader label="Loading your dashboard..." fullScreen />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <SitesProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />

              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<DashboardLayout />}>
                  <Route index element={<OverviewPage />} />

                  <Route path="entries" element={<CrowdEntriesPage />} />
                </Route>
              </Route>

              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>
        </SitesProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
