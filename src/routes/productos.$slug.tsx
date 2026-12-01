import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { ConsultButton, Price, ProductGrid, ProductPhoto, SectionHeading, StatusBadge } from "@/components/site/shared";
import { buildCatalog, catalogQuery, useCatalog } from "@/data/catalog";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/productos/$slug")({
  loader: async ({ params, context }) => { const raw = await context.queryClient.ensureQueryData(catalogQuery); const product = buildCatalog(raw).products.find(p => p.slug === params.slug); if (!product) throw notFound(); return { slug: product.slug, name: product.name, presentation: product.presentation, description: product.description }; },
  head: ({ loaderData }) => seo(loaderData ? `${loaderData.name} ${loaderData.presentation}` : "Producto no encontrado", loaderData?.description?.slice(0, 155) || "Producto de IYOSEI PY.", loaderData ? `/productos/${loaderData.slug}` : undefined),
  component: ProductPage,
  notFoundComponent: () => <div className="container missing-page"><h1>Producto no encontrado</h1><Button asChild><Link to="/productos">Volver a productos</Link></Button></div>,
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section><h2>{title}</h2>{children}</section>;
}
function List({ items }: { items: string[] }) { return <ul>{items.map(b => <li key={b}>{b}</li>)}</ul>; }

function ProductPage() {
  const { slug } = Route.useParams();
  const { products } = useCatalog();
  const product = products.find(p => p.slug === slug)!;
  const photos = [product.image, ...product.gallery].filter(Boolean) as string[];
  const [active, setActive] = useState(0);
  const current = photos[active] ?? null;
  const related = [...products.filter(p => p.line === product.line && p.slug !== product.slug), ...products.filter(p => p.category === product.category && p.line !== product.line)].slice(0, 4);
  return <main><div className="container product-detail"><div className="product-gallery"><div className="main-product-image"><ProductPhoto product={{ ...product, image: current }} eager/></div>{photos.length > 1 && <div className="gallery-thumbs">{photos.map((u, i) => <button key={u} type="button" className={i === active ? "selected" : ""} onClick={() => setActive(i)} aria-label={`Ver foto ${i + 1}`}><img src={u} alt="" loading="lazy"/></button>)}</div>}</div><div className="product-detail-content"><Button asChild variant="link" className="back-link"><Link to="/productos"><ArrowLeft size={15}/> Volver a productos</Link></Button><span className="eyebrow">{product.brand} · {product.line} / {product.category}</span><h1>{product.name}</h1><StatusBadge status={product.status}/>{product.isOffer && <span className="offer-badge offer-inline">OFERTA</span>}<Price product={product} large/><ConsultButton className="detail-cta" product={product}/>{product.description && <p className="detail-description">{product.description}</p>}<div className="detail-meta"><div><span>PRESENTACIÓN</span><p>{product.presentation || "Pendiente"}</p></div><div><span>TIPO DE CABELLO / NECESIDAD</span><p>{product.hairType.length ? product.hairType.join(", ") : "—"}</p></div></div><ConsultButton variant="outline" className="detail-cta" product={product}/><div className="detail-sections">{product.activeIngredients.length > 0 && <Section title="Activos"><List items={product.activeIngredients}/></Section>}{product.benefits.length > 0 && <Section title="Beneficios / resultados"><List items={product.benefits}/></Section>}{product.properties.length > 0 && <Section title="Propiedades"><List items={product.properties}/></Section>}{product.howToUse && <Section title="Modo de empleo"><p>{product.howToUse}</p></Section>}{!product.description && !product.howToUse && <Section title="Información"><p>Ficha en preparación. Consultanos por WhatsApp para más detalles.</p></Section>}</div></div></div>{related.length > 0 && <section className="section section-soft"><div className="container"><SectionHeading eyebrow="TAMBIÉN PUEDE INTERESARTE" title="Productos relacionados"/><ProductGrid items={related}/></div></section>}</main>;
}
