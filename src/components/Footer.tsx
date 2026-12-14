"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import { CATALOG } from "@/lib/catalog";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="wy-footer">
      <div className="wy-container">
        <div className="wy-footer-grid">
          {/* Brand & Newsletter */}
          <div>
            <div className="wy-serif" style={{ fontSize: 34, fontWeight: 700, letterSpacing: "0.12em", color: "#ffffff" }}>
              WYCON
            </div>
            <div style={{ fontSize: 10.5, letterSpacing: "0.22em", color: "var(--champagne)", textTransform: "uppercase", marginTop: 2 }}>
              COSMETICS · MILANO × MONGOLIA
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.72, color: "rgba(250, 245, 240, 0.78)", margin: "14px 0 18px", maxWidth: 360 }}>
              {CATALOG.shop.tagline}
            </p>

            {/* Newsletter */}
            <form onSubmit={handleSubscribe} style={{ display: "flex", gap: 8, maxWidth: 360, marginBottom: 18 }}>
              <input
                type="email"
                required
                aria-label="Имэйл хаяг"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Шинэ цуглуулгын мэдээлэл авах имэйл..."
                style={{
                  flex: 1,
                  minWidth: 0,
                  height: 40,
                  padding: "0 14px",
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,0.22)",
                  background: "rgba(255,255,255,0.08)",
                  color: "#ffffff",
                  fontSize: 13,
                  outline: "none",
                }}
              />
              <button
                type="submit"
                aria-label="Бүртгүүлэх"
                style={{
                  height: 40,
                  paddingInline: 16,
                  borderRadius: 999,
                  border: "none",
                  background: "linear-gradient(120deg, var(--burgundy) 0%, var(--crimson) 100%)",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: 12,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  flexShrink: 0,
                }}
              >
                <Send size={13} /> Бүртгүүлэх
              </button>
            </form>
            {subscribed && (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#4ade80", marginBottom: 14 }}>
                <CheckCircle2 size={14} /> Мэдээллийн жагсаалтад бүртгэгдлээ.
              </div>
            )}

            {/* Official Social Links (YouTube, Instagram, Facebook) */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <a
                href={CATALOG.shop.instagram}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: "7px 13px",
                  borderRadius: 999,
                  border: "1px solid rgba(212, 177, 140, 0.34)",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                Instagram · @wycon_mongolia
              </a>
              <a
                href={CATALOG.shop.facebook}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: "7px 13px",
                  borderRadius: 999,
                  border: "1px solid rgba(212, 177, 140, 0.34)",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                Facebook · WyconCosmeticsMNG
              </a>
              <a
                href={CATALOG.shop.youtube}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: "7px 13px",
                  borderRadius: 999,
                  border: "1px solid rgba(212, 177, 140, 0.34)",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                YouTube · WYCON Mongolia
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <div className="wy-eyebrow" style={{ color: "var(--champagne)", marginBottom: 14 }}>
              Бүтээгдэхүүн
            </div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 9, fontSize: 13.5, color: "rgba(250, 245, 240, 0.8)" }}>
              {CATALOG.categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/products?category=${c.slug}`}>
                    {c.enName} / {c.mnName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <div className="wy-eyebrow" style={{ color: "var(--champagne)", marginBottom: 14 }}>
              Үйлчилгээ & Мэдээлэл
            </div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 9, fontSize: 13.5, color: "rgba(250, 245, 240, 0.8)" }}>
              <li><Link href="/videos">Бичлэг & Сургалт (YouTube)</Link></li>
              <li><Link href="/articles">Гоо сайхны нийтлэл</Link></li>
              <li><Link href="/delivery">Хүргэлт (72 цаг) & 24 цагийн буцаалт</Link></li>
              <li><Link href="/about">Бидний тухай & Салбарууд</Link></li>
              <li><Link href="/orders">Захиалгын төлөв шалгах</Link></li>
              <li><Link href="/admin">Админ удирдлага</Link></li>
            </ul>
          </div>

          {/* Branches & Contact */}
          <div>
            <div className="wy-eyebrow" style={{ color: "var(--champagne)", marginBottom: 14 }}>
              Салбар & Холбоо барих
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 11, fontSize: 13, color: "rgba(250, 245, 240, 0.82)" }}>
              <a href={`tel:${CATALOG.shop.phone}`} style={{ display: "flex", alignItems: "center", gap: 9, color: "#ffffff", fontWeight: 700 }}>
                <Phone size={14} style={{ color: "var(--champagne)" }} />
                <span>{CATALOG.shop.phone}</span>
              </a>
              <a href={`mailto:${CATALOG.shop.email}`} style={{ display: "flex", alignItems: "center", gap: 9 }}>
                <Mail size={14} style={{ color: "var(--champagne)" }} />
                <span>{CATALOG.shop.email}</span>
              </a>
              {CATALOG.shop.branches.map((br) => (
                <div key={br.id} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <MapPin size={14} style={{ color: "var(--champagne)", flexShrink: 0, marginTop: 3 }} />
                  <div>
                    <div style={{ fontWeight: 600, color: "#ffffff" }}>{br.name}</div>
                    <div style={{ opacity: 0.8 }}>{br.address}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          style={{
            paddingTop: 20,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            fontSize: 12.5,
            color: "rgba(250, 245, 240, 0.62)",
          }}
        >
          <span>© {new Date().getFullYear()} WYCON Cosmetics Mongolia · Албан ёсны дижитал дэлгүүр</span>
          <span>100% төлбөрөөр захиалга баталгаажна · Storepay & Pocket Zero · 24 цагийн буцаалт</span>
        </div>
      </div>
    </footer>
  );
}
