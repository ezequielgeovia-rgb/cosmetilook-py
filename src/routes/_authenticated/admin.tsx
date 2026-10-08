import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { BadgePercent, Boxes, ExternalLink, FolderTree, Inbox, LayoutDashboard, Layers, LogOut, Menu, Package, Settings, UserRound, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Panel de administración | IYOSEI PY" }, { name: "description", content: "Panel privado de IYOSEI PY." }, { property: "og:title", content: "Panel | IYOSEI PY" }, { property: "og:description", content: "Panel privado." }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

const menu = [
  ["Dashboard", "/admin", LayoutDashboard],
  ["Productos", "/admin/productos", Package],
  ["Categorías", "/admin/categorias", FolderTree],
  ["Líneas", "/admin/lineas", Layers],
  ["Combos", "/admin/combos", Boxes],
  ["Ofertas", "/admin/ofertas", BadgePercent],
  ["Pedidos / consultas", "/admin/consultas", Inbox],
  ["Configuración", "/admin/configuracion", Settings],
  ["Mi cuenta", "/admin/cuenta", UserRound],
] as const;

export function useSignOut() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };
}

function Nav({ onPick }: { onPick?: () => void }) {
  const signOut = useSignOut();
  return (
    <nav className="flex flex-col gap-1">
      {menu.map(([label, to, Icon]) => (
        <Link key={to} to={to} onClick={onPick} activeOptions={{ exact: to === "/admin" }} className="flex h-12 items-center gap-3 rounded-lg px-3 text-[15px] font-medium text-foreground hover:bg-muted" activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary" }}>
          <Icon size={19} /> {label}
        </Link>
      ))}
      <a href="/" target="_blank" rel="noopener noreferrer" className="flex h-12 items-center gap-3 rounded-lg px-3 text-[15px] font-medium hover:bg-muted"><ExternalLink size={19} /> Ver sitio</a>
      <button type="button" onClick={signOut} className="flex h-12 items-center gap-3 rounded-lg px-3 text-left text-[15px] font-medium text-destructive hover:bg-muted"><LogOut size={19} /> Cerrar sesión</button>
    </nav>
  );
}

function AdminLayout() {
  const [open, setOpen] = useState(false);
  const signOut = useSignOut();
  const { data: isAdmin, isLoading } = useQuery({
    queryKey: ["is-admin"],
    queryFn: async () => {
      await supabase.rpc("claim_first_admin");
      const { data } = await supabase.rpc("is_admin");
      return !!data;
    },
  });
  if (isLoading) return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Cargando panel…</div>;
  if (!isAdmin) return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-sm space-y-4 text-center"><h1 className="text-xl font-semibold">Acceso no autorizado</h1><p className="text-sm text-muted-foreground">Esta cuenta no tiene permisos de administración.</p><Button onClick={signOut} className="h-11">Cerrar sesión</Button></div>
    </div>
  );
  return (
    <div className="min-h-screen bg-muted/40 text-foreground">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-card px-4 lg:hidden">
        <Link to="/admin" className="font-semibold">IYOSEI PY · Panel</Link>
        <Button variant="ghost" size="icon" className="size-11" onClick={() => setOpen(!open)} aria-label={open ? "Cerrar menú" : "Abrir menú"}>{open ? <X /> : <Menu />}</Button>
      </header>
      {open && <div className="fixed inset-x-0 top-14 bottom-0 z-20 overflow-y-auto bg-card p-3 lg:hidden"><Nav onPick={() => setOpen(false)} /></div>}
      <div className="mx-auto flex max-w-7xl">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto border-r bg-card p-4 lg:block">
          <Link to="/admin" className="mb-4 block px-3 text-lg font-semibold">IYOSEI PY · Panel</Link>
          <Nav />
        </aside>
        <main className="min-w-0 flex-1 p-4 pb-20 sm:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
