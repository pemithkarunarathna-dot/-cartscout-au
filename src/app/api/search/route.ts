import { NextResponse } from "next/server";

const rateMap = new Map<string, { count: number; resetAt: number }>();
const searchCache = new Map<string, { products: any[]; expiresAt: number }>();

const STORE_DOMAINS: Record<string, string> = {
  "Coles": "coles.com.au", "Woolworths": "woolworths.com.au", "ALDI": "aldi.com.au",
  "Costco AU": "costco.com.au", "Kmart": "kmart.com.au", "Big W": "bigw.com.au",
  "Target": "target.com.au", "IKEA": "ikea.com", "Bunnings": "bunnings.com.au",
  "JB Hi-Fi": "jbhifi.com.au", "Officeworks": "officeworks.com.au", "PLE Computers": "ple.com.au",
  "Scorptec": "scorptec.com.au", "Centre Com": "centrecom.com.au", "MSY": "msy.com.au",
  "Umart": "umart.com.au", "Mwave": "mwave.com.au", "Harvey Norman": "harveynorman.com.au",
  "The Good Guys": "thegoodguys.com.au", "Kogan": "kogan.com", "Rebel Sport": "rebelsport.com.au",
  "Decathlon": "decathlon.com.au", "BCF": "bcf.com.au", "Supercheap Auto": "supercheapauto.com.au",
  "Repco": "repco.com.au", "Chemist Warehouse": "chemistwarehouse.com.au", "Priceline": "priceline.com.au",
  "Myer": "myer.com.au", "David Jones": "davidjones.com", "Amazon AU": "amazon.com.au",
  "eBay AU": "ebay.com.au", "AliExpress": "aliexpress.com", "Alibaba": "alibaba.com", "Temu": "temu.com",
};

const BLOCKED_NOISE = ["queen vic market", "harris farm", "foodland", "bernardi", "tenterfield", "morphett vale", "ubereats", "doordash", "menulog"];

function detectStore(link: string, fallback: string): string {
  const l = link.toLowerCase();
  for (const [name, domain] of Object.entries(STORE_DOMAINS)) {
    if (l.includes(domain)) return name;
  }
  for (const name of Object.keys(STORE_DOMAINS)) {
    if (fallback.toLowerCase().includes(name.toLowerCase())) return name;
  }
  return fallback;
}

function isRelevantProduct(title: string, query: string): boolean {
  const t = title.toLowerCase();
  const q = query.toLowerCase().trim();
  const words = q.split(/\s+/).filter((w) => w.length > 2 && !["the", "for", "and", "with", "set", "pack", "cheapest", "best"].includes(w));
  if (q.includes("butter")) {
    if (t.includes("butter chicken") || t.includes("meal kit") || t.includes("peanut butter") || t.includes("body butter") || t.includes("lip butter")) return false;
    return t.includes("butter") || t.includes("spread") || t.includes("margarine") || t.includes("lurpak") || t.includes("western star") || t.includes("nuttelex") || t.includes("flora");
  }
  if (words.length === 0) return true;
  return words.some((w) => t.includes(w));
}

function parseOrganicPrices(results: any[]) {
  return (results || [])
    .map((item: any) => {
      const richPrice = item.rich_snippet?.bottom?.detected_extensions?.price || item.rich_snippet?.top?.detected_extensions?.price || 0;
      const matches = [...`${item.title || ""} ${item.snippet || ""}`.matchAll(/\$\s?(\d+(?:,\d{3})*(?:\.\d{1,2})?)/g)];
      const nums = matches.map((m) => parseFloat(m[1].replace(/,/g, ""))).filter((n) => n >= 0.8 && n <= 20000);
      const price = richPrice > 0 ? richPrice : (nums.length > 0 ? Math.min(...nums) : 0);
      return {
        title: (item.title || "").replace(/\s*[\|\-–].*$/, "").trim(),
        price,
        priceText: price > 0 ? `$${price.toFixed(2)}` : "",
        store: detectStore(item.link || "", "AU Retailer"),
        image: item.thumbnail || "",
        link: item.link || "",
      };
    })
    .filter((i: any) => i.price > 0 && i.link && i.title.length > 2);
}

export async function GET(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  const now = Date.now();
  const record = rateMap.get(ip);
  if (record && now < record.resetAt) {
    if (record.count >= 80) return NextResponse.json({ error: "Rate limit exceeded.", products: [] }, { status: 429 });
    record.count++;
  } else {
    rateMap.set(ip, { count: 1, resetAt: now + 60_000 });
  }

  const { searchParams } = new URL(request.url);
  const rawQuery = (searchParams.get("q") || "").replace(/[<>{}"'`;]/g, "").trim().slice(0, 100);
  const storesParam = searchParams.get("stores") || "";
  if (!rawQuery) return NextResponse.json({ products: [] });

  const cacheKey = `${rawQuery.toLowerCase()}::${storesParam.toLowerCase()}`;
  const cached = searchCache.get(cacheKey);
  if (cached && now < cached.expiresAt) return NextResponse.json({ products: cached.products });

  const selectedStores = storesParam ? storesParam.split(",").map((s) => s.trim()).filter((s) => STORE_DOMAINS[s]) : [];
  const apiKey = process.env.SERPAPI_KEY;
  const base = ["https://serpapi.com", "/search.json?"].join("");

  const shopQuery = selectedStores.length === 1 ? `${rawQuery} ${selectedStores[0]}` : rawQuery;
  const shopUrl = `${base}engine=google_shopping&q=${encodeURIComponent(shopQuery)}&num=100&gl=au&hl=en&location=Perth,Western+Australia,Australia&api_key=${apiKey}`;
  const cheapShopUrl = `${base}engine=google_shopping&q=${encodeURIComponent("cheapest " + shopQuery)}&num=80&gl=au&hl=en&location=Perth,Western+Australia,Australia&api_key=${apiKey}`;

  const storeSites = selectedStores.length > 0
    ? selectedStores.map((s) => `site:${STORE_DOMAINS[s]}`).join(" OR ")
    : "site:coles.com.au OR site:woolworths.com.au OR site:aldi.com.au OR site:costco.com.au OR site:kmart.com.au OR site:bigw.com.au OR site:bunnings.com.au OR site:ple.com.au OR site:jbhifi.com.au";
  const webUrl = `${base}engine=google&q=${encodeURIComponent(`${rawQuery} (${storeSites})`)}&num=60&gl=au&hl=en&api_key=${apiKey}`;

  try {
    const [shopRes, cheapRes, webRes] = await Promise.all([fetch(shopUrl), fetch(cheapShopUrl), fetch(webUrl)]);
    const [shopData, cheapData, webData] = await Promise.all([shopRes.json(), cheapRes.json(), webRes.json()]);

    const mapShop = (list: any[]) => (list || [])
      .filter((item: any) => item.extracted_price && item.extracted_price > 0)
      .map((item: any) => ({
        title: item.title,
        price: item.extracted_price,
        priceText: `$${item.extracted_price.toFixed(2)}`,
        store: detectStore(item.link || "", item.source || "AU Store"),
        image: item.thumbnail || "",
        link: item.link || item.product_link,
      }));

    let combined = [...parseOrganicPrices(webData.organic_results), ...mapShop(shopData.shopping_results), ...mapShop(cheapData.shopping_results)].filter((item) => {
      const s = item.store.toLowerCase();
      const t = item.title.toLowerCase();
      if (BLOCKED_NOISE.some((b) => s.includes(b) || t.includes(b))) return false;
      return isRelevantProduct(item.title, rawQuery);
    });

    if (selectedStores.length > 0) {
      combined = combined.filter((item) => selectedStores.some((s) => item.store.toLowerCase().includes(s.toLowerCase())));
    }

    const uniqueMap = new Map<string, any>();
    for (const prod of combined) {
      const key = `${prod.store}-${prod.price.toFixed(2)}-${prod.title.slice(0, 30).toLowerCase()}`;
      if (!uniqueMap.has(key)) uniqueMap.set(key, prod);
    }

    const products = Array.from(uniqueMap.values()).sort((a, b) => a.price - b.price);
    searchCache.set(cacheKey, { products, expiresAt: now + 300_000 });
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: "Search failed", products: [] }, { status: 500 });
  }
}
