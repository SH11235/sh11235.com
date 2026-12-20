export const locales = ["ja", "en", "zh-CN", "zh-TW"];
export const isLocale = (value) => locales.includes(value);
export const route = (locale, path = "/") => (locale === "ja" ? path : "/" + locale + path);
export function browserLocale(languages) {
  for (const value of languages) {
    const [language, ...parts] = value.toLowerCase().split("-");
    if (language === "ja" || language === "en") return language;
    if (language === "zh") {
      if (parts.includes("hant")) return "zh-TW";
      if (parts.includes("hans")) return "zh-CN";
      return parts.some((part) => ["tw", "hk", "mo"].includes(part)) ? "zh-TW" : "zh-CN";
    }
  }
  return "ja";
}
export function homeRedirect(path, saved, languages) {
  if (path !== "/") return;
  const locale = isLocale(saved) ? saved : browserLocale(languages);
  if (locale !== "ja") return route(locale);
}
export function articleRoute(id) {
  const normalized = id.replaceAll("\\", "/");
  const [head, ...tail] = normalized.split("/");
  const prefix = locales.find((locale) => locale.toLowerCase() === head.toLowerCase());
  const locale = prefix && tail.length > 0 ? prefix : "ja";
  const slug = !prefix || tail.length === 0 ? normalized : tail.join("/");
  return { locale, slug };
}
