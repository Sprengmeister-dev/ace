'use strict';
// School functions are a projection of ONE derivation. Keep the original
// node, licensing rule and anchored relations for the feature inspector.
const schoolRoles={
 subject:['Subjekt','Subject','Wer oder was?','blue'],
 reflexive:['Reflexivteil des Verbs','Inherent reflexive','','red'],
 formal:['Formales Subjekt','Formal subject','', 'blue'],
 filler:['Platzhalter','Placeholder','','grey'],
 verb:['Prädikat','Predicate','','red'],
 particle:['Prädikat · Verbzusatz','Predicate · particle','','red'],
 acc:['Akkusativobjekt','Accusative object','Wen oder was?','green'],
 dat:['Dativobjekt','Dative object','Wem?','teal'],
 gen:['Genitivobjekt','Genitive object','Wessen?','teal'],
 judge:['Bewertungsdativ','Dative of judgement','Für wen?','teal'],
 prep:['Präpositionalobjekt','Prepositional object','','green'],
 direction:['Direktivkomplement','Directional complement','Wohin?','gold'],
 agent:['Agens im Passiv','Passive agent','Von wem oder was?','teal'],
 pred:['Prädikativ','Predicative complement','Wie oder was?','pink'],
 secondary:['Sekundäres Prädikativ','Secondary predicate','In welchem Zustand?','pink'],
 time:['Temporaladverbiale','Time adverbial','Wann?','orange'],
 location:['Lokaladverbiale','Place adverbial','Wo?','gold'],
 goal:['Richtungsangabe','Direction adverbial','Wohin?','gold'],
 source:['Herkunftsangabe','Source adverbial','Woher?','gold'],
 reason:['Kausaladverbiale','Reason adverbial','Warum?','purple'],
 manner:['Modaladverbiale','Manner adverbial','Wie?','purple'],
 adverb:['Adverbiale','Adverbial','','purple'],
 neg:['Negation','Negation','','grey'],
 join:['Verknüpfung','Coordinator','','grey'],
 intro:['Einleitewort','Subordinator','','grey'],
 subjectClause:['Subjektsatz','Subject clause','Wer oder was?','blue'],
 objectClause:['Objektsatz','Object clause','Was?','green'],
 modifierClause:['Adverbialsatz','Adverbial clause','','purple'],
 causeClause:['Kausalsatz','Causal clause','Warum?','purple'],
 temporalClause:['Temporalsatz','Temporal clause','Wann?','orange'],
 relative:['Relativsatz','Relative clause','','purple'],
 infinitive:['Infinitivgruppe','Infinitive clause','','green'],
 attribute:['Attribut','Attribute','Welcher, welche, welches?','grey'],
 fragment:['Satzfragment','Fragment','','grey'],
 attribution:['Quellenangabe','Attribution','Wer sagt das?','teal'],
 duration:['Dauer','Duration','Wie lange?','orange'],
 viewpoint:['Ausgangspunkt','Viewpoint','Von wo aus?','gold'],
 role:['Rollenangabe','Role','Als was?','purple'],
 apposition:['Apposition','Apposition','','grey'],
 genAttribute:['Genitivattribut','Genitive attribute','Wessen?','grey'],
 comparisonClause:['Vergleichssatz','Comparative clause','','purple'],
 discourse:['Abtönungspartikel','Modal particle','','grey'],
 correlate:['Korrelat','Correlate','','grey'],
 tag:['Rückfrage','Question tag','','purple'],
 interjection:['Interjektion','Interjection','','grey'],
 punctuation:['Satzzeichen','Punctuation','','grey'],
 speech:['Direkte Rede','Direct speech','','green'],
 supplement:['Einschub','Parenthesis','','grey'],
 topic:['Linksversetzung','Left dislocation','','purple'],
 degree:['Gradangabe','Degree modifier','Wie sehr?','purple'],
 condition:['Bedingung','Condition','Unter welcher Bedingung?','purple'],
 concession:['Einräumung','Concession','Trotz welchen Umstands?','purple'],
 purpose:['Zweckangabe','Purpose','Wozu?','purple'],
 means:['Mittel','Means','Womit?','purple'],
 state:['Zustandsangabe','State','In welchem Zustand?','purple'],
 scale:['Gradkomplement','Scale complement','Woran?','teal'],
 result:['Resultative Ergänzung','Result complement','Mit welchem Ergebnis?','gold'],
 placeComplement:['Lokalkomplement','Place complement','Wo?','gold'],
 support:['Nominalteil des Funktionsverbgefüges','Nominal part of a support verb construction','','green'],
 comparison:['Vergleichsgruppe','Standard of comparison','Im Vergleich wozu?','purple'],
 consecutiveClause:['Konsekutivsatz','Result clause','Mit welcher Folge?','purple'],
 concessiveClause:['Konzessivsatz','Concessive clause','Trotz welchen Umstands?','purple'],
 purposeClause:['Finalsatz','Purpose clause','Wozu?','purple'],
 open:['Funktion offen','Function unresolved','','grey']
};
const schoolGoals={
 werfen:['auf','in'],stellen:['auf','in','vor','unter'],setzen:['an','auf','unter'],
 stecken:['in'],stürzen:['in'],legen:['auf','in'],bringen:['in','auf','zu','nach']
};
function schoolModel(tree,m){
 const children=new Map(),leaves=new Map(),anchored=new Map(),sections=[];
 function index(n){
  const nodes=[n,...n.children.flatMap(index)];
  children.set(n,nodes);
  const tokens=nodes.filter(x=>x.word);
  leaves.set(n,tokens);
  if(n.word){
   const [,a,b]=n.span?.match(/<(\d+):(\d+)>/)||[];
   anchored.set(n,m.rels.filter(r=>r.a>=+a&&r.b<=+b&&r.b>r.a));
  }
  return nodes;
 }
 index(tree);
 const relations=n=>leaves.get(n).flatMap(x=>anchored.get(x));
 // Compound and contraction analyses may map multiple leaves to one token.
 function text(n){
  const tokens=leaves.get(n),from=tokens[0]?.span?.match(/^<(\d+):/),to=tokens.at(-1)?.span?.match(/:(\d+)>$/);
  if(from&&to&&+to[1]<=m.chars.length)return m.chars.slice(+from[1],+to[1]).join('');
  return tokens.map(x=>x.word).join(' ');
 }
 const has=(n,re)=>children.get(n).some(x=>re.test(x.rule));
 const links=treeDependencies(tree,m);
 const isClause=n=>/^(CP|RC|W-C)($|-)/.test(n.label.split('/')[0]);
 const isNP=n=>/^NP($|-)/.test(n.label);
 const isPP=n=>/^PP($|-)/.test(n.label);
 const isVerb=n=>/^(V|EPS|VP)$/.test(n.label.split('/')[0]);
 // A fronted phrase gets its function from its gap, not its position.
 function gap(n){
  if(/^(subj|comp|isect|scop)-slash-intro/.test(n.rule))return n;
  if(/^(filler-h|rel-clause|int-clause|wh-.*h)$/.test(n.rule))return;
  for(const c of n.children){
   if(isNP(c)||isPP(c))continue;
   const found=gap(c);
   if(found)return found;
  }
 }
 function classify(n,slot,rels){
  const label=n.label.split('/')[0],nodes=children.get(n);
  const word=text(n).toLowerCase().replace(/[.,?!]+$/,'');
  if(n.rule==='aus-pp-prep'||(label==='?'&&has(n,/^aus-pp-prep$/)))return 'viewpoint';
  if(label==='DUMMY'&&/attribution-marker$|^so-parenth$/.test(n.rule))return 'intro';
  if(label==='Q-TAG')return 'tag';
  if(label==='AD-ADJ')return 'degree';
  if(label==='DUMMY'&&/^(quote|dash|colon|punct|endash|list-colon|report-colon)/.test(n.rule))return 'punctuation';
  if(/^(direct-(speech|question)|colon-(statement|question))$/.test(n.rule))return 'speech';
  if(label==='RC')return 'relative';
  if(label.startsWith('CP')||label==='W-C'||label==='S'){
   if(slot==='subj')return 'subjectClause';
   if(label==='CP-MOD'||slot==='mod'){
    if(has(n,/^weil/)&&/^weil\b/.test(word))return 'causeClause';
    if(/^(obwohl|obgleich|wenngleich)\b/.test(word))return 'concessiveClause';
    if(/^damit\b/.test(word))return 'purposeClause';
    if(/^(sodass|so dass)\b/.test(word))return 'consecutiveClause';
    return /^als\b/.test(word)?'temporalClause':'modifierClause';
   }
   return slot==='comp'?'objectClause':'open';
  }
  if(label==='DUMMY')return 'filler';
  if(slot==='subj'){
   if(/^es-expl/.test(leaves.get(n)[0].rule)&&leaves.get(n).length===1)return 'formal';
   return 'subject';
  }
  if(label==='VP'&&slot==='comp'&&has(n,/^inf-zu/))return 'infinitive';
  if(isNP(n)){
   if(/^es-expl/.test(leaves.get(n)[0].rule)&&leaves.get(n).length===1)return 'correlate';
   if(/^support-/.test(n.rule))return 'support';
   if(has(n,/-refl$/)&&!rels.some(r=>r.pos==='n'))return 'reflexive';
   if(label==='NP-A-V-Mod'||slot==='mod')return rels.some(r=>/^(tag|woche|monat|jahr|stunde|minute|sekunde)$/.test(r.lemma))?'time':'adverb';
   if(label.startsWith('NP-nom'))return slot==='comp'?'pred':'subject';
   if(label.startsWith('NP-dat')&&rels.some(r=>r.ARG0&&m.rels.some(q=>q.name==='_zu_a_rel'&&q.ARG2===r.ARG0)))return 'judge';
   return ({acc:'acc',dat:'dat',gen:'gen'})[label.split('-')[1]]||'open';
  }
  if(isPP(n)){
   const p=rels.find(r=>r.pos==='p');
   if(p?.lemma==='seit'||p?.name==='_lang_p_temp_rel')return 'time';
   if(has(n,/^als-contr-mod/))return 'role';
   if(rels.some(r=>/^clock_time/.test(r.name)&&r.ARG0===p?.ARG2))return 'time';
   if(has(n,/^(clocktime|time)-v-mod/))return 'time';
   if(p?.name==='_wie_p_compare_rel'||(p?.lemma==='als'&&p.frame==='sel'))return 'comparison';
   if(nodes.some(x=>x.label==='P-PRD'))return 'pred';
   if(p?.frame==='sel'){
    const verbs=m.rels.filter(v=>v.pos==='v'&&[v.ARG1,v.ARG2,v.ARG3,v.ARG4].some(x=>x&&(x===p.ARG2||x===p.ARG0)));
    if(p.lemma==='von'&&verbs.some(v=>v.ARG1===p.ARG2&&m.rels.some(q=>q.name==='parg_d_rel'&&q.ARG1===v.ARG0)))return 'agent';
    if(verbs.some(v=>/-scale-/.test(v.frame)))return 'scale';
    if(verbs.some(v=>/-(pressure|auf-freien-fuß)-/.test(v.frame)))return 'result';
    if(verbs.some(v=>v.lemma==='kommen'&&p.lemma==='aus'))return 'source';
    if(verbs.some(v=>/^(fahren|gehen|laufen|reisen|fliegen|ein\+treten)$/.test(v.lemma)&&['nach','in','zu'].includes(p.lemma)))return 'direction';
    if(verbs.some(v=>/-ground-/.test(v.frame)))return 'direction';
    if(verbs.some(v=>/^(stehen|liegen|sitzen|wohnen)$/.test(v.lemma)&&/^(auf|unter|in|vor|hinter|an|neben|zwischen|bei)$/.test(p.lemma)))return 'placeComplement';
    if(verbs.some(v=>v.ARG3===p.ARG2&&v.frame.startsWith('n-a-')&&schoolGoals[v.lemma]?.includes(p.lemma)))return 'direction';
    return verbs.length?'prep':'open';
   }
   if(rels.some(r=>['dofw_rel','time_rel','mofy_rel'].includes(r.name)&&r.ARG0===p?.ARG2))return 'time';
   const frames={origin:'source',means:'means',manner:'manner',state:'state',condition:'condition',basis:'adverb',request:'adverb'};
   if(frames[p?.frame])return frames[p.frame];
   if(p?.lemma==='trotz')return 'concession';
   if(p?.frame==='dir')return 'goal';
   if(p?.frame==='loc')return 'location';
   if(p?.lemma==='wegen')return 'reason';
   return slot==='mod'?'adverb':'open';
  }
  if(/^(AP|ADJ)-PRD/.test(label)){
   const result=m.rels.some(v=>v.pos==='v'&&v.frame.startsWith('result-')&&
    rels.some(r=>r.pos==='a'&&r.LBL===(m.scope.get(v.ARG2)||v.ARG2)));
   return result?'result':'pred';
  }
  if(label==='ADV'||slot==='mod'){
   if(has(n,/^mal_padv-/))return 'discourse';
   if(/^wie lange$/.test(word))return 'duration';
   if(/^wie oft$/.test(word))return 'time';
   if(has(n,/secondary-predication/))return 'secondary';
   if(rels.some(r=>r.name==='_neg_a_rel')||word==='nicht')return 'neg';
   if(rels.some(r=>r.name==='_cause_a_rel'))return 'reason';
   if(rels.some(r=>r.name==='_goal_a_rel'))return 'goal';
   if(rels.some(r=>r.name==='_source_a_rel'))return 'source';
   if(rels.some(r=>r.name==='time_rel'||/^(jetzt|gestern|heute|morgen|damals|bald|später|früher|immer|oft|nie|manchmal|heuer|nachher|neulich|vorhin|überübermorgen|heutzutage|übermorgen|vorgestern|sofort|zuerst|danach)$/.test(r.lemma))||has(n,/tadv|^wann-/))return 'time';
   if(rels.some(r=>r.name==='place_rel'||/^(hier|da|dort|draussen|draußen|oben|unten|anderswo|innen|daheim|nebenan|drüben|auswärts)$/.test(r.lemma))||has(n,/^wo[-_]/))return 'location';
   if(has(n,/^wie-/)||rels.some(r=>/^(langsam|schnell|gern|gerne|vorsichtig|leise|laut)$/.test(r.lemma)))return 'manner';
   return 'adverb';
  }
  if(label==='PART')return 'particle';
  if(label==='COORD')return 'join';
  if(label==='C'||n.rule==='zu-inf-comp')return 'intro';
  if(isVerb(n))return 'verb';
  return 'open';
 }
 function section(root,kind,depth){
  const units=[],part={root,kind,depth,units,links:[]};
  sections.push(part);
  function add(n,slot,proof,forced){
   if(/^(rc-)?left-dislocation-rule$/.test(n.rule)&&n.children.length===2){
    add(n.children[0],'',n,'topic');add(n.children[1],slot,proof);return;
   }
   // The individual questions of a series modify one event. A single
   // label for the whole coordination would discard all but one dimension.
   if(/^(wh-series|wh-adv-pp|wh-pp-adv)$/.test(n.rule)||
      (n.rule==='coord'&&n.label==='ADV'&&has(n,/whq|wann-|wo_dra|wie-/))){
    const split=x=>{
     if(/^(wh-series|wh-adv-pp|wh-pp-adv|wh-tail-.*|coord|coord-comp-non-v)$/.test(x.rule))
      x.children.forEach(split);
     else if(x.label==='COORD')add(x,'',n,'join');
     else add(x,'mod',proof);
    };
    split(n);return;
   }
   const rels=relations(n);
   let role=forced||classify(n,slot,rels);
   const previous=units.at(-1);
   if(role==='temporalClause'&&previous?.rels.some(r=>m.rels.some(q=>q.name==='comp_rel'&&q.ARG1===r.ARG0)))role='comparisonClause';
   if(role==='modifierClause'&&has(n,/^dass-mod/)&&units.some(u=>u.rels.some(r=>r.lemma==='so')))role='consecutiveClause';
   const unit={n,role,slot,proof,rels,text:text(n),attributes:[]};
   // A local comparative standard belongs inside the degree phrase.
   for(const x of children.get(n)){
    if(x.rule==='comparative-standard'&&x.children[1])unit.attributes.push(x.children[1]);
   }
   units.push(unit);
   if(n!==root&&n.children.length&&(role==='supplement'||isClause(n)||role==='infinitive'||/Clause$/.test(role))){
    section(n,role,depth+1);
   }else if(isNP(n)||isPP(n)){
    function embedded(x,parent){
     if(x.rule==='quoted-title'){
      unit.attributes.push(x);section(x,'apposition',depth+1);return;
     }
     if(parent&&/^(v1-parenthesis|v1-paren|medial-parenthetical-clause|parenthetical-clause|dash-parenthesis)/.test(parent.rule)&&parent.children[1]===x){
      unit.attributes.push(x);section(x,'supplement',depth+1);return;
     }
     if(parent&&parent.children[1]===x&&/^(enge-apposition|lockere-apposition-rule1|title-apposition|n-mod-gen-)/.test(parent.rule)){
      unit.attributes.push(x);
     }
     if(isClause(x)){
      section(x,x.label.startsWith('RC')?'relative':'attribute',depth+1);
      unit.attributes.push(x);
     }else{
      if((isPP(x)||/^AP-ATT/.test(x.label))&&x!==n&&!unit.attributes.some(y=>children.get(y).includes(x)))unit.attributes.push(x);
      x.children.forEach(c=>embedded(c,x));
     }
    }
    embedded(n);
   }
  }
  function walk(n){
   const [a,b]=n.children;
   if(!a){add(n,'',n);return}
   if(/^wh-tail-/.test(n.rule)&&b){add(a,'',n,'join');add(b,'mod',n);return}
   if(n.rule==='nominal-attribution'&&b){add(a,'',n,'intro');add(b,'',n,'attribution');return}
   if(n.rule==='colon-adjective-list'){
    walk(a);add(b,'',n,'punctuation');add(n.children[2],'',n,'supplement');return;
   }
   if(n!==root&&(isClause(n)||isNP(n)||isPP(n)||/^(ADV|PART|AP-PRD|ADJ-PRD)$/.test(n.label))){
    add(n,'',n);return;
   }
   if(n.children.length===2&&/^(rc-)?left-dislocation-rule/.test(n.rule)){
    add(a,'',n,'topic');walk(b);return;
   }
   if(b&&/^interjection-rule/.test(n.rule)){add(a,'',n,'interjection');walk(b);return}
   if(n.children.length===2&&/^(?:v1-parenthesis|medial-parenthetical-clause|parenthetical-clause|dash-parenthesis)/.test(n.rule)){
    walk(a);add(b,'',n,'supplement');return;
   }
   if(/^(filler-h|imp-filler-h|imp-object(-pl)?-h|wh-.*h|rel-clause|int-clause)$/.test(n.rule)&&b){
    const rule=gap(b);
    const slot=rule?.rule.startsWith('subj')?'subj':rule?.rule.startsWith('comp')?'comp':rule?'mod':'';
    if(isVerb(a))walk(a);
    else add(a,slot,rule||n);
    walk(b);return;
   }
   if(n.rule==='comp-s'&&b){add(a,'',n,'intro');walk(b);return}
   // UCOMPS are inherited complements. Attachment after the verbal
   // bracket and placement of a correlate do not reverse head direction.
   const rule=n.rule.replace(/^imp-/,'').replace('h-extra-','h-')
    .replace(/-(extraposed|corr)$/,'').replace('ucomp','comp').replace('adjunct','isect');
   const pair=rule.match(/^(?:h-(subj|comp|isect|scop)|(subj|comp|isect|scop)-h|v-(scop))$/);
   if(pair&&n.children.length===2){
    const slot=pair[1]||pair[2]||pair[3];
    const dep=pair[2]?a:b;
    const apply=()=>add(dep,['subj','comp'].includes(slot)?slot:'mod',n);
    if(dep===a){apply();walk(b)}else{walk(a);apply()}
    return;
   }
   if(n.rule==='inf-zu'){add(n,'',n,'verb');return}
   if(isVerb(n)&&isVerb(a)&&leaves.get(n).length===1&&!/^(eps-|.*slash-intro)/.test(n.rule)){add(n,'',n,'verb');return}
   for(const c of n.children)walk(c);
  }
  if(depth===0&&/^(NP|PP|AP|N|ADV|ADJ)(-|$)/.test(root.label))add(root,'',root,'fragment');
  else walk(root);
  for(const link of links){
   const locate=x=>units.find(u=>leaves.get(u.n).includes(x));
   const first=locate(link.left),last=locate(link.right);
   if(!first||!last||first===last)continue;
   if(link.kind!=='fronting'&&(isClause(first.n)||isClause(last.n)))continue;
   if(link.kind==='fronting'&&!isClause(last.n))continue;
   if(['bracket','particle'].includes(link.kind)&&
      !(first.role==='verb'&&['verb','particle'].includes(last.role)))continue;
   let pair=link.pair;
   if(link.kind==='bracket'){
    // Include the entire final cluster, e.g. „gesehen worden sein“.
    const end=units.indexOf(last);
    let i=end;
    while(i>units.indexOf(first)+1&&units[i-1].role==='verb')i--;
    pair=first.text+' … '+units.slice(i,end+1).map(u=>u.text).join(' ').replace(/[.,?!]+$/,'');
   }
   part.links.push({first,last,link:{...link,pair}});
  }
  // Simple coordinated predicates can have a shared subject even though
  // there is no deleted verb. Require both a syntactic and an MRS link.
  const subjects=units.filter(u=>u.role==='subject');
  if(subjects.length===1&&units.some(u=>u.role==='join')&&has(root,/^coord$/)){
   const first=subjects[0];
   const verbs=units.filter(u=>u.role==='verb').flatMap(u=>u.rels.filter(r=>r.pos==='v').map(v=>({u,v})));
   for(const c of relations(root).filter(r=>r['L-INDEX']&&r['R-INDEX'])){
    const left=verbs.find(x=>x.v.ARG0===c['L-INDEX']),right=verbs.find(x=>x.v.ARG0===c['R-INDEX']);
    if(!left||!right||left.v.ARG1!==right.v.ARG1||!first.rels.some(r=>r.ARG0===left.v.ARG1))continue;
    part.links.push({first,last:right.u,link:{kind:'subjectGap',label:'Gemeinsames Subjekt',
     pair:first.text+' → '+left.u.text+' / '+right.u.text.replace(/[.,?!]+$/,'')}});
   }
  }
 }
 section(tree,'main',0);
 return sections;
}

// Only lexical leaves are word classes. A whole NP can be one pronoun.
function schoolWords(n){
 if(!n.word)return n.children.flatMap(schoolWords);
 const label=n.label.split('/')[0];
 let type;
 if(label==='DUMMY'&&/^(quote|dash|colon|punct|endash|list-colon|report-colon)/.test(n.rule))type=L('Satzzeichen','Punctuation');
 else if(n.rule==='aus-pp-prep')type=L('Postposition','Postposition');
 else if(/attribution-marker$|^so-parenth$/.test(n.rule))type=L('Einleitewort','Subordinator');
 else if(/_ti-n$/.test(n.rule))type=L('Nomen','Noun');
 else if(label==='AD-NP')type=L('Partikel','Particle');
 else if(label==='Q-TAG')type=L('Frageanhang','Question tag');
 else if(label==='AD-ADJ')type=L('Gradpartikel','Degree particle');
 else if(label==='PP'&&/pav/.test(n.rule))type=L('Pronominaladverb','Pronominal adverb');
 else if(n.rule==='zu-inf-comp')type=L('Infinitivpartikel','Infinitive marker');
 else if(/-apprart/.test(n.rule))type=L('Präposition + Artikel','Preposition + article');
 else if(/^P($|-)/.test(label))type=L('Präposition','Preposition');
 else if(/^(V|EPS|VP)$/.test(label))type=L('Verb','Verb');
 else if(/^NP/.test(label)&&/-(pis|refl|qp|relp|qnp|expl|np|rp)/.test(n.rule))type=L('Pronomen','Pronoun');
 else if(/^(AP|ADJ)-/.test(label))type=L('Adjektiv','Adjective');
 else if(label==='ADV')type=/ptk/.test(n.rule)?L('Partikel','Particle'):L('Adverb','Adverb');
 else type=({N:L('Nomen','Noun'),D:L('Begleiter','Determiner'),C:L('Subjunktion','Subordinator'),
  COORD:L('Konjunktion','Conjunction'),PART:L('Verbpartikel','Verb particle')})[label];
 return [{word:n.word,span:n.span,type:type||L('offen','unresolved')}];
}
function schoolForm(u){
 const label=u.n.label.split('/')[0];
 const kase={nom:'Nominativ',acc:'Akkusativ',dat:'Dativ',gen:'Genitiv'}[label.split('-')[1]];
 if(u.role==='intro')return L('Einleitewort','Clause introducer');
 if(u.role==='join')return L('Bindewort','Coordinator');
 if(u.role==='infinitive')return L('Infinitivgruppe','Infinitive phrase');
 if(u.role==='supplement'&&['?','V'].includes(label))return L('Parenthese','Parenthesis');
 if(u.role==='viewpoint')return L('Zirkumpositionalgruppe','Circumpositional phrase');
 if(u.role==='speech')return L('Zitierter Satz','Quoted clause');
 if(u.role==='punctuation')return L('Interpunktion','Punctuation');
 if(u.role==='filler')return L('Vorfeld-es','Prefield es');
 if(u.role==='tag')return L('Frageanhang','Tag question');
 if(u.n.rule==='rel-clause-proj')return L('Freier Relativsatz','Free relative clause');
 if(label.startsWith('NP'))return L('Nominalgruppe','Noun phrase')+(kase?' · '+L(kase,({Nominativ:'nominative',Akkusativ:'accusative',Dativ:'dative',Genitiv:'genitive'})[kase]):'');
 if(label.startsWith('PP'))return L('Präpositionalgruppe','Prepositional phrase');
 if(/^(AP|ADJ)/.test(label))return L('Adjektivgruppe','Adjective phrase');
 if(/^(CP|RC|S$)/.test(label))return L('Teilsatz','Clause');
 if(u.role==='verb')return L('Verbform','Verb form');
 if(u.role==='particle')return L('Verbpartikel','Verb particle');
 if(label==='ADV')return L('Adverbialgruppe','Adverbial phrase');
 return label;
}
function schoolQuestion(u){
 const p=u.rels.find(r=>r.pos==='p')?.lemma?.replace('ue','ü');
 if(u.role==='pred'&&(u.n.label.startsWith('PP')||u.rels.some(r=>r.name==='unspec_loc_rel')))return 'Wo?';
 if(u.role==='time'&&u.n.label==='NP-A-V-Mod')return 'Wie lange?';
 if(u.role==='time'&&u.rels.some(r=>r.pos==='p'&&r.lemma==='seit'))return 'Seit wann?';
 if(u.role==='time'&&u.n.rule==='wh-boundary')return u.text.replace(/[.,?!]+$/,'')+'?';
 if(u.role==='prep'&&p)return ({auf:'Worauf?',an:'Woran?',für:'Wofür?',über:'Worüber?',nach:'Wonach?',mit:'Mit wem oder womit?',von:'Von wem oder wovon?',zu:'Zu wem oder wozu?'})[p]||'';
 if(u.role==='adverb'&&p==='mit')return 'Mit wem oder womit?';
 if(u.role==='time'&&/^wie oft/i.test(u.text))return 'Wie oft?';
 if(u.role==='time'&&u.rels.some(r=>/^(oft|immer|nie|manchmal)$/.test(r.lemma)))return 'Wie oft?';
 return schoolRoles[u.role][2];
}
function schoolNote(u){
 const notes={
  topic:['Die vorangestellte Gruppe wird im folgenden Satz durch ein Pronomen wieder aufgenommen.','A pronoun in the following clause resumes this phrase.'],
  supplement:['Dieser Einschub ergänzt die Aussage. Die umgebende Satzstruktur bleibt erhalten.','The parenthesis adds information within the surrounding clause.'],
  speech:['Der wiedergegebene Satz hat eine eigene innere Gliederung.','The reported sentence has its own internal structure.'],
  relative:['Der Relativsatz beschreibt einen Bezugsausdruck näher.','The relative clause modifies an antecedent.'],
  role:['Die als-Gruppe bezeichnet die Rolle, in der jemand tätig ist.','The als phrase describes the capacity in which someone acts.'],
  neg:['Die Verneinung kann sich auf den Satz oder nur auf einen Teil davon beziehen.','Negation may have scope over the clause or just one part.'],
  discourse:['Die Partikel verändert den Ton der Äusserung, zum Beispiel bei einer Aufforderung.','The particle affects the tone of the utterance, for example in a request.'],
  join:['Dieses Wort verbindet gleichrangige Wörter, Gruppen oder Sätze.','This word links coordinated words, phrases or clauses.'],
  intro:['Dieses Wort leitet den folgenden Ausdruck ein.','This word introduces the following expression.'],
  tag:['Hier wird um eine Bestätigung der vorangehenden Aussage gebeten.','The tag asks for confirmation.'],
  filler:['Dieses „es“ füllt das Vorfeld. Ein anderes Satzglied kann an seine Stelle treten.','This es fills the prefield and can be replaced by another constituent.'],
  support:['Das Nomen trägt zusammen mit dem Verb die Aussage. Beide bilden ein Funktionsverbgefüge.','The noun and the support verb jointly express the predicate.'],
  result:['Die Gruppe beschreibt das Ergebnis des Vorgangs.','The phrase describes the outcome of the event.'],
  state:['Die Gruppe nennt den Zustand, unter dem das Geschehen stattfindet.','This phrase specifies a state accompanying the event.'],
  correlate:['Dieses Wort verweist auf eine Ergänzung, die als Satz ausgedrückt wird.','This word anticipates a clausal complement.'],
  viewpoint:['Die beiden Teile „von“ und „aus“ umschliessen die Angabe des Ausgangspunkts.','The two parts von and aus enclose the starting point.'],
  placeComplement:['Die Ortsangabe ergänzt in dieser Lesart das Verb.','The location completes the verb in this reading.'],
  subject:['Das Subjekt bestimmt normalerweise Person und Zahl des finiten Verbs. Im Passiv kann es die betroffene Person oder Sache bezeichnen.','The subject usually determines agreement. In the passive it can denote the affected participant.'],
  reflexive:['Das Reflexivpronomen gehört in dieser Lesart zum Verb. Es bezeichnet keinen zusätzlichen Beteiligten.','The reflexive belongs to the verb and introduces no additional participant.'],
  formal:['„Es“ besetzt die Subjektstelle, ohne eine Person oder Sache zu bezeichnen.','“Es” fills the subject position without referring to a participant.'],
  verb:['Die Verbformen bilden den verbalen Kern des Satzes. Zusammengehörige Teile können getrennt stehen.','Verb forms make up the verbal core. Related parts can be separated.'],
  particle:['Der abgetrennte Zusatz gehört zum Verb.','The separated particle belongs to the verb.'],
  agent:['Die von-Gruppe nennt im Passiv den Urheber des Geschehens.','The von phrase identifies the agent in the passive.'],
  direction:['Das Verb bindet die ganze Präpositionalgruppe als Ziel ein. Der Kasus innerhalb der Gruppe hängt von der Präposition ab.','The verb selects the entire phrase as a destination. The preposition governs the case inside it.'],
  prep:['Das Verb verlangt in dieser Lesart eine bestimmte Präposition. Die ganze Gruppe ist das Objekt.','In this reading the verb selects a specific preposition. The whole phrase is the object.'],
  pred:['Dieser Teil schreibt jemandem oder etwas eine Eigenschaft, eine Rolle oder einen Ort zu.','This expression assigns a property, role or location to a participant.'],
  secondary:['Dieser Ausdruck beschreibt den Zustand einer beteiligten Person oder Sache während des Geschehens.','This expression describes the state of a participant during the event.'],
  judge:['Der Dativ bezeichnet die Person, aus deren Sicht etwas beurteilt wird.','The dative expresses whose perspective supplies the judgement.'],
  fragment:['Für diese Wortgruppe fehlt der Satzkontext zur Bestimmung ihrer Funktion.','This phrase lacks the sentence context needed to determine its function.'],
  open:['Diese Analyse erlaubt hier keine sichere schulgrammatische Zuordnung.','This analysis does not support a reliable school label here.']
 };
 if(notes[u.role])return L(...notes[u.role]);
 if(['acc','dat','gen'].includes(u.role))return L('Die Nominalgruppe ergänzt das Verb. Ihr Kasus unterscheidet die Objektart.','The noun phrase complements the verb. Its case distinguishes the object type.');
 if(u.role.endsWith('Clause'))return L('Der ganze Nebensatz übernimmt eine Funktion im übergeordneten Satz. Seine innere Gliederung steht weiter unten.','This entire clause has a function in the larger sentence. See below for its internal structure.');
 if(u.slot==='mod')return L('Die Angabe beschreibt die Umstände des Geschehens genauer.','The modifier specifies the circumstances of the event.');
 return '';
}
function showSchool(panel,row,side,focus=0){
 const model=schoolModel(row.tree,meaningOf(row));
 const area=document.createElement('div');area.className='school';panel.append(area);
 const title=role=>L(...schoolRoles[role].slice(0,2));
 const buttons=[];
 for(const part of model){
  const block=document.createElement('section');area.append(block);
  const heading=part.depth?title(part.kind):L('Satzglieder und Prädikat','Constituents and predicate');
  block.innerHTML='<h3>'+esc(heading)+'</h3><div class="school-line"></div>';
  const line=block.lastChild,cards=new Map();
  for(const u of part.units){
   const button=document.createElement('button'),q=schoolQuestion(u);
   button.className='school-unit sc-'+schoolRoles[u.role][3];
   button.innerHTML='<strong>'+esc(u.text)+'</strong><span>'+esc(title(u.role))+'</span>'+(q?'<small lang="de">'+esc(q)+'</small>':'');
   line.append(button);buttons.push({button,u,part});
   cards.set(u,button);
  }
  const rows=fieldsEnabled()?fieldRows(part):[];
  if(rows.length){
   line.remove();
   for(const row of rows)block.append(schoolFieldRow(row,cards));
  }
  for(const {link} of part.links){
   const bar=document.createElement('div');bar.className='school-link';
   const bracket=['bracket','particle'].includes(link.kind);
   if(bracket&&rows.some(row=>row.fields?.right))continue;
   const english={fronting:'Fronting',sharedVerb:'Shared verb',subjectGap:'Shared subject',sharedObject:'Shared object',verbGap:'Understood verb',auxGap:'Understood auxiliary',perfectGap:'Understood verb group',split:'Discontinuous constituents'};
   bar.innerHTML='<b>'+esc(bracket?L('Satzklammer','Verb bracket'):L(link.label,english[link.kind]||link.label))+'</b><span>'+esc(link.pair)+'</span>';
   block.append(bar);
  }
 }
 const detail=document.createElement('div');detail.className='school-detail';
 detail.setAttribute('aria-live','polite');
 area.append(detail);
 for(const {button,u,part} of buttons)button.onclick=()=>{
  for(const item of buttons)item.button.setAttribute('aria-pressed',String(item.button===button));
  const attrs=u.attributes.map(x=>{
   const kind=model.find(part=>part.root===x)?.kind||
    (x.label==='PP'&&x.children[0]?.rule==='als_sprep-kokom'?'comparison':x.label.startsWith('NP-gen')?'genAttribute':x.label.startsWith('NP')||x.rule==='quoted-title'?'apposition':'attribute');
   return '<p>'+title(kind)+' · '+esc(words(x))+'</p>';
  }).join('');
  // Multi-stem compounds can repeat the same surface span in GG.
  const lexical=schoolWords(u.n).filter((x,i,all)=>!i||!x.span||x.span!==all[i-1].span||x.type!==all[i-1].type).map(x=>'<span><b>'+esc(x.word)+'</b> '+esc(x.type)+'</span>').join('');
  const evidence=[u.proof.rule,u.n.label+' · '+u.n.rule,...new Set(u.rels.filter(r=>r.pos!=='q').map(r=>r.name))].join(' · ');
  detail.innerHTML='<h4>'+esc(u.text)+' · '+esc(title(u.role))+'</h4><div>'+esc(schoolForm(u))+'</div><p>'+esc(schoolNote(u))+'</p>'+attrs+
   '<div class="school-words">'+lexical+'</div><details><summary>'+L('Grammatischer Nachweis','Grammar evidence')+'</summary><code>'+esc(evidence)+'</code><button>'+L('Merkmale der Phrase','Phrase features')+'</button></details>';
  detail.querySelector('button').onclick=()=>inspect(side,{node:u.n,chain:[u.n]});
  showProbes(detail,part,u,meaningOf(row),row.humanSpans);
  if(button.matches(':focus')&&detail.getBoundingClientRect().top>area.getBoundingClientRect().bottom-90)detail.scrollIntoView({block:'nearest'});
 };
 (buttons[focus]||buttons[0])?.button.click();
 area.scrollTop=0;
}

// Select teaching examples by their analysis, never by an ACE rank.
// Each target describes the main clause followed by any embedded clauses.
function schoolExamples(){
 return [
  ['Satzgliedproben','Constituent tests','Der Mann gibt dem Kind das Buch.',
   'Wähle „dem Kind“. Was bleibt bei der Verschiebeprobe und im Passiv gleich?',
   'Select “dem Kind”. What stays the same after movement and passivization?',
   'subject verb dat acc'],
  ['Satzklammer','Verb bracket','Warum hat Peter das Buch jetzt in die Ecke geworfen?',
   'Welche Wörter bilden das Prädikat? Wohin fliegt das Buch?','Which words form the predicate? Where does the book go?',
   'reason verb subject acc time direction verb'],
  ['Vorfeld','Fronting','Den Mann sieht die Frau.',
   'Wer sieht wen? Prüfe den Kasus des ersten Satzglieds.','Who sees whom? Check the case of the first phrase.',
   'acc verb subject'],
  ['Zwei Objekte','Two objects','Dem Kind gibt der Mann das Buch.',
   'Wem gibt der Mann etwas? Was gibt er?','Who receives something? What does the man give?',
   'dat verb subject acc'],
  ['Mehrdeutigkeit','Ambiguity','Der Mann sieht die Frau mit dem Fernglas.',
   'Gehört „mit dem Fernglas“ zum Sehen oder zur Frau? Vergleiche A und B.','Does “mit dem Fernglas” describe the seeing or the woman? Compare A and B.',
   'subject verb acc adverb','subject verb acc'],
  ['Rollentausch','Swapped roles','Die Mutter sieht die Tochter.',
   'Wer ist in A das Subjekt, wer in B? Warum passen beide Lesarten?','Who is the subject in A and in B? Why are both readings possible?',
   'subject verb acc','acc verb subject'],
  ['Passiv','Passive','Die Frau wird vom Mann gesehen.',
   'Wer sieht? Wer ist das grammatische Subjekt?','Who sees? Who is the grammatical subject?',
   'subject verb agent verb'],
  ['Passiv ohne Subjekt','Subjectless passive','Dem Mann wird geholfen.',
   'In welchem Fall steht „dem Mann“? Findest du ein Subjekt?','What case is “dem Mann”? Can you find a subject?',
   'dat verb verb'],
  ['Formales Subjekt','Formal subject','Es regnet.',
   'Worauf verweist „es“ hier?','What does “es” refer to here?',
   'formal verb'],
  ['Prädikativ','Predicative complement','Peter ist müde.',
   'Welche Eigenschaft wird Peter zugeschrieben?','Which property is attributed to Peter?',
   'subject verb pred'],
  ['Präpositionalobjekt','Prepositional object','Er wartet auf den Bus.',
   'Worauf wartet er? Welche Präposition gehört zum Verb?','What is he waiting for? Which preposition goes with the verb?',
   'subject verb prep'],
  ['Ort und Zeit','Place and time','Heute spielt er im Garten.',
   'Welche Gruppe antwortet auf „Wann?“, welche auf „Wo?“','Which phrase answers “Wann?” and which answers “Wo?”',
   'time verb subject location'],
  ['Objektsatz','Object clause','Ich glaube, dass er morgen kommt.',
   'Was glaube ich? Suche dann das Subjekt im Nebensatz.','What do I believe? Then find the subject of the subordinate clause.',
   'subject verb objectClause / intro subject time verb'],
  ['Subjektsatz','Subject clause','Dass er kommt, freut mich.',
   'Was freut mich? Welche Funktion hat der ganze Nebensatz?','What pleases me? What is the function of the entire clause?',
   'subjectClause verb acc / intro subject verb'],
  ['Relativsatz','Relative clause','Der Mann, der das Buch liest, schläft.',
   'Welche Wörter gehören zum Subjekt von „schläft“? Wer liest?','Which words form the subject of “schläft”? Who is reading?',
   'subject verb / subject acc verb'],
  ['Trennbare Verben','Separable verbs','Peter ruft an und Maria hört zu.',
   'Welche beiden Verben entstehen, wenn du die Verbzusätze zuordnest?','Which two verbs do you get by matching the particles?',
   'subject verb particle join subject verb particle'],
  ['Ellipse','Ellipsis','Ich trinke Bier und du Wein.',
   'Welches Verb denkst du im zweiten Teil mit? Wie lautet es mit „du“?','Which verb is understood in the second part? How does it inflect with “du”?',
   'subject verb acc join subject acc'],
  ['Direkte Rede','Direct speech','Er fragt: „Kommst du?“',
   'Wer fragt? Suche dann das Subjekt in der zitierten Frage.','Who asks? Then find the subject in the quoted question.',
   'subject verb speech / punctuation verb subject punctuation'],
  ['Fragewörter','Question words','Wann, wo und warum schläft er?',
   'Welche drei Informationen fehlen? Welches Verb teilen sich die Fragen?','Which three details are missing? Which verb do the questions share?',
   'time location join reason verb subject'],
  ['Zustand oder Handlung','State or action','Er hat das Fenster geöffnet.',
   'Beschreibt „geöffnet“ eine Handlung oder den Zustand des Fensters?','Does “geöffnet” express an action or the state of the window?',
   'subject verb acc verb','subject verb acc secondary'],
  ['Funktionsverbgefüge','Support verb','Er nimmt Bezug auf den Brief.',
   'Welches Nomen bildet mit „nimmt“ eine Einheit?','Which noun combines with “nimmt” to express the action?',
   'subject verb support prep']
 ].map(([de,en,sentence,question,prompt,...targets])=>({de,en,sentence,question,prompt,targets}));
}

function exampleRanks(example,options,model){
 const matches=[];
 for(const i of options){
  const key=model(i).map(p=>p.units.map(u=>u.role).join(' ')).join(' / ');
  const side=example.targets.indexOf(key);
  if(side>=0&&matches[side]===undefined)matches[side]=i;
  if(example.targets.every((_,j)=>matches[j]!==undefined))return matches;
 }
 return null;
}

// Start on the point of contrast instead of a shared subject.
function exampleDifference({targets}){
 if(targets.length!==2)return 0;
 const [a,b]=targets.map(t=>t.split(' '));
 let i=0;
 while(i<Math.min(a.length,b.length)&&a[i]===b[i])i++;
 return Math.min(i,Math.min(a.length,b.length)-1);
}

// Uniform topological model (IDS grammis, Terminologie 362). Work with
// whole constituents of one clause. Nested clauses have their own rows.
function fieldRows(part){
 const verbal=u=>u.role==='verb'||u.role==='particle';
 const groups=[[]];
 for(const [i,u] of part.units.entries()){
  if(u.role==='join'&&groups.at(-1).some(verbal)&&(part.units.slice(i+1).some(verbal)||part.links.some(x=>x.link.kind==='verbGap')))groups.push([]);
  groups.at(-1).push(u);
 }
 const starts=new Set(),finalStarts=new Set(),after=new Set();
 function scan(n){
  const [a,b]=n.children;
  if(b){
   if(/^(filler-h|imp-filler-h|imp-object(-pl)?-h|wh-.*h)$/.test(n.rule))starts.add(a);
   if(/^(rel-clause|int-clause)$/.test(n.rule))finalStarts.add(a);
   if(/^h-extra-|extraposed$/.test(n.rule))after.add(b);
  }
  n.children.forEach(scan);
 }
 scan(part.root);
 function contains(n,target){
  return n===target||n.children.some(c=>contains(c,target));
 }
 return groups.map(group=>{
  const units=group.slice(),fields={};
  const take=(key,count)=>{if(count)fields[key]=units.splice(0,count)};
  while(['topic','interjection','join'].includes(units[0]?.role))
   (fields.before??=[]).push(units.shift());
  const tail=[];
  while(['tag','punctuation'].includes(units.at(-1)?.role))tail.unshift(units.pop());
  if(!units.some(u=>u.role==='verb'))return {group};
  const first=units[0];
  const infinitive=part.kind==='infinitive';
  const final=first.role==='intro'||finalStarts.has(first.n)||infinitive;
  if(final){
   if(first.role==='intro'||finalStarts.has(first.n))take('left',1);
  }else{
   // A fronted participle is not the finite verb. A wh-series may
   // occupy one initial constituent while yielding several school units.
   const front=[...starts].find(n=>contains(n,first.n));
   if(front){
    const count=units.findIndex(u=>!contains(front,u.n));
    if(count>0)take('pre',count);
   }
   if(units[0]?.role!=='verb')return {group};
   take('left',1);
  }
  const right=units.findIndex(verbal);
  if(right<0&&final)return {group};
  if(right>=0){
   take('middle',right);
   const end=units.findIndex(u=>!verbal(u));
   take('right',end<0?units.length:end);
   if(units.some(verbal))return {group};
  }else{
   // With an empty right bracket, only posit a postfield with
   // evidence for extraposition or a trailing clausal constituent.
   let end=units.length;
   while(end&&(/Clause$|^(relative|infinitive|speech)$/.test(units[end-1].role)||after.has(units[end-1].n)))end--;
   take('middle',end);
  }
  take('post',units.length);
  if(tail.length)fields.outside=tail;
  const type=infinitive?'inf':final?'final':fields.pre?'v2':fields.before?.some(u=>u.role==='join')?'shared':'v1';
  return {group,fields,type};
 });
}

const fieldNames={before:['Links außen','Left periphery'],pre:['Vorfeld','Prefield'],left:['Linke Klammer','Left bracket'],
  middle:['Mittelfeld','Middle field'],right:['Rechte Klammer','Right bracket'],post:['Nachfeld','Postfield'],outside:['Rechts außen','Right periphery']};
const fieldTypes={v2:['Verbzweit','Verb second'],v1:['Verberst','Verb first'],final:['Verbletzt','Verb final'],
  inf:['Infinitivgruppe','Infinitive clause'],shared:['Koordination','Coordination']};

// Move the original buttons, retaining their source nodes and inspector.
function schoolFieldRow({fields,type,group},cards){
 const row=document.createElement('div');
 if(!fields){
  row.className='school-line';
  row.append(...group.map(u=>cards.get(u)));
  return row;
 }
 row.className='school-fields';
 const heading=document.createElement('strong');
 heading.textContent=L(...fieldTypes[type]);row.append(heading);
 const grid=document.createElement('div');row.append(grid);
 for(const [key,label] of Object.entries(fieldNames)){
  const units=fields[key];
  if(!units&&['before','outside'].includes(key))continue;
  const cell=document.createElement('div');
  cell.dataset.field=key;
  const name=document.createElement('b');
  name.textContent=L(...label);cell.append(name);
  if(units){
   cell.style.setProperty('--weight',units.length===1?1:Math.min(9,units.length*2));
   const line=document.createElement('div');line.className='school-line';
   line.append(...units.map(u=>cards.get(u)));cell.append(line);
  }else{
   cell.className='field-empty';cell.append('–');
  }
  grid.append(cell);
 }
 return row;
}

// A field covers whole visible captions. A folded phrase that crosses a
// boundary cannot stand for either of the two fields.
function treeFieldMap(fields,nodes){
 const owners=new Map();
 function index(n,key){
  if(n.word)owners.set(n,key);
  n.children.forEach(c=>index(c,key));
 }
 for(const [key,units] of Object.entries(fields))
  for(const u of units)index(u.n,key);
 const members=new Map(),mixed=new Set(),cache=new Map(),boundary=Symbol();
 function classify(n){
  if(n.word)return owners.get(n);
  if(!cache.has(n)){
   const keys=new Set(n.children.map(classify));
   cache.set(n,keys.size===1?keys.values().next().value:boundary);
  }
  return cache.get(n);
 }
 nodes.forEach((t,i)=>{
  const key=classify(t.node);
  if(key===boundary&&t.folded)mixed.add(i);
  else if(key&&key!==boundary)members.set(i,key);
 });
 return {members,mixed};
}

// Explain one ACE-licensed repair. All syntactic claims refer to the
// candidate reading, never to a fabricated parse of the rejected input.
function repairFeedback(sentence,{kind,suggestion},reading){
 const tokens=s=>Array.from(s.matchAll(/[\p{L}\p{M}\d]+|[^\s]/gu));
 const a=tokens(sentence),b=tokens(suggestion);
 let i=0,j=a.length,k=b.length;
 while(i<j&&i<k&&a[i][0]===b[i][0])i++;
 while(j>i&&k>i&&a[j-1][0]===b[k-1][0]){j--;k--}
 const before=a.slice(i,j).join(' '),after=b.slice(i,k).join(' ');
 const clean=s=>s.replace(/[.,!?]+$/u,'');
 const titles={
  conjunction:['das oder dass?','das or dass?'],
  article:['Form des Artikels','Article form'],pronoun:['Kasus des Pronomens','Pronoun case'],
  verb:['Subjekt und Verbform','Subject and verb'],participle:['Partizip II','Past participle'],
  final:['Verbstellung im Nebensatz','Verb position in the subordinate clause'],
  second:['Verbstellung im Hauptsatz','Verb position in the main clause'],
  comma:['Kommasetzung','Comma placement'],case:['Groß- und Kleinschreibung','Capitalization'],
  caseEnd:['Satzanfang und Satzende','Sentence boundaries'],end:['Satzzeichen','Final punctuation'],
  join:['Fugen-s','Linking s'],spelling:['Schreibweise','Spelling']
 };
 const title=L(...(titles[kind]||['Mögliche Änderung','Possible change']));
 const ranges=(s,words,stop)=>{
  const start=words[i]?.index??s.length;
  return [start,stop===i?start:words[stop-1].index+words[stop-1][0].length];
 };
 const original=ranges(sentence,a,j),variant=ranges(suggestion,b,k);
 const detail={title,original,variant};
 const explain=text=>({...detail,text});
 if(kind==='conjunction')return explain(L('Hier leitet „dass“ einen Nebensatz ein. Es lässt sich an dieser Stelle nicht durch „dieses“ oder „welches“ ersetzen.','Here “dass” introduces a subordinate clause. You cannot replace it with “dieses” or “welches”.'));
 if(kind==='comma'){
  const next=b[k]?.[0],left=b[i-1]?.[0],lower=next?.toLowerCase();
  detail.references=['commaBase'];
  if(after===','&&next){
   if(['aber','sondern'].includes(lower)){
    detail.references=['commaSeries'];
    return explain(L('Vor „'+next+'“ steht hier ein Komma, weil es einen Gegensatz einleitet.','Here “'+next+'” introduces a contrast and needs a comma.'));
   }
   if(['oder','nicht'].includes(lower)){
    detail.references=['commaExtra'];
    return explain(L('Das Komma trennt die angehängte Rückfrage vom Satz.','The comma separates the question tag from the sentence.'));
   }
   detail.references=['commaClause'];
   if(/^(?:der|die|das|den|dem|deren|dessen|denen|welche[rsnm]?)$/i.test(next))
    return explain(L('Mit „'+next+'“ beginnt ein Relativsatz. Das Komma trennt ihn vom übergeordneten Satz.','“'+next+'” introduces a relative clause. A comma separates it from the surrounding clause.'));
   return explain(L('Mit „'+next+'“ beginnt ein Nebensatz. Das Komma markiert seinen Anfang.','A subordinate clause starts with “'+next+'”. The comma marks its boundary.'));
  }
  if(before===','){
   if(left?.toLowerCase()==='sehr'&&['viel','wenig'].includes(lower)){
    detail.references.push('commaSeries');
    return explain(L('„Sehr“ verstärkt „'+next+'“. Die beiden Wörter bilden zusammen eine Mengenangabe und sind keine Aufzählung. Deshalb steht dazwischen kein Komma.','“Sehr” intensifies “'+next+'”. Together they express a quantity, so no comma separates them.'));
   }
   if(reading?.tree){
    const {leaves,hits}=studyAnchors(reading.tree,{rels:[]},[]);
    const at=leaves.findIndex(n=>n.span?.startsWith('<'+variant[0]+':'));
    const group=hits.get(leaves[at])?.find(h=>h.topic==='tightGroup'&&h.parts.includes(leaves[at-1]));
    if(group)return explain(L('„'+left+'“ und „'+next+'“ gehören hier zu derselben Wortgruppe. Zwischen ihnen steht kein Komma.','“'+left+'” and “'+next+'” belong to a single phrase here. No comma separates them.'));
   }
   return explain(L('Hier lässt sich der Satz ohne das Komma analysieren.','The sentence parses without this comma.'));
  }
 }
 if(kind==='end')return explain(L('Ergänze am Satzende „'+after+'“.','Add “'+after+'” at the end.'));
 if(kind==='participle')return explain(L('Für die Perfektform brauchst du hier das Partizip II „'+after+'“ statt des Infinitivs „'+before+'“.','Use the past participle “'+after+'” in place of the infinitive “'+before+'” for the perfect.'));
 if(!reading||!['article','pronoun','verb','final','second'].includes(kind))return detail;
 const meaning=readMeaning(reading.mrs,suggestion);
 const parts=schoolModel(reading.tree,meaning);
 const offset=[...suggestion.slice(0,variant[0])].length;
 const end=[...suggestion.slice(0,variant[1])].length;
 function covers(n){
  const span=n.span?.match(/^<(\d+):(\d+)>$/);
  return span?+span[1]<end&&+span[2]>offset:n.children.some(covers);
 }
 for(const part of parts.reverse()){
  const u=part.units.find(x=>covers(x.n));
  if(!u)continue;
  const row=fieldRows(part).find(r=>r.group.includes(u));
  const group=row.group;
  const verb=group.find(x=>x.role==='verb'&&covers(x.n));
  if(kind==='final'&&verb&&row.type==='final'&&group[0].role==='intro')
   return explain(L('Im Nebensatz mit „'+group[0].text+'“ steht „'+clean(verb.text)+'“ in der rechten Satzklammer.','In the clause introduced by “'+group[0].text+'”, “'+clean(verb.text)+'” belongs in the right bracket.'));
  if(kind==='second'&&verb&&row.type==='v2'&&row.fields.left.includes(verb)){
   const pre=row.fields.pre.map(x=>x.text).join(' ');
   return explain(L('„'+pre+'“ besetzt das Vorfeld. Direkt danach folgt das finite Verb „'+clean(verb.text)+'“.','“'+pre+'” fills the prefield. The finite verb “'+clean(verb.text)+'” follows immediately.'));
  }
  if(kind==='verb'&&verb){
   const subjects=group.filter(x=>['subject','formal'].includes(x.role));
   if(subjects.length!==1)continue;
   const sub=subjects[0],name=clean(sub.text);
   const number=sub.n.label.match(/-(sg|pl)\b/)?.[1];
   const form=number==='pl'?L('Plural','plural'):number==='sg'?L('Singular','singular'):'';
   const desc=form?' ('+form+')':'';
   return explain(L('Zum Subjekt „'+name+'“'+desc+' passt hier „'+after+'“ statt „'+before+'“. Subjekt und finites Verb stimmen in Person und Zahl überein.',
    'The subject “'+name+'”'+desc+' takes “'+after+'” here instead of “'+before+'”. Subject and finite verb agree in person and number.'));
  }
  if(kind==='article'||kind==='pronoun'){
   function noun(n){
    if(!covers(n))return;
    return n.children.map(noun).find(Boolean)||(/^NP-(nom|acc|dat|gen)\b/.test(n.label)?n:null);
   }
   const np=noun(u.n);
   if(!np)continue;
   const kase=np.label.split('-')[1];
   const [de,en]=({nom:['Nominativ','nominative'],dat:['Dativ','dative'],acc:['Akkusativ','accusative'],gen:['Genitiv','genitive']})[kase];
   const role=schoolRoles[u.role],text=clean(u.text);
   // Link the changed determiner to its own noun, even when other
   // nouns occur inside the phrase. Do not infer gender from spelling.
   const det=u.rels.find(r=>r.pos==='q'&&r.a===offset&&r.b===end);
   const head=det&&u.rels.find(r=>r.pos==='n'&&r.ARG0===det.ARG0);
   const props=head&&meaning.props.get(head.ARG0);
   const gender=props?.match(/\bGEND: ([mfn])\b/)?.[1];
   if(gender&&/\bNUM: sg\b/.test(props)&&kase==='nom'&&u.role==='subject'){
    const [genderDE,genderEN]=({m:['maskulin','masculine'],f:['feminin','feminine'],n:['neutral','neuter']})[gender];
    return explain(L('„'+clean(head.word)+'“ ist '+genderDE+'. Als Subjekt steht „'+text+'“ im Nominativ Singular. Dazu passt der Artikel „'+after+'“ statt „'+before+'“.',
     '“'+clean(head.word)+'” is '+genderEN+'. The subject “'+text+'” is nominative singular, so the article is “'+after+'” instead of “'+before+'”.'));
   }
   const direct=np===u.n||kind==='pronoun'&&u.n.label.split('-')[1]===kase&&text===after;
   const cue=direct&&['acc','dat','gen','subject'].includes(u.role)?schoolQuestion(u):'';
   const probe=cue?L(' Frageprobe „',' Question “')+cue+L('“','”'):'';
   if(direct&&['subject','acc','dat','gen'].includes(u.role)){
    const predicate=group.filter(x=>x.role==='verb').map(x=>clean(x.text)).join(' … ');
    const link=predicate&&u.role!=='subject'?' zu „'+predicate+'“':'';
    return explain(L('„'+text+'“ ist in dieser Lesart das '+role[0]+link+'. Im '+de+' passt hier „'+after+'“ statt „'+before+'“.'+probe,
     '“'+text+'” is the '+role[1].toLowerCase()+' in this reading. The '+en+' form here is “'+after+'” instead of “'+before+'”.'+probe));
   }
   return explain(L('In „'+text+'“ steht die Nominalgruppe im '+de+'. Hier passt „'+after+'“ statt „'+before+'“.'+probe,
    'In this reading “'+text+'” ('+role[1]+') takes the '+en+'. Use “'+after+'” instead of “'+before+'”.'+probe));
  }
 }
 return detail;
}
