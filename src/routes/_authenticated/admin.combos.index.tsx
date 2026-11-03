import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Eye, EyeOff, Pencil, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { fail, gs, MoveButtons, PageHead, swapOrder, useRefresh } from "@/components/admin/kit";

export const Route = createFileRoute("/_authenticated/admin/combos/")({ component: CombosAdmin });

function CombosAdmin() {
  const refresh = useRefresh();
  const { data = [] } = useQuery({ queryKey: ["admin", "combos"], queryFn: async () => {
    const { data, error } = await supabase.from("combos").select("id,name,combo_price,visible,status,sort_order,image_url,combo_items(id)").is("deleted_at", null).order("sort_order");
    if (error) throw error; return data;
  } });
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title="Combos"><Button asChild className="h-11"><Link to="/admin/combos/$id" params={{ id: "nuevo" }}><Plus /> Nuevo combo</Link></Button></PageHead>
      {data.length === 0 && <p className="text-muted-foreground">Todavía no hay combos. Creá el primero.</p>}
      <ul className="space-y-3">{data.map((c, i) => (
        <li key={c.id} className={`flex flex-wrap items-center gap-2 rounded-xl border bg-card p-3 ${c.visible ? "" : "opacity-70"}`}>
          <div className="min-w-0 flex-1"><p className="font-medium">{c.name}</p><p className="text-xs text-muted-foreground">{c.combo_items.length} productos · {gs(c.combo_price)}{c.visible ? "" : " · OCULTO"}</p></div>
          <MoveButtons onUp={async () => { try { await swapOrder("combos", c, data[i - 1]!); refresh(); } catch (e) { fail(e); } }} onDown={async () => { try { await swapOrder("combos", c, data[i + 1]!); refresh(); } catch (e) { fail(e); } }} disableUp={i === 0} disableDown={i === data.length - 1} />
          <Button variant="outline" size="icon" className="size-10" aria-label={c.visible ? "Ocultar" : "Mostrar"} onClick={async () => { const { error } = await supabase.from("combos").update({ visible: !c.visible }).eq("id", c.id); if (error) fail(error); refresh(); }}>{c.visible ? <Eye /> : <EyeOff />}</Button>
          <Button asChild variant="secondary" className="h-10"><Link to="/admin/combos/$id" params={{ id: c.id }}><Pencil /> Editar</Link></Button>
        </li>
      ))}</ul>
    </div>
  );
}
