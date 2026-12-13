// Run with node explorer/test_glossary.cjs. No browser or installed grammar required.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const context=vm.createContext({});
for(const file of ['language.js','glossary.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),context,{filename:file});
}

for(const language of ['de','en']){
 vm.runInContext('language="'+language+'"',context);
 const en=language==='en';
 assert.match(context.feature('synsem'),en?/syntax and meaning/:/Satzbau und Bedeutung/);
 assert.match(context.feature('SYNSEM.LOC.CAT.HEAD.SP-FORM'),en?/Separable/:/Abtrennbarer/);
 assert.match(context.feature('--SUBJAGR'),en?/Subject/:/Subjekt/);
 assert.match(context.treeHint('NP-nom-sg'),en?/nominative singular/:/Nominativ, Einzahl/);
 assert.match(context.treeHint('EPS/?'),en?/gap/:/offene Stelle/);
 assert.match(context.typeHint('3-s-f'),en?/third person, singular, feminine/:/3. Person, Einzahl, weiblich/);
 assert.match(context.typeHint('na-s-f'),en?/nominative or accusative/:/Nominativ oder Akkusativ/);
 assert.notEqual(context.typeHint('*null*'),context.typeHint('*list*'));
 const n={key:'KEY',type:'g(77)',fields:[{key:'PRED',type:'"_sehen_v_n-a-haben_rel"'}]};
 const parents={'g(77)':['arg-2-rel','g(33)'],'g(33)':['event-rel','arg-1-rel']};
 const explanation=context.valueHint(n,x=>x,parents);
 assert.match(explanation,/sehen/);
 assert.match(explanation,en?/2 participant roles/:/2 beteiligten Rollen/);
 assert.match(context.valueHint({key:'SUBJ',type:'future-type',fields:[]},x=>x,{}),en?/Subject/:/Subjekt/);
}
assert.equal(context.english(' · Kante 57 · Score 1.000'),' · Edge 57 · Score 1.000');
assert.equal(context.english('1 Treffer'),'1 match');
assert.equal(context.english('2 Unterschiede →'),'2 differences →');
console.log('DE/EN glossary checks passed');
