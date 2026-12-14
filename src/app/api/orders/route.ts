import { NextResponse } from "next/server";
import {
  calculateOrderServer,
  findOrderByIdempotencyKey,
  generateOrderNumber,
  getPaymentMethodNote,
  listServerOrders,
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
  saveServerOrder,
  updateServerOrderStatus,
  type CalculateItemInput,
} from "@/lib/order-engine";
import type { DeliveryMethodKey, OrderStatusKey, PaymentMethodKey, WyconOrder } from "@/lib/types";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const orderNumber = url.searchParams.get("orderNumber");
  const all = listServerOrders();
  if (orderNumber) {
    return NextResponse.json({
      ok: true,
      order: all.find((o) => o.orderNumber === orderNumber) || null,
    });
  }
  return NextResponse.json({ ok: true, orders: all });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      idempotencyKey?: string;
      items?: CalculateItemInput[];
      deliveryMethod?: DeliveryMethodKey;
      branchName?: string;
      promoCode?: string;
      paymentMethod?: PaymentMethodKey;
      customer?: {
        name?: string;
        phone?: string;
        email?: string;
        district?: string;
        address?: string;
        notes?: string;
      };
    };

    if (body.idempotencyKey) {
      const existing = findOrderByIdempotencyKey(body.idempotencyKey);
      if (existing) {
        return NextResponse.json({ ok: true, deduplicated: true, order: existing });
      }
    }

    const name = (body.customer?.name || "").trim();
    const phone = (body.customer?.phone || "").replace(/\s+/g, "").trim();
    if (name.length < 2) {
      return NextResponse.json({ ok: false, error: "Захиалагчийн овог, нэрээ оруулна уу." }, { status: 400 });
    }
    if (!/^\d{8}$/.test(phone)) {
      return NextResponse.json({ ok: false, error: "8 оронтой хүчинтэй утасны дугаар оруулна уу." }, { status: 400 });
    }

    const deliveryMethod: DeliveryMethodKey =
      body.deliveryMethod === "same_day" || body.deliveryMethod === "branch_pickup"
        ? body.deliveryMethod
        : "standard_72h";

    const district = (body.customer?.district || "").trim();
    const address = (body.customer?.address || "").trim();
    if (deliveryMethod !== "branch_pickup" && (!district || address.length < 5)) {
      return NextResponse.json(
        { ok: false, error: "Хүргэлтийн дүүрэг болон дэлгэрэнгүй хаягаа оруулна уу." },
        { status: 400 }
      );
    }

    const calcOutcome = calculateOrderServer({
      items: body.items || [],
      deliveryMethod,
      promoCode: body.promoCode,
    });
    if (!calcOutcome.ok) {
      return NextResponse.json(
        { ok: false, error: calcOutcome.error, code: calcOutcome.code },
        { status: 400 }
      );
    }

    const { calculation, resolvedCartItems } = calcOutcome;
    const paymentMethod: PaymentMethodKey =
      body.paymentMethod === "storepay" ||
      body.paymentMethod === "pocket_zero" ||
      body.paymentMethod === "bank_transfer" ||
      body.paymentMethod === "branch_pickup_pay"
        ? body.paymentMethod
        : "qpay";

    const orderNumber = generateOrderNumber();
    const nowIso = new Date().toISOString();
    const deliveryLabel =
      deliveryMethod === "branch_pickup"
        ? body.branchName || "Салбараас өөрөө авах"
        : deliveryMethod === "same_day"
        ? "Тухайн өдрийн яаралтай хүргэлт (нэмэлт төлбөртэй)"
        : "Стандарт хүргэлт (72 цагийн дотор)";

    const order: WyconOrder = {
      orderNumber,
      idempotencyKey: body.idempotencyKey,
      createdAt: nowIso,
      status: "pending_payment",
      statusHistory: [
        {
          status: "pending_payment",
          timestamp: nowIso,
          note: ORDER_STATUS_META.pending_payment.description,
        },
      ],
      paymentMethod,
      paymentStatus: "pending",
      paymentNote: getPaymentMethodNote(paymentMethod),
      deliveryMethod,
      deliveryLabel,
      deliveryFee: calculation.deliveryFee,
      deliveryFeeConfigured: calculation.deliveryFeeConfigured,
      deliveryFeeLabel: calculation.deliveryFeeLabel,
      productSubtotal: calculation.productSubtotal,
      promoCode: calculation.promoCode,
      promoDiscount: calculation.promoDiscount,
      finalTotal: calculation.finalTotal,
      items: resolvedCartItems,
      customer: {
        name,
        phone,
        email: body.customer?.email?.trim() || undefined,
        district: deliveryMethod === "branch_pickup" ? "Салбараас авах" : district,
        address: deliveryMethod === "branch_pickup" ? body.branchName || "Маршал таун / Шангри-Ла Молл" : address,
        notes: body.customer?.notes?.trim() || undefined,
      },
    };

    saveServerOrder(order);
    return NextResponse.json({ ok: true, order });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Захиалга бүртгэхэд алдаа гарлаа." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      orderNumber?: string;
      status?: OrderStatusKey;
      note?: string;
    };
    if (!body.orderNumber || !body.status || !ORDER_STATUS_FLOW.includes(body.status)) {
      return NextResponse.json({ ok: false, error: "Хүчинтэй захиалгын дугаар болон төлөв оруулна уу." }, { status: 400 });
    }
    const updated = updateServerOrderStatus(body.orderNumber, body.status, body.note);
    if (!updated) {
      return NextResponse.json({ ok: false, error: "Захиалга олдсонгүй." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, order: updated });
  } catch {
    return NextResponse.json({ ok: false, error: "Төлөв шинэчлэхэд алдаа гарлаа." }, { status: 400 });
  }
}
