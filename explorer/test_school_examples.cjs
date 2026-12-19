const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const app=vm.createContext({});
for(const name of ['language','glossary','semantics','school'])
 vm.runInContext(fs.readFileSync(__dirname+'/'+name+'.js','utf8'),app);
const examples=app.schoolExamples();
const sentences=examples.map(x=>x.sentence);
assert.equal(new Set(sentences).size,examples.length);
const output=execFileSync('python3',['-c',
 'from school_corpus import batch; import json,sys; batch(json.load(sys.stdin))'],
 {cwd:__dirname,input:JSON.stringify(sentences),encoding:'utf8',maxBuffer:12*1024*1024});
const data=output.trim().split('\n').map(line=>JSON.parse(line));
assert.equal(data.length,examples.length);
for(const [i,[s,rows]] of data.entries()){
 const example=examples[i];
 assert.equal(example.sentence,s);
 const options=rows.map((_,j)=>j);
 const models=rows.map(r=>app.schoolModel(r.tree,app.readMeaning(r.mrs,s)));
 for(const order of [options,options.slice().reverse()]){
  const ranks=app.exampleRanks(example,order,j=>models[j]);
  assert.ok(ranks,s);
  assert.equal(new Set(ranks).size,example.targets.length);
  if(ranks.length===2){
   const [a,b]=ranks.map(rank=>models[rank][0].units[app.exampleDifference(example)]);
   assert.ok(a.role!==b.role||a.text!==b.text,s);
  }
 }
 assert.equal(app.exampleRanks(example,[],()=>null),null);
}
console.log('Verified',examples.length,'school examples and',examples.filter(e=>e.targets.length===2).length,'comparisons.');
