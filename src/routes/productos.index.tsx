import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageIntro, ProductGrid } from "@/components/site/shared";
import { products, unique, uniqueArray } from "@/data/catalog";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/productos/")({ validateSearch: (search: Record<string, unknown>) => ({ categoria: typeof search.categoria === "string" ? search.categoria : "" }), head: () => seo("Productos capilares", "Explorá el catálogo demostrativo de IYOSEI PY por categoría, línea, tipo de cabello o necesidad."), component: Products });
function Products() {
  const { categoria } = Route.useSearch();
  const [query,setQuery] = useState(""); const [category,setCategory] = useState(categoria);
  const [line,setLine] = useState(""); const [hair,setHair] = useState(""); const [need,setNeed] = useState("");
  const filtered = products.filter(p => (!category || p.category === category) && (!line || p.line === line) && (!hair || p.hairType.includes(hair)) && (!need || p.needs.includes(need)) && (!query || `${p.name} ${p.category} ${p.line} ${p.description}`.toLowerCase().includes(query.toLowerCase())));
  const filters = [{ label:"Categoría", value:category, set:setCategory, choices:unique("category") },{ label:"Línea", value:line, set:setLine, choices:unique("line") },{ label:"Tipo de cabello", value:hair, set:setHair, choices:uniqueArray("hairType") },{ label:"Necesidad", value:need, set:setNeed, choices:uniqueArray("needs") }];
  return <main><PageIntro eyebrow="DESCUBRÍ LA COLECCIÓN" title="Productos" description="Explorá opciones para cada tipo de cabello. Los productos mostrados son ejemplos de demostración, no productos oficiales de IYOSEI."/><section className="container section catalog-section"><div className="catalog-toolbar"><div className="search-wrap"><Search size={19}/><input aria-label="Buscar productos" placeholder="Buscar productos..." value={query} onChange={e => setQuery(e.target.value)}/></div><div className="filter-label"><SlidersHorizontal size={17}/> Filtrar por</div></div><div className="filters">{filters.map(f => <label key={f.label}><span>{f.label}</span><select aria-label={f.label} value={f.value} onChange={e => f.set(e.target.value)}><option value="">Todos</option>{f.choices.map(c => <option key={c} value={c}>{c}</option>)}</select></label>)}</div><div className="catalog-count"><span>{filtered.length} {filtered.length === 1 ? "producto" : "productos"} demo</span>{(category || line || hair || need || query) && <Button variant="ghost" size="sm" onClick={() => {setCategory("");setLine("");setHair("");setNeed("");setQuery("");}}>Limpiar filtros <X size={14}/></Button>}</div>{filtered.length ? <ProductGrid items={filtered}/> : <div className="empty-state"><h2>No encontramos productos</h2><p>Probá otra búsqueda o quitá alguno de los filtros.</p><Button variant="outline" onClick={() => {setCategory("");setLine("");setHair("");setNeed("");setQuery("");}}>Ver todos los productos</Button></div>}</section></main>;
}
