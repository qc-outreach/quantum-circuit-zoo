'use strict';
// Each result states its own circuit model. The number in each source is a PDF page.
const synthesisData=(()=>{
  const families=[
    ['clifford','Clifford','Qubits use H, S and CX. For qudits the Pauli operators and arithmetic depend on the local dimension.'],
    ['clifford-t','Clifford+T','Qubit T = diag(1, ζ₈). The exact synthesis ring is ℤ[1/√2, i].'],
    ['clifford-cs','Clifford+CS','Clifford gates and controlled S, with CS = diag(1,1,1,i).'],
    ['clifford-v','Clifford+V','V gates are (I ± 2iP)/√5 for P = X, Y, Z. Cliffords are free in the V-count.'],
    ['cyclotomic','Clifford-cyclotomic','On qubits P<sub>m</sub> = diag(1, ζ<sub>m</sub>) and R<sub>m</sub> = ℤ[1/2, ζ<sub>m</sub>]. On qudits the linear phase multiplies |x⟩ by ζ<sub>m</sub><sup>x</sup>. For standard qubit and qutrit T the orders are 8 and 9 respectively, up to Clifford factors.'],
    ['pik','Πₖ programs','Direct sums, tensor products and permutations are available alongside the scalar ζₖ of order 2ᵏ and a fixed square root of X. The cost counts terms in this language.'],
    ['toffoli-hadamard','Toffoli–Hadamard','X, CX, CCX and H all have real matrices.'],
    ['cnot-dihedral','CNOT-dihedral','X, CX and P<sub>m</sub> = diag(1, ζ<sub>m</sub>), up to global phase unless specified. The usual T gate has m = 8.'],
    ['qutrit-t','Qutrit Clifford+T','T = diag(1, ζ₉, ζ₉⁻¹). For exact matrices the choice of Clifford scalars matters.'],
    ['qudit-t','Qudit Clifford+T','The cubic phase gate uses pth roots of unity. The linear phase gate uses roots of order p<sup>k</sup>.']
  ];
  // Local dimension of each wire, independent of circuit width and auxiliary probes.
  // A result covering d = 2, 3 and higher dimensions belongs to all three views.
  const dimensions={all:'All dimensions',qubit:'Qubits',qutrit:'Qutrits',qudit:'Qudits',optical:'Optical modes'};
  const anyDimension=['qubit','qutrit','qudit'];
  const defaults={
    'clifford':['qubit'],'clifford-t':['qubit'],'clifford-cs':['qubit'],'clifford-v':['qubit'],'cyclotomic':['qubit'],
    'pik':['qubit'],'toffoli-hadamard':['qubit'],'cnot-dihedral':['qubit'],'qutrit-t':['qutrit'],'qudit-t':['qudit'],
    'qudit-shift':['qutrit','qudit'],'qutrit-r':['qutrit'],
    'optics':['optical'],'matchgate':['qubit'],'inverse-free':['qubit'],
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
      [["Clifford tableau · all-to-all",{"problem":"Turn a Clifford tableau into a circuit","method":"H, S and CX · any pair can interact","aliases":"Compile a Clifford $n$ qubits · 11 stages · all-to-all","cost":"$O(n²/log n)$ gates","ancillas":"0","stages":["H","CX","S","CX","S","CX","H","S","CX","S","CX"]},{wires:'n'}],'n qubits',"The tableau records which signed Pauli operator each $X$ and $Z$ generator maps to. Find a sequence of H, S and CX gates that implements the same Clifford up to global phase.","Each of the 11 stages uses one kind of gate. A CX stage can span several layers.",['quant-ph/0406196',9,'Thm 8 & Cor. 9']],
      [["Hadamard-free factorisation",{"problem":"Put all Hadamards in one layer","method":"$n$-qubit Clifford circuit","aliases":"Parallelise Hadamards","cost":"One layer of Hadamards","time":{"kind":"worst","value":"$poly(n)$","note":"The input is a Clifford tableau on $n$ qubits. The algorithm uses binary tableau updates to factor it into two Hadamard-free parts, a permutation and one Hadamard layer."},"ancillas":"0"},{wires:'n'}],'n qubits',"Given a Clifford tableau, build an equivalent circuit in which every Hadamard can run at the same time.","Place a Hadamard-free circuit on each side of the Hadamard layer and permute the wires. The resulting circuit implements the Clifford up to global phase.",['2003.09412',4,'Thm 1']],
      [["Three entangling blocks · all-to-all",{"problem":"Group two-qubit gates into three blocks","method":"Clifford circuit · any pair can interact","aliases":"Group entangling gates $n$-qubit Clifford · all-to-all","cost":"$O(n²/log n)$ two-qubit gates~3 blocks of CX or CZ gates","ancillas":"0"},{wires:'n'}],'n qubits',"Build a circuit for a given Clifford using just three blocks of two-qubit gates, with single-qubit gates between them.",'The compiler alternates blocks of CX or CZ gates with single-qubit Cliffords. Each block can use any pair of qubits and may span many layers.',['2310.10882',1,'Compilation algorithm']],
      [["n qudits · fixed dimension d",{"problem":"Find gates for a given qudit Clifford","method":"$n$ qudits · fixed dimension $d≥2$","aliases":"Compile a qudit Clifford $n$ qudits · fixed $d≥2$","cost":"$O(n²)$ one- and two-qudit gates","ancillas":"0","key":"$d$ levels per qudit"},{wires:'n',dims:anyDimension}],'n qudits',"Given the action of a Clifford on the Pauli generators, construct a circuit of one- and two-qudit gates with that action.","The local dimension can be composite. The compiler reduces a symplectic matrix modulo $d$ and tracks the Pauli phases. For any fixed $d≥2$, the resulting circuit implements the Clifford up to global phase.",['quant-ph/0408190',4,'§IV']]
    ],
    'clifford-t':[
      [["Two qubits · near-minimum T-count",{"problem":"Implement a two-qubit gate with few T gates","method":"Near-minimum T-count · up to phase","aliases":"2-qubit unitary","cost":"$≤10t$ T gates","time":{"kind":"worst","value":"$O(t+1)$","note":"For a reachable two-qubit matrix, $t$ is its minimum T-count. The abstract gives linear synthesis time in $t$ without specifying a bit cost. The constant term covers Clifford targets."},"ancillas":"0","order":2,"key":"$t$ = fewest T gates without ancillas","term":"tcount"},{wires:'2',also:['cyclotomic']}],'2 qubits',"For a target reachable without ancillas, build a two-qubit Clifford+T circuit that matches it up to phase with at most ten times the minimum T-count.","If the best circuit uses three T gates, this algorithm guarantees at most thirty. The target must already admit an ancilla-free Clifford+T circuit up to global phase. The compiler runs in time linear in the optimum, but its output may use more T gates.",['liTwoQubit',null,'Abstract']],
      [["One qubit · denominator reduction",{"problem":"Minimise T gates for a one-qubit unitary","method":"Reduce denominators in $ℤ[1/√2,i]$","aliases":"1-qubit unitary Reduce matrix denominators","cost":"$t$ T gates · optimal","time":{"kind":"worst","value":"$O(t+1)$ ring operations","note":"For shortest circuit length $h$, Corollary 1 gives $O(h)$ ring operations or $O(h²)$ bit operations. Here $h=O(t+1)$ because each Clifford block has bounded length.","derived":true},"ancillas":"0","order":0,"key":"$t$ = fewest T gates without ancillas","term":"tcount"},{wires:'1',also:['cyclotomic']}],'1 qubit',"Given a one-qubit unitary $U$, check whether every entry lies in $ℤ[1/√2,i]$ and, if so, implement $U$ exactly with the fewest T gates.","For one qubit, checking the four matrix entries settles exact synthesis. All four entries must lie in $ℤ[1/√2,i]$. If they do, denominator reduction gives a circuit with the fewest T gates. For shortest circuit length $h$, this takes $O(h)$ ring operations or $O(h²)$ bit operations, with $h=O(t+1)$.",['1206.5236',7,'Thm 1, Cor. 1, Algorithm 1 & Thm 2'],['1504.04350',36,'§4.3 · arithmetic framework']],
      [["n qubits · ring entries",{"problem":"Build a circuit for an $n$-qubit unitary","method":"Column reduction · entries in $ℤ[1/√2,i]$","aliases":"$n$-qubit unitary with entries in $ℤ[1/√2,i]$","cost":"$O(3^{2ⁿ}nκ)$ total gates","time":{"kind":"worst","value":"$poly(2ⁿ,3^{2ⁿ}nκ)$","note":"For a $D×D$ matrix with $D=2ⁿ$ and $κ≥1$, each pass scans a column and updates pairs of rows. After $j$ columns the denominator exponent is at most $3^{j}κ$. This gives polynomial work in $D$ and the displayed gate bound using exact ring arithmetic.","derived":true},"ancillas":"≤ 1 clean","order":3,"key":"$(√2)^κ$ = common denominator of $U$","term":"matrix"},{wires:'n',also:['cyclotomic']}],'n qubits',"Given an $n$-qubit unitary over $ℤ[1/√2,i]$, implement it exactly in Clifford+T with at most one clean work qubit.",'Eliminate the columns of $U$ one at a time. The entry condition is necessary and sufficient for exact synthesis. Choose an integer $κ≥1$ so that every entry of $(√2)^κ U$ lies in $ℤ[√2,i]$.',['1212.0506',6,'Thm 1, Lemmas 4–6 & §7 · time derived']],
      [["n qubits · no ancillas",{"problem":"Can this unitary be built without ancillas?","method":"$n$ qubits · test entries and determinant","aliases":"$n$-qubit unitary Exact matrix equality","cost":"Entries in $ℤ[1/√2,i]$ and a determinant constraint depending on $n$.","ancillas":"0","type":"test","order":11},{wires:'n',also:['cyclotomic']}],'No ancillas',"Decide whether an ancilla-free Clifford+T circuit can implement the entire matrix $U$, including its global phase.","Once the entries pass the test, only the determinant remains. For one, two or three qubits the determinant must be an eighth, fourth or second root of unity, respectively. From four qubits onwards it must equal 1. Together these conditions give exact equality, including phase.",['1212.0506',6,'Cor. 2']],
      [["Minimum T-count · up to phase",{"problem":"Minimise T gates for an $n$-qubit unitary","method":"Meet-in-the-middle search · up to phase","aliases":"Meet-in-the-middle · up to phase","cost":"$t$ T gates · optimal","time":{"kind":"worst","value":"$O(2^{nt}poly(t,2ⁿ))$","note":"Count each operation on exact matrix entries at unit cost. Section 5.1 bounds one search with budget $m$. Trying budgets from zero through the optimum $t$ adds at most a polynomial factor.","derived":true},"ancillas":"0","order":5,"key":"$t$ = fewest T gates without ancillas","term":"tcount"},{wires:'n',also:['cyclotomic']}],'n qubits',"For a reachable $n$-qubit target, find and certify an ancilla-free Clifford+T circuit with minimum T-count up to global phase.",'For a reachable target up to phase, try successive T budgets $m$. The search groups candidates that differ by a Clifford. Testing one budget takes $O(2^{nm}poly(m,2ⁿ))$ time and space under unit-cost arithmetic.',['1308.4134',9,'§§5.1–5.2 & Thm 2'],['1606.07413',7,'§4 · parallel implementation']]
    ],
    'clifford-cs':[
      [['Minimum CS-count',{problem:"Minimise CS gates for a two-qubit unitary",method:"Clifford+CS · six-dimensional rotation matrix","aliases":"2-qubit Clifford+CS unitary",cost:'$k$ CS gates · optimal',key:'$k$ = fewest CS gates for this target',"time":{"kind":"worst","value":"$O(k)$ arithmetic operations","note":"For a reachable two-qubit gate, each reduction removes one CS using a bounded number of arithmetic operations. A final Clifford lookup also covers $k=0$. Larger integers can cost more to process."},ancillas:'0'},{wires:'2',proof:'cs-two'}],
        '2 qubits',"Given a two-qubit Clifford+CS unitary, construct an exact circuit with the fewest controlled-S gates and no ancillas.",
        "Each step removes one CS gate. The remaining Clifford costs no CS gates. For a representable target, form its six-dimensional rotation matrix $R$. The minimum CS-count is the smallest integer $k≥0$ for which $(√2)^k R$ has integer entries.",
        ['2001.05997',11,'Thm. 4.15']]
    ],
    'clifford-v':[
      [["One qubit · exact V-count",{"problem":"Minimise V gates for a one-qubit unitary","method":"Clifford+V · full matrix including phase","aliases":"1-qubit unitary Clifford+V · exact matrix","cost":"$k$ V gates · optimal","ancillas":"0","key":"$k$ = least exponent of $√5$ in the denominator","time":{"kind":"worst","value":"$O(k)$ arithmetic operations","note":"Given an exact Clifford+V matrix, reducing the $√5$ denominator exponent by one takes a bounded number of arithmetic operations. The $k=0$ case needs only a Clifford lookup."}},{wires:'1'}],'1 qubit',"Given a one-qubit unitary $U$, check $det(U)^4=1$ and find the least $k≥0$ with $(√5)^k(√2)^ℓ U$ over $ℤ[i]$ for some $ℓ=0,1,2$ to obtain an exact circuit if possible.","The denominators of the matrix entries tell you exactly how many V gates you need. Allow the Clifford phase $e^{iπ/4}$. Exact synthesis requires a fourth root of unity as the determinant and integer real and imaginary parts for all entries of $(√5)^k(√2)^ℓ U$, for some $k≥0$ and $ℓ=0,1,2$. These tests suffice. The smallest such $k$ gives the minimum V-count.",['1409.4355',6,'Eq. (1) & Prop. 7']]
    ],
    'cyclotomic':[
      [["One qubit · phase order m",{"problem":"When do matrix entries guarantee a circuit?","method":"One qubit · $ζ_8 H$ and $P_m$ · $4∣m$, $m≥8$","aliases":"1-qubit unitary","cost":"Having entries in $ℤ[1/2,ζ_m]$ suffices exactly for $m=8,12,16,24$.","ancillas":"0","type":"test","key":"$m$ phase order · $ζ_m=e^{2πi/m}$"},{wires:'1',also:['clifford-t']}],'1 qubit',"For a given phase order $m$, determine whether every one-qubit unitary with entries in $ℤ[1/2,ζ_m]$ has an exact circuit without ancillas.","Only four phase orders let you decide exact synthesis by checking the matrix entries alone. Use $ζ_8 H$ and $P_m=diag(1,ζ_m)$. For every other multiple of four with $m≥8$, even the ring unitaries satisfying $(det U)^m=1$ contain infinitely many cosets of the circuit group.",['1501.04944',12,'Thm 5.1'],['1903.09497',2,'Thm 1.3']],
      [["One qubit · 4 divides m",{"problem":"Minimise phase rotations on one qubit","method":"Free Cliffords · $4∣m$ · up to phase","aliases":"1-qubit unitary","cost":"Minimum $P_m$ count with free Cliffords","ancillas":"0","key":"$P_m=diag(1,e^{2πi/m})$"},{wires:'1',also:['clifford-t']}],'1 qubit',"Given a reachable one-qubit unitary, find a circuit that matches it up to global phase using the fewest $P_m$ gates.","How many elementary phase rotations do you need if Clifford gates are free? For a reachable target, the canonical decomposition minimises the number of $2π/m$ rotations up to global phase. The paper calls $m/2$ the parameter $n$.",['1501.04944',10,'Def. 2.1 & Cor. 4.2']],
      [["Qubits · phase order 2<sup>k</sup>, k ≥ 3",{"problem":"Test an $n$-qubit unitary for exact synthesis","method":"Clifford+$P_m$ · $m=2^k$, $k≥3$","cost":"Every entry of $U$ must lie in $ℤ[1/2,ζ_m]$. With clean workspace this also suffices.","ancillas":"$≤k−2$ clean~$≤k−3$ if $k≥4$","type":"test","key":"$k=log_2 m$ · $ζ_m=e^{2πi/m}$"},{wires:'n',also:['clifford-t']}],'n qubits',"Given a unitary $U$ on $n$ qubits, decide whether Cliffords and a phase of order $2^k$ can implement $U$ exactly with clean work qubits.","To check a target, try writing every entry as a polynomial in $ζ_m$ with integer coefficients divided by a power of two. This test is exact with clean work qubits. The first construction uses at most $k−2$ of them, and the second saves one for $k≥4$.",['2311.07741',6,'Thm 1'],['2508.14674',9,'Cor. 6.4']],
      [
        ["Prime-dimensional qudits · phase order p<sup>k</sup>",{"problem":"Does this qudit unitary need an ancilla?","method":"Prime $p$ · phase order $p^k$ · $k≥3$ if $p=2$, else $k≥2$","aliases":"Linear phase of order $m=p^k$","cost":"Entries in $ℤ[1/p,ζ_m]$ suffice with one clean ancilla. For $n≥2$, add a determinant test to decide if none is needed.","ancillas":"≤ 1 clean","type":"test","key":"$n$ wires · $p$ levels per wire · $ζ_m=e^{2πi/m}$"},{wires:'n',
          dims:anyDimension,also:[['clifford-t','qubit'],['qudit-t','qutrit','qudit'],['qutrit-t','qutrit']],
          note:'A clean ancilla starts and ends in |0⟩. We use the Clifford phases in §7.1. For odd p, the allowed scalars λ satisfy λ<sup>2p</sup> = 1.'
        }],
        'n qudits of prime dimension p',
        "Given an $n$-qudit unitary in prime dimension $p$, test exact synthesis with one clean ancilla and, for $n≥2$, without one.",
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
      [["Qubits · phase order 3 × 2<sup>k</sup>, k ≥ 3",{"problem":"Can Cliffords and $P_m$ realise this unitary?","method":"$n$ qubits · $m=3·2^k$, $k≥3$","cost":"Every entry of $U$ must lie in $ℤ[1/2,ζ_m]$. With clean workspace this also suffices.","ancillas":"$≤k−1$ clean","type":"test","key":"$m$ phase order · $ζ_m=e^{2πi/m}$"},{wires:'n'}],'n qubits',"Given an $n$-qubit unitary, decide whether its entries allow an exact circuit with a phase of order $m=3·2^k$.","A phase of order $24$ is the first example in this family, and two clean qubits suffice at that order. For every $m=3·2^k$ with $k≥3$, the test is exact. Each matrix entry must be an integer polynomial in $ζ_m$ divided by a power of two.",['2508.14674',12,'Cor. 7.8']],
      [["Qutrits · phase order 3<sup>k</sup>, k ≥ 2",{"problem":"Build a circuit for an $n$-qutrit unitary","method":"$G_k$ · $k≥2$ · entries in $ℤ[1/3,ζ_{3^k}]$","aliases":"$n$-qutrit unitary Phase order $3^k$, $k≥2$","cost":"$O((n+k)2^{3^{n+k−1}}ℓ)$ gates~$G_k$ library, $ℓ>0$","ancillas":"$≤k+1$ initialised to $|0⟩$","key":"$ℓ$ least exponent clearing denominators with $1−ζ₃$"},{wires:'n',dims:['qutrit'],also:['qutrit-t','qudit-t']}],'n qutrits',"Given a unitary with entries in $ℤ[1/3,ζ_{3^k}]$, construct an exact $G_k$ circuit using clean qutrits and bound its gate count for $ℓ>0$.","The gate bound grows doubly exponentially with the number of qutrits. The ancilla bound depends only on the phase order. The gates $X$, $CX$, $CCX$, $H$ and $|x⟩↦ζ_{3^k}^{x}|x⟩$ form the library $G_k$. With workspace it implements exactly the unitaries with entries in $ℤ[1/3,ζ_{3^k}]$, where $ζ_m=e^{2πi/m}$. At $k=2$ this phase is T up to a Clifford. A variant uses $k$ clean qutrits. Converting to Clifford plus the phase can require one more borrowed qutrit.",['2405.08136',10,'Remark 6.2, Thms 6.3, 7.2 & Prop. A.8']]
    ],
    'toffoli-hadamard':[
      [["Orthogonal matrices · common denominator (√2)ᵏ",{"problem":"Test a real $n$-qubit gate for exact synthesis","method":"$X$, $CX$, $CCX$ and $H$ · common denominator","aliases":"$n$-qubit real orthogonal matrix","cost":"$(√2)^k U$ has integer entries for some $k≥0$.","ancillas":"1 clean suffices","type":"test","key":"$k$ common exponent for all entries"},{wires:'n'}],'n qubits',"Given a real orthogonal matrix $U$, decide whether a Toffoli–Hadamard circuit with one clean work qubit can implement it exactly.","One power of $√2$ must clear the denominators of the entire matrix at once. If scaling the orthogonal target by $(√2)^k$ makes all entries integers, one clean qubit suffices for exact synthesis. Every circuit in this library with clean workspace passes that test.",['1908.06076',12,'Cor. 5.11']],
      [["Householder synthesis · denominator exponent k > 0",{"problem":"Build a real gate from reflections","method":"$n$ qubits · least denominator exponent $k>0$","aliases":"$n$-qubit orthogonal matrix Householder reflections · $k>0$","cost":"$O(4ⁿ n k)$ gates","ancillas":"1 clean plus generator workspace","key":"$k$ least exponent clearing denominators with $√2$"},{wires:'n'}],'n qubits',"Given a real orthogonal matrix $U=M/(√2)^k$ with integer matrix $M$ and positive least exponent $k$, build an exact circuit using Householder reflections.",'Write $U=M/(√2)^k$ with integer $M$ and take the least $k$, assumed positive. The extra qubit starts and ends in $|0⟩$ and is separate from the workspace for elementary generators.',['2305.11305',8,'§4, Prop. 6']],
      [["Exact encoded simulation · t gates from {H, controlled-S}",{"problem":"Simulate a complex circuit with real gates","method":"$t$ H and controlled-S gates · one encoding qubit","aliases":"$t$ gates from H and controlled-S","cost":"$≤4t$ gates~1 encoding qubit"},{wires:'n'}],'Complex circuits',"Given a circuit of Hadamards and controlled-$S$ gates, construct a Toffoli–Hadamard circuit with the same action on the encoded amplitudes.","An extra qubit stores the real and imaginary parts of each amplitude separately. Keep each Hadamard and replace each controlled-$S$ with two Toffolis and two Hadamards. The simulation is exact on the encoded state, even though real gates alone cannot approximate every complex unitary on the original wires.",['quant-ph/0301040',3,'Thm 2']]
    ],
    'cnot-dihedral':[
      [["Phase polynomials · order m",{"problem":"Can a circuit realise this bit map and phase?","method":"Multilinear phase polynomial modulo $m$","aliases":"Phase order $m$","cost":"Degree-$j$ coefficients must be divisible by $2^{j−1}$ modulo $m$. For $m=2^k$ the degree is at most $k$.","type":"test","key":"$j$ variables in a monomial"},{wires:'n'}],'n qubits',"Given an invertible affine map $x↦Ax⊕b$ and phase exponents $f(x)$ modulo $m$, decide whether a CNOT-dihedral circuit realises both transformations.","Separate the phase from the permutation, then test each coefficient of the phase polynomial. On input $x$, apply $e^{2πi f(x)/m}$ and output $Ax⊕b$, where $A$ is an invertible binary matrix. Write $f$ in multilinear form modulo $m$ and ignore the constant term only if global phase is free.",['1510.02720',3,'Lemma 3 & Thm 1']],
      [["Exact phases · order 8",{"problem":"Rewrite order-eight phases as parity gates","method":"CNOT-dihedral · $m=8$ · retain global phase","aliases":"Exact phase polynomial","cost":"A scalar and parities on at most three bits suffice before the affine map.","type":"test","key":"$ζ₈=e^{iπ/4}$"},{wires:'n'}],'m = 8',"Given an order-eight CNOT-dihedral circuit, rewrite it as a scalar, a layer of parity phases and an affine map while preserving the exact matrix.","Parities of at most three bits suffice for the phase layer, however wide the circuit. Record the phase exponents for those three sizes modulo $8$, $4$ and $2$, respectively. Keep the overall power of $ζ_8$ for exact equality, then apply the invertible linear map and bit flips.",['1701.00140',11,'Eq. (4) & Props. 5.5, 6.4']],
      [["CX and T · n ≥ 4, no ancillas",{"problem":"Minimise T gates in a CX and T circuit","method":"$n≥4$ · no X or ancillas · Reed–Muller decoding","aliases":"$n≥4$ · no X gates","cost":"Minimum T-count with exact minimum-distance decoding","ancillas":"0","key":"$n$ qubits"},{wires:'from4'}],'CX and T',"Given a circuit on at least four qubits using only $CX$ and $T$, find an equivalent circuit over the same gates with the fewest $T$ gates.","Each odd parity coefficient costs one $T$ gate, so the goal is to leave as few odd coefficients as possible. Set aside the linear output map and decode the coefficient parities in the punctured Reed–Muller code $RM(n−4,n)^*$. Only exact nearest-codeword decoding guarantees the minimum in this ancilla-free $CX$ and $T$ model.",['1601.07363',7,'Thm 4.2 & Alg. 1']],
      [["Two qubits · controlled-P<sub>m</sub>² available",{"problem":"Minimise CX gates on two qubits","method":"$X$, $P_m$, $CX$ and native controlled-$P_m²$","aliases":"2-qubit unitary Controlled-$P_m²$ available","cost":"$≤3$ CX gates","ancillas":"0","key":"$P_m=diag(1,e^{2πi/m})$"},{wires:'2'}],'2 qubits',"Given a reachable two-qubit unitary, find a circuit with the fewest $CX$ gates when a controlled phase counts as a separate primitive.","If controlled phases are native, you can tell exactly how many $CX$ gates a two-qubit circuit needs. The canonical forms split the reachable targets into four classes with minimum counts of $0$, $1$, $2$ or $3$. They treat controlled-$P_m^2$ as a primitive alongside $X$, $P_m$ and $CX$.",['2006.12042',2,'Thm 2']]
    ],
    'qutrit-t':[
      [["One qutrit · denominator exponent k",{"problem":"Find or rule out a one-qutrit circuit","method":"Clifford+T · reduce denominators in $ℤ[1/3,ζ_9]$","aliases":"1-qutrit unitary Test and compile","cost":"Constructs a circuit or rules one out","time":{"kind":"worst","value":"$O(k)$ reduction steps","note":"For a matrix over $ℤ[1/3,ζ_9]$, count denominator reductions until success or failure. A finite lookup handles $k≤3$. The cost of arithmetic inside a step is separate."},"ancillas":"0","key":"$k$ least exponent clearing denominators with $1−ζ₉$"},{wires:'1',also:['cyclotomic']}],'1 qutrit',"Given a one-qutrit unitary with entries in $ℤ[1/3,ζ_9]$, construct an exact circuit or certify that none exists without ancillas.","Try removing one gate block at a time and watch whether the denominators shrink. Let $ζ₉=e^{2πi/9}$. For entries in $ℤ[1/3,ζ_9]$, a failed reduction or a failed final lookup rules out an exact circuit. The paper uses $diag(ζ_9,1,ζ_9^{−1})$, a Clifford conjugate of $T$, and counts reduction steps.",['1803.03228',14,'Exact synthesis']],
      [["One qutrit · canonical word with t T gates",{"problem":"Minimise T gates for one qutrit","method":"Canonical Clifford+T form in $SU(3)$","aliases":"1-qutrit unitary Canonical circuit in $SU(3)$","cost":"$t$ T gates · optimal","time":{"kind":"worst","value":"$O(t)$ arithmetic operations","note":"For a reachable determinant-one qutrit matrix, each block costs a constant number of arithmetic operations on its adjoint representation. A lookup handles the final Clifford."},"ancillas":"0","key":"$t$ = fewest T gates without ancillas"},{wires:'1',also:['cyclotomic']}],'1 qutrit',"Given a reachable matrix in $SU(3)$, recover its unique canonical circuit using determinant-one Cliffords and the fewest T gates.","The action of a reachable matrix on operators reveals how to build a circuit with the fewest $T$ gates. With determinant-one Clifford generators, each step recovers one block from the adjoint representation and a lookup supplies the final Clifford. The canonical circuit is unique, and the time bound counts arithmetic operations.",['1803.05047',14,'Cor. 4.22 & Prop. 4.23']],
      [["One qutrit · no ancillas",{"problem":"Do matrix entries guarantee a qutrit circuit?","method":"Clifford+T · no ancillas · up to phase","aliases":"1-qutrit unitary","cost":"Entries in $ℤ[1/3,ζ₉]$ alone do not guarantee a circuit.","ancillas":"0","type":"test","key":"$ζ₉=e^{2πi/9}$"},{wires:'1',also:['cyclotomic']}],'1 qutrit',"Determine whether every one-qutrit unitary over $ℤ[1/3,ζ_9]$ admits an exact Clifford+T circuit up to global phase.","Some matrices pass the entry test yet have no exact one-qutrit circuit, even if you ignore global phase. Without ancillas, Clifford+$T$ generates a subgroup of infinite index in the projective unitary group over $ℤ[1/3,ζ_9]$.",['2401.16120',12,'Thm 3.8']],
      [["n qutrits · catalytic construction",{"problem":"Can a circuit realise this $n$-qutrit unitary?","method":"Clifford+T · catalyst and ≤ 1 extra qutrit","cost":"Entries in $ℤ[1/3,ζ₉]$ are necessary and sufficient with workspace.","ancillas":"≤ 2 including catalyst","type":"test","key":"$ζ_9=e^{2πi/9}$"},{wires:'n',also:['cyclotomic']}],'n qutrits',"Given an $n$-qutrit unitary, decide whether a Clifford+T circuit can implement it exactly with at most two ancillary qutrits including the catalyst.","A reusable catalyst makes the entry test sufficient for any number of qutrits. The circuit returns the catalyst to its initial state and uses at most one other qutrit. If all entries already lie in $ℤ[1/3,ζ_3]$, one ancillary qutrit suffices in total.",['2405.08147',14,'Thms 1–2']],
      [["Metaplectic reflection",{"problem":"Flip the sign of qutrit level $|2⟩$","method":"Metaplectic reflection · one borrowed qutrit","aliases":"Qutrit reflection","cost":"$≤39$ T gates","ancillas":"1 borrowed"},{wires:'1',also:['cyclotomic']}],'Reflection',"For an arbitrary qutrit input, implement $diag(1,1,−1)$ with Clifford and T gates while returning a borrowed qutrit unchanged.",'One spare qutrit in any initial state suffices. The circuit restores it, even if it is entangled with another register. The construction gives an upper bound of 39 T gates.',['2202.09235',9,'Thm 22']]
    ],
    'qudit-t':[
      [["Cubic T · one qudit, prime p ≥ 5",{"problem":"Recover a cubic T circuit from a matrix","method":"One qudit · prime $p≥5$ · assumes Conjecture 1","aliases":"1-qudit unitary Cubic T · prime $p≥5$","cost":"Recovering a circuit assumes Conjecture 1. Optimal T-count requires uniqueness.","ancillas":"0","type":"test","key":"$p$ levels per qudit"},{wires:'1'}],'1 qudit',"Under Conjecture 1, recover a Clifford+T circuit for a reachable one-qudit matrix, counting each nonzero power of cubic T once.","You can normalise a circuit you already have, but recovering one from a matrix still depends on a conjecture. With $ζ_p=e^{2πi/p}$ use $T|x⟩=ζ_p^{x³/6}|x⟩$ with division modulo $p$ and count each nonzero power once. Matrix synthesis assumes Conjecture 1, and the optimality claim depends on uniqueness of the normal form.",['2011.07970',14,'§6, Conj. 1']],
      [["Cubic phase, CS or Toffoli · n ≥ 3, prime p ≥ 5",{"problem":"Can these gates realise this qudit unitary?","method":"Cubic phase, CS or Toffoli · prime $p≥5$ · $n≥3$","aliases":"Cubic phase, CS or Toffoli · $p≥5$, $n≥3$","cost":"Entries in $ℤ[1/p,ζ_p]$ and $det U=±1$.","ancillas":"0","type":"test","key":"$p$ prime · $ζ_p=e^{2πi/p}$"},{wires:'from3'}],'n ≥ 3 qudits',"Given an $n$-qudit unitary, check its entries and determinant to decide whether any of the three gate libraries can implement it exactly without ancillas.","On three or more qudits, adding any one of these three gates to the Cliffords gives exactly the same group. The alternatives are a phase $ζ_p^{x³}$, a controlled phase $ζ_p^{xy(y−1)/2}$ and a Toffoli shift $z↦z+xy$ modulo $p$. The determinant test uses the paper’s Gauss-normalised Fourier gate and allows scalars that are $2p$-th roots of unity.",['2612.11384',33,'Cor. 7.3 · preprint']]
    ]
  };

  const approximate={
    'clifford':[
      [["Non-Clifford targets · fixed width and dimension",{"problem":"Can Cliffords approximate this gate?","method":"Non-Clifford target · fixed $n$ and $d$","aliases":"Fixed $n,d$","cost":"The minimum error up to phase is positive.","type":"test","key":"$n$ wires · $d$ levels per wire"},{wires:'n',dims:anyDimension}],'Fixed n and d',"For a specified non-Clifford gate, ask whether longer Clifford circuits on the same wires can make the error arbitrarily small.","Adding more Clifford gates cannot approximate a non-Clifford target arbitrarily well. For a fixed number of wires and local dimension, only finitely many Clifford operations exist up to global phase. A target outside that set has a closest Clifford at strictly positive distance.",['2003.09412',4,'Thm 1'],['quant-ph/0408190',4,'§IV']]
    ],
    'clifford-t':[
      [["Z rotations · no ancillas",{"problem":"Approximate a Z rotation with few T gates","method":"$R_z(θ)$ · operator norm · typical T-count","aliases":"$R_z(θ)$ rotation Operator norm · typical estimate","cost":"$≈3 log₂(1/ε)$ T gates","time":{"kind":"expected","value":"$polylog(1/ε)$~Hypothesis 8.3","note":"For a fixed rotation, Hypothesis 8.3 models primality independently for each candidate, with the odds of a random odd integer of similar size. Proposition 8.11 allows a factoring oracle or capped factoring effort."},"ancillas":"0","order":12,"key":"$θ$ rotation angle · $ε$ error tolerance"},{wires:'1',also:['cyclotomic']}],'Z rotations',"Given $θ$ and $ε$, find an ancilla-free Clifford+T approximation to $R_z(θ)$ with operator-norm error at most $ε$, including the global phase.","With a factoring oracle you can minimise the T-count even when the global phase must match within $ε$. Without the oracle, Hypothesis 8.3 puts the expected count within $O(log log(1/ε))$ of the second-best inequivalent solution. The displayed count estimates the cost for a typical angle.",['1403.2975',18,'Props. 8.2, 8.8 & 8.11 · Hyp. 8.3']],
      [["One qubit · typical T-count, no ancillas",{"problem":"Approximate a one-qubit unitary channel","method":"One circuit or a mixture · Haar-typical T-count","aliases":"1-qubit channel Typical · diamond distance","cost":"$≈3 log₂(1/ε)$ T gates~$≈1.5 log₂(1/ε)$ for mixtures","time":{"kind":"high","value":"$O(ε^{−1/2−γ})$~$O(ε^{−1/4−γ})$ for mixtures~Any fixed $γ>0$","note":"Draw the target from Haar measure. For each fixed $γ>0$, the bounds hold with probability tending to one as $ε$ tends to zero. The algorithms use $O(log(1/ε))$ bits of precision. The second bound includes choosing the mixture."},"ancillas":"0","order":13,"key":"$ε$ diamond-distance tolerance"},{wires:'1',also:['cyclotomic']}],'1 qubit',"Given a one-qubit unitary channel, minimise the largest T-count used per run while keeping the average channel within diamond distance $ε$.","Choosing a circuit at random halves the leading T cost for a typical one-qubit channel. For any target, minimise the T-count of a single circuit or the largest count in a mixture. The average channel must be within diamond distance $ε$, half the diamond norm of the difference. The estimates are for Haar-typical targets as $ε$ tends to zero.",['2510.05816',14,'Thms 1.2–1.3, 3.17 & 4.12 · pp. 14, 20'],['2510.07627',6,'Thm 1']],
      [["Diagonal n-qubit unitaries",{"problem":"Approximate a diagonal $n$-qubit unitary","method":"Phase lookup · worst-case T-count","aliases":"$n$ qubits · worst case","cost":"$Θ(√(2ⁿL)+L)$ T gates","ancillas":"$O(√(2ⁿL)+L)$","order":14,"key":"$L=log(1/ε)$ · $ε$ operator error"},{wires:'n',also:['cyclotomic']}],'n qubits',"Given one phase for each computational basis state, build a Clifford+T circuit within operator-norm error $ε$ of the resulting diagonal unitary.","A basis state selects its own phase from a table of short gate sequences. The circuit handles arbitrary diagonal phases with operator-norm error at most $ε$. Even adaptive measurements cannot improve the worst-case T scaling.",['2411.04790',4,'Thm 1.2']],
      [["General n-qubit unitaries · L = n + log(1/ε)",{"problem":"Approximate an arbitrary $n$-qubit unitary","method":"Cosine–sine decomposition · group rotations","aliases":"General unitary $n$ qubits · cosine–sine decomposition","cost":"$O(2^{4n/3}B^{2/3}+2ⁿB)$ T gates","ancillas":"$O(2^{2n/3}B^{1/3}+B)$","order":15,"key":"$B=n+log₂(1/ε)$ · $ε$ operator error"},{wires:'n',also:['cyclotomic']}],'n qubits',"Given $U$ and $ε$, approximate $U$ in Clifford+T within operator-norm error $ε$, including the return of the work qubits to zero.","Grouping controlled rotations that share a target register saves T gates at the cost of more workspace. A recursive cosine–sine decomposition exposes these groups for any unitary. Starting with zeroed ancillas, the operator-norm error budget $ε$ includes any failure to restore them to zero.",['2509.25702',2,'Thm 1.1 & Def. 1.2']]
    ],
    'clifford-v':[
      [["Z rotations · no ancillas",{"problem":"Approximate a Z rotation with few V gates","method":"Clifford+V · operator norm · time assumes Hyp. 27","aliases":"$R_z(θ)$ rotation","cost":"Minimum V-count with factoring oracle","time":{"kind":"expected","value":"$polylog(1/ε)$~Hypothesis 27","note":"Hypothesis 27 models the odd parts independently. The chance of a prime equal to 1 modulo 4 matches that for a random odd integer of similar size. Proposition 32 allows a factoring oracle or capped effort."},"ancillas":"0","key":"$θ$ rotation angle · $ε$ error tolerance"},{wires:'1'}],'Z rotations',"Given $θ$ and $ε$, find an ancilla-free Clifford+V circuit within operator-norm error $ε$ of $R_z(θ)$, including its global phase.","A factoring oracle can find the smallest V-count for a rotation, including its global phase. The error is at most $ε$ in operator norm. Without the oracle, Hypothesis 27 puts the expected count within $O(log log(1/ε))$ of the third-best inequivalent solution.",['1409.4355',13,'Props. 26, 31 & 32 · Hyp. 27']],
      [["One qubit · typical V-count, no ancillas",{"problem":"Estimate V-count for a one-qubit channel","method":"One circuit or a mixture · Haar-typical targets","aliases":"1-qubit channel Typical · diamond distance","cost":"$≈3 log₅(1/ε)$ V gates~$≈1.5 log₅(1/ε)$ for mixtures","ancillas":"0","key":"$ε$ diamond-distance tolerance"},{wires:'1'}],'1 qubit',"For a Haar-typical one-qubit unitary channel, estimate the minimum V-count for one circuit or the smallest worst-case V-count for a mixture at diamond distance $ε$.","For a typical target, a random mixture halves the leading V cost even when you count its most expensive circuit. The two counts are asymptotic minima for Haar-almost every one-qubit unitary channel as $ε$ tends to zero. For mixtures, diamond distance measures the error of the average channel.",['2510.07627',6,'Thm 1']],
      [["Controlled SU(2) blocks",{"problem":"Approximate a controlled one-qubit gate","method":"Controlled $SU(2)$ · Clifford+V benchmarks","aliases":"Controlled $SU(2)$ blocks Numerical benchmarks","cost":"V-count measured at several accuracies. No optimality claim.","type":"test","key":"$SU(2)$ = one-qubit unitaries with determinant 1"},{wires:'2'}],'Controlled gates',"Given a one-qubit unitary of determinant one, approximate its controlled version and measure the V-count at several phase-invariant error tolerances.","The search uses the controlled gate’s block structure to narrow the candidates. The two-qubit benchmarks compare V counts at several accuracies. For a target $U$ and candidate $W$ of dimension $d$, the error is $√(1−|tr(UW†)|/d)$, which ignores global phase.",['2510.08312',8,'Eq. (5), §3 & Fig. 2']]
    ],
    'cyclotomic':[
      [["One qubit · fixed m ≥ 8 divisible by 4",{"problem":"Approximate any one-qubit gate","method":"Solovay–Kitaev · fixed $m≥8$, $4∣m$","aliases":"1-qubit unitary Fixed $4∣m$, $m≥8$ · up to phase","cost":"$O(log^{1.45}(1/ε))$ gates","time":{"kind":"worst","value":"$polylog(1/ε)$","note":"Fix $m$ and a finite inverse-closed gate set. The serial RAM algorithm uses interval arithmetic and needs the gates and target to the precision specified in Theorem 1.4."},"ancillas":"0","key":"$m$ phase order · $ε$ allowed error up to phase"},{wires:'1',also:['clifford-t']}],'1 qubit',"Given a one-qubit unitary and tolerance $ε$, construct a Clifford+$P_m$ circuit within $ε$ of the target up to global phase.","Even a target that fails the exact entry test can be approximated as closely as you like. For fixed $m≥8$ divisible by four, $P_m$ is non-Clifford. Solovay–Kitaev uses a finite set of Clifford representatives, $P_m$ and their inverses, and the bound counts every gate.",['2512.20787',11,'Cor. 27'],['2306.13158',2,'Thms 1.1–1.2 & 1.4']],
      [["Clifford+√T · one qubit",{"problem":"Estimate T-state cost per one-qubit gate","method":"Clifford+$√T$ · reusable catalyst · empirical fit","aliases":"1-qubit unitary Clifford+√T · reusable catalyst","cost":"$≈2.4 log₂(1/ε)$ amortised T states","ancillas":"0","key":"Empirical fit · $ε$ diamond distance"},{wires:'1'}],'Clifford+√T',"For Haar-random one-qubit targets, estimate the average T-state cost at diamond distance tolerance $ε$ when repeated uses share the catalyst preparation cost.","Adding $√T$ reduced the fitted number of $T$ states per bit of precision from $3.0$ to $2.4$ with a reusable catalyst. The circuit itself uses no ancillas. The estimate spreads the cost of preparing a catalyst across repeated uses. At each precision from $10^{−3}$ to $10^{−8}$ the authors tested 500 Haar-random targets. This fit gives no worst-case guarantee.",['2609.16659',1,'Fig. 1 & §5 · preprint']]
    ],
    'toffoli-hadamard':[
      [["Real orthogonal gates · three qubits",{"problem":"Approximate a real gate on three qubits","method":"Toffoli and $H$ · Solovay–Kitaev","aliases":"3-qubit orthogonal matrix","cost":"$polylog(1/ε)$ gates","time":{"kind":"worst","value":"$polylog(1/ε)$","note":"The real dimension is fixed at eight. Factor out a Toffoli if necessary. The serial RAM algorithm then approximates a rotation using interval arithmetic at the precision in Theorem 1.4."},"ancillas":"0","key":"$ε$ allowed error"},{wires:'3'}],'3 qubits',"Given an $8×8$ real orthogonal matrix of either determinant sign, find a three-qubit circuit that approximates it within $ε$ without ancillas.","A single Toffoli takes care of a negative determinant. Hadamard and Toffoli gates can approximate every rotation in $SO(8)$ by Solovay–Kitaev. For a target of determinant $−1$, factor out a Toffoli first and approximate the remaining rotation.",['quant-ph/0205115',4,'Thm 3.2'],['2306.13158',2,'Thms 1.2 & 1.4']]
    ],
    'cnot-dihedral':[
      [["Targets outside the group · fixed n and m",{"problem":"Can longer circuits drive the error to zero?","method":"Target outside CNOT-dihedral · fixed $n,m$","cost":"The minimum error up to phase is positive.","type":"test","key":"$n$ qubits · $m$ phase order"},{wires:'n'}],'Fixed n and m',"For a target outside the group even up to phase, determine whether circuits of the given width and phase order can reach arbitrarily small error.","Once the target lies outside this group, a longer circuit cannot drive the error to zero. At fixed width and phase order there are only finitely many affine maps and phase polynomials up to global phase. A loose tolerance can still be met if it reaches the distance to the closest group element.",['1510.02720',3,'Cor. 1 & Thm 1'],['1701.00140',12,'Cor. 6.5 for m = 8']]
    ],
    'qutrit-t':[
      [["One qutrit · up to phase",{"problem":"Approximate a one-qutrit gate","method":"Clifford+T · Solovay–Kitaev · up to phase","aliases":"1-qutrit unitary Up to phase · Solovay–Kitaev","cost":"$O(log^{1.45}(1/ε))$ gates","time":{"kind":"worst","value":"$polylog(1/ε)$","note":"Fix the qutrit gate set and include inverses. The serial RAM algorithm uses interval arithmetic with the input precision in Theorem 1.4. This covers the approximation stage."},"ancillas":"0","key":"$ε$ allowed error up to phase"},{wires:'1',also:['cyclotomic']}],'1 qutrit',"Given a target in $SU(3)$ and tolerance $ε$, construct a one-qutrit circuit that approximates the target within $ε$ up to global phase.","Choose an approximation first, then minimise its $T$ count if needed. Solovay–Kitaev approximates any $SU(3)$ target up to phase using finite Clifford representatives, $T$ and their inverses. Exact optimisation applies only to the chosen circuit’s unitary, so another approximation could use fewer $T$ gates.",['2512.20787',11,'Cor. 27'],['2306.13158',2,'Thms 1.1–1.2 & 1.4'],['1803.03228',14,'Approximate synthesis']],
      [["One qutrit · worst case, no ancillas",{"problem":"How many T gates can one qutrit require?","method":"One qutrit · volume lower bound · no ancillas","aliases":"1-qutrit unitary Worst-case lower bound","cost":"$≥8 log₆(1/ε)−O(1)$ T gates","ancillas":"0","type":"bound","key":"$ε$ allowed approximation error"},{wires:'1',also:['cyclotomic']}],'Worst case',"For sufficiently small $ε$, give a T-count lower bound that some target in $SU(3)$ must meet in every approximation within $ε$.","With too few $T$ gates, even all available circuits together leave gaps in $SU(3)$. The proof compares the volume of $SU(3)$ with the total volume covered by small neighbourhoods of the circuits. At each sufficiently small $ε$, some target requires the stated count, and the proof gives no matching construction.",['1803.05047',15,'Prop. 4.24']]
    ],
    'qudit-t':[
      [["One qudit · fixed prime p ≥ 5",{"problem":"Approximate a gate on one qudit","method":"Prime $p≥5$ · cubic T or phase order $p^k$, $k≥2$","aliases":"1-qudit unitary Fixed prime $p≥5$ · up to phase","cost":"$O(log^{1.45}(1/ε))$ gates","time":{"kind":"worst","value":"$polylog(1/ε)$","note":"Fix the prime $p$ and the phase gate, including its order. With inverses available, the serial RAM algorithm uses interval arithmetic at the precision in Theorem 1.4."},"ancillas":"0","key":"$p$ local dimension · $ε$ allowed error up to phase"},{wires:'1',also:['cyclotomic']}],'1 qudit',"Given a one-qudit unitary and tolerance $ε$, use Cliffords and either phase gate to approximate the unitary within $ε$ up to global phase.","A cubic phase and a finer linear phase are both viable choices for approximating a single-qudit gate. Add either cubic $T$ or a linear phase of order $p^k$ with $k≥2$ to finite Clifford representatives. With inverses available, Solovay–Kitaev approximates every target up to phase at fixed $p$.",['2512.20787',11,'Cors. 27–28'],['2306.13158',2,'Thms 1.1–1.2 & 1.4']],
      [["Cubic T · prime p ≥ 5, worst case, no ancillas",{"problem":"How many cubic T gates can one qudit require?","method":"Prime $p≥5$ · operator norm including phase","aliases":"1-qudit unitary Cubic T · worst case, prime $p≥5$","cost":"$≥(p²−1)log_{p(p−1)}(1/ε)$ $−O_p(1)$ nonzero T powers","ancillas":"0","type":"bound","key":"$p$ local dimension · $ε$ operator-norm error"},{wires:'1'}],'Worst case',"For a given tolerance $ε$, find a lower bound on the number of nonzero cubic T powers needed in the worst case over $SU(p)$ without ancillas.","Even if every nonzero power of cubic $T$ costs just one gate, some targets need a growing number of them. Count the available circuits and compare their coverage with the volume of $SU(p)$. The distance here includes global phase, and the additive constant can depend on $p$.",['2011.07970',15,'§7, Thm 2']],
      [["Prime-power dimension · linear phase",{"problem":"Certify universality on a prime-power qudit","method":"Cyclic $d=p^a$, $p$ prime, $a≥2$ · phase order $s$","aliases":"1-qudit universality Linear phase · $d=p^a$, $a≥2$","cost":"Sufficient for density if $s∤d$ and $s>π(d−1)/(2 arcsin(1/4))$.","type":"test","key":"$d$ levels · $p$ prime · $s$ phase order"},{wires:'1',also:['cyclotomic']}],'Prime powers',"Given $d$ and $s$, check a sufficient condition for the full Clifford group and the added phase to approximate every one-qudit gate up to global phase.","A sufficiently small phase step can certify universality on one cyclic qudit of prime-power dimension. Add $|j⟩↦e^{2πij/s}|j⟩$ to the full Clifford group. The stated conditions guarantee density up to phase, but falling below the size threshold alone does not rule it out.",['2512.20787',12,'Thm 33(2)']]
    ]
  };

  const bibliography={
    '2603.16492':['Reducing C-NOT Counts for State Preparation and Block Encoding via Diagonal Matrix Migration','Zexian Li, Guofeng Zhang, Xiao-Ming Zhang','Li, Zhang & Zhang',2026],
    '2312.08861':['Block encoding of matrix product operators','Martina Nibbi, Christian B. Mendl','Nibbi & Mendl',2024],
    '2203.10236':['Explicit Quantum Circuits for Block Encodings of Certain Sparse Matrices','Daan Camps, Lin Lin, Roel Van Beeumen, Chao Yang','Camps et al.',2024],
    '2302.10949':['Block-encoding structured matrices for data input in quantum computing','Christoph Sünderhauf, Earl Campbell, Joan Camps','Sünderhauf et al.',2024],
    '2007.01417':['Approximate quantum circuit synthesis using block-encodings','Daan Camps, Roel Van Beeumen','Camps & Van Beeumen',2020],
    '2507.07900':['Methods for Reducing Ancilla-Overhead in Block Encodings','Francisca Vasconcelos, András Gilyén','Vasconcelos & Gilyén',2025],
    '2607.01843':['Quantum space-depth tradeoffs for coherent block encodings','Yuxin Zhang, Changpeng Shao','Zhang & Shao',2026],
    '2609.11153':['Optimal T-Count for Block Encodings of Fermionic and Spin Hamiltonians','Jiaxin Ma, Kevin J. Joven, Yuan Liu','Ma et al.',2026],
    '2612.20863':['Structural Resource Laws for Quantum Block Encoding','Xi-Ning Zhuang, Chao Wang, Menghan Dou, Zhao-Yun Chen, Yu-Chun Wu, Guo-Ping Guo','Zhuang et al.',2026],
    '1408.6202':["The Exact Synthesis of 1- and 2-Qubit Clifford+T Circuits","Travis Russell","Russell",2014],
    '2601.19166':["High-Performance Exact Synthesis of Two-Qubit Quantum Circuits","Andrew N. Glaudell, Michael Jarret, Swan Klein, Samuel S. Mendelson, T. C. Mooney, Mingzhen Tian","Glaudell et al.",2026],
    '2006.12440':["A polynomial time and space heuristic algorithm for T-count","Michele Mosca, Priyanka Mukhopadhyay","Mosca & Mukhopadhyay",2020],
    '1206.0758':["A meet-in-the-middle algorithm for fast synthesis of depth-optimal quantum circuits","Matthew Amy, Dmitri Maslov, Michele Mosca, Martin Roetteler","Amy et al.",2012],
    '1606.07413':["Parallelizing quantum circuit synthesis","Olivia Di Matteo, Michele Mosca","Di Matteo & Mosca",2016],
    '1504.04350':["A framework for exact synthesis","Vadym Kliuchnikov, Jon Yard","Kliuchnikov & Yard",2015],
    '2509.21709':["Optimizing the non-Clifford-count in unitary synthesis using Reinforcement Learning","David Kremer, Ali Javadi-Abhari, Priyanka Mukhopadhyay","Kremer et al.",2025],
    '2110.10292':["T-count and T-depth of any multi-qubit unitary","Vlad Gheorghiu, Michele Mosca, Priyanka Mukhopadhyay","Gheorghiu et al.",2021],
    '1212.6253':["Efficient Clifford+T approximation of single-qubit operators","Peter Selinger","Selinger",2012],
    '2611.34740':["Unitary Synthesis with a Unary Tracker","Fred Sun","Sun",2026],
    '2610.03655':["Breaking the cubic barrier for the inverse-free Solovay-Kitaev algorithm","Adam Bouland, Victor Shyaka, Chenyi Zhang","Bouland et al.",2026],
    '2503.20203':["Synthesis of Single Qutrit Circuits from Clifford+R","Erik J. Gustafson, Henry Lamm, Diyi Liu, Edison M. Murairi, Shuchen Zhu","Gustafson et al.",2025],
    '1606.02315':["A Note on Optimality of Quantum Circuits over Metaplectic Basis","Alex Bocharov","Bocharov",2016],
    '2610.07010':["Exact Unitary Synthesis: Simultaneously Optimal in Size and Depth-Ancilla Tradeoff","Pei Yuan, Wei Zi, Shengyu Zhang","Yuan et al.",2026],
    '2610.06551':["Mid-circuit measurements and feedforward implement every unitary exactly in constant depth","Chenfeng Cao","Cao",2026],
    '2611.27640':["Ancilla-Free Exact Dicke-State Synthesis with Optimal Size and Depth","Yunqi Huang, Wei Zi, Jianhao He, Zekun Ye, Shenggen Zheng","Huang et al.",2026],
    '2505.15413':["Depth-Efficient Quantum Circuit Synthesis for Deterministic Dicke State Preparation","Pei Yuan, Shengyu Zhang","Yuan & Zhang",2025],
    '2510.07223':["Multi-qubit Toffoli with exponentially fewer T gates","David Gosset, Robin Kothari, Chenyi Zhang","Gosset et al.",2025],
    '2310.10882':["A simple asymptotically optimal Clifford circuit compilation algorithm","Timothy Proctor, Kevin Young","Proctor & Young",2023],
    'quant-ph/0408190':["Stabilizer states and Clifford operations for systems of arbitrary dimensions, and modular arithmetic","Erik Hostens, Jeroen Dehaene, Bart De Moor","Hostens et al.",2004],
    '1903.09497':["The Clifford-cyclotomic group and Euler–Poincaré characteristics","Colin Ingalls, Bruce W. Jordan, Allan Keeton, Adam Logan, Yevgeny Zaytman","Ingalls et al.",2019],
    '2311.07741':["Exact Synthesis of Multiqubit Clifford-Cyclotomic Circuits","Matthew Amy, Andrew N. Glaudell, Shaun Kelso, William Maxwell, Samuel S. Mendelson, Neil J. Ross","Amy et al.",2023],
    '2508.14674':["Contributions to the Theory of Clifford-Cyclotomic Circuits","Linh Dinh, Neil J. Ross","Dinh & Ross",2025],
    '2612.11384':["An Arithmetic Characterization of Clifford-Cyclotomic Circuits","Mark Deaconu","Deaconu",2026],
    '2405.08136':["Exact Synthesis of Multiqutrit Clifford-Cyclotomic Circuits","Andrew N. Glaudell, Neil J. Ross, John van de Wetering, Lia Yeh","Glaudell et al.",2024],
    '2305.11305':["Improved Synthesis of Toffoli-Hadamard Circuits","Matthew Amy, Andrew N. Glaudell, Sarah Meng Li, Neil J. Ross","Amy, Glaudell, Li & Ross",2023],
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
    '2405.19302':["Multi-qubit circuit synthesis and Hermitian lattices","Vadym Kliuchnikov, Sebastian Schönnenbeck","Kliuchnikov & Schönnenbeck",2024],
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
    ['matchgate','Matchgates','Nearest-neighbour fermionic Gaussian gates on qubits.'],
    ['optics','Linear optics','Passive optical circuits on a register of modes.'],
    ['inverse-free','Inverse-free compilation','Fixed universal sets without free inverses.'],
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
    // Block encodings. Each cost counts only the gates or supplied oracles named in the row.
    ['exact','local','block',['Single-ancilla block encoding · full rank',{
      problem:'Encode a full-rank matrix', method:'Single ancilla · spectral scale $α=‖A‖₂$',
      cost:'At most $11N²/12−2N+7/3$ CX', key:'$N=2ⁿ$ · $n≥2$', ancillas:'1 block qubit'
    },{wires:'from2',also:['access']}],'SIABLE CNOT count',
      'For a full-rank complex $N×N$ matrix $A$, construct $U$ with $U₀₀=A/‖A‖₂$.',
      'Use the singular vectors as basis changes and encode the singular values by controlled rotations. The count assumes arbitrary one-qubit gates. The paper counts the block qubit in its circuit width.',
      ['2603.16492',3,'Thm 1 · Table II, p. 8']],
    ['exact','local','block',['Single-ancilla block encoding · low rank',{
      problem:'Encode a low-rank matrix', method:'Rank $1≤K<N$ · spectral scale $α=‖A‖₂$',
      cost:'$O(NK)$ CX', key:'$N=2ⁿ$ · $n≥2$', ancillas:'1 block qubit'
    },{wires:'from2',also:['access']}],'SIABLE CNOT count',
      'For a complex $N×N$ matrix of rank $K$, encode only the singular vectors with nonzero singular values.',
      'Two isometries suffice. Rounding $K$ up to the next power of two gives $K′=2^{⌈log₂ K⌉}$. The CX bound is $2N(K′+11/12)+O(K′(n+1)²)$ with arbitrary one-qubit gates.',
      ['2603.16492',8,'Thm 4 & Eq. (5)']],
    ['exact','local','block',['Matrix product operator',{
      problem:'Encode a matrix product operator', method:'Open boundaries · bond dimension $χ$',
      cost:'$O(nχ²)$ gates', key:'$n$ sites · $D=⌈log₂ χ⌉$', ancillas:'$n+D$ block qubits'
    },{wires:'n',also:['access']}],'MPO Hamiltonian',
      'Given an $n$-qubit Hamiltonian in MPO form with normalised boundary vectors, dilate each site tensor to a unitary.',
      'Reuse the $D$ bond qubits and add one flag per site. The scale is the product of the local scales, each at least the spectral norm of its reshaped tensor. It can grow exponentially even for fixed $χ$.',
      ['2312.08861',3,'§III, Fig. 2 & Eq. (11) · Table I, p. 7']],
    ['exact','access','block',['Density operator from purification',{
      problem:'Encode a density matrix', method:'Purification circuit $G$ · scale 1',
      cost:'$G$, $n$ swaps and $G†$', ancillas:'$a+n$ block qubits'
    },{wires:'n'}],'Purified access',
      'Let $G$ prepare a purification of an $n$-qubit state $ρ$ with an $a$-qubit purifying register.',
      'Swap the prepared system with the input between $G$ and $G†$. The zero block on the preparation registers equals $ρ$.',
      ['1806.01838',41,'Lemma 45']],
    ['exact','access','block',['POVM effect from a coherent flag',{
      problem:'Encode one POVM effect', method:'Coherent measurement $U$ · scale 1',
      cost:'$U$, one CX and $U†$', ancillas:'$a+1$ block qubits'
    },{wires:'n'}],'Measurement operator',
      'Suppose $U$ uses $a$ auxiliary qubits and its flag is zero with probability tr$(ρM)$ for every input state $ρ$.',
      'Copy the flag to a fresh qubit before undoing $U$. The zero block is the effect $M$. A uniform probability error of at most $ε$ gives operator error at most $ε$.',
      ['1806.01838',42,'Lemma 46 · exact case']],
    ['exact','access','block',['Column permutations',{
      problem:'Encode a sparse matrix with reversible indexing', method:'$s=2ᵐ$ slots per column · scale $s$',
      cost:'2 oracle calls and $2m$ Hadamards', ancillas:'$m+1$ block qubits'
    },{wires:'n'}],'Sparse access',
      'For each slot, the map from a column to its row must be a permutation. Pad missing entries with zeros.',
      'Prepare a uniform slot register. Write the entry as the zero amplitude of a flag, permute the column into the row and undo the Hadamards. Each nonzero entry appears once and has magnitude at most one. The two oracles are supplied.',
      ['2203.10236',7,'Thm 4.1']],
    ['exact','access','block',['Repeated data in a sparse matrix',{
      problem:'Encode a sparse matrix with repeated values', method:'Reversible index maps · $D$ distinct values',
      cost:'$D$ data values~Scale $√(rc)‖A‖_{max}$', ancillas:'$2+log₂ S$ flags plus workspace'
    },{wires:'n'}],'Structured matrices',
      'For a real matrix with at most $r$ nonzeros per row and $c$ per column, index each entry by its value and occurrence.',
      'The base scheme needs reversible maps to row and column slots, a validity check and exact rotations. Here $S$ is the padded power-of-two slot count and $‖A‖_{max}$ is the largest entry magnitude. The data count excludes the cost of the maps.',
      ['2302.10949',7,'§2.1.2, Eqs. (16)–(17) · Table 1, p. 4']],
    ['exact','access','block',['Linear combination of block encodings',{
      problem:'Encode a linear combination', method:'LCU · common scale $α$ · coefficient norm $β$',
      cost:'One SELECT, prepare and unprepare', ancillas:'$a+b$ block qubits'
    },{wires:'n'}],'PREPARE SELECT sums of tensor products',
      'Combine $m$ exact encodings on $a$ block qubits with coefficients $cⱼ$. Set $β=∑ⱼ|cⱼ|>0$ and $b=⌈log₂ m⌉$.',
      'Prepare amplitudes $√(|cⱼ|/β)$, select the encoding with its coefficient phase and undo preparation. The scale is $αβ$. For a tensor product, multiply the factor scales and add their block widths before combining terms.',
      ['1806.01838',46,'Lemma 52 · exact case'],['2007.01417',3,'Thm 1 · exact tensor factors']],
    ['exact','access','block',['Product of two blocks',{
      problem:'Encode a matrix product', method:'Disjoint block registers · scales $α$ and $β$',
      cost:'One call to each encoding~Scale $αβ$', ancillas:'$a+b$ block qubits'
    },{wires:'n'}],'Matrix multiplication',
      'To encode $AB$, apply the encoding of $B$ first, then the encoding of $A$ on the same data qubits.',
      'Use separate registers of $b$ and $a$ block qubits. Projecting both onto zero selects the product of the two zero blocks.',
      ['1806.01838',47,'Lemma 53 · exact case']],
    ['exact','access','block',['Coherent multiplication with a counter',{
      problem:'Reuse the block register across a product', method:'$K$ factors · coherent measurement model',
      cost:'$K$ calls and $K−1$ controlled increments', ancillas:'$a+⌈log₂ K⌉$ block qubits'
    },{wires:'n'}],'MCM compression gadget',
      'Multiply $K$ exact scale-one encodings sharing an $a$-qubit block register, with $a≥1$.',
      'After each of the first $K−1$ calls, increment a counter if the block register is nonzero. The final zero block selects the product. The $⌈log₂ K⌉$ extra qubits are necessary in the multiple coherent measurement model, which must reject every failure history.',
      ['2507.07900',13,'Def. 2 & Thm 3 · Thm 10, p. 31']],
    ['approximate','access','block',['Stored matrix from a quantum data structure',{
      problem:'Encode a matrix already stored for quantum access', method:'$N=2ⁿ$ · Frobenius scale $α=‖A‖_F$',
      cost:'$O(poly(n log(1/ε)))$ access time', ancillas:'$n+2$ block qubits'
    },{wires:'n'}],'Quantum accessible data structure QRAM',
      'Assume a quantum-accessible data structure for the matrix, with enough precision for operator error $ε$.',
      'Prepare normalised rows and their norm weights coherently. The bound covers access to an existing data structure. Building and storing it incur separate costs.',
      ['1806.01838',45,'Lemma 50, part 2']],
    ['approximate','access','block',['Hermitian contraction from time evolution',{
      problem:'Recover a Hermitian matrix from its evolution', method:'$‖A‖₂≤1$ · scale $π/2$',
      cost:'Depth $O(d log(1/ε))$', key:'$d$ is the controlled evolution depth', ancillas:'1 block qubit'
    },{wires:'n'}],'Generalised quantum signal processing GQSP',
      'Given depth-$d$ controlled implementations of $e^{iA}$ and $e^{−iA}$, encode $A$ to operator error $ε$.',
      'Generalised quantum signal processing approximates the inverse sine on the relevant spectral interval. It uses $O(log(1/ε))$ controlled calls.',
      ['2607.01843',12,'Thm 2.6']],
    ['approximate','access','block',['Ancilla lower bound for repeated LCU queries',{
      problem:'How much space does averaging unitaries require?', method:'LCU · $L$ unitaries · $q$ controlled queries',
      type:'bound', cost:'$2ᵃ=Ω_η(L²/(L+q))$', key:'$N≥q(L+1)²$ · error $η/L$', ancillas:'$a$ query ancillas'
    },{wires:'large'}],'Repeated queries',
      'One circuit must encode the mean of any $L$ unitaries of size $N×N$ at scale one, with fixed $0≤η<1$.',
      'Each query applies one input unitary controlled by the all-zero ancilla state. Queries may repeat, with only ancilla unitaries between them. For zero error this model requires $a≥⌈log₂ L⌉$.',
      ['2607.01843',7,'Eq. (1.10) & Thm 1.4']],
    ['approximate','clifford-t','block',['Real matrix · fixed-precision Select-Swap',{
      problem:'Encode a real matrix with fixed-precision angles', method:'Select-Swap · $N=2ⁿ$ · $α=‖A‖_F$',
      cost:'$O(Nt+nt²)$ T gates', key:'$t=⌈log₂(2παn/ε)⌉$ bits', ancillas:'$O(Nt)$',order:26
    },{wires:'n',also:['access','adaptive']}],'Classical data T-count',
      'For a classically specified real matrix and $0<ε<α$, use the Select-Swap construction with $λ=0$.',
      'Table IV counts loading and rotations. Substituting $O(t)$ T gates per elementary rotation gives this bound. The estimates allow intermediate measurement and classical control.',
      ['2206.03505',19,'Table IV · Eqs. (45)–(47), p. 22']],
    ['approximate','clifford-t','block',['Compress the block register',{
      problem:'Reduce the number of block qubits', method:'Unitary Clifford+T · scale may change',
      cost:'At most $t$ T gates', key:'$n$ data qubits · $t$ original T gates', ancillas:'At most $min{a,n+2t}$'
    },{wires:'n',also:['access']}],'Ancilla compression',
      'Start with an encoding on $n$ data qubits and $a$ auxiliary qubits initialised to zero.',
      'Compression preserves the absolute error bound and does not increase the T count. The scale may change. The circuit uses no intermediate measurements or classical feedback.',
      ['2609.11153',1,'Abstract · ancilla compression']],
    ['approximate','clifford-t','block',['Sparse block encoding · worst-case T count',{
      problem:'How many T gates can a sparse matrix require?', method:'Adaptive Clifford+T · fixed $α=Θ(s)$',
      type:'bound',cost:'$Ω(√(2ⁿs(n+L))+L)$ expected T gates', key:'$L=log₂(1/ε)$ · $4≤s≤2ⁿ$', ancillas:'Unrestricted'
    },{wires:'from2',also:['access','adaptive']}],'Sparse lower bound',
      'For sufficiently small $ε>0$, some $2ⁿ×2ⁿ$ matrices with at most $s$ nonzeros per row and column require this many T gates in expectation.',
      'Entry magnitudes are at most one. The circuit implements the encoding unitary exactly, with error $ε$ in the encoded matrix. At the construction’s normalization, the two bounds match asymptotically in this range, even with measurement and feed-forward.',
      ['2607.28260',40,'Thm 5.6 · compare Thm 4.7']],
    ['approximate','clifford-t','block',['Diagonal sign matrices',{
      problem:'Can one nonzero per row still be hard?', method:'Diagonal entries $±1$ · $0<ε<1/2$',
      type:'bound',cost:'$C log₂(C+n)=Ω(N)$', key:'$C$ total gates · $N=2ⁿ$',ancillas:'Unrestricted'
    },{wires:'n',also:['access']}],'Sparse gate lower bound',
      'Over a fixed finite set of one- and two-qubit gates, some diagonal sign matrices require nearly linear gate count in $N$.',
      'At this error the real part of each diagonal entry fixes its sign for every positive scale. The $2^N$ sign patterns therefore require distinct circuits. This counts all gates, including Cliffords.',
      ['2311.11365',18,'Eqs. (S-12)–(S-14) · restricted error range']],
    ['approximate','clifford-t','block',['Packing bound for connectivity matrices',{
      problem:'How does circuit width limit graph encodings?', method:'Fixed scale · $2^S$ distinguishable matrices',
      type:'bound',cost:'$Ω(S/log₂ Q)$ gates', key:'$Q$ total qubits · $Q=Θ(n)$',ancillas:'$Q−n$'
    },{wires:'n',also:['access']}],'Adjacency matrix packing entropy',
      'Take $2^S$ adjacency matrices on $2ⁿ$ vertices with pairwise operator distance greater than $2ε$.',
      'No circuit at the same scale can approximate two of them to error $ε$. Count Clifford+T gates on arbitrary pairs in the worst case. Even with unrestricted workspace the lower bound is $Ω(S/log₂(2+n+S))$.',
      ['2612.20863',6,'Thm 1(i) · Eq. (5)']],
    ['exact','reversible','oracle',["Linear maps on a line",{"problem":"Implement a binary linear map on a line","method":"Nearest-neighbour CX · fixed output order","aliases":"Invertible linear map Nearest-neighbour CX on a line","cost":"CX depth $≤5n$","time":{"kind":"worst","value":"$poly(n)$","note":"Start from an invertible binary matrix. The two passes in §7 use polynomially many adjacent column updates, each on $n$ bits. The depth counts parallel CX layers separately.","derived":true},"ancillas":"0","key":"$n$ input bits"},{wires:'n',also:['clifford']}],'Linear maps',"Given an invertible binary matrix $A$, use adjacent CX gates to send each bit string $x$ to $Ax$ modulo two in the specified wire order.","Only adjacent pairs need to interact, even when the map couples the two ends of the line. One sweep puts the binary matrix in northwest triangular form in at most $2n$ layers. Another reduces it to the identity in at most $3n$ layers. Reverse the reduction to implement the target with the specified output order.",['quant-ph/0701194',13,'Thm 7.1']],
    ['exact','clifford','unitary',["Clifford depth with work qubits",{"problem":"Reduce the depth of a Clifford circuit","method":"Any pair can interact · $m≥0$ clean ancillas","aliases":"Parallelise a Clifford All-to-all · $m≥0$ clean ancillas","cost":"Depth $O(max{log n,n²/((n+m)log(n+m))})$","time":{"kind":"worst","value":"$poly(n)$","note":"Start from a stabilizer tableau. Apply the deterministic binary elimination algorithm to each CX block in the Clifford decomposition. Reading an arbitrary gate list would also depend on its length.","derived":true},"ancillas":"$m$ clean","key":"$n$ data qubits"},{wires:'n'}],'n qubits',"Given an $n$-qubit Clifford and $m$ work qubits, arrange gates in parallel layers and return the work qubits to zero.","With no workspace, the depth bound is $O(n/log n)$. With enough workspace it reaches $O(log n)$. Parallelise each CX block of the stabilizer decomposition and return the work qubits to zero. The same depth bound holds for CX-only synthesis and is asymptotically tight in the worst case.",['1907.05087',2,'Thm 1.1 & Cor. 1.2']],
    ['exact','clifford','unitary',["ZX extraction on a line",{"problem":"Turn a Clifford ZX diagram into a circuit","method":"Only neighbours on a line interact","aliases":"Extract a Clifford circuit Graph state with local Cliffords (GS-LC) · line","cost":"Two-qubit depth $≤9n−2$","time":{"kind":"worst","value":"$poly(n)$","note":"Start with a simplified GS-LC diagram. Binary elimination and the two CZ networks in §6 take polynomial work. The bound excludes prior simplification.","derived":true},"ancillas":"0","key":"$n$ qubits"},{wires:'n'}],'n qubits',"Given a Clifford ZX diagram in graph-state form with local Cliffords, build a circuit that implements it on a chain of qubits.","A simplified Clifford ZX diagram yields two CZ stages and one CX stage. Map the three entangling stages of the extracted circuit to a nearest-neighbour line. This bound applies to the GS-LC extraction method and omits single-qubit gates.",['1902.03178',14,'Eq. (12) & Prop. 6.1']],
    ['exact','clifford','unitary',["Programmable global interactions",{"problem":"Build a Clifford with global gates","method":"Each gate couples a chosen set of pairs","aliases":"Implement a Clifford Programmable all-to-all interactions","cost":"≤ 4 global gates · worst-case optimal for $n≥3$","time":{"kind":"worst","value":"$poly(n)$","note":"The four-gate algorithm factors a binary symplectic matrix in deterministic polynomial time. The signs in the Clifford tableau determine a final local Pauli correction."},"ancillas":"0","key":"$n$ qubits · free local Cliffords"},{wires:'n'}],'n qubits',"Given a Clifford, choose which pairs to couple in each global gate and which single-qubit Cliffords to apply between them.","A cyclic permutation of three qubits already needs four global gates. Each global gate can couple a chosen set of pairs at once. With free single-qubit Cliffords the four-gate construction works for any Clifford up to global phase. It need not use the fewest gates for each individual target.",['2510.20730',2,'Eqs. (2), (11)'],['2612.06108',10,'§VII & Thm 7 · preprint']],
    ['exact','clifford','unitary',["Three programmable global interactions",{"problem":"Can three global gates realise this Clifford?","method":"Programmable pairs · free local Cliffords","aliases":"Do three global gates suffice? Programmable all-to-all interactions","cost":"Test the local basis choices for a compatible solution over the binary field.","type":"test","time":{"kind":"worst","value":"$O(9ⁿ n⁶)$","note":"For fixed input and output axes, Theorem 6 takes $O(n⁶)$ binary operations. Enumerating all nine axis pairs on each qubit gives this upper bound, even if no three-gate circuit exists."},"ancillas":"0","key":"$n$ qubits · free local Cliffords"},{wires:'n'}],'n qubits',"Given a particular Clifford, decide whether three global interactions suffice and find a circuit if they do.",'Fix the input and output axes, then solve the remaining binary equations in polynomial time. Searching both axes on every qubit gives up to $9ⁿ$ choices. A negative answer means the target needs four global interactions.',['2612.06108',9,'Thm 6 & boundary search · preprint']],
    ['exact','clifford','unitary',["Clifford on an even cycle",{"problem":"Build a Clifford on a ring of qubits","method":"Even $n≥4$ · fixed output positions","aliases":"Clifford on a cycle Even $n≥4$ · fixed output order","cost":"Two-qubit depth $≤4n−4$ if $n=4k+2$~$≤4n$ if $n=4k$","ancillas":"0","key":"$n$ qubits"},{wires:'from4'}],'Even n ≥ 4',"Implement a given Clifford using only adjacent pairs on a ring, where the first and last qubits are also neighbours.","The same bounds apply whenever the hardware graph has a cycle through every qubit. Use four passes of a fixed nearest-neighbour CX circuit on the cycle, alternating with its transpose. Local gates program the target. No measurements or output relabelling are needed.",['2611.19671',23,'Lemma 11 · preprint']],
    ['exact','clifford','state',["Stabilizer preparation on a square lattice",{"problem":"Prepare a stabilizer state on a grid","method":"Even $n≥4$ · square lattice","cost":"Two-qubit depth $≤n−1$ if $n=4k+2$~$≤n$ if $n=4k$","ancillas":"0","key":"$n$ qubits"},{wires:'from4'}],'Even n ≥ 4',"Starting from $n$ qubits in $|0⟩$, prepare a given stabilizer state using a fixed pattern of neighbouring CX gates and suitable single-qubit Cliffords.","One layout supports all stabilizer states of the given width. Use the constructed minimum-perimeter patch with a cycle through all $n$ sites. Single-qubit phases on a fixed CX schedule select the graph state, and final local Cliffords give the target. The result requires a suitable layout.",['2611.19671',11,'Cor. 2 · preprint']],
    ['exact','cnot-dihedral','unitary',["Minimum T-depth for fixed parities",{"problem":"Minimise T-depth for fixed parities","method":"Matroid partition · $a≥0$ clean ancillas","aliases":"Schedule a fixed CX and T phase polynomial","cost":"Minimum T-depth for this set of odd parities","time":{"kind":"worst","value":"Polynomial in input size","note":"The input lists the odd parities and the workspace budget. Matroid partition uses binary rank tests by Gaussian elimination. The algorithm keeps the phase polynomial fixed."},"ancillas":"$a$ clean","key":"$a$ work qubits"},{wires:'n'}],'Fixed parities',"Given the odd-coefficient parities of a fixed phase polynomial and $a$ work qubits, schedule those parities in the fewest parallel T layers.","A spare qubit lets you apply three T gates in parallel to the parities $x$, $y$ and $x⊕y$. For a set $B$ of odd-coefficient parities, one T layer suffices exactly when $|B|−rank₂(B)≤a$. Partition the set into the fewest such layers. An equivalent phase polynomial may have lower T-depth.",['1303.2042',5,'Lemma 2 & §§3, 4.1']],
    ['exact','cnot-dihedral','unitary',["CCZ gates with a shared control",{"problem":"Minimise T gates for CCZs sharing a control","method":"$m≥1$ pairs · CX, T and diagonal Cliffords only","aliases":"$m$ CCZ gates sharing one control Disjoint remaining pairs · no Hadamards or measurements","cost":"$4m+3$ T gates · optimal even with clean ancillas","ancillas":"0","key":"$2m+1$ data qubits"},{wires:'from3'}],'m ≥ 1',"Given $m$ CCZ gates sharing just one qubit, implement their product with the fewest T gates, allowing clean ancillas and no measurements.","Campbell and Howard give the ancilla-free optimum $4m+3$ for one common control and otherwise disjoint pairs. Mazumder shows that clean ancillas do not lower this count in the same Hadamard-free model. For two gates the minimum is $11$.",['2610.01024',25,'v3 · Thm. 39 (p. 25) & Cor. 13 (p. 13)'],['1606.01904',18,'v5 · Eq. (126) & discussion']],
    ['exact','optics','unitary',["Rectangular interferometer",{"problem":"Build an interferometer for a passive unitary","method":"Rectangular mesh · $N≥3$ optical modes","aliases":"Passive $N$-mode unitary","cost":"$N(N−1)/2$ variable beam splitters~Optical depth $N$","ancillas":"0","key":"$N$ optical modes"},{wires:'m'}],'N modes',"Given an $N×N$ unitary, choose the beam splitter settings and output phases that realise it on the $N$ modes.","A four-mode interferometer needs at most six variable beam splitters in four layers. Alternate the two patterns of disjoint neighbouring mode pairs. Output phase shifts supply the remaining diagonal unitary. Optical depth counts the most beam splitters crossed along any path.",['1603.08788',2,'Fig. 1b, Eq. (2) & pp. 2–3']],
    ['exact','matchgate','state',["Right standard form on a line",{"problem":"Prepare a pure fermionic Gaussian state","method":"Basis input · matchgates on adjacent sites","aliases":"Basis input · nearest-neighbour matchgates","cost":"$≤⌊n²/4⌋$ matchgates~Optimal under the conditions below","ancillas":"0","key":"$n$ fermionic modes"},{wires:'n'}],'n modes',"Given the covariance matrix of a pure Gaussian state on $n$ fermionic modes, find a basis input and a matchgate circuit that prepares that state.","For four modes, at most four nearest-neighbour matchgates suffice. Construct the right standard form from the covariance matrix. Its actual gate count is minimal among nearest-neighbour circuits from any basis input if every first-layer gate entangles its input pair and both nonlocal angles of each later gate avoid multiples of $π/2$.",['2603.05675',9,'§§III.C–IV & Thm 1 · preprint']],
    ['exact','clifford','unitary',["CZ circuit on a ladder",{"problem":"Apply a set of CZ gates on a ladder","method":"Two rows of $k$ qubits · $n=2k$","aliases":"Layer of CZ gates","cost":"Two-qubit depth $≤3n/2+3$","ancillas":"0","key":"Outputs reversed on each rail"},{wires:'even'}],'Even n',"Given a list of pairs that need CZ gates, implement them using only neighbours along the rows or across the rungs.","Nearest-neighbour CX gates expose the parities for phases within each rail. CZ gates across the rungs supply the cross-rail terms. Each rail ends in reverse order.",['2611.19671',4,'Lemma 2 · preprint']],
    ['exact','clifford','unitary',["Clifford on a square lattice · odd size",{"problem":"Build a Clifford on a square grid","method":"Odd $n≥3$ · fixed output positions","aliases":"Odd $n≥3$ · fixed output order","cost":"Two-qubit depth $≤4n$ if $n=4k+1$~$≤4n+4$ if $n=4k+3$","ancillas":"1 borrowed","key":"$n$ data qubits"},{wires:'from3'}],'Odd n ≥ 3',"Implement a given Clifford on a connected grid patch using one extra qubit in an unknown state and restore it afterwards.","One borrowed qubit makes the cycle construction available at odd widths. Use the even construction on a suitable square-lattice patch of $n+1$ sites. Program the target tensored with the identity, so the extra qubit is restored for every input.",['2611.19671',23,'Lemma 11 & §D · preprint']],
    ['exact','clifford','unitary',["CZ circuit with reversed outputs",{"problem":"Apply a set of CZ gates on a line","method":"Only neighbours interact · outputs reversed","aliases":"Layer of CZ gates Line · outputs reversed","cost":"CX depth $≤2n+2$","ancillas":"0","key":"$n$ qubits"},{wires:'n'}],'n qubits',"Given any list of CZ pairs, realise their combined action using adjacent gates and leave the qubits in reverse order.","All pairs can carry CZ phases during one reversal of the line. Insert phase gates on the parities exposed by a fixed network of neighbouring CX gates. The network leaves the qubits in reverse order. A fixed output order can require additional routing.",['1705.09176',4,'Thm 6']],
    ['exact','clifford','unitary',["Hadamard-free Clifford on a line",{"problem":"Implement a Hadamard-free Clifford","method":"S, CZ and CX · only neighbours on a line","aliases":"S, CZ and CX · line","cost":"Two-qubit depth $≤5n$","ancillas":"0","key":"$n$ qubits"},{wires:'n'}],'n qubits',"Given a Clifford that can be built without Hadamards, implement it with S gates and nearest-neighbour CZ and CX gates.","Adding the diagonal Clifford to the linear map does not increase this depth bound. Insert S powers into the nearest-neighbour CX circuit while the needed parities are available. The final linear map has the specified output order.",['2210.16195',3,'Thm 1'],['quant-ph/0701194',13,'Thm 7.1']],
    ['exact','cnot-dihedral','unitary',["Balanced parity tree",{"problem":"Apply a phase to a $k$-bit parity","method":"Balanced CX tree · all-to-all connectivity","aliases":"Apply one phase to a parity All-to-all · $k$ participating qubits","cost":"$2(k−1)$ CX gates~CX depth $≤2⌈log₂ k⌉$","ancillas":"0","key":"$k$ parity weight"},{wires:'n'}],'k qubits',"Given $k$ input bits and a power of $P_m$, apply that phase to their XOR and restore the original bits without using extra qubits.","To phase an eight-bit parity, six CX layers suffice. Combine the bits in disjoint pairs, then repeat on the partial parities until one wire holds the result. Apply the requested power of $P_m$ there. Reverse the tree to restore all bits.",['1906.01734',4,'Cor. 3.4 & Fig. 2']],
    ['exact','clifford-t','unitary',["Ordered Pauli rotations · internal Hadamards",{"problem":"Minimise Hadamards between Pauli rotations","method":"Fixed order · $π/4$ rotations · no ancillas","aliases":"Minimise internal Hadamards Fixed list of $π/4$ Pauli rotations","cost":"$rank₂(A)$ internal H gates · optimal for this list","ancillas":"0","key":"$A$ strictly upper triangular"},{wires:'n'}],'Fixed list',"Given an ordered list of $π/4$ Pauli rotations, build a diagonalisation network using the fewest Hadamards between the first and last rotations.","Commuting rotations can all run without Hadamards between them. Set $A_{ij}=1$ when $i<j$ and the two Paulis anticommute. Set every other entry to zero. The binary rank counts the fewest Hadamards between the first and last rotations in a diagonalisation network, excluding changes of basis at the ends.",['2302.07040',16,'§4 & Thm 3']],
    ['exact','clifford-t','unitary',["Fixed Pauli rotations · commuting swaps",{"problem":"Minimise T-depth for given Pauli rotations","method":"$π/4$ rotations · swap commuting neighbours only","aliases":"Schedule a fixed list of $π/4$ Pauli rotations Swap commuting neighbours · no cancellations","cost":"T-depth equals the longest dependency path in vertices","ancillas":"One clean qubit per rotation in a layer suffices"},{wires:'n'}],'Fixed list',"Given a list of $π/4$ Pauli rotations and enough clean qubits, arrange it into the fewest T layers by commuting and grouping rotations without cancelling any.","A commuting group of rotations fits in one T layer when enough clean qubits are available. Connect each earlier rotation to every later one whose Pauli anticommutes with it. Count the vertices on the longest directed path. This is optimal only when scheduling the given list by commuting swaps and grouping.",['1903.12456',7,'Thms 4–5']],
    ['exact','local','unitary',["General unitary · arbitrary ancillary budget",{"problem":"Build a unitary with $m$ work qubits","method":"$n$ inputs · one-qubit gates and CX · $m≥0$","aliases":"$n$-qubit unitary Any workspace budget","cost":"$O(4ⁿ)$ gates~Depth $O(n+4ⁿ/(n+m))$","ancillas":"$m≥0$","key":"$m$ work qubits"},{wires:'n'}],'n qubits',"Given a $2ⁿ×2ⁿ$ unitary and a budget of $m$ work qubits, build a circuit with worst-case size and depth both optimal up to constant factors.","Increasing the workspace can bring the depth down to linear in the number of input qubits. With arbitrary one-qubit gates and CX, the construction attains the optimal worst-case size and depth up to constant factors for every workspace budget. At $m=0$ the depth is $O(4ⁿ/n)$. Taking $m$ of order $4ⁿ/n$ brings it down to $O(n)$.",['2610.07010',1,'Abstract · preprint']],
    ['exact','adaptive','unitary',["General unitary · parity feedforward",{"problem":"Implement a unitary in constant quantum depth","method":"Mid-circuit measurements · parity feedforward","aliases":"Measurements and parity feedforward","cost":"$O(1)$ quantum depth~$O(n4ⁿ log(n+2))$ total qubits","ancillas":"Clean and restored"},{wires:'n'}],'n qubits',"Given an $n$-qubit unitary, implement it deterministically in a constant number of quantum layers while restoring all work qubits.","The next gates depend on the parities of earlier measurement outcomes. This deterministic construction uses arbitrary one- and two-qubit gates, single-qubit measurements and a constant number of feedforward rounds. The quantum depth excludes classical processing time. All work qubits start and end in $|0⟩$.",['2610.06551',1,'Abstract · preprint']],
    ['exact','adaptive','measurement',["Instrument · two steps with a reusable ancilla",{"problem":"Implement a quantum instrument in two steps","method":"Equal dimensions · reset between steps","aliases":"Equal input and output dimension","cost":"2 adaptive steps","ancillas":"1 reusable system of dimension $⌈√r⌉$","key":"$r$ sum of the Kraus ranks over all outcomes"},{wires:'n',dims:anyDimension}],'Instruments',"Given an instrument of total Kraus rank $r$, reproduce its outcome probabilities and conditional states in two steps with a single ancilla.",'When the input and output dimensions agree, an ancilla of dimension $⌈√r⌉$ suffices with a reset between steps and classical processing of the outcomes. This dimension is minimal within the two-step construction of Theorem 1.',['2512.14588',12,'Thm 2 · equal dimensions']],
    ['approximate','clifford-t','unitary',["Batched synthesis · distinct one-qubit gates",{"problem":"Approximate $m$ parallel one-qubit gates","method":"Gates may differ · $m=O(log L)$ · diagonal layers","aliases":"$m$ one-qubit gates in parallel Different gates · $m=O(log L)$","cost":"$O(L)$ T gates","ancillas":"$O(L)$","key":"$L=log(1/ε)$ · $ε$ operator error","order":13},{wires:'n',also:['cyclotomic']}],'Tensor products',"Given $m=O(log L)$ one-qubit gates that may differ, approximate their tensor product within a single operator-norm error budget $ε$.",'Factor each gate into diagonal rotations and Hadamards. Combining the rotations across the qubits produces three diagonal layers, each small enough to synthesise using $O(L)$ T gates.',['2411.04790',5,'Thm 1.3']],
    ['approximate','clifford-t','unitary',["Batched synthesis · identical one-qubit gates",{"problem":"Approximate $m$ copies of a one-qubit gate","method":"Any $m$ · phases by Hamming weight","aliases":"$m$ one-qubit gates in parallel Identical copies · arbitrary $m$","cost":"$O(m+L)$ T gates","ancillas":"$O(m+L)$","key":"$L=log(1/ε)$ · $ε$ operator error","order":13},{wires:'n',also:['cyclotomic']}],'Tensor products',"Given one gate $U$ and a copy count $m$, build a Clifford+T circuit within operator-norm error $ε$ of $U^{⊗m}$ on the full register.","For identical copies, the phase in each diagonal layer depends only on the number of ones. Compute the Hamming weight, apply the corresponding phase and undo the weight computation. The T count is optimal in the worst case, even allowing adaptive measurements. The error budget applies to the whole tensor product.",['2411.04790',6,'Thm 1.4']],
    ['approximate','clifford-t','block',["Block encoding · convex combination of signed Pauli strings",{"problem":"Encode a sum of Pauli strings in a unitary","method":"$P$ signed strings · convex combination · scale 1","aliases":"Pauli-sum block encoding $P$ signed Pauli strings · scale 1","cost":"$O(P(n+L))$ total gates","ancillas":"$Ω(log P)$ to $O(2ⁿP)$","key":"$n$ qubits · $L=log(1/ε)$ · $ε$ operator error","order":27},{wires:'n',also:['access','cyclotomic']}],'Pauli sums',"Given a convex combination of $P$ signed Pauli strings, build a unitary whose block selected by zero ancillas matches the sum within operator-norm error $ε$.","A short list of Pauli strings can describe a dense matrix. Take nonnegative weights summing to one, padding the list to a power of two if needed. Prepare amplitudes equal to the square roots of the weights, apply the selected signed Pauli string and undo the preparation. The zero block approximates the weighted sum to operator error $ε$. The cost counts Clifford and T gates together.",['2311.11365',6,'Thm 7 & Eq. (4)']],
    ['exact','local','state',["Dicke state · prescribed Hamming weight",{"problem":"Prepare a Dicke state of weight $k$","method":"One-qubit gates and all-to-all CX · $0<k<n$","aliases":"$n$ qubits · $0<k<n$","cost":"$O(n)$ gates~Depth $O(log n)$","ancillas":"0","key":"$k$ number of ones"},{wires:'from2'}],'Dicke states',"Given $n$ and $k$, prepare an $n$-qubit state with equal positive amplitudes on the strings of weight $k$ and zero amplitude elsewhere.",'Using arbitrary one-qubit gates and CX with unrestricted connectivity, both the gate count and depth are optimal up to constant factors. The logarithmic depth also holds for balanced states with $k=⌊n/2⌋$, ruling out the conjectured linear dependence on $k$.',['2611.27640',1,'Thm 1 · preprint'],['2505.15413',2,'Depth lower bound and conjecture']],
    ['approximate','clifford-t','oracle',["Multi-controlled Toffoli · arbitrary register size",{"problem":"Approximate a multi-controlled Toffoli gate","method":"Random parities · $n−1$ controls · $n≥3$","aliases":"Randomised · $n−1$ controls","cost":"$O(min{n,L})$ T gates per branch","ancillas":"≤ 1 clean","order":19,"key":"$L=log₂(1/ε)$ · $0<ε<1/2$"},{wires:'from3',also:['cyclotomic']}],'Toffoli',"For $n−1$ controls and $0<ε<1/2$, sample Clifford+T circuits whose average channel lies within diamond distance $ε$ of the target Toffoli.","Randomly chosen parities let the T count depend on the accuracy when the control register is large. The averaged channel has diamond distance at most $ε$ from the target. For $ℓ=⌈log₂(4/ε)⌉$, the construction uses one clean ancilla for $n≤ℓ+1$ and none for $n≥ℓ+2$. The T scaling is optimal for large $n$ and $1/ε$, even allowing adaptive measurements.",['2610.38189',13,'Thm 11 · all three cases'],['2510.07223',3,'Thms 1 & 3 · pp. 3–4']],
    ['approximate','clifford-t','unitary',["Block-sparse simulation · constant error",{"problem":"Approximate a unitary at fixed accuracy","method":"Block-sparse simulation · sufficiently large $n$","aliases":"Block-sparse simulation · fixed error","cost":"$O(N^{8/7})$ T gates up to logarithmic factors","ancillas":"$O(N^{6/7})$ clean up to logarithmic factors","order":17,"key":"$N=2ⁿ$ · fixed $0<ε<1/2$"},{wires:'large',also:['cyclotomic']}],'n qubits',"Given an $n$-qubit unitary and fixed $0<ε<1/2$, approximate it to operator-norm error at most $ε$, including the work qubits.","At constant accuracy, the circuit needs fewer work qubits than the high-precision construction. For sufficiently large $n$, simulate a sequence of block-sparse generators. The operator-norm error includes the work qubits. The proof of optimality for the T-count exponent is restricted to the sequential block-SELECT model.",['2610.18589',9,'Thms 3 & 5 · preprint']],
    ["exact","qudit-local","unitary",["General unitary · no ancillas",{"problem":"Implement an $n$-qudit unitary without ancillas","method":"Triangle algorithm · fixed $d$","aliases":"Controlled increments · fixed $d$","cost":"$O(d^{2n})$ controlled increments or inverses","ancillas":"0","key":"$d$ levels per qudit"},{"wires":"n"}],"n qudits","Given a $dⁿ×dⁿ$ unitary, implement it on the original wires using one-qudit gates, controlled increments and their inverses.","The Triangle algorithm uses Householder reflections to clear the matrix below its diagonal, then corrects the remaining phases. Each controlled increment adds one modulo $d$ to the target when the control is $|d−1⟩$.",["quant-ph/0509161",12,"§§6.1–6.2 & Table 2"]],
    ["exact","reversible","oracle",["Multi-controlled swap · d ≥ 3",{"problem":"Swap levels 0 and 1 under $k$ controls","method":"Single-dit and controlled transpositions · $d≥3$","aliases":"$k$-controlled swap of levels 0 and 1 Transposition library · $d≥3$","cost":"$O(kd³)$ gates","ancillas":"0 if $d$ is odd~1 borrowed if $d$ is even","key":"$k$ controls · $d$ levels per dit"},{"wires":"from2","dims":["qutrit","qudit"]}],"k controls","Given $k$ control dits and a target dit, exchange target levels $0$ and $1$ only for the all-zero control string and fix every other basis string.","The elementary gates are single-dit transpositions and a swap of levels $0$ and $1$ with one control on zero. For fixed $d$, the gate count grows linearly with the number of controls. In even dimensions the circuit returns the borrowed dit unchanged.",["2303.12979",3,"Thm III.2"],["2303.12979",6,"Thm III.6"]],
    ["approximate","qutrit-r","unitary",["Diagonal rotations · numerical study",{"problem":"Approximate a diagonal qutrit rotation","method":"Clifford+R · empirical fits · $L=log_{10}(1/ε)$","aliases":"1-qutrit diagonal rotation Sampled angles · $L=log_{10}(1/ε)$","cost":"Mean R count (fit)~$2.19+8.62L$ exhaustive~$3.20+10.77L$ Householder","ancillas":"0","key":"$ε$ Frobenius-norm error"},{"wires":"1"}],"1 qutrit","For each sampled $θ$ between $−π/2$ and $π/2$, approximate $diag(e^{−iθ/2},e^{iθ/2},1)$ to Frobenius error $ε$ and compare the two searches by R count.","For the sampled rotations, exhaustive search used fewer reflections on average. Householder search ran faster at high precision. The target is $diag(e^{−iθ/2},e^{iθ/2},1)$. The authors sampled angles between $−π/2$ and $π/2$. Both estimates are empirical averages and give no worst-case guarantee.",["2503.20203",3,"Eqs. (12)–(13)"],["2503.20203",7,"Eqs. (51)–(52), Fig. 2"]],
    ["approximate","clifford-v","unitary",["Pauli+V · conditional prime search",{"problem":"Approximate a Z rotation with Pauli+V","method":"Prime search · Conjectures 1–2 · free Paulis","aliases":"$R_z(θ)$ rotation Pauli+V · Conjectures 1–2","cost":"$≤3 log₅(1/ε)+O(log log(1/ε))$ V gates","time":{"kind":"expected","value":"$polylog(1/ε)$","note":"For a fixed angle and tolerance, the prime-search variant enumerates candidates. Under Conjectures 1 and 2, the expected cost includes the randomised sum-of-two-squares routine on successful prime candidates."},"ancillas":"0","key":"$ε$ trace-overlap error · Pauli gates free"},{"wires":"1"}],"1 qubit","Given $θ$ and $ε$, find a Pauli+V circuit for $R_z(θ)$ with trace-overlap error below $ε$ up to global phase.","The compiler searches candidates in order of increasing V-count and tests a prime condition. The bound assumes the paper’s conjectures about suitable lattice points. The approximation $W$ of $U$ satisfies $√(1−|tr(UW†)|/2)<ε$, which ignores global phase. The prime test can skip a shorter circuit.",["1412.1033",21,"Thm. 18 & Conjs. 1–2"]],
    ["approximate","qutrit-r","state",["Two levels on one qutrit · general position",{"problem":"Approximate a superposition of two levels","method":"One qutrit · general position · Conjecture 3","aliases":"Two-amplitude state","cost":"$≤(5/2) log₃(1/ε)$ $+O(log log(1/ε))$ R gates","ancillas":"0","key":"$ε$ vector error"},{"wires":"1"}],"1 qutrit","Given $x|0⟩+y|1⟩$ and sufficiently small $ε$ in general position, seek a Clifford+R circuit that prepares the state to vector error at most $ε$.","A sharper reflection count applies to a single qutrit under an extra condition on the target and precision. The target is $x|0⟩+y|1⟩$. The method allows a small amplitude on $|2⟩$ in the approximation. The bound assumes Conjecture 3 and a target and sufficiently small $ε$ in general position. The search can report an exception.",["1606.02315",9,"Alg. 1, Lemma 7 & Conj. 3"]],
    ["exact","qudit-local","unitary",["Diagonal unitary · prime d",{"problem":"Implement a diagonal $n$-qudit unitary","method":"Phase gadgets · prime $d$ · up to global phase","cost":"$≤dⁿ−1$ phase gadgets","ancillas":"0","key":"$d$ levels per qudit · up to phase"},{"wires":"n"}],"n qudits","Given the $dⁿ$ diagonal phases, choose gadget angles that reproduce every relative phase between basis states.","Each gadget adds a phase when a weighted sum of the input digits equals one modulo $d$. Use one angle per nonzero weight vector. Each gadget can compute the sum with SUM gates and local permutations, phase a single level and undo the computation. The bound counts gadgets, each of which can require several elementary gates.",["2504.12710",3,"v2 · §III.A, Lemma 1"]],
    ['exact','clifford-t','unitary',["Whole-matrix denominator reduction",{"problem":"Implement a one- or two-qubit unitary","method":"Reduce all columns together over $ℤ[1/√2,i]$","aliases":"1 or 2 qubits over $ℤ[1/√2,i]$","cost":"$O(k+1)$ total gates","ancillas":"≤ 1 clean","order":2,"key":"$k$ least exponent of $δ=1+ω₈$"},{wires:{1:{problem:"Implement a 1-qubit unitary"},2:{problem:"Implement a 2-qubit unitary"}},also:['cyclotomic']}],'1 or 2 qubits',"Given a one- or two-qubit unitary over $ℤ[1/√2,i]$, build an exact Clifford+T circuit with length at most linear in the denominator exponent.",'Take the least nonnegative $k$ such that every entry of $δ^k U$ belongs to $ℤ[ω₈]$, where $ω₈=exp(iπ/4)$. A bounded sequence of elementary operations lowers $k$. The final integral matrix costs a constant number of gates. This bounds total length without certifying minimum T-count.',['1408.6202',19,'Thm 1 & §§4.2–4.3']],
    ['exact','clifford-t','unitary',["Two-qubit T-optimal search",{"problem":"Minimise T gates for a two-qubit unitary","method":"Two-sided Clifford equivalence · up to phase","aliases":"2-qubit Clifford+T unitary","cost":"Minimum T-count","ancillas":"0","order":3},{wires:'2',also:['cyclotomic']}],'2 qubits',"Given a two-qubit Clifford+T target, find an ancilla-free implementation with the fewest T gates, ignoring global phase.","A pair of searches grows from the identity and the target until their classes meet. Equivalent points differ by free Cliffords on the left and right. Store one representative of each class at the current T-distance and reconstruct a minimum-length word from a shortest meeting. A table of radius $k$ alone covers only the classes within that radius.",['2601.19166',9,'§4 · Thms 4.3–4.4 · preprint']],
    ['exact','clifford-t','unitary',["Decide a T budget",{"problem":"Do $m$ T gates suffice for this unitary?","method":"$n$ qubits · nested search · up to phase","aliases":"Can $m$ T gates suffice? Nested meet-in-the-middle","cost":"Exact decision up to phase · exponential search","ancillas":"0","type":"test"},{wires:'n'}],'n qubits',"For a reachable $n$-qubit target, decide whether an ancilla-free Clifford+T circuit can match it up to phase using at most $m$ T gates.","The exact search stores short products and spends more time testing combinations to save memory. For a representable target, increase the budget until two products agree up to a Clifford. The first successful budget is optimal. The polynomial running time proposed for the separate pruning heuristic depends on a conjecture.",['2006.12440',15,'§4 · Thm 6 and §5']],
    ['exact','clifford-t','unitary',["Depth budgets for Clifford+T",{"problem":"Minimise depth or T-depth within a budget","method":"$n$ qubits · fixed Clifford+T gate library","aliases":"Find a circuit within a depth limit Meet-in-the-middle · fixed gate library","cost":"Minimum depth or minimum T-depth within budget","ancillas":"0"},{wires:'n'}],'n qubits',"Given a unitary and a limit on depth or T-depth, find an exact circuit minimising that quantity within the limit or show that none fits.","The choice of layers determines what the search minimises. For circuit depth, enumerate disjoint gates in each layer. For T-depth, allow arbitrary Cliffords between parallel T layers. Search from both ends and test for a meeting at each budget. Nested search trades space against time. The guarantee here applies to complete enumeration.",['1206.0758',5,'Lemma 1 and depth search'],['2101.03142',11,'§§4.1–4.2 · exact search']],
    ['exact','clifford-t','unitary',["Decision-diagram synthesis",{"problem":"Look for a circuit with few T gates","method":"$n$ qubits · decision diagram heuristic","aliases":"$n$-qubit Clifford+T unitary Global reduction · decision diagrams","cost":"Heuristic T-count and T-depth improvements","ancillas":"1 in cost model"},{wires:'n'}],'n qubits',"For a Clifford+T unitary, seek an exact circuit with low T-count and T-depth by simplifying several matrix columns together.","Choose transformations by their effect on several columns at once. The method represents the matrix by a decision diagram and aims to eliminate superposition before reducing the remaining phases and permutation. Resource savings are empirical. The experiments price controlled operations using an ancillary qubit.",['niemannGlobal',9,'Fig. 3 & §§4–7']],
    ['exact','clifford-t','unitary',["Learned T-count or CS-count search",{"problem":"Find a circuit with few T or CS gates","method":"Learned search · Clifford+T or Clifford+CS","aliases":"Find a low-cost exact circuit Reinforcement learning · heuristic","cost":"T-count or CS-count · empirical"},{wires:'n',also:['clifford-cs']}],'Two separate gate libraries',"Given a unitary, search for an exact decomposition with few T gates in Clifford+T or few CS gates in Clifford+CS on at least two qubits.","A learned policy guides the search for an exact decomposition. Choose the library first. For Clifford+T the objective is T-count. For Clifford+CS it is CS-count on at least two qubits. Benchmarks report the costs of successful searches. Neither success nor optimality is guaranteed in general.",['2509.21709',1,'Abstract & experiments']],
    ['exact','clifford-cs','unitary',["Multi-qubit CS-count search",{"problem":"Minimise CS gates for an $n$-qubit unitary","method":"$n≥2$ · nested search · up to phase","aliases":"Clifford+CS unitary on $n≥2$ qubits Nested meet-in-the-middle · up to phase","cost":"Minimum CS-count","ancillas":"0"},{wires:'from2'}],'At least two qubits',"For a reachable Clifford+CS target on at least two qubits, find an ancilla-free circuit that matches it up to global phase with the fewest CS gates.","A product of Clifford-conjugated CS gates followed by a free Clifford reduces synthesis to a search over factors. Split a CS budget between partial products. A matching pair certifies a circuit at that cost. For an exactly representable target, the first successful budget is minimal. The search is exponential. Faster pruning in the paper is heuristic.",['csOptimal',13,'Thm 3.2, Table 1 & Lemma 5.5']],
    ['exact','clifford-cs','unitary',["Best-first search on a lattice",{"problem":"Find a circuit for a two-qubit unitary","method":"Clifford+CS · best-first lattice search","aliases":"2-qubit Clifford+CS unitary Best-first search · Table 4.1","cost":"No minimum-count guarantee","time":{"kind":"worst","value":"$O(h+1)$ search steps","note":"Count best-first search steps for reachable inputs in the Clifford+CS row of Table 4.1. The basis fixes the valuation $h$. A step may require arithmetic on large integers."},"key":"$h$ largest invariant-factor valuation"},{wires:'2'}],'Two qubits',"Given a representable two-qubit unitary, find an exact Clifford+CS decomposition using the lattice basis and generators in Table 4.1.","A lattice invariant bounds how many search steps the algorithm takes. For the CS row of Table 4.1, the denominator is $1+i$ and the cost-zero group is Clifford. Measure $h$ in the basis specified there. Each gate set in the table has its own basis and generators. The step bound does not count bit operations.",['2405.19302',18,'Thm 4.4 & Table 4.1']],
    ['approximate','clifford-t','unitary',["Z rotations · worst-case bound",{"problem":"Approximate any Z rotation within a T bound","method":"Randomised prime search · Hypothesis 29","aliases":"$R_z(θ)$ rotation","cost":"$≤4 log₂(1/ε)+O(1)$ T gates","time":{"kind":"expected","value":"$O(log⁴(1/ε))$","note":"For a fixed angle and $0<ε≤1/2$, Hypothesis 29 gives $O(k)$ expected random trials with $k=O(log(1/ε))$. Each trial takes $O(k³)$ elementary steps in §8.2."},"ancillas":"0","key":"$ε$ operator-norm error"},{wires:'1',also:['cyclotomic']}],'One qubit',"For any angle $θ$, find an ancilla-free Clifford+T circuit within operator-norm error $ε$ of $R_z(θ)$ under the stated prime-density hypothesis.","Some angles need at least $4 log₂(1/ε)−9$ T gates. The upper bound uses a random search over lattice points and a hypothesis about the density of suitable primes. The lower bound is worst case. Other angles may admit considerably shorter approximations.",['1212.6253',13,'Algorithm 23, §§8.1–8.2, Hyp. 29 & Thm 30']],
    ['approximate','clifford-t','unitary',["Approximate T-count decision",{"problem":"Can a given T budget achieve error $ε$?","method":"$n$ qubits · Pauli tests · small error","aliases":"$n$-qubit unitary within error $ε$ Pauli amplitude and conjugation tests","cost":"Minimum T-count or T-depth in the small-error regime","type":"test","ancillas":"0","key":"$ε$ phase-invariant trace distance"},{wires:'n'}],'n qubits',"Given an $n$-qubit unitary, test whether an ancilla-free approximation within phase-invariant trace distance $ε$ meets a T-count or T-depth limit.","Test a proposed budget by removing candidate rotations and checking proximity to a Clifford. The distance is $√(1−|tr(U†W)|/2ⁿ)$. The search is exponential. The paper distinguishes testing a budget from recovering the residual Clifford, which requires sufficiently small error.",['2110.10292',12,'Algorithms 2–3 & §4']],
    ['approximate','clifford-cs','unitary',["Approximate CS-count search",{"problem":"Approximate a unitary with few CS gates","method":"$n≥2$ · search Clifford conjugates of CS","aliases":"$n≥2$ qubits within error $ε$ Enumerate products of CS conjugates","cost":"Search by increasing CS-count","ancillas":"0","key":"$ε$ phase-invariant trace distance"},{wires:'from2'}],'At least two qubits',"Given a unitary and tolerance $ε$, seek the fewest CS gates for an ancilla-free approximation within phase-invariant trace distance $ε$.","A Clifford remainder test lets the search consider one CS budget at a time. The paper minimises CS-count for $√(1−|tr(U†W)|/2ⁿ)≤ε$. Recovering the Clifford by rounding Pauli coefficients requires sufficiently small error. The exact two-qubit linear-time bound does not apply here.",['csOptimal',12,'Approximate synthesis and Clifford recovery']],
    ['approximate','inverse-free','unitary',["Inverse-free Solovay–Kitaev",{"problem":"Approximate a single-qubit unitary","method":"Inverse-free Solovay–Kitaev · fixed universal gate set","aliases":"1-qubit unitary in $SU(2)$ Universal gate set · inverses unavailable","cost":"$O(log^{2.988}(1/ε))$ gates","time":{"kind":"worst","value":"$polylog(1/ε)$","note":"Fix a finite universal gate set in $SU(2)$ and $0<ε<1$. The algorithm uses a fixed coarse net and counts fixed-size arithmetic and roots of fixed degree at unit cost."},"ancillas":"0","key":"$ε$ target error"},{wires:'1'}],'1 qubit',"Given $U∈SU(2)$ and a tolerance $ε$, find a sequence of available gates within $ε$ of $U$ without assuming access to their inverses.","An exponent below three suffices even if inverse gates are unavailable. The bound is for one qubit with a fixed universal gate set. The dimension-independent efficient compilation question remains open.",['2610.03655',19,'Thm 4.1 & Algorithm 3 · preprint']],
    ['approximate','clifford-t','unitary',["Unary tracker · supplied cosine-sine decomposition",{"problem":"Approximate a unitary using a catalyst","method":"Unary tracking · $K$ branches · no measurements","aliases":"$n$-qubit unitary $K$ mixing branches · catalyst supplied","cost":"$O(K+NL)$ T gates","ancillas":"$N+O(L)$ clean plus catalyst","order":18,"key":"$N=2ⁿ$ · $L=n+log₂(1/ε)$"},{wires:'n',also:['cyclotomic']}],'n qubits',"Given a cosine–sine decomposition and an exact phase-gradient catalyst, approximate the unitary to tolerance $0<ε<1/2$ on every normalised input, including catalyst and workspace restoration.","A unary register tracks the basis label across the supplied cosine-sine decomposition. Count a branch in $K$ when its one-qubit operation can turn a basis state into a superposition. This count depends on the decomposition. The measurement-free circuit requires an exact phase-gradient catalyst. For $0<ε<1/2$, the error bound holds for every normalised input and includes returning the catalyst and workspace.",['2611.34740',3,'Thm 1.1 & Def. 2.4 · preprint']],
    ['approximate','clifford-t','unitary',["Batched synthesis · identical n-qubit gates with catalyst",{"problem":"Approximate $r$ copies of an $n$-qubit gate","method":"Shared lookups · exact phase-gradient catalyst","aliases":"Shared lookups · catalyst supplied","cost":"$O(N²+Nr)$ total gates up to logarithmic factors","ancillas":"$O(N+r)$ up to logarithmic factors plus catalyst","order":18,"key":"$N=2ⁿ$ · $r≥1$"},{wires:'n',also:['cyclotomic']}],'Tensor products',"Given a classical description of $U$ and an exact phase-gradient catalyst, approximate $U^{⊗r}$ within a shared error budget $0<ε<1/2$ for $r≥1$.","Sharing the same lookup tables across all registers reduces the cost per copy. The same classically specified unitary acts on each register, with error $0<ε<1/2$ for the whole tensor product. The construction uses an exact phase-gradient catalyst. The gate count includes one-qubit Clifford gates, CX and T. Both bounds hide logarithmic factors in $N$, $r$ and $1/ε$.",['2611.34740',4,'Thm 1.3 · preprint']],
    ['exact','clifford','unitary',["Clifford circuit on a line",{"problem":"Build a Clifford on a line of qubits","method":"$n$ qubits · only neighbours interact","aliases":"$n$ qubits · nearest neighbours","cost":"CX depth $≤6n$","time":{"kind":"worst","value":"$poly(n)$","note":"The input is a signed binary Clifford tableau. The classical construction uses binary elimination on a line for both fixed and permuted outputs. Only CX layers count towards circuit depth."},"ancillas":"0"},{wires:'n'}],'n qubits',"Implement a given Clifford when the qubits form a chain and every two-qubit gate must act on adjacent sites.","On a line of ten qubits, 60 CX layers suffice for any Clifford. Only neighbouring qubits need to interact. The bound scales linearly with the length of the line, ignores global phase and counts only layers of CX gates. If outputs may be permuted, $5n$ layers suffice.",['2612.39560',11,'Thms 3 & 5 · pp. 11, 17 · preprint']],
    ['exact','clifford','isometry',["k → n Clifford isometry on a line",{"problem":"Encode $k$ qubits into $n$ qubits","method":"Clifford circuit · only adjacent pairs on a line","aliases":"Encode on a line $k→n$ Clifford isometry","cost":"Two-qubit depth $≤4n+3k−2$","ancillas":"0","key":"$k$ inputs · $n$ outputs"},{wires:'n'}],'k → n qubits',"Find a circuit for a given Clifford encoding. It must take any $k$-qubit input and $n−k$ qubits in $|0⟩$ to the corresponding $n$-qubit code state.","To encode two qubits into five, start with the two inputs and three qubits in $|0⟩$. All five are outputs, so no extra wires are needed. On a line, a two-qubit gate can act on wires 2 and 3, but never directly on 2 and 4. The graph-state construction implements the encoding up to global phase.",['2212.06928',25,'Def. 3 & Thm 6']],
    ['exact','clifford','state',["Stabilizer state on a line",{"problem":"Prepare a stabilizer state on a line","method":"$n$ qubits · only neighbours interact","aliases":"$n$ qubits · nearest-neighbour line","cost":"CX depth $≤n+⌈n/2⌉+3$","time":{"kind":"worst","value":"$poly(n)$","note":"The input consists of stabilizer generators. The classical algorithm reduces their binary tableau and constructs a circuit on a line. Both output orders have polynomial compilation time."},"ancillas":"0"},{wires:'n'}],'n qubits',"Starting from $|0⟩$ on every wire, prepare the specified stabilizer state using two-qubit gates only between neighbours.","Allowing the output qubits to change places reduces the bound to $n+3$ CX layers. Start all $n$ qubits in $|0⟩$ on a line. If each output has a fixed position, the bound includes another $⌈n/2⌉$ layers.",['2612.39560',18,'Thms 6–7 · preprint']],
    ['exact','clifford-t','isometry',["Isometry search · quantum AND example",{"problem":"Compute AND while keeping both inputs","method":"Clifford+T · A* search for a $2→3$ isometry","aliases":"Compute a quantum AND Isometry search · $2→3$ qubits","cost":"4 T gates for this example","ancillas":"0","order":8},{wires:'3',also:['cyclotomic']}],'2 → 3 qubits',"Given two input qubits, compute their AND coherently into a third qubit initialised to zero while preserving both inputs.","The four-T circuit maps $|x,y,0⟩$ to $|x,y,xy⟩$. The third qubit is an output, so no additional workspace is needed. For general isometries, A* search with the heuristic in Eq. (28) can minimise T-count up to phase when Cliffords are free.",['2405.19302',22,'Eq. (28), Thm 4.3 & Table 5.2(a)']],
    ['exact','clifford-t','isometry',["k → n isometry over the ring · k < n",{"problem":"Can $n$ wires realise this $k→n$ isometry?","method":"$k<n$ · test entries in $ℤ[1/√2,i]$ · derived","aliases":"$k<n$ · derived","cost":"Every matrix entry lies in $ℤ[1/√2,i]$.","ancillas":"0","type":"test","order":9,"key":"$k$ inputs · $n$ outputs"},{wires:'n',also:['cyclotomic']}],'k < n qubits',"Given an isometry with $k<n$, decide whether Clifford+T gates on the $n$ output wires can realise it exactly when $n−k$ wires start at zero.","An unused column lets you fix the determinant without changing the isometry. Complete the prescribed columns to a unitary with entries in the same ring. Rescale one unused column to make the determinant 1. The $n−k$ wires initialised in $|0⟩$ become outputs. This is a consequence of the unitary synthesis theorem.",['1212.0506',4,'Lemmas 5–6 & Cor. 2']],
    ['exact','clifford-t','state',["State preparation over the ring",{"problem":"Test exact preparation of a pure state","method":"$n≥1$ · amplitudes in $ℤ[1/√2,i]$ · derived","aliases":"$n$ qubits · derived","cost":"Every amplitude lies in $ℤ[1/√2,i]$.","ancillas":"0","type":"test","order":10},{wires:'n',also:['cyclotomic']}],'n qubits',"Given a normalised $n$-qubit vector, decide whether an ancilla-free Clifford+T circuit can prepare it exactly from the all-zero state.","A pure state specifies just one column of a unitary. For $n≥1$, complete the normalised state vector to a unitary with determinant 1 and entries in the same ring. Applying it to the all-zero input prepares the state exactly. This follows from the isometry criterion.",['1212.0506',4,'Derived from Lemmas 5–6 & Cor. 2']],
    ['exact','reversible','oracle',["Invertible linear maps · CX only",{"problem":"Reduce CX count for a binary linear map","method":"All-to-all CX · block elimination","aliases":"Minimise CX count Invertible linear map · all-to-all","cost":"$Θ(n²/log n)$ CX gates in the worst case","time":{"kind":"worst","value":"$O(n³/log n)$","note":"For an invertible binary matrix, the algorithm uses $O(n²/log n)$ row operations. Allowing $O(n)$ bit operations per row gives the stated upper bound."},"ancillas":"0","key":"$n$ input bits"},{wires:'n',also:['clifford']}],'Linear maps',"Given an invertible binary matrix $A$, build a circuit for $x↦Ax$ modulo two with asymptotically optimal worst-case CX count.","One CX can clear a whole block of matching bits in two rows of a binary matrix. Group rows by their pattern in the current block, then cancel duplicates by adding rows modulo two. With unrestricted connectivity this gives the optimal worst-case gate count up to constant factors.",['quant-ph/0302002',10,'Thm 1 & runtime analysis']],
    ['exact','reversible','oracle',["Permutations · X, CX and CCX on n ≥ 4 bits",{"problem":"Check whether a permutation needs a spare bit","method":"X, CX and CCX · $n≥4$ bits","aliases":"Permutation on $n≥4$ bits","cost":"An odd permutation needs one spare bit. An even one needs none.","ancillas":"0 if even~1 borrowed if odd","type":"test"},{wires:'from4'}],'Permutations',"Given a permutation of the $2ⁿ$ bit strings, use its parity to decide whether these gates can realise it on the original $n$ wires.","Swapping just two bit strings requires a spare bit once $n≥4$. Every X, CX or CCX on these wires induces an even permutation, and together they generate all even permutations. For an odd permutation, one spare bit in any initial state suffices and is restored.",['quant-ph/0207001',9,'Lemma 11, Thm 12 & Cor. 13']],
    ['exact','local','unitary',['Diagonal unitary · parity traversal',
      {problem:'Implement a diagonal $n$-qubit unitary',method:'CX and Z rotations · up to global phase',
       cost:'$2ⁿ−1$ Z rotations~$2ⁿ−2$ CX gates',ancillas:'0'},{wires:'n'}],'n qubits',
      'Given the diagonal phases, build a circuit on the input wires up to one global phase.',
      'Visit the nonzero parities with CX gates, applying one Z rotation per parity. Restore the input bits. The gate count is asymptotically optimal among stable constructions for general diagonal targets (Defs. 1.1–1.2).',
      ['quant-ph/0303039',2,'Thm. 1.3 & Rem. 1.4']],
    ['exact','clifford-t','unitary',['Toffoli · four clean ancillas',
      {problem:'Implement Toffoli with one T layer',method:'Clifford+T · compute and uncompute parities',
       cost:'7 T or T† gates~T-depth 1',ancillas:'4 clean'},{wires:'3'}],'3 qubits',
      'Implement an exact Toffoli gate with four work qubits initialised and returned to zero.',
      'Conjugate CCZ by Hadamards on its target. Store four parities to apply all seven phases simultaneously.',
      ['1210.0974',2,'Fig. 1 & §2']],
    ['exact','local','unitary',["Arbitrary n-qubit unitary",{"problem":"Decompose an $n$-qubit unitary recursively","method":"Quantum Shannon decomposition · no ancillas","cost":"$O(4ⁿ)$ CX gates","ancillas":"0"},{wires:'n'}],'n qubits',"Given a $2ⁿ×2ⁿ$ unitary, express it as a circuit of one-qubit gates and CX acting only on the $n$ input wires.","Separate one qubit at a time to turn a large unitary into four smaller ones. Three rotations controlled by the remaining qubits connect the four subcircuits. The count covers CX gates and assumes arbitrary one-qubit gates are available.",['quant-ph/0406176',14,'Thm 13 & §5.3']],
    ['exact','local','isometry',["m → n isometry · n > 2",{"problem":"Implement an $m→n$ qubit isometry","method":"Column reduction · $m≤n$ and $n>2$","aliases":"$m→n$ isometry $n>2$ · column reduction","cost":"$≤2^{m+n}+O(n² 2^m)$ CX gates","ancillas":"0","key":"$m$ inputs · $n$ outputs · $m≤n$"},{wires:'from3'}],'m → n qubits',"Given $2^m$ orthonormal columns on $n$ qubits, map each $m$-bit basis input with $n−m$ zero qubits to the corresponding column.","Only the $2^m$ columns reached by the inputs need a circuit. Start the $n−m$ new output qubits in $|0⟩$ and reduce the specified columns one by one. Those qubits carry the result, so the circuit needs no workspace beyond its $n$ outputs.",['1501.06911',6,'Thm 2']],
    ['exact','local','isometry',["Sparse isometry W",{"problem":"Build a circuit for a sparse qubit isometry","method":"Householder · one clean and one borrowed qubit","aliases":"Householder elimination","cost":"$O(n·nnz(W))$ CX gates","ancillas":"1 clean, 1 borrowed","key":"$n$ output qubits · $nnz(W)$ nonzero entries"},{wires:'n'}],'Sparse maps',"Given a sparse isometry $W$ with $n$ output qubits, implement $W$ with a CX count that scales with its number of nonzero entries.",'A clean qubit lets Householder reflections eliminate columns without introducing nonzeros in the remaining columns. This implementation also borrows and restores one qubit beyond the $n$ outputs.',['2006.00016',3,'Table 1 & Lemma 27']],
    ['exact','local','state',["State preparation · N output and address bits",{"problem":"Prepare a state selected by an address","method":"Coherent selection · $N=n+k$ · $k=0$ allowed","aliases":"Optional address register","cost":"$O(2^N)$ gates~Depth $O(N+2^N/(N+m))$","ancillas":"$m$ clean","key":"$N$ output and address qubits · $m$ work qubits"},{wires:'n'}],'n qubits',"Given $2^k$ target states on $n$ qubits, map $|j⟩|0ⁿ⟩$ to $|j⟩|ψ_j⟩$ for every address $j$, preserving superpositions of addresses.","The same circuit can prepare one state or select among $2^k$ states in superposition. Start the $n$ output qubits at zero and use $k$ address qubits for coherent selection. Setting $k=0$ gives ordinary state preparation, and both size and depth are worst-case optimal up to constants.",['2202.11302',3,'Thms 1–2']],
    ['exact','qudit-local','state',["Pure state on n qudits · fixed d",{"problem":"Prepare a pure state on $n$ qudits","method":"Controlled Householder reflections · fixed $d$","cost":"$O(dⁿ)$ two-qudit gates","ancillas":"0","key":"$d$ levels per qudit"},{wires:'n'}],'n qudits',"Given a normalised vector of $dⁿ$ amplitudes, construct a circuit that prepares it from $n$ qudits initialised to zero.","Design the circuit backwards by taking the target state to the all-zero state. One-qudit gates and singly controlled Householder reflections cancel amplitudes in turn. Reversing the sequence and taking each gate’s adjoint prepares the target without workspace.",['quant-ph/0509161',5,'§5']],
    ['exact','adaptive','channel',["m → n qubit channel",{"problem":"Implement an $m→n$ qubit channel","method":"One-qubit gates, CX, measurement and reset","cost":"$max(m+1,n)$ total qubits","key":"$m$ input and $n$ output qubits","ancillas":"0 if $n>m$~1 suffices if $n≤m$"},{wires:'n',also:['local']}],'m → n qubits',"Given a channel from $m$ input qubits to $n$ output qubits, realise it for every input using at most $max(m+1,n)$ qubits in total.","If the output is wider than the input, the output register alone has room for the entire computation. Otherwise, one extra qubit suffices. Measurements, reset and discard let a circuit built from arbitrary one-qubit gates and CX reuse its qubits.",['1609.08103',2,'Measured circuit model']],
    ['exact','adaptive','channel',["One-qubit channel · randomness and feedback",{"problem":"Simulate a single-qubit channel with one CX","method":"Random choice of circuit · measurement feedback","aliases":"1-qubit channel","cost":"1 CX and 4 local operations per run","ancillas":"1 measured"},{wires:'1',also:['local']}],'1 → 1 qubit',"Given a single-qubit channel, choose two circuits and their sampling probabilities so that their average implements the channel exactly.","A classical coin toss selects one of two small circuits for each run. Couple the input to a qubit prepared in $|0⟩$ with one CX, measure the auxiliary qubit and apply the correction selected by its outcome. Averaging the two branches gives the target channel with at most four one-qubit operations per run.",['1305.2783',3,'Prop. 1']],
    ['exact','adaptive','channel',["Channel of Kraus rank r ≥ 2",{"problem":"Implement a channel with one reusable probe","method":"Equal dimensions · rank $r≥2$ · adaptive readout","aliases":"Channel of Kraus rank $r$","cost":"$⌈log₂ r⌉$ rounds","ancillas":"1 resettable probe","key":"$r$ minimum number of Kraus operators"},{wires:'n',dims:anyDimension}],'d → d levels',"Given a channel on a $d$-level system, choose adaptive probe measurements that yield the required output when the record is discarded.","A single probe can reveal the Kraus label one bit at a time. Measure and reset the probe after each joint unitary, adapting the next unitary to the record. Discarding the record gives the channel, and each round can cost many elementary gates.",['1611.03463',3,'§III.B & Fig. 2']],
    ['exact','adaptive','measurement',["Instrument · M outcomes, maximum Kraus rank r",{"problem":"Implement an instrument with $M$ outcomes","method":"Adaptive readout · $M≥2$ · maximum Kraus rank $r$","cost":"$⌈log₂ M⌉+⌈log₂ r⌉$ rounds","ancillas":"1 resettable probe","key":"$r$ max. Kraus rank per outcome"},{wires:'n',dims:anyDimension}],'Instruments',"Given the operation for each outcome, use one reusable probe to return both the outcome label and the corresponding quantum state.","Keep the measurement outcome together with the corresponding quantum state. For $M≥2$, the first $⌈log₂ M⌉$ probe readings encode the outcome. Up to $⌈log₂ r⌉$ further adaptive readings resolve the Kraus label within that outcome and can then be discarded.",['1611.03463',10,'§IV.E · instrument construction']],
    ['exact','adaptive','measurement',["N-outcome POVM",{"problem":"Sample an $N$-outcome POVM exactly","method":"Adaptive binary tree · any finite dimension","cost":"$≤⌈log₂ N⌉$ rounds","ancillas":"1 resettable probe"},{wires:'n',dims:anyDimension}],'POVMs',"Given $N$ measurement effects, use binary probe readings to sample the specified outcome probabilities for any input state.","A three-outcome measurement needs at most two yes-or-no readings of the same probe. For any finite-dimensional system, each probe result selects the next joint unitary in a binary tree. The guarantee covers the outcome probabilities and leaves the post-measurement state unspecified.",['0712.2665',3,'§IV, Eqs. (6a–b)']],
    ['exact','adaptive','measurement',["POVM with postselection",{"problem":"Sample a finite POVM by postselection","method":"Random projective measurements · dimension $d$","cost":"Success $≥1/d$ without ancillas, $≥1/8$ with one ancillary qubit.","type":"test"},{wires:'n',dims:anyDimension}],'Postselection',"Given a POVM on a $d$-level system, choose projective measurements and a rejection rule so that accepted outcomes follow the POVM distribution.","One extra qubit gives a success guarantee that stays constant as the system grows. Choose a projective measurement at random and reject trials marked as failures. Among successful trials the outcome distribution is exactly that of the requested finite POVM.",['1807.08449',3,'Thm 1'],['2501.09339',4,'Result 1']],
    ['exact','access','block',["Overlap matrix block encoding",{"problem":"Encode pairwise state overlaps in a unitary","method":"State-preparation oracles · $R$ followed by $L†$","aliases":"Overlap block encoding","cost":"One call each to $L†$ and $R$","ancillas":"$a$ block qubits","key":"$L,R$ state-preparation unitaries"},{wires:'n'}],'Overlaps',"Given unitaries $L$ and $R$ that prepare two indexed families of states, build a unitary whose zero-ancilla block has entries $⟨ψ_i|φ_j⟩$.",'Let $L$ and $R$ prepare $|ψ_i⟩$ and $|φ_j⟩$ from basis labels and $a$ zero qubits. Apply $R$ then $L†$ to obtain entries $⟨ψ_i|φ_j⟩$ in the block where those qubits start and end at zero.',['1806.01838',43,'Lemma 47']],
    ['approximate','clifford-t','state',["Pure n-qubit state",{"problem":"Prepare an arbitrary $n$-qubit pure state","method":"Magnitudes then phases · Euclidean vector error","aliases":"$n$ qubits · vector error","cost":"$O(√(2ⁿL)+L)$ T gates","ancillas":"$O(√(2ⁿL)+L)$","order":21,"key":"$L=log(1/ε)$ · $ε$ vector error"},{wires:'n',also:['cyclotomic']}],'Pure states',"Given a normalised amplitude vector, prepare it from all zeros within Euclidean error $ε$ and return every work qubit exactly to zero.",'The matching worst-case lower bound also holds for expected T-count with adaptive measurements and trace-distance error.',['2411.04790',3,'Thms 1.1 & 4.1']],
    ['approximate','clifford-t','state',["Rank-r mixed state · N = n + ⌈log₂ r⌉",{"problem":"Prepare a mixed state of rank $r$","method":"Purification · trace distance · derived","aliases":"$n$ qubits · purification","cost":"$O(√(2^q L)+L)$ T gates","ancillas":"$q−n$ purifying wires plus workspace","order":22,"key":"$q=n+⌈log₂ r⌉$ · $L=log(1/ε)$"},{wires:'n',also:['cyclotomic']}],'Mixed states',"Given an $n$-qubit density matrix of rank $r$, prepare a state within trace distance $ε$ by discarding $⌈log₂ r⌉$ qubits of a larger pure state.","Prepare a purification on $q$ qubits to vector error $ε$. Tracing out the $q−n$ purifying qubits cannot increase trace distance. The T-count follows from the pure-state bound.",['2411.04790',3,'From Thm 1.1 by purification']],
    ['approximate','clifford-t','isometry',["Isometry · K columns in dimension N, error per column",{"problem":"Approximate the first $K$ columns of a unitary","method":"Householder reflections · error per column","aliases":"Isometry with $K$ columns Dimension $N$ · per column","cost":"$Õ(K√N)$ T gates","ancillas":"$Õ(√N)$","order":20,"key":"$N=2ⁿ$ rows · $Õ$ hides log factors"},{wires:'n',also:['cyclotomic']}],'K columns',"Given $K$ orthonormal vectors in dimension $N$, approximate them by the first $K$ columns of a single circuit to Euclidean error at most $ε$ per column.","If only the first $K$ columns matter, you need just $K$ Householder reflections and a diagonal phase correction. The Euclidean error is at most $ε$ per specified orthonormal column but can be larger on superpositions. The circuit uses an embedding qubit and can borrow extra workspace to save T gates. The omitted factors are logarithmic in $N$ and $1/ε$.",['1812.00954',6,'§4 & Table 1']],
    ['approximate','clifford-t','oracle',["Toffoli · averaged channel, ℓ = ⌈log₂(4/ε)⌉",{"problem":"Approximate a multi-controlled Toffoli","method":"No ancillas · $n−1$ controls · $ℓ=⌈log₂(4/ε)⌉$","aliases":"Averaged channel · $ℓ=⌈log₂(4/ε)⌉$","cost":"$8ℓ−8$ T gates per branch~$n≥⌈3ℓ/2⌉$","ancillas":"0","order":19,"key":"$n−1$ controls · $ε$ error of the averaged channel"},{wires:'large',also:['cyclotomic']}],'Toffoli',"For $0<ε<1$ and $n≥⌈3ℓ/2⌉$, sample measurement-free circuits whose average channel lies within diamond distance $ε$ of Toffoli with $n−1$ controls.","Above the stated threshold, the T-count bound depends only on the allowed error. For $0<ε<1$, sample a fresh circuit on each call and compute parities on the controls themselves. Every branch runs without measurements, and the averaged channel is within diamond distance $ε$.",['2610.38189',13,'Thm 11 · preprint']],
    ['approximate','adaptive','channel',["One-qubit channel · output trace-norm error",{"problem":"Approximate a single-qubit channel","method":"Finite local gates · randomness and feedback","aliases":"1-qubit channel","cost":"1 CX and $O(log^{3.97}(1/ε))$ local gates","time":{"kind":"worst","value":"$O(log^{3.97}(1/ε))$","note":"Proposition 3 bounds classical compilation for every input channel using a fixed Solovay–Kitaev lookup table. The random choice of a circuit belongs to channel simulation."},"ancillas":"1 measured","key":"$ε$ maximum output trace-norm error"},{wires:'1'}],'1 → 1 qubit',"Given a single-qubit channel and tolerance $ε$, approximate its output to trace-norm error at most $ε$ for every input without a reference system.","Higher precision increases the number of local gates while the circuit still uses just one CX. Randomly select a circuit, compile its local operations in a finite Solovay–Kitaev basis and use measurement feedback. The trace-norm guarantee holds for every input state without a reference system.",['1305.2783',4,'Prop. 3 & Eq. (10)']],
    ['approximate','adaptive','measurement',["N-outcome POVM · binary tree",{"problem":"Approximate qubit POVM probabilities","method":"Adaptive binary tree · $N≥2$ · derived bound","aliases":"$N$-outcome POVM Binary tree · derived","cost":"$≤⌈log₂ N⌉$ rounds with approximate joint gates","ancillas":"1 resettable probe","key":"$ε$ allowed error in outcome probabilities"},{wires:'n'}],'POVMs',"Given a fixed qubit POVM and $ε>0$, approximate its outcome distribution to total variation error at most $ε$ using a finite gate set.","Divide the allowed error by the depth of the tree, even when the tree has many branches. For a fixed qubit POVM with $N≥2$, approximate each joint unitary up to phase to operator error $ε/⌈log₂ N⌉$ in a finite inverse-closed gate set dense up to phase. Trace-distance contractivity bounds the total variation error of the outcomes by $ε$.",['0712.2665',3,'Binary tree · §IV'],['2306.13158',2,'Thms 1.1–1.2 & 1.4']],
    ['approximate','access','block',["Sparse matrix block encoding",{"problem":"Encode a sparse matrix to accuracy $ε$","method":"At most $r$ nonzeros per row and $c$ per column","aliases":"Sparse block encoding","cost":"4 oracle calls · scale $√(rc)$","ancillas":"$w+3$ block qubits plus workspace","key":"$2^w×2^w$ matrix"},{wires:'n'}],'Sparse matrices',"Given oracle access to a $2^w×2^w$ matrix $A$ with $|A_{ij}|≤1$, build a unitary whose zero-ancilla block scaled by $√(rc)$ approximates $A$ to operator error $ε$.","The normalisation depends on the number of nonzeros per row and column, even for an exponentially large matrix. For $|A_{ij}|≤1$, query the row and column index oracles once each and the exact $b$-bit entry oracle twice. The zero block $U_{00}$ satisfies $‖A−√(rc)U_{00}‖≤ε$ in operator norm.",['1806.01838',43,'Lemma 48']],
    // Counting CNOT layers differs from counting CNOT gates.
    ['exact','clifford','unitary',["Clifford depth · all-to-all",{"problem":"Build a Clifford with few CX layers","method":"$n$ qubits · any pair can interact","aliases":"Minimise CX depth $n$-qubit Clifford · all-to-all","cost":"$(4+o(1))n/log₂ n$ CX layers","time":{"kind":"expected","value":"$poly(n)$","note":"Fix the Clifford by its signed Pauli images. The average is over independent retries in the binary synthesis algorithm. Every returned circuit satisfies the depth bound."},"ancillas":"0","key":"Worst case · $o(1)→0$ as $n$ grows"},{wires:'n'}],'n qubits',"Implement a given Clifford in few CX layers when single-qubit Cliffords are free and disjoint CX gates can run together.","For large circuits the leading factor of four is optimal in the worst case. The randomised compiler returns a circuit in expected polynomial time. A layer can use any disjoint pairs. Single-qubit Cliffords are free, measurements are excluded and global phase is ignored.",['2612.11583',4,'Thm 3.1 · preprint']],
    ['exact','clifford','unitary',["CZ networks · all-to-all",{"problem":"Replace CZ gates with CX and local gates","method":"$n$ qubits · any pair can interact","aliases":"Compile a CZ network $n$ qubits · all-to-all","cost":"$(1+o(1))n/log₂ n$ CX layers","time":{"kind":"expected","value":"$poly(n)$","note":"Fix the symmetric binary adjacency matrix with zero diagonal. The average is over the compiler’s random retries. Every returned circuit satisfies the depth bound."},"ancillas":"0","key":"Worst case · $o(1)→0$ as $n$ grows"},{wires:'n'}],'n qubits',"Given the pairs that require CZ gates, implement their combined action with few CX layers and free single-qubit Cliffords.","For CZ networks the leading constant in the worst-case CX depth drops from four to one. The randomised compiler uses disjoint CX gates in each layer, with any pair allowed. Single-qubit Cliffords are free and there are no measurements. The worst-case lower bound matches the leading term.",['2612.11583',4,'Thm 3.1 · preprint']],
    ['exact','reversible','oracle',["Linear maps · all-to-all CX depth",{"problem":"Reduce CX depth for a binary linear map","method":"All-to-all CX · no extra wires or measurements","aliases":"Minimise CX depth Invertible linear map · all-to-all","cost":"$(2+o(1))n/log₂ n$ CX layers","time":{"kind":"expected","value":"$poly(n)$","note":"Fix an invertible binary matrix. The classical algorithm retries a random construction. Its expected time is polynomial and every output is a CX circuit within the depth bound."},"ancillas":"0","key":"$n$ bits · $o(1)→0$ as $n$ grows"},{wires:'n',also:['clifford']}],'n bits',"Given an invertible binary matrix $A$, schedule disjoint CX gates in layers to implement $x↦Ax$ modulo two with asymptotically optimal worst-case depth.","Disjoint CX gates can run at once, so the scheduling problem is to minimise the number of layers. With unrestricted connectivity, the preprint gives a matching worst-case lower bound for circuits using only CX gates, with no measurements or extra wires.",['2612.11583',4,'Thm 3.1 · preprint']],
    ['exact','clifford','state',["Stabilizer state · all-to-all depth",{"problem":"Prepare a stabilizer state in few CX layers","method":"$n$ qubits · any pair can interact","aliases":"$n$ qubits · all-to-all","cost":"$(1+o(1))n/log₂ n$ CX layers","time":{"kind":"expected","value":"$poly(n)$","note":"Fix the stabilizer generators. The average is over random retries during classical compilation. Every returned preparation circuit satisfies the depth bound."},"ancillas":"0","key":"Worst case · $o(1)→0$ as $n$ grows"},{wires:'n'}],'n qubits',"Starting from $|0⟩$ on every wire, prepare the target stabilizer state using few rounds of parallel CX gates.","Preparing a stabilizer state from zeros has the same leading CX depth as compiling a CZ network. The randomised compiler uses disjoint pairs, free single-qubit Cliffords and no measurements. Any pair can interact. The leading constant is optimal in the worst case.",['2612.11583',4,'Thm 3.1 · preprint']],
    ['exact','clifford','state',["Stabilizer state via a graph G",{"problem":"Prepare a stabilizer state from a graph","method":"One CZ per edge · local Clifford gates","aliases":"Graph-state construction","cost":"One CZ per edge","ancillas":"0"},{wires:'n'}],'n qubits',"Given a stabilizer state, find a graph and single-qubit gates that let you prepare it using CZ gates along the edges.","Draw one vertex per qubit. Each edge costs one CZ gate. Choose a graph state equivalent to the target under single-qubit Cliffords. Prepare each vertex in $|+⟩$, apply CZ along every edge, then change the local bases. With all pairs available this costs at most $n(n−1)/2$ CZ gates.",['quant-ph/0308151',3,'Thm 1'],['quant-ph/0307130',3,'Eqs. (9)–(10)']],
    ['exact','clifford','isometry',["Clifford isometries · Choi test",{"problem":"Is this encoding possible with Cliffords?","method":"$m$ input qubits · $n$ output qubits","aliases":"Test a Clifford isometry $m→n$ qubits","cost":"The Choi state is a pure stabilizer state.","ancillas":"0","type":"test","key":"$m$ inputs · $n$ outputs · $m≤n$"},{wires:'n'}],'m → n qubits',"Given an isometry, decide whether a Clifford circuit with $n−m$ fresh output qubits can implement it.","You can test a Clifford encoder by testing one state. Apply the isometry to one half of each of $m$ Bell pairs to form its Choi state. If that state is a pure stabilizer state, $n−m$ fresh outputs in $|0⟩$ suffice. The test is exact up to global phase.",['2311.06133',8,'Thm 3']],
    ['exact','clifford','channel',["Non-adaptive Clifford channels",{"problem":"Can a Clifford circuit realise this channel?","method":"No gates conditioned on measurement outcomes","aliases":"No feedback","cost":"The Choi state is a stabilizer code projector divided by its rank.","ancillas":"Fresh qubits allowed","type":"test"},{wires:'n'}],'Qubit channels',"Given a quantum channel, decide whether a Clifford circuit can implement it without adapting later gates to earlier measurement results.","Testing one state tells you whether a feedback-free Clifford circuit exists. Apply the channel to one half of each input Bell pair. The resulting Choi state must equal the projector onto a stabilizer code divided by its rank. This condition also suffices without classical feedback.",['2311.06133',9,'Thms 4 & 7']],
    ['exact','clifford-t','unitary',["One qubit · minimum T-count",{"problem":"Find the minimum T-count for one qubit","method":"Bloch rotation · denominators over $ℤ[√2]$","aliases":"1-qubit unitary","cost":"$k$ T gates · optimal","time":{"kind":"worst","value":"$O(k)$ arithmetic operations for $k>0$","note":"Each reduction of the exact Bloch matrix lowers $k$ by one and costs a bounded number of arithmetic operations. The $k=0$ case uses a Clifford lookup."},"ancillas":"0","order":1,"key":"Least $k$ making all entries of $(√2)^k B$ lie in $ℤ[√2]$","term":"bloch"},{wires:'1',also:['cyclotomic']}],'1 qubit',"Given the Bloch rotation $B$ of a reachable one-qubit gate, compute the fewest T gates needed to implement the gate up to phase.",'Use the $3×3$ real rotation $B$ induced by the target. Find the smallest $k≥0$ such that $(√2)^k B$ has entries in $ℤ[√2]$. For a reachable target, this gives the minimum T-count up to global phase. Hadamard has $k=0$ and T has $k=1$.',['1312.6584',5,'Thm 5.1, Lemma 4.10 & Cor. 3.1']],
    ['exact','clifford-t','unitary',["n qubits · reflection synthesis",{"problem":"Build an $n$-qubit unitary from reflections","method":"Householder · entries in $ℤ[1/√2,i]$","aliases":"$n$-qubit unitary with entries in $ℤ[1/√2,i]$ Householder reflections","cost":"$O(4ⁿnκ)$ total gates","time":{"kind":"worst","value":"$poly(2ⁿ,4ⁿnκ)$","note":"For $D=2ⁿ$ and $κ≥1$, reduce $D$ reflection vectors separately, each of length $2D$. Their common denominator exponent is at most $κ+1$. Column reduction therefore takes polynomial work in $D$ and the displayed gate bound using exact ring arithmetic.","derived":true},"ancillas":"≤ 2","order":4,"key":"$(√2)^κ$ = common denominator of $U$","term":"matrix"},{wires:'n',also:['cyclotomic']}],'n qubits',"For a unitary over $ℤ[1/√2,i]$, construct an exact Clifford+T circuit with at most two work qubits.","Two spare qubits let you build the unitary with one reflection per column. One qubit selects the two halves of the enlarged space. The second helps implement each reflection. Choose an integer $κ≥1$ so that every entry of $(√2)^κ U$ lies in $ℤ[√2,i]$.",['1306.3200',2,'Lemmas 1–2 & proof of Thm 2 · time derived'],['1212.0506',6,'Lemmas 4–5 & §7 · cost per column']],
    ['exact','clifford-t','isometry',["m → n isometry · reflection synthesis",{"problem":"Build an $m→n$ isometry from reflections","method":"$m≤n$ · entries in $ℤ[1/√2,i]$ · derived","aliases":"$m→n$ isometry with entries in $ℤ[1/√2,i]$ Reflections · derived","cost":"$O(n2^{m+n}(κ+1))$ total gates","ancillas":"≤ 2","order":7,"key":"$m$ inputs · $n$ outputs · common denominator $(√2)^κ$","term":"rect"},{wires:'n',also:['cyclotomic']}],'m ≤ n qubits',"Given the $2^m$ orthonormal columns of an isometry over $ℤ[1/√2,i]$, implement it exactly on $n$ output wires with at most two additional work qubits.","An isometry needs only the reflections for its $2^m$ specified columns. For each column $u_j$, use the reflection with normal $(|1,j⟩−|0⟩|u_j⟩)/√2$. The normals are mutually orthogonal. Two work qubits beyond the $n$ outputs suffice if $(√2)^κ U$ has entries in $ℤ[√2,i]$ for $κ≥0$.",['1306.3200',2,'From Lemmas 1–2']],
    ['exact','clifford-t','unitary',["Repeat-until-success · entries in ℚ(ζ₈)",{"problem":"Apply a unitary and flag success","method":"Entries in $ℚ(ζ₈)$ · repeat until success","aliases":"Unitary with entries in $ℚ(ζ₈)$","cost":"Exact on success, unbounded retries","ancillas":"≤ 2 per attempt","order":6,"key":"$ζ₈=e^{iπ/4}$"},{wires:'n',also:['adaptive','cyclotomic']}],'n qubits',"Given an $n$-qubit unitary over $ℚ(ζ₈)$, build a circuit that signals success when it applies the target up to phase and permits retries on failure.","A failed attempt leaves the input intact up to phase, so you can try again. Entries in $ℚ(ζ₈)$ suffice for an exact success branch up to global phase. A measurement tells you whether it succeeded. There is no fixed limit on the number of attempts.",['1404.5320',13,'Cor. 21']],
    ['approximate','clifford-t','unitary',["General n-qubit unitaries · Frobenius error",{"problem":"Approximate a unitary in Frobenius norm","method":"Round reflection vectors · at most two ancillas","aliases":"General unitary $n$ qubits · reflections","cost":"$O(4ⁿn(n+L))$ total gates","ancillas":"≤ 2","order":18,"key":"$L=log(1/ε)$ · $ε$ Frobenius error"},{wires:'n',also:['cyclotomic']}],'n qubits',"Given any $n$-qubit unitary $U$, construct a Clifford+T circuit whose approximation to $U$ has Frobenius error at most $ε$.",'Round the reflection vectors to values that admit exact Clifford+T synthesis. The final Frobenius error is at most $ε$, and the gate count includes every Clifford gate.',['1306.3200',1,'Thm 1']],
    ['approximate','clifford-t','unitary',["Block flattening · L = n + log₂(1/ε)",{"problem":"Approximate a unitary from its entries","method":"Block flattening · $n≥2$ · $B≤2ⁿ$","aliases":"Block flattening · $B≤2ⁿ$","cost":"$O(n2^{5n/4}B^{5/8})$ T gates","ancillas":"$O(2ⁿ√B)$ clean","order":16,"key":"$B=n+log₂(1/ε)$ · $ε$ operator error"},{wires:'from2',also:['cyclotomic']}],'n qubits',"Given certified entries of an $n$-qubit unitary to arbitrary precision, approximate it to operator-norm tolerance $0<ε<1/2$, including workspace restoration.","The compiler encodes all the matrix entries at once, then recovers the target by amplification. The method needs certified entry approximations at arbitrary precision and $0<ε<1/2$. The operator-norm error bound includes restoring the zeroed workspace.",['2608.17846',1,'v2 · Thm I.1 & Def. II.1']],
    ['approximate','clifford-t','unitary',["Block-sparse simulation · N = 2ⁿ, L = n + log₂(1/ε)",{"problem":"Approximate a unitary via its generator","method":"Block-sparse simulation · large $n$ · $B≤N$","aliases":"Block-sparse simulation · $B≤N$","cost":"$O(n³(N^{8/7}B^{3/7}+NB))$ T gates","ancillas":"$O(nN)$ clean","order":17,"key":"$N=2ⁿ$ · $B=n+log₂(1/ε)$"},{wires:'large',also:['cyclotomic']}],'n qubits',"Given an $n$-qubit unitary and $0<ε<1/2$, approximate its action and restore the workspace within a combined operator-norm error budget $ε$.","Even a dense target can be synthesised by simulating sparse pieces of its generator. Split a Hermitian logarithm of the unitary into block-sparse matrices. For sufficiently large $n$ and $0<ε<1/2$, the operator-norm error budget $ε$ includes restoring the workspace to zero.",['2610.18589',11,'Thm 4 & Def. 1 · preprint']],
    ['exact','clifford-v','unitary',["Pauli+V · projective one-qubit synthesis",{"problem":"Build a one-qubit gate from Paulis and V","method":"Pauli+V · up to phase · four integer squares","aliases":"1-qubit unitary","cost":"$≤L$ V gates","ancillas":"0","key":"$5^L$ = sum of four integer squares"},{wires:'1'}],'1 qubit',"Given a one-qubit unitary and a budget $L$, find a Pauli+V circuit using at most $L$ V gates up to global phase or show that none exists.",'A representative must have the form $5^{−L/2}(aI+ibX+icY+idZ)$ with integers satisfying $a²+b²+c²+d²=5^L$. Factoring this representation constructs the circuit, so the test is also sufficient. The least such exponent $L$ is the minimum V-count.',['1303.1411',3,'Thms 1–2'],['1412.1033',7,'Thm. 4 & Prop. 6']],
    ['approximate','clifford-v','unitary',["Axial rotations · randomised search",{"problem":"Find a single circuit for a Z rotation","method":"V-basis search · time assumes Conjecture 1","aliases":"$R_z(θ)$ rotation Randomised search · trace overlap","cost":"$≤4 log₅(1/ε)+O(1)$ V gates","time":{"kind":"expected","value":"$polylog(1/ε)$~Conjecture 1","note":"For a fixed Z rotation and sufficiently small $ε$, average over candidate sampling and the sum-of-two-squares test. Theorem 3 uses Conjecture 1 at $p=5$ and the paper’s cost estimate for that test."},"ancillas":"0","key":"$θ$ rotation angle · $ε$ trace-overlap error tolerance"},{wires:'1'}],'1 qubit',"Given $θ$ and sufficiently small $ε$, find a fixed V-basis circuit for $R_z(θ)$ whose phase-invariant trace-overlap error is below $ε$.","The compiler samples candidates and returns one circuit, so execution needs no random choices. For sufficiently small $ε$, the target $U$ and approximation $W$ satisfy $√(1−|tr(UW†)|/2)<ε$, independent of global phase. Conjecture 1 underlies the expected search time.",['1303.1411',6,'Problem 1, Conj. 1 & Thm 3']],
    ['exact','cyclotomic','unitary',["One qubit · diagonal phase, 4 divides m",{"problem":"Can a circuit apply this relative phase?","method":"One qubit · Clifford+$P_m$ · $4∣m$ · no ancillas","aliases":"Diagonal 1-qubit gate","cost":"Exactly the phases $z^m=1$.","ancillas":"0","type":"test","key":"$z$ target phase · $m$ phase gate order"},{wires:'1',also:['clifford-t']}],'1 qubit',"Given a complex number $z$ of modulus one, decide whether a one-qubit circuit can implement $diag(1,z)$ exactly.","For Clifford+$T$, the only possible relative phases are multiples of $π/4$. More generally, with $4∣m$, every reachable $z$ is a power of $e^{2πi/m}$. If $s$ is the odd part of $m$, the ring $ℤ[1/2,e^{2πi/m}]$ contains additional unit-modulus values exactly when no positive $r$ satisfies $2^r≡−1$ modulo $s$.",['1501.04944',12,'Thm 5.2 & Cor. 5.4']],
    ['exact','toffoli-hadamard','unitary',['Global synthesis · parity reduction',{
      problem:"Implement an orthogonal matrix on 1–3 qubits",method:"Global synthesis · reduce all rows together",
      cost:'$O(1)$ gates for 1–2 qubits~$O(k)$ for 3 qubits when $k>0$',
      key:'$k$ is the least integer $k≥0$ such that $(√2)^k U$ has integer entries.'
    },{wires:{
      1:{problem:"Implement a 1-qubit orthogonal matrix",cost:'$O(1)$ gates~$k≤1$'},
      2:{problem:"Implement a 2-qubit orthogonal matrix",cost:'$O(1)$ gates~$k≤2$'},
      3:{problem:"Implement a 3-qubit orthogonal matrix",cost:'$O(k)$ gates for $k>0$~$O(1)$ for $k=0$'}
    }}],'1, 2 or 3 qubits',"Given an orthogonal matrix $U$ with integer entries after scaling by a common power $(√2)^k$, construct an exact circuit by reducing the exponent across the whole matrix.",[
      ['1 qubit.','At $k=1$, a Hadamard reduces the matrix to a signed permutation.'],
      ['2 qubits.','Pair rows of $(√2)^k U$ with the same parity pattern and apply a Hadamard. At most two reductions suffice.'],
      ['3 qubits.','For $k≥2$, each of the 14 parity patterns admits a constant-cost reduction. The cases $k≤1$ take a constant number of gates.']
    ],['2305.11305',11,'§§5.2–5.3, Props. 8–11']],
    ['exact','cnot-dihedral','unitary',["Parity networks · Gray-Synth",{"problem":"Build a phase polynomial by reusing parities","method":"Gray-Synth · order $m$ · heuristic · up to phase","aliases":"Gray-Synth · phase order $m$","cost":"Heuristic CX count","ancillas":"0"},{wires:'n'}],'n qubits',"Given a phase polynomial in parities and an invertible binary output map, build an ancilla-free circuit that reuses computed parities and preserves the map.","Reuse a parity that is already on a wire to avoid computing the next one from scratch. Gray-Synth inserts rotations in multiples of $2π/m$ as the required parities appear, then corrects the final invertible linear map. It preserves the target up to global phase with no guarantee of minimum $CX$ count.",['1712.01859',12,'Alg. 1 & Example 4.2']],
    ['exact','cnot-dihedral','unitary',["Dyadic phases · order 2ᵏ, k ≥ 2",{"problem":"Limit parity size for dyadic phases","method":"CNOT-dihedral · order $2^k$, $k≥2$","aliases":"Dyadic phase polynomial","cost":"Parity weights at most $min(n,k)$ suffice.","type":"test","key":"$n$ input bits · weight counts bits in the parity"},{wires:'n'}],'n qubits',"Given an order-$2^k$ circuit, rewrite its phases using parities of at most $k$ bits while preserving the affine output map and any required global phase.","The more bits a parity involves, the fewer distinct phase exponents you need to keep. For a reachable circuit, reduce the exponent of each $j$-bit parity modulo $2^{k−j+1}$ for $j≤k$, then append the linear map. For affine circuits, keep the bit flips and the overall phase as well.",['2612.09396',11,'Defs. 5.1, 5.5 & Lemmas 8.2–8.3']],
    ['exact','cnot-dihedral','unitary',["Disjoint CCZ gates · no Hadamards",{"problem":"Minimise T gates for $m$ disjoint CCZs","method":"$m≥1$ · $CX$, $T$ and diagonal Cliffords only","aliases":"$m$ disjoint CCZ gates No Hadamards or measurements","cost":"$6m+1$ T gates · optimal even with clean ancillas","ancillas":"0"},{wires:'triples'}],'m ≥ 1 triples',"Given $m$ disjoint triples of qubits, apply one CCZ to each triple using the fewest T gates across the entire circuit, with clean ancillas allowed and no measurements.","Campbell and Howard construct a circuit using $6m+1$ T gates without ancillas. For two CCZs this saves one T gate. Mazumder proves a matching lower bound even with clean ancillas, using CX, T and diagonal Cliffords without measurements. The bound does not cover arbitrary intermediate Cliffords.",['2610.01024',22,'v3 · Thm. 35 (p. 22) & Cor. 13 (p. 13)'],['1606.01904',16,'v5 · Cor. 1']],
    ['exact','qutrit-t','unitary',["Controlled qutrit circuits · k controls",{"problem":"Add $k$ controls to a qutrit circuit","method":"$k≥1$ · $N$ gates from $CX$, $S$, $H$ and $T$","aliases":"$N$ gates, $k$ controls","cost":"$O(N k^{3.585})$ gates","ancillas":"0"},{wires:'from2',also:['cyclotomic']}],'k ≥ 1 controls',"Given an $N$-gate circuit, construct an ancilla-free circuit that applies it with its specified phase when all $k$ controls equal $|2⟩$ and acts as the identity otherwise.",'Add controls to each of the $N$ gates from $CX$, $S$, $H$ and $T$ using the same library. Keep the paper’s phase convention because a phase on the active branch becomes a relative phase.',['2204.00552',11,'§3.4, Thm 1']],
    ['exact','qutrit-r','unitary',["One qutrit · reflection library",{"problem":"Test a qutrit unitary for exact synthesis","method":"Clifford+R · no ancillas","aliases":"1-qutrit unitary","cost":"The entries lie in $ℤ[ζ₃,1/(1−ζ₃)]$.","ancillas":"0","type":"test","key":"$R=diag(1,1,−1)$ · $ζ₃=e^{2πi/3}$"},{wires:'1'}],'1 qutrit',"Given a $3×3$ unitary, check that every entry lies in $ℤ[ζ₃,1/(1−ζ₃)]$ and construct an exact Clifford+R circuit if the test passes.","Test the nine entries of the unitary to decide whether an exact circuit exists. Each entry must be an integer combination of $1$ and $ζ₃$ divided by a nonnegative power of $1−ζ₃$. When all nine pass, column reduction constructs the circuit.",['2311.08696',15,'Cor. 5.8 & Alg. 1']],
    ['approximate','qutrit-r','state',["Two nonzero amplitudes · conditional",{"problem":"Approximate a superposition of two strings","method":"Fixed $n$ qutrits · Conj. 29 · Clifford+R or Clifford+T","aliases":"Two-amplitude state Conjecture 29 · fixed $n$","cost":"$≤4 log₃(1/ε)$ $+O(log log(1/ε))$ R gates","time":{"kind":"expected","value":"$polylog(1/ε)$","note":"Fix $n$, the two basis strings and their amplitudes. For sufficiently small $ε$, Conjecture 29 controls how often a sampled norm equation is easy to solve. The bound averages the classical search cost."},"ancillas":"0 for R, 1 borrowed for T","key":"$n$ qutrits · $R$ flips the sign of $|2⟩$ · $ε$ vector error"},{wires:'n',also:['qutrit-t','cyclotomic']}],'n qutrits',"Given two distinct $n$-qutrit strings and normalised amplitudes, prepare their superposition from zero within a sufficiently small vector error $ε$.","The two occupied basis states can be any pair of strings in the qutrit register. Starting from zero, the method assumes Conjecture 29 on solving a norm equation and sufficiently small vector error $ε$. With one reusable borrowed qutrit, each reflection costs 39 T gates, giving at most $156 log₃(1/ε)+O(log log(1/ε))$ T gates.",['1504.03383',6,'Lemmas 11–12, App. B & Conj. 29'],['2202.09235',9,'Thm 22 & discussion']],
    ['approximate','qutrit-r','unitary',["General position · conditional, fixed n",{"problem":"Approximate a general-position unitary","method":"Fixed $n$ qutrits · Conj. 29 · up to phase","aliases":"Conjecture 29 · fixed $n$ qutrits","cost":"$O_n(log(1/ε))$ R or T gates","ancillas":"0 for R, 1 borrowed for T","key":"$R$ flips the sign of $|2⟩$ · $ε$ operator error"},{wires:'n',also:['qutrit-t','cyclotomic']}],'n qutrits',"Given an $n$-qutrit unitary in general position and sufficiently small $ε$, find a circuit within operator error $ε$ after adjusting the global phase.","The reflection count grows logarithmically with $1/ε$ for a fixed number of qutrits. The constant may depend on $n$. For a unitary in general position, decompose it into two-level reflections and approximate up to global phase under Conjecture 29 for sufficiently small $ε$. Each R gate can instead use 39 T gates and the same borrowed qutrit throughout.",['1504.03383',8,'Thm 21 & Conj. 29'],['2202.09235',9,'Thm 22 & discussion']],
    ['exact','qudit-t','unitary',["Cubic phases · Fourier-free circuits",{"problem":"Apply a cubic phase without Fourier gates","method":"Prime $p≥5$ · $m$ weighted cubes supplied","aliases":"Cubic phase polynomial","cost":"$≤m$ nonzero cubic powers"},{wires:'n'}],'Prime d ≥ 5',"Given a phase polynomial whose cubic part is written as $m$ weighted cubes of linear forms, construct a circuit that applies its phase using at most $m$ cubic gates.","Each nonzero weighted cube of a linear form costs one cubic phase gate. For prime $p≥5$, compute each form with SUM and field multipliers, apply a power of the cubic phase gate, and handle lower degrees with $Z$ and $S$. The cost excludes finding a minimum decomposition.",['1902.05634',5,'Lemma 2 & App. A']],
    ['exact','qudit-t','unitary',["Zero-controlled shift · odd prime d",{"problem":"Shift a qudit when its control is zero","method":"Odd prime $d$ · phase order $d²$ · up to phase","aliases":"Odd prime $d$ · up to phase","cost":"$2d−1$ linear phase gates","ancillas":"0","key":"$d$ levels · phase order $d²$"},{wires:'2',dims:['qutrit','qudit'],also:['cyclotomic',['qutrit-t','qutrit']]}],'2 qudits',"Given two $d$-level qudits, implement the increment modulo $d$ controlled on $|0⟩$ without leaving a relative phase between the control branches.",'With $ζ_{d²}=e^{2πi/d²}$, use Cliffords and $2d−1$ applications of $D|j⟩=ζ_{d²}^{j}|j⟩$ or its inverse, where $D$ is qutrit $T$ up to a Clifford at $d=3$. The shorter circuit with $d$ applications leaves a control-dependent phase.',['2304.12504',4,'Eq. (11) & Prop. 3.4']],
    ['exact','qudit-t','state',["W state · N = dⁿ, fixed odd prime d",{"problem":"Prepare a $W$ state on $N$ qudits","method":"$N=dⁿ$ · fixed odd prime $d$ · phase order $d²$","aliases":"$N=dⁿ$ wires · odd prime $d$","cost":"$O(N)$ linear phase gates in $n$ spread layers","key":"$d$ levels per wire"},{wires:'power',dims:['qutrit','qudit'],also:['cyclotomic',['qutrit-t','qutrit']]}],'N qudits',"Given $N=dⁿ$ qudits, prepare the equal superposition of all strings containing one $|1⟩$ and $N−1$ copies of $|0⟩$, up to global phase.","Start with one excitation and spread it equally across $d$ times as many wires in each layer. With $ζ_{d²}=e^{2πi/d²}$, use Cliffords and $D|j⟩=ζ_{d²}^{j}|j⟩$ to prepare the qubit $W$ state up to phase in the $|0⟩,|1⟩$ levels. For $d=3$, $D$ differs from qutrit $T$ by a Clifford, and $W_3$ takes three $T$ gates.",['2304.12504',7,'Prop. 3.14 & Cor. 3.7']],
    ['approximate','qudit-t','unitary',["One qudit · linear phase of order s",{"problem":"Decide universality in odd prime dimension","method":"One qudit · Cliffords and phase of order $s$","aliases":"1-qudit universality Linear phase · odd prime $p$","cost":"Dense up to phase exactly when the order $s$ does not divide $p$.","type":"test","key":"$p$ local dimension · $s$ phase order"},{wires:'1',dims:['qutrit','qudit'],also:['cyclotomic',['qutrit-t','qutrit']]}],'Odd prime p',"Given an odd prime dimension $p$ and a phase order $s$, decide whether the resulting circuits can approximate every one-qudit gate up to global phase.","For a single qutrit, the phase of order nine passes this test and a phase of order three fails it. In odd prime dimension, add $|j⟩↦e^{2πij/s}|j⟩$ to the full Clifford group. The divisibility test is exact in this setting and does not extend directly to composite dimensions.",['2512.20787',11,'Prop. 15 & Cor. 28']],
    ['approximate','qudit-t','unitary',["One qudit · fixed odd prime p",{"problem":"Bound circuit length for one-qudit gates","method":"Odd prime $p$ · algebraic non-Clifford · inverses","aliases":"1-qudit unitary Fixed odd prime · algebraic gates","cost":"$O(log(1/ε))$ gates · existence only","ancillas":"0","type":"bound","key":"$ε$ allowed error up to phase"},{wires:'1',dims:['qutrit','qudit'],also:['cyclotomic',['qutrit-t','qutrit']]}],'1 qudit',"Given a one-qudit target and tolerance $ε$, bound the length of an ancilla-free approximation up to phase using Cliffords and the extra gate.","Short circuits exist for every target, but this proof gives no efficient way to find them. Use finite Clifford representatives, a fixed algebraic non-Clifford gate and inverses, for example qutrit $T$ or cubic $T$ for $p≥5$. After choosing determinant-one phases, density and a spectral gap imply the bound up to phase.",['2512.20787',11,'Cors. 27–28'],['1108.6264',2,'Thm 1'],['quant-ph/0111031',3,'Thm 1'],['2306.13158',4,'§2.2']],
    ['exact','qudit-shift','oracle',["Permutations · fixed odd d ≥ 3",{"problem":"Permute dit strings with controlled shifts","method":"Shift on zero · fixed odd $d≥3$ · clean work dits","aliases":"Permutation on $n$ dits","cost":"$O(ndⁿ)$ controlled shifts","ancillas":"$O(n)$ clean","key":"$d$ levels per dit"},{wires:'n',also:['reversible']}],'n dits',"Given any permutation of the $dⁿ$ basis strings, construct a circuit of controlled modular increments that implements it.","Controlled shifts alone implement every permutation, even in odd composite dimensions such as $d=9$. Each gate increments the target modulo $d$ when the control is zero. The construction uses initially zero work dits and needs no Fourier gates.",['2307.10095',3,'Thm 2.1']],
    ['approximate','qudit-shift','unitary',["Odd prime dimension · C₀X and H",{"problem":"Can these gates approximate any unitary?","method":"Odd prime $d$ · zero-controlled shift C₀X and Fourier gate H","aliases":"Arbitrary computation Odd prime $d$ · controlled shift and H","cost":"Approximation to arbitrary accuracy is possible. No gate bound given.","ancillas":"Allowed","type":"test","key":"$d$ levels per qudit · $H$ discrete Fourier transform"},{wires:'n'}],'n qudits',"Given an $n$-qudit unitary and tolerance $ε>0$, ask whether a deterministic circuit over these gates can reach error at most $ε$.","C₀X increments the target modulo $d$ only when the control is zero. With $H$ and ancillary qudits, these gates can approximate any computation deterministically. The theorem gives no gate-count bound.",['2307.10095',3,'Thm 2.3']],
    ['exact','reversible','oracle',["Permutations · transposition library, fixed d ≥ 3",{"problem":"Permute strings of $n$ dits using swaps","method":"Single-dit and controlled swaps · fixed $d≥3$","aliases":"Permutation on $n$ dits","cost":"$O(n dⁿ)$ gates","ancillas":"0 if $d$ is odd~≤ 1 borrowed if $d$ is even","key":"$d$ levels per dit"},{wires:'n',dims:['qutrit','qudit'],also:[['qutrit-t','qutrit'],['cyclotomic','qutrit']]}],'n dits',"Given a permutation of all $dⁿ$ strings, realise it using local swaps and swaps of levels $0$ and $1$ triggered by a zero on another dit.","A permutation of qutrit strings needs no spare qutrit, even for a single swap. Use single-dit transpositions and a swap of levels $0$ and $1$ controlled on another dit being zero. Even dimensions may require one borrowed dit, while at $d=3$ each gate has constant Clifford+T cost, giving $O(n3ⁿ)$ gates.",['2303.12979',6,'§IV.B, Thm IV.2']],
    ['exact','local','unitary',["Two-qubit gates · fixed wires",{"problem":"Implement a two-qubit unitary on fixed wires","method":"CX and rotations about $Y$ and $Z$ · up to global phase","aliases":"2-qubit unitary Fixed wires · up to phase","cost":"≤ 3 CX and 15 one-qubit rotations","ancillas":"0"},{wires:'2'}],'2 qubits',"Given a $4×4$ unitary, find a circuit that realises it up to global phase while keeping the two output wires in order.","SWAP already needs all three CX gates if the output wires must stay in order. Any two-qubit unitary fits the same CX budget up to global phase. The construction of Vatan and Williams also uses at most 15 single-qubit rotations about the $Y$ and $Z$ axes.",['quant-ph/0308006',4,'Thms 5–6'],['quant-ph/0307177',1,'Thm 1 · three CX gates']],
    ['exact','local','unitary',["General unitary · m ancillary qubits",{"problem":"Reduce depth for an $n$-qubit unitary","method":"One-qubit gates and CX · $0≤m≤2ⁿ$ work qubits","aliases":"Trade workspace for depth","cost":"$O(4ⁿ)$ gates~Depth $O(n2ⁿ+4ⁿ/(m+n))$","ancillas":"$0≤m≤2ⁿ$","key":"$m$ work qubits"},{wires:'n'}],'n qubits',"Given an $n$-qubit unitary and $m$ work qubits, parallelise its implementation while keeping the total gate count within $O(4ⁿ)$.","Extra qubits let more gates run in parallel while the total size stays $O(4ⁿ)$. With arbitrary one-qubit gates and CX, the depth bound falls from $O(4ⁿ/n)$ at $m=0$ to $O(n2ⁿ)$ at $m=2ⁿ$.",['2108.06150',4,'Thm 5']],
    ['exact','qudit-local','unitary',["General unitary · fixed d ≥ 3",{"problem":"Implement a unitary with one spare qudit","method":"Arbitrary one- and two-qudit gates · fixed $d≥3$","cost":"$O(d^{2n})$ two-qudit gates","ancillas":"1 clean","key":"$d$ levels per qudit"},{wires:'n',dims:['qutrit','qudit']}],'n qudits',"Given an $n$-qudit unitary, realise it using one extra qudit that starts and ends in $|0⟩$.",'For arbitrary one- and two-qudit gates, the two-qudit gate bound scales with the number of entries in the $dⁿ×dⁿ$ target matrix.',['2303.12979',6,'Thm IV.1']],
    ['exact','qudit-local','isometry',["K prescribed columns · fixed d",{"problem":"Implement a qudit isometry from $K$ columns","method":"Householder · fixed $d$ · derived bound","aliases":"Isometry with $K$ columns $d$ levels per wire · derived","cost":"$O(Kdⁿ)$ two-qudit gates","ancillas":"0","key":"$m$ inputs · $K=dᵐ$ columns · $n$ outputs"},{wires:'n'}],'n qudits',"Given $K=dᵐ$ orthonormal columns of length $dⁿ$, map each $m$-qudit basis input padded with $n−m$ zeros to its assigned column.","Specifying just a few columns lowers the cost of building the circuit. The bound follows from one $O(dⁿ)$ Householder step per orthonormal column plus phase corrections, using one-qudit gates and controlled increments. For $m$ inputs, initialise $n−m$ of the $n$ output qudits to zero.",['quant-ph/0509161',14,'§§5, 6.2 & 7.2']],
    ['exact','qudit-local','channel',["Channel with r Kraus operators · fixed d",{"problem":"Implement a qudit channel from Kraus operators","method":"Discard environment · fixed $d$ · derived bound","aliases":"$m→n$ qudit channel $r$ Kraus operators · derived","cost":"$O(rd^{m+n})$ two-qudit gates","ancillas":"$⌈log_d r⌉$ environment wires","key":"$m$ inputs · $n$ outputs · $d$ levels per qudit"},{wires:'n'}],'m → n qudits',"Given $r$ Kraus operators satisfying $∑_j A_j†A_j=I$, build a circuit that maps each $m$-qudit input $ρ$ to the $n$-qudit output $∑_j A_jρA_j†$.",'For $∑_j A_j†A_j=I$, compile the isometry $∑_j A_j⊗|j⟩$ with one-qudit gates and controlled increments. The bound follows from its $dᵐ$ columns on $n+t$ wires, of which $n+t−m$ start at zero and $t=⌈log_d r⌉$ are discarded.',['1611.03463',2,'§II, Eqs. (1)–(2)'],['quant-ph/0509161',14,'§7.2']],
    ['exact','adaptive','measurement',["One-qubit POVM · N ≥ 2 outcomes",{"problem":"Implement a qubit POVM with final readout","method":"One-qubit gates and CX · $N≥2$ outcomes","aliases":"1-qubit POVM","cost":"$O(N²)$ gates","ancillas":"$⌈log₂ N⌉$ readout qubits"},{wires:'1',also:['local']}],'1 qubit',"Given $N$ effects on one qubit, encode the outcome in a separate register so that measuring it at the end yields the prescribed probabilities.","Store the outcome in qubits so that all readout can wait until the end. The circuit combines $N−1$ binary measurement modules built from one-qubit gates and CX. Adding $⌈log₂ N⌉−1$ work qubits beyond the outcome register reduces the gate bound to $O(N log N)$.",['2001.04749',3,'§II & App. B']],
    ['exact','local','block',["Dense matrix · uncompressed FABLE",{"problem":"Encode a dense matrix in a unitary block","method":"Uncompressed FABLE · $N=2ⁿ$ · $|A_{ij}|≤1$","aliases":"Dense block encoding","cost":"$O(N²)$ gates · scale $N$","time":{"kind":"worst","value":"$O(N²log N)$ angle transform","note":"Count arithmetic operations in the fast Walsh–Hadamard transform of $N²$ angles. Complex entries require two transforms. Loading the matrix and executing the circuit are separate costs."},"ancillas":"$n+1$","key":"$N$ rows and columns · $n$ index qubits"},{wires:'n',also:['access']}],'N = 2ⁿ',"Given a real or complex $N×N$ matrix $A$ with entries of magnitude at most one, build a unitary whose zero-ancilla block is exactly $A/N$.","The block with all auxiliary qubits set to zero at input and output equals $A/N$. Supply every entry of the real or complex $N×N$ matrix $A$, with $|A_{ij}|≤1$. The circuit uses CX and one-qubit rotations, keeping even the smallest rotations to preserve exactness.",['2205.00081',5,'Thm 1 & §IV, Eq. (14)']],
    ['approximate','adaptive','unitary',["Clifford+CS · repeat-until-success",{"problem":"Approximate an $SU(2)$ gate with retries","method":"Clifford+CS · repeat until success","aliases":"1-qubit unitary","cost":"First attempt succeeds with probability $≥1−p$","ancillas":"1","key":"$p$ allowed failure probability · CS controlled-S"},{wires:'1'}],'1 qubit',"Given $U∈SU(2)$, $0<p<1$ and $0<ε<2$, construct a circuit with first-attempt failure probability at most $p$ and operator error at most $ε$ on success.","Choose how often the first attempt may fail independently of the accuracy required on success. For $U∈SU(2)$, $p∈(0,1)$ and $ε∈(0,2)$, synthesise a $4×2$ isometry over $ℤ[i,1/(1+i)]$ and measure the auxiliary qubit. Success gives operator error at most $ε$, while failure requires an updated target or a fallback circuit.",['2604.20033',4,'§§2.5 & 3.1']],
    ['approximate','clifford-t','oracle',["Sparse QROM · s nonzero m-bit words",{"problem":"Look up $m$-bit words in sparse QROM","method":"$s,m≥2$ · random hashing · fixed $0<ε<1/128$","aliases":"Sparse memory lookup QROM · $s$ nonzero $m$-bit words · fixed error","cost":"$O(min{s,√(sm)})$ T gates","ancillas":"$O(m+log s+c)$~$c=min{s,√(sm)}$","order":24},{wires:'from3',also:['adaptive','access','cyclotomic']}],'2ⁿ addresses',"Given $s$ nonzero $m$-bit words among $2ⁿ$ addresses, implement an adaptive lookup whose average channel has diamond-norm error at most $ε$.","At fixed accuracy, the T cost depends on the nonzero words and their width, regardless of the address length. For $s,m≥2$ and fixed $0<ε<1/128$, an adaptive circuit uses a random hash to check each lookup. Every random choice meets the resource bounds, while the averaged channel has diamond-norm error at most $ε$.",['2607.28260',21,'Thm 3.4']],
    ['approximate','clifford-t','state',["Sparse pure state · L = log(1/ε)",{"problem":"Prepare a sparse $n$-qubit pure state","method":"$s$ nonzero amplitudes · short basis labels","aliases":"$s$ nonzero amplitudes on $n$ qubits","cost":"$O(a+√(sL)+L)$ T gates~$a=min{s,√(s log(2^{n+1}/s))}$","order":23,"key":"$L=log(1/ε)$ · $ε$ trace distance"},{wires:'n',also:['cyclotomic']}],'n qubits',"Given $1≤s≤2ⁿ$ nonzero amplitudes and their basis strings, prepare the corresponding state to trace distance at most $ε$ for $0<ε<1$.","Prepare just the nonzero amplitudes on short labels, then map them to their full basis states. Prepare a state on the short labels, load the corresponding basis strings, then erase the labels. For $1≤s≤2ⁿ$ and $0<ε<1$, the final state is within trace distance $ε$ of the target.",['2607.28260',23,'Thm 4.2']],
    ['approximate','clifford-t','block',["Sparse block encoding · L = log(1/ε)",{"problem":"Encode a sparse matrix in a unitary block","method":"$2ⁿ×2ⁿ$ · at most $s$ nonzeros per row and column","aliases":"$2ⁿ×2ⁿ$ matrix · at most $s$ nonzeros per row and column","cost":"$O(√(2ⁿs(n+L))+L)$ T gates","ancillas":"$O(n+log(s/ε))$ block qubits plus workspace","order":25,"key":"$L=log(1/ε)$ · $ε$ operator error"},{wires:'n',also:['access','cyclotomic']}],'2ⁿ × 2ⁿ matrices',"Given $A$ with $|a_{ij}|≤1$ and $1≤s≤2ⁿ$, find a unitary $U$ whose block $U_{00}$ scaled by $α=2·2^{⌈log₂ s⌉}$ approximates $A$ to operator-norm tolerance $0<ε<1$.","Adding a control preserves the T scaling of the sparse block encoding. For $1≤s≤2ⁿ$, $|a_{ij}|≤1$ and $0<ε<1$, the block selected by zero ancillas satisfies $‖A−αU_{00}‖≤ε$ in operator norm with $α=2·2^{⌈log₂ s⌉}$. Including clean lookup workspace, the total qubit bound scales like the T count.",['2607.28260',30,'Lemma 4.6 & Thm 4.7']],
    ['approximate','clifford-t','block',["Real matrix · pre-rotated construction",{"problem":"Encode a real $N×N$ matrix in a unitary","method":"Parallel rotations · $N=2ⁿ$","aliases":"Parallel block encoding","cost":"T-depth $O(log N+log(α/ε))$","ancillas":"$O(N²)$","order":26,"key":"$α=‖A‖_F$ · $ε$ operator error"},{wires:'n',also:['access','cyclotomic','adaptive']}],'N = 2ⁿ',"Given a classically specified real matrix $A$ and $0<ε<α$, find a unitary $U$ such that $αU_{00}$ approximates $A$ within operator-norm error $ε$.","Preparing rotations in parallel buys logarithmic T depth at the cost of quadratic space. For a classically supplied real matrix $A$ and $0<ε<α$, the block selected by zero ancillas satisfies $‖A−αU_{00}‖≤ε$ in operator norm. T depth counts sequential layers of T gates. The resource estimates allow intermediate measurement and classical control.",['2206.03505',3,'Table I & Eqs. (48)–(49)']]
  ];
  extra.push(["exact","pik","unitary",["Gaussian dyadic entry test",{"problem":"Which unitaries can Π₂ express?","method":"Matrix entries in the direct-sum language","aliases":"Gaussian dyadic rationals exact representability","cost":"All entries in $ℤ[1/2,i]$","type":"test"},{"wires":"m","dims":["qubit"]}],"Π₂ · exact representation","Given an $m×m$ unitary for any finite $m$, decide whether a Π₂ program represents it exactly.","Theorem 2 identifies Π₂ with the category of unitaries over the Gaussian dyadics. The characterisation also applies to registers of $n$ qubits. It gives no bound on program size.",["2602.16927",8,"Theorem 2"]]);
  extra.push(["exact","pik","unitary",["Exact Fourier transform",{"problem":"Implement the quantum Fourier transform","method":"$n$ qubits · $k≥3$ and $n≤k$","aliases":"QFT exact Fourier transform Pi_k","cost":"$O(n²)$ terms"},{"wires":"n","dims":["qubit"]}],"QFT · exact Πₖ term size","Implement the $n$-qubit QFT in Πₖ when $k≥3$ and $n≤k$.","The construction uses $n$ Hadamards and $n(n−1)/2$ controlled phases. Every required phase angle $2π/2^d$ has $d≤k$. The authors count program terms with these phases available at level $k$.",["2602.16927",32,"Supporting Information · QFT"]]);
  extra.push(["approximate","pik","unitary",["Approximate Fourier transform",{"problem":"Approximate the quantum Fourier transform","method":"$n>k≥3$ · equal operator-norm error budgets","aliases":"QFT approximate Fourier transform Pi_k","cost":"$O(n²+M log(M/ε))$ terms","key":"$M=(n−k)(n−k+1)/2$"},{"wires":"from4","dims":["qubit"]}],"QFT · conditional Πₖ term estimate","Approximate the $n$-qubit QFT to operator-norm error at most $ε$ in Πₖ.","The authors leave the native phases exact and divide the error budget evenly among the $M$ remaining controlled phases. Their estimate assumes $O(log(M/ε))$ terms per approximation at error $ε/M$. It gives no ancilla bound or optimality guarantee.",["2602.16927",32,"Supporting Information · QFT"]]);
  extra.push(["exact","cnot-dihedral","unitary",["Joint synthesis of two diagonal blocks",{"problem":"Save a T gate across two disjoint blocks","method":"CCZ product with odd T-count · non-Clifford diagonal third-level gate","cost":"At most $t₁+t₂−1$ T gates","ancillas":"0","key":"Disjoint supports · Hadamard-free"},{"wires":"from4","dims":["qubit"]}],"Diagonal third level","Let the first block be a product of CCZ gates with odd minimum T-count $t₁$. Let the second be a diagonal third-level gate with minimum T-count $t₂>0$ on separate qubits.","Combine their optimal synthesis matrices to save at least one T gate. Both counts use CX, T and diagonal Cliffords without ancillas. For two disjoint CCZ gates the construction uses 13 T gates.",["1606.01904",15,"v5 · Thm. 6 (p. 15) · Def. 1 (p. 3)"]]);
  extra.push(["approximate","adaptive","unitary",["Single-qubit repeat-until-success synthesis",{"problem":"Approximate a single-qubit gate with retries","method":"Adaptive Clifford+T · one measured ancilla","cost":"Fitted mean slope of 1.547 ± 0.003 T gates per precision bit per attempt","ancillas":"1 measured"},{"wires":"1","also":["clifford-t"]}],"1 qubit","Target SU(2) up to global phase. Measure one ancilla initialised to |0⟩. Require success probability at least 0.9 and the sine of the angle between the success and target unit quaternions at most ε. A known failure gate F changes the next target from V to VF†.","The fit uses 100 Haar-random targets per quarter decade from ε = 10⁻² to 10⁻¹⁰. It measures the mean T-count of a single attempt against log₂(1/ε), excluding retries. It gives no worst-case guarantee.",["2612.42357",5,"Eqs. 3–5 & Fig. 2 · v1"]]);
  extra.push(["approximate","adaptive","unitary",["Retries and fallback",{"problem":"Approximate one-qubit gates with retries or fallback","method":"Single-qubit Clifford+T · success floor 0.9","cost":"Fitted expected T-count slopes of 1.566 and 1.572 per bit","ancillas":"1 measured"},{"wires":"1","also":["clifford-t"]}],"1 qubit","Use the same Haar benchmark and sine error as in Fig. 2. Compare a precompiled chain of retries with a deterministic correction after the first failure.","The retry estimate truncates when the next attempt has probability below 0.001. The reported fits give 1.566 ± 0.002 for retries and 1.572 ± 0.003 for fallback. Fallback data extend to ε = 10⁻⁹. Separately, raising the floor from 0.25 to 0.99 reduces the fitted slopes from 1.62 to 1.53 for retries and 1.67 to 1.54 for fallback. The cheapest floor depends on precision.",["2612.42357",5,"§V.A–B, Eqs. 15–16 & Figs. 3–4 · v1"]]);
  extra.push(["approximate","adaptive","channel",["Randomised RUS protocols",{"problem":"Approximate one-qubit gates with randomised protocols","method":"Clifford+T · mix up to five protocols","cost":"Fitted f/p proxy slope of 0.770 ± 0.002 per bit","ancillas":"1 measured"},{"wires":"1","also":["clifford-t"]}],"1 qubit","Mix success gates so first-order errors cancel and the weighted sum of squared sine errors is at most ε. This bounds the residual Pauli-like error weight.","The linear program found mixtures for 898 of 900 target and precision pairs at ε = 10⁻⁴, 10⁻⁶, …, 10⁻²⁰. The fit uses the denominator exponent f divided by success probability p, a lower-bound proxy for T-count divided by p. It does not measure end-to-end retry costs.",["2612.42357",7,"§V.C & Fig. 5 · v1"]]);
  extra.push(["exact","clifford-t","isometry",["Exact RUS protocol search",{"problem":"Realise a fixed repeat-until-success isometry","method":"Time-reversal symmetry and iterative deepening","cost":"Denominator exponent f is a T-count lower bound","ancillas":"1 initialised to zero"},{"wires":"2"}],"1 → 2 qubits","Fix both success and failure branches before measurement. Search the two-qubit Clifford+T family generated using the ten odd Pauli axes of Eq. (4). The Pauli transfer matrix fixes this isometry up to phase. Here f is the least exponent for which multiplying every matrix entry by (√2)ᶠ gives values in ℤ[√2].","A solution at f is optimal in this family. The search tries f, f + 2, … using an empirical parity assumption. Optimality beyond f is conditional on that assumption. Different completions can have different T-counts.",["2612.42357",5,"§IV, Eq. 14 & footnote 1 · v1"]]);
  extra.push(["approximate","adaptive","unitary",["Quantum Fourier transform · adaptive QFT",{"problem":"Approximate the quantum Fourier transform","method":"Adaptive QFT · inverse-polynomial diamond error","cost":"Θ(n) elementary quantum operations","ancillas":"O(log² n)"},{"wires":"large","also":["clifford-t"]}],"n qubits","For sufficiently large n, fix inverse-polynomial diamond-norm error. Start the auxiliary qubits in a product of stabilizer states and return the output on the input wires. Count each exact one-qubit gate, single-qubit measurement, reset or arbitrary-pair CX once.","Worst-case costs are Θ(n) quantum operations, O(log² n) auxiliaries and O(n log n) classical bit operations. The quantum count is asymptotically optimal. For 0 \u003c ε \u003c 1 and ℓ = log₂(n/ε), §V gives O(n + ℓ³) operations and O(ℓ²) auxiliaries. For fixed inverse-polynomial error, Mele et al. (§V) report O(n) adaptive Clifford+T gates by applying Zhang et al. [15] to gates chosen from earlier outcomes. The cited Remark 5 is absent from arXiv:2609.39092v1. The workspace and classical bounds above apply before compilation.",["2612.35432",1,"Thm I.1 & §II · v2"]]);
  extra.push(["exact","adaptive","unitary",["Fourier blocks with an ideal resource",{"problem":"Implement a block QFT or an adjacent phase coupling","method":"Adaptive teleportation · ideal input resource","cost":"O(b) elementary quantum operations per component","ancillas":"O(b) reusable beyond input and resource"},{"wires":"n"}],"Blocks of at most b qubits","For 1 ≤ b ≤ n, consume one ideal Choi state of the 2b-qubit QFT per component. Count arbitrary one-qubit gates, all-to-all CX, measurements and resets.","Each component is exact. With L = ⌈n/b⌉, the truncated circuit consumes 2L − 1 copies. Its operator norm error relative to the full QFT is at most 2π max(L − 2, 0) 2⁻ᵇ.",["2612.35432",5,"Lemma III.1, Fig. 2 & App. A · v2"]]);
  extra.push(["approximate","adaptive","state",["Batched Fourier Choi states",{"problem":"Prepare QFT resource states jointly","method":"Adaptive batch preparation","cost":"O(n + b² log(n/ε)) elementary quantum operations","ancillas":"O(b log(n/ε)) when streamed"},{"wires":"from4","note":"Each Choi state uses 4b qubits."}],"2⌈n/b⌉ − 1 copies, 4b qubits each","For 1 ≤ b ≤ n and 0 \u003c ε \u003c 1, supply Choi states of the 2b-qubit QFT in batches of Θ(log(n/ε)). Use the adaptive model of §II with arbitrary-pair CX.","Joint trace-norm error is at most ε/4. The workspace bound assumes the QFT consumes the batches as supplied.",["2612.35432",6,"Lemma IV.1 & Eq. 10 · v2"]]);
  extra.push(["exact","clifford","unitary",["Minimum Clifford depth via SAT",{"problem":"Minimise total Clifford depth","method":"SAT on stabilizer tableaus","cost":"Minimum depth in O(log n) SAT calls","ancillas":"0"},{"wires":"n","dims":["qubit"]}],"n qubits","Choose a fixed universal Clifford library such as H, S and CX. Each layer uses disjoint gates with unrestricted connectivity. Match the target up to global phase. The reference halves of Bell pairs are part of the test, not circuit ancillas.","For a depth cap d, the formula uses O(n²d) variables and O(n⁴d) constant-size clauses. Binary search from a linear depth bound finds the least feasible depth. The bound counts SAT calls, with no polynomial runtime guarantee. Splitting into blocks loses the global guarantee.",["2305.01674",6,"Thm. 1 & §V.E · v2"]]);
  extra.push(["exact","clifford","unitary",["Minimum Clifford CNOT count via SAT",{"problem":"Minimise the number of CNOTs","method":"Sequential entangling steps · SAT","cost":"Minimum CNOT count","ancillas":"0"},{"wires":"n","dims":["qubit"]}],"n qubits","Use arbitrary-pair CNOTs and free single-qubit Cliffords on the same n wires. Keep wire labels fixed. Each step contains one CNOT, with local choices reduced using [5].","The first feasible count after ruling out all smaller counts is optimal. Given the two sign columns, choose input X and Z corrections in O(n) time at no extra CNOT cost.",["2504.00634",8,"§§3–4.1 & Algs. 1–2 · v1"]]);
  extra.push(["exact","clifford","unitary",["Minimum Clifford CNOT depth via SAT",{"problem":"Minimise the number of CNOT layers","method":"Parallel entangling steps · SAT","cost":"Minimum CNOT depth","ancillas":"0"},{"wires":"n","dims":["qubit"]}],"n qubits","Allow disjoint CNOTs in each layer with free local Cliffords. The standard problem fixes the wire labels and permits every pair. A coupling graph or a final permutation changes the search space.","The least feasible number of parallel layers gives optimal CNOT depth. Single-qubit gates contribute no depth to this objective. The count optimum can use a different circuit.",["2504.00634",11,"§4.2, Eq. (9) & §5 · v1"]]);
  extra.push(["approximate","clifford-t","unitary",["Reusable catalytic rotations",{"problem":"Approximate exp(iθZ) up to phase","method":"Unitary phase kickback","cost":"Worst-case online Θ(√log₂(1/ε)) T","ancillas":"3s + L + 1 catalyst qubits for the chain"},{"wires":"1"}],"1 qubit","The unitary Clifford+T circuit and pure catalyst may depend on θ and ε. Return the catalyst exactly for all inputs. Set b = log₂(1/ε) for operator norm error 0 \u003c ε \u003c 1 up to phase.","Worst-angle online cost exceeds √(2b) − 5/2 even with unlimited catalyst space. The chain uses at most 4√(6b) + 36 T. Offline preparation to infidelity 0 \u003c δ ≤ 0.1 uses O(log(1/δ)) T without measurements and up to max(0, ⌈log₂(20/√δ)⌉ − 3s) extra qubits. Trace distance after N uses is at most Nε + δ.",["2612.48434",3,"Thms. 1–3, S17 & Lemma S22 · v1"]]);
  extra.push(["approximate","clifford-t","unitary",["Enumerated catalytic rotations",{"problem":"Approximate any exp(iθZ)","method":"Palindrome enumeration","cost":"11 online T","ancillas":"At most 5 catalyst qubits"},{"wires":"1"}],"1 qubit","Use the angle-specific ideal catalyst.","For every angle the certified enumeration gives operator norm error below 1.79 × 10⁻⁹ up to phase.",["2612.48434",15,"Fig. S2 · v1"]]);
  extra.push(["approximate","clifford-t","channel",["Randomised catalytic rotations",{"problem":"Approximate a Z rotation channel","method":"Mix two bracketing rotations","cost":"11 online T per selected word","ancillas":"Two ideal catalysts"},{"wires":"1"}],"1 qubit","Bracket the folded angle by two words with errors a \u003c 0 \u003c b. Choose the lower with probability sin(2b)/(sin(2b) − sin(2a)), otherwise the upper. Each has its own catalyst.","Diamond distance (half the diamond norm) is at most 3.18 × 10⁻¹⁸. The unitary lower bound excludes mixtures.",["2612.48434",16,"Fig. S2 & Eq. S36 · v1"]]);
  extra.push(["exact","clifford-t","block",["One-hot tight-binding chain",{"problem":"Block encode the chain Hamiltonian","method":"Clifford+T · scale one","cost":"At most 12s + 4(L − 1) T","ancillas":"3s + 1 label qubits"},{"wires":"from2"}],"L site qubits","For the chain of Eqs. S45–46 take s ≥ 3 and L ≥ 2. Use one-hot label and site registers. Select label |e₀⟩.","The selected block of the Hermitian unitary is exactly the chain Hamiltonian. Each four-T controlled swap requires at most one excitation on the swapped pair (Eq. S88).",["2612.48434",22,"Lemma S11, Eqs. S68 & S89 · v1"]]);
  extra.push(["exact","clifford-t","unitary",["Catalytic Pauli rotations",{"problem":"Apply exp(iφP) at a word eigenphase","method":"Palindrome word · signed Pauli string P","cost":"t online T gates","ancillas":"One reusable catalyst register"},{"wires":"n"}],"n data qubits","Supply the ideal eigenstate with eigenvalue exp(iφ). The same catalyst works for every P at this angle, including −P for the opposite angle.","For the enumerated words with t = 2s + c and c ∈ {0, 1}, let m = 2ˢ − 1 + c. Offline preparation to infidelity δ needs at most m single-qubit rotations of error √δ/m plus t + 1 T gates.",["2612.48434",17,"Eqs. S37–38 · v1"]]);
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
  keys.set('csOptimal','csOptimal');
  PAPERS.niemannGlobal={title:'Advanced exact synthesis of Clifford+T circuits',
    authors:'Philipp Niemann, Robert Wille, Rolf Drechsler',short:'Niemann et al.',year:2020,topic:'Synthesis',
    venue:'Quantum Information Processing 19, 317',url:'https://doi.org/10.1007/s11128-020-02816-0',
    pdf:'https://link.springer.com/content/pdf/10.1007/s11128-020-02816-0.pdf'};
  keys.set('niemannGlobal','niemannGlobal');
  // The probability qualifier belongs to compilation, independently of circuit cost.
  const timeKinds={
    worst:['Worst case','Unmarked bounds cover every valid input at the stated parameters.'],
    expected:['Expected','Fix the target and average over random choices or the stated search model.'],
    average:['Average case','Average over targets drawn from a specified distribution.'],
    high:['With high probability','The probability of exceeding the bound tends to zero.']
  };
  const sourceTerms=(id,p=PAPERS[keys.get(id)])=>[p.title,p.authors,paperTerms(keys.get(id)),p.year,id,p.venue,p.url,p.id&&'arXiv:'+p.id].filter(Boolean).join(' ');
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
        const terms=[nameOfCase,...[label.problem,label.method,label.aliases,label.cost,label.time?.value,label.time&&timeKinds[label.time.kind][0],label.ancillas,label.key]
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
            words.push(sourceTerms(id),where);
            use.links.set(href,(mode==='exact'?'Exact':'Approximate')+' · '+targets[kind]+' · '+name);
          }
          use.places.add(where);
          use.terms.push(...routes.map(r=>r.name),...dims.map(d=>dimensions[d]),titles[mode],targets[kind],...terms);
        }
        entry.words=fold([...terms,targets[kind],...routes.map(r=>r.name),...refs.map(([id])=>{
          const p=PAPERS[keys.get(id)];
          return id===refs[0][0]?sourceTerms(id,p):[p.authors,paperTerms(keys.get(id)),p.year,id,p.url,p.venue,p.id&&'arXiv:'+p.id].filter(Boolean).join(' ');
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
  // A general tool cited alongside a construction need not apply to this gate
  // set on its own. Keep the primary source first, as in familyPapers().
  const bySource=(a,b)=>comparePaperKeys(keys.get(a[0]),keys.get(b[0]));
  const displayedSources=row=>[row[4],...row.slice(5).sort(bySource)];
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
  // Each panel opens with the task and its input and output. A compact citation
  // identifies the exact location in each paper linked from the row.
  function detailHTML({row,label}){
    const [,,lead,detail]=row;
    const sources=displayedSources(row);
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
    const label=key==='time'?'Classical time complexity':symbolHelp[key]?.[0]||(key==='all'?'Ancillas explained':word==='catalyst'?'Catalyst explained':word+' ancilla explained');
    return '<button type="button" class="sy-help '+extra+'" data-work="'+key+'" aria-label="'+label+
      '" aria-expanded="false" aria-controls="sy-work-info">'+word+'</button>';
  }
  const infoIcon='<svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor"><circle cx="8" cy="8" r="6.6"/><path d="M8 7v4" stroke-linecap="round" stroke-width="1.5"/><circle cx="8" cy="4.7" r=".95" fill="currentColor" stroke="none"/></svg>';
  const columnHelp=(key,title,mobile=false)=>workspaceButton(key==='time'?'time':'all',title+infoIcon,mobile?'sy-work-mobile':'sy-work-heading');
  function timeValue({id,label:{time}}){
    if(!time)return field();
    const prefix=time.kind==='worst'?'':'<span>'+timeKinds[time.kind][0]+'<sup aria-hidden="true">*</sup></span> ';
    const note=time.derived?'<small>Derived</small>':'';
    return '<button type="button" class="sy-help sy-bound" data-work="bound-'+id+'" data-time="'+time.kind+
      '" aria-expanded="false" aria-controls="sy-work-info">'+prefix+field(time.value)+note+'</button>';
  }
  function timeHelp(){
    const definitions=Object.values(timeKinds).map(([name,meaning])=>
      '<p><strong>'+name+'</strong> · '+meaning+'</p>').join('');
    return '<strong>Classical time complexity</strong><p>How much work it takes to find a circuit. Select a bound for its units and assumptions.</p>'+
      definitions+'<p class="sy-work-note"><strong>Derived</strong> means that we inferred the time bound from the construction or analysis in the cited paper. The paper does not explicitly state the bound in this form.</p><p class="sy-work-note">A dash means no bound is listed.</p>';
  }
  function boundHelp({label:{time},row}){
    const attribution=time.derived?'We derived this bound from the cited '+(row.slice(4).length>1?'papers':'paper')+'. ':'';
    const title={worst:'Worst-case upper bound',expected:'Expected time',average:'Average-case time',high:'With high probability'}[time.kind];
    const qualification=time.kind==='expected'?'<p class="sy-work-note">A single run can take longer than the average.</p>':'';
    return '<strong>'+title+(time.derived?' · derived':'')+'</strong><p>'+attribution+synthesisGuide.line(time.note)+'</p>'+qualification;
  }
  // Only use this in static text, never inside another control or source link.
  const explainTerms=html=>html.replace(/<[^>]+>|\b(clean|borrowed|catalytic|catalyst)\b/gi,(word,term)=>{
    if(!term)return word;
    const key=term.toLowerCase();
    return workspaceButton(key==='catalyst'?'catalytic':key,word,'sy-work-term');
  });
  function workspaceContent(key,approx,measured){
    if(key==='time')return timeHelp();
    if(key.startsWith('bound-'))return boundHelp(entries[Number(key.slice(6))]);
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
      tip.dataset.kind=['all','time'].includes(button.dataset.work)?button.dataset.work:'term';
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

  // One cached string per entry. A result may change gate family, size
  // variant, or optional columns when filters change.
  const rowCache=new Map();
  function comparison(items,type,family,mode){
    if(!items.length)return '';
    const test=type==='test',time=items.some(r=>r.label.time),space=items.some(r=>r.label.ancillas);
    const columns=[['problem','Problem'],['cost',test?'Result':'Circuit cost']];
    if(time)columns.push(['time','Classical time']);
    if(space)columns.push(['ancillas','Ancillas']);
    columns.push(['verification','Verification'],['sources','Reference']);
    const header=columns.map(([key,title])=>`<th scope="col" class="sy-${key}">${key==='ancillas'||key==='time'?columnHelp(key,title):title}</th>`).join('');
    const caption={test:'Criteria and guarantees',bound:'Lower bounds and existence',algorithm:'Algorithms'}[type];
    const rows=items.map(item=>{
      const {id,primary,slug,label,row}=item;
      const cached=rowCache.get(id);
      if(cached&&cached.slug===slug&&cached.variant===item.variant&&
          cached.time===time&&cached.space===space)return cached.html;
      const method=[slug!==primary&&esc(familyBySlug.get(primary)[1]),label.method&&field(label.method)].filter(Boolean).join(' · ');
      const cells=columns.map(([key,title])=>{
        if(key==='problem')return `<th scope="row"><button type="button" class="sy-expand" aria-expanded="false" aria-controls="sy-more-${id}">
          <span>${field(label.problem)}${method?'<small>'+method+'</small>':''}</span></button></th>`;
        if(key==='verification'){
          const check=proofStatus.mark(item.claim,'synthesis',0,true,family+' · '+label.problem.replace(/[$~{}]/g,' '));
          return `<td class="sy-verification" data-label="${title}">${check}</td>`;
        }
        if(key==='sources'){
          const [main,...extra]=displayedSources(row);
          const also=extra.some(ref=>ref[0]!==main[0])?'<small>Also cited</small>':'';
          return `<td class="sy-references" data-label="${title}"><div class="sy-sources">${citation(main)+also+extra.map(citation).join('')}</div></td>`;
        }
        if(key==='time')return `<td class="sy-time" data-label="${title}">${columnHelp(key,title,true)}<div>${timeValue(item)}</div></td>`;
        const cell=field(label[key]);
        if(key==='ancillas'){
          const value=label.ancillas==='1 measured'?'1 '+workspaceButton('measured','measured','sy-work-term'):explainTerms(cell);
          const count=label.ancillas||'';
          const note=count.includes('clean')&&count.includes('borrowed')?'Both restored':
            count.includes('borrowed')?'Any state, restored':
            count.includes('clean')?(mode==='exact'?'$|0⟩$ in and out':'Starts in $|0⟩$'):
            count.includes('measured')?'Read for feedback':
            count.includes('catalyst')?'Catalyst restored':'';
          return `<td class="sy-ancillas" data-label="Ancillas"><div>${value}${note?'<small>'+synthesisGuide.line(note)+'</small>':''}</div>${columnHelp(key,title,true)}</td>`;
        }
        return `<td class="sy-cost" data-label="${title}"><div>${explainTerms(cell)}${parameterKey(label)}</div></td>`;
      }).join('');
      const html=`<tbody class="sy-row"><tr>${cells}</tr>
        <tr id="sy-more-${id}" hidden><td colspan="${columns.length}" data-target="${item.kind}"></td></tr></tbody>`;
      rowCache.set(id,{slug,variant:item.variant,time,space,html});
      return html;
    }).join('');
    return `<div class="sy-table-wrap" style="--sy-rows:${items.length}"><table class="sy-table sy-${type}" data-precision="${mode}" aria-label="${esc(family+' · '+titles[mode]+' · '+caption)}">
      <thead><tr>${header}</tr></thead>${rows}</table></div>`;
  }
  function section([slug,name],items,mode,dim,guides,pending){
    const group=items.filter(item=>item.slug===slug);
    if(!group.length)return '';
    const parts=Object.keys(modes).filter(m=>group.some(item=>item.mode===m));
    const label=mode==='all'&&parts.length===1?'<span>'+titles[parts[0]]+'</span>':'';
    const guideId='sy-guide-'+slug,open=guides.has(guideId);
    // Only format the math in a panel when someone opens it.
    const definitions=()=>explainTerms(synthesisGuide.definitions(slug,group,dim));
    if(!open)pending.set(guideId,definitions);
    for(const item of group)pending.set('sy-more-'+item.id,()=>explainTerms(detailHTML(item)));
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
      const sorted=relevant.sort((a,b)=>bySource(a.row[4],b.row[4])||rank(a)-rank(b));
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
        ${open?definitions():''}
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
    if(d==='optical')return false;
    if(wires==='m'||wires==='n')return true;
    if(size==='n')return ['from2','from3','from4','large','even','triples'].includes(wires);
    if(wires==='even')return size==='2';
    if(wires==='from2')return size==='2'||size==='3';
    if(wires==='from3'||wires==='triples')return size==='3';
    // The W-state construction uses d^j wires for an odd prime d.
    return wires==='power'&&size==='3'&&d==='qutrit';
  }
  function sizeLabel(s,dim,target){
    const label=sizeLabels[s];
    if(dim==='all'||dim==='optical'||s==='all'||s==='m'||!(target==='all'||isUnitary(target)||target==='block'))return label;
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
  // Only the unfiltered landing view has a fixed result set. Reuse its
  // markup and lazy panel factories, never a visit's controls or open state.
  let overview;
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
    const plain=mode==='all'&&!params.toString();
    const guides=new Set(),pending=new Map(plain&&overview?overview.panels:[]);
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
    const labels=(includeCheck=true)=>[includeCheck&&check!=='all'&&(check==='machine'?'Pending approval':checkLabels[check]),target!=='all'&&targetNames[target],dim!=='all'&&dimensions[dim],size!=='all'&&sizeLabels[size],noExtra&&'No ancillas',timed&&'Classical time bound',...selected().map(f=>f[1])].filter(Boolean);
    const title=()=>[titles[mode]||'Synthesis',...labels()].join(' · ');
    // Each axis narrows the union of selected gate sets. A shared result appears once.
    function* results(m,t,slugs,d=dim,requireTime=timed,requireZero=noExtra,width=size){
      for(const item of entries){
        if((requireTime&&!item.label.time)||(requireZero&&!zeroWorkspace(item))||(m!=='all'&&m!==item.mode)||!matches(item.kind,t))continue;
        const gates=[...item.families.keys()].filter(g=>item.families.get(g).some(local=>
          (d==='all'||local===d)&&!(g==='clifford-cs'&&width==='1')&&fitsSize(item.wires,width,local)));
        const slug=slugs.size?gates.find(g=>slugs.has(g)):gates[0];
        if(!slug)continue;
        // A single result can have different costs at each supported width.
        const variant=typeof item.wires==='object'&&item.wires?.[width];
        const label=variant?{...item.label,...variant}:item.label;
        yield {...item,slug,gates,label,variant};
      }
    }
    // A disabled option only needs to know whether a single row qualifies.
    const hasResult=(...args)=>!results(...args).next().done;
    function view(){
      const words=query.trim().split(/\s+/).map(fold);
      const candidates=[...results(mode,target,chosen)];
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
      const available=new Set((chosen.size?[...results(mode,target,new Set())]:candidates).flatMap(item=>item.gates));
      const missing=selected().filter(([s])=>!available.has(s)).map(f=>f[1]);
      const canChoose=t=>hasResult(mode,t,chosen);
      const canChooseDimension=d=>hasResult(mode,target,chosen,d);
      const limited=check!=='all'||size!=='all'||mode!=='all'||chosen.size||target!=='all'||dim!=='all'||query||timed||noExtra;
      const tabs=Object.entries({all:'All',...titles}).map(([m,label])=>{
        const link=m===mode||hasResult(m,target,chosen)?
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
      const canSize=s=>{
        for(const row of results(mode,target,chosen,dim,timed,noExtra,s)){
          if(!query||words.every(w=>row.words.includes(w)))return true;
        }
        return false;
      };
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
      // The summary reflects the selection. Keep the individual inputs and
      // their existing URL values so saved comparisons still work.
      const picker=(id,label,value,content)=>{
        const title=value?label+' · '+value:label;
        return `<details class="sy-picker" id="sy-pick-${id}" name="sy-picker">
          <summary aria-label="${esc(title)}" title="${esc(title)}"${value?' class="sy-selected"':''}><span>${esc(value||label)}</span></summary>
          <div class="sy-panel">${content}</div>
        </details>`;
      };
      const gateLabel=chosen.size>1?chosen.size+' gate sets':selected()[0]?.[1];
      const limits=[noExtra&&'No ancillas',timed&&'Classical time bound'].filter(Boolean);
      const options=[
        picker('family','Gate set',gateLabel,
          groups('Gate sets',families.slice(0,9))+groups('Other models',families.slice(9))),
        picker('target','Target',target!=='all'&&targetNames[target],
          `<fieldset class="sy-targets"><legend>Target</legend>${radio('all')}${targetGroup}</fieldset>`),
        picker('dim','Dimension',dim!=='all'&&dimensions[dim],
          `<fieldset class="sy-dimensions"><legend>Dimension</legend>${dimensionGroup}</fieldset>`),
        sizeGroup&&picker('size','Target size',size!=='all'&&sizeLabels[size],sizeGroup),
        picker('constraints','Constraints',limits.length>1?'2 constraints':limits[0],
          `<fieldset class="sy-constraints"><legend>Constraints</legend>
            ${constraint('zero','No ancillas<small>Output wires don’t count.</small>',noExtra,hasResult(mode,target,chosen,dim,timed,true))}
            ${constraint('timed','Classical time bound<small>— means no bound listed.</small>',timed,hasResult(mode,target,chosen,dim,true,noExtra))}
          </fieldset>`)
      ].join('');
      const count=chosen.size+Number(size!=='all')+Number(target!=='all')+Number(dim!=='all')+Number(timed)+Number(noExtra);
      const overlap=chosen.size>1&&rows.some(r=>r.gates.filter(s=>chosen.has(s)).length>1);
      const summary=`<span>${rows.length} ${rows.length===1?'result':'results'}${overlap?' · Shared results counted once':''}</span>${limited?'<a href="#synthesis">Reset</a>':''}`;
      // Filters can change the label or the applicable definitions for the same ID.
      pending.clear();
      const sections=new Map();
      for(const family of families){
        const html=section(family,rows,mode,dim,guides,pending);
        if(html)sections.set(family[0],html);
      }
      let list='';
      if(rows.some(r=>r.label.time))list='<p class="sy-time-hint">Time bounds are worst-case unless marked&nbsp;*. Select a bound for its assumptions and derivation.</p>'+list;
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
        if(mode!=='all'&&hasResult('all',target,chosen))fixes.push([href('all'),'Show both precisions']);
        list=`<p class="sy-empty">No results recorded for this combination.</p>`+
          fixes.map(([url,label])=>`<a href="${esc(url)}">${label}</a>`).join(' · ');
      }else if(missing.length){
        list=`<p class="sy-empty">No matching results for ${esc(missing.join(', '))}. <a href="${esc(withQuery(route(mode,selected().map(f=>f[0]).filter(s=>available.has(s)),target,dim)))}">Remove unmatched filters</a></p>`+list;
      }
      if(target==='block')list='<p class="sy-time-hint">We cover general block encoding constructions, circuit costs and lower bounds. We leave out algorithms that only use a given block encoding.</p>'+list;
      const active=labels(false);
      const selection=active.length?`<span class="sy-active">${esc(active.join(' · '))}</span>`:'';
      return {tabs,checks,options,summary:selection+summary,list,sections,mobile:count?'Filters ('+count+')':'Filters'};
    }
    const initial=plain&&overview?overview.view:view(),previous=synthesisGuide.priorSections?.();
    if(plain&&!overview)overview={view:initial,panels:new Map(pending)};
    // Ross, arXiv:1409.4355 §1.1. The error measure depends on the result.
    el.innerHTML=`<article class="sy-page">
      <div class="zoo-banner zoo-dome"><div class="wrap">
        <h1>Synthesis</h1>
      </div></div>
      <div class="wrap">
        <div class="sy-intro">
          <div>
            <strong>Exact synthesis</strong>
            <p>${synthesisGuide.line('Given a target unitary $U$ and a gate set $G$, decide whether a circuit over $G$ can implement $U$ exactly')} (the <em>membership problem</em>). ${synthesisGuide.line('If so, find a decomposition of $U$ into gates from $G$.')}</p>
          </div>
          <div>
            <strong>Approximate synthesis</strong>
            <p>${synthesisGuide.line('Given a target unitary $U$, a gate set $G$ and an error tolerance $ε > 0$, decide whether a circuit over $G$ can implement a unitary $V$ within distance $ε$ of $U$. If so, construct such a circuit.')}</p>
          </div>
        </div>
        <div class="sy-top">
          <div class="paper-views" id="sy-tabs" role="navigation" aria-label="Precision">${initial.tabs}</div>
          <div id="sy-summary" role="status">${initial.summary}</div>
          <div class="sy-heading">
            <label class="sy-search">${icon('search')}<input type="search" id="sy-query" aria-label="Search synthesis results" placeholder="Problem, gate or author" value="${esc(query)}"></label>
            <button type="button" id="sy-toggle" aria-expanded="false" aria-controls="sy-filters">${icon('filters')} <span>${initial.mobile}</span></button>
          </div>
        </div>
        <div class="sy-layout">
          <div id="sy-filters" role="group" aria-label="Filter results">
            <div id="sy-options">${initial.options}</div>
          </div>
          <div class="sy-review">
            <div id="sy-check-title">Formal checks</div>
            <div id="sy-checks" role="tablist" aria-labelledby="sy-check-title" aria-orientation="horizontal">${initial.checks}</div>
          </div>
          <div class="sy-results">
            <div id="sy-list" role="tabpanel" aria-labelledby="sy-check-${check}" tabindex="0">${previous?'':initial.list+[...initial.sections.values()].join('')}</div>
            <div class="sy-links">
              <a href="#open?topic=Synthesis">Open problems in synthesis →</a>
              <a href="#papers?topic=Synthesis">All synthesis papers →</a>
            </div>
          </div>
        </div>
      </div>
      <div id="sy-work-info" class="sy-work-info" role="tooltip" hidden></div>
    </article>`;
    const catalogue=synthesisGuide.catalogueSections($('#sy-list'),previous);
    catalogue.paint(initial.list,initial.sections,!previous);
    const hideWorkspace=mountWorkspaceHelp();
    $('#sy-list').onclick=e=>{
      const button=e.target.closest('.sy-expand, .sy-definition-toggle');
      if(!button)return;
      catalogue.invalidate(button);
      const open=button.getAttribute('aria-expanded')!=='true';
      const id=button.getAttribute('aria-controls');
      const panel=$('#'+id),guide=id.startsWith('sy-guide-');
      if(open&&pending.has(id)){
        const content=guide?panel:panel.firstElementChild;
        content.innerHTML=pending.get(id)();
        pending.delete(id);
      }
      panel.hidden=!open;
      button.setAttribute('aria-expanded',String(open));
      if(guide){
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
      const key={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key];
      if(!Number.isInteger(key))return;
      e.preventDefault();
      selectCheck(buckets[key]);
    };
    const filters=$('#sy-filters'),toggle=$('#sy-toggle');
    const opened=()=>filters.querySelector('details[open]');
    // On phones, closing an inline group on pointerdown can move the next
    // control before the tap completes. Dismiss after the click instead.
    const dismiss=e=>{
      const menu=opened();
      if(menu&&!menu.contains(e.target))menu.open=false;
    };
    $('.sy-page').onclick=dismiss;
    filters.onfocusout=e=>{
      const menu=opened();
      if(menu&&e.relatedTarget&&!menu.contains(e.relatedTarget)&&
        (!toggle.offsetWidth||e.relatedTarget.matches?.(':focus-visible')!==false))menu.open=false;
    };
    filters.onkeydown=e=>{
      if(e.key!=='Escape')return;
      const menu=opened();
      if(menu){
        menu.open=false;
        menu.querySelector('summary').focus();
      }else if(toggle.offsetWidth&&filters.classList.contains('open')){
        toggle.click();
        toggle.focus();
      }else return;
      e.preventDefault();
    };
    filters.onchange=({target:input})=>{
      if(input.disabled)return;
      const menu=input.closest?.('details'),offset=menu?.querySelector('.sy-panel').scrollTop;
      // Multi-select, keyboard navigation and nested target choices need to
      // stay open while results and the other available options update.
      const keep=input.type==='checkbox'||input.matches?.(':focus-visible')||
        (input.name==='sy-target'&&['unitary','beyond'].includes(input.value));
      if(input.name==='sy-target')target=input.value;
      else if(input.name==='sy-dim')dim=input.value;
      else if(input.name==='sy-size')size=input.value;
      else if(input.name==='sy-timed')timed=input.checked;
      else if(input.name==='sy-zero')noExtra=input.checked;
      else if(input.checked)chosen.add(input.value);
      else chosen.delete(input.value);
      update();
      if(!menu)return;
      const next=$('#'+menu.id);
      if(!next)return;
      const same=input.id?'#'+input.id:'#sy-options input[name="'+input.name+'"][value="'+input.value+'"]';
      if(keep){
        next.open=true;
        const panel=next.querySelector('.sy-panel');
        panel.scrollTop=offset;
        const field=$(same);
        (field&&!field.disabled?field:next.querySelector('summary')).focus({preventScroll:true});
      }else next.querySelector('summary').focus({preventScroll:true});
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
      $('#sy-checks').innerHTML=next.checks;
      $('#sy-list').setAttribute('aria-labelledby','sy-check-'+check);
      $('#sy-options').innerHTML=next.options;
      catalogue.paint(next.list,next.sections);
      $('#sy-toggle span').textContent=next.mobile;
    }
    toggle.onclick=()=>{
      if(opened())opened().open=false;
      toggle.setAttribute('aria-expanded',String(filters.classList.toggle('open')));
    };
    return title();
  }
  // Keep the gate set and dimension of each synthesis result. A secondary
  // citation can supply a general tool without studying that gate set.
  function* familyPapers(){
    for(const {families,kind,mode,row} of entries){
      const [source]=row[4];
      for(const [slug,dims] of families)yield {slug,dims,kind,mode,key:keys.get(source)};
    }
  }
  // One stable claim per result, even if a filter lists it more than once.
  function* claims(){
    for(const {claim,mode,kind,dims,row,families,label} of entries){
      yield {claim,mode,kind,dims,time:label.time,ancillas:label.ancillas,links:[...families.keys()].map(slug=>route(mode,slug,kind)),
        sources:row.slice(4).map(([id,page,where])=>({key:keys.get(id),page,where}))};
    }
  }
  return {render,forPaper,keywords,searchIndex,familyPapers,claims};
})();
