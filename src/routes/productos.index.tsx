import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageIntro, ProductGrid } from "@/components/site/shared";
import { catalogQuery, useCatalog } from "@/data/catalog";
import { useT } from "@/data/site-content";
import { seoPage } from "@/lib/seo";

export const Route = createFileRoute("/productos/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: ({ loaderData }) => seoPage(loaderData?.content, "products"),
  component: Products,
});

function Products() {
  const t = useT();
  const { products, unique, uniqueArray } = useCatalog();
  const categoria = (Route.useSearch() as { categoria?: string }).categoria || "";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(categoria);
  const [line, setLine] = useState("");
  const [hair, setHair] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  useEffect(() => { setCategory(categoria); }, [categoria]);
  const q = query.toLowerCase();
  const filtered = products.filter(p =>
    (!category || p.category === category) && (!line || p.line === line) && (!hair || p.hairType.includes(hair)) && (!status || p.status === status) &&
    (!q || `${p.name} ${p.category} ${p.line} ${p.brand} ${p.description} ${p.activeIngredients.join(" ")}`.toLowerCase().includes(q)));
  const sorted = [...filtered].sort(
    sort === "price_asc" ? (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity)
    : sort === "price_desc" ? (a, b) => (b.price ?? -1) - (a.price ?? -1)
    : sort === "name" ? (a, b) => a.name.localeCompare(b.name, "es")
    : () => 0);
  const filters = [
    { label: "Categoría", value: category, set: setCategory, choices: unique("category").map(c => [c, c]) },
    { label: "Línea", value: line, set: setLine, choices: unique("line").map(c => [c, c]) },
    { label: "Tipo de cabello / necesidad", value: hair, set: setHair, choices: uniqueArray("hairType").map(c => [c, c]) },
    { label: "Disponibilidad", value: status, set: setStatus, choices: [["available", "Disponibles"], ["coming_soon", "Próximamente"], ["out_of_stock", "Sin stock"]] },
  ];
  const activeFilters = [category, line, hair, status].filter(Boolean).length;
  const reset = () => { setCategory(""); setLine(""); setHair(""); setStatus(""); setQuery(""); setSort(""); };
  return (
    <main>
      <PageIntro title={t("products.title")} description={t("products.description")} />
      <section className="container section catalog-section">
        <div className="catalog-toolbar">
          <div className="search-wrap"><Search size={19} /><input type="search" name="buscar" autoComplete="off" aria-label="Buscar productos" placeholder="Buscar productos" value={query} onChange={e => setQuery(e.target.value)} /></div>
          <Button type="button" variant="outline" className="filters-toggle" aria-expanded={filtersOpen} aria-controls="filtros" onClick={() => setFiltersOpen(o => !o)}>
            <SlidersHorizontal size={17} /> Filtros{activeFilters > 0 && ` (${activeFilters})`}
          </Button>
        </div>
        <div id="filtros" className={`filters ${filtersOpen ? "is-open" : ""}`}>
          {filters.map(f => (
            <label key={f.label}><span>{f.label}</span>
              <select aria-label={f.label} value={f.value} onChange={e => f.set(e.target.value)}>
                <option value="">Todos</option>
                {f.choices.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          ))}
        </div>
        <div className="catalog-count">
          <span aria-live="polite">{filtered.length} {filtered.length === 1 ? "producto" : "productos"}</span>
          {(activeFilters > 0 || query) && <Button variant="ghost" size="sm" onClick={reset}>Limpiar filtros <X size={14} /></Button>}
          <label className="sort"><span>Ordenar</span>
            <select aria-label="Ordenar productos" value={sort} onChange={e => setSort(e.target.value)}>
              <option value="">Destacados primero</option>
              <option value="price_asc">Precio: menor a mayor</option>
              <option value="price_desc">Precio: mayor a menor</option>
              <option value="name">Nombre A–Z</option>
            </select>
          </label>
        </div>
        <h2 className="sr-only">Resultados</h2>
        {sorted.length
          ? <ProductGrid items={sorted} />
          : <div className="empty-state"><h2>No encontramos productos</h2><p>Probá otra búsqueda o quitá alguno de los filtros.</p><Button variant="outline" onClick={reset}>Ver todos los productos</Button></div>}
      </section>
    </main>
  );
}
