// Fake data layer (localStorage). Same signatures the Supabase layer will implement later.
export type Mode = "one_way" | "two_way" | "transcribe";
export type Segment = { seq: number; speaker: string; startMs: number; langSrc: string; textSrc: string; langTgt?: string; textTgt?: string };
export type Session = { id: string; title: string; mode: Mode; langA: string; langB: string; startedAt: string; seconds: number; segments: Segment[] };
const KEY = "vb.sessions";
const read = (): Session[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; } };
const write = (s: Session[]) => localStorage.setItem(KEY, JSON.stringify(s));
export const listSessions = async () => read().sort((a, b) => b.startedAt.localeCompare(a.startedAt));
export const getSession = async (id: string) => read().find((s) => s.id === id) ?? null;
export const saveSession = async (s: Session) => { const all = read().filter((x) => x.id !== s.id); write([s, ...all]); };
export const deleteSession = async (id: string) => write(read().filter((s) => s.id !== id));
export const newId = () => crypto.randomUUID();
