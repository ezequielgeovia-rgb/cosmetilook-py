import { createFileRoute, Link } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageIntro, WhatsAppLink } from "@/components/site/shared";
import { catalogQuery, useSettings } from "@/data/catalog";
import { useT } from "@/data/site-content";
import { seoPage } from "@/lib/seo";

export const Route = createFileRoute("/catalogo")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: ({ loaderData }) => seoPage(loaderData?.content, "catalog"),
  component: CatalogPage,
});

function CatalogPage() {
  const t = useT();
  return (
    <main>
      <PageIntro title={t("catalog.title")} description={t("catalog.description")} />
      <section className="container catalog-feature">
        <div className="catalog-visual">
          <img src={t("catalog.image")} alt="Envases de cuidado capilar" loading="lazy" width="1008" height="1200" />
          <span>{t("catalog.tag")}</span>
        </div>
        <div className="catalog-feature-copy">
          <h2>{t("catalog.heading")}</h2>
          <p>{t("catalog.text")}</p>
          <Button asChild size="lg">
            <Link to="/productos">{t("catalog.cta")}</Link>
          </Button>
          <PdfBlock />
        </div>
      </section>
      <section className="professional-band">
        <div className="container professional-inner">
          <div>
            <h2>{t("catalog.help_title")}</h2>
            <p>{t("catalog.help_text")}</p>
          </div>
          <WhatsAppLink className="large-wa">Consultar por WhatsApp</WhatsAppLink>
        </div>
      </section>
    </main>
  );
}

function PdfBlock() {
  const url = useSettings().catalog_pdf_url;
  return (
    <div className="pdf-placeholder">
      <Download size={19} />
      <div>
        {url ? (
          <>
            <Button variant="link" asChild className="pdf-download">
              <a href={url} download="Catalogo-IYOSEI-PY.pdf" target="_blank" rel="noreferrer">Descargar catálogo PDF</a>
            </Button>
            <span>Descarga gratuita.</span>
          </>
        ) : (
          <>
            <Button variant="link" disabled className="pdf-download">Descargar catálogo PDF</Button>
            <span>El PDF todavía no está disponible</span>
          </>
        )}
      </div>
    </div>
  );
}
