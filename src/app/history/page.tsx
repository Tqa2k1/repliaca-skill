"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { deleteSession, listSessions, type Session } from "@/lib/store";
import { langName } from "@/lib/languages";

export default function History() {
  const [items, setItems] = useState<Session[] | null>(null);
  const load = () => listSessions().then(setItems);
  useEffect(() => { load(); }, []);
  if (!items) return <p className="text-muted">Loading…</p>;
  return (
    <div className="flex flex-col gap-3 pt-4">
      <h1 className="text-2xl font-bold">History</h1>
      {items.length === 0 && <p className="text-muted">Nothing here yet. Translate something and it will be saved.</p>}
      {items.map((s) => (
        <div key={s.id} className="flex items-center justify-between rounded-md bg-surface p-3 shadow-card">
          <Link href={`/history/${s.id}`} className="flex-1 min-w-0">
            <p className="font-semibold truncate">{s.title || s.segments[0]?.textSrc || "Untitled session"}</p>
            <p className="text-sm text-muted">{new Date(s.startedAt).toLocaleString()} · {langName(s.langA)}{s.mode !== "transcribe" && ` → ${langName(s.langB)}`} · {Math.round(s.seconds / 60) || "<1"} min</p>
          </Link>
          <button onClick={async () => { await deleteSession(s.id); load(); }} className="text-sm text-danger px-2 h-10">Delete</button>
        </div>
      ))}
    </div>
  );
}
