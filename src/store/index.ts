import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  deleteTableRow,
  fetchTableRows,
  isDatabaseConfigured,
  upsertTableRow,
} from '@/lib/db/supabase';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'packed'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type DeliveryType = 'delivery' | 'pickup';
export type PaymentMethod = 'upi' | 'cash' | 'card' | 'pay_later';
export type PaymentStatus = 'pending' | 'paid' | 'partially_paid';

export interface Product {
  id: string;
  name: string;
  localName?: string;
  brand?: string;
  description: string;
  price: number;
  comparePrice?: number;
  mrp?: number;
  gstRate?: number;
  image: string;
  category: string;
  subcategory?: string;
  unit: string;
  minOrderQty?: number;
  stock: number;
  reorderLevel?: number;
  isOrganic?: boolean;
  popular?: boolean;
  tags?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  supermarketId?: string;
  supermarketPrice?: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface StoreStaff {
  id: string;
  name: string;
  role: 'manager' | 'picker' | 'billing' | 'delivery';
  phone: string;
  active: boolean;
}

export interface Supermarket {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  address?: string;
  city?: string;
  area?: string;
  pinCode?: string;
  phone?: string;
  whatsappNumber: string;
  upiId?: string;
  email: string;
  themeColor?: string;
  openHours?: string;
  supportLanguages?: string[];
  deliveryRadiusKm?: number;
  minOrderValue?: number;
  defaultDeliveryFee?: number;
  freeDeliveryAbove?: number;
  deliverySlots?: string[];
  acceptsUPI?: boolean;
  acceptsCash?: boolean;
  acceptsCard?: boolean;
  supportsCreditLedger?: boolean;
  staff?: StoreStaff[];
  isActive: boolean;
  createdAt: string;
  productsCount: number;
  ordersCount: number;
}

export interface Order {
  id: string;
  supermarketId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress?: string;
  landmark?: string;
  deliveryType: DeliveryType;
  deliverySlot?: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  source: 'app' | 'whatsapp' | 'phone' | 'walkin';
  assignedStaffId?: string;
  assignedStaffName?: string;
  customerType: 'new' | 'regular';
  status: OrderStatus;
  notes?: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'supermarket' | 'superadmin';
  supermarketId?: string;
}

const now = new Date().toISOString();

const demoProducts: Product[] = [
  {
    id: '1',
    name: 'Aashirvaad Atta',
    brand: 'Aashirvaad',
    localName: 'Whole Wheat Flour',
    description: 'Chakki fresh whole wheat flour, 5 kg family pack.',
    price: 269,
    comparePrice: 299,
    mrp: 299,
    gstRate: 0,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500',
    category: 'Staples',
    subcategory: 'Flour',
    unit: '5 kg',
    minOrderQty: 1,
    stock: 42,
    reorderLevel: 18,
    popular: true,
    tags: ['daily-use', 'family-pack'],
    isOrganic: false,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: '2',
    name: 'Fortune Sunflower Oil',
    brand: 'Fortune',
    description: 'Refined sunflower oil, pouch pack.',
    price: 149,
    comparePrice: 165,
    mrp: 165,
    gstRate: 5,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500',
    category: 'Staples',
    subcategory: 'Cooking Oil',
    unit: '1 L',
    minOrderQty: 1,
    stock: 55,
    reorderLevel: 24,
    popular: true,
    tags: ['oil', 'kitchen'],
    isOrganic: false,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: '3',
    name: 'Amul Taaza Milk',
    brand: 'Amul',
    description: 'Toned milk pouch, fresh daily delivery.',
    price: 29,
    mrp: 30,
    gstRate: 0,
    image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500',
    category: 'Dairy & Breakfast',
    subcategory: 'Milk',
    unit: '500 ml',
    minOrderQty: 1,
    stock: 80,
    reorderLevel: 25,
    popular: true,
    tags: ['breakfast', 'daily-use'],
    isOrganic: false,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: '4',
    name: 'Fresh Coriander',
    localName: 'Kothmir / Dhaniya',
    description: 'Fresh coriander bunch sourced every morning.',
    price: 15,
    comparePrice: 20,
    mrp: 20,
    gstRate: 0,
    image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500',
    category: 'Vegetables & Fruits',
    subcategory: 'Leafy Vegetables',
    unit: '1 bunch',
    minOrderQty: 1,
    stock: 32,
    reorderLevel: 12,
    popular: true,
    tags: ['fresh', 'local'],
    isOrganic: true,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: '5',
    name: 'Tata Tea Gold',
    brand: 'Tata Tea',
    description: 'Strong blend tea leaves, premium quality.',
    price: 278,
    comparePrice: 320,
    mrp: 320,
    gstRate: 5,
    image: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=500',
    category: 'Snacks & Beverages',
    subcategory: 'Tea & Coffee',
    unit: '1 kg',
    minOrderQty: 1,
    stock: 26,
    reorderLevel: 10,
    popular: false,
    tags: ['tea-time'],
    isOrganic: false,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: '6',
    name: 'Surf Excel Easy Wash',
    brand: 'Surf Excel',
    description: 'Washing powder for bucket and machine wash.',
    price: 115,
    comparePrice: 130,
    mrp: 130,
    gstRate: 18,
    image: 'https://images.unsplash.com/photo-1583947582886-f40ec95dd752?w=500',
    category: 'Home Care',
    subcategory: 'Laundry',
    unit: '1 kg',
    minOrderQty: 1,
    stock: 18,
    reorderLevel: 15,
    popular: false,
    tags: ['household'],
    isOrganic: false,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: '7',
    name: 'Parle-G Biscuit',
    brand: 'Parle',
    description: 'Classic glucose biscuits, value pack.',
    price: 10,
    mrp: 10,
    gstRate: 12,
    image: 'https://images.unsplash.com/photo-1652671250860-8d2ba4f843a3?w=500',
    category: 'Snacks & Beverages',
    subcategory: 'Biscuits',
    unit: '1 pack',
    minOrderQty: 2,
    stock: 120,
    reorderLevel: 40,
    popular: true,
    tags: ['kids', 'tea-time'],
    isOrganic: false,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: '8',
    name: 'Good Day Cashew',
    brand: 'Britannia',
    description: 'Crunchy cookie with cashew flavour.',
    price: 35,
    comparePrice: 40,
    mrp: 40,
    gstRate: 18,
    image: 'https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7?w=500',
    category: 'Snacks & Beverages',
    subcategory: 'Cookies',
    unit: '1 pack',
    minOrderQty: 1,
    stock: 45,
    reorderLevel: 20,
    popular: false,
    tags: ['snack'],
    isOrganic: false,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
];

const demoSupermarkets: Supermarket[] = [
  {
    id: '1',
    name: 'Lakshmi Super Stores',
    slug: 'lakshmi-super-stores',
    logo: 'https://images.unsplash.com/photo-1604719312566-8912e9c8a213?w=300',
    description: 'Your trusted neighbourhood supermarket for daily essentials.',
    address: 'No. 24, 5th Cross, Indiranagar',
    city: 'Bengaluru',
    area: 'Indiranagar',
    pinCode: '560038',
    phone: '+91 80412 34567',
    whatsappNumber: '+91 98450 11223',
    upiId: 'lakshmisuper@okaxis',
    email: 'orders@lakshmisuperstores.in',
    themeColor: '#3F8A64',
    openHours: '7:00 AM - 10:00 PM',
    supportLanguages: ['English', 'Hindi', 'Kannada'],
    deliveryRadiusKm: 5,
    minOrderValue: 199,
    defaultDeliveryFee: 25,
    freeDeliveryAbove: 799,
    deliverySlots: ['7-9 AM', '9-11 AM', '1-3 PM', '5-7 PM', '7-9 PM'],
    acceptsUPI: true,
    acceptsCash: true,
    acceptsCard: true,
    supportsCreditLedger: true,
    staff: [
      { id: 'stf-1', name: 'Ravi Kumar', role: 'picker', phone: '+91 90000 12345', active: true },
      { id: 'stf-2', name: 'Sana Shaikh', role: 'billing', phone: '+91 90000 45678', active: true },
      { id: 'stf-3', name: 'Prakash S', role: 'delivery', phone: '+91 90000 98765', active: true },
    ],
    isActive: true,
    createdAt: now,
    productsCount: 320,
    ordersCount: 1280,
  },
  {
    id: '2',
    name: 'Metro Fresh Kirana',
    slug: 'metro-fresh-kirana',
    logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300',
    description: 'Fresh produce, staples and home care at local prices.',
    address: 'Shop 9, Sai Plaza, Baner Road',
    city: 'Pune',
    area: 'Baner',
    pinCode: '411045',
    phone: '+91 20211 55667',
    whatsappNumber: '+91 93211 00990',
    upiId: 'metrofresh@okhdfcbank',
    email: 'hello@metrofreshkirana.in',
    themeColor: '#4378BF',
    openHours: '6:30 AM - 11:00 PM',
    supportLanguages: ['English', 'Hindi', 'Marathi'],
    deliveryRadiusKm: 4,
    minOrderValue: 149,
    defaultDeliveryFee: 20,
    freeDeliveryAbove: 699,
    deliverySlots: ['8-10 AM', '10-12 PM', '4-6 PM', '6-8 PM'],
    acceptsUPI: true,
    acceptsCash: true,
    acceptsCard: false,
    supportsCreditLedger: false,
    staff: [
      { id: 'stf-4', name: 'Mahesh D', role: 'manager', phone: '+91 96000 11122', active: true },
      { id: 'stf-5', name: 'Neha Patil', role: 'delivery', phone: '+91 96000 22334', active: true },
    ],
    isActive: true,
    createdAt: now,
    productsCount: 210,
    ordersCount: 880,
  },
];

const demoOrders: Order[] = [
  {
    id: 'ord-10001',
    supermarketId: '1',
    customerName: 'Megha Iyer',
    customerPhone: '+91 99000 11223',
    deliveryAddress: 'Flat 2B, Green Meadows, CMH Road',
    landmark: 'Near Indiranagar Metro',
    deliveryType: 'delivery',
    deliverySlot: '7-9 PM',
    items: [
      { ...demoProducts[0], quantity: 1 },
      { ...demoProducts[2], quantity: 2 },
      { ...demoProducts[6], quantity: 3 },
    ],
    subtotal: 387,
    deliveryFee: 25,
    total: 412,
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    source: 'whatsapp',
    assignedStaffId: 'stf-3',
    assignedStaffName: 'Prakash S',
    customerType: 'regular',
    status: 'out_for_delivery',
    notes: 'Call when reaching gate.',
    createdAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
  },
  {
    id: 'ord-10002',
    supermarketId: '1',
    customerName: 'Rohit Anand',
    customerPhone: '+91 98100 55667',
    deliveryAddress: 'House 14, HAL 3rd Stage',
    landmark: 'Opposite Hanuman Temple',
    deliveryType: 'delivery',
    deliverySlot: '9-11 AM',
    items: [{ ...demoProducts[1], quantity: 2 }, { ...demoProducts[3], quantity: 1 }],
    subtotal: 313,
    deliveryFee: 25,
    total: 338,
    paymentMethod: 'pay_later',
    paymentStatus: 'pending',
    source: 'phone',
    assignedStaffId: 'stf-1',
    assignedStaffName: 'Ravi Kumar',
    customerType: 'regular',
    status: 'confirmed',
    notes: 'Add one free carry bag.',
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'ord-10003',
    supermarketId: '1',
    customerName: 'Anjali Singh',
    customerPhone: '+91 98989 77887',
    deliveryType: 'pickup',
    deliverySlot: '5-7 PM',
    items: [{ ...demoProducts[4], quantity: 1 }, { ...demoProducts[5], quantity: 1 }],
    subtotal: 393,
    deliveryFee: 0,
    total: 393,
    paymentMethod: 'cash',
    paymentStatus: 'pending',
    source: 'app',
    customerType: 'new',
    status: 'pending',
    notes: 'Pickup after office.',
    createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
  },
  {
    id: 'ord-20001',
    supermarketId: '2',
    customerName: 'Nikhil Sawant',
    customerPhone: '+91 91234 99887',
    deliveryAddress: 'A3, Orchid Residency, Baner',
    deliveryType: 'delivery',
    deliverySlot: '6-8 PM',
    items: [{ ...demoProducts[6], quantity: 4 }, { ...demoProducts[7], quantity: 2 }],
    subtotal: 110,
    deliveryFee: 20,
    total: 130,
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    source: 'app',
    customerType: 'regular',
    status: 'delivered',
    createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
  },
];

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    { name: 'auth-storage' }
  )
);

interface CartState {
  items: CartItem[];
  supermarketId: string | null;
  addItem: (product: Product, supermarketId: string) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      supermarketId: null,
      addItem: (product, supermarketId) => {
        const currentSupermarketId = get().supermarketId;
        if (currentSupermarketId && currentSupermarketId !== supermarketId) {
          set({ items: [], supermarketId });
        }

        set((state) => {
          const existingItem = state.items.find((item) => item.id === product.id);
          const minOrderQty = product.minOrderQty && product.minOrderQty > 0 ? product.minOrderQty : 1;
          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.id === product.id
                  ? { ...item, quantity: item.quantity + minOrderQty }
                  : item
              ),
              supermarketId,
            };
          }
          return {
            items: [...state.items, { ...product, quantity: minOrderQty }],
            supermarketId,
          };
        });
      },
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== productId),
        })),
      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.id !== productId)
              : state.items.map((item) =>
                  item.id === productId ? { ...item, quantity } : item
                ),
        })),
      clearCart: () => set({ items: [], supermarketId: null }),
      getTotal: () => {
        return get().items.reduce((total, item) => {
          const price = item.supermarketPrice ?? item.price;
          return total + price * item.quantity;
        }, 0);
      },
      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    { name: 'cart-storage' }
  )
);

interface ProductsState {
  products: Product[];
  categories: string[];
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  getProductsByCategory: (category: string) => Product[];
  getProductsBySupermarket: (supermarketId: string) => Product[];
  searchProducts: (query: string) => Product[];
}

export const useProductsStore = create<ProductsState>()(
  persist(
    (set, get) => ({
      products: demoProducts,
      categories: [
        'Vegetables & Fruits',
        'Dairy & Breakfast',
        'Staples',
        'Snacks & Beverages',
        'Home Care',
        'Personal Care',
        'Frozen & Ready',
      ],
      addProduct: (product) => {
        const nextProduct = { ...product, updatedAt: new Date().toISOString() };
        set((state) => ({
          products: [nextProduct, ...state.products],
        }));
        void upsertTableRow('products', nextProduct);
      },
      updateProduct: (product) => {
        const nextProduct = { ...product, updatedAt: new Date().toISOString() };
        set((state) => ({
          products: state.products.map((p) =>
            p.id === product.id ? nextProduct : p
          ),
        }));
        void upsertTableRow('products', nextProduct);
      },
      deleteProduct: (productId) => {
        set((state) => ({
          products: state.products.filter((p) => p.id !== productId),
        }));
        void deleteTableRow('products', productId);
      },
      getProductsByCategory: (category) =>
        get().products.filter((p) => p.category === category && p.isActive),
      getProductsBySupermarket: (supermarketId) =>
        get().products.filter((p) => !p.supermarketId || p.supermarketId === supermarketId),
      searchProducts: (query) => {
        const normalized = query.toLowerCase();
        return get().products.filter(
          (p) =>
            p.name.toLowerCase().includes(normalized) ||
            p.description.toLowerCase().includes(normalized) ||
            p.brand?.toLowerCase().includes(normalized) ||
            p.localName?.toLowerCase().includes(normalized) ||
            p.tags?.some((tag) => tag.toLowerCase().includes(normalized))
        );
      },
    }),
    { name: 'products-storage' }
  )
);

interface SupermarketsState {
  supermarkets: Supermarket[];
  addSupermarket: (supermarket: Supermarket) => void;
  updateSupermarket: (supermarket: Supermarket) => void;
  deleteSupermarket: (id: string) => void;
  getSupermarketBySlug: (slug: string) => Supermarket | undefined;
  getSupermarketById: (id: string) => Supermarket | undefined;
}

export const useSupermarketsStore = create<SupermarketsState>()(
  persist(
    (set, get) => ({
      supermarkets: demoSupermarkets,
      addSupermarket: (supermarket) => {
        set((state) => ({
          supermarkets: [...state.supermarkets, supermarket],
        }));
        void upsertTableRow('supermarkets', supermarket);
      },
      updateSupermarket: (supermarket) => {
        set((state) => ({
          supermarkets: state.supermarkets.map((s) =>
            s.id === supermarket.id ? supermarket : s
          ),
        }));
        void upsertTableRow('supermarkets', supermarket);
      },
      deleteSupermarket: (id) => {
        set((state) => ({
          supermarkets: state.supermarkets.filter((s) => s.id !== id),
        }));
        void deleteTableRow('supermarkets', id);
      },
      getSupermarketBySlug: (slug) =>
        get().supermarkets.find((s) => s.slug === slug),
      getSupermarketById: (id) =>
        get().supermarkets.find((s) => s.id === id),
    }),
    { name: 'supermarkets-storage' }
  )
);

interface OrdersState {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrder: (order: Order) => void;
  getOrdersBySupermarket: (supermarketId: string) => Order[];
  getOrdersByStatus: (status: OrderStatus) => Order[];
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: demoOrders,
      addOrder: (order) => {
        const nextOrder = { ...order, updatedAt: new Date().toISOString() } as Order & {
          updatedAt?: string;
        };
        set((state) => ({
          orders: [nextOrder, ...state.orders],
        }));
        void upsertTableRow('orders', nextOrder);
      },
      updateOrder: (order) => {
        const nextOrder = { ...order, updatedAt: new Date().toISOString() } as Order & {
          updatedAt?: string;
        };
        set((state) => ({
          orders: state.orders.map((o) => (o.id === order.id ? nextOrder : o)),
        }));
        void upsertTableRow('orders', nextOrder);
      },
      getOrdersBySupermarket: (supermarketId) =>
        get().orders.filter((o) => o.supermarketId === supermarketId),
      getOrdersByStatus: (status) =>
        get().orders.filter((o) => o.status === status),
    }),
    { name: 'orders-storage' }
  )
);

interface UIState {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  theme: 'light',
  setTheme: (theme) => set({ theme }),
}));

let hasHydratedFromDatabase = false;

const seedTableFromLocal = async <T extends { id: string }>(
  table: 'supermarkets' | 'products' | 'orders',
  rows: T[]
): Promise<void> => {
  await Promise.all(rows.map((row) => upsertTableRow(table, row)));
};

export const hydrateStoresFromDatabase = async (force = false): Promise<void> => {
  if (!isDatabaseConfigured()) return;
  if (hasHydratedFromDatabase && !force) return;

  hasHydratedFromDatabase = true;

  const [remoteSupermarkets, remoteProducts, remoteOrders] = await Promise.all([
    fetchTableRows<Supermarket>('supermarkets'),
    fetchTableRows<Product>('products'),
    fetchTableRows<Order>('orders'),
  ]);

  if (remoteSupermarkets && remoteSupermarkets.length > 0) {
    useSupermarketsStore.setState({ supermarkets: remoteSupermarkets });
  }
  if (remoteProducts && remoteProducts.length > 0) {
    useProductsStore.setState({ products: remoteProducts });
  }
  if (remoteOrders && remoteOrders.length > 0) {
    useOrdersStore.setState({ orders: remoteOrders });
  }

  if (remoteSupermarkets && remoteSupermarkets.length === 0) {
    await seedTableFromLocal('supermarkets', useSupermarketsStore.getState().supermarkets);
  }
  if (remoteProducts && remoteProducts.length === 0) {
    await seedTableFromLocal('products', useProductsStore.getState().products);
  }
  if (remoteOrders && remoteOrders.length === 0) {
    await seedTableFromLocal('orders', useOrdersStore.getState().orders);
  }
};

export const isCentralDatabaseEnabled = isDatabaseConfigured;
