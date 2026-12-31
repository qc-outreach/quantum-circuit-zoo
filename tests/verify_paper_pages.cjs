'use strict';
// Exercise the shipped routes in both entry points. Build expectations from the
// source catalogues so dropping a paper or a result from the index fails here.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

function load(base){
  const nodes=new Map(),location={hash:'#map/papers'};
  function get(key){
    if(!nodes.has(key))nodes.set(key,{querySelector:get,querySelectorAll:()=>[],createElement:()=>({}),prepend(){},
      value:'',innerHTML:'',addEventListener(){},setAttribute(){},insertAdjacentHTML(){},
      focus(){},scrollIntoView(){this.scrolled=true}});
    return nodes.get(key);
  }
  const ctx=vm.createContext({console,URLSearchParams,location,document:get('document'),layoutChoice:'dawn',
    history:{replaceState(a,b,hash){location.hash=hash}},window:{addEventListener(){},scrollTo(){}}});
  const shell=fs.readFileSync(base+'index.html','utf8');
  for(const [,file] of shell.matchAll(/<script defer src="(.+?)\?/g)){
    vm.runInContext(fs.readFileSync(base+file,'utf8'),ctx,{filename:file});
  }
  return vm.runInContext('({circuitFamilies,familyEntry,paperMath,matrixLibrary,proofStatus,sourceNotes,PAPERS,citationYear,comparePaperKeys,problems,LANDSCAPE,widthFamily,FRAGMENTS,scopedFamilySource,catalogueEntries,theories,discreteResults,editionNotes,resultNotes,'+
    'catalogueLink,discreteSource,sourceForLaw,pageURL,esc,$,location,navigate(hash){location.hash=hash;route();return el.innerHTML}})',ctx);
}

const visible=html=>html.replace(/<details\b[^>]*>[\s\S]*?<\/details>/g,'');
const links=html=>new Set(Array.from(html.matchAll(/\shref="([^"]+)"/g),m=>m[1]));
const citations=html=>Array.from(html.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g),m=>[m[1],m[2]]);
for(const base of ['','preview/']){
  const {paperMath,matrixLibrary,proofStatus,sourceNotes,PAPERS,citationYear,comparePaperKeys,problems,LANDSCAPE,widthFamily,FRAGMENTS,scopedFamilySource,catalogueEntries,theories,discreteResults,editionNotes,resultNotes,
    catalogueLink,discreteSource,sourceForLaw,pageURL,esc,$,location,navigate}=load(base);

  // Explicit levels survive Unicode normalisation. Plain C2 remains a rule ID.
  for(const term of ['C₂','C_2','control on 2','C₂(f)']){
    navigate('#rules/all?'+new URLSearchParams({q:term,dim:'Qutrits',family:'Controlled circuits'}));
    assert.deepEqual([...links($('#results').innerHTML)].filter(h=>h.startsWith('#theory/polycontrol/')),
      ['#theory/polycontrol/3','#theory/polycontrol/5'],term);
  }
  navigate('#rules/all?q=C2');
  assert(!$('#results').innerHTML.includes('polycontrol'));
  if(!base){
    for(const topic of ['qudits','control']){
      navigate('#rules/families?topic='+topic+'&search=C₂');
      assert.equal($('#rf-index-list').innerHTML.split('href="#rules/polycontrol"').length,2);
    }
    const found=links(navigate('#explore?q=C₂'));
    assert(found.has('#theory/polycontrol/5')&&found.has('#theory/polycontrol/3'));
  }
  assert.equal(PAPERS.prime.short,'Bian, Li et al.');
  assert.equal(PAPERS.equa.short,'Bian, Li, van de Wetering et al.');
  // Theory entries also present in the rule catalogue are a single result.
  const entries=[...catalogueEntries.filter(s=>s.kind!=='topic'),...theories];
  const index=links(visible(navigate('#map/papers')+$('.paper-list').innerHTML));
  const browseKeys=Array.from($('.paper-list').innerHTML.matchAll(/class="paper-item" href="#papers[/]([^"]+)"/g),m=>m[1]);
  assert.deepEqual(browseKeys,browseKeys.slice().sort(comparePaperKeys));
  assert($('.paper-list').innerHTML.includes(PAPERS.prime.short),'Qudit Clifford credit in the paper list');
  assert($('.paper-list').innerHTML.includes('Bian, Li, van de Wetering et al.'),'EquaCert credit in the paper list');
  assert(index.has('#map'),'Width matrix unavailable from Completeness');
  for(const key of new Set(['cvheurtel',...entries.filter(s=>!s.role).map(s=>s.paper)])){
    assert(index.has('#papers/'+key),'Missing paper '+key);
  }
  for(const s of entries.filter(s=>s.role==='Selected rewrites')){
    const separate=entries.filter(other=>other.paper===s.paper&&!other.role);
    if(!separate.length)assert(!index.has('#papers/'+s.paper),'Selection labelled as completeness '+s.paper);
    else{
      // One paper may also prove completeness for a different gate set.
      assert.equal(s.paper,'comfort');
      assert.deepEqual(separate.map(t=>t.id),['comfort']);
      const item=$('.paper-list').innerHTML.split('href="#papers/'+s.paper+'"')[1].split('</a>')[0];
      assert(item.includes('>1 result<')||item.includes('>1 result '),'Selected rewrites inflated result count');
      assert(navigate('#papers/'+s.paper+'/'+s.id).includes('Selected rewrites · '));
      navigate('#map/papers');
    }
  }
  navigate('#map/papers?q=Makary&topic='+encodeURIComponent(PAPERS.makary.topic));
  const filtered=links($('.paper-list').innerHTML);
  assert(filtered.has('#papers/makary')&&!filtered.has('#papers/minimal'));
  $('#paper-clear').onclick();
  assert(links($('.paper-list').innerHTML).has('#papers/minimal'));
  for(const q of ['https://doi.org/10.1145/513918.514026','doi: 10.1145/513918.514026']){
    navigate('#map/papers?q='+encodeURIComponent(q));
    assert.deepEqual([...links($('.paper-list').innerHTML)].filter(h=>h.startsWith('#papers/')),['#papers/iwamaDAC']);
  }
  for(const [text,key] of [['Original QC','universal'],['Simplified QC','extensions'],['reversed pairs','ch']]){
    navigate('#map/papers?q='+encodeURIComponent(text));
    const hits=$('.paper-list').innerHTML;
    assert(links(hits).has('#papers/'+key)&&hits.toLowerCase().includes(text.toLowerCase()),text);
  }
  for(const path of ['#map','#map/ct/2','#map/ct/2?claim=minimal']){
    $('#matrix').innerHTML='';
    const page=navigate(path);
    assert(links(visible(page)).has('#map/papers'),'Missing link back to By paper');
    assert.doesNotMatch(page,/Related topics/);
    const matrix=$('#matrix').innerHTML;
    assert.match(matrix,/class="width-map"/);
    const mode=path.includes('claim=minimal')?'minimal':'complete';
    const groups=new Map([...matrix.matchAll(/<tbody data-family="([^"]+)">([\s\S]*?)<\/tbody>/g)].map(([,id,html])=>[id,html]));
    assert.equal(groups.size,(matrix.match(/class="width-name"/g)||[]).length);
    const expected={
      qubit:['qubit','orderedQ','makqubit','sqrtpiqubit','selinger'],real:['real','orderedR','makreal','stabilizer'],
      qutrit:['qutrit','li'],ct:['ct','pik','sqrtpict','bst'],cs:['cs','bscs'],cnot:['cnot','dyadic','acr'],
      gaussian:['pikgaussian','sqrtpigaussian'],cyclotomic:['cyclotomic'],channelk:['pikchannels'],
      minimal:['qcsimplified','minimal','alternativeqc','qcoriginal']
    };
    for(const [id,order] of Object.entries(expected)){
      const html=groups.get(id);
      assert.deepEqual([...html.matchAll(/data-presenter="([^"]+)"/g)].map(m=>m[1]),order);
      assert(html.includes('scope="rowgroup" rowspan="'+order.length+'"'));
    }
    assert.doesNotMatch(matrix,/(?:Qubit|Real|Qutrit) Clifford · (?:C[XZ]|Blake|Li)/);
    assert.equal((matrix.match(/data-presenter=/g)||[]).length,LANDSCAPE.length);
    // Compare what a reader sees, without the authors, gate symbols or badges.
    // Identical counts can describe distinct proofs or wiring conventions.
    const labels=new Map();
    for(const m of LANDSCAPE){
      const id=Object.keys(expected).find(key=>expected[key].includes(m.id))||m.id;
      const group=groups.get(id);
      // MathML must not distribute parts of a family name across grid cells.
      assert(group.includes('<span class="width-name">'+esc(m.name)+'</span>'),m.id);
      const row=group.split('</tr>').find(row=>row.includes('data-presenter="'+m.id+'"'));
      const author=PAPERS[m.paper].short+' ('+citationYear(PAPERS[m.paper])+')';
      const source='source-'+m.id;
      const ids=expected[id]||[m.id];
      const size=LANDSCAPE.filter(r=>ids.includes(r.id)&&r.paper===m.paper).length;
      assert.equal(group.split('id="'+source+'"').length,2,source);
      const header=row.split('id="'+source+'" scope="row">')[1].split('</th>')[0];
      const gates=row.split('class="width-gates" headers="'+source+'">')[1].split('</td>')[0];
      assert(header.includes('data-proof-kind="complete"')&&header.includes('data-proof-width="0"'),m.id);
      assert(gates.trim().length>0,m.id);
      assert.doesNotMatch(gates,/<|data-proof|Proof generators/,m.id);
      if(size>1){
        assert.equal(group.split('>'+esc(author)+'</a>').length,2,source);
        assert(group.includes('href="#papers/'+m.paper+'"'));
        assert(header.includes('class="width-variant"'),m.id);
      }else assert(header.includes('>'+esc(author)),m.id);
      const parts=Array.from(row.matchAll(/<(?:span class="width-subtitle"|small(?: class="width-count")?)>([^<]+)</g),match=>match[1]);
      if(ids.length>1||m.id==='prime'){
        assert(parts.length,m.id);
        const description=parts.join(' ');
        const signature=(m.id==='prime'?'qutrit':id)+'/'+description;
        assert(!labels.has(signature),'Indistinguishable from '+labels.get(signature)+': '+m.id);
        labels.set(signature,m.id);
        for(const text of parts)assert(row.includes('aria-label="Show ')&&row.split('aria-label="Show ')[1].split('"')[0].includes(text.split(' · ')[0]),m.id);
      }
      assert.equal(row.split('data-row="'+m.id+'"').length,6);
      if(m.id==='selinger'||m.id==='stabilizer'){
        assert(header.includes('<small>Ordered wires</small>')&&gates.includes('CZ'));
        assert.equal((row.match(/tile redundant/g)||[]).length,mode==='minimal'?4:0);
      }
      if(m.id==='bst'&&mode==='complete')assert.equal((row.match(/tile yes/g)||[]).length,1);
      if(m.theory){
        const n=mode==='minimal'?0:m.id==='sqrtpict'?2:5;
        assert.equal((row.match(/tile yes/g)||[]).length,n,m.id);
        assert.equal((row.match(/tile unknown/g)||[]).length,5-n,m.id);
        if(m.paper==='freequantum')assert(header.includes('Proof generators · ζ')&&header.includes(', V</small>'),m.id);
        if(m.id==='pikgaussian')assert(parts.includes('Π₂ · strong cancellation')&&parts.includes('Direct sums'));
        else assert(parts.includes(m.variant),m.id);
        assert.doesNotMatch(row,/pv-(human|machine)/);
      }
      if(m.id==='ct'&&mode==='complete')assert.equal((row.match(/tile open/g)||[]).length,3);
    }
    // Each distinct presentation has its own claim buttons, even under a shared citation.
    for(const [key,body] of groups){
      const ids=expected[key]||[key];
      const count=ids.reduce((n,id)=>n+1+Number(!!LANDSCAPE.find(m=>m.id===id).minimal),0);
      assert.equal((body.match(/class="width-result-badge /g)||[]).length,count,key);
    }
    assert(matrix.includes('Build SWAP from gates.')&&matrix.includes('Cross wires directly.'));
    for(const [id,variant,n] of [
      ['orderedQ','Ordered wires',8],['makqubit','Structural swaps',7],
      ['orderedR','Ordered wires',10],['makreal','Structural swaps',7],
      ['minimal','QC · 3-angle Euler',10],['alternativeqc','QC′ · 2-angle Euler',10]
    ]){
      const row=matrix.split('</tr>').find(row=>row.includes('data-presenter="'+id+'"'));
      assert(row.includes('<small>'+variant+'</small>'),id);
      if(n)assert(row.includes('>'+n+' rules</small>'),id);
    }
    for(const [id,title] of Object.entries({
      qcoriginal:'Original QC · 18 rules',qcsimplified:'Simplified QC · 11 rules',
      selinger:'Normal form · 15 rules',stabilizer:'Normal form · 16 rules',
      li:'Qutrit CZ · 18 rules',prime:'Odd primes · 16 rules',qutrit:'SUM · 10 rules',
      bst:'20 laws · 2 structural',ct:'CX · 11 rules',bscs:'17 relation families',cs:'Explicit ω₈ · 14 rules',
      acr:'Normal form · 13 rules',cnot:'Independent · 11 rules',dyadic:'Dyadic · 11 rules'
    })){
      const row=matrix.split('</tr>').find(row=>row.includes('data-presenter="'+id+'"'));
      assert(row.includes('<span class="width-subtitle">'+title+'</span>'),id);
      if(id==='dyadic')assert(!row.includes('9 rules'));
    }
    assert.match($('#mapInfo').innerHTML,/Clifford\+T/);
  }

  for(const m of LANDSCAPE){
    navigate('#map/'+m.id+'/2');
    const info=$('#mapInfo').innerHTML;
    assert(links(visible(info)).has('#papers/'+m.paper),'Missing direct paper link for '+m.id);
    const examples=[...links(info)].filter(href=>/^#(?:theory|presentation)\//.test(href));
    const target=m.edition?catalogueEntries.find(s=>s.id===m.edition):null;
    if(m.edition)assert.equal(target.paper,m.paper,m.id);
    assert.deepEqual(examples,m.theory?['#theory/'+m.theory]:target?[target.href]:m.id==='poly'?['#theory/polycontrol/5']:[],m.id);
    if(m.theory){
      assert.equal(theories.find(t=>t.id===m.theory).paper,m.paper);
      assert(links(info).has('#map/family/'+widthFamily[m.id]),m.id);
      assert(links(info).has(pageURL(m.paper,m.page)),m.id);
    }
    assert(info.includes('<h2>'+esc(m.name)+'</h2>'),m.id);
    if(m.paper==='freequantum'){
      const model=({pik:'Π₃',pikgaussian:'Π₂',cyclotomic:'Πₖ',pikchannels:'Πₖ'})[m.id];
      assert(info.includes(model+' generators')&&info.includes('V = √X = HSH'),m.id);
      assert(info.includes('tensor products and direct sums')&&info.includes(esc(m.gates)),m.id);
      assert(info.includes(m.id==='pikchannels'?'Classical control':m.id==='pikgaussian'?'Not needed':'Allowed in proofs'),m.id);
      assert(links(info).has('#families/results/cyclotomic'));
    }else assert(info.includes('<span>Gates</span>')&&!info.includes('Compare Πₖ gate sets'),m.id);
    if(['selinger','stabilizer','orderedQ','orderedR'].includes(m.id))assert(info.includes('build SWAP from the listed gates.'),m.id);
    if(['qubit','real','makqubit','makreal'].includes(m.id))assert(info.includes('A crossing implements SWAP directly.'),m.id);
    if(m.id==='selinger')assert(info.includes('Proposition 7.1')&&info.includes('15 rules'));
    if(['tofhad','bscs'].includes(m.id))assert(info.includes('Bian, Li, van de Wetering et al. · Figure 6'),m.id);
  }

  for(const [id,kind,label,limit] of [
    ['acr','complete','Completeness'],['cnot','minimal','Minimality'],['dyadic','minimum','Minimum size'],
    ['selinger','complete','Completeness'],['stabilizer','complete','Completeness'],
    ['qubit','minimal','Minimality'],['real','minimal','Minimality'],
    ['makqubit','minimum','Minimum size'],['orderedR','minimum','Minimum size'],
    ['ct','minimal','Minimality','1 wire'],['cs','minimal','Minimality','≤ 2 wires'],
    ['qutrit','minimal','Minimality','≤ 2 wires'],['bst','complete','Completeness','2 wires'],
    ['bscs','complete','Completeness','3 wires'],['minimal','minimal','Minimality']
  ]){
    const tag='<span class="width-result-badge '+kind+'">'+label+(limit?'<span>'+limit+'</span>':'')+'</span>';
    for(const query of ['1','2?claim=minimal','5?claim=minimal']){
      navigate('#map/'+id+'/'+query);
      const panel=$('#mapInfo').innerHTML;
      const source='source-'+id;
      const heading=$('#matrix').innerHTML.split('id="'+source+'"')[1].split('</th>')[0];
      assert(heading.includes(tag),id+' row');
      assert(panel.split('class="map-cap"')[0].includes(tag),id+' panel');
      assert(!panel.includes('class="paper-result'), 'Keep the paper page layout out of the width panel');
      if(id==='acr'&&query==='1')assert(!panel.includes('The rules are complete at every circuit width.'));
      if(id==='dyadic')assert(panel.includes('11 rules suffice'));
    }
  }
  for(const [id,claim,theorem] of [
    ['selinger/2','redundant','Makary · §3.2'],['stabilizer/1','yes','Makary · Theorem 5.3'],
    ['orderedQ/3','yes','Theorem 5.3'],['makqubit/3','yes','Theorem 6.3'],
    ['qcoriginal/2','redundant','Proposition 20'],['qutrit/2','yes','Theorem 37'],['qutrit/3','unknown','Theorem 37']
  ]){
    navigate('#map/'+id+'?claim=minimal');
    const info=$('#mapInfo').innerHTML;
    assert(info.includes('map-decision '+claim+'"')&&info.includes(theorem),id);
  }

  // A resolved question should lead to its theorem from old bookmarks as well.
  assert(index.has('#papers/fengrefined'));
  const refined=navigate('#open/mixed-replacement');
  assert(refined.includes(esc(PAPERS.fengrefined.title)));
  assert(links(refined).has(pageURL('fengrefined',6))&&links(refined).has('#papers/feng'));
  assert(links(navigate('#papers/feng')).has('#papers/fengrefined'));
  navigate('#map/feng/3');
  assert(links($('#mapInfo').innerHTML).has('#papers/fengrefined'));
  assert(links(navigate('#families/results/mixedtoffoli')).has('#papers/whitedots'));
  const improved=links(navigate('#papers/syn230511305'));
  for(const id of ['tofhad','integral'])assert(improved.has('#families/results/'+id),id);
  const origins=links(navigate('#papers/syn190806076'));
  for(const id of ['tofhad','integral','fullreal','imaginary','gaussian','superg'])
    assert(origins.has('#families/results/'+id),id);

  // The list is curated independently of the source's mathematical status.
  const openIndex=navigate('#open');
  assert(links(openIndex).has('#contribute/update'));
  assert.match(openIndex,/Literature last reviewed on/);
  // Match each rendered question to the closest topic, paper and locator.
  function checkGroups(entries){
    const markup=$('.records').innerHTML;
    const headings=[],papers=[];
    const blocks=[...markup.matchAll(/<div class="problem-paper">([\s\S]*?)<\/div>/g)];
    const origin=item=>item.sources[0]?.[0];
    for(const directions of [false,true]){
      const section=entries.filter(x=>(x.type==='direction')===directions);
      for(const kind of new Set(section.map(x=>x.kind))){
        headings.push(esc(kind));
        const topic=section.filter(x=>x.kind===kind);
        const keys=[...new Set(topic.map(origin))];
        for(const k of keys.filter(Boolean).sort(comparePaperKeys))papers.push(topic.filter(x=>origin(x)===k));
        if(keys.includes(undefined))papers.push(topic.filter(x=>!origin(x)));
      }
    }
    assert.deepEqual([...markup.matchAll(/class="topic-heading">([^<]+)</g)].map(m=>m[1]),headings);
    assert.equal(markup.includes('class="direction-heading"'),entries.some(x=>x.type==='direction'));
    assert.doesNotMatch(markup,/\bResearch direction\b/);
    assert.equal(blocks.length,papers.length);
    for(const [index,[,block]] of blocks.entries()){
      const group=papers[index],paper=PAPERS[group[0].sources[0]?.[0]];
      const heading=block.match(/<p class="problem-source">(.*?)<\/p>/)[1];
      if(paper)assert(heading.includes(esc(paper.short+' ('+citationYear(paper)+')')),group[0].id);
      else assert.equal(heading,'Compiled by the Zoo');
      const key=origin(group[0]),target='#open?paper='+key;
      const crossTopic=paper&&problems.some(p=>origin(p)===key&&p.kind!==group[0].kind);
      const shortcuts=[...links(heading)].filter(url=>url.startsWith('#open?'));
      assert.deepEqual(shortcuts,crossTopic&&location.hash!==target?[target]:[],group[0].id);
      assert.equal(heading.includes('>All topics for this paper →</a>'),shortcuts.length>0,group[0].id);
      const rows=[...block.matchAll(/<li>(.*?)<\/li>/g)];
      assert.equal(rows.length,group.length);
      for(const [j,{id,type,sources}] of group.entries()){
        const row=rows[j][1];
        assert.equal(row.match(/href="#open\/([^"?]+)/)[1],id);
        assert.equal(row.includes('class="problem-conjecture">Conjecture</span>'),type==='conjecture',id);
        if(!sources.length){
          assert.doesNotMatch(row,/problem-locator/);
          continue;
        }
        const [key,page,where,url]=sources[0];
        assert(links(heading+row).has(esc(url||pageURL(key,page))),id);
        for(const part of where.split(' · ')){
          const shared=group.every(p=>p.sources[0][2].split(' · ').includes(part));
          assert((shared?heading:row).includes(esc(part)),id+' '+part);
        }
      }
    }
  }
  checkGroups(problems);
  const listed=links($('.records').innerHTML);
  assert(!listed.has('#open/mixed-replacement'));
  for(const [id,path] of [['ct','ct/3'],['cs','cs/4'],['bscs','bscs/4'],
    ['tofhad','tofhad/4'],['rev','rev/5'],['independence','rev/4?claim=minimal']]){
    const target='#open/'+id,kept=['ct','cs','bscs'].includes(id);
    assert.equal(listed.has(target),kept,target);
    const page=navigate(target);
    assert.equal(page.includes('href="#contribute/update/'+id+'"'),kept,target);
    if(!kept)assert.deepEqual(links($('.records').innerHTML),listed);
    navigate('#map/'+path);
    const panel=$('#mapInfo').innerHTML;
    assert.match(panel,/Open in source/,path);
    assert.deepEqual([...links(panel)].filter(h=>h.startsWith('#open/')),kept?[target]:[],path);
  }

  // Check all citations, detail routes and contribution contexts, including
  // questions that concern matrix dimensions or algorithmic cost, not widths.
  assert.equal(new Set(problems.map(p=>p.id)).size,problems.length);
  assert.equal(new Set(problems.map(p=>p.title)).size,problems.length);
  const papersWithQuestions=new Set();
  assert(links(navigate('#synthesis')).has('#open?topic=Synthesis'));
  for(const item of problems.filter(p=>p.synthesis)){
    const dest='#synthesis/'+item.synthesis;
    assert(links(navigate('#open/'+item.id)).has(esc(dest)),item.id);
    assert(navigate(dest).includes('class="sy-row"'),dest);
  }
  for(const entry of problems){
    const {id,title,detail,kind,sources,context=[],type}=entry;
    assert.match(id,/^[a-z0-9-]+$/);
    assert(listed.has('#open/'+id)&&kind&&(sources.length||context.length),id);
    assert([undefined,'conjecture','direction'].includes(type),id);
    assert.doesNotMatch(title+' '+detail,/Toffoli(?:\+|–|-)H|seven (?:reversible |Boolean )?rules|Clifford\s+\+/i,id);
    const page=navigate('#open/'+id);
    assert(page.includes(esc(title))&&page.includes(esc(detail)),id);
    if(entry.followUp)assert(links(page).has(entry.followUp[1]),id);
    assert(links(page).has('#contribute/update/'+id),id);
    assert.doesNotMatch(page,/undefined|NaN|\[object Object\]/,id);
    assert.equal(page.includes('Compiled by the Zoo'),sources.length===0,id);
    assert.equal(page.includes('<h2>Background</h2>'),!!context.length,id);
    if(sources.length&&context.length){
      assert(page.indexOf('<h2>Sources</h2>')>=0&&page.indexOf('<h2>Sources</h2>')<page.indexOf('<h2>Background</h2>'),id);
    }
    for(const [key] of sources)papersWithQuestions.add(key);
    for(const [key,num,where,url] of [...sources,...context]){
      assert(Object.hasOwn(PAPERS,key)&&where&&Number.isInteger(num)&&num>=0,id);
      const target=url||pageURL(key,num);
      assert.match(target,/^https:\/\//);
      if(num)assert(target.endsWith('#page='+num),id);
      assert(links(page).has(esc(target))&&links(page).has('#papers/'+key),id);
      if(key==='equa'&&context.some(([k])=>k===key)){
        assert.match(where,/^(Open status|Euler phase correction) · /,id);
        assert(page.includes('EquaCert · '+where),id);
      }
    }
  }
  for(const key of papersWithQuestions){
    navigate('#open?paper='+key);
    checkGroups(problems.filter(x=>x.sources.some(([k])=>k===key)));
    const shown=links($('.records').innerHTML);
    for(const {id,sources} of problems){
      assert.equal(shown.has('#open/'+id+'?paper='+key),sources.some(([k])=>k===key),id);
    }
  }
  // A survey status or erratum must never put the question under that paper.
  navigate('#open?paper=equa');
  const fromEqua=links($('.records').innerHTML);
  for(const id of ['ct','cs','bscs','gaussian','integral','fullreal','superg','greylyn-extension','qutrit-independence']){
    assert(!fromEqua.has('#open/'+id+'?paper=equa'),id);
  }
  for(const [id,key,page] of [['ct','bst',15],['bscs','bscs',12],['gaussian','dyadicunitary',11],
    ['greylyn-extension','greylyn',59],['greylyn-independence','greylyn',59],['qutrit-independence','blake',15]]){
    const item=problems.find(p=>p.id===id);
    assert.equal(item.sources.length,1,id);
    assert.equal(item.sources[0][0],key,id);
    assert.equal(item.sources[0][1],page,id);
    if(id==='ct'||id==='bscs'){
      navigate('#map/'+id+'/'+item.width);
      assert(links(visible($('#mapInfo').innerHTML)).has(pageURL(key,page)),id);
    }
  }
  for(const id of ['cs','integral','fullreal','superg']){
    const item=problems.find(p=>p.id===id);
    assert.equal(item.sources.length,0,id);
    assert(item.context.some(([key,page])=>key==='equa'&&page===12),id);
  }
  assert(links(navigate('#open/ct?paper=bst')).has('#open?paper=bst'));
  navigate('#open');
  const search=$('input');
  search.value='Compiled by the Zoo';
  search.oninput();
  checkGroups(problems.filter(p=>!p.sources.length));
  search.value='Blake Clifford + T';
  search.oninput();
  assert.match($('.records').innerHTML,/#open\/ct-independence\?/);
  search.value='__unmatched__';
  search.oninput();
  assert.match($('.records').innerHTML,/No matches/);
  $('[data-clear]').onclick();
  assert.deepEqual(links($('.records').innerHTML),listed);
  console.log(base+'index.html:',problems.length,'questions and directions across',papersWithQuestions.size,'sources passed.');

  // The headless route harness has no TreeWalker. Exercise the same parser
  // separately, including symbols which can also be grouping syntax.
  const text=html=>html.replace(/<[^>]+>/g,'').replace(/\s/g,'');
  for(const sample of ['F = (H + iI)/√2','P(t) = diag(1, exp(it))','exp(−if)','j(j+1)/2',
    'c ∉ {a,a+1}','G(P,N∪{p},t)','(−π,π]','[0,π)','|+⟩','K[abcd]','D[new m]']){
    const result=paperMath.prose(sample);
    assert.match(result,/^<math class="sy-formula">/,sample);
    assert.equal(text(result),sample.replace(/[\s√]/g,''),sample);
  }
  assert.match(paperMath.prose('words u, v.'),/class="zoo-math-tail"><math [^]*?<\/math>,<\/span>/);
  assert.match(paperMath.prose('|a,b⟩'),/<mrow class="sy-ket">.*<mo>,<\/mo>.*⟩/);
  assert.match(paperMath.prose('√(n!)'),/<msqrt>.*<mo>!<\/mo>.*<\/msqrt>/);
  assert.match(paperMath.prose('x̂²'),/<msup><mover .*<\/mover>.*<mn>2<\/mn>/);
  assert.match(paperMath.prose('LOᵥ'),/<msub><mtext>LO<\/mtext>/);
  assert.match(paperMath.prose('[[u,v],[w,t]]'),/<mtable\b/);
  assert.doesNotMatch(paperMath.prose('Amano’s paper on circuits, p. 12.'),/<math/);
  assert.doesNotMatch(paperMath.prose('a < b < c'),/< b/);
  for(const entry of matrixLibrary.rows)for(const [id,law] of entry.rules){
    const rendered=paperMath.equation(law,entry.paper);
    assert.equal((rendered.match(/<mo>=<\/mo>/g)||[]).length,1,entry.id+' '+id);
    assert.doesNotMatch(rendered,/undefined|<mo>[_^]<\/mo>/,law);
  }

  let total=0,drawings=0,blocks=0;
  for(const [key,paper] of Object.entries(PAPERS)){
    const path='#papers/'+key,html=navigate(path),shown=visible(html);
    for(const [,block] of html.matchAll(/<span class="ml-block">([\s\S]*?)<\/span>/g)){
      blocks++;
      // A label for screen readers cannot replace the visible equals sign.
      assert.match(block,/^<math class="sy-formula" aria-label="[^"]+ = [^"]+">.*<mo>=<\/mo>.*<mtable /,path);
      assert.equal((block.match(/<mo>=<\/mo>/g)||[]).length,1,path);
      const size=(block.match(/<mtr>/g)||[]).length;
      assert(size===2||size===4,path);
      assert.equal((block.match(/<mtd>/g)||[]).length,size*size,path);
      if(block.includes('aria-label="t[i]'))assert.match(block,/<mo>⊕<\/mo>.*<msub><mi>I<\/mi>/);
    }
    assert.equal(links(html).has('#open?paper='+key),papersWithQuestions.has(key),path);
    assert.doesNotMatch(html,/paper-extras|Related presentation|<details\b[^>]*\bml-set\b/,path);
    assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/,path);
    assert(shown.includes(esc(paper.title)),path);
    const byline=html.match(/<p class="authors">([^]*?)<[/]p>/)[1];
    if(paper.id&&paper.venue==='arXiv')assert.equal(byline.split('arXiv').length,2,path);
    if(key==='nf201107970'){
      assert(byline.includes('Akalank Jain, Amolak Ratan Kalra and Shiroman Prakash'));
      assert(html.includes('Published as Shiroman Prakash, Amolak Ratan Kalra, and Akalank Jain'));
      assert(links(html).has('https://doi.org/10.1007/s11128-021-03280-0'));
    }
    const context=html.match(/<summary>Proof sources and context<[/]summary>([^]*?)<[/]details>/);
    if(context){
      const keys=Array.from(context[1].matchAll(/href="#papers[/]([^"]+)"/g),m=>m[1]);
      assert.deepEqual(keys,keys.slice().sort(comparePaperKeys),path);
    }
    assert(shown.includes('href="#contribute/correction/'+key+'">Suggest a correction</a>'),path);
    assert.doesNotMatch(html,/Copy link<\/button>/i,path);
    const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,'Duplicate HTML IDs in '+path);
    for(const [,id] of html.matchAll(/<table [^>]*aria-labelledby="([^"]+)"/g)){
      assert(ids.includes(id),'Missing table heading '+id+' in '+path);
    }
    if(key==='cvheurtel'){
      for(const name of ['cvpassiveminimal','cvvacuum','cvfinitephoton']){
        assert(shown.replace(/<button\b[^>]*data-proof-id=[^]*?<\/button>/g,'').includes(esc(scopedFamilySource[name][1])),name);
      }
    }
    if(key==='equa'){
      for(const f of Object.values(FRAGMENTS))assert(shown.includes(esc(f.circuit)),f.name);
    }
    const expected=[...entries.filter(s=>s.paper===key),...matrixLibrary.forPaper(key)];
    const starts=Array.from(shown.matchAll(/<section\b[^>]*\sid="result-([^"]+)"[^>]*>/g));
    assert.deepEqual(starts.map(m=>m[1]).sort(),expected.map(s=>s.id).sort(),path);
    for(const [i,start] of starts.entries()){
      const id=start[1],s=expected.find(r=>r.id===id),target=path+'/'+id;
      const body=shown.slice(start.index,starts[i+1]?.index);
      const claim=s.group&&s.claim?s.claim:s.kind==='legacy'?discreteResults[id]:s.kind==='edition'?editionNotes[id][1]:resultNotes[id][0];
      const expectedClaim=esc(claim).replace('(√2)^(q)','(√2)<sup>q</sup>');
      assert(body.replace(/<button\b[^>]*data-proof-id=[^]*?<\/button>/g,'').replace(/<a href="#[^"]+">([^<]+)<[/]a>/g,'$1').includes(expectedClaim),'Missing claim at '+target);
      if(expected.length>1)assert(shown.includes('href="'+target+'"'),'Missing jump to '+target);
      if(matrixLibrary.rows.includes(s)){
        assert.equal((body.match(/<th scope="row">/g)||[]).length,s.rules.length,target);
        assert(body.includes(esc(s.range))&&body.includes('href="#map/matrix"'),target);
        assert(links(body).has(esc(s.url||pageURL(key,s.at))),target);
        assert(body.includes('data-proof-id="'+id+'"'),target);
        continue;
      }
      const rows=s.kind?s.rows:s.rules;
      assert.equal((body.match(/<table class="law-table"/g)||[]).length,Number(rows.length>0),target);
      const rendered=Array.from(body.matchAll(/<tr class="scheme"[^>]*>[\s\S]*?<\/tr>/g),m=>m[0]);
      assert.equal(rendered.length,rows.length,target);
      // Check the precise figure or equation, even for citations on the same PDF page.
      const sources=Array.from(rows,row=>{
        if(s.kind==='legacy'){
          const {url,figure}=discreteSource(s,row);
          return [esc(url),'Fig. '+esc(figure)+' ↗'];
        }
        if(s.kind==='edition'){
          const page=row[6]||s.page;
          return [esc(pageURL(s.rulePaper||key,page)),'p. '+page+' ↗'];
        }
        const paper=sourceForLaw(s,row);
        const label=(paper===key?'':PAPERS[paper].short+' · ')+row[4];
        return [esc(pageURL(paper,row[5]||s.page)),esc(label)+' ↗'];
      });
      const shared=sources.length>1 && sources.every(([url,label])=>url===sources[0][0] && label===sources[0][1]);
      if(rows.length){
        const heading=body.match(/<h3 id="[^"]+-laws-title">([\s\S]*?)<\/h3>/);
        assert(heading,target);
        assert.deepEqual(citations(heading[1]),shared?[sources[0]]:[],target);
      }
      for(const [j,row] of rows.entries()){
        const href=s.kind?catalogueLink(s,row):'#theory/'+id+'/'+(j+1);
        assert(links(rendered[j]).has(esc(href)),'Missing link to '+href);
        const refs=rendered[j].match(/<div class="refs">([\s\S]*?)<\/div>/);
        assert(refs,'Missing SVG download container for '+href);
        assert.deepEqual(citations(refs[1]),shared?[]:[sources[j]],href);
        assert.match(rendered[j],/<svg\b[^>]*role="img"/,href);
      }
      drawings+=rendered.length;
      total++;
    }
  }
  // Rewrite rules exposes the relations themselves, including the two optical
  // tables. Compare by position because some source numbers occur twice.
  const rulesPage=navigate('#rules/matrix');
  assert.equal(blocks,matrixLibrary.all.reduce((n,s)=>n+(s.existing?1:s.blocks.length),0));
  const notation=html=>html.match(/<details class="mn-guide">[\s\S]*?<\/details>(?=\s*<div class="paper-filters">)/g)||[];
  const guide=notation(rulesPage);
  assert.equal(guide.length,1);
  assert(guide[0].includes('How to read matrix notation'));
  assert(guide[0].includes('0 0 1 0, 0 1 0 0, 1 0 0 0, 0 0 0 1'));
  const guideText=guide[0].replace(/<[^>]+>/g,'');
  for(const label of ['(−1)[a]','i[a]','ω[a]','λ[a]','X[a,b]','H[a,b]','F[a,b]','(ω⁻¹H)[a,b]',
    '(ωH)[a,b]','H[a,b,c]','(H ⊗ H)[a,b,c,d]','ωIₙ','Iₙ⁄₂ ⊗ H','p and 2p levels','U[A] = Iₙ + V(U − Iₘ)V†']){
    assert(guideText.includes(label),'Missing block definition '+label);
  }
  assert(guide[0].includes('docs/MATRIX-NOTATION.md'));
  assert(guide[0].includes('2405.08136#page=5')&&guide[0].includes('2405.08147#page=3'));
  assert.doesNotMatch(guide[0],/\bundefined\b|\(null\)/);
  const terms=html=>Array.from(html.matchAll(/<button type="button" class="mn-term" aria-description="([^"]+)">([\s\S]+?)<\/button>/g),
    ([,description,label])=>[label.replace(/<[^>]+>/g,''),description]);
  assert.match(rulesPage,/<a [^>]*href="#rules\/matrix"[^>]*aria-current="page"/);
  assert.doesNotMatch(rulesPage,/By circuit family|By rule set|href="#map[^"]*" aria-current/);
  const ruleTables=()=>$('#ml-list').innerHTML;
  const tables=ruleTables();
  const ruleHeaders=html=>Array.from(html.matchAll(/<div class="ml-rule-head"[^>]*>(.*?)<[/]div>/g),
    m=>Array.from(m[1].matchAll(/<span>([^<]+)<[/]span>/g),cell=>cell[1]));
  const labels=['Matrix group','Rule set','Dimension n','Reference'];
  assert.deepEqual(ruleHeaders(tables),[labels,labels,labels]);
  assert.doesNotMatch(tables,/\bundefined\b|\(null\)/);
  const sections=Array.from(tables.matchAll(/<details\b(?=[^>]*\bclass="[^"]*\bml-set\b)[^>]*\sid="result-([^"]+)"[^>]*>/g));
  const ids=Array.from(tables.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,'Duplicate HTML IDs in matrix rules');
  assert.deepEqual(sections.map(m=>m[1]).sort(),Array.from(matrixLibrary.all,s=>s.id).sort());
  const ruleTerms=new Map();
  for(const [i,start] of sections.entries()){
    const id=start[1],s=matrixLibrary.all.find(entry=>entry.id===id);
    // Closed by default, with no exclusive group. Leave correction notes collapsed.
    assert.doesNotMatch(start[0],/\s(?:open|name)\b/,id);
    const panel=visible(tables.slice(start.index+start[0].length,sections[i+1]?.index));
    const summary=panel.match(/^\s*<summary\b[^>]*>([\s\S]*?)<\/summary>/);
    assert(summary&&panel.includes('</details>'),id);
    assert.doesNotMatch(summary[1],/<(?:a|button|input|select)\b/,id);
    const body=panel.slice(summary[0].length).split('</details>')[0];
    assert.deepEqual(Array.from(summary[1].matchAll(/<small class="ml-key">([^<]+)<[/]small>/g),m=>m[1]),labels,id);
    assert.deepEqual(Array.from(body.matchAll(/<th scope="col">([^<]+)<[/]th>/g),m=>m[1]),['Rule Index','Relation'],id);
    const paper=PAPERS[s.paper],year=citationYear(paper);
    const buttons=terms(body);
    ruleTerms.set(id,buttons);
    assert.deepEqual(buttons.map(([label])=>label),s.gates.split(', ').map(g=>g.split(' if ')[0]),id);
    if(id==='mlorth')assert.match(buttons[0][1],/sign of coordinate a/);
    if(id==='mlwreath')assert.match(buttons[0][1],/exp\(2πi\/r\)/);
    if(s.blocks?.includes('G'))assert.match(buttons.find(([g])=>g.startsWith('K['))[1],/exp\(−iπ\/4\)/);
    if(s.blocks?.includes('T'))assert.match(buttons.find(([g])=>g.startsWith('K['))[1],/H ⊗ H/);
    assert.match(year,/^[0-9]{4}[a-z]?$/,id);
    for(const text of [s.group,s.name,s.range,paper.short+' ('+year+')']){
      assert(summary[1].replace(/<[^>]+>/g,'').includes(esc(text)),id+' '+text);
    }
    assert(links(body).has('#papers/'+s.paper+'/'+id),id);
    if(s.existing){
      assert(body.includes('B(θ) = matrix, rows cos θ i sin θ, i sin θ cos θ'));
      assert(body.includes('exp(iφ)'));
      const t=theories.find(entry=>entry.id===id);
      assert.equal((body.match(/<tr class="scheme"/g)||[]).length,t.rules.length,id);
      if(id==='cvpprs')assert.equal((body.match(/aria-label="[^"]* rewrites to /g)||[]).length,t.rules.length,id);
      for(const row of t.rules)assert(links(body).has(esc(pageURL(sourceForLaw(t,row),row[5]||t.page))),id);
      continue;
    }
    assert(links(body).has(esc(s.url||pageURL(s.paper,s.at))),id);
    const rows=Array.from(body.matchAll(/<tr[^>]*>\s*<th scope="row">([^<]+)<\/th>\s*<td>([\s\S]*?)<\/td>/g),
      ([,tag,law])=>[tag,law.replace(/<[^>]+>/g,'').trim()]);
    assert.deepEqual(rows,Array.from(s.rules,([tag,law,condition=''])=>[esc(tag),esc(law+condition)]),id);
  }
  navigate('#rules/matrix?n=4&q=scaled+integral');
  assert.deepEqual(ruleHeaders(ruleTables()),[labels]);
  assert(ruleTables().includes('id="result-mlscaled"')&&!ruleTables().includes('id="result-mlorth"'));
  assert(links(ruleTables()).has('#papers/dyadicorthogonal/mlorth'),'Missing inherited relations');
  $('#ml-q').value='Greylyn';
  $('#ml-q').oninput();
  assert.equal(location.hash,'#rules/matrix?n=4&q=Greylyn');
  assert(ruleTables().includes('id="result-mlgrey"'));
  $('#ml-n').value='5';
  $('#ml-n').oninput();
  assert(!ruleTables().includes('id="result-mlgrey"'));
  $('#ml-clear').onclick();
  assert.equal(location.hash,'#rules/matrix');
  assert.deepEqual(Array.from(ruleTables().matchAll(/\sid="result-([^"]+)"/g),m=>m[1]),sections.map(m=>m[1]));
  // Independent disclosure, filtering, and Back from a paper preserve the chosen sets.
  const toggleSet=(id,open)=>{
    const panel=$('#result-'+id);
    panel.isConnected=true;
    panel.open=open;
    panel.ontoggle();
  };
  toggleSet('mlgrey',true);
  toggleSet('cvpprs',true);
  assert.equal(location.hash,'#rules/matrix?open=mlgrey&open=cvpprs');
  $('#ml-q').value='Greylyn';$('#ml-q').oninput();
  assert(ruleTables().includes('id="result-mlgrey" open'));
  assert(!ruleTables().includes('id="result-cvpprs"'));
  $('#ml-clear').onclick();
  const shared=location.hash;
  navigate('#papers/greylyn/mlgrey');
  navigate(shared);
  assert(ruleTables().includes('id="result-mlgrey" open'));
  assert(ruleTables().includes('id="result-cvpprs" open'));
  toggleSet('mlgrey',false);
  assert.equal(location.hash,'#rules/matrix?open=cvpprs');
  toggleSet('cvpprs',false);
  assert.equal(location.hash,'#rules/matrix');
  navigate('#rules/matrix?open=unknown');
  assert.equal(location.hash,'#rules/matrix');
  assert.equal(ruleTables(),tables);

  // The dimension index links to paper sections, never to wire counts.
  const verified=new Set(['mlgrey','mlgauss','mlorth','mlscaled','mlpi','mlclem']);
  assert(index.has('#map/matrix'));
  assert(links(navigate('#map')).has('#map/matrix'));
  const all=navigate('#map/matrix');
  assert.deepEqual(notation(all),guide);
  const presentationList=$('#ml-list').innerHTML;
  const matrixLabels=new Map();
  for(const s of matrixLibrary.all){
    const row=presentationList.split('href="#papers/'+s.paper+'/'+s.id+'"')[1].split('</a>')[0];
    const subtitle=row.match(/<small>(.*?)<\/small>/)[1];
    const key=[s.group,s.range,s.gates,subtitle].join('|');
    assert(!matrixLabels.has(key),s.id+' overlaps '+matrixLabels.get(key));
    matrixLabels.set(key,s.id);
    if(s.id==='mlclem')assert(subtitle.includes('(22) only for n = 2'));
    if(s.id==='mlsqrtpi')assert(subtitle.includes('19')&&subtitle.includes('√Π'));
  }
  for(const [id,words] of Object.entries({
    exactqc:['Original QC · 18 rules','Simplified QC · 11 rules','three-angle Euler','two-angle Euler'],
    ancillak:['14 rules','12 rules each','AQC · 13 rules'],
    channelk:['15 rules','QC · 14 rules / QC′ · 13 rules','DQC · 14 rules'],
    isometries:['13 rules','IQC · 12 rules'],
    mixedtoffoli:['Original · 5 rules','Rule 8 replaces Rule 5'],
    cvvacuum:['18 rules','19 numbered rules'],cvfinitephoton:['15 rules','16 rules']
  })){
    const page=navigate('#map/family/'+id);
    for(const word of words)assert(page.includes(word),id+' '+word);
  }
  navigate('#map/matrix');
  // Matrix rules and presentations show the same groups and source order.
  const matrixRows=presentationList.split('<div class="ml-line"').slice(1);
  const matrixIds=matrixRows.map(row=>row.match(/href="#papers[/][^/]+[/]([^"]+)"/)[1]);
  assert.deepEqual(sections.map(m=>m[1]),matrixIds);
  for(const [i,id] of matrixIds.entries())assert.deepEqual(terms(matrixRows[i]),ruleTerms.get(id),id);
  for(const group of new Set(matrixLibrary.all.map(s=>s.group))){
    const sets=matrixLibrary.all.filter(s=>s.group===group).sort((a,b)=>comparePaperKeys(a.paper,b.paper));
    const start=matrixIds.indexOf(sets[0].id);
    assert.deepEqual(matrixIds.slice(start,start+sets.length),Array.from(sets,s=>s.id),group);
  }
  for(const [a] of presentationList.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g))assert.doesNotMatch(a,/mn-term/);
  assert.match(all,/href="#map\/matrix" aria-current="page"/);
  assert.doesNotMatch(all+$('#ml-list').innerHTML,/<details\b[^>]*\bml-set\b/);
  const items=links($('#ml-list').innerHTML);
  assert.equal(items.size,matrixLibrary.all.length);
  for(const s of matrixLibrary.all){
    const href='#papers/'+s.paper+'/'+s.id;
    assert(index.has('#papers/'+s.paper)&&items.has(href),href);
    const html=navigate(href);
    assert($('#result-'+s.id).scrolled,href);
    if(s.existing)continue;
    assert.equal(proofStatus.state(s.id)==='human',verified.has(s.id),href);
    assert.equal(proofStatus.state(s.id,'complete',2),'none',href+' counted as two wires');
    if(s.note){
      assert(html.includes('data-note-for="'+s.id+'"><summary>'+s.note[0]+'</summary>'));
      assert(!visible(html).includes(esc(s.note[2]))&&html.includes(esc(s.note[2])));
      for(const [url] of s.note[4])assert(links(html).has(esc(url)),url);
    }
  }
  for(const n of [1,2,3,4,5,8,9,16]){
    navigate('#map/matrix?n='+n);
    const list=$('#ml-list').innerHTML;
    for(const [id,show] of Object.entries({mlgrey:n<=4,mlscaled:n%2===0,mlorth:true,mlthree:n===3,
      mlfour:n===4,mleight:n===8,mlpairs:n>=8,mlreduced:n>=4,mlcomplex:n>=2,mlrot:n>=3})){
      assert.equal(list.includes('/'+id+'?n='+n+'"'),show,id+' at dimension '+n);
    }
  }
  navigate('#map/matrix?n=0');
  assert.equal($('#ml-list').innerHTML,'');
  $('#ml-clear').onclick();
  assert.equal(links($('#ml-list').innerHTML).size,items.size);
  navigate('#map/matrix?q=Greylyn');
  assert($('#ml-list').innerHTML.includes('/mlgrey'));
  assert(navigate('#papers/dyadicorthogonal/mlscaled?n=4').includes('href="#map/matrix?n=4"'));
  navigate('#map/matrix?n=4&q=Selinger');
  const filteredResult='#papers/dyadicorthogonal/mlscaled?n=4&q=Selinger';
  assert($('#ml-list').innerHTML.includes(esc(filteredResult)));
  assert(navigate(filteredResult).includes(esc('#map/matrix?n=4&q=Selinger')));
  navigate('#map/papers?q=m-level');
  assert($('.paper-list').innerHTML.includes('href="#papers/greylyn"'));
  // Correction history is opt-in. The usable rule and its premises remain visible.
  for(const [id,record] of Object.entries(sourceNotes)){
    const s=entries.find(x=>x.id===id);
    const key=s?.paper||({integral:'equa',cvheurtel:'cvheurtel'})[id];
    assert(key,'Unlinked notes for '+id);
    const routes=['#papers/'+key];
    if(s)routes.push(s.href||'#theory/'+id);
    for(const path of routes){
      const html=navigate(path);
      const start='<details class="source-notes" data-note-for="'+id+'"><summary>'+esc(record.summary)+'</summary>';
      const parts=html.split(start);
      assert.equal(parts.length,2,'Expected one collapsed note for '+id+' on '+path);
      const block=parts[1].split('</details>')[0],shown=visible(html);
      assert(record.entries.length>0);
      for(const {label,issue,basis,links:refs} of record.entries){
        for(const text of [label,issue,basis])assert(text&&block.includes(esc(text)),path+' '+label);
        assert(!shown.includes(esc(issue))&&!shown.includes(esc(basis)),'Exposed correction on '+path);
        assert(refs.length>0);
        for(const [url] of refs)assert(url.startsWith('https://')&&links(block).has(esc(url)),url);
      }
    }
  }
  for(const [id,f] of Object.entries(FRAGMENTS)){
    if(!f.group)continue;
    const buttons=terms(navigate('#fragment/'+id));
    assert.deepEqual(buttons.map(([label])=>label),f.generators.split(', '),'Missing family generator in '+id);
    for(const [label,definition] of buttons){
      assert.doesNotMatch(definition,/undefined|null/,label);
      if(label==='(−1)[a]')assert.match(definition,/coordinate a by −1/);
      if(label==='(ωH)[a,b]')assert.match(definition,/both outputs by ω/);
      if(label==='(ω⁻¹H)[a,b]')assert.match(definition,/exp\(−iπ\/4\)/);
      if(label==='ωIₙ')assert.match(definition,/all n coordinates/);
      if(label==='F[a,b]')assert.match(definition,/F² = iH/);
    }
  }
  assert(visible(navigate('#papers/cvgsa/cvdiscard')).includes('a ≠ 0'));
  assert(visible(navigate('#papers/linearzx/allzx')).includes('2 exp(iθ₃) cos γ'));
  assert(!visible(navigate('#papers/blake/qutrit')).includes('ω₁₂⁷'));
  assert.equal((visible(navigate('#papers/cvlov/cvpprs')).match(/aria-label="[^"]* rewrites to /g)||[]).length,11);
  assert.equal(total,entries.length);
  for(const [paper,id,other] of [['minimal','alternativeqc','exactqc'],['makary','makreal','makqubit']]){
    const html=navigate('#papers/'+paper+'/'+id);
    assert($('#result-'+id).scrolled,'Did not jump to '+id);
    for(const key of [id,other])assert(html.includes('id="result-'+key+'"'),key);
  }
  // Cross two independently filtered lists. A warm visit must move the same
  // typeset rows back in order without carrying open disclosures across visits.
  function trackRows(root,pattern){
    root.insertBefore=row=>root.children.push(row);
    Object.defineProperty(root,'innerHTML',{set(html){
      root.children=Array.from(html.matchAll(pattern),([,key])=>({
        key,open:false,setAttribute(){},querySelectorAll(){return this.open?[this]:[]},
        remove(){root.children=root.children.filter(node=>node!==this)}
      }));
    }});
    return ()=>root.children.slice();
  }
  const browse=trackRows($('.paper-list'),/class="paper-item" href="#papers\/([^"]+)"/g);
  const library=trackRows($('.records'),/<h2><a href="#papers\/([^"]+)"/g);
  navigate('#map/papers');
  const paperRows=browse();
  navigate('#papers');
  const cards=library();
  assert(cards.length>paperRows.length&&paperRows.length>1);
  assert.deepEqual(cards.map(card=>card.key),Object.keys(PAPERS).sort(comparePaperKeys));
  cards[0].open=true;
  navigate('#map/papers?q=Makary');
  assert(browse().includes(paperRows.find(row=>row.key==='makary')));
  navigate('#papers');
  assert.equal(cards[0].open,false);
  assert.deepEqual(library(),cards);
  navigate('#map/papers');
  assert.deepEqual(browse(),paperRows);
  console.log(base+'index.html:',Object.keys(PAPERS).length,'papers,',total,'results,',drawings,'illustrations,',items.size,'matrix presentations and width matrix passed.');
}

// The dated report counts paper/record pairs once across all views. Run
// node tests/verify_paper_pages.cjs --audit to check for subsequent additions.
function checkHistory({PAPERS,problems,LANDSCAPE,matrixLibrary,theories,catalogueEntries,circuitFamilies,familyEntry,navigate}){
  const report=fs.readFileSync('docs/COMPLETENESS-AUDIT.md','utf8');
  const families=[...circuitFamilies.values()].flatMap(g=>g.items.map(id=>({id,paper:familyEntry(g,id).paper})));
  const records=[...families,...LANDSCAPE,...matrixLibrary.all,...theories,...catalogueEntries];
  const current=new Set(records.filter(r=>r.role!=='Selected rewrites').map(r=>r.paper+'/'+r.id));
  const audited=new Set(),papers=new Set();
  for(const [,key,ids] of report.matchAll(/<!-- coverage (\w+) (.+?) -->/g)){
    assert(PAPERS[key]&&!papers.has(key),key);
    papers.add(key);
    const anchor='paper-'+key.toLowerCase();
    assert.equal(report.split('<a id="'+anchor+'"></a>').length,2,key);
    const html=navigate('#papers/'+key);
    assert(html.includes('docs/COMPLETENESS-AUDIT.md#'+anchor+'"'),key);
    const note=report.split('<a id="'+anchor+'"></a>')[1].split('<!-- coverage')[0];
    for(const [,target] of note.matchAll(/#papers\/(\w+)\)/g)){
      assert(PAPERS[target],target);
      if(target!==key)assert(links(html).has('#papers/'+target),key+' → '+target);
    }
    for(const id of ids.split(' ')){
      const pair=key+'/'+id;
      assert(current.has(pair)&&!audited.has(pair),pair);
      audited.add(pair);
    }
  }
  assert(papers.size&&audited.size);
  // Subsequent reviews live next to their coverage decisions. Keep the
  // dated source audit and every original page link intact.
  for(const [key,{audit}] of Object.entries(require('../src/papers/paper-coverage.cjs').tracked)){
    if(!audit)continue;
    papers.add(key);
    const page=links(navigate('#papers/'+key));
    for(const ref of audit.references)assert(page.has('#papers/'+ref),key+' → '+ref);
    for(const id of audit.records){
      const pair=key+'/'+id;
      assert(current.has(pair),pair);
      audited.add(pair);
    }
  }
  if(process.argv.includes('--audit'))assert.deepEqual(audited,current);
  console.log('Citation notes:',papers.size,'papers,',audited.size,'paper/record pairs.');
  assert.equal(PAPERS.sqrtpi.id,'2310.14056');
  assert.equal(PAPERS.freequantum.id,'2602.16927');
  const ct=circuitFamilies.get('ct');
  assert.match(familyEntry(ct,'sqrtpifragments').claim,/at most two qubits/i);
  assert.match(familyEntry(ct,'pik').claim,/auxiliary qubits/);
  for(const [id,paper,page,syntax,aux] of [
    ['sqrtpiqubit','sqrtpi',18,'Direct sums','None'],
    ['sqrtpict','sqrtpi',21,'Direct sums','None'],
    ['sqrtpigaussian','sqrtpi',25,'Direct sums','None'],
    ['pikgaussian','freequantum',8,'Direct sums','None'],
    ['pik','freequantum',21,'Direct sums','Auxiliary blocks'],
    ['cyclotomic','freequantum',21,'Direct sums','Auxiliary blocks'],
    ['pikchannels','freequantum',30,'Measurement','Discard']
  ]){
    const m=LANDSCAPE.find(r=>r.id===id);
    assert.deepEqual([m.paper,m.page,m.syntax,m.aux],[paper,page,syntax,aux],id);
  }
  assert(links(navigate('#papers/freequantum')).has('#open/pik-cancellation'));
  const progress=navigate('#open/sqrt-pi');
  assert(progress.includes('Known progress')&&links(progress).has('#open/pik-cancellation'));
  for(const key of ['sqrtpi','freequantum'])assert(links(progress).has('#papers/'+key));
  assert(links(navigate('#open/pik-cancellation')).has('#open/sqrt-pi'));
  for(const [id,key] of [['sqrt-pi','hadamardpi'],['pik-cancellation','freequantum']]){
    assert.deepEqual(Array.from(problems.find(p=>p.id===id).sources,row=>row[0]),[key]);
  }
  const gaussian=matrixLibrary.all.find(r=>r.id==='mlsqrtpi');
  assert.equal(gaussian.rules.length,19);
  assert.equal(gaussian.rules[18][0],'D19');
  // Compute V = H diag(a,i) H over exact dyadic complex pairs. A change
  // of square root affects the braid by i, even though V² stays fixed.
  const plus=([a,b],[c,d])=>[a+c,b+d],times=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
  const mul=(A,B)=>A.map(row=>[0,1].map(j=>plus(times(row[0],B[0][j]),times(row[1],B[1][j]))));
  const zero=[0,0],one=[1,0],i=[0,1],S=[[one,zero],[zero,i]],X=[[zero,one],[one,zero]];
  const equal=(A,B)=>A.forEach((row,j)=>row.forEach((z,k)=>assert(z.every((v,n)=>v===B[j][k][n]))));
  for(const [id,a,phase,rhs] of [['sqrtpifragments',-1,i,'ω² · S V S'],['pik',1,one,'S V S']]){
    const rules=theories.find(t=>t.id===id).rules;
    assert.equal(rules.length,3);
    assert.equal(rules.find(r=>r[1]==='V S V')[2],rhs);
    const u=[a/2,0.5],v=[a/2,-0.5],V=[[u,v],[v,u]];
    equal(mul(V,V),X);
    equal(mul(mul(V,S),V),mul(mul(S,V),S).map(row=>row.map(z=>times(phase,z))));
  }
}
checkHistory(load(''));

// Exercise both entry points with real checked values. A paper can have
// multiple topics, but a question has one topic and one type.
for(const base of ['','preview/']){
  const {navigate,problems,PAPERS,$,location}=load(base);
  const page=$('#page');
  let radios;
  page.querySelectorAll=selector=>{
    if(selector!=='input[type="radio"]')return [];
    radios=Array.from(page.innerHTML.matchAll(/<input type="radio" name="(\w+)" value="([^"]*)"( checked)?>/g),
      ([,name,value,checked])=>({name,value,checked:!!checked}));
    return radios;
  };
  function choose(name,value){
    for(const f of radios.filter(f=>f.name===name))f.checked=f.value===value;
    radios.find(f=>f.name===name&&f.checked).onchange();
  }
  const questions=()=>Array.from($('.records').innerHTML.matchAll(/href="#open\/([^"?]+)/g),m=>m[1]);
  // One paper spans topics. Each question keeps its own topic and unique URL.
  const allTopics='#open?paper=bscs';
  const hasShortcut=()=>links($('.records').innerHTML).has(allTopics);
  navigate('#open?topic=Normal+forms&type=Open+question');
  assert(hasShortcut());
  navigate(allTopics);
  assert(!hasShortcut());
  assert.deepEqual(questions(),['bscs','cs-normal','cs-amalgam']);
  // The type filter leaves these three hits unchanged, but enables the shortcut.
  choose('type','Open question');
  assert(hasShortcut());
  choose('type','');
  assert(!hasShortcut());
  choose('topic','Normal forms');
  assert(hasShortcut());
  assert.deepEqual(questions(),['cs-normal','cs-amalgam']);
  assert(location.hash.includes('paper=bscs'));
  choose('topic','Completeness');
  assert.deepEqual(questions(),['bscs']);
  const html=navigate('#open?topic=Optimisation&type=Conjecture');
  assert.match(html,/class="problem-filters"/);
  assert.equal(radios.length,new Set(problems.map(p=>p.kind)).size+5);
  assert.equal(radios.filter(f=>f.checked).length,2);
  const year=p=>PAPERS[p.sources[0]?.[0]]?.year??0;
  const conjectures=problems.filter(p=>p.kind==='Optimisation'&&p.type==='conjecture');
  assert.deepEqual(questions(),Array.from(conjectures.sort((a,b)=>year(b)-year(a)),p=>p.id));
  choose('topic','Minimality');
  assert.match($('.records').innerHTML,/No matches/);
  choose('type','Research direction');
  assert(questions().length&&questions().every(id=>problems.some(p=>p.id===id&&p.type==='direction'&&p.kind==='Minimality')));
  assert(location.hash.includes('topic=Minimality')&&location.hash.includes('type=Research+direction'));
  choose('type','');
  assert.deepEqual(questions(),Array.from(problems.filter(p=>p.kind==='Minimality'),p=>p.id));
  $('input').value='abelian';
  $('input').oninput();
  assert(questions().includes('abelian-bounds'));
  $('[data-clear]').onclick();
  assert.equal(location.hash,'#open');
  assert.equal(questions().length,problems.length);
  assert(radios.every(f=>f.checked===!f.value));
  assert.doesNotMatch(navigate('#papers'),/problem-filters|open-index|type="radio"/);
}

const covered=require('../scripts/update-paper.cjs').check();
console.log('Cross-section checks passed for',covered.size,'papers in both entry points.');
