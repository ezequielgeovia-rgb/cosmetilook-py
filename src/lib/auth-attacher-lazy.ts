import { createMiddleware } from "@tanstack/react-start";

/**
 * Igual que el middleware generado `attachSupabaseAuth`, pero el cliente de Supabase (muy pesado) se descarga
 * solo cuando hay una sesión posible: en el panel, o si este navegador ya inició sesión alguna vez.
 * Así, quien solo mira el catálogo no descarga ese código y la portada carga más rápido.
 */
export function looksLikeAuthContext(pathname: string, storageKeys: string[]): boolean {
  if (pathname.startsWith("/admin") || pathname === "/auth" || pathname === "/reset-password") return true;
  return storageKeys.some((k) => k.startsWith("sb-") || k.includes("auth-token"));
}

export function browserContext(): boolean {
  try {
    return looksLikeAuthContext(location.pathname, Object.keys(localStorage));
  } catch {
    return true; // si el navegador bloquea el almacenamiento, mejor comportarse como siempre
  }
}

export const attachSupabaseAuthLazy = createMiddleware({ type: "function" }).client(async ({ next }) => {
  if (!browserContext()) return next({ headers: {} });
  const { supabase } = await import("@/integrations/supabase/client");
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
});
