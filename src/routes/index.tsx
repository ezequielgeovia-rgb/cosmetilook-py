import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryCard, ProductGrid, SectionHeading, WhatsAppLink } from "@/components/site/shared";
import { catalogQuery, useCatalog } from "@/data/catalog";
import { useT } from "@/data/site-content";
import { seoPage } from "@/lib/seo";
import type { CSSProperties } from "react";
import { safeAccent } from "@/lib/color";
import { heroLinks } from "@/lib/preload";

// Opciones de la portada que se eligen en /admin → Textos y fotos
const FADE_X: Record<string, string> = { suave: "240px", media: "520px", fuerte: "900px" }; // computadora: hasta dónde se extiende el color
const CLEAR_Y: Record<string, string> = { suave: "200px", media: "140px", fuerte: "60px" }; // celular: cuánta foto queda libre abajo
const FOCUS_X: Record<string, string> = { izquierda: "20%", centro: "50%", derecha: "80%" };
const FOCUS_Y: Record<string, string> = { arriba: "10%", centro: "40%", abajo: "90%" };

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: ({ loaderData }) => ({ ...seoPage(loaderData?.content, "home"), links: heroLinks(loaderData?.content) }),
  component: Home,
});

/** Última palabra del titular en rosa: un solo gesto de color que sirve para cualquier texto que escribas en el panel. */
function Headline({ text, words }: { text: string; words: number }) {
  const parts = text.trim().split(/\s+/);
  const n = Math.min(words, parts.length - 1); // siempre queda al menos una palabra sin destacar
  if (n < 1) return <>{text}</>;
  return <>{parts.slice(0, -n).join(" ")} <em>{parts.slice(-n).join(" ")}</em></>;
}

function Home() {
  const { categories, featured } = useCatalog();
  const t = useT();
  return (
    <main>
      <section
        className="hero"
        style={{ "--fade-x": FADE_X[t("home.hero.shade")], "--clear-y": CLEAR_Y[t("home.hero.shade")], "--accent-word": safeAccent(t("home.hero.accent")), "--fx": FOCUS_X[t("home.hero.focus_x")], "--fy": FOCUS_Y[t("home.hero.focus_y")] } as CSSProperties}
      >
        <img
          className="hero-image"
          src={t("home.hero.image")}
          srcSet={t("home.hero.image_sm") ? `${t("home.hero.image_sm")} 800w, ${t("home.hero.image")} 1600w` : undefined}
          sizes="100vw"
          alt="Mujer de espaldas con el cabello largo, oscuro y brillante"
          width="1600"
          height="1008"
          fetchPriority="high"
          decoding="async"
        />
        <div className="hero-shade" />
        <div className="container hero-content">
          <div className="hero-copy">
            <h1><Headline text={t("home.hero.title")} words={Number(t("home.hero.accent_words")) || 0} /></h1>
            <p className="hero-lead">{t("home.hero.lead")}</p>
            <div className="hero-actions">
              <Button asChild size="lg">
                <Link to="/productos">{t("home.hero.cta_products")}</Link>
              </Button>
              <WhatsAppLink variant="outline" className="hero-outline">
                {t("home.hero.cta_whatsapp")}
              </WhatsAppLink>
            </div>
          </div>
        </div>
      </section>

      <section className="section container">
        <SectionHeading title={t("home.categories.title")} to="/categorias" action="Ver todas" />
        <div className="category-grid home-categories">
          {categories.slice(0, 3).map((c) => (
            <CategoryCard key={c.name} category={c} />
          ))}
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <SectionHeading title={t("home.featured.title")} to="/productos" action="Ver todo el catálogo" />
          <ProductGrid items={featured.slice(0, 8)} />
        </div>
      </section>

      <section className="section container">
        <div className="steps">
          <h2>{t("home.steps.title")}</h2>
          <ol className="steps-list">
            {[1, 2, 3].map((n) => (
              <li key={n}>
                <span className="step-num" aria-hidden="true">{n}</span>
                <strong>{t(`home.steps.${n}.title`)}</strong>
                <p>{t(`home.steps.${n}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="editorial-band">
        <div className="editorial-image">
          <img src={t("home.about.image")} alt="Primer plano de cabello brillante" loading="lazy" width="912" height="1104" />
        </div>
        <div className="editorial-content">
          <h2>{t("home.about.title")}</h2>
          <p>{t("home.about.text")}</p>
          <Button asChild variant="link" className="text-link">
            <Link to="/nosotros">
              {t("home.about.link")} <ArrowRight size={16} />
            </Link>
          </Button>
        </div>
      </section>

      <section className="professional-band">
        <div className="container professional-inner">
          <div>
            <h2>{t("home.pro.title")}</h2>
            <p>{t("home.pro.text")}</p>
          </div>
          <Button asChild size="lg" className="btn-ink">
            <Link to="/distribuidores">{t("home.pro.button")}</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
