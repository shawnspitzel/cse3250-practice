const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'questions.js'), 'utf8'), ctx);
const data = ctx.window.QUIZ_DATA;
const json = JSON.parse(fs.readFileSync(path.join(root, 'questions.json'), 'utf8'));
const errs = [];
const err = (q, m) => errs.push(`${q.id || '(no id)'}: ${m}`);

try { assert.deepStrictEqual(JSON.parse(JSON.stringify(data)), json); }
catch (e) { errs.push('questions.json differs from questions.js (run: node tools/sync-json.js)'); }

const mods = Object.keys(data.modules).map(Number);
const ids = new Set(), frPer = Object.fromEntries(mods.map(m => [m, 0]));
let designs = 0;
for (const q of data.questions) {
  if (!q.id) err(q, 'missing id'); else if (ids.has(q.id)) err(q, 'duplicate id'); else ids.add(q.id);
  if (!q.q || !q.src) err(q, 'missing q or src');
  const type = q.type || 'mc';
  if (type === 'mc') {
    if (!mods.includes(q.module)) err(q, 'bad module');
    if (!Array.isArray(q.opts) || !Array.isArray(q.ans) || !q.ans.length) { err(q, 'bad opts/ans'); continue; }
    if (q.ans.some(a => !Number.isInteger(a) || a < 0 || a >= q.opts.length)) err(q, 'ans index out of range');
    if (q.multi !== (q.ans.length > 1)) err(q, 'multi does not match ans.length > 1');
  } else if (type === 'fr') {
    if (!mods.includes(q.module)) err(q, 'bad module'); else frPer[q.module]++;
    if (!q.model) err(q, 'missing model');
    if (!Array.isArray(q.rubric) || q.rubric.length < 3 || q.rubric.length > 5) err(q, 'rubric must have 3-5 items');
  } else if (type === 'design') {
    designs++;
    if (!Array.isArray(q.modules) || !q.modules.length || q.modules.some(m => !mods.includes(m))) err(q, 'bad modules');
    if (!q.title || !Array.isArray(q.requirements) || !Array.isArray(q.rubric) || !q.rubric.length) err(q, 'missing title/requirements/rubric');
    const r = q.reference || {}, nodes = r.nodes || [], edges = r.edges || [];
    const nid = new Set(nodes.map(n => n.id)), cells = new Set(), pairs = new Set();
    if (nodes.length < 5 || nodes.length > 12) err(q, 'reference needs 5-12 nodes');
    for (const n of nodes) {
      if (!n.label || !Number.isInteger(n.col) || !Number.isInteger(n.row)) err(q, `node ${n.id} needs label, col, row`);
      if (cells.has(n.col + ',' + n.row)) err(q, `two nodes share cell ${n.col},${n.row}`); cells.add(n.col + ',' + n.row);
    }
    if (nid.size !== nodes.length) err(q, 'duplicate node ids');
    for (const e of edges) {
      if (!nid.has(e.from) || !nid.has(e.to)) err(q, `edge ${e.from}->${e.to} points to a missing node`);
      if (!e.label) err(q, `edge ${e.from}->${e.to} has no label`);
      const p = [e.from, e.to].sort().join('|'); if (pairs.has(p)) err(q, `edges ${p} overlap`); pairs.add(p);
    }
  } else err(q, `invalid type "${q.type}"`);
}
for (const m of mods) if (frPer[m] < 3) errs.push(`module ${m}: only ${frPer[m]} FR questions (need >= 3)`);
if (designs < 8) errs.push(`only ${designs} design scenarios (need >= 8)`);

const count = t => data.questions.filter(q => (q.type || 'mc') === t).length;
if (errs.length) { console.error(errs.join('\n')); console.error(`\nFAIL: ${errs.length} problem(s)`); process.exit(1); }
console.log(`OK: ${count('mc')} MC, ${count('fr')} FR, ${designs} design`);
