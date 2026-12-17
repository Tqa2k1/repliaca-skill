export const LANGUAGES: { code: string; name: string }[] = [
  { code: "vi", name: "Tiếng Việt" }, { code: "en", name: "English" }, { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" }, { code: "zh", name: "中文" }, { code: "fr", name: "Français" },
  { code: "de", name: "Deutsch" }, { code: "es", name: "Español" }, { code: "th", name: "ไทย" },
  { code: "id", name: "Bahasa Indonesia" },
];
export const langName = (c: string) => LANGUAGES.find((l) => l.code === c)?.name ?? c;
