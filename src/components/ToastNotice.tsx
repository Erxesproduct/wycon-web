"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, X } from "lucide-react";
import { formatMnt } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";

export function ToastNotice() {
  const { toast, cartCount, cartSubtotal, dismissToast } = useStore();
  if (!toast) return null;

  if (toast.showOrderAction) {
    return (
      <div role="status" aria-live="polite" data-testid="cart-toast" className="wy-cart-toast">
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
          <CheckCircle2 size={18} style={{ color: "#4ade80", flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: "#ffffff", lineHeight: 1.25 }}>
              {toast.message}
              {cartCount > 0 && (
                <span style={{ color: "var(--champagne)", fontWeight: 600, marginLeft: 6, fontSize: 12 }}>
                  ({cartCount} ш · {formatMnt(cartSubtotal)})
                </span>
              )}
            </div>
            {toast.subtext && (
              <div style={{ fontSize: 12, color: "rgba(250,245,240,0.75)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2 }}>
                {toast.subtext}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <Link
            href="/checkout"
            data-testid="cart-toast-checkout"
            onClick={dismissToast}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "8px 13px",
              borderRadius: 999,
              background: "linear-gradient(120deg, var(--burgundy) 0%, var(--crimson) 100%)",
              color: "#ffffff",
              fontSize: 12,
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            Захиалга хийх <ArrowRight size={13} />
          </Link>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Мэдэгдэл хаах"
            style={{
              width: 28,
              height: 28,
              borderRadius: 999,
              border: "none",
              background: "rgba(255,255,255,0.1)",
              color: "var(--champagne)",
              cursor: "pointer",
              display: "grid",
              placeItems: "center",
            }}
          >
            <X size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        bottom: 20,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 100,
        background: "rgba(21, 17, 19, 0.96)",
        color: "#ffffff",
        border: "1px solid rgba(212, 177, 140, 0.26)",
        padding: "11px 18px",
        borderRadius: 999,
        boxShadow: "0 18px 40px rgba(0,0,0,0.34)",
        display: "inline-flex",
        alignItems: "center",
        gap: 9,
        fontSize: 13.5,
        fontWeight: 600,
        maxWidth: "calc(100vw - 24px)",
      }}
    >
      <CheckCircle2 size={16} style={{ color: "#4ade80", flexShrink: 0 }} />
      <span>{toast.message}</span>
    </div>
  );
}
