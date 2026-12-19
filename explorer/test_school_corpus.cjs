// Read the output of school_corpus.py. All structural invariants are
// checked on every reading, even if the UI would collapse alternatives.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=vm.createContext({});
for(const name of ['language','glossary','semantics','school','probes'])
 vm.runInContext(fs.readFileSync(__dirname+'/'+name+'.js','utf8'),app);
const words=n=>n.word?[n]:n.children.flatMap(words);
const expected=require('./school_cases.json');
const seen=new Set(),rules=new Set(),roles=new Set();
let parsed=0,count=0,units=0;
function checkTree(node){
 if(node.children.length>=2)rules.add(node.rule);
 node.children.forEach(checkTree);
}
function check(sentence,row){
 const {tree,mrs}=row;
 checkTree(tree);
 const snapshot=JSON.stringify(row);
 const meaning=app.readMeaning(mrs,sentence);
 const parts=app.schoolModel(tree,meaning);
 assert.equal(parts[0].root,tree);
 assert.equal(JSON.stringify(row),snapshot,sentence);
 for(const part of parts){
  const fieldRows=Array.from(app.fieldRows(part));
  for(const {fields} of fieldRows){
   if(!fields)continue;
   const leaves=Object.values(fields).flat().flatMap(u=>words(u.n));
   const {members}=app.treeFieldMap(fields,leaves.map(node=>({node})));
   assert.equal(members.size,leaves.length,sentence);
  }
  const partition=fieldRows.flatMap(({fields,group})=>
   fields?Object.values(fields).flat():Array.from(group));
  assert.equal(partition.length,part.units.length,sentence);
  assert.ok(partition.every((u,i)=>u===part.units[i]),sentence);
  const tokens=words(part.root),actual=Array.from(part.units).flatMap(u=>words(u.n));
  assert.equal(actual.length,tokens.length,sentence);
  assert.ok(actual.every((x,i)=>tokens[i]===x),sentence);
  for(const u of part.units){
   for(const plan of Object.values(app.probePlans(part,u,meaning))){
    assert.ok(plan.sentence.length<=320&&plan.sentence!==sentence,sentence);
    assert.equal(plan.chunks.filter(x=>x.focus).length,plan.kind==='omit'?0:1,sentence);
    assert.equal(plan.chunks.map(x=>x.text).join(plan.embedded?'':' '),plan.sentence);
   }
   const msg=sentence+' / '+u.text+' / '+u.n.rule;
   units++;roles.add(u.role);
   assert.notEqual(u.role,'open',msg);
   assert.ok(u.proof.rule&&u.text.trim()&&app.schoolForm(u),msg);
   assert.equal(typeof app.schoolQuestion(u),'string',msg);
   assert.equal(typeof app.schoolNote(u),'string',msg);
   for(const w of app.schoolWords(u.n))assert.notEqual(w.type,'offen',msg+' / '+w.word);
   // An object of a preposition cannot itself be a clause-level object.
   if(u.n.label==='PP')assert.ok(!['subject','acc','dat','gen'].includes(u.role),msg);
   if(u.role==='agent')assert.ok(mrs.includes('parg_d_rel'),msg);
   if(u.role==='formal')assert.ok(!u.n.label.startsWith('NP-acc'),msg);
  }
  for(const {first,last} of part.links)
   assert.ok(part.units.includes(first)&&part.units.includes(last)&&first!==last,sentence);
 }
 return parts.map(p=>p.units.map(u=>u.role).join(' ')).join(' / ');
}
async function run(){
 const lines=require('node:readline').createInterface({input:process.stdin});
 for await(const line of lines){
  const [sentence,rows]=JSON.parse(line);
  if(seen.has(sentence))continue;
  seen.add(sentence);
  if(rows.length)parsed++;
  const functions=rows.map(row=>check(sentence,row));
  count+=rows.length;
  if(expected[sentence])assert.ok(functions.includes(expected[sentence]),
   sentence+' expected '+expected[sentence]+' got '+[...new Set(functions)]);
 }
 for(const sentence of Object.keys(expected))assert.ok(seen.has(sentence),'Missing case '+sentence);
 assert.ok(seen.size>=4500&&count>=5000,'Incomplete GG 1334 corpus');
 console.log({gold:Object.keys(expected).length,inputs:seen.size,parsed,derivations:count,units,roles:roles.size,branchingRules:rules.size});
}
run().catch(error=>{console.error(error);process.exitCode=1});
