'use strict';

// Keep citation keys stable. Theorem numbers refer to the linked versions.
// A paper may describe multiple languages or serve as a proof dependency.
Object.assign(PAPERS.blake, {
  topic: 'Discrete circuits',
  scope: 'Theorems 22 and 37 give separate bounds for completeness and independence. Figure 8 records witnesses for individual rules.'
});
Object.assign(PAPERS.prime, {
  topic: 'Discrete circuits',
  scope: 'Theorem 4.4 uses 18 symplectic relations (Figure 9) up to Pauli corrections and global phase. Theorem 4.10 gives exact equality at every width using the 16 rules in Figure 1, each on at most three wires.'
});
Object.assign(PAPERS.equa, {
  topic: 'Verification',
  scope: 'Figure 6 distinguishes circuit results from their matrix dependencies. Theorem 6.1 concerns X, CX and CCX on one to four bits.'
});
Object.assign(PAPERS.li, {
  topic: 'Discrete circuits',
  scope: 'Theorem 4.4 covers any number of qutrits with generators −ω, H, S and CZ. The scalar and Fourier conventions differ from Blake’s.'
});

Object.assign(PAPERS, {
  makary: {
    title: 'Minimum Presentations of Real and Complex Clifford Operators',
    authors: 'Justin Makary', short: 'Makary', venue: 'Preprint', year: 2026, id: '2612.04550',
    topic: 'Discrete circuits',
    note: 'With ordered wires, the minima are ten equations for real Clifford and eight for complex Clifford. With structural wire permutations, both minima are seven. Supplement B derives Blake’s equations from the new lists.',
    scope: 'Theorems 5.3 and 6.3 count fixed-arity equations for specified gate signatures, with exact phases and no ancillas. Section 6.2 relates the CZ and CX conventions.'
  },
  dyadic: {
    title: 'Minimum Presentations of Dyadic CNOT-Dihedral Operators',
    authors: 'Justin Makary', short: 'Makary', venue: 'Preprint', year: 2026, id: '2612.09396',
    topic: 'Discrete circuits',
    note: 'For CNOT and a phase gate Rₖ of angle 2π/2ᵏ, the minimum is k + 4 equations. Adding X and an explicit scalar raises it to k + 8. At k = 3 these counts are seven and eleven.',
    scope: 'Theorem 1.1 assumes k ≥ 2, structural wire permutations and no ancillas at any width. By Corollary B.1, naming h distinct lower rotations as gates adds h unary equations to either minimum. For example, naming S = T² at k = 3 gives eight and twelve equations.'
  },
  ch: {
    title: 'A Complete Equational Theory for Real-Clifford+CH Quantum Circuits',
    authors: 'Alexandre Clément', short: 'Clément', venue: 'LICS 2026', year: 2026, id: '2602.06644',
    topic: 'Discrete circuits',
    note: 'Adding controlled Hadamard to real Clifford gates gives a discrete universal fragment with a complete set of circuit equations.',
    scope: 'Theorem 8.9 applies to any number of qubits without ancillas. Figure 4 gives the circuit equations, including a family at every width n ≥ 5.'
  },
  affine: {
    title: 'Completeness for Prime-Dimensional Phase-Affine Circuits',
    authors: 'Colin Blake', short: 'Blake', venue: 'QPL 2026', year: 2026, id: '2603.06466',
    topic: 'Discrete circuits',
    note: 'A normal form separates reversible affine transformations from diagonal phases. Polynomial degree determines which phase gates enter the presentation.',
    scope: 'Theorems 1 and 2 cover the affine and phase-affine languages. Definition 12 allows linear phases for any prime d, quadratic phases for odd primes and cubic phases for primes greater than three. Appendix E presents the groups SLₙ, GLₙ and GAₙ over prime fields separately. For SLₙ, the Steinberg relations (Stein1)–(Stein3) suffice when n ≥ 3 (Theorem 4).'
  },
  tofhad: {
    title: 'A Sound and Complete Equational Theory for 3-Qubit Toffoli-Hadamard Circuits',
    authors: 'Matthew Amy, Neil J. Ross and Scott Wesley', short: 'Amy, Ross and Wesley', venue: 'QPL 2024', year: 2024, id: '2407.11152',
    topic: 'Discrete circuits',
    note: 'The proof starts with symmetries of the E₈ lattice, obtains equations for Toffoli and paired Hadamards, then extends them to single Hadamards.',
    scope: 'Theorem 6.3 concerns X, CX, CCX and H on three qubits.'
  },
  selinger: {
    title: 'Generators and relations for n-qubit Clifford operators',
    authors: 'Peter Selinger', short: 'Selinger', venue: 'Logical Methods in Computer Science', year: 2015, id: '1310.6813',
    topic: 'Discrete circuits',
    note: 'The rewrite system reduces every Clifford circuit to a unique normal form. Equivalent circuits can therefore be connected through that form.',
    scope: 'Propositions 6.3 and 7.1 cover arbitrary width with adjacent two-qubit gates. Figure 8 gives the relations, including scalar equations.'
  },
  stabilizer: {
    title: 'Generators and Relations for Real Stabilizer Operators',
    authors: 'Justin Makary, Neil J. Ross and Peter Selinger', short: 'Makary, Ross and Selinger', venue: 'QPL 2021', year: 2021, id: '2109.05655',
    topic: 'Discrete circuits',
    note: 'A real Clifford normal form leads to a finite presentation for circuits built from H, Z and CZ. The rules keep track of the scalar sign.',
    scope: 'Proposition 5.7 establishes reduction to normal form at every width using the equations of Figure 1. Appendix A gives an alternative list.'
  },
  acr: {
    title: 'A Finite Presentation of CNOT-Dihedral Operators',
    authors: 'Matthew Amy, Jianxin Chen and Neil J. Ross', short: 'Amy, Chen and Ross', venue: 'QPL 2017 proceedings', year: 2018, id: '1701.00140',
    topic: 'Discrete circuits',
    note: 'Phase polynomials describe the diagonal gates. Combining them with a reversible affine circuit yields a unique normal form for CNOT-dihedral operators.',
    scope: 'Figure 1 and Propositions 5.5 and 6.4 cover CNOT, T and X with structural wiring at arbitrary width. A restriction also covers CNOT and T alone.'
  },
  bst: {
    title: 'Generators and Relations for 2-Qubit Clifford+T Operators',
    authors: 'Xiaoning Bian and Peter Selinger', short: 'Bian and Selinger', venue: 'QPL 2022 proceedings', year: 2023, id: '2204.02217',
    topic: 'Discrete circuits',
    note: 'The authors derive a circuit presentation from Greylyn’s matrix-group presentation using the Reidemeister–Schreier method. They formalise the reduction in Agda.',
    scope: 'Theorem 2.1 and Figure 1 give relations on two qubits for H, S, T, CZ and the scalar ω₈. The proof uses a presentation for four-dimensional matrices.'
  },
  bscs: {
    title: 'Generators and Relations for 3-Qubit Clifford+CS Operators',
    authors: 'Xiaoning Bian and Peter Selinger', short: 'Bian and Selinger', venue: 'QPL 2023', year: 2023, id: '2306.08530',
    topic: 'Discrete circuits',
    note: 'A subgroup calculation and an almost-normal form reduce the presentation to seventeen relations. The authors formalise both stages in Agda.',
    scope: 'Theorem 3.1 and Figure 2 use the scalar i, a scaled Hadamard K, S and adjacent CS gates on three qubits. Blake’s variant uses an explicit eighth root of unity.'
  },
  universal: {
    title: 'A Complete Equational Theory for Quantum Circuits',
    authors: 'Alexandre Clément, Nicolas Heurtel, Shane Mansfield, Simon Perdrix and Benoît Valiron',
    short: 'Clément et al.', venue: 'LICS 2023', year: 2023, id: '2206.10577',
    topic: 'Universal circuits',
    note: 'The proof uses multi-controlled gates and a translation to linear optical circuits to establish completeness for unitary qubit circuits.',
    scope: 'Theorem 38 treats exact equality at arbitrary width with H, CNOT, continuously parameterised phase gates and explicit global phases.'
  },
  extensions: {
    title: 'Quantum Circuit Completeness: Extensions and Simplifications',
    authors: 'Alexandre Clément, Noé Delorme, Simon Perdrix and Renaud Vilmart',
    short: 'Clément et al.', venue: 'CSL 2024', year: 2024, id: '2303.03117',
    topic: 'Universal circuits',
    note: 'The authors simplify the unitary theory and study what changes when circuits can initialise, release or discard qubits. Allowing auxiliary workspace can bound the number of wires in each axiom.',
    scope: 'Theorems 11, 17, 23 and 27 give separate completeness results for unitary circuits, isometries, circuits with ancillas and circuits with discard.'
  },
  minimal: {
    title: 'Minimal Equational Theories for Quantum Circuits',
    authors: 'Alexandre Clément, Noé Delorme and Simon Perdrix', short: 'Clément, Delorme and Perdrix', venue: 'LICS 2024', year: 2024, id: '2311.07476',
    topic: 'Universal circuits',
    note: 'The authors prove independence of a complete family of equations. One schema states that the phase gate P(2π) with any number of controls acts as the identity.',
    scope: 'Theorems 3.11 and 4.8 give completeness and minimality for QC. Theorem 4.5 rules out a uniform bound on axiom width in this ordinary unitary circuit language.'
  },
  control: {
    title: 'Diagrammatic Reasoning with Control as a Constructor, Applications to Quantum Circuits',
    authors: 'Noé Delorme and Simon Perdrix', short: 'Delorme and Perdrix', venue: 'FoSSaCS 2026', year: 2026, id: '2508.21756',
    topic: 'Universal circuits',
    note: 'Control can wrap an entire subcircuit. Making this operation part of the syntax lets a local equation be used inside a controlled context.',
    scope: 'Theorem 2 gives completeness for the controlled qubit theory CQC with relations on at most three qubits. The circuit itself may be wider.'
  },
  prop: {
    title: 'Controlled PROP: Theory and Applications to Quantum Circuits',
    authors: 'Noé Delorme and Simon Perdrix', short: 'Delorme and Perdrix', venue: 'Preprint', year: 2026, id: '2610.23192',
    topic: 'Universal circuits',
    note: 'This treatment of controlled PROPs develops the laws of control functors and applies them to quantum circuit equalities. It is closely related to the authors’ work on control as a constructor.',
    scope: 'The three-qubit bound concerns the local axioms in the controlled language. The structural rules for control are part of the reasoning system.'
  },
  poly: {
    title: 'A Complete Equational Presentation of Qudit Circuits via Polycontrolled PROPs',
    authors: 'Colin Blake', short: 'Blake', venue: 'MFCS 2026', year: 2026, id: '2602.09873',
    topic: 'Universal circuits',
    note: 'A control can select a particular computational basis value. The same diagram shapes give a finite set of axiom schemata across dimensions.',
    scope: 'Theorems 3.1 and 4.17 cover exact unitary circuits with primitive value-controls in every finite dimension d ≥ 2. The local schemata use at most three wires.'
  },
  generalized: {
    title: 'A Complete Equational Theory for Quantum Circuits with Generalized Control',
    authors: 'William Schober and Scott Wesley', short: 'Schober and Wesley', venue: 'QPL 2026', year: 2026, id: '2611.07207',
    topic: 'Universal circuits',
    note: 'A binary operation on two circuits generalises ordinary control using matrix logarithms and exponentials. The authors give an equational theory for this operation.',
    scope: 'The completeness result concerns hierarchical quantum circuits (HQC), whose syntax includes generalised control and circuit exponentiation.'
  },
  thesis: {
    title: 'Wielding Quantum Circuits',
    authors: 'Noé Delorme', short: 'Delorme', venue: 'Doctoral thesis', year: 2026, id: '2612.08764',
    topic: 'Universal circuits',
    note: 'The thesis brings together results on independence, the number of wires needed by an axiom, auxiliary workspace and control as a constructor.',
    scope: 'The ten-axiom theory and the five-axiom controlled theory use different languages. The thesis also studies automated rewriting for a restricted class of equalities.'
  },
  iwama: {
    title: 'A complete set of transformation rules for quantum Boolean circuits with CNOT gates',
    authors: 'Kazuo Iwama and Shigeru Yamashita', short: 'Iwama and Yamashita',
    venue: 'Superlattices and Microstructures', year: 2002, url: 'https://doi.org/10.1006/spmi.2002.1039',
    topic: 'Reversible circuits',
    note: 'An early treatment of local circuit transformations connects completeness to incremental optimisation.',
    scope: 'For the CNOT-based Boolean circuits studied here, equivalent circuits can be transformed into each other by a sequence of the proposed rules.'
  },
  lafont: {
    title: 'Towards an algebraic theory of Boolean circuits',
    authors: 'Yves Lafont', short: 'Lafont', venue: 'Journal of Pure and Applied Algebra', year: 2003,
    url: 'https://doi.org/10.1016/S0022-4049(03)00069-0',
    topic: 'Foundations',
    note: 'Sequential and parallel composition give an algebraic language for circuits. Canonical forms expose the equations needed to relate different gate sequences.',
    scope: 'The principal examples concern basic wiring and linear Boolean circuits. Later affine presentations build on the linear normal form.'
  },
  cnotcat: {
    title: 'The Category CNOT',
    authors: 'Robin Cockett, Cole Comfort and Priyaa Srinivasan', short: 'Cockett, Comfort and Srinivasan',
    venue: 'QPL 2017 proceedings', year: 2018, id: '1707.02348',
    topic: 'Reversible circuits',
    note: 'The authors characterise circuit equality using partial affine isomorphisms between finite-dimensional binary vector spaces.',
    scope: 'Theorem C.27 concerns CNOT, wire swaps and computational ancillas. Circuits can represent partial maps.'
  },
  tofcat: {
    title: 'The Category TOF',
    authors: 'J. R. B. Cockett and Cole Comfort', short: 'Cockett and Comfort', venue: 'QPL 2018 proceedings', year: 2019, id: '1804.10360',
    topic: 'Reversible circuits',
    note: 'A normal form for restriction idempotents helps establish a complete presentation of partial isomorphisms between sets of bit strings.',
    scope: 'Theorem 10.6 allows Toffoli and computational ancillary bits. The semantics include partial maps between different wire counts.'
  },
  comfort: {
    title: 'Circuit Relations for Real Stabilizers: Towards TOF+H',
    authors: 'Cole Comfort', short: 'Comfort', venue: 'Preprint', year: 2019, id: '1904.10614',
    topic: 'Foundations',
    note: 'Translations in both directions relate real stabilizer circuits to the angle-free ZX-calculus. The paper also discusses a possible extension to Toffoli.',
    scope: 'Theorem 5.10 treats CNOT with computational ancillas, H and the scalar √2. Section 6 gives a Toffoli identity (H.F′) and leaves completeness of the proposed extension unsettled in this paper.'
  },
  feng: {
    title: 'A complete set of transformation rules for reversible circuits',
    authors: 'Shiguang Feng and Lvzhou Li', short: 'Feng and Li', venue: 'IEEE TCAD 45(8)', year: 2026, id: '2508.17273',
    topic: 'Reversible circuits',
    note: 'Five rule schemata reduce reversible circuits to a canonical form. Each control may test either bit value.',
    scope: 'Theorems 1–3 allow mixed-polarity Toffoli gates with arbitrarily many controls. Completeness in the fixed X, CX, CCX language is a separate question.'
  },
  fengrefined: {
    title: 'On the completeness of transformation rules in reversible logic synthesis',
    authors: 'Shiguang Feng, Zongxing Xiong and Lvzhou Li', short: 'Feng, Xiong and Li',
    venue: 'Preprint', year: 2026, id: '2607.19059', topic: 'Reversible circuits',
    note: 'For mixed-polarity Toffoli circuits, the original Rule 8 can replace Rule 5 while keeping Rules 1–4. The resulting five rules are complete at every width without ancillas.',
    scope: 'To remove negative controls, flip each negatively controlled bit before and after the corresponding all-positive gate. Theorem 1 compares permutations. With fixed ancillary inputs and garbage outputs, Theorem 2 compares only the Boolean functions on the primary outputs.'
  },
  acuaviva: {
    title: 'CNOT-Distance is NP-complete under all-to-all connectivity',
    authors: 'Antonio Acuaviva, Arturo Acuaviva and Pablo Acuaviva', short: 'Acuaviva et al.',
    venue: 'Preprint', year: 2026, id: '2608.03825', topic: 'Reversible circuits',
    note: 'Deciding whether an invertible binary map can be implemented with at most K CNOT gates is NP-complete on labelled wires with all-to-all connectivity.',
    scope: 'Corollary 4.4 proves APX-hardness without ancillas, with clean ancillas and with borrowed ancillas. A constant-factor approximation is still possible in principle.'
  },
  clementoptics: {
    title: 'Graphical Languages for Quantum Control and Linear Optics',
    authors: 'Alexandre Clément', short: 'Clément', year: 2023, venue: 'Doctoral thesis, Université de Lorraine',
    url: 'https://docnum.univ-lorraine.fr/public/DDOC_T_2023_0093_CLEMENT.pdf', topic: 'Controlled circuits',
    note: 'Chapter 7 studies when coherent control can distinguish two purified channels. It reports unpublished proofs relating iso-equivalence to observations across all control dimensions and to instantaneous feedback in linear optics.',
    scope: 'The delayed-trace semantics is a separate open case (p. 207). The thesis does not include the two reported proofs.'
  },
  normal: {
    title: 'Remarks on Matsumoto and Amano’s normal form for single-qubit Clifford+T operators',
    authors: 'Brett Giles and Peter Selinger', short: 'Giles and Selinger', venue: 'Preprint', year: 2013, id: '1312.6584',
    topic: 'Foundations',
    note: 'A streamlined proof of the Matsumoto–Amano normal form explains how to recognise equal single-qubit operators and minimise the number of T gates.',
    scope: 'Theorems 2.3 and 4.1 give existence and uniqueness on one qubit. T-count measures circuit cost, a separate question from the number of rewrite rules.'
  },
  ding: {
    title: 'How Many Quantum Circuit Identities Are Needed to Generate All Others?',
    authors: 'Yuantian Ding, Nengkun Yu and Xiaokang Qiu', short: 'Ding, Yu and Qiu',
    venue: 'CAV 2026', year: 2026, url: 'https://doi.org/10.1007/978-3-032-32537-2_14',
    topic: 'Verification',
    note: 'Computational experiments investigate how a small collection of circuit identities can generate larger sets of equivalences used in optimisation.',
    scope: 'Definition 4 compares circuits up to global phase. Theorem 7 gives a gate-count bound for relative completeness. Unrestricted completeness and independence require separate arguments.'
  }
});


// Primary sources used by circuit families. Keep the existing bibliography
// keys for papers shared with the synthesis and normal-form catalogues.
Object.assign(PAPERS,{
  crss:{
    title:'Quantum Error Correction via Codes over GF(4)',
    authors:'A. R. Calderbank, E. M. Rains, P. W. Shor and N. J. A. Sloane',short:'Calderbank et al.',
    venue:'IEEE Transactions on Information Theory',year:1998,topic:'Discrete circuits',id:'quant-ph/9608006',
    note:'Section 2 describes the real and complex Clifford groups as normalisers.',
    scope:'The real group acts on a real vector space. The complex construction also allows complex phases.'
  },
  duncanreal:{
    title:'Pivoting makes the ZX-calculus complete for real stabilizers',
    authors:'Ross Duncan and Simon Perdrix',short:'Duncan and Perdrix',
    venue:'QPL 2013 · EPTCS 171',year:2014,topic:'Discrete circuits',id:'1307.7048',
    note:'Section 4.1 gives H, Z and CZ as generators for real Clifford operators.',
    scope:'The diagrammatic completeness result concerns real stabilizers. The Zoo keeps the overall sign in its circuit family.'
  },
  boykin:{
    title:'On Universal and Fault-Tolerant Quantum Computing',
    authors:'P. Oscar Boykin, Tal Mor, Matthew Pulver, Vwani Roychowdhury and Farrokh Vatan',short:'Boykin et al.',
    venue:'FOCS 1999',year:1999,topic:'Discrete circuits',id:'quant-ph/9906054',
    note:'Equation (2) gives the gate set consisting of Hadamard, a π/8 gate and controlled NOT.',
    scope:'Universality here concerns approximation. Exact synthesis requires a separate characterisation.'
  },
  whitedots:{
    title:'White Dots do Matter: Rewriting Reversible Logic Circuits',
    authors:'Mathias Soeken and Michael Kirkedal Thomsen',short:'Soeken and Thomsen',
    venue:'Reversible Computation 2013',year:2013,topic:'Reversible circuits',
    url:'https://msoeken.github.io/papers/2013_rc_2.pdf',
    note:'Definition 1 describes a multiple-control Toffoli gate by a set of literals and a target.',
    scope:'A positive literal tests for one and a negative literal tests for zero. The target lies outside the control set.'
  },
  barenco:{
    title:'Elementary gates for quantum computation',
    authors:'A. Barenco, C. H. Bennett, R. Cleve, D. P. DiVincenzo, N. Margolus, P. Shor, T. Sleator, J. Smolin and H. Weinfurter',short:'Barenco et al.',
    venue:'Physical Review A 52, 3457',year:1995,topic:'Universal circuits',id:'quant-ph/9503016',
    note:'Single-qubit unitaries together with controlled NOT generate every multiqubit unitary.',
    scope:'The elementary gates allow continuously varying single-qubit matrices.'
  },
  quipper:{
    title:'Quipper: A Scalable Quantum Programming Language',
    authors:'Alexander S. Green, Peter LeFanu Lumsdaine, Neil J. Ross, Peter Selinger and Benoît Valiron',short:'Green et al.',
    venue:'PLDI 2013',year:2013,topic:'Universal circuits',id:'1304.3390',
    note:'Section 4.4.2 introduces a block that allocates a zero ancilla and requires its return to zero.',
    scope:'Section 4.2.2 distinguishes an assertion about the final value from discarding a wire.'
  },
  akn:{
    title:'Quantum Circuits with Mixed States',
    authors:'Dorit Aharonov, Alexei Kitaev and Noam Nisan',short:'Aharonov, Kitaev and Nisan',
    venue:'STOC 1998',year:1998,topic:'Universal circuits',id:'quant-ph/9806029',
    note:'The circuit model allows gates acting on mixed states.',
    scope:'Lemma 4 realises a physically admissible operation using a unitary, initialised wires and a partial trace.'
  },
  zxobservables:{
    title:'Interacting Quantum Observables: Categorical Algebra and Diagrammatics',
    authors:'Bob Coecke and Ross Duncan',short:'Coecke and Duncan',
    venue:'New Journal of Physics 13, 043016',year:2011,topic:'Universal circuits',id:'0906.4725',
    note:'Section 2.3 interprets ZX diagrams as linear maps on qubits.',
    scope:'The diagrams include spiders with phases, wires and the Hadamard operation.'
  },
  mobits:{
    title:'Modal quantum theory',
    authors:'Benjamin Schumacher and Michael D. Westmoreland',short:'Schumacher and Westmoreland',
    venue:'Foundations of Physics 42',year:2012,topic:'Controlled circuits',id:'1010.2929',
    note:'A modal bit over the two-element field has three possible nonzero state vectors.',
    scope:'The model assigns possibilities to measurement outcomes. Invertible linear maps act as reversible evolutions.'
  },
  originalqml:{
    title:'A functional quantum programming language',
    authors:'Thorsten Altenkirch and Jonathan Grattage',short:'Altenkirch and Grattage',
    venue:'LICS 2005',year:2005,topic:'Controlled circuits',id:'quant-ph/0409065',
    note:'QML includes a coherent conditional whose branches satisfy an orthogonality condition.',
    scope:'Sections 4.5 and 4.7 describe the conditional and orthogonality. The measurements of the full language are excluded from the pure fragment.'
  },
  reck:{
    title:'Experimental realization of any discrete unitary operator',
    authors:'Michael Reck, Anton Zeilinger, Herbert J. Bernstein and Philip Bertani',short:'Reck et al.',
    venue:'Physical Review Letters 73, 58',year:1994,topic:'Continuous variables',
    url:'https://doi.org/10.1103/PhysRevLett.73.58',
    note:'A decomposition into two-mode transformations implements an arbitrary finite-dimensional unitary optically.',
    scope:'The unitary acts on mode amplitudes. The circuit syntax for passive optics is specified separately.'
  },
  afflag:{
    title:'A Graphical Calculus for Lagrangian Relations',
    authors:'Cole Comfort and Aleks Kissinger',short:'Comfort and Kissinger',
    venue:'ACT 2021 · EPTCS 372',year:2022,topic:'Continuous variables',id:'2105.06244',
    note:'Definitions 4.4 and 4.5 describe affine Lagrangian relations and their composition.',
    scope:'These relations include the empty relation. The phase spaces in the continuous-variable family are real.'
  },
  coisotropic:{
    title:'The Algebra for Stabilizer Codes',
    authors:'Cole Comfort',short:'Comfort',
    venue:'Preprint',year:2023,topic:'Continuous variables',id:'2304.10584',
    note:'Section 4 relates affine coisotropic relations to affine Lagrangian relations with discarded systems.',
    scope:'Theorem 4.5 treats discarding in the relational model over a field.'
  },
  gajewski:{
    title:'Analysis of Groups Generated by Quantum Gates',
    authors:'David C. Gajewski',short:'Gajewski',year:2009,topic:'Synthesis',
    venue:'PhD thesis, University of Toledo',
    url:'https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=toledo1250224470&disposition=inline',
    note:'The thesis studies matrix groups generated by reversible gates and Hadamards.',
    scope:'Section 3.2 gives a constructive reduction to generators.'
  },
  thalgebra:{
    title:'The Toffoli-Hadamard Gate System: an Algebraic Approach',
    authors:'M. L. Dalla Chiara, A. Ledda, G. Sergioli and R. Giuntini',short:'Dalla Chiara et al.',
    venue:'Journal of Philosophical Logic 42, 467–481',year:2013,topic:'Discrete circuits',
    url:'https://doi.org/10.1007/s10992-013-9271-9',
    note:'The authors study the operations induced by Toffoli and Hadamard in quantum computational logic.',
    scope:'The algebraic model describes the semantics of these operations.'
  },
  thtriangle:{
    title:'A ZX-Calculus with Triangles for Toffoli-Hadamard, Clifford+T, and Beyond',
    authors:'Renaud Vilmart',short:'Vilmart',year:2019,topic:'Diagrammatic languages',
    venue:'QPL 2018 · EPTCS 287',id:'1804.03084',
    note:'A triangle generator extends the ZX language for the Toffoli–Hadamard fragment.',
    scope:'Completeness here concerns diagrams. Intermediate steps can use the triangle generator.'
  },
  thpaths:{
    title:'Rewriting and Completeness of Sum-Over-Paths in Dyadic Fragments of Quantum Computing',
    authors:'Renaud Vilmart',short:'Vilmart',year:2024,topic:'Diagrammatic languages',
    venue:'Logical Methods in Computer Science 20(1)',id:'2307.14223',
    note:'Sum-over-paths expressions give a symbolic language for Toffoli–Hadamard circuits.',
    scope:'The rewrite system is complete for this fragment and extends to dyadic phases.'
  },
  syn190806076:{
    title:'Number-Theoretic Characterizations of Some Restricted Clifford+T Circuits',
    authors:'Matthew Amy, Andrew N. Glaudell, Neil J. Ross',short:'Amy, Glaudell & Ross',
    venue:'Quantum 4, 252',year:2020,topic:'Synthesis',id:'1908.06076',
    note:'The paper characterises six gate sets inside Clifford+T by their matrix entries.',
    scope:'With at most one clean ancilla, Corollaries 5.6, 5.11, 5.16, 5.21, 5.27 and 5.31 cover Integral, Toffoli+H, Real, Imaginary, Gaussian and Super-Gaussian respectively.'
  },
  syn12120506:{
    title:'Exact synthesis of multiqubit Clifford+T circuits',
    authors:'Brett Giles, Peter Selinger',short:'Giles & Selinger',
    venue:'Physical Review A 87, 032332',year:2013,topic:'Synthesis',id:'1212.0506',
    note:'Theorem 1 characterises exact Clifford+T synthesis by membership of the matrix entries in ℤ[1/√2, i].',
    scope:'One clean ancilla suffices. Without ancillas an additional determinant condition applies.'
  },
  syn0207001:{
    title:'Synthesis of Reversible Logic Circuits',
    authors:'Vivek V. Shende, Aditya K. Prasad, Igor L. Markov, John P. Hayes',short:'Shende et al.',
    venue:'IEEE Transactions on Computer-Aided Design of Integrated Circuits and Systems',year:2003,topic:'Synthesis',id:'quant-ph/0207001',
    note:'Lemma 7 characterises linear reversible circuits. Theorem 12 treats reversible circuits built from X, CX and CCX.',
    scope:'For four or more bits without extra wires these gates generate exactly the even permutations.'
  },
  syn150106911:{
    title:'Quantum Circuits for Isometries',
    authors:'Raban Iten, Roger Colbeck, Ivan Kukuljan, Jonathan Home, Matthias Christandl',short:'Iten et al.',
    venue:'Physical Review A 93, 032318',year:2016,topic:'Synthesis',id:'1501.06911',
    note:'An isometry embeds the input space into an output space of equal or larger dimension while preserving inner products.',
    scope:'The circuits initialise extra qubits in zero and use controlled NOT and single-qubit gates.'
  },
  syn151002720:{
    title:'Scalable randomised benchmarking of non-Clifford gates',
    authors:'Andrew W. Cross, Easwar Magesan, Lev S. Bishop, John A. Smolin, Jay M. Gambetta',short:'Cross et al.',
    venue:'npj Quantum Information 2, 16012',year:2016,topic:'Synthesis',id:'1510.02720',
    note:'Equation (1) defines a CNOT-dihedral group with a phase gate of finite order.',
    scope:'The quotient removes global phases. The exact circuit presentation retains them.'
  },
  nf160107363:{
    title:'T-count optimization and Reed-Muller codes',
    authors:'Matthew Amy and Michele Mosca',short:'Amy & Mosca',
    venue:'IEEE Transactions on Information Theory',year:2019,topic:'Normal forms',id:'1601.07363',
    note:'Phase polynomials describe circuits generated by CNOT and T. Section 5 allows rotations of arbitrary finite order.',
    scope:'At order eight the minimum T-count is the fewest odd coefficients among equivalent phase polynomials modulo eight.'
  },
  nf200105997:{
    title:'Optimal two-qubit circuits for universal fault-tolerant quantum computation',
    authors:'Andrew N. Glaudell, Neil J. Ross, and Jacob M. Taylor',short:'Glaudell et al.',
    venue:'npj Quantum Information 7, 103',year:2021,topic:'Normal forms',id:'2001.05997',
    note:'Section 2 defines the two-qubit Clifford+CS group.',
    scope:'The authors give a normal form and an exact synthesis algorithm minimising the number of CS gates on two qubits.'
  }
});

PAPERS.iwamaDAC={
  title:'Transformation Rules for Designing CNOT-based Quantum Circuits',
  authors:'Kazuo Iwama, Yahiko Kambayashi and Shigeru Yamashita',short:'Iwama, Kambayashi and Yamashita',
  venue:'DAC 2002 · pp. 419–424',year:2002,topic:'Reversible circuits',
  url:'https://doi.org/10.1145/513918.514026',
  pdf:'https://www.cecs.uci.edu/~papers/compendium94-03/papers/2002/dac02/pdffiles/28_4.pdf',
  note:'Section 3 gives six local transformations for Boolean oracles with clean auxiliary bits.',
  scope:'Theorem 2 connects any two proper circuits computing the same Boolean function. The proof may introduce fresh auxiliary bits.'
};
PAPERS.lafont.pdf='https://www.i2m.univ-amu.fr/perso/yves.lafont/pub/circuits.pdf';
PAPERS.ding.pdf='https://link.springer.com/content/pdf/10.1007/978-3-032-32537-2_14.pdf';

// Compare publication keys without finalising citationYear during catalogue setup.
// The title tie-break matches the a/b/c suffixes for an identical byline and year.
const comparePaperKeys=(()=>{
  const authors=new Intl.Collator('en',{sensitivity:'base'});
  // Split at a coauthor separator so multiword surnames stay intact.
  const surname=p=>p.short.split(/,| (?:and |& |et al\.)/,1)[0];
  return (a,b)=>{
    if(a===b)return 0;
    const x=PAPERS[a],y=PAPERS[b];
    return y.year-x.year||authors.compare(surname(x),surname(y))||
      x.short.localeCompare(y.short,'en')||x.title.localeCompare(y.title,'en');
  };
})();

// Resolve after every bibliography module has loaded. Keep numeric publication
// years intact for ordering and metadata. Break ties deterministically by title.
const citationYear=(()=>{
  let labels;
  return p=>{
    if(!labels){
      labels=new Map();
      const groups=new Map();
      for(const paper of Object.values(PAPERS)){
        const key=paper.short+' '+paper.year;
        if(!groups.has(key))groups.set(key,[]);
        groups.get(key).push(paper);
      }
      for(const group of groups.values()){
        group.sort((a,b)=>a.title.localeCompare(b.title,'en'));
        group.forEach((v,i)=>labels.set(v,String(v.year)+(group.length>1?String.fromCharCode(97+i):'')));
      }
    }
    return labels.get(p)||String(p.year);
  };
})();

PAPERS.arxiv160601904 = {
  "id": "1606.01904",
  "title": "A unified framework for magic state distillation and multi-qubit gate-synthesis with reduced resource cost",
  "authors": "Earl T. Campbell and Mark Howard",
  "short": "Campbell and Howard",
  "year": 2017,
  "venue": "Phys. Rev. A 95, 022316",
  "topic": "Synthesis",
  "note": "Joint synthesis saves T gates. Two disjoint CCZ gates use 13 T gates together instead of 14 separately.",
  "scope": "Corollary 1 gives an ancilla-free upper bound of 6m + 1 for m disjoint CCZs. For m CCZs sharing one control on otherwise disjoint pairs, Theorem 5 and the example on p. 18 give the exact count 4m + 3 in their ancilla-free model.",
  "pdf": "https://arxiv.org/pdf/1606.01904v5",
  "doi": "10.1103/PhysRevA.95.022316"
};

// Search alternative titles and bylines without rewriting the cited paper.
// Keep the original display year and citation suffix stable across the site.
const paperAliases={
  syn220209235:"Andrew N. Glaudell",
  nf171201859:"On the controlled-NOT complexity of controlled-NOT–phase circuits",
  nf160308788:"Optimal design for universal multiport interferometers",
  syn0205115:"Both Toffoli and Controlled-NOT need little help to universal quantum computing",
  syn07122665:"Binary search trees for generalized measurements",
  nf180303228:"Shubhangi Seth",
  syn150403383:"Shawn X. Cui Efficient topological compilation for a weakly integral anyonic model",
  syn0207001:"Reversible Logic Circuit Synthesis",
  nf0303039:"Smaller Circuits for Arbitrary n-qubit Diagonal Computations",
  cutoff:"Cutoff Theorems for the Equivalence of Parameterized Quantum Circuits (Extended)",
  syn151002720:"Scalable randomized benchmarking of non-Clifford gates",
  nf250412710:"Quantum Circuit Synthesis Using the Qudit Phase Gadget Method",
  syn0509161:"Efficient Circuits for Exact-Universal Computation With Qudits",
  nf261001024:"Exact T-counts of Toffoli layers from an isotropy bound",
  syn260817846:"Quantum Circuit for General Unitary: Improved T-count via Block Flattening and Dilation",
  rotations:"1502.07294",
  hadamardpi:"Hadamard-Pi"
};
// arXiv and publication metadata checked 31 December 2026. A related DOI without a
// journal reference is not by itself a publication or peer-review claim.
// Fields: version seen, journal reference, related DOI, optional publication byline.
const sourceEditions={
  prime:["v2"], comfort:["v2"], dyadic:["v1"], fengrefined:["v3"],
  blake:["v3", "", "10.4230/LIPIcs.FSCD.2026.6"],
  li:["v1", "", "10.4204/EPTCS.426.2"],
  ch:["v1", "", "10.4230/LIPIcs.LICS.2026.28"],
  affine:["v4", "", "10.4204/EPTCS.456.3"],
  tofhad:["v3", "", "10.4204/EPTCS.406.1"],
  selinger:["v4", "", "10.2168/LMCS-11(2:10)2015"],
  stabilizer:["v1", "", "10.4204/EPTCS.343.2"],
  acr:["v5", "", "10.4204/EPTCS.266.5"],
  bst:["v3", "", "10.4204/EPTCS.394.2"],
  bscs:["v2", "", "10.4204/EPTCS.384.7"],
  universal:["v2", "", "10.1109/LICS56636.2023.10175801"],
  extensions:["v3", "", "10.4230/LIPIcs.CSL.2024.20"],
  minimal:["v2", "", "10.1145/3661814.3662088"],
  control:["v4", "", "10.1007/978-3-032-22730-0_12"],
  poly:["v3", "", "10.4230/LIPIcs.MFCS.2026.6"],
  generalized:["v1", "", "10.4204/EPTCS.456.11"],
  cnotcat:["v2", "", "10.4204/EPTCS.266.18"],
  tofcat:["v4", "", "10.4204/EPTCS.287.4"],
  feng:["v2", "", "10.1109/TCAD.2025.3641533"],
  crss:["v5", "", "10.1109/18.681315"],
  duncanreal:["v2", "", "10.4204/EPTCS.171.5"],
  boykin:["v1", "", "10.1109/SFFCS.1999.814621"],
  whitedots:["", "", "10.1007/978-3-642-38986-3_16"],
  barenco:["v1", "", "10.1103/PhysRevA.52.3457"],
  quipper:["v1", "", "10.1145/2499370.2462177"],
  akn:["v1", "", "10.1145/276698.276708"],
  zxobservables:["v3", "", "10.1088/1367-2630/13/4/043016"],
  mobits:["v2", "", "10.1007/s10701-012-9650-z"],
  originalqml:["v5", "", "10.1109/LICS.2005.1"],
  afflag:["v2", "", "10.4204/EPTCS.372.24"],
  thtriangle:["v3", "", "10.4204/EPTCS.287.18"],
  thpaths:["v4", "", "10.46298/lmcs-20(1:20)2024"],
  syn190806076:["v3", "", "10.22331/q-2020-04-06-252"],
  syn12120506:["v3", "", "10.1103/PhysRevA.87.032332"],
  syn0207001:["v4", "", "10.1109/tcad.2003.811448"],
  syn150106911:["v4", "", "10.1103/PhysRevA.93.032318"],
  syn151002720:["v1", "", "10.1038/npjqi.2016.12"],
  nf160107363:["v2", "", "10.1109/TIT.2019.2906374"],
  nf200105997:["v4", "", "10.1038/s41534-021-00424-z"],
  dyadicunitary:["v2", "", "10.4204/EPTCS.343.8"],
  dyadicorthogonal:["v2", "", "10.4204/EPTCS.343.11"],
  hadamardpi:["v2", "", "10.1145/3776647"],
  rotations:["", "", "10.1515/jgth-2016-0034"],
  sqrtpi:["v1", "", "10.1145/3632861"],
  freequantum:["v1", "", "10.1073/pnas.2510881123"],
  staton:["", "", "10.1145/2676726.2676999"],
  affinechannels:["v1", "", "10.4204/EPTCS.287.12"],
  discardconstruction:["v1", "", "10.4230/LIPIcs.ICALP.2019.108"],
  rig:["v3", "", "10.4230/LIPIcs.LICS.2026.56"],
  qif:["v2", "", "10.1145/3765903"],
  qml:["v1", "", "10.1016/j.entcs.2006.12.010"],
  pbs:["v2", "", "10.4230/LIPIcs.MFCS.2020.24"],
  cpbs:["v2", "", "10.4230/LIPIcs.MFCS.2022.36"],
  pbschannels:["v1", "", "10.4230/LIPIcs.MFCS.2021.22"],
  cvgsa:["v3", "", "10.4230/LIPIcs.FSCD.2026.7"],
  cvnaga:["v3", "", "10.1103/PhysRevResearch.7.033141"],
  cvlov:["v1", "", "10.4230/LIPIcs.MFCS.2022.35"],
  cvlofi:["v2", "", "10.4230/LIPIcs.CSL.2025.38"],
  cvpath:["v4", "", "10.4204/EPTCS.394.6"],
  cvzw:["v2", "", "10.4204/EPTCS.384.2"],
  linearzx:["v2", "", "10.1145/3209108.3209139"],
  cutoff:["v2", "", "10.4230/LIPIcs.MFCS.2025.85"],
  syn250109339:["v1", "", "10.1109/tit.2026.3678498"],
  arxiv230501674:["v2", "", "10.1109/QCE57702.2023.00095"],
  arxiv250400634:["v1", "", "10.4230/LIPIcs.SAT.2025.28"],
  nf261140581:["v1", "Proc. ACM Program. Lang. 11, POPL, 89 (scheduled January 2027)", "10.1145/3871791"],
  nf13084134:["v1", "Quantum Information and Computation 14, 1261–1276 (2014)", "10.26421/QIC14.15-16-1"],
  nf0701194:["v1", "Chicago Journal of Theoretical Computer Science, Art. 1 (2007)", "10.4086/cjtcs.2007.001"],
  nf160308788:["v2", "Optica 3, 1460–1465 (2016)", "10.1364/OPTICA.3.001460"],
  nf250107939:["v1", "Proc. R. Soc. A 481, 20250035 (2025)", "10.1098/rspa.2025.0035"],
  nf171201557:["v3", "Quantum Science and Technology 4, 015004 (2019)", "10.1088/2058-9565/aad604"],
  nf190705087:["v3", "SODA 2020, 213–229", "10.1137/1.9781611975994.13"],
  syn250921709:["v2", "Machine Learning: Science and Technology 7, 055053 (2026)", "10.1088/2632-2153/aeb648"],
  syn250925702:["v1", "PRX Quantum 7, 033058 (2026)", "10.1103/pxhd-9s9q"],
  syn12126253:["v2", "Quantum Information and Computation 15, 159–180 (2015)", "10.26421/QIC15.1-2-10"],
  syn190309497:["v2", "Canadian Mathematical Bulletin 64, 651–666 (2021)", "10.4153/S0008439520000727"],
  syn231107741:["v2", "Reversible Computation 2024, 238–245", "10.1007/978-3-031-62076-8_15"],
  syn230613158:["v2", "Journal of the American Mathematical Society (in press)", "10.1090/jams/1091"],
  syn230511305:["v1", "Reversible Computation 2023, 169–209", "10.1007/978-3-031-38100-3_12"],
  syn0205115:["v2", "Quantum Information and Computation 3, 84–92 (2003)", "10.26421/QIC3.1-7"],
  syn11086264:["v1", "Journal of the European Mathematical Society 14, 1455–1511 (2012)", "10.4171/JEMS/337"],
  syn230312979:["v1", "DAC 2023, 1–6", "10.1109/DAC56929.2023.10247925"],
  syn210806150:["v3", "IEEE TCAD 42, 3301–3314 (2023)", "10.1109/TCAD.2023.3244885"],
  syn220310236:["v4", "SIAM Journal on Matrix Analysis and Applications 45, 801–827 (2024)", "10.1137/22M1484298"],
  nf201107970:["v1", "Quantum Information Processing 20, 341 (2021)", "10.1007/s11128-021-03280-0", "Shiroman Prakash, Amolak Ratan Kalra, and Akalank Jain"],
  monomial:["v1", "Theoretical and Mathematical Physics 174(1), 95–108 (2013)", "10.1007/s11232-013-0008-2"],
  imprimitive:["v2", "Journal of Algebra 427, 387–425 (2015)", "10.1016/j.jalgebra.2015.01.004"],
  syn251214588:["v2", "Quantum 10, 2262 (2026)", "10.22331/q-2026-11-10-2262"],
  syn231111365:["v2", "npj Quantum Information 10, 42 (2024)", "10.1038/s41534-024-00835-8"],
  nf180305047:["v2", "Annals of Physics 406, 54–70 (2019)", "10.1016/j.aop.2019.04.001"],
  nf150104944:["v2", "Journal of Mathematical Physics 56, 082201 (2015)", "10.1063/1.4927100"],
  nf14121033:["v1", "Journal of Mathematical Physics 56, 122201 (2015)", "10.1063/1.4936990"],
  nf14094355:["v2", "Quantum Information and Computation 15(11–12), 932–950 (2015)", "10.26421/QIC15.11-12-4"],
  nf170509176:["v2", "IEEE Transactions on Information Theory 64(7), 4729–4738 (2018)", "10.1109/TIT.2018.2825602"],
  nf190203178:["v6", "Quantum 4, 279 (2020)", "10.22331/q-2020-06-04-279"],
  nf251020730:["v2", "EPJ Quantum Technol. 13, 80 (2026)", "10.1140/epjqt/s40507-026-00520-z"],
  nf200612042:["v2", "Quantum 4, 369 (2020)", "10.22331/q-2020-12-07-369"],
  nf171201859:["v2", "Quantum Science and Technology 4, 015002 (2019), online 2018", "10.1088/2058-9565/aad8ca"],
  nf13032042:["v2", "IEEE TCAD 33(10), 1476–1489 (2014)", "10.1109/TCAD.2014.2341953"],
  nf230207040:["v3", "ACM Transactions on Quantum Computing 5(1), 6:1–6:29 (2024)", "10.1145/3639062"],
  nf0307177:["v2", "Phys. Rev. A 69, 010301 (2004)", "10.1103/PhysRevA.69.010301"],
  nf0406196:["v5", "Phys. Rev. A 70, 052328 (2004)", "10.1103/PhysRevA.70.052328"],
  nf200309412:["v2", "IEEE Transactions on Information Theory 67(7), 4546–4563 (2021)", "10.1109/TIT.2021.3081415"],
  nf210910210:["v3", "Phys. Rev. A 105, 022432 (2022)", "10.1103/PhysRevA.105.022432"],
  nf231106133:["v4", "Quantum Information Processing 24, 99 (2025)", "10.1007/s11128-025-04682-0"],
  nf0209120:["v2", "Phys. Rev. A 67, 042313 (2003)", "10.1103/PhysRevA.67.042313"],
  nf0406176:["v5", "IEEE TCAD 25(6), 1000–1010 (2006)", "10.1109/TCAD.2005.855930"],
  nf180311534:["v3", "Phys. Rev. A 98, 062314 (2018)", "10.1103/PhysRevA.98.062314"],
  nf250705055:["v2", "Quantum 10, 2087 (2026)", "10.22331/q-2026-04-28-2087"],
  nf180303228:["v2", "Phys. Rev. A 98, 032304 (2018)", "10.1103/PhysRevA.98.032304"],
  nf0308045:["v3", "Phys. Rev. A 70, 012310 (2004)", "10.1103/PhysRevA.70.012310"],
  nf240708695:["v2", "Quantum 9, 1860 (2025)", "10.22331/q-2025-09-16-1860"],
  nf12100974:["v2", "Phys. Rev. A 87, 042302 (2013)", "10.1103/PhysRevA.87.042302"],
  nf12065236:["v4", "Quantum Information and Computation 13(7–8), 607–630 (2013)", "10.26421/qic13.7-8-4"],
  nf221016195:["v2", "npj Quantum Information 9, 96 (2023)", "10.1038/s41534-023-00760-2"],
  nf0302002:["v1", "Quantum Information and Computation 8(3–4), 282–294 (2008)", "10.26421/QIC8.3-4-4"],
  nf190601734:["v2", "EPTCS 318, 213–228 (2020)", "10.4204/EPTCS.318.13"],
  nf160806596:["v1", "Phys. Rev. A 95, 012329 (2017)", "10.1103/PhysRevA.95.012329"],
  nf0303039:["v4", "Quantum Information and Computation 4(1), 27–47 (2004)", "10.26421/QIC4.1-3"],
  nf210103142:["v6", "npj Quantum Information 8, 110 (2022)", "10.1038/s41534-022-00624-1"],
  nf0407010:["v1", "Quantum Information and Computation 5, 467 (2005)", "10.26421/QIC5.6-5"],
  syn0408190:["v2", "Phys. Rev. A 71, 042315 (2005)", "10.1103/PhysRevA.71.042315"],
  syn221206928:["v2", "Quantum 9, 1589 (2025)", "10.22331/q-2025-01-14-1589"],
  syn0308151:["v2", "Phys. Rev. A 69, 022316 (2004)", "10.1103/PhysRevA.69.022316"],
  syn0307130:["v7", "Phys. Rev. A 69, 062311 (2004)", "10.1103/PhysRevA.69.062311"],
  syn160607413:["v2", "Quantum Science and Technology 1(1) (2016)", "10.1088/2058-9565/1/1/015003"],
  syn200612440:["v3", "Quantum Science and Technology 7, 015003 (2022), online 2021", "10.1088/2058-9565/ac2d3a"],
  syn12060758:["v3", "IEEE TCAD 32(6), 818–830 (2013)", "10.1109/TCAD.2013.2244643"],
  syn14045320:["v2", "Phys. Rev. Lett. 114, 080502 (2015)", "10.1103/PhysRevLett.114.080502"],
  syn14032975:["v3", "Quantum Information and Computation 16(11–12), 901–953 (2016)", "10.26421/QIC16.11-12-1"],
  syn241104790:["v3", "Quantum 10, 2168 (2026)", "10.22331/q-2026-07-22-2168"],
  syn220603505:["v1", "IEEE Transactions on Quantum Engineering 3, 3103323 (2022)", "10.1109/TQE.2022.3231194"],
  syn211010292:["v5", "npj Quantum Information 8, 141 (2022)", "10.1038/s41534-022-00651-y"],
  syn181200954:["v2", "Quantum 8, 1375 (2024)", "10.22331/q-2024-06-17-1375"],
  syn13031411:["v1", "Phys. Rev. A 88, 012313 (2013)", "10.1103/PhysRevA.88.012313"],
  syn250814674:["v1", "EPTCS 426, 231–246 (2025)", "10.4204/EPTCS.426.9"],
  syn240508136:["v5", "EPTCS 406, 44–62 (2024)", "10.4204/EPTCS.406.2"],
  syn220209235:["v2", "TQC 2022, 12:1–12:15", "10.4230/LIPIcs.TQC.2022.12"],
  syn220400552:["v1", "Reversible Computation 2022", "10.1007/978-3-031-09005-9_3"],
  syn230412504:["v1", "Programming 2023 Companion, 90–100", "10.1145/3594671.3594687"],
  syn0111031:["v3", "Journal of Mathematical Physics 43, 4445 (2002)", "10.1063/1.1495899"],
  syn260316492:["v4", "", "10.1109/TCAD.2026.3707423"],
  syn231208861:["v3", "Phys. Rev. A 110, 042427 (2024)", "10.1103/PhysRevA.110.042427"],
  syn200600016:["v2", "Quantum 5, 412 (2021)", "10.22331/q-2021-03-15-412"],
  syn220211302:["v3", "Quantum 7, 956 (2023)", "10.22331/q-2023-03-20-956"],
  syn0308006:["v3", "Phys. Rev. A 69, 032315 (2004)", "10.1103/PhysRevA.69.032315"],
  syn220500081:["v2", "IEEE QCE 2022, 104–113", "10.1109/QCE53715.2022.00029"],
  syn0509161:["v1", "Quantum Information and Computation 6, 436 (2006)", "10.26421/QIC6.4-5-9"],
  syn161103463:["v1", "Phys. Rev. B 95, 134501 (2017)", "10.1103/PhysRevB.95.134501"],
  syn230710095:["v2", "EPTCS 384, 142–170 (2023)", "10.4204/EPTCS.384.9"],
  syn231108696:["v4", "Quantum 9, 1647 (2025)", "10.22331/q-2025-02-26-1647"],
  syn250320203:["v1", "Phys. Rev. A 112, 062414 (2025)", "10.1103/98q1-3yv8"],
  syn160602315:["v2", "Quantum Information and Computation 18(1–2), 1–17 (2018)", "10.26421/QIC18.1-2-1"],
  syn150403383:["v3", "Phys. Rev. A 93, 012313 (2016)", "10.1103/PhysRevA.93.012313"],
  syn160908103:["v2", "Phys. Rev. A 95, 052316 (2017)", "10.1103/PhysRevA.95.052316"],
  syn13052783:["v2", "Phys. Rev. Lett. 111, 130504 (2013)", "10.1103/PhysRevLett.111.130504"],
  syn07122665:["v1", "Phys. Rev. A 77, 052104 (2008)", "10.1103/PhysRevA.77.052104"],
  syn180708449:["v3", "Phys. Rev. A 100, 012351 (2019)", "10.1103/PhysRevA.100.012351"],
  syn200104749:["v1", "Phys. Rev. A 100, 062317 (2019)", "10.1103/PhysRevA.100.062317"],
  syn180601838:["v1", "STOC 2019, 193–204", "10.1145/3313276.3316366"],
  syn230210949:["v2", "Quantum 8, 1226 (2024)", "10.22331/q-2024-01-11-1226"],
  syn200701417:["v2", "Phys. Rev. A 102, 052411 (2020)", "10.1103/PhysRevA.102.052411"],
  arxiv260211035:["v2", "", "10.1007/978-3-032-32592-1_13"],
  nf250412710:["v2", "", ""],
  nf261001024:["v3", "", ""],
  syn260817846:["v2", "", ""],
  arxiv160601904:["v5", "", "10.1103/PhysRevA.95.022316"]
};
function doiQuery(text){
  return text.trim().match(/^(?:(?:https?:\/\/(?:dx\.)?doi\.org\/)|doi:\s*)?(10\.\d{4,9}\/\S+)$/i)?.[1].toLowerCase();
}
function paperTerms(key){
  const [version,...publication]=sourceEditions[key]||[];
  const doi=PAPERS[key]?.url?.split('doi.org/')[1];
  return [doi,paperAliases[key],version&&PAPERS[key]?.id+version,...publication].filter(Boolean).join(' ');
}

PAPERS.arxiv260211035 = {
  "id": "2602.11035",
  "title": "Towards Term-based Verification of Diagrammatic Equivalence",
  "authors": "Julie Cailler, Noé Delorme, Simon Perdrix, and Sophie Tourret",
  "short": "Cailler et al.",
  "year": 2026,
  "venue": "arXiv",
  "topic": "Rewriting",
  "note": "Two terminating and confluent rewrite systems decide when terms describe the same diagram. One handles diagrams without states, effects, or swaps. The other handles wire permutations.",
  "scope": "The systems address diagrammatic equivalence. They do not decide whether arbitrary quantum circuits implement the same unitary.",
  "pdf": "https://arxiv.org/pdf/2602.11035v2"
};

// Matrix citations also appear in the lightweight catalogues.
(()=>{
  function paper(key,id,title,authors,short,year,venue,note,scope){
    PAPERS[key]={title,authors,short,year,venue,topic:'Matrix presentations',note,scope,
      ...(id.startsWith('https:')?{url:id,pdf:id}:{id})};
  }
  paper('greylyn','1408.6204','Generators and relations for the group U₄(ℤ[1/√2, i])',
    'Seth Eveson Murray Greylyn','Greylyn',2014,'Master’s thesis',
    'One-level phases and two-level swaps and Hadamards present the exact unitary group in dimension four.',
    'Theorem 22 states n = 4. EquaCert covers the same relations in dimensions one through four.');
  paper('dyadicunitary','2105.14047','Generators and Relations for Uₙ(ℤ[1/2, i])',
    'Xiaoning Bian and Peter Selinger','Bian and Selinger',2021,'QPL 2021',
    'The Gaussian dyadic unitary group has a presentation using one- and two-level operators.',
    'Theorem 3.1 applies in every positive dimension. Figure 1 uses a scaled Hadamard.');
  paper('dyadicorthogonal','2106.01175','Generators and Relations for the Group Oₙ(ℤ[1/2])',
    'Sarah Meng Li, Neil J. Ross and Peter Selinger','Li, Ross and Selinger',2021,'QPL 2021',
    'The first presentation uses dyadic entries. The second allows a common power of √2 in the denominator.',
    'Theorems 4.10 and 5.7. The additional generator in Table 2 pairs adjacent basis vectors in even dimension.');
  paper('hadamardpi','2506.06835','Hadamard-Π: Equational Quantum Programming',
    'Wang Fang, Chris Heunen and Robin Kaarsgaard','Fang, Heunen and Kaarsgaard',2026,'POPL 2026',
    'The matrix presentation in Figure 6 uses a sign, a swap and a two-level Hadamard.',
    'Theorems 4.13 and 4.14 concern exact orthogonal matrices over ℤ[1/√2].');
  paper('clement19','https://www.mathstat.dal.ca/~aclement/Case%20distinction.pdf','A Complete Set of Relations for the Real Clifford+T Group',
    'Alexandre Clément','Clément',2019,'Unpublished internship report',
    'The relations allow ordered pairs of basis indices in either order.',
    'Definition 3.3 and Theorem 4.1. The note after Remark 3.4 covers dimension two.');
  paper('monomial','1205.3459','On representations of complex reflection groups G(m,1,n)',
    'O. V. Ogievetsky and L. Poulain d’Andecy','Ogievetsky and Poulain d’Andecy',2012,'arXiv',
    'One phase and adjacent swaps generate all monomial matrices with entries in a fixed cyclic phase group.',
    'Section 2 recalls the defining relations. The phase order m is written r here to distinguish it from the support size.');
  paper('imprimitive','1404.5430','Braid groups of imprimitive complex reflection groups',
    'Ruth Corran, Eon-Kyung Lee and Sang-Jin Lee','Corran, Lee and Lee',2014,'arXiv',
    'The product of the nonzero entries restricts which phases are allowed in a monomial matrix.',
    'Theorem 2.1 with the reflection orders and Corollary 3.4 give group presentations. The rank r is written n here.');
  paper('nf261140581','2611.40581','Normal Forms and Complete Relations for Circuits in Agda',
    'Xiaoning Bian and Yuan Feng','Bian and Feng',2026,'arXiv',
    'Group constructions in Agda give presentations by normal forms and changes of generators.',
    'Sections 5.2 and 5.6 distinguish abstract presentations from a separate matrix interpretation.');
  const spin='https://www.math.uni-kiel.de/algebra/de/ralf-koehl/public/spin-amalgams2016.pdf';
  paper('rotations',spin,'Spin covers of maximal compact subgroups of Kac–Moody groups and spin-extended Weyl groups',
    'David Ghatei, Max Horn, Ralf Köhl and Sebastian Weiß','Ghatei et al.',2015,'Preprint',
    'Real plane rotations give a presentation by overlapping three-dimensional subgroups.',
    'Theorem 9.9 uses the standard amalgam of type A. It gives an infinite family of relations.');
})();

PAPERS.arxiv261242357 = {
  "id": "2612.42357",
  "title": "Repeat-until-success for arbitrary single-qubit unitary synthesis with Clifford+T",
  "authors": "Christoph Fleckenstein, Enrique Naranjo-Bejarano, Wolfgang Lechner",
  "short": "Fleckenstein et al.",
  "year": 2026,
  "venue": "arXiv",
  "topic": "Synthesis",
  "note": "A two-qubit Clifford+T search trades deterministic normalization for a success threshold. The cost fits are empirical.",
  "scope": "One data qubit and one measured ancilla. §§II–V, Figs. 2–5."
};

PAPERS.arxiv261235432 = {
  "id": "2612.35432",
  "title": "Approximate quantum Fourier transform with linear gate complexity",
  "authors": "Antonio A. Mele, Jens Eisert, Lennart Bittel",
  "short": "Mele et al.",
  "year": 2026,
  "venue": "arXiv",
  "topic": "Synthesis",
  "note": "Adaptive block teleportation gives a linear gate count for inverse-polynomial diamond error.",
  "scope": "An n-qubit QFT with measurements, feedback and resets. Theorem I.1 and §§II–VI."
};

PAPERS.arxiv261247928 = {
  "id": "2612.47928",
  "title": "Checking Fault Boundedness and Equivalence of Noisy Clifford ZX Diagrams Is Πᵖ₂-Complete",
  "authors": "Jiachen Shen, Hui Zhong",
  "short": "Shen & Zhong",
  "year": 2026,
  "venue": "arXiv",
  "topic": "Verification",
  "note": "Below threshold w, an undetected fault needs a matching effect of no greater weight. Fault boundedness and equivalence are Π₂ᵖ-complete with an input threshold or without a threshold, even on a shared nonzero diagram with unit-weight X faults (Thms. 4, 7 and Cor. 8). Each fixed threshold allows a polynomial-time test (Remark 20).",
  "scope": "Clifford ZX with positive integer Pauli fault weights, up to nonzero scalar. Against the ideal diagram, both tests are coNP-complete with an input threshold and polynomial without one (Cors. 16–17). For the reduction’s yes-instances, a polynomial bound on total encoded fault-gadget proof size under polynomial-time checking would imply NP = coNP (Cor. 21 and [22, Fig. 3])."
};

PAPERS.arxiv230501674 = {
  "id": "2305.01674",
  "title": "Depth-Optimal Synthesis of Clifford Circuits with SAT Solvers",
  "authors": "Tom Peham, Nina Brandl, Richard Kueng, Robert Wille, Lukas Burgholzer",
  "short": "Peham et al.",
  "year": 2023,
  "venue": "QCE 2023",
  "topic": "Synthesis",
  "note": "Theorem 1 reduces exact Clifford synthesis at bounded layer depth to SAT. A satisfying assignment yields a circuit.",
  "scope": "Full Clifford depth counts single-qubit and two-qubit gates. The divide-and-conquer variant optimises blocks separately."
};

PAPERS.arxiv250400634 = {
  "id": "2504.00634",
  "title": "CNOT-Optimal Clifford Synthesis as SAT",
  "authors": "Irfansha Shaik, Jaco van de Pol",
  "short": "Shaik & van de Pol",
  "year": 2025,
  "venue": "SAT 2025",
  "topic": "Synthesis",
  "note": "Two SAT encodings minimise CNOT count and CNOT depth separately. Algorithm 1 restores the signs of the tableau with single-qubit Paulis.",
  "scope": "Exact Clifford synthesis up to global phase. The search uses the normal-form reduction of Bravyi, Latone and Maslov [5]. For mixed circuits the guarantee applies only within each Clifford block."
};

PAPERS.arxiv261248434 = {
  "id": "2612.48434",
  "title": "Theta-cache: Breaking the logarithmic T-count barrier with reusable catalysts",
  "authors": "Si-Yuan Chen, Hong-Ye Hu",
  "short": "Chen & Hu",
  "year": 2026,
  "venue": "arXiv",
  "topic": "Synthesis",
  "note": "Reusable catalysts give square-root logarithmic worst-case online T-count for one-qubit rotations.",
  "scope": "Unitary online bounds assume an exactly returned ideal catalyst. Offline preparation, classical mixtures and repeated use have separate error bounds."
};
