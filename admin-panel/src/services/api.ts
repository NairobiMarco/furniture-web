/**
 * Shared Node.js + TypeScript Backend API Client for the Admin Panel.
 *
 * When VITE_API_BASE_URL is configured, requests are dispatched directly to the
 * shared backend using Bearer JWT authentication. When unset, callers fall back
 * cleanly to the local browser preview store without embedding any server secrets.
 */

const RAW_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || '';
const TOKEN_KEY = import.meta.env.VITE_ADMIN_TOKEN_STORAGE_KEY || 'aaranya_admin_token';

export const ADMIN_API_CONFIG = {
  baseUrl: RAW_BASE,
  isLiveConnected: Boolean(RAW_BASE && !RAW_BASE.includes('yourdomain.com')),
  razorpayKeyConfigured: Boolean(import.meta.env.VITE_RAZORPAY_KEY_ID),
  cdnUrl: import.meta.env.VITE_MEDIA_CDN_URL || '',
  storefrontUrl: import.meta.env.VITE_STOREFRONT_URL || 'http://localhost:3000',
};

export function getAdminToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export class AdminApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

export async function adminRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!ADMIN_API_CONFIG.isLiveConnected) {
    throw new AdminApiError('No live backend configured via VITE_API_BASE_URL.', 503);
  }

  const token = getAdminToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(init.headers || {}),
  };

  const response = await fetch(`${ADMIN_API_CONFIG.baseUrl}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new AdminApiError(payload?.message || 'Admin API request failed.', response.status);
  }
  return payload as T;
}

export const SHARED_BACKEND_ENDPOINTS = {
  auth: '/admin/auth/login',
  dashboard: '/admin/analytics/summary',
  customers: '/admin/customers',
  products: '/admin/products',
  media360: '/admin/products/:id/media-360',
  models3d: '/admin/products/:id/model-3d',
  orders: '/admin/orders',
  payments: '/admin/payments/razorpay',
  refunds: '/admin/refunds',
  shipments: '/admin/shipments',
  inventory: '/admin/inventory',
  coupons: '/admin/coupons',
  reviews: '/admin/reviews',
  cmsBanners: '/admin/cms/banners',
  cmsPages: '/admin/cms/pages',
  reports: '/admin/reports/export',
  roles: '/admin/roles',
  members: '/admin/members',
  notifications: '/admin/notifications',
  settings: '/admin/settings',
} as const;
