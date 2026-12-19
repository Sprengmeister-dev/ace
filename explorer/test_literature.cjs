// Run real derivations through the same anchor code as the browser.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const app=vm.createContext({});
for(const f of ['language','glossary','semantics'])
 vm.runInContext(fs.readFileSync(__dirname+'/'+f+'.js','utf8'),app);
const [catalog,topics]=vm.runInContext('[studies,studyTopics]',app);
const used=new Set();
for(const [de,en,refs] of Object.values(topics)){
 assert.ok(de&&en&&refs.length);
 for(const id of refs){
  const [author,title,url]=catalog[id];
  assert.ok(author&&title&&new URL(url).protocol==='https:',id);
  used.add(id);
 }
}
assert.equal(used.size,Object.keys(catalog).length);
const examples={
 'Ich esse heute Abend sehr viel Rotkraut.':'tightGroup',
 'Er kommt, aber sie schläft.':'commaSeries',
 'Peter, so sagte er, schläft.':'commaExtra',
 'Er versucht, zu schlafen.':'commaClause',
 'Er versucht zu schlafen.':'verb',
 'Das Schlafen ist gesund.':'nominalization',
 'Er trinkt roten und sie trinkt weissen.':'omission',
 'Druck schadet.':'abstract',
 'Peter lief den Hund müde.':'result past',
 'Er kommt ja doch.':'discourse',
 'Die Kinder spielen.':'plural',
 'Er sagte, dass sie komme.':'subj1',
 'Sie käme.':'subj2',
 'Er ist gekommen.':'auxiliary',
 'Er kommt, weil er Zeit hat.':'causal commaClause',
 'Ich komme, wenn es regnet.':'wenn',
 'Er kam, als sie schlief.':'temporal',
 'Er ist ein Lehrer.':'det',
 'Er hat das Buch gelesen.':'perfect secondary',
 'Er hat den Mann gesehen, der schlief.':'extra',
 'Er kommt.':'verb',
 'Er gibt dem Kind ein Buch.':'double',
 'Der Mann sieht die Frau.':'det',
 'Die Frau wird vom Mann gesehen.':'passive',
 'Die Tür ist geöffnet.':'state',
 'Er wird morgen kommen.':'future',
 'Die Kinder haben gespielt.':'perfect',
 'Er kann das Buch lesen.':'modal',
 'Ich glaube, dass er hat gehen müssen.':'flip must cluster vf',
 'Er versucht, das Buch zu lesen.':'inf',
 'Er lässt sie gehen.':'causative',
 'Den Hund gefüttert hat er.':'pvp',
 'Er isst das Fleisch roh.':'secondary',
 'Er gibt es ihm.':'order double',
 'Der Mann, der mich fragte, sah mich.':'rel',
 'Wer schläft, träumt.':'free',
 'Ein Mann hat geschlafen, der müde war.':'extra',
 'Wer sieht den Mann?':'wh',
 'Siehst du ihn?':'yes',
 'Ich weiss nicht, wer kommt.':'embedded neg',
 'Lest das mal!':'imp drop',
 'Er kommt, oder?':'tag',
 'Wann schläft er, und wo?':'follow',
 'Wann, wo und warum schläft er?':'mixed',
 'Peter und Maria schlafen.':'coord',
 'Jeder Mann sieht eine Frau.':'quant',
 'Er sieht sich im Spiegel.':'personal reflex contraction',
 'Dieser kommt.':'demo',
 'Es regnet.':'es',
 'Der Mann sieht die Frau mit dem Fernglas.':'nounPP verbPP',
 'Er denkt daran.':'adverb',
 'Er geht in den Garten.':'prep',
 'Er steht unter Druck.':'pnc',
 'Das Buch des Mannes ist rot.':'gen det',
 'Peters Auto ist blau.':'poss',
 'Das ist mein Buch.':'possessive',
 'Ein kleiner Hund schläft.':'adjective front v2 verb',
 'Er ist grösser als Peter.':'compare',
 'Er ist Lehrer.':'role',
 'Die Spracherkennung funktioniert.':'compound',
 'Sie nimmt Bezug auf den Brief.':'support',
 'Den Mann, den kenne ich.':'left',
 'Er sagt: „Ich komme.“':'quote',
 'Der Mann, ein Arzt, schläft.':'app commaExtra',
 'Anna Müller-Schmidt arbeitet.':'name',
 'Er sah es immer noch nicht ein.':'particle',
 'Hoffentlich sieht uns keiner und zeigt uns an.':'subjectGap',
 'Peter trinkt Bier und Maria Wein.':'gap',
 'Peter kauft und Maria liest das Buch.':'edge',
 'Was hast du gesagt?':'bracket',
 'Dem Ingenieur ist nichts zu schwer.':'judge'
};
const code=`
import json,sys
from server import parse
def clean(n):
    n.pop('avm',None)
    for c in n['children']:clean(c)
    return n
print(json.dumps({s:[[clean(r['tree']),r['mrs']] for r in parse(s)['analyses']] for s in json.load(sys.stdin)}))
`;
const data=JSON.parse(execFileSync('python3',['-c',code],{cwd:__dirname,input:JSON.stringify(Object.keys(examples)),maxBuffer:32*1024*1024}));
const forbidden={
 'Er denkt daran.':['prep'], 'Druck schadet.':['pnc'], 'Er steht unter Druck.':['abstract'],
 'Er versucht zu schlafen.':['commaClause'],
 'Er ist ein Lehrer.':['role'], 'Er wird morgen kommen.':['passive','state'],
 'Die Frau wird vom Mann gesehen.':['future','state'],
 'Er ist gekommen.':['state','passive'], 'Er kommt.':['causal','imp','yes','modal'],
 'Der Mann sieht die Frau.':['double','demo'],
 'Wann schläft er, und wo?':['gap'], 'Sie käme.':['past','subj1']
};
const seen=new Set(),missing=[];
const readings={};
for(const [sentence,expected] of Object.entries(examples)){
 const found=new Set();readings[sentence]=[];
 for(const [tree,mrs] of data[sentence]){
  const meaning=app.readMeaning(mrs,sentence);
  const {leaves,hits}=app.studyAnchors(tree,meaning,app.treeDependencies(tree,meaning));
  const topicsHere=new Set();
  readings[sentence].push(topicsHere);
  for(const [leaf,list] of hits){
   assert.ok(leaves.includes(leaf));
   for(const h of list){
    assert.ok(topics[h.topic]&&h.evidence&&h.parts.includes(leaf),h.topic);
    topicsHere.add(h.topic);found.add(h.topic);seen.add(h.topic);
   }
  }
 }
 for(const key of expected.split(' '))if(!found.has(key))missing.push([sentence,key,[...found]]);
 for(const key of forbidden[sentence]||[])if(found.has(key))missing.push([sentence,'unexpected '+key]);

}
assert.deepEqual(missing,[]);
for(const [sentence,a,b] of [
 ['Der Mann sieht die Frau mit dem Fernglas.','nounPP','verbPP'],
 ['Er hat das Buch gelesen.','perfect','secondary'],
 ['Wer schläft, träumt.','free','wh'],
 ['Lest das mal!','imp','drop']
]){
 const sets=readings[sentence];
 assert.ok(sets.every(s=>!s.has(a)||!s.has(b)),sentence);
 assert.ok(sets.some(s=>s.has(a)&&!s.has(b))&&sets.some(s=>s.has(b)&&!s.has(a)),sentence);
}
// The original bekommen auxiliary is commented out. Exercise its rule
// in isolation, without claiming that the grammar parses this sentence.
const word={word:'geschenkt',label:'V',rule:'schenken',children:[]};
const fixture={rule:'pers-dat-passive-lrule',children:[word]};
assert.ok(app.studyAnchors(fixture,{rels:[]},[]).hits.get(word).some(h=>h.topic==='recipient'));
assert.deepEqual(Object.keys(topics).filter(t=>!seen.has(t)),['recipient']);
console.log(Object.keys(catalog).length,'references,',seen.size,'topics in',Object.keys(examples).length,'sentences.');

// Generate only on request. Use the actual ACE rank so a diagnostic
// example also works when the relevant construction is not ranked first.
if(process.argv.includes('--catalog')){
 const articles=Object.entries(catalog).sort((a,b)=>a[1][0].localeCompare(b[1][0],'de'));
 const lines=[
  '# Literatur im ACE Explorer','',
  'Im Syntaxbaum **Literatur** einschalten, einen Beispielsatz analysieren und über **Alle Phänomene** die Markierungen eingrenzen. Ein Klick auf ein markiertes Wort zeigt die zugehörige Regel oder semantische Relation und öffnet die Literaturliste.','',
  'Die Nummer bezeichnet den ACE-Rang in der getesteten GG 1335. Andere Versionen und Einstellungen können die Reihenfolge ändern. Die Beispiele stammen aus lokalen Tests. Die verlinkten Arbeiten behandeln die Konstruktion oder einen Teilaspekt und können andere Analysen vertreten.','',
  'Die ursprüngliche GG nennt Müller und Kasper (2000) zur Grammatik sowie Crysmann (2003, 2005) zur Verbstellung und zur Relativsatzausklammerung. Weitere Zuordnungen dienen der fachlichen Einordnung. Der Katalog umfasst auch Buchkapitel, Dissertationen und Vortragsmaterialien.','',
  '## Phänomene und Beispiele','',
  '| Phänomen | Beispielsatz | ACE-Rang | Literatur |','|---|---|---:|---|'
 ];
 for(const [key,[title,,refs]] of Object.entries(topics).sort((a,b)=>a[1][0].localeCompare(b[1][0],'de'))){
  const sentence=Object.keys(examples).find(s=>examples[s].split(' ').includes(key));
  const rank=sentence?1+readings[sentence].findIndex(r=>r.has(key)):'–';
  const links=refs.map(id=>'['+catalog[id][0]+']('+catalog[id][2]+')');
  lines.push('| '+title+' | '+(sentence||'Nur isolierter Regeltest')+' | '+rank+' | '+links.join(' · ')+' |');
 }
 lines.push('','## Verzeichnis','');
 for(const [, [author,title,url,location]] of articles)
  lines.push('- '+author+' · ['+title+']('+url+')'+(location?' · '+location:''));
 fs.writeFileSync(__dirname+'/literatur.md',lines.join('\n')+'\n');
}
