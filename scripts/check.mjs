#!/usr/bin/env node
// Syntax-check every userscript and validate its metadata block.
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
let fail = 0;
for (const f of readdirSync('.').filter((x) => x.endsWith('.user.js')).sort()) {
  execFileSync(process.execPath, ['--check', f], { stdio: 'inherit' });
  const s = readFileSync(f, 'utf8');
  const meta = s.match(/\/\/ ==UserScript==([\s\S]*?)\/\/ ==\/UserScript==/)?.[1] ?? '';
  for (const key of ['name','version','description','match','grant','license','icon','downloadURL','updateURL']) {
    if (!new RegExp(`^// @${key}\\s+\\S`, 'm').test(meta)) { console.error(`${f}: missing @${key}`); fail++; }
  }
  for (const m of meta.matchAll(/^\/\/ @match\s+(\S+)/gm)) {
    if (!m[1].startsWith('https://')) { console.error(`${f}: non-https @match ${m[1]}`); fail++; }
  }
  if (!meta.includes(`raw.githubusercontent.com/ibaciu6/userscripts/main/${f}`)) {
    console.error(`${f}: update/download URL does not point at this file`); fail++;
  }
  console.log(`ok ${f}`);
}
process.exit(fail ? 1 : 0);
