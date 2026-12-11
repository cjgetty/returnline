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

- One state and a limited set of congressional races.
- Documented historical results, subject to source selection.
- A replay mode that simulates updates and is clearly labeled as historical/demo data.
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

The implementation must not derive reporting progress from vote totals unless the source explicitly defines that calculation. The final schema will be set after selecting a suitable historical source.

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
