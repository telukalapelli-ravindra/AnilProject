/**
 * Mock API Service Layer for Shri Someshwara Constructions
 * --------------------------------------------------------------------
 * Currently backed by sample data & localStorage for customer demos.
 * When the backend REST/GraphQL API is ready, replace the bodies of
 * these functions with fetch/axios calls to your server endpoints.
 */

import { PRODUCTS } from '../data/products';
import { DEFAULT_PROFILE, SAMPLE_ORDERS } from '../data/sampleOrders';

const KEYS = {
  CART: 'ssc_cart_v1',
  ORDERS: 'ssc_orders_v2',
  PROFILE: 'ssc_profile_v2',
  AUTH: 'ssc_auth_v1',
};

const readJson = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues in demo mode
  }
};

export const formatINR = (amount) => {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
};

export const api = {
  // TODO: Replace with GET /api/products
  getProducts() {
    return PRODUCTS;
  },

  // TODO: Replace with GET /api/cart
  loadCart() {
    return readJson(KEYS.CART, []);
  },

  // TODO: Replace with PUT /api/cart
  saveCart(items) {
    writeJson(KEYS.CART, items);
  },

  // TODO: Replace with GET /api/orders
  loadOrders() {
    return readJson(KEYS.ORDERS, SAMPLE_ORDERS);
  },

  // TODO: Replace with POST /api/orders
  saveOrders(orders) {
    writeJson(KEYS.ORDERS, orders);
  },

  // TODO: Replace with GET /api/profile
  loadProfile() {
    return readJson(KEYS.PROFILE, DEFAULT_PROFILE);
  },

  // TODO: Replace with PUT /api/profile
  saveProfile(profile) {
    writeJson(KEYS.PROFILE, profile);
  },

  // TODO: Replace with JWT / session check endpoint
  loadAuth() {
    return readJson(KEYS.AUTH, { isLoggedIn: true });
  },

  saveAuth(authState) {
    writeJson(KEYS.AUTH, authState);
  },

  generateOrderId() {
    const seq = Math.floor(1060 + Math.random() * 8900);
    return `SSC 2026 ${seq}`;
  },
};
