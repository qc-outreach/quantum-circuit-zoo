'use strict';
// Catalogue entries also feed search, citations, accessible labels and downloads.
// Typeset the displayed prose, leaving the shared source strings untouched.
const zooMath=(()=>{
  const {row}=synthesisGuide;
  const math=body=>`<math class="zoo-formula">${body}</math>`;
  const powers='⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵏᵐᵃʷⁱᵗᵖᵈᵇᶜᵉᶠᵍʰʲˡᵒʳˢᵘᵛˣʸᶻᵀ';
  const indices='₀₁₂₃₄₅₆₇₈₉ᵢⱼₐₑₕₖₗₘₙₒₚᵣₛₜᵤᵥₓ₊₋';
  const script=(set,plain,op)=>s=>op+'{'+[...s].map(c=>plain[set.indexOf(c)]).join('')+'}';
  const raised=new RegExp('['+powers+']+','gu'),lowered=new RegExp('['+indices+']+','gu');
  const raise=script(powers,'0123456789+−nkmawitpdbcefghjlorsuvxyzT','^');
  const lower=script(indices,'0123456789ijaehklmnoprstuvx+−','_');
  function notation(value){
    return value.replace(/LO_fi/g,'LO_{fi}').replace(/S₂π/g,'S_{2π}')
      .replace(/Iₙ⁄₂/g,'I_{n/2}').replace(/Hᵣ,ᵣ₊₁/g,'H_{r,r+1}')
      .replace(raised,raise).replace(lowered,lower)
      .replace(/\^\(((?:[^()]|\([^()]*\))+)\)/gu,'^{$1}')
      .replace(/\b([a-zA-Z])_(\d+|[A-Za-z])\b/gu,'$1_{$2}');
  }

  // Rectangular arrays in the catalogue. Do not treat coordinates, citations,
  // dimensions, or indexed gates such as X[1,3] as matrices.
  const matrix=/(?:(?<![\p{L}\p{N}_])([A-Za-z])\s*=\s*)?\[\s*(\[[^\[\]\n]+\](?:\s*,\s*\[[^\[\]\n]+\])+)\s*\]/gu;
  function matrixBody(name,body){
    const rows=body.slice(1,-1).split(/\]\s*,\s*\[/).map(s=>s.split(',').map(x=>x.trim()));
    if(!rows.every(r=>r.length===rows[0].length&&r.every(x=>/^[−+-]?(?:\d+(?:\.\d+)?|\p{L})$/u.test(x))))return '';
    const cells=rows.map(r=>'<mtr>'+r.map(x=>'<mtd>'+row(x.replace('-','−'))+'</mtd>').join('')+'</mtr>').join('');
    const lhs=name?'<mi>'+name+'</mi><mo>=</mo>':'';
    return math(`<mrow>${lhs}<mo stretchy="true">[</mo><mtable>${cells}</mtable><mo stretchy="true">]</mo></mrow>`);
  }

  // Match bounded mathematical runs, not arbitrary parenthesised English.
  // Never infer that a particular gate name has the same definition in two theories.
  const sym=String.raw`[a-zA-Zα-ωΑ-Ωℓℤℝℚℂℕ𝔽𝔻]`;
  const names=String.raw`(?:arcsin|arccos|arctan|diag|polylog|poly|log|det|exp|cosh?|sin|tanh?|haf|per|nnz|min|max|GL|SL|SO|SU|Sp|Sq|Tr|CX|CZ|CCX|CCZ|CH|CS|NK|SUM|Cliff)`;
  const sub=String.raw`(?:[∗′†${powers}${indices}]|[_^](?:\{[^{}\n]{1,28}\}|\((?:[^()]|\([^()]*\)){1,32}\)|\d+|${sym}))`;
  const number=String.raw`\d+(?:\.\d+)?`;
  let parens=String.raw`\([^()\n]{1,90}\)`;
  for(let n=0;n<3;n++)parens=String.raw`\((?:[^()\n]|${parens})+\)`;
  const ket=String.raw`(?:\|[^|⟨⟩\n]{1,25}⟩|⟨[^|⟨⟩\n]{1,25}\||⟨${sym}⟩|\|${sym}\|)`;
  const atom=String.raw`(?:${names}|${sym}|${number})`;
  const terms=[
    /LO_fi|S₂π|Iₙ⁄₂|Hᵣ,ᵣ₊₁|tx²|4abc|ωSH|ωHS|p2π/.source,
    String.raw`(?:≤\s*)?⌊[^⌋\n]{1,28}⌋`,
    String.raw`\(${sym}${sub}*\)${sub}+`,
    String.raw`(?:[≤≥<>≈]\s*)?−?\d+[a-zA-Z]${sub}*`,
    String.raw`[iωζ]${sub}*[A-Z]${sub}*`,
    String.raw`(?:[HSXZYT]${sub}*){2,8}`,
    /(?:SH|BP|BH|B|Co)π{1,2}[sd]?/.source,
    String.raw`[≤≥≈]\s*${number}`,
    String.raw`(?:${atom}${sub}*)?${ket}${sub}*`,
    String.raw`(?:${atom}${sub}*|√)${parens}${sub}*`,
    String.raw`[ℤℚℂℝ𝔻]\[[^\[\]\n]{1,40}\]`,
    String.raw`(?:${atom}|\(√\d+\))${sub}+`,
    String.raw`(?:${number}/)?√(?:${number}|${sym})`,
    String.raw`(?:${number})?[α-ωΑ-Ωℓℤℝℚℂℕ𝔽𝔻]`,
    /CX|CZ|CCX|CCZ|CH|CS|NK|SUM|∑|∏/.source,sym,number
  ];
  const token=new RegExp(String.raw`(?<![\p{L}\p{N}_])(?:${terms.join('|')})(?![\p{L}\p{N}_])`,'gu');
  const link=/^\s*(?:[=<>≤≥≠≈∈∉↦⊂⊆⊗⊕×±∝+−/⋊]|→)\s*[−-]?$/u;
  const words=/\b[a-zA-Z]{3,}\b/g;
  const keyword=new RegExp('^'+names+'$');
  // A scalar or a number can form part of an equation without every number
  // in a year, paper reference or piece of narrative being set in math type.
  function runs(text,emit){
    let start=-1,end=0,display=false;
    const finish=()=>{if(display)emit(start,end,math(row(notation(text.slice(start,end)))))};
    for(const match of text.matchAll(token)){
      const term=match[0],at=match.index;
      // Parenthesised enumeration labels, e.g. "(b) Identity", are prose.
      if(/^[a-z]$/.test(term)&&/^\s*\($/.test(text.slice(0,at))&&/^\)\s+[A-Z]/.test(text.slice(at+1)))continue;
      if(term.includes('(')&&(term.match(words)||[]).some(w=>!keyword.test(w)))continue;
      const gap=text.slice(end,at);
      const inequality=/^[≤≥<>≈]/.test(term)&&/^\s*$/.test(gap);
      if(start>=0&&(inequality||link.test(gap))&&at+term.length-start<=32)display=true;
      else{
        finish();
        start=at;
        display=!/^(?:[0-9.]+|[aAI])$/.test(term)&&!/^\d+\(/.test(term);
        if(/^[AI]$/.test(term)&&/^\s*=/.test(text.slice(at+1)))display=true;
        if(term==='a'&&/\b(?:coordinates?|basis vectors?)\s+$/.test(text.slice(0,at)))display=true;
        if(/^[a-zA-Z]$/.test(term)&&(/^[.][a-z][.]/.test(text.slice(at+1))||/[a-z][.]$/.test(text.slice(0,at))))display=false;
      }
      end=at+term.length;
    }
    finish();
  }
  function html(text){
    let out='',pos=0;
    // A symbol can also be discussed on its own, as in "⊕ denotes direct sum".
    const plain=s=>esc(s).replace(/[⊕⊗⋊∉∈≤≥↦≈≠]/gu,c=>math(row(c)));
    const append=(a,b,markup)=>{
      out+=plain(text.slice(pos,a));
      // Keep sentence punctuation with the preceding formula on narrow screens.
      const tail=text.slice(b).match(/^[.,;:!?…)\]]+/u)?.[0]||'';
      out+=tail?'<span class="zoo-math-tail">'+markup+tail+'</span>':markup;
      pos=b+tail.length;
    };
    function prose(until){
      const offset=pos;
      runs(text.slice(pos,until),(a,b,markup)=>append(offset+a,offset+b,markup));
    }
    for(const m of text.matchAll(matrix)){
      const markup=matrixBody(m[1],m[2]);
      if(!markup)continue;
      prose(m.index);
      append(m.index,m.index+m[0].length,markup);
    }
    prose(text.length);
    return out+plain(text.slice(pos));
  }

  // The Zoo inserts proofs, drawers and filtered results after navigation.
  // Decorate just the new text nodes, after claim links and badges are positioned.
  const skip='math,svg,style,script,code,pre,textarea,select,option,kbd,samp,sup,sub,[contenteditable],.mn-term,.ml-op,.ml-bracket,.authors,.result-source,.fr-source,.fr-cite,.zg-result-row,.sy-formula,[data-paper-math]';
  const possible=/(?:\[\[|[α-ωΑ-Ωℓℤℝℚℂℕ𝔽𝔻⟨⟩√⁰¹²³⁴-⁹₀-₉⁻⁺ⁿᵏᵐᵢⁱ†⊕⊗×∑∏⋊∉∈≤≥↦≈≠^_=]|\d+[a-z]\b|\b[A-Za-z]\b|\b(?:GL|SU|SO|exp|diag|log|det|CX|CZ|CCX|CCZ|CH|CS|NK|SUM)\b)/u;
  function typeset(node){
    if(node.nodeType!==3||!possible.test(node.data)||!node.parentElement||node.parentElement.closest(skip))return;
    replace(node,html(node.data));
  }
  function replace(node,markup){
    if(!markup.includes('<math '))return;
    // Chromium can omit MathML from a link's computed name. Preserve the
    // original label before converting e.g. "1 Order of X" or "2 Order of J".
    const link=node.parentElement.closest('a[href]');
    if(link&&(link.matches('.law-anchor')||!link.childElementCount)&&
       !link.matches('[aria-label],[aria-labelledby]')){
      link.setAttribute('aria-label',link.textContent.trim());
    }
    const tpl=document.createElement('template');
    tpl.innerHTML=markup;
    node.replaceWith(tpl.content);
  }
  function visit(root){
    if(!root.isConnected)return;
    const element=root.nodeType===3?root.parentElement:root;
    if(!element?.closest?.('#page,dialog,[role="dialog"]')||element.closest(skip))return;
    if(root.nodeType===3)return typeset(root);
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{
      acceptNode(n){
        if(n.nodeType===3)return NodeFilter.FILTER_ACCEPT;
        return n.matches(skip)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP;
      }
    });
    const text=[];
    while(walker.nextNode())text.push(walker.currentNode);
    for(const n of text)typeset(n);
  }
  if(typeof MutationObserver!=='undefined'&&typeof document!=='undefined'&&document.body){
    const observer=new MutationObserver(changes=>{
      for(const change of changes)for(const child of change.addedNodes)visit(child);
      // The only new nodes from this pass are finished MathML and plain text.
      observer.takeRecords();
    });
    observer.observe(document.body,{childList:true,subtree:true});
  }
  return {html,replace};
})();
