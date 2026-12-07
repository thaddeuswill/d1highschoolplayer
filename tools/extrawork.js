// Extra-work and lower-week columns for every weekly row. Both are PLAN RULES (assumption D), not research.
// Extra work = an optional add-on for a player who is fully recovered. Lower week = the reduced version of the same week for
// illness, pain, poor sleep, exams, travel or a red grade; it keeps the non-negotiables and drops volume.
const { DRILLS } = require('./skilltrain.js');
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const base = Date.UTC(2026, 7, 3);
const lab = (w, o) => { const d = new Date(base + ((w - 1) * 7 + o) * 864e5); return DOW[(d.getUTCDay() + 6) % 7] + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCDate(); };
const pk = (p) => (p.startsWith('In-season') ? 'in' : p.startsWith('Base') ? 'base' : p.startsWith('Build') ? 'build' : 'peak');
const EXAM = new Set([18, 19, 40, 41, 42]);
const ATH = {
  in: ['Extra film: 20 minutes of film study on the next opponent, writing what your position will see (no extra physical load in season)', 'Extra mental reps: 5 minutes of visualization before bed of the hardest play at the position', 'Extra recovery: 10 extra minutes of mobility for the areas that are tight after the game'],
  base: ['Extra mobility: 15 more minutes of hip, ankle and upper-back work', 'Extra tempo: one easy 15-minute tempo run at conversational effort', 'Extra single-leg strength: one set of each single-leg lift at light load'],
  build: ['Extra acceleration: 6 starts of 10-20 m with full rest, quality only', 'Extra single-leg and hamstring eccentric work, two light sets', 'Extra change-of-direction: 8 reps of the position cone drill at controlled speed'],
  peak: ['Extra camp simulation: a cold-start 40 and 5-10-5 with full rest, then the position drill list in the order a camp runs it', 'Extra flying 20s: 4 reps with full rest, only if the hamstrings feel fresh', 'Extra jump and landing work: low-volume, quality only'],
};
const ACAD = ['Extra study: 20 minutes working a week ahead in the hardest core class', 'Extra tutor homework: finish next week\'s problem set with the tutor notes open', 'Extra recruiting: 20 minutes researching the depth chart of two shortlist schools', 'Extra film: cut one new clip for the teaser pool'];
function extra(pos, grade, week, phase, test, deload) {
  const o = [], k = pk(phase), D = DRILLS[pos];
  if (deload || test) { o.push(`No extra work this week: it is a ${test ? 'test' : 'deload'} week, so rest is the training`); return o; }
  if (EXAM.has(week)) { o.push('No extra physical work in exam weeks: use any spare time for sleep and the exam subjects'); return o; }
  o.push('Gate: extra work only if you are green: sleep on target, no pain or lingering soreness, every class at or above 3.0. One block of 20-30 minutes, not on a heavy-lift or game day, and never a third private session on top of team practice (24). If any gate fails, skip it');
  const d = D[(week * 2 + grade + 2) % D.length];
  o.push(`Extra skill reps (15 minutes, on ${lab(week, k === 'in' ? 3 : 4)}): ${d[0]}: ${d[1]}`);
  o.push(`Extra athletic (on ${lab(week, 3)} or ${lab(week, 4)}): ${ATH[k][(week + grade) % ATH[k].length]}`);
  o.push(`Extra off-field (any evening): ${ACAD[(week + grade) % ACAD.length]}`);
  return o;
}
function lower(pos, grade, week, phase, test, deload) {
  const o = [], k = pk(phase), game = week >= 5 && week <= 14;
  o.push('Use the lower week instead of the full week if: illness, pain that changes how you move or lasts over 48 hours (see the athletic trainer, 58), two nights of poor sleep, exam week, family travel, or any class under 3.0. Not a week off: it keeps the non-negotiables');
  o.push('Keep every day: 8.5-9.5 hours of sleep, the 90-minute study block and tutor session, 15 minutes of mobility, protein and water, the Sunday grade and controllables check, and replies to any coach within hours');
  o.push(k === 'in' ? 'Cut: lift once, light, at about two-thirds of the sets and reps; no extra work or conditioning; skill session is 10 minutes of film only; recruiting is replies and due follow-ups only' : 'Cut: lifts to two sessions at about two-thirds of the sets and reps; drop the second sprint or acceleration day; no extra work; one 10-minute skill session; recruiting is replies and due follow-ups, no new first emails');
  o.push(`${lab(week, 0)}: weigh-in, mobility and a light lift`);
  o.push(`${lab(week, 1)}: one 10-minute skill session, tutor, early bedtime`);
  o.push(`${lab(week, 2)}: ${test ? 'do not test while sick or hurt: move the test to next week under the same conditions' : 'replies only, light second lift or easy mobility'}`);
  o.push(`${lab(week, 3)}: easy tempo or walk, tutor if any class is red`);
  o.push(`${lab(week, 4)}: ${game && k === 'in' ? 'game only if the trainer clears you; otherwise cheer and take film notes' : 'rest and mobility'}`);
  o.push(`${lab(week, 5)}: film only (watch, tag clips), recovery meal, early bedtime`);
  o.push(`${lab(week, 6)}: weekly check and decide the return: go back to the full plan only after symptoms have been gone 24-48 hours`);
  if (week >= 46 && week <= 49) o.push('Camp week: skip or reschedule a camp rather than attend sick or hurt; email the camp and the coach, and keep the thank-you notes');
  if (EXAM.has(week)) o.push('Exam week: this lower week doubles as the exam plan; protect sleep and the tutor sessions first');
  o.push('Two lower weeks in a row means talk to the trainer, a parent and the coach before going back to full volume (58)');
  return o;
}
module.exports = { extra, lower };
