import {
  Address,
  CartItem,
  Category,
  Customer,
  Order,
  Product,
  ReturnRequest,
  SupportRequest,
} from '@/src/types';
import { CATEGORIES, COLLECTIONS, PRODUCTS } from '@/src/data/catalog';
import { Collection, FurnitureDomain, ProductMedia } from '@/src/types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '';
const HAS_REMOTE_API = Boolean(API_BASE_URL && !API_BASE_URL.includes('yourbrand.com') && !API_BASE_URL.includes('yourfurniture.com'));

const AUTH_TOKEN_KEY = 'aaranya_auth_token';

function getAuthToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
    else localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(payload?.message || 'Unable to reach server. Please try again.', response.status);
  }
  return payload as T;
}

/**
 * REST API contract aligned with the common Node.js + TypeScript + MongoDB backend.
 * When `VITE_API_BASE_URL` is configured to a live server, requests go directly to it.
 * Otherwise, storefront catalog reads and interactive flows resolve against the typed
 * client preview contract without embedding any secrets or fake backend server.
 */
export const api = {
  baseUrl: API_BASE_URL,
  isConfigured: HAS_REMOTE_API,

  // Catalog Endpoints
  async getProducts(params?: { domain?: FurnitureDomain; category?: string }): Promise<Product[]> {
    if (HAS_REMOTE_API) {
      try {
        const query = new URLSearchParams();
        if (params?.domain) query.set('domain', params.domain);
        if (params?.category) query.set('category', params.category);
        return await apiRequest<Product[]>(`/products${query.toString() ? `?${query}` : ''}`);
      } catch {
        // fallback cleanly to design preview data
      }
    }
    return PRODUCTS.filter((p) => {
      if (params?.domain && p.domain !== params.domain) return false;
      if (params?.category && p.categorySlug !== params.category) return false;
      return true;
    });
  },

  async getProductBySlug(slug: string): Promise<Product | undefined> {
    if (HAS_REMOTE_API) {
      try {
        return await apiRequest<Product>(`/products/${encodeURIComponent(slug)}`);
      } catch {
        return PRODUCTS.find((p) => p.slug === slug);
      }
    }
    return PRODUCTS.find((p) => p.slug === slug);
  },

  async getProductMedia(slug: string): Promise<ProductMedia | undefined> {
    if (HAS_REMOTE_API) {
      try {
        return await apiRequest<ProductMedia>(`/products/${encodeURIComponent(slug)}/media`);
      } catch {
        return PRODUCTS.find((p) => p.slug === slug)?.media;
      }
    }
    return PRODUCTS.find((p) => p.slug === slug)?.media;
  },

  async getCategories(domain?: FurnitureDomain): Promise<Category[]> {
    if (HAS_REMOTE_API) {
      try {
        return await apiRequest<Category[]>(`/categories${domain ? `?domain=${domain}` : ''}`);
      } catch {
        // fallback
      }
    }
    return domain ? CATEGORIES.filter((c) => c.domain === domain) : CATEGORIES;
  },

  async getCollections(): Promise<Collection[]> {
    if (HAS_REMOTE_API) {
      try {
        return await apiRequest<Collection[]>('/collections');
      } catch {
        return COLLECTIONS;
      }
    }
    return COLLECTIONS;
  },

  // Meta WhatsApp Cloud API Mobile OTP Authentication
  // Note: OTP generation, expiry, rate limiting & WhatsApp Cloud API dispatch run strictly server-side.
  async sendWhatsAppOtp(mobile: string): Promise<{ requestId: string; expiresInSeconds: number; message: string }> {
    if (HAS_REMOTE_API) {
      return apiRequest('/auth/whatsapp-otp/send', {
        method: 'POST',
        body: JSON.stringify({ mobile: `+91${mobile}` }),
      });
    }
    return {
      requestId: `otp_${Date.now()}`,
      expiresInSeconds: 300,
      message: 'Backend endpoint POST /auth/whatsapp-otp/send prepared for live Meta WhatsApp Cloud API.',
    };
  },

  async verifyWhatsAppOtp(
    mobile: string,
    otp: string,
    requestId: string
  ): Promise<{ token: string; customer: Customer; isNewCustomer: boolean }> {
    if (HAS_REMOTE_API) {
      const result = await apiRequest<{ token: string; customer: Customer; isNewCustomer: boolean }>(
        '/auth/whatsapp-otp/verify',
        {
          method: 'POST',
          body: JSON.stringify({ mobile: `+91${mobile}`, otp, requestId }),
        }
      );
      setAuthToken(result.token);
      return result;
    }

    if (!/^\d{6}$/.test(otp)) {
      throw new ApiError('Please enter a valid 6-digit verification code.', 400);
    }

    const token = `session_${mobile}_${Date.now()}`;
    setAuthToken(token);
    return {
      token,
      isNewCustomer: true,
      customer: {
        id: `cust_${mobile}`,
        name: 'Aaranya Patron',
        phone: `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}`,
        createdAt: new Date().toISOString(),
      },
    };
  },

  // Razorpay Order Creation & Server-Side Signature Verification
  // Orders must NEVER be marked PAID solely from frontend callbacks.
  async createRazorpayOrder(payload: {
    items: CartItem[];
    shippingAddress: Address;
    customerName: string;
    customerPhone: string;
    couponCode?: string;
    totals: {
      subtotal: number;
      discountAmount: number;
      shippingCharge: number;
      taxAmount: number;
      grandTotal: number;
    };
  }): Promise<{ orderId: string; orderNumber: string; razorpayOrderId: string; amountPaise: number; currency: 'INR' }> {
    if (HAS_REMOTE_API) {
      return apiRequest('/payments/razorpay/create-order', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    const orderNumber = `AA-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
    return {
      orderId: `ord_${Date.now()}`,
      orderNumber,
      razorpayOrderId: `order_RZP${Math.floor(100000000 + Math.random() * 899999999)}`,
      amountPaise: Math.round(payload.totals.grandTotal * 100),
      currency: 'INR',
    };
  },

  async verifyRazorpayPayment(payload: {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }): Promise<{ verified: boolean; status: 'PAID' | 'PENDING' | 'FAILED'; message: string }> {
    if (HAS_REMOTE_API) {
      return apiRequest('/payments/razorpay/verify', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    return {
      verified: false,
      status: 'PENDING',
      message: 'Awaiting cryptographic signature verification from Node.js backend webhook.',
    };
  },

  // Orders & Account
  async submitContactInquiry(data: { name: string; email: string; phone: string; topic: string; message: string }) {
    if (HAS_REMOTE_API) {
      return apiRequest('/contact', { method: 'POST', body: JSON.stringify(data) });
    }
    return { success: true, referenceId: `INQ-${Math.floor(10000 + Math.random() * 89999)}` };
  },

  async subscribeNewsletter(email: string) {
    if (HAS_REMOTE_API) {
      return apiRequest('/newsletter/subscribe', { method: 'POST', body: JSON.stringify({ email }) });
    }
    return { success: true };
  },

  async createReturnRequest(req: Omit<ReturnRequest, 'id' | 'status' | 'createdAt'>): Promise<ReturnRequest> {
    if (HAS_REMOTE_API) {
      return apiRequest<ReturnRequest>('/returns', { method: 'POST', body: JSON.stringify(req) });
    }
    return {
      ...req,
      id: `RET-${Math.floor(1000 + Math.random() * 8999)}`,
      status: 'Submitted',
      createdAt: new Date().toISOString(),
    };
  },

  async createSupportRequest(req: Omit<SupportRequest, 'id' | 'status' | 'createdAt'>): Promise<SupportRequest> {
    if (HAS_REMOTE_API) {
      return apiRequest<SupportRequest>('/support', { method: 'POST', body: JSON.stringify(req) });
    }
    return {
      ...req,
      id: `SUP-${Math.floor(1000 + Math.random() * 8999)}`,
      status: 'Open',
      createdAt: new Date().toISOString(),
    };
  },

  async cancelOrder(order: Order, reason: string) {
    if (HAS_REMOTE_API) {
      return apiRequest(`/orders/${encodeURIComponent(order.id)}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
    }
    return { success: true };
  },
};
