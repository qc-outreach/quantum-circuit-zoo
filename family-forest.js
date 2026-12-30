'use strict';
// A forest is a collection of views, not a partition of the catalogue.
// A node may specialise an existing family, or share its results with another node.
const familyForest=(()=>{
  const trees={classical:classicalTree, qudits:quditTree, angles:anglesTree, optics:opticsTree};
  const get=id=>Object.hasOwn(trees,id)?trees[id]:null;
  const title=id=>id==='qubits'?'Qubit circuits':get(id)?.title||'Circuit family forest';
  const base='families/forest';
  const types={
    extension:['Extension','An operation is added to the language. Existing circuits still have an interpretation in the larger language.'],
    encoding:['Translation','The arrow specifies how to represent a circuit in a different language or model. Check which distinctions survive.'],
    quotient:['Quotient','The equality relation changes. Here a global scalar phase is forgotten.']
  };

  const edgeID=e=>e.from+'-'+e.to;
  const roots={classical:'rev',qubits:'qubit',qudits:'affine',optics:'cvpassiveminimal',angles:'exactqc'};
  const tabs={classical:'Classical',qubits:'Qubits',qudits:'Qudits',optics:'Optics & CV'};
  const route=(k,id)=>'#families/'+(k==='qubits'?'tree':'forest/'+k)+(id?'?family='+id:'');
  const shortLabels={
    "iwama-cnotcat": "Linear maps",
    "iwama-rev": "Linear maps",
    "aqcclean-isometries": "Fresh inputs",
    "cqc-rigcontrol": "Control on 1",
    "rigcontrol-mixedtoffoli": "Bit controls",
    "rigcontrol-rigmodal": "Control laws",
    "rigmodal-rigv": "Permutations",
    "mixedtoffoli-pureqml": "Bit patterns",
    "pureqml-pbscontrol": "Two branches",
    "pbscontrol-colouredpbs": "Path labels",
    "prime-qutrit": "At p = 3",
    "prime-affine": "Linear & quadratic",
    "cvzwlifting-cvfinitephoton": "Finite sums",
    "cnotcat-comfort": "Basis states",
    "real-comfort": "Use CX",
    "rev-tofcat": "Fix controls to 1",
    "ct-allzx": "Draw in ZX",
    "exactqc-projectiveqc": "Ignore global phase",
    "exactqc-cqc": "Control a phase",
    "isometries-channelk": "Trace out",
    "cqc-hqc": "Control product",
    "cqc-polycontrol": "At d = 2",
    "polycontrol-cvpassiveminimal": "One photon",
    "exactqc-cvpassiveminimal": "One photon",
    "cvpassiveminimal-cvfinitephoton": "Fock lift",
    "cvvacuum-cvgaussian": "2 modes per port",
    "cvvacuum-cvqpath": "Use Path",
    "integral-imaginary": "Use F",
    "integral-tofhad": "Allow H",
    "integral-gaussian": "Use ωH",
    "real-qubit": "Add S",
    "tofhad-fullreal": "Add CH",
    "tofhad-superg": "Add S",
    "gaussian-superg": "Allow H",
    "realch-fullreal": "Add CCZ",
    "real-tofhad": "Add CCZ",
    "gaussian-bscs": "Add CS",
    "superg-cs": "Add CS",
    "bscs-cs": "Add ω",
    "cs-ct": "Add T",
    "qubit-superg": "Add CCZ",
    "imaginary-ct": "Build F",
    "fullreal-ct": "Add T",
    "cnot-ct": "Add H · k = 3",
    "cxr-cnot": "Add X · k = 3",
    "rev-integral": "Add K",
    "real-realch": "Add CH",
    "rev-mixedtoffoli": "More controls",
    "cnotcat-tofcat": "Add Toffoli",
    "ct-cyclotomic": "Finer phases",
    "cyclotomic-exactqc": "Any angle",
    "ct-exactqc": "Any angle",
    "exactqc-polycontrol": "At d = 2",
    "exactqc-ancillak": "Clean wires",
    "projectiveqc-channelk": "Allow discard",
    "isometries-ancillak": "Clean release",
    "cqc-aqcclean": "Clean wires",
    "affine0-affine": "Add phases",
    "affine-polycontrol": "At d = p",
    "prime-polycontrol": "Odd prime d = p",
    "cvpassiveminimal-cvvacuum": "Add vacuum & polarisation",
    "cvlagrangian-cvgaussian": "Add vacuum",
    "cvlagrangian-cvdiscard": "Add discard",
    "superg-ct": "Add T",
    "rev-tofhad": "Add H",
    "tofhad-ct": "Build Toffoli",
    "qubit-ct": "Add T",
    "exactqc-isometries": "Prepare zero",
    "realch-mixedtoffoli": "Shared flips"
  };
  // A preferred reading order, independent of how the full map is drawn.
  const preferred={
    qubit:'real-qubit qubit-ct qubit-superg',
    gaussian:'integral-gaussian gaussian-superg gaussian-bscs',
    superg:'gaussian-superg qubit-superg superg-cs superg-ct tofhad-superg',
    ct:'qubit-ct superg-ct ct-cyclotomic ct-exactqc',
    rev:'rev-mixedtoffoli rev-tofhad rev-integral linearBits-rev bitAffine-rev',
    real:'real-qubit real-realch real-tofhad',
    exactqc:'ct-exactqc exactqc-isometries exactqc-ancillak',
    tofhad:'real-tofhad rev-tofhad tofhad-superg tofhad-fullreal',
    integral:'rev-integral integral-gaussian integral-tofhad',
    prime:'prime-qutrit prime-affine prime-polycontrol',
    cvpassiveminimal:'cvpassiveminimal-cvvacuum exactqc-cvpassiveminimal',
    cvvacuum:'cvpassiveminimal-cvvacuum cvvacuum-cvgaussian',
    cqc:'exactqc-cqc cqc-hqc',
    channelk:'isometries-channelk projectiveqc-channelk',
  };
  function sources(refs){
    return '<div class="gt-sources"><h3>References</h3>'+refs.map(id=>{
      const p=PAPERS[id];
      return '<a href="'+esc(articleURL(p))+'" target="_blank" rel="noopener noreferrer">'+esc(p.short+' ('+citationYear(p)+'). '+p.title)+' ↗</a>';
    }).join('')+'</div>';
  }

  // Check the originating node against the family it actually links to.
  function returnLink(family,params){
    if(params.get('from')!=='forest')return;
    if(params.has('explore')){
      const k=params.get('explore'),id=params.get('focus');
      if(!Object.hasOwn(roots,k)||!valid(id)||keyFor(id)!==family)return;
      return {title:title(k),url:route(k,id)};
    }
    if(params.has('index'))return forestMap.indexBack(family,params);
    const k=params.get('tree'), t=get(k), id=params.get('node');
    if(!t||!Object.hasOwn(t.nodes,id)||familyKey(t.nodes[id].family)!==family)return;
    const url='#'+base+'/'+k+'?node='+id+(params.get('mode')==='results'?'&mode=results':'');
    return {title:t.title,url,result:t.nodes[id].family};
  }

  function details(k,kind,id,status){
    const t=get(k), n=t.nodes[id], heading=s=>'<h2 id="gt-dt">'+esc(s)+'</h2>';
    const para=s=>'<p>'+esc(s)+'</p>';
    if(kind==='node'){
      const url=familyResultsURL(n.family,'forest')+'&tree='+k+'&node='+id+(status?'&mode=results':'');
      return [t.title,heading(n.name)+'<p class="eq">'+esc(n.sub)+'</p>'+para(n.info)+
        '<h3>Completeness · '+esc(n.status)+'</h3>'+para(n.result)+
        '<a class="gt-results" href="'+esc(url)+'">View family and references →</a>'+
        sources(n.refs)];
    }
    const e=t.edges.find(e=>edgeID(e)===id);
    const links=[e.from,e.to].map(key=>'<button type="button" class="ce-row" data-family="'+key+'"><span>'+
      esc(t.nodes[key].name)+'</span><span>'+esc(t.nodes[key].status)+' →</span></button>').join('');
    return [types[e.type][0],heading(t.nodes[e.from].name+' → '+t.nodes[e.to].name)+
      '<p class="eq">'+esc(e.label)+'</p>'+para(e.why)+
      (e.correction?sourceDisclosure(edgeID(e),{summary:'Correction notes',entries:[e.correction]}):'')+
      '<h3>Families</h3>'+links+sources(e.refs)];
  }

  // A presentation can be narrower than the corresponding family on the full map.
  // Never show a Boolean oracle on the linear node, or cubic T at lower degrees.
  const special={
    linearBits:['classical','linear',2],phase1:['qudits','linear',3],
    phase2:['qudits','quadratic',4],phase3:['qudits','cubic',5],
    pathModel:['optics','path',3],qpathModel:['optics','qpath',4]
  };
  const brief={
    affine0:'Prime p',affine:'Prime p · S for odd p · T for p ≥ 5',phase1:'Prime p',
    phase2:'Odd prime p',phase3:'Prime p ≥ 5',prime:'Odd prime p',
    polycontrol:'d ≥ 2',bitAffine:'p = 2',cyclotomic:'k ≥ 3',cnot:'k = 3',cxr:'k ≥ 2'
  };
  const scoped=new Map();
  for(const [id,[k,node,count]] of Object.entries(special)){
    const n=trees[k].nodes[node];
    scoped.set(id,{k,node,count,n,key:familyKey(n.family)});
  }
  const valid=id=>circuitFamilies.has(id)||scoped.has(id)||id==='bitAffine';
  const keyFor=id=>id==='bitAffine'?'affine0':scoped.get(id)?.key||id;
  function local(k,node){
    for(const [id,item] of scoped)if(k===item.k&&node===item.node)return id;
    return familyKey(trees[k].nodes[node].family);
  }
  const name=id=>id==='bitAffine'?'Affine bits':scoped.get(id)?.n.name||familyName(id);
  function entry(id){
    const special=scoped.get(id),n=familyGlossary.get(keyFor(id));
    if(special)return {gates:n.gates.slice(0,special.count),intro:esc(special.n.info)+
      (id==='linearBits'?' Three CX gates with alternating control wires implement SWAP.':'')};
    if(id==='bitAffine')return {gates:familyGlossary.get('rev').gates.slice(0,2),
      intro:synthesisGuide.line('The $X$ and $CX$ gates generate the invertible affine maps $x↦Ax⊕b$ on bits.')};
    return n;
  }

  // Keep the original operation numbers for bookmarks and search results.
  // Only the diagram expands shorthand or chooses an equivalent generating set.
  const presentations=new Map();
  function presentation(id){
    if(presentations.has(id))return presentations.get(id);
    const original=entry(id).gates;
    let visible=original;
    if(id==='linearBits')visible=original.filter(g=>g.key!=='SWAP');
    if(id==='tofhad')visible=[...entry('integral').gates.filter(g=>['X','CX','CCX'].includes(g.key)),
      original.find(g=>g.key==='H')];
    if(original[0].key==='Affine')visible=[...entry('affine0').gates,...original.slice(1)];
    if(original[0].key==='U')visible=[...entry('exactqc').gates,...original.slice(1)];
    // Both extensions retain the generators of graphical symplectic algebra.
    if(id==='cvgaussian'||id==='cvdiscard')visible=[...entry('cvlagrangian').gates,
      original.find(g=>g.key===(id==='cvgaussian'?'Vacuum':'Discard'))];
    const operations=[...new Set([...original,...visible])];
    const result={operations,visible};
    presentations.set(id,result);
    return result;
  }

  const typesByName={extension:'inclusion',encoding:'translation',quotient:'quotient'};
  const titles={inclusion:'Inclusion',translation:'Translation',comparison:'Shared structure',quotient:'Quotient'};
  const other=(e,id)=>e.a===id?e.b:e.a;
  const connects=(e,id)=>e.a===id||e.b===id;
  // Highlight the operations illustrated by an inclusion. Differing generator
  // lists alone do not tell us what was added. A pair marks a substitution.
  const gateChanges={
    'ct-cyclotomic':{from:['T'],to:['Rk']},'cyclotomic-exactqc':{from:['Rk'],to:['P(θ)']},
    'real-qubit':{from:['Z'],to:['S']},'tofhad-superg':{to:['S']},
    'gaussian-superg':{from:['ωH'],to:['H']},
    'qubit-ct':{from:['S'],to:['T']},'superg-ct':{from:['S'],to:['T']},
    'integral-tofhad':{from:['K'],to:['H']},'integral-gaussian':{from:['K'],to:['ωH']},
    'integral-imaginary':{to:['F']},'ct-exactqc':{from:['T'],to:['P(θ)']},
    'real-tofhad':{to:['CCX']},'qubit-superg':{to:['CCZ']},'realch-fullreal':{to:['CCZ']},
    'real-realch':{to:['CH']},'tofhad-fullreal':{to:['CH']},'rev-integral':{to:['K']},
    'rev-tofhad':{to:['H']},'rev-mixedtoffoli':{to:['Controls']},
    'linearBits-rev':{to:['X','CCX']},'linearBits-cnotcat':{to:['Prepare','Test']},
    'bitAffine-rev':{to:['CCX']},'bitAffine-real':{to:['H']},'bitAffine-cnot':{to:['T']},
    'cnotcat-tofcat':{to:['CCX']},'cxr-cnot':{to:['X']},'cnot-ct':{to:['H']},
    'gaussian-bscs':{to:['CS']},'qubit-cs':{to:['CS']},'superg-cs':{to:['CS']},
    'tofhad-cs':{to:['S','CS']},'bscs-cs':{to:['ω']},
    'cs-ct':{to:['T']},'realch-ct':{to:['T']},'fullreal-ct':{to:['T']},
    'affine0-affine':{to:['ω','Z','S','T']},'affine0-phase1':{to:['ω','Z']},
    'phase1-phase2':{to:['S']},'phase2-phase3':{to:['T']},
    'exactqc-isometries':{to:['|0⟩']},'isometries-ancillak':{to:['⟨0|']},
    'exactqc-ancillak':{to:['|0⟩','⟨0|']},'cqc-aqcclean':{to:['|0⟩','⟨0|']},
    'projectiveqc-channelk':{to:['|0⟩','Discard']},
    'cvpassiveminimal-cvvacuum':{to:['W','Flip','PBS','Vacuum','Select']},
    'cvlagrangian-cvgaussian':{to:['Vacuum']},'cvlagrangian-cvdiscard':{to:['Discard']}
  };
  function highlightedGates(edge,id){
    if(edge?.type!=='inclusion'||!connects(edge,id))return [];
    return gateChanges[edge.id]?.[edge.a===id?'from':'to']||[];
  }
  let catalogue;
  function connections(){
    if(catalogue)return catalogue;
    const items=new Map();
    for(const e of familyExplorer.catalogue()){
      const id=e.a+'-'+e.b;
      items.set(id,{...e,id,label:shortLabels[id]||e.scope||titles[e.type]});
    }
    // Preserve additional constructions, references and deep links without
    // introducing a second copy of the full graph's definitions.
    for(const [k,t] of Object.entries(trees))for(const spec of t.edges){
      const a=local(k,spec.from),b=local(k,spec.to),id=a+'-'+b;
      const e=items.get(id)||{id,a,b,label:spec.label,why:spec.why,type:typesByName[spec.type],extra:true};
      items.set(id,{...e,k,spec});
    }
    for(const [pair,construction] of Object.entries(gateTree.arrows)){
      const id=pair.replace(/^affine0-/,'bitAffine-'),[a,b]=id.split('-');
      const e=items.get(id)||{id,a,b,label:'Add '+construction[0],type:'inclusion',extra:true};
      items.set(id,{...e,construction});
    }
    return catalogue=[...items.values()];
  }
  // The chosen connection is only a selection. It never changes the layout.
  function neighbourhood(id,edge){
    const order=(preferred[id]||'').split(' ');
    const rank=e=>order.includes(e.id)?order.indexOf(e.id):100;
    const all=connections().filter(e=>connects(e,id)).sort((a,b)=>rank(a)-rank(b));
    return {all,chosen:all.find(e=>e.id===edge)};
  }
  function side(e,id){
    if(e.type==='inclusion')return e.b===id?'left':'right';
    return e.type==='comparison'||e.b===id?'above':'below';
  }
  function model(id){
    const topic=circuitFamilies.get(keyFor(id)).topic;
    if(topic==='bits'||id==='bitAffine')return 'classical';
    if(topic==='qudits')return 'qudits';
    if(topic==='cv'||['pbscontrol','colouredpbs'].includes(id))return 'optics';
    return topic==='angles'||topic==='control'?'angles':'qubits';
  }
  const edgeName=e=>name(e.a)+(e.type==='comparison'?' and ':' → ')+name(e.b);
  function symbol(type){
    const parts={comparison:'',inclusion:'M26 2l8 5-8 5',translation:'M2 1v12 M26 2l8 5-8 5',quotient:'M20 2l8 5-8 5M26 2l8 5-8 5'};
    return `<svg data-relation="${type}" width="37" height="14" viewBox="0 0 37 14" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 7H34" ${dash(type)}/><path d="${parts[type]}"/></svg>`;
  }
  function dash(type){
    const pattern={comparison:'5 5',translation:'9 3',quotient:'2 3'}[type];
    return pattern?'stroke-dasharray="'+pattern+'"':'';
  }
  const caption={
    inclusion:'Every circuit at the tail can be built in the family at the arrowhead.',
    translation:'A circuit is represented in another model.',
    quotient:'Circuits that differ only by a global phase become equal.',
    comparison:'The families share operations or laws. This line makes no inclusion claim.'
  };
  // Label only the relationships that the two gate lists cannot express.
  const labels={
    'ct-cyclotomic':'R₃ = T',
    'rev-tofcat':'Fix controls to 1','cxr-cnot':'k = 3','qubit-ct':'S = T²',
    'affine-polycontrol':'d = p','prime-polycontrol':'d = p','phase3-polycontrol':'d = p',
    'exactqc-polycontrol':'d = 2','pathModel-qpathModel':'Number states',
    'polycontrol-cvpassiveminimal':'One photon · dⁿ modes',
    'exactqc-cvpassiveminimal':'One photon · 2ⁿ modes',
    'cvvacuum-cvgaussian':'2 modes per port','exactqc-projectiveqc':'Global phase'
  };
  function arrowButton(e){
    const label=labels[e.id]??(e.type==='inclusion'?'':e.label);
    const title=titles[e.type]+' · '+edgeName(e)+(label?', '+label:'');
    return '<button type="button" class="ce-edge" data-arrow="'+e.id+'" aria-pressed="false" aria-label="'+esc(title)+'" title="'+esc(title)+'">'+
      (label?'<span>'+esc(label)+'</span>':'')+'</button>';
  }
  const chip=(g,i,id,changed=false)=>`<button type="button" class="ce-chip${changed?' ce-change':''}" data-gate="${i}" data-owner="${id}" aria-pressed="false" aria-label="${esc(g.key+' · '+g.name+' in '+name(id))}">${g.label}</button>`;
  function gates(id,changes=[],only=false){
    const {visible,operations}=presentation(id);
    const items=visible.filter(g=>!only||changes.includes(g.key));
    return '<div class="ce-gates" role="group" aria-label="Operations in '+esc(name(id))+'">'+items.map(g=>chip(g,operations.indexOf(g),id,changes.includes(g.key))).join('')+'</div>';
  }
  function node(id,root,e){
    const current=id===root;
    return `<div class="ce-card" data-node="${id}" data-root="${current}">
      <button type="button" class="ce-name" data-define="${id}" aria-pressed="${current}">${esc(name(id))}</button>
      ${gates(id)}
      ${brief[id]?'<small>'+esc(brief[id])+'</small>':''}
      ${current?'':arrowButton(e)}
    </div>`;
  }
  function legend(all){
    return Object.keys(caption).filter(type=>all.some(e=>e.type===type)).map(type=>
      '<span class="ce-kind" title="'+esc(caption[type])+'">'+symbol(type)+titles[type]+'</span>').join('');
  }
  function state(k,p,focus){
    const node=p.get('node'),t=get(k);
    const legacy=t&&Object.hasOwn(t.nodes,node)?node:null;
    const branch=focus||familyKey(p.get('branch'));
    const id=legacy?local(k,legacy):valid(p.get('family'))?p.get('family'):
      valid(branch)?branch:roots[k];
    const via=valid(p.get('via'))&&id!==p.get('via')?p.get('via'):null;
    const resultMode=['results','widths'].includes(p.get('mode'));
    return {id,legacy,via,resultMode,...neighbourhood(id,p.get('edge'))};
  }
  function markup(k,p=hashParams(),focus){
    const s=state(k,p,focus),{id,all,chosen,via}=s;
    const current=k==='angles'?'qubits':k;
    const nav=Object.entries(tabs).map(([m,label])=>'<a href="'+route(m)+'"'+(current===m?' aria-current="page"':'')+'>'+label+'</a>').join('');
    const back=via?'<a class="ce-back" href="'+route(model(via),via)+'">← '+esc(name(via))+'</a>':'';
    const full='<a href="'+graphFocusURL(keyFor(id))+'" aria-label="Locate '+esc(familyName(keyFor(id)))+' on the full graph">Full graph →</a>';
    const directory=forestMap.navigation(k==='qubits'?'':k);
    const selected=chosen?{edge:chosen}:s.legacy&&s.resultMode?{legacy:s.legacy}:{id};
    return `<circuit-tree data-focus="${id}" data-widths="${s.resultMode}" data-tree="${k}" data-via="${via||''}">
      <div class="ce-wrap">
        <div class="ce-nav"><a href="#families/forest">← Family forest</a>${full}</div>
        <div class="ce-top"><div><div class="ce-title-row"><h1>Circuit families</h1>${back}</div><p>Select a family, a gate or an arrow.</p></div>
          <div class="ce-search search">${icon('search')}<input id="fg-find" type="search" placeholder="Find a family or gate…" aria-label="Find a family or gate" autocomplete="off" aria-controls="ce-results" aria-expanded="false">
          <div id="ce-results" hidden></div></div>
        </div>
        <div class="ce-bar"><nav aria-label="Starting points">${nav}</nav><div class="ce-caption">${legend(all)}</div></div>
        <div class="ce-board" role="group" aria-label="Connections for ${esc(name(id))}">
          <svg class="ce-lines" width="100%" height="100%" aria-hidden="true"></svg>
          ${node(id,id)}
          ${all.map(e=>node(other(e,id),id,e)).join('')}
        </div>
        <section class="ce-reader" aria-live="polite">${read(k,id,selected)}</section>
        <div class="ce-directory">${directory}</div>
      </div>
    </circuit-tree>`;
  }
  function page(k,focus){
    if(!Object.hasOwn(roots,k)){el.innerHTML=forestMap.landing();return false}
    el.innerHTML=markup(k,hashParams(),focus);
    return false;
  }
  const glyph={CX:'⊕',CCX:'⊕',CZ:'Z',CCZ:'Z',CS:'S',CH:'H'};
  function gateDrawing(key){
   const target=glyph[key],controls=key.startsWith('CC')?2:1,ty=20+38*controls;
   let out=`<path d="M65 20V${ty}" stroke="currentColor" stroke-width="1.7"/>`;
   for(let j=0;j<=controls;j++){
    const y=20+38*j;
    out+=`<path d="M6 ${y}H124" stroke="currentColor" stroke-width="1.7"/>`;
    if(j<controls)out+=`<circle cx="65" cy="${y}" r="5.2" fill="currentColor"/>`;
   }
   out+=target==='⊕'?`<circle cx="65" cy="${ty}" r="13" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M65 ${ty}v13" stroke="currentColor" stroke-width="1.7"/>`:`<rect x="50" width="30" height="30" y="${ty-15}" rx="3" stroke="currentColor" stroke-width="1.6" fill="white"/><text x="65" y="${ty+6}" fill="currentColor" font-family="Libertinus Math,serif" font-size="19" text-anchor="middle">${target}</text>`;
   return `<svg viewBox="0 0 130 ${ty+22}" role="img" aria-label="${key} circuit, ${controls} control wires above a target">${out}</svg>`;
  }
  function equation(symbol,gates){
   const size=54, end=193+size*gates.length;
   function box(x,gate){
    const tone='currentColor';
    return `<rect x="${x-20}" y="14" width="40" height="40" rx="4" fill="white" stroke="${tone}" stroke-width="1.7"/><text x="${x}" y="40" text-anchor="middle" fill="${tone}" font-family="Libertinus Math,serif" font-size="21">${gate}</text>`;
   }
   return `<svg viewBox="0 0 ${end} 68" role="img" aria-label="One ${symbol} gate equals ${gates.join(' followed by ')}"><path d="M5 34H100M162 34H${end-5}" fill="none" stroke="currentColor" stroke-width="1.7"/>${box(52,symbol)}<path d="M120 30H142M120 38H142" fill="none" stroke="currentColor" stroke-width="2.1"/>${gates.map((g,i)=>box(205+i*size,g)).join('')}</svg>`;
  }
  // Small circuit examples in the reader, independent of graph positioning.
  function classicalSample(id){
    const sample={
      linearBits:[2,'Controlled NOT and SWAP','swap'],
      bitAffine:[2,'Bit flip and controlled NOT','affine'],
      iwama:[2,'A shared linear operation, controlled NOT'],
      mixedtoffoli:[4,'A bit flip with three controls'],
      tofhad:[1,'One Hadamard gate','hadamard'],
      integral:[2,'K applies a Hadamard on each of two wires','hadamard'],
      tofcat:[3,'With its first control fixed at one, CCX implements CX','fixed']
    }[id];
    if(!sample)return '';
    const [count,description,kind]=sample;
    const bottom=20+30*(count-1);
    let drawing='';
    for(let i=0;i<count;i++){
      const y=20+30*i;
      drawing+='<path d="M17 '+y+'H121"/>';
      if(kind==='hadamard')drawing+='<rect x="57" y="'+(y-12)+'" width="24" height="24" rx="3" fill="white"/><text x="69" y="'+(y+6)+'">H</text>';
    }
    if(kind!=='hadamard'){
      const x=kind==='swap'?44:kind==='affine'?91:69;
      const flip=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="9" fill="white"/><path d="M'+(x-9)+' '+y+'h18M'+x+' '+(y-9)+'v18"/>';
      drawing+='<path d="M'+x+' 20V'+bottom+'"/>'+flip(x,bottom);
      for(let y=20;y<bottom;y+=30)drawing+='<circle cx="'+x+'" cy="'+y+'" r="3.3" fill="currentColor"/>';
      if(kind==='swap')drawing+='<path d="M94 20V50M89 15l10 10M89 25l10 -10M89 45l10 10M89 55l10 -10"/>';
      if(kind==='affine')drawing+=flip(44,20);
      if(kind==='fixed')drawing+='<text x="8" y="25">1</text><text x="130" y="25">1</text>';
    }
    return '<div class="ce-glyph"><svg viewBox="0 0 138 '+(bottom+20)+'" role="img" aria-label="'+description+'" stroke="currentColor" stroke-width="1.6" fill="none">'+drawing+'</svg></div>';
  }
  function example(e){
    if(['real-qubit','tofhad-superg'].includes(e.id))return equation('Z',['S','S']);
    if(['qubit-ct','superg-ct'].includes(e.id))return equation('S',['T','T']);
    if(e.id==='ct-cyclotomic')return equation('T',['√T','√T']);
    if(e.id==='rev-tofhad')return equation('X',['H','Z','H']);
    return '';
  }
  function jump(id,root){
    if(id===root)return '';
    const query='&via='+root;
    return '<a class="ce-go" href="'+esc(route(model(id),id)+query)+'">Explore '+esc(name(id))+' →</a>';
  }
  function evidence(e){
    const c=e.construction;
    let more='';
    if(e.spec?.correction)more+=sourceDisclosure(edgeID(e.spec),{summary:'Correction notes',entries:[e.spec.correction]});
    if(e.spec){
      const repeat=e.why===e.spec.why;
      more+='<details><summary>'+(repeat?'References':'Derivation and references')+'</summary>'+
        (repeat?'':'<p>'+esc(e.spec.why)+'</p>')+sources(e.spec.refs)+'</details>';
    }
    if(c){
      const proof=c[2]?'<p>'+c[2]+'</p>'+c.slice(3).map(([label,paper,page])=>
        '<a href="https://arxiv.org/pdf/'+paper+'#page='+page+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>').join(' '):'';
      if(e.why||proof)more+='<details><summary>Construction'+(proof?' and proof notes':'')+'</summary>'+(e.why?'<p>'+c[1]+'</p>':'')+proof+'</details>';
    }
    return more;
  }
  function read(k,root,selection){
    if(selection.legacy)return '<div>'+details(k,'node',selection.legacy,true)[1]+'</div>';
    if(selection.edge){
      const e=selection.edge;
      const why=e.why?esc(e.why):e.construction[1];
      const neighbour=other(e,root),changes=highlightedGates(e,neighbour);
      const chips=changes.length?gates(neighbour,changes,true):'';
      const circuit=example(e);
      const picture=circuit?'<div class="ce-example">'+circuit+'</div>':connects(e,'rev')?classicalSample(other(e,'rev')):'';
      return `<div><h2>${esc(edgeName(e))}</h2><p>${why}</p>${chips}${evidence(e)}</div>
        <div class="ce-links">${picture}${jump(neighbour,root)}</div>`;
    }
    const {id,gate}=selection,n=entry(id),key=keyFor(id),scope=scoped.get(id);
    const target=gate==='group'?n.group:presentation(id).operations[gate];
    if(target){
      const source=target.source?familySources.external(target.source):'';
      const glyphOK=Object.hasOwn(glyph,target.key)&&model(id)!=='qudits'&&id!=='rigmodal';
      const picture=glyphOK?'<div class="ce-glyph">'+gateDrawing(target.key)+'</div>':
        target.key==='K'&&id==='integral'?classicalSample('integral'):'';
      return `<div><h2>${target.label} · ${esc(target.name)}</h2><div class="ce-definition">${target.detail} ${source}</div>
        <button type="button" class="ce-about" data-define="${id}">← ${esc(name(id))}</button></div>
        ${picture}`;
    }
    const url=scope?familyResultsURL(scope.n.family,'forest')+'&tree='+scope.k+'&node='+scope.node:
      familyResultsURL(key,'forest')+'&explore='+(id===root?k:model(id))+'&focus='+id;
    const complete=familyCompletenessURL(circuitFamilies.get(key),scope?.n.family);
    const group=n.group?'<button type="button" class="ce-group" data-group-for="'+id+'">'+esc(n.group.name)+' '+n.group.label+'</button>':'';
    const more=id==='affine'?'<details><summary>Phase degrees</summary>'+['phase1','phase2','phase3'].map(key=>'<a href="'+esc(route('qudits',key)+'&via='+id)+'">'+name(key)+' · '+brief[key]+'</a>').join('')+'</details>':'';
    const relation=id!==root&&connections().find(e=>connects(e,id)&&connects(e,root));
    const operations=relation?gates(id,highlightedGates(relation,id)):'';
    const sample=root==='rev'&&relation?classicalSample(id):'';
    const intro=id==='tofhad'?synthesisGuide.line('Conjugating the target of $X,$ $CX$ or $CCX$ by $H$ gives $Z,$ $CZ$ or $CCZ,$ respectively. Both generating sets include $H.$'):
      id==='cvgaussian'?esc(opticsTree.nodes.gaussian.info):n.intro;
    return `<div><h2>${esc(name(id))}</h2>${operations}<p>${intro}</p>${group}</div>${sample}
      <div class="ce-links">${jump(id,root)}${more}
        <a href="${esc(url)}&amp;show=references">${familySources.referenceLabel(key)} →</a><a href="${esc(complete)}">Completeness →</a>
      </div>`;
  }

  // Inclusion runs left to right. Comparisons sit above, and translations
  // and quotients run down. Each spoke keeps its place across selections.
  function connect(board,id,all,active,previous){
    const w=board.clientWidth;
    if(!w)return;
    const compact=w<685;
    const banks={left:[],right:[],above:[],below:[]};
    const cards=new Map([...board.querySelectorAll('.ce-card')].map(n=>[n.dataset.node,n]));
    const root=cards.get(id);
    for(const e of all){
      const el=cards.get(other(e,id));
      banks[side(e,id)].push({e,el,btn:el.querySelector('.ce-edge')});
    }
    const {left,right,above,below}=banks;
    const alone=(!left.length||!right.length)&&!above.length&&!below.length;
    const most=Math.max(left.length,right.length);
    // Distribute room between the gate lists. A one-sided diagram can
    // use two wider columns, including on a phone.
    const core=compact?Math.min(235,w*(alone||!most ? .49 : .29)):Math.min(310,w*.30);
    const flap=compact?Math.min(165,w*(alone ? .36 : .277)):Math.min(260,w*.26);
    const room=(w-core)/2-flap-3;
    const gap=alone?Math.min(w-core-flap-12,compact?w*.16:208):room;
    const cx=w/2+(alone?(left.length?1:-1)*(flap+gap)/2:0);
    const horizontal=[...left,...right],outer=[...above,...below];
    board.dataset.compact=String(compact);
    root.style.width=core+'px';
    for(const bank of [left,right])for(const item of bank){
      item.el.style.width=flap+'px';
      item.btn.classList.toggle('ce-hit',!item.btn.firstElementChild||gap<74);
      item.btn.style.maxWidth=Math.floor(gap-2)+'px';
    }
    for(const bank of [above,below]){
      if(!bank.length)continue;
      const cell=Math.min(w/bank.length,compact?202:290);
      // Single neighbours share their row with the outer inclusion branches.
      const limit=bank.length===1&&(left.length||right.length)?core:(compact?200:250);
      for(const item of bank){
        item.el.style.width=Math.min(limit,cell-(compact?7:14))+'px';
        item.btn.style.maxWidth=Math.floor(bank.length===1?Math.max(core-10,80):cell-12)+'px';
      }
    }
    // Batch measurements before writing coordinates. Math fonts and wrapped
    // names can resize the root and individual neighbours independently.
    const ch=root.offsetHeight,dimensions=[w,ch];
    for(const n of [...horizontal,...outer]){
      n.h=n.el.offsetHeight;n.w=n.el.offsetWidth;
      n.bw=n.btn.offsetWidth;n.bh=n.btn.offsetHeight;
      dimensions.push(n.h,n.w,n.bw,n.bh);
    }
    // The initial ResizeObserver delivery and our own board height change
    // can report the same layout. Selection updates the SVG independently.
    const geometry=dimensions.join(',');
    if(geometry===previous)return geometry;
    const maxHeight=bank=>Math.max(0,...bank.map(n=>n.h));
    const space=bank=>compact?10:bank.length>5?9:bank.length>3?22:34;
    const total=bank=>bank.reduce((v,n)=>v+n.h,0)+Math.max(0,bank.length-1)*space(bank);
    const middle=Math.max(ch,total(left),total(right));
    const air=bank=>Math.max(...bank.map(n=>n.bh+(compact?28:40)));
    // A single axial neighbour fits between the two side columns.
    const rise=bank=>bank.length?(bank.length>1?middle:ch)/2+air(bank)+maxHeight(bank):0;
    const pad=compact?13:18;
    const cy=pad+Math.max(middle/2,rise(above));
    board.style.height=Math.ceil(cy+Math.max(middle/2,rise(below))+pad)+'px';
    function place(el,x,y){
      el.style.left=x+'px';el.style.top=y+'px';
    }
    place(root,cx,cy);
    let ink='';
    function wire(e,path,sx,sy,ex,ey,vertical){
      const head=vertical?'l-4 -7m4 7l4 -7':'l-7 -4m7 4l-7 4';
      const tail=e.type==='translation'?'M'+sx+' '+sy+(vertical?'m-5 0h10':'m0 -5v10'):'';
      const tip=e.type==='comparison'?'':'M'+ex+' '+ey+head;
      ink+='<g data-relation="'+e.type+'" data-connection="'+e.id+'" data-active="'+(e===active)+'" stroke="currentColor">'+
        '<path d="'+path+'" '+dash(e.type)+'/>'+
        (tip?'<path d="'+tip+tail+(e.type==='quotient'?'M'+ex+' '+(ey-6)+head:'')+'"/>':'')+
        '<path d="'+path+'" stroke="transparent" stroke-width="20" data-line="'+e.id+'"/></g>';
    }
    function label(n,x,y){
      n.btn.style.left=(x-n.x+n.w/2-1)+'px';
      n.btn.style.top=(y-n.y+n.h/2-1)+'px';
    }
    // Spread the ports on the centre card so even eight incoming inclusions
    // have distinct endpoints. Keep text on the outer side of each curve.
    for(const bank of [left,right]){
      const sign=bank===left?-1:1;
      let top=cy-total(bank)/2;
      bank.forEach((n,i)=>{
        const index=i-(bank.length-1)/2;
        n.x=cx+sign*(core/2+gap+flap/2);
        n.y=top+n.h/2;
        top+=n.h+space(bank);
        place(n.el,n.x,n.y);
        const port=cy+index*Math.min(22,(ch-24)/Math.max(1,bank.length-1));
        const start=left===bank;
        const sx=start?n.x+flap/2+2:cx+core/2+2,ex=start?cx-core/2-3:n.x-flap/2-3;
        const sy=start?n.y:port,ey=start?port:n.y,dx=ex-sx;
        // Keep a clickable straight segment next to the outer card.
        const hit=n.btn.classList.contains('ce-hit');
        const bend=hit ? .24 : .54;
        const x1=sx+dx*(start?bend:0),x2=ex-dx*(start?0:bend);
        const path='M'+sx+' '+sy+'H'+x1+'C'+(x1+(x2-x1)*.52)+' '+sy+' '+(x2-(x2-x1)*.52)+' '+ey+' '+x2+' '+ey+'H'+ex;
        wire(n.e,path,sx,sy,ex,ey,false);
        const offset=hit?Math.min(gap/2,n.bw/2+2):gap/2;
        const tx=n.x-sign*(flap/2+offset);
        label(n,tx,n.y+(hit?0:(index>0?1:-1)*n.bh/2));
      });
    }
    for(const bank of [above,below]){
      if(!bank.length)continue;
      const start=bank===above,sign=start?-1:1;
      const span=Math.min(w/bank.length,compact?202:290);
      bank.forEach((n,i)=>{
        const index=i-(bank.length-1)/2;
        n.x=cx+index*span;
        n.y=cy+sign*((bank.length===1?ch:middle)/2+air(bank)+n.h/2);
        place(n.el,n.x,n.y);
        const port=cx+index*Math.min(core*.34,70);
        const sx=start?n.x:port,ex=start?port:n.x;
        const sy=start?n.y+n.h/2+2:cy+ch/2+2,ey=start?cy-ch/2-3:n.y-n.h/2-3;
        // Keep the bend outside the taller of the two side columns.
        const clearance=bank.length>1?(middle-ch)/2:0;
        const labelRoom=bank.length>1?n.bh+6:0;
        const y1=sy+(start?labelRoom:clearance),y2=ey-(start?clearance:labelRoom);
        const path='M'+sx+' '+sy+'V'+y1+'C'+sx+' '+(y1+(y2-y1)*.56)+' '+ex+' '+(y2-(y2-y1)*.56)+' '+ex+' '+y2+'V'+ey;
        wire(n.e,path,sx,sy,ex,ey,true);
        if(bank.length===1)label(n,cx,(sy+ey)/2);
        else label(n,n.x,n.y-sign*(n.h/2+n.bh/2+8));
      });
    }
    board.querySelector('.ce-lines').innerHTML=ink;
    return geometry;
  }
  function search(text){
    const query=text.replace(/controlled-not/ig,'controlled NOT'),q=norm(query.trim());
    const rows=familySearchMatches(query,'all').map(({key,rank,gate})=>({key,rank,gate}));
    for(const key of [...scoped.keys(),'bitAffine']){
      const label=norm(name(key));
      if(label.includes(q))rows.push({key,rank:label===q?0:2,gate:-1});
    }
    // Include explicit generators of scoped and expanded presentations.
    for(const key of [...circuitFamilies.keys(),...scoped.keys(),'bitAffine']){
      const {visible,operations}=presentation(key);
      const match=visible.find(g=>[g.key,g.name,...g.aliases].some(s=>norm(s)===q));
      if(!match)continue;
      const prior=rows.find(row=>row.key===key);
      const hit={key,rank:1,gate:operations.indexOf(match)};
      if(!prior)rows.push(hit);
      else if(prior.rank>1)Object.assign(prior,hit);
    }
    return rows.sort((a,b)=>a.rank-b.rank).map(({key,gate})=>{
      const g=gate<0?null:presentation(key).operations[gate];
      return '<button type="button" class="ce-row" data-pick="'+key+'" data-index="'+gate+'"><span>'+esc(name(key))+'</span>'+
        (g?'<span>'+g.label+' · '+esc(g.name)+'</span>':'<span>Explore →</span>')+'</button>';
    }).join('')||'<p>No matching family or gate.</p>';
  }
  function bind(host){
    const k=host.dataset.tree,id=host.dataset.focus;
    const {all,chosen}=state(k,hashParams(),id);
    const $=q=>host.querySelector(q),board=$('.ce-board'),reader=$('.ce-reader');
    const query=$('#fg-find'),menu=$('#ce-results');
    let active=chosen,geometry;
    const redraw=()=>{geometry=connect(board,id,all,active,geometry)};
    function select(selection){
      const selected=selection.id;
      active=selection.edge||all.find(e=>other(e,id)===selected);
      const restoreFocus=reader.contains(document.activeElement);
      reader.innerHTML=read(k,id,selection);
      if(restoreFocus){
        const next=reader.querySelector('.ce-about')||board.querySelector('[data-define="'+selected+'"]');
        next?.focus({preventScroll:true});
      }
      for(const card of board.querySelectorAll('[data-node]')){
        const key=card.dataset.node,on=selected===key;
        card.classList.toggle('ce-selected',on||!!active&&key===other(active,id));
        card.querySelector('.ce-name').setAttribute('aria-pressed',String(on&&selection.gate==null));
        const changes=highlightedGates(active,key);
        const {operations}=presentation(key);
        for(const b of card.querySelectorAll('[data-gate]')){
          b.classList.toggle('ce-change',selection.gate==null&&changes.includes(operations[b.dataset.gate].key));
          b.setAttribute('aria-pressed',String(on&&Number(b.dataset.gate)===selection.gate));
        }
      }
      for(const btn of board.querySelectorAll('[data-arrow]'))btn.setAttribute('aria-pressed',String(selection.edge?.id===btn.dataset.arrow));
      for(const g of board.querySelectorAll('g[data-connection]'))g.dataset.active=String(active?.id===g.dataset.connection);
    }
    const hide=()=>{menu.hidden=true;query.setAttribute('aria-expanded','false')};
    const suggest=()=>{
      if(!query.value.trim())return hide();
      menu.innerHTML=search(query.value);
      menu.hidden=false;
      query.setAttribute('aria-expanded','true');
    };
    query.oninput=query.onfocus=suggest;
    menu.onmousedown=e=>{if(e.button===0)e.preventDefault()};
    $('.ce-search').onfocusout=e=>{if(!e.currentTarget.contains(e.relatedTarget))hide()};
    $('.ce-search').onkeydown=e=>{
      if(e.isComposing)return;
      if(e.key==='Escape'){query.value='';hide();query.focus();return}
      if(menu.hidden)return;
      const buttons=[...menu.querySelectorAll('button')];
      if(e.key==='Enter'&&e.target===query){e.preventDefault();buttons[0]?.click();return}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();
        const i=buttons.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
        (i<0?query:buttons[Math.min(i,buttons.length-1)])?.focus();
      }
    };
    function navigate(hash){
      if(location.hash===hash)page(k);
      else location.hash=hash;
    }
    host.onclick=e=>{
      const target=e.target.closest('button,[data-line]');
      if(e.target.closest('.ce-bar [aria-current]')&&location.hash===e.target.closest('a').hash)select({id});
      if(!target)return;
      const d=target.dataset;
      if(d.pick){
        hide();
        const key=d.pick;
        navigate(route(model(key),key)+(key!==id?'&via='+id:'')+(Number(d.index)>=0?'&gate='+d.index:''));
      }else if(d.arrow||d.line){
        select({edge:all.find(e=>e.id===(d.arrow||d.line))});
      }else if(d.define)select({id:d.define});
      else if(d.groupFor)select({id:d.groupFor,gate:'group'});
      else if('gate' in d)select({id:d.owner,gate:Number(d.gate)});
      else if(d.family)navigate('#'+base+'/'+k+'?node='+d.family);
    };
    const observer=new ResizeObserver(redraw);
    observer.observe(board);
    for(const card of board.querySelectorAll('.ce-card'))observer.observe(card);
    const p=hashParams();
    const gate=p.has('gate')?Number(p.get('gate')):-1;
    requestAnimationFrame(()=>{
      if(!host.isConnected)return;
      if(presentation(id).operations[gate])select({id,gate});
      else if(chosen)select({edge:chosen});
      redraw();
      const current=$('.ff-index [aria-current]');
      if(current){current.focus({preventScroll:true});current.scrollIntoView({block:'center'})}
    });
    return ()=>observer.disconnect();
  }
  return {page,title,bind,markup,details,returnLink};
})();

if(typeof customElements!=='undefined'){
  customElements.define('circuit-tree',class extends HTMLElement{
    connectedCallback(){this.release=familyForest.bind(this)}
    disconnectedCallback(){this.release?.()}
  });
}
