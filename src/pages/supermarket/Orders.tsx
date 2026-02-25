import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Settings,
  LogOut,
  Search,
  Store,
  MessageCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useAuthStore, useOrdersStore, useSupermarketsStore } from '@/store';

// Sidebar Component (reused)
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
    { icon: LayoutDashboard, label: 'Dashboard', href: '/supermarket/dashboard' },
    { icon: Package, label: 'Products', href: '/supermarket/products' },
    { icon: ShoppingCart, label: 'Orders', href: '/supermarket/orders', active: true },
    { icon: Settings, label: 'Settings', href: '/supermarket/settings' },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-100 h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-6 border-b border-gray-100">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sage to-mint flex items-center justify-center">
            <Store className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-heading font-semibold text-slate">Grocto</span>
        </Link>
      </div>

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

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-sage/10 flex items-center justify-center">
            <Store className="w-5 h-5 text-sage" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-slate truncate">{supermarket?.name || 'My Store'}</p>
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

// Order Status Config
const statusConfig = {
  pending: {
    label: 'Pending',
    color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    icon: Clock,
  },
  confirmed: {
    label: 'Confirmed',
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    icon: CheckCircle2,
  },
  delivered: {
    label: 'Delivered',
    color: 'bg-green-100 text-green-700 border-green-200',
    icon: Truck,
  },
  cancelled: {
    label: 'Cancelled',
    color: 'bg-red-100 text-red-700 border-red-200',
    icon: XCircle,
  },
};

// Order Details Dialog
function OrderDetailsDialog({ order, open, onClose, onStatusChange }: { 
  order: any; 
  open: boolean; 
  onClose: () => void;
  onStatusChange: (status: string) => void;
}) {
  if (!order) return null;

  const StatusIcon = statusConfig[order.status as keyof typeof statusConfig]?.icon || Clock;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-heading flex items-center gap-3">
            Order #{order.id.slice(-6)}
            <Badge className={statusConfig[order.status as keyof typeof statusConfig]?.color}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {statusConfig[order.status as keyof typeof statusConfig]?.label}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Customer Info */}
          <div className="p-4 rounded-xl bg-sand/50">
            <h4 className="font-medium text-slate mb-3">Customer Information</h4>
            <div className="space-y-2 text-sm">
              <p><span className="text-grey">Name:</span> {order.customerName}</p>
              <p><span className="text-grey">Phone:</span> {order.customerPhone}</p>
            </div>
          </div>

          {/* Order Items */}
          <div>
            <h4 className="font-medium text-slate mb-3">Order Items</h4>
            <div className="space-y-3">
              {order.items.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-sand/30">
                  <div className="flex items-center gap-3">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-sage/10 flex items-center justify-center">
                        <Package className="w-5 h-5 text-sage" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-slate">{item.name}</p>
                      <p className="text-sm text-grey">{item.quantity} x ${item.price.toFixed(2)}</p>
                    </div>
                  </div>
                  <p className="font-medium text-sage">
                    ${(item.quantity * item.price).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <span className="text-grey">Total</span>
            <span className="text-2xl font-heading font-bold text-sage">
              ${order.total.toFixed(2)}
            </span>
          </div>

          {/* Notes */}
          {order.notes && (
            <div className="p-4 rounded-xl bg-yellow-50 border border-yellow-100">
              <p className="text-sm text-yellow-800">
                <span className="font-medium">Customer Note:</span> {order.notes}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            {order.status === 'pending' && (
              <>
                <Button
                  onClick={() => onStatusChange('confirmed')}
                  className="flex-1 bg-sage hover:bg-sage-dark"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Confirm Order
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onStatusChange('cancelled')}
                  className="flex-1 border-red-200 text-red-500 hover:bg-red-50"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </>
            )}
            {order.status === 'confirmed' && (
              <Button
                onClick={() => onStatusChange('delivered')}
                className="w-full bg-sage hover:bg-sage-dark"
              >
                <Truck className="w-4 h-4 mr-2" />
                Mark as Delivered
              </Button>
            )}
          </div>

          {/* WhatsApp Button */}
          <a
            href={`https://wa.me/${order.customerPhone}?text=Hello%20${order.customerName},%20regarding%20your%20order%20#${order.id.slice(-6)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-green-500 text-white hover:bg-green-600 transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            Contact Customer on WhatsApp
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Order Row Component
function OrderRow({ 
  order, 
  onClick
}: { 
  order: any; 
  onClick: () => void;
}) {
  const StatusIcon = statusConfig[order.status as keyof typeof statusConfig]?.icon || Clock;

  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white rounded-2xl shadow-soft overflow-hidden"
    >
      <div 
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-sand/30 transition-colors"
        onClick={onClick}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-sage/10 flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-sage" />
          </div>
          <div>
            <p className="font-medium text-slate">#{order.id.slice(-6)}</p>
            <p className="text-sm text-grey">{order.customerName}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-medium text-sage">${order.total.toFixed(2)}</p>
            <p className="text-sm text-grey">{order.items.length} items</p>
          </div>
          <Badge className={statusConfig[order.status as keyof typeof statusConfig]?.color}>
            <StatusIcon className="w-3 h-3 mr-1" />
            {statusConfig[order.status as keyof typeof statusConfig]?.label}
          </Badge>
        </div>
      </div>
    </motion.div>
  );
}

// Main Orders Page
export default function SupermarketOrders() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const { orders, updateOrder } = useOrdersStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/supermarket/login');
    }
  }, [isAuthenticated, navigate]);

  const filteredOrders = orders
    .filter(order => order.supermarketId === user?.supermarketId)
    .filter(order => {
      const matchesSearch = 
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleStatusChange = (newStatus: string) => {
    if (selectedOrder) {
      updateOrder({ ...selectedOrder, status: newStatus });
      toast.success(`Order marked as ${newStatus}`);
      setSelectedOrder(null);
    }
  };

  const stats = {
    pending: orders.filter(o => o.supermarketId === user?.supermarketId && o.status === 'pending').length,
    confirmed: orders.filter(o => o.supermarketId === user?.supermarketId && o.status === 'confirmed').length,
    delivered: orders.filter(o => o.supermarketId === user?.supermarketId && o.status === 'delivered').length,
    total: orders.filter(o => o.supermarketId === user?.supermarketId).reduce((sum, o) => sum + o.total, 0),
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-sand">
      <Sidebar />
      
      <main className="ml-64 p-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-heading font-bold text-slate mb-2">
            Orders
          </h1>
          <p className="text-grey">
            Manage and track customer orders
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-4 gap-4 mb-8"
        >
          <Card className="border-0 shadow-soft">
            <CardContent className="p-4">
              <p className="text-grey text-sm mb-1">Pending</p>
              <p className="text-2xl font-heading font-bold text-yellow-600">{stats.pending}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-soft">
            <CardContent className="p-4">
              <p className="text-grey text-sm mb-1">Confirmed</p>
              <p className="text-2xl font-heading font-bold text-blue-600">{stats.confirmed}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-soft">
            <CardContent className="p-4">
              <p className="text-grey text-sm mb-1">Delivered</p>
              <p className="text-2xl font-heading font-bold text-green-600">{stats.delivered}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-soft">
            <CardContent className="p-4">
              <p className="text-grey text-sm mb-1">Revenue</p>
              <p className="text-2xl font-heading font-bold text-sage">${stats.total.toFixed(0)}</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-4 mb-8"
        >
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-grey" />
            <Input
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 rounded-xl"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'pending', 'confirmed', 'delivered', 'cancelled'].map((status) => (
              <Button
                key={status}
                variant={statusFilter === status ? 'default' : 'outline'}
                onClick={() => setStatusFilter(status)}
                className={statusFilter === status ? 'bg-sage' : ''}
                size="sm"
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Orders List */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          {filteredOrders.map((order) => (
            <OrderRow
              key={order.id}
              order={order}
              onClick={() => setSelectedOrder(order)}
            />
          ))}
        </motion.div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-16">
            <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-grey/30" />
            <h3 className="text-lg font-medium text-slate mb-2">No orders found</h3>
            <p className="text-grey">Orders will appear here when customers place them</p>
          </div>
        )}

        {/* Order Details Dialog */}
        <OrderDetailsDialog
          order={selectedOrder}
          open={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={handleStatusChange}
        />
      </main>
    </div>
  );
}
