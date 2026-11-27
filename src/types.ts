export type ExistingCategoryId =
  | 'formal-shoes'
  | 'loafers'
  | 'casual-shoes'
  | 'chelsea-boots'
  | 'tassel-loafers'
  | 'leather-slippers'
  | 'leather-sandals'
  | 'other-footwear';

export type FutureCategoryId =
  | 'leather-sneakers'
  | 'driving-shoes'
  | 'chukka-boots'
  | 'comfort-slip-ons'
  | 'walking-shoes';

export type SourcingModel = 'Unity Leather Own-Brand' | 'Curated Supplier Line';

export type StockStatus = 'Sample — Confirm at Store' | 'Limited Sample Sizes' | 'Verify Availability';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: ExistingCategoryId;
  categoryLabel: string;
  sourcingModel: SourcingModel;
  priceBdt: number;
  originalPriceBdt?: number;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  isSampleListing: boolean;
  stockStatus: StockStatus;
  images: string[];
  colors: ProductColor[];
  sizes: number[];
  sizeStock: Record<number, number>;
  shortDescription: string;
  specifications: {
    label: string;
    value: string;
  }[];
}

export interface CategoryInfo {
  id: ExistingCategoryId;
  name: string;
  subtitle: string;
  image: string;
  featured: boolean;
  active: boolean;
}

export interface FutureCategoryProposal {
  id: FutureCategoryId;
  name: string;
  evaluationStage: 'Evaluating Demand' | 'Supplier Sourcing' | 'Concept Review';
  notes: string;
}

export type HomepageSectionId =
  | 'featured-categories'
  | 'latest-collections'
  | 'top-selling'
  | 'sandal'
  | 'loafer-tassel'
  | 'formal-shoes'
  | 'casual-shoes'
  | 'boots'
  | 'slippers-other'
  | 'promotional-offers'
  | 'brand-info'
  | 'outlet-info'
  | 'contact-payment';

export interface HomepageSectionConfig {
  id: HomepageSectionId;
  title: string;
  subtitle: string;
  enabled: boolean;
}

export interface PromotionalOffer {
  id: string;
  kicker: string;
  title: string;
  description: string;
  ctaLabel: string;
  targetCategory: ExistingCategoryId | 'new-arrivals' | 'all';
  active: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  categoryLabel: string;
  image: string;
  priceBdt: number;
  originalPriceBdt?: number;
  size: number;
  color: ProductColor;
  quantity: number;
}

export type OrderStatus = 'Pending Verification' | 'Confirmed' | 'Packed' | 'In Transit' | 'Delivered';

export type PaymentMethod = 'Cash on Delivery' | 'bKash' | 'Nagad' | 'Card / SSLCommerz';

export type DeliveryOption =
  | 'Barishal Showroom Pickup (Free)'
  | 'Barishal City Home Delivery'
  | 'Nationwide Bangladesh Courier';

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerId?: string;
  customerName: string;
  phone: string;
  email?: string;
  district: string;
  area: string;
  address: string;
  notes?: string;
  deliveryOption: DeliveryOption;
  deliveryFeeBdt: number;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  discountBdt: number;
  subtotalBdt: number;
  totalBdt: number;
  status: OrderStatus;
  items: CartItem[];
}

export interface Coupon {
  code: string;
  description: string;
  discountPercent: number;
  minOrderBdt: number;
  active: boolean;
}

export interface VerifiedReview {
  id: string;
  orderId: string;
  customerName: string;
  district: string;
  productName: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
  published: boolean;
}

export interface StoreSettings {
  announcementText: string;
  announcementEnabled: boolean;
  heroHeadline: string;
  heroSubheadline: string;
  storeName: string;
  storeAddress: string;
  storePhone: string;
  storeHours: string;
  facebookUrl: string;
  brandStorySummary: string;
  barishalDeliveryFee: number;
  nationwideDeliveryFee: number;
  freeDeliveryThreshold: number;
  enabledPayments: PaymentMethod[];
}

export interface SavedAddress {
  id: string;
  label: string;
  district: string;
  area: string;
  address: string;
  isDefault: boolean;
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  district: string;
  createdAt?: string;
  savedAddresses: SavedAddress[];
}

export type AdminTab =
  | 'overview'
  | 'orders'
  | 'products'
  | 'categories'
  | 'homepage'
  | 'inventory'
  | 'customers'
  | 'discounts'
  | 'reviews'
  | 'banners'
  | 'reports'
  | 'gmail'
  | 'workspace'
  | 'settings';

export type AppRoute =
  | { name: 'home' }
  | { name: 'shop'; category?: ExistingCategoryId | 'new-arrivals' | 'all'; query?: string }
  | { name: 'product'; productId: string }
  | { name: 'cart' }
  | { name: 'checkout' }
  | { name: 'auth'; mode?: 'login' | 'register' | 'forgot' | 'otp' }
  | { name: 'account'; tab?: 'profile' | 'orders' | 'addresses' | 'wishlist' | 'settings' }
  | { name: 'about' }
  | { name: 'contact' }
  | { name: 'faq' }
  | { name: 'delivery-policy' }
  | { name: 'return-policy' }
  | { name: 'privacy-policy' }
  | { name: 'terms' }
  | { name: 'track-order'; orderId?: string }
  | { name: 'design-system' }
  | { name: 'admin'; tab?: AdminTab };
