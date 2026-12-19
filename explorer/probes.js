'use strict';
// All transformations start from one schoolModel reading. These are
// hypotheses: a surface form alone never counts as a successful test.
const probeNames={
 question:['Frageprobe','Question'],move:['Verschiebeprobe','Movement'],
 replace:['Ersatzprobe','Substitution'],omit:['Weglassprobe','Omission'],
 passive:['Passivprobe','Passive']
};
const probeRoles=new Set(['subject','acc','dat','gen','prep','pred','time','duration','location','goal','direction','source','reason','manner','adverb','agent','placeComplement','objectClause','subjectClause','causeClause','temporalClause','modifierClause','condition','purposeClause','concessiveClause','infinitive']);
const probeText=s=>s.replace(/[.,?!]+$/u,'').trim();
const probeUpper=s=>s.charAt(0).toUpperCase()+s.slice(1);
function probeLower(u){
 const text=probeText(u.text),first=schoolWords(u.n)[0];
 // Only undo sentence-initial capitalization on movable function words,
 // pronouns and modifiers. Preserve proper names and bare nouns.
 if(first&&/^(Nomen|Noun|Eigenname|Proper name)$/.test(first.type)||u.rels.some(r=>r.name==='named_rel'&&r.word===first?.word))return text;
 return text.charAt(0).toLowerCase()+text.slice(1);
}
function probeFeatures(u,m){
 const heads=u.rels.filter(r=>r.pos==='n'||r.name==='named_rel');
 const id=u.rels.find(r=>r.pos==='q'&&heads.some(n=>n.ARG0===r.ARG0))?.ARG0||heads[0]?.ARG0;
 const props=m.props.get(id)||'';
 const gender=props.match(/\bGEND: ([mfn])\b/)?.[1];
 return {plural:/\bNUM: pl\b/.test(props)||/-pl\b/.test(u.n.label),gender};
}
function probeReplacement(u,m){
 const {plural,gender}=probeFeatures(u,m);
 const index=plural?3:['m','f','n'].indexOf(gender);
 const pronouns={subject:['er','sie','es','sie'],acc:['ihn','sie','es','sie'],dat:['ihm','ihr','ihm','ihnen']};
 if(pronouns[u.role]){
  if(u.rels.some(r=>r.lemma==='pron'))return;
  return pronouns[u.role][index];
 }
 const question=schoolQuestion(u);
 if(u.role==='prep'&&/^Wo\w+\?$/.test(question))return 'da'+question.slice(2,-1);
 return {time:'dann',location:'dort',placeComplement:'dort',goal:'dorthin',direction:'dorthin',source:'von dort',
  reason:'deshalb',causeClause:'deshalb',temporalClause:'dann',manner:'so',pred:'so',objectClause:'das',subjectClause:'das'}[u.role];
}
function probeQuestion(u,humans){
 const human=schoolWords(u.n).some(x=>humans.includes(x.span))||u.rels.some(r=>r.name==='named_rel'||/^(mann|frau|kind|junge|mädchen|mensch|peter|maria|lehrer|schüler|vater|mutter|freund|person|hund|katze)$/i.test(r.lemma));
 if(['subject','acc'].includes(u.role)){
  const who=human||/^(ich|du|wir|ihr|er|sie|mich|dich|ihn|uns|euch)$/i.test(probeText(u.text));
  return who?(u.role==='subject'?'Wer':'Wen'):'Was';
 }
 if(u.role==='objectClause'||u.role==='subjectClause')return 'Was';
 if(u.role==='agent')return 'Von wem';
 const q=schoolQuestion(u).replace(/\?$/,'');
 return q.split(' oder ')[0];
}
function probeParticiple(lemma){
 const forms={geben:'gegeben',sehen:'gesehen',lesen:'gelesen',helfen:'geholfen',nehmen:'genommen',werfen:'geworfen',
  essen:'gegessen',trinken:'getrunken',schreiben:'geschrieben',bringen:'gebracht',finden:'gefunden',sprechen:'gesprochen',
  fahren:'gefahren',tragen:'getragen',schlagen:'geschlagen',schließen:'geschlossen',schliessen:'geschlossen',
  rufen:'gerufen',kaufen:'gekauft',öffnen:'geöffnet',lassen:'gelassen',halten:'gehalten',ziehen:'gezogen',
  gewinnen:'gewonnen',verlieren:'verloren',verstehen:'verstanden',treffen:'getroffen',empfehlen:'empfohlen'};
 if(forms[lemma])return forms[lemma];
 if(!/^[a-zäöüß]+en$/.test(lemma))return;
 const stem=lemma.slice(0,-2);
 return (/^(be|emp|ent|er|ver|zer|miss)|ier$/.test(stem)?'':'ge')+stem+(/[dt]$/.test(stem)?'et':'t');
}
function probeCase(text,toDat,plural=false){
 const [first,...rest]=text.split(' ');
 if(toDat&&plural){
  if(text==='sie')return 'ihnen';
  if(first==='die'&&rest.length===1)return 'den '+rest[0]+(/[ns]$/.test(rest[0])?'':'n');
  return;
 }
 const forms=toDat?{der:'dem',die:'der',das:'dem',ein:'einem',eine:'einer',ich:'mir',du:'dir',er:'ihm',sie:'ihr',es:'ihm',wir:'uns',ihr:'euch'}:
  {den:'der',einen:'ein',diesen:'dieser',keinen:'kein',mich:'ich',dich:'du',ihn:'er',uns:'wir',euch:'ihr'};
 return [forms[first]||first,...rest].join(' ');
}
function probePlans(part,u,m,humans=[]){
 const plans={};
 if(!probeRoles.has(u.role))return plans;
 const rows=fieldRows(part),row=rows.find(r=>r.group.includes(u));
 if(rows.length!==1||!row?.fields)return plans;
 const f=row.fields,units=part.units;
 const from=Object.keys(f).find(k=>f[k].includes(u));
 const yesNo=row.type==='v1'&&units.at(-1).text.endsWith('?');
 const main=part.depth===0&&(yesNo||row.type==='v2'&&f.pre.length===1)&&!f.before&&!f.outside;
 const finite=f.left?.[0],pre=f.pre?.[0];
 const verbs=units.filter(x=>x.role==='verb').flatMap(x=>x.rels.filter(r=>r.pos==='v'));
 const predicates=verbs.map(v=>v.name).sort();
 const phrase=x=>x===units[0]?probeLower(x):probeText(x.text);
 const item=(x,text=phrase(x),role=x.role)=>({text,role,focus:x===u});
 const ordinary=x=>item(x);
 const tail=units.at(-1).text.match(/[.!?]$/)?.[0]||'.';
 const middle=units.filter(x=>x!==finite&&x!==u);
 const promoted=middle.find(x=>x.role==='subject')||middle.find(x=>['time','location','dat','acc','manner'].includes(x.role));
 function add(kind,items,mark=tail){
  if(!items.length||items.some(x=>!x.text))return;
  const clause=x=>x.role.endsWith('Clause')&&x.text.includes(' ');
  const chunks=items.map((it,i)=>({...it,text:(i?it.text:probeUpper(it.text))+
   (i===items.length-1?mark:clause(items[i+1])||clause(it)?',':'')}));
  const sentence=chunks.map(x=>x.text).join(' ');
  if(sentence.length>320||sentence===m.chars.join(''))return;
  plans[kind]={kind,sentence,chunks,predicates,role:u.role,source:u.text,from,questionSource:yesNo};
 }
 // For embedded constituents, replace exactly the selected span
 // and parse the entire surrounding sentence in its original context.
 const substitute=probeReplacement(u,m);
 if(part.depth){
  const leaves=schoolWords(u.n),a=leaves[0]?.span?.match(/^<(\d+):/),b=leaves.at(-1)?.span?.match(/:(\d+)>$/);
  if(!a||!b||!substitute||substitute===phrase(u))return plans;
  const prefix=m.chars.slice(0,+a[1]).join(''),suffix=m.chars.slice(+b[1]).join('');
  const replacement=(prefix?substitute:probeUpper(substitute))+(u.text.match(/[,.!?]+$/)?.[0]||'');
  const sentence=prefix+replacement+suffix;
  if(sentence.length<=320&&sentence!==m.chars.join(''))plans.replace={kind:'replace',sentence,predicates,role:u.role,source:u.text,
   chunks:[{text:prefix},{text:replacement,focus:true,role:u.role},{text:suffix}],embedded:true,offset:+a[1]};
  return plans;
 }
 if(!main||units.some(x=>['punctuation','supplement','speech','join','relative','tag'].includes(x.role)))return plans;
 const rest=middle.map(ordinary);
 const q=probeQuestion(u,humans);
 if(q&&(tail!=='?'||yesNo)){
  let verb=phrase(finite);
  if(u.role==='subject'&&(probeFeatures(u,m).plural||/^(ich|du|ihr|wir)$/i.test(phrase(u)))){
   const singular={sind:'ist',bin:'ist',bist:'ist',seid:'ist',haben:'hat',habe:'hat',hast:'hat',werden:'wird',lesen:'liest',geben:'gibt',sehen:'sieht',schlafen:'schläft',helfen:'hilft',fahren:'fährt',laufen:'läuft',waren:'war'};
   const irregular={helfen:'hilft',geben:'gibt',nehmen:'nimmt',lesen:'liest',sehen:'sieht',essen:'isst',sprechen:'spricht',schlafen:'schläft',fahren:'fährt',laufen:'läuft',werfen:'wirft',tragen:'trägt'};
   verb=singular[verb]||irregular[verbs[0]?.lemma]||verb.replace(/(en|st|e)$/,'t');
  }
  add('question',[item(u,q),item(finite,verb),...rest],'?');
 }
 if(yesNo)add('move',[item(u),item(finite),...rest],'.');
 else if(pre!==u)add('move',[item(u),item(finite),...rest]);
 else if(promoted)add('move',[item(promoted),item(finite),item(u),...middle.filter(x=>x!==promoted).map(ordinary)]);
 if(substitute&&substitute!==phrase(u)){
  const replacement=item(u,substitute);
  if(u.role==='acc'&&u!==pre){
   const seq=units.filter(x=>x!==u).map(ordinary);
   const pos=(yesNo?1:2)+(seq[yesNo?1:2]?.role==='subject'?1:0);
   seq.splice(pos,0,replacement);add('replace',seq);
  }else add('replace',units.map(x=>x===u?replacement:item(x)));
 }
 if(pre!==u)add('omit',units.filter(x=>x!==u).map(ordinary));
 else if(promoted)add('omit',[item(promoted),item(finite),...middle.filter(x=>x!==promoted).map(ordinary)]);
 else if(u.role==='subject')add('omit',rest.length?[item(finite),...rest]:[item(finite)]);
 const subject=units.find(x=>x.role==='subject'),acc=units.find(x=>x.role==='acc');
 const event=verbs[0],props=m.props.get(event?.ARG0)||'';
 const perfect=/PERF: \+/.test(props)&&f.right?.length===1&&f.right[0].role==='verb';
 if(units.filter(x=>x.role==='acc').length>1||!subject||!['subject','acc','dat'].includes(u.role)||verbs.length!==1||(f.right&&!perfect)||f.post||
    !/\bTENSE: (pres|past|pst)\b/.test(props)||/MOOD: subjunctive|--PSV: apsv/.test(props)||tail==='?')return plans;
 const pp=perfect?phrase(f.right[0]):probeParticiple(event.lemma);
 if(!pp||(!acc&&u.role!=='dat'))return plans;
 const plural=acc&&probeFeatures(acc,m).plural;
 const present=/TENSE: pres/.test(props);
 const aux=perfect?(present?(plural?'sind':'ist'):(plural?'waren':'war')):
  present?(plural?'werden':'wird'):(plural?'wurden':'wurde');
 const patient=acc&&item(acc,probeCase(phrase(acc),false),'subject');
 const front=u.role==='dat'?item(u):patient;
 const others=units.filter(x=>![subject,acc,finite,u].includes(x)&&!f.right?.includes(x)).map(ordinary);
 if(u.role==='subject'){
  const agent=probeCase(phrase(subject),true,probeFeatures(subject,m).plural);
  if(!agent)return plans;
  others.push(item(subject,('von '+agent).replace(/^von dem /,'vom '),'agent'));
 }
 add('passive',[front,item(finite,aux),...(front!==patient&&patient?[patient]:[]),...others,item(finite,pp),...(perfect?[item(finite,'worden')]:[])]);
 return plans;
}

// Match by position and function, not just by a repeated word or the
// first ACE rank. Keep a change of predicate visible after omission.
function checkProbe(plan,analyses){
 const {sentence,chunks,predicates,kind}=plan;
 const focus=chunks.findIndex(x=>x.focus);
 let changed=false;
 for(const [index,r] of analyses.entries()){
  const m=readMeaning(r.mrs,sentence);
  const parts=schoolModel(r.tree,m);
  for(const p of plan.embedded?parts.slice(1):parts.slice(0,1)){
   const units=p.units;
   if(plan.embedded){
    if(!units.some(x=>x.role===plan.role&&probeText(x.text)===probeText(chunks[focus].text)&&
       schoolWords(x.n)[0]?.span?.startsWith('<'+plan.offset+':')))continue;
   }else{
    if(units.length!==chunks.length||!units.every((x,i)=>probeText(x.text)===probeText(chunks[i].text)&&
       (x.role===chunks[i].role||(i===focus&&kind==='question'&&
        ({objectClause:'acc',subjectClause:'subject'})[plan.role]===x.role))))continue;
   }
   const verbs=units.filter(x=>x.role==='verb').flatMap(x=>x.rels.filter(r=>r.pos==='v'));
   if(kind==='passive'&&!verbs.some(v=>m.rels.some(r=>r.name==='parg_d_rel'&&r.ARG1===v.ARG0)))continue;
   const actual=verbs.map(v=>v.name).sort();
   if(predicates.join('|')!==actual.join('|')){changed=true;continue}
   const row=fieldRows(p)[0];
   const field=Object.keys(row?.fields||{}).find(key=>row.fields[key].includes(units[focus]));
   if(kind==='move'&&(!field||field===plan.from))continue;
   return {state:'match',rank:index+1,field:plan.embedded?null:field};
  }
 }
 return {state:changed?'predicate':analyses.length?'other':'none'};
}

function probeExplanation(plan,answer){
 const label=L(...schoolRoles[plan.role].slice(0,2));
 const selected=probeText(plan.source);
 const tips={
  question:L('Die Antwort „'+selected+'“ hat im Ausgangssatz die Funktion '+label+'. Die Frage ist ein Hinweis. Prüfe auch Kasus und Bedeutung.','The answer “'+selected+'” functions as '+label+' in the original. Also check case and meaning.'),
  move:plan.kind==='move'&&plan.sentence.endsWith('.')&&plan.from==='middle'&&plan.questionSource?L('Aus der Entscheidungsfrage wird eine Aussage. Die Funktion bleibt gleich.','The yes/no question becomes a statement. The function stays the same.'):L('„'+selected+'“ wechselt als Einheit die Position und bleibt '+label+'.','“'+selected+'” moves as a unit and keeps its function ('+label+').'),
  replace:L('Der kürzere Ausdruck übernimmt die Stelle von „'+selected+'“. Worauf er verweist, ergibt sich aus dem Kontext.','The shorter expression takes the place of “'+selected+'”. Its reference depends on context.'),
  omit:L('Ohne „'+selected+'“ bleibt ein analysierbarer Satz. Auch Ergänzungen können unausgesprochen bleiben.','The sentence can be analyzed without “'+selected+'”. Even complements can be left implicit.'),
  passive:plan.role==='dat'?L('„'+selected+'“ bleibt Dativobjekt. Es wird im werden-Passiv nicht zum Subjekt.','“'+selected+'” stays a dative object in the passive.'):
   plan.role==='acc'?L('Das Akkusativobjekt des Aktivsatzes wird im Passiv zum Subjekt im Nominativ.','The active accusative object becomes the nominative subject.'):
   L('Das Aktivsubjekt erscheint hier als von-Gruppe. Im Passiv kann diese Angabe auch fehlen.','The active subject appears as a von phrase, which can also be omitted.')
 };
 if(answer.state==='match')return tips[plan.kind];
 if(answer.state==='predicate')return L('ACE findet die erwarteten Satzglieder, ordnet dem Verb aber einen anderen Lexikoneintrag zu. Die Bedeutung kann sich ändern.','The expected constituents match, but the verb has a different lexical entry. The meaning may change.');
 if(answer.state==='other')return L('ACE findet eine Analyse, die erwartete Zuordnung der Satzglieder ließ sich aber nicht bestätigen. Vergleiche die Lesarten.','ACE found a reading, but the expected functions could not be confirmed. Compare the readings.');
 return L('ACE findet für diese Variante keine Analyse. Das kann an der Umformung oder an der Grammatikabdeckung liegen. Die Probe allein entscheidet das nicht.','ACE found no reading. The transformation or grammar coverage may be responsible. This test alone cannot decide.');
}

function showProbes(detail,part,u,m,humans){
 const plans=probePlans(part,u,m,humans);
 const box=document.createElement('div');box.className='probes';
 const header=document.createElement('strong');header.textContent=L('Satzgliedproben','Constituent tests');
 box.append(header);detail.insertBefore(box,detail.querySelector('details'));
 if(!Object.keys(plans).length){
  const hint=document.createElement('p');
  hint.textContent=['verb','particle'].includes(u.role)?L('Wähle ein Subjekt, Objekt oder eine Angabe. Die Verbteile bilden den Bezugspunkt der Proben.','Select a subject, object or modifier. The verb anchors the tests.'):
   L('Für diese Auswahl ist keine sichere Umformung verfügbar.','No reliable transformation is available for this selection.');
  box.append(hint);return;
 }
 const menu=document.createElement('div'),out=document.createElement('div');
 menu.className='probe-menu';out.className='probe-output';out.hidden=true;
 box.append(menu,out);
 const source=result;
 const original=m.chars.join('');
 const leaves=schoolWords(u.n);
 const start=Number(leaves[0]?.span?.match(/^<(\d+):/)?.[1]);
 const end=Number(leaves.at(-1)?.span?.match(/:(\d+)>$/)?.[1]);
 const marked=Number.isFinite(start+end)?esc(m.chars.slice(0,start).join(''))+'<mark>'+esc(m.chars.slice(start,end).join(''))+'</mark>'+esc(m.chars.slice(end).join('')):esc(original);
 const unavailable={
  question:L('Es gibt für diese Gruppe keine eindeutige Frageform.','No clear question form is available.'),
  move:L('Für den Tausch im Vorfeld fehlt eine geeignete zweite Gruppe.','There is no suitable second group to exchange with the prefield.'),
  replace:L('Hier fehlt eine passende Ersatzform oder die Gruppe ist schon ein Pronomen.','No suitable substitute is available, or this is already a pronoun.'),
  omit:L('Hier lässt sich die Gruppe nicht einzeln entfernen.','This group cannot be removed separately here.'),
  passive:L('Die Passivprobe vergleicht Subjekt und Objekte. Sie braucht hier eine unterstützte aktive Verbform.','The passive test compares subjects and objects and needs a supported active verb form.')
 };
 const cache=new Map();
 for(const [key,names] of Object.entries(probeNames)){
  const plan=plans[key],button=document.createElement('button');
  button.type='button';button.textContent=L(...names);button.dataset.probe=key;
  button.setAttribute('aria-pressed','false');
  if(!plan){button.className='unavailable';button.title=unavailable[key]}
  menu.append(button);
  button.onclick=async()=>{
   for(const b of menu.children)b.setAttribute('aria-pressed',String(b===button));
   out.hidden=false;
   if(!plan){out.textContent=unavailable[key];out.scrollIntoView({block:'nearest'});return}
   const variant=plan.chunks.map(x=>x.focus?'<mark>'+esc(x.text)+'</mark>':esc(x.text)).join(plan.embedded?'':' ');
   out.innerHTML='<small>'+L('Ausgangssatz','Original')+'</small><div lang="de">'+marked+'</div><small>'+esc(button.textContent)+'</small><div lang="de">'+variant+'</div><p></p>';
   const feedback=out.lastChild;
   feedback.textContent=L('ACE prüft die Variante …','ACE is checking the variant …');
   out.scrollIntoView({block:'nearest'});
   for(const b of menu.children)b.disabled=true;
   try{
    if(!cache.has(key)){
     const data=await api({sentence:plan.sentence,strictCase:source.strictCase,spelling:source.spelling,sentencesOnly:true},Date.now()+3000);
     cache.set(key,{...checkProbe(plan,data.analyses),truncated:data.truncated});
    }
    if(!box.isConnected)return;
    const answer=cache.get(key);
    const ok=answer.state==='match';
    const badge=document.createElement('strong');badge.className=ok?'verified':'open';
    badge.textContent=ok?L('Passende Analyse','Matching reading'):L('Ergebnis offen','Inconclusive');
    if(ok&&key==='move'){
     const change=document.createElement('div');change.className='probe-change';
     change.textContent=L(...fieldNames[plan.from])+' → '+L(...fieldNames[answer.field])+' · '+L(...schoolRoles[u.role].slice(0,2));
     out.insertBefore(change,feedback);
    }
    feedback.replaceChildren(badge,document.createTextNode(' '+probeExplanation(plan,answer)+(answer.truncated?L(' Nur ein Teil der Lesarten wurde geprüft.',' Only some readings were checked.'):'')));
    if(answer.state!=='none'){
     const open=document.createElement('button');open.type='button';open.className='probe-open';
     open.textContent=L('Variante im Explorer öffnen →','Open variant in Explorer →');
     open.onclick=()=>{
      if(busy)return;
      if(input.value.trim()!==original){open.textContent=L('Eingabe wurde geändert','Input has changed');return}
      input.value=plan.sentence;resizeInput();
      analyze().then(()=>{
       if(result?.sentence!==plan.sentence||!rows.length||!ok)return;
       const verified=checkProbe(plan,rows);
       if(verified.state!=='match')return;
       const i=verified.rank-1;
       if(!availableRanks().includes(i)){readingMode.value='all';applyReadingMode()}
       choose(0,i);
      });
     };
     out.append(open);
    }
    box.scrollIntoView({block:'nearest'});
   }catch(e){feedback.textContent=L('Prüfung fehlgeschlagen. ','Check failed. ')+e.message}
   finally{for(const b of menu.children)b.disabled=false}
  };
 }
}
