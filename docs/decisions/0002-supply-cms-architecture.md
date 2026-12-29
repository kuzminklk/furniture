# ADR 0002: Built-in Supply CMS with Pluggable Git/Local/Demo Storage

Date: 2026-12-30  
Status: accepted

## Context

Showroom staff need a simple CMS to update furniture supply (prices, photos, availability, discounts) without developer intervention, yet deploying an external database-backed CMS (Payload + Postgres, Strapi, Sanity) introduces recurring infrastructure setup, accounts and vendor coupling before the client even approves the redesign.

## Decision

Build a dedicated, trilingual **Supply CMS** directly inside the Next.js application at `/{locale}/admin`, backed by a strongly validated `data/catalog.json` repository file and three transparent storage adapters (`github`, `local`, `demo`) in `src/lib/cms-storage.ts`, guarded by an optional HMAC-signed password session (`CMS_ADMIN_PASSWORD`).

## Consequences

- Works immediately on Vercel with zero paid databases or external CMS accounts: showroom owners can test editing prices and uploading photos immediately in Demo Mode and see live changes on the storefront.
- Enabling permanent multi-user server persistence on Vercel takes only three environment variables (`GITHUB_TOKEN`, `GITHUB_REPO`, `CMS_ADMIN_PASSWORD`), automatically keeping full Git history for every price or photo edit.
- Future migration to PostgreSQL, Turso or Vercel Blob only requires adding one adapter inside `src/lib/cms-storage.ts`.
