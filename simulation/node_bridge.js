#!/usr/bin/env node
// Bridge between the Python simulation and the playbook's own model (calculator/model.js).
//   node node_bridge.js export            -> model constants, population means, pace ranges at the test weeks
//   node node_bridge.js predict <in.json> -> calculator probabilities for a list of profiles
const fs = require('fs'), path = require('path');
const M = require(path.join(__dirname, '..', 'calculator', 'model.js'));
const PT = require(path.join(__dirname, '..', 'calculator', 'prodtier.js'));
const mode = process.argv[2];
if (mode === 'export') {
  const out = { factors: {}, shares: { 9: 0.36, 10: 0.36, 11: 0.28, 12: 0.08 }, seasonWeights: [], reliability: M.RELIABILITY, positions: {} };
  Object.keys(M.FACTORS).forEach((k) => { out.factors[k] = M.FACTORS[k].map((f) => f[1]); });
  for (let w = 1; w <= 52; w++) out.seasonWeights.push(M.seasonWeight(w));
  Object.keys(M.POSITIONS).forEach((pos) => {
    out.positions[pos] = M.POSITIONS[pos].metrics.map((mt) => {
      const pm = {}, pace = {};
      for (let g = 9; g <= 12; g++) { pm[g] = []; for (let w = 1; w <= 52; w++) pm[g].push(M.popMean(mt, g, w)); }
      [9, 10, 11, 12].forEach((g) => [20, 36, 47].forEach((w) => { const r = M.prospectRange(mt, g, w, 'd1'); pace[g + '|' + w] = { floor: r.floor, p25: r.p25, target: r.target }; }));
      return { id: mt.id, dir: mt.dir, mean: mt.mean, sd: mt.sd, w: mt.w, popMean: pm, pace };
    });
  });
  process.stdout.write(JSON.stringify(out));
} else if (mode === 'predict') {
  const inp = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
  const res = inp.map((x) => { const p = M.probabilities(x).p; return [p.ncaa, p.d1, p.fbs, p.p4]; });
  process.stdout.write(JSON.stringify(res));
} else if (mode === 'predict3') {
  // per profile: [base calculator, with tier x production, with production but tier ignored (treated as 3A-4A)] -> [ncaa, d1, fbs, p4]
  const inp = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), arr = (p) => [p.ncaa, p.d1, p.fbs, p.p4];
  const res = inp.map((x) => { const p = M.probabilities(x).p, t = x._pt; return [arr(p), arr(PT.shift(p, PT.prodLn(t))), arr(PT.shift(p, PT.prodLn(Object.assign({}, t, { comp: 1 }))))]; });
  process.stdout.write(JSON.stringify(res));
}
