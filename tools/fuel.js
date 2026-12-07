// "Trainer & food" generator: per position x grade x week. Numbers come from 02-physical-nutrition.md:
// protein 0.8-1.0 g/lb/day (137), water = half body weight in oz (139), breakfast 30-40 g protein (138),
// +1-2 lb/month lean and 300-500 kcal over maintenance if underweight (9), carbs+protein within ~45 min (140),
// never stack 3 private sessions on top of team practice (24). Session caps per phase are plan rules (assumption D).
function phaseKey(p) { return p.startsWith('In-season') ? 'in' : p.startsWith('Base') ? 'base' : p.startsWith('Build') ? 'build' : 'peak'; }
const TRAINER = {
  in: [
    'Trainer: at most 1 session this week, mobility or technique only; the team practice and games are the volume (24)',
    'Trainer: ask them to check lifting form from phone video, no new max attempts in game weeks (19)',
    'Trainer: use the session for a movement-screen retest or the weak side found last week (22)',
  ],
  base: [
    'Trainer: up to 2 sessions this week: mobility, tempo runs, clean technique (8)',
    'Trainer: coach the lifts at 8-12 reps with tempo eccentrics and single-leg work; film one set per lift (19)',
    'Trainer: acceleration mechanics for 10-20 m starts, shin angle and arm drive (3)',
  ],
  build: [
    'Trainer: up to 2 sessions this week: heavy 4-6 rep lifts and sprints to 30 m (5, 6)',
    'Trainer: coach hang cleans and trap-bar deadlifts; bar speed over load if form slips (19)',
    'Trainer: position-specific intervals and change of direction (7, 20)',
  ],
  peak: [
    'Trainer: up to 2 sessions this week: power, jumps, flying 20s and 5-10-5 work',
    'Trainer: run a camp-simulation session: cold start, timed reps, sit-and-wait between reps (118)',
    'Trainer: check recovery, not just output: sleep, soreness and speed holding',
  ],
};
const FOOD = [
  'Breakfast every day with 30-40 g protein (138)',
  'Pack the school bag: sandwich, trail mix, bars, fruit (142)',
  'Carbs and protein within about 45 minutes after practice or lifting, such as chocolate milk and a protein (140)',
  'Whole foods first; limit fast food, soda and late-night junk (141)',
  'Water through the school day, and electrolytes in hot practice (139)',
  'Four to five protein feedings spread over the day (137)',
];
const { gym } = require('./gym.js');
const r1 = (x) => Math.round(x);
function fuel(pos, grade, week, phase, test, deload, wt) {
  const k = phaseKey(phase), o = [];
  o.push(TRAINER[k][(week + grade) % 3]);
  const w = parseFloat(wt);
  if (w > 0) o.push(`Fuel at the D1 target weight for this week (${w} lb; use the player's own weight): protein ${r1(w * 0.8)}-${r1(w)} g a day, water about ${r1(w / 2)} oz a day (137, 139)`);
  else o.push('Fuel: protein 0.8-1.0 g per pound of body weight a day and water of half body weight in ounces (137, 139)');
  o.push(FOOD[(week + grade) % FOOD.length]);
  o.push('Weigh in once this week, same scale, same time of day, and log it: underweight means +1-2 lb a month lean and 300-500 kcal over maintenance; overweight means reduce through training, never crash diets or cutting water (9)');
  if (week === 1 || week === 17 || week === 27) o.push('Trainer check: qualified (for example CSCS), shares the plan with the school coach so volume is not doubled, and knows the soreness-versus-injury rule (24, 58). Ask the school athletic trainer or a registered dietitian to review the eating plan; creatine only with parent and doctor or dietitian sign-off (143)');
  if (test) o.push('Test week: trainer runs timing and form checks; eat the usual breakfast and drink water, and no new food or supplement on test day');
  if (deload) o.push('Deload week: keep calories up; do not cut food because training is lighter');
  if (k === 'peak' && week >= 46) o.push('Camp days: breakfast, a packed bag, electrolytes, a real recovery meal after, and thank-you notes to coaches the same night (120)');
  if (week <= 6 || week >= 46) o.push('Heat: hot practice and camps need extra water and electrolytes; weigh before and after if possible (139)');
  gym(pos, week, test).forEach((t) => o.push(t));
  return o;
}
module.exports = { fuel };
