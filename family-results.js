'use strict';
// A circuit family is a navigation entry. Keep the scope of each theorem
// attached to its own presentation, even when two of them share a source.
const circuitFamilies=new Map(),familyForRecord=new Map();
function groupFamily(id,name,topic,results=id,related='',intro='',compare=''){
  const items=results.split(' ').filter(Boolean),notes=related.split(' ').filter(Boolean);
  circuitFamilies.set(id,{id,name,topic,items,notes,intro,compare});
  for(const key of [...items,...notes])if(!familyForRecord.has(key))familyForRecord.set(key,id);
  familyForRecord.set(id,id);
}
groupFamily('qubit','Qubit Clifford','qubit','selinger qubit makqubit orderedQ sqrtpifragments','rigdiscrete signaturewidth',
  'Ordered wires require a circuit for each SWAP. Structural swaps let you cross wires directly. The crossing laws do not count towards the rule total.');
groupFamily('real','Real Clifford','qubit','stabilizer real makreal orderedR','',
  'Ordered wires require a circuit for each SWAP. Structural swaps let you cross wires directly. The crossing laws do not count towards the rule total.');
groupFamily('ct','Clifford+T','qubit','bst ct sqrtpifragments pik','normal rigdiscrete signaturewidth',
  'Bian and Selinger ask for a complete presentation on three or more qubits using only the fixed circuit gates.');
groupFamily('cyclotomic','Clifford-cyclotomic','qubit');
groupFamily('cnot','CNOT-dihedral','qubit','acr cnot dyadic','',
  'The arrow into Clifford+T uses the level k = 3.');
groupFamily('cxr','CNOT+Rₖ','qubit','cxt cxr','',
  'The minimum assumes exact phases, structural wire permutations and no ancillas.');
groupFamily('cs','Clifford+CS+ω','qubit','cs','',
  'Blake’s presentation includes a separate scalar ω₈ and covers up to three qubits.');
groupFamily('bscs','Clifford+CS (ωH)','qubit');
groupFamily('realch','Real Clifford+CH','qubit');
groupFamily('tofhad','Toffoli+H','qubit','tofhad','',
  'The relation r_K splits K = H ⊗ H into two copies controlled on opposite values of the third qubit.');
groupFamily('integral','Integral','qubit','integralBase integral','',
  'The relation r_K splits K into two copies controlled on opposite values of the third qubit.');
groupFamily('fullreal','Real','qubit');
groupFamily('imaginary','Imaginary','qubit');
groupFamily('gaussian','Gaussian qubits','qubit','gaussian sqrtpifragments pikgaussian','rigdiscrete');
groupFamily('superg','Super-Gaussian','qubit');
groupFamily('comfort','Real stabilizer maps','qubit');

groupFamily('rev','Reversible circuits','bits');
groupFamily('mixedtoffoli','Controlled bit flips','bits','mixedtoffoli fengrefined fengancilla rigperm');
groupFamily('iwama','Boolean circuits','bits','lafont iwama');
groupFamily('cnotcat','CNOT+ancillas','bits');
groupFamily('tofcat','Toffoli+ancillas','bits');

groupFamily('prime','Odd-prime Clifford','qudits');
groupFamily('qutrit','Qutrit Clifford','qudits','li qutrit prime');
groupFamily('affine0','Affine qudits','qudits');
groupFamily('affine','Phase-affine qudits','qudits','affine affquadratic affcubic','',
  'At a fixed prime each degree retains the lower ones. For odd primes the linear and quadratic circuits are Clifford. The cubic extension can leave Clifford.');
groupFamily('polycontrol','Value-controlled qudits','qudits','polycontrol','controlbases');

groupFamily('exactqc','Unitary QC','angles','qcoriginal qcsimplified exactqc alternativeqc controlledonewire','qcwidth qceulerlimit signaturewidth',
  'In ordinary circuit syntax, no fixed bound on axiom width suffices.','#contrast/exactqc/alternativeqc');
groupFamily('projectiveqc','QC up to phase','angles','projectiveqc','qcwidth');
groupFamily('isometries','Isometries','angles','isometries thesisextensions','channeluniversal');
groupFamily('ancillak','Clean ancillas','angles','ancillak ancillabounded thesisextensions','',
  '','#contrast/ancillak/ancillabounded');
groupFamily('channelk','Quantum channels','angles','channelk channelbounded thesisextensions pikchannels','channeluniversal mixedtransfer measuredterms channelcontrol',
  '','#contrast/channelk/channelbounded');
groupFamily('allzx','Qubit ZX','angles','linearzx allzx','cutoff');

groupFamily('cqc','Controlled unitaries','control','cqc ccqc controlledprop rigunitary','controlbases',
  'The available structural operations determine which equations have to be stated explicitly.','#contrast/cqc/ccqc');
groupFamily('aqcclean','Controlled ancillas','control','aqcclean controlledprop','',
  'The ancilla rule moves preparation and release outside the control for any target width. The two sources label this rule (43) and (ca).');
groupFamily('rigcontrol','Binary control','control','rigcontrol','rigdiscrete controlbases','These structural laws describe the control operation itself. A specific gate alphabet requires its own equations.');
groupFamily('hqc','Generalised control','control','hqc','eqcdcontrol');
groupFamily('rigv','Controlled √X','control','','rigv');
groupFamily('rigmodal','Modal circuits','control');
groupFamily('pureqml','Coherent branching','control','pureqml','quantumcase');
groupFamily('pbscontrol','Coherent routing','control','pbscontrol','channelcontrol');
groupFamily('colouredpbs','Coloured PBS','control');

groupFamily('cvpassiveminimal','Passive optics','cv','cvpprs cvpassiveminimal cvheurtel','',
  '','#contrast/cvpassiveminimal/cvpprs');
groupFamily('cvvacuum','Vacuum optics','cv','cvvacuum cvheurtel');
groupFamily('cvfinitephoton','Finite photon sources','cv','cvfinitephoton cvheurtel');
groupFamily('cvgaussian','Gaussian optics','cv','cvgaussian cvzxgaussian cvonemode','cvclassical',
  '','#contrast/cvgaussian/cvzxgaussian');
groupFamily('cvlagrangian','Symplectic diagrams','cv');
groupFamily('cvdiscard','Symplectic discard','cv');
groupFamily('cvqpath','Path & QPath','cv','cvpaths cvqpath');
groupFamily('cvzwlifting','Fock-space diagrams','cv','','cvzwlifting cvfockapplications',
  'These results do not establish unrestricted completeness for Fock-space diagrams.');

const familyKey=key=>familyForRecord.get(key);
const familyName=key=>circuitFamilies.get(familyKey(key))?.name;
// A forest node can identify a particular presentation inside a shared family.
const familyResultsURL=(key,from='all',mode='')=>'#families/results/'+(from==='forest'?key:familyKey(key))+
  (from==='all'&&!mode?'':'?from='+from+(mode?'&layout='+mode:''));
function familyCount(id){
  const n=circuitFamilies.get(familyKey(id)).items.length;
  return n===0?'Partial results':n===1?'1 entry':n+' entries';
}

// Short claims for the comparison table. Sources shared by several families
// have one scoped row per family.
const familyScope={
  cnotcat:['Partial affine isomorphisms','Nine laws present partial affine isomorphisms over 𝔽₂. Equal partial maps have a derivation at all input and output widths.','Proposition C.26 · Theorem C.27'],
  tofcat:['Partial bijections','Seventeen laws present partial bijections between bit registers. Equality includes which inputs pass the tests.','Theorem 10.6'],
  lafont:['Linear circuits · CX, SWAP','Six relations present GL(n, 𝔽₂) at every width. Lafont uses swap and crossed addition, equivalent to SWAP and CX.','Theorem 6 · Figure 15'],
  iwama:['Boolean oracles · multiple controls','The journal reports completeness for its Boolean circuits. In the companion DAC model, gates may have multiple controls and auxiliary bits must start and finish at 0.'],
  comfort:['CNOT, H, √2 and computational ancillas','Inverse translations with angle-free ZX give completeness for pure real stabilizer maps.','Theorem 5.10'],
  selinger:['Adjacent CZ · 15 relations','Complete at all widths, including scalar equations.','Propositions 6.3 and 7.1'],
  stabilizer:['Adjacent CZ · 16 relations','Complete at all widths. Appendix A gives an alternative list.','Proposition 5.7'],
  bst:['Two-qubit CZ · 20 relations','Complete on two qubits with H, S, T, CZ and the scalar ω₈. The 20 relations include two structural laws.','Theorem 2.1'],
  acr:['ω₈, X, T, CX · 13 rules','Complete at all widths with structural permutations. The normal form is unique.','Propositions 5.5 and 6.4'],
  dyadic:['Dyadic extension · CX, Rₖ, X, ζ','For k ≥ 2, set ζ = exp(2πi/2ᵏ) and Rₖ = diag(1,ζ). With X and scalar ζ, the rules are complete at all widths with structural permutations and no ancillas.','Theorem 1.1'],
  exactqc:['QC · 10 rules · three-angle Euler','H, CX, P(θ) and the scalar exp(iθ), θ ∈ ℝ. Ten independent schemata are complete at every width. One schema has unbounded width.'],
  alternativeqc:['QC′ · 10 rules · two-angle Euler','QC′ has the same gates. Phase addition and a two-angle, one-qubit Euler rule replace two QC axioms. The list is independent and gives completeness at every width.'],
  qcsimplified:['Simplified QC · 11 rules','The 11 rules derive the original 18 at all widths and use eight output angles in the final decomposition.'],
  qcoriginal:['Original QC · 18 rules','Complete at all widths via a single-photon encoding.'],
  controlledonewire:['Common controls','Complete for one target under n shared controls for every n ≥ 0.'],
  projectiveqc:['Phase-free QC','Eight independent schemata are complete at all widths up to global phase. Axiom width remains unbounded.'],
  isometries:['Initialisation · 13 rules','Complete for isometries, allowing more outputs than inputs. The language adds preparation of |0⟩.'],
  ancillak:['Clean release · K² · 14 rules','The controlled-rotation rule K∗ allows any width of at least two. Its two-wire instance K² suffices here. The isometry presentation uses at most three wires per equation.'],
  ancillabounded:['QC and QC′ · 12 rules each','Both extensions are complete with at most three wires per equation.'],
  channelbounded:['QC · 14 rules / QC′ · 13 rules','Both presentations are complete for channels. Each equation uses at most three wires.'],
  channelk:['Discard · K² · 15 rules','The controlled-rotation rule K∗ allows any width of at least two. Its two-wire instance K² suffices here. The equations are complete for equality of the resulting qubit channels.'],
  linearzx:['Linear symbolic angles','Complete for universally valid identities with integer-linear combinations of variables and constants in multiples of π/4.'],
  allzx:['Arbitrary fixed angles','The extra trigonometric axiom gives completeness for pure qubit ZX diagrams at arbitrary angles.'],
  cqc:['CQC · structural control','P(θ) and CX are derived. Nine local equations on at most three wires give completeness at every width.'],
  ccqc:['CCQC · structural conjugation','Five independent local equation families suffice when conjugation is structural.'],
  aqcclean:['Clean controlled circuits','Complete for the clean isometry fragment, including the unbounded ancilla rule (43).'],
  rigunitary:['Binary controls and phases','H, Z(θ), scalar phases and binary control with X = HZ(π)H. The gate equations identify a controlled scalar with Z(θ). Together with the structural laws they present all qubit unitaries.'],
  rigcontrol:['Control of an involution-based theory','Eight laws describe binary control on objects of size 2ⁿ in the rig completion where x swaps the summands of 1 ⊕ 1.'],
  polycontrol:['Controls on a chosen basis value','Complete for exact unitary equality at all widths in each fixed dimension d ≥ 2.'],
  rigmodal:['X and J over 𝔽₂','Complete for GL(2ⁿ, 𝔽₂). Three single-wire relations and one two-wire relation supplement the eight control laws.'],
  mixedtoffoli:['Original · 5 rules','Five schemata are complete at all widths for mixed-polarity Toffoli circuits. A fixed Hamiltonian path determines the canonical form. Rule 5 changes control polarities and has unbounded length.'],
  rigperm:['Nested controls on X','All widths. The binary control laws and involutivity of X present all bit permutations.'],
  realch:['H, Z, CZ, CH','With the corrected controls and distinct indices, the equations are complete at all widths with structural wire permutations and no ancillas. One family is indexed by n ≥ 5.'],
  hqc:['Powers and control products','Complete for exact unitary equality with real powers and generalised control at every width.'],
  pureqml:['Pure QML','Complete for equality of the resulting isometries when the terms have the same input context and result type.'],
  pbscontrol:['PBS diagrams','Ten independent schemata are complete for equality of the output path, polarisation and data matrix for each input route.'],
  colouredpbs:['Oracle-labelled paths','Seventeen equation families suffice for equality of output positions, polarisations and accumulated monoid labels. Family independence requires a nontrivial monoid.'],
  cvgaussian:['Gaussian relations · GSA⁺','Complete for positive complex affine Lagrangian relations, including ideal quadrature states.'],
  cvzxgaussian:['Multimode Gaussian ZX','Complete for any finite number of modes in the Gaussian fragment.'],
  cvonemode:['One-mode ZX chains','Complete up to phase for unary Gaussian unitary chains. After moving displacements to the edge, the quadratic core has at most four spiders.'],
  cvpassiveminimal:['Structural swaps · LOₚₚ · 5 rules','Five independent schemata are complete for passive single-photon interferometers.'],
  cvpprs:['Ordered modes · LOₚₚ','Adjacent beam splitters and phase shifters reduce to a unique triangular form for each transfer matrix.'],
  cvvacuum:['LOᵥ · 18 rules','Eighteen schemata suffice for equality of polarised single-photon maps with vacuum boundaries.'],
  cvfinitephoton:['LO𝒻ᵢ · 15 rules','Complete for exact Fock-space maps with finite-support sources and effects.'],
  cvlagrangian:['Symplectic algebra','Complete for affine Lagrangian relations, including the empty relation.'],
  cvdiscard:['Symplectic algebra with discard','Complete for affine coisotropic relations. In the linear fragment set affine labels to zero and omit the empty-relation scalar.'],
  cvpaths:['Path · Mode matrices','Complete for equality of arbitrary complex matrices. Parallel composition is direct sum.','Proposition 2.4'],
  cvqpath:['QPath · Closed experiments','Complete for exact complex amplitudes of closed number-state experiments. Equality of probabilities alone is weaker.']
};
const scopedFamilySource={
  isometries:['IQC · 12 rules','IQC adds |0⟩ preparation and two laws. It is complete for exact isometries and retains an unbounded schema.','Theorem 4.13 · Figure 10'],
  ancillak:['AQC · 13 rules','Clean temporary wires give a bounded presentation for the isometric fragment.','Theorem 4.25 · Figure 12'],
  channelk:['DQC · 14 rules','Adding discard gives a complete theory of quantum channels.','Theorem 4.36 · Figure 13'],
  cqc:['Controlled PROPs · CQC and CCQC','Nine relations suffice with structural control. With structural conjugation, five suffice on at most two wires.','Theorem 6.14 · Corollary 6.15'],
  aqcclean:['Controlled PROPs · ACQC and ACCQC','For isometries, ACQC has 13 schemata including (ca) of unbounded width. With structural conjugation, ACCQC is complete with eight schemata on at most two wires.','Theorem 7.7 · Corollary 7.8'],
  cvpassiveminimal:['Thesis · 5 rules','Complete for passive single-photon networks.','Theorems III.8–9'],
  cvvacuum:['Thesis · 19 numbered rules','The thesis gives 19 equations complete for polarised single-photon maps with vacuum boundaries. It separates the final decomposition into (A.18) and (A.19).','Theorem III.56'],
  cvfinitephoton:['Thesis · 16 rules','The thesis uses separate zero-phase and zero-angle beam splitter rules for finite-support sources and detectors.','Theorem III.82']
};
// The illustrated catalogue names the two phase signatures separately.
// Preserve the older links to the width map, source or fragment as well.
function familyEdition(key){
  const k=({cxr:'dyadic',dyadic:'dyadicx',affine0:'affcore',affine:'afflinear'})[key]||key;
  const entry=byPresentation.get(k);
  return entry?.kind==='edition'?entry:null;
}
function familyEntry(group,key){
  const id=group.id;
  // The same proof language can apply to several distinct gate sets.
  const program=widthPrograms.find(m=>m.id===(key==='sqrtpifragments'?'sqrtpi'+id:key));
  if(program){
    const {paper,theory,variant:label,theorem,page}=program;
    const claim={
      sqrtpiqubit:'All widths. Proofs may use direct sums and tensor products.',
      sqrtpict:'At most two qubits. Proofs may use direct sums and tensor products.',
      sqrtpigaussian:'Gaussian Clifford+T at all widths. Proofs may use direct sums and tensor products.',
      pikgaussian:'At all widths, Π₂ allows permutations, tensor products and direct sums. The equations suffice without auxiliary blocks.',
      pik:'At all widths, Π₃ allows permutations, tensor products, direct sums and auxiliary qubits in the proof. A derivation may establish f ⊕ a = g ⊕ b.',
      cyclotomic:'At every width and precision k ≥ 3, the three equations and the laws of reversible computation suffice with auxiliary blocks.',
      pikchannels:'Preparation, discard, measurement and classical control extend Πₖ. Completeness concerns channel equality. Embedded unitaries agree up to global phase and auxiliary blocks.'
    }[program.id];
    return {paper,href:theoryURL(theoryById(theory)),label,claim,theorem,page,program};
  }
  if(key==='fengrefined')return {paper:key,href:'#papers/'+key,label:'Refined · 5 rules · Rule 8 replaces Rule 5',
    claim:'Without ancillas or garbage, five rules are complete at every width. Refined Rule 5 is the original Rule 8. It applies X to each negative control before and after the positive-control gate.',theorem:'Theorem 1',page:6};
  if(key==='fengancilla')return {paper:'fengrefined',href:'#presentation/fengancilla',label:'Fixed inputs and discarded outputs',
    claim:'With ancillary inputs fixed and garbage outputs ignored, the extended system RC⁺ is complete for equality of the Boolean function on primary outputs.',theorem:'Theorem 2',page:11};
  // Only the extended signature matches the archived proof keyed by integral.
  if(key==='integralBase')return {paper:'tofhad',href:'#fragment/integral',action:'Circuit & matrix',
    label:'X, CX, CCX, K',claim:'On three qubits X, CX, CCX and K = H⊗H generate W(E₈). Figure 4 presents this group on the expanded signature Σ_D with Z, CZ and swaps after correcting (33).',
    theorem:'Theorem 4.1 · Corollary 4.3',page:7};
  if(key==='integral')return {paper:'equa',href:'#fragment/integral',action:'Circuit & matrix',
    label:'X, CX, CCX, K, CCZ, NK',claim:'Adding CCZ and negatively controlled K gives Σ₁. On three qubits, Figures 4 and 7 with (33), (97) and (100) corrected and r_K added present O₈(ℤ[1/2]). Here NK applies K to wires 1 and 2 when wire 0 is 0.',
    theorem:'§5.1 · Repair of Amy, Ross and Wesley’s Theorem 5.2',page:13};
  if(key==='orderedQ'||key==='orderedR'){
    const real=key==='orderedR';
    const n=real?10:8;
    return {paper:'makary',label:'Ordered CZ · '+n+' rules',
      claim:(real?'−1, H, Z':'ω₈, H, S')+', adjacent CZ. Complete at all widths without ancillas.',
      minimum:'The minimum on ordered wires is '+n+' rules.',theorem:'Proposition 3.2 · Theorem 5.3',href:'#presentation/'+key};
  }
  const f=familyNodes.get(key),s=SETS.find(s=>s.id===key),t=theoryById(key);
  if(['affine','affquadratic','affcubic'].includes(key)){
    const ed=familyEdition(key);
    const heading={affine:'Linear',affquadratic:'Quadratic',affcubic:'Cubic'}[key];
    const degree={
      affine:'Affine gates plus ω and Z. Complete at all widths for phase exponents of degree ≤ 1 at every prime p. The 13 schemata include the affine rules.',
      affquadratic:'Add S to the linear fragment. The 20 schemata are complete at all widths through degree 2 for odd primes p.',
      affcubic:'Add T to the quadratic fragment. The 32 schemata are complete at all widths through degree 3 for primes p ≥ 5.'
    };
    return {paper:ed.paper,label:heading+' · '+ed.rows.length+' schemata',claim:degree[key],theorem:'Theorem 2 · Figure '+ed.figure,
      href:f?.href||ed.href,action:key==='affine'?'By width':'View rules'};
  }
  const base={href:f.href,action:'Details'};
  if(s){
    const specialised=id==='qutrit'&&key==='prime';
    const width=s.complete===Infinity?'Complete at all widths':('Complete up to '+s.complete+(key==='rev'?' bits':' qubits'));
    const conventions={
      li:'The derived swap carries a minus sign.',
      prime:'Each rule uses at most three wires. Equality includes global phase.',
      rev:'No ancillary wires. The paper leaves larger widths open.',
      qutrit:'The corrected Euler scalar in (E) is ω₁₂.',
      ct:'The paper leaves independence of the full two-qubit list open.'
    };
    const minimal={
      qubit:'Independent with structural swaps.',real:'Independent with structural swaps.',
      cnot:'Independent with structural swaps.',qutrit:'Independent for one and two qutrits with structural swaps.',
      ct:'Independent on one qubit with structural swaps.',cs:'Independent through two qubits with structural swaps.'
    }[key];
    return {...base,paper:s.paper,theorem:s.paper==='blake'?'Theorems 22 and 37':theoremOf(s)[1],label:(specialised?'p = 3 · ':'')+s.gates+' · '+RULES[key].length+' rules',claim:width+'.',
      note:conventions[key],minimal,
      minimum:isMak(s)?'Minimum size with structural swaps.':key==='cnot'?'The dyadic bound at k = 3 gives the matching minimum.':'',
      action:'View rules'};
  }
  const scoped=['thesisextensions','controlledprop','cvheurtel'].includes(key);
  if(scoped||Object.hasOwn(familyScope,key)){
    const [label,claim,theorem]=scoped?scopedFamilySource[id]:familyScope[key];
    return {...base,paper:t?.paper||key,label,claim,note:key==='rigmodal'?modalBits.group:'',
      minimum:key==='dyadic'?'The minimum is k + 8 equations. At k = 3 this is 11, attained by Blake’s rules.':'',theorem:theorem||t?.theorem,action:t?'Theorem':'Source record'};
  }
  if(key==='affine0')return {...base,paper:'affine',theorem:'Theorem 1 · Figure 1',label:'Affine · 8 schemata',claim:'Eight schemata are complete for reversible affine maps at every width and every prime p.'};
  if(key==='tofhad'||key==='bscs'){
    const claim=key==='tofhad'?
      'On three qubits, seven further laws extend the corrected paired-Hadamard presentation, including r_K, to a complete presentation for Toffoli+H. Figure 6 treats widths 1–2 separately and marks larger widths open.':
      'K = ω₈⁻¹H, so iK = ω₈H. The 17 relation families for i, K, S and adjacent CS are complete on three qubits. Figure 6 lists widths one and two separately and marks larger widths open.';
    return {...base,paper:key,label:familyEdition(key).gates+(key==='bscs'?' · 17 schemata':''),claim,theorem:key==='tofhad'?'Theorem 6.3':'Theorem 3.1',action:'By width'};
  }
  if(f.href.startsWith('#map/')){
    const m=LANDSCAPE.find(m=>m.id===key);
    return {...base,paper:m.paper,theorem:m.theorem,label:f.gates,claim:f.circuit||m.detail,action:'By width'};
  }
  if(key==='cxr'||key==='cxt')return {...base,paper:f.paper,theorem:f.theorem,label:f.gates+(key==='cxt'?' · 8 rules':''),
    minimum:key==='cxr'?'The minimum is k + 4 equations. For CX and T this gives 7.':'',
    claim:key==='cxr'?'Complete at all widths for each integer k ≥ 2.':'Eight equations suffice for CX and T (k = 3).'};
  if(f.paper)return {...base,paper:f.paper,theorem:f.theorem,label:f.gates,claim:f.result};
  if(f.kind==='paper')return {...base,paper:key,label:f.gates,claim:PAPERS[key].scope,action:'Source record'};
  return {...base,paper:'equa',theorem:'Figure 6',label:f.gates,claim:f.circuit,action:'Circuit & matrix'};
}


// The scope of a proof can be narrower than the accompanying discussion.
const familyClaimEnds={
  stabilizer:'Complete at all widths.',acr:'with structural permutations.',
  realch:'no ancillas.',integral:'present O₈(ℤ[1/2]).',affine:'at every prime p.',
  tofhad:'for Toffoli+H.',bscs:'complete on three qubits.',exactqc:'complete at every width.',
  projectiveqc:'up to global phase.',isometries:'more outputs than inputs.',
  pbscontrol:'each input route.',colouredpbs:'accumulated monoid labels.',
  cvfinitephoton:'sources and effects.',cvonemode:'unitary chains.',
  cvlagrangian:'including the empty relation.',cvdiscard:'affine coisotropic relations.',
  cvpaths:'arbitrary complex matrices.',cvqpath:'closed number-state experiments.',
  channelbounded:'complete for channels.',rigmodal:'GL(2ⁿ, 𝔽₂).',cvgaussian:'ideal quadrature states.',
  cvzxgaussian:'in the Gaussian fragment.','cvheurtel-cvvacuum':'with vacuum boundaries.'
};
function familyRow(g,key,group){
  const row=familyEntry(g,key),p=PAPERS[row.paper],ed=familyEdition(key==='cvheurtel'?key+'-'+g.id:key);
  const survey=familyDefinitions.survey(key,row.href);
  if(survey)return survey;
  const matching=group?.sets.find(s=>s.id===(ed?.id||key)&&s.paper===row.paper);
  const primary=ed?.href||row.href;
  const title=key==='cvfinitephoton'||key==='cvgaussian'?synthesisGuide.line(
    row.label.replace('LO𝒻ᵢ','$LO_{fi}$').replace('GSA⁺','$GSA^+$')):esc(row.label);
  const pi=row.program?.generators&&g.items.length>1?row.program:null;
  const signature=pi?(key==='pikchannels'?'':'<span class="pi-signature"><b>Circuit gates</b> '+esc(pi.gates)+'</span>')+
    '<span class="pi-signature"><b>Generators</b> '+esc(pi.generators)+'</span>':'';
  const label=(primary==='#papers/'+row.paper?title:`<a href="${primary}">${title}</a>`)+signature;
  const extra=ed&&row.href!==primary&&!row.href.startsWith('#papers/')?
    `<a class="fr-alt" href="${row.href}">${esc(row.action)} →</a>`:'';
  const widthSource=key==='tofhad'||key==='bscs'?'<small>'+refLink('equa',12,PAPERS.equa.short+' · Figure 6 ↗')+'</small>':'';
  const where=row.page?refLink(row.paper,row.page,row.theorem+' ↗'):esc(row.theorem||'');
  // A paper can prove several different statements. Keep their proof records separate.
  const proofKey=['thesisextensions','controlledprop','cvheurtel'].includes(key)?key+'-'+g.id:key;
  const proof=proofStatus.mark(proofKey,'complete',0,true);
  const detail=matching?'<a href="#papers/'+row.paper+'/'+matching.id+'">'+esc(row.theorem||'Result')+'</a>':'';
  const locator=detail&&!row.page?detail:where;
  const size=matching&&matching.rows.length&&!/\b\d+ (?:rules|relations|schemata)\b/.test(row.label)
    ? '<a class="fr-alt" href="'+matching.href+'">'+matching.rows.length+(matching.paper==='makary'?' rules':' diagrams')+' →</a>':'';
  const statement=esc(row.claim).replace('K∗',()=>synthesisGuide.formula('K^{∗}'));
  const claim=proofStatus.after(statement,proof,familyClaimEnds[proofKey]);
  const facts=[claim];
  for(const kind of ['minimal','minimum']){
    if(row[kind])facts.push(esc(row[kind])+proofStatus.mark(proofKey,kind,0,true));
  }
  if(row.note)facts.push(esc(row.note));
  const convention=g.id==='qutrit'?familyDefinitions.conventions(key):'';
  const content=convention+facts.map(text=>'<span class="pv-fact">'+text+'</span>').join('');
  const source=`<a href="#papers/${row.paper}${row.page&&matching?'/'+matching.id:''}">${esc(p.short)} · ${esc(citationYear(p))}</a>${locator?'<small>'+locator+'</small>':''}${widthSource}`;
  // A signature already shown above the result needs only a descriptive link.
  const heading=['prime','rev','cs'].includes(key)?RULES[key].length+' rules':({
    realch:'Real Clifford with controlled H',
    comfort:'Real stabilizer presentation',tofhad:'Toffoli and Hadamard presentation',
    rigmodal:'Modal circuit presentation'})[key];
  const singleLabel=heading?`<a href="${primary}">${heading}</a>`:label;
  if(g.items.length===1)return `<section class="fr-single">
    <${group?'h3':'h2'}>${singleLabel}${size}</${group?'h3':'h2'}><p>${content}</p>
    <div class="fr-source">${source}${extra}</div></section>`;
  return `<tr><th scope="row">${label}${size}${extra}</th>
    <td>${content}</td><td class="fr-source">${source}</td></tr>`;
}
const noteKinds={rigv:'Theorem 27 and discussion',cvzwlifting:'Lifting theorem',cvfockapplications:'Applications'};
function familyNote(k){
  const f=familyNodes.get(k),t=theoryById(k),p=PAPERS[t?.paper||k];
  const ed=familyEdition(k);
  const text=resultNotes[k]?.[0]||t?.result||p.scope;
  return `<li><div><strong>${esc(noteKinds[k])}</strong> · ${esc(p.short)} ${citationYear(p)}</div>
    <a href="${f.href}">${esc(f.name)} →</a><p>${esc(text)}</p>${ed?'<a href="'+ed.href+'">Presentation →</a>':''}</li>`;
}
// The counts come from the published blocks, not from matches between pictures.
// Blake, Definition 14 and Figs. 1, 3–5. The arrows refer to rule additions.
function phaseHierarchy(){
  const nodes=affineArt.map(({id,rules,ruleGroups},i)=>{
    const name=ruleGroups[0].title,added=ruleGroups[0].rules.length;
    return `<li>${i?'<span class="phase-add" aria-label="Add '+added+' rules">+'+added+'</span>':''}
      <a href="#presentation/${id}">${esc(name)} · ${rules.length} rules</a></li>`;
  }).join('');
  return `<figure class="phase-chain">
    <ol aria-label="Rule sets from affine to cubic">${nodes}</ol>
    <figcaption>All four layers for prime <i>d</i> &gt; 3.<br>${refLink('affine',8,'Blake · Def. 14 ↗')}</figcaption></figure>`;
}
function presentationObservation(id){
  if(id!=='qubit'&&id!=='real')return '';
  const count=id==='real'?'ten':'eight';
  return `<section class="fr-observation">
    <h3>Observation</h3>
    <p>Can a <em>minimal</em> presentation have more rules than the <em>minimum</em>?
    Every one of ${refLink('blake',15,'Blake’s '+count+' rules')} is indispensable in that list.
    Yet ${refLink('makary',12,'Makary proves that seven suffice')} for the same family, even with CX.
    Both results allow structural swaps, keep exact phases and use no ancillas.</p>
    </section>`;
}

function familyReferences(id,selected,open=false){
  function citation({key,title,label,url,where,scope}){
    const detail=[scope,where].filter(Boolean).map(esc).join(' · ');
    const pinpoint=where?' · <a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(label)+' · '+detail+'">'+detail+' ↗</a>':'';
    return '<li><a class="fr-title" href="#papers/'+key+'">'+esc(title)+'</a>'+
      '<div class="fr-byline">'+esc(label)+pinpoint+'</div></li>';
  }
  const groups=familySources.grouped(id,selected).map(([name,papers])=>
    '<section><h2>'+esc(name)+'</h2><ul role="list">'+papers.map(citation).join('')+'</ul></section>');
  return '<details class="fr-cite"'+(open?' open':'')+'><summary>'+familySources.referenceLabel(id)+
    '</summary>'+groups.join('')+'</details>';
}

// These references change the signature, semantics or allowed intermediate
// diagrams. Keep them separate from completeness for the selected calculus.
function familyReading(id){
  const works={
    iwama:[
      ['1304.5916',4,'Sakashita · §§3–4','Six directed CNOTs on exactly three wires. The draft reports 114 reductions and 168 normal forms.']
    ],
    qubit:[
      ['1310.7932',4,'Ranchin and Coecke · §§IV–V','Stabilizer circuits with preparation and postselection, ignoring overall scalars.']
    ],
    ct:[
      ['1705.11151',5,'Jeandel, Perdrix and Vilmart · Theorem 1','ZX diagrams with π/4 phases. A proof may leave the Clifford+T circuit language.']
    ],
    prime:[
      ['2306.05204',12,'Qupit Stabiliser ZX · Theorems 18 and 21','Odd-prime stabilizer ZX and a layered Clifford decomposition. The 16 circuit rules use a different signature.']
    ],
    allzx:[
      ['1507.03854',9,'Backens · Theorems 14 and 16','Stabilizer ZX with exact scalars, including zero diagrams.'],
      ['1705.11151',5,'Jeandel, Perdrix and Vilmart · Theorem 1','The fragment with phases in multiples of π/4.'],
      ['1812.09114',5,'Vilmart · Theorem 1','An alternative universal presentation with an Euler rule.'],
      ['2608.14872',5,'Stoltz and Vilmart · Theorem 2.5 and §5','Two complete presentations with independent rules. Independence concerns each specified list.']
    ]
  }[id];
  if(!works)return '';
  return '<details class="fr-related"><summary>Related work</summary>'+works.map(([ref,page,label,note])=>
    '<p><a href="https://arxiv.org/pdf/'+ref+'#page='+page+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a> · '+esc(note)+'</p>'
  ).join('')+'</details>';
}

// Use a width cell only for a single presentation with a stated finite bound.
// All-width and multi-presentation results should not imply a chosen width.
function familyCompletenessURL(g,selected){
  if(g.items.length===1){
    const row=LANDSCAPE.find(m=>m.id===g.id);
    if(row&&mapChoices.includes(row.complete))return '#map/'+row.id+'/'+row.complete;
  }
  const focus=g.items.includes(selected)&&selected!==g.items[0]?'?result='+selected:'';
  return '#map/family/'+g.id+focus;
}

function familyItems(g,selected){
  // A scoped bookmark can prioritise a variant of the same publication.
  const items=g.items.includes(selected)?[selected,...g.items.filter(k=>k!==selected)]:g.items.slice();
  return items.sort((a,b)=>comparePaperKeys(familyEntry(g,a).paper,familyEntry(g,b).paper));
}

function familyLanding(id,directory=''){
  if(directory)return familyRules(id,directory);
  const g=circuitFamilies.get(id);
  const params=hashParams(),source=params.get('from'),layout=params.get('layout');
  const viewId=Object.hasOwn(allFamilyViews,source)&&Object.hasOwn(allFamilyViews[source].positions,id)?source:'all';
  const view=allFamilyViews[viewId];
  const forestLink=typeof familyForest!=='undefined'&&familyForest.returnLink(id,params);
  const backName=forestLink?forestLink.title:source==='tree'?'Family tree':viewId==='all'?'Full graph':view.title;
  let back='#families/'+viewId+'/'+id;
  if(forestLink)back=forestLink.url;
  else if(source==='tree')back='#families/tree/'+id;
  else if(layout==='full'&&viewId==='all')back+='?view=full';
  else if(layout==='groups'&&viewId==='fragments')back+='?view=groups';
  const selected=forestLink?.result;
  el.innerHTML=`<article class="sub research fr-page" data-topic="${g.topic}">
    <div class="fr-top"><a href="${back}">← ${esc(backName)}</a>
      <a class="fr-completeness" href="${familyCompletenessURL(g,selected)}">Completeness →</a>
    </div>
    <h1>${esc(g.name)}</h1>
    ${familyDefinitions.render(id)}
    ${familyReferences(id,selected,params.get('show')==='references')}
  </article>`;
}

function graphOpticalNote(){
  return sourceDisclosure('cvvacuum-cvgaussian',{
    summary:'Correction notes · Vacuum optics ↦ Gaussian optics',entries:[opticalPhaseNote]
  });
}

// Share the mathematical statements with the illustrated rules directory.
function familyStatements(g,group,selected,withDefinition=false){
  const id=g.id,items=familyItems(g,selected);
  const introSource=id==='exactqc'?refLink('minimal',8,'Theorem 4.5 ↗'):
    id==='ct'?refLink('bst',15,'§7 ↗'):id==='cs'?refLink('blake',12,'Theorem 22(5) ↗'):'';
  // Keep the fixed-gate survey separate from direct-sum derivations.
  const survey=id==='gaussian'?familyRow(g,id,group):'';
  const rows=items.filter(key=>!survey||key!==id).map(key=>familyRow(g,key,group)).join('');
  const showCompare=g.compare&&g.items.length>1&&(showTheoryComparisonLinks||!g.compare.startsWith('#contrast/'));
  const noteSource=k=>theoryById(k)?.paper||k;
  const noteKeys=g.notes.slice().sort((a,b)=>comparePaperKeys(noteSource(a),noteSource(b)));
  const notes=!rows&&noteKeys.length?'<ul class="fr-notes">'+noteKeys.map(familyNote).join('')+'</ul>':'';
  const table=g.items.length>1?`<table class="fr-table" aria-label="${esc(g.name)} completeness results">
      <thead><tr><th scope="col">Presentation</th><th scope="col">Completeness and scope</th><th scope="col">Source</th></tr></thead>
      <tbody>${rows}</tbody></table>`:rows||'<h2>Partial results</h2>'+notes;
  return `<div id="fr-results" tabindex="-1">
    ${withDefinition?familyDefinitions.render(id):''}
    ${withDefinition?'<h2>Completeness</h2>':''}
    ${g.intro?'<p class="fr-lede">'+esc(g.intro)+(introSource?' '+introSource:'')+'</p>':''}
    ${survey?survey+'<h2>Proofs with direct sums</h2><p>These proofs may leave the fixed gate set. In the Gaussian Clifford+T convention, K = ω⁻¹H and ωH = iK.</p>':''}
    ${g.items.length>1?proofStatus.legend('Formal verification'):''}
    ${id==='affine'?'<div class="phase-layout">'+phaseHierarchy()+table+'</div>':table}
    ${['integral','qutrit','rigv','iwama'].includes(id)?sourceDisclosure(id):''}
    ${id==='cvvacuum'||id==='cvgaussian'?graphOpticalNote():''}
    ${showCompare?`<div class="refs"><a href="${g.compare}">Compare presentations →</a></div>`: ''}
    ${id==='ct'?'<div class="refs"><a href="#families/results/cyclotomic">Compare Πₖ gate sets →</a><a href="#open/pik-cancellation">Can the auxiliary blocks be removed? →</a></div>':''}
    ${id==='gaussian'?'<div class="refs"><a href="#open/sqrt-pi">Full √Π completeness →</a><a href="#families/results/cyclotomic">Compare Πₖ gate sets →</a></div>':''}
    ${presentationObservation(id)}
    ${group?ruleFamilies.independence(group,true):''}
    ${familyReading(id)}
  </div>`;
}

function familyCompleteness(id){
  const g=circuitFamilies.get(id);
  const group=typeof ruleFamilies==='undefined'?null:ruleFamilies.sharedGroup(id);
  el.innerHTML=`<article class="sub research">
    ${paperPages.views('circuit')}
    <section class="fr-page fr-complete" data-topic="${g.topic}">
      <h2>${esc(g.name)}</h2>
      ${id==='cyclotomic'?familyDefinitions.program(id):''}
      ${familyStatements(g,group,hashParams().get('result'))}
    </section>
  </article>`;
}

function familyRules(id,directory){
  const g=circuitFamilies.get(id),group=ruleFamilies.sharedGroup(id);
  const diagrams=ruleFamilies.illustrations(group,true);
  const jump=diagrams?'<button class="textbtn" id="fr-jump" type="button" aria-controls="fr-results">Completeness ↓</button>':'';
  el.innerHTML=`<article class="sub research fr-page" data-topic="${g.topic}">
    <div class="fr-top"><a href="${esc(directory)}">← Circuit families</a>${jump}</div>
    <h1>${esc(g.name)}</h1>
    ${diagrams?'<div id="fr-rules" tabindex="-1">'+diagrams+'</div>':''}
    ${familyStatements(g,group,null,true)}
    <a class="fr-gallery" href="#rules/all">Browse all diagrams</a>
  </article>`;
  if(diagrams){
    $('#rf-diagrams').onclick=toggleRules;
    $('#fr-jump').onclick=()=>{
      const section=$('#fr-results');
      section.focus({preventScroll:true});
      section.scrollIntoView({block:'start'});
    };
  }
}

function familySubtitle(id){
  const papers=familySources.get(id).map(({key})=>PAPERS[key].short);
  if(papers.length===1)return papers[0];
  return [...new Set(papers.map(author=>author.split(/,| and | & | et al/)[0]))].join(' · ');
}
