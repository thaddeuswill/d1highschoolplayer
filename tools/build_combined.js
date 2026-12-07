#!/usr/bin/env node
// Builds site/combined/index.html (model.js inlined into combined.src.html) and copies roadmap-data.json beside it.
// Run: node tools/build_site_data.js && node tools/build_combined.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(root, 'site', 'combined');
fs.mkdirSync(out, { recursive: true });
const src = fs.readFileSync(path.join(root, 'site', 'combined.src.html'), 'utf8');
const model = fs.readFileSync(path.join(root, 'calculator', 'model.js'), 'utf8').replace(/<\/script>/g, '<\\/script>');
if (!src.includes('/*MODEL*/')) throw new Error('placeholder missing');
const camps = fs.readFileSync(path.join(root, 'calculator', 'camps.js'), 'utf8').replace(/<\/script>/g, '<\\/script>');
if (!src.includes('/*CAMPS*/')) throw new Error('camps placeholder missing');
fs.writeFileSync(path.join(out, 'index.html'), src.replace('/*MODEL*/', () => model).replace('/*CAMPS*/', () => camps));
fs.copyFileSync(path.join(root, 'site', 'roadmap-data.json'), path.join(out, 'roadmap-data.json'));
console.log('built site/combined/index.html', fs.statSync(path.join(out, 'index.html')).size, 'bytes');
