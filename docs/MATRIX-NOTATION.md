# A guide to multi-level gates

[Matrix rules](https://qc-outreach.github.io/quantum-circuit-zoo/#rules/matrix) · [Matrix presentations](https://qc-outreach.github.io/quantum-circuit-zoo/#map/matrix)

**What do the indices mean?** In $X_{[1,3]}$ they name two basis vectors. In a four-dimensional space, counting from 1, the gate sends $(x_1,x_2,x_3,x_4)$ to $(x_3,x_2,x_1,x_4)$. A circuit SWAP exchanges wires, which can move many pairs of basis vectors at once.

This review covers the 19 matrix entries and the seven families with matrix generators in the Zoo on 27 December 2026. It matches each generator to its source, including fixed-index variants, products and changes of notation. The final section compares further examples in exact synthesis. There are infinitely many possible blocks. The definition below covers all of them.

## The embedding for any number of levels

Choose an ordered list $A=(a_1,\ldots,a_m)$ of distinct basis indices and an $m\times m$ unitary $U$. Write $V=(e_{a_1}\ \cdots\ e_{a_m})$, with the indicated standard basis vectors as columns. Then

$$
U_{[A]}=I_n+V(U-I_m)V^\dagger .
$$

Read the amplitudes in the order given by $A$, apply $U$, and write the outputs back into the same positions. Every other amplitude stays fixed. The indices can be nonconsecutive. Some sources require them to increase. The number of levels is the block size, even if some of its entries act trivially. Products act on column vectors from right to left.

For a zero-based example, [Amy, Glaudell, Li and Ross, Definition 7](https://arxiv.org/pdf/2305.11305#page=3) insert $H$ on coordinates 0 and 2 of a four-dimensional vector. These are precisely the first and third coordinates. The other two stay fixed.

See also [Amy, Glaudell and Ross, Definition 3.7](https://arxiv.org/pdf/1908.06076#page=6), [Li, Ross and Selinger, Definitions 2.4–2.5](https://arxiv.org/pdf/2106.01175#page=2) and [Bian, Li, van de Wetering et al., EquaCert, §2.1 and Figure 2](https://arxiv.org/pdf/2612.27300#page=4).

## Blocks in the qubit families

Write $\omega=e^{i\pi/4}$, $i^2=-1$ and $\mathbb D=\mathbb Z[1/2]$. Here $D$ denotes a sign change. The ring $\mathbb D$ is the set of dyadic fractions.

**One level.** For a phase $\lambda$, the gate $\lambda_{[a]}=I_n+(\lambda-1)e_ae_a^\dagger$ multiplies coordinate $a$ by $\lambda$. In particular,

$$
D_{[a]}=(-1)_{[a]}=I_n-2e_ae_a^\dagger,\qquad
i_{[a]}=I_n+(i-1)e_ae_a^\dagger,\qquad
\omega_{[a]}=I_n+(\omega-1)e_ae_a^\dagger.
$$

Replacing $a$ by $b$ changes which coordinate receives the phase. The scalar $\omega I_n$ phases every coordinate.

**Two levels.** Insert any of the following blocks on the ordered pair $(a,b)$.

$$
X=\begin{pmatrix}0&1\\1&0\end{pmatrix},\qquad
H=\frac1{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix},\qquad
F=\frac{H+iI_2}{\sqrt2}.
$$

$X$ exchanges the coordinates. Reversing the order leaves $X$ unchanged but gives $H_{[b,a]}=X_{[a,b]}H_{[a,b]}X_{[a,b]}$. The imaginary family uses $F^2=iH$. The Gaussian block $K=\omega^{-1}H$ satisfies $K^\dagger=\omega H=iK$. Hence

$$
(\omega H)_{[a,b]}=i_{[a]}i_{[b]}K_{[a,b]}.
$$

Only the two selected outputs acquire the extra phase. Multiplying the entire embedded matrix by $i$ would also change every spectator coordinate.

**Four levels.** In the dyadic orthogonal presentation, $K$ denotes a different matrix,

$$
K=H\otimes H=\frac12
\begin{pmatrix}
1&1&1&1\\1&-1&1&-1\\1&1&-1&-1\\1&-1&-1&1
\end{pmatrix}.
$$

**All consecutive pairs.** For even $n$, the Zoo writes $J=I_{n/2}\otimes H$. This matrix is a direct sum of $n/2$ copies of $H$. In dimension four, $J=H\oplus H$ mixes the pairs separately, whereas $H\otimes H$ mixes all four coordinates.

### Which generators occur together?

The table follows the Zoo's generator lists. Some presentations include an explicit swap even when a shorter generating set is known. See [EquaCert, Figure 2](https://arxiv.org/pdf/2612.27300#page=4) and [Amy, Glaudell and Ross, §§4–5](https://arxiv.org/pdf/1908.06076#page=7).

| Family | One level | Two levels | Four levels | Whole space |
| --- | --- | --- | --- | --- |
| [Clifford+T](https://qc-outreach.github.io/quantum-circuit-zoo/#fragment/ct) | $\omega$ | $X,H$ | | |
| [Integral](https://qc-outreach.github.io/quantum-circuit-zoo/#fragment/integral) | $-1$ | $X$ | $H\otimes H$ | |
| [Toffoli+H](https://qc-outreach.github.io/quantum-circuit-zoo/#fragment/tofhad) | $-1$ | $X$ | $H\otimes H$ | $J$ |
| [Real](https://qc-outreach.github.io/quantum-circuit-zoo/#fragment/fullreal) | $-1$ | $X,H$ | | |
| [Imaginary](https://qc-outreach.github.io/quantum-circuit-zoo/#fragment/imaginary) | $-1$ | $F$ | | |
| [Gaussian](https://qc-outreach.github.io/quantum-circuit-zoo/#fragment/gaussian) | $i$ | $X,\omega^{-1}H$ | | |
| [Super-Gaussian](https://qc-outreach.github.io/quantum-circuit-zoo/#fragment/superg) | $i$ | $\omega H$ | | $\omega I_n$ |

### Presentations and their index conventions

- [Greylyn, Table 3.1](https://arxiv.org/pdf/1408.6204#page=21) uses $\omega,X,H$ with indices starting at 1. [Bian and Selinger, Definition 2.5 and Figure 1](https://arxiv.org/pdf/2105.14047#page=3) use $i,X,\omega^{-1}H$ with indices starting at 0.
- [Li, Ross and Selinger, Tables 1–2](https://arxiv.org/pdf/2106.01175#page=6) use signs, swaps and $H\otimes H$ with indices starting at 1. The Zoo abbreviates the sign by $D$ and the extra generator in Table 2 by $J$. For (6a), the Zoo writes $R$ for the product of two disjoint four-level Hadamard blocks, a transposition, and the same blocks in reverse order.
- [Fang, Heunen and Kaarsgaard, Definitions 4.4–4.5 and Figure 6](https://arxiv.org/pdf/2506.06835#page=10) use $D,X,H$ with increasing indices starting at 1. [Clément, Definition 3.3 and Remark 3.4](https://www.mathstat.dal.ca/~aclement/Case%20distinction.pdf#page=8) allows either order, starting at 0. [Clément, §4](https://arxiv.org/pdf/2602.06644#page=6) gives both the reverse-index and shortened presentations in the Zoo.
- In [Clément's paired presentation, Proposition 4.6, Definition 4.9 and Figure 8](https://arxiv.org/pdf/2602.06644#page=7), each of $DD,DX,XX,HH$ is one letter. These stand for $D_{[a]}D_{[b]}$, $D_{[a]}X_{[b,c]}$, $X_{[a,b]}X_{[c,d]}$ and $H_{[a,b]}H_{[c,d]}$, respectively. Factors may overlap. The symbols $\Sigma,\Sigma',W_1,W_2$ abbreviate words specified in relations (35)–(37).
- Fixed-index presentations use conjugation. If $P e_a=e_{\pi(a)}$, then $P U_{[A]}P^{-1}=U_{[\pi(A)]}$ with the same ordering. In dimension [four](https://arxiv.org/pdf/2204.02217#page=4) start with $\omega_{[0]},H_{[0,1]}$. In dimensions [three](https://arxiv.org/pdf/2611.40581#page=17) and [eight](https://arxiv.org/pdf/2306.08530#page=3) start with $i_{[0]},K_{[0,1]}$ for Gaussian $K$. Each set also uses adjacent swaps. [Amy, Ross and Wesley, §5.3](https://arxiv.org/pdf/2407.11152#page=10) use $D_{[0]}$, $(H\otimes H)_{[0,1,2,3]}$ and all transpositions at this stage of their reduction.

## Monomial matrices

A monomial unitary permutes basis vectors and assigns a phase to each. In this section $\zeta_r=e^{2\pi i/r}$.

| Presentation | One level | Two levels |
| --- | --- | --- |
| $G(r,1,n)$ with one phase, [§2](https://arxiv.org/pdf/1205.3459#page=4) | $t=(\zeta_r)_{[1]}$ | $s_j=X_{[j,j+1]}$ for $1\le j<n$ |
| [Wreath product, §5.2](https://arxiv.org/pdf/2611.40581#page=15) | $D_{[a]}=(\zeta_r)_{[a]}$ for $0\le a<n$ | $s_j=X_{[j,j+1]}$ for $0\le j<n-1$ |
| $G(de,e,n)$, [Corollary 3.4](https://arxiv.org/pdf/1404.5430#page=13) | $z=(\zeta_{de}^e)_{[1]}$ when $d>1$ | $s_j=X_{[j-1,j]}$ for $3\le j\le n$, and $t_i$ below |

In the wreath product, the Zoo represents the cyclic factor at each coordinate by a phase. This gives a sign change when $r=2$. In the third row, $t_i$ always acts on coordinates 1 and 2. Its index is an exponent modulo $de$. With $\zeta=\zeta_{de}$ the block is

$$
\begin{pmatrix}0&\zeta^{-i}\\\zeta^i&0\end{pmatrix}.
$$

Thus $e_1$ goes to $\zeta^i e_2$ and $e_2$ goes to $\zeta^{-i}e_1$. For $d=1$ omit $z$. See [Neaime, Definitions 3.1 and 3.3](https://arxiv.org/pdf/1810.12053#page=5).

## Rotations, optical modes and qudit levels

[Ghatei, Horn, Köhl and Weiß, Definition 9.1 and Theorem 9.9](https://www.math.uni-kiel.de/algebra/de/ralf-koehl/public/spin-amalgams2016.pdf#page=16) use adjacent planes. The Zoo writes $R_{[j]}(\theta)$ for the real rotation on coordinates $j,j+1$. The optical beam splitter $B(\theta)$ acts on two adjacent mode amplitudes.

$$
R(\theta)=\begin{pmatrix}\cos\theta&-\sin\theta\\\sin\theta&\cos\theta\end{pmatrix},
\qquad B(\theta)=\begin{pmatrix}\cos\theta&i\sin\theta\\i\sin\theta&\cos\theta\end{pmatrix}.
$$

On the single-photon space, $P(\phi)$ phases the selected mode by $e^{i\phi}$. Placing devices in parallel gives a direct sum. [Clément et al., Table 1 and Definition 4](https://arxiv.org/pdf/2204.11787#page=5) keep the paths ordered. [Heurtel, Definitions 1 and 3](https://arxiv.org/pdf/2402.17693#page=5) also allows structural swaps, represented by $X$ on the two modes.

[Blake, Definitions B.1–B.3](https://arxiv.org/pdf/2602.09873#page=18) uses $X(i,j)$ and $H(i,j)$ for the exchange and ordered Hadamard on a single qudit. A scalar phase controlled on value $i$ is a one-level phase. The derived $R_x^{(i,j)}(\theta)$ uses the same block as $B(\theta)$ above. For the recursion, $X(i,i)$ and $H(i,i)$ mean identity by convention.

## Determinant-one variants in restricted Clifford+T synthesis

Let $Z=\mathrm{diag}(1,-1)$ and $S=\mathrm{diag}(1,i)$. The [imaginary and Gaussian constructions of Amy, Glaudell and Ross, pp. 14–16](https://arxiv.org/pdf/1908.06076#page=14) use the following two-level blocks.

| Family | Blocks of determinant one |
| --- | --- |
| Imaginary | $XZ,\ ZX,\ FZ,\ ZF$ |
| Gaussian | $iZ,\ iX,\ \omega SH,\ \omega HS$ |

Each product is evaluated inside the selected pair. For example, $(FZ)_{[a,b]}$ negates the second input and then applies $F$ to the pair.

## Further blocks in exact synthesis

A synthesis theorem explains how to express a target matrix as a product of gates. A complete presentation also gives relations that derive every equality between such products. The examples below document the blocks used in synthesis. Write $\zeta_r=e^{2\pi i/r}$ throughout.

### Qubit phases and two-level blocks

[Giles and Selinger, §4, pp. 3–4, Lemma 6](https://arxiv.org/pdf/1212.0506#page=3) use the one-level phase $\omega=\zeta_8$ and two-level copies of $X$, $H$ and $T=\mathrm{diag}(1,\omega)$. In particular, $T_{[a,b]}=\omega_{[b]}$.

For a target of determinant one, their [ancilla-free construction, p. 6, Lemma 7, Eq. (6)](https://arxiv.org/pdf/1212.0506#page=6) uses three types of two-level block, each of determinant one. With $s$ an integer taken modulo eight, these are

$$
iX,\qquad T^{-s}(iH)T^s,\qquad W=\mathrm{diag}(\omega,\omega^{-1}).
$$

The factor $i$ multiplies only the chosen block. For example, $(iX)_{[a,b]}$ sends $e_a$ to $i e_b$ and $e_b$ to $i e_a$ while fixing every other basis vector.

[Dinh and Ross, §7, PDF pp. 9–11, Theorem 7.6](https://arxiv.org/pdf/2508.14674#page=9) generate the unitaries over $\mathbb Z[1/2,\zeta_{12}]$ with one-level $\zeta_{12}$ and two-level $X$ and $H'$. The phase in $H'$ puts its entries in this ring.

$$
H'=\zeta_8 H=\frac{1+i}{2}\begin{pmatrix}1&1\\1&-1\end{pmatrix}.
$$

### Qutrit shifts, swaps and Fourier phases

Here $\omega=\zeta_3$, $\zeta=\zeta_9$ and $F=(\omega^{rs})_{r,s=0}^{2}$ is the unnormalised Fourier matrix. Both papers use the qutrit shift $X\lvert x\rangle=\lvert x+1\bmod 3\rangle$ and $S=\mathrm{diag}(1,1,\omega)$. The symbols $X$, $H$ and $T$ depend on the construction.

[Glaudell, Ross, van de Wetering and Yeh, Definitions 2.3 and 3.1–3.3, pp. 46 and 48](https://arxiv.org/pdf/2405.08136#page=5) use one-level $-1$ and $\omega$, a two-level transposition $X_{[a,b]}$, and a three-level block $H_{[a,b,c]}$ with

$$
H=\frac{-\omega^2}{1-\omega}F=\frac{i}{\sqrt3}F.
$$

Their [single-qutrit circuit gates, p. 45](https://arxiv.org/pdf/2405.08136#page=2) use $X$ for the cyclic shift and display a different prefactor for $H$, namely $-\omega^2/\sqrt{-3}$. They set $T_k=\mathrm{diag}(1,\zeta_{3^k},\zeta_{3^k}^2)$ and call $T_2$ the qutrit $T$ gate. A phase multiplying a block becomes a relative phase when other coordinates are fixed.

[Kalra, Saikia, Valluri, Winnick and Yard, Definitions 2.1–2.3 and Notation 2.4, pp. 3–4](https://arxiv.org/pdf/2405.08147#page=3) use $H=F/\sqrt{-3}$, $T=\mathrm{diag}(1,\zeta,\zeta^{-1})$ and $R=\mathrm{diag}(1,1,-1)$. In their two diagonal families the brackets contain **exponents**.

$$
\mathcal D_{[a,b,c]}=\mathrm{diag}(\zeta^a,\zeta^b,\zeta^c),
\qquad R_{[a,b,c]}=\mathrm{diag}((-1)^a,(-1)^b,(-1)^c).
$$

Their [Remark 3.3 and Lemma 3.10, pp. 6 and 9](https://arxiv.org/pdf/2405.08147#page=6) distinguish the three-level shift $X$ from a separate two-level swap. On an ordered triple, $S$ and $R$ are simply one-level phases $\omega$ and $-1$ on its last coordinate.

### Prime dimensions and rational rotations

[Deaconu, §2, pp. 6–7, Proposition 2.2](https://arxiv.org/pdf/2612.11384#page=6) writes $V[P]$ for a block on an ordered list $P$ of computational basis states. For prime $p\ge5$ on at least two qudits, the construction includes two different block sizes.

- The $p$-level Hadamard has entries $H_{xy}=\zeta_p^{xy}/g$ for $x,y\in\mathbb F_p$, where $g=\sum_{t\in\mathbb F_p}\zeta_p^{t^2}$ and $|g|^2=p$.
- A flat reflection acts on $2p$ levels. Its matrix is $I-vv^\dagger/p$ for a vector $v$ with exactly $2p$ nonzero entries, each $1$ or $-1$.

For $A=\mathbb Z[1/p]$ and $L\ge 2p+3$, [Propositions 5.4–5.5, pp. 14–15](https://arxiv.org/pdf/2612.11384#page=14) generate $\mathrm O_L(A)$ using signed permutations, flat reflections and four-level rotations. Identify the four selected real coordinates with a quaternion $x$. The rotation sends $x$ to $qxr/p$, where $q,r$ have integer coefficients and $q\bar q=r\bar r=p$.

[Proposition 3.2](https://arxiv.org/pdf/2612.11384#page=9) uses arbitrary four-level special unitary blocks over $\mathbb Z[\zeta_p,1/p]$. More generally, [Proposition 6.4, p. 23](https://arxiv.org/pdf/2612.11384#page=23) shows that copies of $\mathrm{SU}_4(B)$ generate $\mathrm{SU}_m(B)$ for every $m\ge4$, where $B=\mathbb Z[\zeta_d,1/M]$, $d\ge5$, $M\ge1$ and every prime divisor of $d$ divides $M$.
