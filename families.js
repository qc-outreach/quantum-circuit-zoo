'use strict';
// The diagram and its text equivalent share one record per connection.
// The same family URL is shared by all presentations and diagrams.
const graphLink=(id,mode='')=>'#families/'+id+(mode?'?view='+mode:'');
const graphName=id=>familyNodes.get(id).label||familyNodes.get(id).name;
const graphRelation={inclusion:'Inclusion',translation:'Translation',quotient:'Quotient',comparison:'Shared structure'};
const graphSymbol={inclusion:'→',translation:'↦',quotient:'↠',comparison:'–'};
const graphLabel=(edge,names=graphName)=>names(edge.a)+' '+graphSymbol[edge.type]+' '+names(edge.b)+(edge.scope?' ('+edge.scope+')':'');
function graphOpticalNote(){
  return sourceDisclosure('cvvacuum-cvgaussian',{
    summary:'Correction notes · Vacuum optics ↦ Gaussian optics',entries:[opticalPhaseNote]
  });
}
function graphNotes(view){
  return view.edges.some(e=>e.a==='cvvacuum'&&e.b==='cvgaussian')?graphOpticalNote():'';
}
const graphViewFor=(key)=>Object.keys(allFamilyViews).filter(id=>Object.hasOwn(allFamilyViews[id].positions,key));
const graphSource=()=>refLink('equa',4,'Figure 2 ↗')+' · '+refLink('equa',12,'Figure 6 ↗');
const allFamilyViews=groupedDiagrams();
const fragmentClaimEnds={
  ct:'one and two qubits.',cs:'through three qubits.',bscs:'the three-qubit presentation.',
  tofhad:'includes r_K.',cnot:'every width.',makqubit:'every qubit width.',makreal:'every qubit width.',
  realch:'without ancillas.',integral:'gives O₈(ℤ[1/2]).'
};
function familyDetail(id){
  if(Object.hasOwn(mapOfFamilies.subfamilies,id))return subfamilyDetail(id);
  if(!Object.hasOwn(FRAGMENTS,id))return familyPage('fragments');
  const f=FRAGMENTS[id],result=f.href.startsWith('#fragment/')?'':'<a href="'+f.href+'">Open circuit result →</a>';
  const omega=[f.gates,f.note,f.group,f.generators].some(text=>text?.includes('ω'));
  const notation=[f.group?'n = 2ᵐ for m qubits':'',f.group?.includes('𝔻')?'𝔻 = ℤ[1/2]':'',omega?'ω = exp(iπ/4)':''].filter(Boolean);
  el.innerHTML=`<article class="sub research fg-detail">
    <a class="fr-back" href="#families/fragments">← Qubit families</a>
    <h1>${esc(f.name)}</h1>
    <p><strong>Gates</strong> ${esc(f.gates)}</p>
    <h2>Circuit completeness</h2>
    <div class="fr-source"><a href="#papers/equa">${esc(PAPERS.equa.short)} (2026)</a> · ${refLink('equa',12,'Figure 6 ↗')}</div>
    <p>${proofStatus.after(esc(f.circuit),Object.hasOwn(proofRecords.results,id)?proofStatus.mark(id,'complete',0,true):'',fragmentClaimEnds[id])}</p><p>${esc(f.note)}</p>
    ${id==='integral'?sourceDisclosure(id):''}
    ${id==='gaussian'||id==='ct'?'<a href="#map/family/'+id+'">Compare proofs with direct sums →</a>':''}
    ${result?'<div class="refs">'+result+'</div>':''}
    ${f.group?`<h2>Matrix presentation</h2>
      <p><strong>${esc(f.group)}</strong> ${inlineNotation(f.matrix)}</p>
      ${matrixPages.family(id)}
      <p>The group description allows up to one clean ancilla.</p>`:''}
    ${notation.length?'<p class="fr-notation">'+esc(notation.join(' · '))+'</p>':''}
    ${f.group?`<details class="fr-related"><summary>Matrix generators</summary>
      <p>${matrixNotation.generators(f)}</p><p>Brackets list the basis vectors in order. Select a generator for its definition. ${refLink('equa',22,'Appendix A ↗')}</p></details>`:''}
    ${familyReferences(id)}
  </article>`;
}
// Intersect the centre line of a connection with the rectangle boundary.
// Keep the arrowhead a few units outside the border.
function graphPorts(view,edge){
  const u=view.positions[edge.a],v=view.positions[edge.b], bends=edge.bends||[];
  const [rx,ry]=view.box||[108,40];
  const stop=([x,y],[a,b],offset)=>{
    const dx=a-x,dy=b-y, scale=1/Math.max(Math.abs(dx)/rx,Math.abs(dy)/ry)+offset/Math.hypot(dx,dy);
    return [x+scale*dx,y+scale*dy];
  };
  return [stop(u,bends[0]||v,3),...bends,stop(v,bends.at(-1)||u,5)];
}
function graphPath(pts){
  const near=([x,y],[a,b])=>{
    const k=Math.min(0.35,9/Math.hypot(a-x,b-y));
    return [x+(a-x)*k,y+(b-y)*k];
  };
  return 'M'+pts[0]+pts.slice(1,-1).map((p,i)=>'L'+near(p,pts[i])+'Q'+p+' '+near(p,pts[i+2])).join('')+'L'+pts.at(-1);
}
// Stretch the compact connectors and the HTML boxes by the same amount.
const compactGraphScale=2.55;
function graphConnectors(view,compact=false){
  const scale=compact?compactGraphScale:1, suffix=compact?'-small':'',m=compact?18:10;

  const paths=view.edges.map((e,i)=>{
    const points=graphPorts(view,e).map(([x,y])=>[x,y*scale]);
    const d=graphPath(points), marker=e.type==='comparison'?'':' marker-end="url(#fg-tip-'+e.type+suffix+')"';
    // Keep the phase level and dimension visible without hovering. Short
    // horizontal chapter edges need the label above the line to leave the arrowhead clear.
    let scope='';
    if(e.scope){
      const [[x,y],[u,v]]=points;
      const size=compact?24:14;
      const baseline=(y+v)/2+size*(y===v?-.75:.34);
      scope=`<text class="fg-scope" text-anchor="middle" x="${(x+u)/2}" y="${baseline}" font-size="${size}">${esc(e.scope)}</text>`;
    }
    const start=e.type==='translation'?' marker-start="url(#fg-tail'+suffix+')"':'';
    return `<g class="fg-edge fg-${e.type}${e.supplementary?' fm-off':''}" data-edge="${i}"><path class="fg-cut" d="${d}"/><path class="fg-line" d="${d}"${marker}${start}/>${scope}<path class="fg-hit" d="${d}"><title>${esc(graphLabel(e,view.labels)+' · '+e.why)}</title></path></g>`;
  }).join('');
  return `<svg class="fg-wires${suffix}" viewBox="0 0 ${view.width||1120} ${view.height*scale}" aria-hidden="true">
    <defs>
      <marker id="fg-tail${suffix}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="${m}" markerHeight="${m}" markerUnits="userSpaceOnUse" orient="auto"><path d="M5 0V10" fill="none" stroke="#3d5a5e" stroke-width="2"/></marker>
      <marker id="fg-tip-inclusion${suffix}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="${m}" markerHeight="${m}" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5 0 10 2.4 5Z" fill="#435e7c"/></marker>
      <marker id="fg-tip-translation${suffix}" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="${m+2}" markerHeight="${m+2}" markerUnits="userSpaceOnUse" orient="auto"><path d="M2 1L10 6 2 11" fill="none" stroke="#84364a" stroke-width="2"/></marker>
      <marker id="fg-tip-quotient${suffix}" viewBox="0 0 16 12" refX="14" refY="6" markerWidth="${m*1.6}" markerHeight="${m*1.2}" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1L7 6 1 11 M8 1L14 6 8 11" fill="none" stroke="#246556" stroke-width="2"/></marker>
    </defs>${paths}</svg>`;
}
const fragmentTypes={matrix:'Matrix group',finite:'Finite group',shared:'Shared group'};
function fragmentRecord(id){
  return FRAGMENTS[id==='real'?'makreal':id==='qubit'?'makqubit':id];
}
// The diagram is about families. Presentations, conventions and references
// stay on the linked results page. For the EquaCert fragment use its own
// signature and width data everywhere, including the overview.
const graphModels={
  cyclotomic:['H, Rₖ, CZ (k ≥ 3)','Πₖ · auxiliary blocks'],
  cxr:['CX, Rₖ (k ≥ 2)','All widths'],
  comfort:['CX, H, √2, prep, test','All input/output sizes'],
  iwama:['CX, SWAP, Oracle','Linear maps & oracles'],
  mixedtoffoli:['X with 0/1 controls','All widths'],
  cnotcat:['CX, SWAP, prepare 1, test 1','All bit registers'],
  tofcat:['CCX, SWAP, prepare 1, test 1','All bit registers'],
  affine0:['X, CX, M(a)','All widths · prime p'],
  affine:['X, CX, M(a), ω, Z, S (p ≥ 3), T (p ≥ 5)','All widths by degree · prime p'],
  polycontrol:['Hᵣ, exp(iθ), Cₖ','All widths · d ≥ 2'],
  exactqc:['H, CX, P(θ), exp(iθ)','All widths'],
  projectiveqc:['H, CX, P(θ)','All widths up to phase'],
  isometries:['H, CX, P(θ), exp(iθ), |0⟩','All isometries'],
  ancillak:['H, CX, P(θ), exp(iθ), |0⟩, ⟨0|','All isometries'],
  channelk:['H, CX, P(θ), exp(iθ), |0⟩, discard','All qubit channels'],
  allzx:['Z(α), X(α), H, bend','All fixed angles'],
  cqc:['H, exp(iθ), C(U)','All widths'],
  aqcclean:['H, exp(iθ), |0⟩, control, ⟨0|','All isometries'],
  rigcontrol:['C₀, C₁, involution','Structural laws only'],
  hqc:['H, ±X, ±Z, −1, real powers, ⊙','All widths'],
  rigv:['√X, C(√X), nested controls','Known rules incomplete'],
  rigmodal:['X, J, control over 𝔽₂','All widths'],
  pureqml:['if°, pair','Same type and context'],
  pbscontrol:['PBS, flip, SWAP, gate, feedback','All routes'],
  colouredpbs:['Colour, PBS, label, feedback','All routes'],
  cvpassiveminimal:['Beam splitters, phases','All mode counts'],
  cvvacuum:['Split, phase, W, flip, PBS, vacuum, select','All contractions'],
  cvfinitephoton:['Split, phase, source, detect','Open and closed'],
  cvgaussian:['Wire, spider, shift, vacuum','Up to nonzero scalars'],
  cvlagrangian:['Wire, spider, shift','Lagrangian relations'],
  cvdiscard:['Wire, spider, shift, discard','Coisotropic relations'],
  cvqpath:['Weight, split, merge, count (QPath)','All Path · closed QPath'],
  cvzwlifting:['Prepare, detect, cutoff','Partial results']
};
function graphCard(id){
  const f=fragmentRecord(id);
  if(f)return {gates:f.gates,status:f.status};
  if(id==='prime'||id==='qutrit'||id==='rev'){
    const s=SETS.find(s=>s.id===id);
    return {gates:s.gates,status:s.complete===Infinity?'All widths':'1–'+s.complete+' bits'};
  }
  const [gates,status]=graphModels[id];
  return {gates,status};
}
function graphBox(id,view,mode){
  const full=view===mapOfFamilies||view.overview,chapter=Object.keys(allFamilyViews).find(k=>allFamilyViews[k]===view);
  const [x,y]=view.positions[id],name=familyName(id),card=graphCard(id);
  const f=chapter==='fragments'?fragmentRecord(id):null;
  const foot=full?'':f&&mode==='groups'?(f.group||fragmentTypes[f.kind]):card.status;
  const topic=mapOfFamilies.topic(id);
  const kind=f?f.kind:({angles:'angles',control:'control',cv:'cv',bits:'paper'})[topic]||'fixed';
  const label=esc([name,card.gates,foot].filter(Boolean).join(' · '));
  const tag=full?'fm-node':'fg-'+kind;
  const formula=fragmentRecord(id)||['prime','qutrit','rev','cxr','cyclotomic','affine0','polycontrol','exactqc','projectiveqc','cqc'].includes(id);
  return `<a class="fg-node ${tag}" data-key="${id}" data-topic="${topic}" href="${full?graphFocusURL(id):familyResultsURL(id,chapter,mode)}"
    style="left:${x/(view.width||1120)*100}%;top:${y/view.height*100}%"
    title="${label}" aria-label="${label}">
    <span class="fg-name">${esc(name).replaceAll('+','<wbr>+').replaceAll('–','–<wbr>')}</span>
    <span class="fg-gates${formula?' fg-formula':''}">${esc(card.gates)}</span>
    ${foot?'<span class="fg-foot">'+esc(foot)+'</span>':''}</a>`;
}
function graphLegend(view){
  if(view===allFamilyViews.fragments)return '<div class="fg-key"><span class="fg-matrix">Matrix group</span><span class="fg-shared">Shared group</span><span class="fg-finite">Finite group</span></div>';
  return '';
}
function graphDrawing(view,mode){
  return `<div class="fg-viewport" tabindex="0" role="region" aria-label="Scroll through the circuit graph">
    <div class="fg-board" style="--fg-height:${view.height};--fg-stretch:${compactGraphScale}">
    ${graphConnectors(view)}${graphConnectors(view,true)}${graphLegend(view)}
    ${Object.keys(view.positions).map(id=>graphBox(id,view,mode)).join('')}
    </div></div>`;
}
function graphConnections(view,chapter,mode=''){
  const link=id=>`<a href="${chapter==='all'?graphFocusURL(id):familyResultsURL(id,chapter,mode)}">${esc(familyName(id))}</a>`;
  const rows=view.edges.map(e=>`<li data-relation="${e.type}">
    <div>${link(e.a)} ${graphSymbol[e.type]} ${link(e.b)}
      <span>${graphRelation[e.type]}${e.scope?' ('+esc(e.scope)+')':''}</span></div>
    <p>${esc(e.why)}</p>
  </li>`).join('');
  return `<details class="fg-connections"><summary>Connections in text</summary>
    <ul role="list">${rows}</ul>
    ${chapter==='all'?'<p hidden>Choose a connection type above to show its connections.</p>':''}
  </details>`;
}
function graphDefinitions(){
  return `<details class="fg-notes"><summary>Gate conventions, matrix groups and generators</summary>
    <p>For m qubits the matrix dimension is n = 2ᵐ. Here 𝔻 = ℤ[1/2], ω = exp(iπ/4) and F = (H + iI)/√2. The group descriptions allow up to one clean ancilla. The arrows compare circuits without ancillas.</p>
    <p>Brackets give the basis indices of an embedded gate. A matrix presentation gives relations between these multi-level gates. Turning them into local circuit rewrites is a separate proof step.</p>
    <div class="fg-groups">${Object.entries(FRAGMENTS).map(([id,f])=>`<section><h3><a href="#fragment/${id}">${esc(f.name)} ↗</a></h3>${f.group?'<p>'+esc(f.group)+' · '+matrixNotation.generators(f)+'</p>':''}<p>${esc(f.note)}</p></section>`).join('')}</div>
  </details>`;
}
function familySearchMatches(q,viewId){
  const needle=norm(q.trim()),words=needle.split(/\s+/);
  const gates = viewId!=='tree' && typeof familyGlossary!=='undefined';
  const results=[],citedBy=familySources.forTitle(q);
  for(const [key,g] of circuitFamilies){
    if(citedBy&&!citedBy.has(key))continue;
    const card=graphCard(key);
    const origins=familySources.keywords(key);
    const hits=(g.items.length?g.items:g.notes).some(k=>{
      const f=familyNodes.get(k),t=theoryById(k);
      const row=g.items.includes(k)?familyEntry(g,k):null;
      const p=PAPERS[row?.paper||t?.paper||k];
      const tokens=norm([key,k,g.name,origins,card.gates,card.status,key==='tofhad'?'Toffoli-Hadamard':'',familyEdition(k)?.name,f?.name,f?.label,f?.status,f?.gates,f?.group,p?.title,p?.authors,row?.label,t?.model,t?.semantics].join(' '));
      return words.every(w=>tokens.includes(w));
    });
    const ops=gates?familyGlossary.get(key).gates:[];
    const gateRank=ops.map(op=>[op.key,op.name,...op.aliases].map(name=>norm(name)));
    const literal=ops.findIndex(op=>[op.key,op.name,...op.aliases].some(s=>s.toLowerCase()===q.trim().toLowerCase()));
    const exact=literal>=0?literal:gateRank.findIndex(names=>names.includes(needle));
    const gate=exact>=0?exact:gateRank.findIndex(names=>names.some(name=>name.includes(needle)));
    if(!hits&&gate<0)continue;
    const section=viewId==='tree'||graphViewFor(key).includes(viewId)?viewId:'all';
    const family=norm(g.name);
    const rank=family===needle?0:literal>=0?1:exact>=0?1.5:family.startsWith(needle)?2:gate>=0?3:section===viewId?4:5;
    results.push({key,section,g,card,rank,gate:rank===1||rank===1.5||rank===3?gate:-1});
  }
  results.sort((a,b)=>a.rank-b.rank||a.g.name.localeCompare(b.g.name));
  return results;
}
function graphSearchResults(q,viewId,mode=''){
  const results=familySearchMatches(q,viewId);
  const tree=viewId==='tree';
  return results.map(({key,section,g,card,gate})=>{
    const location=tree?'#families/tree/'+key:graphFocusURL(key,gate);
    const url=tree?familyResultsURL(key,section,mode):familyCompletenessURL(g);
    const desc=tree?card.gates+' · '+card.status:gate>=0?familyGlossary.get(key).gates[gate].name:card.gates;
    const label=esc(g.name)+' <span>'+esc(desc)+'</span>';
    const page=viewId==='all'?'<a class="fg-open-family" href="'+esc(familyResultsURL(key,'all','full'))+'" aria-label="Open family page for '+esc(g.name)+'">Family page →</a>':'';
    return tree?'<div><a href="'+url+'">'+label+'</a><a href="'+location+'">Locate ↗</a></div>':
      '<div><a href="'+location+'" aria-label="Show '+esc(g.name)+' on graph">'+label+'</a>'+page+'<a href="'+url+'" aria-label="Completeness for '+esc(g.name)+'">Completeness →</a></div>';
  }).join('')||'<p>No matching family. Try “Clifford”, “control” or “Gaussian”.</p>';
}
function bindGraphSearch(viewId,mode=''){
  const input=$('#fg-find'),menu=$('#fg-results'),area=$('.fg-find');
  function search(){
    menu.hidden=!input.value.trim();
    menu.innerHTML=menu.hidden?'':graphSearchResults(input.value,viewId,mode);
    input.setAttribute('aria-expanded',!menu.hidden);
  }
  input.oninput=input.onfocus=search;
  const hide=()=>{menu.hidden=true;input.setAttribute('aria-expanded','false')};
  // In WebKit a mouse click may blur the input before the link activates.
  menu.onmousedown=e=>{if(e.button===0&&e.target.closest('a'))e.preventDefault()};
  menu.onclick=e=>{
    const target=e.target.closest('a');
    if(!target)return;
    hide();
    if(target.hash===location.hash){
      e.preventDefault();
      if(viewId!=='tree')familyPage('all',target.hash.split('?')[0].split('/')[2]);
    }
  };
  area.onfocusout=e=>{if(!area.contains(e.relatedTarget))hide()};
  area.onkeydown=e=>{
    if(e.key==='Escape'){input.value='';input.focus();hide();return}
    if(menu.hidden)return;
    const links=[...menu.querySelectorAll('div > a:first-child')];
    if(!links.length)return;
    if(e.target===input&&e.key==='Enter'){e.preventDefault();links[0].click();return}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      const i=links.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
      (i<0?input:links[Math.min(i,links.length-1)]).focus();
    }
  };
}
function bindDiagram(view,focus){
  const board=$('.fg-board'),port=$(view===mapOfFamilies||view.overview?'.fm-port':'.fg-viewport'),hint=$('#fg-hint');
  const nodes=[...board.querySelectorAll('.fg-node')],edges=[...board.querySelectorAll('.fg-edge')];
  const normal=hint.innerHTML;
  let locked=focus;
  const visible=view===mapOfFamilies||view.overview;
  function paint(node,edge){
    const on=new Set();
    if(node)on.add(node);
    edges.forEach(g=>{
      const i=Number(g.dataset.edge),e=view.edges[i],hot=!g.classList.contains('fm-off')&&(edge===i||node===e.a||node===e.b);
      if(hot){on.add(e.a);on.add(e.b)}
      g.classList.toggle('is-hot',hot);
    });
    nodes.forEach(a=>{
      a.classList.toggle('is-hot',a.dataset.key===node);
      a.classList.toggle('is-near',on.has(a.dataset.key));
    });
    board.classList.toggle('is-tracing',on.size>0&&!(visible&&board.classList.contains('fx-filtering')));
    if(visible){
      if(hint)hint.textContent=edge!==undefined?graphLabel(view.edges[edge],familyName):node?familyName(node):'';
      return;
    }
    if(edge!==undefined){
      const e=view.edges[edge];
      hint.innerHTML='<strong>'+esc(graphLabel(e,view.labels))+'</strong> '+esc(e.why);
    }else if(node){

      const n=on.size-1,card=graphCard(node);
      hint.innerHTML='<strong>'+esc(familyName(node))+'</strong> '+esc(card.gates+' · '+card.status)+' · '+n+(n===1?' direct connection':' direct connections')+' · View family →';
    }else hint.innerHTML=hint.dataset.instruction||normal;
  }
  function inspect(e){
    const anchor=e.target.closest('[data-key]'),line=e.target.closest('[data-edge]');
    if(visible&&locked&&anchor&&e.type==='pointermove')paint(locked);
    else if(anchor)paint(anchor.dataset.key);
    else if(line)paint(null,Number(line.dataset.edge));
    else paint(locked);
  }
  board.onfocusin=inspect;
  // Scrolling to a topic can move a different link under a stationary mouse.
  // Wait for pointer movement before overriding a deliberate selection.
  let previousTarget=null;
  board.onpointermove=e=>{
    if(e.pointerType==='touch'||e.target===previousTarget)return;
    previousTarget=e.target;
    inspect(e);
  };
  board.onpointerleave=board.onfocusout=()=>{previousTarget=null;paint(locked)};
  board.onclick=e=>{
    if(e.target.closest('a')){
      if(visible&&e.target.closest('a').hash===location.hash){
        e.preventDefault();
        familyPage('all',focus);
      }
      return;
    }
    if(visible){
      const line=e.target.closest('[data-edge]');
      if(line)familyExplorer.openEdge(view.edges[+line.dataset.edge],focus);
      return;
    }
    if(e.target.closest('[data-edge]')){inspect(e);return}
    locked=null;
    inspect(e);
  };
  if(visible){
    if(board.classList)paint(focus);
    return familyExplorer.bind(port,board,focus,()=>{previousTarget=null;paint(focus)});
  }
  const zoom=$('#fg-zoom');
  if(zoom)zoom.onclick=()=>{
    const large=port.classList.toggle('zoomed');
    zoom.textContent=large?'Reset':'Enlarge';
    zoom.setAttribute('aria-pressed',large);
    if(locked)board.querySelector('[data-key="'+locked+'"]')?.scrollIntoView({block:'nearest',inline:'center'});
  };
  if(focus){
    const target=nodes.find(a=>a.dataset.key===focus);
    if(target){
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'center',inline:'center'});
      paint(focus);
      return true;
    }
  }
  return false;
}
const graphFocusURL=(id,gate=-1)=>'#families/all/'+id+'?view=full'+(gate>=0?'&gate='+gate:'');
function graphHeader(id){
  const tree=typeof familyForest!=='undefined'
    ? '<a href="#families/forest">Family forest</a>'
    : '<a href="#families/tree">Family tree</a>';
  return `<div class="fg-top"><h1>Circuit families</h1>
    <div class="fg-view" role="navigation" aria-label="Family views">${tree}<a href="#families/all" aria-current="true">Family graph</a></div>
    <div class="fg-find"><div class="search">${icon('search')}<input type="search" id="fg-find" placeholder="Find on the graph…" aria-label="Find a family or gate on the graph" aria-controls="fg-results" aria-expanded="false" autocomplete="off"></div><div id="fg-results" hidden></div></div></div>`;
}
function bindGraphHeader(id,mode=''){bindGraphSearch(id,mode)}
function familyPage(topic,focus){
  const dawnHome=typeof layoutChoice!=='undefined'&&layoutChoice==='dawn'&&!topic&&!hashParams().has('view');
  if(topic==='forest'&&typeof familyForest!=='undefined')return familyForest.page(focus);
  if(topic==='tree'||dawnHome)return familyTree(familyKey(focus));
  if(topic==='results'&&familyKey(focus))return familyLanding(familyKey(focus));
  focus=familyKey(focus);
  const fallback=hashParams().get('view')==='groups'?'fragments':'all';
  const id=Object.hasOwn(allFamilyViews,topic)?topic:fallback,view=allFamilyViews[id];
  if(focus&&!Object.hasOwn(view.positions,focus))return familyPage('all',focus);
  if(id==='all')return renderFamilyMap(view,focus);
  const main=id==='fragments',mode=main&&hashParams().get('view')==='groups'?'groups':'';
  const options=main?`<div class="fg-options">
    <a href="${graphLink(id)}"${mode?'':' aria-current="true"'}>Completeness</a>
    <a href="${graphLink(id,'groups')}"${mode?' aria-current="true"':''}>Matrix groups</a>
  </div>`:'';
  const key=familyExplorer.legend(view,false);
  const sources=main?'<span>'+esc(PAPERS.equa.short)+' (2026) '+graphSource()+'</span>':'<span>'+Object.keys(view.positions).length+' nodes · '+view.edges.length+' connections</span>';
  el.innerHTML=`<article class="fg-page">
    ${graphHeader(id)}
    <div class="fg-description"><h2>${esc(view.headline)}</h2><p>${esc(view.intro)}</p></div>
    <div class="fg-frame">
      <div class="fg-toolbar"><div class="fg-legend">${key}${main?'<span>k = phase level</span>':''}</div>
      <div class="fg-tools">${options}<button id="fg-zoom" type="button" aria-pressed="false">Enlarge</button></div></div>
      ${graphDrawing(view,mode)}
      <div class="fg-caption"><div id="fg-hint">Select a family for its definition and references. <span class="fg-mouse-hint">Hover to trace connections.</span></div>${sources}</div>
    </div>
    ${graphConnections(view,id,mode)}
    <p class="fg-note">${esc(view.note)}</p>
    ${graphNotes(view)}
    ${main?graphDefinitions():''}
    <div class="refs"><a href="#map">Completeness by width →</a></div>
    </article>`;
  bindGraphHeader(id);
  return bindDiagram(view,Object.hasOwn(view.positions,focus)?focus:null);
}
// Keep the chapter and the node in the return link, including after following
// an internal link to a result, without changing its canonical URL.
let familyOrigin='';
function familyReturn(previousHash,page){
  if(page==='families'){familyOrigin='';return}
  if(previousHash.startsWith('#families'))familyOrigin=previousHash;
  else if(previousHash.split('?')[0]!==location.hash.split('?')[0])familyOrigin='';
  if(!familyOrigin||!['theory','set','fragment','map','family-completeness','papers','compare','contrast','presentation'].includes(page))return;
  if(familyOrigin.startsWith('#families/results/')){
    const name=familyName(familyOrigin.split('?')[0].split('/')[2]);
    if(!name)return;
    const link=document.createElement('a');
    link.className='fg-return';link.href=familyOrigin;link.textContent='← '+name;
    el.prepend(link);
    if(page==='map'&&matchMedia('(max-width: 880px)').matches){
      $('#mapInfo').scrollIntoView({block:'start'});return true;
    }
    return;
  }
  const from=familyOrigin.split('?')[0].split('/')[1]||(familyOrigin.includes('?view=groups')?'fragments':'all');
  if(!Object.hasOwn(allFamilyViews,from))return;
  const view=allFamilyViews[from],key=Object.keys(view.positions).find(k=>familyNodes.get(k).href===location.hash.split('?')[0]);
  const back=key?'#families/'+from+'/'+key+(familyOrigin.includes('?view=groups')?'?view=groups':''):graphLink(from);
  const a=document.createElement('a');
  a.className='fg-return';
  a.href=from==='all'&&familyOrigin.startsWith('#families/all/')?familyOrigin:back;
  a.textContent='← Circuit families · '+view.title;
  el.prepend(a);
  if(page==='map'&&matchMedia('(max-width: 880px)').matches){
    $('#mapInfo').scrollIntoView({block:'start'});return true;
  }
}
