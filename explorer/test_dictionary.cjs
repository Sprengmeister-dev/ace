// Exercise the real server's MRS selection and the browser's sense controls.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const app=vm.createContext({esc:String});
for(const name of ['language','glossary','semantics']){
 vm.runInContext(fs.readFileSync(__dirname+'/'+name+'.js','utf8'),app);
}
function analyze(text){
 const source=`from explorer import server
from pathlib import Path
import os
if "ACE_TEST_BUILD" in os.environ:
    server.BUILD = Path(os.environ["ACE_TEST_BUILD"]).resolve()
parse = server.parse
import json, sys
response = parse(sys.argv[1], sentences_only=True)
print(json.dumps({k:response[k] for k in ('analyses','dictionary')}))`;
 const {analyses,dictionary}=JSON.parse(execFileSync('python3',['-c',source,text],{cwd:__dirname+'/..',encoding:'utf8'}));
 assert.ok(Object.keys(dictionary).length);
 for(const pred in dictionary)assert.ok(analyses.some(a=>a.mrs.includes('"'+pred+'"')));
 app.registerDictionary(dictionary);
 return analyses;
}
const beetle='Der Marienkäfer schläft.';
const rows=analyze(beetle);
const choices=app.senseChoices(rows[0],app.readMeaning(rows[0].mrs,beetle),rows,rows.map((_,i)=>i));
assert.equal(choices.length,1);
assert.equal(choices[0].variants.length,2);
assert.match(app.sensePanel(choices),/Insektenfamilie/);
assert.doesNotMatch(app.sensePanel(choices),/undefined/);
const idiom='Er biss ins Gras.';
const other=analyze(idiom);
const model=other.map(r=>app.readMeaning(r.mrs,idiom)).find(m=>m.rels.some(r=>r.name==='_ins+gras+beißen_v_n-haben_rel'));
const fixed=app.anchoredSenses(model).find(x=>x.sense.lemma==='ins Gras beißen');
assert.equal(fixed.sense.gloss(),'sterben');
assert.match(fixed.form,/biss.*ins Gras/);
assert.ok(other.some(r=>r.mrs.includes('_gras_n_rel')));
assert.match(app.predicate('_ins+gras+beißen_v_n-haben_rel'),/sterben/);
app.registerDictionary({});
assert.doesNotMatch(app.predicate('_ins+gras+beißen_v_n-haben_rel'),/sterben/);
console.log('Passed dictionary, sense switching and idiom checks.');
