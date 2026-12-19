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
 const hint=context.ruleHint;
 assert.match(hint('nx-umlaut_sg_infl_rule'),en?/unchanged.*singular.*Bücher/:/Singular.*unverändert.*Bücher/);
 assert.match(hint('nx-g-es_infl_rule'),en?/-es.*genitive singular.*Buches/:/Genitiv Singular.*-es.*Buches/);
 assert.match(hint('ax-er_infl_rule'),en?/agreement ending/:/Beugungsendung/);
 assert.match(hint('ax-comp_infl_rule'),en?/comparative/:/Komparativ/);
 assert.match(hint('VX-PRES-IND-SG-3-irr_infl_rule'),/er sieht/);
 assert.match(hint('zurueck_part_infl_rule'),/zurück/);
 assert.match(hint('an-vc_part_infl_rule'),en?/“an”.*verbal complement/:/„an“.*verbale Ergänzung/);
 assert.match(hint('eps-vcomp-3'),en?/position 3/:/Stelle 3/);
 assert.match(hint('eps-vcomp-1-nosubj'),en?/dative complement/:/Dativergänzung/);
 assert.match(hint('coord-ellipsis'),en?/each subject/:/Jedes Subjekt/);
 assert.match(hint('punct_comma_orule'),en?/preceding word/:/vorangehende Wort/);
 assert.match(hint('1000-card_infl_rule'),/zweitausend/);
 assert.match(hint('2-card_infl_rule'),/100 \+ 2 = 102/);
 assert.match(context.typeHint('imperative'),/sieh/);
 assert.match(hint('imperative'),en?/command/:/Aufforderung/);
 assert.ok(context.treeDefinition('VP',undefined,'h-comp',false)[1].includes(hint('h-comp')));
 for(const key of ['--BARE-LOAD','--DIRECT-PNC','--LOAD-EDGE','--GEN-MOD','--BASE-AGR','--ABSTRACT-MOD','--PP-EXTRA','--NP-EDGE','--PP-SITE','--PP-JUNCTION','--LOCAL-SITE','--PP-NONLOCAL','--ASK','--ASK-TARGET','--ASK-CONTENT','--ASK-REL','--AMOUNT-MOD','--CLAIM','--OCCURRENCE','--DASS-HOST','--DASS-ADJ','--DASS-REQ','--DASS-CUE','--V-INITIAL','--DIRECT-CP','--AGENT','--PARTICLE','--ACT','--NOUN','--MATRIX','--SIDE','--GF-CONTRAST','--FREE-OBJECT','--ORDER','--TARGET','--LEFT-SCOPE','--LEFT-PAIR','--LAST-SCOPE','--NAME-MOD','--PAIRING','--DAT-L','--DAT-R','--TAIL','--LOCAL-BINDER','--CASE-CUE','--WH-HOST','--WH-LINK','--OVERT-COMMA','--WH-ARG','--MIXED','--SUBJ-L','--SUBJ-R','--OBJ-L','--OBJ-R','--VERB-L','--VERB-R','--CONNECTIVE','--PARALLEL','--SECOND-ACTOR','--SECOND-THEME','--TOPICS','--BINDER-PNG','--SOURCE','--MOTION-RESULT','--COURSE','--ADJ-N-GENDER','--BARE-SG-GENDER','--COMPARISON','--SUBJECT-ONLY','--NN-SITE','--ADDRESS','--AGR-IMP','--AGR-REF','--TIME-PRED','--TIME-FRONT','--POST-TIME','--POST-CLASS','--LOCAL-HOST','--ADJ-PRD','--VERBAL-PRD','--NONSGF-TPC']){
  assert.ok(context.feature(key)?.length>30,key);
 }
 assert.equal(context.treeCategory('VP ∅'),'V');
 assert.equal(context.treeCategory('S · V ∅'),'S');
 for(const display of ['S · V ∅','CP'])assert.match(context.treeHint('COORD-ELL',display),en?/both/i:/beide/);
 assert.match(context.treeHint('COORD-ELL','VP ∅'),en?/understood verb/:/mitverstandenem Verb/);
 assert.match(context.ruleHint('comparative-standard'),en?/comparison/:/Vergleich/);
 assert.match(context.predicate('abstr_nom_rel'),en?/noun/:/Nomen/);
 assert.match(context.typeHint('motion-result-verb-le'),en?/Motion/:/Bewegung/);
 assert.match(context.predicate('comp_rel'),/ARG2/);
 assert.match(context.predicate('compound_rel'),en?/modifier/:/Grundwort/);
 assert.match(context.ruleHint('nn-sprach_infl_rule'),en?/gender/:/Genus/);
 assert.match(context.typeHint('compound-noun-synsem'),en?/gender/:/Genus/);
 assert.match(context.typeHint('surprise'),en?/surprise/:/Erstaunens/);
 assert.match(context.predicate('_an+sehen_v_surprise_rel'),en?/idiom/:/Redewendung/);
 assert.match(context.ruleHint('imp-addr-silr'),en?/command/:/Aufforderung/);
 assert.match(context.typeHint('time-pred-le'),en?/time word/:/Zeitpunkt/);
 assert.match(context.feature('+TAG-ONSET'),en?/comma/:/Komma/);
 assert.match(context.typeHint('q-tag-rule-coord'),en?/tag question/:/Rückfrage/);
 assert.match(context.ruleHint('colon-adjective-list'),en?/list of properties/:/Liste von Eigenschaften/);
 for(const name of ['--PP-ADJ','--LOW-ADJ','--OVERT-FORM','nf-site','nf-aux','nf-pp','nf-pp-aux']){
  assert.match(context.typeHint(name),en?/modifier|auxiliary|preposition/:/Angabe|Hilfsverb|Präposition/);
 }
 assert.match(context.predicate('q-tag'),en?/confirmation/:/Bestätigung/);
 assert.match(context.feature('synsem'),en?/syntax and meaning/:/Satzbau und Bedeutung/);
 assert.match(context.feature('SYNSEM.LOC.CAT.HEAD.SP-FORM'),en?/Separable/:/Abtrennbarer/);
 assert.match(context.feature('--SUBJAGR'),en?/Subject/:/Subjekt/);
 for(const name of ['--SEC-HOST','--STATE','--STATE-HOLDER','--STATE-REQ','--STATE-OK']){
  assert.match(context.feature(name),en?/event|state/:/Geschehen|Zustand/);
 }
 assert.match(context.typeHint('free-dass-host'),en?/result/:/Folge/);
 for(const name of ['secondary-state','nonresult-transitive-le']){
  assert.match(context.typeHint(name),en?/state/:/Zustand/);
 }
 assert.match(context.treeHint('NP-nom-sg'),en?/nominative singular/:/Nominativ, Einzahl/);
 assert.match(context.treeHint('S/NP-nom-sg','VP'),en?/Verb phrase/:/Verbalphrase/);
 assert.match(context.treeHint('S/NP-nom-sg'),en?/nominative singular/:/Nominativ, Einzahl/);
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
// Each GG 1333 tree label has a family, including when a gap is present.
for(const [family,labels] of Object.entries({
 S:'S RC CP CP-MOD W-C ROOT',N:'N D RP NP NP-A-V-Mod NP-N-Mod NP-acc-pl NP-acc-sg NP-dat NP-gen NP-nom-pl NP-nom-sg',
 V:'V VP EPS',P:'P PP P-COMP P-MOD-N P-MOD-V P-PRD',ADV:'ADV AD-ADJ AD-NP',
 ADJ:'ADJ-ATT ADJ-PRD AP-ATT AP-PRD',C:'C COORD COORD-P COORD-ELL WH-ELL',PART:'PART',
 TALK:'INTERJ Q-TAG TURN',XP:'XP DUMMY ?'
})){
 for(const label of labels.split(' ')){
  for(const suffix of ['','/ADV','/NP-acc-sg','/?']){
   assert.equal(context.treeCategory(label+suffix),family,label+suffix);
  }
 }
}
// The same surface label can result from different extraction rules.
for(const [rule,gap,expected] of [
 ['subj-slash-intro','NP-nom-sg',true],['subj-slash-intro','NP-nom-pl',true],
 ['comp-slash-intro','NP-acc-sg',false],['comp-slash-intro','NP-nom-sg',false],
 ['isect-slash-intro-vini','ADV',false],['subj-slash-intro','?',false]
]){
 const verb={rule,label:'V/'+gap,children:[]};
 const phrase={rule:'h-comp',label:'S/'+gap,children:[verb]};
 const parent={rule:'filler-h',label:'S',children:[phrase]};
 const labels=context.teachingLabels(parent);
 assert.equal(labels.get(phrase),expected?'VP':undefined);
 assert.equal(labels.get(verb),expected?'V':undefined);
 assert.equal(labels.has(parent),false);
 assert.equal(phrase.label,'S/'+gap);
}
assert.equal(context.english('Didaktisch'),'Teaching view');
assert.equal(context.english(' · Kante 57 · Score 1.000'),' · Edge 57 · Score 1.000');
assert.equal(context.english('1 Treffer'),'1 match');
assert.equal(context.english('2 Unterschiede →'),'2 differences →');
console.log('DE/EN glossary checks passed');
