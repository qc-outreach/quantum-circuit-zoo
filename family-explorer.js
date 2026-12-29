'use strict';
// The overview is intentionally sparse. A selected family also draws the
// connections present only in a subject diagram, in the same coordinate system.
const familyExplorer=(()=>{
  const tags={
    inclusion:'Implement exactly',translation:'Change representation',
    quotient:'Ignore global phase',comparison:'Share operations or laws'
  };
  const names={inclusion:'Inclusion',translation:'Translation',quotient:'Quotient',comparison:'Shared structure'};
  function symbol(type,reverse=false){
    const end=type==='inclusion'?'<path d="M25 2L34 7L25 12Z" fill="currentColor" stroke="none"/>':
      type==='translation'?'<path d="M2 2V12 M26 2L33 7L26 12"/>':
      type==='quotient'?'<path d="M20 2L27 7L20 12M26 2L33 7L26 12"/>':'';
    return `<svg class="fx-mark" viewBox="0 0 36 14" width="36" height="14" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-width="1.8"${reverse?' transform="translate(36 0) scale(-1 1)"':''}>
      <path d="M1 7H${type==='comparison'?35:32}"${type==='comparison'?' stroke-dasharray="5 4"':type==='translation'?' stroke-dasharray="9 3"':type==='quotient'?' stroke-dasharray="1.8 3.2"':''}/>${end}</g></svg>`;
  }
  function legend(view,interactive){
    const html=Object.keys(names).filter(t=>view.edges.some(e=>e.type===t)).map(t=>{
      const key=symbol(t)+'<span><b>'+names[t]+'</b><small>'+tags[t]+'</small></span>';
      return interactive?'<button type="button" data-rel="'+t+'" aria-pressed="false" title="Isolate '+names[t].toLowerCase()+' connections">'+key+'</button>':'<span>'+key+'</span>';
    }).join('');
    return '<div class="fx-legend" role="group" aria-label="Connection types">'+html+'</div>';
  }
  const idOf=e=>e.a+'-'+e.b;
  const other=(e,id)=>e.a===id?e.b:e.a;
  const extraBends={
    'superg-ct':[[420,112],[420,236],[327,236]],
    'qubit-ct':[[675,121],[435,121],[435,267]],
    'rev-tofhad':[[915,112],[605,112]],
    'tofhad-ct':[],
    'exactqc-isometries':[[638,641],[638,406]],
    'realch-mixedtoffoli':[[813,369],[1096,369]]
  };
  let compiled;
  function catalogue(){
    if(!compiled){
      const unique=new Map();
      for(const view of Object.values(allFamilyViews)){
        for(const e of view.edges){
          if(!unique.has(idOf(e)))unique.set(idOf(e),e);
        }
      }
      compiled=[...unique.values()];
    }
    return compiled;
  }
  const priority=['qubit-ct','real-qubit','gaussian-superg','ct-exactqc','prime-qutrit','prime-polycontrol','exactqc-projectiveqc'];
  function near(id){
    const pos=e=>priority.includes(idOf(e))?priority.indexOf(idOf(e)):100;
    return catalogue().filter(e=>e.a===id||e.b===id).sort((a,b)=>pos(a)-pos(b));
  }
  function focusView(focus){
    // Keep every audited connection searchable and in the text equivalent.
    // Secondary routes are visible on focus or when isolating a relation.
    const extra=catalogue().filter(e=>!mapOfFamilies.edges.includes(e))
      .map(e=>({...e,bends:extraBends[idOf(e)],supplementary:e.a!==focus&&e.b!==focus}));
    return {...mapOfFamilies,overview:true,edges:[...mapOfFamilies.edges,...extra]};
  }
  function currentEdge(id){
    return near(id).find(e=>idOf(e)===hashParams().get('edge'));
  }
  function openEdge(e,focus){
    const owner=focus===e.a||focus===e.b?focus:e.a;
    const url=graphFocusURL(owner)+'&edge='+idOf(e);
    if(location.hash===url)familyPage('all',owner);
    else location.hash=url;
  }
  function mapKey(id,previous){
    const {width,height,positions,edges}=focusView(id);
    const links=edges.filter(e=>!e.supplementary).map(e=>'<path d="'+graphPath(graphPorts({positions,box:[62,28]},e))+'"/>').join('');
    const nodes=Object.entries(positions).map(([key,[x,y]])=>{
      const active=key===id;
      return `<circle cx="${x}" cy="${y}" r="${active?48:key===previous?34:22}" class="${active?'fx-here':key===previous?'fx-last':''}"/>`;
    }).join('');
    return `<button class="fx-mini" type="button" title="Show ${esc(familyName(id))} on the full graph" aria-label="Locate ${esc(familyName(id))} on the full graph">
      <svg viewBox="0 0 ${width} ${height}" aria-hidden="true"><g>${links}</g>${nodes}</svg>Full graph</button>`;
  }
  function groups(id,all,chosen,previous){
    const primary=new Set();
    if(chosen)primary.add(chosen);
    const prev=all.find(e=>other(e,id)===previous);
    if(prev)primary.add(prev);
    // Keep an example of each available relation before filling spare slots.
    for(const t of Object.keys(names)){
      const sample=all.find(e=>e.type===t);
      if(sample)primary.add(sample);
    }
    for(const e of all)if(primary.size<3)primary.add(e);
    const row=e=>{
      const key=other(e,id),scope=e.scope?' <small>'+esc(e.scope)+'</small>':'';
      const url=graphFocusURL(key)+'&via='+id;
      const label=esc(graphLabel(e,familyName));
      return `<div class="fx-pair" data-kind="${e.type}"${primary.has(e)?'':' data-extra hidden'}>
        <details${chosen===e?' open':''}><summary aria-label="Explain ${label}" title="Explain this connection">
        ${symbol(e.type,e.b===id)}${scope}<span>Why?</span></summary>
        <div class="fx-why"><b>${label}</b><p>${esc(e.why)}</p></div></details>
        <a href="${url}">${esc(familyName(key))}</a></div>`;
    };
    return Object.keys(names).map(t=>{
      const edges=all.filter(e=>e.type===t);
      if(!edges.length)return '';
      edges.sort((a,b)=>Number(primary.has(b))-Number(primary.has(a)));
      return '<section class="fx-relations" data-kind="'+t+'"><h3>'+names[t]+'</h3>'+edges.map(row).join('')+'</section>';
    }).join('')+(all.length>primary.size?`<button type="button" class="fx-more" aria-expanded="false">Show all ${all.length} connections</button>`:'');
  }
  function reader(id){
    if(!id)return '';
    const n=familyGlossary.get(id),params=hashParams(),all=near(id);
    const previous=familyKey(params.get('via')),chosen=currentEdge(id);
    const gateNumber=params.has('gate')?Number(params.get('gate')):-1;
    const item=(def,index)=>{
      const active=gateNumber===index;
      return `<button class="fx-term" type="button" data-term="${index}" aria-expanded="${active}" aria-controls="fx-definition" title="${esc(def.name)}">${def.label}</button>`;
    };
    const shortcuts={ct:['fragments','Clifford+T fragments'],exactqc:['angles','Angles & channels'],cqc:['control','Control'],polycontrol:['control','Control']};
    const chapter=shortcuts[id];
    return `<section class="fx-reader" aria-labelledby="fx-name">
      <div class="fx-heading">
        <div><h2 tabindex="-1" id="fx-name">${esc(familyName(id))}</h2>
          <a class="fx-open-family" href="${esc(familyResultsURL(id,'all','full'))}" aria-label="Open family page for ${esc(familyName(id))}">Open family page →</a>
        </div>${mapKey(id,previous)}
      </div>
      <div class="fx-gates">${n.gates.map(item).join('')}</div>
      ${n.group?'<div class="fx-group">'+esc(n.group.name)+' '+item(n.group,n.gates.length)+'</div>':''}
      <div id="fx-definition" aria-live="polite" hidden></div>
      <p class="fx-intro">${n.intro}</p>
      <p class="fx-result">${n.sources.map(familySources.external).join('<br>')}</p>
      <div class="fx-links"><a href="${familyResultsURL(id,'all','full')}&amp;show=references">${familySources.referenceLabel(id)} →</a>
      <a href="${familyCompletenessURL(circuitFamilies.get(id))}">Completeness →</a>
      ${chapter?'<a href="#families/'+chapter[0]+'">'+chapter[1]+' →</a>':''}</div>
      <div class="fx-related">${groups(id,all,chosen,previous)}</div>
      </section>`;
  }
  function bindReader(id,port,board){
    const panel=$('.fx-reader'),n=familyGlossary.get(id);
    const def=$('#fx-definition'),buttons=[...panel.querySelectorAll('[data-term]')];
    function describe(index){
      const selected=index===n.gates.length?n.group:n.gates[index];
      buttons.forEach((b,i)=>b.setAttribute('aria-expanded',i===index));
      def.hidden=!selected;
      def.innerHTML=selected?'<strong>'+esc(selected.name)+'</strong><div>'+selected.detail+'</div>':'';
    }
    buttons.forEach((b,i)=>{
      if(b.getAttribute('aria-expanded')==='true')describe(i);
      b.onclick=()=>describe(b.getAttribute('aria-expanded')==='true'?-1:i);
    });
    const extra=panel.querySelector('.fx-more');
    if(extra){
      const initial=extra.textContent;
      extra.onclick=()=>{
        const expanded=extra.getAttribute('aria-expanded')!=='true';
        extra.setAttribute('aria-expanded',expanded);
        extra.textContent=expanded?'Show fewer':initial;
        panel.querySelectorAll('[data-extra]').forEach(x=>x.hidden=!expanded);
      };
    }
    const items=[...panel.querySelectorAll('.fx-pair details')];
    for(const item of items)item.ontoggle=()=>{
      if(!item.open)return;
      for(const entry of items)if(entry!==item)entry.open=false;
      item.querySelector('.fx-why').scrollIntoView({block:'nearest'});
    };
    panel.querySelector('.fx-mini').onclick=()=>{
      const frame=$('.fx-frame');
      frame.classList.add('fx-wide');
      const room=port.clientHeight*mapOfFamilies.width/mapOfFamilies.height;
      board.style.width=Math.min(room,port.clientWidth)+'px';
      centre(port,board,id);
      const reset=$('#fm-reset');
      reset.textContent='Details';
      port.focus({preventScroll:true});
    };
  }
  function centre(port,board,id){
    const target=board.querySelector('[data-key="'+id+'"]');
    if(!target)return;
    const where=target.getBoundingClientRect(),area=port.getBoundingClientRect();
    port.scrollLeft+=where.left+where.width/2-area.left-area.width/2;
    port.scrollTop+=where.top+where.height/2-area.top-area.height/2;
  }
  function bind(port,board,id,refresh){
    // Static renderers can inspect the complete markup without a DOM.
    if(!board.querySelector)return false;
    const panel=$('.fm-panel'),frame=$('.fx-frame');
    const buttons=[...panel.querySelectorAll('[data-rel]')];
    const types=[...board.querySelectorAll('[data-edge]')],view=focusView(id);
    const menu=$('.fg-connections');
    let active='',before;
    function filter(key){
      if(!active&&key)before=[port.scrollLeft,port.scrollTop];
      active=active===key?'':key;
      board.classList.toggle('fx-filtering',!!active);
      for(const b of buttons)b.setAttribute('aria-pressed',active===b.dataset.rel);
      const connected=new Set();
      for(const el of types){
        const e=view.edges[+el.dataset.edge],off=active?e.type!==active:!!e.supplementary;
        el.classList.toggle('fm-off',off);
        if(!off){connected.add(e.a);connected.add(e.b)}
      }
      board.querySelectorAll('[data-key]').forEach(n=>n.classList.toggle('fm-dim',!!active&&n.dataset.key!==id&&!connected.has(n.dataset.key)));
      menu.querySelectorAll('[data-relation]').forEach(n=>n.hidden=!!active&&active!==n.dataset.relation);
      refresh();
      if(!active&&before){
        [port.scrollLeft,port.scrollTop]=before;
        before=null;
      }else if(active){
        // A single quotient low on the map can otherwise leave a blank panel.
        const area=port.getBoundingClientRect();
        const choices=view.edges.filter(e=>e.type===active);
        const mid=e=>{
          const [a,b]=[e.a,e.b].map(k=>board.querySelector('[data-key="'+k+'"]').getBoundingClientRect());
          return [(a.left+a.right+b.left+b.right)/4,(a.top+a.bottom+b.top+b.bottom)/4];
        };
        const points=choices.map(mid);
        if(!points.some(([x,y])=>x>area.left+25&&x<area.right-25&&y>area.top+25&&y<area.bottom-25)){
          const [x,y]=points[0];
          port.scrollLeft+=x-area.left-area.width/2;
          port.scrollTop+=y-area.top-area.height/2;
        }
      }
    }
    for(const b of buttons)b.onclick=()=>filter(b.dataset.rel);
    function size(px){
      const x=(port.scrollLeft+port.clientWidth/2)/board.offsetWidth;
      const y=(port.scrollTop+port.clientHeight/2)/board.offsetHeight;
      board.style.width=px?px+'px':'';
      if(id)centre(port,board,id);
      else{
        port.scrollLeft=board.offsetWidth*x-port.clientWidth/2;
        port.scrollTop=board.offsetHeight*y-port.clientHeight/2;
      }
    }
    const fit=()=>size(Math.min(port.clientWidth,port.clientHeight*view.width/view.height));
    $('#fm-fit').onclick=fit;
    $('#fm-in').onclick=()=>size(Math.min(2600,Math.round(board.offsetWidth*1.25)));
    $('#fm-out').onclick=()=>size(Math.max(Math.min(port.clientWidth,400),Math.round(board.offsetWidth/1.25)));
    $('#fm-reset').onclick=()=>{
      if(frame.classList.contains('fx-wide')){
        frame.classList.remove('fx-wide');
        $('#fm-reset').textContent='Close';
        size(0);$('#fx-name').focus({preventScroll:true});return;
      }
      if(id){location.hash='#families/all';return}
      filter('');size(0);port.scrollLeft=port.scrollTop=0;
    };
    panel.onkeydown=e=>{
      if(e.key==='Escape'){
        if(active)filter('');
        else if(id)location.hash='#families/all';
      }
    };
    if(id){
      bindReader(id,port,board);
      const target=board.querySelector('[data-key="'+id+'"]');
      target.setAttribute('aria-current','location');
      $('#fx-name').focus({preventScroll:true});
      centre(port,board,id);
      if(currentEdge(id)){
        const open=panel.querySelector('.fx-pair details[open]');
        if(open)open.scrollIntoView({block:'nearest'});
      }
      if(panel.getBoundingClientRect().top<0||panel.getBoundingClientRect().top>innerHeight*.45)
        $('.fg-top').scrollIntoView({block:'start'});
      if(typeof window!=='undefined'&&window.matchMedia('(max-width:800px)').matches){
        const edge=currentEdge(id)&&panel.querySelector('.fx-pair details[open]');
        if(edge)edge.scrollIntoView({block:'center'});
        else panel.querySelector('.fm-zoom').scrollIntoView({block:'start'});
      }
      return true;
    }
    return false;
  }
  return {legend,reader,bind,near,catalogue,focusView,openEdge};
})();

// A change of focus leaves the graph geometry, node links and connection
// descriptions intact. Let the browser reclaim the map when we leave it.
let recentFamilyMap;
function renderFamilyMap(view,focus){
  const id=Object.hasOwn(view.positions,focus)?focus:null;
  const active=familyExplorer.focusView(id);
  const page=el.firstElementChild?.matches('.fm-page')?el.firstElementChild:recentFamilyMap?.deref();
  if(page){
    const board=page.querySelector('.fm-board'),frame=page.querySelector('.fx-frame');
    // Reset zoom, filters and disclosures just as on a fresh visit.
    frame.querySelector('.fx-reader')?.remove();
    frame.classList.remove('fx-wide');
    frame.classList.toggle('fx-active',!!id);
    board.style.width='';
    board.classList.remove('fx-filtering');
    board.querySelector('[aria-current]')?.removeAttribute('aria-current');
    for(const node of board.querySelectorAll('.fm-dim'))node.classList.remove('fm-dim');
    for(const line of board.querySelectorAll('[data-edge]'))
      line.classList.toggle('fm-off',!!active.edges[line.dataset.edge].supplementary);
    for(const row of page.querySelectorAll('[data-relation][hidden]'))row.hidden=false;
    for(const button of page.querySelectorAll('[data-rel][aria-pressed=true]'))button.setAttribute('aria-pressed','false');
    for(const note of page.querySelectorAll('details[open]'))note.open=false;
    page.querySelector('.fg-top').outerHTML=graphHeader('all');
    page.querySelector('#fm-reset').textContent=id?'Close':'Reset';
    if(id)frame.insertAdjacentHTML('beforeend',familyExplorer.reader(id));
    if(page.parentNode!==el)el.replaceChildren(page);
    if(!id)page.querySelector('.fm-port').scrollTo(0,0);
  }else{
    el.innerHTML=`<article class="fg-page fm-page">
    ${graphHeader('all')}
    <section class="fm-panel">
      <div class="fx-toolbar">${familyExplorer.legend(view,true)}
        <div class="fm-zoom" role="group" aria-label="Map size">
          <button type="button" id="fm-out" aria-label="Zoom out">−</button>
          <button type="button" id="fm-fit" title="Show the whole map">Fit</button>
          <button type="button" id="fm-in" aria-label="Zoom in">+</button>
          <button type="button" id="fm-reset">${id?'Close':'Reset'}</button>
        </div>
      </div>
      <div class="fx-frame${id?' fx-active':''}">${mapDrawing(active,'full')}${familyExplorer.reader(id)}</div>
      <div id="fg-hint" class="fx-hidden" role="status"></div>
    </section>
    ${graphConnections(active,'all','full')}
    <p class="fg-note">An inclusion need not be strict. Completeness requires a separate proof.</p>
    ${graphNotes(view)}
    <div class="refs"><a href="#families/fragments">Clifford+T fragments →</a><a href="#map">Completeness by width →</a></div>
  </article>`;
    if(el.firstElementChild){
      for(const node of el.querySelectorAll('.fm-board,.fg-connections'))node.dataset.mathStatic='';
      if(typeof WeakRef==='function')recentFamilyMap=new WeakRef(el.firstElementChild);
    }
  }
  bindGraphHeader('all','full');
  return bindDiagram(active,id);
}
