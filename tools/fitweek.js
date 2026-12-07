// Weekly "position fit" lines: deterministic per position x grade x week. Plan rules (assumption D); frame numbers come from the calculator model.
const M = require('../calculator/model.js');
const ALTS = { QB: ['WR', 'DB', 'TE'], RB: ['WR', 'LB', 'DB'], WR: ['DB', 'TE', 'RB'], TE: ['OL', 'DL', 'WR'], OL: ['DL', 'TE'], DL: ['OL', 'LB'], LB: ['DL', 'TE', 'DB'], DB: ['LB', 'WR'], K: ['P'], P: ['K'], LS: ['OL', 'TE'] };
const GRADE_RULE = {
  9: 'Grade 9: start at your best-fit position and keep a second one. Measurements this early are only about 45% reliable, so do not lock into a line spot because of size alone',
  10: 'Grade 10: re-run the fit after every test week and build 2-3 clips or reps at the second position (about 60% reliable)',
  11: 'Grade 11 is the recruiting year: stay put unless two test weeks in a row agree AND a coach supports it, because a switch costs reps and film',
  12: 'Grade 12: do not change positions unless a college staff asks for it; they recruit the film they have seen',
};
const TESTS = [20, 36, 47];
function frame(pos, grade, week) {
  const P = M.POSITIONS[M.POSITIONS[pos] ? pos : null]; if (!P) return null;
  const h = P.metrics.find((m) => m.id === 'height'), w = P.metrics.find((m) => m.id === 'weight');
  if (!h || !w) return null;
  const rh = M.prospectRange(h, grade, week, 'd1'), rw = M.prospectRange(w, grade, week, 'd1');
  return { h: M.fmtHt(rh.p25), w: Math.round(rw.p25) };
}
function fitWeek(pos, grade, week, phase, test, deload) {
  const out = [], alts = ALTS[pos], alt = alts[(week + grade) % alts.length], isTest = TESTS.includes(week) || !!test;
  if (week === 1) out.push(GRADE_RULE[grade]);
  if (isTest) {
    const n = TESTS.indexOf(week) + 1;
    out.push(`TEST WEEK ${n} of 3 this year: enter your results in the Position fit card (or run node tools/posfit.js --grade ${grade} --week ${week} --current ${pos}) and write down the best-fit position and how many times better it is than ${pos}`);
    out.push(n === 1 ? 'A switch is only considered when the SAME other position is at least 1.5x better and 1+ point better at two test weeks in a row' : 'Compare with the previous test: if the same other position led both times and a coach agrees, start reps there; if not, the count resets');
  } else if ([21, 37, 48].includes(week)) {
    out.push('Read last week\'s fit result with your coach: did the same other position lead again? Only a repeat counts toward a move (16)');
  } else {
    const fr = frame(pos, grade, week), k = (week + grade) % 4;
    if (k === 0 && fr) out.push(`Frame check: the D1 25th-percentile frame for ${pos} this week is about ${fr.h} and ${fr.w} lb. Below on both for two tests means look at a different position; above on weight but not speed means a heavier one (16)`);
    else if (k === 1) out.push(`Second position: spend 10 minutes of a skill session on ${alt} work (${alts.join(', ')} are the usual moves from ${pos}) and tell your coach so a few reps get filmed`);
    else if (k === 2) out.push('Measure and weigh yourself the same way once a month; growth of 2 inches or 20 lb can change which position fits best (06 T10)');
    else out.push(`Put ${pos} first on the title card of your film and list your second position (${alt}) only if you have clips at it (04)`);
  }
  return out;
}
module.exports = { fitWeek, ALTS };
