import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { areaCls, Card, fail, Field, gs, ImagePicker, inputCls, PageHead, removeMediaByUrl, slugify, STATUS_OPTIONS, toNum, useRefresh } from "@/components/admin/kit";

export const Route = createFileRoute("/_authenticated/admin/combos/$id")({ component: ComboEditor });

type Item = { product_id: string; quantity: number };

function ComboEditor() {
  const { id: paramId } = Route.useParams();
  const [createdId, setCreatedId] = useState<string | null>(null);
  const id = createdId ?? paramId;
  const isNew = id === "nuevo";
  const navigate = useNavigate();
  const refresh = useRefresh();
  const [f, setF] = useState({ name: "", description: "", image_url: null as string | null, combo_price: "", status: "available", visible: true, sort_order: "0" });
  const [items, setItems] = useState<Item[]>([]);
  const [q, setQ] = useState("");
  const products = useQuery({ queryKey: ["admin", "products-lite"], queryFn: async () => (await supabase.from("products").select("id,name,presentation,price").is("deleted_at", null).order("name")).data ?? [] });
  const combo = useQuery({ queryKey: ["admin", "combo", id], enabled: !isNew, queryFn: async () => {
    const { data, error } = await supabase.from("combos").select("*, combo_items(product_id,quantity)").eq("id", id).single();
    if (error) throw error; return data;
  } });
  useEffect(() => {
    const c = combo.data; if (!c) return;
    setF({ name: c.name, description: c.description, image_url: c.image_url, combo_price: c.combo_price == null ? "" : String(c.combo_price), status: c.status, visible: c.visible, sort_order: String(c.sort_order) });
    setItems(c.combo_items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })));
  }, [combo.data]);

  const byId = new Map((products.data ?? []).map((p) => [p.id, p]));
  const allPriced = items.length > 0 && items.every((i) => byId.get(i.product_id)?.price != null);
  const normal = allPriced ? items.reduce((s, i) => s + Number(byId.get(i.product_id)!.price) * i.quantity, 0) : null;
  const price = toNum(f.combo_price);
  const results = q ? (products.data ?? []).filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) && !items.some((i) => i.product_id === p.id)).slice(0, 8) : [];

  async function save() {
    if (!f.name.trim()) return toast.error("El nombre es obligatorio.");
    const row = { name: f.name.trim(), slug: slugify(f.name), description: f.description, image_url: f.image_url, combo_price: price, status: f.status, visible: f.visible, sort_order: Number(f.sort_order || 0) };
    const res = isNew ? await supabase.from("combos").insert(row).select("id").single() : await supabase.from("combos").update(row).eq("id", id).select("id").single();
    if (res.error) return fail(res.error);
    const comboId = res.data.id;
    const oldImg = combo.data?.image_url;
    if (!isNew && oldImg && oldImg !== f.image_url) await removeMediaByUrl(oldImg);
    const del = await supabase.from("combo_items").delete().eq("combo_id", comboId);
    if (del.error) return fail(del.error);
    if (items.length) { const ins = await supabase.from("combo_items").insert(items.map((i) => ({ ...i, combo_id: comboId }))); if (ins.error) return fail(ins.error); }
    toast.success("Combo guardado"); refresh();
    if (isNew) { setCreatedId(comboId); navigate({ to: "/admin/combos/$id", params: { id: comboId }, replace: true }); }
  }
  async function remove() {
    const { error } = await supabase.from("combos").update({ deleted_at: new Date().toISOString(), visible: false }).eq("id", id);
    if (error) return fail(error); toast.success("Combo eliminado"); refresh(); navigate({ to: "/admin/combos" });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHead title={isNew ? "Nuevo combo" : "Editar combo"} back="/admin/combos" />
      <Card title="Datos del combo">
        <Field label="Nombre"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Ej. Combo Reparación Intensiva" /></Field>
        <Field label="Descripción"><textarea className={areaCls} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        <ImagePicker url={f.image_url} folder="combos" onChange={(u) => setF({ ...f, image_url: u })} />
      </Card>
      <Card title="Productos incluidos">
        <input className={inputCls} placeholder="Buscar producto para agregar..." value={q} onChange={(e) => setQ(e.target.value)} />
        {results.length > 0 && <ul className="divide-y rounded-md border">{results.map((p) => <li key={p.id}><button type="button" className="flex min-h-11 w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-muted" onClick={() => { setItems([...items, { product_id: p.id, quantity: 1 }]); setQ(""); }}><span>{p.name} {p.presentation}</span><span className="text-muted-foreground">{gs(p.price)}</span></button></li>)}</ul>}
        <ul className="space-y-2">{items.map((i, idx) => { const p = byId.get(i.product_id); return (
          <li key={i.product_id} className="flex items-center gap-2 rounded-md border p-2">
            <span className="min-w-0 flex-1 text-sm">{p?.name ?? "Producto"} <span className="text-muted-foreground">· {gs(p?.price)}</span></span>
            <input type="number" min={1} aria-label="Cantidad" className="h-10 w-16 rounded-md border px-2" value={i.quantity} onChange={(e) => setItems(items.map((x, j) => (j === idx ? { ...x, quantity: Math.max(1, Number(e.target.value)) } : x)))} />
            <Button variant="ghost" size="icon" className="size-10" aria-label="Quitar" onClick={() => setItems(items.filter((_, j) => j !== idx))}><X /></Button>
          </li>); })}</ul>
      </Card>
      <Card title="Precio y publicación">
        <p className="text-sm">Precio individual total: <strong>{normal == null ? "— (cargá el precio de cada producto)" : gs(normal)}</strong></p>
        <Field label="Precio del combo (Gs.)"><input className={inputCls} inputMode="numeric" value={f.combo_price} onChange={(e) => setF({ ...f, combo_price: e.target.value })} /></Field>
        {normal != null && price != null && normal > price && <p className="font-medium text-primary">AHORRÁ {gs(normal - price)} ({Math.round(((normal - price) / normal) * 100)}%)</p>}
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Estado"><select className={inputCls} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>{STATUS_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
          <Field label="Visibilidad"><select className={inputCls} value={f.visible ? "1" : "0"} onChange={(e) => setF({ ...f, visible: e.target.value === "1" })}><option value="1">Visible</option><option value="0">Oculto</option></select></Field>
          <Field label="Orden"><input className={inputCls} inputMode="numeric" value={f.sort_order} onChange={(e) => setF({ ...f, sort_order: e.target.value })} /></Field>
        </div>
      </Card>
      <div className="flex flex-wrap gap-2">
        <Button className="h-12 flex-1" onClick={save}>Guardar</Button>
        <Button variant="outline" className="h-12" onClick={() => navigate({ to: "/admin/combos" })}>Cancelar</Button>
        {!isNew && <AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" className="h-12 text-destructive"><Trash2 /> Eliminar</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Seguro que querés eliminar este combo?</AlertDialogTitle></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={remove}>Eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>}
      </div>
    </div>
  );
}
