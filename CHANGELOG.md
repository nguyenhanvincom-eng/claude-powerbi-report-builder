# Changelog

All notable changes to this repo are documented here. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/); versions follow `MAJOR.MINOR.PATCH`.

## [1.0.0] — 2026-07-08

Initial public release of the `bi-report-standard` skill with three build types.

### Added
- **Skill `bi-report-standard`** — build Power BI reports to a house standard on a `.pbip` via PBIR authoring
  (`SKILL.md`, `references/standard.md`, `assets/theme-example.json`).
- **Build type: Rebuild when the warehouse changes** — `references/rebuild-from-original.md`.
- **Build type: Port an approved (group/HQ) layout onto your own model** — `references/port-approved-layout.md`,
  plus helper scripts `assets/extract_page.js` and `assets/port_page.js`.

<!--
Template for the next version — copy, fill, bump VERSION:

## [1.1.0] — YYYY-MM-DD
### Added
- **Build type: <name>** — references/<file>.md (what it does).
-->
