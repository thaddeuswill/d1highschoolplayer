#!/usr/bin/env node
// Generates 12-what-makes-a-good-player.md and trackers/skills.csv from one data table.
// Qualitative coaching content (no invented statistics). Check codes: F = film, T = verified testing, C = coach rating, S = game stats.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const CK = { F: 'film', T: 'testing', C: 'coach', S: 'stats' };
// [category, skill, what good looks like, check]
const P = {
  QB: { name: 'Quarterback', roleline: 'Runs the offense: reads the defense, delivers the ball accurately on time, and leads 10 other players.', items: [
    ['Physical', 'Frame and arm', 'Height and length to see and throw over the line; a live, easy arm (radar velocity); durable shoulder and elbow', 'T'],
    ['Physical', 'Athleticism', 'Mobile enough to escape and run when needed: 40, 5-10-5, vertical, balance on the move', 'T'],
    ['Mechanics', 'Throwing base and delivery', 'Balanced base, hip and torso rotation, consistent release point, full follow-through', 'F'],
    ['Mechanics', 'Drop and footwork', 'Drops match the play, feet set to the target, weight transfers forward, no wasted steps', 'F'],
    ['Mechanics', 'Accuracy at three levels', 'Ball placed away from defenders on short, intermediate and deep throws, with touch and velocity as needed', 'F'],
    ['Mechanics', 'Off-platform and on-the-move throws', 'Keeps accuracy rolling out, throwing across the body or with a defender closing', 'F'],
    ['Football IQ', 'Pre-snap reading', 'Identifies front, coverage, pressure and hot routes; changes the play correctly', 'C'],
    ['Football IQ', 'Post-snap decisions', 'Goes through reads in order, finds the open or one-on-one receiver, throws it away or checks down when needed', 'F'],
    ['Football IQ', 'Ball security and risk', 'Protects the ball, few interceptions on bad decisions, knows when to take the sack', 'S'],
    ['Pocket', 'Pocket presence', 'Calm under pressure, steps up, slides, keeps eyes downfield', 'F'],
    ['Leadership', 'Command of the huddle', 'Calls plays clearly, holds teammates accountable, composed after mistakes', 'C'],
    ['Mental', 'Short memory and composure', 'Resets after an interception; same body language in a lead or a deficit', 'C'],
    ['Situational', 'Two-minute and red zone', 'Clock management, throwaways, situational accuracy, quick decisions', 'F'],
    ['Health', 'Arm care and durability', 'Throwing volume managed, rotator-cuff and scapular work, no heavy pressing records chased', 'C']] },
  RB: { name: 'Running Back', roleline: 'Creates yards: reads blocks, hits the hole, breaks tackles, protects the passer and catches the ball.', items: [
    ['Physical', 'Burst and speed', 'Acceleration in 10-20 yards and top speed (laser 40), able to make defenders miss in space', 'T'],
    ['Physical', 'Power and balance', 'Leg drive, low pad level, stays on his feet through contact', 'F'],
    ['Physical', 'Agility', '5-10-5, cuts without slowing down, stop-start ability', 'T'],
    ['Technique', 'Vision and patience', 'Reads blocks and the next level, presses the hole, one cut and go', 'F'],
    ['Technique', 'Ball security', 'High and tight, switches arms away from defenders, carries through contact', 'S'],
    ['Technique', 'Pass protection', 'Identifies the blitzer, sets a base, places hands, keeps his head up', 'F'],
    ['Technique', 'Receiving', 'Runs routes, catches with the hands, turns upfield quickly', 'F'],
    ['Football IQ', 'Assignment knowledge', 'Knows the run schemes and the protection rules, lines up correctly', 'C'],
    ['Mental', 'Toughness and workload', 'Carries 20+ times late in the game with the same effort, finishes runs', 'C'],
    ['Situational', 'Short yardage and red zone', 'Converts the tough yard, falls forward, scores', 'S'],
    ['Special teams', 'Returns and coverage', 'Ball security as a returner, effort on coverage teams', 'F'],
    ['Health', 'Durability', 'Hamstring and groin care, neck strength, load managed', 'C']] },
  WR: { name: 'Wide Receiver', roleline: 'Gets open, catches everything near him, makes defenders miss and blocks for teammates.', items: [
    ['Physical', 'Speed', 'Laser 40 and play speed, stacks defenders vertically', 'T'],
    ['Physical', 'Explosiveness and body control', 'Vertical, broad jump, adjusts to the ball in the air', 'T'],
    ['Physical', 'Size and length', 'Catch radius, ability to win contested balls', 'T'],
    ['Technique', 'Release against press', 'Footwork and hands beat the jam without losing time', 'F'],
    ['Technique', 'Route running', 'Precise stems, sells the vertical, sinks hips and explodes out of breaks', 'F'],
    ['Technique', 'Catching', 'Hands away from the body, high-points the ball, tucks it fast', 'F'],
    ['Technique', 'After the catch', 'Turns upfield immediately, breaks tackles, vision in space', 'F'],
    ['Technique', 'Blocking', 'Stalk-block footwork, hands inside, finishes through the whistle', 'F'],
    ['Football IQ', 'Reading coverage', 'Adjusts routes versus man, zone and the blitz; finds the soft spot', 'C'],
    ['Mental', 'Short memory after a drop', 'Immediate next-play focus, wants the ball again', 'C'],
    ['Special teams', 'Returns and gunner', 'Ball security, effort and speed in coverage', 'F'],
    ['Health', 'Hamstring and landing mechanics', 'Eccentrics, warm-up, safe landing after contested catches', 'C']] },
  TE: { name: 'Tight End', roleline: 'Two jobs in one: blocks like a lineman and catches like a receiver.', items: [
    ['Physical', 'Frame and strength', 'Length and weight that carry strength without losing speed', 'T'],
    ['Physical', 'Athleticism', '40, vertical, 5-10-5 for a player his size', 'T'],
    ['Technique', 'In-line blocking', 'First step, base, hands inside, leg drive, sustains the block', 'F'],
    ['Technique', 'Release and routes', 'Beats the jam, runs seam, option and drag routes', 'F'],
    ['Technique', 'Catching', 'Hands and catch radius, turns upfield', 'F'],
    ['Technique', 'Pass protection', 'Chips, helps, picks up the edge rusher', 'F'],
    ['Football IQ', 'Alignment and motion', 'Understands formations, motions, and who he is blocking', 'C'],
    ['Mental', 'Toughness', 'Physical every snap, willing to do the thankless block', 'C'],
    ['Situational', 'Red zone and third down', 'Finds the open space, catches contested balls', 'S'],
    ['Special teams', 'Core special teams', 'Blocking and coverage effort', 'F'],
    ['Health', 'Neck, shoulders, lean weight', 'Weight gain steady and lean, no ego pressing', 'C']] },
  OL: { name: 'Offensive Line', roleline: 'Protects the passer and moves defenders in the run game, five players acting as one.', items: [
    ['Physical', 'Frame and weight', 'Height, length and mass appropriate for the level; weight gain steady and lean', 'T'],
    ['Physical', 'Strength and power', 'Lower-body strength, the 225 lb bench rep test, grip and hand strength', 'T'],
    ['Physical', 'Foot speed and agility', 'Laser 40, 5-10-5, quick feet in space', 'T'],
    ['Technique', 'Get-off', 'Explodes on the snap count with no false step', 'F'],
    ['Technique', 'Pass sets', 'Kick slide or vertical set, balance, anchor without lunging', 'F'],
    ['Technique', 'Hands and punch', 'Strikes inside the frame, resets after contact, keeps the hands from drifting outside', 'F'],
    ['Technique', 'Run blocking', 'Drive steps, pad level, finishes, pulls and climbs to the second level', 'F'],
    ['Technique', 'Blocking footwork', 'Short, balanced steps; keeps feet moving through contact', 'F'],
    ['Football IQ', 'Line calls and communication', 'Identifies fronts, calls protections, passes off stunts', 'C'],
    ['Football IQ', 'Assignment accuracy', 'Few missed assignments, fewer penalties', 'S'],
    ['Mental', 'Finish and nastiness', 'Plays to the whistle, never gives up on a block', 'C'],
    ['Health', 'Low back and knees', 'Stops sets when form breaks, mobility daily', 'C']] },
  DL: { name: 'Defensive Line', roleline: 'Controls the line of scrimmage: stops the run, rushes the passer and eats up blockers.', items: [
    ['Physical', 'Frame and mass', 'Length, weight and power for the level', 'T'],
    ['Physical', 'Burst and speed', 'Get-off, laser 40, 5-10-5 for a player his size', 'T'],
    ['Physical', 'Strength', 'Bench rep test and functional strength, hand power', 'T'],
    ['Technique', 'Get-off and first step', 'Reacts to the ball, not the count; wins the first two yards', 'F'],
    ['Technique', 'Hand use', 'Strike, extend, shed; wins with hands before feet', 'F'],
    ['Technique', 'Pass rush plan', 'One primary move plus a counter, and a plan versus the set', 'F'],
    ['Technique', 'Run defense', 'Holds gaps, reads blocks, fights pressure, pursues', 'F'],
    ['Technique', 'Tackling', 'Wraps up, finishes the ball carrier, drives his feet', 'F'],
    ['Football IQ', 'Reading keys and gaps', 'Reads the lineman\'s hats and hips, recognizes pulls and screens', 'C'],
    ['Mental', 'Motor', 'Relentless pursuit and effort on every snap', 'C'],
    ['Situational', 'Pass-rush production', 'Sacks, pressures, tackles for loss', 'S'],
    ['Health', 'Hamstrings, groin, shoulders', 'Eccentrics, shoulder durability, hand care', 'C']] },
  LB: { name: 'Linebacker', roleline: 'The defense\'s quarterback: fits run gaps, covers space, blitzes and tackles.', items: [
    ['Physical', 'Speed and range', 'Laser 40, sideline-to-sideline pursuit', 'T'],
    ['Physical', 'Power and explosion', 'Vertical, strength, ability to take on and shed blockers', 'T'],
    ['Physical', 'Agility', '5-10-5, change of direction', 'T'],
    ['Technique', 'Key reading', 'Reads the guard and the backfield and triggers fast', 'F'],
    ['Technique', 'Tackling', 'Rugby-style, head out of the play, drives through the ball carrier', 'F'],
    ['Technique', 'Shedding blocks', 'Uses hands, keeps the outside shoulder free', 'F'],
    ['Technique', 'Coverage', 'Zone drops, man on backs and tight ends, backpedal and break', 'F'],
    ['Technique', 'Blitzing', 'Timing, path, finish at the quarterback', 'F'],
    ['Football IQ', 'Defensive calls', 'Sets the front and checks, communicates adjustments', 'C'],
    ['Mental', 'Leadership', 'The voice of the defense, plays through the whistle', 'C'],
    ['Special teams', 'Core special teams', 'Coverage and returns blocking effort', 'F'],
    ['Health', 'Neck and knees', 'Neck strength, head-up tackling, ankle and knee stability', 'C']] },
  DB: { name: 'Defensive Back', roleline: 'Covers receivers, supports the run, tackles in space and takes the ball away.', items: [
    ['Physical', 'Speed and recovery', 'Laser 40 and closing burst, recovers from a step behind', 'T'],
    ['Physical', 'Hips and agility', '5-10-5, loose fluid hips, quick transitions', 'T'],
    ['Physical', 'Length and leaping', 'Vertical and reach for contested balls', 'T'],
    ['Technique', 'Backpedal and transitions', 'No false steps, breaks on the ball from any depth', 'F'],
    ['Technique', 'Press and man coverage', 'Hands, feet and patience; stays in phase', 'F'],
    ['Technique', 'Zone and eyes', 'Reads the quarterback and receiver hips, passes off routes', 'F'],
    ['Technique', 'Ball skills', 'High-points the ball, catches with the hands, turns turnovers into points', 'S'],
    ['Technique', 'Tackling in space', 'Rugby-style, head out of the play, finishes', 'F'],
    ['Technique', 'Run support', 'Fits the alley and the force, takes on blocks', 'F'],
    ['Football IQ', 'Formations and route recognition', 'Recognizes route combinations and motion', 'C'],
    ['Mental', 'Short memory', 'Gets beaten, forgets it, plays the next snap with confidence', 'C'],
    ['Health', 'Hamstrings and ankles', 'Hamstring and groin eccentrics, ankle resilience', 'C']] },
  K: { name: 'Kicker', roleline: 'Scores points and flips field position with consistent, repeatable technique.', items: [
    ['Technique', 'Approach and plant', 'Same steps, angle and plant foot every kick', 'F'],
    ['Technique', 'Contact and follow-through', 'Clean contact point, hip and leg swing through the ball', 'F'],
    ['Technique', 'Distance and accuracy', 'Field-goal range at an accuracy that holds from 30 to 50 yards in the right wind', 'S'],
    ['Technique', 'Kickoffs', 'Hang time, direction and touchbacks', 'S'],
    ['Technique', 'Operation time', 'Snap to kick on time with the holder and snapper', 'F'],
    ['Mental', 'Pressure routine', 'Breath, cue word and a repeatable pre-kick routine', 'C'],
    ['Mental', 'Consistency', 'Same result over many attempts, not one big kick', 'S'],
    ['Physical', 'Leg strength and flexibility', 'Hip flexor, hamstring and groin mobility; low-volume lifting', 'T'],
    ['Situational', 'Wind and weather', 'Adjusts aim and distance to conditions', 'C'],
    ['Backup', 'Tackling on kickoff / holding', 'Willing to make a tackle and to hold on field goals', 'C'],
    ['Health', 'Kicking-leg care', 'Kick volume capped, mobility daily', 'C']] },
  P: { name: 'Punter', roleline: 'Wins field position with distance, hang time and direction.', items: [
    ['Technique', 'Drop', 'Consistent drop with the ball the same height and angle every time', 'F'],
    ['Technique', 'Foot contact', 'Same part of the foot on the ball, a clean spiral', 'F'],
    ['Technique', 'Hang time', 'Enough hang for coverage to get downfield', 'S'],
    ['Technique', 'Directional control', 'Pins the ball inside the 20, and punts to the sideline on command', 'S'],
    ['Technique', 'Operation time', 'Snap to kick quickly and consistently', 'F'],
    ['Technique', 'Specialty punts', 'Rugby, pooch and directional punts', 'F'],
    ['Mental', 'Pressure routine', 'Same routine under rush; short memory after a shank', 'C'],
    ['Physical', 'Leg strength and mobility', 'Hip flexor and hamstring care; low-volume lifting', 'T'],
    ['Situational', 'Wind and weather', 'Adjusts drop and aim to conditions', 'C'],
    ['Backup', 'Holding or kicking', 'Fills more than one special-teams role', 'C'],
    ['Health', 'Plant-leg and hips', 'Volume capped, mobility daily', 'C']] },
  LS: { name: 'Long Snapper', roleline: 'Perfect snaps every time; the specialist whose mistake changes the game.', items: [
    ['Technique', 'Snap mechanics', 'Grip, hip drive and a tight spiral, same every snap', 'F'],
    ['Technique', 'Snap accuracy', 'Hits the target on punts and field goals, at the right height', 'S'],
    ['Technique', 'Snap time', 'Punt snap time and field-goal snap time inside the standard', 'T'],
    ['Technique', 'Blocking after the snap', 'Gets his head up and blocks the rusher', 'F'],
    ['Technique', 'Coverage', 'Gets downfield and tackles on punts', 'F'],
    ['Mental', 'Composure', 'Zero bad snaps in games, short memory', 'C'],
    ['Football IQ', 'Operation and communication', 'Works with the holder, kicker and punter on timing', 'C'],
    ['Physical', 'Strength and mobility', 'Hamstrings, low back and shoulder mobility', 'T'],
    ['Backup', 'Second position', 'Snapper plus TE, LB or DL gives roster value', 'C'],
    ['Health', 'Shoulders and low back', 'Hip-hinge strength with clean form, volume managed', 'C']] },
};
const COMMON = [
  ['Mental', 'Coachability', 'Takes correction without excuses, applies it the next rep', 'C'],
  ['Mental', 'Work ethic and consistency', 'Does the unglamorous work daily; same effort in practice as in games', 'C'],
  ['Mental', 'Leadership and attitude', 'Positive body language, accountable, good teammate', 'C'],
  ['Academic', 'Grades and eligibility', 'Core GPA above the NCAA minimum with margin; on track in the 16 cores', 'C'],
  ['Health', 'Sleep, nutrition and recovery', '8.5-9.5 hours of sleep, protein and water on plan, soreness managed', 'C'],
  ['Exposure', 'Film and verified numbers', 'Clean highlight, two full games, laser-timed numbers, honest listing', 'F'],
];
const lines = [];
lines.push('# 12 · What Makes a Good Football Player: All the Pieces, Position by Position', '',
  'Tips 1-150 in one place. **How to use it:** rate your player 1-5 in each row at every test week (`trackers/skills.csv`, one row per skill with a rating column for each test week). Rows rated 1-2 are what the weekly mechanics focus, the trainer, the tutor and the camps should go after first. Ratings come from film and a coach, not from feelings. The "Check" column tells you how: **film**, **testing** (laser timing and verified numbers), **coach** rating, or game **stats**. No numbers are invented here: for the metrics see `positions/<POS>.md` and the weekly ranges in `roadmap/<POS>.md`.', '',
  'Every position also needs the same **common pieces** at the bottom.', '');
const csv = ['position,category,skill,what_good_looks_like,check,g9_wk20,g9_wk36,g9_wk47,g10_wk20,g10_wk36,g10_wk47,g11_wk20,g11_wk36,g11_wk47,g12_wk20,g12_wk36,g12_wk47'];
const cell = (x) => '"' + String(x).replace(/"/g, '""') + '"';
Object.keys(P).forEach((k) => {
  const p = P[k];
  lines.push(`## ${k} · ${p.name}`, '', `*${p.roleline}*`, '', '| Category | Skill | What good looks like | Check |', '|---|---|---|---|');
  p.items.forEach((i) => { lines.push(`| ${i[0]} | **${i[1]}** | ${i[2]} | ${CK[i[3]]} |`); csv.push([k, i[0], i[1], i[2], CK[i[3]]].map(cell).join(',') + ',,,,,,,,,,,,'); });
  lines.push('');
});
lines.push('## Common to every position', '', '| Category | Skill | What good looks like | Check |', '|---|---|---|---|');
COMMON.forEach((i) => { lines.push(`| ${i[0]} | **${i[1]}** | ${i[2]} | ${CK[i[3]]} |`); csv.push(['ALL', i[0], i[1], i[2], CK[i[3]]].map(cell).join(',') + ',,,,,,,,,,,,'); });
lines.push('', '## What to do with the ratings', '',
  '1. **Rate** each row 1-5 at test weeks 20, 36 and 47 (film and a coach, not a feeling). 1 = a clear weakness, 3 = adequate, 5 = a strength coaches would notice.',
  '2. **Pick the two lowest** rows that a coach can change in weeks (mechanics and football IQ change faster than size and speed). Those become the weekly mechanics focus and the skill-camp target (`11`).',
  '3. **Size, speed and the measurables** change slowly: raise them with the trainer and the training blocks (`02`), and check them against the weekly ranges.',
  '4. **Mental and academic rows** go to the sleep and mind plan (`02`), the tutor plan (`03`) and the coach.',
  '5. **Do not chase one row at the cost of another:** for example no QB bench numbers, no loss of hip mobility for a DB, no kicking volume that hurts the leg (`02` gym guardrails).', '',
  '6. **The weekly plan trains these rows.** Every week in `roadmap/<POS>.md` and on both pages has a **Skill training** block: two skills a week, three short sessions with dates (two in season), a priority rule that puts your lowest-rated rows first, and film of the same angle to compare. Drills are in `tools/skilltrain.js`; session lengths are plan rules.', '',
  'Source: `tools/gen_skills.js`. Rebuild with `node tools/gen_skills.js`.');
fs.writeFileSync(path.join(root, '12-what-makes-a-good-player.md'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(root, 'trackers', 'skills.csv'), csv.join('\n') + '\n');
console.log('wrote 12-what-makes-a-good-player.md and trackers/skills.csv,', csv.length - 1, 'skill rows');
