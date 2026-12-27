# UI SDK, ReUI and Lumos

Checked December 24, 2026.

## UI SDK: switched

[UI SDK](https://ui-sdk.dev) is Vercel's library of unstyled, accessible components (Apache-2.0). shadcn added it as a base in [4.24.0](https://github.com/shadcn-ui/ui/releases). It is still beta, so `@ui-sdk/react` and `@ui-sdk/core` are pinned to exactly `0.1.0-beta.26`; update both together.

This site used Radix in one place, the `Slot` in `src/components/ui/button.tsx`. That button now wraps UI SDK's `Button`. To render a link, use `render={<a href="…" />}` instead of `asChild`. The button's JavaScript grew from 2.3 KB to about 15 KB gzip, on the article, printables and search pages. The homepage loads none of it.

Keep the native `<dialog>` and `<details>` elements. They need no JavaScript library and already work.

## ReUI: borrow designs, don't install

[ReUI](https://reui.io/llms.txt) has 1,265 free examples (MIT) and 702 paid blocks. Its code [needs Tailwind CSS v4](https://reui.io/docs/get-started.md), which this site does not have. Copy an idea into the site's own tokens where it helps:

| Where                          | ReUI idea                                                                     |
| ------------------------------ | ----------------------------------------------------------------------------- |
| `/search` with no results      | [Empty: No Results](https://reui.io/components/empty/c-empty-2)               |
| Contents list on long articles | [Scrollspy: Vertical Nav](https://reui.io/components/scrollspy/c-scrollspy-1) |
| Postcards on phones            | [Carousel: Thumbnail Strip](https://reui.io/components/carousel/c-carousel-9) |

## Lumos: trim, don't replace

Waiting for Ayoub's decision. The tokens and light and dark themes are worth keeping. Much of the copied Lumos code is unused: 34 of its 46 class names. Moving to Tailwind would touch up to 54 files with no clear gain for visitors.
