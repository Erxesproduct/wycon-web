"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { formatMnt } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";
import type { OrderCalculationResult } from "@/lib/types";
import { OrderCalculationCard } from "@/components/OrderCalculationCard";

export default function CartPage() {
  const { cart, cartSubtotal, deliverySettings, updateCartQty, removeFromCart, clearCart } = useStore();
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [serverCalc, setServerCalc] = useState<OrderCalculationResult | null>(null);

  useEffect(() => {
    if (cart.length === 0) return;
    let cancelled = false;
    fetch("/api/order/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart.map((c) => ({ productId: c.productId, variantId: c.variantId, quantity: c.quantity })),
        deliveryMethod: "standard_72h",
        promoCode: appliedPromo || undefined,
      }),
    })
      .then((res) => res.json())
      .then((data: { ok?: boolean; calculation?: OrderCalculationResult }) => {
        if (!cancelled && data.ok && data.calculation) {
          setServerCalc(data.calculation);
        }
      })
      .catch(() => {
        // fallback preview
      });
    return () => {
      cancelled = true;
    };
  }, [cart, appliedPromo]);

  const activeCalc = cart.length === 0 ? null : serverCalc;
  const fallbackHasFree =
    deliverySettings.freeDeliveryThreshold !== null &&
    cartSubtotal >= deliverySettings.freeDeliveryThreshold;
  const deliveryFeeConfigured = activeCalc
    ? activeCalc.deliveryFeeConfigured
    : fallbackHasFree || deliverySettings.standardFee !== null;
  const deliveryFee = activeCalc
    ? activeCalc.deliveryFee
    : fallbackHasFree
    ? 0
    : deliverySettings.standardFee ?? 0;
  const deliveryFeeLabel = activeCalc
    ? activeCalc.deliveryFeeLabel
    : fallbackHasFree
    ? "Үнэгүй (0₮)"
    : deliverySettings.standardFee !== null
    ? formatMnt(deliverySettings.standardFee)
    : "Тохируулсан нөхцөлөөр (72 цаг)";

  return (
    <section className="wy-section" style={{ paddingTop: 34 }}>
      <div className="wy-container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, marginBottom: 26 }}>
          <div>
            <div className="wy-eyebrow">WYCON SHOPPING BAG</div>
            <h1 className="wy-serif" style={{ fontSize: "clamp(32px, 4vw, 48px)", margin: "6px 0 0" }}>
              Таны сагс
            </h1>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              style={{ border: "none", background: "transparent", color: "var(--ink-muted)", fontSize: 13, fontWeight: 600, cursor: "pointer", textDecoration: "underline" }}
            >
              Сагс цэвэрлэх
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="wy-card" style={{ padding: "64px 24px", textAlign: "center" }}>
            <ShoppingBag size={44} strokeWidth={1.3} style={{ color: "var(--rose-muted)", marginBottom: 14 }} />
            <h2 className="wy-serif" style={{ fontSize: 30, margin: "0 0 8px" }}>
              Таны сагс хоосон байна
            </h2>
            <p style={{ color: "var(--ink-muted)", fontSize: 14.5, maxWidth: 440, margin: "0 auto 24px" }}>
              Италийн WYCON гоо сайхны цуглуулгаас өөрт тохирох бүтээгдэхүүнээ сонгоорой.
            </p>
            <Link href="/products" className="wy-btn wy-btn-primary">
              Бүх бүтээгдэхүүн үзэх <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="wy-checkout-grid">
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId || "default"}`}
                  className="wy-card"
                  style={{ padding: 16, display: "grid", gridTemplateColumns: "88px minmax(0, 1fr)", gap: 16, alignItems: "center" }}
                >
                  <Link
                    href={`/products/${item.productId}`}
                    style={{ width: 88, height: 88, borderRadius: 12, background: "var(--ivory)", padding: 8, display: "flex", alignItems: "center", justifyContent: "center" }}
                  >
                    <img src={item.image} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                  </Link>

                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", color: "var(--burgundy)" }}>
                      {item.categoryLabel}
                    </div>
                    <Link href={`/products/${item.productId}`} style={{ display: "block", fontWeight: 700, fontSize: 15, marginTop: 2 }}>
                      {item.name}
                    </Link>
                    {item.variantName && (
                      <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 2 }}>
                        Өнгө: {item.variantName}
                      </div>
                    )}
                    <div style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 4 }}>
                      Нэгж үнэ: <strong style={{ color: "var(--ink)" }}>{formatMnt(item.price)}</strong>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
                      <div style={{ display: "inline-flex", alignItems: "center", border: "1px solid var(--border-strong)", borderRadius: 999 }}>
                        <button
                          type="button"
                          aria-label="Тоо багасгах"
                          data-testid={`qty-dec-${item.productId}`}
                          onClick={() => updateCartQty(item.productId, item.quantity - 1, item.variantId)}
                          style={{ width: 34, height: 34, border: "none", background: "transparent", cursor: "pointer", display: "grid", placeItems: "center" }}
                        >
                          <Minus size={14} />
                        </button>
                        <span data-testid={`qty-val-${item.productId}`} style={{ minWidth: 32, textAlign: "center", fontWeight: 700, fontSize: 14 }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Тоо нэмэх"
                          data-testid={`qty-inc-${item.productId}`}
                          disabled={item.quantity >= item.maxStock}
                          onClick={() => updateCartQty(item.productId, item.quantity + 1, item.variantId)}
                          style={{ width: 34, height: 34, border: "none", background: "transparent", cursor: "pointer", display: "grid", placeItems: "center" }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                        <strong className="wy-serif" style={{ fontSize: 20 }}>
                          {formatMnt(item.price * item.quantity)}
                        </strong>
                        <button
                          type="button"
                          aria-label="Сагснаас хасах"
                          data-testid={`remove-item-${item.productId}`}
                          onClick={() => removeFromCart(item.productId, item.variantId)}
                          style={{ border: "none", background: "transparent", color: "var(--ink-muted)", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12.5, fontWeight: 600 }}
                        >
                          <Trash2 size={14} /> Хасах
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="wy-sticky-summary">
              <OrderCalculationCard
                title="Захиалгын тооцоолол"
                items={cart.map((c) => ({
                  key: `${c.productId}-${c.variantId || "default"}`,
                  name: c.variantName ? `${c.name} (${c.variantName})` : c.name,
                  unitPrice: c.price,
                  quantity: c.quantity,
                }))}
                productSubtotal={activeCalc ? activeCalc.productSubtotal : cartSubtotal}
                promoCode={activeCalc?.promoCode}
                promoDiscount={activeCalc?.promoDiscount || 0}
                deliveryFee={deliveryFee}
                deliveryFeeConfigured={deliveryFeeConfigured}
                deliveryFeeLabel={deliveryFeeLabel}
                freeThreshold={deliverySettings.freeDeliveryThreshold}
                serverVerified={Boolean(activeCalc)}
                promoSlot={
                  <div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input
                        type="text"
                        data-testid="promo-input"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Промо код оруулах..."
                        style={{
                          flex: 1,
                          minWidth: 0,
                          height: 38,
                          padding: "0 12px",
                          borderRadius: 999,
                          border: "1px solid rgba(255,255,255,0.22)",
                          background: "rgba(255,255,255,0.08)",
                          color: "#ffffff",
                          fontSize: 13,
                        }}
                      />
                      <button
                        type="button"
                        data-testid="promo-apply"
                        onClick={() => setAppliedPromo(promoInput.trim())}
                        style={{
                          height: 38,
                          paddingInline: 14,
                          borderRadius: 999,
                          border: "1px solid rgba(212,177,140,0.4)",
                          background: "rgba(212,177,140,0.16)",
                          color: "#ffffff",
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                        }}
                      >
                        <Tag size={12} /> Хэрэглэх
                      </button>
                    </div>
                    {activeCalc?.promoError && (
                      <div data-testid="promo-error" style={{ color: "#fda4af", fontSize: 12, marginTop: 6 }}>
                        {activeCalc.promoError}
                      </div>
                    )}
                  </div>
                }
                footerSlot={
                  <Link href="/checkout" className="wy-btn wy-btn-primary" style={{ width: "100%" }}>
                    Захиалга баталгаажуулах <ArrowRight size={15} />
                  </Link>
                }
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
