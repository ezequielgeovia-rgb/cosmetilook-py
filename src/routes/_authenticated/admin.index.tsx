import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus, Settings, Boxes, BadgePercent, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { adminImage, PageHead } from "@/components/admin/kit";

export const Route = createFileRoute("/_authenticated/admin/")({ component: Dashboard });

function Dashboard() {
  const { data } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: async () => {
      const [p, c, co] = await Promise.all([
        supabase.from("products").select("id,name,status,visible,stock,low_stock_threshold,is_offer,compare_at_price,price,updated_at,image_url,legacy_image").is("deleted_at", null),
        supabase.from("categories").select("id", { count: "exact", head: true }),
        supabase.from("combos").select("id", { count: "exact", head: true }).is("deleted_at", null),
      ]);
      if (p.error) throw p.error;
      return { products: p.data, categories: c.count ?? 0, combos: co.count ?? 0 };
    },
  });
  const ps = data?.products ?? [];
  const isOffer = (x: (typeof ps)[number]) => x.is_offer || (x.compare_at_price != null && x.price != null && Number(x.compare_at_price) > Number(x.price));
  const cards = [
    ["Productos", ps.length, "/admin/productos", undefined],
    ["Categorías", data?.categories ?? 0, "/admin/categorias", undefined],
    ["Disponibles", ps.filter((x) => x.status === "available").length, "/admin/productos", "available"],
    ["Próximamente", ps.filter((x) => x.status === "coming_soon").length, "/admin/productos", "coming_soon"],
    ["Sin stock", ps.filter((x) => x.status === "out_of_stock" || x.stock === 0).length, "/admin/productos", "out_of_stock"],
    ["Ocultos", ps.filter((x) => !x.visible).length, "/admin/productos", "hidden"],
    ["Combos", data?.combos ?? 0, "/admin/combos", undefined],
    ["Ofertas", ps.filter(isOffer).length, "/admin/ofertas", undefined],
  ] as const;
  const recent = [...ps].sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 5);
  const low = ps.filter((x) => x.stock != null && x.stock > 0 && x.stock <= x.low_stock_threshold);
  const none = ps.filter((x) => x.stock === 0);
  return (
    <div>
      <PageHead title="Dashboard"><Button asChild variant="outline" className="h-11"><a href="/" target="_blank" rel="noopener noreferrer"><ExternalLink /> Ver sitio</a></Button></PageHead>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map(([label, n, to, f]) => (
          <Link key={label} to={to} search={(f ? { f } : {}) as never} className="rounded-xl border bg-card p-4 shadow-sm hover:border-primary">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{label}</p>
            <p className="mt-1 text-3xl font-semibold">{data ? n : "–"}</p>
          </Link>
        ))}
      </div>
      <h2 className="mt-8 mb-3 text-lg font-semibold">Accesos rápidos</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Button asChild className="h-14 text-base"><Link to="/admin/productos/$id" params={{ id: "nuevo" }}><Plus /> Nuevo producto</Link></Button>
        <Button asChild variant="outline" className="h-14 text-base"><Link to="/admin/combos/$id" params={{ id: "nuevo" }}><Boxes /> Nuevo combo</Link></Button>
        <Button asChild variant="outline" className="h-14 text-base"><Link to="/admin/ofertas"><BadgePercent /> Ofertas</Link></Button>
        <Button asChild variant="outline" className="h-14 text-base"><Link to="/admin/configuracion"><Settings /> Configuración</Link></Button>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <List title="Modificados recientemente" items={recent} />
        <List title="Stock bajo" items={low} empty="Ningún producto con stock bajo." />
        <List title="Sin stock" items={none} empty="Ningún producto con stock en cero." />
      </div>
    </div>
  );
}

function List({ title, items, empty = "Sin datos todavía." }: { title: string; items: { id: string; name: string; stock: number | null; image_url: string | null; legacy_image: string | null }[]; empty?: string }) {
  return (
    <section className="rounded-xl border bg-card p-4">
      <h3 className="mb-3 font-semibold">{title}</h3>
      {items.length === 0 ? <p className="text-sm text-muted-foreground">{empty}</p> : (
        <ul className="space-y-2">{items.map((p) => {
          const img = adminImage(p);
          return <li key={p.id}><Link to="/admin/productos/$id" params={{ id: p.id }} className="flex items-center gap-3 rounded-lg p-1 hover:bg-muted">
            <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-background">{img && <img src={img} alt="" className="size-full object-contain" />}</span>
            <span className="min-w-0 flex-1 truncate text-sm">{p.name}</span>
            {p.stock != null && <span className="text-xs text-muted-foreground">Stock {p.stock}</span>}
          </Link></li>;
        })}</ul>
      )}
    </section>
  );
}
