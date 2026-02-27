export const APP_CONFIG = {
  name: 'Grocto',
  tagline: 'E-Commerce Portal for Supermarkets',
  version: '1.0.0',
} as const;

export const ROUTES = {
  public: {
    home: '/',
    supermarketLogin: '/supermarket/login',
    supermarketRegister: '/supermarket/register',
    superAdminLogin: '/superadmin/login',
    store: (slug: string) => `/store/${slug}`,
  },
  supermarket: {
    dashboard: '/supermarket/dashboard',
    products: '/supermarket/products',
    orders: '/supermarket/orders',
    settings: '/supermarket/settings',
  },
  superAdmin: {
    dashboard: '/superadmin/dashboard',
    supermarkets: '/superadmin/supermarkets',
    products: '/superadmin/products',
  },
} as const;

export const API_ENDPOINTS = {
  auth: {
    login: '/api/auth/login',
    register: '/api/auth/register',
    logout: '/api/auth/logout',
    refresh: '/api/auth/refresh',
  },
  products: '/api/products',
  orders: '/api/orders',
  supermarkets: '/api/supermarkets',
} as const;

export const STORAGE_KEYS = {
  auth: 'auth-storage',
  cart: 'cart-storage',
  products: 'products-storage',
  supermarkets: 'supermarkets-storage',
  orders: 'orders-storage',
  theme: 'theme-storage',
} as const;

export const DEMO_CREDENTIALS = {
  superAdmin: {
    email: 'admin@grocto.com',
    password: 'admin123',
  },
} as const;

export const VALIDATION_RULES = {
  email: {
    required: 'Email is required',
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    invalid: 'Please enter a valid email address',
  },
  password: {
    required: 'Password is required',
    minLength: 6,
    minLengthMessage: 'Password must be at least 6 characters',
  },
  name: {
    required: 'Name is required',
    minLength: 2,
    minLengthMessage: 'Name must be at least 2 characters',
  },
} as const;

export const TOAST_MESSAGES = {
  auth: {
    loginSuccess: 'Welcome back!',
    loginError: 'Invalid credentials',
    logoutSuccess: 'Logged out successfully',
    sessionExpired: 'Your session has expired. Please log in again.',
  },
  cart: {
    added: 'Item added to cart',
    removed: 'Item removed from cart',
    cleared: 'Cart cleared',
  },
  errors: {
    generic: 'Something went wrong. Please try again.',
    network: 'Network error. Please check your connection.',
    unauthorized: 'You are not authorized to perform this action.',
  },
} as const;
