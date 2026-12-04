import hero from "@/assets/hero-hair.jpg";
import detail from "@/assets/hair-detail.jpg";
import still from "@/assets/product-still.jpg";
import { useCatalog } from "@/data/catalog";

/**
 * Textos y fotos del sitio que se pueden editar desde /admin → "Textos y fotos".
 * `default` es lo que se ve si nadie lo cambió. Lo editado se guarda en la tabla
 * `site_content` (ver drizzle/migrations/0004_site_content.sql).
 */
export type FieldType = "text" | "textarea" | "image";
export type ContentField = { key: string; label: string; type: FieldType; default: string };
export type ContentGroup = { id: string; title: string; hint: string; fields: ContentField[] };

const text = (key: string, label: string, def: string): ContentField => ({ key, label, type: "text", default: def });
const long = (key: string, label: string, def: string): ContentField => ({ key, label, type: "textarea", default: def });
const image = (key: string, label: string, def: string): ContentField => ({ key, label, type: "image", default: def });

export const CONTENT_GROUPS: ContentGroup[] = [
  {
    id: "inicio-portada",
    title: "Inicio · Portada",
    hint: "Lo primero que se ve al entrar a la web.",
    fields: [
      image("home.hero.image", "Foto de portada", hero),
      text("home.hero.eyebrow", "Línea pequeña sobre el título", "Distribuidor oficial de IYOSEI en Paraguay"),
      text("home.hero.title", "Título principal", "Cuidado capilar profesional, directo del distribuidor"),
      long("home.hero.lead", "Texto debajo del título", "Shampoos, tratamientos y styling de IYOSEI para clientas y peluquerías. Pedí por WhatsApp y recibí en el día desde Villa Elisa a zonas cercanas."),
      text("home.hero.cta_products", "Botón negro", "Ver productos"),
      text("home.hero.cta_whatsapp", "Botón de WhatsApp", "Consultar por WhatsApp"),
    ],
  },
  {
    id: "inicio-secciones",
    title: "Inicio · Secciones",
    hint: "Títulos y bloques que siguen a la portada.",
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
      text("home.steps.3.text", "Cómo pedir · paso 3, texto", "Coordinamos la entrega con vos. En zonas cercanas a Villa Elisa, es en el día."),
      text("home.about.title", "Título de “Quiénes somos”", "Quiénes somos"),
      long("home.about.text", "Texto de “Quiénes somos”", "Cosmetilook PY es nuestra marca de distribución de cuidado capilar en Paraguay. Vendemos productos IYOSEI, de los que somos distribuidores oficiales, a clientas, revendedores y peluquerías, con atención directa por WhatsApp."),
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
      text("header.tagline", "Línea bajo el nombre (si no hay logo)", "Productos IYOSEI"),
      text("footer.blurb", "Frase del pie de página", "Cuidado capilar para clientas y peluquerías"),
    ],
  },
  {
    id: "nosotros",
    title: "Página Nosotros",
    hint: "",
    fields: [
      text("about.title", "Título de la página", "Sobre Cosmetilook"),
      text("about.description", "Subtítulo", "Distribuidor oficial de IYOSEI en Paraguay"),
      image("about.image", "Foto", detail),
      text("about.heading", "Título del bloque", "Quiénes somos"),
      long("about.text1", "Primer párrafo", "Cosmetilook PY es nuestra marca de distribución de cuidado capilar en Paraguay. Vendemos productos IYOSEI, de los que somos distribuidores oficiales, a clientas, revendedores y peluquerías, con atención directa por WhatsApp."),
      long("about.text2", "Segundo párrafo", "Trabajamos desde un depósito en Villa Elisa y hacemos envíos en el día a zonas cercanas."),
      text("about.link", "Enlace", "Ver productos"),
    ],
  },
  {
    id: "productos",
    title: "Productos, categorías y combos",
    hint: "Títulos de esas tres páginas.",
    fields: [
      text("products.title", "Productos · título", "Productos"),
      long("products.description", "Productos · subtítulo", "Productos IYOSEI Hair Care y líneas complementarias, según el Vademécum 2026."),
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
      text("catalog.description", "Subtítulo", "Los productos IYOSEI con su ficha, activos y modo de empleo"),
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

export const CONTENT_DEFAULTS: Record<string, string> = Object.fromEntries(
  CONTENT_GROUPS.flatMap((g) => g.fields.map((f) => [f.key, f.default])),
);

/** Devuelve el texto/foto editado desde el panel, o el original si no se tocó. */
export function useT() {
  const { content } = useCatalog();
  return (key: string): string => content[key] || CONTENT_DEFAULTS[key] || "";
}
