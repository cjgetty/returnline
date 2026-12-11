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

## Initial data concepts

- **Race:** stable identifier, office, district or jurisdiction, and status.
- **Candidate result:** candidate identifier and name, vote total, and optional source-provided percentage.
- **Reporting progress:** reported units and total units when both are supplied by the source.
- **Update:** source identifier, source timestamp when available, ingestion timestamp, and version.
- **Review:** validation outcome and human approval state, kept distinct from the race result.

The implementation must not derive reporting progress from vote totals unless the source explicitly defines that calculation. Confirm available fields against the certification workbook before finalizing the ingestion schema.

## Initial source

- [New York State Board of Elections 2024 General Election Results Certification workbook](https://elections.ny.gov/system/files/documents/2024/12/2024-ge-results-certification.xlsx)
- [New York State Board of Elections election results](https://elections.ny.gov/election-results)

The certification workbook is the source for certified final totals. The synthetic replay is an application demo only and must not be presented as a real sequence of election-night updates.

## Out of scope for the first release

- Nationwide live-feed coverage or production election-night operation.
- Forecasting or statistical projections.
- Automated race calls.
- AI-generated result descriptions or editorial decisions.
- Public user accounts or cloud collaboration.

## Initial acceptance checks

- A reader can identify the leader, result status, update time, and source for a race.
- A replayed update makes the change and its timestamp visible.
- A correction remains traceable to the earlier version.
- An invalid update is reported and cannot silently replace a valid result.
- The core reader flow works on a narrow screen and with keyboard navigation.
