import { createFileRoute } from "@tanstack/react-router";
import { CategoryCard, PageIntro } from "@/components/site/shared";
import { catalogQuery, useCatalog } from "@/data/catalog";
import { useT } from "@/data/site-content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/categorias")({
  head: () => seo("Categorías de cuidado capilar", "Explorá las categorías de productos capilares en Cosmetilook PY."),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  component: Categories,
});

function Categories() {
  const { categories } = useCatalog();
  const t = useT();
  return (
    <main>
      <PageIntro title={t("categories.title")} description={t("categories.description")} />
      <section className="section container">
        <div className="category-grid">
          {categories.map((c) => (
            <CategoryCard key={c.name} category={c} />
          ))}
        </div>
      </section>
    </main>
  );
}
