import { NextResponse } from "next/server";
import { langName } from "@/lib/languages";

export async function POST(req: Request) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return NextResponse.json({ error: "ANTHROPIC_API_KEY is not set on the server." }, { status: 503 });
  const { text, from, to, glossary } = (await req.json()) as { text?: string; from?: string; to?: string; glossary?: string };
  if (!text || !from || !to || text.length > 2000) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: "claude-haiku-5-5",
      max_tokens: 600,
      system: `You are a live interpreter. Translate the user's text from ${langName(from)} to ${langName(to)}. Output only the translation, nothing else.${glossary ? ` Use these terms: ${glossary}` : ""}`,
      messages: [{ role: "user", content: text }],
    }),
  });
  if (!r.ok) return NextResponse.json({ error: "Translation failed" }, { status: 502 });
  const data = await r.json();
  const out = (data.content ?? []).map((c: { text?: string }) => c.text ?? "").join("").trim();
  return NextResponse.json({ text: out });
}
