import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Store,
  Truck,
  User,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  useAuthStore,
  useOrdersStore,
  useSupermarketsStore,
  type Order,
  type OrderStatus,
  type PaymentStatus,
} from '@/store';
import {
  deliveryTypeLabels,
  formatINR,
  formatOrderId,
  normalizePhoneForWhatsApp,
  orderStatusLabels,
  paymentMethodLabels,
  paymentStatusLabels,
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
    { icon: LayoutDashboard, label: 'Dashboard', href: '/supermarket/dashboard' },
    { icon: Package, label: 'Products', href: '/supermarket/products' },
    { icon: ShoppingCart, label: 'Orders', href: '/supermarket/orders', active: true },
    { icon: Settings, label: 'Settings', href: '/supermarket/settings' },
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
        <div className="mb-4 flex items-center gap-3 rounded-xl bg-sand/60 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage/10">
            <Store className="h-5 w-5 text-sage" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-slate">{supermarket?.name ?? 'Store'}</p>
            <p className="text-xs text-grey">Order Desk</p>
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
          <Button variant={link.label === 'Orders' ? 'default' : 'outline'} className="whitespace-nowrap">
            {link.label}
          </Button>
        </Link>
      ))}
    </div>
  );
}

const statusConfig: Record<OrderStatus, { color: string; icon: React.ElementType }> = {
  pending: { color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: Clock },
  confirmed: { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: CheckCircle2 },
  packed: { color: 'bg-purple-100 text-purple-700 border-purple-200', icon: Package },
  out_for_delivery: { color: 'bg-orange-100 text-orange-700 border-orange-200', icon: Truck },
  delivered: { color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle2 },
  cancelled: { color: 'bg-red-100 text-red-700 border-red-200', icon: XCircle },
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  paid: 'bg-green-100 text-green-700',
  partially_paid: 'bg-blue-100 text-blue-700',
};

const orderStatusFlow: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['packed', 'cancelled'],
  packed: ['out_for_delivery', 'delivered', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

function OrderDetailsDialog({
  order,
  open,
  onClose,
  onStatusChange,
  onAssignStaff,
  onPaymentStatusChange,
  staff,
}: {
  order: Order | null;
  open: boolean;
  onClose: () => void;
  onStatusChange: (status: OrderStatus) => void;
  onAssignStaff: (staffId: string) => void;
  onPaymentStatusChange: (status: PaymentStatus) => void;
  staff: { id: string; name: string; role: string }[];
}) {
  if (!order) return null;

  const StatusIcon = statusConfig[order.status].icon;

  const nextStatuses =
    order.deliveryType === 'pickup'
      ? orderStatusFlow[order.status].filter((status) => status !== 'out_for_delivery')
      : orderStatusFlow[order.status];

  const message = encodeURIComponent(
    `Hi ${order.customerName}, your order #${formatOrderId(order.id)} is ${orderStatusLabels[
      order.status
    ].toLowerCase()}. Total ${formatINR(order.total)}.`
  );

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-3 text-xl font-heading">
            Order #{formatOrderId(order.id)}
            <Badge className={statusConfig[order.status].color}>
              <StatusIcon className="mr-1 h-3 w-3" />
              {orderStatusLabels[order.status]}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="border-sage/10">
              <CardContent className="space-y-2 p-4 text-sm">
                <p className="font-semibold text-slate">Customer</p>
                <p className="text-slate">{order.customerName}</p>
                <p className="text-grey">{order.customerPhone}</p>
                <p className="text-grey">{deliveryTypeLabels[order.deliveryType]}</p>
                <p className="text-grey">Slot: {order.deliverySlot || 'Next available'}</p>
                {order.deliveryAddress && (
                  <p className="flex items-start gap-2 text-grey">
                    <MapPin className="mt-0.5 h-4 w-4 text-sage" />
                    <span>{order.deliveryAddress}</span>
                  </p>
                )}
                {order.landmark && <p className="text-grey">Landmark: {order.landmark}</p>}
              </CardContent>
            </Card>

            <Card className="border-sage/10">
              <CardContent className="space-y-3 p-4 text-sm">
                <p className="font-semibold text-slate">Payment & Assignment</p>
                <p className="text-grey">Mode: {paymentMethodLabels[order.paymentMethod]}</p>
                <div className="flex items-center gap-2">
                  <span className="text-grey">Status:</span>
                  <Badge className={paymentStatusStyles[order.paymentStatus]}>
                    {paymentStatusLabels[order.paymentStatus]}
                  </Badge>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-grey">Payment status</label>
                  <select
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
                    value={order.paymentStatus}
                    onChange={(event) => onPaymentStatusChange(event.target.value as PaymentStatus)}
                  >
                    <option value="pending">Pending</option>
                    <option value="partially_paid">Partially paid</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-grey">Assigned staff</label>
                  <select
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
                    value={order.assignedStaffId ?? ''}
                    onChange={(event) => onAssignStaff(event.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {staff.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} ({member.role})
                      </option>
                    ))}
                  </select>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-sage/10">
            <CardContent className="space-y-3 p-4">
              <p className="font-semibold text-slate">Items</p>
              {order.items.map((item) => {
                const itemPrice = item.supermarketPrice ?? item.price;
                return (
                  <div key={item.id} className="flex items-center justify-between rounded-lg bg-sand/60 p-3">
                    <div>
                      <p className="font-medium text-slate">{item.name}</p>
                      <p className="text-xs text-grey">
                        {item.quantity} x {formatINR(itemPrice)}
                      </p>
                    </div>
                    <p className="font-semibold text-sage">{formatINR(item.quantity * itemPrice)}</p>
                  </div>
                );
              })}
              <div className="space-y-1 border-t border-gray-100 pt-3 text-sm">
                <div className="flex items-center justify-between text-grey">
                  <span>Subtotal</span>
                  <span>{formatINR(order.subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-grey">
                  <span>Delivery</span>
                  <span>{order.deliveryFee ? formatINR(order.deliveryFee) : 'Free'}</span>
                </div>
                <div className="flex items-center justify-between text-base font-semibold text-slate">
                  <span>Total</span>
                  <span className="text-sage">{formatINR(order.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {order.notes && (
            <div className="rounded-xl border border-yellow-100 bg-yellow-50 p-4 text-sm text-yellow-900">
              <p className="font-medium">Customer note</p>
              <p>{order.notes}</p>
            </div>
          )}

          {nextStatuses.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate">Update order status</p>
              <div className="flex flex-wrap gap-2">
                {nextStatuses.map((status) => (
                  <Button
                    key={status}
                    type="button"
                    onClick={() => onStatusChange(status)}
                    variant={status === 'cancelled' ? 'outline' : 'default'}
                    className={
                      status === 'cancelled'
                        ? 'border-red-200 text-red-600 hover:bg-red-50'
                        : 'bg-sage text-white hover:bg-sage-dark'
                    }
                  >
                    {orderStatusLabels[status]}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <a
            href={`https://wa.me/${normalizePhoneForWhatsApp(order.customerPhone)}?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl bg-green-500 py-3 font-medium text-white transition-colors hover:bg-green-600"
          >
            <MessageCircle className="h-5 w-5" />
            Message customer on WhatsApp
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function OrderRow({ order, onClick }: { order: Order; onClick: () => void }) {
  const StatusIcon = statusConfig[order.status].icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="rounded-2xl bg-white shadow-soft"
    >
      <button
        type="button"
        className="w-full p-4 text-left transition-colors hover:bg-sand/40"
        onClick={onClick}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage/10">
              <User className="h-5 w-5 text-sage" />
            </div>
            <div>
              <p className="font-semibold text-slate">#{formatOrderId(order.id)}</p>
              <p className="text-sm text-grey">{order.customerName}</p>
              <p className="text-xs text-grey">
                {order.items.length} items • {order.deliverySlot || 'Next available'} • {paymentMethodLabels[order.paymentMethod]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="font-semibold text-sage">{formatINR(order.total)}</p>
              <p className="text-xs text-grey">
                {new Date(order.createdAt).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </p>
            </div>
            <Badge className={statusConfig[order.status].color}>
              <StatusIcon className="mr-1 h-3 w-3" />
              {orderStatusLabels[order.status]}
            </Badge>
          </div>
        </div>
      </button>
    </motion.div>
  );
}

export default function SupermarketOrders() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const { orders, updateOrder } = useOrdersStore();
  const { supermarkets } = useSupermarketsStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | Order['paymentMethod']>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/supermarket/login');
    }
  }, [isAuthenticated, navigate]);

  const supermarket = supermarkets.find((store) => store.id === user?.supermarketId);
  const staff = (supermarket?.staff ?? []).map((member) => ({
    id: member.id,
    name: member.name,
    role: member.role,
  }));

  const filteredOrders = useMemo(() => {
    return orders
      .filter((order) => order.supermarketId === user?.supermarketId)
      .filter((order) => {
        const query = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !query ||
          order.customerName.toLowerCase().includes(query) ||
          order.id.toLowerCase().includes(query) ||
          order.customerPhone.toLowerCase().includes(query);
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        const matchesPayment = paymentFilter === 'all' || order.paymentMethod === paymentFilter;
        return matchesSearch && matchesStatus && matchesPayment;
      })
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }, [orders, paymentFilter, searchQuery, statusFilter, user?.supermarketId]);

  const stats = useMemo(() => {
    const storeOrders = orders.filter((order) => order.supermarketId === user?.supermarketId);
    const openOrders = storeOrders.filter((order) =>
      ['pending', 'confirmed', 'packed', 'out_for_delivery'].includes(order.status)
    ).length;
    const deliveredToday = storeOrders.filter((order) => {
      const orderDate = new Date(order.createdAt);
      const today = new Date();
      return (
        order.status === 'delivered' &&
        orderDate.getDate() === today.getDate() &&
        orderDate.getMonth() === today.getMonth() &&
        orderDate.getFullYear() === today.getFullYear()
      );
    }).length;
    const pendingPayment = storeOrders
      .filter((order) => order.paymentStatus !== 'paid')
      .reduce((sum, order) => sum + order.total, 0);
    const totalRevenue = storeOrders
      .filter((order) => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.total, 0);

    return { openOrders, deliveredToday, pendingPayment, totalRevenue };
  }, [orders, user?.supermarketId]);

  const saveOrder = (updated: Order, successText: string) => {
    updateOrder(updated);
    setSelectedOrder(updated);
    toast.success(successText);
  };

  const handleStatusChange = (status: OrderStatus) => {
    if (!selectedOrder) return;
    saveOrder({ ...selectedOrder, status }, `Order marked as ${orderStatusLabels[status]}`);
  };

  const handleAssignStaff = (staffId: string) => {
    if (!selectedOrder) return;
    const staffMember = staff.find((member) => member.id === staffId);
    saveOrder(
      {
        ...selectedOrder,
        assignedStaffId: staffId || undefined,
        assignedStaffName: staffMember?.name,
      },
      staffId ? 'Staff assigned' : 'Staff unassigned'
    );
  };

  const handlePaymentStatusChange = (status: PaymentStatus) => {
    if (!selectedOrder) return;
    saveOrder({ ...selectedOrder, paymentStatus: status }, 'Payment status updated');
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-sand">
      <Sidebar />

      <main className="p-4 sm:p-6 lg:ml-64 lg:p-8">
        <MobileNav />

        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="mb-2 text-2xl font-heading font-bold text-slate sm:text-3xl">Orders</h1>
          <p className="text-grey">Track packing, riders, slots and payments in one place.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          <Card className="border-0 shadow-soft">
            <CardContent className="p-4">
              <p className="text-sm text-grey">Open Orders</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.openOrders}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-soft">
            <CardContent className="p-4">
              <p className="text-sm text-grey">Delivered Today</p>
              <p className="text-2xl font-bold text-green-600">{stats.deliveredToday}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-soft">
            <CardContent className="p-4">
              <p className="text-sm text-grey">Pending Payment</p>
              <p className="text-2xl font-bold text-red-600">{formatINR(stats.pendingPayment)}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-soft">
            <CardContent className="p-4">
              <p className="text-sm text-grey">Revenue</p>
              <p className="text-2xl font-bold text-sage">{formatINR(stats.totalRevenue)}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6 flex flex-col gap-3"
        >
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-grey" />
            <Input
              placeholder="Search order, customer or phone"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="h-12 rounded-xl pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['all', 'pending', 'confirmed', 'packed', 'out_for_delivery', 'delivered', 'cancelled'] as const).map(
              (status) => (
                <Button
                  key={status}
                  variant={statusFilter === status ? 'default' : 'outline'}
                  onClick={() => setStatusFilter(status)}
                  className={statusFilter === status ? 'bg-sage text-white hover:bg-sage-dark' : ''}
                  size="sm"
                >
                  {status === 'all' ? 'All statuses' : orderStatusLabels[status]}
                </Button>
              )
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {(['all', 'upi', 'cash', 'card', 'pay_later'] as const).map((payment) => (
              <Button
                key={payment}
                variant={paymentFilter === payment ? 'default' : 'outline'}
                onClick={() => setPaymentFilter(payment)}
                size="sm"
                className={paymentFilter === payment ? 'bg-slate text-white hover:bg-slate/90' : ''}
              >
                {payment === 'all' ? 'All payments' : paymentMethodLabels[payment]}
              </Button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          {filteredOrders.map((order) => (
            <OrderRow key={order.id} order={order} onClick={() => setSelectedOrder(order)} />
          ))}
        </motion.div>

        {filteredOrders.length === 0 && (
          <div className="py-16 text-center">
            <ShoppingCart className="mx-auto mb-4 h-16 w-16 text-grey/30" />
            <h3 className="mb-2 text-lg font-medium text-slate">No orders found</h3>
            <p className="text-grey">New orders will appear here as customers place them.</p>
          </div>
        )}

        <OrderDetailsDialog
          order={selectedOrder}
          open={Boolean(selectedOrder)}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={handleStatusChange}
          onAssignStaff={handleAssignStaff}
          onPaymentStatusChange={handlePaymentStatusChange}
          staff={staff}
        />
      </main>
    </div>
  );
}
