import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/site/shared";
import { seo } from "@/lib/seo";
import detail from "@/assets/hair-detail.jpg";
export const Route = createFileRoute("/nosotros")({ head: () => seo("Nosotros", "Conocé Cosmetilook PY y nuestra propuesta de cuidado capilar profesional en Paraguay."), component: () => <main><PageIntro title="Sobre Cosmetilook" description="Distribuidor oficial de Iyosei en Paraguay"/><section className="editorial-band about-band"><div className="editorial-image"><img src={detail} alt="Cabello brillante y saludable" loading="lazy" width="912" height="1104"/></div><div className="editorial-content"><h2>Quiénes somos</h2><p>Somos distribuidores oficiales de Iyosei en Paraguay. Vendemos a clientas, revendedores y peluquerías, y atendemos cada pedido de forma directa por WhatsApp.</p><p>Trabajamos desde un depósito en Villa Elisa y hacemos envíos en el día a zonas cercanas.</p><Button asChild variant="link" className="text-link"><Link to="/productos">Ver productos <ArrowUpRight size={16}/></Link></Button></div></section></main> });
