'use strict';
// Test the same catalogue, source links, SVG and controls as the live page.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const parts=new Map(), get=key=>{
  if(!parts.has(key))parts.set(key,{querySelector:get,querySelectorAll:()=>[],focus(){},showModal(){this.open=true},close(){this.open=false}});
  return parts.get(key);
};
const ctx=vm.createContext({assert,console,URLSearchParams,lastPage:'',location:{hash:''},el:get('#page'),$:get,
  ext:(url,label)=>'<a href="'+url+'">'+label+'</a>',
  norm:s=>s.toLowerCase(),icon:()=>'',history:{replaceState(a,b,value){ctx.location.hash=value}}});
for(const [,file] of html.matchAll(/<script defer src="(.+?)\?/g)){
  if(file!=='src/shared/app.js')vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
}
vm.runInContext(`
const {forms,classes,topics}=normalData;
const sources=new Set();
const formById=id=>forms.find(f=>f.id===id);
const depth=formById('t-depth');
const paperById=id=>PAPERS[depth.refs.find(r=>PAPERS[r.key].id===id).key];
assert.match(paperById('1308.4134').scope,/T-count/);
assert.doesNotMatch(paperById('1308.4134').scope,/T-depth/);
assert.match(paperById('1903.12456').scope,/clean ancillas/);
assert.match(formById('dyadic').guarantee,/min[(]n, k[)]/);
assert.equal(formById('dyadic').word,'D₁ D₂ [k≥3 D₃ ] A Xᵃ@1|Xᵇ@2|Xᶜ@3 #ζᵐ');
assert(formById('genpzx').word.endsWith(' #ω₈ᵏ'));
assert.equal(formById('pauli-v').word,'B V₁ V₂ … Vₜ');
assert.equal(PAPERS[formById('pauli-v').refs[0].key].id,'1412.1033');
assert.equal(formById('cs-many').refs[0].key,'csOptimal');
assert.equal(formById('cs-two').word,'C R₁ R₂ … Rₖ');
function checkCorrection(f,html){
  const count=({photon:3,matchgate:1})[f.id]||0;
  const start='<details class="source-notes" data-note-for="nf-'+f.id+'"><summary>Correction notes</summary>';
  assert.equal(html.split(start).length,count?2:1,f.id);
  if(!count)return;
  const block=html.split(start)[1].split('</details>')[0];
  const notes=normalData.corrections[f.id].entries;
  assert.equal(notes.length,count);
  for(const entry of notes){
    assert(entry.links.length>=2);
    for(const text of [entry.label,entry.issue,entry.basis])assert(block.includes(esc(text)));
    for(const [url] of entry.links)assert(block.includes(url)&&url.startsWith('https://'));
  }
}

assert.equal(new Set(forms.map(f=>f.id)).size,forms.length);
const list=$('#nf-list');
const ids=()=>Array.from(list.innerHTML.matchAll(/data-form="([^"]+)"/g),m=>m[1]);
const show=(hash='#normal-forms')=>{
  location.hash=hash;
  normalForms.render(...hash.split('?')[0].split('/').slice(1));
  assert.doesNotMatch(list.innerHTML,/NaN|undefined|Infinity/);
};
const expected=rows=>assert.deepEqual(ids().sort(),rows.map(f=>f.id).sort());
const choose=value=>{$('#nf-family').value=value;$('#nf-family').onchange()};
const query=value=>{$('#nf-search').value=value;$('#nf-search').oninput()};
const purpose=(value,checked=true)=>$('#nf-purposes').onchange({target:{value,checked}});
show();
expected(forms);
assert(el.innerHTML.includes('The same circuit family can admit several normal forms, each suited to a different purpose.'));
assert.doesNotMatch(el.innerHTML,/nf-tabs|Read blocks from left|Search this category/);
assert.deepEqual(ids().slice(0,4),['shallow','global-four','isometry-layers','genpzx']);
function checkFormOrder(){
  const first=new Map();
  for(const id of ids()){
    const f=formById(id);
    const key=f.refs.map(r=>r.key).sort(comparePaperKeys)[0];
    if(first.has(f.family))assert(comparePaperKeys(first.get(f.family),key)<=0,f.family+' / '+id);
    first.set(f.family,key);
  }
}
checkFormOrder();
const grouped=new Map();
for(const f of forms){
  if(!grouped.has(f.family))grouped.set(f.family,[]);
  grouped.get(f.family).push(f);
}
const groups=list.innerHTML.split('<section class="nf-group">').slice(1);
assert.equal(groups.length,grouped.size);
const all=list.innerHTML;
for(const [family,rows] of grouped){
  const sections=groups.filter(g=>g.startsWith('<h2>'+esc(family)+'</h2>'));
  assert.equal(sections.length,1,family);
  assert.equal(sections[0].split('<article ').length-1,rows.length);
  for(const f of rows){
    assert(sections[0].includes('data-form="'+f.id+'"'));
    assert(sections[0].includes(esc(f.scope))&&sections[0].includes(normalCircuit(f)));
  }
  const option=Array.from(el.innerHTML.matchAll(/<option value="([^"]+)">([^<]+)<[/]option>/g)).find(m=>m[2]===esc(family));
  assert(option,family);
  choose(option[1]);expected(rows);
  assert(location.hash.includes('family='+option[1]));
  show(location.hash);expected(rows);
}
// Dimension describes an individual wire. Cover each specialisation, while
// counting each record only once when dimensions are unrestricted.
const dimension=value=>{$('#nf-dim').value=value;$('#nf-dim').onchange()};
const nonBinary='qutrit qutrit-t qudit symplectic qudit-t pbs triangle photon rectangular bloch'.split(' ');
const settings={
  qubit:forms.filter(f=>!f.filters&&!nonBinary.includes(f.id)).map(f=>f.id),
  qutrit:['qutrit','qutrit-t','qudit','qudit-gadgets','phase-affine','hierarchy','qif','alt-n','sym-n','symplectic'],
  qudit:['qudit','qudit-t','qudit-gadgets','phase-affine','hierarchy','qif','alt-n','sym-n','symplectic'],
  optical:['pbs','triangle','photon','rectangular','bloch']
};
assert.match(el.innerHTML,/aria-label="Dimension" id="nf-dim"/);
for(const [key,expected] of Object.entries(settings)){
  expected.push(...forms.filter(f=>f.filters?.dims.includes(key)).map(f=>f.id));
  show();dimension(key);
  assert.deepEqual(ids().sort(),expected.sort(),key);
  assert.equal(location.hash,'#normal-forms?dim='+key);
  show(location.hash);assert.equal($('#nf-dim').value,key);
  assert.deepEqual(ids().sort(),expected);
  purpose('completeness');
  assert.deepEqual(ids().sort(),expected.filter(id=>formById(id).category==='completeness'));
  assert.equal(list.innerHTML.split('data-proof-kind="normal"').length-1,ids().length);
}
// Target width counts data wires. Diagram examples do not determine the scope.
const width=value=>{$('#nf-size').value=value;$('#nf-size').onchange()};
const fixedSizes={1:'swap-stairs real-one euler ma qutrit-t cyclotomic v-count qudit-t alternating hierarchy pauli-v opposite-angle-kickback'.split(' '),
  2:'swap-stairs pauli-standard cs-two cx-classes three-cx kak'.split(' '),
  3:'swap-stairs cs-three'.split(' '),
  4:'stairs'.split(' ')};
const general=forms.filter(f=>!Object.values(fixedSizes).flat().includes(f.id));
assert.match(el.innerHTML,/aria-label="Target size" id="nf-size"/);
for(const value of ['1','2','3','4','n']){
  show();width(value);
  const fixed=fixedSizes[value]||[];
  const valid=general.filter(f=>value==='n'||(f.id==='rectangular'?Number(value)>=3:
    ['shannon','cs-many'].includes(f.id)?Number(value)>=2:true));
  expected([...valid,...fixed.map(formById)]);
  assert.equal(location.hash,'#normal-forms?size='+value);
  const filtered=ids();show(location.hash);
  checkFormOrder();
  assert.equal($('#nf-size').value,value);assert.deepEqual(ids(),filtered);
  if(fixed.length)assert(fixed.includes(filtered[0]));
}
assert(!ids().includes('stairs')&&ids().includes('sym-n')&&ids().includes('alt-n'));
show('#normal-forms?size=4');assert.equal(ids()[0],'stairs');
query('NOT CNOT Toffoli');assert.equal(ids()[0],'stairs');
show('#normal-forms?family=x-cx-ccx&dim=qubit&size=4&purpose=completeness&construction=sequences&guarantee=uniqueness');
assert.deepEqual(ids(),['stairs']);
const small=formById('swap-stairs');
for(const w of ['1','2','3','1']){
  width(w);assert.deepEqual(ids(),['swap-stairs']);
  const view={...small,...small.bySize[w]};
  assert.equal(view.rails,Number(w));
  assert(list.innerHTML.includes(normalCircuit(view)));
  list.onclick({target:{closest:s=>s==='button[data-form]'?{dataset:{form:small.id}}:null}});
  assert($('.nf-detail').innerHTML.includes(normalCircuit(view,true)));
  $('button').onclick();
}
width('');assert.deepEqual(ids(),['swap-stairs','stairs']);
width('n');assert.deepEqual(ids(),[]);
list.onclick({target:{closest:s=>s==='[data-nf-reset]'}});
assert.equal($('#nf-size').value,'');assert.equal(list.innerHTML,all);
show('#normal-forms?dim=qutrit&size=1');assert(ids().includes('qutrit-t')&&!ids().includes('ma'));
width('4');assert(ids().includes('qutrit')&&!ids().includes('qutrit-t')&&!ids().includes('stairs'));
width('n');assert.equal($('#nf-size-hint').textContent,'');
dimension('optical');assert(ids().includes('rectangular'));
assert($('#nf-size-hint').textContent.includes('minimum width'));width('2');assert(!ids().includes('rectangular'));
$('#nf-clear').onclick();assert.equal(location.hash,'#normal-forms');assert.equal($('#nf-size').value,'');
show('#normal-forms?size=constructor');assert.equal(location.hash,'#normal-forms');
show('#normal-forms?dim=qutrit&purpose=completeness');
assert.deepEqual(ids().sort(),['alt-n','phase-affine','qudit','qutrit','sym-n','symplectic']);
choose('qudit-clifford');query('symplectic');show(location.hash);
assert.deepEqual(ids().sort(),['qudit','symplectic']);
$('#nf-clear').onclick();
assert.equal($('#nf-dim').value,'');assert.equal(location.hash,'#normal-forms');
assert.equal(list.innerHTML,all);
dimension('qudit');purpose('optimisation');assert.deepEqual(ids(),[]);
list.onclick({target:{closest:s=>s==='[data-nf-reset]'}});
assert.equal(list.innerHTML,all);
show('#normal-forms?dim=constructor');assert.equal(location.hash,'#normal-forms');
purpose('optimisation');
assert(list.innerHTML.includes('data-proof-id="ma" data-proof-kind="normal"'));
assert.equal(all.split(proofStatus.legend('Formal checks')).length,2);
const normalStates={qubit:'human',real:'machine','real-one':'machine',qutrit:'machine',
  qudit:'human',symplectic:'human',stairs:'human',clausal:'machine',ma:'human',
  'alt-n':'human','sym-n':'human',affine:'human',dihedral:'human'};
for(const entry of all.split('<article ').slice(1)){
  const row=entry.split('</article>')[0],id=row.match(/data-form="([^"]+)"/)[1];
  assert.equal(row.split('data-proof-id=').length-1,1,id);
  const state=normalStates[id]||'none';
  assert(row.includes('class="pv-mark pv-'+state+' pv-small"'),id);
  assert(row.split('data-proof-kind="normal"')[1].split('</button>')[0].endsWith('</svg>'),id);
  assert(row.includes('data-proof-id="'+id+'" data-proof-kind="normal"'),id);
  assert(!row.split('class="nf-refs"')[1].includes('data-proof-id'),id);
  const proof=proofStatus.details(id,'normal',0);
  assert(proof.includes('Normal form verification')&&proof.includes(esc(formById(id).name)),id);
  assert.equal(proof.includes('Author review'),id==='stairs',id);
  assert.equal(proof.includes('collaborator confirmed'),state==='human'&&id!=='stairs',id);
  assert.equal(proof.includes('no public proof link'),id==='ma',id);
  if(state!=='none'&&id!=='ma')assert(proof.includes('/EquaCert/blob/'),id);
  if(state==='machine')assert(proof.includes('pv-status pv-machine'),id);
  if(id==='clausal')assert(proof.includes('ClausalForm.agda#L76')&&!proof.includes('CNOT/Sound.agda'));
}
show();
// Browse by the guarantees of this form, independently of its purposes.
const uniqueIds='qubit real real-one qutrit qudit symplectic alt-n sym-n affine swap-stairs stairs mixed poly dihedral dyadic phase-affine euler pbs triangle photon ma qutrit-t cyclotomic cs-two pauli-v sample pzx graph alternating hierarchy'.split(' ');
const optimalIds='ma qutrit-t cyclotomic cs-two pauli-v v-count global-four cx-classes parity-network t-count parity-layers t-depth internal-h three-cx matchgate'.split(' ');
const boundIds='qudit-gadgets bruhat gs-lc shallow linear rectangular isometry-layers tableau genpzx qudit-t bloch sample global-four cx-classes three-cx matchgate'.split(' ').sort();
const blankIds='cs-many clausal pauli-standard cs-three channel instrument fermion kak shannon qif'.split(' ');
for(const f of forms.filter(f=>f.filters)){
  if(!f.filters.kinds.length)blankIds.push(f.id);
  for(const kind of f.filters.kinds)({uniqueness:uniqueIds,optimality:optimalIds,bounds:boundIds})[kind].push(f.id);
}
boundIds.sort();
const bar=$('#nf-guarantees');
const filters=Array.from(el.innerHTML.split('id="nf-guarantees"')[1].split('</div>')[0].matchAll(/value="([^"]*)" aria-pressed/g),
  m=>({value:m[1],setAttribute(name,state){this[name]=state}}));
bar.querySelectorAll=()=>filters;
const guarantee=value=>{
  bar.onclick({target:{closest:()=>filters.find(b=>b.value===value)}});
  assert.deepEqual(filters.filter(b=>b['aria-pressed']==='true').map(b=>b.value),[value]);
};
assert.deepEqual(filters.map(b=>b.value),['','uniqueness','optimality','bounds']);
for(const {value} of filters.slice(1)){
  guarantee(value);
  assert.equal(location.hash,'#normal-forms?guarantee='+value);
  const hits=ids();
  assert(hits.length&&$('#nf-prompt').textContent.endsWith('?'));
  for(const block of list.innerHTML.split('<article ').slice(1))assert(block.includes('data-kind="'+value+'"'));
  show(location.hash);assert.deepEqual(ids(),hits);
}
guarantee('bounds');assert.deepEqual(ids().sort(),boundIds);
query('optimality');assert.deepEqual(ids().sort(),boundIds.filter(id=>optimalIds.includes(id)));
query('');
guarantee('uniqueness');assert.deepEqual(ids().sort(),uniqueIds.sort());
guarantee('optimality');assert.deepEqual(ids().sort(),optimalIds.sort());
purpose('optimisation');choose('clifford-plus-t');assert.deepEqual(ids().sort(),['ma','t-depth']);
query('uniqueness');assert.deepEqual(ids(),['ma']);
show(location.hash);assert.deepEqual(ids(),['ma']);
$('#nf-clear').onclick();
assert.equal(list.innerHTML,all);assert.equal(location.hash,'#normal-forms');
show('#normal-forms?dim=qutrit&purpose=completeness&guarantee=uniqueness');
assert.deepEqual(ids().sort(),['alt-n','phase-affine','qudit','qutrit','sym-n','symplectic']);
assert.equal(list.innerHTML.split('data-proof-kind="normal"').length-1,6);
$('#nf-clear').onclick();
query('Resource bounds');assert.deepEqual(ids().sort(),boundIds);
query('Optimality');assert.deepEqual(ids().sort(),optimalIds);
query('Uniqueness');assert.deepEqual(ids().sort(),uniqueIds);
query('Uniqueness Optimality');assert.deepEqual(ids().sort(),uniqueIds.filter(id=>optimalIds.includes(id)));
show('#normal-forms?guarantee=unknown');assert.equal(location.hash,'#normal-forms');
guarantee('optimality');guarantee('');assert.equal(list.innerHTML,all);
for(const row of all.split('<article ').slice(1)){
  const f=formById(row.match(/data-form="([^"]+)"/)[1]);
  const blank=blankIds.includes(f.id);
  assert.equal(row.includes('<p class="nf-guarantee"></p>'),blank,f.id);
  assert.equal(row.includes('data-kind="uniqueness"'),uniqueIds.includes(f.id),f.id);
  assert.equal(row.includes('data-kind="optimality"'),optimalIds.includes(f.id),f.id);
  assert.equal(row.includes('data-kind="bounds"'),boundIds.includes(f.id),f.id);
  if(blank)continue;
  assert(row.includes('data-claim="'+f.id+'"')&&row.includes('class="nf-tag"')&&row.includes('class="nf-scope-note"'),f.id);
  assert(!row.includes(esc(f.guarantee)),f.id);
  list.onclick({target:{closest:s=>s==='button[data-claim]'?{dataset:{claim:f.id}}:null}});
  assert($('.nf-detail').open&&$('.nf-detail').innerHTML.includes(esc(f.guarantee)),f.id);
  $('button').onclick();
}
console.log('Guarantees checked for all forms, including filters, search, shared links and details.');
show();
const purposes=Array.from(el.innerHTML.matchAll(/name="purpose" value="([^"]+)"/g),m=>m[1]);
const allPurposes=$('#nf-all-purposes'),picker=$('#nf-purposes');
const boxes=purposes.map(value=>({value,checked:false}));
picker.querySelectorAll=selector=>selector==='input[name="purpose"]'?boxes:[];
const checkedPurposes=()=>boxes.filter(box=>box.checked).map(box=>box.value);
const selectAll=()=>{
  allPurposes.checked=!allPurposes.checked;
  picker.onchange({target:allPurposes});
  assert(allPurposes.checked);
  assert.deepEqual(checkedPurposes(),[]);
  assert.equal($('#nf-choice').textContent,'All purposes');
  assert(!location.hash.includes('purpose='));
};
assert(el.innerHTML.indexOf('id="nf-all-purposes"')<el.innerHTML.indexOf('name="purpose"'));
assert(el.innerHTML.includes('id="nf-all-purposes"')&&allPurposes.checked);
selectAll();expected(forms);
show('#normal-forms/others');assert(!allPurposes.checked);
selectAll();expected(forms);
show();choose('qubit-clifford');query('Selinger');
const familySearch=location.hash;
purpose('sampling');assert.equal(ids().length,0);
purpose('completeness');show(location.hash);
assert(!allPurposes.checked);
assert.deepEqual(checkedPurposes(),['completeness','sampling']);
selectAll();assert.equal(location.hash,familySearch);assert.deepEqual(ids(),['qubit']);
purpose('sampling');purpose('sampling',false);
assert(allPurposes.checked);assert.equal(location.hash,familySearch);
assert.deepEqual(ids(),['qubit']);
// Construction is independent of family, dimension, purpose and guarantee.
show();
assert.match(el.innerHTML,/<aside id="nf-filters".*id="nf-construction".*<[/]aside>/s);
const methodBar=$('#nf-construction');
const methods=Array.from(el.innerHTML.split('id="nf-construction"')[1].split('</div>')[0].matchAll(/value="([^"]*)" aria-pressed/g),
  m=>({value:m[1],setAttribute(name,state){this[name]=state}}));
methodBar.querySelectorAll=()=>methods;
const construct=value=>{
  methodBar.onclick({target:{closest:()=>methods.find(b=>b.value===value)}});
  assert.deepEqual(methods.filter(b=>b['aria-pressed']==='true').map(b=>b.value),[value]);
};
assert.deepEqual(methods.map(b=>b.value),['','recursive','stages','sequences']);
assert(el.innerHTML.includes('>Variable-length words</button>'));
assert.doesNotMatch(el.innerHTML,/>(Gate sequences|Parities &amp; polynomials|Meshes)<[/]button>/);
const classified=new Set();
for(const {value} of methods.slice(1)){
  construct(value);
  const hits=ids();
  assert(hits.length&&hits.length===new Set(hits).size);
  hits.forEach(id=>classified.add(id));
  assert.equal(location.hash,'#normal-forms?construction='+value);
  show(location.hash);assert.deepEqual(ids(),hits);
}
const untagged=forms.filter(f=>!classified.has(f.id)).map(f=>f.id).sort();
assert.deepEqual(untagged,['dyadic','parity-layers','poly','rectangular',
  ...forms.filter(f=>f.filters&&!f.filters.methods.length).map(f=>f.id)].sort());
construct('stages');assert(ids().includes('bruhat')&&ids().includes('dihedral')&&!ids().includes('ma'));
construct('sequences');assert(ids().includes('ma')&&ids().includes('clausal')&&!ids().includes('bruhat'));
construct('');expected(forms);
construct('recursive');
for(const id of ['qubit','qutrit','qudit','shannon','matchgate','triangle'])assert(ids().includes(id));
for(const id of ['ma','real-one','rectangular'])assert(!ids().includes(id));
dimension('optical');assert.deepEqual(ids(),['triangle']);
show('#normal-forms?dim=optical&construction=mesh');
assert.equal(location.hash,'#normal-forms?dim=optical&q=Meshes');
assert.deepEqual(ids().sort(),['rectangular','triangle']);
show('#normal-forms?construction=polynomial');
assert.equal(ids().length,10);
assert.equal($('#nf-search').value,'Parities & polynomials');
show(location.hash);assert.equal(ids().length,10);
query('mesh');assert.deepEqual(ids().sort(),['matchgate','rectangular','triangle']);
query('phase polynomials');assert(ids().includes('t-count')&&ids().includes('shallow'));
query('parities');assert(ids().includes('dihedral'));
query('variable-length words');assert(ids().includes('ma'));
query('gate sequences');assert(ids().includes('ma'));
show('#normal-forms?construction=mesh&q=rectangular');assert.deepEqual(ids(),['rectangular']);
show('#normal-forms?family=qubit-clifford&dim=qubit&construction=recursive&purpose=completeness&guarantee=uniqueness&q=Selinger');
assert.deepEqual(ids(),['qubit']);
$('#nf-clear').onclick();
assert.equal(list.innerHTML,all);assert.equal(location.hash,'#normal-forms');
show('#normal-forms?construction=constructor');assert.equal(location.hash,'#normal-forms');
construct('sequences');choose('clifford-plus-t');query('Matsumoto');
assert(ids().includes('ma'));
show();
const readingOpen='<details class="nf-reading" open>';
function checkRelated(f,markup){
  const refs=f.related||[];
  for(const group of [f.refs,refs]){
    const positions=group.slice().sort((a,b)=>comparePaperKeys(a.key,b.key))
      .map(r=>markup.indexOf('href="'+esc(pageURL(r.key,r.page))+'"'));
    assert(positions.every((p,i)=>p>=0&&(!i||positions[i-1]<=p)),f.id);
  }
  const inline='<div class="nf-related">';
  assert.equal(markup.split(inline).length-1,Number(refs.length===1),f.id);
  assert.equal(markup.includes('<details class="nf-reading"'),refs.length>1,f.id);
  if(refs.length===1){
    const block=markup.split('<div class="nf-refs">')[1].split('</div>')[0];
    const [main,note]=block.split(inline);
    for(const ref of f.refs)assert(main.includes(esc(pageURL(ref.key,ref.page))),f.id);
    assert(note.includes(esc(pageURL(refs[0].key,refs[0].page))),f.id);
    assert(note.includes(esc(refs[0].note)),f.id);
  }
}
for(const row of all.split('<article ').slice(1)){
  checkRelated(formById(row.match(/data-form="([^"]+)"/)[1]),row.split('</article>')[0]);
}
assert(!all.includes(readingOpen));
show();query('2212.06928');assert.deepEqual(ids(),['isometry-layers']);
show();query('2210.16195');assert.deepEqual(ids(),['pzx']);
checkRelated(formById('pzx'),list.innerHTML);
show();query('Mazumder');assert.deepEqual(ids(),['t-count']);
assert(list.innerHTML.includes(readingOpen));
show(location.hash);assert(list.innerHTML.includes(readingOpen));
query('');assert.equal(list.innerHTML,all);
purpose('verification');assert(ids().includes('instrument'));
for(const [category,added] of Object.entries({
  completeness:['real-one','clausal','pauli-standard'],
  optimisation:['global-four','cx-classes','parity-network','parity-layers'],
  others:['instrument']
})){
  for(const id of added)assert.equal(formById(id).category,category,id);
}
const variants=formById('cx-classes').variants;
assert.deepEqual(variants.map(v=>v.word.split('⊕').length-1),[0,1,2,3]);
assert.equal(normalCircuit(formById('instrument')).split('class="nf-classical"').length-1,2);
const covered=new Set();
for(const key of purposes){
  show();purpose(key);
  assert(ids().length,key);
  ids().forEach(id=>covered.add(id));
  const visible=ids();show(location.hash);assert.deepEqual(ids(),visible);
  assert(el.innerHTML.includes('value="'+key+'" checked'));
}
assert.equal(covered.size,forms.length);
show();choose('qubit-clifford');
expected(forms.filter(f=>f.family==='Qubit Clifford'));
purpose('completeness');assert.deepEqual(ids(),['qubit']);
purpose('sampling');assert.deepEqual(ids(),['sample','qubit']);
assert.equal($('#nf-choice').textContent,'2 purposes');
const share=location.hash;show(share);assert.deepEqual(ids(),['sample','qubit']);
query('Selinger');assert.deepEqual(ids(),['qubit']);
query('');purpose('completeness',false);assert.deepEqual(ids(),['sample']);
$('#nf-clear').onclick();
assert(allPurposes.checked);assert.deepEqual(checkedPurposes(),[]);
assert.equal(location.hash,'#normal-forms');
assert.equal(list.innerHTML,all);
choose('clifford-plus-t');assert.deepEqual(ids().sort(),['alternating','ma','opposite-angle-kickback','pauli-standard','t-depth']);
assert(list.innerHTML.includes('<h2>Clifford+T</h2>'));
for(const {family} of forms)assert.doesNotMatch(family,/ [+]|[+] /);

choose('');purpose('synthesis');purpose('optimisation');
assert.equal(ids().filter(id=>id==='cs-two').length,1);
assert(ids().includes('ma')&&ids().includes('shannon'));
query('unknownxyz');assert(list.innerHTML.includes('No matches'));
list.onclick({target:{closest:s=>s==='[data-nf-reset]'}});
assert.equal(list.innerHTML,all);
assert($('#nf-clear').hidden);
for(const c of Object.keys(classes)){
  const rows=forms.filter(f=>f.category===c);
  show('#normal-forms/'+c);expected(rows);
  show(location.hash);expected(rows);
  for(const t of new Set(rows.map(f=>f.topic))){
    show('#normal-forms/'+c+'?family='+t);
    expected(rows.filter(f=>f.topic===t));
  }
}
show('#normal-forms?family=not-a-family&purpose=unknown');expected(forms);
assert.equal(location.hash,'#normal-forms');
for(const f of forms){
  assert(classes[f.category]&&topics[f.topic]&&f.family&&f.scope&&f.purpose&&f.guarantee&&f.legend&&f.word&&f.name,f.id);
  assert(f.refs.length>0);
  const svg=normalCircuit(f);
  assert(svg.includes('role="img"')&&svg.includes('aria-label=')&&svg.includes('viewBox='));
  let span=false;
  for(const col of f.word.split(' ')){
    if(col.startsWith('[')){assert(!span);span=true;continue}
    if(col===']'){assert(span);span=false;continue}
    const used=new Set();
    for(const part of col.replace(/^!/,'').split('|')){
      const [tag,ids]=part.split('@');
      assert(tag.length);
      const wires=ids?Array.from(ids,Number):Array.from({length:f.rails},(_,i)=>i+1);
      wires.forEach((v,i)=>{
        assert(!used.has(v)&&v>=1&&v<=f.rails&&(!i||v===wires[i-1]+1),f.id+' '+col);
        used.add(v);
      });
    }
  }
  assert(!span);
  const url='#normal-forms/'+f.category+'/'+f.id;
  location.hash=url;normalForms.render(f.category,f.id);
  assert.equal(list.innerHTML.split('<article ').length-1,1);
  assert.equal(list.innerHTML.includes('class="nf-method"'),classified.has(f.id),f.id);
  assert.equal(list.innerHTML.includes('data-proof-kind="normal"'),true,f.id);
  const views=f.variants?.map(v=>({...f,...v}))||[f];
  for(const view of views)assert(list.innerHTML.includes(normalCircuit(view)));
  assert(list.innerHTML.includes(esc(f.guarantee)));
  assert(!list.innerHTML.includes(readingOpen));
  checkRelated(f,list.innerHTML);
  for(const ref of f.refs.concat(f.related||[])){
    const p=PAPERS[ref.key];
    assert(p&&p.title&&p.year&&p.authors&&p.short&&ref.where&&p.note&&p.scope);
    assert(normalForms.forPaper(ref.key).includes(url));
    assert(/^https:\\/\\//.test(pageURL(ref.key,ref.page)));
    assert(list.innerHTML.includes(esc(pageURL(ref.key,ref.page))));
    if(ref.note){
      assert(list.innerHTML.includes(esc(ref.note)));
      const deepLink=url+'?paper='+encodeURIComponent(ref.key);
      assert(normalForms.forPaper(ref.key).includes(deepLink));
      show(deepLink);
      checkRelated(f,list.innerHTML);
      assert.equal(list.innerHTML.includes(readingOpen),f.related.length>1,f.id);
      show(url);
    }
    sources.add(articleURL(p));
  }
  list.onclick({target:{closest:s=>s==='button[data-form]'?{dataset:{form:f.id}}:null}});
  assert($('.nf-detail').open&&$('.nf-detail').innerHTML.includes(url));
  assert.equal($('.nf-detail').innerHTML.includes('<b>Construction</b>'),classified.has(f.id),f.id);
  assert.equal($('.nf-detail').innerHTML.includes('data-proof-kind="normal"'),true,f.id);
  checkRelated(f,$('.nf-detail').innerHTML);
  assert($('.nf-detail').innerHTML.includes(esc(f.legend))&&$('.nf-detail').innerHTML.includes(esc(f.purpose)));
  for(const view of views)assert($('.nf-detail').innerHTML.includes(normalCircuit(view,true)));
  checkCorrection(f,list.innerHTML);
  checkCorrection(f,$('.nf-detail').innerHTML);
  $('button').onclick();assert(!$('.nf-detail').open);
}
location.hash='#normal-forms/optimisation?q=Matsumoto';
normalForms.render('optimisation');
assert(list.innerHTML.includes('Matsumoto–Amano form'));
assert.equal($('#nf-live').textContent,'1 matching normal form');
assert.equal(list.innerHTML.split('<article ').length-1,1);
assert(gateTree.markup(null).includes('href="'+graphFocusURL('qubit')+'"'));
console.log(forms.length,'drawings,',sources.size,'sources,',Object.keys(PAPERS).length,'papers total.');
console.log(grouped.size,'families,',purposes.length,'purposes, combined filters, old URLs, search, references and zoom passed.');
`,ctx);
