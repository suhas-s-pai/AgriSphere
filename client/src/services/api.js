import axios from 'axios';
import { supabase } from '../lib/supabase.js';

const envApiBase = (import.meta.env.VITE_API_BASE_URL || '').trim();
const API_BASE_URL =
  import.meta.env.DEV &&
  (!envApiBase || /^https?:\/\/(localhost|127\.0\.0\.1):5000\/api\/v1\/?$/i.test(envApiBase))
    ? '/api/v1'
    : envApiBase || 'http://localhost:5000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request Interceptor to attach fresh Supabase Google OAuth access token (with automatic refresh)
apiClient.interceptors.request.use(
  async (config) => {
    try {
      let token = config.headers?.Authorization?.replace(/^Bearer\s+/i, '') || null;

      if (!token && supabase) {
        const { data } = await supabase.auth.getSession();
        token = data?.session?.access_token || null;
        if (token) {
          localStorage.setItem('agrisphere_auth_token', token);
        }
      }

      if (!token) {
        token = localStorage.getItem('agrisphere_auth_token');
      }

      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      const faceSessionToken = sessionStorage.getItem('agrisphere_face_session');
      if (faceSessionToken && !config.headers['X-Face-Session']) {
        config.headers['X-Face-Session'] = faceSessionToken;
      }
    } catch {
      // ignore storage/session errors
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor for Error Handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('AgriSphere API Error:', error?.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const checkBackendHealth = async () => {
  try {
    const response = await apiClient.get('/health');
    return response.data;
  } catch (error) {
    console.warn('Backend server is currently offline or unreachable.');
    return { status: 'offline', message: 'Backend unreachable' };
  }
};

// Authentication Endpoints (Google OAuth + Onboarding)
export const authApi = {
  syncGoogleSession: (accessToken) =>
    apiClient.post(
      '/auth/google/session',
      {},
      {
        timeout: 20000,
        ...(accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : {}),
      }
    ),
  completeOnboarding: (data) => apiClient.post('/auth/onboarding', data),
  logout: () => apiClient.post('/auth/logout'),
  getMe: () => apiClient.get('/auth/me'),
  upgradeToSeller: (sellerData) => apiClient.post('/auth/upgrade-to-seller', sellerData),
};

// Farmer Profile & Face Authentication Endpoints
export const profileApi = {
  getProfile: () => apiClient.get('/profile'),
  updateProfile: (data) => apiClient.put('/profile', data),
  deleteAccount: (confirmationText) =>
    apiClient.delete('/profile/account', { data: { confirmationText } }),
};

export const faceApi = {
  getStatus: () => apiClient.get('/face/status'),
  requestChallenge: () => apiClient.post('/face/challenge'),
  enroll: (data) => apiClient.post('/face/enroll', data, { timeout: 20000 }),
  verify: (data) => apiClient.post('/face/verify', data, { timeout: 20000 }),
  consumeToken: (verificationToken) => apiClient.post('/face/token/consume', { verificationToken }),
};

// Multiple Agricultural Fields Endpoints
export const fieldApi = {
  listFields: () => apiClient.get('/fields'),
  createField: (data) => apiClient.post('/fields', data),
  getField: (id) => apiClient.get(`/fields/${id}`),
  updateField: (id, data) => apiClient.put(`/fields/${id}`, data),
  deleteField: (id) => apiClient.delete(`/fields/${id}`),
  activateField: (id) => apiClient.post(`/fields/${id}/activate`),
};

// Farmer Help & Support Endpoints
export const supportApi = {
  getCategories: () => apiClient.get('/support/categories'),
  submitTicket: (formData) =>
    apiClient.post('/support/tickets', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 25000,
    }),
};

// Farm & Land Boundary Measurement Endpoints
export const farmApi = {
  getMyFarm: () => apiClient.get('/farms/me'),
  upsertFarmProfile: (data) => apiClient.put('/farms/me', data),
  createPlot: (data) => apiClient.post('/farms/plots', data),
  updatePlot: (plotId, data) => apiClient.put(`/farms/plots/${plotId}`, data),
  deletePlot: (plotId) => apiClient.delete(`/farms/plots/${plotId}`),
};

// Seller Profile Endpoints
export const sellerApi = {
  listSellers: (params) => apiClient.get('/marketplace/sellers', { params }),
  getProfile: () => apiClient.get('/marketplace/sellers/profile'),
  updateProfile: (data) => apiClient.put('/marketplace/sellers/profile', data),
  uploadDocument: (data) => apiClient.post('/marketplace/sellers/documents', data),
  getSellerById: (id) => apiClient.get(`/marketplace/sellers/${id}`),
};

// Marketplace Products Endpoints
export const productApi = {
  getCategories: () => apiClient.get('/marketplace/products/categories'),
  listProducts: (params) => apiClient.get('/marketplace/products', { params }),
  getProduct: (id, params) => apiClient.get(`/marketplace/products/${id}`, { params }),
  createProduct: (data) => apiClient.post('/marketplace/products', data),
  updateProduct: (id, data) => apiClient.put(`/marketplace/products/${id}`, data),
  deleteProduct: (id) => apiClient.delete(`/marketplace/products/${id}`),
};

// Shopping Cart Endpoints
export const cartApi = {
  getCart: () => apiClient.get('/marketplace/cart'),
  addToCart: (productId, quantity = 1) => apiClient.post('/marketplace/cart/add', { productId, quantity }),
  updateCart: (productId, quantity) => apiClient.put('/marketplace/cart/update', { productId, quantity }),
  removeFromCart: (productId) => apiClient.delete(`/marketplace/cart/remove/${productId}`),
  clearCart: () => apiClient.delete('/marketplace/cart/clear'),
};

// Orders Endpoints
export const orderApi = {
  createOrder: (orderData) => apiClient.post('/marketplace/orders/create', orderData),
  getBuyerOrders: () => apiClient.get('/marketplace/orders/buyer'),
  getSellerOrders: () => apiClient.get('/marketplace/orders/seller'),
  getOrder: (id) => apiClient.get(`/marketplace/orders/${id}`),
  updateStatus: (id, statusData) => apiClient.put(`/marketplace/orders/${id}/status`, statusData),
};

// Payments & Razorpay Integration
export const paymentApi = {
  getConfig: () => apiClient.get('/marketplace/payments/config'),
  createRazorpayOrder: (data) => apiClient.post('/marketplace/payments/create-razorpay-order', data),
  verifyRazorpaySignature: (data) => apiClient.post('/marketplace/payments/verify-razorpay-signature', data),
  confirmCod: (data) => apiClient.post('/marketplace/payments/cod-confirm', data),
};

// Reviews Endpoints
export const reviewApi = {
  getProductReviews: (productId) => apiClient.get(`/marketplace/reviews/product/${productId}`),
  addReview: (reviewData) => apiClient.post('/marketplace/reviews', reviewData),
};

// Nearby Agricultural Shops Endpoints
export const shopApi = {
  listShops: (params) => apiClient.get('/marketplace/shops', { params }),
  suggestShop: (shopData) => apiClient.post('/marketplace/shops/suggest', shopData),
  verifyShop: (id, verified) => apiClient.post(`/marketplace/shops/verify/${id}`, { verified }),
};

// Crop Buyers & Farmer Selling Profit Endpoints
export const buyerApi = {
  discoverBuyers: (params) => apiClient.get('/marketplace/buyers/discover', { params }),
  getAllBuyers: (params) => apiClient.get('/marketplace/buyers/all', { params }),
  submitEnquiry: (data) => apiClient.post('/marketplace/buyers/enquiry', data),
  getEnquiries: (params) => apiClient.get('/marketplace/buyers/enquiries', { params }),
  updateEnquiryStatus: (id, data) => apiClient.patch(`/marketplace/buyers/enquiry/${id}/status`, data),
};

// Saved Delivery Addresses
export const addressApi = {
  getAddresses: () => apiClient.get('/marketplace/addresses'),
  addAddress: (addressData) => apiClient.post('/marketplace/addresses', addressData),
  deleteAddress: (id) => apiClient.delete(`/marketplace/addresses/${id}`),
};

// Admin Moderation & Operations
export const adminApi = {
  getStats: () => apiClient.get('/marketplace/admin/stats'),
  getPendingSellers: () => apiClient.get('/marketplace/admin/pending-sellers'),
  verifySeller: (id, data) => apiClient.post(`/marketplace/admin/verify-seller/${id}`, data),
  getPendingShops: () => apiClient.get('/marketplace/admin/pending-shops'),
  verifyShop: (id, data) => apiClient.post(`/marketplace/admin/verify-shop/${id}`, data),
  getAllOrders: () => apiClient.get('/marketplace/admin/orders'),
};

export default apiClient;

