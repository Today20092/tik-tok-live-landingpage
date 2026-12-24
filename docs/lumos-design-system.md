# Lumos design system

The site uses Lumos for Astro 0.0.3, pinned to upstream commit `1a8e1777ff072a3faeaebddcadb6ff80c6951c38` from https://github.com/lumosframework/lumos-for-astro. The copied base, patterns, utilities, Heading, Section, and slot helper retain the upstream MIT license under `src/styles/lumos/LICENSE`.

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

`src/scripts/home-motion.ts` owns the homepage's motion, with GSAP ScrollTrigger. There are two kinds, plus a few details that happen once: a shooting star over the desert, and the last light coming up at the end.

- **Arrivals play once** when they come into view and always finish, on a long ease-out. Tying an arrival to the scroll position left things half-turned where the visitor stopped, and felt rough.
- **Full-width photos drift** with the scroll behind their words, and the far side of every arch and window shifts as the visitor scrolls or moves the mouse (`--look-x`, `--look-y`), so an opening looks deep.

The prophets' windows lighting up in order are the big moment, so keep the other arrivals quieter. No effect runs for more than five seconds on its own. Books turn in with the cover ajar and open a little on hover; keep the swing small, because a wide one covers the title beside it. Text never moves or hides, scripture never tilts, and everything sits inside the `prefers-reduced-motion: no-preference` block. CSS owns the resting pose and hover; `--ease-settle` is the shared curve.

`src/scripts/window-light.ts` draws the welcome photo in depth with one WebGL shader and rests five seconds after the visitor stops moving; the photo itself is the fallback. Pages cross-fade with `@view-transition`, and `ArticleCover` keeps one pattern and one transition name per article, so its arch glides from a list into the article. The arch is a pair of doors: ajar when pointed at, focused or pressed, and `open` on the article, where they swing wide during the glide. Nothing delays the page.

The welcome light follows the visitor's clock: `data-time` on `.home-welcome` picks a tint (`--light-*`) and warmth over the photo and the shader alike. `.lamp-glow` is a faint light that follows the mouse on the homepage and shows for a moment where a finger taps; it passes over text, so keep it faint.

The first time a browser ever draws the page, the graphics driver prepares its shaders and frames can pause. Measure smoothness on a second visit in the same browser.

Lists that open (`details`) grow smoothly through `interpolate-size` in `shared.css`; browsers without it open them at once.

## Pages and components

Homepage order: the welcome with `LiveStatus`, whose filled button is the first screen's one action ("Join the live" while he is live, "Follow on TikTok" otherwise); the free Quran (`ReadQuran`: online first, then free printed copies with eligibility); the two live books, whose shops stay closed behind "Where to buy" (`SellerRow`s, in-stock shops first, the original seller kept, typed prices except on Amazon, one shared date for when they were checked, and the affiliate disclosure always visible); common questions (short answers that link to the sourced ones on `/start`); `OneMessage`, the desert scene with his diagram of the prophets under it; articles; live profiles and videos, with small thumbnails; printables; support, outlined and quiet; and `Closing`, so the page ends on an invitation. On phones the light on the floor stays uncovered above the live card, and the welcome photo steps back when text is enlarged. Section headings use `--text-section`, items `--text-xl` (Read next: `--text-lg`). The articles index groups by category with the same scale. Keep supported resource-card variants visible on `/lumos-preview/`.

Learning playlists show a thumbnail, title, short description and one link each; its hit area covers the whole item, so there is one tab stop. Keep the biography's AI-visuals disclosure visible.

Desktop and mobile navigation share current-page treatment and semantics. About Ayoub consistently links to the local biography; the origin story remains an article. Search and missing-page recovery offer direct resource and article destinations using shared controls. Articles retain a chronological index.

Outlined controls use the `--input` border token for at least 3:1 contrast in both themes, and the smallest text is `--text-small`. Resource card titles use `--text-main` at weight 600 above `--text-small` descriptions and actions.

Article lists keep chronological order and whole-row link targets. Titles lead, summaries follow, and date plus reading time share a quiet metadata row. The article index exposes the existing site-search destination. The About introduction omits the repeated category, summary, and author name while retaining its title, publication date, and reading time.

On mobile, long articles expose a Contents shortcut alongside Back to top after two screens of scrolling. It opens a bottom-sheet `<dialog>` (shared `.dialog_content` with the `.contents-sheet` variant) holding a clone of the rendered contents list, so the reader keeps their place; choosing a section closes the sheet and jumps to it, and Escape, the close button, or the backdrop return focus to Contents. Desktop retains its sticky contents rail. The controls wrap at enlarged text sizes and are excluded from print. Section-copy controls appear on `h2` sections only and stay beside them at every width, in a shared `.article-section-heading` row outside the heading element so heading names stay clean; the footnotes label gets none. Desktop shows the copy icon and Copy link text; mobile uses a compact outlined copy icon with the full accessible name and a visible success checkmark. Copied feedback and address-bar fallback remain available. Examples appear on `/lumos-preview/`. The article-index search action uses an explicit component rule with `--space-5` above it; do not reference undeclared utility classes for spacing.

The stylesheet order is `base`, `patterns`, `components`, `utilities`. Site tokens override upstream defaults in the base layer. Colour values belong in `src/styles/lumos/tokens.css`, written in OKLCH from two scales: evening blue (`--night-*`, hue 225) and warm paper (`--paper-*`, hue 85), plus `--lamp` gold as the one accent on dark. Components use the semantic tokens, and mixes are `in oklab`. The dark background is a blue at 26% lightness, not black (Ayoub, December 2026). `scripts/check-contrast.mjs`, also in `pnpm lint`, fails when a token pair drops below WCAG AA in either theme. `pnpm lint` also runs `scripts/check-raw-colors.mjs`, which fails on a new hex, `rgb()`, `hsl()`, `oklch()`, `black` or `white` anywhere else in `src`. For a value that cannot be a token, put a `raw-color-ok: <reason>` comment on the line above; whole-file exceptions are listed in the script. Utilities are small per-instance overrides. The copied Lumos files keep only the rules this site uses, plus every class the Section and Heading props can produce; when you need another upstream utility, copy it from the pinned commit. Content, quotations, Pagefind, and existing React behavior retain their own implementations.

Mobile visual verification must include viewport-sized captures of the actual changed controls with nearby reading content, including a long heading and enlarged text where relevant. Inspect hierarchy, breathing room, and control placement; passing overflow checks or reviewing only a reduced full-page image is insufficient. Confirm utility classes exist in the pinned CSS before relying on them.

Dark is the default on every page, so moving between the homepage and an article never flashes white (Ayoub, December 2026). Light is an explicit, remembered choice through the theme control; do not select either automatically from the operating system.

All routes now load the Lumos foundation and native component styles; there is no Tailwind compiler or utility runtime. `/lumos-preview/` demonstrates the shared tokens, headings, cards, and controls. It exists only during development or when explicitly building with `LUMOS_PREVIEW=1`; normal production builds exclude it.

Link previews use the Cnippet Preview Card interaction with a native popover and Lumos tokens. Hover or focus a participating link to peek, or use its adjacent preview button to read the same information on demand. Use previews for explanatory or multi-source footnotes and checked quotations linked in prose. A footnote that points to one source without commentary stays a plain marker. Cards, section jumps, and links with clear destination labels use direct navigation. The development reference demonstrates the footnote interaction. Run `node scripts/check-link-previews.mjs` against development or the built preview to exercise the shared interaction.

Read the reference page before changing shared styles. Check both themes, narrow screens, enlarged text, focus, and the actual consuming pages. API upgrades require a reviewed diff against the pinned revision and fresh visual checks.

The image viewer and Arabic quotations have documented sizing exceptions in `shared.css`.

Migrated pages inside `.site-shell` use full text line boxes. `shared.css` disables Lumos's leading-trim pseudo-elements there so section gaps, compact labels, and paragraph spacing retain their intended measurements. Keep this shared rule rather than adding separate trim overrides to each component. Run `scripts/check-site-layout.mjs` against the built preview to check every built route with expanded content in both themes and at enlarged text sizes.

The component CSS was extracted from the original utility groups and simplified to native declarations. Tailwind’s MIT attribution is retained in `src/styles/lumos/TAILWIND-LICENSE`; these files do not require Tailwind to build.

Run `scripts/check-lumos.mjs` against the built preview and development server after shared changes. See [the experiment results](lumos-migration-results.md) for commands, deliberate visual differences, and measured bundle sizes. The check detects actual cross-page overrides; it does not ban justified custom layouts.
