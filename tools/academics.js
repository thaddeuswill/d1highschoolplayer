// "Grades & tutor" generator: per grade x week, the same for every position (academics do not depend on position).
// Rules come from 03-academics-eligibility.md. The school calendar below is an ASSUMPTION (week 1 = first week of August):
// adjust to your school's real quarter and exam dates. Tutor tiers are plan rules (assumption D), not NCAA rules.
const ROT = [
  'Study block: 90 minutes a day at a fixed time, phone away (102)',
  'Front row, assignments in on time, ask the teacher one question a week (95, 96)',
  'Check the online gradebook for missing work and fix it this week (96)',
  'Sleep and breakfast protect grades too: no all-nighters (136, 138)',
  'Do homework before film study or lifting on heavy days; school comes first',
];
const TIER = 'Tutor rule: any core class under 3.0 gets 2 sessions a week plus teacher office hours; 3.0 to 3.29 gets 1 session a week; 3.3 or above needs none except in the 2 weeks before an exam. Core GPA under 2.3 is below the D1 minimum: counselor meeting this week and the decision tree (06 T8)';
const REPORT = new Set([10, 20, 31, 43]);   // quarter / semester / year grades land (assumed)
const MIDREP = new Set([6, 15, 25, 36]);    // progress reports (assumed)
const FINALS = new Set([18, 19, 40, 41, 42]);
const SUMMER = (w) => w >= 45;

function acad(grade, week) {
  const o = [];
  o.push('Weekly grade check (10 minutes, Sunday): log each core class grade and any missing assignment in trackers/academics.csv; mark each class under 3.3 yellow and under 3.0 red');
  o.push('Tutor: one session this week for each class that is under 3.3 (tier rule: week 1 and `03`). Book the whole season in advance, same day and time each week');
  if (!SUMMER(week)) o.push(ROT[(week + grade) % ROT.length]);
  if (week === 1) {
    o.push('Schedule check: every core course on the school\'s NCAA-approved list (87, 91); no credit-recovery or online course until the counselor confirms it is approved');
    o.push('Choose the tutor now for the hardest core class (usually math or science); do not wait for a bad grade');
    o.push(TIER);
  }
  if (week === 4) o.push('Confirm the tutor schedule is running and the teacher knows the player is on a tutor plan');
  if (MIDREP.has(week)) o.push('Progress report week: compare with last report; any class that dropped a letter gets a tutor session added and a teacher email');
  if (REPORT.has(week)) o.push('Grades are in: update running core GPA in trackers/academics.csv; against the 2.3 D1 minimum, the 3.0 floor and the 3.3 target (86, 97, 103); re-sort tutor tiers from the new numbers');
  if (FINALS.has(week)) o.push('Exam prep: tutor sessions up to 2 a week in the classes with an exam; no new film or lift max attempts the night before an exam');
  if (week === 21) o.push('Semester grades done: send the updated GPA to coaches in the next outreach email and the one-pager (99)');
  if (week === 44 && grade < 12) o.push('Ask the counselor to upload the official transcript to the Eligibility Center account (94)');
  if (SUMMER(week) && week <= 52 && grade < 12 && [46, 49].includes(week)) o.push('Summer academics: preview next year\'s hardest core class with the tutor, or take only a counselor-approved summer course (91)');
  if (SUMMER(week) && week === 50 && grade < 12) o.push('Confirm next year\'s schedule still has every core course on the NCAA list');
  if (grade === 9) {
    if (week === 1) o.push('Register the free NCAA Profile Page if not done (90)');
    if (week === 43) o.push('Count core credits earned this year against the four-year map (88)');
  }
  if (grade === 10) {
    if (week === 1) o.push('If D1 or D2 programs are recruiting: upgrade to the Academic and Athletics Certification account (90)');
    if (week === 43) o.push('Core credits count: you should be on pace for 10 of 16 before the start of the 7th semester');
  }
  if (grade === 11) {
    if (week === 1) o.push('Four-year core plan check: how many of the 16 cores are done; what is left for senior year');
    if (week === 37) o.push('Test decision (92, 93): only if a target school needs SAT/ACT, book one in spring and one retake in summer or fall; otherwise skip');
    if (week === 41) o.push('Count cores: 10 of 16 must be done before the 7th semester (fall of senior year), 7 of them in English, math or science (88). Behind: counselor and summer-course plan this week');
  }
  if (grade === 12) {
    if (week === 1) o.push('Confirm the 10-of-16 rule was met (7 in English, math, science) (88); if not, counselor this week and a retake or approved course plan (104)');
    if (week >= 1 && week <= 16 && week % 5 === 2) o.push('Send transcripts the day a coach or school asks; keep PDFs on the phone (99); FAFSA as soon as it opens (104)');
    if (week === 22) o.push('Senior-slide guard: every class graded in the second semester counts; offers can be pulled for slipping grades (101)');
    if (week === 43) o.push('Final grades in: request the final transcript with graduation date for the NCAA after graduation (98)');
  }
  return o;
}
module.exports = { acad };
