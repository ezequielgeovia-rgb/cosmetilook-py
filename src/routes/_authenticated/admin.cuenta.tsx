import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, Field, inputCls, PageHead } from "@/components/admin/kit";
import { useSignOut } from "./admin";

export const Route = createFileRoute("/_authenticated/admin/cuenta")({ component: Account });

function Account() {
  const { user } = Route.useRouteContext();
  const signOut = useSignOut();
  const [busy, setBusy] = useState(false);
  async function change(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const current = String(fd.get("current")), p1 = String(fd.get("p1")), p2 = String(fd.get("p2"));
    if (p1 !== p2) return toast.error("Las contraseñas nuevas no coinciden.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: p1, current_password: current } as never);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Contraseña actualizada"); e.currentTarget.reset();
  }
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <PageHead title="Mi cuenta" />
      <Card title="Sesión"><p className="text-sm">Ingresaste como <strong>{user.email}</strong></p><Button variant="outline" className="h-11" onClick={signOut}>Cerrar sesión</Button></Card>
      <form onSubmit={change}><Card title="Cambiar contraseña">
        <Field label="Contraseña actual"><input name="current" type="password" required className={inputCls} autoComplete="current-password" /></Field>
        <Field label="Nueva contraseña"><input name="p1" type="password" minLength={8} required className={inputCls} autoComplete="new-password" /></Field>
        <Field label="Repetir nueva contraseña"><input name="p2" type="password" minLength={8} required className={inputCls} autoComplete="new-password" /></Field>
        <Button type="submit" className="h-11" disabled={busy}>Guardar contraseña</Button>
      </Card></form>
    </div>
  );
}
