# Design system

Shared tokens, our own CSS for the existing design, and Tailwind v4 for new components. Until December 2026 the site used a copy of Lumos; its unused parts were removed and the rest became the site's own.

## Tokens

`src/styles/tokens.css` is the only file for design values: colours, spacing, type sizes, widths, corners and control height. `:root` holds the light colours and `.dark` replaces them, so changing a theme never means editing a component. The colour names follow shadcn.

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

To add a colour, set it in both `:root` and `.dark`. If text sits on it, add the pair to `scripts/check-palettes.mjs`.

Light is the default. Dark is a remembered choice in the theme control; do not follow the operating system's setting.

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

## Component decisions

Ko-fi support controls use the shared `--support-accent` orange and `--support-foreground` dark text tokens in both themes. The compact, floating, and full SupportCard variants appear on `/design-preview/`; the accent distinguishes support from green resource actions. The homepage puts its full invitation after the learning content and articles; articles end with the compact Ko-fi link instead of the full card, outlined in the accent rather than filled so it stays quiet. SiteFooter provides a quiet support link; it has no fixed donation dock. Preserve the 44px minimum touch target and text wrapping at enlarged sizes. Keep the monthly invitation voluntary; the first goal is 10 monthly supporters, with no unverified progress count.

The live-book pair in ReadingResources uses two equal columns on wide screens. Below 40rem, compact rows put an unframed thumbnail beside each book's details, with actions aligned beneath the text. Cover wrappers crop out source-image margins and use equal visible heights while retaining each cover's aspect ratio. Secondary Quran editions use two columns on desktop and compact stacked rows on mobile inside their disclosure. Neither group requires horizontal swiping.

The homepage keeps books, Quran resources, articles, and learning resources expanded. Major sections use generous top spacing and a straight divider. The FAQ is removed. The homepage opens with the mission and a primary link to Getting to Know Islam. A wrapping row of outlined quick links follows the welcome and leads to the live books, articles, printables, and support. The introductory diagram remains under Explore the basics. "More ways to learn" groups live profiles (YouTube recordings first) and videos in visible sections with compact subordinate headings; video thumbnails are pointer targets for the same link as their watch button. Item titles (articles, videos, editions, Read next) sit one type step below their section heading: sections use `--text-2xl`, items `--text-xl` (Read next: `--text-lg`). The articles index groups by category with the same scale. Quran.com is the first choice within Quran resources and uses the shared primary resource-card variant, with description and action inside the card. Free printed copies use neutral resource rows with eligibility and action labels; only secondary paid editions remain in a disclosure. Keep supported resource-card variants visible on `/design-preview/`.

The introductory diagram uses the same neutral resource-card structure as the free Quran copies, including its surface, border, corners, spacing, and shared `resource-card_action` label. Do not strip that card into a separate flat link row. Resource actions share one style definition in `shared.css`.

Live-session actions follow one concise introduction. Mobile stacks three full-width controls in this order: primary Follow on TikTok, outlined Watch recordings on YouTube, outlined Follow on Twitch. Wide screens use an equal three-column row. Reuse control height, icon sizing, spacing, and corners; allow labels to wrap at enlarged text sizes. The diagram and playlist cards keep their existing treatments.

Learning playlists use matching neutral cards with equal 16:9 thumbnails, consistent title/metadata/description placement, and outlined Watch playlist on YouTube actions. That action is each card's only link; its hit area stretches over the card so the thumbnail and title stay tappable without extra tab stops. Stack the cards on mobile and show two columns on wide screens. Keep the short descriptions and the biography's AI-visuals disclosure visible. Do not add a recommendation eyebrow, Read more disclosure, or a small-thumbnail variant for the second playlist. The cards use shared tokens and are demonstrated on `/design-preview/`.

Desktop and mobile navigation share current-page treatment and semantics. About Ayoub consistently links to the local biography; the origin story remains an article. Search and missing-page recovery offer direct resource and article destinations using shared controls. Articles retain a chronological index.

The live-book print-edition action uses the outlined secondary control beside the primary PDF action, including on mobile. The paid Clear Quran edition's only action is an outlined "Buy the print edition" control, so it never outweighs the free Quran.com card. Outlined controls use the `--input` border token for at least 3:1 contrast in both themes, and the smallest control and caption text is `--text-small`. Resource card titles use `--text-main` at weight 600 above `--text-small` descriptions and actions. The secondary Quran-edition disclosure reuses the neutral resource-card shape, title/description pattern, and a rotating chevron; it does not use a separate pill style or underlined summary label.

Article lists keep chronological order and whole-row link targets. Titles lead, summaries follow, and date plus reading time share a quiet metadata row. The article index exposes the existing site-search destination. The About introduction omits the repeated category, summary, and author name while retaining its title, publication date, and reading time.

On mobile, long articles expose a Contents shortcut alongside Back to top after two screens of scrolling. It opens a bottom-sheet `<dialog>` (shared `.dialog_content` with the `.contents-sheet` variant) holding a clone of the rendered contents list, so the reader keeps their place; choosing a section closes the sheet and jumps to it, and Escape, the close button, or the backdrop return focus to Contents. Desktop retains its sticky contents rail. The controls wrap at enlarged text sizes and are excluded from print. Section-copy controls appear on `h2` sections only and stay beside them at every width, in a shared `.article-section-heading` row outside the heading element so heading names stay clean; the footnotes label gets none. Desktop shows the copy icon and Copy link text; mobile uses a compact outlined copy icon with the full accessible name and a visible success checkmark. Copied feedback and address-bar fallback remain available. Examples appear on `/design-preview/`. The article-index search action uses an explicit component rule with `--space-5` above it; there are no spacing utility classes.

Mobile visual verification must include viewport-sized captures of the actual changed controls with nearby reading content, including a long heading and enlarged text where relevant. Inspect hierarchy, breathing room, and control placement; passing overflow checks or reviewing only a reduced full-page image is insufficient.

Link previews use the Cnippet Preview Card interaction with a native popover and shared tokens. Hover or focus a participating link to peek, or use its adjacent preview button to read the same information on demand. Use previews for explanatory or multi-source footnotes and checked quotations linked in prose. A footnote that points to one source without commentary stays a plain marker. Cards, section jumps, and links with clear destination labels use direct navigation. The development reference demonstrates the footnote interaction. Run `node scripts/check-link-previews.mjs` against development or the built preview to exercise the shared interaction.

Component styles preserve existing layouts and interactive behavior. The compact hub and alternate editorial layouts intentionally use different compositions; shared color, type families, control height, and focus tokens remain consistent. The image viewer and Arabic quotations have documented sizing exceptions in `shared.css`.
