// Recruiting contacts and film, per position x grade x week. Sources: 05-recruiting-outreach.md (list sizes, tiers, who to contact,
// priors, follow-up cadence, email rules, camps), 04-film-measurables.md (asset checklist, cadence), 09-requirements.md (calendar).
// Weekly send counts are PLAN RULES (assumption D), sized so a 40-60 school list gets a first email within about 2 months and
// then follow-ups every 4-6 weeks. They are not NCAA requirements. Nothing here guarantees replies or offers.
const TIER = ['foundation', 'target', 'reach'];
const FILM_ROT = [
  'Check every public link on a phone, no login needed (68, 84)',
  'Have the head coach review the latest cut (81)',
  'Back up raw footage to a drive and the cloud (80)',
  'Keep the 1-minute teaser current and pinned on X; best plays first (74, 62)',
  'Title card current: name, grad year, position, height/weight, GPA, school, cell and coach contact (69)',
  'Mark yourself before the snap; cut plays won on busted coverage or ending in a flag (63, 72)',
  'Social media audit: posts, reposts and likes; delete anything a coach would not want to see (111)',
  'Show speed in space and the finish at the point of attack in the best clips (78, 79)',
];
const POSFILM = {
  QB: ['pocket movement and 3-level throws', 'off-script plays and ball placement', 'operational decisions: checks, audibles, protection calls'],
  RB: ['vision and burst', 'pass protection and receiving', 'ball security and finish'],
  WR: ['release against press and route breaks', 'contested catches', 'blocking effort'],
  TE: ['inline blocks', 'release and seam routes', 'yards after catch and special teams'],
  OL: ['pass sets and anchor', 'run drive and pulls or climbs', 'finish and communication'],
  DL: ['get-off and hand use', 'counter move and run defense', 'pursuit and finishing'],
  LB: ['fills and tackling in space', 'coverage drops', 'blitz timing'],
  DB: ['press and off coverage', 'ball skills and recovery speed', 'tackling and run support'],
  K: ['full-speed in-game kicks and kickoffs', 'camp-style charts with distance and hang', 'under-pressure kicks'],
  P: ['full-speed in-game punts', 'camp-style charts with hang time and direction', 'inside-the-20 punts'],
  LS: ['snaps with time and accuracy on punts', 'snaps on field goals', 'coverage and blocking after the snap'],
};
function sends(grade, w) {
  const inS = w <= 16;
  if (grade === 9) return 0;
  if (grade === 10) return w >= 19 && w <= 44 ? 3 : 0;
  if (grade === 11) return inS ? 3 : (w <= 44 ? 5 : 0);
  return w <= 16 ? 3 : (w >= 19 && w <= 35 ? 2 : 0);
}
function recruit(pos, grade, week) {
  const o = [], n = sends(grade, week), inS = week <= 16;
  // ---- contacts
  if (grade === 9) {
    o.push(inS ? 'Contacts: no coach outreach yet. Get film and a verified measurables baseline first; the coach list comes from your school\'s own staff' : 'Contacts: no outreach emails yet. Add 2 schools to the list this week (aim for 40-60 by the end of grade 10) with conference, depth chart at your position, academic fit and region (106, 130)');
    o.push('Contacts: if a coach writes or hands you a questionnaire, answer in 24 hours and tell your head coach (127). Rules on what coaches may send this early are in 09');
  } else {
    o.push(n ? `Contacts: send ${n} personal first emails this week (about 15 minutes on Wednesday): ${TIER[(week + grade) % 3]} tier first, to the position coach and the area recruiter (106, 107)` : (grade === 12 && week > 35 ? 'Contacts: no new outreach. Stay in touch with the signed program\'s staff and follow their summer instructions' : (inS ? 'Contacts: updates only this week, to coaches already talking to you' : 'Contacts: no new first emails this week; follow-ups and replies only')));
    if (n) o.push('Email rules: subject "[Name] | [Grad Year] [Position] | [School, State] | [Film link]", under 120 words, link only (no attachments), one coach per email, no BCC, NCAA ID included (108, 109, A11)');
    o.push('Follow-ups: in trackers/contacts.csv, send one follow-up with a new fact (new numbers, film, grades or camp) to anyone emailed 4-6 weeks ago, then stop after two (125, 126)');
    o.push('Replies: answer every coach message within 3 hours, be honest about interest, never trash a program (127, 128, 129)');
  }
  if (grade >= 10 && week % 6 === 4) o.push('Funnel check: after about 30 sends compare your reply rate with the tier priors in 05 (reach 10-20%, target 25-40%, foundation 40-60% on the first email); under half the prior means fix the subject line, film start or tier mix before sending more; run python3 tools/funnel.py');
  if (grade >= 10 && !inS && (week >= 17 && week <= 22)) o.push('Staff availability: December is signing and transition time; underclassmen send the full-season update, replies may be slow (05 section 3)');
  if (grade >= 10 && week >= 27 && week <= 32) o.push('Staff availability: coaches are on the road in the spring evaluation window; keep emails short and targeted and invite them to a game or practice');
  if (grade >= 10 && week >= 46 && week <= 49) o.push('Camp weeks: introduce yourself, front of the line every rep, thank-you email with film within 24 hours (118-120). Plan 3-5 camps a summer, on-campus camps at target and foundation schools first (114-120)');
  if (grade >= 10 && week === 46) o.push('Calls and texts: staff may begin them from June 15 after sophomore year (unconfirmed, check 00 and 09); answer unknown numbers, keep a log, and let a parent know before any call');
  if (grade >= 11 && week >= 21 && week <= 44 && week % 4 === 1) o.push('Visits: plan one unofficial visit or junior day this month (own expense), meet the position coach, parents stay quiet in the room, and ask about the depth chart and how freshmen earn snaps (123, 124)');
  if (grade === 12 && week >= 1 && week <= 16 && week % 4 === 0) o.push('Offers: ask where you rank at your position and the deadline; get any offer in writing and confirm it with the school\'s compliance office (131-133). Decision trees: 06 T3, T6, T12');
  if (grade === 12 && week === 18) o.push('Early signing window is this week (Dec 2-4 2026, unconfirmed): signing is paperwork, not contact, and a decision should be made with family and the coach (06 T3)');
  // ---- film
  const pf = POSFILM[pos];
  if (grade === 9) o.push('Film: use the best JV or freshman tape and label it JV; add one skills or training clip; update when you first play varsity (04 troubleshooting)');
  if (inS && week >= 4) o.push('Film: after each game upload to Hudl within 24 hours, tag your plays, and mark yourself on the best ones (76, 63)');
  if (week === 4) o.push('Film: confirm someone films every game from a high, steady angle: press box or tripod (73)');
  o.push(`Film clips to collect this week: ${pf[(week + grade) % pf.length]} (${pos} must-show list in 04)`);
  o.push('Film: ' + FILM_ROT[(week * 3 + grade) % FILM_ROT.length]);
  if (week === 9) o.push('Film: cut the mid-season cutup now (after game 3-4) so it goes out next week (71)');
  if (week === 15) o.push('Film: start the season highlight: 3-4 minutes, 25-35 clips, best 5-8 in the first 30 seconds, start on play 1, no music intro or slow motion (61, 62, 64)');
  if (week === 16) o.push('Film: finish the season highlight and have two full games ready from the toughest opponents; post a YouTube copy titled [Name] | [Grad Year] [Position] | [School, State] | [Season] Highlights (67, 82)');
  if ([21, 37, 48].includes(week)) o.push('Film and bio: after the test week, update the bio and Hudl profile with the laser numbers and send the update to the active list (04 cadence, 75)');
  if (week >= 17 && week <= 44 && week % 5 === 1) o.push('Film: record one 30-second skills or training clip for the teaser pool; varsity tape stays first, camp and 7-on-7 reps are secondary (65, 85)');
  if (week >= 46 && week <= 49) o.push('Film: ask each camp whether it films and shares reps; keep your own phone clip of drills if allowed, and send the link in the thank-you');
  return o;
}
module.exports = { recruit, sends };
