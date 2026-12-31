'use strict';
const synthesisGuide=(()=>{
  // Use native MathML with the Zoo's local math font. Catalogue text and search
  // terms stay plain. Only formula runs, never whole sentences, use math glyphs.
  const powers='⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵏᵐᵃʷ',indices='₀₁₂₃₄₅₆₇₈₉ᵢⱼ';
  const unpack=(run,from,to)=>[...run].map(c=>to[from.indexOf(c)]).join('');
  function normalize(s){
    return s.replace(/<sup>(.*?)<\/sup>/g,'^{$1}').replace(/<sub>(.*?)<\/sub>/g,'_{$1}')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵏᵐᵃʷ]+/g,r=>`^{${unpack(r,powers,'0123456789+−nkmaw')}}`)
      .replace(/[₀₁₂₃₄₅₆₇₈₉ᵢⱼ]+/g,r=>`_{${unpack(r,indices,'0123456789ij')}}`);
  }
  // These are the only constructs used in the formula strings below and in
  // the results: identifiers, numbers, operators, indices, powers and roots.
  function row(raw){
    const tokens=normalize(raw).match(/“[^”]*”|[xpn]\u0302|frac(?=\{)|polylog|poly|arcsin|arccos|arctan|diag|Cliff|CNOT|SWAP|SUM|CCX|CCZ|CX|CZ|CH|CS|NK|LO|SO|SU|GL|SL|Sp|Sq|Tr|log|det|exp|nnz|max|min|sin|cosh?|tanh?|haf|per|\d+(?:\.\d+)?|[^\s]/gu)||[];
    let i=0;
    // A ket is one atom, including when the whole state is raised to a power.
    // Its fences must not stretch to match adjacent indices or fractions.
    const fence=c=>'<mo stretchy="false" lspace="0" rspace="0">'+c+'</mo>';
    function atom(){
      const t=tokens[i++];
      if((t==='min'||t==='max')&&tokens[i]==='{'){
        i++;
        return '<mrow><mi>'+t+'</mi><mo>{</mo>'+group('}')+'<mo>}</mo></mrow>';
      }
      if(t.startsWith('“'))return '<mtext>'+esc(t.slice(1,-1))+'</mtext>';
      if(t.endsWith('\u0302'))return '<mover accent="true"><mi>'+esc(t[0])+'</mi><mo>^</mo></mover>';
      if(t==='{')return group('}');
      if(t==='frac')return '<mfrac>'+atom()+atom()+'</mfrac>';
      if(t==='/')return fence(t);
      if(t==='|'&&tokens.includes('⟩',i))
        return '<mrow class="sy-ket">'+fence('|')+group('⟩')+fence('⟩')+'</mrow>';
      if(t==='⟨'&&tokens.includes('|',i))
        return '<mrow>'+fence('⟨')+group('|')+fence('|')+'</mrow>';
      if(t==='|')return fence(t);
      // Punctuation and standalone circuit symbols need no operator spacing.
      // Keep the usual spacing for binary operators such as a ⊕ b.
      if(t==='′'||t==='.'||t==='…'||(tokens.length===1&&['●','○','⊕'].includes(t)))
        return '<mo lspace="0" rspace="0">'+t+'</mo>';
      if(['log','det'].includes(t)&&tokens[i]!=='('&&!['_','^'].includes(tokens[i]))
        return '<mrow><mi>'+t+'</mi><mspace width=".16em"/></mrow>';
      if(t==='√'){
        const compound=tokens[i]==='(';
        if(compound)i++;
        return '<msqrt>'+(compound?group(')'):atom())+'</msqrt>';
      }
      if(t==='('&&tokens.includes(')',i))return '<mrow><mo>(</mo>'+group(')')+'<mo>)</mo></mrow>';
      if(/^\d/.test(t))return `<mn>${t}</mn>`;
      if(/^\p{L}/u.test(t))return `<mi>${esc(t)}</mi>`;
      return `<mo>${esc(t)}</mo>`;
    }
    function group(end){
      let out='';
      while(i<tokens.length&&tokens[i]!==end){
        const base=atom();
        if(out&&base.startsWith('<mrow class="sy-ket">'))out+='<mspace width=".1em"/>';
        let lower='',upper='';
        while(tokens[i]==='†'||(i+1<tokens.length&&['^','_'].includes(tokens[i]))){
          const mark=tokens[i++];
          if(mark==='_')lower=atom();
          else upper=mark==='†'?'<mo>†</mo>':atom();
        }
        const tag=lower&&upper?'msubsup':lower?'msub':upper?'msup':'';
        out+=tag?`<${tag}>${base}${lower}${upper}</${tag}>`:base;
      }
      if(end&&tokens[i]===end)i++;
      return '<mrow>'+out+'</mrow>';
    }
    return group();
  }
  function formula(raw){
    return `<math class="sy-formula">${row(raw)}</math>`;
  }
  const cache=new Map();
  // Include balanced parentheses in a complexity bound, up to four levels.
  let parens='\\([^()]*\\)';
  for(let n=0;n<3;n++)parens='\\((?:[^()]|'+parens+')*\\)';
  // Keep the gate, its input, and the output in a single mathematical run.
  const ket='[|][^|⟩]{1,14}⟩';
  const action='(?:[TDΘ](?:<sub>[^<]+</sub>)?)?'+ket+
    ' *(?:=|↦) *(?:ζ(?:<sub>[^<]+</sub>)?<sup>[^<]+</sup>)?'+ket;
  const runs=new RegExp([
    action,
    '(?:[OΘÕo]|log[₀-₉]*|SU|SO|GL|U|exp|diag|max|min|√)(?:<su[bp]>[^<]+</su[bp]>)*'+parens,
    '‖[^‖]+‖(?:<sub>[^<]+</sub>)?','[ℤℚ]\\[[^\\]]+\\]','[⌈⌊][^⌉⌋]+[⌉⌋]',ket+'(?:<sup>[^<]+</sup>)?',
    '(?:[A-Za-z0-9ζμωΘ]|\\(√[25]\\))(?:<su[bp]>[^<]+</su[bp]>)+['+powers+']*',
    '(?:log|[A-Za-z0-9ζμωΘ𝔽])['+powers+indices+']+','√[25NT]','det U',
    '(?<![\\p{L}\\d])[ndkmprNLKMtℓw] *(?:≥|≤|=|>|<) *[0-9]+(?![\\d.]*\\d|<su|['+powers+indices+'])',
    '(?<![\\p{L}\\d])[εζμωθκℓ](?!\\p{L})'
  ].join('|'),'gu');
  const plain=s=>esc(s).replace(/&lt;(\/?su[bp])&gt;/g,'<$1>');
  function prose(text){
    if(cache.has(text))return cache.get(text);
    let at=0,html='';
    for(const m of text.matchAll(runs)){
      html+=plain(text.slice(at,m.index))+formula(m[0]);
      at=m.index+m[0].length;
    }
    html+=plain(text.slice(at));
    cache.set(text,html);
    return html;
  }
  function line(s){
    // Keep trailing punctuation with the inline formula on narrow screens.
    s=s.replace(/\$([^$]+)\$([.,])/g,(_,expr,mark)=>'$'+expr+mark+'$');
    return s.split('$').map((part,i)=>i%2?formula(part):esc(part)).join('');
  }
  // Sources are the primary papers linked in the corresponding results.
  // Distinguish the generated group, the clean-workspace extension and the
  // objects a circuit constructs. None of these denotes a topological closure.
  function definitions(slug,rows,dim){
    const covers=d=>(!dim||dim==='all'||dim===d)&&rows.some(r=>(r.gates instanceof Map?r.gates.get(slug):r.dims)?.includes(d));
    const binary=covers('qubit'),higher=covers('qudit'),ternary=covers('qutrit');
    const parts=(...items)=>items.filter(Boolean).join(' ');
    // Display long definitions on their own line. On narrow screens the two
    // equalities wrap independently, never in the middle of a matrix.
    function gate(a){
      if(!Array.isArray(a))return line(a);
      const [intro,...equations]=a;
      return line(intro)+'<span class="sy-equation">'+equations.map(formula).join('')+'</span>';
    }
    const facts=(...rows)=>'<dl class="sy-defs">'+rows.filter(Boolean).map(([name,value])=>
      '<div><dt>'+line(name)+'</dt><dd>'+gate(value)+'</dd></div>').join('')+'</dl>';
    const pair=(a,b,first='Gate set',second='Unitary group')=>facts([first,a],[second,b]);
    const root='Write $ζ_{m}=e^{2πi/m}$.';
    const normalizer='Conjugating a Pauli product by a Clifford gives another Pauli product up to phase.';
    switch(slug){
      // Hostens, Dehaene & De Moor, quant-ph/0408190, §§II–IV.
      case 'clifford':
        return facts(
          binary&&['Qubit gates','Hadamard $H=(X+Z)/√2$, phase $S=diag(1,i)$ and controlled $X$ (CX).'],
          (ternary||higher)&&['Qudit gates','Shift $X$, clock $Z$, Fourier, quadratic phase and SUM. Each wire has $d$ levels.'],
          (ternary||higher)&&['Modulo $d$',['', 'X|j⟩=|j+1⟩', 'Z|j⟩=e^{2πij/d}|j⟩', 'SUM|a,b⟩=|a,a+b⟩']],
          ['Clifford test','Conjugate each single-wire $X$ and $Z$ by the target. It is Clifford exactly when every image is a Pauli product up to phase.'],
          binary&&['Example','Hadamard swaps the two Pauli generators, $HXH=Z$ and $HZH=X$.']);
      // Carette et al., 2602.16927, Theorem 2, Definition 15 and p. 32.
      case 'pik':
        return facts(
          ['Program model','Πₖ permits direct sums, tensor products and permutations. Its generators include a scalar of order $2^k$ and a fixed square root of $X$.'],
          ['Cost','The Fourier transform estimates count Πₖ terms with the indicated phases available at level $k$. They do not measure T-count.'],
          ['Precision','For the QFT, $k≥3$ provides a Hadamard. A controlled phase of angle $2π/2^d$ is native for $2≤d≤k$.']);
      // Giles & Selinger, 1212.0506, Theorem 1 and Corollary 2.
      case 'clifford-t':
        return facts(
          ['Gate set','Hadamard $H$, controlled $X$ and $T=diag(1,e^{iπ/4})$. The phase gate is $S=T²$.'],
          ['Entry test','Every entry of $U$ must lie in $ℤ[1/√2,i]$. You can form these numbers from integers, $1/√2$ and $i$ using addition, subtraction and multiplication.'],
          ['1 clean ancilla','The entry test alone decides exact synthesis for any number of qubits.'],
          ['0 ancillas','Also check $det U$. It must be an eighth, fourth or second root of unity for $n=1,2,3$ respectively, and equal $1$ for $n≥4$.'],
          ['Example','Hadamard needs no T gates, so $t=0$. Its Bloch rotation has integer entries, so $k=0$. Its own entries are $±1/√2$, so $κ=1$ works.']);
      // Glaudell, Ross & Taylor, 2001.05997, Eq. (1) and Theorem 4.15.
      case 'optics':
        return pair('Variable beam splitters on neighbouring modes and single-mode phase shifts.',
          'A passive interferometer acts by $U(N)$ on the mode amplitudes. Here $N$ counts modes, independent of the photon number.');
      case 'matchgate':
        return pair('A nearest-neighbour matchgate acts separately on even and odd parity. Its two unitary blocks have equal determinant.',
          'A computational basis state evolves to a pure fermionic Gaussian state of the same parity. The input may be chosen to match the target.', 'Gate set','State family');
      case 'inverse-free':
        return pair('A fixed universal one-qubit gate set. Only the supplied gates may appear in the output.',
          'Its products are dense in $SU(2)$. Inverses need not be available as gates.');
      case 'clifford-cs':
        return pair('Clifford gates generated by $H$, $S$ and $CZ$, together with controlled S, $CS=diag(1,1,1,i)$.',
          'For two qubits, a $4×4$ unitary $U$ is representable exactly when $(√2)^m U$ has Gaussian integer entries for some integer $m≥0$. A Gaussian integer has the form $a+bi$ with integers $a,b$.');
      // Ross, 1409.4355, Proposition 7.
      case 'clifford-v':
        return pair('Use $H=(X+Z)/√2$, $S=diag(1,i)$ and $V_{P}=(I+2iP)/√5$ with their inverses, for $P=X,Y,Z$. Only the $V$ gates contribute to the V-count.',
          'A single-qubit unitary $U$ belongs to the group exactly when $det U$ is a fourth root of unity and $(√5)ᵏ(√2)^{ℓ}U$ has Gaussian integer entries for some integer $k≥0$ and $ℓ=0,1,2$.');
      // 2311.07741 §1, 2405.08136 §2 and 2612.11384 Theorems 1.1–1.2.
      case 'cyclotomic':{
        const odd=higher||ternary;
        const three=ternary&&!higher;
        const p=three?'$p=3$':'an odd prime $p$';
        const qubits=binary&&'Qubits use $H′=ζ₈H$, $CX$ and $P_{m}=diag(1,ζ_{m})$ for $4∣m$ and $m≥8$. '+root;
        const gates=odd?[
          parts(qubits,'For '+p+' and $k≥2$, use the Clifford gates together with'),
          three?'T_{3,k}=diag(1,ζ,ζ²),':'T_{p,k}=diag(1,ζ,…,ζ^{p−1}),',
          three?'ζ=exp(frac{2πi}{3ᵏ}).':'ζ=exp(frac{2πi}{pᵏ}).'
        ]:qubits;
        return pair(gates,
          parts(binary&&'On qubits, $⟨H′,CX,P_{m}⟩$ is a subgroup of $U(2ⁿ)$ with entries in $ℤ[1/2,ζ_{m}]$. The converse depends on $m$ and the workspace.',
            three?'Take Clifford scalars $λ$ satisfying $λ⁶=1$. With one clean ancilla we get exactly the matrices in $U(3ⁿ)$ with entries in $ℤ[1/3,ζ]$.':
            odd&&'For odd $p$, take Clifford scalars $λ$ satisfying $λ^{2p}=1$. With one clean ancilla we get exactly the matrices in $U(pⁿ)$ with entries in $ℤ[1/p,ζ]$.'));
      }
      // 1908.06076, Corollary 5.11. The exponent is common to all entries.
      case 'toffoli-hadamard':
        return pair('Bit flip $X$, controlled $X$, Toffoli $CCX$ and Hadamard $H=(X+Z)/√2$.',
          'One clean ancilla gives precisely the real orthogonal matrices $U∈O(2ⁿ)$ for which $(√2)ᵏU$ has integer entries for some integer $k≥0$.');
      // Cross et al., 1510.02720, Theorem 1.
      case 'cnot-dihedral':
        return pair('Bit flip $X$, controlled $X$ and $P_{m}=diag(1,ζ_{m})$. '+root,
          'Up to global phase, $|x⟩↦ζ_{m}^{f(x)}|Ax⊕b⟩$. The map $x↦Ax⊕b$ is invertible and affine over $𝔽₂$. The phase polynomial $f$ is a sum of bit parities with coefficients modulo $m$.');
      // Kalra et al., 2405.08147, Definition 2.2 and Theorem 2.
      case 'qutrit-t':
        return pair('Qutrit Cliffords and $T=diag(1,ζ₉,ζ₉⁻¹)$, where $ζ₉=e^{2πi/9}$. '+normalizer,
          'With clean workspace these gates give exactly the matrices in $U(3ⁿ)$ with entries in $ℤ[1/3,ζ₉]$. On one qutrit without ancillas, the group is smaller.');
      case 'qutrit-r':
        return pair('Qutrit Cliffords and the reflection $R=diag(1,1,−1)$. '+normalizer,
          'On one qutrit the group consists of all matrices in $U(3)$ with entries in $ℤ[ζ₃,1/(1−ζ₃)]$, where $ζ₃=e^{2πi/3}$.');
      // 2011.07970 §3 and 2612.11384 §7. The two phase gates are alternatives.
      case 'qudit-t':{
        return pair(parts('Add a diagonal gate $D$ to the qudit Cliffords.',
          higher&&'For primes $p≥5$, the cubic choice is $D|x⟩=ζ_{p}^{x³}|x⟩$.',
          'The linear choice is $D|x⟩=ζ_{s}^{x}|x⟩$ with phase order $s$.',root),
          'Each choice generates $⟨Cliff_{n}(d),D⟩$ on $n$ wires. For an odd prime $d=p$ and a linear phase of order $s=pᵏ$ with $k≥2$, one clean ancilla gives exactly the unitaries with entries in $ℤ[1/p,ζ_{s}]$ in the stated Clifford convention.');
      }
      // Shende et al., quant-ph/0207001, Lemma 7, Theorem 12 and Corollary 13.
      case 'reversible':
        return pair(parts(binary&&'$X$, $CX$ and $CCX$ flip a target bit unconditionally, on one control, or on two controls.',
          (higher||ternary)&&'On dits, the permitted swaps or controlled shifts are specified in each construction.'),
          parts(binary&&'$CX$ alone generates $GL(n,𝔽₂)$. For $n≥4$ the three gates together generate exactly the even permutations of the $2ⁿ$ basis states without extra bits.',
            (higher||ternary)&&'Reversible gates act as permutation matrices on the $dⁿ$ basis states. Ancilla requirements depend on the local dimension.'));
      case 'local':
        return pair('Any single-qubit gate in $U(2)$ and $CX|a,b⟩=|a,a⊕b⟩$.',
          'All of $U(2ⁿ)$, the unitary matrices on $n$ qubits.');
      // Bullock et al., quant-ph/0509161, §§3–6.
      case 'qudit-local':
        return pair('Any single-qudit gate in $U(d)$ and an entangling two-qudit gate. A controlled reflection applies $I−2|v⟩⟨v|$ for a unit vector $v$ when its control has a specified value.',
          'All of $U(dⁿ)$ on $n$ qudits. State preparation specifies only the image of $|0⟩^{⊗n}$.');
      case 'qudit-shift':
        return pair('The controlled shift $C₀X$ adds one modulo $d$ to the target when the control is zero. The quantum library also uses the Fourier gate $F_{ab}=e^{2πiab/d}/√d$.',
          'Shifts alone generate permutations. With Fourier gates, the group is $⟨C₀X,F⟩$ on the available wires. Approximation allows limits of circuits.');
      case 'adaptive':
        return pair('Unitary gates and measurements. Later operations may depend on earlier outcomes. Each construction specifies its ancillas and resets.',
          'A channel outputs a quantum state. A POVM specifies outcome probabilities. An instrument gives both the outcome and the conditional state.','Operations','Targets');
      case 'access':
        return pair('State-preparation unitaries or oracles for the positions and values of nonzero matrix entries.',
          'A block encoding is a unitary $U$ with $‖A−αU₀₀‖≤ε$. The block $U₀₀$ fixes the auxiliary inputs and outputs to zero. The scale is $α$.','Access model','Target');
      default:return '';
    }
  }

  // Each catalogue renders one section per family. Reusing an unchanged
  // section preserves its MathML and SVG instead of parsing them on every
  // keystroke. Keep at most one variant per family.
  // A recent catalogue is only a hint. The browser can reclaim it as soon
  // as the reader leaves. Never recycle controls, open panels or tooltips.
  const recent=new Map();
  const priorSections=(id='sy-list')=>recent.get(id)?.deref();
  const dirty=new WeakSet();
  function catalogueSections(root,previous){
    const pool=previous||new Map();
    if(root.id&&root.insertBefore&&typeof WeakRef==='function')recent.set(root.id,new WeakRef(pool));
    let prefix;
    function invalidate(target){
      const section=target.closest?.('section');
      if(section)dirty.add(section);
    }
    root.addEventListener?.('toggle',event=>invalidate(event.target),true);
    function paint(intro,sections,initial=false){
      const markup=()=>intro+[...sections.values()].join('');
      if(!root.insertBefore){
        if(!initial)root.innerHTML=markup();
        return;
      }
      if(prefix===undefined&&!previous){
        if(!initial)root.innerHTML=markup();
        const nodes=root.querySelectorAll(':scope > section');
        let i=0;
        for(const [key,html] of sections){
          const node=nodes[i++];
          node.dataset.mathStatic='';
          pool.set(key,{html,node});
        }
      }else{
        if(intro!==prefix){
          for(const node of root.querySelectorAll(':scope > :not(section)'))node.remove();
          if(intro)root.insertAdjacentHTML('afterbegin',intro);
        }
        for(const [key,{node}] of pool)if(!sections.has(key))node.remove();
        let before=null;
        for(const [key,html] of [...sections].reverse()){
          let entry=pool.get(key);
          // A fast Back action can precede the asynchronous toggle event.
          const open=previous&&prefix===undefined&&entry?.node.querySelector('details[open],[aria-describedby="sy-work-info"]');
          if(!entry||entry.html!==html||dirty.has(entry.node)||open){
            entry?.node.remove();
            root.insertAdjacentHTML('beforeend',html);
            const node=root.lastElementChild;
            node.dataset.mathStatic='';
            pool.set(key,entry={html,node});
          }
          const {node}=entry;
          if(node.parentNode!==root||node.nextElementSibling!==before)root.insertBefore(node,before);
          before=node;
        }
      }
      prefix=intro;
    }
    return {paint,invalidate};
  }
  return {definitions,prose,line,row,formula,catalogueSections,priorSections};
})();
