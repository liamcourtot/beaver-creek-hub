// Sincronizador diario de variantes, colores y talles reales de KJUS (US Retail Feeds)
// Corre todos los días vía GitHub Actions (08:00 AM Mountain Time) y genera kjus-live-stock.json
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TARGETS = [
  { id: "m-formula", sku: "K01134", store: "https://www.saintbernard.com", q: "KJUS Men's Formula Jacket" },
  { id: "m-hexair-edge", sku: "K01313", store: "https://www.saintbernard.com", q: "KJUS Men's HexAir Edge Jacket" },
  { id: "m-capture", sku: "K01130", store: "https://www.saintbernard.com", q: "KJUS Men's Capture Jacket" },
  { id: "m-frozen-smoke", sku: "K01126", store: "https://www.saintbernard.com", q: "KJUS Men's Frozen Smoke Jacket" },
  { id: "m-verbier-luxe", sku: "K01125", store: "https://www.boynecountrysports.com", q: "KJUS Men's Verbier Luxe Jacket" },
  { id: "m-cirque", sku: "K01133", store: "https://www.saintbernard.com", q: "KJUS Men's Cirque Jacket" },
  { id: "m-lasse-airflow", sku: "MS15-K05", store: "https://www.boynecountrysports.com", q: "KJUS Men's Lasse Airflow Jacket" },
  { id: "m-lucas-frx", sku: "K01135", store: "https://www.boynecountrysports.com", q: "KJUS Men's Frx Lucas Shell Jacket" },
  { id: "m-frx-blackcomb", sku: "K01136", store: "https://www.saintbernard.com", q: "KJUS Men's FRX Blackcomb Jacket" },
  { id: "w-formula", sku: "K01163", store: "https://www.saintbernard.com", q: "KJUS Women's Formula Jacket" },
  { id: "w-arabella", sku: "K01160", store: "https://www.boynecountrysports.com", q: "KJUS Women's Arabella Jacket" },
  { id: "w-capture", sku: "K00936", store: "https://www.boynecountrysports.com", q: "KJUS Women's Capture Jacket" },
  { id: "w-cashmere-tech", sku: "K01159", store: "https://www.boynecountrysports.com", q: "Kjus Women's Cashmere Tech Jacket" },
  { id: "m-formula-pant", sku: "K00078", store: "https://www.saintbernard.com", q: "KJUS Men's Formula Pant" },
  { id: "m-formula-tech-pant", sku: "K01140", store: "https://www.saintbernard.com", q: "KJUS Men's Formula Tech Pant" },
  { id: "m-hexair-bib", sku: "K01314", store: "https://www.saintbernard.com", q: "KJUS Men's HexAir Edge Bib Pant" },
  { id: "w-formula-pant", sku: "LS20-E03", store: "https://www.boynecountrysports.com", q: "KJUS Women's Formula Pants" },
  { id: "m-charge-midlayer", sku: "K01147", store: "https://www.saintbernard.com", q: "KJUS Men's Charge Hooded Midlayer" },
  { id: "m-canyon-midlayer", sku: "K01145", store: "https://www.saintbernard.com", q: "KJUS Men's Canyon Midlayer Half-Zip" },
  { id: "w-neila-midlayer", sku: "K01200", store: "https://www.saintbernard.com", q: "KJUS Women's Neila Midlayer Half-Zip" },
  { id: "g-pro-3l", sku: "MG15-G06", store: "https://www.boynecountrysports.com", q: "KJUS Men's Pro 3L 3.0 Jacket" },
  { id: "g-dexter-25l", sku: "MG20-E03", store: "https://www.boynecountrysports.com", q: "KJUS Men's DEXTER II 2.5L PANT" },
  { id: "g-retention-vest", sku: "K01138", store: "https://www.boynecountrysports.com", q: "KJUS Men's Frx Blackcomb Vest" },
  { id: "g-savin-polo", sku: "MG60-K02", store: "https://www.boynecountrysports.com", q: "KJUS Men's Savin Structure Short Sleeve Golf Polo Shirt" }
];

async function fetchJson(url) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const out = {
  updatedAt: new Date().toISOString(),
  items: {}
};

for (const t of TARGETS) {
  try {
    const sugUrl = `${t.store}/search/suggest.json?q=${encodeURIComponent(t.q)}&resources[type]=product&resources[limit]=4`;
    const sug = await fetchJson(sugUrl);
    const prods = sug?.resources?.results?.products || [];
    const match = prods.find((p) => p.title?.toLowerCase().includes("kjus")) || prods[0];
    if (!match) continue;

    const rawUrl = match.url || "";
    const handle = match.handle || rawUrl.replace(/^.*\/products\//, "").split(/[?#]/)[0];
    let colors = [];
    let sizesInStock = [];
    let allSizes = [];

    if (handle) {
      try {
        const prodJs = await fetchJson(`${t.store}/products/${handle}.js`);
        const colorSet = new Set();
        const availSizes = new Set();
        const totalSizes = new Set();

        for (const v of prodJs.variants || []) {
          const opts = [v.option1, v.option2, v.option3].filter(Boolean);
          // Heuristic: numeric 34..60 or XS..3XL is size, text is color
          let sz = opts.find((o) => /^(3[2-9]|4[0-9]|5[0-8]|60|XXS|XS|S|M|L|XL|XXL|2XL|3XL)(\s|$|\/|-)/i.test(o.trim()));
          let col = opts.find((o) => o !== sz);
          if (!sz && opts.length === 1) sz = opts[0];
          if (col) colorSet.add(col.trim());
          if (sz) {
            totalSizes.add(sz.trim());
            if (v.available) availSizes.add(sz.trim());
          }
        }
        colors = [...colorSet].slice(0, 8);
        sizesInStock = [...availSizes];
        allSizes = [...totalSizes];
      } catch (_) {}
    }

    out.items[t.id] = {
      sku: t.sku,
      kjusSearchUrl: `https://www.kjus.com/us/en/search?q=${encodeURIComponent(t.sku)}`,
      colors,
      sizesInStock,
      allSizes
    };
    console.log(`Synced ${t.id} (${t.sku}): ${colors.length} colors, ${sizesInStock.length}/${allSizes.length} sizes in stock`);
  } catch (err) {
    console.warn(`Skip ${t.id}:`, err.message);
  }
}

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const dest = path.resolve(scriptDir, "../kjus-live-stock.json");
fs.writeFileSync(dest, JSON.stringify(out, null, 2));
console.log("Wrote", dest);
