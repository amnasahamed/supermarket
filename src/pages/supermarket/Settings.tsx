import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Copy,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Package,
  Palette,
  Phone,
  Plus,
  Save,
  Settings,
  ShoppingCart,
  Store,
  Trash2,
  Truck,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAuthStore, useSupermarketsStore, type StoreStaff } from '@/store';
import { formatINR } from '@/lib/india';

const themeColors = [
  { name: 'Sage', value: '#3F8A64', class: 'bg-[#3F8A64]' },
  { name: 'Blue', value: '#4378BF', class: 'bg-[#4378BF]' },
  { name: 'Coral', value: '#E76F51', class: 'bg-[#E76F51]' },
  { name: 'Amber', value: '#C97A18', class: 'bg-[#C97A18]' },
  { name: 'Indigo', value: '#5C5FC0', class: 'bg-[#5C5FC0]' },
  { name: 'Charcoal', value: '#334155', class: 'bg-[#334155]' },
];

const toNumber = (value: string, fallback = 0): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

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
    { icon: ShoppingCart, label: 'Orders', href: '/supermarket/orders' },
    { icon: Settings, label: 'Settings', href: '/supermarket/settings', active: true },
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
            <p className="text-xs text-grey">Store Setup</p>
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
          <Button variant={link.label === 'Settings' ? 'default' : 'outline'} className="whitespace-nowrap">
            {link.label}
          </Button>
        </Link>
      ))}
    </div>
  );
}

export default function SupermarketSettings() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const { supermarkets, updateSupermarket } = useSupermarketsStore();

  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const supermarket = useMemo(
    () => supermarkets.find((store) => store.id === user?.supermarketId),
    [supermarkets, user?.supermarketId]
  );

  const [formData, setFormData] = useState({
    name: supermarket?.name || '',
    description: supermarket?.description || '',
    address: supermarket?.address || '',
    city: supermarket?.city || '',
    area: supermarket?.area || '',
    pinCode: supermarket?.pinCode || '',
    phone: supermarket?.phone || '',
    whatsappNumber: supermarket?.whatsappNumber || '',
    email: supermarket?.email || '',
    upiId: supermarket?.upiId || '',
    openHours: supermarket?.openHours || '',
    themeColor: supermarket?.themeColor || '#3F8A64',
    deliveryRadiusKm: String(supermarket?.deliveryRadiusKm ?? 5),
    minOrderValue: String(supermarket?.minOrderValue ?? 199),
    defaultDeliveryFee: String(supermarket?.defaultDeliveryFee ?? 25),
    freeDeliveryAbove: String(supermarket?.freeDeliveryAbove ?? 799),
    deliverySlots: (supermarket?.deliverySlots || []).join(', '),
    supportLanguages: (supermarket?.supportLanguages || []).join(', '),
    acceptsUPI: supermarket?.acceptsUPI ?? true,
    acceptsCash: supermarket?.acceptsCash ?? true,
    acceptsCard: supermarket?.acceptsCard ?? true,
    supportsCreditLedger: supermarket?.supportsCreditLedger ?? false,
  });

  const [staffDraft, setStaffDraft] = useState({
    name: '',
    role: 'picker' as StoreStaff['role'],
    phone: '',
  });
  const [staffMembers, setStaffMembers] = useState<StoreStaff[]>(supermarket?.staff || []);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/supermarket/login');
    }
  }, [isAuthenticated, navigate]);

  const setField = <K extends keyof typeof formData>(key: K, value: (typeof formData)[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!supermarket) return;
    setIsSaving(true);

    const nextStore = {
      ...supermarket,
      ...formData,
      deliveryRadiusKm: toNumber(formData.deliveryRadiusKm, 5),
      minOrderValue: toNumber(formData.minOrderValue, 0),
      defaultDeliveryFee: toNumber(formData.defaultDeliveryFee, 0),
      freeDeliveryAbove: toNumber(formData.freeDeliveryAbove, 0),
      deliverySlots: formData.deliverySlots
        .split(',')
        .map((slot) => slot.trim())
        .filter(Boolean),
      supportLanguages: formData.supportLanguages
        .split(',')
        .map((language) => language.trim())
        .filter(Boolean),
      staff: staffMembers,
    };

    setTimeout(() => {
      updateSupermarket(nextStore);
      setIsSaving(false);
      toast.success('Settings saved');
    }, 500);
  };

  const storeUrl = supermarket ? `${window.location.origin}/store/${supermarket.slug}` : '';

  const handleCopyLink = () => {
    if (!storeUrl) return;
    navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    toast.success('Store link copied');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddStaff = () => {
    if (!staffDraft.name.trim() || !staffDraft.phone.trim()) {
      toast.error('Please add staff name and phone');
      return;
    }

    const newStaff: StoreStaff = {
      id: `staff-${Date.now()}`,
      name: staffDraft.name.trim(),
      role: staffDraft.role,
      phone: staffDraft.phone.trim(),
      active: true,
    };

    setStaffMembers((prev) => [...prev, newStaff]);
    setStaffDraft({ name: '', role: 'picker', phone: '' });
    toast.success('Staff member added');
  };

  const handleRemoveStaff = (id: string) => {
    setStaffMembers((prev) => prev.filter((member) => member.id !== id));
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
            <h1 className="mb-2 text-2xl font-heading font-bold text-slate sm:text-3xl">Store Settings</h1>
            <p className="text-grey">Configure delivery, payments, staffing and customer experience.</p>
          </div>
          <Button onClick={handleSave} disabled={isSaving} className="bg-sage text-white hover:bg-sage-dark">
            {isSaving ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Saving...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                Save Changes
              </span>
            )}
          </Button>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6 lg:col-span-2"
          >
            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-heading">
                  <Store className="h-5 w-5 text-sage" />
                  Store Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Store Name</Label>
                    <Input value={formData.name} onChange={(event) => setField('name', event.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Open Hours</Label>
                    <Input
                      value={formData.openHours}
                      onChange={(event) => setField('openHours', event.target.value)}
                      placeholder="7:00 AM - 10:00 PM"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input
                    value={formData.description}
                    onChange={(event) => setField('description', event.target.value)}
                    placeholder="Neighbourhood grocery with fast delivery"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Address
                    </Label>
                    <Input
                      value={formData.address}
                      onChange={(event) => setField('address', event.target.value)}
                      placeholder="Street and building"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Area</Label>
                    <Input
                      value={formData.area}
                      onChange={(event) => setField('area', event.target.value)}
                      placeholder="Indiranagar"
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label>City</Label>
                    <Input value={formData.city} onChange={(event) => setField('city', event.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>PIN Code</Label>
                    <Input value={formData.pinCode} onChange={(event) => setField('pinCode', event.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Languages</Label>
                    <Input
                      value={formData.supportLanguages}
                      onChange={(event) => setField('supportLanguages', event.target.value)}
                      placeholder="English, Hindi"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-heading">
                  <Truck className="h-5 w-5 text-sage" />
                  Delivery & Order Rules
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-4">
                  <div className="space-y-2">
                    <Label>Radius (km)</Label>
                    <Input
                      type="number"
                      value={formData.deliveryRadiusKm}
                      onChange={(event) => setField('deliveryRadiusKm', event.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Min Order</Label>
                    <Input
                      type="number"
                      value={formData.minOrderValue}
                      onChange={(event) => setField('minOrderValue', event.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Delivery Fee</Label>
                    <Input
                      type="number"
                      value={formData.defaultDeliveryFee}
                      onChange={(event) => setField('defaultDeliveryFee', event.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Free Above</Label>
                    <Input
                      type="number"
                      value={formData.freeDeliveryAbove}
                      onChange={(event) => setField('freeDeliveryAbove', event.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Delivery Slots (comma separated)</Label>
                  <Input
                    value={formData.deliverySlots}
                    onChange={(event) => setField('deliverySlots', event.target.value)}
                    placeholder="7-9 AM, 9-11 AM, 5-7 PM"
                  />
                </div>

                <div className="grid gap-3 rounded-xl bg-sand/60 p-3 md:grid-cols-2">
                  <label className="flex items-center justify-between text-sm text-slate">
                    Accept UPI
                    <Switch
                      checked={formData.acceptsUPI}
                      onCheckedChange={(checked) => setField('acceptsUPI', checked)}
                    />
                  </label>
                  <label className="flex items-center justify-between text-sm text-slate">
                    Accept Cash
                    <Switch
                      checked={formData.acceptsCash}
                      onCheckedChange={(checked) => setField('acceptsCash', checked)}
                    />
                  </label>
                  <label className="flex items-center justify-between text-sm text-slate">
                    Accept Card
                    <Switch
                      checked={formData.acceptsCard}
                      onCheckedChange={(checked) => setField('acceptsCard', checked)}
                    />
                  </label>
                  <label className="flex items-center justify-between text-sm text-slate">
                    Enable Khata / Pay later
                    <Switch
                      checked={formData.supportsCreditLedger}
                      onCheckedChange={(checked) => setField('supportsCreditLedger', checked)}
                    />
                  </label>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-heading">
                  <User className="h-5 w-5 text-sage" />
                  Staff Directory
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 md:grid-cols-4">
                  <Input
                    value={staffDraft.name}
                    onChange={(event) => setStaffDraft((prev) => ({ ...prev, name: event.target.value }))}
                    placeholder="Staff name"
                  />
                  <select
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                    value={staffDraft.role}
                    onChange={(event) =>
                      setStaffDraft((prev) => ({ ...prev, role: event.target.value as StoreStaff['role'] }))
                    }
                  >
                    <option value="manager">Manager</option>
                    <option value="picker">Picker</option>
                    <option value="billing">Billing</option>
                    <option value="delivery">Delivery</option>
                  </select>
                  <Input
                    value={staffDraft.phone}
                    onChange={(event) => setStaffDraft((prev) => ({ ...prev, phone: event.target.value }))}
                    placeholder="Phone"
                  />
                  <Button type="button" onClick={handleAddStaff} className="bg-sage text-white hover:bg-sage-dark">
                    <Plus className="mr-2 h-4 w-4" />
                    Add
                  </Button>
                </div>

                <div className="space-y-2">
                  {staffMembers.length === 0 ? (
                    <p className="text-sm text-grey">No staff added yet.</p>
                  ) : (
                    staffMembers.map((member) => (
                      <div key={member.id} className="flex items-center justify-between rounded-xl bg-sand/60 p-3">
                        <div>
                          <p className="font-medium text-slate">{member.name}</p>
                          <p className="text-xs capitalize text-grey">
                            {member.role} • {member.phone}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveStaff(member.id)}
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-heading">
                  <Phone className="h-5 w-5 text-sage" />
                  Contact & Payment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={formData.phone} onChange={(event) => setField('phone', event.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>WhatsApp</Label>
                  <Input
                    value={formData.whatsappNumber}
                    onChange={(event) => setField('whatsappNumber', event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email
                  </Label>
                  <Input value={formData.email} onChange={(event) => setField('email', event.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>UPI ID</Label>
                  <Input
                    value={formData.upiId}
                    onChange={(event) => setField('upiId', event.target.value)}
                    placeholder="yourstore@upi"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-heading">
                  <Palette className="h-5 w-5 text-sage" />
                  Theme Color
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  {themeColors.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setField('themeColor', color.value)}
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${color.class} ${
                        formData.themeColor === color.value
                          ? 'ring-4 ring-sage/30'
                          : 'transition-transform hover:scale-105'
                      }`}
                      title={color.name}
                    >
                      {formData.themeColor === color.value && <CheckCircle2 className="h-5 w-5 text-white" />}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-gradient-to-br from-sage to-mint shadow-soft">
              <CardContent className="p-6 text-white">
                <h3 className="mb-2 text-lg font-heading font-semibold">Store Link</h3>
                <p className="mb-4 text-sm text-white/80">Share this in local WhatsApp groups.</p>
                <div className="flex gap-2">
                  <div className="flex-1 truncate rounded-lg bg-white/20 px-4 py-2 text-sm">{storeUrl}</div>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={handleCopyLink}
                    className="bg-white/20 text-white hover:bg-white/30"
                  >
                    {copied ? <CheckCircle2 className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-soft">
              <CardHeader>
                <CardTitle className="text-lg font-heading">Quick Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-grey">
                <div className="rounded-xl border border-dashed border-gray-200 bg-white p-4 text-center">
                  <div
                    className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl"
                    style={{ backgroundColor: formData.themeColor }}
                  >
                    <Store className="h-7 w-7 text-white" />
                  </div>
                  <p className="font-medium text-slate">{formData.name || 'Store Name'}</p>
                  <p>{formData.description || 'Store description'}</p>
                </div>
                <p>
                  Delivery starts from <span className="font-medium text-slate">{formatINR(toNumber(formData.minOrderValue, 0))}</span>
                  {' '}with fee <span className="font-medium text-slate">{formatINR(toNumber(formData.defaultDeliveryFee, 0))}</span>.
                </p>
                <Link to={storeUrl} target="_blank">
                  <Button variant="outline" className="w-full">Open Live Store</Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
