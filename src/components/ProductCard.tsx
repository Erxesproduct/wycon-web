"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { formatMnt } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  badgeText?: string;
}

export function ProductCard({ product, badgeText }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const saved = isWishlisted(product.id);

  return (
    <article className="wy-product-card">
      <div className="wy-product-media">
        <Link
          href={`/products/${product.id}`}
          style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <img src={product.thumbnail} alt={product.name} loading="lazy" />
        </Link>

        <div style={{ position: "absolute", top: 10, left: 10, display: "flex", flexDirection: "column", gap: 5 }}>
          {product.discountPercent > 0 && (
            <span
              style={{
                padding: "4px 9px",
                borderRadius: 999,
                background: "var(--crimson)",
                color: "#ffffff",
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              -{product.discountPercent}%
            </span>
          )}
          {badgeText && (
            <span
              style={{
                padding: "4px 9px",
                borderRadius: 999,
                background: "var(--obsidian)",
                color: "var(--champagne)",
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: "0.06em",
              }}
            >
              {badgeText}
            </span>
          )}
          {!product.inStock && (
            <span
              style={{
                padding: "4px 9px",
                borderRadius: 999,
                background: "rgba(29, 22, 25, 0.78)",
                color: "#ffffff",
                fontSize: 10.5,
                fontWeight: 700,
              }}
            >
              Дууссан
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id, product.name)}
          aria-label={saved ? "Хадгалсан жагсаалтаас хасах" : "Хадгалах"}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            width: 34,
            height: 34,
            borderRadius: 999,
            border: "1px solid var(--border-subtle)",
            background: saved ? "var(--burgundy)" : "rgba(255,255,255,0.9)",
            color: saved ? "#ffffff" : "var(--charcoal)",
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
          }}
        >
          <Heart size={15} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="wy-product-body">
        <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--burgundy)" }}>
          {product.subCategoryLabel || product.categoryLabel}
        </div>

        <Link href={`/products/${product.id}`} className="wy-product-title">
          {product.name}
        </Link>

        {product.variants.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 8 }}>
            {product.variants.slice(0, 5).map((v) => (
              <span
                key={v.id}
                title={v.name}
                style={{
                  width: 13,
                  height: 13,
                  borderRadius: 999,
                  background: v.colorHex,
                  border: "1px solid rgba(0,0,0,0.16)",
                }}
              />
            ))}
            {product.variants.length > 5 && (
              <span style={{ fontSize: 11, color: "var(--ink-muted)" }}>
                +{product.variants.length - 5}
              </span>
            )}
          </div>
        )}

        <div style={{ marginTop: "auto", paddingTop: 6, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
            <strong style={{ fontSize: 16, fontWeight: 700, color: "var(--obsidian)" }}>
              {formatMnt(product.price)}
            </strong>
            {product.compareAtPrice && (
              <span style={{ fontSize: 12.5, color: "var(--ink-muted)", textDecoration: "line-through" }}>
                {formatMnt(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => addToCart(product, 1, product.variants[0])}
            className="wy-btn wy-btn-dark"
            style={{ width: "100%", minHeight: 38, padding: "8px 12px", fontSize: 11.5 }}
          >
            <ShoppingBag size={13} />
            {product.inStock ? "Сагсанд нэмэх" : "Дууссан"}
          </button>
        </div>
      </div>
    </article>
  );
}
