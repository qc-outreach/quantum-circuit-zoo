'use strict';
// Exercise the production router with a minimal section tree. Count actual
// section creations instead of using machine-dependent timer thresholds.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),location={hash:'#home'};
function get(name){
  if(!elements.has(name))elements.set(name,{
    querySelector:get,querySelectorAll:()=>[],addEventListener(){},focus(){},scrollIntoView(){},
    setAttribute(){},removeAttribute(){},value:'',clientWidth:400
  });
  return elements.get(name);
}
let created=0;
class List{
  constructor(id){this.id=id;this.nodes=[]}
  set innerHTML(html){
    this.nodes=[];
    for(const [section] of html.matchAll(/<section class="(?:sy-family|nf-group|rf-section)"[\s\S]*?<\/section>/g)){
      this.insertAdjacentHTML('beforeend',section);
    }
  }
  querySelectorAll(selector){return selector===':scope > section'?this.nodes:[]}
  addEventListener(type,fn){this[type]=fn}
  get lastElementChild(){return this.nodes.at(-1)}
  insertAdjacentHTML(where,html){
    if(where==='afterbegin')return;
    created++;
    this.insertBefore({html,dataset:{},
      remove(){if(this.parentNode)this.parentNode.nodes.splice(this.parentNode.nodes.indexOf(this),1);this.parentNode=null},
      get nextElementSibling(){const a=this.parentNode.nodes;return a[a.indexOf(this)+1]||null},
      querySelector(selector){return this.open&&selector.includes('details[open]')}
    },null);
  }
  insertBefore(node,before){
    node.remove();
    this.nodes.splice(before?this.nodes.indexOf(before):this.nodes.length,0,node);
    node.parentNode=this;
  }
}
Object.defineProperty(get('#page'),'innerHTML',{set(html){
  for(const id of ['sy-list','nf-list','rf-index-list'])if(html.includes('id="'+id+'"')){
    const list=new List(id);
    elements.set('#'+id,list);
    if(id==='sy-list')list.innerHTML=html;
  }
}});
const site=vm.createContext({console,URLSearchParams,location,document:get('document'),layoutChoice:'dawn',
  history:{replaceState(a,b,hash){location.hash=hash}},window:{addEventListener(){},scrollTo(){}}});
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/<script defer src="(.+?)\?/g)){
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
function visit(hash,list){
  location.hash=hash;
  vm.runInContext('route()',site);
  return get(list);
}
const nf=()=>visit('#normal-forms','#nf-list'),sy=()=>visit('#synthesis','#sy-list');
const rf=()=>visit('#rules/families','#rf-index-list');
const forms=nf(),synthesis=sy(),rules=rf();
const initial=[forms,synthesis,rules].map(list=>list.nodes.slice());
const cold=created;
for(const nodes of initial)assert(nodes.length>1);
visit('#normal-forms/completeness/qubit','#nf-list');
const warm=created;
[nf(),sy(),rf()].forEach((list,i)=>{
  assert.equal(list.nodes.length,initial[i].length);
  list.nodes.forEach((node,j)=>assert.equal(node,initial[i][j]));
});
assert.equal(created,warm,'A return trip must not recreate unchanged sections');
function expandGuide(list){
  const section=list.nodes[0],id=section.html.match(/aria-controls="(sy-guide-[^"]+)"/)[1];
  const panel=get('#'+id);
  panel.innerHTML='';
  const button={closest:()=>section,getAttribute:k=>k==='aria-controls'?id:'false',setAttribute(){}};
  list.onclick({target:{closest:()=>button}});
  assert(panel.innerHTML.includes('sy-defs'));
  return panel.innerHTML;
}
const guide=expandGuide(sy());
assert.equal(expandGuide(sy()),guide,'Each visit needs a fresh set of lazy panels');
const returned=nf();
const beforeToggle=created;
const first=initial[0][0],second=initial[0][1];
first.open=true; // Before the browser has dispatched toggle.
returned.toggle({target:{closest:()=>second}});
assert.equal(nf().nodes.length,initial[0].length);
assert.equal(created,beforeToggle+2,'Only modified sections should be recreated');
const filtered=visit('#normal-forms?q=Matsumoto','#nf-list');
assert(filtered.nodes.length<initial[0].length);
assert(filtered.nodes.some(node=>node.html.includes('Matsumoto')));
assert.deepEqual(nf().nodes.map(n=>n.html),initial[0].map(n=>n.html));
assert(visit('#synthesis?target=block','#sy-list').nodes.length<initial[1].length);
assert.deepEqual(sy().nodes.map(n=>n.html),initial[1].map(n=>n.html));
console.log('Reused all '+cold+' unchanged Normal forms, Synthesis and Rules sections. Filters and panel resets passed.');
