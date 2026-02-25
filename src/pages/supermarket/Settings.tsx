import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Settings,
  LogOut,
  Store,
  Save,
  Copy,
  CheckCircle2,
  Palette,
  Phone,
  MapPin,
  Mail,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { useAuthStore, useSupermarketsStore } from '@/store';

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
    { icon: ShoppingCart, label: 'Orders', href: '/supermarket/orders' },
    { icon: Settings, label: 'Settings', href: '/supermarket/settings', active: true },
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

// Theme Color Picker
const themeColors = [
  { name: 'Sage', value: '#8DB986', class: 'bg-[#8DB986]' },
  { name: 'Lavender', value: '#A89CC8', class: 'bg-[#A89CC8]' },
  { name: 'Coral', value: '#F4A261', class: 'bg-[#F4A261]' },
  { name: 'Mint', value: '#A7D7C5', class: 'bg-[#A7D7C5]' },
  { name: 'Blue', value: '#6B9BD1', class: 'bg-[#6B9BD1]' },
  { name: 'Rose', value: '#E8A5A5', class: 'bg-[#E8A5A5]' },
];

// Main Settings Page
export default function SupermarketSettings() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const { supermarkets, updateSupermarket } = useSupermarketsStore();
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const supermarket = supermarkets.find(s => s.id === user?.supermarketId);
  
  const [formData, setFormData] = useState({
    name: supermarket?.name || '',
    description: supermarket?.description || '',
    address: supermarket?.address || '',
    phone: supermarket?.phone || '',
    whatsappNumber: supermarket?.whatsappNumber || '',
    email: supermarket?.email || '',
    themeColor: supermarket?.themeColor || '#8DB986',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/supermarket/login');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    // Simulate API call
    setTimeout(() => {
      if (supermarket) {
        updateSupermarket({
          ...supermarket,
          ...formData,
        });
        toast.success('Settings saved successfully!');
      }
      setIsSaving(false);
    }, 1000);
  };

  const storeUrl = supermarket 
    ? `${window.location.origin}/store/${supermarket.slug}`
    : '';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    toast.success('Store link copied!');
    setTimeout(() => setCopied(false), 2000);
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
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-heading font-bold text-slate mb-2">
              Store Settings
            </h1>
            <p className="text-grey">
              Customize your store appearance and information
            </p>
          </div>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-sage hover:bg-sage-dark text-white"
          >
            {isSaving ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Save className="w-4 h-4" />
                Save Changes
              </span>
            )}
          </Button>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Main Settings */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 space-y-8"
          >
            {/* Store Information */}
            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="text-lg font-heading flex items-center gap-2">
                  <Store className="w-5 h-5 text-sage" />
                  Store Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Store Name</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Your store name"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    placeholder="Brief description of your store"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Address
                  </Label>
                  <Input
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    placeholder="Your store address"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="text-lg font-heading flex items-center gap-2">
                  <Phone className="w-5 h-5 text-sage" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Phone Number
                    </Label>
                    <Input
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="+1 234 567 8900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      WhatsApp Number
                    </Label>
                    <Input
                      value={formData.whatsappNumber}
                      onChange={(e) => handleChange('whatsappNumber', e.target.value)}
                      placeholder="For receiving orders"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email Address
                  </Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="contact@yourstore.com"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Appearance */}
            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="text-lg font-heading flex items-center gap-2">
                  <Palette className="w-5 h-5 text-sage" />
                  Appearance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Label>Theme Color</Label>
                  <div className="flex flex-wrap gap-3">
                    {themeColors.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => handleChange('themeColor', color.value)}
                        className={`w-12 h-12 rounded-xl ${color.class} flex items-center justify-center transition-all ${
                          formData.themeColor === color.value
                            ? 'ring-4 ring-sage/30 scale-110'
                            : 'hover:scale-105'
                        }`}
                        title={color.name}
                      >
                        {formData.themeColor === color.value && (
                          <CheckCircle2 className="w-5 h-5 text-white" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Right Column - Store Link & Preview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            {/* Store Link */}
            <Card className="border-0 shadow-soft bg-gradient-to-br from-sage to-mint">
              <CardContent className="p-6">
                <h3 className="text-lg font-heading font-semibold text-white mb-2">
                  Your Store Link
                </h3>
                <p className="text-white/80 text-sm mb-4">
                  Share this with your customers
                </p>
                <div className="flex gap-2">
                  <div className="flex-1 bg-white/20 backdrop-blur-sm rounded-lg px-4 py-3 text-white text-sm truncate">
                    {storeUrl}
                  </div>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={handleCopyLink}
                    className="bg-white/20 hover:bg-white/30 text-white"
                  >
                    {copied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Store Preview */}
            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="text-lg font-heading">Store Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center">
                  <div 
                    className="w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                    style={{ backgroundColor: formData.themeColor }}
                  >
                    <Store className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="font-medium text-slate mb-1">
                    {formData.name || 'Your Store'}
                  </h4>
                  <p className="text-sm text-grey mb-4">
                    {formData.description || 'Store description'}
                  </p>
                  <Link to={`/store/${supermarket?.slug}`} target="_blank">
                    <Button variant="outline" size="sm" className="gap-2">
                      <Globe className="w-4 h-4" />
                      View Live Store
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card className="border-0 shadow-soft bg-sand/50">
              <CardContent className="p-6">
                <h4 className="font-medium text-slate mb-3">Pro Tips</h4>
                <ul className="space-y-2 text-sm text-grey">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-sage mt-0.5" />
                    Add a clear description to help customers find you
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-sage mt-0.5" />
                    Use your brand color for consistency
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-sage mt-0.5" />
                    Keep your WhatsApp number updated for orders
                  </li>
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
