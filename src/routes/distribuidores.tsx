import { createFileRoute } from "@tanstack/react-router";
import { InquiryForm } from "@/components/site/forms";
import { PageIntro } from "@/components/site/shared";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/distribuidores")({ head: () => seo("Distribuidores", "Consultá sobre oportunidades para profesionales y distribución de Cosmetilook PY en Paraguay."), component: () => <main><PageIntro title="Precios para peluquerías y revendedores" description="Contanos sobre tu negocio y te respondemos por WhatsApp"/><section className="container form-layout"><div><h2>Consultá por tu negocio</h2><p>Si tenés una peluquería o revendés productos de cuidado capilar, dejanos tus datos.</p><p className="form-caveat">Completá tus datos y prepararemos tu consulta para enviarla por WhatsApp.</p></div><InquiryForm kind="distribuidores"/></section></main> });
