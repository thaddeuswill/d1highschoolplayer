#!/usr/bin/env node
// Position-fit finder: where does this player's frame and athletic profile fit best, and when should they move?
// Uses calculator/model.js (no new numbers except the wingspan modifier, which is a plan rule, assumption D).
// node tools/posfit.js --grade 9 --week 20 --height 6-2 --weight 205 --forty 4.85 --vertical 30 --agility 4.4 --wingspan 6-4 --current LB
const M = require('../calculator/model.js');
const SKIP = new Set(['K', 'P', 'LS']);               // specialists are chosen by skill, not by the common metrics
// ape index = wingspan - height (inches). Log-odds bonus per 2 inches above +2 (plan rule): long frames help these positions.
const APE_K = { OL: 0.25, DL: 0.25, TE: 0.2, DB: 0.15, WR: 0.1, LB: 0.1, QB: 0.05, RB: 0 };
const NEUTRAL = { gpaIdx: 1, coresIdx: 1, honorsIdx: 0, verifiedIdx: 0, campsIdx: 1, outreachIdx: 1, injuryIdx: 0, offers: {} };

function fit(p) {
  const ape = p.wingspan && p.height ? p.wingspan - p.height : null;
  const out = [];
  for (const pos of Object.keys(M.POSITIONS)) {
    if (SKIP.has(pos)) continue;
    const mets = M.POSITIONS[pos].metrics;
    const values = {}; let used = 0;
    for (const m of mets) if (p.values[m.id] != null) { values[m.id] = p.values[m.id]; used++; }
    if (pos === 'QB' && p.values.throwvel == null) { out.push({ pos, used, skipped: true, why: 'needs throw velocity' }); continue; }   // QB is not judged on athleticism alone
    if (used < 3) { out.push({ pos, used, skipped: true }); continue; }
    const r = M.probabilities({ position: pos, grade: p.grade, week: p.week, values, ...NEUTRAL });
    let lo = Math.log(r.p.d1 / (1 - r.p.d1));
    const bonus = ape == null ? 0 : (APE_K[pos] || 0) * Math.max(-2, Math.min(2, (ape - 2) / 2));
    const adj = 1 / (1 + Math.exp(-(lo + bonus)));
    const gaps = [];
    for (const m of mets) {
      if (m.id === 'height' || values[m.id] == null) continue;
      const rg = M.prospectRange(m, p.grade, p.week, 'd1');
      const miss = m.dir * (values[m.id] - rg.p25);        // >=0 means at or above the D1 25th-percentile line
      gaps.push({ id: m.id, value: values[m.id], p25: rg.p25, target: rg.target, ok: miss >= 0 });
    }
    out.push({ pos, used, pD1: r.p.d1, adjusted: adj, ape, bonus, gaps });
  }
  const ranked = out.filter((x) => !x.skipped).sort((a, b) => b.adjusted - a.adjusted);
  const cur = p.current ? ranked.find((x) => x.pos === p.current) : null;
  const best = ranked[0];
  let advice;
  const rel = M.RELIABILITY[p.grade];
  if (!cur) advice = `Start at ${ranked.slice(0, 2).map((x) => x.pos).join(' or ')} (best fit now). Grade ${p.grade} measurements are only ${Math.round(rel * 100)}% reliable, so keep a second position and re-run after each test week.`;
  else if (best.pos === cur.pos) advice = `Stay at ${cur.pos}: it is your best fit. Keep ${ranked[1].pos} as the second position on film.`;
  else if (best.adjusted >= 1.5 * cur.adjusted && best.adjusted - cur.adjusted >= 0.01) advice = `Move candidate: ${best.pos} fits ${(best.adjusted / cur.adjusted).toFixed(1)}x better than ${cur.pos} (${(100 * best.adjusted).toFixed(1)}% vs ${(100 * cur.adjusted).toFixed(1)}% P(D1) on metrics alone). Start the switch only after TWO consecutive test weeks agree, and after you have 2-3 clips or practice reps at ${best.pos}.`;
  else advice = `Stay at ${cur.pos} for now: ${best.pos} is not clearly better (needs 1.5x and +1 point; here ${(best.adjusted / cur.adjusted).toFixed(2)}x). Re-check at the next test week.`;
  return { ape, ranked, advice, skippedList: out.filter((x) => x.skipped) };
}

function parse(argv) {
  const a = {}; for (let i = 0; i < argv.length; i += 2) a[argv[i].replace(/^--/, '')] = argv[i + 1];
  const ht = (s) => (s == null ? null : /-/.test(s) ? Number(s.split('-')[0]) * 12 + Number(s.split('-')[1] || 0) : Number(s));
  const values = {};
  if (a.height) values.height = ht(a.height);
  for (const k of ['weight', 'forty', 'vertical', 'agility', 'throwvel', 'bench']) if (a[k] != null) values[k] = Number(a[k]);
  return { grade: Number(a.grade || 9), week: Number(a.week || 20), values, height: values.height, wingspan: ht(a.wingspan), current: a.current };
}

if (require.main === module) {
  const p = parse(process.argv.slice(2)); const r = fit(p);
  console.log(`Grade ${p.grade}, week ${p.week}. Ape index (wingspan - height): ${r.ape == null ? 'not given' : (r.ape >= 0 ? '+' : '') + r.ape + ' in'}`);
  console.log('Pos  P(D1) metrics  adjusted(wingspan)  metrics used  at/above D1 25th line');
  for (const x of r.ranked) console.log(`${x.pos.padEnd(4)} ${(100 * x.pD1).toFixed(1).padStart(5)}%          ${(100 * x.adjusted).toFixed(1).padStart(5)}%            ${x.used}     ${x.gaps.filter((g) => g.ok).length}/${x.gaps.length}`);
  const sk = r.skippedList; if (sk.length) console.log('Not scored: ' + sk.map((x) => x.pos + (x.why ? ' (' + x.why + ')' : ' (too few metrics)')).join(', '));
  console.log('\n' + r.advice);
}
module.exports = { fit, parse };
