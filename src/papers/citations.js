'use strict';
// The lightweight catalogues share reference links and correction disclosures.
const articleURL = p => p.url || 'https://arxiv.org/abs/'+p.id;
// Keep references that name a specific revision on that revision.
const citedRevisions={nf250412710:'v2',nf261001024:'v3',syn260817846:'v2'};
const pageURL = (key,num) => {
  const p=PAPERS[key];
  const pdf=p.pdf||(p.id?'https://arxiv.org/pdf/'+p.id+(citedRevisions[key]||''):/\.pdf$/i.test(p.url)?p.url:null);
  return pdf&&num?pdf+'#page='+num:articleURL(p);
};
const paperKey = id => Object.hasOwn(PAPERS,id) ? id : null;
function refLink(key, num, text){return ext(pageURL(key,num),esc(text))}

function sourceDisclosure(id,record=sourceNotes[id]){
  if(!record)return '';
  const body=record.entries.map(({label,issue,basis,links})=>
    '<article><strong>'+esc(label)+'</strong><p>'+esc(issue)+'</p><p>'+esc(basis)+'</p>'+
    '<p class="note-citations">'+links.map(([url,text])=>ext(url,esc(text))).join('')+'</p></article>'
  ).join('');
  return '<details class="source-notes" data-note-for="'+esc(id)+'"><summary>'+
    esc(record.summary)+'</summary>'+body+'</details>';
}
