"use client";
import React from "react";

export interface SeasonConfig {
  id: string;
  name: string;
  badge: string;
  headline: string;
  subtext: string;
  particle: string;
  secondaryParticle: string;
  topStrip: string;
  pageFrame: string;
  heroGrad: string;
  heroBorder: string;
  accentBtn: string;
  pillActive: string;
  edgeItems: string[];
  deals: string[];
}

export const ALL_SEASONS: SeasonConfig[] = [
  { id: "christmas", name: "Christmas & Boxing Day", badge: "Festive & Boxing Day Mega Deals", headline: "Merry Christmas & Boxing Day Price Drops!", subtext: "Compare real-time festive feasts, luxury gifts, toys, and Boxing Day tech specials across 34 Australian & Global stores.", particle: "❄️", secondaryParticle: "✨", topStrip: "bg-gradient-to-r from-red-950 via-red-900 to-emerald-950 text-amber-200 border-amber-400/40", pageFrame: "bg-gradient-to-b from-red-950/10 via-slate-50 to-emerald-950/10 px-3 sm:px-6", heroGrad: "from-red-950 via-red-800 to-emerald-950", heroBorder: "border-3d-frame border-4 border-amber-400/80", accentBtn: "bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-slate-950", pillActive: "bg-gradient-to-r from-red-600 to-emerald-600 text-white shadow-lg", edgeItems: ["🌲", "🔴", "❄️", "🎁", "🔔", "🌲", "🟡", "❄️"], deals: ["Christmas ham", "Boxing Day tech deals", "Lego sets", "Gift hampers", "Prawns 1kg", "Pavlova"] },
  { id: "newyear", name: "New Year & Australia Day", badge: "Summer BBQ & Back to School", headline: "New Year, Australia Day & School Savings!", subtext: "Kick off the year with live price comparisons on summer BBQs, beach gear, school backpacks, and student laptops.", particle: "✨", secondaryParticle: "🎆", topStrip: "bg-gradient-to-r from-blue-950 via-indigo-950 to-sky-950 text-amber-200 border-amber-400/40", pageFrame: "bg-gradient-to-b from-blue-950/10 via-slate-50 to-amber-50/40 px-3 sm:px-6", heroGrad: "from-slate-950 via-blue-900 to-indigo-950", heroBorder: "border-3d-frame border-4 border-amber-400/70", accentBtn: "bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-slate-950", pillActive: "bg-blue-600 text-white shadow-lg", edgeItems: ["🥂", "⭐", "🎆", "✨", "🎉", "⭐", "🥂", "✨"], deals: ["Portable BBQ", "Esky cooler", "School backpack", "Student laptop", "Sunscreen 50+"] },
  { id: "valentines", name: "Valentine's Day", badge: "Gifts, Perfumes & Chocolates", headline: "Valentine's Day Gift & Chocolate Radar!", subtext: "Find the lowest prices on luxury perfumes, Lindt & Ferrero boxes, candles, and romantic hampers across Australia.", particle: "❤️", secondaryParticle: "🌹", topStrip: "bg-gradient-to-r from-rose-950 to-pink-950 text-pink-200 border-pink-400/40", pageFrame: "bg-gradient-to-b from-rose-950/10 via-slate-50 to-pink-950/10 px-3 sm:px-6", heroGrad: "from-rose-950 via-pink-800 to-red-950", heroBorder: "border-3d-frame border-4 border-pink-400/70", accentBtn: "bg-gradient-to-r from-pink-300 to-amber-200 hover:brightness-110 text-slate-950", pillActive: "bg-rose-600 text-white shadow-lg", edgeItems: ["❤️", "🌹", "💝", "✨", "❤️", "🌹", "💖", "✨"], deals: ["Lindt chocolates", "Perfume gift set", "Scented candle", "Gift hamper"] },
  { id: "easter", name: "Easter & Autumn", badge: "Easter Eggs & Holiday Camping", headline: "Hop Into Huge Easter & Camping Deals!", subtext: "Compare Cadbury & Lindt Easter eggs, hot cross buns, and long-weekend camping gear across every major store.", particle: "🍂", secondaryParticle: "🥚", topStrip: "bg-gradient-to-r from-purple-950 to-amber-950 text-amber-200 border-amber-400/40", pageFrame: "bg-gradient-to-b from-purple-950/10 via-slate-50 to-amber-950/10 px-3 sm:px-6", heroGrad: "from-purple-950 via-fuchsia-900 to-amber-900", heroBorder: "border-3d-frame border-4 border-amber-400/70", accentBtn: "bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-slate-950", pillActive: "bg-purple-600 text-white shadow-lg", edgeItems: ["🐰", "🥚", "🍁", "🌷", "🍂", "🥚", "🍁", "🌼"], deals: ["Cadbury Easter eggs", "Hot cross buns", "Camping tent", "Slow cooker"] },
  { id: "mothers", name: "Mother's Day", badge: "Spoil Mum for Less", headline: "Mother's Day Gift & Homeware Specials!", subtext: "Compare live prices on coffee machines, Dyson hair tools, perfumes, and pamper hampers across 34 retailers.", particle: "🌸", secondaryParticle: "💐", topStrip: "bg-gradient-to-r from-pink-950 to-rose-950 text-pink-200 border-pink-400/40", pageFrame: "bg-gradient-to-b from-pink-950/10 via-slate-50 to-rose-950/10 px-3 sm:px-6", heroGrad: "from-pink-950 via-rose-800 to-purple-950", heroBorder: "border-3d-frame border-4 border-pink-300/80", accentBtn: "bg-gradient-to-r from-amber-300 to-pink-200 hover:brightness-110 text-slate-950", pillActive: "bg-pink-600 text-white shadow-lg", edgeItems: ["🌹", "🌸", "💐", "💖", "🌺", "🌸", "💐", "✨"], deals: ["Coffee machine", "Dyson hair", "Perfume gift set", "Chocolates gift box"] },
  { id: "eofy", name: "EOFY Mega Clearance", badge: "Tax-Time Tech & Office", headline: "EOFY Tax-Time Tech & Office Clearance!", subtext: "Compare PC parts at PLE Computers, JB Hi-Fi, Scorptec, Officeworks, and Amazon AU before June 30.", particle: "💰", secondaryParticle: "⚡", topStrip: "bg-gradient-to-r from-emerald-950 to-slate-950 text-emerald-200 border-emerald-400/40", pageFrame: "bg-gradient-to-b from-emerald-950/10 via-slate-50 to-teal-950/10 px-3 sm:px-6", heroGrad: "from-slate-950 via-emerald-900 to-teal-950", heroBorder: "border-3d-frame border-4 border-emerald-400/70", accentBtn: "bg-gradient-to-r from-amber-400 to-emerald-300 hover:brightness-110 text-slate-950", pillActive: "bg-emerald-600 text-white shadow-lg", edgeItems: ["💻", "💰", "⚡", "🏷️", "🖥️", "💰", "⚡", "🏷️"], deals: ["RTX 5070", "Office chair", "4K monitor", "External SSD 2TB"] },
  { id: "fathers", name: "Father's Day", badge: "Tools, BBQ & Gadgets", headline: "Father's Day Tools, BBQ & Tech Deals!", subtext: "Compare Bunnings power tools, Weber BBQs, headphones, and car tech across 34 Australian & Global stores.", particle: "⭐", secondaryParticle: "🛠️", topStrip: "bg-slate-950 text-amber-300 border-amber-400/40", pageFrame: "bg-gradient-to-b from-slate-900/10 via-slate-50 to-sky-900/10 px-3 sm:px-6", heroGrad: "from-slate-950 via-sky-900 to-slate-900", heroBorder: "border-3d-frame border-4 border-amber-400/70", accentBtn: "bg-gradient-to-r from-amber-400 to-orange-400 hover:brightness-110 text-slate-950", pillActive: "bg-sky-600 text-white shadow-lg", edgeItems: ["👑", "🛠️", "⭐", "🎁", "☕", "🕶️", "⭐", "🏆"], deals: ["Cordless drill", "Weber BBQ", "Noise cancelling headphones", "Car dash cam"] },
  { id: "halloween", name: "Halloween Spooky Deals", badge: "Trick-or-Treat & Costumes", headline: "Spooky Halloween Lollies & Costume Drops!", subtext: "Compare bulk trick-or-treat chocolates, kids costumes, and spooky party decorations at Kmart, Big W, Coles & Woolies.", particle: "🦇", secondaryParticle: "🎃", topStrip: "bg-gradient-to-r from-orange-950 via-purple-950 to-slate-950 text-orange-200 border-orange-400/40", pageFrame: "bg-gradient-to-b from-orange-950/15 via-purple-950/10 to-slate-100 px-3 sm:px-6", heroGrad: "from-slate-950 via-purple-950 to-orange-900", heroBorder: "border-3d-frame border-4 border-orange-500/80", accentBtn: "bg-gradient-to-r from-orange-500 to-amber-400 hover:brightness-110 text-slate-950", pillActive: "bg-orange-600 text-white shadow-lg", edgeItems: ["🎃", "🦇", "🕸️", "👻", "🎃", "🦇", "🍬", "🕷️"], deals: ["Halloween lollies", "Kids Halloween costume", "Pumpkin decorations", "Party snacks"] },
  { id: "blackfriday", name: "Black Friday & Cyber Monday", badge: "Lowest Prices of the Year", headline: "Black Friday & Cyber Monday Mega Radar!", subtext: "Real-time price-drop tracking across Amazon AU, JB Hi-Fi, PLE Computers, Kmart, Big W, and 29 more stores.", particle: "🎈", secondaryParticle: "🔥", topStrip: "bg-zinc-950 text-amber-300 border-red-500/40", pageFrame: "bg-gradient-to-b from-red-950/10 via-slate-50 to-zinc-950/10 px-3 sm:px-6", heroGrad: "from-red-900 via-zinc-950 to-black", heroBorder: "border-3d-frame border-4 border-red-500/80", accentBtn: "bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-slate-950", pillActive: "bg-red-600 text-white shadow-lg", edgeItems: ["🎈", "⚫", "🔴", "🎊", "🎈", "🔥", "🔴", "🎊"], deals: ["Apple AirPods", "PS5 console", "Robot vacuum", "Air fryer"] },
];

export function getActiveSeason(): SeasonConfig {
  const now = new Date();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  if (m === 12) return ALL_SEASONS[0];
  if (m === 1) return ALL_SEASONS[1];
  if (m === 2 && d <= 18) return ALL_SEASONS[2];
  if (m === 3 || (m === 4 && d <= 25)) return ALL_SEASONS[3];
  if (m === 5 && d <= 15) return ALL_SEASONS[4];
  if (m === 6) return ALL_SEASONS[5];
  if ((m === 8 && d >= 18) || (m === 9 && d <= 10)) return ALL_SEASONS[6];
  if ((m === 10 && d >= 15) || (m === 11 && d <= 2)) return ALL_SEASONS[7];
  if (m === 11 && d >= 18) return ALL_SEASONS[8];
  return ALL_SEASONS[0];
}

export function GlobalSeasonalParticles({ season }: { season?: SeasonConfig }) {
  const active = season || ALL_SEASONS[0];
  const drops = [
    { left: "5%", delay: "0s", dur: "6.5s", size: "text-2xl", char: active.particle },
    { left: "16%", delay: "1.8s", dur: "8s", size: "text-xl", char: active.secondaryParticle },
    { left: "28%", delay: "0.7s", dur: "7.2s", size: "text-3xl", char: active.particle },
    { left: "41%", delay: "3.1s", dur: "6.8s", size: "text-xl", char: active.particle },
    { left: "54%", delay: "1.2s", dur: "7.8s", size: "text-2xl", char: active.secondaryParticle },
    { left: "67%", delay: "2.5s", dur: "6.4s", size: "text-3xl", char: active.particle },
    { left: "79%", delay: "0.4s", dur: "8.2s", size: "text-xl", char: active.particle },
    { left: "91%", delay: "2.0s", dur: "7.0s", size: "text-2xl", char: active.secondaryParticle },
  ];

  const letters = [
    { ch: "S", rot: "-rotate-6", delay: "0s" },
    { ch: "A", rot: "rotate-3", delay: "0.4s" },
    { ch: "L", rot: "-rotate-3", delay: "0.8s" },
    { ch: "E", rot: "rotate-6", delay: "1.2s" },
  ];

  return React.createElement(
    "div",
    { className: "fixed inset-0 pointer-events-none z-40 overflow-hidden" },
    // Continuous Left & Right 3D Perimeter Border Garland
    React.createElement(
      "div",
      { className: "hidden sm:flex flex-col justify-between items-center fixed left-0 top-10 bottom-0 w-9 py-4 bg-gradient-to-r from-slate-950/20 to-transparent drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]" },
      (active.edgeItems || ["🌲", "🔴", "❄️", "🎁", "🔔", "🌲", "🟡", "❄️"]).map((icon, i) =>
        React.createElement("span", { key: i, className: "text-xl transform hover:scale-125 drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]" }, icon)
      )
    ),
    React.createElement(
      "div",
      { className: "hidden sm:flex flex-col justify-between items-center fixed right-0 top-10 bottom-0 w-9 py-4 bg-gradient-to-l from-slate-950/20 to-transparent drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]" },
      [...(active.edgeItems || ["🌲", "🔴", "❄️", "🎁", "🔔", "🌲", "🟡", "❄️"])].reverse().map((icon, i) =>
        React.createElement("span", { key: i, className: "text-xl drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]" }, icon)
      )
    ),
    // Swinging 3D Red SALE Price Tags at Top-Right
    React.createElement(
      "div",
      { className: "hidden xl:flex items-start gap-1 fixed top-24 right-12 z-40" },
      letters.map((item) =>
        React.createElement(
          "div",
          {
            key: item.ch,
            className: `sale-tag-swing flex flex-col items-center ${item.rot}`,
            style: { animationDelay: item.delay },
          },
          React.createElement("div", { className: "w-0.5 h-8 bg-slate-500 shadow" }),
          React.createElement(
            "div",
            {
              className: "w-11 h-14 rounded-t-xl rounded-b-md bg-gradient-to-b from-red-500 via-red-600 to-red-800 border-2 border-red-300/60 shadow-[0_14px_24px_rgba(0,0,0,0.55)] flex flex-col items-center justify-between py-1.5",
            },
            React.createElement("div", { className: "w-2.5 h-2.5 rounded-full bg-slate-100 border-2 border-slate-400 shadow-inner" }),
            React.createElement("span", { className: "text-white font-black text-xl tracking-tight drop-shadow" }, item.ch)
          )
        )
      )
    ),
    // Full-Screen Falling Snow / Confetti / Bats
    drops.map((d, idx) =>
      React.createElement(
        "span",
        {
          key: idx,
          className: `falling-item ${d.size} drop-shadow-md`,
          style: { left: d.left, animationDelay: d.delay, animationDuration: d.dur },
        },
        d.char
      )
    )
  );
}

export function SeasonalIllustration({ season }: { season?: SeasonConfig }) {
  const active = season || ALL_SEASONS[0];
  return React.createElement(
    "div",
    { className: "relative w-full max-w-md rounded-3xl p-6 bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-xl border-2 border-white/35 shadow-[0_25px_50px_rgba(0,0,0,0.6)] text-center" },
    React.createElement("div", { className: "text-5xl mb-2 drop-shadow-[0_10px_15px_rgba(0,0,0,0.5)]" }, (active.edgeItems || ["🌲", "🔴", "❄️", "🎁", "🔔", "🌲", "🟡", "❄️"]).slice(0, 4).join(" ")),
    React.createElement("div", { className: "inline-block bg-amber-400 text-slate-950 text-[11px] font-black uppercase px-3 py-1 rounded-full shadow mb-2" }, "34 Stores Live • Perth & Australia"),
    React.createElement("div", { className: "text-2xl font-black text-white drop-shadow" }, `${active.name} Edition`),
    React.createElement("p", { className: "text-xs text-white/85 mt-1" }, "Real-time shelf prices + automatic $/100g unit math")
  );
}
