// Weekly game stats and season pace, per position. ALL targets are planning assumptions (confidence D): there is no primary
// source for "stats of future D1 recruits". Calibrate against your target schools' real recruits (MaxPreps profiles) and your team's scheme.
// Model: a full-time varsity starter plays 10 games in weeks 5-14 (assumption). Sum stats scale by grade share of varsity role
// (g9 .50, g10 .75, g11 .95, g12 1.0); rate stats do not scale. Floor/stretch: sums -30%/+30% (lower-is-better: +40%/-50%), rates -10%/+10%.
const GAMES = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
const SCALE = { 9: 0.5, 10: 0.75, 11: 0.95, 12: 1 };
const s = (id, label, unit, pg, o) => Object.assign({ id, label, unit, kind: 'sum', dir: 1, pg, dec: 1 }, o);
const r = (id, label, unit, pg, o) => Object.assign({ id, label, unit, kind: 'rate', dir: 1, pg, dec: 1 }, o);
const DEFS = {
  QB: [s('payd', 'Passing yards', 'yd', 210, { dec: 0 }), s('patd', 'Passing TD', 'TD', 2.0), r('cmp', 'Completion %', '%', 62, { dec: 0, cap: 100 }), s('int', 'Interceptions thrown', 'INT', 0.7, { dir: -1 }), s('ruyd', 'Rushing yards', 'yd', 25, { dec: 0 })],
  RB: [s('ruyd', 'Rushing yards', 'yd', 110, { dec: 0 }), s('rutd', 'Rushing TD', 'TD', 1.2), r('ypc', 'Yards per carry', 'yd', 6.5), s('reyd', 'Receiving yards', 'yd', 20, { dec: 0 })],
  WR: [s('rec', 'Receptions', 'rec', 5), s('reyd', 'Receiving yards', 'yd', 80, { dec: 0 }), s('retd', 'Receiving TD', 'TD', 0.8), r('ypr', 'Yards per catch', 'yd', 16)],
  TE: [s('rec', 'Receptions', 'rec', 3), s('reyd', 'Receiving yards', 'yd', 40, { dec: 0 }), s('retd', 'Receiving TD', 'TD', 0.4), s('pancake', 'Pancake or knockdown blocks', 'blk', 2)],
  OL: [s('pancake', 'Pancake or knockdown blocks', 'blk', 3), s('sackal', 'Sacks allowed', 'sack', 0.2, { dir: -1 }), s('pen', 'Penalties', 'pen', 0.3, { dir: -1 }), r('assign', 'Assignment grade (film)', '%', 85, { dec: 0, cap: 100 })],
  DL: [s('tkl', 'Tackles', 'tkl', 5), s('tfl', 'Tackles for loss', 'TFL', 1.0), s('sack', 'Sacks', 'sack', 0.6), s('pres', 'QB pressures', 'prs', 2.0)],
  LB: [s('tkl', 'Tackles', 'tkl', 9), s('tfl', 'Tackles for loss', 'TFL', 1.2), s('sack', 'Sacks', 'sack', 0.4), s('pbu', 'Pass breakups + interceptions', 'plays', 0.4)],
  DB: [s('tkl', 'Tackles', 'tkl', 4), s('pbu', 'Pass breakups', 'PBU', 1.0), s('int', 'Interceptions', 'INT', 0.3), s('pen', 'Penalties', 'pen', 0.3, { dir: -1 })],
  K: [s('fgm', 'Field goals made', 'FG', 1.0), r('fgpct', 'Field-goal %', '%', 75, { dec: 0, cap: 100 }), r('pat', 'Extra-point %', '%', 95, { dec: 0, cap: 100 }), r('tb', 'Kickoff touchback %', '%', 60, { dec: 0, cap: 100 })],
  P: [r('avg', 'Punt average', 'yd', 40), r('net', 'Net punt average', 'yd', 36), r('in20', 'Punts inside the 20', '%', 35, { dec: 0, cap: 100 }), s('blk', 'Punts blocked', 'blk', 0, { dir: -1, fl: 0.1 })],
  LS: [s('bad', 'Bad snaps', 'bad', 0, { dir: -1, fl: 0.1 }), r('acc', 'Snap accuracy', '%', 99, { dec: 1, cap: 100, fl: 97 }), s('tkl', 'Coverage tackles', 'tkl', 0.3)],
};
function levels(d, grade) {
  const k = d.kind === 'sum' ? SCALE[grade] : 1; const t = d.pg * k;
  let fl, st;
  if (d.fl !== undefined) { fl = d.fl * (d.kind === 'sum' ? k : 1); st = d.dir < 0 ? 0 : Math.min(d.cap || 1e9, t * 1.1); }
  else if (d.kind === 'sum') { fl = d.dir > 0 ? t * 0.7 : t * 1.4; st = d.dir > 0 ? t * 1.3 : t * 0.5; }
  else { fl = d.dir > 0 ? t * 0.9 : t * 1.1; st = Math.min(d.cap || 1e9, d.dir > 0 ? t * 1.1 : t * 0.9); }
  return { fl, t, st };
}
const f = (x, d) => (+x.toFixed(d.dec === 0 ? 0 : d.dec)).toString();
function statLines(pos, grade, week) {
  const D = DEFS[pos], g = GAMES.indexOf(week) + 1, o = [];
  const sc = SCALE[grade];
  if (g) {
    o.push(`Game ${g} of ${GAMES.length} this week (planning assumption: ${GAMES.length} games in weeks ${GAMES[0]}-${GAMES[GAMES.length - 1]}). Targets are for a full-time varsity starter, scaled to ${Math.round(sc * 100)}% for totals in grade ${grade}; rates are not scaled`);
    D.forEach((d) => {
      const L = levels(d, grade), u = d.unit;
      if (d.kind === 'sum') o.push(`${d.label}: this game ${f(L.t, d)} (${d.dir > 0 ? 'floor' : 'worst OK'} ${f(L.fl, d)}, stretch ${f(L.st, d)}); season pace after game ${g}: ${f(L.t * g, d)} ${u} (${d.dir > 0 ? 'floor' : 'worst OK'} ${f(L.fl * g, d)}, stretch ${f(L.st * g, d)})`);
      else o.push(`${d.label}: hold near ${f(L.t, d)}${u === '%' ? '%' : ' ' + u} each game (${d.dir > 0 ? 'floor' : 'worst OK'} ${f(L.fl, d)}, stretch ${f(L.st, d)}); the season average should stay there`);
    });
    if (g === 1) o.push('If the team throws or runs less than usual, judge per-attempt or per-snap numbers (yards per carry, completion %, tackles per snap) instead of totals; coaches do the same');
  } else if (week >= 15 && week <= 16) {
    o.push('Playoff or bonus game weeks: add the game to the season totals and keep per-game targets the same; the pace line does not extend past the 10-game total');
    o.push('Season totals so far feed the highlight tape (week 16) and the next outreach email');
  } else if (week >= 3 && week <= 4) {
    o.push('Pre-season: game 1 is coming. Make sure the stat sheet or GameChanger / MaxPreps entry is set up so every game is counted, and verify the stats the school reports');
  } else {
    const ng = Math.min(12, grade + 1);
    if (grade < 12) o.push(`No game this week. Next season's targets (grade ${ng}, 10 games): ` + D.map((d) => { const L = levels(d, ng); return d.kind === 'sum' ? `${d.label} ${f(L.t * GAMES.length, d)}` : `${d.label} ${f(L.t, d)}${d.unit === '%' ? '%' : ' ' + d.unit}`; }).join('; '));
    else o.push('No game this week. College stats are a new scale: keep the senior-season totals and film on the profile and confirm the final stat line is accurate on every site');
  }
  return o;
}
function pageDefs(pos) {
  return { games: GAMES, scale: SCALE, defs: DEFS[pos].map((d) => { const o = { id: d.id, label: d.label, unit: d.unit, kind: d.kind, dir: d.dir, dec: d.dec, lv: {} }; [9, 10, 11, 12].forEach((g) => { const L = levels(d, g); o.lv[g] = [+L.fl.toFixed(3), +L.t.toFixed(3), +L.st.toFixed(3)]; }); return o; }) };
}
module.exports = { statLines, pageDefs, DEFS, GAMES };
