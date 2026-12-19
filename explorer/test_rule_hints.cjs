// Run with node explorer/test_rule_hints.cjs [path/to/GG].
// Read the same instance sections as ACE, keeping commented-out rules out.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const gg=process.argv[2]||['../../gg-public','../build/gg']
 .map(dir=>path.resolve(__dirname,dir)).find(dir=>fs.existsSync(path.join(dir,'common.tdl')));
assert(gg,'Pass the path to a GG source checkout.');
const read=file=>fs.readFileSync(path.join(gg,file),'utf8')
 .replace(/#\|[\s\S]*?\|#/g,'').replace(/^\s*;.*$/gm,'');
const names=[];
const particles=new Map();
const source=read('common.tdl');
for(const status of ['lex-rule','rule']){
 const section=source.split(':status '+status+'.')[1].split(':end :instance.')[0];
 const start=names.length;
 for(const [,file] of section.matchAll(/^\s*:include "([^"]+)"/gm)){
  const text=read(file);
  const rules=Array.from(text.matchAll(/^\s*([^\s;]+)\s*:=/gm),m=>m[1]);
  if(file==='part-inflr.tdl'){
   for(const [,rule,form] of text.matchAll(/^([^\s;]+_part_infl_rule)\s*:=\s*%prefix\s+\(\*\s+([^\s)]+)\)/gm)){
    particles.set(rule,form);
   }
   assert.equal(particles.size,rules.length,'Expected one prefix per particle rule');
  }
  assert(rules.length,file);
  names.push(...rules);
 }
 assert(names.length>start,status);
 console.log(status,names.length-start);
}
const ctx=vm.createContext({});
for(const file of ['language.js','glossary.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),ctx,{filename:file});
}
const de=new Map();
for(const lang of ['de','en']){
 vm.runInContext('language="'+lang+'"',ctx);
 const seen=new Map();
 for(const rule of names){
  const hint=ctx.specificRule(rule);
  assert(hint && !/undefined|\[object Object\]/.test(hint),lang+' missing '+rule);
  if(particles.has(rule))assert.ok(hint.includes(particles.get(rule)),rule);
  assert(!seen.has(hint),lang+' duplicate '+rule+' / '+seen.get(hint)+' — '+hint);
  seen.set(hint,rule);
  assert.equal(ctx.ruleHint(rule),hint,rule);
  if(rule.toLowerCase().endsWith('_infl_rule'))assert.equal(ctx.typeHint(rule.toLowerCase()),hint,rule);
  const [title,body]=ctx.treeDefinition('N',undefined,rule,true);
  assert.equal(title,rule);
  assert.equal(body,hint);
  if(lang==='de')de.set(rule,hint);
  else assert.notEqual(hint,de.get(rule),rule);
 }
}
console.log('Distinct German and English explanations for '+names.length+' active GG rules.');
