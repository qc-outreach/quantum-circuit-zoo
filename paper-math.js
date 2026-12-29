'use strict';
// A publication can use circuit notation and matrix notation in the same section.
// Keep the searchable source strings intact and send only math to the Synthesis renderer.
const paperMath=(()=>{
  const sup=/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵏᵐᵃʷʲʳˣᴬᴮᴱᴴᵀᵇᵈᵉᵗᵘⁱᵖᶜᶻ]+/gu;
  const sub=/[₀₁₂₃₄₅₆₇₈₉₊₋ₐₑₒₓₕₖₗₘₙₚₛₜᵢⱼᵣᵤᵥᵦ]+/gu;
  const unpack=s=>s.replaceAll('ᵦ','b').normalize('NFKC');
  function notation(s,key){
    // Literal sets in the catalogue are not grouping braces for scripts.
    s=s.replace(/(?<![_^]|min|max)\{([^{}]*)\}/gu,'“{”$1“}”');
    // These letters are variables, e.g. P denotes a Pauli, not a prime.
    if(key==='nf150104944')s=s.replaceAll('Uₚ','U_{P}').replaceAll('U₋ₚ','U_{−P}');
    if(key==='nf0209120')s=s.replaceAll('Kₚ','K_{P}');
    if(key==='nf0407010')s=s.replace(/a([yz])/g,'a_{$1}');
    if(key==='nf261206602')s=s.replace(/([UuVv])λ/g,'$1_{λ}').replaceAll('H⊗ρ','H^{⊗ρ}');
    if(key==='eqcd')s=s.replaceAll('Hᵤ','H_{U}').replaceAll('Hᵥ','H_{V}');
    if(key==='qif')s=s.replace(/Q(pq|q|p|ψ|φ)/g,'Q_{$1}').replace(/Cφ(?:\[([1d])\])?/g,(_,j)=>'C_{φ'+(j?'_{'+j+'}':'')+'}');
    if(key==='poly')s=s.replaceAll('P[j]','P_{j}');
    if(key==='linearzx')s=s.replace(/([δημ])([ZX])/g,'$1_{$2}');
    if(key==='nf261206108')s=s.replace(/D([ab])/g,'D_{$1}');
    if(key==='cvfock')s=s.replaceAll('Σₙ','∑_{n}');
    if(key==='cvlofi'||key==='cvheurtel')s=s.replaceAll('Σℓ','∑_{ℓ}').replaceAll('Σₖ','∑_{k}').replaceAll('gℓ','g_{ℓ}');
    return s.replaceAll('LO𝒻ᵢ','LO_{fi}').replaceAll('LO_fi','LO_{fi}').replace(/LO(?=[ₚᵥ_])/g,'“LO”')
      .replace(/R(XX|ZZ|PP|[xyz])(?=\(|$|\s)/g,'R_{$1}')
      .replaceAll('S₂π','S_{2π}').replaceAll('Hᵣ,ᵣ₊₁','H_{r,r+1}')
      .replaceAll('Uₘ,ₐ','U_{m,a}').replaceAll('Iₙ⁄₂','I_{n/2}')
      .replace(/Z([₀₁]),([₁₂])/g,(_,a,b)=>'Z_{'+unpack(a)+','+unpack(b)+'}')
      .replaceAll('F₁→₂','F_{1→2}').replaceAll('Pℓ','P_{ℓ}')
      .replace(/C\[(ℓ|k\+1 mod d)\]/g,'C_{$1}').replaceAll('∏(a,b)','∏_{(a,b)}')
      .replace(/(Tr|discard)([ᴱᴬᴮ])/g,(_,op,system)=>op+'_{'+unpack(system)+'}')
      .replace(/([stR])\[([^\]]+)\]/g,'$1_{$2}')
      // Square brackets on a block label are part of its index, unlike a ring extension.
      .replace(/(\(−1\)|\(H ⊗ H\)|\(ω(?:⁻¹)?H\)|\(ζᵉ\)|exp\(2πi\/r\)|[DMUFXHKωiΣλ]′?)\[([^\]]+)\]/g,'$1_{[$2]}')
      .replace(sub,r=>'_{'+unpack(r)+'}').replace(sup,r=>'^{'+unpack(r)+'}')
      .replace(/(empty diagram|two idle paths|squeezed vacua|linked to|fed by|on each leg of|linked twice to|with a|Mirrored|network with|new m|old m|discard|source|detector|loop|apply|false|true|new|\bin\b|let|mod|vac|six|three|leaves|leg|and|Cup|SWAP|Tr|CNOT|Euler|arcosh|tanh|cosh|tan|sde|Sq|rank|Lift|swap|Log|Re|Im|haf|perm|per|arg|\bid\b)/g,'“$1”')
      .replaceAll('0⃗','“0⃗”');
  }
  const row=(s,key)=>synthesisGuide.row(notation(s,key));
  function matrix(rows){
    return '<mrow><mo stretchy="true">[</mo><mtable columnspacing=".6em" rowspacing=".18em">'+rows.map(cells=>
      '<mtr>'+cells.map(c=>'<mtd>'+row(c)+'</mtd>').join('')+'</mtr>').join('')+'</mtable><mo stretchy="true">]</mo></mrow>';
  }

  // Break long words between factors. Keep indices, kets, function arguments
  // and grouped powers attached. This also keeps long relations usable on phones.
  function equation(text,key){
    if(text.includes('[['))return zooMath.html(text);
    const s=notation(text,key);
    if(text.length<=23)return synthesisGuide.formula(s);
    const parts=[];
    let depth=0,quoted=false,start=0;
    for(let i=0;i<s.length;i++){
      const c=s[i];
      if(c==='“'||c==='”')quoted=c==='“';
      if(quoted)continue;
      if('([{'.includes(c))depth++;
      if(')]}'.includes(c))depth--;
      if(!depth&&c===' '){
        const part=s.slice(start,i);
        if(part)parts.push(part);
        start=i+1;
      }
    }
    parts.push(s.slice(start));
    return parts.map(part=>synthesisGuide.formula(part)).join(' ');
  }

  // Split prose at ordinary words, keeping adjacent symbolic tokens together.
  // Never feed names, citation numbers, URLs or an English article to the math parser.
  const operators=/^(?:exp|diag|sin|cos|log|min|max|mod|det|tan|tanh|cosh|arcosh|sde|Sq|rank|Lift|Log|Re|Im|haf|perm|arg|poly|polylog|CNOT|SUM|SWAP|Tr|CX|CCX|CCZ|CZ|CS|SO|SU|GL|Cliff|R[xyz]|id)$/;
  const products=/^(?:iI|ia|ik|iP|iF|ibX|iaZ|itP|itA|de|ax|bx|ap|bp|ay|tx|ab|abc|abcd|bcd|cde|def|xy|xyz|pq|aj|uv|uw|uvw|vw|xu|aH|bH|Da|Db|Mx|Mz|Qq|Qp|Qpq|gh|dx|bk)$/;
  const words=/\b(?:p\.\s*\d+|[A-Z]+\.(?:[A-Z]+|\d+))\b|[’']s\b|\b[dDlL][’']|[A-Za-z]+[-–][a-z]+|[A-Za-z]{2,}|[.?:;“”‘’'↗§]| · |\n/g;
  const signal=/[α-ωΑ-Ωℂℝℤℚ𝔻𝔽𝒫∑∏∈∉≥≤≠⊕⊗⊙×∘⋈ℓⱼ̂∫√≡≀⋊=|⟩⟨↑↓†⁰-₟ᵢ-ᵥᵦʲʳᵀ-ᵡ²³¹ⁱⁿ^_₀-₉∪∖{⌊⌈<>−\[]/u;
  function prose(text,key){
    let out='',at=0;
    function phrase(raw){
      // A comma inside a gate, matrix or set is not a prose separator.
      let depth=0,start=0;
      const add=part=>{
        // Keep punctuation surrounding a *phrase* in the prose, even when
        // the first or last item inside the parentheses happens to be math.
        let s=part.trim();
        if(s.endsWith('('))s=s.slice(0,-1).trimEnd();
        if(s.startsWith('(')&&!/[)\]]/.test(s))s=s.slice(1).trimStart();
        if(s.endsWith(')')&&!/[(\[]/.test(s))s=s.slice(0,-1).trimEnd();
        const count=s.match(/^\d+\s+(?=LO)/);
        if(count)s=s.slice(count[0].length);
        if(!s||(!signal.test(s)&&!operators.test(s)&&!products.test(s)&&
          !/^(?:[B-Zb-z]|(?:H )?[A-Za-z]+\(.+\).*|\([a-z]\s*,[\w,+ ]+\)|\d+\/\d+|[()a-zA-Z0-9 ]+\+[()a-zA-Z0-9+ ]+|[A-Za-z] *\/ *[a-zA-Z0-9]+|\d+[a-z])$/.test(s)))return esc(part);
        if(!/[\p{L}\d√∑∏⊕⊗⊙⟩⟨]/u.test(s)||/^(?:[A-Z]?\d+|\([A-Z]?\d+[a-z]?\))$/.test(s))return esc(part);
        const off=part.indexOf(s);
        return esc(part.slice(0,off))+equation(s,key)+esc(part.slice(off+s.length));
      };
      for(let i=0;i<raw.length;i++){
        const c=raw[i];
        if('([{⟨'.includes(c))depth++;
        if(')]}⟩'.includes(c))depth=Math.max(0,depth-1);
        if(c===','&&/\|[^|⟩]*$/.test(raw.slice(0,i))&&/^[^|]*⟩/.test(raw.slice(i)))continue;
        if(!depth&&c===','&&!/[₀-₉ₐ]/.test(raw[i+1])){out+=add(raw.slice(start,i))+',';start=i+1}
      }
      out+=add(raw.slice(start));
    }
    for(const m of text.matchAll(words)){
      const term=m[0];
      if(operators.test(term)||products.test(term)||
        ((term==='it'||term==='if')&&/[π(−]/.test(text[m.index-1]))||
        ((term==='new'||term==='old')&&text[m.index-1]==='[')||
        (term==='Euler'&&text[m.index+5]==='(')||
        (term==='per'&&text[m.index+3]==='(')||
        (term==='LO'&&/^[ₚᵥ𝒻]/u.test(text.slice(m.index+2)))||
        (term==='swap'&&text[m.index+4]==='₊')||
        (/^[A-Z]{2,4}$/.test(term)&&!/^(?:PROP|QML|ZX|CV|QPL|LO|PBS)$/.test(term)))continue;
      const before=text.slice(at,m.index);
      // A standalone a can be either an article or a named variable.
      if(before.trim()==='a'&&/\b[Ll]et$/.test(text.slice(0,at)))out+=before.replace('a',equation('a',key));
      else phrase(before);
      out+=esc(term);at=m.index+term.length;
    }
    phrase(text.slice(at));
    // A math element is an atomic inline box. Keep the following comma or
    // full stop on the same line, just as in the shared prose renderer.
    return out.replace(/(<math class="sy-formula">(?:(?!<\/math>)[\s\S])*<\/math>)([.,;:!?…)\]]+)/gu,
      '<span class="zoo-math-tail">$1$2</span>');
  }

  // Filters rebuild the same catalogue rows. A symbol can have different
  // meanings between papers, and equations and prose use different parsers.
  const cache=new Map();
  function render(text,key,format=prose){
    const id=(format===prose?'p:':'e:')+(key||'')+':'+text;
    if(cache.has(id))return cache.get(id);
    const markup=format(text,key);
    if(text.length<=256&&markup.length<=3072){
      if(cache.size>=1536)cache.delete(cache.keys().next().value);
      cache.set(id,markup);
    }
    return markup;
  }

  // Process only content nodes. Keep syntax out of attributes, labels, SVG
  // and already rendered MathML, and leave the verification controls intact.
  function typeset(root,key){
    for(const node of root.querySelectorAll('.ml-equation, .math, .mn-symbol, .mn-term, .ml-range, .ml-identity strong, .ml-group-name strong')){
      if(node.closest('svg')||node.querySelector('math,small')||node.textContent==='swaps')continue;
      const s=node.textContent;
      if(node.matches('button:not([aria-label],[aria-labelledby])'))node.setAttribute('aria-label',s);
      node.innerHTML=render(s,key,node.matches('.ml-range')?prose:equation);
    }
    for(const node of root.querySelectorAll('p:not(.authors,.note-citations), .paper-locator, .paper-scopes dd, .ml-table small, h1, .paper-info strong, .record h2 a, .source-notes h4, .draw-note, .source-notes strong, .paper-jumps a, .paper-result h2, .law-anchor, .ml-range')){
      // The shared observer still handles new content outside these runs.
      // Do not process the plain text left between formulas a second time.
      node.setAttribute('data-paper-math','');
      // A few source entries still use HTML for the exponent or index.
      // Rejoin it to its base before finding the formula boundary.
      for(const script of node.querySelectorAll('sub,sup')){
        if(script.closest('svg,math,.ml-op,button'))continue;
        const parent=script.parentNode;
        script.replaceWith((script.localName==='sub'?'_':'^')+'{'+script.textContent+'}');
        parent.normalize();
      }
      const paper=key||node.closest('.record')?.querySelector('h2 a')?.hash.split('/')[1];
      const skip='math, svg, button, code, sup, sub, .ml-op, .refs, .authors, .note-citations';
      if(node.closest(skip))continue;
      const walker=document.createTreeWalker(node,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{
        acceptNode(el){
          if(el.nodeType===3)return NodeFilter.FILTER_ACCEPT;
          return el.matches(skip)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP;
        }
      });
      const texts=[];
      while(walker.nextNode()){
        const t=walker.currentNode;
        if(t.parentElement.matches('.law-label')&&/^\d+[a-z]?$/.test(t.data))continue;
        texts.push(t);
      }
      for(const t of texts)zooMath.replace(t,render(t.data,paper));
    }
  }
  return {row,matrix,equation,prose,typeset};
})();
