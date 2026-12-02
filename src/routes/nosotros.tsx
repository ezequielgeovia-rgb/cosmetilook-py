import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/site/shared";
import { seo } from "@/lib/seo";
import detail from "@/assets/hair-detail.jpg";
export const Route = createFileRoute("/nosotros")({ head: () => seo("Nosotros", "Conocé Cosmetilook PY y nuestra propuesta de cuidado capilar profesional en Paraguay."), component: () => <main><PageIntro eyebrow="NUESTRA ESENCIA" title="Sobre Cosmetilook PY" description="Cuidado profesional para tu cabello."/><section className="editorial-band about-band"><div className="editorial-image"><img src={detail} alt="Cabello brillante y saludable" loading="lazy" width="912" height="1104"/></div><div className="editorial-content"><span className="eyebrow">HAIR CARE PARAGUAY</span><h2>Un cuidado que se siente.</h2><p>Cosmetilook PY acerca soluciones profesionales de cuidado capilar a Paraguay, ofreciendo productos pensados para cuidar, tratar y potenciar la belleza del cabello.</p><p>Este texto es provisional y podrá reemplazarse con la historia oficial de la marca.</p><Button asChild variant="link" className="text-link"><Link to="/productos">Explorar productos <ArrowUpRight size={16}/></Link></Button></div></section></main> });
