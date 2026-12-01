import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/seo";

const STATIC = ["/", "/productos", "/categorias", "/combos", "/catalogo", "/nosotros", "/distribuidores", "/contacto", "/privacidad", "/terminos"];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { createClient } = await import("@supabase/supabase-js");
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
        const db = createClient(process.env["SUPABASE_URL"]!, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: { fetch: (input, init) => {
            const h = new Headers(init?.headers);
            if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
            h.set("apikey", key);
            return fetch(input, { ...init, headers: h });
          } },
        });
        const slugs: string[] = [];
        for (let offset = 0; ; ) {
          const { data, error } = await db.from("products").select("id,slug").order("id").range(offset, offset + 999);
          if (error) return new Response("Sitemap unavailable", { status: 503 });
          if (!data.length) break;
          slugs.push(...data.map((r) => r.slug));
          offset += data.length;
        }
        const urls = [...STATIC, ...slugs.map((s) => `/productos/${encodeURIComponent(s)}`)]
          .map((p) => `<url><loc>${SITE_URL}${p}</loc></url>`).join("");
        return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
