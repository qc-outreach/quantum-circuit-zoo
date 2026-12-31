'use strict';
// Definitions are scoped to a model and a phase convention. In particular,
// H, S, X, T and CZ do not denote the same matrices in every dimension.
// Use the shared notation renderer and paper keys throughout.
const familyGlossary=(()=>{
  // Each operation has a label, name, explanation, optional formula and search aliases.
  const operations={
    "CX":["$CX$","Controlled NOT","Flip the second bit if the first is one. Here $⊕$ means addition modulo two.","$(a,b)↦(a,a⊕b)$",["CNOT","controlled NOT","controlled X"]],
    "SWAP":["$SWAP$","Exchange two wires","Exchange the contents of two wires.","$(a,b)↦(b,a)$"],
    "Oracle":["Oracle","Evaluate a Boolean function","Keep the input and flip the output bit if the function evaluates to one.","$(x,y)↦(x,y⊕f(x))$"],
    "X":["$X$","Bit flip","Exchange the two bit values.","$b↦1−b$",["NOT","flip","Pauli X"]],
    "CCX":["$CCX$","Toffoli","Flip the target exactly when both controls are one.","$(a,b,c)↦(a,b,c⊕ab)$",["Toffoli","controlled controlled X"]],
    "Controls":["Controls","Select a pattern","Each control checks for zero or one. Flip the target only if all the checks pass."],
    "Prepare":["Prepare","Prepare a bit","Start an extra wire with value one. It can supply a control that is always on.","$|1⟩$"],
    "Test":["Test","Test a bit","Keep inputs for which this wire finishes at one. The test removes that wire.","$⟨1|$"],
    "H":["$H$","Hadamard","Map the computational basis to the $|+⟩,|−⟩$ basis.","$H=frac{1}{√2}[matrix]$",["Hadamard"]],
    "S":["$S$","Quarter turn","Multiply the amplitude of $|1⟩$ by $i.$ Two of these gates give $Z.$","$S=diag(1,i)$",["phase gate"]],
    "CZ":["$CZ$","Controlled sign flip","Change the sign of the amplitude of $|11⟩$ only. The other three basis states stay the same.","$CZ=diag(1,1,1,−1)$",["controlled Z","controlled sign"]],
    "Z":["$Z$","Sign flip","Change the sign of the amplitude of $|1⟩$ and leave $|0⟩$ alone.","$Z=diag(1,−1)$",["Pauli Z"]],
    "T":["$T$","Eighth turn","Multiply the amplitude of $|1⟩$ by $e^{iπ/4}.$ Two of these gates give $S.$","$T=diag(1,e^{iπ/4})$",["pi/8","T gate"]],
    "cnot_X":["$X$","Bit flip","Exchange $|0⟩$ and $|1⟩$.","$X=[matrix]$",["NOT","flip","Pauli X"]],
    "cnot_CX":["$CX$","Controlled NOT","Flip the target on control $|1⟩$. The control is the first qubit.","$CX=[matrix]$",["CNOT","controlled NOT","controlled X"]],
    "cyclotomic_Rk":["$R_k$","Dyadic phase gate","Choose $k≥3$. The third level gives $T$ and the fourth gives $√T$.","$R_k=diag(1,e^{2πi/2^{k}})$",["Rₖ","dyadic","√T"]],
    "Rk":["$R_{k}$","Adjustable phase level","The integer $k≥2$ picks a power of two. At level two this is $S$ and at level three it is $T.$","$R_{k}=diag(1,e^{2πi/2^{k}})$",["Rk","dyadic"]],
    "CS":["$CS$","Controlled quarter turn","Multiply the amplitude of $|11⟩$ by $i.$ Doing this twice gives $CZ.$","$CS=diag(1,1,1,i)$",["controlled S"]],
    "ω":["$ω$","Overall phase","Multiply the whole state by the same complex number. Here the exact phase is part of the circuit.","$ω=e^{iπ/4}$",["omega","scalar"]],
    "ωH":["$ωH$","Hadamard with a phase","Here $ω=e^{iπ/4}$. It comes attached to the Hadamard as a single operation.","$ωH=frac{1+i}{2}[matrix]$",["omega H","scaled Hadamard"]],
    "CH":["$CH$","Controlled Hadamard","On control $|0⟩$ apply the identity. On $|1⟩$ apply the Hadamard.","$CH=diag(I_2,H)$",["controlled H"]],
    "CCZ":["$CCZ$","Three-qubit sign flip","Change the sign of $|111⟩$ and leave the other seven basis states alone.","$CCZ=diag(1,1,1,1,1,1,1,−1)$",["controlled controlled Z","double controlled Z"]],
    "integral_CCX":["$CCX$","Toffoli","Flip the target when the first two qubits are both one. $I_6$ fixes the first six basis states.","$CCX=diag(I_6,X)$",["Toffoli","controlled controlled X"]],
    "K":["$K$","Paired Hadamards","Apply a Hadamard on both wires together. A single Hadamard is not a generator.","$K=H⊗H=frac{1}{2}[matrix]$",["paired hadamards","H⊗H"]],
    "F":["$F$","Imaginary-family gate","Here $H$ is the Hadamard and $I$ is the two-dimensional identity. The square is $iH$.","$F=frac{H+iI}{√2}$"],
    "P(θ)":["$P(θ)$","Phase on one level","Turn the amplitude of $|1⟩$ by any angle $θ$ and leave $|0⟩$ unchanged.","$P(θ)=diag(1,e^{iθ})$"],
    "eiθ":["$e^{iθ}$","Global phase","Multiply every amplitude by the same phase, for any real angle $θ$.","$|ψ⟩↦e^{iθ}|ψ⟩$",["global phase","scalar","exp(iθ)"]],
    "projectiveqc_P(θ)":["$P(θ)$","Phase on one level","Turn only the amplitude of $|1⟩$ by $θ$ so its phase relative to $|0⟩$ still matters.","$P(θ)=diag(1,e^{iθ})$"],
    "C(U)":["$C(U)$","Controlled circuit","Apply $U$ on the $|1⟩$ branch and leave the $|0⟩$ branch unchanged.","$C(U)=diag(I,U)$"],
    "Power":["Power","Scale a circuit’s phases","For the real power $a$, multiply each eigenangle $−π<θ≤π$ by $a$.","$e^{iθ}↦e^{iaθ}$"],
    "⊙":["$⊙$","Control product","With principal eigenangles $−π<θ≤π$ of $U$, apply $V^{θ/π}$ on the corresponding eigenspace.","$Z⊙V=diag(I,V)$"],
    "U":["$U$","Unitary circuit","Use $H,CX,P(θ)$ and a global phase $e^{iθ}$ to transform the qubits reversibly.","$U^{†}U=I$"],
    "|0⟩":["$|0⟩$","Prepare a qubit","Start a new wire in state $|0⟩$ alongside the original input.","$|ψ⟩↦|ψ⟩⊗|0⟩$"],
    "⟨0|":["$⟨0|$","Release a clean qubit","Remove a temporary wire only after it has returned to $|0⟩$ for every possible input.","$|ψ⟩⊗|0⟩↦|ψ⟩$"],
    "Control":["Control","Run a circuit conditionally","Run an equal-width circuit $U$ on the $|1⟩$ branch.","$C(U)=diag(I,U)$"],
    "Discard":["Discard","Ignore an output","Remove a wire in any state, even when it is still entangled with the wires you keep.","$ρ_{AB}↦Tr_{B}(ρ_{AB})$"],
    "√2":["$√2$","Scale by a constant","Multiply the whole map by the square root of two. It acts on no wires.","$√2$"],
    "comfort_Prepare":["Prepare","Prepare one","Start a new qubit in the state $|1⟩.$"],
    "comfort_Test":["Test","Postselect one","Select the component with this qubit in $|1⟩$ and remove that wire.","$⟨1|$"],
    "Z(α)":["$Z(α)$","Z spider","This dot joins wires whose labels agree in the $|0⟩,|1⟩$ basis and gives the all-ones branch a phase $e^{iα}.$","$Z_{1,1}(α)=diag(1,e^{iα})$"],
    "X(α)":["$X(α)$","X spider","This dot works like a $Z$ spider in the $|+⟩,|−⟩$ basis, with the phase on the all-minus branch.","$X_{1,1}(α)=HZ_{1,1}(α)H$"],
    "Bend":["Bend","Bend a wire","A bend turns an input into an output or an output into an input.","$Z_{0,2}(0)=|00⟩+|11⟩$"],
    "√X":["$√X$","Square root of a bit flip","Here $V=HSH$ with $S=diag(1,i)$, so $V^2=X$.","$V=frac{1}{2}[matrix]$",["V","sqrt X"]],
    "C(V)":["$C(V)$","Controlled square root","Apply $V$ only on the branch where the control is one.","$C(V)=diag(I,V)$"],
    "rigv_Controls":["Controls","Nested controls","Choose zero or one for each control and run the gate only when all choices match."],
    "if°":["if°","Choose a branch coherently","Use the control qubit to choose between two branches whose outputs can always be distinguished from each other."],
    "Pair":["Pair","Combine two values","Pair two values by taking their tensor product.","$(|ψ⟩,|φ⟩)↦|ψ⟩⊗|φ⟩$"],
    "C₀":["$C_{0}$","Control on zero","Run $f$ on the zero branch and do nothing on the one branch.","$C_{0}(f)=f⊕I$"],
    "C₁":["$C_{1}$","Control on one","Run $f$ on the one branch and do nothing on the zero branch.","$C_{1}(f)=I⊕f$"],
    "Flip":["Flip","Exchange the branches","Exchange the two branches. Applying the same operation twice restores the input.","$x^2=I$"],
    "rigmodal_X":["$X$","Exchange the entries","Swap the two coordinates over $𝔽_2$.","$X=[matrix]$"],
    "J":["$J$","Add and shift","Over $𝔽_2$, take $(a,b)$ to $(a+b,a)$ with addition modulo two.","$J=[matrix]$"],
    "rigmodal_Control":["Control","Choose a branch","Apply an invertible binary matrix $A$ on one branch and the identity on the other.","$A⊕I$ or $I⊕A$"],
    "affine0_X":["$X$","Shift by one","Add one to the basis label modulo $p$.","$X|j⟩=|j+1⟩$"],
    "affine0_CX":["$CX$","Controlled addition","Add the first label to the second modulo $p$ and keep the first label unchanged.","$CX|a,b⟩=|a,a+b⟩$"],
    "M(a)":["$M(a)$","Multiply by a constant","Multiply the label by a nonzero number $a$ modulo $p$ so that the change can be undone.","$M(a)|j⟩=|aj⟩$"],
    "Affine":["Affine","Reversible arithmetic","Use $X$ to add one, $CX$ to add one wire’s label to another, and $M(a)$ to multiply by a nonzero constant modulo $p.$"],
    "affine_ω":["$ω$","Global phase","Multiply every amplitude by the same primitive $p$th root of unity.","$ω=e^{2πi/p}$"],
    "affine_Z":["$Z$","Linear phase","With $ω=e^{2πi/p}$, each consecutive level gains another factor of $ω$.","$Z|j⟩=ω^{j}|j⟩$"],
    "affine_S":["$S$","Quadratic phase","For odd prime $p$, multiply each basis amplitude by this phase, with $ω=e^{2πi/p}$.","$S|j⟩=ω^{j(j−1)/2}|j⟩$"],
    "affine_T":["$T$","Cubic phase","For primes $p≥5$, use a cubic phase exponent and $ω=e^{2πi/p}$.","$T|j⟩=ω^{j(j−1)(j−2)/6}|j⟩$"],
    "ω12":["$ω_{12}$","Global phase","Turn every amplitude by one twelfth of a full circle.","$ω_{12}=e^{iπ/6}$"],
    "qutrit_H":["$H$","Three-level Fourier gate","Blake’s Fourier gate has no extra phase. Row $a$ and column $b$ range from zero to two.","$H_{ab}=frac{e^{2πiab/3}}{√3}$",["Hadamard","Fourier"]],
    "qutrit_S":["$S$","Phase on level two","Turn the amplitude of $|2⟩$ by one third of a circle and leave the other two unchanged.","$S=diag(1,1,e^{2πi/3})$"],
    "SUM":["$SUM$","Add modulo three","Add the first label to the second modulo three.","$SUM|a,b⟩=|a,a+b⟩$",["CX","controlled addition"]],
    "−ω":["$−ω$","Global phase","Multiply every amplitude by the same factor $−ω,$ where $ω$ is one of $p$ equal steps around a circle.","$ω=e^{2πi/p}$"],
    "prime_H":["$H$","Fourier gate with a phase","For $0≤a,b<p$ and $ω=e^{2πi/p}$, the Fourier transform carries a phase. At $p=3$ this factor is $−i$.","$H_{ab}=e^{−iπ(p−1)/4}frac{ω^{ab}}{√p}$",["Hadamard","Fourier"]],
    "prime_S":["$S$","Quadratic phase","Take $ω=e^{2πi/p}$. The exponent is $j(j−1)/2$ modulo the odd prime $p$.","$S|j⟩=ω^{j(j−1)/2}|j⟩$"],
    "prime_CZ":["$CZ$","Controlled phase","Multiply the labels modulo $p$ to get the phase exponent, with $ω=e^{2πi/p}$.","$CZ|a,b⟩=ω^{ab}|a,b⟩$"],
    "Hr":["$H_{r}$","Mix two neighbouring levels","For $0≤r<d−1$, apply this block on levels $r,r+1$. Every other level stays fixed.","$frac{1}{√2}[matrix]$",["Hadamard","two-level Hadamard"]],
    "Ck(U)":["$C_{k}(U)$","Control on a chosen level","Apply the operation $U$ only to the part of the state where the control wire has label $k.$","$k=0,…,d−1$"],
    "Split":["Split","Beam splitter","In the one-photon basis the two paths mix at angle $θ$. Here $X$ exchanges the two modes.","$B(θ)=cos(θ)I_2+i sin(θ)X$",["B","beam splitter"]],
    "cvpassiveminimal_Phase":["Phase","Phase shifter","Shift the phase of a single optical path by $θ$.","$a↦e^{iθ}a$",["P","phase shifter"]],
    "Vacuum":["Vacuum","Prepare an empty input","Leave this port empty. The Fock vacuum $|0⟩$ contributes a zero map in single-photon semantics."],
    "PBS":["PBS","Polarising beam splitter","Route one polarisation straight through and exchange the two paths for the other polarisation.","",["polarising beam splitter","polarizing beam splitter"]],
    "Select":["Select","Keep an empty output","Postselect no photon at this output. The Fock effect $⟨0|$ is a zero map on single-photon amplitudes."],
    "Source":["Source","Prepare a photon state","A source has finitely many nonzero photon-number amplitudes. For example, the following state combines vacuum and two photons.","$frac{|0⟩+|2⟩}{√2}$"],
    "Detect":["Detect","Test for a photon state","An effect has finite support in the photon-number basis. This example tests for two photons.","$⟨2|$"],
    "Weight":["Weight","Weight a path","Multiply the amplitude travelling along this path by a chosen number.","$a↦wa$"],
    "Merge":["Merge","Combine alternatives","Add the incoming amplitudes. Opposite contributions cancel.","$(a,b)↦a+b$"],
    "Count":["Count","Specify a photon count","QPath adds sources and detectors that can specify an exact number of photons.","$|k⟩,⟨k|$"],
    "cvgaussian_Vacuum":["Vacuum","Start with no photons","Prepare the vacuum, whose position and momentum each have a bell-shaped distribution.","$|0⟩$"],
    "Displace":["Displace","Move the centre","Translate the centre of a state in phase space by a fixed vector.","$(q,p)↦(q+a,p+b)$"],
    "Squeeze":["Squeeze","Narrow one direction","Scale two conjugate quadratures by reciprocal factors, here in axes aligned with the squeezing direction.","$(q,p)↦(e^{−r}q,e^r p)$"],
    "Wire":["Wire","Carry a pair of coordinates","Each wire represents one mode with a position $q$ and a momentum $p.$","$(q,p)$"],
    "Spider":["Spider","Connect several wires","For example, one unlabelled junction shares a position across all ports. The sum of incoming momenta equals the sum of outgoing momenta."],
    "Shift":["Shift","Move the position","Add a fixed amount to position while leaving momentum unchanged.","$(q,p)↦(q+a,p)$"],
    "Connect":["Connect","Join two wires","Match both position and momentum where an output feeds into the next input."],
    "cvdiscard_Discard":["Discard","Forget a mode","An output is possible if some value of the forgotten coordinates satisfies the original relation."],
    "cvzwlifting_Prepare":["Prepare","Prepare a number state","Place exactly $k$ photons in one mode.","$|k⟩$"],
    "cvzwlifting_Detect":["Detect","Select a number state","Select the component with exactly $k$ photons in this mode.","$⟨k|$"],
    "Cutoff":["Cutoff","Limit the size of each mode","Keep the first $d$ number states on each mode. The threshold for $d$ can depend on the total input photon bound.","$0≤k<d$"],
    "pbscontrol_Flip":["Flip","Flip the polarisation","Swap horizontal and vertical polarisation on the same path.","$F=[matrix]$"],
    "Gate":["Gate","Apply a matrix","Transform the data carried along this path and keep track of the route even if the matrix sends the data to zero."],
    "Colour":["Colour","Specify what a wire carries","Mark a wire for horizontal polarisation, vertical polarisation or both."],
    "Label":["Label","Combine gate labels","Multiply labels in order using an associative operation with an identity, such as concatenation with the empty word."],
    "Feedback":["Feedback","Loop a path back","Connect an output to an input so that light can pass through part of the network again."],
    "±X":["$±X$","Signed bit flip","The optional minus sign multiplies every amplitude by $−1$.","$±X=±[matrix]$"],
    "±Z":["$±Z$","Signed phase flip","Choose a sign for the entire diagonal matrix.","$±Z=±diag(1,−1)$"],
    "−1":["$−1$","Global sign","Multiply the entire state by $−1$.","$|ψ⟩↦−|ψ⟩$"],
    "i":["$i$","Overall phase","The equivalent three-qubit presentation includes this scalar. On a nonempty register it is also obtained by squaring $ωH$.","$(ωH)^2=iI$"],
    "W":["$W$","Wave plate","Mix the horizontal and vertical amplitudes in a single spatial mode. Here $F$ swaps them.","$W(θ)=cos(θ)I_2+i sin(θ)F$"],
    "SplitPath":["Split","Split a path","Keep both copies of a mode amplitude in the linear Path calculus.","$a↦(a,a)$"],
  };

  // Gate keys and a short definition. Bibliography lives with the family.
  const families={
    iwama:["CX SWAP Oracle","Use $CX$ and swaps for invertible linear bit maps. Boolean oracles also allow nonlinear controls."],
    rev:["X CX CCX","Use $X,$ $CX$ and $CCX$ to flip a bit with zero, one or two controls."],
    mixedtoffoli:["X Controls","Flip a target when the other bits match a chosen pattern. Any number of controls is allowed."],
    cnotcat:["CX SWAP Prepare Test","Use $CX$ with extra bits prepared and tested at one."],
    tofcat:["CCX SWAP Prepare Test","Use Toffoli with extra bits prepared and tested at one."],
    qubit:["H S CZ","Clifford circuits map Pauli operators to Pauli operators by conjugation."],
    real:["H Z CZ","Use $H,$ $Z$ and $CZ.$ Every matrix entry is real."],
    cyclotomic:["H cyclotomic_Rk CZ","At $k=3$ the phase gate is $T$, at $k=4$ it is $√T$. Proofs in $Π_k$ use the scalar $ζ_k$, $V=√X$, direct sums and auxiliary blocks."],
    ct:["H T CZ","Two $T$ gates give $S$. A $Π_3$ proof may use the scalar $ζ_3=e^{iπ/4}$, $V=√X$, direct sums and auxiliary blocks."],
    cnot:["cnot_X T cnot_CX","Use $X,$ $CX$ and $T$ to permute bit strings and change their phases."],
    cxr:["cnot_CX Rk","Use $CX$ and a phase rotation $R_{k}$ at a fixed level $k≥2.$"],
    cs:["H S CS ω","Use $H,$ $S,$ $CS$ and a separate overall phase $ω=e^{iπ/4}.$"],
    bscs:["ωH S CS i","Here $ω=e^{iπ/4}$ occurs in $ωH$. The scalar $i$ is available separately."],
    realch:["H Z CZ CH","Add a controlled Hadamard to $H,$ $Z$ and $CZ.$"],
    tofhad:["H Z CZ CCZ","Use $H,$ $Z,$ $CZ$ and $CCZ.$ Hadamards on the target turn $CCZ$ into Toffoli."],
    integral:["cnot_X cnot_CX integral_CCX K","Use $X,$ $CX,$ $CCX$ and the paired Hadamard $K=H⊗H.$"],
    fullreal:["H Z CZ CCZ CH","Add $CH$ and $CCZ$ to the Real Clifford gates $H,$ $Z$ and $CZ.$"],
    imaginary:["F Z CZ CCZ","Use $F=frac{H+iI}{√2}$ together with $Z,CZ,CCZ$."],
    gaussian:["ωH S CZ CCZ","The phase $ω=e^{iπ/4}$ is part of $ωH$. Proofs in $Π_2$ use $i$, $V=√X$ and direct sums without auxiliary blocks."],
    superg:["H S CZ CCZ","Add $CCZ$ to the Clifford gates $H,$ $S$ and $CZ.$ It changes the sign of $|111⟩$ alone."],
    exactqc:["H cnot_CX P(θ) eiθ","Use phase gates and global phases at any real angle $θ$ together with $H$ and $CX$."],
    projectiveqc:["H cnot_CX projectiveqc_P(θ)","Use $H,$ $CX$ and $P(θ).$ Ignore a phase shared by every amplitude."],
    cqc:["H eiθ C(U)","Use one qubit to switch a whole circuit on or off, even when that qubit is in a superposition."],
    hqc:["H ±X ±Z −1 Power ⊙","Take fractional powers of a whole circuit or use one circuit to control another."],
    isometries:["U |0⟩","Add fresh qubits in $|0⟩$ and keep all output wires."],
    ancillak:["U |0⟩ ⟨0|","Prepare a temporary qubit in $|0⟩$ and return it to $|0⟩$ before release."],
    aqcclean:["H eiθ |0⟩ Control ⟨0|","Control circuits with equally many inputs and outputs. Return temporary qubits to $|0⟩.$"],
    channelk:["U |0⟩ Discard","Model noise or lost information by letting qubits interact and then discarding some outputs."],
    comfort:["cnot_CX H √2 comfort_Prepare comfort_Test","Use $CX,$ $H$ and the scalar $√2$ with preparation and postselection of $|1⟩.$"],
    allzx:["Z(α) X(α) H Bend","Connect phase-labelled spiders and Hadamards to represent linear maps, including scalars."],
    rigv:["√X C(V) rigv_Controls","Use $V=HSH$ and nested controls. Applying $V$ twice gives $X.$"],
    pureqml:["if° Pair","Write an if–else expression that can run both branches in superposition without measuring the control."],
    rigcontrol:["C₀ C₁ Flip","Choose whether the zero branch or the one branch runs a given operation."],
    rigmodal:["rigmodal_X J rigmodal_Control","Transform binary vectors using invertible matrices over $𝔽_{2},$ where $1+1=0.$"],
    affine0:["affine0_X affine0_CX M(a)","Use shifts, controlled addition and nonzero scaling modulo a prime $p.$"],
    affine:["Affine affine_ω affine_Z affine_S affine_T","In prime dimension $p$, add polynomial phases to affine permutations. $S$ requires odd $p$ and $T$ requires $p≥5$."],
    qutrit:["ω12 qutrit_H qutrit_S SUM","On three-level wires, use Blake’s gates $ω_{12},$ $H,$ $S$ and $SUM.$"],
    prime:["−ω prime_H prime_S prime_CZ","On wires of odd prime dimension $p,$ use $−ω,$ $H,$ $S$ and $CZ,$ with $ω=e^{2πi/p}.$"],
    polycontrol:["Hr eiθ Ck(U)","On $d$ levels, choose which control value activates a gate. Here $d≥2.$"],
    cvpassiveminimal:["Split cvpassiveminimal_Phase","Split and recombine paths to see a single photon interfere with itself while keeping its polarisation fixed."],
    cvvacuum:["Split cvpassiveminimal_Phase W pbscontrol_Flip PBS Vacuum Select","Route light by polarisation, leave some inputs empty and keep only runs where chosen outputs stay empty."],
    cvfinitephoton:["Split cvpassiveminimal_Phase Source Detect","Prepare and detect finite combinations of photon counts while leaving the other ports free to carry any number of photons."],
    cvqpath:["Weight SplitPath Merge Count","Path describes mode transformations. QPath also tracks photon counts."],
    cvgaussian:["cvgaussian_Vacuum Displace Squeeze","Gaussian ZX describes Gaussian processes on bosonic modes up to nonzero scalar multiples."],
    cvlagrangian:["Wire Spider Shift","Diagrams represent affine Lagrangian relations between phase spaces, including the empty relation."],
    cvdiscard:["Connect cvdiscard_Discard","Adding discard to symplectic diagrams gives affine coisotropic relations between phase spaces."],
    cvzwlifting:["cvzwlifting_Prepare cvzwlifting_Detect Cutoff","Describe optical processes on photon-number states using diagrams that allow arbitrarily many photons."],
    pbscontrol:["PBS pbscontrol_Flip SWAP Gate Feedback","Use a photon’s polarisation to choose the path it takes through a set of gates."],
    colouredpbs:["Colour PBS Label Feedback","Follow each polarisation through a network and combine the gate labels encountered along its route in order."],
  };

  const x=[['0','1'],['1','0']],h=[['1','1'],['1','−1']];
  const matrices={
    H:h,'ωH':h,Hr:h,cnot_X:x,rigmodal_X:x,'±X':x,pbscontrol_Flip:x,
    cnot_CX:[['1','0','0','0'],['0','1','0','0'],['0','0','0','1'],['0','0','1','0']],
    K:[['1','1','1','1'],['1','−1','1','−1'],['1','1','−1','−1'],['1','−1','−1','1']],
    '√X':[['1+i','1−i'],['1−i','1+i']],J:[['1','1'],['1','0']]
  };
  // Autocomplete reads every name. Typeset only the entries opened by a visitor.
  const gateCache=new Map();
  function gate(id){
    if(gateCache.has(id))return gateCache.get(id);
    const [symbol,name,description,equation,aliases=[]]=operations[id];
    const {row,line}=synthesisGuide;
    const key=id==='SplitPath'?'Split':id.split('_').pop();
    function explain(){
      if(!equation)return line(description);
      const matrix=matrices[id];
      const display=matrix?'<math class="sy-formula">'+row(equation.slice(1,-'[matrix]$'.length))+
        paperMath.matrix(matrix)+'</math>':line(equation);
      return line(description)+'<div class="gl-equation">'+display+'</div>';
    }
    let label,detail;
    const operation={key,name,aliases,get label(){return label??=line(symbol)},get detail(){return detail??=explain()}};
    gateCache.set(id,operation);
    return operation;
  }

  // Distinguish the group of an exact synthesis problem with workspace
  // from the circuit equations for a fixed number of wires.
  const unitary='A unitary matrix $U$ is square and satisfies $U†U=I$, with $U†$ its conjugate transpose and $I$ the identity.';
  const orthogonal='A real orthogonal matrix $A$ satisfies $A^{T}A=I$, where $T$ denotes transpose and $I$ is the identity.';
  const dyadic='Here $𝔻=ℤ[1/2]$ consists of fractions $a/2^k$ for integers $a$ and $k≥0$.';
  const characterisations={
    ct:['U_n(𝔻[ω])','Entries lie in $𝔻[ω]=ℤ[1/√2,i]$, the polynomials in $ω=e^{iπ/4}$ with dyadic coefficients.'],
    integral:['O_n(𝔻)','All entries lie in $𝔻$. Without ancillas on three qubits the base gates generate the finite reflection group $W(E_8)$.'],
    tofhad:['L_n','One common factor $(√2)^q$ makes every entry integral, for some integer $q≥0$.'],
    fullreal:['O_n(𝔻[√2])','Each entry is $a+b√2$ with $a,b∈𝔻$.'],
    imaginary:['U_n(𝔻[i√2])','Each entry is $a+bi√2$ with $a,b∈𝔻$ and $i^2=−1$.'],
    gaussian:['U_n(𝔻[i])','Each entry is $a+bi$ with $a,b∈𝔻$ and $i^2=−1$.'],
    superg:['⟨ω I_n⟩ U_n(𝔻[i])','Multiply a unitary with entries $a+bi$ for $a,b∈𝔻$ by a common power of $ω=e^{iπ/4}$. Equivalently, one common factor $(√2)^q$ makes every entry a Gaussian integer in $ℤ[i]$, for some integer $q≥0$.']
  };
  const fullQubit=['U_n(ℂ)','Unitary group','All $n×n$ complex unitaries, with $n=2^m$ on $m$ qubits.'];
  const groups={
    exactqc:fullQubit,cqc:fullQubit,hqc:fullQubit,
    projectiveqc:['“PU”_n','Projective unitary group','With $n=2^m$ on $m$ qubits, identify two $n×n$ unitaries $U,V$ exactly when $V=e^{iθ}U$ for real $θ$.'],
    polycontrol:['U_n(ℂ)','Unitary group','All $n×n$ complex unitaries, with $n=d^m$ on $m$ wires of dimension $d$.'],
    cvpassiveminimal:['U_n(ℂ)','Unitary group','All complex $n×n$ transfer matrices that are unitary. A single photon in $n$ modes has $n$ basis states.'],
    rigmodal:['GL(2^m,𝔽_2)','General linear group','On $m$ wires, all invertible $2^m×2^m$ matrices over $𝔽_2$, the field of bits with arithmetic modulo two.'],
    affine0:['“AGL”(m,𝔽_p)','Affine group','On $m$ labels modulo prime $p$, the maps $x↦Ax+b$ with $A$ invertible over the field $𝔽_p$ and $b$ an arbitrary vector over that field.']
  };
  // Give the generated subgroup directly when there is no ring equality
  // asserted here. Do not silently add phases or a topological closure.
  const generated={
    qubit:['Cliff_m','H,S,CZ'],real:['“Real Cliff”_m','H,Z,CZ'],
    cyclotomic:['⟨H,R_k,CZ⟩','H,R_k,CZ'],
    cnot:['⟨X,T,CX⟩','X,T,CX'],cxr:['⟨CX,R_k⟩','CX,R_k'],
    cs:['⟨H,S,CS,ω⟩','H,S,CS,ω'],bscs:['⟨ωH,S,CS,i⟩','ωH,S,CS,i'],
    realch:['⟨H,Z,CZ,CH⟩','H,Z,CZ,CH'],
    qutrit:['Cliff_{m,3}','ω_{12},H,S,SUM', '3'],
    prime:['Cliff_{m,p}','−ω,H,S,CZ','p'],
    affine:['“Phase-affine”','X,CX,M(a),ω,Z,S,T','p']
  };
  const convention={
    qubit:'On any wire $(HS)^3=ωI$ with $ω=e^{iπ/4}$.',
    real:'With $X=HZH$, the sign comes from $(XZ)^2=−I$.',
    cnot:'The product $XTXT$ gives $ωI$ with $ω=e^{iπ/4}$.',
    cyclotomic:'Fix $k≥3$. Each step halves the phase angle.',
    cxr:'Fix $k≥2$. The gate set has no independent bit flip.',
    cs:'Here $ω=e^{iπ/4}$ is a separate scalar.',
    bscs:'Here $ω=e^{iπ/4}$ is attached to $H$. Only $i$ is supplied separately.',
    qutrit:'Use Blake’s Fourier convention and the scalar $ω_{12}=e^{iπ/6}$.',
    prime:'Here $p$ is an odd prime, $ω=e^{2πi/p}$ and equality includes global phase.',
    affine:'For prime $p$, allow nonzero multipliers $a$ and set $ω=e^{2πi/p}$. Linear phases work for all primes. Add $S$ for odd primes and $T$ for $p≥5$.'
  };
  function matrixGroup(id){
    const {formula,line}=synthesisGuide;
    if(Object.hasOwn(characterisations,id)){
      const [symbol,entries]=characterisations[id];
      const real=['integral','tofhad','fullreal'].includes(id);
      const scope='For $m$ qubits, these are exactly the $n×n$ matrices realisable with at most one clean ancilla, where $n=2^m$. The ancilla starts and ends in $|0⟩$.';
      const key=id==='ct'?'syn12120506':'syn190806076';
      const source=familySources.get(id).find(p=>p.key===key);
      return {label:formula(symbol),name:real?'Orthogonal group':'Unitary group',source,
        detail:line([scope,real?orthogonal:unitary,entries,id==='tofhad'?'':dyadic].join(' ').trim())};
    }
    if(Object.hasOwn(groups,id)){
      const [symbol,name,description]=groups[id];
      const note=['rigmodal','affine0'].includes(id)?'':' '+unitary;
      return {label:formula(symbol),name,detail:line(description+note)};
    }
    if(Object.hasOwn(generated,id)){
      const [symbol,signature,d='2']=generated[id];
      const restricted=convention[id]?' '+convention[id]:'';
      const scope='For $m≥1$ wires of dimension $'+d+'$, take every finite product of $'+signature+'$ and their inverses on the allowed wires.'+restricted;
      return {label:formula(symbol),name:'Generated unitary group',
        detail:line(scope+' These are $'+d+'^m×'+d+'^m$ unitaries with exact phases and no extra wires. '+unitary)};
    }
    return null;
  }

  const cache=new Map();
  function get(id){
    if(!Object.hasOwn(families,id))return null;
    if(cache.has(id))return cache.get(id);
    const [keys,definition]=families[id];
    const {line}=synthesisGuide;
    let intro,group;
    const item={gates:keys.split(' ').map(gate),
      get intro(){return intro??=line(definition)},
      get sources(){return familySources.get(id)},
      get group(){return group===undefined?(group=matrixGroup(id)):group}
    };
    cache.set(id,item);
    return item;
  }
  return {get};
})();
