import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Address,
  CartItem,
  Coupon,
  Customer,
  Order,
  Product,
  ProductColorOption,
  ProductMaterialOption,
  ProductSizeOption,
  ReturnRequest,
  SupportRequest,
  ToastMessage,
} from '@/src/types';
import { COUPONS, PRODUCTS } from '@/src/data/catalog';
import { setAuthToken } from '@/src/services/api';

interface StoreState {
  cart: CartItem[];
  savedForLater: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  searchHistory: string[];
  customer: Customer | null;
  addresses: Address[];
  orders: Order[];
  returnRequests: ReturnRequest[];
  supportRequests: SupportRequest[];
  appliedCoupon: Coupon | null;
  cartDrawerOpen: boolean;
  quickViewProduct: Product | null;
  searchOverlayOpen: boolean;
  toasts: ToastMessage[];
}

interface StoreContextValue extends StoreState {
  cartCount: number;
  cartSubtotal: number;
  cartDiscount: number;
  cartShipping: number;
  cartTax: number;
  cartGrandTotal: number;
  addToCart: (
    product: Product,
    options?: {
      color?: ProductColorOption;
      material?: ProductMaterialOption;
      size?: ProductSizeOption;
      quantity?: number;
      openDrawer?: boolean;
    }
  ) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  saveItemForLater: (itemId: string) => void;
  moveSavedToCart: (itemId: string) => void;
  removeSavedItem: (itemId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  recordRecentlyViewed: (productId: string) => void;
  addSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
  setCartDrawerOpen: (open: boolean) => void;
  setQuickViewProduct: (product: Product | null) => void;
  setSearchOverlayOpen: (open: boolean) => void;
  loginCustomer: (customer: Customer, token?: string) => void;
  updateCustomerProfile: (updates: Partial<Pick<Customer, 'name' | 'email'>>) => void;
  logoutCustomer: () => void;
  addAddress: (address: Omit<Address, 'id'>) => Address;
  updateAddress: (id: string, updates: Partial<Address>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  createOrderRecord: (order: Order) => void;
  cancelOrderRecord: (orderId: string) => void;
  addReturnRequest: (req: ReturnRequest) => void;
  addSupportRequest: (req: SupportRequest) => void;
  showToast: (title: string, description?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const STORAGE_KEY = 'aaranya_atelier_store_v1';

type PersistedStoreState = Pick<
  StoreState,
  'cart' | 'savedForLater' | 'wishlist' | 'recentlyViewed' | 'searchHistory' | 'customer' | 'addresses' | 'orders' | 'returnRequests' | 'supportRequests'
>;

const defaultState: PersistedStoreState = {
  cart: [],
  savedForLater: [],
  wishlist: ['prod-deccan-sofa', 'prod-malabar-lounge-chair'],
  recentlyViewed: ['prod-deccan-sofa', 'prod-kaveri-dining-table', 'prod-malabar-lounge-chair'],
  searchHistory: ['Curved Bouclé Sofa', 'Teak Dining Table', 'Travertine'],
  customer: null,
  addresses: [],
  orders: [],
  returnRequests: [],
  supportRequests: [],
};

function loadInitialState(): PersistedStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<PersistedStoreState>;
    return {
      ...defaultState,
      ...parsed,
    };
  } catch {
    return defaultState;
  }
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedStoreState>(loadInitialState);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [searchOverlayOpen, setSearchOverlayOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // ignore storage quota errors
    }
  }, [persisted]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, description?: string, type: ToastMessage['type'] = 'default') => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, type }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const addToCart = useCallback(
    (
      product: Product,
      options?: {
        color?: ProductColorOption;
        material?: ProductMaterialOption;
        size?: ProductSizeOption;
        quantity?: number;
        openDrawer?: boolean;
      }
    ) => {
      const selectedColor = options?.color || product.colors[0];
      const selectedMaterial = options?.material || product.materials[0];
      const selectedSize = options?.size || product.sizes[0];
      const quantity = Math.max(1, options?.quantity || 1);
      const unitPrice =
        product.price +
        (selectedColor?.priceDelta || 0) +
        (selectedMaterial?.priceDelta || 0) +
        (selectedSize?.priceDelta || 0);
      const originalUnitPrice =
        product.originalPrice +
        (selectedColor?.priceDelta || 0) +
        (selectedMaterial?.priceDelta || 0) +
        (selectedSize?.priceDelta || 0);

      const itemKey = `${product.id}__${selectedColor.id}__${selectedMaterial.id}__${selectedSize.id}`;

      setPersisted((prev) => {
        const existingIndex = prev.cart.findIndex((i) => i.id === itemKey);
        const nextCart = [...prev.cart];
        if (existingIndex >= 0) {
          nextCart[existingIndex] = {
            ...nextCart[existingIndex],
            quantity: Math.min(10, nextCart[existingIndex].quantity + quantity),
          };
        } else {
          nextCart.unshift({
            id: itemKey,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: product.images[0]?.url || '',
            categoryName: product.categoryName,
            selectedColor,
            selectedMaterial,
            selectedSize,
            unitPrice,
            originalUnitPrice,
            quantity,
            taxPercent: product.taxPercent,
            leadTimeWeeks: product.leadTimeWeeks,
          });
        }
        return { ...prev, cart: nextCart };
      });

      if (options?.openDrawer !== false) {
        setCartDrawerOpen(true);
      }
      showToast('Added to Bag', `${product.name} · ${selectedColor.name}`, 'success');
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((itemId: string, quantity: number) => {
    setPersisted((prev) => {
      if (quantity <= 0) {
        return { ...prev, cart: prev.cart.filter((i) => i.id !== itemId) };
      }
      return {
        ...prev,
        cart: prev.cart.map((i) => (i.id === itemId ? { ...i, quantity: Math.min(10, quantity) } : i)),
      };
    });
  }, []);

  const removeFromCart = useCallback(
    (itemId: string) => {
      setPersisted((prev) => ({ ...prev, cart: prev.cart.filter((i) => i.id !== itemId) }));
      showToast('Item removed from bag');
    },
    [showToast]
  );

  const saveItemForLater = useCallback(
    (itemId: string) => {
      setPersisted((prev) => {
        const target = prev.cart.find((i) => i.id === itemId);
        if (!target) return prev;
        return {
          ...prev,
          cart: prev.cart.filter((i) => i.id !== itemId),
          savedForLater: [target, ...prev.savedForLater.filter((s) => s.id !== itemId)],
        };
      });
      showToast('Saved for later');
    },
    [showToast]
  );

  const moveSavedToCart = useCallback(
    (itemId: string) => {
      setPersisted((prev) => {
        const target = prev.savedForLater.find((i) => i.id === itemId);
        if (!target) return prev;
        return {
          ...prev,
          savedForLater: prev.savedForLater.filter((s) => s.id !== itemId),
          cart: [target, ...prev.cart.filter((c) => c.id !== itemId)],
        };
      });
      showToast('Moved back to bag', undefined, 'success');
    },
    [showToast]
  );

  const removeSavedItem = useCallback((itemId: string) => {
    setPersisted((prev) => ({
      ...prev,
      savedForLater: prev.savedForLater.filter((s) => s.id !== itemId),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setPersisted((prev) => ({ ...prev, cart: [] }));
    setAppliedCoupon(null);
  }, []);

  const cartCount = useMemo(
    () => persisted.cart.reduce((sum, item) => sum + item.quantity, 0),
    [persisted.cart]
  );

  const cartSubtotal = useMemo(
    () => persisted.cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [persisted.cart]
  );

  const cartDiscount = useMemo(() => {
    if (!appliedCoupon || cartSubtotal < appliedCoupon.minOrderValue) return 0;
    if (appliedCoupon.discountType === 'flat') return appliedCoupon.value;
    const raw = (cartSubtotal * appliedCoupon.value) / 100;
    return appliedCoupon.maxDiscount ? Math.min(raw, appliedCoupon.maxDiscount) : raw;
  }, [appliedCoupon, cartSubtotal]);

  const cartShipping = useMemo(() => {
    if (persisted.cart.length === 0) return 0;
    return cartSubtotal - cartDiscount >= 75000 ? 0 : 1800;
  }, [persisted.cart.length, cartSubtotal, cartDiscount]);

  const cartTax = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    const taxableRatio = (cartSubtotal - cartDiscount) / cartSubtotal;
    return persisted.cart.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity * taxableRatio * (item.taxPercent / 100),
      0
    );
  }, [persisted.cart, cartSubtotal, cartDiscount]);

  const cartGrandTotal = useMemo(
    () => Math.max(0, cartSubtotal - cartDiscount + cartShipping + cartTax),
    [cartSubtotal, cartDiscount, cartShipping, cartTax]
  );

  const applyCoupon = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      const found = COUPONS.find((c) => c.code === normalized);
      if (!found) {
        return { ok: false, message: 'Code not recognized. Try AARANYA10 or FIRST5000.' };
      }
      if (cartSubtotal < found.minOrderValue) {
        return {
          ok: false,
          message: `Minimum order value of ₹${found.minOrderValue.toLocaleString('en-IN')} required.`,
        };
      }
      setAppliedCoupon(found);
      showToast('Coupon applied', `${found.code} privilege savings active.`, 'success');
      return { ok: true, message: `${found.code} applied successfully.` };
    },
    [cartSubtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    showToast('Coupon removed');
  }, [showToast]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      setPersisted((prev) => {
        const exists = prev.wishlist.includes(productId);
        const nextWishlist = exists
          ? prev.wishlist.filter((id) => id !== productId)
          : [productId, ...prev.wishlist];
        showToast(
          exists ? 'Removed from Wishlist' : 'Saved to Wishlist',
          product?.name,
          exists ? 'default' : 'success'
        );
        return { ...prev, wishlist: nextWishlist };
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => persisted.wishlist.includes(productId),
    [persisted.wishlist]
  );

  const recordRecentlyViewed = useCallback((productId: string) => {
    setPersisted((prev) => {
      const next = [productId, ...prev.recentlyViewed.filter((id) => id !== productId)].slice(0, 8);
      return { ...prev, recentlyViewed: next };
    });
  }, []);

  const addSearchHistory = useCallback((query: string) => {
    const clean = query.trim();
    if (!clean) return;
    setPersisted((prev) => ({
      ...prev,
      searchHistory: [clean, ...prev.searchHistory.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(0, 6),
    }));
  }, []);

  const clearSearchHistory = useCallback(() => {
    setPersisted((prev) => ({ ...prev, searchHistory: [] }));
  }, []);

  const loginCustomer = useCallback(
    (customer: Customer, token?: string) => {
      if (token) setAuthToken(token);
      setPersisted((prev) => ({ ...prev, customer }));
      showToast('Signed in securely', `Welcome, ${customer.name}`, 'success');
    },
    [showToast]
  );

  const updateCustomerProfile = useCallback(
    (updates: Partial<Pick<Customer, 'name' | 'email'>>) => {
      setPersisted((prev) => {
        if (!prev.customer) return prev;
        return { ...prev, customer: { ...prev.customer, ...updates } };
      });
      showToast('Profile updated', undefined, 'success');
    },
    [showToast]
  );

  const logoutCustomer = useCallback(() => {
    setAuthToken(null);
    setPersisted((prev) => ({ ...prev, customer: null }));
    showToast('Signed out');
  }, [showToast]);

  const addAddress = useCallback((address: Omit<Address, 'id'>) => {
    const created: Address = { ...address, id: `addr_${Date.now()}` };
    setPersisted((prev) => {
      const next = prev.addresses.map((a) => (created.isDefault ? { ...a, isDefault: false } : a));
      return { ...prev, addresses: [created, ...next] };
    });
    return created;
  }, []);

  const updateAddress = useCallback((id: string, updates: Partial<Address>) => {
    setPersisted((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    }));
  }, []);

  const deleteAddress = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      addresses: prev.addresses.filter((a) => a.id !== id),
    }));
  }, []);

  const setDefaultAddress = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
    }));
  }, []);

  const createOrderRecord = useCallback((order: Order) => {
    setPersisted((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
    }));
  }, []);

  const cancelOrderRecord = useCallback(
    (orderId: string) => {
      setPersisted((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'Cancelled',
                timeline: [
                  ...o.timeline,
                  {
                    status: 'Cancelled',
                    timestamp: new Date().toISOString(),
                    note: 'Cancellation requested within eligible window.',
                    completed: true,
                  },
                ],
              }
            : o
        ),
      }));
      showToast('Order cancelled', 'Eligible refund initiated within 48 hours.');
    },
    [showToast]
  );

  const addReturnRequest = useCallback(
    (req: ReturnRequest) => {
      setPersisted((prev) => ({ ...prev, returnRequests: [req, ...prev.returnRequests] }));
      showToast('Return request submitted', req.orderNumber, 'success');
    },
    [showToast]
  );

  const addSupportRequest = useCallback(
    (req: SupportRequest) => {
      setPersisted((prev) => ({ ...prev, supportRequests: [req, ...prev.supportRequests] }));
      showToast('Concierge ticket created', req.id, 'success');
    },
    [showToast]
  );

  const value: StoreContextValue = {
    ...persisted,
    appliedCoupon,
    cartDrawerOpen,
    quickViewProduct,
    searchOverlayOpen,
    toasts,
    cartCount,
    cartSubtotal,
    cartDiscount,
    cartShipping,
    cartTax,
    cartGrandTotal,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    saveItemForLater,
    moveSavedToCart,
    removeSavedItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    toggleWishlist,
    isWishlisted,
    recordRecentlyViewed,
    addSearchHistory,
    clearSearchHistory,
    setCartDrawerOpen,
    setQuickViewProduct,
    setSearchOverlayOpen,
    loginCustomer,
    updateCustomerProfile,
    logoutCustomer,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    createOrderRecord,
    cancelOrderRecord,
    addReturnRequest,
    addSupportRequest,
    showToast,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
