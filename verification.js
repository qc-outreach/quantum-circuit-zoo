'use strict';
// A published theorem, a checked formalisation and approval of that
// formalisation are separate facts. Track the latter two per claim.
const proofStatus=(()=>{
  const repo='https://github.com/qc-outreach/EquaCert';
  const {results,sources,approvals,releaseReview}=proofRecords;
  const labels={none:'Unverified',machine:'Machine verified',human:'Human reviewed'};
  const meanings={
    none:'No matching machine-checked proof is recorded in the Zoo.',
    machine:'A proof assistant checked this claim. Human approval is pending.',
    human:'A proof assistant checked this claim and a human reviewed the formalisation.'
  };
  const glyphs={
    none:'<circle cx="12" cy="12" r="9"/><path d="M8.5 12h7"/>',
    machine:'<rect x="2" y="3" width="20" height="14" rx="2.5"/><path d="m8 10 2.6 2.6L16 7.3M12 17v4M8 21h8"/>',
    human:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 7 0 0 1 11-5.7M13 18l3 3 6-7"/>'
  };
  const icon=state=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[state]+'</svg>';
  const terms={normal:'Normal form',synthesis:'Synthesis',complete:'Completeness',minimal:'Independence',minimum:'Minimum size'};
  const edition=id=>({dyadic:'cxr',dyadicx:'dyadic',affcore:'affine0',afflinear:'affine'})[id]||id;
  // Unlike the family index the matrix groups the three phase degrees.
  const matrix=id=>({ch:'realch',affine:'affine affquadratic affcubic'})[id]||id;
  const scopeLabels={controlledonewire:'Thm 3.33',cnotcat:'Prop. C.26',integral:'3 qubits',
    bscs:'3 qubits',tofhad:'3 qubits',bst:'2 qubits'};
  const scope=(id,kind)=>kind==='complete'?scopeLabels[id]||terms.complete:terms[kind];
  const matrixRecord=id=>Object.hasOwn(proofRecords.matrix||{},id)?proofRecords.matrix[id]:null;
  function record(id,kind){
    if(kind==='normal'||kind==='synthesis'){
      const records=proofRecords[kind];
      return Object.hasOwn(records||{},id)?records[id]:null;
    }
    if(matrixRecord(id))return matrixRecord(id);
    return kind==='minimal'&&Object.hasOwn(proofRecords.indexedMinimal||{},id)?
      proofRecords.indexedMinimal[id]:results[id];
  }
  function confirmed(id,kind){
    if(kind!=='normal'&&kind!=='synthesis')return false;
    const c=proofRecords.collaboratorReview,p=record(id,kind);
    if(!c||!p?.scope)return false;
    if(!p.source)return c.unlinked?.[kind]?.includes(id)===true;
    return p.source==='archive'&&c.revision===sources.archive.revision&&c[kind]?.includes(id)===true;
  }
  const eligible=(id,kind,w)=>{
    const entry=record(id,kind);
    if(kind==='normal'||kind==='synthesis'){
      if(w!==0||!entry)return false;
      if(!entry.source)return confirmed(id,kind);
      return !!(entry.agda||entry.lean||entry.declarations?.length)&&
        /^[a-f0-9]{40}$/.test(sources[entry.source]?.revision);
    }
    if(!['complete','minimal'].includes(kind))return false;
    if(matrixRecord(id))return kind==='complete'&&w===0;
    if(!Object.hasOwn(results,id)&&!(kind==='minimal'&&entry?.indexedOnly))return false;
    if(!Number.isInteger(w)||w<0)return false;
    // A new index entry is evidence only for its stated scope. Never infer
    // individual width cells by extracting numbers from prose.
    if(entry.indexedOnly&&w)return false;
    if(kind==='minimal'){
      const limit={ct:1,cs:2,qutrit:2}[id]||Infinity;
      return !!entry.independence&&w<=limit;
    }
    const width={bst:2,bscs:3,tofhad:3,integral:3}[id];
    return !w||(width?w===width:w<=({rev:4,ct:2,cs:3}[id]||Infinity));
  };
  // Author review of a published result and approval of a merged PR
  // are separate forms of evidence. Both are pinned to a proof revision.
  function releaseEntry(id,kind){
    if(!releaseReview||record(id,kind).source!=='archive'||
       releaseReview.revision!==sources.archive.revision)return;
    if(kind==='complete'&&matrixRecord(id))return releaseReview.matrix?.[id];
    return releaseReview[kind]?.[id];
  }
  // No automatic promotion on merge or on a successful Actions run.
  function state(id,kind='complete',w=0){
    const ids=id.split(' ');
    if(!ids.every(key=>eligible(key,kind,w)))return 'none';
    return ids.every(key=>{
      if(confirmed(key,kind)||releaseEntry(key,kind))return true;
      const a=approvals[key]?.[kind];
      return a?.revision===sources[record(key,kind).source].revision&&
        a.review?.startsWith(repo+'/pull/')&&/^\d+#pullrequestreview-\d+$/.test(a.review.slice((repo+'/pull/').length))&&
        a.merge?.startsWith(repo+'/commit/')&&/^[a-f0-9]{40}$/.test(a.merge.slice((repo+'/commit/').length));
    })?'human':'machine';
  }

  function legend(caption='Formal verification'){
    return '<div class="pv-key"><strong>'+esc(caption)+'</strong>'+
      Object.keys(labels).map(k=>'<span class="pv-'+k+'" title="'+esc(meanings[k])+'">'+icon(k)+labels[k]+(k==='machine'?' · pending approval':'')+'</span>').join('')+'</div>';
  }
  function aboutKey(){
    const descriptions={
      none:meanings.none,
      machine:'The formal proof has passed machine checking and awaits human approval.',
      human:meanings.human
    };
    return '<dl class="pv-guide">'+Object.keys(labels).map(k=>
      '<dt class="pv-status pv-'+k+'">'+icon(k)+labels[k]+'</dt><dd>'+descriptions[k]+'</dd>'
    ).join('')+'</dl>';
  }
  const normalForm=id=>typeof normalData!=='undefined'&&normalData.forms.find(f=>f.id===id);
  function mark(id,kind='complete',w=0,compact=false,subject='',claim=null){
    const status=state(id,kind,w);
    const label=claim?[claim.label,claim.limit].filter(Boolean).join(' · '):w?terms[kind]:scope(id,kind);
    const caption=claim?'<span class="width-result-badge '+kind+'">'+esc(claim.label)+
      (claim.limit?'<span>'+esc(claim.limit)+'</span>':'')+'</span>':
      compact?'':'<span>'+(kind==='normal'?'':esc(label)+' · ')+labels[status]+'</span>';
    const form=kind==='normal'&&normalForm(id);
    const what=[record(id,kind)?.title||form?.name||subject,w?(w===5?'5+':w)+' '+(w===1?'wire':'wires'):''].filter(Boolean).join(' · ');
    const title=[what,label,labels[status],meanings[status]].filter(Boolean).join(' · ');
    return '<button type="button" class="pv-mark pv-'+status+(compact?' pv-small':'')+'" data-proof-id="'+esc(id)+'" data-proof-kind="'+kind+
      '" data-proof-width="'+w+'" aria-haspopup="dialog" aria-label="'+esc(title)+'" title="'+esc(title)+'">'+
      icon(status)+caption+'</button>';
  }
  // For a multi-claim paragraph, the caller supplies the exact last words
  // of the statement. Never guess a boundary from punctuation or an author.
  function after(html,badge,ending){
    if(!badge)return html;
    if(!ending)return html+badge;
    const tail=esc(ending),at=html.indexOf(tail);
    if(at<0)return html;
    const end=at+tail.length;
    return html.slice(0,end)+badge+html.slice(end);
  }
  // Width zero looks up the published claim at its recorded scope. The
  // selected cell can concern a different theorem or an open question.
  function byResult(m,claim){
    const paper=PAPERS[m.paper];
    return mark(matrix(m.id),claim.kind,0,true,m.name+' · '+paper.short+' ('+citationYear(paper)+')',claim);
  }
  // Share the claim and its edition across badges, counts and evidence filters.
  function completenessId(id,topic=theoryById(id)){
    if(byPresentation.get(id)?.role||(topic&&topic.status!=='complete'))return null;
    return edition(id);
  }
  function hasEvidence({id,topic}){
    const claim=completenessId(id,topic);
    return claim!==null&&state(claim)!=='none';
  }
  function forEntry(id,compact=false){
    const claim=completenessId(id);
    return claim===null?'':mark(claim,'complete',0,compact);
  }
  const countLabels={none:'unverified',machine:'machine-verified',human:'human-reviewed'};
  function summary(list){
    // A paper can contain several results in different review states.
    const counts={};
    for(const s of list){
      const claim=completenessId(s.id,s.topic);
      if(claim===null)continue;
      const k=state(claim);
      counts[k]=(counts[k]||0)+1;
    }
    return Object.entries(counts).map(([k,n])=>{
      const text=n+' '+countLabels[k]+' completeness '+(n===1?'result':'results')+
        (k==='machine'?' awaiting human approval':'');
      return '<span class="pv-count pv-'+k+'" role="img" aria-label="'+text+'" title="'+text+'">'+icon(k)+n+'</span>';
    }).join('');
  }
  const source=(url,text)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(text)+' ↗</a>';
  function evidence(id,kind,w){
    const p=record(id,kind),pin=sources[p.source],review=approvals[id]?.[kind];
    const links=[];
    const confirmation='<p>A collaborator confirmed the human review of this formalisation.</p>';
    if(!pin&&confirmed(id,kind)){
      return '<section><h3>'+esc(p.title)+'</h3><p>'+esc(p.scope)+'</p>'+confirmation+
        '<p>The Zoo has no public proof link for this result yet.</p></section>';
    }
    for(const lang of ['agda','lean']){
      const proof=kind==='minimal'&&lang==='lean'?p.independenceLean:p[lang];
      if(!proof)continue;
      const paths=[proof].flat();
      paths.forEach((path,i)=>{
        if(paths.length>1&&w&&i+1!==w)return;
        const name=(lang==='lean'?'Lean':'Agda')+(paths.length>1?' · '+(i+1)+' bit'+(i?'s':''):'');
        links.push(source(repo+'/blob/'+pin.revision+'/'+path,name));
      });
    }
    for(const [label,path] of p.declarations||[])links.push(source(repo+'/blob/'+pin.revision+'/'+path,label));
    if(pin.run)links.push(source(repo+'/actions/runs/'+pin.run,'GitHub Actions'));
    const entry=releaseEntry(id,kind);
    let account='';
    if(confirmed(id,kind)){
      account=confirmation;
    }else if(entry){
      const reversible=entry==='§6';
      account=reversible?
        '<p>The EquaCert authors worked through the reversible-circuit proof after Agda checked it (§6).</p>':
        '<p>The EquaCert authors checked the Agda definitions and theorem statement against the source paper (Table 1, row '+entry+').</p>';
      links.push(source('https://arxiv.org/pdf/2612.27300v1#page='+(reversible?18:10),'Author review'),
        source('https://doi.org/10.5281/zenodo.24562505','Archive v1.0.0'));
    }else if(state(id,kind,w)==='human'){
      links.push(source(review.review,'Human approval'),source(review.merge,'Merge'));
    }
    const note=kind!=='normal'&&['cxr','dyadic','makqubit','makreal','orderedQ','orderedR','cnot'].includes(id)?
      '<p>The minimum number of rules is a separate claim.</p>':'';
    const extra=kind==='complete'&&p.lemmas?.length?
      '<details><summary>Other machine-checked statements in this family ('+p.lemmas.length+')</summary>'+
      p.lemmas.map(item=>'<section><h3>'+esc(item.title)+'</h3><p>'+esc(item.scope)+'</p>'+
        '<div class="pv-links">'+source(repo+'/blob/'+pin.revision+'/'+item.agda,'Agda')+'</div></section>').join('')+
      '</details>':'';
    return '<section><h3>'+esc(p.title)+'</h3><p>'+esc(kind==='minimal'?p.independence:p.scope)+'</p>'+note+account+
      '<div class="pv-links">'+links.join('')+'</div>'+extra+'</section>';
  }
  // A few rules have larger-width proofs even though the full list does not.
  function partial(id){
    const p=results[id],part=p?.partial;
    if(!part)return '';
    const base=repo+'/blob/'+sources[p.source].revision+'/';
    return '<p>Machine verified for '+esc(part.rules)+' only. '+
      source(base+part.agda,'Agda')+' · '+source(base+part.lean,'Lean')+'</p>';
  }
  function details(id,kind,w){
    const k=state(id,kind,w);
    let explanation;
    if(k!=='none')explanation=id.split(' ').map(key=>evidence(key,kind,w)).join('');
    else if(kind==='normal'){
      const form=normalForm(id),entry=record(id,kind),part=entry?.partial;
      explanation=(form?'<section><h3>'+esc(form.name)+'</h3><p>'+esc(form.guarantee)+'</p></section>':'')+
        '<p>A formal proof of completeness for the same circuit family may use a different normal form.</p>';
      if(part&&sources[entry.source]){
        explanation+='<p>'+esc(part.scope)+'</p><div class="pv-links">'+
          source(repo+'/blob/'+sources[entry.source].revision+'/'+part.agda,'Agda · Decomposition')+'</div>';
      }
    }else if(kind==='synthesis'){
      explanation='<p>A formal proof for the same gate set may cover a different synthesis algorithm.</p>';
    }else explanation='<p>The publication may still contain a mathematical proof. Diagram checks and numerical tests do not establish this claim.</p>';
    return '<div class="pv-body"><form method="dialog"><button aria-label="Close verification details" autofocus>×</button></form>'+
      '<h2 id="pv-title">'+esc(terms[kind])+' verification</h2>'+
      '<div class="pv-status pv-'+k+'">'+icon(k)+labels[k]+'</div><p>'+meanings[k]+'</p>'+explanation+
      '<details><summary>What do the icons mean?</summary>'+
      Object.keys(labels).map(v=>'<div class="pv-status pv-'+v+'">'+icon(v)+labels[v]+'</div><p>'+meanings[v]+'</p>').join('')+
      '<p>Human review concerns the formalisation. Peer review of the paper alone does not qualify.</p></details></div>';
  }
  if(typeof document!=='undefined'&&document.addEventListener){
    document.addEventListener('click',event=>{
      const button=event.target.closest('button[data-proof-id]');
      if(!button)return;
      const {proofId,proofKind,proofWidth}=button.dataset;
      const view=document.createElement('dialog');
      view.className='pv-dialog';
      view.setAttribute('aria-labelledby','pv-title');
      view.innerHTML=details(proofId,proofKind,Number(proofWidth));
      view.addEventListener('click',e=>{if(e.target===view)view.close()});
      const close=()=>view.close();
      window.addEventListener('hashchange',close);
      view.addEventListener('close',()=>{
        window.removeEventListener('hashchange',close);
        view.remove();
      },{once:true});
      document.body.append(view);
      view.showModal();
    });
  }
  return {icon,legend,aboutKey,mark,after,forEntry,byResult,summary,hasEvidence,partial,details,state,edition};
})();
