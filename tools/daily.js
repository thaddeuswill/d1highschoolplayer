// Day-by-day schedule with exact dates (2026-27 reference calendar; week 1 = Mon Aug 3 2026). Same for every position.
// Day assignments (game on Friday, lift days, test on Wednesday) are PLAN RULES (assumption D): shift them to your team's real schedule.
// Calendar events come from the official NCAA 2026-27 FBS and FCS calendars (09, trackers/calendar.csv); items marked
// "unconfirmed" are the open items in 00-verify-first.md.
const { sends } = require('./recruit.js');
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const base = Date.UTC(2026, 7, 3);
const day = (w, o) => new Date(base + ((w - 1) * 7 + o) * 864e5);
const lab = (d) => DOW[(d.getUTCDay() + 6) % 7] + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCDate();
const iso = (d) => d.toISOString().slice(0, 10);
const EV = [ // [date, minGrade, text]
  ['2026-08-31', 10, 'Last day of the August dead period: coaches cannot meet you in person or take visits (FBS and FCS)'],
  ['2026-09-01', 10, 'Evaluation period begins (FBS and FCS): coaches may watch games and practices but not meet you off campus'],
  ['2026-10-01', 12, 'FAFSA usually opens around this date (unconfirmed, check studentaid.gov): complete it with a parent as soon as it opens'],
  ['2026-11-29', 10, 'Last day of the fall evaluation period (FBS and FCS)'],
  ['2026-11-30', 10, 'Dead period begins (FBS to Dec 31; FCS to Dec 3): no in-person contact or visits'],
  ['2026-12-02', 12, 'Early signing window opens Dec 2-4 (unconfirmed): decide with family and coach, signing is paperwork not contact (06 T3)'],
  ['2026-12-04', 10, 'FCS contact period begins Dec 4-18: FCS coaches may meet you in person (FBS stays dead until Jan 1)'],
  ['2026-12-18', 10, 'FCS contact period ends (the NCAA PDF prints Dec 18 twice; treat Dec 19-20 as quiet and Dec 21 on as dead)'],
  ['2027-01-01', 10, 'Quiet period (both): coaches may meet you only on their campus'],
  ['2027-01-14', 10, 'CONTACT PERIOD begins Jan 14-31 (FBS and FCS): coaches may visit your school and meet you in person'],
  ['2027-01-31', 10, 'Contact period ends today'],
  ['2027-02-01', 10, 'Dead period begins (both): no in-person contact or visits'],
  ['2027-02-03', 12, 'Regular signing period opens (unconfirmed date)'],
  ['2027-03-01', 10, 'Quiet period begins (both): coach contact only on campus'],
  ['2027-03-29', 10, 'CONTACT PERIOD begins Mar 29-May 23 (both): best spring window for coaches to see you'],
  ['2027-04-01', 12, 'Request your final athletics certification (amateurism) today (09, 98)'],
  ['2027-05-23', 10, 'Contact period ends today'],
  ['2027-05-24', 10, 'Dead period begins May 24-Jun 2 (both): do not expect coach contact'],
  ['2027-06-03', 10, 'Quiet period begins (both): on-campus visits and camps are possible; no off-campus contact. FBS quiet runs to Jun 27, FCS to Jul 31'],
  ['2027-06-15', 10, 'Calls and texts may begin for players who finished sophomore year (unconfirmed, verify in 00 and 09): decide with a parent who answers'],
  ['2027-06-27', 10, 'Last day of the FBS quiet period (camps and campus visits)'],
  ['2027-06-28', 10, 'FBS dead period begins Jun 28-Aug 31: no in-person FBS contact; FCS stays quiet to Jul 31'],
  ['2027-07-31', 10, 'Last day of the FCS quiet period (camps and campus visits)'],
  ['2027-08-01', 10, 'FCS dead period begins Aug 1-22 (FBS dead until Aug 31)'],
];
function daily(grade, week, phase, test, deload) {
  const inS = week <= 16, base_ = week >= 17 && week <= 26, build = week >= 27 && week <= 44, peak = week >= 45;
  const gameWk = week >= 5 && week <= 14, n = sends(grade, week), d = (o) => lab(day(week, o)), o = [];
  const em = n ? `15-minute recruiting block: ${n} first emails` : '15-minute block: follow-ups and replies only (no first emails)';
  const lite = deload ? ' (deload: cut sets and reps by about a third)' : '';
  o.push('Every day: 90-minute study block, phone out of the bedroom, 8.5-9.5 hours of sleep, breakfast with 30-40 g protein, water through the day');
  if (inS) {
    o.push(`${d(0)}: morning weigh-in; film-grade the last game${gameWk ? '' : ' or scrimmage'}; heavy low-rep lift (2-4 reps)`);
    o.push(`${d(1)}: practice; tutor session after school; mobility 15 minutes`);
    o.push(`${d(2)}: ${em}; second lift, lighter`);
    o.push(`${d(3)}: walk-through practice; tutor session if any class is red; 10-minute follow-ups from the tracker`);
    o.push(`${d(4)}: ${gameWk ? 'GAME NIGHT (assumed Friday): eat a carb-rich meal early in the day, arrive early, lights out on time' : week > 14 ? 'playoff or practice day: no lifting, mobility, early bedtime' : 'practice or scrimmage: no lifting, mobility, early bedtime'}`);
    o.push(`${d(5)}: ${gameWk ? 'upload the game to Hudl and tag your plays by tonight (within 24 hours); recovery meal and walk' : 'record one skills clip; recovery work'}`);
  } else if (base_) {
    o.push(`${d(0)}: morning weigh-in; lift A${lite}; mobility 15 minutes`);
    o.push(`${d(1)}: acceleration session (10-20 m starts); tutor session; tempo runs`);
    o.push(`${d(2)}: ${test ? 'TEST DAY (assumed Wednesday): same surface, shoes and time of day, laser timing: 40, vertical, 5-10-5, weight, height; record every number' : em + '; lift B' + lite}`);
    o.push(`${d(3)}: acceleration session; tutor session if any class is red; 10-minute follow-ups from the tracker`);
    o.push(`${d(4)}: lift C${lite}; film clips for the week`);
    o.push(`${d(5)}: tempo runs and position technique; upload or cut one clip`);
  } else if (build) {
    o.push(`${d(0)}: morning weigh-in; lift A, heavy 4-6 reps${lite}`);
    o.push(`${d(1)}: sprints to 30 m; tutor session; mobility`);
    o.push(`${d(2)}: ${test ? 'TEST DAY (assumed Wednesday): same surface, shoes and time of day, laser timing, full battery; record every number' : em + '; lift B' + lite}`);
    o.push(`${d(3)}: position intervals and change-of-direction work; tutor session if any class is red; 10-minute follow-ups`);
    o.push(`${d(4)}: lift C${lite}`);
    o.push(`${d(5)}: position skills (route running, kicking, throwing, tackling form); collect film clips; track meet if in season`);
  } else {
    o.push(`${d(0)}: morning weigh-in; power lift with jumps${lite}`);
    o.push(`${d(1)}: flying 20s; tutor session or summer-course homework`);
    o.push(`${d(2)}: ${test ? 'TEST DAY (assumed Wednesday): pre-camp numbers, same surface, shoes and time of day, laser timing; post verified results' : em + '; lift' + lite}`);
    o.push(`${d(3)}: 5-10-5 and camp-simulation drills; 10-minute follow-ups from the tracker`);
    o.push(`${d(4)}: ${week === 45 ? 'deload: short lift or mobility only' : 'short lift' + lite}; pack the camp bag (cleats for turf and grass, clean gear, water, snacks)`);
    o.push(`${d(5)}: ${week >= 46 && week <= 49 ? 'CAMP DAY WINDOW: attend only camps that passed the worth-it check (11); arrive early, front of the line, thank-you email with film within 24 hours' : 'camp simulation or position skills; film clips'}`);
  }
  if (grade <= 11) {
    if (week === 32) o.push(`${d(0)}: SKILL CAMPS: register for the skill or mechanics camps that passed the check, and record a before video of the mechanic (same angle you will use after)`);
    if ([33, 37, 41].includes(week)) o.push(`${d(5)}: SKILL CAMP DAY (if registered this weekend): film permitting, record the drills; Sunday write 3 takeaways and schedule them as 15-minute drills`);
  }
  if (grade >= 10 && grade <= 11) {
    if (week === 30) o.push(`${d(2)}: CAMPS: send the camp-info emails to every shortlisted position coach today (dates, fee, staff list, reps per player)`);
    if (week === 38) o.push(`${d(0)}: CAMPS: register for every camp that passed the worth-it check, and record it in trackers/camps.csv`);
    if (week >= 46 && week <= 49) { o.push(`${d(5)}: CAMP DAY (if registered for this weekend): wake 3 hours before check-in, eat breakfast, arrive 30 minutes early with ID, NCAA ID and one-pager`); o.push(`${d(6)}: CAMPS: thank-you email with film to every coach you met, sent within 24 hours of the camp; log feedback in trackers/camps.csv`); }
    if (week === 50) o.push(`${d(0)}: CAMPS: review each camp: coaching quality, replies, cost; decide whether any more camps are worth the money`);
  }
  o.push(`${d(6)}: grade check (10 minutes), controllables list, plan the week, weekly tracker update, full rest day when it is the planned one`);
  const a = iso(day(week, 0)), b = iso(day(week, 6));
  EV.filter((e) => e[0] >= a && e[0] <= b && grade >= e[1]).forEach((e) => {
    const dt = new Date(e[0] + 'T00:00:00Z'); o.push(`DATED: ${lab(dt)}: ${e[2]}`);
  });
  return o;
}
module.exports = { daily };
