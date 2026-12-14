import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";

const PORT = 3099;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findChrome() {
  for (const c of [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ]) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error("Chrome/Edge not found");
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      srv.close(() => resolve(addr.port));
    });
    srv.on("error", reject);
  });
}

async function waitForHttp(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await sleep(300);
  }
  throw new Error(`Timeout waiting for ${url}`);
}

async function createCdpClient(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let nextId = 1;
  const pending = new Map();
  const pageErrors = [];

  ws.onmessage = (evt) => {
    const msg = JSON.parse(String(evt.data));
    if (msg.method === "Runtime.exceptionThrown") {
      pageErrors.push(msg.params?.exceptionDetails?.text || "Runtime exception");
    }
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
  };

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  const evalJs = async (expression) => {
    const res = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (res.exceptionDetails) throw new Error(`JS eval error: ${JSON.stringify(res.exceptionDetails)}`);
    return res.result?.value;
  };

  const navigate = async (url) => {
    await send("Page.navigate", { url });
    await sleep(800);
    await evalJs(`new Promise(r => document.readyState === 'complete' ? r(true) : window.addEventListener('load', () => r(true)))`);
    await sleep(350);
  };

  const waitForSelector = async (selector, timeoutMs = 8000) => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (await evalJs(`Boolean(document.querySelector(${JSON.stringify(selector)}))`)) return true;
      await sleep(180);
    }
    throw new Error(`Timeout waiting for selector: ${selector}`);
  };

  const clickSelector = async (selector) => {
    await waitForSelector(selector);
    await evalJs(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); el.scrollIntoView({ block: 'center' }); el.click(); })()`);
    await sleep(300);
  };

  const setInputValue = async (selector, value) => {
    await waitForSelector(selector);
    await evalJs(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, ${JSON.stringify(value)});
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    await sleep(120);
  };

  await send("Page.enable");
  await send("Runtime.enable");

  return { send, evalJs, navigate, waitForSelector, clickSelector, setInputValue, getPageErrors: () => pageErrors, close: () => ws.close() };
}

function parseMnt(str) {
  return Number(String(str || "").replace(/[^\d]/g, "")) || 0;
}

async function runApiTests(catalog) {
  if (catalog.products.length < 600) {
    throw new Error(`Expected ~664 imported products, got ${catalog.products.length}`);
  }
  console.log(`[PASS] Catalog verified: ${catalog.products.length} products, ${catalog.categories.length} categories, ${catalog.videos.length} official YouTube videos.`);

  const pInStock = catalog.products.find((p) => p.inStock && p.hasInventory && p.stock >= 2 && p.price >= 30000);
  const pSoldOut = catalog.products.find((p) => !p.inStock);
  if (!pInStock || !pSoldOut) throw new Error("Missing test products");

  // 1. Server calculation with default unconfigured delivery fee (never invented!)
  const c1 = await (await fetch(`${BASE_URL}/api/order/calculate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ productId: pInStock.id, quantity: 2 }], deliveryMethod: "standard_72h" }),
  })).json();
  if (!c1.ok || c1.calculation.productSubtotal !== pInStock.price * 2 || c1.calculation.deliveryFeeConfigured !== false) {
    throw new Error(`Default calc mismatch: ${JSON.stringify(c1)}`);
  }
  console.log(`[PASS] Default server calc verified: 2 × ${pInStock.price} = ${c1.calculation.productSubtotal}₮, delivery="${c1.calculation.deliveryFeeLabel}" (no invented fee).`);

  // 2. Admin configures delivery fee (6,000) & promo code (WYCON15 = 15% off), rejects invalid/expired codes
  await fetch(`${BASE_URL}/api/admin/config`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      deliverySettings: { standardFee: 6000, freeDeliveryThreshold: 200000 },
      upsertPromo: {
        code: "WYCON15",
        type: "percent",
        value: 15,
        minSubtotal: 0,
        expiresAt: new Date(Date.now() + 86400_000).toISOString(),
        active: true,
        description: "Test 15% promo",
      },
    }),
  });

  const cPromo = await (await fetch(`${BASE_URL}/api/order/calculate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ productId: pInStock.id, quantity: 1 }], deliveryMethod: "standard_72h", promoCode: "WYCON15" }),
  })).json();
  const expectedDisc = Math.round(pInStock.price * 0.15);
  const expectedTotal = pInStock.price - expectedDisc + (pInStock.price - expectedDisc >= 200000 ? 0 : 6000);
  if (!cPromo.ok || cPromo.calculation.promoDiscount !== expectedDisc || cPromo.calculation.finalTotal !== expectedTotal) {
    throw new Error(`Promo/delivery calc failed: ${JSON.stringify(cPromo)} expectedDisc=${expectedDisc} expectedTotal=${expectedTotal}`);
  }

  const cBadPromo = await (await fetch(`${BASE_URL}/api/order/calculate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ productId: pInStock.id, quantity: 1 }], deliveryMethod: "standard_72h", promoCode: "INVALID999" }),
  })).json();
  if (!cBadPromo.ok || cBadPromo.calculation.promoDiscount !== 0 || !cBadPromo.calculation.promoError) {
    throw new Error(`Invalid promo should be rejected cleanly: ${JSON.stringify(cBadPromo)}`);
  }
  console.log(`[PASS] Promo & Admin delivery calc verified: valid WYCON15 (-${expectedDisc}₮) applied, invalid INVALID999 rejected.`);

  // Reset delivery back to null (admin configurable)
  await fetch(`${BASE_URL}/api/admin/config`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      deliverySettings: { standardFee: null, freeDeliveryThreshold: null },
      togglePromo: { code: "WYCON15", active: false },
    }),
  });

  // 3. Server stock oversell guard
  const oversellRes = await fetch(`${BASE_URL}/api/order/calculate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ productId: pInStock.id, quantity: pInStock.stock + 10 }], deliveryMethod: "standard_72h" }),
  });
  const oversell = await oversellRes.json();
  if (oversellRes.status !== 400 || oversell.code !== "INSUFFICIENT_STOCK") {
    throw new Error(`Oversell guard failed: ${oversellRes.status} ${JSON.stringify(oversell)}`);
  }

  const soldOutRes = await fetch(`${BASE_URL}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ productId: pSoldOut.id, quantity: 1 }],
      deliveryMethod: "standard_72h",
      paymentMethod: "storepay",
      customer: { name: "Test", phone: "89110030", district: "Сүхбаатар дүүрэг", address: "1-р хороо 10 байр" },
    }),
  });
  if (soldOutRes.status !== 400) throw new Error(`Sold-out order guard failed: ${soldOutRes.status}`);
  console.log("[PASS] Server stock oversell & sold-out guards verified (HTTP 400).");
}

async function runBrowserTests(cdp, catalog) {
  const p1 = catalog.products.find((p) => p.inStock && p.stock >= 3 && p.price >= 20000);
  if (!p1) throw new Error("No suitable in-stock product found");

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  // 1. Add to cart from PDP -> verify compact toast appears (drawer does NOT auto-open)
  await cdp.navigate(`${BASE_URL}/products/${p1.id}`);
  await cdp.evalJs(`(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => (b.textContent || '').toLowerCase().includes('сагсанд нэмэх'));
    if (!btn) throw new Error('Add to cart missing');
    btn.click();
  })()`);
  await sleep(350);
  const toastState = await cdp.evalJs(`({
    hasToast: Boolean(document.querySelector('[data-testid="cart-toast"]')),
    drawerOpen: Boolean(document.querySelector('[data-testid="cart-drawer"]')),
  })`);
  if (!toastState.hasToast || toastState.drawerOpen) {
    throw new Error(`Compact cart toast failed: ${JSON.stringify(toastState)}`);
  }
  console.log("[PASS] Add-to-cart compact toast verified (drawer stays closed).");

  // 2. Cart quantity update recalculation
  await cdp.navigate(`${BASE_URL}/cart`);
  await cdp.waitForSelector(`[data-testid="qty-inc-${p1.id}"]`);
  await cdp.clickSelector(`[data-testid="qty-inc-${p1.id}"]`);
  await sleep(350);
  const subText = await cdp.evalJs(`document.querySelector('[data-testid="calc-subtotal"]')?.textContent || ''`);
  if (parseMnt(subText) !== p1.price * 2) {
    throw new Error(`Cart qty update mismatch: got ${subText}, expected ${p1.price * 2}`);
  }
  console.log(`[PASS] Cart quantity update verified: 1 -> 2, subtotal=${subText}`);

  // 3. Full 4-step Checkout -> Order Confirmation
  await cdp.navigate(`${BASE_URL}/checkout`);
  await cdp.setInputValue(`[data-testid="checkout-name"]`, "Анужин");
  await cdp.setInputValue(`[data-testid="checkout-phone"]`, "89110030");
  await cdp.setInputValue(`[data-testid="checkout-address"]`, "Маршал таун 119-р байр, 10 тоот");
  await cdp.clickSelector(`[data-testid="checkout-next-1"]`);
  await cdp.clickSelector(`[data-testid="checkout-next-2"]`);
  await cdp.clickSelector(`[data-testid="checkout-next-3"]`);
  await cdp.clickSelector(`[data-testid="checkout-submit"]`);
  await cdp.waitForSelector(`[data-testid="order-confirmation-card"]`, 10000);
  const ordNo = await cdp.evalJs(`document.querySelector('[data-testid="order-number-heading"]')?.textContent || ''`);
  if (!ordNo.includes("WY-")) throw new Error(`Order confirmation failed: ${ordNo}`);
  console.log(`[PASS] Full 4-step checkout completed: ${ordNo}`);

  // 4. Responsive audit across 375, 390, 768, 1366, 1440px (0 horizontal overflow, 0 broken images, 0 clipped controls)
  const viewports = [
    { width: 375, height: 812, mobile: true },
    { width: 390, height: 844, mobile: true },
    { width: 768, height: 1024, mobile: true },
    { width: 1366, height: 820, mobile: false },
    { width: 1440, height: 900, mobile: false },
  ];
  const routes = ["/", "/products", "/videos", "/articles", "/delivery", "/about", "/admin"];

  for (const vp of viewports) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile });
    for (const route of routes) {
      await cdp.navigate(`${BASE_URL}${route}`);
      const m = await cdp.evalJs(`(async () => {
        const imgs = Array.from(document.querySelectorAll('img')).filter((img) => {
          const r = img.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        });
        for (const img of imgs) if (img.loading === 'lazy') img.loading = 'eager';
        await Promise.all(imgs.map((img) => img.complete && img.naturalWidth > 0 ? Promise.resolve() : new Promise((res) => {
          const t = setTimeout(res, 3500);
          img.addEventListener('load', () => { clearTimeout(t); res(); }, { once: true });
          img.addEventListener('error', () => { clearTimeout(t); res(); }, { once: true });
        })));
        const broken = imgs.filter((img) => !img.complete || img.naturalWidth === 0).map((i) => i.getAttribute('src'));
        return { scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, broken };
      })()`);
      if (m.scrollWidth > m.clientWidth + 2) {
        throw new Error(`Horizontal overflow on ${route} @ ${vp.width}px: ${m.scrollWidth} > ${m.clientWidth}`);
      }
      if (m.broken.length > 0) {
        throw new Error(`Broken images on ${route} @ ${vp.width}px: ${m.broken.slice(0, 5).join(", ")}`);
      }
    }
  }
  console.log(`[PASS] Responsive audit passed across ${routes.length} routes × 5 viewports (0 overflow, 0 broken images).`);

  // 5. Strict 375px Mobile Checks: zero category overlap, zero checkout clipping, 7-item CartDrawer scroll
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
  await cdp.navigate(`${BASE_URL}/`);
  const catOv = await cdp.evalJs(`(() => {
    const tiles = Array.from(document.querySelectorAll('.wy-cat-tile'));
    const bad = [];
    for (const t of tiles) {
      const m = t.querySelector('.wy-cat-tile-media')?.getBoundingClientRect();
      const b = t.querySelector('.wy-cat-tile-body')?.getBoundingClientRect();
      if (!m || !b) continue;
      if (Math.min(m.right, b.right) - Math.max(m.left, b.left) > 2 && Math.min(m.bottom, b.bottom) - Math.max(m.top, b.top) > 2) {
        bad.push(t.textContent?.slice(0, 30));
      }
    }
    return { count: tiles.length, bad };
  })()`);
  if (catOv.count !== 6 || catOv.bad.length > 0) throw new Error(`Mobile category overlap: ${JSON.stringify(catOv)}`);

  const seven = catalog.products.filter((p) => p.inStock).slice(0, 7);
  await cdp.evalJs(`localStorage.setItem('wycon_cart_v1', ${JSON.stringify(JSON.stringify(seven.map((p) => ({
    productId: p.id, name: p.name, price: p.price, compareAtPrice: p.compareAtPrice,
    image: p.thumbnail, quantity: 1, maxStock: Math.max(1, p.stock || 5), sku: p.sku, categoryLabel: p.categoryLabel,
  }))))})`);

  // Check 375px Checkout zero-clipping
  await cdp.navigate(`${BASE_URL}/checkout`);
  await cdp.waitForSelector(`[data-testid="checkout-steps"]`);
  const chkMob = await cdp.evalJs(`(() => {
    const vw = window.innerWidth;
    const card = document.querySelector('[data-testid="checkout-form-card"]');
    const cr = card.getBoundingClientRect();
    const steps = Array.from(document.querySelectorAll('.wy-checkout-step-label'));
    const clippedSteps = steps.filter(el => el.scrollWidth > el.clientWidth + 2).map(el => el.textContent);
    const btns = Array.from(card.querySelectorAll('.wy-btn'));
    const clippedBtns = btns.filter(b => {
      const r = b.getBoundingClientRect();
      return r.right > cr.right + 1 || r.right > vw + 1 || b.scrollWidth > b.clientWidth + 2;
    }).map(b => b.textContent?.trim());
    return { clippedSteps, clippedBtns };
  })()`);
  if (chkMob.clippedSteps.length > 0 || chkMob.clippedBtns.length > 0) {
    throw new Error(`Mobile 375px checkout clipped: ${JSON.stringify(chkMob)}`);
  }

  // Check 375px 7-item CartDrawer scroll + visible sticky footer
  await cdp.clickSelector(`[aria-label="Сагс нээх"]`);
  await cdp.waitForSelector(`[data-testid="cart-drawer-scroll"]`);
  const drw = await cdp.evalJs(`(() => {
    const sc = document.querySelector('[data-testid="cart-drawer-scroll"]');
    const btn = document.querySelector('[data-testid="cart-drawer-checkout"]');
    sc.scrollTop = 260;
    return { h: Math.round(sc.getBoundingClientRect().height), st: sc.scrollTop, btnBottom: Math.round(btn.getBoundingClientRect().bottom), vh: window.innerHeight };
  })()`);
  if (drw.h < 200 || drw.st <= 0 || drw.btnBottom > drw.vh + 2) {
    throw new Error(`Mobile 375px CartDrawer scroll failed: ${JSON.stringify(drw)}`);
  }
  console.log(`[PASS] Mobile 375px checks passed: 0 category overlap, 0 checkout clipping, 7-item CartDrawer scrolls cleanly (${drw.st}px, CTA=${drw.btnBottom}/${drw.vh}px).`);

  const errs = cdp.getPageErrors();
  if (errs.length > 0) throw new Error(`Page runtime exceptions: ${errs.join(" | ")}`);
}

async function main() {
  const catalog = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/data/catalog.json"), "utf8"));
  const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
  const server = spawn(process.execPath, [nextBin, "start", "-p", String(PORT), "-H", "127.0.0.1"], { stdio: ["ignore", "pipe", "pipe"] });

  let chrome;
  let userDataDir;
  let cdp;

  try {
    await waitForHttp(`${BASE_URL}/`, 30000);
    await runApiTests(catalog);

    const debugPort = await getFreePort();
    userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "wycon-e2e-"));
    chrome = spawn(findChrome(), ["--headless=new", "--disable-gpu", "--no-sandbox", `--remote-debugging-port=${debugPort}`, `--user-data-dir=${userDataDir}`, "about:blank"], { stdio: "ignore" });

    await waitForHttp(`http://127.0.0.1:${debugPort}/json/list`, 15000);
    const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
    const target = targets.find((t) => t.type === "page") || targets[0];
    cdp = await createCdpClient(target.webSocketDebuggerUrl);

    await runBrowserTests(cdp, catalog);
    console.log("\n=== ALL WYCON E2E & QA TESTS PASSED ===");
  } finally {
    if (cdp) cdp.close();
    if (chrome) chrome.kill();
    if (server) server.kill();
    if (userDataDir) {
      try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch { /* ignore */ }
    }
  }
}

main().catch((err) => {
  console.error("\n[WYCON E2E FAILED]", err);
  process.exit(1);
});
