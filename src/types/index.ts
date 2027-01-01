export type FurnitureDomain = 'home' | 'office';

export type FurnitureModelType =
  | 'sofa'
  | 'lounge_chair'
  | 'dining_table'
  | 'platform_bed'
  | 'coffee_table'
  | 'credenza'
  | 'wardrobe'
  | 'office_desk'
  | 'executive_chair'
  | 'conference_table'
  | 'reception_desk'
  | 'bookshelf'
  | 'accent_lamp';

export type RoomSlug = 'living-room' | 'bedroom' | 'dining-room' | 'storage' | 'decor' | 'office';
export type WorkspaceSlug =
  | 'executive-office'
  | 'workstations'
  | 'conference-room'
  | 'office-seating'
  | 'office-storage';

export type ViewingMode = 'images' | '360' | '3d';

export interface ProductMedia360 {
  frames: string[];
  totalFrames: number;
  initialFrame?: number;
  dragSensitivity?: number;
}

export interface ProductMedia3D {
  url?: string;
  format: 'glb' | 'gltf' | 'procedural';
  autoRotate?: boolean;
  initialCameraPosition?: [number, number, number];
  enablePan?: boolean;
  scale?: number;
  viewerBackground?: 'ivory' | 'sand' | 'charcoal';
}

export interface ProductMedia {
  gallery: ProductImage[];
  sequence360?: ProductMedia360;
  model3D?: ProductMedia3D;
  availableModes: ViewingMode[];
}

export interface ProductColorOption {
  id: string;
  name: string;
  hex: string;
  upholsteryHex?: string;
  woodHex?: string;
  priceDelta?: number;
}

export interface ProductMaterialOption {
  id: string;
  name: string;
  finish: string;
  type: 'boucle' | 'linen' | 'leather' | 'walnut' | 'teak' | 'oak' | 'travertine';
  priceDelta: number;
}

export interface ProductSizeOption {
  id: string;
  label: string;
  dimensions: string;
  priceDelta: number;
}

export interface ProductDimensions {
  widthCm: number;
  depthCm: number;
  heightCm: number;
  seatHeightCm?: number;
  weightKg: number;
}

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface ProductImage {
  url: string;
  label: 'Front View' | 'Side View' | 'Back View' | 'Detail Close-Up' | 'Lifestyle View';
  objectPosition?: string;
  filter?: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  domain: FurnitureDomain;
  shortDescription: string;
  description: string;
  categorySlug: string;
  categoryName: string;
  collection: string;
  room: RoomSlug;
  workspace?: WorkspaceSlug;
  price: number;
  originalPrice: number;
  taxPercent: number;
  rating: number;
  reviewCount: number;
  stockCount: number;
  inStock: boolean;
  leadTimeWeeks: string;
  badge?: 'New' | 'Bestseller' | 'Sale';
  modelType: FurnitureModelType;
  has3DModel: boolean;
  images: ProductImage[];
  media?: ProductMedia;
  colors: ProductColorOption[];
  materials: ProductMaterialOption[];
  sizes: ProductSizeOption[];
  dimensions: ProductDimensions;
  specifications: Record<string, string>;
  craftsmanship?: string;
  warranty?: string;
  careInstructions: string[];
  reviews: ProductReview[];
  frequentlyBoughtWith: string[];
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestseller?: boolean;
  popularityScore: number;
  createdAt: string;
}

export interface Category {
  slug: string;
  name: string;
  domain: FurnitureDomain;
  groupLabel: string;
  description: string;
  heroImage: string;
  objectPosition?: string;
  itemCount: number;
  room?: RoomSlug;
  workspace?: WorkspaceSlug;
}

export interface Collection {
  slug: string;
  name: string;
  domain: FurnitureDomain | 'both';
  tagline: string;
  description: string;
  image: string;
  itemCount: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  createdAt: string;
}

export interface Address {
  id: string;
  fullName: string;
  mobile: string;
  pinCode: string;
  houseNumber: string;
  street: string;
  area: string;
  city: string;
  state: string;
  landmark?: string;
  addressType: 'Home' | 'Studio / Office' | 'Other';
  isDefault?: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  categoryName: string;
  selectedColor: ProductColorOption;
  selectedMaterial: ProductMaterialOption;
  selectedSize: ProductSizeOption;
  unitPrice: number;
  originalUnitPrice: number;
  quantity: number;
  taxPercent: number;
  leadTimeWeeks: string;
}

export interface Coupon {
  code: string;
  description: string;
  discountType: 'percent' | 'flat';
  value: number;
  minOrderValue: number;
  maxDiscount?: number;
}

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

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

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
  completed: boolean;
}

export interface PaymentDetails {
  method: 'UPI' | 'Credit Card' | 'Debit Card' | 'Net Banking' | 'Razorpay';
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignatureVerified: boolean;
  status: PaymentStatus;
  paidAt?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
  shippingAddress: Address;
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  shippingCharge: number;
  taxAmount: number;
  grandTotal: number;
  payment: PaymentDetails;
  status: OrderStatus;
  timeline: OrderTimelineEvent[];
  estimatedDelivery: string;
  trackingNumber: string;
  createdAt: string;
}

export interface SupportRequest {
  id: string;
  subject: string;
  orderNumber?: string;
  message: string;
  status: 'Open' | 'In Review' | 'Resolved';
  createdAt: string;
}

export interface ReturnRequest {
  id: string;
  orderNumber: string;
  reason: string;
  status: 'Submitted' | 'Inspection Scheduled' | 'Approved' | 'Refund Initiated';
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type?: 'default' | 'success' | 'error';
}
