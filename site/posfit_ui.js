// Position-fit card for the roadmap pages. Needs window.D1Model and window.PosFit. Mounts into #posfitCard.
(function () {
  const el = document.getElementById('posfitCard'); if (!el || !window.PosFit) return;
  const M = window.D1Model, $ = (id) => el.querySelector('#' + id);
  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const POS = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB'];
  const FIELDS = [['height', 'Height (ft-in, e.g. 6-2)', 'text'], ['weight', 'Weight (lb)', 'number'], ['forty', 'Laser 40 (s)', 'number'], ['vertical', 'Vertical (in)', 'number'],
    ['agility', '5-10-5 shuttle (s)', 'number'], ['wingspan', 'Wingspan (ft-in)', 'text'], ['throwvel', 'Throw velocity (mph, QB only)', 'number']];
  const inp = 'style="width:100%;box-sizing:border-box;padding:6px;border:1px solid var(--line);border-radius:8px;background:var(--card)"';
  el.innerHTML = '<h2>Position fit · where do I fit best, and when do I move?</h2>' +
    '<p class="note">Compares your numbers across positions with the same model as the calculator. Plan estimates: wingspan and the move rule are my planning rules, and measurements before grade 11 are only partly reliable. Film still decides.</p>' +
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">' +
    '<label class="note">Position now<select id="pf_cur" ' + inp + '><option value="">(none yet)</option>' + POS.map((p) => '<option>' + p + '</option>').join('') + '</select></label>' +
    '<label class="note">Grade<select id="pf_grade" ' + inp + '>' + [9, 10, 11, 12].map((g) => '<option>' + g + '</option>').join('') + '</select></label>' +
    '<label class="note">Test week<select id="pf_week" ' + inp + '><option value="20">Week 20 (Dec/Jan)</option><option value="36">Week 36 (April)</option><option value="47">Week 47 (June)</option></select></label>' +
    FIELDS.map((f) => '<label class="note">' + f[1] + '<input id="pf_' + f[0] + '" type="' + (f[2] === 'number' ? 'number' : 'text') + '" step="any" ' + inp + '></label>').join('') + '</div>' +
    '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" id="pf_fill">Fill from my page</button><button type="button" id="pf_go" aria-pressed="true">Compare positions</button></div>' +
    '<div id="pf_out" style="margin-top:12px"></div>';

  function read(k, fallback) { try { return JSON.parse(localStorage.getItem(k)) || fallback; } catch (e) { return fallback; } }
  function fill() {   // pull position, grade and any numbers already entered on the calculator or logged on the roadmap
    const cm = read('cm_state', null), rm = read('rm_state', null), res = read('rm_results', {});
    const st = cm || rm || {}; const set = (id, v) => { if (v !== undefined && v !== '' && v != null) $('pf_' + id).value = v; };
    if (st.pos && POS.includes(st.pos)) $('pf_cur').value = st.pos;
    if (st.grade) $('pf_grade').value = st.grade;
    const vals = {};
    if (cm && cm.values && cm.values[cm.pos]) Object.assign(vals, cm.values[cm.pos]);
    Object.keys(res).forEach((k) => { const [pos, g, w, id] = k.split('|'); if (pos === st.pos && +g === +st.grade && vals[id] == null) vals[id] = res[k]; });
    ['weight', 'forty', 'vertical', 'agility', 'throwvel'].forEach((id) => set(id, vals[id]));
    if (vals.height != null && vals.height !== '') { const h = M.parseHt(vals.height); set('height', isNaN(h) ? vals.height : M.fmtHt(h).replace("'", '-').replace('"', '')); }
  }
  function go() {
    const num = (id) => { const v = parseFloat($('pf_' + id).value); return isNaN(v) ? null : v; };
    const ht = (id) => { const v = M.parseHt($('pf_' + id).value); return isNaN(v) ? null : v; };
    const values = {}, h = ht('height'); if (h != null) values.height = h;
    ['weight', 'forty', 'vertical', 'agility', 'throwvel'].forEach((id) => { const v = num(id); if (v != null) values[id] = v; });
    const p = { grade: +$('pf_grade').value, week: +$('pf_week').value, values, height: h, wingspan: ht('wingspan'), current: $('pf_cur').value || null };
    const out = $('pf_out');
    if (Object.keys(values).length < 3) { out.innerHTML = '<div class="note">Enter at least three numbers (height, weight and a 40 are the minimum that matter).</div>'; return; }
    const r = window.PosFit.fit(p); const top = r.ranked.length ? r.ranked[0].adjusted : 1;
    const rows = r.ranked.map((x) => '<tr' + (x.pos === p.current ? ' style="font-weight:700"' : '') + '><td>' + x.pos + (x.pos === p.current ? ' (now)' : '') + '</td>' +
      '<td style="width:40%"><div style="background:var(--line);border-radius:4px"><span style="display:block;height:10px;border-radius:4px;background:var(--accent);width:' + Math.max(2, Math.round(100 * x.adjusted / top)) + '%"></span></div></td>' +
      '<td>' + (100 * x.adjusted).toFixed(1) + '%</td><td>' + x.gaps.filter((g) => g.ok).length + '/' + x.gaps.length + '</td></tr>').join('');
    const skipped = r.skippedList.length ? '<div class="note">Not scored: ' + r.skippedList.map((x) => esc(x.pos + (x.why ? ' (' + x.why + ')' : ' (too few metrics)'))).join(', ') + '. K, P and LS are chosen by kicking and snapping skill.</div>' : '';
    out.innerHTML = '<div class="note">' + (r.ape == null ? 'Add wingspan to include the length bonus.' : 'Ape index (wingspan minus height): <b>' + (r.ape >= 0 ? '+' : '') + r.ape + ' in</b>') + '</div>' +
      '<table style="width:100%;border-collapse:collapse;margin:8px 0"><thead><tr class="note" style="text-align:left"><th>Position</th><th>Fit (P(D1) from metrics)</th><th></th><th>Metrics at the D1 25th line</th></tr></thead><tbody>' + rows + '</tbody></table>' + skipped +
      '<div style="margin-top:8px;padding:10px;border-left:3px solid var(--accent);background:rgba(11,95,255,.07)"><b>' + esc(r.advice) + '</b></div>' +
      '<div class="note" style="margin-top:6px">Move rule: another position must fit 1.5x better and 1+ point better at two test weeks in a row, with 2-3 clips or practice reps at the new spot and a coach who agrees. Guide: <code>16-position-fit-and-moves.md</code>.</div>';
  }
  $('pf_fill').addEventListener('click', () => { fill(); go(); });
  $('pf_go').addEventListener('click', go);
  fill();
})();
