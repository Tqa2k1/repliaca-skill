// Maps tokens.css custom properties into Tailwind. Components use bg-surface, text-muted, never raw hex.
import type { Config } from "tailwindcss";
const c = (n: string) => `var(--color-${n})`;
export default {
  theme: {
    extend: {
      colors: {
        bg: c("bg"), surface: c("surface"), border: c("border"), "border-input": c("border-input"),
        text: c("text"), muted: c("text-muted"), accent: c("accent"), "on-accent": c("on-accent"),
        danger: c("danger"), success: c("success"), warning: c("warning"),
        "speaker-1": c("speaker-1"), "speaker-2": c("speaker-2"),
      },
      fontFamily: { sans: ["var(--font-sans)"] },
      borderRadius: { pill: "var(--radius-pill)", sm: "var(--radius-sm)", md: "var(--radius-md)", lg: "var(--radius-lg)" },
      boxShadow: { card: "var(--shadow-card)", pop: "var(--shadow-pop)" },
      maxWidth: { content: "720px" },
    },
  },
} satisfies Partial<Config>;
