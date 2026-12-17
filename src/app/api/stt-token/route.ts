import { NextResponse } from "next/server";

// Mints a short-lived Deepgram token so the real key never reaches the browser.
export async function POST() {
  const key = process.env.DEEPGRAM_API_KEY;
  if (!key) return NextResponse.json({ error: "DEEPGRAM_API_KEY is not set on the server." }, { status: 503 });
  const r = await fetch("https://api.deepgram.com/v1/auth/grant", {
    method: "POST",
    headers: { Authorization: `Token ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ttl_seconds: 600 }),
  });
  if (!r.ok) return NextResponse.json({ error: "Could not get a speech token." }, { status: 502 });
  const data = await r.json();
  return NextResponse.json({ token: data.access_token, expiresIn: data.expires_in });
}
