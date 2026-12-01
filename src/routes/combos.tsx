import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ComboCard, PageIntro } from "@/components/site/shared";
import { catalogQuery, useCatalog } from "@/data/catalog";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/combos")({
  head: () => seo("Combos de productos capilares", "Combos IYOSEI PY: rutinas completas de cuidado capilar a precio especial.", "/combos"),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  component: Combos,
});

function Combos() {
  const { combos } = useCatalog();
  return <main><PageIntro eyebrow="RUTINAS COMPLETAS" title="Combos" description="Productos que se complementan, reunidos en un solo combo."/><section className="section container">{combos.length ? <div className="product-grid">{combos.map(c => <ComboCard key={c.id} combo={c}/>)}</div> : <div className="empty-state"><h2>Pronto vas a encontrar combos acá</h2><p>Mientras tanto, explorá todos nuestros productos.</p><Button asChild variant="outline"><Link to="/productos">Ver productos</Link></Button></div>}</section></main>;
}
