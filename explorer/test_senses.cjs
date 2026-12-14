// Run with Node, the native ACE binary and GG. Compare actual MRS predicates.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const app=vm.createContext({esc:String});
for(const name of ['language','glossary','semantics']){
 vm.runInContext(fs.readFileSync(__dirname+'/'+name+'.js','utf8'),app);
}
const main='Er sah es immer noch nicht ein.', joined='Er hat es eingesehen.';
const bank='Die Bank ist alt.',repeat='Die Bank steht neben der Bank.';
const multi='Das Glas steht auf der Bank.',three='Das Kreuz ist schön.';
const other='Der Brief geht ein.',single='Die Banken sind alt.';
const adv='Er schlief immer noch nicht.',pp='Der Mann sieht die Frau mit dem Fernglas.';
const samples=[main,joined,bank,repeat,multi,three,other,single,adv,pp];
const results=new Map(samples.map(s=>[s,[]]));
const out=execFileSync('build/ace',['-g','build/gg.dat','-T'],{
 cwd:__dirname+'/..',input:samples.join('\n')+'\n',encoding:'utf8',
 env:{...process.env,LC_ALL:'en_US.UTF-8'},stdio:['pipe','pipe','pipe']
});
let text;
for(const line of out.split('\n')){
 if(line.startsWith('SENT: '))text=line.slice(6);
 if(line.startsWith('[ LTOP:'))results.get(text).push({mrs:line});
}
for(const s of samples)assert.ok(results.get(s).length,s);
function choices(s,i=0,options){
 const rows=results.get(s);
 return app.senseChoices(rows[i],app.readMeaning(rows[i].mrs,s),rows,options||rows.map((_,i)=>i));
}
assert.equal(results.get(main).length,4);
for(let i=0;i<4;i++){
 const c=choices(main,i);
 assert.equal(c.length,1);
 assert.equal(c[0].form,'sah … ein');
 assert.equal(c[0].variants.length,2);
 assert.equal(c[0].variants.find(v=>v.selected).rank,i);
 const other=c[0].variants.find(v=>!v.selected);
 assert.ok(other.same);
 const pair=[i,other.rank].map(n=>results.get(main)[n].mrs);
 assert.equal(pair[0].includes('_immer+noch_a_rel'),pair[1].includes('_immer+noch_a_rel'));
 assert.notEqual(pair[0].includes('sehen-look'),pair[1].includes('sehen-look'));
}
// ACE can permute equally ranked derivations after grammar compilation.
const readings=results.get(main);
const sameSense=readings.findIndex(({mrs},i)=>i>0&&mrs.includes('sehen-look')===readings[0].mrs.includes('sehen-look'));
const differentBoth=readings.findIndex(({mrs})=>mrs.includes('sehen-look')!==readings[0].mrs.includes('sehen-look')
 && mrs.includes('_immer+noch_a_rel')!==readings[0].mrs.includes('_immer+noch_a_rel'));
assert.ok(sameSense>0&&differentBoth>0);
assert.equal(choices(main,0,[0,sameSense]).length,0);
assert.equal(choices(main,0,[0,differentBoth])[0].variants.find(v=>!v.selected).same,false);
assert.match(app.sensePanel(choices(main)),/einen Fehler einsehen/);
assert.match(app.sensePanel(choices(main)),/eine Akte einsehen/);
assert.equal(choices(joined)[0].sense.lemma,'einsehen');
assert.equal(choices(other)[0].sense.lemma,'eingehen');
assert.equal(choices(three)[0].variants.length,3);
assert.match(app.sensePanel(choices(bank)),/Geldinstitut/);
assert.match(app.sensePanel(choices(bank)),/Sitzmöbel/);
for(const s of [adv,pp,single])assert.equal(choices(s).length,0,s);
for(const s of [repeat,multi]){
 const before=choices(s);
 assert.equal(before.length,2);
 for(const i of [0,1]){
  const to=before[i].variants.find(v=>!v.selected);
  assert.ok(to.same);
  const after=choices(s,to.rank);
  assert.notEqual(before[i].sense,after[i].sense);
  assert.equal(before[1-i].sense,after[1-i].sense);
 }
}
assert.match(app.sensePanel(choices(repeat)),/2\. Vorkommen/);
vm.runInContext("language='en'",app);
assert.match(app.sensePanel(choices(main)),/understand or acknowledge/);
assert.match(app.sensePanel(choices(bank)),/financial institution/);
assert.match(app.predicate('_ein+sehen-look_v_n-a-haben_rel'),/inspect/);
console.log('Verified sense selection across '+samples.length+' sentences.');
