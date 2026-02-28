import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  MoreVertical,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingCart,
  Star,
  Store,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
import { useAuthStore, useProductsStore, useSupermarketsStore, type Product } from '@/store';
import { formatINR } from '@/lib/india';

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
    { icon: Package, label: 'Products', href: '/supermarket/products', active: true },
    { icon: ShoppingCart, label: 'Orders', href: '/supermarket/orders' },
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
            <p className="text-xs text-grey">Catalog Desk</p>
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
          <Button variant={link.label === 'Products' ? 'default' : 'outline'} className="whitespace-nowrap">
            {link.label}
          </Button>
        </Link>
      ))}
    </div>
  );
}

const toNumber = (value: string, fallback = 0): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

function AddProductDialog({
  onAdd,
  categories,
}: {
  onAdd: (product: Product) => void;
  categories: string[];
}) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    localName: '',
    brand: '',
    description: '',
    category: categories[0] || 'Staples',
    unit: '1 pack',
    price: '',
    comparePrice: '',
    mrp: '',
    gstRate: '',
    stock: '',
    reorderLevel: '',
    minOrderQty: '',
    image: '',
    tags: '',
    isOrganic: false,
    popular: false,
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const now = new Date().toISOString();
    const product: Product = {
      id: Date.now().toString(),
      name: formData.name.trim(),
      localName: formData.localName.trim() || undefined,
      brand: formData.brand.trim() || undefined,
      description: formData.description.trim() || 'Everyday grocery item',
      category: formData.category,
      unit: formData.unit.trim() || '1 pack',
      price: toNumber(formData.price),
      comparePrice: formData.comparePrice ? toNumber(formData.comparePrice) : undefined,
      mrp: formData.mrp ? toNumber(formData.mrp) : undefined,
      gstRate: formData.gstRate ? toNumber(formData.gstRate) : undefined,
      stock: toNumber(formData.stock),
      reorderLevel: formData.reorderLevel ? toNumber(formData.reorderLevel) : undefined,
      minOrderQty: formData.minOrderQty ? toNumber(formData.minOrderQty) : undefined,
      image:
        formData.image.trim() ||
        'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500',
      tags: formData.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      isOrganic: formData.isOrganic,
      popular: formData.popular,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    onAdd(product);
    setOpen(false);
    setFormData({
      name: '',
      localName: '',
      brand: '',
      description: '',
      category: categories[0] || 'Staples',
      unit: '1 pack',
      price: '',
      comparePrice: '',
      mrp: '',
      gstRate: '',
      stock: '',
      reorderLevel: '',
      minOrderQty: '',
      image: '',
      tags: '',
      isOrganic: false,
      popular: false,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-sage text-white hover:bg-sage-dark">
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-heading">Add Product</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Product Name</Label>
              <Input
                value={formData.name}
                onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                placeholder="e.g. Aashirvaad Atta"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Local Name</Label>
              <Input
                value={formData.localName}
                onChange={(event) => setFormData({ ...formData, localName: event.target.value })}
                placeholder="e.g. Gehu Atta"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Brand</Label>
              <Input
                value={formData.brand}
                onChange={(event) => setFormData({ ...formData, brand: event.target.value })}
                placeholder="Brand name"
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <select
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={formData.category}
                onChange={(event) => setFormData({ ...formData, category: event.target.value })}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Input
              value={formData.description}
              onChange={(event) => setFormData({ ...formData, description: event.target.value })}
              placeholder="Short customer-friendly description"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Selling Price (INR)</Label>
              <Input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(event) => setFormData({ ...formData, price: event.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>MRP (INR)</Label>
              <Input
                type="number"
                step="0.01"
                value={formData.mrp}
                onChange={(event) => setFormData({ ...formData, mrp: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Compare Price (INR)</Label>
              <Input
                type="number"
                step="0.01"
                value={formData.comparePrice}
                onChange={(event) => setFormData({ ...formData, comparePrice: event.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>Unit</Label>
              <Input
                value={formData.unit}
                onChange={(event) => setFormData({ ...formData, unit: event.target.value })}
                placeholder="1 kg"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Stock</Label>
              <Input
                type="number"
                value={formData.stock}
                onChange={(event) => setFormData({ ...formData, stock: event.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Reorder Level</Label>
              <Input
                type="number"
                value={formData.reorderLevel}
                onChange={(event) => setFormData({ ...formData, reorderLevel: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Min Qty</Label>
              <Input
                type="number"
                value={formData.minOrderQty}
                onChange={(event) => setFormData({ ...formData, minOrderQty: event.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>GST %</Label>
              <Input
                type="number"
                step="0.01"
                value={formData.gstRate}
                onChange={(event) => setFormData({ ...formData, gstRate: event.target.value })}
                placeholder="0, 5, 12, 18"
              />
            </div>
            <div className="space-y-2">
              <Label>Tags (comma separated)</Label>
              <Input
                value={formData.tags}
                onChange={(event) => setFormData({ ...formData, tags: event.target.value })}
                placeholder="daily-use, premium"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Image URL</Label>
            <Input
              value={formData.image}
              onChange={(event) => setFormData({ ...formData, image: event.target.value })}
              placeholder="https://..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-xl bg-sand/60 p-3 text-sm">
            <label className="flex items-center justify-between text-slate">
              Organic
              <Switch
                checked={formData.isOrganic}
                onCheckedChange={(checked) => setFormData({ ...formData, isOrganic: checked })}
              />
            </label>
            <label className="flex items-center justify-between text-slate">
              Mark popular
              <Switch
                checked={formData.popular}
                onCheckedChange={(checked) => setFormData({ ...formData, popular: checked })}
              />
            </label>
          </div>

          <Button type="submit" className="w-full bg-sage text-white hover:bg-sage-dark">
            Save Product
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ProductCard({
  product,
  onToggle,
  onDelete,
  onTogglePopular,
}: {
  product: Product;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onTogglePopular: (id: string) => void;
}) {
  const sellingPrice = product.supermarketPrice ?? product.price;
  const listPrice = product.comparePrice ?? product.mrp;
  const discount = listPrice && listPrice > sellingPrice ? Math.round(((listPrice - sellingPrice) / listPrice) * 100) : 0;

  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
      <Card className="overflow-hidden border-0 shadow-soft">
        <CardContent className="p-0">
          <div className="relative aspect-square bg-sand/60">
            {product.image ? (
              <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <ImageIcon className="h-12 w-12 text-grey/30" />
              </div>
            )}
            <div className="absolute left-3 top-3 flex flex-wrap gap-1">
              {product.popular && (
                <Badge className="border-0 bg-gold text-white">
                  <Star className="mr-1 h-3 w-3" />
                  Popular
                </Badge>
              )}
              {discount > 0 && <Badge className="border-0 bg-coral text-white">{discount}% OFF</Badge>}
            </div>
            <div className="absolute right-3 top-3 rounded-full bg-white/90 p-1">
              <Switch checked={product.isActive} onCheckedChange={() => onToggle(product.id)} />
            </div>
          </div>

          <div className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="line-clamp-1 font-medium text-slate">{product.name}</h3>
                <p className="text-xs text-grey">{product.brand || 'Local brand'} • {product.unit}</p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onTogglePopular(product.id)}>
                    <Star className="mr-2 h-4 w-4" />
                    {product.popular ? 'Remove popular' : 'Mark popular'}
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-red-600" onClick={() => onDelete(product.id)}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div>
              <p className="text-lg font-semibold text-sage">{formatINR(sellingPrice)}</p>
              {listPrice && listPrice > sellingPrice && (
                <p className="text-xs text-grey line-through">{formatINR(listPrice)}</p>
              )}
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <Badge variant="outline" className="border-sage/20 text-sage">
                GST {product.gstRate ?? 0}%
              </Badge>
              <Badge
                className={
                  product.stock <= (product.reorderLevel ?? 10)
                    ? 'bg-red-100 text-red-700'
                    : 'bg-green-100 text-green-700'
                }
              >
                Stock {product.stock}
              </Badge>
              {product.minOrderQty && product.minOrderQty > 1 && (
                <Badge className="bg-blue-100 text-blue-700">Min {product.minOrderQty}</Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function SupermarketProducts() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const { products, categories, addProduct, updateProduct, deleteProduct } = useProductsStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | string>('All');
  const [quickFilter, setQuickFilter] = useState<'all' | 'low_stock' | 'popular' | 'inactive'>('all');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/supermarket/login');
    }
  }, [isAuthenticated, navigate]);

  const catalog = useMemo(
    () => products.filter((product) => !product.supermarketId || product.supermarketId === user?.supermarketId),
    [products, user?.supermarketId]
  );

  const filteredProducts = useMemo(() => {
    return catalog.filter((product) => {
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.brand?.toLowerCase().includes(query) ||
        product.localName?.toLowerCase().includes(query);
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;

      const matchesQuickFilter =
        quickFilter === 'all' ||
        (quickFilter === 'low_stock' && product.stock <= (product.reorderLevel ?? 10)) ||
        (quickFilter === 'popular' && Boolean(product.popular)) ||
        (quickFilter === 'inactive' && !product.isActive);

      return matchesSearch && matchesCategory && matchesQuickFilter;
    });
  }, [catalog, quickFilter, searchQuery, selectedCategory]);

  const handleAddProduct = (product: Product) => {
    addProduct({ ...product, supermarketId: user?.supermarketId });
    toast.success('Product added successfully');
  };

  const handleToggleProduct = (id: string) => {
    const product = catalog.find((item) => item.id === id);
    if (!product) return;
    updateProduct({ ...product, isActive: !product.isActive });
    toast.success(product.isActive ? 'Product hidden from store' : 'Product re-activated');
  };

  const handleTogglePopular = (id: string) => {
    const product = catalog.find((item) => item.id === id);
    if (!product) return;
    updateProduct({ ...product, popular: !product.popular });
    toast.success(product.popular ? 'Removed from popular section' : 'Marked as popular');
  };

  const handleDeleteProduct = (id: string) => {
    deleteProduct(id);
    toast.success('Product deleted');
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
          className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h1 className="mb-2 text-2xl font-heading font-bold text-slate sm:text-3xl">Products</h1>
            <p className="text-grey">Manage MRP, GST, stock and catalog visibility for your store.</p>
          </div>
          <AddProductDialog onAdd={handleAddProduct} categories={categories} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 space-y-3"
        >
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-grey" />
            <Input
              placeholder="Search by product, brand, local name"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="h-12 rounded-xl pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-2 overflow-x-auto pb-1">
            <Button
              variant={selectedCategory === 'All' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('All')}
              className={selectedCategory === 'All' ? 'bg-sage text-white hover:bg-sage-dark' : ''}
            >
              All Categories
            </Button>
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(category)}
                className={selectedCategory === category ? 'bg-sage text-white hover:bg-sage-dark' : ''}
              >
                {category}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant={quickFilter === 'all' ? 'default' : 'outline'}
              onClick={() => setQuickFilter('all')}
              className={quickFilter === 'all' ? 'bg-slate text-white hover:bg-slate/90' : ''}
            >
              All
            </Button>
            <Button
              variant={quickFilter === 'low_stock' ? 'default' : 'outline'}
              onClick={() => setQuickFilter('low_stock')}
              className={quickFilter === 'low_stock' ? 'bg-red-500 text-white hover:bg-red-600' : ''}
            >
              <AlertCircle className="mr-1 h-4 w-4" />
              Low Stock
            </Button>
            <Button
              variant={quickFilter === 'popular' ? 'default' : 'outline'}
              onClick={() => setQuickFilter('popular')}
              className={quickFilter === 'popular' ? 'bg-gold text-white hover:bg-gold/90' : ''}
            >
              <Star className="mr-1 h-4 w-4" />
              Popular
            </Button>
            <Button
              variant={quickFilter === 'inactive' ? 'default' : 'outline'}
              onClick={() => setQuickFilter('inactive')}
              className={quickFilter === 'inactive' ? 'bg-grey text-white hover:bg-slate' : ''}
            >
              Hidden
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onToggle={handleToggleProduct}
              onDelete={handleDeleteProduct}
              onTogglePopular={handleTogglePopular}
            />
          ))}
        </motion.div>

        {filteredProducts.length === 0 && (
          <div className="py-16 text-center">
            <Package className="mx-auto mb-4 h-16 w-16 text-grey/30" />
            <h3 className="mb-2 text-lg font-medium text-slate">No products found</h3>
            <p className="mb-4 text-grey">Try changing filters or add a product.</p>
            <AddProductDialog onAdd={handleAddProduct} categories={categories} />
          </div>
        )}
      </main>
    </div>
  );
}
