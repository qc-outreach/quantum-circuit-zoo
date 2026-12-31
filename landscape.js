'use strict';
// A finite bound alone never implies that wider cases are open.
const MAP_NAMES={cs:'Clifford+CS+ω₈',rev:'X, CX, CCX',prime:'Odd-prime Clifford',
  li:'Qutrit Clifford · Li et al.',real:'Real Clifford · CX',qubit:'Qubit Clifford · CX',
  makreal:'Real Clifford · CZ',makqubit:'Qubit Clifford · CZ',qutrit:'Qutrit Clifford · Blake'};
// The graph names individual records. On the width map a family is one
// row group, and each set of rules has its own citation, evidence and URL.
const widthOrder={
  qubit:['selinger','qubit','orderedQ','makqubit','sqrtpiqubit'],real:['stabilizer','real','orderedR','makreal'],
  qutrit:['li','qutrit'],ct:['bst','ct','sqrtpict','pik'],cs:['bscs','cs'],cnot:['acr','cnot','dyadic'],
  gaussian:['sqrtpigaussian','pikgaussian'],cyclotomic:['cyclotomic'],channelk:['pikchannels'],
  minimal:['qcoriginal','qcsimplified','minimal','alternativeqc']
};
const widthFamily=Object.fromEntries(Object.entries(widthOrder).flatMap(([key,ids])=>ids.map(id=>[id,key])));
const widthTitle={prime:'Odd-prime Clifford',rev:'Reversible circuits'};
const isMak = s => s.paper==='makary';
function theoremOf(s) {
  if(isMak(s))return [12,'Theorem 6.3'];
  if(s.paper==='blake')return [12,'Theorem 22'];
  if(s.id==='prime')return [3,'Theorem 4.10'];
  if(s.id==='li')return [15,'Theorem 4.4'];
  return [13,'Theorem 6.1'];
}
function proofMethod(s){
  if(isMak(s))return 'Derive the earlier Clifford equations and prove lower bounds separately at each arity.';
  if(s.paper==='blake')return 'Translate an earlier presentation into this syntax. Separating interpretations establish independence within the stated range.';
  if(s.id==='prime')return 'Reduce symplectic actions to normal form, then recover the Pauli and scalar corrections.';
  if(s.id==='li')return 'Derive the relations that bring each qutrit Clifford circuit to normal form.';
  return 'Use presentations of permutation groups and a canonical form on four wires.';
}
const MAP_SETS=SETS.map(s=>{
  const [page,theorem]=theoremOf(s);
  const family=widthFamily[s.id]||s.id;
  return {id:s.id,name:widthTitle[family]||SETS.find(row=>row.id===family).name,dim:s.dim,paper:s.paper,complete:s.complete,minimal:s.minimal,
    sem:s.id==='rev'?'Permutation':'Exact unitary',aux:'None',syntax:'Fixed gates',set:s,page,theorem,
    group:s.id==='rev'?'Reversible':s.dim==='Qubits'?'Discrete qubits':'Qutrits and qudits',
    detail:s.gates+'. '+proofMethod(s),open:['ct','cs','rev'].includes(s.id)};
});
const MAP_MORE=[
  ['ch','Real Clifford+CH','Discrete qubits','Qubits','Exact unitary','None','Fixed gates',12,'Theorem 8.9','Add controlled Hadamard to real Clifford gates. The proof uses a matrix presentation and a reduction to circuit equations.'],
  ['tofhad','Toffoli–Hadamard','Discrete qubits','Qubits','Exact unitary','None','Fixed gates',14,'Theorem 6.3','Figure 6 of '+PAPERS.equa.short+' covers one to three wires. At width three, include r_K in the paired-Hadamard presentation.'],
  ['bscs','Clifford+CS','Discrete qubits','Qubits','Exact unitary','None','Fixed gates',4,'Theorem 3.1','Figure 6 of '+PAPERS.equa.short+' covers the lower widths. The three-wire presentation uses the scalar i, K, S and adjacent CS gates. Blake uses a different scalar convention.'],
  ['affine','Phase-affine','Qutrits and qudits','Prime qudits','Exact unitary','None','Fixed gates',13,'Theorem 2','Separate affine transformations from diagonal phases. Linear phases work for prime d, quadratic for odd primes and cubic for primes above three.'],
  ['feng','Mixed-polarity Toffoli','Reversible','Bits','Permutation','None','Variable controls',12,'Theorem 3','Here an arbitrary number of positive or negative controls is allowed. Five schemata yield a canonical form. This changes the alphabet of the X, CX, CCX problem.'],
  ['minimal','Unitary QC','Universal languages','Qubits','Exact unitary','None','Continuous gates',9,'Theorems 3.11 and 4.8','Ordinary circuit composition with arbitrary phase angles. Every complete system needs axioms of unbounded width. The paper proves independence of the QC axioms.'],
  ['projective','QC up to global phase','Universal languages','Qubits','Up to phase','None','Continuous gates',10,'Corollaries 6.3–6.4','Delete the global phase gates. Two unitary circuits agree when they induce the same action on density matrices. The eight remaining equation families are independent.'],
  ['ancilla','QC with clean ancillas','Universal languages','Qubits','Isometry','Clean release','Continuous gates',12,'Theorem 23','Input and output widths may differ. Temporary wires must return to their initial state before release. The local equations can have bounded arity.'],
  ['iso','Isometries','Universal languages','Qubits','Isometry','Initialisation','Continuous gates',10,'Theorem 17','Fresh wires can be prepared. Input and output widths may differ.'],
  ['discard','Circuits with discard','Universal languages','Qubits','Channel','Discard','Continuous gates',15,'Theorem 27','Wires may be discarded, so the semantics compare quantum channels.'],
  ['control','Control as a constructor','Universal languages','Qubits','Exact unitary','None','Controlled circuits',14,'Theorem 2','Control acts on circuits with equal input and output widths. It preserves identity and composition. The nine additional axioms use at most three qubits.'],
  ['poly','Value-controlled qudits','Qutrits and qudits','All finite d ≥ 2','Exact unitary','None','Controlled circuits',13,'Theorem 4.17','Cₖ(f) applies f only when the control has value k, where k = 0,…,d−1. For a qutrit, C₂(f) applies f on |2⟩ and leaves the |0⟩ and |1⟩ branches unchanged.']
].map(([id,name,group,dim,sem,aux,syntax,page,theorem,detail])=>({
  id,name,group,dim,sem,aux,syntax,page,theorem,detail,
  paper:({projective:'minimal',ancilla:'extensions',iso:'extensions',discard:'extensions'})[id]||id,
  complete:['tofhad','bscs'].includes(id)?3:Infinity,open:['tofhad','bscs'].includes(id),minimal:['minimal','projective'].includes(id)?Infinity:null
}));
// Do not add these to SETS. They use the illustrated editions and theory
// pages. Those are loaded lazily, after this file, only on the relevant routes.
const widthEditions=[
  ['selinger','selinger',10,'Proposition 7.1'],
  ['stabilizer','stabilizer',9,'Proposition 5.7'],
  ['orderedQ','makary',5,'Proposition 3.2'],
  ['orderedR','makary',5,'Proposition 3.2'],
  ['bst','bst',2,'Theorem 2.1'],
  ['acr','acr',11,'Propositions 5.5 and 6.4'],
  ['dyadic','dyadic',1,'Theorem 1.1','dyadicx'],
  ['qcoriginal','universal',12,'Theorem 38'],
  ['qcsimplified','extensions',8,'Theorem 11'],
  ['alternativeqc','minimal',9,'Theorems 5.2 and 5.4']
].map(([id,paper,page,theorem,edition=id])=>{
  const {name,group,dim,sem,aux,syntax}=[...MAP_SETS,...MAP_MORE].find(row=>row.id===widthFamily[id]);
  return {id,paper,page,theorem,edition,name,group,dim,sem,aux,syntax,
    complete:id==='bst'?2:Infinity,only:id==='bst'?2:null,
    minimal:['orderedQ','orderedR','dyadic','alternativeqc'].includes(id)?Infinity:null};
});
// Width counts the input circuit's wires. Direct sums and auxiliary blocks
// belong to the proof language, so these rows never inherit fixed-gate results.
const piOperations='Permutations, sequential composition (∘), tensor products (⊗) and direct sums (⊕).';
const widthPrograms=[
  ['sqrtpiqubit','Qubit Clifford','ω, H, S, CZ',18,'Theorem 16'],
  ['sqrtpict','Clifford+T','ω, H, S, T, CZ',21,'Theorem 19'],
  ['sqrtpigaussian','Gaussian qubits','ωH, S, CZ, CCZ',25,'Theorem 25','The Gaussian Clifford+T fragment uses K = (ωH)⁻¹. Conjugating Z, CZ and CCZ on the target by ωH gives X, CX and CCX.'],
  ['pikgaussian','Gaussian qubits','ωH, S, CZ, CCZ',8,'Theorem 2','Π₂ presents the unitaries over ℤ[1/2,i].'],
  ['pik','Clifford+T','H, T, CZ',21,'Theorem 20'],
  ['cyclotomic','Clifford-cyclotomic','H, Rₖ, CZ',21,'Theorem 20','For k ≥ 3, Rₖ = 1 ⊕ ζₖ. This gives T at k = 3 and √T at k = 4.'],
  ['pikchannels','Quantum channels','Πₖ, prepare, discard, measure',30,'Corollary 34 and Theorem 35','Embedded reversible programs are compared up to global phase and auxiliary blocks.']
].map(([id,name,gates,page,theorem,detail])=>{
  const root=id.startsWith('sqrtpi'),channel=id==='pikchannels';
  const blocks=id==='pik'||id==='cyclotomic';
  const language=root?'√Π':id==='pikgaussian'?'Π₂':id==='pik'?'Π₃':'Πₖ';
  const aux=blocks?'Auxiliary blocks':channel?'Discard':'None';
  const syntax=channel?'Measurement':'Direct sums';
  const phase=id==='pikgaussian'?'ζ₂':id==='pik'?'ζ₃':'ζₖ';
  const scalar=id==='pikgaussian'?'i':id==='pik'?'exp(iπ/4)':'exp(2πi/2ᵏ)';
  const generators=root?null:'Scalar '+phase+' = '+scalar+' and V = √X = HSH';
  return {id,name,gates,page,theorem,detail,aux,syntax,language,phase,generators,dim:'Qubits',group:'Discrete qubits',
    paper:root?'sqrtpi':'freequantum',theory:root?'sqrtpifragments':channel?id:'pik',
    variant:language+' · '+(blocks?'direct sums and auxiliary blocks':channel?'measurement':'direct sums'),
    sem:channel?'Channel':'Exact unitary',complete:id==='sqrtpict'?2:Infinity,minimal:null,
    claim:root?'Derivations in √Π may use direct sums and tensor products.':
      channel?'Add preparation, discard, measurement and classical control. Two programs are provably equal exactly when they denote the same channel.':
      blocks?'At any width, if f and g denote the same unitary, '+language+' proves f ⊕ a = g ⊕ b. The auxiliary blocks a and b may differ.':
      'At all widths, Π₂ proves exact equality without auxiliary blocks. Here ωH = VSV is a single scaled Hadamard.'};
});
const LANDSCAPE=[...MAP_SETS,...MAP_MORE,...widthEditions,...widthPrograms];
const mapChoices=[1,2,3,4,5];
function mapStatus(m,w,mode){
  if(m.only&&w!==m.only)return 'unknown';
  if(mode==='complete')return w<=m.complete?'yes':m.open?'open':'unknown';
  if(m.id==='qcoriginal')return 'redundant';
  if(m.id==='selinger'||m.id==='stabilizer')return w===1?'yes':'redundant';
  if(m.minimal&&w<=m.minimal)return 'yes';
  if(m.id==='rev'&&w>=4)return 'open';
  if((m.id==='ct'&&w===2)||(m.id==='cs'&&w===3))return 'partial';
  return 'unknown';
}
