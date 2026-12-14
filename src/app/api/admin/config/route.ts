import { NextResponse } from "next/server";
import {
  addCustomPost,
  addCustomVideo,
  getAdminConfigSnapshot,
  togglePromoCode,
  updateCampaignSettings,
  updateDeliverySettings,
  updateProductOverride,
  upsertPromoCode,
} from "@/lib/order-engine";
import type {
  AdminCampaignSettings,
  AdminDeliverySettings,
  BlogPost,
  ProductAdminOverride,
  PromoCode,
  VideoItem,
} from "@/lib/types";

export async function GET() {
  return NextResponse.json({
    ok: true,
    ...getAdminConfigSnapshot(),
  });
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      deliverySettings?: Partial<AdminDeliverySettings>;
      campaignSettings?: Partial<AdminCampaignSettings>;
      upsertPromo?: PromoCode;
      togglePromo?: { code: string; active: boolean };
      productUpdate?: { productId: number; patch: ProductAdminOverride };
      addVideo?: VideoItem;
      addPost?: BlogPost;
    };

    if (body.deliverySettings) {
      updateDeliverySettings(body.deliverySettings);
    }
    if (body.campaignSettings) {
      updateCampaignSettings(body.campaignSettings);
    }
    if (body.upsertPromo) {
      upsertPromoCode(body.upsertPromo);
    }
    if (body.togglePromo) {
      togglePromoCode(body.togglePromo.code, body.togglePromo.active);
    }
    if (body.productUpdate) {
      updateProductOverride(body.productUpdate.productId, body.productUpdate.patch);
    }
    if (body.addVideo) {
      addCustomVideo(body.addVideo);
    }
    if (body.addPost) {
      addCustomPost(body.addPost);
    }

    return NextResponse.json({
      ok: true,
      ...getAdminConfigSnapshot(),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Тохиргоо шинэчлэхэд алдаа гарлаа." },
      { status: 400 }
    );
  }
}
