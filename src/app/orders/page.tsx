"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Package } from "lucide-react";
import { formatMnt } from "@/lib/catalog";
import { ORDER_STATUS_META } from "@/lib/order-engine";
import { useStore } from "@/lib/store-context";
import type { OrderStatusKey, WyconOrder } from "@/lib/types";

const TRACK_STEPS: OrderStatusKey[] = [
  "pending_payment",
  "paid",
  "confirmed",
  "preparing",
  "dispatched",
  "delivered",
];

function OrdersContent() {
  const searchParams = useSearchParams();
  const requestedOrder = searchParams.get("order");
  const { orders } = useStore();
  const [serverOrders, setServerOrders] = useState<WyconOrder[]>([]);

  useEffect(() => {
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data: { ok?: boolean; orders?: WyconOrder[] }) => {
        if (data.ok && Array.isArray(data.orders)) setServerOrders(data.orders);
      })
      .catch(() => {
        // fallback local
      });
  }, []);

  const merged = React.useMemo(() => {
    const map = new Map<string, WyconOrder>();
    for (const o of orders) map.set(o.orderNumber, o);
    for (const o of serverOrders) map.set(o.orderNumber, o);
    return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [orders, serverOrders]);

  const active = requestedOrder
    ? merged.find((o) => o.orderNumber === requestedOrder) || merged[0]
    : merged[0];

  if (merged.length === 0) {
    return (
      <div className="wy-card" style={{ padding: "60px 24px", textAlign: "center" }}>
        <Package size={44} strokeWidth={1.3} style={{ color: "var(--rose-muted)", marginBottom: 14 }} />
        <h2 className="wy-serif" style={{ fontSize: 30, margin: "0 0 8px" }}>
          Одоогоор бүртгэлтэй захиалга алга байна
        </h2>
        <p style={{ color: "var(--ink-muted)", fontSize: 14.5, maxWidth: 440, margin: "0 auto 22px" }}>
          Захиалга хийсний дараа захиалгын дугаар, төлбөрийн заавар болон хүргэлтийн явцаа эндээс хянана.
        </p>
        <Link href="/products" className="wy-btn wy-btn-primary">
          Бүтээгдэхүүн үзэх <ArrowRight size={15} />
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {active && (
        <div className="wy-card" data-testid="order-confirmation-card" style={{ padding: 26 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 14, marginBottom: 20 }}>
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--emerald)", fontWeight: 700, fontSize: 13 }}>
                <CheckCircle2 size={16} /> Захиалга бүртгэгдлээ
              </div>
              <h2 className="wy-serif" data-testid="order-number-heading" style={{ fontSize: 32, margin: "4px 0" }}>
                #{active.orderNumber}
              </h2>
              <div style={{ fontSize: 13.5, color: "var(--ink-muted)" }}>
                {active.customer.name} · {active.customer.phone} · {active.customer.district}, {active.customer.address}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <span
                style={{
                  display: "inline-block",
                  padding: "5px 12px",
                  borderRadius: 999,
                  background: "rgba(109, 22, 46, 0.1)",
                  color: "var(--burgundy)",
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {ORDER_STATUS_META[active.status].label}
              </span>
              <div className="wy-serif" style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>
                {formatMnt(active.finalTotal)}
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 8, marginBottom: 20 }}>
            {TRACK_STEPS.map((st, idx) => {
              const reached = ORDER_STATUS_META[active.status].step >= ORDER_STATUS_META[st].step;
              return (
                <div
                  key={st}
                  style={{
                    padding: 10,
                    borderRadius: 12,
                    border: reached ? "1px solid var(--burgundy)" : "1px solid var(--border-subtle)",
                    background: reached ? "rgba(109, 22, 46, 0.08)" : "var(--ivory)",
                  }}
                >
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: reached ? "var(--burgundy)" : "var(--ink-muted)" }}>
                    0{idx + 1}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, marginTop: 3 }}>{ORDER_STATUS_META[st].label}</div>
                </div>
              );
            })}
          </div>

          <div style={{ padding: 14, borderRadius: 12, background: "var(--ivory-soft)", display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13.5, marginBottom: 18 }}>
            <AlertCircle size={18} style={{ color: "var(--burgundy)", flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Төлбөрийн заавар ({active.paymentStatus === "paid" ? "Төлөгдсөн" : "Төлбөр хүлээгдэж байна"}):</strong>
              <div style={{ color: "var(--ink-muted)", marginTop: 3 }}>{active.paymentNote}</div>
            </div>
          </div>

          {/* Calculation table */}
          <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 14, display: "flex", flexDirection: "column", gap: 7, fontSize: 14 }}>
            {active.items.map((it) => (
              <div key={`${it.productId}-${it.variantId || ""}`} style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <span>{it.name} {it.variantName ? `(${it.variantName}) ` : ""}× {it.quantity}</span>
                <strong>{formatMnt(it.price * it.quantity)}</strong>
              </div>
            ))}
            <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 10, marginTop: 4, display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--ink-muted)" }}>Бүтээгдэхүүний дүн</span>
              <strong>{formatMnt(active.productSubtotal)}</strong>
            </div>
            {active.promoDiscount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--ink-muted)" }}>Хөнгөлөлт ({active.promoCode})</span>
                <strong style={{ color: "var(--emerald)" }}>-{formatMnt(active.promoDiscount)}</strong>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--ink-muted)" }}>Хүргэлт ({active.deliveryLabel})</span>
              <strong>{active.deliveryFeeLabel}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, paddingTop: 6 }}>
              <strong>Нийт төлөх</strong>
              <strong className="wy-serif" style={{ fontSize: 24 }}>{formatMnt(active.finalTotal)}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <section className="wy-section" style={{ paddingTop: 34 }}>
      <div className="wy-container" style={{ maxWidth: 940 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
          <div>
            <div className="wy-eyebrow">ЗАХИАЛГЫН ХЯНАЛТ</div>
            <h1 className="wy-serif" style={{ fontSize: "clamp(32px, 4vw, 48px)", margin: "6px 0 0" }}>
              Миний захиалгууд
            </h1>
          </div>
          <Link href="/admin" style={{ fontSize: 13, fontWeight: 700, color: "var(--burgundy)" }}>
            Админ удирдлага →
          </Link>
        </div>
        <Suspense fallback={<div className="wy-card" style={{ padding: 28 }}>Уншиж байна...</div>}>
          <OrdersContent />
        </Suspense>
      </div>
    </section>
  );
}
