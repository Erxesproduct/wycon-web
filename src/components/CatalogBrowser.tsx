"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CATALOG } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

type SortMode = "newest" | "price_asc" | "price_desc" | "popular" | "sale";

function CatalogBrowserInner({
  initialCat,
  initialSub,
  initialSort,
}: {
  initialCat: string;
  initialSub: string;
  initialSort: SortMode;
}) {
  const router = useRouter();
  const [category, setCategory] = useState(initialCat);
  const [subCategory, setSubCategory] = useState(initialSub);
  const [sortBy, setSortBy] = useState<SortMode>(initialSort);
  const [priceRange, setPriceRange] = useState("all");
  const [onlyInStock, setOnlyInStock] = useState(true);
  const [onlySale, setOnlySale] = useState(initialSort === "sale");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const selectedCatObj = CATALOG.categories.find((c) => c.slug === category);

  const syncUrl = (nextCat: string, nextSub: string, nextSort: SortMode) => {
    const params = new URLSearchParams();
    if (nextCat !== "all") params.set("category", nextCat);
    if (nextSub) params.set("sub", nextSub);
    if (nextSort !== "newest") params.set("sort", nextSort);
    const qs = params.toString();
    router.replace(qs ? `/products?${qs}` : "/products", { scroll: false });
  };

  const handleCatChange = (nextCat: string) => {
    setCategory(nextCat);
    setSubCategory("");
    setPage(1);
    syncUrl(nextCat, "", sortBy);
  };

  const handleSubChange = (nextSub: string) => {
    setSubCategory(nextSub);
    setPage(1);
    syncUrl(category, nextSub, sortBy);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = CATALOG.products.filter((p) => {
      if (category !== "all" && p.categorySlug !== category) return false;
      if (subCategory && p.subCategorySlug !== subCategory) return false;
      if (onlyInStock && !p.inStock) return false;
      if (onlySale && p.discountPercent <= 0) return false;
      if (priceRange === "under_40k" && p.price >= 40000) return false;
      if (priceRange === "40k_100k" && (p.price < 40000 || p.price > 100000)) return false;
      if (priceRange === "over_100k" && p.price <= 100000) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.categoryLabel.toLowerCase().includes(q) &&
        !p.subCategoryLabel.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price_asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price_desc") return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === "popular") return [...list].sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller) || b.id - a.id);
    if (sortBy === "sale") return [...list].sort((a, b) => b.discountPercent - a.discountPercent);
    return list;
  }, [category, subCategory, onlyInStock, onlySale, priceRange, query, sortBy]);

  const PAGE_SIZE = 24;
  const visible = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = visible.length < filtered.length;

  const clearAll = () => {
    setCategory("all");
    setSubCategory("");
    setSortBy("newest");
    setPriceRange("all");
    setOnlySale(false);
    setQuery("");
    setPage(1);
    router.replace("/products", { scroll: false });
  };

  return (
    <div>
      {/* Category quick chips */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
        <button
          type="button"
          onClick={() => handleCatChange("all")}
          style={{
            padding: "8px 16px",
            borderRadius: 999,
            border: category === "all" ? "none" : "1px solid var(--border-strong)",
            background: category === "all" ? "var(--burgundy)" : "#ffffff",
            color: category === "all" ? "#ffffff" : "var(--ink)",
            fontSize: 12.5,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Бүгд ({CATALOG.stats.totalProducts})
        </button>
        {CATALOG.categories.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => handleCatChange(c.slug)}
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              border: category === c.slug ? "none" : "1px solid var(--border-strong)",
              background: category === c.slug ? "var(--burgundy)" : "#ffffff",
              color: category === c.slug ? "#ffffff" : "var(--ink)",
              fontSize: 12.5,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {c.mnName} ({c.inStockCount})
          </button>
        ))}
      </div>

      {/* Subcategory chips when a main category is selected */}
      {selectedCatObj && selectedCatObj.subcategories.length > 0 && (
        <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 18 }}>
          <button
            type="button"
            onClick={() => handleSubChange("")}
            style={{
              padding: "6px 13px",
              borderRadius: 999,
              border: "1px solid var(--border-subtle)",
              background: !subCategory ? "var(--obsidian)" : "var(--ivory-soft)",
              color: !subCategory ? "#ffffff" : "var(--charcoal)",
              fontSize: 11.5,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Бүх дэд ангилал
          </button>
          {selectedCatObj.subcategories.map((sub) => (
            <button
              key={sub.slug}
              type="button"
              onClick={() => handleSubChange(sub.slug)}
              style={{
                padding: "6px 13px",
                borderRadius: 999,
                border: "1px solid var(--border-subtle)",
                background: subCategory === sub.slug ? "var(--obsidian)" : "var(--ivory-soft)",
                color: subCategory === sub.slug ? "#ffffff" : "var(--charcoal)",
                fontSize: 11.5,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {sub.name} ({sub.inStockCount})
            </button>
          ))}
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="wy-card" style={{ padding: 18, marginBottom: 26, display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="wy-filter-grid">
          <div className="wy-filter-search" style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label htmlFor="wy-search" style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--ink-muted)" }}>
              Хайлт
            </label>
            <div style={{ position: "relative" }}>
              <Search size={16} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--burgundy)" }} />
              <input
                id="wy-search"
                type="text"
                className="wy-input"
                style={{ paddingLeft: 38 }}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Нэр, өнгө эсвэл төрлөөр хайх..."
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label htmlFor="wy-cat" style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--ink-muted)" }}>
              Ангилал
            </label>
            <select id="wy-cat" className="wy-select" value={category} onChange={(e) => handleCatChange(e.target.value)}>
              <option value="all">Бүх ангилал</option>
              {CATALOG.categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.mnName} ({c.inStockCount})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label htmlFor="wy-price" style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--ink-muted)" }}>
              Үнийн муж
            </label>
            <select
              id="wy-price"
              className="wy-select"
              value={priceRange}
              onChange={(e) => {
                setPriceRange(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">Бүх үнэ</option>
              <option value="under_40k">40,000₮ хүртэл</option>
              <option value="40k_100k">40,000₮ – 100,000₮</option>
              <option value="over_100k">100,000₮-өөс дээш</option>
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label htmlFor="wy-sort" style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--ink-muted)" }}>
              Эрэмбэлэх
            </label>
            <select
              id="wy-sort"
              className="wy-select"
              value={sortBy}
              onChange={(e) => {
                const next = e.target.value as SortMode;
                setSortBy(next);
                syncUrl(category, subCategory, next);
              }}
            >
              <option value="newest">Шинэ нь эхэнд</option>
              <option value="popular">Шилдэг борлуулалттай</option>
              <option value="price_asc">Үнэ: Бага → Их</option>
              <option value="price_desc">Үнэ: Их → Бага</option>
              <option value="sale">Хямдралтай</option>
            </select>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, paddingTop: 8, borderTop: "1px solid var(--border-subtle)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              <input type="checkbox" checked={onlyInStock} onChange={(e) => setOnlyInStock(e.target.checked)} style={{ accentColor: "var(--burgundy)", width: 16, height: 16 }} />
              <span>Зөвхөн бэлэн</span>
            </label>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              <input type="checkbox" checked={onlySale} onChange={(e) => setOnlySale(e.target.checked)} style={{ accentColor: "var(--burgundy)", width: 16, height: 16 }} />
              <span>Хямдралтай ({CATALOG.stats.onSaleProducts})</span>
            </label>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 13, color: "var(--ink-muted)", display: "inline-flex", alignItems: "center", gap: 5 }}>
              <SlidersHorizontal size={13} />
              <strong>{filtered.length}</strong> бүтээгдэхүүн
            </span>
            {(category !== "all" || subCategory || priceRange !== "all" || onlySale || query) && (
              <button
                type="button"
                onClick={clearAll}
                style={{ border: "none", background: "transparent", color: "var(--burgundy)", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}
              >
                <X size={13} /> Цэвэрлэх
              </button>
            )}
          </div>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="wy-card" style={{ padding: "54px 20px", textAlign: "center" }}>
          <h3 className="wy-serif" style={{ fontSize: 28, margin: "0 0 8px" }}>Тохирох бүтээгдэхүүн олдсонгүй</h3>
          <p style={{ color: "var(--ink-muted)", fontSize: 14, marginBottom: 18 }}>
            Шүүлтүүрээ цэвэрлэх эсвэл дууссан бүтээгдэхүүнүүдийг оролцуулан шалгаарай.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
            {onlyInStock && (
              <button type="button" className="wy-btn wy-btn-outline" onClick={() => setOnlyInStock(false)}>
                Дууссан бүтээгдэхүүнийг харах
              </button>
            )}
            <button type="button" className="wy-btn wy-btn-primary" onClick={clearAll}>
              Шүүлтүүр цэвэрлэх
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="wy-grid-4">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {hasMore && (
            <div style={{ marginTop: 32, textAlign: "center" }}>
              <button
                type="button"
                className="wy-btn wy-btn-outline"
                onClick={() => setPage((pg) => pg + 1)}
              >
                Илүү ихийг үзэх ({visible.length} / {filtered.length})
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function CatalogBrowser() {
  const searchParams = useSearchParams();
  const urlCat = searchParams.get("category") || "all";
  const urlSub = searchParams.get("sub") || "";
  const rawSort = searchParams.get("sort") || "newest";
  const urlSort: SortMode =
    rawSort === "price_asc" || rawSort === "price_desc" || rawSort === "popular" || rawSort === "sale"
      ? rawSort
      : "newest";

  return (
    <CatalogBrowserInner
      key={`${urlCat}:${urlSub}:${urlSort}`}
      initialCat={urlCat}
      initialSub={urlSub}
      initialSort={urlSort}
    />
  );
}
