// Weekly skill-training sessions per position, tied to the skill rows in 12-what-makes-a-good-player.md.
// Drills are standard position drills described in words (no numbers invented); session length and frequency are plan rules (assumption D).
// Each week trains two skills; the two lowest-rated rows (trackers/skills.csv) go first after each rating (weeks 21, 37, 48).
const DRILLS = {
  QB: [
    ['Throwing base and delivery', 'one-knee and kneeling throws to isolate hips and torso, then step-and-throw to a target 10-15 yards away; film from behind and from the side'],
    ['Drop and footwork', 'cone drop series for each drop depth: feet land on the line, reset, throw on the last step; film the feet'],
    ['Accuracy at three levels', 'target work at short, intermediate and deep depths in 10-throw sets; log completions in the stat tracker'],
    ['Off-platform and on-the-move throws', 'roll left and right and throw across the body; throws with a bag closing in'],
    ['Pocket presence', 'pocket-slide drill with reaching bags: step up, slide, eyes downfield'],
    ['Pre-snap reading', 'film drill: from a freeze frame name the front, coverage and hot route before the reveal, five plays a week'],
    ['Ball security and risk', 'hold the ball high and tight in the pocket while a partner swipes; decision drill: throw away or check down']],
  RB: [
    ['Vision and patience', 'cone read drill: press the hole, cut off the first blocker; film the eyes and the cut'],
    ['Ball security', 'gauntlet drill: carry through partners swiping at the ball, high and tight, switch arms away from defenders'],
    ['Pass protection', 'blitz pickup against a partner or bag: base, hands, head up, keep the feet moving'],
    ['Receiving', 'catching series: hands-away catches from a ball machine or partner, route tree, tuck and turn upfield'],
    ['Burst and cuts', 'stop-start and L-drill cuts: plant outside foot and explode'],
    ['Power and balance', 'low-pad drive on a sled and through bags: pad level, leg drive, finish forward'],
    ['Assignment knowledge', 'film drill: name the run scheme and the protection rule before each play']],
  WR: [
    ['Release against press', 'release series against a partner or bag: swim, rip and hesitation, then accelerate'],
    ['Route running', 'route tree on cones: sell the vertical, sink the hips, plant and explode out of breaks; film from the side'],
    ['Catching', 'hand-eye work: high-point catches, over-the-shoulder, one-hand tracking, tuck the ball fast'],
    ['After the catch', 'catch-and-turn cone series: turn upfield immediately, change direction in space'],
    ['Blocking', 'stalk-block footwork on a bag then a partner: hands inside, feet moving, finish'],
    ['Reading coverage', 'film drill: how the route changes against man, zone and the blitz'],
    ['Explosiveness and body control', 'jump and landing series and adjustment drills for contested balls']],
  TE: [
    ['In-line blocking', 'sled steps: first step, base, hands inside, drive for five steps; no false step'],
    ['Release and routes', 'release against a bag then a partner, then seam, option and drag routes'],
    ['Catching', 'hands-away catches and catching in traffic, turn upfield'],
    ['Pass protection', 'chip and help drill: stop the edge rusher\'s path, then release'],
    ['Alignment and motion', 'film drill: name each formation and motion and who you block'],
    ['Core special teams', 'coverage lane and block drills at full effort for short bursts'],
    ['Frame and strength', 'trap-bar and push-press work per the lifting plan; no bench maxes (02 guardrails)']],
  OL: [
    ['Get-off', 'get-off wall drill on the snap count: no false step, low and level'],
    ['Pass sets', 'kick-slide ladder and mirror drill with a partner: balance, anchor without lunging'],
    ['Hands and punch', 'punch on a bag with hands inside the frame, reset after contact, hands never outside the frame'],
    ['Run blocking', 'drive-step sled work: pad level, short steps, finish; pull-and-climb cone course'],
    ['Blocking footwork', 'short balanced steps through contact on a sled, feet always moving'],
    ['Line calls and communication', 'film drill: identify the front and call the protection before the snap'],
    ['Finish and nastiness', 'finish-through-the-whistle block drill: block to the whistle and keep driving']],
  DL: [
    ['Get-off and first step', 'get-off wall drill reacting to the ball, not the count'],
    ['Hand use', 'strike, extend and shed on a bag then a partner: hands before feet'],
    ['Pass rush plan', 'primary move plus a counter against a partner: rip, swim, bull, then the counter'],
    ['Run defense', 'gap-control reaction drill: read the hats and hips, hold the gap, shed and pursue'],
    ['Tackling', 'tackling progression on bags: form, wrap, drive the feet, finish; low speed, head out of the play'],
    ['Reading keys and gaps', 'film drill: recognise pulls, screens and the offense\'s tendencies'],
    ['Motor', 'pursuit drill: sprint to the ball from every angle for short bursts']],
  LB: [
    ['Tackling', 'rugby-style tackling progression on bags: hips, wrap, drive; head out of the play, low speed first'],
    ['Key reading', 'key-read drill: read the guard and backfield, trigger on the read, fit the gap'],
    ['Shedding blocks', 'hands and feet shed drill against a partner: keep the outside shoulder free'],
    ['Coverage', 'backpedal and zone-drop to landmarks, then break on the ball; man coverage on a back'],
    ['Blitzing', 'blitz path and timing drill: leverage the blocker, finish at the passer'],
    ['Defensive calls', 'film drill: set the front, call the check and say the adjustment'],
    ['Speed and range', 'sideline-to-sideline pursuit and change-of-direction work']],
  DB: [
    ['Backpedal and transitions', 'W-drill and T-drill: no false steps, break on the ball from any depth'],
    ['Press and man coverage', 'press jam against a partner: hands, feet and patience, stay in phase'],
    ['Zone and eyes', 'film drill: read the QB and the receiver\'s hips; pattern-match drill'],
    ['Ball skills', 'high-point catches and tracking drills: catch with the hands, then turn upfield'],
    ['Tackling in space', 'rugby-style open-field tackling progression at controlled speed, head out of the play'],
    ['Run support', 'alley and force drill: fit the gap, take on a block with the hands'],
    ['Hips and agility', 'mirror drill and cone transitions: loose hips, quick changes of direction']],
  K: [
    ['Approach and plant', 'mark the approach steps with tape, same angle and plant foot every kick; film the feet'],
    ['Contact and follow-through', 'contact drill into a net: same contact point, full leg swing through'],
    ['Distance and accuracy', 'a 10-kick routine from the same spots: log makes and misses in the stat tracker'],
    ['Kickoffs', 'kickoff set: hang time and direction, log touchbacks'],
    ['Operation time', 'stopwatch with the holder and snapper: snap to kick on time'],
    ['Pressure routine', 'practice your breath, cue word and routine with a consequence, then reset']],
  P: [
    ['Drop', 'drop-only drill without a kick: same height and angle every time'],
    ['Foot contact', 'foot-contact drill into a net: same part of the foot, clean spiral'],
    ['Hang time', 'stopwatch hang-time set: log it each session'],
    ['Directional control', 'target punts to the sideline and inside the 20: log hits'],
    ['Operation time', 'stopwatch from snap to kick with the snapper'],
    ['Pressure routine', 'practice your routine under a simulated rush, then reset after a miss']],
  LS: [
    ['Snap mechanics', 'grip and hip-drive drill: same hand position, same spiral every snap'],
    ['Snap accuracy', 'target snaps at punt and field-goal depth: log the accuracy percentage'],
    ['Snap time', 'stopwatch snap sets for punts and field goals'],
    ['Blocking after the snap', 'snap then block: head up, find the rusher'],
    ['Coverage', 'get downfield and tackle on punts: lane and finish drill'],
    ['Composure', 'snap under noise and a simulated rush; reset after a bad snap']],
};
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const base = Date.UTC(2026, 7, 3);
const lab = (w, o) => { const d = new Date(base + ((w - 1) * 7 + o) * 864e5); return DOW[(d.getUTCDay() + 6) % 7] + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCDate(); };
function train(pos, grade, week, phase, test, deload) {
  const D = DRILLS[pos], n = D.length, o = [], inS = week <= 16;
  const i0 = ((week - 1) * 2 + grade) % n, a = D[i0], b = D[(i0 + 1) % n];
  if (week === 21 || week === 37 || week === 48) o.push('Skill rating week: rate every row for your position in trackers/skills.csv from film and a coach (1-5); the two lowest rows that coaching can change become this block\'s first-priority skills, and the skill-camp target (11, 12)');
  o.push(`Skills this week: ${a[0]} and ${b[0]}. Priority rule: if either of the two lowest-rated rows in trackers/skills.csv is not on this list, train that row first this week`);
  if (deload) { o.push(`${lab(week, 1)}: one short skill session (10 minutes): ${a[0]}: ${a[1]}`); return o; }
  if (test) { o.push(`${lab(week, 0)}: one light skill session (10 minutes) before the test: ${a[0]}: ${a[1]}`); o.push(`${lab(week, 5)}: film one rep of each skill from the same angle and compare with the last clip`); return o; }
  if (inS) {
    o.push(`${lab(week, 2)}: skill session 1 (10 minutes before practice): ${a[0]}: ${a[1]}`);
    o.push(`${lab(week, 5)}: after game film, one coaching point for ${b[0]}: ${b[1]} (10 minutes)`);
  } else {
    o.push(`${lab(week, 1)}: skill session 1 (15 minutes): ${a[0]}: ${a[1]}`);
    o.push(`${lab(week, 3)}: skill session 2 (15 minutes): ${b[0]}: ${b[1]}`);
    o.push(`${lab(week, 5)}: skill session 3 (10 minutes each): ${a[0]} then ${b[0]}; film one rep of each from the same angle and compare with last week; note one fix`);
  }
  o.push('Quality rule: stop a drill when form breaks (19); never add drills or contact on a day the plan has a heavy lift or a game; tackling and blocking drills stay at controlled speed with the head out of the play (36, 56)');
  return o;
}
module.exports = { train, DRILLS };
