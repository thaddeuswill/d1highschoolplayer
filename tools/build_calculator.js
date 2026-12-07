#!/usr/bin/env node
// Inlines calculator/model.js into calculator/index.src.html -> calculator/index.html (single self-contained file).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'calculator');
const src = fs.readFileSync(path.join(dir, 'index.src.html'), 'utf8');
const model = fs.readFileSync(path.join(dir, 'model.js'), 'utf8').replace(/<\/script>/g, '<\\/script>');
if (!src.includes('/*MODEL*/')) throw new Error('placeholder missing');
fs.writeFileSync(path.join(dir, 'index.html'), src.replace('/*MODEL*/', () => model));
console.log('built calculator/index.html', fs.statSync(path.join(dir, 'index.html')).size, 'bytes');
