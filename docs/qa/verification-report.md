# Verification Report — Салон-магазин «Альфа»

Date: 2026-12-30  
Build: Next.js 16.4.6 (Turbopack), React 19.3.1, next-intl 4.16.2

## Automated Checks

| Gate                     | Command              | Result                                                                   |
| ------------------------ | -------------------- | ------------------------------------------------------------------------ |
| TypeScript (strict)      | `pnpm typecheck`     | PASS — 0 errors                                                          |
| ESLint                   | `pnpm lint`          | PASS — 0 errors, 0 warnings                                              |
| i18n parity (`ru/be/en`) | `pnpm check:i18n`    | PASS — 413 strings in sync across `ru`, `be`, `en`; BE orthography clean |
| Catalog validation       | `pnpm check:catalog` | PASS — 26 trilingual products, all 33 local WebP photos verified         |
| Unit tests (Vitest)      | `pnpm test`          | PASS — 2 test files, 10/10 tests passing                                 |
| Production build         | `pnpm build`         | PASS — 128/128 pre-rendered pages + 5 API routes + sitemap/robots        |

## Browser Visual & Functional QA (`http://localhost:3100`)

1. **Desktop `1440×900` — Home (`/ru`), Light & Dark themes:**
    - Verified zero console errors, zero broken image requests, zero horizontal overflow.
    - Verified `ThemeSwitcher` transitions seamlessly between Daylight Linen (`data-theme="light"`) and Evening Walnut (`data-theme="dark"`).
    - Verified Interactive Living Room Lookbook `+` hotspots dynamically switch the featured product popover.
2. **Belarusian Catalogue (`/be/catalog`):**
    - Verified clean literary Belarusian copy (`ў`, `і`, typographic apostrophe `’`), studio-graded Sand photography, transparent BYN prices, pagination across 26 items and live category filtering.
3. **English PDP, Cart & 3-Step Checkout (`/en/catalog/divan-krovat-uglovoj-emiliya-2` → `/en/cart` → `/en/checkout`):**
    - Verified localized `EMILIYA COLLECTION` eyebrow, uncropped studio product framing (`object-fit: contain`), open-by-default Dimensions (`295 × 175 × 92 cm`, sleeping area `235 × 145 cm`, doorway fit notice), Add to Bag, and consistent running total (`3,628 BYN`) across Cart and Checkout.
4. **Built-in Supply CMS (`/ru/admin`):**
    - Verified KPI summary cards, searchable 26-row inline-editable table, product editor modal, bulk price modal and interactive demo mode notice.
5. **Mobile `390×844` (`/ru` & `/ru/catalog`):**
    - Verified zero horizontal overflow on both Home and Catalog after wrapping toolbar controls.
    - Verified mobile navigation drawer (`#alfa-mobile-menu`) opens cleanly outside the `<header>` stacking context with all 6 navigation links, language selector, theme switcher and Volkovysk showroom contacts.
