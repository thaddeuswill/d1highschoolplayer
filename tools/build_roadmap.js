#!/usr/bin/env node
// Builds ROADMAP.md and roadmap/<POS>.md from weekly/<POS>.csv (+ units/labels from calculator/model.js).
// Run: node tools/build_roadmap.js   then verify: python3 roadmap/verify_roadmap.py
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
fs.mkdirSync(path.join(root, 'roadmap'), { recursive: true });

function splitCSV(line) { const o = []; let c = '', q = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (ch === '"') { if (q && line[i + 1] === '"') { c += '"'; i++; } else q = !q; } else if (ch === ',' && !q) { o.push(c); c = ''; } else c += ch; } o.push(c); return o; }
function readCSV(f) { const L = fs.readFileSync(f, 'utf8').split('\n').filter(Boolean); const h = splitCSV(L[0]); return { h, rows: L.slice(1).map((l) => splitCSV(l)) }; }

const SHORT = { height: 'Ht', weight: 'Wt', forty: '40', vertical: 'Vert', agility: '5-10-5', bench: 'Bench', throwvel: 'Velo', fgrange: 'FG range', fgpct: 'FG%', touchback: 'TB%', puntdist: 'Punt', hang: 'Hang', optime: 'Op time', snaptime: 'Snap', snapacc: 'Acc%' };
const KEY = { QB: ['throwvel', 'forty'], RB: ['forty', 'vertical'], WR: ['forty', 'vertical'], TE: ['weight', 'forty'], OL: ['weight', 'forty'], DL: ['weight', 'forty'], LB: ['forty', 'vertical'], DB: ['forty', 'vertical'], K: ['fgrange', 'fgpct'], P: ['puntdist', 'hang'], LS: ['snaptime', 'snapacc'] };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dlabel = (mmdd) => { const [m, d] = mmdd.split('-'); return MONTHS[+m - 1] + ' ' + +d; };
const esc = (s) => String(s).replace(/\|/g, '\\|');
const PHASE_GUIDE = {
  'In-season': 'Lift heavy 2x/week with low reps (2-4); practice is your speed work; film grade each game on Monday; send a mid-season cutup after game 3-4; recruiting emails 15 min on Wednesdays. *(from `02` block D and `04`)*',
  'Base block': 'Mobility 15 min/day, tempo runs, technique, 3-4 lifts/week at 8-12 reps with tempo eccentrics and single-leg work; 2 acceleration sessions/week at 10-20 m. *(from `02` block A)*',
  'Build block': 'Strength and power: 3 lifts/week at 4-6 reps (hang cleans, trap-bar deadlift, RDL, hip thrust); sprints to 30 m twice a week; position-specific intervals; track season. *(from `02` block B)*',
  'Peak block': 'Max power and camp readiness: 3 lifts/week at 2-5 reps with jumps and contrast sets; flying 20s and 5-10-5 work; camp simulation days; deload the week before camps. *(from `02` block C)*',
};
const guideFor = (phase) => PHASE_GUIDE[Object.keys(PHASE_GUIDE).find((k) => phase.startsWith(k))];

const POS = Object.keys(M.POSITIONS);
const summary = [];
POS.forEach((pos) => {
  const { h, rows } = readCSV(path.join(root, 'weekly', pos + '.csv'));
  const ix = (n) => h.indexOf(n);
  const metrics = M.POSITIONS[pos].metrics;
  const g = (r, n) => r[ix(n)];
  let md = `# ${pos} · ${M.POSITIONS[pos].name}: Week-by-Week Roadmap\n\n`;
  md += `Generated from \`weekly/${pos}.csv\` (208 weeks). Scouting and technique detail is in \`positions/${pos === 'K' || pos === 'P' || pos === 'LS' ? 'K-P-LS' : pos}.md\`. The numbers are **model estimates** (see \`10-calculator-and-honest-odds.md\`): use them as a pace chart, not a verdict.\n\n`;
  md += '## How to read this\n\n';
  md += '- **Week 1 = first week of August** (school-year start); dates are the Monday of that week on the 2026-27 calendar.\n';
  md += '- **Ranges are for athletes who go on to sign D1 (FBS or FCS)** at that grade and week. **Floor** = the worst 10% (lowest acceptable); **Target** = median; **Stretch** = best 10%. For timed events a *lower* number is better, so the floor is the *slowest* acceptable time.\n';
  md += '- **Test weeks** (20, 36, 47) use laser timing and the same surface, shoes and time of day. **Deload weeks** are reduced volume.\n';
  md += '- **Height is in feet and inches** (for example 6\'1.5"); every other length (vertical, 40 time, etc.) keeps its own unit. The calculator accepts 6\'1.5", 6-1 or 73.5 (inches).\n';
  md += '- Two consecutive results **below the floor** means: check health and sleep first, then `06` T4 and the calculator levers.\n\n';
  md += '| Metric | Unit | Better is | Pace line key |\n|---|---|---|---|\n';
  metrics.forEach((m) => { md += `| ${m.label} | ${m.unit} | ${m.dir > 0 ? 'higher' : 'lower'} | ${SHORT[m.id]} |\n`; });
  md += '\nPace shown on weekly lines: ' + KEY[pos].map((id) => SHORT[id]).join(' and ') + ' (the median for athletes who go on to D1 that week).\n\n';

  for (let grade = 9; grade <= 12; grade++) {
    const gr = rows.filter((r) => +g(r, 'grade') === grade);
    md += `## Grade ${grade}\n\n`;
    // test scorecard
    md += `### Grade ${grade} test-week scorecard\n\n| Week | Date | Metric | Age-peer avg | Floor (worst OK) | 25th | **Target** | 75th | Stretch | Power-4 target | My result |\n|---|---|---|---|---|---|---|---|---|---|---|\n`;
    gr.filter((r) => g(r, 'test_week')).forEach((r) => {
      metrics.forEach((m) => {
        md += `| ${g(r, 'week')} | ${dlabel(g(r, 'week_of'))} | ${m.label} (${m.unit}) | ${g(r, m.id + '_age_peer_avg')} | ${g(r, m.id + '_d1_floor_p10')} | ${g(r, m.id + '_d1_p25')} | **${g(r, m.id + '_d1_target_p50')}** | ${g(r, m.id + '_d1_p75')} | ${g(r, m.id + '_d1_stretch_p90')} | ${g(r, m.id + '_p4_target')} | |\n`;
      });
    });
    md += '\n';
    // checklist by phase
    const pace = (r) => KEY[pos].map((id) => `${SHORT[id]} ${g(r, id + '_d1_target_p50')}`).join(' · ');
    const phases = []; gr.forEach((r) => { const p = g(r, 'phase'); if (!phases.length || phases[phases.length - 1].name !== p) phases.push({ name: p, rows: [] }); phases[phases.length - 1].rows.push(r); });
    phases.forEach((ph) => {
      const w0 = g(ph.rows[0], 'week'), w1 = g(ph.rows[ph.rows.length - 1], 'week');
      md += `### Grade ${grade} · ${ph.name} · weeks ${w0}-${w1}\n\n**Focus:** ${PG.guide(pos, PG.phaseKeyOf(ph.name))} *(position lifting is a plan rule, see 02)*\n\n`;
      ph.rows.forEach((r) => {
        const tags = [g(r, 'test_week') ? 'TEST' : '', g(r, 'deload') ? 'DELOAD' : ''].filter(Boolean);
        md += `- [ ] **Wk ${g(r, 'week')} · ${dlabel(g(r, 'week_of'))}**${tags.length ? ' · [' + tags.join(' + ') + ']' : ''} · pace: ${pace(r)}\n`;
        if (g(r, 'action')) g(r, 'action').split(' | ').forEach((a) => { md += `  - [ ] ${a}\n`; });
        acad(+g(r, 'grade'), +g(r, 'week')).forEach((t) => { md += `  - *Grades & tutor:* ${t}\n`; });
        fuel(pos, +g(r, 'grade'), +g(r, 'week'), g(r, 'phase'), !!g(r, 'test_week'), !!g(r, 'deload'), g(r, 'weight_d1_target_p50') || '').forEach((t) => { md += `  - *Trainer & food:* ${t}\n`; });
        mind(+g(r, 'grade'), +g(r, 'week'), g(r, 'phase'), !!g(r, 'test_week'), !!g(r, 'deload')).forEach((t) => { md += `  - *Sleep & mind:* ${t}\n`; });
        XW.extra(pos, +g(r, 'grade'), +g(r, 'week'), g(r, 'phase'), !!g(r, 'test_week'), !!g(r, 'deload')).forEach((t) => { md += `  - *Extra work:* ${t}\n`; });
        XW.lower(pos, +g(r, 'grade'), +g(r, 'week'), g(r, 'phase'), !!g(r, 'test_week'), !!g(r, 'deload')).forEach((t) => { md += `  - *Lower week:* ${t}\n`; });
        TR.train(pos, +g(r, 'grade'), +g(r, 'week'), g(r, 'phase'), !!g(r, 'test_week'), !!g(r, 'deload')).forEach((t) => { md += `  - *Skill training:* ${t}\n`; });
        fitWeek(pos, +g(r, 'grade'), +g(r, 'week'), g(r, 'phase'), !!g(r, 'test_week'), !!g(r, 'deload')).forEach((t) => { md += `  - *Position fit:* ${t}\n`; });
        ST.statLines(pos, +g(r, 'grade'), +g(r, 'week')).forEach((t) => { md += `  - *Stats & pace:* ${t}\n`; });
        DY.daily(+g(r, 'grade'), +g(r, 'week'), g(r, 'phase'), !!g(r, 'test_week'), !!g(r, 'deload')).forEach((t) => { md += `  - *Day by day:* ${t}\n`; });
        RC.recruit(pos, +g(r, 'grade'), +g(r, 'week')).forEach((t) => { md += `  - *Contacts & film:* ${t}\n`; });
        lookFor(pos, +g(r, 'grade'), +g(r, 'week'), g(r, 'week_of'), g(r, 'phase'), !!g(r, 'test_week'), !!g(r, 'deload'), g(r, 'action')).forEach((t) => { md += `  - *Look for:* ${t}\n`; });
      });
      md += '\n';
    });
    // full detail
    md += `<details><summary>Full data: grade ${grade}, all 52 weeks, every column from <code>weekly/${pos}.csv</code></summary>\n\n`;
    md += '| ' + h.join(' | ') + ' |\n|' + h.map(() => '---').join('|') + '|\n';
    gr.forEach((r) => { md += '| ' + r.map(esc).join(' | ') + ' |\n'; });
    md += '\n</details>\n\n';
  }
  fs.writeFileSync(path.join(root, 'roadmap', pos + '.md'), md);
  const sr = rows.find((r) => g(r, 'grade') === '12' && g(r, 'week') === '1');
  summary.push({ pos, cells: metrics.map((m) => `${SHORT[m.id]} ${g(sr, m.id + '_d1_floor_p10')} / **${g(sr, m.id + '_d1_target_p50')}** / ${g(sr, m.id + '_d1_stretch_p90')}`) });
});

// ROADMAP.md
let r = '# D1 Football Roadmap: Week by Week\n\n';
r += 'One guide per position. Each has, for every grade (9-12): a test-week scorecard to fill in, a phase-by-phase weekly checklist with pace targets, and a collapsible table of every number. All data comes from `weekly/<POS>.csv`; numbers are **model estimates** (`10-calculator-and-honest-odds.md`). No plan guarantees an offer: the odds are in `08-probabilities.md`.\n\n';
r += '## Pick your position\n\n| Position | Guide | Metrics tracked |\n|---|---|---|\n';
POS.forEach((p) => { r += `| ${M.POSITIONS[p].name} | [roadmap/${p}.md](roadmap/${p}.md) | ${M.POSITIONS[p].metrics.map((m) => m.label).join(', ')} |\n`; });
r += '\n## The year at a glance (same for every position)\n\nWeek 1 = first week of August. Dates are the 2026-27 calendar.\n\n| Phase | Weeks | Dates | Main job |\n|---|---|---|---|\n';
r += '| In-season | 1-16 | Aug 3 - Nov 22 | Play, film, mid-season cutup, outreach emails |\n| Base block | 17-26 | Nov 23 - Jan 31 | Mobility, tempo, technique; **test week 20**; signing window (seniors) |\n| Build block | 27-44 | Feb 1 - Jun 6 | Strength + speed; **test week 36**; spring evaluation; camp registration |\n| Peak block | 45-52 | Jun 7 - Aug 1 | Deload, camps, **test week 47**, verified numbers |\n\n';
r += 'Camps and where else to spend the money: `11-camps-and-resources.md` (with the camp worth-it check on the combined page). Every weekly line has a **Day by day** block with exact dates.\n\n';
r += '**Test weeks:** 20 (mid-Dec), 36 (early Apr), 47 (late Jun). **Deload weeks:** every 5th week from week 25 (25, 30, 35, 40, 45, 50) except test weeks.\n\n';
r += '**Recruiting milestones by week** (all in each position guide): wk 1 update film bio and confirm NCAA cores; wk 10 mid-season cutup; wk 16 season highlight + 2 full games; wk 18 early signing window (seniors); wk 19 send full-season tape (grades 10-11); wk 35 request final athletics certification (seniors, Apr 1); wk 38 register for summer camps; wk 46 camp window, thank-you within 24 hours.\n\n';
r += '## Senior-year gate numbers (grade 12, week 1): worst OK / **target** / stretch\n\nFor athletes who go on to sign D1. Compare with `calculator/index.html`.\n\n| Position | Metrics (see each guide for units) |\n|---|---|\n';
summary.forEach((s) => { r += `| ${s.pos} | ${s.cells.join(' · ')} |\n`; });
r += '\n## How to use it\n\n1. Open your position guide and find your grade.\n2. Each week, tick the checklist lines. On test weeks, write your result in the scorecard.\n3. After each test, enter the numbers in the calculator and update `trackers/testing.csv`.\n4. Below the floor twice in a row: see "How to read this" in your guide.\n\n';
r += '## Rebuild and verify\n\n```bash\nnode tools/gen_weekly.js && node tools/build_roadmap.js && python3 roadmap/verify_roadmap.py\n```\n';
fs.writeFileSync(path.join(root, 'ROADMAP.md'), r);
console.log('wrote ROADMAP.md and', POS.length, 'guides');
