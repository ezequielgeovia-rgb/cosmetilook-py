import { createFileRoute } from "@tanstack/react-router";
import { InquiryForm } from "@/components/site/forms";
import { PageIntro } from "@/components/site/shared";
import { catalogQuery } from "@/data/catalog";
import { useT } from "@/data/site-content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/distribuidores")({
  head: () => seo("Distribuidores", "Precios para peluquerías y revendedores de productos IYOSEI en Paraguay."),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  component: Distributors,
});

function Distributors() {
  const t = useT();
  return (
    <main>
      <PageIntro title={t("dist.title")} description={t("dist.description")} />
      <section className="container form-layout">
        <div>
          <h2>{t("dist.heading")}</h2>
          <p>{t("dist.text")}</p>
          <p className="form-caveat">{t("dist.note")}</p>
        </div>
        <InquiryForm kind="distribuidores" />
      </section>
    </main>
  );
}
