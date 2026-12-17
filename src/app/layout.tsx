import "./globals.css";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Mic, History, Settings } from "lucide-react";

export const metadata: Metadata = { title: "VoxBridge – live translation", description: "Speak and read live translation." };
export const viewport: Viewport = { themeColor: "#0b6e6e", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const nav = [{ href: "/", label: "Translate", Icon: Mic }, { href: "/history", label: "History", Icon: History }, { href: "/settings", label: "Settings", Icon: Settings }];
  return (
    <html lang="en"><body className="min-h-screen pb-20 md:pb-0">
      <header className="h-14 border-b border-border flex items-center px-4 gap-6">
        <span className="font-bold text-accent">VoxBridge</span>
        <nav aria-label="Main" className="hidden md:flex gap-4 text-sm">{nav.map(n => <Link key={n.href} href={n.href} className="hover:text-accent">{n.label}</Link>)}</nav>
      </header>
      <main className="mx-auto max-w-content p-4">{children}</main>
      <nav aria-label="Main" className="md:hidden fixed bottom-0 inset-x-0 h-16 bg-bg border-t border-border grid grid-cols-3">
        {nav.map(({ href, label, Icon }) => <Link key={href} href={href} className="flex flex-col items-center justify-center text-xs gap-1"><Icon size={20} aria-hidden />{label}</Link>)}
      </nav>
    </body></html>
  );
}
