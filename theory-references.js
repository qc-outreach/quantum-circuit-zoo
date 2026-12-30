'use strict';

// Register citations before formatting any author–year labels. Keep the
// circuit rules themselves out of Normal forms, Open problems and Synthesis.

Object.assign(PAPERS, {
  sqrtpi: {
    title: 'With a Few Square Roots, Quantum Computing Is as Easy as Π',
    authors: 'Jacques Carette, Chris Heunen, Robin Kaarsgaard and Amr Sabry', short: 'Carette et al.',
    year: 2024, id: '2310.14056', venue: 'POPL 2024', topic: 'Controlled circuits',
    note: 'The language √Π (sqrt-Pi) adds a scalar and a square root of NOT to reversible programs. Direct sums let a phase act on just one branch.',
    scope: 'Theorems 16, 19 and 25 cover three circuit fragments. Theorem 21 treats representations of Gaussian dyadic unitaries.'
  },
  freequantum: {
    title: 'Free Quantum Computing',
    authors: 'Jacques Carette, Chris Heunen, Robin Kaarsgaard, Neil J. Ross and Amr Sabry', short: 'Carette et al.',
    year: 2026, id: '2602.16927', venue: 'PNAS 123(8)', topic: 'Controlled circuits',
    note: 'In the Πₖ hierarchy, Π₂ covers Gaussian dyadic unitaries, Π₃ covers Clifford+T and Π₄ adds √T. The proof reduces the precision k one step at a time by a catalytic embedding.',
    scope: 'Theorem 20 allows auxiliary qubits in derivations. Theorem 5, Corollary 34 and Theorem 35 describe what changes with measurement.'
  },
  staton: {
    title: 'Algebraic Effects, Linearity, and Quantum Programming Languages',
    authors: 'Sam Staton', short: 'Staton', year: 2015, venue: 'POPL 2015',
    url: 'https://www.cs.ox.ac.uk/people/samuel.staton/papers/popl2015.pdf',
    topic: 'Universal circuits',
    note: 'An algebraic language treats measurement outcomes as branches of a computation. Its unitary operations range over whole matrices.',
    scope: 'Theorems 9 and 11 distinguish terms without fresh qubits from the theory with allocation. Both assume the algebra of unitaries.'
  },
  affinechannels: {
    title: 'Universal Properties in Quantum Theory',
    authors: 'Mathieu Huot and Sam Staton', short: 'Huot and Staton', year: 2019, venue: 'QPL 2018 proceedings',
    id: '1901.10117', topic: 'Universal circuits',
    note: 'The authors characterise finite-dimensional channels by adjoining discard to isometries. They also prove the construction when dimensions are powers of two.',
    scope: 'Theorem 5 and Corollary 7 treat general dimensions. Proposition 15 in Appendix B treats qubits.'
  },
  discardconstruction: {
    title: 'Completeness of Graphical Languages for Mixed States Quantum Mechanics',
    authors: 'Titouan Carette, Emmanuel Jeandel, Simon Perdrix and Renaud Vilmart',
    short: 'Carette et al.', year: 2019, venue: 'ICALP 2019', id: '1902.07143', topic: 'Universal circuits',
    note: 'Under a condition on purifications, adjoining discard lifts a complete graphical language from pure maps to completely positive maps.',
    scope: 'Theorem 1 and Corollary 1 give the transfer result. Propositions 1–4 test the hypotheses in several categories, including stabilizers and Clifford+T.'
  }
});

Object.assign(PAPERS, {
  rig: {
    title: 'One Rig to Control Them All',
    authors: 'Chris Heunen, Robin Kaarsgaard and Louis Lemonnier', short: 'Heunen, Kaarsgaard and Lemonnier',
    year: 2026, id: '2510.05032', venue: 'LICS 2026', topic: 'Controlled circuits',
    note: 'Eight equations describe binary control. The corresponding rig construction identifies the chosen involution x with the swap of the two unit summands, then restricts to objects of size 2ⁿ.',
    scope: 'Theorems 9, 23, 25 and 27–29 separate structural completeness, reversible and modal circuits, computational universality and several exact quantum theories.'
  },
  eqcd: {
    title: 'Extended quantum circuit diagrams',
    authors: 'William Schober', short: 'Schober', year: 2024, id: '2410.02946', venue: 'Preprint', topic: 'Controlled circuits',
    note: 'A vertical link between operations expresses a control through an exponential. Basis changes make the roles of the two ends interchangeable.',
    scope: 'Section 3 gives sound identities. Section 4 leaves completeness open for this particular list. The later HQC presentation uses a different syntax and additional equations.'
  },
  qif: {
    title: 'Laws of Quantum Programming',
    authors: 'Mingsheng Ying, Li Zhou and Gilles Barthe', short: 'Ying, Zhou and Barthe',
    year: 2026, id: '2412.19463', venue: 'ACM Transactions on Software Engineering and Methodology 35(7)', topic: 'Controlled circuits',
    note: 'A coherent conditional chooses a circuit in each basis sector of a guard register. Changing the guard basis and flattening nested cases preserve circuit semantics.',
    scope: 'Propositions 4.1–4.3 and Theorem 4.1 treat the circuit layer of the language. The normal form for regular circuits need not be unique.'
  },
  qml: {
    title: 'An Algebra of Pure Quantum Programming',
    authors: 'Thorsten Altenkirch, Jonathan Grattage, Juliana K. Vizzotto and Amr Sabry', short: 'Altenkirch, Grattage, Vizzotto and Sabry',
    year: 2007, id: 'quant-ph/0506012', venue: 'Electronic Notes in Theoretical Computer Science', topic: 'Controlled circuits',
    note: 'The pure fragment of QML has a typed quantum conditional, linear combinations and a normalisation procedure based on evaluation.',
    scope: 'Lemma 6.2 and Proposition 6.16 give soundness and completeness for extensional equality. Measurements are outside this fragment.'
  },
  pbs: {
    title: 'PBS-Calculus: A Graphical Language for Coherent Control of Quantum Computations',
    authors: 'Alexandre Clément and Simon Perdrix', short: 'Clément and Perdrix',
    year: 2020, id: '2002.09387', venue: 'MFCS 2020', topic: 'Controlled circuits',
    note: 'Polarising beam splitters route a photon along paths that can apply gates in different orders. Feedback permits a representation of the quantum switch.',
    scope: 'Theorems 23–25 prove completeness, independence of the ten equation families and universality for the stated class of path maps.'
  },
  cpbs: {
    title: 'Resource Optimisation of Coherently Controlled Quantum Computations with the PBS-Calculus',
    authors: 'Alexandre Clément and Simon Perdrix', short: 'Clément and Perdrix',
    year: 2022, id: '2202.05260', venue: 'MFCS 2022', topic: 'Controlled circuits',
    note: 'The coloured PBS language admits wires of a specified polarisation, splitters with unused ports and gates labelled by elements of a monoid.',
    scope: 'Theorems 18–19 concern completeness and family independence. The independence claim assumes a nontrivial monoid. Section 5 studies oracle queries and the number of splitters.'
  },
  pbschannels: {
    title: 'Coherent Control and Distinguishability of Quantum Channels via PBS-Diagrams',
    authors: 'Cyril Branciard, Alexandre Clément, Mehdi Mhalla and Simon Perdrix', short: 'Branciard, Clément, Mhalla and Perdrix',
    year: 2021, id: '2103.02073', venue: 'MFCS 2021', topic: 'Controlled circuits',
    note: 'Implementations of the same channel can become distinguishable when a coherent control has access to a purification.',
    scope: 'Theorems 17, 19 and 21 characterise observational equivalence in three classes of contexts with one hole, one external input path and one external output path (Definition 13 and Remark 15).'
  }
});

PAPERS.generalized.pdf = 'https://cqi.inf.usi.ch/publications/Hierarchical_QPL2026.pdf';
PAPERS.prop.scope = 'Theorem 6.14 and Corollary 6.15 cover unitaries. Theorem 7.7 and Corollary 7.8 cover isometries with clean ancillas. Figures 6 and 9 compare the axiom lists with and without structural conjugation.';

Object.assign(PAPERS, {
  cvgauss: {
    title: 'Complete equational theories for classical and quantum Gaussian relations',
    authors: 'Robert I. Booth, Titouan Carette and Cole Comfort', short: 'Booth, Carette & Comfort',
    year: 2024, id: '2403.10479', venue: 'ACT 2024 extended abstract · full preprint', topic: 'Continuous variables',
    note: 'Two presentations extend real affine and symplectic diagrams with a vacuum. The quantum theory includes active squeezing and ideal quadrature eigenstates.',
    scope: 'Theorems 26 and 38 concern different relational models. Proposition 36 embeds Gaussian quantum mechanics. Section 5.6 embeds passive optics with two polarisation modes per wire.'
  },
  cvgsa: {
    title: 'Graphical Symplectic Algebra',
    authors: 'Robert I. Booth, Titouan Carette and Cole Comfort', short: 'Booth, Carette & Comfort',
    year: 2026, id: '2401.07914', venue: 'FSCD 2026 · full preprint from 2024', topic: 'Continuous variables',
    note: 'A diagrammatic presentation of affine Lagrangian relations over a field. The real case underlies the Gaussian extension.',
    scope: 'Theorem 45 and Corollary 46 treat affine and linear relations. Theorem 53 and Corollary 54 add discarding. Appendix A collects the axiom tables.'
  },
  cvfock: {
    title: 'The Focked-up ZX Calculus: Picturing Continuous-Variable Quantum Computation',
    authors: 'Razin A. Shaikh, Lia Yeh and Stefano Gogioso', short: 'Shaikh, Yeh & Gogioso',
    year: 2024, id: '2406.02905', venue: 'Preprint', topic: 'Continuous variables',
    note: 'One diagram language connects position, momentum and photon number. The authors transfer Gaussian completeness from graphical symplectic algebra.',
    scope: 'Theorem 4.6 uses the scalar convention in Eq. (74). The GKP and Gaussian boson sampling applications in §§5–6 use additional structure.'
  },
  cvnaga: {
    title: 'ZX Graphical Calculus for Continuous-Variable Quantum Processes',
    authors: 'Hironari Nagayoshi, Warit Asavanant, Ryuhoh Ide, Kosuke Fukui, Atsushi Sakaguchi, Jun-ichi Yoshikawa, Nicolas C. Menicucci and Akira Furusawa',
    short: 'Nagayoshi et al.', year: 2025, id: '2405.07246', venue: 'Physical Review Research 7, 033141', topic: 'Continuous variables',
    note: 'A directed CV ZX calculus gives a normal form for one-mode Gaussian chains. The authors also analyse displacement, measurement and non-Gaussian operations.',
    scope: 'The one-mode normal form is Theorem 2 in the preprint and Theorem 1 in the journal article (§IV B). See Table III on pp. 16–17 and the limitations on pp. 23–25 of the preprint.'
  },
  cvlov: {
    title: 'LOv-Calculus: A Graphical Language for Linear Optical Quantum Circuits',
    authors: 'Alexandre Clément, Nicolas Heurtel, Shane Mansfield, Simon Perdrix and Benoît Valiron',
    short: 'Clément et al.', year: 2022, id: '2204.11787', venue: 'MFCS 2022', topic: 'Continuous variables',
    note: 'A normalisation procedure for passive interferometers leads to completeness with polarisation, vacuum preparation and postselection.',
    scope: 'Figure 4 gives 18 equations. Theorem 16 concerns single-photon maps. Theorems 19, 20, 23 and 25 concern the polarisation-preserving subsystem.'
  },
  cvlofi: {
    title: 'A Complete Graphical Language for Linear Optical Circuits with Finite-Photon-Number Sources and Detectors',
    authors: 'Nicolas Heurtel', short: 'Heurtel', year: 2025, id: '2402.17693', venue: 'CSL 2025', topic: 'Continuous variables',
    note: 'Five independent equation schemes suffice for passive interferometers with structural swaps. A larger theory admits ancillary states and effects of finite photon support.',
    scope: 'Theorems 7 and 8 concern Figure 3. Proposition 30 and Theorem 31 concern Figure 5 and the many-photon interpretation.'
  },
  cvheurtel: {
    title: 'Pour une description complète, formelle et calculatoire des circuits d’optique linéaire quantique',
    authors: 'Nicolas Heurtel', short: 'Heurtel', year: 2025, url: 'https://inspirehep.net/files/32212120a130c9a8b7aab821e5da4933',
    pdf: 'https://inspirehep.net/files/32212120a130c9a8b7aab821e5da4933',
    venue: 'PhD thesis · Université Paris-Saclay', topic: 'Continuous variables',
    note: 'Chapter III compares the three optical calculi, including compact forms for polarisation optics. Chapter IV.1 explains how optical completeness helps prove qubit circuit completeness.',
    scope: 'Theorems III.8–9, III.56 and III.82 revisit LOₚₚ, LOᵥ and LO𝒻ᵢ respectively. Theorem III.65 gives compact forms using coloured macros without an additional auxiliary mode. The thesis diagrams are in Chapter III, including the 19 LOᵥ laws of Figure III.5 on p. 136.'
  },
  cvpath: {
    title: 'Quantum Linear Optics via String Diagrams',
    authors: 'Giovanni de Felice and Bob Coecke', short: 'de Felice & Coecke',
    year: 2023, id: '2204.12985', venue: 'QPL 2022 · EPTCS 394', topic: 'Continuous variables',
    note: 'Path computes mode matrices. QPath adds photon preparations and effects to calculate bosonic amplitudes using weighted matchings.',
    scope: 'Proposition 2.4 treats all Path diagrams. Theorem 4.1 treats closed QPath diagrams. Figures 1 and 2 give the two rule sets.'
  },
  cvzw: {
    title: 'Light-Matter Interaction in the ZXW Calculus',
    authors: 'Giovanni de Felice, Razin A. Shaikh, Boldizsár Poór, Lia Yeh, Quanlong Wang and Bob Coecke',
    short: 'de Felice et al.', year: 2023, id: '2306.02114', venue: 'QPL 2023 · EPTCS 384', topic: 'Continuous variables',
    note: 'Infinite ZW represents linear and nonlinear optical processes on finite-support states. A lifting theorem characterises equality through a family of finite ZXW proofs.',
    scope: 'Theorem 4.2 gives the lifting criterion. Theorem 4.5 establishes soundness of the direct ZW∞ rules. Section 5 includes controlled diagrams and bosonic operators.'
  }
});

Object.assign(PAPERS,{
  linearzx:{
    title:'Diagrammatic Reasoning beyond Clifford+T Quantum Mechanics',
    authors:'Emmanuel Jeandel, Simon Perdrix and Renaud Vilmart',
    short:'Jeandel, Perdrix and Vilmart',year:2018,venue:'LICS 2018',id:'1801.10142',topic:'Symbolic parameters',
    note:'Linear variables, a multiplicity bound and a nonlinear axiom play distinct roles in ZX completeness.',
    scope:'Theorems 1 and 3 concern linear diagrams with π/4 constants. Theorems 5 and 6 separate the original equations from the extension to arbitrary angles.'
  },
  cutoff:{
    title:'Cutoff Theorems for the Equivalence of Parameterized Quantum Circuits',
    authors:'Neil J. Ross and Scott Wesley',short:'Ross and Wesley',year:2025,venue:'MFCS 2025',id:'2506.20985',topic:'Symbolic parameters',
    note:'An exact finite test for parameterised equivalence comes from a polynomial encoding. The size of the test set depends on the circuit pair.',
    scope:'The extended version gives the exact grid in Theorem 5.10, the randomised bound in Theorem 5.12 and extensions for rational coefficients and affine global phase in §6.'
  }
});
