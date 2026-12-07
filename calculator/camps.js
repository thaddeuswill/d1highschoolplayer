// Camp worth-it check. UMD: window.CampCheck / module.exports.
// ALL weights are PLAN RULES (assumption D). There is no measured data on how much a camp raises the chance of an offer.
// Evidence used: single-program prospect days with that program's staff evaluating are the most direct route; showcases are
// only worth it when a program you want is attending; coaches mostly look at rising seniors and invited players (see 11-camps).
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.CampCheck = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  const TYPES = {
    prospect: { label: 'Single-school prospect day / ID camp (that program\'s staff runs it)', pts: 3 },
    position: { label: 'Position-specific camp with college coaches (QB, OL/DL, K/P/LS, skill)', pts: 3 },
    multi: { label: 'Multi-school regional camp or combine with college staffs present', pts: 2 },
    team: { label: 'High-school team camp at a college (your team attends)', pts: 1 },
    showcase: { label: 'Third-party showcase or "elite" camp', pts: 0 },
    skill: { label: 'Skill / mechanics camp or clinic (passing, WR, blocking footwork, tackling): for improving, not for exposure', pts: 0 },
    seven: { label: '7-on-7 tournament', pts: -1 },
  };
  function evaluateSkill(i) {
    const R = [], ask = [], inst = []; let s = 0;
    const add = (pts, txt) => { s += pts; R.push(txt + ' (' + (pts >= 0 ? '+' : '') + pts + ')'); };
    add(i.coaches ? 2 : -1, i.coaches ? 'Coaches have a real track record (college, pro or proven high-school/position coaches)' : 'Coach credentials are unclear');
    add(i.ratio ? 2 : -1, i.ratio ? 'Small groups with many reps per athlete' : 'Large groups, few reps each');
    add(i.feedback ? 1 : 0, i.feedback ? 'You get video or written feedback to take home' : 'No take-home feedback');
    add(i.fixes ? 2 : -1, i.fixes ? 'It fixes a specific weakness you found in film or testing' : 'No named weakness: you would be paying for generic reps');
    if (i.promises) add(-5, 'Promises offers or recruiting exposure: a red flag (115)');
    const c = +i.cost || 0; add(c <= 200 ? 0 : c <= 400 ? -1 : c <= 800 ? -2 : -3, 'Total cost $' + c);
    add(i.grade === 12 ? -1 : 0, 'Grade ' + i.grade + (i.grade === 12 ? ': little time left to use the changes' : ': time to turn the changes into habits'));
    const verdict = s >= 5 ? 'GO' : s >= 2 ? 'MAYBE' : 'SKIP';
    ask.push('Who coaches each group, what is their background, and what is the athlete-to-coach ratio?');
    ask.push('Can I see sample video or written feedback from a past camper at my position?');
    ask.push('For tackling or blocking: how much live contact, and what is the injury policy? Look for head-out-of-the-play tackling and limited full-speed contact (36, 56)');
    ask.push('What is the refund policy, and does anything depend on a recruiting promise? (it should not)');
    if (verdict !== 'GO') { inst.push('Ask your trainer or school position coach to run the same drills for free and film your reps before and after'); inst.push('Watch college and high-school film of the technique, then drill it 15 minutes three times a week'); inst.push('Book one session with a position coach instead of a full camp'); }
    return { score: s, verdict, reasons: R, ask, instead: inst, thresholds: 'Skill camp: 5+ go, 2-4 maybe, under 2 skip' };
  }
  function evaluate(i) {
    if (i.type === 'skill') return evaluateSkill(i);
    const R = [], ask = [], inst = []; let s = 0;
    const T = TYPES[i.type] || TYPES.showcase; s += T.pts; R.push(`Type: ${T.label} (${T.pts >= 0 ? '+' : ''}${T.pts})`);
    const tier = { target: 2, foundation: 2, reach: 0, none: -2 }[i.tier]; s += tier;
    R.push(`School tier: ${i.tier === 'none' ? 'not on your list (-2)' : i.tier + ' (' + (tier >= 0 ? '+' : '') + tier + ')'}`);
    const inv = { invite: 3, replied: 2, open: 0 }[i.invite]; s += inv;
    R.push(`Invitation: ${{ invite: 'personal invite from the position coach (+3)', replied: 'coach has replied to you but no invite (+2)', open: 'open registration, no contact (0)' }[i.invite]}`);
    const st = { hosting: 2, attending: 2, unknown: 0, none: -3 }[i.staff]; s += st;
    R.push(`Staff on the field: ${{ hosting: 'the school hosting it coaches your position (+2)', attending: 'named staffs for your position are listed (+2)', unknown: 'unknown (0)', none: 'no college coaches (-3)' }[i.staff]}`);
    const rd = i.ready ? 1 : -2; s += rd; R.push(i.ready ? 'Verified numbers and film are ready (+1)' : 'Numbers or film not ready: improve those first (-2)');
    const gr = { 9: -2, 10: 0, 11: 1, 12: -1 }[i.grade]; s += gr;
    R.push(`Grade ${i.grade}: ${{ 9: 'coaches rarely evaluate freshmen at camps, go to learn only (-2)', 10: 'first camp summer (0)', 11: 'main evaluation year (+1)', 12: 'staffs mostly look at rising seniors, check the school\'s rule on senior prospects (-1)' }[i.grade]}`);
    const c = +i.cost || 0; const cp = c <= 300 ? 0 : c <= 600 ? -1 : c <= 1000 ? -2 : -3; const cpa = i.invite === 'invite' ? Math.max(cp, -1) : cp; s += cpa;
    R.push(`Total cost $${c} (camp, travel, lodging, time): ${cpa} ${cpa < 0 ? '(' + (i.invite === 'invite' ? 'softened by a personal invite' : 'expensive for the access') + ')' : ''}`);
    const verdict = s >= 7 ? 'GO' : s >= 4 ? 'MAYBE' : 'SKIP';
    ask.push('Which coaches from my position group will be on the field, and can I get the staff list in writing?');
    ask.push('How many athletes attend, and how many reps per player at my position?');
    ask.push('Is testing laser-timed and verified, and do I get the results in writing?');
    ask.push('What is the refund or deposit policy, and does attending change anything for my evaluation?');
    if (verdict !== 'GO') {
      inst.push('Email the position coach first: send film, verified numbers and one specific question about being evaluated; wait 2 weeks before paying');
      inst.push('Cheaper verified numbers: school laser timing, a state track meet or a college testing day (04)');
      inst.push('Better film: a second camera angle, a cut-up and two full games (04); this is cheaper than a camp and every coach sees it');
      inst.push('Unofficial visit or junior day at a school that has replied; it costs travel only and puts you in front of the staff (05)');
    }
    return { score: s, verdict, reasons: R, ask, instead: inst };
  }
  return { TYPES, evaluate };
});
