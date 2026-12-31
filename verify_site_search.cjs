'use strict';
// Load the published script order and exercise the real catalogue and event handlers.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),location={hash:'#explore/search'};
function get(name){
  if(!elements.has(name))elements.set(name,{
    querySelector:get,querySelectorAll:()=>[],clientWidth:400,focus(){},blur(){this.onblur?.()},scrollIntoView(){},
    value:'',addEventListener(key,fn){this['listen_'+key]=fn},
    setAttribute(key,value){this[key]=value},removeAttribute(key){delete this[key]}
  });
  return elements.get(name);
}
const idle=[];
let clock=0;
get('#zg-query').isConnected=true;
const ctx=vm.createContext({console,assert,URLSearchParams,location,document:get('document'),layoutChoice:'dawn',
  idle,performance:{now:()=>++clock},history:{replaceState(a,b,hash){location.hash=hash}},
  window:{addEventListener(){},scrollTo(){},requestIdleCallback(fn){idle.push(fn)},setTimeout(fn){idle.push(fn)}}});
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/<script defer src="(.+?)\?/g)){
  vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
}
vm.runInContext(`
const input=$('#zg-query'),hits=$('#zg-hits'),list=$('#zs-choices');
const navigate=hash=>{location.hash=hash;route();return el.innerHTML};
const search=(term,category='')=>navigate('#explore?'+new URLSearchParams({q:term,category}));
const type=value=>{
  input.value=value;
  input.oninput({target:input});
  input.listen_input({target:input});
};
const key=key=>input.onkeydown({key,preventDefault(){}});
const select=i=>list.onclick({target:{closest:()=>({dataset:{option:i}})}});
const rows=html=>[...html.matchAll(/class="zg-result-row" href="([^"]+)"/g)].map(m=>m[1]);
const sections=html=>[...html.matchAll(/data-category="([^"]+)"/g)].map(m=>m[1]);
assert(el.innerHTML.includes('Search the Zoo'));
assert(el.innerHTML.includes('role="combobox"'));
input.onfocus();
assert.equal(input['aria-expanded'],'true');
assert.equal((list.innerHTML.match(/role="option"/g)||[]).length,5);
assert(list.innerHTML.includes('CNOT cancellation'));
assert(!/rs-size|[0-9]+ (rules?|matches?)[< ]/.test(list.innerHTML));
assert(!list.innerHTML.includes('rs-context'));
// Typing while the index is still building must not block, show partial
// results or bring back a stale term after a second edit.
assert.equal(idle.length,1);
idle.shift()({timeRemaining:()=>5});
assert.equal(idle.length,1);
document.activeElement=input;
type('wrong term');
type('CX ca');
assert(hits.innerHTML.includes('Searching…'));
assert.equal(location.hash,'#explore?q=CX+ca');
for(let i=0;idle.length&&i<2000;i++)idle.shift()({timeRemaining:()=>5});
assert.equal(idle.length,0);
assert(!hits.innerHTML.includes('Searching…')&&!hits.innerHTML.includes('wrong term'));
assert(list.innerHTML.indexOf('CNOT cancellation')<list.innerHTML.indexOf('id="rs-1"'));
list.children=Array.from({length:6},(_,i)=>({id:'rs-'+(i-1),setAttribute(){},scrollIntoView(){}}));
key('ArrowDown');assert.equal(input['aria-activedescendant'],'rs-0');
key('Enter');
assert(list.hidden&&!input['aria-activedescendant']);
assert.equal(input.value,'CNOT cancellation');
assert.equal(location.hash,'#explore?q=CNOT+cancellation');
const exact=['#rule/real/CX%C2%B2','#presentation/acr/R4'];
assert.deepEqual(rows(hits.innerHTML),exact);
assert.deepEqual(rows(navigate(location.hash)),exact);
for(const term of ['CNOT cancellation','CX cancellation','controlled-NOT cancellation']){
  const html=search(term);
  assert.deepEqual(rows(html),exact);
  assert.deepEqual(sections(html),['rule']);
  assert(html.includes('Blake · 2026c')&&html.includes('Amy, Chen and Ross · 2018'));
  assert(html.includes('Rewrite rules <span>2</span>'));
}
for(const term of ['CNOT','CX','CNO','H','T']){
  const html=search(term,'rule');
  assert.equal(rows(html).length,24,term);
  assert(html.includes('Next →'));
  assert.deepEqual(sections(html),['rule']);
}
type('Clifford T');
assert(list.innerHTML.includes('Clifford+T'));
key('Escape');assert(list.hidden&&input.value==='Clifford T');
type('Mak');
assert(list.innerHTML.includes('Makary (2026a)')&&list.innerHTML.includes('Makary (2026b)'));
select(0);
assert.equal(input.value,'Makary 2026a');
assert.equal(sections(hits.innerHTML)[0],'paper');
assert(hits.innerHTML.includes('#papers/dyadic'));
assert(!hits.innerHTML.includes('#papers/makary"'));
assert.equal(rows(search('2612.27300'))[0],'#papers/equa');
for(const [term,key] of [
  ['Shubhangi Seth','nf180303228'],['Shubangi Seth','nf180303228'],
  ['10.1103/PhysRevA.95.022316','arxiv160601904'],['Mark Howard','arxiv160601904'],
  ['2602.11035v2','arxiv260211035'],['Shawn X. Cui','syn150403383'],
  ['Quantum Circuit Synthesis Using the Qudit Phase Gadget Method','nf250412710']
])assert(rows(search(term,'paper')).includes('#papers/'+key),term);
assert(rows(search('1606.01904','problem')).includes('#open/parity-isotropy'));
for(const [term,href] of [['Unitary group','#synthesis'],['Circuit rules','#rules/all'],['Illustrated rules','#rules/all'],['Matrix rules','#rules/matrix'],['Matrix presentations','#map/matrix']]){
  assert.equal(rows(search(term,'page'))[0],href,term);
}
const synthesisHit=search('Error tolerance','page');
assert.equal(rows(synthesisHit)[0],'#synthesis');
assert(synthesisHit.includes('Exact and approximate synthesis')&&!synthesisHit.includes('Definition and example'));
assert.equal(rows(search('Circuit family graph'))[0],'#families/all');
assert.equal(rows(search('Recursive Clifford form'))[0],'#normal-forms/completeness/qubit');
assert.equal(rows(search(problems[0].title))[0],'#open/'+problems[0].id);
for(const term of ['√Π','sqrt-Pi','sqrt Pi']){
  assert.deepEqual(rows(search(term,'family')).sort(),['ct','gaussian','qubit'].map(k=>'#families/results/'+k));
  assert(rows(search(term,'problem')).includes('#open/sqrt-pi'));
}
for(const term of ['Π₂','Π₃','Π₄','Πₖ'])assert(rows(search(term,'paper')).includes('#papers/freequantum'),term);
assert(rows(search('Π₂','result')).some(h=>h.startsWith('#explore/pik?')));
assert.equal(rows(search('Clifford-cyclotomic','family'))[0],'#families/results/cyclotomic');
const compiled=search('Compiled by the Zoo','problem');
assert.deepEqual(rows(compiled).sort(),problems.filter(p=>!p.sources.length).map(p=>'#open/'+p.id).sort());
assert(compiled.includes('Completeness · Compiled by the Zoo'));
assert(!search('EquaCert','problem').includes('#open/ct"'));
for(const [id,key] of [['ct','bst'],['bscs','bscs'],['gaussian','dyadicunitary']]){
  const item=problems.find(p=>p.id===id);
  const hits=search(item.title,'problem');
  assert.equal(rows(hits)[0],'#open/'+id);
  assert(hits.includes(PAPERS[key].short+' · '+citationYear(PAPERS[key])),id);
}
assert(rows(search('Clifford + T completeness','result')).some(x=>x.startsWith('#explore/ct?')));
const all=search('Clifford+T');
assert.equal(rows(all)[0],'#families/results/ct');
assert.deepEqual(sections(all).sort(),['family','form','paper','problem','result','rule','set','synthesis']);
assert(all.includes('q=Clifford%2BT&amp;category=rule'));
const second=navigate('#explore?q=Clifford%2BT&category=rule&page=2');
assert.equal(rows(second).length,24);
assert(second.includes('Previous')&&second.includes('Next'));
assert(!rows(second).some(x=>rows(all).includes(x)));
const target=rows(search('Clifford+T','result'))[0].replaceAll('&amp;','&');
assert(navigate(target).includes('href="#explore?q=Clifford%2BT&amp;category=result"'));
assert.deepEqual(sections(search('Clifford+T','__proto__')),sections(all));
assert(!search('<img src=x>').includes('<img src=x>'));
assert(search('no-such-rule-zzz').includes('No matches'));
type('');assert.equal(location.hash,'#explore');
assert(!sections(hits.innerHTML).length);
assert(!hits.innerHTML.includes('matches'));
// Each visible entry must be reachable exactly once via its category.
function allLinks(term,category){
  const found=[];
  for(let page=1;page<100;page++){
    const html=navigate('#explore?'+new URLSearchParams({q:term,category,page}));
    found.push(...rows(html));
    if(!html.includes('Next →'))break;
  }
  return found.sort();
}
for(const paper of ['tofhad','cvgsa','comfort','whitedots','blake','affine']){
  const expected=circuitRuleEntries.flatMap(s=>s.rows.filter(r=>s.paper===paper||diagramSource(s,r)===paper).map(r=>catalogueLink(s,r))).sort();
  for(const term of [PAPERS[paper].title,PAPERS[paper].id,sourceEditions[paper]?.[2]].filter(Boolean))
    assert.deepEqual(allLinks(term,'rule'),expected,term);
}
assert.deepEqual(allLinks('Rewrite rules','rule'),circuitRuleEntries.flatMap(s=>s.rows.map(r=>catalogueLink(s,r))).sort());
assert.deepEqual(allLinks('Rule sets','set'),circuitRuleEntries.map(s=>s.href).sort());
assert.deepEqual(allLinks('Synthesis','synthesis').map(x=>x.replaceAll('&amp;','&')).sort(),
  [...synthesisData.searchIndex.keys()].sort());
assert(rows(search('Kliuchnikov isometry','synthesis')).some(x=>x.includes('target=isometry')));
assert.deepEqual(allLinks('Papers','paper'),Object.keys(PAPERS).map(k=>'#papers/'+k).sort());
assert.deepEqual(allLinks('Normal forms','form'),normalData.forms.map(normalForms.permanent).sort());
assert.deepEqual(allLinks('Open problems','problem'),problems.map(p=>'#open/'+p.id).sort());
assert.deepEqual(allLinks('Circuit families','family'),[...circuitFamilies.keys()].map(k=>familyResultsURL(k)).sort());
assert(!search('Notes from the Zookeepers').includes('#compare'));
console.log('Global search, public records, aliases, category filters, pagination, shortcuts and autocomplete passed.');
`,ctx);
