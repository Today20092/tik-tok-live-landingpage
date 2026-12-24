# Community publishing stack

Checked 2026-12-24. "Source read" means the repository at that day's HEAD. Nothing was built or run.

## Answer

Build the community part inside this Astro site: move Pages to Workers, use Better Auth and D1, keep the current MDX articles in git, and keep member content in your own tables. Do not adopt EmDash yet. It covers much of the publishing side, but it lacks open signup, a review queue and member-editable profiles.

## 1. EmDash

- Exists, MIT, `emdash` 1.8.0 (2026-12-14). Announced as beta 2026-04-01; 1.0 on 2026-09-28. README says stable and production ready; first-party plugins are still 0.x. Young: about 3 months past 1.0, 312 open issues and PRs.
- Runs on Workers + D1 + R2 (KV sessions, a Durable Object for co-editing, a cron trigger). Sandboxed plugins need Workers Paid.
- Existing Astro 6+ site: yes, as an integration. Needs an adapter and the admin is React. Content lives in the database, so member articles would be separate from the git MDX collections.

| Feature            | State (source read and docs)                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Self-signup        | Partial. Email-verified, only for allowlisted email domains, each with a default role. Listing `gmail.com` and similar would approximate open signup. Needs an email provider. |
| Roles              | Subscriber, Contributor, Author, Editor, Admin                                                                                                                                 |
| Review workflow    | Partial. Contributors save drafts that someone else must publish. I found no submit button, pending state or review queue. Editorial comments on entries exist.                |
| Bylines / profiles | Bylines have name, bio, avatar, website. Managing them needs Editor, so members cannot edit their own public profile.                                                          |
| Comments           | Yes: moderation (including "first time only"), Turnstile, rate limits. One level of replies in the component.                                                                  |
| Reactions          | On comments, "like" only. No article reactions found.                                                                                                                          |
| Login              | Passkey first; magic link; GitHub, Google, Microsoft, Atmosphere. No passwords. Cloudflare Access mode disables signup.                                                        |

Missing for this goal: open signup, self-service profiles, submit-for-review, richer reactions, and writing outside the CMS admin UI (`/_emdash/admin`).

Sources: [repo](https://github.com/emdash-cms/emdash), [auth docs](https://github.com/emdash-cms/emdash/blob/main/docs/src/content/docs/guides/authentication.mdx), [existing project](https://github.com/emdash-cms/emdash/blob/main/docs/src/content/docs/existing-project.mdx), [Cloudflare deploy](https://github.com/emdash-cms/emdash/blob/main/docs/src/content/docs/deployment/cloudflare.mdx), [1.0 report](https://cloudchangelog.com/cloudflare/cloudflare-blog-2026-09-28-2fd8f946519a)

## 2. Better Auth

- `better-auth` 1.7.32 (latest tag), MIT. 1.8 is in beta.
- D1: pass the binding as `database: env.DB`; auto-detected ([docs source](https://github.com/better-auth/better-auth/blob/main/docs/content/blogs/1-5.mdx)).
- Astro: catch-all API route plus middleware that fills `Astro.locals` ([integration](https://better-auth.com/docs/integrations/astro)).
- Plugins available: admin (roles, ban), magic link, email OTP, passkey, captcha (Turnstile), username ([plugins](https://better-auth.com/docs/plugins)).
- Workers: needs `nodejs_compat` (default for compatibility dates from 2026-08-04) ([guide](https://better-auth.com/docs/guides/cloudflare)). Password hashing is scrypt: native `node:crypto` under the `node` export condition, pure JS otherwise. 2025 community reports show "exceeded CPU" on sign-in. **Not confirmed** which variant a Workers build picks. Avoid the issue: no passwords; use Google sign-in plus email OTP. Email OTP keeps a phone user in the same browser, unlike a magic link opened inside a mail app (my judgment).

## 3. Astro 7 on Cloudflare

- Pages stay prerendered by default; add `export const prerender = false` only to account, editor and API routes ([on-demand rendering](https://docs.astro.build/en/guides/on-demand-rendering/)). Server islands also work with the adapter.
- `@astrojs/cloudflare` 15.0.0 (peer `astro ^7.5.0`; this repo declares `^7.4.13`). The adapter **dropped Pages support in v13**, so a Pages to Workers move is required ([adapter docs](https://docs.astro.build/en/guides/integrations-guide/cloudflare/#removed-cloudflare-pages-support), [migration guide](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/)). v15 uses `cloudflare.config.ts` and the `cf` CLI. Update `docs/deployment.md` when moving.

## 4. Cloudflare costs (Workers Paid, $5/month)

| Service                                                                     | Included per month                              | Overage                                                 |
| --------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------- |
| [Workers](https://developers.cloudflare.com/workers/platform/pricing/)      | 10M requests, 30M CPU ms; static assets free    | $0.30/M requests; $0.02/M CPU ms                        |
| [D1](https://developers.cloudflare.com/d1/platform/pricing/)                | 25B rows read, 50M written, 5 GB                | $0.001/M read; $1/M written; $0.75/GB                   |
| [KV](https://developers.cloudflare.com/kv/platform/pricing/)                | 10M reads; 1M each writes, deletes, lists; 1 GB | $0.50/M reads; $5/M writes etc.; $0.50/GB               |
| [R2](https://developers.cloudflare.com/r2/pricing/)                         | 10 GB, 1M class A, 10M class B; no egress fee   | $0.0185/GB from 2027-01-01; $4.50/M A; $0.36/M B        |
| [Images](https://developers.cloudflare.com/images/pricing/) transformations | 5,000 unique (Images Free)                      | $0.50 per 1,000 on paid Images; on Free, new ones error |
| [Turnstile](https://developers.cloudflare.com/turnstile/plans/)             | Free: 20 widgets, unlimited challenges          | Enterprise only                                         |

[Email Service sending](https://developers.cloudflare.com/email-service/platform/pricing/): arbitrary recipients on Workers Paid; 3,000/month included, then $0.35 per 1,000. Still labelled **Beta** ([overview](https://developers.cloudflare.com/email-service/)). New accounts get an unpublished, conservative [daily limit](https://developers.cloudflare.com/email-service/platform/limits/) that grows with reputation.

[Resend](https://resend.com/pricing) free: 3,000/month, **100/day**, 3 domains; Pro from $20/month.

At this audience size the expected bill is the existing $5 (estimate).

## 5. Editor

- **Tiptap** 3.35.3: editor is MIT and free; comments and collaboration are paid platform features ([pricing](https://tiptap.dev/pricing)). Recommended.
- **Lexical** 0.54.0 (MIT, Meta): the alternative. Still 0.x.
- Phone usability of either was **not tested**. Try both on real phones with a small toolbar (heading, bold, link, list, quote), including Arabic and RTL.
- Store Tiptap **JSON**, not HTML or MDX. Never compile member input as MDX: MDX executes code.
- Render on the server with [`@tiptap/static-renderer`](https://github.com/ueberdosis/tiptap-docs/blob/main/content/docs/editor/api/utilities/static-renderer.mdx) and the same small extension list. Validate on write: allowlisted node and mark types and attributes, `https`/`mailto` links only, size and depth caps. The client's link check is not a trust boundary. If HTML paste or import is ever accepted, add an allowlist sanitiser.
- Comments: plain text with line breaks and auto-links. No editor needed.

## 6. Comments and reactions

- [Garrul](https://github.com/KingPin/Garrul): Apache-2.0, v2.53.0 (2026-12-18), Workers + D1 + KV, threads, emoji reactions, moderation queue, email digests. The strongest option, but young (created 2026-05, 68 stars) and it has its **own OAuth logins**; I found no way to use our session in its README.
- [cf-comments](https://github.com/ChiyoYuki/cf-comments): no licence, 0 stars. Skip.
- Remark42 needs a separate server (see `docs/community-platform-research.md`).

With our own accounts required, build on own tables: `comments(id, article, parent_id, user_id, body, status)` and `reactions(target, user_id, kind, unique)`. One reply level suits phones. You then own rate limits, reporting and moderation UI. If anonymous or social-login comments are enough and no profiles are wanted, Garrul beats building.

## 7. Full alternatives

- **Ghost**: [Ghost(Pro)](https://ghost.org/pricing/) $18/month (1 staff), $29 (3), $199 (15), billed yearly; contributors do not count. Self-host needs Node + MySQL on a VPS ([hosting](https://docs.ghost.org/hosting)), not Workers. Good newsletter publishing, weak member profiles and community writing.
- **Discourse**: [hosted](https://www.discourse.org/pricing) Free (2 staff, 20k emails) or Pro $100/month; not on Workers. Excellent signup, profiles, replies, reactions and moderation; it is a forum, not an article site. Cheapest way to test whether people will participate.
- **WordPress multi-author**: free software, PHP + MySQL hosting (a few dollars a month, not verified); no native PHP on Workers. Has pending review and author roles built in (general knowledge, not rechecked), but replaces this site and adds plugin upkeep.

## 8. TanStack

Judgment, not doc findings.

- **Form** (1.33.6): maybe, for the profile and article forms. Native forms with [Astro Actions](https://docs.astro.build/en/guides/actions/) and Zod (already installed) are enough to start.
- **Query** (5.108.9): maybe later, if the comment island's optimistic reactions and pagination get awkward. Each Astro island is a separate React root.
- **Table** (9.3.7): only for a large moderation or user list. Better Auth admin plus a plain list is enough.
- **Start**: no. It is a second app framework.
- **DB** (1.0 release candidate): no. Client-side sync is not needed.

## Recommended stack

Astro 7 on Workers (prerender by default) · Better Auth (Google + email OTP, admin, captcha/Turnstile) · D1 · R2 for photos, resized to a fixed size on upload · Tiptap JSON · own comment, reaction and article tables with `draft → pending → published/rejected` · Cloudflare Email Service, Resend as fallback.

Order: Workers move; accounts and profiles; comments and reactions on existing articles; member articles with review last.

Not covered here: terms, privacy notice, account deletion, minimum age, photo moderation, D1 backup and restore. All are needed before public signup.

## Biggest uncertainty

Whether members will write and comment at all, and whether one person can moderate it. The technology is cheap; moderating user content, especially religious content, is the recurring cost. Test demand before building member articles.

Technical unknowns: Email Service deliverability and daily limit for a new sender; EmDash may close its gaps soon (see its [roadmap](https://github.com/emdash-cms/emdash/blob/main/ROADMAP.md)).
