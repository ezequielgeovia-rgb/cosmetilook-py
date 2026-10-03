import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { openWhatsApp, WHATSAPP_NUMBER } from "@/services/whatsapp";
import { ArrowUpRight } from "lucide-react";
export function InquiryForm({ kind }: { kind: "contacto" | "distribuidores" }) {
  const [sent, setSent] = useState(false);
  const distributor = kind === "distribuidores";
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const text = `Hola IYOSEI PY, quiero hacer una consulta${distributor ? " sobre distribución" : ""}.\n\n${[...fd.entries()].map(([k,v]) => `${k}: ${v}`).join("\n")}`;
    openWhatsApp(text);
    setSent(true);
  }
  const fields = distributor ? ["Nombre", "Apellido", "Teléfono", "WhatsApp", "Email", "Ciudad", "Departamento", "Tipo de negocio"] : ["Nombre", "WhatsApp", "Email"];
  return <form className="inquiry-form" onSubmit={submit}><div className="form-grid">{fields.map(field => <label key={field}>{field}<input name={field} type={field === "Email" ? "email" : field === "WhatsApp" || field === "Teléfono" ? "tel" : "text"} required placeholder={field === "Tipo de negocio" ? "Ej. peluquería, distribuidora..." : `Tu ${field.toLowerCase()}`}/></label>)}</div><label>Mensaje<textarea name="Mensaje" required rows={5} placeholder="Contanos cómo podemos ayudarte..."/></label><Button type="submit" size="lg" className="form-submit">Preparar consulta <ArrowUpRight size={17}/></Button><p className="form-note">{WHATSAPP_NUMBER ? "Al continuar, se abrirá WhatsApp con tu mensaje preparado. Confirmá el envío allí." : "El número oficial aún no está configurado. Se abrirá WhatsApp con el mensaje preparado para que puedas elegir un contacto. La consulta no se envía automáticamente."}</p>{sent && <p role="status" className="form-status">Se abrió WhatsApp con tu mensaje. Elegí el destinatario y confirmá el envío allí.</p>}</form>;
}
