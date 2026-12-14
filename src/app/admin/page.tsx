"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Package, RefreshCw, Settings2, Sparkles, Tag, Truck } from "lucide-react";
import { CATALOG, formatMnt } from "@/lib/catalog";
import { ORDER_STATUS_FLOW, ORDER_STATUS_META } from "@/lib/order-engine";
import { useStore } from "@/lib/store-context";
import type {
  AdminCampaignSettings,
  AdminDeliverySettings,
  OrderStatusKey,
  ProductAdminOverride,
  PromoCode,
  WyconOrder,
} from "@/lib/types";

export default function AdminPage() {
  const { deliverySettings, campaignSettings, refreshAdminConfig, orders: localOrders, updateOrderStatus } = useStore();

  const [tab, setTab] = useState<"delivery" | "promos" | "products" | "campaign" | "orders">("delivery");
  const [notice, setNotice] = useState<string | null>(null);

  // Delivery drafts
  const [stdFee, setStdFee] = useState(deliverySettings.standardFee === null ? "" : String(deliverySettings.standardFee));
  const [sameDayFee, setSameDayFee] = useState(deliverySettings.sameDayFee === null ? "" : String(deliverySettings.sameDayFee));
  const [freeThreshold, setFreeThreshold] = useState(
    deliverySettings.freeDeliveryThreshold === null ? "" : String(deliverySettings.freeDeliveryThreshold)
  );
  const [returnPolicy, setReturnPolicy] = useState(deliverySettings.returnPolicyText);

  // Promo drafts
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [newPromoCode, setNewPromoCode] = useState("");
  const [newPromoType, setNewPromoType] = useState<"percent" | "fixed">("percent");
  const [newPromoValue, setNewPromoValue] = useState("10");
  const [newPromoMin, setNewPromoMin] = useState("0");

  // Campaign drafts
  const [promoStrip, setPromoStrip] = useState(campaignSettings.promoStripText);
  const [heroTitle, setHeroTitle] = useState(campaignSettings.heroTitle);
  const [heroSub, setHeroSub] = useState(campaignSettings.heroSubtitle);

  // Product editor
  const [prodQuery, setProdQuery] = useState("");
  const [overrides, setOverrides] = useState<Record<number, ProductAdminOverride>>({});

  // Orders
  const [serverOrders, setServerOrders] = useState<WyconOrder[]>([]);

  const loadAll = useCallback(async () => {
    try {
      const [cfgRes, ordRes] = await Promise.all([fetch("/api/admin/config"), fetch("/api/orders")]);
      const cfg = (await cfgRes.json()) as {
        ok?: boolean;
        deliverySettings?: AdminDeliverySettings;
        campaignSettings?: AdminCampaignSettings;
        promoCodes?: PromoCode[];
        productOverrides?: Record<number, ProductAdminOverride>;
      };
      if (cfg.ok) {
        if (cfg.promoCodes) setPromos(cfg.promoCodes);
        if (cfg.productOverrides) setOverrides(cfg.productOverrides);
      }
      const ord = (await ordRes.json()) as { ok?: boolean; orders?: WyconOrder[] };
      if (ord.ok && Array.isArray(ord.orders)) setServerOrders(ord.orders);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetch("/api/admin/config"), fetch("/api/orders")])
      .then(async ([cR, oR]) => {
        if (cancelled) return;
        const c = (await cR.json()) as {
          ok?: boolean;
          promoCodes?: PromoCode[];
          productOverrides?: Record<number, ProductAdminOverride>;
        };
        if (c.ok) {
          if (c.promoCodes) setPromos(c.promoCodes);
          if (c.productOverrides) setOverrides(c.productOverrides);
        }
        const o = (await oR.json()) as { ok?: boolean; orders?: WyconOrder[] };
        if (o.ok && Array.isArray(o.orders)) setServerOrders(o.orders);
      })
      .catch(() => {
        // ignore
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const mergedOrders = useMemo(() => {
    const map = new Map<string, WyconOrder>();
    for (const o of localOrders) map.set(o.orderNumber, o);
    for (const o of serverOrders) map.set(o.orderNumber, o);
    return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [localOrders, serverOrders]);

  const filteredProducts = useMemo(() => {
    const q = prodQuery.trim().toLowerCase();
    const list = q
      ? CATALOG.products.filter(
          (p) => p.name.toLowerCase().includes(q) || p.categoryLabel.toLowerCase().includes(q)
        )
      : CATALOG.products;
    return list.slice(0, 20);
  }, [prodQuery]);

  const patchConfig = async (payload: Record<string, unknown>, msg: string) => {
    setNotice(null);
    const res = await fetch("/api/admin/config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await refreshAdminConfig();
      await loadAll();
      setNotice(msg);
    }
  };

  return (
    <section className="wy-section" style={{ paddingTop: 34 }}>
      <div className="wy-container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
          <div>
            <div className="wy-eyebrow">WYCON ADMIN DASHBOARD</div>
            <h1 className="wy-serif" style={{ fontSize: "clamp(32px, 4vw, 48px)", margin: "6px 0 0" }}>
              Дэлгүүрийн удирдлагын самбар
            </h1>
          </div>
          <button type="button" className="wy-btn wy-btn-outline" onClick={() => void loadAll()}>
            <RefreshCw size={14} /> Шинэчлэх
          </button>
        </div>

        {/* KPIs */}
        <div className="wy-grid-4" style={{ marginBottom: 24 }}>
          <div className="wy-card" style={{ padding: 18 }}>
            <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>Нийт бүтээгдэхүүн</div>
            <div className="wy-serif" style={{ fontSize: 32, fontWeight: 700, color: "var(--burgundy)" }}>
              {CATALOG.stats.totalProducts}
            </div>
          </div>
          <div className="wy-card" style={{ padding: 18 }}>
            <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>Бэлэн / Хямдралтай</div>
            <div className="wy-serif" style={{ fontSize: 32, fontWeight: 700 }}>
              {CATALOG.stats.inStockProducts} / {CATALOG.stats.onSaleProducts}
            </div>
          </div>
          <div className="wy-card" style={{ padding: 18 }}>
            <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>Идэвхтэй промо код</div>
            <div className="wy-serif" style={{ fontSize: 32, fontWeight: 700, color: "var(--emerald)" }}>
              {promos.filter((p) => p.active).length}
            </div>
          </div>
          <div className="wy-card" style={{ padding: 18 }}>
            <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>Бүртгэгдсэн захиалга</div>
            <div className="wy-serif" style={{ fontSize: 32, fontWeight: 700, color: "var(--burgundy)" }}>
              {mergedOrders.length}
            </div>
          </div>
        </div>

        {/* Section Tabs */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 22 }}>
          {[
            { id: "delivery", label: "Хүргэлт & Буцаалт", icon: <Truck size={14} /> },
            { id: "promos", label: "Промо код", icon: <Tag size={14} /> },
            { id: "products", label: "Бүтээгдэхүүн & Үнэ", icon: <Settings2 size={14} /> },
            { id: "campaign", label: "Нүүр кампанит", icon: <Sparkles size={14} /> },
            { id: "orders", label: `Захиалга (${mergedOrders.length})`, icon: <Package size={14} /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "9px 16px",
                borderRadius: 999,
                border: tab === t.id ? "none" : "1px solid var(--border-strong)",
                background: tab === t.id ? "var(--burgundy)" : "#ffffff",
                color: tab === t.id ? "#ffffff" : "var(--ink)",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {notice && (
          <div style={{ marginBottom: 18, padding: "11px 16px", borderRadius: 12, background: "rgba(23, 156, 99, 0.1)", color: "#15803d", display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 700 }}>
            <CheckCircle2 size={16} /> {notice}
          </div>
        )}

        {tab === "delivery" && (
          <form
            className="wy-card"
            style={{ padding: 24, maxWidth: 680, display: "flex", flexDirection: "column", gap: 14 }}
            onSubmit={(e) => {
              e.preventDefault();
              void patchConfig(
                {
                  deliverySettings: {
                    standardFee: stdFee === "" ? null : Number(stdFee),
                    sameDayFee: sameDayFee === "" ? null : Number(sameDayFee),
                    freeDeliveryThreshold: freeThreshold === "" ? null : Number(freeThreshold),
                    returnPolicyText: returnPolicy,
                  },
                },
                "Хүргэлт ба буцаалтын тохиргоо хадгалагдлаа."
              );
            }}
          >
            <h2 className="wy-serif" style={{ fontSize: 26, margin: 0 }}>Хүргэлтийн төлбөр ба босго тохируулах</h2>
            <p style={{ margin: 0, fontSize: 13, color: "var(--ink-muted)" }}>
              Хоосон орхивол &ldquo;Тохируулсан нөхцөлөөр&rdquo; гэж харуулна; тоо оруулбал сагс болон checkout дээр автоматаар тооцоолно.
            </p>
            <div className="wy-grid-3" style={{ gap: 12 }}>
              <div>
                <label htmlFor="adm-std" style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>Стандарт хүргэлт (₮)</label>
                <input id="adm-std" type="number" min={0} className="wy-input" value={stdFee} onChange={(e) => setStdFee(e.target.value)} placeholder="Тохируулаагүй" />
              </div>
              <div>
                <label htmlFor="adm-sd" style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>Тухайн өдрийн (₮)</label>
                <input id="adm-sd" type="number" min={0} className="wy-input" value={sameDayFee} onChange={(e) => setSameDayFee(e.target.value)} placeholder="Тохируулаагүй" />
              </div>
              <div>
                <label htmlFor="adm-free" style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>Үнэгүй босго (₮)</label>
                <input id="adm-free" type="number" min={0} className="wy-input" value={freeThreshold} onChange={(e) => setFreeThreshold(e.target.value)} placeholder="Тохируулаагүй" />
              </div>
            </div>
            <div>
              <label htmlFor="adm-ret" style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>Буцаалтын нөхцөл</label>
              <textarea id="adm-ret" rows={3} className="wy-textarea" value={returnPolicy} onChange={(e) => setReturnPolicy(e.target.value)} />
            </div>
            <button type="submit" className="wy-btn wy-btn-primary" style={{ alignSelf: "flex-start" }}>
              Хадгалах
            </button>
          </form>
        )}

        {tab === "promos" && (
          <div className="wy-grid-2" style={{ gap: 22, alignItems: "start" }}>
            <form
              className="wy-card"
              style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPromoCode.trim()) return;
                void patchConfig(
                  {
                    upsertPromo: {
                      code: newPromoCode.trim().toUpperCase(),
                      type: newPromoType,
                      value: Number(newPromoValue) || 10,
                      minSubtotal: Number(newPromoMin) || 0,
                      expiresAt: new Date(Date.now() + 30 * 86400_000).toISOString(),
                      active: true,
                      description: `${newPromoCode.trim().toUpperCase()} хөнгөлөлт`,
                    },
                  },
                  "Шинэ промо код бүртгэгдлээ."
                );
                setNewPromoCode("");
              }}
            >
              <h2 className="wy-serif" style={{ fontSize: 24, margin: 0 }}>Шинэ промо код үүсгэх</h2>
              <input type="text" className="wy-input" value={newPromoCode} onChange={(e) => setNewPromoCode(e.target.value)} placeholder="Код (жишээ: WYCON10)" required />
              <div className="wy-grid-2" style={{ gap: 10 }}>
                <select className="wy-select" value={newPromoType} onChange={(e) => setNewPromoType(e.target.value as "percent" | "fixed")}>
                  <option value="percent">Хувиар (%)</option>
                  <option value="fixed">Тогтмол дүн (₮)</option>
                </select>
                <input type="number" min={1} className="wy-input" value={newPromoValue} onChange={(e) => setNewPromoValue(e.target.value)} placeholder="Утга" />
              </div>
              <input type="number" min={0} className="wy-input" value={newPromoMin} onChange={(e) => setNewPromoMin(e.target.value)} placeholder="Доод захиалгын дүн (₮)" />
              <button type="submit" className="wy-btn wy-btn-primary">Промо код нэмэх</button>
            </form>

            <div className="wy-card" style={{ padding: 24 }}>
              <h2 className="wy-serif" style={{ fontSize: 24, margin: "0 0 14px" }}>Бүртгэлтэй промо кодууд</h2>
              {promos.length === 0 ? (
                <p style={{ color: "var(--ink-muted)", fontSize: 14, margin: 0 }}>Одоогоор үүсгэсэн промо код алга байна.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {promos.map((p) => (
                    <div key={p.code} style={{ padding: 12, borderRadius: 12, background: "var(--ivory-soft)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                      <div>
                        <strong>{p.code}</strong> — {p.type === "percent" ? `${p.value}%` : formatMnt(p.value)}
                        <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>Доод дүн: {formatMnt(p.minSubtotal)}</div>
                      </div>
                      <button
                        type="button"
                        className="wy-btn wy-btn-outline"
                        style={{ minHeight: 34, padding: "6px 12px", fontSize: 11.5 }}
                        onClick={() => void patchConfig({ togglePromo: { code: p.code, active: !p.active } }, `${p.code} төлөв шинэчлэгдлээ.`)}
                      >
                        {p.active ? "Идэвхтэй" : "Идэвхгүй"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "products" && (
          <div className="wy-card" style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
              <h2 className="wy-serif" style={{ fontSize: 24, margin: 0 }}>Бүтээгдэхүүний үнэ ба үлдэгдэл засах ({CATALOG.stats.totalProducts})</h2>
              <input
                type="text"
                className="wy-input"
                style={{ maxWidth: 320 }}
                value={prodQuery}
                onChange={(e) => setProdQuery(e.target.value)}
                placeholder="Бүтээгдэхүүн хайх..."
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {filteredProducts.map((p) => {
                const ov = overrides[p.id];
                const curPrice = ov?.price ?? p.price;
                const curStock = ov?.stock ?? p.stock;
                return (
                  <div key={p.id} style={{ padding: 12, borderRadius: 12, border: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                      <img src={p.thumbnail} alt={p.name} style={{ width: 44, height: 44, objectFit: "contain", borderRadius: 8, background: "var(--ivory)" }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>{p.categoryLabel} · {formatMnt(curPrice)} · Үлдэгдэл: {curStock}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="wy-btn wy-btn-outline"
                        style={{ minHeight: 34, padding: "6px 12px", fontSize: 11.5 }}
                        onClick={() => void patchConfig({ productUpdate: { productId: p.id, patch: { stock: curStock + 5, inStock: true } } }, `${p.name} нөөц +5 нэмэгдлээ.`)}
                      >
                        +5 нөөц
                      </button>
                      <button
                        type="button"
                        className="wy-btn wy-btn-outline"
                        style={{ minHeight: 34, padding: "6px 12px", fontSize: 11.5 }}
                        onClick={() => void patchConfig({ productUpdate: { productId: p.id, patch: { stock: 0, inStock: false } } }, `${p.name} дууссан болголоо.`)}
                      >
                        Дууссан болгох
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "campaign" && (
          <form
            className="wy-card"
            style={{ padding: 24, maxWidth: 680, display: "flex", flexDirection: "column", gap: 14 }}
            onSubmit={(e) => {
              e.preventDefault();
              void patchConfig(
                { campaignSettings: { promoStripText: promoStrip, heroTitle, heroSubtitle: heroSub } },
                "Нүүр хуудасны кампанит тохиргоо шинэчлэгдлээ."
              );
            }}
          >
            <h2 className="wy-serif" style={{ fontSize: 26, margin: 0 }}>Нүүр хуудасны кампанит удирдах</h2>
            <div>
              <label htmlFor="adm-strip" style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>Дээд мэдээллийн тууз</label>
              <input id="adm-strip" className="wy-input" value={promoStrip} onChange={(e) => setPromoStrip(e.target.value)} />
            </div>
            <div>
              <label htmlFor="adm-htitle" style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>Нүүр гарчиг</label>
              <input id="adm-htitle" className="wy-input" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} />
            </div>
            <div>
              <label htmlFor="adm-hsub" style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>Нүүр тайлбар</label>
              <textarea id="adm-hsub" rows={3} className="wy-textarea" value={heroSub} onChange={(e) => setHeroSub(e.target.value)} />
            </div>
            <button type="submit" className="wy-btn wy-btn-primary" style={{ alignSelf: "flex-start" }}>
              Кампанит хадгалах
            </button>
          </form>
        )}

        {tab === "orders" && (
          <div className="wy-card" style={{ padding: 24 }}>
            <h2 className="wy-serif" style={{ fontSize: 24, margin: "0 0 16px" }}>Захиалгын удирдлага</h2>
            {mergedOrders.length === 0 ? (
              <p style={{ color: "var(--ink-muted)", fontSize: 14, margin: 0 }}>Одоогоор бүртгэгдсэн захиалга алга байна.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {mergedOrders.map((order) => (
                  <div key={order.orderNumber} style={{ padding: 14, borderRadius: 12, background: "var(--ivory-soft)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                    <div>
                      <strong>#{order.orderNumber}</strong> · {order.customer.name} ({order.customer.phone})
                      <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
                        {formatMnt(order.finalTotal)} · {order.deliveryLabel}
                      </div>
                    </div>
                    <select
                      aria-label={`Захиалга ${order.orderNumber} төлөв`}
                      className="wy-select"
                      style={{ maxWidth: 230 }}
                      value={order.status}
                      onChange={async (e) => {
                        const st = e.target.value as OrderStatusKey;
                        updateOrderStatus(order.orderNumber, st, ORDER_STATUS_META[st].description);
                        await fetch("/api/orders", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ orderNumber: order.orderNumber, status: st }),
                        });
                        await loadAll();
                      }}
                    >
                      {ORDER_STATUS_FLOW.map((st) => (
                        <option key={st} value={st}>{ORDER_STATUS_META[st].label}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
