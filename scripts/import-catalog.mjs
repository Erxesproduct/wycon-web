import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SHOP_URL = "https://wycon.mn";
const HERO_SOURCE =
  "C:\\Users\\PC\\.t3\\userdata\\attachments\\a2d86be4-4c5d-43aa-9b26-6825bcc93180-5cfd9afd-aa51-4d77-8c9c-62763eb171e5.png";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const IMG_SCENES = path.join(PUBLIC_DIR, "images", "scenes");
const IMG_BRANDS = path.join(PUBLIC_DIR, "images", "brands");
const IMG_PRODUCTS = path.join(PUBLIC_DIR, "images", "products");
const IMG_VIDEOS = path.join(PUBLIC_DIR, "images", "videos");
const IMG_POSTS = path.join(PUBLIC_DIR, "images", "posts");
const DATA_DIR = path.join(ROOT, "src", "data");

for (const d of [IMG_SCENES, IMG_BRANDS, IMG_PRODUCTS, IMG_VIDEOS, IMG_POSTS, DATA_DIR]) {
  fs.mkdirSync(d, { recursive: true });
}

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36",
  "Accept-Language": "mn,en-US;q=0.9,en;q=0.8",
};

function cleanText(str) {
  return String(str || "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function hashUrl(url) {
  return crypto.createHash("sha1").update(url).digest("hex").slice(0, 14);
}

async function downloadToWebp(url, outDir, maxWidth = 480, quality = 80) {
  if (!url || !url.startsWith("http")) return null;
  const filename = `${hashUrl(url)}.webp`;
  const outPath = path.join(outDir, filename);
  const relDir = path.relative(PUBLIC_DIR, outDir).replace(/\\/g, "/");
  const webPath = `/${relDir}/${filename}`;

  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 200) {
    return webPath;
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { headers: HEADERS });
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      await sharp(buf)
        .resize({ width: maxWidth, withoutEnlargement: true })
        .webp({ quality })
        .toFile(outPath);
      return webPath;
    } catch {
      // retry once
    }
  }
  return null;
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let idx = 0;
  async function next() {
    while (idx < items.length) {
      const current = idx++;
      results[current] = await worker(items[current], current);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => next()));
  return results;
}

async function fetchNextData(urlPath) {
  const res = await fetch(`${SHOP_URL}${urlPath}`, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${urlPath}`);
  const html = await res.text();
  const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) throw new Error(`Missing __NEXT_DATA__ on ${urlPath}`);
  return JSON.parse(match[1])?.props?.pageProps || {};
}

// Category metadata mapping strictly matching wycon.mn's 6 real top-level categories
const CATEGORY_META = {
  17202: {
    slug: "face",
    enName: "FACE",
    mnName: "Нүүр будалт",
    tagline: "Төгс суурь, гэрэл сүүдэр ба торгомсог өнгөлгөө",
    accent: "#7A1C32",
  },
  17201: {
    slug: "eye",
    enName: "EYE",
    mnName: "Нүд",
    tagline: "Италийн тод харц — тень, контур, сормуус ба хөмсөг",
    accent: "#2C1820",
  },
  21335: {
    slug: "lip",
    enName: "LIP",
    mnName: "Уруул",
    tagline: "Матт, тослог уруулын будаг, гялгар өнгөлөгч ба хүрээлэгч",
    accent: "#9E1B32",
  },
  19501: {
    slug: "skincare",
    enName: "SKINCARE",
    mnName: "Арьс арчилгаа",
    tagline: "Цэвэрлэгээ, чийгшүүлэлт, маск ба нарны хамгаалалт",
    accent: "#6B4F4B",
  },
  19462: {
    slug: "accessories",
    enName: "ACCESSORIES",
    mnName: "Дагалдах хэрэгсэл",
    tagline: "Мэргэжлийн багс, хумсны лак ба косметикийн цүнх",
    accent: "#3A262B",
  },
  358192: {
    slug: "gift",
    enName: "GIFT",
    mnName: "Бэлэг",
    tagline: "Баярын иж бүрдэл, Advent Calendar ба бэлгийн багц",
    accent: "#8B1D36",
  },
};

function slugifySub(name, id) {
  const cleaned = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9а-яөүё]+/gi, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned ? `${cleaned}-${id}` : `sub-${id}`;
}

function parseImages(rawImages, fallbackImage) {
  const urls = [];
  if (typeof rawImages === "string" && rawImages.trim().startsWith("[")) {
    try {
      const arr = JSON.parse(rawImages);
      for (const item of arr) {
        if (typeof item === "string" && item.startsWith("http")) urls.push(item);
        else if (item?.url && String(item.url).startsWith("http")) urls.push(String(item.url));
      }
    } catch {
      // ignore
    }
  } else if (Array.isArray(rawImages)) {
    for (const item of rawImages) {
      if (typeof item === "string" && item.startsWith("http")) urls.push(item);
      else if (item?.url && String(item.url).startsWith("http")) urls.push(String(item.url));
    }
  }
  if (fallbackImage && String(fallbackImage).startsWith("http") && !urls.includes(fallbackImage)) {
    urls.unshift(String(fallbackImage));
  }
  return urls;
}

function inferShadeColor(label) {
  const s = String(label || "").toLowerCase();
  if (/red|улаан|ruby|crimson|cherry|scarlet|burgundy|wine|bordeaux/.test(s)) return "#8F1D2C";
  if (/rose|pink|ягаан|blush|fuchsia|magenta|coral|peach/.test(s)) return "#D46A7E";
  if (/nude|beige|ivory|sand|natural|porcelain|light|vanilla|honey|warm/.test(s)) return "#D8B398";
  if (/brown|choco|caramel|bronze|taupe|cocoa|coffee|бор|mocha/.test(s)) return "#7A4F3B";
  if (/plum|berry|mauve|violet|purple|ягаан хөх/.test(s)) return "#763351";
  if (/gold|champagne|shimmer|bronze|copper/.test(s)) return "#C9A16B";
  if (/black|хар|noir|carbon|ebony|charcoal/.test(s)) return "#1D1B1C";
  return "#9E4657";
}

function extractVariants(p, finalPrice, inStock, stock) {
  const variants = [];
  const rawOpts = Array.isArray(p.all_options) ? p.all_options : [];
  for (let i = 0; i < rawOpts.length; i++) {
    const opt = rawOpts[i];
    const name = cleanText(
      typeof opt === "string" ? opt : opt?.name || opt?.value || opt?.title || ""
    );
    if (!name) continue;
    const vStock = typeof opt?.stock === "number" ? opt.stock : stock;
    const vPrice = Number(opt?.sale_price || opt?.price || 0) || finalPrice;
    variants.push({
      id: String(opt?.id || `opt-${i + 1}`),
      name,
      colorHex: opt?.color || opt?.hex || inferShadeColor(name),
      price: Math.round(vPrice),
      stock: Math.max(0, Math.round(vStock)),
      inStock: typeof opt?.stock === "number" ? opt.stock > 0 : inStock,
    });
  }
  return variants;
}

async function prepareHeroImages() {
  if (!fs.existsSync(HERO_SOURCE)) {
    throw new Error(`Hero image not found at ${HERO_SOURCE}`);
  }
  const meta = await sharp(HERO_SOURCE).metadata();
  const w = meta.width || 1408;
  const h = meta.height || 768;

  await sharp(HERO_SOURCE)
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(path.join(IMG_SCENES, "hero-wycon-desktop.webp"));

  // Mobile crop focused slightly right on the WYCON cosmetics centerpiece
  const cropW = Math.min(w, Math.round(h * 1.15));
  const left = Math.max(0, w - cropW);
  await sharp(HERO_SOURCE)
    .extract({ left, top: 0, width: cropW, height: h })
    .resize({ width: 900, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(path.join(IMG_SCENES, "hero-wycon-mobile.webp"));

  console.log("[OK] Generated hero-wycon-desktop.webp and hero-wycon-mobile.webp");
}

async function fetchYoutubeVideos() {
  console.log("Fetching real YouTube videos from @wyconcosmeticsmongolia5215...");
  const ytRes = await fetch("https://www.youtube.com/@wyconcosmeticsmongolia5215/videos", {
    headers: HEADERS,
  });
  const ytHtml = await ytRes.text();
  const ids = [...new Set([...ytHtml.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)].map((m) => m[1]))].slice(0, 16);

  const videos = [];
  for (const id of ids) {
    try {
      const r = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`);
      if (!r.ok) continue;
      const meta = await r.json();
      const thumbUrl = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
      const localThumb = (await downloadToWebp(thumbUrl, IMG_VIDEOS, 640, 82)) || thumbUrl;
      const title = cleanText(meta.title || "");
      let tag = "Кампанит бичлэг";
      if (/make\s*up artist|аргачлал|сургалт|сурч/i.test(title)) tag = "Make-up Tutorial";
      else if (/backstage|michel|collection/i.test(title)) tag = "Campaign & Backstage";
      else if (/urankholboo|purevjargal|jayel/i.test(title)) tag = "Beauty Collaboration";

      videos.push({
        id,
        title,
        tag,
        author: meta.author_name || "Wycon Cosmetics Mongolia",
        youtubeUrl: `https://www.youtube.com/watch?v=${id}`,
        embedUrl: `https://www.youtube.com/embed/${id}`,
        thumbnail: localThumb,
      });
    } catch {
      // skip unavailable video
    }
  }
  console.log(`[OK] Imported ${videos.length} real official WYCON YouTube videos.`);
  return videos;
}

async function fetchOfficialPosts() {
  const posts = [];
  try {
    const listData = await fetchNextData("/posts");
    const rawPosts = Array.isArray(listData.posts) ? listData.posts : [];
    for (const p of rawPosts) {
      try {
        const detail = await fetchNextData(`/posts/${p.id}`);
        const full = detail.post || p;
        const bodyText = cleanText(
          String(full.body || "")
            .replace(/<\/p>/gi, "\n\n")
            .replace(/<br\s*\/?>/gi, "\n")
            .replace(/<[^>]+>/g, "")
            .replace(/&nbsp;/g, " ")
        );
        const localCover = full.image
          ? (await downloadToWebp(full.image, IMG_POSTS, 840, 82)) || full.image
          : "/images/scenes/hero-wycon-desktop.webp";
        posts.push({
          id: `post-${full.id}`,
          sourceType: "official_site",
          title: cleanText(full.title),
          excerpt: bodyText.slice(0, 180),
          body: bodyText,
          author: full.author || "WYCON Cosmetics Mongolia",
          publishedAt: full.created_at || new Date().toISOString(),
          image: localCover,
          videoUrl: full.video_url || undefined,
          sourceUrl: `${SHOP_URL}/posts/${full.id}`,
        });
      } catch {
        // skip
      }
    }
  } catch {
    // ignore
  }
  console.log(`[OK] Imported ${posts.length} official wycon.mn blog posts.`);
  return posts;
}

async function main() {
  await prepareHeroImages();

  console.log("Fetching page 1 of wycon.mn/products...");
  const page1 = await fetchNextData("/products?page=1");
  const shop = page1.shop || {};
  const rawCategories = Array.isArray(page1.categories) ? page1.categories : [];
  const bestsellerSet = new Set((page1.bestsellerIds || []).map(Number));
  const totalCount = Number(page1.totalCount || 0);
  const perPage = (page1.products || []).length || 24;
  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));
  console.log(`Catalog reports totalCount=${totalCount} across ${totalPages} pages (${bestsellerSet.size} bestsellers).`);

  // Build lookup from any category/subcategory ID -> { topId, subId, subName }
  const subLookup = new Map();
  const topIds = new Set();
  for (const c of rawCategories) {
    topIds.add(Number(c.id));
    for (const ch of c.children || []) {
      subLookup.set(Number(ch.id), {
        topId: Number(c.id),
        subId: Number(ch.id),
        subName: cleanText(ch.name),
        subSlug: slugifySub(ch.name, ch.id),
      });
    }
  }

  // Fetch all remaining pages in parallel batches
  const pageNumbers = Array.from({ length: totalPages - 1 }, (_, i) => i + 2);
  const otherPages = await runPool(pageNumbers, 6, async (pg) => {
    try {
      const data = await fetchNextData(`/products?page=${pg}`);
      return Array.isArray(data.products) ? data.products : [];
    } catch (e) {
      console.warn(`Warning: failed page ${pg}: ${e.message}`);
      return [];
    }
  });

  const allRawProducts = [...(page1.products || []), ...otherPages.flat()];
  const dedupedMap = new Map();
  for (const p of allRawProducts) {
    if (!p?.id || dedupedMap.has(Number(p.id))) continue;
    dedupedMap.set(Number(p.id), p);
  }
  const uniqueRaw = Array.from(dedupedMap.values());
  console.log(`Collected ${uniqueRaw.length} unique live WYCON products.`);

  // Download logo
  const logoLocal =
    (await downloadToWebp(shop.logo, IMG_BRANDS, 320, 86)) || "/images/scenes/hero-wycon-desktop.webp";

  // Download all primary thumbnails to local WebP concurrently (fast & lightweight)
  console.log("Downloading primary product thumbnails to local WebP...");
  const thumbUrls = uniqueRaw.map((p) => parseImages(p.images, p.image)[0] || "");
  const localThumbs = await runPool(thumbUrls, 18, async (u) => {
    if (!u) return null;
    return downloadToWebp(u, IMG_PRODUCTS, 460, 78);
  });

  const products = [];
  for (let i = 0; i < uniqueRaw.length; i++) {
    const p = uniqueRaw[i];
    const basePrice = Math.round(Number(p.price || 0));
    const salePriceRaw = Math.round(Number(p.sale_price || 0));
    const hasSale = salePriceRaw > 0 && basePrice > 0 && salePriceRaw < basePrice;
    const finalPrice = hasSale ? salePriceRaw : basePrice > 0 ? basePrice : salePriceRaw;
    if (finalPrice <= 0) continue;

    const compareAtPrice = hasSale ? basePrice : null;
    const discountPercent = hasSale ? Math.round(((basePrice - salePriceRaw) / basePrice) * 100) : 0;

    // Resolve category & subcategory
    const catIds = Array.from(
      new Set([Number(p.category_id), ...((p.category_ids || p.categories || []).map(Number))].filter(Boolean))
    );
    let topId = catIds.find((id) => topIds.has(id));
    let subMatch = null;
    for (const cid of catIds) {
      if (subLookup.has(cid)) {
        subMatch = subLookup.get(cid);
        if (!topId) topId = subMatch.topId;
        break;
      }
    }
    if (!topId || !CATEGORY_META[topId]) topId = 17202;
    const topMeta = CATEGORY_META[topId];

    const hasInventory = p.has_inventory !== false;
    const stock = Math.max(0, Math.round(Number(p.total_stock ?? p.stock ?? 0)));
    const inStock = hasInventory ? stock > 0 : true;

    const remoteImages = parseImages(p.images, p.image);
    const localThumb = localThumbs[i] || "/images/scenes/hero-wycon-desktop.webp";
    const galleryImages = [localThumb, ...remoteImages.slice(1, 5)];

    const variants = extractVariants(p, finalPrice, inStock, stock);

    products.push({
      id: Number(p.id),
      sku: cleanText(p.sku) || `WY-${p.id}`,
      name: cleanText(p.name),
      categoryId: topId,
      categorySlug: topMeta.slug,
      categoryLabel: topMeta.mnName,
      categoryEnLabel: topMeta.enName,
      subCategorySlug: subMatch?.subSlug || "",
      subCategoryLabel: subMatch?.subName || topMeta.mnName,
      price: finalPrice,
      compareAtPrice,
      discountPercent,
      hasInventory,
      stock,
      inStock,
      isBestseller: bestsellerSet.has(Number(p.id)),
      isFeatured: Boolean(p.featured),
      createdAt: p.created_at || new Date().toISOString(),
      variants,
      thumbnail: localThumb,
      images: galleryImages,
      description: cleanText(p.short_description || p.description || ""),
      videoUrl: cleanText(p.product_video_url || "") || undefined,
      sourceUrl: `${SHOP_URL}/products/${topId}/${p.id}`,
    });
  }

  // Build categories summary with subcategories & representative real product thumbnails
  const categories = rawCategories
    .filter((c) => CATEGORY_META[Number(c.id)])
    .map((c) => {
      const id = Number(c.id);
      const meta = CATEGORY_META[id];
      const catProducts = products.filter((p) => p.categoryId === id);
      const inStockCat = catProducts.filter((p) => p.inStock);
      const rep = inStockCat[0] || catProducts[0];
      const subcategories = (c.children || []).map((ch) => {
        const subSlug = slugifySub(ch.name, ch.id);
        const subProds = catProducts.filter((p) => p.subCategorySlug === subSlug);
        return {
          id: Number(ch.id),
          slug: subSlug,
          name: cleanText(ch.name),
          totalCount: subProds.length,
          inStockCount: subProds.filter((p) => p.inStock).length,
        };
      }).filter((s) => s.totalCount > 0);

      return {
        id,
        slug: meta.slug,
        enName: meta.enName,
        mnName: meta.mnName,
        tagline: meta.tagline,
        accent: meta.accent,
        representativeImage: rep?.thumbnail || "/images/scenes/hero-wycon-desktop.webp",
        totalCount: catProducts.length,
        inStockCount: inStockCat.length,
        subcategories,
      };
    });

  const videos = await fetchYoutubeVideos();
  const posts = await fetchOfficialPosts();

  const catalog = {
    generatedAt: new Date().toISOString(),
    source: SHOP_URL,
    shop: {
      id: Number(shop.id || 5013),
      name: "WYCON Cosmetics Mongolia",
      tagline: cleanText(
        shop.description ||
          "Мэргэжлийн нүүр будалтын болон арьс арчилгааны бүтээгдэхүүний цогц шийдэл. Европ хэв маягийн илэрхийлэл Италийн WYCON брэнд."
      ),
      phone: cleanText(shop.phone || "89110030"),
      email: cleanText(shop.email || "tulgaa.otgontsetseg@gmail.com"),
      facebook: "https://www.facebook.com/WyconCosmeticsMNG",
      instagram: "https://www.instagram.com/wycon_mongolia/",
      youtube: "https://www.youtube.com/@wyconcosmeticsmongolia5215",
      logo: logoLocal,
      branches: [
        {
          id: "marshall-town",
          name: "Салбар 1 — Маршал таун",
          address: "Маршал таун, 119-р байр, 1 давхар",
          note: "Буцаалт болон хүлээлгэн өгөх үндсэн салбар",
        },
        {
          id: "shangri-la-mall",
          name: "Салбар 2 — Шангри-Ла Молл",
          address: "Шангри-Ла Молл (Shangri-La Mall), 2 давхар",
          note: "Нүүр будалтын зөвлөгөө ба бүрэн цуглуулга",
        },
      ],
      deliveryRule: cleanText(
        shop.delivery_rule ||
          "Таны захиалсан бүтээгдэхүүн 72 цагийн дотор танд хүрэх ба тухайн өдрөө хүргүүлэн авахыг хүсвэл нэмэлт төлбөр төлөх шаардлагатай."
      ),
      paymentRule: cleanText(
        shop.payment_rule ||
          "Та төлбөрөө 100% төлснөөр таны захиалга баталгаажих болно. Та Storepay болон Pocket zero ашиглан төлбөрөө төлөх боломжтой."
      ),
      returnPolicy: cleanText(
        shop.terms_of_service ||
          "Та бүтээгдэхүүнээ хүлээн авснаас хойш 24 цагийн дотор задалж, хэрэглээгүй тохиолдолд буцаах боломжтой. Маршал таун салбарт хүлээлгэн өгснөөр 24 цагийн дотор таны дансанд төлбөрийг буцаан шилжүүлнэ."
      ),
    },
    stats: {
      totalProducts: products.length,
      inStockProducts: products.filter((p) => p.inStock).length,
      soldOutProducts: products.filter((p) => !p.inStock).length,
      onSaleProducts: products.filter((p) => p.inStock && p.discountPercent > 0).length,
      bestsellerCount: products.filter((p) => p.isBestseller).length,
      videoCount: videos.length,
      postCount: posts.length,
    },
    categories,
    videos,
    posts,
    products,
  };

  fs.writeFileSync(path.join(DATA_DIR, "catalog.json"), JSON.stringify(catalog, null, 2), "utf8");
  console.log("\n=== WYCON IMPORT COMPLETE ===");
  console.log(JSON.stringify(catalog.stats, null, 2));
  console.log(
    "Categories:",
    categories.map((c) => `${c.mnName}: ${c.inStockCount}/${c.totalCount} (${c.subcategories.length} subs)`).join(" | ")
  );
}

main().catch((err) => {
  console.error("[IMPORT FAILED]", err);
  process.exit(1);
});
