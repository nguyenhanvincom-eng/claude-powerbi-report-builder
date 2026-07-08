---
name: bi-report-standard
description: Design / build Power BI reports to a consistent HOUSE standard on a .pbip project that already has data. Use when the user gives a .pbip path + content requirements (± a layout from the layout designer tool) and wants a page/dashboard built to the house standard. Applies a locked theme + font, chart rules (cumulative=line, plan-vs-actual=columns, comparison=bar); then PBIR authoring → validate → screenshot. Triggers: "build a standard dashboard", "design a report to the house standard", "create a Power BI page", "make a dashboard for this pbip".
---

# bi-report-standard — Build Power BI reports to a house standard

Packages an example **Power BI design standard** into an automated workflow: the user gives a `.pbip`
that already has data + requirements → build a page/dashboard **to standard** (colors, font, chart
type, language, layout) using the `powerbi-report-authoring` toolset, then validate + screenshot.

> This is a **template you adapt to your own organization**. The example standard here (navy theme,
> serif font, Vietnamese-first labels) is one house style — swap the theme, font and language rule in
> `references/standard.md` and `assets/theme-example.json` for yours.

- **Full design standard:** [`references/standard.md`](references/standard.md) — READ before building.
- **Rebuild an existing report when the data warehouse changes** (an original design file exists → copy
  faithfully + remap fields to the new model): [`references/rebuild-from-original.md`](references/rebuild-from-original.md).
- **Port an APPROVED group/HQ layout onto YOUR OWN model** (reference file is live‑connected to a dataset you
  can't read, but you can see its DAX; the two sides use **different measure names**): [`references/port-approved-layout.md`](references/port-approved-layout.md)
  + helper scripts [`assets/extract_page.js`](assets/extract_page.js) (scan a page's field usage) and
  [`assets/port_page.js`](assets/port_page.js) (copy a page + remap fields + scrub source‑specific filters).
- **Locked theme (colors + font):** [`assets/theme-example.json`](assets/theme-example.json).

## Prerequisites
- The `powerbi-report-authoring` skill/plugin (Microsoft) with its two CLIs
  (`powerbi-report-author`, `powerbi-desktop`) installed via npm, plus the Desktop Bridge.
- A `.pbip` (PBIR) project — **not** a `.pbix` — **open in Power BI Desktop** (so you can reload/screenshot).

## Inputs each time (user provides)
1. **Path to the `.pbip`** that already has data (a model exists). Must be **open in Power BI Desktop**.
2. **Content requirements:** topic, metrics to highlight, what to filter by, who's the audience.
3. **Layout (optional but recommended):** JSON or an image from the layout designer tool
   (`tools/powerbi-layout-designer`). JSON gives exact X/Y/W/H → preferred; an image is read as an estimate.

## Workflow
0. **Check infra:** `powerbi-report-author --version` + `powerbi-desktop --version`. Missing → install the CLIs via npm.
1. **Understand the model:** read TMDL in `<Report>.SemanticModel/definition/tables/*.tmdl` or use the
   modeling MCP to get exact table/column/measure names. Do NOT guess field names.
2. **Apply the standard** (from `references/standard.md`):
   - **Chart type:** cumulative → `lineChart`; current vs. past → `columnChart`/`clusteredColumnChart`;
     comparison → `clusteredBarChart`; **Plan & Actual → columns side by side**; 12-month matrix → `pivotTable`.
   - **Always show a target/threshold line** (constant line), AVOID an average line. Include totals.
   - **Default visuals only** (no Marketplace). Cards use `cardVisual`, tables `tableEx`/`pivotTable`.
   - **Consistent display language** for every label/title/tooltip (per your house rule).
   - **Each page:** title (18–20, house font, bold) + owner + last-updated date.
   - Page 1080×2160, 2–3 column grid, **10px gap**, read left→right/top→bottom, chart title on top.
3. **Attach the theme:** copy `assets/theme-example.json` into `<Report>.Report/StaticResources/RegisteredResources/`,
   declare it in `report.json` (`themeCollection.customTheme` + `resourcePackages`, type `RegisteredResources`,
   name including `.json`). If the report already has an equivalent theme, keep it; only add missing colors.
4. **Layout:** if you have layout JSON → map X/Y/W/H straight into each visual's `position`. Image only →
   estimate the grid with a 10px gap. Nothing → default grid (KPI row on top, charts below).
5. **Author PBIR:** write via a Node generator (avoid corrupting JSON) following the `queryState` structure —
   see the `powerbi-report-authoring` skill references. Look up visual roles via `powerbi-report-author catalog describe <type>`.
6. **Validate:** `powerbi-report-author validate "<...>.Report" --out <file>`. Filter errors to the **new pageId**
   (the original report often already has pre-existing errors — only fix errors on the page you created).
7. **Accept:** `powerbi-desktop status` → wait for `connected` → `reload --pid <pid>` → `screenshot <pageId> --pid <pid> --output <png>` → view the image, fix until it's right.
8. **Report back** briefly to the user + ask keep/adjust.

## Mandatory principles (don't drop)
- House display language · house font · house background color · default visuals only · a target line ·
  title+owner+updated-date · Plan & Actual as adjacent columns · a variance note when off by >±10% or slipping >3 times.
- Safety: **commit the original to git BEFORE editing** (a report is company data — handle with care).

## Operating notes
- `.pbip` (not `.pbix`) + open in Power BI Desktop (for reload/screenshot).
- A freshly opened file may report `not_connected`/timeout in the bridge — wait for the report to finish loading, then `status` again.
