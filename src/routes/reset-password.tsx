import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Field, inputCls } from "@/components/admin/kit";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({ meta: [{ title: "Nueva contraseña | Cosmetilook PY" }, { name: "description", content: "Crear una nueva contraseña para el panel." }, { property: "og:title", content: "Nueva contraseña | Cosmetilook PY" }, { property: "og:description", content: "Crear una nueva contraseña." }, { name: "robots", content: "noindex" }] }),
  component: Reset,
});

function Reset() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const p1 = String(fd.get("p1")), p2 = String(fd.get("p2"));
    if (p1 !== p2) { toast.error("Las contraseñas no coinciden."); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: p1 });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Contraseña actualizada");
    navigate({ to: "/admin" });
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border bg-card p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Nueva contraseña</h1>
        <Field label="Nueva contraseña"><input name="p1" type="password" minLength={8} required className={inputCls} autoComplete="new-password" /></Field>
        <Field label="Repetir contraseña"><input name="p2" type="password" minLength={8} required className={inputCls} autoComplete="new-password" /></Field>
        <Button type="submit" className="h-12 w-full" disabled={busy}>Guardar contraseña</Button>
      </form>
    </main>
  );
}
