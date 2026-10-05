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

- Keep public catalog entries and categories in reusable local data modules, not route JSX, so a future CMS can replace the source without redesigning pages.
- Keep the WhatsApp number and message URL generation in one service; an unset number opens a shareable draft rather than pretending to contact the business.
- Forms prepare WhatsApp messages without persisting data because no backend or official contact destination is configured.
- Product records live in src/data/products.ts (generated from the client's Vademécum); public pages must never show internal codes, EAN or logistics data, and availability is changed only through each product's `status` field.
- Product photos are files in src/assets/products named by slug and resolved by src/data/product-images.ts, so a photo can be replaced by dropping in a same-named file.
