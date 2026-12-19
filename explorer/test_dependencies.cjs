// Test links against real ACE output, before any UI filtering or folding.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const app=vm.createContext({});
for(const file of ['language.js','glossary.js','semantics.js']){
 vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),app);
}
const main='Er sah es immer noch nicht ein.',dual='Peter ruft an und Maria hört zu.';
const nested='Wen glaubst du, dass der Mann sieht?',wh='Was hast du gesagt?';
const ordinary='Der Mann sieht die Frau mit dem Fernglas.',joined='Er sagt, dass er morgen anruft.';
const modal='Er will das Buch lesen.',passive='Die Frau wird vom Mann gesehen.';
const complex='Der Mann wird von der Frau gesehen worden sein.';
const embedded='Ich weiss nicht, worüber sie sich unterhalten haben.';
const participle='Er hat es immer noch nicht eingesehen.',repeated='Er sieht es ein und sie sieht es ein.';
const mixed='Er hat roten und sie weissen getrunken.',gap='Ich trinke Bier und du Wein.';
const perfGap='Peter hat Bier getrunken und Maria Wein.';
const shared='Peter kauft und Maria liest das Buch.',tail='Peter hat Bier und Maria hat Wein getrunken.';
const explicit='Er trinkt roten und sie trinkt weissen.';
const lastGap='Ich glaube, daß Karl den Kater füttert und Heinz den Hund.';
const lastBoth='Ich glaube, dass Karl den Kater und Heinz den Hund füttert.';
const sgf='Hoffentlich sieht uns keiner und zeigt uns an.';
const mixedOrder='Wenn du in ein Kaufhaus gehst und hast kein Geld, kannst du dir nichts kaufen.';
const splitVP='Den Hund gefüttert hat seine Tante oder den Ochsen getränkt.';
const splitNP='Seine Tante hat den Hund gefüttert oder den Kater.';
const transfer='Er gibt dem Mann den Hund und sie der Frau die Katze.';
const threeGap='Ich glaube, dass Heinz die Briefmarken seiner Tante zeigt und die Puppen seinem Onkel.';
const wine='Er trank den roten und ich den weissen.';
const chain='Peter trinkt Bier, Maria Wein, Hans Wasser und Karl Tee.';
const seriesFinal='Ich glaube, dass Karl den Kater füttert, Heinz den Hund und Maria die Katze.';
const seriesShared='Ich glaube, dass Karl den Kater, Heinz den Hund und Maria die Katze füttert.';
const objSeries='Peter kauft, Maria liest und Hans verkauft das Buch.';
const seriesAux='Peter hat Bier, Maria hat Wein und ich habe Tee getrunken.';
const cluster='Ich glaube, dass Peter Bier getrunken hat, Maria Wein und Karl Tee.';
const edge='Karl tritt für die grosse und Heinz tritt für die kleine Lösung ein.';
const edgeCP='Ich glaube, dass Karl für die große und du glaubst, dass Heinz für die kleine Lösung eintritt.';
const distinct='Er hat das Buch gekauft und sie die Zeitung gelesen.';
const stress='Ich glaube, dass Karl für die große und Maria glaubt, dass Heinz für die kleine Lösung eintritt.';
const pronouns='Ich glaube, dass Karl für die große und sie glaubt, dass er für die kleine Lösung eintritt.';
const orEdge=edge.replace(' und ',' oder ');
const follow='Wann schläft er, und wo?',full='Wann schläft er und wo schläft sie?';
const judge='Dem Ingenieur ist nichts zu schwer.',plain='Nichts ist zu schwer.';
const samples=[judge,plain,follow,full,pronouns,orEdge,stress,chain,seriesFinal,seriesShared,objSeries,seriesAux,cluster,edge,edgeCP,distinct,wine,lastGap,lastBoth,sgf,mixedOrder,splitVP,splitNP,transfer,threeGap,mixed,gap,perfGap,shared,tail,explicit,main,dual,nested,wh,ordinary,joined,modal,passive,complex,embedded,participle,repeated];
const script=`
import json,sys
from server import parse
def strip(node):
    node.pop('avm',None)
    for c in node['children']:
        strip(c)
    return node
print(json.dumps({s:[(strip(r['tree']),r['mrs'],r['udf']) for r in parse(s)['analyses']]
                  for s in json.load(sys.stdin)}))
`;
const rows=JSON.parse(execFileSync('python3',['-c',script],{cwd:__dirname,maxBuffer:8*1024*1024,input:JSON.stringify(samples)}));
const links=(s,i=0)=>{
 const [tree,mrs]=rows[s][i];
 return Array.from(app.treeDependencies(tree,app.readMeaning(mrs,s)));
};
function anchors(s,topic,i=0){
 const [tree,mrs]=rows[s][i];
 const {hits,leaves}=app.studyAnchors(tree,app.readMeaning(mrs,s),links(s,i));
 return Array.from(leaves).filter(n=>hits.get(n)?.some(h=>h.topic===topic)).map(n=>n.word);
}
assert.deepEqual(anchors(judge,'judge'),['Ingenieur','zu','schwer.']);
assert.deepEqual(anchors(plain,'judge'),[]);
assert.deepEqual(anchors(sgf,'subjectGap'),['keiner','zeigt']);
assert.deepEqual(anchors(gap,'gap'),['trinke','du','Wein.']);
assert.deepEqual(anchors(follow,'gap'),[]);
assert.deepEqual(anchors(main,'particle'),['sah','ein.']);
assert.deepEqual(anchors(joined,'particle'),[]);
assert.deepEqual(anchors(repeated,'particle'),['sieht','ein','sieht','ein.']);
assert.ok(anchors(shared,'edge').length);
assert.ok(anchors(modal,'bracket').length);
const pairs=(s,i)=>links(s,i).map(l=>[l.kind,l.pair]).sort();
for(const s of samples)assert.ok(rows[s].length,s);
assert.ok(links(follow).some(l=>l.kind==='verbGap'&&l.pair==='schläft … wo'));
for(const i of rows[full].keys())assert.ok(!links(full,i).some(l=>l.kind==='verbGap'));
for(const i of rows[lastGap].keys())assert.deepEqual(pairs(lastGap,i),[['verbGap','füttert … Hund ∅']]);
assert.deepEqual(pairs(lastBoth),[['sharedVerb','Heinz … füttert'],['sharedVerb','Karl … füttert']]);
assert.deepEqual(pairs(sgf),[['particle','zeigt … an'],['subjectGap','keiner … zeigt']]);
assert.deepEqual(pairs(mixedOrder),[['bracket','kannst … kaufen'],['subjectGap','du … hast']]);
assert.deepEqual(pairs(splitVP),[['split','gefüttert … getränkt']]);
assert.deepEqual(pairs(splitNP),[['split','Hund … Kater']]);
assert.deepEqual(pairs(transfer),[['verbGap','gibt … sie ∅ der']]);
assert.deepEqual(pairs(threeGap),[['verbGap','zeigt … Onkel ∅']]);
const nodes=n=>[n,...n.children.flatMap(nodes)];
const leaves=n=>nodes(n).filter(c=>c.word);
const words=n=>leaves(n).map(c=>c.word).join(' ');
for(const [s,a,b] of [[wine,'VP','VP ∅'],[lastGap,'VP','VP ∅'],[lastBoth,'VP ∅','VP'],
                       [transfer,'VP','VP ∅'],[perfGap,'VP','VP ∅'],[mixed,'VP ∅','VP ∅']]){
 for(const [root] of rows[s]){
  const original=nodes(root),snapshot=JSON.stringify(root);
  const coord=original.find(n=>['coord-ellipsis','coord-final-gap'].includes(n.rule));
  const groups=Array.from(app.coordinationGroups(coord,words));
  assert.deepEqual(groups.map(g=>g.display||g.word),['S','und','S']);
  assert.equal(groups[0].children[1].display,a);
  assert.equal(groups[2].children[1].display,b);
  assert.deepEqual(groups.flatMap(leaves),leaves(coord));
  for(const g of groups.flatMap(nodes).filter(n=>n.display)){
   assert.ok(original.includes(g.source));
   assert.ok(words(g.source).includes(words(g)));
  }
  assert.equal(JSON.stringify(root),snapshot);
 }
}
const countLinks=(s,kind,n)=>assert.ok(rows[s].some((_,i)=>links(s,i).filter(l=>l.kind===kind).length===n),s);
countLinks(chain,'verbGap',3);
countLinks(seriesFinal,'verbGap',2);
countLinks(seriesShared,'sharedVerb',3);
countLinks(objSeries,'sharedObject',3);
countLinks(seriesAux,'sharedVerb',3);
countLinks(cluster,'perfectGap',2);
countLinks(distinct,'auxGap',1);
countLinks(edgeCP,'sharedVerb',2);
const edgeIndex=rows[edge].findIndex((_,i)=>links(edge,i).filter(l=>l.kind==='particle').length===2);
assert.ok(edgeIndex>=0);
assert.ok(links(edge,edgeIndex).some(l=>l.pair==='grosse … Lösung'));
for(const s of [chain,seriesFinal,seriesShared,cluster,distinct]){
 const [root]=rows[s][0];
 const n=nodes(root).find(c=>['coord-ellipsis','coord-final-gap','coord-parts'].includes(c.rule));
 const groups=Array.from(app.coordinationGroups(n,words));
 assert.deepEqual(groups.flatMap(leaves),leaves(n));
 assert.equal(groups.filter(g=>g.display==='S').length,s===chain?4:s===distinct?2:3);
}
function cardsFor(s,i=0){
 const m=app.readMeaning(rows[s][i][1],s);
 return Array.from(app.meaningMap(m).cards,c=>Array.from(c.cols,col=>col.text));
}
assert.deepEqual(cardsFor(chain),[['Peter','trinkt','Bier'],['Maria','trinken','Wein'],['Hans','trinken','Wasser'],['Karl','trinken','Tee']]);
assert.deepEqual(cardsFor(edge,edgeIndex),[['Karl','tritt … ein','für die grosse [Lösung]'],['Heinz','tritt … ein','für die kleine Lösung']]);
assert.deepEqual(cardsFor(edgeCP).map(c=>c[0]),['Ich','Karl','du','Heinz']);
function checkParallel(s){
 const input=rows[s].map(([tree,mrs,udf])=>({tree,mrs,udf}));
 const order=Array.from(app.parallelOrder(input,s));
 assert.deepEqual([...order].sort((a,b)=>a-b),input.map((_,i)=>i+1));
 assert.match(input[order[0]-1].udf,/ coord-(verbal|particle)-edge /);
 return order[0]-1;
}
assert.equal(checkParallel(edge),edgeIndex);
for(const s of [stress,pronouns,edgeCP,edge,orEdge]){
 const [root]=rows[s].find(([, ,udf])=>/ coord-(particle|verbal)-edge /.test(udf));
 const original=nodes(root),snapshot=JSON.stringify(root);
 const coord=original.find(n=>/^coord-(particle|verbal)-edge$/.test(n.rule));
 const groups=Array.from(app.coordinationGroups(coord,words));
 assert.deepEqual(groups.map(g=>g.display||g.word||g.label),['S',s===orEdge?'oder':'und','S',coord.children[1].word||coord.children[1].label]);
 assert.equal(groups[3],coord.children[1]);
 assert.deepEqual(groups.flatMap(leaves),leaves(coord));
 const projected=groups.flatMap(nodes).filter(n=>n.label==='COORD-ELL');
 const labels=coord.rule==='coord-verbal-edge'?['S','VP','CP','S · V ∅']:['S','VP'];
 assert.deepEqual(projected.map(n=>n.display),[...labels,...labels]);
 for(const n of projected){
  assert.ok(original.includes(n.source));
  assert.equal(words(n),words(n.source));
  assert.equal(n.start,n.source.start);
  assert.equal(n.end,n.source.end);
 }
 assert.equal(JSON.stringify(root),snapshot);
}
assert.deepEqual(cardsFor(pronouns,checkParallel(pronouns)).map(c=>c[0]),['Ich','Karl','sie','er']);
assert.deepEqual(cardsFor(stress,checkParallel(stress)).map(c=>c[0]),['Ich','Karl','Maria','Heinz']);
assert.equal(rows[main].length,4);
for(const i of rows[main].keys()){
 assert.deepEqual(pairs(main,i),[['particle','sah … ein']]);
 assert.equal(links(main,i)[0].label,'einsehen');
}
assert.deepEqual(pairs(dual),[['particle','hört … zu'],['particle','ruft … an']]);
for(const i of rows[repeated].keys()){
 const parts=links(repeated,i).filter(l=>l.kind==='particle');
 for(const {left,right} of parts)assert.equal(right.start-left.start,2);
}
assert.deepEqual(pairs(ordinary),[]);
assert.deepEqual(pairs(joined),[]);
assert.deepEqual(pairs(modal),[['bracket','will … lesen']]);
assert.deepEqual(pairs(passive),[['bracket','wird … gesehen']]);
assert.deepEqual(pairs(complex),[['bracket','wird … sein']]);
assert.deepEqual(pairs(participle),[['bracket','hat … eingesehen']]);
assert.deepEqual(pairs(wh),[['bracket','hast … gesagt'],['fronting','Was … gesagt']]);
assert.deepEqual(pairs(embedded),[['fronting','worüber … unterhalten']]);
assert.deepEqual(pairs(nested),[['fronting','Wen … sieht']]);
assert.equal(rows[nested].length,1); // No competing matrix-object reading of Wen.
for(const i of rows[mixed].keys()){
 assert.deepEqual(pairs(mixed,i),[['auxGap','hat … sie ∅ weissen'],['sharedVerb','hat … getrunken']]);
 const gapLink=links(mixed,i).find(l=>l.before);
 assert.equal(gapLink.right.end,gapLink.before.start);
}
assert.deepEqual(pairs(gap),[['verbGap','trinke … du ∅ Wein']]);
assert.deepEqual(pairs(perfGap),[['bracket','hat … getrunken'],['perfectGap','getrunken … Maria ∅ Wein']]);
assert.deepEqual(pairs(explicit),[]);
const selected=(s,kind)=>rows[s].map((_,i)=>pairs(s,i)).filter(set=>set.some(([k])=>k===kind));
assert.deepEqual(selected(shared,'sharedObject'),[[['sharedObject','kauft … Buch'],['sharedObject','liest … Buch']]]);
assert.deepEqual(selected(tail,'sharedVerb'),[[['sharedVerb','hat … getrunken'],['sharedVerb','hat … getrunken']]]);
const [parallel,raw]=rows[mixed][0],broken=app.readMeaning(raw,mixed);
broken.rels.find(r=>r['L-INDEX'])['R-HNDL']='h999';
assert.equal(app.treeDependencies(parallel,broken).length,0);
// A similar-looking token with the wrong event must not get a link.
const [tree,mrs]=rows[main][0],meaning=app.readMeaning(mrs,main);
meaning.rels.find(r=>r.name==='_ein_x_sel_rel').ARG1='e999';
assert.equal(app.treeDependencies(tree,meaning).length,0);
console.log('Verified syntax links across '+samples.length+' German sentences.');
