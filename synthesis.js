'use strict';
// Each result states its own circuit model. The number in each source is a PDF page.
const synthesisData=(()=>{
  const families=[
    ['clifford','Clifford','Qubits use H, S and CX. For qudits the Pauli operators and arithmetic depend on the local dimension.'],
    ['clifford-t','Clifford+T','Qubit T = diag(1, ζ₈). Write R = ℤ[1/√2, i].'],
    ['clifford-v','Clifford+V','V gates are (I ± 2iP)/√5 for P = X, Y, Z. Cliffords are free in the V-count.'],
    ['cyclotomic','Clifford-cyclotomic','On qubits P<sub>m</sub> = diag(1, ζ<sub>m</sub>) and R<sub>m</sub> = ℤ[1/2, ζ<sub>m</sub>]. On qudits the linear phase multiplies |x⟩ by ζ<sub>m</sub><sup>x</sup>. For standard qubit and qutrit T the orders are 8 and 9 respectively, up to Clifford factors.'],
    ['toffoli-hadamard','Toffoli–Hadamard','The real gate library uses X, CX, CCX and H. All four matrices are real.'],
    ['cnot-dihedral','CNOT-dihedral','X, CX and P<sub>m</sub> = diag(1, ζ<sub>m</sub>), up to global phase unless specified. The usual T gate has m = 8.'],
    ['qutrit-t','Qutrit Clifford+T','T = diag(1, ζ₉, ζ₉⁻¹). For exact matrices the choice of Clifford scalars matters.'],
    ['qudit-t','Qudit Clifford+T','The cubic phase gate uses pth roots of unity. The linear phase gate uses roots of order p<sup>k</sup>.']
  ];
  // Local dimension of each wire, independent of circuit width and auxiliary probes.
  // A result covering d = 2, 3 and higher dimensions belongs to all three views.
  const dimensions={all:'All dimensions',qubit:'Qubits',qutrit:'Qutrits',qudit:'Qudits'};
  const anyDimension=['qubit','qutrit','qudit'];
  const defaults={
    'clifford':['qubit'],'clifford-t':['qubit'],'clifford-v':['qubit'],'cyclotomic':['qubit'],
    'toffoli-hadamard':['qubit'],'cnot-dihedral':['qubit'],'qutrit-t':['qutrit'],'qudit-t':['qudit'],
    'qudit-shift':['qutrit','qudit'],'qutrit-r':['qutrit'],
    'reversible':['qubit'],'local':['qubit'],'qudit-local':anyDimension,'adaptive':['qubit'],'access':['qubit']
  };
  // Each record starts with [case, cost or guarantee, optional applicability],
  // followed by scope, conditions, result and sources.
  // The primary family supplies the gate convention. Additional families
  // may apply only in one dimension, e.g. ['qutrit-t','qutrit'] at d = 3.
  const exact={
    'clifford':[
      [["Clifford tableau · all-to-all","O(n²/log n) gates in 11 stages",{wires:'n'}],'n qubits','Any Clifford, up to global phase. Start with its signed Pauli tableau.','Reduce to 11 stages without ancillas. With unrestricted connectivity, O(n²/log n) gates suffice.',['quant-ph/0406196',9,'Thm 8 & Cor. 9']],
      [["Hadamard-free factorisation","Polynomial compilation time",{wires:'n'}],'n qubits','Clifford tableau, up to phase.','Compute two Hadamard-free factors, a permutation and one layer of Hadamards in polynomial time.',['2003.09412',4,'Thm 1']],
      [["Three entangling blocks · all-to-all","O(n²/log n) two-qubit gates",{wires:'n'}],'n qubits','Any Clifford, with one-qubit Cliffords and all-to-all connectivity.','Three blocks of CX or CZ gates interleaved with local layers use O(n²/log n) two-qubit gates.',['2310.10882',1,'Compilation algorithm']],
      [["n qudits · fixed dimension d","O(n²) one- and two-qudit gates",{wires:'n',dims:anyDimension}],'n qudits','Any local dimension d ≥ 2. A symplectic matrix modulo d and compatible phase data specify the Clifford up to phase.','Modular row operations produce O(n²) one- and two-qudit gates for fixed d.',['quant-ph/0408190',4,'§IV']]
    ],
    'clifford-t':[
      [["One qubit · denominator reduction","No ancillas",{wires:'1',also:['cyclotomic']}],'1 qubit','Exactly the unitaries with entries in R.','Denominator reduction gives an ancilla-free circuit.',['1206.5236',2,'Thm 1 & Alg. 1']],
      [["n qubits · ring entries","One clean ancilla suffices",{wires:'n',also:['cyclotomic']}],'n qubits','Exactly the unitaries with entries in R when clean workspace is allowed.','One clean ancilla suffices for every width.',['1212.0506',1,'Thm 1']],
      [["n qubits · no ancillas","Ring and determinant criteria",{wires:'n',also:['cyclotomic']}],'No ancillas','Entries in R and det U ∈ μ₈, μ₄, μ₂ or {1} for n = 1, 2, 3 or ≥ 4, respectively.','These tests are necessary and sufficient for exact matrix equality.',['1212.0506',6,'Cor. 2']],
      [["Minimum T-count · up to phase","Potentially exponential search",{wires:'n',also:['cyclotomic']}],'n qubits','A representable target up to phase, without ancillas.','A meet-in-the-middle search over Clifford cosets finds the minimum T-count. The search can be exponential.',['1308.4134',10,'§5, Thm 2']]
    ],
    'clifford-v':[
      [["One qubit · exact V-count","Minimum V-count = least √5 denominator exponent",{wires:'1'}],'1 qubit','det U ∈ {±1, ±i} and (√5)<sup>k</sup>(√2)<sup>ℓ</sup>U has Gaussian integer entries for some integer k ≥ 0 and ℓ ∈ {0, 1, 2}.','Necessary and sufficient without ancillas, with Clifford scalar ζ₈ available. The least k is the minimum V-count.',['1409.4355',6,'Eq. (1) & Prop. 7']]
    ],
    'cyclotomic':[
      [["One qubit · phase order m","Ring criterion for m = 8, 12, 16, 24",{wires:'1',also:['clifford-t']}],'1 qubit','Use ζ₈H and P<sub>m</sub>, with 4 dividing m and m ≥ 8. For m = 8, 12, 16, 24 the unitaries over R<sub>m</sub> are exactly attainable.','No ancillas. For other such m the group has infinite index even among ring unitaries with det U ∈ μ<sub>m</sub>.',['1501.04944',12,'Thm 5.1'],['1903.09497',2,'Thm 1.3']],
      [["One qubit · 4 divides m","Minimum phase-gate count up to phase",{wires:'1',also:['clifford-t']}],'1 qubit','A representable input, 4 dividing m. The paper uses n = m/2.','The canonical decomposition minimises the P<sub>m</sub> count up to global phase with free Cliffords.',['1501.04944',10,'Def. 2.1 & Cor. 4.2']],
      [["Qubits · phase order 2<sup>k</sup>, k ≥ 3","Recursive construction with ≤ k − 2 ancillas",{wires:'n',also:['clifford-t']}],'n qubits','Let m = 2<sup>k</sup>. With clean ancillas, we can implement U exactly if and only if every entry of U lies in R<sub>m</sub>.','The first construction uses at most k − 2 ancillas. For k ≥ 4, the second reduces this to k − 3.',['2311.07741',6,'Thm 1'],['2508.14674',9,'Cor. 6.4']],
      [
        ["Prime-dimensional qudits · phase order p<sup>k</sup>","One clean ancilla suffices",{wires:'n',
          dims:anyDimension,also:[['clifford-t','qubit'],['qudit-t','qutrit','qudit'],['qutrit-t','qutrit']],
          note:'A clean ancilla starts and ends in |0⟩. We use the Clifford phases in §7.1. For odd p, the allowed scalars λ satisfy λ<sup>2p</sup> = 1.'
        }],
        'n qudits of prime dimension p',
        'Add the phase gate T<sub>p,k</sub>|x⟩ = ζ<sup>x</sup>|x⟩ to the Clifford gates. Its order is m = p<sup>k</sup>, where ζ = exp(2πi/m). Take k ≥ 3 for qubits and k ≥ 2 for odd primes.',
        [
          ['With one clean ancilla (n ≥ 1).','We can implement a unitary U exactly if and only if every entry of U lies in R = ℤ[1/p, ζ].'],
          ['Without ancillas (n ≥ 2).','We can implement U exactly if and only if its entries lie in R and its determinant passes the following test.'],
          ['Qubits (p = 2).','At k = 3 this is the usual Clifford+T gate set. Require (det U)<sup>r</sup> = 1, where r = 2<sup>max(k + 1 − n, 0)</sup>.'],
          ['Odd-prime qudits.','Require (det U)<sup>r</sup> = ±1, where r = p<sup>max(k − n, 0)</sup>.'],
          ['Qutrit example.','For p = 3 and k = 2, the gate differs from the usual T gate by a Clifford. For n ≥ 2, the test reduces to det U = ±1.'],
          ['','Some unitaries over R need an ancilla, except on one qubit with m = 8 or 16. For n ≥ 2, the ancilla-free group has finite index in the unitary group over R.'],
          ['Synthesis.','The search in §7.5 terminates, with no bound on its running time or the circuit length.']
        ],
        ['2612.11384',3,'Thms 1.1–1.2, §§7.1, 7.5 · preprint']
      ],
      [["Qubits · phase order 3 × 2<sup>k</sup>, k ≥ 3","At most k − 1 ancillas",{wires:'n'}],'n qubits','Let m = 3 × 2<sup>k</sup>. With clean ancillas, we can implement U exactly if and only if every entry of U lies in R<sub>m</sub>.','The construction uses at most k − 1 ancillas.',['2508.14674',12,'Cor. 7.8']],
      [["Qutrits · phase order 3<sup>k</sup>, k ≥ 2","Recursive construction with ≤ k + 1 ancillas",{wires:'n',dims:['qutrit'],also:['qutrit-t','qudit-t']}],'n qutrits','Use X, CX, CCX, H and the phase |x⟩ ↦ ζ<sub>3ᵏ</sub><sup>x</sup>|x⟩. At k = 2 this phase is the usual T up to a Clifford.','The construction covers exactly the unitaries over ℤ[1/3, ζ<sub>3ᵏ</sub>] with workspace. Remark 6.2 reduces the bound to k fresh qutrits in this library. Converting to Clifford plus the phase can use one more borrowed qutrit.',['2405.08136',10,'Remark 6.2, Thm 6.3 & Prop. A.8']]
    ],
    'toffoli-hadamard':[
      [["Orthogonal matrices · common denominator (√2)ᵏ","One clean ancilla suffices",{wires:'n'}],'n qubits','Exactly the orthogonal matrices U = M/(√2)<sup>k</sup> for one integer matrix M and a common integer k ≥ 0.','One clean ancilla suffices.',['1908.06076',12,'Cor. 5.11']],
      [["Householder synthesis · denominator exponent k > 0","O(4ⁿ n k) gates",{wires:'n'}],'n qubits','Orthogonal U = M/(√2)<sup>k</sup> with M integral. Take k minimal and positive.','Householder reflections give O(4<sup>n</sup> n k) gates with workspace. The reflection construction adds a work qubit to the generator implementation.',['2305.11305',8,'§4, Prop. 6']],
      [["Exact encoded simulation · t gates from {H, controlled-S}","≤ 4t gates and one encoding qubit",{wires:'n'}],'Complex circuits','Encode real and imaginary parts on one additional qubit. Start with a circuit of t Hadamard and controlled-S gates.','At most 4t H and Toffoli gates simulate the encoded circuit exactly. This gives computational universality without density in the original complex unitary group.',['quant-ph/0301040',3,'Thm 2']]
    ],
    'cnot-dihedral':[
      [["Phase polynomials · order m","Degree ≤ k when m = 2<sup>k</sup>",{wires:'n'}],'n qubits','Exactly |x⟩ ↦ ζ<sub>m</sub><sup>f(x)</sup>|Ax ⊕ b⟩ with A invertible over 𝔽₂. In the multilinear polynomial f modulo m, each degree-j coefficient is a multiple of 2<sup>j−1</sup> for j ≥ 1.','Set the constant to zero up to phase. Synthesise phases first, then the linear map and bit flips. For m = 2<sup>k</sup>, degree is at most k.',['1510.02720',3,'Lemma 3 & Thm 1']],
      [["Exact phases · order 8","Parities on at most three bits",{wires:'n'}],'m = 8','Include scalar ζ₈ for exact phase.','The diagonal part uses a constant and parities on one, two or three bits with coefficients modulo 8, 4 and 2, respectively. Append an affine permutation.',['1701.00140',11,'Eq. (4) & Props. 5.5, 6.4']],
      [["CX and T · n ≥ 4, no ancillas","Minimum T-count via minimum-distance decoding",{wires:'from4'}],'CX and T','No X gates or ancillas. Factor out the linear permutation.','For n ≥ 4, minimum-distance decoding of the punctured Reed–Muller code RM(n−4, n)* gives minimum T-count. A heuristic decoder need not attain it.',['1601.07363',7,'Thm 4.2 & Alg. 1']],
      [["Two qubits · controlled-P<sub>m</sub>² available","At most 3 CX gates",{wires:'2'}],'2 qubits','Allow controlled-P<sub>m</sub>² as a primitive alongside X, P<sub>m</sub> and CX.','Canonical forms separate the cases needing 0, 1, 2 or 3 CX gates in this library.',['2006.12042',2,'Thm 2']]
    ],
    'qutrit-t':[
      [["One qutrit · denominator exponent k","O(k) reduction steps",{wires:'1',also:['cyclotomic']}],'1 qutrit','Given a unitary over ℤ[1/3, ζ₉], test membership in the paper’s single-qutrit group. The authors use diag(ζ₉, 1, ζ₉⁻¹), Clifford-conjugate to our T.','Denominator reduction constructs a word or rejects the input in O(k) steps for least denominator exponent k.',['1803.03228',14,'Exact synthesis']],
      [["One qutrit · canonical word with t T gates","O(t) arithmetic operations",{wires:'1',also:['cyclotomic']}],'1 qutrit','A representable SU(3) target with the authors’ determinant-one Clifford generators.','Recover the unique T-optimal canonical word in O(t) arithmetic operations for T-count t.',['1803.05047',14,'Cor. 4.22 & Prop. 4.23']],
      [["One qutrit · no ancillas","Ring membership alone is insufficient",{wires:'1',also:['cyclotomic']}],'1 qutrit','Without ancillas, ring membership alone is insufficient even up to phase.','The projective group has infinite index in the ambient arithmetic group.',['2401.16120',12,'Thm 3.8']],
      [["n qutrits · catalytic construction","≤ 2 ancillary qutrits",{wires:'n',also:['cyclotomic']}],'n qutrits','With ancillary qutrits, we can implement U exactly if and only if every entry of U lies in ℤ[1/3, ζ₉].','The construction uses at most two ancillary qutrits, including the catalyst. One suffices for the subring ℤ[1/3, ζ₃].',['2405.08147',14,'Thms 1–2']],
      [["Metaplectic reflection","≤ 39 T gates with one borrowed qutrit",{wires:'1',also:['cyclotomic']}],'Reflection','R = diag(1, 1, −1).','An explicit circuit uses 39 T gates and one borrowed qutrit returned unchanged. This is an upper bound.',['2202.09235',9,'Thm 22']]
    ],
    'qudit-t':[
      [["Cubic T · one qudit, prime p ≥ 5","Conditional synthesis and T-optimality",{wires:'1'}],'1 qudit','Prime p ≥ 5. T|x⟩ = ζ<sub>p</sub><sup>x³/6</sup>|x⟩, with division modulo p. Each nonzero power of T costs one.','Circuit normalisation is proved. Matrix synthesis assumes Conjecture 1. T-optimality relies on the conjectured uniqueness of the normal form.',['2011.07970',14,'§6, Conj. 1']],
      [["Cubic phase, CS or Toffoli · n ≥ 3, prime p ≥ 5","No ancillas under ring and determinant conditions",{wires:'from3'}],'n ≥ 3 qudits','Prime p ≥ 5. Add the cubic phase Θ|x⟩ = ζ<sub>p</sub><sup>x³</sup>|x⟩. Use the paper’s Gauss-normalised Fourier gate and scalars μ<sub>2p</sub>.','Without ancillas this gives exactly the unitaries over ℤ[1/p, ζ<sub>p</sub>] with determinant ±1. The same group results if Θ is replaced by controlled-S (phase ζ<sub>p</sub><sup>xy(y−1)/2</sup>) or by qudit Toffoli (z ↦ z + xy).',['2612.11384',33,'Cor. 7.3 · preprint']]
    ]
  };

  const approximate={
    'clifford':[
      [["Non-Clifford targets · fixed width and dimension","Positive minimum error up to phase",{wires:'n',dims:anyDimension}],'Fixed n and d','The Clifford group is finite up to global phase. A tableau specifies only finitely many Pauli images.','It follows that a non-Clifford target has positive minimum distance from the group. A coarse tolerance can still admit a Clifford.',['2003.09412',4,'Thm 1'],['quant-ph/0408190',4,'§IV']]
    ],
    'clifford-t':[
      [["Z rotations · no ancillas","Typical estimate ≈ 3 log₂(1/ε) T gates",{wires:'1',also:['cyclotomic']}],'Z rotations','Any R<sub>z</sub>(θ), no ancillas. Operator-norm error ≤ ε, including global phase.','Minimum T-count with a factoring oracle. Under Hypothesis 8.3 without that oracle, the expected count is within O(log log(1/ε)) of the second-best inequivalent solution. Typical estimate of 3 log₂(1/ε) + O(log log(1/ε)).',['1403.2975',14,'Props. 8.2 & 8.8']],
      [["One qubit · typical T-count, no ancillas","Leading term 3 log₂(1/ε), halved for mixtures",{wires:'1',also:['cyclotomic']}],'1 qubit','Any unitary channel. No ancillas. Diamond distance < ε.','Exact search minimises T-count for one circuit, or the largest branch T-count for a random mixture. For most targets the respective leading terms are 3 log₂(1/ε) and 1.5 log₂(1/ε).',['2510.05816',2,'Thms 1.2–1.3'],['2510.07627',6,'Thm 1']],
      [["Diagonal n-qubit unitaries","Θ(√(2ⁿ log(1/ε)) + log(1/ε)) T gates in the worst case",{wires:'n',also:['cyclotomic']}],'n qubits','Diagonal unitaries, operator-norm error ε. Let L = log(1/ε).','O(√(2ⁿ L) + L) T gates and as many ancillas suffice. The worst-case T-count is asymptotically tight, even allowing adaptive measurements.',['2411.04790',4,'Thm 1.2']],
      [["General n-qubit unitaries · L = n + log(1/ε)","O(2<sup>4n/3</sup> L<sup>2/3</sup> + 2ⁿ L) T gates",{wires:'n',also:['cyclotomic']}],'n qubits','Arbitrary unitaries. Let L = n + log(1/ε). Operator-norm error on inputs with zeroed workspace includes the error in returning that workspace.','An upper bound is O(2<sup>4n/3</sup> L<sup>2/3</sup> + 2ⁿ L) T gates with O(2<sup>2n/3</sup> L<sup>1/3</sup> + L) ancillas.',['2509.25702',2,'Thm 1.1 & Def. 1.2']]
    ],
    'clifford-v':[
      [["Z rotations · no ancillas","Minimum V-count with a factoring oracle",{wires:'1'}],'Z rotations','Any R<sub>z</sub>(θ), no ancillas. Operator-norm error ≤ ε, including global phase.','Minimum V-count with a factoring oracle. Under Hypothesis 27 without that oracle, expected V-count is within O(log log(1/ε)) of the third-best inequivalent solution.',['1409.4355',11,'Props. 26 & 31']],
      [["One qubit · typical V-count, no ancillas","Leading term 3 log₅(1/ε), halved for mixtures",{wires:'1'}],'1 qubit','Haar-almost every unitary channel, no ancillas. Diamond distance ε.','As ε tends to zero, the minimum V-count is (3 + o(1)) log₅(1/ε) for one circuit. For random mixtures the leading constant is 1.5.',['2510.07627',6,'Thm 1']],
      [["Controlled SU(2) blocks","Numerical V-count benchmarks",{wires:'2'}],'Controlled gates','Block-diagonal targets with SU(2) blocks. Error √(1 − |tr(UV†)|/d) for d-dimensional matrices.','Subgroup-guided search uses the block structure. The two-qubit benchmarks compare V-count and accuracy without claiming optimality.',['2510.08312',8,'Eq. (5), §3 & Fig. 2']]
    ],
    'cyclotomic':[
      [["One qubit · fixed m ≥ 8 divisible by 4","O(log<sup>1.45</sup>(1/ε)) gates",{wires:'1',also:['clifford-t']}],'1 qubit','For fixed m ≥ 8 divisible by 4, P<sub>m</sub> is non-Clifford. Use a finite inverse-closed gate set with the full Clifford group up to phase.','Combining universality with Solovay–Kitaev gives O(log<sup>1.45</sup>(1/ε)) gates for arbitrary targets up to phase, without ancillas. This counts all gates.',['2512.20787',11,'Cor. 27'],['2306.13158',2,'Thms 1.1–1.2']],
      [["Clifford+√T · one qubit","Empirical fit ≈ 2.4 log₂(1/ε) amortised T states",{wires:'1'}],'Clifford+√T','P₁₆ = √T. Deterministic ancilla-free approximation of one-qubit unitaries in diamond distance.','Haar-random targets for ε from 10⁻³ to 10⁻⁸ give an empirical fit of about 2.4 log₂(1/ε) T states under the paper’s amortised catalyst model. This counts resource states.',['2609.16659',1,'Fig. 1 & §5 · preprint']]
    ],
    'toffoli-hadamard':[
      [["Real orthogonal gates · three qubits","Polylogarithmic gate count in 1/ε",{wires:'3'}],'3 qubits','Real orthogonal targets on three wires. CCX and H generate a dense subgroup of O(8).','The construction is dense in SO(8), and CCX has determinant −1. At fixed dimension Solovay–Kitaev gives polylogarithmic length in 1/ε.',['quant-ph/0205115',4,'Thm 3.2'],['2306.13158',2,'Thm 1.2']]
    ],
    'cnot-dihedral':[
      [["Targets outside the group · fixed n and m","Positive minimum error up to phase",{wires:'n'}],'Fixed n and m','Only finitely many affine maps and phase polynomials are available.','It follows that the closure up to phase is the group itself. A target outside it has a positive error floor, even if a particular tolerance is attainable.',['1510.02720',3,'Cor. 1 & Thm 1'],['1701.00140',12,'Cor. 6.5 for m = 8']]
    ],
    'qutrit-t':[
      [["One qutrit · up to phase","O(log<sup>1.45</sup>(1/ε)) gates",{wires:'1',also:['cyclotomic']}],'1 qutrit','Any SU(3) target up to phase. Use finite Clifford representatives and T with inverses, without ancillas.','Density and Solovay–Kitaev together give O(log<sup>1.45</sup>(1/ε)) gates. T-count optimisation applies to the chosen approximant only.',['2512.20787',11,'Cor. 27'],['2306.13158',2,'Thms 1.1–1.2'],['1803.03228',14,'Approximate synthesis']],
      [["One qutrit · worst case, no ancillas","≥ 8 log₆(1/ε) − O(1) T gates",{wires:'1',also:['cyclotomic']}],'Worst case','Some SU(3) targets at each sufficiently small ε, on one qutrit without ancillas.','Volume lower bound of 8 log₆(1/ε) − O(1) T gates. It gives no matching construction.',['1803.05047',15,'Prop. 4.24']]
    ],
    'qudit-t':[
      [["One qudit · fixed prime p ≥ 5","O(log<sup>1.45</sup>(1/ε)) gates",{wires:'1',also:['cyclotomic']}],'1 qudit','Fixed prime p ≥ 5. Use finite Clifford representatives and a non-Clifford gate with inverses, for example cubic T or a linear phase of order pᵏ with k ≥ 2.','Every target is approximable up to phase. Applying Solovay–Kitaev gives O(log<sup>1.45</sup>(1/ε)) gates with no ancilla.',['2512.20787',11,'Cors. 27–28'],['2306.13158',2,'Thms 1.1–1.2']],
      [["Cubic T · prime p ≥ 5, worst case, no ancillas","≥ (p² − 1) log<sub>p(p−1)</sub>(1/ε) − O<sub>p</sub>(1) nonzero T powers",{wires:'1'}],'Worst case','Single qudit of prime dimension p ≥ 5. Operator-norm error ≤ ε, including global phase. Each nonzero power of the cubic T costs one.','For some SU(p) targets the volume lower bound is (p² − 1) log<sub>p(p−1)</sub>(1/ε) − O<sub>p</sub>(1) T gates.',['2011.07970',15,'§7, Thm 2']],
      [["Prime-power dimension · linear phase","Sufficient condition for density",{wires:'1',also:['cyclotomic']}],'Prime powers','One cyclic qudit of dimension d = p<sup>a</sup> for prime p and a ≥ 2. Use T<sub>s</sub>|j⟩ = ζ<sub>s</sub><sup>j</sup>|j⟩.','Sufficient for density up to phase with the full Clifford group if s does not divide d and s > π(d − 1)/(2 arcsin(1/4)). This is a universality test.',['2512.20787',12,'Thm 33(2)']]
    ]
  };

  const bibliography={
    '2310.10882':["A simple asymptotically optimal Clifford circuit compilation algorithm","Timothy Proctor, Kevin Young","Proctor & Young",2023],
    'quant-ph/0408190':["Stabilizer states and Clifford operations for systems of arbitrary dimensions, and modular arithmetic","Erik Hostens, Jeroen Dehaene, Bart De Moor","Hostens et al.",2004],
    '1212.0506':["Exact synthesis of multiqubit Clifford+T circuits","Brett Giles, Peter Selinger","Giles & Selinger",2012],
    '1903.09497':["The Clifford-cyclotomic group and Euler–Poincaré characteristics","Colin Ingalls, Bruce W. Jordan, Allan Keeton, Adam Logan, Yevgeny Zaytman","Ingalls et al.",2019],
    '2311.07741':["Exact Synthesis of Multiqubit Clifford-Cyclotomic Circuits","Matthew Amy, Andrew N. Glaudell, Shaun Kelso, William Maxwell, Samuel S. Mendelson, Neil J. Ross","Amy et al.",2023],
    '2508.14674':["Contributions to the Theory of Clifford-Cyclotomic Circuits","Linh Dinh, Neil J. Ross","Dinh & Ross",2025],
    '2612.11384':["An Arithmetic Characterization of Clifford-Cyclotomic Circuits","Mark Deaconu","Deaconu",2026],
    '2405.08136':["Exact Synthesis of Multiqutrit Clifford-Cyclotomic Circuits","Andrew N. Glaudell, Neil J. Ross, John van de Wetering, Lia Yeh","Glaudell et al.",2024],
    '1908.06076':["Number-Theoretic Characterizations of Some Restricted Clifford+T Circuits","Matthew Amy, Andrew N. Glaudell, Neil J. Ross","Amy, Glaudell & Ross",2019],
    '2305.11305':["Improved Synthesis of Toffoli-Hadamard Circuits","Matthew Amy, Andrew N. Glaudell, Sarah Meng Li, Neil J. Ross","Amy, Glaudell, Li & Ross",2023],
    '1510.02720':["Scalable randomized benchmarking of non-Clifford gates","Andrew W. Cross, Easwar Magesan, Lev S. Bishop, John A. Smolin, Jay M. Gambetta","Cross et al.",2015],
    '2401.16120':["Arithmeticity, thinness and efficiency of qutrit Clifford+T gates","Shai Evra, Ori Parzanchevski","Evra & Parzanchevski",2024],
    '2405.08147':["Multi-qutrit exact synthesis","Amolak Ratan Kalra, Manimugdha Saikia, Dinesh Valluri, Sam Winnick, Jon Yard","Kalra et al.",2024],
    '2202.09235':["Qutrit metaplectic gates are a subset of Clifford+T","Andrew Glaudell, Neil J. Ross, John van de Wetering, Lia Yeh","Glaudell et al.",2022],
    '1403.2975':["Optimal ancilla-free Clifford+T approximation of z-rotations","Neil J. Ross, Peter Selinger","Ross & Selinger",2014],
    '2510.05816':["Optimal ancilla-free Clifford+T synthesis for general single-qubit unitaries","Hayata Morisaki, Kaoru Sano, Seiseki Akibue","Morisaki et al.",2025],
    '2510.07627':["Asymptotic Gate Count Bounds for Ancilla-Free Single-Qubit Synthesis with Arithmetic Gates","Kaoru Sano, Hayata Morisaki, Seiseki Akibue","Sano et al.",2025],
    '2411.04790':["Quantum state preparation with optimal T-count","David Gosset, Robin Kothari, Kewen Wu","Gosset et al.",2024],
    '2509.25702':["Unitary synthesis with fewer T gates","Xinyu Tan","Tan",2025],
    '2510.08312':["Clifford+V synthesis for multi-qubit unitary gates","Soichiro Yamazaki, Seiseki Akibue","Yamazaki & Akibue",2025],
    '2512.20787':["Quantum Universality in Composite Systems: A Trichotomy of Clifford Resources","Alejandro Borda, Julián Rincón, César Galindo","Borda et al.",2025],
    '2306.13158':["Breaking the cubic barrier in the Solovay-Kitaev algorithm","Greg Kuperberg","Kuperberg",2023],
    '2609.16659':["Approximate synthesis of general single-qubit unitaries over the Clifford+√T gate set","Mathias Weiden, Jae Won Kim, Justin Kalloor, John Kubiatowicz, Costin Iancu","Weiden et al.",2026],
    'quant-ph/0205115':["Both Toffoli and Controlled-NOT need little help to do universal quantum computation","Yaoyun Shi","Shi",2002],
    'quant-ph/0301040':["A Simple Proof that Toffoli and Hadamard are Quantum Universal","Dorit Aharonov","Aharonov",2003],
    '2212.06928':["A graph-state based synthesis framework for Clifford isometries","Timothée Goubault de Brugière, Simon Martiel, Christophe Vuillot","Goubault de Brugière et al.",2022],
    '2405.19302':["Multi-qubit circuit synthesis and Hermitian lattices","Vadym Kliuchnikov, Sebastian Schönnenbeck","Kliuchnikov & Schönnenbeck",2024],
    'quant-ph/0207001':["Reversible Logic Circuit Synthesis","Vivek V. Shende, Aditya K. Prasad, Igor L. Markov, John P. Hayes","Shende et al.",2002],
    '1501.06911':["Quantum Circuits for Isometries","Raban Iten, Roger Colbeck, Ivan Kukuljan, Jonathan Home, Matthias Christandl","Iten et al.",2015],
    '2006.00016':["Quantum Circuits for Sparse Isometries","Emanuel Malvetti, Raban Iten, Roger Colbeck","Malvetti et al.",2020],
    '2202.11302':["Optimal (controlled) quantum state preparation and improved unitary synthesis by quantum circuits with any number of ancillary qubits","Pei Yuan, Shengyu Zhang","Yuan & Zhang",2022],
    'quant-ph/0509161':["Efficient Circuits for Exact-Universal Computations with Qudits","Gavin K. Brennen, Stephen S. Bullock, Dianne P. O'Leary","Brennen et al.",2005],
    '1609.08103':["Quantum Circuits for Quantum Channels","Raban Iten, Roger Colbeck, Matthias Christandl","Iten, Colbeck & Christandl",2016],
    '1305.2783':["Solovay-Kitaev Decomposition Strategy for Single-Qubit Channels","Dong-Sheng Wang, Dominic W. Berry, Marcos C. de Oliveira, Barry C. Sanders","Wang et al.",2013],
    '1611.03463':["Quantum Channel Construction with Circuit Quantum Electrodynamics","Chao Shen, Kyungjoo Noh, Victor V. Albert, Stefan Krastanov, Michel H. Devoret, Robert J. Schoelkopf, S. M. Girvin, Liang Jiang","Shen et al.",2016],
    '0712.2665':["Binary search trees for generalized measurement","Erika Andersson, Daniel K. L. Oi","Andersson & Oi",2007],
    '1807.08449':["Simulating all quantum measurements using only projective measurements and postselection","Michał Oszmaniec, Filip B. Maciejewski, Zbigniew Puchała","Oszmaniec et al.",2018],
    '2501.09339':["Pretty-good simulation of all quantum measurements by projective measurements","Michał Kotowski, Michał Oszmaniec","Kotowski & Oszmaniec",2025],
    '1806.01838':["Quantum singular value transformation and beyond: exponential improvements for quantum matrix arithmetics","András Gilyén, Yuan Su, Guang Hao Low, Nathan Wiebe","Gilyén et al.",2018],
    '1812.00954':["Trading T gates for dirty qubits in state preparation and unitary synthesis","Guang Hao Low, Vadym Kliuchnikov, Luke Schaeffer","Low, Kliuchnikov & Schaeffer",2018],
    '2610.38189':["Ancilla-free randomized Toffoli gates and the T-count of Boolean oracles","Arul Rhik Mazumder","Mazumder",2026],
    '2612.11583':["The worst-case depth of Clifford circuits is asymptotically 4n/log₂ n","Shiro Tamiya","Tamiya",2026],
    '1306.3200':["Synthesis of unitaries with Clifford+T circuits","Vadym Kliuchnikov","Kliuchnikov",2013],
    '1303.1411':["Efficient Decomposition of Single-Qubit Gates into V Basis Circuits","Alex Bocharov, Yuri Gurevich, Krysta M. Svore","Bocharov et al.",2013],
    '1404.5320':["Efficient Synthesis of Universal Repeat-Until-Success Circuits","Alex Bocharov, Martin Roetteler, Krysta M. Svore","Bocharov et al.",2014],
    '2610.18589':["T-efficient unitary synthesis via block-sparse Hamiltonian simulation","Diyi Liu, Shuchen Zhu, Wibe Albert de Jong, Di Fang, David Williams-Young, Chao Yang","Liu et al.",2026],
    '2608.17846':["Quantum Circuits for General Unitaries: Improved T-Count via Block Flattening and Dilation","Pei Yuan, Shengyu Zhang, Wei Zi","Yuan et al.",2026],
    '2108.06150':["Asymptotically Optimal Circuit Depth for Quantum State Preparation and General Unitary Synthesis","Xiaoming Sun, Guojing Tian, Shuai Yang, Pei Yuan, Shengyu Zhang","Sun et al.",2021],
    '2204.00552':["Constructing all qutrit controlled Clifford+T gates in Clifford+T","Lia Yeh, John van de Wetering","Yeh & van de Wetering",2022],
    '1902.05634':["A quantum compiler for qudits of prime dimension greater than 3","Luke E. Heyfron, Earl Campbell","Heyfron & Campbell",2019],
    '2307.10095':["The Qudit ZH-Calculus: Generalised Toffoli+Hadamard and Universality","Patrick Roy, John van de Wetering, Lia Yeh","Roy et al.",2023],
    '2311.08696':["Synthesis and Arithmetic of Single Qutrit Circuits","Amolak Ratan Kalra, Michele Mosca, Dinesh Valluri","Kalra et al.",2023],
    '2304.12504':["Scaling W state circuits in the qudit Clifford hierarchy","Lia Yeh","Yeh",2023],
    '1504.03383':["Efficient Topological Compilation for Weakly-Integral Anyon Model","Alex Bocharov, Xingshan Cui, Vadym Kliuchnikov, Zhenghan Wang","Bocharov et al.",2015],
    '1108.6264':["A spectral gap theorem in SU(d)","Jean Bourgain, Alex Gamburd","Bourgain & Gamburd",2011],
    'quant-ph/0111031':["Efficient Discrete Approximations of Quantum Gates","Aram W. Harrow, Benjamin Recht, Isaac L. Chuang","Harrow et al.",2001],
    '2607.28260':["Optimal T Counts under Sparsity: from QROM to State Preparation and Block Encoding","Tongyang Li, Fengning Ou, Xinzhao Wang, Penghui Yao, Pei Yuan, Shengyu Zhang","Li et al.",2026],
    '2303.12979':["Optimal Synthesis of Multi-Controlled Qudit Gates","Wei Zi, Qian Li, Xiaoming Sun","Zi et al.",2023],
    'quant-ph/0308006':["Optimal Quantum Circuits for General Two-Qubit Gates","Farrokh Vatan, Colin Williams","Vatan & Williams",2003],
    'quant-ph/0308151':["Graphical description of the action of local Clifford transformations on graph states","Maarten Van den Nest, Jeroen Dehaene, Bart De Moor","Van den Nest et al.",2003],
    'quant-ph/0307130':["Multi-party entanglement in graph states","M. Hein, J. Eisert, H. J. Briegel","Hein et al.",2003],
    '2001.04749':["Implementation of a general single-qubit positive operator-valued measure on a circuit-based quantum computer","Yordan S. Yordanov, Crispin H. W. Barnes","Yordanov & Barnes",2020],
    '2604.20033':["Direct U(2) approximation via repeat-until-success circuits","Vadym Kliuchnikov, Jendrik Brachter, Marcus P. da Silva","Kliuchnikov et al.",2026],
    '2205.00081':["FABLE: Fast Approximate Quantum Circuits for Block-Encodings","Daan Camps, Roel Van Beeumen","Camps & Van Beeumen",2022],
    '2206.03505':["Quantum Resources Required to Block-Encode a Matrix of Classical Data","B. David Clader, Alexander M. Dalzell, Nikitas Stamatopoulos, Grant Salton, Mario Berta, William J. Zeng","Clader et al.",2022],
  };
  const targets={unitary:'Unitary synthesis',isometry:'Isometry synthesis',state:'State preparation',
    channel:'Quantum channels',measurement:'Measurements and instruments',oracle:'Reversible logic and oracles',block:'Block encodings'};
  families.push(
    ['reversible','Reversible gates','CX is CNOT and CCX is Toffoli. Each result specifies the allowed gates.'],
    ['local','Single-qubit gates and CX','Single-qubit gates may have arbitrary continuous parameters.'],
    ['qudit-local','General qudit gates','Here d is the local dimension. The allowed one- and two-qudit gates depend on the construction.'],
    ['qudit-shift','Controlled shift and qudit Fourier','A zero-controlled shift adds 1 modulo d to the target when the control is 0. H is the d-dimensional Fourier transform.'],
    ['qutrit-r','Qutrit Clifford+R','The reflection R = diag(1, 1, −1) is a primitive gate here.'],
    ['adaptive','Adaptive circuits and measurement','Readout, reset, classical control and postselection are separate resources.'],
    ['access','State preparation and access oracles','A block encoding represents a matrix inside a larger unitary. The 00 block fixes auxiliary inputs and outputs to zero.']
  );
  // Initialised output wires in an isometry are distinct from returned workspace.
  const extra=[
    ['exact','clifford','unitary',["Clifford circuit on a line","CNOT depth ≤ 6n",{wires:'n'}],'n qubits','Clifford operators up to phase on a nearest-neighbour line.','CNOT depth at most 6n.',['2612.39560',11,'Thm 3 · preprint']],
    ['exact','clifford','isometry',["k → n Clifford isometry on a line","Two-qubit depth ≤ 4n + 3k − 2",{wires:'n'}],'k → n qubits','A Clifford encoder with n − k fresh |0⟩ wires on a nearest-neighbour line, up to phase.','Graph-state synthesis gives two-qubit depth at most 4n + 3k − 2.',['2212.06928',25,'Def. 3 & Thm 6']],
    ['exact','clifford','state',["Stabilizer state on a line","CNOT depth ≤ n + ⌈n/2⌉ + 3",{wires:'n'}],'n qubits','Any stabilizer state from |0⟩ inputs on a nearest-neighbour line.','CNOT depth at most n + ⌈n/2⌉ + 3, or n + 3 if the output wires may be permuted.',['2612.39560',18,'Thms 6–7 · preprint']],
    ['exact','clifford-t','isometry',["Isometry search · quantum AND example","4 T gates for |x,y⟩ ↦ |x,y,xy⟩",{wires:'n',also:['cyclotomic']}],'k → n qubits','Representable Clifford+T isometries, up to phase. The n − k new wires start in |0⟩ and become outputs.','A* search with the admissible heuristic in Eq. (28) can minimise T-count with free Cliffords. The authors report a four-T circuit for |x,y⟩ ↦ |x,y,xy⟩.',['2405.19302',22,'Eq. (28), Thm 4.3 & Table 5.2(a)']],
    ['exact','clifford-t','isometry',["k → n isometry over the ring · k < n","No extra workspace",{wires:'n',also:['cyclotomic']}],'k < n qubits','Rectangular isometries with entries in R, for exact matrix equality. Only the n − k fresh output wires are needed.','Derived corollary. Eliminate the given columns, complete to a ring unitary and rescale an unused column to make the determinant 1. Ring membership is also necessary.',['1212.0506',4,'Lemmas 5–6 & Cor. 2']],
    ['exact','clifford-t','state',["State preparation over the ring","No extra workspace",{wires:'n',also:['cyclotomic']}],'n qubits','For n ≥ 1, a normalised vector with all amplitudes in R. Start from the all-zero state.','Column elimination with zero input qubits gives exact preparation with no extra workspace.',['1212.0506',4,'Derived from Lemmas 5–6 & Cor. 2']],
    ['exact','reversible','oracle',["Invertible linear maps · CX only","Θ(n²/log n) CX gates in the worst case",{wires:'n',also:['clifford']}],'Linear maps','Invertible binary n × n matrices. Use only CX gates on the n unrestricted wires.','Block elimination achieves the asymptotically optimal worst-case size Θ(n²/log n).',['quant-ph/0302002',10,'Thm 1']],
    ['exact','reversible','oracle',["Permutations · X, CX and CCX on n ≥ 4 bits","Even permutations need no extra bits, odd ones need one",{wires:'from4'}],'Permutations','n ≥ 4 bits. Use X, CX and CCX on arbitrary wires.','Exactly the even permutations are possible without extra wires. One borrowed bit, restored at the end, suffices for every permutation.',['quant-ph/0207001',9,'Lemma 11, Thm 12 & Cor. 13']],
    ['exact','local','unitary',["Arbitrary n-qubit unitary","O(4ⁿ) CX gates",{wires:'n'}],'n qubits','Any n-qubit unitary, with arbitrary one-qubit gates and CX.','Quantum Shannon decomposition recurses on four smaller unitaries and three multiplexed rotations. It uses O(4ⁿ) CX gates.',['quant-ph/0406176',14,'Thm 13 & §5.3']],
    ['exact','local','isometry',["m → n isometry · n > 2","≤ 2<sup>m+n</sup> + O(n² 2<sup>m</sup>) CX gates",{wires:'from3'}],'m → n qubits','Any isometry with m ≤ n and n > 2. Initialise n − m output wires to |0⟩.','Column-by-column synthesis uses at most 2<sup>m+n</sup> + O(n² 2<sup>m</sup>) CX gates.',['1501.06911',6,'Thm 2']],
    ['exact','local','isometry',["Sparse isometry W","O(n · nnz(W)) CX gates",{wires:'n'}],'Sparse maps','Sparse m → n isometry W. One clean and one borrowed work qubit in addition to the n output wires.','Householder elimination avoids creating extra nonzero entries. The CX count is O(n · nnz(W)), where nnz counts nonzero entries.',['2006.00016',3,'Table 1 & Lemma 27']],
    ['exact','local','state',["State preparation · N output and address bits","O(2<sup>N</sup>) gates",{wires:'n'}],'n qubits','Any pure n-qubit state from zeros, optionally selected coherently by k address bits. Use m clean ancillas.','For N = n + k, size O(2<sup>N</sup>) and depth O(N + 2<sup>N</sup>/(N + m)) are worst-case optimal. Set k = 0 for ordinary state preparation.',['2202.11302',3,'Thms 1–2']],
    ['exact','qudit-local','state',["Pure state on n qudits · fixed d","O(dⁿ) two-qudit gates",{wires:'n'}],'n qudits','Any pure state at fixed d. Use one-qudit gates and singly controlled one-qudit Householder reflections.','Zero the amplitudes in sequence and invert the circuit. O(dⁿ) two-qudit gates suffice.',['quant-ph/0509161',5,'§5']],
    ['exact','adaptive','channel',["m → n qubit channel","max(m + 1, n) qubits in total",{wires:'n',also:['local']}],'m → n qubits','Any channel. Allow arbitrary one-qubit gates, CX, fresh qubits, discard, adaptive measurements and reset.','The construction uses max(m + 1, n) qubits in total.',['1609.08103',2,'Measured circuit model']],
    ['exact','adaptive','channel',["One-qubit channel · randomness and feedback","1 CX and 4 one-qubit operations per run",{wires:'1',also:['local']}],'1 → 1 qubit','Any channel. Randomly choose between two circuits. Use one qubit initialised to |0⟩, readout and a classically controlled correction.','One CX and four arbitrary one-qubit operations per run suffice.',['1305.2783',3,'Prop. 1']],
    ['exact','adaptive','channel',["Channel of Kraus rank r ≥ 2","⌈log₂ r⌉ adaptive rounds",{wires:'n',dims:anyDimension}],'d → d levels','Channel of Kraus rank r ≥ 2. Allow arbitrary joint unitaries, adaptive readout and one resettable probe qubit.','Use ⌈log₂ r⌉ rounds and discard the measurement record. Each round can require many elementary gates.',['1611.03463',3,'§III.B & Fig. 2']],
    ['exact','adaptive','measurement',["Instrument · M outcomes, maximum Kraus rank r","⌈log₂ M⌉ + ⌈log₂ r⌉ adaptive rounds",{wires:'n',dims:anyDimension}],'Instruments','M ≥ 2 outcomes on a d-level system, with Kraus ranks rᵢ. Use one resettable probe qubit and adaptive joint unitaries.','Keep the outcome and the conditional state after ⌈log₂ M⌉ + ⌈log₂ maxᵢ rᵢ⌉ rounds.',['1611.03463',10,'§IV.E · instrument construction']],
    ['exact','adaptive','measurement',["N-outcome POVM","≤ ⌈log₂ N⌉ adaptive rounds",{wires:'n',dims:anyDimension}],'POVMs','Any N-outcome POVM in finite dimension. Allow adaptive joint unitaries and one resettable probe qubit.','A binary tree reproduces the outcome statistics in at most ⌈log₂ N⌉ rounds.',['0712.2665',3,'§IV, Eqs. (6a–b)']],
    ['exact','adaptive','measurement',["POVM with postselection","Success ≥ 1/d without ancillas, ≥ 1/8 with one qubit",{wires:'n',dims:anyDimension}],'Postselection','Any finite POVM in dimension d. Randomise projective measurements and keep successful trials.','Exact statistics conditional on success. Success probability 1/d is possible without ancillas. One ancillary qubit permits a dimension-independent guarantee of 1/8.',['1807.08449',3,'Thm 1'],['2501.09339',4,'Result 1']],
    ['exact','access','block',["Overlap matrix block encoding","One application each of L† and R",{wires:'n'}],'Overlaps','Given unitaries L and R preparing ψᵢ and φⱼ respectively from |0⟩<sup>⊗a</sup> and a basis label.','The 00 block of L†R has entries ⟨ψᵢ|φⱼ⟩. It uses a block qubits.',['1806.01838',43,'Lemma 47']],
    ['approximate','clifford-t','state',["Pure n-qubit state","O(√(2ⁿ log(1/ε)) + log(1/ε)) T gates",{wires:'n',also:['cyclotomic']}],'Pure states','Any n-qubit state from zeros. Euclidean vector error ≤ ε and clean ancillas returned exactly. Write L = log(1/ε).','O(√(2ⁿ L) + L) T gates and ancillas suffice. The matching worst-case lower bound holds for expected T-count even with adaptive measurements and trace-distance error.',['2411.04790',3,'Thms 1.1 & 4.1']],
    ['approximate','clifford-t','state',["Rank-r mixed state · N = n + ⌈log₂ r⌉","O(√(2<sup>N</sup> log(1/ε)) + log(1/ε)) T gates",{wires:'n',also:['cyclotomic']}],'Mixed states','n-qubit density matrix of rank r. Allow discarding a purifying register. Let N = n + ⌈log₂ r⌉ and L = log(1/ε).','Derived bound. Prepare an N-qubit purification within vector error ε, then discard the extra register. Trace distance is at most ε by contractivity. This uses O(√(2<sup>N</sup> L) + L) T gates.',['2411.04790',3,'From Thm 1.1 by purification']],
    ['approximate','clifford-t','isometry',["Isometry · K columns in dimension N, error per column","Õ(K√N) T gates with workspace",{wires:'n',also:['cyclotomic']}],'K columns','Specify the first K orthonormal columns in dimension N = 2ⁿ. Maximum Euclidean error per column ≤ ε. The error on superpositions can be larger.','Householder reflections with an embedding qubit and variable workspace trade T gates for borrowed qubits. The T-count is at most K√N up to logarithmic factors in N and 1/ε with suitable workspace.',['1812.00954',6,'§4 & Table 1']],
    ['approximate','clifford-t','oracle',["Toffoli · averaged channel, ℓ = ⌈log₂(4/ε)⌉","8ℓ − 8 T gates per branch for n ≥ ⌈3ℓ/2⌉",{wires:'large',also:['cyclotomic']}],'Toffoli','n wires, n − 1 controls. Let ℓ = ⌈log₂(4/ε)⌉, 0 < ε < 1 and n ≥ ⌈3ℓ/2⌉. Sample a fresh circuit per call.','The averaged channel has diamond distance at most ε. Each branch uses 8ℓ − 8 T gates without ancillas or measurements.',['2610.38189',13,'Thm 11 · preprint']],
    ['approximate','adaptive','channel',["One-qubit channel · output trace-norm error","1 CX and O(log<sup>3.97</sup>(1/ε)) one-qubit gates",{wires:'1'}],'1 → 1 qubit','Any channel. Randomness, one qubit initialised to |0⟩, measurement and feedback, CX and a finite one-qubit basis supporting Solovay–Kitaev.','One CX and O(log<sup>3.97</sup>(1/ε)) basis gates suffice. The output trace norm of the difference is at most ε over input states without a reference system.',['1305.2783',4,'Prop. 3 & Eq. (10)']],
    ['approximate','adaptive','measurement',["N-outcome POVM · binary tree","≤ ⌈log₂ N⌉ rounds with approximate joint gates",{wires:'n'}],'POVMs','A fixed N-outcome POVM on qubits, N ≥ 2. Use a binary tree, a resettable probe and a finite inverse-closed gate set dense up to phase on the joint system.','Derived bound. Approximate each joint gate up to phase to operator error ε/⌈log₂ N⌉. Trace-distance contractivity and the triangle inequality bound the total variation error by ε.',['0712.2665',3,'Binary tree · §IV'],['2306.13158',2,'Thms 1.1–1.2']],
    ['approximate','access','block',["Sparse matrix block encoding","4 oracle queries · scale √(rc)",{wires:'n'}],'Sparse matrices','2ʷ × 2ʷ matrix A with |Aᵢⱼ| ≤ 1 and row and column sparsities r, c. Assume index oracles and exact b-bit entry access.','One query per index oracle and two entry queries give ‖A − √(rc) U₀₀‖ ≤ ε in operator norm. Use w + 3 block qubits plus workspace.',['1806.01838',43,'Lemma 48']],
    // Counting CNOT layers differs from counting CNOT gates.
    ['exact','clifford','unitary',["Clifford depth · all-to-all","(4 + o(1)) n/log₂ n CX layers",{wires:'n'}],'n qubits','Worst case up to phase with disjoint CX layers and free one-qubit Cliffords. No ancillas or measurements.','The leading constant is tight. A randomised compiler achieves the upper bound in expected polynomial time.',['2612.11583',4,'Thm 3.1 · preprint']],
    ['exact','clifford','unitary',["CZ networks · all-to-all","(1 + o(1)) n/log₂ n CX layers",{wires:'n'}],'n qubits','Any product of CZ gates, compiled with disjoint CX layers and free one-qubit Cliffords. No ancillas or measurements.','This is the asymptotically tight worst-case CX depth.',['2612.11583',4,'Thm 3.1 · preprint']],
    ['exact','reversible','oracle',["Linear maps · all-to-all CX depth","(2 + o(1)) n/log₂ n CX layers",{wires:'n',also:['clifford']}],'n bits','Invertible binary linear maps using disjoint CX layers only. No ancillas or measurements.','This is the asymptotically tight worst-case depth in the CX-only library.',['2612.11583',4,'Thm 3.1 · preprint']],
    ['exact','clifford','state',["Stabilizer state · all-to-all depth","(1 + o(1)) n/log₂ n CX layers",{wires:'n'}],'n qubits','Prepare a pure stabilizer state from zeros. Allow disjoint CX layers and free local Cliffords, without ancillas or measurements.','The leading constant is tight in the worst case.',['2612.11583',4,'Thm 3.1 · preprint']],
    ['exact','clifford','state',["Stabilizer state via a graph G","|E(G)| CZ gates",{wires:'n'}],'n qubits','Any pure stabilizer state up to phase. Choose a locally Clifford-equivalent graph state with unrestricted connectivity.','Prepare |+⟩ on every vertex, apply CZ on each edge and undo the local change of basis. This gives at most n(n − 1)/2 CZ gates without ancillas.',['quant-ph/0308151',3,'Thm 1'],['quant-ph/0307130',3,'Eqs. (9)–(10)']],
    ['exact','clifford','isometry',["Clifford isometries · Choi test","Pure stabilizer Choi state",{wires:'n'}],'m → n qubits','An isometric channel with m ≤ n, up to phase on its isometry.','It has a Clifford implementation with n − m fresh outputs exactly when its normalised Choi state is a pure stabilizer state.',['2311.06133',8,'Thm 3']],
    ['exact','clifford','channel',["Non-adaptive Clifford channels","Stabilizer projector Choi test",{wires:'n'}],'Qubit channels','Allow a Clifford dilation with fresh qubits and discard, without classical feedback.','The normalised Choi state must be a stabilizer code projector divided by its rank, and this suffices. Up to input and output Cliffords, combine identity, dephasing, discard and preparation of |0⟩ or the maximally mixed qubit.',['2311.06133',9,'Thms 4 & 7']],
    ['exact','clifford-t','unitary',["One qubit · minimum T-count","k T gates for Bloch denominator exponent k",{wires:'1',also:['cyclotomic']}],'1 qubit','For a representable target up to phase, take the least k ≥ 0 such that multiplying its Bloch rotation matrix by (√2)ᵏ gives entries in ℤ[√2].','The minimum T-count is k. For k > 0 the normalisation uses O(k) arithmetic operations. At k = 0 the operation is Clifford.',['1312.6584',5,'Thm 5.1, Lemma 4.10 & Cor. 3.1']],
    ['exact','clifford-t','unitary',["n qubits · reflection synthesis","O(4ⁿ n κ) gates",{wires:'n',also:['cyclotomic']}],'n qubits','Every entry of U has a common denominator (√2)<sup>κ</sup> with κ ≥ 1 and numerator in ℤ[√2, i].','The reflection construction uses at most two ancillary qubits. The bound counts all gates.',['1306.3200',1,'Thm 2']],
    ['exact','clifford-t','isometry',["m → n isometry · reflection synthesis","O(n 2<sup>m+n</sup>(κ + 1)) gates",{wires:'n',also:['cyclotomic']}],'m ≤ n qubits','Column entries have common denominator (√2)<sup>κ</sup> over ℤ[√2, i]. Allow two work qubits in addition to the n output wires.','Derived bound. Keep just the 2ᵐ reflections with normals (|1,j⟩ − |0⟩|uⱼ⟩)/√2 for the specified columns uⱼ. Their orthogonality lets each map |1,j⟩ to |0⟩|uⱼ⟩ independently.',['1306.3200',2,'From Lemmas 1–2']],
    ['exact','clifford-t','unitary',["Repeat-until-success · entries in ℚ(ζ₈)","≤ 2 zeroed ancillas per attempt",{wires:'n',also:['adaptive','cyclotomic']}],'n qubits','A unitary over ℚ(ζ₈), up to phase. Allow measurement and restart.','This sufficient condition gives an exact success branch. Failure acts as the identity up to phase, so the circuit can be retried. The number of attempts is unbounded.',['1404.5320',13,'Cor. 21']],
    ['approximate','clifford-t','unitary',["General n-qubit unitaries · Frobenius error","O(4ⁿ n(n + log(1/ε))) gates",{wires:'n',also:['cyclotomic']}],'n qubits','Arbitrary target with Frobenius distance at most ε.','Approximate the reflection vectors and synthesise the resulting circuit using at most two ancillary qubits. This counts all gates.',['1306.3200',1,'Thm 1']],
    ['approximate','clifford-t','unitary',["Block flattening · L = n + log₂(1/ε)","O(n 2<sup>5n/4</sup> L<sup>5/8</sup>) T gates",{wires:'from2',also:['cyclotomic']}],'n qubits','Arbitrary unitary with certified entry approximations at any precision, 0 < ε < 1/2 and L ≤ 2ⁿ.','Use O(2ⁿ√L) clean ancillas. Operator-norm error on inputs with zeroed workspace includes the error in returning that workspace.',['2608.17846',1,'v2 · Thm I.1 & Def. II.1']],
    ['approximate','clifford-t','unitary',["Block-sparse simulation · N = 2ⁿ, L = n + log₂(1/ε)","O(n³(N<sup>8/7</sup>L<sup>3/7</sup> + NL)) T gates",{wires:'large',also:['cyclotomic']}],'n qubits','Any unitary for sufficiently large n, 0 < ε < 1/2 and L ≤ N.','Use O(nN) clean ancillas. Operator-norm error on inputs with zeroed workspace includes the error in returning that workspace.',['2610.18589',11,'Thm 4 & Def. 1 · preprint']],
    ['exact','clifford-v','unitary',["Pauli+V · projective one-qubit synthesis","≤ L V gates for a norm 5<sup>L</sup> representation",{wires:'1'}],'1 qubit','Restrict free gates to Paulis. Look for an integer L ≥ 0 and a representative 5<sup>−L/2</sup>(aI + ibX + icY + idZ) with integer a, b, c, d and a² + b² + c² + d² = 5<sup>L</sup>.','Such a representation exists exactly for the attainable projective targets. Factoring it gives a circuit with at most L V gates.',['1303.1411',3,'Thms 1–2']],
    ['approximate','clifford-v','unitary',["Axial rotations · randomised search","≤ 4 log₅(1/ε) + O(1) V gates",{wires:'1'}],'1 qubit','A Z rotation for sufficiently small ε, with error √(1 − |tr(UV†)|/2) for target U and approximation V.','Under Conjecture 1 the search runs in expected time polynomial in log(1/ε). The cost counts V gates only.',['1303.1411',6,'Problem 1, Conj. 1 & Thm 3']],
    ['exact','cyclotomic','unitary',["One qubit · diagonal phase, 4 divides m","Exactly the mth roots of unity",{wires:'1',also:['clifford-t']}],'1 qubit','A target diag(1, z), with phase generator P<sub>m</sub> and no ancillas. For Clifford+T set m = 8.','The target is attainable exactly when z ∈ μ<sub>m</sub>. For m = 2ᵃs with s odd the ring admits further unit-modulus elements precisely when no t > 0 has 2ᵗ ≡ −1 modulo s.',['1501.04944',12,'Thm 5.2 & Cor. 5.4']],
    ['exact','toffoli-hadamard','unitary',["Three qubits · parity reduction","O(k) gates for minimal exponent k > 0",{wires:'3'}],'3 qubits','Orthogonal U = M/(√2)ᵏ with M integral and minimal k > 0.','Reducing row and column parity patterns needs O(k) generators. At fixed width each has constant gate cost. Signed permutations at k = 0 take O(1) gates.',['2305.11305',12,'§5.3, Prop. 11']],
    ['exact','cnot-dihedral','unitary',["Parity networks · Gray-Synth","Heuristic CX count",{wires:'n'}],'n qubits','Given a phase polynomial and an invertible linear output map. For CNOT-dihedral use rotations by multiples of 2π/m.','Generate the required parities, insert the phases and correct the final linear map. This specialisation preserves the operator up to phase with no CX optimality guarantee.',['1712.01859',12,'Alg. 1 & Example 4.2']],
    ['exact','cnot-dihedral','unitary',["Dyadic phases · order 2ᵏ, k ≥ 2","Parity weights ≤ min(n, k)",{wires:'n'}],'n qubits','Start with a representable circuit. For weight j use parity phase exponents modulo 2<sup>k−j+1</sup>.','Normalise the phases and append the linear ladder. The affine extension also tracks the translation and a scalar for exact equality.',['2612.09396',11,'Defs. 5.1, 5.5 & Lemmas 8.2–8.3']],
    ['exact','cnot-dihedral','unitary',["Disjoint CCZ gates · no Hadamards","Minimum 6m + 1 T gates",{wires:'triples'}],'m ≥ 1 triples','A layer of m disjoint CCZ gates. Restrict to CX and T with free diagonal Cliffords, optional clean ancillas and no measurements.','The construction and lower bound agree in this restricted library. Optimality with arbitrary intermediate Cliffords is a separate question.',['2610.01024',22,'v3 · Cor. 13 & Thm 35']],
    ['exact','qutrit-t','unitary',["Controlled qutrit circuits · k controls","O(N k<sup>3.585</sup>) gates",{wires:'from2',also:['cyclotomic']}],'k ≥ 1 controls','An N-gate word in CX, S, H and T with the paper’s scalar convention. Activate it when every control is in |2⟩.','The controlled circuit uses the same library without ancillas.',['2204.00552',11,'§3.4, Thm 1']],
    ['exact','qutrit-r','unitary',["One qutrit · reflection library","Ring test and synthesis algorithm",{wires:'1'}],'1 qutrit','Use Clifford gates and the reflection R. The ring is ℤ[ζ₃, 1/(1 − ζ₃)].','Exactly the 3 × 3 unitaries over this ring have such a circuit. Column reduction gives a decomposition.',['2311.08696',15,'Cor. 5.8 & Alg. 1']],
    ['approximate','qutrit-r','state',["Two nonzero amplitudes · conditional","≤ 4 log₃(1/ε) + O(log log(1/ε)) R gates",{wires:'n',also:['qutrit-t','cyclotomic']}],'n qutrits','At most two nonzero computational amplitudes. Assume Conjecture 29 and sufficiently small vector error ε.','Prepare from zero with the stated reflection count. Replacing each R by 39 T gates gives at most 156 log₃(1/ε) + O(log log(1/ε)) T gates with one reusable borrowed qutrit.',['1504.03383',6,'Lemmas 11–12 & Conj. 29'],['2202.09235',9,'Thm 22 & discussion']],
    ['approximate','qutrit-r','unitary',["General position · conditional, fixed n","O<sub>n</sub>(log(1/ε)) R or T gates",{wires:'n',also:['qutrit-t','cyclotomic']}],'n qutrits','A unitary in U(3ⁿ) in general position up to phase. Assume Conjecture 29 and sufficiently small ε.','The metaplectic construction needs no ancillas. Substituting 39 T gates per R yields the same asymptotic T-count with one reusable borrowed qutrit.',['1504.03383',8,'Thm 21 & Conj. 29'],['2202.09235',9,'Thm 22 & discussion']],
    ['exact','qudit-t','unitary',["Cubic phases · Fourier-free circuits","≤ m nontrivial cubic powers",{wires:'n'}],'Prime d ≥ 5','Use Z, quadratic S, cubic M powers, nonzero field multipliers and SUM. Supply a decomposition of the homogeneous cubic part into m weighted cubes of linear forms.','Compute the linear forms and apply the corresponding cubic powers. The bound excludes the cost of finding a minimum decomposition.',['1902.05634',5,'Lemma 2 & App. A']],
    ['exact','qudit-t','unitary',["Zero-controlled shift · odd prime d","2d − 1 phase gates",{wires:'2',dims:['qutrit','qudit'],also:['cyclotomic',['qutrit-t','qutrit']]}],'2 qudits','Write D|j⟩ = ζ<sub>d²</sub><sup>j</sup>|j⟩. At d = 3 this is qutrit T up to a Clifford.','With Cliffords and 2d − 1 uses of D or its inverse, add 1 to the target modulo d on control 0, up to global phase. The shorter d-gate variant leaves a control-dependent phase.',['2304.12504',4,'Eq. (11) & Prop. 3.4']],
    ['exact','qudit-t','state',["W state · N = dⁿ, fixed odd prime d","O(N) linear phases in n spread layers",{wires:'power',dims:['qutrit','qudit'],also:['cyclotomic',['qutrit-t','qutrit']]}],'N qudits','Prepare the N-qubit W state in the |0⟩, |1⟩ subspaces. Use Cliffords and D|j⟩ = ζ<sub>d²</sub><sup>j</sup>|j⟩.','Spread one excitation recursively, up to global phase. For d = 3 the phase is T up to a Clifford and W₃ takes three T gates.',['2304.12504',7,'Prop. 3.14 & Cor. 3.7']],
    ['approximate','qudit-t','unitary',["One qudit · linear phase of order s","Dense exactly when s does not divide p",{wires:'1',dims:['qutrit','qudit'],also:['cyclotomic',['qutrit-t','qutrit']]}],'Odd prime p','Adjoin |j⟩ ↦ ζ<sub>s</sub><sup>j</sup>|j⟩ to the full Clifford group. The qutrit T case has p = 3 and s = 9.','The divisibility test characterises single-qudit universality up to phase for prime dimension. The composite case has different conditions.',['2512.20787',11,'Prop. 15 & Cor. 28']],
    ['approximate','qudit-t','unitary',["One qudit · fixed odd prime p","O(log(1/ε)) gates · existence only",{wires:'1',dims:['qutrit','qudit'],also:['cyclotomic',['qutrit-t','qutrit']]}],'1 qudit','Take finite Clifford representatives, a fixed algebraic non-Clifford gate and inverses. Examples are qutrit T, linear phases of order pᵏ for k ≥ 2 and cubic T for p ≥ 5.','Derived bound. After choosing determinant-one representatives, density and a spectral gap imply short approximations up to phase without ancillas. This gives no efficient search algorithm.',['2512.20787',11,'Cors. 27–28'],['1108.6264',2,'Thm 1'],['quant-ph/0111031',3,'Thm 1'],['2306.13158',4,'§2.2']],
    ['exact','qudit-shift','oracle',["Permutations · fixed odd d ≥ 3","O(n dⁿ) controlled shifts",{wires:'n',also:['reversible']}],'n dits','Any permutation at odd local dimension, including composite d.','Use zero-controlled cyclic shifts with O(n) initially zero ancillas. No Fourier gates are needed.',['2307.10095',3,'Thm 2.1']],
    ['approximate','qudit-shift','unitary',["Odd prime dimension · shift and H","Approximate universality with ancillas",{wires:'n'}],'n qudits','Use the zero-controlled cyclic shift and the Fourier gate H in odd prime dimension.','With ancillas this library can deterministically approximate any qudit computation to arbitrarily small error. This statement gives no gate-count bound.',['2307.10095',3,'Thm 2.3']],
    ['exact','reversible','oracle',["Permutations · transposition library, fixed d ≥ 3","O(n dⁿ) gates",{wires:'n',dims:['qutrit','qudit'],also:[['qutrit-t','qutrit'],['cyclotomic','qutrit']]}],'n dits','Use one-dit transpositions and a zero-controlled swap of levels 0 and 1.','Every permutation needs at most one borrowed dit for even d and none for odd d. At d = 3 this yields an ancilla-free O(n 3ⁿ) qutrit Clifford+T circuit.',['2303.12979',6,'§IV.B, Thm IV.2']],
    ['exact','local','unitary',["Two-qubit gates · fixed wires","≤ 3 CX and 15 one-qubit rotations",{wires:'2'}],'2 qubits','Arbitrary two-qubit unitary up to phase with continuous Y and Z rotations and CX. No ancillas.','Three CX gates suffice. SWAP requires three when wire labels are fixed.',['quant-ph/0308006',4,'Thms 5–6']],
    ['exact','local','unitary',["General unitary · m ancillary qubits","O(n 2ⁿ + 4ⁿ/(m + n)) depth",{wires:'n'}],'n qubits','Any n-qubit unitary with arbitrary one-qubit gates, CX and 0 ≤ m ≤ 2ⁿ ancillas.','The construction uses O(4ⁿ) gates and trades workspace for depth.',['2108.06150',4,'Thm 5']],
    ['exact','qudit-local','unitary',["General unitary · fixed d ≥ 3","O(d<sup>2n</sup>) two-qudit gates",{wires:'n',dims:['qutrit','qudit']}],'n qudits','Allow arbitrary one- and two-qudit gates and one clean ancillary qudit.','Multi-controlled operations give this size bound for any unitary in dimension dⁿ.',['2303.12979',6,'Thm IV.1']],
    ['exact','qudit-local','isometry',["K prescribed columns · fixed d","O(K dⁿ) two-qudit gates",{wires:'n'}],'n qudits','Supply K orthonormal columns. Use arbitrary one-qudit gates and controlled increment. For an m → n isometry take K = dᵐ and initialise n − m output wires.','Derived cost. Apply one Householder transformation per column at O(dⁿ) two-qudit gates each and correct residual diagonal phases on the same n wires.',['quant-ph/0509161',14,'§§5, 6.2 & 7.2']],
    ['exact','qudit-local','channel',["Channel with r Kraus operators · fixed d","O(r d<sup>m+n</sup>) two-qudit gates",{wires:'n'}],'m → n qudits','Given Kraus operators Aⱼ with ∑ⱼ Aⱼ†Aⱼ = I, let t = ⌈log<sub>d</sub> r⌉. Use arbitrary one-qudit gates and controlled increment.','Derived bound. Synthesise the isometry ∑ⱼ Aⱼ ⊗ |j⟩ on n + t wires, initialising n + t − m fresh wires. Discarding the t register wires implements the channel.',['1611.03463',2,'§II, Eqs. (1)–(2)'],['quant-ph/0509161',14,'§7.2']],
    ['exact','adaptive','measurement',["One-qubit POVM · N ≥ 2 outcomes","O(N²) gates and ⌈log₂ N⌉ ancillas",{wires:'1',also:['local']}],'1 qubit','Use arbitrary single-qubit gates and CX with final readout.','N − 1 coherent binary modules implement the measurement. An extra ⌈log₂ N⌉ − 1 ancillas reduce the gate bound to O(N log N).',['2001.04749',3,'§II & App. B']],
    ['exact','local','block',["Dense matrix · uncompressed FABLE","O(N²) gates · scale N",{wires:'n',also:['access']}],'N = 2ⁿ','Given all entries of a real or complex N × N matrix A with |aᵢⱼ| ≤ 1. Use continuous single-qubit rotations and CX.','With n + 1 auxiliary qubits the zero block is A/N. Thresholding rotations introduces approximation and is omitted here.',['2205.00081',3,'Thm 1 & §IV']],
    ['approximate','adaptive','unitary',["Clifford+CS · repeat-until-success","One ancilla · first-step success ≥ 1 − p",{wires:'1'}],'1 qubit','For U in SU(2), choose 0 < p < 1 and 0 < ε < 2. Allow measurement and feedback.','Synthesise a 4 × 2 isometry over ℤ[i, 1/(1 + i)] for the first attempt. On success the operator error is at most ε. Failure calls for an updated target or fallback.',['2604.20033',4,'§§2.5 & 3.1']],
    ['approximate','clifford-t','oracle',["Sparse QROM · s nonzero m-bit words","O(min{s, √(sm)}) T gates",{wires:'from3',also:['adaptive','access','cyclotomic']}],'2ⁿ addresses','s ≥ 2 and m ≥ 2. Adaptive Clifford+T with classical randomness, for fixed 0 < ε < 1/128.','The averaged channel has diamond-norm error at most ε. Each random choice uses the stated T bound with O(m + log s + min{s, √(sm)}) ancillary qubits.',['2607.28260',21,'Thm 3.4']],
    ['approximate','clifford-t','state',["Sparse pure state · L = log(1/ε)","O(min{s, √(s log(2<sup>n+1</sup>/s))} + √(sL) + L) T gates",{wires:'n',also:['cyclotomic']}],'n qubits','At most s nonzero amplitudes in the computational basis, 1 ≤ s ≤ 2ⁿ and 0 < ε < 1.','The preparation achieves trace distance at most ε by encoding the support and loading the amplitudes.',['2607.28260',23,'Thm 4.2']],
    ['approximate','clifford-t','block',["Sparse block encoding · L = log(1/ε)","O(√(2ⁿs(n + L)) + L) T gates",{wires:'n',also:['access','cyclotomic']}],'2ⁿ × 2ⁿ matrices','At most s nonzero entries per row and column of A, with |aᵢⱼ| ≤ 1, 1 ≤ s ≤ 2ⁿ and 0 < ε < 1. Let α = 2 · 2<sup>⌈log₂ s⌉</sup>.','Use O(n + log(s/ε)) block qubits for ‖A − αU₀₀‖ ≤ ε in operator norm. The T bound applies to controlled and uncontrolled use.',['2607.28260',30,'Lemma 4.6 & Thm 4.7']],
    ['approximate','clifford-t','block',["Real matrix · pre-rotated construction","O(log N + log(α/ε)) T-depth",{wires:'n',also:['access','cyclotomic']}],'N = 2ⁿ','Nonzero real N × N matrix A supplied classically, α = ‖A‖<sub>F</sub> and 0 < ε < α.','O(N²) qubits suffice for operator error ‖A − αU₀₀‖ ≤ ε. The depth counts layers of T gates.',['2206.03505',3,'Table I & Eqs. (48)–(49)']]
  ];
  const modes={exact,approximate};
  const titles={exact:'Exact synthesis',approximate:'Approximate synthesis'};
  const math=synthesisGuide.prose;
  const route=(mode,slug,kind,dim)=>{
    const params=new URLSearchParams();
    for(const s of Array.isArray(slug)?slug:[slug])if(s)params.append('family',s);
    if(kind&&kind!=='all')params.set('target',kind);
    if(dim&&dim!=='all')params.set('dim',dim);
    return '#synthesis'+(mode&&mode!=='all'?'/'+mode:'')+(params.toString()?'?'+params:'');
  };
  const keys=new Map(Object.keys(PAPERS).map(k=>[PAPERS[k].id,k]));
  const uses=new Map(),entries=[],searchIndex=new Map();
  const isUnitary=kind=>kind==='unitary'||kind==='oracle';
  // An additional family may be a slug or [slug, ...applicable dimensions].
  const kinds=new Map();
  for(const [mode,slug,kind,...row] of extra){
    (modes[mode][slug]??=[]).push(row);
    kinds.set(row,kind);
  }
  // Some gate sets cover just one case of a theorem. Keep a single result
  // and index it under each applicable family for search and paper links.
  const familyBySlug=new Map(families.map(f=>[f[0],f]));
  const resultText=result=>Array.isArray(result)?result.flat().join(' '):result;
  for(const [slug,,description] of families){
    for(const [mode,groups] of Object.entries(modes)){
      for(const row of groups[slug]||[]){
        const [[nameOfCase,cost,{dims=defaults[slug],also=[],wires,note}={}],scope,condition,result,...refs]=row;
        const kind=kinds.get(row)||'unitary';
        const gates=new Map([[slug,dims]]);
        for(const tag of also){
          const [s,ds]=Array.isArray(tag)?[tag[0],tag.slice(1)]:[tag,dims];
          if(!familyBySlug.has(s)||gates.has(s)||!ds.length||ds.some(d=>!dims.includes(d)))
            throw new Error('Invalid synthesis family for '+nameOfCase);
          gates.set(s,ds);
        }
        entries.push({mode,kind,row,dims,wires,description,primary:slug,families:gates});
        const terms=[nameOfCase,cost,scope,condition,resultText(result)];
        const routes=Array.from(gates,([s,ds])=>{
          const [,name,info]=familyBySlug.get(s);
          const href=route(mode,s,kind);
          if(!searchIndex.has(href))searchIndex.set(href,{href,title:name+' · '+targets[kind],sub:titles[mode],words:[info]});
          const {words}=searchIndex.get(href);
          words.push(...terms,...ds.map(d=>dimensions[d]));
          if(note)words.push(note);
          return {href,name,words};
        });
        for(const [id,,where] of refs){
          if(!keys.has(id)){
            const [title,authors,short,year]=bibliography[id];
            const key='syn'+id.replace(/\D/g,'');
            PAPERS[key]={id,title,authors,short,year,topic:'Synthesis',venue:'arXiv'};
            keys.set(id,key);
          }
          const key=keys.get(id);
          if(!uses.has(key))uses.set(key,{links:new Map(),places:new Set(),terms:[]});
          const use=uses.get(key);
          for(const {href,name,words} of routes){
            words.push(PAPERS[key].authors,id,where);
            use.links.set(href,(mode==='exact'?'Exact':'Approximate')+' · '+targets[kind]+' · '+name);
          }
          use.places.add(where);
          use.terms.push(...routes.map(r=>r.name),...dims.map(d=>dimensions[d]),titles[mode],targets[kind],...terms);
        }
      }
    }
  }
  for(const [key,{links,places}] of uses){
    const paper=PAPERS[key];
    if(paper.topic==='Synthesis'&&!paper.note){
      paper.note=[...links.values()].join(' / ');
      paper.scope=[...places].join(' · ');
    }
  }
  const keywords=key=>(uses.get(key)?.terms||[]).join(' ').replace(/<\/?su[bp]>/g,'');
  const forPaper=key=>[...(uses.get(key)?.links||[])].map(([href,label])=>
    '<a href="'+esc(href)+'">'+esc(label)+'</a>').join('');
  function citation([source,page,where]){
    const key=keys.get(source),p=PAPERS[key];
    return `<a href="${esc(pageURL(key,page))}" title="${esc(p.title)}" target="_blank" rel="noopener noreferrer">${esc(p.short)} (${citationYear(p)}) ↗<span>${esc(where)}</span></a>`;
  }
  function itemHTML({kind,row,description,slug,primary,families}){
    const [[name,cost,{note}={}],scope,conditions,result,...sources]=row;
    const prefix=slug===primary?'':esc(familyBySlug.get(primary)[1])+' · ';
    const related=Array.from(families).slice(1).map(([s,ds])=>{
      const qualifier=s==='cyclotomic'&&ds.length===1&&ds[0]==='qutrit'?' (d = 3)':'';
      return familyBySlug.get(s)[1]+qualifier;
    });
    const paragraphs=Array.isArray(result)?result:[['',result]];
    const body=paragraphs.map(([label,line])=>'<p>'+(label?'<strong>'+math(label)+'</strong> ':'')+math(line)+'</p>').join('');
    const text=conditions+' '+resultText(result);
    const notes=[];
    if(text.includes('ζ'))notes.push('ζ<sub>m</sub> = exp(2πi/m).');
    if(text.includes('μ'))notes.push('μ<sub>m</sub> denotes the mth roots of unity.');
    if(text.includes('clean'))notes.push('Clean ancillas start in |0⟩. Return conditions depend on the construction.');
    if(/diamond distance/i.test(text))notes.push('Diamond distance is half the diamond norm of the channel difference.');
    if(text.includes('Solovay–Kitaev'))notes.push('Solovay–Kitaev bounds use operator norm, up to phase for projective gates.');
    return `<details class="sy-row">
      <summary><span>${prefix}${math(name)}</span><span>${math(cost)}</span></summary>
      <div class="sy-body">
        <p class="sy-scope">${esc(targets[kind])} · ${math(scope)}</p>
        <p>${math(conditions)}</p>${body}
        <p class="sy-note">${math(note??notes.join(' '))}${related.length?' Also indexed under '+esc(related.join(', '))+'.':''}</p>
        <div class="sy-sources">${sources.map(citation).join('')}</div>
      </div>
    </details>`;
  }
  function section([slug,name],items,mode,dim){
    const group=items.filter(item=>item.slug===slug);
    if(!group.length)return '';
    const parts=Object.keys(modes).filter(m=>group.some(item=>item.mode===m));
    const label=mode==='all'&&parts.length===1?'<span>'+titles[parts[0]]+'</span>':'';
    const blocks=parts.map(m=>{
      const tag=parts.length>1?'<h3>'+titles[m]+'</h3>':'';
      return tag+group.filter(item=>item.mode===m).map(itemHTML).join('');
    });
    return `<section class="sy-family" id="sy-${slug}">
      <h2>${esc(name)}${label}</h2>
      ${synthesisGuide.definitions(slug,group,dim)}
      ${blocks.join('')}
    </section>`;
  }
  // Data wires only. For rectangular maps count the larger register, for
  // block encodings the encoded matrix. Controls count, workspace does not.
  const sizeLabels={all:'All sizes',1:'1 wire',2:'2 wires',3:'3 wires',n:'Arbitrary n',m:'Arbitrary m × m'};
  function fitsSize(wires,size,d){
    if(size==='all'||size===wires)return true;
    if(size==='m')return false;
    // The n view includes general results with a stated lower bound.
    // Order m need not be a power of the local dimension.
    if(wires==='m'||wires==='n')return true;
    if(size==='n')return ['from2','from3','from4','large'].includes(wires);
    if(wires==='from2')return size==='2'||size==='3';
    if(wires==='from3'||wires==='triples')return size==='3';
    // The W-state construction uses d^j wires for an odd prime d.
    return wires==='power'&&size==='3'&&d==='qutrit';
  }
  function sizeLabel(s,dim,target){
    const label=sizeLabels[s];
    if(dim==='all'||s==='all'||s==='m'||!(target==='all'||isUnitary(target)||target==='block'))return label;
    const orders={qubit:['2','4','8','2ⁿ'],qutrit:['3','9','27','3ⁿ'],qudit:['d','d²','d³','dⁿ']};
    const m=orders[dim][s==='n'?3:Number(s)-1];
    return label+' ('+m+' × '+m+')';
  }
  const targetNames={all:'All targets',...targets,beyond:'Beyond unitaries'};
  function matches(kind,target){
    if(target==='unitary')return isUnitary(kind);
    if(target==='beyond')return !isUnitary(kind);
    return target==='all'||target===kind;
  }
  function render(id){
    const mode=Object.hasOwn(modes,id)?id:'all';
    const params=hashParams(),requested=params.getAll('family');
    const chosen=new Set(families.map(f=>f[0]).filter(s=>requested.includes(s)));
    const value=params.get('target');
    let target=Object.hasOwn(targetNames,value)?value:'all';
    const requestedSize=params.get('size');
    let size=Object.hasOwn(sizeLabels,requestedSize)?requestedSize:'all';
    const dimension=params.get('dim');
    let dim=Object.hasOwn(dimensions,dimension)?dimension:'all';
    function withQuery(url,includeQuery=true,s=size){
      return s==='all'?url:url+(url.includes('?')?'&':'?')+'size='+s;
    }
    const selected=()=>families.filter(([slug])=>chosen.has(slug));
    const href=(m,t=target,d=dim)=>withQuery(route(m,selected().map(f=>f[0]),t,d));
    const labels=()=>[target!=='all'&&targetNames[target],dim!=='all'&&dimensions[dim],size!=='all'&&sizeLabels[size],...selected().map(f=>f[1])].filter(Boolean);
    const title=()=>[titles[mode]||'Synthesis',...labels()].join(' · ');
    // Each axis narrows the union of selected gate sets. A shared result appears once.
    function results(m,t,slugs,d=dim,width=size){
      const rows=[];
      for(const item of entries){
        if((m!=='all'&&m!==item.mode)||!matches(item.kind,t))continue;
        const gates=[...item.families.keys()].filter(g=>item.families.get(g).some(local=>
          (d==='all'||local===d)&&fitsSize(item.wires,width,local)));
        const slug=slugs.size?gates.find(g=>slugs.has(g)):gates[0];
        if(slug)rows.push({...item,slug,gates});
      }
      return rows;
    }
    function view(){
      const rows=results(mode,target,chosen);
      const available=new Set(results(mode,target,new Set()).flatMap(item=>item.gates));
      const missing=selected().filter(([s])=>!available.has(s)).map(f=>f[1]);
      const canChoose=t=>results(mode,t,chosen).length>0;
      const canChooseDimension=d=>results(mode,target,chosen,d).length>0;
      const limited=size!=='all'||mode!=='all'||chosen.size||target!=='all'||dim!=='all';
      const tabs=Object.entries({all:'All',...titles}).map(([m,label])=>{
        const link=m===mode||results(m,target,chosen).length?
          `href="${esc(href(m))}"`:'aria-disabled="true" title="No matching results recorded"';
        return `<a ${link}${mode===m?' aria-current="page"':''}>${label}</a>`;
      }).join('');
      // Show the finer targets only within the selected category.
      const radio=(t,child=false)=>`<label${child?' class="sy-child"':''}>
        <input type="radio" name="sy-target" value="${t}"${target===t?' checked':!canChoose(t)?' disabled':''}><span>${esc(targetNames[t])}</span></label>`;
      const targetGroup=['unitary','beyond'].map(parent=>{
        const nested=target!=='all'&&matches(target,parent);
        const children=Object.keys(targets).filter(t=>t!==parent&&matches(t,parent));
        return radio(parent)+(nested?children.map(t=>radio(t,true)).join(''):'');
      }).join('');
      const dimensionGroup=Object.entries(dimensions).map(([d,label])=>{
        const attr=dim===d?' checked':!canChooseDimension(d)?' disabled':'';
        const scope={qubit:'d = 2',qutrit:'d = 3',qudit:'d ≥ 4'}[d];
        return `<label><input type="radio" name="sy-dim" value="${d}"${attr}><span>${label}${scope?' ('+scope+')':''}</span></label>`;
      }).join('');
      const canSize=s=>results(mode,target,chosen,dim,s).length>0;
      const sizes=['all','1','2','3','n','m'].filter(s=>s==='all'||s===size||canSize(s));
      const sizeHint=size==='n'?'Some results require a minimum width.':target==='all'&&dim!=='all'?'Matrix sizes refer to unitaries.':
        ['isometry','channel','beyond'].includes(target)?'Count the larger input or output register.':
        target==='block'?'Size of the encoded matrix.':'Excludes ancillas.';
      const sizeGroup=sizes.length<2?'':`<fieldset class="sy-sizes"><legend>Target size</legend>${sizes.map(s=>
        `<label><input type="radio" name="sy-size" value="${s}"${size===s?' checked':''}><span>${sizeLabel(s,dim,target)}</span></label>`
      ).join('')}<small>${sizeHint}</small></fieldset>`;
      const groups=(caption,list)=>`<fieldset><legend>${caption}</legend>${list.map(([slug,name])=>{
        const checked=chosen.has(slug);
        // Keep unmatched selections removable if only part of a comparison has results.
        const lastMatch=checked&&chosen.size>1&&available.has(slug)&&chosen.size-missing.length===1;
        const disabled=lastMatch||(!checked&&!available.has(slug));
        return `<label><input type="checkbox" name="sy-family" value="${slug}"${checked?' checked':''}${disabled?' disabled':''}><span>${esc(name)}${lastMatch?'<small>Clear unmatched filters first</small>':''}</span></label>`;
      }).join('')}</fieldset>`;
      const options=`${limited?'<p class="sy-hint">Greyed out options would leave no results.</p>':''}
        <fieldset class="sy-targets"><legend>Target</legend>${radio('all')}${targetGroup}</fieldset>
        <fieldset class="sy-dimensions"><legend>Dimension</legend>${dimensionGroup}</fieldset>
        ${sizeGroup}
        ${groups('Gate sets',families.slice(0,8))}
        ${groups('Other models',families.slice(8))}`;
      const count=chosen.size+Number(size!=='all')+Number(target!=='all')+Number(dim!=='all');
      const overlap=chosen.size>1&&rows.some(r=>r.gates.filter(s=>chosen.has(s)).length>1);
      const summary=count?`<span>${esc(labels().join(' · '))} · ${rows.length} ${rows.length===1?'result':'results'}${overlap?' · Shared results counted once':''}</span><a href="#synthesis">Reset</a>`:'';
      let list=families.map(f=>section(f,rows,mode,dim)).join('');
      if(size!=='all'&&!rows.length&&canSize('all')){
        const url=withQuery(route(mode,selected().map(f=>f[0]),target,dim),true,'all');
        list=`<p class="sy-empty">No results for this target size. <a href="${esc(url)}">Show all sizes</a></p>`;
      }else if(!rows.length){
        // Older shared links may contain combinations the current controls prevent.
        const fixes=[];
        if(chosen.size&&available.size)fixes.push([withQuery(route(mode,null,target,dim)),'Show all gate sets']);
        if(target!=='all'&&canChoose('all'))fixes.push([href(mode,'all'),'Show all targets']);
        if(dim!=='all'&&canChooseDimension('all'))fixes.push([href(mode,target,'all'),'Show all dimensions']);
        if(mode!=='all'&&results('all',target,chosen).length)fixes.push([href('all'),'Show both precisions']);
        list=`<p class="sy-empty">No results recorded for this combination.</p>`+
          fixes.map(([url,label])=>`<a href="${esc(url)}">${label}</a>`).join(' · ');
      }else if(missing.length){
        list=`<p class="sy-empty">No matching results for ${esc(missing.join(', '))}. <a href="${esc(withQuery(route(mode,selected().map(f=>f[0]).filter(s=>available.has(s)),target,dim)))}">Remove unmatched filters</a></p>`+list;
      }
      return {tabs,options,summary,list,mobile:count?'Filters ('+count+')':'Filters'};
    }
    const initial=view();
    el.innerHTML=`<article class="sub research sy-page">
      <div class="completeness-head">
        <h1>Synthesis</h1>
        <div class="paper-views" id="sy-tabs" role="navigation" aria-label="Precision">${initial.tabs}</div>
        <button class="btn" id="sy-toggle" aria-expanded="false" aria-controls="sy-filters">${icon('filters')} <span>${initial.mobile}</span></button>
      </div>
      <div id="sy-summary" role="status">${initial.summary}</div>
      <div class="catalogue">
        <aside id="sy-filters">
          <div class="filtertop"><b>${icon('filters')} Filters</b></div>
          <div id="sy-options">${initial.options}</div>
        </aside>
        <div class="sy-results">
          <div id="sy-list">${initial.list}</div>
          <a class="sy-papers" href="#open?topic=Synthesis">Open problems in synthesis →</a>
          <span aria-hidden="true"> · </span>
          <a class="sy-papers" href="#papers?topic=Synthesis">All synthesis papers →</a>
        </div>
      </div>
    </article>`;
    $('#sy-filters').onchange=({target:input})=>{
      if(input.disabled)return;
      if(input.name==='sy-target')target=input.value;
      else if(input.name==='sy-dim')dim=input.value;
      else if(input.name==='sy-size')size=input.value;
      else if(input.checked)chosen.add(input.value);
      else chosen.delete(input.value);
      history.replaceState(null,'',href(mode));
      lastPage=location.hash;
      document.title=lastTitle=title()+' | Quantum Circuit Zoo';
      const next=view();
      $('#sy-tabs').innerHTML=next.tabs;
      $('#sy-summary').innerHTML=next.summary;
      $('#sy-options').innerHTML=next.options;
      $('#sy-list').innerHTML=next.list;
      $('#sy-toggle span').textContent=next.mobile;
      $('#sy-options input[name="'+input.name+'"][value="'+input.value+'"]')?.focus({preventScroll:true});
    };
    $('#sy-toggle').onclick=()=>{
      const open=$('#sy-filters').classList.toggle('open');
      $('#sy-toggle').setAttribute('aria-expanded',String(open));
    };
    return title();
  }
  return {render,forPaper,keywords,searchIndex};
})();
