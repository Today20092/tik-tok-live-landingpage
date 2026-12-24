# Cloudflare Pages deployment

The static Astro site builds on Cloudflare Pages from the GitHub repository
`Today20092/tik-tok-live-landingpage`.

- Account: `de011be818652cd288a0b1d934502de3`
- Pages project: `tik-tok-live-landingpage`
- Production branch: `master`
- Build command: `pnpm build && node scripts/check-mobile-hub.mjs`
- Build output: `dist`
- Environment: `NODE_VERSION=22`, `PNPM_VERSION=11.21.0`
- Pages URL: https://tik-tok-live-landingpage.pages.dev
- Custom domain: https://islam.ayoubabed.xyz

Cloudflare's Git integration builds and deploys pushes automatically. GitHub
Actions runs validation only. No deployment API token is stored in GitHub.

One Pages Function, `functions/api/live.ts`, answers `/api/live` with whether
Ayoub is live on TikTok. Everything else is static. TikTok refuses requests from
Cloudflare (403, tested December 24, 2026), so `tools/tiktok-live`, a small Rust
program on the home Ubuntu machine (`dell-t3`), asks TikTok once a minute and
POSTs the answer. The Function keeps it in the KV namespace `islam-live-status`
(binding `LIVE_STATUS`, production and preview share it) for 15 minutes. With no
news the answer is `unknown` and the banner keeps its neutral wording.

- The sender's key exists only on that machine, in `~/.config/tiktok-live/header`
  (`Authorization: Bearer …`). The Function holds its SHA-256. To replace the key,
  write a new file and put `sed "s/^Authorization: //" <file> | tr -d "\n" | sha256sum`
  in `SENDER_HASH`.
- Install or update: copy `tools/tiktok-live` there, `cargo build --release`,
  copy the binary to `~/.local/bin/` and the `.service` file to
  `~/.config/systemd/user/`, then `systemctl --user enable --now tiktok-live`.
  `journalctl --user -u tiktok-live` shows each change and every failure.
- `astro dev` does not run the Function. After `pnpm build`, use
  `pnpx wrangler pages dev dist`; without `--kv LIVE_STATUS` it answers `unknown`.
  Run `pnpm test:live` after changing the Function, `cargo test` after the program.

Draft articles are excluded from production. Preview them with `pnpm dev`.

Build history and rollbacks are available in the Cloudflare Pages dashboard.
Do not use Worker deployment commands for this project.
