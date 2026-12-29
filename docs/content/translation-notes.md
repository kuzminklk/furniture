# Translation Notes — Салон-магазин «Альфа»

## Locale Policy

| Locale | File               | Role                       | Brand name              |
| ------ | ------------------ | -------------------------- | ----------------------- |
| `ru`   | `messages/ru.json` | Primary source catalogue   | Салон-магазин «Альфа»   |
| `be`   | `messages/be.json` | Native literary Belarusian | Салон-крама «Альфа»     |
| `en`   | `messages/en.json` | Natural British English    | Alfa Furniture Showroom |

## Orthography & Tone Rules

- **Russian (`ru`):** Warm, clear, direct showroom voice without hype or exclamation clutter. Prices use non-breaking spaces (`3 628 BYN`).
- **Belarusian (`be`):** Natural literary Belarusian with `ў`, `і` and typographic apostrophe `’` (`інтэр’ер`, `пад’ёмны`, `сям’я`, `аб’ядноўвае`). Avoid Russianisms (`заказ` → `замова`, `корзина` → `кошык`, `рассрочка` → `растэрміноўка`, `ЧТУП` → `ПГУП`). Zero Russian `и`, `щ`, `ъ`.
- **English (`en`):** Consistent British English (`catalogue`, `instalments`, `colour`, `enquire`, `microfibre`). Prices use comma thousands separators (`3,628 BYN`).
- **Quality gate:** Run `pnpm check:i18n` and `pnpm check:catalog` after any copy edit.
