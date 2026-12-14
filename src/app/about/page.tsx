import React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { CATALOG } from "@/lib/catalog";

export const metadata = {
  title: "Бидний тухай — WYCON Cosmetics Mongolia",
  description: "Италийн WYCON Cosmetics брэндийн Монгол дахь албан ёсны салбарууд, холбоо барих мэдээлэл болон сошиал сувгууд.",
};

export default function AboutPage() {
  return (
    <section className="wy-section" style={{ paddingTop: 36 }}>
      <div className="wy-container">
        <div style={{ maxWidth: 780, marginBottom: 34 }}>
          <div className="wy-eyebrow">ABOUT WYCON COSMETICS · MILANO × MONGOLIA</div>
          <h1 className="wy-serif" style={{ fontSize: "clamp(36px, 4.4vw, 56px)", margin: "6px 0 12px" }}>
            Европ хэв маягийн илэрхийлэл — Италийн WYCON брэнд
          </h1>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.78, color: "var(--ink-muted)" }}>
            {CATALOG.shop.tagline}
          </p>
        </div>

        <div className="wy-grid-2" style={{ gap: 24, marginBottom: 36 }}>
          <div className="wy-card" style={{ padding: 28, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 18 }}>
            <div>
              <div className="wy-eyebrow">МАНАЙ ДАВУУ ТАЛ</div>
              <h2 className="wy-serif" style={{ fontSize: 30, margin: "8px 0 10px" }}>
                Мэргэжлийн нүүр будалт & өдөр тутмын гоо сайхан
              </h2>
              <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.75, color: "var(--ink-muted)" }}>
                WYCON Cosmetics Mongolia нь нүүр будалт, нүд, уруул, арьс арчилгаа, дагалдах хэрэгсэл болон бэлгийн 6 үндсэн чиглэлд {CATALOG.stats.totalProducts} нэр төрлийн бодит бүтээгдэхүүнийг Монголын хэрэглэгчдэд хүргэж байна.
              </p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
              <div style={{ padding: 14, borderRadius: 14, background: "var(--ivory-soft)" }}>
                <div className="wy-serif" style={{ fontSize: 30, fontWeight: 700, color: "var(--burgundy)" }}>
                  {CATALOG.stats.totalProducts}
                </div>
                <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>Бодит бүтээгдэхүүн</div>
              </div>
              <div style={{ padding: 14, borderRadius: 14, background: "var(--ivory-soft)" }}>
                <div className="wy-serif" style={{ fontSize: 30, fontWeight: 700, color: "var(--burgundy)" }}>
                  2 салбар
                </div>
                <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>Маршал таун & Шангри-Ла</div>
              </div>
            </div>
          </div>

          <div
            style={{
              borderRadius: "20px 36px 20px 36px",
              background: "linear-gradient(155deg, var(--obsidian) 0%, var(--burgundy-deep) 100%)",
              color: "#ffffff",
              padding: 28,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 20,
            }}
          >
            <div>
              <div className="wy-eyebrow" style={{ color: "var(--champagne)" }}>ХОЛБОО БАРИХ & СОШИАЛ</div>
              <h2 className="wy-serif" style={{ fontSize: 30, margin: "8px 0 16px", color: "#ffffff" }}>
                Бидэнтэй холбогдох
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: 14.5 }}>
                <a href={`tel:${CATALOG.shop.phone}`} style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                  <Phone size={16} style={{ color: "var(--champagne)" }} /> {CATALOG.shop.phone}
                </a>
                <a href={`mailto:${CATALOG.shop.email}`} style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                  <Mail size={16} style={{ color: "var(--champagne)" }} /> {CATALOG.shop.email}
                </a>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a href={CATALOG.shop.instagram} target="_blank" rel="noopener noreferrer" className="wy-btn wy-btn-outline-light" style={{ minHeight: 38, padding: "8px 14px", fontSize: 11.5 }}>
                Instagram <ExternalLink size={12} />
              </a>
              <a href={CATALOG.shop.facebook} target="_blank" rel="noopener noreferrer" className="wy-btn wy-btn-outline-light" style={{ minHeight: 38, padding: "8px 14px", fontSize: 11.5 }}>
                Facebook <ExternalLink size={12} />
              </a>
              <a href={CATALOG.shop.youtube} target="_blank" rel="noopener noreferrer" className="wy-btn wy-btn-outline-light" style={{ minHeight: 38, padding: "8px 14px", fontSize: 11.5 }}>
                YouTube <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>

        <div className="wy-grid-2" style={{ gap: 20, marginBottom: 34 }}>
          {CATALOG.shop.branches.map((br) => (
            <div key={br.id} className="wy-card" style={{ padding: 24 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--burgundy)", fontSize: 12, fontWeight: 700, textTransform: "uppercase" }}>
                <MapPin size={14} /> Салбар дэлгүүр
              </div>
              <h3 className="wy-serif" style={{ fontSize: 26, margin: "6px 0 6px" }}>{br.name}</h3>
              <p style={{ margin: "0 0 6px", fontSize: 14.5, color: "var(--ink)" }}>{br.address}</p>
              <p style={{ margin: 0, fontSize: 13, color: "var(--ink-muted)" }}>{br.note}</p>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/products" className="wy-btn wy-btn-primary">
            Бүх бүтээгдэхүүн үзэх <ArrowRight size={15} />
          </Link>
          <Link href="/delivery" className="wy-btn wy-btn-outline">
            Хүргэлт & Буцаалт
          </Link>
        </div>
      </div>
    </section>
  );
}
