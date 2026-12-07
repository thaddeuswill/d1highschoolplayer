// Camps woven into the weekly timing. Dates are the 2026-27 reference calendar (week 1 = Mon Aug 3 2026).
// Camp dates, fees and staff lists are set by each school: this file never invents them, it tells you WHEN to ask, check, register,
// prepare, attend and follow up. Camp counts (3-5 a summer) come from 05; the worth-it check is calculator/camps.js (weights are plan rules).
const POSCAMP = {
  QB: 'QB-specific or position-group camps (throwing sessions with the QB coach) and single-school prospect days',
  RB: 'single-school prospect days; skill camps with college staffs listed in writing',
  WR: 'single-school prospect days; skill camps with college staffs listed in writing (7-on-7 is secondary)',
  TE: 'single-school prospect days; camps that include blocking and receiving reps',
  OL: 'OL/DL position camps with college line coaches; single-school prospect days',
  DL: 'OL/DL position camps with college line coaches; single-school prospect days',
  LB: 'single-school prospect days; camps with 1-on-1 and tackling reps run by college staff',
  DB: 'single-school prospect days; camps with 1-on-1 coverage reps run by college staff',
  K: 'specialist-specific camps and rankings (verify the current ones with each program); on-campus special-teams days',
  P: 'specialist-specific camps and rankings (verify the current ones with each program); on-campus special-teams days',
  LS: 'specialist-specific camps (verify the current ones with each program); on-campus special-teams days',
};
function campLines(pos, grade, week) {
  const o = [], pc = POSCAMP[pos];
  if (grade === 9) {
    if (week === 38) o.push('Camps: grade 9 is for learning only. Coaches rarely evaluate freshmen at camps, so go to a camp only if it is cheap, local and your coach recommends it; spend first on film, a trainer and grades (11)');
    return o;
  }
  if (grade === 12) {
    if (week === 19) o.push('Camps: senior-year camps are rare. If you have no offers yet, ask target and foundation staffs whether they host winter or spring prospect days, and check each school\'s rule on senior prospects (11)');
    if (week === 28) o.push('Camps: run the worth-it check (combined page) on any prospect day you were invited to; if you already hold an offer, visit instead of paying for a camp');
    return o;
  }
  // grade 10 and 11: summer before junior year and before senior year
  if (week === 2) o.push('Camps: review last summer\'s camp log (trackers/camps.csv): which staffs replied after camp; those go to the top of the contact list');
  if (week === 26) o.push(`Camps: start the camp shortlist now (week of Jan 25): rank the target and foundation schools that have replied; the types that fit a ${pos} are ${pc}`);
  if (week === 30) o.push('Camps: week of Feb 22: email each shortlisted position coach: ask for 2027 camp dates, fee, the position-group coaches on the field and the reps per player, in writing');
  if (week >= 34 && week <= 37) o.push('Camps: run the worth-it check (combined page) on each shortlisted camp; keep only GO scores, ask the coach first on MAYBE, drop SKIP. Set one total budget for the summer (3-5 camps at most, 05)');
  if (week === 38) o.push('Camps: week of Apr 19: register for every camp that passed the check, pay deposits only after the staff list is confirmed in writing, and log it in trackers/camps.csv; ask each camp whether spots are limited');
  if (week >= 39 && week <= 44) o.push(`Camps: confirm travel, lodging and a parent for each registered camp; confirm with the coach by email that you are coming; make sure verified numbers and film are current and the one-page sheet is ready (${week === 44 ? 'week of May 31: final readiness check' : 'ongoing'}).`);
  if (week === 45) o.push('Camps: week of Jun 7 is the deload before the camp run: short lifts, mobility, sleep; pack the camp bag (cleats for turf and grass, clean gear, ID, NCAA ID printed)');
  if (week >= 46 && week <= 49) {
    o.push(`Camps: camp window (Jun 14-Jul 11). At most one camp a weekend, never the day of a test, and 3-5 in total. Types for a ${pos}: ${pc}`);
    o.push('Camp day: arrive early, introduce yourself with name, grad year and school, front of the line every rep, ask the position coach one question, thank-you email with film within 24 hours (118-120), log feedback and reps in trackers/camps.csv within 48 hours');
    if (week >= 48) o.push('Camps: FBS quiet period ended Jun 27, FCS quiet runs to Jul 31, so later camps are likely FCS, D2 or D3; confirm each date with the school');
  }
  if (week === 50) o.push('Camps: week of Jul 12: review every camp: which gave real coaching and replies; if none did, stop paying for camps and put the money into film, verified testing and visits (11)');
  if (week >= 51) o.push('Camps: 2-3 weeks after each camp send a follow-up with a new fact (camp result, new numbers, grades) to the staff that coached you (125)');
  return o;
}
module.exports = { campLines };
