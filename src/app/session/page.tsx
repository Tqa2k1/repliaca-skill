"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Square } from "lucide-react";
import { langName } from "@/lib/languages";
import { newId, saveSession, type Mode, type Segment } from "@/lib/store";

type Status = "connecting" | "listening" | "error";

function Live() {
  const sp = useSearchParams();
  const router = useRouter();
  const mode = (sp.get("mode") ?? "one_way") as Mode;
  const a = sp.get("a") ?? "vi";
  const b = sp.get("b") ?? "en";
  const [status, setStatus] = useState<Status>("connecting");
  const [error, setError] = useState("");
  const [segments, setSegments] = useState<Segment[]>([]);
  const [interim, setInterim] = useState("");
  const [size, setSize] = useState(24);
  const startedAt = useRef(new Date());
  const segRef = useRef<Segment[]>([]);
  const cleanup = useRef<() => void>(() => {});
  const idRef = useRef(newId());

  const translate = useCallback(async (seq: number, text: string) => {
    if (mode === "transcribe") return;
    try {
      const r = await fetch("/api/translate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, from: a, to: b }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setSegments((s) => { const n = s.map((x) => (x.seq === seq ? { ...x, langTgt: b, textTgt: d.text } : x)); segRef.current = n; return n; });
    } catch { setSegments((s) => { const n = s.map((x) => (x.seq === seq ? { ...x, textTgt: "⚠ translation failed" } : x)); segRef.current = n; return n; }); }
  }, [a, b, mode]);

  useEffect(() => {
    let closed = false;
    (async () => {
      try {
        const t = await fetch("/api/stt-token", { method: "POST" });
        const td = await t.json();
        if (!t.ok) throw new Error(td.error ?? "Could not start");
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => { throw new Error("Microphone access was denied. Allow it in your browser settings and try again."); });
        const lang = mode === "two_way" ? "multi" : a;
        const ws = new WebSocket(`wss://api.deepgram.com/v1/listen?model=nova-3&language=${lang}&interim_results=true&smart_format=true&diarize=true`, ["bearer", td.token]);
        const rec = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/mp4" });
        ws.onopen = () => { if (closed) return; rec.ondataavailable = (e) => ws.readyState === 1 && e.data.size && ws.send(e.data); rec.start(250); setStatus("listening"); };
        ws.onmessage = (m) => {
          const d = JSON.parse(m.data);
          const alt = d.channel?.alternatives?.[0];
          if (!alt?.transcript) return;
          if (!d.is_final) { setInterim(alt.transcript); return; }
          setInterim("");
          const speaker = "S" + ((alt.words?.[0]?.speaker ?? 0) + 1);
          const seg: Segment = { seq: segRef.current.length, speaker, startMs: Math.round((d.start ?? 0) * 1000), langSrc: a, textSrc: alt.transcript };
          segRef.current = [...segRef.current, seg];
          setSegments(segRef.current);
          translate(seg.seq, seg.textSrc);
        };
        ws.onerror = () => { setStatus("error"); setError("Connection to the speech service failed."); };
        cleanup.current = () => { closed = true; try { rec.state !== "inactive" && rec.stop(); } catch {} stream.getTracks().forEach((x) => x.stop()); ws.close(); };
      } catch (e) { setStatus("error"); setError(e instanceof Error ? e.message : "Something went wrong."); }
    })();
    return () => cleanup.current();
  }, [a, mode, translate]);

  async function stop() {
    cleanup.current();
    const seconds = Math.round((Date.now() - startedAt.current.getTime()) / 1000);
    await saveSession({ id: idRef.current, title: "", mode, langA: a, langB: b, startedAt: startedAt.current.toISOString(), seconds, segments: segRef.current });
    router.push(`/history/${idRef.current}`);
  }

  return (
    <div className="flex flex-col gap-4 min-h-[70vh]">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>{langName(a)}{mode !== "transcribe" && ` → ${langName(b)}`}</span>
        <label className="flex items-center gap-2">Text size
          <input type="range" min={16} max={40} value={size} onChange={(e) => setSize(+e.target.value)} />
        </label>
      </div>
      <div role="log" aria-live="polite" className="flex-1 flex flex-col gap-4">
        {status === "connecting" && <p className="text-muted">Connecting…</p>}
        {status === "listening" && segments.length === 0 && !interim && <p className="text-muted">Listening. Start speaking.</p>}
        {status === "error" && <p role="alert" className="text-danger">{error}</p>}
        {segments.map((s) => (
          <article key={s.seq} className="border-l-4 pl-3" style={{ borderColor: s.speaker === "S1" ? "var(--color-speaker-1)" : "var(--color-speaker-2)" }}>
            {mode === "transcribe" ? <p style={{ fontSize: size }}>{s.textSrc}</p> : (<>
              <p className="text-sm text-muted">{s.textSrc}</p>
              {s.textTgt ? <p style={{ fontSize: size }} className="font-medium">{s.textTgt}</p> : <div className="h-6 w-2/3 bg-surface rounded-sm animate-pulse" />}
            </>)}
          </article>
        ))}
        {interim && <p className="italic text-muted">{interim}</p>}
      </div>
      <button onClick={stop} aria-label="Stop and save" className="mx-auto h-[72px] w-[72px] rounded-pill bg-danger text-on-accent grid place-items-center shadow-pop"><Square size={28} /></button>
    </div>
  );
}
export default function SessionPage() { return <Suspense><Live /></Suspense>; }
