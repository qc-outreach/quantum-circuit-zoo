'use strict';
// Each key is a stable navigation target. Chapters share nodes. A comparison
// is deliberately undirected, even when a paper proves a stronger connection.
const familyNodes = new Map(Object.entries(FRAGMENTS));
for (const s of SETS) {
  if (familyNodes.has(s.id)) continue;
  familyNodes.set(s.id, {
    name: MAP_NAMES[s.id] || s.name, gates:s.gates, kind:'fixed',
    status:s.complete===Infinity?'All widths':'k ≤ '+s.complete, href:'#set/'+s.id
  });
}
for (const t of theories) {
  if (familyNodes.has(t.id)) continue;
  familyNodes.set(t.id,{
    name:t.name, kind:t.branch,
    gates:PAPERS[t.paper].short,
    status:independentSets.has(t.id)?'Complete & minimal':t.status==='complete'?'Complete':theoryStatus[t.status],
    href:theoryURL(t)
  });
}
const graphLabels={
  prime:'Odd-prime Clifford',li:'Qutrit Clifford · Li et al.',qutrit:'Qutrit Clifford · Blake',rev:'Reversible · X, CX, CCX',
  exactqc:'Unitary QC',alternativeqc:'QC′ · Euler variant',projectiveqc:'QC up to phase',
  qcwidth:'Unbounded axiom width',qceulerlimit:'Euler lower bound',qcoriginal:'Universal QC',qcsimplified:'Simplified QC',
  isometries:'Isometries',ancillak:'Ancillas · K²',ancillabounded:'Ancillas · QC / QC′',channelk:'Channels · K²',
  channelbounded:'Channels · QC / QC′',controlledonewire:'One controlled target',signaturewidth:'Gate signatures',
  thesisextensions:'IQC, AQC and DQC',measuredterms:'Measurement terms',channeluniversal:'Channel dilations',
  mixedtransfer:'Mixed-state transfer',linearzx:'Linear ZX phases',allzx:'Arbitrary-angle ZX',cutoff:'Symbolic angle tests',
  cqc:'Controlled QC',ccqc:'Conjugated control',aqcclean:'Clean controlled QC',
  controlledprop:'Controlled PROPs',controlbases:'Control bases',polycontrol:'Value-controlled qudits',
  hqc:'Generalised control',rigcontrol:'Binary control laws',rigunitary:'Unitary rig circuits',
  rigdiscrete:'Discrete rig circuits',rigv:'Controlled √X',rigperm:'Controlled permutations',
  rigmodal:'Modal circuits',mixedtoffoli:'Mixed-polarity Toffoli',eqcdcontrol:'Extended diagrams',
  quantumcase:'Quantum case',pureqml:'Pure QML',pbscontrol:'Coherent routing',colouredpbs:'Coloured PBS',
  channelcontrol:'Controlled channels',cvgaussian:'Gaussian relations',cvzxgaussian:'Gaussian ZX',
  cvonemode:'One-mode ZX',cvlagrangian:'Symplectic diagrams',cvdiscard:'Symplectic discard',
  cvclassical:'Classical Gaussians',cvfockapplications:'Beyond Gaussian ZX',cvfinitephoton:'Finite photons · LO𝒻ᵢ',
  cvpassiveminimal:'Passive optics · LOₚₚ',cvvacuum:'Vacuum optics · LOᵥ',cvpprs:'Passive normalisation',
  cvqpath:'QPath amplitudes',cvpaths:'Path matrices',cvzwlifting:'Infinite ZW'
};
for(const [id,title] of Object.entries(graphLabels))familyNodes.get(id).label=title;
for(const [id,name,gates,status] of [
  ['selinger','Clifford · adjacent','H, S, CZ, ω','All widths'],
  ['stabilizer','Real stabilizers','H, Z, CZ, −1','All widths'],
  ['bst','Two-qubit Clifford+T','H, S, T, CZ, ω','Two qubits'],
  ['normal','Single-qubit Clifford+T','Matsumoto–Amano','Normal form'],
  ['acr','CNOT, T and X','Phase polynomials','All widths'],
  ['dyadic','Dyadic CNOT-dihedral','Rotations by 2π / 2ᵏ','Minimum size'],
  ['iwama','CNOT transformations','Boolean circuits','Rewrite rules'],
  ['lafont','Linear Boolean circuits','Wiring and linear maps','Normal forms'],
  ['cnotcat','CNOT with ancillas','Partial affine maps','Presentation'],
  ['tofcat','Toffoli with ancillas','Partial bijections','Presentation'],
  ['comfort','Real stabilizers · ZX','CNOT, H, √2, ancillas','Presentation'],
  ['cvheurtel','Optical normal forms','LOₚₚ, LOᵥ and LO𝒻ᵢ','Thesis']
])familyNodes.set(id,{name,gates,status,kind:'paper',href:'#papers/'+id});
familyNodes.set('affine',{name:'Phase-affine',gates:'Prime dimensions',status:'All widths',kind:'fixed',href:'#map/affine/3'});

// The paper index and search also use these nodes without the diagram.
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

// Shared by the family graph, the forest and the full source notes.
const opticalPhaseNote = {
  label: "§5.6 · Optical phase shift",
  issue: "The phase shifter in §5.6 is drawn as a white spider labelled (0, φI₂). Under the paper’s symplectic convention this acts as a shear, which remains nontrivial at φ = 2π.",
  basis: "In LOᵥ the phase factor is exp(iφ), so a full turn must act as the identity. Use a phase-space rotation on each polarisation mode. The two-mode encoding of each port is unchanged. The mixing diagrams containing tan(θ) require separate treatment when cos(θ) = 0.",
  links: [["https://arxiv.org/pdf/2403.10479#page=16", "Booth et al. · §5.6"], ["https://arxiv.org/pdf/2403.10479#page=7", "Symplectic phases"], ["https://arxiv.org/pdf/2204.11787#page=5", "Clément et al. · Table 1"]],
};
