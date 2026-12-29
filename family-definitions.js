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
    cnot:fragment('cnot','The graph uses $T=R_3$. The dyadic extension uses $R_k=diag(1,ζ)$ and the scalar $ζ=e^{2πi/2^k}$ for integers $k≥2$.'),
    cxr:gate('CX, R_k','For integers $k≥2$, let $R_k=diag(1,e^{2πi/2^k})$. At $k=3$ this gives $T$. The gate set has no independent bit flip $X$.'),
    cs:gate('ω, '+FRAGMENTS.cs.gates,'The scalar $ω=ω_8=e^{iπ/4}$ is available separately. The gate $CS$ applies $S$ when the control is $1$.'),
    bscs:fragment('bscs','The phase $ω=ω_8=e^{iπ/4}$ belongs to the gate $ωH$. The scalar $i$ is available separately, but $ω$ is not.'),
    realch:fragment('realch','Add $CH$ to Real Clifford. It applies the Hadamard to its target only when the control is $1$.'),
    tofhad:fragment('tofhad','Conjugating the target by $H$ changes $Z,CZ,CCZ$ into $X,CX,CCX$. The last is Toffoli.'),
    integral:gate('X, CX, CCX, K','Here $K=H⊗H$ acts on two qubits together. The extended three-qubit presentation adds $CCZ$ and $NK$, which applies $K$ when the control is $0$.'),
    fullreal:fragment('fullreal','Start with Real Clifford and add controlled Hadamard $CH$ and doubly controlled $Z$ ($CCZ$).',
      'With at most one clean ancilla, the group on $m$ qubits is $O_{2^m}(𝔻[√2])$, where $𝔻=ℤ[1/2]$.'),
    imaginary:fragment('imaginary','The one-qubit gate $F=frac{H+iI}{√2}$ satisfies $F^2=iH$.',
      'With at most one clean ancilla, the group on $m$ qubits is $U_{2^m}(𝔻[i√2])$, where $𝔻=ℤ[1/2]$.'),
    gaussian:fragment('gaussian','Here $ω=e^{iπ/4}$ and $ωH$ is one gate with entries $±(1+i)/2$. Every matrix entry is a Gaussian dyadic number $a+bi$ with $a,b∈ℤ[1/2]$. This excludes the ordinary Hadamard $H$.',
      'With at most one clean ancilla, the group on $m$ qubits is $U_{2^m}(𝔻[i])$. Here $𝔻=ℤ[1/2]$ consists of fractions whose denominators are powers of two.'),
    superg:fragment('superg','Replace the Gaussian gate $ωH$ by the ordinary Hadamard $H$. Since $(HS)^3=ωI$ with $ω=e^{iπ/4}$, these gates can still implement $ωH$ exactly.',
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
    qubit:'H S CZ',real:'H Z CZ',ct:'H T CZ',cnot:'X CX T',cxr:'CX',cs:'H S CS',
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
    const source=matrixGroup?' '+refLink('equa',4,'Figure 2 ↗'):'';
    return '<details class="fr-math-details"><summary>'+label+'</summary>'+
      (gates?gateList(gates):'')+(more?'<p>'+synthesisGuide.line(more)+source+'</p>':'')+'</details>';
  }
  function render(id){
    const {label,symbols,operations,description,more}=entries[id];
    const {row,line}=synthesisGuide;
    const signature=symbols?'<math class="sy-formula"><mo>{</mo>'+row(symbols)+'<mo>}</mo></math>':line(operations);
    const explanation=id==='rigmodal'?zooMath.html(description):line(description);
    return '<div class="fr-definition"><div class="fr-signature"><strong>'+label+'</strong><span>'+signature+'</span></div>'+
      '<p>'+explanation+'</p>'+disclosure(id,more)+'</div>';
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
    return '<section class="fr-survey"><h2>Circuit completeness</h2>'+
      '<table aria-label="Circuit completeness by qubit count in EquaCert Figure 6"><thead><tr><th scope="col">Qubits</th><th scope="col">Status in EquaCert</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<div class="fr-source"><a href="#papers/equa">'+esc(PAPERS.equa.short)+' · '+esc(citationYear(PAPERS.equa))+'</a> · '+
      refLink('equa',12,'Figure 6 ↗')+'</div><a class="fr-matrix-link" href="'+href+'">Circuit and matrix results →</a></section>';
  }
  function keywords(id){
    const {symbols,operations,description,more}=entries[id];
    return [symbols||operations,description,more].join(' ').replaceAll('$','');
  }
  return {render,conventions,survey,keywords};
})();
