import { CONTENT_DEFAULTS } from "@/data/site-content";

export function originOf(url: string | null | undefined): string | undefined {
  try {
    const u = new URL(url ?? "");
    return u.protocol === "https:" || u.protocol === "http:" ? u.origin : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Conexión anticipada al servidor de la foto de portada, cuando está en otro dominio (mejora el LCP).
 * La descarga prioritaria de la imagen ya la hace React por el atributo fetchPriority="high" de la foto.
 */
export function heroLinks(content: Record<string, string> | undefined): Record<string, string>[] {
  const hero = content?.["home.hero.image"] || CONTENT_DEFAULTS["home.hero.image"] || "";
  const origin = originOf(hero);
  return origin ? [{ rel: "preconnect", href: origin }] : [];
}
