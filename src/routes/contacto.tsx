import { createFileRoute } from "@tanstack/react-router";
import { InquiryForm } from "@/components/site/forms";
import { ContactDetails, PageIntro } from "@/components/site/shared";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/contacto")({ head: () => seo("Contacto", "Contactá a Cosmetilook PY en Paraguay para consultas sobre cuidado capilar."), component: () => <main><PageIntro title="Contacto" description="Escribinos por WhatsApp o dejá tu consulta acá"/><section className="container form-layout"><div><h2>Dónde encontrarnos</h2><ContactDetails/></div><InquiryForm kind="contacto"/></section></main> });
