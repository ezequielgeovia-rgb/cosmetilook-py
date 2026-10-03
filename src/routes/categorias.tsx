import { createFileRoute } from "@tanstack/react-router";
import { CategoryCard, PageIntro } from "@/components/site/shared";
import { categories } from "@/data/catalog";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/categorias")({ head: () => seo("Categorías de cuidado capilar", "Explorá las categorías de productos capilares en IYOSEI PY."), component: () => <main><PageIntro eyebrow="CADA CABELLO TIENE SU RITUAL" title="Explorá por categoría" description="Encontrá la categoría que mejor acompaña tu rutina de cuidado."/><section className="section container"><div className="category-grid">{categories.map(c => <CategoryCard key={c.name} category={c}/>)}</div></section></main> });
