"use client";
import { useState, useEffect } from "react";
import { ALL_SEASONS, getActiveSeason, SeasonalIllustration, GlobalSeasonalParticles } from "./SeasonalDecor";
import { SEASONAL_THEMES, detectCurrentSeason } from "./seasons";

interface Product {
  title: string;
  price: number;
  priceText: string;
  store: string;
  image: string;
  link: string;
}

interface ChatMsg {
  role: "user" | "ai";
  text: string;
}

const ALL_STORES = [
  "Coles", "Woolworths", "ALDI", "Costco AU", "Kmart", "Big W", "Target", "IKEA",
  "Bunnings", "JB Hi-Fi", "Officeworks", "PLE Computers", "Scorptec", "Centre Com", "MSY",
  "Umart", "Mwave", "Harvey Norman", "The Good Guys", "Kogan", "Rebel Sport", "Decathlon",
  "BCF", "Supercheap Auto", "Repco", "Chemist Warehouse", "Priceline", "Myer", "David Jones",
  "Amazon AU", "eBay AU", "AliExpress", "Alibaba", "Temu"
];

function getUnitInfo(title: string, price: number) {
  const lower = title.toLowerCase();
  const sheets = lower.match(/(\d+)\s*sheets?\b/);
  if (sheets && parseFloat(sheets[1]) > 0) return "$" + ((price / parseFloat(sheets[1])) * 100).toFixed(2) + " / 100 sheets";
  const kg = lower.match(/(\d+(?:\.\d+)?)\s*kg\b/);
  if (kg) return "$" + ((price / (parseFloat(kg[1]) * 1000)) * 100).toFixed(2) + " / 100g";
  const g = lower.match(/(\d+(?:\.\d+)?)\s*g\b/);
  if (g) return "$" + ((price / parseFloat(g[1])) * 100).toFixed(2) + " / 100g";
  const l = lower.match(/(\d+(?:\.\d+)?)\s*l\b/);
  if (l) return "$" + ((price / (parseFloat(l[1]) * 1000)) * 100).toFixed(2) + " / 100mL";
  const ml = lower.match(/(\d+(?:\.\d+)?)\s*ml\b/);
  if (ml) return "$" + ((price / parseFloat(ml[1])) * 100).toFixed(2) + " / 100mL";
  const pk = lower.match(/(\d+)\s*(?:pack|pk|rolls?|pcs|pieces?)\b/);
  if (pk && parseFloat(pk[1]) > 1) return "$" + (price / parseFloat(pk[1])).toFixed(2) + " / item";
  return null;
}

export default function Home() {
  const [season, setSeason] = useState(() => detectCurrentSeason());
  const [query, setQuery] = useState("");
  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const [showStoreDrawer, setShowStoreDrawer] = useState(false);
  const [products, setProducts] = useState<Product[]>([]); const [activeResultStore, setActiveResultStore] = useState<string>("ALL");
  const [trolley, setTrolley] = useState<Product[]>([]); const [trolleyOpen, setTrolleyOpen] = useState(false); const [watchlist, setWatchlist] = useState<Product[]>([]); const [feedbackOpen, setFeedbackOpen] = useState(false); const [fbText, setFbText] = useState(""); const [fbType, setFbType] = useState("Missing Product"); const [fbList, setFbList] = useState<any[]>([]); const [userLocation, setUserLocation] = useState("Set Location (AU)"); const [showLocModal, setShowLocModal] = useState(false); const [locInput, setLocInput] = useState(""); const [detectingLoc, setDetectingLoc] = useState(false);
  const [recents, setRecents] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const [scoutOpen, setScoutOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "ai", text: "G'day! I'm Scout AI. Search any item or ask me to find the cheapest store, compare $/100g unit prices, or filter deals under your budget!" }
  ]);
  const [aiThinking, setAiThinking] = useState(false);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProModal, setShowProModal] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [isPro, setIsPro] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("cartscout_recents");
      if (saved) setRecents(JSON.parse(saved));
      const savedUser = localStorage.getItem("cartscout_user");
      if (savedUser) setUserEmail(savedUser); const savedLoc = localStorage.getItem("cartscout_loc"); if (savedLoc) setUserLocation(savedLoc); else setShowLocModal(true);
    } catch (e) {}
  }, []);

  function saveRecent(term: string) {
    const updated = [term, ...recents.filter((r) => r.toLowerCase() !== term.toLowerCase())].slice(0, 6);
    setRecents(updated);
    try { localStorage.setItem("cartscout_recents", JSON.stringify(updated)); } catch (e) {}
  }

  function toggleStore(store: string) {
    setSelectedStores((prev) =>
      prev.includes(store) ? prev.filter((s) => s !== store) : [...prev, store]
    );
  }

  async function handleSearch(e?: React.FormEvent, customQuery?: string, customStores?: string[]) {
    if (e) e.preventDefault();
    const searchTerm = (customQuery ?? query).trim();
    if (!searchTerm) return;
    if (customQuery) setQuery(customQuery);
    if (customStores) setSelectedStores(customStores);

    saveRecent(searchTerm);
    setLoading(true);
    setAiThinking(true);
    try {
      const activeStores = customStores ?? selectedStores;
      const storeQuery = activeStores.length > 0 ? "&stores=" + encodeURIComponent(activeStores.join(",")) : "";
      const locParam = userLocation && !userLocation.startsWith("Set Location") ? "&loc=" + encodeURIComponent(userLocation) : ""; const res = await fetch("/api/search?q=" + encodeURIComponent(searchTerm) + storeQuery + locParam);
      const data = await res.json();
      const items: Product[] = data.products || [];
      setProducts(items); setActiveResultStore("ALL");

      if (items.length > 0) {
        const aiRes = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: "Full summary for " + searchTerm, products: items }),
        });
        const aiData = await aiRes.json();
        setMessages((prev) => [...prev, { role: "ai", text: `Results for "${searchTerm}":\n${aiData.answer}` }]);
      } else {
        setMessages((prev) => [...prev, { role: "ai", text: `No exact listings matched "${searchTerm}" with those store filters. Try selecting "All 34 Stores"!` }]);
      }
    } finally {
      setLoading(false);
      setAiThinking(false);
    }
  }

  async function sendChat(customPrompt?: string) {
    const text = (customPrompt ?? chatInput).trim();
    if (!text) return;
    setChatInput("");
    setScoutOpen(true);
    const nextHistory: ChatMsg[] = [...messages, { role: "user", text }];
    setMessages(nextHistory);
    setAiThinking(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text, products }),
      });
      const data = await res.json();
      setMessages([...nextHistory, { role: "ai", text: data.answer }]);
    } finally {
      setAiThinking(false);
    }
  }

  const trolleyTotal = trolley.reduce((sum, i) => sum + i.price, 0);
  const sortedPrices = [...products].map((x) => x.price).sort((a, b) => a - b);
  const medianPrice = sortedPrices.length > 0 ? sortedPrices[Math.floor(sortedPrices.length / 2)] : 0;
  const trolleyByStore = trolley.reduce((acc: Record<string, Product[]>, item) => {
    acc[item.store] = acc[item.store] || [];
    acc[item.store].push(item);
    return acc;
  }, {});

  return (
    <div className={`min-h-screen ${season.pageFrame} text-slate-900 flex flex-col font-sans transition-colors duration-500`}>
      {/* Top Promo Strip */}
      <div className={`${season.topStrip} text-xs py-2 px-4 border-b transition-colors duration-500`}>
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-4">
            <span onClick={() => setShowLocModal(true)} className="text-emerald-400 font-bold cursor-pointer underline">&#9679; {userLocation} (Change)</span>
            <span className="hidden sm:inline">Live Price Tracking across 34 Australian &amp; Global Retailers</span>
          </div>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => handleSearch(undefined, "half price specials coles woolworths", ["Coles", "Woolworths"])} className="hover:text-white cursor-pointer">Weekly Half-Price Specials</button>
            <button type="button" onClick={() => setShowProModal(true)} className="text-amber-400 font-bold hover:underline cursor-pointer">
              {isPro ? "CartScout Pro Active" : "Try Pro Free"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Retail Navigation Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
          {/* Custom CartScout Logo */}
          <div onClick={() => { setProducts([]); setQuery(""); }} className="flex items-center gap-2.5 cursor-pointer shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-500 flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <div className="text-xl font-black tracking-tight text-slate-900 leading-none">
                CartScout<span className="text-emerald-600">.au</span>
              </div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">
                Smart Retail Engine
              </div>
            </div>
          </div>

          {/* Pill Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 min-w-[260px] max-w-2xl flex items-center bg-slate-100 border border-slate-300 rounded-full px-4 py-1.5 focus-within:bg-white focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/15 transition">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, brands, groceries or PC parts..."
              className="flex-1 bg-transparent text-sm text-slate-900 py-1.5 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold px-5 py-2 rounded-full transition cursor-pointer disabled:opacity-50"
            >
              {loading ? "Scanning..." : "Search"}
            </button>
          </form>

          {/* Right Actions: + Ask Scout AI (Rainbow Ring), Sign In, Trolley */}
          <div className="flex items-center gap-3 shrink-0">
            <button type="button" onClick={() => setScoutOpen(!scoutOpen)} className="ask-scout-btn shadow-md">
              <span className="ask-scout-inner">
                <span className="text-amber-300">&#10022;</span> Ask Scout AI
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowAuthModal(true)}
              className="text-xs font-bold text-slate-700 hover:text-emerald-700 px-3 py-2 rounded-xl hover:bg-slate-100 transition cursor-pointer"
            >
              {userEmail ? userEmail.split("@")[0] : "Sign in"}
            </button>

            <button
              type="button"
              onClick={() => setTrolleyOpen(true)}
              title="Click to clear trolley"
              className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition cursor-pointer"
            >
              <span>Trolley</span>
              <span className="bg-emerald-500 text-slate-950 font-black px-1.5 py-0.5 rounded-md">
                {trolley.length}
              </span>
              {trolleyTotal > 0 && <span>${trolleyTotal.toFixed(2)}</span>}
            </button>
          </div>
        </div>

        {/* Category & Store Filter Bar */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-2">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowStoreDrawer(!showStoreDrawer)}
                className="font-extrabold bg-white border border-slate-300 hover:border-slate-400 text-slate-800 px-3 py-1.5 rounded-lg shadow-2xs cursor-pointer"
              >
                {showStoreDrawer ? "Hide Stores ▲" : `Stores: ${selectedStores.length === 0 ? "All 34" : selectedStores.length + " Selected"} ▼`}
              </button>
              <button type="button" onClick={() => handleSearch(undefined, "tasty cheese 500g", ["Coles", "Woolworths", "ALDI", "Costco AU"])} className="font-semibold text-slate-600 hover:text-emerald-700 px-2.5 py-1 rounded-lg hover:bg-white cursor-pointer">Supermarkets &amp; Costco</button>
              <button type="button" onClick={() => handleSearch(undefined, "RTX 5070", ["PLE Computers", "Scorptec", "Centre Com", "MSY", "Umart", "JB Hi-Fi"])} className="font-semibold text-slate-600 hover:text-emerald-700 px-2.5 py-1 rounded-lg hover:bg-white cursor-pointer">PC &amp; Tech (PLE, JB)</button>
              <button type="button" onClick={() => handleSearch(undefined, "badminton racket", ["Kmart", "Big W", "Rebel Sport", "Decathlon"])} className="font-semibold text-slate-600 hover:text-emerald-700 px-2.5 py-1 rounded-lg hover:bg-white cursor-pointer">Sports &amp; Department</button>
              <button type="button" onClick={() => handleSearch(undefined, "cordless drill", ["Bunnings", "Kmart", "Amazon AU"])} className="font-semibold text-slate-600 hover:text-emerald-700 px-2.5 py-1 rounded-lg hover:bg-white cursor-pointer">Hardware &amp; Home</button>
              <button type="button" onClick={() => handleSearch(undefined, "wireless earbuds", ["Amazon AU", "eBay AU", "AliExpress", "Alibaba", "Temu"])} className="font-semibold text-slate-600 hover:text-emerald-700 px-2.5 py-1 rounded-lg hover:bg-white cursor-pointer">Global Online</button>
            </div>

            {recents.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <span className="text-slate-400 font-semibold">Recent:</span>
                {recents.slice(0, 4).map((r) => (
                  <button key={r} type="button" onClick={() => handleSearch(undefined, r)} className="bg-white border border-slate-200 hover:border-emerald-400 text-slate-700 px-2 py-0.5 rounded-md font-medium cursor-pointer">
                    {r}
                  </button>
                ))}
              </div>
            )}
          </div>

          {showStoreDrawer && (
            <div className="max-w-7xl mx-auto mt-2.5 pt-2.5 border-t border-slate-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-slate-700">Select specific retailers to scan (leave empty for all 34):</span>
                <button type="button" onClick={() => setSelectedStores([])} className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer">Reset to All 34</button>
              </div>
              <div className="flex flex-wrap gap-1.5 pb-1">
                {ALL_STORES.map((store) => {
                  const active = selectedStores.includes(store);
                  return (
                    <button
                      key={store}
                      type="button"
                      onClick={() => toggleStore(store)}
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                        active ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                      }`}
                    >
                      {active ? "✓ " : ""}{store}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      
        <div className="bg-slate-950 text-white px-4 py-2 border-t border-white/10 overflow-x-auto">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs whitespace-nowrap">
            <span className="font-black text-amber-300 uppercase tracking-wider mr-1">Season Theme:</span>
            {ALL_SEASONS.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => { setSeason(st); setProducts([]); }}
                className={`px-3 py-1 rounded-full font-bold transition cursor-pointer ${
                  season.id === st.id ? st.pillActive : "bg-white/10 text-slate-300 hover:bg-white/20"
                }`}
              >
                {st.name}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 flex-1 w-full">
        {scoutOpen && (
          <div className="scout-panel-ring mb-8 shadow-2xl">
            <div className="scout-panel-inner p-6">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-slate-950 text-amber-300 flex items-center justify-center font-black text-sm">&#10022;</span>
                  <div>
                    <h2 className="text-sm font-black text-slate-900">Scout AI Shopping Assistant</h2>
                    <p className="text-xs text-slate-500">Live unit-price math &amp; store deal finder</p>
                  </div>
                </div>
                <button type="button" onClick={() => setScoutOpen(false)} className="text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer">Close &times;</button>
              </div>
              <div className="space-y-3 max-h-60 overflow-y-auto mb-4 pr-1">
                {messages.map((m, i) => (
                  <div key={i} className={`p-3.5 rounded-2xl text-sm whitespace-pre-line leading-relaxed ${m.role === "user" ? "bg-slate-900 text-white ml-10 font-medium" : "bg-slate-100 text-slate-800 mr-6"}`}>
                    {m.text}
                  </div>
                ))}
                {aiThinking && <div className="text-xs font-bold text-purple-600 animate-pulse">Scout AI is analyzing store prices...</div>}
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {["Compare top 3", "Cheapest PLE Computers option", "Cheapest Costco option", "Cheapest Kmart option", "Under $25"].map((chip) => (
                  <button key={chip} type="button" onClick={() => sendChat(chip)} className="text-xs font-semibold bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 text-slate-700 px-3 py-1 rounded-full transition cursor-pointer">
                    {chip}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendChat()} placeholder="Ask Scout AI anything..." className="flex-1 text-sm px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:border-emerald-500" />
                <button type="button" onClick={() => sendChat()} className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer">Send</button>
              </div>
            </div>
          </div>
        )}
        {products.length === 0 && !loading && (
          <div className={`relative overflow-hidden bg-gradient-to-r ${season.heroGrad} rounded-3xl p-8 sm:p-12 text-white shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-8 transition-all duration-500`}>
      <GlobalSeasonalParticles season={season} />
            <div className="pointer-events-none select-none absolute top-4 left-1/3 text-2xl seasonal-particle">{season.particle}</div>
            <div className="pointer-events-none select-none absolute top-10 right-1/3 text-3xl seasonal-particle">{season.particle}</div>
            <div className="pointer-events-none select-none absolute bottom-6 left-1/4 text-2xl seasonal-particle">{season.particle}</div>

            <div className="max-w-xl relative z-10">
              <span className="bg-amber-400 text-slate-950 text-xs font-black uppercase px-3.5 py-1 rounded-full shadow">
                {season.badge}
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight mt-4 leading-tight">
                {season.headline}
              </h1>
              <p className="text-white/90 mt-3 text-sm sm:text-base leading-relaxed">
                {season.subtext}
              </p>
              <div className="flex flex-wrap gap-2.5 mt-6">
                {season.deals.map((deal) => (
                  <button
                    key={deal}
                    type="button"
                    onClick={() => handleSearch(undefined, deal)}
                    className={`${season.accentBtn} font-black text-xs px-4 py-2.5 rounded-xl transition cursor-pointer shadow-lg`}
                  >
                    {deal} &rarr;
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full lg:w-auto flex flex-col items-center relative z-10">
              <SeasonalIllustration season={season} />
              <div className="grid grid-cols-2 gap-2.5 w-full mt-3">
                <button type="button" onClick={() => handleSearch(undefined, "half price specials coles woolworths", ["Coles", "Woolworths"])} className="bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 p-3 rounded-xl text-left transition cursor-pointer">
                  <div className="text-amber-300 font-black text-xs">50% Off Specials</div>
                  <div className="text-[11px] text-white/80">Coles &amp; Woolworths</div>
                </button>
                <button type="button" onClick={() => handleSearch(undefined, "RTX 5070", ["PLE Computers", "Scorptec", "Centre Com", "JB Hi-Fi"])} className="bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 p-3 rounded-xl text-left transition cursor-pointer">
                  <div className="text-emerald-300 font-black text-xs">PLE &amp; PC Tech</div>
                  <div className="text-[11px] text-white/80">Perth &amp; AU Parts</div>
                </button>
              </div>
            </div>
          </div>
        )}

{loading && (
          <div className="text-center py-16">
            <div className="text-lg font-black text-slate-800 animate-pulse">Scanning 34 Australian &amp; Global Retailers...</div>
          </div>
        )}
        {products.length > 0 && !loading && (
          <div>
            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
              <div>
                <h2 className="text-2xl font-black text-slate-900">{products.length} Live Store Listings</h2>
                <p className="text-xs text-slate-500">Sorted lowest price first &bull; Automatic $/100g &amp; $/100mL unit math</p>
              </div>
              <button type="button" onClick={() => setScoutOpen(true)} className="ask-scout-btn"><span className="ask-scout-inner">&#10022; Ask Scout AI to Compare These</span></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {products.map((item, index) => {
                const unitText = getUnitInfo(item.title, item.price);
                return (
                  <div key={index} className={`bg-white rounded-2xl border p-4 flex flex-col justify-between shadow-sm hover:shadow-xl transition ${index === 0 ? "border-amber-400 ring-4 ring-amber-400/20" : "border-slate-200"}`}>
                    <div>
                      <div className="flex justify-between items-center gap-2 mb-3">
                        <span className="text-xs font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded-md">{item.store}</span>
                        {index === 0 ? (
                          <span className="text-[11px] font-black uppercase bg-amber-400 text-slate-950 px-2 py-0.5 rounded-md">Cheapest</span>
                        ) : medianPrice > 0 && item.price <= medianPrice * 0.85 ? (
                          <span className="text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">Top Deal</span>
                        ) : null}
                      </div>
                      <div className="h-40 w-full flex items-center justify-center bg-white rounded-xl mb-3 p-2 overflow-hidden">
                        {item.image ? <img src={item.image} alt={item.title} className="max-h-36 object-contain" /> : <span className="text-xs text-slate-400 font-semibold">{item.store}</span>}
                      </div>
                      <h3 className="font-bold text-slate-900 text-sm line-clamp-2">{item.title}</h3>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xl font-black text-slate-900">{item.priceText || "$" + item.price.toFixed(2)}</span>
                        {unitText && <p className="text-xs font-bold text-emerald-700">{unitText}</p>}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => { setTrolley([...trolley, item]); setTrolleyOpen(true); }} className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-2.5 py-2 rounded-xl cursor-pointer">+</button>
                        <a href={item.link} target="_blank" rel="noopener noreferrer" className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition">Buy &rarr;</a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
            <button type="button" onClick={async () => { setFeedbackOpen(true); const r = await fetch("/api/feedback"); const d = await r.json(); setFbList(d.items || []); }} className="fixed bottom-14 left-5 z-40 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold px-4 py-3 rounded-full shadow-2xl border border-slate-700 cursor-pointer">
        &#9998; Feedback &amp; Report Missing Item
      </button>

      {feedbackOpen && (
        <div className="fixed inset-0 bg-slate-950/65 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-black">Help CartScout AI Self-Improve</h3>
              <button type="button" onClick={() => setFeedbackOpen(false)} className="text-xs font-bold bg-slate-100 px-3 py-1 rounded-lg cursor-pointer">Close &times;</button>
            </div>
            <p className="text-xs text-slate-500 mb-3">Report a missing cheap product, wrong price, or bug—Scout AI logs it immediately to improve future results for families.</p>
            <select value={fbType} onChange={(e) => setFbType(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold mb-2">
              <option value="Missing Product">Missing Cheap Product / Store</option>
              <option value="Wrong Price">Wrong Price or Out of Stock</option>
              <option value="Bug / Error">App Bug or Error</option>
              <option value="Feature Idea">New Feature Idea</option>
            </select>
            <textarea rows={3} value={fbText} onChange={(e) => setFbText(e.target.value)} placeholder="e.g. Add $2.20 Coles table spread or check Kmart Willetton stock..." className="w-full p-3 border border-slate-300 rounded-xl text-xs mb-3" />
            <button type="button" onClick={async () => {
              if (!fbText.trim()) return;
              const r = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: fbType, message: fbText, query }) });
              const d = await r.json();
              if (d.items) setFbList(d.items);
              setFbText("");
            }} className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl cursor-pointer mb-4">
              Submit &amp; Teach Scout AI
            </button>
            {fbList.length > 0 && (
              <div className="max-h-40 overflow-y-auto space-y-2 border-t border-slate-200 pt-3">
                <div className="text-[11px] font-black uppercase text-slate-400">Recent Community Reports ({fbList.length})</div>
                {fbList.map((f: any) => (
                  <div key={f.id} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                    <div className="flex justify-between font-bold text-emerald-700"><span>{f.type} ({f.query || "General"})</span><span>{f.status}</span></div>
                    <p className="text-slate-700 mt-1">{f.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

<footer className="bg-slate-950 text-slate-400 text-xs py-8 px-4 mt-12">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <span>CartScout.au &mdash; Local Area: {userLocation}</span>
          <span>Protected by HTTP Security Headers, Rate-Limiting &amp; Encrypted Checkout</span>
        </div>
      </footer>

      {showLocModal && (
        <div className="fixed inset-0 bg-slate-950/65 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-black mb-1">Choose Your Local Area</h3>
            <p className="text-xs text-slate-500 mb-4">We use your suburb or postcode to show stores and live prices near you.</p>
            <button type="button" disabled={detectingLoc} onClick={() => {
              if (!navigator.geolocation) return;
              setDetectingLoc(true);
              navigator.geolocation.getCurrentPosition(async (pos) => {
                try {
                  const r = await fetch(["/api/location?lat=", pos.coords.latitude, "&lon=", pos.coords.longitude].join(""));
                  const d = await r.json();
                  const label = d.label || "Willetton 6155, WA"; setUserLocation(label);
                  localStorage.setItem("cartscout_loc", label);
                } finally { setDetectingLoc(false); setShowLocModal(false); }
              }, () => setDetectingLoc(false));
            }} className="w-full py-3 mb-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl cursor-pointer shadow">
              {detectingLoc ? "Detecting GPS Location..." : "Use My Current Location (GPS)"}
            </button>
            <input type="text" placeholder="Or type suburb & postcode (e.g. Willetton 6155, WA)" value={locInput} onChange={(e) => setLocInput(e.target.value)} className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm mb-4" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowLocModal(false)} className="px-4 py-2 text-xs font-bold bg-slate-100 rounded-xl cursor-pointer">Close</button>
              <button type="button" onClick={() => { if (locInput.trim()) { setUserLocation(locInput.trim()); localStorage.setItem("cartscout_loc", locInput.trim()); } setShowLocModal(false); }} className="px-5 py-2 text-xs font-bold bg-slate-900 text-white rounded-xl cursor-pointer">Save Location</button>
            </div>
          </div>
        </div>
      )}
      {trolleyOpen && (
        <div className="fixed inset-0 bg-slate-950/60 flex justify-end z-50">
          <div className="bg-white w-full max-w-md h-full p-6 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                <h3 className="text-lg font-black">My Shopping Trolley ({trolley.length})</h3>
                <button type="button" onClick={() => setTrolleyOpen(false)} className="text-xs font-bold bg-slate-100 px-3 py-1.5 rounded-lg cursor-pointer">Close &times;</button>
              </div>
              {trolley.length === 0 ? (
                <p className="text-sm text-slate-500 mt-8 text-center">Your trolley is empty. Click + on any product card to add items!</p>
              ) : (
                <div className="space-y-3 mt-4 max-h-[65vh] overflow-y-auto pr-1">
                  {trolley.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold text-emerald-700">{item.store}</div>
                        <div className="text-xs font-bold text-slate-900 truncate">{item.title}</div>
                        <div className="text-sm font-black text-slate-900 mt-0.5">${item.price.toFixed(2)}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-xs font-bold bg-emerald-600 text-white px-2.5 py-1.5 rounded-lg">Buy</a>
                        <button type="button" onClick={() => setTrolley(trolley.filter((_, i) => i !== idx))} className="text-xs font-bold bg-red-50 text-red-600 px-2.5 py-1.5 rounded-lg cursor-pointer">&times;</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {trolley.length > 0 && (
              <div className="pt-4 border-t border-slate-200">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-bold text-slate-600">Estimated Total</span>
                  <span className="text-2xl font-black text-slate-900">${trolleyTotal.toFixed(2)} AUD</span>
                </div>
                <button type="button" onClick={() => setTrolley([])} className="w-full py-2.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl cursor-pointer">Clear Entire Trolley</button>
              </div>
            )}
          </div>
        </div>
      )}

      {showAuthModal && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-black mb-2">Sign In to CartScout.au</h3>
            <p className="text-xs text-slate-500 mb-4">Save your recent searches, custom trolleys, and price-drop alerts.</p>
            <input type="email" placeholder="you@example.com" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm mb-4" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAuthModal(false)} className="px-4 py-2 text-xs font-bold bg-slate-100 rounded-xl cursor-pointer">Cancel</button>
              <button type="button" onClick={() => { try { localStorage.setItem("cartscout_user", userEmail); } catch (e) {} setShowAuthModal(false); }} className="px-5 py-2 text-xs font-bold bg-emerald-600 text-white rounded-xl cursor-pointer">Save &amp; Sign In</button>
            </div>
          </div>
        </div>
      )}

      {showProModal && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <span className="bg-amber-100 text-amber-800 text-xs font-black uppercase px-2.5 py-1 rounded">CartScout Pro</span>
            <h3 className="text-2xl font-black mt-2">$4.99 AUD / month</h3>
            <p className="text-xs text-slate-600 my-3">Unlimited 34-store scans (PLE, Costco, Coles, Woolworths, ALDI &amp; Global), unlimited Scout AI chats, and instant price-drop alerts.</p>
            <div className="flex justify-end gap-2 mt-4">
              <button type="button" onClick={() => setShowProModal(false)} className="px-4 py-2 text-xs font-bold bg-slate-100 rounded-xl cursor-pointer">Close</button>
              <button type="button" onClick={() => { setIsPro(true); setShowProModal(false); }} className="px-5 py-2.5 text-xs font-black bg-amber-400 text-slate-950 rounded-xl cursor-pointer">Activate Pro</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
