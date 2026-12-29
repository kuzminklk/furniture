# Supply CMS Specification

Status: implemented (v1, 2026-12-30)  
Related: [ADR 0002](../decisions/0002-supply-cms-architecture.md) | [Vercel Deployment](../ops/vercel-deployment.md)

## Goal

Enable non-technical staff at Салон-магазин «Альфа» to manage furniture supply—updating BYN prices, sale discounts, availability status, photos, dimensions and new arrivals—without editing source code or paying for an external SaaS CMS.

## Capabilities (`/{locale}/admin`)

1. **Supply KPIs:** Live totals for catalog size, In Stock, Made to Order, On Sale and average BYN price.
2. **Inline table editing:** Instant updates for Price (BYN), Compare-at/Old Price, Availability (`in_stock` / `made_to_order` / `out_of_stock`) and Featured flag.
3. **Full product editor:** Add, edit, duplicate or remove products; manage trilingual titles (`ru` required, `be`/`en` gracefully default to `ru` if left empty), SKU, auto-transliterated slug, brand, category, dimensions, sleeping area, materials and care notes.
4. **Photo manager:** Multi-file image upload with automatic client-side WebP compression (`max 1280px`), cover image selection, photo deletion and URL attachment.
5. **Bulk percentage price update:** Recalculate prices across all items, a single category or a specific factory (e.g. `+5%` rounded to `5 BYN` when a supplier updates its price list).
6. **JSON & CSV import/export:** Download the entire catalog as `catalog.json` or Excel-ready UTF-8 BOM `supply.csv`, or import a prepared JSON snapshot.

## Persistence Modes (`src/lib/cms-storage.ts`)

| Mode     | Trigger condition                                     | Behaviour                                                                                             |
| -------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `github` | `GITHUB_TOKEN` + `GITHUB_REPO` set in env             | Commits `data/catalog.json` and `public/uploads/*` via GitHub Contents API, revalidates and redeploys |
| `local`  | `NODE_ENV !== 'production'` or `CMS_LOCAL_WRITE=true` | Writes directly to local `data/catalog.json` and `public/uploads/`                                    |
| `demo`   | Production deploy without GitHub env vars             | Validates via API and saves preview edits in browser `localStorage`, updating the storefront live     |

## Authentication

When `CMS_ADMIN_PASSWORD` is configured, `POST /api/cms/auth` performs a timing-safe comparison and issues a 12-hour HMAC-SHA256 signed `HttpOnly` cookie (`alfa_cms_session`). All mutating CMS routes reject unauthenticated calls with `401`.
