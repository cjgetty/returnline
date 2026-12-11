# Returnline

Returnline is a civic results desk prototype: a reader-facing election results experience paired with tools for reviewing and publishing updates.

The first release will use certified New York 2024 general-election results and a separate, clearly labeled synthetic replay mode. It is a portfolio demonstration, not a live election service.

## Project status

The product scope and initial data contract are being defined. See [PRODUCT-SPEC.md](./PRODUCT-SPEC.md) for the first-release boundaries, source notes, and editorial principles.

## Planned stack

- SvelteKit and TypeScript for the web application
- SVG and D3 modules for maps and data graphics
- Zod for validating incoming data
- PostgreSQL and Drizzle ORM when persistence is introduced
- Vitest and Playwright for tests
- AWS infrastructure, added after the local replay and publishing workflow are proven

## Local development

Setup instructions will be added with the application scaffold.
