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
    ct:'qubit-ct superg-ct ct-exactqc',
    rev:'rev-mixedtoffoli rev-tofhad rev-integral',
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
      const routes=t.edges.filter(e=>e.from===id||e.to===id).map(e=>
        '<button type="button" class="ce-row" data-legacy-edge="'+edgeID(e)+'"><span>'+esc(t.nodes[e.from].name+' → '+t.nodes[e.to].name)+'</span><span>'+esc(e.label)+'</span></button>').join('');
      return [t.title,heading(n.name)+'<p class="eq">'+esc(n.sub)+'</p>'+para(n.info)+
        '<h3>Completeness · '+esc(n.status)+'</h3>'+para(n.result)+
        '<a class="gt-results" href="'+esc(url)+'">View family and references →</a>'+
        '<h3>Connections</h3>'+routes+sources(n.refs)];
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
    affine0:'Prime p',affine:'S for odd p · T for p ≥ 5',phase1:'Prime p',
    phase2:'Odd prime p',phase3:'Prime p ≥ 5',prime:'Odd prime p',
    polycontrol:'d ≥ 2',bitAffine:'p = 2',cnot:'k = 3',cxr:'k ≥ 2'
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
    if(special)return {gates:n.gates.slice(0,special.count),intro:esc(special.n.info)};
    if(id==='bitAffine')return {gates:familyGlossary.get('rev').gates.slice(0,2),
      intro:synthesisGuide.line('The $X$ and $CX$ gates generate the invertible affine maps $x↦Ax⊕b$ on bits.')};
    return n;
  }

  const typesByName={extension:'inclusion',encoding:'translation',quotient:'quotient'};
  const titles={inclusion:'Inclusion',translation:'Translation',comparison:'Shared structure',quotient:'Quotient'};
  const other=(e,id)=>e.a===id?e.b:e.a;
  const connects=(e,id)=>e.a===id||e.b===id;
  // Highlight the operations illustrated by an inclusion. Differing generator
  // lists alone do not tell us what was added. A pair marks a substitution.
  const gateChanges={
    'real-qubit':{from:['Z'],to:['S']},'tofhad-superg':{from:['Z'],to:['S']},
    'gaussian-superg':{from:['ωH'],to:['H']},
    'qubit-ct':{from:['S'],to:['T']},'superg-ct':{from:['S'],to:['T']},
    'integral-tofhad':{from:['K'],to:['H']},'integral-gaussian':{from:['K'],to:['ωH']},
    'integral-imaginary':{to:['F']},'ct-exactqc':{from:['T'],to:['P(θ)']},
    'real-tofhad':{to:['CCZ']},'qubit-superg':{to:['CCZ']},'realch-fullreal':{to:['CCZ']},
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
  function neighbourhood(id,edge){
    const order=(preferred[id]||'').split(' ');
    const rank=e=>order.includes(e.id)?order.indexOf(e.id):100;
    const all=connections().filter(e=>connects(e,id)).sort((a,b)=>rank(a)-rank(b));
    const chosen=all.find(e=>e.id===edge);
    const usual=all.filter(e=>!e.extra);
    const pool=chosen||!usual.length?all:usual;
    const main=chosen||pool.find(e=>e.type==='inclusion')||pool[0];
    const same=[main,...pool.filter(e=>e!==main&&e.type===main.type)];
    const left=same.filter(e=>e.b===id).slice(0,2),right=same.filter(e=>e.a===id).slice(0,2);
    const columns=[left.map(e=>e.a),[id],right.map(e=>e.b)].filter(c=>c.length);
    return {all,chosen,type:main.type,columns,visible:[...left,...right]};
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
    inclusion:'Every circuit on the left can be built on the right.',
    translation:'The arrow shows how to represent a circuit in another model.',
    quotient:'Circuits that differ only by a global phase become equal.',
    comparison:'The families share operations or laws. The line makes no inclusion claim.'
  };
  const chip=(g,i,id)=>`<button type="button" class="ce-chip" data-gate="${i}" aria-pressed="false" aria-label="${esc(g.key+' · '+g.name+' in '+name(id))}">${g.label}</button>`;
  function node(id,root){
    const n=entry(id);
    return `<div class="ce-card" data-node="${id}" data-root="${id===root}">
      <button type="button" class="ce-name" data-define="${id}" aria-pressed="${id===root}">${esc(name(id))}</button>
      <div class="ce-gates" role="group" aria-label="Operations in ${esc(name(id))}">${n.gates.map((g,i)=>chip(g,i,id)).join('')}</div>
      ${brief[id]?'<small>'+esc(brief[id])+'</small>':''}
    </div>`;
  }
  function edgeButton(e){
    return `<button type="button" class="ce-edge" data-arrow="${e.id}" aria-pressed="false" aria-label="${esc(edgeName(e)+', '+e.label)}"><span>${esc(e.label)}</span></button>`;
  }
  const arrowLabel=e=>'<span class="ce-kind">'+symbol(e.type)+titles[e.type]+'</span>';
  function connectionList(all){
    return all.map(e=>`<button type="button" class="ce-row" data-choose="${e.id}"><span>${arrowLabel(e)}${esc(edgeName(e))}</span><span>${esc(e.label)}</span></button>`).join('');
  }
  function state(k,p,focus){
    const node=p.get('node'),t=get(k);
    const legacy=t&&Object.hasOwn(t.nodes,node)?node:null;
    const branch=focus||familyKey(p.get('branch'));
    const id=legacy?local(k,legacy):valid(p.get('family'))?p.get('family'):
      valid(branch)?branch:roots[k];
    const via=valid(p.get('via'))&&id!==p.get('via')?p.get('via'):null;
    const resultMode=['results','widths'].includes(p.get('mode'));
    const incoming=via&&connections().find(e=>connects(e,id)&&connects(e,via));
    const graph=neighbourhood(id,p.get('edge')||incoming?.id);
    if(!p.has('edge'))graph.chosen=null;
    return {id,legacy,via,resultMode,...graph};
  }
  function markup(k,p=hashParams(),focus){
    const s=state(k,p,focus),{id,columns,visible,all,type,chosen,via}=s;
    const current=k==='angles'?'qubits':k;
    const nav=Object.entries(tabs).map(([m,label])=>'<a href="'+route(m)+'"'+(current===m?' aria-current="page"':'')+'>'+label+'</a>').join('');
    const back=via?'<a class="ce-back" href="'+route(model(via),via)+'">← Back</a>':'';
    const more=all.length>visible.length?`<button type="button" class="ce-more" data-more aria-haspopup="dialog">See all ${all.length} connections for ${esc(name(id))} →</button>`:'';
    const hint=type==='inclusion'?'<span class="ce-across">'+caption[type]+'</span><span class="ce-down">Each arrow points to a family that can build the circuits above it.</span>':caption[type];
    const directory=forestMap.navigation(k==='qubits'?'':k);
    const selected=chosen?{edge:chosen}:s.legacy&&s.resultMode?{legacy:s.legacy}:{id};
    return `<circuit-tree data-focus="${id}" data-widths="${s.resultMode}" data-tree="${k}" data-via="${via||''}">
      <div class="ce-wrap">
        <div class="ce-nav"><a href="#families/forest">← Family forest</a><a href="#families/all">Full graph →</a></div>
        <div class="ce-top"><div><div class="ce-title-row"><h1>Circuit families</h1>${back}</div><p>Select a family, a gate or an arrow.</p></div>
          <div class="ce-search search">${icon('search')}<input id="fg-find" type="search" placeholder="Find a family or gate…" aria-label="Find a family or gate" autocomplete="off" aria-controls="ce-results" aria-expanded="false">
          <div id="ce-results" hidden></div></div>
        </div>
        <div class="ce-bar"><nav aria-label="Starting points">${nav}</nav></div>
        <div class="ce-caption">${symbol(type)}<span><strong>${titles[type]}</strong> ${hint}</span></div>
        <div class="ce-board" data-cols="${columns.length}" role="group" aria-label="Connections for ${esc(name(id))}">
          <svg class="ce-lines" width="100%" height="100%" aria-hidden="true"></svg>
          ${columns.map(c=>'<div class="ce-stack">'+c.map(v=>node(v,id)).join('')+'</div>').join('')}
          ${visible.map(edgeButton).join('')}
        </div>
        ${more}
        <section class="ce-reader" aria-live="polite">${read(k,id,selected)}</section>
        <div class="ce-directory">${directory}</div>
        <dialog aria-labelledby="ce-title"><div class="ce-modal-head"><h2 id="ce-title"></h2><button type="button" data-close aria-label="Close">×</button></div><div class="ce-body"></div></dialog>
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
  function example(e){
    if(['real-qubit','tofhad-superg'].includes(e.id))return equation('Z',['S','S']);
    if(['qubit-ct','superg-ct'].includes(e.id))return equation('S',['T','T']);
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
      const why=e.id==='rev-tofhad'?'Conjugate the target by a Hadamard. This turns Z, CZ and CCZ into X, CX and CCX, respectively.':e.why?esc(e.why):e.construction[1];
      const circuit=example(e);
      return `<div><h2>${esc(edgeName(e))}</h2><p>${why}</p>${evidence(e)}</div>
        <div class="ce-links">${circuit?'<div class="ce-example">'+circuit+'</div>':''}${jump(other(e,root),root)}</div>`;
    }
    const {id,gate}=selection,n=entry(id),key=keyFor(id),scope=scoped.get(id);
    const target=gate==='group'?n.group:n.gates[gate];
    if(target){
      const source=target.source?familySources.external(target.source):'';
      const glyphOK=Object.hasOwn(glyph,target.key)&&model(id)!=='qudits'&&id!=='rigmodal';
      return `<div><h2>${target.label} · ${esc(target.name)}</h2><div class="ce-definition">${target.detail} ${source}</div>
        <button type="button" class="ce-about" data-define="${id}">← ${esc(name(id))}</button></div>
        ${glyphOK?'<div class="ce-glyph">'+gateDrawing(target.key)+'</div>':''}`;
    }
    const url=scope?familyResultsURL(scope.n.family,'forest')+'&tree='+scope.k+'&node='+scope.node:
      familyResultsURL(key,'forest')+'&explore='+(id===root?k:model(id))+'&focus='+id;
    const complete=familyCompletenessURL(circuitFamilies.get(key),scope?.n.family);
    const group=n.group?'<button type="button" class="ce-group" data-group-for="'+id+'">'+esc(n.group.name)+' '+n.group.label+'</button>':'';
    const more=id==='affine'?'<button type="button" data-phases>Phase degrees →</button>':'';
    return `<div><h2>${esc(name(id))}</h2><p>${n.intro}</p>${group}</div>
      <div class="ce-links">${jump(id,root)}${more}
        <a href="${esc(url)}">${familySources.referenceLabel(key)} →</a><a href="${esc(complete)}">Completeness →</a>
      </div>`;
  }

  // Draw only the edges. Cards and labels stay real keyboard-accessible controls.
  // Read every anchor before touching layout, including after a font change.
  function connect(board,edges,active){
    const rect=board.getBoundingClientRect();
    if(!rect.width)return;
    const vertical=getComputedStyle(board).display==='flex';
    const anchors={};
    for(const n of board.querySelectorAll('.ce-card')){
      const r=n.getBoundingClientRect(),x=r.left-rect.left,y=r.top-rect.top;
      anchors[n.dataset.node]={l:x,t:y,r:x+r.width,b:y+r.height,x:x+r.width/2,y:y+r.height/2,
        split:n.parentElement.childElementCount>1};
    }
    const buttons=[...board.querySelectorAll('.ce-edge')].map(btn=>({btn,w:btn.offsetWidth,h:btn.offsetHeight}));
    let ink='';
    edges.forEach((e,i)=>{
      const a=anchors[e.a],b=anchors[e.b],{btn,w,h}=buttons[i];
      let path,tx,ty,head,tail='';
      if(vertical){
        const x1=a.x,x2=b.x,y1=a.b+1,y2=b.t-3;
        const lane=a.split?x1:b.split?x2:x1;
        // With two neighbours, keep the label on the outer side of each branch.
        const inset=(a.split||b.split)?Math.sign(rect.width/2-lane)*Math.min(rect.width*.135,77):0;
        const mid=lane+inset;
        const sx=a.split?mid:x1,ex=b.split?mid:x2;
        path='M'+sx+' '+y1+' C'+sx+' '+(y1+28)+' '+ex+' '+(y2-28)+' '+ex+' '+y2;
        head='M'+(ex-5)+' '+(y2-9)+' L'+ex+' '+y2+' '+(ex+5)+' '+(y2-9);
        if(e.type==='translation')tail='M'+(sx-6)+' '+y1+'h12';
        if(e.type==='quotient')head+=' M'+(ex-5)+' '+(y2-15)+' l5 9 5 -9';
        const left=lane<rect.width/2-3;
        tx=Math.max(0,Math.min(rect.width-w,mid+(left?-w-8:8)));
        ty=(y1+y2)/2;
      }else{
        const x1=a.r+1,x2=b.l-3,dx=x2-x1,sign=Math.sign(b.y-a.y);
        const y1=a.y+(b.split?sign*13:0),y2=b.y-(a.split?sign*13:0);
        if(!a.split&&!b.split)path='M'+x1+' '+y1+' H'+x2;
        else if(a.split)path='M'+x1+' '+y1+' H'+(x1+dx*.53)+' C'+(x1+dx*.84)+' '+y1+' '+(x1+dx*.72)+' '+y2+' '+x2+' '+y2;
        else path='M'+x1+' '+y1+' C'+(x1+dx*.28)+' '+y1+' '+(x1+dx*.16)+' '+y2+' '+(x1+dx*.47)+' '+y2+' H'+x2;
        head='M'+(x2-8)+' '+(y2-5)+' L'+x2+' '+y2+' '+(x2-8)+' '+(y2+5);
        if(e.type==='translation')tail='M'+x1+' '+(y1-6)+'v12';
        if(e.type==='quotient')head+=' M'+(x2-15)+' '+(y2-5)+' l8 5 -8 5';
        tx=Math.max(x1+w/2,Math.min(x2-w/2,x1+dx*(a.split?.35:b.split?.65:.5)));
        const near=a.split?y1:y2;
        ty=near+(a.split?-sign:b.split?sign:-1)*(h/2+1);
      }
      btn.style.left=tx+'px';btn.style.top=ty+'px';
      ink+='<g data-relation="'+e.type+'" data-active="'+(e===active)+'" stroke="currentColor" stroke-width="'+(e===active?2.6:1.75)+'"><path d="'+path+'" '+dash(e.type)+'/>'+
        (e.type==='comparison'?'':'<path d="'+head+' '+tail+'"/>')+
        '<path d="'+path+'" stroke="transparent" stroke-width="24" data-line="'+e.id+'"/></g>';
    });
    board.querySelector('.ce-lines').innerHTML=ink;
  }
  function search(text){
    const q=norm(text.trim());
    const rows=familySearchMatches(text,'all').map(({key,rank,gate})=>({key,rank,gate}));
    for(const key of [...scoped.keys(),'bitAffine']){
      const label=norm(name(key));
      if(label.includes(q))rows.push({key,rank:label===q?0:2,gate:-1});
    }
    return rows.sort((a,b)=>a.rank-b.rank).map(({key,gate})=>{
      const g=gate<0?null:entry(key).gates[gate];
      return '<button type="button" class="ce-row" data-pick="'+key+'" data-index="'+gate+'"><span>'+esc(name(key))+'</span>'+
        (g?'<span>'+g.label+' · '+esc(g.name)+'</span>':'<span>Explore →</span>')+'</button>';
    }).join('')||'<p>No matching family or gate.</p>';
  }
  function bind(host){
    const k=host.dataset.tree,id=host.dataset.focus;
    const {visible,all,chosen}=state(k,hashParams(),id);
    const $=q=>host.querySelector(q),board=$('.ce-board'),reader=$('.ce-reader');
    const dialog=$('dialog'),body=$('.ce-body'),query=$('#fg-find'),menu=$('#ce-results');
    const small=()=>matchMedia('(max-width: 860px)').matches;
    let active=chosen;
    const redraw=()=>connect(board,visible,active);
    function open(title,html,sheet=false){
      $('#ce-title').textContent=title;
      body.innerHTML=html;
      dialog.classList.toggle('ce-sheet',sheet);
      if(!dialog.open)dialog.showModal();
      dialog.scrollTop=0;
      $('[data-close]').focus({preventScroll:true});
    }
    function select(selection,reveal=true){
      active=selection.edge;
      const html=read(k,id,selection);
      reader.innerHTML=html;
      for(const card of board.querySelectorAll('[data-node]')){
        const key=card.dataset.node,on=selection.id===key;
        const changes=highlightedGates(active,key);
        const gates=changes.length?entry(key).gates:null;
        card.classList.toggle('ce-selected',on);
        card.querySelector('.ce-name').setAttribute('aria-pressed',String(on&&selection.gate==null));
        for(const b of card.querySelectorAll('[data-gate]')){
          b.classList.toggle('ce-change',!!gates&&changes.includes(gates[b.dataset.gate].key));
          b.setAttribute('aria-pressed',String(on&&Number(b.dataset.gate)===selection.gate));
        }
      }
      for(const btn of board.querySelectorAll('[data-arrow]'))btn.setAttribute('aria-pressed',String(active?.id===btn.dataset.arrow));
      redraw();
      if(reveal){
        if(small())open(active?titles[active.type]:name(selection.id),html,true);
        else{
          if(dialog.open)dialog.close();
          reader.scrollIntoView({block:'nearest'});
        }
      }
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
      if(dialog.open)dialog.close();
      if(location.hash===hash)page(k);
      else location.hash=hash;
    }
    host.onclick=e=>{
      const target=e.target.closest('button,[data-line]');
      if(e.target.closest('.ce-bar [aria-current]')&&location.hash===e.target.closest('a').hash)select({id},false);
      if(!target){
        if(e.target===dialog){
          const box=dialog.getBoundingClientRect();
          if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close();
        }
        return;
      }
      const d=target.dataset;
      if('close' in d){dialog.close();return}
      if('more' in d){
        const locate='<a class="ce-locate" href="'+graphFocusURL(keyFor(id))+'">Locate '+esc(familyName(keyFor(id)))+' on the full graph →</a>';
        open('Connections for '+name(id),connectionList(all)+locate);
        return;
      }
      if('phases' in d){
        open('Phase degrees',['phase1','phase2','phase3'].map(key=>'<button type="button" class="ce-row" data-pick="'+key+'"><span>'+name(key)+'</span><span>'+brief[key]+'</span></button>').join(''));return;
      }
      if(d.pick){
        hide();
        const key=d.pick;
        navigate(route(model(key),key)+(key!==id?'&via='+id:'')+(Number(d.index)>=0?'&gate='+d.index:''));
      }else if(d.choose){
        navigate(route(k,id)+'&edge='+d.choose+(host.dataset.via?'&via='+host.dataset.via:''));
      }else if(d.arrow||d.line){
        select({edge:visible.find(e=>e.id===(d.arrow||d.line))});
      }else if(d.define)select({id:d.define});
      else if(d.groupFor)select({id:d.groupFor,gate:'group'});
      else if('gate' in d)select({id:target.closest('[data-node]').dataset.node,gate:Number(d.gate)});
      else if(d.legacyEdge){
        const e=all.find(e=>e.k===k&&e.spec&&edgeID(e.spec)===d.legacyEdge);
        if(e)navigate(route(k,id)+'&edge='+e.id);
      }else if(d.family)navigate('#'+base+'/'+k+'?node='+d.family);
    };
    const observer=new ResizeObserver(()=>{
      if(!small()&&dialog.open&&dialog.classList.contains('ce-sheet'))dialog.close();
      redraw();
    });
    observer.observe(board);
    for(const card of board.querySelectorAll('.ce-card'))observer.observe(card);
    const p=hashParams();
    const gate=p.has('gate')?Number(p.get('gate')):-1;
    requestAnimationFrame(()=>{
      if(!host.isConnected)return;
      if(entry(id).gates[gate])select({id,gate},true);
      else if(chosen)select({edge:chosen},small());
      else redraw();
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
