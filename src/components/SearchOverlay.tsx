"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { CATALOG, formatMnt } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";

export function SearchOverlay() {
  const { isSearchOpen, closeSearch } = useStore();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return CATALOG.products.filter((p) => p.inStock && p.isBestseller).slice(0, 8);
    }
    return CATALOG.products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.subCategoryLabel.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    ).slice(0, 12);
  }, [query]);

  if (!isSearchOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 95,
        background: "rgba(21, 17, 19, 0.72)",
        backdropFilter: "blur(6px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        padding: "76px 16px 24px",
        overflowY: "auto",
      }}
      onClick={closeSearch}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(760px, 100%)",
          background: "var(--ivory)",
          borderRadius: "20px 34px 20px 34px",
          padding: 22,
          boxShadow: "0 28px 68px rgba(0,0,0,0.34)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <div style={{ position: "relative", flex: 1 }}>
            <Search size={17} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--burgundy)" }} />
            <input
              type="text"
              autoFocus
              className="wy-input"
              style={{ paddingLeft: 42, borderRadius: 999 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Уруулын будаг, суурь крем, тень, сормуус хайх..."
            />
          </div>
          <button
            type="button"
            className="wy-orb-btn"
            onClick={closeSearch}
            aria-label="Хайлт хаах"
          >
            <X size={17} />
          </button>
        </div>

        <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--ink-muted)", marginBottom: 10 }}>
          {query.trim() ? `Илэрц (${results.length})` : "Эрэлттэй бүтээгдэхүүнүүд"}
        </div>

        {results.length === 0 ? (
          <div style={{ padding: "28px 12px", textAlign: "center", color: "var(--ink-muted)", fontSize: 14 }}>
            Тохирох бүтээгдэхүүн олдсонгүй.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 10, maxHeight: "60vh", overflowY: "auto" }}>
            {results.map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.id}`}
                onClick={closeSearch}
                style={{
                  display: "grid",
                  gridTemplateColumns: "54px minmax(0, 1fr)",
                  gap: 10,
                  padding: 10,
                  borderRadius: 12,
                  background: "#ffffff",
                  border: "1px solid var(--border-subtle)",
                  alignItems: "center",
                }}
              >
                <img src={p.thumbnail} alt={p.name} style={{ width: 54, height: 54, objectFit: "contain", borderRadius: 8, background: "var(--ivory)", padding: 4 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {p.name}
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--burgundy)", marginTop: 2 }}>
                    {formatMnt(p.price)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
