<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

- Keep additional artworks mounted in per-column collapsing grid tracks; fade/blur after opening the tracks and before closing them, and delay the collapse toggle's return to the chevron until the tracks finish closing.
- Use single-path Bootstrap chevron-down and dash-lg icons with a short crossfade for the gallery toggle so neither state has seams.
- Keep the contact form inside the grey-bubble column, anchor it right, and measure rendered text widths with the browser-safe contact-layout helper so fields stay single-line while expanding horizontally and wrap vertically only at the column limit.
- Consume saved home positions once per component instance and restore gallery height without animation before scrolling, so repeated development effects cannot lose the position.
- Draw preloader pills on a canvas sized in device pixels (layout from src/lib/preloader-pills.ts) and place it on a whole device pixel, because DOM pills with fractional CSS sizes or scale transforms render at different widths on scaled displays.
- Discover images and Lovable asset pointers recursively from src/assets/artwork with Vite globs, using placeholders only when empty; place them pair by pair into two natural-proportion masonry columns with the taller of each pair in the shorter column (measuring real image proportions in the browser), so counts stay within one and column heights stay level without cropping.
- On gallery collapse, steer the page scroll each frame by the toggle's on-screen position while the tracks close, returning to the scroll position saved at expand, because the shrinking document otherwise clamps the scroll and jumps.
- Keep the artwork viewer unbounded (limitToBounds off) so works can be panned at any zoom, including below the fitted size.
- Open artworks in a native modal dialog with react-zoom-pan-pinch for zoom/pan and fading keyboard navigation; retain the dialog and scroll lock through its closing fade to preserve gallery position and focus without abrupt removal.
