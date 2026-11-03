import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { fail, PageHead, useRefresh } from "@/components/admin/kit";

export const Route = createFileRoute("/_authenticated/admin/consultas")({ component: Inquiries });

function Inquiries() {
  const refresh = useRefresh();
  const { data = [] } = useQuery({ queryKey: ["admin", "inquiries"], queryFn: async () => (await supabase.from("inquiries").select("*").order("created_at", { ascending: false }).limit(200)).data ?? [] });
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title="Pedidos / consultas" />
      <p className="mb-4 text-sm text-muted-foreground">Las consultas de los formularios de Contacto y Distribuidores quedan guardadas acá. Las ventas siguen por WhatsApp; el sistema está preparado para sumar pedidos más adelante.</p>
      {data.length === 0 && <p className="text-muted-foreground">Todavía no hay consultas.</p>}
      <ul className="space-y-3">{data.map((i) => (
        <li key={i.id} className="rounded-xl border bg-card p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">{i.name} <span className="text-xs text-muted-foreground uppercase">· {i.kind}</span></p>
            <select aria-label="Estado de la consulta" className="h-10 rounded-md border bg-background px-2 text-sm" value={i.status} onChange={async (e) => { const { error } = await supabase.from("inquiries").update({ status: e.target.value }).eq("id", i.id); if (error) fail(error); refresh(); }}>
              <option value="nueva">Nueva</option><option value="atendida">Atendida</option><option value="archivada">Archivada</option>
            </select>
          </div>
          <p className="text-xs text-muted-foreground">{new Date(i.created_at).toLocaleString("es-PY")} {i.city && `· ${i.city}`}</p>
          <p className="mt-2 text-sm whitespace-pre-line">{i.message}</p>
          <div className="mt-2 flex flex-wrap gap-3 text-sm">{i.phone && <a className="underline" href={`https://wa.me/${i.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp {i.phone}</a>}{i.email && <a className="underline" href={`mailto:${i.email}`}>{i.email}</a>}</div>
        </li>
      ))}</ul>
    </div>
  );
}
