'use strict';
// Run with Node from the repository root. Use the site's production loader
// to measure blocking JS, independent of browser timing, cache and network.
// These are gzip estimates of source bytes, not observed transfer times.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {gzipSync}=require('node:zlib');
const {execFileSync}=require('node:child_process');
const read=f=>fs.readFileSync(f,'utf8');
const gzip=text=>gzipSync(text,{level:6}).length;
const html=read('index.html');
const source=url=>url.split('?')[0];
const tags=(pattern,section)=>[...section.matchAll(pattern)].map(([,url,group])=>({
  url,dataset:{group,sheet:group},getAttribute:()=>url
}));
function manifest(page){
  const [catalogue,shell]=page.split('</template>');
  const loader=shell.split('<script>')[1].split('</script>')[0];
  const scripts=tags(/<script defer src="([^"]+)"(?: data-group="([^"]+)")?>/g,catalogue);
  const styles=tags(/<link rel="stylesheet" href="([^"]+)"(?: data-sheet="([^"]+)")?>/g,catalogue);
  const startup=tags(/<script defer src="([^"]+)"/g,shell);
  return {scripts,styles,startup,loader};
}
const current=manifest(html);
const {scripts,styles,startup}=current;
const sizes=new Map();
for(const {url} of [...scripts,...styles,...startup])sizes.set(source(url),gzip(read(source(url))));
function budget(label,actual,limit){
  assert(actual<=limit,label+' exceeds budget ('+actual+' > '+limit+')');
}
const entries=fs.readdirSync('bundles').filter(f=>/^zoo-.*\.(js|css)\.liquid$/.test(f));
assert.equal(entries.length,11,'Expected nine script bundles and two stylesheets');
for(const file of entries){
  const template=read('bundles/'+file),key=template.match(/^zoo_group: (\S+)$/m)?.[1];
  const fileName=file.split('.liquid')[0],css=fileName.endsWith('.css');
  assert(key&&template.includes('permalink: /'+fileName),file);
  const helper=css?'zoo-sheet':'zoo-pack';
  assert(template.includes('{% include _includes/'+helper+'.liquid %}'),file);
  const items=(css?styles:scripts).filter(s=>(s.dataset.group||(css?'styles':'core'))===key);
  assert(items.length,file+' empty');
  const bytes=gzip(items.map(s=>'/* '+source(s.url)+' */\n'+read(source(s.url))).join(css?'\n':'\n;\n'));
  sizes.set(fileName,bytes);
  // Cap the bytes a single edit can invalidate in a shared pack.
  budget(fileName,bytes,css?38000:105000);
}
const bytes=urls=>urls.reduce((n,url)=>{
  const size=sizes.get(source(url));
  assert(size,'Unknown resource '+url);
  return n+size;
},0);
const first=bytes(startup.map(t=>t.url))+gzip(html);
budget('startup HTML and JS',first,35000);
function load({scripts,styles,loader}=current){
  const requested=[],sheets=[];
  const document={hidden:true,addEventListener(){},createElement(){return {setAttribute(){}}},head:{
    appendChild(node){
      if(node.src)requested.push(node.src);
      if(node.rel==='stylesheet')sheets.push(node.href);
    }
  },querySelector(){return {content:{querySelectorAll:s=>s==='link'?styles:scripts}}}};
  const window={addEventListener(){}};
  vm.runInNewContext(loader,{document,window,location:{hash:'',hostname:'qc-outreach.github.io'},
    matchMedia:()=>({matches:false}),navigator:{connection:{saveData:true}}});
  assert.equal(requested.length,0,'No catalogue on the homepage');
  return {sheets,visit(path){
    const from=requested.length;
    window.zooResources.prepare(...path.split('/'));
    assert.equal(new Set(requested).size,requested.length,'Duplicate script on '+path);
    return requested.slice(from);
  }};
}
const base=load();
budget('stylesheet requests',base.sheets.length,3);
budget('stylesheets',bytes(base.sheets),100000);
console.log('HTML + startup JS:',first,'bytes. CSS:',bytes(base.sheets),'bytes.');
const routes=[
  ['home',0,0],['zoo-map',0,0],['acknowledgements',0,0],['families/forest',2,8500],['about',2,37000],
  ['normal-forms',5,200000],['synthesis',5,200000],['open',5,200000],['contribute',4,130000],
  ['families/all',10,480000],['families/forest/qudits',10,480000],['families/results/tofhad',10,480000],
  ['rules/all',8,435000],['rules/families',8,435000],['map',8,435000],['map/papers',8,435000],
  ['map/matrix',8,435000],['papers',8,435000],['theories',9,445000],['theory/realch',8,435000],
  ['explore/search',10,450000],['equacert',10,460000]
];
for(const [path,count,max] of routes){
  const site=load(),added=site.visit(path);
  const total=bytes(added);
  budget(path+' requests',added.length,count);
  budget(path+' gzip bytes',total,max);
  if(['families/all','rules/all','map','synthesis','open','papers'].includes(path)){
    assert.equal(site.visit('normal-forms').length,0,path+' → Normal forms');
  }
  site.visit('home');
  assert.equal(site.visit(path).length,0,'Warm return to '+path);
  console.log(path,added.length,total);
}
// Check what changes for a returning visitor, including cache versions.
// A feature branch can supply a nearby commit with PERF_BASE=<sha>.
const parent=process.env.PERF_BASE;
if(parent&&/^[a-f0-9]{40}$/.test(parent)&&!/^0+$/.test(parent)){
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8'});
  const before=git('show',parent+':index.html');
  const changed=new Set(git('diff','--name-only',parent,'HEAD').trim().split('\n'));
  for(const item of [...scripts,...styles,...startup]){
    const file=source(item.url);
    if(changed.has(file))assert(!before.includes('"'+item.url+'"'),file+' changed without a new cache version');
  }
  // Moving an unchanged file can invalidate both its previous and new
  // group. Compare final URLs after each manifest runs its own loader.
  function resources(data){
    const site=load(data);
    const urls=data.startup.map(s=>s.url).concat(site.sheets);
    for(const [route] of routes)urls.push(...site.visit(route));
    return new Set(urls);
  }
  const old=resources(manifest(before));
  const bumped=[...resources(current)].filter(url=>!old.has(url));
  console.log('New resource URLs across all tested routes:',bytes(bumped),'gzip bytes',bumped.map(source).join(', '));
}
