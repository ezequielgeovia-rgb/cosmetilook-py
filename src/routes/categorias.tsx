import { createFileRoute } from "@tanstack/react-router";
import { CategoryCard, PageIntro } from "@/components/site/shared";
import { catalogQuery, useCatalog } from "@/data/catalog";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/categorias")({ head: () => seo("Categorías de cuidado capilar", "Explorá las categorías de productos capilares en IYOSEI PY.", "/categorias"), loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery), component: Categories });
function Categories() { const { categories } = useCatalog(); return <main><PageIntro eyebrow="CADA CABELLO TIENE SU RITUAL" title="Explorá por categoría" description="Encontrá la categoría que mejor acompaña tu rutina de cuidado."/><section className="section container"><div className="category-grid">{categories.map(c => <CategoryCard key={c.name} category={c}/>)}</div></section></main>; }
