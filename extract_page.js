// extract_page.js — scan the field usage of one PBIR page (bi-report-standard skill).
// Usage: node extract_page.js "<...>.Report/definition/pages/<pageId>" out.txt   (then read out.txt for correct chars)
// Prints per visual: type + position x/y/w/h + title + every (kind) Entity::Property. Generic — no editing needed.
const fs = require('fs');
const path = require('path');

const pageDir = process.argv[2];
const outFile = process.argv[3];

function walkFields(node, acc) {
  if (node == null || typeof node !== 'object') return;
  for (const kind of ['Column', 'Measure']) {
    if (node[kind] && node[kind].Expression) {
      const sr = node[kind].Expression.SourceRef || {};
      acc.push({ kind, entity: sr.Entity || sr.Source || '?', prop: node[kind].Property });
    }
  }
  if (node.Aggregation && node.Aggregation.Expression && node.Aggregation.Expression.Column) {
    const c = node.Aggregation.Expression.Column;
    const sr = (c.Expression && c.Expression.SourceRef) || {};
    acc.push({ kind: 'Agg(' + node.Aggregation.Function + ')', entity: sr.Entity || sr.Source || '?', prop: c.Property });
  }
  for (const k of Object.keys(node)) walkFields(node[k], acc);
}

function getTitle(visual) {
  try {
    const objs = visual.visual && visual.visual.objects;
    if (!objs) return null;
    let out = [];
    (function rec(n){ if (n==null||typeof n!=='object') return;
      if (n.expr && n.expr.Literal && n.expr.Literal.Value) out.push(String(n.expr.Literal.Value));
      for (const k of Object.keys(n)) rec(n[k]); })(objs.title || {});
    return out.length ? out.join(' | ') : null;
  } catch(e){ return null; }
}

const visualsDir = path.join(pageDir, 'visuals');
const ids = fs.existsSync(visualsDir) ? fs.readdirSync(visualsDir) : [];
const rows = [];
for (const id of ids) {
  const vf = path.join(visualsDir, id, 'visual.json');
  if (!fs.existsSync(vf)) continue;
  const j = JSON.parse(fs.readFileSync(vf, 'utf8'));
  const pos = j.position || {};
  const vt = (j.visual && j.visual.visualType) || (j.visualGroup ? 'GROUP' : (j.type||'?'));
  const fields = [];
  walkFields(j.visual && j.visual.query ? j.visual.query : (j.visual||{}), fields);
  const seen = new Set();
  const uf = fields.filter(f=>{const k=f.kind+'|'+f.entity+'|'+f.prop; if(seen.has(k))return false; seen.add(k); return true;});
  rows.push({ id, vt, x: Math.round(pos.x), y: Math.round(pos.y), w: Math.round(pos.width), h: Math.round(pos.height), z: pos.z, title: getTitle(j), fields: uf });
}
rows.sort((a,b)=> (a.y-b.y) || (a.x-b.x));
let out = '';
for (const r of rows) {
  out += `\n### ${r.vt}  [${r.id}]\n  pos: x=${r.x} y=${r.y} w=${r.w} h=${r.h} z=${r.z}\n`;
  if (r.title) out += `  title: ${r.title}\n`;
  for (const f of r.fields) out += `  - ${f.kind}: ${f.entity} :: ${f.prop}\n`;
}
fs.writeFileSync(outFile, out, 'utf8');
console.log('wrote ' + rows.length + ' visuals to ' + outFile);
