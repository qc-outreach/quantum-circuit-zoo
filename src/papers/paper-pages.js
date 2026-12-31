'use strict';
// A publication can contain several presentations, lower bounds and examples.
// Join by source key. Each theory already in the Rules gallery appears only once.
const paperPages=(()=>{
  function entries(key){
    const fixed=SETS.filter(s=>s.paper===key).map(s=>byPresentation.get(s.id));
    const editions=catalogueEntries.filter(s=>s.kind==='edition'&&s.paper===key)
      .sort((a,b)=>(a.figure||0)-(b.figure||0));
    const topics=theories.filter(t=>t.paper===key).map(t=>byPresentation.get(t.id)||
      {id:t.id,name:t.name,paper:t.paper,topic:t,href:theoryURL(t)});
    return [...fixed,...editions,...topics];
  }

  // The paper index spans both kinds of presentation.
  function views(view){
    const active=key=>view===key?' aria-current="page"':'';
    return `<div class="zoo-banner zoo-arches"><div class="wrap">
      <h1 id="mapHeading">Completeness</h1>
      <p id="mapDefinition">A complete set of rewrite rules can prove every valid equality.</p>
    </div></div>
    <div class="completeness-head">
      <div class="paper-views" role="navigation" aria-label="Presentation type">
        <a href="#map"${active('circuit')}>Circuit presentations</a>
        <a href="#map/matrix"${active('matrix')}>Matrix presentations</a>
      </div>
      <a class="paper-browse" href="#map/papers"${active('papers')}>Browse by paper<span aria-hidden="true">→</span></a>
    </div>`;
  }
  const link=key=>'#papers/'+key;
  // Rule examples used for optimisation do not create completeness results.
  const resultsFor=key=>[...entries(key).filter(s=>!s.role),...matrixLibrary.forPaper(key)];
  const researchKeys=()=>Object.keys(PAPERS).filter(key=>resultsFor(key).length)
    .sort(comparePaperKeys);
  const hasEvidence=key=>resultsFor(key).some(proofStatus.hasEvidence);
  function hasCorrections(key){
    // Website corrections and general source notes are distinct from paper corrections.
    const corrected=id=>sourceNotes[id]?.summary==='Correction notes';
    return (key==='cvheurtel'&&corrected(key))||
      entries(key).some(s=>corrected(s.id))||
      matrixLibrary.forPaper(key).some(s=>s.note?.[0]==='Correction notes');
  }

  // Keep the renderer stable so paperList can reuse typeset links even
  // though each visit gets new controls.
  const paperRow=item=>item.row;
  // Summarise the comparison, not every theorem in a multi-result paper.
  const highlights={
    universal:'Original QC · 18 rules',extensions:'Simplified QC · 11 rules, plus extensions',
    minimal:'QC and QC′ · 10 independent rules each',
    selinger:'Ordered Clifford · 15 rules',stabilizer:'Ordered real Clifford · 16 rules',
    makary:'Minimum sizes with ordered wires and structural swaps',
    blake:'Six gate sets with separate independence bounds',
    li:'Qutrit CZ · 18 rules',prime:'Odd-prime CZ · 16 rules',
    bst:'Two-qubit Clifford+T · 20 relations including 2 structural laws',
    bscs:'Three-qubit Clifford+CS · 17 relation families',
    acr:'CNOT-dihedral · 13 rules and a unique normal form',
    dyadic:'Minimum sizes at each dyadic phase level',
    sqrtpi:'Direct sums in √Π and the 19 Gaussian relations',
    freequantum:'Πₖ with auxiliary blocks and a measurement extension',
    feng:'Five rules for mixed controls',fengrefined:'Rule 8 replaces Rule 5 · fixed inputs and discarded outputs',
    thesis:'Initialisation, clean release and discard · 12, 13 and 14 rules',
    cvlov:'Ordered modes and 18 vacuum rules',cvlofi:'5 passive rules and 15 finite-source rules',
    cvheurtel:'Thesis · 19 numbered vacuum rules and 16 finite-source rules',
    hadamardpi:'18 real matrix relations with increasing indices',
    clement19:'Both index orders, with an extra law in dimension two',
    ch:'Reversed pairs and a reduction to 12 relation families',
    dyadicunitary:'19 relation families for Gaussian dyadic matrices',
    dyadicorthogonal:'All four-level K gates',tofhad:'One four-level K in the reduced matrix presentation'
  };
  let items;
  function index(){
    items??=researchKeys().map(key=>{
      const p=PAPERS[key],list=resultsFor(key),n=list.length;
      const related=n===1&&list[0].topic&&list[0].topic.status!=='complete';
      const keywords=[highlights[key],p.title,p.authors,paperTerms(key),citationYear(p),p.id,p.topic,p.note,p.scope,matrixPages.keywords(key),
        ...list.flatMap(s=>[s.name,s.family,s.gates,s.group,s.where,s.range,s.topic?.theorem,s.topic?.model,
          ...(resultNotes[s.id]||editionNotes[s.id]||[discreteResults[s.id]])])];
      const row=`<a class="paper-item" href="${link(key)}">
        <span class="paper-year">${citationYear(p)}</span>
        <span class="paper-info"><strong>${esc(p.title)}</strong><span>${esc(p.short)} · ${esc(p.topic)}</span>${highlights[key]?'<span class="paper-highlight">'+esc(highlights[key])+'</span>':''}</span>
        <span class="paper-total">${related?esc(theoryStatus[list[0].topic.status]):n+' '+(n===1?'result':'results')}${proofStatus.summary(list)} <span aria-hidden="true">→</span></span>
      </a>`;
      return {topic:p.topic,hay:norm(keywords.join(' ')),row};
    });
    const topics=[...new Set(items.map(item=>item.topic))].sort();
    const params=hashParams();
    el.innerHTML=`<article class="sub research paper-index" id="map/papers">
      ${views('papers')}
      <div class="paper-filters">
        <select aria-label="Filter papers by topic" id="paper-topic"><option value="">All topics</option>${topics.map(t=>'<option>'+esc(t)+'</option>').join('')}</select>
        <label class="search">${icon('search')}<input type="search" id="paper-query" aria-label="Search by paper, author, gate or theorem" placeholder="Paper, author or gate"></label>
      </div>
      ${proofStatus.legend('Completeness results by verification status')}
      <div class="paper-count"><span id="paper-total" role="status"></span><button class="textbtn" id="paper-clear">Clear filters</button></div>
      <div class="paper-list"></div></article>`;
    const search=$('#paper-query'),topic=$('#paper-topic'),clear=$('#paper-clear');
    topic.value=topics.includes(params.get('topic'))?params.get('topic'):'';
    search.value=params.get('q')||'';
    const show=paperList($('.paper-list'),paperRow,
      '<p>No matching papers. Try a different author, gate or topic.</p>');
    function draw(){
      const words=norm(doiQuery(search.value)||search.value.trim()).split(/\s+/);
      const matches=items.filter(item=>(!topic.value||topic.value===item.topic)&&words.every(w=>item.hay.includes(w)));
      clear.hidden=!topic.value&&!search.value;
      $('#paper-total').textContent=(clear.hidden?'':matches.length+' of ')+items.length+' papers';
      show(matches);
      const query=new URLSearchParams();
      if(topic.value)query.set('topic',topic.value);
      if(search.value)query.set('q',search.value);
      saveHash('map/papers',query);
    }
    search.oninput=topic.onchange=draw;
    clear.onclick=()=>{topic.value=search.value='';draw();search.focus()};
    draw();
  }

  // Reuse the standalone result tables, including all notes and original
  // row destinations. Only DOM identifiers are local to each section.
  function section(s,multiple){
    const {id,paper,topic:t}=s,prefix=id+'-';
    let where,claim,definitions,table,type=s.role||'Completeness';
    if(t){
      [claim,...definitions]=resultNotes[id]||[t.result,t.model,t.semantics,t.limits];
      where=refLink(paper,t.page,t.theorem+' ↗');
      type=independentSets.has(id)?'Completeness and independence':theoryStatus[t.status];
      table=theoryTable(t,-1,prefix);
    }else if(s.kind==='legacy'){
      where=presentationCitation(s);
      claim=discreteResults[id]||s.note;
      definitions=discreteDefinitions(s);
      table=discreteTable(s,prefix);
    }else{
      const [reference,statement,meaning]=editionNotes[id]||['Paper',s.note];
      claim=statement;
      where=editionCitation(s,reference);
      definitions=editionDefinitions(s,meaning);
      table=editionTable(s,-1,prefix);
    }
    const proof=s.kind==='legacy'?verificationLink(s):'';
    if(paper==='blake')type=s.minimal===s.complete?'Completeness and independence':
      'Completeness · Independence ('+fmt(s,s.minimal).toLowerCase()+')';
    if(paper==='makary'||paper==='dyadic')type='Completeness and minimum size';
    return `<section class="paper-result" id="result-${id}" aria-labelledby="papers/${paper}/${id}" tabindex="-1">
      <h2 id="papers/${paper}/${id}">${esc(s.name)}</h2>
      <div class="paper-locator">${esc(type)} · ${where}${proof?' · '+proof:''}</div>
      ${matrixPages.mode(id)}${resultText(claim,definitions,id)}${sourceDisclosure(id)}
      ${table}
      <div class="paper-return"><a href="${s.href}">View this result separately →</a>
        ${multiple?'<a href="'+link(paper)+'">Back to results ↑</a>':''}</div>
    </section>`;
  }

  // Some papers also have results indexed by the family graph.
  function sourceScopes(key){
    if(key==='rig'){
      return '<p>Theorem 29 uses <a href="#papers/sqrtpi">the √Π equations</a> and <a href="#papers/freequantum">Free Quantum Computing</a> to recover three discrete fragments using binary control.</p>';
    }
    if(key==='sqrtpi'){
      return '<div class="refs">'+refLink(key,18,'Clifford · Theorem 16 ↗')+refLink(key,21,'Clifford+T · Theorem 19 ↗')+
        refLink(key,25,'Gaussian Clifford+T · Theorem 25 ↗')+'<a href="#open/sqrt-pi">Full √Π completeness →</a></div>';
    }
    if(key==='freequantum'){
      return '<div class="refs"><a href="#families/results/cyclotomic">Clifford-cyclotomic hierarchy →</a>'+refLink(key,8,'Gaussian dyadics · Theorem 2 ↗')+refLink(key,9,'Measurement · Theorem 5 ↗')+'<a href="#open/pik-cancellation">Removing auxiliary qubits →</a></div>';
    }
    if(key==='fengrefined'){
      return '<p>Rule 5 in the refined system is Rule 8 in the <a href="#papers/feng">original presentation</a>.</p>';
    }
    if(key==='feng'){
      return '<p>For a simpler Rule 5, see <a href="#papers/fengrefined">Feng, Xiong and Li · Theorem 1</a>.</p>';
    }
    if(key==='equa'){
      return `<div class="paper-scopes"><h2>Circuit completeness by fragment</h2>
        <p>${refLink(key,12,'Figure 6 ↗')} · Width counts circuit wires. <a href="#map/matrix">Browse matrix presentations by dimension.</a></p>
        <dl>${Object.entries(FRAGMENTS).map(([id,f])=>`<div><dt><a href="#fragment/${id}">${esc(f.name)}</a></dt><dd>${esc(f.circuit)}</dd></div>`).join('')}</dl></div>`;
    }
    return '';
  }

  // These lemmas reduce the proof to simpler factors without selecting a
  // canonical circuit. Keep them with the paper, outside the form catalogue.
  const proofSteps={
    tofhad: [14,'Lemmas 6.1–6.2','Three-qubit Toffoli–Hadamard words reduce to a dyadic orthogonal factor and a parity bit fixed by the operator. The factor word can vary.'],
    poly: [8,'Def. 3.7 & Lemma 3.8','Value-controlled circuits in dimension d ≥ 2 reduce to a sequence of elementary factors. The lemma leaves their order open.'],
    prop: [25,'Lemma 7.5','For controlled circuits with clean ancillas, prepare zero wires at the start and release clean zeros at the end. The workspace can vary.'],
  };
  function proofStep(key){
    if(!Object.hasOwn(proofSteps,key))return '';
    const [page,where,note]=proofSteps[key];
    return '<details class="record-more"><summary>Proof reduction</summary><p>'+esc(note)+' '+refLink(key,page,where+' ↗')+'</p></details>';
  }

  // The audit distinguishes proof dependencies, methods and later corrections.
  const citedWorks={
    acr:'lafont',
    affine:'lafont',
    blake:'selinger stabilizer li bst bscs acr',
    bscs:'dyadicunitary',
    bst:'greylyn syn12120506',
    ch:'hadamardpi bst equa',
    clement19:'greylyn equa',
    comfort:'cnotcat thtriangle duncanreal tofcat',
    control:'minimal extensions',
    cvfock:'cvgauss cvgsa',
    cvgauss:'cvgsa',
    cvgsa:'coisotropic discardconstruction',
    cvheurtel:'cvlov cvlofi clementoptics',
    cvlofi:'cvlov',
    cvlov:'reck',
    cvzw:'cvpath',
    discardconstruction:'linearzx affinechannels',
    dyadic:'acr lafont makary',
    dyadicorthogonal:'greylyn syn190806076 equa',
    dyadicunitary:'syn12120506 syn190806076 greylyn',
    equa:'lafont tofhad clement19 hadamardpi nf200105997',
    extensions:'universal discardconstruction',
    fengrefined:'feng iwamaDAC whitedots',
    freequantum:'sqrtpi staton syn0205115',
    generalized:'control',
    greylyn:'syn12120506 equa',
    hadamardpi:'greylyn dyadicunitary dyadicorthogonal syn190806076 clement19 equa sqrtpi',
    li:'stabilizer selinger',
    makary:'stabilizer selinger blake',
    minimal:'extensions universal',
    nf261140581:'normal nf180305047 syn190806076 dyadicunitary',
    pbs:'clementoptics',
    poly:'cvlov cvlofi universal',
    prime:'li',
    prop:'minimal extensions',
    rig:'lafont control sqrtpi freequantum selinger dyadicunitary bst',
    sqrtpi:'selinger bst dyadicunitary syn190806076',
    stabilizer:'selinger',
    thesis:'universal discardconstruction',
    tofcat:'cnotcat iwamaDAC',
    tofhad:'dyadicorthogonal equa',
    universal:'cvlov',
  };
  const reviewedSources=new Set('acr affine affinechannels blake bscs bst ch clement19 cnotcat comfort control cpbs cutoff cvfock cvgauss cvgsa cvheurtel cvlofi cvlov cvnaga cvpath cvzw discardconstruction dyadic dyadicorthogonal dyadicunitary eqcd equa extensions feng fengrefined freequantum generalized greylyn hadamardpi imprimitive iwama iwamaDAC lafont li linearzx makary minimal monomial nf261140581 pbs pbschannels poly prime prop qif qml rig rotations selinger sqrtpi stabilizer staton thesis tofcat tofhad universal'.split(' '));
  const rollingSources={
  };
  function citationHistory(key){
    const later=rollingSources[key];
    if(later){
      const ids=new Set([...(citedWorks[key]?.split(' ')||[]),...later.references]);
      const links=[...ids].sort(comparePaperKeys).map(k=>'<a href="#papers/'+k+'">'+esc(PAPERS[k].short+' ('+citationYear(PAPERS[k])+')')+'</a>');
      const notes=reviewedSources.has(key)?ext(REPO+'/blob/main/docs/COMPLETENESS-AUDIT.md#paper-'+key.toLowerCase(),'Citation notes ↗'):'';
      return '<details class="record-more"><summary>Proof sources and context</summary><p>'+esc(later.note)+'</p><div class="refs">'+links.join('')+notes+'</div></details>';
    }
    if(!reviewedSources.has(key))return '';
    const keys=citedWorks[key]?.split(' ')||[];
    const links=keys.sort(comparePaperKeys).map(k=>'<a href="#papers/'+k+'">'+esc(PAPERS[k].short+' ('+citationYear(PAPERS[k])+')')+'</a>');
    const notes=ext(REPO+'/blob/main/docs/COMPLETENESS-AUDIT.md#paper-'+key.toLowerCase(),'Citation notes ↗');
    if(!links.length)return '<div class="refs">'+notes+'</div>';
    return '<details class="record-more"><summary>Proof sources and context</summary><div class="refs">'+links.join('')+notes+'</div></details>';
  }

  function reusedDiagrams(key){
    const links=[];
    for(const s of circuitRuleEntries){
      if(s.paper===key)continue;
      const n=s.rows.filter(row=>diagramSource(s,row)===key).length;
      if(n)links.push('<a href="'+s.href+'">'+esc(s.name)+' ('+n+')</a>');
    }
    return links.length?'<div class="refs">Diagrams used in '+links.join(' · ')+'</div>':'';
  }

  function render(key,target){
    const p=PAPERS[key],list=entries(key),matrices=matrixLibrary.forPaper(key);
    const all=[...list,...matrices],many=all.length>1;
    const active=all.find(s=>s.id===target);
    // A result link within this publication is an in-page jump. Retain all
    // mounted equations, SVG download buttons and open proof disclosures.
    if(el.firstElementChild?.id==='papers/'+key){
      if(active)return focusResult(active);
      el.querySelector('.paper-jumps a')?.focus({preventScroll:true});
      return false;
    }
    const venue=p.id&&p.venue==='arXiv'?'':p.venue;
    const citation=esc(p.authors)+(venue?.includes(citationYear(p))?'':' ('+citationYear(p)+')')+(venue?' · '+esc(venue):'');
    const [version,journal,doi,byline]=sourceEditions[key]||[];
    const source=ext(articleURL(p),p.id?'arXiv '+esc(p.id)+' ↗':'Source ↗');
    const edition=version?ext('https://arxiv.org/abs/'+p.id+version,'arXiv '+esc(version)+' ↗'):'';
    const publication=doi?ext('https://doi.org/'+doi,(journal?esc(journal):'Related DOI')+' ↗'):esc(journal||'');
    const history=[edition,byline?'Published as '+esc(byline)+' · '+publication:publication].filter(Boolean).join(' · ');
    const jumps=many?`<div class="paper-jumps" role="navigation" aria-label="Results in this paper">
      <strong>${all.length} results</strong>
      ${all.map(s=>`<a href="${link(key)}/${s.id}">${esc(s.name)}</a>`).join('')}
    </div>`:'';
    const back=resultsFor(key).length?'<a href="#map/papers">← Browse by paper</a>':'';
    const proof=formal[key]?`<details class="record-more"><summary>Formal verification</summary>${formalDetails(key)}</details>`:'';
    el.innerHTML=`<article class="sub research theory-detail result-page publication paper-page" id="papers/${key}">
      <div class="crumb">${back}${matrixPages.back(key)}<a href="#papers">${back?'All papers':'← All papers'}</a></div>
      <h1>${esc(p.title)}</h1>
      <p class="authors">${citation} ${source}</p>
      ${history?'<p class="authors">'+history+'</p>':''}
      ${jumps}
      ${list.length>1||(!list.length&&!matrices.length)?`<div class="paper-context"><p>${esc(p.note)}</p><p>${esc(p.scope)}</p></div>`:''}
      ${proof}${proofStep(key)}${citationHistory(key)}${reusedDiagrams(key)}
      ${list.map(s=>section(s,many)).join('')}
      ${sourceScopes(key)}${companionLinks(key)}${key==='cvheurtel'?sourceDisclosure(key):''}
      ${matrices.map(s=>matrixPages.section(s,many)).join('')}
      ${list.length===1?`<div class="paper-context"><p>${esc(p.note)}</p><p>${esc(p.scope)}</p></div>`:''}
      <div class="refs record-actions">
        ${familySources.forPaper(key)}
        ${typeof normalForms==='undefined'?'':normalForms.forPaper(key)}
        ${typeof synthesisData==='undefined'?'':synthesisData.forPaper(key)}
        ${problems.some(p=>citesPaper(p,key))?'<a href="#open?paper='+key+'">Questions from this paper</a>':''}
        <a href="#contribute/correction/${key}">Suggest a correction</a></div>
    </article>`;
    paperMath.typeset(el,key);
    for(const s of list)enableArtwork(s,$('#result-'+s.id));
    return active?focusResult(active):false;
  }
  function focusResult(active){
    const current=$('#result-'+active.id);
    current.focus({preventScroll:true});
    current.scrollIntoView({block:'start'});
    return true;
  }
  return {index,views,render,hasEvidence,hasCorrections};
})();
