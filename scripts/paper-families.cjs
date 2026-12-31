'use strict';
// Patch the in-memory Zoo sources. The caller loads and verifies the entire
// candidate (including citations, diagram syntax and the paper routes) before
// any file is written. All input is JSON data, never executable JavaScript.
//
// add.families: {ct: ['Exact synthesis', 'Normal forms'], ...}. Keys must be
// existing circuit families and labels must match familySources' subjects.
// add.theories: native theory records, without paper. Supply branch ('angles',
// 'control' or 'cv'), families (nonempty array of family IDs), and optionally
// familyClaim (a concise scope shared by these families). Use distinct result
// IDs for different claims. Only complete results enter completeness tables.
// Each rule is [name, left, right, condition, locator, page]. Each requires
// a matching drawings entry [wires, leftWord, rightWord, optionalCaption].
// Use rules: [] for a result with no transcribed equations.
const branches = new Map([
  ['angles', ['src/rewrite-rules/continuous-data.js', 'CONTINUOUS_THEORIES']],
  ['control', ['src/rewrite-rules/control-data.js', 'CONTROL_THEORIES']],
  ['cv', ['src/rewrite-rules/cv-data.js', 'CV_THEORIES']]
]);
const statuses = new Map([
  ['complete', 'Completeness'], ['partial', 'Partial result'],
  ['obstruction', 'Impossibility'], ['context', 'Related result']
]);
// These sections require a language override in src/rewrite-rules/presentations.js or are
// excluded from the circuit gallery. Theories without diagrams still work.
const customLanguage = new Set([
  'allzx', 'rigmodal', 'pureqml', 'pbscontrol', 'colouredpbs', 'cvlagrangian', 'cvdiscard'
]);
const text = s => typeof s === 'string' && s.trim().length > 0;
const page = p => Number.isSafeInteger(p) && p > 0;
const record = x => x && typeof x === 'object' && !Array.isArray(x);
const distinct = list => Array.isArray(list) && list.length === new Set(list).size;
const keyOK = k => text(k) && /^[a-zA-Z0-9]+$/.test(k) && !(k in Object.prototype);
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');

function check(ok, message) {
  if (!ok) throw new Error('Paper families: ' + message);
}
function insert(files, file, anchor, before, after = '') {
  const src = files.get(file);
  check(src && src.split(anchor).length === 2, 'expected a unique ' + anchor + ' in ' + file);
  files.set(file, src.replace(anchor, () => before + anchor + after));
}

const results = 'src/circuit-families/family-results.js';
const definitions = 'src/circuit-families/family-definitions.js';
// Parse only the positional string literals preceding each optional intro.
// Keep the original display names, defaults, intros and comparison links.
function groups(source) {
  check(text(source), 'missing ' + results);
  const map = new Map();
  const pattern = /^(groupFamily\('([a-zA-Z0-9]+)','[^'\n]*','([a-z]+)')(?:,'([a-zA-Z0-9 ]*)'(?:,'([a-zA-Z0-9 ]*)')?)?(?=\);|,\n|,')/gm;
  for (const [original, prefix, id, topic, items = id, notes = ''] of source.matchAll(pattern)) {
    check(!map.has(id), 'duplicate family ' + id);
    map.set(id, {original, prefix, topic, items: items.split(' ').filter(Boolean), notes: notes.split(' ').filter(Boolean)});
  }
  check(map.size && map.size === [...source.matchAll(/^groupFamily\(/gm)].length, 'unexpected groupFamily declaration');
  return map;
}

// One explicit mapping per paper, local to the specified families. Add via
// the catalogue's Map, preserving stronger links and any pinpoint already
// attached by a synthesis or normal-form entry.
const linkHeader = '    const paperFamilySubjects = {\n';
function attachSubjects(files, key, links) {
  if (!links.size) return;
  const src = files.get(definitions);
  check(text(src), 'missing ' + definitions);
  const known = src.split('  const subjects={\n');
  check(known.length === 2, 'missing or duplicated family subject list');
  const subjects = new Set([...known[1].split('\n  };')[0].matchAll(/^    '([^']+)':/gm)].map(m => m[1]));
  for (const names of links.values()) {
    for (const name of names) check(subjects.has(name), 'unknown family subject ' + name);
  }
  const line = '      ' + json(key) + ':';
  const current = src.split(linkHeader)[1]?.split('\n    };')[0];
  check(current !== undefined, 'missing family subject mappings');
  const previous = current.split('\n').find(row => row.startsWith(line));
  // An extension of an existing paper must preserve earlier connections.
  if (previous) {
    const prior = JSON.parse(previous.slice(line.length,-1));
    for (const [id,names] of Object.entries(prior)) {
      if (!links.has(id)) links.set(id,new Set());
      for (const name of names) links.get(id).add(name);
    }
  }
  const data = Object.fromEntries([...links].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([id,names]) => [id, [...names].sort()]));
  const next = line + json(data) + ',';
  if (previous) files.set(definitions,src.replace(previous,()=>next));
  else insert(files, definitions, linkHeader, '', next+'\n');
}

function addTheory(files, key, row, families, links, used) {
  check(record(row), 'expected a theory object');
  const {id, branch, families: ids, familyClaim, drawings = [], related = [], rules, status} = row;
  check(keyOK(id) && /^[a-z][a-z0-9]*$/.test(id) && !used.has(id), 'invalid or duplicate theory ID ' + id);
  check(branches.has(branch) && statuses.has(status), id + ': unknown theory branch or status');
  check(distinct(ids) && ids.length, id + ': expected distinct family IDs');
  check(distinct(related) && related.every(k => keyOK(k) && k !== key), id + ': invalid related references');
  const fields = ['name', 'theorem', 'model', 'semantics', 'result', 'limits'];
  const allowed = new Set([...fields, 'id', 'page', 'branch', 'families', 'familyClaim', 'status', 'drawings', 'related', 'rules']);
  for (const k of Object.keys(row)) check(allowed.has(k), id + ': unexpected field ' + k);
  check(fields.every(k => text(row[k])) && page(row.page), id + ': missing text or invalid theorem page');
  check(familyClaim === undefined || (status === 'complete' && text(familyClaim)), id + ': invalid familyClaim');
  check(Array.isArray(rules) && Array.isArray(drawings) && rules.length === drawings.length,
    id + ': provide rules and one drawing per rule');
  used.add(id);
  for (const family of ids) {
    const group = families.get(family);
    check(group, id + ': unknown family ' + family);
    // The existing reader hides partial notes once a family has a complete
    // presentation. Such a change needs a separate review of those notes.
    check(status !== 'complete' || group.items.length, family + ': review existing partial results before adding a complete one');
    // New illustrated entries default to Qubits, or Optical modes in CV.
    // Do not quietly misclassify another dimension or a ZX-only calculus.
    if (rules.length) {
      check(!['bits','qudits'].includes(group.topic) && (group.topic === 'cv') === (branch === 'cv') && !customLanguage.has(family),
        id + ': register the correct rule language separately for ' + family);
      check(status === 'complete' || !group.items.length, id + ': illustrative supporting rules need a separate gallery link');
    }
    if (!links.has(family)) links.set(family, new Set());
    links.get(family).add('Equational theory');
    (status === 'complete' ? group.items : group.notes).push(id);
    group.changed = true;
  }
  const [file, collection] = branches.get(branch);
  const native = {id, paper:key, status, page:row.page};
  for (const field of fields) native[field] = row[field];
  native.related = related;
  native.rules = rules;
  insert(files, file, 'const ' + collection + ' = [\n', '', '  ' + json(native) + ',\n');
  const notes = [row.result, row.model, row.semantics, row.limits];
  insert(files, 'src/completeness/result-notes.js', 'const resultNotes = {\n', '', '  ' + id + ': ' + json(notes) + ',\n');
  if (status === 'complete') {
    const scope = [row.name, familyClaim || row.result + ' ' + row.limits, row.theorem];
    insert(files, results, 'const familyScope={\n', '', '  ' + id + ':' + json(scope) + ',\n');
  } else {
    insert(files, results, 'const noteKinds={', '', id + ':' + json(statuses.get(status)) + ',');
  }
  for (const [i, rule] of rules.entries()) {
    check(Array.isArray(rule) && rule.length === 6 && rule.slice(0,5).every(text) && page(rule[5]), id + ': invalid rule ' + (i+1));
    const d = drawings[i];
    check(Array.isArray(d) && [3,4].includes(d.length) && Number.isSafeInteger(d[0]) && d[0] >= 0 &&
      d.slice(1).every(s => typeof s === 'string') && (text(d[1]) || text(d[2])), id + ': invalid drawing ' + (i+1));
    // Bind to this exact schema instead of sharing similar words across papers.
    insert(files, 'src/rewrite-rules/illustrations.js', 'function schemeSpec(r){', 'addArt(' + json(id) + ',' + (i+1) + ',...' + json(d) + ');\n');
  }
}

function addFamilies(files, key, paper, add) {
  if (add.families === undefined && add.theories === undefined) return;
  const {families: explicit = {}, theories = []} = add;
  check(keyOK(key) && record(paper) && record(explicit) && Array.isArray(theories), 'invalid paper or additions');
  const next = new Map(files);
  const families = groups(next.get(results));
  const links = new Map();
  for (const [id, names] of Object.entries(explicit)) {
    check(families.has(id), 'unknown family ' + id);
    check(distinct(names) && names.length && names.every(text), 'expected distinct subjects for ' + id);
    links.set(id, new Set(names));
  }
  const used = new Set([...families].flatMap(([id,g]) => [id,...g.items,...g.notes]));
  for (const row of theories) addTheory(next, key, row, families, links, used);
  for (const group of families.values()) {
    if (!group.changed) continue;
    const updated = group.prefix + ",'" + group.items.join(' ') + "','" + group.notes.join(' ') + "'";
    const src = next.get(results);
    check(src.split(group.original).length === 2, 'ambiguous family ' + group.prefix);
    next.set(results, src.replace(group.original, () => updated));
  }
  attachSubjects(next, key, links);
  for (const [file, source] of next) if (source !== files.get(file)) files.set(file, source);
}
module.exports = {addFamilies};
