# Port an APPROVED layout onto YOUR OWN model (different measure vocabulary)

Scenario: a group/HQ has an **approved, shared house layout** living in a `.pbip` that is **live‑connected to a
central dataset** you **cannot query** (no data permission) — but because you're in the **same report group** you
**can see its design + DAX** (metadata). You must build a page that looks **identical to that layout** in **your own
report** (whose warehouse you *do* have access to) and **wire it to your own measures**. Where the layout needs a
metric you don't have yet, **author it with your own logic**.

> Trigger: the user gives a **reference file (approved layout you can't read the data of)** + **your own report
> (real warehouse)** + a target image, and says things like "this is the approved group layout, design mine to
> match", "I'm not permitted to see the group data but I can see the DAX".
>
> **How this differs from [`rebuild-from-original.md`](rebuild-from-original.md):** that one assumes the measures
> keep the **SAME names** (recreate `DAX_*` under the same names). Here the two sides use **completely different
> measure vocabularies** (group: `Output (t)`, `YoY YTD %`… in a `Measure` table; yours: `Total_Output`, `% vs LY`…
> in `DAX_*`) ⇒ you create **group‑named measures defined with YOUR logic**.

## Governance
- **Borrow the DESIGN + FORMULAS only, never the DATA.** The group data stays blocked by its own permissions —
  don't try to bypass it.
- Work **entirely locally**: the `.pbip` files on disk + the two Power BI Desktop instances you have open (connect
  over `localhost:<port>` via `powerbi-modeling-mcp` + the desktop bridge). Don't go to the Power BI Service. The
  real numbers you see are your **own** warehouse, under your own permissions, sent nowhere.

## Workflow (proven)
0. **Back up** `<yours>.Report` to scratch. Identify the two files: **layout source** (group) vs **build target**
   (yours). The one that **renders data** = your warehouse = target; the one whose query says *"database … does not
   exist or you don't have permission"* = group = layout reference only. **Confirm which is which before editing.**
1. **Diagnose the source with one DAX line** on the target model: `dax_query Execute EVALUATE ROW("x",[a measure])`.
   A *"no permission / database not found"* error confirms the group file is a **live dataset you can't read** — use
   it for layout/DAX reference only, don't try to make it render.
2. **Scan field usage of 3 pages** with `assets/extract_page.js` (writes to a file → read it back for correct
   characters):
   - the **group page** (the list you must map: every Entity/Property + visual type + position),
   - **your existing working page** = the **source of truth** for which of *your* columns/measures actually filter
     your facts (e.g. an "Industry" slicer = `Dim_MachineNew[Industry]`, machine = `[MachineCode]`, output = `DAX_Base[Total_Output]`),
   - compare table/column names across both models. Calendar/company/owner tables are often **identically named**
     on both sides (`Dim_Calendar`, `Dim_Company`, `Title[Owner]`) → no remap; only the machine/category dims and
     the measures differ.
3. **Read both measure sets** (`measure ExportTMDL`/`Get`). Split the group measures into:
   - **leaf** (touch a fact): `Output (t)`, `Daily Avg`, `Daily Target`… ⇒ **rebase onto your facts**;
   - **derived** (only call other measures + calendar): YTD / MoM / YoY / `*Display` / `*Color` ⇒ **keep the group
     formula verbatim** (it resolves once the leaf measures + calendar exist).
4. **Create a hidden `Measure` table with the SAME group names** in your model
   (`table Create daxExpression ROW("x",1) isHidden`), then `measure Create` **in dependency layers** (leaf → derived
   → display). Point the leaf measures at your own base measures (`Total_Output`, `KPI_Output`, …). Example map:
   | Group measure (what the visual references) | Your definition |
   |---|---|
   | `Output (t)` | `DIVIDE([Total_Output], 1000)` |
   | `Output Current` | `[Output (t)]` |
   | `Output LastYear` | `CALCULATE([Output (t)], SAMEPERIODLASTYEAR(Dim_Calendar[Date]))` |
   | `Daily Avg` | `DIVIDE([Output (t)], DISTINCTCOUNT(Fact_Production[PostingDate]))` |
   | `Daily Target` | `DIVIDE(DIVIDE([KPI_Output],1000), DAY(EOMONTH(MAX(Dim_Calendar[Date]),0)))` |
   | `YTD Current` / `YTD LastYear` / `MoM %` / `YoY YTD %` / `*Display` / `*Color` | **verbatim from the group** |
   ⚠️ **Units**: the group often returns **tonnes** (already ÷1000) while yours stores **kg + a format string** —
   the leaf must `DIVIDE(...,1000)` so the **number** matches, not just the format. **Verify with a DAX query**
   (compare a known YTD total to your existing page).
5. **Port the page**: `assets/port_page.js` — copies the group page folder to a **NEW page‑ID** in your
   `<yours>.Report/…/pages`, sets `page.json` `name`+`displayName`, registers it in `pages.json.pageOrder`, then
   **remaps** (recursive over the JSON — **no global round‑trip**):
   - **Fields by (Entity, Property) pair** → your columns; **keep `queryRef`/`nativeQueryRef`/`selector.metadata`
     untouched** (they're just aliases that only have to match each other).
   - **Two type conversions**: `Aggregation{Column X}` → `Measure{Y}` (e.g. the group's daily target is `SUM` of a
     `Ref_Capacity` column; you make it a measure), and a measure "homed" on a fact table (`Fact_…[Daily Avg]`) →
     point its `Entity` to `Measure`.
   - **Scrub hard filters** (the deadliest trap): **drop** every `filterConfig` / `page.json` filter that references
     a table **not in your model** *or* carries **the source's literal values** (machine codes `M‑01…`, material
     numbers `100000…`, order codes). Left in place they filter **your** data to **empty**. Keep Calendar / Measure
     / `>0` / Top‑N‑year filters.
   - **Auto date hierarchy**: probe `EVALUATE ROW("h",COUNTROWS(VALUES(Dim_Calendar[Date].[Day])))` — if it exists,
     ported `Date.Variation.Date Hierarchy.Day/Year` refs **resolve as‑is, don't touch them**. Only remap a
     `scopeId` that points at `LocalDateTable_<old GUID>` → a flat calendar column (`Year`→your year column) to avoid
     "entity not found" (a Color measure still does the real coloring).
6. **Validate**: `powerbi-report-author validate`. **Theme name‑mismatch / `outspacePane` / role‑missing on
   un‑built skeleton pages** are **pre‑existing** — ignore. A "property nested inside backgroundColor" flag on the
   `labels` object is **inherited verbatim from the group visuals** — not something you introduced; Desktop still
   renders it. Verify by screenshot, not by the linter.
7. **Reload + screenshot** the new page to accept; compare against the group image. ⚠️ reload can **change the
   bridge pid** → `status` again for the new pid before `screenshot`.
8. **Persistence**: model edits made via MCP are **in‑memory only** ⇒ **tell the user to Ctrl+S** (close without
   saving and the measures — and the new page — break). The banner *"one or more calculated tables need to be
   manually refreshed"* is your `Measure` calc‑table — cosmetic; the numbers already compute; Refresh/Save clears it.

## Pitfalls
- **Picking the WRONG target file** — the filenames can be confusing (a "reference" file vs the "build" file). The
  one that **renders data** is your warehouse = target; the one that errors "no permission" is the group = reference.
  Confirm before editing.
- **A global `"Entity"` replace is WRONG** when several source tables map to one target table (different property
  maps). Remap by pair.
- **Forgetting to scrub hard filters** ⇒ the page renders but comes up **blank** even though the measures are right.
  Always check for literal machine/material values.
- **kg vs tonnes** ⇒ columns 1000× too tall/short. Compare a number to your existing page before trusting it.
- **A per‑DAY target line looks sparse** when your KPI is a **monthly** target that doesn't spread across day cells.
  The card (month context) is fine; for a continuous line, strip the day filter (`ALLEXCEPT` year/month).

---
Helper scripts: `assets/extract_page.js` (scan one page's field usage) · `assets/port_page.js` (copy + remap + scrub).
**Edit the CONFIG block at the top of `port_page.js` per project**: `DROP_ENTITIES`, `COLMAP`
(`Entity|Property → [Entity, Property]`), the two type‑conversion cases, and the measure list.
