// "What to look for" generator: deterministic, per position x grade x week. No numbers invented:
// cues are qualitative coaching points drawn from the 150-tip framework (tip numbers in brackets).
const PHASE = {
  'In-season': [
    'Effort to the whistle, especially on plays away from them: scouts notice (33)',
    'Pre-snap communication: calls, checks, a voice teammates follow (49)',
    'Discipline: few penalties, no false starts or late hits (53)',
    'Monday film grade done: stance, first step, assignment, finish (43)',
    'The twice-a-week heavy, low-rep lift is still happening (25)',
    'Body language on the sideline and after mistakes (134, 144)',
    'Soreness versus injury: anything that changes how they move goes to the trainer (58)',
  ],
  'Base block': [
    'Mobility done daily: ankles, hips, upper back (8)',
    'Movement-screen asymmetries being worked on, not ignored (22)',
    'Lifting with clean form and tempo, no ego loads (19)',
    'Sleeping 8.5-9.5 hours and eating breakfast every day (136, 138)',
    'Body weight trending slowly and leanly, not crash changes (9)',
    'Hamstring, groin, neck and shoulder work on the schedule (10, 28)',
  ],
  'Build block': [
    'Strength rising while technique stays clean (hang clean, trap-bar deadlift, RDL) (5, 6)',
    'Sprint mechanics: shin angle, arm drive, no overstriding (3)',
    'Single-leg strength and quality of change of direction (7, 20)',
    'Track-season results, if they run, logged as verified data (4)',
    'Protein and water on practice days (137, 139, 140)',
    'Deload weeks honoured instead of skipped (21)',
  ],
  'Peak block': [
    'Arriving rested: speed and jump holding, not slipping (21)',
    'Front of the line every rep at camps (118)',
    'Introduces self to coaches with name, grad year and school, then a thank-you within 24 hours (119, 120)',
    'Technique holding up late in the day when tired',
    'Verified numbers recorded and added to the profile (75)',
    'Overtraining flags: sleep dropping, resting heart rate up, speed slipping',
  ],
};

// tech: technique cues; care: health cues; scout: what college staffs watch
const POS = {
  QB: { tech: ['Footwork before arm: balanced base on every drop (34)', 'Eyes on the key defender, not staring down the target (35)', 'Ball security in the pocket (44)', 'Throws on the move and off-platform', 'Pre-snap read of front, coverage and hot routes (49)'],
        care: ['Throwing volume tracked and arm-care done before and after (10)', 'Ankle and knee stability when scrambling'], scout: ['Accuracy at short, middle and deep levels under pressure', 'Leadership of the huddle and sideline (59)'] },
  RB: { tech: ['Cuts once, decisively, without dancing (34)', 'Pad level through contact (27)', 'Pass-protection base and hand placement (46)', 'Ball high-and-tight, switching arms near the sideline (44)', 'Routes and hands out of the backfield (39)'],
        care: ['Hamstring and groin prep before sprints (28)', 'Carries tracked so the legs stay fresh'], scout: ['Vision and patience at the line', 'Forward lean and leg drive at the finish'] },
  WR: { tech: ['Release footwork against press (34)', 'Sells the vertical route until the break (38)', 'Catches with the hands at the high point and tucks the ball (39, 44)', 'Blocking effort all the way to the whistle (57)'],
        care: ['Hamstring prevention: eccentrics and a real warm-up (28)', 'Landing mechanics after contested catches (15)'], scout: ['Separation at the break and contested catches', 'Speed in open space (78)'] },
  TE: { tech: ['Stance and first step with no false step (34)', 'Inline block: hands inside, leg drive (37)', 'Release and seam or option routes (38)', 'Special-teams effort (47)'],
        care: ['Neck and shoulder strength for contact (10)', 'Lean weight gain on schedule (9)'], scout: ['Two-way threat: blocking and receiving both on film', 'Frame: length and hands (11)'] },
  OL: { tech: ['Get-off with no false step (34)', 'Pass sets: kick slide or vertical, anchor without lunging (46)', 'Hands: punch inside the frame, reset (37)', 'Pad level and knee bend (27)', 'Finishes blocks to the whistle (57)'],
        care: ['Low back and knees: no ego lifting (19)', 'Weight gain steady and lean (9)'], scout: ['Length and frame (11)', 'Communicating line calls (49)'] },
  DL: { tech: ['Get-off and first step (34)', 'Hands first: strike, extend, shed (37)', 'One primary pass-rush move plus a counter (45)', 'Reads the linemen\'s hats and hips (35)', 'Pursuit to the whistle (33)'],
        care: ['Hamstring and groin eccentrics (28)', 'Shoulder and hand durability'], scout: ['Motor and finishing plays', 'Length and bend around the edge'] },
  LB: { tech: ['Reads keys (guards, backs) and triggers fast (35)', 'Rugby-style tackling with the head out of the play (36, 56)', 'Sheds blocks with the hands (37)', 'Zone drops and vision in coverage', 'Blitz timing'],
        care: ['Neck strength and head-up tackling (10, 56)', 'Knee and ankle stability in change of direction'], scout: ['Range from sideline to sideline', 'Special-teams production (47)'] },
  DB: { tech: ['No false steps in the backpedal and break (34)', 'Eyes on the receiver\'s hips and the QB (35)', 'High-points the ball and catches with the hands (39)', 'Tackles in space, rugby style (36)', 'Press: hands, feet and patience'],
        care: ['Hamstring and groin eccentrics (28)', 'Ankle resilience (18)'], scout: ['Recovery speed and closing burst', 'Short memory after getting beat (144)'] },
  K: { tech: ['Same approach steps and plant foot every kick', 'Contact point and follow-through', 'Operation time with holder and snapper', 'Routine under pressure: breath, cue word (23, 144)'],
       care: ['Groin and hip-flexor warm-up, kick volume capped', 'Low back after high-volume days'], scout: ['Consistency over one big kick', 'Backup skills: holding or tackling on kickoff (48)'] },
  P: { tech: ['Drop consistency and foot contact', 'Hang time and direction over raw distance', 'Operation time from snap to kick', 'Wind adjustments'],
       care: ['Hip-flexor and hamstring warm-up, volume capped', 'Plant-leg knee comfort'], scout: ['Directional control, especially inside the 20', 'A repeatable pressure routine (23)'] },
  LS: { tech: ['Spiral and accuracy at snap speed', 'Grip and hip drive', 'Blocks after the snap', 'Same snap on punts and field goals'],
        care: ['Hamstrings and low back (hip hinge)', 'Shoulder comfort after volume'], scout: ['Snap time and accuracy under pressure', 'Backup-position value (48)'] },
};

// FBS 2026-27 calendar (official NCAA PDF, updated 2026-11-05). Month>=8 => 2026, else 2027.
const CAL = [
  ['2026-08-01', '2026-08-31', 'Dead period: no in-person contact or visits'],
  ['2026-09-01', '2026-11-29', 'Evaluation period: coaches can watch games but not meet in person'],
  ['2026-11-30', '2026-12-31', 'Dead period: no in-person contact or visits'],
  ['2027-01-01', '2027-01-13', 'Quiet period: contact only on the college campus'],
  ['2027-01-14', '2027-01-31', 'Contact period: coaches can visit schools'],
  ['2027-02-01', '2027-02-28', 'Dead period: no in-person contact or visits'],
  ['2027-03-01', '2027-03-28', 'Quiet period: contact only on the college campus'],
  ['2027-03-29', '2027-05-23', 'Contact period: coaches can visit schools'],
  ['2027-05-24', '2027-06-02', 'Dead period: no in-person contact or visits'],
  ['2027-06-03', '2027-06-27', 'Quiet period: contact only on the college campus (camps and visits)'],
  ['2027-06-28', '2027-08-31', 'Dead period: no in-person contact or visits'],
];
function calAt(d) { const s = d.toISOString().slice(0, 10); const c = CAL.find((x) => s >= x[0] && s <= x[1]); return c ? c[2] : null; }
function calendarNote(weekOf) {
  const [m, d] = weekOf.split('-').map(Number); const y = m >= 8 ? 2026 : 2027;
  const mon = new Date(Date.UTC(y, m - 1, d)), sun = new Date(mon.getTime() + 6 * 864e5);
  const a = calAt(mon), b = calAt(sun);
  if (!a || !b) return null;
  return 'FBS calendar (2026-27): ' + (a === b ? a : a + ', then ' + b.charAt(0).toLowerCase() + b.slice(1));
}
const GRADE_FOCUS = {
  9: 'Grade 9 focus: fundamentals, grades and healthy habits come first; results matter less than steady development and no injuries (26, 147)',
  10: 'Grade 10 focus: baseline numbers on file, the Eligibility Center account upgraded, first outreach only when ready (90)',
  11: 'Grade 11 focus: this is the main recruiting year: film, verified numbers, camps and replies to coaches all count',
  12: 'Grade 12 focus: decisions and paperwork: offers in writing, transcripts, and no senior slide (101)',
};

function phaseKey(p) { return p.startsWith('In-season') ? 'In-season' : p.startsWith('Base') ? 'Base block' : p.startsWith('Build') ? 'Build block' : 'Peak block'; }
const START = { 'In-season': 1, 'Base block': 17, 'Build block': 27, 'Peak block': 45 };

function lookFor(pos, grade, week, weekOf, phase, test, deload, action) {
  const pk = phaseKey(phase), k = week - START[pk], P = POS[pos], out = [];
  out.push(PHASE[pk][k % PHASE[pk].length]);
  out.push(P.tech[(k + grade) % P.tech.length]);
  const side = (pk === 'Base block' || pk === 'Build block') ? P.care : P.scout;
  out.push(side[(k + grade) % side.length]);
  if (week === 1) out.unshift(GRADE_FOCUS[grade]);
  if (test) out.push('TEST WEEK: same surface, shoes and time of day, laser timing, all numbers recorded. Compare with floor and target before changing anything; two results in a row below the floor means check sleep, soreness and weight first, then the decision trees (06 T4)');
  if (deload) out.push('Deload week: volume down, not stopped. Energy and speed should be coming back by the end of the week');
  if (!test && [19, 35, 46].includes(week)) out.push('Test week is next: steady sleep and water, no new heavy loads');
  if ([21, 37, 48].includes(week)) out.push('Test results from last week reviewed and the next block adjusted');
  if (action) out.push('Milestone check: ' + action.split(' | ').join('; ') + ': confirm done and note the date');
  if (grade >= 10) { const c = calendarNote(weekOf); if (c) out.push(c); }
  return out;
}
module.exports = { lookFor, POS_CUES: POS };
