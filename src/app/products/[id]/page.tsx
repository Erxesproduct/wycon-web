import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATALOG, getProductById, getRelatedProducts } from "@/lib/catalog";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductCard } from "@/components/ProductCard";

export function generateStaticParams() {
  // Pre-render top 60 featured/bestseller/newest products; remaining 600+ render dynamically on demand (fast build!)
  return CATALOG.products.slice(0, 60).map((p) => ({ id: String(p.id) }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getProductById(Number(id));
  if (!product) notFound();

  const related = getRelatedProducts(product, 4);

  return (
    <section className="wy-section" style={{ paddingTop: 32 }}>
      <div className="wy-container">
        <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginBottom: 20, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/">Нүүр</Link>
          <span>/</span>
          <Link href={`/products?category=${product.categorySlug}`}>{product.categoryLabel}</Link>
          <span>/</span>
          <span style={{ color: "var(--ink)", fontWeight: 600 }}>{product.name}</span>
        </div>

        <ProductDetailClient product={product} />

        {related.length > 0 && (
          <div style={{ marginTop: 64 }}>
            <div className="wy-eyebrow">ТӨСТЭЙ БҮТЭЭГДЭХҮҮНҮҮД</div>
            <h2 className="wy-serif" style={{ fontSize: 32, margin: "6px 0 22px" }}>
              Танд таалагдаж магадгүй
            </h2>
            <div className="wy-grid-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
