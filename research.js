'use strict';
function hashParams(){return new URLSearchParams(location.hash.split('?')[1]||'')}
function saveHash(path,params){
  const suffix=params.toString();
  lastPage='#'+path+(suffix?'?'+suffix:'');
  if(location.hash!==lastPage)history.replaceState(null,'',lastPage);
}
function selectField(name,label,options,value,all='All'){
  return `<label class="choice">${esc(label)}<select name="${esc(name)}">
    <option value="">${esc(all)}</option>${options.map(v=>'<option '+(value===v?'selected ':'')+'value="'+esc(v)+'">'+esc(v)+'</option>').join('')}</select></label>`;
}
// Cache the search text of each matching record once per tab.
const paperCards=new Map(),libraryText=new Map();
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
function questionType(item){
  return ({direction:'Research direction',conjecture:'Conjecture'})[item.type]||'Open question';
}
const compiledCredit='Compiled by the Zoo';
const problemOrigin=item=>item.sources[0]?.[0]||'';
function problemSource([key,page,where,url]){
  const p=PAPERS[key];
  return ext(url||pageURL(key,page),esc((key==='equa'?'EquaCert':p.short+' ('+citationYear(p)+')')+' · '+where+' ↗'));
}
function problemGroups(items,key){
  const groups=new Map();
  for(const item of items){
    const value=key(item);
    if(!groups.has(value))groups.set(value,[]);
    groups.get(value).push(item);
  }
  return [...groups.values()];
}
// Count topics across the full index, including research directions. Only
// the byline counts, even when other papers are cited in the same record.
const crossTopicPapers=new Set();
for(const group of problemGroups(problems,problemOrigin)){
  const key=problemOrigin(group[0]);
  if(key&&group.some(item=>item.kind!==group[0].kind))crossTopicPapers.add(key);
}
function problemPaper(items,query){
  const key=problemOrigin(items[0]),paper=PAPERS[key];
  const refs=items.map(({sources})=>{
    if(!paper)return {parts:[]};
    const [key,page,where,url]=sources[0];
    return {href:url||pageURL(key,page),parts:where.split(' · ')};
  });
  // Share whole locator components only. Figure 8 and Figure 8(e) are distinct.
  const sameTarget=refs.every(ref=>ref.href===refs[0].href);
  const common=refs[0].parts.filter(part=>refs.every(ref=>ref.parts.includes(part)));
  const heading=paper&&[paper.short+' ('+citationYear(paper)+')',...common].join(' · ');
  const source=paper?ext(sameTarget?refs[0].href:articleURL(paper),esc(heading)+' ↗'):compiledCredit;
  const allTopics=crossTopicPapers.has(key)&&query!=='?paper='+key
    ?`<a class="problem-topics" href="#open?paper=${key}" aria-label="All topics for this paper → ${esc(paper.short)} (${citationYear(paper)})">All topics for this paper →</a>`:'';
  const questions=items.map((item,i)=>{
    const {parts,href}=refs[i];
    const unique=parts.filter(part=>!common.includes(part));
    // Distinct PDF pages must remain reachable even if their printed labels match.
    const locator=(unique.length||sameTarget?unique:parts).join(' · ');
    const ref=locator?` <span class="problem-locator">${ext(href,esc(locator)+' ↗')}</span>`:'';
    const mark=item.type==='conjecture'?'<span class="problem-conjecture">Conjecture</span> ':'';
    return `<li>${mark}<a class="problem-title" href="#open/${item.id}${query}">${esc(item.title)}</a>${ref}</li>`;
  });
  return `<div class="problem-paper">
    <p class="problem-source">${source}${allTopics}</p>
    <ul class="problem-list">${questions.join('')}</ul>
  </div>`;
}
// A paper can advance a question without having posed it. Keep progress
// searchable, but only use sources for the byline and "From" filter.
function problemProgress({paper,theorems,text}){
  const p=PAPERS[paper];
  const links=theorems.map(([n,page])=>refLink(paper,page,'Theorem '+n+' ↗'));
  return `<p>${esc(text)}</p><div class="question-sources"><p>
    <a href="#papers/${paper}">${esc(p.short+' ('+citationYear(p)+')')}</a> · ${links.join(' · ')}</p></div>`;
}
function problemDetail(item){
  const {id,kind,width,title,detail,sources,context=[],followUp}=item;
  const sourceLinks=entries=>entries.map(source=>`<p>${problemSource(source)} <a href="#papers/${source[0]}">Paper entry</a></p>`).join('');
  const next=item.relatedQuestion&&problems.find(p=>p.id===item.relatedQuestion);
  const m=width&&LANDSCAPE.find(x=>x.id===id);
  const related=item.synthesis?`<a href="#synthesis/${esc(item.synthesis)}">Browse synthesis results</a>`:
    m?`<a href="#map/${id}/${width}">Width map</a>${m.set?'<a href="#set/'+id+'">Equations</a>':'<a href="#papers/'+m.paper+'">Presentation</a>'}`:
    width?`<a href="#fragment/${id}">Circuit family</a>`:'';
  return `<section class="record problem">
    <div class="overline">${esc(questionType(item))} · ${item.synthesis?(item.synthesis.startsWith('exact')?'Exact synthesis':'Approximate synthesis'):esc(kind)}${sources.length?'':' · '+compiledCredit}</div>
    <h1>${esc(title)}</h1><p>${esc(detail)}</p>
    <div class="question-sources">
      ${sources.length&&context.length?'<h2>Sources</h2>':''}${sourceLinks(sources)}
      ${context.length?'<h2>Background</h2>'+sourceLinks(context):''}
      ${followUp?`<p>${ext(followUp[1],esc(followUp[0])+' ↗')}</p>`:''}</div>
    ${item.progress?'<h2>Known progress</h2>'+item.progress.map(problemProgress).join(''):''}
    <div class="refs record-actions">${related}${next?`<a href="#open/${next.id}">${esc(next.title)} →</a>`:''}<a href="#contribute/update/${id}">Report progress</a></div>
  </section>`;
}
const citesPaper=(item,key)=>item.sources.some(([source])=>source===key);
function problemKeywords(item){
  const words=[item.title,item.detail,item.kind,questionType(item)];
  if(!problemOrigin(item))words.push(compiledCredit);
  if(item.synthesis)words.push(item.synthesis.split('?')[0]+' synthesis');
  if(item.followUp)words.push(item.followUp[0]);
  for(const {text,paper,theorems} of item.progress||[]){
    const p=PAPERS[paper];
    words.push(text,p.title,p.authors,p.short,citationYear(p),p.id,...theorems.map(([n])=>'Theorem '+n));
  }
  if(item.width)words.push(item.width+' wires',item.width+' qubits',item.width+(item.id==='fullreal'?'':'+'));
  for(const [key,,where] of [...item.sources,...(item.context||[])]){
    const p=PAPERS[key];
    words.push(p.authors,p.title,p.short,citationYear(p),p.id,paperTerms(key),where);
  }
  return words;
}
function questionList(hits,query){
  const suffix=query.size?'?'+esc(query.toString()):'';
  // Sort by the byline, keeping Zoo compilations last and each paper's questions together.
  function bySource(a,b){
    const x=problemOrigin(a[0]),y=problemOrigin(b[0]);
    return x&&y?comparePaperKeys(x,y):Number(!!y)-Number(!!x);
  }
  function topics(list,tag){
    return problemGroups(list,item=>item.kind).map(topic=>{
      const papers=problemGroups(topic,problemOrigin).sort(bySource);
      return `<section class="problem-topic">
        <${tag} class="topic-heading">${esc(topic[0].kind)}</${tag}>
        ${papers.map(paper=>problemPaper(paper,suffix)).join('')}
      </section>`;
    }).join('');
  }
  const questions=hits.filter(x=>x.type!=='direction');
  const directions=hits.filter(x=>x.type==='direction');
  return topics(questions,'h2')+(directions.length?`<h2 class="direction-heading">Research directions</h2>${topics(directions,'h3')}`:'');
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

function libraryPage(page,id) {
  const papers=page==='papers', heading=papers?'Papers':'Open problems';
  const record=!papers&&problems.find(p=>p.id===id);
  const review='<p class="muted footnote">Literature last reviewed on 27 December 2026 for synthesis and 26 December 2026 for other topics. Know of a solution or recent progress? <a href="#contribute/update">Let us know.</a></p>';
  if(record){
    const back=hashParams().toString();
    el.innerHTML=`<article class="sub research single-record publication"><div class="crumb"><a href="#open${back?'?'+esc(back):''}">← ${back?'Search results':'All open problems'}</a></div>
      ${problemDetail(record)}</article>`;
    return;
  }
  const params=hashParams();
  const items=papers?Object.keys(PAPERS).sort(comparePaperKeys):problems;
  const topics=papers?(libraryTopics??=paperTopicIndex()):null;
  const scopes=papers?paperScopes(params,topics):[];
  const options=papers?[...topics.keys()]:[...new Set(items.map(x=>x.kind))];
  const paper=!papers&&paperKey(params.get('paper'));
  const selected=new Set(params.getAll('topic'));
  const label=papers?'Topic':'Filters';
  const types=['Open question','Conjecture','Research direction'];
  function filterGroup(name,title,values){
    const value=values.includes(params.get(name))?params.get(name):'';
    return '<fieldset><legend>'+title+'</legend>'+['',...values].map(v=>
      '<label><input type="radio" name="'+name+'" value="'+esc(v)+'"'+(value===v?' checked':'')+'>'+esc(v||'All')+'</label>'
    ).join('')+'</fieldset>';
  }
  const active=papers?options.some(t=>selected.has(t)):window.innerWidth>800;
  const fields=papers?options.map(t=>
    '<label><input type="checkbox" name="topic" value="'+esc(t)+'"'+(selected.has(t)?' checked':'')+'>'+esc(t)+'</label>'
  ).join(''):filterGroup('type','Type',types)+filterGroup('topic','Topic',options);
  const sourceFilter=paper?`<p class="authors">From <a href="#papers/${paper}">${esc(PAPERS[paper].title)}</a></p>`:'';
  el.innerHTML=`<article class="sub research bibliography${papers?'':' open-index'}">
    <div class="zoo-banner ${papers?'zoo-mill':'zoo-lookout'}"><div class="wrap">
      <h1>${heading}</h1>
      <p>${papers?'Find the original papers behind the Zoo’s results.':'Explore open questions, conjectures, and research directions in quantum circuits.'}</p>
    </div></div>${sourceFilter}
    <div class="collection">
      <a class="zoo-suggest" href="#contribute/${papers?'paper':'problem'}">Suggest ${papers?'a paper':'a question'}</a>
      <div class="search">${icon('search')}<input type="search" aria-label="Search ${heading.toLowerCase()}" placeholder="${papers?'Title, author, gate or theorem…':'Gate, author, width or keyword…'}" value="${esc(params.get('q')||'')}"></div>
      ${papers?'':'<div class="problem-filters">'}<details class="filter-options"${active?' open':''}><summary>${label}</summary>
        ${papers?'<div class="muted" id="paper-topic-hint">Match all selected topics</div>':''}
        <div class="research-filters${papers?' paper-topics':''}"${papers?' role="group" aria-labelledby="paper-topic-hint"':''}>${fields}</div>
      </details><button class="textbtn" data-clear>Clear</button>${papers?'':'</div>'}
    </div><div class="index-count" aria-live="polite"></div><div class="records"></div>${papers?'':review}</article>`;
  const search=el.querySelector('input'),filters=[...el.querySelectorAll(papers?'input[name="topic"]':'input[type="radio"]')];
  const nothing='<div class="empty"><h2>No matches</h2><p>Change your search or clear the filters.</p></div>';
  const drawPapers=papers&&paperList($('.records'),paperCard,nothing);
  let priorQuestions;
  function draw(){
    const query=new URLSearchParams();
    if(paper)query.set('paper',paper);
    if(search.value)query.set('q',search.value);
    for(const s of scopes)query.append(s.name,s.label);
    const chosen=filters.filter(f=>f.checked&&f.value);
    for(const f of chosen)query.append(f.name,f.value);
    saveHash(page,query);
    const words=norm(search.value.trim()).split(/\s+/);
    const hits=items.filter(x=>{
      if(papers){
        if(!scopes.every(s=>s.match(x)))return false;
        if(!chosen.every(f=>topics.get(f.value).has(x)))return false;
      }else{
        if(paper&&!citesPaper(x,paper))return false;
        if(chosen.some(f=>f.value!==(f.name==='topic'?x.kind:questionType(x))))return false;
      }
      if(!words[0])return true;
      if(!libraryText.has(x)){
        const synthesis=papers&&typeof synthesisData!=='undefined'?synthesisData.keywords(x):'';
        const hay=papers?[...Object.values(PAPERS[x]),paperTerms(x),...(familySources.byPaper.get(x)||[]).map(familyName),synthesis,citationYear(PAPERS[x]),matrixPages.keywords(x),formal[x]||'',...catalogueEntries.filter(s=>s.paper===x).map(s=>s.name+' '+s.gates)]:problemKeywords(x);
        libraryText.set(x,norm(hay.join(' ')));
      }
      const haystack=libraryText.get(x);
      return words.every(w=>haystack.includes(w));
    });
    const searching=!!search.value||chosen.length>0||!!paper||scopes.length>0;
    $('[data-clear]').hidden=!searching;
    $('.filter-options summary').textContent=label+(chosen.length?' ('+chosen.length+')':'');
    const context=scopes.map(s=>s.label+' · ').join('');
    const total=items.length+' '+heading.toLowerCase();
    const counts=papers?null:types.map(label=>{
      const n=hits.filter(x=>questionType(x)===label).length;
      return n?n+' '+label.toLowerCase()+(n===1?'':'s'):'';
    }).filter(Boolean).join(' · ');
    $('.index-count').textContent=papers?context+(searching?hits.length+' of '+total:total):counts;
    if(papers)return drawPapers(hits);
    // In a paper view the all-topics link can change even with identical hits.
    // Elsewhere we can preserve typeset rows and just update return links.
    const records=$('.records');
    if(!paper&&hits.length===priorQuestions?.length&&hits.every((x,i)=>x===priorQuestions[i])){
      const suffix=query.size?'?'+query.toString():'';
      for(const a of records.querySelectorAll('.problem-title'))a.setAttribute('href',a.hash.split('?')[0]+suffix);
    }else{
      records.innerHTML=hits.length?questionList(hits,query):nothing;
      priorQuestions=hits;
    }
  }
  search.oninput=draw;
  for(const f of filters)f.onchange=()=>{
    draw();
    if(!papers&&window.innerWidth>800&&search.getBoundingClientRect().bottom<0)search.scrollIntoView();
  };
  $('[data-clear]').onclick=()=>{
    if(paper){location.hash='#open';return}
    search.value='';scopes.length=0;
    for(const f of filters)f.checked=!f.value;
    draw();search.focus();
  };
  draw();
}
function contributePage(){
  el.innerHTML=`<article class="sub reading zoo-contact">
    <h1>Contribute to the Zoo</h1>
    <p>Xiaoning, John, and Sarah are extending ${ext('https://github.com/qc-outreach/EquaCert','EquaCert')} to support machine-checked proofs for a wider range of circuit families.</p>
    <ul>
      <li>For new references, corrections or website issues, email <a href="mailto:sarah.li@uva.nl">Sarah Meng Li</a>.</li>
      <li>For questions about EquaCert, please <a href="mailto:bian@dal.ca,sarah.li@uva.nl,john@vdwetering.name,yuan_feng@tsinghua.edu.cn">email all four authors</a>.</li>
      <li>To submit a machine-checked proof or verification result, email <a href="mailto:bian@dal.ca">Xiaoning Bian</a>.</li>
    </ul>
    <p>You can also ${ext(REPO+'/issues/new/choose','open an issue on GitHub')}.</p>
  </article>`;
}
