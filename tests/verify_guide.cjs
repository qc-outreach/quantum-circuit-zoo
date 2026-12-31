'use strict';
// Run with Node.js. Exercise production routes, not a second copy of the data.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const shortcuts=html.split('class="zg-links"')[1].split('</div>')[0];
const sectionLinks=[...shortcuts.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(sectionLinks,
  ['#families/forest','#rules/all','#map','#synthesis','#normal-forms','#open','#papers','#about']);
assert.deepEqual([...shortcuts.matchAll(/<a [^>]+>(.*?)<\/a>/gs)].map(m=>m[1].trim()),
  ['Circuit families','Rewrite rules','Completeness','Synthesis','Normal forms','Open problems','Papers','About']);
assert(html.includes('class="dawn-view"'));
const headerLinks=[...html.split('<header')[1].split('</header>')[0].matchAll(/<a [^>]+>.*?<\/a>/gs)].map(m=>m[0]);
assert.match(headerLinks[0],/href="#home"/);
assert.match(headerLinks[0],/Quantum Circuit Zoo/);
assert.match(headerLinks[1],/class="[^"]*\bzg-map-link\b[^"]*"/);
assert.match(headerLinks[1],/href="#zoo-map"/);
assert(headerLinks[1].includes('Zoo map'));
assert.match(html,/<button [^>]*id="zg-open"[^>]*><span>More<\/span>/);
const menu=html.split('<dialog id="zg-menu"')[1].split('</dialog>')[0];
assert(menu.includes('<h2 id="zg-heading">More</h2>'));
assert.doesNotMatch(menu,/<details\b|<summary\b|All tools/);
assert.deepEqual([...menu.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)].map(([,href,label])=>[href,label]),[
  ['#families/all','Circuit family graph'],
  ['#about/scope','Scope'],
  ['#acknowledgements','Acknowledgements'],
  ['#contribute','Contribute a result or correction']
]);
for(const asset of ['observatory.svg','observatory-dawn.webp','observatory-dawn-4k.avif','observatory-portrait.webp','observatory-portrait-hd.avif']){
  assert(html.includes('preview/'+asset)&&fs.existsSync('preview/'+asset),asset);
}
// Keep the first paint independent of the full-size downloads. Check the
// local WebP previews without requiring an image encoder on CI.
const artworkCSS=fs.readFileSync('src/shared/art-previews.css','utf8');
assert(require('node:zlib').gzipSync(artworkCSS).length<=36000);
for(const selector of ['.zoo-arches','.zoo-dome','.zoo-lookout','.zoo-mill','.nf-banner','.ff-scene picture','.zm picture','--dawn-preview','--portrait-preview']){
  assert(artworkCSS.includes(selector),selector);
}
const previews=[...artworkCSS.matchAll(/data:image\/webp;base64,([^"]+)/g)];
assert(previews.length>=10);
for(const [,encoded] of previews){
  const image=Buffer.from(encoded,'base64');
  assert.equal(image.toString('ascii',8,12),'WEBP');
  assert.equal(image.readUInt32LE(4)+8,image.length);
}
for(const shell of [html,fs.readFileSync('preview/index.html','utf8')]){
  assert(shell.includes('src/shared/art-previews.css?v='));
  assert(shell.includes('<title>Quantum Circuit Zoo</title>'));
  assert.doesNotMatch(shell,/href="#compare|Notes from the Zookeepers|(?:src|href)="(?:[.][.][/])?(?:src[/]completeness[/])?compare[.](?:js|css)/);
  const footer=shell.split('<footer>')[1].split('</footer>')[0];
  assert(footer.includes('Inspired by the <a href="https://zx-outreach.github.io/rewrite-zoo/index.html">ZX Rewrite Zoo</a>'));
  assert.doesNotMatch(footer,/<details|Diagram credits|Colin Blake|creativecommons[.]org|Euler scalar/);
  const header=shell.split('<header')[1].split('</header>')[0];
  assert(header.includes('<a href="#map">Completeness</a>'));
  assert(!header.includes('href="#theories"'));
  const repositories=header.split('class="repo-links"')[1].split('</div>')[0];
  assert.deepEqual([...repositories.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),
    ['https://github.com/qc-outreach/quantum-circuit-zoo','https://github.com/qc-outreach/EquaCert']);
  assert.match(repositories,/>Circuit Zoo /);
  assert.match(repositories,/>EquaCert /);
  assert.doesNotMatch(shell,/href="#(?:equacert|try)|Try EquaCert/i);
}
const intro=html.split('<section id="hero" hidden>')[1].split('</section>')[0];
assert.doesNotMatch(html,/id="explore-examples"|class="wrap specimen"|feature-equation|featured\.js|plate-(?:prev|next)/);
assert(intro.includes('<p>A guide to quantum circuit synthesis and rewriting across different gate sets.</p>'));
const sarahProfile=['Sarah Meng Li','https://sarahmengli.com/'];
const zookeeperProfiles=[
  ['Xiaoning Bian','https://www.mathstat.dal.ca/~xbian/'],
  sarahProfile,
  ['John van de Wetering','https://vdwetering.name/']
];
assert.deepEqual([...intro.matchAll(/<a [^>]*href="([^"]+)"/g)].map(m=>m[1]),
  ['#zoo-map',sarahProfile[1]]);
for(const area of [intro,html.split('<footer>')[1].split('</footer>')[0]]){
  const credit=area.match(/class="curator-credit">((?:\s*<span>[^]*?<\/span>)+)/)[1];
  const links=[...credit.matchAll(/<a href="([^"]+)"([^>]*)>([^<]+)<\/a>/g)];
  assert.equal(credit.replace(/<[^>]+>/g,'').trim().replace(/\s+/g,' '),'Curated by Sarah Meng Li and ChatGPT Astra 6.3');
  assert.deepEqual(links.map(([,url,,name])=>[name,url]),[sarahProfile]);
  for(const [,,attrs] of links)assert.match(attrs,/target="_blank" rel="noopener noreferrer"/);
}
assert(intro.includes('href="#zoo-map">Explore the Zoo</a>'));
assert(!intro.includes('Can rewrite rules prove every circuit equality?'));
assert(!html.includes('href="#explore/start"')&&!html.includes('Simple homepage'));
assert(!html.includes('id="stats"'));
function loadSite(source,base='',hash=''){
  const elements=new Map(),location={hash};
  const get=key=>{
    const rendered=elements.get('#page')?.innerHTML||'';
    if(key==='#zg-query'&&!rendered.includes('id="zg-query"'))return null;
    if(key==='.feature-equation'&&!source.includes('class="feature-equation"'))return null;
    if(key==='.detaildraw svg')return {width:{baseVal:{value:300}},style:{}};
    if(!elements.has(key))elements.set(key,{
      querySelector:get,querySelectorAll:()=>[],getElementById:id=>get('#'+id),addEventListener(){},setAttribute(){},focus(){},
      createElement(){return {}},prepend(){},
      showModal(){this.open=true},close(){this.open=false},scrollIntoView(){},insertAdjacentHTML(){}
    });
    return elements.get(key);
  };
  const ctx=vm.createContext({assert,console,URL,URLSearchParams,location,document:get('document'),layoutChoice:'dawn',
    history:{replaceState(a,b,hash){location.hash=hash}},window:{addEventListener(){},scrollTo(){}}});
  for(const [,file] of source.matchAll(/<script defer src="(.+?)\?/g)){
    vm.runInContext(fs.readFileSync(base+file,'utf8'),ctx,{filename:file});
  }
  return ctx;
}
vm.runInContext(`
const navigate=hash=>{
  location.hash=hash;
  route();
  const raw=el.innerHTML;
  if(!hash.startsWith('#synthesis'))return raw;
  assert(!raw.includes('class="sy-body"')&&!raw.includes('class="sy-defs"'));
  // Exercise the real click handler before checking each panel's content.
  return raw.replace(/<tr id="(sy-more-[^"]+)" hidden><td [^>]+>|<div id="(sy-guide-[^"]+)" class="sy-guide" hidden>/g,(tag,row,guide)=>{
    const id=row||guide,panel=$('#'+id);
    panel.firstElementChild={};
    panel.innerHTML='';
    const attrs={'aria-controls':id,'aria-expanded':'false'};
    const button={getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v};
    const toggle=()=>$('#sy-list').onclick({target:{closest:()=>button}});
    toggle();
    assert(!panel.hidden&&attrs['aria-expanded']==='true');
    const body=(row?panel.firstElementChild:panel).innerHTML;
    assert(body,id);
    toggle();
    assert(panel.hidden&&attrs['aria-expanded']==='false');
    return tag+body;
  });
};
assert.equal(el.innerHTML,'');
assert.equal(document.title,'Quantum Circuit Zoo');
assert(!$('#hero').hidden);
{
  const headerLink=(hash,main)=>({hash,closest:()=>main,
    setAttribute(name,value){this[name]=value},removeAttribute(name){delete this[name]}});
  const tab=headerLink('#map',true),papers=headerLink('#papers',true);
  const families=headerLink('#families/forest',true),rules=headerLink('#rules/all',true);
  const zoo=headerLink('#zoo-map',false);
  const queryAll=document.querySelectorAll;
  document.querySelectorAll=sel=>sel==='#sections a, .zg-links a, .zg-map-link, .zg-top a'?[tab,papers,zoo,families,rules]:queryAll(sel);
  // The visitor map and the completeness landscape have distinct URLs and active links.
  const visitorMap=navigate('#zoo-map');
  assert.equal(document.title,'Zoo map | Quantum Circuit Zoo');
  assert($('#hero').hidden);
  assert.equal(zoo['aria-current'],'page');
  assert(!tab['aria-current']&&!papers['aria-current']);
  assert.match(visitorMap,/<h1[^>]*>What would you like to find out[?]<[/]h1>/);
  assert(visitorMap.includes('Explore next')&&visitorMap.includes('Helps with'));
  assert.doesNotMatch(visitorMap,/Unitary group|zm-group|zm-example|Further reading/);
  assert.deepEqual([...visitorMap.matchAll(/<a [^>]*href="([^"]+)"/g)].map(m=>m[1]).sort(),
    ${JSON.stringify(sectionLinks.slice(0,7).sort())});
  for(const [hash,active] of [
    ['#map','#map'],['#map/ct/2?claim=minimal','#map'],['#map/family/ct','#map'],
    ['#map/matrix?n=4','#map/matrix'],['#map/papers?q=Makary','#map/papers']
  ]){
    const page=navigate(hash);
    assert.equal(tab['aria-current'],'page',hash);
    assert(!zoo['aria-current']);
    assert(!papers['aria-current']);
    const views=page.split('class="paper-views"')[1].split('</div>')[0];
    assert.deepEqual([...views.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\\/a>/g)].map(([,href,label])=>[href,label]),
      [['#map','Circuit presentations'],['#map/matrix','Matrix presentations']]);
    assert(page.includes('class="paper-browse" href="#map/papers"'));
    assert(page.includes('>Browse by paper<')&&!views.includes('Browse by paper'));
    assert.deepEqual([...page.matchAll(/href="([^"]+)" aria-current="page"/g)].map(m=>m[1]),[active]);
    if(hash==='#map')assert($('#matrix').innerHTML.includes('class="width-map"'));
  }
  // The main navigation should start at the top even from a family on mobile.
  for(const hash of ['#map','#map/matrix','#map/papers']){
    lastPage='#families/results/qubit';
    const page=navigate(hash);
    assert(page.includes('class="completeness-head"'));
  }
  navigate('#rules/all');
  assert(!tab['aria-current']);
  for(const hash of ['#sets','#set/prime','#presentation/selinger','#theory/exactqc',
      '#families/all','#families/results/qubit']){
    navigate(hash);
    assert.deepEqual([tab,papers,zoo,families,rules].filter(a=>a['aria-current']),
      [hash.startsWith('#families')?families:rules],hash);
  }
  document.querySelectorAll=queryAll;
}
// Old links go to published results while the notes await review.
assert.equal(typeof comparePage,'undefined');
for(const [path,destination] of [
  ['','#rules/all'],['/unknown','#rules/all'],['/qubit','#families/results/qubit'],
  ['/real','#families/results/real'],['/makreal','#families/results/real'],
  ['?wires=ordered','#presentation/orderedQ'],['/real?wires=ordered','#presentation/orderedR'],
  ['/qutrit?gate=swap','#families/results/qutrit'],['/cnot?k=6','#families/results/cnot']
]){
  const body=navigate('#compare'+path);
  assert.equal(location.hash,destination,path);
  assert(!body.includes('zoo-notes')&&!body.includes('href="#compare'),path);
  assert(!document.title.includes('Zookeepers'),path);
}
for(const path of ['#rules/qubit','#rules/real','#families/qudits']){
  assert(!navigate(path).includes('href="#compare'),path);
}
assert(navigate('#families/all').includes('fm-board'));
assert($('#hero').hidden);
const noCarousel=hash=>{
  const markup=navigate(hash);
  assert.doesNotMatch(markup,/Featured circuit identities|id="explore-examples"|plate-next|feature-equation/);
  return markup;
};
const forest=noCarousel('#families/forest');
assert(forest.includes('Circuit family forest'));
assert(forest.includes('The four views overlap. Explore how the models connect and where completeness has been proved.'));
for(const t of ['qudits','angles','optics'])assert(noCarousel('#families/forest/'+t).includes('<circuit-tree'));
assert(noCarousel('#families/tree').includes('<circuit-tree'));
assert(el.innerHTML.includes('href="'+graphFocusURL('qubit')+'"'));
{
  const ids=new Set(),size=markup=>markup.split('<tbody class="sy-row">').length-1;
  const inventory=[...synthesisData.claims()];
  function checkSourceOrder(markup){
    for(const table of markup.split('<table class="sy-table ').slice(1)){
      const keys=[];
      for(const row of table.split('</table>')[0].split('<tbody class="sy-row">').slice(1)){
        const id=Number(row.match(/aria-controls="sy-more-([0-9]+)"/)[1]);
        const [main,...extra]=inventory[id].sources;
        const cell=row.split('<div class="sy-sources">')[1].split('</div>')[0];
        const urls=Array.from(cell.matchAll(/href="([^"]+)"/g),m=>m[1]);
        assert.deepEqual(urls,[main,...extra.sort((a,b)=>comparePaperKeys(a.key,b.key))].map(s=>esc(pageURL(s.key,s.page))));
        keys.push(main.key);
      }
      assert.deepEqual(keys,keys.slice().sort(comparePaperKeys));
    }
  }
  for(const [mode,minimum] of [['',188],['/exact',127],['/approximate',61]]){
    const expected=inventory.filter(c=>!mode||'/'+c.mode===mode);
    const count=expected.length;
    assert(count>=minimum,'Reconcile removed synthesis results');
    const base='#synthesis'+mode,all=navigate(base);
    checkSourceOrder(all);
    assert.equal(size(all),count);
    assert.equal(all.split('role="tablist" aria-labelledby="sy-check-title"').length,2);
    assert.equal(all.split('aria-controls="sy-list" aria-selected="true"').length,2);
    for(const key of ['none','machine','human']){
      const filtered=navigate(base+'?check='+key);
      assert.equal(size(filtered),checksFor(key));
      assert(filtered.includes('data-status="'+key+'" aria-controls="sy-list" aria-selected="true"'));
      assert(!filtered.includes('data-status="all" aria-controls="sy-list" aria-selected="true"'));
    }
    function checksFor(key){return [...all.matchAll(/class="pv-mark pv-(none|machine|human) pv-small" data-proof-id="[^"]+" data-proof-kind="synthesis"/g)].filter(m=>m[1]===key).length}
    navigate(base);
    const checks=Array.from(all.matchAll(/class="pv-mark pv-(none|machine|human) pv-small" data-proof-id="([^"]+)" data-proof-kind="synthesis"/g));
    assert.equal(checks.length,count);
    assert.equal(new Set(checks.map(m=>m[2])).size,count);
    assert.deepEqual(checks.map(m=>m[2]).sort(),expected.map(c=>esc(c.claim)).sort());
    assert.deepEqual(checks.filter(m=>m[1]!=='none').map(m=>[m[1],m[2]]),mode==='/approximate'?[]:[['human','cs-two']]);
    const unitary=navigate(base+'?target=unitary'),beyond=navigate(base+'?target=beyond');
    assert.equal(size(unitary)+size(beyond),count);
    assert(!unitary.includes('data-target="isometry"'));
    assert(beyond.includes('data-target="isometry"'));
    const groups=[...all.matchAll(/<section class="sy-family" id="sy-([^"]+)">/g)];
    assert(groups.length>=8);
    assert.equal(all.split('<div class="sy-sources">').length-1,count);
    for(const table of all.split('<table class="sy-table ').slice(1)){
      const head=table.split('</thead>')[0];
      assert(head.includes('class="sy-verification">Verification</th><th scope="col" class="sy-sources">Reference</th>'));
      const span=head.split('<th scope="col"').length-1;
      for(const row of table.split('</table>')[0].split('<tbody class="sy-row">').slice(1)){
        const [summary,details]=row.split('</tr>');
        assert.equal(summary.split('<td ').length,span);
        assert(details.includes('<td colspan="'+span+'"'));
        const cell=summary.split('data-label="Verification">')[1].split('</td>')[0];
        assert(cell.includes('data-proof-kind="synthesis"')&&!cell.includes('href='));
        assert(!summary.split('data-label="Reference">')[1].includes('data-proof-id'));
      }
    }
    assert.equal(all.split('class="sy-expand"').length-1,count);
    assert(all.includes('data-work="time" aria-label="Classical time complexity"')&&all.includes('>Circuit cost</th>')&&all.includes('class="sy-help sy-work-heading"'));
    const controls=new Set();
    for(const part of all.split('<tbody class="sy-row">').slice(1)){
      const brief=part.split('</tr>')[0];
      assert(brief.includes('href=')&&brief.includes('sy-sources'));
      assert(brief.includes('data-label="Circuit cost"')||brief.includes('data-label="Result"'));
      assert(!brief.includes('sy-body'));
      assert.equal(brief.split('data-proof-kind="synthesis"').length,2);
      assert(brief.split('data-proof-kind="synthesis"')[1].split('</button>')[0].endsWith('</svg>'));
      assert(!brief.split('class="sy-sources"')[1].includes('data-proof-id'));
      const id=brief.split('aria-controls="')[1].split('"')[0];
      assert(!controls.has(id));
      controls.add(id);
      assert(part.includes('<tr id="'+id+'" hidden>')&&part.includes('class="sy-body"'));
    }
    for(const [,slug] of groups){
      navigate(base);
      $('#sy-filters').onchange({target:{value:slug,checked:true}});
      assert.equal(location.hash,base+'?family='+slug);
      const group=navigate(location.hash);
      checkSourceOrder(group);
      assert.equal(group.split('class="sy-family"').length,2);
      assert(group.includes('id="sy-'+slug+'"'));
      for(const m of ['exact','approximate']){
        const url='#synthesis/'+m+'?family='+slug;
        assert.equal(group.includes('href="'+url+'"'),size(navigate(url))>0,url);
      }
      for(const row of group.split('<div class="sy-sources">').slice(1)){
        const links=[...row.split('</div>')[0].matchAll(/href="https:\\/\\/arxiv[.]org\\/pdf\\/([^#"]+)#page=[1-9][0-9]*"/g)];
        const custom=Object.keys(PAPERS).filter(key=>{
          const p=PAPERS[key];
          return !p.id&&p.url&&row.split('</div>')[0].includes('href="'+(p.pdf||p.url));
        });
        for(const key of custom)assert(synthesisData.forPaper(key).includes('family='+slug+'&amp;target='));
        assert(links.length+custom.length>0,slug);
        for(const [,versioned] of links){
          const id=versioned.replace(/v[0-9]+$/,'');
          const keys=Object.keys(PAPERS).filter(key=>PAPERS[key].id===id);
          const expected={'1606.01904':'v5','2610.01024':'v3','2608.17846':'v2','2504.12710':'v2'};
          if(expected[id])assert.equal(versioned,id+expected[id]);
          assert.equal(keys.length,1,id);
          assert(synthesisData.forPaper(keys[0]).includes('family='+slug+'&amp;target='));
          ids.add(id);
        }
      }
    }
  }
  assert(ids.size>=134);
  assert.deepEqual(ids,new Set(inventory.flatMap(c=>c.sources.map(s=>PAPERS[s.key].id)).filter(Boolean)));
  assert.equal(size(navigate('#synthesis/exact?family=pik&q=2602.16927')),2);
  assert.equal(size(navigate('#synthesis/approximate?family=pik&q=2602.16927')),1);
  const cs=navigate('#synthesis/exact?family=clifford-cs');
  assert.equal(size(cs),4);
  assert(cs.includes('data-proof-id="cs-two"')&&cs.includes('2001.05997#page=11'));
  assert.equal(size(navigate('#synthesis/approximate?family=clifford-cs')),1);
  assert.equal(size(navigate('#synthesis?q=10.1103/PhysRevA.107.042424')),1);
  assert.equal(size(navigate('#synthesis?q=042424')),1);
  assert.equal(size(navigate('#synthesis?q=arXiv:1408.6202')),1);
  assert.equal(size(navigate('#synthesis?q=2001.05997')),1);
  assert.equal(size(navigate('#synthesis?q=Advanced%20exact%20synthesis')),1);
  for(const w of ['1','2','3','n','m']){
    assert.equal(size(navigate('#synthesis?q=Russell&size='+w)),['1','2'].includes(w)?1:0);
  }
  assert.equal(size(navigate('#synthesis?family=clifford-cs&size=1')),0);
  assert.equal(size(navigate('#synthesis?family=optics&size=2')),0);
  assert.equal(size(navigate('#synthesis?family=optics&size=m')),1);
  for(const key of ['csOptimal','niemannGlobal','liTwoQubit'])assert(synthesisData.forPaper(key));
  const block=navigate('#synthesis?target=block');
  assert.equal(size(block),25);
  assert.equal(size(navigate('#synthesis/exact?target=block')),13);
  assert.equal(size(navigate('#synthesis/approximate?target=block')),12);
  const blockPapers=new Set([...block.matchAll(/arxiv[.]org[/]pdf[/]([0-9.]+)#page=/g)].map(m=>m[1]));
  assert.deepEqual([...blockPapers].sort(),[
    '1806.01838','2007.01417','2203.10236','2205.00081','2206.03505',
    '2302.10949','2311.11365','2312.08861','2507.07900','2603.16492',
    '2607.01843','2607.28260','2609.11153','2612.20863','2612.48434'
  ]);
  assert.equal(size(navigate('#synthesis/exact?target=block&q=2612.48434')),1);
  assert.equal(size(navigate('#synthesis/approximate?target=block&q=2612.48434')),0);
  assert.equal(size(navigate('#synthesis?q=2612.48434')),5);
  assert(block.includes('general block encoding constructions'));
  assert(block.includes('Thm 5.6')&&block.includes('sufficiently small'));
  assert(block.includes('scale may change')&&block.includes('multiple coherent measurement model'));
  assert(block.includes('Table IV')&&block.includes('Table II'));
  assert.equal(size(navigate('#synthesis?target=block&q=2603.16492')),2);
  assert.equal(size(navigate('#synthesis?target=block&q=2607.28260')),2);
  assert.equal(size(navigate('#synthesis?target=block&q=2603.16492&size=1')),0);
  assert.equal(size(navigate('#synthesis?target=block&check=none')),25);
  const glossary=navigate('#synthesis');
  const synthesisIntro=glossary.split('<div class="sy-top">')[0];
  assert.doesNotMatch(synthesisIntro,/<details|Unitary group|How can you implement/);
  const [exactIntro,approxIntro]=synthesisIntro.split('<strong>Approximate synthesis</strong>');
  assert(exactIntro.includes('<strong>Exact synthesis</strong>'));
  for(const definition of [exactIntro,approxIntro]){
    const prose=definition.replace(/<[^>]+>/g,'');
    assert(prose.includes('target unitary U')&&prose.includes('gate set G'));
    assert(definition.includes('decide whether a circuit')&&definition.includes('If so,'));
  }
  assert(exactIntro.includes('membership problem')&&exactIntro.includes('find a decomposition'));
  assert(approxIntro.includes(synthesisGuide.line('error tolerance $ε > 0$,')));
  assert(approxIntro.includes(synthesisGuide.line('within distance $ε$ of $U$.')));
  assert(approxIntro.includes('construct such a circuit'));
  assert(!glossary.includes('general block encoding constructions'));
  assert.equal(glossary.split('class="sy-lead"').length-1,inventory.length);
  assert(!glossary.includes('Also indexed under')&&!glossary.includes('class="sy-scope"'));
  assert(glossary.includes('class="sy-stages"')&&glossary.includes('one kind of gate'));
  for(const kind of ['tcount','bloch','matrix','rect']){
    const cells=glossary.split('<tbody class="sy-row">').slice(1).map(part=>part.split('</tr>')[0]);
    assert(cells.some(cell=>cell.includes('class="sy-key"')&&cell.includes('data-work="'+kind+'"')));
  }
  assert(glossary.includes('id="sy-work-info"')&&glossary.includes('role="tooltip"'));
  for(const kind of ['all','clean','borrowed','catalytic','measured'])assert(glossary.includes('data-work="'+kind+'"'));
  for(const [label,key] of [['Ancillas','all'],['Classical time','time']]){
    const cells=glossary.split('data-label="'+label+'">').slice(1);
    assert(cells.length>0);
    for(const cell of cells)assert(cell.split('</td>')[0].includes('class="sy-help sy-work-mobile" data-work="'+key+'"'));
  }
  assert(!glossary.includes('>0 extra<')&&!glossary.includes('>≤ 2 extra<'));
  // Old search terms should still lead to the corresponding task and its constraints.
  const tableau=navigate('#synthesis?q=compile%20a%20clifford');
  assert(tableau.includes('Turn a Clifford tableau into a circuit<small>H, S and CX'));
  assert(tableau.includes('Find a sequence of H, S and CX gates'));
  const encoder=navigate('#synthesis?q=encode%20on%20a%20line');
  assert(encoder.includes(synthesisGuide.line('Encode $k$ qubits into $n$ qubits')+'<small>Clifford circuit · only adjacent pairs on a line'));
  assert(encoder.includes('a two-qubit gate can act on wires 2 and 3'));
  const timed=navigate('#synthesis?time=1');
  const withTime=inventory.filter(c=>c.time);
  assert(withTime.length>=39);
  assert.equal(size(timed),withTime.length);
  const none=navigate('#synthesis?ancillas=0');
  const noAncillas=inventory.filter(c=>c.ancillas==='0');
  assert(noAncillas.length>=85);
  assert.equal(size(none),noAncillas.length);
  assert.equal(size(navigate('#synthesis?time=1&ancillas=0')),noAncillas.filter(c=>c.time).length);
  for(const entry of none.split('<tbody class="sy-row">').slice(1)){
    assert(/data-label="Ancillas"><div>0<[/]div>/.test(entry.split('</tr>')[0]));
  }
  const timeCells=timed.split('data-label="Classical time">').slice(1).map(s=>s.split('</td>')[0]);
  assert.equal(timeCells.length,size(timed));
  assert(timeCells.every(s=>!s.includes('sy-dash')));
  for(const [kind,count] of [['worst',28],['expected',10],['average',0],['high',1]]){
    const matches=timeCells.filter(cell=>cell.includes('data-time="'+kind+'"'));
    assert(matches.length>=count,kind);
    assert.equal(matches.length,withTime.filter(c=>c.time.kind===kind).length,kind);
    for(const cell of matches)assert.equal(cell.includes('<sup aria-hidden="true">*</sup>'),kind!=='worst');
  }
  assert.equal(timed.split('<small>Derived</small>').length-1,withTime.filter(c=>c.time.derived).length);
  assert.equal(glossary.split('class="sy-help sy-bound"').length-1,timeCells.length);
  assert.equal(size(navigate('#synthesis?time=1&q=with%20high%20probability')),1);
  assert(navigate('#synthesis?time=1&q=2510.05816').includes('data-time="high"'));
  for(const [source,kind] of [['2612.11583','expected'],['1305.2783','worst'],['1212.6253','expected']]){
    assert(navigate('#synthesis?time=1&q='+source).includes('data-time="'+kind+'"'));
  }
  assert.equal(size(navigate('#synthesis/exact?time=1'))+size(navigate('#synthesis/approximate?time=1')),size(timed));
  assert(navigate('#synthesis/approximate?family=clifford&time=1').includes('No classical time bound'));
  // The target condition remains readable when definitions are closed,
  // including when the same result is reached from a related gate set.
  for(const slug of ['clifford-t','cyclotomic']){
    const ct=navigate('#synthesis/exact?family='+slug);
    const summaries=ct.split('<tbody class="sy-row">').slice(1).map(s=>s.split('</tr>')[0]);
    const entryTest=synthesisGuide.line('· entries in $ℤ[1/√2,i]$');
    assert.equal(summaries.filter(row=>row.includes(entryTest)).length,3);
    assert(!summaries.some(row=>row.includes('over <math class="sy-formula"><mrow><mi>R</mi>')));
    assert(summaries.some(row=>row.includes(synthesisGuide.line('Every amplitude lies in $ℤ[1/√2,i]$.'))));
  }
  const two=navigate('#synthesis/exact?family=clifford-t&q=near-minimum');
  assert.equal(size(two),1);
  assert(two.includes('10.1103/PhysRevA.107.042424')&&two.includes('>0</div>'));
  assert.equal(size(navigate('#synthesis/exact?q=Householder')),6);
  assert(!navigate('#synthesis?q=%3Cscript%3E').includes('<script>'));
  assert(navigate('#synthesis?q=nothingshouldmatch').includes('Clear search'));
  assert.equal(navigate('#synthesis?family=bogus&target=constructor'),navigate('#synthesis'));
  const iso=navigate('#synthesis/exact?family=clifford-t&target=isometry');
  assert(iso.includes('Schönnenbeck')&&iso.includes('#synthesis/approximate?family=clifford-t&amp;target=isometry'));
  assert(navigate('#synthesis/approximate?family=clifford-t&target=isometry').includes('per column'));
  assert(navigate('#synthesis/approximate?family=clifford-v&target=beyond').includes('Show all gate sets'));
  for(const href of synthesisData.searchIndex.keys())assert(size(navigate(href))>0,href);

  const multi='#synthesis/exact?family=clifford&family=clifford-t';
  const single=size(navigate('#synthesis/exact?family=clifford'));
  const other=size(navigate('#synthesis/exact?family=clifford-t'));
  $('#sy-filters').onchange({target:{value:'clifford',checked:true}});
  assert.equal(location.hash,multi);
  assert.equal(size($('#sy-list').innerHTML),single+other);
  $('#sy-filters').onchange({target:{name:'sy-target',value:'beyond',checked:true}});
  assert($('#sy-options').innerHTML.includes('value="isometry"'));
  $('#sy-filters').onchange({target:{name:'sy-target',value:'isometry',checked:true}});
  assert.equal(location.hash,multi+'&target=isometry');
  assert($('#sy-tabs').innerHTML.includes('#synthesis/approximate?family=clifford&amp;family=clifford-t&amp;target=isometry'));
  assert.equal(size($('#sy-list').innerHTML),size(navigate(location.hash)));
  $('#sy-filters').onchange({target:{value:'clifford',checked:false}});
  assert.equal(location.hash,'#synthesis/exact?family=clifford-t&target=isometry');
  assert.equal(size($('#sy-list').innerHTML),size(iso));
  assert.equal(size(navigate('#synthesis')),inventory.length);

  // Every offered gate set, target and precision must lead to a nonempty result.
  const input=(html,key)=>html.split('value="'+key+'"')[1]?.split('>')[0];
  const home=navigate('#synthesis');
  for(const section of home.split('<section class="sy-family"').slice(1)){
    assert.equal(section.split('<dl class="sy-defs">').length,2);
    assert(section.indexOf('<dl class="sy-defs">')<section.indexOf('<table '));
    const examples=section.startsWith(' id="sy-clifford"')||section.startsWith(' id="sy-clifford-t"');
    assert.equal(section.split('<dt>').length-1,examples?5:section.startsWith(' id="sy-pik"')?3:2);
    if(examples)assert(section.includes('<dt>Example</dt>'));
    assert.equal(section.split('<dt>').length,section.split('<dd>').length);
    assert(section.includes('class="sy-guide" hidden>'));
    assert(section.includes('class="sy-definition-toggle"'));
    assert(section.indexOf('class="sy-guide" hidden>') < section.indexOf('<dl class="sy-defs">'));
  }
  assert(home.includes('<dt>Gate set</dt>')&&home.includes('<dt>Unitary group</dt>'));
  assert(home.includes('<dt>Operations</dt>')&&home.includes('<dt>Access model</dt>'));
  assert(home.includes('<msqrt>')&&home.includes('<msubsup>'));
  assert(!/&lt;\\/?su[bp]&gt;/.test(home));
  assert(!synthesisGuide.prose('<script>alert(1)</script>').includes('<script>'));
  const odd=navigate('#synthesis/exact?family=cyclotomic&dim=qudit').split('</dl>')[0];
  assert(odd.includes('odd prime')&&!odd.includes('Qubits use'));
  const display=odd.split('<span class="sy-equation">')[1].split('</span>')[0];
  assert.equal(display.split('<math ').length-1,2);
  assert(display.includes('<mi>diag</mi>')&&display.includes('<mfrac>')&&!display.includes('<msubsup>'));
  const three=navigate('#synthesis/exact?family=cyclotomic&dim=qutrit').split('</dl>')[0];
  assert(three.includes('sy-equation')&&three.includes('<mn>3</mn>')&&!three.includes('…'));
  const cd=navigate('#synthesis/exact?family=clifford&dim=qudit').split('</dl>')[0];
  assert(cd.includes('<dt>Qudit gates</dt>')&&!cd.includes('<dt>Qubit gates</dt>'));
  const cb=navigate('#synthesis/exact?family=clifford&dim=qubit').split('</dl>')[0];
  assert(cb.includes('<dt>Qubit gates</dt>')&&!cb.includes('<dt>Qudit gates</dt>'));
  const sparse=synthesisGuide.prose('O(min{s, √(s log(2<sup>n+1</sup>/s))} + √(sL) + L)');
  assert(sparse.includes('<mi>min</mi><mo>{</mo>')&&sparse.includes('<mo>}</mo>'));
  assert.equal(sparse.split('<mo>{</mo>').length-1,1);
  assert(sparse.includes('<msup>')&&sparse.includes('<msqrt>'));
  assert(!odd.includes('</math>.'));
  const gateAction=synthesisGuide.prose('T<sub>p,k</sub>|x⟩ = ζ<sup>x</sup>|x⟩');
  assert.equal(gateAction.split('<math ').length-1,1);
  assert.equal(gateAction.split('stretchy="false"').length-1,4);
  assert(synthesisGuide.prose('|0⟩<sup>⊗n</sup>').includes('<msup><mrow class="sy-ket">'));
  const binary=navigate('#synthesis/exact?family=cyclotomic&dim=qubit').split('</dl>')[0];
  assert(binary.includes('Qubits use')&&!binary.includes('odd prime'));

  assert(!home.includes('<select')&&!home.includes('id="sy-target"'));
  const families=[...home.matchAll(/name="sy-family" value="([^"]+)"/g)].map(m=>m[1]);
  assert(families.length>=20&&families.includes('pik'));
  assert.equal(new Set(families).size,families.length);
  const targetKeys=['all','unitary','oracle','beyond','isometry','state','channel','measurement','block'];
  const query=(m,f,t)=>'#synthesis'+m+'?'+new URLSearchParams([...(f?[['family',f]]:[]),...(t==='all'?[]:[['target',t]])]);
  for(const mode of ['','/exact','/approximate']){
    const byTarget=new Map();
    for(const t of targetKeys){
      const available=navigate(query(mode,'',t));
      // A family can be eligible without owning any section in this view.
      const hits=new Set(families.filter(f=>size(navigate(query(mode,f,t)))));
      byTarget.set(t,hits);
      if(!hits.size)continue;
      for(const f of families)assert.equal(input(available,f).includes('disabled'),!hits.has(f),mode+' '+t+' '+f);
    }
    for(const f of families){
      for(const t of targetKeys){
        if(!byTarget.get(t).has(f))continue;
        const html=navigate(query(mode,f,t));
        assert(size(html)>0);
        for(const [,key,attrs] of html.matchAll(/name="sy-target" value="([^"]+)"([^>]*)>/g))
          assert.equal(attrs.includes('disabled'),!byTarget.get(key).has(f),mode+' '+key+' '+f);
        const tabs=html.split('id="sy-tabs"')[1].split('</div>')[0];
        for(const [,link] of tabs.matchAll(/href="([^"]+)"/g))assert(size(navigate(link.replaceAll('&amp;','&')))>0,link);
      }
    }
  }
  assert(input(navigate('#synthesis?family=clifford-v'),'beyond').includes('disabled'));
  assert(input(navigate('#synthesis?target=beyond'),'clifford-v').includes('disabled'));
  assert(navigate('#synthesis?family=clifford&target=isometry').includes('aria-disabled="true"'));
  const partial=navigate('#synthesis/approximate?family=clifford&family=clifford-t&target=isometry');
  assert.equal(size(partial),1);
  assert(partial.includes('No matching results for Clifford.'));
  assert.equal(input(partial,'clifford'),' checked');
  assert(input(partial,'clifford-t').includes('checked disabled'));
  $('#sy-filters').onchange({target:{value:'clifford',checked:false}});
  assert.equal(location.hash,'#synthesis/approximate?family=clifford-t&target=isometry');
  assert(!$('#sy-options').innerHTML.includes('checked disabled'));
  const legacy=navigate('#synthesis/approximate?family=clifford-v&target=beyond');
  assert(legacy.includes('href="#synthesis/approximate?target=beyond"'));
  assert(legacy.includes('href="#synthesis/approximate?family=clifford-v"'));
  assert(legacy.includes('Show all gate sets')&&legacy.includes('Show all targets'));

  // Local dimension is independent of the target, precision and family.
  assert(home.includes('<legend>Dimension</legend>'));
  const dimensions={qubit:[158,109,49,101,57],qutrit:[36,26,10,25,11],qudit:[28,21,7,19,9],optical:[1,1,0,1,0]};
  const dimensionKey=(url,d)=>url+(url.includes('?')?'&':'?')+'dim='+d;
  for(const [d,minima] of Object.entries(dimensions)){
    const rows=inventory.filter(c=>c.dims.includes(d));
    const exact=rows.filter(c=>c.mode==='exact').length;
    const unitaries=rows.filter(c=>['unitary','oracle'].includes(c.kind)).length;
    const counts=[rows.length,exact,rows.length-exact,unitaries,rows.length-unitaries];
    assert(counts.every((n,i)=>n>=minima[i]),'Reconcile removed results in '+d);
    const views=['#synthesis','#synthesis/exact','#synthesis/approximate','#synthesis?target=unitary','#synthesis?target=beyond'];
    assert.deepEqual(views.map(url=>size(navigate(dimensionKey(url,d)))),counts);
  }
  assert.equal(navigate('#synthesis?dim=bogus'),home);
  const mark='#synthesis/exact?family=cyclotomic&target=unitary&dim=qudit';
  const linear='<span>Does this qudit unitary need an ancilla?<small>';
  const paper=navigate(mark);
  assert.equal(size(paper),2);
  assert(paper.includes(linear)&&paper.includes('Deaconu')&&paper.includes('/2612.11384#page=3'));
  assert(navigate(mark.replace('dim=qudit','dim=qutrit')).includes(linear));
  assert(navigate(mark.replace('dim=qudit','dim=qubit')).includes(linear));
  assert(paper.includes(synthesisGuide.line('Qubits ($p=2$).'))&&paper.includes('Odd-prime qudits'));
  assert(paper.includes(synthesisGuide.line('$r=2^{max(k+1−n,0)}$.'))&&paper.includes(synthesisGuide.line('$r=p^{max(k−n,0)}$.')));
  assert(paper.includes(synthesisGuide.line('$m=8$ or $16$.'))&&!paper.includes(synthesisGuide.prose('On qubits P<sub>m</sub>')));
  const primeGroups=['cyclotomic','qudit-t','qutrit-t'];
  const groupUrl=groups=>'#synthesis/exact?family='+groups.join('&family=');
  const individual=primeGroups.map(g=>navigate(groupUrl([g])));
  const combined=navigate(groupUrl(primeGroups));
  for(const view of [home,...individual,combined,navigate(groupUrl([...primeGroups].reverse()))]){
    assert.equal(view.split(linear).length-1,1);
    assert.equal(view.split('2612.11384#page=3"').length-1,1);
  }
  const bodies=markup=>markup.split('<div class="sy-body">').slice(1).map(s=>s.split('</tbody>')[0]);
  assert.deepEqual(bodies(combined).sort(),[...new Set(individual.flatMap(bodies))].sort());
  assert(combined.includes('2612.11384#page=33"'));
  for(const g of primeGroups){
    const link=groupUrl([g])+'&target=unitary';
    assert(synthesisData.searchIndex.get(link).words.some(word=>word.includes('Deaconu')));
  }
  assert(!navigate(groupUrl(['qudit-t'])+'&dim=qubit').includes(linear));
  assert(!navigate(groupUrl(['qutrit-t'])+'&dim=qudit').includes(linear));
  assert(!navigate(groupUrl(['qutrit-t'])+'&dim=qubit').includes(linear));
  assert(navigate(groupUrl(['qudit-t'])+'&dim=qutrit').includes(linear));
  assert(!navigate('#synthesis/approximate').includes(linear));
  assert(!navigate('#synthesis?dim=qutrit').includes('Recover a cubic T circuit from a matrix'));
  const shared=navigate(mark.replace('family=cyclotomic','family=cyclotomic&family=qudit-t'));
  assert.equal(shared.split(linear).length,2);
  assert.equal(size(shared),size(navigate(mark.replace('family=cyclotomic','family=qudit-t'))));
  assert.equal(size(navigate('#synthesis?target=state&dim=qudit')),2);
  assert(navigate('#synthesis?target=state&dim=qudit').includes(synthesisGuide.line('Prepare a pure state on $n$ qudits')));
  assert(navigate('#synthesis?family=clifford-t&dim=qudit').includes('Show all dimensions'));
  // Compare the expanded claims, independent of heading and alias prefix.
  assert.equal(new Set(bodies(home)).size,size(home));
  for(const mode of ['','/exact','/approximate']){
    for(const d of ['all',...Object.keys(dimensions)]){
      const base='#synthesis'+mode+'?dim='+d+'&family=';
      const singles=families.map(f=>bodies(navigate(base+f)));
      const all=navigate(base+families.join('&family='));
      assert.equal(size(all),size(navigate('#synthesis'+mode+'?dim='+d)));
      assert.deepEqual(bodies(all).sort(),[...new Set(singles.flat())].sort());
      for(let i=0;i<families.length;i++)for(let j=i+1;j<families.length;j++){
        const url=base+families[i]+'&family='+families[j],pair=navigate(url);
        const union=new Set([...singles[i],...singles[j]]);
        assert.equal(size(pair),union.size,url);
        assert.deepEqual(bodies(pair).sort(),[...union].sort(),url);
        assert.equal(pair.includes('Shared results counted once'),union.size<singles[i].length+singles[j].length,url);
      }
    }
  }
  const both='#synthesis/exact?family=cyclotomic&family=qudit-t&family=qutrit-t';
  for(const f of ['clifford-t',...primeGroups]){
    assert.equal(navigate('#synthesis/exact?family='+f).split(linear).length,2);
    assert(synthesisData.forPaper('syn261211384').includes('family='+f+'&amp;target=unitary'));
  }
  assert.equal(navigate(both).split(linear).length,2);
  assert(!paper.includes('Cubic phase, CS or Toffoli'));
  assert(shared.includes('Cubic phase, CS or Toffoli'));
  assert(!size(navigate('#synthesis?family=qutrit-t&dim=qudit')));
  assert(navigate(both+'&target=state&dim=qutrit').includes(synthesisGuide.line('$W$ state')));
  assert(!navigate('#synthesis?family=cyclotomic&dim=qudit').includes(synthesisGuide.line('Single-dit and controlled swaps')));
  assert(navigate('#synthesis?family=cyclotomic&dim=qutrit').includes(synthesisGuide.line('Single-dit and controlled swaps')));
  assert(navigate('#synthesis/exact?family=toffoli-hadamard').includes(synthesisGuide.line('Simulate a complex circuit')));
  assert(!navigate('#synthesis/approximate?family=toffoli-hadamard').includes(synthesisGuide.line('Simulate a complex circuit')));
  const choose=(name,value)=>$('#sy-filters').onchange({target:{name,value,checked:true}});
  // Filter on target wires, independently of local dimension and workspace.
  assert(home.includes('<legend>Target size</legend>'));
  assert(home.includes('name="sy-size" value="m"'));
  assert(navigate('#synthesis?dim=qubit').includes('name="sy-size" value="m"'));
  assert.equal(size(navigate('#synthesis?dim=qubit&family=pik&size=m&q=2602.16927')),1);
  assert(!navigate('#synthesis?dim=qubit&family=clifford').includes('name="sy-size" value="m"'));
  assert.equal(navigate('#synthesis?size=constructor'),home);
  const sized=(f,s,d='qubit')=>navigate('#synthesis/exact?family='+f+'&target=unitary&dim='+d+'&size='+s);
  const threeWireView=sized('toffoli-hadamard','3');
  assert(threeWireView.includes('3 wires (8 × 8)')&&threeWireView.includes('2305.11305'));
  assert(size(threeWireView)>size(sized('toffoli-hadamard','n')));
  // The same paper also gives a general Householder algorithm. Check the specific row.
  const globalRows=html=>html.split('<tbody class="sy-row">').slice(1).filter(part=>part.split('</tr>')[0].includes('Global synthesis'));
  for(const w of ['1','2','3']){
    const rows=globalRows(sized('toffoli-hadamard',w));
    assert.equal(rows.length,1);
    const brief=rows[0].split('</tr>')[0];
    assert(brief.includes(w+'-qubit orthogonal matrix'));
    assert(brief.includes(synthesisGuide.line(w==='3'?'$O(k)$ gates for $k>0$':'$O(1)$ gates')));
    assert(brief.includes('2305.11305#page=11'));
  }
  assert.equal(globalRows(sized('toffoli-hadamard','all')).length,1);
  assert.equal(globalRows(sized('toffoli-hadamard','n')).length,0);
  assert.equal(globalRows(navigate('#synthesis/approximate?family=toffoli-hadamard')).length,0);
  assert(!sized('cnot-dihedral','3').includes('1601.07363'));
  assert(sized('cnot-dihedral','n').includes('1601.07363'));
  assert(sized('qutrit-t','1','qutrit').includes('2202.09235'));
  assert(!sized('qutrit-t','2','qutrit').includes('2202.09235'));
  assert(sized('qutrit-t','2','qutrit').includes('2 wires (9 × 9)'));
  assert(sized('qudit-t','3','qudit').includes('3 wires (d³ × d³)'));
  assert(!sized('clifford-v','1').includes('name="sy-size" value="2"'));
  assert(sized('clifford-v','3').includes('Show all sizes'));
  assert.equal(navigate(both+'&size=3').split('2612.11384#page=3"').length-1,1);
  assert(!navigate('#synthesis?target=isometry&dim=qubit').includes('2 wires (4 × 4)'));
  navigate('#synthesis/exact');
  choose('sy-size','3');choose('sy-dim','qubit');choose('sy-family','toffoli-hadamard');
  assert.equal(location.hash,'#synthesis/exact?family=toffoli-hadamard&dim=qubit&size=3');
  assert.equal(size($('#sy-list').innerHTML),size(navigate(location.hash)));
  choose('sy-size','all');
  assert(!location.hash.includes('size='));
  // With search and workspace filters, preserve size on links and reset it independently.
  const scoped='#synthesis/exact?family=clifford-t&dim=qubit&size=2&time=1&ancillas=0';
  assert.equal(size(navigate(scoped+'&q=near-minimum')),1);
  assert.equal(size(navigate(scoped.replace('size=2','size=1')+'&q=near-minimum')),0);
  assert(navigate(scoped+'&q=nomatch').includes(scoped.replaceAll('&','&amp;')+'"'));
  for(const order of [['dim','target','family'],['target','family','dim'],['family','dim','target']]){
    navigate('#synthesis/exact');
    for(const axis of order)choose('sy-'+axis,{target:'unitary',family:'cyclotomic',dim:'qudit'}[axis]);
    assert.equal(location.hash,mark);
    assert.equal(size($('#sy-list').innerHTML),size(paper));
    assert($('#sy-list').innerHTML.includes('Deaconu'));
    assert($('#sy-tabs').innerHTML.includes('dim=qudit'));
    assert($('#sy-summary').innerHTML.includes('Qudits'));
    assert(!input($('#sy-options').innerHTML,'beyond').includes('disabled'));
  }
  for(const mode of ['','/exact','/approximate']){
    for(const t of targetKeys){
      for(const f of ['',...families]){
        const base=query(mode,f,t),html=navigate(base);
        if(!size(html))continue;
        for(const d of Object.keys(dimensions)){
          const dimPage=navigate(dimensionKey(base,d));
          assert.equal(input(html,d).includes('disabled'),!size(dimPage),base+' '+d);
          if(!size(dimPage))continue;
          for(const [,url] of dimPage.split('id="sy-tabs"')[1].split('</div>')[0].matchAll(/href="([^"]+)"/g)){
            assert(url.includes('dim='+d)&&size(navigate(url.replaceAll('&amp;','&')))>0,url);
          }
        }
      }
    }
  }
}
navigate('#normal-forms');assert($('#nf-list').innerHTML.includes('Recursive Clifford form'));
navigate('#normal-forms/optimisation');assert($('#nf-list').innerHTML.includes('Matsumoto–Amano form'));
navigate('#normal-forms/others');assert($('#nf-list').innerHTML.includes('Bloch–Messiah decomposition'));
assert($('#hero').hidden);
$('#zg-open').onclick();assert($('#zg-menu').open);
assert(noCarousel('#explore').includes('Reversible circuits'));
assert(!$('#zg-menu').open);assert($('#hero').hidden);
assert(noCarousel('#explore/topics').includes('Continuous variables'));
noCarousel('#explore/rev');
noCarousel('#explore/search');
navigate('#home');assert(!$('#hero').hidden);
noCarousel('#families/tree');
// The gallery keeps every circuit diagram and reports matches only while searching or filtering.
const landing=navigate('#rules');
assert(landing.includes('href="#rules/all" aria-current="page">Circuit rules</a>'));
assert(landing.includes('href="#rules/matrix">Matrix rules</a>'));
const browse=landing.split('class="rules-browse"')[1].split('</div>')[0];
assert(browse.includes('href="#rules/families">By circuit family</a>'));
assert(browse.includes('href="#sets">By rule set</a>'));
assert(!landing.includes('← Circuit families'));
assert(!landing.includes('#map/matrix')&&!landing.includes('Matrix presentations'));
assert.equal(location.hash,'#rules/all');
assert(navigate('#rules/allzx').includes('Linear symbolic angles'));
assert.equal(location.hash,'#map/family/allzx');
assert(navigate('#families/results/ct?from=all&layout=full&show=results').includes('id="fr-results"'));
assert.equal(location.hash,'#map/family/ct');
const directory=navigate('#rules/families');
assert.doesNotMatch(directory,/href="#sets"|Rule set index/);
assert(directory.includes('<h1>Rewrite rules</h1>')&&directory.includes('href="#rules/all"'));
assert(directory.includes('href="#rules/all">← Circuit rules</a><h1>Rewrite rules</h1>'));
assert.doesNotMatch(directory,/Browse all diagrams|Circuit rules →/);
assert(!directory.includes('rules-example')&&!directory.includes('href="#rule/'));
assert($('#rf-index-list').innerHTML.includes('class="rf-art"'));
assert($('#rf-index-list').innerHTML.includes('href="#rules/qubit"'));
$('#rf-topic').value='clifford';$('#rf-topic').onchange();
assert.equal($('#rf-count').textContent,'7');
$('#rf-query').value='Makary';$('#rf-query').oninput();
assert.equal($('#rf-count').textContent,'2');
assert.equal(location.hash,'#rules/families?topic=clifford&search=Makary');
const filtered=$('#rf-index-list').innerHTML;
const qubitFamily=navigate('#rules/qubit');
assert(qubitFamily.includes('href="#rules/families?topic=clifford&amp;search=Makary"'));
assert(qubitFamily.includes('Browse all diagrams</a>'));
assert(qubitFamily.includes('CX · 8 rules</a>')&&qubitFamily.includes('CZ · 7 rules</a>'));
navigate('#rules?topic=clifford&search=Makary');
assert.equal(location.hash,'#rules/families?topic=clifford&search=Makary');
assert.equal($('#rf-index-list').innerHTML,filtered);
navigate('#rules?q=CNOT');
assert.equal(location.hash,'#rules/all?q=CNOT');
assert($('#results').innerHTML.includes('#rule/real/CZr'));
const gallery=navigate('#rules/all');
assert($('#hero').hidden);
assert(gallery.includes('class="rules-gallery"')&&gallery.includes('aria-label="Search catalogue"'));
assert(!gallery.includes('class="branches"')&&!gallery.includes('href="#theories/'));
assert.equal(gallery,landing);
assert.doesNotMatch(gallery,/catalogue-guide|How are diagrams counted|Fully illustrated/);
assert.equal(document.title,'Circuit rules | Quantum Circuit Zoo');
assert(!gallery.includes('Illustrated rules'));
assert(!gallery.includes('All diagrams'));
assert($('#total').hidden);
assert.equal($('#total').textContent,'');
assert(gallery.includes('aria-controls="catalogue-filters"')&&gallery.includes('<span>Filters</span>'));
function checkFilterLabels(page){
  const sidebar=page.split('<aside id="catalogue-filters"')[1].split('</aside>')[0];
  assert.doesNotMatch(sidebar,/<small>/);
  const labels=[...sidebar.matchAll(/<label><input type="checkbox" data-key="([^"]+)" value="([0-9]+)"[^>]*>(.*?)<[/]label>/g)];
  assert(labels.length>0);
  const dimensions=labels.filter(m=>m[1]==='dim').map(m=>values.dim[m[2]]);
  assert.deepEqual(dimensions.slice(0,16),[
    'Qubits','Qutrits','Primes above three','Odd prime qudits','Prime qudits','Finite qudits',
    'Binary field','Bits','Wires',
    'Optical modes','Optical paths','Real variables',
    'Coherent branches','Measurement terms','Sum types','Typed isometries'
  ]);
  for(const [,key,index,text] of labels)assert.equal(text,'<span>'+values[key][index]+'</span>');
}
checkFilterLabels(gallery);
assert(!gallery.includes('<legend>Diagram coverage</legend>')&&!gallery.includes('data-key="coverage"'));
for(const key of ['family','dim'])assert(gallery.includes('data-key="'+key+'"'));
assert.doesNotMatch(gallery,/data-key="result"|<legend>Result<[/]legend>/);
const cards=$('#results').innerHTML;
assert.equal(cards.split('class="card small ').length-1,circuitRowCount);
assert.equal(cards.split('class="grid"').length-1,circuitRuleEntries.filter(s=>s.rows.length).length);
assert(!cards.includes('class="more-rules"'));
assert.equal(cards.split('class="textbtn rules-toggle" aria-expanded="true"').length-1,
  circuitRuleEntries.filter(s=>s.rows.length>3).length);
const searchFor=value=>$('input[type=search]').oninput({target:{value}});
const selectFamily=checked=>$('aside').onchange({target:{value:String(values.family.indexOf(getSet('real').family)),dataset:{key:'family'},checked}});
function checkMatchCount(){
  const n=$('#results').innerHTML.split('class="card small ').length-1;
  assert(!$('#total').hidden);
  assert.equal($('#total').textContent,n+(n===1?' match':' matches'));
}
selectFamily(true);
checkMatchCount();
selectFamily(false);
assert($('#total').hidden);
searchFor('no-such-rule-xyz');
assert.equal($('#total').textContent,'0 matches');
searchFor('CNOT');
assert(location.hash.includes('q=CNOT')&&$('#results').innerHTML.includes('#rule/real/CZr'));
checkMatchCount();
selectFamily(true);
assert.equal($('#mobile span').textContent,'Filters (1)');
const matches=$('#results').innerHTML;
assert(matches.includes('class="card small ')&&matches.length<cards.length);
checkMatchCount();
const bookmarked=location.hash;
const about=navigate('#about');
assert(about.includes('<h1>About the Zoo</h1>'));
assert(about.includes('href="https://arxiv.org/abs/2602.09874"')&&about.includes('Colin Blake’s Figures 2–7'));
assert(about.includes('href="https://creativecommons.org/licenses/by/4.0/"')&&about.includes('CC BY 4.0'));
const overview=about.split('<section>')[0];
assert.doesNotMatch(about,/zoo-dialogue|zoo-questions|zoo-visitors|zoo-ai-note/);
assert.doesNotMatch(about,/You can see which results apply to your circuits/);
const aboutOrder=['<h1>About the Zoo</h1>','<p class="zoo-intro">Quantum Circuit Zoo','<p class="zoo-byline">',
  'href="#zoo-map"','id="about/zookeepers"','id="team-heading"','id="about/scope"','<h2>Terminology and notation</h2>',
  '<h2>Circuit diagram conventions</h2>','class="zoo-invitation"','<h2>AI acknowledgement</h2>'];
let prevAbout=-1;
for(const item of aboutOrder){
  const pos=about.indexOf(item);
  assert(pos>prevAbout,item);
  prevAbout=pos;
}
const previewMap=about.split('<div class="zoo-map-preview" role="navigation" aria-label="Zoo map">')[1].split('</div>')[0];
assert(previewMap.includes('href="#zoo-map" aria-label="Open the full Zoo map"'));
assert(previewMap.includes('assets/images/zoo-valley.webp?v=alpine'));
assert.doesNotMatch(about,/Explore the Zoo map|zoo-map-title/);
assert.equal(previewMap.split('class="zm-landmark"').length-1,7);
assert.equal(previewMap.split('</a>').length-1,8);
assert.deepEqual([...previewMap.matchAll(/<a href="([^"]+)" class="zm-stop /g)].map(m=>m[1]).sort(),
  ${JSON.stringify(sectionLinks.slice(0,7).sort())});
assert(about.includes('href="#map">Circuit width</a>'));
assert(about.includes('href="#map/matrix">Matrix presentations</a>'));
assert(about.includes(synthesisGuide.line('dimension $n$ refers to $n × n$ matrices.')));
const conventions=about.split('<h2>Circuit diagram conventions</h2>')[1].split('</section>')[0];
for(const text of [
  '($●$) tests for $1$ and an open circle ($○$) tests for $0$. The target $⊕$',
  'labelled $k$', 'control is $|k⟩$, with $k = 0, …, d − 1$.',
  'give $C₀$, $C₁$ and $C₂$.', 'The $⊕$ in a',
  'modulo $3$. In dimension $d$, the addition is modulo $d$.'
])assert(conventions.includes(synthesisGuide.line(text)),text);
assert(conventions.includes('class="sy-ket"')&&conventions.split('<msub>').length-1===3);
assert(conventions.includes('href="#theory/polycontrol/5"')&&conventions.includes('href="#rules/qutrit"'));
assert(!about.includes('A two-qubit unitary acts on two wires'));
assert(about.includes('<h2>Terminology and notation</h2>'));
assert(about.split('<dl class="pv-guide">')[0].trimEnd().endsWith('<h3 class="pv-guide-title">Verification status</h3>'));
const key=about.split('<dl class="pv-guide">')[1].split('</dl>')[0];
for(const label of ['Unverified','Machine verified','Human reviewed']){
  assert(key.includes('</svg>'+label+'</dt><dd>'),label);
}
assert(key.includes('awaits human approval')&&key.includes('a human reviewed the formalisation'));
assert.deepEqual(about.match(/href="#contribute[^"]*"/g), ['href="#contribute/update"']);
assert(about.includes('<a href="#contribute/update">we’d love to hear from you</a>'));
assert.doesNotMatch(about,/These are questions we keep asking ourselves|ZX Rewrite Zoo/);
const zooScope=about.split('id="about/scope"')[1].split('</section>')[0];
assert.deepEqual([...zooScope.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['#synthesis','#rules/all','#families/forest']);
assert.deepEqual([...zooScope.matchAll(/<p>(.*?)<[/]p>/g)].map(m=>m[1].replace(/<[^>]+>/g,'')),[
  'We currently focus on quantum circuit synthesis and rewriting across different gate sets. We also include selected results on fault-tolerant constructions and quantum algorithms where they relate to synthesis and rewriting.',
  'Our scope may expand as the Zoo grows!'
]);
assert(zooScope.includes('<strong>Our scope may expand as the Zoo grows!</strong>'));
const byline=overview.split('<p class="zoo-byline">')[1].split('</p>')[0];
assert(byline.includes('<strong><a href="https://sarahmengli.com/"'));
assert.equal(byline.replace(/<[^>]+>/g,''),'This website is designed and built by Sarah Meng Li and ChatGPT Astra 6.3.');
assert(byline.endsWith('>Sarah Meng Li</a> and ChatGPT Astra 6.3</strong>.'));
const aiNote=about.split('<section><h2>AI acknowledgement</h2>')[1];
assert(aiNote.trimEnd().endsWith('</article>')&&!aiNote.includes('<svg'));
assert(aiNote.includes('<p>Sarah worked extensively with ChatGPT Astra 6.3'));
assert.equal(about.split('AI acknowledgement').length-1,1);
assert.equal(about.split('ChatGPT Astra 6.3').length-1,2);
const keepers=about.split('<h2 id="team-heading">Meet the Zookeepers</h2>')[1].split('</section>')[0];
assert.deepEqual([...keepers.matchAll(/<a href="(https:[^"]+)"[^>]*>[^]*?<span class="keeper-name">([^<]+)<[/]span>/g)].map(([,url,name])=>[name,url]),
  ${JSON.stringify(zookeeperProfiles)});
assert.equal(keepers.split('class="keeper-photo"').length-1,3);
assert.deepEqual([...keepers.matchAll(/<img class="keeper-photo" src="([^"]+)"/g)].map(m=>m[1]),
  ['assets/images/xiaoning-bian.svg','assets/images/sarah-meng-li.svg','assets/images/john-van-de-wetering.svg']);
assert.deepEqual([...keepers.matchAll(/<span class="keeper-affiliation">([^<]+)<[/]span>/g)].map(m=>m[1]),
  ['Tsinghua University','University of Amsterdam &amp; QuSoft','University of Amsterdam &amp; QuSoft']);
const johnProfile=keepers.split('<li>')[3].split('</li>')[0];
assert.doesNotMatch(johnProfile,/mailto:/);
const roles=keepers.split('<span class="keeper-role">').slice(1).map(s=>s.split('</span>')[0]);
assert.equal(roles.length,3);
assert.equal(roles[2],'Scientific Advisor');
assert(roles[0].includes('href="mailto:bian@dal.ca"')&&roles[0].includes('Machine-checked proofs and verification results'));
assert(roles[1].includes('href="mailto:sarah.li@uva.nl"')&&roles[1].includes('New references, corrections, and website issues'));
assert.doesNotMatch(about,/diagram count|examples and derived equations|counts three times|one instance of a general rule/i);
assert(about.includes('<section><h2>Circuit diagram conventions</h2>')&&about.includes('Read circuit diagrams from left to right, but apply matrices in a product from right to left.'));
assert(about.includes('Follow the direction of each rewrite arrow.'));
assert.doesNotMatch(about,/<details|Sources, checks and credits|Sources and acknowledgements|identifies a question in the source|#papers[?]evidence=|verify_rules[.]py|H gate followed by an X gate/);
assert(about.includes('<strong>Soundness.</strong> If the rules let us rewrite one circuit into another, the two circuits have the same semantics.'));
assert(about.includes('<strong>Completeness.</strong> If two circuits in the family have the same semantics, the rules let us rewrite one into the other.'));
const setsPage=navigate('#sets');
assert(setsPage.includes('href="#rules/all">← Circuit rules</a><h1>Rule sets</h1>'));
assert.doesNotMatch(setsPage,/Browse all diagrams|Circuit rules →/);
assert(setsPage.split('<h1>Rule sets</h1>')[1].trimStart().startsWith('<p class="rules-note">A rule set need not be complete. See <a href="#map">Completeness</a> for known results.</p>'));
assert.equal(document.title,'Rule sets | Quantum Circuit Zoo');
checkFilterLabels(setsPage);
assert.equal($('#total').textContent,circuitRuleEntries.length+' rule sets');
assert(!$('#total').hidden);
assert.doesNotMatch(setsPage,/catalogue-guide|How are diagrams counted/);
assert(!setsPage.includes('rules-gallery')&&setsPage.includes('data-key="coverage"'));
assert.equal(navigate('#home'),'');
navigate(bookmarked+'&coverage=Partially+illustrated');
checkFilterLabels(el.innerHTML);
assert.equal(location.hash,bookmarked);
assert.equal($('#mobile span').textContent,'Filters (1)');
assert.equal($('#results').innerHTML,matches);
// Directory searches and nested details must not replace the original
// gallery's free text, exact suggestion, multi-select filters or position.
{
  const scroll=window.scrollTo;
  window.scrollTo=(x,y)=>{window.scrollY=y};
  for(const [hash,directory,child,y] of [
    ['#rules/all?q=CNOT&family=Clifford&family=Clifford+extensions&dim=Qubits','#rules/families','#rules/qubit',2740],
    ['#rules/all?q=Makary+2026a&by=paper&family=CNOT-dihedral&dim=Qubits','#sets','#presentation/selinger',385]
  ]){
    navigate(hash);
    const original=$('#results').innerHTML,originalCount=$('#total').textContent;
    assert(original.includes('class="card small '));
    window.scrollY=y;
    const link='href="'+esc(hash)+'">← Circuit rules</a>';
    assert(navigate(directory).includes(link));
    assert.equal(window.scrollY,0);
    if(directory==='#sets')searchFor('Selinger');
    else{$('#rf-query').value='Makary';$('#rf-query').oninput()}
    const changed=location.hash;
    assert.notEqual(changed,directory);
    window.scrollY=127;
    navigate(child);
    const back=navigate(changed);
    assert(back.includes(link));
    navigate(back.split('class="gallery-back" href="')[1].split('"')[0].replaceAll('&amp;','&'));
    assert.equal(location.hash,hash);
    assert.equal(window.scrollY,y);
    assert.equal($('#results').innerHTML,original);
    assert.equal($('#total').textContent,originalCount);
  }
  const circuitHash='#rules/all?q=CNOT&family=Clifford&dim=Qubits';
  navigate(circuitHash);
  const originalDiagrams=$('#results').innerHTML;
  window.scrollY=1300;
  const matrixView=navigate('#rules/matrix');
  assert.equal(document.title,'Matrix rules | Quantum Circuit Zoo');
  assert(matrixView.includes('href="'+esc(circuitHash)+'">Circuit rules</a>'));
  assert(!matrixView.includes('class="rules-browse"'));
  $('#ml-q').value='Greylyn';$('#ml-q').oninput();
  assert.equal(location.hash,'#rules/matrix?q=Greylyn');
  window.scrollY=1600;
  navigate('#papers/greylyn/mlgrey');
  navigate('#rules/matrix?q=Greylyn');
  assert.equal(window.scrollY,1600);
  navigate(circuitHash);
  assert.equal(window.scrollY,1300);
  assert.equal($('#results').innerHTML,originalDiagrams);
  navigate('#sets');navigate('#about');
  assert(navigate('#sets').includes('href="#rules/all">← Circuit rules</a>'));
  window.scrollTo=scroll;
}
navigate('#rules/all');
assert.equal($('#results').innerHTML,cards);
// Each former example still opens from its original Rules catalogue card.
for(const path of ['real/CZr','rev/R3','prime/C11','ct/CSH','qutrit/KC','qubit/CPh']){
  const href='#rule/'+path;
  assert(cards.includes('href="'+href+'"'),href);
  navigate(href);
  const [id,code]=path.split('/');
  const row=getRule(getSet(id),code);
  assert(modal.open&&modal.innerHTML.includes(esc(row[1])),href);
  assert(modal.innerHTML.includes(equation(id,row)),href);
  closeRule();
  assert.equal(location.hash,'#rules/all');
}
const data=createGuideData(), seen=new Set(), presentations=new Set(), diagrams=new Set();
for(const topic of new Set(Object.values(data).map(d=>d.topic))){
  for(let page=1;page<50;page++){
    const markup=navigate('#explore?topic='+topic+'&page='+page);
    for(const [,key] of markup.matchAll(/href="#explore\\/([a-zA-Z0-9-]+)\\?/g))seen.add(key);
    if(!markup.includes('More results'))break;
  }
}
assert.deepEqual(seen,new Set(Object.keys(data)));
for(const [id,d] of Object.entries(data)){
  const markup=navigate('#explore/'+id);
  assert(!/undefined|NaN|\\[object Object\\]/.test(markup),id);
  const lead=markup.match(/<p class="zg-lead">(.*?)<[/]p>/)?.[1];
  assert.equal(lead?.replace(/<button [^>]*data-proof-id=[^]*?<[\/]button>/g,'').replace(/<a href="#[^"]+">([^<]+)<[/]a>/g,'$1'),esc(d.short),id);
  assert(markup.includes('href="'+d.href+'"'),id);
  if(id==='qubit'){
    assert(markup.includes('Qubit Clifford — Eight independent rules'));
    assert(lead.includes('#presentation/selinger')&&lead.includes('#set/makqubit'));
  }
  assert(markup.includes('href="'+d.src[2]+'"'),id);
  assert.equal(markup.includes('#equacert/verify/'),Object.hasOwn(EC_CODE,id),id);
  assert.doesNotMatch(markup,/All family results|Try a rewrite/,id);
  if(!d.presentation)continue;
  const s=d.presentation;
  assert(!presentations.has(s.id));presentations.add(s.id);
  assert(!markup.includes('zg-picker')&&!markup.includes('data-zg-turn'),id);
  assert.equal((markup.match(/class="law-table"/g)||[]).length,s.rows.length?1:0,id);
  assert.equal((markup.match(/<tr class="scheme"/g)||[]).length,s.rows.length,id);
  for(const row of s.rows){
    const href=catalogueLink(s,row);
    assert(markup.includes('href="'+esc(href)+'"'),href);
    diagrams.add(href);
  }
}
assert.deepEqual(presentations,new Set(catalogueEntries.map(s=>s.id)));
assert.equal(diagrams.size,catalogueRowCount);
for(const [term,id] of [['Toffoli','rev'],['Clifford+T','ct'],['Selinger','selinger'],['vacuum','cvvacuum']]){
  navigate('#explore/search');
  const field=$('#zg-query');field.value=term;field.oninput();
  assert($('#zg-hits').innerHTML.includes('#explore/'+id+'?q='),term);
  assert(navigate(location.hash).includes(esc(term)),term);
}
for(const [term,key] of [['Clifford+T','ct'],['CNOT+Rₖ','cxr'],['Toffoli+H','tofhad'],['CNOT+ancillas','cnotcat'],['Toffoli+ancillas','tofcat']]){
  for(const query of [term,term.replace('+',' + ')]){
    assert(familySearchMatches(query,'all').some(r=>r.key===key),query);
  }
}
for(const term of ['Clifford+T','Clifford + T','Clifford T','T']){
  const markup=navigate('#explore?q='+encodeURIComponent(term));
  assert(markup.includes('#explore/ct?'),term);
  assert(!markup.includes('#explore/cs?')&&!markup.includes('#explore/bscs?'),term);
}
{
  const title=PAPERS.syn230511305.title;
  const hits=navigate('#explore?q='+encodeURIComponent(title)+'&category=family');
  assert.deepEqual(familySearchMatches(title,'all').map(r=>r.key).sort(),['integral','tofhad']);
  for(const id of ['tofhad','integral'])assert(hits.includes('#families/results/'+id),id);
  assert(!hits.includes('#families/results/ct'));
}
assert(!navigate('#explore?q=%3Cimg%3E').includes('<img>'));
for(let s=0;s<2;s++){
  assert(navigate(s?'#try/2':'#try').includes('Show the rule'));
  const choose=n=>$('.zg-options').onclick({target:{closest(){return {dataset:{zgChoice:String(n)}}}}});
  choose(1-s);assert($('#zg-feedback').textContent);choose(s);assert.equal(location.hash,'#try/'+(2+s));
}
assert(navigate('#try/3').includes('One equality proved'));
navigate('#sets');assert($('#hero').hidden);assert($('#results').innerHTML.includes('#set/rev'));
assert.equal(navigate('#explore/start'),'');
assert.equal(location.hash,'#home');
assert.equal(lastPage,'#home');
assert(!$('#hero').hidden);
assert.equal(navigate('#home'),'');assert(!$('#hero').hidden);
console.log(seen.size,'results,',presentations.size,'presentations,',diagrams.size,'diagram links, menu, search and exercise passed.');
`,loadSite(html));
vm.runInContext("assert.equal(location.hash,'#home');assert.equal(el.innerHTML,'');assert(!$('#hero').hidden);",loadSite(html,'','#explore/start'));
// Compare the actual filter results with the displayed badges and correction notes.
vm.runInContext(String.raw`{
  const visit=hash=>{location.hash=hash;route();return el.innerHTML};
  const verified=markup=>/pv-(machine|human)\b/.test(markup);
  visit('#map/papers');
  const papers=[...$('.paper-list').innerHTML.matchAll(/class="paper-item" href="#papers\/([^"]+)">(.*?)<\/a>/gs)];
  const checked=papers.filter(m=>verified(m[2])).map(m=>m[1]);
  const corrected=Object.keys(PAPERS).filter(key=>visit('#papers/'+key).includes('<summary>Correction notes</summary>'));
  assert(checked.length&&corrected.length);

  const topics=['Circuit families','Rewrite rules','Normal forms','Synthesis','Completeness','Minimality','Formal verification','Open problems','Corrections'];
  const boxes=topics.map(value=>({name:'topic',value,checked:false}));
  el.querySelectorAll=selector=>{
    if(selector!=='input[name="topic"]')return [];
    const inputs=[...el.innerHTML.matchAll(/<input type="checkbox" name="topic" value="([^"]+)"( checked)?>/g)];
    assert.deepEqual(inputs.map(m=>m[1]),topics);
    boxes.forEach((b,i)=>b.checked=!!inputs[i][2]);
    return boxes;
  };
  const search=$('input');
  search.value='';
  const rendered=visit('#papers');
  assert.doesNotMatch(rendered,/<select|>Evidence<|Match any selected topic/);
  assert(rendered.includes('id="paper-topic-hint">Match all selected topics</div>'));
  assert(rendered.includes('aria-labelledby="paper-topic-hint"'));
  const total=Object.keys(PAPERS).length+' papers';
  const found=()=>[...$('.records').innerHTML.matchAll(/<h2><a href="#papers\/([^"]+)"/g)].map(m=>m[1]);
  const select=(...list)=>{
    boxes.forEach(b=>b.checked=list.includes(b.value));
    boxes[0].onchange();
    const keys=found();
    assert.equal(new Set(keys).size,keys.length);
    return keys.sort();
  };
  const ids=Object.keys(PAPERS);
  assert.equal($('.index-count').textContent,total);
  search.value='__no_matching_paper__';
  search.oninput();
  assert.equal($('.index-count').textContent,'0 of '+total);
  $('[data-clear]').onclick();
  assert.equal($('.index-count').textContent,total);
  const familyPapers=select('Circuit families');
  for(const key of ['crss','syn190806076','syn230511305','equa'])assert(familyPapers.includes(key),key);
  assert.deepEqual(familyPapers,ids.filter(k=>familySources.forPaper(k)).sort());
  const normal=ids.filter(k=>normalForms.forPaper(k));
  const synthesis=ids.filter(k=>synthesisData.keywords(k)||problems.some(p=>p.kind==='Synthesis'&&citesPaper(p,k)));
  assert(normal.includes('prime'));
  assert.deepEqual(select('Normal forms'),normal.sort());
  assert.deepEqual(select('Synthesis'),synthesis.sort());
  assert.deepEqual(select('Synthesis','Open problems'),synthesis.filter(k=>problems.some(p=>citesPaper(p,k))));
  assert.deepEqual(select('Normal forms','Synthesis'),normal.filter(k=>synthesis.includes(k)));
  assert.equal(location.hash,'#papers?topic=Normal+forms&topic=Synthesis');
  const joint=found();
  visit(location.hash);
  assert.deepEqual(found(),joint);
  assert.deepEqual(select('Formal verification'),checked.sort());
  assert.deepEqual(select('Corrections'),corrected.sort());
  assert.deepEqual(select('Open problems'),ids.filter(k=>problems.some(p=>citesPaper(p,k))).sort());
  const ruleSources=[...circuitRuleEntries,...matrixLibrary.all].map(s=>s.paper);
  assert.deepEqual(select('Rewrite rules'),[...new Set(ruleSources)].sort());
  const completeness=select('Completeness');
  assert(completeness.includes('prime')&&completeness.includes('greylyn')&&!completeness.includes('ding'));
  const minimality=select('Minimality');
  assert(minimality.includes('blake')&&minimality.includes('dyadic')&&!minimality.includes('prime'));
  assert.deepEqual(select('Normal forms','Completeness'),normal.filter(k=>completeness.includes(k)));
  const byTopic=new Map(topics.map(t=>[t,new Set(select(t))]));
  assert(ids.every(k=>topics.some(t=>byTopic.get(t).has(k))));
  for(let mask=0;mask<(1<<topics.length);mask++){
    const chosen=topics.filter((t,i)=>mask&(1<<i));
    const expected=ids.filter(k=>chosen.every(t=>byTopic.get(t).has(k)));
    assert.deepEqual(select(...chosen),expected.sort(),chosen.join(' AND '));
  }
  visit('#papers?evidence=Formal+evidence');
  assert.equal(location.hash,'#papers?topic=Formal+verification');
  assert.deepEqual(found().sort(),checked);
  visit('#papers?evidence=Corrections');
  assert.equal(location.hash,'#papers?topic=Corrections');
  assert.deepEqual(found().sort(),corrected);
  visit('#papers?topic=Completeness&evidence=Corrections');
  assert.equal(location.hash,'#papers?topic=Completeness&topic=Corrections');
  visit(location.hash);
  assert.deepEqual(found().sort(),corrected.filter(k=>completeness.includes(k)));
  $('[data-clear]').onclick();
  assert.equal(location.hash,'#papers');
  assert.equal($('.index-count').textContent,total);

  const groups=()=>[...$('#results').innerHTML.matchAll(/<h3><a href="([^"]+)">(.*?)<\/h3>/gs)];
  // A result must apply throughout the selected range. Nested filters never duplicate a group.
  const affine=['affcore','afflinear','affquadratic','affcubic'].map(id=>'#presentation/'+id);
  for(const [query,n,count] of [
    ['',4,73],['&dim=Prime+qudits',2,21],['&dim=Odd+prime+qudits',3,41],
    ['&dim=Primes+above+three',4,73],['&dim=Qubits',2,21],['&dim=Qutrits',3,41],
    ['&dim=Finite+qudits',0,0],['&dim=Bits',0,0],['&dim=Prime+qudits&dim=Odd+prime+qudits',3,41]
  ]){
    const params='?family=Phase-affine'+query;
    visit('#rules/all'+params);
    assert.deepEqual(groups().map(m=>m[1]),affine.slice(0,n),params);
    assert.equal($('#total').textContent,count+' matches',params);
    visit('#sets'+params);
    const links=[...$('#results').innerHTML.matchAll(/class="card catalogue-entry [^"]+" href="([^"]+)"/g)];
    assert.deepEqual(links.map(m=>m[1]),affine.slice(0,n),params);
  }
  visit('#rules/all?dim=Qutrits');
  assert(groups().some(m=>m[1]==='#set/prime'));
  assert(groups().some(m=>m[1]===byPresentation.get('polycontrol').href));
  visit('#rules/all');
  const illustrated=groups().filter(m=>verified(m[2])).map(m=>m[1]);
  const diagrams=circuitRuleEntries.filter(s=>s.rows.length);
  assert.deepEqual(illustrated,diagrams.filter(s=>!s.circuitOnly&&verified(proofStatus.forEntry(s.id))).map(s=>s.href));
  // Old URLs discard just the retired filter. Other selections and proof badges survive.
  for(const path of ['#rules/all','#sets']){
    const base=path+'?family=Phase-affine&dim=Odd+prime+qudits';
    visit(base);
    const expected=$('#results').innerHTML;
    const page=visit(base+'&result=Formal+evidence');
    assert.equal(location.hash,base);
    assert.equal($('#results').innerHTML,expected);
    assert.deepEqual([...page.matchAll(/<legend>([^<]+)<[/]legend>/g)].map(m=>m[1]),
      [...(path==='#sets'?['Diagram coverage']:[]),'Circuit family','Dimension or model']);
  }

  // Every entry must be reachable through each of its catalogue labels in both directories.
  const cards=()=>[...$('#results').innerHTML.matchAll(/class="card catalogue-entry [^"]+" href="([^"]+)"/g)].map(m=>m[1]);
  for(const key of ['family','dim']){
    const labels=new Set(circuitRuleEntries.map(s=>s[key]));
    assert([...labels].every(label=>label&&label===label.trim()));
    for(const path of ['#rules/all','#sets']){
      const entries=path==='#sets'?circuitRuleEntries:diagrams;
      const page=visit(path);
      const options=[...page.matchAll(/data-key="([^"]+)"[^>]*><span>([^<]+)<[/]span>/g)].filter(m=>m[1]===key).map(m=>m[2]);
      assert.deepEqual(options.slice().sort(),[...new Set(entries.map(s=>s[key]))].sort());
      for(const value of options){
        visit(path+'?'+new URLSearchParams({[key]:value}));
        const found=path==='#sets'?cards():groups().map(m=>m[1]);
        assert.equal(found.length,new Set(found).size,value);
        for(const s of entries.filter(s=>s[key]===value))assert(found.includes(s.href),value+' '+s.id);
      }
    }
  }
  for(const [family,ids] of [['Reversible',['mixedtoffoli','rigperm']],['Clifford extensions',['realch']],
    ['Controlled circuits',['fengrefined','fengancilla']],['Boolean maps',['fengancilla']]]){
    visit('#rules/all?'+new URLSearchParams({family}));
    const matches=groups().map(m=>m[1]);
    for(const id of ids)assert(matches.includes(byPresentation.get(id).href),id);
    visit('#rules/all?'+new URLSearchParams({q:family,by:'family'}));
    assert.deepEqual(groups().map(m=>m[1]),matches);
  }
  // Within a Rewrite rules filter, multiple selections still form a union.
  const eitherFamily=new Set();
  for(const name of ['Reversible','Controlled circuits']){
    visit('#rules/all?'+new URLSearchParams({family:name,dim:'Bits'}));
    for(const group of groups())eitherFamily.add(group[1]);
  }
  visit('#rules/all?family=Reversible&family=Controlled+circuits&dim=Bits');
  const shared=groups().map(m=>m[1]);
  assert.deepEqual(new Set(shared),eitherFamily);
  assert.equal(new Set(shared).size,shared.length);
  const control=byPresentation.get('controlbases');
  visit('#rules/all?q=Finite+qudits');
  for(const r of control.rows)assert.equal($('#results').innerHTML.includes('href="'+catalogueLink(control,r)+'"'),r[0]==='3');
  for(const dim of ['Qutrits','Prime qudits','Odd prime qudits','Primes above three','Finite qudits','Qubits']){
    const params='?'+new URLSearchParams({family:'Controlled circuits',dim});
    visit('#rules/all'+params);
    const suggestions=ruleSuggestions.choices(filteredEntries()).map(item=>item.label);
    for(const r of control.rows){
      const expected=r[0]==='3'||dim==='Qubits';
      assert.equal($('#results').innerHTML.includes('href="'+catalogueLink(control,r)+'"'),expected,dim+' '+r[0]);
      assert.equal(suggestions.includes(r[1]),expected,dim+' '+r[0]);
    }
    visit('#sets'+params);
    assert(cards().includes(control.href),dim);
  }
}`,loadSite(html));
console.log('Family tree and Explore without the carousel, six Rules links and old bookmarks passed.');
const preview=fs.readFileSync('preview/index.html','utf8');
assert(preview.includes('<a href="#rules">Rewrite rules</a>'));
for(const [shell,base] of [[html,''],[preview,'preview/']]){
  assert.doesNotMatch(shell,/proof lab|#lab\b|\blab\.(?:js|css)\b/i);
  for(const [,file] of shell.matchAll(/<script defer src="(.+?)\?/g)){
    assert.doesNotMatch(fs.readFileSync(base+file,'utf8'),/#lab\b/i,file);
  }
  assert(!shell.includes('contribution-files.js'));
  const site=loadSite(shell,base,'#lab');
  vm.runInContext(`
    const equaCertMail='mailto:bian@dal.ca,sarah.li@uva.nl,john@vdwetering.name,yuan_feng@tsinghua.edu.cn';
    for(const id of ['zookeepers','scope']){
      const target=document.getElementById('about/'+id);
      let scrolled=false;
      target.scrollIntoView=()=>{scrolled=true};
      location.hash='#about/'+id;route();
      assert(scrolled&&el.innerHTML.includes('id="about/'+id+'"'));
      const team=el.innerHTML.split('id="about/zookeepers"')[1].split('</section>')[0];
      assert(team.split('</ul>')[1].includes('questions about EquaCert, please <a href="'+equaCertMail+'">email all four authors</a>'));
    }
    const mapLinks=el.innerHTML.split('class="zoo-map-preview"')[1].split('</div>')[0];
    assert.deepEqual([...mapLinks.matchAll(/<a [^>]*href="([^"]+)"/g)].map(m=>m[1]).sort(),
      ${JSON.stringify(['#zoo-map',...sectionLinks.slice(0,7)].map(link=>(base?'../':'')+link).sort())});
    for(const hash of ['#contribute','#contribute/paper','#contribute/problem','#contribute/proof',
        '#contribute/update','#contribute/update/example','#contribute/correction/equa','#contribute/diagrams/equa']){
      location.hash=hash;route();
      assert(el.innerHTML.includes('<h1>Contribute to the Zoo</h1>'),hash);
      assert.deepEqual([...el.innerHTML.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]),
        ['#about/zookeepers','https://github.com/qc-outreach/quantum-circuit-zoo/issues/new/choose',
         'https://github.com/qc-outreach/EquaCert'],hash);
      assert.doesNotMatch(el.innerHTML,/<(?:form|input|textarea|button|select)/i);
    }
    assert.equal(typeof labPage,'undefined');
    for(const hash of ['#lab','#lab/euler','#lab/test/qubit/E','#lab/phase?demo=1']){
      location.hash=hash;route();
      assert.equal(location.hash,hasGuide?'#rules/all':'#rules');
      assert.equal(current,'rules');
      assert(el.innerHTML.includes('href="#sets">By rule set</a>'));
      assert(el.innerHTML.includes('href="'+(hasGuide?'':'../')+'#rules/families">By circuit family</a>'));
      assert.doesNotMatch(el.innerHTML,/catalogue-guide|How are diagrams counted|Fully illustrated/);
      assert($('#total').hidden);
      if(!hasGuide)assert(!$('#stats').innerHTML.includes('<b>'+catalogueRowCount+'</b>'));
      assert(!el.innerHTML.includes('Illustrated rules'));
      assert(el.innerHTML.includes('href="'+galleryPath+'" aria-current="page">Circuit rules</a>'));
      assert(el.innerHTML.includes('href="#rules/matrix">Matrix rules</a>'));
      assert($('#results').innerHTML.includes('#rule/'));
    }
  `,site);
}
console.log('Public navigation and legacy bookmarks passed on both versions.');
if(preview.includes('collection.js')&&!preview.includes('src/shared/guide.js')){
  vm.runInContext(`
    assert(!hasGuide);assert(!$('#hero').hidden);assert($('#stats').innerHTML.includes('#sets'));
    assert(!$('#stats').innerHTML.includes('href="#theories"'));
    const featured=new Set();
    for(let i=1;i<=6;i++){
      const target=$('.feature').href;
      assert.equal(target,$('.feature-equation').href);
      assert($('.feature-equation').innerHTML.includes('<svg'));
      assert.equal($('#position').textContent,i+' / 6');
      featured.add(target);
      $('#plate-next').onclick();
    }
    assert.equal(featured.size,6);
    assert.equal($('.feature').href,'#rule/real/CZr');
    $('#plate-prev').onclick();assert.equal($('#position').textContent,'6 / 6');
  `,loadSite(preview,'preview/'));
  console.log('The separate artwork preview keeps its own menu and interactive examples.');
}

// Exercise the browser's real lazy startup separately from the eagerly loaded
// catalogue fixtures above. Complete queued scripts in their execution order.
async function checkNavigation(){
  const [before,after]=html.split('</template>');
  const files=[...before.matchAll(/<script defer src="([^"]+)"(?: data-group="([^"]+)")?>/g)]
    .map(([,src,group])=>({getAttribute:()=>src,dataset:{group}}));
  const loader=after.split('<script>')[1].split('</script>')[0];
  const ctx=loadSite(''),get=ctx.document.querySelector;
  const queue=[],listeners=[],loaded=new Set(),hints=[],images=[],idle=[];
  let onLoad,onVisibility,onClick;
  ctx.document.addEventListener=(type,fn)=>{
    if(type==='visibilitychange')onVisibility=fn;
    if(type==='click')onClick??=fn;
  };
  Object.defineProperty(ctx.location,'href',{get(){return 'https://example.test/'+this.hash}});
  ctx.navigator={connection:{saveData:false}};
  ctx.Image=class{
    set src(value){this.url=value;images.push(this)}
  };
  ctx.window.requestIdleCallback=fn=>idle.push(fn);
  ctx.matchMedia=()=>({matches:false});
  Object.assign(ctx,{setTimeout,clearTimeout});
  ctx.document.createElement=tag=>({tag,relList:{supports:()=>true},remove(){}});
  ctx.document.head={appendChild(node){if(node.tag==='script')queue.push(node);else hints.push(node)}};
  get('#zoo-catalogue').content={querySelectorAll:()=>files};
  get('input').value=get('input[type=search]').value=get('#dial0').value='';
  ctx.window.addEventListener=(type,fn)=>{if(type==='hashchange')listeners.push(fn);if(type==='load')onLoad=fn};
  const run=src=>vm.runInContext(src,ctx);
  const execute=file=>run(fs.readFileSync(file,'utf8'));
  const go=hash=>{ctx.location.hash=hash;listeners.forEach(fn=>fn())};
  async function finish(){
    while(queue.length){
      const node=queue.shift(),file=node.src.split('?')[0];
      assert(!loaded.has(file),file+' loaded twice');
      loaded.add(file);
      execute(file);
      node.onload();
    }
    await new Promise(resolve=>setImmediate(resolve));
  }
  run(loader);
  for(const [,file] of after.matchAll(/<script defer src="([^"]+)\?/g))execute(file);
  for(let i=0;i<20;i++)go(i%2?'#home':'#zoo-map');
  assert.equal(queue.length,0);
  go('#acknowledgements');
  assert.equal(queue.length,0);
  assert.equal(ctx.document.title,'Acknowledgements | Quantum Circuit Zoo');
  const thanks=get('#page').innerHTML;
  assert(thanks.includes('<h1>Acknowledgements</h1>'));
  assert(thanks.includes('href="https://homepages.inf.ed.ac.uk/cheunen/"')&&thanks.includes('>Chris Heunen</a>'));
  assert(thanks.includes('href="https://www.cs.ox.ac.uk/people/quanlong.wang/"')&&thanks.includes('>Quanlong Wang</a>'));
  go('#home');
  // A slow connection, data-saver setting or background tab should never
  // start speculative work. Warming only issues hints, never script execution.
  const initial=hints.length;
  ctx.document.hidden=true;
  onLoad();
  for(const [hidden,connection] of [[false,{saveData:true}],[true,{}],[false,{effectiveType:'3g'}],[false,{downlink:1}]]){
    ctx.document.hidden=hidden;
    ctx.navigator.connection=connection;
    onVisibility();
    assert.equal(idle.length,0);
    assert.equal(hints.length,initial);
    assert.equal(images.length,0);
  }
  ctx.navigator.connection={};
  onVisibility();
  idle.shift()();
  onVisibility();
  idle.shift()();
  assert.equal(images.length,2);
  assert.equal(hints.length,initial+4);
  assert.equal(queue.length,0);
  const opening=images[0];
  const header=['#families/forest','#map','#synthesis','#zoo-map','#explore/search'].map(hash=>({
    hash,textContent:hash.slice(1),closest:()=>true,getAttribute:()=>hash==='#explore/search'?'Search':null,
    setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]}
  }));
  const queryAll=ctx.document.querySelectorAll;
  ctx.document.querySelectorAll=s=>s==='#sections a, .zg-links a, .zg-map-link, .zg-top a'?header:queryAll(s);
  const selected=()=>header.filter(a=>a['aria-current']).map(a=>a.hash);
  go('#families/forest');
  assert.equal(queue.length,2);
  assert.deepEqual(selected(),['#families/forest']);
  run("markPendingTab('#map/ct/2')");
  assert.deepEqual(selected(),['#map']);
  run("markPendingTab('#families/forest')");
  assert(ctx.document.title.includes('Loading…'));
  assert(get('#page').inert);
  await finish();
  assert.match(get('#page').innerHTML,/class="ff-forest"/);
  assert.equal(ctx.document.title,'Circuit family forest | Quantum Circuit Zoo');
  go('#about');
  assert.equal(queue.length,7); // src/shared/markup.js is shared with the forest
  await finish();
  assert.match(get('#page').innerHTML,/About the Zoo/);
  const about=get('#page').innerHTML;
  go('#map');
  assert.equal(opening.fetchPriority,'high');
  go('#synthesis');
  assert.deepEqual(selected(),['#synthesis']);
  assert(queue.length>0);
  go('#zoo-map');
  await finish();
  assert.deepEqual(selected(),['#zoo-map']);
  assert.equal(ctx.document.title,'Zoo map | Quantum Circuit Zoo');
  assert(!loaded.has('src/circuit-families/family-forest.js'));
  // An image error must leave room for a later explicit request.
  opening.onerror();
  go('#map');
  assert(hints.some(h=>h.rel==='preload'&&h.href===opening.url));
  for(let i=1;i<images.length;i++)images[i].onload();
  for(let i=initial;i<hints.length;i++)if(hints[i].rel==='prefetch')hints[i].onload();
  assert(!images.some(image=>/forest-morning|zoo-valley|observatory-dawn/.test(image.url)));
  assert.equal(queue.length,0);
  go('#about');
  assert.equal(get('#page').innerHTML,about);
  go('#families/forest/qudits');
  await finish();
  assert(loaded.has('src/circuit-families/family-forest.js'));
  assert.equal(ctx.document.title,'Qudit circuits | Quantum Circuit Zoo');
  for(const hash of ['#theories/control','#contrast','#explore/search','#rules/all','#papers','#open']){
    go(hash);
    if(hash==='#explore/search'){
      assert.deepEqual(selected(),[hash]);
      assert(ctx.document.title.startsWith('Search'));
    }
    await finish();
    if(hash==='#explore/search'){
      assert.deepEqual(selected(),[hash]);
      let prevented=false;
      const clickSearch=()=>get('.zg-top a').onclick({button:0,preventDefault(){prevented=true}});
      get('#page').inert=true;
      clickSearch();
      assert(!prevented,'A stale search box cannot intercept a new search');
      get('#page').inert=false;
      clickSearch();
      assert(prevented,'The active search retains its query');
    }
    assert.equal(get('#page').inert,false);
    assert(get('#page').innerHTML.length>100,hash);
  }
  for(const [hash,title] of [['#synthesis','Synthesis'],['#families/forest','Circuit family forest'],
    ['#normal-forms','Normal forms'],['#explore/search','Search the Zoo'],['#papers','Papers']]){
    go(hash);
    await finish();
    assert.equal(ctx.document.title,title+' | Quantum Circuit Zoo',hash);
  }
  console.log('On-demand scripts, repeated landing visits and interrupted navigation passed.');
  // Header tabs should update immediately. Replaying a queued hashchange
  // must not render twice or replace the latest page with a stale one.
  const tabClick=(hash,options={})=>{
    const link={hash,getAttribute:()=>hash,closest:s=>s==='a'||s==='header.zg, #sections'?link:null};
    let intercepted=false;
    onClick({target:link,button:0,preventDefault(){intercepted=true},...options});
    return intercepted;
  };
  const notify=url=>listeners.forEach(fn=>fn({newURL:url}));
  assert(!tabClick('#open',{ctrlKey:true}));
  assert(tabClick('#normal-forms'));
  const normal=ctx.location.href;
  assert.equal(ctx.document.title,'Normal forms | Quantum Circuit Zoo');
  assert(tabClick('#open'));
  const questions=ctx.location.href;
  assert(tabClick('#papers'));
  const version=run('routeVersion');
  notify(normal);notify(questions);notify(ctx.location.href);
  assert.equal(version,run('routeVersion'));
  assert.equal(ctx.document.title,'Papers | Quantum Circuit Zoo');
  ctx.location.hash='#open';notify(questions);
  assert.equal(ctx.document.title,'Open problems | Quantum Circuit Zoo');
  ctx.location.hash='#papers';notify(ctx.location.href);
  assert.equal(ctx.document.title,'Papers | Quantum Circuit Zoo');
  console.log('Immediate navigation, rapid tab clicks and history traversal passed.');
}
// Exercise the Pages bundles using the same ordered sources as the Liquid
// templates. Also assert the number of blocking requests and the fallback
// for a missing stylesheet or a script that did not finish evaluating.
async function checkBundles(){
  const [before,after]=html.split('</template>');
  const loader=after.split('<script>')[1].split('</script>')[0];
  const files=[...before.matchAll(/<script defer src="([^"]+)"(?: data-group="([^"]+)")?>/g)]
    .map(([,src,group])=>({getAttribute:()=>src,dataset:{group}}));
  const links=[...before.matchAll(/<link rel="stylesheet" href="([^"]+)"(?: data-sheet="([^"]+)")?/g)]
    .map(([,href,sheet])=>({getAttribute:()=>href,dataset:{sheet}}));
  assert(links.length>0);
  assert(!after.includes('<link rel="stylesheet"'));
  const packTemplate=fs.readFileSync('_includes/zoo-pack.liquid','utf8');
  assert(packTemplate.includes('document.currentScript.dataset.ready'));
  assert(fs.readFileSync('_includes/zoo-sheet.liquid','utf8').includes('--zoo-{{ page.zoo_group }}-ready'));
  const packs=new Map();
  for(const key of ['about','sources','forms','core','directory','editions','families','equacert','explore']){
    const template=fs.readFileSync('bundles/zoo-'+key+'.js.liquid','utf8');
    assert(template.includes('permalink: /zoo-'+key+'.js'));
    assert(template.includes('zoo_group: '+key));
    const code=files.filter(f=>(f.dataset.group||'core')===key)
      .map(f=>fs.readFileSync(f.getAttribute('src').split('?')[0],'utf8')).join('\n;\n');
    assert(code.length>0);
    packs.set('zoo-'+key+'.js',{key,code});
  }
  function setup(){
    const ctx=loadSite(''),get=ctx.document.querySelector,queue=[],styles=[],seen=new Set();
    ctx.location.hostname='qc-outreach.github.io';
    ctx.navigator={connection:{saveData:true}};
    const storage=new Map();
    ctx.sessionStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
    ctx.matchMedia=()=>({matches:false});
    ctx.getComputedStyle=()=>({getPropertyValue:()=>'1'});
    ctx.document.createElement=tag=>({tag,dataset:{},setAttribute(){},remove(){}});
    ctx.document.head={appendChild(node){
      if(node.tag==='script')queue.push(node);
      if(node.rel==='stylesheet')styles.push(node);
    }};
    get('#zoo-catalogue').content={querySelectorAll:s=>s==='link'?links:files};
    get('input').value=get('input[type=search]').value=get('#dial0').value='';
    const run=code=>vm.runInContext(code,ctx);
    run(loader);
    for(const [,file] of after.matchAll(/<script defer src="([^"]+)\?/g))run(fs.readFileSync(file,'utf8'));
    assert.equal(styles.length,3);
    assert.match(styles[1].href,/^zoo-views\.css\?v=/);
    assert.match(styles[2].href,/^src\/shared\/art-previews\.css\?v=/);
    assert.match(styles[0].href,/^zoo-styles\.css\?v=/);
    assert.equal(queue.length,0);
    async function visit(hash,expected){
      ctx.location.hash=hash;
      run('route()');
      if(expected!=null)assert.equal(queue.length,expected,hash);
      for(const node of queue.splice(0)){
        const path=node.src.split('?')[0];
        assert(!seen.has(path),'Duplicate script '+path);
        seen.add(path);
        assert.equal(node.async,false);
        const pack=packs.get(path);
        if(pack){
          run(pack.code);
          node.dataset.ready=pack.key;
        }else run(fs.readFileSync(path,'utf8'));
        node.onload();
      }
      await new Promise(resolve=>setImmediate(resolve));
      assert.equal(get('#page').inert,false);
      assert(get('#page').innerHTML.length>100,hash);
    }
    return {ctx,styles,queue,seen,visit,run};
  }
  // The comparison tables and optical correction notes work without
  // loading graph rendering code. Entering the graph loads it once.
  const widths=setup();
  widths.styles.forEach(s=>s.onload());
  await widths.visit('#map/qcoriginal/2',8);
  assert(widths.run("$('#matrix').innerHTML.includes('Original QC · 18 rules')"));
  await widths.visit('#map/family/cvvacuum',0);
  assert(widths.run("el.innerHTML.includes('19 numbered rules')"));
  await widths.visit('#map/family/cvgaussian',0);
  await widths.visit('#map/family/exactqc',0);
  await widths.visit('#map/matrix',0);
  await widths.visit('#map/papers',0);
  assert(!widths.seen.has('src/verification/ec-evidence.js'));
  await widths.visit('#explore/search',2);
  assert(widths.seen.has('src/verification/ec-evidence.js'));
  await widths.visit('#explore/prime',0);
  assert(widths.run("el.innerHTML.includes('#equacert/verify/prime')"));
  await widths.visit('#equacert/verify/prime',1);
  await widths.visit('#explore/search',0);
  assert.equal(widths.run("typeof familyPage"),'undefined');
  await widths.visit('#families/all',2);
  assert.equal(widths.run("typeof familyPage"),'function');
  await widths.visit('#families/results/exactqc',0);
  await widths.visit('#map/qcsimplified/2',0);
  assert(widths.run("$('#mapInfo').innerHTML.includes('Simplified QC · 11 rules')"));
  // The graph uses the shared optical correction without the full note
  // directory. A fragment bookmark then needs just that remaining pack.
  const graph=setup();
  graph.styles.forEach(s=>s.onload());
  await graph.visit('#families/cv',9);
  assert(!graph.seen.has('zoo-directory.js'));
  assert(graph.run("el.innerHTML.includes(esc(opticalPhaseNote.basis))"));
  await graph.visit('#families/results/ct',0);
  await graph.visit('#fragment/integral',1);
  assert(graph.run("el.innerHTML.includes(esc(sourceNotes.integral.entries[0].basis))"));
  await graph.visit('#families/cv',0);
  // A direct Normal forms visit must not depend on the rules catalogue.
  // Check every link in the lightweight view against its full proof entry.
  const cold=setup();
  cold.styles.forEach(s=>s.onload());
  await cold.visit('#normal-forms',5);
  assert(!cold.seen.has('zoo-editions.js')&&!cold.seen.has('zoo-directory.js'));
  assert(cold.run("typeof equation==='undefined' && typeof paperMath==='undefined'"));
  const destinations=cold.run(`normalData.forms.map(f=>{
    normalForms.render(f.category,f.id);
    return $('#nf-list').innerHTML;
  }).join('')`);
  await cold.visit('#rules/all',3);
  assert(cold.run("typeof equation==='function' && typeof paperMath.typeset==='function'"));
  const proofLinks=[...destinations.matchAll(/<a href="(#(?:set|theory|presentation)\/([^"]+))" title="([^"]+)">/g)];
  const count=[...fs.readFileSync('src/normal-forms/normal-forms.js','utf8').matchAll(/^  proof\('/gm)].length;
  assert(count>0);
  assert.equal(new Set(proofLinks.map(m=>m[2])).size,count);
  for(const [,url,id,title] of proofLinks){
    const target=cold.run('byPresentation.get('+JSON.stringify(id)+')');
    assert.equal(url,target.href);
    assert(title.startsWith(cold.run('esc('+JSON.stringify(target.name)+')')+' · '),id);
  }
  await cold.visit('#normal-forms',0);
  await cold.visit('#families/all',2);
  await cold.visit('#normal-forms',0);
  await cold.visit('#families/results/tofhad',0);
  await cold.visit('#normal-forms/completeness/qubit',0);
  const main=setup();
  main.styles.forEach(s=>s.onload());
  await main.visit('#synthesis',5);
  assert(!main.seen.has('zoo-core.js')&&main.seen.has('zoo-forms.js'));
  assert.equal(main.run('Object.keys(PAPERS).length'),cold.run('Object.keys(PAPERS).length'));
  await main.visit('#open',0);
  await main.visit('#open/bscs',0);
  assert(main.run("el.innerHTML.includes('#map/bscs/4')"));
  await main.visit('#normal-forms',0);
  await main.visit('#papers',3);
  assert(main.seen.has('zoo-forms.js'));
  await main.visit('#families/results/qubit',2);
  await main.visit('#rules/all',0);
  await main.visit('#normal-forms',0);
  await main.visit('#rules/matrix',0);
  await main.visit('#synthesis',0);
  const direct=setup();
  direct.styles[0].onerror();
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(direct.styles.slice(3).map(s=>s.href),links.map(l=>l.getAttribute('href')));
  direct.styles.slice(3).forEach(s=>s.onload());
  await direct.visit('#open',5);
  assert(direct.seen.has('zoo-forms.js'));
  await direct.visit('#open/mixed-replacement',3);
  assert.equal(direct.ctx.location.hash,'#papers/fengrefined');
  const interrupted=setup();
  interrupted.styles.forEach(s=>s.onload());
  const pending=interrupted.ctx.window.zooResources.prepare('about');
  interrupted.queue.forEach(s=>s.onload());
  await assert.rejects(pending,e=>e.useOriginals===true);
  console.log('Production script packs, request budgets, citation dependencies and stylesheet fallback passed.');
}
checkNavigation().then(checkBundles).catch(error=>{console.error(error);process.exitCode=1});
