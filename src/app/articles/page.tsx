import React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Play } from "lucide-react";
import { EDITORIAL_ARTICLES } from "@/lib/catalog";

export const metadata = {
  title: "Нийтлэл & Гоо сайхны зөвлөгөө — WYCON Cosmetics Mongolia",
  description: "Нүүр будалтын зөвлөгөө, бүтээгдэхүүний танилцуулга болон шинэ цуглуулгын нийтлэлүүд.",
};

export default function ArticlesPage() {
  return (
    <section className="wy-section" style={{ paddingTop: 36 }}>
      <div className="wy-container" style={{ maxWidth: 1080 }}>
        <div style={{ marginBottom: 34 }}>
          <div className="wy-eyebrow">WYCON BEAUTY JOURNAL</div>
          <h1 className="wy-serif" style={{ fontSize: "clamp(34px, 4.2vw, 52px)", margin: "6px 0 10px" }}>
            Нийтлэл & Гоо сайхны зөвлөгөө
          </h1>
          <p style={{ margin: 0, fontSize: 15, color: "var(--ink-muted)", maxWidth: 640 }}>
            Албан ёсны wycon.mn нийтлэл болон Италийн нүүр будалтын гарын авлагууд.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {EDITORIAL_ARTICLES.map((art) => (
            <article
              key={art.id}
              id={art.id}
              className="wy-card wy-asymmetric"
              style={{ padding: 24, gap: 24 }}
            >
              <div style={{ aspectRatio: "4 / 3", borderRadius: 14, overflow: "hidden", background: "var(--ivory-soft)" }}>
                <img
                  src={art.image}
                  alt={art.title}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
              <div>
                <div className="wy-eyebrow">
                  {art.sourceType === "official_site" ? "Албан ёсны wycon.mn нийтлэл" : "WYCON Beauty Atelier Guide"}
                </div>
                <h2 className="wy-serif" style={{ fontSize: "clamp(26px, 3vw, 34px)", margin: "8px 0 10px" }}>
                  {art.title}
                </h2>
                <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginBottom: 12 }}>
                  Зохиогч: {art.author}
                </div>
                <p style={{ fontSize: 14.5, lineHeight: 1.78, color: "var(--ink-muted)", whiteSpace: "pre-line", margin: "0 0 18px" }}>
                  {art.body}
                </p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Link href="/products" className="wy-btn wy-btn-primary">
                    Бүтээгдэхүүн үзэх <ArrowRight size={14} />
                  </Link>
                  {art.videoUrl && (
                    <a
                      href={art.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wy-btn wy-btn-outline"
                    >
                      <Play size={14} /> Бичлэг үзэх
                    </a>
                  )}
                  {art.sourceUrl && (
                    <a
                      href={art.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wy-btn wy-btn-outline"
                    >
                      Эх сурвалж <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
