#!/usr/bin/env node
'use strict';
// Run from the repository root. No network, staging, approval or publishing.
// init KEY_OR_ARXIV | plan INPUT.json | apply INPUT.json | report [KEY] | check
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');
const {inspect,readFiles,sectionNames,ledger,shells,scriptPath,source} = require('./paper-index.cjs');
const {addResults} = require('./paper-results.cjs');
const {addFamilies} = require('./paper-families.cjs');
const version = s => createHash('sha256').update(s).digest('hex');
const isKey = k => typeof k==='string' && /^[a-zA-Z][a-zA-Z0-9]*$/.test(k) && !(k in Object.prototype);
const text = s => typeof s==='string' && s.trim() && !/^(?:todo|tbd|none|skip|n\/a|unknown|pending|-)$/i.test(s.trim());
const arxiv = /^(?:\d{4}\.\d{4,5}|[a-z-]+(?:\.[A-Z]{2})?\/\d{7})$/;
function fields(obj,allowed){
  assert(obj && typeof obj==='object' && !Array.isArray(obj),'Expected an object');
  for(const name of Object.keys(obj)) assert(allowed.includes(name),'Unexpected field '+name);
}
function getLedger(files){
  // Parse as data, including updates from other contributors.
  const raw=files.get(ledger);
  const data = JSON.parse(raw.slice(raw.indexOf('module.exports = ')+'module.exports = '.length).trim().replace(/;$/,''));
  fields(data,['legacy','tracked']);
  return data;
}
function setLedger(files,data){
  const prefix=files.get(ledger).split('module.exports = ')[0];
  files.set(ledger,prefix+'module.exports = '+JSON.stringify(data,null,2)+';\n');
}
function sourceID(value){
  return value.trim().toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi.org\//,'')
    .replace(/^(?:arxiv:\s*|https?:\/\/(?:www\.)?arxiv.org\/(?:abs|pdf|html)\/)/,'')
    .replace(/[?#].*$/,'').replace(/\.pdf$/,'').replace(/v\d+$/,'');
}
function uniquePapers(index){
  const titles=new Map(), ids=new Map();
  for(const [key,{paper:p}] of index){
    for(const field of ['title','authors','short','topic','note','scope']) assert(text(p[field]),key+': missing '+field);
    const title=p.title.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
    assert(title && !titles.has(title),key+': duplicate or empty title, compare '+titles.get(title));
    titles.set(title,key);
    for(const id of new Set([p.id,p.url,p.doi].filter(Boolean).map(sourceID))){
      assert(id && !ids.has(id),key+': duplicate source '+id+' already in '+ids.get(id));
      ids.set(id,key);
    }
  }
}
function checkSections(key,item,entry){
  assert(entry.source===source(item.paper),key+': the source identity changed');
  assert(text(entry.locator),key+': supply an exact source locator');
  fields(entry.sections,sectionNames);
  let some=false;
  for(const section of sectionNames){
    const value=entry.sections[section], found=item.sections[section];
    const label=key+' / '+section;
    if(found.length){
      some=true;
      assert(Array.isArray(value),label+': explicitly include '+found.join(', '));
      assert.deepEqual([...value].sort(),found,label+': expected '+JSON.stringify(value)+' but found '+JSON.stringify(found));
    }else{
      assert(text(value)&&value.trim().length>=10,label+': missing results or a reason for exclusion');
    }
  }
  assert(some,key+': a bibliography-only entry has no linked contribution');
  if(item.records.length){
    assert(entry.audit && text(entry.audit.note)&&Array.isArray(entry.audit.references),key+': supply proof sources and context');
    assert.deepEqual(entry.audit.records,item.records,key+': recheck the citation audit for changed records');
  }
}
function check(files=readFiles()){
  const {legacy,tracked}=getLedger(files);
  const production=inspect(files);
  uniquePapers(production);
  for(const [key,id] of Object.entries(legacy)) assert(source(production.get(key)?.paper||{})===id,
    key+': restore the original publication key and identifier');
  for(const key of Object.keys(tracked)) assert(production.has(key),'Missing paper '+key);
  for(const [key,item] of production){
    if(Object.hasOwn(tracked,key)){
      const entry=tracked[key];
      checkSections(key,item,entry);
      for(const ref of entry.audit?.references||[]) assert(production.has(ref)&&ref!==key,key+': bad dependency '+ref);
    }else assert(Object.hasOwn(legacy,key),key+': missing review of applicable sections. Run node scripts/update-paper.cjs init '+key);
    item.checkPage();
  }
  const preview=inspect(files,shells[1]);
  assert.deepEqual([...production.keys()].sort(),[...preview.keys()].sort(),'Preview bibliography differs');
  for(const [key,item] of preview){
    assert.deepEqual(item.sections,production.get(key).sections,key+': mismatched preview sections');
    item.checkPage();
  }
  return production;
}
function template(index,key,old){
  assert(isKey(key),'Supply a stable alphanumeric paper key');
  const item=index.get(key);
  const sections=Object.fromEntries(sectionNames.map(s=>[s,item?.sections[s].length?[...item.sections[s]]:
    (typeof old?.sections[s]==='string'?old.sections[s]:null)]));
  const result={key,source:item?source(item.paper):'',locator:old?.locator||'',sections,add:{}};
  if(!item) result.citation={id:'',title:'',authors:'',short:'',year:null,venue:'',topic:'',note:'',scope:''};
  if(item?.records.length) result.audit={references:old?.audit?.references||[],note:old?.audit?.note||''};
  return result;
}
function init(index,data,arg){
  assert(text(arg),'Supply a paper key or arXiv identifier');
  const id=sourceID(arg);
  if(!/^\d{4}\.\d{4,5}$/.test(id))return template(index,arg,data.tracked[arg]);
  const existing=[...index].find(([,v])=>sourceID(source(v.paper))===id);
  if(existing)return template(index,existing[0],data.tracked[existing[0]]);
  const key='arxiv'+id.replace('.','');
  assert(!index.has(key),'Generated key already used, supply an unused key instead');
  const input=template(index,key);
  input.source=input.citation.id=id;
  return input;
}
function cite(files,key,p){
  fields(p,['id','url','pdf','title','authors','short','year','venue','topic','note','scope','doi']);
  for(const name of ['title','authors','short','venue','topic','note','scope']) assert(text(p[name]),key+': missing '+name);
  assert(Number.isSafeInteger(p.year)&&p.year>0,'Missing publication year');
  if(p.id!==undefined) assert(typeof p.id==='string'&&arxiv.test(p.id),'Use the unversioned arXiv identifier');
  else assert(p.url,'Provide an arXiv ID or HTTPS source');
  for(const url of [p.url,p.pdf]) if(url!==undefined) assert(new URL(url).protocol==='https:','HTTPS required');
  files.set('src/papers/references.js',files.get('src/papers/references.js').trimEnd()+'\n\nPAPERS.'+key+' = '+JSON.stringify(p,null,2)+';\n');
}
function questions(files,key,list){
  assert(Array.isArray(list),'questions must be an array');
  if(!list.length) return;
  const rows=list.map(q=>{
    fields(q,['id','kind','type','title','detail','page','where']);
    const {id,kind,type,title,detail,page,where}=q;
    assert(text(id)&&/^[a-z][a-z0-9-]*$/.test(id)&&['Completeness','Complexity','Extensions','Independence','Minimality','Normal forms',
      'Optimisation','Rewriting','Semantics','Synthesis','Verification'].includes(kind),'Unknown question ID or topic');
    assert(!type||['conjecture','direction'].includes(type),'Invalid question type');
    assert([title,detail,where].every(text)&&Number.isSafeInteger(page)&&page>0,'Missing explicit question or citation');
    return {id,kind,type,title,detail,sources:[[key,page,where]]};
  });
  const src=files.get('src/open-problems/open-problems.js'),anchor='const problems = [\n';
  assert(src.split(anchor).length===2,'Unexpected open problems format');
  files.set('src/open-problems/open-problems.js',src.replace(anchor,()=>anchor+rows.map(q=>'  '+JSON.stringify(q)+',\n').join('')));
}
function progress(files,key,items){
  assert(Array.isArray(items),'progress must be an array');
  for(const entry of items){
    fields(entry,['id','theorems','text']);
    const {id,theorems}=entry;
    assert(typeof id==='string'&&/^[a-z0-9-]+$/.test(id)&&text(entry.text),'Missing progress ID or statement');
    assert(Array.isArray(theorems)&&theorems.length&&theorems.every(pair=>Array.isArray(pair)&&pair.length===2&&
      pair.every(n=>Number.isSafeInteger(n)&&n>0)),'Supply [theorem number, PDF page] pairs');
    const src=files.get('src/open-problems/open-problems.js');
    const row={paper:key,text:entry.text,theorems};
    files.set('src/open-problems/open-problems.js',src+'\n(problems.find(q=>q.id==='+JSON.stringify(id)+').progress??=[]).push('+JSON.stringify(row)+');\n');
  }
}
function proofSources(files,key,audit){
  // The dated Markdown audit is immutable. Append the new source trail to
  // the existing paper page without claiming a new record was in that audit.
  const path='src/papers/paper-pages.js',src=files.get(path),anchor='  const rollingSources={\n';
  const line='    '+JSON.stringify(key)+':';
  assert(src.split(anchor).length===2,'Missing proof history reader');
  const data=src.split(anchor)[1].split('\n  };')[0];
  const old=data.split('\n').find(row=>row.startsWith(line));
  const next=line+JSON.stringify(audit)+',';
  files.set(path,old?src.replace(old,()=>next):src.replace(anchor,()=>anchor+next+'\n'));
}
function stamps(files,before){
  for(const shell of shells){
    files.set(shell,files.get(shell).replace(/(<script defer src=")([^"?]+)\?v=[^"]+/g,(orig,prefix,file)=>{
      const name=scriptPath(shell,file);
      return files.get(name)===before.get(name)?orig:prefix+file+'?v=paper-'+version(files.get(name)).slice(0,10);
    }));
  }
}
const changed=(a,b)=>[...b.keys()].filter(k=>a.get(k)!==b.get(k));
// Construct the candidate entirely in memory. An invalid or incomplete
// decision must not leave the public data halfway updated.
function prepare(before,input,dry=false){
  fields(input,['key','source','locator','citation','sections','add','audit']);
  const {key,add={},citation,locator,sections,audit}=input;
  assert(!/<\/?(?:script|iframe|object|embed|svg|style)\b|\bon\w+\s*=|javascript:/i.test(JSON.stringify(input)),'Unexpected active markup');
  assert(isKey(key),'Invalid paper key');
  fields(add,['families','theories','synthesis','forms','relatedForms','questions','progress']);
  const files=new Map(before),data=getLedger(files),previous=data.tracked[key];
  const digest=version(JSON.stringify(input));
  if(previous?.input===digest){
    const item=check(before).get(key);
    return {files,plan:input,changes:[],item};
  }
  const current=inspect(files);
  const paper=current.get(key)?.paper||citation;
  assert(paper,key+': no such paper. Supply citation data');
  assert(source(paper)===input.source,key+': verify the source identifier against the paper');
  if(citation){
    assert(!current.has(key),key+': key already used. Omit citation to extend the existing paper');
    cite(files,key,citation);
  }
  for(const t of add.theories||[]) for(const ref of t.related||[]) assert(current.has(ref),'Unknown related citation '+ref);
  for(const q of add.questions||[]) assert(![...current.values()].some(i=>i.sections.openProblems.includes(q.id)),'Duplicate question '+q.id);
  addResults(files,key,paper,add);
  addFamilies(files,key,paper,add);
  questions(files,key,add.questions||[]);
  progress(files,key,add.progress||[]);
  const next=inspect(files);
  uniquePapers(next);
  const item=next.get(key);
  assert(item,'Citation missing from loaded catalogue');
  const plan={...input,sections:template(next,key,input).sections};
  if(item.records.length && !audit) plan.audit={references:[],note:''};
  if(dry) return {files,plan,changes:changed(before,files),item};
  const entry={source:source(paper),locator,sections,input:digest};
  if(audit){
    fields(audit,['note','references']);
    assert(text(audit.note)&&Array.isArray(audit.references)&&audit.references.every(isKey),'Check the proof dependencies');
    assert(new Set(audit.references).size===audit.references.length,'Duplicate proof dependency');
    assert(item.records.length,'Proof audit without a result');
    entry.audit={...audit,records:item.records};
    if(add.theories?.length||!Object.hasOwn(data.legacy,key)||previous?.rolling||
       previous?.audit && JSON.stringify(previous.audit)!==JSON.stringify(entry.audit)){
      proofSources(files,key,audit);
      entry.rolling=true;
    }
  }
  checkSections(key,item,entry);
  data.tracked[key]=entry;
  setLedger(files,data);
  stamps(files,before);
  check(files);
  return {files,plan,changes:changed(before,files),item};
}
function write(before,{files,changes}){
  // Refuse to rebase in place if another editor changed the snapshot.
  for(const [file,original] of before) assert.equal(fs.readFileSync(file,'utf8')===original,true,'Concurrent edit: '+file);
  const written=[];
  try {
    for(const file of changes){
      assert(!fs.lstatSync(file).isSymbolicLink()&&fs.readFileSync(file,'utf8')===before.get(file),'Concurrent edit: '+file);
      fs.writeFileSync(file,files.get(file));
      written.push(file);
    }
  } catch(e) {
    for(const file of written.reverse()) if(fs.readFileSync(file,'utf8')===files.get(file)) fs.writeFileSync(file,before.get(file));
    throw e;
  }
}
function main([cmd,arg]){
  const out=x=>console.log(JSON.stringify(x,null,2));
  if(cmd==='check') return console.log(check().size+' paper keys checked across both entry points.');
  const files=readFiles();
  if(cmd==='init') return out(init(inspect(files),getLedger(files),arg));
  if(cmd==='report'){
    const index=inspect(files),keys=arg?[arg]:[...index.keys()];
    return out(keys.map(key=>{
      assert(index.has(key),'Unknown paper '+key);
      const {paper,topics,sections}=index.get(key);
      return {key,title:paper.title,topics,sections};
    }));
  }
  if(cmd==='plan'||cmd==='apply'){
    assert(arg,'Supply a reviewed JSON file');
    const candidate=prepare(files,JSON.parse(fs.readFileSync(arg,'utf8')),cmd==='plan');
    if(cmd==='plan') return out(candidate.plan);
    write(files,candidate);
    return out({key:candidate.plan.key,changed:candidate.changes,sections:candidate.item.sections});
  }
  throw Error('Usage: node scripts/update-paper.cjs init KEY | plan FILE | apply FILE | report [KEY] | check');
}
if(require.main===module) try {main(process.argv.slice(2))} catch(e){console.error(e.message);process.exitCode=1}
module.exports={check,init,template,prepare,write,getLedger};
