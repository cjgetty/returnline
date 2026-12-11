# Returnline - Product Specification

## Product intent

Returnline helps readers understand changing election results and gives newsroom staff a transparent way to inspect, validate, and publish updates.

The product should make it easy to answer:

- Who is leading?
- How complete and current are the results?
- Where did the data come from?
- What changed, and was any result corrected?

## First-release audience

- **Readers** need a clear, accessible view of results and their freshness.
- **Editors** need to inspect incoming changes, spot data problems, and approve publication.

## First-release scope

- New York State and a limited set of 2024 general-election congressional races.
- Certified final results from the New York State Board of Elections.
- A separate synthetic replay mode that simulates update handling and is visibly labeled as fictional demo data, not a historical timeline.
- A reader experience with race list, race detail, state overview, source information, and methodology.
- A newsroom prototype that displays incoming updates, validation issues, and changes from the previous version.
- Human review before an update is treated as publishable.

## Editorial and data principles

- Results, projections, and editorial calls must be represented separately.
- Never infer that a race is called from a lead or a percentage reported.
- Show the source and the time associated with each update.
- Preserve prior versions and corrections so changes can be explained.
- Treat missing, stale, malformed, or conflicting data as visible states, not as success.
- Use color with text or shape labels; do not make color the only way to interpret status.
- Do not describe replay data as live.

## Accessibility and inclusive design

- Use WCAG AA contrast as the baseline: at least 4.5:1 for normal text and 3:1 for meaningful graphical indicators and control boundaries.
- Make all actions keyboard-operable, provide a visible focus indicator and a skip link, and use semantic elements and accessible names for controls and charts.
- Target at least 44px for touch controls and preserve access to navigation on small screens.
- Keep status and candidate identity understandable without color, support reflow at 320px, and respect reduced-motion preferences.
- Prefer plain language, readable body text, and a clear visual hierarchy.

## Initial data concepts

- **Race:** stable identifier, office, district or jurisdiction, and status.
- **Candidate result:** candidate identifier and name, vote total, and optional source-provided percentage.
- **Reporting progress:** reported units and total units when both are supplied by the source.
- **Update:** source identifier, source timestamp when available, ingestion timestamp, and version.
- **Review:** validation outcome and human approval state, kept distinct from the race result.

The implementation must not derive reporting progress from vote totals unless the source explicitly defines that calculation. Confirm available fields against the certification workbook before finalizing the ingestion schema.

## Initial source

- [New York State Board of Elections 2024 congressional contest](https://results.elections.ny.gov/contest/5610)
- [State-linked grand-total CSV export](https://ny.elstats.civera.com/api/download_contest/5610_table.csv?split_party=true&division_type=grand_total), served by the Board's results-data vendor
- [New York State Board of Elections 2024 General Election Results Certification workbook](https://elections.ny.gov/system/files/documents/2024/12/2024-ge-results-certification.xlsx)

The preview includes a normalized snapshot for the 2024 New York 12th Congressional District contest. Candidate totals combine the Democratic and Working Families party lines for Jerrold L. Nadler; the source-reported party-line totals remain visible. Candidate votes plus scattering, blank, and void categories reconcile to the source's 341,969 total votes. The displayed percentages use only votes for named candidates.

The state results page links to a CSV hosted by its data vendor. Keep both the official contest page and the CSV export in the provenance record. The certification workbook remains a cross-check before describing this specific snapshot as independently verified against the certification document. The synthetic replay is an application demo only and must not be presented as a real sequence of election-night updates.

## Out of scope for the first release

- Nationwide live-feed coverage or production election-night operation.
- Forecasting or statistical projections.
- Automated race calls.
- AI-generated result descriptions or editorial decisions.
- Public user accounts or cloud collaboration.

## Initial acceptance checks

- A reader can distinguish official historical results from synthetic replay data and inspect the source links.
- Candidate and other vote categories reconcile to the source total.
- The NY-12 CSV importer reads the two-row party header, selects the district total, preserves fusion-party lines, and rejects invalid or unreconciled totals.
- Keyboard users can skip to results and reach every control with a visible focus indicator.
- The reader view reflows at 320px without horizontal scrolling and retains reduced-motion support.
- A replayed update makes the change and its timestamp visible.
- A correction remains traceable to the earlier version.
- An invalid update is reported and cannot silently replace a valid result.
- The core reader flow works on a narrow screen and with keyboard navigation.
