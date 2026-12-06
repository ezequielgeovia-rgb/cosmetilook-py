import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Header, Footer, FloatWhatsApp } from "@/components/site/shared";
import { CartBar, CartProvider, CartSheet } from "@/components/site/cart";
import { Toaster } from "@/components/ui/sonner";
import { fontVariablesCss, googleFontsHref, resolveFonts } from "@/data/fonts";
import { catalogQuery } from "@/data/catalog";
import { supabase } from "@/integrations/supabase/client";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Button } from "@/components/ui/button";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Página no encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Esta página no existe o cambió de dirección.
        </p>
        <div className="mt-6">
          <Button asChild><Link to="/">Volver al inicio</Link></Button>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Esta página no cargó
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ocurrió un error. Podés intentar de nuevo o volver al inicio.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Intentar de nuevo
          </Button>
          <Button asChild variant="outline"><Link to="/">Volver al inicio</Link></Button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: ({ loaderData }) => {
    const fonts = resolveFonts(loaderData?.content);
    return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "google-site-verification", content: "FVUv2Nne5TalSpbdJgzq7U7UrcRJdZJHLRcbtWoClME" },
      ...(loaderData?.content?.["seo.image"] ? [{ property: "og:image", content: loaderData.content["seo.image"] }, { name: "twitter:image", content: loaderData.content["seo.image"] }] : []),
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: googleFontsHref([fonts.heading, fonts.body]) },
      loaderData?.settings?.favicon_url ? { rel: "icon", href: loaderData.settings.favicon_url } : { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
    styles: [{ children: fontVariablesCss(fonts) }],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="es-PY">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const path = useLocation({ select: (l) => l.pathname });
  const isAdmin = path.startsWith("/admin") || path === "/auth" || path === "/reset-password";
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);
  if (isAdmin) return <QueryClientProvider client={queryClient}><Outlet /><Toaster richColors position="top-center" /></QueryClientProvider>;

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <CartProvider>
        <a className="skip-link" href="#contenido">Saltar al contenido</a>
        <Header />
        <div id="contenido" tabIndex={-1}>
          <Outlet />
        </div>
        <Footer />
        <FloatWhatsApp />
        <CartBar />
        <CartSheet />
      </CartProvider>
    </QueryClientProvider>
  );
}
