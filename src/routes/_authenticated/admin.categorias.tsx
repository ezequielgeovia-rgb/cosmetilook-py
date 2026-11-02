import { createFileRoute } from "@tanstack/react-router";
import { TaxonomyManager } from "@/components/admin/taxonomy";

export const Route = createFileRoute("/_authenticated/admin/categorias")({
  component: () => <TaxonomyManager table="categories" title="Categorías" fk="category_id" singular="Categoría" />,
});
