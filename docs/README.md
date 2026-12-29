# Documentation

| Folder                 | Contents                                                |
| ---------------------- | ------------------------------------------------------- |
| [specs](specs)         | Site structure and Supply CMS functional specifications |
| [decisions](decisions) | Architecture decision records (ADRs)                    |
| [design](design)       | Visual language, dark/light palette and image credits   |
| [content](content)     | Legacy `mebel-alfa.by` audit and trilingual policy      |
| [ops](ops)             | Deployment and CMS environment setup runbook            |
| [qa](qa)               | Verification reports                                    |

Documentation is written in English. UI copy lives in [`messages/`](../messages) and editable furniture supply lives in [`data/catalog.json`](../data/catalog.json). Start with [../AGENTS.md](../AGENTS.md) for day-to-day conventions.

## Reading order for a new contributor

1. [../README.md](../README.md) — overview, pages and commands.
2. [content/source-data.md](content/source-data.md) — verified content extracted from `mebel-alfa.by`.
3. [design/visual-language.md](design/visual-language.md) — TYSHA-inspired architectural tokens and themes.
4. [specs/site-structure.md](specs/site-structure.md) — route map and UX behaviour.
5. [specs/supply-cms.md](specs/supply-cms.md) — how showroom managers update prices and photos.
6. [ops/vercel-deployment.md](ops/vercel-deployment.md) — deploying to GitHub + Vercel.
