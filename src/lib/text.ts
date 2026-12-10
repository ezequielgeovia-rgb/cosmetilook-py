/** Resumen corto para tarjetas: la primera oración, y si es muy larga, cortada en una palabra entera. */
export function teaser(text: string | null | undefined, max = 90): string {
  const t = (text ?? "").replace(/\s+/g, " ").trim();
  if (!t) return "";
  const first = t.split(/(?<=[.!?])\s/)[0] ?? t;
  if (first.length <= max) return first;
  const cut = first.slice(0, max);
  const i = cut.lastIndexOf(" ");
  return `${(i > 40 ? cut.slice(0, i) : cut).replace(/[,;:\s-]+$/, "")}…`;
}
