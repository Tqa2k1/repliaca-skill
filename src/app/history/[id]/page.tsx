"use client";
import { use, useEffect, useState } from "react";
import { getSession, type Session } from "@/lib/store";

export default function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [s, setS] = useState<Session | null | undefined>(undefined);
  useEffect(() => { getSession(id).then(setS); }, [id]);
  if (s === undefined) return <p className="text-muted">Loading…</p>;
  if (s === null) return <p>Session not found.</p>;
  const text = s.segments.map((x) => (x.textTgt ? `${x.textSrc}\n${x.textTgt}` : x.textSrc)).join("\n\n");
  const download = () => { const u = URL.createObjectURL(new Blob([text], { type: "text/plain" })); const a = document.createElement("a"); a.href = u; a.download = "session.txt"; a.click(); URL.revokeObjectURL(u); };
  return (
    <div className="flex flex-col gap-4 pt-4">
      <h1 className="text-2xl font-bold">{new Date(s.startedAt).toLocaleString()}</h1>
      <button onClick={download} className="self-start h-10 px-4 rounded-md border border-border text-sm">Export .txt</button>
      {s.segments.length === 0 && <p className="text-muted">No speech was captured in this session.</p>}
      {s.segments.map((x) => (
        <article key={x.seq} className="border-l-4 border-accent pl-3">
          <p className="text-sm text-muted">{x.speaker} · {x.textSrc}</p>
          {x.textTgt && <p className="text-lg">{x.textTgt}</p>}
        </article>
      ))}
    </div>
  );
}
