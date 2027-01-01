// Run with Node and a local ACE build. Exercise the same MRS strings as the UI.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const app=vm.createContext({esc:value=>String(value).replaceAll('"','&quot;')});
for(const file of ['language.js','glossary.js','semantics.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),app,{filename:file});
}
const examples=fs.readFileSync(path.join(__dirname,'../apple-silicon/gg.txt'),'utf8').trim().split('\n');
const [sleep,garden,binoculars,believe,where,long]=examples;
const fronted='Die Frau sieht der Mann.',negative='Der Mann sieht die Frau nicht.';
const passive='Die Frau wird vom Mann gesehen.',dative='Die Frau gibt dem Kind das Buch.';
const together='Der Mann und die Frau schlafen.',tag=binoculars.slice(0,-1)+', nicht wahr?';
const aside='Peter schläft (er kommt?).',title='Kennst du den Roman „Wo warst du, Adam?“?';
const future='Wird der Mann die Frau mit dem Fernglas sehen?',futurePerfect='Er wird geschlafen haben.';
const passivePerfect='Wird der Mann von der Frau mit dem Fernglas gesehen worden sein?';
const surprise='Nun sieh mal einer an!',exclaim='Guck mal an!',command='Sieh ihn an!',address='Hilf mir mal einer!';
const pluperfect='Der Mann hatte die Frau gesehen.',pastArrival='Der Mann war gekommen.';
const presentPerfect='Der Mann hat die Frau gesehen.',earlier='Ich glaube, dass er geschlafen hatte.';
const like='Er schläft wie ein Kind.';
const comparedPeriod='Er lief langsamer als letzten Monat.';
const projectedSpeed='Er ist schneller als erwartet.',comparedAmount='Er arbeitet mehr als vor zwei Jahren.';
const comparedPP='Er läuft schneller als vor einem Jahr.',comparedTime='Er läuft schneller als gestern.';
const faster='Er lief schneller als der Mann.',taller='Er ist größer als du.',bare='Er lief schneller.';
const colors='Er trinkt roten und sie trinkt weissen.',withNoun='Er trinkt roten Wein und sie trinkt weißen.';
const result='Peter lief den Hund müde.',runner='Peter lief schneller.',nominal='Er kauft Neues.';
const mixed='Er hat roten und sie weissen getrunken.',gap='Ich trinke Bier und du Wein.';
const sharedObj='Peter kauft und Maria liest das Buch.';
const finalGap='Ich glaube, daß Karl den Kater füttert und Heinz den Hund.';
const ask='Er fragte mich etwas.',askWh='Was hast du mich gefragt?',askRel='Der Mann, der mich fragte, sah mich.';
const askTopic='Er fragte mich nach dem Weg.',askPassive='Was wurde ich gefragt?';
const windowState='Er hat das Fenster geöffnet.';
const when='Wann hast du ihn gestern gesehen?',whereYesterday='Wo hast du ihn gestern gesehen?';
const appointment='Wann ist der Termin?',both='Wann und wo schläft er?';
const requests=[
 ['Womit fährt er?','Womit?','Womit?'],
 ['Worüber spricht er?','Worüber?','Worüber?'],
 ['Wovon redet er?','Wovon?','Wovon?'],
 ['Wie schläft er?','Art und Weise','Manner'],
 ['Wie ist er?','Eigenschaft oder Zustand','Property or state'],
 ['Wie groß ist er?','Größe','Size'],
 ['Wie alt ist Peter?','Alter','Age'],
 ['Wie schnell läuft er?','Geschwindigkeit','Speed'],
 ['Wie lange schläft er?','Dauer','Duration'],
 ['Wie oft schläft er?','Häufigkeit','Frequency'],
 ['Warum hast du es mir nicht gesagt?','Grund','Reason'],
 ['Wieso schläft er?','Grund','Reason'],
 ['Weshalb schläft er?','Grund','Reason'],
 ['Weswegen schläft er?','Grund','Reason'],
 ['Wohin fährt er?','Ziel','Destination'],
 ['Woher kommt er?','Herkunft','Origin']
];
const sequences=[
 ['Wann schläft er, und wo?',['Zeitpunkt','Ort'],['Time','Location']],
 ['Wann schläft er und wo?',['Zeitpunkt','Ort'],['Time','Location']],
 ['Wann kommt er und mit wem?',['Zeitpunkt','Begleitung'],['Time','Companion']],
 ['Wo wohnt sie und seit wann?',['Ort','Beginn'],['Location','Start time']],
 ['Wo wohnt sie und bis wann?',['Ort','Ende'],['Location','End time']],
 ['Wann schläft er und wie lange?',['Zeitpunkt','Dauer'],['Time','Duration']],
 ['Wann, wo und warum schläft er?',['Zeitpunkt','Ort','Grund'],['Time','Location','Reason']],
 ['Mit wem, wo und wann spielt er?',['Begleitung','Ort','Zeitpunkt'],['Companion','Location','Time']],
 ['Wann, wo, wie und warum schläft er?',['Zeitpunkt','Ort','Art und Weise','Grund'],['Time','Location','Manner','Reason']]
];
const judge='Dem Ingenieur ist nichts zu schwer.', personal='Das ist mir allzu teuer.',plainDegree='Nichts ist zu schwer.';
const proverb='Wer nicht fragt, bleibt dumm.';
const dinner='Ich esse heute Abend sehr viel Rotkraut.';
const moods={
 'Er komme.':['subj1'],'Er käme.':['subj2'],'Er kommt.':['present'],
 'Er käme morgen.':['subj2'],'Er würde kommen.':['subj2 would'],
 'Er sei gekommen.':['subj1 perfect'],'Er wäre gekommen.':['subj2 past'],
 'Er habe geschlafen.':['subj1 perfect'],'Er hätte geschlafen.':['subj2 past'],
 'Er werde schlafen.':['subj1 futureI'],'Er werde geschlafen haben.':['subj1 futurePerfect'],
 'Er würde gekommen sein.':['subj2 would perfect'],
 'Er werde gesehen.':['passive subj1'],'Er würde gesehen werden.':['passive subj2 would'],
 'Er sei müde.':['subj1'],'Er wäre in Berlin.':['subj2'],
 'Er könne kommen.':['subj1',''],'Er könnte kommen.':['subj2',''],
 'Er sagte, dass er müde sei.':['past','subj1'],
 'Er sagt, dass er komme.':['present','subj1'],
 'Er sagte, dass er käme.':['past','subj2'],
 'Er gehe und sie käme.':['subj1','subj2'],
 'Wenn er Zeit hätte, würde er kommen.':['subj2 would','subj2'],
 'Ich komme.':['present'],'Wir kommen.':['present'],'Er machte das.':['past']
};
const fraction='Drei Prozent der Stimmen fehlen.';
const member='Einer der Männer schläft.';
const march='Er kommt im März.',noon='Er kommt gegen Mittag.';
const shopping='Er kauft fünf Kilo Kartoffeln.',shoes='Ein Paar Schuhe ist teuer.';
const affiliations='Maria (ÖVP) liebt Peter (CDU).';
const distance='Er ist drei Kilometer gegangen.',course='Er ist drei Kilometer gelaufen.';
const flight='Die Drohne fliegt bis zu 40 Kilometer weit.';
const durations=['Er schläft zwei Stunden lang.','Eine Stunde lang schläft er.','Er arbeitet mehr als 45 Jahre lang.'];
const measuredBridge='Die mehr als drei Meter breite Brücke steht.';
const tallMan='Ein 60 Jahre alter Mann schläft.',heavy='Der Mann ist 70 Kilo schwer.';
const temperature='Das Wasser ist 22 Grad warm.';
const ages='Peter (34) liebt Maria (27).';
const reports=['Peter: „Er schläft.“','„Er schläft“, so Peter.'];
const progress='Er ist dabei, das Buch zu lesen.';
const ability='Er ist in der Lage, das Buch zu lesen.';
const correlatedQuestion='Es kommt mir darauf an, wann Paul kommt.';
const correlatedAction='Er rechnet damit, das Buch zu lesen.';
const nominalQuestion='Er hat die Frage gestellt, ob er kommt.';
const nominalInfinitive='Die Möglichkeit besteht, das Buch zu lesen.';
const nominalContent='Er zieht die Möglichkeit in Betracht, dass er kommt.';
const eventHeading='Neue Wahl: „Wer gewinnt?“',dashHeading='Das Spiel – wer gewinnt?';
const detailPP='Er arbeitet, und zwar in Berlin.',detailAdv='Er arbeitet – und zwar heute.';
const beforeGame='Kurz vor dem Spiel kommt er.',beforeHouse='Direkt vor dem Haus arbeitet er.';
const dateline='Wien – Der Mann schläft.',topicFrame='Die Wahl: Peter gewinnt.';
const serialLabel='Er sieht das Haus Nummer zwei.';
const outward='Er gibt sich überzeugt, dass sie kommt.';
const inward='Er fühlt sich müde.';
const clausalWas='Er schläft, was mich freut.';
const clausalPrep='Er schläft, worüber ich mich freue.';
const clausalCause='Er ist krank, weshalb er nicht kommt.';
const nominalCause='Das ist der Grund, warum er geht.';
const groupShare='Immer mehr von ihnen kommen.';
const ordinalShare='Mehr als jeder zweite Mann schläft.';
const silentShare='Mehr als jeder Zweite schläft.';
const periodHost='Die Sitzung gestern Abend war lang.',periodPP='Seit gestern Abend schläft er.';
const subsetLocal='Die Männer, darunter ein Arzt, kamen.',subsetFinal='Drei Männer kamen, darunter ein Arzt.';
const exampleCity='Viele Städte wie zum Beispiel Berlin sind groß.';
const supportExample='Er nimmt keine Rücksicht auf Verluste.';
const samples=[...examples,supportExample,comparedPeriod,projectedSpeed,comparedAmount,comparedPP,comparedTime,periodHost,periodPP,subsetLocal,subsetFinal,exampleCity,groupShare,ordinalShare,silentShare,clausalWas,clausalPrep,clausalCause,nominalCause,outward,inward,serialLabel,dateline,topicFrame,eventHeading,dashHeading,detailPP,detailAdv,beforeGame,beforeHouse,nominalContent,nominalQuestion,nominalInfinitive,progress,ability,correlatedQuestion,correlatedAction,march,noon,shopping,shoes,affiliations,temperature,flight,distance,course,...durations,measuredBridge,tallMan,heavy,ages,...reports,member,fraction,...Object.keys(moods),proverb,dinner,judge,personal,plainDegree,'Das ist mir gut genug.',...sequences.map(([s])=>s),...requests.map(([s])=>s),'Wie viele Männer schlafen?','Was sieht er?',when,whereYesterday,appointment,both,windowState,askTopic,askPassive,ask,askWh,askRel,finalGap,mixed,gap,sharedObj,colors,withNoun,result,runner,nominal,like,faster,taller,bare,pluperfect,pastArrival,presentPerfect,earlier,surprise,exclaim,command,address,aside,title,fronted,negative,passive,dative,together,tag,future,futurePerfect,passivePerfect];
const data=new Map(samples.map(s=>[s,[]]));
function parseBatch(samples){
 const out=execFileSync(process.env.ACE||'build/ace',['-g',process.argv[2]||'build/gg.dat','-T'],{
  cwd:path.join(__dirname,'..'),encoding:'utf8',env:{...process.env,LC_ALL:'en_US.UTF-8'},
  input:samples.join('\n')+'\n',maxBuffer:12e6,stdio:['pipe','pipe','pipe']
 });
 let sentence;
 for(const line of out.split('\n')){
  if(line.startsWith('SENT: '))sentence=line.slice(6);
  if(!line.startsWith('[ LTOP:'))continue;
  const m=app.readMeaning(line,sentence);
  assert.equal(m.rels.length,(line.match(/<-?\d+:-?\d+>/g)||[]).length);
  assert.ok(app.meaningMap(m).items.length);
  data.get(sentence).push(m);
 }
 return out;
}
const out=parseBatch(samples);
const model=(s,i=0)=>app.meaningMap(data.get(s)[i]);
{
 const readings=data.get(supportExample);
 const support=readings.find(m=>m.rels.some(r=>r.name==='_nehmen_v_rücksicht-auf_rel'));
 const card=app.meaningMap(support).cards[0];
 assert.equal(card.action.text,'Rücksicht nehmen');
 assert.ok(card.cols.some(c=>c.text==='keine Rücksicht'&&c.tip.includes('berücksichtigen')&&c.tip.includes('verneint')));
 assert.ok(card.cols.some(c=>c.text==='auf Verluste'));
 const ordinary=readings.find(m=>m.rels.some(r=>r.name==='_nehmen_v_n-a-haben_rel'));
 assert.equal(app.meaningMap(ordinary).cards[0].action.text,'nimmt');
}
function checkReportFrames(datelineLabel,topicLabel,when,where){
 for(const [sentence,text] of [[detailPP,'in Berlin'],[detailAdv,'heute']]){
  assert.ok(data.get(sentence).some(m=>app.meaningMap(m).items.some(n=>
   n.text===text&&n.proof.some(x=>x.name==='elaboration_rel'))),sentence);
 }
 for(const [sentence,label,expected] of [[beforeGame,when,'Kurz vor dem Spiel'],[beforeHouse,where,'Direkt vor dem Haus']]){
  assert.ok(data.get(sentence).some(m=>app.meaningMap(m).items.some(n=>
   n.label===label&&n.text===expected)),sentence);
 }
 for(const [sentence,label,word,relation] of [
  [dateline,datelineLabel,'Wien','dateline_rel'],
  [eventHeading,topicLabel,'Wahl','frame_topic_rel'],
  [dashHeading,topicLabel,'Spiel','frame_topic_rel'],
  [topicFrame,topicLabel,'Wahl','frame_topic_rel']]){
  const entry=data.get(sentence).find(m=>m.rels.some(r=>r.name===relation));
  assert.ok(entry,sentence);
  assert.ok(app.meaningMap(entry).cards.some(c=>c.action.children.some(n=>
   n.label===label&&n.text.includes(word)&&n.proof.some(r=>r.name===relation))),sentence);
 }
}
function checkShares(group){
 const item=model(groupShare).items.find(n=>n.text==='Immer mehr');
 assert.ok(item.children.some(c=>c.label===group&&c.text==='von ihnen'&&
  c.proof.some(p=>p.name==='member_of_rel')));
 for(const text of [ordinalShare,silentShare]){
  const subject=model(text).items.find(n=>n.text===text.split(' schläft')[0]);
  assert.ok(subject,text);
  assert.ok(!subject.children.some(c=>c.text==='Mehr als'));
 }
}
function checkContinuations(antecedent,continuation,consequence,relative){
 for(const text of [clausalWas,clausalPrep,clausalCause]){
  const reading=data.get(text).find(m=>m.rels.some(r=>r.name==='continuation_rel'));
  assert.ok(reading,text);
  const view=app.meaningMap(reading);
  const head=view.cards.find(c=>c.v.ARG0===reading.index);
  const extra=view.cards.find(c=>c!==head);
  assert.ok(extra.links.some(link=>link.to===head&&link.label===(text===clausalCause?consequence:continuation)));
  if(text!==clausalCause)assert.ok(extra.cols.some(col=>col.text===antecedent&&
   col.proof.some(r=>r.name==='clausal_antecedent_rel')));
 }
 const noun=model(nominalCause);
 assert.ok(noun.items.some(n=>n.label===relative&&n.text==='der Grund'));
 assert.ok(!noun.items.some(n=>n.label===consequence));
}
function checkStateContent(shown,felt,content){
 const reading=(sentence,pred)=>data.get(sentence).find(m=>m.rels.some(r=>r.name===pred));
 const shownPred='_geben_v_refl-state-haben_rel',feltPred='_fühlen_v_refl-haben_rel';
 const view=app.meaningMap(reading(outward,shownPred));
 const state=view.cards.find(c=>c.v.name==='_überzeugt_a_rel');
 const report=view.cards.find(c=>c.v.name===shownPred);
 assert.ok(report.cols.some(n=>n.label===shown&&n.destinations.includes(state)));
 assert.ok(state.cols.some(n=>n.label===content&&n.destinations.some(c=>c.v.name==='_kommen_v_n-sein_rel')));
 const experience=app.meaningMap(reading(inward,feltPred)).cards.find(c=>c.v.name===feltPred);
 assert.ok(experience.cols.some(n=>n.label===felt&&n.text==='müde'));
}
function checkSerialLabel(label){
 const house=model(serialLabel).cards.flatMap(c=>c.cols).find(n=>n.text.includes('Haus'));
 assert.ok(house?.children.some(n=>n.label===label&&n.text==='Nummer zwei'&&
   n.proof.some(r=>r.name==='serial_label_rel')&&n.proof.some(r=>r.name==='card_rel')));
}
function checkCorrelates(question,action,ongoing,possible){
 for(const [text,pred,label,word] of [
  [progress,'_sein_v_n-progress-h-sein_rel',ongoing,'lesen'],
  [ability,'_sein_v_n-ability-h-sein_rel',possible,'lesen'],
  [correlatedQuestion,'_an+kommen_v_d-auf-h-expl-sein_rel',question,'kommt'],
  [correlatedAction,'_rechnen_v_n-mit-h-haben_rel',action,'lesen']
 ]){
  const m=data.get(text).find(m=>m.rels.some(r=>r.name===pred));
  assert.ok(m,text);
  const card=app.meaningMap(m).cards.find(c=>c.v.name===pred);
  const slot=card.cols.find(c=>c.kind==='clause');
  assert.equal(slot.id,card.v.ARG2);
  assert.equal(slot.label,label);
  assert.ok(slot.text.includes(word));
  assert.ok(slot.destinations.some(c=>c.v.LBL===slot.id));
  if(text===correlatedQuestion)assert.ok(card.cols.some(c=>c.text==='mir'));
 }
}
function checkNominalContent(label){
 for(const [text,word,noun] of [[nominalContent,'kommt','Möglichkeit'],
                              [nominalQuestion,'kommt','Frage'],
                              [nominalInfinitive,'lesen','Möglichkeit']]){
  const candidates=data.get(text).filter(m=>m.rels.some(r=>r.name==='nominal_content_rel'));
  assert.ok(candidates.length,text);
  for(const model of candidates){
   const child=app.meaningMap(model).cards.find(c=>c.action.text===word);
   assert.ok(child?.links.some(n=>n.label===label&&n.text.includes(noun)&&
    n.proof.some(r=>r.name==='nominal_content_rel')),text);
  }
 }
}
function checkSettings(when,among,example){
 for(const [sent,anchor,label,text,proof] of [
  [periodHost,'Die Sitzung',when,'gestern Abend','unspec_mod_rel'],
  [periodPP,'schläft',when,'Seit gestern Abend','_seit_p_setting_rel'],
  [subsetLocal,'Die Männer',among,'ein Arzt','member_of_rel'],
  [subsetFinal,'Drei Männer',among,'ein Arzt','member_of_rel'],
  [exampleCity,'Viele Städte',example,'wie zum Beispiel Berlin','_wie_p_example_rel']]){
  const host=model(sent).items.find(n=>n.text===anchor);
  assert.ok(host?.children.some(n=>n.label===label&&n.text===text&&n.proof.some(r=>r.name===proof)),sent);
 }
}
function checkDinner(label){
 const map=model(dinner);
 assert.equal(data.get(dinner).length,1);
 assert.deepEqual(Array.from(map.cards[0].cols,n=>n.text),['Ich','esse','sehr viel Rotkraut']);
 const when=map.cards[0].action.children.filter(n=>n.label===label);
 assert.equal(when.length,1);
 assert.equal(when[0].text,'heute Abend');
 assert.ok(map.cards[0].cols[2].proof.some(p=>p.name==='_sehr_a_rel'));
 assert.ok(map.ledger.some(n=>n.text.includes('sehr')&&n.text.endsWith('→  viel')));
}
function checkCalendar(label){
 for(const [sent,phrase] of [[march,'im März'],[noon,'gegen Mittag']]){
  const map=model(sent);
  const nodes=map.cards[0].action.children.filter(n=>n.label===label);
  assert.deepEqual(Array.from(nodes,n=>n.text),[phrase]);
 }
}
function checkShopping(amount,content){
 for(const [sent,label,text] of [[shopping,amount,'fünf Kilo'],[shoes,content,'Schuhe']]){
  const map=model(sent);
  const nodes=map.items.filter(n=>n.label===label);
  assert.deepEqual(Array.from(nodes,n=>n.text),[text]);
  assert.ok(nodes[0].proof.some(n=>n.name==='unspec_mod_rel'));
 }
}
function checkAffiliations(label){
 assert.ok(data.get(affiliations).length);
 for(const m of data.get(affiliations)){
  const columns=app.meaningMap(m).cards[0].cols;
  for(const [person,party] of [['Maria','ÖVP'],['Peter','CDU']]){
   const extras=columns.find(n=>n.text===person).children.filter(n=>n.label===label);
   assert.deepEqual(Array.from(extras,n=>n.text),[party]);
   assert.ok(extras[0].proof.some(r=>r.name==='appos_rel'));
  }
 }
}
function checkFlight(label){
 const race=model(course).cards[0].cols.find(n=>n.label===label);
 assert.equal(race?.text,'drei Kilometer');
 assert.ok(race.proof.some(r=>r.name==='_laufen_v_n-a_rel'));
 const travelled=model(distance).cards[0].action.children.find(n=>n.label===label);
 assert.equal(travelled?.text,'drei Kilometer');
 for(const name of ['distance_rel','_kilometer_n_rel','_gehen_v_n-sein_rel']){
  assert.ok(travelled.proof.some(r=>r.name===name));
 }
 const node=model(flight).cards[0].action.children.find(n=>n.label===label);
 assert.equal(node?.text,'bis zu 40 Kilometer');
 for(const name of ['measure_degree_rel','_kilometer_n_rel','_weit_a_rel','_bis+zu_a_bound_rel']){
  assert.ok(node.proof.some(r=>r.name===name));
 }
}
function checkDuration(label){
 const expected=['zwei Stunden lang','Eine Stunde lang','mehr als 45 Jahre lang'];
 durations.forEach((s,i)=>{
  const node=model(s).cards[0].action.children.find(n=>n.label===label);
  assert.equal(node?.text,expected[i]);
  assert.ok(node.proof.some(r=>r.name==='_lang_p_temp_rel'));
  if(i===2)assert.ok(node.proof.some(r=>r.name==='_mehr+als_a_rel'));
 });
}
function checkExtent(age,weight){
 const bridge=model(measuredBridge).cards[0].cols.find(n=>n.text==='Die mehr als drei Meter breite Brücke');
 assert.ok(bridge);
 const width=bridge.children.find(n=>n.text==='mehr als drei Meter');
 assert.ok(width?.proof.some(r=>r.name==='_mehr+als_a_rel'));
 const man=model(tallMan).cards[0].cols.find(n=>n.text==='Ein 60 Jahre alter Mann');
 assert.ok(man);
 const years=man.children.find(n=>n.label===age);
 assert.equal(years?.text,'60 Jahre');
 assert.ok(years.proof.some(r=>r.name==='_alt_a_rel'));
 const value=model(heavy).cards[0].action.children.find(n=>n.label===weight);
 assert.equal(value?.text,'70 Kilo');
 assert.ok(value.proof.some(r=>r.name==='_schwer_a_rel'));
}
function checkTemperature(label){
 const value=model(temperature).cards[0].action.children.find(n=>n.label===label);
 assert.equal(value?.text,'22 Grad');
 for(const name of ['measure_degree_rel','_grad_n_rel','card_rel','_warm_a_rel']){
  assert.ok(value.proof.some(r=>r.name===name));
 }
}
function checkAges(label){
 const columns=model(ages).cards[0].cols;
 for(const [person,years] of [['Peter','34'],['Maria','27']]){
  const agesForPerson=columns.find(n=>n.text===person).children.filter(n=>n.label===label);
  assert.deepEqual(Array.from(agesForPerson,n=>n.text),[years]);
 }
}
function checkReports(source,implicit){
 for(const s of reports){
  const cards=model(s).cards,report=cards.find(c=>c.v.name==='udef_communicat_rel');
  assert.equal(report.action.label,implicit);
  assert.equal(report.cols.find(n=>n.label===source).text,'Peter');
  assert.ok(report.cols.some(n=>n.destinations?.some(d=>d.v?.lemma==='schlafen')));
 }
}
checkReports('Quelle','Mitverstanden');
checkCalendar('Wann?');
checkShopping('Menge','Wovon?');
checkAffiliations('Zusatz');
checkTemperature('Temperatur');
checkFlight('Strecke');
checkDuration('Wie lange?');
checkExtent('Alter','Gewicht');
checkAges('Klammerangabe');
checkReportFrames('Berichtsort','Thema','Wann?','Wo?');
checkShares('Aus welcher Gruppe?');
checkContinuations('Die vorherige Aussage','Bezug auf die ganze Aussage','Folge','Relativsatz zu');
checkStateContent('Wie tritt die Person auf?','Wie fühlt sich die Person?','Inhalt zu „überzeugt“');
checkSerialLabel('Kennzeichnung');
checkCorrelates('Frage zu „darauf“','Inhalt zu „damit“','Was ist im Gang?','Was ist möglich?');
checkNominalContent('Inhalt von');
checkSettings('Wann?','Darunter','Beispiel');
checkDinner('Wann?');
function checkState(label){
 const m=data.get(proverb)[0],map=model(proverb);
 const stay=map.cards.find(c=>c.v.name==='_bleiben_v_sein_rel');
 const contents=stay.cols.filter(c=>c.kind==='clause');
 assert.equal(contents.length,1);
 const [node]=contents;
 assert.equal(node.label,label);
 assert.equal(node.text,'dumm');
 assert.equal(node.id,stay.v.ARG2);
 assert.equal(m.scope.get(node.id),stay.v.ARG1);
 assert.ok(app.meaningEvidence(node,m).includes(node.id+' qeq '+stay.v.ARG1));
 assert.equal(node.destinations[0].links.filter(link=>link.to===stay).length,1);
}
checkState('Was bleibt bestehen?');
assert.deepEqual(Array.from(model(judge).cards[0].cols,n=>n.text),['nichts','zu schwer','Dem Ingenieur']);
const perspective=model(judge).cards[0].cols[2];
assert.equal(perspective.label,'Perspektive');
assert.equal(perspective.proof[0].ARG0,perspective.proof[1].ARG2);
assert.equal(perspective.proof[1].ARG1,perspective.proof[2].ARG0);
assert.equal(model('Das ist mir gut genug.').cards[0].action.text,'gut genug');
assert.equal(model(personal).cards[0].cols[2].text,'mir');
assert.ok(!model(plainDegree).items.some(n=>n.label==='Perspektive'));
function checkRequested(sentence,expected){
 assert.ok(data.get(sentence).length,sentence);
 for(const m of data.get(sentence)){
  const map=app.meaningMap(m);
  const actions=Array.from(map.items.filter(n=>n.proof[0].name==='unspec_loc_rel'&&['Gesucht','Requested'].includes(n.label)));
  assert.deepEqual(actions.map(a=>a.text).sort(),expected.slice().sort(),sentence);
  for(const action of actions){
   assert.ok(action.tip.includes(({Zeitpunkt:'Wann',Ort:'Wo',Time:'When',Location:'Where'})[action.text]));
   assert.ok(map.ledger.some(n=>n.label.startsWith(action.text+' ')));
  }
 }
}
function checkQuestions(label,column){
 for(const row of sequences){
  const map=model(row[0]);
  assert.equal(map.forceKind,'ques',row[0]);
  assert.equal(map.cards.length,1,row[0]);
  const asked=map.cards[0].action.children.filter(n=>n.label===label);
  assert.deepEqual(Array.from(asked,n=>n.text),row[column],row[0]);
  if(row[1].length===2){
   assert.match(asked.at(-1).tip,column===1?/mitverstanden/:/understood/);
   assert.ok(asked.at(-1).proof.some(r=>r.name==='_und_coord_rel'));
  }
 }
 for(const row of requests){
  const [sentence]=row;
  const readings=data.get(sentence).filter(m=>m.rels.some(r=>r.name==='wh_q_rel'));
  assert.ok(readings.length,sentence);
  for(const m of readings){
   const requested=app.meaningMap(m).items.filter(n=>n.label===label);
   assert.deepEqual(Array.from(requested,n=>n.text),[row[column]],sentence);
   assert.ok(requested[0].proof.some(r=>r.name==='wh_q_rel'));
  }
 }
}
checkQuestions('Gesucht',1);
assert.ok(model('Was sieht er?').items.some(n=>n.text==='Was'));
assert.ok(data.get('Wie viele Männer schlafen?').some(m=>app.meaningMap(m).items.some(n=>n.text==='Menge')));
checkRequested(when,['Zeitpunkt']);
checkRequested(whereYesterday,['Ort']);
checkRequested(both,['Zeitpunkt','Ort']);
assert.match(model(appointment).heading,/Zeitpunkt/);
const comparison=(s,label)=>model(s).cards[0].action.children.filter(n=>n.label===label);
assert.equal(comparison(like,'Vergleich')[0].text,'wie ein Kind');
assert.equal(comparison(faster,'Vergleich').length,1);
assert.equal(comparison(faster,'Vergleich')[0].text,'schneller als der Mann');
assert.ok(comparison(faster,'Vergleich')[0].proof.some(r=>r.name==='comp_rel'));
assert.ok(comparison(faster,'Vergleich')[0].proof.some(r=>r.name==='_als_p_sel_rel'));
assert.equal(comparison(taller,'Vergleich')[0].text,'als du');
assert.equal(comparison(bare,'Vergleich').length,0);
const periodReading=data.get(comparedPeriod).find(m=>m.rels.some(r=>r.name==='comparison_event_rel'));
assert.ok(app.meaningMap(periodReading).cards[0].action.children.some(n=>
 n.label==='Vergleich'&&n.text==='langsamer als letzten Monat'));
assert.equal(comparison(projectedSpeed,'Vergleich')[0]?.text,'als erwartet');
assert.equal(comparison(comparedAmount,'Vergleich')[0]?.text,'mehr als vor zwei Jahren');
for(const [sentence,standard] of [[comparedPP,'vor einem Jahr'],[comparedTime,'gestern']]){
 const [node]=comparison(sentence,'Vergleich');
 assert.equal(node?.text,'schneller als '+standard);
 assert.ok(node.proof.some(r=>r.name==='comparison_event_rel'));
}
const columns=s=>Array.from(model(s).cards[0].cols,n=>n.text);
function checkAsking(en){
 for(const text of [askPassive,askWh]){
  const card=model(text).cards[0];
  assert.equal(card.cols.at(-1).text,'Was');
  assert.equal(card.cols.at(-1).label,en?'What was asked':'Frageinhalt');
  assert.ok(card.cols.at(-1).proof.some(r=>r.name==='wh_q_rel'));
 }
 const passiveCols=model(askPassive).cards[0].cols;
 assert.equal(passiveCols[0].text,en?'Unspecified':'Offen');
 assert.equal(passiveCols[2].text,'ich');
 const topics=data.get(askTopic).map(m=>app.meaningMap(m).cards[0]);
 assert.equal(topics.length,2);
 const topic=topics.find(c=>c.v.ARG3).cols.at(-1);
 const extra=topics.find(c=>!c.v.ARG3).action.children[0];
 assert.equal(topic.label,en?'Question topic':'Fragethema');
 assert.equal(extra.label,en?'Optional modifier':'Freie Angabe');
 assert.equal(topic.text,'nach dem Weg');
 assert.equal(extra.text,topic.text);
 assert.ok(topic.proof.some(r=>r.name==='_nach_p_sel_rel'));
 assert.ok(extra.proof.some(r=>r.name==='_nach_p_rel'));
 for(const s of [ask,askWh]){
  assert.deepEqual(Array.from(model(s).cards[0].cols.slice(2),n=>n.label),
   en?['Who was asked','What was asked']:['Befragte Person','Frageinhalt']);
 }
 assert.deepEqual(columns(ask),['Er','fragte','mich','etwas']);
 assert.deepEqual(Array.from(model(askRel).cards,c=>Array.from(c.cols,n=>n.text)),
  [['Der Mann','sah','mich'],['Der Mann','fragte','mich']]);
}
checkAsking(false);
function checkSilentHeads(en){
 const share=model(fraction).cards[0].cols[0];
 assert.ok(share.children.some(c=>c.label===(en?'Share of what?':'Anteil wovon?')&&c.text==='der Stimmen'));
 const subject=model(member).cards[0].cols[0];
 assert.equal(subject.text,'Einer');
 assert.ok(subject.children.some(c=>c.label===(en?'Which group?':'Aus welcher Gruppe?')&&c.text==='der Männer'));
 const number=[];
 for(const reading of data.get(mixed)){
  const {cards}=app.meaningMap(reading);
  assert.deepEqual(Array.from(cards,c=>Array.from(c.cols,x=>x.text)),[['Er','getrunken','roten'],['sie','getrunken','weissen']]);
  assert.ok(cards.every(c=>c.features.includes('perfect')));
  assert.ok(cards.every(c=>c.action.label===(en?'Shared verb':'Gemeinsames Verb')));
  assert.notEqual(cards[0].v.ARG0,cards[1].v.ARG0);
  number.push(cards[1].cols[0].label.split(' · ').at(-1));
 }
 assert.deepEqual(number.sort(),en?['Plural','Singular']:['Einzahl','Mehrzahl']);
 for(const reading of data.get(finalGap)){
  const {cards}=app.meaningMap(reading);
  assert.equal(cards[0].cols[2].text,'füttert · Karl → den Kater · Heinz → den Hund');
  assert.deepEqual(Array.from(cards.slice(1),c=>Array.from(c.cols,x=>x.text)),
   [['Karl','füttert','den Kater'],['Heinz','füttern','den Hund']]);
  assert.equal(cards[2].action.label,en?'Understood':'Mitverstanden');
 }
 const implicit=model(gap).cards[1].action;
 assert.equal(implicit.label,en?'Understood':'Mitverstanden');
 assert.equal(implicit.text,'trinken');
 const pair=data.get(sharedObj).map(m=>app.meaningMap(m).cards).find(cs=>cs[0].v.ARG2&&cs[0].v.ARG2===cs[1].v.ARG2);
 assert.deepEqual(Array.from(pair,c=>c.cols[2].text),['das Buch','das Buch']);
 const names=en?['Adjective without a noun','With what result?']:['Adjektiv ohne Nomen','Mit welchem Ergebnis?'];
 const map=model(colors);
 assert.deepEqual(Array.from(map.cards,c=>Array.from(c.cols,x=>x.text)),[['Er','trinkt','roten'],['sie','trinkt','weissen']]);
 assert.deepEqual(Array.from(map.ledger.filter(x=>x.label===names[0]),x=>x.text),['roten','weissen']);
 for(const [i,card] of map.cards.entries()){
  const obj=card.cols[2];
  assert.ok(obj.proof.some(x=>x.name==='abstr_nom_rel'));
  assert.ok(obj.proof.some(x=>x.name===(i?'_weiß_a_rel':'_rot_a_rel')&&x.ARG1===obj.id));
  assert.match(obj.tip,en?/adjective/i:/Adjektiv/);
 }
 assert.doesNotMatch(app.meaningDiagram(map),/Nebensatz|subordinate clause|Wein/i);
 assert.equal(model(withNoun).cards[0].cols[2].text,'roten Wein');
 assert.equal(model(withNoun).cards[1].cols[2].text,'weißen');
 assert.deepEqual(columns(nominal),['Er','kauft','Neues']);
 assert.equal(model(result).cards[0].cols[2].label,names[1]);
 assert.equal(model(result).cards[1].cols[0].text,'den Hund');
 assert.equal(model(result).cards[1].action.text,'müde');
 assert.equal(data.get(runner).length,1);
 assert.deepEqual(columns(runner),['Peter','lief']);
 assert.equal(model(runner).cards[0].action.children[0].text,'schneller');
}
checkSilentHeads(false);
const pp=(s,i)=>model(s,i).items.find(n=>n.attachment);
assert.ok(model(aside).items.some(n=>n.label==='Eingeschobene Frage zu'));
assert.equal(model(aside).cards[1].action.text,'kommt');
assert.ok(model(title).items.some(n=>n.label==='Titel von'));
assert.equal(data.get(long).length,22);
assert.equal(data.get(binoculars).length,2);
assert.equal(pp(binoculars,0).attachment.target,'sieht');
assert.equal(pp(binoculars,1).attachment.target,'die Frau');
assert.match(pp(binoculars,0).tip,/Womit sieht der Mann die Frau\?/);
assert.match(pp(binoculars,1).tip,/die Frau mit dem Fernglas/);
assert.equal(data.get(garden).length,1);
assert.deepEqual(columns(garden),['Die Kinder','spielen']);
assert.equal(pp(garden).text,'im Garten');
assert.deepEqual(columns(sleep),['Der Hund','schläft']);
assert.deepEqual(columns(fronted),['der Mann','sieht','Die Frau']);
assert.deepEqual(columns(together),['Der Mann und die Frau','schlafen']);
assert.deepEqual(columns(passive),['Die Frau','gesehen','vom Mann']);
assert.equal(model(dative).items.find(n=>n.text==='dem Kind').label,'Wem?');
assert.equal(model(negative).cards[0].action.children[0].kind,'negative');
assert.equal(model(where).force,'Frage');
const badges=html=>Array.from(html.matchAll(/data-badge="(\w+)"[^>]*><svg aria-hidden="true".*?<\/svg>([^<]+)</g),
  ([,kind,label])=>[kind,label]);
for(const [sentence,expected] of Object.entries(moods)){
 const readings=data.get(sentence);
 assert.ok(readings.length,sentence);
 for(const m of readings){
  const map=app.meaningMap(m);
  assert.deepEqual(Array.from(map.cards,c=>c.features.join(' ')),expected,sentence);
  const labels=badges(app.meaningTitle(map)+app.meaningDiagram(map)).filter(([key])=>key.startsWith('subj'));
  const wanted=expected.join(' ').split(' ').filter(key=>key.startsWith('subj'));
  assert.deepEqual(labels,wanted.map(key=>[key,key==='subj1'?'Konjunktiv I':'Konjunktiv II']),sentence);
  for(const {v,features} of map.cards){
   const html=app.meaningRelation(v,m);
   assert.equal(html.includes('Konjunktiv'),features.some(key=>key.startsWith('subj')),sentence);
  }
 }
}
assert.deepEqual(Array.from(app.subjunctiveFeatures('TENSE: pres MOOD: indicative+subjunctive')),[]);
assert.deepEqual(Array.from(app.subjunctiveFeatures('MOOD: subjunctive')),['subjunctive']);
assert.deepEqual(badges(app.meaningTitle(model(passive))),
  [['prop','Aussage'],['passive','Passiv'],['present','Gegenwart']]);
assert.deepEqual(data.get(future).map((_,i)=>pp(future,i).attachment.target).sort(),['die Frau','sehen']);
for(const m of data.get(future))assert.deepEqual(badges(app.meaningTitle(app.meaningMap(m))),
  [['ques','Frage'],['future','Zukunft']]);
assert.equal(data.get(passivePerfect).length,7);
const passiveMaps=data.get(passivePerfect).map(m=>app.meaningMap(m));
assert.equal(passiveMaps.filter(m=>m.cards[0].cols.some(c=>c.text==='von der Frau')).length,2);
for(const m of passiveMaps)assert.deepEqual(badges(app.meaningTitle(m)),
  [['ques','Frage'],['passive','Passiv'],['futurePerfect','Futur II']]);
assert.deepEqual(badges(app.meaningTitle(model(futurePerfect))),[['prop','Aussage'],['futurePerfect','Futur II']]);
for(const sentence of [pluperfect,pastArrival]){
 assert.deepEqual(badges(app.meaningTitle(model(sentence))),[['prop','Aussage'],['pastPerfect','Plusquamperfekt']]);
}
assert.deepEqual(badges(app.meaningTitle(model(presentPerfect))),[['prop','Aussage'],['perfect','Perfekt']]);
assert.deepEqual(badges(app.meaningDiagram(model(earlier))),[['present','Gegenwart'],['pastPerfect','Plusquamperfekt']]);
assert.match(app.typeHint('fut'),/Zukunft/);
assert.deepEqual(badges(app.meaningTitle(model(where)))[0],['ques','Frage']);
assert.deepEqual(badges(app.meaningDiagram(model(passive))),[]);
// In a complex sentence, each predicate owns its tense.
assert.deepEqual(badges(app.meaningTitle(model(believe))),[['prop','Aussage']]);
assert.deepEqual(badges(app.meaningDiagram(model(believe))),
  [['present','Gegenwart'],['present','Gegenwart']]);
assert.equal(model(believe).cards[1].action.children[0].text,'morgen');
assert.equal(model(tag).confirmation.text,'nicht wahr?');
assert.equal(pp(tag).attachment.target,'sieht');
// Recompute coverage from the live output instead of checking only the
// number of readings. Every predicate and scope edge needs a clickable proof.
function verifyCoverage(m){
 const map=app.meaningMap(m);
 const html=app.meaningDiagram(map);
 const buttons=[...html.matchAll(/data-item="(\d+)"/g)].map(match=>+match[1]);
 assert.equal(new Set(buttons).size,buttons.length);
 assert.equal(buttons.length,map.items.length);
 assert.ok(map.heading);
 assert.equal(map.ledger.length,m.rels.length+m.scope.size);
 for(const [i,r] of m.rels.entries())assert.equal(map.ledger[i].proof[0],r);
 for(const h of m.scope.keys())assert.ok(map.ledger.some(n=>n.kind==='scope'&&n.id===h));
 for(const n of map.items){
  assert.ok(n.text&&n.tip&&n.proof.length,n.label);
  assert.ok(n.proof.every(r=>m.rels.includes(r)));
  assert.ok(!n.text.includes('undefined')&&!n.tip.includes('undefined'));
 }
}
for(const readings of data.values())for(const m of readings)verifyCoverage(m);
assert.deepEqual(badges(app.meaningTitle(model(surprise))),[['surprise','Überraschung']]);
assert.match(model(surprise).heading,/gerechnet/);
assert.equal(model(surprise).cards[0].action.text,'sieh … an');
assert.equal(model(surprise).cards[0].cols[0].text,'einer');
assert.equal(model(surprise).cards[0].action.children.length,2);
assert.equal(model(exclaim).cards[0].cols.length,1);
assert.deepEqual(columns(command),['du','Sieh … an','ihn']);
assert.equal(model(command).force,'Aufforderung');
assert.equal(model(address).cards[0].cols[0].label,'Wer soll handeln?');
assert.match(model(sleep).heading,/Hund/);
assert.match(model(tag).heading,/bestätigt/);
assert.match(model(where).heading,/Ort/);
assert.match(model(negative).heading,/verneint/);
assert.match(model(believe).heading,/Satzteile/);
assert.match(model(binoculars).heading,/mit dem Fernglas/);
assert.equal(model(long).cards[0].cols.find(n=>n.text==='mir').label,'Wem?');
assert.ok(model(long).cards.some(c=>c.links.some(n=>n.label==='Relativsatz zu'&&n.text==='Der Mann')));
// The long example now identifies the agent of treffen. Exercise the
// open-agent comparison with a genuine result state and a perfect.
const stateRank=data.get(windowState).findIndex((_,i)=>model(windowState,i).items.some(n=>n.kind==='open'));
assert.ok(stateRank>=0);
const openSlot=model(windowState,stateRank).items.find(n=>n.kind==='open');
app.rows=data.get(windowState).map((m,i)=>({mrs:'',group:i+1}));
app.groups=new Map(app.rows.map((r,i)=>[r.group,{members:[i]}]));
app.comparing=false;
app.readings=data.get(windowState);
vm.runInContext('rows.forEach((r,i)=>meaningCache.set(r,readings[i]))',app);
assert.equal(app.alternativeReading(openSlot,app.rows[stateRank]).other.text,'Er');
assert.ok(model(long).items.some(n=>n.label==='Wessen?'));

// Use an unrelated vocabulary and different statement types. Do not
// couple the assertions to a particular rank of an ambiguous attachment.
const nested='Er sagt, dass sie glaubt, dass er kommt.';
const reason='Der Hund schläft, weil er müde ist.';
const conditional='Wenn er kommt, schläft sie.';
const shared='Sie verspricht ihm, zu kommen.';
const coordinated='Ich hoffe, dass er kommt und dass sie bleibt.';
const deep='Die Frau sieht den Mann mit dem Hund im Garten.';
const scoped='Ich glaube, dass der Mann nicht kommt.';
const adjunct='Die Frau wartet auf den Bus.';
const genitive='Der Hund des Mannes schläft.';
const together2='Der Mann sieht die Frau und grüßt sie.';
const person='Wer schläft?';
const chain='Er kann nicht kommen.';
const other='Er öffnet die Tür mit dem Schlüssel.';
const varied=[nested,reason,conditional,shared,coordinated,deep,scoped,adjunct,genitive,together2,person,chain,other];
for(const s of varied)data.set(s,[]);
parseBatch(varied);
for(const s of varied){
 assert.ok(data.get(s).length,s);
 for(const m of data.get(s))verifyCoverage(m);
}
assert.equal(model(nested).cards[2].parent.v.lemma,'glauben');
assert.equal(model(nested).cards[1].parent.v.lemma,'sagen');
assert.ok(model(reason).cards.some(c=>c.v.lemma==='müde'&&c.links.some(l=>l.label.includes('Grund'))));
assert.ok(model(conditional).cards.some(c=>c.v.lemma==='kommen'&&c.parent?.v.lemma==='schlafen'));
assert.equal(model(shared).cards[0].cols[0].id,model(shared).cards[1].cols[0].id);
assert.equal(model(coordinated).cards[0].cols.find(c=>c.destinations).destinations.length,2);
assert.ok(data.get(deep).some(m=>app.meaningMap(m).items.some(n=>n.text==='mit dem Hund'&&n.children.some(c=>c.text==='im Garten'))));
assert.ok(model(scoped).cards[1].action.children.some(c=>c.kind==='negative'));
assert.equal(model(scoped).cards[1].parent.v.lemma,'glauben');
assert.ok(model(adjunct).items.some(n=>n.text==='auf den Bus'));
assert.ok(model(genitive).items.some(n=>n.text==='des Mannes'));
assert.ok(model(together2).cards[1].links.length);
assert.equal(model(person).cards[0].cols[0].text,'Wer');
assert.equal(model(chain).cards[1].parent.v.lemma,'können');
assert.match(model(other).heading,/Schlüssel/);

// Change variable names and the order of the MRS list. Unknown predicates
// must remain accessible, including their links to known entities.
const first=out.split('\n').find(s=>s.startsWith('[ LTOP:'));
const changed=app.readMeaning(first.replace(/\b([hex])(\d+)\b/g,(_,k,n)=>k+(+n+700)),sleep);
changed.rels.reverse();
verifyCoverage(changed);
assert.deepEqual(Array.from(app.meaningMap(changed).cards[0].cols,n=>n.text),columns(sleep));
const strange=app.readMeaning('[ LTOP: h0 INDEX: e31 [ e SF: prop ] RELS: < [ "_mond_n_rel"<0:4> LBL: h4 ARG0: x23 ] [ "unknown_relation"<5:12> LBL: h42 ARG0: e31 ARG1: x23 ] > HCONS: < h0 qeq h42 > ]','Mond glitzert');
const estimated=app.readMeaning(first.replace(/"_schlafen_v_[^"]+"/,'"_schläft/VVFIN_u_unknown_rel"'),sleep);
assert.ok(app.meaningMap(estimated).cards[0].action.tip.includes('geschätzt'));
verifyCoverage(strange);
assert.ok(app.meaningMap(strange).ledger[1].text.includes('Mond'));
assert.equal(app.meaningMap(strange).heading,'Bedeutung und Bezüge');

vm.runInContext("language='en'",app);
checkState('What stays the same?');
checkReports('Source','Understood');
checkCalendar('When?');
checkShopping('Amount','Of what?');
checkAffiliations('Additional detail');
checkTemperature('Temperature');
checkFlight('Distance');
checkDuration('How long?');
checkExtent('Age','Weight');
checkAges('Parenthetical number');
checkReportFrames('Dateline','Topic','When?','Where?');
checkShares('Which group?');
checkContinuations('The preceding statement','About the whole statement','Consequence','Relative clause about');
checkStateContent('How do they come across?','How do they feel?','Content linked to “überzeugt”');
checkSerialLabel('Identifier');
checkCorrelates('Question linked to “darauf”','Content linked to “damit”','What is in progress?','What can they do?');
checkNominalContent('Content of');
checkSettings('When?','Among them','Example');
checkDinner('When?');
assert.equal(model(judge).cards[0].cols[2].label,'Perspective');
checkAsking(true);
checkSilentHeads(true);
assert.equal(comparison(like,'Comparison')[0].text,'wie ein Kind');
assert.equal(comparison(faster,'Comparison')[0].text,'schneller als der Mann');
assert.equal(model(surprise).force,'Surprise');
assert.equal(model(command).force,'Command');
assert.equal(model(exclaim).cards[0].action.label,'Idiom');
assert.match(model(tag).heading,/confirmed/);
assert.match(model(where).heading,/location/);
checkQuestions('Requested',2);
checkRequested(when,['Time']);
checkRequested(whereYesterday,['Location']);
checkRequested(both,['Time','Location']);
assert.match(model(appointment).heading,/time/);
assert.match(model(nested).heading,/parts/);
assert.equal(model(tag).force,'Tag question');
assert.match(app.meaningTitle(model('Er komme.')),/Subjunctive I</);
assert.match(app.meaningTitle(model('Er käme.')),/Subjunctive II</);
assert.deepEqual(badges(app.meaningTitle(model(future))),[['ques','Question'],['future','Future']]);
assert.deepEqual(badges(app.meaningTitle(model(pluperfect))),[['prop','Statement'],['pastPerfect','Past perfect']]);
assert.match(app.typeHint('fut'),/Future/);
assert.deepEqual(badges(app.meaningTitle(model(tag))),[['tag','Tag question'],['present','Present']]);
assert.equal(model(dative).items.find(n=>n.text==='dem Kind').label,'To whom?');
assert.match(pp(binoculars,0).tip,/instrument/);
assert.match(app.english('Die MRS-Ausgaben unterscheiden sich. Baustein anklicken, um seine Rolle zu verstehen.'),/differ\. Select a block/);
console.log('Verified '+[...data.values()].flat().length+' readings across '+data.size+' inputs.');
