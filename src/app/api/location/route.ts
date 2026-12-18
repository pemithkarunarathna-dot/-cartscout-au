import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");
  if (!lat || !lon) return NextResponse.json({ label: "Perth WA, AU" });

  try {
    const url = ["https://openstreetmap.org", "/reverse?format=json&lat=", encodeURIComponent(lat), "&lon=", encodeURIComponent(lon)].join("");
    const res = await fetch(url, {
      headers: { "User-Agent": "CartScoutAU/1.0 (Perth WA)" },
    });
    const d = await res.json();
    const suburb = d.address?.suburb || d.address?.city || d.address?.town || "Perth";
    const pc = d.address?.postcode || "";
    const state = d.address?.state_code || "WA";
    return NextResponse.json({ label: `${suburb} ${pc}, ${state}`.trim() });
  } catch (e) {
    return NextResponse.json({ label: "Perth WA, AU" });
  }
}
