/**
 * Color de la palabra destacada del título de portada (editable en /admin).
 * Para que el título nunca quede ilegible, un color con poco contraste se reemplaza por el original.
 */
export const DEFAULT_ACCENT = "#f6a9cd";
/** Peor fondo posible detrás del texto: el color ciruela al 88 % sobre una foto blanca. */
export const WORST_CASE_BG = "#452d3c";
export const MIN_ACCENT_CONTRAST = 4.5;

export const ACCENT_PRESETS: { name: string; hex: string }[] = [
  { name: "Rosa", hex: DEFAULT_ACCENT },
  { name: "Blanco", hex: "#fffcfb" },
  { name: "Dorado", hex: "#e8c777" },
  { name: "Lila", hex: "#cbb2f5" },
  { name: "Coral", hex: "#ffa38f" },
  { name: "Menta", hex: "#a9e5cd" },
  { name: "Celeste", hex: "#a6d3ff" },
  { name: "Magenta", hex: "#ff6fb5" },
];

export const isHex = (v: string | undefined): v is string => !!v && /^#[0-9a-f]{6}$/i.test(v);

const channel = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
export const contrastOnHero = (hex: string) => contrastRatio(hex, WORST_CASE_BG);

/** Devuelve el color si es válido y se lee bien sobre el fondo de la portada; si no, el original. */
export function safeAccent(value: string | undefined): string {
  return isHex(value) && contrastOnHero(value) >= MIN_ACCENT_CONTRAST ? value.toLowerCase() : DEFAULT_ACCENT;
}
