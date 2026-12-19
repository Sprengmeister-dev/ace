// Exercise the same ACE proof and localized explanation used by both views.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const app=vm.createContext({});
for(const file of ['language.js','glossary.js','semantics.js','school.js'])
 vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),app);
const cases=[
 ['Dem Kind gibt der Mann das Buch das schlief.','comma','',',',/„das“.*Relativsatz/,'commaClause'],
 ['Ich esse heute Abend sehr, viel Rotkraut.','comma',',','',/Mengenangabe/,'commaBase'],
 ['Ich esse heute, Abend sehr viel Rotkraut.','comma',',','',/Wortgruppe/,'commaBase'],
 ['Er kommt aber sie schläft.','comma','',',',/Gegensatz/,'commaSeries'],
 ['Er kommt oder?','comma','',',',/Rückfrage/,'commaExtra'],
 ['Heute Peter kommt.','second','Peter kommt','kommt Peter',/Heute.*Vorfeld.*kommt/],
 ['Ich glaube, das er kommt.','conjunction','das','dass',/Nebensatz/],
 ['Das Hund schläft.','article','Das','Der',/Hund.*maskulin.*Nominativ Singular/],
 ['Die Kinder schläft.','verb','schläft','schlafen',/Die Kinder.*Plural/],
 ['Du geht nach Hause.','verb','geht','gehst',/Subjekt „Du“/],
 ['Der Hund bellen.','verb','bellen','bellt',/Singular/],
 ['Ich helfe dich.','pronoun','dich','dir',/Dativobjekt.*helfe.*Wem/],
 ['Ich sehe dem Hund.','article','dem','den',/Akkusativobjekt.*Wen/],
 ['Er hilft den Mann.','article','den','dem',/Dativobjekt.*hilft/],
 ['Die Frau geht mit den Mann.','article','den','dem',/Dativ/],
 ['Ich glaube, dass er ist müde.','final','ist müde','müde ist',/dass.*ist.*rechten Satzklammer/],
 ['Peter das Buch liest.','second','das Buch liest','liest das Buch',/Peter.*Vorfeld.*liest/],
 ['Er hat das Buch lesen.','participle','lesen','gelesen',/Partizip II/],
 ['Peter schläft weil er müde ist.','comma','',',',/weil/,'commaClause']
];
const script=`
import json,sys
from server import parse
for s in json.load(sys.stdin):
    result=parse(s)
    assert not result['analyses'],s
    print(json.dumps([result['diagnostic'],result['diagnosticReading']]))
`;
const rows=execFileSync('python3',['-c',script],{cwd:__dirname,input:JSON.stringify(cases.map(c=>c[0])),encoding:'utf8'}).trim().split('\n');
cases.forEach(([s,kind,old,next,pattern,source],i)=>{
 const [d,proof]=JSON.parse(rows[i]);
 assert.equal(d.kind,kind,s);
 assert.ok(proof?.tree&&proof.mrs,s);
 const info=app.repairFeedback(s,d,proof);
 assert.equal(s.slice(...info.original),old,s);
 assert.equal(d.suggestion.slice(...info.variant),next,s);
 assert.match(info.text,pattern,s);
 if(source)assert.equal(info.references[0],source,s);
});
console.log('Verified',rows.length,'diagnoses with real ACE proofs.');
