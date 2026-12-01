export const SITE_URL = "https://iyoseipy.lovable.app";

export function seo(title: string, description: string, path?: string) {
  const full = `${title} | IYOSEI PY`;
  const meta: Record<string, string>[] = [
    { title: full }, { name: "description", content: description },
    { property: "og:title", content: full }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ];
  if (path) meta.push({ property: "og:url", content: `${SITE_URL}${path}` });
  return { meta, links: path ? [{ rel: "canonical", href: `${SITE_URL}${path}` }] : [] };
}
