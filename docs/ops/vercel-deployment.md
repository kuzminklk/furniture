# Vercel Deployment & Supply CMS Operations Runbook

## Repository & Hosting

- **Standalone repository:** `https://github.com/kuzminklk/furniture` (public, default branch `main`, repo ID `1517273159`)
- **Monorepo submodule path:** `web/furniture` inside `kuzminklk/artificial-intelligence` (propagating up to `kuzminklk/computer-science`)
- **Vercel scope / team:** `kuzminklk-projects` (`team_eKHdlzyIpIXyna81thEhuUi0`)
- **Vercel project:** `furniture` (`prj_2YSZdvd0NWU7EXOIK4i9PZkxR63g`, framework Next.js, Node 26.x, `ssoProtection: preview`)
- **Production URLs:** <https://furniture-six-azure.vercel.app> (primary), <https://furniture-kuzminklk-projects.vercel.app>
- **Initial verified deployment:** `dpl_7TSbQhAVoYRY8sasV7M5t3b7pP62` (`READY`, HTTP `200` verified across `/ru`, `/be`, `/en`, `/ru/catalog`, `/ru/admin`, `/sitemap.xml`, `/robots.txt`, `/api/cms/catalog`)

## Environment Variables (Optional — Zero-Config Demo Works Without Them)

| Variable               | Required for                          | Example / notes                                                           |
| ---------------------- | ------------------------------------- | ------------------------------------------------------------------------- |
| `CMS_ADMIN_PASSWORD`   | Password-protecting `/{locale}/admin` | Strong showroom manager password (enables signed `HttpOnly` sessions)     |
| `CMS_SESSION_SECRET`   | Signing CMS session cookies           | Random 32+ char secret (falls back to `CMS_ADMIN_PASSWORD`)               |
| `GITHUB_TOKEN`         | Server persistence on Vercel          | Fine-grained PAT with `Contents: Read and write` on `kuzminklk/furniture` |
| `GITHUB_REPO`          | Server persistence on Vercel          | `kuzminklk/furniture`                                                     |
| `GITHUB_BRANCH`        | Target branch for CMS commits         | `main` (default)                                                          |
| `TELEGRAM_BOT_TOKEN`   | Instant order/inquiry alerts          | Optional Telegram bot token for `/api/orders` & `/api/inquiries`          |
| `TELEGRAM_CHAT_ID`     | Instant order/inquiry alerts          | Target showroom manager chat ID                                           |
| `NEXT_PUBLIC_SITE_URL` | Custom domain canonical URLs          | e.g. `https://mebel-alfa.by` (auto-detects Vercel URL if unset)           |

## First Deployment Steps

1. Create public repository `kuzminklk/furniture` on GitHub and push `main`.
2. In Vercel dashboard (`kuzminklk-projects`): **Add New… → Project → Import Git Repository → `kuzminklk/furniture`**.
3. Keep Root Directory `./`, Framework Next.js, Node 24.x, and deploy.
4. Verify HTTP `200` on `/ru`, `/be`, `/en`, `/ru/catalog`, `/ru/admin`, `/sitemap.xml` and `/robots.txt`.
5. Register as a submodule in `kuzminklk/artificial-intelligence` (`git submodule add -b main git@github.com:kuzminklk/furniture.git web/furniture`) and bump the pointer in `kuzminklk/computer-science`.
