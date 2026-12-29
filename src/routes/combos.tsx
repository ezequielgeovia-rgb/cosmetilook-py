import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ComboCard, PageIntro } from "@/components/site/shared";
import { catalogQuery, useCatalog } from "@/data/catalog";
import { useT } from "@/data/site-content";
import { seoPage } from "@/lib/seo";

export const Route = createFileRoute("/combos")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: ({ loaderData }) => seoPage(loaderData?.content, "combos"),
  component: Combos,
});

function Combos() {
  const { combos } = useCatalog();
  const t = useT();
  return (
    <main>
      <PageIntro title={t("combos.title")} description={t("combos.description")} />
      <section className="section container">
        {combos.length ? (
          <div className="product-grid combo-grid">
            <h2 className="sr-only">Combos disponibles</h2>
            {combos.map((c) => (
              <ComboCard key={c.id} combo={c} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>{t("combos.empty_title")}</h2>
            <p>{t("combos.empty_text")}</p>
            <Button asChild variant="outline">
              <Link to="/productos">Ver productos</Link>
            </Button>
          </div>
        )}
      </section>
    </main>
  );
}
