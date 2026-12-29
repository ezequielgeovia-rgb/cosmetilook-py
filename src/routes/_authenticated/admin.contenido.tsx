import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { toast } from "sonner";
import { ImagePlus, Loader2, RotateCcw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { areaCls, fail, inputCls, PageHead, uploadImage, useRefresh } from "@/components/admin/kit";
import { BODY_FONTS, HEADING_FONTS, googleFontsHref } from "@/data/fonts";
import { ACCENT_PRESETS, DEFAULT_ACCENT, MIN_ACCENT_CONTRAST, contrastOnHero, isHex } from "@/lib/color";
import { CONTENT_DEFAULTS, CONTENT_GROUPS, type ContentField } from "@/data/site-content";
import { splitHeadline } from "@/lib/headline";

export const Route = createFileRoute("/_authenticated/admin/contenido")({ component: ContentPage });

// La tabla site_content no está en los tipos generados todavía; se usa un cliente sin tipos.
const db = supabase as unknown as SupabaseClient;

const SETUP_SQL = `CREATE TABLE IF NOT EXISTS public.site_content (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.site_content TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_content TO authenticated;
GRANT ALL ON public.site_content TO service_role;
DROP POLICY IF EXISTS "public site content" ON public.site_content;
CREATE POLICY "public site content" ON public.site_content FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin insert site_content" ON public.site_content;
CREATE POLICY "admin insert site_content" ON public.site_content FOR INSERT TO authenticated WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin update site_content" ON public.site_content;
CREATE POLICY "admin update site_content" ON public.site_content FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin delete site_content" ON public.site_content;
CREATE POLICY "admin delete site_content" ON public.site_content FOR DELETE TO authenticated USING (public.is_admin());`;

const isMissingTable = (e: unknown) => {
  const m = e && typeof e === "object" ? (e as { message?: string; code?: string }) : {};
  return m.code === "42P01" || m.code === "PGRST205" || /site_content/.test(m.message ?? "");
};

function ContentPage() {
  const refresh = useRefresh();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const { data, error, isLoading } = useQuery({
    queryKey: ["admin", "site-content"],
    retry: false,
    queryFn: async () => {
      const { data, error } = await db.from("site_content").select("key,value");
      if (error) throw error;
      return Object.fromEntries(((data ?? []) as { key: string; value: string }[]).map((r) => [r.key, r.value])) as Record<string, string>;
    },
  });

  if (isLoading) return <p className="text-muted-foreground">Cargando…</p>;
  if (error) return isMissingTable(error) ? <Setup /> : <p className="text-destructive">No se pudo cargar: {(error as Error).message}</p>;

  const saved = data ?? {};
  const valueOf = (f: ContentField) => draft[f.key] ?? saved[f.key] ?? f.default;
  const changed = Object.keys(draft).filter((k) => draft[k] !== (saved[k] ?? CONTENT_DEFAULTS[k]));
  const set = (k: string, v: string) => setDraft((d) => ({ ...d, [k]: v }));
  // La vista previa del color muestra las palabras que de verdad se destacan en la portada.
  const current = (k: string) => draft[k] ?? saved[k] ?? CONTENT_DEFAULTS[k] ?? "";
  const accentSample = splitHeadline(current("home.hero.title") || (CONTENT_DEFAULTS["home.hero.title"] ?? ""), Number(current("home.hero.accent_words")) || 0)[1];

  async function save() {
    setSaving(true);
    try {
      const upserts: { key: string; value: string; updated_at: string }[] = [];
      const removals: string[] = [];
      for (const k of changed) {
        const v = draft[k] ?? "";
        if (!v.trim() || v === CONTENT_DEFAULTS[k]) { if (k in saved) removals.push(k); } // vuelve al original
        else upserts.push({ key: k, value: v, updated_at: new Date().toISOString() });
      }
      if (upserts.length) { const { error } = await db.from("site_content").upsert(upserts, { onConflict: "key" }); if (error) throw error; }
      if (removals.length) { const { error } = await db.from("site_content").delete().in("key", removals); if (error) throw error; }
      await refresh(); // primero llegan los datos nuevos: así los campos no muestran el texto viejo por un momento
      setDraft({});
      toast.success("Cambios guardados. En menos de un minuto se ven en la web (recargá la página).");
    } catch (e) { fail(e); } finally { setSaving(false); }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHead title="Textos y fotos" />
      <p className="text-sm text-muted-foreground">Cambiá los textos y las fotos de la web desde acá. Cada sección indica dónde se ve el cambio: Inicio y Nosotros tienen textos independientes, aunque hablen de lo mismo. Después de guardar, abrí esa página para comprobarlo. Lo que no toques queda como está. Con “Restaurar” volvés al original.</p>
      {CONTENT_GROUPS.map((g, i) => (
        <details key={g.id} open={i === 0} className="rounded-xl border bg-card">
          <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 px-4 py-3 text-base font-semibold">
            <span>{g.title}{g.fields.some((f) => changed.includes(f.key)) && <span className="ml-2 text-xs font-normal text-primary">• sin guardar</span>}</span>
          </summary>
          <div className="space-y-5 border-t p-4">
            {g.hint && <p className="text-sm text-muted-foreground">{g.hint}</p>}
            {g.fields.map((f) => {
              const v = valueOf(f);
              const edited = v !== f.default;
              return (
                <div key={f.key} className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-sm font-medium" htmlFor={f.key}>{f.label}</label>
                    {edited && <Button type="button" variant="ghost" className="h-9 gap-1 px-2 text-xs" onClick={() => { set(f.key, f.default); if (f.companion) set(f.companion, ""); }}><RotateCcw size={14} /> Restaurar</Button>}
                  </div>
                  {f.type === "color" ? <ColorField id={f.key} value={v} sample={accentSample} onChange={(u) => set(f.key, u)} />
                    : f.type === "choice" ? <ChoiceField id={f.key} value={v} options={f.options ?? []} onChange={(u) => set(f.key, u)} />
                    : f.type === "image" ? <ImageField value={v} cover={f.cover} onChange={(u) => set(f.key, u)} onCompanion={f.companion ? (u) => set(f.companion!, u) : undefined} />
                    : f.type === "textarea" ? <textarea id={f.key} className={areaCls} rows={3} value={v} onChange={(e) => set(f.key, e.target.value)} />
                    : <input id={f.key} className={inputCls} value={v} onChange={(e) => set(f.key, e.target.value)} />}
                </div>
              );
            })}
          </div>
        </details>
      ))}
      <div className="sticky bottom-3 z-10">
        <Button className="h-12 w-full shadow-lg" onClick={save} disabled={!changed.length || saving}>
          {saving ? <Loader2 className="animate-spin" /> : null}
          {changed.length ? `Guardar ${changed.length} ${changed.length === 1 ? "cambio" : "cambios"}` : "Sin cambios para guardar"}
        </Button>
      </div>
    </div>
  );
}

/** Lista desplegable; en las tipografías muestra cómo se ve la letra elegida antes de guardar. */
function ChoiceField({ id, value, options, onChange }: { id: string; value: string; options: { value: string; label: string; group?: string | undefined }[]; onChange: (v: string) => void }) {
  const groups = [...new Set(options.map((o) => o.group ?? ""))];
  const font = id.startsWith("font.") ? [...HEADING_FONTS, ...BODY_FONTS].find((f) => f.family === value) : undefined;
  useEffect(() => {
    if (!font) return;
    const linkId = `gf-${font.family.replace(/\s+/g, "-")}`;
    if (document.getElementById(linkId)) return;
    const link = document.createElement("link");
    link.id = linkId; link.rel = "stylesheet"; link.href = googleFontsHref([font]);
    document.head.appendChild(link);
  }, [font]);
  return (
    <div className="space-y-2">
      <select id={id} className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
        {groups.some(Boolean)
          ? groups.map((g) => <optgroup key={g} label={g}>{options.filter((o) => (o.group ?? "") === g).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</optgroup>)
          : options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {font && <p className="rounded-lg border bg-muted px-4 py-3 text-2xl" style={{ fontFamily: font.stack }}>Cuidado capilar profesional</p>}
    </div>
  );
}

/** Muestras de color + "Otro color"; avisa si el color elegido no se leería sobre la portada. */
function ColorField({ id, value, sample, onChange }: { id: string; value: string; sample: string; onChange: (v: string) => void }) {
  const valid = isHex(value);
  const ratio = valid ? contrastOnHero(value) : 0;
  const readable = valid && ratio >= MIN_ACCENT_CONTRAST;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {ACCENT_PRESETS.map((p) => (
          <button key={p.hex} type="button" title={p.name} aria-label={p.name} onClick={() => onChange(p.hex)}
            className={`size-11 rounded-full border-2 ${value.toLowerCase() === p.hex ? "border-foreground ring-2 ring-ring ring-offset-2" : "border-border"}`}
            style={{ background: p.hex }} />
        ))}
        <label className="flex h-11 cursor-pointer items-center gap-2 rounded-full border px-3 text-sm">
          <input id={id} type="color" value={valid ? value : DEFAULT_ACCENT} onChange={(e) => onChange(e.target.value)} className="size-6 cursor-pointer border-0 bg-transparent p-0" />
          Otro color
        </label>
      </div>
      <div className="flex items-center gap-3 rounded-lg px-4 py-3" style={{ background: "#2c1021" }}>
        {sample && <span className="text-2xl font-semibold" style={{ color: readable ? value : DEFAULT_ACCENT }}>{sample}</span>}
        <span className="text-xs" style={{ color: "#ffffffb3" }}>{sample ? "así se ve sobre la portada" : "Ahora no hay ninguna palabra destacada en el título."}</span>
      </div>
      <p className={`text-sm ${readable ? "text-muted-foreground" : "text-destructive"}`}>
        {readable ? `Se lee bien (contraste ${ratio.toFixed(1)}).` : "Con ese color casi no se lee: en la web se usará el rosa original. Elegí uno más claro."}
      </p>
    </div>
  );
}

function ImageField({ value, onChange, cover, onCompanion }: { value: string; onChange: (url: string) => void; cover?: [number, number] | undefined; onCompanion?: ((url: string) => void) | undefined }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className={`${cover ? "h-24 w-44" : "size-28"} overflow-hidden rounded-lg border bg-muted`}>{value ? <img src={value} alt="" className="size-full object-cover" /> : <span className="grid size-full place-items-center px-2 text-center text-xs text-muted-foreground">Sin foto</span>}</div>
      <div className="flex flex-col gap-2">
        <input ref={ref} type="file" accept="image/*" className="hidden" onChange={async (e) => {
          const f = e.target.files?.[0]; e.target.value = "";
          if (!f) return;
          setBusy(true);
          try {
            // La foto de portada se sube también en una versión liviana para celulares (carga más rápido).
            if (onCompanion) { const [big, small] = await Promise.all([uploadImage(f, "site"), uploadImage(f, "site", { maxSize: 800 })]); onChange(big); onCompanion(small); }
            else onChange(await uploadImage(f, "site", cover ? { cover } : undefined));
            toast.success("Foto subida. Tocá Guardar para publicarla.");
          } catch (err) { fail(err); } finally { setBusy(false); }
        }} />
        <Button type="button" variant="outline" className="h-11" onClick={() => ref.current?.click()} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />} {value ? "Cambiar foto" : "Subir foto"}
        </Button>
      </div>
    </div>
  );
}

function Setup() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHead title="Textos y fotos" />
      <div className="space-y-3 rounded-xl border bg-card p-4">
        <h2 className="text-lg font-semibold">Falta un paso único de configuración</h2>
        <p className="text-sm text-muted-foreground">Para guardar los textos hace falta crear una tabla en la base de datos. Se hace una sola vez: copiá el código de abajo, pegalo en el chat de Lovable y escribí “ejecutá esta migración SQL tal cual”. Después recargá esta página.</p>
        <pre className="max-h-64 overflow-auto rounded-lg bg-muted p-3 text-xs">{SETUP_SQL}</pre>
        <Button className="h-11" onClick={() => { void navigator.clipboard.writeText(SETUP_SQL); toast.success("Código copiado"); }}>Copiar código</Button>
      </div>
    </div>
  );
}
