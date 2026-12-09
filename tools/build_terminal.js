#!/usr/bin/env node
// Builds site/terminal/index.html (the playbook terminal, designed after the user's Gridiron ledger) and copies its data files beside it.
// Run: node tools/build_site_data.js && node tools/build_manual.js && node tools/build_terminal.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'site', 'terminal');
fs.mkdirSync(out, { recursive: true });
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/<\/script>/g, '<\\/script>');
let src = fs.readFileSync(path.join(root, 'site', 'terminal.src.html'), 'utf8');
const parts = { '/*CSS*/': fs.readFileSync(path.join(root, 'site', 'terminal.css'), 'utf8'), '/*MODEL*/': rd('calculator/model.js'), '/*POSFIT*/': rd('calculator/posfit.js'), '/*PRODTIER*/': rd('calculator/prodtier.js'), '/*CAMPS*/': rd('calculator/camps.js'), '/*APP*/': rd('site/terminal_app.js') };
for (const [k, v] of Object.entries(parts)) { if (!src.includes(k)) throw new Error('placeholder missing ' + k); src = src.replace(k, () => v); }
fs.writeFileSync(path.join(out, 'index.html'), src);
for (const f of ['roadmap-data.json', 'guides.json']) fs.copyFileSync(path.join(root, 'site', f), path.join(out, f));
console.log('built site/terminal/index.html', fs.statSync(path.join(out, 'index.html')).size, 'bytes');
