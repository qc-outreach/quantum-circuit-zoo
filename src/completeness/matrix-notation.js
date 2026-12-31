'use strict';
// An index can be a coordinate, a pair number or a phase exponent.
// Resolve it in the presentation before rendering either view.
const matrixNotation=(()=>{
  const math=text=>esc(text).replace(/(\(H ⊗ H\)|\(ω(?:⁻¹)?H\)|\(−1\)|\(ζᵉ\)|exp\(2πi\/r\)|[a-zA-ZωΣλ]′?)\[([^\]]+)\]/gu,
    '<span class="ml-op">$1<sub>[$2]</sub></span>');
  function meaning(s,label){
    const op=label.split('[')[0];
    const indices=label.match(/\[([^\]]+)\]/)?.[1].split(',')||[];
    const [a,b]=indices;
    switch(op){
      case '(−1)':return 'Multiply coordinate '+a+' by −1. All other coordinates keep their signs.';
      case 'F':return 'Use F = (H + iI₂)/√2 on coordinates '+a+' and '+b+'. In this family F² = iH.';
      case '(ωH)':return 'Apply H on coordinates '+a+' and '+b+', then multiply both outputs by ω = exp(iπ/4). Other coordinates stay fixed.';
      case '(ω⁻¹H)':return 'Apply H on coordinates '+a+' and '+b+', then multiply both outputs by exp(−iπ/4). Other coordinates stay fixed.';
      case 'ωIₙ':return 'Global phase. Multiply all n coordinates by ω = exp(iπ/4).';
      case '(H ⊗ H)':return 'Apply H ⊗ H on '+indices.join(', ')+' in this order. Other coordinates stay fixed.';
      case 'X':return 'Transposition. Exchange basis vectors '+a+' and '+b+' and fix all others.';
      case 'H':return 'Apply the Hadamard matrix to the ordered pair of basis vectors '+a+' and '+b+'.';
      case 'D':return s.id==='mlwreath'?'Multiply coordinate '+a+' by exp(2πi/r) and leave all others unchanged.':
        'Change the sign of coordinate '+a+' only. This D is a diagonal matrix. 𝔻 denotes the dyadic ring.';
      case 'K':return s.blocks.includes('G')?'Apply exp(−iπ/4) times the Hadamard matrix on coordinates '+a+' and '+b+'.':
        'Apply H ⊗ H to the four basis vectors '+indices.join(', ')+' in this order.';
      case 'Iₙ⁄₂ ⊗ H':return 'Apply H to each consecutive pair of coordinates, starting with the first two. The dimension must be even.';
      case 'J':return 'J = Iₙ⁄₂ ⊗ H. Apply H to (1, 2), (3, 4), … simultaneously. The dimension must be even.';
      case 'ω':return 'Multiply coordinate '+a+' by ω = exp(iπ/4) and leave all others unchanged.';
      case 'i':return 'Multiply coordinate '+a+' by the imaginary unit i and leave all others unchanged.';
      case 'DD':return 'One generator made of two single-coordinate sign changes.';
      case 'DX':return 'One generator. Exchange two basis vectors, then change the sign of one coordinate.';
      case 'XX':return 'One generator made of two transpositions. Apply the rightmost one first.';
      case 'HH':return 'One generator made of two Hadamard blocks, each acting on a pair of basis vectors. Apply the rightmost one first.';
      case 's':return s.id==='mlcomplex'?'Exchange basis vectors j−1 and j, for 3 ≤ j ≤ n.':
        'Exchange adjacent basis vectors j and j+1. Indexing starts at '+(s.id==='mlwreath'?'0.':'1.');
      case 't':return a?'With ζ = exp(2πi/(de)), send e₁ to ζⁱe₂ and e₂ to ζ⁻ⁱe₁. The exponent i is read modulo de.':
        'Multiply coordinate 1 by exp(2πi/r) and leave all others unchanged.';
      case 'z':return 'Multiply coordinate 1 by ζᵉ, where ζ = exp(2πi/(de)). Used only for d > 1.';
      case 'R':return 'Rotate by θ in the plane of basis vectors j and j+1. Other coordinates stay fixed.';
      case 'P':return 'Phase shifter. P(φ) multiplies the selected mode amplitude by exp(iφ).';
      case 'B':return 'Beam splitter. On adjacent modes B(θ) = cos(θ) I₂ + i sin(θ) X, with X the exchange matrix.';
      case 'swaps':return 'Exchange two modes by permuting wires.';
    }
  }
  function term(s,label){
    const definition=meaning(s,label);
    return definition?'<button type="button" class="mn-term" aria-description="'+esc(definition)+'">'+math(label)+'</button>':math(label);
  }
  const generators=s=>(s.generators||s.gates).split(', ').map(token=>{
    const [label,condition]=token.split(' if ');
    return term(s,label)+(condition?' if '+esc(condition):'');
  }).join(', ');

  // Sections share the same ordered-block convention. Keep scalar phases
  // inside their blocks, even when a circuit paper suppresses global phase.
  const source=(id,page,text)=>ext('https://arxiv.org/pdf/'+id+'#page='+page,esc(text)+' ↗');
  const review='https://github.com/qc-outreach/quantum-circuit-zoo/blob/main/docs/MATRIX-NOTATION.md';
  const expr=text=>'<span class="mn-formula">'+math(text)+'</span>';
  function rows(entries){
    return '<dl>'+entries.map(([key,value])=>'<dt>'+expr(key)+'</dt><dd>'+value+'</dd>').join('')+'</dl>';
  }
  function guide(example){
    return '<details class="mn-guide"><summary>How to read matrix notation</summary>'+
      '<div class="mn-body"><p>In '+math('U[a₁,…,aₘ]')+', the indices label <strong>basis vectors</strong>. '+
      'An <i>m</i>-level gate applies an <span class="mn-nowrap"><i>m</i> × <i>m</i></span> block U to those distinct vectors in the listed order and fixes all others. '+
      'Indices start at 0 or 1, depending on the source.</p>'+
      '<div class="mn-examples"><div class="mn-levels">'+
      '<h3>One level</h3>'+rows([
        ['(−1)[a]','Change the sign of coordinate a.'],
        ['i[a]','Multiply coordinate a by i, where i² = −1.'],
        ['ω[a]','Multiply coordinate a by ω = exp(iπ/4) in the qubit convention.'],
        ['λ[a]','Multiply coordinate a by any phase λ with |λ| = 1.']
      ])+
      '<h3>Two levels</h3>'+rows([
        ['X[a,b]','Exchange basis vectors a and b.'],
        ['H[a,b]','Send the amplitudes (x, y) to (x + y, x − y)/√2.'],
        ['F[a,b]','Apply F = (H + iI₂)/√2 in the imaginary family.'],
        ['(ω⁻¹H)[a,b]','Apply H, then multiply both outputs by ω⁻¹. The Gaussian presentations call this K.'],
        ['(ωH)[a,b]','Apply H, then multiply both outputs by ω.']
      ])+
      '<h3>Three levels</h3>'+rows([
        ['H[a,b,c]','Apply the qutrit Fourier block. Its phase depends on the source, as shown below.']
      ])+
      '<h3>Four levels</h3>'+rows([
        ['(H ⊗ H)[a,b,c,d]','Apply the tensor square of H in the listed order. The dyadic orthogonal presentations call this K.']
      ])+'</div>'+
      '<div class="mn-aside"><figure>'+example+'<figcaption>Counting from 1, this swaps e₁ and e₃ and fixes e₂ and e₄.</figcaption></figure>'+
      '<p><strong>Which coordinate changes?</strong> When D denotes a sign change, '+math('D[a]')+' negates a and '+math('D[b]')+
      ' negates b. In the wreath product, D uses exp(2πi/r) instead.</p>'+
      '<p><strong>Which phase changes?</strong> '+math('ω[a]')+' acts on a alone. The global phase '+expr('ωIₙ')+' multiplies every coordinate by ω.</p>'+
      '<p><strong>Which pairs?</strong> For even n, '+expr('J = Iₙ⁄₂ ⊗ H')+' applies H to consecutive disjoint pairs, starting with the first two.</p>'+
      '</div></div>'+
      '<p class="mn-hint">Hover over, focus or tap a dotted generator in a presentation for its local definition.</p>'+
      furtherBlocks()+
      '<p class="mn-hint">'+source('2612.27300',4,PAPERS.equa.short+' · Fig. 2 and §2.1')+' · '+ext(review,'Full definitions and sources ↗')+'</p>'+
      '</div></details>';
  }

  function furtherBlocks(){
    return '<details class="mn-more"><summary>Other blocks and phase conventions</summary>'+
      '<p>These examples also occur in synthesis. A generating set alone does not give a complete set of relations. '+
      'Write '+expr('ζᵣ = exp(2πi/r)')+'. A phase on a block matters relative to the coordinates outside it.</p>'+
      '<div class="mn-extra">'+rows([
        ['One-level phases','A phase shift by φ uses λ = exp(iφ). Common choices are ζ₃ for qutrits and ζ₈ for qubits. '+
          'The cyclotomic construction over the twelfth roots uses ζ₁₂ and H′ = ζ₈H. '+source('2508.14674',9,'Dinh and Ross, §7.1')],
        ['Two-level phases','On the pair (a, b), T = diag(1, ζ₈) gives '+math('T[a,b]')+' = '+math('ω[b]')+
          '. Other blocks include iX, W = diag(ζ₈, ζ₈⁻¹) and T⁻ᵏ(iH)Tᵏ for integer k. '+source('1212.0506',6,'Giles and Selinger, Eq. 6')],
        ['Determinant one','Let Z = diag(1, −1) and S = diag(1, i). The two-level products XZ, ZX, FZ, ZF and iZ, iX, ωSH, ωHS act within the chosen pair. '+
          source('1908.06076',14,'Amy, Glaudell and Ross, §5')],
        ['Two-mode blocks','The beam splitter B(θ) and the qudit rotation Rₓ<sup>(i,j)</sup>(θ) use cos(θ) I₂ + i sin(θ) X. '+
          'The real rotation '+math('R[j]')+'(θ) sends (x, y) to (x cos θ − y sin θ, x sin θ + y cos θ). '+
          source('2402.17693',5,'Heurtel, Def. 3')+' · '+source('2602.09873',18,'Blake, Def. B.3')],
        ['Qutrit Fourier block','Let Q have entries '+expr('ζ₃')+'<sup>rs</sup> for r, s = 0, 1, 2. '+
          source('2405.08136',5,'Glaudell et al., Def. 3.1')+' use H = −ζ₃² Q/(1 − ζ₃) and the two-level exchange X. '+
          source('2405.08147',3,'Kalra et al., §2.1')+' write H = Q/√(−3) and use X for the three-cycle. Their S and R multiply the third coordinate by ζ₃ and −1, respectively.'],
        ['Four-level blocks','In odd prime dimension p ≥ 5, another construction uses any 4 × 4 unitary of determinant one over ℤ[ζₚ, 1/p]. '+
          'Its rational step uses 4 × 4 orthogonal blocks over ℤ[1/p]. '+source('2612.11384',9,'Deaconu, Props. 3.2 and 5.4')],
        ['p and 2p levels','For prime p ≥ 5, the p-level Hadamard has entries ζₚ<sup>rs</sup>/g with g = ∑<sub>t</sub> ζₚ<sup>t²</sup>, where r, s and t run from 0 to p − 1. '+
          'A flat reflection is I − vv†/p, where v has exactly 2p nonzero entries, each ±1. '+source('2612.11384',7,'Deaconu, Prop. 2.2')],
        ['Any block size','Let A = (a₁, …, aₘ) and let V have columns e<sub>a₁</sub>, …, e<sub>aₘ</sub>. '+
          'Then '+math('U[A]')+' = Iₙ + V(U − Iₘ)V†. The block size m counts the selected coordinates, even if U fixes some of them. '+
          source('1908.06076',6,'Amy, Glaudell and Ross, Def. 3.7')]
      ])+'</div></details>';
  }

  // One floating definition for both catalogues and paper detail pages.
  // Keep the description on the button even when no popup is visible.
  let active,popup,pinned=false,timer;
  const target=e=>e.target.closest?.('.mn-term');
  function close(){
    clearTimeout(timer);
    active?.removeAttribute('data-showing');
    popup?.remove();
    active=popup=null;
    pinned=false;
  }
  function show(button,pin=false){
    clearTimeout(timer);
    if(active!==button){
      close();
      active=button;
      popup=document.createElement('div');
      popup.className='mn-tip';
      popup.setAttribute('role','tooltip');
      // A tooltip's computed name can omit variables inside MathML in Chromium.
      const description=button.getAttribute('aria-description');
      popup.setAttribute('aria-label',description);
      popup.innerHTML=zooMath.html(description);
      document.body.append(popup);
      button.setAttribute('data-showing','');
      const box=button.getBoundingClientRect(),width=popup.offsetWidth,height=popup.offsetHeight;
      const left=Math.max(10,Math.min(box.left+(box.width-width)/2,document.documentElement.clientWidth-width-10));
      const top=box.top>=height+16?box.top-height-6:box.bottom+6;
      popup.style.left=left+'px';
      popup.style.top=Math.max(6,Math.min(top,window.innerHeight-height-6))+'px';
    }
    pinned=pin||pinned;
  }
  if(typeof document!=='undefined'&&document.addEventListener&&typeof window!=='undefined'&&window.addEventListener){
    document.addEventListener('pointerover',e=>{
      if(e.pointerType==='touch'||pinned)return;
      if(popup&&e.target===popup)clearTimeout(timer);
      const button=target(e);
      if(button)show(button);
    });
    document.addEventListener('pointerout',e=>{
      if(active&&!pinned&&(target(e)===active||e.target===popup)){
        clearTimeout(timer);
        timer=setTimeout(close,160);
      }
    });
    document.addEventListener('focusin',e=>{
      const button=target(e);
      if(button?.matches(':focus-visible')){
        // Tab can scroll the focused row into view before the next paint.
        requestAnimationFrame(()=>{if(button===document.activeElement&&button.matches(':focus-visible'))show(button)});
      }
      else if(active&&active!==button)close();
    });
    document.addEventListener('focusout',e=>{if(active===e.target)close()});
    document.addEventListener('click',e=>{
      const button=target(e);
      if(button&&!(button===active&&pinned))show(button,true);
      else if(e.target!==popup)close();
    });
    document.addEventListener('keydown',e=>{if(active&&e.key==='Escape')close()});
    document.addEventListener('input',close);
    for(const event of ['scroll','resize','hashchange'])window.addEventListener(event,close,{passive:true});
  }
  return {math,guide,generators,term};
})();
