"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { CATALOG } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";
import { ProductCard } from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const products = CATALOG.products.filter((p) => wishlist.includes(p.id));

  return (
    <section className="wy-section" style={{ paddingTop: 34 }}>
      <div className="wy-container">
        <div style={{ marginBottom: 26 }}>
          <div className="wy-eyebrow">WISHLIST</div>
          <h1 className="wy-serif" style={{ fontSize: "clamp(32px, 4vw, 48px)", margin: "6px 0 0" }}>
            Хадгалсан бүтээгдэхүүнүүд
          </h1>
        </div>
        {products.length === 0 ? (
          <div className="wy-card" style={{ padding: "56px 24px", textAlign: "center" }}>
            <Heart size={40} strokeWidth={1.3} style={{ color: "var(--rose-muted)", marginBottom: 12 }} />
            <h2 className="wy-serif" style={{ fontSize: 28, margin: "0 0 8px" }}>Хадгалсан бүтээгдэхүүн алга байна</h2>
            <p style={{ color: "var(--ink-muted)", fontSize: 14, marginBottom: 22 }}>
              Таалагдсан бүтээгдэхүүнийхээ зүрх товчийг дарж хадгалаарай.
            </p>
            <Link href="/products" className="wy-btn wy-btn-primary">
              Каталог үзэх <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="wy-grid-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
