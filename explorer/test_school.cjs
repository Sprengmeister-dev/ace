// Parse every fixture with the installed ACE and GG. Check all readings,
// including those outside the default selection.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const app=vm.createContext({});
for(const file of ['language.js','glossary.js','semantics.js','school.js'])
 vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),app);
const samples=[
 'Warum hat Peter das Buch jetzt in die Ecke geworfen?',
 'Der Mann sieht die Frau mit dem Fernglas.',
 'Dem Kind gibt der Mann das Buch.',
 'Die Frau wird vom Mann gesehen.',
 'Es regnet.',
 'Peter ist müde.',
 'Ich glaube, dass er morgen kommt.',
 'Peter ruft an und Maria hört zu.',
 'Der Mann, der das Buch liest, schläft.',
 'Er wartet auf den Bus.',
 'Was hast du gesagt?',
 'Wer hat das Buch gelesen?',
 'Er will das Buch lesen.',
 'Peter ist Lehrer.',
 'Ich helfe dir.',
 'Ich trinke Bier und du Wein.',
 'Er hat das Buch nicht gelesen.',
 'Er geht in die Schule.',
 'Das Buch liegt auf dem Tisch.',
 'Ich weiss nicht, worüber sie sich unterhalten haben.',
 'Dem Mann wird geholfen.',
 'Peter und Maria schlafen.',
 'Er liest schnell.',
 'Ich frage mich, ob er kommt.',
 'Lies das Buch!',
 'Dass er kommt, freut mich.',
 'Ich bin in Berlin.',
 'Den Mann sieht die Frau.',
 'Er hat das Fenster geöffnet.',
 'Sie trägt die Haare geflochten.',
 'Er sah es immer noch nicht ein.',
 'Ich bleibe, weil es regnet.',
 'Wenn es regnet, bleibe ich hier.',
 'Gestern war ich krank.',
 'Heute spielt er im Garten.',
 'Er kommt am Montag.',
 'Es wird getanzt.',
 'Er versucht, das Buch zu lesen.',
 'Dem Ingenieur ist nichts zu schwer.',
 'Das Buch wird gelesen.',
 'Er liest das Buch und schläft.',
 'Der Hund.',
 'Wen glaubst du, dass der Mann sieht?',
 'Die Frau hat dem Mann das Buch gegeben.',
 'Er fragte mich nach dem Weg.',
 'Ich sah den Mann, den du kennst.',
 'Wo ist der Schlüssel?',
 'Wann hast du ihn gestern gesehen?',
 'Die Mutter sieht die Tochter.',
 'Die Kinder spielen im Garten.',
 'Der Mann wird von der Frau gesehen worden sein.',
 'Kommt Peter?', 'Gelesen hat er das Buch.', 'Er hat gesagt, dass er kommt.', 'Er komme.'
];
const script=`
import json,sys
from server import parse
def clean(n):
    n.pop('avm',None)
    for c in n['children']:clean(c)
def run(s):
    r=parse(s)
    for a in r['analyses']:
        clean(a['tree'])
        del a['udf']
    return [r['readingOrder'],r['analyses']]
print(json.dumps([run(s) for s in json.load(sys.stdin)]))
`;
const data=JSON.parse(execFileSync('python3',['-c',script],{cwd:__dirname,input:JSON.stringify(samples),maxBuffer:32*1024*1024}));
const words=n=>n.word?[n]:n.children.flatMap(words);
let count=0;
const results=data.map(([order,rows],i)=>{
 const s=samples[i];
 assert.ok(rows.length,s);
 return (order||rows.map((_,j)=>j+1)).map(rank=>{
  const {tree,mrs}=rows[rank-1],before=JSON.stringify(tree);
  const parts=app.schoolModel(tree,app.readMeaning(mrs,s));
  count++;
  assert.equal(JSON.stringify(tree),before);
  assert.equal(parts[0].root,tree);
  for(const {root,units,links} of parts){
   // Each level is an ordered partition, including punctuation and repeated words.
   assert.deepEqual(Array.from(units).flatMap(u=>words(u.n)),words(root),s);
   for(const u of units){
    assert.ok(u.proof.rule&&app.schoolForm(u),s);
    assert.equal(app.schoolWords(u.n).length,words(u.n).length,s);
    assert.equal(typeof app.schoolQuestion(u),'string',s);
    assert.equal(typeof app.schoolNote(u),'string',s);
   }
   for(const {first,last} of links)assert.ok(units.includes(first)&&units.includes(last)&&first!==last,s);
  }
  return parts;
 });
});
// Assertions use functions in surface order, not the assigned ACE rank.
// A slash here separates the enclosing clause and a subordinate analysis.
function check(i,...expected){
 const actual=results[i].map(parts=>parts.map(p=>p.units.map(u=>u.role).join(' ')).join(' / '));
 for(const roles of expected)assert.ok(actual.includes(roles),samples[i]+' expected '+roles+' got '+[...new Set(actual)]);
}
check(0,'reason verb subject acc time direction verb','reason verb acc subject time goal verb');
const target=results[0][0][0];
assert.equal(target.units[2].text,'Peter');
assert.equal(target.units[5].role,'direction');
assert.equal(app.schoolQuestion(target.units[5]),'Wohin?');
assert.equal(target.links[0].link.pair,'hat … geworfen');
assert.deepEqual(Array.from(app.schoolWords(target.units[5].n),x=>x.type),['Präposition','Begleiter','Nomen']);
check(1,'subject verb acc adverb','subject verb acc');
assert.ok(results[1].some(([p])=>p.units[2].attributes.some(x=>x.label==='PP')));
check(2,'dat verb subject acc');
check(3,'subject verb agent verb','subject verb adverb verb');
check(4,'formal verb');
check(5,'subject verb pred');
check(6,'subject verb objectClause / intro subject time verb');
check(7,'subject verb particle join subject verb particle');
assert.equal(results[7][0][0].links.filter(x=>x.link.kind==='particle').length,2);
check(8,'subject verb / subject acc verb');
check(9,'subject verb prep','subject verb goal');
check(10,'acc verb subject verb');
check(11,'subject verb acc verb');
check(12,'subject verb acc verb');
check(13,'subject verb pred');
check(14,'subject verb dat');
check(15,'subject verb acc join subject acc');
assert.equal(results[15][0][0].links[0].link.kind,'verbGap');
check(16,'subject verb acc neg verb');
check(17,'subject verb goal');
check(18,'subject verb location');
check(19,'subject verb neg objectClause / prep subject reflexive verb verb');
check(20,'dat verb verb');
check(21,'subject verb');
check(22,'subject verb secondary','subject verb manner');
check(23,'subject verb reflexive objectClause / intro subject verb');
check(24,'verb acc');
check(25,'subjectClause verb acc / intro subject verb');
check(26,'subject verb pred');
check(27,'acc verb subject');
check(28,'subject verb acc secondary','subject verb acc verb');
check(29,'subject verb acc secondary');
check(30,'subject verb acc time adverb neg particle');
check(31,'subject verb causeClause / intro formal verb');
check(32,'modifierClause verb subject location / intro formal verb');
check(33,'time verb subject pred');
check(34,'time verb subject location');
check(35,'subject verb time');
check(36,'filler verb verb');
check(37,'subject verb infinitive / acc verb');
check(38,'judge verb subject pred');
check(39,'subject verb verb');
check(40,'subject verb acc join verb');
assert.equal(results[40][0][0].links[0].link.kind,'subjectGap');
check(41,'fragment');
check(42,'acc verb subject objectClause / intro subject verb');
assert.equal(results[42][0][0].links[0].link.kind,'fronting');
check(43,'subject verb dat acc verb','acc verb dat subject verb');
check(44,'subject verb acc prep','subject verb acc adverb');
check(45,'subject verb acc / acc subject verb');
check(46,'pred verb subject');
check(47,'time verb subject acc time verb');
check(48,'acc verb subject','subject verb acc');
check(49,'subject verb location');
check(50,'subject verb agent verb verb verb');
assert.ok(results[50].some(([p])=>p.links.some(x=>x.link.pair==='wird … gesehen worden sein')));
// Keep assignment local to the selected derivation and the selected clause.
function fields(i,expected,part=0,row=0){
 const actual=results[i].map(parts=>{
  const f=parts[part]&&app.fieldRows(parts[part])[row]?.fields;
  return f&&['before','pre','left','middle','right','post'].map(k=>f[k]?.map(u=>u.text).join(' ')||'').join('|');
 });
 assert.ok(actual.includes(expected),samples[i]+' expected '+expected+' got '+[...new Set(actual)]);
}
fields(0,'|Warum|hat|Peter das Buch jetzt in die Ecke|geworfen?|');
fields(2,'|Dem Kind|gibt|der Mann das Buch.||');
fields(6,'|Ich|glaube,|||dass er morgen kommt.');
fields(6,'||dass|er morgen|kommt.|',1);
fields(7,'und|Maria|hört||zu.|',0,1);
fields(8,'||der|das Buch|liest,|',1);
fields(19,'||worüber|sie sich|unterhalten haben.|',1);
fields(24,'||Lies|das Buch!||');
fields(25,'|Dass er kommt,|freut|mich.||');
fields(37,'|||das Buch|zu lesen.|',1);
assert.equal(app.fieldRows(results[41][0][0])[0].fields,undefined);
fields(50,'|Der Mann|wird|von der Frau|gesehen worden sein.|');
fields(51,'||Kommt|Peter?||');
fields(52,'|Gelesen|hat|er das Buch.||');
fields(53,'|Er|hat||gesagt,|dass er kommt.');
fields(54,'|Er|komme.|||');
// Same leaves, different clause scopes. A folded constituent gets a
// field only if the entire span belongs to it.
const [matrix,embedded]=results[53][0];
const projection=[matrix.root,embedded.root,...words(matrix.root)].map(node=>({node,folded:!node.word}));
const project=p=>app.treeFieldMap(app.fieldRows(p)[0].fields,projection);
const outer=project(matrix),inner=project(embedded);
assert.ok(outer.mixed.has(0)&&inner.mixed.has(0)&&inner.mixed.has(1));
assert.equal(outer.members.get(1),'post');
assert.deepEqual([...outer.members.values()],['post','pre','left','right','post','post','post']);
assert.deepEqual([...inner.members.values()],['left','middle','right']);
assert.equal(inner.members.has(2),false);
console.log('Passed',samples.length,'school examples across',count,'derivations.');
