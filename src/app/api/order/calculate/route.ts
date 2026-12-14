import { NextResponse } from "next/server";
import { calculateOrderServer, type CalculateItemInput } from "@/lib/order-engine";
import type { DeliveryMethodKey } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      items?: CalculateItemInput[];
      deliveryMethod?: DeliveryMethodKey;
      promoCode?: string;
    };

    const deliveryMethod: DeliveryMethodKey =
      body.deliveryMethod === "same_day" || body.deliveryMethod === "branch_pickup"
        ? body.deliveryMethod
        : "standard_72h";

    const result = calculateOrderServer({
      items: body.items || [],
      deliveryMethod,
      promoCode: body.promoCode,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error, code: result.code },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      calculation: result.calculation,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Захиалгын тооцоолол хийхэд алдаа гарлаа." },
      { status: 400 }
    );
  }
}
