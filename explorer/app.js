'use strict';
const $ = id => document.getElementById(id);
const esc = x => String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
 fields:'M2 5h20v14H2zM6 5v14M10 5v14M16 5v14M19 5v14',
 school:'M3 4h18v11H3zM7 9h3m3 0h4M12 15v5m-4 0h8',
 dependency:'M4 9v4a5 5 0 0 0 5 5h6a5 5 0 0 0 5-5V9M7 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M23 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2M12 17h.01',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',close:'M6 6l12 12M18 6 6 18',
 book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
 play:'M6 4 20 12 6 20Z',tree:'M9 2h6v5H9zM2 16h6v5H2zM16 16h6v5h-6zM12 7v5M5 16v-4h14v4',
 graph:'M5 15a3 3 0 1 0 0 6 3 3 0 1 0 0-6M18 3a3 3 0 1 0 0 6 3 3 0 1 0 0-6M19 16a3 3 0 1 0 0 6 3 3 0 1 0 0-6M7 16l9-8M8 18l8 1M18 9l1 7',
 code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18', compare:'M3 4h7v16H3zM14 4h7v16h-7z',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',fit:'M3 9V3h6M15 3h6v6m0 6v6h-6M9 21H3v-6',
 expand:'M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4'
};
document.querySelectorAll('[data-icon]').forEach(b=>{
 const k=b.dataset.icon;
 b.setAttribute('aria-label',b.getAttribute('aria-label')||b.innerText.replace('⌄','').trim());
 b.insertAdjacentHTML('afterbegin','<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>');
});
const examples=[
 'Der Mann sieht die Frau mit dem Fernglas.',
 'Der Hund schläft.',
 'Er komme.',
 'Er käme morgen.',
 'Er sagte, dass er müde sei.',
 'Wenn er Zeit hätte, würde er kommen.',
 'Er sah es immer noch nicht ein.',
 'Die Bank ist alt.',
 'Was hast du gesagt?',
 'Lest das mal!',
 'Lest das Mal!',
 'Die Kinder spielen im Garten.',
 'Ich glaube, dass er morgen kommt.',
 'Wo ist der Schlüssel?',
 'Der Mann, der gestern mit seiner Frau in die Stadt gefahren ist, hat mir erzählt, dass er dort einen alten Freund getroffen hat.'
];
const input=document.querySelector('textarea');
const strictCase=$('strictCase');
const sentencesOnly=$('sentencesOnly');
try{sentencesOnly.setAttribute('aria-checked',String(localStorage.getItem('ace.sentencesOnly')==='true'))}catch{}
const spellingButtons=[...$('spelling').querySelectorAll('button')];
let spelling='CH';
try{if(localStorage.getItem('ace.spelling')==='DE')spelling='DE'}catch{}
function showSpelling(){
 for(const button of spellingButtons)button.setAttribute('aria-pressed',String(button.textContent===spelling));
}
showSpelling();
let changes=[], changeIndex=-1;
let result, rows=[], ranks=[0,1], comparing=false, view='tree', panes=[], busy=false, currentDetail=0;
const readingMode=$('readingMode');
const readingOrder=$('readingOrder');
const jevSwitch=$('jevPreview');
const jevEnabled=()=>jevSwitch.getAttribute('aria-checked')==='true';
try{if(localStorage.getItem('ace.jevEnabled')==='false')jevSwitch.setAttribute('aria-checked','false')}catch{}
const jevOption=new Option('Mit Jev sortieren ↗','jev');
let localOrder=readingOrder.value;

const extractionMode=new Option('Ohne Extraktionsduplikate','extraction');
const preferredMode=new Option('Bevorzugte Analysen','preferred');
let preferReduced=true;
const massMode=new Option('Stoff im Singular','mass');
let drinkPairs=new Map(),preferMass=true,ordered=[],preferredOrder;
const groups=new Map();
try{
 preferReduced=localStorage.getItem('ace.preferReduced')!=='false';
 preferMass=localStorage.getItem('ace.preferMass')!=='false';
 const saved=localStorage.getItem('ace.readingMode');
 if([...readingMode.options].some(o=>o.value===saved))readingMode.value=saved;
 if(localStorage.getItem('ace.readingOrder')==='ace')localOrder=readingOrder.value='ace';
}catch{}
const folds=[new Set(),new Set()], features=new Map();
const number=n=>n.toLocaleString(L('de-DE','en-US'));
const words=n=>n.word||n.children.map(words).join(' ');
const indices=()=>comparing?[0,1]:[0];
function visit(n,fn){fn(n);n.children.forEach(c=>visit(c,fn))}
function signature(n){
 return JSON.stringify([n.start,n.end,n.rule,n.label,n.children.map(c=>[c.start,c.end]),n.form]);
}
function structure(r){
 if(!r.signatures){
   r.signatures=new Set();
   visit(r.tree,n=>r.signatures.add(signature(n)));
 }
 return r.signatures;
}
async function api(payload,retryUntil=0){
 const r=await fetch('/parse',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 // Several tabs can restore their results at once after an update.
 if(r.status===409&&Date.now()<retryUntil){
  await new Promise(resolve=>setTimeout(resolve,500+Math.random()*500));
  return api(payload,retryUntil);
 }
 const data=await r.json();
 if(!r.ok)throw Error(data.error||'Anfrage fehlgeschlagen.');
 return data;
}
function resizeInput(){
 input.style.height='auto';input.style.height=input.scrollHeight+'px';
}
function message(text=''){
 $('notice').hidden=!text;$('notice').textContent=text;
}
function showDiagnostic(){
 const {kind,word,suggestion}=result.diagnostic||{kind:'structure'};
 const reasons={
  lexicon:L('Für „'+word+'“ findet ACE hier keinen passenden Lexikoneintrag. Prüfe die Schreibweise und die Wortform. Auch im Wörterbuch der Grammatik kann ein Eintrag fehlen.',
            'ACE cannot find a matching entry for “'+word+'” here. Check the spelling and inflection. The grammar may also be missing an entry.'),
  coverage:L('Für einen Teil der Eingabe findet ACE keine passende Wortanalyse. Prüfe ungewöhnliche Schreibweisen und zusammengesetzte Wörter.',
             'ACE could not analyze part of the input as words. Check unusual spellings and compounds.'),
  caseEnd:L('Prüfe die Großschreibung am Satzanfang und das Satzzeichen am Ende.','Check the initial capital and final punctuation.'),
  case:L('Es könnte an der Groß- und Kleinschreibung liegen.','Capitalization may be the issue.'),
  spelling:L('Im DE-Modus könnte hier ein ß nötig sein. Für Schweizer Schreibweisen kannst du CH wählen.',
             'In DE mode this word may need ß. Select CH for Swiss spelling.'),
  comma:L('Prüfe die Kommasetzung.','Check the comma placement.'),
  end:L('Am Satzende fehlt möglicherweise ein Satzzeichen.','The sentence may need final punctuation.'),
  pair:L('Prüfe, ob alle Klammern und Anführungszeichen ein Gegenstück haben.',
         'Check for an unmatched bracket or quotation mark.'),
  article:L('Der Artikel passt möglicherweise in Genus, Zahl oder Fall nicht zum Nomen.',
            'The article may not agree with the noun in gender, number or case.'),
  pronoun:L('Prüfe den Fall des Pronomens.','Check the case of the pronoun.'),
  final:L('Prüfe die Stellung des Verbs im Nebensatz.','Check verb placement in the subordinate clause.'),
  second:L('Prüfe die Stellung des finiten Verbs im Hauptsatz.','Check finite verb placement in the main clause.'),
  verb:L('Prüfe, ob die Verbform zum Subjekt passt.','Check whether the verb agrees with the subject.'),
  join:L('Prüfe das Fugen-s zwischen den Teilen des zusammengesetzten Wortes.',
         'Check the linking s between the parts of the compound.'),
  structure:L('ACE konnte die Wörter nicht zu einem vollständigen Satz verbinden. Prüfe die Wortstellung und die Ergänzungen des Verbs. Auch ein korrekter Satz kann der Grammatik noch fehlen.',
              'ACE could not combine the words into a complete sentence. Check word order and the complements of the verb. The grammar may also lack support for a valid sentence.')
 };
 if(result.sentencesOnly&&kind==='structure')reasons.structure+=L(
  ' Für eine kurze Antwort oder eine einzelne Wortgruppe schalte „Nur Sätze“ aus.',
  ' For a short answer or a phrase, turn off “Sentences only”.');
 const feedback=suggestion?repairFeedback(result.sentence,result.diagnostic,result.diagnosticReading):null;
 const sources=(feedback?.references||[]).map(key=>{
  const [author,title,url,section]=studies[key];
  return '<a class="comma-source" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'" title="'+esc(author)+'">'+esc(section+' · '+title)+' ↗</a>';
 }).join('');
 const title=feedback?.title||L('Keine vollständige Analyse','No complete analysis');
 const reason=feedback?.text||reasons[kind]||reasons.structure;
 function highlight(text,[a,b]){
  return esc(text.slice(0,a))+'<mark>'+esc(text.slice(a,b))+'</mark>'+esc(text.slice(b));
 }
 let variant='';
 if(feedback){
  variant='<div class="variant"><small>'+L('Deine Eingabe','Your input')+'</small><div lang="de">'+highlight(result.sentence,feedback.original)+'</div>'+
   '<small>'+L('Eine von ACE geprüfte Variante','One alternative verified by ACE')+'</small><div lang="de">'+highlight(suggestion,feedback.variant)+'</div></div>';
 }else if(word){
  const start=result.sentence.indexOf(word);
  if(start>=0)variant='<div class="variant"><div lang="de">'+highlight(result.sentence,[start,start+word.length])+'</div></div>';
 }
 const accept=suggestion?'<button type="button" id="tryVariant" class="primary">'+L('Variante analysieren','Analyze variant')+'</button>':'';
 const retry=result.canEstimate?'<button type="button" id="estimate" class="'+(suggestion?'':'primary')+'">'+L('Mit Wortartschätzung versuchen','Retry with estimated word classes')+'</button>':'';
 $('panels').innerHTML='<div class="diagnostic"><div role="status"><h2>'+title+'</h2><p>'+esc(reason)+'</p>'+sources+variant+'</div><div class="choices">'+accept+retry+'</div></div>';
 if(suggestion)$('tryVariant').onclick=()=>{
  if(input.value.trim()!==result.sentence)return;
  const original=result.sentence;
  input.value=suggestion;resizeInput();analyze(false,0,null,{original,title,reason,sources});
 };
 if(result.canEstimate)$('estimate').onclick=()=>analyze(input.value.trim()===result.sentence);
 syncDiagnostic();
}
function syncDiagnostic(){
 const panel=document.querySelector('.diagnostic');
 if(panel)panel.querySelectorAll('button').forEach(b=>b.disabled=input.value.trim()!==result.sentence);
}
async function requestPreview(payload){
 const response=await fetch('/preview',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({...payload,useJev:true})});
 const data=await response.json();
 if(!response.ok)throw Error(data.error);
 return data;
}
function showPreview(data,ms){
 const panel=document.createElement('div');
 panel.className='panel';panel.inert=true;
 $('panels').replaceChildren(panel);
 // This tree has no ACE rank in the full search yet.
 result=data;folds[0].clear();
 panes=[createPane(panel,data.analysis,0)];
 fit(true);
 message(L('Jev-Vorschau nach '+ms+' ms · ACE sucht alle Lesarten …',
           'Jev preview in '+ms+' ms · ACE is finding all readings …'));
}
async function analyze(estimate=false,retryUntil=0,example=null,repair=null,quick=jevEnabled()&&!estimate&&!example){
 if(busy||!input.value.trim())return;
 busy=true;for(const button of spellingButtons)button.disabled=true;sentencesOnly.disabled=strictCase.disabled=$('jevPreview').disabled=$('run').disabled=true;$('run').lastChild.nodeValue='Analysiere …';
 closeSamples();activeExample=null;$('schoolPrompt').hidden=true;$('examples').disabled=true;closeDetail();message();
 $('panels').innerHTML='<div class="empty">ACE analysiert den Satz …</div>';
 if(['preferred','extraction','mass'].includes(readingMode.value))readingMode.value='all';
 preferredMode.remove();extractionMode.remove();massMode.remove();drinkPairs.clear();
 groups.clear();readingMode.disabled=true;readingOrder.hidden=true;readingOrder.disabled=false;
 document.querySelector('.sidehead strong').textContent='Analysen';
 $('list').replaceChildren();$('stats').replaceChildren();$('count').textContent='…';
 $('compare').disabled=$('export').disabled=true;
 $('foot').replaceChildren();$('toolbar').hidden=$('filter').hidden=true;
 translateUI();
 panes=[];features.clear();rows=[];result=null;
 comparing=false;$('compare').classList.remove('active');
 let pending=true,early=null,miss=null;
 try{
  const payload={sentence:input.value.trim(),estimate,spelling,sentencesOnly:sentencesOnly.getAttribute('aria-checked')==='true',strictCase:strictCase.getAttribute('aria-pressed')!=='false'};
  if(quick){
   payload.jevId=crypto.randomUUID().replaceAll('-','');
   payload.useJev=true;
  }
  const started=performance.now();
  if(quick)requestPreview(payload).then(data=>{
   if(!pending)return;
   const ms=Math.round(performance.now()-started);
   showPreview(data,ms);
   early={...data.preview,ms};
  }).catch(error=>{if(pending)miss=error.message});
  result=await api(payload,retryUntil);
  pending=false;panes=[];message();
  rows=result.analyses;
  registerDictionary(result.dictionary);
  $('count').textContent=rows.length+(result.truncated?'+':'');
  if(!rows.length){
    showDiagnostic();
    if(estimate)message('Auch der zweite Versuch ergab keine Analyse.');
    return;
  }
  drinkPairs=drinkPluralAlternatives(rows,result.sentence);
  if(drinkPairs.size){
   const auto=preferMass&&readingMode.value==='all';
   readingMode.add(massMode);
   if(auto)readingMode.value='mass';
  }
  if(result.preference&&Object.keys(result.preference.alternatives).length){
   readingMode.add(preferredMode);
   const reasons=Object.values(result.preference.reasons);
   if(reasons.includes('extraction')&&reasons.some(k=>k==='goal'||k==='state'))readingMode.add(extractionMode);
   if(preferReduced&&readingMode.value==='all')readingMode.value='preferred';
  }
  const parallel=parallelOrder(rows,result.sentence,result.readingOrder);
  preferredOrder=parallel||result.readingOrder;
  readingOrder.options[0].textContent=parallel?'Parallelität zuerst':'Passiv-Ranking';
  readingOrder.title=parallel?'Zeigt zuerst die Lesart, in der die Satzteile das Nomen und einen Teil des Verbs teilen. Die Nummern bleiben die ACE-Ränge.':'Bevorzugt im Passiv eine zugeordnete befragte Person, eine handelnde Person oder einen ausdrücklichen Standort. Die Nummern bleiben die ACE-Ränge.';
  if(result.preference&&!parallel){
   readingOrder.options[0].textContent='Plausibilität';
   readingOrder.title='Bevorzugt passende Rollen und Valenzrahmen. Die Nummern bleiben die ACE-Ränge.';
  }
  jevOption.remove();
  readingOrder.options[0].hidden=!preferredOrder;
  readingOrder.value=preferredOrder?localOrder:'ace';
  if(result.jevTicket){
   jevOption.textContent='Mit Jev sortieren ↗';
   readingOrder.add(jevOption);
   readingOrder.title='Jev sendet den Satz und die Lesartenunterschiede an TypeSafe. Die Nummern bleiben die ACE-Ränge.';
  }
  readingOrder.hidden=!preferredOrder&&!result.jevTicket;
  orderReadings();
  if(example){
   const selected=exampleRanks(example,availableRanks(),i=>schoolModel(rows[i].tree,meaningOf(rows[i])));
   if(selected){
    activeExample=example;
    comparing=selected.length===2;
    ranks=[selected[0],selected[1]??-1];
   }else message(L('Die erwartete Lesart fehlt in dieser Auswahl.','The expected reading is missing from this selection.'));
  }
  $('filter').hidden=rows.length<7;
  $('filter').firstElementChild.value='';
  readingMode.disabled=$('export').disabled=false;
  const counter=n=>'<span data-count="'+n+'">'+number(n)+'</span>';
  $('stats').innerHTML=[
   ['MRS-Gruppen',result.groups,'groups'],
   ['Chart-Kanten',result.edges?counter(result.edges):'–','edge'],
   [result.search?.workers>1?'ACE parallel ×'+result.search.workers:'ACE inkl. Start',counter(result.ms)+' ms','time']
  ].map(([k,v,term])=>'<div data-term="'+term+'" tabindex="0">'+k+'<b>'+v+'</b></div>').join('');
  if(quick){
   const stat=document.createElement('div'),value=document.createElement('b');
   stat.textContent='Jev-Vorschau';
   value.textContent=early?early.ms+' ms':miss?'Entfallen':'ACE schneller';
   if(early)stat.title=early.kept+' / '+early.total+' Wortanalysen · Jev '+early.networkMs+' ms';
   else if(miss)stat.title=miss==='build'?L('ace-jev fehlt.','Missing ace-jev.'):L('Keine Vorschau verfügbar.','No preview available.')+' ('+miss+')';
   stat.append(value);$('stats').append(stat);
  }
  if(result.preference){
   const explain=document.createElement('button');
   explain.id='explainOrder';explain.textContent='Warum diese Auswahl?';
   explain.onclick=explainPreferences;
   $('stats').append(explain);
  }
  if(result.truncated)message('Die ersten 500 Analysen werden angezeigt. Die MRS-Gruppen beziehen sich auf diese Auswahl.');
  if(result.estimates?.length){
   const notice=$('notice');
   notice.hidden=false;
   const details=document.createElement('details');
   const summary=document.createElement('summary');
   summary.textContent='Zweiter Versuch · Geschätzte Wortarten und ergänzte Wörter anzeigen';
   details.append(summary,result.estimates.map(h=>h.expansion?h.word+' → '+h.expansion:h.word+' ('+h.tag+')').join(' · '));
   notice.append(details);
  }
  if(repair){
   const notice=$('notice'),details=document.createElement('details');
   notice.hidden=false;
   details.innerHTML='<summary>'+esc(repair.title)+' · '+L('Änderung erklären','Explain change')+'</summary>'+
    '<span lang="de">'+esc(repair.original)+'</span> → <span lang="de">'+esc(result.sentence)+'</span><br>'+esc(repair.reason)+repair.sources;
   notice.append(details);
  }
  applyReadingMode();
  // Let the complete local result render before requesting a ranking.
  if(quick&&result.jevTicket){
   readingOrder.value='jev';
   void changeReadingOrder(true);
  }
 }catch(e){
   $('panels').innerHTML='<div class="empty">'+esc(e instanceof TypeError?'Server nicht erreichbar. Öffne ACE Explorer erneut.':e.message)+'</div>';
   $('count').textContent='–';
 }finally{pending=false;if(!rows.length){panes=[];if(early)message()}busy=false;$('examples').disabled=false;for(const button of spellingButtons)button.disabled=false;sentencesOnly.disabled=strictCase.disabled=$('jevPreview').disabled=$('run').disabled=false;$('run').lastChild.nodeValue='Analysieren';translateUI()}
}
function preview(n){
 let points=[],links=[],x=0,h=0;
 function rec(n,y){
   while(n.children.length===1)n=n.children[0];
   const children=n.children.map(c=>rec(c,y+1));
   const p={x:children.length?(children[0].x+children.at(-1).x)/2:x++,y};
   h=Math.max(h,y);points.push(p);children.forEach(c=>links.push([p,c]));return p;
 }
 rec(n,0);
 const pos=p=>[3+45*p.x/Math.max(1,x-1),3+30*p.y/Math.max(1,h)];
 return '<svg viewBox="0 0 51 36" aria-hidden="true"><path d="'+links.map(([a,b])=>'M'+pos(a)+'L'+pos(b)).join('')+'" fill="none" stroke="currentColor" stroke-width="1.25"/>'+points.map(p=>'<circle cx="'+pos(p)[0]+'" cy="'+pos(p)[1]+'" r="1.55" fill="currentColor"/>').join('')+'</svg>';
}
// Reorder only the list. Array indices remain the original ACE ranks used
// by feature requests, comparison, filtering and export.
function orderReadings(){
 const useJev=readingOrder.value==='jev'&&result.jev;
 ordered=preferredOrder&&(readingOrder.value==='passive'||useJev)
  ? preferredOrder.map(rank=>rank-1) : rows.map((_,i)=>i);
 if(useJev)ordered.sort((a,b)=>result.jev.scores[b]-result.jev.scores[a]);
 if(readingMode.value==='mass')ordered=[...new Set(ordered.map(i=>drinkPairs.get(i)??i))];
 groups.clear();
 for(const i of ordered){
  const id=rows[i].group;
  if(!groups.has(id))groups.set(id,{members:[],open:false});
 }
 rows.forEach((r,i)=>{
  if(readingMode.value!=='mass'||!drinkPairs.has(i))groups.get(r.group).members.push(i);
 });
 if(!comparing){
  const first=ordered[0];
  ranks=[first,ordered.find(i=>rows[i].group!==rows[first].group)??-1];
 }
}
readingOrder.onchange=()=>changeReadingOrder();
async function changeReadingOrder(automatic=false){
 if(readingOrder.value==='jev'&&!result.jev){
  const current=result,selected=ranks[0],previous=preferredOrder?localOrder:'ace';
  readingOrder.disabled=true;
  jevOption.textContent='Jev …';
  try{
   const response=await fetch('/jev',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:current.jevTicket})});
   const data=await response.json();
   if(result!==current)return;
   if(!response.ok)throw Error(data.error);
   if(!Array.isArray(data.scores)||data.scores.length!==rows.length||!data.scores.every(Number.isFinite))throw Error('invalid');
   current.jev=data;
   jevOption.textContent='Jev · '+data.ms+' ms';
   readingOrder.title='Jev bewertet Bedeutungsvarianten. Gleich bewertete Lesarten behalten ihre lokale Reihenfolge.';
   if(automatic&&(!jevEnabled()||comparing||ranks[0]!==selected)){
    readingOrder.value=previous;
    return;
   }
  }catch(e){
   if(result!==current)return;
   readingOrder.value=previous;jevOption.remove();readingOrder.hidden=!preferredOrder;
   const reasons={
    key:L('TypeSafe-Schlüssel fehlt. Lege ihn in ~/jev.txt ab oder setze TYPESAFE_API_KEY.','Missing TypeSafe key. Save it in ~/jev.txt or set TYPESAFE_API_KEY.'),
    auth:L('TypeSafe hat den Zugriff abgelehnt.','TypeSafe denied access.'),
    quota:L('Das TypeSafe-Limit ist erreicht.','TypeSafe rate limit reached.'),
    expired:L('Die Anfrage ist abgelaufen.','The request has expired.'),
    invalid:L('Die Antwort ist unvollständig.','The response was incomplete.')
   };
   message('Jev · '+(reasons[e.message]||L('Dienst nicht erreichbar.','Service unavailable.'))+
           L(' Die lokale Reihenfolge bleibt erhalten. Für einen neuen Versuch nochmals analysieren.',' Local order is unchanged. Analyze again to retry.'));
   return;
  }finally{if(result===current)readingOrder.disabled=false}
 }
 if(readingOrder.value!=='jev'){
  localOrder=readingOrder.value;
  try{localStorage.setItem('ace.readingOrder',localOrder)}catch{}
 }
 orderReadings();applyReadingMode();
}
function explainPreferences(){
 const labels={
  support:L('Eine feste Nomen-Verb-Verbindung mit passender Präposition ist hier naheliegender','A fixed noun–verb combination with its selected preposition is more likely here'),
  extraction:L('Gleiche MRS und gleiche Ableitung bis auf die Position des Extraktionsschritts und der leeren Verbposition','Same MRS and derivation up to extraction and the empty verb position'),
  state:L('Perfekt statt einer weniger naheliegenden Zustandslesart mit haben','Perfect preferred over a less likely object state with haben'),
  goal:L('Dasselbe Ziel als Richtungskomplement statt als freie Angabe','Same goal expressed as a selected complement rather than an adjunct'),
  agent:L('Bei vertauschbaren Rollen wird die Person als Handelnde bevorzugt','A human agent is preferred when the roles can be reversed'),
  number:L('Bei gleicher Zielposition erhält der Singular einen schwachen Vorrang','Singular is a weak preference at the same goal position')
 };
 const {steps,alternatives,reasons}=result.preference;
 const direct=steps||alternatives;
 const list=Object.entries(labels).map(([key,label])=>{
  const ids=Object.keys(reasons).filter(i=>reasons[i]===key);
  if(!ids.length)return '';
  return '<p>'+label+'<br><b>'+ids.map(i=>direct[i]?i+' → '+direct[i]:i).join(', ')+'</b></p>';
 }).join('');
 dialog(L('Auswahl und Reihenfolge','Selection and order'),L(
  'Die Pfeile verbinden ACE-Ränge mit ihrer bevorzugten Alternative. Nummern ohne Pfeil ändern nur die Reihenfolge. Unter „Alle Analysen“ bleiben alle Bäume zugänglich.',
  'Arrows link ACE ranks to their preferred alternatives. Numbers without arrows only affect the order. All trees remain available under “All analyses”.')+list);
}
function availableRanks(){
 if(readingMode.value==='extraction')return ordered.filter(i=>result.preference.reasons[i+1]!=='extraction');
 if(readingMode.value==='preferred')return ordered.filter(i=>!result.preference.alternatives[i+1]);
 if(readingMode.value==='unique')return [...groups.values()].map(g=>g.members[0]);
 return readingMode.value==='grouped'?[...groups.values()].flatMap(g=>g.members):ordered;
}
function applyReadingMode(){
 if(!rows.length)return;
 const options=availableRanks();
 const grouped=readingMode.value==='grouped';
 document.querySelector('.sidehead strong').textContent=grouped?'MRS-Gruppen':'Analysen';
 const total=rows.length+(result.truncated?'+':'');
 $('count').textContent=grouped?groups.size:readingMode.value==='all'?total:options.length+' / '+total;
 const stat=$('stats').firstElementChild;
 stat.firstChild.nodeValue=grouped?'Analysen':'MRS-Gruppen';
 stat.lastChild.textContent=grouped?total:groups.size;
 $('compare').disabled=options.length<2;
 if(options.length<2)comparing=false;
 if(['extraction','preferred'].includes(readingMode.value)){
  const links=readingMode.value==='extraction'?result.preference.steps:result.preference.alternatives;
  ranks=ranks.map(i=>options.includes(i)?i:(links?.[i+1]||0)-1);
  if(!options.includes(ranks[0]))ranks[0]=options[0];
 }
 if(!options.includes(ranks[0])&&readingMode.value==='mass')ranks[0]=drinkPairs.get(ranks[0])??options[0];
 if(readingMode.value==='unique'){
  ranks=ranks.map(i=>rows[i]?groups.get(rows[i].group).members[0]:-1);
 }
 if(!options.includes(ranks[1])||ranks[0]===ranks[1]){
  ranks[1]=options.find(i=>i!==ranks[0])??-1;
 }
 if(grouped)indices().forEach(side=>groups.get(rows[ranks[side]].group).open=true);
 folds.forEach(f=>f.clear());
 renderList();render();
 revealRank(0);
}
function revealRank(side){
 const selected=$('list').querySelector('.rank[data-index="'+ranks[side]+'"]');
 selected?.scrollIntoView({block:'nearest',inline:'nearest'});
}
readingMode.onchange=()=>{
 if(preferredMode.parentNode&&['all','preferred'].includes(readingMode.value)){
  preferReduced=readingMode.value==='preferred';
  try{localStorage.setItem('ace.preferReduced',String(preferReduced))}catch{}
 }
 if(drinkPairs.size){
  if(['all','mass'].includes(readingMode.value)){
   preferMass=readingMode.value==='mass';
   try{localStorage.setItem('ace.preferMass',String(preferMass))}catch{}
  }
  orderReadings();
 }
 try{localStorage.setItem('ace.readingMode',['mass','preferred','extraction'].includes(readingMode.value)?'all':readingMode.value)}catch{}
 applyReadingMode();
};
function rankButton(i){
 const r=rows[i],b=document.createElement('button');
 b.className='rank';b.dataset.index=i;b.title='ACE-Score '+r.tree.score;
 b.innerHTML=(r.preview??=preview(r.tree))+'<strong>Analyse '+(i+1)+'</strong><small>MRS '+r.group+'</small>';
 if(readingOrder.value==='jev'&&result.jev){
  const score=(result.jev.scores[i]*100).toLocaleString(L('de-DE','en-US'),{maximumFractionDigits:1})+' %';
  b.querySelector('small').textContent+=' · Jev '+score;
  b.title+=' · '+L('Jev-Gewicht dieser Bedeutungsvariante','Jev weight for this interpretation')+' '+score;
 }
 b.onclick=()=>choose(0,i);
 return b;
}
function renderList(){
 const query=$('filter').firstElementChild.value.trim().toLowerCase();
 const matches=i=>!query||(/^#?\d+$/.test(query)?i+1===Number(query.replace('#','')):rows[i].udf.toLowerCase().includes(query));
 const list=$('list');list.replaceChildren();
 if(readingMode.value==='grouped'){
  for(const [id,group] of groups){
   const members=group.members.filter(matches);
   if(!members.length)continue;
   const section=document.createElement('section'),button=document.createElement('button');
   const body=document.createElement('div');
   section.className='reading-group';
   body.className='members';body.id='members-'+id;
   button.className='group-head';button.dataset.group=id;
   button.setAttribute('aria-controls',body.id);
   const count=members.length;
   button.innerHTML='<strong>MRS '+id+'</strong><small>'+count+(count===1?' Analyse':' Analysen')+'</small>';
   function expand(open){
    button.setAttribute('aria-expanded',String(open));
    body.hidden=!open;
   }
   button.onclick=()=>{
    if(!query)group.open=body.hidden;
    expand(body.hidden);
   };
   expand(!!query||group.open);
   body.append(...members.map(rankButton));
   section.append(button,body);list.append(section);
  }
 }else{
  list.append(...availableRanks().filter(matches).map(rankButton));
 }
 if(!list.childElementCount)list.textContent='Keine Treffer';
 markSelection();
 translateUI($('list').parentNode);
}
function markSelection(){
 document.querySelectorAll('.rank,.group-head').forEach(b=>{
  const group=b.dataset.group;
  const selected=side=>group?rows[ranks[side]].group===Number(group):Number(b.dataset.index)===ranks[side];
  const primary=selected(0),secondary=comparing&&selected(1);
  b.classList.toggle('picked',primary);b.classList.toggle('second',secondary);
  if(!group)b.setAttribute('aria-pressed',String(primary||secondary));
 });
}
function choose(side,i){
 if(i===ranks[1-side])ranks[1-side]=ranks[side];
 ranks[side]=i;folds.forEach(f=>f.clear());
 if(readingMode.value==='grouped'){
  const id=rows[i].group;
  groups.get(id).open=true;
  const body=$('members-'+id);
  if(body?.hidden){body.previousElementSibling.setAttribute('aria-expanded','true');body.hidden=false}
 }
 render();revealRank(side);
}
function render(){
 if(!rows.length)return;
 closeDetail();
 markSelection();
 $('compare').classList.toggle('active',comparing);
 $('compare').setAttribute('aria-pressed',String(comparing));
 $('toolbar').hidden=view!=='tree';
 renderSchoolPrompt();
 $('panels').replaceChildren();panes=[];
 const choices=comparing?availableRanks().map(i=>'<option value="'+i+'">Analyse '+(i+1)+' · MRS '+rows[i].group+'</option>').join(''):'';
 indices().forEach(side=>{
  const panel=document.createElement('div');panel.className='panel';$('panels').append(panel);
  if(comparing){
    panel.innerHTML='<div class="panelhead"><span class="key '+(side?'b':'')+'">'+(side?'B':'A')+'</span><select aria-label="Analyse '+(side?'B':'A')+'">'+choices+'</select></div>';
    const sel=panel.querySelector('select');sel.value=ranks[side];sel.onchange=()=>choose(side,Number(sel.value));
  }
  const r=rows[ranks[side]];
  if(view==='tree')panes.push(createPane(panel,r,side));
  else if(view==='school')showSchool(panel,r,side,comparing&&activeExample?exampleDifference(activeExample):0);
  else textPanel(panel,r);
 });
 const same=comparing&&rows[ranks[0]].group===rows[ranks[1]].group;
 $('diff').textContent=comparing?(same?'Gleiche MRS-Struktur':'Unterschiedliche MRS'):'';
 $('foot').innerHTML=view==='school'?L('Satzteil auswählen · Fragen sind Hinweise zur gewählten Lesart.','Select a phrase · German questions are clues for the selected reading.'):view==='tree'?(comparing?
  '<span><i class="dot" style="background:#5554e8"></i>Nur A</span><span><i class="dot" style="background:#dd782a"></i>Nur B</span><span>Gemeinsame Regeln in Grau</span>':
  treeLegend(panes[0].nodes))+
  '<span class="hint">Wort · Lexikoneintrag &nbsp; Knoten · Merkmale &nbsp; ⊖ · Phrase einklappen</span>':
  (comparing?(same?'Die MRS-Strukturen stimmen überein. ':'Die MRS-Ausgaben unterscheiden sich. '):'')+(view==='mrs'?(semanticMode==='simple'?'Baustein anklicken, um seine Rolle zu verstehen.':'Variable anklicken, um Bezüge zu markieren.'):'Originalausgabe von ACE');
 changes=[];changeIndex=-1;
 if(view==='tree'){
  linkToggle.hidden=!indices().some(i=>dependencies(rows[ranks[i]]).length);
  fit(false);
  if(comparing){
   for(const p of panes)for(const t of p.nodes){
    if(t.delta&&!changes.some(q=>q.start===t.node.start&&q.end===t.node.end))changes.push(t.node);
   }
   changes.sort((a,b)=>a.start-b.start||a.end-b.end);
  }
  $('jump').hidden=!changes.length;
  $('jump').textContent=changes.length+' '+(changes.length===1?'Unterschied':'Unterschiede')+' →';
 }
 translateUI(document.querySelector('article'));

}
const palette={
 S:['Satz','#254297','#c2d8ff','#a6c3f5'],N:['Nominal','#085f50','#acf0d7','#8bdac0'],
 V:['Verb','#6931a5','#e4caff','#cfafef'],P:['Präposition','#8b430c','#ffdb9a','#f3bf79'],
 ADV:['Adverb','#922759','#ffcce4','#efa8c8'],ADJ:['Adjektiv','#405f11','#d9f2ac','#bddb88'],
 C:['Verknüpfung','#075d78','#aeeafa','#88d5ec'],PART:['Partikel','#725000','#ffed9f','#eed477'],
 TALK:['Gespräch','#97382e','#ffd0c3','#f6af9a'],XP:['Sonstige','#444190','#dadbff','#b9bced'],
 X:['','#455570','#e0e9f6','#cbd8eb'] // Shared nodes in comparison view only.
};
function treeLegend(nodes){
 const visible=new Set(nodes.map(t=>treeCategory(t.display||t.node.label)));
 return Object.entries(palette).filter(([key])=>visible.has(key)).map(([, [name,,fill,line]])=>
  '<span><i class="dot" style="background:'+fill+';border:1px solid '+line+'"></i>'+name+'</span>').join('');
}
function wrapTree(root,side){
 const full=$('mode').value==='full', other=comparing&&structure(rows[ranks[1-side]]);
 const teaching=$('mode').value==='teaching'?teachingLabels(root):null;
 function wrap(node,depth,spansSentence){
   const chain=[node.source||node];
   let last=node;
   while(!full&&!node.source&&last.children.length===1){last=last.children[0];chain.push(last)}
   const branch=last.children.length>0, folded=branch&&folds[side].has(node.id);
   const delta=comparing&&chain.some(x=>!other.has(signature(x)));
   const display=node.display||teaching?.get(node);
   const children=(!full&&!comparing&&coordinationGroups(last,words))||last.children;
   const title=full?node.rule:display||node.label;
   const whole=folded&&spansSentence;
   const caption=whole?result.sentence:folded?words(node):last.word;
   return {node,chain,depth,branch,folded,delta,title,display,caption,whole,children:folded?[]:children.map(c=>wrap(c,depth+1,spansSentence&&children.length===1))};
 }
 return wrap(root,0,true);
}
const nodeFont='700 15px ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",system-ui,sans-serif';
const nodeMeasure=document.createElement('canvas').getContext('2d');
nodeMeasure.font=nodeFont;
const captionFont='600 16px -apple-system,BlinkMacSystemFont,sans-serif';
const captionMeasure=document.createElement('canvas').getContext('2d');
captionMeasure.font=captionFont;
const textWidth=text=>captionMeasure.measureText(text.trimEnd()).width;
const lineHeight=24;

// Keep the original text across line breaks, including punctuation and spaces.
function captionLines(text,limit){
 if(textWidth(text)<=limit)return [text];
 const parts=text.match(/\S+\s*/g)||[];
 function wrap(width){
  const lines=[];
  let line='';
  for(const part of parts){
   if(line&&textWidth(line+part)>width){lines.push(line);line=''}
   if(textWidth(part)<=limit){line+=part;continue}
   // A single compound can exceed the available width.
   for(const ch of part){
    if(line&&textWidth(line+ch)>limit){lines.push(line);line=''}
    line+=ch;
   }
  }
  if(line)lines.push(line);
  return lines;
 }
 // Find a narrower measure that uses the same number of lines, so a
 // short final word is less likely to sit by itself.
 let lines=wrap(limit),lo=0,hi=limit;
 while(hi-lo>2){
  const width=(lo+hi)/2,trial=wrap(width);
  if(trial.length>lines.length)lo=width;
  else{lines=trial;hi=width}
 }
 return lines;
}
const captionMarkup=lines=>lines.map((s,i)=>`<tspan x="0" dy="${i?lineHeight:0}">${esc(s)}</tspan>`).join('');
const captionWidth=lines=>Math.ceil(Math.max(...lines.map(textWidth)));

function layout(root,available,linked){
 const nodes=[], edges=[];
 let cursor=0, maxDepth=0, maxLines=1;
 function place(t){
   nodes.push(t);
   t.w=Math.max(46,Math.ceil(nodeMeasure.measureText(t.title).width)+30);
   maxDepth=Math.max(maxDepth,t.depth);
   if(t.children.length){
     const start=cursor;
     t.children.forEach(c=>{place(c);edges.push([t,c])});
     const extra=Math.max(0,t.w+18-(cursor-start));
     if(extra) {
       const shift=n=>{n.x+=extra/2;n.children.forEach(shift)};
       t.children.forEach(shift);cursor+=extra;
     }
     t.x=(t.children[0].x+t.children.at(-1).x)/2;
     t.x=Math.max(start+t.w/2+5,Math.min(cursor-t.w/2-5,t.x));
   }else{
     t.lines=t.whole?['']:captionLines(t.caption||'',Math.min(260,available));
     t.textWidth=captionWidth(t.lines);
     maxLines=Math.max(maxLines,t.lines.length);
     const size=Math.max(103,t.w+21,t.textWidth+26);
     t.x=cursor+size/2;cursor+=size;
   }
 }
 place(root);
 const step=linked?(maxDepth>5?56:70):(maxDepth>5?62:84);
 const baseline=maxDepth*step+(nodes.some(n=>n.folded&&n.depth===maxDepth)?100:84);
 const height=baseline+32+lineHeight*(maxLines-1);
 nodes.forEach(t=>t.y=t.branch?32+t.depth*step:32+maxDepth*step);
 return {nodes,edges,width:cursor,height,baseline};
}
// With the whole sentence folded, only the root (or a unary chain) remains.
// Wrap at word boundaries in SVG units so zoom, resizing and export agree.
function sentenceLayout(pane,leaf){
 const text=pane.svg.querySelector('.sentence');
 const height=pane.height, minWidth=pane.width;
 let previous;
 return ()=>{
  const limit=Math.max(150,((pane.stage.clientWidth||900)-64)/pane.scale);
  if(limit===previous)return;
  previous=limit;
  const lines=captionLines(leaf.caption,limit);
  pane.width=Math.max(minWidth,captionWidth(lines)+26);
  pane.height=height+lineHeight*(lines.length-1);
  pane.nodes.forEach(n=>n.x=pane.width/2);
  pane.svg.firstChild.firstChild.setAttribute('transform',`translate(${(pane.width-minWidth)/2} 0)`);
  text.innerHTML=captionMarkup(lines);
 };
}
const dependencyCache=new WeakMap();
function dependencies(row){
 if(!dependencyCache.has(row))dependencyCache.set(row,treeDependencies(row.tree,meaningOf(row)));
 return dependencyCache.get(row);
}
const linkToggle=$('dependencies');
try{if(localStorage.getItem('ace.dependencies')==='off')linkToggle.setAttribute('aria-pressed','false')}catch{}
linkToggle.onclick=()=>{
 const enabled=linkToggle.getAttribute('aria-pressed')!=='true';
 linkToggle.setAttribute('aria-pressed',String(enabled));
 try{localStorage.setItem('ace.dependencies',enabled?'on':'off')}catch{}
 render();
};

// Route under the actual captions. Project each hidden word onto its
// folded constituent and suppress links internal to that constituent.
function dependencyLayer(links,nodes,baseline,width,fieldBottom=0){
 if(!links.length)return {svg:'',height:0};
 const anchors=new Map(),ends=new Map(),arcs=[];
 for(const t of nodes)if(t.caption){
  visit(t.node,n=>{if(n.word)anchors.set(n,t)});
 }
 for(const link of links){
  const a=anchors.get(link.left),b=anchors.get(link.right);
  if(!a||!b||a===b)continue;
  const next=anchors.get(link.before);
  if(link.before&&(!next||next===b||next===a))continue;
  const arc={...link,a,b,next,gap:next||link.finalGap};
  arcs.push(arc);
  for(const endpoint of arc.gap?[a]:[a,b]){
   if(!ends.has(endpoint))ends.set(endpoint,[]);
   ends.get(endpoint).push(arc);
  }
 }
 if(!arcs.length)return {svg:'',height:0};
 const bottom=t=>fieldBottom||baseline+lineHeight*(t.lines.length-1);
 const base=Math.max(...nodes.filter(t=>t.caption).map(bottom))+41;
 // Inner arcs take the closest lane. Disjoint spans reuse it.
 const lanes=[];
 arcs.sort((a,b)=>(a.b.x-a.a.x)-(b.b.x-b.a.x));
 for(const arc of arcs){
  const {a,b,kind,label}=arc;
  const w=Math.min(width-12,Math.ceil(Math.max(textWidth(label),kind==='particle'?0:textWidth(english(label))))+20);
  const stop=arc.next?(b.x+arc.next.x)/2:arc.finalGap?Math.min(width-9,b.x+b.textWidth/2+12):b.x;
  arc.stop=stop;
  const mid=Math.max(w/2+4,Math.min((a.x+stop)/2,width-w/2-4));
  const start=Math.min(a.x,mid-w/2),end=Math.max(stop,mid+w/2);
  let lane=lanes.findIndex(spans=>spans.every(([x,y])=>x>end+8||y<start-8));
  if(lane<0)lane=lanes.push([])-1;
  lanes[lane].push([start,end]);
  Object.assign(arc,{lane,w,mid});
  for(const t of arc.gap?[a]:[a,b])if(!t.accent)t.accent=dependencyColors[kind];
 }
 // Fan out links which share a word, keeping inner lines on the inside.
 function port(t,arc){
  const ports=ends.get(t);
  ports.sort((x,y)=>(x.a===t?1:-1)*(x.lane+1)-(y.a===t?1:-1)*(y.lane+1));
  return t.x+((ports.length-1)/2-ports.indexOf(arc))*9;
 }
 const svg=arcs.map(arc=>{
  const {a,b,kind,label,pair,evidence,w,mid,lane}=arc;
  const x=port(a,arc),z=arc.gap?arc.stop:port(b,arc),y=base+lane*34;
  const left=bottom(a)+11,right=arc.next?Math.max(bottom(b),bottom(arc.next))+11:bottom(b)+11;
  const [ink,line,fill]=dependencyColors[kind];
  const path='M'+x+' '+left+' V'+(y-16)+' q0 16 16 16 H'+(z-16)+' q16 0 16 -16 V'+right;
  return `<g tabindex="0" role="img" class="dependency" data-term="dependency" data-kind="${kind}" data-pair="${esc(pair)}" data-evidence="${esc(evidence)}" aria-label="${esc(pair)}">
   <path d="${path}" fill="none" stroke="transparent" stroke-width="13"/>
   <path d="${path}" class="thread" fill="none" stroke="${line}" stroke-width="2.5" stroke-linecap="round"${kind==='fronting'||arc.gap?' stroke-dasharray="5 5"':''}/>
   <circle cx="${x}" cy="${left}" r="4.5" fill="${line}" stroke="white" stroke-width="1.5"/>
   <circle cx="${z}" cy="${right}" r="${arc.gap?5:4.5}" fill="${arc.gap?'white':line}" stroke="${arc.gap?line:'white'}" stroke-width="${arc.gap?2.5:1.5}"/>
   <rect x="${mid-w/2}" y="${y-12}" width="${w}" height="24" rx="12" fill="${fill}" stroke="${line}"/>
   <text x="${mid}" y="${y+4.5}" fill="${ink}" style="font:650 13px system-ui,sans-serif"${kind==='particle'?'':' class="dependency-type"'}>${esc(label)}</text>
  </g>`;
 }).join('');
 return {svg,height:lanes.length*34};
}
const gapColors=['#8b4600','#d6872c','#fff0d5'],sharingColors=['#993453','#d75b86','#ffebf1'];
const dependencyColors={
 verbGap:gapColors,auxGap:gapColors,perfectGap:gapColors,
 sharedObject:sharingColors,sharedVerb:sharingColors,split:sharingColors,subjectGap:sharingColors,
 particle:['#6022a1','#9554d8','#f1e5ff'],
 bracket:['#1258a3','#448ae0','#e4f2ff'],
 fronting:['#006456','#169989','#dcf8f2']
};
const literature=$('literature');
try{if(localStorage.getItem('ace.literature')==='on')literature.setAttribute('aria-pressed','true')}catch{}
literature.onclick=()=>{
 const enabled=literature.getAttribute('aria-pressed')!=='true';
 literature.setAttribute('aria-pressed',String(enabled));
 try{localStorage.setItem('ace.literature',enabled?'on':'off')}catch{}
 render();
};
function studyLine(panel,row){
 const {leaves,hits}=studyAnchors(row.tree,meaningOf(row),dependencies(row));
 const line=document.createElement('div');
 line.className='study-line';
 panel.append(line);
 if(!hits.size){
  line.textContent=L('Für diese Analyse ist noch keine Literatur zugeordnet.','No references are linked to this reading yet.');
  return;
 }
 const name=h=>L(...studyTopics[h.topic]);
 const filter=document.createElement('select'),sentence=document.createElement('span');
 const topics=[...new Set([...hits.values()].flat().map(h=>h.topic))];
 const title=L('Alle Phänomene','All phenomena');
 filter.setAttribute('aria-label',L('Literatur nach Phänomen filtern','Filter literature by phenomenon'));
 filter.add(new Option(title+' ('+topics.length+')',''));
 const topicName=topic=>name({topic});
 for(const topic of topics.sort((a,b)=>topicName(a).localeCompare(topicName(b),language)))
  filter.add(new Option(topicName(topic),topic));
 filter.hidden=topics.length<2;
 line.append(filter,sentence);
 filter.onchange=()=>{
  sentence.replaceChildren();
  const controls=new Map();
  for(const n of leaves){
   if(sentence.childNodes.length)sentence.append(' ');
   const entries=hits.get(n)?.filter(h=>!filter.value||h.topic===filter.value);
   if(!entries?.length){sentence.append(n.word);continue}
   const b=document.createElement('button');
   b.type='button';
   const label=document.createElement('span');
   label.textContent=n.word;b.append(label);
   b.title=entries.map(name).join(' · ');
   b.setAttribute('aria-label',n.word+' · '+b.title);
   b.setAttribute('aria-haspopup','dialog');
   controls.set(n,b);
   const highlight=on=>{
    for(const h of entries)for(const p of h.parts)controls.get(p).classList.toggle('related',on);
   };
   b.onfocus=b.onmouseenter=()=>highlight(true);
   b.onblur=b.onmouseleave=()=>highlight(false);
   b.onclick=()=>dialog(L('Literatur','Literature'),entries.map(h=>{
    const phrase=h.phrase||h.parts.map(p=>p.word).join(' ');
    return '<section class="study"><b>'+esc(name(h))+'</b> · '+esc(phrase)+
     '<small>'+esc(h.evidence)+'</small>'+studyTopics[h.topic][2].map(key=>{
      const [author,title,url,location]=studies[key];
      const format=url.startsWith('https://doi.org/')?'DOI':url.includes('.pdf')||url.startsWith('https://d-nb.info/')?'PDF':L('Publikation','Publication');
      return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+' ↗</a>'+
       '<small>'+esc(author)+' · '+(location?esc(location)+' · ':'')+format+'</small>';
     }).join('')+'</section>';
   }).join(''));
   sentence.append(b);
  }
 };
 filter.onchange();
}
const fieldSelection=new WeakMap();
function treeFields(panel,row,geo,stage){
 const {nodes,baseline,width}=geo;
 const clauses=schoolModel(row.tree,meaningOf(row)).flatMap(part=>fieldRows(part).map(c=>({...c,part})));
 const head=document.createElement('div');head.className='field-head';panel.insertBefore(head,stage);
 const info=document.createElement('strong'),note=document.createElement('span');
 const select=document.createElement('select');
 select.setAttribute('aria-label',L('Teilsatz auswählen','Select clause'));
 if(clauses.length>1){
  clauses.forEach(({part,group},i)=>{
   const label=part.depth?L(...schoolRoles[part.kind].slice(0,2)):L('Hauptsatz','Main clause');
   select.add(new Option((i+1)+' · '+label+' — '+group.map(u=>u.text).join(' '),i));
  });
  select.selectedIndex=fieldSelection.get(row)||0;
  head.append(select);
 }
 head.append(info,note);
 const captions=nodes.map(({x,textWidth,caption,whole},i)=>({x,textWidth,caption,whole,i})).filter(t=>t.caption);
 const bottom=geo.height-32;
 const colors={pre:['#235a9d','#e6f1ff'],middle:['#10685e','#dff6f0'],left:['#6741a5','#efe9fc']};
 colors.post=colors.pre;colors.right=colors.left;
 const height=clauses.some(c=>c.fields)&&!captions.some(t=>t.whole)?30:0;
 function bind(svg){
  const layer=svg.querySelector('.tree-fields');
  const branches=Array.from(svg.querySelectorAll('[data-n],[data-caption],[data-edge]'));
  let pinned;
  function show(){
   const {fields,type}=clauses[Math.max(0,select.selectedIndex)];
   pinned=null;layer.replaceChildren();
   branches.forEach(el=>el.classList.remove('field-hit'));
   info.textContent=fields?L(...fieldTypes[type]):L('Keine eindeutige Feldergliederung','No clear field structure');
   note.textContent='';
   if(!fields)return;
   const {members,mixed}=treeFieldMap(fields,nodes);
   const empty=['pre','left','middle','right','post'].filter(k=>!fields[k]).map(k=>L(...fieldNames[k]));
   if(empty.length)note.textContent=L('Unbesetzt · ','Empty · ')+empty.join(', ');
   if(mixed.size)note.textContent=L('Für Feldgrenzen die Phrase aufklappen','Expand the phrase to see field boundaries');
   if(!height)return;
   const runs=[];
   // Bisect free space between text edges, even for unequal word lengths.
   let x=3;
   captions.forEach((t,i)=>{
    const key=members.get(t.i),next=captions[i+1];
    const end=next?(t.x+t.textWidth/2+next.x-next.textWidth/2)/2:width-3;
    if(key){
     if(runs.at(-1)?.end===x&&runs.at(-1).key===key)runs.at(-1).end=end;
     else runs.push({key,x,end});
    }
    x=end;
   });
   layer.innerHTML=runs.map(({key,x,end})=>{
    const [ink,wash]=colors[key]||['#495773','#edf0f5'];
    const label=L(...fieldNames[key]),w=end-x-6,mid=(x+end)/2;
    const size=Math.min(15,14*(w-6)/textWidth(label));
    return `<g data-field="${key}" role="button" tabindex="0" aria-pressed="false" aria-label="${esc(label)}">
     <rect x="${x+3}" y="${baseline-25}" width="${w}" height="${bottom-baseline+67}" rx="12" fill="${wash}" stroke="${ink}" stroke-opacity=".3"/>
     <path d="M${x+11} ${bottom+14}H${end-11}" stroke="${ink}" stroke-opacity=".25"/>
     <text x="${mid}" y="${bottom+33}" fill="${ink}" style="font:650 ${size}px system-ui,sans-serif">${esc(label)}</text>
    </g>`;
   }).join('');
   function highlight(key){
    for(const el of branches){
     const i=+(el.dataset.n??el.dataset.caption??el.dataset.edge);
     el.classList.toggle('field-hit',!!key&&members.get(i)===key);
    }
    for(const g of layer.children){
     g.classList.toggle('active',g.dataset.field===key);
     g.setAttribute('aria-pressed',String(g.dataset.field===pinned));
    }
   }
   for(const g of layer.children){
    const key=g.dataset.field;
    g.onmouseenter=g.onfocus=()=>highlight(key);
    g.onmouseleave=g.onblur=()=>highlight(pinned);
    g.onclick=e=>{
     e.stopPropagation();pinned=pinned===key?null:key;highlight(pinned);
    };
   }
  }
  select.onchange=()=>{fieldSelection.set(row,select.selectedIndex);show()};
  show();
 }
 return {height,bind};
}
function createPane(panel,r,side){
 if(literature.getAttribute('aria-pressed')==='true')studyLine(panel,r);
 const stage=document.createElement('div');stage.className='stage';stage.tabIndex=0;
 stage.setAttribute('aria-label','Syntaxbaum '+(side?'B':'A')+' – mit Pfeiltasten scrollen');
 panel.append(stage);
 const links=linkToggle.getAttribute('aria-pressed')==='true'?dependencies(r):[];
 const geo=layout(wrapTree(r.tree,side),Math.max(150,(stage.clientWidth||900)-64),links.length);
 const {nodes,edges,width,baseline}=geo;
 const fields=fieldsEnabled()?treeFields(panel,r,geo,stage):null;
 const layer=dependencyLayer(links,nodes,baseline,width,fields?.height?geo.height+fields.height-32:0);
 const height=geo.height+layer.height+(fields?.height||0);
 const positions=new Map(nodes.map((t,i)=>[t,i]));
 function link(a,b){
   const middle=a.y+Math.min(48,(b.y-a.y)*.6), color=comparing&&b.delta?(side?'#e9974c':'#7b82ed'):'#acbad1';
   return '<path data-edge="'+positions.get(b)+'" d="M'+a.x+' '+(a.y+15)+' C'+a.x+' '+middle+' '+b.x+' '+middle+' '+b.x+' '+(b.y-15)+'" stroke="'+color+'" stroke-width="2" fill="none"/>';
 }
 const content=edges.map(([a,b])=>link(a,b)).join('')+(fields?'<g class="tree-fields"></g>':'')+nodes.map((t,i)=>{
   const {x,y,w,delta,title,display,node,chain}=t;
   const [,fg,bg,line]=!comparing?palette[treeCategory(display||node.label)]:!delta?palette.X:side?palette.P:palette.S;
   const changed=chain.filter(n=>comparing&&!structure(rows[ranks[1-side]]).has(signature(n)));
   const caption=t.caption||'';
   // Only the last node of an expanded leaf chain is a lexical entry.
   const lexeme=chain.at(-1);
   const label=caption?`<text${t.whole?' class="sentence"':''} data-caption="${i}" y="${baseline-y}" style="font:${captionFont}" fill="${t.accent?.[0]||'#1d2d49'}">${captionMarkup(t.lines)}</text>`:'';
   const captionSVG=lexeme.word ? `<g class="lexeme" data-rules="${esc(lexeme.rule)}" data-label="${esc(lexeme.label)}" role="button" tabindex="0" data-lexeme="${i}"
     aria-label="${esc(caption+' – Lexikoneintrag '+lexeme.rule)}">
     <rect x="-${Math.max(24,t.textWidth/2+6)}" y="${baseline-y-22}" width="${Math.max(48,t.textWidth+12)}" height="${34+lineHeight*(t.lines.length-1)}" rx="9" fill="${t.accent?.[2]||'transparent'}"/>
     ${label}</g>` : `<g><title>${esc(caption)}</title>${label}</g>`;
   return `<g transform="translate(${x} ${y})">
   ${caption?`<path d="M0 20V${baseline-y-21}" stroke="#a6b6cf" stroke-width="1.5" stroke-dasharray="4 4"/>
   ${captionSVG}`:''}
   <g class="node"${display?' data-display="'+display+'"':''} data-rules="${esc(chain.map(n=>n.rule).join(' → '))}" data-label="${esc(node.label)}" data-n="${i}" tabindex="0" role="button" aria-label="${esc(title+' '+words(node)+' – Merkmale')}">
   <rect x="${-w/2}" y="-16" width="${w}" height="37" rx="15" fill="${line}"/>
   <rect class="face" x="${-w/2}" y="-19" width="${w}" height="37" rx="15" fill="${bg}" stroke="${delta?fg:'none'}" stroke-width="2"/>
   <text y="5" fill="${fg}" style='font:${nodeFont}'>${esc(title)}</text>
   ${changed.length?`<circle cx="${w/2-1}" cy="-15" r="5" fill="${fg}" stroke="white" stroke-width="1.5"/>`:''}
   </g>
   ${t.branch?`<g class="fold" tabindex="0" role="button" aria-expanded="${!t.folded}" aria-label="${esc(words(node))} ${t.folded?'aufklappen':'zuklappen'}" data-fold="${i}" transform="translate(0 22)">
   <title>${t.folded?'Phrase ausklappen':'Phrase einklappen'}</title><circle r="10" fill="white" stroke="${line}" stroke-width="2"/>
   <path stroke="${fg}" stroke-width="2.4" stroke-linecap="round" d="M-4 0h8${t.folded?'M0 -4v8':''}"/></g>`:''}</g>`;
 }).join('');
 const leaf=nodes.at(-1);
 const drawing=leaf.whole?'<g>'+content+'</g>':content+layer.svg;
 stage.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" text-anchor="middle"><g>'+drawing+'</g></svg>';
 const svg=stage.firstChild;
 fields?.bind(svg);
 const pane={stage,svg,width,height,nodes,linked:!!layer.height||!!fields?.height,scale:1,x:0,y:0};
 if(leaf.whole){
  pane.reflow=sentenceLayout(pane,leaf);
  pane.reflow();
 }
 const track=document.createElement('div');
 track.className='scrolltrack';track.hidden=true;
 track.innerHTML='<div class="thumb"></div>';
 panel.append(track);
 pane.track=track;
 function sync(){
  pane.x=pane.left-stage.scrollLeft;
  pane.y=pane.top-stage.scrollTop;
  const range=stage.scrollWidth-stage.clientWidth;
  track.hidden=range<2;
  if(range<2)return;
  const width=Math.max(34,track.clientWidth*stage.clientWidth/stage.scrollWidth);
  track.firstChild.style.width=width+'px';
  track.firstChild.style.left=(track.clientWidth-width)*stage.scrollLeft/range+'px';
  track.title='Horizontal scrollen · '+Math.round(100*stage.scrollLeft/range)+' %';
  translate(track,'title');
 }
 pane.sync=sync;
 stage.onscroll=sync;
 let offset;
 function slide(e){
  const x=e.clientX-track.getBoundingClientRect().left-offset;
  stage.scrollLeft=x*(stage.scrollWidth-stage.clientWidth)/(track.clientWidth-track.firstChild.offsetWidth);
 }
 track.onpointerdown=e=>{
  track.setPointerCapture(e.pointerId);
  offset=e.target===track?track.firstChild.offsetWidth/2:e.clientX-track.firstChild.getBoundingClientRect().left;
  slide(e);
 };
 track.onpointermove=e=>{if(track.hasPointerCapture(e.pointerId))slide(e)};
 let drag,moved=false;
 stage.onpointerdown=e=>{
   moved=false;
   if(e.pointerType==='touch'||e.target.closest('[role=button]')||e.button!==0)return;
   if(e.clientX-stage.getBoundingClientRect().left>=stage.clientWidth)return;
   drag=[e.clientX+stage.scrollLeft,e.clientY+stage.scrollTop];stage.setPointerCapture(e.pointerId);
 };
 stage.onpointermove=e=>{
   if(!drag)return;
   moved=true;stage.scrollLeft=drag[0]-e.clientX;stage.scrollTop=drag[1]-e.clientY;
 };
 stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=()=>drag=null;
 stage.onwheel=e=>{
   if(e.ctrlKey||e.metaKey){
    e.preventDefault();
    const rect=stage.getBoundingClientRect();
    zoomAt(pane,pane.scale*Math.exp(-e.deltaY*.003),e.clientX-rect.left,e.clientY-rect.top);
   }else if(!e.deltaX&&e.deltaY&&(e.shiftKey||stage.scrollHeight<=stage.clientHeight+1)){
    e.preventDefault();stage.scrollLeft+=e.deltaY*(e.deltaMode===1?18:1);
   }
 };
 stage.onkeydown=e=>{
   if((e.key==='Enter'||e.key===' ')&&e.target.closest('[role=button]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
 };
 stage.onclick=e=>{
   if(moved&&e.detail)return;
   const g=e.target.closest('[role=button]');if(!g)return;
   if(g.hasAttribute('data-fold'))toggle(side,nodes[g.dataset.fold]);
   else if(g.hasAttribute('data-lexeme')){
    const t=nodes[g.dataset.lexeme];
    inspect(side,t,t.chain.length-1);
   }else {
    const t=nodes[g.dataset.n];
    const position=t.delta?t.chain.findIndex(n=>!structure(rows[ranks[1-side]]).has(signature(n))):0;
    inspect(side,t,position);
   }
 };
 stage.ondblclick=e=>{
   const g=e.target.closest('[data-n]');if(g&&nodes[g.dataset.n].branch)toggle(side,nodes[g.dataset.n]);
 };
 return pane;
}
function toggle(side,t){
 const f=folds[side];
 const old=panes;
 const x=old[side].x+t.x*old[side].scale,y=old[side].y+t.y*old[side].scale;
 if(!f.delete(t.node.id))f.add(t.node.id);
 render();
 panes.forEach((p,i)=>{
  const position=p.nodes.find(item=>item.node.id===t.node.id);
  p.scale=old[i].scale;
  p.x=i===side&&position?x-position.x*p.scale:old[i].x;
  p.y=i===side&&position?y-position.y*p.scale:old[i].y;
  transform(p);
  if(i===side&&position?.folded){
   // Keep the clicked node anchored unless the caption would be clipped.
   const region=p.stage.getBoundingClientRect();
   const caption=p.svg.querySelector('[data-caption="'+p.nodes.indexOf(position)+'"]');
   const box=caption.getBoundingClientRect();
   const dx=Math.min(0,box.left-region.left-12)||Math.max(0,box.right-region.right+12);
   const dy=Math.max(0,box.bottom-region.bottom+24);
   p.stage.scrollBy(dx,dy);
   p.sync();
  }
 });
}
function transform(p){
 p.reflow?.();
 const {stage,svg,scale}=p;
 const w=Math.ceil(p.width*scale)+32,h=Math.ceil(p.height*scale)+44;
 svg.style.width=w+'px';svg.style.height=h+'px';
 const sw=Math.max(w,stage.clientWidth),sh=Math.max(h,stage.clientHeight);
 svg.style.width=sw+'px';svg.style.height=sh+'px';
 p.left=(sw-p.width*scale)/2;p.top=(sh-p.height*scale)/2;
 svg.firstChild.setAttribute('transform',`translate(${p.left} ${p.top}) scale(${scale})`);
 stage.scrollLeft=p.left-p.x;stage.scrollTop=p.top-p.y;p.sync();
 const values=panes.map(q=>Math.round(q.scale*100)+'%');
 $('zoom').textContent=values[0]||'100%';
 $('zoom').title='Originalgröße · '+values.join(' / ');
 translate($('zoom'),'title');
}
$('jump').onclick=()=>{
 if(!changes.length)return;
 changeIndex=(changeIndex+1)%changes.length;
 const target=changes[changeIndex];
 for(const p of panes){
  const distance=t=>Math.abs(t.node.start-target.start)+Math.abs(t.node.end-target.end);
  const t=p.nodes.reduce((a,b)=>distance(b)<distance(a)?b:a);
  p.scale=1.12;
  p.x=p.stage.clientWidth/2-t.x*p.scale;
  p.y=p.stage.clientHeight/2-t.y*p.scale;
  transform(p);
  p.svg.querySelector('[data-n="'+p.nodes.indexOf(t)+'"]').focus({preventScroll:true});
 }
 $('jump').textContent='Unterschied '+(changeIndex+1)+' / '+changes.length+' →';
 translateUI($('toolbar'));
};
function zoomAt(p,scale,x=p.stage.clientWidth/2,y=p.stage.clientHeight/2){
 const s=Math.max(.04,Math.min(4,scale));
 p.x=x-(x-p.x)*s/p.scale;p.y=y-(y-p.y)*s/p.scale;p.scale=s;transform(p);
}
function fit(entire=true){
 if(!panes.length)return;
 const scale=Math.min(1.4,...panes.map(p=>Math.min((p.stage.clientWidth-34)/p.width,(p.stage.clientHeight-46)/p.height)));
 // Leave long trees scrollable. Make room for the links beneath a medium tree.
 const floor=panes.some(p=>p.linked)?Math.max(fieldsEnabled() ? .62 : .76,Math.min(.9,...panes.map(p=>(p.stage.clientHeight-44)/p.height))):.9;
 panes.forEach(p=>{
  p.scale=Math.max(entire ? .02 : floor,scale);
  p.x=entire?(p.stage.clientWidth-p.width*p.scale)/2:16;
  p.y=entire?(p.stage.clientHeight-p.height*p.scale)/2:22;
 });
 panes.forEach(transform);
}
function textPanel(panel,r){
 const area=document.createElement('div');area.className='textview';panel.append(area);
 if(view==='raw'){
  area.innerHTML='<h3 tabindex="0" data-term="MRS">SimpleMRS</h3><pre>'+esc(r.mrs)+'</pre><h3 tabindex="0" data-term="UDF">Ableitung · UDF</h3><pre>'+esc(r.udf)+'</pre>';return;
 }
 showSemantics(area,r);
}
// Parse ACE's LUI notation once. A reference has its own occurrence path,
// but resolves to the same typed value as the numbered definition.
function parseMatrix(raw){
 const tokens=raw.match(/#D\[|<\d+>=?|"(?:(?:\\.)|[^"\\])*"|[^\s\]]+|\]/g)||[];
 let i=0;
 const values=[], definitions=new Map(), occurrences=new Map();
 function read(key='',parent=null){
  const path=parent?[...parent.path,key]:[];
  const n={key,parent,path,id:values.length,fields:[]};
  values.push(n);
  if(/^<\d+>=?$/.test(tokens[i])){
   const token=tokens[i++];
   n.tag=token.match(/\d+/)[0];
   if(!occurrences.has(n.tag))occurrences.set(n.tag,[]);
   occurrences.get(n.tag).push(n);
   if(!token.endsWith('=')){n.ref=true;return n}
   definitions.set(n.tag,n);
  }
  if(tokens[i++]!=='#D[')throw Error('AVM-Format');
  n.type=tokens[i++];
  while(i<tokens.length&&tokens[i]!==']'){
   const field=tokens[i++];
   if(!field.endsWith(':'))throw Error('AVM-Attribut');
   n.fields.push(read(field.slice(0,-1),n));
  }
  if(tokens[i++]!==']')throw Error('AVM-Ende');
  return n;
 }
 const root=read();
 if(i!==tokens.length||[...occurrences.keys()].some(k=>!definitions.has(k)))throw Error('AVM-Verweis');
 const resolve=n=>n?.ref?definitions.get(n.tag):n;
 const field=(n,key)=>resolve(n)?.fields.find(v=>v.key.toUpperCase()===key);
 // Only abbreviate a list when the terminating null or shared tail is known.
 function sequence(value){
  const n=resolve(value);
  const diff=n.type==='*diff-list*';
  const tail=diff?resolve(field(n,'LAST')):null;
  let cell=diff?resolve(field(n,'LIST')):n;
  const items=[],seen=new Set();
  while(cell&&!seen.has(cell)){
   if(diff?cell===tail:cell.type==='*null*')return {items,diff};
   if(cell.type!=='*cons*'||cell.fields.length!==2)break;
   seen.add(cell);
   const first=field(cell,'FIRST');
   if(!first)break;
   items.push(first);cell=resolve(field(cell,'REST'));
  }
  return null;
 }
 return {root,values,resolve,field,sequence,occurrences};
}

function avm(raw,parents={}){
 const {root,values,resolve,field,sequence,occurrences}=parseMatrix(raw);
 const cont=field(field(field(root,'SYNSEM'),'LOC'),'CONT');
 const widget=document.createElement('section');
 widget.className='matrix-reader';
 widget.innerHTML=`
 <div class="av-tools">
  <div class="av-modes"><button data-mode="core">Kern</button><button data-mode="sem" ${cont?'':'disabled'}>Semantik</button><button data-mode="all">Alle Merkmale</button></div>
  <input type="search" placeholder="Merkmal oder Typ …" aria-label="Merkmal, Typ oder Pfad suchen">
  <button data-action="reset" title="Ansicht zurücksetzen" aria-label="Ansicht zurücksetzen">↺</button>
 </div>
 <div class="av-links" hidden></div>
 <div class="av-paper" tabindex="0" aria-label="Attribut-Wert-Matrix"><div class="av-sheet"></div></div>
 <div class="av-footer"><span>Mauszeiger oder Tippen für Erklärungen · Zahl für Bezüge</span>
 <button data-action="smaller" aria-label="Schrift verkleinern">−</button><output>100 %</output><button data-action="larger" aria-label="Schrift vergrößern">+</button></div>`;
 const paper=widget.querySelector('.av-paper'), sheet=widget.querySelector('.av-sheet');
 const links=widget.querySelector('.av-links'),search=widget.querySelector('input');
 let mode='core',scale=100,marked='',focusId=-1;
 const opened=new Map(),showAll=new Set();
 // The overview is a projection of actual GG attributes. All paths
 // (including implementation attributes) remain available in full mode.
 const projection={
  '':['SYNSEM','MORPH','ARGS'],
  'SYNSEM':['LOC','NONLOC'],
  'SYNSEM.LOC':['CAT','CONT','UNIAGR'],
  'SYNSEM.LOC.CAT':['HEAD','SUBJ','SPR','SUBCAT','COMPS','VCOMP','UCOMPS'],
  'SYNSEM.LOC.CAT.HEAD':['VFORM','CAS','MOD','PRD','V1','AUX'],
  'SYNSEM.LOC.CONT':['HOOK','KEY'],
  'SYNSEM.LOC.CONT.HOOK':['LTOP','INDEX','XARG'],
  'SYNSEM.LOC.CONT.KEY':['PRED','ARG0','ARG1','ARG2','ARG3','LBL'],
  'SYNSEM.NONLOC':['SLASH','REL','QUE']
 };
 function pathOf(n){return n.path.join('.').toUpperCase()}
 function defaultOpen(n){
  if(!n.parent)return true;
  const path=pathOf(n);
  if(mode==='all')return false;
  if(mode==='sem')return ['SYNSEM.LOC.CONT','SYNSEM.LOC.CONT.HOOK','SYNSEM.LOC.CONT.KEY'].includes(path);
  if(path==='SYNSEM.LOC.CONT.KEY')return !!field(n,'PRED');
  return ['SYNSEM','SYNSEM.LOC','SYNSEM.LOC.CAT','SYNSEM.LOC.CAT.HEAD','SYNSEM.LOC.CONT','SYNSEM.NONLOC'].includes(path);
 }
 function badge(n){
  if(!n.tag)return '';
  const label='Koreferenz '+n.tag+' · '+occurrences.get(n.tag).length+' Vorkommen';
  return `<button class="av-tag${marked===n.tag?' marked':''}" data-tag="${n.tag}" aria-label="${label}">${n.tag}</button>`;
 }
 function typeText(n,interactive=false){
  const text=resolve(n).type;
  const attrs=' data-type="'+n.id+'"'+(interactive?'':' tabindex="0"');
  if(text.startsWith('"'))return '<span class="av-string"'+attrs+'>'+esc(text)+'</span>';
  return '<i'+attrs+'>'+esc(text)+'</i>';
 }
 function toggle(n,html,isOpen,cls=''){
  return `<button class="av-toggle ${cls}" data-toggle="${n.id}" aria-expanded="${isOpen}">${html}</button>`;
 }
 function shorthand(n,list,ancestors){
  const visible=list.items.slice(0,mode==='sem'?4:2);
  const items=visible.map(item=>value(item,ancestors));
  const remaining=list.items.length-visible.length;
  if(remaining)items.push(toggle(n,'+'+remaining,false,'av-dots'));
  const text='<span class="av-angle">⟨</span>'+items.join('<span class="av-sep">, </span>')+'<span class="av-angle">⟩</span>';
  return `<span class="av-seq" data-seq="${n.id}" tabindex="0">${text}</span>`+
   (remaining||!resolve(n).fields.length?'':toggle(n,'…',false,'av-dots'));
 }
 function value(n,ancestors){
  const v=resolve(n),tag=badge(n),name=typeText(n,!!v.fields.length&&!ancestors.has(v)&&n!==root&&!(mode==='sem'&&n===cont)),path=pathOf(n);
  if(ancestors.has(v))return tag+name;
  const open=opened.get(n.id)??defaultOpen(n);
  const list=mode!=='all'&&!open?sequence(n):null;
  if(list){
   const path=new Set(ancestors);path.add(v);
   return tag+shorthand(n,list,path);
  }
  if(!v.fields.length)return tag+name;
  if(!open)return tag+toggle(n,name,false);
  const next=new Set(ancestors);next.add(v);
  let keys=mode==='all'?null:projection[path];
  if(mode==='sem'&&n===cont)keys=['HOOK','KEY','RELS','HCONS'];
  if(mode==='core'&&path==='SYNSEM.LOC.CONT.KEY')keys=['PRED'];
  if(mode==='core'&&path==='SYNSEM.LOC.CAT.HEAD'){
   keys=keys.filter(k=>!['*undef*','bool'].includes(resolve(field(n,k))?.type));
  }
  const fields=keys?keys.map(k=>field(n,k)).filter(Boolean):[];
  const rest=v.fields.filter(c=>!fields.includes(c));
  const compact=fields.length>0&&rest.length>0;
  const reveal=showAll.has(n.id);
  if(!compact||reveal)fields.push(...rest);
  const heading=n===root||mode==='sem'&&n===cont?name:toggle(n,name,true);
  const extra=compact?`<button class="av-more" data-more="${n.id}" aria-expanded="${reveal}" data-keys="${esc(rest.map(c=>c.key).join(', '))}">${reveal?'−':'+'}${rest.length}</button>`:'';
  const lines=fields.map(c=>`<div class="av-row${focusId===c.id?' found':''}" data-field="${c.id}">
   <span class="av-attr" tabindex="0" data-attr="${c.id}">${esc(c.key.toLowerCase())}</span>
   <div class="av-value">${value(c,next)}</div></div>`).join('');
  return tag+`<div class="av-matrix"><div class="av-heading">${heading}${extra}</div><div class="av-table">${lines}</div></div>`;
 }
 function render(){
  const start=mode==='sem'?cont:root;
  sheet.innerHTML=(mode==='sem'?'<div class="av-path">SYNSEM · LOC · CONT</div>':'')+value(start,new Set());
  translateUI(sheet);
  widget.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 }
 function reset(next){
  mode=next;opened.clear();showAll.clear();marked='';focusId=-1;
  search.value='';links.hidden=true;render();paper.scrollTo(0,0);
 }
 function paths(title,matches){
  links.hidden=false;
  links.innerHTML=`<div class="av-results"><strong>${esc(title)}</strong><button data-action="clear" aria-label="Auswahl schließen">×</button></div>`+
  matches.map(n=>`<button data-go="${n.id}"><span>${esc(pathOf(n)||'Wurzel')}</span>${typeText(n,true)}</button>`).join('');
  translateUI(links);
 }
 function reveal(n){
  mode='all';opened.clear();focusId=n.id;
  for(let a=n.parent;a;a=a.parent)opened.set(a.id,true);
  render();
  const row=sheet.querySelector('.found');
  if(row){
   const label=row.querySelector('.av-attr');
   const pos=label.getBoundingClientRect(),frame=paper.getBoundingClientRect();
   paper.scrollBy(pos.left-frame.left-56,pos.top-frame.top-frame.height/2);
  }
  else paper.scrollTo(0,0);
 }
 search.oninput=()=>{
  const q=search.value.trim().toUpperCase();
  if(!q){links.hidden=true;return}
  const hits=values.filter(n=>n.key.toUpperCase().includes(q)||resolve(n).type.toUpperCase().includes(q)||
    (q.includes('.')&&pathOf(n).includes(q))||(n.tag&&q==='#'+n.tag));
  paths(hits.length+' Treffer',hits);
 };
 search.onkeydown=e=>{if(e.key==='Enter')links.querySelector('[data-go]')?.click()};
 widget.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const {mode:next,action,go,tag,toggle:id,more}=b.dataset;
  if(next||action==='reset')return reset(next||mode);
  if(action==='clear'){
   links.hidden=true;marked='';focusId=-1;search.value='';render();return;
  }
  if(action==='smaller'||action==='larger'){
   scale=Math.min(170,Math.max(65,scale+(action==='larger'?10:-10)));
   sheet.style.fontSize=scale+'%';widget.querySelector('output').textContent=scale+' %';return;
  }
  if(go!==undefined)return reveal(values[go]);
  if(tag){
   marked=tag;search.value='';
   paths('Koreferenz '+tag+' · '+occurrences.get(tag).length+' Pfade',occurrences.get(tag));
   sheet.querySelectorAll('[data-tag]').forEach(el=>el.classList.toggle('marked',el.dataset.tag===tag));
   return;
  }
  const old=b.getBoundingClientRect(),selector=id!==undefined?'data-toggle':'data-more';
  if(id!==undefined)opened.set(+id,b.getAttribute('aria-expanded')!=='true');
  if(more!==undefined&&!showAll.delete(+more))showAll.add(+more);
  render();
  const targets=sheet.querySelectorAll('['+selector+'="'+(id??more)+'"]');
  const distance=el=>Math.abs(el.getBoundingClientRect().top-old.top);
  const target=[...targets].sort((a,b)=>distance(a)-distance(b))[0];
  if(target){
   const pos=target.getBoundingClientRect();
   paper.scrollBy(pos.left-old.left,pos.top-old.top);
   target.focus({preventScroll:true});
  }
 };
 widget.explain=el=>{
  const {attr,toggle,more,tag,seq,type,go,keys}=el.dataset;
  if(tag)return ['#'+tag,L('Gleiche Nummern stehen für ein und denselben Wert. Anklicken zeigt alle verknüpften Stellen.','Matching numbers refer to the very same value. Select to see every linked position.'),el.getAttribute('aria-label')];
  if(keys)return [el.textContent,L('Weitere Eigenschaften dieser Gruppe ein- oder ausblenden.','Show or hide additional properties of this group.'),keys];
  const n=values[attr??toggle??seq??type??go];
  const v=resolve(n),path=pathOf(n);
  if(attr!==undefined)return [n.key.toUpperCase(),feature(n.key)||valueHint(n,resolve,parents),path];
  if(seq!==undefined||el.classList.contains('av-dots')){
   const list=sequence(n);
   const count=list.items.length;
   const msg=count?L('Liste mit '+count+(count===1?' Eintrag.':' Einträgen.'),'List with '+count+(count===1?' item.':' items.')):L('Leere Liste. Hier gibt es keine Einträge.','Empty list. There are no entries here.');
   return [v.type,msg+' '+(feature(n.key)||'')+(el.classList.contains('av-dots')?L(' Anklicken öffnet die ganze Liste.',' Select to open the full list.') :''),path];
  }
  const action=toggle===undefined?'':el.getAttribute('aria-expanded')==='true'?L('Einklappen','Collapse'):L('Aufklappen','Expand');
  return [v.type,valueHint(n,resolve,parents),[action,path].filter(Boolean).join(' · ')];
 };
 render();translateUI(widget);
 return widget;
}
function closeDetail(){currentDetail++;$('drawer').hidden=true}
async function inspect(side,t,pos=0){
 const rank=ranks[side]+1,r=rows[rank-1],n=t.chain[pos];
 const request=++currentDetail, d=$('detail');
 const p=panes[side];
 $('drawer').classList.toggle('left',p&&window.innerWidth>980&&p.stage.getBoundingClientRect().left+p.x+t.x*p.scale>window.innerWidth/2);
 $('drawer').hidden=false;d.scrollTop=0;
 const other=comparing&&structure(rows[ranks[1-side]]);
 const explanation=n.word?'':specificRule(n.rule);
 d.innerHTML='<div class="detail-intro"><h2>'+esc(words(t.node))+'</h2><div class="meta">'+(n.word?'Lexikoneintrag · ':'')+'Analyse '+rank+' · <span tabindex="0" data-label="'+esc(n.label)+'">'+esc(n.label)+'</span> · <span tabindex="0" data-term="edge">Kante '+n.id+'</span> · <span tabindex="0" data-term="score">Score '+n.score.toFixed(3)+'</span></div><div class="detail-controls">'+
 '<select aria-label="Regel der Phrase"'+(explanation?' aria-describedby="rule-note"':'')+'>'+t.chain.map((k,i)=>'<option value="'+i+'" '+(pos===i?'selected':'')+'>'+esc((other&&!other.has(signature(k))?'◆ ':'')+k.rule)+'</option>').join('')+'</select>'+
 '<div class="flex">'+(t.branch?'<button id="foldDetail">'+(t.folded?'Phrase ausklappen':'Phrase einklappen')+'</button>':'')+'<button id="copyAVM" data-term="AVM" disabled>AVM kopieren</button></div></div>'+
 (explanation?'<div class="rule-note" id="rule-note" data-rule-note="'+esc(n.rule)+'">'+esc(explanation)+'</div>':'')+'</div>'+
 '<p class="meta">Merkmale werden geladen …</p><div class="avm"></div>';
 if(t.node.source){
  const note=document.createElement('div');note.className='meta projection-note';
  note.textContent=L('Vereinfachte Gruppierung. Merkmale der ACE-Regel für „'+words(n)+'“','Simplified grouping. Features of the ACE rule for “'+words(n)+'”');
  d.querySelector('.detail-intro').append(note);
 }
 translateUI(d);
 d.querySelector('select').onchange=e=>inspect(side,t,Number(e.target.value));
 if(t.branch)$('foldDetail').onclick=()=>toggle(side,t);
 try{
  if(!features.has(rank)){
   const promise=api({sentence:result.sentence,rank,route:result.search?.routes[rank-1],estimate:!!result.estimates?.length,spelling:result.spelling,sentencesOnly:result.sentencesOnly,strictCase:result.strictCase});
   features.set(rank,promise);
   promise.catch(()=>{if(features.get(rank)===promise)features.delete(rank)});
  }
  const f=await features.get(rank);
  if(request!==currentDetail)return;
  if(f.udf!==r.udf||!f.avms[n.id])throw Error('Merkmale und Ableitung stimmen nicht überein.');
  const raw=f.avms[n.id];
  d.querySelector('p').hidden=true;
  $('copyAVM').disabled=false;
  $('copyAVM').onclick=async e=>{
   try{await navigator.clipboard.writeText(raw);e.target.textContent='Kopiert'}catch{e.target.textContent='Kopieren fehlgeschlagen'}
   translateUI(d);
  };
  try{d.querySelector('.avm').append(avm(raw,f.parents))}catch{d.querySelector('.avm').innerHTML='<pre>'+esc(raw)+'</pre>'}
 }catch(e){if(request===currentDetail)d.querySelector('p').textContent=e instanceof TypeError?'Server nicht erreichbar. Öffne ACE Explorer erneut.':e.message;translateUI(d)}
}
function dialog(title,body){
 $('dialog').querySelector('strong').textContent=title;$('content').innerHTML=body;translateUI($('dialog'));$('dialog').showModal();
}
$('help').onclick=()=>dialog('ACE Explorer',L(`
<p>Gib einen deutschen Satz ein und drücke <b>Enter</b>. ACE läuft auf diesem Mac. Ein neuer Satz ersetzt das aktuelle Ergebnis.</p>
<p><b>DE / CH</b> · DE sucht „weiß“ und „Straße“ in der üblichen Schreibweise. CH sucht auch bei „weiss“ und „Strasse“ nach den Einträgen mit ß. Die Sprache der Oberfläche bleibt gleich.</p>
<p><b>Aa</b> · Die Grammatik beachtet beim Start die Groß- und Kleinschreibung. In „Lest das mal!“ ist „mal“ eine Partikel, in „Lest das Mal!“ ein Substantiv. Mit Aa wechselst du den Modus und analysierst den Satz erneut. Die Zeichensetzung bleibt in beiden Modi verbindlich.</p>
<p><b>Feldermodell</b> · In Syntaxbaum und Satzgliedern zuschaltbar. Wähle im Baum den Feldnamen unter den Wörtern, um die zugehörigen Äste hervorzuheben. Gestrichelte Felder bleiben leer. Im Baum kannst du zwischen Teilsätzen wechseln. Im <a href="https://grammis.ids-mannheim.de/terminologie/362" target="_blank" rel="noopener">uniformen Modell</a> stehen auch einleitende W- und Relativgruppen im Verbletztsatz in der linken Klammer.</p>
<p><b>Satzgliedproben</b> · Wähle in „Satzglieder“ eine Karte und eine Probe. ACE prüft die Variante erneut, auch auf eine passende Verteilung der Satzglieder. Bei der Verschiebeprobe siehst du den Feldwechsel. Die Weglassprobe kann die Verblesart verändern. Eine fehlende Analyse beweist keinen Grammatikfehler. <a href="https://grammis.ids-mannheim.de/sgt/2276" target="_blank" rel="noopener">Satzglieder und Proben beim IDS</a></p>
<p><b>Satzglieder</b> · Wähle einen Satzteil für Wortarten, Gruppenform und Funktion. Die Fragen dienen als Orientierung. Unter „Grammatischer Nachweis“ findest du die zugrunde liegende Regel und die Merkmale der Phrase. Vergleiche beide Lesarten von „Der Mann sieht die Frau mit dem Fernglas.“</p>
<p><b>Literatur</b> · Wähle im Syntaxbaum „Literatur“ und klicke in der Satzzeile auf eine markierte Stelle. Über „Alle Phänomene“ kannst du die Markierungen auf ein Thema eingrenzen. Die Quellen beschreiben das Phänomen und können andere Analysen vertreten. Erst ein Klick auf den Titel öffnet die externe Publikation oder die Verlagsseite.</p>
<p><b>Bezüge</b> · Rosa verbindet gemeinsam genutzte Satzteile. Eine gestrichelte orange Linie endet dort, wo ein Verb mitverstanden wird. Violett verbindet die Teile eines trennbaren Verbs wie „sah … ein“. Blau markiert die Verbklammer, etwa „hast … gesagt“. Die gestrichelte grüne Linie führt von einem vorangestellten Ausdruck zu seinem Verb. Zeige auf den Bogen oder tippe ihn an, um die Begründung zu lesen. Der Schalter erscheint bei passenden Analysen.</p>
<p><b>Syntaxbaum</b> · Mit − und + klappst du Phrasen zu und auf. Ein Klick auf eine Wortform öffnet direkt den Lexikoneintrag dieser Analyse. Ein Klick auf den Knoten zeigt seine Merkmale. „Kompakt“ fasst Regeln mit nur einer Tochter zusammen. Im Merkmalsfenster kannst du jede dieser Regeln einzeln wählen. Die Farbe folgt der Kategorie vor dem Schrägstrich. EPS ist eine leere Verbposition und deshalb violett.</p>
<p><b>Didaktisch</b> · Wähle im Baummenü „Didaktisch“. In „Der Mann sieht die Frau“ erscheint „sieht die Frau“ als Verbalphrase (VP). Das Subjekt „Der Mann“ steht davor. Der Tooltip zeigt auch die GG-Bezeichnung S/NP-nom-sg. Bei einem vorangestellten Objekt wie in „Den Hund sieht der Mann“ bleibt die Lücke sichtbar.</p>
<p><b>Begriffshilfe</b> · Zeige mit der Maus auf ein Kürzel im Baum, in der Matrix oder in der Semantik. Mit Tab oder durch Antippen erhältst du dieselbe Erklärung. Escape schließt sie. DE und EN ändern die Sprache der Oberfläche. Die Grammatik analysiert deutsche Sätze.</p>
<p><b>Merkmalsmatrix</b> · „Kern“ zeigt eine Auswahl. +N blendet weitere Attribute ein. Kursive Typen öffnen Teilmatrizen. Ein Klick auf eine gerahmte Nummer zeigt alle zugehörigen Pfade. „Alle Merkmale“ zeigt auch die Listenstruktur von ACE. Suche nach Attribut, Typ, Pfad oder #Nummer.</p>
<p><b>Navigation</b> · Ziehe den Baum zum Verschieben. Horizontal scrollst du mit dem Trackpad, der Leiste unter dem Baum oder Umschalt + Mausrad. Strg + Mausrad zoomt. Das Rahmensymbol passt den Baum ein.</p>
<p><b>Vergleichen</b> · Wähle A und B über den Bäumen. Farbe kennzeichnet Unterschiede bei Regel, Kategorie, Wortspanne oder Tochtergrenzen, auch in kompakten Knoten. ◆ markiert abweichende Regeln im Auswahlmenü.</p>
<p><b>Wortbedeutungen</b> · Wenn die geladenen Analysen für dasselbe Wort verschiedene erklärte Bedeutungen liefern, kannst du direkt zwischen ihnen wechseln. Das Häkchen zeigt die aktuell gewählte Bedeutung. Mehrere Analysen können dieselbe Wortbedeutung haben.</p>
<p><b>Semantik</b> · Wähle einen Baustein im Schaubild. Unter „Blick hinter die Kulissen“ siehst du die zugehörigen ACE-Daten. Die farbigen Kennungen verbinden die Einträge. Bei längeren Sätzen verbinden nummerierte Links die Teile. „Alle Beziehungen und ihre Reichweite“ erklärt auch Bezüge ohne eigenes Wort. „Offen“ bedeutet, dass diese Lesart keinen eindeutigen Bezug liefert. „MRS im Detail“ zeigt die technische Darstellung.</p>
<p><b>Lesarten</b> · „Alle Analysen“ zeigt sämtliche Ableitungen. „Eine je Bedeutung“ zeigt die erste Analyse jeder MRS-Gruppe mit ihrem ursprünglichen Rang. „Gruppiert“ lässt dich die Varianten aufklappen. Beim Vergleich der Strukturen bleiben Variablennummern, Reihenfolge der Relationen und Textpositionen unberücksichtigt. Rollen, Eigenschaften und Bezüge müssen übereinstimmen. Der JSON-Export enthält immer alle geladenen Analysen. Die Nummern entsprechen dem Rang bei ACE. Der ACE-Score gibt keine Wahrscheinlichkeit an.</p>
<p><b>Stoff im Singular</b> · Bei „Er trinkt Wasser“ zeigt der Explorer bevorzugt den Stoff im Singular. Er blendet eine Pluralvariante nur aus, wenn dieselbe Analyse auch im Singular vorliegt. „Zwei Wasser“ bleibt als Mengenangabe erhalten. „Alle Analysen“ zeigt wieder beide Varianten.</p>
<p><b>Bevorzugte Analysen</b> · Gleiche Extraktionsvarianten werden zusammengefasst. Bei konkurrierenden Bewegungslesarten erhalten ein passender Richtungsrahmen und das Perfekt den Vorzug. „Warum diese Auswahl?“ zeigt die betroffenen ACE-Ränge. Für den vollständigen Vergleich wähle „Alle Analysen“ und „ACE-Reihenfolge“.</p>
<p><b>⚡ Jev ↗</b> · Bei „Analysieren“ und Enter sendet der Explorer standardmäßig den Satz an TypeSafe. Schalte Jev vor der Analyse aus, um lokal zu bleiben. Jev schätzt Wortarten und Verbformen. ACE versucht damit, früh einen Syntaxbaum zu zeigen. Bei mehrdeutigen Verbgruppen kann ACE die vollständige Suche auf zwei oder drei Prozesse verteilen. Jev hilft bei der Wahl der Teilungsstelle. „ACE parallel“ zeigt die Prozesszahl und die gemeinsame Laufzeit. Die Zahl der Chart-Kanten umfasst alle Teilprozesse. Die vollständige Suche ersetzt die Vorschau, sobald sie fertig ist. Bei kurzen Sätzen ist die lokale Analyse häufig schneller.</p>
<p><b>Mit Jev sortieren ↗</b> · Bei aktivem Jev werden Satz und Bedeutungsunterschiede automatisch bewertet. Im Menü für die Reihenfolge kannst du zur ACE-Sortierung wechseln. Der Prozentwert gilt für die ganze Bedeutungsvariante. Mehrere Analysen können sich den Wert teilen. Beide Jev-Funktionen können API-Kosten verursachen. Die Einstellung bleibt im Browser gespeichert.</p>
<p><b>Passiv-Ranking</b> · Bei „von der Frau gesehen“ stehen Lesarten vorn, in denen die Frau diejenige ist, die sieht. Bei „von der Brücke aus“ erhält die zusammengehörige Ortsangabe Vorrang. Über „ACE-Reihenfolge“ siehst du die ursprüngliche Sortierung. Beide Ansichten enthalten dieselben Analysen.</p>
<p>ACE 0.9.34 · GG (1337) · bis 500 Analysen pro Satz</p>
<p>GG © DFKI GmbH et al. · Unabhängige Weiterentwicklung von GG 1311. <a href="/LICENSE.GG" target="_blank" rel="noopener">LGPLLR · Lizenz und Gewährleistungsausschluss</a> · <a href="https://github.com/Sprengmeister-dev/gg/tree/gg-1337" target="_blank" rel="noopener noreferrer">Quelltext GG 1337</a></p>`,`
<p>Enter a German sentence and press <b>Enter</b>. ACE runs on this Mac. A new sentence replaces the current result.</p>
<p><b>DE / CH</b> · DE looks up “weiß” and “Straße” as written. CH also looks up the entries with ß when you enter “weiss” and “Strasse”. The interface language stays the same.</p>
<p><b>Aa</b> · The grammar checks capitalization by default. In “Lest das mal!” the word “mal” is a particle. In “Lest das Mal!” it is a noun. Select Aa to switch modes and analyze the sentence again. Both modes enforce punctuation.</p>
<p><b>Field model</b> · Available in the syntax tree and constituent views. Select a field name under the words in the tree to highlight its branches. Dashed fields are empty. Use the tree’s clause selector to explore embedded clauses. In the uniform model, initial relative and interrogative phrases in verb-final clauses occupy the left bracket.</p>
<p><b>Constituent tests</b> · Select a card in Constituents and choose a test. ACE parses the variant and checks its grammatical roles. Movement shows the change in field position. Omission can change the reading of the verb. A failed parse alone is inconclusive.</p>
<p><b>Constituents</b> · Choose a phrase to see word classes, phrase form and function. The German questions are clues. Open “Grammar evidence” to inspect the rule and phrase features. Compare the two readings of “Der Mann sieht die Frau mit dem Fernglas.”</p>
<p><b>Literature</b> · Enable Literature in the tree view and select a highlighted word in the sentence. Use “All phenomena” to focus on one topic. Papers discuss the phenomenon and may propose different analyses. Select a title to open the paper or publisher’s page.</p>
<p><b>Links</b> · Pink marks shared material. A dashed orange line ends where a verb is understood. Purple connects the parts of a separable verb such as “sah … ein”. Blue marks a verb bracket such as “hast … gesagt”. A dashed green line connects a fronted expression to its verb. Hover over or tap a link to see the evidence. The toggle appears for readings with links.</p>
<p><b>Syntax tree</b> · Use − and + to collapse and expand phrases. Select a word to open its lexical entry, or a node to see its features. Compact mode groups rules with a single child. Choose each rule separately in the feature panel. Color follows the category before the slash. EPS is an empty verb position, so it is purple.</p>
<p><b>Teaching view</b> · Select “Teaching view” in the tree menu. In “Der Mann sieht die Frau”, the words “sieht die Frau” appear as a verb phrase (VP). The subject “Der Mann” comes first. The tooltip also shows the GG label S/NP-nom-sg. A fronted object, as in “Den Hund sieht der Mann”, keeps its gap label.</p>
<p><b>Definitions</b> · Hover over a label in the tree, matrix or semantics view. You can also use Tab or tap a term. Escape dismisses the explanation. DE and EN change the interface language. The grammar analyzes German sentences.</p>
<p><b>Feature matrix</b> · Core shows selected features. +N reveals more. Select an italic type to open its matrix or a boxed number to see all paths sharing that value. All features includes the internal list structure. Search by feature, type, path or #number.</p>
<p><b>Navigation</b> · Drag the tree to move it. Scroll horizontally with the trackpad, the bar below the tree or Shift + mouse wheel. Ctrl + mouse wheel zooms. The frame icon fits the tree to the window.</p>
<p><b>Compare</b> · Select A and B above the trees. Colors show differences in rules, categories, word spans or child boundaries, including compact nodes. ◆ marks differing rules in the menu.</p>
<p><b>Word senses</b> · If the loaded readings offer different glossed senses of a word, select one to switch readings. The check mark identifies the current sense. Multiple sentence readings can share a word sense.</p>
<p><b>Semantics</b> · Select a block in the diagram. Open “Behind the scenes” to see the supporting ACE data. Highlighted identifiers link the entries. Follow numbered links between parts of longer sentences. “All relations and their scope” also includes relations without a word of their own. “Unspecified” means that the reading leaves the referent open. “MRS details” shows the technical representation.</p>
<p><b>Readings</b> · “All analyses” shows every derivation. “One per meaning” shows the first analysis of each MRS group with its original rank. “Grouped” lets you expand each group. Structural comparison ignores variable numbering, relation order and character offsets. Roles, properties and links must match. JSON always includes all loaded analyses. Numbers show the original ACE ranks. The ACE score is not a probability.</p>
<p><b>Mass noun as singular</b> · For “Er trinkt Wasser” (he drinks water), the Explorer hides a plural variant only if the same analysis exists in the singular. Explicit quantities such as “zwei Wasser” (two waters) remain visible. Choose “All analyses” to see both variants.</p>
<p><b>Preferred analyses</b> · Equivalent extraction variants are collapsed. Competing motion readings favour a matched goal frame and the perfect. “Why this selection?” lists the affected ACE ranks. Select “All analyses” and “ACE order” to inspect the full output.</p>
<p><b>⚡ Jev ↗</b> · By default, Analyze and Enter send the sentence to TypeSafe. Switch Jev off before analyzing to stay local. Jev estimates word classes and verb forms. ACE uses them to try to display a syntax tree early. For ambiguous verb clusters, ACE can distribute the full search across two or three processes. Jev helps choose where to split. “Parallel ACE” shows the process count and elapsed time. Chart edges include all partitions. The full search replaces the preview as soon as it finishes. For short sentences, local analysis is often faster.</p>
<p><b>Rank with Jev ↗</b> · With Jev enabled, the sentence and differences in meaning are submitted for scoring automatically. Use the reading order menu to return to ACE order. Percentages refer to whole interpretations. Several analyses may share a score. Both Jev functions may incur API charges. Your browser remembers the setting.</p>
<p><b>Passive ranking</b> · For “von der Frau gesehen” (seen by the woman), readings in which the woman does the seeing come first. For “von der Brücke aus” (from the bridge), the full viewpoint expression takes priority. Choose “ACE order” to restore the original order. Both views contain the same analyses.</p>
<p>ACE 0.9.34 · GG (1337) · up to 500 analyses per sentence</p>
<p>GG © DFKI GmbH et al. · Independent continuation of GG 1311. <a href="/LICENSE.GG" target="_blank" rel="noopener">LGPLLR · License and warranty disclaimer</a> · <a href="https://github.com/Sprengmeister-dev/gg/tree/gg-1337" target="_blank" rel="noopener noreferrer">GG 1337 source</a></p>`));
function download(name,text,type){
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([text],{type}));
 link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
$('export').onclick=()=>{
 dialog('Export',indices().map(side=>'<button data-side="'+side+'">Syntaxbaum '+(ranks[side]+1)+' · SVG</button>').join('')+
 '<button id="saveMRS">Ausgewählte Semantik · MRS</button><button id="saveAll">Alle Analysen · JSON</button>');
 $('content').querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{
   const side=+b.dataset.side;
   const p=panes[side]||createPane(document.createElement('div'),rows[ranks[side]],side);
   const svg=p.svg.cloneNode(true);svg.removeAttribute('style');svg.firstChild.removeAttribute('transform');
   svg.setAttribute('viewBox','0 0 '+p.width+' '+p.height);svg.setAttribute('width',p.width);svg.setAttribute('height',p.height);
   svg.querySelectorAll('.fold').forEach(el=>el.remove());
   svg.querySelectorAll('.tree-fields [data-field]').forEach(el=>{
    for(const attr of ['tabindex','aria-pressed','role'])el.removeAttribute(attr);
   });
   svg.querySelectorAll('.dependency').forEach(el=>{
    const title=document.createElementNS(svg.namespaceURI,'title');
    title.textContent=semanticHint(el).join(' · ');
    el.prepend(title);el.removeAttribute('aria-describedby');
   });
   svg.querySelectorAll('[data-label]').forEach(el=>{
    const title=document.createElementNS(svg.namespaceURI,'title');
    const {label,display,rules}=el.dataset;
    title.textContent=treeDefinition(label,display,rules,$('mode').value==='full'&&el.classList.contains('node')).filter(Boolean).join(' · ');
    el.prepend(title);el.removeAttribute('aria-describedby');
   });
   download('ACE-'+(ranks[side]+1)+'.svg',new XMLSerializer().serializeToString(svg),'image/svg+xml');
 });
 $('saveMRS').onclick=()=>download('ACE.mrs',indices().map(s=>rows[ranks[s]].mrs).join('\n'),'text/plain');
 $('saveAll').onclick=()=>download('ACE.json',JSON.stringify(result,(k,v)=>['preview','signatures','jevTicket','routes'].includes(k)?undefined:v),'application/json');
};
$('close').onclick=()=>$('dialog').close();
$('dismiss').onclick=closeDetail;
$('maximize').onclick=()=>{
 const expanded=$('drawer').classList.toggle('wide');
 $('maximize').textContent=expanded?'Fensteransicht':'Vollbild';
 translateUI($('drawer').querySelector('.dhead'));
 $('maximize').setAttribute('aria-pressed',String(expanded));
};
try{
 const saved=localStorage.getItem('ace.treeMode');
 if([...$('mode').options].some(o=>o.value===saved))$('mode').value=saved;
}catch{}
$('mode').onchange=()=>{
 try{localStorage.setItem('ace.treeMode',$('mode').value)}catch{}
 folds.forEach(f=>f.clear());render();
};
const lessons=schoolExamples();
let activeExample=null;
function closeSamples(){
 $('samples').hidden=true;
 $('examples').setAttribute('aria-expanded','false');
}
function startLesson(example){
 if(busy)return;
 input.value=example.sentence;resizeInput();
 if(view!=='school')document.querySelector('[data-view="school"]').click();
 analyze(false,0,example);
}
function renderSchoolPrompt(){
 const box=$('schoolPrompt'),e=activeExample;
 box.hidden=view!=='school'||!e;
 if(box.hidden)return;
 const i=lessons.indexOf(e);
 const title=document.createElement('strong'),question=document.createElement('span');
 title.textContent=(i+1)+' / '+lessons.length+' · '+L(e.de,e.en);
 question.textContent=L(e.question,e.prompt);
 box.replaceChildren(title,question);
 for(const step of [-1,1]){
  const button=document.createElement('button');
  button.type='button';button.textContent=step<0?'←':'→';
  button.title=step<0?L('Vorheriges Beispiel','Previous example'):L('Nächstes Beispiel','Next example');
  button.setAttribute('aria-label',button.title);
  button.onclick=()=>startLesson(lessons[(i+step+lessons.length)%lessons.length]);
  box.append(button);
 }
}
function showSamples(school=true){
 const menu=$('samples');
 const tabs=document.createElement('div');tabs.className='sample-tabs';
 const list=document.createElement('div');list.className='sample-list';
 for(const [label,mode] of [[L('Satzglieder','Constituents'),true],[L('Weitere Beispiele','Other examples'),false]]){
  const tab=document.createElement('button');tab.type='button';tab.textContent=label;
  tab.setAttribute('aria-pressed',String(mode===school));
  tab.onclick=()=>{showSamples(mode);menu.querySelector('[aria-pressed=true]').focus()};
  tabs.append(tab);
 }
 for(const item of school?lessons:examples){
  const b=document.createElement('button');b.type='button';
  if(school){
   const title=document.createElement('strong'),sentence=document.createElement('span');
   title.textContent=L(item.de,item.en)+(item.targets.length===2?L(' · Vergleich',' · Compare'):'');
   sentence.textContent=item.sentence;sentence.lang='de';
   b.append(title,sentence);
   b.onclick=()=>startLesson(item);
  }else{
   b.textContent=item;
   b.onclick=()=>{input.value=item;resizeInput();analyze()};
  }
  list.append(b);
 }
 menu.replaceChildren(tabs,list);menu.hidden=false;
 $('examples').setAttribute('aria-expanded','true');
}
$('examples').onclick=()=>$('samples').hidden?showSamples():closeSamples();
document.addEventListener('click',e=>{
 if(!e.composedPath().includes($('samples'))&&!e.target.closest('#examples'))closeSamples();
 if(!e.composedPath().includes($('drawer'))&&!e.target.closest('.node,.lexeme,dialog,.languages,.school-detail button'))closeDetail();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeDetail();if(!$('samples').hidden)$('examples').focus();closeSamples()}});
const fieldsEnabled=()=>$('fields').getAttribute('aria-pressed')==='true';
try{$('fields').setAttribute('aria-pressed',String(localStorage.getItem('ace.fields')==='true'))}catch{}
$('fields').onclick=()=>{
 $('fields').setAttribute('aria-pressed',String(!fieldsEnabled()));
 try{localStorage.setItem('ace.fields',String(fieldsEnabled()))}catch{}
 render();
};
$('compare').onclick=()=>{comparing=!comparing;folds.forEach(f=>f.clear());render()};
$('filter').firstElementChild.oninput=renderList;
$('expand').onclick=()=>{folds.forEach(f=>f.clear());render()};
$('fit').onclick=fit;
$('plus').onclick=()=>panes.forEach(p=>zoomAt(p,p.scale*1.25));
$('minus').onclick=()=>panes.forEach(p=>zoomAt(p,p.scale/1.25));
$('zoom').onclick=()=>panes.forEach(p=>zoomAt(p,1));
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
 view=b.dataset.view;
 $('fields').hidden=!['school','tree'].includes(view);
 try{localStorage.setItem('ace.school',String(view==='school'))}catch{}
 document.querySelectorAll('[data-view]').forEach(el=>el.classList.toggle('active',el===b));
 render();
});
try{if(localStorage.getItem('ace.school')==='true')document.querySelector('[data-view="school"]').click()}catch{}
jevSwitch.onclick=()=>{
 const value=String(!jevEnabled());
 jevSwitch.setAttribute('aria-checked',value);
 try{localStorage.setItem('ace.jevEnabled',value)}catch{}
 showConnection();
};
document.querySelector('form').onsubmit=e=>{e.preventDefault();analyze()};
for(const button of spellingButtons)button.onclick=()=>{
 if(spelling===button.textContent||busy)return;
 spelling=button.textContent;
 try{localStorage.setItem('ace.spelling',spelling)}catch{}
 showSpelling();
 analyze();
};
sentencesOnly.onclick=()=>{
 if(busy)return;
 const value=String(sentencesOnly.getAttribute('aria-checked')!=='true');
 sentencesOnly.setAttribute('aria-checked',value);
 try{localStorage.setItem('ace.sentencesOnly',value)}catch{}
 if(input.value.trim())analyze(input.value.trim()===result?.sentence&&!!result?.estimates?.length);
};
strictCase.onclick=()=>{
 strictCase.setAttribute('aria-pressed',String(strictCase.getAttribute('aria-pressed')==='false'));
 analyze();
};
input.oninput=()=>{resizeInput();syncDiagnostic()};
input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();analyze()}};
input.onpaste=e=>{
 e.preventDefault();input.setRangeText(e.clipboardData.getData('text').replace(/\s+/g,' '),input.selectionStart,input.selectionEnd,'end');resizeInput();syncDiagnostic();
};
window.onresize=()=>{resizeInput();fit(false)};
new ResizeObserver(()=>fit(false)).observe($('panels'));
const instance=document.documentElement.dataset.instance;
let checking=false;
function showConnection(){
 $('status').lastChild.nodeValue=$('status').classList.contains('off')?' Offline':
   jevEnabled()?' ACE + Jev':L(' Lokal',' Local');
}
async function heartbeat(){
 if(checking)return;
 checking=true;
 let live=false;
 try{
  const response=await fetch('/health',{cache:'no-store'});
  live=await response.text()==='ACE Explorer / 1';
  const active=response.headers.get('X-Explorer-Instance');
  if(live&&active&&instance&&active!==instance&&!busy){
   // Keep the draft local to this tab. Never put sentence text in the URL.
   try{
    sessionStorage.setItem('ace.restart',JSON.stringify({
     text:input.value,strict:strictCase.getAttribute('aria-pressed'),
     estimate:!!result?.estimates?.length,submitted:input.value.trim()===result?.sentence
    }));
   }catch{if(input.value)return}
   location.reload();
   return;
  }
 }catch{}finally{checking=false}
 $('status').classList.toggle('off',!live);
 showConnection();
}
setInterval(heartbeat,5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)heartbeat()});
initLanguage();initDefinitions();showConnection();
let restored;
try{
 restored=JSON.parse(sessionStorage.getItem('ace.restart'));
 sessionStorage.removeItem('ace.restart');
}catch{}
input.value=restored?.text??examples[0];
if(restored?.strict)strictCase.setAttribute('aria-pressed',restored.strict);
resizeInput();
if(!restored||restored.submitted)analyze(!!restored?.estimate,restored?Date.now()+45000:0,null,null,false);
