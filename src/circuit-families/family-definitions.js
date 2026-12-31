'use strict';
// Describe the family once, before comparing equations. Phase conventions
// specific to a presentation belong in that presentation's row.
const familyDefinitions=(()=>{
  // In the restricted Clifford+T diagram, read the gate list from the
  // same record as the graph. The additional scalar in CS is explicit.
  const gate=(symbols,description,more)=>({label:'Gate set',symbols,description,more});
  const model=(operations,description,more)=>({label:'Operations',operations,description,more});
  const fragment=(key,description,more)=>gate(FRAGMENTS[key].gates,description,more);
  const entries={
    // EquaCert, Fig. 2 and Appendix A. These are exact phases.
    qubit:fragment('makqubit','Here $S=diag(1,i)$. Conjugating the target of $CZ$ by $H$ gives $CX$. Some presentations include the scalar $ω_8=e^{iπ/4}$ explicitly.'),
    real:fragment('makreal','Use $Z=diag(1,−1)$ in place of the quarter-turn phase gate. Equality keeps the overall sign.'),
    ct:fragment('ct','Here $T=diag(1,e^{iπ/4})$ and $S=T^2$. Conjugating the target by $H$ exchanges $CZ$ and $CX$.'),
    cyclotomic:gate('H, R_k, CZ','For $k≥3$, let $R_k=diag(1,e^{2πi/2^k})$. Each level contains the previous one because $R_{k+1}^2=R_k$.',
      'With clean workspace, an $m$-qubit unitary is exactly realisable iff its entries lie in $ℤ[1/2,e^{2πi/2^k}]$. The synthesis theorem uses $ωH$ and $CX$. Here $S=R_k^{2^{k−2}}$ and $(HS)^3=ωI$ with $ω=e^{iπ/4}$. Conversely, $ωH$ and $Z$ give $X$ by conjugation, and $XTXT=ωI$. Conjugating the target by $H$ exchanges $CZ$ and $CX$.'),
    cnot:fragment('cnot','The graph uses $T=R_3$. The dyadic extension uses $R_k=diag(1,ζ)$ and the scalar $ζ=e^{2πi/2^k}$ for integers $k≥2$.'),
    cxr:gate('CX, R_k','For integers $k≥2$, let $R_k=diag(1,e^{2πi/2^k})$. At $k=3$ this gives $T$. The gate set has no independent bit flip $X$.'),
    cs:gate('ω, '+FRAGMENTS.cs.gates,'The scalar $ω=ω_8=e^{iπ/4}$ is available separately. The gate $CS$ applies $S$ when the control is $1$.'),
    bscs:fragment('bscs','The phase $ω=ω_8=e^{iπ/4}$ belongs to the gate $ωH$. Bian and Selinger use $K=ω^{−1}H$, so $iK=ωH$. The scalar $i$ is available separately, but $ω$ is not.'),
    realch:fragment('realch','Add $CH$ to Real Clifford. It applies the Hadamard to its target only when the control is $1$.'),
    tofhad:fragment('tofhad','Conjugating the target by $H$ changes $Z,CZ,CCZ$ into $X,CX,CCX$. The last is Toffoli.'),
    integral:gate('X, CX, CCX, K','Here $K=H⊗H$ acts on two qubits together. The extended three-qubit presentation adds $CCZ$ and $NK$, which applies $K$ when the control is $0$.'),
    fullreal:fragment('fullreal','Add $CH$ and $CCZ$ to Real Clifford. Conjugating the target by $H$ exchanges $Z,CZ,CCZ$ with the paper’s $X,CX,CCX$.',
      'With at most one clean ancilla, the group on $m$ qubits is $O_{2^m}(𝔻[√2])$, where $𝔻=ℤ[1/2]$.'),
    imaginary:fragment('imaginary','The one-qubit gate $F=frac{H+iI}{√2}$ satisfies $F^2=iH$. Conjugating the target by $F^2$ exchanges $Z,CZ,CCZ$ with $X,CX,CCX$.',
      'With at most one clean ancilla, the group on $m$ qubits is $U_{2^m}(𝔻[i√2])$, where $𝔻=ℤ[1/2]$.'),
    gaussian:fragment('gaussian','Here $ω=e^{iπ/4}$ and $ωH$ is one gate with entries $±(1+i)/2$. Every matrix entry is a Gaussian dyadic number $a+bi$ with $a,b∈ℤ[1/2]$. Conjugating the target by $ωH$ exchanges $Z,CZ,CCZ$ with $X,CX,CCX$.',
      'With at most one clean ancilla, the group on $m$ qubits is $U_{2^m}(𝔻[i])$. Here $𝔻=ℤ[1/2]$ consists of fractions whose denominators are powers of two.'),
    superg:fragment('superg','Replace the Gaussian gate $ωH$ by the ordinary Hadamard $H$. Since $(HS)^3=ωI$ with $ω=e^{iπ/4}$, these gates can still implement $ωH$ exactly. Conjugating the target by $H$ exchanges $Z,CZ,CCZ$ with $X,CX,CCX$.',
      'With at most one clean ancilla, a unitary $U$ is realisable exactly when $U=frac{M}{(√2)^q}$ for a common integer $q≥0$ and a matrix $M$ over the Gaussian integers $ℤ[i]$.'),
    comfort:model('$CX, H, √2, |1⟩, ⟨1|$','Prepare a qubit in $|1⟩$ or postselect with $⟨1|$. The factor $√2$ is a scalar. These diagrams describe pure real stabilizer maps.'),

    rev:gate('X, CX, CCX','Flip the target unconditionally, when one control is $1$, or when both controls are $1$, respectively.'),
    mixedtoffoli:model('Bit flips with any number of controls','A positive control tests for $1$ and a negative control tests for $0$. The target flips when all tests pass.'),
    iwama:model('Linear maps and Boolean oracles','$CX$ and $SWAP$ generate invertible binary linear maps. An oracle may use nonlinear controls to implement $(x,y)↦(x,y⊕f(x))$, where $⊕$ is addition modulo two.'),
    cnotcat:model('$CX, SWAP, |1⟩, ⟨1|$','Prepare a bit with $|1⟩$ and test for $1$ with $⟨1|$. A failed test excludes the input from the domain of the partial affine map.'),
    tofcat:model('$CCX, SWAP, |1⟩, ⟨1|$','Use $|1⟩$ to prepare a bit and $⟨1|$ to test for $1$. These circuits describe bijections between subsets of bit registers, possibly of different widths.'),

    prime:gate('−ω, H, S, CZ','For odd prime $p$, set $ω=e^{2πi/p}$ and $F_{ab}=ω^{ab}/√p$. Here $H=e^{−iπ(p−1)/4}F$.',
      'On $|j⟩$, the gate $S$ contributes $ω^{j(j−1)/2}$. On $|j,ℓ⟩$, the gate $CZ$ contributes $ω^{jℓ}$. The scalar $−ω$ is a generator.'),
    qutrit:{label:'Conventions',operations:'$ω=e^{2πi/3}$ and $F_{ab}=ω^{ab}/√3$ for $0≤a,b≤2$',
      description:'$CZ$ multiplies $|a,b⟩$ by $ω^{ab}$. $SUM$ adds the first label to the second modulo three. The conventions for $H$ and $S$ depend on the presentation.'},
    affine0:gate('X, CX, M(a)','Over the prime field $𝔽_p$, $X$ adds one, $CX$ adds the control to the target, and $M(a)$ multiplies a label by $a≠0$.'),
    affine:model('Affine permutations with polynomial phases','At prime dimension $p$, each input $|x⟩$ acquires a phase $ω^{f(x)}$ with $ω=e^{2πi/p}$. The degree is that of the polynomial $f$.',
      'The affine gates add one, add a control to a target, or multiply by a nonzero constant. On label $u$ the phase exponents for $Z,S,T$ are $u$, $u(u−1)/2$ and $u(u−1)(u−2)/6$, respectively.'),
    polycontrol:model('Scalar phases, two-level Hadamards and value controls','For $d≥2$, $C_k(U)$ applies $U$ only when the control is $|k⟩$, with $k=0,…,d−1$. The basic Hadamards act on adjacent levels.'),

    exactqc:gate('H, CX, P(θ), e^{iθ}','For real $θ$, the phase gate is $P(θ)=diag(1,e^{iθ})$. Equality includes the global phase.'),
    projectiveqc:gate('H, CX, P(θ)','Here $P(θ)=diag(1,e^{iθ})$. Identify $U$ and $e^{iφ}U$ for every real phase angle $φ$.'),
    isometries:model('Unitary gates and zero-state preparation','Prepare additional inputs in $|0⟩$ and keep every output. The resulting map $V$ satisfies $V†V=I$.'),
    ancillak:model('Unitary gates, preparation and clean release','A temporary wire starts in $|0⟩$. Release it only after it returns to $|0⟩$ for every input. The whole circuit denotes an isometry.'),
    channelk:model('Unitary gates, preparation and discard','Prepare fresh wires in $|0⟩$ and discard outputs by partial trace, even if they are entangled. Two circuits agree when they give the same channel on all inputs.'),
    allzx:model('$Z$ and $X$ spiders, Hadamards and wire bends','Diagrams represent linear maps, including scalar factors. Proofs may use intermediate diagrams outside circuit syntax.'),

    cqc:model('$H, e^{iθ}, C(U)$','Control on $|1⟩$ gives $C(U)=diag(I,U)$. Controlling a scalar $e^{iθ}$ gives the phase gate $diag(1,e^{iθ})$.'),
    aqcclean:model('Control with clean auxiliary wires','Prepare and release a clean wire in $|0⟩$. Only a circuit with equally many inputs and outputs may be placed under control.'),
    rigcontrol:model('$C_0(f), C_1(f), x$','The wire flip satisfies $x^2=I$. In the direct-sum model, $C_0(f)=f⊕I$ and $C_1(f)=I⊕f$. Each applies $f$ on the selected branch.'),
    hqc:gate('H, ±X, ±Z, −1','Real powers and control products act on whole circuits. Write $U^a=exp(aL_U)$ for real $a$, with $L_U$ the matrix logarithm using eigenangles $−π<θ≤π$.',
      'The control product is $U⊙V=exp(frac{L_U⊗L_V}{iπ})$. The eigenangle of $−1$ is $π$.'),
    rigv:model('Square root of $X$ and nested controls','Choose $V=HSH$ with $S=diag(1,i)$. Then $V^2=X$.'),
    rigmodal:model('Binary controls and one-wire gates over $𝔽_2$',modalBits.gates),
    pureqml:model('Measurement-free QML','A coherent conditional selects between orthogonal branches without measuring the control.'),
    pbscontrol:model('Polarising beam splitters, flips, swaps, feedback and matrix gates','Polarisation determines the path. Multiply the complex matrices along it. The route still matters when the product is zero.'),
    colouredpbs:model('Polarising beam splitters, labelled gates and feedback','A wire carries horizontal polarisation, vertical polarisation or both. Each route combines gate labels in order using the monoid operation.'),

    cvpassiveminimal:model('Beam splitters and phase shifters','In passive optics ($LO_{pp}$), one photon travels through spatial modes with fixed polarisation. Parallel components act by direct sum.'),
    cvvacuum:model('Polarisation optics with vacuum inputs and postselection','Add wave plates and polarising beam splitters to passive optics. Prepare unused inputs in the vacuum and postselect no photon at designated outputs. The resulting maps satisfy $U†U≤I$.'),
    cvfinitephoton:model('Linear optics with finite photon sources and detectors','Each source or detector is a finite sum of photon-number states or effects. Open input and output modes have no fixed photon cutoff.'),
    cvgaussian:model('Gaussian states and processes on bosonic modes','Graphical symplectic algebra with vacuum and multimode Gaussian ZX identify maps up to a nonzero scalar. The one-mode unitary result identifies only global phases.',
      'In Gaussian ZX, position and momentum spiders carry linear and quadratic phases. A separate generator prepares the vacuum.'),
    cvlagrangian:model('Labelled spiders on phase spaces','Each real mode has a pair of conjugate coordinates. The diagrams represent affine Lagrangian relations, including the empty relation.'),
    cvdiscard:model('Discard a mode','Adding discard to symplectic diagrams gives affine coisotropic relations between phase spaces. Each real mode has two conjugate coordinates.'),
    cvqpath:model('Weighted paths and photon-number operations','Path splits, merges and weights paths to represent matrices. QPath adds photon-number sources and detectors. For closed experiments, compare complex amplitudes.'),
    cvzwlifting:model('Fock-space diagrams on finite-support inputs','For each bound $n$, keep inputs with fewer than $n$ photons in total. Compare truncations for every sufficiently large local dimension $d$. Its threshold can depend on $n$.')
  };

  // Keep each paper’s conventions next to their own results even
  // if a link from the forest moves one presentation to the top.
  const qutritRows={
    li:['H=iF','S=diag(ω,ω,1)'],                  // Li et al., Def. 2.4
    qutrit:['H=F','S=diag(1,1,ω)','ω_{12}=e^{iπ/6}'], // Blake, Def. 17
    prime:['H=−iF','S=diag(1,1,ω)']               // Bian, Li et al., Defs. 2.5, 2.11
  };
  function conventions(key){
    return '<div class="fr-conventions">'+qutritRows[key].map(synthesisGuide.formula).join('')+'</div>';
  }

  const symbols={
    qubit:'H S CZ',real:'H Z CZ',ct:'H T CZ',cyclotomic:'H CZ',cnot:'X CX T',cxr:'CX',cs:'H S CS',
    bscs:'H S CS',realch:'H Z CZ CH',tofhad:'H Z CZ CCZ',integral:'H X CX CCX CCZ',
    imaginary:'H Z CZ CCZ',fullreal:'H Z CZ CCZ CH',gaussian:'H S CZ CCZ',superg:'H S CZ CCZ',
    comfort:'H CX',rev:'X CX CCX',rigv:'H S',exactqc:'H CX',projectiveqc:'H CX'
  };
  const basics={
    S:'$S=diag(1,i)$',Z:'$Z=diag(1,−1)$',T:'$T=diag(1,e^{iπ/4})$',
    CX:'$CX$ flips the target on control $|1⟩$.',CCX:'$CCX$ flips the target on controls $|11⟩$.',
    CZ:'$CZ$ negates $|11⟩$ only.',CCZ:'$CCZ$ negates $|111⟩$ only.',
    CH:'$CH$ applies $H$ on control $|1⟩$.',CS:'$CS=diag(1,1,1,i)$'
  };
  function gateDefinition(key){
    const {line,row}=synthesisGuide;
    if(basics[key])return line(basics[key]);
    const values={H:[['1','1'],['1','−1']],X:[['0','1'],['1','0']]};
    return '<math class="sy-formula fr-matrix">'+row(key)+'<mo>=</mo>'+
      (key==='H'?row('frac{1}{√2}'):'')+paperMath.matrix(values[key])+'</math>';
  }
  const gateList=keys=>'<div class="fr-gates">'+keys.split(' ').map(k=>'<span>'+gateDefinition(k)+'</span>').join('')+'</div>';
  const foldLabels={prime:'Phase gates',affine:'Phase exponents',hqc:'Control product',cvgaussian:'Gaussian ZX generators'};
  function disclosure(id,more){
    const gates=symbols[id];
    if(!gates&&!more)return '';
    const matrixGroup=more&&gates;
    const label=matrixGroup?'Gate definitions and matrix characterisation':foldLabels[id]||'Gate definitions';
    return '<details class="fr-math-details"><summary>'+label+'</summary>'+
      (gates?gateList(gates):'')+(more?'<p>'+synthesisGuide.line(more)+
      (id==='cyclotomic'?' '+refLink('syn231107741',6,'Amy et al. · Theorem 1 ↗'):'')+'</p>':'')+'</details>';
  }
  // The gates below are inputs to the translation. A proof can leave that signature.
  function precisionLevels(){
    return '<table class="pi-levels" aria-label="Circuit gate sets covered by Πₖ"><thead><tr><th>Model</th><th>Circuit family</th><th>Circuit gates</th><th>Phase gate</th></tr></thead><tbody>'+
      '<tr><th scope="row">Π₂</th><td><a href="#families/results/gaussian">Gaussian qubits</a></td><td>ωH, S, CZ, CCZ</td><td>R₂ = S</td></tr>'+
      '<tr><th scope="row">Π₃</th><td><a href="#families/results/ct">Clifford+T</a></td><td>H, T, CZ</td><td>R₃ = T</td></tr>'+
      '<tr><th scope="row">Π₄</th><td>Clifford+√T</td><td>H, √T, CZ</td><td>R₄ = √T</td></tr>'+
      '<tr><th scope="row">Πₖ, k ≥ 5</th><td>Clifford-cyclotomic</td><td>H, Rₖ, CZ</td><td>Rₖ</td></tr></tbody></table>'+
      '<p>Π₂ has the scaled gate ωH = VSV, where ω = exp(iπ/4). This covers Clifford+Toffoli up to global phase ('+refLink('freequantum',9,'Theorem 3 ↗')+'). The ordinary H is available from Π₃.</p>';
  }
  function program(id){
    const row=widthPrograms.find(m=>m.paper==='freequantum'&&widthFamily[m.id]===id);
    if(!row)return '';
    const full=id==='cyclotomic',channel=id==='channelk';
    const title=full?'Circuit gates and Πₖ proofs':row.language+(channel?' with measurement':' proofs');
    const explanation=full?
      'For k ≥ 2, a <a href="#theory/pik">Πₖ proof</a> can use operations outside the circuit gate set.':'';
    const scope=full?
      'Π₂ needs no auxiliary blocks ('+refLink('freequantum',8,'Theorem 2 ↗')+'). For k ≥ 3, if f and g denote the same unitary, Πₖ proves f ⊕ a = g ⊕ b for auxiliary blocks a and b that may differ ('+refLink('freequantum',21,'Theorem 20 ↗')+').':
      row.claim;
    return '<section class="pi-language"><h3>'+title+'</h3>'+
      (full?'<p>'+explanation+'</p>':'')+
      '<dl><dt>Generators</dt><dd>'+row.generators+(full?' · '+refLink('freequantum',6,'p. 6 ↗'):'')+'</dd>'+
      '<dt>Proof operations</dt><dd>'+piOperations+'</dd>'+
      (full?'<dt>Phase gate</dt><dd>Rₖ = 1 ⊕ ζₖ = diag(1, ζₖ)</dd>':'')+'</dl>'+
      (full?precisionLevels():'')+
      '<p><strong>'+(channel?'Channels':'Proof scope')+'</strong> '+scope+'</p>'+
      (full?'<a href="#open/pik-cancellation">Can the auxiliary blocks be removed? →</a>':'<a href="#families/results/cyclotomic">Compare Πₖ gate sets →</a>')+'</section>';
  }
  function render(id){
    const {label,symbols,operations,description,more}=entries[id];
    const {row,line}=synthesisGuide;
    const signature=symbols?'<math class="sy-formula"><mo>{</mo>'+row(symbols)+'<mo>}</mo></math>':line(operations);
    const explanation=id==='rigmodal'?zooMath.html(description):line(description);
    return '<div class="fr-definition"><div class="fr-signature"><strong>'+label+'</strong><span>'+signature+'</span></div>'+
      '<p>'+explanation+'</p>'+disclosure(id,more)+program(id)+'</div>';
  }
  // Fig. 6 distinguishes a dash (not treated) from a cross (open).
  // Machine checking reported there does not grant a Zoo review badge.
  const bounds={
    gaussian:[['1–3','Not treated'],['≥ 4','Open']],
    superg:[['1–2','Machine-checked'],['3','Not treated'],['≥ 4','Open']],
    fullreal:[['1–2','Machine-checked'],['3','Open'],['≥ 4','Not treated']],
    imaginary:[['All','Not treated']]
  };
  function survey(id,href){
    if(!Object.hasOwn(bounds,id))return '';
    const rows=bounds[id].map(([width,status])=>{
      let evidence='';
      if(status==='Machine-checked')evidence=proofStatus.state(id)==='none'?
        ' <small class="fr-proof-link">Proof link pending</small>':proofStatus.mark(id,'complete',0,true);
      return '<tr><th scope="row">'+esc(width)+'</th><td>'+status+evidence+'</td></tr>';
    }).join('');
    return '<section class="fr-survey"><h2>'+(id==='gaussian'?'Fixed-gate circuits':'Circuit completeness')+'</h2>'+
      '<table aria-label="Circuit completeness by qubit count in EquaCert Figure 6"><thead><tr><th scope="col">Qubits</th><th scope="col">Status in EquaCert</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<div class="fr-source"><a href="#papers/equa">'+esc(PAPERS.equa.short)+' · '+esc(citationYear(PAPERS.equa))+'</a> · '+
      refLink('equa',12,'Figure 6 ↗')+'</div><a class="fr-matrix-link" href="'+href+'">Circuit and matrix results →</a></section>';
  }
  function keywords(id){
    const {symbols,operations,description,more}=entries[id];
    return [symbols||operations,description,more].join(' ').replaceAll('$','');
  }
  return {render,conventions,survey,keywords,program};
})();

// Resolve sources by mathematical model. Result tables have their own
// bibliography, including corrections and proof certificates.
const familySources=(()=>{
  // Tuple fields are bibliography key, PDF page, pinpoint and optional scope.
  const sources={
    qubit:[['crss',8,'§2','Clifford groups'],['selinger',1,'Eq. (1.1)','Generators']],
    real:[['crss',8,'§2','Real normaliser'],['duncanreal',11,'§4.1','Generators']],
    ct:[['boykin',3,'Eq. (2)','Gate set'],['syn12120506',1,'Thm. 1','Exact synthesis']],
    cyclotomic:[['syn231107741',2,'§1.1','Gate set'],['freequantum',4,'Figure 2','Models']],
    cnot:[['syn151002720',1,'Eq. (1)','Up to phase'],['acr',3,'Def. 3.1','Exact phases'],['dyadic',2,'§2','Dyadic extension']],
    cxr:[['nf160107363',9,'§5','Finite order'],['dyadic',2,'§2','Dyadic rotations']],
    cs:[['nf200105997',3,'§2','Two qubits'],['blake',7,'Def. 16','Explicit ω']],
    bscs:[['bscs',2,'§2.1']],
    realch:[['ch',2,'Defs. 2.1–2.3']],
    tofhad:[['syn190806076',12,'Cor. 5.11']],
    integral:[['syn190806076',10,'Cor. 5.6','Paired Hadamards'],['tofhad',12,'Thm. 5.2','Three-qubit extension']],
    fullreal:[['syn190806076',13,'Cor. 5.16']],
    imaginary:[['syn190806076',14,'Cor. 5.21']],
    gaussian:[['syn190806076',16,'Cor. 5.27']],
    superg:[['syn190806076',16,'Cor. 5.31']],
    comfort:[['comfort',7,'Def. 5.1']],
    rev:[['syn0207001',9,'Thm. 12']],
    mixedtoffoli:[['whitedots',3,'Def. 1']],
    iwama:[['syn0207001',7,'Lemma 7','Linear maps'],['iwamaDAC',2,'Defs. 1–4','Boolean oracles']],
    cnotcat:[['cnotcat',36,'Thm. C.27']],
    tofcat:[['tofcat',12,'Thm. 10.6']],
    prime:[['prime',9,'Defs. 2.11–2.12']],
    qutrit:[['li',5,'Def. 2.4','H = iF'],['blake',7,'Def. 17','H = F'],['prime',9,'Defs. 2.5, 2.11','H = −iF']],
    affine0:[['affine',4,'Defs. 5–6']],
    affine:[['affine',8,'Defs. 13–14']],
    polycontrol:[['poly',5,'Defs. 2.6–2.8']],
    exactqc:[['barenco',1,'p. 1','Unitary generation'],['universal',2,'Defs. 1–2','QC']],
    projectiveqc:[['minimal',10,'Defs. 6.1–6.2']],
    isometries:[['syn150106911',1,'p. 1','Isometries'],['extensions',8,'Defs. 12–13','Circuit model']],
    ancillak:[['quipper',6,'§4.4.2','Clean return'],['extensions',10,'Defs. 18–20','Circuit model']],
    channelk:[['akn',9,'Lemma 4','Unitary dilation'],['extensions',13,'Defs. 24–25','Circuit model']],
    allzx:[['zxobservables',14,'§2.3']],
    cqc:[['control',12,'Defs. 7–8']],
    aqcclean:[['control',15,'§6','Clean restriction']],
    rigcontrol:[['rig',5,'Defs. 4, 6']],
    // The linked QPL manuscript has Lemma 4.2 on p. 7 (p. 9 in EPTCS).
    hqc:[['generalized',7,'Lemma 4.2']],
    rigv:[['rig',14,'Thm. 27']],
    rigmodal:[['mobits',3,'pp. 3–4','Modal states'],['rig',13,'§5.3','Controlled gates']],
    pureqml:[['originalqml',10,'§4.5','Coherent branching'],['qml',3,'§3','Pure QML']],
    pbscontrol:[['pbs',3,'Defs. 1–2']],
    colouredpbs:[['cpbs',3,'Defs. 1–2']],
    cvpassiveminimal:[['reck',0,'Phys. Rev. Lett. 73, 58','Mode unitaries'],['universal',9,'Defs. 23–24','Passive circuits']],
    cvvacuum:[['cvlov',4,'Defs. 1, 5']],
    cvfinitephoton:[['cvlofi',10,'Defs. 21, 22, 26']],
    cvgaussian:[['cvgauss',14,'Def. 37','GSA⁺'],['cvfock',12,'§4.2','Gaussian ZX'],['cvnaga',17,'Table III','One mode']],
    cvlagrangian:[['afflag',9,'Defs. 4.4–4.5','Affine relations'],['cvgsa',22,'Thm. 45','Symplectic diagrams']],
    cvdiscard:[['coisotropic',17,'Thm. 4.5','Discard'],['cvgsa',25,'Def. 52, Thm. 53','Symplectic diagrams']],
    cvqpath:[['cvpath',8,'§§2, 4']],
    cvzwlifting:[['cvzw',6,'§§3.1, 4.1']]
  };
  // Primary citations explain the definition. The broader bibliography also
  // follows the presentations, normal forms and synthesis results for that model.
  // Build it once after the optional catalogues have registered their papers.
  const forms={
    qubit:'qubit bruhat gs-lc shallow global-four tableau sample genpzx pzx graph',
    real:'real real-one',realch:'real-one',prime:'symplectic qudit',qutrit:'qutrit symplectic qudit',
    ct:'pauli-standard ma t-depth alternating internal-h',cs:'cs-many cs-two',bscs:'cs-three',
    cnot:'dihedral dyadic cx-classes t-count parity-layers',cxr:'dyadic t-count parity-layers',
    rev:'swap-stairs stairs',mixedtoffoli:'mixed',iwama:'affine linear',
    cnotcat:'clausal',tofcat:'poly',affine:'phase-affine',exactqc:'euler three-cx kak shannon',
    colouredpbs:'pbs',pureqml:'qif',cvpassiveminimal:'triangle rectangular',
    cvvacuum:'triangle',cvfinitephoton:'photon',cvgaussian:'bloch',channelk:'channel instrument'
  };
  // Explicit links for papers that treat several signatures, including
  // different presentations of the same model and cross-catalogue results.
  const related={
    tofhad:'gajewski thalgebra thtriangle thpaths',
    // Amy et al. (2311.07741) use H ⊗ H for G₂ and ωH for G₄.
    integral:'syn230511305 syn231107741',gaussian:'syn231107741',
    cyclotomic:'syn250814674 syn261211384',
    qubit:'nf171201557 nf230908676 nf240112017',
    real:'comfort',
    ct:'ding thtriangle syn190806076 nf13032042 nf12100974 nf171201557 syn150404350 syn160607413 syn251007627 syn251007223 syn250814674 syn190309497',
    cs:'syn260420033',cnot:'nf171201859',cxr:'nf171201859 nf190601734',qutrit:'equa',
    // EquaCert's archived presentations of odd-prime and affine circuits.
    prime:'equa',affine0:'equa',affine:'equa',
    iwama:'acuaviva nf0701194 nf0302002 nf261211583',cnotcat:'nf0701194 nf190705087',
    polycontrol:'syn230312979',exactqc:'syn220211302',projectiveqc:'nf0303039',
    allzx:'thtriangle',isometries:'syn221206928 syn240519302',channelk:'syn161103463',
    pbscontrol:'clementoptics',cvpassiveminimal:'clementoptics'
  };
  // Contributions specific to one gate set. For instance, Heyfron & Campbell
  // synthesise the Clifford correction, but optimise T-count in larger sets.
  const familyTopics={
    ct:{'Exact synthesis':'nf12100974 nf171201557','Circuit optimisation':'nf171201557'},
    qubit:{'Exact synthesis':'nf171201557'},
    rev:{'Normal forms':'syn0207001'},
    mixedtoffoli:{'Universality':'rig'},
    exactqc:{'Verification':'thesis'},
    cxr:{'Exact synthesis':'acr nf190601734','Circuit optimisation':'nf171201557'},
    allzx:{'Universality':'thtriangle','Models and semantics':'thtriangle'},
    cqc:{'Models and semantics':'prop rig'},
    aqcclean:{'Models and semantics':'prop'},
    rigcontrol:{'Models and semantics':'rig prop'},
    rigv:{'Universality':'rig'},
    rigmodal:{'Models and semantics':'rig'},
    cvpassiveminimal:{'Universality':'cvlofi'},
    cvvacuum:{'Models and semantics':'cvlov'},
    cvfinitephoton:{'Models and semantics':'cvlofi'},
    cvlagrangian:{'Normal forms':'cvgsa'},
    cnot:{'Circuit optimisation':'nf171201557'},
    realch:{'Equational theory':'ch'}
  };
  function synthesisFamilies({slug,dims,kind,key}){
    if(slug==='clifford'){
      // An all-dimension row can cite a qubit-only theorem alongside a general one.
      if(key==='nf200309412')return ['qubit'];
      return dims.map(d=>({qubit:'qubit',qutrit:'qutrit',qudit:'prime'})[d]).filter(Boolean);
    }
    if(slug==='local'){
      const model={unitary:'exactqc',isometry:'isometries',channel:'channelk'}[kind];
      return model?[model]:[];
    }
    if(slug==='reversible'&&dims.includes('qubit'))return [key==='syn0207001'?'rev':'iwama'];
    const model={'toffoli-hadamard':'tofhad','clifford-t':'ct','clifford-cs':'cs',
      'cnot-dihedral':'cnot',optics:'cvpassiveminimal'}[slug];
    return model?[model]:[];
  }
  let index;
  function bibliography(){
    if(index)return index;
    const byFamily=new Map(),byPaper=new Map(),contributions=new Map();
    function tag(id,key,subject,ref){
      const local=contributions.get(id);
      if(!local.has(key))local.set(key,new Map());
      local.get(key).set(subject,ref);
    }
    const normal=new Map(normalData.forms.map(f=>[f.id,f]));
    const add=(id,key,direct=true)=>{
      if(!PAPERS[key])throw Error('Unknown reference for '+id+' / '+key);
      const papers=byFamily.get(id);
      papers.set(key,direct||papers.get(key)||false);
    };
    for(const [id,g] of circuitFamilies){
      byFamily.set(id,new Map(sources[id].map(([key])=>[key,true])));
      contributions.set(id,new Map());
      for(const key of g.items)add(id,familyEntry(g,key).paper);
      for(const key of g.notes)add(id,theoryById(key)?.paper||key);
      // The survey compares circuit widths for the Figure 2 fragments.
      if(Object.keys(FRAGMENTS).some(key=>familyKey(key)===id))add(id,'equa',false);
      for(const {paper,at} of matrixPages.forFamily(id)){
        add(id,paper,false);
        // These algorithms synthesise words in matrix generators. The paper's
        // generator table specifies the alphabet for the particular group.
        if(!['greylyn','dyadicorthogonal','dyadicunitary','hadamardpi','clement19'].includes(paper))continue;
        const ref={page:at,where:'Matrix generators',matrix:true};
        tag(id,paper,'Exact synthesis',ref);
        if(paper!=='clement19')tag(id,paper,'Normal forms',ref);
      }
      for(const form of forms[id]?.split(' ')||[]){
        const f=normal.get(form);
        for(const ref of f.refs){
          add(id,ref.key);
          // The lower bound in the global-interaction row supplies no form.
          if(ref.key!=='nf261206108')tag(id,ref.key,'Normal forms',ref);
        }
        for(const ref of f.related||[])add(id,ref.key,false);
      }
      for(const key of related[id]?.split(' ')||[])add(id,key,false);
    }
    // Both odd-prime forms apply at d = 3. Link them together as in the
    // normal forms catalogue, once under each applicable family.
    for(const id of ['prime','qutrit']){
      tag(id,'prime','Normal forms',{page:19,where:'Props. 3.8 & 3.13'});
      tag(id,'prime','Verification',{page:5,where:'§1.1'});
    }
    // EquaCert, Table 1, Fig. 6 and §6. The Imaginary fragment appears in
    // the comparison of models only. Gaussian has a matrix presentation.
    for(const id of ['qubit','real','ct','cnot','cs','bscs','realch','tofhad','integral',
      'fullreal','gaussian','superg','rev','prime','qutrit','affine0','affine']){
      tag(id,'equa','Equational theory');
      tag(id,'equa','Verification');
    }
    tag('imaginary','equa','Models and semantics');
    for(const row of synthesisData.familyPapers()){
      for(const id of synthesisFamilies(row)){
        add(id,row.key);
        // These rows cite universality, encoded simulation or non-density.
        // Keep them separate from direct synthesis in the given gate set.
        if(['syn0301040','syn0205115','syn251220787'].includes(row.key))continue;
        if(row.mode==='approximate'&&['nf200309412','syn151002720'].includes(row.key))continue;
        tag(id,row.key,row.mode==='exact'?'Exact synthesis':'Approximate synthesis');
      }
    }
    for(const [id,topics] of Object.entries(familyTopics)){
      for(const [name,keys] of Object.entries(topics)){
        for(const key of keys.split(' '))tag(id,key,name);
      }
    }
    // The entry test and the two Fourier constructions concern different levels.
    tag('gaussian','freequantum','Exact synthesis',{page:8,where:'Theorem 2 · Π₂',matrix:true});
    tag('cyclotomic','freequantum','Exact synthesis',{page:32,where:'QFT · Πₖ terms'});
    tag('cyclotomic','freequantum','Approximate synthesis',{page:32,where:'QFT · Πₖ terms'});
    const paperFamilySubjects = {
      "arxiv261248434":{"ct":["Approximate synthesis","Exact synthesis","Normal forms"]},
      "arxiv250400634":{"qubit":["Exact synthesis"]},
      "arxiv230501674":{"qubit":["Exact synthesis"]},
      "arxiv261247928":{"allzx":["Fault tolerance","Verification"]},
      "arxiv261235432":{"ct":["Approximate synthesis"]},
      "arxiv261242357":{"ct":["Approximate synthesis","Exact synthesis"]},
      "arxiv160601904":{"cnot":["Exact synthesis"],"cxr":["Exact synthesis"]},
    };
    for(const [key,links] of Object.entries(paperFamilySubjects)){
      for(const [id,names] of Object.entries(links)){
        add(id,key,false);
        for(const name of names){
          if(!contributions.get(id).get(key)?.has(name))tag(id,key,name);
        }
      }
    }
    for(const [id,papers] of byFamily){
      for(const [key,topics] of contributions.get(id)){
        if(!papers.has(key))throw Error('Missing family reference '+id+' / '+key);
        for(const name of topics.keys())if(!Object.hasOwn(subjects,name))throw Error('Unknown subject '+name);
      }
      for(const key of papers.keys()){
        if(!byPaper.has(key))byPaper.set(key,[]);
        byPaper.get(key).push(id);
      }
      // Keep source priority in the index. The displayed topics have their own order.
      const primary=new Set(sources[id].map(([key])=>key));
      const extra=[...papers.keys()].filter(k=>!primary.has(k))
        .sort((a,b)=>Number(papers.get(b))-Number(papers.get(a))||
          PAPERS[b].year-PAPERS[a].year||PAPERS[a].short.localeCompare(PAPERS[b].short,'en'));
      byFamily.set(id,extra.map(key=>{
        const p=PAPERS[key];
        return {key,title:p.title,label:p.short+' ('+citationYear(p)+')'};
      }));
    }
    return index={byFamily,byPaper,contributions};
  }
  function all(id,selected){
    return get(id,selected).concat(bibliography().byFamily.get(familyKey(id)));
  }
  // Group by what the paper studies, not by whether the Zoo has a proof.
  // These subjects supplement family-specific results. A key can occur in several lists.
  const subjects={
    'Exact synthesis':`
      syn190806076 syn230511305 syn231107741 gajewski syn12120506 syn150404350 syn160607413
      syn250814674 syn14086202 syn260119166 syn240519302 syn13063200 syn14045320 syn261211384
      liTwoQubit niemannGlobal nf12065236 nf150104944 nf200105997 csOptimal syn231010882 syn221206928
      syn0207001 syn230312979 syn220211302 syn261007010 syn0308006 syn210806150 syn150106911
      syn200600016 syn161103463 syn160908103 syn13052783 nf0302002 nf0303039 nf0307177 nf0406176
      nf0407010 nf0701194 nf160308788 reck nf210103142 nf13032042 syn260728260 syn251007223
      syn190309497 feng nf190705087 cnotcat tofcat barenco nf0209120 nf0308045 dyadic nf160107363
      nf171201859 nf261001024 akn nf231106133 pbs cvlov`,
    'Approximate synthesis':`
      syn251007627 syn251007223 syn14032975 syn251005816 syn241104790 syn250925702 syn261038189
      syn261018589 syn12126253 syn211010292 syn261134740 syn181200954 syn260817846 syn260420033
      syn13052783 syn14045320 nf200105997`,
    'Equational theory':`
      acr affine afflag blake bscs bst sqrtpi freequantum cnotcat comfort control cpbs cvfock cvgauss cvgsa cvheurtel
      cvlofi cvlov cvpath cvzw ding discardconstruction duncanreal dyadic eqcd extensions feng
      fengrefined generalized iwama iwamaDAC lafont li linearzx makary minimal pbs poly prime prop qif
      qml rig selinger stabilizer staton thesis thpaths thtriangle tofcat tofhad universal whitedots
      clement19 dyadicorthogonal dyadicunitary greylyn hadamardpi cvnaga nf261140581 zxobservables
      clementoptics`,
    'Normal forms':`
      cvnaga nf0209120 nf0406196 nf08063834 nf170509176 nf180311534 nf200309412 nf210700885
      nf210910210 nf231106133 normal qml pbs cvpath cvheurtel nf150104944 syn221206928 nf230908676
      nf240112017 syn0308151 duncanreal affine iwamaDAC fengrefined poly syn151002720 acr
      clementoptics cvlofi cvgauss cvfock`,
    'Universality':`
      barenco boykin syn0301040 syn0205115 syn251220787 feng poly nf0209120 syn161103463 zxobservables
      pbs clementoptics reck nf160308788 cvlov afflag`,
    'Verification':'cutoff nf230908676 nf261140581 bscs bst whitedots',
    'Circuit optimisation':`
      acuaviva nf0308045 nf12100974 nf13032042 nf13084134 nf160107363 nf171201859 nf190203178
      nf190312456 nf190601734 nf190705087 nf200612042 nf210103142 nf221016195 nf230207040 nf240708695
      nf251020730 nf261001024 nf261119671 nf261206108 nf261206602 nf261211583 nf261239560 syn200612440
      syn12060758 syn250921709 nf200105997 csOptimal nf12065236 nf150104944 nf0302002 nf0303039 cpbs
      normal liTwoQubit syn260119166 syn260728260 syn261018589 syn260911153 syn261038189 syn261134740
      syn260817846 syn261220863 syn251005816 syn250925702 syn241104790 syn240519302 syn231111365
      syn220603505 syn211010292 niemannGlobal syn181200954 syn14045320 syn14032975 syn13063200
      syn12126253 syn251007223 syn251007627 syn160607413 syn231010882 syn221206928 nf210700885
      nf200309412 nf170509176 nf0701194 nf0406196 syn0207001 whitedots syn230312979 syn261007010
      syn210806150 nf0406176 syn0308006 nf0307177 syn220211302 barenco nf0407010 syn150106911
      syn200600016 syn230511305 syn160908103 syn13052783 nf160308788 nf180311534`,
    'Block encoding':`
      syn220603505 syn260911153 syn260728260 syn231111365 syn261220863 syn260817846 syn261018589`,
    'Models and semantics':`
      affinechannels akn clementoptics coisotropic crss mobits originalqml pbschannels quipper
      thalgebra zxobservables syn0408190 syn0308151 syn190309497 nf231106133 cnotcat tofcat staton
      discardconstruction syn160908103 control generalized eqcd qml qif pbs cpbs cvgauss cvfock cvnaga
      afflag cvgsa cvpath cvzw`,
    'Fault tolerance':'nf240112017 boykin',
    'Randomised benchmarking':'syn151002720'
  };
  // Each family has one record per paper. One or more subjects can point to it.
  const subjectsByPaper=new Map();
  for(const [name,keys] of Object.entries(subjects)){
    for(const key of keys.trim().split(/\s+/)){
      if(!subjectsByPaper.has(key))subjectsByPaper.set(key,new Set());
      subjectsByPaper.get(key).add(name);
    }
  }
  function grouped(id,selected){
    const family=familyKey(id),local=bibliography().contributions.get(family);
    const groups=new Map(Object.keys(subjects).map(name=>[name,[]]));
    for(const paper of all(id,selected)){
      const key=paper.key;
      const tags=new Set(subjectsByPaper.get(key));
      const evidence=local.get(key);
      if(evidence)for(const name of evidence.keys())tags.add(name);
      if(!tags.size)tags.add('Related work');
      // Cite the gate definition once. Other topics keep the paper link and
      // can point to their own result instead of repeating the definition.
      const definition=tags.has('Models and semantics')?'Models and semantics':
        [...tags].find(name=>!evidence?.get(name));
      for(const name of tags){
        if(!groups.has(name))groups.set(name,[]);
        const ref=evidence?.get(name);
        let entry=paper;
        if(ref&&tags.size>1&&(paper.where||ref.matrix)){
          entry={...paper,where:ref.where,url:pageURL(key,ref.page)};
        }else if(paper.where&&definition&&name!==definition){
          entry={key,title:paper.title,label:paper.label};
        }
        groups.get(name).push(entry);
      }
    }
    for(const papers of groups.values())papers.sort((a,b)=>comparePaperKeys(a.key,b.key));
    return [...groups].filter(([,papers])=>papers.length);
  }
  function referenceLabel(id){
    const count=all(id).length;
    return count===1?'Reference':'References ('+count+')';
  }
  function forPaper(key){
    return (bibliography().byPaper.get(key)||[]).map(id=>
      '<a href="'+familyResultsURL(id)+'">Family · '+esc(familyName(id))+'</a>').join('');
  }
  function get(id,selected){
    // Entering from the Path node opens §2, before QPath is introduced in §4.
    const rows=selected==='cvpaths'?[['cvpath',3,'§§2, 4']]:sources[familyKey(id)];
    return rows.map(([key,page,where,scope])=>{
      const p=PAPERS[key];
      return {key,url:pageURL(key,page),where,scope,title:p.title,label:p.short+' ('+citationYear(p)+')'};
    });
  }
  // A full title should match a single paper, even if all its words occur
  // scattered across the bibliography of another family.
  let byTitle;
  function forTitle(query){
    if(!byTitle){
      byTitle=new Map();
      for(const [key,ids] of bibliography().byPaper){
        const title=norm(PAPERS[key].title);
        if(!byTitle.has(title))byTitle.set(title,new Set());
        for(const id of ids)byTitle.get(title).add(id);
      }
    }
    return byTitle.get(norm(query.trim()));
  }
  const names={
    qubit:'√Π',ct:'√Π Π₃ Πₖ',gaussian:'Gaussian Clifford+T √Π Π₂ Πₖ',
    cyclotomic:'dyadic phase hierarchy Π₃ Π₄ Πₖ Clifford+T+√T',channelk:'Πₖ'
  };
  const searchText=new Map();
  function keywords(id){
    if(!searchText.has(id))searchText.set(id,(names[id]||'')+' '+all(id).map(({key,label,title})=>
      [label,title,PAPERS[key].authors,PAPERS[key].id].join(' ')).join(' '));
    return searchText.get(id);
  }
  function external(p){
    return '<a href="'+esc(p.url)+'" title="'+esc(p.title)+'" target="_blank" rel="noopener noreferrer">'+
      esc([p.label,p.scope,p.where].filter(Boolean).join(' · '))+' ↗</a>';
  }
  return {get,all,grouped,referenceLabel,forTitle,keywords,external,get byPaper(){return bibliography().byPaper},forPaper};
})();
