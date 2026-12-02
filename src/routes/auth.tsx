import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Field, inputCls } from "@/components/admin/kit";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({ meta: [{ title: "Ingresar al panel | Cosmetilook PY" }, { name: "description", content: "Acceso privado al panel de administración de Cosmetilook PY." }, { property: "og:title", content: "Ingresar al panel | Cosmetilook PY" }, { property: "og:description", content: "Acceso privado al panel de administración." }, { name: "robots", content: "noindex" }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [hasAdmin, setHasAdmin] = useState(true);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState("");

  useEffect(() => {
    supabase.rpc("admin_exists").then(({ data }) => setHasAdmin(data !== false));
    supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: "/admin" }); });
  }, [navigate]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email")).trim();
    const password = String(fd.get("password") ?? "");
    setBusy(true); setInfo("");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setInfo("Si el email está registrado, te enviamos un enlace para crear una nueva contraseña.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth` } });
        if (error) throw error;
        if (data.session) { await supabase.rpc("claim_first_admin"); navigate({ to: "/admin" }); }
        else setInfo("Te enviamos un email para confirmar tu cuenta. Abrí el enlace y luego iniciá sesión aquí.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await supabase.rpc("claim_first_admin");
        navigate({ to: "/admin" });
      }
    } catch (err) {
      const m = (err as Error).message || "";
      toast.error(m.includes("Invalid login") ? "Email o contraseña incorrectos." : m.includes("not confirmed") ? "Primero confirmá tu email con el enlace que te enviamos." : m);
    } finally { setBusy(false); }
  }

  const title = mode === "signup" ? "Crear cuenta de administrador" : mode === "forgot" ? "Recuperar contraseña" : "Panel Cosmetilook PY";
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border bg-card p-6 shadow-sm">
        <div><p className="text-xs font-semibold tracking-widest text-muted-foreground">ADMINISTRACIÓN</p><h1 className="mt-1 text-2xl font-semibold">{title}</h1></div>
        {mode === "signup" && <p className="text-sm text-muted-foreground">Todavía no hay administrador. La primera cuenta que se crea queda como administradora; después nadie más puede hacerlo.</p>}
        <Field label="Email"><input name="email" type="email" required autoComplete="email" className={inputCls} /></Field>
        {mode !== "forgot" && <Field label="Contraseña" hint={mode === "signup" ? "Mínimo 8 caracteres." : undefined}><input name="password" type="password" required minLength={mode === "signup" ? 8 : 6} autoComplete={mode === "signup" ? "new-password" : "current-password"} className={inputCls} /></Field>}
        <Button type="submit" className="h-12 w-full text-base" disabled={busy}>{busy && <Loader2 className="animate-spin" />}{mode === "login" ? "Iniciar sesión" : mode === "signup" ? "Crear cuenta" : "Enviar enlace"}</Button>
        {info && <p role="status" className="rounded-md bg-muted p-3 text-sm">{info}</p>}
        <div className="flex flex-col gap-1 text-sm">
          {mode !== "login" && <Button type="button" variant="link" onClick={() => setMode("login")}>Volver a iniciar sesión</Button>}
          {mode === "login" && <Button type="button" variant="link" onClick={() => setMode("forgot")}>Olvidé mi contraseña</Button>}
          {mode === "login" && !hasAdmin && <Button type="button" variant="link" onClick={() => setMode("signup")}>Crear la cuenta de administrador</Button>}
          <Button asChild variant="link"><a href="/">Ver sitio</a></Button>
        </div>
      </form>
    </main>
  );
}
