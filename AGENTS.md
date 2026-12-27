# Agent Instructions

## Project Context

This is an Astro static landing page for Ayoub's live Quran reading sessions.
It welcomes people who arrive from TikTok, mostly on phones, and helps them with:

- Joining the live, or following for the next one
- Reading Quran translations online
- Ordering free English copies where eligible
- Finding the physical edition used during live sessions
- Continuing with learning resources and video playlists
- Reaching Ayoub through public social profiles

The site is deployed from GitHub to Cloudflare Pages static hosting and uses the custom domain:

`https://islam.ayoubabed.xyz`

Astro is configured with:

- `site: 'https://islam.ayoubabed.xyz'`

Public assets referenced in code should use `import.meta.env.BASE_URL` or absolute production URLs when appropriate. Avoid root-relative asset paths like `/favicon.svg` inside Astro pages unless they are intentionally served from the site root.

## Runtime and verification

- Astro 7 static site, React 19 islands, plain CSS with shared tokens plus Tailwind v4 for new components, Tabler icons, GSAP on the homepage, and Astro Content Layer collections.
- Use the pinned pnpm version. Run `pnpm verify` before a pull request: types, lint, build, content checks and page tests. `pnpm dev` and `pnpm preview` serve the site. Do not create an npm lockfile.
- Never launch Microsoft Edge: each launch makes a failed Windows sign-in on Ayoub's PC, and ten lock the account. Look at pages through the Browse MCP (Helium). `pnpm test:pages` uses Playwright's own headless browser: `pnpm exec playwright install chromium --only-shell` once per Playwright version.
- `pnpm check` runs `tsrs` (the Rust port of TypeScript 7.1), which reads `.astro` files through `@astrojs/ts-content-mapper`, registered in `tsconfig.json`. It replaced `astro check` in December 2026 after both found the same 117 planted errors. Keep the `typescript` 6 package: `typescript-eslint` needs it.
- Before changing Astro configuration, integrations, content APIs, or framework behavior, consult the current official Astro documentation. Astro's docs MCP is the preferred source when available; generated changes still need review and a passing build.
- For content schemas, import `z` from `astro/zod` and collection utilities from `astro:content`/`astro/loaders`. This keeps schemas aligned with Astro's bundled Zod version.
- Keep pages server-rendered by default. Use React only for an interactive island and choose the narrowest appropriate `client:*` directive.

## Key Files

- `src/pages/index.astro` is the main landing page. It owns the title, description and section order; each section lives in `src/components/sections/`.
- `src/layouts/HubPage.astro` owns the document head, metadata, structured data (including social profiles), header, share block, footer and link previews. Pages supply its content.
- Follow [Site structure](docs/site-structure.md) for folder rules, import direction and when to extract a component.
- `src/content/links/links.json` is the main list of cards/links shown on the page.
- `src/content.config.ts` defines Content Layer collections and validates link content.
- `src/components/ui/ResourceCard.astro` and `LearningVideos.astro` render resource cards and learning content; `src/styles/home.css` holds the styles the homepage sections share.
- `src/components/layout/ThemeControl.astro` controls light/dark mode.
- `src/styles/global.css` imports the stylesheets; design values live in `src/styles/tokens.css`. Keep article prose in `src/styles/typeset.css`.
- `public/robots.txt` and `public/sitemap.xml` support crawlability for audits.
- `astro.config.mjs` defines the production site URL, Vite plugins, and integrations.

## Content Guidance

The audience includes seekers, new Muslims, non-Muslims requesting free translations, and people coming from live streams. Keep copy clear, direct, and accurate.

When a link is free only for non-Muslims or limited by country/order quantity, say that plainly in the card text. Do not overpromise eligibility.

Do not invent contact details. Use the existing public social profiles unless the owner provides another contact method.

### Quran and hadith in articles

- Link all reader-facing Quran references to the exact verse or range on Quran.com, including inline citations, footnotes, reference lists, and quotation components. Keep the English translator's attribution separate from the link destination.

- Before creating or formatting a website article, read [Writing articles](docs/writing-articles.md) for the reusable component inventory and footnote conventions. Update that inventory in the same change whenever an article component is added or its usage changes.

- Default every English Quran translation to **The Qur'an by M. A. S. Abdel Haleem**, including quotation blocks and translation-based paraphrases. Use another translation only when Ayoub explicitly selects it. If the default cannot be used, explain the constraint rather than silently substituting another translator. Hadith translations follow their own cited sources.
- When creating or editing an article that quotes or discusses Quran verses, read [Quran passages in articles](docs/quran-in-articles.md). Use `QuranVerse` in `.mdx` for displayed verses.
- When creating or editing an article that quotes or discusses hadith, read [Hadith quotations in articles](docs/hadith-in-articles.md). Use `HadithQuote` in `.mdx` for displayed narrations.
- Keep paraphrases and personal reflections in prose with inline source links. Select quotation blocks where the exact passage helps the reader follow the article.
- Before delivery, verify each displayed quotation against its source, preserve the required attribution, and complete the relevant guide's checks and mobile preview.

## Pamphlet

- The printed pamphlet "Getting to Know Islam" (copy, research, print design, QR) lives in a separate T3 project at `C:\Users\User\.t3\projects\islam-pamphlet` (GitHub repo not yet published). Before any task touching the pamphlet, its copy or research, or the pamphlet landing page's content, read that project's `AGENTS.md` and `docs/`. It is the source of truth; [docs/pamphlet/](docs/pamphlet/README.md) holds snapshots.
- The QR code and printed address are the short link `go.ayoubabed.xyz/islam`, which redirects to the landing page here. Never ask to print the page's own URL; if the page moves, update the short link, not the pamphlet.
- The landing page is the standalone route `src/pages/start.astro` (`/start`), not an article. Its content is `src/components/start/StartContent.mdx` and its figures are in `PamphletFigure.astro`. Its Qur'an quotations use M. A. S. Abdel Haleem, the site default (Ayoub, December 2026); the printed pamphlet uses _The Clear Quran_.
- Write `/start` for someone who has finished the pamphlet (Ayoub, December 2026): next steps come first (read the Qur'an, questions, visit a mosque, talk to a person), and the topics the pamphlet already covers come after them. Keep those topics, because the homepage also sends people here who haven't seen the pamphlet.
- Pamphlets are handed out in Tampa Bay now, and people elsewhere want to print them. Keep mosque links useful outside Tampa first, then local. The Fajr Labs masjid map covers the U.S. only. Questions go to salam@ourjamaah.org.
- The printed pamphlet stays as it is for now. A later edition may move to Our Jamaah or get a new design.
- Do not edit the pamphlet project from this repo unless the user asks. Pamphlet edits follow that project's print workflow.

## Styling

Before any styling, colour, theme or layout change, read [the design system](docs/design-system.md). Run `pnpm verify` when done.

- Reuse the shared site patterns before adding new presentation code.
- Use the shared tokens for color, spacing, typography, reading widths, corners, and controls. Add a named variant when a treatment repeats.
- Keep component CSS in the components layer. Keep one source of truth for shared styles and show supported variants on the development reference page.
- Verify changes on all consuming pages in both themes, at narrow widths, with enlarged text, and with keyboard focus.
- Aim for the look the design system describes: an evening scene with large pictures, few words, real depth and smooth motion.
- Give the means on the spot (the owner's rule, 2026-12-26). When a line invites the visitor to ask, contact, download or buy, put the email link (`salam@ourjamaah.org`), the TikTok link, the file or the shop link right there. Never send them to another page or section to choose again, and label a link by what the tap does ("Email this page", "Watch on TikTok: ...").

## SEO And Audit Notes

The site has been audited with `squirrel`/squirrelscan. Keep these in mind:

- Preserve canonical and social metadata in `src/pages/index.astro`.
- Preserve JSON-LD structured data unless replacing it with a more accurate equivalent.
- Keep `robots.txt` and `sitemap.xml` available at the site root.
- Cloudflare Pages static hosting should use `pnpm build` with `dist` as the build output directory. Do not add a Worker deploy command such as `npx wrangler versions upload` for this static site.
- CSP and X-Frame-Options warnings may remain hosting-level limitations unless configured in Cloudflare.
- Contact and privacy information stay compact sections in the footer unless the owner asks for separate pages.

## Agent skills

### Issue tracker

Track issues and specs as local Markdown under `.scratch/`. Before creating, reading, or updating tickets, read `docs/agents/issue-tracker.md`.

### Triage labels

Use the default five triage roles. Before assigning triage status, read `docs/agents/triage-labels.md`.

### Domain docs

Use a single-context layout. Before exploring domain concepts or proposing architectural changes, read `docs/agents/domain.md`.

## Git workflow

For branches, worktrees, pull requests or merging, read [the Git workflow](docs/branch-workflow.md).

## Shared video and graphics

Reusable video, animation and graphics work lives in the HyperFrames workspace (on the main PC: `C:\Users\User\Documents\hyperframes`, added to this T3 project as an extra folder). Before you use or change anything there, read its `AGENTS.md`, and check `shared/brand`, `shared/compositions` and `shared/assets` before you make new material. Copy the files this project needs; leave the originals in HyperFrames.
