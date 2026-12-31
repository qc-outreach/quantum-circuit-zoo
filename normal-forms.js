'use strict';
const normalForms=(()=>{
  const {forms,topics,classes}=normalData;
  // Keep the published paper links stable even when a form has several uses.
  const permanent=f=>'#normal-forms/'+f.category+'/'+f.id;
  // Only connect a presentation to forms actually used in its proof. The
  // same circuit family may have other forms, e.g. for depth optimisation.
  // A step can cover just a fragment or be an almost-normal reduction.
  // Omit the PDF page when the cited step is on the page already linked
  // in the result heading. The reverse links use the same records.
  const proofs=new Map();
  function proof(id,formIds,label,where,page,step=''){
    const used=formIds.split(' ').map(key=>forms.find(f=>f.id===key));
    proofs.set(id,{used,label,where,page,step});
  }
  proof('selinger','qubit','Clifford with adjacent CZ','Prop. 5.5',8);
  proof('stabilizer','real','Real Clifford with adjacent CZ','Prop. 4.15',7);
  proof('li','qutrit','Qutrit Clifford with CZ','Prop. 4.3',14);
  proof('prime','symplectic qudit','Odd-prime Clifford','Props. 3.8 & 3.13',19,'symplectic part modulo Paulis, Clifford up to phase');
  proof('realch','real-one','Real Clifford+CH','Lemma 7.1',9,'one-qubit case');
  proof('lafontAffine','affine','Affine permutations','Fig. 41',29);
  proof('acr','dihedral affine','CNOT-dihedral','Prop. 6.4',11);
  proof('mixedtoffoli','mixed','Mixed-polarity Toffoli','Thm. 3');
  proof('cnotcat','clausal','CNOT with ancillas','Thm. C.19',31,'domain tests');
  proof('tofcat','poly','Toffoli with ancillas','Prop. 9.8',11,'domain tests');
  proof('dyadic','dyadic','Linear','Thm. 8.4',12);
  proof('dyadicx','dyadic','Affine','Thm. 8.4',12);
  proof('afflinear','phase-affine','Linear','Lemma 15 & Prop. 1');
  proof('affquadratic','phase-affine','Quadratic','Lemma 15 & Prop. 1');
  proof('affcubic','phase-affine','Cubic','Lemma 15 & Prop. 1');
  proof('bst','pauli-standard','Two-qubit Clifford+T','§4.3',8,'reduction');
  proof('bscs','cs-three','Three-qubit Clifford+CS','§4.3',9,'reduction');
  proof('exactqc','euler','Exact QC','Prop. 3.5',6,'one-qubit case');
  proof('colouredpbs','pbs','Coloured PBS','Thm. 18');
  proof('cvpprs','triangle','Passive interferometers','Thm. 25',10);
  proof('cvvacuum','triangle','LOᵥ with vacuum','§5',11,'fixed polarisation');
  proof('cvfinitephoton','photon','Finite-photon optics','§4.4',17);

  function proofLink(id){
    const record=proofs.get(id);
    if(!record)return '';
    const {used,where,page,step}=record;
    const links=used.map(f=>`<a href="${permanent(f)}">${esc(f.name)}</a>`).join(' and ');
    const source=page?' · '+refLink(byPresentation.get(id).paper,page,where+' ↗'):'';
    const text=step?`In the proof · ${links} (${esc(step)})`:`Proof via ${links}`;
    return `<p class="proof-form">${text}${source}</p>`;
  }
  // Normal forms can open before the rule catalogue. Keep only the proof
  // destinations here. The performance test checks both links and titles
  // against the full presentation records on every push.
  const destinations={
    selinger:["#presentation/selinger","Clifford · adjacent CZ"],
    stabilizer:["#presentation/stabilizer","Real stabilizers · adjacent CZ"],
    li:["#set/li","Multi-qutrit Clifford"],
    prime:["#set/prime","Qudit Clifford"],
    realch:["#theory/realch","Real Clifford with controlled Hadamard"],
    lafontAffine:["#presentation/lafontAffine","Affine permutations with crossed addition"],
    acr:["#presentation/acr","CNOT-dihedral · parity phases"],
    mixedtoffoli:["#theory/mixedtoffoli","Mixed-polarity multi-controlled Toffoli"],
    cnotcat:["#presentation/cnotcat","CNOT with ancillas"],
    tofcat:["#presentation/tofcat","Toffoli with ancillas"],
    dyadic:["#presentation/dyadic","Dyadic CNOT-dihedral"],
    dyadicx:["#presentation/dyadicx","Dyadic CNOT-dihedral with X"],
    afflinear:["#presentation/afflinear","Linear phase-affine circuits"],
    affquadratic:["#presentation/affquadratic","Quadratic phase-affine circuits"],
    affcubic:["#presentation/affcubic","Cubic phase-affine circuits"],
    bst:["#presentation/bst","Two-qubit Clifford+T"],
    bscs:["#presentation/bscs","Clifford+CS with scalar i"],
    exactqc:["#theory/exactqc","QC · ten independent axioms"],
    colouredpbs:["#theory/colouredpbs","Coloured PBS diagrams with oracle labels"],
    cvpprs:["#theory/cvpprs","Passive interferometer normalisation"],
    cvvacuum:["#theory/cvvacuum","LOᵥ with vacuum and polarisation"],
    cvfinitephoton:["#theory/cvfinitephoton","LOfi with finite photon sources and detectors"]
  };
  function usedIn(f){
    const links=[];
    for(const [id,record] of proofs){
      if(!record.used.includes(f))continue;
      const [href,name]=destinations[id];
      links.push(`<a href="${esc(href)}" title="${esc(name+' · '+record.where)}">${esc(record.label)}</a>${record.step?' ('+esc(record.step)+')':''}`);
    }
    const label=links.length===1?'Completeness proof':'Completeness proofs';
    return links.length?`<span class="nf-uses">${label} · ${links.join(' · ')}</span>`:'';
  }
  const labels={
    completeness:'Completeness',optimisation:'Optimisation',synthesis:'Synthesis',
    sampling:'Sampling',classification:'Classification',structure:'Structure',
    simulation:'Simulation',verification:'Verification'
  };
  // Tag the use in the cited result. A unique form alone does not establish
  // completeness, and a resource bound does not imply optimality.
  const uses={
    synthesis:['qudit-gadgets','cx-classes','parity-network','parity-layers','global-four','isometry-layers','tableau','shannon','cs-two','cs-many','pauli-v','gs-lc','linear','three-cx','rectangular','matchgate'],
    sampling:['sample'],
    classification:['cx-classes','graph','hierarchy','fermion','kak'],
    structure:['genpzx','pzx','channel','qudit-t','qif','bloch','affine','dihedral','phase-affine'],
    simulation:['graph'],
    verification:['alternating','instrument']
  };
  const purposes=new Map(forms.map(f=>[f,Object.keys(labels).filter(k=>
    k===f.category||uses[k]?.includes(f.id))]));

  // Structure tags can overlap. An untagged form still appears under All constructions.
  const constructions={
    recursive:['Recursive','Repeat the construction on fewer wires or modes.',
      'qubit real qutrit qudit symplectic sym-n alt-n affine shannon triangle matchgate'],
    stages:['Fixed stages','The number of stages stays fixed. Each stage can contain many gates.',
      'euler pbs photon bruhat gs-lc shallow global-four cx-classes linear three-cx isometry-layers tableau sample genpzx pzx graph channel instrument hierarchy fermion kak bloch phase-affine dihedral'],
    sequences:['Variable-length words','The form is a sequence of gates or short blocks. Its length can vary.',
      'real-one swap-stairs stairs mixed pauli-standard cs-three ma qutrit-t cyclotomic cs-two cs-many pauli-v v-count t-depth internal-h qudit-t alternating qif clausal parity-network t-count qudit-gadgets']
  };
  // Keep old bookmarks and search terms without treating a representation or layout as a construction.
  const formerFilters={polynomial:'Parities & polynomials',mesh:'Meshes'};
  const keywords=[
    [formerFilters.polynomial,'clausal poly dihedral dyadic phase-affine qudit-gadgets parity-network t-count parity-layers shallow'],
    [formerFilters.mesh,'triangle rectangular matchgate'],
    ['phase polynomials','dihedral dyadic phase-affine qudit-gadgets parity-network t-count parity-layers shallow'],
    ['NOT CNOT Toffoli','swap-stairs stairs'],
    ['gate sequences',constructions.sequences[2]]
  ];
  const methods=new Map(forms.map(f=>[f,[]]));
  for(const [key,[,,ids]] of Object.entries(constructions)){
    const members=new Set(ids.split(' '));
    for(const f of forms)if(members.has(f.id))methods.get(f).push(key);
  }
  const constructionLabel=f=>methods.get(f).map(k=>constructions[k][0]).join(' · ');
  function filterGroup(id,title,options,value,hint){
    const choices=Object.entries(options).map(([key,label])=>
      `<button type="button" value="${key}" aria-pressed="${key===value}">${esc(label)}</button>`).join('');
    return `<fieldset class="nf-options"><legend>${title}</legend>
      <div id="${id}" role="group" aria-label="Filter by ${title.toLowerCase()}">${choices}</div>
      <p class="nf-hint" id="${hint}"></p></fieldset>`;
  }

  // Match local dimension, independently of width. A general theorem may
  // apply to several settings. Optical paths and modes have a separate view.
  const dimensions={
    qubit:'Qubits & bits (d = 2)',qutrit:'Qutrits (d = 3)',qudit:'Qudits (d ≥ 4)',optical:'Modes & paths'
  };
  const allFinite=['qubit','qutrit','qudit'];
  const settings={
    qubit:'qubit real real-one affine swap-stairs stairs mixed clausal poly dihedral dyadic pauli-standard cs-three euler '+
      'ma cyclotomic cs-two cs-many pauli-v v-count bruhat gs-lc shallow global-four cx-classes parity-network t-count '+
      'parity-layers t-depth internal-h linear three-cx matchgate isometry-layers tableau sample genpzx pzx graph channel '+
      'instrument alternating fermion kak shannon',
    qutrit:'qutrit qutrit-t',
    qudit:'qudit-t',
    optical:'pbs triangle photon rectangular bloch'
  };
  const dimensionsById=new Map([
    // Wire permutations are independent of the local dimension.
    ['sym-n',allFinite],['alt-n',allFinite],
    ['symplectic',['qutrit','qudit']],['qudit',['qutrit','qudit']], // Odd primes include 3.
    ['qudit-gadgets',allFinite],['phase-affine',allFinite],['hierarchy',allFinite],['qif',allFinite]
  ]);
  for(const [key,ids] of Object.entries(settings)){
    for(const id of ids.split(' '))dimensionsById.set(id,[key]);
  }
  // The target width belongs to the result. Diagram rails may include
  // ancillas or illustrate only one instance of a general construction.
  const sizeLabels={1:'1 wire',2:'2 wires',3:'3 wires',4:'4 wires',n:'Arbitrary n'};
  const widths={
    1:'real-one euler ma qutrit-t cyclotomic v-count qudit-t alternating hierarchy pauli-v',
    2:'pauli-standard cs-two cx-classes three-cx kak',
    3:'cs-three',
    4:'stairs',
    n:'qubit real qutrit qudit symplectic sym-n alt-n affine mixed clausal '+
      'poly dihedral dyadic phase-affine pbs triangle photon bruhat gs-lc shallow '+
      'global-four parity-network t-count parity-layers t-depth internal-h linear matchgate isometry-layers tableau sample '+
      'genpzx pzx graph channel instrument fermion qif bloch shannon rectangular '+
      'cs-many qudit-gadgets'
  };
  const minimum={shannon:2,rectangular:3,'cs-many':2};
  const widthById=new Map(Object.entries(widths).flatMap(([w,ids])=>ids.split(' ').map(id=>[id,w])));
  function fitsSize(f,size){
    if(!size)return true;
    if(f.bySize)return Object.hasOwn(f.bySize,size);
    const w=widthById.get(f.id);
    return w===size||(w==='n'&&Number(size)>=(minimum[f.id]||1));
  }

  function verification(f,compact=true){
    return '<p class="nf-verify"><b>Verification</b>'+proofStatus.mark(f.id,'normal',0,compact)+'</p>';
  }

  // Summarise the primary result only. A use, a conjecture or a related
  // paper is not evidence that the displayed form has a given guarantee.
  const guaranteeLabels={
    uniqueness:'Uniqueness',optimality:'Optimality',bounds:'Resource bounds'
  };
  const guaranteePrompts={
    uniqueness:'Is there just one representation under the stated conventions?',
    optimality:'Which resource does this form minimise?',
    bounds:'How many gates, layers or computational steps suffice?'
  };
  const claim=(summary,...kinds)=>({summary,kinds});
  // Only add bounds alongside optimality for a separate, explicit resource
  // bound. Leave a form out if none of the three conclusions applies.
  const guarantees={
    qubit:claim('Exact operator, including the phase ω₈ᵏ.','uniqueness'),
    real:claim('Exact operator, including the sign ±1.','uniqueness'),
    'real-one':claim('One word per operator, including its sign.','uniqueness'),
    qutrit:claim('Phase exponent taken modulo 6.','uniqueness'),
    symplectic:claim('One circuit per symplectic matrix.','uniqueness'),
    qudit:claim('Up to global phase.','uniqueness'),
    'sym-n':claim('All permutations of N wires.','uniqueness'),
    'alt-n':claim('Even permutations of N wires.','uniqueness'),
    affine:claim('One circuit per invertible affine map.','uniqueness'),
    'swap-stairs':claim('One circuit per permutation of the basis strings.','uniqueness'),
    stairs:claim('One circuit per even permutation.','uniqueness'),
    mixed:claim('For a fixed Hamiltonian path.','uniqueness'),
    poly:claim('Reduced polynomial up to term order.','uniqueness'),
    dihedral:claim('Including the global phase ω₈ᵏ.','uniqueness'),
    dyadic:claim('Both linear and affine forms, without ancillas.','uniqueness'),
    'phase-affine':claim('In a fixed basis, through degree 1 for all primes, 2 for odd primes and 3 for d > 3.','uniqueness'),
    euler:claim('Angles in the prescribed ranges with β₃ = 0 when β₂ is 0 or π.','uniqueness'),
    pbs:claim('For fixed routing and path labels.','uniqueness'),
    triangle:claim('Under the prescribed angle and zero conventions.','uniqueness'),
    photon:claim('One form per representable map, including zero.','uniqueness'),
    ma:claim('Minimum T-count for each operator.','uniqueness','optimality'),
    'qutrit-t':claim('Minimum T-count with the phase conventions of §2.','uniqueness','optimality'),
    cyclotomic:claim('Unique up to phase. Fewest π/n rotations with free Cliffords.','uniqueness','optimality'),
    'cs-two':claim('Minimum CS-count. Choose the first eligible factor to break ties.','uniqueness','optimality'),
    'pauli-v':claim('Unique up to phase. Minimum V-count with free Pauli gates.','uniqueness','optimality'),
    'qudit-gadgets':claim('≤ dⁿ−1 phase gadgets up to global phase for prime d.','bounds'),
    'v-count':claim('Minimum V-count for exactly representable targets.','optimality'),
    bruhat:claim('Two-qubit depth ≤ 14n − 4.','bounds'),
    'gs-lc':claim('Two-qubit depth ≤ 9n − 2 with local S powers, up to phase.','bounds'),
    shallow:claim('CNOT depth ≤ 6n, or ≤ 5n with output permutations.','bounds'),
    'global-four':claim('≤ 4 global interactions up to phase. Tight in the worst case for n ≥ 3.','optimality','bounds'),
    'cx-classes':claim('0, 1, 2 or 3 CX gates by class, up to phase with native CS.','optimality','bounds'),
    'parity-network':claim('A shortest network minimises CNOTs for the fixed expansion and output map.','optimality'),
    't-count':claim('Minimum T-count with CNOT, S and Z free.','optimality'),
    'parity-layers':claim('Minimum T-depth for the fixed parities and ancilla budget.','optimality'),
    't-depth':claim('Minimum T-depth for a fixed list with only commuting swaps and grouping.','optimality'),
    'internal-h':claim('Minimum internal H-count for the fixed sequence.','optimality'),
    linear:claim('Nearest-neighbour CNOT depth ≤ 5n.','bounds'),
    'three-cx':claim('≤ 3 CNOTs with free local U(2) gates. Generic gates need all 3.','optimality','bounds'),
    rectangular:claim('Optical depth N with N(N − 1)/2 beam splitters.','bounds'),
    matchgate:claim('≤ ⌊n²/4⌋ matchgates. Minimal if each first-layer gate entangles its pair and both angles of each later gate avoid multiples of π/2.','optimality','bounds'),
    'isometry-layers':claim('Seven or nine stages. A stage may contain many gates.','bounds'),
    tableau:claim('11 stages up to phase. O(n²/log n) gates.','bounds'),
    sample:claim('Up to phase with the stated factor restrictions. O(n²) sampling time.','uniqueness','bounds'),
    genpzx:claim('O(ℓn²) operations for ℓ input H, S or CNOT gates.','bounds'),
    pzx:claim('Binary parameters only. CNOT circuits can vary.','uniqueness'),
    graph:claim('Graph and local labels up to global phase.','uniqueness'),
    'qudit-t':claim('T-count never increases. Each nonzero power of T costs one gate.','bounds'),
    alternating:claim('One word per element of the presented monoid.','uniqueness'),
    hierarchy:claim('Up to phase for fixed representatives.','uniqueness'),
    bloch:claim('At most one parallel squeezing stage.','bounds')
  };

  // Additional forms carry their filters alongside their source.
  for(const f of forms)if(f.filters){
    const {dims,width,minimum:min,methods:tags,uses,kinds,summary}=f.filters;
    dimensionsById.set(f.id,dims);
    widthById.set(f.id,width);
    if(min)minimum[f.id]=min;
    methods.set(f,tags);
    purposes.set(f,Object.keys(labels).filter(k=>k===f.category||uses.includes(k)));
    if(kinds.length)guarantees[f.id]=claim(summary,...kinds);
  }
  function guarantee(f,full=false){
    const g=guarantees[f.id];
    if(!g)return esc(f.guarantee);
    const tags=g.kinds.map(k=>`<span class="nf-tag" data-kind="${k}">${guaranteeLabels[k]}</span>`).join(' ');
    const content=`<span class="nf-tags">${tags}</span><span class="nf-scope-note">${esc(full?f.guarantee:g.summary)}</span>`;
    return full?`<span>${content}</span>`:
      `<button type="button" class="nf-claim" data-claim="${f.id}" aria-haspopup="dialog" title="Full guarantee for ${esc(f.name)}">${content}</button>`;
  }

  // The same family can occur in more than one topic, e.g. Clifford+T.
  const familyKey=name=>name.toLowerCase().replaceAll('+',' plus ').replace(/[^a-z0-9]+/g,'-');
  const families=new Map();
  const byPaper=(a,b)=>comparePaperKeys(a.key,b.key);
  const mainRefs=new Map();
  for(const f of forms){
    mainRefs.set(f,f.refs.slice().sort(byPaper));
    if(!families.has(f.family))families.set(f.family,[]);
    families.get(f.family).push(f);
  }
  const first=f=>mainRefs.get(f)[0].key;
  for(const group of families.values())group.sort((a,b)=>comparePaperKeys(first(a),first(b)));
  const options=[...families.keys()].sort((a,b)=>a.localeCompare(b,'en'));
  const keys=new Set(options.map(familyKey));
  const fold=s=>norm(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const cite=({key,where,page})=>{
    const p=PAPERS[key];
    const short=key==='minimal'?p.short:p.short.replace(/, .+ and .+$/,' et al.').replace(' and ',' & ');
    const url=pageURL(key,page);
    const label=esc(short+' ('+citationYear(p)+')');
    return `<a class="nf-source" href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${esc(p.title)}"><span>${label} <span aria-hidden="true">↗</span></span><small>${esc(where)}</small></a>`;
  };
  const references=f=>f.refs.concat(f.related||[]);
  let paperForms;
  function forPaper(key){
    // The Papers index calls this once for every publication. Group forms
    // once, preserving catalogue order even for repeated source locations.
    if(!paperForms){
      paperForms=new Map();
      for(const form of forms)for(const source of new Set(references(form).map(r=>r.key))){
        if(!paperForms.has(source))paperForms.set(source,[]);
        paperForms.get(source).push(form);
      }
    }
    return (paperForms.get(key)||[]).map(f=>{
      const primary=f.refs.some(r=>r.key===key);
      const related=f.related?.some(r=>r.key===key);
      const href=permanent(f)+(related?'?paper='+encodeURIComponent(key):'');
      return '<a href="'+href+'">'+(primary?'Normal form':'Related result')+' · '+esc(f.name)+'</a>';
    }).join('');
  }
  const heading=`<div class="nf-head nf-grid" aria-hidden="true"><div>Normal form</div><div>Purpose</div><div>Guarantees</div><div class="nf-verification-head">Verification</div><div>Reference</div></div>`;
  const correction=f=>normalData.corrections[f.id]
    ?sourceDisclosure('nf-'+f.id,normalData.corrections[f.id]):'';
  function sources(f){
    const r=f.related?.length===1?f.related[0]:null;
    const note=r?`<div class="nf-related">Related · ${cite(r)}<span>${esc(r.note)}</span></div>`:'';
    return `<div class="nf-refs">${mainRefs.get(f).map(cite).join('')}${note}</div>`;
  }
  function more(f,expanded=false){
    if(!f.related||f.related.length<2)return '';
    const items=f.related.slice().sort(byPaper).map(r=>'<li>'+cite(r)+'<span>'+esc(r.note)+'</span></li>').join('');
    return '<details class="nf-reading"'+(expanded?' open':'')+'><summary>Related results ('+f.related.length+')</summary><ul>'+items+'</ul></details>';
  }
  function diagram(f,large){
    if(!f.variants)return normalCircuit(f,large);
    const rows=f.variants.map(v=>'<span><span>'+esc(v.name)+'</span>'+normalCircuit({...f,...v},large)+'</span>');
    return '<span class="nf-variants">'+rows.join('')+'</span>';
  }
  const rowCache=new Map(),index=new Map();
  function searchText(f){
    if(!index.has(f)){
      const source=r=>{
        const p=PAPERS[r.key];
        return [p.title,p.authors,paperTerms(r.key),citationYear(p),p.id,r.where,r.note||''];
      };
      const g=guarantees[f.id];
      const aliases=keywords.filter(([,ids])=>ids.split(' ').includes(f.id)).map(([term])=>term);
      const main=fold([f.family,f.scope,topics[f.topic],f.name,f.legend,f.purpose,constructionLabel(f),...aliases,
        ...purposes.get(f).map(k=>labels[k]),g?.kinds.map(k=>guaranteeLabels[k]).join(' '),g?.summary,
        f.guarantee,f.word,...f.refs.flatMap(source)].join(' '));
      const extra=fold((f.related||[]).flatMap(source).join(' '));
      index.set(f,{main,full:main+' '+extra});
    }
    return index.get(f);
  }
  const matches=(text,terms)=>terms.every(t=>t.length===1?(' '+text+' ').includes(' '+t+' '):text.includes(t));
  function example(f,size){
    const variant=f.bySize?.[size];
    return variant?{...f,...variant}:f;
  }
  function row(f,single,expanded,size){
    const key=f.bySize?.[size]||f;
    if(!single&&!expanded&&rowCache.has(key))return rowCache.get(key);
    const view=example(f,size);
    const markup=`<article class="nf-row nf-grid" aria-labelledby="nf-${f.id}">
      <figure>
        <h3 id="nf-${f.id}"><button type="button" class="nf-zoom" data-form="${f.id}" aria-haspopup="dialog" aria-label="Enlarge ${esc(f.name)} for ${esc(f.family)}">
          ${esc(f.name)}<svg class="nf-enlarge" aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5.5 5.5 M7 10h6 M10 7v6"/>
          </svg>
          <span class="nf-scope">${esc(view.scope)}${!single&&f.variants?' · 3 CX shown':''}</span>
          ${single?diagram(view,false):normalCircuit(view)}
        </button></h3>
        <figcaption>${esc(view.legend)}${single&&methods.get(f).length?`<span class="nf-method">Construction · ${esc(constructionLabel(f))}</span>`:''}</figcaption></figure>
      <p class="nf-purpose"><b>Purpose</b>${purposes.get(f).map(k=>esc(labels[k])).join(' · ')}<span>${esc(f.purpose)}</span>${single&&!guarantees[f.id]?`<span>${esc(f.guarantee)}</span>`:''}${single?usedIn(f):''}</p>
      <p class="nf-guarantee">${guarantees[f.id]?`<b>Guarantees</b>${guarantee(f,single)}`:''}</p>
      ${verification(f)}
      ${sources(f)}
      ${more(f,expanded)}${correction(f)}
    </article>`;
    if(!single&&!expanded)rowCache.set(key,markup);
    return markup;
  }
  function draw(hits,expanded,single=false,size='',catalogue){
    const sections=new Map();
    const intro=hits.size?proofStatus.legend('Formal checks')+heading:
      '<p class="nf-empty">No matches. <button data-nf-reset>Clear filters</button></p>';
    // Prioritise families with exact-width matches without reordering their papers.
    const groups=Array.from(families,([name,group])=>[name,group.filter(f=>hits.has(f))]);
    if(size&&size!=='n'){
      const fixed=f=>widthById.get(f.id)!=='n';
      groups.sort((a,b)=>b[1].some(fixed)-a[1].some(fixed));
    }
    for(const [name,rows] of groups){
      if(rows.length)sections.set(name,`<section class="nf-group"><h2>${esc(name)}</h2>${rows.map(f=>row(f,single,expanded.has(f),size)).join('')}</section>`);
    }
    if(catalogue)catalogue.paint(intro,sections);
    else return intro+[...sections.values()].join('');
  }
  function render(category,id){
    const focus=forms.find(f=>f.id===id&&f.category===category);
    const params=hashParams();
    // Translate old category and topic links without narrowing new searches.
    const legacy=Object.hasOwn(classes,category);
    const selected=new Set(params.getAll('purpose').filter(k=>Object.hasOwn(labels,k)||k==='others'));
    if(legacy&&!focus)selected.add(category);
    const choices={...labels};
    if(selected.has('others'))choices.others=classes.others;
    const requested=params.get('guarantee');
    let kind=Object.hasOwn(guaranteeLabels,requested)?requested:'';
    const requestedMethod=params.get('construction');
    let method=Object.hasOwn(constructions,requestedMethod)?requestedMethod:'';
    const methodLabels=Object.fromEntries(Object.entries(constructions).map(([k,[name]])=>[k,name]));
    const topic=params.get('family');
    const oldTopic=Object.hasOwn(topics,topic);
    const familyOptions=options.map(name=>`<option value="${familyKey(name)}">${esc(name)}</option>`).join('');
    const boxes=Object.entries(choices).map(([k,label])=>
      `<label><input type="checkbox" name="purpose" value="${k}"${selected.has(k)?' checked':''}>${label}</label>`).join('');
    el.innerHTML=`<div class="nf${focus?' nf-single':''}">
      <div class="nf-banner"><div class="wrap"><h1>Normal forms</h1>
      <p>The same circuit family can admit several normal forms, each suited to a different purpose.</p></div></div>
      <div class="wrap nf-body${focus?'':' catalogue'}">
        ${focus?'<a class="nf-all" href="#normal-forms">← All normal forms</a>':`
        <div class="nf-sidebar">
          <div class="filtertop">
            <b>${icon('filters')} Filters</b>
            <button type="button" class="btn" id="nf-toggle" aria-expanded="false" aria-controls="nf-filters">${icon('filters')} <span>Filters</span></button>
            <button type="button" id="nf-clear" class="textbtn" hidden>Clear filters</button>
          </div>
          <aside id="nf-filters" class="nf-tools" aria-label="Normal form filters">
            <label class="search">${icon('search')}<input id="nf-search" type="search" aria-label="Search normal forms by gate, family, author or keyword" placeholder="Gate or keyword"></label>
            <select aria-label="Circuit family" id="nf-family">
              <option value="">All circuit families</option>
              ${oldTopic?`<option value="${topic}">${esc(topics[topic])}</option>`:''}${familyOptions}
            </select>
            <select aria-label="Dimension" id="nf-dim">
              <option value="">All dimensions</option>
              ${Object.entries(dimensions).map(([key,label])=>`<option value="${key}">${esc(label)}</option>`).join('')}
            </select>
            <div class="nf-size">
              <select aria-label="Target size" id="nf-size" aria-describedby="nf-size-hint" title="Count data wires or modes, excluding ancillas">
                <option value="">All target sizes</option>
                ${Object.entries(sizeLabels).map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}
              </select>
              <p class="nf-hint" id="nf-size-hint"></p>
            </div>
            <details class="nf-picker" id="nf-purposes">
              <summary><span id="nf-choice">All purposes</span></summary>
              <fieldset aria-label="Purpose">
                <label><input type="checkbox" id="nf-all-purposes"><strong>All purposes</strong></label>
                ${boxes}
              </fieldset>
            </details>
            ${filterGroup('nf-construction','Construction',{'':'All constructions',...methodLabels},method,'nf-method-hint')}
            ${filterGroup('nf-guarantees','Guarantee',{'':'All guarantees',...guaranteeLabels},kind,'nf-prompt')}
          </aside>
        </div>`}
        <div class="nf-results"><div id="nf-live" role="status"></div><div id="nf-list"></div></div>
        <dialog class="nf-detail" aria-labelledby="nf-detail-name"></dialog>
      </div></div>`;
    const list=$('#nf-list'),filter=$('#nf-family'),search=$('#nf-search'),zoom=$('.nf-detail');
    // A single-form permalink has a different layout. Keep the catalogue
    // available for the return trip without pooling the detail or its dialog.
    const catalogue=!focus&&synthesisGuide.catalogueSections(list,synthesisGuide.priorSections?.('nf-list'));
    const picker=$('#nf-purposes'),clear=$('#nf-clear'),dimension=$('#nf-dim'),targetSize=$('#nf-size');
    const allPurposes=$('#nf-all-purposes'),bar=$('#nf-guarantees');
    const methodBar=$('#nf-construction'),toggle=$('#nf-toggle'),filters=$('#nf-filters');
    function refresh(){
      // Open supporting evidence when it is the reason for the visit.
      const expanded=new Set();
      if(focus){
        if(focus.related?.some(r=>r.key===params.get('paper')))expanded.add(focus);
        list.innerHTML=draw(new Set([focus]),expanded,true);
        return;
      }
      const q=search.value, group=filter.value, dim=dimension.value, size=targetSize.value;
      const terms=fold(q).split(' ').filter(Boolean);
      // Exact guarantee terms should not pick up a conjecture or a cross-reference.
      const required=terms.filter(t=>t==='uniqueness'||t==='optimality');
      if(terms.includes('resource')&&terms.includes('bounds'))required.push('bounds');
      if(kind)required.push(kind);
      const candidates=forms.filter(f=>{
        if(!required.every(k=>guarantees[f.id]?.kinds.includes(k)))return false;
        if(method&&!methods.get(f).includes(method))return false;
        if(dim&&!dimensionsById.get(f.id)?.includes(dim))return false;
        if(group&&group!==familyKey(f.family)&&group!==f.topic)return false;
        if(selected.size&&!purposes.get(f).some(k=>selected.has(k))&&
          !(selected.has('others')&&f.category==='others'))return false;
        if(!terms.length)return true;
        const {main,full}=searchText(f);
        if(matches(main,terms))return true;
        if(!matches(full,terms))return false;
        expanded.add(f);
        return true;
      });
      const hits=new Set(candidates.filter(f=>fitsSize(f,size)));
      for(const option of targetSize.querySelectorAll('option')){
        const key=option.value;
        if(!key)continue;
        option.disabled=key!==size&&!candidates.some(f=>fitsSize(f,key));
        option.textContent=dim==='optical'&&key!=='n'?(key==='1'?'1 mode or path':key+' modes or paths'):sizeLabels[key];
      }
      const hint=$('#nf-size-hint');
      hint.textContent='';
      if(size==='n'){
        if([...hits].some(f=>minimum[f.id]))hint.textContent='Some forms require a minimum width.';
      }else if(size&&[...hits].some(f=>widthById.get(f.id)==='n')){
        hint.textContent='Includes general forms valid at this size.';
      }
      draw(hits,expanded,false,size,catalogue);
      const active=[...selected].map(k=>choices[k]);
      allPurposes.checked=!selected.size;
      for(const box of picker.querySelectorAll('input[name="purpose"]'))box.checked=selected.has(box.value);
      $('#nf-choice').textContent=active.length>1?active.length+' purposes':active[0]||'All purposes';
      picker.querySelector('summary').title=active.join(', ')||'All purposes';
      for(const button of bar.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.value===kind));
      $('#nf-prompt').textContent=guaranteePrompts[kind]||'';
      for(const button of methodBar.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.value===method));
      $('#nf-method-hint').textContent=method?constructions[method][1]:'';
      const count=[dim,size,group,q,kind,method].filter(Boolean).length+selected.size;
      toggle.querySelector('span').textContent=count?'Filters ('+count+')':'Filters';
      clear.hidden=!count;
      $('#nf-live').textContent=hits.size+' matching normal form'+(hits.size===1?'':'s');
      const next=new URLSearchParams();
      if(group)next.set('family',group);
      if(dim)next.set('dim',dim);
      if(size)next.set('size',size);
      for(const key of selected)next.append('purpose',key);
      if(method)next.set('construction',method);
      if(kind)next.set('guarantee',kind);
      if(q)next.set('q',q);
      saveHash('normal-forms',next);
    }
    if(!focus){
      filter.value=oldTopic||keys.has(topic)?topic:'';
      const legacyTerm=Object.hasOwn(formerFilters,requestedMethod)?formerFilters[requestedMethod]:'';
      search.value=[legacyTerm,params.get('q')].filter(Boolean).join(' ');
      const dim=params.get('dim');
      dimension.value=Object.hasOwn(dimensions,dim)?dim:'';
      const size=params.get('size');
      targetSize.value=Object.hasOwn(sizeLabels,size)?size:'';
      targetSize.onchange=dimension.onchange=filter.onchange=refresh;
      search.oninput=refresh;
      toggle.onclick=()=>{
        picker.open=false;
        const open=filters.classList.toggle('open');
        toggle.setAttribute('aria-expanded',String(open));
      };
      filters.onkeydown=e=>{
        if(e.key==='Escape'&&!e.defaultPrevented&&filters.classList.contains('open')&&toggle.offsetWidth){
          toggle.onclick();
          toggle.focus();
        }
      };
      methodBar.onclick=e=>{
        const button=e.target.closest('button');
        if(!button)return;
        method=button.value;
        refresh();
      };
      bar.onclick=e=>{
        const button=e.target.closest('button');
        if(!button)return;
        kind=button.value;
        refresh();
      };
      picker.onchange=e=>{
        const {value,checked}=e.target;
        if(e.target===allPurposes)selected.clear();
        else if(checked)selected.add(value);
        else selected.delete(value);
        refresh();
      };
      picker.onkeydown=e=>{
        if(e.key==='Escape'&&picker.open){
          e.preventDefault();
          picker.open=false;
          picker.querySelector('summary').focus();
        }
      };
      picker.onfocusout=e=>{
        if(e.relatedTarget&&!picker.contains(e.relatedTarget))picker.open=false;
      };
      $('.nf').onpointerdown=e=>{
        if(!picker.contains(e.target))picker.open=false;
      };
      clear.onclick=()=>{
        selected.clear();
        picker.open=false;
        method=kind=search.value=targetSize.value=dimension.value=filter.value='';
        refresh();
        (toggle.offsetWidth&&!filters.classList.contains('open')?toggle:filter).focus();
      };
    }
    list.onclick=e=>{
      if(e.target.closest('[data-nf-reset]')){clear.onclick();return}
      const button=e.target.closest('button[data-form]')||e.target.closest('button[data-claim]');
      if(!button)return;
      const f=forms.find(r=>r.id===(button.dataset.form||button.dataset.claim));
      const view=example(f,focus?'':targetSize.value);
      zoom.innerHTML=`<div class="nf-modal-head"><span>${esc(f.family)} · ${esc(view.scope)}</span><button aria-label="Close diagram" autofocus>×</button></div>
        <h2 id="nf-detail-name">${esc(f.name)}</h2>
        <figure>${diagram(view,true)}<figcaption>${esc(view.legend)}</figcaption></figure>
        ${methods.get(f).length?`<p><b>Construction</b>${esc(constructionLabel(f))}</p>`:''}
        <p><b>Purpose</b>${esc(f.purpose)}</p><p><b>${guarantees[f.id]?'Guarantees':'Result'}</b>${guarantee(f,true)}</p>
        ${verification(f,false)}${usedIn(f)}
        ${more(f,button.closest?.('article')?.querySelector('.nf-reading')?.open)}${correction(f)}
        <div class="nf-modal-foot">${sources(f)}<a class="nf-perma" href="${permanent(f)}">Link to this form</a></div>`;
      zoom.querySelector('button').onclick=()=>zoom.close();
      zoom.querySelector('.nf-perma').onclick=()=>zoom.close();
      zoom.onclick=event=>{
        if(event.target!==zoom)return;
        const r=zoom.getBoundingClientRect();
        if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)zoom.close();
      };
      zoom.showModal();
    };
    refresh();
    return focus?focus.name+' | Normal forms':'Normal forms';
  }
  return {render,forPaper,searchText,permanent,proofLink};
})();
