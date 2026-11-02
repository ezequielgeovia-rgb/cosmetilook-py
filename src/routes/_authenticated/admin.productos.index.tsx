import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Search, Star } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { adminImage, fail, gs, MoveButtons, PageHead, STATUS_OPTIONS, swapOrder, useRefresh } from "@/components/admin/kit";

export const Route = createFileRoute("/_authenticated/admin/productos/")({ component: ProductsAdmin });

const FILTERS = [["all", "Todos"], ["available", "Disponibles"], ["coming_soon", "Próximamente"], ["out_of_stock", "Sin stock"], ["hidden", "Ocultos"], ["featured", "Destacados"]] as const;

export const productsAdminQuery = {
  queryKey: ["admin", "products"],
  queryFn: async () => {
    const { data, error } = await supabase.from("products").select("id,name,slug,status,visible,featured,featured_order,stock,price,compare_at_price,sort_order,image_url,legacy_image,category_id,categories(name)").is("deleted_at", null).order("sort_order").order("name");
    if (error) throw error;
    return data;
  },
};

function ProductsAdmin() {
  const initial = (Route.useSearch() as { f?: string }).f ?? "all";
  const [filter, setFilter] = useState(initial);
  const [q, setQ] = useState("");
  const refresh = useRefresh();
  const { data = [], isLoading } = useQuery(productsAdminQuery);
  const s = q.toLowerCase();
  const list = data.filter((p) =>
    (filter === "all" || (filter === "hidden" ? !p.visible : filter === "featured" ? p.featured : filter === "out_of_stock" ? p.status === "out_of_stock" || p.stock === 0 : p.status === filter)) &&
    (!s || p.name.toLowerCase().includes(s)));

  async function update(id: string, patch: Record<string, unknown>, msg: string) {
    const { error } = await supabase.from("products").update(patch as never).eq("id", id);
    if (error) return fail(error);
    toast.success(msg);
    refresh();
  }
  async function move(i: number, dir: -1 | 1) {
    const a = list[i], b = list[i + dir];
    if (!a || !b) return;
    try { await swapOrder("products", a, b); refresh(); } catch (e) { fail(e); }
  }

  return (
    <div>
      <PageHead title="Productos"><Button asChild className="h-11"><Link to="/admin/productos/$id" params={{ id: "nuevo" }}><Plus /> Nuevo producto</Link></Button></PageHead>
      <div className="relative mb-3"><Search className="absolute top-3 left-3 size-5 text-muted-foreground" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto..." className="h-11 w-full rounded-md border bg-card pr-3 pl-10 text-base" aria-label="Buscar producto" /></div>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map(([v, l]) => <Button key={v} size="sm" variant={filter === v ? "default" : "outline"} className="h-9 shrink-0" onClick={() => setFilter(v)}>{l}</Button>)}
      </div>
      <p className="mb-3 text-sm text-muted-foreground">{isLoading ? "Cargando…" : `${list.length} productos`}{filter !== "all" || q ? " · el orden con flechas se aplica sobre la lista filtrada" : ""}</p>
      <ul className="space-y-3">
        {list.map((p, i) => {
          const img = adminImage(p);
          return (
            <li key={p.id} className={`rounded-xl border bg-card p-3 shadow-sm ${p.visible ? "" : "opacity-70"}`}>
              <div className="flex gap-3">
                <Link to="/admin/productos/$id" params={{ id: p.id }} className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-background">{img ? <img src={img} alt="" className="size-full object-contain" loading="lazy" /> : <span className="text-[10px] text-muted-foreground">Sin foto</span>}</Link>
                <div className="min-w-0 flex-1">
                  <Link to="/admin/productos/$id" params={{ id: p.id }} className="line-clamp-2 font-medium">{p.name}</Link>
                  <p className="text-xs text-muted-foreground">{p.categories?.name ?? "Sin categoría"} · {gs(p.price)}{p.stock != null ? ` · Stock ${p.stock}` : ""}</p>
                  <div className="mt-1 flex flex-wrap gap-1 text-[11px]">
                    {!p.visible && <span className="rounded bg-muted px-1.5 py-0.5">OCULTO</span>}
                    {p.featured && <span className="rounded bg-primary/15 px-1.5 py-0.5">DESTACADO</span>}
                  </div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <select aria-label={`Estado de ${p.name}`} value={p.status} onChange={(e) => update(p.id, { status: e.target.value }, "Estado actualizado")} className="h-10 flex-1 rounded-md border bg-background px-2 text-sm font-medium">
                  {STATUS_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <Button variant="outline" size="icon" className="size-10" aria-label={p.featured ? "Quitar de destacados" : "Marcar destacado"} onClick={() => update(p.id, { featured: !p.featured }, p.featured ? "Quitado de destacados" : "Marcado como destacado")}><Star className={p.featured ? "fill-current" : ""} /></Button>
                <Button variant="outline" size="icon" className="size-10" aria-label={p.visible ? "Ocultar producto" : "Mostrar producto"} onClick={() => update(p.id, { visible: !p.visible }, p.visible ? "Producto oculto" : "Producto visible")}>{p.visible ? <Eye /> : <EyeOff />}</Button>
                <MoveButtons onUp={() => move(i, -1)} onDown={() => move(i, 1)} disableUp={i === 0} disableDown={i === list.length - 1} />
                <Button asChild variant="secondary" className="h-10"><Link to="/admin/productos/$id" params={{ id: p.id }}><Pencil /> Editar</Link></Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
