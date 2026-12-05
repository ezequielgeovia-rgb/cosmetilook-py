import { createFileRoute } from "@tanstack/react-router";
import { CategoryCard, PageIntro } from "@/components/site/shared";
import { catalogQuery, useCatalog } from "@/data/catalog";
import { useT } from "@/data/site-content";
import { seoPage } from "@/lib/seo";

export const Route = createFileRoute("/categorias")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: ({ loaderData }) => seoPage(loaderData?.content, "categories"),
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
