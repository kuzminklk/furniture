## About

### Description

«Салон-магазин „Альфа“» (`mebel-alfa.by`, ЧТУП «Меркурий», УНП `500042786`) is the rebuilt trilingual e-commerce website and built-in **Supply CMS** for a furniture showroom in Volkovysk, Belarus (`г. Волковыск, ул. Советская, 6`). Built from scratch by [Digital Belarus](https://digital-belarus.vercel.app/en) ([Daniel Kuzmin](https://kuzminklk.vercel.app/about)) to replace the legacy WordPress/WooCommerce storefront with a fast, transparent Next.js 16 architecture in Russian (`ru`), Belarusian (`be`) and English (`en`).

All authentic showroom content was migrated from `mebel-alfa.by`: 26 real products across 7 clean categories (sofas & soft furniture, armchairs & chairs, bedrooms & beds, living rooms & modular suites, kitchens & dining, wardrobes & hallways, lighting & decor), exact BYN pricing where published, official Black Red White (BRW) brand section, 14 partner factories, real Halva (2 / 4 mo) and Karta Pokupok (4 mo) interest-free instalment terms, facade-care guides (AlbiCo, film MDF, HPL plastic), and verified Volkovysk showroom contact and legal details.

The visual language — **Warm Architectural Minimalism** — is inspired by the [TYSHA Furniture E-commerce UI/UX Case Study](https://www.behance.net/gallery/259478911/TYSHA-Furniture-E-commerce-Website-UIUX-Case-Study) and tuned across two full colour modes: **Daylight Linen** (`#F5F2EC` / `#E9E5DC` / `#292B25`) and **Evening Walnut** (`#171814` / `#21231D` / `#F5F2EC`), anchored by Stone hairlines (`#C9C8BD`), Bronze accents (`#948264`), Moss secondary ink (`#66685F`) and Olive architectural bars (`#3C3E34`). Typography pairs `Cormorant Garamond` (Cyrillic editorial serif + italic) with `Manrope` (geometric Cyrillic sans with tabular numbers).

The built-in **Supply CMS** (`/{locale}/admin`) lets non-technical showroom staff update BYN prices inline, run bulk percentage price adjustments by category or factory, toggle stock status, edit trilingual product cards, upload/compress photos and export/import JSON or CSV — supporting three persistence adapters (`github` via GitHub Contents API + Vercel auto-deploy, `local` filesystem writes in development, and zero-config interactive `demo` preview mode in the browser).

![Alfa Furniture Showroom — Product Detail & Supply CMS](docs/qa/screenshots/desktop-pdp.jpg)

### Technologies

Development: Visual Studio Code, Artificial intelligence assistance  
Framework: Next.js 16 (App Router), React 19, TypeScript (strict)  
Internationalisation: next-intl 4 — Russian (`ru`), Belarusian (`be`), English (`en`)  
Styling: hand-written CSS Modules, CSS custom properties, Daylight Linen & Evening Walnut themes  
Design system: Cormorant Garamond + Manrope (Cyrillic + Belarusian `ў`/`і`), 12-column architectural grid, 0-step price transparency, open-by-default dimensions  
CMS & APIs: built-in Supply CMS (`/{locale}/admin`, `/api/cms/*`), pluggable GitHub/local/demo persistence, photo upload, bulk pricing, JSON/CSV import-export, serverless order & inquiry endpoints (`/api/orders`, `/api/inquiries`)  
Graphics: inline SVG geometric `AlfaMark`, studio-graded local WebP product photography, bespoke editorial interior plates, generated PNG app icons and per-locale Open Graph cards  
Formatting and checks: Prettier, ESLint, TypeScript, Vitest, custom i18n & catalog validators  
Deployment: Vercel (Next.js App Router + serverless API routes)  
Version control: Git, GitHub

### Documentation

- [AGENTS.md](AGENTS.md) — project guide and rules for artificial-intelligence agents
- [docs/README.md](docs/README.md) — documentation index and contributor reading order
- [docs/specs/site-structure.md](docs/specs/site-structure.md) — routes, sections and acceptance criteria
- [docs/specs/supply-cms.md](docs/specs/supply-cms.md) — Supply CMS workflows, storage modes and security
- [docs/decisions](docs/decisions) — architecture decision records (ADRs)
- [docs/design/visual-language.md](docs/design/visual-language.md) — TYSHA-inspired palette, dark/light tokens and typography
- [docs/design/image-credits.md](docs/design/image-credits.md) — product photography and editorial asset inventory
- [docs/content/source-data.md](docs/content/source-data.md) — verified content audit from `mebel-alfa.by`
- [docs/content/translation-notes.md](docs/content/translation-notes.md) — RU / BE / EN translation policy and glossary
- [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md) — GitHub, Vercel and CMS environment variable runbook

## State

### Path

Built from scratch in Antigravity (`Gemini Neon (XHigh)`) following the Digital Belarus sibling conventions.

1. Audited `https://mebel-alfa.by/` across homepage, 13 legacy categories, 26 representative products, legal requisites (`ЧТУП «Меркурий»`, `УНП 500042786`), 14 partner brands and 5 `/novosti/` guides; recorded findings in [docs/content/source-data.md](docs/content/source-data.md)
2. Studied the [TYSHA Furniture E-commerce UI/UX Case Study](https://www.behance.net/gallery/259478911/TYSHA-Furniture-E-commerce-Website-UIUX-Case-Study) and distilled the 7-tone Linen/Sand/Stone/Bronze/Moss/Olive/Ink visual system plus a matched Evening Walnut dark theme
3. Migrated and studio-graded 33 real furniture photographs from `mebel-alfa.by` into local WebP assets, created bespoke editorial showroom plates, and generated app icons and per-locale Open Graph images
4. Seeded `data/catalog.json` with 26 trilingual (`ru`/`be`/`en`) real products and authored structurally synced message catalogues in `messages/{ru,be,en}.json`
5. Built the full-bleed architectural Home page, filterable Catalog, Product Detail pages (with open-by-default dimensions and doorway clearance reminders), Interiors, About, Journal, Contacts (replacing the broken legacy form), Shopping Bag, 3-step Checkout + Confirmation, Privacy and Credits routes
6. Built the integrated **Supply CMS** (`/{locale}/admin`) with inline BYN price editing, photo upload, product editor, bulk percentage price recalculation, JSON/CSV import-export and pluggable GitHub/local/demo storage
7. Verified TypeScript strict mode, ESLint, i18n parity, Belarusian orthography, catalog integrity, Vitest unit tests, production build and headless visual rendering in Light & Dark modes

### Pages

| Route                      | Contents                                                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/{locale}`                | Home: Hero + quick picks → New Arrivals → Tactile Materials → Category Index → Room Hotspots → Triptych → 14 Factories & 0% Instalments → Journal |
| `/{locale}/catalog`        | Filterable catalogue (category tabs, material/brand/price/availability filters, search, sort, pagination)                                         |
| `/{locale}/catalog/[slug]` | Product detail: gallery, finishes, BYN price & 0% monthly note, open-by-default dimensions, cross-sell                                            |
| `/{locale}/interiors`      | BRW modular collections and bespoke kitchen & cabinet design service                                                                              |
| `/{locale}/about`          | Showroom story (ЧТУП «Меркурий»), 4 core pillars and all 14 partner factories                                                                     |
| `/{locale}/journal`        | Care guides and instalment terms migrated from `/novosti/`                                                                                        |
| `/{locale}/journal/[slug]` | Individual care & instalment guide pages (4 articles × 3 locales)                                                                                 |
| `/{locale}/contacts`       | Volkovysk showroom address, landline phones, hours, legal details, Yandex Maps link and enquiry form                                              |
| `/{locale}/cart`           | Shopping bag with quantity steppers, upfront Volkovysk delivery fee and 4-month instalment estimate                                               |
| `/{locale}/checkout`       | Single-page 3-step reservation/order flow (Contacts → Delivery → Payment/Instalments) + Confirmation                                              |
| `/{locale}/admin`          | Built-in Supply CMS for updating prices, availability, photos, discounts and adding/editing products                                              |
| `/{locale}/privacy`        | Privacy policy and local-storage disclosure                                                                                                       |
| `/{locale}/credits`        | Imagery, typography, TYSHA inspiration and Digital Belarus engineering credits                                                                    |

### To-dos

- Connect `GITHUB_TOKEN`, `GITHUB_REPO` and `CMS_ADMIN_PASSWORD` in Vercel Environment Variables when handing over live Supply CMS access to showroom managers
- Optionally configure `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` so `/api/orders` and `/api/inquiries` deliver instant Telegram notifications
- Confirm Trade Registry (`Торговый реестр`) registration number and exact showroom delivery tariffs with ЧТУП «Меркурий» before pointing `mebel-alfa.by` DNS
- Expand `data/catalog.json` with additional seasonal models via the built-in Supply CMS

## Usage

### Requirements

Node.js 24+, pnpm 11+.

### Install

```bash
pnpm install
```

### Run

```bash
pnpm dev          # http://localhost:3000 → redirects to /ru
```

### Build

```bash
pnpm build        # production build across ru, be and en
pnpm start        # serve the production build
```

### Check

```bash
pnpm check        # typecheck + lint + i18n parity + catalog schema + Vitest unit tests
pnpm format       # write Prettier formatting
```

### Regenerate brand & OG assets

```bash
python3 scripts/generate-brand-assets.py
python3 scripts/generate-og.py
```

### Visit

Production: [https://furniture-six-azure.vercel.app](https://furniture-six-azure.vercel.app) ([https://furniture-kuzminklk-projects.vercel.app](https://furniture-kuzminklk-projects.vercel.app))

Repository: [https://github.com/kuzminklk/furniture](https://github.com/kuzminklk/furniture) (Vercel project `furniture`, team `kuzminklk-projects`, connected to `main` for automatic deployments; see [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md)).

### Clone

```bash
git clone https://github.com/kuzminklk/furniture
```

## Structure

```text
data/catalog.json       single source of truth for trilingual product supply (editable via Supply CMS)
messages/               ru.json (source), be.json, en.json — UI & editorial copy
public/
  images/products/      studio-graded WebP furniture photos migrated from mebel-alfa.by
  images/editorial/     architectural hero, craftsmanship macro, living lookbook, kitchen & showroom plates
  images/materials/     tactile walnut, bouclé, travertine and linen swatch tiles
  og/                   per-locale Open Graph cards (ru.png, be.png, en.png)
  uploads/              local CMS photo upload target (git-ignored)
scripts/                i18n parity, catalog validator, brand icon & OG card generators
src/app/[locale]/       localized routes (home, catalog, interiors, about, journal, contacts, cart, checkout, admin, privacy, credits)
src/app/api/            CMS routes (/api/cms/{catalog,auth,upload}) + /api/orders + /api/inquiries
src/components/
  brand/                AlfaMark geometric arch monogram
  cart/                 CartView and 3-step CheckoutView
  catalog/              ProductCard, CatalogView, ProductDetailView
  cms/                  SupplyCmsManager (inline table, editor drawer, photo upload, bulk pricing, JSON/CSV)
  layout/               Header, Footer, ThemeSwitcher
  providers/            StoreProvider (cart + live CMS demo overlay)
  sections/             HomeSections, ContactForm
  ui/                   crisp stroke icons
src/content/            journal articles (migrated & localised from mebel-alfa.by)
src/i18n/               next-intl routing, request and navigation helpers
src/lib/                site constants, catalog types, BYN formatting/filtering, CMS auth & storage adapters, SEO helpers
src/styles/             tokens.css (Daylight Linen & Evening Walnut), base.css, components.css, pages.module.css
tests/                  Vitest unit tests for formatting, filtering, bulk pricing, CMS validation & auth
docs/                   specs, decisions, design, content, ops, qa
```

## Content & language policy

User-facing copy is Russian (`ru`), Belarusian (`be`) and English (`en`); code, comments, commits and documentation are written in English. Russian is the source catalogue; `be.json` and `en.json` mirror its exact structure, verified by `pnpm check:i18n`. See [docs/content/translation-notes.md](docs/content/translation-notes.md).

## Credits

Visual direction inspired by the [TYSHA Furniture E-commerce Website UI/UX Case Study](https://www.behance.net/gallery/259478911/TYSHA-Furniture-E-commerce-Website-UIUX-Case-Study) on Behance. Original furniture photography and real business content migrated from [mebel-alfa.by](https://mebel-alfa.by/) (Салон-магазин «Альфа», ЧТУП «Меркурий», г. Волковыск). Typefaces: Cormorant Garamond and Manrope (SIL Open Font License 1.1). Designed and engineered by [Digital Belarus](https://digital-belarus.vercel.app/en).

## License

MIT — see [LICENSE](LICENSE).
