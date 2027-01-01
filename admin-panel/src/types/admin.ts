export type FurnitureDomain = 'home' | 'office';

export type OrderStatus =
  | 'Order Placed'
  | 'Payment Confirmed'
  | 'Processing'
  | 'Ready for Dispatch'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Return Requested';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';

export type RefundStatus = 'Requested' | 'Under Inspection' | 'Approved' | 'Processed' | 'Rejected';

export type ShipmentStatus = 'Awaiting Pickup' | 'In Transit' | 'Out for Delivery' | 'Delivered' | 'Delayed';

export type MediaFormat3D = 'glb' | 'gltf' | 'procedural';

export type AdminRoleKey =
  | 'super_admin'
  | 'catalog_manager'
  | 'order_operations'
  | 'finance_controller'
  | 'cms_editor'
  | 'support_lead';

export type PermissionModule =
  | 'dashboard'
  | 'customers'
  | 'products'
  | 'media_360'
  | 'models_3d'
  | 'orders'
  | 'payments'
  | 'refunds'
  | 'shipping'
  | 'inventory'
  | 'coupons'
  | 'reviews'
  | 'cms'
  | 'reports'
  | 'roles'
  | 'notifications'
  | 'settings';

export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'approve';

export interface ProductGalleryImage {
  id: string;
  url: string;
  label: 'Front View' | 'Side View' | 'Back View' | 'Detail Close-Up' | 'Lifestyle View';
  sortOrder: number;
  isPrimary?: boolean;
}

export interface ProductSequence360 {
  enabled: boolean;
  frameCount: number;
  dragSensitivity: number;
  framePrefix: string;
  frames: string[];
  updatedAt: string;
}

export interface ProductModel3D {
  enabled: boolean;
  format: MediaFormat3D;
  fileName: string;
  url: string;
  fileSizeBytes: number;
  dracoCompressed: boolean;
  polygonCount: number;
  autoRotate: boolean;
  enablePan: boolean;
  scale: number;
  viewerBackground: 'ivory' | 'sand' | 'charcoal';
  modelType: string;
  updatedAt: string;
}

export interface AdminProduct {
  id: string;
  sku: string;
  slug: string;
  name: string;
  domain: FurnitureDomain;
  categorySlug: string;
  categoryName: string;
  collection: string;
  price: number;
  originalPrice: number;
  taxPercent: number;
  stockCount: number;
  reorderLevel: number;
  reservedCount: number;
  warehouseLocation: string;
  leadTimeWeeks: string;
  status: 'Active' | 'Draft' | 'Archived';
  badge?: 'New' | 'Bestseller' | 'Sale';
  rating: number;
  reviewCount: number;
  shortDescription: string;
  materials: string[];
  dimensionsLabel: string;
  weightKg: number;
  gallery: ProductGalleryImage[];
  sequence360: ProductSequence360;
  model3D: ProductModel3D;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  segment: 'Residential' | 'Architect / Trade' | 'Corporate';
  totalOrders: number;
  lifetimeValue: number;
  lastOrderAt: string;
  status: 'Active' | 'Blocked';
  gstNumber?: string;
  joinedAt: string;
}

export interface OrderItemLine {
  productId: string;
  sku: string;
  name: string;
  domain: FurnitureDomain;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
  image: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  city: string;
  state: string;
  pinCode: string;
  shippingAddress: string;
  items: OrderItemLine[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  shippingCharge: number;
  taxAmount: number;
  grandTotal: number;
  paymentStatus: PaymentStatus;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  status: OrderStatus;
  trackingNumber: string;
  carrier: string;
  estimatedDelivery: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface AdminPayment {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  method: 'UPI' | 'Credit Card' | 'Debit Card' | 'Net Banking';
  amount: number;
  fee: number;
  taxOnFee: number;
  netSettlement: number;
  currency: 'INR';
  status: PaymentStatus;
  signatureVerified: boolean;
  webhookSynced: boolean;
  capturedAt?: string;
  createdAt: string;
}

export interface AdminRefund {
  id: string;
  refundNumber: string;
  orderId: string;
  orderNumber: string;
  paymentId: string;
  razorpayRefundId?: string;
  customerName: string;
  amount: number;
  reason: string;
  status: RefundStatus;
  initiatedBy: string;
  requestedAt: string;
  processedAt?: string;
}

export interface AdminShipment {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  destination: string;
  pinCode: string;
  carrier: string;
  trackingNumber: string;
  whiteGloveTeam?: string;
  status: ShipmentStatus;
  estimatedDelivery: string;
  dispatchedAt?: string;
  deliveredAt?: string;
  weightKg: number;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  type: 'Restock' | 'Order Reserved' | 'Order Fulfilled' | 'Manual Adjustment' | 'Return Restock';
  delta: number;
  resultingStock: number;
  reference: string;
  actor: string;
  createdAt: string;
}

export interface AdminCoupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percent' | 'flat';
  value: number;
  minOrderValue: number;
  maxDiscount?: number;
  applicableDomain: 'all' | FurnitureDomain;
  usageCount: number;
  usageLimit: number;
  status: 'Active' | 'Scheduled' | 'Expired' | 'Disabled';
  startsAt: string;
  expiresAt: string;
}

export interface AdminReview {
  id: string;
  productId: string;
  productName: string;
  domain: FurnitureDomain;
  author: string;
  location: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  status: 'Approved' | 'Pending' | 'Flagged' | 'Hidden';
  reply?: string;
  createdAt: string;
}

export interface CmsBanner {
  id: string;
  placement: 'Home Hero' | 'Office Hero' | 'Editorial Split' | 'Announcement Bar';
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaPath: string;
  imageUrl: string;
  status: 'Published' | 'Draft';
  updatedAt: string;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  section: 'Editorial' | 'Policy' | 'Support';
  seoTitle: string;
  seoDescription: string;
  contentSummary: string;
  status: 'Published' | 'Draft';
  updatedAt: string;
}

export interface AdminRole {
  id: string;
  key: AdminRoleKey;
  name: string;
  description: string;
  memberCount: number;
  permissions: Record<PermissionModule, PermissionAction[]>;
}

export interface AdminMember {
  id: string;
  name: string;
  email: string;
  roleKey: AdminRoleKey;
  department: string;
  status: 'Active' | 'Invited' | 'Suspended';
  lastActiveAt: string;
}

export interface AdminNotification {
  id: string;
  category: 'Order' | 'Payment' | 'Inventory' | 'Review' | 'Refund' | 'System';
  title: string;
  message: string;
  actionPath?: string;
  read: boolean;
  createdAt: string;
}

export interface AdminSettings {
  brandName: string;
  supportEmail: string;
  supportPhone: string;
  whatsappSupportNumber: string;
  registeredAddress: string;
  gstin: string;
  currency: 'INR';
  defaultTaxPercent: number;
  freeShippingThreshold: number;
  whiteGloveEnabled: boolean;
  razorpayWebhookConfigured: boolean;
  orderPrefix: string;
  autoApproveVerifiedReviews: boolean;
  lowStockThresholdDefault: number;
  cdnBaseUrl: string;
  storefrontUrl: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: 'default' | 'success' | 'error';
}
