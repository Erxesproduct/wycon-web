import React from "react";
import { ExternalLink } from "lucide-react";
import { CATALOG } from "@/lib/catalog";
import { HomeVideoGrid } from "@/components/HomeVideoGrid";

export const metadata = {
  title: "Бичлэг & Сургалт — WYCON Cosmetics Mongolia",
  description: "WYCON Cosmetics Mongolia албан ёсны YouTube сувгийн нүүр будалтын сургалт, хамтрал ба backstage бичлэгүүд.",
};

export default function VideosPage() {
  return (
    <section
      className="wy-section"
      style={{
        paddingTop: 38,
        background: "linear-gradient(180deg, var(--obsidian) 0%, #240c15 100%)",
        color: "#ffffff",
        minHeight: "75vh",
      }}
    >
      <div className="wy-container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16, marginBottom: 32 }}>
          <div>
            <div className="wy-eyebrow" style={{ color: "var(--champagne)" }}>
              OFFICIAL YOUTUBE · @wyconcosmeticsmongolia5215
            </div>
            <h1 className="wy-serif" style={{ fontSize: "clamp(34px, 4.4vw, 54px)", margin: "6px 0 8px", color: "#ffffff" }}>
              Нүүр будалтын бичлэг & Кампанит ажил
            </h1>
            <p style={{ margin: 0, fontSize: 14.5, color: "rgba(250, 245, 240, 0.78)", maxWidth: 640 }}>
              WYCON Cosmetics Mongolia албан ёсны YouTube сувгаас авсан мэргэжлийн нүүр будалтын хичээл, уран бүтээлчдийн хамтрал болон backstage бичлэгүүд ({CATALOG.videos.length} бичлэг).
            </p>
          </div>
          <a
            href={CATALOG.shop.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="wy-btn wy-btn-primary"
          >
            YouTube суваг руу очих <ExternalLink size={14} />
          </a>
        </div>

        <HomeVideoGrid videos={CATALOG.videos} />
      </div>
    </section>
  );
}
