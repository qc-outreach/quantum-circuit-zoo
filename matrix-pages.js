'use strict';
// A single result is reused by the dimension index and its original paper.
const matrixPages=(()=>{
  const {all,rows,forPaper}=matrixLibrary;
  const href=s=>'#papers/'+s.paper+'/'+s.id;
  const link=s=>'<a href="'+href(s)+'">'+esc(s.name)+'</a>';
  const links=key=>forPaper(key).map(link).join('');
  const {math,guide,generators}=matrixNotation;
  function mode(id){
    const s=all.find(s=>s.existing&&s.id===id);
    return s?'<p class="ml-mode">Mode matrices · Uₙ(ℂ) for n ≥ 1. On the single-photon space, parallel composition is direct sum. '+
      matrixNotation.term(s,'P')+'(φ) multiplies one mode by exp(iφ). The beam splitter '+
      matrixNotation.term(s,'B')+'(θ) acts on adjacent modes.'+
      (s.gates.includes('swaps')?' Wire '+matrixNotation.term(s,'swaps')+' exchange modes structurally.':'')+
      '</p><div class="ml-blocks">'+block('B')+'</div>':'';
  }
  const forFamily=id=>{
    const ids={ct:['mlgrey'],integral:['mlorth'],tofhad:['mlscaled'],fullreal:['mlpi','mlclem'],gaussian:['mlgauss','mlsqrtpi']}[id];
    return ids?rows.filter(s=>ids.includes(s.id)):[];
  };
  const family=id=>{
    const matches=forFamily(id);
    return matches.length?'<div class="refs">'+matches.map(s=>'<a href="'+href(s)+'">'+
      esc(PAPERS[s.paper].short)+' · '+esc(s.table)+' →</a>').join('')+'</div>':'';
  };
  function filters(n,q){
    const params=new URLSearchParams();
    if(valid(n))params.set('n',n);
    if(q)params.set('q',q);
    return params;
  }
  const suffix=p=>p.toString()?'?'+esc(p.toString()):'';
  const valid=n=>/^[1-9][0-9]*$/.test(n)&&Number.isSafeInteger(Number(n));
  const back=key=>{
    const p=hashParams();
    return all.some(s=>s.paper===key)?'<a href="#map/matrix'+suffix(filters(p.get('n'),p.get('q')))+'">Matrix presentations</a>':'';
  };
  // Never infer a circuit width or verification status from a matrix dimension.
  function matches(s,n){
    return !n||(s.only?n===s.only:n>=(s.min||1)&&(!s.max||n<=s.max)&&(!s.even||n%2===0));
  }
  // The same generators can carry different index conventions. Some
  // presentations derive an existing list in another proof language.
  const distinction={
    mlgauss:'19 relation families',
    mlsqrtpi:'19 relations derived in √Π',
    mlpi:'18 families · increasing indices',
    mlclem:'Both orders · (1)–(21), plus (22) only for n = 2',
    mlreverse:'18 families + 2 laws for reversed pairs',
    mlshortreal:'Reduced to 12 families',
    mlorth:'21 families · all four-level K gates',
    mlreduced:'21 families by substitution · one four-level K',
    cvpprs:'Ordered modes · triangular normal form',
    cvpassiveminimal:'Structural swaps · 5 independent rules'
  };
  function indexed(s){
    const p=PAPERS[s.paper];
    return [s.group,s.group.replace('ₙ','(n)'),s.name,distinction[s.id],s.gates,s.where,s.range,p.title,p.short,p.authors,citationYear(p),p.id,s.category,
      'm-level multi-level operators matrix matrices',s.existing?'single photon optics':''].join(' ');
  }
  const keywords=key=>all.filter(s=>s.paper===key).map(indexed).join(' ');
  const citation=p=>p.short+' ('+citationYear(p)+')';
  function grouped(hits,render){
    const category=s=>s.category||'Dyadic and cyclotomic matrices';
    return [...new Set(hits.map(category))].map(group=>{
      const list=hits.filter(s=>category(s)===group);
      return `<section class="ml-group"><h2>${esc(group)}</h2>${render(list,group)}</section>`;
    }).join('');
  }
  function presentations(hits,search){
    // Keep each matrix group together in its original category, even when
    // a reduced presentation appears later in the source catalogue.
    const groups=new Map();
    for(const s of hits){
      if(!groups.has(s.group))groups.set(s.group,[]);
      groups.get(s.group).push(s);
    }
    const ordered=[...groups.values()].flatMap(rows=>rows.sort((a,b)=>comparePaperKeys(a.paper,b.paper)));
    return grouped(ordered,(list,group)=>`
      <div role="table" aria-label="${esc(group)}">
        <div class="ml-grid ml-head" role="row">
          <span role="columnheader">Matrix group</span><span role="columnheader">Dimension</span>
          <span role="columnheader">Generators</span><span class="ml-verification" role="columnheader">Verification</span>
          <span role="columnheader">Reference</span>
        </div>
        ${list.map(s=>{
          const ref=citation(PAPERS[s.paper]);
          return `<div class="ml-line" role="row">
            <div class="ml-grid" role="presentation">
              <span role="rowheader"><a class="ml-group-name" href="${href(s)+search}"><strong>${esc(s.group)}</strong><small>${esc(distinction[s.id]||s.name)}</small></a></span>
              <span class="ml-range" role="cell">${esc(s.range)}${s.restriction?'<small>'+esc(s.restriction)+'</small>':''}</span>
              <span class="ml-letters" role="cell">${generators(s)}</span>
              <span class="ml-verification" role="cell">${proofStatus.mark(s.id,'complete',0,true,s.name)}</span>
              <span class="ml-ref" role="cell">${esc(ref)} ↗</span>
            </div></div>`;
        }).join('')}
      </div>`);
  }

  // Keep the text, anchors and diagrams of closed sets available to native
  // Find. Only build their MathML when the reader needs it.
  function typesetPanel(body){
    if(!body?.hasAttribute?.('data-math-pending'))return;
    paperMath.typeset(body);
    body.removeAttribute('data-math-pending');
  }
  if(typeof window!=='undefined'&&window.addEventListener){
    window.addEventListener('beforeprint',()=>{
      document.querySelectorAll('.ml-content[data-math-pending]').forEach(typesetPanel);
    });
  }

  // The same dimension and group filters drive two different reading tasks.
  // Search whole rule sets so no condition or inherited relation is lost.
  function browse(asRules){
    const params=hashParams();
    const notation=guide(block('example'));
    const controls=`
      <div class="paper-filters">
        <label class="ml-input">Dimension n
          <input type="text" inputmode="numeric" id="ml-n" maxlength="16" placeholder="All" autocomplete="off"></label>
        <label class="search">${icon('search')}<input type="search" id="ml-q" aria-label="Search groups, generators and authors" placeholder="Group or author"></label>
      </div>`;
    const list=`<div class="paper-count"><span id="ml-count" role="status"></span><button class="textbtn" id="ml-clear">Clear filters</button></div>
      <div id="ml-list"></div>`;
    el.innerHTML=asRules?`<article class="rules-gallery matrix-rules">
      ${rulesBanner(true)}
      <div class="wrap research ml-index paper-page theory-detail">
        ${notation}
        ${controls}${list}
      </div>
    </article>`:`<article class="sub research paper-index ml-index">
      ${paperPages.views('matrix')}
      <p class="ml-intro">Completeness here concerns exact matrix products. A circuit presentation requires a separate proof.</p>
      ${notation}
      ${controls}
      ${proofStatus.legend('Matrix completeness')}
      ${list}
    </article>`;
    const field=$('#ml-n'),query=$('#ml-q'),reset=$('#ml-clear');
    field.value=params.get('n')||'';
    query.value=params.get('q')||'';
    // Keep independently opened sets when narrowing a search or returning from a paper.
    const opened=new Set(params.getAll('open'));
    const searchText=new Map(all.map(s=>[s,norm(indexed(s))]));
    // The native toggle event may run after paint. Observe disclosure state
    // only within this list to handle keyboard, click and Find alike.
    if(asRules&&typeof MutationObserver!=='undefined'){
      const disclosures=new MutationObserver(changes=>{
        for(const {target} of changes)if(target.isConnected&&target.open&&target.matches('.ml-set')){
          typesetPanel(target.querySelector('.ml-content'));
        }
      });
      disclosures.observe($('#ml-list'),{subtree:true,attributeFilter:['open']});
    }
    function save(){
      const state=filters(field.value.trim(),query.value.trim());
      if(asRules)for(const s of all)if(opened.has(s.id))state.append('open',s.id);
      saveHash(asRules?'rules/matrix':'map/matrix',state);
    }
    function draw(){
      const n=field.value.trim(),q=query.value.trim(),bad=n&&!valid(n);
      const words=norm(q).split(/\s+/);
      const hits=bad?[]:all.filter(s=>matches(s,Number(n))&&words.every(w=>searchText.get(s).includes(w)));
      reset.hidden=!n&&!q;
      field.setAttribute('aria-invalid',bad?'true':'false');
      const count=$('#ml-count');
      count.hidden=asRules&&reset.hidden;
      count.textContent=bad?'Enter a positive integer for n.':(reset.hidden?'':hits.length+' of ')+all.length+(asRules?' rule sets':' presentations');
      $('#ml-list').innerHTML=bad?'':!hits.length?
        (asRules?'<p>No matching rule sets. Try a different dimension or author.</p>':'<p>No matching presentation. Try a different dimension or author.</p>'):
        asRules?grouped(hits,sets=>ruleHead+sets.map(s=>ruleSet(s,opened.has(s.id))).join('')):
          presentations(hits,suffix(filters(n,q)));
      if(!asRules)paperMath.typeset($('#ml-list'));
      if(asRules)for(const s of hits){
        const panel=$('#result-'+s.id);
        paperMath.typeset(opened.has(s.id)?panel:panel.querySelector('summary'));
        panel.ontoggle=()=>{
          if(!panel.isConnected)return;
          if(panel.open)typesetPanel(panel.querySelector('.ml-content'));
          if(panel.open===opened.has(s.id))return;
          if(panel.open)opened.add(s.id);
          else opened.delete(s.id);
          save();
        };
        if(s.existing)enableArtwork(byPresentation.get(s.id),panel);
      }
      save();
    }
    field.oninput=query.oninput=draw;
    reset.onclick=()=>{field.value=query.value='';draw();field.focus()};
    draw();
  }

  // Local blocks act in the indicated basis order. The untouched coordinates
  // are omitted. Each block exposes its rows to assistive technology.
  // The left side is always a name. The renderer supplies the equality.
  const blocks={
    example:['X[1,3]', '', '0 0 1 0','0 1 0 0','1 0 0 0','0 0 0 1'],
    X:['X', '', '0 1','1 0'],
    H:['H', '√2', '1 1','1 −1'],
    G:['K', '1+i', '1 1','1 −1'],
    T:['K', '2', '1 1 1 1','1 −1 1 −1','1 1 −1 −1','1 −1 −1 1'],
    P:['t[i]', '', '0 ζ⁻ⁱ','ζⁱ 0'],
    B:['B(θ)', '', 'cos θ i sin θ','i sin θ cos θ'],
    R:['R(θ)', '', 'cos θ −sin θ','sin θ cos θ']
  };
  function block(k){
    const [name,denominator,...lines]=blocks[k];
    const label=name+' = '+(denominator?'1/('+denominator+') × ':'')+'matrix, rows '+lines.join(', ')+
      (k==='P'?' direct sum identity on the remaining n − 2 coordinates':'');
    const lhs=paperMath.row(name)+'<mo>=</mo>';
    const factor=denominator?synthesisGuide.row('frac{1}{'+denominator+'}'):'';
    const rhs=paperMath.matrix(lines.map(line=>line.split(' ')))+(k==='P'?paperMath.row('⊕ I_{n−2}'):'');
    return `<span class="ml-block"><math class="sy-formula" aria-label="${esc(label)}">${lhs}${factor}${rhs}</math></span>`;
  }
  // The same labels accompany each disclosure on narrow screens and for screen readers.
  const ruleLabels=['Matrix group','Rule set','Dimension n','Reference'];
  const ruleHead='<div class="ml-rule-head" aria-hidden="true">'+ruleLabels.map(label=>'<span>'+label+'</span>').join('')+'</div>';
  const field=i=>'<small class="ml-key">'+ruleLabels[i]+'</small> ';
  const relationColumns=['Rule Index','Relation'];
  function ruleSet(s,open){
    return `<details class="ml-set" id="result-${s.id}"${open?' open':''}>
      <summary>
        <span class="ml-identity">${field(0)}<strong>${esc(s.group)}</strong> ${field(1)}<span>${esc(s.name)}</span></span>
        <span class="ml-reference">${field(2)}<span class="ml-range">${esc(s.range)}</span> ${field(3)}<span>${esc(citation(PAPERS[s.paper]))}</span></span>
      </summary>
      <div class="ml-result ml-content"${open?'':' data-math-pending'}>
        ${s.existing?opticalRules(s.id):relations(s,relationColumns)}
        <div class="paper-return"><a href="${href(s)}">View result in paper →</a></div>
      </div>
    </details>`;
  }
  function opticalRules(id){
    // Single-photon optics uses its original drawn equations and arrows.
    const t=theoryById(id);
    const [, ...definitions]=resultNotes[id];
    return `${mode(id)}
      <div class="ml-defs">${definitions.map(x=>'<p>'+esc(x)+'</p>').join('')}</div>
      ${sourceDisclosure(id)}${theoryTable(t,-1,id+'-',undefined,relationColumns)}`;
  }
  // Keep the marker on matrix completeness, before remarks about normal
  // forms, notation or separately checked reductions.
  const claimEnds={
    mlgrey:'dimensions 1 to 4.',mlreverse:'Hadamard-Π presentation.',
    mlpairs:'N ≥ 8.',mlfour:'the two-qubit proof.',mleight:'to 48 relations.',
    mlwreath:'r-th roots of unity.',mlmono:'their nonzero entries.'
  };
  function relations(s,columns){
    const {id,paper,name,claim,table,rules,defs}=s;
    const source=s.url||pageURL(paper,s.at);
    const [summary,label,issue,basis,refs]=s.note||[];
    const notes=s.note?sourceDisclosure(id,{summary,entries:[{label,issue,basis,links:refs}]}):'';
    const base=rows.find(x=>x.id===s.inherit);
    return `<p class="result-claim">${proofStatus.after(inlineNotation(claim),proofStatus.mark(id,'complete',0,true),claimEnds[id])}</p>
      <p class="ml-generators"><strong>Generators</strong> ${generators(s)}</p>
      <div class="ml-blocks">${[...s.blocks].map(block).join('')}</div>
      <div class="ml-defs">${defs.map(x=>'<p>'+esc(x)+'</p>').join('')}</div>
      ${notes}
      <div class="law-list"><h3>Relations <span>${ext(source,esc(table)+' ↗')}</span></h3>
      ${base?'<p>Include every relation in <a href="'+href(base)+'">Table 1</a>, together with the following.</p>':''}
      <p class="ml-order">Matrix products act rightmost first. I is the identity.</p>
      <table class="ml-table" aria-label="${esc(name)} relations">
        ${columns?ruleTableHead(columns):''}<tbody>
        ${rules.map(([tag,formula,condition])=>'<tr><th scope="row">'+esc(tag)+'</th><td><span class="ml-equation">'+math(formula)+'</span>'+
          (condition?'<small>'+esc(condition)+'</small>':'')+'</td></tr>').join('')}
      </tbody></table>
      </div>
      ${s.links?'<div class="refs ml-links">'+s.links.map(([u,t])=>ext(u,esc(t)+' ↗')).join('')+'</div>':''}`;
  }
  function section(s,many){
    const {id,paper,group,name,where,page,range}=s;
    const locator=where==='Agda development'?ext(s.url||pageURL(paper,s.at),where+' ↗'):refLink(paper,page,where+' ↗');
    return `<section class="paper-result ml-result" id="result-${id}" tabindex="-1" aria-labelledby="ml-title-${id}">
      <h2 id="ml-title-${id}"><span class="mn-symbol">${esc(group)}</span> · ${esc(name)}</h2>
      <div class="paper-locator">${esc(range)} · ${locator}</div>
      ${relations(s)}
      <div class="paper-return">${back(paper)}${many?'<a href="#papers/'+paper+'">Back to results ↑</a>':''}</div>
    </section>`;
  }
  return {index:()=>browse(false),rules:()=>browse(true),section,links,back,family,forFamily,mode,keywords,matches};
})();
