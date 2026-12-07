// "Sleep & mental training" generator: per grade x week (same for every position, with phase/test/deload/exam extras).
// Sources: 02-physical-nutrition.md Sleep (136), Recovery, Mindset (144-150). Cadence choices are plan rules (assumption D).
const SLEEP = [
  'Sleep target 8.5-9.5 hours a night; log the hours each morning (136)',
  'Phone charges outside the bedroom tonight and every night (136)',
  'Same wake time every day, weekends included (136)',
  'Cool, dark room; screens off before bed (136)',
  'Short on school nights? Take a 20-30 minute nap in the afternoon, not later (136)',
];
const MENTAL = [
  'Reset ritual after every play, rep or kick: breathe out, one cue word, next play (144)',
  'Process goal for the week: pick one thing controllable (effort, a technique cue, a film grade), not a result',
  'Visualize 5 minutes before bed: three clean reps of the hardest play at the position',
  'Short memory after a mistake: name it, fix the cue, move on in under 10 seconds (144)',
  'Gratitude: thank a coach, teacher or parent in person or in writing this week (150)',
  'Patience check: progress shows in 6-8 week blocks, so compare to the pace line, not to other players (146, 147)',
  'Circle check: spend time with people who push grades, effort and honesty; limit the rest (145)',
];
const FINALS = new Set([18, 19, 40, 41, 42]);
function mind(grade, week, phase, test, deload) {
  const o = [];
  o.push(SLEEP[(week + grade) % SLEEP.length]);
  o.push('Sunday controllables list (5 minutes): sleep hours, lifts completed, film grades, emails sent, grades checked; one line on what to fix next week');
  o.push(MENTAL[(week * 2 + grade) % MENTAL.length]);
  if (FINALS.has(week)) o.push('Exam weeks: protect sleep first; an extra hour of sleep beats late cramming');
  if (test) o.push('Test week: normal bedtime the night before, no late nights all week; same warm-up and a cue word before each test rep');
  if (deload) o.push('Deload week: use the freed time for sleep and one full rest day, not extra work');
  if (phase.startsWith('In-season') && week % 4 === 0) o.push('After a loss or a bad game: wait 24 hours before judging it, grade the film on Monday, then reset (144)');
  if (week >= 46 && week <= 49) o.push('Camp nerves: treat each camp rep as one more rep; same ritual, same cue word; introduce yourself, thank-you within 24 hours (118-120)');
  if (grade >= 10 && week % 6 === 0) o.push('Recruiting patience: after emails or calls go out, check replies only at the set time; no reply in 2 weeks is normal, send one follow-up (05)');
  if (grade === 11 && week === 36) o.push('Late-bloomer protocol check (147): no offers by junior spring is common; extend the plan to a senior summer and the PWO, FCS or D2 path (06 T4)');
  if (grade === 12 && week % 8 === 0) o.push('Decision stress: talk offers through with family and the coach; decide on the school, staff and degree, not on pressure (06)');
  if (week === 1 || week === 17 || week === 27) o.push('Wellbeing check: if low mood, loss of interest, constant worry or poor sleep lasts more than 2 weeks, tell a parent and the school counselor or doctor. In the US, call or text 988 any time for crisis support');
  if (week % 7 === 3) o.push('One full day off from training this week, planned in advance, for recovery and for the mind (30)');
  return o;
}
module.exports = { mind };
