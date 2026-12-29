import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { openWhatsApp } from "@/services/whatsapp";
import { useSettings } from "@/data/catalog";
import { supabase } from "@/integrations/supabase/client";
import { ArrowUpRight } from "lucide-react";

const AUTOCOMPLETE: Record<string, string> = { Nombre: "name", WhatsApp: "tel", Email: "email", Ciudad: "address-level2", "Tipo de negocio": "off" };
const PLACEHOLDERS: Record<string, string> = { Nombre: "Ej. María González", WhatsApp: "Ej. 0981 123 456", Email: "Ej. maria@correo.com", Ciudad: "Ej. Villa Elisa", "Tipo de negocio": "Ej. peluquería, reventa…" };

export function InquiryForm({ kind }: { kind: "contacto" | "distribuidores" }) {
  const [sent, setSent] = useState(false);
  const s = useSettings();
  const distributor = kind === "distribuidores";
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const entries = [...fd.entries()].map(([k, v]) => [k, String(v).trim()] as const).filter(([, v]) => v !== "");
    const get = (k: string) => (fd.get(k) as string | null)?.trim() ?? "";
    const text = `Hola Cosmetilook PY, quiero hacer una consulta${distributor ? " sobre distribución" : ""}.\n\n${entries.map(([k, v]) => `${k}: ${v}`).join("\n")}`;
    openWhatsApp(s.whatsapp_number, text);
    // También queda registrada en el panel (Pedidos / Consultas).
    void supabase.from("inquiries").insert({
      kind, name: `${get("Nombre")} ${get("Apellido")}`.trim().slice(0, 200) || "Sin nombre",
      phone: (get("WhatsApp") || get("Teléfono")).slice(0, 60), email: get("Email").slice(0, 200),
      city: get("Ciudad").slice(0, 120), message: get("Mensaje").slice(0, 4000), details: Object.fromEntries(entries),
    });
    setSent(true);
  }
  const fields = distributor ? ["Nombre", "WhatsApp", "Ciudad", "Tipo de negocio", "Email"] : ["Nombre", "WhatsApp", "Email"];
  return <form className="inquiry-form" onSubmit={submit}>
    <p className="form-note">Solo necesitamos tu nombre{distributor ? ", WhatsApp y ciudad" : " y WhatsApp"} para conversar. Los demás datos son opcionales.</p>
    <div className="form-grid">{fields.map(field => {
      const required = field === "Nombre" || field === "WhatsApp" || field === "Ciudad";
      return <label key={field}>{field}{!required && " (opcional)"}<input name={field} type={field === "Email" ? "email" : field === "WhatsApp" ? "tel" : "text"} autoComplete={AUTOCOMPLETE[field]} spellCheck={field === "Email" ? false : undefined} required={required} maxLength={field === "WhatsApp" ? 60 : field === "Ciudad" ? 120 : 200} placeholder={PLACEHOLDERS[field]}/></label>;
    })}</div>
    <label>Mensaje (opcional)<textarea name="Mensaje" maxLength={4000} rows={3} placeholder="Ej. busco un protector térmico…"/></label>
    <Button type="submit" size="lg" className="form-submit">Enviar consulta <ArrowUpRight size={17}/></Button>
    <p className="form-note">Al continuar, se abrirá WhatsApp con tu mensaje preparado. Confirmá el envío allí.</p>
    {sent && <p role="status" className="form-status">Se preparó tu consulta para WhatsApp. Confirmá el envío allí.</p>}
  </form>;
}
