export const SEASONAL_THEMES = [
  { id: "christmas", name: "Christmas & Boxing Day", badge: "Festive & Boxing Day Deals", icon: "🎄", particle: "❄️", topStrip: "bg-red-950 text-amber-200 border-red-900", heroBg: "from-red-800 via-emerald-900 to-slate-950", pillActive: "bg-red-600 text-white", deals: ["Christmas ham", "Boxing Day tech deals", "Lego sets", "Gift hampers", "Prawns 1kg", "Pavlova"] },
  { id: "newyear", name: "New Year & Australia Day", badge: "Summer & Back to School", icon: "🎆", particle: "✨", topStrip: "bg-blue-950 text-sky-200 border-blue-900", heroBg: "from-blue-800 via-indigo-900 to-slate-950", pillActive: "bg-blue-600 text-white", deals: ["Portable BBQ", "Esky cooler", "School backpack", "Student laptop", "Sunscreen 50+"] },
  { id: "valentines", name: "Valentine's Day", badge: "Gifts & Chocolates", icon: "💝", particle: "💖", topStrip: "bg-rose-950 text-pink-200 border-rose-900", heroBg: "from-rose-700 via-pink-800 to-slate-950", pillActive: "bg-rose-600 text-white", deals: ["Lindt chocolates", "Perfume gift set", "Scented candle", "Gift hamper"] },
  { id: "easter", name: "Easter & Autumn", badge: "Easter Specials", icon: "🐰", particle: "🥚", topStrip: "bg-purple-950 text-purple-200 border-purple-900", heroBg: "from-purple-800 via-fuchsia-900 to-slate-950", pillActive: "bg-purple-600 text-white", deals: ["Cadbury Easter eggs", "Hot cross buns", "Camping tent", "Slow cooker"] },
  { id: "mothers", name: "Mother's Day", badge: "Celebrate Mum", icon: "💐", particle: "🌸", topStrip: "bg-pink-950 text-pink-200 border-pink-900", heroBg: "from-pink-700 via-rose-800 to-slate-950", pillActive: "bg-pink-600 text-white", deals: ["Coffee machine", "Dyson hair", "Perfume gift set", "Chocolates gift box"] },
  { id: "eofy", name: "EOFY Mega Clearance", badge: "Tax-Time Tech & Office", icon: "📉", particle: "💰", topStrip: "bg-emerald-950 text-emerald-200 border-emerald-900", heroBg: "from-emerald-800 via-teal-900 to-slate-950", pillActive: "bg-emerald-600 text-white", deals: ["RTX 5070", "Office chair", "4K monitor", "External SSD 2TB"] },
  { id: "fathers", name: "Father's Day", badge: "Tools, BBQ & Tech", icon: "🛠️", particle: "⚡", topStrip: "bg-slate-950 text-amber-300 border-slate-800", heroBg: "from-sky-800 via-slate-800 to-slate-950", pillActive: "bg-sky-600 text-white", deals: ["Cordless drill", "Weber BBQ", "Noise cancelling headphones", "Car dash cam"] },
  { id: "halloween", name: "Halloween Spooky Deals", badge: "Trick or Treat & Costumes", icon: "🎃", particle: "🦇", topStrip: "bg-orange-950 text-orange-200 border-orange-900", heroBg: "from-orange-700 via-purple-950 to-slate-950", pillActive: "bg-orange-600 text-white", deals: ["Halloween lollies", "Kids Halloween costume", "Pumpkin decorations", "Party snacks"] },
  { id: "blackfriday", name: "Black Friday & Cyber Monday", badge: "Biggest Price Drops", icon: "🏷️", particle: "🔥", topStrip: "bg-zinc-950 text-amber-300 border-zinc-800", heroBg: "from-zinc-900 via-indigo-950 to-emerald-950", pillActive: "bg-amber-500 text-slate-950", deals: ["Apple AirPods", "PS5 console", "Robot vacuum", "Air fryer"] },
];

export function detectCurrentSeason() {
  const now = new Date();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  if (m === 12) return SEASONAL_THEMES[0];
  if (m === 1) return SEASONAL_THEMES[1];
  if (m === 2 && d <= 18) return SEASONAL_THEMES[2];
  if (m === 3 || (m === 4 && d <= 25)) return SEASONAL_THEMES[3];
  if (m === 5 && d <= 15) return SEASONAL_THEMES[4];
  if (m === 6) return SEASONAL_THEMES[5];
  if ((m === 8 && d >= 18) || (m === 9 && d <= 10)) return SEASONAL_THEMES[6];
  if ((m === 10 && d >= 15) || (m === 11 && d <= 2)) return SEASONAL_THEMES[7];
  if (m === 11 && d >= 18) return SEASONAL_THEMES[8];
  return SEASONAL_THEMES[0];
}
