import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageIntro, ProductGrid } from "@/components/site/shared";
import { catalogQuery, useCatalog } from "@/data/catalog";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/productos/")({ head: () => seo("Productos capilares", "Explorá el catálogo IYOSEI PY por categoría, línea, tipo de cabello o disponibilidad.", "/productos"), loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery), component: Products });
function Products() {
  const { products, unique, uniqueArray } = useCatalog();
  const categoria = (Route.useSearch() as { categoria?: string }).categoria || "";
  const [query,setQuery] = useState(""); const [category,setCategory] = useState(categoria);
  const [line,setLine] = useState(""); const [hair,setHair] = useState(""); const [status,setStatus] = useState("");
  useEffect(() => { setCategory(categoria); }, [categoria]);
  const q = query.toLowerCase();
  const filtered = products.filter(p => (!category || p.category === category) && (!line || p.line === line) && (!hair || p.hairType.includes(hair)) && (!status || p.status === status) && (!q || `${p.name} ${p.category} ${p.line} ${p.brand} ${p.description} ${p.activeIngredients.join(" ")}`.toLowerCase().includes(q)));
  const filters = [{ label:"Categoría", value:category, set:setCategory, choices:unique("category").map(c=>[c,c]) },{ label:"Línea", value:line, set:setLine, choices:unique("line").map(c=>[c,c]) },{ label:"Tipo de cabello / necesidad", value:hair, set:setHair, choices:uniqueArray("hairType").map(c=>[c,c]) },{ label:"Disponibilidad", value:status, set:setStatus, choices:[["available","Disponibles"],["coming_soon","Próximamente"],["out_of_stock","Sin stock"]] }];
  const reset = () => {setCategory("");setLine("");setHair("");setStatus("");setQuery("");};
  return <main><PageIntro eyebrow="DESCUBRÍ LA COLECCIÓN" title="Productos" description="Productos IYOSEI Hair Care y líneas complementarias, según el Vademécum 2026."/><section className="container section catalog-section"><div className="catalog-toolbar"><div className="search-wrap"><Search size={19}/><input aria-label="Buscar productos" placeholder="Buscar productos..." value={query} onChange={e => setQuery(e.target.value)}/></div><div className="filter-label"><SlidersHorizontal size={17}/> Filtrar por</div></div><div className="filters">{filters.map(f => <label key={f.label}><span>{f.label}</span><select aria-label={f.label} value={f.value} onChange={e => f.set(e.target.value)}><option value="">Todos</option>{f.choices.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></label>)}</div><div className="catalog-count"><span>{filtered.length} {filtered.length === 1 ? "producto" : "productos"}</span>{(category || line || hair || status || query) && <Button variant="ghost" size="sm" onClick={reset}>Limpiar filtros <X size={14}/></Button>}</div>{filtered.length ? <ProductGrid items={filtered}/> : <div className="empty-state"><h2>No encontramos productos</h2><p>Probá otra búsqueda o quitá alguno de los filtros.</p><Button variant="outline" onClick={reset}>Ver todos los productos</Button></div>}</section></main>;
}
