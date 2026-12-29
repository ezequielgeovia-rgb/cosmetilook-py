import hero from "@/assets/hero-hair.jpg";
import detail from "@/assets/hair-detail.jpg";
import still from "@/assets/product-still.jpg";
import { useCatalog } from "@/data/catalog";
import { BODY_FONTS, DEFAULT_BODY, DEFAULT_HEADING, HEADING_FONTS } from "@/data/fonts";
import { DEFAULT_ACCENT } from "@/lib/color";
import { DEFAULT_ORIGIN } from "@/lib/structured-data";

/**
 * Textos y fotos del sitio que se pueden editar desde /admin → "Textos y fotos".
 * `default` es lo que se ve si nadie lo cambió. Lo editado se guarda en la tabla
 * `site_content` (ver drizzle/migrations/0004_site_content.sql).
 */
export type FieldType = "text" | "textarea" | "image" | "choice" | "color";
export type ChoiceOption = { value: string; label: string; group?: string | undefined };
export type ContentField = { key: string; label: string; type: FieldType; default: string; cover?: [number, number] | undefined; options?: ChoiceOption[] | undefined; companion?: string | undefined };
export type ContentGroup = { id: string; title: string; hint: string; fields: ContentField[] };

const text = (key: string, label: string, def: string): ContentField => ({ key, label, type: "text", default: def });
const long = (key: string, label: string, def: string): ContentField => ({ key, label, type: "textarea", default: def });
const choice = (key: string, label: string, def: string, options: ChoiceOption[]): ContentField => ({ key, label, type: "choice", default: def, options });
const color = (key: string, label: string, def: string): ContentField => ({ key, label, type: "color", default: def });
const image = (key: string, label: string, def: string, cover?: [number, number]): ContentField => ({ key, label, type: "image", default: def, ...(cover ? { cover } : {}) });

export const CONTENT_GROUPS: ContentGroup[] = [
  {
    id: "inicio-portada",
    title: "Inicio · Portada",
    hint: "Se ve arriba de todo en Inicio. Para cambiar la frase de envíos de la portada, editá “Texto debajo del título”. Este texto es independiente de la página Nosotros.",
    fields: [
      { ...image("home.hero.image", "Foto de portada (queda de fondo, detrás del título)", hero), companion: "home.hero.image_sm" },
      choice("home.hero.shade", "Cuánta foto se ve junto al texto (el texto siempre se lee bien)", "media", [
        { value: "suave", label: "Suave: se ve más la foto" },
        { value: "media", label: "Media (recomendada)" },
        { value: "fuerte", label: "Fuerte: se ve menos la foto" },
      ]),
      choice("home.hero.focus_x", "Foto: qué parte mostrar (horizontal)", "derecha", [
        { value: "izquierda", label: "Izquierda" }, { value: "centro", label: "Centro" }, { value: "derecha", label: "Derecha" },
      ]),
      choice("home.hero.focus_y", "Foto: qué parte mostrar (vertical)", "centro", [
        { value: "arriba", label: "Arriba" }, { value: "centro", label: "Centro" }, { value: "abajo", label: "Abajo" },
      ]),
      text("home.hero.title", "Título principal", "Cosmetilook PY, todo para el cuidado capilar"),
      choice("home.hero.accent_words", "Palabras del título que van destacadas (al final)", "1", [
        { value: "1", label: "Solo la última palabra (como ahora)" }, { value: "2", label: "Las dos últimas palabras" }, { value: "0", label: "Ninguna" },
      ]),
      color("home.hero.accent", "Color de la palabra destacada", DEFAULT_ACCENT),
      long("home.hero.lead", "Texto debajo del título", "Todo lo que necesitás para tu cabello. Pedí por WhatsApp: envíos a todo el país y, en el día, a zonas cercanas de Villa Elisa."),
      text("home.hero.cta_products", "Botón negro", "Ver productos"),
      text("home.hero.cta_whatsapp", "Botón de WhatsApp", "Consultar por WhatsApp"),
    ],
  },
  {
    id: "tipografias",
    title: "Tipografías de la web",
    hint: "Cambian en todas las páginas. Si algo no te convence, elegí otra o volvé a la original con “Restaurar”.",
    fields: [
      choice("font.heading", "Letra de los títulos", DEFAULT_HEADING, HEADING_FONTS.map((f) => ({ value: f.family, label: f.label, group: f.group }))),
      choice("font.body", "Letra de los textos", DEFAULT_BODY, BODY_FONTS.map((f) => ({ value: f.family, label: f.label, group: f.group }))),
    ],
  },
  {
    id: "inicio-secciones",
    title: "Inicio · Secciones",
    hint: "Se ven en Inicio, debajo de la portada. “Texto de Quiénes somos” cambia ese bloque de Inicio, no la página Nosotros. Cada texto se guarda por separado.",
    fields: [
      text("home.categories.title", "Título de categorías", "Categorías"),
      text("home.featured.title", "Título de destacados", "Productos destacados"),
      image("home.about.image", "Foto de “Quiénes somos”", detail),
      text("home.steps.title", "Cómo pedir · título", "Cómo pedir"),
      text("home.steps.1.title", "Cómo pedir · paso 1", "Elegí tus productos"),
      text("home.steps.1.text", "Cómo pedir · paso 1, texto", "Mirá el catálogo y anotá lo que necesitás."),
      text("home.steps.2.title", "Cómo pedir · paso 2", "Escribinos por WhatsApp"),
      text("home.steps.2.text", "Cómo pedir · paso 2, texto", "Consultá disponibilidad y precios para tu pedido."),
      text("home.steps.3.title", "Cómo pedir · paso 3", "Recibí tu pedido"),
      text("home.steps.3.text", "Cómo pedir · paso 3, texto", "Coordinamos la entrega con vos. Envíos a todo el país y, en el día, a zonas cercanas de Villa Elisa."),
      text("home.about.title", "Título de “Quiénes somos”", "Quiénes somos"),
      long("home.about.text", "Texto de “Quiénes somos”", "Cosmetilook PY es un distribuidor de productos de cuidado capilar en Paraguay. Vendemos a público final, revendedores, peluquerías, salones y distribuidores, con atención directa por WhatsApp. Hacemos envíos a todo el país y, en el día, a zonas cercanas de Villa Elisa."),
      text("home.about.link", "Enlace “Conocer más”", "Conocer más"),
      text("home.pro.title", "Título de la franja de peluquerías", "¿Tenés una peluquería o revendés?"),
      long("home.pro.text", "Texto de la franja de peluquerías", "Contanos sobre tu negocio y te respondemos por WhatsApp con los precios para revendedores y peluquerías."),
      text("home.pro.button", "Botón de la franja", "Consultar precios"),
    ],
  },
  {
    id: "encabezado-pie",
    title: "Encabezado y pie de página",
    hint: "Se repiten en todas las páginas. El logo se cambia en Configuración.",
    fields: [
      text("header.tagline", "Línea bajo el nombre (si no hay logo)", "Belleza y cuidado capilar"),
      text("footer.blurb", "Frase del pie de página", "Cuidado capilar para clientas y peluquerías"),
    ],
  },
  {
    id: "compartir",
    title: "Vista previa al compartir y en Google",
    hint: "Es lo que se ve cuando compartís el enlace por WhatsApp o redes, y lo que muestra Google. Título: hasta 60 letras. Descripción: hasta 155. WhatsApp guarda la vista previa unos días; para verla al instante, agregá ?v=2 al final del enlace al compartirlo.",
    fields: [
      image("seo.image", "Foto al compartir el enlace (se recorta al centro, en horizontal)", "", [1200, 630]),
      text("seo.site_url", "Dirección principal de tu web (cámbiala cuando tengas tu propio dominio)", DEFAULT_ORIGIN),
      text("seo.home.title", "Inicio · título", "Cosmetilook PY – Todo para el cuidado capilar"),
      long("seo.home.description", "Inicio · descripción", "Distribuidor de productos de cuidado capilar en Paraguay. Vendemos a público final y a peluquerías, con envíos a todo el país y en el día a zonas cercanas."),
      text("seo.products.title", "Productos · título", "Productos capilares | Cosmetilook PY"),
      long("seo.products.description", "Productos · descripción", "Explorá el catálogo Cosmetilook PY por categoría, línea, tipo de cabello o disponibilidad."),
      text("seo.categories.title", "Categorías · título", "Categorías de cuidado capilar | Cosmetilook PY"),
      long("seo.categories.description", "Categorías · descripción", "Explorá las categorías de productos capilares en Cosmetilook PY."),
      text("seo.combos.title", "Combos · título", "Combos de productos capilares | Cosmetilook PY"),
      long("seo.combos.description", "Combos · descripción", "Combos Cosmetilook PY: rutinas completas de cuidado capilar a precio especial."),
      text("seo.catalog.title", "Catálogo · título", "Catálogo | Cosmetilook PY"),
      long("seo.catalog.description", "Catálogo · descripción", "Conocé el catálogo de cuidado capilar de Cosmetilook PY."),
      text("seo.about.title", "Nosotros · título", "Nosotros | Cosmetilook PY"),
      long("seo.about.description", "Nosotros · descripción", "Conocé Cosmetilook PY, distribuidor de productos de cuidado capilar en Paraguay, con envíos a todo el país."),
      text("seo.dist.title", "Distribuidores · título", "Distribuidores | Cosmetilook PY"),
      long("seo.dist.description", "Distribuidores · descripción", "Precios para peluquerías, revendedores y distribuidores de productos capilares en Paraguay."),
      text("seo.contact.title", "Contacto · título", "Contacto | Cosmetilook PY"),
      long("seo.contact.description", "Contacto · descripción", "Contactá a Cosmetilook PY en Paraguay para consultas sobre cuidado capilar."),
    ],
  },
  {
    id: "nosotros",
    title: "Página Nosotros",
    hint: "Estos cambios se ven al abrir Nosotros desde el menú. No cambian la portada ni el bloque Quiénes somos de Inicio; esos textos se editan en Inicio · Portada e Inicio · Secciones.",
    fields: [
      text("about.title", "Título de la página", "Sobre Cosmetilook"),
      text("about.description", "Subtítulo", "Distribuidor de productos de cuidado capilar en Paraguay"),
      image("about.image", "Foto", detail),
      text("about.heading", "Título del bloque", "Quiénes somos"),
      long("about.text1", "Primer párrafo", "Cosmetilook PY es un distribuidor de productos de cuidado capilar en Paraguay. Vendemos a público final, revendedores, peluquerías, salones y distribuidores, con atención directa por WhatsApp."),
      long("about.text2", "Segundo párrafo", "Hacemos envíos a todo el país y, en el día, a zonas cercanas de Villa Elisa."),
      text("about.link", "Enlace", "Ver productos"),
    ],
  },
  {
    id: "productos",
    title: "Productos, categorías y combos",
    hint: "Títulos de esas tres páginas.",
    fields: [
      text("products.title", "Productos · título", "Productos"),
      long("products.description", "Productos · subtítulo", "Productos de cuidado y belleza capilar y líneas complementarias."),
      text("categories.title", "Categorías · título", "Categorías"),
      text("categories.description", "Categorías · subtítulo", "Elegí por tipo de producto"),
      text("combos.title", "Combos · título", "Combos"),
      text("combos.description", "Combos · subtítulo", "Productos que se complementan, a un precio especial"),
      text("combos.empty_title", "Combos · título cuando no hay combos", "Todavía no hay combos"),
      text("combos.empty_text", "Combos · texto cuando no hay combos", "Mientras tanto, mirá todos los productos."),
    ],
  },
  {
    id: "catalogo",
    title: "Página Catálogo",
    hint: "El PDF del catálogo se sube en Configuración.",
    fields: [
      text("catalog.title", "Título de la página", "Catálogo"),
      text("catalog.description", "Subtítulo", "Los productos con su ficha, activos y modo de empleo"),
      image("catalog.image", "Foto", still),
      text("catalog.tag", "Etiqueta sobre la foto", "Catálogo 2026"),
      text("catalog.heading", "Título del bloque", "Catálogo online"),
      long("catalog.text", "Texto del bloque", "Recorré todos los productos con sus fichas, activos y modo de empleo."),
      text("catalog.cta", "Botón", "Ver productos"),
      text("catalog.help_title", "Franja inferior · título", "¿Tenés dudas sobre un producto?"),
      text("catalog.help_text", "Franja inferior · texto", "Escribinos por WhatsApp y te ayudamos a elegir."),
    ],
  },
  {
    id: "distribuidores",
    title: "Página Distribuidores",
    hint: "",
    fields: [
      text("dist.title", "Título de la página", "Precios para peluquerías y revendedores"),
      text("dist.description", "Subtítulo", "Contanos sobre tu negocio y te respondemos por WhatsApp"),
      text("dist.heading", "Título del bloque", "Consultá por tu negocio"),
      long("dist.text", "Texto del bloque", "Si tenés una peluquería o revendés productos de cuidado capilar, dejanos tus datos."),
      long("dist.note", "Aviso bajo el texto", "Completá tus datos y prepararemos tu consulta para enviarla por WhatsApp."),
    ],
  },
  {
    id: "pedido",
    title: "Pedido por WhatsApp",
    hint: "Texto del mensaje que se arma cuando una clienta envía su pedido. Entre las dos frases va la lista de productos y el total.",
    fields: [
      text("order.intro", "Primera frase del mensaje", "Hola Cosmetilook PY, quiero hacer este pedido:"),
      text("order.outro", "Última frase del mensaje", "¿Me confirman disponibilidad y la entrega?"),
    ],
  },
  {
    id: "contacto",
    title: "Página Contacto",
    hint: "Los datos de contacto se editan en Configuración.",
    fields: [
      text("contact.title", "Título de la página", "Contacto"),
      text("contact.description", "Subtítulo", "Escribinos por WhatsApp o dejá tu consulta acá"),
      text("contact.heading", "Título del bloque", "Dónde encontrarnos"),
    ],
  },
];

/** Claves que se guardan junto a otra y no se muestran en el panel: la versión liviana de la foto de portada (celulares). */
export const COMPANION_DEFAULTS: Record<string, string> = { "home.hero.image_sm": "" };

export const CONTENT_DEFAULTS: Record<string, string> = {
  ...Object.fromEntries(CONTENT_GROUPS.flatMap((g) => g.fields.map((f) => [f.key, f.default]))),
  ...COMPANION_DEFAULTS,
};

/** Devuelve el texto/foto editado desde el panel, o el original si no se tocó. */
export function useT() {
  const { content } = useCatalog();
  return (key: string): string => content[key] || CONTENT_DEFAULTS[key] || "";
}
