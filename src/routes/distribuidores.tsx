import { createFileRoute } from "@tanstack/react-router";
import { InquiryForm } from "@/components/site/forms";
import { PageIntro } from "@/components/site/shared";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/distribuidores")({ head: () => seo("Distribuidores", "Consultá sobre oportunidades para profesionales y distribución de IYOSEI PY en Paraguay.", "/distribuidores"), component: () => <main><PageIntro eyebrow="PARA PROFESIONALES" title="Crezcamos juntos" description="¿Querés comercializar IYOSEI PY? Contanos sobre tu negocio y conversemos."/><section className="container form-layout"><div><span className="eyebrow">HABLEMOS</span><h2>Una oportunidad para conectar.</h2><p>¿Sos profesional de la peluquería? Conocé nuestras opciones para profesionales y distribución.</p><p className="form-caveat">Completá tus datos y prepararemos tu consulta para enviarla por WhatsApp.</p></div><InquiryForm kind="distribuidores"/></section></main> });
