export type CategorySlug =
  | "face"
  | "eye"
  | "lip"
  | "skincare"
  | "accessories"
  | "gift";

export type OrderStatusKey =
  | "pending_payment"
  | "paid"
  | "confirmed"
  | "preparing"
  | "dispatched"
  | "delivered"
  | "cancelled";

export type PaymentMethodKey =
  | "qpay"
  | "bank_transfer"
  | "storepay"
  | "pocket_zero"
  | "branch_pickup_pay";

export type DeliveryMethodKey = "standard_72h" | "same_day" | "branch_pickup";

export interface ProductVariant {
  id: string;
  name: string;
  colorHex: string;
  price: number;
  stock: number;
  inStock: boolean;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  categoryId: number;
  categorySlug: CategorySlug;
  categoryLabel: string;
  categoryEnLabel: string;
  subCategorySlug: string;
  subCategoryLabel: string;
  price: number;
  compareAtPrice: number | null;
  discountPercent: number;
  hasInventory: boolean;
  stock: number;
  inStock: boolean;
  isBestseller: boolean;
  isFeatured: boolean;
  createdAt: string;
  variants: ProductVariant[];
  thumbnail: string;
  images: string[];
  description: string;
  videoUrl?: string;
  sourceUrl: string;
}

export interface SubCategoryInfo {
  id: number;
  slug: string;
  name: string;
  totalCount: number;
  inStockCount: number;
}

export interface CategoryInfo {
  id: number;
  slug: CategorySlug;
  enName: string;
  mnName: string;
  tagline: string;
  accent: string;
  representativeImage: string;
  totalCount: number;
  inStockCount: number;
  subcategories: SubCategoryInfo[];
}

export interface VideoItem {
  id: string;
  title: string;
  tag: string;
  author: string;
  youtubeUrl: string;
  embedUrl: string;
  thumbnail: string;
}

export interface BlogPost {
  id: string;
  sourceType: "official_site" | "editorial_guide";
  title: string;
  excerpt: string;
  body: string;
  author: string;
  publishedAt: string;
  image: string;
  videoUrl?: string;
  sourceUrl?: string;
}

export interface BranchInfo {
  id: string;
  name: string;
  address: string;
  note: string;
}

export interface CatalogData {
  generatedAt: string;
  source: string;
  shop: {
    id: number;
    name: string;
    tagline: string;
    phone: string;
    email: string;
    facebook: string;
    instagram: string;
    youtube: string;
    logo: string;
    branches: BranchInfo[];
    deliveryRule: string;
    paymentRule: string;
    returnPolicy: string;
  };
  stats: {
    totalProducts: number;
    inStockProducts: number;
    soldOutProducts: number;
    onSaleProducts: number;
    bestsellerCount: number;
    videoCount: number;
    postCount: number;
  };
  categories: CategoryInfo[];
  videos: VideoItem[];
  posts: BlogPost[];
  products: Product[];
}

export interface CartItem {
  productId: number;
  variantId?: string;
  variantName?: string;
  variantColor?: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  image: string;
  quantity: number;
  maxStock: number;
  sku: string;
  categoryLabel: string;
}

export interface PromoCode {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minSubtotal: number;
  expiresAt: string;
  active: boolean;
  description: string;
}

export interface AdminDeliverySettings {
  standardFee: number | null; // null = not yet configured by admin (never invented!)
  sameDayFee: number | null;
  freeDeliveryThreshold: number | null;
  standardEtaText: string;
  sameDayNote: string;
  returnPolicyText: string;
  requireFullPayment: boolean;
}

export interface AdminCampaignSettings {
  promoStripText: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  featuredProductIds: number[];
}

export interface ProductAdminOverride {
  price?: number;
  compareAtPrice?: number | null;
  stock?: number;
  inStock?: boolean;
  isFeatured?: boolean;
}

export interface OrderCalculationResult {
  items: Array<{
    productId: number;
    variantId?: string;
    variantName?: string;
    name: string;
    unitPrice: number;
    originalUnitPrice: number;
    itemDiscount: number;
    quantity: number;
    lineSubtotal: number;
    availableStock: number;
  }>;
  productSubtotal: number;
  itemSavings: number;
  promoCode?: string;
  promoDiscount: number;
  promoError?: string;
  deliveryMethod: DeliveryMethodKey;
  deliveryFee: number;
  deliveryFeeConfigured: boolean;
  deliveryFeeLabel: string;
  freeDeliveryThreshold: number | null;
  remainingForFreeDelivery: number | null;
  finalTotal: number;
  source: "server" | "client_preview";
}

export interface WyconOrder {
  orderNumber: string;
  idempotencyKey?: string;
  createdAt: string;
  status: OrderStatusKey;
  statusHistory: Array<{
    status: OrderStatusKey;
    timestamp: string;
    note: string;
  }>;
  paymentMethod: PaymentMethodKey;
  paymentStatus: "pending" | "paid";
  paymentNote: string;
  deliveryMethod: DeliveryMethodKey;
  deliveryLabel: string;
  deliveryFee: number;
  deliveryFeeConfigured: boolean;
  deliveryFeeLabel: string;
  productSubtotal: number;
  promoCode?: string;
  promoDiscount: number;
  finalTotal: number;
  items: CartItem[];
  customer: {
    name: string;
    phone: string;
    email?: string;
    district: string;
    address: string;
    notes?: string;
  };
}
