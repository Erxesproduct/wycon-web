"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatMnt } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";
import { OrderCalculationCard } from "./OrderCalculationCard";

export function CartDrawer() {
  const { cart, cartSubtotal, deliverySettings, isCartOpen, closeCart, updateCartQty, removeFromCart } = useStore();

  useEffect(() => {
    if (!isCartOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const hasFree =
    deliverySettings.freeDeliveryThreshold !== null &&
    cartSubtotal >= deliverySettings.freeDeliveryThreshold;
  const deliveryFeeConfigured = hasFree || deliverySettings.standardFee !== null;
  const deliveryFee = hasFree ? 0 : deliverySettings.standardFee ?? 0;
  const deliveryFeeLabel = hasFree
    ? "Үнэгүй (0₮)"
    : deliverySettings.standardFee !== null
    ? formatMnt(deliverySettings.standardFee)
    : "Тохируулсан нөхцөлөөр (72 цаг)";
  const finalTotal = cartSubtotal + (deliveryFeeConfigured ? deliveryFee : 0);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        background: "rgba(21, 17, 19, 0.62)",
        display: "flex",
        justifyContent: "flex-end",
      }}
      onClick={closeCart}
    >
      <aside
        aria-label="Худалдан авалтын сагс"
        data-testid="cart-drawer"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(460px, 100vw)",
          height: "100dvh",
          maxHeight: "100dvh",
          background: "var(--ivory)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "-20px 0 54px rgba(21, 17, 19, 0.3)",
        }}
      >
        <div
          style={{
            flexShrink: 0,
            padding: "16px 18px",
            background: "linear-gradient(120deg, var(--obsidian) 0%, var(--burgundy-deep) 100%)",
            color: "#ffffff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div className="wy-eyebrow" style={{ color: "var(--champagne)" }}>WYCON Shopping Bag</div>
            <h2 className="wy-serif" style={{ margin: "2px 0 0", fontSize: 24 }}>
              Таны сагс ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Сагс хаах"
            style={{
              width: 38,
              height: 38,
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.22)",
              background: "rgba(255,255,255,0.08)",
              color: "#ffffff",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div
          data-testid="cart-drawer-scroll"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            overscrollBehavior: "contain",
            WebkitOverflowScrolling: "touch",
            padding: "16px 16px 20px",
          }}
        >
          {cart.length === 0 ? (
            <div style={{ textAlign: "center", paddingBlock: 56 }}>
              <ShoppingBag size={40} strokeWidth={1.3} style={{ color: "var(--rose-muted)", margin: "0 auto 12px" }} />
              <div className="wy-serif" style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>
                Таны сагс хоосон байна
              </div>
              <p style={{ fontSize: 13.5, color: "var(--ink-muted)", marginBottom: 20 }}>
                Италийн WYCON гоо сайхны цуглуулгаас сонголтоо хийгээрэй.
              </p>
              <Link href="/products" className="wy-btn wy-btn-primary" onClick={closeCart}>
                Бүтээгдэхүүн үзэх
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId || ""}`}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "68px minmax(0, 1fr)",
                    gap: 12,
                    padding: 12,
                    borderRadius: 14,
                    background: "#ffffff",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <Link
                    href={`/products/${item.productId}`}
                    onClick={closeCart}
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 10,
                      background: "var(--ivory)",
                      padding: 6,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <img src={item.image} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                  </Link>

                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--burgundy)", textTransform: "uppercase" }}>
                      {item.categoryLabel}
                    </div>
                    <Link
                      href={`/products/${item.productId}`}
                      onClick={closeCart}
                      style={{ fontSize: 13.5, fontWeight: 700, display: "block", marginBottom: 2 }}
                    >
                      {item.name}
                    </Link>
                    {item.variantName && (
                      <div style={{ fontSize: 12, color: "var(--ink-muted)", marginBottom: 4 }}>
                        Өнгө: {item.variantName}
                      </div>
                    )}
                    <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>
                      {formatMnt(item.price * item.quantity)}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                      <div style={{ display: "inline-flex", alignItems: "center", border: "1px solid var(--border-subtle)", borderRadius: 999, background: "var(--ivory)" }}>
                        <button
                          type="button"
                          aria-label="Тоо багасгах"
                          onClick={() => updateCartQty(item.productId, item.quantity - 1, item.variantId)}
                          style={{ width: 30, height: 30, border: "none", background: "transparent", cursor: "pointer", display: "grid", placeItems: "center" }}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ minWidth: 26, textAlign: "center", fontSize: 13, fontWeight: 700 }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Тоо нэмэх"
                          onClick={() => updateCartQty(item.productId, item.quantity + 1, item.variantId)}
                          style={{ width: 30, height: 30, border: "none", background: "transparent", cursor: "pointer", display: "grid", placeItems: "center" }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <button
                        type="button"
                        aria-label="Сагснаас устгах"
                        onClick={() => removeFromCart(item.productId, item.variantId)}
                        style={{ border: "none", background: "transparent", color: "var(--ink-muted)", cursor: "pointer", padding: 6 }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div style={{ marginTop: 4 }}>
                <OrderCalculationCard
                  title="Захиалгын тооцоолол"
                  items={[]}
                  productSubtotal={cartSubtotal}
                  deliveryFee={deliveryFee}
                  deliveryFeeConfigured={deliveryFeeConfigured}
                  deliveryFeeLabel={deliveryFeeLabel}
                  freeThreshold={deliverySettings.freeDeliveryThreshold}
                />
              </div>
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div
            data-testid="cart-drawer-footer"
            style={{
              flexShrink: 0,
              padding: "12px 16px calc(14px + env(safe-area-inset-bottom, 0px))",
              borderTop: "1px solid var(--border-subtle)",
              background: "#ffffff",
              boxShadow: "0 -8px 24px rgba(67, 12, 28, 0.08)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10, gap: 10 }}>
              <span style={{ fontSize: 12.5, color: "var(--ink-muted)", fontWeight: 600 }}>Нийт төлөх</span>
              <strong className="wy-serif" style={{ fontSize: 22, color: "var(--obsidian)" }}>
                {formatMnt(finalTotal)}
              </strong>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.35fr", gap: 8 }}>
              <Link
                href="/cart"
                className="wy-btn wy-btn-outline"
                style={{ width: "100%", paddingInline: 10, fontSize: 11.5 }}
                onClick={closeCart}
              >
                Сагс үзэх
              </Link>
              <Link
                href="/checkout"
                data-testid="cart-drawer-checkout"
                className="wy-btn wy-btn-primary"
                style={{ width: "100%", paddingInline: 12, fontSize: 12 }}
                onClick={closeCart}
              >
                Захиалга хийх <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
