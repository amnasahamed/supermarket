import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingCart,
  Store,
  Truck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore, useOrdersStore, useProductsStore, useSupermarketsStore } from '@/store';
import {
  formatCompactINR,
  formatINR,
  formatOrderId,
  orderStatusLabels,
  paymentMethodLabels,
} from '@/lib/india';

function Sidebar() {
  const navigate = useNavigate();
  const { logout, user } = useAuthStore();
  const { supermarkets } = useSupermarketsStore();

  const supermarket = supermarkets.find((store) => store.id === user?.supermarketId);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/supermarket/dashboard', active: true },
    { icon: Package, label: 'Products', href: '/supermarket/products' },
    { icon: ShoppingCart, label: 'Orders', href: '/supermarket/orders' },
    { icon: Store, label: 'Settings', href: '/supermarket/settings' },
  ];

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col border-r border-gray-100 bg-white lg:flex">
      <div className="border-b border-gray-100 p-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sage to-mint">
            <Store className="h-5 w-5 text-white" />
          </div>
          <span className="font-heading text-xl font-semibold text-slate">Grocto</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => (
          <Link
            key={item.label}
            to={item.href}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-colors ${
              item.active
                ? 'bg-sage/10 text-sage'
                : 'text-grey hover:bg-gray-50 hover:text-slate'
            }`}
          >
            <item.icon className="h-5 w-5" />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="border-t border-gray-100 p-4">
        <div className="mb-4 flex items-center gap-3 rounded-xl bg-sand/70 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage/10">
            <Store className="h-5 w-5 text-sage" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-slate">{supermarket?.name ?? 'My Store'}</p>
            <p className="text-xs text-grey">Owner Console</p>
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full justify-start gap-2 text-grey hover:text-red-500"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </aside>
  );
}

function MobileNav() {
  const links = [
    { label: 'Dashboard', href: '/supermarket/dashboard' },
    { label: 'Products', href: '/supermarket/products' },
    { label: 'Orders', href: '/supermarket/orders' },
    { label: 'Settings', href: '/supermarket/settings' },
  ];

  return (
    <div className="mb-4 flex gap-2 overflow-x-auto pb-2 lg:hidden">
      {links.map((link) => (
        <Link key={link.label} to={link.href}>
          <Button variant={link.label === 'Dashboard' ? 'default' : 'outline'} className="whitespace-nowrap">
            {link.label}
          </Button>
        </Link>
      ))}
    </div>
  );
}

function StatCard({
  title,
  value,
  helper,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  helper: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <Card className="border-0 shadow-soft">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="mb-1 text-sm text-grey">{title}</p>
            <h3 className="text-2xl font-heading font-bold text-slate">{value}</h3>
            <p className="mt-2 text-xs text-grey">{helper}</p>
          </div>
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const statusCardColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  packed: 'bg-purple-100 text-purple-700',
  out_for_delivery: 'bg-orange-100 text-orange-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function SupermarketDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const { supermarkets } = useSupermarketsStore();
  const { products } = useProductsStore();
  const { orders } = useOrdersStore();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/supermarket/login');
    }
  }, [isAuthenticated, navigate]);

  const supermarket = useMemo(
    () => supermarkets.find((store) => store.id === user?.supermarketId),
    [supermarkets, user?.supermarketId]
  );

  const storeOrders = useMemo(
    () => orders.filter((order) => order.supermarketId === user?.supermarketId),
    [orders, user?.supermarketId]
  );

  const storeProducts = useMemo(
    () =>
      products.filter(
        (product) => !product.supermarketId || product.supermarketId === user?.supermarketId
      ),
    [products, user?.supermarketId]
  );

  const dashboardStats = useMemo(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayOrders = storeOrders.filter((order) => new Date(order.createdAt) >= todayStart);
    const actionable = storeOrders.filter((order) =>
      ['pending', 'confirmed', 'packed', 'out_for_delivery'].includes(order.status)
    );
    const revenueToday = todayOrders
      .filter((order) => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.total, 0);
    const totalRevenue = storeOrders
      .filter((order) => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.total, 0);
    const khataDue = storeOrders
      .filter((order) => order.paymentMethod === 'pay_later' && order.paymentStatus !== 'paid')
      .reduce((sum, order) => sum + order.total, 0);

    return {
      todayOrdersCount: todayOrders.length,
      actionableCount: actionable.length,
      revenueToday,
      totalRevenue,
      khataDue,
    };
  }, [storeOrders]);

  const paymentSplit = useMemo(() => {
    const summary: Record<string, number> = { upi: 0, cash: 0, card: 0, pay_later: 0 };
    storeOrders.forEach((order) => {
      summary[order.paymentMethod] += order.total;
    });
    return summary;
  }, [storeOrders]);

  const slotLoad = useMemo(() => {
    const counts = new Map<string, number>();
    storeOrders.forEach((order) => {
      const key = order.deliverySlot || 'Unscheduled';
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4);
  }, [storeOrders]);

  const staffLoad = useMemo(() => {
    const counts = new Map<string, number>();
    storeOrders.forEach((order) => {
      if (!order.assignedStaffName) return;
      counts.set(order.assignedStaffName, (counts.get(order.assignedStaffName) || 0) + 1);
    });

    return (supermarket?.staff ?? []).map((staff) => ({
      ...staff,
      assignedOrders: counts.get(staff.name) || 0,
    }));
  }, [storeOrders, supermarket?.staff]);

  const recentOrders = useMemo(
    () => [...storeOrders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6),
    [storeOrders]
  );

  const storeUrl = supermarket ? `${window.location.origin}/store/${supermarket.slug}` : '';

  const handleCopy = () => {
    if (!storeUrl) return;
    navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    toast.success('Store link copied');
    setTimeout(() => setCopied(false), 1800);
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-sand">
      <Sidebar />

      <main className="p-4 sm:p-6 lg:ml-64 lg:p-8">
        <MobileNav />

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="mb-2 text-2xl font-heading font-bold text-slate sm:text-3xl">
            {supermarket?.name || 'Store'} Operations Dashboard
          </h1>
          <p className="text-grey">
            Keep deliveries on time, payments collected, and shelves restocked.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            title="Revenue Today"
            value={formatINR(dashboardStats.revenueToday)}
            helper={`Total lifetime ${formatCompactINR(dashboardStats.totalRevenue)}`}
            icon={IndianRupee}
            color="bg-sage"
          />
          <StatCard
            title="Orders Today"
            value={dashboardStats.todayOrdersCount.toString()}
            helper={`${dashboardStats.actionableCount} needing action`}
            icon={ShoppingCart}
            color="bg-lavender"
          />
          <StatCard
            title="Active Products"
            value={storeProducts.filter((product) => product.isActive).length.toString()}
            helper={`${storeProducts.filter((product) => product.stock <= (product.reorderLevel ?? 10)).length} low stock`}
            icon={Package}
            color="bg-coral"
          />
          <StatCard
            title="Khata Due"
            value={formatINR(dashboardStats.khataDue)}
            helper="Pay-later outstanding"
            icon={Users}
            color="bg-gold"
          />
        </motion.div>

        <div className="grid gap-6 xl:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6 xl:col-span-2"
          >
            <Card className="border-0 shadow-soft">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="font-heading text-lg">Live Order Queue</CardTitle>
                <Link to="/supermarket/orders">
                  <Button variant="ghost" size="sm" className="text-sage">
                    Manage Orders
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {recentOrders.length === 0 ? (
                  <div className="rounded-xl bg-sand/50 p-8 text-center text-grey">
                    No orders yet. Share your store link to start receiving orders.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentOrders.map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-col gap-3 rounded-xl bg-sand/60 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-semibold text-slate">#{formatOrderId(order.id)}</p>
                          <p className="text-sm text-grey">
                            {order.customerName} • {order.items.length} items • {order.deliverySlot || 'Next slot'}
                          </p>
                          <p className="text-xs text-grey">{paymentMethodLabels[order.paymentMethod]}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <p className="font-semibold text-sage">{formatINR(order.total)}</p>
                          <Badge className={statusCardColors[order.status]}>
                            {orderStatusLabels[order.status]}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="font-heading text-lg">Payment Mix</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {Object.entries(paymentSplit).map(([method, amount]) => (
                  <div key={method} className="rounded-xl border border-sage/10 bg-white p-4">
                    <p className="text-sm text-grey">{paymentMethodLabels[method]}</p>
                    <p className="text-xl font-semibold text-slate">{formatINR(amount)}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            <Card className="border-0 bg-gradient-to-br from-sage to-mint shadow-soft">
              <CardContent className="p-6 text-white">
                <h3 className="mb-1 font-heading text-lg font-semibold">Store Link</h3>
                <p className="mb-4 text-sm text-white/80">Share this on WhatsApp and housing groups</p>
                <div className="flex gap-2">
                  <div className="flex-1 truncate rounded-lg bg-white/20 px-3 py-2 text-sm">{storeUrl}</div>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={handleCopy}
                    className="bg-white/20 text-white hover:bg-white/30"
                  >
                    {copied ? <CheckCircle2 className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="font-heading text-lg">Busiest Delivery Slots</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {slotLoad.length === 0 ? (
                  <p className="text-sm text-grey">No slot trend yet.</p>
                ) : (
                  slotLoad.map(([slot, count]) => (
                    <div key={slot} className="flex items-center justify-between rounded-lg bg-sand/60 p-3">
                      <p className="text-sm text-slate">{slot}</p>
                      <Badge className="bg-sage/10 text-sage">{count} orders</Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="font-heading text-lg">Staff Assignment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {staffLoad.length === 0 ? (
                  <p className="text-sm text-grey">Add staff members in Settings to assign orders.</p>
                ) : (
                  staffLoad.map((staff) => (
                    <div key={staff.id} className="flex items-center justify-between rounded-lg bg-sand/60 p-3">
                      <div>
                        <p className="text-sm font-medium text-slate">{staff.name}</p>
                        <p className="text-xs capitalize text-grey">{staff.role}</p>
                      </div>
                      <Badge className="bg-slate/10 text-slate">
                        {staff.assignedOrders} assigned
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="border-0 bg-sand/60 shadow-soft">
              <CardContent className="space-y-2 p-5 text-sm text-grey">
                <p className="font-medium text-slate">Ops checklist for today</p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-sage" />
                  Confirm pending orders within 5 minutes.
                </p>
                <p className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-sage" />
                  Assign rider before the delivery slot starts.
                </p>
                <p className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4 text-sage" />
                  Collect UPI proof for high-value COD conversions.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
