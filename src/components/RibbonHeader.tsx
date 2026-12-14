"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { CATALOG, formatMnt } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";

export function RibbonHeader() {
  const pathname = usePathname();
  const { cartCount, wishlist, campaignSettings, openCart, openSearch } = useStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [activeMegaSlug, setActiveMegaSlug] = useState(CATALOG.categories[0]?.slug || "face");
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setIsScrolled((window.scrollY || 0) > 40);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const scheduleCloseMega = () => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setMegaOpen(false), 180);
  };

  const openMega = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMegaOpen(true);
  };

  const activeCategory =
    CATALOG.categories.find((c) => c.slug === activeMegaSlug) || CATALOG.categories[0];
  const spotlightProduct =
    CATALOG.products.find((p) => p.categorySlug === activeCategory?.slug && p.inStock) ||
    CATALOG.products.find((p) => p.inStock);

  return (
    <>
      <header className="wy-header-wrap" data-scrolled={isScrolled ? "true" : "false"}>
        {/* Slim Campaign Strip (collapses smoothly on scroll) */}
        <div className="wy-promo-strip">{campaignSettings.promoStripText}</div>

        {/* Floating Sculpted Beauty Ribbon */}
        <div className="wy-ribbon-stage">
          <div
            className="wy-ribbon-shell"
            onMouseLeave={scheduleCloseMega}
          >
            <Link href="/" className="wy-brand" onClick={() => setMobileOpen(false)}>
              <span className="wy-brand-word">WYCON</span>
              <span className="wy-brand-sub">MILANO · MONGOLIA</span>
            </Link>

            <nav className="wy-nav-links" aria-label="Үндсэн цэс">
              <Link
                href="/"
                className="wy-nav-item"
                data-active={pathname === "/" ? "true" : "false"}
              >
                НҮҮР
              </Link>

              <Link
                href="/products"
                className="wy-nav-item"
                data-active={pathname.startsWith("/products") ? "true" : "false"}
                onMouseEnter={openMega}
                onFocus={openMega}
                onClick={() => setMegaOpen(false)}
              >
                БҮТЭЭГДЭХҮҮН
                <ChevronDown
                  size={13}
                  style={{
                    transform: megaOpen ? "rotate(180deg)" : "none",
                    transition: "transform 0.2s ease",
                  }}
                />
              </Link>

              <Link
                href="/videos"
                className="wy-nav-item"
                data-active={pathname === "/videos" ? "true" : "false"}
              >
                БИЧЛЭГ
              </Link>

              <Link
                href="/articles"
                className="wy-nav-item"
                data-active={pathname.startsWith("/articles") ? "true" : "false"}
              >
                НИЙТЛЭЛ
              </Link>

              <Link
                href="/about"
                className="wy-nav-item"
                data-active={pathname === "/about" ? "true" : "false"}
              >
                БИДНИЙ ТУХАЙ
              </Link>
            </nav>

            <div className="wy-ribbon-actions">
              <button
                type="button"
                className="wy-orb-btn"
                onClick={openSearch}
                aria-label="Бүтээгдэхүүн хайх"
              >
                <Search size={16} />
              </button>

              <Link
                href="/wishlist"
                className="wy-orb-btn wy-hide-mobile"
                aria-label="Хадгалсан бүтээгдэхүүн"
              >
                <Heart size={16} />
                {wishlist.length > 0 && <span className="wy-orb-badge">{wishlist.length}</span>}
              </Link>

              <Link
                href="/orders"
                className="wy-orb-btn wy-hide-mobile"
                aria-label="Захиалгууд ба бүртгэл"
              >
                <User size={16} />
              </Link>

              <button
                type="button"
                className="wy-orb-btn wy-orb-bag"
                onClick={openCart}
                aria-label="Сагс нээх"
              >
                <ShoppingBag size={16} />
                {cartCount > 0 && <span className="wy-orb-badge">{cartCount}</span>}
              </button>

              {/* Signature Circular WYCON Ribbon Trigger on Mobile */}
              <button
                type="button"
                className="wy-mobile-orb"
                onClick={() => setMobileOpen((o) => !o)}
                aria-label={mobileOpen ? "Цэс хаах" : "Цэс нээх"}
              >
                {mobileOpen ? (
                  <X size={18} />
                ) : (
                  <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
                    <path d="M1.5 2.5C5.5 0.8 12.5 4.2 16.5 2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M3 7.2C7 5.8 11 8.6 15 7.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M1.5 11.8C5.5 10.2 12.5 13.2 16.5 11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                )}
              </button>
            </div>

            {/* Interactive Sculpted Editorial Mega Menu */}
            {megaOpen && activeCategory && (
              <div
                className="wy-mega-panel"
                onMouseEnter={openMega}
                onMouseLeave={scheduleCloseMega}
              >
                {/* Left: 6 Main Categories */}
                <div style={{ display: "flex", flexDirection: "column", gap: 4, borderRight: "1px solid var(--border-subtle)", paddingRight: 16 }}>
                  <div className="wy-eyebrow" style={{ marginBottom: 6, paddingLeft: 12 }}>
                    Ангилал ({CATALOG.stats.totalProducts})
                  </div>
                  {CATALOG.categories.map((cat) => (
                    <button
                      key={cat.slug}
                      type="button"
                      className="wy-mega-cat-btn"
                      data-active={activeCategory.slug === cat.slug ? "true" : "false"}
                      onMouseEnter={() => setActiveMegaSlug(cat.slug)}
                      onFocus={() => setActiveMegaSlug(cat.slug)}
                      onClick={() => setActiveMegaSlug(cat.slug)}
                    >
                      <span>{cat.mnName}</span>
                      <span style={{ fontSize: 11.5, opacity: 0.72 }}>{cat.inStockCount}</span>
                    </button>
                  ))}
                </div>

                {/* Center: Subcategories & Shortcuts */}
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
                  <div>
                    <div className="wy-eyebrow">{activeCategory.enName} ATELIER</div>
                    <div className="wy-serif" style={{ fontSize: 28, fontWeight: 700, margin: "4px 0 6px" }}>
                      {activeCategory.mnName}
                    </div>
                    <p style={{ margin: "0 0 16px", fontSize: 13.5, color: "var(--ink-muted)" }}>
                      {activeCategory.tagline}
                    </p>

                    {activeCategory.subcategories.length > 0 ? (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                        {activeCategory.subcategories.map((sub) => (
                          <Link
                            key={sub.slug}
                            href={`/products?category=${activeCategory.slug}&sub=${encodeURIComponent(sub.slug)}`}
                            onClick={() => setMegaOpen(false)}
                            style={{
                              padding: "8px 12px",
                              borderRadius: 12,
                              background: "rgba(255,255,255,0.75)",
                              border: "1px solid var(--border-subtle)",
                              fontSize: 12.5,
                              fontWeight: 600,
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 8,
                            }}
                          >
                            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {sub.name}
                            </span>
                            <span style={{ fontSize: 11, color: "var(--burgundy)", flexShrink: 0 }}>
                              {sub.inStockCount}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <Link
                        href={`/products?category=${activeCategory.slug}`}
                        onClick={() => setMegaOpen(false)}
                        className="wy-btn wy-btn-primary"
                      >
                        Бүгдийг үзэх <ArrowRight size={14} />
                      </Link>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: 16, flexWrap: "wrap", paddingTop: 12, borderTop: "1px solid var(--border-subtle)", fontSize: 12.5, fontWeight: 700 }}>
                    <Link href={`/products?category=${activeCategory.slug}`} onClick={() => setMegaOpen(false)} style={{ color: "var(--burgundy)" }}>
                      Бүх {activeCategory.mnName} →
                    </Link>
                    <Link href="/products?sort=sale" onClick={() => setMegaOpen(false)} style={{ color: "var(--crimson)" }}>
                      Хямдралтай ({CATALOG.stats.onSaleProducts}) →
                    </Link>
                    <Link href="/products?sort=popular" onClick={() => setMegaOpen(false)}>
                      Шилдэг борлуулалттай →
                    </Link>
                  </div>
                </div>

                {/* Right: Editorial Product Spotlight */}
                {spotlightProduct && (
                  <Link
                    href={`/products/${spotlightProduct.id}`}
                    onClick={() => setMegaOpen(false)}
                    style={{
                      borderRadius: "20px 36px 20px 36px",
                      background: "#ffffff",
                      border: "1px solid var(--border-subtle)",
                      padding: 16,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--burgundy)" }}>
                      <Sparkles size={12} /> Онцлох сонголт
                    </div>
                    <div style={{ aspectRatio: "1 / 1", borderRadius: 14, background: "var(--ivory)", padding: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <img
                        src={spotlightProduct.thumbnail}
                        alt={spotlightProduct.name}
                        style={{ width: "100%", height: "100%", objectFit: "contain" }}
                      />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5, lineHeight: 1.35, marginBottom: 4 }}>
                        {spotlightProduct.name}
                      </div>
                      <strong style={{ color: "var(--burgundy)", fontSize: 15 }}>
                        {formatMnt(spotlightProduct.price)}
                      </strong>
                    </div>
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Full-Screen Curved Mobile Atelier Menu */}
      {mobileOpen && (
        <div
          data-testid="mobile-ribbon-drawer"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 69,
            background: "linear-gradient(160deg, var(--obsidian) 0%, var(--burgundy-deep) 60%, #2a0a14 100%)",
            color: "#ffffff",
            display: "flex",
            flexDirection: "column",
            paddingTop: 84,
            overflowY: "auto",
            WebkitOverflowScrolling: "touch",
          }}
        >
          <div style={{ padding: "12px 22px 44px", display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {[
                { href: "/", label: "Нүүр" },
                { href: "/products", label: "Бүх бүтээгдэхүүн" },
                { href: "/videos", label: "Бичлэг (YouTube)" },
                { href: "/articles", label: "Нийтлэл & Зөвлөгөө" },
                { href: "/about", label: "Бидний тухай & Салбар" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="wy-serif"
                  style={{
                    fontSize: 30,
                    fontWeight: 600,
                    padding: "8px 0",
                    borderBottom: "1px solid rgba(255,255,255,0.1)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>{item.label}</span>
                  <ArrowRight size={18} style={{ color: "var(--champagne)" }} />
                </Link>
              ))}
            </div>

            <div>
              <div className="wy-eyebrow" style={{ color: "var(--champagne)", marginBottom: 12 }}>
                Гоо сайхны ангиллууд
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                {CATALOG.categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/products?category=${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    style={{
                      padding: "12px 14px",
                      borderRadius: "14px 22px 14px 22px",
                      background: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.14)",
                      fontSize: 13.5,
                      fontWeight: 700,
                    }}
                  >
                    <div>{cat.mnName}</div>
                    <div style={{ fontSize: 11, color: "var(--champagne)", marginTop: 2 }}>
                      {cat.inStockCount} бэлэн
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="wy-btn wy-btn-outline-light"
                style={{ width: "100%", paddingInline: 12 }}
              >
                Хадгалсан ({wishlist.length})
              </Link>
              <Link
                href="/orders"
                onClick={() => setMobileOpen(false)}
                className="wy-btn wy-btn-outline-light"
                style={{ width: "100%", paddingInline: 12 }}
              >
                Захиалгууд
              </Link>
              <Link
                href="/delivery"
                onClick={() => setMobileOpen(false)}
                className="wy-btn wy-btn-outline-light"
                style={{ width: "100%", paddingInline: 12 }}
              >
                Хүргэлт & Буцаалт
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="wy-btn wy-btn-outline-light"
                style={{ width: "100%", paddingInline: 12 }}
              >
                Админ самбар
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
