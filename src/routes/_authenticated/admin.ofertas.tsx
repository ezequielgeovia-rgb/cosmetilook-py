import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { fail, gs, inputCls, PageHead, toNum, useRefresh } from "@/components/admin/kit";

export const Route = createFileRoute("/_authenticated/admin/ofertas")({ component: Offers });

type P = { id: string; name: string; presentation: string; price: number | null; compare_at_price: number | null; discount_percent: number | null; is_offer: boolean };

function Offers() {
  const [q, setQ] = useState("");
  const { data = [] } = useQuery({ queryKey: ["admin", "offers"], queryFn: async () => (await supabase.from("products").select("id,name,presentation,price,compare_at_price,discount_percent,is_offer").is("deleted_at", null).order("name")).data as P[] ?? [] });
  const active = data.filter((p) => p.is_offer || (p.compare_at_price != null && p.price != null && Number(p.compare_at_price) > Number(p.price)));
  const found = q ? data.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) && !active.includes(p)).slice(0, 10) : [];
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title="Ofertas" />
      <p className="mb-3 text-sm text-muted-foreground">Cargá el precio anterior y el precio actual (o un % de descuento). La web muestra la etiqueta OFERTA y el ahorro.</p>
      <input className={`${inputCls} mb-3`} placeholder="Buscar producto para crear una oferta..." value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="space-y-3">{found.map((p) => <OfferRow key={p.id} p={p} />)}</div>
      <h2 className="mt-6 mb-3 font-semibold">Ofertas activas ({active.length})</h2>
      <div className="space-y-3">{active.map((p) => <OfferRow key={p.id} p={p} />)}</div>
    </div>
  );
}

function OfferRow({ p }: { p: P }) {
  const refresh = useRefresh();
  const [prev, setPrev] = useState(p.compare_at_price == null ? "" : String(p.compare_at_price));
  const [now, setNow] = useState(p.price == null ? "" : String(p.price));
  const [pct, setPct] = useState(p.discount_percent == null ? "" : String(p.discount_percent));
  const prevN = toNum(prev); const pctN = pct.trim() ? Number(pct.replace(",", ".")) : null;
  const nowN = toNum(now) ?? (prevN != null && pctN ? Math.round(prevN * (1 - pctN / 100)) : null);
  async function save(on: boolean) {
    const { error } = await supabase.from("products").update(on ? { compare_at_price: prevN, price: nowN, discount_percent: pctN, is_offer: true } : { is_offer: false, compare_at_price: null, discount_percent: null }).eq("id", p.id);
    if (error) return fail(error); toast.success(on ? "Oferta guardada" : "Oferta quitada"); refresh();
  }
  return (
    <div className="rounded-xl border bg-card p-3">
      <p className="mb-2 font-medium">{p.name} <span className="text-muted-foreground">{p.presentation}</span></p>
      <div className="grid grid-cols-3 gap-2">
        <input className={inputCls} inputMode="numeric" placeholder="Precio anterior" aria-label="Precio anterior" value={prev} onChange={(e) => setPrev(e.target.value)} />
        <input className={inputCls} inputMode="numeric" placeholder="Precio actual" aria-label="Precio actual" value={now} onChange={(e) => setNow(e.target.value)} />
        <input className={inputCls} inputMode="decimal" placeholder="% desc." aria-label="Porcentaje de descuento" value={pct} onChange={(e) => setPct(e.target.value)} />
      </div>
      {prevN != null && nowN != null && prevN > nowN && <p className="mt-2 text-sm text-primary">Precio final {gs(nowN)} · Ahorro {gs(prevN - nowN)}</p>}
      <div className="mt-2 flex gap-2"><Button className="h-10" onClick={() => save(true)}>Guardar oferta</Button>{p.is_offer || p.compare_at_price != null ? <Button variant="outline" className="h-10" onClick={() => save(false)}>Quitar oferta</Button> : null}</div>
    </div>
  );
}
