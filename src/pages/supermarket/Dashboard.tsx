import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Settings,
  LogOut,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  ArrowRight,
  Copy,
  CheckCircle2,
  Store,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useAuthStore, useSupermarketsStore, useOrdersStore } from '@/store';
import { useState } from 'react';

// Sidebar Component
function Sidebar() {
  const navigate = useNavigate();
  const { logout, user } = useAuthStore();
  const { supermarkets } = useSupermarketsStore();
  
  const supermarket = supermarkets.find(s => s.id === user?.supermarketId);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/supermarket/dashboard', active: true },
    { icon: Package, label: 'Products', href: '/supermarket/products' },
    { icon: ShoppingCart, label: 'Orders', href: '/supermarket/orders' },
    { icon: Settings, label: 'Settings', href: '/supermarket/settings' },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-100 h-screen fixed left-0 top-0 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-100">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sage to-mint flex items-center justify-center">
            <Store className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-heading font-semibold text-slate">
            Grocto
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.label}
            to={item.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
              item.active
                ? 'bg-sage/10 text-sage'
                : 'text-grey hover:bg-gray-50 hover:text-slate'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Store Info */}
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-sage/10 flex items-center justify-center">
            <Store className="w-5 h-5 text-sage" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-slate truncate">
              {supermarket?.name || 'My Store'}
            </p>
            <p className="text-xs text-grey">Supermarket</p>
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full justify-start gap-2 text-grey hover:text-red-500"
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
    <Card className="border-0 shadow-soft hover:shadow-hover transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-grey text-sm mb-1">{title}</p>
            <h3 className="text-2xl font-heading font-bold text-slate">{value}</h3>
            <div className={`flex items-center gap-1 mt-2 text-sm ${
              changeType === 'up' ? 'text-green-500' : 'text-red-500'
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

// Recent Orders Component
function RecentOrders() {
  const { orders } = useOrdersStore();
  const { user } = useAuthStore();
  
  const recentOrders = orders
    .filter(o => o.supermarketId === user?.supermarketId)
    .slice(0, 5);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'confirmed': return 'bg-blue-100 text-blue-700';
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <Card className="border-0 shadow-soft">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-lg font-heading">Recent Orders</CardTitle>
        <Link to="/supermarket/orders">
          <Button variant="ghost" size="sm" className="text-sage">
            View All
            <ArrowRight className="ml-1 w-4 h-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {recentOrders.length === 0 ? (
          <div className="text-center py-8 text-grey">
            <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No orders yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between p-4 rounded-xl bg-sand/50 hover:bg-sand transition-colors"
              >
                <div>
                  <p className="font-medium text-slate">#{order.id.slice(-6)}</p>
                  <p className="text-sm text-grey">{order.customerName}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-slate">${order.total.toFixed(2)}</p>
                  <Badge className={getStatusColor(order.status)}>
                    {order.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Store Link Component
function StoreLink() {
  const { user } = useAuthStore();
  const { supermarkets } = useSupermarketsStore();
  const [copied, setCopied] = useState(false);
  
  const supermarket = supermarkets.find(s => s.id === user?.supermarketId);
  const storeUrl = supermarket 
    ? `${window.location.origin}/store/${supermarket.slug}`
    : '';

  const handleCopy = () => {
    navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    toast.success('Link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="border-0 shadow-soft bg-gradient-to-br from-sage to-mint">
      <CardContent className="p-6">
        <h3 className="text-lg font-heading font-semibold text-white mb-2">
          Your Store Link
        </h3>
        <p className="text-white/80 text-sm mb-4">
          Share this link with your customers
        </p>
        <div className="flex gap-2">
          <div className="flex-1 bg-white/20 backdrop-blur-sm rounded-lg px-4 py-3 text-white text-sm truncate">
            {storeUrl}
          </div>
          <Button
            variant="secondary"
            size="icon"
            onClick={handleCopy}
            className="bg-white/20 hover:bg-white/30 text-white"
          >
            {copied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Quick Actions Component
function QuickActions() {
  const actions = [
    { icon: Package, label: 'Add Product', href: '/supermarket/products', color: 'bg-lavender' },
    { icon: ShoppingCart, label: 'View Orders', href: '/supermarket/orders', color: 'bg-coral' },
    { icon: Settings, label: 'Settings', href: '/supermarket/settings', color: 'bg-gold' },
  ];

  return (
    <Card className="border-0 shadow-soft">
      <CardHeader>
        <CardTitle className="text-lg font-heading">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          {actions.map((action) => (
            <Link key={action.label} to={action.href}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-sand/50 hover:bg-sand transition-colors"
              >
                <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center`}>
                  <action.icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-sm font-medium text-slate">{action.label}</span>
              </motion.div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Main Dashboard
export default function SupermarketDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const { supermarkets } = useSupermarketsStore();
  
  const supermarket = supermarkets.find(s => s.id === user?.supermarketId);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/supermarket/login');
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-sand">
      <Sidebar />
      
      <main className="ml-64 p-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-heading font-bold text-slate mb-2">
            Welcome back, {supermarket?.name || 'Store Owner'}!
          </h1>
          <p className="text-grey">
            Here's what's happening with your store today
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
            value="$12,450"
            change="+12.5%"
            changeType="up"
            icon={DollarSign}
            color="bg-sage"
          />
          <StatCard
            title="Total Orders"
            value={supermarket?.ordersCount.toString() || '0'}
            change="+8.2%"
            changeType="up"
            icon={ShoppingCart}
            color="bg-lavender"
          />
          <StatCard
            title="Products"
            value={supermarket?.productsCount.toString() || '0'}
            change="+3"
            changeType="up"
            icon={Package}
            color="bg-coral"
          />
          <StatCard
            title="Customers"
            value="156"
            change="+24"
            changeType="up"
            icon={Users}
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
            <RecentOrders />
          </motion.div>

          {/* Right Column */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="space-y-8"
          >
            <StoreLink />
            <QuickActions />
          </motion.div>
        </div>
      </main>
    </div>
  );
}
