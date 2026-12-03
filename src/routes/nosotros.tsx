import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/site/shared";
import { catalogQuery } from "@/data/catalog";
import { useT } from "@/data/site-content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/nosotros")({
  head: () => seo("Nosotros", "Conocé Cosmetilook PY, distribuidor oficial de IYOSEI en Paraguay."),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  component: About,
});

function About() {
  const t = useT();
  return (
    <main>
      <PageIntro title={t("about.title")} description={t("about.description")} />
      <section className="editorial-band about-band">
        <div className="editorial-image">
          <img src={t("about.image")} alt="Cabello brillante y saludable" loading="lazy" width="912" height="1104" />
        </div>
        <div className="editorial-content">
          <h2>{t("about.heading")}</h2>
          <p>{t("about.text1")}</p>
          <p>{t("about.text2")}</p>
          <Button asChild variant="link" className="text-link">
            <Link to="/productos">
              {t("about.link")} <ArrowRight size={16} />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
