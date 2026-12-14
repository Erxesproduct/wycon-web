import React, { Suspense } from "react";
import { CATALOG } from "@/lib/catalog";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export const metadata = {
  title: "Бүх бүтээгдэхүүн — WYCON Cosmetics Mongolia",
  description: "WYCON Cosmetics Mongolia албан ёсны 664 бүтээгдэхүүн, ангилал, дэд ангилал болон үнийн жагсаалт.",
};

export default function ProductsPage() {
  return (
    <section className="wy-section" style={{ paddingTop: 34 }}>
      <div className="wy-container">
        <div style={{ marginBottom: 24, maxWidth: 680 }}>
          <div className="wy-eyebrow">
            WYCON CATALOG · {CATALOG.stats.inStockProducts} БЭЛЭН / {CATALOG.stats.totalProducts} НИЙТ
          </div>
          <h1 className="wy-serif" style={{ fontSize: "clamp(34px, 4.2vw, 52px)", margin: "6px 0 8px" }}>
            Гоо сайхны каталог
          </h1>
          <p style={{ margin: 0, fontSize: 14.5, color: "var(--ink-muted)" }}>
            Италийн WYCON Cosmetics-ийн нүүр будалт, нүд, уруул, арьс арчилгаа, дагалдах хэрэгсэл болон бэлгийн бүрэн цуглуулга.
          </p>
        </div>

        <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Каталог ачаалж байна...</div>}>
          <CatalogBrowser />
        </Suspense>
      </div>
    </section>
  );
}
