import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ChevronDown, ChevronUp, ImagePlus, Loader2 } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { productImage } from "@/data/product-images";

export const STATUS_OPTIONS = [
  ["available", "Disponible"],
  ["coming_soon", "Próximamente"],
  ["out_of_stock", "Sin stock"],
] as const;

export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const adminImage = (p: { image_url: string | null; legacy_image?: string | null }) =>
  p.image_url || (p.legacy_image ? productImage(p.legacy_image) : null);

export const toNum = (v: string) => (v.trim() === "" ? null : Number(v.replace(/\D/g, "")));
export const gs = (n: number | null | undefined) => (n == null ? "Sin precio" : `Gs. ${Math.round(Number(n)).toLocaleString("es-PY")}`);

/** Refresca el panel y la web pública después de guardar. */
export function useRefresh() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries();
}

export function fail(e: unknown) {
  const msg = e && typeof e === "object" && "message" in e ? String((e as { message: string }).message) : "Ocurrió un error";
  toast.error(msg.includes("duplicate") ? "Ya existe un elemento con ese nombre o dirección (slug)." : msg);
}

/** Borra del almacenamiento el archivo de un enlace firmado viejo, para que deje de servir. */
export async function removeMediaByUrl(url: string | null | undefined) {
  const path = url?.match(/\/object\/sign\/media\/([^?]+)/)?.[1];
  if (path) await supabase.storage.from("media").remove([decodeURIComponent(path)]);
}

/** Achica la foto (máx. 1600 px, sin deformar) y la guarda en el almacenamiento privado. */
export async function uploadImage(file: File, folder: string, opts?: { cover?: [number, number]; maxSize?: number }): Promise<string> {
  let blob: Blob = file;
  let ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  if (file.type.startsWith("image/") && !file.type.includes("svg") && !file.type.includes("icon")) {
    const bmp = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    const toBlob = (type: string, q: number) => new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("No se pudo procesar la imagen"))), type, q));
    if (opts?.cover) {
      // Foto para compartir (WhatsApp, redes): JPEG recortado al centro, liviano para que siempre se muestre.
      const [w, h] = opts.cover;
      canvas.width = w; canvas.height = h;
      const s = Math.max(w / bmp.width, h / bmp.height);
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
      ctx.drawImage(bmp, (w - bmp.width * s) / 2, (h - bmp.height * s) / 2, bmp.width * s, bmp.height * s);
      blob = await toBlob("image/jpeg", 0.82);
      for (const q of [0.7, 0.6, 0.5]) { if (blob.size <= 300 * 1024) break; blob = await toBlob("image/jpeg", q); }
      ext = "jpg";
    } else {
      const scale = Math.min(1, (opts?.maxSize ?? 1600) / Math.max(bmp.width, bmp.height));
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      blob = await toBlob("image/webp", opts?.maxSize && opts.maxSize <= 900 ? 0.8 : 0.85);
      ext = "webp";
    }
  }
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, blob, { contentType: blob.type || file.type, upsert: false });
  if (error) throw error;
  const { data, error: e2 } = await supabase.storage.from("media").createSignedUrl(path, 60 * 60 * 24 * 365 * 20);
  if (e2 || !data) throw e2 ?? new Error("No se pudo obtener la dirección de la imagen");
  return data.signedUrl;
}

/** Sube un PDF tal cual (sin modificar) al almacenamiento privado. */
export async function uploadPdf(file: File, folder: string): Promise<string> {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) throw new Error("El archivo debe ser PDF");
  if (file.size > 45 * 1024 * 1024) throw new Error("El PDF es muy pesado (máximo 45 MB)");
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.pdf`;
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: "application/pdf", upsert: false });
  if (error) throw error;
  const { data, error: e2 } = await supabase.storage.from("media").createSignedUrl(path, 60 * 60 * 24 * 365 * 20);
  if (e2 || !data) throw e2 ?? new Error("No se pudo obtener la dirección del PDF");
  return data.signedUrl;
}

export function PdfPicker({ url, onChange, folder }: { url: string | null; onChange: (url: string | null) => void; folder: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      {url ? <a href={url} target="_blank" rel="noreferrer" className="text-sm font-medium underline">Ver catálogo actual</a> : <p className="text-sm text-muted-foreground">Todavía no hay catálogo cargado.</p>}
      <input ref={ref} type="file" accept="application/pdf,.pdf" className="hidden" onChange={async (e) => {
        const f = e.target.files?.[0]; e.target.value = "";
        if (!f) return;
        setBusy(true);
        try { onChange(await uploadPdf(f, folder)); toast.success("PDF subido. Tocá Guardar configuración."); } catch (err) { fail(err); } finally { setBusy(false); }
      }} />
      <Button type="button" variant="outline" className="h-11" onClick={() => ref.current?.click()} disabled={busy}>
        {busy ? <Loader2 className="animate-spin" /> : null} {busy ? "Subiendo…" : url ? "Reemplazar PDF" : "Subir catálogo PDF"}
      </Button>
      {url && <Button type="button" variant="ghost" className="h-9 text-destructive" onClick={() => onChange(null)}>Quitar catálogo</Button>}
    </div>
  );
}

export function ImagePicker({ url, onChange, folder, label = "Subir imagen" }: { url: string | null; onChange: (url: string | null) => void; folder: string; label?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex size-28 items-center justify-center overflow-hidden rounded-lg border bg-card">
        {url ? <img src={url} alt="" className="size-full object-contain" /> : <ImagePlus className="text-muted-foreground" />}
      </div>
      <div className="flex flex-col gap-2">
        <input ref={ref} type="file" accept="image/*" className="hidden" onChange={async (e) => {
          const f = e.target.files?.[0]; e.target.value = "";
          if (!f) return;
          setBusy(true);
          try { onChange(await uploadImage(f, folder)); toast.success("Imagen subida. Tocá Guardar para que quede."); } catch (err) { fail(err); } finally { setBusy(false); }
        }} />
        <Button type="button" variant="outline" className="h-11" onClick={() => ref.current?.click()} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />} {url ? "Cambiar imagen" : label}
        </Button>
        {url && <Button type="button" variant="ghost" className="h-9 text-destructive" onClick={() => onChange(null)}>Quitar imagen</Button>}
      </div>
    </div>
  );
}

export function PageHead({ title, back, children }: { title: string; back?: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        {back && <Button asChild variant="ghost" size="icon" aria-label="Volver"><Link to={back}><ArrowLeft /></Link></Button>}
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function MoveButtons({ onUp, onDown, disableUp, disableDown }: { onUp: () => void; onDown: () => void; disableUp?: boolean; disableDown?: boolean }) {
  return (
    <div className="flex gap-1">
      <Button type="button" variant="outline" size="icon" className="size-10" onClick={onUp} disabled={disableUp} aria-label="Subir"><ChevronUp /></Button>
      <Button type="button" variant="outline" size="icon" className="size-10" onClick={onDown} disabled={disableDown} aria-label="Bajar"><ChevronDown /></Button>
    </div>
  );
}

/** Intercambia el orden de dos filas. */
export async function swapOrder(table: "products" | "categories" | "product_lines" | "combos", a: { id: string; sort_order: number }, b: { id: string; sort_order: number }, field: "sort_order" | "featured_order" = "sort_order") {
  const av = a.sort_order === b.sort_order ? b.sort_order + 1 : b.sort_order;
  const r1 = await supabase.from(table).update({ [field]: av } as never).eq("id", a.id);
  const r2 = await supabase.from(table).update({ [field]: a.sort_order } as never).eq("id", b.id);
  if (r1.error || r2.error) throw r1.error || r2.error;
}

export const Field = ({ label, children, hint }: { label: string; children: ReactNode; hint?: string | undefined }) => (
  <label className="flex flex-col gap-1.5 text-sm font-medium">
    {label}
    {children}
    {hint && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}
  </label>
);
export const inputCls = "h-11 w-full rounded-md border border-input bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const areaCls = "min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm sm:p-5"><h2 className="font-semibold">{title}</h2>{children}</section>;
}
export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium"><input type="checkbox" className="size-5 accent-current" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}</label>;
}

export function useSignOut() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };
}

