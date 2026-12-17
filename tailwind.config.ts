import type { Config } from "tailwindcss";
import tokens from "./replica/design/tailwind.tokens";
export default { content: ["./src/**/*.{ts,tsx}"], theme: { extend: tokens.theme!.extend } } satisfies Config;
