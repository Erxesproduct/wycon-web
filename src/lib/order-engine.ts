import crypto from "node:crypto";
import { CATALOG, EDITORIAL_ARTICLES, formatMnt } from "./catalog";
import type {
  AdminCampaignSettings,
  AdminDeliverySettings,
  BlogPost,
  CartItem,
  DeliveryMethodKey,
  OrderCalculationResult,
  OrderStatusKey,
  PaymentMethodKey,
  Product,
  ProductAdminOverride,
  PromoCode,
  VideoItem,
  WyconOrder,
} from "./types";

export const UB_DISTRICTS = [
  "Сүхбаатар дүүрэг",
  "Чингэлтэй дүүрэг",
  "Хан-Уул дүүрэг",
  "Баянзүрх дүүрэг",
  "Баянгол дүүрэг",
  "Сонгинохайрхан дүүрэг",
  "Налайх дүүрэг",
  "Багануур дүүрэг",
  "Багахангай дүүрэг",
] as const;

export const ORDER_STATUS_META: Record<
  OrderStatusKey,
  { label: string; description: string; step: number }
> = {
  pending_payment: {
    label: "Төлбөр хүлээгдэж байна",
    description: "Төлбөр 100% төлөгдсөнөөр захиалга баталгаажна.",
    step: 1,
  },
  paid: {
    label: "Төлбөр төлөгдсөн",
    description: "Төлбөр 100% хүлээн авлаа.",
    step: 2,
  },
  confirmed: {
    label: "Захиалга баталгаажсан",
    description: "Менежер захиалга болон үлдэгдлийг баталгаажууллаа.",
    step: 3,
  },
  preparing: {
    label: "Бэлтгэж байна",
    description: "Бүтээгдэхүүнийг шалгаж, савлаж бэлтгэж байна.",
    step: 4,
  },
  dispatched: {
    label: "Хүргэлтэд гарсан",
    description: "Захиалга хүргэлтийн замд гарлаа.",
    step: 5,
  },
  delivered: {
    label: "Хүргэгдсэн",
    description: "Захиалга амжилттай хүлээлгэн өглөө.",
    step: 6,
  },
  cancelled: {
    label: "Цуцлагдсан",
    description: "Захиалга цуцлагдсан.",
    step: 0,
  },
};

export const ORDER_STATUS_FLOW: OrderStatusKey[] = [
  "pending_payment",
  "paid",
  "confirmed",
  "preparing",
  "dispatched",
  "delivered",
  "cancelled",
];

interface WyconRuntimeStore {
  deliverySettings: AdminDeliverySettings;
  campaignSettings: AdminCampaignSettings;
  promoCodes: PromoCode[];
  productOverrides: Record<number, ProductAdminOverride>;
  customVideos: VideoItem[];
  customPosts: BlogPost[];
  orders: WyconOrder[];
  idempotencyMap: Record<string, string>;
}

const globalForWycon = globalThis as unknown as { __wyconRuntimeStore?: WyconRuntimeStore };

function getInitialStore(): WyconRuntimeStore {
  const envStdFee = process.env.WYCON_DELIVERY_FEE ? Number(process.env.WYCON_DELIVERY_FEE) : null;
  const envSameDayFee = process.env.WYCON_SAMEDAY_FEE ? Number(process.env.WYCON_SAMEDAY_FEE) : null;
  const envFreeThreshold = process.env.WYCON_FREE_DELIVERY_THRESHOLD
    ? Number(process.env.WYCON_FREE_DELIVERY_THRESHOLD)
    : null;

  return {
    deliverySettings: {
      standardFee: envStdFee !== null && Number.isFinite(envStdFee) && envStdFee >= 0 ? Math.round(envStdFee) : null,
      sameDayFee:
        envSameDayFee !== null && Number.isFinite(envSameDayFee) && envSameDayFee >= 0
          ? Math.round(envSameDayFee)
          : null,
      freeDeliveryThreshold:
        envFreeThreshold !== null && Number.isFinite(envFreeThreshold) && envFreeThreshold >= 0
          ? Math.round(envFreeThreshold)
          : null,
      standardEtaText: "Стандарт хүргэлт 72 цагийн дотор",
      sameDayNote: "Тухайн өдрөө хүргүүлэн авах бол нэмэлт төлбөртэй",
      returnPolicyText: CATALOG.shop.returnPolicy,
      requireFullPayment: true,
    },
    campaignSettings: {
      promoStripText: "ITALIAN BEAUTY ATELIER · Шангри-Ла Молл 2 давхар & Маршал таун 119-р байр · Storepay & Pocket Zero боломжтой",
      heroEyebrow: "ITALIAN BEAUTY CAMPAIGN · MILANO × ULAANBAATAR",
      heroTitle: "THE ART OF ITALIAN BEAUTY.",
      heroSubtitle:
        "Мэргэжлийн нүүр будалт болон арьс арчилгааны Италийн WYCON Cosmetics албан ёсны дижитал дэлгүүр.",
      heroImage: "/images/scenes/hero-wycon-desktop.webp",
      featuredProductIds: CATALOG.products
        .filter((p) => p.inStock && (p.isFeatured || p.isBestseller))
        .slice(0, 8)
        .map((p) => p.id),
    },
    promoCodes: [],
    productOverrides: {},
    customVideos: [],
    customPosts: [],
    orders: [],
    idempotencyMap: {},
  };
}

export function getStoreState(): WyconRuntimeStore {
  if (!globalForWycon.__wyconRuntimeStore) {
    globalForWycon.__wyconRuntimeStore = getInitialStore();
  }
  return globalForWycon.__wyconRuntimeStore;
}

export function getResolvedProduct(productId: number): Product | undefined {
  const base = CATALOG.products.find((p) => p.id === productId);
  if (!base) return undefined;
  const ov = getStoreState().productOverrides[productId];
  if (!ov) return base;
  const price = typeof ov.price === "number" && ov.price > 0 ? Math.round(ov.price) : base.price;
  const compareAtPrice =
    ov.compareAtPrice !== undefined ? ov.compareAtPrice : base.compareAtPrice;
  const discountPercent =
    compareAtPrice && compareAtPrice > price
      ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
      : 0;
  const stock = typeof ov.stock === "number" && ov.stock >= 0 ? Math.round(ov.stock) : base.stock;
  const inStock = typeof ov.inStock === "boolean" ? ov.inStock : base.hasInventory ? stock > 0 : base.inStock;
  return {
    ...base,
    price,
    compareAtPrice,
    discountPercent,
    stock,
    inStock,
    isFeatured: typeof ov.isFeatured === "boolean" ? ov.isFeatured : base.isFeatured,
  };
}

export function getAdminConfigSnapshot() {
  const s = getStoreState();
  return {
    deliverySettings: { ...s.deliverySettings },
    campaignSettings: { ...s.campaignSettings },
    promoCodes: [...s.promoCodes],
    productOverrides: { ...s.productOverrides },
    videos: [...s.customVideos, ...CATALOG.videos],
    posts: [...s.customPosts, ...EDITORIAL_ARTICLES],
  };
}

export function updateDeliverySettings(patch: Partial<AdminDeliverySettings>): AdminDeliverySettings {
  const s = getStoreState();
  const next = { ...s.deliverySettings };
  if ("standardFee" in patch) {
    next.standardFee =
      patch.standardFee === null || patch.standardFee === undefined || Number.isNaN(Number(patch.standardFee))
        ? null
        : Math.max(0, Math.round(Number(patch.standardFee)));
  }
  if ("sameDayFee" in patch) {
    next.sameDayFee =
      patch.sameDayFee === null || patch.sameDayFee === undefined || Number.isNaN(Number(patch.sameDayFee))
        ? null
        : Math.max(0, Math.round(Number(patch.sameDayFee)));
  }
  if ("freeDeliveryThreshold" in patch) {
    next.freeDeliveryThreshold =
      patch.freeDeliveryThreshold === null ||
      patch.freeDeliveryThreshold === undefined ||
      Number.isNaN(Number(patch.freeDeliveryThreshold))
        ? null
        : Math.max(0, Math.round(Number(patch.freeDeliveryThreshold)));
  }
  if (typeof patch.standardEtaText === "string" && patch.standardEtaText.trim()) {
    next.standardEtaText = patch.standardEtaText.trim();
  }
  if (typeof patch.sameDayNote === "string" && patch.sameDayNote.trim()) {
    next.sameDayNote = patch.sameDayNote.trim();
  }
  if (typeof patch.returnPolicyText === "string" && patch.returnPolicyText.trim()) {
    next.returnPolicyText = patch.returnPolicyText.trim();
  }
  if (typeof patch.requireFullPayment === "boolean") {
    next.requireFullPayment = patch.requireFullPayment;
  }
  s.deliverySettings = next;
  return { ...next };
}

export function updateCampaignSettings(patch: Partial<AdminCampaignSettings>): AdminCampaignSettings {
  const s = getStoreState();
  s.campaignSettings = {
    ...s.campaignSettings,
    ...patch,
    featuredProductIds: Array.isArray(patch.featuredProductIds)
      ? patch.featuredProductIds.map(Number).filter(Boolean)
      : s.campaignSettings.featuredProductIds,
  };
  return { ...s.campaignSettings };
}

export function upsertPromoCode(promo: PromoCode): PromoCode[] {
  const s = getStoreState();
  const cleanCode = promo.code.trim().toUpperCase();
  if (!cleanCode) throw new Error("Промо код хоосон байж болохгүй.");
  const entry: PromoCode = {
    code: cleanCode,
    type: promo.type === "fixed" ? "fixed" : "percent",
    value: Math.max(1, Math.round(Number(promo.value) || 0)),
    minSubtotal: Math.max(0, Math.round(Number(promo.minSubtotal) || 0)),
    expiresAt: promo.expiresAt || new Date(Date.now() + 30 * 86400_000).toISOString(),
    active: promo.active !== false,
    description: promo.description?.trim() || `${cleanCode} хөнгөлөлт`,
  };
  s.promoCodes = [entry, ...s.promoCodes.filter((p) => p.code !== cleanCode)];
  return [...s.promoCodes];
}

export function togglePromoCode(code: string, active: boolean): PromoCode[] {
  const s = getStoreState();
  const clean = code.trim().toUpperCase();
  s.promoCodes = s.promoCodes.map((p) => (p.code === clean ? { ...p, active } : p));
  return [...s.promoCodes];
}

export function updateProductOverride(productId: number, patch: ProductAdminOverride): Product | null {
  const base = CATALOG.products.find((p) => p.id === productId);
  if (!base) return null;
  const s = getStoreState();
  s.productOverrides[productId] = {
    ...s.productOverrides[productId],
    ...patch,
  };
  return getResolvedProduct(productId) || null;
}

export function addCustomVideo(video: VideoItem): VideoItem[] {
  const s = getStoreState();
  s.customVideos = [video, ...s.customVideos.filter((v) => v.id !== video.id)];
  return [...s.customVideos, ...CATALOG.videos];
}

export function addCustomPost(post: BlogPost): BlogPost[] {
  const s = getStoreState();
  s.customPosts = [post, ...s.customPosts.filter((p) => p.id !== post.id)];
  return [...s.customPosts, ...EDITORIAL_ARTICLES];
}

export function validatePromoCode(
  rawCode: string | undefined,
  productSubtotal: number
): { valid: boolean; code?: string; discount: number; error?: string } {
  const cleaned = (rawCode || "").trim().toUpperCase();
  if (!cleaned) return { valid: false, discount: 0 };

  const found = getStoreState().promoCodes.find((p) => p.code === cleaned);
  if (!found) {
    return { valid: false, discount: 0, error: `"${cleaned}" промо код олдсонгүй эсвэл хүчингүй байна.` };
  }
  if (!found.active) {
    return { valid: false, discount: 0, error: `"${cleaned}" промо код идэвхгүй байна.` };
  }
  const expMs = Date.parse(found.expiresAt);
  if (Number.isFinite(expMs) && expMs < Date.now()) {
    return { valid: false, discount: 0, error: `"${cleaned}" промо кодын хугацаа дууссан байна.` };
  }
  if (productSubtotal < found.minSubtotal) {
    return {
      valid: false,
      discount: 0,
      error: `"${cleaned}" кодыг ${formatMnt(found.minSubtotal)}-өөс дээш захиалгад ашиглана.`,
    };
  }

  const discount =
    found.type === "percent"
      ? Math.min(productSubtotal, Math.round((productSubtotal * Math.min(90, found.value)) / 100))
      : Math.min(productSubtotal, found.value);

  return { valid: true, code: cleaned, discount };
}

export interface CalculateItemInput {
  productId: number;
  variantId?: string;
  quantity: number;
}

export type ServerCalculationOutcome =
  | { ok: true; calculation: OrderCalculationResult; resolvedCartItems: CartItem[] }
  | { ok: false; error: string; code: "EMPTY_CART" | "PRODUCT_NOT_FOUND" | "OUT_OF_STOCK" | "INSUFFICIENT_STOCK" };

export function calculateOrderServer(params: {
  items: CalculateItemInput[];
  deliveryMethod: DeliveryMethodKey;
  promoCode?: string;
}): ServerCalculationOutcome {
  if (!Array.isArray(params.items) || params.items.length === 0) {
    return { ok: false, error: "Сагс хоосон байна.", code: "EMPTY_CART" };
  }

  const settings = getStoreState().deliverySettings;
  const resolvedLines: OrderCalculationResult["items"] = [];
  const resolvedCartItems: CartItem[] = [];

  for (const req of params.items) {
    const qty = Math.floor(Number(req.quantity));
    if (!Number.isFinite(qty) || qty <= 0) {
      return { ok: false, error: "Бүтээгдэхүүний тоо ширхэг 1 буюу түүнээс дээш байх ёстой.", code: "INSUFFICIENT_STOCK" };
    }

    const product = getResolvedProduct(Number(req.productId));
    if (!product) {
      return { ok: false, error: `Бүтээгдэхүүн (#${req.productId}) олдсонгүй.`, code: "PRODUCT_NOT_FOUND" };
    }
    if (!product.inStock) {
      return { ok: false, error: `"${product.name}" одоогоор дууссан байна.`, code: "OUT_OF_STOCK" };
    }

    const variant = req.variantId
      ? product.variants.find((v) => v.id === req.variantId)
      : undefined;

    if (req.variantId && !variant) {
      return { ok: false, error: `"${product.name}" бүтээгдэхүүний сонгосон өнгө олдсонгүй.`, code: "PRODUCT_NOT_FOUND" };
    }
    if (variant && !variant.inStock) {
      return { ok: false, error: `"${product.name} (${variant.name})" өнгө дууссан байна.`, code: "OUT_OF_STOCK" };
    }

    const availableStock = variant
      ? Math.max(0, variant.stock)
      : product.hasInventory
      ? Math.max(0, product.stock)
      : 25;

    if (qty > availableStock) {
      return {
        ok: false,
        error: `"${product.name}" бүтээгдэхүүний үлдэгдэл ${availableStock} ширхэг тул ${qty} ширхэг захиалах боломжгүй.`,
        code: "INSUFFICIENT_STOCK",
      };
    }

    const unitPrice = variant ? variant.price : product.price;
    const originalUnitPrice =
      product.compareAtPrice && product.compareAtPrice > unitPrice
        ? product.compareAtPrice
        : unitPrice;
    const itemDiscount = Math.max(0, (originalUnitPrice - unitPrice) * qty);
    const lineSubtotal = unitPrice * qty;

    resolvedLines.push({
      productId: product.id,
      variantId: variant?.id,
      variantName: variant?.name,
      name: product.name,
      unitPrice,
      originalUnitPrice,
      itemDiscount,
      quantity: qty,
      lineSubtotal,
      availableStock,
    });

    resolvedCartItems.push({
      productId: product.id,
      variantId: variant?.id,
      variantName: variant?.name,
      variantColor: variant?.colorHex,
      name: product.name,
      price: unitPrice,
      compareAtPrice: product.compareAtPrice,
      image: product.thumbnail,
      quantity: qty,
      maxStock: availableStock,
      sku: product.sku,
      categoryLabel: product.categoryLabel,
    });
  }

  const productSubtotal = resolvedLines.reduce((sum, l) => sum + l.lineSubtotal, 0);
  const itemSavings = resolvedLines.reduce((sum, l) => sum + l.itemDiscount, 0);

  const promoResult = validatePromoCode(params.promoCode, productSubtotal);
  const promoDiscount = promoResult.valid ? promoResult.discount : 0;
  const discountedSubtotal = Math.max(0, productSubtotal - promoDiscount);

  let deliveryFee = 0;
  let deliveryFeeConfigured = true;
  let deliveryFeeLabel = "Үнэгүй (0₮)";
  let remainingForFreeDelivery: number | null = null;

  if (params.deliveryMethod === "branch_pickup") {
    deliveryFee = 0;
    deliveryFeeConfigured = true;
    deliveryFeeLabel = "Салбараас авах (0₮)";
  } else if (params.deliveryMethod === "same_day") {
    if (settings.sameDayFee !== null) {
      deliveryFee = settings.sameDayFee;
      deliveryFeeConfigured = true;
      deliveryFeeLabel = `${formatMnt(deliveryFee)} (Тухайн өдрийн хүргэлт)`;
    } else {
      deliveryFee = 0;
      deliveryFeeConfigured = false;
      deliveryFeeLabel = "Нэмэлт төлбөртэй (тохируулсан нөхцөлөөр)";
    }
  } else {
    // standard_72h
    if (settings.freeDeliveryThreshold !== null) {
      remainingForFreeDelivery = Math.max(0, settings.freeDeliveryThreshold - discountedSubtotal);
    }
    if (
      settings.freeDeliveryThreshold !== null &&
      discountedSubtotal >= settings.freeDeliveryThreshold
    ) {
      deliveryFee = 0;
      deliveryFeeConfigured = true;
      deliveryFeeLabel = "Үнэгүй (0₮)";
    } else if (settings.standardFee !== null) {
      deliveryFee = settings.standardFee;
      deliveryFeeConfigured = true;
      deliveryFeeLabel = formatMnt(deliveryFee);
    } else {
      deliveryFee = 0;
      deliveryFeeConfigured = false;
      deliveryFeeLabel = "Тохируулсан нөхцөлөөр (72 цаг)";
    }
  }

  const finalTotal = Math.max(0, discountedSubtotal + deliveryFee);

  return {
    ok: true,
    resolvedCartItems,
    calculation: {
      items: resolvedLines,
      productSubtotal,
      itemSavings,
      promoCode: promoResult.valid ? promoResult.code : undefined,
      promoDiscount,
      promoError: promoResult.error,
      deliveryMethod: params.deliveryMethod,
      deliveryFee,
      deliveryFeeConfigured,
      deliveryFeeLabel,
      freeDeliveryThreshold: settings.freeDeliveryThreshold,
      remainingForFreeDelivery,
      finalTotal,
      source: "server",
    },
  };
}

export function generateOrderNumber(): string {
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  return `WY-${ymd}-${crypto.randomInt(1000, 9999)}`;
}

export function findOrderByIdempotencyKey(key?: string): WyconOrder | undefined {
  if (!key) return undefined;
  const s = getStoreState();
  const num = s.idempotencyMap[key];
  if (!num) return undefined;
  return s.orders.find((o) => o.orderNumber === num);
}

export function saveServerOrder(order: WyconOrder): WyconOrder {
  const s = getStoreState();
  s.orders = [order, ...s.orders.filter((o) => o.orderNumber !== order.orderNumber)];
  if (order.idempotencyKey) {
    s.idempotencyMap[order.idempotencyKey] = order.orderNumber;
  }
  return order;
}

export function listServerOrders(): WyconOrder[] {
  return [...getStoreState().orders];
}

export function updateServerOrderStatus(
  orderNumber: string,
  status: OrderStatusKey,
  note?: string
): WyconOrder | null {
  const s = getStoreState();
  const idx = s.orders.findIndex((o) => o.orderNumber === orderNumber);
  if (idx < 0) return null;
  const cur = s.orders[idx];
  const updated: WyconOrder = {
    ...cur,
    status,
    paymentStatus:
      status === "paid" ||
      status === "confirmed" ||
      status === "preparing" ||
      status === "dispatched" ||
      status === "delivered"
        ? "paid"
        : cur.paymentStatus,
    statusHistory: [
      ...cur.statusHistory,
      {
        status,
        timestamp: new Date().toISOString(),
        note: note || ORDER_STATUS_META[status].description,
      },
    ],
  };
  s.orders[idx] = updated;
  return updated;
}

export function getPaymentMethodNote(method: PaymentMethodKey): string {
  switch (method) {
    case "storepay":
      return "Storepay хуваан төлөх сонголт: 100% төлбөр баталгаажсанаар захиалга баталгаажна (онлайн мерчант холболт тохируулагдаагүй үед менежер холбогдож Storepay нэхэмжлэх илгээнэ).";
    case "pocket_zero":
      return "Pocket Zero хуваан төлөх сонголт: 100% төлбөр баталгаажсанаар захиалга баталгаажна (онлайн мерчант холболт тохируулагдаагүй үед менежер холбогдож Pocket Zero нэхэмжлэх илгээнэ).";
    case "qpay":
      return "QPay: энэ орчинд QPay v2 мерчант түлхүүр хараахан тохируулагдаагүй тул захиалга төлбөр хүлээгдэж буй төлөвт бүртгэгдлээ.";
    case "bank_transfer":
      return "Дансаар шилжүүлэх: захиалгын дугаараар 100% шилжүүлэг хийгдсэнээр захиалга баталгаажна.";
    case "branch_pickup_pay":
      return "Салбар дээр төлөх: Маршал таун эсвэл Шангри-Ла Молл салбар дээр бэлэн, карт, Storepay, Pocket Zero-оор төлөх боломжтой.";
  }
}
