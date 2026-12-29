import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { ConsultButton, Price, ProductGrid, ProductPhoto, SectionHeading, StatusBadge } from "@/components/site/shared";
import { AddToCart, ViewOrderButton } from "@/components/site/cart";
import { buildCatalog, catalogQuery, consultMessage, useCatalog, useSettings } from "@/data/catalog";
import { whatsappUrl } from "@/services/whatsapp";
import { seo } from "@/lib/seo";
import { breadcrumbJsonLd, graph, jsonLdScript, productJsonLd, siteOrigin } from "@/lib/structured-data";

export const Route = createFileRoute("/productos/$slug")({
  loader: async ({ params, context }) => { const raw = await context.queryClient.ensureQueryData(catalogQuery); const product = buildCatalog(raw).products.find(p => p.slug === params.slug); if (!product) throw notFound(); const origin = siteOrigin(raw.content);
    const ld = jsonLdScript(graph(
      productJsonLd(product, raw.settings, origin),
      breadcrumbJsonLd([
        { name: "Productos", path: "/productos" },
        { name: product.category, path: `/productos?categoria=${encodeURIComponent(product.category)}` },
        { name: product.name, path: `/productos/${product.slug}` },
      ], origin),
    ));
    return { name: product.name, presentation: product.presentation, description: product.description, image: product.image, ld }; },
  head: ({ loaderData }) => ({
    ...seo(loaderData ? `${loaderData.name} ${loaderData.presentation}` : "Producto no encontrado", loaderData?.description?.slice(0, 155) || "Producto de Cosmetilook PY.", loaderData?.image),
    scripts: loaderData ? [loaderData.ld] : [],
  }),
  component: ProductPage,
  notFoundComponent: () => <div className="container missing-page"><h1>Producto no encontrado</h1><Button asChild><Link to="/productos">Volver a productos</Link></Button></div>,
});

function Section({ title, open = false, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return <details open={open}><summary>{title}</summary><div>{children}</div></details>;
}
function List({ items }: { items: string[] }) { return <ul>{items.map(b => <li key={b}>{b}</li>)}</ul>; }

function ProductPage() {
  const { slug } = Route.useParams();
  const { products } = useCatalog();
  const settings = useSettings();
  const product = products.find(p => p.slug === slug)!;
  const available = product.status === "available";
  const photos = [product.image, ...product.gallery].filter(Boolean) as string[];
  const [active, setActive] = useState(0);
  const current = photos[active] ?? null;
  const related = [...products.filter(p => p.line === product.line && p.slug !== product.slug), ...products.filter(p => p.category === product.category && p.line !== product.line)].slice(0, 4);
  // Secciones con contenido; la primera se muestra abierta
  const sections: { title: string; body: React.ReactNode }[] = [];
  if (product.activeIngredients.length > 0) sections.push({ title: "Activos", body: <List items={product.activeIngredients}/> });
  if (product.benefits.length > 0) sections.push({ title: "Beneficios / resultados", body: <List items={product.benefits}/> });
  if (product.properties.length > 0) sections.push({ title: "Propiedades", body: <List items={product.properties}/> });
  if (product.howToUse) sections.push({ title: "Modo de empleo", body: <p>{product.howToUse}</p> });
  if (!product.description && !product.howToUse) sections.push({ title: "Información", body: <p>La ficha está en preparación. Consultanos por WhatsApp para más detalles.</p> });
  return <main>
    <div className="container product-detail">
      <div className="product-gallery">
        <div className="main-product-image"><ProductPhoto product={{ ...product, image: current }} eager/></div>
        {photos.length > 1 && <div className="gallery-thumbs">{photos.map((u, i) => <button key={u} type="button" className={i === active ? "selected" : ""} aria-pressed={i === active} onClick={() => setActive(i)} aria-label={`Ver foto ${i + 1}`}><img src={u} alt="" loading="lazy"/></button>)}</div>}
      </div>
      <div className="product-detail-content">
        <nav className="crumbs" aria-label="Ruta">
          <Link to="/productos">Productos</Link><span aria-hidden="true">/</span>
          <Link to="/productos" search={{ categoria: product.category }}>{product.category}</Link>
        </nav>
        <p className="product-brandline">{product.brand} {product.line}</p>
        <h1>{product.name}</h1>
        <StatusBadge status={product.status}/>
        <Price product={product} large/>
        {product.description && <p className="detail-description">{product.description}</p>}
        {(product.presentation || product.hairType.length > 0) && <div className="detail-meta">{product.presentation && <div><span>Presentación</span><p>{product.presentation}</p></div>}{product.hairType.length > 0 && <div><span>Tipo de cabello / necesidad</span><p>{product.hairType.join(", ")}</p></div>}</div>}
        <div className="detail-actions">
          <AddToCart product={product}/>
          <ConsultButton variant={available ? "outline" : "default"} className={available ? "consult-link is-primary" : "detail-cta"} product={product}/>
        </div>
        {sections.length > 0 && <div className="detail-sections">{sections.map((s, i) => <Section key={s.title} title={s.title} open={i === 0}>{s.body}</Section>)}</div>}
      </div>
    </div>
    {related.length > 0 && <section className="section section-soft"><div className="container"><SectionHeading title="Productos relacionados"/><ProductGrid items={related}/></div></section>}
    <div className="mobile-buy-bar">
      <ViewOrderButton/>
      <Price product={product}/>
      {available
        ? <><AddToCart product={product}/><a className="buy-bar-wa" href={whatsappUrl(settings.whatsapp_number, consultMessage(product, settings))} target="_blank" rel="noopener noreferrer" aria-label="Consultar por WhatsApp"><MessageCircle size={22}/></a></>
        : <ConsultButton className="detail-cta" product={product}/>}
    </div>
  </main>;
}
