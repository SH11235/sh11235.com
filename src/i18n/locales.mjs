export const locales = ["ja", "en", "zh-CN", "zh-TW"];
export const route = (locale, path = "/") => (locale === "ja" ? path : "/" + locale + path);
export function articleRoute(id) {
  const normalized = id.replaceAll("\\", "/");
  const [head, ...tail] = normalized.split("/");
  const prefix = locales.find((locale) => locale.toLowerCase() === head.toLowerCase());
  const locale = prefix && tail.length > 0 ? prefix : "ja";
  const slug = !prefix || tail.length === 0 ? normalized : tail.join("/");
  return { locale, slug };
}
