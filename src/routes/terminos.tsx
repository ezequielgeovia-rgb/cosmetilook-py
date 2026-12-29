import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/site/shared";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/terminos")({
  head: () => seo("Términos y condiciones", "Condiciones de uso del sitio de Cosmetilook PY."),
  component: Terms,
});

function Terms() {
  return (
    <main>
      <PageIntro title="Términos y condiciones" />
      <div className="container legal-copy">
        <h2>Información de productos</h2>
        <p>
          La información de los productos proviene del Vademécum IYOSEI Hair Care 2026. Las imágenes son ilustrativas del
          envase y la disponibilidad puede variar.
        </p>
        <h2>Pedidos y consultas</h2>
        <p>
          El sitio no procesa compras ni pagos. Los pedidos y las consultas se envían por WhatsApp, y ahí confirmamos
          precios, disponibilidad y entrega.
        </p>
      </div>
    </main>
  );
}
