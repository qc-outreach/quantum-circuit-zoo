'use strict';
// Extra direct constructions and proof notes for the discrete qubit branch.
// The explorer uses the live catalogue for the nodes, gates and references.
const gateTree=(()=>{
const ccx='On bits a, b and c, use CS on (a,b) and (a,c), then CS† on (a,b ⊕ c). Compute and undo the parity with CX. As a[b + c − (b ⊕ c)] = 2abc, the net phase is (−1)<sup>abc</sup>. This gives CCZ, hence CCX by conjugation with H on the target.';
const csT='Apply T to a and b, compute a ⊕ b with CX, apply T† to the parity and undo CX. Since a + b − (a ⊕ b) = 2ab, the phase is ω<sup>2ab</sup> = i<sup>ab</sup>. This implements CS exactly.';
const conj='Conjugating the target by H exchanges X with Z, CX with CZ and CCX with CCZ.';
const ch='Put B = SHTHS†, with matrix multiplication read right to left. Since BZB† = H, conjugating the target of CZ by B gives CH.';
const scaled='Write W = ωH. The phases cancel in WZW† = X and in the controlled versions. Also W² = iI, so multiplying W⊗W by −i gives H⊗H.';
const arrows={
 'affine0-rev':['CCX','Add a second control to X. The old generators X and CX remain available. On three or more bits, the product of two input bits gives a nonlinear term.'],
 'affine0-real':['H','HZH = X and HXH = Z. Conjugating the target by H also exchanges CX and CZ. Thus {X, CX, H} and {H, Z, CZ} generate the same operators.'],
 'affine0-cnot':['T','Add T = diag(1, ω) to X and CX. The result is the CNOT-dihedral family at phase level three. A presentation with a separate scalar ω generates the same operators on positive widths because XTXT = ωI.','After separating out diagonal phases, Amy, Chen and Ross use Lafont’s affine normal form. Its uniqueness lets them identify the affine parts of any two equivalent circuits.',['Amy, Chen & Ross · Lemmas 5.4 and 6.3','1701.00140',10]],
 'rev-tofhad':['H','This adds the single-wire Hadamard to X, CX and CCX. '+conj],
 'real-tofhad':['CCX',conj+' Thus X and CX were already present. Adding CCX gives the same generators as adding H to reversible circuits.'],
 'real-qubit':['S','S² = Z. With S available, the generator Z can be omitted from {H, Z, CZ, S}. The scalar (HS)³ = ωI is also available.'],
 'real-realch':['CH','Add the gate that applies H to a target when the control is 1. The existing H, Z and CZ form the real Clifford part.'],
 'tofhad-cs':['S, CS','H and S give ωI and CS² gives CZ. Conversely, the larger family implements the old X-type gates. '+ccx],
 'qubit-cs':['CS','CS² = CZ and (HS)³ = ωI. Consequently, adjoining CS to {H, S, CZ} gives the ordinary-H family with the eighth-root scalar.'],
 'cs-ct':['T','T² = S, and CS² = CZ. In the reverse direction, '+csT.charAt(0).toLowerCase()+csT.slice(1)],
 'cnot-ct':['H','Conjugating the target of CX by H gives CZ. In the other direction, conjugating CZ gives CX and HT⁴H gives X.'],
 'fullreal-ct':['T','Real contains H and CZ, so adding T gives all the displayed Clifford+T generators. Conversely, T⁴ = Z and T² = S. The parity construction gives CS and then CCZ. For CH, conjugate CZ on its target by B = SHTHS†, since BZB† = H.'],
 'realch-ct':['T','The source family already has H and CZ. The added T supplies S and Z as powers. '+ch],
 'rev-integral':['H⊗H','The new gate applies H on a pair of different wires simultaneously. A single H has irrational entries and cannot be built from these dyadic matrices.'],
 'integral-tofhad':['H','Once an individual H is available, a paired Hadamard can be implemented with two single gates.','On three wires, Amy, Ross and Wesley start with W(E₈). They add CCZ and a controlled H⊗H to present the larger group O(8, ℤ[½]). Only then do they introduce single Hadamards. The correction adds a missing relation in the middle step.',['Amy, Ross & Wesley · §6','2407.11152',13],[PAPERS.equa.short+' · §5.1','2612.27300',13]],
 'tofhad-fullreal':['CH',conj+' Adding CH completes the displayed list of real generators.'],
 'realch-fullreal':['CCZ','CCZ is the missing generator. On three wires CCZ has determinant −1, while every available one- or two-wire real gate, embedded on those three wires, has determinant +1.'],
 'integral-imaginary':['F','F² = iH. Conjugate the target by F² to exchange X-type and Z-type gates. Also F⁴ = −I, so two copies of F² on distinct wires give H⊗H after correcting the sign.'],
 'imaginary-ct':['H, T','H, T and CZ are now present. For the reverse inclusion let B = SHTHS†. Then BZB† = H and F = ωBSB†. '+csT+' '+ccx],
 'integral-gaussian':['ωH, S',scaled+' This proves both changes of generating set, including the paired Hadamard.'],
 'gaussian-bscs':['CS','CS² = CZ. Conjugating its target by ωH and its inverse yields CX. '+ccx.split("hence CCX")[0].replace(/, $/,'.')],
 'gaussian-superg':['ω','A free ωI removes the scale from ωH. In the reverse direction, (HS)³ = ωI, so both ωI and ωH belong to the target family.'],
 'tofhad-superg':['S',conj+' The additional S supplies Z as S². The resulting generators are H, S, CZ and CCZ.'],
 'qubit-superg':['CCZ','The Clifford part already supplies H, S and CZ. Adding CCZ gives the displayed generating set.'],
 'superg-cs':['CS','CS² = CZ and (HS)³ = ωI. To recover the old CCZ, use the following parity identity. '+ccx],
 'bscs-cs':['ω','With a separate ωI, multiply the scaled gate by ω⁻¹ to get H. Conversely, ωI and H give the scaled gate.','Blake first extends the scalar group with ω² = i. The encoding and decoding in Table 3 then transfer completeness, with the stated width restriction.',['Blake · §4.1 and App. I, Lemma 50','2602.09874',69]]
};

function markup(focus,params=hashParams()){
  return familyForest.markup('qubits',params,focus);
}
return {markup,arrows};
})();

function familyTree(focus){
  return familyForest.page('qubits',focus);
}
