import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { areaCls, Card, fail, Field, ImagePicker, inputCls, PdfPicker, PageHead, useRefresh } from "@/components/admin/kit";

export const Route = createFileRoute("/_authenticated/admin/configuracion")({ component: SettingsPage });

const text = [
  ["company_name", "Nombre de la empresa"], ["trade_name", "Nombre comercial"], ["whatsapp_number", "WhatsApp (número con código de país, ej. 595987532151)"], ["whatsapp_display", "WhatsApp como se muestra (ej. +595 987 532151)"],
  ["instagram_user", "Instagram (usuario sin @)"], ["email", "Email"], ["address", "Dirección"], ["city", "Ciudad"], ["department", "Departamento"],
] as const;
const messages = [
  ["general_message", "Mensaje general de WhatsApp"], ["product_message", "Mensaje para productos (usá [PRODUCTO])"], ["soon_message", "Mensaje para productos Próximamente (usá [PRODUCTO])"], ["combo_message", "Mensaje para combos (usá [COMBO])"],
] as const;

// Campos que se guardan pero que la web no muestra: se avisa para que no parezca que el cambio se perdió.
const hints: Record<string, string> = {
  company_name: "Dato interno: no se muestra en la web.",
  address: "Por ahora no se muestra en la web.",
  city: "No se ve en la página; solo lo lee Google.",
  department: "No se ve en la página; solo lo lee Google.",
};

type S = Record<string, string | null>;

function SettingsPage() {
  const refresh = useRefresh();
  const { data } = useQuery({ queryKey: ["admin", "settings"], queryFn: async () => (await supabase.from("settings").select("*").eq("id", 1).maybeSingle()).data });
  const [s, setS] = useState<S>({});
  useEffect(() => { if (data) setS(data as unknown as S); }, [data]);
  const set = (k: string, v: string | null) => setS((x) => ({ ...x, [k]: v }));
  async function save() {
    const { id: _id, updated_at: _u, ...row } = s as S & { id?: unknown; updated_at?: unknown };
    const clean = { ...row, whatsapp_number: (row["whatsapp_number"] ?? "").replace(/\D/g, "") };
    const { error } = await supabase.from("settings").upsert({ id: 1, ...clean } as never);
    if (error) return fail(error);
    const oldPdf = (data as unknown as S | null)?.["catalog_pdf_url"] ?? null;
    const oldPath = oldPdf?.match(/\/object\/sign\/media\/([^?]+)/)?.[1];
    if (oldPdf && oldPdf !== s["catalog_pdf_url"] && oldPath) {
      await supabase.storage.from("media").remove([decodeURIComponent(oldPath)]);
    }
    toast.success("Configuración guardada"); refresh();
  }
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHead title="Configuración" />
      <Card title="Datos de la tienda">{text.map(([k, l]) => <Field key={k} label={l} hint={hints[k]}><input className={inputCls} value={s[k] ?? ""} onChange={(e) => set(k, e.target.value)} /></Field>)}
        <Field label="Texto de presentación" hint="No se muestra en la web. Para cambiar “Quiénes somos” andá a Textos y fotos."><textarea className={areaCls} value={s["about_text"] ?? ""} onChange={(e) => set("about_text", e.target.value)} /></Field>
      </Card>
      <Card title="Mensajes de WhatsApp">{messages.map(([k, l]) => <Field key={k} label={l}><textarea className={areaCls} rows={2} value={s[k] ?? ""} onChange={(e) => set(k, e.target.value)} /></Field>)}</Card>
      <Card title="Logo y favicon">
        <p className="text-sm font-medium">Logo (si no cargás uno, se usa el logo de texto actual)</p>
        <ImagePicker url={s["logo_url"] ?? null} folder="brand" onChange={(u) => set("logo_url", u)} />
        <p className="text-sm font-medium">Favicon (ícono de la pestaña)</p>
        <ImagePicker url={s["favicon_url"] ?? null} folder="brand" onChange={(u) => set("favicon_url", u)} />
      </Card>
      <Card title="Catálogo PDF (descarga pública)">
        <PdfPicker url={s["catalog_pdf_url"] ?? null} folder="catalogo" onChange={(u) => set("catalog_pdf_url", u)} />
      </Card>
      <Button className="h-12 w-full" onClick={save}>Guardar configuración</Button>
    </div>
  );
}
