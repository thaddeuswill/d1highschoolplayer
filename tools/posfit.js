#!/usr/bin/env node
// Position-fit finder: where does this player's frame and athletic profile fit best, and when should they move?
// Uses calculator/model.js (no new numbers except the wingspan modifier, which is a plan rule, assumption D).
// node tools/posfit.js --grade 9 --week 20 --height 6-2 --weight 205 --forty 4.85 --vertical 30 --agility 4.4 --wingspan 6-4 --current LB
const { fit } = require('../calculator/posfit.js');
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
