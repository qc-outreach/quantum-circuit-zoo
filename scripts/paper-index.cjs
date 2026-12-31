'use strict';
// Read the real catalogues in the order used by each HTML entry point. No
// fetching or browser dependencies. Only run this on trusted Zoo checkouts.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const ledger = 'src/papers/paper-coverage.cjs';
const shells = ['index.html','preview/index.html'];
const scripts = html => Array.from(html.matchAll(/<script defer src="([^"?]+)\?/g), m=>m[1]);
const scriptPath = (shell,file) => path.posix.join(path.posix.dirname(shell),file);
function readFiles(){
  const files = new Map();
  const read = name => {
    if(!files.has(name)) files.set(name,fs.readFileSync(name,'utf8'));
    return files.get(name);
  };
  read(ledger);
  for(const shell of shells) for(const name of scripts(read(shell))) read(scriptPath(shell,name));
  return files;
}
function load(files,shell){
  const nodes = new Map(), location = {hash:'#papers'};
  function get(k){
    if(!nodes.has(k)) nodes.set(k,{querySelector:get,querySelectorAll:()=>[],createElement:()=>({}),
      clientWidth:400,value:'',innerHTML:'',addEventListener(){},setAttribute(){},removeAttribute(){},
      prepend(){},scrollIntoView(){},focus(){},insertAdjacentHTML(){}});
    return nodes.get(k);
  }
  const ctx=vm.createContext({console,URL,URLSearchParams,location,document:get('document'),layoutChoice:'dawn',
    history:{replaceState(a,b,hash){location.hash=hash}},window:{addEventListener(){},scrollTo(){}}});
  for(const file of scripts(files.get(shell))){
    const name=scriptPath(shell,file);
    assert(files.has(name),'Missing '+name);
    vm.runInContext(files.get(name),ctx,{filename:name});
  }
  return vm.runInContext('({PAPERS,articleURL,esc,problems,citesPaper,LANDSCAPE,matrixLibrary,normalData,normalForms:typeof normalForms==="undefined"?null:normalForms,'+
    'familySources,circuitFamilies,familyResultsURL,familyEntry,circuitRuleEntries,catalogueEntries,theories,'+
    'synthesisData,paperCard,topics:paperTopicIndex(),$,navigate(hash){location.hash=hash;route();return el.innerHTML}})',ctx);
}
const unique = xs => [...new Set(xs)].sort();
const links = html => unique(Array.from(html.matchAll(/href="([^"]+)"/g),m=>m[1].replace(/&amp;/g,'&')));
const source = p => p.id || p.url;
const sectionNames = ['families','rules','completeness','synthesis','normalForms','openProblems'];
function inspect(files,shell=shells[0]){
  const z = load(files,shell), papers = z.PAPERS, byKey = new Map();
  const own = (list,key) => list.filter(x=>x.paper===key);
  for(const [list,field,label] of [[z.problems,'id','question ID'],[z.problems,'title','question title'],
    [z.theories,'id','theory'],[z.normalData.forms,'id','normal form']]){
    assert.equal(unique(list.map(x=>x[field])).length,list.length,'Duplicate '+label);
  }
  const claims = [...z.synthesisData.claims()];
  assert.equal(unique(claims.map(c=>c.claim)).length,claims.length,'Duplicate synthesis claim');
  const grouped = new Map([...z.circuitFamilies.keys()].map(id=>[id,z.familySources.grouped(id)]));
  const records = [...z.circuitFamilies.values()].flatMap(g=>g.items.map(id=>({id,paper:z.familyEntry(g,id).paper})));
  const audited = [...records,...z.LANDSCAPE,...z.matrixLibrary.all,...z.theories,...z.catalogueEntries]
    .filter(x=>x.role!=='Selected rewrites');
  const indexed = new Set([...audited,...z.circuitRuleEntries].map(r=>r.paper));
  for(const t of z.theories) for(const key of t.related) indexed.add(key);
  for(const q of z.problems){
    const keys=(q.progress||[]).map(r=>r.paper);
    assert.equal(unique(keys).length,keys.length,'Duplicate progress for '+q.id);
    for(const key of keys) indexed.add(key);
  }
  for(const c of claims) for(const r of c.sources) indexed.add(r.key);
  for(const f of z.normalData.forms) for(const r of [...f.refs,...(f.related||[])]) indexed.add(r.key);
  for(const p of z.problems) for(const [key] of [...p.sources,...(p.context||[])]) indexed.add(key);
  for(const key of indexed) assert(Object.hasOwn(papers,key),'Unknown paper in a result: '+key);
  for(const [key,paper] of Object.entries(papers)){
    const families = unique(z.familySources.byPaper.get(key)||[]);
    const rows = claims.filter(c=>c.sources.some(r=>r.key===key));
    const forms = z.normalData.forms.filter(f=>f.refs.concat(f.related||[]).some(r=>r.key===key));
    const questions = z.problems.filter(q=>z.citesPaper(q,key));
    const progress = z.problems.filter(q=>q.progress?.some(r=>r.paper===key));
    const matrix = z.matrixLibrary.forPaper(key);
    const sections = {
      families,
      rules: unique([...own(z.circuitRuleEntries,key).map(r=>r.id+':'+r.rows.length),
        ...matrix.map(m=>'matrix:'+m.id)]),
      // Preserve conditional, partial and negative results as distinct records.
      completeness: unique([
        ...own(z.catalogueEntries,key).filter(s=>!s.role&&s.kind!=='topic').map(s=>'set:'+s.id),
        ...own(z.theories,key).map(t=>t.status+':'+t.id),
        ...own(z.LANDSCAPE,key).map(s=>'width:'+s.id),
        ...matrix.map(m=>'matrix:'+m.id),
        ...own(records,key).map(s=>'family:'+s.id)
      ]),
      synthesis: unique(rows.map(c=>(c.sources[0].key===key?'':'support:')+c.claim)),
      normalForms: unique(forms.map(f=>(f.refs.some(r=>r.key===key)?'':'related:')+f.id)),
      openProblems: unique([...questions.map(q=>q.id),...progress.map(q=>'progress:'+q.id),
        ...z.problems.filter(q=>q.context?.some(r=>r[0]===key)).map(q=>'context:'+q.id)])
    };
    const topics = [...z.topics].filter(([,keys])=>keys.has(key)).map(([title])=>title);
    const fail = msg => key+' ('+shell+'): '+msg;
    const expect = (yes,msg)=>assert(yes,fail(msg));
    const card=z.paperCard(key), cardLinks=links(card);
    expect(cardLinks.includes('#papers/'+key)&&cardLinks.includes(z.articleURL(paper)),'missing paper or original publication link');
    const has=(label,found)=>expect(!found||topics.includes(label),'missing Papers filter '+label);
    has('Circuit families',families.length);
    has('Rewrite rules',sections.rules.length);
    has('Normal forms',forms.length);
    has('Completeness',sections.completeness.some(s=>/^(complete|obstruction|width|matrix|set):/.test(s)));
    has('Synthesis',rows.length);
    has('Open problems',questions.length);
    const expectedLinks=[];
    for(const id of families){
      expect(grouped.get(id)?.some(([subject,items])=>subject!=='Related work'&&items.some(r=>r.key===key)),
        'missing subject in family '+id);
      expectedLinks.push(z.familyResultsURL(id));
    }
    if(z.normalForms) for(const f of forms){
      const suffix=f.related?.some(r=>r.key===key)?'?paper='+encodeURIComponent(key):'';
      expectedLinks.push(z.normalForms.permanent(f)+suffix);
    }
    const syn=unique(rows.flatMap(r=>r.links));
    assert.deepEqual(links(z.synthesisData.forPaper(key)),syn,fail('synthesis backlinks'));
    for(const href of syn){
      expect(z.synthesisData.searchIndex.has(href),'missing synthesis search destination '+href);
      expectedLinks.push(href);
    }
    for(const url of expectedLinks) expect(cardLinks.includes(url),'missing Papers result link '+url);
    byKey.set(key,{paper,sections,topics,records:unique(own(audited,key).map(r=>r.id)),
      checkPage(){
        const page=z.navigate('#papers/'+key), detail=links(page);
        for(const url of [z.articleURL(paper),...expectedLinks]) expect(detail.includes(url),'missing paper detail link '+url);
        if(questions.length) expect(detail.includes('#open?paper='+key),'missing link to questions');
        for(const q of progress) expect(links(z.navigate('#open/'+q.id)).includes('#papers/'+key),'missing progress link '+q.id);
        if(topics.includes('Completeness')){
          z.navigate('#map/papers');
          expect(links(z.$('.paper-list').innerHTML).includes('#papers/'+key),'missing Completeness paper');
        }
        if(shell===shells[0]){
          const query=new URLSearchParams({q:paper.id||paper.title,category:'paper'});
          expect(links(z.navigate('#explore?'+query)).includes('#papers/'+key),'missing from search');
        }
      }});
  }
  return byKey;
}
module.exports={ledger,readFiles,inspect,sectionNames,source,shells,scripts,scriptPath};
