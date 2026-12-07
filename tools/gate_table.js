#!/usr/bin/env node
// Prints the "path to 75-95%" table per position straight from the model.
const M = require('../calculator/model.js');
const strong = { grade: 12, week: 1, gpaIdx: 2, coresIdx: 1, honorsIdx: 1, verifiedIdx: 1, campsIdx: 2, outreachIdx: 2, injuryIdx: 0 };
const weak   = { grade: 12, week: 1, gpaIdx: 1, coresIdx: 1, honorsIdx: 0, verifiedIdx: 0, campsIdx: 0, outreachIdx: 0, injuryIdx: 0 };
const pc = (p) => (p * 100 < 10 ? (p * 100).toFixed(1) : Math.round(p * 100)) + '%';
const off = (fcs) => ({ p4: 0, g5: 0, fcs, other: 0 });
console.log('| Position | Average senior, no extras | Typical D1 profile, weak exposure | Typical D1 profile, strong exposure, no offer | + 1 written D1 offer | + 2 offers | + 3 offers |');
console.log('|---|---|---|---|---|---|---|');
Object.keys(M.POSITIONS).forEach((pos) => {
  const avg = {}; M.POSITIONS[pos].metrics.forEach((mt) => (avg[mt.id] = mt.mean));
  const typ = M.typicalProfile(pos, 'd1', 0);
  const P = (vals, f, n) => M.probabilities(Object.assign({ position: pos, values: vals, offers: off(n) }, f)).p.d1;
  console.log(`| ${pos} | ${pc(P(avg, weak, 0))} | ${pc(P(typ, weak, 0))} | ${pc(P(typ, strong, 0))} | ${pc(P(typ, strong, 1))} | ${pc(P(typ, strong, 2))} | ${pc(P(typ, strong, 3))} |`);
});
console.log('\nSenior-year D1 gate profile (metrics of a typical D1 signee, per model):\n');
console.log('| Position | ' + 'Metric 1 | Metric 2 | Metric 3 | Metric 4 | Metric 5'.split(' | ').join(' | ') + ' |');
console.log('|---|---|---|---|---|---|');
Object.keys(M.POSITIONS).forEach((pos) => {
  const t = M.typicalProfile(pos, 'd1', 0), p4 = M.typicalProfile(pos, 'p4', 0);
  const cells = M.POSITIONS[pos].metrics.map((mt) => {
    const f = (v) => mt.id === 'height' ? M.fmtHt(v) : v.toFixed(mt.step < 0.2 ? 2 : mt.step < 0.9 ? 1 : 0);
    return `${mt.label.replace(/ \(.*/, '')}: ${f(t[mt.id])} (P4 ${f(p4[mt.id])})`;
  });
  while (cells.length < 5) cells.push('');
  console.log(`| ${pos} | ${cells.join(' | ')} |`);
});
