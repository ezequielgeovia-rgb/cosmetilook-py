import { useSettings } from "@/data/catalog";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageIntro, WhatsAppLink } from "@/components/site/shared";
import { seo } from "@/lib/seo";
import still from "@/assets/product-still.jpg";
export const Route = createFileRoute("/catalogo")({ head: () => seo("Catálogo", "Conocé el catálogo de cuidado capilar de Cosmetilook PY."), component: CatalogPage });
function CatalogPage() { return <main><PageIntro title="Catálogo" description="Los productos Iyosei con su ficha, activos y modo de empleo"/><section className="container catalog-feature"><div className="catalog-visual"><img src={still} alt="Envases ilustrativos de cuidado capilar sin marca" loading="lazy" width="1008" height="1200"/><span>Catálogo 2026</span></div><div className="catalog-feature-copy"><h2>Catálogo online</h2><p>Recorré todos los productos con sus fichas, activos y modo de empleo.</p><Button asChild size="lg"><Link to="/productos">Ver productos</Link></Button><PdfBlock/></div></section><section className="professional-band"><div className="container professional-inner"><div><h2>¿Tenés dudas sobre un producto?</h2><p>Escribinos por WhatsApp y te ayudamos a elegir.</p></div><WhatsAppLink className="large-wa">Consultar por WhatsApp</WhatsAppLink></div></section></main> }

function PdfBlock() {
  const url = useSettings().catalog_pdf_url;
  return <div className="pdf-placeholder"><Download size={19}/><div>{url
    ? <><Button variant="link" asChild className="pdf-download"><a href={url} download="Catalogo-IYOSEI-PY.pdf" target="_blank" rel="noreferrer">Descargar catálogo PDF</a></Button><span>Descarga gratuita.</span></>
    : <><Button variant="link" disabled className="pdf-download">Descargar catálogo PDF</Button><span>El PDF todavía no está disponible</span></>}</div></div>;
}
