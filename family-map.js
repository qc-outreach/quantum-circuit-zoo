'use strict';
// A single result can occur in several chapters. Use the same key here so
// opening a node always leads to the same theorem, rule set or source.
const mapOfFamilies = (() => {
  const subfamilies={
    affine0:{name:'Affine qudits',gates:'Prime dimensions · no phases',status:'All widths',paper:'affine',theorem:'Theorem 1',
      result:'For prime local dimension, the affine presentation is complete at arbitrary width. It describes reversible affine transformations of the basis labels. The phase-affine extension in Theorem 2 also permits diagonal phases.'},
    cxt:{name:'CNOT+T',gates:'CX, T · no X',status:'All widths',paper:'acr',theorem:'Remark 3.7',
      result:'Amy, Chen and Ross retain eight of their thirteen equations for CNOT and T alone. This is the k = 3 case of the dyadic family without X. Makary later proved that seven equations suffice and are necessary.'},
    cxr:{name:'CNOT+Rₖ',gates:'CX, Rₖ · k ≥ 2',status:'Minimum size',paper:'dyadic',theorem:'Theorem 1.1',
      result:'For Rₖ = diag(1, exp(2πi/2ᵏ)), the minimum number of equations for CNOT and Rₖ is k + 4 at each integer k ≥ 2. This assumes structural wire permutations, exact phases and no ancillas. Adding X and the matching scalar changes the minimum to k + 8.'}
  };
  for(const [id,f] of Object.entries(subfamilies))familyNodes.set(id,{...f,href:'#fragment/'+id,kind:'paper'});
  Object.assign(familyNodes.get('dyadic'),{name:'Dyadic CNOT-dihedral+X',gates:'CX, Rₖ, X, ζ'});
  familyNodes.set('cyclotomic',{name:'Clifford-cyclotomic',gates:'H, Rₖ, CZ',status:'k ≥ 3',kind:'fixed',
    paper:'freequantum',href:'#theory/pik',result:'At every dyadic precision k ≥ 3, the Πₖ proof allows auxiliary blocks.'});
  const extra=[
    ['affine0>affine','Adding the allowed diagonal phases preserves all prime-dimensional affine circuits.'],
    ['cxt>acr','Adjoin X to CNOT and T. The source also gives the restriction without X.'],
    ['cxr>dyadic','At the same phase level k, adjoin X and the scalar ζ. The minimum rises from k + 4 to k + 8 equations.'],
    ['cxt~cxr','The phase rotation Rₖ is T at k = 3. Neither of these two alphabets includes X.'],
    ['rev>integral','The Integral gate set contains X, CX and CCX and adds H ⊗ H.'],
    ['makreal>realch','Both use H, Z and CZ. The larger gate alphabet also contains CH.'],
    ['affine>polycontrol','Fix the same prime d. The value-controlled language represents all unitaries at that local dimension.'],
    ['exactqc>polycontrol','At d = 2 a control on 1 turns a scalar phase into P(θ). The Hadamard and P(π) give X, and controlling X gives CX.'],
    ['gaussian~rigdiscrete','The rig proof allows intermediate operations outside the fixed Gaussian gate set. It does not settle completeness within that set.'],
    ['ct:linearzx','Clifford+T circuits translate into qubit ZX diagrams with π/4 constants. A ZX derivation may leave circuit syntax.']
  ];
  const pairs=new Map();
  function add(a,b,type,why){
    const key=[a,b].sort().join('/');
    const prior=pairs.get(key);
    if(prior){
      if(prior.type!==type||(type!=='comparison'&&prior.a!==a))throw new Error('Conflicting family links for '+key);
      if(!prior.why.startsWith('Every ancilla-free'))return;
    }
    pairs.set(key,{a,b,type,why});
  }
  for(const view of Object.values(familyViews)){
    for(const {a,b,type,why} of view.edges)add(a,b,type,why);
  }
  for(const [pair,why] of extra){
    const {a,b,type}=parseRelation(pair);
    add(a,b,type,why);
  }

  // A sparse selection of relations keeps the overview legible. Retain all
  // source-level links below the appropriate family result tables.
  const grid=[
    'bscs gaussian superg qubit rev tofcat',
    'cs integral tofhad real iwama cnotcat',
    'imaginary ct fullreal realch comfort mixedtoffoli',
    'cnot allzx isometries rigv rigmodal pureqml',
    'cxr channelk ancillak aqcclean rigcontrol pbscontrol',
    'cvqpath projectiveqc exactqc cqc hqc colouredpbs',
    'cvdiscard cvvacuum cvpassiveminimal polycontrol prime qutrit',
    'cvlagrangian cvgaussian cvzwlifting cvfinitephoton affine affine0'
  ];
  const topic=id=>circuitFamilies.get(id).topic;
  const chosen=[
    'integral>imaginary integral>tofhad integral>gaussian real>qubit tofhad>fullreal tofhad>superg gaussian>superg realch>fullreal real>tofhad gaussian>bscs superg>cs bscs>cs cs>ct qubit>superg imaginary>ct fullreal>ct cnot>ct',
    'cxr>cnot rev>integral real>realch rev>mixedtoffoli',
    'cnotcat:comfort real:comfort cnotcat>tofcat iwama~cnotcat iwama~rev rev:tofcat',
    'ct>cyclotomic cyclotomic>exactqc ct>exactqc ct:allzx exactqc↠projectiveqc exactqc:cqc exactqc>polycontrol exactqc>ancillak projectiveqc>channelk isometries>ancillak isometries:channelk',
    'cqc>aqcclean aqcclean~isometries cqc:hqc cqc~rigcontrol rigcontrol~mixedtoffoli rigcontrol~rigmodal rigmodal~rigv mixedtoffoli~pureqml pureqml~pbscontrol pbscontrol~colouredpbs cqc:polycontrol',
    'affine0>affine affine>polycontrol prime>polycontrol prime~qutrit prime~affine',
    'polycontrol:cvpassiveminimal exactqc:cvpassiveminimal cvpassiveminimal:cvfinitephoton cvpassiveminimal>cvvacuum cvvacuum:cvgaussian cvvacuum:cvqpath cvlagrangian>cvgaussian cvlagrangian>cvdiscard cvzwlifting~cvfinitephoton'
  ];
  const scopes={'cxr>cnot':'k = 3','cnot>ct':'k = 3','exactqc>polycontrol':'d = 2','cqc:polycontrol':'d = 2','prime~qutrit':'p = 3'};
  const explanations={
    'ct>cyclotomic':'At k = 3 the phase gate is T. For every higher k, squaring Rₖ gives Rₖ₋₁. In particular two √T gates give T.',
    'cyclotomic>exactqc':'Choose the angle 2π / 2ᵏ for Rₖ. Conjugate the target of CX by H to obtain CZ.',
    'integral>imaginary':'Use the base Integral gates. F² = iH converts Z-type gates to X-type gates by conjugation. Two copies give −H⊗H, and F⁴ supplies the minus sign.',
    'integral>tofhad':'Implement K = H⊗H with two single Hadamards. On three qubits the base group W(E₈) precedes the repaired extension with CCZ and negatively controlled K.',
    'integral>gaussian':'Let W = ωH. Conjugation by W exchanges X and Z on the target. For the base Integral gate K, use −i(W⊗W) = H⊗H since W² = iI.',
    'tofhad>fullreal':'Conjugate Z, CZ and CCZ by H on the target to get X, CX and CCX. The Real family also includes CH.',
    'tofhad>superg':'Use Z = S². Conjugate Z, CZ and CCZ by H on their targets to obtain X, CX and CCX.',
    'gaussian>superg':'Ordinary H and S give (HS)³ = ωI on a positive width. This supplies the phase in ωH exactly.',
    'realch>fullreal':'The Real gate set keeps H, Z, CZ and CH and adds CCZ.',
    'real>tofhad':'Conjugating X and CX by H on the target gives Z and CZ. The sign follows from (XZ)² = −I on a positive width.',
    'gaussian>bscs':'CS² = CZ. Conjugation by ωH on the target gives CX. Applying CS on (a,b), (a,c) and CS† on (a,b ⊕ c) gives CCZ after undoing the parity.',
    'superg>cs':'CS² gives CZ. Apply CS to (a,b) and (a,c), then CS† to (a,b ⊕ c). Undo the parity computation to leave exactly the CCZ sign.',
    'bscs>cs':'With ordinary H and a free scalar ω we can form ωH = iK, where K = ω⁻¹H. The scaled presentation has i but no free ω, whose value lies outside ℤ[1/2,i].',
    'cs>ct':'S = T² and (HS)³ = ωI. Use T on both bits and T† on their parity, then undo the parity computation. The net phase is i raised to ab, giving CS.',
    'qubit>superg':'Adjoin CCZ to H, S and CZ. Conjugate the target by H to exchange CZ with CX.',
    'imaginary>ct':'Let B = SHTHS†. Then BZB† = H and F = ωBSB†, where S = T² and (HS)³ = ωI. The remaining gates Z, CZ and CCZ are also exact.',
    'fullreal>ct':'For B = SHTHS† we have BZB† = H. Conjugating CZ by B on the target gives CH. Parity phases give CCZ.',
    'superg>ct':'T² gives S. Parity phases implement CS and then CCZ with no extra wires.',
    'cxr>cnot':'At k = 3, Rₖ is T. Adding X gives the displayed CNOT-dihedral gates. The linked presentations also cover the matching dyadic extension for each k ≥ 2.',
    'rev>integral':'A total bit permutation acts unitarily on basis states. The base Integral gate set keeps X, CX and CCX and adds H⊗H.',
    'iwama~cnotcat':'Both contain the linear fragment generated by CX and SWAP. Preparing and testing bits gives partial affine isomorphisms. A nonlinear Boolean oracle need not be affine.',
    'iwama~rev':'Both implement every invertible linear bit map using CX and swaps. General Boolean oracles can also use more controls and workspace.',
    'cnotcat:comfort':'Use CX, preparation and testing of 1 in the real stabilizer language. A failed test sends the corresponding basis vector to zero.',
    'real:comfort':'Write CZ as CX conjugated by H on the target, and obtain X from a CX controlled by a prepared 1. Then Z = HXH. The stabilizer language also allows tests and the scalar √2.',
    'isometries:channelk':'For an isometry V and an environment E, take ρ ↦ Tr_E(VρV†). V and −V give the same channel.',
    'exactqc>isometries':'A unitary is an isometry with equal input and output widths. Preparing fresh wires allows the output width to grow.',
    'exactqc>ancillak':'A unitary circuit needs no temporary wires. The clean-ancilla language also allows a wire to be prepared in |0⟩ and released after it returns to |0⟩.',
    'aqcclean~isometries':'Both describe isometries with fresh |0⟩ inputs. The controlled language also permits clean release and control of equal-width subcircuits.',
    'mixedtoffoli~pureqml':'A reversible bit permutation acts on basis states in pure QML. Its linear extension preserves inner products and hence defines an isometry.',
    'exactqc:cvpassiveminimal':'Encode the whole n-qubit register as one photon in 2ⁿ modes. Separate dual-rail qubits use n photons in 2n modes. Parallel optical maps combine by direct sum.',
    'cvvacuum:cvgaussian':'Use two polarisation modes per port. An optical phase rotates each phase plane. This corrects the shear printed in §5.6, which fails to return to the identity at 2π. GSA⁺ ignores nonzero process scalars.',
    'cvvacuum:cvqpath':'Represent the single-photon contraction by its complex mode matrix in Path. The QPath result for closed experiments has a different scope.',
    'cvlagrangian>cvgaussian':'Over real phase space, GSA⁺ retains the symplectic generators and adds the Gaussian vacuum. Nonzero scalar factors are ignored.',
    'cvlagrangian>cvdiscard':'Adjoin discard to the symplectic generators. Every affine Lagrangian relation is coisotropic.',
    'cvzwlifting~cvfinitephoton':'Both describe finite sums of number states and their effects. The truncation criterion for ZW∞ does not impose a fixed photon cutoff on open optical modes.',
    'affine0>affine':'At fixed prime p, affine gates have zero phase polynomial. Add linear phases at every prime, quadratic phases for odd p and cubic phases for p ≥ 5.',
    'affine>polycontrol':'Set d = p. Value controls implement every unitary. The source allows linear phases at every prime, quadratic phases for odd p and cubic phases for p ≥ 5.',
    'exactqc>polycontrol':'At d = 2 a control on 1 turns a scalar phase into P(θ). Then X = HP(π)H and controlling X gives CX. Both languages express all qubit unitaries.',
    'ct:allzx':'A Clifford+T circuit translates to qubit ZX with π/4 constants. A derivation may pass through non-circuit diagrams.',
    'cqc:polycontrol':'At d = 2 use the two-level Hadamard, retain scalar phases and choose control value 1 for every controlled circuit.',
    'cqc~rigcontrol':'In both settings positive control acts by I ⊕ U. For qubit unitaries the controlled scalar exp(iθ) gives the phase gate P(θ).',
    'rigcontrol~mixedtoffoli':'Take the involution to be X and nest controls on 0 or 1. This gives a bit flip with any specified pattern of controls.',
    'rigcontrol~rigmodal':'The binary control laws also hold for invertible matrices over 𝔽₂. The modal presentation adds equations for X and J.',
    'rigmodal~rigv':'Both implement controlled permutations of basis labels. The modal generators include X, while the complex gate V satisfies V² = X.',
    'pureqml~pbscontrol':'For a retained binary guard and unitary branches, both models realise the block matrix U₀ ⊕ U₁. In routing, the two paths select the branches.',
    'pbscontrol~colouredpbs':'On wires carrying both polarisations, choose the monoid of complex matrices under multiplication. The accumulated label is the data matrix along each route.',
    'prime~qutrit':'At p = 3 the odd-prime rules give a qutrit Clifford presentation. Other qutrit presentations choose different Fourier phases and scalar groups.',
    'prime~affine':'At an odd prime the linear and quadratic phase-affine gates are Clifford. For p ≥ 5 the cubic T sends X to XS, which is not a Pauli.',
    'qubit>ct':'The Clifford generators are available using S = T² and Hadamards to exchange CX with CZ.',
    'rev>tofhad':'Toffoli+H adds H to X, CX and CCX.',
    'tofhad>ct':'The Toffoli gate has an exact Clifford+T implementation.',
    'realch~mixedtoffoli':'Both implement X and CX. Conjugate Z and CZ by H on the target. A controlled Hadamard can create superpositions, unlike a bit permutation.'
  };
  const lookup=(pair)=>{
    const {a,b,type}=parseRelation(pair);
    const old=[...pairs.values()].find(e=>e.type===type&&(
      (familyKey(e.a)===a&&familyKey(e.b)===b)||(type==='comparison'&&familyKey(e.a)===b&&familyKey(e.b)===a)));
    const why=explanations[pair]||old?.why;
    if(!why)throw new Error('Missing family explanation '+pair);
    return {a,b,type,why,scope:scopes[pair]};
  };
  const edges=chosen.join(' ').split(' ').map(lookup);
  const positions={},dx=210,dy=124;
  grid.forEach((row,j)=>row.split(' ').forEach((id,i)=>{positions[id]=[dx*(i+.5),dy*(j+.5)]}));
  // Fit the dyadic family between Clifford+T and arbitrary rotations.
  for(const [j,key] of ['allzx','cyclotomic','channelk'].entries())positions[key]=[315,310+93*(j+1)];
  const view={
    title:'All families',headline:'Full map',positions,edges,topic,labels:familyName,subfamilies,
    records:[...pairs.values()],lookup,width:dx*6,height:dy*grid.length,box:[80,31],
    intro:'Select a family for its gates and results, or a line to see why it connects two families.',
    note:'Inclusion preserves the source operations under the stated conditions. Translation changes the representation. The quotient forgets global phase. Dashed lines identify shared gates, laws or processes. Completeness needs its own proof.'
  };
  // Long links follow the gutters between rows and columns. Every other pair
  // occupies neighbouring cells.
  const bends={
    'superg:cs':[[480,dy],[150,dy]],
    'rev:integral':[[887,12],[420,12],[420,147]],
    'rev:mixedtoffoli':[[1032,15],[1246,15],[1246,250],[1155,250]],
    'ct:cyclotomic':[[207,357],[207,496]],
    'cyclotomic:exactqc':[[405,496],[405,735]],
    'ct:exactqc':[[426,2.7*dy],[426,5.25*dy]],
    'rigcontrol:mixedtoffoli':[[1050,4.24*dy],[1050,2.8*dy]]
  };
  for(const e of edges)e.bends=bends[e.a+':'+e.b];
  const layer={comparison:0,translation:1,quotient:1,inclusion:2};
  edges.sort((a,b)=>layer[a.type]-layer[b.type]);
  return view;
})();

function groupedDiagrams(){
  const result={all:mapOfFamilies};
  const source=familyViews.fragments;
  result.fragments={...source,labels:familyName,positions:Object.fromEntries(Object.entries(figPositions).map(([k,p])=>[familyKey(k),p])),
    edges:figEdges.map(e=>({...mapOfFamilies.lookup(familyKey(e.a)+'>'+familyKey(e.b)),bends:e.bends}))};
  // Each focused view is a short reading path through the same family pages.
  function chapter(key,rows,relations,info=familyViews[key]){
    const positions={};
    rows.forEach((r,j)=>r.split(' ').forEach((k,i)=>{if(k!=='-')positions[k]=[140+280*i+(info.offset||0),60+118*j]}));
    const edges=relations.split(' ').map(mapOfFamilies.lookup);
    result[key]={...info,positions,edges,height:118*rows.length+2,labels:familyName};
  }
  chapter('across',['rev tofhad ct cnot','mixedtoffoli cqc exactqc projectiveqc','prime polycontrol cvpassiveminimal channelk','qutrit affine cvvacuum cvgaussian'],
    'rev>tofhad tofhad>ct cnot>ct rev>mixedtoffoli ct>exactqc exactqc:cqc exactqc↠projectiveqc cqc:polycontrol prime>polycontrol prime~qutrit prime~affine affine>polycontrol polycontrol:cvpassiveminimal exactqc:cvpassiveminimal projectiveqc>channelk cvpassiveminimal>cvvacuum cvvacuum:cvgaussian');
  chapter('finite',['cxr cnot ct qubit','iwama rev tofhad real','cnotcat tofcat mixedtoffoli comfort'],
    'cxr>cnot cnot>ct qubit>ct real>qubit real>tofhad tofhad>ct rev>tofhad rev>mixedtoffoli iwama~rev iwama~cnotcat cnotcat>tofcat rev:tofcat real:comfort');
  chapter('classical',['iwama rev mixedtoffoli','cnotcat tofcat -'],
    'iwama~rev iwama~cnotcat rev>mixedtoffoli cnotcat>tofcat rev:tofcat',{
      title:'Classical',headline:'Classical circuits',offset:140,
      intro:'Start with linear bit maps. Add controls to obtain permutations, or prepare and test bits to obtain partial maps.',
      note:'A failed test excludes an input from the domain. Two partial maps must agree on both their domains and their outputs.'
    });
  chapter('qubits',['comfort cxr cnot allzx','real qubit ct exactqc','realch fullreal isometries projectiveqc','cqc aqcclean ancillak channelk'],
    'real:comfort cxr>cnot cnot>ct real>qubit qubit>ct ct:allzx real>realch realch>fullreal fullreal>ct ct>exactqc exactqc↠projectiveqc cqc>aqcclean aqcclean~isometries exactqc>isometries isometries>ancillak isometries:channelk projectiveqc>channelk',{
      title:'Qubits',headline:'Qubit circuits',
      intro:'Follow fixed gate sets into arbitrary-angle circuits, then see what changes with preparation, control and discard.',
      note:'Quotienting by global phase identifies U and −U. Their controlled versions can still differ by a phase on the control.'
    });
  chapter('qudits',['qutrit prime affine affine0','cqc polycontrol cvpassiveminimal -'],
    'prime~qutrit prime~affine affine0>affine prime>polycontrol affine>polycontrol cqc:polycontrol polycontrol:cvpassiveminimal');
  chapter('angles',['ct cyclotomic exactqc projectiveqc','allzx isometries ancillak channelk','- aqcclean cqc -'],
    'ct:allzx ct>cyclotomic cyclotomic>exactqc exactqc↠projectiveqc exactqc>ancillak projectiveqc>channelk isometries>ancillak cqc>aqcclean aqcclean~isometries');
  chapter('control',['realch mixedtoffoli pureqml pbscontrol','rigmodal rigcontrol cqc colouredpbs','rigv polycontrol hqc aqcclean'],
    'realch~mixedtoffoli rigcontrol~mixedtoffoli mixedtoffoli~pureqml pureqml~pbscontrol pbscontrol~colouredpbs cqc~rigcontrol rigcontrol~rigmodal rigmodal~rigv cqc:hqc cqc:polycontrol cqc>aqcclean');
  chapter('cv',['exactqc cvpassiveminimal polycontrol -','cvqpath cvvacuum cvfinitephoton cvzwlifting','cvdiscard cvlagrangian cvgaussian -'],
    'exactqc:cvpassiveminimal polycontrol:cvpassiveminimal cvpassiveminimal:cvfinitephoton cvpassiveminimal>cvvacuum cvvacuum:cvqpath cvvacuum:cvgaussian cvlagrangian>cvgaussian cvlagrangian>cvdiscard cvzwlifting~cvfinitephoton');
  result.fragments.headline='Clifford+T fragments';
  result.control.intro='Follow fixed controlled gates, control of whole circuits and coherent routing. Dashed lines mark shared operations or laws.';
  result.angles.intro='Compare unitary equality, phase conventions and auxiliary wires. Each family page lists the bounds for its presentations.';
  result.finite.intro='Explore fixed gate alphabets, ordered wires and auxiliary bits. Select a family to compare its presentations.';
  result.cv.intro='Compare optical networks and continuous-variable models. Each family page separates the hypotheses of its results.';
  result.qudits.intro='Compare qutrit presentations and the odd-prime result at dimension three, then explore affine gates and value controls.';
  return result;
}

function subfamilyDetail(id){
  const f=mapOfFamilies.subfamilies[id];
  el.innerHTML='<article class="sub research fg-detail"><div class="overline">'+esc(f.gates)+'</div><h1>'+esc(f.name)+'</h1>'+
    '<div class="fg-result"><div><h2>Circuit completeness</h2><p>'+esc(f.result)+'</p><div class="refs">'+
    '<a href="#papers/'+f.paper+'">'+esc(PAPERS[f.paper].short+' · '+f.theorem)+' ↗</a>'+
    (id==='cxt'?refLink('dyadic',1,'Makary · Theorem 1.1'):'')+
    '</div></div></div>'+familyReferences(id)+'<div class="refs"><a href="#families/all/'+id+'?view=full">← Locate on the full map</a></div></article>';
}
function mapDrawing(view,layout=''){
  const nodes=Object.keys(view.positions).map(id=>graphBox(id,view,layout)).join('');
  return `<div class="fm-port" tabindex="0" role="region" aria-label="Scroll through the circuit graph">
    <div class="fg-board fm-board" style="--fg-height:${view.height}">${graphConnectors(view)}${nodes}</div></div>`;
}
