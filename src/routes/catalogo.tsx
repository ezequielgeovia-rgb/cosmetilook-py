import { useSettings } from "@/data/catalog";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageIntro, WhatsAppLink } from "@/components/site/shared";
import { seo } from "@/lib/seo";
import still from "@/assets/product-still.jpg";
export const Route = createFileRoute("/catalogo")({ head: () => seo("Catálogo", "Conocé el catálogo de cuidado capilar de IYOSEI PY.", "/catalogo"), component: CatalogPage });
function CatalogPage() { return <main><PageIntro eyebrow="LA COLECCIÓN" title="Catálogo IYOSEI PY" description="Un espacio para descubrir nuestras categorías y encontrar el cuidado que buscás."/><section className="container catalog-feature"><div className="catalog-visual"><img src={still} alt="Envases ilustrativos de cuidado capilar sin marca" loading="lazy" width="1008" height="1200"/><span>CATÁLOGO 2026</span></div><div className="catalog-feature-copy"><span className="eyebrow">EXPLORÁ A TU RITMO</span><h2>Todo el cuidado, en un solo lugar.</h2><p>Recorré todos nuestros productos con sus fichas, activos y modo de empleo.</p><Button asChild size="lg"><Link to="/productos">Ver catálogo online <ArrowUpRight size={17}/></Link></Button><PdfBlock/></div></section><section className="professional-band"><div className="container professional-inner"><div><span className="eyebrow">ESTAMOS PARA AYUDARTE</span><h2>¿Querés asesoramiento?</h2><p>Consultanos sobre nuestros productos y encontrá la opción ideal para vos.</p></div><WhatsAppLink variant="secondary" className="large-wa">Consultar por WhatsApp</WhatsAppLink></div></section></main> }

function PdfBlock() {
  const url = useSettings().catalog_pdf_url;
  return <div className="pdf-placeholder"><Download size={19}/><div>{url
    ? <><Button variant="link" asChild className="pdf-download"><a href={url} download="Catalogo-IYOSEI-PY.pdf" target="_blank" rel="noreferrer">Descargar catálogo PDF</a></Button><span>Descarga gratuita.</span></>
    : <><Button variant="link" disabled className="pdf-download">Descargar catálogo PDF</Button><span>Disponible cuando se cargue el archivo oficial.</span></>}</div></div>;
}
