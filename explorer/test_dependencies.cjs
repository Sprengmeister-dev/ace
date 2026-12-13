// Test links against real ACE output, before any UI filtering or folding.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const app=vm.createContext({});
vm.runInContext(fs.readFileSync(__dirname+'/semantics.js','utf8'),app);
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
const samples=[mixed,gap,perfGap,shared,tail,explicit,main,dual,nested,wh,ordinary,joined,modal,passive,complex,embedded,participle,repeated];
const script=`
import json,sys
from server import parse
def strip(node):
    node.pop('avm',None)
    for c in node['children']:
        strip(c)
    return node
print(json.dumps({s:[(strip(r['tree']),r['mrs']) for r in parse(s)['analyses']]
                  for s in json.load(sys.stdin)}))
`;
const rows=JSON.parse(execFileSync('python3',['-c',script],{cwd:__dirname,input:JSON.stringify(samples)}));
const links=(s,i=0)=>{
 const [tree,mrs]=rows[s][i];
 return Array.from(app.treeDependencies(tree,app.readMeaning(mrs,s)));
};
const pairs=(s,i)=>links(s,i).map(l=>[l.kind,l.pair]).sort();
for(const s of samples)assert.ok(rows[s].length,s);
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
assert.ok(rows[nested].some((_,i)=>!links(nested,i).length));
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
