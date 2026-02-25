import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  comparePrice?: number;
  image: string;
  category: string;
  subcategory?: string;
  unit: string;
  stock: number;
  isOrganic?: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  supermarketId?: string;
  supermarketPrice?: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Supermarket {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  address?: string;
  phone?: string;
  whatsappNumber: string;
  email: string;
  themeColor?: string;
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
  items: CartItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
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

// Auth Store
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

// Cart Store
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
          // Clear cart if switching supermarkets
          set({ items: [], supermarketId });
        }
        
        set((state) => {
          const existingItem = state.items.find((item) => item.id === product.id);
          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.id === product.id
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
              supermarketId,
            };
          }
          return {
            items: [...state.items, { ...product, quantity: 1 }],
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
          items: quantity <= 0
            ? state.items.filter((item) => item.id !== productId)
            : state.items.map((item) =>
                item.id === productId ? { ...item, quantity } : item
              ),
        })),
      clearCart: () => set({ items: [], supermarketId: null }),
      getTotal: () => {
        return get().items.reduce((total, item) => {
          const price = item.supermarketPrice || item.price;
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

// Products Store (Shared Database)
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
      products: [
        // Sample products for demo
        {
          id: '1',
          name: 'Organic Spinach Bunch',
          description: 'Fresh organic spinach, locally sourced',
          price: 2.50,
          image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400',
          category: 'Vegetables',
          subcategory: 'Leafy Greens',
          unit: 'bunch',
          stock: 100,
          isOrganic: true,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'Red Tomatoes',
          description: 'Ripe, juicy tomatoes perfect for salads',
          price: 3.99,
          comparePrice: 4.99,
          image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400',
          category: 'Vegetables',
          subcategory: 'Fresh',
          unit: 'kg',
          stock: 50,
          isOrganic: false,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '3',
          name: 'Fresh Milk',
          description: 'Whole milk, pasteurized',
          price: 2.99,
          image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400',
          category: 'Dairy',
          subcategory: 'Milk',
          unit: 'liter',
          stock: 30,
          isOrganic: false,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '4',
          name: 'Cheddar Cheese',
          description: 'Aged cheddar cheese, sharp flavor',
          price: 5.99,
          image: 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=400',
          category: 'Dairy',
          subcategory: 'Cheese',
          unit: '200g',
          stock: 25,
          isOrganic: false,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '5',
          name: 'Bananas',
          description: 'Ripe bananas, perfect for smoothies',
          price: 1.99,
          image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400',
          category: 'Fruits',
          subcategory: 'Tropical',
          unit: 'bunch',
          stock: 60,
          isOrganic: true,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '6',
          name: 'Fresh Bread',
          description: 'Artisan sourdough bread, baked daily',
          price: 4.50,
          image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400',
          category: 'Bakery',
          subcategory: 'Bread',
          unit: 'loaf',
          stock: 20,
          isOrganic: false,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
      categories: ['Vegetables', 'Fruits', 'Dairy', 'Bakery', 'Snacks', 'Beverages', 'Pantry'],
      addProduct: (product) =>
        set((state) => ({
          products: [...state.products, product],
        })),
      updateProduct: (product) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === product.id ? product : p
          ),
        })),
      deleteProduct: (productId) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== productId),
        })),
      getProductsByCategory: (category) =>
        get().products.filter((p) => p.category === category && p.isActive),
      getProductsBySupermarket: (supermarketId) =>
        get().products.filter((p) => p.supermarketId === supermarketId),
      searchProducts: (query) =>
        get().products.filter(
          (p) =>
            p.name.toLowerCase().includes(query.toLowerCase()) ||
            p.description.toLowerCase().includes(query.toLowerCase())
        ),
    }),
    { name: 'products-storage' }
  )
);

// Supermarkets Store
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
      supermarkets: [
        {
          id: '1',
          name: 'GreenLeaf Mart',
          slug: 'greenleaf-mart',
          logo: 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=200',
          description: 'Your neighborhood organic store',
          address: '123 Main St, Cityville',
          phone: '+1 234 567 8900',
          whatsappNumber: '+12345678900',
          email: 'contact@greenleafmart.com',
          themeColor: '#8DB986',
          isActive: true,
          createdAt: new Date().toISOString(),
          productsCount: 45,
          ordersCount: 128,
        },
        {
          id: '2',
          name: 'Fresh Basket',
          slug: 'fresh-basket',
          logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200',
          description: 'Fresh produce daily',
          address: '456 Oak Ave, Townsburg',
          phone: '+1 987 654 3210',
          whatsappNumber: '+19876543210',
          email: 'hello@freshbasket.com',
          themeColor: '#A89CC8',
          isActive: true,
          createdAt: new Date().toISOString(),
          productsCount: 78,
          ordersCount: 256,
        },
      ],
      addSupermarket: (supermarket) =>
        set((state) => ({
          supermarkets: [...state.supermarkets, supermarket],
        })),
      updateSupermarket: (supermarket) =>
        set((state) => ({
          supermarkets: state.supermarkets.map((s) =>
            s.id === supermarket.id ? supermarket : s
          ),
        })),
      deleteSupermarket: (id) =>
        set((state) => ({
          supermarkets: state.supermarkets.filter((s) => s.id !== id),
        })),
      getSupermarketBySlug: (slug) =>
        get().supermarkets.find((s) => s.slug === slug),
      getSupermarketById: (id) =>
        get().supermarkets.find((s) => s.id === id),
    }),
    { name: 'supermarkets-storage' }
  )
);

// Orders Store
interface OrdersState {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrder: (order: Order) => void;
  getOrdersBySupermarket: (supermarketId: string) => Order[];
  getOrdersByStatus: (status: Order['status']) => Order[];
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: [],
      addOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders],
        })),
      updateOrder: (order) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === order.id ? order : o
          ),
        })),
      getOrdersBySupermarket: (supermarketId) =>
        get().orders.filter((o) => o.supermarketId === supermarketId),
      getOrdersByStatus: (status) =>
        get().orders.filter((o) => o.status === status),
    }),
    { name: 'orders-storage' }
  )
);

// UI Store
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
