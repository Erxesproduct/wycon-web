import React from "react";
import Link from "next/link";
import { ArrowRight, Clock, CreditCard, MapPin, RotateCcw, Truck } from "lucide-react";
import { CATALOG, formatMnt } from "@/lib/catalog";
import { getAdminConfigSnapshot } from "@/lib/order-engine";

export const dynamic = "force-dynamic";

export default function DeliveryPage() {
  const { deliverySettings } = getAdminConfigSnapshot();

  return (
    <section className="wy-section" style={{ paddingTop: 36 }}>
      <div className="wy-container">
        <div style={{ maxWidth: 740, marginBottom: 34 }}>
          <div className="wy-eyebrow">ХҮРГЭЛТ, ТӨЛБӨР БА БУЦААЛТЫН НӨХЦӨЛ</div>
          <h1 className="wy-serif" style={{ fontSize: "clamp(34px, 4.2vw, 52px)", margin: "6px 0 12px" }}>
            Хүргэлт ба 24 цагийн буцаалтын нөхцөл
          </h1>
          <p style={{ margin: 0, fontSize: 15, color: "var(--ink-muted)", lineHeight: 1.72 }}>
            Албан ёсны wycon.mn дээрх хүргэлт, төлбөр болон буцаалтын нөхцөлийг админ самбараас шинэчлэх боломжтой.
          </p>
        </div>

        <div className="wy-grid-3" style={{ marginBottom: 32 }}>
          <div className="wy-card" style={{ padding: 24 }}>
            <Truck size={22} style={{ color: "var(--burgundy)", marginBottom: 10 }} />
            <h2 className="wy-serif" style={{ fontSize: 24, margin: "0 0 8px" }}>Хүргэлтийн хугацаа</h2>
            <p style={{ fontSize: 14, color: "var(--ink-muted)", lineHeight: 1.7, margin: 0 }}>
              {CATALOG.shop.deliveryRule}
            </p>
            <div style={{ marginTop: 12, fontSize: 13, fontWeight: 700, color: "var(--burgundy)" }}>
              {deliverySettings.standardFee !== null
                ? `Тохируулсан стандарт хүргэлт: ${formatMnt(deliverySettings.standardFee)}`
                : "Хүргэлтийн төлбөр: Админ тохиргооны дагуу"}
            </div>
          </div>

          <div className="wy-card" style={{ padding: 24 }}>
            <CreditCard size={22} style={{ color: "var(--burgundy)", marginBottom: 10 }} />
            <h2 className="wy-serif" style={{ fontSize: 24, margin: "0 0 8px" }}>Төлбөрийн нөхцөл</h2>
            <p style={{ fontSize: 14, color: "var(--ink-muted)", lineHeight: 1.7, margin: 0, whiteSpace: "pre-line" }}>
              {CATALOG.shop.paymentRule}
            </p>
          </div>

          <div className="wy-card" style={{ padding: 24 }}>
            <RotateCcw size={22} style={{ color: "var(--burgundy)", marginBottom: 10 }} />
            <h2 className="wy-serif" style={{ fontSize: 24, margin: "0 0 8px" }}>24 цагийн буцаалт</h2>
            <p style={{ fontSize: 14, color: "var(--ink-muted)", lineHeight: 1.7, margin: 0 }}>
              {deliverySettings.returnPolicyText}
            </p>
          </div>
        </div>

        <div className="wy-card" style={{ padding: 26, marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <MapPin size={18} style={{ color: "var(--burgundy)" }} />
            <h2 className="wy-serif" style={{ fontSize: 26, margin: 0 }}>Салбараас өөрөө авах ба буцаалт өгөх</h2>
          </div>
          <div className="wy-grid-2">
            {CATALOG.shop.branches.map((b) => (
              <div key={b.id} style={{ padding: 16, borderRadius: 14, background: "var(--ivory-soft)" }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{b.name}</div>
                <div style={{ fontSize: 13.5, color: "var(--ink-muted)", marginTop: 4 }}>{b.address}</div>
                <div style={{ fontSize: 12.5, color: "var(--burgundy)", marginTop: 6, fontWeight: 600 }}>{b.note}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, fontSize: 13.5, color: "var(--ink-muted)", display: "flex", alignItems: "center", gap: 8 }}>
            <Clock size={15} style={{ color: "var(--burgundy)" }} />
            <span>Лавлах утас: <strong style={{ color: "var(--ink)" }}>{CATALOG.shop.phone}</strong></span>
          </div>
        </div>

        <Link href="/products" className="wy-btn wy-btn-primary">
          Бүтээгдэхүүн үзэх <ArrowRight size={15} />
        </Link>
      </div>
    </section>
  );
}
