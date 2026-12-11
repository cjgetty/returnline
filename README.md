# Returnline

Returnline is a civic results desk prototype: a reader-facing election results experience paired with tools for reviewing and publishing updates.

The first release focuses on New York 2024 general-election results and a separate, clearly labeled synthetic replay. The preview includes a normalized New York 12th Congressional District result snapshot linked to its State Board contest page and CSV export. This is a portfolio demonstration, not a live election service.

## Accessibility

The reader preview uses a high-contrast palette, larger text, keyboard skip navigation, visible focus states, touch-sized replay controls, semantic result lists, and reduced-motion support. Accessibility is an ongoing design target, not a claim of full conformance.

## Version history

- `0.0.3` — Add a validated New York results CSV importer.
- `0.0.2` — Accessibility-focused results desk redesign.

## Product scope

See [PRODUCT-SPEC.md](./PRODUCT-SPEC.md) for the initial audience, editorial principles, data source, and release boundaries.

## Technology

- SvelteKit and TypeScript for the web application
- SVG and D3 modules for maps and data graphics
- Zod for validating incoming data
- `csv-parse` for the local results import utility
- PostgreSQL and Drizzle ORM when persistence is introduced
- Vitest and Playwright for tests
- AWS infrastructure, added after local replay and publishing workflows are proven

The scaffold currently includes SvelteKit, TypeScript, Vitest, ESLint, and Prettier. Later dependencies will be added when their product milestone begins.

## Run locally

Requirements: Node.js 22.18 or newer.

```powershell
npm.cmd install
npm.cmd run dev
```

Run the project checks:

```powershell
npm.cmd run check
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

## Importing the NY-12 results CSV

Download the grand-total CSV from the source linked in [PRODUCT-SPEC.md](./PRODUCT-SPEC.md), then run:

```powershell
npm.cmd run import:ny-2024-house-12 -- path\to\5610_table.csv
```

The command selects the Congressional District 12 row, combines repeated candidate columns while retaining their party-line votes, validates the other vote categories against the source total, and prints normalized JSON to standard output. It does not fetch or publish data. Review the output and cross-check it against the certification workbook before updating the committed snapshot.
