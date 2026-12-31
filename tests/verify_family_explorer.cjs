'use strict';
// Run with node tests/verify_family_explorer.cjs from the repository root.
// Exercise the same scripts, normalization, URLs and HTML as the graph page.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=path=>fs.readFileSync(path,'utf8');
const placeholder={querySelectorAll:()=>[],classList:{toggle(){},contains(){return false}}};
const context=vm.createContext({
  console,innerHeight:900,URLSearchParams,location:{hash:''},el:{},$:()=>placeholder,icon:()=>'',
  ext:(url,label)=>'<a href="'+url+'">'+label+'</a>',
  source:s=>s.paper,ruleHref:(s,r)=>'#rule/'+s.id+'/'+encodeURIComponent(r[0]),toggleRules(){}
});
for(const [,file] of read('index.html').matchAll(/<script defer src="(.+?)\?/g)){
  if(file!=='src/shared/app.js')vm.runInContext(read(file),context,{filename:file});
}
vm.runInContext(read('src/shared/app.js').match(/function norm\(x\)\{[^]*?\n\}/)[0],context);
const {familyExplorer:fx,familyGlossary:gl,allFamilyViews:views,mapOfFamilies:map,
  graphPorts,graphLabel,graphFocusURL,graphConnectors,esc,familyName,familyPage,
  familySearchMatches,graphSearchResults,circuitFamilies}=vm.runInContext(
  '({familyExplorer,familyGlossary,allFamilyViews,mapOfFamilies,graphPorts,graphLabel,graphFocusURL,'+
  'graphConnectors,esc,familyName,familyPage,familySearchMatches,graphSearchResults,circuitFamilies})',context);

const ids=[...circuitFamilies.keys()],key=e=>e.a+'-'+e.b;
const pairOf=e=>[e.a,e.b].sort().join('/');
const signature=e=>[e.a,e.b,e.type,e.scope,e.why].join('|');
const expected=new Map();
for(const view of Object.values(views))for(const e of view.edges){
  const pair=pairOf(e);
  if(expected.has(pair))assert.equal(signature(e),expected.get(pair),pair);
  expected.set(pair,signature(e));
}
assert.equal(ids.length,49);
assert.equal(expected.size,69);
assert.equal(fx.catalogue().length,expected.size);
const complete=fx.focusView(null).edges;
assert.equal(complete.filter(e=>!e.supplementary).length,63);
for(const [kind,count] of Object.entries({inclusion:41,translation:13,quotient:1,comparison:14})){
  assert.equal(complete.filter(e=>e.type===kind).length,count,kind);
}

for(const [term,expectedIds] of [
  ['√Π',['ct','gaussian','qubit']],['sqrt-Pi',['ct','gaussian','qubit']],
  ['Π₂',['gaussian']],['Pi_3',['ct','cyclotomic']],['Π₄',['cyclotomic']],
  ['Πₖ',['channelk','ct','cyclotomic','gaussian']],
  ['Free Quantum Computing',['channelk','ct','cyclotomic','gaussian']]
]){
  assert.deepEqual(Array.from(familySearchMatches(term,'all'),hit=>hit.key).sort(),expectedIds,term);
}
assert(fx.near('cyclotomic').some(e=>e.a==='ct'&&e.b==='cyclotomic'));
assert(fx.near('cyclotomic').some(e=>e.a==='cyclotomic'&&e.b==='exactqc'));
// Clip every segment in graph coordinates to each unrelated card. This
// includes the extra connections which only appear after selecting a node.
function crosses(from,to,centre,box){
  let low=0,high=1;
  for(let i=0;i<2;i++){
    const d=to[i]-from[i],a=centre[i]-box[i]-from[i],b=a+2*box[i];
    if(d===0){if(a>0||b<0)return false;continue}
    low=Math.max(low,Math.min(a/d,b/d));
    high=Math.min(high,Math.max(a/d,b/d));
  }
  return high>=low;
}
const routed=new Set();
for(const id of ids){
  const focused=fx.focusView(id),edges=fx.near(id);
  const local=focused.edges.filter(e=>e.a===id||e.b===id);
  assert.deepEqual([...local.map(key)].sort(),[...edges.map(key)].sort(),id);
  const svg=graphConnectors(focused);
  for(const e of local){
    const tag=key(e);
    assert.equal(signature(e),expected.get(pairOf(e)),tag);
    const g=svg.split('data-edge="'+focused.edges.indexOf(e)+'"')[1].split('</g>')[0];
    assert.equal(g.includes('marker-end='),e.type!=='comparison',tag);
    if(e.type!=='comparison')assert(g.includes('fg-tip-'+e.type),tag);
    assert.equal(g.includes('marker-start='),e.type==='translation',tag);
    const points=graphPorts(focused,e);
    for(const [point,id] of [[points[0],e.a],[points.at(-1),e.b]]){
      const offset=point.map((v,i)=>Math.abs(v-map.positions[id][i])-map.box[i]);
      assert(Math.max(...offset)>0&&Math.max(...offset)<=5.01,tag+' endpoint '+id);
    }
    for(const [x,y] of points)assert(x>=0&&y>=0&&x<=map.width&&y<=map.height,tag);
    for(const [member,centre] of Object.entries(map.positions)){
      if(member===e.a||member===e.b)continue;
      for(let j=1;j<points.length;j++){
        assert(!crosses(points[j-1],points[j],centre,map.box),tag+' crosses '+member);
      }
    }
    routed.add(tag);
  }
}
assert.equal(routed.size,expected.size);
console.log('Verified routes, labels and direction for '+routed.size+' connections.');

// Minimal controls let the real handlers expand, replace and collapse terms.
function mount(id,hash){
  context.location.hash=hash;
  const html=fx.reader(id);
  const getBoundingClientRect=()=>({top:0,left:0,width:900,height:600});
  const control=state=>({getBoundingClientRect,
    setAttribute(k,v){state[k]=String(v)},getAttribute(k){return state[k]}
  });
  const button=[...html.matchAll(/<button [^>]*data-term="(\d+)"[^>]*aria-expanded="(true|false)"[^>]*>/g)]
    .map(([,index,s],i)=>{
      assert.equal(+index,i,id);
      return control({'aria-expanded':s});
    });
  const details={},panel={
    querySelectorAll:sel=>sel==='[data-term]'?button:[],querySelector:()=>({}),
    getBoundingClientRect:()=>({top:0})
  };
  context.$=sel=>sel==='#fx-definition'?details:sel==='#fx-name'?{focus(){}}:panel;
  fx.bind({getBoundingClientRect,querySelector:()=>null},{querySelector:()=>control({}),querySelectorAll:()=>[]},id,()=>{});
  return {button,details,html};
}
const {location}=context;
const strip=s=>s.replace(/<[^>]*>/g,'').trim();
const H='11/1−1',X='01/10';
const blocks={H,ωH:H,Hr:H,X,'±X':X,Flip:X,J:'11/10','√X':'1+i1−i/1−i1+i',
  CX:'1000/0100/0001/0010',K:'1111/1−11−1/11−1−1/1−1−11'};
let total=0,groups=0,matrices=0;
for(const id of ids){
  const n=gl.get(id);
  assert(n.intro&&n.sources.length&&n.gates.length,id);
  for(const p of n.sources)assert(p.key!=='equa'&&p.label&&p.where&&p.url.startsWith('https://'),id);
  context.$=()=>placeholder;
  location.hash=graphFocusURL(id);
  familyPage('all',id);
  const page=context.el.innerHTML;
  assert(page.includes('class="fx-here"')&&page.includes(n.intro),id);
  for(const p of n.sources){
    assert(page.includes('href="'+esc(p.url)+'"')&&page.includes(esc(p.label))&&page.includes(esc(p.where)),id);
  }
  assert(!/undefined|NaN|\[matrix\]/.test(page),id);
  const primary=graphSearchResults(familyName(id),'all','full').match(/href="([^"]+)"/)[1];
  assert.equal(primary,graphFocusURL(id),id);
  const {button,details,html}=mount(id,location.hash);
  const terms=[...n.gates];
  if(n.group){
    groups++;
    terms.push(n.group);
    if(n.group.source)assert.match(n.group.source.url,/^https:\/\/arxiv\.org\/pdf\//);
  }
  assert.equal(button.length,terms.length,id);
  for(const [i,t] of terms.entries()){
    const trace=id+' / '+t.name;
    assert(t.name&&strip(t.label)&&strip(t.detail)&&html.includes(t.label),trace);
    button[i].onclick();
    assert.equal(details.hidden,false,trace);
    assert(details.innerHTML.includes(t.detail)&&button[i].getAttribute('aria-expanded')==='true',trace);
    if(t.source)assert(page.includes(esc(t.source.url))&&!details.innerHTML.includes(esc(t.source.url)),trace);
    assert(!/undefined|NaN|\[matrix\]|\$/.test(details.innerHTML),trace);
    for(const [,table] of t.detail.matchAll(/<mtable[^>]*>(.*?)<\/mtable>/gs)){
      const rows=table.match(/<mtr>.*?<\/mtr>/gs);
      assert(rows.length>=2&&rows.every(r=>r.match(/<mtd>/g).length===rows.length),trace);
      assert.equal(rows.map(strip).join('/'),blocks[t.key],trace);
      matrices++;
    }
    button[i].onclick();
    assert(details.hidden,trace);
    if(i===n.gates.length)continue;
    total++;
    for(const query of [t.key,t.name,...t.aliases]){
      const match=familySearchMatches(query,'all').find(h=>h.key===id);
      assert.equal(match?.gate,i,trace+' search for '+query);
    }
    const opened=mount(id,graphFocusURL(id,i));
    assert(opened.details.innerHTML?.includes(t.detail),trace+' direct gate URL');
  }
}
assert.equal(groups,26);
assert(matrices>=31);
console.log('Verified '+ids.length+' readers, '+total+' operations, '+groups+' group labels and '+matrices+' matrix tables.');

// An edge reached from either endpoint must disclose the same claim.
// Following it should retain the previous node in the map and in the list.
context.$=()=>placeholder;
for(const e of fx.catalogue()){
  const label=esc(graphLabel(e,familyName));
  const findRow=html=>html.split('class="fx-pair"').slice(1)
    .find(row=>row.includes('aria-label="Explain '+label+'"'));
  for(const [id,next] of [[e.a,e.b],[e.b,e.a]]){
    fx.openEdge(e,id);
    const row=findRow(fx.reader(id));
    assert(row?.includes('<details open>')&&!row.includes('data-extra hidden'),label);
    assert(row.includes('data-kind="'+e.type+'"')&&row.includes(esc(e.why)),label);
    if(e.scope)assert(row.includes(esc(e.scope)),label);
    if(e.type!=='comparison')assert.equal(row.includes('scale(-1 1)'),e.b===id,label);
    location.hash=graphFocusURL(next)+'&via='+id;
    assert(row.includes('href="'+location.hash+'"'),label);
    const destination=fx.reader(next);
    assert(destination.includes('class="fx-last"')&&!findRow(destination).includes('data-extra hidden'),label);
  }
}

// Guard against collapsing distinct exact-synthesis and circuit hypotheses.
assert.deepEqual(Array.from(gl.get('qutrit').sources,p=>p.scope),['H = iF','H = F','H = −iF']);
for(const id of ['ct','integral','tofhad','fullreal','imaginary','gaussian','superg']){
  const {detail,source}=gl.get(id).group;
  assert(detail.includes('at most one clean ancilla')&&source?.label,id);
}
for(const id of ['superg','tofhad'])assert.match(gl.get(id).group.detail,/common factor/i);
assert.match(strip(gl.get('integral').group.detail),/W\(E8\)/);
assert.match(strip(gl.get('qubit').group.detail),/\(HS\)3=ωI/);
assert.match(strip(gl.get('projectiveqc').group.detail),/V=e.*U/);
console.log('Verified both endpoints of all connections, return context, primary citations and synthesis scope.');

// Exercise the keyboard shortcut a visitor can use without knowing the URL.
const area={},input={setAttribute(){},focus(){}};
const menu={querySelectorAll(){
  return [...this.innerHTML.matchAll(/<div><a href="([^"]+)"/g)]
    .map(([,href])=>({click(){location.hash=href}}));
}};
context.$=sel=>sel==='#fg-find'?input:sel==='#fg-results'?menu:area;
context.bindGraphSearch('all','full');
for(const [query,target] of [['  qubit Clifford ',graphFocusURL('qubit')],['omega H',graphFocusURL('bscs',0)]]){
  input.value=query;
  input.oninput();
  assert(!menu.hidden);
  area.onkeydown({key:'Enter',target:input,preventDefault(){}});
  assert.equal(location.hash,target);
  area.onkeydown({key:'Escape'});
  assert(menu.hidden&&!input.value);
}
const first=familySearchMatches('CNOT','all')[0];
assert.equal(gl.get(first.key).gates[first.gate].name,'Controlled NOT');
console.log('Verified family and gate search with Enter and Escape.');

// Count graph mounts separately from reader replacements. A change of focus
// must not remount all the nodes, paths and their text descriptions.
{
  const classes=()=>({
    values:new Set(),remove(key){this.values.delete(key)},
    toggle(key,on){if(on)this.values.add(key);else this.remove(key)}
  });
  let page,reader,mounts=0;
  const lines=complete.map((e,edge)=>({classList:classes(),dataset:{edge}}));
  const board={classList:classes(),style:{},querySelector(){return null},
    querySelectorAll(q){return q==='[data-edge]'?lines:[]}};
  const frame={classList:classes(),querySelector(){return reader},
    insertAdjacentHTML(where,html){reader={html,remove(){reader=null}}}};
  const parts={'.fm-board':board,'.fx-frame':frame,'#fm-reset':{},'.fg-top':{},'.fm-port':{scrollTo(){}}};
  context.el={
    set innerHTML(markup){
      mounts++;
      assert(markup.includes('fm-board'));
      this.firstElementChild=page={parentNode:this,matches:q=>q==='.fm-page',
        querySelector:q=>parts[q],querySelectorAll:()=>[]};
    },
    querySelectorAll:()=>[],
    replaceChildren(child){assert.equal(child,page);child.parentNode=this;this.firstElementChild=child}
  };
  context.bindDiagram=context.bindGraphHeader=()=>{};
  familyPage('all');
  for(const id of ids){
    location.hash=graphFocusURL(id);
    board.style.width='1400px';
    board.classList.toggle('fx-filtering',true);
    frame.classList.toggle('fx-wide',true);
    if(id==='tofhad'){page.parentNode=null;context.el.firstElementChild=null}
    familyPage('all',id);
    assert.equal(page.parentNode,context.el);
    assert.equal(board.style.width,'');
    assert(!board.classList.values.has('fx-filtering')&&!frame.classList.values.has('fx-wide'));
    assert.equal(reader.html,fx.reader(id),id);
    fx.focusView(id).edges.forEach((e,i)=>assert.equal(lines[i].classList.values.has('fm-off'),!!e.supplementary,id));
  }
  familyPage('all');
  assert(!reader&&!frame.classList.values.has('fx-active'));
  assert.equal(mounts,1);
  console.log('Verified a single graph mount across all 49 selections and a return from details.');
}
