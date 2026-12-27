'use strict';
// Each result states its own circuit model. The number in each source is a PDF page.
const synthesisData=(()=>{
  const families=[
    ['clifford','Clifford','Qubits use H, S and CX. For qudits the Pauli operators and arithmetic depend on the local dimension.'],
    ['clifford-t','Clifford+T','Qubit T = diag(1, ζ₈). The exact synthesis ring is ℤ[1/√2, i].'],
    ['clifford-cs','Clifford+CS','Two-qubit Clifford gates and controlled S, with CS = diag(1,1,1,i).'],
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
    'clifford':['qubit'],'clifford-t':['qubit'],'clifford-cs':['qubit'],'clifford-v':['qubit'],'cyclotomic':['qubit'],
    'toffoli-hadamard':['qubit'],'cnot-dihedral':['qubit'],'qutrit-t':['qutrit'],'qudit-t':['qudit'],
    'qudit-shift':['qutrit','qudit'],'qutrit-r':['qutrit'],
    'reversible':['qubit'],'local':['qubit'],'qudit-local':anyDimension,'adaptive':['qubit'],'access':['qubit']
  };
  // Each record starts with [case, comparison fields, optional applicability],
  // followed by search scope, the main takeaway, details and sources.
  // The primary family supplies the gate convention. Additional families
  // may apply only in one dimension, e.g. ['qutrit-t','qutrit'] at d = 3.
  // The comparison fields use $...$ for MathML, ~ for a second line. Leave
  // unverified quantities empty. Zero means no extra wires, never missing data.
  const exact={
    'clifford':[
      [["Clifford tableau · all-to-all",{"problem":"Compile a Clifford","method":"$n$ qubits · 11 stages · all-to-all","cost":"$O(n²/log n)$ gates","ancillas":"0","stages":["H","CX","S","CX","S","CX","H","S","CX","S","CX"]},{wires:'n'}],'n qubits','Each of the 11 stages uses one kind of gate. A single CX stage can take many layers.','Start with the signed Pauli tableau. It records where the Clifford sends each $X$ and $Z$ generator. Reducing the tableau gives the circuit up to global phase. The gate bound assumes any pair of qubits can interact.',['quant-ph/0406196',9,'Thm 8 & Cor. 9']],
      [["Hadamard-free factorisation",{"problem":"Parallelise Hadamards","method":"$n$-qubit Clifford","cost":"One layer of Hadamards","time":"$poly(n)$","ancillas":"0"},{wires:'n'}],'n qubits','All the Hadamards can run at once.','Start from the Clifford tableau. The compiler puts a Hadamard-free circuit on each side of the Hadamard layer and permutes the wires. The result is exact up to global phase.',['2003.09412',4,'Thm 1']],
      [["Three entangling blocks · all-to-all",{"problem":"Group entangling gates","method":"$n$-qubit Clifford · all-to-all","cost":"$O(n²/log n)$ two-qubit gates~3 blocks of CX or CZ gates","ancillas":"0"},{wires:'n'}],'n qubits','Only three blocks need gates that couple different qubits.','The compiler alternates blocks of CX or CZ gates with single-qubit Cliffords. Each block can use any pair of qubits and may span many layers.',['2310.10882',1,'Compilation algorithm']],
      [["n qudits · fixed dimension d",{"problem":"Compile a qudit Clifford","method":"$n$ qudits · fixed $d≥2$","cost":"$O(n²)$ one- and two-qudit gates","ancillas":"0","key":"$d$ levels per qudit"},{wires:'n',dims:anyDimension}],'n qudits','The local dimension can be composite. Four-level systems work too.','The compiler reduces a symplectic matrix modulo $d$ and tracks the Pauli phases. For any fixed $d≥2$, the resulting circuit implements the Clifford up to global phase.',['quant-ph/0408190',4,'§IV']]
    ],
    'clifford-t':[
      [["Two qubits · near-minimum T-count",{"problem":"2-qubit unitary","method":"Near-minimum T-count","cost":"$≤10t$ T gates","time":"$O(t)$","ancillas":"0","order":2,"key":"$t$ = fewest T gates without ancillas","term":"tcount"},{wires:'2',also:['cyclotomic']}],'2 qubits','If the best circuit uses three T gates, this algorithm guarantees at most thirty.','The target must already admit an ancilla-free Clifford+T circuit up to global phase. The compiler runs in time linear in the optimum, but its output may use more T gates.',['liTwoQubit',null,'Abstract']],
      [["One qubit · denominator reduction",{"problem":"1-qubit unitary","method":"Reduce matrix denominators","cost":"$t$ T gates · optimal","time":"$O(t+1)$ ring operations","ancillas":"0","order":0,"key":"$t$ = fewest T gates without ancillas","term":"tcount"},{wires:'1',also:['cyclotomic']}],'1 qubit','For one qubit, checking the four matrix entries settles exact synthesis.','All four entries must lie in $ℤ[1/√2,i]$. If they do, denominator reduction gives a circuit with the fewest T gates. For shortest circuit length $h$, this takes $O(h)$ ring operations or $O(h²)$ bit operations, with $h=O(t+1)$.',['1206.5236',7,'Thm 1, Cor. 1, Algorithm 1 & Thm 2']],
      [["n qubits · ring entries",{"problem":"$n$-qubit unitary with entries in $ℤ[1/√2,i]$","method":"Column reduction","cost":"$O(3^{2ⁿ}nκ)$ total gates","time":"$poly(2ⁿ,3^{2ⁿ}nκ)$","ancillas":"≤ 1 clean","order":3,"key":"$(√2)^κ$ = common denominator of $U$","term":"matrix"},{wires:'n',also:['cyclotomic']}],'n qubits','One clean qubit suffices at every circuit width.','Eliminate the columns of $U$ one at a time. The entry condition is necessary and sufficient for exact synthesis. Choose an integer $κ≥1$ so that every entry of $(√2)^κ U$ lies in $ℤ[√2,i]$.',['1212.0506',7,'Thm 1 & §7'],['liTwoQubit',null,'Table I · time estimate']],
      [["n qubits · no ancillas",{"problem":"$n$-qubit unitary","method":"Exact matrix equality","cost":"Entries in $ℤ[1/√2,i]$ and a determinant constraint depending on $n$.","ancillas":"0","type":"test","order":11},{wires:'n',also:['cyclotomic']}],'No ancillas','Once the entries pass the test, only the determinant remains.','For one, two or three qubits the determinant must be an eighth, fourth or second root of unity, respectively. From four qubits onwards it must equal 1. Together these conditions give exact equality, including phase.',['1212.0506',6,'Cor. 2']],
      [["Minimum T-count · up to phase",{"problem":"$n$-qubit unitary","method":"Meet-in-the-middle · up to phase","cost":"$t$ T gates · optimal","time":"$O(2^{nt}poly(t,2ⁿ))$","ancillas":"0","order":5,"key":"$t$ = fewest T gates without ancillas","term":"tcount"},{wires:'n',also:['cyclotomic']}],'n qubits','This search certifies the smallest possible number of T gates.','For a reachable target up to phase, try successive T budgets $m$. The search groups candidates that differ by a Clifford. Testing one budget takes $O(2^{nm}poly(m,2ⁿ))$ time and space under unit-cost arithmetic.',['1308.4134',10,'§5, Thm 2']]
    ],
    'clifford-cs':[
      [['Minimum CS-count',{problem:'Minimise CS gates',method:'2-qubit Clifford+CS unitary',cost:'$k$ CS gates · optimal',key:'$k$ = fewest CS gates for this target',time:'$O(k)$ arithmetic operations',ancillas:'0'},{wires:'2',proof:'cs-two'}],
        '2 qubits','Each step removes one CS gate. The remaining Clifford costs no CS gates.',
        'For a representable target, form its six-dimensional rotation matrix $R$. The minimum CS-count is the smallest integer $k≥0$ for which $(√2)^k R$ has integer entries.',
        ['2001.05997',11,'Thm. 4.15']]
    ],
    'clifford-v':[
      [["One qubit · exact V-count",{"problem":"1-qubit unitary","method":"Clifford+V · exact matrix","cost":"$k$ V gates · optimal","ancillas":"0","key":"$k$ = least exponent of $√5$ in the denominator","time":"$O(k)$ arithmetic operations"},{wires:'1'}],'1 qubit','The denominators of the matrix entries tell you exactly how many V gates you need.','Allow the Clifford phase $e^{iπ/4}$. Exact synthesis requires a fourth root of unity as the determinant and integer real and imaginary parts for all entries of $(√5)^k(√2)^ℓ U$, for some $k≥0$ and $ℓ=0,1,2$. These tests suffice. The smallest such $k$ gives the minimum V-count.',['1409.4355',6,'Eq. (1) & Prop. 7']]
    ],
    'cyclotomic':[
      [["One qubit · phase order m",{"problem":"1-qubit unitary","method":"$4∣m$, $m≥8$","cost":"Having entries in $ℤ[1/2,ζ_m]$ suffices exactly for $m=8,12,16,24$.","ancillas":"0","type":"test","key":"$m$ phase order · $ζ_m=e^{2πi/m}$"},{wires:'1',also:['clifford-t']}],'1 qubit','Only four phase orders let you decide exact synthesis by checking the matrix entries alone.','Use $ζ_8 H$ and $P_m=diag(1,ζ_m)$. For every other multiple of four with $m≥8$, even the ring unitaries satisfying $(det U)^m=1$ contain infinitely many cosets of the circuit group.',['1501.04944',12,'Thm 5.1'],['1903.09497',2,'Thm 1.3']],
      [["One qubit · 4 divides m",{"problem":"1-qubit unitary","method":"$4∣m$ · up to phase","cost":"Minimum $P_m$ count with free Cliffords","ancillas":"0","key":"$P_m=diag(1,e^{2πi/m})$"},{wires:'1',also:['clifford-t']}],'1 qubit','How many elementary phase rotations do you need if Clifford gates are free?','For a reachable target, the canonical decomposition minimises the number of $2π/m$ rotations up to global phase. The paper calls $m/2$ the parameter $n$.',['1501.04944',10,'Def. 2.1 & Cor. 4.2']],
      [["Qubits · phase order 2<sup>k</sup>, k ≥ 3",{"problem":"$n$-qubit unitary","method":"$m=2^k$, $k≥3$","cost":"Every entry of $U$ must lie in $ℤ[1/2,ζ_m]$. With clean workspace this also suffices.","ancillas":"$≤k−2$ clean~$≤k−3$ if $k≥4$","type":"test","key":"$k=log_2 m$ · $ζ_m=e^{2πi/m}$"},{wires:'n',also:['clifford-t']}],'n qubits','To check a target, try writing every entry as a polynomial in $ζ_m$ with integer coefficients divided by a power of two.','This test is exact with clean work qubits. The first construction uses at most $k−2$ of them, and the second saves one for $k≥4$.',['2311.07741',6,'Thm 1'],['2508.14674',9,'Cor. 6.4']],
      [
        ["Prime-dimensional qudits · phase order p<sup>k</sup>",{"problem":"Prime-dimensional qudits","method":"Linear phase of order $m=p^k$","cost":"Entries in $ℤ[1/p,ζ_m]$ suffice with one clean ancilla. For $n≥2$, add a determinant test to decide if none is needed.","ancillas":"≤ 1 clean","type":"test","key":"$n$ wires · $p$ levels per wire · $ζ_m=e^{2πi/m}$"},{wires:'n',
          dims:anyDimension,also:[['clifford-t','qubit'],['qudit-t','qutrit','qudit'],['qutrit-t','qutrit']],
          note:'A clean ancilla starts and ends in |0⟩. We use the Clifford phases in §7.1. For odd p, the allowed scalars λ satisfy λ<sup>2p</sup> = 1.'
        }],
        'n qudits of prime dimension p',
        'One clean ancilla removes the determinant restriction for every prime dimension.',
        [
          ["Phase gate.","Use $T_{p,k}|x⟩=ζ^x|x⟩$ with $ζ=e^{2πi/m}$ and $m=p^k$."],
          ["Parameters.","Take $k≥3$ for qubits and $k≥2$ for odd primes. For odd $p$, the Clifford scalars satisfy $λ^{2p}=1$."],
          ["With one clean ancilla.","For $n≥1$, exact synthesis is possible precisely when every entry of $U$ lies in $ℤ[1/p,ζ]$."],
          ["Without ancillas.","For $n≥2$, the entries must pass the same test and the determinant must satisfy the condition below. Together the two tests suffice.",[
            ["Qubits ($p=2$).","Require $(det U)^r=1$ for $r=2^{max(k+1−n,0)}$. The choice $k=3$ gives Clifford+T."],
            ["Odd-prime qudits.","Require $(det U)^r=±1$ for $r=p^{max(k−n,0)}$."],
            ["Qutrit example.","At $p=3$ and $k=2$, the phase gate differs from T by a Clifford. For $n≥2$ the test reduces to $det U=±1$."]
          ]],
          ["Need for an ancilla.","Some matrices passing the entry test need an ancilla, except on one qubit with $m=8$ or $16$."],
          ["Index.","For $n≥2$, the ancilla-free group has finite index in the group passing the entry test."],
          ["Cost.","The search in §7.5 terminates. The paper gives no bound on running time or circuit length."]
        ],
        ['2612.11384',3,'Thms 1.1–1.2, §§7.1, 7.5 · preprint']
      ],
      [["Qubits · phase order 3 × 2<sup>k</sup>, k ≥ 3",{"problem":"$n$-qubit unitary","method":"$m=3·2^k$, $k≥3$","cost":"Every entry of $U$ must lie in $ℤ[1/2,ζ_m]$. With clean workspace this also suffices.","ancillas":"$≤k−1$ clean","type":"test","key":"$m$ phase order · $ζ_m=e^{2πi/m}$"},{wires:'n'}],'n qubits','A phase of order $24$ is the first example in this family, and two clean qubits suffice at that order.','For every $m=3·2^k$ with $k≥3$, the test is exact. Each matrix entry must be an integer polynomial in $ζ_m$ divided by a power of two.',['2508.14674',12,'Cor. 7.8']],
      [["Qutrits · phase order 3<sup>k</sup>, k ≥ 2",{"problem":"$n$-qutrit unitary","method":"Phase order $3^k$, $k≥2$","cost":"$O((n+k)2^{3^{n+k−1}}ℓ)$ gates~$G_k$ library, $ℓ>0$","ancillas":"$≤k+1$ initialised to $|0⟩$","key":"$ℓ$ least exponent clearing denominators with $1−ζ₃$"},{wires:'n',dims:['qutrit'],also:['qutrit-t','qudit-t']}],'n qutrits','The gate bound grows doubly exponentially with the number of qutrits. The ancilla bound depends only on the phase order.','The gates $X$, $CX$, $CCX$, $H$ and $|x⟩↦ζ_{3^k}^{x}|x⟩$ form the library $G_k$. With workspace it implements exactly the unitaries with entries in $ℤ[1/3,ζ_{3^k}]$, where $ζ_m=e^{2πi/m}$. At $k=2$ this phase is T up to a Clifford. A variant uses $k$ clean qutrits. Converting to Clifford plus the phase can require one more borrowed qutrit.',['2405.08136',10,'Remark 6.2, Thms 6.3, 7.2 & Prop. A.8']]
    ],
    'toffoli-hadamard':[
      [["Orthogonal matrices · common denominator (√2)ᵏ",{"problem":"$n$-qubit real orthogonal matrix","method":"Common denominator","cost":"$(√2)^k U$ has integer entries for some $k≥0$.","ancillas":"1 clean suffices","type":"test","key":"$k$ common exponent for all entries"},{wires:'n'}],'n qubits','One power of $√2$ must clear the denominators of the entire matrix at once.','If scaling the orthogonal target by $(√2)^k$ makes all entries integers, one clean qubit suffices for exact synthesis. Every circuit in this library with clean workspace passes that test.',['1908.06076',12,'Cor. 5.11']],
      [["Householder synthesis · denominator exponent k > 0",{"problem":"$n$-qubit orthogonal matrix","method":"Householder reflections · $k>0$","cost":"$O(4ⁿ n k)$ gates","ancillas":"1 clean plus generator workspace","key":"$k$ least exponent clearing denominators with $√2$"},{wires:'n'}],'n qubits','One extra qubit lets you embed the target in a larger matrix that factors into $2^n$ reflections.','Write $U=M/(√2)^k$ with integer $M$ and take the least $k$, assumed positive. The extra qubit starts and ends in $|0⟩$ and is separate from the workspace for elementary generators.',['2305.11305',8,'§4, Prop. 6']],
      [["Exact encoded simulation · t gates from {H, controlled-S}",{"problem":"Simulate a complex circuit","method":"$t$ gates from H and controlled-S","cost":"$≤4t$ gates~1 encoding qubit"},{wires:'n'}],'Complex circuits','An extra qubit stores the real and imaginary parts of each amplitude separately.','Keep each Hadamard and replace each controlled-$S$ with two Toffolis and two Hadamards. The simulation is exact on the encoded state, even though real gates alone cannot approximate every complex unitary on the original wires.',['quant-ph/0301040',3,'Thm 2']]
    ],
    'cnot-dihedral':[
      [["Phase polynomials · order m",{"problem":"Phase polynomial","method":"Phase order $m$","cost":"Degree-$j$ coefficients must be divisible by $2^{j−1}$ modulo $m$. For $m=2^k$ the degree is at most $k$.","type":"test","key":"$j$ variables in a monomial"},{wires:'n'}],'n qubits','Separate the phase from the permutation, then test each coefficient of the phase polynomial.','On input $x$, apply $e^{2πi f(x)/m}$ and output $Ax⊕b$, where $A$ is an invertible binary matrix. Write $f$ in multilinear form modulo $m$ and ignore the constant term only if global phase is free.',['1510.02720',3,'Lemma 3 & Thm 1']],
      [["Exact phases · order 8",{"problem":"Exact phase polynomial","method":"$m=8$","cost":"A scalar and parities on at most three bits suffice before the affine map.","type":"test","key":"$ζ₈=e^{iπ/4}$"},{wires:'n'}],'m = 8','Parities of at most three bits suffice for the phase layer, however wide the circuit.','Record the phase exponents for those three sizes modulo $8$, $4$ and $2$, respectively. Keep the overall power of $ζ_8$ for exact equality, then apply the invertible linear map and bit flips.',['1701.00140',11,'Eq. (4) & Props. 5.5, 6.4']],
      [["CX and T · n ≥ 4, no ancillas",{"problem":"CX and T circuit","method":"$n≥4$ · no X gates","cost":"Minimum T-count with exact minimum-distance decoding","ancillas":"0","key":"$n$ qubits"},{wires:'from4'}],'CX and T','Each odd parity coefficient costs one $T$ gate, so the goal is to leave as few odd coefficients as possible.','Set aside the linear output map and decode the coefficient parities in the punctured Reed–Muller code $RM(n−4,n)^*$. Only exact nearest-codeword decoding guarantees the minimum in this ancilla-free $CX$ and $T$ model.',['1601.07363',7,'Thm 4.2 & Alg. 1']],
      [["Two qubits · controlled-P<sub>m</sub>² available",{"problem":"2-qubit unitary","method":"Controlled-$P_m²$ available","cost":"$≤3$ CX gates","ancillas":"0","key":"$P_m=diag(1,e^{2πi/m})$"},{wires:'2'}],'2 qubits','If controlled phases are native, you can tell exactly how many $CX$ gates a two-qubit circuit needs.','The canonical forms split the reachable targets into four classes with minimum counts of $0$, $1$, $2$ or $3$. They treat controlled-$P_m^2$ as a primitive alongside $X$, $P_m$ and $CX$.',['2006.12042',2,'Thm 2']]
    ],
    'qutrit-t':[
      [["One qutrit · denominator exponent k",{"problem":"1-qutrit unitary","method":"Test and compile","cost":"Constructs a circuit or rules one out","time":"$O(k)$ reduction steps","ancillas":"0","key":"$k$ least exponent clearing denominators with $1−ζ₉$"},{wires:'1',also:['cyclotomic']}],'1 qutrit','Try removing one gate block at a time and watch whether the denominators shrink.','Let $ζ₉=e^{2πi/9}$. For entries in $ℤ[1/3,ζ_9]$, a failed reduction or a failed final lookup rules out an exact circuit. The paper uses $diag(ζ_9,1,ζ_9^{−1})$, a Clifford conjugate of $T$, and counts reduction steps.',['1803.03228',14,'Exact synthesis']],
      [["One qutrit · canonical word with t T gates",{"problem":"1-qutrit unitary","method":"Canonical circuit in $SU(3)$","cost":"$t$ T gates · optimal","time":"$O(t)$ arithmetic operations","ancillas":"0","key":"$t$ = fewest T gates without ancillas"},{wires:'1',also:['cyclotomic']}],'1 qutrit','The action of a reachable matrix on operators reveals how to build a circuit with the fewest $T$ gates.','With determinant-one Clifford generators, each step recovers one block from the adjoint representation and a lookup supplies the final Clifford. The canonical circuit is unique, and the time bound counts arithmetic operations.',['1803.05047',14,'Cor. 4.22 & Prop. 4.23']],
      [["One qutrit · no ancillas",{"problem":"1-qutrit unitary","method":"Up to global phase","cost":"Entries in $ℤ[1/3,ζ₉]$ alone do not guarantee a circuit.","ancillas":"0","type":"test","key":"$ζ₉=e^{2πi/9}$"},{wires:'1',also:['cyclotomic']}],'1 qutrit','Some matrices pass the entry test yet have no exact one-qutrit circuit, even if you ignore global phase.','Without ancillas, Clifford+$T$ generates a subgroup of infinite index in the projective unitary group over $ℤ[1/3,ζ_9]$.',['2401.16120',12,'Thm 3.8']],
      [["n qutrits · catalytic construction",{"problem":"$n$-qutrit unitary","method":"Catalytic construction","cost":"Entries in $ℤ[1/3,ζ₉]$ are necessary and sufficient with workspace.","ancillas":"≤ 2 including catalyst","type":"test","key":"$ζ_9=e^{2πi/9}$"},{wires:'n',also:['cyclotomic']}],'n qutrits','A reusable catalyst makes the entry test sufficient for any number of qutrits.','The circuit returns the catalyst to its initial state and uses at most one other qutrit. If all entries already lie in $ℤ[1/3,ζ_3]$, one ancillary qutrit suffices in total.',['2405.08147',14,'Thms 1–2']],
      [["Metaplectic reflection",{"problem":"Qutrit reflection","method":"$diag(1,1,−1)$","cost":"$≤39$ T gates","ancillas":"1 borrowed"},{wires:'1',also:['cyclotomic']}],'Reflection','Flip the sign of $|2⟩$ while leaving $|0⟩$ and $|1⟩$ unchanged.','One spare qutrit in any initial state suffices. The circuit restores it, even if it is entangled with another register. The construction gives an upper bound of 39 T gates.',['2202.09235',9,'Thm 22']]
    ],
    'qudit-t':[
      [["Cubic T · one qudit, prime p ≥ 5",{"problem":"1-qudit unitary","method":"Cubic T · prime $p≥5$","cost":"Recovering a circuit assumes Conjecture 1. Optimal T-count requires uniqueness.","ancillas":"0","type":"test","key":"$p$ levels per qudit"},{wires:'1'}],'1 qudit','You can normalise a circuit you already have, but recovering one from a matrix still depends on a conjecture.','With $ζ_p=e^{2πi/p}$ use $T|x⟩=ζ_p^{x³/6}|x⟩$ with division modulo $p$ and count each nonzero power once. Matrix synthesis assumes Conjecture 1, and the optimality claim depends on uniqueness of the normal form.',['2011.07970',14,'§6, Conj. 1']],
      [["Cubic phase, CS or Toffoli · n ≥ 3, prime p ≥ 5",{"problem":"$n$-qudit unitary","method":"Cubic phase, CS or Toffoli · $p≥5$, $n≥3$","cost":"Entries in $ℤ[1/p,ζ_p]$ and $det U=±1$.","ancillas":"0","type":"test","key":"$p$ prime · $ζ_p=e^{2πi/p}$"},{wires:'from3'}],'n ≥ 3 qudits','On three or more qudits, adding any one of these three gates to the Cliffords gives exactly the same group.','The alternatives are a phase $ζ_p^{x³}$, a controlled phase $ζ_p^{xy(y−1)/2}$ and a Toffoli shift $z↦z+xy$ modulo $p$. The determinant test uses the paper’s Gauss-normalised Fourier gate and allows scalars that are $2p$-th roots of unity.',['2612.11384',33,'Cor. 7.3 · preprint']]
    ]
  };

  const approximate={
    'clifford':[
      [["Non-Clifford targets · fixed width and dimension",{"problem":"Non-Clifford target","method":"Fixed $n,d$","cost":"The minimum error up to phase is positive.","type":"test","key":"$n$ wires · $d$ levels per wire"},{wires:'n',dims:anyDimension}],'Fixed n and d','Adding more Clifford gates cannot approximate a non-Clifford target arbitrarily well.','For a fixed number of wires and local dimension, only finitely many Clifford operations exist up to global phase. A target outside that set has a closest Clifford at strictly positive distance.',['2003.09412',4,'Thm 1'],['quant-ph/0408190',4,'§IV']]
    ],
    'clifford-t':[
      [["Z rotations · no ancillas",{"problem":"$R_z(θ)$ rotation","method":"Operator norm · typical estimate","cost":"$≈3 log₂(1/ε)$ T gates","time":"Expected $polylog(1/ε)$~Hypothesis 8.3","ancillas":"0","order":12,"key":"$θ$ rotation angle · $ε$ error tolerance"},{wires:'1',also:['cyclotomic']}],'Z rotations','With a factoring oracle you can minimise the T-count even when the global phase must match within $ε$.','Without the oracle, Hypothesis 8.3 puts the expected count within $O(log log(1/ε))$ of the second-best inequivalent solution. The displayed count estimates the cost for a typical angle.',['1403.2975',14,'Props. 8.2, 8.8 & 8.11']],
      [["One qubit · typical T-count, no ancillas",{"problem":"1-qubit channel","method":"Typical · diamond distance","cost":"$≈3 log₂(1/ε)$ T gates~$≈1.5 log₂(1/ε)$ for mixtures","time":"$ε^{−1/2−o(1)}$~$ε^{−1/4−o(1)}$ for mixtures","ancillas":"0","order":13,"key":"$ε$ diamond-distance tolerance"},{wires:'1',also:['cyclotomic']}],'1 qubit','Choosing a circuit at random halves the leading T cost for a typical one-qubit channel.','For any target, minimise the T-count of a single circuit or the largest count in a mixture. The average channel must be within diamond distance $ε$, half the diamond norm of the difference. The estimates are for Haar-typical targets as $ε$ tends to zero.',['2510.05816',2,'Thms 1.2–1.3'],['2510.07627',6,'Thm 1']],
      [["Diagonal n-qubit unitaries",{"problem":"Diagonal unitary","method":"$n$ qubits · worst case","cost":"$Θ(√(2ⁿL)+L)$ T gates","ancillas":"$O(√(2ⁿL)+L)$","order":14,"key":"$L=log(1/ε)$ · $ε$ operator error"},{wires:'n',also:['cyclotomic']}],'n qubits','A basis state selects its own phase from a table of short gate sequences.','The circuit handles arbitrary diagonal phases with operator-norm error at most $ε$. Even adaptive measurements cannot improve the worst-case T scaling.',['2411.04790',4,'Thm 1.2']],
      [["General n-qubit unitaries · L = n + log(1/ε)",{"problem":"General unitary","method":"$n$ qubits · cosine–sine decomposition","cost":"$O(2^{4n/3}B^{2/3}+2ⁿB)$ T gates","ancillas":"$O(2^{2n/3}B^{1/3}+B)$","order":15,"key":"$B=n+log₂(1/ε)$ · $ε$ operator error"},{wires:'n',also:['cyclotomic']}],'n qubits','Grouping controlled rotations that share a target register saves T gates at the cost of more workspace.','A recursive cosine–sine decomposition exposes these groups for any unitary. Starting with zeroed ancillas, the operator-norm error budget $ε$ includes any failure to restore them to zero.',['2509.25702',2,'Thm 1.1 & Def. 1.2']]
    ],
    'clifford-v':[
      [["Z rotations · no ancillas",{"problem":"$R_z(θ)$ rotation","method":"Operator norm","cost":"Minimum V-count with factoring oracle","time":"Expected $polylog(1/ε)$~Hypothesis 27","ancillas":"0","key":"$θ$ rotation angle · $ε$ error tolerance"},{wires:'1'}],'Z rotations','A factoring oracle can find the smallest V-count for a rotation, including its global phase.','The error is at most $ε$ in operator norm. Without the oracle, Hypothesis 27 puts the expected count within $O(log log(1/ε))$ of the third-best inequivalent solution.',['1409.4355',11,'Props. 26, 31 & 32']],
      [["One qubit · typical V-count, no ancillas",{"problem":"1-qubit channel","method":"Typical · diamond distance","cost":"$≈3 log₅(1/ε)$ V gates~$≈1.5 log₅(1/ε)$ for mixtures","ancillas":"0","key":"$ε$ diamond-distance tolerance"},{wires:'1'}],'1 qubit','For a typical target, a random mixture halves the leading V cost even when you count its most expensive circuit.','The two counts are asymptotic minima for Haar-almost every one-qubit unitary channel as $ε$ tends to zero. For mixtures, diamond distance measures the error of the average channel.',['2510.07627',6,'Thm 1']],
      [["Controlled SU(2) blocks",{"problem":"Controlled $SU(2)$ blocks","method":"Numerical benchmarks","cost":"V-count measured at several accuracies. No optimality claim.","type":"test","key":"$SU(2)$ = one-qubit unitaries with determinant 1"},{wires:'2'}],'Controlled gates','The search uses the controlled gate’s block structure to narrow the candidates.','The two-qubit benchmarks compare V counts at several accuracies. For a target $U$ and candidate $W$ of dimension $d$, the error is $√(1−|tr(UW†)|/d)$, which ignores global phase.',['2510.08312',8,'Eq. (5), §3 & Fig. 2']]
    ],
    'cyclotomic':[
      [["One qubit · fixed m ≥ 8 divisible by 4",{"problem":"1-qubit unitary","method":"Fixed $4∣m$, $m≥8$ · up to phase","cost":"$O(log^{1.45}(1/ε))$ gates","time":"$polylog(1/ε)$","ancillas":"0","key":"$m$ phase order · $ε$ allowed error up to phase"},{wires:'1',also:['clifford-t']}],'1 qubit','Even a target that fails the exact entry test can be approximated as closely as you like.','For fixed $m≥8$ divisible by four, $P_m$ is non-Clifford. Solovay–Kitaev uses a finite set of Clifford representatives, $P_m$ and their inverses, and the bound counts every gate.',['2512.20787',11,'Cor. 27'],['2306.13158',2,'Thms 1.1–1.2']],
      [["Clifford+√T · one qubit",{"problem":"1-qubit unitary","method":"Clifford+√T · reusable catalyst","cost":"$≈2.4 log₂(1/ε)$ amortised T states","ancillas":"0","key":"Empirical fit · $ε$ diamond distance"},{wires:'1'}],'Clifford+√T','Adding $√T$ reduced the fitted number of $T$ states per bit of precision from $3.0$ to $2.4$ with a reusable catalyst.','The circuit itself uses no ancillas. The estimate spreads the cost of preparing a catalyst across repeated uses. At each precision from $10^{−3}$ to $10^{−8}$ the authors tested 500 Haar-random targets. This fit gives no worst-case guarantee.',['2609.16659',1,'Fig. 1 & §5 · preprint']]
    ],
    'toffoli-hadamard':[
      [["Real orthogonal gates · three qubits",{"problem":"3-qubit orthogonal matrix","method":"Solovay–Kitaev","cost":"$polylog(1/ε)$ gates","time":"$polylog(1/ε)$","ancillas":"0","key":"$ε$ allowed error"},{wires:'3'}],'3 qubits','A single Toffoli takes care of a negative determinant.','Hadamard and Toffoli gates can approximate every rotation in $SO(8)$ by Solovay–Kitaev. For a target of determinant $−1$, factor out a Toffoli first and approximate the remaining rotation.',['quant-ph/0205115',4,'Thm 3.2'],['2306.13158',2,'Thm 1.2']]
    ],
    'cnot-dihedral':[
      [["Targets outside the group · fixed n and m",{"problem":"Target outside the group","method":"Fixed $n,m$","cost":"The minimum error up to phase is positive.","type":"test","key":"$n$ qubits · $m$ phase order"},{wires:'n'}],'Fixed n and m','Once the target lies outside this group, a longer circuit cannot drive the error to zero.','At fixed width and phase order there are only finitely many affine maps and phase polynomials up to global phase. A loose tolerance can still be met if it reaches the distance to the closest group element.',['1510.02720',3,'Cor. 1 & Thm 1'],['1701.00140',12,'Cor. 6.5 for m = 8']]
    ],
    'qutrit-t':[
      [["One qutrit · up to phase",{"problem":"1-qutrit unitary","method":"Up to phase · Solovay–Kitaev","cost":"$O(log^{1.45}(1/ε))$ gates","time":"$polylog(1/ε)$","ancillas":"0","key":"$ε$ allowed error up to phase"},{wires:'1',also:['cyclotomic']}],'1 qutrit','Choose an approximation first, then minimise its $T$ count if needed.','Solovay–Kitaev approximates any $SU(3)$ target up to phase using finite Clifford representatives, $T$ and their inverses. Exact optimisation applies only to the chosen circuit’s unitary, so another approximation could use fewer $T$ gates.',['2512.20787',11,'Cor. 27'],['2306.13158',2,'Thms 1.1–1.2'],['1803.03228',14,'Approximate synthesis']],
      [["One qutrit · worst case, no ancillas",{"problem":"1-qutrit unitary","method":"Worst-case lower bound","cost":"$≥8 log₆(1/ε)−O(1)$ T gates","ancillas":"0","type":"bound","key":"$ε$ allowed approximation error"},{wires:'1',also:['cyclotomic']}],'Worst case','With too few $T$ gates, even all available circuits together leave gaps in $SU(3)$.','The proof compares the volume of $SU(3)$ with the total volume covered by small neighbourhoods of the circuits. At each sufficiently small $ε$, some target requires the stated count, and the proof gives no matching construction.',['1803.05047',15,'Prop. 4.24']]
    ],
    'qudit-t':[
      [["One qudit · fixed prime p ≥ 5",{"problem":"1-qudit unitary","method":"Fixed prime $p≥5$ · up to phase","cost":"$O(log^{1.45}(1/ε))$ gates","time":"$polylog(1/ε)$","ancillas":"0","key":"$p$ local dimension · $ε$ allowed error up to phase"},{wires:'1',also:['cyclotomic']}],'1 qudit','A cubic phase and a finer linear phase are both viable choices for approximating a single-qudit gate.','Add either cubic $T$ or a linear phase of order $p^k$ with $k≥2$ to finite Clifford representatives. With inverses available, Solovay–Kitaev approximates every target up to phase at fixed $p$.',['2512.20787',11,'Cors. 27–28'],['2306.13158',2,'Thms 1.1–1.2']],
      [["Cubic T · prime p ≥ 5, worst case, no ancillas",{"problem":"1-qudit unitary","method":"Cubic T · worst case, prime $p≥5$","cost":"$≥(p²−1)log_{p(p−1)}(1/ε)$ $−O_p(1)$ nonzero T powers","ancillas":"0","type":"bound","key":"$p$ local dimension · $ε$ operator-norm error"},{wires:'1'}],'Worst case','Even if every nonzero power of cubic $T$ costs just one gate, some targets need a growing number of them.','Count the available circuits and compare their coverage with the volume of $SU(p)$. The distance here includes global phase, and the additive constant can depend on $p$.',['2011.07970',15,'§7, Thm 2']],
      [["Prime-power dimension · linear phase",{"problem":"1-qudit universality","method":"Linear phase · $d=p^a$, $a≥2$","cost":"Sufficient for density if $s∤d$ and $s>π(d−1)/(2 arcsin(1/4))$.","type":"test","key":"$d$ levels · $p$ prime · $s$ phase order"},{wires:'1',also:['cyclotomic']}],'Prime powers','A sufficiently small phase step can certify universality on one cyclic qudit of prime-power dimension.','Add $|j⟩↦e^{2πij/s}|j⟩$ to the full Clifford group. The stated conditions guarantee density up to phase, but falling below the size threshold alone does not rule it out.',['2512.20787',12,'Thm 33(2)']]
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
    ['exact','clifford','unitary',["Clifford circuit on a line",{"problem":"Clifford on a line","method":"$n$ qubits · nearest neighbours","cost":"CX depth $≤6n$","time":"$poly(n)$","ancillas":"0"},{wires:'n'}],'n qubits','On a line of ten qubits, 60 CX layers suffice for any Clifford.','Only neighbouring qubits need to interact. The bound scales linearly with the length of the line, ignores global phase and counts only layers of CX gates.',['2612.39560',11,'Thm 3 · preprint']],
    ['exact','clifford','isometry',["k → n Clifford isometry on a line",{"problem":"Encode on a line","method":"$k→n$ Clifford isometry","cost":"Two-qubit depth $≤4n+3k−2$","ancillas":"0","key":"$k$ inputs · $n$ outputs"},{wires:'n'}],'k → n qubits','A $2→5$ encoder needs five wires in total.','Two wires hold the input and three start in $|0⟩$. In general, all $n−k$ fresh qubits become outputs. A graph-state construction implements the encoder up to phase on a line.',['2212.06928',25,'Def. 3 & Thm 6']],
    ['exact','clifford','state',["Stabilizer state on a line",{"problem":"Prepare a stabilizer state","method":"$n$ qubits · nearest-neighbour line","cost":"CX depth $≤n+⌈n/2⌉+3$","time":"$poly(n)$","ancillas":"0"},{wires:'n'}],'n qubits','Allowing the output qubits to change places reduces the bound to $n+3$ CX layers.','Start all $n$ qubits in $|0⟩$ on a line. If each output has a fixed position, the bound includes another $⌈n/2⌉$ layers.',['2612.39560',18,'Thms 6–7 · preprint']],
    ['exact','clifford-t','isometry',["Isometry search · quantum AND example",{"problem":"Compute a quantum AND","method":"Isometry search · $2→3$ qubits","cost":"4 T gates for this example","ancillas":"0","order":8},{wires:'n',also:['cyclotomic']}],'k → n qubits','The third qubit holds the answer, so the circuit uses three qubits and zero ancillas.','The circuit maps $|x,y,0⟩$ to $|x,y,xy⟩$. The authors found a four-T circuit for this example. For general isometries, A* search with the heuristic in Eq. (28) can minimise T-count up to phase when Cliffords are free.',['2405.19302',22,'Eq. (28), Thm 4.3 & Table 5.2(a)']],
    ['exact','clifford-t','isometry',["k → n isometry over the ring · k < n",{"problem":"$k→n$ isometry","method":"$k<n$ · derived","cost":"Every matrix entry lies in $ℤ[1/√2,i]$.","ancillas":"0","type":"test","order":9,"key":"$k$ inputs · $n$ outputs"},{wires:'n',also:['cyclotomic']}],'k < n qubits','An unused column lets you fix the determinant without changing the isometry.','Complete the prescribed columns to a unitary with entries in the same ring. Rescale one unused column to make the determinant 1. The $n−k$ wires initialised in $|0⟩$ become outputs. This is a consequence of the unitary synthesis theorem.',['1212.0506',4,'Lemmas 5–6 & Cor. 2']],
    ['exact','clifford-t','state',["State preparation over the ring",{"problem":"Pure state","method":"$n$ qubits · derived","cost":"Every amplitude lies in $ℤ[1/√2,i]$.","ancillas":"0","type":"test","order":10},{wires:'n',also:['cyclotomic']}],'n qubits','A pure state specifies just one column of a unitary.','For $n≥1$, complete the normalised state vector to a unitary with determinant 1 and entries in the same ring. Applying it to the all-zero input prepares the state exactly. This follows from the isometry criterion.',['1212.0506',4,'Derived from Lemmas 5–6 & Cor. 2']],
    ['exact','reversible','oracle',["Invertible linear maps · CX only",{"problem":"Minimise CX count","method":"Invertible linear map · all-to-all","cost":"$Θ(n²/log n)$ CX gates in the worst case","time":"$O(n³/log n)$","ancillas":"0","key":"$n$ input bits"},{wires:'n',also:['clifford']}],'Linear maps','One CX can clear a whole block of matching bits in two rows of a binary matrix.','Group rows by their pattern in the current block, then cancel duplicates by adding rows modulo two. With unrestricted connectivity this gives the optimal worst-case gate count up to constant factors.',['quant-ph/0302002',10,'Thm 1']],
    ['exact','reversible','oracle',["Permutations · X, CX and CCX on n ≥ 4 bits",{"problem":"Permutation on $n≥4$ bits","method":"X, CX and CCX","cost":"An odd permutation needs one spare bit. An even one needs none.","ancillas":"0 if even~1 borrowed if odd","type":"test"},{wires:'from4'}],'Permutations','Swapping just two bit strings requires a spare bit once $n≥4$.','Every X, CX or CCX on these wires induces an even permutation, and together they generate all even permutations. For an odd permutation, one spare bit in any initial state suffices and is restored.',['quant-ph/0207001',9,'Lemma 11, Thm 12 & Cor. 13']],
    ['exact','local','unitary',["Arbitrary n-qubit unitary",{"problem":"$n$-qubit unitary","method":"Quantum Shannon decomposition","cost":"$O(4ⁿ)$ CX gates","ancillas":"0"},{wires:'n'}],'n qubits','Separate one qubit at a time to turn a large unitary into four smaller ones.','Three rotations controlled by the remaining qubits connect the four subcircuits. The count covers CX gates and assumes arbitrary one-qubit gates are available.',['quant-ph/0406176',14,'Thm 13 & §5.3']],
    ['exact','local','isometry',["m → n isometry · n > 2",{"problem":"$m→n$ isometry","method":"$n>2$ · column reduction","cost":"$≤2^{m+n}+O(n² 2^m)$ CX gates","ancillas":"0","key":"$m$ inputs · $n$ outputs · $m≤n$"},{wires:'from3'}],'m → n qubits','Only the $2^m$ columns reached by the inputs need a circuit.','Start the $n−m$ new output qubits in $|0⟩$ and reduce the specified columns one by one. Those qubits carry the result, so the circuit needs no workspace beyond its $n$ outputs.',['1501.06911',6,'Thm 2']],
    ['exact','local','isometry',["Sparse isometry W",{"problem":"Sparse isometry $W$","method":"Householder elimination","cost":"$O(n·nnz(W))$ CX gates","ancillas":"1 clean, 1 borrowed","key":"$n$ output qubits · $nnz(W)$ nonzero entries"},{wires:'n'}],'Sparse maps','The CX bound scales with the number of nonzero entries in the matrix.','A clean qubit lets Householder reflections eliminate columns without introducing nonzeros in the remaining columns. This implementation also borrows and restores one qubit beyond the $n$ outputs.',['2006.00016',3,'Table 1 & Lemma 27']],
    ['exact','local','state',["State preparation · N output and address bits",{"problem":"Prepare a state","method":"Optional address register","cost":"$O(2^N)$ gates~Depth $O(N+2^N/(N+m))$","ancillas":"$m$ clean","key":"$N$ output and address qubits · $m$ work qubits"},{wires:'n'}],'n qubits','The same circuit can prepare one state or select among $2^k$ states in superposition.','Start the $n$ output qubits at zero and use $k$ address qubits for coherent selection. Setting $k=0$ gives ordinary state preparation, and both size and depth are worst-case optimal up to constants.',['2202.11302',3,'Thms 1–2']],
    ['exact','qudit-local','state',["Pure state on n qudits · fixed d",{"problem":"Pure state on $n$ qudits","method":"Fixed $d$","cost":"$O(dⁿ)$ two-qudit gates","ancillas":"0","key":"$d$ levels per qudit"},{wires:'n'}],'n qudits','Design the circuit backwards by taking the target state to the all-zero state.','One-qudit gates and singly controlled Householder reflections cancel amplitudes in turn. Reversing the sequence and taking each gate’s adjoint prepares the target without workspace.',['quant-ph/0509161',5,'§5']],
    ['exact','adaptive','channel',["m → n qubit channel",{"problem":"$m→n$ qubit channel","method":"Measurement and reset","cost":"$max(m+1,n)$ total qubits","key":"$m$ input and $n$ output qubits","ancillas":"0 if $n>m$~1 suffices if $n≤m$"},{wires:'n',also:['local']}],'m → n qubits','If the output is wider than the input, the output register alone has room for the entire computation.','Otherwise, one extra qubit suffices. Measurements, reset and discard let a circuit built from arbitrary one-qubit gates and CX reuse its qubits.',['1609.08103',2,'Measured circuit model']],
    ['exact','adaptive','channel',["One-qubit channel · randomness and feedback",{"problem":"1-qubit channel","method":"Randomness and feedback","cost":"1 CX and 4 local operations per run","ancillas":"1 measured"},{wires:'1',also:['local']}],'1 → 1 qubit','A classical coin toss selects one of two small circuits for each run.','Couple the input to a qubit prepared in $|0⟩$ with one CX, measure the auxiliary qubit and apply the correction selected by its outcome. Averaging the two branches gives the target channel with at most four one-qubit operations per run.',['1305.2783',3,'Prop. 1']],
    ['exact','adaptive','channel',["Channel of Kraus rank r ≥ 2",{"problem":"Channel of Kraus rank $r$","method":"$r≥2$ · adaptive readout","cost":"$⌈log₂ r⌉$ rounds","ancillas":"1 resettable probe","key":"$r$ minimum number of Kraus operators"},{wires:'n',dims:anyDimension}],'d → d levels','A single probe can reveal the Kraus label one bit at a time.','Measure and reset the probe after each joint unitary, adapting the next unitary to the record. Discarding the record gives the channel, and each round can cost many elementary gates.',['1611.03463',3,'§III.B & Fig. 2']],
    ['exact','adaptive','measurement',["Instrument · M outcomes, maximum Kraus rank r",{"problem":"Instrument with $M$ outcomes","method":"Adaptive readout · $M≥2$","cost":"$⌈log₂ M⌉+⌈log₂ r⌉$ rounds","ancillas":"1 resettable probe","key":"$r$ max. Kraus rank per outcome"},{wires:'n',dims:anyDimension}],'Instruments','Keep the measurement outcome together with the corresponding quantum state.','For $M≥2$, the first $⌈log₂ M⌉$ probe readings encode the outcome. Up to $⌈log₂ r⌉$ further adaptive readings resolve the Kraus label within that outcome and can then be discarded.',['1611.03463',10,'§IV.E · instrument construction']],
    ['exact','adaptive','measurement',["N-outcome POVM",{"problem":"$N$-outcome POVM","method":"Adaptive binary tree","cost":"$≤⌈log₂ N⌉$ rounds","ancillas":"1 resettable probe"},{wires:'n',dims:anyDimension}],'POVMs','A three-outcome measurement needs at most two yes-or-no readings of the same probe.','For any finite-dimensional system, each probe result selects the next joint unitary in a binary tree. The guarantee covers the outcome probabilities and leaves the post-measurement state unspecified.',['0712.2665',3,'§IV, Eqs. (6a–b)']],
    ['exact','adaptive','measurement',["POVM with postselection",{"problem":"POVM with postselection","method":"Dimension $d$","cost":"Success $≥1/d$ without ancillas, $≥1/8$ with one ancillary qubit.","type":"test"},{wires:'n',dims:anyDimension}],'Postselection','One extra qubit gives a success guarantee that stays constant as the system grows.','Choose a projective measurement at random and reject trials marked as failures. Among successful trials the outcome distribution is exactly that of the requested finite POVM.',['1807.08449',3,'Thm 1'],['2501.09339',4,'Result 1']],
    ['exact','access','block',["Overlap matrix block encoding",{"problem":"Overlap block encoding","method":"State-preparation oracles","cost":"One call each to $L†$ and $R$","ancillas":"$a$ block qubits","key":"$L,R$ state-preparation unitaries"},{wires:'n'}],'Overlaps','Two state-preparation circuits encode the whole matrix of pairwise overlaps.','Let $L$ and $R$ prepare $|ψ_i⟩$ and $|φ_j⟩$ from basis labels and $a$ zero qubits. Apply $R$ then $L†$ to obtain entries $⟨ψ_i|φ_j⟩$ in the block where those qubits start and end at zero.',['1806.01838',43,'Lemma 47']],
    ['approximate','clifford-t','state',["Pure n-qubit state",{"problem":"Pure state","method":"$n$ qubits · vector error","cost":"$O(√(2ⁿL)+L)$ T gates","ancillas":"$O(√(2ⁿL)+L)$","order":21,"key":"$L=log(1/ε)$ · $ε$ vector error"},{wires:'n',also:['cyclotomic']}],'Pure states','Prepare the amplitude magnitudes first, then add their phases with a diagonal circuit.','From all zeros, the circuit reaches Euclidean vector error at most $ε$ and resets its ancillas exactly. The worst-case lower bound matches even for expected T count with adaptive measurements and trace-distance error.',['2411.04790',3,'Thms 1.1 & 4.1']],
    ['approximate','clifford-t','state',["Rank-r mixed state · N = n + ⌈log₂ r⌉",{"problem":"Mixed state of rank $r$","method":"$n$ qubits · purification","cost":"$O(√(2^q L)+L)$ T gates","ancillas":"$q−n$ purifying wires plus workspace","order":22,"key":"$q=n+⌈log₂ r⌉$ · $L=log(1/ε)$"},{wires:'n',also:['cyclotomic']}],'Mixed states','Rank determines how many extra qubits you need to purify a mixed state.','Prepare a pure state on $q$ qubits with vector error at most $ε$. Discard the $q−n$ purifying qubits. The remaining $n$ qubits have trace distance at most $ε$ from the target. This bound follows from pure-state preparation.',['2411.04790',3,'From Thm 1.1 by purification']],
    ['approximate','clifford-t','isometry',["Isometry · K columns in dimension N, error per column",{"problem":"Isometry with $K$ columns","method":"Dimension $N$ · per column","cost":"$Õ(K√N)$ T gates","ancillas":"$Õ(√N)$","order":20,"key":"$N=2ⁿ$ rows · $Õ$ hides log factors"},{wires:'n',also:['cyclotomic']}],'K columns','If only the first $K$ columns matter, you need just $K$ Householder reflections and a diagonal phase correction.','The Euclidean error is at most $ε$ per specified orthonormal column but can be larger on superpositions. The circuit uses an embedding qubit and can borrow extra workspace to save T gates. The omitted factors are logarithmic in $N$ and $1/ε$.',['1812.00954',6,'§4 & Table 1']],
    ['approximate','clifford-t','oracle',["Toffoli · averaged channel, ℓ = ⌈log₂(4/ε)⌉",{"problem":"Multi-controlled Toffoli","method":"Averaged channel · $ℓ=⌈log₂(4/ε)⌉$","cost":"$8ℓ−8$ T gates per branch~$n≥⌈3ℓ/2⌉$","ancillas":"0","order":19,"key":"$n−1$ controls · $ε$ error of the averaged channel"},{wires:'large',also:['cyclotomic']}],'Toffoli','Above the stated threshold, the T-count bound depends only on the allowed error.','For $0<ε<1$, sample a fresh circuit on each call and compute parities on the controls themselves. Every branch runs without measurements, and the averaged channel is within diamond distance $ε$.',['2610.38189',13,'Thm 11 · preprint']],
    ['approximate','adaptive','channel',["One-qubit channel · output trace-norm error",{"problem":"1-qubit channel","method":"Randomness and feedback","cost":"1 CX and $O(log^{3.97}(1/ε))$ local gates","time":"$O(log^{3.97}(1/ε))$","ancillas":"1 measured","key":"$ε$ maximum output trace-norm error"},{wires:'1'}],'1 → 1 qubit','Higher precision increases the number of local gates while the circuit still uses just one CX.','Randomly select a circuit, compile its local operations in a finite Solovay–Kitaev basis and use measurement feedback. The trace-norm guarantee holds for every input state without a reference system.',['1305.2783',4,'Prop. 3 & Eq. (10)']],
    ['approximate','adaptive','measurement',["N-outcome POVM · binary tree",{"problem":"$N$-outcome POVM","method":"Binary tree · derived","cost":"$≤⌈log₂ N⌉$ rounds with approximate joint gates","ancillas":"1 resettable probe","key":"$ε$ allowed error in outcome probabilities"},{wires:'n'}],'POVMs','Divide the allowed error by the depth of the tree, even when the tree has many branches.','For a fixed qubit POVM with $N≥2$, approximate each joint unitary up to phase to operator error $ε/⌈log₂ N⌉$ in a finite inverse-closed gate set dense up to phase. Trace-distance contractivity bounds the total variation error of the outcomes by $ε$.',['0712.2665',3,'Binary tree · §IV'],['2306.13158',2,'Thms 1.1–1.2']],
    ['approximate','access','block',["Sparse matrix block encoding",{"problem":"Sparse block encoding","method":"At most $r$ nonzeros per row and $c$ per column","cost":"4 oracle calls · scale $√(rc)$","ancillas":"$w+3$ block qubits plus workspace","key":"$2^w×2^w$ matrix"},{wires:'n'}],'Sparse matrices','The normalisation depends on the number of nonzeros per row and column, even for an exponentially large matrix.','For $|A_{ij}|≤1$, query the row and column index oracles once each and the exact $b$-bit entry oracle twice. The zero block $U_{00}$ satisfies $‖A−√(rc)U_{00}‖≤ε$ in operator norm.',['1806.01838',43,'Lemma 48']],
    // Counting CNOT layers differs from counting CNOT gates.
    ['exact','clifford','unitary',["Clifford depth · all-to-all",{"problem":"Minimise CX depth","method":"$n$-qubit Clifford · all-to-all","cost":"$(4+o(1))n/log₂ n$ CX layers","time":"Expected $poly(n)$","ancillas":"0","key":"Worst case · $o(1)→0$ as $n$ grows"},{wires:'n'}],'n qubits','For large circuits the leading factor of four is optimal in the worst case.','The randomised compiler returns a circuit in expected polynomial time. A layer can use any disjoint pairs. Single-qubit Cliffords are free, measurements are excluded and global phase is ignored.',['2612.11583',4,'Thm 3.1 · preprint']],
    ['exact','clifford','unitary',["CZ networks · all-to-all",{"problem":"Compile a CZ network","method":"$n$ qubits · all-to-all","cost":"$(1+o(1))n/log₂ n$ CX layers","time":"Expected $poly(n)$","ancillas":"0","key":"Worst case · $o(1)→0$ as $n$ grows"},{wires:'n'}],'n qubits','For CZ networks the leading constant in the worst-case CX depth drops from four to one.','The randomised compiler uses disjoint CX gates in each layer, with any pair allowed. Single-qubit Cliffords are free and there are no measurements. The worst-case lower bound matches the leading term.',['2612.11583',4,'Thm 3.1 · preprint']],
    ['exact','reversible','oracle',["Linear maps · all-to-all CX depth",{"problem":"Minimise CX depth","method":"Invertible linear map · all-to-all","cost":"$(2+o(1))n/log₂ n$ CX layers","time":"Expected $poly(n)$","ancillas":"0","key":"$n$ bits · $o(1)→0$ as $n$ grows"},{wires:'n',also:['clifford']}],'n bits','Disjoint CX gates can run at once, so the scheduling problem is to minimise the number of layers.','With unrestricted connectivity, the preprint gives a matching worst-case lower bound for circuits using only CX gates, with no measurements or extra wires.',['2612.11583',4,'Thm 3.1 · preprint']],
    ['exact','clifford','state',["Stabilizer state · all-to-all depth",{"problem":"Prepare a stabilizer state","method":"$n$ qubits · all-to-all","cost":"$(1+o(1))n/log₂ n$ CX layers","time":"Expected $poly(n)$","ancillas":"0","key":"Worst case · $o(1)→0$ as $n$ grows"},{wires:'n'}],'n qubits','Preparing a stabilizer state from zeros has the same leading CX depth as compiling a CZ network.','The randomised compiler uses disjoint pairs, free single-qubit Cliffords and no measurements. Any pair can interact. The leading constant is optimal in the worst case.',['2612.11583',4,'Thm 3.1 · preprint']],
    ['exact','clifford','state',["Stabilizer state via a graph G",{"problem":"Prepare a stabilizer state","method":"Graph-state construction","cost":"One CZ per edge","ancillas":"0"},{wires:'n'}],'n qubits','Draw one vertex per qubit. Each edge costs one CZ gate.','Choose a graph state equivalent to the target under single-qubit Cliffords. Prepare each vertex in $|+⟩$, apply CZ along every edge, then change the local bases. With all pairs available this costs at most $n(n−1)/2$ CZ gates.',['quant-ph/0308151',3,'Thm 1'],['quant-ph/0307130',3,'Eqs. (9)–(10)']],
    ['exact','clifford','isometry',["Clifford isometries · Choi test",{"problem":"Test a Clifford isometry","method":"$m→n$ qubits","cost":"The Choi state is a pure stabilizer state.","ancillas":"0","type":"test","key":"$m$ inputs · $n$ outputs · $m≤n$"},{wires:'n'}],'m → n qubits','You can test a Clifford encoder by testing one state.','Apply the isometry to one half of each of $m$ Bell pairs to form its Choi state. If that state is a pure stabilizer state, $n−m$ fresh outputs in $|0⟩$ suffice. The test is exact up to global phase.',['2311.06133',8,'Thm 3']],
    ['exact','clifford','channel',["Non-adaptive Clifford channels",{"problem":"Clifford channel","method":"No feedback","cost":"The Choi state is a stabilizer code projector divided by its rank.","ancillas":"Fresh qubits allowed","type":"test"},{wires:'n'}],'Qubit channels','Testing one state tells you whether a feedback-free Clifford circuit exists.','Apply the channel to one half of each input Bell pair. The resulting Choi state must equal the projector onto a stabilizer code divided by its rank. This condition also suffices without classical feedback.',['2311.06133',9,'Thms 4 & 7']],
    ['exact','clifford-t','unitary',["One qubit · minimum T-count",{"problem":"1-qubit unitary","method":"Bloch rotation $B$","cost":"$k$ T gates · optimal","time":"$O(k)$ arithmetic operations for $k>0$","ancillas":"0","order":1,"key":"Least $k$ making all entries of $(√2)^k B$ lie in $ℤ[√2]$","term":"bloch"},{wires:'1',also:['cyclotomic']}],'1 qubit','Read the optimal T-count directly from the rotation of the Bloch sphere.','Use the $3×3$ real rotation $B$ induced by the target. Find the smallest $k≥0$ such that $(√2)^k B$ has entries in $ℤ[√2]$. For a reachable target, this gives the minimum T-count up to global phase. Hadamard has $k=0$ and T has $k=1$.',['1312.6584',5,'Thm 5.1, Lemma 4.10 & Cor. 3.1']],
    ['exact','clifford-t','unitary',["n qubits · reflection synthesis",{"problem":"$n$-qubit unitary with entries in $ℤ[1/√2,i]$","method":"Householder reflections","cost":"$O(4ⁿnκ)$ total gates","time":"$poly(2ⁿ,4ⁿnκ)$","ancillas":"≤ 2","order":4,"key":"$(√2)^κ$ = common denominator of $U$","term":"matrix"},{wires:'n',also:['cyclotomic']}],'n qubits','Two spare qubits let you build the unitary with one reflection per column.','One qubit selects the two halves of the enlarged space. The second helps implement each reflection. Choose an integer $κ≥1$ so that every entry of $(√2)^κ U$ lies in $ℤ[√2,i]$.',['1306.3200',1,'Thm 2'],['liTwoQubit',null,'Table I · time estimate']],
    ['exact','clifford-t','isometry',["m → n isometry · reflection synthesis",{"problem":"$m→n$ isometry with entries in $ℤ[1/√2,i]$","method":"Reflections · derived","cost":"$O(n2^{m+n}(κ+1))$ total gates","ancillas":"≤ 2","order":7,"key":"$m$ inputs · $n$ outputs · common denominator $(√2)^κ$","term":"rect"},{wires:'n',also:['cyclotomic']}],'m ≤ n qubits','An isometry needs only the reflections for its $2^m$ specified columns.','For each column $u_j$, use the reflection with normal $(|1,j⟩−|0⟩|u_j⟩)/√2$. The normals are mutually orthogonal. Two work qubits beyond the $n$ outputs suffice if $(√2)^κ U$ has entries in $ℤ[√2,i]$ for $κ≥0$.',['1306.3200',2,'From Lemmas 1–2']],
    ['exact','clifford-t','unitary',["Repeat-until-success · entries in ℚ(ζ₈)",{"problem":"Unitary with entries in $ℚ(ζ₈)$","method":"Repeat until success","cost":"Exact on success, unbounded retries","ancillas":"≤ 2 per attempt","order":6,"key":"$ζ₈=e^{iπ/4}$"},{wires:'n',also:['adaptive','cyclotomic']}],'n qubits','A failed attempt leaves the input intact up to phase, so you can try again.','Entries in $ℚ(ζ₈)$ suffice for an exact success branch up to global phase. A measurement tells you whether it succeeded. There is no fixed limit on the number of attempts.',['1404.5320',13,'Cor. 21']],
    ['approximate','clifford-t','unitary',["General n-qubit unitaries · Frobenius error",{"problem":"General unitary","method":"$n$ qubits · reflections","cost":"$O(4ⁿn(n+L))$ total gates","ancillas":"≤ 2","order":18,"key":"$L=log(1/ε)$ · $ε$ Frobenius error"},{wires:'n',also:['cyclotomic']}],'n qubits','With just two spare qubits, you can approximate an arbitrary unitary by a sequence of reflections.','Round the reflection vectors to values that admit exact Clifford+T synthesis. The final Frobenius error is at most $ε$, and the gate count includes every Clifford gate.',['1306.3200',1,'Thm 1']],
    ['approximate','clifford-t','unitary',["Block flattening · L = n + log₂(1/ε)",{"problem":"$n$-qubit unitary","method":"Block flattening · $B≤2ⁿ$","cost":"$O(n2^{5n/4}B^{5/8})$ T gates","ancillas":"$O(2ⁿ√B)$ clean","order":16,"key":"$B=n+log₂(1/ε)$ · $ε$ operator error"},{wires:'from2',also:['cyclotomic']}],'n qubits','The compiler encodes all the matrix entries at once, then recovers the target by amplification.','The method needs certified entry approximations at arbitrary precision and $0<ε<1/2$. The operator-norm error bound includes restoring the zeroed workspace.',['2608.17846',1,'v2 · Thm I.1 & Def. II.1']],
    ['approximate','clifford-t','unitary',["Block-sparse simulation · N = 2ⁿ, L = n + log₂(1/ε)",{"problem":"$n$-qubit unitary","method":"Block-sparse simulation · $B≤N$","cost":"$O(n³(N^{8/7}B^{3/7}+NB))$ T gates","ancillas":"$O(nN)$ clean","order":17,"key":"$N=2ⁿ$ · $B=n+log₂(1/ε)$"},{wires:'large',also:['cyclotomic']}],'n qubits','Even a dense target can be synthesised by simulating sparse pieces of its generator.','Split a Hermitian logarithm of the unitary into block-sparse matrices. For sufficiently large $n$ and $0<ε<1/2$, the operator-norm error budget $ε$ includes restoring the workspace to zero.',['2610.18589',11,'Thm 4 & Def. 1 · preprint']],
    ['exact','clifford-v','unitary',["Pauli+V · projective one-qubit synthesis",{"problem":"1-qubit unitary","method":"Pauli+V · up to phase","cost":"$≤L$ V gates","ancillas":"0","key":"$5^L$ = sum of four integer squares"},{wires:'1'}],'1 qubit','With only Pauli gates free, four integers certify that the target is reachable up to global phase.','A representative must have the form $5^{−L/2}(aI+ibX+icY+idZ)$ with integers satisfying $a²+b²+c²+d²=5^L$. Factoring this representation constructs the circuit, so the test is also sufficient.',['1303.1411',3,'Thms 1–2']],
    ['approximate','clifford-v','unitary',["Axial rotations · randomised search",{"problem":"$R_z(θ)$ rotation","method":"Randomised search · trace overlap","cost":"$≤4 log₅(1/ε)+O(1)$ V gates","time":"Expected $polylog(1/ε)$~Conjecture 1","ancillas":"0","key":"$θ$ rotation angle · $ε$ trace-overlap error tolerance"},{wires:'1'}],'1 qubit','The compiler samples candidates and returns one circuit, so execution needs no random choices.','For sufficiently small $ε$, the target $U$ and approximation $W$ satisfy $√(1−|tr(UW†)|/2)<ε$, independent of global phase. Conjecture 1 underlies the expected search time.',['1303.1411',6,'Problem 1, Conj. 1 & Thm 3']],
    ['exact','cyclotomic','unitary',["One qubit · diagonal phase, 4 divides m",{"problem":"Diagonal 1-qubit gate","method":"$diag(1,z)$","cost":"Exactly the phases $z^m=1$.","ancillas":"0","type":"test","key":"$z$ target phase · $m$ phase gate order"},{wires:'1',also:['clifford-t']}],'1 qubit','For Clifford+$T$, the only possible relative phases are multiples of $π/4$.','More generally, with $4∣m$, every reachable $z$ is a power of $e^{2πi/m}$. If $s$ is the odd part of $m$, the ring $ℤ[1/2,e^{2πi/m}]$ contains additional unit-modulus values exactly when no positive $r$ satisfies $2^r≡−1$ modulo $s$.',['1501.04944',12,'Thm 5.2 & Cor. 5.4']],
    ['exact','toffoli-hadamard','unitary',['Global synthesis · parity reduction',{
      problem:'Orthogonal matrix on 1–3 qubits',method:'Global synthesis',
      cost:'$O(1)$ gates for 1–2 qubits~$O(k)$ for 3 qubits when $k>0$',
      key:'$k$ is the least integer $k≥0$ such that $(√2)^k U$ has integer entries.'
    },{wires:{
      1:{problem:'1-qubit orthogonal matrix',cost:'$O(1)$ gates~$k≤1$'},
      2:{problem:'2-qubit orthogonal matrix',cost:'$O(1)$ gates~$k≤2$'},
      3:{problem:'3-qubit orthogonal matrix',cost:'$O(k)$ gates for $k>0$~$O(1)$ for $k=0$'}
    }}],'1, 2 or 3 qubits','Each step lowers the denominator exponent of the whole matrix.',[
      ['1 qubit.','At $k=1$, a Hadamard reduces the matrix to a signed permutation.'],
      ['2 qubits.','Pair rows of $(√2)^k U$ with the same parity pattern and apply a Hadamard. At most two reductions suffice.'],
      ['3 qubits.','For $k≥2$, each of the 14 parity patterns admits a constant-cost reduction. The cases $k≤1$ take a constant number of gates.']
    ],['2305.11305',11,'§§5.2–5.3, Props. 8–11']],
    ['exact','cnot-dihedral','unitary',["Parity networks · Gray-Synth",{"problem":"Phase polynomial","method":"Gray-Synth · phase order $m$","cost":"Heuristic CX count","ancillas":"0"},{wires:'n'}],'n qubits','Reuse a parity that is already on a wire to avoid computing the next one from scratch.','Gray-Synth inserts rotations in multiples of $2π/m$ as the required parities appear, then corrects the final invertible linear map. It preserves the target up to global phase with no guarantee of minimum $CX$ count.',['1712.01859',12,'Alg. 1 & Example 4.2']],
    ['exact','cnot-dihedral','unitary',["Dyadic phases · order 2ᵏ, k ≥ 2",{"problem":"Dyadic phase polynomial","method":"Order $2^k$, $k≥2$","cost":"Parity weights at most $min(n,k)$ suffice.","type":"test","key":"$n$ input bits · weight counts bits in the parity"},{wires:'n'}],'n qubits','The more bits a parity involves, the fewer distinct phase exponents you need to keep.','For a reachable circuit, reduce the exponent of each $j$-bit parity modulo $2^{k−j+1}$ for $j≤k$, then append the linear map. For affine circuits, keep the bit flips and the overall phase as well.',['2612.09396',11,'Defs. 5.1, 5.5 & Lemmas 8.2–8.3']],
    ['exact','cnot-dihedral','unitary',["Disjoint CCZ gates · no Hadamards",{"problem":"$m$ disjoint CCZ gates","method":"No Hadamards or measurements","cost":"$6m+1$ T gates · optimal in this model","ancillas":"Clean ancillas allowed"},{wires:'triples'}],'m ≥ 1 triples','Compiling two disjoint $CCZ$ gates together cuts the $T$ count from $14$ to $13$.','The matching lower bound for $m$ disjoint gates allows $CX$, $T$, free diagonal Cliffords and clean ancillas, with no measurements. It leaves optimality with arbitrary intermediate Clifford gates open.',['2610.01024',22,'v3 · Cor. 13 & Thm 35']],
    ['exact','qutrit-t','unitary',["Controlled qutrit circuits · k controls",{"problem":"Controlled qutrit circuit","method":"$N$ gates, $k$ controls","cost":"$O(N k^{3.585})$ gates","ancillas":"0"},{wires:'from2',also:['cyclotomic']}],'k ≥ 1 controls','Run the original circuit only when every control is in $|2⟩$.','Add controls to each of the $N$ gates from $CX$, $S$, $H$ and $T$ using the same library. Keep the paper’s phase convention because a phase on the active branch becomes a relative phase.',['2204.00552',11,'§3.4, Thm 1']],
    ['exact','qutrit-r','unitary',["One qutrit · reflection library",{"problem":"1-qutrit unitary","method":"Clifford+R","cost":"The entries lie in $ℤ[ζ₃,1/(1−ζ₃)]$.","ancillas":"0","type":"test","key":"$R=diag(1,1,−1)$ · $ζ₃=e^{2πi/3}$"},{wires:'1'}],'1 qutrit','Test the nine entries of the unitary to decide whether an exact circuit exists.','Each entry must be an integer combination of $1$ and $ζ₃$ divided by a nonnegative power of $1−ζ₃$. When all nine pass, column reduction constructs the circuit.',['2311.08696',15,'Cor. 5.8 & Alg. 1']],
    ['approximate','qutrit-r','state',["Two nonzero amplitudes · conditional",{"problem":"Two-amplitude state","method":"Conjecture 29 · fixed $n$","cost":"$≤4 log₃(1/ε)$ $+O(log log(1/ε))$ R gates","time":"Expected $polylog(1/ε)$","ancillas":"0 for R, 1 borrowed for T","key":"$n$ qutrits · $R$ flips the sign of $|2⟩$ · $ε$ vector error"},{wires:'n',also:['qutrit-t','cyclotomic']}],'n qutrits','The two occupied basis states can be any pair of strings in the qutrit register.','Starting from zero, the method assumes Conjecture 29 on solving a norm equation and sufficiently small vector error $ε$. With one reusable borrowed qutrit, each reflection costs 39 T gates, giving at most $156 log₃(1/ε)+O(log log(1/ε))$ T gates.',['1504.03383',6,'Lemmas 11–12 & Conj. 29'],['2202.09235',9,'Thm 22 & discussion']],
    ['approximate','qutrit-r','unitary',["General position · conditional, fixed n",{"problem":"General-position unitary","method":"Conjecture 29 · fixed $n$ qutrits","cost":"$O_n(log(1/ε))$ R or T gates","ancillas":"0 for R, 1 borrowed for T","key":"$R$ flips the sign of $|2⟩$ · $ε$ operator error"},{wires:'n',also:['qutrit-t','cyclotomic']}],'n qutrits','The reflection count grows logarithmically with $1/ε$ for a fixed number of qutrits.','The constant may depend on $n$. For a unitary in general position, decompose it into two-level reflections and approximate up to global phase under Conjecture 29 for sufficiently small $ε$. Each R gate can instead use 39 T gates and the same borrowed qutrit throughout.',['1504.03383',8,'Thm 21 & Conj. 29'],['2202.09235',9,'Thm 22 & discussion']],
    ['exact','qudit-t','unitary',["Cubic phases · Fourier-free circuits",{"problem":"Cubic phase polynomial","method":"$m$ weighted cubes supplied","cost":"$≤m$ nonzero cubic powers"},{wires:'n'}],'Prime d ≥ 5','Each nonzero weighted cube of a linear form costs one cubic phase gate.','For prime $p≥5$, compute each form with SUM and field multipliers, apply a power of the cubic phase gate, and handle lower degrees with $Z$ and $S$. The cost excludes finding a minimum decomposition.',['1902.05634',5,'Lemma 2 & App. A']],
    ['exact','qudit-t','unitary',["Zero-controlled shift · odd prime d",{"problem":"Zero-controlled shift","method":"Odd prime $d$ · up to phase","cost":"$2d−1$ linear phase gates","ancillas":"0","key":"$d$ levels · phase order $d²$"},{wires:'2',dims:['qutrit','qudit'],also:['cyclotomic',['qutrit-t','qutrit']]}],'2 qudits','Add one modulo $d$ to the target only when the control is $|0⟩$.','With $ζ_{d²}=e^{2πi/d²}$, use Cliffords and $2d−1$ applications of $D|j⟩=ζ_{d²}^{j}|j⟩$ or its inverse, where $D$ is qutrit $T$ up to a Clifford at $d=3$. The shorter circuit with $d$ applications leaves a control-dependent phase.',['2304.12504',4,'Eq. (11) & Prop. 3.4']],
    ['exact','qudit-t','state',["W state · N = dⁿ, fixed odd prime d",{"problem":"$W$ state","method":"$N=dⁿ$ wires · odd prime $d$","cost":"$O(N)$ linear phase gates in $n$ spread layers","key":"$d$ levels per wire"},{wires:'power',dims:['qutrit','qudit'],also:['cyclotomic',['qutrit-t','qutrit']]}],'N qudits','Start with one excitation and spread it equally across $d$ times as many wires in each layer.','With $ζ_{d²}=e^{2πi/d²}$, use Cliffords and $D|j⟩=ζ_{d²}^{j}|j⟩$ to prepare the qubit $W$ state up to phase in the $|0⟩,|1⟩$ levels. For $d=3$, $D$ differs from qutrit $T$ by a Clifford, and $W_3$ takes three $T$ gates.',['2304.12504',7,'Prop. 3.14 & Cor. 3.7']],
    ['approximate','qudit-t','unitary',["One qudit · linear phase of order s",{"problem":"1-qudit universality","method":"Linear phase · odd prime $p$","cost":"Dense up to phase exactly when the order $s$ does not divide $p$.","type":"test","key":"$p$ local dimension · $s$ phase order"},{wires:'1',dims:['qutrit','qudit'],also:['cyclotomic',['qutrit-t','qutrit']]}],'Odd prime p','For a single qutrit, the phase of order nine passes this test and a phase of order three fails it.','In odd prime dimension, add $|j⟩↦e^{2πij/s}|j⟩$ to the full Clifford group. The divisibility test is exact in this setting and does not extend directly to composite dimensions.',['2512.20787',11,'Prop. 15 & Cor. 28']],
    ['approximate','qudit-t','unitary',["One qudit · fixed odd prime p",{"problem":"1-qudit unitary","method":"Fixed odd prime · algebraic gates","cost":"$O(log(1/ε))$ gates · existence only","ancillas":"0","type":"bound","key":"$ε$ allowed error up to phase"},{wires:'1',dims:['qutrit','qudit'],also:['cyclotomic',['qutrit-t','qutrit']]}],'1 qudit','Short circuits exist for every target, but this proof gives no efficient way to find them.','Use finite Clifford representatives, a fixed algebraic non-Clifford gate and inverses, for example qutrit $T$ or cubic $T$ for $p≥5$. After choosing determinant-one phases, density and a spectral gap imply the bound up to phase.',['2512.20787',11,'Cors. 27–28'],['1108.6264',2,'Thm 1'],['quant-ph/0111031',3,'Thm 1'],['2306.13158',4,'§2.2']],
    ['exact','qudit-shift','oracle',["Permutations · fixed odd d ≥ 3",{"problem":"Permutation on $n$ dits","method":"Fixed odd $d≥3$","cost":"$O(ndⁿ)$ controlled shifts","ancillas":"$O(n)$ clean","key":"$d$ levels per dit"},{wires:'n',also:['reversible']}],'n dits','Controlled shifts alone implement every permutation, even in odd composite dimensions such as $d=9$.','Each gate increments the target modulo $d$ when the control is zero. The construction uses initially zero work dits and needs no Fourier gates.',['2307.10095',3,'Thm 2.1']],
    ['approximate','qudit-shift','unitary',["Odd prime dimension · shift and H",{"problem":"Arbitrary computation","method":"Odd prime $d$ · controlled shift and H","cost":"Approximation to arbitrary accuracy is possible. No gate bound given.","ancillas":"Allowed","type":"test","key":"$d$ levels per qudit · $H$ discrete Fourier transform"},{wires:'n'}],'n qudits','Adding a Fourier gate to the controlled shift allows interference and universal approximation.','In odd prime dimension these gates and ancillary qudits can approximate any computation deterministically to any prescribed accuracy. The universality theorem leaves the circuit size open.',['2307.10095',3,'Thm 2.3']],
    ['exact','reversible','oracle',["Permutations · transposition library, fixed d ≥ 3",{"problem":"Permutation on $n$ dits","method":"Single-dit and controlled swaps · fixed $d≥3$","cost":"$O(n dⁿ)$ gates","ancillas":"0 if $d$ is odd~≤ 1 borrowed if $d$ is even","key":"$d$ levels per dit"},{wires:'n',dims:['qutrit','qudit'],also:[['qutrit-t','qutrit'],['cyclotomic','qutrit']]}],'n dits','A permutation of qutrit strings needs no spare qutrit, even for a single swap.','Use single-dit transpositions and a swap of levels $0$ and $1$ controlled on another dit being zero. Even dimensions may require one borrowed dit, while at $d=3$ each gate has constant Clifford+T cost, giving $O(n3ⁿ)$ gates.',['2303.12979',6,'§IV.B, Thm IV.2']],
    ['exact','local','unitary',["Two-qubit gates · fixed wires",{"problem":"2-qubit unitary","method":"Fixed wires · up to phase","cost":"≤ 3 CX and 15 one-qubit rotations","ancillas":"0"},{wires:'2'}],'2 qubits','SWAP already needs all three CX gates if the output wires must stay in order.','Any two-qubit unitary fits the same CX budget up to global phase. The construction also uses at most 15 single-qubit rotations about the $Y$ and $Z$ axes.',['quant-ph/0308006',4,'Thms 5–6']],
    ['exact','local','unitary',["General unitary · m ancillary qubits",{"problem":"$n$-qubit unitary","method":"Trade workspace for depth","cost":"$O(4ⁿ)$ gates~Depth $O(n2ⁿ+4ⁿ/(m+n))$","ancillas":"$0≤m≤2ⁿ$","key":"$m$ work qubits"},{wires:'n'}],'n qubits','Extra qubits let more gates run in parallel while the total size stays $O(4ⁿ)$.','With arbitrary one-qubit gates and CX, the depth bound falls from $O(4ⁿ/n)$ at $m=0$ to $O(n2ⁿ)$ at $m=2ⁿ$.',['2108.06150',4,'Thm 5']],
    ['exact','qudit-local','unitary',["General unitary · fixed d ≥ 3",{"problem":"$n$-qudit unitary","method":"Fixed $d≥3$","cost":"$O(d^{2n})$ two-qudit gates","ancillas":"1 clean","key":"$d$ levels per qudit"},{wires:'n',dims:['qutrit','qudit']}],'n qudits','One clean qudit can serve every multi-controlled gate in the decomposition.','For arbitrary one- and two-qudit gates, the two-qudit gate bound scales with the number of entries in the $dⁿ×dⁿ$ target matrix.',['2303.12979',6,'Thm IV.1']],
    ['exact','qudit-local','isometry',["K prescribed columns · fixed d",{"problem":"Isometry with $K$ columns","method":"$d$ levels per wire · derived","cost":"$O(Kdⁿ)$ two-qudit gates","ancillas":"0","key":"$m$ inputs · $K=dᵐ$ columns · $n$ outputs"},{wires:'n'}],'n qudits','Specifying just a few columns lowers the cost of building the circuit.','The bound follows from one $O(dⁿ)$ Householder step per orthonormal column plus phase corrections, using one-qudit gates and controlled increments. For $m$ inputs, initialise $n−m$ of the $n$ output qudits to zero.',['quant-ph/0509161',14,'§§5, 6.2 & 7.2']],
    ['exact','qudit-local','channel',["Channel with r Kraus operators · fixed d",{"problem":"$m→n$ qudit channel","method":"$r$ Kraus operators · derived","cost":"$O(rd^{m+n})$ two-qudit gates","ancillas":"$⌈log_d r⌉$ environment wires","key":"$m$ inputs · $n$ outputs · $d$ levels per qudit"},{wires:'n'}],'m → n qudits','Store the Kraus label in an environment register, then discard it to obtain the channel.','For $∑_j A_j†A_j=I$, compile the isometry $∑_j A_j⊗|j⟩$ with one-qudit gates and controlled increments. The bound follows from its $dᵐ$ columns on $n+t$ wires, of which $n+t−m$ start at zero and $t=⌈log_d r⌉$ are discarded.',['1611.03463',2,'§II, Eqs. (1)–(2)'],['quant-ph/0509161',14,'§7.2']],
    ['exact','adaptive','measurement',["One-qubit POVM · N ≥ 2 outcomes",{"problem":"1-qubit POVM","method":"$N≥2$ outcomes","cost":"$O(N²)$ gates","ancillas":"$⌈log₂ N⌉$ readout qubits"},{wires:'1',also:['local']}],'1 qubit','Store the outcome in qubits so that all readout can wait until the end.','The circuit combines $N−1$ binary measurement modules built from one-qubit gates and CX. Adding $⌈log₂ N⌉−1$ work qubits beyond the outcome register reduces the gate bound to $O(N log N)$.',['2001.04749',3,'§II & App. B']],
    ['exact','local','block',["Dense matrix · uncompressed FABLE",{"problem":"Dense block encoding","method":"FABLE · $N=2ⁿ$","cost":"$O(N²)$ gates · scale $N$","time":"$O(N²log N)$ angle transform","ancillas":"$n+1$","key":"$N$ rows and columns · $n$ index qubits"},{wires:'n',also:['access']}],'N = 2ⁿ','The block with all auxiliary qubits set to zero at input and output equals $A/N$.','Supply every entry of the real or complex $N×N$ matrix $A$, with $|A_{ij}|≤1$. The circuit uses CX and one-qubit rotations, keeping even the smallest rotations to preserve exactness.',['2205.00081',3,'Thm 1 & §IV']],
    ['approximate','adaptive','unitary',["Clifford+CS · repeat-until-success",{"problem":"1-qubit unitary","method":"Clifford+CS · repeat until success","cost":"First attempt succeeds with probability $≥1−p$","ancillas":"1","key":"$p$ allowed failure probability · CS controlled-S"},{wires:'1'}],'1 qubit','Choose how often the first attempt may fail independently of the accuracy required on success.','For $U∈SU(2)$, $p∈(0,1)$ and $ε∈(0,2)$, synthesise a $4×2$ isometry over $ℤ[i,1/(1+i)]$ and measure the auxiliary qubit. Success gives operator error at most $ε$, while failure requires an updated target or a fallback circuit.',['2604.20033',4,'§§2.5 & 3.1']],
    ['approximate','clifford-t','oracle',["Sparse QROM · s nonzero m-bit words",{"problem":"Sparse memory lookup","method":"QROM · $s$ nonzero $m$-bit words · fixed error","cost":"$O(min{s,√(sm)})$ T gates","ancillas":"$O(m+log s+c)$~$c=min{s,√(sm)}$","order":24},{wires:'from3',also:['adaptive','access','cyclotomic']}],'2ⁿ addresses','At fixed accuracy, the T cost depends on the nonzero words and their width, regardless of the address length.','For $s,m≥2$ and fixed $0<ε<1/128$, an adaptive circuit uses a random hash to check each lookup. Every random choice meets the resource bounds, while the averaged channel has diamond-norm error at most $ε$.',['2607.28260',21,'Thm 3.4']],
    ['approximate','clifford-t','state',["Sparse pure state · L = log(1/ε)",{"problem":"Sparse pure state","method":"$s$ nonzero amplitudes on $n$ qubits","cost":"$O(a+√(sL)+L)$ T gates~$a=min{s,√(s log(2^{n+1}/s))}$","order":23,"key":"$L=log(1/ε)$ · $ε$ trace distance"},{wires:'n',also:['cyclotomic']}],'n qubits','Prepare just the nonzero amplitudes on short labels, then map them to their full basis states.','Prepare a state on the short labels, load the corresponding basis strings, then erase the labels. For $1≤s≤2ⁿ$ and $0<ε<1$, the final state is within trace distance $ε$ of the target.',['2607.28260',23,'Thm 4.2']],
    ['approximate','clifford-t','block',["Sparse block encoding · L = log(1/ε)",{"problem":"Sparse block encoding","method":"$2ⁿ×2ⁿ$ matrix · at most $s$ nonzeros per row and column","cost":"$O(√(2ⁿs(n+L))+L)$ T gates","ancillas":"$O(n+log(s/ε))$ block qubits plus workspace","order":25,"key":"$L=log(1/ε)$ · $ε$ operator error"},{wires:'n',also:['access','cyclotomic']}],'2ⁿ × 2ⁿ matrices','Adding a control preserves the T scaling of the sparse block encoding.','For $1≤s≤2ⁿ$, $|a_{ij}|≤1$ and $0<ε<1$, the block selected by zero ancillas satisfies $‖A−αU_{00}‖≤ε$ in operator norm with $α=2·2^{⌈log₂ s⌉}$. Including clean lookup workspace, the total qubit bound scales like the T count.',['2607.28260',30,'Lemma 4.6 & Thm 4.7']],
    ['approximate','clifford-t','block',["Real matrix · pre-rotated construction",{"problem":"Parallel block encoding","method":"Real $N×N$ matrix","cost":"T-depth $O(log N+log(α/ε))$~$O(N²)$ total qubits","order":26,"key":"$α=‖A‖_F$ · $ε$ operator error"},{wires:'n',also:['access','cyclotomic']}],'N = 2ⁿ','Preparing rotations in parallel buys logarithmic T depth at the cost of quadratic space.','For a classically supplied real matrix $A$ and $0<ε<α$, the block selected by zero ancillas satisfies $‖A−αU_{00}‖≤ε$ in operator norm. T depth counts sequential layers of T gates.',['2206.03505',3,'Table I & Eqs. (48)–(49)']]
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
  function fold(s){return s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[-–‐]/g,' ')}
  const keys=new Map(Object.keys(PAPERS).map(k=>[PAPERS[k].id,k]));
  // This paper has a journal DOI. Do not construct an arXiv URL for it.
  PAPERS.liTwoQubit={title:'Fast exact synthesis of two-qubit unitaries using a near-minimum number of T gates',
    authors:'Longcheng Li, Cheng Guo, Qian Li, Xiaoming Sun',short:'Li et al.',year:2023,topic:'Synthesis',
    venue:'Phys. Rev. A 107, 042424',url:'https://doi.org/10.1103/PhysRevA.107.042424'};
  keys.set('liTwoQubit','liTwoQubit');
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
  const resultText=result=>Array.isArray(result)?result.flat(Infinity).join(' '):result;
  for(const [slug,,description] of families){
    for(const [mode,groups] of Object.entries(modes)){
      for(const row of groups[slug]||[]){
        const [[nameOfCase,comparison,{dims=defaults[slug],also=[],wires,note,proof}={}],scope,condition,result,...refs]=row;
        const kind=kinds.get(row)||'unitary';
        const gates=new Map([[slug,dims]]);
        for(const tag of also){
          const [s,ds]=Array.isArray(tag)?[tag[0],tag.slice(1)]:[tag,dims];
          if(!familyBySlug.has(s)||gates.has(s)||!ds.length||ds.some(d=>!dims.includes(d)))
            throw new Error('Invalid synthesis family for '+nameOfCase);
          gates.set(s,ds);
        }
        const label=typeof comparison==='string'?{problem:nameOfCase,cost:comparison,type:'test'}:comparison;
        // Explicit proof keys belong to a result, independent of filters or row order.
        const claim=proof||[mode,slug,kind,refs[0][0],nameOfCase.replace(/<[^>]*>/g,'')].join('-').replace(/\s+/g,'-');
        const entry={mode,kind,row,dims,wires,label,description,primary:slug,families:gates,id:entries.length,claim};
        entries.push(entry);
        const terms=[nameOfCase,...[label.problem,label.method,label.cost,label.time,label.ancillas,label.key]
          .filter(Boolean).map(s=>s.replace(/[$~{}]/g,' ')),scope,...[condition,resultText(result)].map(s=>s.replace(/[$~{}]/g,''))];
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
        entry.words=fold([...terms,targets[kind],...routes.map(r=>r.name),...refs.map(([id])=>{
          const p=PAPERS[keys.get(id)];
          return [p.authors,p.year,id].join(' ');
        })].join(' '));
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
    const p=PAPERS[keys.get(source)],title=p.title+' · '+where;
    return `<a href="${esc(pageURL(keys.get(source),page))}" title="${esc(title)}" aria-label="${esc(title)}" target="_blank" rel="noopener noreferrer">${esc(p.short)} (${citationYear(p)})</a>`;
  }
  // Structured points are [heading, text, optional subpoints]. Short prose
  // uses sentence boundaries before capitals or formulas, keeping Eq. (28) intact.
  function detailList(detail){
    const points=Array.isArray(detail)?detail:detail.split(/(?<=\.)\s+(?=[A-Z$])/).map(text=>['',text]);
    const line=synthesisGuide.line;
    return '<ul class="sy-points">'+points.map(([title,text,children])=>
      '<li><p>'+(title?'<strong>'+line(title)+'</strong> ':'')+line(text)+'</p>'+
      (children?detailList(children):'')+'</li>').join('')+'</ul>';
  }
  // Each panel opens with the consequence of the result. A compact citation
  // identifies the exact location in each paper linked from the row.
  function detailHTML({row,label}){
    const [,,lead,detail,...sources]=row;
    const line=synthesisGuide.line;
    const stages=label.stages
      ?'<ol class="sy-stages" aria-label="Gate types in circuit order">'+label.stages.map(g=>'<li>'+esc(g)+'</li>').join('')+'</ol>'
      :'';
    const refs=sources.map(([id,,where])=>'<span>'+esc(PAPERS[keys.get(id)].short)+' · '+esc(where)+'</span>').join('');
    return '<div class="sy-body"><p class="sy-lead">'+line(lead)+'</p>'+stages+
      detailList(detail)+'<p class="sy-locations">'+refs+'</p></div>';
  }
  const lines=new Map();
  function field(text){
    if(!text)return '<span class="sy-dash" aria-label="No bound recorded" title="No bound recorded">—</span>';
    if(!lines.has(text))lines.set(text,text.split('~').map((s,i)=>i?'<small>'+synthesisGuide.line(s)+'</small>':synthesisGuide.line(s)).join(''));
    return lines.get(text);
  }
  const symbolHelp={
    tcount:['Minimum T-count','Among all circuits for this target without ancillas, $t$ is the smallest number of T gates. A bound of $10t$ permits ten times that number.'],
    bloch:['Bloch rotation','Let $B$ be the $3×3$ rotation induced by the gate. Choose the smallest $k≥0$ such that $(√2)^k B$ has entries in $ℤ[√2]$. For example, H permutes the Pauli axes up to signs, so $k=0$.'],
    matrix:['Input matrix','Choose $κ≥1$ so that every entry of $(√2)^κ U$ lies in $ℤ[√2,i]$. For example, multiplying H by $√2$ gives integer entries, so $κ=1$ works even though H needs no T gates.'],
    rect:['Isometry matrix','Use the same denominator $(√2)^κ$ for every entry, with $κ≥0$. Multiplying all the entries by this denominator gives numbers in $ℤ[√2,i]$.']
  };
  function parameterKey(label){
    if(!label.key)return '';
    const words=synthesisGuide.line(label.key);
    const tip=label.term?workspaceButton(label.term,words,'sy-key-button'):words;
    return '<small class="sy-key">'+tip+'</small>';
  }
  // Only auxiliary work registers count. An output initialised to zero is still an output.
  const workspaceTypes={
    clean:['Clean','|0⟩','|0⟩','Starts in |0⟩ and returns to |0⟩.'],
    borrowed:['Borrowed','Any state, even unknown','Original state','No initialisation is needed. The circuit restores the original state, including correlations with other registers.'],
    catalytic:['Catalytic','A specified resource state','Same resource state','Supply a particular state, called a catalyst. The circuit returns it unchanged so you can reuse it.'],
    measured:['Measured','|0⟩','Read out','In these channel circuits the auxiliary qubit starts in |0⟩ and is measured to choose a correction.']
  };
  const cleanCaveat='In approximate synthesis, the error bound may include the error in restoring the ancilla.';
  const countRule='Ancillas are additional workspace beyond the input and output registers.';
  const workspaceIntro='A wire initialised to |0⟩ that becomes part of the output does not count.';
  function workspaceButton(key,word,extra=''){
    const label=symbolHelp[key]?.[0]||(key==='all'?'Ancillas explained':word==='catalyst'?'Catalyst explained':word+' ancilla explained');
    return '<button type="button" class="sy-help '+extra+'" data-work="'+key+'" aria-label="'+label+
      '" aria-expanded="false" aria-controls="sy-work-info">'+word+'</button>';
  }
  const infoIcon='<svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor"><circle cx="8" cy="8" r="6.6"/><path d="M8 7v4" stroke-linecap="round" stroke-width="1.5"/><circle cx="8" cy="4.7" r=".95" fill="currentColor" stroke="none"/></svg>';
  const workspaceHeader=mobile=>workspaceButton('all','Ancillas'+infoIcon,mobile?'sy-work-mobile':'sy-work-heading');
  // Only use this in static text, never inside another control or source link.
  const explainTerms=html=>html.replace(/<[^>]+>|\b(clean|borrowed|catalytic|catalyst)\b/gi,(word,term)=>{
    if(!term)return word;
    const key=term.toLowerCase();
    return workspaceButton(key==='catalyst'?'catalytic':key,word,'sy-work-term');
  });
  function workspaceContent(key,approx,measured){
    if(symbolHelp[key]){
      const [name,text]=symbolHelp[key];
      return '<strong>'+esc(name)+'</strong><p>'+synthesisGuide.line(text)+'</p>';
    }
    const caveat=approx?'<p class="sy-work-note">'+cleanCaveat+'</p>':'';
    if(key!=='all'){
      const [name,,,description]=workspaceTypes[key];
      return '<strong>'+name+' ancilla</strong><p>'+math(description)+'</p>'+(key==='clean'?caveat:'');
    }
    const types=['clean','borrowed','catalytic'];
    if(measured)types.push('measured');
    const rows=types.map(k=>{
      const [name,start,end]=workspaceTypes[k];
      return '<tr><th scope="row">'+name+'</th><td>'+math(start)+'</td><td>'+math(end)+'</td></tr>';
    }).join('');
    return '<p>'+countRule+' '+math(workspaceIntro)+'</p>'+
      '<table aria-label="Ancilla states"><thead><tr><th scope="col">Type</th><th scope="col">Initial state</th><th scope="col">Final state</th></tr></thead><tbody>'+rows+'</tbody></table>'+caveat;
  }
  function mountWorkspaceHelp(){
    const list=$('#sy-list'),tip=$('#sy-work-info');
    if(!tip?.addEventListener)return ()=>{};
    let active=null,pinned=false,timer,events;
    const at=node=>node?.closest?.('button[data-work]');
    function hide(){
      if(!active)return;
      clearTimeout(timer);
      active.setAttribute('aria-expanded','false');
      active.removeAttribute('aria-describedby');
      tip.hidden=true;
      active=null;
      pinned=false;
      events.abort();
    }
    function position(){
      if(!active?.isConnected)return hide();
      const rect=active.getBoundingClientRect(),width=document.documentElement.clientWidth,height=window.innerHeight;
      if(!rect.width||rect.bottom<=0||rect.top>=height)return hide();
      const below=height-rect.bottom,above=rect.top;
      tip.style.maxHeight=Math.max(100,Math.max(above,below)-18)+'px';
      const w=tip.offsetWidth,h=tip.offsetHeight;
      const x=Math.min(width-w-10,Math.max(10,rect.left+(rect.width-w)/2));
      const y=below>=h+18||below>=above?rect.bottom+6:rect.top-h-6;
      tip.style.left=x+'px';
      tip.style.top=Math.max(8,Math.min(height-h-8,y))+'px';
    }
    function show(button){
      clearTimeout(timer);
      if(button===active)return;
      hide();
      active=button;
      const table=button.closest('.sy-table');
      const approx=table?table.dataset.precision==='approximate':!!button.closest('.sy-family')?.querySelector('[data-precision="approximate"]');
      tip.dataset.kind=button.dataset.work==='all'?'all':'term';
      tip.innerHTML=workspaceContent(button.dataset.work,approx,table?.querySelector('[data-work="measured"]'));
      tip.hidden=false;
      tip.scrollTop=0;
      active.setAttribute('aria-expanded','true');
      active.setAttribute('aria-describedby',tip.id);
      events=new AbortController();
      position();
      if(!active)return;
      const opts={capture:true,signal:events.signal};
      const outside=e=>{if(!tip.contains(e.target)&&!active.contains(e.target))hide()};
      document.addEventListener('pointerdown',outside,opts);
      document.addEventListener('focusin',outside,opts);
      document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()},opts);
      window.addEventListener('resize',position,opts);
      window.addEventListener('scroll',position,opts);
      window.addEventListener('hashchange',hide,opts);
    }
    function leave(){
      clearTimeout(timer);
      if(!pinned&&!active?.matches(':focus-visible'))timer=setTimeout(hide,170);
    }
    list.addEventListener('pointerover',e=>{
      const button=at(e.target);
      if(button&&e.pointerType!=='touch'&&!pinned)show(button);
    });
    list.addEventListener('pointerout',e=>{
      if(active&&at(e.target)===active&&!active.contains(e.relatedTarget))leave();
    });
    tip.addEventListener('pointerenter',()=>clearTimeout(timer));
    tip.addEventListener('pointerleave',leave);
    list.addEventListener('focusin',e=>{const b=at(e.target);if(b&&b.matches(':focus-visible'))show(b)});
    list.addEventListener('focusout',e=>{if(active&&at(e.target)===active&&!tip.contains(e.relatedTarget))hide()});
    list.addEventListener('click',e=>{
      const button=at(e.target);
      if(!button)return;
      if(button===active&&pinned)return hide();
      show(button);
      pinned=!!active;
    });
    return hide;
  }

  function comparison(items,type,family,mode){
    if(!items.length)return '';
    const test=type==='test',time=items.some(r=>r.label.time),space=items.some(r=>r.label.ancillas);
    const columns=[['problem','Problem'],['cost',test?'Result':'Circuit cost']];
    if(time)columns.push(['time','Classical time']);
    if(space)columns.push(['ancillas','Ancillas']);
    columns.push(['sources','Reference']);
    const header=columns.map(([key,title])=>`<th scope="col" class="sy-${key}">${key==='ancillas'?workspaceHeader(false):title}</th>`).join('');
    const caption={test:'Criteria and guarantees',bound:'Lower bounds and existence',algorithm:'Algorithms'}[type];
    const rows=items.map(item=>{
      const {id,primary,slug,label,row}=item;
      const method=[slug!==primary&&esc(familyBySlug.get(primary)[1]),label.method&&field(label.method)].filter(Boolean).join(' · ');
      const cells=columns.map(([key,title])=>{
        if(key==='problem')return `<th scope="row"><button type="button" class="sy-expand" aria-expanded="false" aria-controls="sy-more-${id}">
          <span>${field(label.problem)}${method?'<small>'+method+'</small>':''}</span></button></th>`;
        if(key==='sources'){
          const check=proofStatus.mark(item.claim,'synthesis',0,true,family+' · '+label.problem.replace(/[$~{}]/g,' '));
          return `<td class="sy-references" data-label="${title}"><div class="sy-ref-group">${check}<div class="sy-sources">${row.slice(4).map(citation).join('')}</div></div></td>`;
        }
        const cell=field(label[key]);
        if(key==='ancillas'){
          const value=label.ancillas==='1 measured'?'1 '+workspaceButton('measured','measured','sy-work-term'):explainTerms(cell);
          const count=label.ancillas||'';
          const note=count.includes('clean')&&count.includes('borrowed')?'Both restored':
            count.includes('borrowed')?'Any state, restored':
            count.includes('clean')?(mode==='exact'?'$|0⟩$ in and out':'Starts in $|0⟩$'):
            count.includes('measured')?'Read for feedback':
            count.includes('catalyst')?'Catalyst restored':'';
          return `<td class="sy-ancillas" data-label="Ancillas"><div>${value}${note?'<small>'+synthesisGuide.line(note)+'</small>':''}</div>${workspaceHeader(true)}</td>`;
        }
        if(key==='cost')return `<td class="sy-cost" data-label="${title}"><div>${explainTerms(cell)}${parameterKey(label)}</div></td>`;
        return `<td class="sy-${key}" data-label="${title}"><div>${cell}</div></td>`;
      }).join('');
      return `<tbody class="sy-row"><tr>${cells}</tr>
        <tr id="sy-more-${id}" hidden><td colspan="${columns.length}" data-target="${item.kind}">${explainTerms(detailHTML(item))}</td></tr></tbody>`;
    }).join('');
    return `<table class="sy-table sy-${type}" data-precision="${mode}" aria-label="${esc(family+' · '+titles[mode]+' · '+caption)}">
      <thead><tr>${header}</tr></thead>${rows}</table>`;
  }
  function section([slug,name],items,mode,dim,guides){
    const group=items.filter(item=>item.slug===slug);
    if(!group.length)return '';
    const parts=Object.keys(modes).filter(m=>group.some(item=>item.mode===m));
    const label=mode==='all'&&parts.length===1?'<span>'+titles[parts[0]]+'</span>':'';
    const guideId='sy-guide-'+slug,open=guides.has(guideId);
    const blocks=parts.map(m=>{
      const relevant=group.filter(item=>item.mode===m);
      const tag=parts.length>1?'<h3>'+titles[m]+'</h3>':'';
      const order=Object.keys(targets);
      const rank=r=>r.label.order??100+order.indexOf(r.kind);
      const tables=[];
      const emit=(rows,kind,label='')=>{
        if(!rows.length)return;
        tables.push((label?'<h4>'+label+'</h4>':'')+comparison(rows,kind,name,m));
      };
      const sorted=relevant.slice().sort((a,b)=>rank(a)-rank(b));
      const algorithms=sorted.filter(i=>!i.label.type&&i.primary===slug);
      if(algorithms.length>6&&algorithms.some(i=>i.kind==='unitary')){
        emit(algorithms.filter(i=>i.kind==='unitary'),'algorithm');
        emit(algorithms.filter(i=>i.kind!=='unitary'),'algorithm','Other targets');
      }else emit(algorithms,'algorithm');
      emit(sorted.filter(i=>i.primary===slug&&i.label.type==='bound'),'bound','Lower bounds and existence');
      emit(sorted.filter(i=>i.primary===slug&&i.label.type==='test'),'test','Criteria and guarantees');
      const also=sorted.filter(i=>i.primary!==slug);
      if(also.length){
        tables.push('<h4>Related results from other gate sets</h4>');
        emit(also.filter(i=>!i.label.type),'algorithm');
        emit(also.filter(i=>i.label.type==='bound'),'bound','Lower bounds and existence');
        emit(also.filter(i=>i.label.type==='test'),'test');
      }
      return tag+tables.join('');
    });
    return `<section class="sy-family" id="sy-${slug}">
      <div class="sy-family-head">
        <h2>${esc(name)}${label}</h2>
        <button type="button" class="sy-definition-toggle" aria-label="Definitions and notation for ${esc(name)}" aria-expanded="${open}" aria-controls="${guideId}">Definitions</button>
      </div>
      <div id="${guideId}" class="sy-guide" ${open?'':'hidden'}>
        ${explainTerms(synthesisGuide.definitions(slug,group,dim))}
      </div>
      ${blocks.join('')}
    </section>`;
  }
  // Data wires only. For rectangular maps count the larger register, for
  // block encodings the encoded matrix. Controls count, workspace does not.
  const sizeLabels={all:'All sizes',1:'1 wire',2:'2 wires',3:'3 wires',n:'Arbitrary n',m:'Arbitrary m × m'};
  function fitsSize(wires,size,d){
    if(size==='all'||size===wires)return true;
    if(wires&&typeof wires==='object')return Object.hasOwn(wires,size);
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
    let query=(params.get('q')||'').trim();
    const guides=new Set();
    const checkLabels={all:'All',none:'Unverified',machine:'Machine verified',human:'Human reviewed'};
    const buckets=Object.keys(checkLabels);
    const requestedCheck=params.get('check');
    let check=buckets.includes(requestedCheck)?requestedCheck:'all';
    let timed=params.get('time')==='1',noExtra=params.get('ancillas')==='0';
    // Match explicit zero-workspace guarantees. Missing, optional and
    // model-dependent workspaces must not be interpreted as zero.
    const zeroWorkspace=r=>r.label.ancillas==='0';
    function withQuery(url,includeQuery=true,s=size,status=check){
      const params=new URLSearchParams();
      if(s!=='all')params.set('size',s);
      if(status!=='all')params.set('check',status);
      if(timed)params.set('time','1');
      if(noExtra)params.set('ancillas','0');
      if(query&&includeQuery)params.set('q',query);
      return params.size?url+(url.includes('?')?'&':'?')+params:url;
    }
    const selected=()=>families.filter(([slug])=>chosen.has(slug));
    const href=(m,t=target,d=dim)=>withQuery(route(m,selected().map(f=>f[0]),t,d));
    const labels=()=>[check!=='all'&&(check==='machine'?'Pending approval':checkLabels[check]),target!=='all'&&targetNames[target],dim!=='all'&&dimensions[dim],size!=='all'&&sizeLabels[size],noExtra&&'No ancillas',timed&&'Classical time bound',...selected().map(f=>f[1])].filter(Boolean);
    const title=()=>[titles[mode]||'Synthesis',...labels()].join(' · ');
    // Each axis narrows the union of selected gate sets. A shared result appears once.
    function results(m,t,slugs,d=dim,requireTime=timed,requireZero=noExtra,width=size){
      const rows=[];
      for(const item of entries){
        if((requireTime&&!item.label.time)||(requireZero&&!zeroWorkspace(item))||(m!=='all'&&m!==item.mode)||!matches(item.kind,t))continue;
        const gates=[...item.families.keys()].filter(g=>item.families.get(g).some(local=>
          (d==='all'||local===d)&&fitsSize(item.wires,width,local)));
        const slug=slugs.size?gates.find(g=>slugs.has(g)):gates[0];
        if(!slug)continue;
        // A single result can have different costs at each supported width.
        const variant=typeof item.wires==='object'&&item.wires?.[width];
        const label=variant?{...item.label,...variant}:item.label;
        rows.push({...item,slug,gates,label});
      }
      return rows;
    }
    function view(){
      const words=fold(query).trim().split(/\s+/);
      const candidates=results(mode,target,chosen);
      // Count all states within the other filters, before selecting a tab.
      const matching=query?candidates.filter(r=>words.every(w=>r.words.includes(w))):candidates;
      const totals={all:matching.length,none:0,machine:0,human:0};
      const rows=matching.filter(item=>{
        const state=proofStatus.state(item.claim,'synthesis',0);
        totals[state]++;
        return check==='all'||state===check;
      });
      const checks=buckets.map(key=>{
        const active=key===check;
        const glyph=key==='all'?'<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 5h1m4 0h9M3 10h1m4 0h9M3 15h1m4 0h9"/></svg>':proofStatus.icon(key);
        return `<button type="button" class="sy-status pv-${key}" role="tab" id="sy-check-${key}" data-status="${key}" aria-controls="sy-list" aria-selected="${active}" tabindex="${active?0:-1}">${glyph}<span>${checkLabels[key]}${key==='machine'?'<small>Pending approval</small>':''}</span><span class="sy-total">${totals[key]}</span></button>`;
      }).join('');
      const available=new Set(results(mode,target,new Set()).flatMap(item=>item.gates));
      const missing=selected().filter(([s])=>!available.has(s)).map(f=>f[1]);
      const canChoose=t=>results(mode,t,chosen).length>0;
      const canChooseDimension=d=>results(mode,target,chosen,d).length>0;
      const limited=check!=='all'||size!=='all'||mode!=='all'||chosen.size||target!=='all'||dim!=='all'||query||timed||noExtra;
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
      const canSize=s=>results(mode,target,chosen,dim,timed,noExtra,s).some(r=>
        !query||words.every(w=>r.words.includes(w)));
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
      const constraint=(name,label,checked,possible)=>
        `<label><input type="checkbox" id="sy-${name}" name="sy-${name}"${checked?' checked':!possible?' disabled':''}><span>${label}</span></label>`;
      const options=`
        <fieldset class="sy-targets"><legend>Target</legend>${radio('all')}${targetGroup}</fieldset>
        <fieldset class="sy-dimensions"><legend>Dimension</legend>${dimensionGroup}</fieldset>
        ${sizeGroup}
        <fieldset class="sy-constraints"><legend>Constraints</legend>
          ${constraint('zero','No ancillas<small>Output wires don’t count.</small>',noExtra,results(mode,target,chosen,dim,timed,true).length)}
          ${constraint('timed','Classical time bound<small>— means no bound listed.</small>',timed,results(mode,target,chosen,dim,true,noExtra).length)}
        </fieldset>
        ${groups('Gate sets',families.slice(0,9))}
        ${groups('Other models',families.slice(9))}`;
      const count=chosen.size+Number(check!=='all')+Number(size!=='all')+Number(target!=='all')+Number(dim!=='all')+Number(timed)+Number(noExtra);
      const overlap=chosen.size>1&&rows.some(r=>r.gates.filter(s=>chosen.has(s)).length>1);
      const summary=`<span>${rows.length} ${rows.length===1?'result':'results'}${overlap?' · Shared results counted once':''}</span>${limited?'<a href="#synthesis">Reset</a>':''}`;
      let list=families.map(f=>section(f,rows,mode,dim,guides)).join('');
      if(check!=='all'&&!rows.length&&matching.length){
        const note={
          none:'No matching results are unverified.',
          machine:'No matching results are awaiting human approval.',
          human:'No matching results have been reviewed by a human.'
        };
        const url=withQuery(route(mode,selected().map(f=>f[0]),target,dim),true,size,'all');
        list=`<p class="sy-empty">${note[check]} <a href="${esc(url)}">Show all ${matching.length} matching ${matching.length===1?'result':'results'}</a></p>`;
      }else if(size!=='all'&&!candidates.length&&canSize('all')){
        const url=withQuery(route(mode,selected().map(f=>f[0]),target,dim),true,'all');
        list=`<p class="sy-empty">No results for this target size. <a href="${esc(url)}">Show all sizes</a></p>`;
      }else if(noExtra&&!candidates.length){
        list='<p class="sy-empty">No result for this selection specifies zero ancillas. Clear the ancilla filter or reset the filters.</p>';
      }else if(timed&&!candidates.length){
        list='<p class="sy-empty">No classical time bound is listed for this selection. Clear the time filter to see all matching results.</p>';
      }else if(!rows.length&&candidates.length){
        list=`<p class="sy-empty">No matches for “${esc(query)}”. <a href="${esc(withQuery(route(mode,selected().map(f=>f[0]),target,dim),false))}">Clear search</a></p>`;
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
      const active=labels();
      const selection=active.length?`<span class="sy-active">${esc(active.join(' · '))}</span>`:'';
      return {tabs,checks,options,summary:selection+summary,list,mobile:count?'Filters ('+count+')':'Filters'};
    }
    const initial=view();
    el.innerHTML=`<article class="sy-page">
      <div class="wrap">
        <div class="sy-heading">
          <h1>Synthesis</h1>
          <label class="sy-search">${icon('search')}<input type="search" id="sy-query" aria-label="Search synthesis results" placeholder="Problem, gate set or author" value="${esc(query)}"></label>
          <button type="button" id="sy-toggle" aria-expanded="false" aria-controls="sy-filters">${icon('filters')} <span>${initial.mobile}</span></button>
        </div>
        <div class="sy-top">
          <div class="paper-views" id="sy-tabs" role="navigation" aria-label="Precision">${initial.tabs}</div>
          <div id="sy-summary" role="status">${initial.summary}</div>
        </div>
        <div class="sy-layout">
          <aside id="sy-filters" aria-label="Filter results">
            <div class="sy-filter-heading">${icon('filters')} Filters</div>
            <div class="sy-review">
              <div id="sy-check-title">Formal checks</div>
              <div id="sy-checks" role="tablist" aria-labelledby="sy-check-title" aria-orientation="vertical">${initial.checks}</div>
            </div>
            <div id="sy-options">${initial.options}</div>
          </aside>
          <div class="sy-results">
            <div id="sy-list" role="tabpanel" aria-labelledby="sy-check-${check}" tabindex="0">${initial.list}</div>
            <div class="sy-links">
              <a href="#open?topic=Synthesis">Open problems in synthesis →</a>
              <a href="#papers?topic=Synthesis">All synthesis papers →</a>
            </div>
          </div>
        </div>
      </div>
      <div id="sy-work-info" class="sy-work-info" role="tooltip" hidden></div>
    </article>`;
    const hideWorkspace=mountWorkspaceHelp();
    $('#sy-list').onclick=e=>{
      const button=e.target.closest('.sy-expand, .sy-definition-toggle');
      if(!button)return;
      const open=button.getAttribute('aria-expanded')!=='true';
      const id=button.getAttribute('aria-controls');
      $('#'+id).hidden=!open;
      button.setAttribute('aria-expanded',String(open));
      if(id.startsWith('sy-guide-')){
        if(open)guides.add(id);
        else guides.delete(id);
      }
    };
    function selectCheck(next){
      if(!buckets.includes(next)||next===check)return;
      check=next;
      update();
      $('#sy-check-'+check)?.focus({preventScroll:true});
    }
    $('#sy-checks').onclick=e=>selectCheck(e.target.closest('[data-status]')?.dataset.status);
    $('#sy-checks').onkeydown=e=>{
      const i=buckets.indexOf(check),n=buckets.length;
      const key={ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key];
      if(!Number.isInteger(key))return;
      e.preventDefault();
      selectCheck(buckets[key]);
    };
    $('#sy-filters').onchange=({target:input})=>{
      if(input.disabled)return;
      if(input.name==='sy-target')target=input.value;
      else if(input.name==='sy-dim')dim=input.value;
      else if(input.name==='sy-size')size=input.value;
      else if(input.name==='sy-timed')timed=input.checked;
      else if(input.name==='sy-zero')noExtra=input.checked;
      else if(input.checked)chosen.add(input.value);
      else chosen.delete(input.value);
      update();
      const same=input.id?'#'+input.id:'#sy-options input[name="'+input.name+'"][value="'+input.value+'"]';
      $(same)?.focus({preventScroll:true});
    };
    $('#sy-query').oninput=e=>{
      query=e.target.value.trim();
      update();
    };
    function update(){
      hideWorkspace();
      history.replaceState(null,'',href(mode));
      lastPage=location.hash;
      document.title=lastTitle=title()+' | Quantum Circuit Zoo';
      const next=view();
      $('#sy-tabs').innerHTML=next.tabs;
      $('#sy-summary').innerHTML=next.summary;
      const sidebar=$('#sy-filters'),offset=sidebar.scrollTop;
      $('#sy-checks').innerHTML=next.checks;
      $('#sy-list').setAttribute('aria-labelledby','sy-check-'+check);
      $('#sy-options').innerHTML=next.options;
      sidebar.scrollTop=offset;
      $('#sy-list').innerHTML=next.list;
      $('#sy-toggle span').textContent=next.mobile;
      // The sidebar stays in view while the new results start at their first row.
      const layout=$('.sy-layout');
      if(layout?.getBoundingClientRect?.().top<0)layout.scrollIntoView({block:'start'});
    }
    $('#sy-toggle').onclick=()=>{
      const open=$('#sy-filters').classList.toggle('open');
      $('#sy-toggle').setAttribute('aria-expanded',String(open));
    };
    return title();
  }
  return {render,forPaper,keywords,searchIndex};
})();
