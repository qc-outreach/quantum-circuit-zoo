'use strict';
// A fictitious paper lives in memory only. See CONTRIBUTING.md for the CLI.
const test=require('node:test');
const assert=require('node:assert/strict');
const {prepare,check,init,template,getLedger}=require('./update-paper.cjs');
const {readFiles,inspect,sectionNames,ledger,shells}=require('./paper-index.cjs');
const original=readFiles();
const index=inspect(original);
test('arXiv URLs resolve to the original paper or a new draft without a second entry',()=>{
  const data=getLedger(original);
  assert.equal(init(index,data,'https://arxiv.org/pdf/2602.16927v1.pdf').key,'freequantum');
  const draft=init(index,data,'arXiv:9901.00001v2');
  assert.equal(draft.source,'9901.00001');
  assert.equal(draft.citation.id,draft.source);
  assert.deepEqual(Object.keys(draft.sections),sectionNames);
});
function example(){
  const key='zooFixture';
  const input=template(index,key);
  input.source='9901.00001';
  input.locator='Theorems 1 and 2, pp. 2–5';
  input.citation={id:input.source,title:'A fictitious paper for exercising all sections',authors:'A. Example',
    short:'Example',year:1999,venue:'Test',topic:'Discrete circuits',note:'An integration test.',scope:'Test circuits only.'};
  input.audit={references:['sqrtpi'],note:'Example proof dependency for this test.'};
  input.add={
    families:{qubit:['Normal forms','Exact synthesis'],ct:['Normal forms']},
    theories:[{branch:'control',id:'testscope',name:'Test scope',theorem:'Theorem 1',page:2,status:'complete',
      model:'Test model.',semantics:'Exact equality.',result:'Test completeness claim.',limits:'One qubit only.',
      families:['qubit'],related:['sqrtpi'],rules:[['Hadamard','H H','I','One wire','Fig. 1',2]],drawings:[[1,'H0 H0','']]}],
    synthesis:[{mode:'exact',slug:'clifford',kind:'unitary',page:3,where:'Theorem 2',
      row:[['Demo synthesis',{problem:'Compile a test case',method:'Example method',cost:'One gate',ancillas:'0'},
        {wires:'n',dims:['qubit']}],'n qubits','Demo condition.','Demo detail.']}],
    relatedForms:[{id:'ma',where:'Lemma 4',page:7,note:'Example supporting reference.'}],
    forms:[{id:'demo-form',category:'others',topic:'cliff',family:'Qubit Clifford',scope:'n qubits',name:'Example form',
      rails:1,word:'H S',legend:'Two stages.',purpose:'Demo purpose.',guarantee:'A test bound.',dims:['qubit'],
      width:'n',methods:['stages'],uses:['synthesis'],kinds:['bounds'],summary:'Two gates.',where:'Lemma 2',page:4}],
    questions:[{id:'fixture-q',title:'Is this test sufficient?',kind:'Verification',where:'§6',page:7,detail:'A test question.'}],
    progress:[{id:'sqrt-pi',theorems:[[1,2]],text:'A test of supporting evidence.'}]
  };
  return input;
}
test('one input updates all six catalogues, search, paper pages and cache versions once',()=>{
  const {plan}=prepare(original,example(),true);
  for(const name of sectionNames)assert(plan.sections[name].length,name);
  assert.deepEqual(plan.sections.normalForms,['demo-form','related:ma']);
  assert.deepEqual(plan.sections.openProblems,['fixture-q','progress:sqrt-pi']);
  assert(plan.sections.rules.includes('testscope:1'));
  assert(plan.sections.completeness.includes('complete:testscope'));
  const {files,changes}=prepare(original,plan);
  for(const path of [...shells,ledger,'src/papers/references.js','src/papers/paper-pages.js','src/open-problems/open-problems.js','src/normal-forms/normal-data.js','src/circuit-families/family-results.js',
    'src/circuit-families/family-definitions.js','src/synthesis/synthesis.js','src/rewrite-rules/illustrations.js','src/completeness/result-notes.js','src/rewrite-rules/control-data.js'])assert(changes.includes(path),path);
  for(const shell of shells)assert.match(files.get(shell),/references\.js\?v=paper-/);
  assert.deepEqual(prepare(files,plan).changes,[]);
  assert.deepEqual(original,readFiles());
  assert.throws(()=>check(new Map(files).set(ledger,original.get(ledger))),/missing review/);
  assert.throws(()=>check(new Map(files).set('src/normal-forms/normal-data.js',original.get('src/normal-forms/normal-data.js'))),/normalForms/);
});
test('input errors cannot create a partial catalogue or a duplicate record',()=>{
  const bad=(edit,msg)=>{const entry=example();edit(entry);assert.throws(()=>prepare(original,entry,true),msg)};
  bad(e=>e.add.questions.push({...e.add.questions[0],title:'A second title?'}),/Duplicate question ID/);
  bad(e=>e.add.questions.push({...e.add.questions[0],id:'another-id'}),/Duplicate question title/);
  bad(e=>e.add.progress.push(e.add.progress[0]),/Duplicate progress/);
  bad(e=>e.add.families={nosuchfamily:['Normal forms']},/unknown family/);
  bad(e=>e.add.theories[0].drawings=[],/drawing/);
  bad(e=>e.add.synthesis[0].slug='invalid',/synthesis family/);
  bad(e=>e.add.forms[0].id='ma',/duplicate form/);
  bad(e=>e.citation.title=index.get('sqrtpi').paper.title,/duplicate.*title/);
  bad(e=>{e.add={};e.source=e.citation.id='2602.16927'},/duplicate source/);
  bad(e=>{e.add={};delete e.citation.id;e.source=e.citation.url='https://arxiv.org/abs/2310.14056v2'},/duplicate source/);
  bad(e=>e.source='2310.14056',/verify the source/);
  assert.deepEqual(original,readFiles());
});
test('require an explicit disposition per section and at least one result',()=>{
  const entry=example();
  delete entry.audit;
  entry.add={};
  entry.sections=Object.fromEntries(sectionNames.map(s=>[s,'No matching result in the article.']));
  assert.throws(()=>prepare(original,entry),/bibliography-only/);
  delete entry.sections.normalForms;
  assert.throws(()=>prepare(original,entry),/normalForms/);
  const old=template(index,'freequantum',getLedger(original).tracked.freequantum);
  old.sections.synthesis.pop();
  assert.throws(()=>prepare(original,old),/freequantum \/ synthesis/);
});
test('the two Π papers retain distinct fragments, costs and question provenance',()=>{
  const pi=index.get('freequantum').sections,root=index.get('sqrtpi').sections;
  assert(pi.families.includes('gaussian')&&pi.families.includes('cyclotomic'));
  assert(pi.synthesis.some(id=>id.startsWith('exact-')&&id.endsWith('Gaussian-dyadic-entry-test')));
  for(const mode of ['exact','approximate'])assert(pi.synthesis.some(s=>s.startsWith(mode+'-pik-')&&s.endsWith('Fourier-transform')));
  assert(root.completeness.includes('width:sqrtpict'));
  assert(root.openProblems.includes('progress:sqrt-pi')&&!root.openProblems.includes('sqrt-pi'));
  for(const s of [root,pi])assert.deepEqual(s.normalForms,[]);
  assert.deepEqual(root.synthesis,[]);
});
