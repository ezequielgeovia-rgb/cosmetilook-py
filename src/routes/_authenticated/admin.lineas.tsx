import { createFileRoute } from "@tanstack/react-router";
import { TaxonomyManager } from "@/components/admin/taxonomy";

export const Route = createFileRoute("/_authenticated/admin/lineas")({
  component: () => <TaxonomyManager table="product_lines" title="Líneas" fk="line_id" singular="Línea" />,
});
