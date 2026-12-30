'use strict';
// The paper and rule catalogues are ready by the time the width view opens.
function widthGroups(rows){
  const families=new Map();
  for(const m of rows){
    const key=widthFamily[m.id]||m.id;
    if(!families.has(key))families.set(key,[]);
    families.get(key).push(m);
  }
  for(const [key,list] of families){
    const order=widthOrder[key];
    if(order)list.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
    // Group after filtering. A paper may present more than one rule set
    // in this family, or reappear under a different family.
    const papers=new Map();
    for(const m of list){
      if(!papers.has(m.paper))papers.set(m.paper,[]);
      papers.get(m.paper).push(m);
    }
    // Keep all presentations sharing a citation together, in their variant order.
    families.set(key,[...papers.keys()].sort(comparePaperKeys).map(paper=>papers.get(paper)));
  }
  return families;
}
const widthWiring={
  selinger:'Ordered wires',stabilizer:'Ordered wires',orderedQ:'Ordered wires',orderedR:'Ordered wires',
  qubit:'Structural swaps',real:'Structural swaps',makqubit:'Structural swaps',makreal:'Structural swaps'
};
const wiringExplanation={
  'Ordered wires':'CZ acts on neighbouring wires. To exchange two wires, build SWAP from the listed gates.',
  'Structural swaps':'A crossing implements SWAP directly. The laws for permuting wires are built in and do not count towards the rule total.'
};
const widthGates={ch:'H, Z, CZ, CH',affine:'ω, X, CX, M(x), Z, S, T',feng:'G(P, N, t)',
  minimal:'S(t), H, P(t), CX',projective:'H, P(t), CX',ancilla:'QC, prepare, release',
  iso:'QC, prepare',discard:'H, P(t), CX, prepare, discard',control:'s(α), H, C',poly:'s(θ), Hᵣ,ᵣ₊₁, Cₖ',
  dyadic:'ω₈, X, T, CX'};
// A presentation is identified independently of the selected cell. Count
// published rules only for full lists with one catalogue row per rule.
const widthQcNames={qcoriginal:'Original QC',qcsimplified:'Simplified QC'};
function widthSubtitle(m,entry){
  if(m.id==='pikgaussian')return 'Π₂ · strong cancellation';
  if(m.theory)return m.variant;
  if(m.id==='dyadic')return 'Dyadic · '+lowerBounds.cnot+' rules';
  if(m.id==='bst')return '20 laws · 2 structural';
  if(m.id==='bscs')return '17 relation families';
  const lead=widthQcNames[m.id]||({
    selinger:'Normal form',stabilizer:'Normal form',acr:'Normal form',
    cnot:'Independent',prime:'Odd primes',li:'Qutrit CZ',qutrit:'SUM',
    ct:'CX',cs:'Explicit ω₈'
  })[m.id];
  if(!lead&&!['qubit','real'].includes(m.id))return '';
  return (lead?lead+' · ':'')+entry.rows.length+' rules';
}
// A paper's contribution stays fixed when the selected width or claim changes.
// Later work can establish new facts about an earlier presentation.
function widthContribution(m,entry){
  if(!widthFamily[m.id]){
    if(m.id==='projective')return {kind:'minimal',label:'Minimality'};
    // The lower widths for Toffoli–Hadamard come from a different source.
    const limit=m.id==='tofhad'?'3 wires':m.complete===Infinity?'':'≤ '+m.complete+' wires';
    return {kind:'complete',label:'Completeness',limit};
  }
  if(widthQcNames[m.id])return {kind:'complete',label:'Completeness',
    note:m.id==='qcoriginal'?'The original 18 rules prove all exact unitary equalities via a translation to linear optics.':
      'The 11 rules derive the earlier equations. The last decomposition uses eight output angles instead of nine.'};
  if(m.theory)return {kind:'complete',label:'Completeness',limit:m.complete===Infinity?'':'≤ '+m.complete+' wires',note:m.claim};
  if(m.paper==='makary'||m.paper==='dyadic'){
    // The dyadic catalogue counts schemata. At k = 3 these expand to 11 rules.
    const count=m.id==='dyadic'?lowerBounds.cnot:entry.rows.length;
    return {kind:'minimum',label:'Minimum size',
      note:'With these gates and wiring conventions, '+count+' rules suffice and no smaller set is complete.'};
  }
  if(m.minimal===Infinity)return {kind:'minimal',label:'Minimality',
    note:m.id==='minimal'?'QC uses a three-angle Euler rule. All ten rules are necessary for this presentation.':
      m.id==='alternativeqc'?'QC′ uses phase addition and a two-angle Euler rule. All ten rules are necessary for this presentation.':
      'These rules are complete. Removing any one of them breaks completeness.'};
  if(m.minimal){
    const limit=m.minimal===1?'1 wire':'≤ '+m.minimal+' wires';
    const coverage=m.complete===Infinity?'at every width':'on up to '+m.complete+' wires';
    const restriction=m.minimal===1?'one wire':'up to '+m.minimal+' wires';
    return {kind:'minimal',label:'Minimality',limit,
      note:'The rules are complete '+coverage+'. For circuits on '+restriction+', no rule in that restriction can be dropped.'};
  }
  // The three-wire paper and the source for its lower-width cells differ.
  const exact=m.only||(m.id==='bscs'?m.complete:null);
  return {kind:'complete',label:'Completeness',limit:exact?exact+' wires':'',
    note:'These rules prove every valid circuit equality'+(exact?' on '+exact+' wires':' at every width')+'.'};
}
function contributionTag(result){
  const limit=result.limit?'<span>'+esc(result.limit)+'</span>':'';
  return '<span class="width-result-badge '+result.kind+'">'+result.label+limit+'</span>';
}
function widthRecord(m){
  const entry=byPresentation.get(m.edition||(m.id==='minimal'?'exactqc':m.id));
  const gates=m.gates||m.set?.gates||widthGates[m.id]||widthGates[widthFamily[m.id]]||entry.gates.replace('adjacent CZ','CZ');
  const paper=PAPERS[m.paper],author=paper.short+' ('+citationYear(paper)+')';
  const wiring=widthWiring[m.id]||'';
  const variant=m.variant||wiring||({minimal:'QC',alternativeqc:'QC′',dyadic:'k = 3',affine:'By degree'})[m.id]||'';
  return {entry,gates,author,variant,wiring,subtitle:widthSubtitle(m,entry),result:widthContribution(m,entry)};
}
const mapGroups=['Discrete qubits','Qutrits and qudits','Reversible','Universal languages'];
const mapFields={dim:'Dimension',sem:'Equality',aux:'Ancillas & discard',syntax:'Allowed operations'};
const mapLabels={yes:'Proved',open:'Open in source',unknown:'Not indexed',partial:'Partial evidence',redundant:'Redundant'};
const mapSigns={yes:'✓',open:'?',unknown:'–',partial:'◐',redundant:'×'};
function mapNote(m,w,mode) {
  const status=mapStatus(m,w,mode);
  if(m.only&&w!==m.only)return 'This result concerns exactly two qubits.';
  if(mode==='complete'){
    if(m.id==='sqrtpict')return 'Theorem 19 covers Clifford+T on one and two qubits only.';
    if(m.id==='bst')return 'The 20 relations present the two-qubit Clifford+T group.';
    if(m.id==='dyadic')return 'At k = 3 the affine presentation has R₃ = T and scalar ω₈. It is complete at every width.';
    if(status==='open')return 'The cited result covers up to '+m.complete+' wires.';
    if(['ancilla','iso','discard'].includes(m.id))return 'The theorem covers every input and output width allowed by this model. This column does not bound the number of temporary wires in a derivation.';
    if(m.id==='tofhad'&&w<3)return 'Figure 6 of '+PAPERS.equa.short+' records completeness for the lower widths. Theorem 6.3 concerns three qubits.';
    if(m.id==='bscs'&&w<3)return 'Figure 6 records completeness up to two qubits separately from the three-qubit formalisation.';
    return m.complete===Infinity?'The rules are complete at every circuit width.':'The rules are complete for circuits of up to '+m.complete+' wires.';
  }
  if(m.id==='qcoriginal')return 'Equations (k) and (l) follow from the other axioms on one wire.';
  if(m.id==='selinger'||m.id==='stabilizer'){
    const prefix=m.id==='selinger'?'C':'R';
    return w===1?'The scalar and three one-wire equations coincide with the minimum one-wire list in Makary’s Theorem 5.3.':
      'Makary derives '+prefix+'6–'+prefix+'9 on two wires from retained equations. These rules can be removed at this width.';
  }
  if(status==='yes' && ['minimal','projective','alternativeqc'].includes(m.id))return 'Independence applies to the full family of equation schemata over all widths. An individual width does not impose a cutoff on the instances allowed in a proof.';
  if(status==='partial')return m.id==='ct'?'CPh, B and CZ are independent at two wires. The proof for the complete list covers one wire.':'Rule I is independent on three wires. The whole-list result covers up to two wires.';
  if(status==='open')return PAPERS.equa.short+' leave independence of the seven rules open. The question concerns the full list, including its four-wire rule.';
  if(status==='unknown')return 'The catalogue lists no independence result for the full rule set at this width.';
  return m.minimal===Infinity?'The rules are independent at unrestricted width. Each rule requires at least its own number of wires.':'All equations in the restriction through '+m.minimal+' '+(m.minimal===1?'wire are':'wires are')+' independent within that restriction.';
}
function mapInfo(m,w,mode) {
  const status=mapStatus(m,w,mode),s=m.set;
  const {entry,gates,author,variant,wiring,result,subtitle}=widthRecord(m);
  const question=m.id;
  const listed=mode==='complete'&&status==='open'&&problems.find(p=>p.id===question&&p.width<=w);
  const label=mode==='complete'?'Completeness':'Minimality';
  let scope=refLink(m.paper,m.page,m.theorem);
  if(mode==='minimal'){
    if(m.id==='qcoriginal')scope=refLink('universal',8,'Proposition 20');
    if(m.paper==='blake')scope=refLink('blake',16,'Theorem 37 & Figure 8');
    if(m.id==='orderedQ'||m.id==='orderedR')scope=refLink('makary',10,'Theorem 5.3');
    if(m.id==='selinger'||m.id==='stabilizer')scope=w===1?refLink('makary',10,'Makary · Theorem 5.3'):refLink('makary',3,'Makary · §3.2');
  }
  const rules=m.theory?'<a href="#theory/'+m.theory+'">Proof language</a>':
    s?'<a href="#set/'+s.id+'">'+RULES[s.id].length+' rules</a>':
    m.edition?'<a href="'+entry.href+'">'+(entry.kind==='topic'||m.id==='dyadic'?'View rules':entry.rows.length+' rules')+'</a>':'';
  const family=widthFamily[m.id];
  const compare=m.theory||family==='ct'||family==='qubit'?
    '<a href="#map/family/'+family+'">Family results</a>':'';
  const splitWidths=m.id==='tofhad'||m.id==='bscs';
  const widthSource=m.id==='rev'?refLink('equa',13,PAPERS.equa.short+' · §6'):refLink('equa',12,PAPERS.equa.short+' · Figure 6');
  const useWidthSource=status==='open'||(splitWidths&&w<3&&mode==='complete');
  const origin=listed&&(listed.sources[0]||listed.context.find(ref=>ref===openRange));
  const source=origin?problemSource(origin):useWidthSource?widthSource:scope;
  const detailSource=useWidthSource?scope:splitWidths?widthSource:'';
  const evidence=formal[m.paper]&&!(m.id==='bscs'&&w<3)?
    '<div class="map-proof"><b>Formal evidence for the source</b><p>'+esc(formal[m.paper])+'</p><div class="refs">'+proofLinks(m.paper)+'</div></div>':'';
  // The unrestricted completeness badge already states the full scope.
  const note=mode==='complete'&&result.note&&result.kind==='complete'&&m.complete===Infinity?'':mapNote(m,w,mode);
  // A minimum-size or independence result does not inherit the check of
  // completeness. Keep that separate proof available under source details.
  const completeness=result.kind==='complete'?'':proofStatus.byResult(m,{
    kind:'complete',limit:m.complete===Infinity?'':'≤ '+m.complete+' wires'
  },false);
  const selectedClaim=`<div class="map-cap">${label} · ${w===5?'5+':w} ${w===1?'wire':'wires'}</div>`;
  const facts=m.generators?[
    [m.id==='pikchannels'?'Operations':'Circuit gates',gates],
    [m.language+' generators',m.generators],
    ['Proof operations','Permutations, composition, tensor products and direct sums'],
    [m.id==='pikchannels'?'Extension':'Auxiliary blocks',m.id==='pikchannels'?'Classical control':m.aux==='None'?'Not needed':'Allowed in proofs'],
    ['Equality',m.sem]
  ]:[...Object.entries(mapFields).map(([k,label])=>[label,m[k]]),['Gates',gates],
    ...(variant?[[wiring?'Wiring':'Variant',variant]]:[])];
  return `<h2>${esc(m.name)}</h2>
    <a class="map-paper authors" href="#papers/${m.paper}">${esc(author)} · Results and rules →</a>
    ${subtitle&&!m.theory?'<div class="width-subtitle">'+esc(subtitle)+'</div>':''}
    <div class="paper-contribution">
      <div>Paper result ${contributionTag(result)}${proofStatus.byResult(m,result)}</div>
      ${result.note?'<p>'+esc(result.note)+'</p>':''}
    </div>
    ${selectedClaim}
    <p class="map-decision ${status}">${mapSigns[status]}  ${mapLabels[status]}</p>
    ${note?'<p>'+note+'</p>':''}
    ${status==='partial'?proofStatus.partial(m.id):''}
    <div class="map-facts">${facts.map(([name,value])=>'<div><span>'+name+'</span><b>'+esc(value)+'</b></div>').join('')}</div>
    ${wiring?'<p class="wiring-note">'+esc(wiringExplanation[wiring])+'</p>':''}
    ${!s&&m.detail?'<p>'+esc(m.detail)+'</p>':''}
    ${m.id==='poly'?'<p><a href="#theory/polycontrol/5">See all three qutrit controls →</a></p>':''}
    ${m.id==='feng'&&mode==='complete'?'<p><a href="#papers/fengrefined">Theorem 1 of Feng, Xiong and Li</a> proves that the original Rule 8 can replace Rule 5.</p>':''}
    <div class="refs">${source}${rules}${compare}${m.generators?'<a href="#families/results/cyclotomic">Compare Πₖ gate sets →</a>':''}${listed?'<a href="#open/'+question+'">Open problem</a>':''}</div>
    ${s||detailSource||evidence||completeness?`<details class="record-more"><summary>Sources and proof details</summary>
      ${completeness}
      ${s?'<p>'+esc(proofMethod(s))+'</p>':''}
      ${detailSource?'<div class="refs">'+detailSource+'</div>':''}
      ${evidence}</details>`:''}
    <div class="refs"><button class="textbtn map-return" id="backToMap">Back to map ↑</button></div>`;
}
function mapPage(id,width) {
  const params=hashParams();
  if(params.get('syntax')==='Control constructor')params.set('syntax','Controlled circuits');
  let selected=id||'ct', w=mapChoices.includes(+width)?+width:2, mode=params.get('claim')==='minimal'?'minimal':'complete';
  const filters=Object.keys(mapFields).map(k=>selectField(k,mapFields[k],[...new Set(LANDSCAPE.map(m=>m[k]))],params.get(k))).join('');
  const filtered=Object.keys(mapFields).some(k=>params.has(k));
  el.innerHTML=`<article class="sub research width-overview">
    ${paperPages.views('circuit')}
    <div class="map-toolbar"><div class="switch" aria-label="Result to compare" role="group"><button data-claim="complete">Completeness</button><button data-claim="minimal">Minimality</button></div>
    <div class="key" id="widthKey"></div></div>
    <details class="filter-options"${filtered?' open':''}><summary>Filters</summary>
      <div class="research-filters">${filters}<button class="textbtn" data-clear>Clear filters</button></div>
    </details>
    <div class="map-layout"><section id="matrix" aria-label="Circuit families by width"></section><section id="mapInfo" aria-live="polite" tabindex="-1"></section></div>
    <p class="muted footnote">Catalogue updated ${ZOO_REVIEW}. “Open” follows the cited source. “Not indexed” makes no claim about the result.</p>
  </article>`;
  const fields=[...el.querySelectorAll('select')];
  function draw(move=false){
    $('#mapHeading').textContent=mode==='complete'?'Completeness':'Minimality';
    $('#mapDefinition').textContent=mode==='complete'?
      'A complete set of rewrite rules can prove every valid circuit equality.':
      'A minimal set of rules loses completeness if you remove any one of them.';
    const activeFilters=fields.filter(f=>f.value).length;
    $('.filter-options summary').textContent=activeFilters?'Filters ('+activeFilters+')':'Filters';
    const rows=LANDSCAPE.filter(m=>fields.every(({name,value})=>{
      if(!value||m[name]===value)return true;
      return name==='dim'&&coversDimension(m.dim==='All finite d ≥ 2'?'Finite qudits':m.dim,value);
    }));
    const active=rows.find(m=>m.id===selected)||rows[0];
    if(active)selected=active.id;
    el.querySelectorAll('[data-claim]').forEach(b=>b.setAttribute('aria-pressed',mode===b.dataset.claim));
    const query=new URLSearchParams();
    if(mode!=='complete')query.set('claim',mode);
    fields.forEach(f=>{if(f.value)query.set(f.name,f.value)});
    saveHash('map/'+(active?selected:'ct')+'/'+w,query);
    const states=new Set();
    function familyRows([key,papers]){
      const size=papers.reduce((sum,paper)=>sum+paper.length,0);
      const html=papers.map((paper,p)=>{
        const records=paper.map(widthRecord);
        const commonGates=paper.length>1&&records.every(r=>r.gates===records[0].gates);
        const showCounts=paper.length>1&&records.every(r=>r.entry?.full);
        return paper.map((m,i)=>row(m,records[i],{
          familySpan:!p&&!i?size:0,sourceSpan:!i?paper.length:0,shared:paper.length>1,commonGates,showCounts
        })).join('');
      }).join('');
      return '<tbody data-family="'+key+'">'+html+'</tbody>';
    }
    function row(m,{gates,variant,author,entry,result,subtitle},{familySpan,sourceSpan,shared,commonGates,showCounts}){
      const resultName=result?[result.label,result.limit].filter(Boolean).join(' '):'';
      const euler=({minimal:'3-angle Euler',alternativeqc:'2-angle Euler'})[m.id];
      const qualifier=m.id==='pikgaussian'?'Direct sums':variant===subtitle?'':variant;
      const proof=m.generators?'Proof generators · '+m.phase+', V':'';
      const name=[m.name,author,subtitle,qualifier,proof,euler,showCounts?entry.rows.length+' rules':''].filter(Boolean).join(', ');
      const sourceId='source-'+(widthFamily[m.id]||m.id)+'-'+m.paper;
      const selectName=[name,resultName].filter(Boolean).join(', ');
      const select=(label,cls)=>`<button class="${cls}" data-presenter="${m.id}" aria-label="Show ${esc(selectName)}">${label}</button>`;
      const tag=widthFamily[m.id]?contributionTag(result):'';
      const caption=subtitle?'<span class="width-subtitle">'+esc(subtitle)+'</span>':'';
      const citation=shared?`<a class="authors" href="#papers/${m.paper}">${esc(author)}</a>${tag}`:select(esc(author)+caption+tag,'authors');
      const count=showCounts?'<small class="width-count">'+entry.rows.length+' rules</small>':'';
      const detail=[qualifier,euler].filter(Boolean).join(' · ');
      const label='<span>'+esc(gates)+'</span>'+(detail?'<small>'+esc(detail)+'</small>':'')+(proof?'<small>'+esc(proof)+'</small>':'')+count;
      const presentation=shared?select(label,'width-variant'):'<div>'+label+'</div>';
      const cell=i=>{
        const state=mapStatus(m,i,mode);
        states.add(state);
        const text=name+', '+(i===5?'5+':i)+' '+(i===1?'wire':'wires')+', '+mapLabels[state];
        return `<td class="width-cell" style="--wire:${i}"><button class="tile ${state}" aria-label="${esc(text)}" title="${esc(text)}" data-row="${m.id}" data-width="${i}" aria-pressed="${m===active&&w===i}">${mapSigns[state]}</button></td>`;
      };
      const classes=[m===active?'active-row':'',shared?(sourceSpan?'shared-first':'shared-next'):'',commonGates?'same-gates':''];
      return `<tr class="${classes.filter(Boolean).join(' ')}">
        ${familySpan?'<th class="width-family" scope="rowgroup" rowspan="'+familySpan+'"><span class="width-name">'+esc(m.name)+'</span></th>':''}
        ${sourceSpan?`<th class="width-author" id="${sourceId}" rowspan="${sourceSpan}" scope="row">${citation}${commonGates?'<span class="shared-gates">'+esc(gates)+'</span>':''}</th>`:''}
        <td class="width-gates" headers="${sourceId}"><div class="pv-row">${presentation}${proofStatus.byResult(m,result)}</div></td>
        ${mapChoices.map(cell).join('')}</tr>`;
    }
    const tables=mapGroups.map(group=>{
      const families=widthGroups(rows.filter(m=>m.group===group));
      return !families.size?'':`<tbody><tr class="group-band"><th colspan="8">${group}</th></tr></tbody>`+
        [...families].map(familyRows).join('');
    }).join('');
    $('#widthKey').innerHTML=Object.entries(mapLabels).filter(([v])=>states.has(v))
      .map(([v,n])=>'<span><b class="'+v+'">'+mapSigns[v]+'</b>'+n+'</span>').join('');
    $('#matrix').innerHTML=!active?'<div class="empty"><h3>No matching languages</h3><p>Try changing a filter.</p><button class="btn" data-clear>Reset filters</button></div>':
      (rows.some(m=>widthWiring[m.id])?'<div class="wiring-key"><span><strong>Ordered wires</strong> Build SWAP from gates.</span><span><strong>Structural swaps</strong> Cross wires directly.</span></div>':'')+
      '<div class="width-legend">'+proofStatus.legend('Formal checks on paper results')+'<span>Wires</span></div>'+
      `<table class="width-map" aria-label="Circuit presentations by number of wires">
      <thead><tr><th class="width-family" scope="col">Circuit family</th><th class="width-author" scope="col">Presentation</th><th class="width-gates" scope="col">Gates</th>${mapChoices.map(i=>'<th scope="col"><button data-col="'+i+'" aria-pressed="'+(w===i)+'" aria-label="Select width '+(i===5?'5 or more':i)+'" title="Number of wires">'+(i===5?'5+':i)+'</button></th>').join('')}</tr></thead>${tables}</table>`;
    $('#mapInfo').hidden=!active;
    $('#mapInfo').innerHTML=active?mapInfo(active,w,mode):'';
    if(active){
      const button=$('#matrix button.tile[aria-pressed=true]');
      $('#backToMap').onclick=()=>button.focus();
      if(move){
        if(matchMedia('(max-width: 880px)').matches) {
          // The inline math pass changes row heights after a redraw.
          const panel=$('#mapInfo');
          panel.focus({preventScroll:true});
          requestAnimationFrame(()=>{
            if(panel.isConnected&&button.isConnected)panel.scrollIntoView({block:'start'});
          });
        } else {
          button.focus({preventScroll:true});
          const panel=$('#mapInfo').getBoundingClientRect();
          if(panel.top>window.innerHeight-180)$('#mapInfo').scrollIntoView({block:'start'});
        }
      }
    }
  }
  el.querySelector('.research').onchange=()=>draw();
  el.querySelector('.research').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-clear')){fields.forEach(f=>f.value='');draw()}
    if(b.dataset.claim){mode=b.dataset.claim;draw()}
    if(b.dataset.presenter){selected=b.dataset.presenter;draw(true)}
    if(b.dataset.width){w=+b.dataset.width;selected=b.dataset.row;draw(true)}
    if(b.dataset.col){w=+b.dataset.col;draw(true)}
  };
  draw();
}
