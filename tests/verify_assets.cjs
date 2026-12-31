'use strict';
// Run from the repository root. Check the URLs used by both local entry points
// and the root-level stylesheets produced by GitHub Pages.
const fs = require('node:fs');
const path = require('node:path').posix;
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(file, 'utf8');
function resolve(file, url) {
  const name = path.join(path.dirname(file), url.split(/[?#]/)[0]);
  assert(!name.startsWith('../') && fs.existsSync(name) && fs.statSync(name).isFile(), file + ' → ' + url);
  return name;
}

const sheetTemplate = read('_includes/zoo-sheet.liquid');
const rules = [...sheetTemplate.matchAll(/{% (?:when '([^']+)'|else) %}{{ sheet(.*?)}}/g)];
function packed(file, css) {
  const rule = rules.find(([,name]) => name === file) || rules.find(([,name]) => !name);
  assert(rule, 'Missing CSS rebasing rule for ' + file);
  for (const [,from,to] of rule[2].matchAll(/replace: '([^']*)', '([^']*)'/g)) css = css.replaceAll(from,to);
  return css;
}
function assets(file, css) {
  // The AVIF @supports feature probe is not a request.
  const urls = [...css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map(m => m[1]);
  return urls.filter(u => u !== 'a.avif' && !/^(?:#|data:|https?:)/.test(u)).map(u => resolve(file,u));
}
for (const page of ['index.html','preview/index.html']) {
  for (const [tag,url] of read(page).matchAll(/<(?:script|img|link)\b[^>]*?\s(?:src|href)="([^"]+)"[^>]*>/g)) {
    if (/^(?:https?:|data:)/.test(url)) continue;
    const file = resolve(page,url);
    if (!file.endsWith('.css')) continue;
    const css = read(file);
    const raw = assets(file,css);
    if (page === 'index.html' && !tag.includes('data-sheet="standalone"')) {
      assert.deepEqual(assets('zoo-styles.css',packed(file,css)),raw,file);
    }
  }
}
console.log('Local scripts, images, fonts and stylesheet URLs match both entry points and Pages.');
