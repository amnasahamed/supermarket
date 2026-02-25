import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Search,
  MapPin,
  Phone,
  MessageCircle,
  ArrowLeft,
  Store,
  X,
  ShoppingCart,
  Package,
  Send,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useSupermarketsStore, useProductsStore, useCartStore, type Product } from '@/store';

// Animation variants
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

// Helper to format currency
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
};

// WhatsApp message generator
const generateWhatsAppMessage = (storeName: string, items: { name: string; quantity: number; price: number }[], total: number) => {
  const itemsList = items
    .map((item) => `• ${item.name} x${item.quantity} - ${formatPrice(item.price * item.quantity)}`)
    .join('\n');
  
  return `Hi ${storeName},\n\nI'd like to place an order:\n\n${itemsList}\n\n*Total: ${formatPrice(total)}*\n\nPlease confirm my order. Thank you!`;
};

// Product Card Component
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
  const price = product.supermarketPrice || product.price;

  return (
    <motion.div
      variants={fadeInUp}
      layout
      className="group"
    >
      <Card className="overflow-hidden bg-white border-0 shadow-card hover:shadow-hover transition-all duration-300 h-full flex flex-col">
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden bg-sand/50">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {product.isOrganic && (
            <Badge className="absolute top-3 left-3 bg-sage/90 text-white border-0">
              Organic
            </Badge>
          )}
          {product.comparePrice && product.comparePrice > price && (
            <Badge className="absolute top-3 right-3 bg-coral text-white border-0">
              Sale
            </Badge>
          )}
        </div>

        <CardContent className="p-4 flex flex-col flex-1">
          {/* Category */}
          <span className="text-xs text-grey uppercase tracking-wide mb-1">
            {product.category}
          </span>

          {/* Name */}
          <h3 className="font-heading font-semibold text-slate mb-1 line-clamp-2">
            {product.name}
          </h3>

          {/* Description */}
          <p className="text-sm text-grey line-clamp-2 mb-3 flex-1">
            {product.description}
          </p>

          {/* Unit */}
          <span className="text-xs text-grey mb-3">
            per {product.unit}
          </span>

          {/* Price & Add to Cart */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col">
              <span className="text-lg font-heading font-bold text-sage">
                {formatPrice(price)}
              </span>
              {product.comparePrice && product.comparePrice > price && (
                <span className="text-sm text-grey line-through">
                  {formatPrice(product.comparePrice)}
                </span>
              )}
            </div>

            {inCart ? (
              <div className="flex items-center gap-2 bg-sand rounded-full p-1">
                <button
                  onClick={() => onUpdateQuantity(product.id, cartQuantity - 1)}
                  className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate hover:bg-sage hover:text-white transition-colors shadow-sm"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center font-semibold text-slate">
                  {cartQuantity}
                </span>
                <button
                  onClick={() => onUpdateQuantity(product.id, cartQuantity + 1)}
                  className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate hover:bg-sage hover:text-white transition-colors shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Button
                onClick={() => onAddToCart(product)}
                size="sm"
                className="bg-sage hover:bg-sage-dark text-white rounded-full px-4"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Cart Item Component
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
    <div className="flex gap-3 p-3 bg-sand/50 rounded-2xl">
      <img
        src={item.image}
        alt={item.name}
        className="w-16 h-16 rounded-xl object-cover"
      />
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-slate text-sm truncate">{item.name}</h4>
        <p className="text-xs text-grey mb-2">per {item.unit}</p>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-sage">
            {formatPrice(item.price * item.quantity)}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-slate hover:bg-sage hover:text-white transition-colors"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-slate hover:bg-sage hover:text-white transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
      <button
        onClick={() => onRemove(item.id)}
        className="text-grey hover:text-coral transition-colors p-1"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

// Store Not Found Component
function StoreNotFound() {
  return (
    <div className="min-h-screen bg-sand flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-md"
      >
        <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center mx-auto mb-6 shadow-soft">
          <Store className="w-12 h-12 text-grey" />
        </div>
        <h1 className="text-3xl font-heading font-bold text-slate mb-4">
          Store Not Found
        </h1>
        <p className="text-grey mb-8">
          The store you're looking for doesn't exist or may have been removed.
        </p>
        <Link to="/">
          <Button className="bg-sage hover:bg-sage-dark text-white rounded-full px-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}

// Main Store Page Component
export default function StorePage() {
  const { storeSlug } = useParams<{ storeSlug: string }>();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Get store data
  const { getSupermarketBySlug } = useSupermarketsStore();
  const { products, categories } = useProductsStore();
  const { items, supermarketId, addItem, removeItem, updateQuantity, getTotal, getItemCount, clearCart } = useCartStore();

  const store = useMemo(() => {
    if (!storeSlug) return undefined;
    return getSupermarketBySlug(storeSlug);
  }, [storeSlug, getSupermarketBySlug]);

  // Get products for this store
  const storeProducts = useMemo(() => {
    if (!store) return [];
    // In a real app, products would be filtered by store.supermarketId
    // For demo purposes, we'll show all active products
    return products.filter((p) => p.isActive);
  }, [store, products]);

  // Filter products by category and search
  const filteredProducts = useMemo(() => {
    let filtered = storeProducts;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [storeProducts, selectedCategory, searchQuery]);

  // Check if product is in cart
  const getCartItem = (productId: string) => {
    return items.find((item) => item.id === productId);
  };

  // Handle add to cart
  const handleAddToCart = (product: Product) => {
    if (store) {
      addItem(product, store.id);
    }
  };

  // Handle WhatsApp checkout
  const handleCheckout = () => {
    if (!store || items.length === 0) return;

    const cartItems = items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      price: item.supermarketPrice || item.price,
    }));

    const message = generateWhatsAppMessage(store.name, cartItems, getTotal());
    const whatsappUrl = `https://wa.me/${store.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
  };

  // If store not found, show 404
  if (!store) {
    return <StoreNotFound />;
  }

  const itemCount = getItemCount();
  const total = getTotal();
  const isDifferentStore = supermarketId && supermarketId !== store.id;

  return (
    <div className="min-h-screen bg-sand font-body">
      {/* Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-sage/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo & Back */}
            <div className="flex items-center gap-4">
              <Link
                to="/"
                className="hidden sm:flex items-center justify-center w-10 h-10 rounded-xl bg-sand hover:bg-sage/10 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate" />
              </Link>
              <div className="flex items-center gap-3">
                {store.logo ? (
                  <img
                    src={store.logo}
                    alt={store.name}
                    className="w-10 h-10 rounded-xl object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-sage flex items-center justify-center">
                    <Store className="w-5 h-5 text-white" />
                  </div>
                )}
                <div className="hidden sm:block">
                  <h1 className="font-heading font-semibold text-slate">
                    {store.name}
                  </h1>
                  <p className="text-xs text-grey">Online Store</p>
                </div>
              </div>
            </div>

            {/* Search - Desktop */}
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-grey" />
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-sand/50 border-0 rounded-full focus:ring-2 focus:ring-sage/20"
                />
              </div>
            </div>

            {/* Cart Button */}
            <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative rounded-full px-4"
                >
                  <ShoppingCart className="w-5 h-5 text-slate" />
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-sage text-white text-xs flex items-center justify-center font-medium">
                      {itemCount}
                    </span>
                  )}
                  <span className="ml-2 hidden sm:inline">
                    {formatPrice(total)}
                  </span>
                </Button>
              </SheetTrigger>
              <SheetContent className="w-full sm:max-w-md bg-sand">
                <SheetHeader>
                  <SheetTitle className="font-heading text-slate flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-sage" />
                    Your Cart
                  </SheetTitle>
                </SheetHeader>

                {items.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-12">
                    <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-4">
                      <ShoppingCart className="w-10 h-10 text-grey" />
                    </div>
                    <p className="text-grey text-center">
                      Your cart is empty.<br />
                      Add some products!
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Cart Warning for Different Store */}
                    {isDifferentStore && (
                      <div className="bg-coral/10 border border-coral/20 rounded-xl p-3 mb-4">
                        <p className="text-sm text-coral">
                          You have items from another store in your cart. Adding items here will clear your previous cart.
                        </p>
                      </div>
                    )}

                    {/* Cart Items */}
                    <div className="flex-1 overflow-y-auto py-4 space-y-3">
                      <AnimatePresence mode="popLayout">
                        {items.map((item) => (
                          <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                          >
                            <CartItem
                              item={item}
                              onUpdateQuantity={updateQuantity}
                              onRemove={removeItem}
                            />
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>

                    {/* Cart Footer */}
                    <SheetFooter className="border-t border-sage/10 pt-4">
                      <div className="w-full space-y-4">
                        {/* Summary */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm text-grey">
                            <span>Subtotal</span>
                            <span>{formatPrice(total)}</span>
                          </div>
                          <div className="flex justify-between text-sm text-grey">
                            <span>Delivery</span>
                            <span>Calculated on WhatsApp</span>
                          </div>
                          <div className="flex justify-between text-lg font-heading font-bold text-slate pt-2 border-t border-sage/10">
                            <span>Total</span>
                            <span className="text-sage">{formatPrice(total)}</span>
                          </div>
                        </div>

                        {/* Checkout Button */}
                        <Button
                          onClick={handleCheckout}
                          className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white rounded-full py-6 text-base font-medium"
                        >
                          <Send className="w-5 h-5 mr-2" />
                          Order on WhatsApp
                        </Button>

                        {/* Clear Cart */}
                        <Button
                          variant="ghost"
                          onClick={clearCart}
                          className="w-full text-grey hover:text-coral"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Clear Cart
                        </Button>
                      </div>
                    </SheetFooter>
                  </>
                )}
              </SheetContent>
            </Sheet>
          </div>

          {/* Search - Mobile */}
          <div className="md:hidden pb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-grey" />
              <Input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-sand/50 border-0 rounded-full"
              />
            </div>
          </div>
        </div>
      </motion.header>

      {/* Store Hero */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white border-b border-sage/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Store Logo */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="relative"
            >
              {store.logo ? (
                <img
                  src={store.logo}
                  alt={store.name}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover shadow-soft"
                />
              ) : (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-sage to-mint flex items-center justify-center shadow-soft">
                  <Store className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                </div>
              )}
            </motion.div>

            {/* Store Info */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex-1"
            >
              <h1 className="text-2xl sm:text-3xl font-heading font-bold text-slate mb-2">
                {store.name}
              </h1>
              {store.description && (
                <p className="text-grey mb-3 max-w-xl">{store.description}</p>
              )}
              <div className="flex flex-wrap items-center gap-4 text-sm text-grey">
                {store.address && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-sage" />
                    <span>{store.address}</span>
                  </div>
                )}
                {store.phone && (
                  <a
                    href={`tel:${store.phone}`}
                    className="flex items-center gap-1 hover:text-sage transition-colors"
                  >
                    <Phone className="w-4 h-4 text-sage" />
                    <span>{store.phone}</span>
                  </a>
                )}
                <a
                  href={`https://wa.me/${store.whatsappNumber.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 hover:text-[#25D366] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex gap-6 sm:text-right"
            >
              <div>
                <div className="text-2xl font-heading font-bold text-sage">
                  {store.productsCount}
                </div>
                <div className="text-sm text-grey">Products</div>
              </div>
              <div>
                <div className="text-2xl font-heading font-bold text-sage">
                  {store.ordersCount}
                </div>
                <div className="text-sm text-grey">Orders</div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                selectedCategory === 'all'
                  ? 'bg-sage text-white'
                  : 'bg-white text-slate hover:bg-sand'
              }`}
            >
              All Products
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  selectedCategory === category
                    ? 'bg-sage text-white'
                    : 'bg-white text-slate hover:bg-sand'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Products Grid */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => {
              const cartItem = getCartItem(product.id);
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  inCart={!!cartItem}
                  cartQuantity={cartItem?.quantity || 0}
                  onUpdateQuantity={updateQuantity}
                />
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center mx-auto mb-6 shadow-soft">
              <Package className="w-12 h-12 text-grey" />
            </div>
            <h3 className="text-xl font-heading font-semibold text-slate mb-2">
              No products found
            </h3>
            <p className="text-grey">
              Try adjusting your search or category filter
            </p>
            {(searchQuery || selectedCategory !== 'all') && (
              <Button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-6 bg-sage hover:bg-sage-dark text-white rounded-full"
              >
                <X className="w-4 h-4 mr-2" />
                Clear Filters
              </Button>
            )}
          </motion.div>
        )}
      </main>

      {/* Mobile Floating Cart Button */}
      {itemCount > 0 && (
        <motion.button
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-6 right-6 z-40 bg-sage text-white rounded-full px-6 py-4 shadow-lg shadow-sage/30 flex items-center gap-3 sm:hidden"
        >
          <ShoppingCart className="w-5 h-5" />
          <span className="font-semibold">{itemCount} items</span>
          <span className="font-bold">{formatPrice(total)}</span>
        </motion.button>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-sage/10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-sage flex items-center justify-center">
                <ShoppingBag className="w-4 h-4 text-white" />
              </div>
              <span className="font-heading font-semibold text-slate">Grocto</span>
            </div>
            <p className="text-sm text-grey text-center">
              Powered by Grocto • Your Local Store Online
            </p>
            <div className="flex items-center gap-4 text-sm">
              <Link to="/" className="text-grey hover:text-sage transition-colors">
                Home
              </Link>
              <Link to="/supermarket/login" className="text-grey hover:text-sage transition-colors">
                Store Login
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
