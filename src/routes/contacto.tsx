import { createFileRoute } from "@tanstack/react-router";
import { InquiryForm } from "@/components/site/forms";
import { ContactDetails, PageIntro } from "@/components/site/shared";
import { catalogQuery } from "@/data/catalog";
import { useT } from "@/data/site-content";
import { seoPage } from "@/lib/seo";

export const Route = createFileRoute("/contacto")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: ({ loaderData }) => seoPage(loaderData?.content, "contact"),
  component: Contact,
});

function Contact() {
  const t = useT();
  return (
    <main>
      <PageIntro title={t("contact.title")} description={t("contact.description")} />
      <section className="container form-layout">
        <div>
          <h2>{t("contact.heading")}</h2>
          <ContactDetails />
        </div>
        <InquiryForm kind="contacto" />
      </section>
    </main>
  );
}
