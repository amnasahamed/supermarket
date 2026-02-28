import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from '@/components/ThemeProvider';
import { hydrateStoresFromDatabase } from '@/store';

// Pages
import LandingPage from '@/pages/LandingPage';
import SupermarketLogin from '@/pages/supermarket/Login';
import SupermarketRegister from '@/pages/supermarket/Register';
import SupermarketDashboard from '@/pages/supermarket/Dashboard';
import SupermarketProducts from '@/pages/supermarket/Products';
import SupermarketOrders from '@/pages/supermarket/Orders';
import SupermarketSettings from '@/pages/supermarket/Settings';
import SuperAdminLogin from '@/pages/superadmin/Login';
import SuperAdminDashboard from '@/pages/superadmin/Dashboard';
import SuperAdminSupermarkets from '@/pages/superadmin/Supermarkets';
import SuperAdminProducts from '@/pages/superadmin/Products';
import StorePage from '@/pages/store/StorePage';
import NotFound from '@/pages/NotFound';

function DatabaseBootstrapper() {
  useEffect(() => {
    void hydrateStoresFromDatabase();
  }, []);

  return null;
}

function App() {
  return (
    <ThemeProvider defaultTheme="light">
      <Router>
        <DatabaseBootstrapper />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          
          {/* Supermarket Auth Routes */}
          <Route path="/supermarket/login" element={<SupermarketLogin />} />
          <Route path="/supermarket/register" element={<SupermarketRegister />} />
          
          {/* Supermarket Admin Routes */}
          <Route path="/supermarket/dashboard" element={<SupermarketDashboard />} />
          <Route path="/supermarket/products" element={<SupermarketProducts />} />
          <Route path="/supermarket/orders" element={<SupermarketOrders />} />
          <Route path="/supermarket/settings" element={<SupermarketSettings />} />
          
          {/* Super Admin Routes */}
          <Route path="/superadmin/login" element={<SuperAdminLogin />} />
          <Route path="/superadmin/dashboard" element={<SuperAdminDashboard />} />
          <Route path="/superadmin/supermarkets" element={<SuperAdminSupermarkets />} />
          <Route path="/superadmin/products" element={<SuperAdminProducts />} />
          
          {/* Public Store Routes - Dynamic store slug */}
          <Route path="/store/:storeSlug" element={<StorePage />} />
          
          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
      <Toaster position="top-right" />
    </ThemeProvider>
  );
}

export default App;
