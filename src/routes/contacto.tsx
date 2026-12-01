import { createFileRoute } from "@tanstack/react-router";
import { InquiryForm } from "@/components/site/forms";
import { ContactDetails, PageIntro } from "@/components/site/shared";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/contacto")({ head: () => seo("Contacto", "Contactá a IYOSEI PY en Paraguay para consultas sobre cuidado capilar.", "/contacto"), component: () => <main><PageIntro eyebrow="ESTAMOS CERCA" title="Hablemos de tu cabello" description="¿Tenés una consulta? Nos encantará escucharte."/><section className="container form-layout"><div><span className="eyebrow">IYOSEI PY · PARAGUAY</span><h2>Empezá la conversación.</h2><p>Estamos para ayudarte a encontrar el cuidado ideal para vos.</p><ContactDetails/></div><InquiryForm kind="contacto"/></section></main> });
