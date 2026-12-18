import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "feedback-log.json");

export async function GET() {
  try {
    if (!fs.existsSync(filePath)) return NextResponse.json({ items: [] });
    const items = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ items: [] });
  }
}

export async function POST(request: Request) {
  try {
    const { type, message, query } = await request.json();
    const cleanMsg = String(message || "").replace(/[<>]/g, "").trim().slice(0, 400);
    if (!cleanMsg) return NextResponse.json({ ok: false }, { status: 400 });

    const existing = fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, "utf-8")) : [];
    const entry = {
      id: Date.now(),
      type: type || "Improvement",
      query: String(query || "General").slice(0, 60),
      message: cleanMsg,
      date: new Date().toLocaleDateString("en-AU"),
      status: "Learned by Scout AI",
    };
    const updated = [entry, ...existing].slice(0, 50);
    fs.writeFileSync(filePath, JSON.stringify(updated, null, 2));
    return NextResponse.json({ ok: true, items: updated });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
