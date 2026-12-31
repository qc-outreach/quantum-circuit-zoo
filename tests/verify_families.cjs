'use strict';
// Run with Node.js. Check every linked destination and diagram, independently
// of the browser and of the mathematical proofs in the referenced papers.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const button={querySelectorAll:()=>[]};
const sandbox=vm.createContext({assert,console,URLSearchParams,
  ext:(url,label)=>'<a href="'+url+'">'+label+'</a>',
  location:{hash:''},el:{},norm:s=>s.toLowerCase(),
  source:s=>s.paper,ruleHref:(s,r)=>'#rule/'+s.id+'/'+encodeURIComponent(r[0]),toggleRules:()=>{},$:()=>button,icon:()=>''});
for(const [,file] of html.matchAll(/<script defer src="(.+?)\?/g)){
  if(file!=='src/shared/app.js')vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
}
vm.runInContext(`
assert.equal(Object.keys(FRAGMENTS).length,13);
assert.equal(figEdges.length,18);
assert.equal(familySubtitle('prime'),'Bian, Li et al.');
for(const [id,key,page] of [['ct','bst',15],['cs','blake',12]]){
  const g=circuitFamilies.get(id);
  assert(g.intro.includes(PAPERS[key].short),id);
  assert(familyStatements(g).includes(pageURL(key,page)),id);
}
assert.equal(familySubtitle('rev'),'Shende et al.');
for(const id of ['fullreal','imaginary','gaussian','superg']){
  assert.equal(familySubtitle(id),'Amy, Glaudell & Ross',id);
}
for(const id of [...Object.keys(FRAGMENTS),...Object.keys(mapOfFamilies.subfamilies)]){
  familyDetail(id);
  assert.doesNotMatch(el.innerHTML,/Direct inclusions|<h2>Connections|Compare the two minima|Phase-affine result/,id);
  if(id==='cxt')assert(el.innerHTML.includes('Makary · Theorem 1.1'));
  if(FRAGMENTS[id]?.group)assert(el.innerHTML.includes('Matrix generators'),id);
}
assert.deepEqual(Object.keys(figPositions).sort(),Object.keys(FRAGMENTS).sort());

// The repaired three-qubit proof uses CCZ and a negatively controlled K.
assert.equal(familySubtitle('integral'),'Amy');
familyCompleteness('integral');
const integralRows=el.innerHTML.split('<tbody>')[1].split('</tbody>')[0].split('<tr>').slice(1);
assert.equal(integralRows.length,2);
const [repaired,original]=integralRows;
assert(original.includes('W(E₈)'));
assert(original.includes('Theorem 4.1')&&original.includes('2407.11152#page=7'));
assert(!original.includes('data-proof-id="integral"')&&!original.includes('r_K'));
assert(repaired.includes('CCZ, NK')&&repaired.includes('O₈(ℤ[1/2])'));
assert(repaired.includes('r_K')&&repaired.includes('data-proof-id="integral"'));
assert.equal(el.innerHTML.split('data-proof-id="integral"').length,2);
assert.match(original,/Σ_D.*\\(33\\)/);
assert.match(repaired,/\\(97\\).*\\(100\\).*r_K/);
assert.match(repaired,/wires 1 and 2 when wire 0 is 0/);
for(const [id,expect] of Object.entries({
  rigv:/incomplete for these matrices/,cnot:/ω₈, X, T, CX/,qutrit:/corrected Euler scalar in \\(E\\) is ω₁₂/,
  cvvacuum:/19 equations/,cvzwlifting:/threshold may depend on n/,
  aqcclean:/\\(ca\\) of unbounded width/,bscs:/iK = ω₈H/,affine:/degree 3 for primes p ≥ 5/
})){
  familyCompleteness(id);
  assert.match(el.innerHTML,expect,id);
}
for(const id of ['fullreal','superg','imaginary','gaussian']){
  familyCompleteness(id);
  assert(!el.innerHTML.split('Proofs with direct sums')[0].includes('pv-none'),id);
}
// Family visits link to completeness without rendering any result or proof UI.
// Independent checks of the primary source and PDF location, including
// model variants. The DOI-only article has no PDF page fragment.
const primary={
  qubit:'crss:8 selinger:1',real:'crss:8 duncanreal:11',ct:'boykin:3 syn12120506:1',cyclotomic:'syn231107741:2 freequantum:4',
  cnot:'syn151002720:1 acr:3 dyadic:2',cxr:'nf160107363:9 dyadic:2',
  cs:'nf200105997:3 blake:7',bscs:'bscs:2',realch:'ch:2',
  tofhad:'syn190806076:12',integral:'syn190806076:10 tofhad:12',
  fullreal:'syn190806076:13',imaginary:'syn190806076:14',
  gaussian:'syn190806076:16',superg:'syn190806076:16',comfort:'comfort:7',
  rev:'syn0207001:9',mixedtoffoli:'whitedots:3',iwama:'syn0207001:7 iwamaDAC:2',
  cnotcat:'cnotcat:36',tofcat:'tofcat:12',prime:'prime:9',qutrit:'li:5 blake:7 prime:9',
  affine0:'affine:4',affine:'affine:8',polycontrol:'poly:5',
  exactqc:'barenco:1 universal:2',projectiveqc:'minimal:10',
  isometries:'syn150106911:1 extensions:8',ancillak:'quipper:6 extensions:10',
  channelk:'akn:9 extensions:13',allzx:'zxobservables:14',
  cqc:'control:12',aqcclean:'control:15',rigcontrol:'rig:5',hqc:'generalized:7',
  rigv:'rig:14',rigmodal:'mobits:3 rig:13',pureqml:'originalqml:10 qml:3',
  pbscontrol:'pbs:3',colouredpbs:'cpbs:3',cvpassiveminimal:'reck:0 universal:9',
  cvvacuum:'cvlov:4',cvfinitephoton:'cvlofi:10',cvgaussian:'cvgauss:14 cvfock:12 cvnaga:17',
  cvlagrangian:'afflag:9 cvgsa:22',cvdiscard:'coisotropic:17 cvgsa:25',
  cvqpath:'cvpath:8',cvzwlifting:'cvzw:6'
};
assert.deepEqual(Object.keys(primary).sort(),[...circuitFamilies.keys()].sort());
const widthTargets={cs:'cs/3',bscs:'bscs/3',tofhad:'tofhad/3',rev:'rev/4'};
const firstSurname=p=>p.short.split(/,| (?:&|and|et) /,1)[0];
for(const id of circuitFamilies.keys()){
  familyLanding(id);
  const definition=familyDefinitions.render(id),page=el.innerHTML;
  assert.equal(page.split('class="fr-definition"').length,2,id);
  assert(page.includes(definition)&&definition.startsWith('<div class="fr-definition"><div class="fr-signature">'),id);
  assert(!definition.includes('$')&&!definition.includes('<details open'),id);
  const overview=page,href='#map/'+(widthTargets[id]||'family/'+id);
  assert.deepEqual([...overview.matchAll(/href="(#map[^"]+)"/g)].map(m=>m[1]),[href],id);
  assert(overview.includes('href="'+href+'">Completeness →</a>'),id);
  assert.doesNotMatch(overview,/fr-more|id="fr-results"|<summary>Results|Illustrated rules/,id);
  const reader=familyExplorer.reader(id);
  assert(reader.includes('href="'+href+'">Completeness →</a>'),id);
  const count=familySources.all(id).length;
  const label=count===1?'Reference':'References ('+count+')';
  const refURL=familyResultsURL(id,'all','full')+'&amp;show=references';
  assert(reader.includes('href="'+refURL+'">'+label+' →</a>'),id);
  const familyURL=esc(familyResultsURL(id,'all','full'));
  const search=graphSearchResults(familyName(id),'all','full');
  assert(search.includes('href="'+href+'" aria-label="Completeness for '),id);
  assert(search.includes('class="fg-open-family" href="'+familyURL+'"'),id);
  assert(reader.includes('class="fx-open-family" href="'+familyURL+'"'),id);
  assert(reader.indexOf('fx-open-family')<reader.indexOf('fx-gates'),id);
  if(widthTargets[id]){
    const [row,w]=widthTargets[id].split('/');
    assert(LANDSCAPE.some(m=>m.id===row&&m.complete>=+w),id);
  }
  familyCompleteness(id);
  const details=el.innerHTML;
  assert(details.includes('id="fr-results"')&&details.includes('class="completeness-head"'),id);
  const tableKeys=Array.from(details.matchAll(/<td class="fr-source"><a href="#papers[/]([^"/]+)/g),m=>m[1]);
  assert.deepEqual(tableKeys,tableKeys.slice().sort(comparePaperKeys),id);
  const disclosure='<details class="fr-cite"><summary>'+label+'</summary>';
  assert(overview.indexOf(disclosure)>overview.indexOf(definition),id);
  assert.equal(overview.split('class="fr-cite"').length,2,id);
  const body=overview.split(disclosure)[1].split('</details>')[0];
  assert.doesNotMatch(body,/<details|<summary|<button|<select|<h2>Related work/,id);
  const groups=familySources.grouped(id);
  assert(groups.length>0&&groups.every(([,papers])=>papers.length>0),id);
  assert.equal(new Set(groups.map(([name])=>name)).size,groups.length,id);
  const listings=groups.flatMap(([,papers])=>papers);
  for(const {key,url,where} of familySources.get(id)){
    assert.equal(listings.filter(p=>p.key===key&&p.url===url&&p.where===where).length,1,id+' / '+key);
  }
  assert.equal(body.split('<section>').length,groups.length+1,id);
  for(const [name,papers] of groups){
    const block=body.split('<h2>'+esc(name)+'</h2>')[1].split('</section>')[0];
    const entries=[...block.matchAll(/href="#papers[/]([a-z0-9]+)"/gi)].map(m=>m[1]);
    assert.deepEqual(entries,papers.map(p=>p.key),id);
    assert.equal(new Set(entries).size,entries.length,id+' / '+name);
    for(let i=1;i<entries.length;i++){
      const prev=PAPERS[entries[i-1]],next=PAPERS[entries[i]];
      const pair=id+' / '+name+' / '+entries[i-1]+' then '+entries[i];
      assert(prev.year>=next.year,pair);
      if(prev.year===next.year){
        assert(firstSurname(prev).localeCompare(firstSurname(next),'en',{sensitivity:'base'})<=0,pair);
        if(prev.short===next.short)assert(citationYear(prev)<=citationYear(next),pair);
      }
    }
  }
  assert.doesNotMatch(overview,/data-proof-id|pv-mark|pv-key|Machine-checked|Formal verification|Proof link pending|id="fr-rules"|id="fr-jump"|class="fr-(?:single|survey|table|notes)"/i,id);
  assert(!familySources.get(id).some(p=>p.key==='equa'),id);
  const links=[...overview.matchAll(/href="#papers[/]([a-z0-9]+)"/gi)].map(m=>m[1]);
  const unique=new Set(links);
  assert.equal(unique.size,count,id);
  for(const key of unique){
    assert(overview.includes(esc(PAPERS[key].short)+' ('+citationYear(PAPERS[key])+')'),key);
    assert(overview.includes(esc(PAPERS[key].title)),key);
    assert.equal(familySources.byPaper.get(key).filter(x=>x===id).length,1,key);
  }
  const group=circuitFamilies.get(id);
  for(const item of group.items)assert(links.includes(familyEntry(group,item).paper),item);
  for(const row of matrixPages.forFamily(id))assert(links.includes(row.paper),row.id);
  const contains=(name,key)=>groups.some(([n,papers])=>n===name&&papers.some(p=>p.key===key));
  if(id==='prime'||id==='qutrit'){
    for(const key of id==='prime'?['prime']:['li','prime']){
      assert(contains('Equational theory',key)&&contains('Normal forms',key),id+' / '+key);
      assert.equal(contains('Verification',key),key==='prime',id+' / '+key);
      assert.equal(links.filter(k=>k===key).length,key==='prime'?3:2,key);
    }
    const forms=body.split('<h2>Normal forms</h2>')[1].split('</section>')[0];
    assert(forms.includes(pageURL('prime',19))&&forms.includes('Props. 3.8 &amp; 3.13'),id);
    const verification=body.split('<h2>Verification</h2>')[1].split('</section>')[0];
    assert(verification.includes(pageURL('prime',5))&&verification.includes('§1.1'),id);
    assert(contains('Verification','equa')&&contains('Equational theory','equa'),id);
    assert(!contains('Normal forms','blake'),id);
  }
  if(id==='rev')for(const section of ['Verification','Equational theory','Normal forms'])assert(contains(section,'equa'));
  if(id==='cs')for(const section of ['Exact synthesis','Approximate synthesis','Normal forms'])assert(contains(section,'csOptimal'));
  if(id==='cnot')assert(!contains('Approximate synthesis','syn151002720'));
  if(id==='qubit'){
    assert(!contains('Approximate synthesis','nf200309412'));
    assert(contains('Exact synthesis','nf171201557')&&!contains('Circuit optimisation','nf171201557'));
  }
  if(id==='imaginary')assert(contains('Models and semantics','equa')&&!contains('Verification','equa'));
  if(id==='rev'||id==='iwama')assert.equal(contains('Normal forms','syn0207001'),id==='rev');
  if(id==='ct'||id==='allzx')assert.equal(contains('Universality','thtriangle'),id==='allzx');
  if(id==='cvlagrangian'||id==='cvdiscard')assert.equal(contains('Normal forms','cvgsa'),id==='cvlagrangian');
  if(id==='cvpassiveminimal')for(const section of ['Exact synthesis','Normal forms','Circuit optimisation','Universality'])assert(contains(section,'nf160308788'),section);
  if(id==='ct')for(const section of ['Exact synthesis','Approximate synthesis','Circuit optimisation','Block encoding'])assert(contains(section,'syn260728260'),section);
  if(id==='integral'||id==='gaussian')assert(contains('Exact synthesis','syn231107741'),id);
  if(id==='tofhad'||id==='integral'){
    for(const section of ['Exact synthesis','Circuit optimisation'])assert(contains(section,'syn230511305'),id);
    assert(body.includes('Matrix generators'),id);
  }
  if(id==='tofhad'){
    assert.deepEqual(groups.map(([name,papers])=>[name,papers.map(p=>p.key).sort()]),[
      ['Exact synthesis',['dyadicorthogonal','gajewski','syn190806076','syn230511305']],
      ['Equational theory',['dyadicorthogonal','equa','thpaths','thtriangle','tofhad']],
      ['Normal forms',['dyadicorthogonal']],
      ['Universality',['syn0205115','syn0301040']],
      ['Verification',['equa']],
      ['Circuit optimisation',['syn230511305']],
      ['Models and semantics',['thalgebra']]
    ]);
    for(const key of ['syn231107741','syn230613158','syn14086202','syn230710095'])assert(!links.includes(key),key);
    assert(familySources.keywords(id).includes('2305.11305'));
  }
  if(id==='ct')assert(!links.includes('syn230710095'));
  const expected=primary[id].split(' ').map(item=>item.split(':'));
  assert.deepEqual(familySources.get(id).map(p=>p.key),expected.map(([key])=>key),id);
  assert.deepEqual([...unique].sort(),familySources.all(id).map(p=>p.key).sort(),id);
  for(const [key,p] of expected){
    assert(links.includes(key),id+' '+key);
    const href=pageURL(key,+p);
    if(+p)assert(href.endsWith('#page='+p),id);
    for(const text of [overview,reader])assert(text.includes('href="'+esc(href)+'"'),id+' '+key);
  }
  for(const [key,cor] of Object.entries({integral:'5.6',tofhad:'5.11',fullreal:'5.16',imaginary:'5.21',gaussian:'5.27',superg:'5.31'})){
    if(key===id)assert(overview.includes('Cor. '+cor+' ↗'),id);
  }
  if(id==='bscs')assert(!overview.includes('17 relation families')&&details.includes('data-proof-id="bscs"'));
  if(id==='mixedtoffoli'){
    for(const entry of ['fengrefined','fengancilla'])assert(details.includes('href="#papers/fengrefined/'+entry+'"'));
  }
  if(['iwama','qubit','ct','prime','allzx'].includes(id))assert(details.includes('class="fr-related"'),id);
  assert.match(details,/class="fr-(?:single|survey|table|notes)"/,id);
  for(const block of definition.split('class="sy-formula fr-matrix">').slice(1)){
    const matrix=block.split('</math>')[0];
    assert(matrix.includes('<mo>=</mo>')&&matrix.includes('<mtable'),id);
  }
}
familyCompleteness('gaussian');
const directSums=el.innerHTML.split('<h2>Proofs with direct sums</h2>')[1];
assert(directSums.includes('Theorem 25 ↗')&&directSums.includes('Theorem 2 ↗'));
assert(directSums.includes('2310.14056#page=25')&&directSums.includes('2602.16927#page=8'));
assert.equal(directSums.split('<tr><th scope="row">').length,3);
// Input gates, the two additional generators and the allowed proof steps
// must remain visible together, even when the gate glossary stays closed.
for(const [id,level,phase,proof] of [
  ['gaussian','Π₂','ζ₂ = i','without auxiliary blocks'],
  ['ct','Π₃','ζ₃ = exp(iπ/4)','f ⊕ a = g ⊕ b'],
  ['cyclotomic','Πₖ','ζₖ = exp(2πi/2ᵏ)','f ⊕ a = g ⊕ b'],
  ['channelk','Πₖ','ζₖ = exp(2πi/2ᵏ)','classical control']
]){
  familyLanding(id);
  const family=el.innerHTML.replace(/<details[^>]*>[^]*?<[/]details>/g,'');
  assert(family.includes('class="pi-language"')&&family.includes('Proof operations'),id);
  assert(family.includes('tensor products')&&family.includes('direct sums'),id);
  assert(family.includes(proof),id+' / '+proof);
  familyCompleteness(id);
  for(const page of [family,el.innerHTML]){
    for(const text of [level,phase,'V = √X = HSH','Generators'])assert(page.includes(text),id+' / '+text);
    if(id!=='cyclotomic')continue;
    for(const text of ['Π₂','Π₃','Π₄','Πₖ','R₄ = √T','ωH, S, CZ, CCZ','H, T, CZ','H, √T, CZ','H, Rₖ, CZ',
      'Rₖ = 1 ⊕ ζₖ','2602.16927#page=6','2602.16927#page=8','2602.16927#page=21','href="#theory/pik"','href="#open/pik-cancellation"']){
      assert(page.includes(text),text);
    }
  }
}
assert(familyDefinitions.render('cyclotomic').includes('2311.07741#page=6'));
assert(!familyDefinitions.render('qubit').includes('class="pi-language"'));
// Controlled gates are single identifiers, unlike a product such as HS.
for(const [id,symbol] of [['realch','CH'],['cs','CS'],['integral','NK']]){
  const gate='<mi>'+symbol+'</mi>';
  assert(familyDefinitions.render(id).includes(gate)&&zooMath.html(symbol).includes(gate),id);
}
assert(synthesisGuide.row('HS').includes('<mi>H</mi><mi>S</mi>'));
// Do not turn a dash in Figure 6 into an open problem or a proof badge.
for(const [id,widths] of Object.entries({
  gaussian:[['1–3','Not treated'],['≥ 4','Open']],
  superg:[['1–2','Machine-checked'],['3','Not treated'],['≥ 4','Open']],
  fullreal:[['1–2','Machine-checked'],['3','Open'],['≥ 4','Not treated']],
  imaginary:[['All','Not treated']]
})){
  familyLanding(id);
  assert(el.innerHTML.includes(synthesisGuide.row(FRAGMENTS[id].gates)),id);
  assert(el.innerHTML.includes('one clean ancilla'),id);
  familyCompleteness(id);
  const markup=el.innerHTML;
  assert(markup.includes('2612.27300#page=12'),id);
  const rows=markup.split('<tbody>')[1].split('</tbody>')[0].split('<tr>').slice(1);
  assert.equal(rows.length,widths.length,id);
  widths.forEach(([width,status],i)=>{
    assert(rows[i].startsWith('<th scope="row">'+width+'</th><td>'+status),id);
    if(status!=='Machine-checked')assert(!rows[i].includes('data-proof-id'),id);
  });
}
assert(familyDefinitions.render('superg').includes(synthesisGuide.formula('(HS)^3=ωI')));
for(const [key,h,s] of [['li','iF','ω,ω,1'],['qutrit','F','1,1,ω'],['prime','−iF','1,1,ω']]){
  const item=familyRow(circuitFamilies.get('qutrit'),key);
  assert(item.includes(synthesisGuide.formula('H='+h)),key);
  assert(item.includes(synthesisGuide.formula('S=diag('+s+')')),key);
}
for(const key of ['ancillak','channelk']){
  const text=familyRow(circuitFamilies.get(key),key);
  assert(text.includes(synthesisGuide.formula('K^{∗}')),key);
}
familyLanding('rigmodal');
assert(el.innerHTML.includes(zooMath.html(modalBits.gates)));
assert.equal(el.innerHTML.split('<mtable').length-1,2);
familyCompleteness('rigmodal');
assert(el.innerHTML.includes(modalBits.group));
const repair=matrixLibrary.rows.find(r=>r.id==='mlpi').note[3];
assert.match(repair,/Case 3[.]4.*four entries are odd.*different residues modulo 2/);
// Collect every incident edge independently from the three sources. Several
// presentations share a destination on the full graph but differ locally.
const localView=params=>familyForest.markup('qubits',new URLSearchParams(params));
const crown=localView({});
const leaves=[...circuitFamilies.keys()];
assert.equal(leaves.length,49);
assert(crown.includes('id="fg-find"')&&crown.includes('data-focus="qubit"'));
const fullKey=new Map(leaves.map(id=>[id,id]));
fullKey.set('bitAffine','affine0');
const scopedNames={
  'classical.linear':'linearBits','qudits.linear':'phase1','qudits.quadratic':'phase2',
  'qudits.cubic':'phase3','optics.path':'pathModel','optics.qpath':'qpathModel'
};
const localLinks=new Map();
function addLocal(a,b,type){
  const id=a+'-'+b;
  assert(type,id);
  if(localLinks.has(id))assert.equal(localLinks.get(id).type,type,id);
  localLinks.set(id,{a,b,type});
}
for(const {a,b,type} of familyExplorer.catalogue())addLocal(a,b,type);
assert.equal(localLinks.size,69);
for(const [k,t] of Object.entries({classical:classicalTree,qudits:quditTree,angles:anglesTree,optics:opticsTree})){
  const key=id=>scopedNames[k+'.'+id]||familyKey(t.nodes[id].family);
  for(const [id,n] of Object.entries(t.nodes))fullKey.set(key(id),familyKey(n.family));
  for(const {from,to,type} of t.edges)
    addLocal(key(from),key(to),{extension:'inclusion',encoding:'translation',quotient:'quotient'}[type]);
}
for(const pair of Object.keys(gateTree.arrows))
  addLocal(...pair.replace(/^affine0-/,'bitAffine-').split('-'),'inclusion');
assert.equal(fullKey.size,56);
assert.equal(localLinks.size,84);
function checkLocalView(page,focus,edge){
  const incident=[...localLinks.values()].filter(e=>e.a===focus||e.b===focus);
  assert(incident.length,focus);
  const other=e=>e.a===focus?e.b:e.a;
  const nodes=[...page.matchAll(/data-node="([^"]+)"/g)].map(m=>m[1]);
  const arrows=[...page.matchAll(/data-arrow="([^"]+)"/g)].map(m=>m[1]);
  const kinds=new Set([...page.matchAll(/data-relation="([^"]+)"/g)].map(m=>m[1]));
  assert(page.includes('data-focus="'+focus+'"'),focus);
  assert(page.includes('href="'+graphFocusURL(fullKey.get(focus))+'"'),focus+' full graph');
  assert.deepEqual(nodes.sort(),[focus,...incident.map(other)].sort(),focus+' neighbours');
  assert.deepEqual(arrows.sort(),incident.map(e=>e.a+'-'+e.b).sort(),focus+' arrows');
  assert.deepEqual(kinds,new Set(incident.map(e=>e.type)),focus+' legend');
  for(const id of nodes){
    const card=page.split('data-node="'+id+'"')[1].split('data-node=')[0].split('<section class="ce-reader"')[0];
    assert(card.includes('data-define="'+id+'"'),focus+' definition '+id);
    const original=familyGlossary.get(id==='bitAffine'?'rev':fullKey.get(id)).gates.slice(0,scopedGateCount[id]);
    // Alternate generating sets must also work when this is a neighbour.
    let expected=original.flatMap(g=>{
      if(g.key==='Affine')return familyGlossary.get('affine0').gates;
      if(g.key==='U')return familyGlossary.get('exactqc').gates;
      return [g];
    });
    if(id==='linearBits')expected=original.slice(0,1);
    if(id==='tofhad')expected=[...familyGlossary.get('integral').gates.slice(0,3),original[0]];
    if(id==='cvgaussian'||id==='cvdiscard')
      expected=[...familyGlossary.get('cvlagrangian').gates,original[id==='cvgaussian'?0:1]];
    const buttons=card.split('data-gate="').slice(1).map(s=>s.split('</button>')[0]);
    assert.equal(buttons.length,expected.length,focus+' / '+id+' gate count');
    const indices=new Set();
    for(const [i,g] of expected.entries()){
      const b=buttons[i],index=Number(b.split('"')[0]);
      assert(Number.isInteger(index)&&index>=0&&!indices.has(index),id+' / '+g.key);
      indices.add(index);
      assert(b.includes('data-owner="'+id+'"')&&b.includes(g.label),focus+' / '+id+' / '+g.key);
      if(original.includes(g))assert.equal(index,original.indexOf(g),id+' gate bookmark '+g.key);
    }
    assert.doesNotMatch(card,/<span> *(?:[+]|Add )/,focus+' / '+id+' relative gate label');
  }
  if(edge){
    const target=other(localLinks.get(edge));
    assert(page.includes('?family='+target+'&amp;via='+focus+'"'),focus+' selected '+edge);
  }
  assert.doesNotMatch(page,/data-more|data-choose|See all [0-9]+ connections/,focus);
  assert.doesNotMatch(page.replace('undefined at p = 3',''),/data-plate=|class="plate"|Read upwards|undefined|NaN|<script/,focus);
}
const scopedGateCount={bitAffine:2,linearBits:2,phase1:3,phase2:4,phase3:5,pathModel:3,qpathModel:4};
for(const id of fullKey.keys())checkLocalView(localView({family:id}),id);
for(const [edge,{a,b}] of localLinks){
  for(const family of [a,b])checkLocalView(localView({family,edge}),family,edge);
}
// Keep the more specific qubit extensions and their proof sources even
// when a shorter path also exists in the general catalogue.
const shown='affine0 rev real cnot tofhad qubit realch cs ct integral fullreal imaginary gaussian superg bscs'.split(' ').sort();
const relations=[
  'affine0-cnot','affine0-rev','affine0-real','rev-integral','real-tofhad','real-qubit','real-realch',
  'integral-tofhad','integral-imaginary','integral-gaussian','cnot-ct','imaginary-ct',
  'gaussian-bscs','gaussian-superg','tofhad-superg','tofhad-fullreal','qubit-superg',
  'realch-fullreal','superg-cs','bscs-cs','cs-ct','fullreal-ct'
].sort();
const proofs=['affine0-cnot','bscs-cs','integral-tofhad'];
for(const id of shown)assert(circuitFamilies.has(id),id);
const shortcuts=['rev-tofhad','tofhad-cs','qubit-cs','realch-ct'];
assert.deepEqual(Object.keys(gateTree.arrows).sort(),[...relations,...shortcuts].sort());
const sourced=[];
for(const [id,[label,why,proof,...refs]] of Object.entries(gateTree.arrows)){
  assert(label&&why&&id.split('-').every(key=>shown.includes(key)),id);
  if(!proof)continue;
  sourced.push(id);
  assert(refs.length&&refs.every(([citation,paper,page])=>citation&&paper&&page>0),id);
}
assert.deepEqual(sourced.sort(),proofs);
for(const mode of ['gates','widths']){
  for(const plate of ['overview','real','phase']){
    checkLocalView(localView({plate,mode}),'qubit');
  }
}
checkLocalView(localView({plate:'real',branch:'fullreal'}),'fullreal');
assert(!localView({plate:'__proto__',branch:'<img>'}).includes('<img>'));
for(const id of leaves){
  location.hash=familyResultsURL(id,'tree');
  familyLanding(id);
  const back='#families/tree/'+id;
  assert(el.innerHTML.includes('href="'+back+'"'),id);
  assert(el.innerHTML.includes('← Family tree'));
  location.hash=back;
  familyPage('tree',id);
  checkLocalView(el.innerHTML,id);
}
assert(graphSearchResults('Glaudell','tree').includes('href="#families/tree/fullreal"'));
assert(graphSearchResults('Soeken','tree').includes('href="'+familyResultsURL('mixedtoffoli','tree')+'"'));
assert(graphSearchResults('Selinger','tree').includes('href="#families/tree/qubit"'));
assert(graphSearchResults('qutrit','tree').includes('href="'+familyResultsURL('qutrit','tree')+'"'));
location.hash='';
console.log(leaves.length,'family return links,',fullKey.size,'local views,',localLinks.size,'connections from both endpoints and',Object.keys(gateTree.arrows).length,'qubit extensions passed');
// A single drawing and collapsed text equivalent, even for old list bookmarks.
assert(!crown.includes('view=list'));
const models=['all','classical','qubits','qudits','cv'],topics=['fragments','angles','control'];
const diagrams=[...models,...topics];
assert.deepEqual([...diagrams,'finite','across'].sort(),Object.keys(allFamilyViews).sort());
function checkDiagramLinks(id,focus){
  const markup=el.innerHTML;
  assert(!markup.includes('More diagrams')&&!markup.includes('fc-chapters'),location.hash);
  assert(!markup.includes('href="#theories"')&&markup.includes('href="#map"'),location.hash);
  assert(!/view=list|layout=list|>List<|>Diagram<|fg-list/.test(markup),location.hash);
  assert(markup.includes('class="fg-board'),location.hash);
  const summary='<details class="fg-connections"><summary>Connections in text</summary>';
  assert.equal(markup.split(summary).length,2,location.hash);
  assert(markup.indexOf(summary)>markup.indexOf('class="fg-board'),location.hash);
  assert.equal(markup.split('<li data-relation=').length-1,(id==='all'?familyExplorer.focusView(focus):allFamilyViews[id]).edges.length,location.hash);
  assert(markup.includes(id==='all'?'id="fm-in"':'id="fg-zoom"'),location.hash);
  assert.equal(markup.includes('class="fg-options"'),id==='fragments');
  const views=markup.split('aria-label="Family views">')[1].split('</div>')[0];
  assert(views.includes('href="#families/forest"')&&views.includes('href="#families/all" aria-current="true"'));
  assert(!markup.includes('aria-label="Family diagrams"')&&!markup.includes('Explore by topic'));
  assert(markup.includes('placeholder="Find on the graph…"'));
  assert(markup.includes(familyExplorer.legend(allFamilyViews[id],id==='all')));

}
for(const id of Object.keys(allFamilyViews)){
  for(const mode of id==='fragments'?['','list','groups']:['','list']){
    location.hash=graphLink(id,mode);
    familyPage(id);
    checkDiagramLinks(id);
    if(id==='across'){
      assert(el.innerHTML.includes('<h2>'+esc(allFamilyViews.across.headline)+'</h2>'),location.hash);
    }
    if(id==='fragments'){
      assert(el.innerHTML.includes('aria-current="true">'+(mode==='groups'?'Matrix groups':'Completeness')+'</a>'));
      const layout=mode==='groups'?'groups':'';
      assert(el.innerHTML.includes(graphConnections(allFamilyViews[id],id,layout)));
    }
    if(id==='all'&&!mode){
      assert(!el.innerHTML.includes('>Highlight a topic</summary>'));
      assert.deepEqual([...el.innerHTML.matchAll(/<button type="button" data-rel="([a-z]+)"/g)].map(m=>m[1]),Object.keys(graphRelation));
      const coverage=new Set(diagrams.slice(1).flatMap(k=>Object.keys(allFamilyViews[k].positions)));
      assert.deepEqual([...coverage].sort(),[...circuitFamilies.keys()].sort());
      assert.equal(el.innerHTML.split('class="fg-foot"').length,1);
    }
  }
}
// Opening Graph, including through an old pair bookmark, skips the single-edge view.
assert(crown.includes('href="'+graphFocusURL('qubit')+'"'));
for(const [hash,topic,focus] of [
  ['#families'],['#families?view=list'],['#families/all','all'],['#families/all?view=full','all'],
  ['#families/all?pair=qubit-ct','all'],['#families/all/qubit?pair=qubit-ct','all','qubit']
]){
  location.hash=hash;
  familyPage(topic,focus);
  checkDiagramLinks('all',focus);
  const markup=el.innerHTML;
  assert(markup.includes('fm-board')&&markup.includes('href="#families/forest"'),hash);
  assert(!/fc-diagram|One connection at a time|>Connections<|Next connection|[?&]pair=/.test(markup),hash);
  assert.equal(markup.split('class="fg-node fm-node"').length-1,circuitFamilies.size);
  assert.equal(markup.split('data-edge="').length-1,familyExplorer.focusView(focus).edges.length);
  assert(markup.includes('data-rel="quotient"')&&markup.includes('>Quotient</b>'));
  assert(markup.includes('href="#families/fragments"'));
}
location.hash='#families/results/cvgaussian?from=cv&layout=list';
familyLanding('cvgaussian');
assert(el.innerHTML.includes('href="#families/cv/cvgaussian"'));
location.hash='#families/finite';
familyPage('finite');
assert(el.innerHTML.includes('href="#families/all"')&&!el.innerHTML.includes('>Connections<'));
assert(graphSearchResults('Selinger','all','full').includes('#families/all/qubit?view=full'));
for(const id of circuitFamilies.keys()){
  location.hash=familyResultsURL(id,'all','full');
  familyLanding(id);
  assert(el.innerHTML.includes('href="#families/all/'+id+'?view=full"'),id);
  assert(el.innerHTML.includes('<details class="fr-cite">'),id);
  location.hash+='&show=references';
  familyLanding(id);
  assert(el.innerHTML.includes('<details class="fr-cite" open>'),id);
  assert(el.innerHTML.includes('href="#families/all/'+id+'?view=full"'),id);
  location.hash=familyResultsURL(id,'connection')+'&pair=qubit-ct';
  familyLanding(id);
  assert(el.innerHTML.includes('href="#families/all/'+id+'">← Full graph</a>'),id);
}
location.hash='';
console.log('Full graph entry, legacy bookmarks, text connections, topic diagrams and return links passed');
const visited=new Set(),routes=new Set(),shared=new Map();
const pairKey=(a,b)=>[a,b].sort().join(' ');
const scopes={'cxr-cnot':'k = 3','cnot-ct':'k = 3','exactqc-polycontrol':'d = 2','cqc-polycontrol':'d = 2','prime-qutrit':'p = 3'};
let total=0;
for(const [chapter,view] of Object.entries(allFamilyViews)){
  const keys=Object.keys(view.positions),[rx,ry]=view.box||[108,40];
  const links=new Set();
  const linked=new Set([keys[0]]);
  for(const [key,[x,y]] of Object.entries(view.positions)){
    assert(familyNodes.has(key),key);
    assert(x>rx&&x<(view.width||1120)-rx&&y>ry&&y<view.height-ry,key);
    visited.add(key);
    for(const [other,[x2,y2]] of Object.entries(view.positions))
      if(key!==other)assert(Math.abs(x2-x)>=2*rx||Math.abs(y2-y)>=2*ry,key+' overlaps '+other);
  }
  for(const e of view.edges){
    assert(keys.includes(e.a)&&keys.includes(e.b)&&e.a!==e.b,chapter+': '+e.a+' / '+e.b);
    const pair=pairKey(e.a,e.b);
    assert(!links.has(pair),pair);
    links.add(pair);total++;
    assert(graphRelation[e.type]&&e.why);
    const signature=e.type==='comparison'?e.type:[e.a,e.type,e.b].join(' ');
    if(shared.has(pair))assert.equal(signature,shared.get(pair),chapter+' disagrees on '+pair);
    shared.set(pair,signature);
    const pts=graphPorts(view,e);
    for(let i=1;i<pts.length;i++){
      const [x,y]=pts[i-1],[u,v]=pts[i];
      for(const [k,[a,b]] of Object.entries(view.positions)){
        if(k===e.a||k===e.b)continue;
        for(let t=0;t<=100;t++){
          assert(Math.abs(x+(u-x)*t/100-a)>rx+1||Math.abs(y+(v-y)*t/100-b)>ry+1,chapter+' '+pair+' crosses '+k);
        }
      }
    }
  }
  for(let i=0;i<keys.length;i++)for(const {a,b} of view.edges){
    if(linked.has(a))linked.add(b);
    if(linked.has(b))linked.add(a);
  }
  assert.equal(linked.size,keys.length,chapter+' disconnected '+keys.filter(k=>!linked.has(k)));
  const layout=chapter==='all'?'full':'';
  const drawing=chapter==='all'?mapDrawing(view,layout):graphDrawing(view,'');
  const text=graphConnections(view,chapter,layout);
  assert(!/NaN|undefined|<script/.test(drawing+text));
  for(const id of keys){
    const label=esc([familyName(id),graphCard(id).gates,chapter==='all'?'':graphCard(id).status].filter(Boolean).join(' · '));
    const box=drawing.split('data-key="'+id+'"')[1].split('</a>')[0];
    assert(box.includes('aria-label="'+label+'"'),chapter+' '+id);
    assert(box.includes(esc(graphCard(id).gates)));
    assert.doesNotMatch(graphCard(id).gates,/(?:^| )[+] /,chapter+' / '+id+' relative gate label');
    if(chapter!=='all')assert(box.includes(esc(graphCard(id).status)));
    else assert(!box.includes('class="fg-foot"'));
    assert(!box.includes(familyCount(id))||graphCard(id).status==='Partial results');
  }
  const rows=text.split('<li data-relation="').slice(1).map(s=>s.split('</li>')[0]);
  assert.equal(rows.length,view.edges.length,chapter);
  for(const [i,e] of view.edges.entries()){
    const id=e.a+'-'+e.b;
    const segments=drawing.split('data-edge="'+i+'"').slice(1);
    assert.equal(segments.length,chapter==='all'?1:2,chapter+' drawing '+id);
    for(const segment of segments){
      const line=segment.split('</g>')[0];
      const marker=line.match(/marker-end="url[(]#([^)]+)[)]"/);
      assert.equal(!!marker,e.type!=='comparison',chapter+' arrowhead '+id);
      if(marker){
        assert(marker[1].startsWith('fg-tip-'+e.type),chapter+' wrong marker '+id);
        assert(drawing.includes('<marker id="'+marker[1]+'"'),chapter+' missing '+marker[1]);
      }
      // A level or dimension shown only on hover gets lost in a screenshot.
      if(scopes[id])assert(line.includes('>'+scopes[id]+'</text>'),chapter+' drawing '+id);
    }
    // Each distinct edge must appear once, with both endpoints in the correct direction.
    const row=rows[i];
    const endpoints=[...row.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(endpoints,[e.a,e.b].map(k=>chapter==='all'?graphFocusURL(k):familyResultsURL(k,chapter,layout)),chapter+' '+id);
    assert(row.startsWith(e.type+'"')&&row.includes(graphRelation[e.type])&&row.includes(graphSymbol[e.type]));
    assert(row.includes(esc(e.why)),chapter+' '+id);
    if(scopes[id]){
      assert.equal(e.scope,scopes[id],chapter+' '+id);
      assert(row.includes(e.scope),chapter+' text '+id);
    }
  }
  if(links.has(pairKey('cvvacuum','cvgaussian'))){
    for(const mode of ['','list']){
      location.hash=graphLink(chapter,mode);
      familyPage(chapter);
      const note=el.innerHTML.split('<details class="source-notes"').slice(1)
        .map(s=>s.split('</details>')[0]).find(s=>s.includes(esc(opticalPhaseNote.label)));
      assert(note&&note.includes(esc(opticalPhaseNote.basis)),chapter+' '+mode+' optical phase correction');
      assert(!note.split('>')[0].includes('open'),chapter+' '+mode+' expanded correction');
      for(const [url] of opticalPhaseNote.links)assert(note.includes(url),url);
    }
    location.hash='';
  }
  for(const key of keys){
    assert(circuitFamilies.has(key),key);
    const href=chapter==='all'?graphFocusURL(key):familyResultsURL(key,chapter,layout);
    assert(text.includes('href="'+href+'"'),key);
    assert.equal(drawing.split('href="'+href+'"').length,2,key);
  }
}
const every=mapOfFamilies,allKeys=Object.keys(every.positions);
assert.deepEqual(allKeys.sort(),[...circuitFamilies.keys()].sort());
assert.equal(allKeys.length,49);
assert.equal(every.edges.length,63);
assert.equal(shared.size,69);
assert.equal(total,169);
for(const [type,count] of Object.entries({inclusion:36,translation:13,quotient:1,comparison:13}))
  assert.equal(every.edges.filter(e=>e.type===type).length,count,type);
for(const [id,name] of Object.entries({ct:'Clifford+T',bscs:'Clifford+CS (ωH)',cs:'Clifford+CS+ω',
  cxr:'CNOT+Rₖ',tofhad:'Toffoli+H',cnotcat:'CNOT+ancillas',tofcat:'Toffoli+ancillas'}))
  assert.equal(familyName(id),name,id);

// Cross-check the 45 main Forest branches. The overview keeps five edges
// implicit and folds three phase or photon transitions into single nodes.
const graphPairs=new Map(every.edges.map(e=>[pairKey(e.a,e.b),e]));
assert(!shared.has(pairKey('cvgaussian','allzx'))&&!shared.has(pairKey('cvzwlifting','cvgaussian')));
for(const view of Object.values(allFamilyViews))for(const e of view.edges)if(e.type==='comparison')
  assert(!/^Compare /i.test(e.why),e.a+' / '+e.b);
for(const [id,gates,status] of [
  ['ct','H, T, CZ','1–2 qubits'],['prime','−ω, H, S, CZ','All widths'],
  ['qutrit','ω₁₂, H, S, SUM','All widths'],['rev','X, CX, CCX','1–4 bits']
])assert.deepEqual(graphCard(id),{gates,status});
assert(graphCard('cvqpath').status.includes('closed QPath'));
assert(graphCard('rigv').status.includes('incomplete'));
assert(graphSearchResults('Selinger','all','full').includes('H, S, CZ'));
assert(graphSearchResults('Qubit Clifford','all','full').startsWith('<div><a href="#families/all/qubit?view=full"'));
// These encode the complete register in a single photon, not one photon per wire.
for(const [id,modes] of [['exactqc','2ⁿ'],['polycontrol','dⁿ']]){
  const optical=graphPairs.get(pairKey(id,'cvpassiveminimal'));
  assert.deepEqual([optical.a,optical.type,optical.b],[id,'translation','cvpassiveminimal']);
  assert(optical.why.includes(modes),id+' optical mode count');
}
const gray=graphPairs.get(pairKey('polycontrol','cvpassiveminimal')).why;
assert.match(gray,/Gray/);
assert.match(gray,/Figure 10|Fig[.] 10|Appendix K/);
const omitted=new Set(['affine0-cnot','affine0-rev','affine0-real','exactqc-isometries','cvpassiveminimal-cvpaths']);
const narrow={'lafont-cnotcat':/linear|Lafont/i,'lafont-rev':/linear|Lafont/i,'affquadratic-prime':/quadratic|degree ≤ 2/i};
function checkBranch(from,to,type){
  const a=familyKey(from),b=familyKey(to),id=from+'-'+to;
  if(a===b||omitted.has(id))return;
  const e=graphPairs.get(pairKey(a,b));
  assert(e,'Missing Forest connection '+id);
  if(narrow[id]){
    // An inclusion for one presentation cannot be applied to the whole family.
    assert.equal(e.type,'comparison',id);
    assert.match(e.why,narrow[id],id);
  }else assert.deepEqual([e.a,e.type,e.b],[a,type,b],id);
}
for(const id of relations)checkBranch(...id.split('-'),'inclusion');
for(const tree of [classicalTree,anglesTree,quditTree,opticsTree]){
  for(const edge of tree.edges)checkBranch(tree.nodes[edge.from].family,tree.nodes[edge.to].family,
    {extension:'inclusion',encoding:'translation',quotient:'quotient'}[edge.type]);
}
const covered=new Set(),coveredCatalogue=new Set();
for(const [id,g] of circuitFamilies){
  familyCompleteness(id);
  assert(!el.innerHTML.includes('href="#contrast'),id);
  assert(!el.innerHTML.includes('href="#compare'),id);
  const claims=el.innerHTML.split('id="fr-rules"')[0];
  for(const s of catalogueEntries)if(claims.includes('href="'+s.href+'"'))coveredCatalogue.add(s.id);
  assert.doesNotMatch(el.innerHTML,/NaN|undefined|<script|Related results|<summary>Connections/,id);
  if(!g.items.length)assert(el.innerHTML.includes('<h2>Partial results</h2>'),id);
  if(id==='exactqc')assert(el.innerHTML.includes('Theorem 4.5 ↗'));
  for(const key of [...g.items,...g.notes]){
    const f=familyNodes.get(key);
    const href=f?.href||familyEntry(g,key).href;
    // A reference can now lead directly to its particular presentation in the paper.
    if(!g.items.length||g.items.includes(key)){
      const scoped=href.startsWith('#papers/')&&el.innerHTML.includes('href="'+href+'/'+key+'"');
      assert(scoped||el.innerHTML.includes('href="'+href+'"'),id+' missing '+key+' '+href);
    }
    covered.add(key);
    if(f)routes.add(href);
  }
  assert.equal(new Set(g.items).size,g.items.length);
}
for(const k of familyNodes.keys())assert(covered.has(k),k);
// Contextual entries remain in the catalogue, outside the family completeness tables.
const outside=catalogueEntries.filter(s=>!s.role&&!coveredCatalogue.has(s.id)).map(s=>s.id).sort();
assert.deepEqual(outside,['channeluniversal','controlbases','cvclassical','eqcdcontrol','iwamaDAC',
  'lafontAffine','lafontBoolean','lafontCopy','lafontInj','lafontLinear','lafontSurj','measuredterms','mixedtransfer','qceulerlimit','qcwidth','quantumcase','rigdiscrete','signaturewidth']);
console.log(coveredCatalogue.size,'presentations linked from family results');
for(const id of ['qubit','qutrit','real','ct','cnot','cqc','exactqc','cvgaussian','cvpassiveminimal','ancillak','channelk'])
  assert(circuitFamilies.get(id).items.length>1,id);
assert.notEqual(familyKey('cs'),familyKey('bscs'));
assert.notEqual(familyKey('gaussian'),familyKey('cvgaussian'));
assert.notEqual(familyKey('exactqc'),familyKey('projectiveqc'));
assert.equal(new Set(allKeys.map(k=>familyResultsURL(k))).size,allKeys.length);
// Each endpoint on the full map must remain distinguishable from its neighbours.
const ports=[];
for(const e of every.edges){
  const pts=graphPorts(every,e);
  for(const [x,y] of [pts[0],pts.at(-1)]){
    for(const [a,b,id] of ports)assert(Math.hypot(a-x,b-y)>=8,'Crowded endpoints: '+id+' / '+e.a+'-'+e.b);
    ports.push([x,y,e.a+'-'+e.b]);
  }
}
const aliases={sqrtpiqubit:'qubit',sqrtpict:'ct',sqrtpigaussian:'gaussian',ch:'realch',feng:'mixedtoffoli',minimal:'exactqc',projective:'projectiveqc',ancilla:'ancillak',iso:'isometries',discard:'channelk',control:'cqc',poly:'polycontrol'};
for(const m of LANDSCAPE)assert(allKeys.includes(familyKey(aliases[m.id]||m.id)),m.id);
for(const {id,width} of problems)if(width)assert(allKeys.includes(id),id);
for(const chapter of Object.values(familyViews)){
  for(const e of chapter.edges)assert(every.records.some(r=>r.type===e.type&&
    ((e.a===r.a&&e.b===r.b)||(e.type==='comparison'&&e.a===r.b&&e.b===r.a))),e.a+' / '+e.b);
}
console.log('Full map:',allKeys.length,'nodes,',every.edges.length,'distinct connections');
assert.deepEqual([...circuitFamilies.keys()].filter(k=>!visited.has(k)),[]);
for(const t of theories)assert(routes.has(theoryURL(t)),t.id);
for(const s of SETS)assert(routes.has('#set/'+s.id),s.id);
for(const href of routes){
  const [page,id,w]=href.slice(1).split('/');
  assert(({set:SETS.some(s=>s.id===id),theory:theoryById(id),fragment:Object.hasOwn(FRAGMENTS,id)||Object.hasOwn(mapOfFamilies.subfamilies,id),
    map:LANDSCAPE.some(m=>m.id===id)&&mapChoices.includes(+w),papers:paperKey(id)})[page],href);
}
console.log(visited.size,'families,',routes.size,'result destinations,',total,'connections across',Object.keys(allFamilyViews).length,'views');
`,sandbox);
