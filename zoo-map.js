'use strict';
// The routes are ordinary links. The illustration carries no labels or navigation.
const zooMap=(()=>{
  let observer;
  const destinations={
    families:['#families/forest','Circuit families','Choose a gate set <i>G</i>.'],
    rules:['#rules/all','Rewrite rules','Which circuit equalities can I use?'],
    complete:['#map','Completeness','Can these rules prove every valid equality?'],
    synthesis:['#synthesis','Synthesis','How can I build a circuit for a target operation?'],
    normal:['#normal-forms','Normal forms','A standard form can help prove completeness and synthesise circuits.'],
    papers:['#papers','Papers','Where can I read the proofs?'],
    open:['#open','Open problems','What remains unknown?']
  };
  function sign(id){
    const [url,title,question]=destinations[id];
    return `<a href="${url}" class="zm-stop zm-${id}" data-place="${id}">
      <strong>${title}</strong><span>${question}</span></a>`;
  }
  function landscape(){
    return `<section class="zm" aria-labelledby="zm-title" aria-describedby="zm-guide">
      <p hidden id="zm-guide">Start with a circuit family and the group its gates generate. Follow rewrite rules to completeness, or build a circuit by synthesis. Normal forms can help with both tasks.</p>
      <picture aria-hidden="true">
        <source media="(max-width: 48rem)" type="image/avif" srcset="zoo-valley-tall-hd.avif?v=dawn">
        <source media="(max-width: 48rem)" srcset="zoo-valley-tall.webp?v=dawn">
        <source media="(min-resolution: 1.25dppx), (min-width: 1600px)" type="image/avif" srcset="zoo-valley-4k.avif?v=dawn">
        <img src="zoo-valley.webp?v=dawn" fetchpriority="high" width="1672" height="941" alt="">
      </picture>
      <h1 id="zm-title">What would you like to find out?</h1>
      <svg class="zm-trails" width="100%" height="100%" aria-hidden="true">
        <defs>
          <marker id="zm-tip" viewBox="0 0 16 16" markerWidth="16" markerHeight="16" refX="13" refY="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
            <path d="M2 1 14 8 2 15 5 8Z" fill="#104646" stroke="#fff6d8" stroke-width="1.5" stroke-linejoin="round"/>
          </marker>
        </defs>
        <g></g>
      </svg>
      ${sign('families')}
      <button type="button" class="zm-stop zm-group" data-place="group" aria-haspopup="dialog" aria-controls="zm-example">
        <strong>Unitary group <span class="zm-math">⟨<i>G</i>⟩</span></strong>
        <span>At a fixed width, all finite products of gates in <i>G</i> and their inverses.</span>
        <span class="zm-more">See an example →</span>
      </button>
      ${sign('rules')}${sign('complete')}${sign('synthesis')}${sign('normal')}${sign('papers')}${sign('open')}
      <dialog id="zm-example" aria-labelledby="zm-example-title">
        <form method="dialog"><button type="submit" aria-label="Close example" autofocus>×</button></form>
        <h2 id="zm-example-title">One gate, two questions</h2>
        <p>Fix the number of wires. A <strong>gate set</strong> <i>G</i> specifies the gates you may use, including their allowed placements. The <strong>unitary group</strong> <span class="zm-math">⟨<i>G</i>⟩</span> is the smallest group containing them. It includes the identity and allows inverses.</p>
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
    const {families:f,group:g,rules:r,complete:c,synthesis:s,normal:n}=boxes;
    const sections=[];
    function path(from,to,d,tool=false){
      sections.push(`<g class="${tool?'zm-tool':'zm-route'}" data-ends="${from} ${to}"><path class="zm-outline" d="${d}"/><path class="zm-line" d="${d}" marker-end="url(#zm-tip)"/></g>`);
    }
    function down(from,to,offset=0,tool=false){
      const a=boxes[from],b=boxes[to],x=a.x+offset,end=b.top-4,mid=(a.bottom+end)/2;
      path(from,to,`M${x} ${a.bottom} C${x} ${mid} ${b.x} ${mid} ${b.x} ${end}`,tool);
    }
    down('families','group');
    if(tall){
      down('group','rules',-frame.width*.14);
      down('group','synthesis',frame.width*.14);
      down('rules','complete');
      path('normal','synthesis',`M${n.x} ${n.top} L${s.x} ${s.bottom+4}`,true);
      path('normal','complete',`M${n.left} ${n.y} Q${c.right-12} ${n.y} ${c.right-12} ${c.bottom+4}`,true);
    }else{
      path('group','rules',`M${g.right} ${g.y} L${r.left-4} ${r.y}`);
      path('rules','complete',`M${r.x} ${r.top} L${c.x} ${c.bottom+4}`);
      down('group','synthesis');
      path('normal','synthesis',`M${n.left} ${n.y} L${s.right+4} ${s.y}`,true);
      const bend=frame.width*.61;
      path('normal','complete',`M${n.x} ${n.top} C${n.x} ${frame.height*.68} ${bend} ${frame.height*.72} ${bend} ${frame.height*.49} S${bend} ${c.y} ${c.right+4} ${c.y}`,true);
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
    if(typeof ResizeObserver==='undefined')return;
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
