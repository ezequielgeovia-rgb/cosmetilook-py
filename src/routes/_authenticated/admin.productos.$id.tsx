import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Card, Toggle, adminImage, areaCls, fail, Field, ImagePicker, inputCls, MoveButtons, PageHead, removeMediaByUrl, slugify, STATUS_OPTIONS, toNum, uploadImage, useRefresh } from "@/components/admin/kit";

export const Route = createFileRoute("/_authenticated/admin/productos/$id")({ component: ProductEditor });

type Form = {
  name: string; slug: string; brand: string; category_id: string; line_id: string; description: string; benefits: string; active_ingredients: string;
  properties: string; hair_type: string; presentation: string; how_to_use: string; price: string; compare_at_price: string; discount_percent: string; is_offer: boolean;
  stock: string; low_stock_threshold: string; image_url: string | null; legacy_image: string | null; featured: boolean; featured_order: string; sort_order: string; status: string; visible: boolean;
};
const empty: Form = { name: "", slug: "", brand: "IYOSEI", category_id: "", line_id: "", description: "", benefits: "", active_ingredients: "", properties: "", hair_type: "", presentation: "", how_to_use: "", price: "", compare_at_price: "", discount_percent: "", is_offer: false, stock: "", low_stock_threshold: "3", image_url: null, legacy_image: null, featured: false, featured_order: "0", sort_order: "0", status: "available", visible: true };
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

function ProductEditor() {
  const { id: paramId } = Route.useParams();
  const [createdId, setCreatedId] = useState<string | null>(null);
  const id = createdId ?? paramId;
  const isNew = id === "nuevo";
  const navigate = useNavigate();
  const refresh = useRefresh();
  const [f, setF] = useState<Form>(empty);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));

  const opts = useQuery({ queryKey: ["admin", "options"], queryFn: async () => {
    const [c, l] = await Promise.all([supabase.from("categories").select("id,name").order("sort_order"), supabase.from("product_lines").select("id,name").order("sort_order")]);
    return { categories: c.data ?? [], lines: l.data ?? [] };
  } });
  const product = useQuery({ queryKey: ["admin", "product", id], enabled: !isNew, queryFn: async () => {
    const { data, error } = await supabase.from("products").select("*").eq("id", id).single();
    if (error) throw error; return data;
  } });
  const gallery = useQuery({ queryKey: ["admin", "gallery", id], enabled: !isNew, queryFn: async () => {
    const { data } = await supabase.from("product_images").select("id,url,sort_order").eq("product_id", id).order("sort_order"); return data ?? [];
  } });

  useEffect(() => {
    const p = product.data; if (!p) return;
    const str = (v: unknown) => (v == null ? "" : String(v));
    setF({ name: p.name, slug: p.slug, brand: p.brand, category_id: p.category_id ?? "", line_id: p.line_id ?? "", description: p.description, benefits: p.benefits.join("\n"), active_ingredients: p.active_ingredients.join("\n"), properties: p.properties.join("\n"), hair_type: p.hair_type.join("\n"), presentation: p.presentation, how_to_use: p.how_to_use, price: str(p.price), compare_at_price: str(p.compare_at_price), discount_percent: str(p.discount_percent), is_offer: p.is_offer, stock: str(p.stock), low_stock_threshold: str(p.low_stock_threshold), image_url: p.image_url, legacy_image: p.legacy_image, featured: p.featured, featured_order: str(p.featured_order), sort_order: str(p.sort_order), status: p.status, visible: p.visible });
  }, [product.data]);

  async function save(publish: boolean) {
    if (!f.name.trim()) return toast.error("El nombre es obligatorio.");
    setBusy(true);
    const disc = f.discount_percent.trim() === "" ? null : Number(f.discount_percent.replace(",", "."));
    const row = {
      name: f.name.trim(), slug: slugify(f.slug || f.name), brand: f.brand.trim(), category_id: f.category_id || null, line_id: f.line_id || null,
      description: f.description.trim(), benefits: lines(f.benefits), active_ingredients: lines(f.active_ingredients), properties: lines(f.properties), hair_type: lines(f.hair_type),
      presentation: f.presentation.trim(), how_to_use: f.how_to_use.trim(), price: toNum(f.price), compare_at_price: toNum(f.compare_at_price), discount_percent: disc, is_offer: f.is_offer,
      stock: f.stock.trim() === "" ? null : Number(f.stock), low_stock_threshold: Number(f.low_stock_threshold || 3), image_url: f.image_url, legacy_image: f.image_url ? f.legacy_image : f.legacy_image,
      featured: f.featured, featured_order: Number(f.featured_order || 0), sort_order: Number(f.sort_order || 0), status: f.status, visible: publish ? true : f.visible,
    };
    if (isNew && !row.sort_order) {
      const { data: last } = await supabase.from("products").select("sort_order").is("deleted_at", null).order("sort_order", { ascending: false }).limit(1).maybeSingle();
      row.sort_order = (last?.sort_order ?? 0) + 1;
    }
    const res = isNew ? await supabase.from("products").insert(row).select("id").single() : await supabase.from("products").update(row).eq("id", id).select("id").single();
    setBusy(false);
    if (res.error) return fail(res.error);
    const oldImg = product.data?.image_url;
    if (!isNew && oldImg && oldImg !== f.image_url) await removeMediaByUrl(oldImg);
    toast.success(publish ? "Guardado y publicado" : "Guardado");
    refresh();
    setSlugTouched(true);
    if (isNew) { setCreatedId(res.data.id); navigate({ to: "/admin/productos/$id", params: { id: res.data.id }, replace: true }); }
    else if (publish) set("visible", true);
  }
  async function softDelete() {
    const { error } = await supabase.from("products").update({ deleted_at: new Date().toISOString(), visible: false }).eq("id", id);
    if (error) return fail(error);
    toast.success("Producto eliminado"); refresh(); navigate({ to: "/admin/productos" });
  }
  async function addGallery(files: FileList | null) {
    if (!files?.length) return;
    try {
      const start = gallery.data?.length ?? 0;
      for (const [i, file] of [...files].entries()) {
        const url = await uploadImage(file, `products/${id}`);
        const { error } = await supabase.from("product_images").insert({ product_id: id, url, sort_order: start + i });
        if (error) throw error;
      }
      toast.success("Fotos agregadas"); refresh();
    } catch (e) { fail(e); }
  }
  async function moveImg(i: number, dir: -1 | 1) {
    const g = gallery.data ?? []; const a = g[i], b = g[i + dir]; if (!a || !b) return;
    await supabase.from("product_images").update({ sort_order: i + dir }).eq("id", a.id);
    await supabase.from("product_images").update({ sort_order: i }).eq("id", b.id);
    refresh();
  }
  async function removeImg(imgId: string) {
    const img = gallery.data?.find((g) => g.id === imgId);
    const { error } = await supabase.from("product_images").delete().eq("id", imgId);
    if (error) return fail(error);
    await removeMediaByUrl(img?.url); refresh();
  }

  if (!isNew && product.isLoading) return <p className="text-muted-foreground">Cargando…</p>;
  const mainImg = adminImage(f);
  const save$ = (n: number | null) => n;
  const priceN = save$(toNum(f.price)), compareN = save$(toNum(f.compare_at_price));

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(false); }} className="mx-auto max-w-3xl">
      <PageHead title={isNew ? "Nuevo producto" : "Editar producto"} back="/admin/productos">
        {!isNew && <a href={`/productos/${f.slug}`} target="_blank" rel="noopener noreferrer" className="text-sm underline">Ver en la web</a>}
      </PageHead>
      <div className="space-y-5">
        <Card title="Información">
          <Field label="Nombre"><input className={inputCls} value={f.name} required onChange={(e) => { set("name", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} /></Field>
          <Field label="Slug (dirección web)" hint={`/productos/${slugify(f.slug || f.name)}`}><input className={inputCls} value={f.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Categoría"><select className={inputCls} value={f.category_id} onChange={(e) => set("category_id", e.target.value)}><option value="">Sin categoría</option>{opts.data?.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
            <Field label="Línea"><select className={inputCls} value={f.line_id} onChange={(e) => set("line_id", e.target.value)}><option value="">Sin línea</option>{opts.data?.lines.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
            <Field label="Marca"><input className={inputCls} value={f.brand} onChange={(e) => set("brand", e.target.value)} /></Field>
            <Field label="Presentación"><input className={inputCls} value={f.presentation} onChange={(e) => set("presentation", e.target.value)} placeholder="Ej. 230 ml" /></Field>
          </div>
          <Field label="Descripción"><textarea className={areaCls} rows={5} value={f.description} onChange={(e) => set("description", e.target.value)} /></Field>
          <Field label="Beneficios / resultados" hint="Uno por línea."><textarea className={areaCls} value={f.benefits} onChange={(e) => set("benefits", e.target.value)} /></Field>
          <Field label="Activos" hint="Uno por línea."><textarea className={areaCls} value={f.active_ingredients} onChange={(e) => set("active_ingredients", e.target.value)} /></Field>
          <Field label="Propiedades" hint="Una por línea."><textarea className={areaCls} value={f.properties} onChange={(e) => set("properties", e.target.value)} /></Field>
          <Field label="Tipo de cabello / necesidad" hint="Uno por línea."><textarea className={areaCls} value={f.hair_type} onChange={(e) => set("hair_type", e.target.value)} /></Field>
          <Field label="Modo de uso"><textarea className={areaCls} value={f.how_to_use} onChange={(e) => set("how_to_use", e.target.value)} /></Field>
        </Card>

        <Card title="Precio, oferta y stock">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Precio actual (Gs.)" hint="Vacío = no se muestra precio."><input className={inputCls} inputMode="numeric" value={f.price} onChange={(e) => set("price", e.target.value)} /></Field>
            <Field label="Precio anterior (Gs.)" hint="Si es mayor al actual, se muestra como oferta."><input className={inputCls} inputMode="numeric" value={f.compare_at_price} onChange={(e) => set("compare_at_price", e.target.value)} /></Field>
            <Field label="Descuento % (opcional)" hint="Si no ponés precio actual, se calcula con el anterior."><input className={inputCls} inputMode="decimal" value={f.discount_percent} onChange={(e) => set("discount_percent", e.target.value)} /></Field>
            <Field label="Stock" hint="Solo para tu control. Para que la web diga sin stock, cambiá Estado (más abajo)."><input className={inputCls} inputMode="numeric" value={f.stock} onChange={(e) => set("stock", e.target.value)} /></Field>
            <Field label="Aviso de stock bajo desde"><input className={inputCls} inputMode="numeric" value={f.low_stock_threshold} onChange={(e) => set("low_stock_threshold", e.target.value)} /></Field>
          </div>
          <Toggle label="Mostrar etiqueta OFERTA" checked={f.is_offer} onChange={(v) => set("is_offer", v)} />
          {priceN != null && compareN != null && compareN > priceN && <p className="text-sm font-medium text-primary">Ahorro: Gs. {(compareN - priceN).toLocaleString("es-PY")}</p>}
        </Card>

        <Card title="Imágenes">
          <ImagePicker url={mainImg} folder="products" label="Subir imagen principal" onChange={(url) => setF((x) => ({ ...x, image_url: url, legacy_image: url ? x.legacy_image : null }))} />
          <p className="text-xs text-muted-foreground">La imagen principal se guarda al presionar Guardar.</p>
          <div>
            <p className="mb-2 text-sm font-medium">Galería</p>
            {isNew ? <p className="text-sm text-muted-foreground">Guardá el producto primero para agregar más fotos.</p> : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {gallery.data?.map((g, i) => (
                    <div key={g.id} className="rounded-lg border bg-background p-2">
                      <img src={g.url} alt="" className="aspect-square w-full object-contain" />
                      <div className="mt-2 flex justify-between"><MoveButtons onUp={() => moveImg(i, -1)} onDown={() => moveImg(i, 1)} disableUp={i === 0} disableDown={i === (gallery.data?.length ?? 0) - 1} /><Button type="button" variant="ghost" size="icon" className="size-10 text-destructive" onClick={() => removeImg(g.id)} aria-label="Eliminar foto"><X /></Button></div>
                    </div>
                  ))}
                </div>
                <label className="mt-3 inline-flex h-11 cursor-pointer items-center rounded-md border px-4 text-sm font-medium hover:bg-muted">+ Agregar fotos a la galería<input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { addGallery(e.target.files); e.target.value = ""; }} /></label>
              </>
            )}
          </div>
        </Card>

        <Card title="Publicación">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Estado"><select className={inputCls} value={f.status} onChange={(e) => set("status", e.target.value)}>{STATUS_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
            <Field label="Visibilidad"><select className={inputCls} value={f.visible ? "1" : "0"} onChange={(e) => set("visible", e.target.value === "1")}><option value="1">Visible</option><option value="0">Oculto</option></select></Field>
            <Field label="Orden de aparición" hint="Número menor = aparece antes."><input className={inputCls} inputMode="numeric" value={f.sort_order} onChange={(e) => set("sort_order", e.target.value)} /></Field>
            <Field label="Orden en destacados"><input className={inputCls} inputMode="numeric" value={f.featured_order} onChange={(e) => set("featured_order", e.target.value)} /></Field>
          </div>
          <Toggle label="Producto destacado (aparece en Inicio)" checked={f.featured} onChange={(v) => set("featured", v)} />
        </Card>
      </div>

      <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex flex-wrap gap-2 border-t bg-card/95 p-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border">
        <Button type="submit" className="h-12 flex-1" disabled={busy}>Guardar</Button>
        <Button type="button" variant="secondary" className="h-12 flex-1" disabled={busy} onClick={() => save(true)}>Guardar y publicar</Button>
        <Button type="button" variant="outline" className="h-12" onClick={() => navigate({ to: "/admin/productos" })}>Cancelar</Button>
        {!isNew && (
          <AlertDialog>
            <AlertDialogTrigger asChild><Button type="button" variant="ghost" className="h-12 text-destructive"><Trash2 /> Eliminar</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>¿Seguro que querés eliminar este producto?</AlertDialogTitle><AlertDialogDescription>Dejará de verse en la web y en el panel. Si fue un error, se puede recuperar pidiendo asistencia.</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={softDelete} className="bg-destructive text-destructive-foreground">Eliminar</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </form>
  );
}

