// port_page.js — copy one approved-layout page into YOUR report under a NEW page-ID,
// remap field references to your model, and scrub source-specific hard filters.
// See references/port-approved-layout.md (step 5).
//
// Usage: node port_page.js "<sourcePageDir>" "<yourReport>/definition/pages" [newId]
//   -> prints NEW_ID, #visuals, #filters dropped, and "leftover drop-entity" (must be NONE).
//
// ⚠️ THIS IS A TEMPLATE — edit the CONFIG block below for your two models. The values here are
//    EXAMPLE placeholders (see the doc): source group tables -> your warehouse tables.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// ===================== CONFIG (edit per project) =====================
const DISPLAY = "Ported Page";              // display name for the new page

// Filters referencing these entities are DROPPED (tables absent from your model, or
// source-specific literal values like machine codes / material numbers that would blank your data).
const DROP_ENTITIES = new Set(["Fact_ProductionKG", "Dim_Category", "Dim_Machine", "Ref_Capacity"]);

// Column remaps: "SourceEntity|SourceProperty" -> [YourEntity, YourProperty]
const COLMAP = {
  "Dim_Machine|Industry":     ["Dim_MachineNew", "Industry"],
  "Dim_Machine|MachineCode":  ["Dim_MachineNew", "MachineCode"],
  "Dim_Machine|MachineName":  ["Dim_MachineNew", "MachineName"],
  "Dim_Category|CategoryName":["Dim_MachineNew", "Industry"],
};

// A column reference to convert into a MEASURE reference (e.g. group's SUM(Ref_Capacity[DailyTarget])
// which you re-implemented as a measure in the Measure table):
const AGG_TO_MEASURE = { entity: "Ref_Capacity", prop: "DailyTarget", newMeasure: "Daily Target" };

// A measure "homed" on a fact table in the source -> point it at your Measure table (same name):
const MEASURE_REHOME = { fromEntity: "Fact_ProductionKG", prop: "Daily Avg", toEntity: "Measure" };

// Auto-date LocalDateTable_<GUID> scopeId columns -> a flat calendar column:
const CALENDAR = "Dim_Calendar";
const LDT_PROP = { "Year": "Year", "Quarter": "Quarter", "Month": "Month", "Day": "Day" };
// =====================================================================

const SRC_PAGE = process.argv[2];
const DST_PAGES = process.argv[3];
const NEW_ID = process.argv[4] || crypto.randomBytes(10).toString('hex');

const isDrop = e => DROP_ENTITIES.has(e) || (typeof e === 'string' && e.startsWith("LocalDateTable_"));

function collectEntities(node, acc) {
  if (node == null || typeof node !== 'object') return;
  if (Array.isArray(node)) { for (const x of node) collectEntities(x, acc); return; }
  for (const k of Object.keys(node)) {
    if (k === 'Entity' && typeof node[k] === 'string') acc.add(node[k]);
    else collectEntities(node[k], acc);
  }
}
function filterReferencesDrop(filterObj) {
  const acc = new Set(); collectEntities(filterObj, acc);
  for (const e of acc) if (isDrop(e)) return true;
  return false;
}

function remap(node) {
  if (node == null || typeof node !== 'object') return;
  if (Array.isArray(node)) { for (const x of node) remap(x); return; }

  if (node.Aggregation && node.Aggregation.Expression && node.Aggregation.Expression.Column) {
    const c = node.Aggregation.Expression.Column;
    const e = c.Expression && c.Expression.SourceRef && c.Expression.SourceRef.Entity;
    if (e === AGG_TO_MEASURE.entity && c.Property === AGG_TO_MEASURE.prop) {
      delete node.Aggregation;
      node.Measure = { Expression: { SourceRef: { Entity: "Measure" } }, Property: AGG_TO_MEASURE.newMeasure };
    }
  }
  if (node.Column && node.Column.Expression && node.Column.Expression.SourceRef) {
    const sr = node.Column.Expression.SourceRef;
    const e = sr.Entity, p = node.Column.Property;
    if (e === AGG_TO_MEASURE.entity && p === AGG_TO_MEASURE.prop) {
      delete node.Column;
      node.Measure = { Expression: { SourceRef: { Entity: "Measure" } }, Property: AGG_TO_MEASURE.newMeasure };
    } else if (e && COLMAP[e + "|" + p]) {
      const [ne, np] = COLMAP[e + "|" + p];
      sr.Entity = ne; node.Column.Property = np;
    } else if (typeof e === 'string' && e.startsWith("LocalDateTable_")) {
      sr.Entity = CALENDAR;
      node.Column.Property = LDT_PROP[p] || p;
    }
  }
  if (node.Measure && node.Measure.Expression && node.Measure.Expression.SourceRef) {
    const sr = node.Measure.Expression.SourceRef;
    if (sr.Entity === MEASURE_REHOME.fromEntity && node.Measure.Property === MEASURE_REHOME.prop) {
      sr.Entity = MEASURE_REHOME.toEntity;
    }
  }
  for (const k of Object.keys(node)) remap(node[k]);
}

function scrubFilters(obj) {
  if (obj && obj.filterConfig && Array.isArray(obj.filterConfig.filters)) {
    const before = obj.filterConfig.filters.length;
    obj.filterConfig.filters = obj.filterConfig.filters.filter(f => !filterReferencesDrop(f));
    return before - obj.filterConfig.filters.length;
  }
  return 0;
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}

const dstPage = path.join(DST_PAGES, NEW_ID);
if (fs.existsSync(dstPage)) fs.rmSync(dstPage, { recursive: true, force: true });
copyDir(SRC_PAGE, dstPage);

let droppedFilters = 0, visualsProcessed = 0;

const pjPath = path.join(dstPage, 'page.json');
const pj = JSON.parse(fs.readFileSync(pjPath, 'utf8'));
pj.name = NEW_ID; pj.displayName = DISPLAY;
droppedFilters += scrubFilters(pj); remap(pj);
fs.writeFileSync(pjPath, JSON.stringify(pj, null, 2), 'utf8');

const visDir = path.join(dstPage, 'visuals');
if (fs.existsSync(visDir)) {
  for (const id of fs.readdirSync(visDir)) {
    const vf = path.join(visDir, id, 'visual.json');
    if (!fs.existsSync(vf)) continue;
    const v = JSON.parse(fs.readFileSync(vf, 'utf8'));
    droppedFilters += scrubFilters(v); remap(v);
    fs.writeFileSync(vf, JSON.stringify(v, null, 2), 'utf8');
    visualsProcessed++;
  }
}

const pagesJsonPath = path.join(DST_PAGES, 'pages.json');
const pages = JSON.parse(fs.readFileSync(pagesJsonPath, 'utf8'));
if (!pages.pageOrder.includes(NEW_ID)) pages.pageOrder.push(NEW_ID);
fs.writeFileSync(pagesJsonPath, JSON.stringify(pages, null, 2), 'utf8');

// verify no leftover drop-entity field refs (outside dropped filters)
let leftover = new Set();
function scanLeft(node) {
  if (node == null || typeof node !== 'object') return;
  if (Array.isArray(node)) { node.forEach(scanLeft); return; }
  if (node.Column && node.Column.Expression && node.Column.Expression.SourceRef && isDrop(node.Column.Expression.SourceRef.Entity))
    leftover.add("Col:" + node.Column.Expression.SourceRef.Entity + "." + node.Column.Property);
  if (node.Measure && node.Measure.Expression && node.Measure.Expression.SourceRef && isDrop(node.Measure.Expression.SourceRef.Entity))
    leftover.add("Meas:" + node.Measure.Expression.SourceRef.Entity + "." + node.Measure.Property);
  for (const k of Object.keys(node)) scanLeft(node[k]);
}
for (const id of fs.readdirSync(visDir)) {
  const vf = path.join(visDir, id, 'visual.json');
  if (fs.existsSync(vf)) scanLeft(JSON.parse(fs.readFileSync(vf, 'utf8')));
}
scanLeft(pj);

console.log("NEW_ID=" + NEW_ID);
console.log("visualsProcessed=" + visualsProcessed);
console.log("droppedFilters=" + droppedFilters);
console.log("leftover drop-entity field refs: " + (leftover.size ? [...leftover].join(", ") : "NONE"));
