# Image & Asset Credits

## Product Photography (`public/images/products/*.webp`)

All 33 product and modular collection images were migrated directly from the client's existing website (`https://mebel-alfa.by/wp-content/uploads/...`), converted to local WebP files, and studio-graded onto a warm Sand backdrop (`#F2EFE8` → `#E5E0D5`) where legacy cutouts used stark `#FFFFFF`.

## Editorial Interior & Material Plates (`public/images/editorial/`, `public/images/materials/`)

- `hero-showroom.webp` & `footer-showroom.webp` — bespoke architectural walnut & bouclé showroom interior plate generated for the Alfa Furniture redesign.
- `materials-craft.webp` + `materials/{walnut,boucle,travertine,linen}.webp` — bespoke walnut joinery, bouclé, travertine and linen macro still life and derived swatch tiles.
- `kitchen-editorial.webp` — bespoke minimalist cashmere-sand kitchen and walnut dining space editorial plate.
- `living-lookbook.webp` — warmly graded interior ensemble adapted from the BRW Koen living room photograph on `mebel-alfa.by`.
- `bedroom-editorial.webp` — studio-composed editorial plate featuring the real Sav-Line Zabava upholstered storage bed from `mebel-alfa.by`.

## Brand & Social Assets

- `public/favicon.svg`, `public/icon.png`, `public/apple-icon.png` — generated geometric `AlfaMark` double-arch portal monogram (`scripts/generate-brand-assets.py`).
- `public/og/{ru,be,en}.png` — generated per-locale 1200×630 Open Graph preview cards (`scripts/generate-og.py`).

## Typefaces

- **Cormorant Garamond** and **Manrope** — SIL Open Font License 1.1, self-hosted at build time via `next/font/google`.
