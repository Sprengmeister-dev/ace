'use strict';
let language='de';
try{if(localStorage.getItem('ace.language')==='en')language='en'}catch{}
const L=(de,en)=>language==='en'?en:de;
const uiStrings=new Map(`ACE Explorer · Deutsche Grammatik|ACE Explorer · German grammar
GG 1337 · Deutsch|GG 1337 · German
Reihenfolge der Lesarten|Reading order
Parallelität zuerst|Parallel clauses first
Zeigt zuerst die Lesart, in der die Satzteile das Nomen und einen Teil des Verbs teilen. Die Nummern bleiben die ACE-Ränge.|Shows the reading with a shared noun and verbal material first. Numbers show the original ACE ranks.
Nur Sätze|Sentences only
Nur vollständige Sätze analysieren. Einzelne Wortgruppen und isolierte Nebensätze ausblenden.|Analyze complete sentences only. Exclude standalone phrases and isolated subordinate clauses.
Plausibilität|Plausibility
Ohne Extraktionsduplikate|Without extraction duplicates
Bevorzugte Analysen|Preferred analyses
Warum diese Auswahl?|Why this selection?
Bevorzugt passende Rollen und Valenzrahmen. Die Nummern bleiben die ACE-Ränge.|Favors plausible roles and valency frames. Numbers are original ACE ranks.
Passiv-Ranking|Passive ranking
ACE-Reihenfolge|ACE order
Vorschau mit Jev. Sendet den Satz an TypeSafe. API-Kosten möglich. ACE sucht parallel alle Lesarten.|Preview with Jev. Sends the sentence to TypeSafe. API charges may apply. ACE searches for all readings in parallel.
ACE parallel ×2|Parallel ACE ×2
ACE parallel ×3|Parallel ACE ×3
Jev-Vorschau|Jev preview
Entfallen|Skipped
ACE schneller|ACE faster
Mit Jev sortieren ↗|Rank with Jev ↗
Jev sendet den Satz und die Lesartenunterschiede an TypeSafe. Die Nummern bleiben die ACE-Ränge.|Jev sends the sentence and differences between readings to TypeSafe. Numbers remain the original ACE ranks.
Jev bewertet Bedeutungsvarianten. Gleich bewertete Lesarten behalten ihre lokale Reihenfolge.|Jev scores different meanings. Ties keep their local order.
Bevorzugt im Passiv eine zugeordnete befragte Person, eine handelnde Person oder einen ausdrücklichen Standort. Die Nummern bleiben die ACE-Ränge.|Favors a passive with an identified addressee, a person as the agent or an explicit viewpoint. Numbers show the original ACE ranks.
Lokal|Local
Hilfe|Help
Beispiele|Examples
Deutscher Satz|German sentence
Rechtschreibung|Spelling
Deutschland · weiß, Straße|Germany · weiß, Straße
Schweiz · auch weiss, Strasse|Switzerland · also weiss, Strasse
Groß- und Kleinschreibung beachten|Match case
Prüfe auch die Groß- und Kleinschreibung.|Check capitalization as well.
Deutschen Satz eingeben …|Enter a German sentence …
Analysieren|Analyze
Analysiere …|Analyzing …
ACE analysiert den Satz …|ACE is analyzing the sentence …
Analysen|Analyses
Rang oder Regel suchen|Search by rank or rule
Rang oder Regel …|Rank or rule …
Feldermodell|Field model
Satzglieder|Constituents
Syntaxbaum|Syntax tree
Semantik|Semantics
Rohdaten|Raw data
Vergleichen|Compare
Baumdarstellung|Tree layout
Kompakt|Compact
Didaktisch|Teaching view
Alle Regeln|All rules
Alle Phrasen ausklappen|Expand all phrases
Alle öffnen|Expand all
Literatur|Literature
Literatur zu markierten Satzstellen anzeigen|Show research on highlighted words
Bezüge|Links
Abhängigkeiten im Baum anzeigen|Show dependencies in the tree
Verbklammer|Verb bracket
Hilfsverb mitgedacht|Understood auxiliary
Verbgruppe mitgedacht|Understood verb group
Verb mitgedacht|Understood verb
Gemeinsames Subjekt|Shared subject
Getrennte Satzglieder|Split conjuncts
Gemeinsames Verb|Shared verb
Gemeinsames Nomen|Shared noun
Gemeinsame Verbpartikel|Shared verb particle
Gemeinsames Objekt|Shared object
Voranstellung|Fronting
Zur nächsten abweichenden Phrase springen|Jump to the next differing phrase
Abweichung →|Difference →
Verkleinern|Zoom out
Vergrößern|Zoom in
Originalgröße|Actual size
Baum einpassen|Fit tree
Schließen|Close
Merkmalsmatrix|Feature matrix
Vollbild|Full screen
Fensteransicht|Exit full screen
Mit Wortarten und Wortergänzungen erneut versuchen|Retry with predicted parts of speech and restored compounds
Auch der zweite Versuch ergab keine Analyse.|No analysis found on the second attempt.
Zweiter Versuch · Geschätzte Wortarten und ergänzte Wörter anzeigen|Second attempt · Show predicted parts of speech and restored compounds
Keine sichere Zuordnung der Wortarten möglich.|Could not reliably align the predicted parts of speech.
Keine vollständige Analyse gefunden.|No complete analysis found.
Versuche eine andere Formulierung.|Try rephrasing your sentence.
Analysen filtern|Filter analyses
Stoff im Singular|Mass noun as singular
Alle Analysen|All analyses
Eine je Bedeutung|One per meaning
Gruppiert|Grouped
MRS-Gruppen|MRS groups
Chart-Kanten|Chart edges
ACE inkl. Start|ACE incl. startup
Die ersten 500 Analysen werden angezeigt. Die MRS-Gruppen beziehen sich auf diese Auswahl.|Showing the first 500 analyses. MRS groups refer to this selection.
Anfrage fehlgeschlagen.|Request failed.
Server nicht erreichbar. Öffne ACE Explorer erneut.|Server unavailable. Reopen ACE Explorer.
ACE konnte den Satz nicht abschließen. Bitte kürze ihn.|ACE could not finish parsing. Try a shorter sentence.
Bitte einen Satz mit höchstens 320 Zeichen eingeben.|Please enter a sentence of up to 320 characters.
ACE bearbeitet gerade einen anderen Satz.|ACE is processing another sentence.
Zeitlimit von 45 Sekunden erreicht. Bitte kürze den Satz.|The 45-second time limit was reached. Try a shorter sentence.
Parserausgabe nicht lesbar. Bitte ACE mit --report-both neu bauen.|Cannot read the parser output. Rebuild ACE with --report-both.
Merkmale und Ableitung stimmen nicht überein.|The features do not match the derivation.
Keine Treffer|No matches
Gleiche MRS-Struktur|Same MRS structure
Unterschiedliche MRS|Different MRS
Nur A|A only
Nur B|B only
Gemeinsame Regeln in Grau|Shared rules in gray
Wort · Lexikoneintrag   Knoten · Merkmale   ⊖ · Phrase einklappen|Word · Lexical entry   Node · Features   ⊖ · Collapse phrase
Satz|Clause
Präposition|Preposition
Adjektiv|Adjective
Adverb|Adverb
Verknüpfung|Connective
Partikel|Particle
Gespräch|Discourse
Sonstige|Other
Phrase ausklappen|Expand phrase
Phrase einklappen|Collapse phrase
Ableitung · UDF|Derivation · UDF
Skopusbedingungen|Scope constraints
Kern|Core
Alle Merkmale|All features
Merkmal oder Typ …|Feature or type …
Merkmal, Typ oder Pfad suchen|Find a feature, type or path
Ansicht zurücksetzen|Reset view
Attribut-Wert-Matrix|Attribute-value matrix
Mauszeiger oder Tippen für Erklärungen · Zahl für Bezüge|Hover or tap for definitions · Select a number for links
Schrift verkleinern|Decrease font size
Schrift vergrößern|Increase font size
Auswahl schließen|Clear selection
Wurzel|Root
Regel der Phrase|Phrase rule
AVM kopieren|Copy AVM
Merkmale werden geladen …|Loading features …
Kopiert|Copied
Kopieren fehlgeschlagen|Copy failed
Ausgewählte Semantik · MRS|Selected semantics · MRS
Alle Analysen · JSON|All analyses · JSON`.split('\n').map(row=>row.split('|')));

function english(s){
 if(uiStrings.has(s))return uiStrings.get(s);
 return s.replace(/^1 Analyse$/,'1 analysis').replace(/^(\d+) Analysen$/,'$1 analyses')
  .replace(/ Wortanalysen · Jev /,' lexical candidates · Jev ')
  .replace(/^ACE-Score /,'ACE score ')
  .replace(/^Syntaxbaum /,'Syntax tree ').replace(/ – mit Pfeiltasten scrollen$/,' – scroll with arrow keys')
  .replace(/^Horizontal scrollen /,'Scroll horizontally ').replace(/^Originalgröße /,'Actual size ')
  .replace(/^(.*) – Lexikoneintrag /,'$1 – Lexical entry ').replace(/ · Merkmale öffnen$/,' · Open features')
  .replace(/ – Merkmale$/,' – Features').replace(/ aufklappen$/,' expand').replace(/ zuklappen$/,' collapse')
  .replace(/^Lexikoneintrag · /,'Lexical entry · ').replace(/(^|· )Analyse /,'$1Analysis ').replace(/(^|· )Kante /,'$1Edge ')
  .replace(/^(\d+) Unterschiede? /,'$1 differences ').replace(/^1 differences /,'1 difference ').replace(/^Unterschied /,'Difference ')
  .replace(/^MRS (\d+) · (\d+) Relationen$/,'MRS $1 · $2 relations')
  .replace(/· Alle Vorkommen markiert$/,'· All occurrences highlighted')
  .replace(/^Die MRS-Strukturen stimmen überein\./,'The MRS structures match.')
  .replace(/^Die MRS-Ausgaben unterscheiden sich\./,'The MRS outputs differ.')
  .replace(/Baustein anklicken, um seine Rolle zu verstehen\.$/,'Select a block to understand its role.')
  .replace(/Variable anklicken, um Bezüge zu markieren\.$/,'Select a variable to highlight its links.')
  .replace(/Originalausgabe von ACE$/,'Original ACE output')
  .replace(/^Koreferenz /,'Shared value ').replace(/ Pfade$/,' paths').replace(/ Vorkommen$/,' occurrences')
  .replace(/^(\d+) Treffer$/,'$1 matches').replace(/^1 matches$/,'1 match');
}

// Keep the German UI source for live switching. Only visit controls and
// labels, never sentence text, AVM contents, rule names or raw parser data.
const originals=new WeakMap();
function translate(node,attr){
  const value=attr?node.getAttribute(attr):node.nodeValue;
  if(!value?.trim())return;
  const prev=originals.get(node)?.[attr];
  const source=prev?.output===value?prev.source:value;
  const output=L(source,source.replace(source.trim(),()=>english(source.trim())));
  if(value===output)return;
  if(!originals.has(node))originals.set(node,{});
  originals.get(node)[attr]={source,output};
  if(attr)node.setAttribute(attr,output);else node.nodeValue=output;
}
function translateUI(root=document){
 const labels='head title,header strong,header .meta,#status,button:not(.arg,[data-go],.av-toggle,.av-more,.av-tag,#samples button),.sidehead strong,#mode option,#readingMode option,#readingOrder option,.group-head small,#list,.rank strong,#stats div,#stats div b,#notice,#notice summary,.empty,.panelhead option,#diff,#foot,#foot span,.fold title,.dependency-type,.lexeme title,.textview h3,.textview .meta,.dhead strong,.detail-intro .meta,[data-term=edge],#detail>p,.av-footer span,.av-results strong,[data-go] span:first-child';
 root.querySelectorAll(labels).forEach(el=>{
  for(const n of el.childNodes)if(n.nodeType===3)translate(n,'');
 });
 root.querySelectorAll('[aria-label],[title],[placeholder]').forEach(el=>{
  for(const a of ['aria-label','title','placeholder'])if(el.hasAttribute(a))translate(el,a);
 });
}
function initLanguage(){
 for(const container of document.querySelectorAll('.languages')){
  for(const code of ['de','en']){
   const b=document.createElement('button');
   b.type='button';b.lang=code;b.textContent=code.toUpperCase();
   b.setAttribute('aria-label',code==='de'?'Deutsch':'English');
   b.onclick=()=>{
    language=code;
    try{localStorage.setItem('ace.language',code)}catch{}
    apply();
    if(document.querySelector('.diagnostic'))showDiagnostic();
    else if(view==='school'||view==='mrs'||document.querySelector('.study-line'))render();
   };
   container.append(b);
  }
 }
 function apply(){
  document.documentElement.lang=language;
  document.querySelectorAll('.languages button').forEach(b=>b.setAttribute('aria-pressed',b.lang===language));
  translateUI();
  document.querySelectorAll('[data-rule-note]').forEach(el=>el.textContent=specificRule(el.dataset.ruleNote));
  document.querySelectorAll('[data-count]').forEach(el=>el.textContent=number(+el.dataset.count));
  resizeInput();
 }
 apply();
}
