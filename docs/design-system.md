# Design system

Shared tokens, our own CSS for the existing design, and Tailwind v4 for new components. Until December 2026 the site used a copy of Lumos; its unused parts were removed and the rest became the site's own.

## The look

The site is an evening scene: blue night, warm lamp light, large pictures, few words, plenty of space, and objects with real depth. Ayoub asked for beautiful, cinematic and three-dimensional pages with smooth motion (December 2026). Earlier notes that call the site a quiet or compact link hub are out of date.

Use the shared tokens for color, spacing, type, widths, corners, shadows and controls, and the shared classes below before writing new styles. Page-specific layout stays in the section's own styles inside the components layer.

## Depth

One light shines from the upper right, as in the welcome photo, so every shadow falls down and to the left. Shadows, edges and stone colours are tokens that change with the theme.

| For                                             | Use                                                                                                                              |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Cards, panels, postcards, printed sheets        | `--shadow-raised`, which includes the lit edge; leave out the border                                                             |
| Filled buttons                                  | `--shadow-control`, already in `.control-primary`                                                                                |
| Books                                           | `ui/Book.astro`: cover, spine, page edges and floor shadow                                                                       |
| Pictures and patterns in an arch                | `.niche` around an `.arch`: a stone frame with the picture set back inside. Put the shadow on the niche, because a mask clips it |
| A warm pool of light behind an object           | `.lamplight`                                                                                                                     |
| A long stretch of text sections on the homepage | `ui/NightSky.astro`: stars that stay still while the content scrolls past                                                        |

Keep these flat, so the raised things stand out: running text, question and shop lists, citations, outlined buttons, the footer and article text.

Ko-fi support is asked for clearly (Ayoub, December 2026; it was quiet before), because it pays for the time behind the lives, readings and dawah tables. The homepage has a full section, `SupportCard`, with three lit windows and the filled `--support-accent` button; the header's "Support" link opens it, so visitors read what support is for before Ko-fi. Articles end with one sentence and the button, the printables page has its own section, and other pages have the footer link. Ask once per page. Keep it voluntary, say that everything stays free, keep "Where your support goes" accurate, and promise no religious reward. No pop-ups, no fixed bar, no unverified supporter count, and no ask inside `/start`, where people may be deciding about Islam. The first goal is 10 monthly supporters. Keep the 44px touch target and wrapping at enlarged sizes.

The homepage is always dark (Ayoub, December 2026): `HubPage`'s `night` prop sets `.dark.night`, which uses the dark theme's evening blue without the background pattern and leaves out the theme control. Photos on it use a contrast filter and `mix-blend-mode: screen`, so their black drops into the page colour instead of showing a box. Every other page is dark too, unless the visitor chose light. The page should feel like one film: `Scene` shows a photo across the full width with edges that fade into the page, one title (`--text-scene`), one line and an optional link, and drift on scroll. Space separates sections, not lines. Pictures carry the page and words stay few. Photo sources and rules are in `src/assets/photos/README.md`.

`OneMessage` is real HTML, not an embed, so it wraps on phones and each verse links to its source. It shows windows and light, never figures. `docs/diagrams/fundamentals-of-islam.excalidraw` is the wider board for drawing on during a live, with the same six prophets and quotations; change both together.

## Motion

`src/scripts/home-motion.ts` owns the homepage's motion, with GSAP ScrollTrigger. There are two kinds, plus a few details that happen once: a shooting star over the desert, an eight-point star whose stars join up where the night sky begins (`NightSky`), and the dawn that ends the page (`Closing`).

- **Arrivals play once** when they come into view and always finish, on a long ease-out. Tying an arrival to the scroll position left things half-turned where the visitor stopped, and felt rough.
- **Full-width photos drift** with the scroll behind their words, and the far side of every arch and window shifts as the visitor scrolls or moves the mouse (`--look-x`, `--look-y`), so an opening looks deep. Keep the movement in `OneMessage` 2D: a 3D transform there put each prophet's words on a separate graphics layer, which a phone short of memory can fail to paint.

The prophets' windows lighting up in order are the big moment, so keep the other arrivals quieter. No effect runs for more than five seconds on its own. Books turn in with the cover ajar and open a little on hover; keep the swing small, because a wide one covers the title beside it. Text never moves or hides, scripture never tilts, and everything sits inside the `prefers-reduced-motion: no-preference` block. CSS owns the resting pose and hover; `--ease-settle` is the shared curve.

`src/scripts/window-light.ts` draws the welcome photo in depth with one WebGL shader and rests five seconds after the visitor stops moving; the photo itself is the fallback. Pages cross-fade with `@view-transition`, and `ArticleCover` keeps one pattern and one transition name per article, so its arch glides from a list into the article. The arch is a pair of doors: ajar when pointed at, focused or pressed, and `open` on the article, where they swing wide during the glide. Nothing delays the page.

The welcome opens with "السلام عليكم" written once in gold, right to left. It is a shape (`src/assets/salam.svg`, drawn from Amiri Quran), so the first screen waits for no font, and the English line under it says the same. The lantern on the live card is lit only while Ayoub is live, so never light it as decoration.

The welcome light follows the visitor's clock: `data-time` on `.home-welcome` picks a tint (`--light-*`) and warmth over the photo and the shader alike. `.lamp-glow` is a faint light that follows the mouse on the homepage and shows for a moment where a finger taps; it passes over text, so keep it faint.

The first time a browser ever draws the page, the graphics driver prepares its shaders and frames can pause. Measure smoothness on a second visit in the same browser.

Lists that open (`details`) grow smoothly through `interpolate-size` in `shared.css`; browsers without it open them at once.

## Tokens

`src/styles/tokens.css` is the only file for design values: colours, spacing, type sizes, widths, corners and control height. `:root` holds the light colours and `.dark` replaces them, so changing a theme never means editing a component. Values are written in OKLCH from two scales: evening blue (`--night-*`, hue 225) and warm paper (`--paper-*`, hue 85), plus `--lamp` gold as the one accent on dark. Components use the semantic names, and mixes are `in oklab`. The dark background is a blue at 26% lightness, not black (Ayoub, December 2026). The colour names follow shadcn.

| Token | Use for |
| --- | --- |
| `background` / `foreground` | The page and its text |
| `card`, `popover` (with `-foreground`) | Raised surfaces, menus and dialogs |
| `primary` / `primary-foreground` | The main action, links |
| `secondary`, `accent` | Quiet surfaces, hover |
| `muted-foreground` | Secondary text |
| `border` / `input` | Dividers / the edge of anything you can press or type in (3:1) |
| `ring` | Keyboard focus |
| `destructive` | Errors, the live signal |

To add a colour, set it in both `:root` and `.dark`. If text sits on it, `scripts/check-contrast.mjs` finds the pair by its `-foreground` name.

Dark is the default on every page, so moving between the homepage and an article never flashes white (Ayoub, December 2026). Light is an explicit, remembered choice through the theme control; do not select either automatically from the operating system.

## Where styles go

| File in `src/styles/` | Holds |
| --- | --- |
| `base.css` | Browser reset and default text styles |
| `shared.css` | Patterns used in several places: `.control`, `.resource-card`, dialogs, page width |
| `site-frame.css` | Header, footer, sharing |
| `hub.css`, `home.css`, `articles.css`, `interactions.css`, `search.css`, `pamphlet.css` | One area of the site each |
| `typeset.css` | Article prose |

Component styles go in a scoped `<style>` inside `@layer components`. The layer order is `theme`, `base`, `components`, `utilities`. Later files in `global.css` win over `shared.css`.

## Tailwind and ReUI

Use Tailwind classes in new components and in ones copied from shadcn or ReUI. Leave working styles alone; do not convert them for its own sake.

- `global.css` maps Tailwind's names to `tokens.css`. Its default colours are switched off, so `bg-primary` works and `bg-red-500` does nothing.
- Tailwind's reset is left out, because `base.css` is the reset. Utilities are the last layer, so they win over component styles.
- Preview a component with `pnpm dlx shadcn@latest add @reui/<name> --dry-run`. Never let it overwrite `ui/button.tsx`, which holds the site's own button styles. Its code imports `cn` from `@/lib/utils`; do not install a package called `cn`.
- Prefer a plain Astro version when the component needs no JavaScript.

A standard page uses `ui/PageMain` for its `<main>`, margins and width.

## Checks

| Command | Catches |
| --- | --- |
| `pnpm lint` | A raw colour outside `tokens.css`, a token pair with too little contrast, an import against [the structure rules](site-structure.md) |
| `pnpm test:pages` | WCAG 2.2 AA problems axe can find, in both themes, and sideways scrolling at 320px and 200% text, on every page |
| `pnpm verify` | All of the above plus types, build and content checks |

For a colour that cannot be a token, put `raw-color-ok: <reason>` on the line above.

`/design-preview/` shows the shared components together. It exists in development, or in a build with `DESIGN_PREVIEW=1`. After a shared change, also look at the real pages on a narrow screen, in both themes and with enlarged text.

## Pages and components

Homepage order: the welcome with `LiveStatus`, whose filled button is the first screen's one action ("Join the live" while he is live, "Follow on TikTok" otherwise); the free Quran (`ReadQuran`: online first, then free printed copies with eligibility); the two live books, whose shops stay closed behind "Where to buy" (`SellerRow`s, in-stock shops first, the original seller kept, typed prices except on Amazon, one shared date for when they were checked, and the affiliate disclosure always visible); common questions (short answers that link to the sourced ones on `/start`); `OneMessage`, the desert scene with his diagram of the prophets under it; articles; three short clips, then live profiles and videos, with small thumbnails; printables; support, outlined and quiet; and `Closing`, so the page ends on an invitation. On phones the light on the floor stays uncovered above the live card, and the welcome photo steps back when text is enlarged. Section headings use `--text-section`, items `--text-xl` (Read next: `--text-lg`). The articles index groups by category with the same scale. Keep supported resource-card variants visible on `/design-preview/`.

Short clips (`sections/ShortClips.astro`) are the `links.json` entries with `"variant": "clip"`: three picked by hand for someone learning about Islam, never an automatic feed. They play in a dialog, and YouTube's player loads only after a press, so the page stays fast and private.

Learning playlists show a thumbnail, title, short description and one link each; its hit area covers the whole item, so there is one tab stop. Keep the biography's AI-visuals disclosure visible.

Desktop and mobile navigation share current-page treatment and semantics. About Ayoub consistently links to the local biography; the origin story remains an article. Search and missing-page recovery offer direct resource and article destinations using shared controls. Articles retain a chronological index.

Outlined controls use the `--input` border token for at least 3:1 contrast in both themes, and the smallest text is `--text-small`. Resource card titles use `--text-main` at weight 600 above `--text-small` descriptions and actions.

Article lists keep chronological order and whole-row link targets. Titles lead, summaries follow, and date plus reading time share a quiet metadata row. The article index exposes the existing site-search destination. The About introduction omits the repeated category, summary, and author name while retaining its title, publication date, and reading time.

On mobile, long articles expose a Contents shortcut alongside Back to top after two screens of scrolling. It opens a bottom-sheet `<dialog>` (shared `.dialog_content` with the `.contents-sheet` variant) holding a clone of the rendered contents list, so the reader keeps their place; choosing a section closes the sheet and jumps to it, and Escape, the close button, or the backdrop return focus to Contents. Desktop retains its sticky contents rail. The controls wrap at enlarged text sizes and are excluded from print. Section-copy controls appear on `h2` sections only and stay beside them at every width, in a shared `.article-section-heading` row outside the heading element so heading names stay clean; the footnotes label gets none. Desktop shows the copy icon and Copy link text; mobile uses a compact outlined copy icon with the full accessible name and a visible success checkmark. Copied feedback and address-bar fallback remain available. Examples appear on `/design-preview/`. The article-index search action uses an explicit component rule with `--space-5` above it; there are no spacing utility classes.

Mobile visual verification must include viewport-sized captures of the actual changed controls with nearby reading content, including a long heading and enlarged text where relevant. Inspect hierarchy, breathing room, and control placement; passing overflow checks or reviewing only a reduced full-page image is insufficient.

Link previews use the Cnippet Preview Card interaction with a native popover and shared tokens. Hover or focus a participating link to peek, or use its adjacent preview button to read the same information on demand. Use previews for explanatory or multi-source footnotes and checked quotations linked in prose. A footnote that points to one source without commentary stays a plain marker. Cards, section jumps, and links with clear destination labels use direct navigation. The development reference demonstrates the footnote interaction. Run `node scripts/check-link-previews.mjs` against development or the built preview to exercise the shared interaction.

The image viewer and Arabic quotations have documented sizing exceptions in `shared.css`.
