import rawCatalog from "@/data/catalog.json";
import type { BlogPost, CatalogData, CategorySlug, Product } from "./types";

export const CATALOG = rawCatalog as unknown as CatalogData;

export function formatMnt(amount: number): string {
  const safe = Math.max(0, Math.round(Number(amount) || 0));
  return `${safe.toLocaleString("en-US")}₮`;
}

export function getAllProducts(): Product[] {
  return CATALOG.products;
}

export function getProductById(id: number): Product | undefined {
  return CATALOG.products.find((p) => p.id === id);
}

export function getProductsByCategory(slug: CategorySlug, onlyInStock = true): Product[] {
  return CATALOG.products.filter(
    (p) => p.categorySlug === slug && (!onlyInStock || p.inStock)
  );
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameSub = CATALOG.products.filter(
    (p) =>
      p.id !== product.id &&
      p.inStock &&
      p.subCategorySlug &&
      p.subCategorySlug === product.subCategorySlug
  );
  const sameCat = CATALOG.products.filter(
    (p) => p.id !== product.id && p.inStock && p.categorySlug === product.categorySlug
  );
  const combined = [...sameSub, ...sameCat];
  const seen = new Set<number>();
  const out: Product[] = [];
  for (const item of combined) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}

// Curated Italian Beauty Atelier guides grounded strictly in verified WYCON catalog & brand facts
export const EDITORIAL_ARTICLES: BlogPost[] = [
  ...CATALOG.posts,
  {
    id: "guide-italian-lip-atelier",
    sourceType: "editorial_guide",
    title: "Италийн уруулын будалтын урлаг: Матт, тослог болон Lip Gloss сонгох гарын авлага",
    excerpt:
      "WYCON Cosmetics-ийн уруулын цуглуулгаас өдөр тутмын зөөлөн өнгөлгөөнөөс эхлээд үдшийн тод улаан хүртэл хэрхэн зөв хослуулах вэ.",
    body: "Уруулын будалт нь Италийн гоо сайхны хэв маягийн хамгийн тод илэрхийлэл юм. Эхлээд уруул хүрээлэгч харандаагаар хэлбэрээ зөөлөн гаргаад, өдөр тутмын тав тухтай хэрэглээнд тослог эсвэл гялгар уруул өнгөлөгч, харин удаан тогтоцтой тод дүр төрхөд матт уруулын будаг сонгоорой.\n\nWYCON Mongolia-ийн Уруул ангилалд 190 гаруй төрлийн уруулын будаг, хүрээлэгч болон өнгөлөгч бэлэн байгаагаас өөрийн арьсны өнгөнд тохирох өнгийг Шангри-Ла Молл болон Маршал таун салбар дээр туршин сонгох боломжтой.",
    author: "WYCON Beauty Editorial",
    publishedAt: "2026-11-28T09:00:00.000Z",
    image:
      CATALOG.products.find((p) => p.categorySlug === "lip" && p.inStock)?.thumbnail ||
      "/images/scenes/hero-wycon-desktop.webp",
  },
  {
    id: "guide-sculpted-face-base",
    sourceType: "editorial_guide",
    title: "Төгс суурь будалтын 5 алхам: Праймер, суурь крем, өө дарагч ба гэрэл сүүдэр",
    excerpt:
      "Арьсанд амьсгалах зай үлдээж, өдрийн турш тогтоцтой байх мэргэжлийн суурь будалтын дараалал.",
    body: "Мэргэжлийн нүүр будалтын үндэс нь зөв бэлтгэсэн арьс болон хөнгөн давхарлагаа юм. Арьс арчилгааны чийгшүүлэгчийн дараа праймераар нүхжилтийг жигдлээд, нимгэн давхаргаар суурь крем тавина.\n\nНүдний доод хэсэг болон өөтэй хэсэгт өө дарагч түрхэж, бронзер ба хайлайтераар нүүрний хэлбэрийг тодотгоод, эцэст нь пудрээр тогтоосноор Европ хэв маягийн цэвэрхэн будалт бэлэн болно.",
    author: "WYCON Beauty Editorial",
    publishedAt: "2026-12-04T09:00:00.000Z",
    image:
      CATALOG.products.find((p) => p.categorySlug === "face" && p.inStock)?.thumbnail ||
      "/images/scenes/hero-wycon-desktop.webp",
  },
  {
    id: "guide-gift-advent-sets",
    sourceType: "editorial_guide",
    title: "Хайртай хүндээ өгөх хамгийн гоёмсог гоо сайхны бэлгийн санаанууд",
    excerpt:
      "Beauty Advent Calendar болон иж бүрэн нүүр будалтын бэлгийн багцуудаас хэрхэн сонголт хийх вэ.",
    body: "Гоо сайхны бэлэг сонгохдоо хүн бүрийн өдөр тутмын хэрэглээнд тохирох универсал өнгөтэй уруул, нүд болон арьс арчилгааны багцууд хамгийн оновчтой байдаг.\n\nWYCON Cosmetics-ийн Бэлэг ангилалд багтсан Beauty Advent Calendar болон тусгай багцууд нь Италийн гоёмсог савлагаатай тул баяр ёслол, тэмдэглэлт өдрүүдэд төгс сонголт болно.",
    author: "WYCON Beauty Editorial",
    publishedAt: "2026-12-10T09:00:00.000Z",
    image:
      CATALOG.products.find((p) => p.categorySlug === "gift" && p.inStock)?.thumbnail ||
      "/images/scenes/hero-wycon-desktop.webp",
  },
];
