"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Heart, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { formatMnt } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";
import type { Product, ProductVariant } from "@/lib/types";

export function ProductDetailClient({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [selectedImage, setSelectedImage] = useState(product.images[0] || product.thumbnail);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    product.variants.find((v) => v.inStock) || product.variants[0]
  );
  const [qty, setQty] = useState(1);

  const saved = isWishlisted(product.id);
  const activePrice = selectedVariant ? selectedVariant.price : product.price;
  const maxStock = selectedVariant
    ? Math.max(0, selectedVariant.stock)
    : product.hasInventory
    ? Math.max(0, product.stock)
    : 25;
  const canBuy = selectedVariant ? selectedVariant.inStock : product.inStock;

  return (
    <div className="wy-grid-2" style={{ gap: 36, alignItems: "start" }}>
      {/* Gallery */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div
          className="wy-card"
          style={{
            aspectRatio: "1 / 1",
            background: "linear-gradient(180deg, #fcf9f7 0%, #f5ece7 100%)",
            padding: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            src={selectedImage}
            alt={product.name}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>

        {product.images.length > 1 && (
          <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
            {product.images.map((img, i) => (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setSelectedImage(img)}
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 12,
                  border:
                    selectedImage === img
                      ? "2px solid var(--burgundy)"
                      : "1px solid var(--border-subtle)",
                  background: "#ffffff",
                  padding: 6,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <img src={img} alt={`${product.name} ${i + 1}`} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info & Shade Selector */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Link href={`/products?category=${product.categorySlug}`} className="wy-eyebrow">
              {product.categoryEnLabel} / {product.categoryLabel}
            </Link>
            {product.subCategoryLabel && (
              <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>· {product.subCategoryLabel}</span>
            )}
          </div>
          <h1 className="wy-serif" style={{ fontSize: "clamp(30px, 3.8vw, 44px)", margin: "8px 0 8px" }}>
            {product.name}
          </h1>
          <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>SKU: {product.sku}</div>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <strong className="wy-serif" style={{ fontSize: 34, color: "var(--burgundy)" }}>
            {formatMnt(activePrice)}
          </strong>
          {product.compareAtPrice && product.compareAtPrice > activePrice && (
            <>
              <span style={{ fontSize: 18, color: "var(--ink-muted)", textDecoration: "line-through" }}>
                {formatMnt(product.compareAtPrice)}
              </span>
              <span
                style={{
                  padding: "4px 10px",
                  borderRadius: 999,
                  background: "var(--crimson)",
                  color: "#ffffff",
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                -{product.discountPercent}%
              </span>
            </>
          )}
        </div>

        <div style={{ fontSize: 13.5, fontWeight: 700, color: canBuy ? "var(--emerald)" : "var(--danger)" }}>
          {canBuy
            ? product.hasInventory
              ? `Бэлэн байна (${maxStock} ширхэг)`
              : "Бэлэн байна"
            : "Одоогоор дууссан"}
        </div>

        {/* Shade / Variant Swatch Selector */}
        {product.variants.length > 0 && (
          <div className="wy-card" style={{ padding: 16 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 10 }}>
              Өнгө / Сонголт:{" "}
              <span style={{ color: "var(--burgundy)" }}>{selectedVariant?.name}</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {product.variants.map((v) => {
                const active = selectedVariant?.id === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={!v.inStock}
                    onClick={() => {
                      setSelectedVariant(v);
                      setQty(1);
                    }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 7,
                      padding: "7px 12px",
                      borderRadius: 999,
                      border: active ? "2px solid var(--burgundy)" : "1px solid var(--border-strong)",
                      background: active ? "rgba(109, 22, 46, 0.08)" : "#ffffff",
                      opacity: v.inStock ? 1 : 0.45,
                      cursor: v.inStock ? "pointer" : "not-allowed",
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    <span
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 999,
                        background: v.colorHex,
                        border: "1px solid rgba(0,0,0,0.18)",
                        display: "grid",
                        placeItems: "center",
                        color: "#ffffff",
                      }}
                    >
                      {active && <Check size={10} />}
                    </span>
                    <span>{v.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quantity + Add to Cart */}
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", border: "1px solid var(--border-strong)", borderRadius: 999, background: "#ffffff" }}>
            <button
              type="button"
              aria-label="Тоо багасгах"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              style={{ width: 42, height: 42, border: "none", background: "transparent", cursor: "pointer", display: "grid", placeItems: "center" }}
            >
              <Minus size={15} />
            </button>
            <span style={{ minWidth: 36, textAlign: "center", fontWeight: 700, fontSize: 15 }}>
              {qty}
            </span>
            <button
              type="button"
              aria-label="Тоо нэмэх"
              disabled={!canBuy || qty >= maxStock}
              onClick={() => setQty((q) => Math.min(maxStock, q + 1))}
              style={{ width: 42, height: 42, border: "none", background: "transparent", cursor: "pointer", display: "grid", placeItems: "center" }}
            >
              <Plus size={15} />
            </button>
          </div>

          <button
            type="button"
            disabled={!canBuy}
            onClick={() => addToCart(product, qty, selectedVariant)}
            className="wy-btn wy-btn-primary"
            style={{ flex: 1, minWidth: 200 }}
          >
            <ShoppingBag size={16} />
            {canBuy ? `Сагсанд нэмэх · ${formatMnt(activePrice * qty)}` : "Дууссан"}
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id, product.name)}
            aria-label="Хадгалах"
            className="wy-orb-btn"
            style={{
              width: 44,
              height: 44,
              background: saved ? "var(--burgundy)" : "#ffffff",
              color: saved ? "#ffffff" : "var(--obsidian)",
            }}
          >
            <Heart size={17} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>

        {/* Description */}
        {product.description && (
          <div className="wy-card" style={{ padding: 20 }}>
            <div className="wy-eyebrow" style={{ marginBottom: 8 }}>Бүтээгдэхүүний тайлбар & хэрэглээ</div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.75, color: "var(--ink-muted)", whiteSpace: "pre-line" }}>
              {product.description}
            </p>
          </div>
        )}

        {/* Official Delivery, Payment, Return Summary */}
        <div className="wy-card" style={{ padding: 18, background: "var(--ivory-soft)", display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <Truck size={16} style={{ color: "var(--burgundy)", flexShrink: 0 }} />
            <span>Стандарт хүргэлт 72 цагийн дотор (тухайн өдрийн хүргэлт нэмэлт төлбөртэй).</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <ShieldCheck size={16} style={{ color: "var(--burgundy)", flexShrink: 0 }} />
            <span>100% төлбөрөөр баталгаажна · Storepay & Pocket Zero дэмжинэ.</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <RotateCcw size={16} style={{ color: "var(--burgundy)", flexShrink: 0 }} />
            <span>Хүлээн авснаас 24 цагийн дотор задлаагүй бүтээгдэхүүн буцаах боломжтой.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
