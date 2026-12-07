# 02 · Physical Development, Nutrition, Sleep

Covers tips 1-30 and 136-150. Position files add the specifics.

## Principles

1. Train **speed and power first**, endurance second. (1)
2. **Measure** every 8-12 weeks with the same protocol and a laser timer. (2, 75)
3. **Health is a recruiting asset.** A summer injury can erase a camp season. (10, 19, 28)

## Annual training blocks

| Block | Window | Focus | Lifting | Speed work | Conditioning |
|---|---|---|---|---|---|
| **A. Base** | Jan-Mar | Mobility, tissue quality, tempo, technique | 3-4x/wk, 8-12 reps, tempo eccentrics, unilateral work | 2x/wk acceleration, 10-20 m | Tempo runs, sled, bike |
| **B. Build** | Apr-May | Strength and power | 3x/wk, 4-6 reps, hang cleans, trap-bar DL, RDL, hip thrust | 2x/wk to 30 m, plus track meets | Position-specific intervals |
| **C. Peak** | Jun-Jul | Max power, camp readiness | 3x/wk, 2-5 reps, jumps, contrast sets | 2x/wk flying 20s, 5-10-5 | Camp simulation days |
| **D. In-season** | Aug-Nov | Maintain | 2x/wk, 2-4 reps heavy, low volume | Practice is the speed | Game load |
| **E. Deload** | Every 4-6 wks, 1 wk | Recovery | 50-60% volume | Light | Walk, swim |

Rules: no max attempts with broken form (19); deload on schedule (21); growth spurts get reduced loads and extra hamstring/hip flexor work (14).

## Every-week non-negotiables

- **Mobility:** 15 min/day, ankles, hips, thoracic, shoulders (8)
- **Neck and shoulders:** isometric neck 3x/wk, rotator cuff and scapular work 2-3x/wk (10)
- **Core anti-rotation:** Pallof press, suitcase carry, ab-wheel, 2x/wk (16)
- **Hamstring/groin eccentrics:** Nordics, Copenhagen planks 2x/wk (5, 28)
- **Single-leg work:** Bulgarian split squat, single-arm DB press to find imbalances (20)
- **Landing and fall mechanics** in warm-up (15)
- **Grip:** farmer carries, towel pull-ups (13)
- **Foot strength:** barefoot or minimal-shoe drills on turf in warm-up (18)
- **Breathing:** nasal breathing in warm-up, 4-second exhale recovery between reps (23)

## Testing protocol (base metrics)

Test every 8-12 weeks, same surface, same shoes, same time of day, laser timing:

| Test | Why | Tip |
|---|---|---|
| 10-yard split, 20-yard split, 40-yard (laser) | Acceleration and top speed | 2 |
| Vertical, broad jump | Lower-body power | 12 |
| 5-10-5 pro agility, L-drill | Change of direction, deceleration | 7 |
| Height, weight, wingspan, hand size, arm length | Frame, which can't be trained | 11 |
| Bench (OL/DL), squat or trap-bar DL (all) | Strength reference | 5 |
| Position-specific (see position files) | | |
| Movement screen (ankle, hip, shoulder) | Injury risk flags | 22 |

Log in `trackers/testing.csv`. Retest quarterly. A change of less than 0.05 s in the 40 is noise; chase 0.1 s improvements per year during development.

## Position-specific conditioning (17)

- **OL/DL:** repeated 5-s bursts, 25-s rest, sets of 6-8, 2-3 sets
- **LB/RB/TE/QB:** repeated 10-25 yd sprints, 45-60 s rest
- **WR/DB:** 20-40 yd sprints, 60-90 s rest, plus backpedal/break work
- **K/P/LS:** short-burst power plus mobility; low-volume lifting; kicking-leg care

## Weight management (9)

- Underweight: +1-2 lb/month lean, eat 300-500 kcal over maintenance, lift heavy, check scale weekly.
- Overweight at your position: reduce through training, not crash diets. Ask an athletic trainer or registered dietitian. Never cut water.
- Be honest on every listing (70).

## Nutrition (136-143)

| Item | Target |
|---|---|
| Protein | 0.8-1.0 g per lb body weight/day, 4-5 feedings (137) |
| Breakfast | Daily, 30-40 g protein (138) |
| Water | Half body weight in oz/day, add electrolytes in hot practice (139) |
| Peri-training | Carbs + protein within ~45 min (140) |
| Quality | Whole foods; limit fast food, soda, late-night junk (141) |
| School bag | Sandwich, trail mix, bars, fruit (142) |
| Supplements | NSF Certified for Sport only; creatine only with parent and doctor/dietitian sign-off (143) |

Sample day for a 200-lb player (about 3,200 kcal, 180 g protein), as a starting point only; adjust with a dietitian:

1. 6:45: 4 eggs, oats, banana, milk
2. 10:00: PB sandwich, Greek yogurt
3. 12:30: rice bowl, chicken, vegetables, fruit
4. 3:00: shake or turkey wrap, trail mix
5. After practice: chocolate milk and protein within 45 min
6. 7:30: beef or fish, potatoes, vegetables
7. 9:30: cottage cheese or yogurt and fruit

## Sleep (136)

- 8.5-9.5 h. Phone out of the bedroom, same wake time, cool dark room.
- If you cannot hit 8.5 h on school nights, move a **20-30 min nap** into the afternoon.

## Recovery (30, 24)

- Contrast showers, foam rolling, easy walks on off days
- Do not stack three private sessions on top of team practices (24)
- Soreness vs injury rule (58): **pain that changes how you move, or lasts over 48 h, or involves a joint = see the athletic trainer.** Never "play through" head-injury symptoms; report concussion symptoms immediately.

## Mindset (144-150)

- 10-second reset ritual after each play: breathe out, one cue word, next play.
- Weekly "controllables" list: sleep hours, lifts completed, film grades, emails sent.
- Late bloomer protocol (147): if no offers by junior spring, extend the plan to a senior summer and a PWO/FCS/D2 path; see `06` T4.

## Weekly trainer and food plan (built into every weekly line)

Every week in `roadmap/<POS>.md`, the roadmap page and the combined page has a **Trainer & food** block (source: `tools/fuel.js`): that week's trainer focus, protein and water amounts, a rotating food habit, the weekly weigh-in, and extras for test, deload, camp and hot-weather weeks. Week 1, 17 and 27 add a trainer and dietitian check.

- Protein, water, breakfast, and post-training timing come from the Nutrition table above. Amounts are computed from that week's **D1 target weight** (model estimate): use the player's own weight instead.
- **Trainer session caps are plan rules (assumption D):** in-season at most 1 light session, base/build/peak up to 2, always counted on top of team practice (24). Check the trainer is qualified (for example CSCS), shares the plan with the school coach, and sends injuries to the athletic trainer (58).
- Not medical or dietitian advice: have a registered dietitian and the family doctor review the plan, especially for weight change and any supplement (143).

## Weekly sleep and mental-training plan (built into every weekly line)

Every week has a **Sleep & mind** block (source: `tools/mind.js`): the sleep target and a rotating sleep habit (136), the Sunday controllables list, a rotating mental skill (reset ritual, process goal, visualization, short memory, gratitude, patience, circle; tips 144-150), plus extras for exam weeks, test weeks, deload weeks, post-game resets, camp nerves, recruiting patience, the junior-spring late-bloomer check (147), senior decision stress, a planned rest day, and a wellbeing check in weeks 1, 17 and 27.

Cadences (reset after a loss, rest-day timing, follow-up timing) are plan rules (assumption D). The wellbeing check is not a substitute for professional care: persistent low mood, worry or sleep trouble goes to a parent, the school counselor or a doctor.

## Gym guardrails: the weight room serves the position (built into every weekly line)

- **Only OL and DL have a gym metric** (bench press at 225 lb for reps) in the calculator and the weekly ranges. No other position is scored on bench, squat or any max lift. Nothing in the model rewards a QB for pressing more.
- **Rep tests, not one-rep maxes**, and only in test weeks, after the speed tests (19).
- **QB (and every thrower, kicker, punter and snapper):** protect the throwing arm or kicking leg first. Neutral-grip dumbbell, landmine and push-up pressing at moderate reps; pull at least as much as you press; rotator-cuff and scapular work; no heavy upper-body lift in the 24 hours before a throwing session or game; legs and hips drive velocity (10, 20). Kickers and punters: no heavy leg work in the 48 hours before a kicking session or game.
- **WR/DB/RB/LB:** hamstrings, hips, hands and neck come before pressing numbers (28, 56).
- The weekly **Trainer & food** block repeats the rule for the position and rotates a gym focus; test weeks say exactly what strength test, if any, to run. Time windows and the pull-to-press ratio are plan rules (assumption D): the trainer and school coach set the final schedule. Source: `tools/gym.js`.

## Position-specific phase lifting (built into every phase)

The "Focus" line for each training block now differs by position (source: `tools/phaseguide.js`). Rep ranges per block stay as above (in-season 2-4, base 8-12, build 4-6, peak 2-5), but pressing for QB, K, P, LS and the skill positions stays at moderate reps and never to failure, throwers and kickers lead with legs and hips, and bench is a scheduled sub-max lift only for OL and DL. These are plan rules (assumption D): the trainer and school coach set the final schedule.

## Extra work and lower week (two new columns in every weekly row)

`weekly/<POS>.csv` and every weekly line now carry **`extra_work`** and **`lower_week`** (source: `tools/extrawork.js`; plan rules, assumption D).

- **Extra work** is optional and gated: only when sleep is on target, there is no pain or lingering soreness, and every class is at or above 3.0. One 20-30 minute block, never on a heavy-lift or game day, never a third private session on top of team practice (24), and none in test, deload or exam weeks. Options rotate: extra skill reps for the position, an athletic add-on for the phase, and an off-field add-on (study ahead, recruiting research or a film clip).
- **Lower week** is the same week at reduced volume for illness, pain that changes how you move or lasts over 48 hours, two nights of poor sleep, exam week, family travel or a red grade. It keeps sleep, the study block and tutor, mobility, one 10-minute skill session, the Sunday check and replies to coaches, and cuts lifts to about two-thirds with no extra work and no new first emails. Tests are moved, not done sick; camps are skipped or rescheduled rather than attended hurt; the return needs 24-48 hours symptom-free, and two lower weeks in a row means seeing the trainer.
