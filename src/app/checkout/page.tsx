"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Landmark,
  QrCode,
  ShoppingBag,
  Tag,
  Truck,
  Zap,
} from "lucide-react";
import { CATALOG, formatMnt } from "@/lib/catalog";
import { UB_DISTRICTS } from "@/lib/order-engine";
import { useStore } from "@/lib/store-context";
import type {
  DeliveryMethodKey,
  OrderCalculationResult,
  PaymentMethodKey,
  WyconOrder,
} from "@/lib/types";
import { OrderCalculationCard } from "@/components/OrderCalculationCard";

let idemSeq = 0;
function nextIdempotencyKey(): string {
  idemSeq += 1;
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `wy-${crypto.randomUUID()}`;
  }
  return `wy-${Date.now()}-${idemSeq}`;
}

const STEPS = [
  { id: 1, title: "Харилцагч" },
  { id: 2, title: "Хүргэлт" },
  { id: 3, title: "Төлбөр" },
  { id: 4, title: "Баталгаажуулах" },
] as const;

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartSubtotal, deliverySettings, saveOrder } = useStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  // Step 1
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState<string>(UB_DISTRICTS[0]);
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  // Step 2
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodKey>("standard_72h");
  const [branchId, setBranchId] = useState(CATALOG.shop.branches[0]?.id || "marshall-town");

  // Step 3
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodKey>("storepay");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");

  const [serverCalc, setServerCalc] = useState<OrderCalculationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey] = useState<string>(() => nextIdempotencyKey());

  const selectedBranch = useMemo(
    () => CATALOG.shop.branches.find((b) => b.id === branchId) || CATALOG.shop.branches[0],
    [branchId]
  );

  useEffect(() => {
    if (cart.length === 0) return;
    let cancelled = false;
    fetch("/api/order/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart.map((c) => ({ productId: c.productId, variantId: c.variantId, quantity: c.quantity })),
        deliveryMethod,
        promoCode: appliedPromo || undefined,
      }),
    })
      .then((res) => res.json())
      .then((data: { ok?: boolean; calculation?: OrderCalculationResult; error?: string }) => {
        if (cancelled) return;
        if (data.ok && data.calculation) {
          setServerCalc(data.calculation);
        } else if (data.error) {
          setErrorMsg(data.error);
        }
      })
      .catch(() => {
        // ignore
      });
    return () => {
      cancelled = true;
    };
  }, [cart, deliveryMethod, appliedPromo]);

  const activeCalc = cart.length === 0 ? null : serverCalc;
  const effectiveSubtotal = activeCalc ? activeCalc.productSubtotal : cartSubtotal;
  const effectiveDiscount = activeCalc ? activeCalc.promoDiscount : 0;
  const effectiveDeliveryFee = activeCalc ? activeCalc.deliveryFee : 0;
  const effectiveDeliveryConfigured = activeCalc ? activeCalc.deliveryFeeConfigured : deliveryMethod === "branch_pickup";
  const effectiveDeliveryLabel = activeCalc
    ? activeCalc.deliveryFeeLabel
    : deliveryMethod === "branch_pickup"
    ? "Салбараас авах (0₮)"
    : deliveryMethod === "same_day"
    ? "Нэмэлт төлбөртэй (тохируулсан нөхцөлөөр)"
    : "Тохируулсан нөхцөлөөр (72 цаг)";
  const effectiveTotal = activeCalc ? activeCalc.finalTotal : Math.max(0, effectiveSubtotal - effectiveDiscount);

  const validateStep1 = (): boolean => {
    if (name.trim().length < 2) {
      setErrorMsg("Захиалагчийн овог, нэрээ оруулна уу.");
      return false;
    }
    if (!/^\d{8}$/.test(phone.replace(/\s+/g, "").trim())) {
      setErrorMsg("8 оронтой хүчинтэй утасны дугаар оруулна уу.");
      return false;
    }
    if (deliveryMethod !== "branch_pickup" && address.trim().length < 5) {
      setErrorMsg("Хүргэлтийн дэлгэрэнгүй хаягаа оруулна уу.");
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const handleSubmit = async () => {
    if (submitting) return;
    if (!validateStep1()) return;
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          items: cart.map((c) => ({ productId: c.productId, variantId: c.variantId, quantity: c.quantity })),
          deliveryMethod,
          branchName: selectedBranch ? `${selectedBranch.name} (${selectedBranch.address})` : undefined,
          promoCode: appliedPromo || undefined,
          paymentMethod,
          customer: {
            name: name.trim(),
            phone: phone.replace(/\s+/g, "").trim(),
            email: email.trim() || undefined,
            district,
            address: address.trim(),
            notes: notes.trim() || undefined,
          },
        }),
      });
      const data = (await res.json()) as { ok?: boolean; order?: WyconOrder; error?: string };
      if (!res.ok || !data.ok || !data.order) {
        setErrorMsg(data.error || "Захиалга бүртгэхэд алдаа гарлаа.");
        setSubmitting(false);
        return;
      }
      saveOrder(data.order);
      router.push(`/orders?order=${encodeURIComponent(data.order.orderNumber)}`);
    } catch {
      setErrorMsg("Сервертэй холбогдоход алдаа гарлаа.");
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <section className="wy-section" style={{ paddingTop: 48 }}>
        <div className="wy-container" style={{ maxWidth: 620 }}>
          <div className="wy-card" style={{ padding: "54px 24px", textAlign: "center" }}>
            <ShoppingBag size={42} strokeWidth={1.3} style={{ color: "var(--rose-muted)", marginBottom: 14 }} />
            <h1 className="wy-serif" style={{ fontSize: 30, margin: "0 0 8px" }}>
              Захиалга хийх бүтээгдэхүүн алга байна
            </h1>
            <p style={{ color: "var(--ink-muted)", fontSize: 14.5, marginBottom: 22 }}>
              Эхлээд сагсандаа WYCON бүтээгдэхүүн нэмээд захиалгаа үргэлжлүүлээрэй.
            </p>
            <Link href="/products" className="wy-btn wy-btn-primary">
              Бүтээгдэхүүн сонгох <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const summaryPanel = (
    <OrderCalculationCard
      title="Захиалгын тооцоолол"
      items={cart.map((c) => ({
        key: `${c.productId}-${c.variantId || "default"}`,
        name: c.variantName ? `${c.name} (${c.variantName})` : c.name,
        unitPrice: c.price,
        quantity: c.quantity,
      }))}
      productSubtotal={effectiveSubtotal}
      promoCode={activeCalc?.promoCode}
      promoDiscount={effectiveDiscount}
      deliveryFee={effectiveDeliveryFee}
      deliveryFeeConfigured={effectiveDeliveryConfigured}
      deliveryFeeLabel={effectiveDeliveryLabel}
      freeThreshold={deliverySettings.freeDeliveryThreshold}
      serverVerified={Boolean(activeCalc)}
      promoSlot={
        <div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="Промо код..."
              style={{
                flex: 1,
                minWidth: 0,
                height: 36,
                padding: "0 12px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.22)",
                background: "rgba(255,255,255,0.08)",
                color: "#ffffff",
                fontSize: 12.5,
              }}
            />
            <button
              type="button"
              onClick={() => setAppliedPromo(promoInput.trim())}
              style={{
                height: 36,
                paddingInline: 12,
                borderRadius: 999,
                border: "1px solid rgba(212,177,140,0.4)",
                background: "rgba(212,177,140,0.16)",
                color: "#ffffff",
                fontSize: 11.5,
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <Tag size={12} /> Хэрэглэх
            </button>
          </div>
          {activeCalc?.promoError && (
            <div style={{ color: "#fda4af", fontSize: 11.5, marginTop: 5 }}>{activeCalc.promoError}</div>
          )}
        </div>
      }
    />
  );

  return (
    <section className="wy-section" style={{ paddingTop: 32 }}>
      <div className="wy-container">
        <div style={{ marginBottom: 22 }}>
          <div className="wy-eyebrow">WYCON CHECKOUT · 100% ТӨЛБӨРӨӨР БАТАЛГААЖНА</div>
          <h1 className="wy-serif" style={{ fontSize: "clamp(32px, 4vw, 48px)", margin: "6px 0 0" }}>
            Захиалга баталгаажуулах
          </h1>
        </div>

        {/* Mobile Expandable Summary */}
        <div className="wy-mobile-summary" style={{ marginBottom: 18 }}>
          <button
            type="button"
            onClick={() => setMobileSummaryOpen((o) => !o)}
            style={{
              width: "100%",
              padding: "14px 18px",
              borderRadius: 16,
              border: "none",
              background: "var(--obsidian)",
              color: "#ffffff",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              cursor: "pointer",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 700 }}>
              Захиалгын тооцоо ({cart.reduce((s, c) => s + c.quantity, 0)} ш)
              {mobileSummaryOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </span>
            <strong className="wy-serif" style={{ fontSize: 22 }}>
              {formatMnt(effectiveTotal)}
            </strong>
          </button>
          {mobileSummaryOpen && <div style={{ marginTop: 10 }}>{summaryPanel}</div>}
        </div>

        {/* Stepper (2x2 on mobile -> zero truncation!) */}
        <div className="wy-checkout-steps" data-testid="checkout-steps">
          {STEPS.map((s) => {
            const done = step > s.id;
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                className="wy-checkout-step-btn"
                data-active={active ? "true" : "false"}
                data-done={done ? "true" : "false"}
                onClick={() => {
                  if (s.id < step) setStep(s.id);
                }}
                style={{ cursor: s.id < step ? "pointer" : "default" }}
              >
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 999,
                    background: done ? "var(--emerald)" : active ? "var(--burgundy)" : "var(--ivory-soft)",
                    color: done || active ? "#ffffff" : "var(--ink-muted)",
                    display: "inline-grid",
                    placeItems: "center",
                    fontSize: 11.5,
                    flexShrink: 0,
                  }}
                >
                  {done ? <Check size={12} /> : s.id}
                </span>
                <span className="wy-checkout-step-label">{s.title}</span>
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <div
            role="alert"
            style={{
              marginBottom: 18,
              padding: "12px 16px",
              borderRadius: 12,
              background: "rgba(200, 30, 50, 0.08)",
              border: "1px solid rgba(200, 30, 50, 0.28)",
              color: "#991b1b",
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 13.5,
              fontWeight: 600,
            }}
          >
            <AlertCircle size={17} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="wy-checkout-grid">
          <div className="wy-card wy-checkout-card" data-testid="checkout-form-card">
            {step === 1 && (
              <div>
                <h2 className="wy-serif" style={{ fontSize: 28, margin: "0 0 6px" }}>
                  1. Харилцагчийн мэдээлэл
                </h2>
                <p style={{ fontSize: 13.5, color: "var(--ink-muted)", margin: "0 0 20px" }}>
                  Захиалга хүргэх болон холбогдох мэдээллээ бөглөнө үү.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div>
                    <label htmlFor="chk-name" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                      Овог, нэр *
                    </label>
                    <input id="chk-name" data-testid="checkout-name" type="text" className="wy-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Жишээ: Анужин" />
                  </div>
                  <div>
                    <label htmlFor="chk-phone" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                      Утасны дугаар (8 оронтой) *
                    </label>
                    <input id="chk-phone" data-testid="checkout-phone" type="tel" inputMode="numeric" className="wy-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="89110030" />
                  </div>
                  <div>
                    <label htmlFor="chk-email" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                      Имэйл хаяг (заавал биш)
                    </label>
                    <input id="chk-email" type="email" className="wy-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
                  </div>
                  <div>
                    <label htmlFor="chk-district" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                      Дүүрэг *
                    </label>
                    <select id="chk-district" className="wy-select" value={district} onChange={(e) => setDistrict(e.target.value)}>
                      {UB_DISTRICTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="chk-address" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                      Хүргэлтийн дэлгэрэнгүй хаяг *
                    </label>
                    <input id="chk-address" data-testid="checkout-address" type="text" className="wy-input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Хороо, байр, орц, давхар, тоот" />
                  </div>
                  <div>
                    <label htmlFor="chk-notes" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                      Нэмэлт тэмдэглэл (заавал биш)
                    </label>
                    <input id="chk-notes" type="text" className="wy-input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Очихоосоо өмнө залгаарай" />
                  </div>
                </div>

                <div className="wy-checkout-actions">
                  <Link href="/cart" className="wy-btn wy-btn-outline">
                    <ArrowLeft size={15} /> Сагс руу буцах
                  </Link>
                  <button
                    type="button"
                    data-testid="checkout-next-1"
                    className="wy-btn wy-btn-primary"
                    onClick={() => {
                      if (validateStep1()) setStep(2);
                    }}
                  >
                    Хүргэлт сонгох <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="wy-serif" style={{ fontSize: 28, margin: "0 0 6px" }}>
                  2. Хүргэлтийн нөхцөл
                </h2>
                <p style={{ fontSize: 13.5, color: "var(--ink-muted)", margin: "0 0 18px" }}>
                  {deliverySettings.standardEtaText}. {deliverySettings.sameDayNote}.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {[
                    {
                      key: "standard_72h" as DeliveryMethodKey,
                      title: "Стандарт хүргэлт (72 цагийн дотор)",
                      desc:
                        deliverySettings.standardFee !== null
                          ? `Тохируулсан хүргэлтийн төлбөр: ${formatMnt(deliverySettings.standardFee)}`
                          : "Хүргэлтийн төлбөрийг тохируулсан нөхцөлөөр бодно",
                      icon: <Truck size={18} style={{ color: "var(--burgundy)" }} />,
                    },
                    {
                      key: "same_day" as DeliveryMethodKey,
                      title: "Тухайн өдрийн хүргэлт (нэмэлт төлбөртэй)",
                      desc:
                        deliverySettings.sameDayFee !== null
                          ? `Нэмэлт хүргэлтийн төлбөр: ${formatMnt(deliverySettings.sameDayFee)}`
                          : "Тухайн өдрөө хүргүүлэн авахад нэмэлт төлбөр төлөх шаардлагатай",
                      icon: <Zap size={18} style={{ color: "var(--crimson)" }} />,
                    },
                    {
                      key: "branch_pickup" as DeliveryMethodKey,
                      title: "Салбараас өөрөө авах (0₮)",
                      desc: "Маршал таун эсвэл Шангри-Ла Молл салбараас авах",
                      icon: <Building2 size={18} style={{ color: "var(--burgundy)" }} />,
                    },
                  ].map((opt) => (
                    <label
                      key={opt.key}
                      style={{
                        padding: 15,
                        borderRadius: 14,
                        border: deliveryMethod === opt.key ? "1.5px solid var(--burgundy)" : "1px solid var(--border-strong)",
                        background: deliveryMethod === opt.key ? "rgba(109, 22, 46, 0.06)" : "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="radio"
                        name="deliveryMethod"
                        checked={deliveryMethod === opt.key}
                        onChange={() => setDeliveryMethod(opt.key)}
                        style={{ accentColor: "var(--burgundy)" }}
                      />
                      {opt.icon}
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{opt.title}</div>
                        <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>

                {deliveryMethod === "branch_pickup" && (
                  <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
                    {CATALOG.shop.branches.map((b) => (
                      <label
                        key={b.id}
                        style={{
                          padding: 12,
                          borderRadius: 12,
                          border: branchId === b.id ? "1.5px solid var(--burgundy)" : "1px solid var(--border-subtle)",
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="radio"
                          name="branch"
                          checked={branchId === b.id}
                          onChange={() => setBranchId(b.id)}
                          style={{ accentColor: "var(--burgundy)" }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13.5 }}>{b.name}</div>
                          <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>{b.address}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}

                <div className="wy-checkout-actions">
                  <button type="button" className="wy-btn wy-btn-outline" onClick={() => setStep(1)}>
                    <ArrowLeft size={15} /> Буцах
                  </button>
                  <button type="button" data-testid="checkout-next-2" className="wy-btn wy-btn-primary" onClick={() => setStep(3)}>
                    Төлбөр сонгох <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="wy-serif" style={{ fontSize: 28, margin: "0 0 6px" }}>
                  3. Төлбөрийн сонголт
                </h2>
                <p style={{ fontSize: 13.5, color: "var(--ink-muted)", margin: "0 0 18px" }}>
                  Төлбөр 100% төлөгдсөнөөр таны захиалга баталгаажна. Storepay болон Pocket Zero хуваан төлөлт боломжтой.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[
                    {
                      key: "storepay" as PaymentMethodKey,
                      title: "Storepay (Хуваан төлөлт)",
                      desc: "Хүүгүй хуваан төлөх сонголт · захиалга бүртгэгдмэгц Storepay нэхэмжлэх илгээгдэнэ",
                      icon: <CreditCard size={18} style={{ color: "var(--burgundy)" }} />,
                    },
                    {
                      key: "pocket_zero" as PaymentMethodKey,
                      title: "Pocket Zero (Хуваан төлөлт)",
                      desc: "Pocket Zero апп-аар хуваан төлөх сонголт",
                      icon: <CreditCard size={18} style={{ color: "var(--crimson)" }} />,
                    },
                    {
                      key: "qpay" as PaymentMethodKey,
                      title: "QPay (Онлайн QR)",
                      desc: "Мерчант түлхүүр холбогдсон үед шууд QR үүсгэнэ",
                      icon: <QrCode size={18} style={{ color: "var(--burgundy)" }} />,
                    },
                    {
                      key: "bank_transfer" as PaymentMethodKey,
                      title: "Дансаар шилжүүлэх",
                      desc: "Захиалгын дугаараар 100% шилжүүлж баталгаажуулах",
                      icon: <Landmark size={18} style={{ color: "var(--burgundy)" }} />,
                    },
                    {
                      key: "branch_pickup_pay" as PaymentMethodKey,
                      title: "Салбар дээр төлөх (Маршал таун / Шангри-Ла Молл)",
                      desc: "Салбар дэлгүүр дээр бэлэн, карт, Storepay эсвэл Pocket Zero-оор төлөх",
                      icon: <Building2 size={18} style={{ color: "var(--burgundy)" }} />,
                    },
                  ].map((opt) => (
                    <label
                      key={opt.key}
                      style={{
                        padding: 14,
                        borderRadius: 14,
                        border: paymentMethod === opt.key ? "1.5px solid var(--burgundy)" : "1px solid var(--border-strong)",
                        background: paymentMethod === opt.key ? "rgba(109, 22, 46, 0.06)" : "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === opt.key}
                        onChange={() => setPaymentMethod(opt.key)}
                        style={{ accentColor: "var(--burgundy)" }}
                      />
                      {opt.icon}
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{opt.title}</div>
                        <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="wy-checkout-actions">
                  <button type="button" className="wy-btn wy-btn-outline" onClick={() => setStep(2)}>
                    <ArrowLeft size={15} /> Буцах
                  </button>
                  <button type="button" data-testid="checkout-next-3" className="wy-btn wy-btn-primary" onClick={() => setStep(4)}>
                    Хянаж баталгаажуулах <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <h2 className="wy-serif" style={{ fontSize: 28, margin: "0 0 6px" }}>
                  4. Захиалгаа хянаж илгээх
                </h2>
                <p style={{ fontSize: 13.5, color: "var(--ink-muted)", margin: "0 0 18px" }}>
                  Бүх дүн, хөнгөлөлт болон үлдэгдэл сервер дээр дахин баталгаажина.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: 14 }}>
                  <div style={{ padding: 14, borderRadius: 12, background: "var(--ivory-soft)" }}>
                    <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--burgundy)", marginBottom: 4 }}>
                      Харилцагч
                    </div>
                    <div><strong>{name}</strong> · {phone}</div>
                    {email && <div style={{ fontSize: 13, color: "var(--ink-muted)" }}>{email}</div>}
                  </div>
                  <div style={{ padding: 14, borderRadius: 12, background: "var(--ivory-soft)" }}>
                    <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--burgundy)", marginBottom: 4 }}>
                      Хүргэлт
                    </div>
                    {deliveryMethod === "branch_pickup" ? (
                      <div><strong>Салбараас өөрөө авах:</strong> {selectedBranch?.name} ({selectedBranch?.address})</div>
                    ) : (
                      <div>
                        <strong>{deliveryMethod === "same_day" ? "Тухайн өдрийн хүргэлт" : "Стандарт хүргэлт (72 цаг)"}</strong> — {district}, {address}
                      </div>
                    )}
                  </div>
                  <div style={{ padding: 14, borderRadius: 12, background: "var(--ivory-soft)" }}>
                    <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--burgundy)", marginBottom: 4 }}>
                      Төлбөрийн хэлбэр
                    </div>
                    <strong>
                      {paymentMethod === "storepay"
                        ? "Storepay"
                        : paymentMethod === "pocket_zero"
                        ? "Pocket Zero"
                        : paymentMethod === "qpay"
                        ? "QPay"
                        : paymentMethod === "bank_transfer"
                        ? "Дансаар шилжүүлэх"
                        : "Салбар дээр төлөх"}
                    </strong>
                  </div>
                </div>

                <div className="wy-checkout-actions">
                  <button type="button" className="wy-btn wy-btn-outline" onClick={() => setStep(3)}>
                    <ArrowLeft size={15} /> Буцах
                  </button>
                  <button
                    type="button"
                    data-testid="checkout-submit"
                    disabled={submitting}
                    className="wy-btn wy-btn-primary"
                    onClick={handleSubmit}
                  >
                    {submitting ? "Бүртгэж байна..." : `Захиалга илгээх · ${formatMnt(effectiveTotal)}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="wy-desktop-summary wy-sticky-summary">{summaryPanel}</div>
        </div>
      </div>
    </section>
  );
}
