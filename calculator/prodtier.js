// Competition tier + varsity production (shared by the terminal page and the simulation bridge).
// Every number here is a plan assumption: tier multipliers 0.78 / 1.00 / 1.12 / 1.24, the 75 "D1-translatable" index line,
// and the size of the odds effect (PROD_BETA). 50 weighted production at 3A-4A is neutral, so a profile with no
// production input keeps the calibrated model's numbers exactly.
(function (root) {
  'use strict';
  const TIERS = [{ k: '1A-2A', m: 0.78 }, { k: '3A-4A', m: 1.00 }, { k: '5A-6A', m: 1.12 }, { k: '7A / NATL', m: 1.24 }];
  const PROD_POS = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB'];
  // per position: [label, value at index 0, value at index 75 (D1-translatable line), decimals, cap]
  const PSTAT = {
    QB: [['COMP %', 44, 62, 0, 80], ['YPA', 5.0, 8.2, 1, 12], ['TD:INT', 0.8, 3.0, 1, 9]], RB: [['RUSH YDS', 400, 1500, 0, 3500], ['YPC', 3.6, 6.2, 1, 10], ['TD', 3, 22, 0, 45]],
    WR: [['REC YDS', 120, 1050, 0, 2500], ['TD', 0, 10, 0, 28], ['YPR', 9.5, 15.5, 1, 26]], TE: [['REC YDS', 40, 620, 0, 1500], ['TD', 0, 8, 0, 20], ['YPR', 8.0, 13.5, 1, 22]],
    OL: [['PANCAKES/GM', 0.3, 3.0, 1, 7], ['SACK-FREE %', 80, 96, 0, 100]], DL: [['TFL', 1, 18, 0, 40], ['SACKS', 0, 9, 1, 25]],
    LB: [['SOLO TKL', 20, 85, 0, 160], ['TFL', 1, 12, 0, 30], ['MISSED TKL %', 20, 8, 0, 0]], DB: [['PBU', 0, 9, 0, 25], ['INT', 0, 3, 0, 12], ['COMP % ALLOWED', 62, 42, 0, 20]]
  };
  const PROD_BETA = 0.7;
  const tierOf = (p) => TIERS[p.comp == null ? 1 : p.comp] || TIERS[1];
  const prodOf = (p) => (p.prod == null ? 50 : p.prod);
  const weightedProd = (p) => Math.min(100, prodOf(p) * tierOf(p).m);
  const pstats = (pos, idx) => (PSTAT[pos] || []).map(([l, a, b, dp, cap]) => { let v = a + (b - a) * (idx / 75); v = b > a ? Math.min(v, cap) : Math.max(v, cap); return `${dp ? v.toFixed(dp) : Math.round(v).toLocaleString('en-US')} ${l}`; });
  // p: {pos, grade, comp, prod, gpa, film}; wOverride replaces the weighted index
  function prodLn(p, wOverride) {
    if (!PROD_POS.includes(p.pos)) return 0;
    const w = wOverride != null ? wOverride : weightedProd(p); let ln = PROD_BETA * Math.tanh((w - 50) / 32);
    const blocked = (p.gpa != null && p.gpa < 2.3) || (p.grade >= 10 && p.film === false);   // stats never override an academic disqualifier or missing film
    if (blocked) ln = Math.min(ln, 0);
    if (p.grade === 9) ln *= 0.5;   // freshman and JV production carries little weight
    return ln;
  }
  const sig = (x) => 1 / (1 + Math.exp(-x)), lgt = (x) => Math.log(x / (1 - x));
  // shift a probabilities object {ncaa,d1,fbs,p4} by a log-odds amount, larger at higher levels, keeping the nesting
  function shift(pr, ln) {
    if (!ln) return pr;
    const sh = (x, f) => sig(lgt(Math.min(0.999999, Math.max(1e-9, x))) + ln * f), q = Object.assign({}, pr);
    q.ncaa = sh(q.ncaa, 0.5); q.d1 = Math.min(q.ncaa, sh(q.d1, 1)); q.fbs = Math.min(q.d1, sh(q.fbs, 1.15)); q.p4 = Math.min(q.fbs, sh(q.p4, 1.3)); return q;
  }
  const api = { TIERS, PROD_POS, PSTAT, PROD_BETA, tierOf, prodOf, weightedProd, pstats, prodLn, shift };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ProdTier = api;
})(typeof window !== 'undefined' ? window : globalThis);
