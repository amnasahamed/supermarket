import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Clock,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Phone,
  Plus,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import {
  useCartStore,
  useOrdersStore,
  useProductsStore,
  useSupermarketsStore,
  type DeliveryType,
  type Order,
  type PaymentMethod,
  type Product,
} from '@/store';
import {
  deliveryTypeLabels,
  formatINR,
  normalizePhoneForWhatsApp,
  paymentMethodLabels,
} from '@/lib/india';

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};

interface CheckoutFormState {
  customerName: string;
  customerPhone: string;
  deliveryType: DeliveryType;
  deliveryAddress: string;
  landmark: string;
  deliverySlot: string;
  paymentMethod: PaymentMethod;
  notes: string;
}

const defaultCheckoutForm: CheckoutFormState = {
  customerName: '',
  customerPhone: '',
  deliveryType: 'delivery',
  deliveryAddress: '',
  landmark: '',
  deliverySlot: '',
  paymentMethod: 'upi',
  notes: '',
};

const paymentOptions: PaymentMethod[] = ['upi', 'cash', 'card', 'pay_later'];
const deliveryTypeOptions: DeliveryType[] = ['delivery', 'pickup'];

const createOrderId = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `ord-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `ord-${new Date().getTime()}`;
};

const getDeliveryFee = (
  subtotal: number,
  deliveryType: DeliveryType,
  freeDeliveryAbove?: number,
  defaultDeliveryFee?: number
): number => {
  if (deliveryType === 'pickup') return 0;
  if (freeDeliveryAbove && subtotal >= freeDeliveryAbove) return 0;
  return defaultDeliveryFee ?? 20;
};

const getDiscountPercent = (price: number, comparePrice?: number): number => {
  if (!comparePrice || comparePrice <= price) return 0;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
};

const generateWhatsAppMessage = ({
  storeName,
  form,
  items,
  subtotal,
  deliveryFee,
  total,
  minOrderValue,
}: {
  storeName: string;
  form: CheckoutFormState;
  items: { name: string; quantity: number; unit: string; lineTotal: number }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  minOrderValue?: number;
}): string => {
  const itemLines = items
    .map((item) => `- ${item.name} x${item.quantity} (${item.unit}) = ${formatINR(item.lineTotal)}`)
    .join('\n');

  const minOrderLine = minOrderValue ? `Minimum order: ${formatINR(minOrderValue)}\n` : '';

  return [
    `Namaste ${storeName} team,`,
    '',
    'Please place this order:',
    itemLines,
    '',
    `Subtotal: ${formatINR(subtotal)}`,
    `Delivery fee: ${formatINR(deliveryFee)}`,
    `Total: ${formatINR(total)}`,
    '',
    `Customer: ${form.customerName}`,
    `Phone: ${form.customerPhone}`,
    `Fulfilment: ${deliveryTypeLabels[form.deliveryType]}`,
    `Preferred slot: ${form.deliverySlot || 'Next available'}`,
    form.deliveryType === 'delivery' ? `Address: ${form.deliveryAddress}` : 'Pickup from store',
    form.landmark ? `Landmark: ${form.landmark}` : null,
    `Payment mode: ${paymentMethodLabels[form.paymentMethod]}`,
    minOrderLine.trim() ? minOrderLine.trim() : null,
    form.notes ? `Notes: ${form.notes}` : null,
    '',
    'Please confirm the order and ETA. Thank you.',
  ]
    .filter(Boolean)
    .join('\n');
};

function ProductCard({
  product,
  onAddToCart,
  inCart,
  cartQuantity,
  onUpdateQuantity,
}: {
  product: Product;
  onAddToCart: (product: Product) => void;
  inCart: boolean;
  cartQuantity: number;
  onUpdateQuantity: (productId: string, quantity: number) => void;
}) {
  const price = product.supermarketPrice ?? product.price;
  const discountPercent = getDiscountPercent(price, product.comparePrice ?? product.mrp);

  return (
    <motion.div variants={fadeInUp} layout className="group">
      <Card className="h-full overflow-hidden border-0 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-hover">
        <div className="relative aspect-square overflow-hidden bg-sand/60">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            {product.popular && (
              <Badge className="border-0 bg-sage/90 text-white">Popular</Badge>
            )}
            {product.isOrganic && (
              <Badge className="border-0 bg-emerald-600 text-white">Organic</Badge>
            )}
            {discountPercent > 0 && (
              <Badge className="border-0 bg-coral text-white">{discountPercent}% OFF</Badge>
            )}
          </div>
          {product.stock <= (product.reorderLevel ?? 10) && (
            <Badge className="absolute bottom-3 left-3 border-0 bg-red-100 text-red-700">
              Limited stock
            </Badge>
          )}
        </div>

        <CardContent className="flex h-full flex-col p-4">
          <span className="mb-1 text-xs uppercase tracking-wide text-grey">{product.category}</span>
          <h3 className="line-clamp-2 font-heading text-base font-semibold text-slate">
            {product.name}
          </h3>
          {product.localName && (
            <p className="text-xs text-grey">{product.localName}</p>
          )}
          <p className="mb-3 mt-2 line-clamp-2 flex-1 text-sm text-grey">{product.description}</p>

          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-grey">
            <span>Pack: {product.unit}</span>
            {product.minOrderQty && product.minOrderQty > 1 && (
              <Badge variant="outline" className="border-sage/20 text-sage">
                Min {product.minOrderQty}
              </Badge>
            )}
            {product.brand && <span>Brand: {product.brand}</span>}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col">
              <span className="text-lg font-bold text-sage">{formatINR(price)}</span>
              {(product.comparePrice || product.mrp) && (product.comparePrice ?? product.mrp)! > price && (
                <span className="text-xs text-grey line-through">
                  {formatINR(product.comparePrice ?? product.mrp ?? price)}
                </span>
              )}
            </div>

            {inCart ? (
              <div className="flex items-center gap-2 rounded-full bg-sand p-1">
                <button
                  onClick={() => onUpdateQuantity(product.id, cartQuantity - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate shadow-sm transition-colors hover:bg-sage hover:text-white"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-semibold text-slate">{cartQuantity}</span>
                <button
                  onClick={() => onUpdateQuantity(product.id, cartQuantity + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate shadow-sm transition-colors hover:bg-sage hover:text-white"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Button
                onClick={() => onAddToCart(product)}
                size="sm"
                className="rounded-full bg-sage px-4 text-white hover:bg-sage-dark"
              >
                <Plus className="mr-1 h-4 w-4" />
                Add
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function CartItem({
  item,
  onUpdateQuantity,
  onRemove,
}: {
  item: { id: string; name: string; image: string; price: number; quantity: number; unit: string };
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="flex gap-3 rounded-2xl bg-sand/60 p-3">
      <img src={item.image} alt={item.name} className="h-16 w-16 rounded-xl object-cover" />
      <div className="min-w-0 flex-1">
        <h4 className="truncate text-sm font-medium text-slate">{item.name}</h4>
        <p className="mb-2 text-xs text-grey">{item.unit}</p>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-sage">{formatINR(item.price * item.quantity)}</span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-slate transition-colors hover:bg-sage hover:text-white"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-slate transition-colors hover:bg-sage hover:text-white"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
      <button
        onClick={() => onRemove(item.id)}
        className="p-1 text-grey transition-colors hover:text-coral"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

function StoreNotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-sand p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md text-center"
      >
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-white shadow-soft">
          <Store className="h-12 w-12 text-grey" />
        </div>
        <h1 className="mb-4 text-3xl font-bold text-slate">Store Not Found</h1>
        <p className="mb-8 text-grey">
          This store link is unavailable. Please check the URL or contact the supermarket.
        </p>
        <Link to="/">
          <Button className="rounded-full bg-sage px-8 text-white hover:bg-sage-dark">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}

export default function StorePage() {
  const { storeSlug } = useParams<{ storeSlug: string }>();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState<CheckoutFormState>(defaultCheckoutForm);

  const { getSupermarketBySlug } = useSupermarketsStore();
  const { products } = useProductsStore();
  const { orders, addOrder } = useOrdersStore();
  const { items, supermarketId, addItem, removeItem, updateQuantity, clearCart } = useCartStore();

  const store = useMemo(() => {
    if (!storeSlug) return undefined;
    return getSupermarketBySlug(storeSlug);
  }, [getSupermarketBySlug, storeSlug]);

  const storeProducts = useMemo(() => {
    if (!store) return [];
    return products.filter((p) => p.isActive && (!p.supermarketId || p.supermarketId === store.id));
  }, [products, store]);

  const categories = useMemo(() => {
    const unique = new Set(storeProducts.map((product) => product.category));
    return ['all', ...Array.from(unique)];
  }, [storeProducts]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.toLowerCase();
    return storeProducts.filter((product) => {
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const matchesSearch =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery) ||
        product.brand?.toLowerCase().includes(normalizedQuery) ||
        product.localName?.toLowerCase().includes(normalizedQuery) ||
        product.tags?.some((tag) => tag.toLowerCase().includes(normalizedQuery));
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory, storeProducts]);

  const isDifferentStore = Boolean(supermarketId && store && supermarketId !== store.id);
  const cartItems = useMemo(() => (isDifferentStore ? [] : items), [isDifferentStore, items]);

  const cartCount = useMemo(
    () => cartItems.reduce((count, item) => count + item.quantity, 0),
    [cartItems]
  );

  const subtotal = useMemo(
    () =>
      cartItems.reduce((sum, item) => {
        const itemPrice = item.supermarketPrice ?? item.price;
        return sum + itemPrice * item.quantity;
      }, 0),
    [cartItems]
  );

  const selectedDeliverySlot =
    checkoutForm.deliverySlot || store?.deliverySlots?.[0] || 'Next available';
  const deliveryFee = getDeliveryFee(
    subtotal,
    checkoutForm.deliveryType,
    store?.freeDeliveryAbove,
    store?.defaultDeliveryFee
  );
  const grandTotal = subtotal + deliveryFee;

  const handleAddToCart = (product: Product) => {
    if (!store) return;
    addItem(product, store.id);
  };

  const getCartItem = (productId: string) => cartItems.find((item) => item.id === productId);

  const setCheckoutField = <K extends keyof CheckoutFormState>(
    field: K,
    value: CheckoutFormState[K]
  ) => {
    setCheckoutForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCheckout = () => {
    if (!store || cartItems.length === 0) return;

    if (!checkoutForm.customerName.trim()) {
      toast.error('Please enter customer name');
      return;
    }

    const sanitizedPhone = normalizePhoneForWhatsApp(checkoutForm.customerPhone);
    if (sanitizedPhone.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }

    if (checkoutForm.deliveryType === 'delivery' && !checkoutForm.deliveryAddress.trim()) {
      toast.error('Please add delivery address');
      return;
    }

    if (store.minOrderValue && grandTotal < store.minOrderValue) {
      toast.error(`Minimum order is ${formatINR(store.minOrderValue)}`);
      return;
    }

    const isRegularCustomer = orders.some(
      (order) =>
        order.supermarketId === store.id &&
        normalizePhoneForWhatsApp(order.customerPhone) === sanitizedPhone
    );

    const order: Order = {
      id: createOrderId(),
      supermarketId: store.id,
      customerName: checkoutForm.customerName.trim(),
      customerPhone: checkoutForm.customerPhone.trim(),
      deliveryAddress:
        checkoutForm.deliveryType === 'delivery'
          ? checkoutForm.deliveryAddress.trim()
          : undefined,
      landmark: checkoutForm.landmark.trim() || undefined,
      deliveryType: checkoutForm.deliveryType,
      deliverySlot: selectedDeliverySlot,
      items: cartItems,
      subtotal,
      deliveryFee,
      total: grandTotal,
      paymentMethod: checkoutForm.paymentMethod,
      paymentStatus: 'pending',
      source: 'app',
      customerType: isRegularCustomer ? 'regular' : 'new',
      status: 'pending',
      notes: checkoutForm.notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    addOrder(order);

    const message = generateWhatsAppMessage({
      storeName: store.name,
      form: { ...checkoutForm, deliverySlot: selectedDeliverySlot },
      items: cartItems.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        lineTotal: (item.supermarketPrice ?? item.price) * item.quantity,
      })),
      subtotal,
      deliveryFee,
      total: grandTotal,
      minOrderValue: store.minOrderValue,
    });

    const whatsappUrl = `https://wa.me/${normalizePhoneForWhatsApp(
      store.whatsappNumber
    )}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    toast.success('Order created and sent on WhatsApp');
    clearCart();
    setCheckoutForm(defaultCheckoutForm);
    setIsCartOpen(false);
  };

  if (!store) {
    return <StoreNotFound />;
  }

  return (
    <div className="min-h-screen bg-sand font-body">
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="sticky top-0 z-40 border-b border-sage/10 bg-white/90 backdrop-blur-xl"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between lg:h-20">
            <div className="flex items-center gap-3">
              <Link
                to="/"
                className="hidden h-10 w-10 items-center justify-center rounded-xl bg-sand transition-colors hover:bg-sage/10 sm:flex"
              >
                <ArrowLeft className="h-5 w-5 text-slate" />
              </Link>
              {store.logo ? (
                <img src={store.logo} alt={store.name} className="h-10 w-10 rounded-xl object-cover" />
              ) : (
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ backgroundColor: store.themeColor ?? '#8DB986' }}
                >
                  <Store className="h-5 w-5 text-white" />
                </div>
              )}
              <div>
                <h1 className="font-heading text-base font-semibold text-slate sm:text-lg">{store.name}</h1>
                <p className="text-xs text-grey">
                  {store.area || store.city || 'Neighbourhood Store'}
                </p>
              </div>
            </div>

            <div className="hidden max-w-md flex-1 px-4 md:flex lg:px-8">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-grey" />
                <Input
                  type="text"
                  placeholder="Search brand, product, category..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="rounded-full border-0 bg-sand/70 pl-10 pr-4"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`tel:${store.phone}`}
                className="hidden rounded-full border border-sage/20 px-3 py-2 text-xs font-medium text-sage transition-colors hover:bg-sage/10 sm:inline-flex"
              >
                <Phone className="mr-1 h-4 w-4" />
                Call
              </a>
              <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" className="relative rounded-full px-4">
                    <ShoppingCart className="h-5 w-5 text-slate" />
                    {cartCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-sage text-xs text-white">
                        {cartCount}
                      </span>
                    )}
                    <span className="ml-2 hidden sm:inline">{formatINR(grandTotal)}</span>
                  </Button>
                </SheetTrigger>

                <SheetContent className="w-full overflow-y-auto bg-sand sm:max-w-md">
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2 font-heading text-slate">
                      <ShoppingBag className="h-5 w-5 text-sage" />
                      Your Basket
                    </SheetTitle>
                  </SheetHeader>

                  {isDifferentStore && (
                    <div className="mt-4 rounded-xl border border-coral/20 bg-coral/10 p-3 text-sm text-coral">
                      Cart contains items from another store. Add any item here to switch cart.
                    </div>
                  )}

                  {cartItems.length === 0 ? (
                    <div className="flex h-[60vh] flex-col items-center justify-center py-12">
                      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white">
                        <ShoppingCart className="h-10 w-10 text-grey" />
                      </div>
                      <p className="text-center text-grey">Your basket is empty.</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-3 py-4">
                        <AnimatePresence mode="popLayout">
                          {cartItems.map((item) => (
                            <motion.div
                              key={item.id}
                              layout
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                            >
                              <CartItem
                                item={{
                                  id: item.id,
                                  name: item.name,
                                  image: item.image,
                                  price: item.supermarketPrice ?? item.price,
                                  quantity: item.quantity,
                                  unit: item.unit,
                                }}
                                onUpdateQuantity={updateQuantity}
                                onRemove={removeItem}
                              />
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>

                      <div className="space-y-4 rounded-2xl bg-white p-4 shadow-soft">
                        <h4 className="font-heading text-sm font-semibold text-slate">
                          Delivery & Payment Details
                        </h4>

                        <div className="grid grid-cols-2 gap-2">
                          {deliveryTypeOptions.map((option) => (
                            <Button
                              key={option}
                              type="button"
                              variant={checkoutForm.deliveryType === option ? 'default' : 'outline'}
                              onClick={() => setCheckoutField('deliveryType', option)}
                              className={
                                checkoutForm.deliveryType === option
                                  ? 'bg-sage text-white hover:bg-sage-dark'
                                  : 'border-sage/20 text-slate'
                              }
                            >
                              {deliveryTypeLabels[option]}
                            </Button>
                          ))}
                        </div>

                        <Input
                          value={checkoutForm.customerName}
                          onChange={(event) => setCheckoutField('customerName', event.target.value)}
                          placeholder="Customer name"
                        />
                        <Input
                          value={checkoutForm.customerPhone}
                          onChange={(event) => setCheckoutField('customerPhone', event.target.value)}
                          placeholder="Phone number"
                        />

                        {checkoutForm.deliveryType === 'delivery' && (
                          <>
                            <Textarea
                              value={checkoutForm.deliveryAddress}
                              onChange={(event) => setCheckoutField('deliveryAddress', event.target.value)}
                              placeholder="Flat / house no, street, area"
                              rows={2}
                            />
                            <Input
                              value={checkoutForm.landmark}
                              onChange={(event) => setCheckoutField('landmark', event.target.value)}
                              placeholder="Landmark (optional)"
                            />
                          </>
                        )}

                        <div className="space-y-2">
                          <p className="text-xs font-medium uppercase tracking-wide text-grey">
                            Preferred Slot
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {(store.deliverySlots && store.deliverySlots.length > 0
                              ? store.deliverySlots
                              : ['Next available']
                            ).map((slot) => (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setCheckoutField('deliverySlot', slot)}
                                className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                                  selectedDeliverySlot === slot
                                    ? 'border-sage bg-sage text-white'
                                    : 'border-sage/20 bg-white text-slate hover:bg-sand'
                                }`}
                              >
                                {slot}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-xs font-medium uppercase tracking-wide text-grey">Payment Mode</p>
                          <div className="grid grid-cols-2 gap-2">
                            {paymentOptions.map((option) => (
                              <Button
                                key={option}
                                type="button"
                                variant={checkoutForm.paymentMethod === option ? 'default' : 'outline'}
                                onClick={() => setCheckoutField('paymentMethod', option)}
                                className={
                                  checkoutForm.paymentMethod === option
                                    ? 'bg-slate text-white hover:bg-slate/90'
                                    : ''
                                }
                              >
                                {paymentMethodLabels[option]}
                              </Button>
                            ))}
                          </div>
                        </div>

                        <Textarea
                          value={checkoutForm.notes}
                          onChange={(event) => setCheckoutField('notes', event.target.value)}
                          placeholder="Any instruction for packing or delivery"
                          rows={2}
                        />
                      </div>

                      <SheetFooter className="border-t border-sage/10 pt-4">
                        <div className="w-full space-y-4">
                          <div className="space-y-2 rounded-2xl bg-white p-4 shadow-soft">
                            <div className="flex items-center justify-between text-sm text-grey">
                              <span>Subtotal</span>
                              <span>{formatINR(subtotal)}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm text-grey">
                              <span>Delivery fee</span>
                              <span>{deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}</span>
                            </div>
                            <div className="flex items-center justify-between border-t border-sage/10 pt-2 text-lg font-bold text-slate">
                              <span>Total</span>
                              <span className="text-sage">{formatINR(grandTotal)}</span>
                            </div>
                          </div>

                          <Button
                            onClick={handleCheckout}
                            className="w-full rounded-full bg-[#25D366] py-6 text-base text-white hover:bg-[#128C7E]"
                          >
                            <Send className="mr-2 h-5 w-5" />
                            Place Order on WhatsApp
                          </Button>

                          <Button variant="ghost" onClick={clearCart} className="w-full text-grey hover:text-coral">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Clear Basket
                          </Button>
                        </div>
                      </SheetFooter>
                    </>
                  )}
                </SheetContent>
              </Sheet>
            </div>
          </div>

          <div className="pb-4 md:hidden">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-grey" />
              <Input
                type="text"
                placeholder="Search products"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="rounded-full border-0 bg-sand/70 pl-10"
              />
            </div>
          </div>
        </div>
      </motion.header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-3xl bg-white p-5 shadow-soft sm:p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-heading text-xl font-bold text-slate">{store.name}</h2>
              <p className="mt-1 text-sm text-grey">{store.description}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {store.openHours && (
                  <Badge className="border-0 bg-sage/10 text-sage">
                    <Clock className="mr-1 h-3.5 w-3.5" />
                    {store.openHours}
                  </Badge>
                )}
                {store.minOrderValue && (
                  <Badge className="border-0 bg-blue-50 text-blue-700">
                    <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                    Min order {formatINR(store.minOrderValue)}
                  </Badge>
                )}
                {store.freeDeliveryAbove && (
                  <Badge className="border-0 bg-emerald-50 text-emerald-700">
                    <Truck className="mr-1 h-3.5 w-3.5" />
                    Free delivery above {formatINR(store.freeDeliveryAbove)}
                  </Badge>
                )}
              </div>
            </div>

            <div className="grid gap-2 text-sm text-slate">
              {store.address && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-sage" />
                  {store.address}
                </p>
              )}
              <p className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-sage" />
                WhatsApp: {store.whatsappNumber}
              </p>
              {store.upiId && (
                <p className="flex items-center gap-2 text-xs text-grey">UPI: {store.upiId}</p>
              )}
            </div>
          </div>
        </motion.section>

        <div className="mb-6 flex flex-wrap gap-2 overflow-x-auto pb-1">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-sage text-white'
                  : 'bg-white text-slate hover:bg-sage/10'
              }`}
            >
              {category === 'all' ? 'All products' : category}
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl bg-white py-16 text-center shadow-soft">
            <Package className="mx-auto mb-4 h-14 w-14 text-grey/30" />
            <h3 className="mb-2 text-lg font-semibold text-slate">No products found</h3>
            <p className="text-grey">Try another category or search term.</p>
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {filteredProducts.map((product) => {
              const cartItem = getCartItem(product.id);
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  inCart={Boolean(cartItem)}
                  cartQuantity={cartItem?.quantity ?? 0}
                  onUpdateQuantity={updateQuantity}
                />
              );
            })}
          </motion.div>
        )}
      </main>
    </div>
  );
}
