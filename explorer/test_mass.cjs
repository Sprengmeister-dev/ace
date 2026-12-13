// Keep the original ACE ranks and the distinct MRS groups available.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const app=vm.createContext({});
vm.runInContext(fs.readFileSync(__dirname+'/semantics.js','utf8'),app);
const series='Peter trinkt Bier, Maria Wein und Hans Wasser.';
const pairs=[series,'Er trinkt Wasser.','Er trinkt Mineralwasser.','Er trinkt Wasser und Wein.',
 'Er trank Wasser.','Wasser trinkt er.','Er trinkt Wasser, sie Wasser.',
 'Er trinkt Bier, sie Wasser und ich Wein.','Er trinkt Wasser, sie Wein und ich Bier.'];
const controls=['Er trinkt zwei Wasser.','Er trinkt die Wasser.','Stille Wasser sind tief.',
 'Die Wasser steigen.','Er trinkt kaltes Wasser.','Er trinkt Wässer.','Er sieht Wasser.'];
const sentences=pairs.concat(controls);
const data=JSON.parse(execFileSync('python3',['-c',`import json, sys, server
print(json.dumps({s:server.parse(s)['analyses'] for s in json.load(sys.stdin)}))`],
 {cwd:__dirname,input:JSON.stringify(sentences),maxBuffer:8*1024*1024}));
for(const s of sentences){
 const rows=data[s],before=JSON.stringify(rows);
 assert.ok(rows.length,s);
 const hidden=app.drinkPluralAlternatives(rows,s);
 assert.equal(JSON.stringify(rows),before);
 assert.equal(hidden.size>0,pairs.includes(s),s);
 for(const [p,q] of hidden){
  assert.ok(!hidden.has(q));
  assert.notEqual(rows[p].group,rows[q].group);
  assert.equal(app.drinkPluralAlternatives([rows[p]],s).size,0);
 }
}
const rows=data[series];
assert.equal(rows.length,2);
const [[pl,sg]]=app.drinkPluralAlternatives(rows,series);
const m=app.readMeaning(rows[sg].mrs,series);
const noun=m.rels.find(r=>r.name==='_wasser_n_rel');
assert.match(m.props.get(noun.ARG0),/NUM: sg/);
assert.ok(m.rels.some(r=>r.lemma==='trinken'&&r.a===-1&&r.ARG2===noun.ARG0));
const altered={...rows[sg],mrs:rows[sg].mrs.replace('NUM: sg','NUM: pl')};
assert.equal(app.drinkPluralAlternatives([rows[pl],altered],series).size,0);
console.log('Verified drink readings across '+sentences.length+' sentences.');
