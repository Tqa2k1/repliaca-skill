"use client";
import { LANGUAGES } from "@/lib/languages";
export function LanguageSelect({ label, value, onChange, disabled }: { label: string; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <label className="flex flex-col gap-1 text-sm flex-1 min-w-0">
      <span className="text-muted">{label}</span>
      <select disabled={disabled} value={value} onChange={(e) => onChange(e.target.value)} className="h-12 w-full rounded-md border border-border-input bg-bg px-3 text-base">
        {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
      </select>
    </label>
  );
}
