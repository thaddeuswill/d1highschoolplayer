// Gym guardrails: the weight room serves the position, not the other way round (tips 5, 10, 16, 19, 20, 21, 28).
// Only OL and DL have a gym metric (bench 225 reps) in the model. Everyone else is NOT scored on bench or any max lift.
// Timing and ratio limits are plan rules (assumption D); have the trainer and school coach adjust them.
const TRACKED = { OL: 'bench press at 225 lb for reps (a sub-max rep test, never a one-rep max)', DL: 'bench press at 225 lb for reps (a sub-max rep test, never a one-rep max)' };
const G = {
  QB: { rule: 'No bench-press numbers are tracked for a QB. Never test a one-rep max on bench or heavy overhead press; the throwing shoulder and elbow matter more than pressing strength (10)',
        lines: ['Pressing: neutral-grip dumbbell press, landmine press and push-ups at 8-12 reps, stopping 2-3 reps short of failure',
                'Pull at least as much as you press (rows, face pulls, band external rotation) and finish with rotator-cuff and scapular work (10)',
                'No heavy upper-body lift in the 24 hours before a throwing session or game; legs and hips on those days, since hip rotation and single-leg strength drive velocity (20)',
                'Throwing volume comes first: if arm soreness changes the throwing motion, drop pressing for the week and tell the trainer (58)'] },
  RB: { rule: 'No bench max for a RB. Gym work should add leg drive, pad level and neck strength, not pressing numbers (27)',
        lines: ['Lower-body power: trap-bar deadlift, hang clean, single-leg work (5, 6, 20)', 'Neck and shoulder strength for contact (10)', 'Hamstring and groin eccentrics, 2 times a week (28)', 'Light pressing at moderate reps; no max attempts (19)'] },
  WR: { rule: 'No bench max for a WR. Protect hands, fingers, wrists and hamstrings: speed and catching are the stats (28, 39)',
        lines: ['Upper body at moderate reps; no heavy grip work the day before a game or catching session', 'Hamstring and groin eccentrics, 2 times a week (28)', 'Single-leg power and landing mechanics (15, 20)', 'Pull at least as much as you press; shoulder and wrist care (10)'] },
  TE: { rule: 'Pressing is a support lift for a TE: use bench or push press at moderate reps, never a max (19). Blocking is on film, not on the bench',
        lines: ['Bench or push press at 6-10 reps with clean form; add reps or load only when the shoulder feels fine (5, 19)', 'Pull at least as much as you press; add rotator-cuff work (10)', 'Lean weight gain stays on schedule, not at the cost of speed (9)', 'Trap-bar deadlift and hip thrust for the base (5)'] },
  OL: { rule: 'OL is one of two positions with a gym metric: bench press at 225 lb for reps, tested only in the test weeks, as a sub-max rep test, never a one-rep max (19)',
        lines: ['Bench only 1-2 times a week in the build block; keep pull volume at least equal to press volume so the shoulders stay healthy (10)', 'Squat and trap-bar deadlift carry the base; hips and legs decide pass sets (5, 46)', 'No bench test inside 48 hours of a game; do not chase bench reps at the cost of hand speed or hip mobility', 'Low back and knees: stop a set when form breaks (19)'] },
  DL: { rule: 'DL is one of two positions with a gym metric: bench press at 225 lb for reps, tested only in the test weeks, as a sub-max rep test, never a one-rep max (19)',
        lines: ['Bench only 1-2 times a week in the build block; keep pull volume at least equal to press volume (10)', 'Hand speed and first step come before pressing numbers (34, 37)', 'Hamstring and groin eccentrics, 2 times a week (28)', 'No bench test inside 48 hours of a game'] },
  LB: { rule: 'No bench max for a LB. Gym work should feed speed, tackling and neck strength (36, 56)',
        lines: ['Neck and trap strength for head-up tackling (10, 56)', 'Hang clean, trap-bar deadlift and single-leg work (5, 6, 20)', 'Pressing at moderate reps; no max attempts (19)', 'Hamstring and groin eccentrics (28)'] },
  DB: { rule: 'No bench max for a DB. Speed, hips and hamstrings are the stats: gym work must not make you stiff or slow (28)',
        lines: ['Hamstring and groin eccentrics, 2 times a week (28)', 'Single-leg power and ankle resilience (18, 20)', 'Upper body at moderate reps; no heavy lifting the day before a game', 'Hip mobility daily so the backpedal and break stay smooth (8)'] },
  K: { rule: 'No bench or heavy-lift numbers for a K. Gym work is low volume and must not leave the kicking leg or hips tight (10)',
       lines: ['No heavy squat, deadlift or leg work inside 48 hours of a kicking session or game', 'Hip-flexor, groin and hamstring care; mobility daily (8, 28)', 'Core and single-leg stability for the plant leg', 'Keep kicking volume capped; the lift gives way to the kicking session'] },
  P: { rule: 'No bench or heavy-lift numbers for a P. Gym work is low volume and protects the kicking leg and hips',
       lines: ['No heavy leg work inside 48 hours of a punting session or game', 'Hip-flexor, groin and hamstring care; mobility daily (8, 28)', 'Single-leg stability and core for a consistent drop and plant', 'Keep punting volume capped; the lift gives way to the session'] },
  LS: { rule: 'No bench max for a LS. Protect the shoulders, low back and hamstrings used in the snap',
        lines: ['Hip hinge strength with clean form: RDL, trap-bar deadlift at moderate loads (5)', 'Shoulder and rotator-cuff work; pull at least as much as you press (10)', 'No heavy lifting inside 24 hours of a snapping session or game', 'Mobility daily for hamstrings and low back (8)'] },
};
function gym(pos, week, test) {
  const g = G[pos], o = [];
  o.push('Gym rule for ' + pos + ': ' + g.rule);
  o.push('Gym this week: ' + g.lines[week % g.lines.length]);
  if (test) o.push(TRACKED[pos] ? 'Strength test this week: ' + TRACKED[pos] + ', after the speed tests, with a spotter and stopping when form breaks' : 'Strength this test week: no max lifts; do not test bench or squat, and keep the speed and position tests fresh');
  return o;
}
module.exports = { gym };
