import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { openWhatsApp } from "@/services/whatsapp";
import { useSettings } from "@/data/catalog";
import { supabase } from "@/integrations/supabase/client";
import { ArrowUpRight } from "lucide-react";

export function InquiryForm({ kind }: { kind: "contacto" | "distribuidores" }) {
  const [sent, setSent] = useState(false);
  const s = useSettings();
  const distributor = kind === "distribuidores";
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const entries = [...fd.entries()].map(([k, v]) => [k, String(v)] as const);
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
  const fields = distributor ? ["Nombre", "Apellido", "Teléfono", "WhatsApp", "Email", "Ciudad", "Departamento", "Tipo de negocio"] : ["Nombre", "WhatsApp", "Email"];
  return <form className="inquiry-form" onSubmit={submit}><div className="form-grid">{fields.map(field => <label key={field}>{field}<input name={field} type={field === "Email" ? "email" : field === "WhatsApp" || field === "Teléfono" ? "tel" : "text"} required placeholder={field === "Tipo de negocio" ? "Ej. peluquería, distribuidora..." : `Tu ${field.toLowerCase()}`}/></label>)}</div><label>Mensaje<textarea name="Mensaje" required rows={5} placeholder="Contanos cómo podemos ayudarte..."/></label><Button type="submit" size="lg" className="form-submit">Enviar consulta <ArrowUpRight size={17}/></Button><p className="form-note">Al continuar, se abrirá WhatsApp con tu mensaje preparado. Confirmá el envío allí.</p>{sent && <p role="status" className="form-status">Recibimos tu consulta y se abrió WhatsApp con tu mensaje. Confirmá el envío allí.</p>}</form>;
}
