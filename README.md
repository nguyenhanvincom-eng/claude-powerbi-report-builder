# Claude + Power BI Report Builder

A **[Claude Code](https://claude.com/claude-code) skill** for **designing and rebuilding Power BI reports**
(PBIP / PBIR) to a consistent house standard — Claude authors the report definition, validates it, and
screenshots the result in Power BI Desktop until it matches.

Everything here is **generic and self‑contained**: company names, machine names, table/measure names and
internal paths are replaced with placeholders. Drop the folder into `~/.claude/skills/`, swap in your own
house standard, and it works.

> Companion repo: [`claude-powerbi-reader`](https://github.com/OWNER/claude-powerbi-reader) — for *reading*
> Power BI data & DAX. This repo is for *building* reports.

## The skill

Drop [`skills/bi-report-standard`](skills/bi-report-standard) into `~/.claude/skills/` (or a project's
`.claude/skills/`) and Claude Code loads it. Its `SKILL.md` says when and how it runs.

It packages an **example house design standard** (locked theme + font, chart‑type rules, layout grid, one
display language) that you **adapt to your own organization** — swap the theme, font and language rule in
`references/standard.md` and `assets/theme-example.json` for yours.

## Build types

The skill covers three "build" scenarios — **one reference file each**, so it's easy to grow:

| Build type | When | Reference |
|---|---|---|
| **Build to a house standard** | You have a `.pbip` with data and want a page/dashboard to standard | [`references/standard.md`](skills/bi-report-standard/references/standard.md) |
| **Rebuild when the warehouse changes** | An original design exists but tables/columns were renamed/split | [`references/rebuild-from-original.md`](skills/bi-report-standard/references/rebuild-from-original.md) |
| **Port an approved (group/HQ) layout** | Copy an approved layout you can see the DAX of (but not the data) onto your own model with a *different* measure vocabulary | [`references/port-approved-layout.md`](skills/bi-report-standard/references/port-approved-layout.md) |

Helper scripts in [`assets/`](skills/bi-report-standard/assets): `extract_page.js` (scan a page's field usage)
and `port_page.js` (copy a page + remap fields + scrub source‑specific filters).

*Adding a new build type later = add one `references/<name>.md` + a row here + a CHANGELOG entry + a version bump.*

## Requirements

- **Windows** + [Claude Code](https://claude.com/claude-code)
- The Microsoft **`powerbi-report-authoring`** toolset (two CLIs `powerbi-report-author`, `powerbi-desktop`,
  installed via npm) + the Desktop Bridge.
- For model edits (measures/columns): the **`powerbi-modeling-mcp`** server, with the `.pbip` **open in Power BI Desktop**.
- A **`.pbip` (PBIR)** project — not a `.pbix`.

## Placeholders to replace

| Placeholder | Meaning |
|---|---|
| `Fact_Production`, `Dim_Machine`, `Dim_Calendar`, `Dim_Company` | your model's fact/dim tables |
| `Total_Output`, `KPI_Output` | your own base measures |
| `C:\path\to\...` | a local path on your machine |

## Versioning

Releases follow `vMAJOR.MINOR.PATCH` (see [`CHANGELOG.md`](CHANGELOG.md) and `VERSION`). A new build type is a
minor bump.

## License

[MIT](LICENSE) — free to use, modify and share.
