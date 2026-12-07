#!/usr/bin/env node
// Builds site/manual.json (40-point manual: user-authored items from the Gridiron reference + the repo guide text for each item)
// and site/guides.json (the markdown guides 00-16, rendered in the terminal page).
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ref = fs.readFileSync(path.join(root, 'site', 'reference', 'gridiron_d1_ledger.html'), 'utf8');
const a = ref.indexOf('const PLAYBOOK = ['); const b = ref.indexOf('];', a) + 2;
const ctx = {}; vm.runInNewContext(ref.slice(a, b).replace('const PLAYBOOK =', 'PLAYBOOK ='), ctx);
const items = ctx.PLAYBOOK;
// repo guide sections "## N · title" in 13/14/15 (and rows of each coverage map)
const detail = {}, where = {};
for (const f of ['13-coaches-guide.md', '14-players-guide.md', '15-parents-guide.md']) {
  const md = fs.readFileSync(path.join(root, f), 'utf8');
  md.split(/^## /m).forEach((sec) => { const m = sec.match(/^(\d+) · /); if (m) detail[+m[1]] = sec.replace(/^[^\n]*\n/, '').trim(); });
  md.split('\n').forEach((l) => { const m = l.match(/^\| (\d+) \| [^|]+ \| (.+) \|$/); if (m) where[+m[1]] = m[2].trim(); });
}
const out = items.map((it) => ({ ...it, detail: detail[it.id] || '', where: where[it.id] || '' }));
fs.writeFileSync(path.join(root, 'site', 'manual.json'), JSON.stringify(out));
const docs = fs.readdirSync(root).filter((f) => /^(\d\d)-.*\.md$/.test(f)).sort();
const guides = docs.map((f) => { const md = fs.readFileSync(path.join(root, f), 'utf8'); return { id: f.slice(0, 2), file: f, title: (md.match(/^# (.*)$/m) || [0, f])[1], md }; });
guides.unshift({ id: 'RM', file: 'README.md', title: 'README · how to use this playbook', md: fs.readFileSync(path.join(root, 'README.md'), 'utf8') });
fs.writeFileSync(path.join(root, 'site', 'guides.json'), JSON.stringify(guides));
console.log('manual items', out.length, 'with detail', out.filter((x) => x.detail).length, '| guides', guides.length, fs.statSync(path.join(root, 'site', 'guides.json')).size, 'bytes');
