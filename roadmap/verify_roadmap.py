#!/usr/bin/env python3
"""Verify every row/value of weekly/<POS>.csv is accounted for in roadmap/<POS>.md.

Checks per position:
  1. Full-data tables: all 208 rows x all columns match the CSV exactly (string equality).
  2. Checklist coverage: every week 1-52 of every grade appears exactly once as 'Wk N' or 'Wks a-b'.
  3. Flags: each TEST / DELOAD week is tagged on exactly the right checklist line.
  4. Actions: every action piece from the CSV appears as a checkbox under the right week.
  5. Scorecard: every test-week metric row carries the CSV floor/p25/target/p75/stretch/p4/peer values.
Exit code 1 on any failure.
"""
import csv, glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
SITE = json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site', 'roadmap-data.json')))
if SITE.get('enc'):
    _S = SITE['S']
    for _p in SITE['pos'].values():
        for _r in _p['rows']:
            for _n in range(1, 5): _r[-_n] = [_S[i] for i in _r[-_n]]
        for _m in ('stat', 'recruit', 'train', 'fit', 'extra', 'lower'):
            for _k in _p[_m]: _p[_m][_k] = [_S[i] for i in _p[_m][_k]]
    for _k in SITE['days']: SITE['days'][_k] = [_S[i] for i in SITE['days'][_k]]

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = []
def fail(msg): fails.append(msg)

def split_row(line):
    # split a markdown table row on unescaped pipes
    cells, cur, i = [], '', 0
    line = line.strip()
    assert line.startswith('|') and line.endswith('|'), line[:60]
    body = line[1:-1]
    while i < len(body):
        if body[i] == '\\' and i + 1 < len(body) and body[i + 1] == '|':
            cur += '|'; i += 2; continue
        if body[i] == '|':
            cells.append(cur.strip()); cur = ''; i += 1; continue
        cur += body[i]; i += 1
    cells.append(cur.strip())
    return cells

total_rows = total_cells = 0
for f in sorted(glob.glob(os.path.join(ROOT, 'weekly', '*.csv'))):
    pos = os.path.basename(f)[:-4]
    rows = list(csv.DictReader(open(f)))
    header = list(rows[0].keys())
    md_path = os.path.join(ROOT, 'roadmap', pos + '.md')
    if not os.path.exists(md_path):
        fail(f'{pos}: roadmap/{pos}.md missing'); continue
    md = open(md_path).read()

    # 1. full-data tables
    detail_rows = []
    for block in re.findall(r'<details>.*?</details>', md, flags=re.S):
        lines = [l for l in block.split('\n') if l.startswith('|')]
        if not lines: continue
        hdr = split_row(lines[0])
        if hdr != header: fail(f'{pos}: detail header differs'); continue
        for l in lines[2:]: detail_rows.append(split_row(l))
    if len(detail_rows) != len(rows): fail(f'{pos}: detail rows {len(detail_rows)} != csv rows {len(rows)}')
    for r, d in zip(rows, detail_rows):
        for k, c in zip(header, d):
            total_cells += 1
            if r[k] != c: fail(f'{pos}: grade {r["grade"]} wk {r["week"]} col {k}: csv {r[k]!r} != md {c!r}')
    total_rows += len(rows)

    # split md into grade sections
    secs = {int(m.group(1)): m.group(2) for m in re.finditer(r'^## Grade (\d+)\n(.*?)(?=^## Grade \d+\n|\Z)', md, flags=re.S | re.M)}
    for grade in range(9, 13):
        sec = secs.get(grade)
        if sec is None: fail(f'{pos}: grade {grade} section missing'); continue
        grows = [r for r in rows if int(r['grade']) == grade]
        check = re.sub(r'<details>.*?</details>', '', sec, flags=re.S)
        # 2. coverage
        seen = []
        ACS = {}
        FUS = {}
        MIS = {}
        STS = {}
        RCS = {}
        DDS = {}
        TTS = {}
        FTS = {}
        XWS = {}
        LWS = {}
        items = {}  # week -> list of following sub-lines text
        lines = check.split('\n')
        for idx, line in enumerate(lines):
            m = re.match(r'- \[ \] \*\*Wks? (\d+)(?:-(\d+))? ', line)
            if not m: continue
            a, b = int(m.group(1)), int(m.group(2) or m.group(1))
            seen.extend(range(a, b + 1))
            subs = []
            j = idx + 1
            while j < len(lines) and lines[j].startswith('  - [ ] '):
                subs.append(lines[j][len('  - [ ] '):]); j += 1
            looks = []
            while j < len(lines) and lines[j].startswith('  - '):
                if lines[j].startswith('  - *Look for:* '): looks.append(lines[j][len('  - *Look for:* '):])
                j += 1
            acs = []
            k2 = idx + 1
            while k2 < len(lines) and lines[k2].startswith('  - '):
                if lines[k2].startswith('  - *Grades & tutor:* '): acs.append(lines[k2][len('  - *Grades & tutor:* '):])
                k2 += 1
            fus = []
            k3 = idx + 1
            while k3 < len(lines) and lines[k3].startswith('  - '):
                if lines[k3].startswith('  - *Trainer & food:* '): fus.append(lines[k3][len('  - *Trainer & food:* '):])
                k3 += 1
            FUS[(grade, a)] = fus
            mis = []
            k4 = idx + 1
            while k4 < len(lines) and lines[k4].startswith('  - '):
                if lines[k4].startswith('  - *Sleep & mind:* '): mis.append(lines[k4][len('  - *Sleep & mind:* '):])
                k4 += 1
            MIS[(grade, a)] = mis
            sts = []
            k5 = idx + 1
            while k5 < len(lines) and lines[k5].startswith('  - '):
                if lines[k5].startswith('  - *Stats & pace:* '): sts.append(lines[k5][len('  - *Stats & pace:* '):])
                k5 += 1
            STS[(grade, a)] = sts
            rcs = []
            k6 = idx + 1
            while k6 < len(lines) and lines[k6].startswith('  - '):
                if lines[k6].startswith('  - *Contacts & film:* '): rcs.append(lines[k6][len('  - *Contacts & film:* '):])
                k6 += 1
            RCS[(grade, a)] = rcs
            dds = []
            k7 = idx + 1
            while k7 < len(lines) and lines[k7].startswith('  - '):
                if lines[k7].startswith('  - *Day by day:* '): dds.append(lines[k7][len('  - *Day by day:* '):])
                k7 += 1
            DDS[(grade, a)] = dds
            tts = []
            k8 = idx + 1
            while k8 < len(lines) and lines[k8].startswith('  - '):
                if lines[k8].startswith('  - *Skill training:* '): tts.append(lines[k8][len('  - *Skill training:* '):])
                k8 += 1
            TTS[(grade, a)] = tts
            fts = []
            k10 = idx + 1
            while k10 < len(lines) and lines[k10].startswith('  - '):
                if lines[k10].startswith('  - *Position fit:* '): fts.append(lines[k10][len('  - *Position fit:* '):])
                k10 += 1
            FTS[(grade, a)] = fts
            xws, lws = [], []
            k9 = idx + 1
            while k9 < len(lines) and lines[k9].startswith('  - '):
                if lines[k9].startswith('  - *Extra work:* '): xws.append(lines[k9][len('  - *Extra work:* '):])
                if lines[k9].startswith('  - *Lower week:* '): lws.append(lines[k9][len('  - *Lower week:* '):])
                k9 += 1
            XWS[(grade, a)] = xws; LWS[(grade, a)] = lws
            ACS[(grade, a)] = acs
            items[a] = (line, subs, b, looks)
        if sorted(seen) != list(range(1, 53)): fail(f'{pos} g{grade}: checklist covers {len(seen)} weeks, dupes/gaps present')
        # 3/4. flags + actions
        for r in grows:
            w = int(r['week'])
            if r['test_week'] or r['deload'] or r['action']:
                if w not in items or items[w][2] != w: fail(f'{pos} g{grade} wk{w}: flagged week not on its own line'); continue
                line, subs, _, _l = items[w]
                if bool(r['test_week']) != ('TEST' in line): fail(f'{pos} g{grade} wk{w}: TEST flag mismatch')
                if bool(r['deload']) != ('DELOAD' in line): fail(f'{pos} g{grade} wk{w}: DELOAD flag mismatch')
                want = r['action'].split(' | ') if r['action'] else []
                if subs != want: fail(f'{pos} g{grade} wk{w}: actions {subs} != {want}')
            else:
                if any(a <= w <= v[2] and (v[2] > a) for a, v in items.items()) is False and w not in items:
                    fail(f'{pos} g{grade} wk{w}: plain week not in a run')
        # 4b. look-for bullets match site/roadmap-data.json
        site_rows = [x for x in SITE['pos'][pos]['rows'] if x[0] == grade]
        for x in site_rows:
            w = x[1]
            if w not in items or items[w][2] != w: fail(f'{pos} g{grade} wk{w}: week not on its own line'); continue
            if ACS.get((grade, w)) != x[-4] or len(x[-4]) < 2: fail(f'{pos} g{grade} wk{w}: grades-and-tutor bullets differ from site data')
            if FUS.get((grade, w)) != x[-3] or len(x[-3]) < 4: fail(f'{pos} g{grade} wk{w}: trainer-and-food bullets differ from site data')
            if MIS.get((grade, w)) != x[-2] or len(x[-2]) < 3: fail(f'{pos} g{grade} wk{w}: sleep-and-mind bullets differ from site data')
            if STS.get((grade, w)) != SITE['pos'][pos]['stat'][f'{grade}|{w}'] or not STS.get((grade, w)): fail(f'{pos} g{grade} wk{w}: stats bullets differ from site data')
            if RCS.get((grade, w)) != SITE['pos'][pos]['recruit'][f'{grade}|{w}'] or len(RCS.get((grade, w), [])) < 3: fail(f'{pos} g{grade} wk{w}: contacts-and-film bullets differ from site data')
            if DDS.get((grade, w)) != SITE['days'][f'{grade}|{w}'] or len(DDS.get((grade, w), [])) < 8: fail(f'{pos} g{grade} wk{w}: day-by-day bullets differ from site data')
            if TTS.get((grade, w)) != SITE['pos'][pos]['train'][f'{grade}|{w}'] or len(TTS.get((grade, w), [])) < 2: fail(f'{pos} g{grade} wk{w}: skill-training bullets differ from site data')
            if FTS.get((grade, w)) != SITE['pos'][pos]['fit'][f'{grade}|{w}'] or not FTS.get((grade, w)): fail(f'{pos} g{grade} wk{w}: position-fit bullets differ from site data')
            crow = [c for c in grows if int(c['week']) == w][0]
            if ' | '.join(XWS.get((grade, w), [])) != crow['extra_work'] or not crow['extra_work']: fail(f'{pos} g{grade} wk{w}: extra-work bullets differ from csv')
            if ' | '.join(LWS.get((grade, w), [])) != crow['lower_week'] or not crow['lower_week']: fail(f'{pos} g{grade} wk{w}: lower-week bullets differ from csv')
            if XWS.get((grade, w)) != SITE['pos'][pos]['extra'][f'{grade}|{w}'] or LWS.get((grade, w)) != SITE['pos'][pos]['lower'][f'{grade}|{w}']: fail(f'{pos} g{grade} wk{w}: extra/lower differ from site data')
            if items[w][3] != x[-1] or not x[-1]: fail(f'{pos} g{grade} wk{w}: look-for bullets differ from site data')
        # 5. scorecard
        for r in [x for x in grows if x['test_week']]:
            metric_ids = sorted({c.split('_')[0] for c in header if c.endswith('_age_peer_avg')})
            for mid in metric_ids:
                vals = [r[f'{mid}_age_peer_avg'], r[f'{mid}_d1_floor_p10'], r[f'{mid}_d1_p25'], r[f'{mid}_d1_target_p50'], r[f'{mid}_d1_p75'], r[f'{mid}_d1_stretch_p90'], r[f'{mid}_p4_target']]
                found = False
                for l in check.split('\n'):
                    if l.startswith(f'| {r["week"]} |'):
                        cells = split_row(l)
                        if [c.strip('*') for c in cells[3:10]] == vals: found = True; break
                if not found: fail(f'{pos} g{grade} wk{r["week"]} {mid}: scorecard values not found')

if fails:
    print(f'FAILED: {len(fails)} problem(s)')
    for m in fails[:40]: print(' -', m)
    sys.exit(1)
print(f'OK: {len(glob.glob(os.path.join(ROOT, "weekly", "*.csv")))} positions, {total_rows} rows, {total_cells} cells matched exactly; '
      'every week 1-52 of every grade is on a checklist line; all TEST/DELOAD flags and actions match; all scorecard values match.')
