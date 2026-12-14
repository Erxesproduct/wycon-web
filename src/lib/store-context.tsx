"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type {
  AdminCampaignSettings,
  AdminDeliverySettings,
  CartItem,
  OrderStatusKey,
  Product,
  ProductVariant,
  WyconOrder,
} from "./types";

export interface ToastNoticeState {
  id: number;
  message: string;
  subtext?: string;
  showOrderAction?: boolean;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: number[];
  orders: WyconOrder[];
  deliverySettings: AdminDeliverySettings;
  campaignSettings: AdminCampaignSettings;
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  toast: ToastNoticeState | null;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addToCart: (product: Product, quantity?: number, variant?: ProductVariant) => boolean;
  updateCartQty: (productId: number, quantity: number, variantId?: string) => void;
  removeFromCart: (productId: number, variantId?: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number, productName?: string) => void;
  isWishlisted: (productId: number) => boolean;
  saveOrder: (order: WyconOrder) => void;
  updateOrderStatus: (orderNumber: string, status: OrderStatusKey, note: string) => void;
  refreshAdminConfig: () => Promise<void>;
  showToast: (msg: string, opts?: { subtext?: string; showOrderAction?: boolean; durationMs?: number }) => void;
  dismissToast: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "wycon_cart_v1";
const WISHLIST_KEY = "wycon_wishlist_v1";
const ORDERS_KEY = "wycon_orders_v1";

const DEFAULT_DELIVERY: AdminDeliverySettings = {
  standardFee: null,
  sameDayFee: null,
  freeDeliveryThreshold: null,
  standardEtaText: "Стандарт хүргэлт 72 цагийн дотор",
  sameDayNote: "Тухайн өдрөө хүргүүлэн авах бол нэмэлт төлбөртэй",
  returnPolicyText:
    "Та бүтээгдэхүүнээ хүлээн авснаас хойш 24 цагийн дотор задалж, хэрэглээгүй тохиолдолд буцаах боломжтой. Маршал таун салбарт хүлээлгэн өгснөөр 24 цагийн дотор таны дансанд төлбөрийг буцаан шилжүүлнэ.",
  requireFullPayment: true,
};

const DEFAULT_CAMPAIGN: AdminCampaignSettings = {
  promoStripText:
    "ITALIAN BEAUTY ATELIER · Шангри-Ла Молл 2 давхар & Маршал таун 119-р байр · Storepay & Pocket Zero",
  heroEyebrow: "ITALIAN BEAUTY CAMPAIGN · MILANO × ULAANBAATAR",
  heroTitle: "THE ART OF ITALIAN BEAUTY.",
  heroSubtitle:
    "Мэргэжлийн нүүр будалт болон арьс арчилгааны Италийн WYCON Cosmetics албан ёсны дижитал дэлгүүр.",
  heroImage: "/images/scenes/hero-wycon-desktop.webp",
  featuredProductIds: [],
};

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [orders, setOrders] = useState<WyconOrder[]>([]);
  const [deliverySettings, setDeliverySettings] = useState<AdminDeliverySettings>(DEFAULT_DELIVERY);
  const [campaignSettings, setCampaignSettings] = useState<AdminCampaignSettings>(DEFAULT_CAMPAIGN);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toast, setToast] = useState<ToastNoticeState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef(0);

  const refreshAdminConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/config");
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        deliverySettings?: AdminDeliverySettings;
        campaignSettings?: AdminCampaignSettings;
      };
      if (data.ok) {
        if (data.deliverySettings) setDeliverySettings(data.deliverySettings);
        if (data.campaignSettings) setCampaignSettings(data.campaignSettings);
      }
    } catch {
      // keep defaults
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setCart(safeRead<CartItem[]>(CART_KEY, []));
      setWishlist(safeRead<number[]>(WISHLIST_KEY, []));
      setOrders(safeRead<WyconOrder[]>(ORDERS_KEY, []));
      setHydrated(true);
    });
    fetch("/api/admin/config")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            deliverySettings?: AdminDeliverySettings;
            campaignSettings?: AdminCampaignSettings;
          } | null
        ) => {
          if (cancelled || !data?.ok) return;
          if (data.deliverySettings) setDeliverySettings(data.deliverySettings);
          if (data.campaignSettings) setCampaignSettings(data.campaignSettings);
        }
      )
      .catch(() => {
        // ignore
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders, hydrated]);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (msg: string, opts?: { subtext?: string; showOrderAction?: boolean; durationMs?: number }) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastIdRef.current += 1;
      const id = toastIdRef.current;
      setToast({
        id,
        message: msg,
        subtext: opts?.subtext,
        showOrderAction: opts?.showOrderAction,
      });
      const dur = opts?.durationMs ?? (opts?.showOrderAction ? 4200 : 3000);
      toastTimerRef.current = window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
        toastTimerRef.current = null;
      }, dur);
    },
    []
  );

  const addToCart = useCallback(
    (product: Product, quantity = 1, variant?: ProductVariant): boolean => {
      if (!product.inStock) {
        showToast("Энэ бүтээгдэхүүн одоогоор дууссан байна.");
        return false;
      }
      if (variant && !variant.inStock) {
        showToast(`${variant.name} өнгө одоогоор дууссан байна.`);
        return false;
      }
      const maxStock = variant
        ? Math.max(1, variant.stock)
        : product.hasInventory
        ? Math.max(1, product.stock)
        : 25;
      const effectivePrice = variant ? variant.price : product.price;
      const variantId = variant?.id;
      const reqQty = Math.max(1, Math.round(quantity));

      let capped = false;
      setCart((prev) => {
        const idx = prev.findIndex(
          (it) => it.productId === product.id && (it.variantId || "") === (variantId || "")
        );
        if (idx >= 0) {
          const cur = prev[idx];
          const nextQty = Math.min(maxStock, cur.quantity + reqQty);
          if (cur.quantity + reqQty > maxStock) capped = true;
          const updated = [...prev];
          updated[idx] = { ...cur, quantity: nextQty, maxStock };
          return updated;
        }
        const safeQty = Math.min(maxStock, reqQty);
        if (reqQty > maxStock) capped = true;
        return [
          ...prev,
          {
            productId: product.id,
            variantId,
            variantName: variant?.name,
            variantColor: variant?.colorHex,
            name: product.name,
            price: effectivePrice,
            compareAtPrice: product.compareAtPrice,
            image: product.thumbnail,
            quantity: safeQty,
            maxStock,
            sku: product.sku,
            categoryLabel: product.categoryLabel,
          },
        ];
      });

      // Compact non-intrusive toast with Order CTA (never auto-opens full-screen drawer!)
      showToast("Сагслагдлаа", {
        subtext: capped
          ? `${product.name} · Нөөцийн дээд хязгаар (${maxStock} ш)`
          : variant
          ? `${product.name} (${variant.name})`
          : product.name,
        showOrderAction: true,
        durationMs: 4200,
      });
      return true;
    },
    [showToast]
  );

  const updateCartQty = useCallback(
    (productId: number, quantity: number, variantId?: string) => {
      setCart((prev) => {
        if (quantity <= 0) {
          return prev.filter(
            (it) => !(it.productId === productId && (it.variantId || "") === (variantId || ""))
          );
        }
        return prev.map((it) => {
          if (it.productId !== productId || (it.variantId || "") !== (variantId || "")) return it;
          const maxStock = Math.max(1, it.maxStock || 25);
          if (quantity > maxStock) {
            showToast(`Нөөцийн дээд хязгаар: ${maxStock} ширхэг.`);
          }
          return { ...it, quantity: Math.min(maxStock, quantity) };
        });
      });
    },
    [showToast]
  );

  const removeFromCart = useCallback((productId: number, variantId?: string) => {
    setCart((prev) =>
      prev.filter((it) => !(it.productId === productId && (it.variantId || "") === (variantId || "")))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: number, productName?: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast("Хадгалсан жагсаалтаас хаслаа");
          return prev.filter((id) => id !== productId);
        }
        showToast(productName ? `Хадгаллаа: ${productName}` : "Хадгалсан жагсаалтад нэмлээ");
        return [productId, ...prev];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback((productId: number) => wishlist.includes(productId), [wishlist]);

  const saveOrder = useCallback(
    (order: WyconOrder) => {
      setOrders((prev) => [order, ...prev.filter((o) => o.orderNumber !== order.orderNumber)]);
      setCart([]);
      showToast(`Захиалга #${order.orderNumber} бүртгэгдлээ`);
    },
    [showToast]
  );

  const updateOrderStatus = useCallback((orderNumber: string, status: OrderStatusKey, note: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.orderNumber === orderNumber
          ? {
              ...o,
              status,
              paymentStatus:
                status === "paid" || status === "confirmed" || status === "delivered"
                  ? "paid"
                  : o.paymentStatus,
              statusHistory: [...o.statusHistory, { status, timestamp: new Date().toISOString(), note }],
            }
          : o
      )
    );
  }, []);

  const cartCount = useMemo(() => cart.reduce((s, it) => s + it.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((s, it) => s + it.price * it.quantity, 0), [cart]);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      orders,
      deliverySettings,
      campaignSettings,
      cartCount,
      cartSubtotal,
      isCartOpen,
      isSearchOpen,
      toast,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      saveOrder,
      updateOrderStatus,
      refreshAdminConfig,
      showToast,
      dismissToast,
    }),
    [
      cart,
      wishlist,
      orders,
      deliverySettings,
      campaignSettings,
      cartCount,
      cartSubtotal,
      isCartOpen,
      isSearchOpen,
      toast,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      saveOrder,
      updateOrderStatus,
      refreshAdminConfig,
      showToast,
      dismissToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
