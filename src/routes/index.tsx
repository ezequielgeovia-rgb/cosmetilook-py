import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryCard, ProductGrid, SectionHeading, WhatsAppLink } from "@/components/site/shared";
import { catalogQuery, useCatalog } from "@/data/catalog";
import { seo } from "@/lib/seo";
import hero from "@/assets/hero-hair.jpg";
import detail from "@/assets/hair-detail.jpg";

export const Route = createFileRoute("/")({
  head: () =>
    seo(
      "Cosmetilook PY – Productos IYOSEI para el cuidado capilar en Paraguay",
      "Distribuidor oficial de Iyosei en Paraguay. Cuidado capilar para clientas y peluquerías, con pedidos por WhatsApp.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  component: Home,
});

function Home() {
  const { categories, featured } = useCatalog();
  return (
    <main>
      <section className="hero">
        <img
          className="hero-image"
          src={hero}
          alt="Mujer de espaldas con el cabello largo, oscuro y brillante"
          width="1600"
          height="1008"
        />
        <div className="hero-shade" />
        <div className="container hero-content">
          <div className="hero-copy">
            <span className="eyebrow">Distribuidor oficial de Iyosei en Paraguay</span>
            <h1>Cuidado capilar profesional, directo del distribuidor</h1>
            <p className="hero-lead">
              Shampoos, tratamientos y styling de Iyosei para clientas y peluquerías. Pedí por WhatsApp y
              recibí en el día desde Villa Elisa a zonas cercanas.
            </p>
            <div className="hero-actions">
              <Button asChild size="lg">
                <Link to="/productos">Ver productos</Link>
              </Button>
              <WhatsAppLink variant="outline" className="hero-outline">
                Consultar por WhatsApp
              </WhatsAppLink>
            </div>
          </div>
        </div>
      </section>

      <section className="section container">
        <SectionHeading title="Categorías" to="/categorias" action="Ver todas" />
        <div className="category-grid home-categories">
          {categories.slice(0, 3).map((c) => (
            <CategoryCard key={c.name} category={c} />
          ))}
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <SectionHeading title="Productos destacados" to="/productos" action="Ver todo el catálogo" />
          <ProductGrid items={featured.slice(0, 8)} />
        </div>
      </section>

      <section className="editorial-band">
        <div className="editorial-image">
          <img src={detail} alt="Primer plano de cabello brillante" loading="lazy" width="912" height="1104" />
        </div>
        <div className="editorial-content">
          <h2>Quiénes somos</h2>
          <p>
            Somos distribuidores oficiales de Iyosei en Paraguay. Vendemos a clientas, revendedores y
            peluquerías, y atendemos cada pedido de forma directa por WhatsApp.
          </p>
          <Button asChild variant="link" className="text-link">
            <Link to="/nosotros">
              Conocer más <ArrowRight size={16} />
            </Link>
          </Button>
        </div>
      </section>

      <section className="professional-band">
        <div className="container professional-inner">
          <div>
            <h2>¿Tenés una peluquería o revendés?</h2>
            <p>Contanos sobre tu negocio y te respondemos por WhatsApp con los precios para revendedores y peluquerías.</p>
          </div>
          <Button asChild size="lg" className="btn-ink">
            <Link to="/distribuidores">Consultar precios</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
