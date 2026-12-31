'use strict';
// Insert reviewed data only. No classification, publication, proof status or file I/O.
// synthesis[] = {mode, slug, kind, row:[[name, comparison, applicability], scope,
//   condition, detail], where, page}. Use the comparison and applicability fields
// below, with no trailing references. The citation comes from the current paper.
// relatedForms[] = {id, where, page, note} for a supporting citation.
// forms[] = {id, category, topic, family, scope, name, rails, word, legend, purpose,
//   guarantee, dims, width, methods, uses, kinds, summary?, minimum?, where, page}.
// dims, methods, uses and kinds are arrays. Omit summary when kinds is empty.
// width is the target width, rails the example width. Optional minimum is for n.
const dims = ['qubit', 'qutrit', 'qudit', 'optical'];
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const args = (...values) => values.map(json).join(',');
function check(ok, message) {
  if (!ok) throw Error('Paper results: ' + message);
}
function fields(obj, names) {
  check(obj && typeof obj === 'object' && !Array.isArray(obj), 'expected an object');
  for (const k of Object.keys(obj)) check(names.split(' ').includes(k), 'unknown field ' + k);
}
function text(value, name) {
  check(typeof value === 'string' && value.trim(), 'missing or invalid ' + name);
}
function choice(value, options, name) {
  check(options.includes(value), 'invalid ' + name + ': ' + value);
}
function list(values, options, name, optional = false) {
  check(Array.isArray(values) && (optional || values.length) && new Set(values).size === values.length,
    'expected ' + name + ' array without duplicates');
  for (const v of values) choice(v, options, name);
}
function citation({where, page}) {
  text(where, 'where');
  check(Number.isSafeInteger(page) && page > 0, 'page must be a positive PDF page');
}
function insert(src, anchor, lines) {
  check(typeof src === 'string' && src.split(anchor).length === 2, 'missing or ambiguous anchor ' + anchor);
  return src.replace(anchor, () => lines.join('\n') + '\n' + anchor);
}
function details(detail) {
  if (!Array.isArray(detail)) return text(detail, 'detail');
  check(detail.length, 'empty detail');
  for (const item of detail) {
    check(Array.isArray(item) && [2,3].includes(item.length) && typeof item[0] === 'string', 'invalid detail point');
    text(item[1], 'point');
    if (item.length === 3) details(item[2]);
  }
}
function comparison(c) {
  fields(c, 'problem method aliases cost key ancillas order type term time stages');
  text(c.problem, 'problem');
  text(c.cost, 'cost');
  for (const k of ['method','aliases','key','ancillas']) if (k in c) text(c[k], k);
  if ('order' in c) check(Number.isFinite(c.order), 'invalid order');
  if ('type' in c) choice(c.type, ['bound','test'], 'comparison type');
  if ('term' in c) {
    text(c.key, 'key');
    choice(c.term, ['tcount','bloch','matrix','rect'], 'term');
  }
  if ('stages' in c) {
    check(Array.isArray(c.stages) && c.stages.length, 'invalid stages');
    for (const s of c.stages) text(s, 'stage');
  }
  if ('time' in c) {
    fields(c.time, 'kind value note derived');
    choice(c.time.kind, ['worst','expected','average','high'], 'time kind');
    text(c.time.value, 'time value');
    text(c.time.note, 'time note');
    if ('derived' in c.time) check(typeof c.time.derived === 'boolean', 'invalid derived flag');
  }
}
function synthesis(src, key, paper, rows) {
  check(typeof src === 'string', 'missing src/synthesis/synthesis.js');
  // Read only the two literal family lists. An unknown slug would otherwise
  // disappear silently because the renderer iterates families, not rows.
  const slugs = [];
  for (const block of src.matchAll(/^  (?:const families=\[|families\.push\()\n([\s\S]*?)^  [\])];/gm)) {
    for (const match of block[1].matchAll(/^\s*\[['"]([a-z0-9-]+)['"],/gm)) slugs.push(match[1]);
  }
  const source = paper.id || key;
  const claims = new Set(), lines = [];
  for (const item of rows) {
    fields(item, 'mode slug kind row where page');
    citation(item);
    const {mode, slug, kind, row, where, page} = item;
    choice(mode, ['exact','approximate'], 'mode');
    choice(slug, slugs, 'synthesis family');
    choice(kind, ['unitary','isometry','state','channel','measurement','oracle','block'], 'target');
    check(Array.isArray(row) && row.length === 4 && Array.isArray(row[0]) && row[0].length === 3,
      'expected [[case,comparison,applicability],scope,condition,detail] without citations');
    const [[name, label, a], scope, condition, detail] = row;
    text(name, 'case');
    text(scope, 'scope');
    text(condition, 'condition');
    details(detail);
    comparison(label);
    fields(a, 'wires dims also note');
    choice(a.wires, ['1','2','3','n','m','from2','from3','from4','even','large','triples','power'], 'wires');
    if ('dims' in a) list(a.dims, dims, 'dimensions');
    if ('note' in a) text(a.note, 'applicability note');
    const families = new Set([slug]);
    if ('also' in a) {
      check(Array.isArray(a.also), 'invalid additional families');
      for (const tag of a.also) {
        const family = Array.isArray(tag) ? tag[0] : tag;
        choice(family, slugs, 'additional family');
        check(!families.has(family), 'duplicate family ' + family);
        families.add(family);
        if (Array.isArray(tag)) list(tag.slice(1), a.dims || dims, 'additional dimensions');
      }
    }
    const claim = [mode, slug, kind, source, name.replace(/<[^>]*>/g,'')].join('-').replace(/\s+/g,'-');
    check(!claims.has(claim), 'duplicate synthesis claim ' + claim);
    claims.add(claim);
    lines.push('  extra.push(' + json([mode, slug, kind, ...row, [source,page,where]]) + ');');
  }
  if (!paper.id) src = insert(src, '  const timeKinds={', ['  keys.set(' + args(key,key) + ');']);
  return insert(src, '  const modes={exact,approximate};', lines);
}

function diagram({word, rails}) {
  check(Number.isInteger(rails) && rails > 0 && rails <= 9, 'invalid diagram rails');
  const [gates, ...scalar] = word.split(' #');
  check(!scalar.length || (scalar.length === 1 && /^\S+$/.test(scalar[0])), 'invalid scalar');
  let span = false;
  for (const column of gates.split(' ')) {
    if (column.startsWith('[')) {
      check(!span && column.length > 1, 'invalid diagram span');
      span = true;
    } else if (column === ']') {
      check(span, 'unmatched closing bracket');
      span = false;
    } else {
      const used = new Set();
      for (const part of column.replace(/^!/, '').split('|')) {
        const [tag, wires = '123456789'.slice(0,rails), ...rest] = part.split('@');
        check(tag && wires && !rest.length, 'invalid diagram column ' + column);
        let last = 0;
        for (const w of Array.from(wires, Number)) {
          check(w > 0 && w <= rails && (!last || w === last+1) && !used.has(w), 'invalid wire in ' + column);
          used.add(w);
          last = w;
        }
      }
    }
  }
  check(!span, 'unclosed diagram span');
}
function newForm(f, key) {
  fields(f,'id category topic family scope name rails word legend purpose guarantee dims width minimum methods uses kinds summary where page');
  citation(f);
  for (const field of ['id','family','scope','name','word','legend','purpose','guarantee']) text(f[field], field);
  check(/^[a-z][a-z0-9-]*$/.test(f.id) && !Object.hasOwn(Object.prototype,f.id), 'invalid form ID');
  choice(f.category, ['completeness','optimisation','others'], 'category');
  choice(f.topic, ['cliff','reversible','phase','extensions','rotation','universal','control','optical',
    'gaussian','stabiliser','hierarchy'], 'topic');
  diagram(f);
  const {dims: dimensions, width, minimum, methods, uses, kinds, summary} = f;
  list(dimensions, dims, 'dimensions');
  choice(width, ['1','2','3','4','n'], 'target width');
  if ('minimum' in f) check(width === 'n' && Number.isSafeInteger(minimum) && minimum > 0, 'invalid minimum');
  list(methods, ['recursive','stages','sequences'], 'methods', true);
  list(uses, ['completeness','optimisation','synthesis','sampling','classification','structure','simulation','verification'],
    'uses', f.category !== 'others');
  list(kinds, ['uniqueness','optimality','bounds'], 'guarantees', true);
  if (kinds.length) text(summary, 'summary');
  else check(!('summary' in f), 'summary without guarantee kinds');
  return ['  category=' + json(f.category) + ';',
    '  add(' + args(f.id,f.topic,f.family,f.scope,f.name,f.rails,f.word,f.legend,f.purpose,f.guarantee,
      [key,f.where,f.page]) + ');',
    '  forms.at(-1).filters=' + json({dims: dimensions,width,minimum,methods,uses,kinds,summary}) + ';'];
}
function addResults(files, key, paper, add) {
  const {synthesis: rows = [], forms = [], relatedForms = []} = add;
  for (const group of [rows,forms,relatedForms]) check(Array.isArray(group), 'expected result arrays');
  if (!rows.length && !forms.length && !relatedForms.length) return files;
  text(key, 'paper key');
  text(paper.id || paper.url, 'paper identifier');
  const changes = new Map();
  if (rows.length) changes.set('src/synthesis/synthesis.js', synthesis(files.get('src/synthesis/synthesis.js'), key, paper, rows));
  if (forms.length || relatedForms.length) {
    const src = files.get('src/normal-forms/normal-data.js');
    check(typeof src === 'string', 'missing src/normal-forms/normal-data.js');
    const existing = new Set([...src.matchAll(/^  add\(['"]([^'"]+)['"],/gm)].map(m=>m[1]));
    const seen = new Set(), lines = [];
    for (const f of forms) {
      const code = newForm(f, key);
      check(!existing.has(f.id) && !seen.has(f.id), 'duplicate form ' + f.id);
      seen.add(f.id);
      lines.push(...code);
    }
    for (const item of relatedForms) {
      fields(item,'id where page note');
      citation(item);
      text(item.note,'related note');
      check(existing.has(item.id) && !seen.has(item.id), 'unknown or repeated related form ' + item.id);
      seen.add(item.id);
      lines.push('  related(' + args(item.id,key,item.where,item.page,item.note) + ');');
    }
    changes.set('src/normal-forms/normal-data.js', insert(src, '  // Supporting results have their own scope.', lines));
  }
  for (const [file, value] of changes) files.set(file,value);
  return files;
}
module.exports = {addResults};
