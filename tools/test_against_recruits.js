#!/usr/bin/env node
// Compare real recruit measurables against the calculator's assumptions. AGGREGATES ONLY.
// Usage: node tools/test_against_recruits.js recruits.csv
//
// CSV columns (header required, any order, extra columns incl. names are IGNORED and never printed):
//   position, stars (2-5), height (e.g. 6-3 or 6'3" or inches), weight (lb),
//   optional: forty, vertical, agility, bench, throwvel
// Position codes accepted: QB RB APB WR TE OL OT OG OC IOL DL DT DE SDE WDE EDGE LB ILB OLB DB CB S ATH(skipped) K P LS
const fs = require('fs');
const M = require('../calculator/model.js');

const MAP = { QB:'QB', RB:'RB', APB:'RB', WR:'WR', TE:'TE', OL:'OL', OT:'OL', OG:'OL', OC:'OL', IOL:'OL', DL:'DL', DT:'DL', DE:'DL', SDE:'DL', WDE:'DL', EDGE:'DL', LB:'LB', ILB:'LB', OLB:'LB', DB:'DB', CB:'DB', S:'DB', K:'K', P:'P', LS:'LS' };
function parseHeight(h) {
  h = String(h || '').trim(); if (!h) return NaN;
  let m = h.match(/^(\d)\s*[-'’ ]\s*(\d{1,2})/); if (m) return +m[1] * 12 + +m[2];
  const n = parseFloat(h); return Number.isNaN(n) ? NaN : n;
}
function splitCSV(line) { const out = []; let cur = '', q = false; for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; }

const file = process.argv[2]; if (!file) { console.error('usage: node tools/test_against_recruits.js recruits.csv'); process.exit(1); }
const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean);
const head = splitCSV(lines.shift()).map((s) => s.trim().toLowerCase());
const col = (n) => head.indexOf(n);
const iPos = col('position'), iStar = col('stars'), iH = col('height'), iW = col('weight');
if (iPos < 0 || iStar < 0) { console.error('need position and stars columns'); process.exit(1); }
const extra = ['forty', 'vertical', 'agility', 'bench', 'throwvel'].map((k) => [k, col(k)]).filter(([, i]) => i >= 0);

const groups = {}; // pos -> tier -> metric -> values[]
lines.forEach((ln) => {
  const c = splitCSV(ln); const pos = MAP[(c[iPos] || '').trim().toUpperCase()]; if (!pos) return;
  const stars = parseInt(c[iStar], 10); if (!(stars >= 2 && stars <= 5)) return;
  const tier = stars >= 4 ? '4-5 star' : stars === 3 ? '3 star' : '2 star';
  const g = ((groups[pos] = groups[pos] || {})[tier] = groups[pos][tier] || { n: 0 });
  g.n++;
  const push = (k, v) => { if (!Number.isNaN(v)) (g[k] = g[k] || []).push(v); };
  if (iH >= 0) push('height', parseHeight(c[iH])); if (iW >= 0) push('weight', parseFloat(c[iW]));
  extra.forEach(([k, i]) => push(k, parseFloat(c[i])));
});
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

console.log('Aggregate comparison: real recruits vs calculator assumptions (senior year)\n');
Object.keys(groups).forEach((pos) => {
  const P = M.POSITIONS[pos];
  console.log('== ' + pos + ' ==');
  ['4-5 star', '3 star', '2 star'].forEach((tier) => {
    const g = groups[pos][tier]; if (!g || g.n < 5) return;
    const vals = {}; const rows = [];
    P.metrics.forEach((mt) => {
      if (!g[mt.id] || g[mt.id].length < 5) return;
      const obs = mean(g[mt.id]); vals[mt.id] = obs;
      const d1 = M.typicalProfile(pos, 'd1', 0)[mt.id], p4 = M.typicalProfile(pos, 'p4', 0)[mt.id];
      const zObs = mt.dir * (obs - mt.mean) / mt.sd;
      rows.push(`   ${mt.label.padEnd(26)} observed ${obs.toFixed(mt.step < 0.2 ? 2 : 1)} | model D1 ${d1.toFixed(mt.step < 0.2 ? 2 : 1)} | model P4 ${p4.toFixed(mt.step < 0.2 ? 2 : 1)} | observed = ${zObs >= 0 ? '+' : ''}${zObs.toFixed(2)} sd vs HS avg`);
    });
    if (!rows.length) return;
    // Probability the calculator gives an athlete with this tier's average measurables and strong-but-offerless exposure
    const inp = { position: pos, grade: 12, week: 1, values: vals, gpaIdx: 2, coresIdx: 1, honorsIdx: 1, verifiedIdx: 1, campsIdx: 2, outreachIdx: 2, injuryIdx: 0, offers: { p4: 0, g5: 0, fcs: 0, other: 0 } };
    const r = M.probabilities(inp).p;
    console.log(` ${tier} (n=${g.n})`); rows.forEach((x) => console.log(x));
    console.log(`   calculator on this tier's average profile, no offers: D1 ${(r.d1 * 100).toFixed(0)}%  FBS ${(r.fbs * 100).toFixed(0)}%  P4 ${(r.p4 * 100).toFixed(0)}%`);
  });
  console.log('');
});
console.log('Reading it: if observed 4-5 star averages sit well above "model P4" the model is too lenient for that metric; well below, too strict. Adjust mean/sd/w in calculator/model.js, then rerun node tools/build_calculator.js && node tools/gen_weekly.js.');
