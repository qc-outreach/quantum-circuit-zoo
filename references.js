'use strict';

// Keep citation keys stable. Theorem numbers refer to the linked versions.
// A paper may describe multiple languages or serve as a proof dependency.
Object.assign(PAPERS.blake, {
  topic: 'Discrete circuits',
  scope: 'Theorems 22 and 37 give separate bounds for completeness and independence. Figure 8 records witnesses for individual rules.'
});
Object.assign(PAPERS.prime, {
  topic: 'Discrete circuits',
  scope: 'Figure 1 gives sixteen rules on at most three wires. The theorem covers arbitrary circuit width and exact phases.'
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
    scope: 'Theorem 1.1 assumes k ≥ 2, structural wire permutations and no ancillas at any width. Table 1 compares the k = 3 equations with those of Amy, Chen and Ross and of Blake.'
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
    scope: 'Theorems 1 and 2 cover the affine and phase-affine languages. Definition 12 allows linear phases for any prime d, quadratic phases for odd primes and cubic phases for primes greater than three.'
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
    scope: 'Theorem 5.10 treats CNOT with computational ancillas, H and the scalar √2. Its conclusion concerns the real stabilizer fragment.'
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
    scope: 'To remove negative controls, flip each negatively controlled bit before and after the corresponding all-positive gate. Equality means the two circuits induce the same permutation.'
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
    scope: 'The experiments impose width and depth bounds. Results within those bounds leave unrestricted completeness and independence as separate proof obligations.'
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
PAPERS.ding.pdf='https://yuantianding.github.io/uploads/CAV2026.pdf';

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
