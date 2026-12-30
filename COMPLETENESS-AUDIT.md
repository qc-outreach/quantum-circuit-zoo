# Quantum Circuit Zoo · Completeness citation audit

30 December 2026 · [Circuit presentations](https://qc-outreach.github.io/quantum-circuit-zoo/#map) · [Matrix presentations](https://qc-outreach.github.io/quantum-circuit-zoo/#map/matrix) · [Browse by paper](https://qc-outreach.github.io/quantum-circuit-zoo/#map/papers)

## What changed

The proof of Theorem 29 in [One Rig to Control Them All](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/rig) credits two papers that were missing from the index. The Zoo now links both original papers and distinguishes the settings in which their equations are complete.

| Source | What can be derived | Condition to keep visible |
| --- | --- | --- |
| [With a Few Square Roots](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/sqrtpi) | Clifford and Gaussian Clifford+T at all widths, ordinary Clifford+T on at most two qubits, and Gaussian dyadic matrix identities | Derivations may use direct sums in √Π. Definition 5 includes the phase ω² in (E3). |
| [Free Quantum Computing](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/freequantum) | The hierarchy Πₖ, including Clifford+T at k = 3, and its extension to measurement | Theorem 20 allows auxiliary qubits. Corollary 34 concerns channel equality. Theorem 35 concerns reversible terms embedded in the extension. |

The [fixed-gate Clifford+T question](https://qc-outreach.github.io/quantum-circuit-zoo/#open/ct), [unrestricted √Π completeness](https://qc-outreach.github.io/quantum-circuit-zoo/#open/sqrt-pi) and [strong cancellation in Πₖ](https://qc-outreach.github.io/quantum-circuit-zoo/#open/pik-cancellation) have different hypotheses. The third asks whether a proof after adjoining auxiliary blocks can always be replaced by a proof in the original language.

## Coverage and limits

Starting from [the catalogue before this update](https://github.com/qc-outreach/quantum-circuit-zoo/tree/9bfd50a22029d96ee5c86ffb19c4bc1dc680f84f), the audit follows the proofs behind the circuit families, width table, illustrated editions, theory records and matrix presentations. Including the two additions, **54 papers** have entries classified as complete, and **8 further papers** provide context, partial results or tests. The original 145 paper and record ID pairs and five additional aliases for the Π results give 150 pairs. They include shared rules, survey cells and multiple results from one source. Counting those pairs as distinct theorems would inflate the total.

**One proof remains unverified.** The abstract of the Iwama–Yamashita journal article is available. The separate DAC paper has its own proof and assumptions. All other primary records were checked at the relevant proof or presentation passages. These are citation checks. They do not certify the proofs or change the Zoo’s machine-verification labels.

Each entry distinguishes an imported result from an adapted method, a comparison or a later correction. Links lead to the paper, its Zoo record and the other indexed works discussed. The theorem numbers refer to the indicated edition. For each record the audit follows the directly cited sources relevant to completeness. It excludes optimisation-only rewrites. The final section checks related work linked outside the main catalogue.

## Sources to consider for indexing

The strongest follow-up candidates are [classical Π](https://arxiv.org/abs/2110.05404) for the √Π proof, [Clifford+T ZX](https://arxiv.org/abs/1705.11151) for linear phases, [ZW over general coefficients](https://arxiv.org/abs/1709.08086) for arbitrary angles, and the [scalar](https://arxiv.org/abs/1507.03854) and [simplified stabilizer](https://arxiv.org/abs/1602.04744) ZX papers used by Comfort. The finite-dimensional [ZXW result](https://arxiv.org/abs/2302.12135) is relevant to lifting. Each has a distinct scope.

Some sources already have links in the Zoo without their own paper records. These include Backens on scalars, Jeandel–Perdrix–Vilmart on Clifford+T, Vilmart on Euler rules and Corran–Picantin on the imprimitive presentation. Other references below concern techniques, semantics, or limits of a transfer. Their appearance here is a bibliographic finding, with no change to the set of indexed results beyond the two Π papers.

## Reading the evidence

- [The two papers and their use in binary control](#the-two-papers-and-their-use-in-binary-control)
- [Discrete circuits and reversible computation](#discrete-circuits-and-reversible-computation)
- [Matrix presentations](#matrix-presentations)
- [Continuous angles, control and programming languages](#continuous-angles-control-and-programming-languages)
- [Optics, symplectic diagrams and ZX](#optics-symplectic-diagrams-and-zx)
- [Context, partial results and semantic tests](#context-partial-results-and-semantic-tests)
- [Additional related literature](#additional-related-literature)

## The two papers and their use in binary control

<a id="paper-sqrtpi"></a>

### With a Few Square Roots, Quantum Computing Is as Easy as Π

[Carette et al. (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/sqrtpi) · [Source](https://arxiv.org/abs/2310.14056)

Theorem 3 uses classical Π completeness from Choudhury et al. (2022). Theorems 16 and 19 recover the relations of Selinger and Bian–Selinger in a rig category. Theorem 21 derives the Gaussian dyadic relations D1–D19 from Figure 12. Theorem 25 reduces Gaussian Clifford+T to that case. Section 6.5 credits Amy–Glaudell–Ross for the matrix characterisation. The bound of two qubits concerns ordinary Clifford+T only. Definition 5 includes the factor ω² in (E3).

**In the Zoo**  [Selinger (2015)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/selinger) · [Bian and Selinger (2023a)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/bst) · [Bian and Selinger (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/dyadicunitary) · [Amy, Glaudell & Ross (2020)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/syn190806076)

**Further sources**

- [Choudhury, Karwowski and Sabry, Symmetries in Reversible Programming](https://arxiv.org/abs/2110.05404). Theorem 3 imports completeness for the classical language Π. This also supplies the classical identities used in the Clifford derivation.

<!-- coverage sqrtpi mlsqrtpi sqrtpifragments sqrtpiqubit sqrtpict sqrtpigaussian -->

<a id="paper-freequantum"></a>

### Free Quantum Computing

[Carette et al. (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/freequantum) · [Source](https://arxiv.org/abs/2602.16927)

Theorem 2 identifies Π₂ with Gaussian dyadic unitaries. Theorem 4 generalises Shi \[48\]. Theorem 20 takes the Gaussian dyadic case from √Π \[10\] at k = 2 and uses Definition 17 and Lemmas 18–19 for the induction. Proposition 12 defines equality after adding auxiliary blocks. The measurement construction follows Heunen and Kaarsgaard \[23\]. Theorem 33 verifies Staton’s axioms \[51\] for Corollary 34. Theorem 35 invokes Theorem 20 for embedded unitaries up to phase. Strong cancellation is open in general after Definition 11.

**In the Zoo**  [Carette et al. (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/sqrtpi) · [Staton (2015)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/staton) · [Shi (2002)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/syn0205115)

**Further sources**

- [Heunen and Kaarsgaard, Quantum Information Effects](https://arxiv.org/abs/2107.12144). The paragraph before Theorem 5 credits \[23\] for the construction extending reversible programs to measurements.

<!-- coverage freequantum pik pikchannels pikgaussian cyclotomic -->

<a id="paper-rig"></a>

### One Rig to Control Them All

[Heunen, Kaarsgaard and Lemonnier (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/rig) · [Source](https://arxiv.org/abs/2510.05032)

Theorems 9 and 23 construct inverse functors using Gray-code transpositions and rig structure. Theorem 25 transfers Lafont’s presentation (ref. 33). Theorem 28 derives the controlled equations (ref. 24). Theorem 29 credits √Π \[14\] and Free Quantum Computing \[12\] and names the earlier presentations in refs. 41, 8 and 9. Theorem 27 concerns computational universality only.

**In the Zoo**  [Lafont (2003)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/lafont) · [Delorme and Perdrix (2026b)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/control) · [Carette et al. (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/sqrtpi) · [Carette et al. (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/freequantum) · [Selinger (2015)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/selinger) · [Bian and Selinger (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/dyadicunitary) · [Bian and Selinger (2023a)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/bst)

**Further sources**

- [Kaarsgaard, Universality of a standard two-qubit gate by catalytic embedding](https://arxiv.org/abs/2509.07578). Ref. 32 underlies Thm 27 on controlled-V universality. The authors explicitly reject completeness for this presentation.

<!-- coverage rig rigcontrol rigdiscrete rigmodal rigperm rigunitary rigv -->

## Discrete circuits and reversible computation

<a id="paper-selinger"></a>

### Generators and relations for n-qubit Clifford operators

[Selinger (2015)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/selinger) · [Source](https://arxiv.org/abs/1310.6813)

Propositions 6.3 and 7.1 use Lemma 6.2 to normalise Clifford circuits. Supplement \[8\] derives the box equations from Figure 8. This argument establishes completeness internally.

<!-- coverage selinger selinger -->

<a id="paper-stabilizer"></a>

### Generators and Relations for Real Stabilizer Operators

[Makary, Ross and Selinger (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/stabilizer) · [Source](https://arxiv.org/abs/2109.05655)

Propositions 5.5 and 5.7 adapt Selinger’s method \[15\] to a distinct real normal form. Supplement \[11\] derives the typed relations from the reduced ones. The completeness proof is internal.

**In the Zoo**  [Selinger (2015)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/selinger)

<!-- coverage stabilizer stabilizer -->

<a id="paper-li"></a>

### A Complete and Natural Rule Set for Multi-Qutrit Clifford Circuits

[Li et al. (2025)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/li) · [Source](https://arxiv.org/abs/2508.14670)

Propositions 3.9 and 4.3 give uniqueness and reduction for the qutrit normal form. Theorem 4.4 invokes Supplement \[22\] for the 380 box relations. The qubit papers \[24, 31\] supply the approach, with a new normal form needed for qutrits.

**In the Zoo**  [Makary, Ross and Selinger (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/stabilizer) · [Selinger (2015)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/selinger)

<!-- coverage li li -->

<a id="paper-prime"></a>

### A Complete and Natural Rule Set for Multi-Qudit Clifford Circuits in All Odd Prime Dimensions

[Bian, Li et al. (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/prime) · [Source](https://arxiv.org/abs/2609.40106)

Theorem 4.10 lifts the internal symplectic presentation of Theorem 4.4 via Propositions 4.8–4.9 and scalar rule C0. The introduction credits the qutrit result \[46\] as a predecessor. The proof uses a new symplectic normal form.

**In the Zoo**  [Li et al. (2025)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/li)

<!-- coverage prime prime -->

<a id="paper-bst"></a>

### Generators and Relations for 2-Qubit Clifford+T Operators

[Bian and Selinger (2023a)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/bst) · [Source](https://arxiv.org/abs/2204.02217)

Theorems 4.1 and 5.2 use Greylyn’s U₄ presentation \[13\]. The Agda reduction transports it to five generators, then Reidemeister–Schreier gives the two-qubit relations of Theorem 2.1. Giles and Selinger \[10\] identify the determinant subgroup.

**In the Zoo**  [Greylyn (2014)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/greylyn) · [Giles & Selinger (2013)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/syn12120506)

<!-- coverage bst bst mlfour -->

<a id="paper-bscs"></a>

### Generators and Relations for 3-Qubit Clifford+CS Operators

[Bian and Selinger (2023b)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/bscs) · [Source](https://arxiv.org/abs/2306.08530)

Theorem 2.1 imports Bian and Selinger’s Gaussian dyadic matrix presentation \[4\]. Agda Step 2 reduces its dimension-eight instance. Theorem 3.1 applies Reidemeister–Schreier and an almost-normal form. Section 6 identifies \[4\] as the only presentation assumed in that proof.

**In the Zoo**  [Bian and Selinger (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/dyadicunitary)

<!-- coverage bscs bscs mleight -->

<a id="paper-acr"></a>

### A Finite Presentation of CNOT-Dihedral Operators

[Amy, Chen and Ross (2018)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/acr) · [Source](https://arxiv.org/abs/1701.00140)

Lemmas 5.4 and 6.3 import Lafont’s affine normal forms \[10\]. Propositions 5.5 and 6.4 combine them with diagonal reduction and uniqueness. Remarks 5.6 and 6.6 restrict the argument to CNOT+T.

**In the Zoo**  [Lafont (2003)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/lafont)

<!-- coverage acr acr cxt -->

<a id="paper-blake"></a>

### Simpler Presentations for Many Fragments of Quantum Circuits

[Blake (2026c)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/blake) · [Source](https://arxiv.org/abs/2602.09874)

Theorem 22 transfers qubit, real and qutrit Clifford from \[23\], \[19\] and \[17\], and Clifford+T and Clifford+CS from \[3\] and \[4\] at their respective width bounds. Lemma 50 adjusts scalars for qutrits and CS. Appendix H recovers the omitted CNOT-dihedral equations of \[1\].

**In the Zoo**  [Selinger (2015)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/selinger) · [Makary, Ross and Selinger (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/stabilizer) · [Li et al. (2025)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/li) · [Bian and Selinger (2023a)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/bst) · [Bian and Selinger (2023b)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/bscs) · [Amy, Chen and Ross (2018)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/acr)

<!-- coverage blake cnot cs ct qubit qutrit real -->

<a id="paper-makary"></a>

### Minimum Presentations of Real and Complex Clifford Operators

[Makary (2026b)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/makary) · [Source](https://arxiv.org/abs/2612.04550)

Proposition 3.2 and Supplement A derive the ordered-wire presentations of Makary, Ross and Selinger \[3, Prop. 5.7\] and Selinger \[2, Prop. 7.1\]. Proposition 6.1 and Supplement B transfer Blake \[4, Theorem 22(1–2)\] to structural swaps.

**In the Zoo**  [Makary, Ross and Selinger (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/stabilizer) · [Selinger (2015)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/selinger) · [Blake (2026c)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/blake)

<!-- coverage makary makqubit makreal orderedQ orderedR -->

<a id="paper-dyadic"></a>

### Minimum Presentations of Dyadic CNOT-Dihedral Operators

[Makary (2026a)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/dyadic) · [Source](https://arxiv.org/abs/2612.09396)

Section 7.1 derives the linear equations used by Amy, Chen and Ross \[1, Lemma 5.4 and Remark 5.6\] and Lafont \[12, Theorem 6\]. Theorem 8.4 establishes completeness for linear and affine signatures by normalising the phases. Theorem 1.1 also gives the minima.

**In the Zoo**  [Amy, Chen and Ross (2018)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/acr) · [Lafont (2003)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/lafont)

<!-- coverage dyadic cxr dyadic dyadicx -->

<a id="paper-affine"></a>

### Completeness for Prime-Dimensional Phase-Affine Circuits

[Blake (2026b)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/affine) · [Source](https://arxiv.org/abs/2603.06466)

Theorems 1–2 use Lafont’s linear normal form \[18\] with a translation column (Lemmas 2–3 and Appendix C.2). Lemma 15 and Proposition 1 add the diagonal normal form and its coefficient uniqueness for each admissible degree.

**In the Zoo**  [Lafont (2003)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/lafont)

<!-- coverage affine affcore affcubic affine affine0 afflinear affquadratic -->

<a id="paper-ch"></a>

### A Complete Equational Theory for Real-Clifford+CH Quantum Circuits

[Clément (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/ch) · [Source](https://doi.org/10.4230/LIPIcs.LICS.2026.28)

LICS Theorems 12, 18 and 34 and Proposition 16 trace Figures 6–8 from Hadamard-Π \[18\] through the monoid Reidemeister–Schreier method \[6\] to circuits. Lemmas 20 and 25 handle widths one and two. The Gray encoding in the proof covers powers of two. EquaCert §5.1 and Table 2 document later repairs.

**In the Zoo**  [Fang, Heunen and Kaarsgaard (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/hadamardpi) · [Bian and Selinger (2023a)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/bst) · [Bian, Li, van de Wetering et al. (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/equa)

<!-- coverage ch ch mlpairs mlreverse mlshortreal realch -->

<a id="paper-tofhad"></a>

### A Sound and Complete Equational Theory for 3-Qubit Toffoli-Hadamard Circuits

[Amy, Ross and Wesley (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/tofhad) · [Source](https://arxiv.org/abs/2407.11152)

Section 4 changes the Coxeter presentation of W(E₈) \[16\] by Tietze transformations. Section 5.3 reduces the dyadic orthogonal presentation of Li, Ross and Selinger \[18\]. Theorem 6.3 uses the paired-Hadamard step and Lemma 6.2. EquaCert §5.1 adds the missing r_K to Theorem 5.2.

**In the Zoo**  [Li, Ross and Selinger (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/dyadicorthogonal) · [Bian, Li, van de Wetering et al. (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/equa)

<!-- coverage tofhad integralBase mlreduced tofhad -->

<a id="paper-equa"></a>

### EquaCert: Verifying Completeness Results for Quantum Circuits in Agda

[Bian, Li, van de Wetering et al. (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/equa) · [Source](https://arxiv.org/abs/2612.27300)

Section 6.3 transfers the symmetric-group presentation through three bits and Lafont’s alternating-group presentation \[46\] at four. Section 5.1 repairs Amy, Ross and Wesley \[3\] and uses Clément \[22\] for Hadamard-Π \[32\]. Figure 6 records low-width Real and Super-Gaussian checks. Its dashes for Imaginary and Gaussian denote untreated cases. Figure 6 also cites Glaudell–Ross–Taylor \[38\] for two-qubit Clifford+CS. They supply a normal form. Check the scalar convention before comparing gate lists.

**In the Zoo**  [Lafont (2003)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/lafont) · [Amy, Ross and Wesley (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/tofhad) · [Clément (2019)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/clement19) · [Fang, Heunen and Kaarsgaard (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/hadamardpi) · [Glaudell et al. (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/nf200105997)

<!-- coverage equa fullreal gaussian imaginary integral rev superg -->

<a id="paper-comfort"></a>

### Circuit Relations for Real Stabilizers: Towards TOF+H

[Comfort (2019)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/comfort) · [Source](https://arxiv.org/abs/1904.10614)

Theorem 5.10 and Proposition 5.9 translate the CNOT calculus with H to angle-free ZX and back. Lemma A.1 uses Vilmart \[25, Lemma 19\]. The discussion after Theorem 3.7 distinguishes Duncan and Perdrix \[15\] from the scalar rules attributed to \[4, 7\].

**In the Zoo**  [Cockett, Comfort and Srinivasan (2018)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cnotcat) · [Vilmart (2019)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/thtriangle) · [Duncan and Perdrix (2014)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/duncanreal)

**Further sources**

- [Backens, Making the stabilizer ZX-calculus complete for scalars](https://arxiv.org/abs/1507.03854). Ref. \[4\] for exact scalars. The Zoo links this under Related work but has no Papers record.
- [Backens, Perdrix and Wang, A Simplified Stabilizer ZX-calculus](https://arxiv.org/abs/1602.04744). Ref. \[7\] for the simplified scalar rules.

<!-- coverage comfort comfort -->

<a id="paper-cnotcat"></a>

### The Category CNOT

[Cockett, Comfort and Srinivasan (2018)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cnotcat) · [Source](https://arxiv.org/abs/1707.02348)

Theorem C.27 combines C.20, C.23 and C.26. The faithfulness argument reduces to restriction idempotents via Lemma C.25 and the clausal form of Theorem C.19. Earlier CNOT results are background.

<!-- coverage cnotcat cnotcat -->

<a id="paper-tofcat"></a>

### The Category TOF

[Cockett and Comfort (2019)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/tofcat) · [Source](https://arxiv.org/abs/1804.10360)

Theorem 10.6 uses the normal form for restriction idempotents and Lemma 10.4, imported from The Category CNOT \[5, Lemma C.25\]. Section 5 proves the required Iwama et al. \[11\] identities within TOF.

**In the Zoo**  [Cockett, Comfort and Srinivasan (2018)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cnotcat) · [Iwama, Kambayashi and Yamashita (2002)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/iwamaDAC)

<!-- coverage tofcat tofcat -->

<a id="paper-lafont"></a>

### Towards an algebraic theory of Boolean circuits

[Lafont (2003)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/lafont) · [Source](https://doi.org/10.1016/S0022-4049(03)00069-0)

Theorem 6 follows from Lemmas 9 and 11. Theorems 7–8 adapt canonical forms to maps and surjections, with injections by duality. Theorem 11 adds translations. Theorems 5 and 10 cite Burroni \[Bur93\] and Lafont \[Laf95a\] for the diagrammatic method. Section 3.2 also proves Theorem 5 independently.

<!-- coverage lafont lafont lafontAffine lafontBoolean lafontCopy lafontInj lafontLinear lafontSurj -->

<a id="paper-iwama"></a>

### A complete set of transformation rules for quantum Boolean circuits with CNOT gates

[Iwama and Yamashita (2002)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/iwama) · [Source](https://doi.org/10.1006/spmi.2002.1039) · **Abstract only**

The journal abstract states completeness for Boolean circuits with CNOT gates. Its proof and citations remain unverified. The three-author DAC paper gives a separate argument. Its rules and auxiliary-bit assumptions cannot be assigned to this article from the abstract.

<!-- coverage iwama iwama -->

<a id="paper-iwamadac"></a>

### Transformation Rules for Designing CNOT-based Quantum Circuits

[Iwama, Kambayashi and Yamashita (2002)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/iwamaDAC) · [Source](https://doi.org/10.1145/513918.514026)

Theorem 2 uses Theorem 1 to reach the unique canonical form of Lemma 3. Lemma 2 cites Davio et al. \[4\] for uniqueness of positive-polarity Reed–Muller expansions. The transformations permit fresh auxiliary bits.

<!-- coverage iwamaDAC iwamaDAC -->

<a id="paper-feng"></a>

### A complete set of transformation rules for reversible circuits

[Feng and Li (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/feng) · [Source](https://arxiv.org/abs/2508.17273)

Theorem 2 reduces circuits to the canonical form for a fixed Hamiltonian path. Theorem 3 uses its uniqueness. The introduction compares earlier ancilla-based theories, whose completeness is not assumed.

<!-- coverage feng feng mixedtoffoli -->

<a id="paper-fengrefined"></a>

### On the completeness of transformation rules in reversible logic synthesis

[Feng, Xiong and Li (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/fengrefined) · [Source](https://arxiv.org/abs/2607.19059)

Theorem 1 combines Propositions 2–3 and Lemmas 1–2 from Feng and Li \[29\] with Proposition 4. Theorem 2 treats fixed inputs and discarded outputs by matching the primary outputs and eliminating permutations on the garbage wires.

**In the Zoo**  [Feng and Li (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/feng)

<!-- coverage fengrefined fengancilla fengrefined -->

## Matrix presentations

<a id="paper-greylyn"></a>

### Generators and relations for the group U₄(ℤ\[1/√2, i\])

[Greylyn (2014)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/greylyn) · [Source](https://arxiv.org/abs/1408.6204)

Theorem 22 specialises to dimension four. Section 2.4 adapts the Giles–Selinger synthesis algorithm \[1\]. The graph reduction to its normal forms gives the proof. EquaCert supplies the additional low-dimensional checks.

**In the Zoo**  [Giles & Selinger (2013)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/syn12120506) · [Bian, Li, van de Wetering et al. (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/equa)

<!-- coverage greylyn mlgrey -->

<a id="paper-dyadicunitary"></a>

### Generators and Relations for Uₙ(ℤ\[1/2, i\])

[Bian and Selinger (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/dyadicunitary) · [Source](https://arxiv.org/abs/2105.14047)

Theorem 3.1 uses the reduction graph in §3 and the output of Algorithm 2.14. Section 2 adapts synthesis from Giles–Selinger \[5\] and Amy–Glaudell–Ross \[1\]. Greylyn \[6\] treats a different ring.

**In the Zoo**  [Giles & Selinger (2013)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/syn12120506) · [Amy, Glaudell & Ross (2020)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/syn190806076) · [Greylyn (2014)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/greylyn)

<!-- coverage dyadicunitary mlgauss -->

<a id="paper-dyadicorthogonal"></a>

### Generators and Relations for the Group Oₙ(ℤ\[1/2\])

[Li, Ross and Selinger (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/dyadicorthogonal) · [Source](https://arxiv.org/abs/2106.01175)

Theorem 4.10 uses the graph method of Greylyn \[8\] and the exact synthesis algorithm of Amy–Glaudell–Ross \[3\]. Theorem 5.7 reduces the scaled case to the dyadic case via the preceding lemmas. EquaCert Table 2 records a parity correction to (7d).

**In the Zoo**  [Greylyn (2014)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/greylyn) · [Amy, Glaudell & Ross (2020)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/syn190806076) · [Bian, Li, van de Wetering et al. (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/equa)

<!-- coverage dyadicorthogonal mlorth mlscaled -->

<a id="paper-clement19"></a>

### A Complete Set of Relations for the Real Clifford+T Group

[Clément (2019)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/clement19) · [Source](https://www.mathstat.dal.ca/~aclement/Case%20distinction.pdf)

Theorem 4.1 adapts Greylyn’s reduction graph \[1\] to the real Giles–Selinger algorithm of §2. The special dimension-two rule is explained after Remark 3.4. This report is also the source of a later proof repair in EquaCert.

**In the Zoo**  [Greylyn (2014)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/greylyn) · [Bian, Li, van de Wetering et al. (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/equa)

<!-- coverage clement19 mlclem -->

<a id="paper-hadamardpi"></a>

### Hadamard-Π: Equational Quantum Programming

[Fang, Heunen and Kaarsgaard (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/hadamardpi) · [Source](https://arxiv.org/abs/2506.06835)

Theorems 4.13–4.14 use Algorithm 1 and the graph method of Greylyn, Bian–Selinger and Li–Ross–Selinger. Theorem 4.8 credits Amy–Glaudell–Ross. Theorems 5.12 and 5.20 transfer completeness to the two program languages. EquaCert §5.1 repairs the matrix proof using Clément’s real presentation. Section 2 poses the separate √Π question.

**In the Zoo**  [Greylyn (2014)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/greylyn) · [Bian and Selinger (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/dyadicunitary) · [Li, Ross and Selinger (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/dyadicorthogonal) · [Amy, Glaudell & Ross (2020)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/syn190806076) · [Clément (2019)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/clement19) · [Bian, Li, van de Wetering et al. (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/equa) · [Carette et al. (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/sqrtpi)

**Further sources**

- [Choudhury, Karwowski and Sabry, Symmetries in Reversible Programming](https://arxiv.org/abs/2110.05404). The classical translation in §5.1 also relies on this result.

<!-- coverage hadamardpi hpi mlpi qpi -->

<a id="paper-nf261140581"></a>

### Normal Forms and Complete Relations for Circuits in Agda

[Bian and Feng (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/nf261140581) · [Source](https://arxiv.org/abs/2611.40581)

Sections 5.2–5.3 construct wreath and quotient presentations from component groups. Sections 5.4–5.6 compare presentations by normal forms and amalgamation. The U₃ case specialises Bian–Selinger (2021). The final isomorphism there compares monoids. For the matrix interpretation, §7.5 explicitly invokes Giles–Selinger, Glaudell et al., Amy et al. and Bian–Selinger.

**In the Zoo**  [Giles and Selinger (2013)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/normal) · [Glaudell et al. (2018)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/nf180305047) · [Amy, Glaudell & Ross (2020)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/syn190806076) · [Bian and Selinger (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/dyadicunitary)

<!-- coverage nf261140581 bfpauli bfqubit bfqutrit bfswap mlthree mlwreath -->

<a id="paper-monomial"></a>

### On representations of complex reflection groups G(m,1,n)

[Ogievetsky and Poulain d’Andecy (2012)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/monomial) · [Source](https://arxiv.org/abs/1205.3459)

Section 2 recalls the standard presentation of G(m,1,n) in (3)–(4) without a proof of the defining relations there. The completeness discussion in §6 concerns irreducible representations. It cannot provide a separate proof of circuit completeness.

<!-- coverage monomial mlmono -->

<a id="paper-imprimitive"></a>

### Braid groups of imprimitive complex reflection groups

[Corran, Lee and Lee (2014)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/imprimitive) · [Source](https://arxiv.org/abs/1404.5430)

For d = 1, Theorem 2.1 quotes Corran–Picantin \[CP11\] and imposes the reflection orders. For d ≥ 2, Theorem 3.2 and Corollary 3.4 use the presentation of Broué–Malle–Rouquier \[BMR98\]. The Zoo also links Neaime for explicit matrices.

**Further sources**

- [Corran and Picantin, A new Garside structure for braid groups of type (e,e,r)](https://arxiv.org/abs/0901.0645). Theorem 2.1 explicitly credits \[CP11\]. The Zoo links the paper in the matrix notes.
- [Broué, Malle and Rouquier, Complex reflection groups, braid groups, Hecke algebras](https://www.math.ucla.edu/~rouquier/papers/brmaro.pdf). Section 3.2 uses this presentation in the passage to the reflection group.

<!-- coverage imprimitive mlcomplex -->

<a id="paper-rotations"></a>

### Spin covers of maximal compact subgroups of Kac–Moody groups and spin-extended Weyl groups

[Ghatei et al. (2015)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/rotations) · [Source](https://www.math.uni-kiel.de/algebra/de/ralf-koehl/public/spin-amalgams2016.pdf)

Theorem 9.9 deduces the SO(n) amalgam from the flag action, simple connectedness and an iteration of Tits’s Lemma \[Tit86, Corollary 1\]. This is a geometric group presentation with continuously parameterised relations.

<!-- coverage rotations mlrot -->

## Continuous angles, control and programming languages

<a id="paper-universal"></a>

### A Complete Equational Theory for Quantum Circuits

[Clément et al. (2023)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/universal) · [Source](https://arxiv.org/abs/2206.10577)

Theorem 38, §III.E, encodes the two circuits into linear optics, applies the LOPP completeness result from ref. 30 and decodes the derivation. The ZX results in §I are comparisons.

**In the Zoo**  [Clément et al. (2022)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvlov)

<!-- coverage universal qcoriginal -->

<a id="paper-extensions"></a>

### Quantum Circuit Completeness: Extensions and Simplifications

[Clément et al. (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/extensions) · [Source](https://arxiv.org/abs/2303.03117)

Theorem 11 derives the original QC rules (ref. 12). Theorem 17 proves the isometry case directly via Lemmas 15–16, including a cosine–sine decomposition. Theorem 23 uses Theorem 17 and Prop. 22. Theorem 27 uses the discard construction in ref. 9, Prop. 2. Staton (ref. 45) offers a different route.

**In the Zoo**  [Clément et al. (2023)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/universal) · [Carette et al. (2019)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/discardconstruction)

<!-- coverage extensions ancilla ancillak channelk discard iso isometries qcsimplified -->

<a id="paper-minimal"></a>

### Minimal Equational Theories for Quantum Circuits

[Clément, Delorme and Perdrix (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/minimal) · [Source](https://arxiv.org/abs/2311.07476)

Theorem 3.11 recovers the earlier QC theory via Lemma 3.7 and Prop. 3.10 (refs. 9 and 11, Appendix A.3). Theorem 5.2 derives QC from QC′. Cor. 6.3 removes global phase. Theorems 6.9 and 6.14 credit ref. 9 for ancillas and discard. §4 proves independence and width bounds separately.

**In the Zoo**  [Clément et al. (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/extensions) · [Clément et al. (2023)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/universal)

**Further sources**

- [Vilmart, A Near-Minimal Axiomatisation of ZX-Calculus for Pure Qubit Quantum Mechanics](https://doi.org/10.1109/LICS.2019.8785765). Thm 5.2 credits ref. 25 for the Euler analysis, a proof technique used in the QC′ derivation.

<!-- coverage minimal alternativeqc ancillabounded channelbounded exactqc minimal projective projectiveqc qceulerlimit qcwidth -->

<a id="paper-thesis"></a>

### Wielding Quantum Circuits

[Delorme (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/thesis) · [Source](https://arxiv.org/abs/2612.08764)

Theorem 3.33 follows from Prop. 3.29 and Cor. 3.32. Theorem 3.35 recovers a variant of the older presentation (Theorem 3.12, ref. 28). Theorems 3.52–3.53 use determinant obstructions. Theorems 4.13 and 4.25 use Lemmas 4.12 and 4.23–24. Theorem 4.36 applies the discard construction (ref. 24).

**In the Zoo**  [Clément et al. (2023)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/universal) · [Carette et al. (2019)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/discardconstruction)

<!-- coverage thesis controlledonewire signaturewidth thesisextensions -->

<a id="paper-control"></a>

### Diagrammatic Reasoning with Control as a Constructor, Applications to Quantum Circuits

[Delorme and Perdrix (2026b)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/control) · [Source](https://arxiv.org/abs/2508.21756)

Theorem 2 transfers QC completeness (Theorem 1, ref. 10) through an encoding and decoding in Appendix C. Cor. 1 absorbs conjugation laws into the syntax. Theorem 3 uses Props 4 and 6 and the cosine–sine variant of ref. 11 in Appendix F.

**In the Zoo**  [Clément, Delorme and Perdrix (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/minimal) · [Clément et al. (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/extensions)

<!-- coverage control aqcclean ccqc control cqc -->

<a id="paper-prop"></a>

### Controlled PROP: Theory and Applications to Quantum Circuits

[Delorme and Perdrix (2026a)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/prop) · [Source](https://arxiv.org/abs/2610.23192)

Theorem 6.14 uses QC completeness (Theorem 5.4, ref. 11) through an encoding. Theorem 7.7 adapts ref. 12 via the decomposition of Appendix C and Lemma D.1. Corollaries 6.15 and 7.8 make conjugation structural. §8 gives basis examples. The √Π citation in §1 (ref. 9) is contextual.

**In the Zoo**  [Clément, Delorme and Perdrix (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/minimal) · [Clément et al. (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/extensions)

**Further sources**

- [Coecke and Wang, ZX-Rules for 2-Qubit Clifford+T Quantum Circuits](https://arxiv.org/abs/1804.05356). Prop. 5.3 cites ref. 16 for a soundness calculation. The cited paper states ZX completeness for two-qubit Clifford+T circuits up to nonzero scalars in Thm 2.

<!-- coverage prop controlbases controlledprop -->

<a id="paper-poly"></a>

### A Complete Equational Presentation of Qudit Circuits via Polycontrolled PROPs

[Blake (2026a)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/poly) · [Source](https://arxiv.org/abs/2602.09873)

Theorem 4.17 transfers single-photon LOPP completeness (Theorem 4.3, refs. 5 and 18) via Gray ordering, Theorem 4.14 and Cor. 4.16. Ref. 6 supplies the qubit precedent. Theorem 3.1 counts schemata and Theorems 3.9–3.11 derive control laws internally.

**In the Zoo**  [Clément et al. (2022)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvlov) · [Heurtel (2025a)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvlofi) · [Clément et al. (2023)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/universal)

<!-- coverage poly poly polycontrol -->

<a id="paper-generalized"></a>

### A Complete Equational Theory for Quantum Circuits with Generalized Control

[Schober and Wesley (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/generalized) · [Source](https://arxiv.org/abs/2611.07207)

QPL version, §5. Theorems 5.1 and 5.9 transfer controlled-qubit completeness (ref. 10) to the core language. Theorems 5.2 and 5.10 reduce each additional layer to that core. Theorem 4.4 proves soundness separately.

**In the Zoo**  [Delorme and Perdrix (2026b)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/control)

<!-- coverage generalized hqc -->

<a id="paper-qml"></a>

### An Algebra of Pure Quantum Programming

[Altenkirch, Grattage, Vizzotto and Sabry (2007)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/qml) · [Source](https://arxiv.org/abs/quant-ph/0506012)

Prop. 6.16 follows from normalisation by evaluation and the inversion lemma (6.15), extending the classical argument in §5. Lemma 6.2 establishes soundness. Ref. AG04 introduced QML.

<!-- coverage qml pureqml -->

<a id="paper-pbs"></a>

### PBS-Calculus: A Graphical Language for Coherent Control of Quantum Computations

[Clément and Perdrix (2020)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/pbs) · [Source](https://arxiv.org/abs/2002.09387)

Theorem 23 uses Prop. 21 (normalisation via Lemmas 18–20), Prop. 15 (soundness) and an induction on path semantics for uniqueness. Theorem 24 is a separate independence result.

<!-- coverage pbs pbscontrol -->

<a id="paper-cpbs"></a>

### Resource Optimisation of Coherently Controlled Quantum Computations with the PBS-Calculus

[Clément and Perdrix (2022)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cpbs) · [Source](https://arxiv.org/abs/2202.05260)

Theorem 18 follows from Prop. 14, Theorem 16 and Lemma 17. The coloured normal form needs the wire-removal law (10), absent in the earlier PBS calculus (ref. 13). Its completeness proof is internal.

<!-- coverage cpbs colouredpbs -->

## Optics, symplectic diagrams and ZX

<a id="paper-cvlov"></a>

### LOv-Calculus: A Graphical Language for Linear Optical Quantum Circuits

[Clément et al. (2022)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvlov) · [Source](https://arxiv.org/abs/2204.11787)

Theorems 19–20 establish termination and confluence, using Newman’s lemma \[49\]. Theorems 23 and 25 show uniqueness, with Reck et al. \[46\] for the interferometer decomposition. Section 5 uses the passive normal forms to prove Theorem 16 with vacuum boundaries.

**In the Zoo**  [Reck et al. (1994)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/reck)

<!-- coverage cvlov cvpprs cvvacuum -->

<a id="paper-cvlofi"></a>

### A Complete Graphical Language for Linear Optical Circuits with Finite-Photon-Number Sources and Detectors

[Heurtel (2025a)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvlofi) · [Source](https://arxiv.org/abs/2402.17693)

Theorem 7 explicitly invokes Clément et al. \[10\] for the earlier polarisation-preserving equations. Appendix B.2 derives them from the smaller list. Theorem 8 concerns minimality. Theorem 31 in §4.4 uses new finite-source normal forms with passive reductions.

**In the Zoo**  [Clément et al. (2022)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvlov)

<!-- coverage cvlofi cvfinitephoton cvpassiveminimal -->

<a id="paper-cvheurtel"></a>

### Pour une description complète, formelle et calculatoire des circuits d’optique linéaire quantique

[Heurtel (2025b)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvheurtel) · [Source](https://inspirehep.net/files/32212120a130c9a8b7aab821e5da4933)

The thesis credits \[Clé+22\] and \[Heu25\] for the two published treatments. Chapter III separates passive (III.8–9), vacuum (III.56) and finite-photon results (III.82). Figure III.6 directs readers to \[Clé+22\] and Clément’s thesis \[Clé23\] for the intermediate equations.

**In the Zoo**  [Clément et al. (2022)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvlov) · [Heurtel (2025a)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvlofi) · [Clément (2023)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/clementoptics)

<!-- coverage cvheurtel cvheurtel cvheurtel-cvfinitephoton cvheurtel-cvpassiveminimal cvheurtel-cvvacuum -->

<a id="paper-cvpath"></a>

### Quantum Linear Optics via String Diagrams

[de Felice & Coecke (2023)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvpath) · [Source](https://arxiv.org/abs/2204.12985)

Proposition 2.4 proves Path completeness by matrix normalisation, pointing to \[50, Proposition 1\] for the same method. Theorem 4.1 evaluates closed QPath diagrams by branching, matching and scalar reduction.

**Further sources**

- [Bonchi, Sobociński and Zanasi, A Categorical Semantics of Signal Flow Graphs](https://doi.org/10.1007/978-3-662-44584-6_30). The proof of Proposition 2.4 points to \[50\] as a normalisation precedent.

<!-- coverage cvpath cvpaths cvqpath -->

<a id="paper-cvgsa"></a>

### Graphical Symplectic Algebra

[Booth, Carette & Comfort (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvgsa) · [Source](https://arxiv.org/abs/2401.07914)

Theorem 45 uses Propositions 31 and 43–44, including uniqueness of reduced affine-phase form. Theorem 53 uses Comfort \[Com23, Theorems 4.2 and 4.5\] and the discard construction \[Car+21, Definition 7\]. Corollaries 46 and 54 specialise to the linear case.

**In the Zoo**  [Comfort (2023)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/coisotropic) · [Carette et al. (2019)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/discardconstruction)

<!-- coverage cvgsa cvdiscard cvlagrangian -->

<a id="paper-cvgauss"></a>

### Complete equational theories for classical and quantum Gaussian relations

[Booth, Carette & Comfort (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvgauss) · [Source](https://arxiv.org/abs/2403.10479)

Section 3 recalls graphical symplectic algebra \[22\]. The proof of Theorem 38 uses Proposition 21 and Lemmas 52–53 for positive Lagrangian relations. Theorem 26 for classical Gaussian relations uses that positive case.

**In the Zoo**  [Booth, Carette & Comfort (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvgsa)

<!-- coverage cvgauss cvclassical cvgaussian -->

<a id="paper-cvfock"></a>

### The Focked-up ZX Calculus: Picturing Continuous-Variable Quantum Computation

[Shaikh, Yeh & Gogioso (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvfock) · [Source](https://arxiv.org/abs/2406.02905)

Section 4 cites \[6,7\] for graphical symplectic algebra and Gaussian relations. Theorem 4.6 invokes completeness there, translating back via Proposition 4.5 and Lemma 4.1. Theorems 6.6 and 6.12 concern sampling amplitudes.

**In the Zoo**  [Booth, Carette & Comfort (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvgauss) · [Booth, Carette & Comfort (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvgsa)

<!-- coverage cvfock cvfockapplications cvzxgaussian -->

<a id="paper-cvnaga"></a>

### ZX Graphical Calculus for Continuous-Variable Quantum Processes

[Nagayoshi et al. (2025)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvnaga) · [Source](https://arxiv.org/abs/2405.07246)

Preprint Theorem 2 reduces finite chains of quadratic spiders to Table III. The displacement rule moves linear phases to the edge. The resulting completeness statement is for one-mode Gaussian chains up to phase.

<!-- coverage cvnaga cvonemode -->

<a id="paper-linearzx"></a>

### Diagrammatic Reasoning beyond Clifford+T Quantum Mechanics

[Jeandel, Perdrix and Vilmart (2018)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/linearzx) · [Source](https://arxiv.org/abs/1801.10142)

Theorems 1 and 3 reduce symbolic identities to the Clifford+T ZX fragment \[17\]. Theorem 5 identifies the limitation of the original equations. Theorem 6 transfers the ZW result \[15\] by translation and Proposition 5, adapting the approach in \[17,21\].

**Further sources**

- [Jeandel, Perdrix and Vilmart, A Complete Axiomatisation of the ZX-Calculus for Clifford+T Quantum Mechanics](https://arxiv.org/abs/1705.11151). The proof of Theorem 1 explicitly relies on the π/4 fragment.
- [Hadzihasanovic, The algebra of entanglement and the geometry of composition](https://arxiv.org/abs/1709.08086). Ref. 15 supplies general ZW completeness for the arbitrary-angle proof.
- [Ng and Wang, A universal completion of the ZX-calculus](https://arxiv.org/abs/1706.09877). Ref. 21 is a precedent for the translation into ZW.

<!-- coverage linearzx allzx linearzx -->

## Context, partial results and semantic tests

<a id="paper-staton"></a>

### Algebraic Effects, Linearity, and Quantum Programming Languages

[Staton (2015)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/staton) · [Source](https://www.cs.ox.ac.uk/people/samuel.staton/papers/popl2015.pdf)

Term-language context. Theorem 9 rearranges terms into a unitary and measurements, using Bratteli diagrams. Theorem 11 uses the first result and minimal Stinespring dilation for allocation. The appendix proves the equality claims directly.

**Further sources**

- [Selinger, Towards a Quantum Programming Language](https://www.mathstat.dal.ca/~selinger/papers/qpl.pdf). Ref. 42, Thm 6.14 is the earlier fullness result credited for Thm 11(1). The derivability claim in Thm 11(2) is separate.

<!-- coverage staton measuredterms -->

<a id="paper-affinechannels"></a>

### Universal Properties in Quantum Theory

[Huot and Staton (2019)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/affinechannels) · [Source](https://arxiv.org/abs/1901.10117)

Categorical context. Theorem 5 and Cor. 7 use existence and essential uniqueness of Stinespring dilations (Lemma 6). Prop. 15 adapts this argument by padding the environment to a power of two. This establishes a universal property.

<!-- coverage affinechannels channeluniversal -->

<a id="paper-discardconstruction"></a>

### Completeness of Graphical Languages for Mixed States Quantum Mechanics

[Carette et al. (2019)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/discardconstruction) · [Source](https://arxiv.org/abs/1902.07143)

Transfer theorem. Theorem 1 and Cor. 1 use purification, Lemmas 4–5 and the enough-isometries condition. The appendix uses Huot and Staton \[28\] for the isometry construction. Applications in §4 start from prior pure-state presentations, including ref. 30. Prop. 4 blocks the same argument for Clifford+T.

**In the Zoo**  [Jeandel, Perdrix and Vilmart (2018)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/linearzx) · [Huot and Staton (2019)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/affinechannels)

**Further sources**

- [Backens, The ZX-calculus is complete for stabilizer quantum mechanics](https://arxiv.org/abs/1307.7025). §4.2 cites ref. 3 for pure stabilizers. The original paper ignores nonzero scalar factors.
- [Hadzihasanovic, Ng and Wang, Two Complete Axiomatisations of Pure-State Qubit Quantum Computing](https://doi.org/10.1145/3209108.3209128). §§4.1 and 4.4 cite ref. 26 for pure ZX and ZW.
- [Backens and Kissinger, ZH: A Complete Graphical Calculus for Quantum Computations Involving Classical Non-linearity](https://arxiv.org/abs/1805.02175). §4.5 cites ref. 6 for pure ZH completeness.
- [Jeandel, Perdrix and Vilmart, A Complete Axiomatisation of the ZX-Calculus for Clifford+T Quantum Mechanics](https://arxiv.org/abs/1705.11151). §4.3 cites ref. 29 for the pure fragment. The attempted transfer fails.

<!-- coverage discardconstruction mixedtransfer -->

<a id="paper-pbschannels"></a>

### Coherent Control and Distinguishability of Quantum Channels via PBS-Diagrams

[Branciard, Clément, Mhalla and Perdrix (2021)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/pbschannels) · [Source](https://arxiv.org/abs/2103.02073)

Semantic tests. Theorems 17, 19 and 21 (Appendices D.1–D.3) characterise substitutions into three classes of contexts. Ref. 6 supplies the PBS language. These tests do not assert completeness of a rewrite system.

<!-- coverage pbschannels channelcontrol -->

<a id="paper-eqcd"></a>

### Extended quantum circuit diagrams

[Schober (2024)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/eqcd) · [Source](https://arxiv.org/abs/2410.02946)

Partial. §3 gives sound identities. §4 leaves the range of completeness open. Appendix A.1.5 derives a variant of the five-CNOT relation compared with ref. 3.

<!-- coverage eqcd eqcdcontrol -->

<a id="paper-qif"></a>

### Laws of Quantum Programming

[Ying, Zhou and Barthe (2026)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/qif) · [Source](https://arxiv.org/abs/2412.19463)

Partial. Theorem 4.1 constructs normal forms by induction on regular circuits using the laws of quantum conditionals in §4. The proof establishes existence without a uniqueness or general completeness claim.

<!-- coverage qif quantumcase -->

<a id="paper-cvzw"></a>

### Light-Matter Interaction in the ZXW Calculus

[de Felice et al. (2023)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvzw) · [Source](https://arxiv.org/abs/2306.02114)

Theorem 4.2 uses completeness of finite-dimensional ZXW \[43\] after truncation. Section 3 also relates the laws to QPath \[21\]. Theorem 4.5 establishes soundness for ZW∞. These statements leave unrestricted equational completeness separate.

**In the Zoo**  [de Felice & Coecke (2023)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cvpath)

**Further sources**

- [Poór et al., Completeness for arbitrary finite dimensions of ZXW-calculus, a unifying calculus](https://arxiv.org/abs/2302.12135). The finite-dimensional theorem is used in the lifting proof.

<!-- coverage cvzw cvzwlifting -->

<a id="paper-cutoff"></a>

### Cutoff Theorems for the Equivalence of Parameterized Quantum Circuits

[Ross and Wesley (2025)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/cutoff) · [Source](https://arxiv.org/abs/2506.20985)

Theorems 5.10 and 5.12 reduce comparison to polynomial identity testing via Corollary 5.7. Section 6 extends the tests to other coefficient and phase conventions. These are semantic equality tests, outside the count of equational presentations.

<!-- coverage cutoff cutoff -->

## Additional related literature

Seven works appear as external reading on family pages. Three more have Papers records describing diagrammatic completeness outside the main table. These ten sources are reviewed separately to avoid counting the same reference twice.

### A complete transformation rule set and a minimal equation set for CNOT-based 3-qubit quantum circuits (Draft)

[Sakashita (2013)](https://arxiv.org/abs/1304.5916) · Family reading link

§§3–4 apply Knuth–Bendix completion to modified equations from Iwama, Kambayashi and Yamashita (IKY02). The draft reports 114 reductions in §4 and 168 normal forms in Prop. 3 for the six directed three-wire CNOTs. Thm 1 treats the equation subset separately.

**In the Zoo**  [Iwama, Kambayashi and Yamashita (2002)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/iwamaDAC)

### Complete set of circuit equations for Stabilizer Quantum Mechanics

[Ranchin and Coecke (2014)](https://arxiv.org/abs/1310.7932) · Family reading link

§§IV–V transfer Backens’s stabilizer ZX completeness (ref. 15) via the translation lemma to the circuit equations in Fig. 4. Preparation and postselection are allowed and scalar factors are ignored.

**Further sources**

- [Backens, The ZX-calculus is complete for stabilizer quantum mechanics](https://arxiv.org/abs/1307.7025). Ref. 15 supplies the completeness theorem used in the transfer.

### A Complete Axiomatisation of the ZX-Calculus for Clifford+T Quantum Mechanics

[Jeandel, Perdrix and Vilmart (2018)](https://arxiv.org/abs/1705.11151) · Family reading link

Thm 1 translates through dyadic ZW (Prop. 1), then uses preservation and recovery in Props 7–8 and Cor. 1. Appendix A.2 also invokes stabilizer completeness for intermediate equalities.

**Further sources**

- [Hadzihasanovic, A Diagrammatic Axiomatisation for Qubit Entanglement](https://arxiv.org/abs/1501.07082). Ref. 19 supplies integer ZW completeness for the dyadic extension.
- [Backens, The ZX-calculus is complete for stabilizer quantum mechanics](https://arxiv.org/abs/1307.7025). Ref. 2 is the stabilizer precedent. Appendix A.2 invokes π/2-fragment completeness.
- [Backens, Perdrix and Wang, A Simplified Stabilizer ZX-calculus](https://arxiv.org/abs/1602.04744). Appendix A.2 credits refs. 5 and 23 for Lemmas 6 and 7.
- [Jeandel et al., Cyclotomic Supplementarity and Incompleteness for Clifford+T Quantum Mechanics](https://arxiv.org/abs/1702.01945). The second source cited for the two lemmas in Appendix A.2.

### The Qupit Stabiliser ZX-travaganza: Simplified Axioms, Normal Forms and Graph-Theoretic Simplification

[Poór et al. (2023)](https://arxiv.org/abs/2306.05204) · Family reading link

Prop. 1 and the scalar reduction recover the earlier odd-prime ZX presentation (refs. 13–14). Thm 18 also gives a direct proof from reduced AP-forms via Lemmas 14 and 17. Thm 21 concerns a layered decomposition.

**Further sources**

- [Booth and Carette, Complete ZX-calculi for the stabiliser fragment in odd prime dimensions](https://arxiv.org/abs/2204.12531). Refs. 13 and 14 designate the conference and full versions of the same work.

### Making the stabilizer ZX-calculus complete for scalars

[Backens (2015)](https://arxiv.org/abs/1507.03854) · Family reading link

Thm 14 combines the earlier stabilizer result (ref. 2) with the scalar normal form of Thm 8. Thm 16 handles zero diagrams separately using the zero and zero-scalar rules.

**Further sources**

- [Backens, The ZX-calculus is complete for stabilizer quantum mechanics](https://arxiv.org/abs/1307.7025). Ref. 2 gives the earlier proof that omits scalar factors.

### A Near-Optimal Axiomatisation of ZX-Calculus for Pure Qubit Quantum Mechanics

[Vilmart (2019)](https://arxiv.org/abs/1812.09114) · Family reading link

Thm 1 derives the general ZX axioms of ref. 24 via the Clifford and Clifford+T stages (Thms 3–4) and Prop. 13. Thm 2 gives the second rule set. This is the Euler-rule source referred to as “near-minimal” in some bibliographies.

**In the Zoo**  [Jeandel, Perdrix and Vilmart (2018)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/linearzx)

**Further sources**

- [Backens, Perdrix and Wang, Towards a Minimal Stabilizer ZX-calculus](https://arxiv.org/abs/1709.08903). §3 recovers the stabilizer axioms of ref. 1.
- [Jeandel, Perdrix and Vilmart, A Complete Axiomatisation of the ZX-Calculus for Clifford+T Quantum Mechanics](https://arxiv.org/abs/1705.11151). Ref. 23 provides the Clifford+T axioms recovered en route to Thm 4.

### Minimality of the Pure Qubit ZX Calculus

[Stoltz and Vilmart (2026)](https://arxiv.org/abs/2608.14872) · Family reading link

Thm 2.5 combines inherited completeness and independence results (Thms 2.2–2.3) with the derivation of the red identity and the new necessity proofs in §§3–4. §5 adapts the argument to the second presentation.

**Further sources**

- [Vilmart, A Near-Optimal Axiomatisation of ZX-Calculus for Pure Qubit Quantum Mechanics](https://arxiv.org/abs/1812.09114). Ref. 13 supplies both underlying complete rule sets.
- [Stoltz, Minimality of the Stabilizer ZX Calculus](https://arxiv.org/abs/2606.12383). Ref. 12 motivates the independence method for the larger calculus.

### Pivoting makes the ZX-calculus complete for real stabilizers

[Duncan and Perdrix (2014)](https://arxiv.org/abs/1307.7048) · [Zoo record](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/duncanreal)

§4 adapts Backens’s graph-state proof (ref. 1) to real stabilizers using pivoting. Lemmas 4.3, 4.5 and 4.6 reduce and simplify pairs of diagrams. Thm 4.7 uses the signed graph-state uniqueness lemma of ref. 12.

**Further sources**

- [Backens, The ZX-calculus is complete for stabilizer quantum mechanics](https://arxiv.org/abs/1307.7025). Ref. 1 is the source of the proof strategy.
- [Mhalla and Perdrix, Graph States, Pivot Minor, and Universality of (X,Z)-measurements](https://arxiv.org/abs/1202.6551). Ref. 12, Lemma 3 supplies the final uniqueness step.

### A ZX-Calculus with Triangles for Toffoli-Hadamard, Clifford+T, and Beyond

[Vilmart (2019)](https://arxiv.org/abs/1804.03084) · [Zoo record](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/thtriangle)

Thm 2 transfers completeness through ZW with an added 1/√2 scalar (Props 4 and 6–8). Thms 16 and 18 recover the Clifford+T and general ZX presentations in refs. 18–19. The triangle is available during derivations.

**In the Zoo**  [Jeandel, Perdrix and Vilmart (2018)](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/linearzx)

**Further sources**

- [Hadzihasanovic, A Diagrammatic Axiomatisation for Qubit Entanglement](https://arxiv.org/abs/1501.07082). Ref. 14 is the integer ZW basis for Prop. 4.
- [Jeandel, Perdrix and Vilmart, A Complete Axiomatisation of the ZX-Calculus for Clifford+T Quantum Mechanics](https://arxiv.org/abs/1705.11151). Ref. 18 supplies the π/4 rules used in the proof of Thm 16.

### Rewriting and Completeness of Sum-Over-Paths in Dyadic Fragments of Quantum Computing

[Vilmart (2024)](https://arxiv.org/abs/2307.14223) · [Zoo record](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/thpaths)

Thm 5.3 transfers the ZH result of Thm 3.1 to Toffoli–Hadamard sums over paths. Thms 6.9 and 6.11 extend this to dyadic fragments, combined in Cor. 6.13. Footnote 3 explains the extra 1/√2 scalar. The article extends the CSL 2023 version (Vil23).

**Further sources**

- [Backens et al., Completeness of the ZH-calculus](https://arxiv.org/abs/2103.06610). Thm 3.1 credits BKMB+23. Footnote 3 explains how the scalar convention is extended.
- [Jeandel, Perdrix and Vilmart, A Complete Axiomatisation of the ZX-Calculus for Clifford+T Quantum Mechanics](https://arxiv.org/abs/1705.11151). Footnote 3 cites JPV18, Prop. 1 as a model for the scalar extension.
