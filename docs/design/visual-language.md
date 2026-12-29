# Visual Language — Warm Architectural Minimalism

Inspired by the [TYSHA Furniture E-commerce Website UI/UX Case Study](https://www.behance.net/gallery/259478911/TYSHA-Furniture-E-commerce-Website-UIUX-Case-Study) and adapted for **Салон-магазин «Альфа»** across Daylight Linen (light) and Evening Walnut (dark) themes.

## Palette

| Role              | Daylight Linen (`light`, default) | Evening Walnut (`dark`) | Usage                                        |
| ----------------- | --------------------------------- | ----------------------- | -------------------------------------------- |
| Primary canvas    | `#F5F2EC` (Linen)                 | `#171814` (Obsidian)    | Page background                              |
| Raised surface    | `#E9E5DC` (Sand)                  | `#21231D` (Smoked)      | Summary panels, cards, alternate sections    |
| Hairlines         | `#C9C8BD` (Stone)                 | `#3A3D33` (Dark Stone)  | 1px rules, table dividers, borders           |
| Accent            | `#948264` (Bronze)                | `#B5A180` (Lit Bronze)  | Active swatches, badges, italic highlights   |
| Accessible text   | `#726146` (Deep Bronze)           | `#CAB798` (Warm Bronze) | AA-compliant accent links & italic headlines |
| Secondary ink     | `#5C5E55` (Moss)                  | `#A4A69C` (Warm Sage)   | Eyebrows, captions, metadata                 |
| Architectural bar | `#3C3E34` (Olive)                 | `#2A2C24` (Deep Olive)  | Room lookbook bar, featured collection card  |
| Primary ink / CTA | `#292B25` (Ink)                   | `#F5F2EC` (Linen)       | Body copy, headings, primary solid buttons   |

## Typography

- **Editorial headings:** `Cormorant Garamond` (Regular 400 + Italic 400), tight leading (`1.02`–`1.12`), mixing upright and Bronze-italic phrases (_«Мебель, с которой спокойно дома»_).
- **Interface, body & tabular numbers:** `Manrope` (300–600) with `font-variant-numeric: tabular-nums` on every BYN price, zero-padded index (`01`–`07`), dimension and phone number. Full Cyrillic + Belarusian `ў`/`і` support.

## Structural Grammar

- `1440px` 12-column desktop container, `0px` sharp corners on cards, buttons, inputs and accordions, `1px` hairlines instead of drop shadows.
- Rounded `14px` cards used strictly for hero quick-preview cards; circular `50%` geometry for Bronze arrows, colour swatches and room hotspot `+` pins.
- All white-background legacy product cutouts are softly studio-graded onto a warm Sand gradient so photography sits organically inside Linen and Walnut surfaces.
