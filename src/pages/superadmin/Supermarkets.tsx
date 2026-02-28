import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Store,
  Package,
  LogOut,
  Search,
  Plus,
  Edit2,
  Trash2,
  MoreVertical,
  ExternalLink,
  Activity,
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
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { useAuthStore, useSupermarketsStore } from '@/store';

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
    { icon: LayoutDashboard, label: 'Dashboard', href: '/superadmin/dashboard' },
    { icon: Store, label: 'Supermarkets', href: '/superadmin/supermarkets', active: true },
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

// Add Supermarket Dialog
function AddSupermarketDialog({ onAdd }: { onAdd: (supermarket: any) => void }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    whatsappNumber: '',
    address: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = formData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    onAdd({
      ...formData,
      slug,
      id: Date.now().toString(),
      isActive: true,
      createdAt: new Date().toISOString(),
      productsCount: 0,
      ordersCount: 0,
    });
    setOpen(false);
    setFormData({ name: '', email: '', phone: '', whatsappNumber: '', address: '' });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-sage hover:bg-sage-dark text-white">
          <Plus className="w-4 h-4 mr-2" />
          Add Supermarket
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-heading">Add New Supermarket</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>Store Name</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., GreenLeaf Mart"
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="contact@store.com"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1 234 567 8900"
              />
            </div>
            <div className="space-y-2">
              <Label>WhatsApp</Label>
              <Input
                value={formData.whatsappNumber}
                onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                placeholder="For orders"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Address</Label>
            <Input
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Store address"
            />
          </div>
          <Button type="submit" className="w-full bg-sage hover:bg-sage-dark">
            Add Supermarket
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Supermarket Card
function SupermarketCard({ 
  supermarket, 
  onToggle, 
  onDelete 
}: { 
  supermarket: any; 
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const storeUrl = `${window.location.origin}/store/${supermarket.slug}`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4 }}
    >
      <Card className="border-0 shadow-soft bg-slate-800 overflow-hidden group">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-sage/20 flex items-center justify-center">
                <Store className="w-7 h-7 text-sage" />
              </div>
              <div>
                <h3 className="font-medium text-white">{supermarket.name}</h3>
                <p className="text-sm text-slate-400">{supermarket.email}</p>
              </div>
            </div>
            <Switch
              checked={supermarket.isActive}
              onCheckedChange={() => onToggle(supermarket.id)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="p-3 rounded-lg bg-slate-700/50">
              <p className="text-slate-400 text-sm">Products</p>
              <p className="text-xl font-semibold text-white">{supermarket.productsCount}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-700/50">
              <p className="text-slate-400 text-sm">Orders</p>
              <p className="text-xl font-semibold text-white">{supermarket.ordersCount}</p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Badge className={supermarket.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
              {supermarket.isActive ? 'Active' : 'Inactive'}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-slate-800 border-slate-700">
                <DropdownMenuItem className="text-white hover:bg-slate-700">
                  <Edit2 className="w-4 h-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="text-red-400 hover:bg-slate-700"
                  onClick={() => onDelete(supermarket.id)}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
                <DropdownMenuItem className="text-white hover:bg-slate-700" asChild>
                  <a href={storeUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Store
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Main Supermarkets Page
export default function SuperAdminSupermarkets() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const { supermarkets, addSupermarket, updateSupermarket, deleteSupermarket } = useSupermarketsStore();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'superadmin') {
      navigate('/superadmin/login');
    }
  }, [isAuthenticated, user, navigate]);

  const filteredSupermarkets = supermarkets.filter(store =>
    store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    store.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddSupermarket = (supermarket: any) => {
    addSupermarket(supermarket);
    toast.success('Supermarket added successfully!');
  };

  const handleToggleSupermarket = (id: string) => {
    const store = supermarkets.find(s => s.id === id);
    if (store) {
      updateSupermarket({ ...store, isActive: !store.isActive });
      toast.success(store.isActive ? 'Supermarket deactivated' : 'Supermarket activated');
    }
  };

  const handleDeleteSupermarket = (id: string) => {
    deleteSupermarket(id);
    toast.success('Supermarket deleted successfully');
  };

  if (!isAuthenticated || user?.role !== 'superadmin') return null;

  return (
    <div className="min-h-screen bg-slate-900">
      <Sidebar />
      
      <main className="ml-64 p-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-3xl font-heading font-bold text-white mb-2">
              Supermarkets
            </h1>
            <p className="text-slate-400">
              Manage all registered supermarkets
            </p>
          </div>
          <AddSupermarketDialog onAdd={handleAddSupermarket} />
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Search supermarkets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 rounded-xl bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
            />
          </div>
        </motion.div>

        {/* Supermarkets Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredSupermarkets.map((supermarket) => (
            <SupermarketCard
              key={supermarket.id}
              supermarket={supermarket}
              onToggle={handleToggleSupermarket}
              onDelete={handleDeleteSupermarket}
            />
          ))}
        </motion.div>

        {filteredSupermarkets.length === 0 && (
          <div className="text-center py-16">
            <Store className="w-16 h-16 mx-auto mb-4 text-slate-600" />
            <h3 className="text-lg font-medium text-white mb-2">No supermarkets found</h3>
            <p className="text-slate-400 mb-4">Add a new supermarket to get started</p>
            <AddSupermarketDialog onAdd={handleAddSupermarket} />
          </div>
        )}
      </main>
    </div>
  );
}
