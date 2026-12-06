/**
 * Tipografías que se pueden elegir desde /admin → Textos y fotos → "Tipografías".
 * Se cargan desde Google Fonts solo las dos elegidas (titulares y texto).
 */
export type FontOption = { family: string; label: string; stack: string; gf: string };

export const HEADING_FONTS: FontOption[] = [
  { family: "Bodoni Moda", label: "Bodoni Moda · elegante, de revista de moda (actual)", gf: "Bodoni+Moda:opsz,wght@6..96,400;6..96,500", stack: '"Bodoni Moda", "Bodoni 72", Didot, Georgia, serif' },
  { family: "Playfair Display", label: "Playfair Display · clásica y de mucho contraste", gf: "Playfair+Display:wght@400;500", stack: '"Playfair Display", Georgia, serif' },
  { family: "Cormorant Garamond", label: "Cormorant Garamond · fina y delicada", gf: "Cormorant+Garamond:wght@400;500;600", stack: '"Cormorant Garamond", Georgia, serif' },
  { family: "DM Serif Display", label: "DM Serif Display · gruesa y con presencia", gf: "DM+Serif+Display", stack: '"DM Serif Display", Georgia, serif' },
  { family: "Marcellus", label: "Marcellus · romana, de lujo sereno", gf: "Marcellus", stack: '"Marcellus", Georgia, serif' },
  { family: "Italiana", label: "Italiana · muy fina, de alta costura", gf: "Italiana", stack: '"Italiana", Georgia, serif' },
  { family: "Lora", label: "Lora · cálida y fácil de leer", gf: "Lora:wght@400;500", stack: '"Lora", Georgia, serif' },
  { family: "Montserrat", label: "Montserrat · moderna, sin serifa", gf: "Montserrat:wght@400;500;600", stack: '"Montserrat", system-ui, sans-serif' },
  { family: "Poppins", label: "Poppins · redonda y amable, sin serifa", gf: "Poppins:wght@400;500;600", stack: '"Poppins", system-ui, sans-serif' },
  { family: "Josefin Sans", label: "Josefin Sans · geométrica y ligera", gf: "Josefin+Sans:wght@300;400;500", stack: '"Josefin Sans", system-ui, sans-serif' },
];

export const BODY_FONTS: FontOption[] = [
  { family: "DM Sans", label: "DM Sans · limpia y moderna (actual)", gf: "DM+Sans:wght@400;500;600", stack: '"DM Sans", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Inter", label: "Inter · neutra, muy legible", gf: "Inter:wght@400;500;600", stack: '"Inter", system-ui, sans-serif' },
  { family: "Manrope", label: "Manrope · suave y contemporánea", gf: "Manrope:wght@400;500;600", stack: '"Manrope", system-ui, sans-serif' },
  { family: "Nunito Sans", label: "Nunito Sans · amable y redondeada", gf: "Nunito+Sans:wght@400;500;600", stack: '"Nunito Sans", system-ui, sans-serif' },
  { family: "Figtree", label: "Figtree · clara y amigable", gf: "Figtree:wght@400;500;600", stack: '"Figtree", system-ui, sans-serif' },
  { family: "Work Sans", label: "Work Sans · sobria y profesional", gf: "Work+Sans:wght@400;500;600", stack: '"Work Sans", system-ui, sans-serif' },
  { family: "Poppins", label: "Poppins · geométrica y redonda", gf: "Poppins:wght@400;500;600", stack: '"Poppins", system-ui, sans-serif' },
];

export const DEFAULT_HEADING = "Bodoni Moda";
export const DEFAULT_BODY = "DM Sans";

const find = (list: FontOption[], family: string | undefined, fallback: string): FontOption =>
  list.find((f) => f.family === family) ?? list.find((f) => f.family === fallback)!;

/** Fuentes elegidas en el panel; si el valor no existe en la lista, vuelve a la original (nunca rompe la página). */
export function resolveFonts(content: Record<string, string> | undefined) {
  return {
    heading: find(HEADING_FONTS, content?.["font.heading"], DEFAULT_HEADING),
    body: find(BODY_FONTS, content?.["font.body"], DEFAULT_BODY),
  };
}

export function googleFontsHref(fonts: FontOption[]): string {
  const unique = [...new Set(fonts.map((f) => f.gf))];
  return `https://fonts.googleapis.com/css2?${unique.map((g) => `family=${g}`).join("&")}&display=swap`;
}

/** CSS que fija las dos variables de tipografía del sitio. `:root:root` gana a la regla por defecto sin importar el orden. */
export function fontVariablesCss(fonts: { heading: FontOption; body: FontOption }): string {
  return `:root:root{--font-display:${fonts.heading.stack};--font-body:${fonts.body.stack}}`;
}
