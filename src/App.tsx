import { Suspense, lazy, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ProtectedRoute, PublicRoute } from '@/components/ProtectedRoute';
import { PageLoader } from '@/components/ui/loading';

const LandingPage = lazy(() => import('@/pages/LandingPage'));
const SupermarketLogin = lazy(() => import('@/pages/supermarket/Login'));
const SupermarketRegister = lazy(() => import('@/pages/supermarket/Register'));
const SupermarketDashboard = lazy(() => import('@/pages/supermarket/Dashboard'));
const SupermarketProducts = lazy(() => import('@/pages/supermarket/Products'));
const SupermarketOrders = lazy(() => import('@/pages/supermarket/Orders'));
const SupermarketSettings = lazy(() => import('@/pages/supermarket/Settings'));
const SuperAdminLogin = lazy(() => import('@/pages/superadmin/Login'));
const SuperAdminDashboard = lazy(() => import('@/pages/superadmin/Dashboard'));
const SuperAdminSupermarkets = lazy(() => import('@/pages/superadmin/Supermarkets'));
const SuperAdminProducts = lazy(() => import('@/pages/superadmin/Products'));
const StorePage = lazy(() => import('@/pages/store/StorePage'));
const NotFound = lazy(() => import('@/pages/NotFound'));

const supermarketRoutes = [
  { path: '/supermarket/dashboard', element: <SupermarketDashboard /> },
  { path: '/supermarket/products', element: <SupermarketProducts /> },
  { path: '/supermarket/orders', element: <SupermarketOrders /> },
  { path: '/supermarket/settings', element: <SupermarketSettings /> },
];

const superAdminRoutes = [
  { path: '/superadmin/dashboard', element: <SuperAdminDashboard /> },
  { path: '/superadmin/supermarkets', element: <SuperAdminSupermarkets /> },
  { path: '/superadmin/products', element: <SuperAdminProducts /> },
];

function AppRoutes() {
  const supermarketProtectedRoutes = useMemo(
    () => supermarketRoutes.map((route) => (
      <Route
        key={route.path}
        path={route.path}
        element={
          <ProtectedRoute allowedRoles={['supermarket', 'superadmin']}>
            {route.element}
          </ProtectedRoute>
        }
      />
    )),
    []
  );

  const superAdminProtectedRoutes = useMemo(
    () => superAdminRoutes.map((route) => (
      <Route
        key={route.path}
        path={route.path}
        element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            {route.element}
          </ProtectedRoute>
        }
      />
    )),
    []
  );

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Suspense fallback={<PageLoader />}>
            <LandingPage />
          </Suspense>
        }
      />

      <Route
        path="/supermarket/login"
        element={
          <PublicRoute redirectIfAuthenticated allowedForRole="supermarket">
            <Suspense fallback={<PageLoader />}>
              <SupermarketLogin />
            </Suspense>
          </PublicRoute>
        }
      />
      <Route
        path="/supermarket/register"
        element={
          <PublicRoute redirectIfAuthenticated allowedForRole="supermarket">
            <Suspense fallback={<PageLoader />}>
              <SupermarketRegister />
            </Suspense>
          </PublicRoute>
        }
      />

      {supermarketProtectedRoutes}

      <Route
        path="/superadmin/login"
        element={
          <PublicRoute redirectIfAuthenticated allowedForRole="superadmin">
            <Suspense fallback={<PageLoader />}>
              <SuperAdminLogin />
            </Suspense>
          </PublicRoute>
        }
      />

      {superAdminProtectedRoutes}

      <Route
        path="/store/:storeSlug"
        element={
          <Suspense fallback={<PageLoader />}>
            <StorePage />
          </Suspense>
        }
      />

      <Route
        path="*"
        element={
          <Suspense fallback={<PageLoader />}>
            <NotFound />
          </Suspense>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <Router>
          <AppRoutes />
        </Router>
        <Toaster position="top-right" richColors />
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
