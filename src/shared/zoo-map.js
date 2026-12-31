'use strict';
// The routes are ordinary links. The illustration carries no labels or navigation.
const zooMap=(()=>{
  let observer;
  const destinations={
    families:['#families/forest','Circuit families','Pick a gate set.'],
    rules:['#rules/all','Rewrite rules','How can I rewrite a circuit?'],
    complete:['#map','Completeness','Can the rules prove every valid equality?'],
    synthesis:['#synthesis','Synthesis','Which unitaries can I synthesise, and at what cost?'],
    normal:['#normal-forms','Normal forms','For proofs and synthesis'],
    papers:['#papers','Papers','Where are the proofs?'],
    open:['#open','Open problems','What’s still unknown?']
  };
  // Each sign and its landmark share one link and one keyboard stop.
  function signs(base='',captions=true){
    return Object.entries(destinations).map(([id,[url,title,question]])=>
      `<a href="${base}${url}" class="zm-stop zm-${id}" data-place="${id}">
        <span class="zm-landmark" aria-hidden="true"></span>
        <strong>${title}</strong>${captions?`<span class="zm-caption">${question}</span>`:''}</a>`
    ).join('');
  }
  // Both the map and its key use the same arrowheads, colours and dash pattern.
  function marker(kind){
    return `<marker id="zm-tip-${kind}" viewBox="-20 -13 24 26" markerWidth="6.25" markerHeight="6.75" refX="0" refY="0" orient="auto">
      <path d="M2 0 -18 -11 -14 0 -18 11Z" fill="var(--zm-${kind})" stroke="#372411" stroke-width="2.1" stroke-linejoin="round"/>
    </marker>`;
  }
  function trail(kind,d){
    return `<path class="zm-outline" d="${d}"/><path class="zm-line" d="${d}" marker-end="url(#zm-tip-${kind})"/>`;
  }
  function key(kind,label){
    return `<span><svg class="zm-${kind}" viewBox="0 0 94 28">${trail(kind,'M4 14H88')}</svg>${label}</span>`;
  }
  function landscape(){
    return `<section class="zm" aria-labelledby="zm-title" aria-describedby="zm-guide">
      <p hidden id="zm-guide">From Circuit families, explore Rewrite rules and then Completeness, or go straight to Synthesis. Normal forms can help with both completeness proofs and synthesis. Papers and Open problems cover all topics.</p>
      <picture aria-hidden="true">
        <source media="(max-width: 48rem)" type="image/avif" srcset="assets/images/zoo-valley-tall-hd.avif?v=alpine">
        <source media="(max-width: 48rem)" srcset="assets/images/zoo-valley-tall.webp?v=alpine">
        <source media="(min-resolution: 1.25dppx), (min-width: 1600px)" type="image/avif" srcset="assets/images/zoo-valley-4k.avif?v=alpine">
        <img src="assets/images/zoo-valley.webp?v=alpine" fetchpriority="high" width="1672" height="941" alt="">
      </picture>
      <h1 id="zm-title">What would you like to find out?</h1>
      <svg class="zm-trails" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
        <defs>${marker('route')}${marker('tool')}</defs>
        <g></g>
      </svg>
      ${signs()}
      <div class="zm-key" aria-hidden="true">${key('route','Explore next')}${key('tool','Helps with')}</div>
    </section>`;
  }
  // Control points use the landscape and portrait artwork coordinates. Anchor
  // the ends to the live signs so the arrows follow line wraps and font changes.
  function draw(scene){
    const frame=scene.getBoundingClientRect();
    if(!frame.width||!frame.height)return;
    const tall=getComputedStyle(scene).getPropertyValue('--zm-tall').trim()==='1';
    const [width,height]=tall?[800,1600]:[1600,900];
    const svg=scene.querySelector('.zm-trails');
    const boxes={};
    for(const node of scene.querySelectorAll('[data-place]')){
      const r=node.getBoundingClientRect();
      boxes[node.dataset.place]={
        left:(r.left-frame.left)*width/frame.width,right:(r.right-frame.left)*width/frame.width,
        top:(r.top-frame.top)*height/frame.height,bottom:(r.bottom-frame.top)*height/frame.height
      };
    }
    const {families:f,rules:r,complete:c,synthesis:s,normal:n}=boxes;
    const sections=[];
    function path(from,to,d,kind='route'){
      sections.push(`<g class="zm-${kind}" data-ends="${from} ${to}">${trail(kind,d)}</g>`);
    }
    if(tall){
      path('normal','synthesis',`M531 ${n.bottom-7} C492 1491 363 1487 330 ${s.bottom+8}`,'tool');
      path('normal','complete',`M709 ${n.top+8} C761 1060 782 796 751 602 C717 445 510 502 ${c.right+8} 484`,'tool');
      path('families','rules',`M${f.left+8} 780 C362 799 336 767 336 ${r.bottom+7}`);
      path('families','synthesis',`M487 ${f.bottom-4} C320 905 439 1065 315 ${s.top-6}`);
      path('rules','complete',`M77 ${r.top+3} Q34 549 75 ${c.bottom+8}`);
    }else{
      // On narrow landscape screens the two central signs grow and their captions wrap.
      const ridge=Math.min(140,r.top-36);
      const bend=Math.max(0,c.right-830)*2.5;
      path('normal','synthesis',`M1374 ${n.bottom-4} C1465 319 1492 413 1407 ${s.top-6}`,'tool');
      path('normal','complete',`M${n.left+4} 246 C961 226 942 ${ridge} 682 ${ridge} C${464-bend} ${ridge} ${413-bend} 296 ${c.left-7} 388`,'tool');
      path('families','rules',`M${f.left+11} 755 C${729+bend} 689 ${956+bend} 388 797 ${r.bottom+6}`);
      path('families','synthesis',`M${f.right-3} 757 C1448 714 1464 630 1377 ${s.bottom+6}`);
      path('rules','complete',`M580 ${r.bottom-4} Q506 305 585 ${c.top-5}`);
    }
    svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
    svg.querySelector('g').innerHTML=sections.join('');
  }
  function render(){
    el.innerHTML=landscape();
    $('#content').focus({preventScroll:true});
    const scene=el.querySelector('.zm');
    if(typeof ResizeObserver==='undefined'){
      if(scene.getBoundingClientRect)draw(scene);
      return;
    }
    observer=new ResizeObserver(()=>draw(scene));
    observer.observe(scene);
    for(const node of scene.querySelectorAll('[data-place]'))observer.observe(node);
  }
  function leave(){
    observer?.disconnect();
    observer=null;
  }
  return {render,leave,signs};
})();
