// Generate transformations from real readings and reparse them independently.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const app=vm.createContext({});
for(const file of ['language','glossary','semantics','school','probes'])
 vm.runInContext(fs.readFileSync(__dirname+'/'+file+'.js','utf8'),app);
function batch(sentences){
 const out=execFileSync('python3',['-c','from school_corpus import batch; import sys,json; batch(json.load(sys.stdin))'],
  {cwd:__dirname,input:JSON.stringify([...new Set(sentences)]),encoding:'utf8',maxBuffer:32*1024*1024});
 return new Map(out.trim().split('\n').map(line=>JSON.parse(line)));
}
const give='Der Mann gibt dem Kind das Buch.';
const tests=[
 ['Peter hat das Buch gelesen.',2,'passive','Das Buch ist gelesen worden.'],
 ['Gibt der Mann dem Kind das Buch?',2,'question','Wem gibt der Mann das Buch?'],
 ['Gibt der Mann dem Kind das Buch?',2,'move','Dem Kind gibt der Mann das Buch.'],
 [give,2,'question','Wem gibt der Mann das Buch?'],
 [give,2,'move','Dem Kind gibt der Mann das Buch.'],
 [give,2,'replace','Der Mann gibt ihm das Buch.'],
 [give,2,'omit','Der Mann gibt das Buch.','predicate'],
 [give,2,'passive','Dem Kind wird das Buch gegeben.'],
 [give,3,'question','Was gibt der Mann dem Kind?'],
 [give,3,'replace','Der Mann gibt es dem Kind.'],
 [give,3,'passive','Das Buch wird dem Kind gegeben.'],
 [give,0,'question','Wer gibt dem Kind das Buch?'],
 ['Der Mann sieht die Frau.',0,'passive','Die Frau wird vom Mann gesehen.'],
 ['Der Mann sieht die Frau.',2,'question','Wen sieht der Mann?'],
 ['Ich helfe dem Kind.',2,'passive','Dem Kind wird geholfen.'],
 ['Die Kinder lesen das Buch.',0,'question','Wer liest das Buch?'],
 ['Die Kinder lesen das Buch.',0,'passive','Das Buch wird von den Kindern gelesen.'],
 ['Der Hund schläft.',0,'replace','Er schläft.'],
 ['Ich glaube, dass er kommt.',2,'move','Dass er kommt, glaube ich.'],
 ['Er liest das Buch heute.',3,'omit','Er liest das Buch.'],
 ['Der Mann sieht die Frau.',2,'move','Die Frau sieht der Mann.'],
 ['Dem Kind gibt der Mann das Buch.',0,'move',give],
 ['Der Mann sagt, dass die Frau schläft.',1,'replace','Der Mann sagt, dass sie schläft.','match',1],
];
const data=batch(tests.map(t=>t[0]));
const variants=batch(tests.map(t=>t[3]));
let failures=0;
for(const [s,i,key,expected,state='match',depth=0] of tests){
 let outcomes=[];
 for(const r of data.get(s)){
  const m=app.readMeaning(r.mrs,s),p=app.schoolModel(r.tree,m)[depth];
  if(!p?.units[i])continue;
  const before=JSON.stringify(r);
  const plan=app.probePlans(p,p.units[i],m)[key];
  assert.equal(JSON.stringify(r),before);
  if(!plan||plan.sentence!==expected){outcomes.push(plan?.sentence);continue}
  const analyses=variants.get(expected);
  const answer=app.checkProbe(plan,analyses);
  assert.equal(app.checkProbe(plan,[...analyses].reverse()).state,answer.state);
  assert.equal(app.checkProbe(plan,[]).state,'none');
  assert.ok(app.probeExplanation(plan,answer).length);
  outcomes.push(answer.state);
 }
 if(!outcomes.includes(state)){console.log(s,key,expected,outcomes);failures++}
}
assert.equal(failures,0);
console.log('Verified',tests.length,'constituent tests.');
