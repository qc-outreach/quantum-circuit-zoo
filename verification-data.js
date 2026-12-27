// EquaCert declaration pins. Keys are Rewrite Zoo result IDs, not paper IDs.
// A main-branch commit alone does not establish human approval.
// For a reviewed claim add its approval URL and merged revision separately
// in approvals below. The proof revision must match the one reviewed.
// Record each decision only after checking the reviewer and the merged diff.
// Shape: approvals[resultID][complete, minimal or normal] = {revision, review, merge}
// Link the approving GitHub review and the merge commit, respectively.
const proofRecords = {
  sources: {
    "archive": {"revision": "3e47983c4cf53e3f85b8d48f6071206b7d050ea1"},
    "clausal": {"revision": "3d4d7647c338383855125ad2ae796e7155a92638", "run": 51861629115},
    "09": {"revision": "38b05e4ece69616d8932510450b7ebbb93874b9c", "run": 51845452675},
    "10": {"revision": "2fddda7208a97fa3dfdcec1f3d662a8b4f523540", "run": 51844800634},
    "11": {"revision": "f1cb583651db8157cfbaa2f0d399670e288e56d8", "run": 51845961103},
    "12": {"revision": "1278d0a60f9a89d54b8a73d91035a6c97a82ecdf", "run": 51845981471},
    "13": {"revision": "f2e23db6533c2fd08e8d287fd5f4639bf093ec09", "run": 51845936482},
  },
  // The original EquaCert results were published directly on main. The
  // authors describe their checks on pp. 10 and 18 of arXiv:2612.27300v1.
  // Numbers follow docs/PROOFS.md. An archive entry alone conveys no review.
  releaseReview: {
    revision: '3e47983c4cf53e3f85b8d48f6071206b7d050ea1',
    normal: {stairs:'§6'},
    matrix: {mlgrey:1, mlgauss:2, mlorth:3, mlscaled:3, mlpi:4, mlclem:5},
    complete: {
      selinger:6, prime:7, stabilizer:8, acr:9,
      affine0:10, affine:10, affquadratic:10, affcubic:10,
      bst:11, bscs:12, realch:13, integral:14, tofhad:14, li:15,
      qubit:16, real:16, qutrit:16, ct:16, cs:16, cnot:16, rev:'§6'
    },
    minimal: {qubit:16, real:16, qutrit:16, ct:16, cs:16, cnot:16}
  },
  approvals: {},
  // Confirmed by a collaborator on 2026-12-27. Keep these decisions separate
  // from the paper's Table 1, GitHub approvals and generated CI records.
  // A reported result without a public proof link must be reassessed when
  // an implementation is attached. Never inherit a review across claims.
  collaboratorReview: {
    revision:'3e47983c4cf53e3f85b8d48f6071206b7d050ea1',
    normal:['qubit','symplectic','qudit','affine','dihedral','alt-n','sym-n'],
    unlinked:{normal:['ma'],synthesis:['cs-two']}
  },
  synthesis: {
    'cs-two': {
      title:'Two-qubit Clifford+CS',
      scope:'Exact synthesis of two-qubit Clifford+CS operators. The review covers the construction. The cost and runtime bounds are reported from the paper.'
    }
  },
  // Table 1, rows 1–5. These certificates do not fill circuit-width cells.
  matrix: {
    "mlgrey": {
      "source": "archive",
      "title": "Greylyn · Cyclotomic unitaries",
      "scope": "Uₙ(𝔻[ω]), 1 ≤ n ≤ 4. Table 3.1 with the two-level swap included.",
      "agda": "Agda/Examples/Groups/Clifford+T-2qubit-TwoLevel/MainTheorem.agda#L54",
      "lean": "Lean/QCert/Greylyn/Theorem.lean#L21"
    },
    "mlgauss": {
      "source": "archive",
      "title": "Bian–Selinger · Gaussian dyadics",
      "scope": "Uₙ(𝔻[i]), all positive dimensions. Figure 1 uses K = ω⁻¹H.",
      "agda": "Agda/Examples/Groups/Clifford+CS-TwoLevel/MainTheorem.agda#L52",
      "lean": "Lean/QCert/BianSelingerUn/Theorem.lean#L18"
    },
    "mlorth": {
      "source": "archive",
      "title": "Li–Ross–Selinger · Dyadic orthogonal matrices",
      "scope": "Oₙ(𝔻), all positive dimensions. Table 1 with four-level K.",
      "agda": "Agda/Examples/Groups/CCX+HH-TwoLevel/MainTheorem.agda#L55",
      "lean": "Lean/QCert/LiRossSelinger/Theorem.lean#L39"
    },
    "mlscaled": {
      "source": "archive",
      "title": "Li–Ross–Selinger · Scaled integral matrices",
      "scope": "Lₙ for even n ≥ 2. Tables 1 and 2 including the repaired (7d).",
      "agda": "Agda/Examples/Groups/CCX+HH-TwoLevel/MainTheorem.agda#L87",
      "lean": "Lean/QCert/LiRossSelinger/Theorem.lean#L56"
    },
    "mlpi": {
      "source": "archive",
      "title": "Fang–Heunen–Kaarsgaard · Hadamard-Π",
      "scope": "Oₙ(ℤ[1/√2]), all positive dimensions. Figure 6 with the repaired completeness proof.",
      "agda": "Agda/Examples/Groups/Real-Clifford+CH-TwoLevel/MainTheorem.agda#L68",
      "lean": "Lean/QCert/HadamardPi/Theorem.lean#L27"
    },
    "mlclem": {
      "source": "archive",
      "title": "Clément · Real orthogonal matrices",
      "scope": "Oₙ(ℤ[1/√2]), all positive dimensions. Lean includes (22) at n = 2. Agda encodes reverse pairs by conjugation.",
      "agda": "Agda/Examples/Groups/Real-Clifford+CH-TwoLevel-Clement/Thesis/MainTheorem.agda#L51",
      "lean": "Lean/QCert/Clement2019/Theorem.lean#L37"
    }
  },
  // Match a normal form by its own declaration. A presentation for the same
  // gates can use different representatives or avoid normalisation entirely.
  normal: {
    qubit: {
      source:'archive', title:'Recursive Clifford form',
      scope:'Every qubit Clifford circuit reduces to a unique normal circuit, including its scalar phase.',
      lean:'Lean/QCert/SelingerClifford/Theorem.lean#L49-L58'
    },
    real: {
      source:'archive', title:'Typed Clifford form',
      scope:'Every real Clifford circuit reduces to a unique normal circuit, including the sign.',
      lean:'Lean/QCert/RealStabilizer/Theorem.lean#L45-L52'
    },
    'real-one': {
      source:'archive', title:'Alternating H and Z',
      scope:'On one qubit the 16 alternating forms give distinct matrices. Every H and Z word reduces to one of them.',
      agda:'Agda/Examples/Groups/Real-Clifford+CH/OneQubit.agda#L282-L342'
    },
    qutrit: {
      source:'archive', title:'Qutrit Z and X layers',
      scope:'The normal forms, with phase exponent modulo 6, are in bijection with the qutrit Clifford group at each width.',
      lean:'Lean/QCert/QutritClifford/Count.lean#L107-L136'
    },
    symplectic: {
      source:'archive', title:'Symplectic normal form',
      scope:'In odd prime dimension each symplectic action has a unique representative.',
      declarations:[
        ['Agda · Existence','Agda/Examples/Groups/Symplectic/Surjectivity.agda#L423-L435'],
        ['Agda · Uniqueness','Agda/Examples/Groups/Symplectic/Normalization/NF-Inj.agda#L164-L171']
      ]
    },
    qudit: {
      source:'archive', title:'Clifford form with Pauli correction',
      scope:'In odd prime dimension the symplectic form and a Pauli correction specify the Clifford up to global phase.',
      declarations:[
        ['Agda · Existence','Agda/Examples/Groups/Symplectic/Surjectivity.agda#L423-L435'],
        ['Agda · Uniqueness','Agda/Examples/Groups/Symplectic/Normalization/NF-Inj.agda#L164-L171'],
        ['Lean · Pauli correction','Lean/QCert/QuditClifford/PauliInj.lean#L250-L270']
      ]
    },
    ma: {
      title:'Matsumoto–Amano form',
      scope:'The review covers the single-qubit Clifford+T normal form. The T-count bound is a separate result.'
    },
    affine: {
      source:'archive', title:'Lafont ladders',
      scope:'An invertible affine map on bits has a unique linear ladder followed by a translation.',
      declarations:[
        ['Agda · Ladders','Agda/Examples/Groups/CNOT+Dihedral/Linear/Steps.agda#L314-L320'],
        ['Agda · Uniqueness','Agda/Examples/Groups/CNOT+Dihedral/Linear/Completeness.agda#L122-L134'],
        ['Agda · Translations','Agda/Examples/Groups/CNOT+Dihedral/Affine.agda#L108-L125']
      ]
    },
    dihedral: {
      source:'archive', title:'Ordered parity phases',
      scope:'The Amy–Chen–Ross normal form for CNOT-dihedral circuits with X, CX and T includes the scalar phase.',
      declarations:[
        ['Lean · Existence','Lean/QCert/CNOTDihedral/Complete.lean#L101-L112'],
        ['Lean · Uniqueness','Lean/QCert/CNOTDihedral/Complete.lean#L127-L156']
      ]
    },
    'alt-n': {
      source:'archive', title:'Alt(N) · Three-cycle stairs',
      scope:'Lafont’s normal form for even permutations on N wires uses adjacent 3-cycles.',
      declarations:[
        ['Agda · Existence','Agda/Examples/Groups/Alternating/Surjectivity.agda#L103'],
        ['Agda · Uniqueness','Agda/Examples/Groups/Alternating/UniqueNormalForm.agda#L60']
      ]
    },
    'sym-n': {
      source:'archive', title:'Sym(N) · Swap stairs',
      scope:'Lafont’s normal form for permutations on N wires uses adjacent swaps.',
      declarations:[
        ['Agda · Normalisation','Agda/Examples/Groups/Symmetric/Normalization.agda#L466-L497'],
        ['Agda · Uniqueness','Agda/Examples/Groups/Symmetric/UniqueNormalForm.agda#L90-L93']
      ]
    },
    stairs: {
      source:'archive', title:'Gray-code stairs',
      scope:'On four bits, canonical circuits correspond bijectively to even permutations of the 16 basis strings (EquaCert, Theorem 6.2).',
      agda:'Agda/Examples/Groups/Alt16-RevCir/MainTheorem.agda#L235-L248',
      lean:'Lean/QCert/Alt16RevCir/MainTheorem.lean#L226-L239'
    },
    'phase-affine': {
      source:'archive', title:'Polynomial phase form',
      partial:{
        scope:'Agda checks the phase and affine decomposition. The Zoo has no separate check of uniqueness in the stated polynomial basis.',
        agda:'Agda/Examples/Groups/Qupit-Phase-Affine/Completeness/Layered.agda#L281'
      }
    },
    clausal: {
      source:'clausal', title:'Clausal form',
      scope:'Proposition C.18 characterises restriction idempotents by lists of parity tests in the named-control calculus. The lists need not be unique.',
      agda:'Agda/Typed/ClausalForm.agda#L76'
    }
  },
  results: {
    acr: {
      "source": "archive",
      "title": "Amy–Chen–Ross · CNOT-dihedral",
      "scope": "All widths. Exact phases, X, T, CNOT and R1–R13 with swap rules.",
      "agda": "Agda/Examples/Groups/CNOT+Dihedral/MainTheorem.agda#L38",
      "lean": "Lean/QCert/CNOTDihedral/Theorem.lean#L21"
    },
    affcubic: {
      "source": "archive",
      "title": "Blake · Cubic phases",
      "scope": "All widths for each prime p > 3. Agda assumes an injective phase character in a commutative ring with involution. Lean uses complex matrices.",
      "agda": "Agda/Examples/Groups/Qupit-Phase-Affine/MainTheorem.agda#L144",
      "lean": "Lean/QCert/PhaseAffine/Theorem.lean#L97"
    },
    affine: {
      "source": "archive",
      "title": "Blake · Linear phases",
      "scope": "All widths for each prime p. Agda assumes an injective phase character in a commutative ring with involution. Lean uses complex matrices.",
      "agda": "Agda/Examples/Groups/Qupit-Phase-Affine/MainTheorem.agda#L94",
      "lean": "Lean/QCert/PhaseAffine/Theorem.lean#L87"
    },
    affine0: {
      "source": "archive",
      "title": "Blake · Affine qudits",
      "scope": "All widths for each prime p. Agda assumes an injective phase character in a commutative ring with involution. Lean uses complex matrices.",
      "agda": "Agda/Examples/Groups/Qupit-Phase-Affine/MainTheorem.agda#L69",
      "lean": "Lean/QCert/PhaseAffine/Theorem.lean#L82"
    },
    affquadratic: {
      "source": "archive",
      "title": "Blake · Quadratic phases",
      "scope": "All widths for each odd prime p. Agda assumes an injective phase character in a commutative ring with involution. Lean uses complex matrices.",
      "agda": "Agda/Examples/Groups/Qupit-Phase-Affine/MainTheorem.agda#L119",
      "lean": "Lean/QCert/PhaseAffine/Theorem.lean#L92"
    },
    bscs: {
      "source": "archive",
      "title": "Bian–Selinger · Clifford+CS",
      "scope": "Exactly three qubits. Figure 2 uses i, K = ω⁻¹H, S and adjacent CS. The scalar ω is not free.",
      "agda": "Agda/Examples/Groups/Clifford+CS-3qubit/MainTheorem.agda#L73",
      "lean": "Lean/QCert/CliffordCS3/Theorem.lean#L30"
    },
    bst: {
      "source": "archive",
      "title": "Bian–Selinger · Clifford+T",
      "scope": "Exactly two qubits. Figure 1 uses ω, H, S, T, CZ and twenty relations.",
      "agda": "Agda/Examples/Groups/Clifford+T-2qubit/MainTheorem.agda#L71",
      "lean": "Lean/QCert/CliffordT2/Theorem.lean#L30"
    },
    cnot: {
      "source": "archive",
      "title": "Blake · CNOT-dihedral",
      "scope": "All widths. Structural wire permutations.",
      "agda": "Agda/Examples/Independence/CNOT-Dihedral/MainTheorem.agda#L37",
      "lean": "Lean/QCert/Minimality/Theorems.lean#L211",
      "independenceLean": "Lean/QCert/Minimality/Theorems.lean#L240",
      "independence": "All arities. Necessity of each axiom on its own wires, without a lower bound on the size of other presentations. Structural wire permutations."
    },
    cnotcat: {
      "source": "12",
      "title": "Cockett–Comfort–Srinivasan · The category CNOT",
      "scope": "Proposition C.26 only. Equality of partial bit maps implies derivability at all input and output widths. The proof uses named control wires. Fullness in Theorem C.27 is separate.",
      "agda": "Agda/Typed/CNOT/Sound.agda#L78"
    },
    controlledonewire: {
      "source": "09",
      "title": "Delorme 3.33 · Controlled one-qubit words",
      "scope": "Theorem 3.33 only. One target with any number of shared controls. Lean checks the real and complex instance. Agda is parametric. The general QC theorem is separate.",
      "agda": "Agda/Typed/DelormeAnalytic.agda#L30",
      "lean": "Lean/QCert/Delorme/Sectors.lean#L200"
    },
    cs: {
      "source": "archive",
      "title": "Blake · Clifford+CS+ω",
      "scope": "Width ≤ 3. Structural wire permutations.",
      "agda": "Agda/Examples/Independence/Clifford+CS/MainTheorem.agda#L39",
      "lean": "Lean/QCert/Minimality/Theorems.lean#L193",
      "partial": {
        "rules": "rule I",
        "agda": "Agda/Examples/Independence/Clifford+CS/Minimality.agda#L187",
        "lean": "Lean/QCert/Minimality/Theorems.lean#L250"
      },
      "independenceLean": "Lean/QCert/Minimality/Theorems.lean#L237",
      "independence": "Arity ≤ 2. Necessity of each axiom on its own wires, without a lower bound on the size of other presentations. Structural wire permutations."
    },
    ct: {
      "source": "archive",
      "title": "Blake · Clifford+T",
      "scope": "Width ≤ 2. Structural wire permutations.",
      "agda": "Agda/Examples/Independence/Clifford+T/MainTheorem.agda#L40",
      "lean": "Lean/QCert/Minimality/Theorems.lean#L136",
      "partial": {
        "rules": "CPh, B and CZ",
        "agda": "Agda/Examples/Independence/Clifford+T/Minimality.agda#L166",
        "lean": "Lean/QCert/Minimality/Theorems.lean#L244"
      },
      "independenceLean": "Lean/QCert/Minimality/Theorems.lean#L234",
      "independence": "Arity ≤ 1. Necessity of each axiom on its own wires, without a lower bound on the size of other presentations. Structural wire permutations."
    },
    cxr: {
      "source": "11",
      "title": "Makary · Linear dyadic CNOT–dihedral",
      "scope": "Theorem 8.4. Linear signature with CX and Rₖ. All widths and all k ≥ 2.",
      "agda": "Agda/Typed/DyadicCNOT.agda#L25"
    },
    dyadic: {
      "source": "11",
      "title": "Makary · Affine dyadic CNOT–dihedral",
      "scope": "Theorem 8.4. Affine signature with CX, Rₖ, X and a scalar. All widths and all k ≥ 2.",
      "agda": "Agda/Typed/DyadicCNOT.agda#L25"
    },
    integral: {
      "source": "archive",
      "title": "Amy–Ross–Wesley · Repaired integral presentation",
      "scope": "Exactly three qubits. Corrected Σ₁ circuit presentation of O₈(ℤ[1/2]), including NK, CCZ and the missing r_K.",
      "agda": "Agda/Examples/Groups/CCX+H-3qubit-RS/Circuits/Presentation.agda#L42",
      "lean": "Lean/QCert/ToffoliHadamardRS/Theorem.lean#L65"
    },
    li: {
      "source": "archive",
      "title": "Li et al. · Qutrit Clifford",
      "scope": "All widths. The eighteen C1–C18 relations with −ω, H, S and CZ include exact phases.",
      "agda": "Agda/Examples/Groups/Qutrit-Clifford/MainTheorem.agda#L53",
      "lean": "Lean/QCert/QutritClifford/Theorem.lean#L105"
    },
    makqubit: {
      "source": "13",
      "title": "Makary · Symmetric complex Clifford",
      "scope": "Proposition 6.1. Seven rules with structural swaps and exact global phase. All widths.",
      "agda": "Agda/Typed/Makary.agda#L48"
    },
    makreal: {
      "source": "13",
      "title": "Makary · Symmetric real Clifford",
      "scope": "Proposition 6.1. Seven rules with structural swaps and exact sign. All widths.",
      "agda": "Agda/Typed/Makary.agda#L40"
    },
    orderedQ: {
      "source": "13",
      "title": "Makary · Ordered complex Clifford",
      "scope": "Proposition 3.2. Eight complex Clifford equations for ordered wires. Exact phase at every width.",
      "agda": "Agda/Typed/Makary.agda#L25"
    },
    orderedR: {
      "source": "13",
      "title": "Makary · Ordered real Clifford",
      "scope": "Proposition 3.2. Ten real Clifford equations for ordered wires. Exact sign at every width.",
      "agda": "Agda/Typed/Makary.agda#L17"
    },
    prime: {
      "source": "archive",
      "title": "Bian, Li et al. · Qudit Clifford",
      "scope": "All widths for each odd prime p and primitive root g. C0–C15, including phases. Agda presents the algebraic Clifford model. Lean proves exact matrix completeness.",
      "agda": "Agda/Examples/Groups/Clifford+MinusOne/Qupit/MainTheorem.agda#L63",
      "lean": "Lean/QCert/QuditClifford/Theorem.lean#L70"
    },
    qubit: {
      "source": "archive",
      "title": "Blake · Qubit Clifford",
      "scope": "All widths. Structural wire permutations.",
      "agda": "Agda/Examples/Independence/Clifford/MainTheorem.agda#L37",
      "lean": "Lean/QCert/Minimality/Theorems.lean#L82",
      "independenceLean": "Lean/QCert/Minimality/Theorems.lean#L224",
      "independence": "All arities. Necessity of each axiom on its own wires, without a lower bound on the size of other presentations. Structural wire permutations."
    },
    qutrit: {
      "source": "archive",
      "title": "Blake · Qutrit Clifford",
      "scope": "All widths. Structural wire permutations. The corrected Euler scalar is ω₁₂.",
      "agda": "Agda/Examples/Independence/Qutrit-Clifford/MainTheorem.agda#L39",
      "lean": "Lean/QCert/Minimality/Theorems.lean#L113",
      "independenceLean": "Lean/QCert/Minimality/Theorems.lean#L230",
      "independence": "Arity ≤ 2. Necessity of each axiom on its own wires, without a lower bound on the size of other presentations. Structural wire permutations. The corrected Euler scalar is ω₁₂."
    },
    real: {
      "source": "archive",
      "title": "Blake · Real Clifford",
      "scope": "All widths. Structural wire permutations.",
      "agda": "Agda/Examples/Independence/Real-Clifford/MainTheorem.agda#L37",
      "lean": "Lean/QCert/Minimality/Theorems.lean#L97",
      "independenceLean": "Lean/QCert/Minimality/Theorems.lean#L227",
      "independence": "All arities. Necessity of each axiom on its own wires, without a lower bound on the size of other presentations. Structural wire permutations."
    },
    realch: {
      "source": "archive",
      "title": "Clément · Real Clifford+CH",
      "scope": "All widths. H, Z, CZ and CH, without ancillas. Includes a rule family indexed by n ≥ 5.",
      "agda": "Agda/Examples/Groups/Real-Clifford+CH/MainTheorem.agda#L42",
      "lean": "Lean/QCert/RealCliffordCH/Theorem.lean#L101"
    },
    rev: {
      "source": "archive",
      "title": "X, CX, CCX · completeness through four bits",
      "scope": "One to four bits, without ancillas. The proof of completeness is specific to each width.",
      "agda": [
        "Agda/Examples/Groups/Alt16-RevCir/Width1.agda#L111",
        "Agda/Examples/Groups/Alt16-RevCir/Width2.agda#L160",
        "Agda/Examples/Groups/Alt16-RevCir/Width3.agda#L243",
        "Agda/Examples/Groups/Alt16-RevCir/MainTheorem.agda#L199"
      ],
      "lean": [
        "Lean/QCert/Alt16RevCir/MainTheorem.lean#L198",
        "Lean/QCert/Alt16RevCir/MainTheorem.lean#L200",
        "Lean/QCert/Alt16RevCir/MainTheorem.lean#L202",
        "Lean/QCert/Alt16RevCir/MainTheorem.lean#L169"
      ]
    },
    rigperm: {
      "source": "10",
      "title": "Heunen–Kaarsgaard–Lemonnier · Controlled bit permutations",
      "scope": "Theorem 9. All widths, including zero, with nested positive and negative controls. Covers completeness and synthesis.",
      "agda": "Agda/Typed/Rig.agda#L151"
    },
    selinger: {
      "source": "archive",
      "title": "Selinger · Qubit Clifford",
      "scope": "All widths. Exact scalar ω, H, S, CZ and C1–C15.",
      "agda": "Agda/Examples/Groups/Qubit-Clifford/MainTheorem.agda#L39",
      "lean": "Lean/QCert/SelingerClifford/Theorem.lean#L72"
    },
    stabilizer: {
      "source": "archive",
      "title": "Makary–Ross–Selinger · Real Clifford",
      "scope": "All widths. Exact signs, H, Z, CZ and R1–R16.",
      "agda": "Agda/Examples/Groups/Real-Clifford/MainTheorem.agda#L42",
      "lean": "Lean/QCert/RealStabilizer/Theorem.lean#L67"
    },
    tofhad: {
      "source": "archive",
      "title": "Amy–Ross–Wesley · Toffoli–Hadamard",
      "scope": "Exactly three qubits. Corrected Figures 4, 7 and 8 present L₈, including the missing r_K.",
      "agda": "Agda/Examples/Groups/CCX+H-3qubit-Tietze/MainTheorem.agda#L74",
      "lean": "Lean/QCert/ToffoliHadamard/Theorem.lean#L70"
    },
  }
};

// Keep the archive and each reviewed revision pinned. The curated records
// above also work offline if the generated file is temporarily unavailable.
proofRecords.indexedMinimal={};
if(typeof equaCertChecks!=='undefined'){
  for(const kind of ['complete','minimal']){
    for(const [id,p] of Object.entries(equaCertChecks[kind])){
      const base=proofRecords.results[id],review=proofRecords.approvals[id]?.[kind];
      if(base?.source==='archive'||(review&&review.revision!==p.revision))continue;
      const source='ci-'+kind+'-'+id;
      proofRecords.sources[source]={revision:p.revision,run:p.run};
      if(kind==='minimal'){
        if(!base?.independence)proofRecords.indexedMinimal[id]={
          source,title:p.title,agda:p.agda,independence:p.scope,indexedOnly:true
        };
      }else{
        proofRecords.results[id]={
          ...base,source,title:base?.title||p.title,scope:base?.scope||p.scope,
          agda:p.agda,lean:p.lean,lemmas:p.lemmas,indexedOnly:!base
        };
      }
    }
  }
}
