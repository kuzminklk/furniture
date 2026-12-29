# Site Structure Specification

Status: implemented (v1, 2026-12-30)  
Related: [Supply CMS](supply-cms.md) | [Visual Language](../design/visual-language.md) | [ADR 0001](../decisions/0001-nextjs-app-router-and-design-system.md)

## Routes

Every storefront route is served under `/{locale}/...` for `ru`, `be` and `en` (`/` redirects to `/ru`).

1. **`/{locale}` (Home):** Full-bleed Hero with quick category links & floating quick-preview cards → `01` Asymmetric New Arrivals grid → `02` Tactile Materials swatches & macro plate → `03` Featured BRW Koen frame + numbered Category Index → `04` Interactive Room Hotspot Lookbook + Olive showcase bar → `05` 3-card Room Mood Triptych → `06` 0% Instalments & 14 Partner Factories → `07` Journal strip → Editorial Footer.
2. **`/{locale}/catalog`:** Filterable furniture catalogue with horizontal category tabs, sticky desktop filter sidebar (mobile slide-over drawer), search, sort, asymmetric product grid and numbered pagination.
3. **`/{locale}/catalog/[slug]`:** Product detail page featuring image gallery, finish swatches, upfront BYN price, 4-month 0% instalment indicator, Add to Bag, **open-by-default Dimensions** with doorway clearance notice, Materials/Care & Delivery accordions, CMS shortcut and 4-column cross-sell.
4. **`/{locale}/interiors`:** Official BRW modular suites and bespoke kitchen/cabinet design consultation.
5. **`/{locale}/about`:** Showroom background (ЧТУП «Меркурий»), 4 core guarantees and all 14 partner brands.
6. **`/{locale}/journal` & `/{locale}/journal/[slug]`:** Care guides (AlbiCo, film MDF, HPL plastic) and instalment terms (Halva, Karta Pokupok).
7. **`/{locale}/contacts`:** Showroom address (`г. Волковыск, ул. Советская, 6`), phones, hours, Yandex Maps link, legal requisites and functional consultation form (`/api/inquiries`).
8. **`/{locale}/cart` & `/{locale}/checkout`:** Transparent running-total shopping bag and single-page 3-step checkout (Contacts → Collection/Delivery → Payment/Instalments) posting to `/api/orders` with immediate confirmation screen.
9. **`/{locale}/admin`:** Built-in Supply CMS for showroom staff (`noindex`).
10. **`/{locale}/privacy` & `/{locale}/credits`:** Data handling disclosures and photography/typeface/inspiration credits.

## Acceptance Criteria

- [x] All routes render cleanly in `ru`, `be` and `en` with locale-specific titles, canonical URLs and `hreflang` alternates.
- [x] Zero off-site 404 redirects or hidden prices (fixing the core pain points of legacy `mebel-alfa.by`).
- [x] Light (`Daylight Linen`) and Dark (`Evening Walnut`) themes toggle smoothly without flash on load.
- [x] No horizontal overflow on desktop (`1440px`) or mobile (`390px`).
