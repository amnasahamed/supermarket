import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Store,
  Package,
  LogOut,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  ArrowRight,
  Activity,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useAuthStore, useSupermarketsStore, useProductsStore, useOrdersStore } from '@/store';

// Sidebar Component
function Sidebar() {
  const navigate = useNavigate();
  const { logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/superadmin/dashboard', active: true },
    { icon: Store, label: 'Supermarkets', href: '/superadmin/supermarkets' },
    { icon: Package, label: 'Products', href: '/superadmin/products' },
  ];

  return (
    <aside className="w-64 bg-slate border-r border-slate-700 h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-6 border-b border-slate-700">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-sage flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-heading font-semibold text-white">Grocto Admin</span>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.label}
            to={item.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
              item.active
                ? 'bg-sage/20 text-sage'
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <Button
          variant="outline"
          className="w-full justify-start gap-2 border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>
    </aside>
  );
}

// Stat Card Component
function StatCard({ 
  title, 
  value, 
  change, 
  changeType, 
  icon: Icon,
  color 
}: { 
  title: string; 
  value: string; 
  change: string; 
  changeType: 'up' | 'down';
  icon: React.ElementType;
  color: string;
}) {
  return (
    <Card className="border-0 shadow-soft bg-slate-800">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-slate-400 text-sm mb-1">{title}</p>
            <h3 className="text-2xl font-heading font-bold text-white">{value}</h3>
            <div className={`flex items-center gap-1 mt-2 text-sm ${
              changeType === 'up' ? 'text-green-400' : 'text-red-400'
            }`}>
              {changeType === 'up' ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span>{change}</span>
            </div>
          </div>
          <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Recent Supermarkets Component
function RecentSupermarkets() {
  const { supermarkets } = useSupermarketsStore();
  const recentStores = supermarkets.slice(0, 5);

  return (
    <Card className="border-0 shadow-soft bg-slate-800">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-lg font-heading text-white">Recent Supermarkets</CardTitle>
        <Link to="/superadmin/supermarkets">
          <Button variant="ghost" size="sm" className="text-sage">
            View All
            <ArrowRight className="ml-1 w-4 h-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentStores.map((store) => (
            <div
              key={store.id}
              className="flex items-center justify-between p-4 rounded-xl bg-slate-700/50 hover:bg-slate-700 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-sage/20 flex items-center justify-center">
                  <Store className="w-5 h-5 text-sage" />
                </div>
                <div>
                  <p className="font-medium text-white">{store.name}</p>
                  <p className="text-sm text-slate-400">{store.email}</p>
                </div>
              </div>
              <div className="text-right">
                <Badge className={store.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                  {store.isActive ? 'Active' : 'Inactive'}
                </Badge>
                <p className="text-sm text-slate-400 mt-1">{store.productsCount} products</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Platform Overview Component
function PlatformOverview() {
  const { products } = useProductsStore();
  const { orders } = useOrdersStore();
  const { supermarkets } = useSupermarketsStore();

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <Card className="border-0 shadow-soft bg-gradient-to-br from-sage to-mint">
      <CardContent className="p-6">
        <h3 className="text-lg font-heading font-semibold text-white mb-6">
          Platform Overview
        </h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-white/70 text-sm mb-1">Total Stores</p>
            <p className="text-3xl font-heading font-bold text-white">{supermarkets.length}</p>
          </div>
          <div>
            <p className="text-white/70 text-sm mb-1">Total Products</p>
            <p className="text-3xl font-heading font-bold text-white">{products.length}</p>
          </div>
          <div>
            <p className="text-white/70 text-sm mb-1">Total Orders</p>
            <p className="text-3xl font-heading font-bold text-white">{orders.length}</p>
          </div>
          <div>
            <p className="text-white/70 text-sm mb-1">Total Revenue</p>
            <p className="text-3xl font-heading font-bold text-white">${totalRevenue.toFixed(0)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Main Dashboard
export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const { supermarkets } = useSupermarketsStore();
  const { products } = useProductsStore();
  const { orders } = useOrdersStore();

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'superadmin') {
      navigate('/superadmin/login');
    }
  }, [isAuthenticated, user, navigate]);

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  if (!isAuthenticated || user?.role !== 'superadmin') return null;

  return (
    <div className="min-h-screen bg-slate-900">
      <Sidebar />
      
      <main className="ml-64 p-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-heading font-bold text-white mb-2">
            Super Admin Dashboard
          </h1>
          <p className="text-slate-400">
            Platform overview and management
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <StatCard
            title="Total Revenue"
            value={`$${totalRevenue.toFixed(0)}`}
            change="+15.3%"
            changeType="up"
            icon={DollarSign}
            color="bg-sage"
          />
          <StatCard
            title="Supermarkets"
            value={supermarkets.length.toString()}
            change="+2"
            changeType="up"
            icon={Store}
            color="bg-lavender"
          />
          <StatCard
            title="Products"
            value={products.length.toString()}
            change="+24"
            changeType="up"
            icon={Package}
            color="bg-coral"
          />
          <StatCard
            title="Orders"
            value={orders.length.toString()}
            change="+18%"
            changeType="up"
            icon={ShoppingCart}
            color="bg-gold"
          />
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-2 space-y-8"
          >
            <RecentSupermarkets />
          </motion.div>

          {/* Right Column */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="space-y-8"
          >
            <PlatformOverview />
            
            <Card className="border-0 shadow-soft bg-slate-800">
              <CardContent className="p-6">
                <h4 className="font-medium text-white mb-4">Quick Actions</h4>
                <div className="space-y-3">
                  <Link to="/superadmin/supermarkets">
                    <Button variant="outline" className="w-full justify-start border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700">
                      <Store className="w-4 h-4 mr-2" />
                      Manage Supermarkets
                    </Button>
                  </Link>
                  <Link to="/superadmin/products">
                    <Button variant="outline" className="w-full justify-start border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700">
                      <Package className="w-4 h-4 mr-2" />
                      Manage Products
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
