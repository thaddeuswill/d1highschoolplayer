# 05 · Recruiting: Who, When, What, and the Odds

Covers tips 106-135. Researched base rates are in `08-probabilities.md`; contact rules and the official 2026-27 calendar are in `09-requirements.md`. The reply/offer rates below are **planning priors, not measured data**. Run `python3 tools/funnel.py` after about 30 sends to replace them with your own numbers.

## 1. Build the list (106)

Target 40-60 schools in three tiers. Ask "what is realistic?" using rosters at your position:

| Tier | Count | How to qualify it |
|---|---|---|
| **Reach** | 10-15 | Roster at your position is bigger/faster than you now; you'd have to be a top-of-class camp winner |
| **Target** | 15-25 | Your measurables are within ~5% of their 2-3 most recent signees at your position |
| **Foundation** | 15-25 | You are above their typical signee; FCS, D2, D3, NAIA and strong academic fits |

For each school record: conference, division, **depth chart at your position and number of upperclassmen**, whether the staff signs from your state, academic fit, region you want to live in (130).

## 2. Who to contact at each school (107)

| Contact | Role | Priority |
|---|---|---|
| **Position coach** | Evaluates you directly; usually owns your offer pitch | 1 |
| **Area / regional recruiter** | Covers your state/region; often the first reply | 1 |
| **Director of Player Personnel / recruiting coordinator** | Pipeline, camps, paperwork | 2 |
| **Head coach** | Only after interest is shown, or at camp | 3 |
| **Compliance office** | Rules questions only | support |

Find them on each school's football staff page and on their X accounts.

## 3. When (and the probability model)

Contact timing follows the official calendar (`09` B1). Best in-person windows: Jan 14-31 and Mar 29-May 23 (coaches can come to you), Jun 3-27 (you on their campus), fall evaluation (they watch games). Always include your **NCAA ID** in emails.

| Window | Coach availability | Best use |
|---|---|---|
| Jan-Mar | Moderate, staff is hosting junior days and transitions | Season-tape email blast (target and foundation tiers) |
| Apr-May | Spring evaluation, many on the road | Short, targeted emails + camp registration |
| **Jun-Jul** | **Camp season** | Highest-ROI face time; follow up within 24 h |
| Aug-Nov | In-season; coaches slow to reply | 1-minute teaser, game-week updates only |
| Dec | Signing periods | Underclassmen: send a full-season update; seniors: decision trees |

### Priors (replace with your data)

| Tier | Reply to first personalized email | Reply after 2 follow-ups | Camp invite or "come to camp" | Offer (junior year, strong film) |
|---|---|---|---|---|
| Reach | 10-20% | 20-35% | 10-20% | 0-5% |
| Target | 25-40% | 40-60% | 25-40% | 5-15% |
| Foundation | 40-60% | 60-80% | 40-60% | 15-35% |

Interpretation:
- Expect to need about **40 sends to get 8-15 replies**, **3-8 camp invites**, and **0-3 real offers** in a normal year.
- If your reply rate after 30 sends is under half the prior, fix subject line, film start, or tier mix before sending more.
- If your reply rate is above the prior, shift 10 reach schools into "active".
- Multiply expectations down if you are a QB/OL/DL who is undersized for the tier.
- Camps add credibility: players who attend a coach's camp tend to get more replies afterward. Treat as an estimate.

## 4. Email template (108, 109)

Subject: `[Name] | [Grad Year] [Position] | [School, State] | [Film link]`

```
Coach [Last Name],

I'm [Name], a [grad year] [position] at [School] in [City, State]. I've followed [Specific thing: scheme, a player at my position, recent season] and I think my game fits because [one specific reason].

- [Height] / [Weight] | [40 laser] | [Vertical] | [Position-specific number]
- [Core GPA] | [Key stat or award]
- Film: [Hudl link]
- Coach [Name]: [phone/email]

I'm planning to attend your [camp, date]. What's the best way to be evaluated?

Thank you,
[Name] · [cell] · [@handle]
```

Rules: under 120 words; no attachments; a link only; one email per coach, personal, no BCC; reply in under 3 hours when answered (127).

## 5. Social media (110, 111)

- Use a **professional X account** with name, grad year, position, school, height/weight, GPA, film link in bio; pin the 1-minute teaser.
- Follow position coaches, recruiting staffs, camp accounts; reply helpfully, don't tag-spam.
- Audit posts, reposts, likes monthly. Delete anything with profanity, partying, complaining about coaches. (111)
- Email address: `firstnamelastnamegradyear@gmail.com` (112).

## 6. Camps: what to attend (114-120)

Ranking by expected ROI (my estimate):

| Rank | Type | Why |
|---|---|---|
| 1 | **On-campus camp at a school where you're in the target/foundation tiers** | Direct view from the staff that signs players |
| 2 | **Position-specific camp with college coaches** (QB, OL, K/P) | Tight eval, high rep count |
| 3 | **Regional camp hosted at a large program with many staffs present** | Multiple staffs, but crowded |
| 4 | **Combine with verified testing and real college coaches coaching** | Credible numbers |
| 5 | **Third-party "showcase" with no college coaches on the field** | Skip (115) |

Plan a maximum of 3-5 camps in the summer before junior year and again before senior year; avoid injury, deload around them.

Camp-day script:
- Arrive early; shake hands; state name, grad year, school (119)
- Front of line every rep (118)
- Bright, clean gear, cleats for turf and grass (117)
- After: thank-you email within 24 h with film link (120)

## 7. Visits (124, 135)

- **Unofficial visits** (own expense): junior year; game days or junior days. Meet the position coach.
- **Official visits** (school expense): when invited; rules on number and dates in `00`.
- Questions to ask on visit: player development, graduation rate and academic support, **depth chart and how freshmen earn snaps**, strength staff, culture.
- Parents silent in the room (123).

## 8. Follow-up cadence (125, 126)

- Every 4-6 weeks with a **new fact** (new numbers, film, grades, camp)
- Log everything in `trackers/contacts.csv`
- Reply to every coach message within hours (127)
- Be honest about interest (128); never trash anyone (129)

## 9. Reading an offer (131, 132, 133)

| Signal | Meaning | Action |
|---|---|---|
| "We love your film" | Interest only | Ask what is needed to be evaluated |
| "Come to camp" | Evaluation | Go, perform, follow up |
| "You're on our board" | Priority tier | Ask where you rank at your position |
| **"Committable offer"** | Spot available if you say yes | Ask for the deadline and terms |
| **Soft/preferred walk-on (PWO)** | No guaranteed money | Compare roster status, academics, path; see T6 |
| Scholarship offer in writing | Real; but confirm the details in the Compliance office | |

Reality of the portal era: roster spots are tighter; programs sign transfers over high school recruits. Being college-ready now (strength, speed, football IQ) is your edge. (132)

## 10. Parent and coach roles (113, 123)

- Parent: logistics, finances, visits, kept in the background in conversations.
- High school coach: gives the one-page sheet to every visiting coach and call a coach if asked.
- Trainer: technique and strength; not a recruiting agent. Avoid any paid service promising offers.

## 11. Communication rules

- Know the NCAA contact periods (`09` B1). The NCAA's own guide warns D1 coaches may not be permitted to write back depending on sport and grade; silence is not rejection.
- Voicemail: clear, professional, empty (122).
- Never ignore a call; call back within an hour.
- Do not post "committed" before you sign and the school confirms.

## Weekly contacts and film plan (built into every weekly line)

Every week in `roadmap/<POS>.md` and on both pages has a **Contacts & film** block (source: `tools/recruit.js`): how many first emails to send that week and to which tier, the email rules, who to follow up with and when, reply speed, funnel checks, staff-availability notes by season, camp-week and visit prompts, plus the week's film tasks (upload and tag after each game, the position clips to collect, mid-season cutup, season highlight and two full games, post-test bio updates, link checks, backups, and social audits).

Send counts are **plan rules (assumption D)**, sized so a 40-60 school list gets a first email within about two months and then follow-ups every 4-6 weeks: grade 9 none (list building only), grade 10 three a week from week 19 to 44, grade 11 three a week in season and five a week from week 17 to 44, grade 12 three a week in season and two a week from week 19 to 35. They are not NCAA requirements. The reply and offer priors in section 3 are still unmeasured: log real results in `trackers/contacts.csv` and run `python3 tools/funnel.py`. Call and text timing (June 15 after sophomore year) is unconfirmed; see `00` and `09`.
