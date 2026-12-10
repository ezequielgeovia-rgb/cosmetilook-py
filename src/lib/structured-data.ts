/** Datos estructurados (JSON-LD) para buscadores: quién es la tienda, y cada producto con su precio. */
export const DEFAULT_ORIGIN = "https://cosmetilookpy.lovable.app";

/** Dirección principal de la web (editable en /admin). Solo se acepta una dirección https válida. */
export function siteOrigin(content?: Record<string, string>): string {
  const v = (content?.["seo.site_url"] ?? "").trim().replace(/\/+$/, "");
  return /^https:\/\/[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:\d+)?$/i.test(v) ? v : DEFAULT_ORIGIN;
}

/** Etiqueta <script type="application/ld+json">. El "<" se escapa para que nada pueda cerrar la etiqueta. */
export function jsonLdScript(data: unknown) {
  return { type: "application/ld+json", children: JSON.stringify(data).replace(/</g, "\\u003c") };
}

type SettingsLike = {
  trade_name?: string | null; whatsapp_number?: string | null; instagram_user?: string | null; email?: string | null;
  logo_url?: string | null; city?: string | null; department?: string | null;
} | null | undefined;

const clean = (v: string | null | undefined) => (v ?? "").trim();
const compact = <T extends Record<string, unknown>>(o: T): Partial<T> =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== "" && !(Array.isArray(v) && v.length === 0))) as Partial<T>;

export function organizationJsonLd(s: SettingsLike, origin: string) {
  const digits = clean(s?.whatsapp_number).replace(/\D/g, "");
  const insta = clean(s?.instagram_user).replace(/^@/, "");
  const place = [clean(s?.city), clean(s?.department)].filter(Boolean).join(", ");
  return compact({
    "@type": "Organization",
    name: clean(s?.trade_name) || "Cosmetilook PY",
    url: origin,
    logo: clean(s?.logo_url),
    email: clean(s?.email),
    sameAs: insta ? [`https://instagram.com/${insta}`] : [],
    contactPoint: digits.length >= 8
      ? [{ "@type": "ContactPoint", contactType: "customer service", telephone: `+${digits}`, areaServed: "PY", availableLanguage: ["es"] }]
      : [],
    address: { "@type": "PostalAddress", addressCountry: "PY", ...(place ? { addressLocality: place } : {}) },
  });
}

export const websiteJsonLd = (name: string, origin: string) => ({ "@type": "WebSite", name, url: origin, inLanguage: "es-PY" });

export type ProductLd = {
  name: string; slug: string; brand: string; category: string; description: string | null; presentation: string;
  image: string | null; gallery: string[]; price: number | null; status: "available" | "coming_soon" | "out_of_stock";
};

export function productJsonLd(p: ProductLd, s: SettingsLike, origin: string) {
  const url = `${origin}/productos/${p.slug}`;
  const images = [p.image, ...p.gallery].filter((x): x is string => !!x);
  // Solo se declara oferta cuando se puede comprar (o se sabe que no hay stock); "próximamente" no promete nada.
  const offers = p.price != null && p.status !== "coming_soon"
    ? {
        "@type": "Offer", url, priceCurrency: "PYG", price: Math.round(p.price),
        availability: p.status === "available" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        seller: { "@type": "Organization", name: clean(s?.trade_name) || "Cosmetilook PY" },
      }
    : undefined;
  return compact({
    "@type": "Product",
    name: [p.name, p.presentation].filter(Boolean).join(" "),
    description: clean(p.description),
    image: images,
    brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
    category: p.category,
    url,
    offers,
  });
}

export function breadcrumbJsonLd(items: { name: string; path: string }[], origin: string) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${origin}${it.path}` })),
  };
}

/** Une varios bloques en un solo documento JSON-LD. */
export const graph = (...nodes: unknown[]) => ({ "@context": "https://schema.org", "@graph": nodes });
