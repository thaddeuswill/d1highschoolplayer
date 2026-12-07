# 11 · Camps: Are They Worth the Money, Which Ones, and What to Spend On Instead

Tips 114-120 and 124. **Short answer: sometimes.** A camp is worth paying for only when the staff that signs your position will actually evaluate you. Otherwise the same money buys more with better film, verified numbers, targeted emails and unofficial visits.

## What the evidence says (and does not say)

- **No measured data.** I found no study showing how much a camp raises the chance of an offer, and nobody publishes camp-to-offer rates. Every weight in the camp check (`calculator/camps.js`) is a plan rule (assumption D).
- **Single-program prospect days are the most direct route.** Search summaries describe them as run by that program's own staff, the people who control offers, at roughly **$150-$300** (one source's figure; I could not confirm it from the original page). One example describes a two-way player without major offers who later signed with Georgia after its prospect camp.
- **Showcases are only worth it if a program you want is attending**, they can be expensive, and exposure is not guaranteed.
- **Coaches use camps as tryouts and mostly look at rising seniors.** Players with few contacts usually have to be proactive to get an invitation.
- **Camp rules:** a school compliance newsletter says coaches may evaluate prospects at their own institution's camp regardless of the recruiting calendar, camps must be open to the public, and satellite-camp rules have changed more than once (verify the current status). A Georgia compliance page says football "senior prospects" have attendance restrictions; check with each school.

Sources: [NCSA: are ID camps worth it](https://www.ncsasports.org/recruiting/are-college-id-camps-worth-it), [STACK: should I go to this camp](https://www.stack.com/?p=298982), [Bleacher Report: one-day camps and offers](https://bleacherreport.com/articles/1670355-why-more-players-are-attending-one-day-recruiting-camps-and-leaving-with-offers), [FieldLevel: camps, showcases, events](https://www.fieldlevel.com/resources/recruiting-guide/camps-showcases-events/), [UGA compliance: camp bylaws](https://compliance.sports.uga.edu/camps/ncaa-bylaws-concerning-camps/). These are secondary and commercial sources, several of them sell camps or recruiting services. Treat all of it as soft evidence.

## Camp types, best to worst value (plan estimate)

| Rank | Type | Use it when | Skip it when |
|---|---|---|---|
| 1 | **Single-school prospect day / ID camp** | The school is target or foundation tier and the position coach invited you or replied | Open registration, no contact, reach-tier school |
| 2 | **Position-specific camp with college coaches** (QB, OL/DL, K/P/LS, skill) | Your position is a camp-heavy one (K, P, LS, QB, OL, DL) and named staffs coach your position | The staff list is vague |
| 3 | **Multi-school regional camp or combine** | 3 or more of your target or foundation staffs are listed in writing and testing is laser-verified | Crowded with no staff list |
| 4 | **High-school team camp at a college** | Your team goes anyway and the cost is shared | You go alone |
| 5 | **Third-party showcase, "elite" camp, rankings event** | Only if a program you want confirms it is attending | No college coaches on the field: skip (115) |
| 6 | **7-on-7 tournaments** | Fun and reps; film secondary (65, 85) | As recruiting spend |

## Is this camp worth it? Use the check

The [combined page](https://claude.ai/artifact/UnRh56vdeSS9nxM5M7n7dn) has an "Is this camp worth the money?" card (source `calculator/camps.js`). It scores: type, school tier, invitation, staff on the field, readiness (verified numbers and film), grade, and total cost. **7 or more = go, 4-6 = maybe (ask first), under 4 = skip and spend on the alternatives.** Before paying, always ask: which position-group coaches will be there (in writing), how many reps per athlete, is testing laser-timed with results in writing, refund policy.

## What to spend on instead (in order; plan rule)

1. **Film**: a second camera angle, a cut-up, two full games (04). Every coach sees it; $0-$200.
2. **Verified numbers**: school laser timing, a state track meet, a college testing day (04).
3. **Targeted emails** to 40-60 schools (05): free, and the funnel in `tools/funnel.py` shows what works.
4. **Unofficial visits and junior days** at schools that have replied: travel cost only.
5. **Trainer and tutor** (02, 03): physical readiness and grades decide whether a staff can offer.
6. **Camps that pass the check.** Cap at 3-5 a summer (05).

If you are not on a coach's radar yet, a camp is a cold try-out, so email first and ask whether you should come.

## Exact timing for camps (2026-27)

| Date | What |
|---|---|
| Mon Apr 19, 2027 (week 38) | Plan and register for camps; ask staffs to confirm their camp dates and staff lists in writing |
| Jun 3 - Jun 27 (FBS) / Jun 3 - Jul 31 (FCS), 2027 | Quiet period: campus visits and camps possible, no off-campus contact |
| Mon Jun 7 (week 45) | Deload week before the camp run |
| Mon Jun 14 - Sun Jul 11 (weeks 46-49) | Camp window in the roadmap; one camp a weekend at most, none in a test week without rest |
| Wed Jun 23 (week 47) | Pre-camp test day: verified numbers to send to every staff |
| Within 24 hours of each camp | Thank-you email with film link (120) |
| Jun 15 | Calls and texts may begin for the class that finished sophomore year (unconfirmed, see `09`) |

Camp dates themselves are set by each school; the calendar sets contact rules, not camp dates, so camps can also run in dead periods (confirm with the school). Log each in `trackers/camps.csv`. Every weekly line in `roadmap/<POS>.md` now has a **Day by day** block with exact dates and every dated NCAA event that week.
