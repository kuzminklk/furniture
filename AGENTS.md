# AGENTS.md

## Goal

Maintain and extend the rebuilt website and Supply CMS for **Салон-магазин «Альфа»** (`mebel-alfa.by`, ЧТУП «Меркурий», УНП `500042786`, г. Волковыск, ул. Советская, 6). The application is a trilingual (`ru`, `be`, `en`) architectural furniture e-commerce storefront with a built-in Supply CMS (`/{locale}/admin`) created under the [Digital Belarus](https://digital-belarus.vercel.app/en) studio.

Never invent client reviews, store branches, Trade Registry numbers, unverified phone numbers or fake partner factories. All factual store details live in `src/lib/site.ts` and are sourced from `docs/content/source-data.md`.

## Stack

- Next.js 16 App Router, React 19, TypeScript strict.
- `next-intl` 4 for locale routing (`localePrefix: 'always'`, default `ru`) and message catalogues (`messages/{ru,be,en}.json`).
- Hand-written CSS Modules and CSS custom properties (`src/styles/tokens.css`, `base.css`, `components.css`). No Tailwind, no external UI component kit.
- Typography: `Cormorant Garamond` (editorial display serif + italic) and `Manrope` (geometric sans with tabular numbers), loaded via `next/font/google` with full `cyrillic` and `cyrillic-ext` (Belarusian `ў`/`і`) subsets.
- Built-in Supply CMS (`/{locale}/admin` + `/api/cms/{catalog,auth,upload}`) backed by `data/catalog.json` with three storage modes: `github` (GitHub Contents API + Vercel rebuild), `local` (filesystem writes in dev) and `demo` (browser `localStorage` live overlay when server storage env vars are unset).
- Vitest for pure logic, validation and CMS auth tests.
- Deployment: Vercel (Next.js App Router + serverless route handlers).

## Commands

```bash
pnpm dev             # local dev server (redirects / → /ru)
pnpm build           # production build across all locales
pnpm start           # serve production build
pnpm typecheck       # tsc --noEmit
pnpm lint            # eslint .
pnpm check:i18n      # structural & placeholder parity across ru/be/en
pnpm check:catalog   # schema, trilingual completeness and local photo checks for data/catalog.json
pnpm test            # vitest run
pnpm check           # typecheck + lint + check:i18n + check:catalog + test
pnpm format          # prettier --write .
python3 scripts/generate-brand-assets.py  # regenerate icon.png & apple-icon.png
python3 scripts/generate-og.py            # regenerate public/og/{ru,be,en}.png
```

## Conventions

**Language policy.** User-facing copy is Russian, Belarusian and English. Code, comments, commit messages, README, AGENTS and all files under `docs/` are written in English. Russian (`messages/ru.json`) is the source catalogue; `be.json` and `en.json` mirror its exact key structure. Belarusian copy must use proper literary orthography (`ў`, `і`, typographic apostrophe `’`; never Russian `и`, `щ`, `ъ` except inside explicit language-name labels). English copy uses British spelling (`catalogue`, `instalments`, `colour`, `enquire`).

**Content separation.** UI chrome and page copy live in `messages/*.json`. Product supply data lives in `data/catalog.json` so non-technical staff can edit prices, stock, descriptions and photos via `/{locale}/admin`. Journal articles live in `src/content/journal.ts`. Always run `pnpm check:i18n` and `pnpm check:catalog` after content changes.

**Design rules — TYSHA-inspired Architectural Minimalism (Daylight Linen & Evening Walnut).**

- Light mode (`data-theme="light"`, default): Linen `#F5F2EC`, Sand `#E9E5DC`, Stone `#C9C8BD`, Bronze `#948264` (`--accent-text: #726146` for WCAG AA), Moss `#66685F` (`--muted: #5C5E55`), Olive `#3C3E34`, Ink `#292B25`.
- Dark mode (`data-theme="dark"`): Obsidian-Olive `#171814`, Smoked Olive `#21231D`, Dark Stone hairline `#3A3D33`, Lit Bronze `#B5A180` (`--accent-text: #CAB798`), Linen `#F5F2EC`.
- Reference semantic CSS variables from `src/styles/tokens.css`; never hardcode ad-hoc colours in component CSS Modules.
- Architectural `0px` corners on product cards, buttons, inputs, accordions and tables. Soft rounded corners (`14px`–`26px`) are reserved exclusively for floating hero preview cards and the featured collection frame; circular `50%` geometry is reserved for Bronze arrow badges, swatch dots and room hotspot `+` markers.
- Use `1px` Stone hairlines instead of drop shadows. Keep product photography warmly grounded on `--media-bg` rather than stark `#FFFFFF` cutouts.
- Zero-step pricing transparency: every product card displays its BYN price directly beneath the name. Product detail pages keep the **Dimensions** accordion open by default with explicit doorway-clearance guidance.

**Supply CMS rules.**

- Never expose `GITHUB_TOKEN`, `CMS_ADMIN_PASSWORD`, `CMS_SESSION_SECRET` or `TELEGRAM_BOT_TOKEN` via `NEXT_PUBLIC_*` variables.
- All mutating CMS routes (`/api/cms/catalog` `PUT`, `/api/cms/upload` `POST`) must verify the signed HTTP-only HMAC session cookie via `verifySessionToken()` when `CMS_ADMIN_PASSWORD` is set.
- Keep `validateCatalog()` strict: unique `id` and `slug`, valid `CategoryId`, non-negative finite `priceByn`, required `name.ru`.

**Accessibility.** One `h1` per page, semantic landmarks (`header`, `nav`, `main`, `footer`), skip link, keyboard-operable menus/accordions/modals, visible `:focus-visible` rings, WCAG AA contrast in both Light and Dark modes, and `prefers-reduced-motion` support.

**Git & submodule workflow.**

- This repository is a standalone submodule of `kuzminklk/artificial-intelligence` at `web/furniture`, and pointer updates propagate up to `kuzminklk/computer-science`.
- Always verify this submodule is on `main` (not detached `HEAD`) before committing. Push child commits to `origin main` before bumping pointers in `kuzminklk/artificial-intelligence` and `kuzminklk/computer-science`.
- Keep commits atomic and revertible in English; every commit must build and pass `pnpm check`. Never commit `.next/`, `node_modules/`, `.env*`, `.vercel/` or local runtime uploads (`public/uploads/*`).
- Every AI-authored commit ends with two Git trailers after a blank line:

```text
Agent: <harness name>
Model: <model id>
```

Example:

```bash
git commit -m "feat(cms): add bulk percentage price update" \
  --trailer "Agent: Antigravity" \
  --trailer "Model: Gemini Neon (XHigh)"
```

## Documentation map

- `docs/specs/` — route structure and Supply CMS functional specifications.
- `docs/decisions/` — architecture decision records.
- `docs/design/` — visual system, light/dark tokens and image credits.
- `docs/content/` — source audit from `mebel-alfa.by` and translation glossary.
- `docs/ops/` — GitHub, Vercel and Supply CMS environment variable runbook.
- `docs/qa/` — verification reports.
