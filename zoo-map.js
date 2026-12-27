'use strict';
// The routes are ordinary links. The illustration carries no labels or navigation.
const zooMap=(()=>{
  let observer;
  const destinations={
    families:['#families/forest','Circuit families','Pick a gate set <i>G</i>.'],
    rules:['#rules/all','Rewrite rules','How can I rewrite a circuit?'],
    complete:['#map','Completeness','Can I prove all valid equalities?'],
    synthesis:['#synthesis','Synthesis','How do I build a target unitary?'],
    normal:['#normal-forms','Normal forms','For proofs and synthesis'],
    papers:['#papers','Papers','Where are the proofs?'],
    open:['#open','Open problems','What’s still unknown?']
  };
  // Each sign and its landmark share one link and one keyboard stop.
  function sign(id){
    const [url,title,question]=destinations[id];
    return `<a href="${url}" class="zm-stop zm-${id}" data-place="${id}">
      <span class="zm-landmark" aria-hidden="true"></span>
      <strong>${title}</strong><span class="zm-caption">${question}</span></a>`;
  }
  function landscape(){
    return `<section class="zm" aria-labelledby="zm-title" aria-describedby="zm-guide">
      <p hidden id="zm-guide">Start with a circuit family and the group its gates generate. Follow rewrite rules to completeness, or build a circuit by synthesis. Normal forms can help with both tasks. Follow the dotted trails to the original papers and open problems.</p>
      <picture aria-hidden="true">
        <source media="(max-width: 48rem)" type="image/avif" srcset="zoo-valley-tall-hd.avif?v=alpine">
        <source media="(max-width: 48rem)" srcset="zoo-valley-tall.webp?v=alpine">
        <source media="(min-resolution: 1.25dppx), (min-width: 1600px)" type="image/avif" srcset="zoo-valley-4k.avif?v=alpine">
        <img src="zoo-valley.webp?v=alpine" fetchpriority="high" width="1672" height="941" alt="">
      </picture>
      <h1 id="zm-title">What would you like to find out?</h1>
      <svg class="zm-trails" width="100%" height="100%" aria-hidden="true">
        <defs>
          <marker id="zm-tip" viewBox="0 0 16 16" markerWidth="16" markerHeight="16" refX="13" refY="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
            <path d="M2 1 14 8 2 15 5 8Z" fill="#fff2c9" stroke="#392517" stroke-width="1.4" stroke-linejoin="round"/>
          </marker>
        </defs>
        <g></g>
      </svg>
      ${sign('families')}
      <button type="button" class="zm-stop zm-group" data-place="group" aria-haspopup="dialog" aria-controls="zm-example">
        <strong>Unitary group <span class="zm-math">⟨<i>G</i>⟩</span></strong>
        <span class="zm-caption">What does <i>G</i> generate?</span>
        <span class="zm-more">Definition &amp; example →</span>
      </button>
      ${sign('rules')}${sign('complete')}${sign('synthesis')}${sign('normal')}${sign('papers')}${sign('open')}
      <div class="zm-key" aria-hidden="true"><span>Questions</span><span>Shared tool</span><span>Further reading</span></div>
      <dialog id="zm-example" aria-labelledby="zm-example-title">
        <form method="dialog"><button type="submit" aria-label="Close example" autofocus>×</button></form>
        <h2 id="zm-example-title">One gate, two questions</h2>
        <p>Fix the number of wires. A <strong>gate set</strong> <i>G</i> specifies the gates you may use, including their allowed placements. The <strong>unitary group</strong> <span class="zm-math">⟨<i>G</i>⟩</span> is the smallest group containing them. It consists of all finite products of gates in <i>G</i> and their inverses, including the empty product <i>I</i>.</p>
        <p>Take one qubit and just the bit flip <i>X</i>. Flipping twice does nothing.</p>
        <div class="zm-equation"><span><i>G</i> = {<i>X</i>}</span><span><i>X</i>² = <i>I</i></span><span>⟨<i>G</i>⟩ = {<i>I</i>, <i>X</i>}</span></div>
        <p><strong>Normal forms.</strong> Cancel adjacent pairs of flips. An even number leaves the empty circuit <i>I</i>, and an odd number leaves one <i>X</i>.</p>
        <p><strong>Completeness.</strong> Equal circuits reduce to the same form because <i>I</i> and <i>X</i> act differently. So the single rewrite rule <span class="zm-math"><i>X</i>² = <i>I</i></span> proves every valid equality here.</p>
        <p><strong>Synthesis.</strong> Given a target in the group, pick its normal form. For <i>I</i>, use no gates. For <i>X</i>, use one flip.</p>
        <p class="zm-note">This example uses exact equality with no ancillas. In general, the allowed gates, inverses, phase convention and ancillary wires matter. Synthesis also covers approximations and targets beyond unitaries.</p>
      </dialog>
    </section>`;
  }
  // Draw to the actual edge of each sign, even after web fonts load or a phone rotates.
  function draw(scene){
    const frame=scene.getBoundingClientRect();
    const tall=getComputedStyle(scene).getPropertyValue('--zm-tall').trim()==='1';
    const boxes={};
    for(const node of scene.querySelectorAll('[data-place]')){
      const r=node.getBoundingClientRect();
      boxes[node.dataset.place]={x:r.x-frame.x+r.width/2,y:r.y-frame.y+r.height/2,
        top:r.top-frame.y,bottom:r.bottom-frame.y,left:r.left-frame.x,right:r.right-frame.x};
    }
    const {families:f,group:g,rules:r,complete:c,synthesis:s,normal:n,open:o,papers:p}=boxes;
    const sections=[];
    const x=t=>frame.width*t/100,y=t=>frame.height*t/100;
    function path(from,to,d,kind='route'){
      const tip=kind==='reading'?'':' marker-end="url(#zm-tip)"';
      sections.push(`<g class="zm-${kind}" data-ends="${from} ${to}"><path class="zm-outline" d="${d}"/><path class="zm-line" d="${d}"${tip}/></g>`);
    }
    // Bend the trails around the landmarks. Dotted walks have no implication arrow.
    if(tall){
      path('families','group',`M${f.left+15} ${f.bottom} Q${x(54)} ${y(53)} ${g.right-15} ${g.top-3}`);
      path('group','rules',`M${g.left+12} ${g.top} Q${x(1)} ${y(51)} ${r.left+12} ${r.bottom+3}`);
      path('group','synthesis',`M${g.right-16} ${g.bottom} C${x(52)} ${y(69)} ${x(51)} ${y(76)} ${s.right-12} ${s.top-3}`);
      path('rules','complete',`M${r.left+16} ${r.top} C${x(1)} ${r.top-8} ${x(1)} ${c.bottom+10} ${c.left+16} ${c.bottom+3}`);
      path('normal','synthesis',`M${n.x-14} ${n.bottom} C${n.x-20} ${y(92)} ${s.x+20} ${y(92)} ${s.x+14} ${s.bottom+3}`,'tool');
      // Follow the ridge to the right of the fountain, then turn towards the arches.
      path('normal','complete',`M${n.right-12} ${n.top} C${x(100)} ${y(72)} ${x(99)} ${y(53)} ${x(99)} ${y(46)} Q${x(99)} ${y(42.8)} ${x(92)} ${y(42.8)} C${x(64)} ${y(42.8)} ${x(53)} ${y(40)} ${c.right-10} ${c.bottom+3}`,'tool');
      path('complete','open',`M${c.right-12} ${c.top} Q${x(43)} ${y(20)} ${o.right-12} ${o.bottom}`,'reading');
      path('complete','papers',`M${c.right} ${c.y} L${p.left} ${p.y}`,'reading');
      path('papers','open',`M${p.x+12} ${p.top} Q${p.x+12} ${o.y} ${o.right} ${o.y}`,'reading');
    }else{
      path('families','group',`M${f.left} ${f.y} C${x(60)} ${f.y} ${x(60)} ${g.y} ${g.right+4} ${g.y}`);
      path('group','rules',`M${g.x+12} ${g.top} C${x(60)} ${y(63)} ${x(62)} ${y(37)} ${r.right-12} ${r.bottom+4}`);
      path('group','synthesis',`M${g.right-12} ${g.top} Q${x(62)} ${s.y} ${s.left-4} ${s.y}`);
      path('rules','complete',`M${r.left+14} ${r.bottom} C${x(32)} ${y(33)} ${x(32)} ${y(38)} ${c.left+14} ${c.top-4}`);
      path('normal','synthesis',`M${n.right-12} ${n.bottom} C${x(97)} ${y(36)} ${x(97)} ${y(46)} ${s.right-12} ${s.top-4}`,'tool');
      // Take the high pass over the bridge to keep the solid trails separate.
      path('normal','complete',`M${n.left} ${n.y} C${x(64)} ${y(28)} ${x(62)} ${y(11.5)} ${x(43)} ${y(11.5)} S${x(25)} ${y(36)} ${c.left-4} ${c.y-8}`,'tool');
      path('complete','open',`M${c.left} ${c.y+6} Q${x(20)} ${c.y} ${o.right-12} ${o.bottom}`,'reading');
      path('complete','papers',`M${c.left+14} ${c.bottom} C${x(24)} ${y(57)} ${x(32)} ${p.y} ${p.right} ${p.y}`,'reading');
      path('papers','open',`M${p.left+12} ${p.top} C${x(1)} ${y(68)} ${x(1)} ${y(34)} ${o.left+12} ${o.bottom}`,'reading');
    }
    scene.querySelector('.zm-trails > g').innerHTML=sections.join('');
  }
  function render(){
    el.innerHTML=landscape();
    $('#content').focus({preventScroll:true});
    const scene=el.querySelector('.zm'),example=$('#zm-example');
    scene.querySelector('.zm-group').onclick=()=>example.showModal();
    example.onclick=e=>{
      if(e.target!==example)return;
      const r=example.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)example.close();
    };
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
  return {render,leave};
})();
