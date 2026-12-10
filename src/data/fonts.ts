/**
 * Tipografías que se pueden elegir desde /admin → Textos y fotos → "Tipografías".
 * Se cargan desde Google Fonts solo las dos elegidas (titulares y texto).
 * Cada pedido de pesos fue verificado contra los pesos reales de cada fuente.
 */
export type FontOption = { family: string; label: string; group: string; stack: string; gf: string };

export const HEADING_FONTS: FontOption[] = [
  { family: "Bodoni Moda", label: "Bodoni Moda · elegante, de revista de moda (actual)", group: "Elegantes", gf: "Bodoni+Moda:opsz,wght@6..96,400;6..96,500", stack: '"Bodoni Moda", "Bodoni 72", Didot, Georgia, "Times New Roman", serif' },
  { family: "Playfair Display", label: "Playfair Display · clásica, de mucho contraste", group: "Elegantes", gf: "Playfair+Display:wght@400;500", stack: '"Playfair Display", Georgia, "Times New Roman", serif' },
  { family: "Cormorant Garamond", label: "Cormorant Garamond · fina y delicada", group: "Elegantes", gf: "Cormorant+Garamond:wght@400;500;600", stack: '"Cormorant Garamond", Georgia, "Times New Roman", serif' },
  { family: "Prata", label: "Prata · sofisticada, de joyería", group: "Elegantes", gf: "Prata", stack: '"Prata", Georgia, "Times New Roman", serif' },
  { family: "Gloock", label: "Gloock · gruesa, de alto contraste", group: "Elegantes", gf: "Gloock", stack: '"Gloock", Georgia, "Times New Roman", serif' },
  { family: "Bellefair", label: "Bellefair · delicada, de salón de belleza", group: "Elegantes", gf: "Bellefair", stack: '"Bellefair", Georgia, "Times New Roman", serif' },
  { family: "Cinzel", label: "Cinzel · mayúsculas romanas, de lujo", group: "Elegantes", gf: "Cinzel:wght@400;500", stack: '"Cinzel", Georgia, "Times New Roman", serif' },
  { family: "Italiana", label: "Italiana · muy fina, de alta costura", group: "Elegantes", gf: "Italiana", stack: '"Italiana", Georgia, "Times New Roman", serif' },
  { family: "Marcellus", label: "Marcellus · romana, de lujo sereno", group: "Elegantes", gf: "Marcellus", stack: '"Marcellus", Georgia, "Times New Roman", serif' },
  { family: "DM Serif Display", label: "DM Serif Display · gruesa y con presencia", group: "Elegantes", gf: "DM+Serif+Display", stack: '"DM Serif Display", Georgia, "Times New Roman", serif' },
  { family: "Libre Caslon Text", label: "Libre Caslon Text · tradicional, de libro antiguo", group: "Clásicas", gf: "Libre+Caslon+Text:wght@400;700", stack: '"Libre Caslon Text", Georgia, "Times New Roman", serif' },
  { family: "Libre Baskerville", label: "Libre Baskerville · clásica y legible", group: "Clásicas", gf: "Libre+Baskerville:wght@400;700", stack: '"Libre Baskerville", Georgia, "Times New Roman", serif' },
  { family: "EB Garamond", label: "EB Garamond · humanista, de editorial", group: "Clásicas", gf: "EB+Garamond:wght@400;500", stack: '"EB Garamond", Georgia, "Times New Roman", serif' },
  { family: "Spectral", label: "Spectral · suave, pensada para leer", group: "Clásicas", gf: "Spectral:wght@400;500", stack: '"Spectral", Georgia, "Times New Roman", serif' },
  { family: "Lora", label: "Lora · cálida y fácil de leer", group: "Clásicas", gf: "Lora:wght@400;500", stack: '"Lora", Georgia, "Times New Roman", serif' },
  { family: "Rufina", label: "Rufina · con carácter, de revista", group: "Clásicas", gf: "Rufina:wght@400;700", stack: '"Rufina", Georgia, "Times New Roman", serif' },
  { family: "Young Serif", label: "Young Serif · gruesa, cálida y moderna", group: "Con carácter", gf: "Young+Serif", stack: '"Young Serif", Georgia, "Times New Roman", serif' },
  { family: "Abril Fatface", label: "Abril Fatface · muy gruesa, dramática", group: "Con carácter", gf: "Abril+Fatface", stack: '"Abril Fatface", Georgia, "Times New Roman", serif' },
  { family: "Tenor Sans", label: "Tenor Sans · fina y elegante, sin serifa", group: "Modernas (sin serifa)", gf: "Tenor+Sans", stack: '"Tenor Sans", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Montserrat", label: "Montserrat · moderna y versátil", group: "Modernas (sin serifa)", gf: "Montserrat:wght@400;500;600", stack: '"Montserrat", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Raleway", label: "Raleway · fina y elegante", group: "Modernas (sin serifa)", gf: "Raleway:wght@400;500;600", stack: '"Raleway", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Outfit", label: "Outfit · geométrica y limpia", group: "Modernas (sin serifa)", gf: "Outfit:wght@400;500;600", stack: '"Outfit", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Jost", label: "Jost · estilo Futura, de moda", group: "Modernas (sin serifa)", gf: "Jost:wght@400;500;600", stack: '"Jost", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Urbanist", label: "Urbanist · redondeada y moderna", group: "Modernas (sin serifa)", gf: "Urbanist:wght@400;500;600", stack: '"Urbanist", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Josefin Sans", label: "Josefin Sans · geométrica y ligera", group: "Modernas (sin serifa)", gf: "Josefin+Sans:wght@300;400;500", stack: '"Josefin Sans", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Poppins", label: "Poppins · redonda y amable", group: "Modernas (sin serifa)", gf: "Poppins:wght@400;500;600", stack: '"Poppins", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Quicksand", label: "Quicksand · suave y juvenil", group: "Modernas (sin serifa)", gf: "Quicksand:wght@400;500;600", stack: '"Quicksand", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Dancing Script", label: "Dancing Script · caligráfica, a mano", group: "Caligráficas (mejor para títulos cortos)", gf: "Dancing+Script:wght@400;500;600", stack: '"Dancing Script", cursive' },
  { family: "Great Vibes", label: "Great Vibes · caligráfica fina, de invitación", group: "Caligráficas (mejor para títulos cortos)", gf: "Great+Vibes", stack: '"Great Vibes", cursive' },
];

export const BODY_FONTS: FontOption[] = [
  { family: "DM Sans", label: "DM Sans · limpia y moderna (actual)", group: "Sin serifa", gf: "DM+Sans:wght@400;500;600", stack: '"DM Sans", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Inter", label: "Inter · neutra, muy legible", group: "Sin serifa", gf: "Inter:wght@400;500;600", stack: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Manrope", label: "Manrope · suave y contemporánea", group: "Sin serifa", gf: "Manrope:wght@400;500;600", stack: '"Manrope", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Nunito Sans", label: "Nunito Sans · amable y redondeada", group: "Sin serifa", gf: "Nunito+Sans:wght@400;500;600", stack: '"Nunito Sans", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Figtree", label: "Figtree · clara y amigable", group: "Sin serifa", gf: "Figtree:wght@400;500;600", stack: '"Figtree", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Work Sans", label: "Work Sans · sobria y profesional", group: "Sin serifa", gf: "Work+Sans:wght@400;500;600", stack: '"Work Sans", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Source Sans 3", label: "Source Sans 3 · neutra, de lectura cómoda", group: "Sin serifa", gf: "Source+Sans+3:wght@400;500;600", stack: '"Source Sans 3", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Open Sans", label: "Open Sans · clásica y universal", group: "Sin serifa", gf: "Open+Sans:wght@400;500;600", stack: '"Open Sans", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Mulish", label: "Mulish · limpia y cálida", group: "Sin serifa", gf: "Mulish:wght@400;500;600", stack: '"Mulish", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Plus Jakarta Sans", label: "Plus Jakarta Sans · moderna, de marca", group: "Sin serifa", gf: "Plus+Jakarta+Sans:wght@400;500;600", stack: '"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Karla", label: "Karla · simple, con personalidad", group: "Sin serifa", gf: "Karla:wght@400;500;600", stack: '"Karla", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Libre Franklin", label: "Libre Franklin · editorial, de periódico moderno", group: "Sin serifa", gf: "Libre+Franklin:wght@400;500;600", stack: '"Libre Franklin", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Poppins", label: "Poppins · geométrica y redonda", group: "Sin serifa", gf: "Poppins:wght@400;500;600", stack: '"Poppins", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Raleway", label: "Raleway · fina y elegante", group: "Sin serifa", gf: "Raleway:wght@400;500;600", stack: '"Raleway", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Outfit", label: "Outfit · geométrica y limpia", group: "Sin serifa", gf: "Outfit:wght@400;500;600", stack: '"Outfit", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { family: "Lora", label: "Lora · con serifa, cálida", group: "Con serifa (lectura clásica)", gf: "Lora:wght@400;500;600", stack: '"Lora", Georgia, "Times New Roman", serif' },
  { family: "Source Serif 4", label: "Source Serif 4 · con serifa, muy legible", group: "Con serifa (lectura clásica)", gf: "Source+Serif+4:wght@400;500;600", stack: '"Source Serif 4", Georgia, "Times New Roman", serif' },
  { family: "Spectral", label: "Spectral · con serifa, elegante para leer", group: "Con serifa (lectura clásica)", gf: "Spectral:wght@400;500;600", stack: '"Spectral", Georgia, "Times New Roman", serif' },
];

/** Tipografías que se sirven desde este mismo sitio (más rápido: no hay que pedirle nada a Google). */
export const SELF_HOSTED: Record<string, string[]> = {
  "Bodoni Moda": ["/fonts/bodoni-moda-latin-opsz.woff2"],
  "DM Sans": ["/fonts/dm-sans-latin-400.woff2", "/fonts/dm-sans-latin-500.woff2"],
};

export type HeadLink = { rel: string; href: string; as?: string; type?: string; crossOrigin?: "anonymous" };

/**
 * Enlaces del <head> para las dos tipografías elegidas: las propias se precargan; solo las demás se piden a Google.
 */
export function fontLinks(fonts: { heading: FontOption; body: FontOption }): HeadLink[] {
  const chosen = [fonts.heading, fonts.body];
  const remote = chosen.filter((f) => !(f.family in SELF_HOSTED));
  const local = [...new Set(chosen.flatMap((f) => SELF_HOSTED[f.family] ?? []))];
  return [
    ...local.map((href): HeadLink => ({ rel: "preload", as: "font", type: "font/woff2", href, crossOrigin: "anonymous" })),
    ...(remote.length
      ? [
          { rel: "preconnect", href: "https://fonts.googleapis.com" } as HeadLink,
          { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" } as HeadLink,
          { rel: "stylesheet", href: googleFontsHref(remote) } as HeadLink,
        ]
      : []),
  ];
}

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
