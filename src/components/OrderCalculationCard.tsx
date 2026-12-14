"use client";

import React from "react";
import { ShieldCheck, Tag } from "lucide-react";
import { formatMnt } from "@/lib/catalog";

export interface CalcLine {
  key: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

interface OrderCalculationCardProps {
  title?: string;
  items: CalcLine[];
  productSubtotal: number;
  promoCode?: string;
  promoDiscount?: number;
  deliveryFee: number;
  deliveryFeeConfigured: boolean;
  deliveryFeeLabel: string;
  freeThreshold?: number | null;
  serverVerified?: boolean;
  promoSlot?: React.ReactNode;
  footerSlot?: React.ReactNode;
}

export function OrderCalculationCard({
  title = "Захиалгын тооцоолол",
  items,
  productSubtotal,
  promoCode,
  promoDiscount = 0,
  deliveryFee,
  deliveryFeeConfigured,
  deliveryFeeLabel,
  freeThreshold,
  serverVerified = false,
  promoSlot,
  footerSlot,
}: OrderCalculationCardProps) {
  const safeSub = Math.max(0, Math.round(productSubtotal));
  const safeDisc = Math.max(0, Math.min(safeSub, Math.round(promoDiscount)));
  const safeDelivery = deliveryFeeConfigured ? Math.max(0, Math.round(deliveryFee)) : 0;
  const finalTotal = Math.max(0, safeSub - safeDisc + safeDelivery);

  const remainingForFree =
    typeof freeThreshold === "number" && freeThreshold > 0
      ? Math.max(0, freeThreshold - (safeSub - safeDisc))
      : null;

  return (
    <div className="wy-calc-panel" data-testid="order-calculation-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <h2 className="wy-serif" style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#ffffff" }}>
          {title}
        </h2>
        {serverVerified && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11.5, fontWeight: 600, color: "#4ade80" }}>
            <ShieldCheck size={13} /> Серверээр баталгаажсан
          </span>
        )}
      </div>

      {items.length > 0 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 9,
            marginBottom: 14,
            maxHeight: 200,
            overflowY: "auto",
            paddingRight: 4,
          }}
        >
          {items.map((item) => (
            <div
              key={item.key}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: 10,
                fontSize: 13,
              }}
            >
              <span style={{ color: "rgba(250, 245, 240, 0.82)", minWidth: 0 }}>
                {item.name}{" "}
                <span style={{ color: "var(--champagne)", whiteSpace: "nowrap" }}>× {item.quantity}</span>
              </span>
              <strong style={{ color: "#ffffff", whiteSpace: "nowrap" }}>
                {formatMnt(item.unitPrice * item.quantity)}
              </strong>
            </div>
          ))}
        </div>
      )}

      {promoSlot && <div style={{ marginBottom: 14 }}>{promoSlot}</div>}

      <div style={{ display: "flex", flexDirection: "column", gap: 9, fontSize: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <span style={{ color: "rgba(250, 245, 240, 0.72)" }}>Бүтээгдэхүүний дүн</span>
          <strong data-testid="calc-subtotal">{formatMnt(safeSub)}</strong>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <span style={{ color: "rgba(250, 245, 240, 0.72)", display: "inline-flex", alignItems: "center", gap: 5 }}>
            Хөнгөлөлт
            {promoCode && (
              <span style={{ fontSize: 11, color: "var(--champagne)", display: "inline-flex", alignItems: "center", gap: 3 }}>
                <Tag size={11} /> {promoCode}
              </span>
            )}
          </span>
          <strong data-testid="calc-discount" style={{ color: safeDisc > 0 ? "#4ade80" : "rgba(250,245,240,0.7)" }}>
            {safeDisc > 0 ? `-${formatMnt(safeDisc)}` : "0₮"}
          </strong>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
          <span style={{ color: "rgba(250, 245, 240, 0.72)" }}>Хүргэлт</span>
          <strong
            data-testid="calc-delivery"
            style={{
              color: deliveryFeeConfigured && safeDelivery === 0 ? "#4ade80" : "#ffffff",
              textAlign: "right",
              fontSize: deliveryFeeConfigured ? 14 : 12.5,
            }}
          >
            {deliveryFeeLabel}
          </strong>
        </div>
      </div>

      <div
        style={{
          marginTop: 16,
          paddingTop: 14,
          borderTop: "1px solid rgba(255, 255, 255, 0.14)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 12,
        }}
      >
        <span style={{ fontSize: 15, fontWeight: 700, color: "#ffffff" }}>Нийт төлөх</span>
        <strong
          data-testid="calc-total"
          className="wy-serif"
          style={{ fontSize: 28, fontWeight: 700, color: "#ffffff", whiteSpace: "nowrap" }}
        >
          {formatMnt(finalTotal)}
        </strong>
      </div>

      {remainingForFree !== null && (
        <div
          style={{
            marginTop: 14,
            padding: "10px 12px",
            borderRadius: 12,
            background: "rgba(255, 255, 255, 0.06)",
            fontSize: 12.5,
            color: remainingForFree === 0 ? "#4ade80" : "var(--champagne)",
          }}
        >
          {remainingForFree === 0
            ? "Үнэгүй хүргэлтийн нөхцөл хангагдлаа."
            : `Үнэгүй хүргэлт авахад ${formatMnt(remainingForFree)} дутуу байна.`}
        </div>
      )}

      <div style={{ marginTop: 12, fontSize: 11.5, color: "rgba(250, 245, 240, 0.65)", lineHeight: 1.55 }}>
        Төлбөр 100% төлөгдсөнөөр захиалга баталгаажна. Бүх үнэ болон үлдэгдэл сервер дээр дахин шалгагдана.
      </div>

      {footerSlot && <div style={{ marginTop: 16 }}>{footerSlot}</div>}
    </div>
  );
}
