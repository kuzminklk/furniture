# ADR 0001: Next.js 16 App Router, next-intl 4 & Hand-Written CSS Modules

Date: 2026-12-30  
Status: accepted

## Context

The project rebuilds `mebel-alfa.by` from scratch under the Digital Belarus studio conventions (`digital-belarus`, `tavkor-plus`, `rubens`, `happy-people`), requiring trilingual routing (`ru`, `be`, `en`), both light and dark themes, strong SEO and zero bloated runtime dependencies.

## Decision

1. Use **Next.js 16 (App Router)**, **React 19** and **TypeScript (strict)**.
2. Use **next-intl 4** with `localePrefix: 'always'`, default locale `ru`, and structurally validated catalogues (`messages/{ru,be,en}.json`) checked by `scripts/check-i18n.mjs`.
3. Use **hand-written CSS Modules** plus centralized semantic CSS tokens (`src/styles/tokens.css`) implementing **Daylight Linen** (`data-theme="light"`) and **Evening Walnut** (`data-theme="dark"`) with a zero-flash inline init script in `src/app/[locale]/layout.tsx`.
4. Pair **Cormorant Garamond** and **Manrope** via `next/font/google` instead of TYSHA's Latin-only Albert Sans so Russian and Belarusian (`ў`, `і`) render crisply with tabular numbers.

## Consequences

- Complete parity with sibling studio repositories and minimal dependency surface (`next`, `next-intl`, `react`, `react-dom`).
- Zero third-party analytics, font CDN flicker or CSS framework lock-in.
