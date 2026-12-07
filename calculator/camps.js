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
    seven: { label: '7-on-7 tournament', pts: -1 },
  };
  function evaluate(i) {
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
