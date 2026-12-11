# Returnline

Returnline is a civic results desk prototype: a reader-facing election results experience paired with tools for reviewing and publishing updates.

The first release focuses on New York 2024 general-election results and a separate, clearly labeled synthetic replay. The preview includes a normalized New York 12th Congressional District result snapshot linked to its State Board contest page and CSV export. This is a portfolio demonstration, not a live election service.

## Accessibility

The reader preview uses a high-contrast palette, larger text, keyboard skip navigation, visible focus states, touch-sized replay controls, semantic result lists, and reduced-motion support. Accessibility is an ongoing design target, not a claim of full conformance.

## Version history

- `0.0.2` — Accessibility-focused results desk redesign.

## Product scope

See [PRODUCT-SPEC.md](./PRODUCT-SPEC.md) for the initial audience, editorial principles, data source, and release boundaries.

## Technology

- SvelteKit and TypeScript for the web application
- SVG and D3 modules for maps and data graphics
- Zod for validating incoming data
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
