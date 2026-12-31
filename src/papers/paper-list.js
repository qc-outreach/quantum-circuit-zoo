'use strict';
// Shared by the paper directory and the completeness index.
const paperCards=new Map();
// Reuse rendered rows while allowing detached catalogues to be collected.
const recentPapers=new WeakMap();
function paperList(root,markup,empty){
  const reusable=root.insertBefore&&typeof WeakRef==='function';
  const rows=(reusable&&recentPapers.get(markup)?.deref())||new Map();
  if(reusable){
    recentPapers.set(markup,new WeakRef(rows));
    // Close disclosures between visits, but keep them open while filtering.
    for(const card of rows.values()){
      card.remove();
      if(markup===paperCard)for(const item of card.querySelectorAll('details[open]'))item.open=false;
    }
  }
  function populate(container,items){
    container.innerHTML=items.map(markup).join('');
    paperMath.typeset(container);
    Array.from(container.children||[]).forEach((row,i)=>{
      row.setAttribute('data-math-static','');
      rows.set(items[i],row);
    });
  }
  return hits=>{
    if(!hits.length){root.innerHTML=empty;return}
    if(!rows.size)return populate(root,hits);
    const needed=hits.filter(key=>!rows.has(key));
    if(needed.length)populate(document.createElement('div'),needed);
    const keep=new Set(hits.map(key=>rows.get(key)));
    for(const row of [...root.children])if(!keep.has(row))row.remove();
    let next=root.firstElementChild;
    for(const row of keep){
      if(row===next)next=next.nextElementSibling;
      else root.insertBefore(row,next);
    }
  };
}
function paperCard(key){
  if(paperCards.has(key))return paperCards.get(key);
  const p=PAPERS[key];
  const sets=SETS.filter(s=>s.paper===key);
  const links=familySources.forPaper(key)+matrixPages.links(key)+(typeof normalForms==='undefined'?'':normalForms.forPaper(key))+(typeof synthesisData==='undefined'?'':synthesisData.forPaper(key))+paperPresentations(key)+sets.map(s=>'<a href="#set/'+s.id+'">'+esc(s.name)+'</a>').join('')+theoryLinks(key);
  const source=ext(articleURL(p),p.id?'arXiv ↗':'Source ↗');
  const citation=esc(p.authors)+' ('+citationYear(p)+')';
  const card=`<section class="record">
    <h2><a href="#papers/${key}">${esc(p.title)}</a></h2>
    <p class="authors">${citation} ${source}${corrections[key]?' '+refLink('equa',corrections[key],'Correction ↗'):''}</p>
    <details class="record-more"><summary>Results</summary><p>${esc(p.note)}</p><p>${esc(p.scope)}</p><div class="refs">${links}</div></details>
    </section>`;
  paperCards.set(key,card);
  return card;
}

// Build the index only after all of the site catalogues have loaded. A paper
// can contribute to several sections, but appears only once in the results.
let libraryTopics;
function paperTopicIndex(){
  const papers=Object.keys(PAPERS);
  const sources=rows=>new Set(rows.map(s=>s.paper));
  const matrices=sources(matrixLibrary.all);
  const rules=sources(circuitRuleEntries);
  const complete=sources(catalogueEntries.filter(s=>!s.role&&s.kind!=='topic'));
  const minimal=sources(catalogueEntries.filter(s=>s.minimal||independentSets.has(s.id)||lowerBounds[s.id]));
  for(const key of matrices){rules.add(key);complete.add(key)}
  // Include negative and conditional results. Sound examples alone do not qualify.
  const related=new Set(['measuredterms','mixedtransfer','cvclassical','cvpaths','cvzwlifting','rigv']);
  for(const t of theories){
    if(t.status==='complete'||t.status==='obstruction'||related.has(t.id))complete.add(t.paper);
    if(independentSets.has(t.id))minimal.add(t.paper);
  }
  // Axiom counts, independence checks, and redundancy results outside the width table.
  // These are subjects of the paper, not claims that a whole presentation is minimal.
  for(const key of ['makary','dyadic','equa','thesis','universal','generalized','rig','eqcd'])minimal.add(key);
  const normal=new Set();
  for(const f of normalData.forms)for(const r of f.refs.concat(f.related||[]))normal.add(r.key);
  const topics=new Map([['Circuit families',new Set(familySources.byPaper.keys())],['Rewrite rules',rules],['Normal forms',normal]]);
  if(typeof synthesisData!=='undefined'){
    const synthesis=new Set(papers.filter(k=>synthesisData.forPaper(k)));
    for(const item of problems)if(item.kind==='Synthesis')for(const [key] of item.sources)synthesis.add(key);
    topics.set('Synthesis',synthesis);
  }
  topics.set('Completeness',complete);
  topics.set('Minimality',minimal);
  topics.set('Formal verification',new Set(papers.filter(paperPages.hasEvidence)));
  topics.set('Open problems',new Set(problems.flatMap(p=>p.sources.map(([key])=>key))));
  topics.set('Corrections',new Set(papers.filter(paperPages.hasCorrections)));
  return topics;
}

// Map old evidence links to visible filters. Show any remaining scope beside the count.
function paperScopes(params,topics){
  const scopes=[];
  const old=params.get('topic'),evidence=params.get('evidence');
  if(old&&!topics.has(old)&&Object.values(PAPERS).some(p=>p.topic===old)){
    scopes.push({name:'topic',label:old,match:k=>PAPERS[k].topic===old});
  }
  const prior=new Map([
    ['Illustrated sets',k=>catalogueEntries.some(s=>s.paper===k&&s.rows.length)],
    ['Theory entries',k=>theories.some(t=>t.paper===k)],['Other references',k=>!catalogueSources.has(k)]
  ]);
  if(evidence==='Corrections'||evidence==='Formal evidence'){
    params.append('topic',evidence==='Corrections'?'Corrections':'Formal verification');
  }else if(prior.has(evidence))scopes.push({name:'evidence',label:evidence,match:prior.get(evidence)});
  return scopes;
}
