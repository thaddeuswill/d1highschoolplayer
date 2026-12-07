# 06 · Decision Trees (Troubleshooting)

Each tree: follow the arrows, stop at the first matching box. Diagrams are Mermaid (render on GitHub); the text under each is the same logic.

| ID | Decision |
|---|---|
| T1 | Which school/level to prioritize (list tiering) |
| T2 | Which camps to attend |
| T3 | I have an offer: commit, wait, or decline |
| T4 | No offers by date X: pivot |
| T5 | Coach goes silent |
| T6 | Scholarship vs preferred walk-on vs other level |
| T7 | Choosing a team: roster/depth/portal read |
| T8 | Academic risk |
| T9 | Injury |
| T10 | Position change |
| T11 | Transfer high school, prep school, JUCO, gap year |
| T12 | Early signing vs waiting |
| T13 | Social media / conduct incident |
| T14 | Offer withdrawn or coaching change |

---

## T1 · Tiering a school

```mermaid
flowchart TD
  A[School on list] --> B{My verified numbers within 5% of their last 3 signees at my position?}
  B -- Yes --> C{Depth chart: fewer than 3 upperclassmen ahead at my position?}
  B -- No, below --> R[Reach tier: only via camp]
  B -- No, well above --> F[Foundation tier]
  C -- Yes --> T[Target tier]
  C -- No --> D{Do they sign portal players at my position?}
  D -- Often --> R
  D -- Rarely --> T
```

Update tiers after each testing day and after each camp.

## T2 · Which camps

```mermaid
flowchart TD
  A[Camp option] --> B{College staff coaching on the field?}
  B -- No --> X[Skip]
  B -- Yes --> C{School in Target or Foundation tier?}
  C -- No/Reach only --> D{Can I afford it and still deload?}
  D -- No --> X
  D -- Yes --> E[Attend max 1 reach camp per summer]
  C -- Yes --> F{Position coach attending my drill group?}
  F -- Yes --> G[Attend; email coach beforehand]
  F -- Unknown --> H[Email asking before registering]
```

Cap: 3-5 camps per summer. Don't stack 3 camps in 5 days. Deload the week before the first camp.

## T3 · I have an offer

```mermaid
flowchart TD
  A[Offer received] --> B{In writing, from the position coach or head coach?}
  B -- No --> C[Ask: is this committable? What is the deadline?]
  B -- Yes --> D{Academics and program fit okay?}
  D -- No --> E[Politely decline or ask to revisit]
  D -- Yes --> F{Is it my top choice?}
  F -- Yes --> G{Offer expires soon?}
  G -- Yes --> H[Visit if possible; commit if comfortable]
  G -- No --> I[Visit, talk to a current player at my position, then decide]
  F -- No --> J{Higher-tier school likely to offer?}
  J -- Yes --> K[Ask for extension; keep visiting; tell them honestly]
  J -- No --> L[Accept the best fit; withdraw from others professionally]
```

Always: ask about depth chart at your position, the staff's plan for you, and what a coaching change would do to your scholarship (ask compliance/RC).

## T4 · No offers yet

| Date reached | Situation | Move |
|---|---|---|
| End of sophomore year | No contact | Normal. Build numbers, film. Get to 2 camps. |
| Fall junior | No replies after 40 sends | Check email subject, film start, tier mix. Ask your coach for a read. |
| Spring junior | No offers, but camp invites | Camp circuit with Target/Foundation staffs. |
| Summer before senior | No offers | Widen the list to FCS/D2/D3/NAIA/JUCO; ask coaches "what would earn an offer?" |
| Senior fall | No offers | Season tape update; contact coaches in Dec and Feb; consider PWO and JUCO/prep |
| After signing periods | None | Spring walk-on tryouts, JUCO, or prep, or a gap-year plan |

```mermaid
flowchart TD
  A[No offers] --> B{Reply rate under half the prior?}
  B -- Yes --> C[Fix outreach: subject, film start, tier mix]
  B -- No --> D{Measurables below tier minimums?}
  D -- Yes --> E[Drop a tier; train; retest in 12 wks]
  D -- No --> F{Film strong?}
  F -- No --> G[Re-cut; add varsity; get coach review]
  F -- Yes --> H[Go to camps; ask coaches directly what is missing]
```

## T5 · Coach silent

- No reply in 2 weeks: send one follow-up with **a new fact** (new film, number, camp).
- No reply after 3 messages over 12 weeks: pause 8 weeks, then one final update.
- If a coach read the email (Hudl views) but didn't reply: they are watching; do not stack messages. Wait for camp or a new fact.
- Replies are often from the **area recruiter** or **GA**, not the coach; treat them as real.

## T6 · Scholarship vs PWO vs lower level

```mermaid
flowchart TD
  A[Choice] --> B{Scholarship offer at any level I'd be happy to attend?}
  B -- Yes --> C[Prefer it, unless academics or fit clearly worse]
  B -- No --> D{PWO from P4/G5 with real path?}
  D -- Yes --> E{Roster spot, plan to earn money, academic fit?}
  E -- Yes --> F[Consider; ask about cutdown and timeline]
  E -- No --> G[Prefer a lower level with scholarship]
  D -- No --> H[FCS, D2, D3, NAIA, JUCO options]
```

Facts to compare: scholarship money and academic aid, roster number at your position, snap path, likelihood of the coach staying, degree you want. Under the 105 roster model, walk-on spots are scarce; ask directly (133).

## T7 · Reading a team and roster (130, 132)

Check for each school:

1. **Depth chart at your position:** number of scholarship players per class; seniors graduating
2. **Portal behavior:** how many transfers at your position the last 2 years
3. **Early playing time:** how many freshmen played last season
4. **Staff stability:** years on staff, recent firings
5. **Development record:** NFL or all-conference alumni at your position
6. **Strength staff and academic support**
7. **Scheme fit:** what the position coach asks of your position (zone vs gap, press vs off, pro vs spread)

Red flags: three higher-rated signees at your position in the same class, heavy portal reliance, a position coach with 1 year left, no academic path for your major.

## T8 · Academic risk

```mermaid
flowchart TD
  A[Check core status each semester] --> B{On track for 16 cores and core GPA above 2.3?}
  B -- Yes --> C[Continue; keep above 3.0 target]
  B -- No --> D{Fixable by approved course in current year?}
  D -- Yes --> E[Counselor plan: NCAA-approved summer or night school]
  D -- No --> F{Short by one semester?}
  F -- Yes --> G[Prep school or JUCO route; talk to Eligibility Center]
  F -- No --> H[NAIA / D3 route with academic admissions]
```

## T9 · Injury

| Injury | Immediate | Recruiting |
|---|---|---|
| Concussion | Stop; medical clearance only; no early return | Tell coaches honestly; delay camps |
| Soft tissue (hamstring, groin) | Athletic trainer; return-to-sprint progression | Re-test after 6-8 wks; skip a camp if unrecoverable |
| Ligament/bone surgery | Orthopedic rehab; no testing until cleared | Update coaches; send PT progress; ask to be evaluated senior fall |
| Minor soreness | Active recovery; screen | Continue |

Never rush testing to hit a camp. Record your injury date and expected return in the tracker.

## T10 · Position change

```mermaid
flowchart TD
  A[Considering switch] --> B{My measurables above my position's thresholds?}
  B -- Yes --> C[Stay]
  B -- No --> D{Closest match: grew 2 inches or 20 lb? Or lost speed?}
  D -- Grew/gained --> E[OL, DL, TE, LB track]
  D -- Faster than position needs --> F[WR/DB/RB track]
  C --> G[Second position as backup skill]
```

Use `16-position-fit-and-moves.md` and `node tools/posfit.js` to compare positions on your numbers. Common moves: WR to DB or TE, RB to LB or DB, QB to WR or DB, TE to OL or DL, LB to DL or safety, safety to LB. Film in both; tell coaches both positions on the title card.

## T11 · Transfer HS, prep, JUCO, gap

- **Transfer high school:** only if the current school cannot give film/coaching/academics; check state eligibility rules, NCAA core course status, and recruiting exposure.
- **Prep school / post-grad year:** helps if grades or physical development are the gap; verify accreditation and NCAA acceptance.
- **JUCO:** fastest path to reset eligibility and film; apply to the right level and ensure you pick a school with a transfer track record.
- **Gap/walk-on:** only with a written plan for training, courses, and coach contact.

## T12 · Early signing vs waiting

```mermaid
flowchart TD
  A[Offer in hand near the early period] --> B{Is this my top choice?}
  B -- Yes and offer is firm --> C[Sign early]
  B -- No/Unsure --> D{Is the school pushing a deadline?}
  D -- Yes --> E{Higher-tier staff has shown interest?}
  E -- Yes --> F[Ask them for a decision timeline before the deadline]
  E -- No --> G[Visit again, talk to players, then decide]
  D -- No --> H[Wait for the February window]
```

Always confirm exact dates in `00`. Read the National Letter of Intent / signing paperwork with a parent, and ask what happens if the head coach leaves.

## T13 · Conduct incident

1. Take it down; don't argue publicly.
2. Tell your high school coach and parent.
3. If a coach asks, answer honestly, once, briefly.
4. Weekly social media audit afterwards.

## T14 · Offer withdrawn / coaching change

- Ask the coach plainly why; ask if other schools on his staff's contacts need your position.
- Re-tier your list; reactivate foundation and target schools; use Hudl and X to update.
- With a coaching change after commit: talk to the new staff within a week; ask compliance about release rights; keep other schools warm.
