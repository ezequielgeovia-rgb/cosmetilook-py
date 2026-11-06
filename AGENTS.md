<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Catalog data (products, categories, lines, combos, gallery, settings) lives in the Cloud database and is edited from /admin; public pages read it only through `useCatalog()` in src/data/catalog.ts (fed by the `getPublicCatalog` server fn), so the source can change without redesigning pages.
- Public visibility (hidden, soft-deleted, hidden category) is enforced by RLS plus `buildCatalog`; never filter it only in JSX.
- WhatsApp number, messages and contact data come from the `settings` row; src/services/whatsapp.ts only builds URLs. Never hardcode contact data.
- Admin access = row in `user_roles` with role admin, checked by `is_admin()` in RLS. The first signed-in account claims admin via `claim_first_admin()`; nobody else can afterwards.
- Admin pages use the browser client directly (RLS protects writes) and call `useRefresh()` after saving so the public catalog cache refreshes.
- Uploaded images go to the private `media` bucket (public buckets are blocked in this workspace) and are stored as long-lived signed URLs; client resizes to max 1600px webp first.
- Seeded products keep `legacy_image` = file name in src/assets/products, resolved by src/data/product-images.ts until an admin uploads a new photo.
- Public pages must never show internal codes, EAN or logistics data.
- Contact/distributor forms open WhatsApp and also save to `inquiries` (shown in admin "Pedidos / consultas"); the table is ready for future orders.
- Removing products is a soft delete (`deleted_at`), never a hard delete from the UI.
- Site recoloring belongs in semantic tokens and shared selectors in src/styles.css; preserve catalog data and original photos so visual changes never alter commerce behavior.
