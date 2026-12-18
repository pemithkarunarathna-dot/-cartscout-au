import { NextResponse } from "next/server";

function parseUnit(title: string, price: number) {
  const lower = title.toLowerCase();
  const sheets = lower.match(/(\d+)\s*sheets?\b/);
  if (sheets && parseFloat(sheets[1]) > 0) return { unitPrice: (price / parseFloat(sheets[1])) * 100, label: "100 sheets" };
  const kg = lower.match(/(\d+(?:\.\d+)?)\s*kg\b/);
  if (kg) return { unitPrice: (price / (parseFloat(kg[1]) * 1000)) * 100, label: "100g" };
  const g = lower.match(/(\d+(?:\.\d+)?)\s*g\b/);
  if (g) return { unitPrice: (price / parseFloat(g[1])) * 100, label: "100g" };
  const l = lower.match(/(\d+(?:\.\d+)?)\s*l\b/);
  if (l) return { unitPrice: (price / (parseFloat(l[1]) * 1000)) * 100, label: "100mL" };
  const ml = lower.match(/(\d+(?:\.\d+)?)\s*ml\b/);
  if (ml) return { unitPrice: (price / parseFloat(ml[1])) * 100, label: "100mL" };
  const pk = lower.match(/(\d+)\s*(?:pack|pk|rolls?|pcs|pieces?)\b/);
  if (pk && parseFloat(pk[1]) > 1) return { unitPrice: price / parseFloat(pk[1]), label: "item" };
  return null;
}

export async function POST(request: Request) {
  const { question, products } = await request.json();
  if (!products || products.length === 0) {
    return NextResponse.json({ answer: "Search for any product above first, and I will analyze every store's prices for you!" });
  }

  const q = (question || "").toLowerCase().trim();
  const storeNames = ["coles", "woolworths", "aldi", "kmart", "big w", "target", "bunnings", "jb hi-fi", "officeworks", "rebel", "decathlon", "amazon", "ebay", "aliexpress", "alibaba", "temu", "chemist warehouse"];
  const matchedStore = storeNames.find((s) => q.includes(s));

  if (matchedStore) {
    const items = products.filter((p: any) => p.store.toLowerCase().includes(matchedStore));
    if (items.length === 0) {
      return NextResponse.json({ answer: `No ${matchedStore.toUpperCase()} listings appeared in these results. Lowest overall: ${products[0].title} at ${products[0].store} ($${products[0].price.toFixed(2)}).` });
    }
    const top = items[0];
    const u = parseUnit(top.title, top.price);
    let msg = `Best ${top.store} option: ${top.title} at $${top.price.toFixed(2)}` + (u ? ` ($${u.unitPrice.toFixed(2)} per ${u.label})` : "") + ".";
    if (items.length > 1) {
      msg += `\n\nOther ${top.store} options:\n` + items.slice(1, 4).map((i: any) => `• ${i.title} — $${i.price.toFixed(2)}`).join("\n");
    }
    return NextResponse.json({ answer: msg });
  }

  const budgetMatch = q.match(/under\s*\$?(\d+(?:\.\d+)?)/);
  if (budgetMatch) {
    const limit = parseFloat(budgetMatch[1]);
    const affordable = products.filter((p: any) => p.price <= limit);
    if (affordable.length === 0) {
      return NextResponse.json({ answer: `Nothing found under $${limit.toFixed(2)}. Lowest available: ${products[0].title} at ${products[0].store} ($${products[0].price.toFixed(2)}).` });
    }
    return NextResponse.json({
      answer: `Found ${affordable.length} options under $${limit.toFixed(2)}:\n` +
        affordable.slice(0, 4).map((i: any, idx: number) => `${idx + 1}. ${i.title} — $${i.price.toFixed(2)} (${i.store})`).join("\n")
    });
  }

  if (q.includes("compare") || q.includes("top")) {
    const top3 = products.slice(0, 3).map((i: any, idx: number) => {
      const u = parseUnit(i.title, i.price);
      return `${idx + 1}. ${i.title} — $${i.price.toFixed(2)} (${i.store})` + (u ? ` [${u.unitPrice.toFixed(2)}/${u.label}]` : "");
    }).join("\n");
    return NextResponse.json({ answer: `Top 3 lowest-priced deals:\n${top3}` });
  }

  const cheapest = products[0];
  const highest = products[products.length - 1];
  const withUnits = products.slice(0, 15).map((p: any) => ({ ...p, unit: parseUnit(p.title, p.price) })).filter((p: any) => p.unit);
  withUnits.sort((a: any, b: any) => a.unit.unitPrice - b.unit.unitPrice);

  let verdict = `• Lowest Shelf Price: ${cheapest.title} at ${cheapest.store} for $${cheapest.price.toFixed(2)}`;
  if (withUnits.length > 0) {
    const best = withUnits[0];
    verdict += `\n• Best Unit Value: ${best.title} at ${best.store} ($${best.unit.unitPrice.toFixed(2)} per ${best.unit.label})`;
  }
  if (highest.price > cheapest.price) {
    verdict += `\n• Max Savings: Save $${(highest.price - cheapest.price).toFixed(2)} vs highest listing ($${highest.price.toFixed(2)} at ${highest.store})`;
  }
  return NextResponse.json({ answer: verdict });
}
