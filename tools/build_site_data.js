#!/usr/bin/env node
// Builds site/roadmap-data.json from weekly/*.csv + calculator/model.js (labels, units, direction).
// The page (site/index.html) loads this file. Values stay as the original CSV strings.
const fs = require('fs'), path = require('path');
const M = require('../calculator/model.js');
const { lookFor } = require('./lookfor.js');
const { acad } = require('./academics.js');
const { fuel } = require('./fuel.js');
const { mind } = require('./mind.js');
const PG = require('./phaseguide.js');
const ST = require('./stats.js');
const RC = require('./recruit.js');
const DY = require('./daily.js');
const TR = require('./skilltrain.js');
const { fitWeek } = require('./fitweek.js');
const XW = require('./extrawork.js');
const root = path.join(__dirname, '..');
function splitCSV(line) { const o = []; let c = '', q = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (ch === '"') { if (q && line[i + 1] === '"') { c += '"'; i++; } else q = !q; } else if (ch === ',' && !q) { o.push(c); c = ''; } else c += ch; } o.push(c); return o; }
const SHORT = { height: 'Height', weight: 'Weight', forty: '40-yd', vertical: 'Vertical', agility: '5-10-5', bench: 'Bench', throwvel: 'Velocity', fgrange: 'FG range', fgpct: 'FG %', touchback: 'Touchbacks', puntdist: 'Punt dist', hang: 'Hang time', optime: 'Op time', snaptime: 'Snap time', snapacc: 'Accuracy' };
const KEY = { QB: ['throwvel', 'forty'], RB: ['forty', 'vertical'], WR: ['forty', 'vertical'], TE: ['weight', 'forty'], OL: ['weight', 'forty'], DL: ['weight', 'forty'], LB: ['forty', 'vertical'], DB: ['forty', 'vertical'], K: ['fgrange', 'fgpct'], P: ['puntdist', 'hang'], LS: ['snaptime', 'snapacc'] };
const out = { generated: 'tools/build_site_data.js', cols: ['peer', 'floor', 'p25', 'target', 'p75', 'stretch', 'p4'], phaseGuide: {
  'In-season': 'Lift heavy 2x/week with low reps (2-4). Practice is your speed work. Film-grade each game on Monday. Send a mid-season cutup after game 3-4. Recruiting emails 15 minutes on Wednesdays.',
  'Base block': 'Mobility 15 min/day, tempo runs, technique. 3-4 lifts a week at 8-12 reps with tempo eccentrics and single-leg work. Two acceleration sessions a week at 10-20 m.',
  'Build block': 'Strength and power: 3 lifts a week at 4-6 reps (hang cleans, trap-bar deadlift, RDL, hip thrust). Sprints to 30 m twice a week. Position-specific intervals. Track season.',
  'Peak block': 'Max power and camp readiness: 3 lifts a week at 2-5 reps with jumps and contrast sets. Flying 20s and 5-10-5 work. Camp simulation days. Deload the week before camps.' }, pos: {} };
const seenDays = {};
Object.keys(M.POSITIONS).forEach((pos) => {
  const L = fs.readFileSync(path.join(root, 'weekly', pos + '.csv'), 'utf8').split('\n').filter(Boolean);
  const h = splitCSV(L[0]); const metrics = M.POSITIONS[pos].metrics;
  const ix = (n) => h.indexOf(n);
  const rows = L.slice(1).map((l) => {
    const c = splitCSV(l);
    const r = [+c[ix('grade')], +c[ix('week')], c[ix('week_of')], c[ix('phase')], c[ix('test_week')] ? 1 : 0, c[ix('deload')] ? 1 : 0, c[ix('action')]];
    metrics.forEach((m) => ['age_peer_avg', 'd1_floor_p10', 'd1_p25', 'd1_target_p50', 'd1_p75', 'd1_stretch_p90', 'p4_target'].forEach((k) => r.push(m.id === 'height' ? String(M.parseHt(c[ix(m.id + '_' + k)])) : c[ix(m.id + '_' + k)])));
    if (!seenDays[r[0] + '|' + r[1]]) seenDays[r[0] + '|' + r[1]] = DY.daily(r[0], r[1], r[3], r[4], r[5]);
    r.push(acad(r[0], r[1]));
    const wi = metrics.findIndex((m) => m.id === 'weight');
    r.push(fuel(pos, r[0], r[1], r[3], r[4], r[5], wi >= 0 ? r[7 + wi * 7 + 3] : ''));
    r.push(mind(r[0], r[1], r[3], r[4], r[5]));
    r.push(lookFor(pos, r[0], r[1], r[2], r[3], r[4], r[5], r[6]));
    return r;
  });
  const phaseGuide = {}; PG.KEYS.forEach((k) => { phaseGuide[k] = PG.guide(pos, k); });
  const recruit = {}; rows.forEach((r) => { recruit[r[0] + '|' + r[1]] = RC.recruit(pos, r[0], r[1]); });
  const train = {}; rows.forEach((r) => { train[r[0] + '|' + r[1]] = TR.train(pos, r[0], r[1], r[3], r[4], r[5]); });
  const fit = {}; rows.forEach((r) => { fit[r[0] + '|' + r[1]] = fitWeek(pos, r[0], r[1], r[3], r[4], r[5]); });
  const extra = {}, lower = {}; rows.forEach((r) => { extra[r[0] + '|' + r[1]] = XW.extra(pos, r[0], r[1], r[3], r[4], r[5]); lower[r[0] + '|' + r[1]] = XW.lower(pos, r[0], r[1], r[3], r[4], r[5]); });
  const stat = {}; rows.forEach((r) => { stat[r[0] + '|' + r[1]] = ST.statLines(pos, r[0], r[1]); });
  out.pos[pos] = { extra, lower, train, fit, recruit, stat, statDefs: ST.pageDefs(pos), phaseGuide, name: M.POSITIONS[pos].name, key: KEY[pos], metrics: metrics.map((m) => ({ id: m.id, label: m.label, short: SHORT[m.id], unit: m.unit, dir: m.dir })), rows };
});
out.days = seenDays;
// String table: every repeated text line is stored once; pages expand it after loading (see decodeRoadmap in the pages).
const S = [], ixm = new Map(); const sid = (t) => { let i = ixm.get(t); if (i === undefined) { i = S.length; S.push(t); ixm.set(t, i); } return i; };
Object.keys(out.pos).forEach((pos) => {
  const P = out.pos[pos];
  P.rows.forEach((r) => { for (let n = 1; n <= 4; n++) r[r.length - n] = r[r.length - n].map(sid); });
  ['stat', 'recruit', 'train', 'fit', 'extra', 'lower'].forEach((k) => Object.keys(P[k]).forEach((key) => { P[k][key] = P[k][key].map(sid); }));
});
Object.keys(out.days).forEach((key) => { out.days[key] = out.days[key].map(sid); });
out.S = S; out.enc = 1;
fs.writeFileSync(path.join(root, 'site', 'roadmap-data.json'), JSON.stringify(out));
console.log('site/roadmap-data.json', fs.statSync(path.join(root, 'site', 'roadmap-data.json')).size, 'bytes');
