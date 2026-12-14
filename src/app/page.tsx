import React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, MapPin, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { CATALOG, EDITORIAL_ARTICLES, formatMnt } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { HomeVideoGrid } from "@/components/HomeVideoGrid";
import type { Product } from "@/lib/types";

function pickUnique(list: Product[], used: Set<number>, count: number): Product[] {
  const out: Product[] = [];
  for (const p of list) {
    if (used.has(p.id)) continue;
    used.add(p.id);
    out.push(p);
    if (out.length >= count) break;
  }
  return out;
}

export default function HomePage() {
  const inStock = CATALOG.products.filter((p) => p.inStock);
  const usedIds = new Set<number>();

  // Distinct non-overlapping product selections per homepage section
  const newArrivals = pickUnique(
    [...inStock].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    usedIds,
    4
  );
  const bestsellers = pickUnique(
    inStock.filter((p) => p.isBestseller || p.isFeatured),
    usedIds,
    4
  );
  const saleOffers = pickUnique(
    inStock.filter((p) => p.discountPercent > 0).sort((a, b) => b.discountPercent - a.discountPercent),
    usedIds,
    4
  );
  const lipCollection = pickUnique(
    inStock.filter((p) => p.categorySlug === "lip"),
    usedIds,
    3
  );
  const eyeCollection = pickUnique(
    inStock.filter((p) => p.categorySlug === "eye"),
    usedIds,
    2
  );
  const faceCollection = pickUnique(
    inStock.filter((p) => p.categorySlug === "face"),
    usedIds,
    2
  );
  const skincareCollection = pickUnique(
    inStock.filter((p) => p.categorySlug === "skincare"),
    usedIds,
    4
  );
  const giftCollection = pickUnique(
    inStock.filter((p) => p.categorySlug === "gift"),
    usedIds,
    4
  );

  const featuredVideos = CATALOG.videos.slice(0, 4);
  const featuredArticles = EDITORIAL_ARTICLES.slice(0, 4);

  return (
    <div>
      {/* 1. EDITORIAL CAMPAIGN HERO */}
      <section className="wy-hero">
        <img
          src="/images/scenes/hero-wycon-desktop.webp"
          alt="WYCON Cosmetics Mongolia — Italian Beauty Atelier"
          className="wy-hero-bg"
        />
        <div className="wy-hero-scrim" />
        <div className="wy-hero-mobile-media">
          <img
            src="/images/scenes/hero-wycon-mobile.webp"
            alt="WYCON Cosmetics Mongolia"
          />
        </div>

        <div className="wy-container">
          <div className="wy-hero-content">
            <div className="wy-eyebrow" style={{ color: "var(--champagne)" }}>
              ITALIAN BEAUTY CAMPAIGN · MILANO × ULAANBAATAR
            </div>
            <h1 className="wy-serif wy-hero-title">
              THE ART OF ITALIAN BEAUTY.
            </h1>
            <p className="wy-hero-sub">
              Мэргэжлийн нүүр будалт, илэрхийлэлтэй өнгө болон арьс арчилгааны Италийн WYCON Cosmetics албан ёсны дижитал дэлгүүр.
            </p>
            <div className="wy-hero-actions">
              <Link href="/products" className="wy-btn wy-btn-primary">
                SHOP THE COLLECTION <ArrowRight size={15} />
              </Link>
              <Link href="/products?sort=sale" className="wy-btn wy-btn-outline-light">
                Хямдралтай ({CATALOG.stats.onSaleProducts})
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SIX BEAUTY CATEGORIES */}
      <section className="wy-section" style={{ background: "var(--ivory)" }}>
        <div className="wy-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 14, marginBottom: 28 }}>
            <div>
              <div className="wy-eyebrow">
                6 ҮНДСЭН АНГИЛАЛ · {CATALOG.stats.totalProducts} БОДИТ БҮТЭЭГДЭХҮҮН
              </div>
              <h2 className="wy-serif" style={{ fontSize: "clamp(30px, 3.8vw, 48px)", margin: "6px 0 0" }}>
                Гоо сайхны цуглуулгаар сонгох
              </h2>
            </div>
            <Link href="/products" style={{ fontSize: 13, fontWeight: 700, color: "var(--burgundy)", display: "inline-flex", alignItems: "center", gap: 5 }}>
              Бүх {CATALOG.stats.totalProducts} бүтээгдэхүүн <ArrowRight size={14} />
            </Link>
          </div>

          <div className="wy-cat-grid">
            {CATALOG.categories.map((cat) => (
              <Link key={cat.slug} href={`/products?category=${cat.slug}`} className="wy-cat-tile">
                <div className="wy-cat-tile-media">
                  <img
                    src={cat.representativeImage}
                    alt={cat.mnName}
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  />
                </div>
                <div className="wy-cat-tile-body">
                  <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--burgundy)" }}>
                    {cat.enName}
                  </div>
                  <h3 className="wy-serif" style={{ margin: "4px 0 6px", fontSize: 23, fontWeight: 700 }}>
                    {cat.mnName}
                  </h3>
                  <p className="wy-cat-tile-desc">{cat.tagline}</p>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "var(--obsidian)", marginTop: "auto" }}>
                    {cat.inStockCount} бэлэн →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. NEW ARRIVALS */}
      <section className="wy-section" style={{ background: "#ffffff" }}>
        <div className="wy-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 14, marginBottom: 26 }}>
            <div>
              <div className="wy-eyebrow">NEW ARRIVALS</div>
              <h2 className="wy-serif" style={{ fontSize: "clamp(28px, 3.6vw, 44px)", margin: "6px 0 0" }}>
                Шинээр ирсэн цуглуулга
              </h2>
            </div>
            <Link href="/products?sort=newest" style={{ fontSize: 13, fontWeight: 700, color: "var(--burgundy)", display: "inline-flex", alignItems: "center", gap: 5 }}>
              Шинэ бүтээгдэхүүнүүд <ArrowRight size={14} />
            </Link>
          </div>
          <div className="wy-grid-4">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} badgeText="ШИНЭ" />
            ))}
          </div>
        </div>
      </section>

      {/* 4. LIP COLLECTION EDITORIAL CAMPAIGN (DEEP BURGUNDY) */}
      <section
        className="wy-section"
        style={{
          background: "linear-gradient(135deg, var(--burgundy-deep) 0%, var(--burgundy) 55%, #3a0b19 100%)",
          color: "#ffffff",
        }}
      >
        <div className="wy-container">
          <div className="wy-asymmetric">
            <div>
              <div className="wy-eyebrow" style={{ color: "var(--champagne)" }}>
                LIP ATELIER · 181 БЭЛЭН ӨНГӨ
              </div>
              <h2 className="wy-serif" style={{ fontSize: "clamp(34px, 4.4vw, 56px)", margin: "10px 0 14px", color: "#ffffff" }}>
                Италийн тод уруулын илэрхийлэл
              </h2>
              <p style={{ fontSize: 15.5, lineHeight: 1.75, color: "rgba(250, 245, 240, 0.86)", margin: "0 0 24px", maxWidth: 480 }}>
                Торгомсог матт, тослог уруулын будаг, гялгар өнгөлөгч болон уруул хүрээлэгчийн хамгийн баялаг сонголт. Өдөр тутмын зөөлөн nude өнгөнөөс эхлээд үдшийн классик улаан хүртэл.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Link href="/products?category=lip" className="wy-btn wy-btn-outline-light">
                  Уруулын бүх бүтээгдэхүүн <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            <div className="wy-grid-3" style={{ gap: 14 }}>
              {lipCollection.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${p.id}`}
                  style={{
                    background: "rgba(255,255,255,0.96)",
                    color: "var(--ink)",
                    borderRadius: "16px 26px 16px 26px",
                    padding: 14,
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <div style={{ aspectRatio: "1 / 1", borderRadius: 12, background: "var(--ivory)", padding: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <img src={p.thumbnail} alt={p.name} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, lineHeight: 1.35, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {p.name}
                  </div>
                  <strong style={{ color: "var(--burgundy)", fontSize: 14.5, marginTop: "auto" }}>
                    {formatMnt(p.price)}
                  </strong>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. BESTSELLERS */}
      <section className="wy-section" style={{ background: "var(--ivory-soft)" }}>
        <div className="wy-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 14, marginBottom: 26 }}>
            <div>
              <div className="wy-eyebrow">BESTSELLERS · ХАМГИЙН ИХ СОНГОГДСОН</div>
              <h2 className="wy-serif" style={{ fontSize: "clamp(28px, 3.6vw, 44px)", margin: "6px 0 0" }}>
                Хэрэглэгчдийн хайртай бүтээгдэхүүнүүд
              </h2>
            </div>
            <Link href="/products?sort=popular" style={{ fontSize: 13, fontWeight: 700, color: "var(--burgundy)", display: "inline-flex", alignItems: "center", gap: 5 }}>
              Бүх шилдгүүд <ArrowRight size={14} />
            </Link>
          </div>
          <div className="wy-grid-4">
            {bestsellers.map((p) => (
              <ProductCard key={p.id} product={p} badgeText="ШИЛДЭГ" />
            ))}
          </div>
        </div>
      </section>

      {/* 6. EYE MAKEUP × FACE COLLECTION ASYMMETRIC DUO */}
      <section className="wy-section" style={{ background: "#ffffff" }}>
        <div className="wy-container">
          <div className="wy-grid-2" style={{ gap: 26 }}>
            {/* Eye Makeup Dark Panel */}
            <div
              style={{
                borderRadius: "22px 42px 22px 42px",
                background: "linear-gradient(155deg, var(--obsidian) 0%, #2c141d 100%)",
                color: "#ffffff",
                padding: 28,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 20,
              }}
            >
              <div>
                <div className="wy-eyebrow" style={{ color: "var(--champagne)" }}>EYE MAKEUP · 170 БЭЛЭН</div>
                <h2 className="wy-serif" style={{ fontSize: 34, margin: "8px 0 8px", color: "#ffffff" }}>
                  Нүдний тод будалт
                </h2>
                <p style={{ margin: 0, fontSize: 14, color: "rgba(250,245,240,0.8)", lineHeight: 1.65 }}>
                  Өтгөн сормуусны будаг, нарийн контур, палетт тень болон хөмсөгний мэргэжлийн цуглуулга.
                </p>
              </div>
              <div className="wy-grid-2" style={{ gap: 12 }}>
                {eyeCollection.map((p) => (
                  <Link
                    key={p.id}
                    href={`/products/${p.id}`}
                    style={{ background: "#ffffff", color: "var(--ink)", borderRadius: 14, padding: 12, display: "flex", flexDirection: "column", gap: 8 }}
                  >
                    <div style={{ aspectRatio: "1 / 1", background: "var(--ivory)", borderRadius: 10, padding: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <img src={p.thumbnail} alt={p.name} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 700 }}>{p.name}</div>
                    <strong style={{ color: "var(--burgundy)", fontSize: 14 }}>{formatMnt(p.price)}</strong>
                  </Link>
                ))}
              </div>
              <Link href="/products?category=eye" className="wy-btn wy-btn-outline-light" style={{ alignSelf: "flex-start" }}>
                Нүдний ангилал үзэх <ArrowRight size={14} />
              </Link>
            </div>

            {/* Face Collection Warm Nude Panel */}
            <div
              style={{
                borderRadius: "42px 22px 42px 22px",
                background: "linear-gradient(155deg, #f7eae5 0%, #eed8d3 100%)",
                color: "var(--ink)",
                padding: 28,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 20,
              }}
            >
              <div>
                <div className="wy-eyebrow">FACE COLLECTION · 125 БЭЛЭН</div>
                <h2 className="wy-serif" style={{ fontSize: 34, margin: "8px 0 8px" }}>
                  Торгомсог суурь будалт
                </h2>
                <p style={{ margin: 0, fontSize: 14, color: "var(--ink-muted)", lineHeight: 1.65 }}>
                  Праймер, суурь крем, өө дарагч, пудр, хацар өнгөлөгч ба хайлайтер — гэрэлтсэн арьсны нууц.
                </p>
              </div>
              <div className="wy-grid-2" style={{ gap: 12 }}>
                {faceCollection.map((p) => (
                  <Link
                    key={p.id}
                    href={`/products/${p.id}`}
                    style={{ background: "#ffffff", color: "var(--ink)", borderRadius: 14, padding: 12, display: "flex", flexDirection: "column", gap: 8 }}
                  >
                    <div style={{ aspectRatio: "1 / 1", background: "var(--ivory)", borderRadius: 10, padding: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <img src={p.thumbnail} alt={p.name} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 700 }}>{p.name}</div>
                    <strong style={{ color: "var(--burgundy)", fontSize: 14 }}>{formatMnt(p.price)}</strong>
                  </Link>
                ))}
              </div>
              <Link href="/products?category=face" className="wy-btn wy-btn-primary" style={{ alignSelf: "flex-start" }}>
                Нүүр будалт үзэх <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SALE & SPECIAL OFFERS */}
      <section className="wy-section" style={{ background: "var(--ivory)" }}>
        <div className="wy-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 14, marginBottom: 26 }}>
            <div>
              <div className="wy-eyebrow" style={{ color: "var(--crimson)" }}>
                SALE & SPECIAL OFFERS · {CATALOG.stats.onSaleProducts} БҮТЭЭГДЭХҮҮН
              </div>
              <h2 className="wy-serif" style={{ fontSize: "clamp(28px, 3.6vw, 44px)", margin: "6px 0 0" }}>
                Онцгой хямдралтай санал
              </h2>
            </div>
            <Link href="/products?sort=sale" style={{ fontSize: 13, fontWeight: 700, color: "var(--crimson)", display: "inline-flex", alignItems: "center", gap: 5 }}>
              Бүх хямдрал үзэх <ArrowRight size={14} />
            </Link>
          </div>
          <div className="wy-grid-4">
            {saleOffers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 8. SKINCARE & GIFT COLLECTIONS */}
      <section className="wy-section" style={{ background: "#ffffff" }}>
        <div className="wy-container" style={{ display: "flex", flexDirection: "column", gap: 56 }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 14, marginBottom: 24 }}>
              <div>
                <div className="wy-eyebrow">SKINCARE RITUAL</div>
                <h2 className="wy-serif" style={{ fontSize: "clamp(28px, 3.4vw, 40px)", margin: "6px 0 0" }}>
                  Арьс арчилгааны цуглуулга
                </h2>
              </div>
              <Link href="/products?category=skincare" style={{ fontSize: 13, fontWeight: 700, color: "var(--burgundy)", display: "inline-flex", alignItems: "center", gap: 5 }}>
                Бүх арьс арчилгаа <ArrowRight size={14} />
              </Link>
            </div>
            <div className="wy-grid-4">
              {skincareCollection.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>

          {giftCollection.length > 0 && (
            <div
              style={{
                borderRadius: "24px 44px 24px 44px",
                background: "linear-gradient(145deg, #fbf3ef 0%, #f3e0e2 100%)",
                padding: "32px 26px",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 14, marginBottom: 24 }}>
                <div>
                  <div className="wy-eyebrow">GIFT COLLECTION · ADVENT CALENDAR & БАГЦ</div>
                  <h2 className="wy-serif" style={{ fontSize: "clamp(28px, 3.4vw, 40px)", margin: "6px 0 0" }}>
                    Хайртай хүндээ барих бэлгийн цуглуулга
                  </h2>
                </div>
                <Link href="/products?category=gift" className="wy-btn wy-btn-primary">
                  Бүх бэлэг үзэх <ArrowRight size={14} />
                </Link>
              </div>
              <div className="wy-grid-4">
                {giftCollection.map((p) => (
                  <ProductCard key={p.id} product={p} badgeText="БЭЛЭГ" />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 9. OFFICIAL YOUTUBE VIDEO CAMPAIGN SECTION */}
      <section
        className="wy-section"
        style={{
          background: "linear-gradient(160deg, var(--obsidian) 0%, #260c15 100%)",
          color: "#ffffff",
        }}
      >
        <div className="wy-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16, marginBottom: 28 }}>
            <div>
              <div className="wy-eyebrow" style={{ color: "var(--champagne)" }}>
                WYCON COSMETICS MONGOLIA · OFFICIAL YOUTUBE ({CATALOG.videos.length} БИЧЛЭГ)
              </div>
              <h2 className="wy-serif" style={{ fontSize: "clamp(30px, 3.8vw, 46px)", margin: "6px 0 0", color: "#ffffff" }}>
                Мэргэжлийн нүүр будалт & Backstage
              </h2>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link href="/videos" className="wy-btn wy-btn-outline-light">
                Бүх бичлэг үзэх <ArrowRight size={14} />
              </Link>
              <a
                href={CATALOG.shop.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="wy-btn wy-btn-primary"
              >
                YouTube суваг <ExternalLink size={13} />
              </a>
            </div>
          </div>

          <HomeVideoGrid videos={featuredVideos} />
        </div>
      </section>

      {/* 10. BEAUTY EDITORIAL JOURNAL & SOCIAL CHANNELS */}
      <section className="wy-section" style={{ background: "var(--ivory)" }}>
        <div className="wy-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 14, marginBottom: 26 }}>
            <div>
              <div className="wy-eyebrow">BEAUTY JOURNAL · ЗӨВЛӨГӨӨ & НИЙТЛЭЛ</div>
              <h2 className="wy-serif" style={{ fontSize: "clamp(28px, 3.6vw, 44px)", margin: "6px 0 0" }}>
                Гоо сайхны нийтлэл ба гарын авлага
              </h2>
            </div>
            <Link href="/articles" style={{ fontSize: 13, fontWeight: 700, color: "var(--burgundy)", display: "inline-flex", alignItems: "center", gap: 5 }}>
              Бүх нийтлэл <ArrowRight size={14} />
            </Link>
          </div>

          <div className="wy-grid-4">
            {featuredArticles.map((art) => (
              <Link
                key={art.id}
                href={`/articles#${art.id}`}
                className="wy-card"
                style={{ display: "flex", flexDirection: "column" }}
              >
                <div style={{ aspectRatio: "4 / 3", background: "var(--ivory-soft)", overflow: "hidden" }}>
                  <img
                    src={art.image}
                    alt={art.title}
                    loading="lazy"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
                <div style={{ padding: 16, display: "flex", flexDirection: "column", flex: 1 }}>
                  <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--burgundy)" }}>
                    {art.sourceType === "official_site" ? "wycon.mn нийтлэл" : "Beauty Atelier Guide"}
                  </span>
                  <h3 style={{ margin: "6px 0 8px", fontSize: 15, fontWeight: 700, lineHeight: 1.4 }}>
                    {art.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: 13, color: "var(--ink-muted)", lineHeight: 1.55, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {art.excerpt}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* Official Social Hub + Branches & Service Trust */}
          <div className="wy-grid-3" style={{ marginTop: 42 }}>
            <div className="wy-card" style={{ padding: 24 }}>
              <Sparkles size={20} style={{ color: "var(--burgundy)", marginBottom: 10 }} />
              <h3 className="wy-serif" style={{ fontSize: 24, margin: "0 0 8px" }}>Албан ёсны сошиал сувгууд</h3>
              <p style={{ fontSize: 13.5, color: "var(--ink-muted)", margin: "0 0 14px", lineHeight: 1.65 }}>
                Шинэ цуглуулга, нүүр будалтын зөвлөгөө болон урамшууллыг манай албан ёсны сувгуудаас дагаарай.
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <a href={CATALOG.shop.instagram} target="_blank" rel="noopener noreferrer" className="wy-btn wy-btn-outline" style={{ minHeight: 34, padding: "6px 12px", fontSize: 11 }}>
                  Instagram
                </a>
                <a href={CATALOG.shop.facebook} target="_blank" rel="noopener noreferrer" className="wy-btn wy-btn-outline" style={{ minHeight: 34, padding: "6px 12px", fontSize: 11 }}>
                  Facebook
                </a>
                <a href={CATALOG.shop.youtube} target="_blank" rel="noopener noreferrer" className="wy-btn wy-btn-outline" style={{ minHeight: 34, padding: "6px 12px", fontSize: 11 }}>
                  YouTube
                </a>
              </div>
            </div>

            <div className="wy-card" style={{ padding: 24 }}>
              <MapPin size={20} style={{ color: "var(--burgundy)", marginBottom: 10 }} />
              <h3 className="wy-serif" style={{ fontSize: 24, margin: "0 0 8px" }}>Улаанбаатарын 2 салбар</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13.5, color: "var(--ink-muted)" }}>
                {CATALOG.shop.branches.map((b) => (
                  <div key={b.id}>
                    <strong style={{ color: "var(--ink)" }}>{b.name}:</strong> {b.address}
                  </div>
                ))}
              </div>
            </div>

            <div className="wy-card" style={{ padding: 24 }}>
              <div style={{ display: "flex", gap: 10, color: "var(--burgundy)", marginBottom: 10 }}>
                <Truck size={20} />
                <ShieldCheck size={20} />
              </div>
              <h3 className="wy-serif" style={{ fontSize: 24, margin: "0 0 8px" }}>Хүргэлт ба 24 цагийн буцаалт</h3>
              <p style={{ fontSize: 13.5, color: "var(--ink-muted)", margin: "0 0 12px", lineHeight: 1.65 }}>
                Стандарт хүргэлт 72 цагийн дотор, тухайн өдрийн хүргэлт нэмэлт төлбөртэй. Хүлээн авснаас 24 цагийн дотор задлаагүй бүтээгдэхүүнийг буцаах боломжтой.
              </p>
              <Link href="/delivery" style={{ fontSize: 13, fontWeight: 700, color: "var(--burgundy)" }}>
                Дэлгэрэнгүй нөхцөл →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
