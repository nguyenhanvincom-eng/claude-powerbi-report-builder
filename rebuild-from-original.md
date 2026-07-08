# Rebuild a report from an ORIGINAL design when the data warehouse changes

Scenario: the user has a finished report (**original** `.pbix`/`.pbip`) but the **data warehouse changed**
(tables/columns renamed, tables split…) so it must be **rebuilt identically** on a **target** `.pbip`
(new skeleton, new warehouse model). Don't redesign — **copy the original faithfully** then **remap fields**
to the new model.

> Trigger: the user says "I already designed it, the warehouse changed so redo it", "read the original and follow it",
> or gives two paths (target file + original file).

## Inputs
- **Target `.pbip`**: new skeleton, new warehouse model, **open in Power BI Desktop**.
- **Original file**: `.pbix` or `.pbip`. If `.pbix` → ask the user to **Save-as `.pbip` (PBIR)**, or extract
  `Report/Layout` from the zip (read as **UTF-16/Unicode**) to get the spec.
- Ideally a **screenshot** of the target design to check numbers/labels against.

## Workflow (proven)
0. **Identify the RIGHT original file — don't just take the "largest file".** Filter by the **exact name**
   the user gave (`Get-ChildItem -LiteralPath ... | Where Name -eq`). Then **list the page names** and check
   against the image/requirement. (Sorting by size once picked the wrong report.)
1. **Back up** the `<target>.Report` folder to scratch before editing (data governance).
2. **Scan the ORIGINAL page's field usage**: walk every `visual.json` (PBIR) — collect every `Column`/`Measure`
   with `Entity` + `Property`. That's the list to map. (If the original is Layout: parse `visualContainers[].config`.)
3. **Read the original model**: `functions.tmdl` (user-defined DAX functions), `DAX_*` tables (measures),
   `relationships.tmdl`. **Read the new model**: columns of each Fact/Dim table + `relationship_operations List`.
4. **Build a source→new-warehouse table/column map and VERIFY IT WITH DAX** on **both open instances**
   (`ListLocalInstances` → Connect to each port). Match **totals** before trusting the map. Example:
   | Source | → New |
   |---|---|
   | `SrcFact[QTY]` (source quantity) | `Fact_Production[Quantity]` |
   | `SrcFact[MTYPE]` (movement type) | `[MvT]` |
   | `SrcFact[PDATE]` (posting date) | `[PostingDate]` |
   | `ManualEntry[Value]` | `Fact_ProductionHistory[Value]` |
   | `Dim_Category` → `Dim_CategoryNew` · `Dim_Site[Site]` → `Dim_Company[CompanyName]` |
5. **Recreate measures in the new model** (via `powerbi-modeling-mcp`):
   - Create **measure-holder tables with the SAME original names** (`DAX_Base`, `DAX_KPI`, `DAX_FORMAT`) as
     **hidden calculated tables** `ROW("x",1)` → so visual field-refs resolve without remapping measures.
   - **Compat model < 1702 ⇒ user-defined functions can't be created.** Solution: **INLINE** the function
     logic into each measure (identical result). (Raising compat to 1702 to keep functions changes the model
     level → ASK the user first.)
   - Create **by dependency layer** (base first, then derived, then Format).
   - **Add any Calendar helper columns** the new model lacks: `MonthEnd`, `Week of Year` (=WEEKNUM),
     `In_Last12Months`, `Is Sunday` (=WEEKDAY(,2)=7). Columns using Fact point to the new table.
   - **Verify each measure with a DAX query** against the original/screenshot.
6. **Port visuals**: `cp -r` the whole `visuals/` + `page.json` of the **original page** over the **target page with the same page-ID**.
   (A `.pbix` exported to `.pbip` usually shares page-IDs with the target skeleton ⇒ 1-1 map.)
7. **Remap fields with CONTROLLED string replacement** (perl UTF-8, `-CSD`), **NOT a JSON round-trip**
   (ConvertTo-Json corrupts the structure). Since **each old property belongs to exactly one table**, replacing
   `"Entity": "X"` + `"Property": "Y"` globally is safe. **Keep `queryRef` as-is** (both sides equally stale ⇒
   still match). Then `grep` to confirm **no old entity remains**.
8. **Validate**: `powerbi-report-author validate "<target>.Report" --out ...`. **Theme** errors (name mismatch,
   `outspacePane`/`filterCard`) and **role-missing on un-built skeleton pages** are **pre-existing** — ignore;
   only care about errors on your page.
9. **Reload + screenshot to accept**. ⚠️ **`reload` restarts the AS engine** ⇒ **new port + new pid** and **drops the MCP connection**:
   - After reload always `powerbi-desktop status` / `ListLocalInstances` to get the **new pid + port**, then reconnect.
   - Measures created via MCP: if **already written to TMDL on disk** (reload writes it) they **survive reload**;
     check `ls .SemanticModel/definition/tables | grep DAX_`.
   - reload often reports **timeout 60s** but still finishes — just `status` again + screenshot.
10. **Compare the image** to the original, fix until it matches. **Note warehouse data gaps** for the data team
    (e.g. a category not fully mapped ⇒ a donut with a "(Blank)" slice) — **don't fabricate numbers**. If a
    difference is due to a different refresh date, say so.

## Pitfalls (avoid repeating)
- **Wrong original file** from sorting by size → always match by name + page names.
- **Non-ASCII / UNC paths** break in `bash cp`/`python open` → use **PowerShell `-LiteralPath`** or the **Read tool**;
  a `\\server` share can **drop SMB** mid-way → re-test with `Test-Path`.
- **TMDL/JSON read via grep shows mojibake** (UTF-8 file) → use the **Read tool** for correct characters.
- **compat 1601** blocks functions → inline.
- **reload changes pid/port** → reconnect; don't use the old pid.
