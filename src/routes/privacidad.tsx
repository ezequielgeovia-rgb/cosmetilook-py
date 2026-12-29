import { createFileRoute } from "@tanstack/react-router";
import { ContactDetails, PageIntro } from "@/components/site/shared";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/privacidad")({
  head: () => seo("Política de privacidad", "Qué datos guarda Cosmetilook PY cuando hacés una consulta o armás un pedido."),
  component: Privacy,
});

function Privacy() {
  return (
    <main>
      <PageIntro title="Política de privacidad" />
      <div className="container legal-copy">
        <h2>Consultas</h2>
        <p>
          Cuando enviás el formulario de Contacto o de Distribuidores, guardamos lo que escribiste (nombre, WhatsApp y, si
          los completás, email, ciudad, tipo de negocio y mensaje) para poder responderte.
        </p>
        <p>
          La consulta queda guardada al tocar «Enviar consulta», aunque después no envíes el mensaje en WhatsApp. El
          mensaje de WhatsApp se envía solo si vos lo confirmás, según las políticas de WhatsApp.
        </p>
        <h2>Tu pedido</h2>
        <p>La lista de productos que armás se guarda en tu navegador. La recibimos solo si la enviás por WhatsApp.</p>
        <h2>Tus datos</h2>
        <p>Para consultar, corregir o eliminar tus datos, escribinos:</p>
        <ContactDetails />
      </div>
    </main>
  );
}
