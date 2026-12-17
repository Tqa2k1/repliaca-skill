"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, ArrowLeftRight } from "lucide-react";
import { LanguageSelect } from "@/components/LanguageSelect";
import type { Mode } from "@/lib/store";

const MODES: { id: Mode; label: string }[] = [{ id: "one_way", label: "One-way" }, { id: "two_way", label: "Two-way" }, { id: "transcribe", label: "Transcribe" }];

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("one_way");
  const [a, setA] = useState("vi");
  const [b, setB] = useState("en");
  return (
    <div className="flex flex-col gap-6 pt-6">
      <h1 className="text-3xl font-bold">What are we translating?</h1>
      <div role="tablist" aria-label="Mode" className="grid grid-cols-3 gap-2 bg-surface p-1 rounded-md">
        {MODES.map((m) => (
          <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => setMode(m.id)}
            className={"h-10 rounded-sm text-sm font-semibold " + (mode === m.id ? "bg-bg shadow-card text-accent" : "text-muted")}>{m.label}</button>
        ))}
      </div>
      <div className="flex items-end gap-2">
        <LanguageSelect label={mode === "transcribe" ? "Spoken language" : "I speak"} value={a} onChange={setA} />
        {mode !== "transcribe" && (<>
          <button aria-label="Swap languages" onClick={() => { setA(b); setB(a); }} className="h-12 w-12 grid place-items-center rounded-md border border-border"><ArrowLeftRight size={18} /></button>
          <LanguageSelect label={mode === "two_way" ? "They speak" : "Translate to"} value={b} onChange={setB} />
        </>)}
      </div>
      <button onClick={() => router.push(`/session?mode=${mode}&a=${a}&b=${b}`)} aria-label="Start listening"
        className="mx-auto h-[72px] w-[72px] rounded-pill bg-accent text-on-accent grid place-items-center shadow-pop"><Mic size={32} /></button>
      <p className="text-center text-sm text-muted">Tap to start. Your browser will ask for microphone access.</p>
    </div>
  );
}
