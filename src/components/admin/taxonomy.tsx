import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Check, Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { fail, inputCls, MoveButtons, PageHead, slugify, swapOrder, useRefresh } from "./kit";

/** Administración de categorías o líneas (crear, renombrar, ocultar, ordenar, eliminar si no tiene productos). */
export function TaxonomyManager({ table, title, fk, singular }: { table: "categories" | "product_lines"; title: string; fk: "category_id" | "line_id"; singular: string }) {
  const refresh = useRefresh();
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({ name: "", description: "" });
  const { data = [] } = useQuery({
    queryKey: ["admin", table],
    queryFn: async () => {
      const [rows, prods] = await Promise.all([
        supabase.from(table).select("id,name,slug,description,visible,sort_order").order("sort_order"),
        supabase.from("products").select(`id,${fk}`).is("deleted_at", null),
      ]);
      if (rows.error) throw rows.error;
      const counts = new Map<string, number>();
      (prods.data as Record<string, string | null>[] | null)?.forEach((p) => { const k = p[fk]; if (k) counts.set(k, (counts.get(k) ?? 0) + 1); });
      return rows.data.map((r) => ({ ...r, count: counts.get(r.id) ?? 0 }));
    },
  });

  async function create() {
    if (!name.trim()) return;
    const { error } = await supabase.from(table).insert({ name: name.trim(), slug: slugify(name), sort_order: (data.at(-1)?.sort_order ?? 0) + 1 });
    if (error) return fail(error);
    setName(""); toast.success(`${singular} creada`); refresh();
  }
  async function patch(id: string, p: Record<string, unknown>, msg: string) {
    const { error } = await supabase.from(table).update(p as never).eq("id", id);
    if (error) return fail(error);
    toast.success(msg); refresh();
  }
  async function remove(id: string, count: number) {
    if (count > 0) return toast.error("No se puede eliminar: tiene productos asociados. Movelos a otra primero.");
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return fail(error);
    toast.success("Eliminada"); refresh();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title={title} />
      <div className="mb-5 flex gap-2">
        <input className={inputCls} placeholder={`Nueva ${singular.toLowerCase()}...`} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && create()} />
        <Button className="h-11" onClick={create}><Plus /> Crear</Button>
      </div>
      <ul className="space-y-3">
        {data.map((r, i) => (
          <li key={r.id} className={`rounded-xl border bg-card p-3 ${r.visible ? "" : "opacity-70"}`}>
            {editing === r.id ? (
              <div className="space-y-2">
                <input className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} aria-label="Nombre" />
                <input className={inputCls} value={draft.description} placeholder={table === "categories" ? "Descripción corta" : "Descripción (no se muestra en la web)"} onChange={(e) => setDraft({ ...draft, description: e.target.value })} aria-label="Descripción" />
                <div className="flex gap-2"><Button className="h-10" onClick={async () => { await patch(r.id, { name: draft.name.trim(), slug: slugify(draft.name), description: draft.description }, "Guardado"); setEditing(null); }}><Check /> Guardar</Button><Button variant="outline" className="h-10" onClick={() => setEditing(null)}><X /> Cancelar</Button></div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <div className="min-w-0 flex-1"><p className="font-medium">{r.name} {!r.visible && <span className="ml-1 rounded bg-muted px-1.5 text-[11px]">OCULTA</span>}</p><p className="text-xs text-muted-foreground">{r.count} productos{r.description ? ` · ${r.description}` : ""}</p></div>
                <MoveButtons onUp={async () => { try { await swapOrder(table, r, data[i - 1]!); refresh(); } catch (e) { fail(e); } }} onDown={async () => { try { await swapOrder(table, r, data[i + 1]!); refresh(); } catch (e) { fail(e); } }} disableUp={i === 0} disableDown={i === data.length - 1} />
                <Button variant="outline" size="icon" className="size-10" aria-label={r.visible ? "Ocultar" : "Mostrar"} onClick={() => patch(r.id, { visible: !r.visible }, r.visible ? "Oculta" : "Visible")}>{r.visible ? <Eye /> : <EyeOff />}</Button>
                <Button variant="outline" size="icon" className="size-10" aria-label="Editar" onClick={() => { setEditing(r.id); setDraft({ name: r.name, description: r.description }); }}><Pencil /></Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="size-10 text-destructive" aria-label="Eliminar"><Trash2 /></Button></AlertDialogTrigger>
                  <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Seguro que querés eliminar "{r.name}"?</AlertDialogTitle></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => remove(r.id, r.count)}>Eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
                </AlertDialog>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
