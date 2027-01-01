'use strict';
// Each row names one feature or a group of aliases with the same purpose.
// Select the language at the time of inspection, including in an open AVM.
function glossary(rows){
 const map=new Map();
 for(const row of rows.trim().split('\n')){
  const [keys,de,en]=row.split('|');
  if(!en||!de)throw Error(keys);
  for(const key of keys.split(' '))map.set(key,()=>L(de,en));
 }
 return key=>map.get(key)?.();
}
const attribute=glossary(`
--CLUSTER-ZU|Kann der Infinitiv Teil des übergeordneten Verbalkomplexes sein? Ein vorangestelltes Korrelat wie „es“ verlangt hier eine eigenständige Gruppe.|Can the infinitive join the higher verb cluster? An overt correlate such as “es” here requires a separate group.
--SUBJ-CORR|Das Verb hat eine Variante mit „es“ als Verweis auf ein nachgestelltes Subjekt, etwa „Es gelingt mir, zu kommen“.|The verb licenses “es” referring to a following subject, as in “Es gelingt mir, zu kommen”.
--SPECIFIES-PLAN|Kann ein Infinitiv angeben, worin etwa eine Aufgabe oder ein Plan besteht?|Can an infinitive specify the content of a task or plan?
--EVIDENCE-NOUN|Kann dieses Nomen die Grundlage einer Aussage nennen, wie „Meinung“ in „meiner Meinung nach“?|Can the noun give the basis for a claim, like “Meinung” in “meiner Meinung nach”?
--SUB-DOMAIN|Die Art des Nebensatzes bestimmt, welche Fokuspartikeln zu ihm passen, etwa „noch“ vor „bevor“.|The type of clause determines which focus particles can precede it, such as “noch” before “bevor”.
--SHORT-IF|Kann der Einleiter eine verkürzte Bedingung einleiten, etwa „falls nötig“?|Can this word introduce a shortened condition such as “falls nötig”?
--MODAL-IF|Eignet sich das Adjektiv für eine verkürzte Bedingung wie „wenn möglich“?|Can this adjective form a reduced condition like “wenn möglich”?
--LIST-CLOSED|Ist die vorangehende Aufzählung oder der Einschub vor dem Infinitiv abgeschlossen?|Has a preceding list or parenthesis been closed before the infinitive?
--WEAK-OBJECT|Unbetontes „es“ als Akkusativobjekt kann keine durch Kommas verbundene Aufzählung einleiten.|Unstressed object “es” cannot start a comma-separated enumeration.
--BARE-ZU|Ein einfacher Infinitiv wie „zu lesen“ erlaubt hier die Schreibung ohne Komma.|A simple infinitive like “zu lesen” is allowed here without a comma.
--ASK|Welche Rolle kann ein Ausdruck bei „fragen“ spielen? Die Merkmale darunter unterscheiden die befragte Person und den Inhalt.|Which role can an expression play with “fragen”? The features below distinguish the addressee from the question content.
--ASK-TARGET|Kann man diesen Beteiligten befragen? In „Ich frage dich etwas“ ist das „dich“.|Can this participant be asked a question? In “Ich frage dich etwas” this is “dich”.
--ASK-CONTENT|Kann dieser Ausdruck als zweiter Akkusativ sagen, was gefragt wird, etwa „die Uhrzeit“?|Can this expression be the second accusative describing what is asked, as in “die Uhrzeit”?
--ASK-REL|Kennzeichnet eine kommaweise Aufzählung, die sonst die Grenze vor einer indirekten Frage verdecken kann.|Marks a comma-separated list that could otherwise obscure the boundary before an indirect question.
--INTENSITY|Kann „sehr“ unmittelbar den Vorgang verstärken? Bei „sehr viel essen“ verstärkt es die Menge.|Can “sehr” intensify the event directly? In “sehr viel essen” it intensifies the quantity.
--OVERT-COUNT|Wenn eine Zahl vor einer Zeitangabe eine Anzahl meint, muss das gezählte Nomen folgen, etwa „25 bis 17 Uhr geöffnete Läden“.|When a number before a time expression counts something, it needs an overt noun, as in “25 stores open until 5 pm”.
--APPOS-NE|Ein Eigenname wie „Peter“ bildet auch ohne sichtbaren Artikel eine vollständige Wortgruppe. So kann er als Zusatz stehen.|A name like “Peter” forms a complete phrase even without a visible article. It can serve as an apposition in that form.
--PHYSICAL-VALUE|Ein Messwert wie „20 Grad“ bezeichnet keine Person, die etwas erhält oder Kälte spürt.|A measured value such as “20 degrees” is not a recipient or a person feeling cold.
--PRESENTED-VALUE|Zeigt an, ob ein Messwert als eigener Gegenstand einer Aussage mit einleitendem „es“ auftreten kann.|Indicates whether a measurement can be introduced as a subject after German placeholder “es”.
--BARE-SCALE|„Mehr“ kann allein für eine Menge stehen. In „Er ist weniger müde“ gehört „weniger“ dagegen zum Adjektiv.|“Mehr” can stand for an amount on its own. In “Er ist weniger müde”, “weniger” belongs with the adjective.
--CARDINAL|Eine Kardinalzahl sagt, wie viele Dinge gemeint sind. In „zu viele Bücher“ bezieht sich „zu“ auf „viele“, in „bis zu drei Bücher“ gehört es zur Obergrenze.|A cardinal tells us how many. In “zu viele Bücher” (too many books), “zu” modifies “viele”. In “bis zu drei Bücher” (up to three books) it is part of the upper bound.
--UNIT-COUNT|Bei einer festen Maßeinheit wie „Euro“ gilt „mehr als“ für den ganzen Betrag. Das verhindert eine zweite Lesart allein an der Zahl.|With an invariable unit such as “Euro”, “mehr als” applies to the entire amount. This keeps the same limit from being counted again on the numeral.
--UNIT-DIM|Was misst die Einheit? Ein Jahr misst Zeit, ein Meter Länge und ein Kilogramm Gewicht.|What does the unit measure? A year measures time, a metre length and a kilogram weight.
--EXTENT-DIM|Welche Art von Messwert präzisiert dieses Adjektiv? „Lang“ passt zu einer Zeitspanne oder Strecke, „alt“ zu einer Zeitspanne.|What kind of measurement specifies this adjective? “Lang” can express duration or distance, “alt” an age.
--CONTENT-MEASURE|Kann die Einheit den Inhalt einer Nominalgruppe bemessen, etwa in „drei Kilo Äpfel“?|Can this unit quantify the contents of a noun phrase, as in “drei Kilo Äpfel” (three kilos of apples)?
--TEMPERATURE|Ist die Eigenschaft als Temperatur messbar? „20 Grad warm“ ist möglich, „20 Grad müde“ nicht.|Can the property be measured as a temperature? German allows “20 Grad warm”, but not “20 Grad müde”.
--QUANTITY-ADV|„Viel“ oder „wenig“ kann sich auf einen Vorgang beziehen, etwa in „Er schläft viel“.|“Viel” or “wenig” can modify an event, as in “Er schläft viel”.
--BARE-LOAD|Bezeichnet das Nomen ohne Artikel eine Belastung? „Druck“ in „Er spürt Druck“ hat diese Lesart, ein Kunstdruck hat sie nicht.|Does the noun without an article describe a burden? “Druck” in “Er spürt Druck” means pressure, whereas an art print does not.
--DIRECT-PNC|Darf eine Präposition das Nomen direkt ohne Artikel anschließen? Bei „ohne Druck“ kann „Druck“ schon allein eine vollständige Nominalgruppe bilden.|Can a preposition take the noun directly without an article? In “ohne Druck”, “Druck” already forms a complete noun phrase on its own.
--LOAD-EDGE|Unterscheidet „unter Druck“ von einer Mengenangabe wie „unter zehn“. Direkt vor der Belastung leitet „unter“ eine Präpositionalgruppe ein.|Distinguishes “unter Druck” (under pressure) from a quantity such as “unter zehn” (below ten). Before a burden, “unter” introduces a prepositional phrase.
--STATE-ADJ|Darf das Adjektiv einen Gerätezustand kennzeichnen? Ein allein aus einem Verb gebildetes Partizip reicht dafür nicht aus.|Can the adjective mark a device state? Deriving a participle from a verb alone does not qualify it for this use.
--SPEC-SELECTION|Welche Art von Begleiter passt? „Zwei Liter Wasser“ verbindet die Menge mit dem Stoff, „das Wasser“ hat einen gewöhnlichen Artikel.|Which determiner fits? “Zwei Liter Wasser” combines an amount with the substance, “das Wasser” has an ordinary article.
--PARTITIVE|Ein Pronomen wie „eine“, „jede“ oder „keine“ kann eine Gruppe anschließen, etwa „jede der Frauen“.|A pronoun such as “eine”, “jede” or “keine” can introduce a group, as in “jede der Frauen”.
--DASH-ASIDE|Steht die Angabe zwischen Gedankenstrichen oder als Nachtrag am Satzende? Dieselbe Angabe wird nur einmal so eingerahmt.|Is the adjunct set off by dashes or added at the end? One adjunct can only be enclosed once.
--TITLE-ONLY|Ist der Platz für einen Artikel schon durch die Verbindung von Titel und Name gesperrt? In „der Trainer Müller“ bezieht sich der Artikel auf das gewöhnliche Nomen „Trainer“.|Does the title and name already preclude an article? In “der Trainer Müller” the article goes with the ordinary noun “Trainer”.
--NAME-SOURCE|Ist der Name im Lexikon belegt oder aufgrund der Schreibweise vermutet? Ein vermuteter Vorname braucht einen bekannten Personennamen hinter sich.|Is this a lexical name or a guess based on spelling? A guessed first name needs an established personal name after it.
--ARTICLE-PRED|Welcher Artikel steht vor dem ersten Nomen? „Die“ kann in „die Lehrer und jungen Frauen“ auch für das zweite Glied gelten.|Which article precedes the first noun? In “die Lehrer und jungen Frauen”, the definite article can apply to both groups.
--ARTICLE-TAIL|Trägt das zweite Glied eine Adjektivendung, die zu einem mitverstandenen Artikel passt? Vergleiche „jungen Frauen“ und „junge Frauen“.|Does the second part have an adjective ending consistent with an understood article? Compare “jungen Frauen” and “junge Frauen”.
--RIGHT-PLURAL|Der zweite Teil einer Verbindung im Plural. In „die Lehrer und Studierenden“ liefert „Studierenden“ die zweite Gruppe.|The right part of a plural coordination. In “die Lehrer und Studierenden”, “Studierenden” supplies the second group.
--BOUND-BASE|Welches Grundwort passt zu diesem Wortanfang? In „Start- und Landebahn“ gehört „Bahn“ zu beiden Teilen.|Which head noun can this combining form select? In “Start- und Landebahn”, “Bahn” belongs to both parts.
--FREE-NAME|Darf dieser Namensteil allein stehen? Die Vermutung eines Doppelnamens braucht einen weiteren Bestandteil wie „Anna“ in „Anna Müller-Schmidt“.|Can this name stand alone? A guessed double surname needs another part such as “Anna” in “Anna Müller-Schmidt”.
--NOM-CUE|Welche Hinweise auf Genus und Erweiterungen liefert das Nomen bei fehlendem Artikel? Bei „roten“ kann die Endung etwas über ein ausgelassenes Nomen verraten.|What gender or modifier information is available without an article? The ending of “roten” (red) can tell us about an omitted noun.
--JOIN-AFTER|Welche Form hat der rechte Teil eines zusammengesetzten Nomens? Bei „Panzerkutschern“ liefert die Wörterbuchtabelle „Kutschern“ schon mit Dativendung. Bei „Radkränze“ kommt die Flexion erst nach dem Zusammensetzen.|Which form supplies the head of a compound? For “Panzerkutschern”, the dictionary already supplies the dative plural “Kutschern”. “Radkränze” is inflected after the stems combine.
--BARE-ARG|Darf das Nomen im Singular schon allein Subjekt oder Objekt ohne Artikel sein? „Beratung“ kann so stehen. Bei „Vater“ kann der Artikel dagegen in „Er ist Vater“ oder im Paar „Vater und Mutter“ entfallen.|Can the singular noun alone serve as subject or object without an article? “Beratung” (advice) can. “Vater” (father) allows this in predicates and pairs such as “Vater und Mutter”.
--RIGHT-N|Das zweite Nomen eines artikellosen Paares. In „Kind und Hund“ steht „Hund“ im selben Fall wie „Kind“, hat aber sein eigenes Genus und bezeichnet ein anderes Wesen.|The second noun of a pair without articles. In “Kind und Hund” (child and dog), “Hund” shares case with “Kind” but has its own gender and referent.
--MOD-CUE|Welche Merkmale des Zusatzes sind für die ganze Wortgruppe wichtig? Dazu gehören die Bedeutung eines Attributs und die Grenze einer Vergleichsangabe.|Which properties of a modifier matter to the whole phrase? These include an adjective’s meaning and the boundary of a comparison.
--ATTR-LEXICAL|Kann das Attribut eine besondere Verbindung mit einer Präposition erlauben? Dafür muss es eine passende lexikalische Bedeutung haben.|Can the modifier license a special construction with a preposition? It needs a matching lexical sense.
--ATTR-PRED|Die Präposition kann auf das Attribut des Nomens zugreifen. So erlaubt „laufendem“ den artikellosen Ausdruck „bei laufendem Motor“.|The preposition can see the modifier of its noun. This lets “laufendem” license the articleless phrase “bei laufendem Motor” (with the engine running).
--RESULT-PRED|Welches Ereignis beschreibt der Spielstand? Das Merkmal erhält die Verbindung zum Verb, auch wenn „gewonnen“ erst am Satzende steht.|Which event does the score describe? This keeps the link to the verb even when “gewonnen” (won) comes at the end.
--RESULT-ORIGIN|Wo beginnt die Ergebnisangabe? Einem einzelnen Spielereignis lässt sich so nur ein Ergebnis zuordnen.|Where does the score expression start? This prevents assigning more than one result to a single match event.
--S-UNIT|Darf die Form mit Endung „-s“ hinter einer Zahl stehen? Man sagt „zehn Francs“, aber „zehn Dollar“.|Can the form ending in “-s” follow a number? German uses “zehn Francs” but “zehn Dollar”.
--UNIT-FORM|Kann die Form als Maßeinheit hinter einer Zahl stehen? Bei Geldbeträgen heißt es „zehn Euro“, auch wenn der Plural „Euros“ existiert.|Can this form serve as the unit after a numeral? German uses “zehn Euro” for a sum, even though the plural “Euros” exists.
--MEASURE-GEN|Ist das Maß für ein Genitivattribut ausreichend gekennzeichnet? „Zwei Millionen Kinder“ ist eine Menge. „Millionen Kinder“ allein ist hier kein Genitivattribut der Zwei.|Is the measure marked clearly enough to serve as a genitive modifier? In “zwei Millionen Kinder” the last two words do not form a genitive modifying the numeral.
--MEASURE-BOUND|Ist die Mengenangabe ausreichend bestimmt? In „zwei Millionen Euro“ macht die Zahl „zwei“ die Größenangabe genauer.|Is the quantity sufficiently specified? In “zwei Millionen Euro” (two million euros), “zwei” makes the amount more specific.
--AMOUNT-EDGE|Hält die Vergleichsangabe und den Betrag zusammen. Zwischen „mehr als“ und „drei Euro“ steht kein Komma.|Keeps a comparison next to its amount. No comma separates “mehr als” (more than) from “drei Euro” (three euros).
--ABSTRACT-MOD|Zeigt, ob ein abstraktes Nomen ohne Artikel eine Erweiterung braucht, etwa „großen“ in „wegen großen Vertrauens“.|Shows whether an abstract noun without an article needs a modifier, such as “großen” in “wegen großen Vertrauens”.
--BASE-AGR|Für welche Fälle, Zahlen und Geschlechter passt die Grundform? Bei „Kapitalismus“ steht im Plural eine andere Form, „Kapitalismen“.|Which cases, numbers and genders allow the base form? “Kapitalismus” has a different plural form, “Kapitalismen”.
--GEN-MOD|Braucht das artikellose Nomen im Genitiv eine Erweiterung? In „wegen hohen Drucks“ zeigt „hohen“ zusammen mit der Endung von „Drucks“ den Kasus an.|Does a genitive noun without an article need a modifier? In “wegen hohen Drucks”, “hohen” and the ending of “Drucks” together mark the case.
--QUANTITY-EDGE|Prüft, ob die Mengenangabe unmittelbar neben einer Nominalgruppe steht und zu ihr gehört.|Checks whether a quantity expression is adjacent to a noun phrase and belongs to it.
--FREE-QUANTITY|Bei einem Stoffnamen wie „Rotkraut“ gehört ein direkt vorangestelltes „viel“ zur Nominalgruppe.|With a substance noun such as “Rotkraut”, an immediately preceding “viel” belongs to the noun phrase.
--AMOUNT-MOD|Kann „etwas“ hier den Grad angeben wie in „etwas später“? In „Er fragt mich etwas“ steht es für den Frageinhalt.|Can “etwas” express degree here, as in “etwas später”? In “Er fragt mich etwas” it expresses what is asked.
--CLAIM|Kann dieser Ausdruck den Inhalt einer Überzeugung bezeichnen? Einer Person glaubt man im Dativ, eine Geschichte glaubt man im Akkusativ.|Can this expression be the content of a belief? German uses the dative for the person believed and the accusative for a story.
--OCCURRENCE|Kann hier etwas geschehen? Bei „Der Fall tritt ein“ ist das Subjekt ein Ereignis. Eine Person kann dagegen einen Raum betreten.|Can this be something that happens? In “Der Fall tritt ein” the subject is an event. A person can instead enter a room.
--DASS-ADJ|Hat das Verb bereits eine nähere Bestimmung? Eine Ergänzung wie „ihr“ allein zählt hier nicht.|Has a modifier been added to the verb? An argument such as “ihr” alone does not count.
--DASS-REQ|Kennzeichnet Verben, bei denen ein zusätzlicher dass-Satz eine mögliche Folge ausdrücken muss. Bei „Ich glaube, dass …“ verlangt das Verb selbst den Inhalt.|Marks verbs where an extra dass clause needs a possible result reading. In “Ich glaube, dass …” the verb itself selects the content.
--TEMPORAL-POINT|Kennzeichnet eine Uhrzeit oder Jahreszahl. In „mehr als zehn Kinder“ steht „zehn“ für eine Anzahl und nicht für zehn Uhr.|Marks a time of day or calendar year. In “more than ten children”, “ten” is a count.
--FREE-SUBORD|Zeigt an, ob ein verbfinaler Nebensatz als selbstständige Angabe durch Gedankenstriche abgesetzt werden kann.|Indicates whether a verb-final subordinate clause can be set off by dashes as a separate modifier.
--DASS-CUE|Kann der bisherige Ausdruck eine Folge nahelegen? „So sehr“ kann das leisten. Eine Ortsangabe allein reicht dafür nicht.|Can this phrase introduce a result? “So sehr” (so much) can do this. A location alone cannot.
--DASS-HOST|Zeigt, ob ein freier dass-Satz einen bereits näher beschriebenen Vorgang braucht, etwa bei „so sehr, dass …“.|Shows whether a result or purpose clause needs a modified predicate, as in “so much that …”.
--V-INITIAL|Das finite Verb steht vor dem Rest der Verbgruppe. Das erlaubt einen direkten Anschluss des Nebensatzes.|The finite verb precedes the rest of its phrase. A complement clause can attach directly.
--DIRECT-CP|Hilft zu entscheiden, ob ein dass- oder ob-Satz direkt anschliesst. So entsteht für dieselbe Stelle keine zusätzliche Auslagerung.|Helps determine whether a “dass” or “ob” clause attaches directly, avoiding a duplicate extraposition at the same site.
--ORDER|Unterscheidet eine Lücke im Hauptsatz, eine Lücke im Nebensatz und ein gemeinsames Schlussverb.|Distinguishes a main-clause gap, an embedded gap and a shared final verb.
--TARGET|Zeigt, woran die Verbindung rechts anschliesst. Das kann die gesamte restliche Aufzählung sein.|The right side of the coordination may include the entire remaining list.
--FREE-OBJECT|Hält fest, ob das Verb hier ein nicht reflexives Objekt verlangt.|Tracks whether this predicate requires a non-reflexive object here.
--GF-CONTRAST|Zeigt, ob die lexikalische Rolle des Subjekts für den Vergleich beider Verben relevant ist.|Indicates whether the verb specifies a subject role that matters for coordination.
--NOM-L --NOM-R|Anforderungen des jeweiligen Verbs an das gemeinsame Subjekt im Nominativ.|Each verb’s requirements on the shared nominative subject.
--SIDE --LEFT --RIGHT|Bündelt die Angaben des jeweiligen Satzteils für eine gemeinsame Endung der beiden Teilsätze.|Groups the information from each clause that is needed to interpret the shared words at the end.
--NOUN|Das nur einmal genannte Nomen erhält im ersten Teil einen eigenen Bezug.|The noun spoken only once has a distinct referent in the first clause.
--EMBEDDED --RIGHT-EMBEDDED|Steht die geteilte Verbform in einem Nebensatz? Die Satzteile müssen hier denselben Aufbau haben.|Is the shared verb embedded? Both sides must have the same clause structure.
--LINK-REL --AND|Die Bedeutung des Bindeworts verbindet die beiden Aussagen.|The conjunction links the meanings of both statements.
--TOPIC|Das vorangestellte Satzglied, etwa „Karl“ in „Karl tritt für die grosse Lösung ein“.|The fronted constituent, such as “Karl” in “Karl tritt für die grosse Lösung ein”.
--MATRIX|Das Verb des übergeordneten Satzes, etwa „glaube“ vor einem dass-Satz.|The verb of the main clause, such as “glaube” introducing a subordinate clause.
--PARTICLE|Abtrennbarer Verbteil, der am Schluss für beide Verben gilt.|A separable particle at the end that belongs to both verbs.
--AGENT|Das Subjekt des Verbs mit dem gemeinsam genutzten Verbteil.|Subject of the verb with the shared particle.
--PP|Die vom Verb verlangte Präpositionalgruppe, etwa „für die kleine Lösung“.|Prepositional phrase selected by the verb, such as “für die kleine Lösung”.
--ACT|Die Aussage des jeweiligen Satzteils mit ihren eigenen Beteiligten.|The predication in this clause with its own participants.
--ADJ-N-GENDER|Fehlt das Nomen, lässt die Endung des Adjektivs Rückschlüsse auf sein grammatisches Geschlecht zu.|When the noun is omitted, the adjective ending gives clues about its grammatical gender.
--BARE-SG-GENDER|Zeigt bei einem Adjektiv im Singular ohne Artikel und Nomen, zu welchem Genus seine Endung passt. Das beeinflusst, welche Rolle es übernehmen kann.|For a singular adjective without an article or a noun, this records the gender its ending allows. It helps determine the roles it can fill.
--SOURCE|Das einmal genannte Verb legt die Bedeutung und die Anforderungen an beide Paare fest.|The single overt verb determines the meaning and requirements for both pairs.
--LOCAL-BINDER|Hier stehen die Kongruenzmerkmale des Subjekts für ein örtlich gebundenes Reflexivpronomen.|Agreement features of the subject for a locally bound reflexive pronoun.
--LEFT-SCOPE|Zeigt, ob eine Verneinung im ersten Satzteil die Korrektur mit „sondern“ erlaubt.|Checks whether negation in the first clause licenses a correction with “sondern”.
--LEFT-PAIR|Welche Zeichensetzung der erste Satzteil für diese Verbindung braucht.|Punctuation required on the first clause for this connection.
--LAST-SCOPE|Hält fest, welcher Ausdruck zuletzt auf die ganze Aussage bezogen wurde, etwa „nicht“.|Tracks the last expression that took scope over the clause, such as “nicht” (not).
--NAME-MOD|Zeigt, ob ein Eigenname mit einer näheren Bestimmung verbunden wurde.|Indicates whether a proper name has been combined with a modifier.
--PAIRING|Verknüpft zusammengehörige Bindewörter wie „weder“ und „noch“.|Matches the two parts of a paired conjunction such as “weder … noch”.
--DAT-L|Wem wird im ersten Satzteil etwas gegeben oder gezeigt? Hier steht die Dativgruppe.|Dative phrase naming the recipient in the first clause.
--DAT-R|Wem wird im zweiten Satzteil etwas gegeben oder gezeigt? Hier steht die Dativgruppe.|Dative phrase naming the recipient in the second clause.
--CASE-CUE|Hilft bei der Entscheidung, ob die Form eine abweichende Reihenfolge der Satzglieder erkennen lässt.|Indicates whether the form can signal a change in argument order.
--MIXED|Der erste Teilsatz hat das Verb am Ende, der zweite am Anfang, etwa „wenn er kommt und hat Zeit“.|The first clause ends with a verb, the next begins with one, as in “wenn er kommt und hat Zeit”.
--TAIL|Ergänzungen des zweiten Verbs, die nach der Subjektlücke noch zu erfüllen sind.|Complements still required by the second verb after the subject gap.
--WH-LINK|Verbindet die beiden Frageziele über die Konjunktion.|Links the two questions through the conjunction.
--WH-HOST|Der Vorgang, auf den sich das zusätzliche Fragewort bezieht.|The event targeted by the additional question word.
--OVERT-COMMA|Zeigt an, ob ein Komma an dieser Wortgrenze steht.|Shows whether a comma is present at this word boundary.
--WH-ARG|Prüft bei einem erfragten Objekt, ob das zweite Verb eine passende Ergänzung zulässt.|When the question asks for an object, checks the complement frame of the other verb.
--PARALLEL|Ordnet jedem Satzteil ein Subjekt, ein Objekt und einen eigenen Vorgang zu.|Pairs each clause with its subject, object and separate event.
--SUBJ-L|Das Subjekt des ersten Satzteils, etwa „er“ in „Er trinkt Tee und sie Kaffee“.|Subject of the first clause, like “er” in “Er trinkt Tee und sie Kaffee”.
--SUBJ-R --SECOND-ACTOR|Das Subjekt im zweiten Teil. Es kann sich in Person und Zahl vom ersten unterscheiden.|Subject of the second clause. It can differ from the first in person and number.
--OBJ-L|Das Objekt im ersten Teil. Das Verb bestimmt seinen Fall.|Object in the first clause. Its case depends on the verb.
--OBJ-R --SECOND-THEME|Das Objekt im zweiten Teil muss zum mitverstandenen oder ausgesprochenen Verb passen.|The second object must fit the verb, whether understood or expressed.
--VERB-L|Erster Vorgang mit den zugehörigen Beteiligten.|First event and the participants linked to it.
--VERB-R|Zweiter Vorgang mit eigenen Beteiligten, auch wenn das Verb nur einmal dasteht.|Second event with its own participants even when the verb appears only once.
--CONNECTIVE|Das Bindewort verbindet die Bedeutungen der beiden Teilsätze.|The conjunction links the meanings of both clauses.
--TOPICS|Die beiden Ausdrücke, über die jeweils etwas ausgesagt wird.|The two expressions that the clauses make statements about.
--BINDER-PNG|Bei „sich“ müssen Person und Zahl zum Subjekt im selben Satzteil passen.|For “sich”, person and number must agree with the local subject.
--COURSE|Kann der Ausdruck eine Strecke oder Leistung bezeichnen, etwa „einen Marathon“ oder „Bestzeit“ bei „laufen“?|Can the expression denote a route or performance, as in running a marathon or a personal best?
--MOTION-RESULT|Kann diese Eigenschaft durch Bewegung entstehen? Bei „Sie läuft sich warm“ ist „warm“ das Ergebnis.|Can motion bring about this state? In “Sie läuft sich warm”, being warm is the result.
--COMPARISON|Verbindet die Steigerungsform mit der Bedeutung des Vergleichs. Bei „schneller als du“ ist „du“ der Vergleichsmaßstab.|Links the comparative form to the comparison. In “schneller als du” (faster than you), “du” is the standard.
--SUBJECT-ONLY|„Man“ braucht ein Verb, zu dem es als Subjekt gehört. Es kann nach „als“ keinen Vergleich für sich allein abschließen.|The pronoun “man” needs a verb whose subject it can be. It cannot stand alone as the standard after “als”.
--APPROX-INTERVAL|Ist eine ungefähre Dauer mit einer Einheit gemeint? In „vor knapp einem Jahr“ gehört „knapp“ zur Zeitangabe.|Does this phrase approximate one unit of time? In “vor knapp einem Jahr”, “knapp” modifies the time span.
--CURRENCY-MOD|Beschreibt ein Attribut die Währung selbst? „Ein digitaler Euro“ bezeichnet eine Währungsform, „einen Euro zahlen“ einen Betrag.|Does a modifier describe the currency itself? “Ein digitaler Euro” describes a currency form, while “einen Euro zahlen” gives an amount.
--NN-JOINS|Welche Wortteile kamen links zum Grundwort hinzu? Bei „Online-Dienst“ ist es „Online-“. Verschiedene Bedeutungen von „Dienst“ zählen dabei als dieselbe Zerlegung.|Which elements were added to the left of the head? In “Online-Dienst” this is “Online-”. Different senses of “Dienst” count as the same segmentation.
--BOUND-MEASURE|Braucht diese Wortbedeutung eine Maßangabe? „Rente“ in „500 Euro Betriebsrente“ erlaubt eine Geldsumme. Ein gewöhnliches „Buch“ erlaubt diesen Anschluss nicht.|Does this word sense require a measure? “Rente” in “500 Euro Betriebsrente” allows an amount of money. An ordinary book does not take such a measure.
--CONTRASTABLE|Kann dieses Wort den Gegensatz zur ersten Beschreibung tragen? Ein unbetontes „es“ kann die zweite Beschreibung bei ausgelassenem „sein“ nicht allein ausdrücken.|Can this word carry the contrast with the first description? Unstressed “es” cannot stand alone as the contrasting predicate when “sein” is omitted.
--LEFT-PROPERTY|Die Aussage über das erste Subjekt, etwa „klug“ oder „ein Arzt“ nach „Peter ist“.|What is said about the first subject, for instance “clever” or “a doctor” after “Peter is”.
--RIGHT-PROPERTY|Was wird über das zweite Subjekt ausgesagt? In „Peter ist Arzt, Maria Lehrerin“ ist es der Beruf „Lehrerin“.|What is said about the second subject? In “Peter is a doctor, Maria a teacher”, this gives Maria’s profession.
--IDENTITY-COPULA|Die unausgesprochene Form von „sein“ verbindet ein Subjekt mit einer zweiten Nominalgruppe im Nominativ. So gehört „Lehrerin“ zu Maria.|The unspoken form of “sein” links the subject to a second noun phrase in the nominative. This makes “teacher” a description of Maria.
--ENDS-V2|Schließt dieser Zusatz mit einem eigenen Verbzweitsatz ab? Ein Beispiel ist „denn es regnet“ in „Wir bleiben, denn es regnet“.|Does this addition end with a verb-second clause of its own? An example is “denn es regnet” in “Wir bleiben, denn es regnet”.
--V2-TAIL|Steht am rechten Rand bereits ein angeschlossener Satz wie „denn es regnet“? Das beeinflusst, worauf sich ein weiterer Zusatz beziehen kann.|Is there already an attached clause such as “denn es regnet” at the right edge? This affects where further modifiers may attach.
--AFTER-V2|Darf der Ausdruck über einen dazwischenstehenden Satz hinweg den ersten Satz ergänzen? In „Wir lachen, denn Peter kommt müde“ beschreibt „müde“ Peter.|Can this expression reach back across an intervening clause? In “Wir lachen, denn Peter kommt müde”, “müde” describes Peter.
--NN-SITE|Zeigt, worauf sich ein weiterer linker Wortteil bezieht. In „Spracherkennungssoftware“ bestimmt „Sprach-“ die Erkennung näher.|Identifies the target for the next left constituent. In “Spracherkennungssoftware”, “Sprach-” specifies the kind of recognition.
SYNSEM SYSEM|Verbindet Satzbau und Bedeutung. Bei „sieht“ steht hier, welche Ergänzungen das Verb braucht und wer wen sieht.|Links syntax and meaning. For “sieht” (sees), this tells us which phrases the verb needs and who sees whom.
LOC LOCAL|Was die Wortgruppe selbst ausmacht, etwa ihre Wortart, ihre Ergänzungen und ihre Bedeutung.|Properties of the phrase itself, such as its category, complements and meaning.
NONLOC|Verbindungen zu anderen Satzteilen über Wortgrenzen hinweg. In „Wen siehst du?“ gehört „wen“ zum Verb „siehst“.|Links across a distance. In “Wen siehst du?” (Who do you see?), “wen” fills the object position of “siehst”.
CAT|Grammatische Kategorie. Was für ein Baustein ist das und womit lässt er sich verbinden?|Grammatical category. What kind of unit is this and what can it combine with?
HEAD|Der Kopf bestimmt die Art der ganzen Gruppe. In „der kleine Hund“ ist „Hund“ der Kopf. Hier stehen seine Eigenschaften.|The head determines the kind of phrase. In “der kleine Hund” (the little dog), “Hund” is the head. Its properties go here.
SUBJ|Subjekt des Verbs. In „Der Hund schläft“ ist das „der Hund“. Eine leere Liste lässt hier keine offene Subjektstelle.|Subject of the verb. In “Der Hund schläft” (The dog sleeps), this is “der Hund”. An empty list leaves no subject slot here.
SPR|Begleiter, den ein Wort noch braucht, etwa den Artikel „der“ vor „Hund“.|Specifier still required by a word, such as the article “der” before “Hund”.
SUBCAT _SUBCAT COMPS|Welche Ergänzungen hier noch vorgesehen sind. „Schenken“ kann z. B. einen Empfänger und ein Geschenk verlangen.|Complements expected here. For example, “schenken” (give) can take both a recipient and a gift.
UCOMPS --UCOMPS|Ergänzungen, die beim Verbund mehrerer Verben gemeinsam berücksichtigt werden, etwa das Objekt in „das Buch lesen will“.|Complements tracked across a verb cluster, such as the object in “das Buch lesen will” (wants to read the book).
VCOMP|Verbale Ergänzung, etwa „lesen“ in „will lesen“.|Verbal complement, such as “lesen” in “will lesen” (wants to read).
MOD|Was dieses Wort näher beschreibt. „Klein“ kann zum Beispiel ein Nomen wie „Hund“ näher bestimmen.|What this expression can modify. For example, “klein” (small) can describe a noun such as “Hund” (dog).
SPEC|Die Wortgruppe, zu der dieser Begleiter passt, etwa das Nomen zu einem Artikel.|The expression selected by a specifier, such as the noun an article goes with.
PRD|Prädikativer Gebrauch, etwa „müde“ in „der Hund ist müde“.|Predicative use, as in “der Hund ist müde” (the dog is tired).
VFORM _VFORM|Verbform, etwa gebeugt wie „geht“, als Infinitiv „gehen“ oder als Partizip „gegangen“.|Form of a verb, such as finite “geht”, infinitive “gehen” or participle “gegangen”.
V1 _V1-HD|Verbindung mit dem nach vorn gestellten Verb, wie bei „Schläft der Hund?“.|Link to a verb placed at the front, as in “Schläft der Hund?” (Is the dog asleep?).
V2|Steht das gebeugte Verb an zweiter Stelle, wie in „Heute kommt er“?|Does the finite verb occupy the second position, as in “Heute kommt er” (Today he is coming)?
AUX|Rolle als Hilfsverb, etwa „hat“ in „hat geschlafen“.|Use as an auxiliary, such as “hat” in “hat geschlafen” (has slept).
AUXF AUXT|Welches Hilfsverb zur Konstruktion passt, etwa „haben“ oder „sein“ beim Perfekt.|Which auxiliary fits the construction, such as “haben” or “sein” in the perfect.
CONT|Bedeutung dieser Wortgruppe. Hier stehen die beteiligten Dinge, Vorgänge und ihre Beziehungen.|Meaning of this phrase, including the things, events and relations it describes.
C-CONT|Bedeutung, die erst durch die grammatische Konstruktion hinzukommt.|Meaning contributed by the construction itself.
HOOK|Verbindet die Bedeutung dieser Gruppe mit dem restlichen Satz. Enthält ihren zentralen Bezug und ihre Reichweite.|Connects the meaning of this phrase to the rest of the sentence through its main reference and scope.
INDEX|Worauf sich die Gruppe bezieht, etwa auf den Hund oder den Vorgang des Schlafens.|What the phrase refers to, such as the dog or the event of sleeping.
XARG|Beteiligter, den eine andere Wortgruppe mitbenutzen kann, oft das Subjekt wie „er“ in „er versucht zu schlafen“.|Participant another phrase can share, often the subject, as in “er versucht zu schlafen” (he tries to sleep).
LTOP|Oberster Anknüpfungspunkt für die Bedeutung dieser Gruppe. Von hier aus wird ihre Reichweite bestimmt.|Top label for the meaning of this expression. It is the starting point for determining scope.
KEY KEYREL|Zentraler Bedeutungsbaustein des Eintrags, etwa die Beziehung „sehen“ beim Verb „sieht“.|Main unit of meaning for the entry, such as the relation “see” for “sieht”.
ALTKEY ALTKEYREL ALT2KEYREL|Weiterer Bedeutungsbaustein, den dieses Wort neben seiner Hauptbedeutung einbringt.|An additional relation contributed by the word alongside its main one.
RELS|Liste der einzelnen Bedeutungsbausteine. „Der Hund schläft“ enthält u. a. Hund und Schlafen.|List of elementary meanings. “Der Hund schläft” includes the dog and the act of sleeping.
PRED +PRED --KEY|Name der ausgedrückten Bedeutung. So steht „_hund_n_rel“ für das Nomen „Hund“.|Name of the meaning expressed. For example, “_hund_n_rel” represents the noun “Hund” (dog).
CARG +CARG|Fester Textwert, etwa der genaue Name einer Person oder die ursprüngliche Schreibung eines Wortes.|Literal text, such as a person’s name or the original spelling of a word.
LBL|Kennung für die Stelle, an der diese Bedeutung in die Gesamtaussage eingebunden ist.|Label identifying where this piece of meaning fits into the whole statement.
ARG0|Das beschriebene Ding oder Ereignis selbst, etwa der Vorgang des Sehens.|The entity or event being described, such as the act of seeing.
ARG1|Erste beteiligte Größe. Bei „sehen“ ist das die Person, die sieht.|First participant or input. For “sehen” (see) this is the one doing the seeing.
ARG2|Zweite beteiligte Größe. Bei „sehen“ ist das, was gesehen wird.|Second participant or input. For “sehen” (see) this is what is seen.
ARG3|Dritte Rolle der Bedeutung. Bei Verben mit mehreren Objekten kann dies ein weiteres Objekt sein.|Third semantic role. With verbs taking multiple objects, this may be another object.
ARG4|Vierte Rolle, falls die beschriebene Beziehung vier Beteiligte braucht.|Fourth role for a relation that involves four participants.
RSTR|Worüber eine Mengenangabe spricht. In „alle Hunde schlafen“ grenzt „Hunde“ die Menge ein.|What a quantifier ranges over. In “all dogs sleep”, “dogs” restricts the set.
BODY|Was über die ausgewählte Menge ausgesagt wird, z. B. „schlafen“ in „alle Hunde schlafen“.|What is said about the selected set, such as “sleep” in “all dogs sleep”.
HCONS|Bedingungen für die Reichweite von Ausdrücken wie „alle“ und „nicht“. Sie können mehrere Lesarten offenlassen.|Constraints on the scope of expressions like “all” and “not”. More than one reading may still be possible.
HARG|Oberer Bezugspunkt einer Bedingung zur Reichweite, etwa die noch offene Stelle bei „alle“.|Upper end of a scope constraint, for example the open slot in “all”.
LARG|Unterer Bezugspunkt einer Bedingung zur Reichweite. Hier wird eine konkrete Bedeutung angeschlossen.|Lower end of a scope constraint, where a particular meaning attaches.
SLASH _SLASH|Noch zu verbindende Lücke. In „Den Hund sehe ich“ fehlt hinter „sehe“ das Objekt, das vorne steht.|Gap waiting for a match. In “Den Hund sehe ich”, the object of “sehe” appears at the front.
REL|Bezug eines Relativausdrucks auf ein anderes Wort, etwa von „der“ auf „Hund“ in „der Hund, der bellt“.|Link from a relative expression to its antecedent, as in “der Hund, der bellt” (the dog that barks).
QUE|Information über Fragewörter wie „wer“ oder „wo“, die bis zur ganzen Frage weitergegeben wird.|Information about words such as “wer” (who) or “wo” (where), passed up to the question.
ARGS|Bestandteile, aus denen eine Regel diese Einheit gebildet hat.|Parts a grammar rule combined to build this unit.
HEAD-DTR|Teil der Konstruktion, der die grammatische Art des Ganzen bestimmt.|Part of the construction that determines the category of the whole.
NON-HEAD-DTR|Weiterer Baustein neben dem Kopf, etwa ein Objekt oder eine nähere Beschreibung.|Part combined with the head, such as an object or modifier.
FIRST|Erster Eintrag der Liste.|First item in the list.
REST|Alles, was nach dem ersten Listeneintrag übrig bleibt.|Everything after the first item in the list.
LIST +LIST|Beginn einer Liste. Bei einer Differenzliste zählen nur Einträge bis zur Grenze LAST.|Start of a list. For a difference list, only items before the LAST boundary count.
LAST +LAST|Grenze der Liste. Ab hier gehört der Rest nicht mehr zu diesem Abschnitt.|List boundary. The remaining items from this point onward fall outside this section.
MORPH +MORPH|Aufbau der Wortform, etwa Stamm und Endung von „spiel-t“.|How a word is built, for example the stem and ending in “spiel-t”.
STEM LR_STEM --STEM|Wortstamm, an den Endungen treten können, etwa „spiel“ in „spielt“.|Stem that can take endings, such as “spiel” in “spielt”.
INFL|Beugungsmerkmale der Wortform, z. B. die Endung für Fall oder Zahl.|Inflectional properties, such as the ending that marks case or number.
INFLECTED LR_INFLECTED|Ist die Beugung des Wortes bereits erfolgt?|Has the word already been inflected?
NEEDS-AFFIX|Braucht diese Form noch einen Wortbaustein wie eine Endung?|Does this form still need an affix such as an ending?
MCLASS|Beugungsklasse. Wörter derselben Klasse bilden ihre Formen nach ähnlichen Mustern.|Inflection class. Words in the same class form their endings in similar ways.
AGR UNIAGR KEYAGR KEYAGR2|Übereinstimmung zusammengehöriger Wörter, etwa „der kleine Hund“ gegenüber „die kleinen Hunde“.|Agreement between words, as in “der kleine Hund” versus “die kleinen Hunde” (one dog versus several).
DEF-AGR|Übereinstimmung der Formen bei einem bestimmten Artikel wie „der“.|Agreement with a definite article such as “der” (the).
NODEF-AGR|Übereinstimmung der Formen ohne bestimmten Artikel.|Agreement when there is no definite article.
CAS _CAS CASE --CAS CASE-TYPE|Grammatischer Fall. „Der Hund“ steht im Nominativ, „den Hund“ im Akkusativ.|Grammatical case. “Der Hund” is nominative and “den Hund” accusative.
MORPH-CASE|Welchen Fall die Wortform ausdrücken kann. Eine Endung kann zu mehreren Fällen passen.|Case expressed by the word form. A single ending can fit several cases.
PCASE|Fall, den eine Präposition verlangt, etwa Dativ nach „mit“.|Case required by a preposition, such as the dative after “mit” (with).
PNG|Person, Zahl und grammatisches Geschlecht zusammen. „Sie“ kann z. B. weibliche Einzahl oder Mehrzahl sein.|Person, number and grammatical gender together. “Sie” can be feminine singular or plural.
PN --SIND|Person und Zahl, die z. B. bei Subjekt und Verb übereinstimmen müssen.|Person and number, which must agree between subject and verb, for example.
PERS _PER|Grammatische Person. „Ich“ spricht, „du“ wirst angesprochen, „er“ wird erwähnt.|Grammatical person. “Ich” speaks, “du” is addressed, “er” is spoken about.
1|Erste Person, also Sprecher wie „ich“ oder „wir“.|First person, the speaker, as in “ich” or “wir”.
2|Zweite Person, also Angesprochene wie „du“ oder „ihr“.|Second person, the addressee, as in “du” or “ihr”.
1+2|Information über die am Gespräch Beteiligten, Sprecher und Angesprochene.|Information about speech participants, both speaker and addressee.
NUM|Zahl. Bezeichnet das Wort eines oder mehrere, etwa „Hund“ oder „Hunde“?|Number. Does the word denote one or several, such as “Hund” or “Hunde”?
GEND|Grammatisches Geschlecht, etwa männlich bei „der Hund“ und sächlich bei „das Kind“.|Grammatical gender, as in masculine “der Hund” and neuter “das Kind”.
DECL NP-DECL|Beugungsmuster der Nominalgruppe. Vergleiche „guter Wein“ mit „der gute Wein“.|Declension pattern of a noun phrase. Compare “guter Wein” with “der gute Wein”.
A-INFL|Welche Endung ein Adjektiv in dieser Umgebung tragen kann.|Which ending an adjective can take here.
DEF|Bestimmtheit, z. B. „der Hund“ gegenüber „ein Hund“.|Definiteness, for example “the dog” versus “a dog”.
DROP-DET|Darf der Artikel wegfallen, wie in „Kinder spielen“?|May the determiner be left out, as in “Kinder spielen” (Children play)?
MASS-NOUN|Stoffbezeichnung wie „Wasser“, das üblicherweise als Menge angegeben wird.|Mass noun such as “water”, usually described in amounts.
MASS-UNIT|Maßeinheit für eine Menge, etwa „Liter“ in „ein Liter Wasser“.|Unit of measure, such as “liter” in “a liter of water”.
E|Zeit und Darstellungsweise eines Vorgangs, z. B. Gegenwart und Wirklichkeitsform.|Time and manner of presenting an event, such as present tense and indicative mood.
TENSE|Zeitform des Verbs, z. B. „geht“ gegenüber „ging“.|Verb tense, for example “geht” (goes) versus “ging” (went).
MOOD|Aussageweise, etwa „ist“ für eine Feststellung oder „wäre“ für eine Möglichkeit.|Mood, for example “ist” for a statement or “wäre” for a possibility.
PERF|Ein Plus ergibt je nach Zeitform (TENSE) Perfekt, Plusquamperfekt oder Futur II.|A plus combines with TENSE to mark the present perfect, past perfect or future perfect.
PERFECTIVE|Bezeichnet einen Vorgang als Ganzes.|Presents an event as a whole.
STAT STATIVE|Beschreibt der Ausdruck einen Zustand wie „wissen“?|Does this expression describe a state like “knowing”?
SF|Satzfunktion. Wird etwas ausgesagt, gefragt oder verlangt?|Sentence function. Is this a statement, question or command?
LABEL-NAME|Kürzel für diesen Knoten im Syntaxbaum.|Short label for this node in the syntax tree.
PHRASE|Ist die Einheit aus mehreren grammatischen Teilen aufgebaut?|Is the unit built from grammatical parts?
LEX|Wird die Einheit als einzelnes Wort behandelt?|Is this treated as a lexical unit?
LEX-COMPLETE CLE|Ist die Bildung des Lexikoneintrags abgeschlossen?|Has the lexical entry been fully built?
LKEYS|Wichtige Merkmale, über die Regeln diesen Wörterbucheintrag erkennen und mit anderen verbinden.|Key properties that rules use to identify this lexical entry and connect it with others.
KEYFORM|Für den Eintrag entscheidende Wortform.|Word form used to identify the entry.
KEYSORT SORT|Bedeutungsklasse, etwa Mensch, Gegenstand oder Vorgang.|Kind of entity or event, for example a human, object or action.
KEYTAG|Kennzeichnung zur Auswahl eines passenden Lexikoneintrags.|Tag used to select a matching lexical entry.
PFORM|Genaue Präposition, z. B. „auf“ in „warten auf“.|Specific preposition, such as “auf” in “warten auf” (wait for).
CFORM|Form des Satzeinleiters, etwa „dass“ oder „ob“.|Form of the clause introducer, such as “dass” (that) or “ob” (whether).
SP-FORM|Abtrennbarer Verbteil, etwa „an“ in „er ruft an“.|Separable part of a verb, such as “an” in “er ruft an” (he calls).
SEP|Kann sich der Verbzusatz vom Stamm lösen?|Can the verb particle separate from its stem?
__VC _VC|Merkmal für die Verbindung mehrerer Verbteile zu einem Verbkomplex.|Tracks whether verb parts can form a cluster.
FLIP|Abweichende Reihenfolge im Verbkomplex, etwa „hat kommen müssen“.|Alternative verb order in a cluster, as in “hat kommen müssen”.
PASSIVE --PSV|Passivbildung, etwa „der Hund wird gesehen“.|Passive voice, as in “der Hund wird gesehen” (the dog is seen).
ERG ERG-SUBTR|Behandlung des Verbbeteiligten bei einem Wechsel der Satzkonstruktion, etwa bei „das Glas zerbricht“.|How a verb argument is treated when the construction changes, as in “das Glas zerbricht” (the glass breaks).
LOG-SUBJ|Wer die Handlung inhaltlich ausführt, auch wenn er im Passiv nicht als Subjekt erscheint.|Who performs the action, even when not expressed as the subject in a passive sentence.
VERBMODPOSS|Ist eine nähere Bestimmung des Verbs möglich?|Can a modifier describe the verb here?
--ZU|Kennzeichnet einen Infinitiv mit „zu“, etwa „zu gehen“.|Marks an infinitive with “zu”, as in “zu gehen” (to go).
--SUB|Interne Angabe zur Einbettung des Verbs in einen übergeordneten Satz.|Internal marker for embedding a verb under another clause.
--COH|Wie eng sich ein Verb mit einem anderen Verb verbinden lässt.|How closely a verb can combine with another verb.
--OIND|Bezug auf einen weiteren Beteiligten, etwa das Objekt eines Verbs.|Reference to another participant, for example a verb’s object.
--BND|Kennzeichnet, ob ein Bezug innerhalb der Konstruktion gebunden ist.|Tracks whether a reference is bound within the construction.
--TOP TOP --TPC|Information zum hervorgehobenen oder vorangestellten Satzteil, etwa „den Hund“ in „Den Hund kenne ich“.|Tracks a prominent or fronted phrase, such as “den Hund” in “Den Hund kenne ich” (That dog I know).
_TOPIC-DROP|Auslassung eines erschließbaren Satzanfangs, etwa „Hab ich gesehen“.|Omission of an understood topic, as in “Hab ich gesehen” (I saw that).
EXTRA EXTRA-POSS|Auslagerung eines Satzteils nach rechts, etwa „dass er kommt“ in „ich habe gehört, dass er kommt“.|Moving a constituent to the right, such as the clause after “gehört” in “ich habe gehört, dass er kommt”.
OPT OPTIONAL|Ist diese Ergänzung oder dieser Regelschritt freiwillig?|Is the complement or rule step optional?
DROP _DROP|Weglassen einer sonst erwarteten Ergänzung.|Omission of an otherwise expected complement.
NO_ADJ|Beschränkung für das Hinzufügen einer näheren Bestimmung.|Restriction on adding a modifier.
GF|Grammatische Funktion, etwa Subjekt oder Objekt.|Grammatical function, such as subject or object.
_PRON|Besonderheiten von Fürwörtern wie „es“ oder „sich“.|Properties of pronouns such as “es” (it) or “sich” (oneself).
EXPL|Platzhalter ohne eigenen Gegenstand, etwa „es“ in „es regnet“.|Placeholder without its own referent, like “it” in “it rains”.
REFL|Rückbezug wie „sich“ in „sie wäscht sich“.|Reflexive reference, as in “sie wäscht sich” (she washes herself).
ADJUNCTION|Wie eine nähere Bestimmung an ein Wort oder eine Gruppe angefügt wird.|How a modifier attaches to a word or phrase.
SGF|Gemeinsames Subjekt in verbundenen Sätzen, etwa „Kam herein und setzte sich“.|Subject sharing between coordinated clauses, as in “came in and sat down”.
LOR|Die Seite, die den gemeinsamen Bezug für das Subjekt liefert.|Side that supplies the shared subject reference.
LEE|Die Seite, die den gemeinsamen Subjektbezug übernimmt.|Side that receives the shared subject reference.
COORD|Verknüpfung gleichrangiger Teile, etwa „Hund und Katze“.|Coordination of equal parts, such as “dog and cat”.
COORDFORM _MYCOORDFORM|Form des Bindeworts in dieser Verbindung, etwa „und“.|Conjunction used for coordination, such as “und” (and).
_DEPCOORDFORM|Passendes Gegenstück eines Bindeworts, etwa „oder“ zu „entweder“.|Matching conjunction, such as “or” paired with “either”.
--COORD-SEP|Kann hier ein Komma oder Semikolon zwei Teile einer Aufzählung trennen? Die Adjektivendung allein liefert kein Trennzeichen.|Can a comma or semicolon separate two items here? An adjective ending alone provides no separator.
--COORDPAIRED|Wird ein zweiteiliges Bindewort verwendet?|Is the conjunction part of a pair?
ASYND_COORD|Reihung ohne Bindewort, etwa „eins, zwei, drei“.|Coordination without a conjunction, as in “one, two, three”.
_THIRD|Interne Markierung eines dritten Elements in der lokalen Struktur.|Internal marker for a third element in the local structure.
L-INDEX|Worauf der linke Teil der Verbindung verweist.|Referent of the left part of a coordination.
R-INDEX|Worauf der rechte Teil der Verbindung verweist.|Referent of the right part of a coordination.
L-HNDL|Anknüpfungspunkt für die Bedeutung des linken Teils.|Scope label for the left part.
R-HNDL|Anknüpfungspunkt für die Bedeutung des rechten Teils.|Scope label for the right part.
I _I --I|Kennung, über die sich passende Bezüge im Satz verbinden lassen.|Index used to link matching references in the sentence.
--RELI|Bezug des Relativsatzes auf das beschriebene Ding.|Entity that the relative clause describes.
--RELH|Anknüpfungspunkt für die Bedeutung eines Relativsatzes.|Attachment point for the meaning of a relative clause.
REL-CLAUSE-PROJ|Kennzeichnung einer Wortgruppe, aus der ein Relativsatz aufgebaut wird.|Marks a constituent in the formation of a relative clause.
RP-HEAD|Kopfeigenschaften des zugehörigen Pronominalteils.|Head properties of the associated pronominal part.
LPER|Ist der linke Rand der Gruppe bereits besetzt?|Is the left edge of this phrase occupied?
RPER|Ist der rechte Rand der Gruppe bereits besetzt?|Is the right edge of this phrase occupied?
LPE NP-LPE|Bedingung für den linken Rand einer Nominalgruppe, etwa für vorangestellte Begleiter.|Condition on the left edge of a noun phrase, for example its preceding determiners.
ELLIPSE|Aus dem Zusammenhang ergänzbare Auslassung, wie in „ich Tee und er Kaffee“.|Material left implicit and supplied by context, as in “I like tea and he coffee”.
CAT-CHANGE|Wechsel der grammatischen Kategorie, etwa vom Verb zum Nomen.|Change of grammatical category, such as a verb becoming a noun.
MODCONT|Bedeutungsbeitrag einer näheren Bestimmung, etwa „heute“ zu „schlafen“.|Meaning added by a modifier, such as “today” modifying “sleep”.
--SCOPAL|Bestimmt der Ausdruck die Reichweite anderer Bedeutungen, wie bei „nicht“?|Does this expression take scope over other meanings, as “not” does?
_LTOPS|Gesammelte obere Bezugspunkte der beteiligten Bedeutungen.|Top labels collected from the component meanings.
MSORT MODAL|Angaben zu Möglichkeit oder Notwendigkeit, etwa „kann“ und „muss“.|Modality, such as possibility or necessity expressed by “can” or “must”.
PSORT|Art der beschriebenen Beziehung, etwa Ort, Richtung oder Zeit.|Kind of relation expressed, such as location, direction or time.
DIM|Größe oder Dimension einer Angabe, etwa Länge oder Zeit.|Dimension of a measurement, such as length or time.
DAY|Tag einer Datumsangabe.|Day in a date.
MONTH|Monat einer Datumsangabe.|Month in a date.
HOUR|Stundenanteil einer Uhrzeit.|Hour in a time expression.
MINUTE|Minutenanteil einer Uhrzeit.|Minute in a time expression.
REGION|Zahlenbereich, etwa Zahlen unter hundert oder gültige Minuten.|Numeric range, for example numbers below a hundred or valid minutes.
VALUE|Konkreter Wert der übergeordneten Angabe.|Actual value of the enclosing property.
CPR|Steigerungsstufe, etwa „klein“, „kleiner“ oder „am kleinsten“.|Degree of comparison, such as small, smaller or smallest.
P|Eingefügter Wortbaustein, etwa „ge“ bei der Bildung eines Partizips.|Inserted word part, such as “ge” when forming a participle.
U|Umlaut bei der Beugung, etwa „a“ zu „ä“ in „Hand – Hände“.|Vowel change during inflection, such as “a” to “ä” in “Hand – Hände”.
FIN|Merkmale der gebeugten Verbform, etwa Zeit und Aussageweise.|Properties of the finite verb form, such as tense and mood.
ANC|Mögliche Bezugspunkte für andere Ausdrücke im Satz.|Potential anchors for other expressions in the sentence.
ACTIVE|Derzeit verfügbare Bezugspunkte.|Currently available anchors.
INERT|Zurückgestellte Bezugspunkte.|Anchors set aside at this stage.
SELF|Bezugspunkt der Einheit selbst.|Anchor for this expression itself.
LR|Regeln, mit denen aus einem Lexikoneintrag eine weitere Form entsteht.|Rules that derive a new form from a lexical entry.
BASIC|Kennzeichnet die Grundform vor weiteren Regelschritten.|Marks the basic form before further rule applications.
REORDER|Änderung der Reihenfolge durch eine Regel.|Change in order caused by a rule.
ITERATE|Kann die Regel wiederholt angewendet werden?|Can the rule be applied repeatedly?
POSS-AFF|Angabe zu möglichen angefügten Wortbausteinen.|Information about possible affixes.
RESTR-COLL|Gesammelte Bedingungen, die bei weiteren Regelschritten gelten.|Collected constraints that apply to later rule steps.
KEY-ARG|Eingabeteil, mit dem der Parser die Regelanwendung beginnt.|Input part the parser starts with when applying a rule.
ROOT|Kann diese Einheit einen vollständigen Analysebaum abschließen?|Can this unit serve as the root of a complete analysis?
SPANNING-ONLY|Beschränkung auf eine Analyse der gesamten Eingabe.|Restriction to an analysis covering the full input.
VF|Angabe zum Vorfeld, der Position vor dem gebeugten Verb.|Information about the initial position before a finite verb.
TOKENS|Einzelne Textstücke, aus denen das Wort gelesen wurde.|Individual pieces of text used to read the word.
FORM +FORM ORTH|Geschriebene Wortform, gegebenenfalls für die Suche im Lexikon vereinheitlicht.|Written form, possibly normalized for dictionary lookup.
PHON|Lautliche Form des Ausdrucks.|Sound form of the expression.
ONSET|Erster Laut eines Wortes.|Initial sound of a word.
+FROM FROM CFROM +CFROM|Anfangsposition im Eingabetext. Die Zählung beginnt bei null.|Starting position in the input text, counted from zero.
+TO TO CTO +CTO|Position direkt hinter dem Textabschnitt.|Position just after the text span.
+ID +IDS WLINK|Kennung des zugehörigen Textstücks in der Eingabe.|Identifier linking to the corresponding input token.
+CASE|Groß- und Kleinschreibung des Wortes.|Capitalization pattern of the word.
+CLASS CLASS|Art des Textstücks, etwa Buchstaben, Zahl oder Satzzeichen.|Kind of token, such as letters, a number or punctuation.
+TRAIT|Herkunft des Eintrags, etwa direkt aus dem Wörterbuch.|Source of the entry, such as the built-in dictionary.
+TNT +STAG|Automatisch vorgeschlagene grammatische Klassen für dieses Wort.|Automatically suggested grammatical classes for the word.
+TAGS|Liste der vorgeschlagenen Wortarten.|List of proposed part-of-speech tags.
+PRBS|Geschätzte Wahrscheinlichkeiten der vorgeschlagenen Wortarten.|Estimated probabilities of the proposed tags.
+INITIAL|Steht das Wort am Anfang der Eingabe?|Is this word at the start of the input?
+TAG-ONSET|Steht dieses kleingeschriebene Wort direkt nach einem Komma? Dann kann hier eine Rückfrage beginnen.|Does this lowercase word immediately follow a comma? A tag question can begin here.
+LEMMA|Wörterbuchform, etwa „gehen“ für „ging“.|Dictionary form, such as “gehen” for “ging”.
+HEAD-LEMMA|Grundform des bestimmenden Wortteils.|Dictionary form of the head component.
+MCAT +FEATURES|Grammatische Angaben aus der Wortformerkennung.|Properties supplied by the word form analyzer.
+ACROCHECK|Prüfung, ob eine Abkürzung aus Anfangsbuchstaben vorliegt.|Check for an acronym made from initials.
NEW-ORTH|Markierung für die neue Rechtschreibung.|Marker for reformed German spelling.
+INPUT INPUT|Eingabe einer Umformungsregel.|Input to a transformation rule.
+OUTPUT OUTPUT|Ergebnis einer Umformungsregel.|Output of a transformation rule.
+CONTEXT CONTEXT|Umgebung, in der die Regel anwendbar ist.|Surrounding context where the rule applies.
+POSITION|Lage der Textstücke zueinander.|Relative positions of tokens.
+JUMP|Sprung über Zwischenschritte bei der Verarbeitung der Eingabe.|Skip over intermediate steps during input processing.
INSTLOC|Interne Ortskennung, über die Bedeutungen verbunden werden.|Internal location identifier used to link meanings.
SCRATCH --TL|Zwischenspeicher für Werte während der Regelanwendung.|Temporary storage for values while a rule applies.
EQUAL|Die angegebenen Werte müssen übereinstimmen.|The indicated values must match.
SUBSUME|Prüft, ob eine allgemeinere Beschreibung auf eine speziellere passt.|Tests whether a general description covers a more specific one.
TRIGGER TRIGGER-CONSTRAINT|Bedingung, die einen weiteren Verarbeitungsschritt auslöst.|Condition that triggers a further processing step.
FILTER|Bedingung zum Aussortieren unpassender Kandidaten.|Condition for filtering out incompatible candidates.
FLAGS|Steuerangaben für die Verarbeitung der Regel.|Settings controlling how the rule is processed.
META-PREFIX|Zusatz vor dem Kürzel im Baum.|Prefix added to the tree label.
META-SUFFIX|Zusatz hinter dem Kürzel im Baum.|Suffix added to the tree label.
ADJ-ORTH|Groß- oder Kleinschreibung des Adjektivs. Sie hilft, „müde“ von einem substantivierten „Müde“ zu unterscheiden.|Capitalization of the adjective. It helps distinguish “müde” (tired) from “Müde” (tired people).
--SEC-HOST|Das Geschehen, zu dem das Partizip eine zusätzliche Aussage macht.|The event or situation that the participle adds information to.
--ADDRESS|Welche Gruppe kann mit dieser Form angesprochen werden? „Einer“ greift eine Person heraus, „alle“ meint die gesamte Gruppe.|Who can be addressed with this form? “Einer” picks one person, “alle” refers to the whole group.
--AGR-IMP|Die passende Imperativform, etwa „hilf“ für eine Person oder „helft“ für mehrere.|The matching imperative form, e.g. “hilf” for one person and “helft” for several.
--AGR-REF|Person, Zahl und grammatisches Geschlecht der angesprochenen Person oder Gruppe.|Person, number and grammatical gender of the addressee expression.
--TIME-PRED|Das Wort kann selbst die Zeit eines Termins angeben, etwa „heute“ in „Die Sitzung ist heute“.|This word can state when an event takes place, as in “Die Sitzung ist heute” (the meeting is today).
--TIME-FRONT|Zeigt dem Verb an, ob die vorangestellte Phrase den Zeitpunkt eines Termins nennt.|Tells the verb whether the fronted phrase states when an event takes place.
--POST-TIME|Kann dieser Zusatz auf eine vorangestellte Zeitangabe folgen, wenn diese selbst die Satzaussage bildet?|Can this modifier follow a fronted time expression that serves as the predicate?
--POST-CLASS|Die Wortklasse hilft, ein Adjektiv wie „müde“ von einer Partikel wie „schon“ zu unterscheiden.|The word class distinguishes an adjective such as “müde” (tired) from a particle such as “schon” (already).
--LOCAL-HOST|Das Wort oder die Phrase, an die eine Angabe im Baum direkt angefügt wird.|The word or phrase a modifier attaches to directly in the tree.
--ADJ-PRD|Zeigt bei einem Adjektiv, ob es die Satzaussage bildet. „Extrem“ kann so unmittelbar „müde“ verstärken.|For an adjective, indicates whether it serves as the predicate. This lets “extrem” directly modify “müde”.
--VERBAL-PRD|Kennzeichnet ein verbales Prädikat, damit dieselbe Zeitangabe in der Verbgruppe nur einmal angefügt wird.|Identifies a verbal predicate to avoid attaching the same time expression twice in a verb cluster.
--NONSGF-TPC|Die Art der Verknüpfung entscheidet, welche Satzteile vorangestellt werden können, etwa bei „Heute ist er krank oder müde“.|The type of coordination determines which constituents can be fronted, as in “Heute ist er krank oder müde” (today he is ill or tired).
--NP-EDGE|Endet der letzte Anschluss mit einer Nominalgruppe wie „mich“? Dann kann die nächste Präpositionalgruppe oft direkt folgen.|Does the last attachment end with a noun phrase like “mich”? A prepositional phrase can then often attach directly.
--PP-SITE|Kann an dieser Stelle eine Präpositionalgruppe direkt anschliessen? Nach einem abgeschlossenen Nebensatz bleibt die Zuordnung offen.|Can a prepositional phrase attach directly here? A completed embedded clause leaves the attachment open.
--PP-EXTRA|Bei Minus bevorzugt die Grammatik den direkten Anschluss dieser Präpositionalgruppe, sofern er möglich ist.|A minus favors direct attachment of this prepositional phrase where available.
--PP-JUNCTION|Die Zeichensetzung entscheidet mit, ob zwei Anschlüsse der Präpositionalgruppe gleichwertig sind. Ein Komma kann einen Nachtrag abtrennen.|Punctuation helps distinguish equivalent attachments of a prepositional phrase. A comma can set off an afterthought.
--LOCAL-SITE|Gibt an, ob die linke Wortgruppe einen direkten Anschluss erlaubt.|Indicates whether the phrase on the left allows direct attachment.
--PP-NONLOCAL|Zeigt an, ob die Präpositionalgruppe trotz einer direkten Anschlussstelle ausgelagert werden darf.|Indicates whether extraposition is allowed even when the prepositional phrase can attach directly.
--PP-ADJ|Markiert eine Präposition, die eine zusätzliche Angabe einleiten kann, etwa „mit“ in „mit dem Fernglas“.|Marks a preposition that can introduce extra information, such as “mit” in “mit dem Fernglas” (with the binoculars).
--LOW-ADJ|Hilft bei einer Verbgruppe, eine Angabe nur einmal anzufügen, wenn mehrere Stellen dieselbe Bedeutung ergeben.|Helps attach a modifier just once when several positions in a verb cluster give the same meaning.
--OVERT-FORM|Form des Hilfsverbs an dieser Stelle. Bei „wird … gesehen“ steht „wird“ weiter vorn im Satz.|Form of the auxiliary at this position. In “wird … gesehen”, “wird” appears earlier in the clause.
--STATE|Verbindet einen beschriebenen Zustand mit dem Satzteil, für den er gilt.|Links a state to the part of the sentence it describes.
--STATE-HOLDER|Wer oder was ist in diesem Zustand? Bei „Er hat das Fenster geöffnet“ kann das Fenster geöffnet sein.|Who or what is in this state? In “Er hat das Fenster geöffnet”, the window can be in the open state.
--STATE-REQ|Muss ein zusätzliches Partizip einen Zustand beschreiben? Bei „haben“ betrifft er das Objekt, bei „Lehrer werden“ das Subjekt.|Must an additional participle describe a state? Its holder is the object with “haben” and the subject with “Lehrer werden”.
--TOPIC-FRAME|Prüft bei „reden“, ob eine Angabe zum Ort oder zum Weg passt. Ein Gesprächsthema bekommt eine eigene Ergänzung.|Checks whether a modifier of “reden” can express a source or path. A topic has a dedicated complement.
--FRAME-OK|Kann die ganze Wortgruppe hier als freie Angabe dienen, etwa „vom Balkon aus“?|Can this whole phrase serve as a free modifier here, as in “vom Balkon aus” (from the balcony)?
--FRAME-GROUND|Eignet sich der Bezugspunkt für eine Orts- oder Wegangabe beim Reden? Personen und Inhalte gelten hier zunächst als Themen.|Can this referent serve as the origin or path of speech? People and content are treated as topics by default.
wh-followup|Die zweite Frage übernimmt Verb und Beteiligte aus der ersten. „Und wo?“ fragt nach dem Ort desselben Vorgangs.|The follow-up shares the first question’s verb and participants. “Und wo?” asks where the same event happens.
wh-tail-adv wh-tail-pp wh-tail-ap|Das Bindewort leitet eine verkürzte Frage ein. Die folgende Angabe bleibt offen.|The conjunction introduces a reduced question. The following detail is requested.
wh-adv-pp wh-pp-adv|Eine Adverbgruppe und eine Präpositionalgruppe fragen nach demselben Vorgang.|An adverb phrase and a prepositional phrase ask about the same event.
wh-series|Ein weiteres Fragewort kommt zu einer schon verbundenen Gruppe. Das Komma trennt die Fragewörter.|Another question word joins an existing group. The comma separates the question words.
wh-boundary|Mit „seit“, „ab“ oder „bis“ fragt „wann“ nach einer zeitlichen Grenze.|With “seit”, “ab” or “bis”, “wann” asks about a time boundary.
wh-np-h|Ein Fragewort wie „was“ oder eine Wortgruppe wie „welches Buch“ steht vorn. Der Satz fragt nach der fehlenden Person oder Sache.|A question word like “what” or a phrase like “which book” comes first. The question asks for the missing person or thing.
--INDEPENDENT-PATIENT|Ist der Betroffene unabhängig vom Subjekt? Bei „sich“ ist das ausgeschlossen. Manche Verben brauchen diese Unabhängigkeit nur für die Zustandslesart mit „haben“.|Can the affected participant be independent of the subject? Reflexive “sich” rules this out. Some verbs require it only for a state reading with “haben”.
independent-state-transitive-le|Bei diesem Verb kann „haben“ einen Objektzustand nur mit einem eigenständigen Betroffenen beschreiben. Das Perfekt bleibt möglich.|With this verb, “haben” can describe an object state only with an independent patient. The perfect remains possible.
--STATE-OK|Kann das Partizip hier einen Zustand beschreiben? Ein Minus lässt die Verwendung im Perfekt oder Passiv weiterhin zu.|Can this participle describe a state here? A minus still allows perfect or passive uses.
PUNCT SIGNPUNCT|Satzzeichen und ihre grammatische Funktion in dieser Gruppe.|Punctuation and its grammatical role in this phrase.
LPUNCT|Satzzeichen am linken Rand.|Punctuation at the left edge.
RPUNCT|Satzzeichen am rechten Rand.|Punctuation at the right edge.
--LEFT_SISTER_RPUNCT|Satzzeichen am Ende der benachbarten linken Gruppe.|Punctuation at the end of the adjacent phrase on the left.
INFPUNCT --INF_PPAIR|Zeichensetzung rund um eine Infinitivgruppe.|Punctuation around an infinitive phrase.
--LEFT_INFCOMMA|Komma vor der Infinitivgruppe.|Comma before the infinitive phrase.
--RIGHT_INFCOMMA|Komma nach der Infinitivgruppe.|Comma after the infinitive phrase.
--TRANS_INFCOMMA|Weitergabe der Kommainformation für eine Infinitivgruppe.|Passing on comma information for an infinitive phrase.
QPAIR|Legt fest, welche öffnenden und schließenden Anführungszeichen zusammenpassen.|Specifies which opening and closing quotation marks form a pair.
EMBEDDED-ONLY|Diese Form braucht eine übergeordnete Konstruktion oder eine eigene Regel für kurze Antworten.|This form needs a larger construction or a special rule licensing a short answer.
PAREN|Einschub oder Klammerung innerhalb des Satzes.|Parenthetical expression or brackets inside the sentence.
PAIRED --PAIRED PUNCTPAIR|Zusammengehörige Zeichen, etwa öffnende und schließende Klammer.|Matching punctuation, such as opening and closing brackets.
--LEFT_SISTER_PAIRED|Ist die linke Nachbargruppe von zusammengehörigen Satzzeichen umgeben?|Is the adjacent phrase on the left enclosed by matching punctuation?
PUNCTACCURACY PPAIRACCURACY|Wie streng die Regel die passende Zeichensetzung prüft.|How strictly the rule checks for matching punctuation.
MSGPRED --MSGPRED --PUNCT MESSAGE|Satzart, die etwa ein Fragezeichen oder Punkt signalisiert.|Sentence type indicated by punctuation such as a question mark or period.
GOT-RPUNCT-MSGPRED|Wurde die Satzart bereits aus dem abschließenden Satzzeichen übernommen?|Has the sentence type already been read from the final punctuation mark?
PUNCT-LR-ARG|Eingabe einer Regel, die ein Satzzeichen mit dem Wort verbindet.|Input to a rule that attaches punctuation to a word.
MAL MALRULE MALRU +MAL|Markierung einer Regel für mögliche sprachliche Fehler. Allein der Merkmalsname ist noch kein Fehlerbefund.|Marker for a rule modeling possible errors. The feature name alone does not establish an error.
MAL-NONLOC-VEND-BLEND MAL-VEND-PERF-BLEND MAL-VEND-IMPERF-BLEND|Prüfung auf vermischte Konstruktionen am Satzende, etwa konkurrierende Verbformen.|Check for blended constructions at the end of a clause, such as competing verb forms.
MAL-DOUBLET MAL-V1-DOUBLET MAL-VEND-DOUBLET MAL-PART-V-DOUBLET MAL-LOCAL-DOUBLET|Prüfung auf einen möglicherweise doppelt gesetzten Bestandteil.|Check for a possibly duplicated component.
MAL-INFL|Prüfung auf eine unpassende Beugungsform.|Check for a possible inflection error.
MAL-COMMA-INFL|Prüfung auf einen möglichen Fehler bei der Kommasetzung.|Check for a possible comma error.
MAL-ADJ-INFL|Prüfung der Adjektivendung.|Check of an adjective ending.
MAL-DET-INFL|Prüfung der Beugung des Artikels.|Check of a determiner’s inflection.
MAL-DAS-INFL|Prüfung der Form „das“ im jeweiligen Zusammenhang.|Check of the form “das” in its context.
MAL-VERB-INFL|Prüfung der Verbendung, etwa ob sie zum Subjekt passt.|Check of a verb ending, for instance whether it agrees with the subject.
`);

function feature(key){
 const k=key.split('.').pop().toUpperCase();
 const parts=k.match(/^--(SUBJ|O?COMP|VCOMP)(KEY|OPT|SORT|AGR|FORM)$/);
 if(!parts)return attribute(k);
 const role={SUBJ:L('Subjekt','Subject'),COMP:L('Ergänzung','Complement'),OCOMP:L('Weitere Ergänzung','Other complement'),VCOMP:L('Verbale Ergänzung','Verbal complement')};
 const info={KEY:L('zentrale Bedeutung','main meaning'),OPT:L('darf sie fehlen?','may it be omitted?'),SORT:L('Bedeutungsklasse','semantic class'),AGR:L('Übereinstimmung der Formen','agreement'),FORM:L('erwartete Wortform','expected word form')};
 return role[parts[1]]+' · '+info[parts[2]];
}

// Color the constituent itself. After the slash GG names its gap.
const treeCategories=new Map(Object.entries({
 S:'S CP RC W-C ROOT',N:'N NP D RP',V:'V VP EPS',P:'P PP',
 ADV:'ADV AD ADVP',ADJ:'ADJ AP',C:'C COORD WH-ELL',PART:'PART',
 TALK:'INTERJ Q-TAG TURN',XP:'DUMMY XP ?'
}).flatMap(([category,labels])=>labels.split(' ').map(label=>[label,category])));
function treeCategory(label){
 const [base]=label.toUpperCase().split(/[ /]/);
 return treeCategories.get(base)??treeCategories.get(base.split('-')[0])??'XP';
}
const treeLabel=glossary(`
S|Satz mit gebeugtem Verb, etwa „Der Hund schläft“.|Clause with a finite verb, such as “Der Hund schläft” (The dog sleeps).
N|Nomen oder Gruppe um ein Nomen, etwa „kleiner Hund“.|Noun or group built around a noun, such as “kleiner Hund” (little dog).
NP|Nominalgruppe, etwa „der Hund“, „Anna“ oder „sie“. Sie kann z. B. Subjekt oder Objekt sein.|Noun phrase, such as “der Hund”, “Anna” or “sie”. It may be a subject or an object.
NP-nom-sg|Nominalgruppe im Nominativ, Einzahl. Wer schläft? „Der Hund“.|Noun phrase, nominative singular. Who sleeps? “Der Hund” (the dog).
NP-nom-pl|Nominalgruppe im Nominativ, Mehrzahl. Wer schläft? „Die Hunde“.|Noun phrase, nominative plural. Who sleeps? “Die Hunde” (the dogs).
NP-acc-sg|Nominalgruppe im Akkusativ, Einzahl. Wen sehe ich? „Den Hund“.|Noun phrase, accusative singular. Whom do I see? “Den Hund” (the dog).
NP-acc-pl|Nominalgruppe im Akkusativ, Mehrzahl. Wen sehe ich? „Die Hunde“.|Noun phrase, accusative plural. Whom do I see? “Die Hunde” (the dogs).
NP-gen|Nominalgruppe im Genitiv. Wessen Halsband? Das Halsband „des Hundes“.|Genitive noun phrase. Whose collar? “Des Hundes” (the dog’s).
NP-dat|Nominalgruppe im Dativ. Wem helfe ich? „Dem Hund“.|Dative noun phrase. Whom do I help? “Dem Hund” (the dog).
NP-A-V-Mod|Nominalgruppe, die ein Adjektiv oder Verb näher bestimmt, wie „einen Tag“ in „einen Tag warten“.|Noun phrase modifying an adjective or verb, as in “einen Tag warten” (wait a day).
NP-N-Mod|Nominalgruppe, die ein Nomen näher bestimmt.|Noun phrase modifying a noun.
V|Verb oder Gruppe um ein Verb, etwa „sieht“ oder „den Hund sieht“.|Verb or group built around a verb, such as “sieht” or “den Hund sieht”.
VP|Gruppe um eine ungebeugte Verbform, etwa „ein Buch lesen“.|Phrase built around a non-finite verb, as in “ein Buch lesen” (read a book).
D|Begleiter eines Nomens, etwa „der“, „ein“ oder „mein“.|Determiner of a noun, such as “der”, “ein” or “mein”.
P|Präposition wie „mit“, die noch eine Ergänzung erwartet.|Preposition such as “mit” (with) that still expects a complement.
PP|Präpositionalgruppe, etwa „mit dem Fernglas“.|Prepositional phrase, such as “mit dem Fernglas” (with the binoculars).
P-COMP|Präpositionalgruppe als verlangte Ergänzung, wie „auf ihn“ in „warte auf ihn“.|Prepositional complement, like “auf ihn” in “warte auf ihn” (wait for him).
P-MOD-N|Präpositionalgruppe, die ein Nomen beschreibt, etwa „mit Hut“ in „der Mann mit Hut“.|Prepositional phrase describing a noun, as in “the man with a hat”.
P-MOD-V|Präpositionalgruppe, die ein Verb näher bestimmt, etwa „mit dem Rad“ in „mit dem Rad fahren“.|Prepositional phrase modifying a verb, as in “travel by bike”.
P-PRD|Präpositionalgruppe als Aussage über etwas, etwa „in Berlin“ in „er ist in Berlin“.|Prepositional phrase used as a predicate, as in “he is in Berlin”.
ADJ-ATT AP-ATT|Adjektiv oder Adjektivgruppe beim Nomen, etwa „sehr kleine“ in „der sehr kleine Hund“.|Attributive adjective or phrase describing a noun, as in “the very small dog”.
ADJ-PRD AP-PRD|Adjektiv oder Adjektivgruppe als Aussage, wie „sehr klein“ in „er ist sehr klein“.|Adjective or phrase used as a predicate, as in “he is very small”.
AD-ADJ|Ausdruck, der ein Adjektiv näher bestimmt, wie „sehr“ in „sehr groß“.|Modifier of an adjective, such as “very” in “very tall”.
AD-NP|Ausdruck, der eine Nominalgruppe näher bestimmt.|Expression modifying a noun phrase.
ADV|Adverb, etwa „gestern“, „dort“ oder „gern“.|Adverb, such as “gestern” (yesterday) or “dort” (there).
C|Einleitendes Wort eines Nebensatzes, etwa „dass“ oder „ob“.|Word introducing a subordinate clause, such as “dass” (that) or “ob” (whether).
CP|Eingeleiteter Nebensatz, etwa „dass er kommt“.|Clause with an introductory word, such as “dass er kommt” (that he is coming).
CP-MOD|Nebensatz als nähere Bestimmung, etwa „weil es regnet“.|Modifying clause, for example “weil es regnet” (because it is raining).
W-C|Fragesatz mit Fragewort, etwa „wo er wohnt“.|Question clause with a question word, as in “wo er wohnt” (where he lives).
RC|Relativsatz, der ein Bezugswort beschreibt, etwa „der bellt“ in „der Hund, der bellt“.|Relative clause describing an antecedent, as in “the dog that barks”.
COORD|Bindewort wie „und“ oder „oder“.|Coordinating conjunction such as “and” or “or”.
WH-ELL|Zweiter Frageteil mit mitverstandenem Prädikat. Beide Teile fragen nach demselben Vorgang.|A follow-up with an understood predicate. Both questions concern the same event.
COORD-ELL|Teil einer verkürzten Verbindung. Ein Verb oder ein Objekt gilt für beide Satzteile.|Part of a reduced coordination. A verb or object applies to both clauses.
COORD-P|Durch ein Bindewort verknüpfte Gruppe.|Phrase formed using a coordinating conjunction.
PART|Partikel, etwa ein abtrennbarer Verbteil.|Particle, for instance a separable verb component.
RP|Pronominaler Teil einer Verbindung mit einer Präposition, wie bei „da…mit“.|Pronominal component linked with a preposition, as in “da…mit” (with that).
ROOT|Wurzel des Baums. Hier laufen die Teile der Analyse zusammen.|Root of the tree, where the parts of the analysis come together.
EPS|Leere Verbposition. So verknüpft die Grammatik ein vorangestelltes Verb mit seiner Stelle am Satzende.|Empty verb position linking a fronted verb to its clause-final position.
XP|Wortgruppe, deren genaue Kategorie diese Beschriftung offenlässt.|Phrase whose specific category is left open by this label.
DUMMY|Platzhalter, den die Grammatik für den Aufbau des Satzes verwendet.|Placeholder used by the grammar to build the sentence.
INTERJ|Ausruf wie „ach“ oder „oh“.|Interjection such as “ach” or “oh”.
Q-TAG|Angehängte Rückfrage, etwa „oder?“ am Satzende.|Tag question, as in “isn’t it?” at the end of a sentence.
TURN|Gesprächsbeitrag eines Sprechers, hier mit einer Rückfrage zum gesamten ersten Teil.|One speaker’s turn with a tag question about the entire preceding part.
?|Für diesen Knoten ist keine genauere Kurzbezeichnung festgelegt.|No more specific short label is defined for this node.
`);
// Follow only the GG subject extraction chain. A compatible nominative
// label alone is insufficient: e.g. a case-ambiguous object may share it.
// Work on the full derivation, independent of collapsed nodes or unary chains.
function teachingLabels(root){
 const labels=new Map();
 function visit(node){
  node.children.forEach(visit);
  const match=/^([SV])\/(NP(?:-nom-(?:sg|pl))?)$/.exec(node.label);
  if(!match)return;
  const inherited=node.children.filter(c=>labels.has(c)&&c.label.endsWith('/'+match[2]));
  if(node.rule==='subj-slash-intro'||(inherited.length===1&&!node.rule.includes('slash-intro'))){
   labels.set(node,match[1]==='S'?'VP':'V');
  }
 }
 visit(root);
 return labels;
}
// Each recursive rule places one overt group before the remaining
// pairs. Stop at its terminal pair and leave embedded NPs untouched.
function coordinationRows(body){
 const steps=new Map(),rows=[];
 let p=body;
 while(p?.label==='COORD-ELL'){
  steps.set(p.rule,p);
  if(/^series-(v2|final|share|inverse|transfer|perfect)$/.test(p.rule)){
   const [row,tail]=p.children;
   let member=row,extra,aux;
   if(row.rule==='series-transfer-pair')[member,extra]=row.children;
   let [subject,object]=member.children,join;
   if(row.rule==='series-aux-pair'){
    const opening=subject;
    [subject,aux]=opening.children;
    if(opening.rule==='series-aux')[join,subject]=subject.children;
   }
   if(/^series-(pair|recipient)$/.test(member.rule))[join,subject]=subject.children;
   rows.push({source:row,join,subject,aux,objects:extra?[object,extra]:[object]});
   p=tail;
   continue;
  }
  if(p.rule==='remnant-comma'){
   rows.push({source:p,subject:p.children[0],objects:[p.children[1]]});
   break;
  }
  if(['remnant-pair','remnant-aux-pair','object-pair','recipient-right','parts-second'].includes(p.rule)){
   let [marker,object]=p.children,aux;
   if(marker.rule==='remnant-aux')[marker,aux]=marker.children;
   const [join,subject]=marker.children;
   const extra=steps.get('theme-right')?.children[1];
   rows.push({source:steps.get('theme-right')||p,join,subject,objects:extra?[object,extra]:[object],aux});
   break;
  }
  p=p.children.find(x=>x.label==='COORD-ELL');
 }
 return {steps,rows};
}

// These are display groups. The AVM inspector always uses an actual
// derivation node that contains the complete displayed span.
function coordinationGroups(n,words){
 function group(display,source,children){
  return {id:display+':'+source.id,display,source,children,label:source.label,
   start:children[0].start,end:children.at(-1).end};
 }
 // Keep the shared verb or particle outside both conjuncts. Each
 // displayed clause maps to an ACE node with exactly the same span.
 if(n.rule==='coord-verbal-edge'||n.rule==='coord-particle-edge'){
  const [pair,shared]=n.children;
  if(!['periphery-complements','periphery-pair'].includes(pair.rule))return;
  const [left,joined]=pair.children;
  if(!['periphery-und','periphery-oder'].includes(joined.rule))return;
  const [join,right]=joined.children;
  const labels={
   'periphery-embedding':'S','periphery-main':'S',
   'periphery-report':'VP','periphery-verb':'VP',
   'periphery-dass':'CP','periphery-subject':'S · V ∅'
  };
  function project(node){
   const display=labels[node.rule];
   return display?group(display,node,node.children.map(project)):node;
  }
  const parts=[project(left),join,project(right),shared];
  if(parts.map(words).join(' ')===words(n))return parts;
  return;
 }
 if(!['coord-ellipsis','coord-final-gap','coord-parts'].includes(n.rule))return;
 const [subject,body]=n.children;
 const {steps,rows}=coordinationRows(body);
 const obj=steps.get('gap-objects')||steps.get('perfect-objects')||steps.get('final-objects')||
  steps.get('recipient-left')||steps.get('parts-first');
 if(!rows.length||!obj)return;
 const left=[obj.children[0]];
 if(steps.has('gapping-transfer'))left.push(steps.get('theme-left').children[0]);
 if(body.rule!=='final-objects')left.unshift(body.children[0]);
 for(const rule of ['gapping-final','gapping-perfect','parts-pred-left','cluster-part','cluster-gap']){
  if(steps.has(rule))left.push(steps.get(rule).children[0]);
 }
 const end=steps.get('sharing-final')||steps.get('right-node-sharing')||steps.get('cluster-share');
 const result=[group('S',n,[subject,group(end?'VP ∅':'VP',body,left)])];
 for(const row of rows){
  const tail=row===rows.at(-1)&&(end||steps.get('parts-pred-right'));
  const source=tail||row.source;
  const right=row.objects.slice();
  if(row.join)result.push(row.join);
  if(row.aux)right.unshift(row.aux);
  if(tail?.rule==='cluster-share')right.push(steps.get('cluster-right').children[1]);
  if(tail)right.push(tail.children[1]);
  const display=row.aux||tail?.rule==='sharing-final'||tail?.rule==='cluster-share'?'VP':'VP ∅';
  result.push(group('S',source,[row.subject,group(display,source,right)]));
 }
 if(result.map(words).join(' ')===words(n))return result;
}
function treeHint(label,display){
 if(label==='COORD-ELL'&&display==='CP')return L('Nebensatz mit „dass“. Das Verb ganz rechts gehört zu beiden Nebensätzen.','Clause introduced by “dass”. The verb at the far right belongs to both subordinate clauses.');
 if(label==='COORD-ELL'&&display==='S · V ∅')return L('Hier stehen Subjekt und Ergänzung. Das Verb folgt einmal am Ende und gilt für beide Teilsätze.','This group contains the subject and its complement. Both clauses share the single verb at the end.');
 if(display==='VP ∅')return L('Verbalphrase mit mitverstandenem Verbteil. Das kann auch ein Hilfsverb oder Partizip sein.','Verb phrase with an understood verb, auxiliary or participle.');
 if(label==='COORD-ELL'&&display==='VP')return L('Diese Verbalphrase fasst das Verb und seine Ergänzungen zusammen. Die Merkmale zeigen die zugrunde liegende Koordinationsregel.','This verb phrase groups the verb with its complements. The features belong to the underlying coordination rule.');
 if(label==='COORD-ELL'&&display==='S')return L('Teil der Koordination mit eigenem Subjekt und eigener Aussage. Die Merkmale zeigen die zugrunde liegende Regel.','One part of a coordination with its own subject and predication. Features show the underlying rule.');
 if(display==='VP')return L('Verbalphrase. Das Verb und seine Ergänzungen bilden hier die Aussage über das vorangestellte Subjekt. Die GG markiert dessen offene Stelle hinter dem Schrägstrich.','Verb phrase. The verb and its complements say something about the fronted subject. GG marks the subject gap after the slash.');
 if(display==='V')return L('Das Verb gehört zum vorangestellten Subjekt. Hinter dem Schrägstrich steht in der GG die Kategorie dieses Subjekts.','The verb goes with the fronted subject. The original GG label gives the subject category after the slash.');
 const [main,gap]=label.split('/');
 const base=treeLabel(main)||L('Grammatischer Baustein. Ein Klick öffnet seine Merkmale.','Grammatical unit. Select it to see its features.');
 return gap===undefined?base:base+' '+L('Der Schrägstrich markiert eine offene Stelle im Satz.','The slash marks a gap in the clause.')+(gap&&gap!=='?'?' '+(treeLabel(gap)||gap):'');
}

const atomic=glossary(`
pp-junction|Grenze vor einer Präpositionalgruppe. An ihr prüft die Grammatik den Satzbau und die Zeichensetzung.|The boundary before a prepositional phrase, where syntax and punctuation are checked together.
pp-contiguous|Ohne trennendes Satzzeichen kann die Präpositionalgruppe direkt anschliessen. Eine doppelte Ableitung lässt sich so vermeiden.|With no intervening punctuation, the prepositional phrase may attach directly, avoiding a duplicate derivation.
pp-extra-site|Prüft, ob eine nachgestellte Präpositionalgruppe eine eigene Analyse braucht.|Checks whether a prepositional phrase in the final field needs a separate analysis.
d-relative-np-le|Relativpronomen wie „der“, „die“ oder „den“. Ein damit gebildeter Relativsatz kann auch eine kurze Antwort sein.|A relative pronoun such as “der”, “die” or “den”. The resulting clause can also serve as a short answer.
fragment-d-relative|Dieser Relativsatz steht für eine kurze Antwort, etwa „Die im Garten spielen.“|This relative clause forms a short answer, for example “Die im Garten spielen.”
ask-selection|Bündelt Bedingungen an die beiden möglichen Objekte von „fragen“.|Groups constraints on the two possible objects of “fragen”.
asking_sit|Ein Vorgang, bei dem jemand eine Frage stellt.|An event in which someone asks a question.
ask-nominal-le|„Fragen“ mit einem oder zwei Objekten im Akkusativ.|“Fragen” with one or two accusative objects.
ask-one-np-le|Ein Akkusativ nennt die befragte Person oder den Inhalt, etwa „ihn“ oder „das“.|A single accusative names the addressee or the content, for example “ihn” or “das”.
ask-two-np-le|Zwei Akkusative nennen die befragte Person und den Inhalt wie in „Sie fragt ihn etwas“.|Two accusatives express the addressee and the question content, as in “Sie fragt ihn etwas”.
np-acc-int-clause-verb-le|Ein Akkusativ nennt die befragte Person, ein Fragesatz den Inhalt wie in „Sie fragt ihn, wo er wohnt“.|An accusative names the addressee and an embedded question supplies the content, as in “Sie fragt ihn, wo er wohnt”.
basic-property-adj-le|Adjektiv, das eine Eigenschaft zuschreibt, wie „müde“ in „Peter ist müde“.|An adjective that predicates a property, like “müde” in “Peter ist müde”.
motion-result-adj-le motion-result-verb-le|Durch eine Bewegung erreicht jemand einen Zustand, wie „warm“ in „Sie läuft sich warm“.|Motion brings about a state, such as “warm” in “Sie läuft sich warm”.
individual-actor-le actor-transitive-le actor-nonresult-le|Diese Verblesart erwartet jemanden, der handelt oder etwas wahrnimmt. Ein einzelnes Adjektiv wie „schneller“ reicht dafür nicht aus.|This sense expects an actor or perceiver. An adjective such as “schneller” cannot fill that role on its own.
recipient-dative-verb-le|Der Dativ benennt, wem eine Handlung gilt, etwa „dem Kind“ in „Sie hilft dem Kind“.|The dative identifies the recipient, for example “dem Kind” in “Sie hilft dem Kind”.
course-object-verb-le|Die Ergänzung im Akkusativ bezeichnet eine Strecke oder Leistung, etwa „einen Marathon“.|The accusative complement describes a route or performance, such as a marathon.
sturm-sp-form|Kennzeichnet „Sturm“ als festen Bestandteil der Wendung „Sturm laufen“.|Marks “Sturm” as part of the idiom “Sturm laufen” (to protest).
+|Ja, dieses Merkmal trifft zu.|Yes, this property holds.
-|Nein, dieses Merkmal trifft nicht zu.|No, this property does not hold.
bool|Ja oder nein. Welcher Wert gilt, bleibt offen.|Either yes or no. The choice is still open.
luk|Ja, nein oder nicht anwendbar. Noch keine dieser Möglichkeiten ist ausgewählt.|Yes, no or not applicable. The choice is still open.
luk-or-undef|Kann ja, nein, nicht anwendbar oder undefiniert sein.|May be yes, no, not applicable or undefined.
na|Hier nicht anwendbar.|Not applicable here.
na_or_-|Nein oder nicht anwendbar.|No or not applicable.
na_or_+|Ja oder nicht anwendbar.|Yes or not applicable.
*undef* undef|An dieser Stelle ist kein Wert definiert.|No value is defined here.
*top*|Völlig offen. Die Grammatik schränkt diesen Wert hier noch nicht ein.|Fully open. The grammar places no restriction on this value here.
*avm*|Eine Merkmalsstruktur. Sie kann weitere Paare aus Eigenschaft und Wert enthalten.|A feature structure that may hold further property–value pairs.
*sort*|Eine Klasse möglicher Werte ohne genauere Festlegung.|A class of possible values that has not been narrowed down.
*null*|Leere Liste. Hier sind keine weiteren Einträge vorhanden.|Empty list. There are no more entries here.
*list*|Liste mit offenem Inhalt. Auch ihre Länge ist unbestimmt.|List of unspecified contents and length.
*cons*|Liste mit mindestens einem Eintrag. FIRST enthält den ersten, REST die übrigen.|List with at least one item. FIRST holds the first item and REST the remainder.
*diff-list*|Listenabschnitt von LIST bis vor LAST. So lassen sich Teile leicht zusammenfügen.|List segment from LIST up to, but excluding, LAST. This lets the grammar join segments.
singleton-diff-list singleton_que|Liste mit genau einem Eintrag.|List with exactly one item.
0-1-list|Liste, die leer sein oder einen Eintrag enthalten darf.|List that may be empty or contain one item.
string|Textwert mit noch offener Schreibweise.|Text whose exact spelling is still open.
mrs|Bedeutungsdarstellung des Satzes. Einzelne Bedeutungen werden durch gemeinsame Bezüge verbunden.|Representation of meaning in which shared references connect individual relations.
handle|Verweis auf einen Teil der Bedeutung. Er legt mit fest, wie weit etwa „nicht“ reicht.|Reference to a part of the meaning. Helps specify how far a word like “not” reaches.
qeq|Die beiden Stellen müssen zusammenpassen. Mengenangaben wie „alle“ dürfen dazwischentreten.|The two scope labels must match, allowing intervening quantifiers such as “all”.
outscopes|Die obere Bedeutung schließt die untere in ihre Reichweite ein.|The higher expression includes the lower one in its scope.
event pevent|Vorgang oder Zustand, auf den sich die Aussage bezieht.|Event or state described by the expression.
individual|Etwas, worauf sprachlich Bezug genommen wird, zum Beispiel ein Ding oder Ereignis.|Something referred to, such as an entity or an event.
ref-ind|Bezeichnet eine Person oder Sache, auf die man sich beziehen kann.|Identifies a person or thing that can be referred to.
relation|Ein Bedeutungsbaustein mit Platz für seine Beteiligten.|A unit of meaning with slots for participants.
predsort|Welche Bedeutung gemeint ist, ist noch nicht genauer festgelegt.|The specific predicate or meaning has not yet been fixed.
prop|Aussage, etwa „Er kommt.“|Statement, such as “Er kommt.” (He is coming.)
ques|Frage, etwa „Kommt er?“|Question, such as “Kommt er?” (Is he coming?)
prop-or-ques|Aussage oder Frage, noch nicht entschieden.|Statement or question, still open.
surprise|Ausruf des Erstaunens. Die Verbform ist ein Imperativ.|Exclamation of surprise with an imperative verb.
imp imperative|Imperativ, etwa „sieh“ oder „helft“. Auch manche Ausrufe haben diese Form.|Imperative, as in “sieh” or “helft”. Some exclamations also use this form.
imp-address imp-addr-silr-type|Verknüpft die Imperativform mit der angesprochenen Person oder Gruppe.|Links the imperative form with the addressee or group.
imp-one|Mit „einer“ oder „eine“ wird eine Person aus einer Gruppe angesprochen.|“Einer” or “eine” singles out one person from a group.
imp-someone|„Jemand“ greift eine unbestimmte Person aus der Gruppe heraus.|“Jemand” singles out an unspecified person in the group.
imp-all|Die Aufforderung richtet sich an alle.|The request addresses everyone.
surprise-particle-verb-le|Die Verbpartikel gehört zu einem festen Ausruf des Erstaunens.|The verb particle belongs to a conventional exclamation of surprise.
comm|Aufforderung oder Befehl.|Request or command.
indicative|Indikativ, die normale Form für Feststellungen, etwa „er ist“.|Indicative, the usual form for statements, as in “er ist” (he is).
subjunctive|Konjunktiv, etwa „er wäre“ oder „er sei“.|Subjunctive, for example “er wäre” or “er sei”.
indicative+subjunctive|Die Form passt zu Indikativ und Konjunktiv.|The form is compatible with both indicative and subjunctive.
present pres prs|Gegenwart, etwa „er geht“.|Present tense, as in “er geht” (he goes).
time-pred-le|Wort für einen Zeitpunkt, das selbst die Satzaussage bilden kann, etwa „heute“ in „Die Sitzung ist heute“.|A time word that can serve as a predicate, such as “heute” in “Die Sitzung ist heute” (the meeting is today).
nf-site|Mögliche Stelle für eine Angabe in einer Verbgruppe.|Possible position for a modifier in a verb cluster.
nf-aux|Ein Hilfsverb, das dasselbe Ereignis wie das Hauptverb beschreibt.|An auxiliary that shares the main verb’s event.
nf-pp|Eine mit einer Präposition eingeleitete Angabe, etwa „im Garten“.|A modifier introduced by a preposition, such as “im Garten” (in the garden).
nf-pp-aux|Bei einer Angabe vor der Verbgruppe prüft die Grammatik, ob hier ein gebeugtes Hilfsverb folgt.|For a modifier before a verb cluster, the grammar checks whether a finite auxiliary follows here.
free-dass-host|Merkmale, mit denen die Grammatik prüft, ob ein zusätzlicher dass-Satz eine Folge ausdrücken kann.|Information used to check whether a further dass clause can express a result.
secondary-state|Angaben dazu, welchen Zustand ein Partizip beschreibt und für wen oder was er gilt.|Information about the state described by a participle and who or what is in that state.
nonresult-transitive-le|Verb mit Objekt, etwa „sehen“. Dass man jemanden sieht, versetzt ihn allein noch in keinen neuen Zustand.|Verb with an object, like “sehen” (see). Seeing someone does not by itself put them in a new state.
past|Vergangenheit, etwa „er ging“. Zusammen mit PERF + ergibt sich das Plusquamperfekt, etwa „er war gegangen“.|Past tense, as in “he went”. Combined with PERF + this gives the past perfect, as in “he had gone”.
fut|Zukunft, etwa „er wird gehen“. Zusammen mit PERF + steht die Form im Futur II, etwa „er wird gegangen sein“.|Future tense, as in “he will go”. With PERF + this is the future perfect, as in “he will have gone”.
perfect|Perfekt, etwa „er ist gegangen“.|Perfect tense, as in “er ist gegangen” (he has gone).
finite|Gebeugtes Verb mit Person und Zahl, etwa „geht“.|Finite verb marked for person and number, such as “geht”.
no_tense|Hier ist keine Zeitform angesetzt.|No tense is assigned here.
no_mood|Hier ist kein grammatischer Modus angesetzt.|No mood is assigned here.
tam|Zeitform, Verlaufsweise und Aussageweise eines Vorgangs.|Tense, aspect and mood of an event.
sg|Einzahl, also ein einzelnes Exemplar.|Singular, one entity.
pl|Mehrzahl, also mehrere Exemplare.|Plural, more than one entity.
mas m|Männliches grammatisches Geschlecht, wie bei „der Hund“.|Masculine grammatical gender, as in “der Hund”.
fem f|Weibliches grammatisches Geschlecht, wie bei „die Katze“.|Feminine grammatical gender, as in “die Katze”.
neu n|Sächliches grammatisches Geschlecht, wie bei „das Kind“.|Neuter grammatical gender, as in “das Kind”.
mas-fem|Männlich oder weiblich.|Masculine or feminine.
mas-neu|Männlich oder sächlich.|Masculine or neuter.
1|Erste Person, z. B. „ich“.|First person, as in “ich” (I).
2|Zweite Person, z. B. „du“.|Second person, as in “du” (you).
3|Dritte Person, etwa „er“, „sie“, „es“.|Third person, as in “er”, “sie”, “es” (he, she, it).
strong|Starke Beugung. Die Endung trägt selbst viel Information, wie in „guter Wein“.|Strong inflection. The ending carries much of the grammatical information, as in “guter Wein”.
weak|Schwache Beugung, etwa bei „gute“ in „der gute Wein“.|Weak inflection, as in “gute” in “der gute Wein”.
struc-nom nom|Nominativ, der Wer-oder-was-Fall, häufig beim Subjekt.|Nominative, the case typically used for the subject.
struc-acc acc|Akkusativ, der Wen-oder-was-Fall, oft beim direkten Objekt.|Accusative, the case often used for a direct object.
dat|Dativ, der Wem-Fall, z. B. „dem Hund“.|Dative, as in “dem Hund”, often used for the recipient.
gen|Genitiv, der Wessen-Fall, z. B. „des Hundes“.|Genitive, as in “des Hundes”, often marking possession.
struc-case|Der Satzbau bestimmt den Fall des Ausdrucks.|The expression’s case is determined by its syntactic position.
lex-case|Der Fall wird durch ein bestimmtes Wort verlangt, etwa Dativ bei „helfen“.|A word requires this case, such as dative with “helfen” (help).
gf-subj|Subjekt, wie „ich“ in „ich sehe ihn“.|Subject, as in “ich” in “ich sehe ihn” (I see him).
gf-obj|Objekt, wie „ihn“ in „ich sehe ihn“.|Object, as in “ihn” in “ich sehe ihn” (I see him).
haben-auxf|Das passende Hilfsverb ist „haben“.|The matching auxiliary is “haben” (have).
sein-auxf|Das passende Hilfsverb ist „sein“.|The matching auxiliary is “sein” (be).
psv+|Passiv ist markiert.|Marked as passive.
psv-|Kein Passiv.|No passive.
non-apsv|Die Grammatik schließt hier bestimmte Passivvarianten aus.|The grammar rules out certain passive constructions here.
non_v2|Keine Verbzweitstellung.|The finite verb is not in second position.
v2_or_non_v2|Ob das Verb an zweiter Stelle steht, bleibt offen.|Whether the verb comes second is still open.
token|Ein einzelner vom Parser erkannter Textabschnitt.|A single segment of text recognized by the parser.
alphabetic|Textstück aus Buchstaben.|Token made up of letters.
direct_trait|Direkter Wörterbucheintrag ohne Schweizer Schreibvariante.|Direct dictionary lookup without a Swiss spelling alternative.
swiss_trait|Für die Suche im Wörterbuch wurde ein ss als ß gelesen. Die Eingabe bleibt erhalten.|The dictionary lookup interpreted ss as ß. The input stays intact.
vclass-irr-no-ge|Starkes Verb ohne zusätzliches ge- im Partizip, etwa „unterhalten“.|Strong verb whose past participle takes no extra ge-, as in “unterhalten”.
vx-sup-perf-no-ge-irr_infl_rule|Bildet das unregelmässige Partizip ohne ge-, etwa „bekommen“.|Forms the irregular past participle without ge-, as in “bekommen”.
native_trait|Eintrag aus dem eigenen Wortschatz der Grammatik.|Entry from the grammar’s own lexicon.
null_tnt|Keine Wortartvorschläge des vorgeschalteten Erkennungsprogramms.|No part-of-speech suggestions from the tagger.
capitalized+lower|Wort mit großem Anfangsbuchstaben und Kleinbuchstaben.|Word beginning with a capital followed by lowercase letters.
modifier_case|Schreibweise eines gewöhnlichen Adjektivs oder Verbzusatzes. Am Satzanfang darf der erste Buchstabe groß sein.|Spelling of an ordinary modifying adjective or verb particle. Its first letter may be uppercase at the start of a sentence.
capitalized+initial|Der Großbuchstabe am Satzanfang ist auch bei sonst kleingeschriebenen Wörtern korrekt.|The capital at the beginning of the sentence is correct even for words usually written in lowercase.
capitalized+medial|Großgeschriebenes Wort innerhalb eines Satzes. Seine Rolle muss zur Schreibweise passen.|A capitalized word within a sentence. Its role must fit its spelling.
capitalized+ordinary|Das Wort beginnt mitten im Satz mit einem Großbuchstaben, etwa „Mal“ in „das erste Mal“.|A word beginning with a capital inside a sentence, such as “Mal” in “das erste Mal”.
capitalized+address|Die Großschreibung kann eine Anrede markieren, etwa „Sie“ in „Ich grüße Sie“.|A capital can mark a form of address, as in “Ich grüße Sie” (I greet you).
capitalized+mention|Ein einzelnes großgeschriebenes Wort steht in Anführungszeichen.|A single capitalized word appears in quotation marks.
variable-prefix-le|Verbzusatz mit zwei Schreibweisen, etwa „recht“ oder „Recht“ in „Du hast recht“.|Verb particle with two possible spellings, as in “Du hast recht” or “Du hast Recht” (you are right).
non_capitalized+lower|Kleingeschriebenes Wort.|Lowercase word.
none|Hier ist kein entsprechender Eintrag vorhanden.|No corresponding item here.
modifiable|Kann näher beschrieben werden.|Can be modified.
unmodifiable|Keine weitere Beschreibung durch einen Zusatz möglich.|No further modifier is allowed here.
contains-slash|Eine Stelle im Satz ist noch mit einem anderen Satzteil zu verbinden.|A gap still needs to be linked with another part of the clause.
contains-no-slash|Keine offene Lücke in dieser Gruppe.|No open gap in this phrase.
contains-rel|Ein Bezug zu einem Relativausdruck liegt vor.|A relative dependency is present.
contains-no-rel|Kein offener Bezug zu einem Relativausdruck.|No outstanding relative dependency.
count-human human|Eine Person, etwa „Mann“ oder „Frau“.|A person, such as a man or woman.
count-animal|Ein zählbares Tier, etwa ein Hund.|An individual animal, such as a dog.
count-thing|Ein zählbarer Gegenstand, etwa ein Buch.|A countable object, such as a book.
geo_location|Geografischer Ort.|Geographical location.
motion_sit move_sit|Vorgang einer Bewegung.|Event involving motion.
communicat_sit|Vorgang der Verständigung, etwa Erzählen.|Act of communication, such as telling.
mental_sit|Geistiger Vorgang, etwa Glauben oder Denken.|Mental event, such as believing or thinking.
str-sm|Der Satzbau weist den Fall zu, etwa Nominativ beim Subjekt.|Case is assigned structurally, such as nominative for a subject.
situation|Ein Vorgang oder ein Zustand, den der Satz beschreibt.|An event or state described by the sentence.
tpc-subj|Das Subjekt steht im Vordergrund, etwa „der Mann“ in „Der Mann kommt“.|The subject is prominent, as in “Der Mann kommt” (The man is coming).
tpc-event|Der Vorgang selbst ist das Thema.|The event itself is the topic.
tpc|Noch offen, welcher Satzteil im Vordergrund steht.|Which constituent is prominent is still open.
prs-ind|Gegenwart im Indikativ, etwa „er sieht“.|Present indicative, as in “er sieht” (he sees).
psv|Ob eine Passivform vorliegt, bleibt offen.|Whether the form is passive is unspecified.
iforce|Satzfunktion wie Aussage oder Frage, noch nicht näher bestimmt.|Sentence function, such as statement or question, still open.
mod-relation|Bedeutungsbeziehung einer näheren Bestimmung zu dem, was sie beschreibt.|Semantic link from a modifier to what it describes.
mrs-thing|Ein noch nicht näher bestimmter Bestandteil der Satzbedeutung.|An unspecified component of sentence meaning.
fin-sm|Gebeugte Verbform, etwa „sieht“.|Finite verb form, such as “sieht” (sees).
ppp-sm|Partizip II wie „gesehen“ in „hat gesehen“.|Past participle, such as “gesehen” in “hat gesehen” (has seen).
gf-val|Die Rolle als Subjekt oder Objekt bleibt offen.|The choice of subject or object is still open.
xposs|Ob ein Satzteil nach rechts ausgelagert werden darf, bleibt offen.|Whether a constituent can be moved to the right is open.
*pron* *pron_min*|Angaben zu Platzhaltern und rückbezüglichen Pronomen wie „es“ und „sich“.|Properties of dummy and reflexive pronouns like “es” and “sich”.
undef-nonlocs|Bezüge über die Wortgruppe hinaus sind hier nicht näher bestimmt.|Links beyond this phrase are unspecified here.
no_morph|Keine weitere Zerlegung in Wortbestandteile.|No further breakdown into word parts.
case-type-sm|Ob der Fall vom Satzbau oder einem Wort bestimmt wird, ist offen.|Whether case is assigned by syntax or a word is open.
index-cont|Bezug auf das inhaltlich gemeinte Ding oder Ereignis.|Reference to the intended entity or event.
reli-type|Verweis, der einen Relativausdruck mit seinem Bezugswort verbindet.|Link from a relative expression to its antecedent.
orthog|Liste von geschriebenen Wortteilen einschließlich ihrer Positionen.|List of written forms with their positions.
case-val|Der Fall der Wortform bleibt offen.|The case of the word form is still open.
ontology anything|Noch keine Einschränkung auf eine Bedeutungsklasse wie Person, Ort oder Handlung.|No restriction yet to a semantic class such as person, place or action.
decl-val|Das Beugungsmuster ist noch offen.|The declension pattern is still open.
e-morph-type|Zeit- und Modusangaben aus der Form des Verbs.|Tense and mood information from the verb form.
tnt|Vorschläge zur Wortart mit geschätzter Wahrscheinlichkeit.|Suggested parts of speech with estimated probabilities.
syn_tense|Zeitform, die am Verb selbst ausgedrückt wird.|Tense expressed by the verb form itself.
no_tam|Keine Festlegung von Zeit, Verlauf und Aussageweise.|No tense, aspect or mood assigned.
locative-adj|Ortsangabe, etwa „im Garten“.|Location, as in “im Garten” (in the garden).
non-mass-nongeo_location|Weder ein Stoff wie Wasser noch ein geografischer Ort.|Excludes substances such as water and geographical locations.
x_- s-_x_-|Hier ist keine Auslagerung nach rechts vorgesehen.|No rightward displacement is allowed here.
s-_x_a+ s-_x_c-a+|Eine nähere Bestimmung darf rechts nachgetragen werden.|A modifier may appear later on the right.
x_c-|Ergänzungen dürfen hier nicht nach rechts ausgelagert werden.|Complements cannot be moved to the right here.
modified-modifiable|Schon näher bestimmt, weitere Beschreibungen sind möglich.|Already modified, with further modifiers allowed.
isect-modcont|Fügt eine Eigenschaft hinzu, wie „rot“ zu „Auto“.|Adds a property, such as “red” to “car”.
px-p-prfx|Wortteil einer Verbindung mit einer Präposition.|Word component in a combination with a preposition.
pclass px-all|Wortformklasse für Präpositionen wie „mit“ oder „in“.|Word form class for prepositions like “mit” or “in”.
ment_act_poly|Bedeutung kann zwischen geistigem Vorgang und Handlung liegen.|Meaning may range between a mental event and an action.
any-adj|Art der näheren Bestimmung offen, etwa Zeit oder Ort.|Kind of modification left open, such as time or place.
dass-v2-cf|Satzeinleitung mit „dass“ oder durch Verbzweitstellung.|Clause introduced with “dass” (that) or verb-second order.
dass-cf|Nebensatz mit „dass“.|Subordinate clause introduced by “dass” (that).
tensed real_tense|Eine Zeitform liegt vor. Welche, ist noch offen.|Tense is present but not yet specified.
ax-pos-null pos-uninfl|Ungesteigerte Grundform ohne Endung, etwa „klein“.|Positive form without an ending, for example “klein” (small).
ax-pos-null-or-ax-comp-null-or-ax-super-null uninfl|Ungebeugte Form ohne zusätzliche Endung.|Uninflected form without an extra ending.
nonlocal_slash|Angaben zu einer über die Wortgruppe hinausreichenden Lücke.|Information about a gap reaching beyond the phrase.
relational-adj|Nähere Bestimmung durch eine Beziehung zu einer anderen Größe.|Modifier describing a relation to another entity.
directional-acc|Richtung mit Akkusativ, etwa „in den Garten“ auf die Frage „wohin?“.|Direction marked by accusative, as in “in den Garten” (into the garden).
vx-sup-perf|Verbform in einer Perfektkonstruktion.|Verb form in a perfect construction.
pos-comp-uninfl|Ungebeugte Grundform oder Vergleichsform, etwa „klein“ oder „kleiner“.|Uninflected positive or comparative, such as “klein” or “kleiner”.
px-adv-or-ax-pos-null-or-ax-comp-null-or-ax-super-null-or-vx-sup-perf|Mehrere Formklassen passen, etwa Adverb, Adjektiv ohne Endung oder Verbform im Perfekt.|Several forms fit, such as an adverb, adjective without an ending or verb form in the perfect.
action_sit|Handlung, die jemand ausführt.|Action performed by someone.
`);

function agreement(t){
 const cases={n:L('Nominativ','nominative'),g:L('Genitiv','genitive'),d:L('Dativ','dative'),a:L('Akkusativ','accusative'),c:L('Fall offen','case open')};
 const gender={m:L('männlich','masculine'),f:L('weiblich','feminine'),n:L('sächlich','neuter'),g:L('Geschlecht offen','gender open')};
 const number={s:L('Einzahl','singular'),p:L('Mehrzahl','plural'),n:L('Zahl offen','number open')};
 const or=L(' oder ',' or ');
 const list=(s,f)=>[...s].map(f).join(or);
 if(/^(?:[ngda]+|c)-list$/.test(t))return L('Fall der Ergänzung','Case of the complement')+' · '+list(t.split('-')[0],x=>cases[x]);
 if(!/^([ngdac]+|[123]+|p)-[spn]-[gmfn]+$/.test(t)&&!/^[123]+[sp]$/.test(t))return;
 const [first,num,g]=t.includes('-')?t.split('-'):[t.slice(0,-1),t.slice(-1)];
 const role=first==='p'?L('Person offen','person open'):list(first,x=>cases[x]||L(x+'. Person',['','first','second','third'][x]+' person'));
 return [role,number[num],g&&list(g,x=>gender[x])].filter(Boolean).join(', ');
}

const relations=glossary(`
abstr_nom_rel|Hier ist ein Bezug gemeint, für den kein eigenes Nomen im Satz steht. Ein Adjektiv kann ihn näher beschreiben.|The phrase refers to something without an overt noun. An adjective can describe the referent.
_laufen_v_result-haben_rel|Durch das Laufen entsteht ein Zustand. Bei „Peter läuft den Hund müde“ wird der Hund müde.|Running brings about a state. In “Peter läuft den Hund müde”, the dog becomes tired.
_sturm+laufen_v_n-sein_rel _sturm_x_sel_rel|„Sturm laufen“ bedeutet hier, dass jemand heftig protestiert.|“Sturm laufen” means to protest vigorously.
comparison_event_rel|Der Vergleich setzt eine zweite Situation voraus. In „schneller als gestern“ ist dies die Handlung von gestern. Das Verb wird dabei nicht wiederholt.|The comparison presupposes another situation. In “faster than yesterday”, this is yesterday’s activity. The verb remains implicit.
comp_rel|Die Steigerung vergleicht eine Eigenschaft oder die Art einer Handlung (ARG1) mit einem Maßstab (ARG2). Dieser kann unausgesprochen bleiben.|A comparative relates a property or manner (ARG1) to a standard (ARG2). The standard can be implicit.
_über_a_bound_rel|Die Zahl ist eine Untergrenze. „Über fünf“ bedeutet mehr als fünf. Bei einer Ortsangabe hätte „über“ eine andere Funktion.|The number is a lower bound. “Über fünf” means more than five. Spatial “über” has a separate analysis.
_bis+zu_a_bound_rel|Die Zahl ist ein Höchstwert. „Bis zu fünf“ schließt fünf ein und lässt auch kleinere Werte zu.|The number is an inclusive upper bound. “Bis zu fünf” means five or fewer.
_lang_p_temp_rel|„Lang“ steht hinter der Zeitangabe. In „Er schläft zwei Stunden lang“ bezeichnet die ganze Gruppe die Dauer des Schlafs.|“Lang” follows the time expression. In “Er schläft zwei Stunden lang” (he sleeps for two hours), the phrase gives the duration of his sleep.
_wie_p_compare_rel|„Wie“ führt den Vergleichsmaßstab ein. In „Er schläft wie ein Kind“ wird sein Schlaf mit dem eines Kindes verglichen.|“Wie” introduces the standard of comparison. In “Er schläft wie ein Kind” (he sleeps like a child), his sleep is compared with that of a child.
_als_p_sel_rel|Das Wort „als“ führt hier den Vergleichsmaßstab ein. Bei „schneller als der Mann“ ist das „der Mann“.|Here “als” introduces the standard of comparison. In “schneller als der Mann” (faster than the man), this is “der Mann”.
compound_rel|Verknüpft die Teile eines zusammengesetzten Nomens. ARG1 bezeichnet das Grundwort, ARG2 den bestimmenden Teil. Die genaue Beziehung bleibt offen.|Links the parts of a compound noun. ARG1 identifies the head and ARG2 the modifier. The exact relation remains open.
_an+sehen_v_surprise_rel _an+schauen_v_surprise_rel _an+gucken_v_surprise_rel|Diese Redewendung drückt Überraschung aus. Ein Akkusativobjekt ist hier nicht vorgesehen.|This idiom expresses surprise. It takes no accusative object.
q-tag|Die Rückfrage bittet um Bestätigung. ARG1 verweist auf den gesamten Inhalt, auf den sie sich bezieht.|The tag asks for confirmation. ARG1 refers to the entire content being confirmed.
_def_q_rel|Bestimmter Artikel. Es geht um etwas Identifizierbares wie „der Hund“.|Definite article. Refers to something identifiable, as in “the dog”.
_ein_q_rel udef_q_rel|Unbestimmter Bezug, etwa „ein Hund“.|Indefinite reference, as in “a dog”.
pronoun_q_rel pron_rel _pron_n_ppro_rel pron_n_rel _pron_n_rel|Bezug durch ein Pronomen wie „ich“ oder „sie“.|Reference through a pronoun such as “ich” (I) or “sie” (she).
wh_q_rel|Markiert, wonach gefragt wird, etwa eine Person, eine Zeit oder einen Grund.|Marks the information being asked for, such as a person, time or reason.
abstr_property_rel abstr_apply_a_rel|Eine Eigenschaft oder die Art und Weise, wie etwas geschieht.|A property or the manner in which something happens.
measure_rel abstr_degree_rel abstr_deg_rel|Gibt an, wie stark eine Eigenschaft ausgeprägt ist oder um welche Menge es geht.|Indicates the degree of a property or the quantity involved.
reason _cause_a_rel|Der Grund, weshalb etwas geschieht.|The reason why something happens.
_goal_a_rel|Das Ziel einer Bewegung.|The destination of a movement.
_source_a_rel|Der Ausgangspunkt einer Bewegung.|The starting point of a movement.
time_rel|Zeitpunkt, etwa der mit „wann“ erfragte Zeitpunkt.|A point in time, such as the time asked about by “when”.
unspec_loc_rel|Verknüpft etwas mit einer Zeit oder einem Ort. Die Bedeutung von ARG2 zeigt, welche Angabe gemeint ist.|Links something to a time or place. The meaning of ARG2 tells you which one.
place_rel|Ortsangabe, deren genauer Ort offenbleibt.|Location whose precise identity is left open.
subord_rel|Verbindet einen untergeordneten Satz mit dem übergeordneten.|Connects a subordinate clause to its main clause.
fraction_of_rel|Der erste Ausdruck bezeichnet einen Anteil am zweiten, etwa „zehn Prozent“ an „den Stimmen“.|The first expression gives a share of the second, for example “ten percent” of “the votes”.
member_of_rel|Das Pronomen bezeichnet ein Mitglied der folgenden Gruppe, etwa „einer“ aus „der Männer“.|The pronoun selects a member of the group that follows, as in “one of the men”.
poss_rel|Zugehörigkeit, etwa die Beziehung zwischen „mein“ und „Hund“.|Possession, such as the link between “my” and “dog”.
topic_d_rel|Markiert, worüber gesprochen wird.|Marks what the sentence is about.
focus_d_rel|Markiert die besonders hervorgehobene Information.|Marks information in focus.
topic-or-focus_d_rel|Dieser Teil ist Thema oder hervorgehobene Information.|Marks the topic or the information in focus.
parenthesis_rel|Verknüpft einen selbstständigen Einschub mit der Stelle, an der er eingefügt wurde.|Links a self-contained aside to its host.
v1-parenthesis_rel|Ein Begleitsatz gibt an, wer die Aussage macht oder einschätzt.|A reporting clause identifies the source of the statement or opinion.
udef_communicat_rel|Eine Person oder Gruppe wird als Quelle genannt. Das Verb des Sagens bleibt unausgesprochen.|Names a source without an explicit reporting verb.
title_rel|Der zitierte Satz ist der Titel des genannten Werks. Seine Satzart bleibt erhalten.|The quoted clause is the title of the work. It keeps its own sentence type.
parg_d_rel|Verknüpft eine Rolle des Verbs mit einem Beteiligten in einer Passivkonstruktion.|Links a verb role with a participant in a passive construction.
`);
// Only group predicates whose lexical contrast GG actually encodes.
// Aliases on the same line can have different complement frames.
const senseGlosses=new Map();
for(const line of `
einsehen|ein+sehen-look_v_n-a-haben|etwas ansehen oder prüfen|inspect something|eine Akte einsehen
einsehen|ein+sehen-understand_v_n-a-haben ein+sehen_v_n-h-haben|etwas verstehen oder anerkennen|understand or acknowledge something|einen Fehler einsehen
eingehen|ein+gehen-arrive_v_n-sein|ankommen|arrive|Ein Brief geht ein.
eingehen|ein+gehen-die_v_n-sein|absterben|die|Eine Pflanze geht ein.
einschalten|ein+schalten-switch_v_n-a-haben|ein Gerät anstellen|switch on|das Licht einschalten
einschalten|ein+schalten-call_v_n-a-haben|jemanden hinzuziehen|call someone in|die Polizei einschalten
einholen|ein+holen-reach_v_n-a-haben|jemanden erreichen|catch up with|den Läufer einholen
einholen|ein+holen_v_n-a-haben|etwas beschaffen|obtain|eine Erlaubnis einholen
einstellen|ein+stellen-put_v_n-a-haben|an einen Platz stellen|put in a designated place|ein Buch ins Regal einstellen
einstellen|ein+stellen-terminate_v_n-a-haben|etwas beenden|discontinue|die Produktion einstellen
eintreten|ein+treten-occur_v_n-sein|geschehen|happen|Der Fall tritt ein.
eintreten|ein+treten-join_v_n-sein|Mitglied werden|join|in einen Verein eintreten
ausweisen|aus+weisen-deport_v_n-a-haben|des Landes verweisen|expel from a country|jemanden ausweisen
ausweisen|aus+weisen-designate_v_n-a-haben|ausdrücklich angeben|designate or report|einen Betrag ausweisen
herausstellen|heraus+stellen-put_v_n-a-haben|nach draußen stellen|put outside|den Stuhl herausstellen
herausstellen|heraus+stellen-emphasize_v_n-a-haben|besonders betonen|emphasize|einen Vorteil herausstellen
erwarten|erwarten_v_n-a-haben erwarten_v_n-h-haben|mit etwas rechnen|anticipate|Regen erwarten
erwarten|erwarten-welcome_v_n-a-haben|zum Empfang bereit sein|be waiting to receive someone|Gäste am Bahnhof erwarten
kosten|kosten-taste_v_n-a-haben|probieren|taste|die Suppe kosten
kosten|kosten-v_v_n-a-haben kosten-v_v_n-a-a-haben|einen Preis haben oder etwas erfordern|cost or require|viel Geld kosten
beraten|beraten_v_n-a-haben|Rat geben|advise|einen Kunden beraten
beraten|beraten-discuss_v_n-a-haben|gemeinsam besprechen|deliberate on|einen Antrag beraten
bestreiten|bestreiten-deny_v_n-a-haben|etwas verneinen|deny|einen Vorwurf bestreiten
bestreiten|bestreiten_v_n-a-haben|etwas bewältigen oder leisten|undertake or cover|den Lebensunterhalt bestreiten
demonstrieren|demonstrieren-show_v_n-a-haben|etwas vorführen|demonstrate how something works|ein Verfahren demonstrieren
demonstrieren|demonstrieren_v_n-haben demonstrieren_v_n-für-haben demonstrieren_v_n-gegen-haben|öffentlich protestieren|protest in public|für den Frieden demonstrieren
steigen|steigen_v_n-sein|sich aufwärts bewegen|move upwards|auf einen Berg steigen
steigen|steigen-increase_v_n-sein steigen-increase_v_n-haben|zunehmen|increase|Die Preise steigen.
finden|finden_v_n-a-haben|etwas entdecken|find something|den Schlüssel finden
finden|finden-mental_v_n-h-haben|eine Meinung haben|be of the opinion|Ich finde, dass es stimmt.
geben|geben-give_v_n-a-haben geben_v_n-a-d-haben|überreichen|hand over|jemandem ein Buch geben
geben|geben-cause_v_n-a-haben|etwas bewirken|bring about|Anlass zur Sorge geben
Bank|bank_n|Sitzmöbel|bench|eine Bank im Park
Bank|bank_finance_n|Geldinstitut|financial institution|eine Bank für Kredite
Glas|glas-substance_n|Material|material|ein Dach aus Glas
Glas|glas-thing_n|Gegenstand|object|ein Glas Wasser
Plastik|plastik-substance_n|Kunststoff|plastic material|ein Becher aus Plastik
Plastik|plastik_n|Kunstwerk|sculpture|eine Plastik aus Bronze
Kreuz|kreuz_n|Gegenstand|physical object|ein Kreuz aus Holz
Kreuz|kreuz-abstr_n|abstrakter Begriff|abstract concept|sein Kreuz tragen
Kreuz|kreuz-content_n|Zeichen|symbol|ein Kreuz auf dem Stimmzettel
Runde|runde_n|Durchgang|round|eine Runde spielen
Runde|runde-meet_n|Zusammenkunft|gathering|eine gesellige Runde
Runde|runde-temp_n|Zeitabschnitt|period of time|eine Runde dauert drei Minuten
rund|rund_a|kreisförmig|round in shape|ein runder Tisch
rund|rund_ungef_a|ungefähr|approximately|rund zehn Minuten
`.trim().split('\n')){
 const [lemma,keys,de,en,example]=line.split('|');
 const entry={lemma,gloss:()=>L(de,en),example};
 for(const key of keys.split(' '))senseGlosses.set('_'+key+'_rel',entry);
}
const importedPredicates=new Set();
function registerDictionary(entries={}){
 for(const key of importedPredicates)senseGlosses.delete(key);
 importedPredicates.clear();
 for(const [key,[lemma,text]] of Object.entries(entries)){
  if(senseGlosses.has(key))continue;
  importedPredicates.add(key);
  senseGlosses.set(key,{lemma,gloss:()=>text,source:'https://de.wiktionary.org/wiki/'+encodeURIComponent(lemma)});
 }
}
function predicate(t){
 const sense=senseGlosses.get(t);
 if(sense)return sense.lemma+' · '+sense.gloss()+(sense.example?' ('+sense.example+')':' · Wiktionary (DE)');
 if(relations(t))return relations(t);
 const [,word,pos,detail]=t.match(/^_?(.+?)_([nvapq])(?:_(.+))?_rel$/)||[];
 if(!word)return L('Bedeutungsbeziehung zwischen den angegebenen Beteiligten.','Semantic relation connecting the listed participants.');
 const part={n:L('Nomen','Noun'),v:L('Verb','Verb'),a:L('Adjektiv oder Adverb','Adjective or adverb'),p:L('Präposition','Preposition'),q:L('Mengenangabe oder Artikel','Quantifier or determiner')};
 const roles={n:L('Nominativ','nominative'),a:L('Akkusativ','accusative'),d:L('Dativ','dative'),g:L('Genitiv','genitive'),h:L('Satzergänzung','clausal complement'),loc:L('Ort','location'),dir:L('Richtung','direction'),haben:L('Perfekt mit „haben“','perfect with “haben”'),sein:L('Perfekt mit „sein“','perfect with “sein”')};
 return [part[pos]+' „'+word+'“',...(detail||'').split('-').map(k=>roles[k])].filter(Boolean).join(' · ');
}

function typeHint(t){
 if(t==='cc-selection')return feature('--SECOND-THEME');
 if(t.startsWith('cc-'))return feature('--PARALLEL');
 if(t==='compound-stem-lrule'||t==='compound-noun-synsem'||/^nn-.+_infl_rule$/.test(t))return ruleHint(t);
 if(t.startsWith('q-tag-rule')||t==='confirmation-tag-rule')return ruleHint(t);
 const name=t.replace(/_min\d*$/,'');
 if(atomic(t)||atomic(name))return atomic(t)||atomic(name);
 if(t.endsWith('_rel'))return predicate(t);
 const forms=t.split('+').map(agreement);
 if(forms.every(Boolean))return forms.join(L(' ODER ',' OR '));
 if(/^(nom|acc|gen|dat)(-(nom|acc|gen|dat))*-val$/.test(t))return t.slice(0,-4).split('-').map(k=>agreement(k[0]+'-list').split(' · ')[1]).join(L(' oder ',' or '));
 if(name==='nonlocal')return feature('NONLOC');
 if(feature(name)&&name!=='+')return feature(name);
 // A value such as "imperative" can also name a rule in the tree.
 const operation=specificRule(t);
 if(operation)return operation;
 if(/-cons\*$/.test(t))return atomic('*cons*');
 if(/-list\*?$/.test(t))return atomic('*list*');
 if(/-rule(-type)?$|_rule$|lrule|inflr/.test(t))return ruleHint(t);
 if(/-synsem|-head$|-local$|-cat$|-le$|-lex$|-sem-type$|morph-head$/.test(t)){
  const kind=t.endsWith('-le')||t.endsWith('-lex')?L('Lexikoneintrag','Lexical entry'):t.endsWith('head')?L('Kopf der Gruppe','Head of the phrase'):t.endsWith('sem-type')?L('Bedeutung','Meaning'):L('Grammatische Eigenschaften','Grammatical properties');
  const units=unitsFor(t);
  return kind+' · '+(units||L('legt fest, womit sich die Gruppe verbinden lässt.','specifies what the phrase can combine with.'));
 }
 if(/^(nclass|vclass|aclass|dclass)/.test(t)){
  return ({n:L('Nomen','Noun'),v:L('Verb','Verb'),a:L('Adjektiv','Adjective'),d:L('Artikel','Determiner')})[t[0]]+' · '+feature('MCLASS')+' '+(t.includes('+u')?L('Mit Umlaut.','With vowel change.'):t.includes('-u')?L('Ohne Umlaut.','Without vowel change.'):t.includes('irr')?L('Unregelmäßig.','Irregular.'):t.includes('reg')?L('Regelmäßig.','Regular.'):'');
 }
 if(/^agr-|^dx-|agr$/.test(t))return feature('AGR');
 if(/^sgf/.test(t))return feature('SGF');
 if(/^anc-/.test(t)||t==='anchor')return feature('ANC');
 if(/^lexkeys/.test(t))return feature('LKEYS');
 if(/^hook/.test(t))return feature('HOOK');
 if(/^mal/.test(t))return feature('MAL');
 if(/^lr-/.test(t))return feature('LR');
 if(/^no_.*punct|no_ppair/.test(t))return L('Hier ist kein entsprechendes Satzzeichen gesetzt.','No corresponding punctuation mark here.');
 if(/comma/.test(t))return t.includes('no_punct')?feature('INFPUNCT'):L('Komma als Grenze zwischen Satzteilen.','Comma marking a boundary between constituents.');
 if(/punct|ppair/.test(t))return feature('PUNCT');
 if(/-rel$/.test(t))return atomic('relation');
 if(/-type$/.test(t))return feature(t.slice(0,-5));
}

function unitsFor(t){
 const names={noun:L('Nomen','noun'),verb:L('Verb','verb'),adj:L('Adjektiv','adjective'),adv:L('Adverb','adverb'),prep:L('Präposition','preposition'),preposition:L('Präposition','preposition'),det:L('Artikel','determiner'),determiner:L('Artikel','determiner'),pron:L('Pronomen','pronoun'),pronoun:L('Pronomen','pronoun'),complementizer:L('Satzeinleiter','clause introducer'),participle:L('Partizip','participle'),aux:L('Hilfsverb','auxiliary'),ppp:L('Partizip II','past participle'),pers:L('persönlich','personal'),poss:L('besitzanzeigend','possessive'),trans:L('mit Objekt','transitive'),intrans:L('ohne direktes Objekt','intransitive'),saturated:L('Ergänzungen vollständig','all complements supplied'),fin:L('gebeugt','finite'),nonfin:L('ungebeugt','non-finite'),eps:L('leere Stelle','empty position'),rel:L('Relativbezug','relative reference'),prd:L('prädikativ','predicative'),count:L('zählbar','countable'),copula:L('Verbindung mit „sein“','link with “sein”'),plural:L('Mehrzahl','plural')};
 return t.replace('non-fin','nonfin').replace('non-prd','').split(/[-_]/).map(k=>names[k]).filter(Boolean).join(' · ');
}
// Describe the operation of one GG rule, even when several apply to one word.
// Keys for inflection omit the common _infl_rule suffix. Keep syncretic
// forms ambiguous until the surrounding phrase supplies the missing features.
const ruleText=glossary(`
nx-umlaut_sg|Im Singular bleibt der Stamm unverändert. Bei „Buch“ bleibt das u erhalten. Erst im Plural „Bücher“ wird daraus ü. Die Endung folgt in einem eigenen Schritt.|Keeps the stem unchanged in the singular. “Buch” keeps its u, while the plural “Bücher” has ü. A separate step handles the ending.
nx-umlaut|Bildet den Pluralstamm mit Umlaut, etwa „Buch“ → „Büch-“ oder „Apfel“ → „Äpfel“. Eine etwaige Endung kommt danach.|Changes the stem vowel for the plural, as in “Buch” → “Büch-” or “Apfel” → “Äpfel”. Any ending comes next.
nx-g-es|Hängt im Genitiv Singular „-es“ an den Stamm an. Aus „Buch“ wird „Buches“ wie in „der Titel des Buches“.|Adds “-es” to form the genitive singular. “Buch” becomes “Buches”, as in “der Titel des Buches” (the title of the book).
nx-g-s|Bildet den Genitiv Singular mit „-s“, etwa „des Vaters“. Bei manchen Stämmen ändert sich dabei auch die Schreibung.|Forms the genitive singular with “-s”, as in “des Vaters”. Some stems also change spelling.
nx-nda-s|Der Singular hat hier keine zusätzliche Endung. „Buch“ passt zu „das Buch“ im Nominativ oder Akkusativ und zu „dem Buch“ im Dativ.|The singular takes no extra ending. “Buch” fits nominative or accusative “das Buch” and dative “dem Buch”.
nx-nda-s+nga-p|Die endungslose Form kann Singular oder Plural sein, etwa „Lehrer“. Ausgeschlossen sind hier Genitiv Singular und Dativ Plural.|The form without an ending can be singular or plural, as in “Lehrer”. This rule excludes genitive singular and dative plural.
nx-n-s|Ein schwach gebeugtes männliches Nomen bleibt im Nominativ Singular ohne Endung, wie in „der Student“.|Leaves a weak masculine noun unmarked in the nominative singular, as in “der Student”.
nx-n-s_ns|Der Nominativ Singular behält das letzte „e“, etwa „der Name“. In anderen Fällen steht „Namen“ oder „Namens“.|Keeps final “e” in the nominative singular, as in “der Name”. Other cases use “Namen” or “Namens”.
nx-da-s_ns|Ergänzt „-n“ für Dativ oder Akkusativ Singular, etwa „dem Namen“ oder „den Namen“.|Adds “-n” for the dative or accusative singular, as in “dem Namen” or “den Namen”.
nx-g-s_ns|Ergänzt „-ns“ für den Genitiv Singular, etwa „Name“ → „des Namens“.|Adds “-ns” for the genitive singular, as in “Name” → “des Namens”.
nx-c-s|Das weibliche Nomen bleibt im Singular in allen vier Fällen gleich, etwa „Frau“ in „die Frau“ und „der Frau“.|The feminine noun has the same form in all four singular cases, as in “die Frau” and “der Frau”.
nx-c-s+nga-p|Beim weiblichen Nomen bleibt die Form im ganzen Singular und im Plural ausserhalb des Dativs gleich. Der Kontext klärt die Zahl.|The feminine noun has the same form throughout the singular and in the plural except for the dative. Context determines the number.
nx-c-p_replace-en|Ersetzt die Endung „-um“ oder „-on“ im Plural durch „-en“. Aus „Gremium“ wird „Gremien“. „Stadien“ kann zu „Stadion“ oder „Stadium“ gehören.|Replaces final “-um” or “-on” with plural “-en”. “Gremium” becomes “Gremien”. “Stadien” can mean stadiums or stages.
nx-nga-p_sse|Verdoppelt das „s“ vor der Pluralendung „-e“. „Busse“ passt zu Nominativ, Genitiv und Akkusativ, etwa „die Busse“.|Doubles “s” before plural “-e”. “Busse” is used in the nominative, genitive and accusative, as in “die Busse” (the buses).
nx-d-p_ssen|Im Dativ Plural folgt nach dem verdoppelten „s“ die Endung „-en“, etwa „mit den Bussen“.|Adds “-en” after a doubled “s” in the dative plural, as in “mit den Bussen” (with the buses).
nx-g-s_sses|„Bus“ erhält im Genitiv Singular ein zweites „s“ vor „-es“, etwa „die Tür des Busses“.|Doubles the final “s” before genitive singular “-es”, as in “die Tür des Busses” (the bus door).
nx-d-s_sse|Im traditionellen Dativ Singular mit „-e“ verdoppelt sich das „s“, etwa „im Busse“. Heute ist „im Bus“ üblich.|Doubles the “s” in the traditional dative singular ending in “-e”, as in “im Busse”. Today “im Bus” is more common.
nx-nga-p_e|Bildet den Plural auf „-e“, etwa „Tage“. Diese Form passt zum Nominativ, Genitiv und Akkusativ. Der Dativ lautet „Tagen“.|Forms the plural in “-e”, as in “Tage”. This covers the nominative, genitive and accusative. The dative is “Tagen”.
nx-nga-p_er|Bildet den Plural auf „-er“, etwa „Büch-“ → „Bücher“. Der Umlaut entsteht separat. Der Dativ „Büchern“ hat eine eigene Regel.|Forms a plural in “-er”, as in “Büch-” → “Bücher”. The vowel change and the dative “Büchern” have separate rules.
nx-d-e|Bildet den heute seltenen Dativ Singular auf „-e“, wie in „im Hause“ oder „am Tage“.|Forms the traditional dative singular in “-e”, as in “im Hause” or “am Tage”.
nx-g-s+c-p|Die Endung „-s“ kann Genitiv Singular oder Plural anzeigen. Vergleiche „des Autos“ und „die Autos“.|The ending “-s” can mark the genitive singular or a plural, as in “des Autos” and “die Autos”.
nx-c-p_s|Das weibliche Nomen bildet den Plural in allen Fällen mit „-s“, etwa „die Kameras“ und „mit den Kameras“.|Forms the plural of a feminine noun with “-s” in every case, as in “die Kameras” and “mit den Kameras”.
nx-gda-s+c-p|Schwache Beugung mit „-n“ oder „-en“. „Studenten“ passt zu allen Pluralformen und im Singular zu „des“, „dem“ oder „den Studenten“.|Weak declension in “-n” or “-en”. “Studenten” covers every plural case and the singular after “des”, “dem” or “den”.
nx-d-p|Bildet den Dativ Plural auf „-en“, etwa „mit den Tagen“. In den anderen Fällen endet dieser Plural auf „-e“.|Forms the dative plural in “-en”, as in “mit den Tagen”. The other plural cases end in “-e”.
nx-d-p_ern|Bildet den Dativ Plural auf „-ern“. Zum Plural auf „-er“ kommt das Dativ-n, etwa „mit den Kindern“.|Forms the dative plural in “-ern”. Plural “-er” combines with the dative “-n”, as in “mit den Kindern”.
nx-d-p_en_2|Beim sonst endungslosen Plural kommt im Dativ ein „-n“ hinzu, etwa „den Lehrern“. Ein vorhandenes „-n“ genügt wie in „den Wagen“.|Adds dative “-n” to an otherwise unmarked plural, as in “den Lehrern”. An existing “-n” suffices, as in “den Wagen”.
nx-c-p_en|Bildet den Plural auf „-n“ oder „-en“ für alle vier Fälle. „Frauen“ bleibt auch im Dativ „Frauen“.|Forms the plural in “-n” or “-en” for all four cases. “Frauen” remains “Frauen” in the dative.
nx-inv|Verwendet eine fest eingetragene unveränderte Form wie „Ostern“ im Nominativ, Dativ oder Akkusativ.|Uses a listed invariant form such as “Ostern” in the nominative, dative or accusative.
nx-generic|Übernimmt die Schreibform eines generischen Nomens. Kasus und Zahl bleiben zunächst offen.|Keeps a generic noun’s surface form. Case and number are initially open.
nx-hyphen|Die Wortform bleibt unverändert. Das Lexikon legt fest, welche Beugungsmerkmale sie tragen darf, etwa den Plural in „drei Euro“.|The word form stays unchanged. The lexicon specifies which inflectional features it can carry, such as plural in “drei Euro” (three euros).
nx-ismen|Ersetzt im Plural „-ismus“ durch „-ismen“, etwa „Mechanismus“ → „Mechanismen“.|Replaces “-ismus” with “-ismen” in the plural, as in “Mechanismus” → “Mechanismen”.
nx-prinzip-ien|Bei „Prinzip“ und seinen Zusammensetzungen bildet „-ien“ den Plural, etwa „Grundprinzipien“.|Adds “-ien” to form the plural of “Prinzip” and compounds such as “Grundprinzipien”.
nx-korpus-ora|Der sächliche Sprachbegriff „Korpus“ hat den Plural „Korpora“. Hier ersetzt „-ora“ die Endung „-us“.|The neuter linguistic term “Korpus” forms its plural by replacing “-us” with “-ora”.
nx-unlicensed-e|Erkennt ein unpassendes Plural-e bei Wörtern wie „Team“. Nach einem Artikel darf diese Form nicht einfach als Name gelten.|Detects an invalid plural in “-e” on words such as “Team”. A preceding article blocks a fallback name analysis.
nx-labor-s|Bildet den Plural „Labors“ mit „-s“. Diese Variante bleibt in allen vier Fällen gleich.|Forms the plural “Labors” in “-s”. This variant stays the same in all four cases.
nx-redundant-dative|Erkennt eine überzählige Silbe im Dativ Plural, etwa „Lehreren“ statt „Lehrern“. Die Prüfregel liefert keine gültige Wortform.|Detects an extra syllable in a dative plural, as in “Lehreren” for “Lehrern”. This diagnostic produces no valid word form.
nx-short-dative|Erkennt eine für diese Pluralklasse zu kurze Dativform. Die Grammatik verwirft diese Prüfvariante vor dem Satzbau.|Detects a dative form that is too short for this plural class. This diagnostic is discarded before syntax.
px-poss|Kennzeichnet Besitz durch ein angefügtes „-s“, wie in „Peters Buch“. Der Name übernimmt die Rolle eines Artikels.|Marks possession with “-s”, as in “Peters Buch”. The name fills the determiner position.
px-poss_apostr|Kennzeichnet Besitz nach einem Zischlaut durch einen Apostroph, wie in „Hans’ Buch“.|Marks possession after a sibilant with an apostrophe, as in “Hans’ Buch”.
ax-umlaut|Ändert den Stammvokal bei der Steigerung, etwa „alt“ → „ält-“ in „älter“.|Changes the stem vowel for comparison, as in “alt” → “ält-” in “älter”.
ax-null|Lässt das Adjektiv ohne Fallendung stehen, etwa „schnell“ in „er ist schnell“ oder „er läuft schnell“.|Uses the adjective without a case ending, as in “er ist schnell” or “er läuft schnell”.
ax-null-e|Liest eine eigens gespeicherte endungslose Adjektivform mit auslautendem „e“.|Reads a listed uninflected adjective form ending in “e”.
ax-em|Gibt dem Adjektiv die Endung „-em“ für den Dativ Singular bei männlichen und sächlichen Nomen, etwa „mit gutem Grund“.|Adds “-em” for masculine or neuter dative singular, as in “mit gutem Grund”.
ax-es|Verwendet „-es“ beim sächlichen Adjektiv im Nominativ oder Akkusativ Singular, etwa „ein gutes Buch“.|Uses “-es” for neuter nominative or accusative singular, as in “ein gutes Buch”.
ax-er|„-er“ ist hier eine Beugungsendung wie in „guter Wein“. Sie stimmt das Adjektiv auf die Nominalgruppe ab.|Here “-er” is an agreement ending, as in “guter Wein”. It adapts the adjective to the noun phrase.
ax-e|Ergänzt die Adjektivendung „-e“, etwa in „die gute Idee“. Artikel und Nomen grenzen die möglichen Fälle ein.|Adds the adjective ending “-e”, as in “die gute Idee”. The determiner and noun narrow down the possible cases.
ax-en|Ergänzt die Adjektivendung „-en“, etwa in „den guten Wein“ oder „mit den guten Ideen“. Der Kontext klärt Fall und Zahl.|Adds the adjective ending “-en”, as in “den guten Wein” or “mit den guten Ideen”. Context determines case and number.
ax-comp|Steigert das Adjektiv mit „-er“ zum Komparativ, etwa „schnell“ → „schneller“. Eine Fallendung kann noch folgen.|Forms the comparative with “-er”, as in “schnell” → “schneller”. A case ending can still follow.
ax-super|Bildet mit „-st“ den Superlativstamm, etwa „schnellst-“ in „der schnellste Läufer“.|Forms the superlative stem with “-st”, as in “schnellst-” in “der schnellste Läufer”.
ax-super-est|Bei „resilient“ braucht die höchste Stufe ein zusätzliches e. Auf „resilientest-“ folgt die Endung, etwa in „die resilienteste Gruppe“.|The highest degree of “resilient” requires an extra e. The ending follows “resilientest-”, as in “die resilienteste Gruppe”.
ax-super-alternant|Bildet den Superlativstamm mit „-est“, etwa „breitest-“ in „die breiteste Stelle“.|Forms the superlative stem with “-est”, as in “breitest-” in “die breiteste Stelle”.
ax-super-null|Ergänzt die Superlativform auf „-sten“ für den Gebrauch mit „am“, etwa „am schnellsten“.|Completes the superlative in “-sten” used with “am”, as in “am schnellsten”.
dx-def-das|Bildet „das“ oder eine längere Form wie „dasselbe“ für ein sächliches Nomen im Nominativ oder Akkusativ Singular.|Forms “das” or a longer form such as “dasselbe” for neuter nominative or accusative singular.
dx-temporal-na|In „nächstes Jahr“ und „vergangenes Wochenende“ zeigt „-es“ ein sächliches Nomen für einen Zeitraum im Nominativ oder Akkusativ an.|In “nächstes Jahr” and “vergangenes Wochenende”, “-es” marks a neuter time noun in the nominative or accusative.
dx-temporal-gen|In „Ende letzten Jahres“ trägt das Nomen das Genitivzeichen „-s“. Das vorangestellte „letzt-“ erhält daher „-en“.|In “Ende letzten Jahres”, the noun marks the genitive with “-s”. The preceding “letzt-” takes “-en”.
dx-def-des|Bildet „des“ oder „desselben“ für den Genitiv Singular bei männlichen und sächlichen Nomen, etwa „des Buches“.|Forms “des” or “desselben” for masculine or neuter genitive singular, as in “des Buches”.
dx-def-der-x-e|Bildet „derjenige“ oder „derselbe“ im männlichen Nominativ Singular.|Forms “derjenige” or “derselbe” in the masculine nominative singular.
dx-def-der-x-en|Bildet „derjenigen“ oder „derselben“, etwa im Dativ Singular „mit derselben Frau“ oder im Genitiv Plural „derjenigen Kinder“.|Forms “derjenigen” or “derselben”, as in dative singular “mit derselben Frau” or genitive plural “derjenigen Kinder”.
dx-def-die-x-e|Bildet „diejenige“ oder „dieselbe“ im weiblichen Nominativ oder Akkusativ Singular.|Forms feminine singular “diejenige” or “dieselbe” in the nominative or accusative.
dx-def-die-x-en|Bildet „diejenigen“ oder „dieselben“ im Nominativ oder Akkusativ Plural.|Forms plural “diejenigen” or “dieselben” in the nominative or accusative.
dx-ein-null|Verwendet ein Artikelwort wie „ein“ oder „mein“ ohne Endung, etwa in „ein Mann“ oder „mein Buch“.|Uses a determiner such as “ein” or “mein” without an ending, as in “ein Mann” or “mein Buch”.
dx-ein-es-agr-es1-type|Die Form auf „-es“ steht für ein sächliches Nomen im Nominativ oder Akkusativ Singular, etwa „Ich nehme eines“.|The form in “-es” stands for a neuter singular noun in the nominative or accusative, as in “Ich nehme eines”.
dx-ein-es-agr-es2-type|Die Endung „-es“ zeigt hier den Genitiv Singular an, etwa in „eines Kindes“.|Here “-es” marks genitive singular, as in “eines Kindes”.
dx-ein-er-agr-er1-type|„Einer“ oder „meiner“ vertritt ein männliches Nomen im Nominativ Singular, etwa „Einer fehlt“.|“Einer” or “meiner” replaces a masculine singular noun in the nominative, as in “Einer fehlt”.
dx-ein-er-agr-er3-type|„-er“ passt zum Dativ oder Genitiv eines weiblichen Nomens und zum Genitiv Plural, etwa „einer Frau“ oder „meiner Kinder“.|“-er” fits feminine dative or genitive singular and genitive plural, as in “einer Frau” or “meiner Kinder”.
dx-ein-es|Verwendet eine eingetragene Form der „ein“-Gruppe mit der Endung „-es“.|Uses a listed form of an “ein” determiner ending in “-es”.
dx-def-er|Bildet „der“ oder Formen wie „dieser“. Sie passen unter anderem zu „der Mann“, „mit der Frau“ und „der Kinder“.|Forms “der” or similar forms such as “dieser”. Uses include “der Mann”, “mit der Frau” and “der Kinder”.
dx-def-em|Bildet „dem“ oder „diesem“ für den männlichen oder sächlichen Dativ Singular.|Forms “dem” or “diesem” for masculine or neuter dative singular.
dx-def-en|Bildet „den“ oder „diesen“, etwa im Akkusativ Singular „den Mann“ oder im Dativ Plural „den Kindern“.|Forms “den” or “diesen”, as in accusative singular “den Mann” or dative plural “den Kindern”.
dx-def-e|Bildet „die“ oder „diese“ für den weiblichen Singular oder den Plural im Nominativ oder Akkusativ.|Forms “die” or “diese” for feminine singular or any plural in the nominative or accusative.
dx-def-es|Bildet eine Form wie „dieses“, etwa in „dieses Buch“ oder „dieses Kindes“. Das Nomen hilft bei der Fallbestimmung.|Forms a determiner such as “dieses”, as in “dieses Buch” or “dieses Kindes”. The noun helps identify the case.
dx-ein-e|Ergänzt „-e“ bei Artikelwörtern wie „eine“ oder „meine“, etwa in „eine Frau“ oder „meine Bücher“.|Adds “-e” to a determiner such as “eine” or “meine”, as in “eine Frau” or “meine Bücher”.
dx-ein-en|Bildet „einen“ oder „meinen“, etwa in „einen Mann“ oder „mit meinen Freunden“.|Forms “einen” or “meinen”, as in “einen Mann” or “mit meinen Freunden”.
dx-ein-em|Bildet den Dativ Singular eines Artikelworts auf „-em“, etwa „einem Mann“ oder „meinem Kind“.|Forms the dative singular of an “ein” determiner with “-em”, as in “einem Mann” or “meinem Kind”.
vx-ge_prefix|Stellt dem Partizipstamm „ge-“ voran, wie in „ge-macht“. Bei „aufgemacht“ steht die Verbpartikel davor.|Prefixes the participle stem with “ge-”, as in “ge-macht”. In “aufgemacht” the particle comes first.
vx-zu_prefix|Fügt „zu“ direkt vor dem Verbstamm ein, etwa in „auf-zu-stehen“.|Inserts “zu” immediately before the verb stem, as in “auf-zu-stehen”.
vx-sup-zu_suffix|Bildet die Infinitivendung für eine Form mit „zu“, etwa das „-en“ in „aufzustehen“.|Forms the infinitive ending for a form with “zu”, as in “-en” in “aufzustehen”.
vx-sup-bare_suffix|Bildet den Infinitiv ohne „zu“, etwa „schlafen“ in „er will schlafen“. Auch „das Schlafen“ baut auf dieser Form auf.|Forms the bare infinitive, as in “schlafen” in “er will schlafen”. This form also underlies “das Schlafen”.
vx-sup-perf_suffix|Bildet die Endung „-t“ oder „-et“ des regelmässigen Partizips II, etwa in „gemacht“ oder „gearbeitet“.|Forms the regular past participle ending “-t” or “-et”, as in “gemacht” or “gearbeitet”.
vx-sup-perf-irr|Verwendet die gespeicherte unregelmässige Form des Partizips II, etwa „lesen“ → „gelesen“.|Uses the stored irregular past participle, as in “lesen” → “gelesen”.
vx-aux-sup-perf-irr|Verwendet die gespeicherte Partizipform eines Hilfsverbs, etwa „gewesen“.|Uses a stored past participle of an auxiliary, such as “gewesen”.
vx-ersatz-sup-perf-irr|Im Perfekt übernimmt der Infinitiv die Aufgabe des Partizips, wie „müssen“ in „Er hat gehen müssen“.|An infinitive replaces the expected past participle, as in “müssen” in “Er hat gehen müssen”.
vx-colon-irr|Der Doppelpunkt übernimmt hier die Funktion eines einleitenden Verbs vor einer Äusserung.|Here the colon fills the role of a reporting verb before an utterance.
vx-pres-sg-imp-2-base_suffix|Verwendet den blossen Verbstamm als Imperativ für „du“, etwa „Komm!“.|Uses the bare stem as a singular command addressed to “du”, as in “Komm!”.
vx-pres-sg-imp-2_suffix|Bildet den Imperativ für „du“ mit der möglichen Endung „-e“, etwa „Komme!“.|Forms a singular command addressed to “du” with possible final “-e”, as in “Komme!”.
vx-pres-ind-sg-2-3-pl-2_suffix|Die Präsensform passt zu „du“, „er/sie/es“ und „ihr“, etwa „du reist“, „er reist“, „ihr reist“.|The same present indicative form fits “du”, “er/sie/es” and “ihr”, as in “du reist”, “er reist”, “ihr reist”.
vx-pres-ind-sg-3-pl-2_suffix|Im Präsens teilen sich die dritte Person Singular und die zweite Person Plural die Form auf „-t“, etwa „er macht“ und „ihr macht“.|In the present indicative, third person singular and second person plural share the “-t” form, as in “er macht” and “ihr macht”.
rp-pron-slash|Der Verweis und die Präposition stehen getrennt, etwa in „Da kann ich nichts für“.|The pointing element and preposition occur separately, as in “Da kann ich nichts für”.
rp-pron-full|Verbindet „da“ mit einer Präposition, etwa „damit“ oder vor einem Vokal „darauf“.|Combines “da” with a preposition, as in “damit” or “darauf” before a vowel.
rp-hier-pron-full|Bildet einen Verweis mit „hier“ und einer Präposition, etwa „hiermit“.|Combines “hier” with a preposition to form a reference such as “hiermit”.
rp-pron-full-short-colloq|Bildet die kurze umgangssprachliche Form, etwa „drauf“ für „darauf“.|Forms the short colloquial variant, as in “drauf” for “darauf”.
rp-pron-full-long-colloq|Erkennt eine umgangssprachliche Langform wie „dadrauf“ für „darauf“.|Recognises an extended colloquial form such as “dadrauf” for “darauf”.
old2new_pre_prefix|Ordnet die ältere Vorsilbe „miß-“ der heutigen Schreibung „miss-“ zu.|Matches the older prefix “miß-” to modern “miss-”.
old2new_pre|Verknüpft Schreibweisen mit „ph“ und „f“ vor der Flexion.|Matches “ph” and “f” spellings before inflection.
old2new_sign|Erkennt eine Schreibvariante des Worts mit „ß“ oder „ph“ für „ss“ oder „f“.|Recognises a word variant with “ß” or “ph” for “ss” or “f”.
old2new_post|Erkennt nach der Beugung die ältere Schreibung mit „ß“, etwa „mußte“ für „musste“.|Recognises older “ß” spelling after inflection, as in “mußte” for “musste”.
cardinal|Liest eine gespeicherte Zahlform als Mengenangabe.|Reads a listed numeral as a quantity.
card|Eine Grundzahl gibt an, wie viele Dinge gemeint sind.|A cardinal numeral states how many items are meant.
ord|Bildet aus der Grundzahl den Stamm einer Ordnungszahl wie „dritt-“ in „der dritte“.|Derives an ordinal stem from a cardinal, as in “dritt-” in “der dritte”.
punct_period_orule|Der Punkt am letzten Wort schliesst eine Aussage ab.|The final full stop closes a statement.
punct_comma_orule|Bindet das Komma an das vorangehende Wort. Die umgebende Konstruktion prüft, ob hier ein Komma stehen darf.|Attaches the comma to the preceding word. The surrounding construction checks whether it is allowed here.
punct_semicol_orule|Das Semikolon markiert die Grenze zwischen zwei zusammengehörigen Teilen.|The semicolon marks a boundary between related parts.
punct_emoticon_orule|Ein Smiley am letzten Wort übernimmt hier die Funktion eines Schlusspunkts.|A smiley on the last word acts as a full stop here.
init_punct_qmark_orule|Das erste Fragezeichen markiert die Äusserung als Frage.|The first question mark marks the utterance as a question.
recurs_punct_qmark_orule|Ergänzt ein weiteres Fragezeichen in einer Folge von Schlusszeichen, etwa „??“.|Adds another question mark to a sequence of final marks, as in “??”.
init_punct_excl_orule|Das erste Ausrufezeichen markiert den nachdrücklichen Abschluss der Äusserung.|The first exclamation mark signals an emphatic end to the utterance.
recurs_punct_excl_orule|Ergänzt ein weiteres Ausrufezeichen in einer Folge von Schlusszeichen, etwa „?!“.|Adds an exclamation mark to a sequence of final marks, as in “?!”.
punct_lparen_orule|Die öffnende Klammer am Wortanfang beginnt einen Einschub.|An opening parenthesis at the start of a word begins an aside.
punct_rparen_orule|Die schliessende Klammer beendet einen Einschub mit Aussagecharakter.|The closing parenthesis ends a parenthetical statement.
punct_rparen_comma_orule|Das Komma nach dem schliessenden Gedankenstrich gehört zum umgebenden Satz.|The comma after the closing dash belongs to the surrounding sentence.
punct_question_rparen_orule|Das Fragezeichen vor „)“ macht den Einschub zur Frage. Der umgebende Satz behält seine eigene Satzart.|The question mark before “)” marks the aside as a question. The surrounding clause keeps its own force.
punct_exclamation_rparen_orule|Das Ausrufezeichen vor „)“ gehört zum Einschub. Es schliesst den umgebenden Satz nicht ab.|The exclamation mark before “)” belongs to the aside and does not end the surrounding sentence.
punct_right_hyphen_no-s_orule|Markiert den rechten Wortrand mit einem Bindestrich ohne zusätzliches Fugen-s.|Marks the right edge of a word with a hyphen without adding a linking “s”.
punct_right_hyphen_s_orule|Setzt vor den abschliessenden Bindestrich ein Fugen-s, etwa in „Arbeits-“.|Adds a linking “s” before a trailing hyphen, as in “Arbeits-”.
punct_left_hyphen_orule|Der Bindestrich vor dem Wort zeigt den Anschluss an einen vorausgehenden Wortteil.|A leading hyphen signals a link to an earlier word part.
convert-intransitive|Macht aus einem Verb ohne Objekt ein sächliches Nomen für den Vorgang, etwa „schlafen“ → „das Schlafen“.|Turns a verb without an object into a neuter noun denoting the event, as in “schlafen” → “das Schlafen”.
convert-transitive|Macht aus einem Verb mit Akkusativobjekt ein Nomen. Das Objekt kann nun im Genitiv stehen, etwa „das Lesen des Buches“.|Turns a transitive verb into a noun. Its object can now appear in the genitive, as in “das Lesen des Buches”.
convert-pp|Das Verb wird zum Nomen und behält seine Präpositionalergänzung, etwa „warten auf“ → „das Warten auf den Bus“.|The verb becomes a noun and keeps its prepositional complement, as in “warten auf” → “das Warten auf den Bus”.
convert-reflexive-object|Das reflexive Verb wird ohne eigenes „Sich-“ zum Nomen. Ein Objekt kann als Genitiv folgen.|Nominalises a reflexive verb without a separate “Sich-”. An object can follow in the genitive.
convert-reflexive|Bindet das vom Verb verlangte „sich“ in das Nomen ein, etwa „das Sichausruhen“.|Incorporates a required reflexive into the noun, as in “das Sichausruhen”.
convert-reflexive-pp|Bildet ein Nomen mit „Sich-“. Worauf sich der Vorgang bezieht, bleibt in dieser Lesart unausgesprochen.|Forms a noun with “Sich-”. The prepositional argument remains implicit in this reading.
convert-sich-selected-pp|Das Nomen behält „sich“ und die vom Verb geforderte Präposition, etwa „das Sichfreuen auf den Besuch“.|The noun retains both “sich” and the selected preposition, as in “das Sichfreuen auf den Besuch”.
convert-reflexive-np|Bildet ein Nomen mit „Sich-“ aus einem Verb, das zusätzlich zum Reflexivpronomen eine Nominalgruppe vorsieht.|Forms a noun with “Sich-” from a verb that takes a noun phrase as well as the reflexive pronoun.
convert-self|Bei „das Sichwaschen“ ist die Person, die wäscht, zugleich die gewaschene Person.|In “das Sichwaschen”, the person doing the washing is also the person being washed.
inf-subject-genitive|Der Genitiv nennt das Subjekt des zugrunde liegenden Verbs. Bei „das Schlafen des Kindes“ schläft das Kind.|The genitive supplies the underlying verb’s subject. In “das Schlafen des Kindes”, the child sleeps.
inf-object-genitive|Der Genitiv nennt das Objekt des zugrunde liegenden Verbs. Bei „das Lesen des Buches“ wird das Buch gelesen.|The genitive supplies the underlying verb’s object. In “das Lesen des Buches”, the book is being read.
inf-agent|Die Gruppe mit „durch“ nennt die handelnde Person, etwa bei „das Lesen durch die Lehrerin“.|The “durch” phrase identifies the agent, as in “das Lesen durch die Lehrerin”.
inf-genitive-agent|Der Genitiv nennt schon das Objekt. „Durch“ ergänzt, wer handelt, etwa in „das Lesen des Buches durch die Lehrerin“.|The genitive already supplies the object. “Durch” adds the agent, as in “das Lesen des Buches durch die Lehrerin”.
det-nbar|Der Artikel bestimmt das Nomen näher. Beide müssen in Fall, Zahl und Geschlecht zusammenpassen, etwa „des Buches“.|The determiner specifies the noun. Both must agree in case, number and gender, as in “des Buches”.
ordinary-spec-selection|Ein gewöhnliches Nomen kann einen Artikel haben, etwa „der Trainer“.|An ordinary noun can combine with a determiner as in “der Trainer”.
measure-spec-selection|Die Mengenangabe bestimmt die folgende Einheit, etwa „zwei Millionen Euro“.|A quantity specifies the following unit as in “zwei Millionen Euro”.
dash-before-coordinator|Der Gedankenstrich hebt den Übergang hervor. „Und“, „aber“ oder „oder“ verbindet die beiden Teile wie sonst auch.|The dash highlights a transition. The overt conjunction, such as “und”, “aber” or “oder”, still connects both parts.
dash-afterthought|Ein Gedankenstrich kündigt am Satzende eine nachgetragene Angabe an, etwa „– im Garten“. Die Präposition bleibt mit ihrem Bezugsverb verbunden.|A dash introduces an added detail at the end of a sentence, as in “– im Garten”. The preposition still modifies its verb.
dash-adverb-afterthought|Ein einzelnes Adverb trägt nach dem Gedankenstrich eine Angabe nach, etwa „– morgen“.|A single adverb after the dash adds a detail such as “– tomorrow”.
dash-interposed-adverb|Ein Adverb zwischen zwei Gedankenstrichen ergänzt das Verb des umgebenden Satzes.|An adverb between dashes modifies the verb in the surrounding clause.
dash-interposed-clause|Ein eingeschobener Nebensatz zwischen zwei Gedankenstrichen erklärt etwas zum Hauptsatz. Das Verb des Nebensatzes steht am Ende.|A subordinate clause between two dashes comments on the main clause. The finite verb comes at the end of the inserted clause.
--PERSON-NUMBER|Ist die Person bereits mit einer Zahl in Klammern versehen? Das verhindert doppelte Zusätze.|Does the person already carry a parenthesized number? This prevents repeated annotations.
--NUMBER-STRING|Bewahrt die Ziffern der Klammerangabe für die Bedeutung auf.|Preserves the digits of the parenthetical annotation for interpretation.
distance-v-mod|In „Sie ist drei Kilometer gelaufen“ misst der Akkusativ die Strecke. Das Verb bezeichnet eine Bewegung, „drei Kilometer“ ist kein betroffenes Objekt.|In “Sie ist drei Kilometer gelaufen”, the accusative measures the distance travelled. It does not identify an affected object.
path-distance|„Drei Meter weit“ nennt die zurückgelegte Strecke. Das Maß bezieht sich über „weit“ auf die Bewegung.|“Drei Meter weit” specifies the distance travelled. The word “weit” links the measurement to the motion.
path-height|In „Sie springt zwei Meter hoch“ bezeichnet die Maßangabe die Höhe des Sprungs.|In “Sie springt zwei Meter hoch” the measurement gives the height of the jump.
path-depth|In „Er taucht drei Meter tief“ bezeichnet die Maßangabe die beim Tauchen erreichte Tiefe.|In “Er taucht drei Meter tief” the measurement gives the depth reached on the dive.
card_gen|Ohne vorangestelltes Artikelwort zeigen „zweier“ und „dreier“ den Genitiv an. Vergleiche „die Mutter zweier Kinder“ und „die Mutter der zwei Kinder“.|Without a preceding determiner, “zweier” and “dreier” mark genitive case. Compare “die Mutter zweier Kinder” (the mother of two children) and “die Mutter der zwei Kinder” (the mother of the two children).
extent-degree|Die Maßangabe bestimmt das Adjektiv näher. In „dem drei Jahre alten Kind“ bleibt „drei Jahre“ im Akkusativ, während „alten“ zur Dativgruppe gehört.|The measurement specifies the adjective. In “dem drei Jahre alten Kind”, “drei Jahre” stays in the accusative while “alten” agrees with the dative noun phrase.
weight-degree|Eine unveränderte Gewichtseinheit nach der Zahl gibt zusammen mit „schwer“ das Gewicht an, etwa „drei Kilo schwer“.|A unit of weight without a plural ending follows the number and specifies the weight expressed by “schwer”, as in “drei Kilo schwer”.
temperature-degree|Verbindet eine Temperaturangabe mit dem Adjektiv, das sie genauer bestimmt. In „22 Grad warm“ misst die Zahl die Wärme.|Combines a temperature with the adjective it specifies. In “22 Grad warm”, the number tells us how warm it is.
np-emphasis|In „der Mann selbst“ hebt „selbst“ genau den Mann hervor. Die ganze Gruppe behält ihren Kasus. In „der Mann allein“ schließt „allein“ andere aus.|In “der Mann selbst” (the man himself), “selbst” singles out the man. The phrase keeps its case. In “der Mann allein” (the man alone), “allein” excludes others.
np-emphasis-le|Dieses Wort bezieht sich auf die unmittelbar vorausgehende Nominalgruppe, wie „selber“ in „sie selber“.|This word refers to the noun phrase immediately before it, as “selber” does in “sie selber” (she herself).
person-number-supplement|In „Peter (34) schläft“ bezieht sich 34 auf Peter. Oft gibt die Zahl das Alter an. Im Sport kann sie für ein Ergebnis stehen.|In “Peter (34) schläft”, 34 refers to Peter. The number often indicates age. In sports, it may be a result.
speaker-before-quote|Eine Person oder Institution vor dem Doppelpunkt ist die Quelle eines vollständigen Zitats. Die Aussage oder Frage darin behält ihren Satztyp.|A person or institution before the colon is the source of a complete quotation. Its statement or question retains its own sentence type.
speaker-after-quote|Nach einem Zitat nennt „so“ die Quelle, etwa in „Ich komme“, so Peter. Das Komma steht nach dem Schlusszeichen.|After a quotation, “so” identifies its source, as in “Ich komme”, so Peter. The comma follows the closing quotation mark.
dash-clause-afterthought|Ein Nebensatz nach dem Gedankenstrich ergänzt die Aussage, etwa um einen Grund oder eine Bedingung.|A subordinate clause after the dash adds a detail such as a reason or condition.
shared-compound|Zwei Wortanfänge teilen sich das Grundwort. In „Strom- und Wasserverbrauch“ gehört „Verbrauch“ zu beiden.|Two compound modifiers share a head. In “Strom- und Wasserverbrauch”, “Verbrauch” applies to both.
dash-interposed-adjunct|Zwei Gedankenstriche grenzen eine eingeschobene Angabe ab. Danach geht der umgebende Satz weiter.|Two dashes delimit an inserted modifier. The surrounding clause continues afterwards.
pp-focus-le|Eine Partikel wie „auch“ hebt die folgende Präpositionalgruppe hervor. In „Auch im Garten schläft er“ liegt der Fokus auf dem Ort.|A particle such as “auch” highlights the following prepositional phrase. In “Auch im Garten schläft er” the location is in focus.
compound-title-name-rule|Verbindet eine zusammengesetzte Amts- oder Berufsbezeichnung wie „US-Präsident“ mit dem folgenden Personennamen.|Combines a compound office or job title such as “US-Präsident” with the following personal name.
corroborated-first-name|Ein Wort wie „Roman“ kann auch ein Vorname sein. Der folgende bekannte Personenname stützt diese Lesart.|A word like “Roman” can also be a given name. The following known personal name supports that reading.
registered-bound-family|Der Vorname ist im Vornamensverzeichnis belegt. Das zweite Wort wird häufig nach verschiedenen Vornamen als Familienname gebraucht. Erst zusammen bezeichnen die beiden Wörter hier eine Person.|The first word is a registered given name. The second often occurs as a family name after different given names. Together they identify one person here.
given-bound-family|Ein im Lexikon belegter Vorname erlaubt eine gebundene Familiennamenlesart. Das zweite Wort kann ausserhalb des Namens etwas anderes bedeuten.|A lexical given name licenses a surname that can have a different meaning outside a personal name.
registered-first-name|Ein in der Vornamenstatistik belegter Vorname erlaubt einen unbekannten Familiennamen. Beide gehören zu derselben Person.|A given name attested in public statistics licenses an unfamiliar family name. Both identify the same person.
initialism-place-name|Ein Kürzel und ein bekannter Ortsname bilden einen Namen wie „RB Leipzig“. Das Kürzel allein verrät noch keine Zugehörigkeit.|An initialism combines with a known place name as in “RB Leipzig”. The abbreviation by itself does not identify an affiliation.
personal-name-after-guess|Eine unbekannte Schreibung wird als Vorname mit einem lexikalisch belegten Personennamen verbunden. Die beiden bezeichnen dieselbe Person.|Combines a tentative first name with a personal name attested in the lexicon. Both identify one person.
echo-wh-filler|Das Fragewort bleibt im Satzinneren, wie in „Er kommt wann?“. Die Äußerung verlangt eine Antwort.|The question word stays inside the clause, as in “Er kommt wann?”. This asks the listener for an answer.
continuation-was|„Was“ greift eine ganze Aussage auf, etwa in „Er schläft, was mich freut“. Im Zusatz ist „was“ Subjekt oder Objekt.|“Was” refers to a complete statement, as in “Er schläft, was mich freut”. It is the subject or object of the added clause.
continuation-pp|Ein Ausdruck wie „worüber“ bezieht sich auf die ganze Aussage davor. Die Präposition passt zum Verb im Zusatz, etwa „sich über etwas freuen“.|A form such as “worüber” refers to the entire preceding statement. Its preposition matches the verb in the added clause, as in “sich über etwas freuen”.
continuation-cause|„Weshalb“ oder „weswegen“ nennt die Folge. Die Aussage davor liefert den Grund.|“Weshalb” or “weswegen” introduces a consequence. The previous statement gives the reason.
more-subset-genitive|In „immer mehr der Kinder“ benennt der Genitiv die Gruppe, aus der eine wachsende Zahl ausgewählt wird.|In “immer mehr der Kinder”, the genitive names the group from which a growing number is selected.
less-subset-genitive|In „immer weniger der Kinder“ nennt der Genitiv die Gesamtgruppe. Die Anzahl der gemeinten Kinder sinkt.|In “immer weniger der Kinder”, the genitive names the whole group. The number of children concerned is decreasing.
more-subset-von|In „immer mehr von ihnen“ nennt „von“ mit Dativ die Gruppe, aus der zunehmend viele gemeint sind.|In “immer mehr von ihnen”, “von” plus dative identifies the group of which more and more are meant.
less-subset-von|In „immer weniger von uns“ bezeichnet „von uns“ die Gruppe. Der betrachtete Teil wird kleiner.|In “immer weniger von uns”, “von uns” names the group. The subset under discussion is shrinking.
partitive-von|„Einer von uns“ wählt ein Mitglied einer Gruppe aus. „Von“ verlangt den Dativ. Das Verb richtet sich nach „einer“.|In “einer von uns” the preposition “von” takes a dative group. The verb agrees with singular “einer”.
determined-fraction-genitive|In „die zehn Prozent der Stimmen“ bestimmt der Artikel den Anteil. Der Genitiv nennt die Gesamtmenge, auf die sich dieser Anteil bezieht.|In “die zehn Prozent der Stimmen”, the article identifies the share and the genitive names the total that share is taken from.
fraction-genitive|In „zehn Prozent der Stimmen“ bezeichnet der Genitiv die Gesamtmenge. Der Prozentwert gibt den Anteil daran an.|In “ten percent of the votes”, the genitive names the whole. The percentage gives the share of that whole.
partitive-genitive|„Einer der Männer“ wählt eine Person aus der Gruppe aus. Das Pronomen zeigt den Kasus im Satz, etwa „einem“ nach „helfen“. Die Gruppe steht im Genitiv Plural.|In “einer der Männer” the pronoun selects one person. It marks case, for example “einem” after “helfen”. The group is in the genitive plural.
plain-quantifier-synsem|Das Pronomen ist selbständig und eröffnet keine Auswahl aus einer nachfolgenden Genitivgruppe.|The pronoun stands alone and does not select from a following genitive group.
score_prefix|Bei „2:1-Sieg“ gibt der erste Teil das Ergebnis an. Das Nomen „Sieg“ bestimmt die Flexion.|In “2:1-Sieg” the first part gives the score. The noun “Sieg” determines inflection.
score_reading|Das Zahlenpaar bezeichnet ein Ergebnis wie „2:1“.|The pair of numbers gives a score such as “2:1”.
day-interval|„Heute“ bestimmt, welcher Morgen gemeint ist. Zusammen bezeichnen beide Wörter eine Zeitspanne, die auch nach einer Präposition stehen kann.|“Heute” identifies which morning is meant. The two words denote a time interval that can also follow a preposition.
n-interval|Ordnet einem Ereignis eine Zeitspanne zu. Bei „das Spiel gestern Abend“ fand das Spiel gestern Abend statt.|Attaches a time interval to an event noun. In “das Spiel gestern Abend” the game took place yesterday evening.
inclusion-phrase|Verbindet einen Hinweis wie „darunter“ mit dem genannten Teil einer Gruppe. Die ganze Wortgruppe braucht noch einen Bezug.|Combines a marker such as “darunter” with a named part of a group. The phrase still needs an antecedent.
inclusion-local|Ein Einschub nennt Mitglieder einer Gruppe. In „drei Männer, darunter ein Arzt, kamen“ bestimmt die Gruppe den Plural von „kamen“.|An aside identifies members of a group. In “drei Männer, darunter ein Arzt, kamen” the group determines plural agreement on the verb.
inclusion-final|Ein Nachtrag nennt Mitglieder der Gruppe am Satzanfang. In „Drei Männer kamen, darunter ein Arzt“ ist der Arzt einer der drei Männer.|A final supplement identifies members of the opening group. In “Drei Männer kamen, darunter ein Arzt” the doctor is one of the three men.
event-dash-frame|„Das Spiel – wer gewinnt?“ nennt zuerst das Ereignis. Die Frage danach ist ein eigener vollständiger Satz.|In “Das Spiel – wer gewinnt?” the event sets the topic for an independent question.
bare-event-dash-frame|Wie in einer Überschrift kann der Artikel vor einem Ereignis fehlen. Der Gedankenstrich trennt das Thema vom vollständigen Satz.|An event heading can omit its article. A dash separates the topic from a complete clause.
circumstantial-dash-frame|Eine vorangestellte Angabe wie „Nach der Wahl“ gibt dem folgenden Satz einen Rahmen. Der Gedankenstrich markiert die Grenze.|An initial phrase such as “Nach der Wahl” sets the scene for the clause after the dash.
quoted-event-frame|Vor dem Doppelpunkt steht das Thema des Zitats. „Die Wahl“ sagt, worum es geht, und bezeichnet keine sprechende Person.|The heading before the colon identifies the topic of the quotation. “Die Wahl” means the election, not a speaker.
quoted-bare-event-frame|In „Neue Wahl“ fehlt der Artikel wie in einer Schlagzeile. Das Zitat danach behandelt dieses Thema.|An articleless headline such as “Neue Wahl” introduces the topic of the quotation.
quoted-pp-frame|Eine Angabe vor dem Doppelpunkt ordnet den Inhalt des Zitats etwa zeitlich oder örtlich ein.|A phrase before the colon supplies a setting such as the time or place for the quoted event.
explicative-pp|Mit „und zwar“ folgt eine genauere Angabe zu einem vollständigen Satz. Die Präposition zeigt den Bezug, etwa „in Berlin“ für den Ort.|“Und zwar” introduces a detail about a complete statement. The preposition indicates its role, such as “in Berlin” for a location.
explicative-adverb|„Und zwar heute“ präzisiert den Zeitpunkt. Das Adverb bezieht sich auf das Geschehen im vorangehenden Satz.|“Und zwar heute” specifies the time. The adverb modifies the event in the preceding clause.
dash-advp-afterthought|Der Nachtrag nach dem Gedankenstrich besteht aus mehreren Wörtern um ein Adverb, etwa „auch heute“.|A phrase headed by an adverb, such as “auch heute”, is added after a dash.
dash-interposed-advp|Zwei Gedankenstriche grenzen eine erweiterte Angabe wie „nur heute“ im Satzinneren ab.|Two dashes enclose an expanded adverbial such as “nur heute” inside the sentence.
support-bericht|Bei „Bericht erstatten“ kann „Bericht“ ohne Artikel stehen. Ein Dativ nennt den Empfänger des Berichts.|In “Bericht erstatten” (to report), “Bericht” can occur without an article. A dative identifies the recipient of the report.
support-anzeige|„Anzeige erstatten“ bedeutet „einen Sachverhalt melden“. In dieser Verbindung kann der Artikel vor „Anzeige“ fehlen.|“Anzeige erstatten” means “report an incident”. In this construction the noun can appear without an article.
support-stellung|„Stellung nehmen“ bedeutet „eine Meinung äußern“. In dieser Verbindung kann der Artikel vor „Stellung“ fehlen.|“Stellung nehmen” means “state a position”. In this construction the noun can appear without an article.
support-anklage|„Anklage erheben“ bedeutet „eine Straftat vor Gericht bringen“. In dieser Verbindung kann der Artikel vor „Anklage“ fehlen.|“Anklage erheben” means “bring charges”. In this construction the noun can appear without an article.
support-klage|„Klage erheben“ bedeutet „ein Verfahren vor Gericht einleiten“. In dieser Verbindung kann der Artikel vor „Klage“ fehlen.|“Klage erheben” means “file a lawsuit”. In this construction the noun can appear without an article.
support-bilanz|„Bilanz ziehen“ bedeutet „das Ergebnis bewerten“. In dieser Verbindung kann der Artikel vor „Bilanz“ fehlen.|“Bilanz ziehen” means “take stock”. In this construction the noun can appear without an article.
support-einspruch|„Einspruch einlegen“ bedeutet „eine Entscheidung förmlich anfechten“. In dieser Verbindung kann der Artikel vor „Einspruch“ fehlen.|“Einspruch einlegen” means “lodge an objection”. In this construction the noun can appear without an article.
support-widerspruch|„Widerspruch einlegen“ bedeutet „einer Entscheidung förmlich widersprechen“. In dieser Verbindung kann der Artikel vor „Widerspruch“ fehlen.|“Widerspruch einlegen” means “file an appeal”. In this construction the noun can appear without an article.
support-auskunft|„Auskunft geben“ bedeutet „jemanden informieren“. In dieser Verbindung kann der Artikel vor „Auskunft“ fehlen.|“Auskunft geben” means “provide information”. In this construction the noun can appear without an article.
support-antwort|„Antwort geben“ bedeutet „auf eine Frage reagieren“. In dieser Verbindung kann der Artikel vor „Antwort“ fehlen.|“Antwort geben” means “give an answer”. In this construction the noun can appear without an article.
support-bescheid|„Bescheid geben“ bedeutet „jemanden benachrichtigen“. In dieser Verbindung kann der Artikel vor „Bescheid“ fehlen.|“Bescheid geben” means “let someone know”. In this construction the noun can appear without an article.
support-wort|„Wort halten“ bedeutet „ein Versprechen erfüllen“. In dieser Verbindung kann der Artikel vor „Wort“ fehlen.|“Wort halten” means “keep a promise”. In this construction the noun can appear without an article.
support-schritt|„Schritt halten“ bedeutet „das Tempo beibehalten“. In dieser Verbindung kann der Artikel vor „Schritt“ fehlen.|“Schritt halten” means “keep pace”. In this construction the noun can appear without an article.
support-ruecksprache|„Rücksprache halten“ bedeutet „sich mit jemandem abstimmen“. In dieser Verbindung kann der Artikel vor „Rücksprache“ fehlen.|“Rücksprache halten” means “consult someone”. In this construction the noun can appear without an article.
support-vorsorge|„Vorsorge treffen“ bedeutet „sich auf einen möglichen Fall vorbereiten“. In dieser Verbindung kann der Artikel vor „Vorsorge“ fehlen.|“Vorsorge treffen” means “take precautions”. In this construction the noun can appear without an article.
support-partei|„Partei ergreifen“ bedeutet „sich auf eine Seite stellen“. In dieser Verbindung kann der Artikel vor „Partei“ fehlen.|“Partei ergreifen” means “take sides”. In this construction the noun can appear without an article.
n-setting|Verbindet eine Ortsangabe mit einem Nomen oder eine Zeitangabe mit einem Ereignis. In „das Spiel gestern“ gibt „gestern“ an, wann das Spiel stattfand.|Attaches a location to a noun or a time to an event. In “das Spiel gestern” (yesterday’s game), “gestern” tells us when the game took place.
campus-fu|Der Ortsname gibt an, welche Freie Universität gemeint ist. Der Artikel richtet sich nach „Universität“.|The place name identifies the Freie Universität. “Universität” determines the article.
campus-tu|Verbindet „Technische Universität“ mit ihrem Standort, etwa München. Der Ortsname behält seine Form.|Links “Technische Universität” to its location, such as Munich. The place name retains its form.
campus-th|Ergänzt den Standort einer Technischen Hochschule. Der Fall wird an Artikel und Adjektiv sichtbar.|Adds the location of a Technische Hochschule. Its case shows on the article and adjective.
company-label-legal|In „das Unternehmen Müller GmbH“ nennt „Müller GmbH“ die Firma. Das Wort „Unternehmen“ bestimmt den Artikel der ganzen Gruppe.|In “das Unternehmen Müller GmbH”, the company is identified by “Müller GmbH”. The word “Unternehmen” determines the article of the whole phrase.
company-label-registered|„Der Konzern Deutsche Bahn“ enthält einen Firmennamen in seiner Nennform. Die grammatische Form der ganzen Gruppe richtet sich nach „Konzern“.|In “der Konzern Deutsche Bahn”, the business name retains its citation form. The outer noun “Konzern” controls the phrase’s agreement.
company-ag|Der Name vor „AG“ bezeichnet die Aktiengesellschaft. Die feminine Rechtsform bestimmt in dieser Lesart die Kongruenz.|The name before “AG” identifies the stock corporation. In this reading the feminine legal designation controls agreement.
company-gmbh|Verbindet einen Firmennamen mit „GmbH“. Das Wort „Gesellschaft“ in der Langform erklärt das feminine Genus.|Joins a company name to “GmbH”. The feminine noun “Gesellschaft” in the full designation determines gender.
company-kg|Liest „KG“ nach einem Namen als Kommanditgesellschaft. Die ganze Wortgruppe bezeichnet eine einzelne Gesellschaft.|Reads “KG” after a name as a limited partnership. The phrase denotes a single company.
n-mod-gen-np|Verbindet ein Nomen mit einem folgenden Genitivattribut, etwa „der Titel“ mit „des Buches“.|Attaches a following genitive phrase to a noun, as in “der Titel des Buches”.
n-mod-gen-name|Ein nachgestellter Eigenname im Genitiv bestimmt das Nomen näher, etwa „die Werke Goethes“.|A following proper name in the genitive modifies a noun, as in “die Werke Goethes”.
np-to-det|Eine vorangestellte Genitivgruppe übernimmt die Stelle des Artikels, etwa „Peters“ in „Peters Buch“.|A preceding genitive phrase fills the determiner position, as in “Peters Buch”.
digit-one-sg|In „1 kleines Kind“ steht die Ziffer für genau ein Kind. Sie erlaubt den Singular ohne zusätzlichen Artikel. Die Endung an „kleines“ zeigt die starke Beugung.|In “1 kleines Kind” the digit expresses a count of one. It licenses a singular noun without an extra article. The adjective “kleines” takes a strong ending.
empty-det-sg|Erlaubt ein Nomen im Singular ohne ausgesprochenen Artikel, zum Beispiel „Wissen“ in „Wissen hilft“.|Licenses a singular noun without an overt article, as in “Wissen hilft”.
empty-det-pl|Bildet eine Nominalgruppe im Plural ohne Artikel, etwa „Kinder“ in „Kinder spielen“.|Forms a plural noun phrase without an article, as in “Kinder spielen”.
empty-det-proper-noun|Ein Eigenname steht ohne Artikel als vollständige Nominalgruppe, etwa „Peter“.|A proper name such as “Peter” forms a complete noun phrase without an article.
empty-noun-modifier-rule|Der Kopf einer Nominalgruppe ist nur mitgemeint, wie bei „der rote“ für „der rote Wein“.|The noun is understood, as in “der rote” for “der rote Wein”.
h-subj|Das Subjekt folgt der Verbgruppe, etwa „der Mann“ in „Heute schläft der Mann“.|The subject follows the verb group, as in “Heute schläft der Mann”.
subj-h|Das Subjekt steht links vom verbalen Kopf, etwa „der Mann“ vor „schläft“ im Nebensatz.|The subject precedes the verbal head, as in “der Mann schläft” inside a subordinate clause.
h-comp|Die Ergänzung folgt ihrem Kopf, etwa „den Mann“ nach „sieht“.|The complement follows its head, as in “sieht den Mann”.
comp-h|Die Ergänzung steht vor ihrem Kopf, etwa „den Mann“ vor „sieht“ im Nebensatz.|The complement precedes its head, as in “den Mann sieht” in a subordinate clause.
isect-h|Ein beschreibender Zusatz steht vor dem Ausdruck, den er näher bestimmt, etwa „schnelle“ in „das schnelle Lesen“.|A descriptive modifier precedes what it describes, as in “schnelle” in “das schnelle Lesen”.
h-isect|Eine nähere Bestimmung folgt ihrem Bezugswort, wie „im Garten“ in „die Kinder im Garten“.|A modifier follows what it describes, as in “im Garten” in “die Kinder im Garten”.
scop-h|Ein Ausdruck wie „nicht“ steht vor der Gruppe, auf die sich seine Bedeutung erstreckt.|An expression such as “nicht” precedes the phrase it takes scope over.
subj-slash-intro|Hält die Subjektstelle offen. Ein anderer Teil des Satzes kann sie besetzen, etwa das vorangestellte „wer“.|Leaves a subject slot open for a phrase elsewhere in the clause, such as fronted “wer”.
comp-slash-intro|Hält die Stelle einer Ergänzung offen. So kann etwa „was“ am Satzanfang zum Objekt von „liest“ werden.|Leaves a complement slot open so that fronted “was” can be the object of “liest”.
filler-h|Ordnet die Gruppe vor dem finiten Verb ihrer offenen Stelle im restlichen Satz zu.|Links the phrase before the finite verb to its open position in the rest of the clause.
rel-clause|Verbindet den Relativausdruck mit seiner Stelle im Relativsatz, wie „der“ in „der mich fragte“.|Links a relative expression to its position in the relative clause, as in “der mich fragte”.
yes-no-question|Das finite Verb steht am Anfang einer Entscheidungsfrage, etwa „Schläft er?“.|The finite verb opens a yes/no question, as in “Schläft er?”.
wh-h|Verbindet den vorangestellten Frageausdruck mit der gesuchten Stelle in der Frage.|Links the fronted question phrase to the position being asked about.
wh-np-h|Eine vorangestellte Fragegruppe mit einem Nomen wie „welches Buch“ besetzt eine offene Stelle.|A fronted interrogative noun phrase such as “welches Buch” fills a gap.
filler-head-get-rpunct-msgpred|Nach der Zuordnung des Vorfelds bestimmt das Schlusszeichen die Satzart des ganzen Satzes.|After the fronted phrase has been linked, the final mark determines the clause type.
coord-get-rpunct-msgpred|Das Schlusszeichen bestimmt die Satzart der gesamten Koordination.|The final punctuation mark indicates the clause type of the entire coordination.
imp-get-rpunct-msgpred|Prüft das Schlusszeichen der Aufforderung, etwa das Ausrufezeichen in „Komm!“.|Checks the final punctuation of a command, as in “Komm!”.
do_no_apply|Technischer Platzhalter für eine gesperrte Flexionsregel.|Technical placeholder for a disabled inflection rule.
vx-imp-sg-2-irr|Verwendet den gespeicherten Imperativ für „du“ ohne „-e“, etwa „Ruf!“.|Uses the listed singular imperative without “-e”, as in “Ruf!”.
vx-pres-sg-imp-2-irr|Verwendet die längere Imperativform für „du“, etwa „Rufe!“.|Uses the longer singular imperative addressed to “du”, as in “Rufe!”.
participle-bse-rule|Fügt dem Infinitiv „-d“ an und bildet so das Partizip I, etwa „lachen“ → „lachend“.|Adds “-d” to the infinitive to form the present participle, as in “lachen” → “lachend”.
participle-result-path-rule|Das Partizip II beschreibt das Ergebnis einer Bewegung für das Subjekt, etwa „der aus der Stadt geflohene Mann“. Der Mann ist selbst geflohen.|The past participle describes the result of motion for the subject. In “der aus der Stadt geflohene Mann”, the man himself fled.
participle-erg-rule|Das Partizip II beschreibt denjenigen, der beim Verb Subjekt ist, etwa „der angekommene Zug“.|The past participle describes the verb’s subject, as in “der angekommene Zug”.
fin-lrule|Bereitet die gebeugte Verbform für die Satzklammer vor. Sie trägt Person, Zahl und Zeit des Satzes.|Prepares the finite verb for its clause position. It carries agreement and tense.
pers-silr-lrule|Stimmt das persönliche Verb in Person und Zahl auf sein Subjekt ab, etwa „ich lese“ und „wir lesen“.|Makes the verb agree with its subject in person and number, as in “ich lese” and “wir lesen”.
unpers-silr-lrule|Verwendet eine unpersönliche Verbform, bei der kein gewöhnliches Subjekt die Person bestimmt.|Uses an impersonal verb form whose person is independent of an ordinary subject.
non-fin-silr-lrule|Bereitet das ungebeugte Verb für die Verbindung mit einem übergeordneten Verb vor. Das Subjekt wird dort berücksichtigt.|Prepares a nonfinite verb to combine with a higher verb, which accounts for its subject.
perfective-non-fin-lrule|Stellt die nichtfinite Verbform für die Verbindung mit dem Perfekthilfsverb bereit.|Makes the nonfinite verb available to a perfect auxiliary.
tensed-non-fin-lrule|Ordnet eine nichtfinite Verbform in eine Konstruktion ein, deren Zeit ein übergeordnetes Verb trägt.|Links a nonfinite form to a construction whose tense is carried by a higher verb.
v1-fin-lrule-no-rb|Das finite Verb eröffnet die Satzklammer ohne eigenen rechten Verbteil, wie „liest“ in „Peter liest das Buch“.|The finite verb opens the clause bracket without a separate verb at the right edge, as in “Peter liest das Buch”.
v1-fin-lrule-rb|Das finite Verb eröffnet die Satzklammer und erwartet rechts einen weiteren Teil, wie „hat“ und „gelesen“.|The finite verb opens a bracket with another part on the right, as in “hat … gelesen”.
unpers-passiv-lrule|Bildet ein Passiv ohne persönliches Subjekt, wie in „Heute wird getanzt“. Wer tanzt, bleibt offen.|Forms an impersonal passive, as in “Heute wird getanzt”. The dancers remain implicit.
unpers-passiv-pp-lrule-0|Ein unpersönliches Passiv kann die Handelnden in einer Präpositionalgruppe nennen, etwa „von den Gästen“.|An impersonal passive names the agent in a prepositional phrase such as “von den Gästen”.
pers-dat-passive-lrule|Im Empfängerpassiv wird die Person aus dem Dativ zum Subjekt, etwa „Er bekommt das Buch geschenkt“.|In a recipient passive the dative recipient becomes the subject, as in “Er bekommt das Buch geschenkt”.
pers-dat-passive-pp-lrule|Im Empfängerpassiv wird der Empfänger zum Subjekt. Eine Präpositionalgruppe nennt zusätzlich den Handelnden.|In a recipient passive the recipient becomes the subject and a prepositional phrase identifies the agent.
state-reflexive-lrule-1|Leitet eine Zustandsbeschreibung aus einem reflexiven Verb ab. Der Zustand betrifft die Person, auf die „sich“ verweist.|Derives a state from a reflexive verb. The state holds of the participant referred to by “sich”.
prd-secondary-predication-lrule|Ein Adjektiv beschreibt den Zustand eines Beteiligten während des Geschehens, wie „müde“ in „Er kam müde an“.|An adjective describes a participant’s state during the event, as in “Er kam müde an”.
participle-secondary-predication-lrule|Ein Partizip beschreibt einen gleichzeitigen Zustand, etwa „verletzt“ in „Er ist verletzt Weltmeister geworden“.|A participle describes a simultaneous state, as in “Er ist verletzt Weltmeister geworden”.
prep-noun-to-noun-mod-lrule|Die Präpositionalgruppe beschreibt ein Nomen näher, etwa „mit Hut“ in „der Mann mit Hut“.|The prepositional phrase modifies a noun, as in “der Mann mit Hut”.
full-postp-noun-to-verb-mod-lrule|Die nachgestellte Präposition bildet mit ihrer Nominalgruppe eine Angabe zum Geschehen, etwa „dem Haus gegenüber“.|A postposition and its noun phrase form an event modifier, as in “dem Haus gegenüber”.
prep-pron-to-verb-mod-lrule|Die Präposition bildet mit einem Pronomen eine Angabe zum Geschehen, etwa „mit ihm“.|The preposition combines with a pronoun to modify an event, as in “mit ihm”.
def-prep-noun-to-verb-mod-lrule|Die Präposition enthält den bestimmten Artikel. In „der im Garten schlafende Mann“ beschreibt „im Garten“ den Ort des Schlafens.|The preposition includes the definite article. In “der im Garten schlafende Mann”, “im Garten” tells us where the man sleeps.
indef-prep-noun-to-verb-mod-lrule|Eine Kurzform mit unbestimmtem Artikel verbindet die Angabe mit dem Verb, Partizip oder Adjektiv, das sie näher bestimmt.|A contraction with an indefinite article attaches to the verb, participle or adjective it describes.
von-ground-to-event-lrule|In „nördlich von Berlin schläft er“ gibt die ganze Gruppe den Ort des Schlafens an. „Von Berlin“ liefert den Bezugspunkt für „nördlich“.|In “nördlich von Berlin schläft er” the whole phrase locates the sleeping event. “Von Berlin” supplies the reference point for “nördlich”.
full-prep-noun-to-verb-mod-lrule|Die Präposition nimmt eine vollständige Nominalgruppe zu sich. In „die in der Stadt lebenden Menschen“ gehört „in der Stadt“ zu „lebenden“.|The preposition takes a full noun phrase. In “die in der Stadt lebenden Menschen”, “in der Stadt” modifies “lebenden”.
pron-adv-lrule|Ein Pronominaladverb bündelt Präposition und Verweis in einem Wort wie „damit“.|A pronominal adverb combines a preposition and a reference in one word, as in “damit”.
rp-pron-adv-lrule|Ein pronominaler Verweis übernimmt die Rolle einer Präpositionalgruppe, etwa beim Anschluss eines Relativsatzes.|A pronominal reference fills a prepositional position, for example in a relative clause.
incoh-to-coh-lrule-0|Das Verb und sein Infinitiv bilden gemeinsam einen Verbkomplex. Ergänzungen können im gemeinsamen Mittelfeld stehen.|The verb and its infinitive form a cluster whose complements can share the clause’s middle field.
particle-verb-incoh-to-coh-lrule-0|Ein Partikelverb bildet mit seinem Infinitiv einen Verbkomplex. Die abtrennbare Partikel bleibt dem Verb zugeordnet.|A particle verb forms a cluster with its infinitive while retaining its separable particle.
aux-s|Das vorangestellte Hilfsverb schliesst sich mit dem übrigen Satz zusammen, etwa „hat“ mit „er gelesen“.|The initial auxiliary combines with the rest of the clause, as in “hat” with “er gelesen”.
v1-s|Verbindet das vorangestellte finite Verb mit dem Satzrest. Die Ergänzungen gehören zu diesem Verb.|Combines the initial finite verb with the clause body and links it to its complements.
comp-s|Ein Satzeinleiter wie „dass“ verbindet sich mit einem Satz, dessen finites Verb am Ende steht.|A complementiser such as “dass” combines with a verb-final clause.
v1-term-noscop|Schliesst die Verbindung des vorangestellten Verbs mit seinen Satzgliedern ohne zusätzliche Skopusangabe ab.|Completes the initial verb’s combination with its dependents without a further scope modifier.
v1-term-scop|Schliesst den Satzteil mit vorangestelltem Verb ab und berücksichtigt den Geltungsbereich eines Zusatzes.|Completes the verb-initial structure while accounting for the scope of a modifier.
v1-clause-proj|Fasst die mit dem finiten Verb beginnende Gruppe als Satz zusammen.|Projects a group beginning with its finite verb to a clause.
pos-es|„Es“ besetzt das Vorfeld, etwa in „Es kamen viele Gäste“. Das Verb richtet sich nach „viele Gäste“.|“Es” occupies the initial position, as in “Es kamen viele Gäste”. The verb agrees with “viele Gäste”.
int-clause|Verbindet einen Frageausdruck mit dem eingebetteten Fragesatz, etwa „wann er kommt“.|Connects a question expression to an embedded question, as in “wann er kommt”.
rel-clause-proj|Der Relativsatz steht selbst für eine Person oder Sache, etwa „wer zuerst kommt“ in „Wer zuerst kommt, gewinnt“.|The relative clause itself denotes a person or thing, as in “Whoever comes first wins”.
demonstrative-relative|Verbindet ein hinweisendes Fürwort mit seinem Relativsatz. In „dem, der mir hilft“ gehört „dem“ zum Hauptsatz und „der“ ist das Subjekt von „hilft“.|Links a demonstrative to its relative clause. In “dem, der mir hilft”, the main clause determines the case of “dem”, while “der” is the subject of “hilft”.
h-question-extraposed|Ordnet eine nachgestellte indirekte Frage ihrem Bezugswort zu. In „Die Frage bleibt, ob er kommt“ erfahren wir am Satzende, welche Frage offen ist.|Links a delayed indirect question to its noun. In “Die Frage bleibt, ob er kommt”, the final clause tells us which question remains open.
h-infinitive-extraposed|Verbindet eine nachgestellte Infinitivgruppe mit ihrem Bezugswort. In „Die Möglichkeit besteht, früher zu gehen“ erklärt der letzte Teil, worin die Möglichkeit besteht.|Links a delayed infinitive to its noun. In “Die Möglichkeit besteht, früher zu gehen”, the last part tells us what the option is.
h-content-extraposed|Verbindet einen nachgestellten dass-Satz mit dem Nomen, dessen Inhalt er erklärt. In „Die Möglichkeit besteht, dass er kommt“ sagt der letzte Teil, welche Möglichkeit gemeint ist.|Connects a delayed content clause to the noun it explains. In “Die Möglichkeit besteht, dass er kommt”, the final clause tells us what the possibility is.
h-rel-extraposed|Verbindet einen nach rechts ausgelagerten Relativsatz mit seiner Bezugsgruppe.|Connects a relative clause shifted to the right with its antecedent.
h-subj-extraposed|Das Subjekt steht im Nachfeld, etwa ein nachgestellter Subjektsatz.|The subject appears after the main verb group, for instance as a postposed subject clause.
h-comp-extraposed|Eine Ergänzung folgt im Nachfeld nach der Verbklammer, etwa der „dass“-Satz nach „hat gesagt“.|A complement follows the closing verb bracket, such as a “dass” clause after “hat gesagt”.
h-ucomp|Der Kopf nimmt rechts eine noch nicht vollständig ergänzte Gruppe auf.|The head takes a complement on its right that still has open positions.
ucomp-h|Eine Gruppe mit noch offenen Ergänzungen verbindet sich mit dem Kopf rechts von ihr.|A phrase with open complement slots combines with the head to its right.
h-ucomp-extraposed|Eine noch ergänzungsbedürftige Gruppe steht rechts im Nachfeld.|A phrase with open positions follows the main verb group in the final field.
h-extra-isect|Ein beschreibender Zusatz steht im Nachfeld, etwa eine Ortsangabe nach dem letzten Verb.|A descriptive modifier appears in the final field, such as a location after the last verb.
h-extra-scop|Ein Zusatz im Nachfeld bezieht sich auf die Bedeutung der ganzen vorangehenden Gruppe.|A final-field modifier takes scope over the preceding phrase.
v-scop|Ein Ausdruck mit eigenem Geltungsbereich bezieht sich auf das Verbgeschehen.|A scope-bearing expression applies to the event described by the verb.
judge-zu|Im Muster „mir zu schwer“ nennt der Dativ die Person, für die der Grad zu hoch ist.|In “mir zu schwer” the dative names the person for whom the degree is excessive.
judge-allzu|„Allzu“ verstärkt die Überschreitung eines Massstabs, der für die Person im Dativ gilt.|“Allzu” intensifies the excess relative to the standard of the dative participant.
judge-genug|„Genug“ steht hinter der Eigenschaft. Der Dativ gibt an, für wen das Mass ausreicht.|“Genug” follows the adjective. The dative identifies whose standard is met.
imperative-3pl|Bildet die höfliche Aufforderung mit „Sie“, etwa „Lesen Sie!“.|Forms a polite command addressed to “Sie”, as in “Lesen Sie!”.
topic-drop-comp-rule|Eine aus dem Gespräch bekannte Ergänzung bleibt am Satzanfang unausgesprochen, etwa „Hab ich gesehen“.|An understood complement is omitted at the start of an utterance, as in “Hab ich gesehen”.
topic-drop-adj-rule|Eine aus dem Zusammenhang bekannte Angabe bleibt im Vorfeld unausgesprochen.|An understood modifier is left unspoken in the initial position.
left-dislocation-rule|Ein vorangestelltes Thema wird im Satz durch einen Verweis wieder aufgenommen, etwa „Peter, der schläft“.|An initial topic is resumed by a pronoun in the clause, as in “Peter, der schläft”.
rc-left-dislocation-rule|Ein vorangestellter Relativsatz wird im Hauptsatz durch einen Verweis wieder aufgenommen.|A fronted relative clause is resumed by a reference in the main clause.
imp-addr-silr|Die Aufforderung nennt den Adressaten ausdrücklich, etwa „einer“ in „Hilf mir mal einer!“.|The command explicitly identifies who should act, as in “Hilf mir mal einer!”.
punct_ellipsis_orule|Auslassungspunkte schliessen hier die Äusserung ab.|An ellipsis closes the utterance.
inf-zu|Verbindet das getrennt geschriebene „zu“ mit einem Infinitiv, etwa „zu lesen“.|Combines a separate “zu” with an infinitive, as in “zu lesen”.
participle-zu|Verbindet „zu“ mit einer Partizipform wie in „das zu lesende Buch“.|Combines “zu” with a participial form, as in “das zu lesende Buch”.
zu-n-t-v-mod|Eine Angabe wie „zu dritt“ beschreibt, wie viele Personen gemeinsam handeln.|An expression like “zu dritt” tells how many people act together.
zu-n-t-prd|Die Gruppenstärke ist selbst die Aussage, wie „zu dritt“ in „Wir sind zu dritt“.|Group size is the predicate, as in “Wir sind zu dritt” (there are three of us).
comp-am|Verbindet „am“ mit der höchsten Steigerungsstufe, etwa „am grössten“.|Combines “am” with a superlative, as in “am grössten”.
von-bis|Verbindet Anfang und Ende einer Spanne, etwa „von Montag bis Freitag“.|Joins the endpoints of a range, as in “von Montag bis Freitag”.
cardinal-noun|Eine Grundzahl und eine Maßeinheit bilden zusammen eine Mengenangabe, etwa „drei Euro“.|A cardinal number combines with a unit of measure to form a quantity, as in “drei Euro” (three euros).
no-currency|„Keinen Cent“ verneint schon den kleinsten genannten Betrag. „Kein“ trägt hier die gleiche Kasusendung wie „ein“.|“Keinen Cent” rules out even a single cent. “Kein” takes the same case ending here as “ein”.
one-currency|Bei einem Betrag von genau einer Einheit stimmt „ein“ mit der Währung in Kasus und Genus überein, etwa „einen Euro“.|For a single unit of currency, “ein” agrees with the currency in case and gender, as in “einen Euro” (one euro).
weight-count|Die Gewichtsangabe erfasst mehrere zählbare Dinge wie in „fünf Kilo Kartoffeln“.|A weight applies to several countable items, as in “fünf Kilo Kartoffeln” (five kilos of potatoes).
weight-substance|Die Gewichtsangabe misst einen Stoff wie in „20 Gramm Zucker“.|The weight measures a substance, as in “20 Gramm Zucker” (20 grams of sugar).
piece-content|„Ein Stück Kuchen“ nennt zuerst die Portion und dann das, wovon sie ein Teil ist.|In “ein Stück Kuchen” the portion is followed by the substance it comes from.
million-count|Die Einheit „Million“ bestimmt die Menge. Das folgende Nomen im Plural nennt die Dinge oder Personen und steht im selben Fall.|The unit “Million” (million) gives the quantity. The following plural noun identifies what is counted and shares its case.
million-subject|Das Verb steht im Singular passend zur Einheit „Million“, obwohl danach ein Nomen im Plural folgt.|The verb agrees with the singular unit “Million” (million) even though the following noun is plural.
milliard-count|Die Einheit „Milliarde“ bestimmt die Menge. Das folgende Nomen im Plural nennt die Dinge oder Personen und steht im selben Fall.|The unit “Milliarde” (billion) gives the quantity. The following plural noun identifies what is counted and shares its case.
milliard-subject|Das Verb steht im Singular passend zur Einheit „Milliarde“, obwohl danach ein Nomen im Plural folgt.|The verb agrees with the singular unit “Milliarde” (billion) even though the following noun is plural.
billion-count|Die Einheit „Billion“ bestimmt die Menge. Das folgende Nomen im Plural nennt die Dinge oder Personen und steht im selben Fall.|The unit “Billion” (trillion) gives the quantity. The following plural noun identifies what is counted and shares its case.
billion-subject|Das Verb steht im Singular passend zur Einheit „Billion“, obwohl danach ein Nomen im Plural folgt.|The verb agrees with the singular unit “Billion” (trillion) even though the following noun is plural.
pair-count|Die Einheit „Paar“ bestimmt die Menge. Das folgende Nomen im Plural nennt die Dinge oder Personen und steht im selben Fall.|The unit “Paar” (pair) gives the quantity. The following plural noun identifies what is counted and shares its case.
pair-subject|Das Verb steht im Singular passend zur Einheit „Paar“, obwohl danach ein Nomen im Plural folgt.|The verb agrees with the singular unit “Paar” (pair) even though the following noun is plural.
kilo-count|Die Einheit „Kilo“ bestimmt die Menge. Das folgende Nomen im Plural nennt die Dinge oder Personen und steht im selben Fall.|The unit “Kilo” (kilo) gives the quantity. The following plural noun identifies what is counted and shares its case.
kilo-subject|Das Verb steht im Singular passend zur Einheit „Kilo“, obwohl danach ein Nomen im Plural folgt.|The verb agrees with the singular unit “Kilo” (kilo) even though the following noun is plural.
kilogram-count|Die Einheit „Kilogramm“ bestimmt die Menge. Das folgende Nomen im Plural nennt die Dinge oder Personen und steht im selben Fall.|The unit “Kilogramm” (kilogram) gives the quantity. The following plural noun identifies what is counted and shares its case.
kilogram-subject|Das Verb steht im Singular passend zur Einheit „Kilogramm“, obwohl danach ein Nomen im Plural folgt.|The verb agrees with the singular unit “Kilogramm” (kilogram) even though the following noun is plural.
ton-count|Die Einheit „Tonne“ bestimmt die Menge. Das folgende Nomen im Plural nennt die Dinge oder Personen und steht im selben Fall.|The unit “Tonne” (tonne) gives the quantity. The following plural noun identifies what is counted and shares its case.
spoon-content|Verknüpft die Anzahl der Löffel mit ihrem Inhalt, etwa in „zwei Löffel Zucker“.|Links a count of spoonfuls to their contents, as in “zwei Löffel Zucker”.
tablespoon-content|In „zwei Esslöffel Maisstärke“ gibt „Esslöffel“ die Maßeinheit an und „Maisstärke“ den abgemessenen Stoff.|In “zwei Esslöffel Maisstärke”, tablespoons give the measure and cornstarch is the measured substance.
teaspoon-content|„Drei Teelöffel Salz“ nennt eine Menge Salz. „Teelöffel“ legt die Größe der Portionen fest.|In “drei Teelöffel Salz”, teaspoons specify the size of each measure of salt.
glass-content|Nach einer Mengenangabe in „Gläser“ nennt das Nomen den gemessenen Stoff. Es behält seinen eigenen Numerus.|After a measure in glasses, the noun identifies the substance and retains its own number.
glass-subject|Das Verb richtet sich nach der Zahl der „Gläser“ und steht im Plural. Die Stoffbezeichnung steht im Singular.|The verb agrees with the number of glasses and takes the plural. The substance is expressed in the singular.
cup-content|Nach einer Mengenangabe in „Tassen“ nennt das Nomen den gemessenen Stoff. Es behält seinen eigenen Numerus.|After a measure in cups, the noun identifies the substance and retains its own number.
cup-subject|Das Verb richtet sich nach der Zahl der „Tassen“ und steht im Plural. Die Stoffbezeichnung steht im Singular.|The verb agrees with the number of cups and takes the plural. The substance is expressed in the singular.
bottle-content|Nach einer Mengenangabe in „Flaschen“ nennt das Nomen den gemessenen Stoff. Es behält seinen eigenen Numerus.|After a measure in bottles, the noun identifies the substance and retains its own number.
bottle-subject|Das Verb richtet sich nach der Zahl der „Flaschen“ und steht im Plural. Die Stoffbezeichnung steht im Singular.|The verb agrees with the number of bottles and takes the plural. The substance is expressed in the singular.
liter-content|Nach einer Mengenangabe in „Liter“ nennt das Nomen den gemessenen Stoff. Es behält seinen eigenen Numerus.|After a measure in litres, the noun identifies the substance and retains its own number.
liter-subject|Das Verb richtet sich nach der Zahl der „Liter“ und steht im Plural. Die Stoffbezeichnung steht im Singular.|The verb agrees with the number of litres and takes the plural. The substance is expressed in the singular.
ton-content|Nach einer Mengenangabe in „Tonnen“ nennt das Nomen den gemessenen Stoff. Es behält seinen eigenen Numerus.|After a measure in tonnes, the noun identifies the substance and retains its own number.
ton-subject|Das Verb richtet sich nach der Zahl der „Tonnen“ und steht im Plural. Die Stoffbezeichnung steht im Singular.|The verb agrees with the number of tonnes and takes the plural. The substance is expressed in the singular.
kilogram-content|Nach einer Mengenangabe in „Kilogramm“ nennt das Nomen den gemessenen Stoff. Es behält seinen eigenen Numerus.|After a measure in kilograms, the noun identifies the substance and retains its own number.
kilogram-subject-plural|Das Verb richtet sich nach der Zahl der „Kilogramm“ und steht im Plural. Die Stoffbezeichnung steht im Singular.|The verb agrees with the number of kilograms and takes the plural. The substance is expressed in the singular.
million-currency|Verbindet eine Angabe in Millionen mit der Währung. In „drei Millionen Euro“ bestimmt „Millionen“ den Plural.|Joins millions to a currency. In “drei Millionen Euro” (three million euros), “Millionen” supplies plural number.
milliard-currency|Ergänzt die Währung zu einem Betrag in Milliarden. „Einer Milliarde“ zeigt in „von einer Milliarde Dollar“ den Dativ an.|Adds the currency to a sum in billions. In “von einer Milliarde Dollar” (of one billion dollars), “einer Milliarde” marks dative case.
billion-currency|Verknüpft eine Billion oder mehrere Billionen mit einer Währung. Eine Billion Euro entspricht tausend Milliarden Euro.|Links a sum in trillions to a currency. German “eine Billion Euro” means one trillion euros.
montag-vormittag-1|Wochentag und Tageszeit bilden einen nominalen Ausdruck wie „Montag Vormittag“.|A weekday and part of the day form a nominal expression such as “Montag Vormittag”.
montag-vormittag-2|Die Verbindung aus Wochentag und Tageszeit gibt an, wann ein Ereignis stattfindet.|A combined weekday and part of the day specifies when an event happens.
month-year|Verbindet Monatsnamen und Jahreszahl zu einer Zeitspanne, etwa „Mai 2024“.|Combines a month and year into a period, as in “Mai 2024”.
date-2|Fügt die Bestandteile einer Datumsangabe zu einem nominalen Ausdruck zusammen.|Combines the parts of a calendar date into a nominal expression.
date-2-mod|Verwendet das zusammengesetzte Datum als Zeitangabe zum Geschehen.|Uses a complete date to say when the event happened.
daytime-clocktime-rule-1|Die Tageszeit steht vor der genauen Uhrzeit, etwa „abends um acht“.|The part of the day comes before the precise time, as in “abends um acht”.
daytime-clocktime-rule-2|Die Uhrzeit steht vor der Tageszeit, etwa „um acht abends“.|The precise time comes before the part of the day, as in “um acht abends”.
clocktime-date-pp-rule-1|Verknüpft die Uhrzeit mit einer Datumsangabe mit Präposition.|Combines a clock time with a date introduced by a preposition.
no-spr-relational-time-noun|Ein zeitlicher Bezugsbegriff bildet ohne Artikel eine vollständige Nominalgruppe.|A relational time noun forms a complete noun phrase without an article.
no-spr-relational-time-noun-mod|Ein artikelloser Zeitbegriff dient als Angabe dazu, wann etwas geschieht.|An articleless time noun functions as a temporal modifier of the event.
time-region-year-rule-1|Grenzt den genannten Abschnitt durch eine Jahreszahl ein, etwa „Anfang 2024“.|Specifies the year of a period, as in “Anfang 2024”.
titel-name-rule|Verbindet einen Titel und einen Namen zu einer Personenbezeichnung, etwa „Professor Müller“.|Combines a title and name to identify one person, as in “Professor Müller”.
anrede-titel-name-rule|Stellt die Anrede vor Titel und Namen, etwa „Frau Professor Müller“.|Puts a form of address before a title and name, as in “Frau Professor Müller”.
raum-location-rule|Bildet aus der Raumbezeichnung und ihrer Kennung eine Ortsangabe.|Combines a room designation with its identifier to specify a location.
numbered-noun-rule-1|Die nachgestellte Zahl kennzeichnet ein bestimmtes Exemplar, wie „3“ in „Seite 3“.|A following number identifies a particular item, as in “Seite 3”.
ein-paar-det-lex|„Ein paar“ bezeichnet als gemeinsame Mengenangabe eine kleine unbestimmte Zahl.|“Ein paar” functions as a single determiner meaning a few.
hour-minute|Verbindet die Stunde mit der Minutenangabe zu einer Uhrzeit.|Combines the hour and minutes into a clock time.
minute-before-hour|Rechnet die Minuten von der folgenden vollen Stunde zurück, etwa „zehn vor acht“.|Counts minutes back from the next hour, as in “zehn vor acht”.
minute-after-hour|Zählt die Minuten seit der genannten Stunde, etwa „zehn nach acht“.|Counts minutes since the stated hour, as in “zehn nach acht”.
in-ordnung|Liest „in Ordnung“ als feste Verbindung, etwa in „Das ist in Ordnung“.|Treats “in Ordnung” as a fixed expression, as in “Das ist in Ordnung”.
degree-viel-det|„Sehr“ verstärkt die grosse Menge, etwa in „sehr viele Kinder“.|“Sehr” intensifies a large quantity, as in “sehr viele Kinder”.
degree-wenig-det|„Sehr“ betont, wie klein die Menge ist, etwa in „sehr wenig Zeit“.|“Sehr” emphasises how small the amount is, as in “sehr wenig Zeit”.
complex-nn|Zwei getrennt geschriebene Nomen bilden zusammen eine komplexe Benennung.|Two separately written nouns form a complex designation.
v1-parenthesis-nodash|Fügt einen Redebegleitsatz mit Verb am Anfang ohne Gedankenstriche ein, etwa „sagte er“.|Inserts a verb-initial reporting clause such as “sagte er” without dashes.
v1-parenthesis-dash|Bereitet einen eingeschobenen Redebegleitsatz mit Gedankenstrich vor.|Prepares a parenthetical reporting clause set off by a dash.
v1-paren-onedash|Ein einzelner Gedankenstrich trennt den verbinitialen Zusatz vom übrigen Satz.|A single dash separates the verb-initial aside from the rest of the clause.
v1-paren-twodash|Zwei Gedankenstriche umschliessen den Einschub mit Verb am Anfang.|A pair of dashes encloses the verb-initial aside.
np-nbar|Verbindet die Massangabe mit dem Gemessenen, etwa „zwei Liter“ mit „Wasser“. Die Einheit muss passen.|Combines a measure with what is measured, as in “zwei Liter Wasser”. The unit must fit.
duration-subject|Das Verb richtet sich nach der Mehrzahl der Zeiteinheiten, etwa in „Zwei Jahre Arbeit sind lang“.|The verb agrees with the plural time units in a phrase such as “two years of work”.
monetary-content|Der Betrag beziffert den Wert des folgenden Nomens, etwa „500 Euro Preisgeld“. Die Geldsumme und das Preisgeld stehen im selben Fall.|The sum specifies the value of what follows, as in “500 Euro Preisgeld” (500 euros in prize money). Both parts share case.
monetary-content-subject|Der Geldbetrag im Plural bestimmt die Verbform, etwa „500 Euro Preisgeld sind viel“.|The plural currency amount governs verb agreement, as in “500 Euro Preisgeld sind viel” (500 euros in prize money is a lot).
spatial-content|Die Länge gibt an, wie hoch, tief oder weit etwas ist. In „in zehn Metern Tiefe“ stehen Maß und Eigenschaft im Dativ.|The length tells us how high, deep or far something is. In “in zehn Metern Tiefe” (at a depth of ten metres) both parts are dative.
spatial-content-subject|Das Verb richtet sich nach den Längeneinheiten im Plural, wie in „Zwei Meter Höhe reichen“.|The verb agrees with the plural units of length, as in “Zwei Meter Höhe reichen” (a height of two metres suffices).
abstract-portion|„Stück“ beschreibt einen Anteil an etwas Abstraktem, wie in „ein Stück Freiheit“.|“Stück” expresses a share of something abstract, as in “ein Stück Freiheit” (a measure of freedom).
indefinite-quantity-mass|Das Wort „Menge“ gibt eine unbestimmte Menge eines Stoffes oder einer nicht zählbaren Größe an, etwa „eine Menge Wasser“.|“Menge” expresses an unspecified amount of a substance or other uncountable quantity, as in “eine Menge Wasser” (a lot of water).
indefinite-quantity-count|Das Nomen im Plural benennt die Dinge oder Personen nach „Menge“, wie in „eine Menge Kinder“.|The plural noun identifies the people or things quantified by “Menge”, as in “eine Menge Kinder” (a lot of children).
indefinite-quantity-subject|Das Verb im Singular richtet sich nach „Menge“, obwohl danach ein Nomen im Plural steht.|The singular verb agrees with “Menge” (quantity) even though the following noun is plural.
score-margin|Die Zahl der Punkte misst den Vorsprung, Rückstand oder Abstand.|The number of points measures a lead, deficit or gap.
score-margin-subject|Das Verb richtet sich nach „Punkte“ im Plural, obwohl „Vorsprung“ oder „Rückstand“ im Singular steht.|The verb agrees with plural “points” even though the word for the lead or deficit is singular.
duration-nbar|Die erste Gruppe gibt die Dauer des folgenden Zustands an, etwa „drei Wochen Arrest“.|The first phrase specifies how long the following state lasts, as in “drei Wochen Arrest”.
bare-pair-right|Bei „Beratung und Belieferung“ kann „Beratung“ schon allein ohne Artikel stehen. Die Verbindung erlaubt das auch für das zweite Nomen.|In “Beratung und Belieferung” (advice and delivery), the first noun can already stand alone without an article. The pairing licenses omission for the second noun too.
weekday-date-comma|„Am Mittwoch, 28. Juni“ nennt denselben Tag zweimal. Das Komma grenzt das genauere Datum vom Wochentag ab.|“Am Mittwoch, 28. Juni” names the same day twice. The comma sets the more specific date apart from the weekday.
weekday-date|In „am Mittwoch (28. Juni)“ erläutert die Klammer, welcher Mittwoch gemeint ist. Der Artikel steckt schon in „am“.|In “am Mittwoch (28. Juni)” (on Wednesday, 28 June), the date identifies the Wednesday. The article is already part of “am”.
bare-pair-plural-left|Bei „mit Freunden und Familie“ steht das erste Nomen im Plural. Durch die Verbindung kann auch „Familie“ ohne Artikel stehen. „Mit“ verlangt für beide den Dativ.|In “mit Freunden und Familie” (with friends and family), the first noun is plural. The pairing lets singular “Familie” omit its article too. “Mit” requires dative on both nouns.
bare-series|In „Hund, Katze und Maus“ gehört „Hund“ zur Gruppe „Katze und Maus“. Das Komma trennt die Glieder. Alle stehen im selben Fall und können hier ohne Artikel stehen.|In “Hund, Katze und Maus” (dog, cat and mouse), the comma adds the dog to the group of cat and mouse. The nouns share a case and can all occur without articles in this list.
bare-pair|In „Mutter und Kinder“ steht das erste Nomen im Singular und erhält durch die Verbindung die Möglichkeit, ohne Artikel zu stehen. Beide Nomen haben denselben Fall.|In “Mutter und Kinder” (mother and children), the pairing allows the first, singular noun to omit its article. Both nouns have the same case.
bare-score|In „Es steht 1:0“ besetzt der Spielstand die von „stehen“ verlangte Stelle. Er kommt hier ohne Artikel aus.|In “Es steht 1:0” (the score is one–nil), the score fills a slot required by “stehen” and needs no article.
support-wert|„Wert“ steht ohne Artikel als Teil einer festen Verbverbindung, etwa „Wert auf etwas legen“.|Articleless “Wert” forms part of a construction such as “Wert auf etwas legen”.
support-abstand|„Abstand“ bleibt in der Verbindung „Abstand von etwas nehmen“ ohne Artikel.|“Abstand” takes no article in “Abstand von etwas nehmen”.
support-bezug|„Bezug“ bildet mit „nehmen“ eine Verbindung, die auf etwas verweist.|“Bezug” combines with “nehmen” to express reference to something.
imp-h-subj|Das ausdrücklich genannte Subjekt folgt dem Imperativ, etwa „du“ in „Komm du!“.|The overt subject follows the imperative, as in “Komm du!”.
imp-subj-h|Das ausdrücklich genannte Subjekt steht vor dem Befehlsverb.|The overt subject precedes the imperative verb.
imp-filler-h|Eine Angabe wie „nun“ besetzt die Stelle vor dem Imperativ.|An expression such as “nun” occupies the position before the imperative.
imp-object-h|Verbindet ein vorangestelltes Objekt mit dem Imperativ im Singular, etwa „Das lies!“.|Links a fronted object to a singular imperative, as in “Das lies!”.
imp-object-pl-h|Verbindet ein vorangestelltes Objekt mit dem Imperativ im Plural, etwa „Das lest!“.|Links a fronted object to a plural imperative, as in “Das lest!”.
imp-comp-gap|Hält beim Imperativ eine Ergänzungsstelle für das vorangestellte Objekt frei.|Leaves a complement gap for a fronted object in an imperative.
imperative|Schliesst die Verbgruppe als selbständige Aufforderung ab.|Turns the verb phrase into a complete command.
v-fin-imperative|Verwendet eine finite Verbform für die Aufforderung und prüft die Anrede.|Uses a finite verb form for a command and checks the addressee.
coord-comp-non-v|Das Bindewort verbindet sich mit einer nichtverbalen Gruppe, etwa „und Frauen“.|The conjunction takes a nonverbal phrase, as in “und Frauen”.
coord-comp-rel|Das Bindewort leitet einen weiteren Relativsatz zum selben Bezugswort ein.|The conjunction introduces a further relative clause with the same antecedent.
coord-comp-final-subject|In „wer heute schläft und morgen arbeitet“ ist „wer“ das Subjekt beider Verben. Beide stehen am Ende ihres Satzteils.|In “wer heute schläft und morgen arbeitet”, “wer” is the subject of both verbs. Each verb comes at the end of its clause.
coord-comp-fin-subject|In „Er hat geschlafen und will gehen“ gilt „er“ auch für „will gehen“. Jedes Verb muss zum gemeinsamen Subjekt passen.|In “Er hat geschlafen und will gehen”, “er” is also the subject of “will gehen”. Both verbs must agree with that shared subject.
coord-comp-fin-open|Der rechte Satz hat ein eigenes Vorfeld. Links steht die Ergänzung des Vorfelds noch aus. Die beiden Teile müssen syntaktisch zusammenpassen.|The right clause has its own initial constituent. The left clause still needs one, so their syntactic categories must match.
coord-comp-fin-v2|„Peter kann kommen und Maria hat angerufen“ verbindet zwei vollständige Verbzweitsätze. Jeder Satz wählt sein eigenes Hilfsverb.|In “Peter kann kommen und Maria hat angerufen”, the two complete verb-second clauses choose their auxiliaries independently.
coord-comp-fin|Das Bindewort leitet einen Satz mit finitem Verb ein und übernimmt dessen Satzart.|The conjunction introduces a finite clause and preserves its clause type.
coord-comp-nonfin|Das Bindewort leitet eine Gruppe mit ungebeugtem Verb ein, etwa „und schlafen“.|The conjunction introduces a nonfinite verb phrase, as in “und schlafen”.
coord-comp-prd|Das Bindewort leitet eine weitere Eigenschaft oder Zustandsbeschreibung ein, etwa „und müde“.|The conjunction introduces another predicative expression, as in “und müde”.
vcomp-participle|Verbindet ein Partizip mit seinem verbalen Kopf und reicht noch offene Ergänzungen weiter.|Combines a participle with its verbal head and passes on its open complements.
coord|Verknüpft den ersten Ausdruck mit der bereits durch ein Bindewort eingeleiteten Fortsetzung.|Joins the first expression to a continuation already introduced by a conjunction.
binary-coord|Fasst zwei gleichrangige Teile zu einer gemeinsamen Gruppe zusammen.|Combines two equal-ranking parts into one coordinated phrase.
recursive-ev-coord|Verbindet vollständige Hauptsätze durch Komma oder Semikolon. Jeder Satz kann ein eigenes Subjekt und ein anderes Hilfsverb haben.|Joins complete main clauses with a comma or semicolon. Each clause can have its own subject and a different auxiliary.
recursive-dependent-ev-coord|Verbindet finite Verbgruppen ohne Bindewort. Offene Ergänzungen müssen zu beiden Gruppen passen.|Joins finite verb phrases without a conjunction. Any outstanding complements must be compatible with both phrases.
recursive-ev-coord-no_tense|Verbindet weitere Ereignisbeschreibungen ohne eigene finite Zeitform in einer Reihe.|Adds another event description without its own finite tense to a series.
recursive-ev-coord-none|Erweitert eine Liste von Angaben ohne Tempus. Ein einzelnes Fragewort macht daraus noch keine Fragenreihe.|Extends a list of tenseless modifiers. A single question word cannot turn the list into a series of questions.
recursive-nom-coord|Erweitert die Aufzählung nominaler Ausdrücke, etwa „Frauen, Männer und Kinder“.|Extends a list of nominal expressions, as in “Frauen, Männer und Kinder”.
eps-part_-vc|Ordnet die abgetrennte Partikel dem vorangestellten Verb zu. Ein weiterer verbaler Teil wird hier nicht erwartet.|Links the separated particle to the fronted verb without requiring another verbal complement.
focus-subordinate|Eine Fokuspartikel hebt den ganzen Nebensatz hervor. In „Nur wenn es regnet, bleibe ich hier“ schränkt „nur“ die Bedingung ein.|A focus particle highlights an entire subordinate clause. In “Nur wenn es regnet, bleibe ich hier”, “nur” restricts the condition.
indexical-focus-le|Die Partikel hebt eine Zeit- oder Ortsangabe hervor, etwa „schon“ in „schon gestern“.|The particle highlights a time or place, as “schon” does in “schon gestern”.
clause-focus-le|Die Partikel bezieht sich auf einen adverbialen Nebensatz, etwa „selbst“ in „selbst wenn es regnet“.|The particle takes an adverbial clause as its focus, like “selbst” in “selbst wenn es regnet”.
boundary-focus-le|Die Partikel stuft einen zeitlichen oder bedingten Beginn ein. In „erst als er kam“ markiert sie den späten Zeitpunkt.|The particle ranks a time or condition. In “erst als er kam” it marks the late point in time.
reason-focus-le|Die Partikel hebt einen Grund hervor, etwa „allein“ in „allein weil er müde ist“.|The particle highlights a reason, as “allein” does in “allein weil er müde ist”.
dative-inf-correlate-le|In „Ihr gelingt es, zu gewinnen“ zeigt „es“ auf den Infinitiv. „Ihr“ bezeichnet die Person, die gewinnt.|In “Ihr gelingt es, zu gewinnen”, “es” anticipates the infinitive. “Ihr” identifies the winner.
dative-inf-subject-le|In „Zu gewinnen gelingt ihr“ ist der Infinitiv das Subjekt. Der Dativ nennt die Person, die gewinnt.|In “Zu gewinnen gelingt ihr”, the infinitive is the subject. The dative names the winner.
impersonal-result-le|In „Es gelingt, die Tür zu öffnen“ bleibt offen, wer die Tür öffnet.|In “Es gelingt, die Tür zu öffnen”, the person opening the door is left implicit.
subject-control-property-le|In „Sie ist bereit, zu helfen“ ist die Person, die bereit ist, auch diejenige, die helfen soll.|In “Sie ist bereit, zu helfen”, the person who is ready is also the one expected to help.
eps-part-control|In „Er fordert sie auf, zu gehen“ gehört „auf“ zu „fordert“. Das Objekt „sie“ ist zugleich die Person, die gehen soll.|In “Er fordert sie auf, zu gehen”, “auf” belongs to “fordert”. The object “sie” also identifies the person expected to go.
eps-part-dat-content-gap|In „Mir kommt es darauf an, …“ gehört „mir“ zu „ankommen“. Diese Regel hält die Stelle für den vorangestellten Dativ frei.|In “Mir kommt es darauf an, …”, “mir” belongs to “ankommen”. The rule keeps a slot open for the fronted dative.
eps-part-dat-content|Bei „Es kommt mir darauf an, …“ schliesst „an“ das Verb ab. „Mir“ nennt die Person, „darauf“ verweist auf den Inhalt im Nachfeld.|In “Es kommt mir darauf an, …”, “an” completes the verb. “Mir” identifies the person and “darauf” points to the following clause.
eps-part-topic|Die abgetrennte Partikel gehört zum Verb. „Darüber“ kündigt das Thema an, das der folgende Nebensatz ausführt.|The separated particle belongs to the verb. “Darüber” introduces the topic specified by the following clause.
eps-part-dat-acc|Bei abgetrennter Partikel ordnet die Regel Dativ- und Akkusativobjekt ihren ursprünglichen Verbrollen zu.|With a separated particle, the rule maps the dative and accusative objects back to their original verb roles.
eps-part_+vc-0|Die abgetrennte Partikel gehört zu einem Verb, das noch eine prädikative oder verbale Ergänzung verlangt.|The separated particle belongs to a verb that also requires a predicative or verbal complement.
reorder-2-1|Vertauscht die ersten beiden Ergänzungen für den Satzbau. Ihre Rollen bleiben erhalten.|Swaps the first two complements for syntactic combination while preserving their roles.
reorder-3-1|Vertauscht die erste und dritte Ergänzung. Die mittlere behält ihre Stelle.|Exchanges the first and third complements, keeping the middle one in place.
reorder-3-2|Lässt die erste Ergänzung stehen und vertauscht die zweite mit der dritten.|Keeps the first complement in place and exchanges the second and third.
reorder-dat-acc-pp|Ordnet die Ergänzungen als Dativ, Akkusativ und anschliessende Präpositionalgruppe an.|Orders the complements as a dative, an accusative and a prepositional phrase.
q-tag-rule|Eine kurze Rückfrage wie „nicht wahr?“ folgt auf eine Aussage oder Aufforderung.|A short tag question such as “nicht wahr?” follows a statement or command.
q-tag-rule-v-fst|Eine Rückfrage schliesst sich an eine Frage mit dem Verb an erster Stelle an.|A tag question follows a verb-initial question.
q-tag-rule-non-v|Eine Äusserung ohne finites Verb erhält eine Rückfrage, etwa „Schön, oder?“.|A tag question follows an utterance without a finite verb, as in “Schön, oder?”.
q-tag-rule-coord|Die Rückfrage bezieht sich auf die gesamte Verbindung mehrerer Satzteile.|The tag question applies to the coordinated utterance as a whole.
sgf-coord|Das Subjekt des ersten Satzes wird im zweiten mitverstanden, etwa „Heute kam er und ging gleich wieder“.|The first clause supplies the understood subject of the second, as in “Heute kam er und ging gleich wieder”.
sgf-mixed|Das gemeinsame Subjekt gilt für zwei verschiedene Verbstellungen, etwa „wenn er kommt und hat Zeit“.|Two different verb orders share one subject, as in “wenn er kommt und hat Zeit”.
pvp-lrule|Bereitet eine Verbgruppe darauf vor, mit nur einem Teil ihrer Ergänzungen im Vorfeld zu stehen.|Allows a verb phrase to be fronted with only some of its complements.
vcomp-slash-intro|Öffnet eine Stelle für eine vorangestellte Verbgruppe, etwa „Gelesen“ in „Gelesen hat er das Buch“.|Leaves a gap for a fronted verb phrase, as in “Gelesen hat er das Buch”.
third-construction|Ein Teil der Infinitivgruppe steht im Mittelfeld, während der Infinitiv nach der rechten Satzklammer folgt.|Part of the infinitival phrase stays in the middle field while the infinitive follows the closing verb bracket.
eps-vcomp-slash-intro-part|Verbindet eine vorangestellte Verbgruppe mit der offenen Verbposition bei abgetrennter Partikel.|Links a fronted verb phrase to a verbal gap in a construction with a separated particle.
eps-vcomp-3rd-intro-part|Erlaubt bei abgetrennter Partikel eine auf Mittelfeld und Nachfeld verteilte Infinitivgruppe.|Allows a split infinitival complement with a separated particle and material in both middle and final fields.
letter-rule1|Gruppiert einzelne Buchstaben zu einer gemeinsamen Zeichenfolge.|Groups individual letters into a sequence.
letter-np-rule|Verwendet eine Buchstabenfolge als nominalen Ausdruck.|Uses a sequence of letters as a nominal expression.
spatial-offset|In „zwei Kilometer nördlich von Berlin“ gibt „zwei Kilometer“ an, wie weit der Ort in der genannten Richtung von Berlin entfernt ist.|In “zwei Kilometer nördlich von Berlin”, “zwei Kilometer” measures how far the place lies north of Berlin.
distance-before-pp|„Zwei Tage vor der Wahl“ rechnet vom Wahltag zwei Tage zurück. „Vor“ fordert hier den Dativ.|“Zwei Tage vor der Wahl” counts back two days from the election. “Vor” here requires the dative.
distance-before-landmark|In „zehn Minuten vor Mitternacht“ dient Mitternacht als fester Zeitpunkt. Die Minuten messen den Abstand dazu.|In “zehn Minuten vor Mitternacht”, midnight is a fixed point in time. The minutes measure the distance to it.
distance-after-pp|„Eine Stunde nach dem Spiel“ zählt vom Spiel aus eine Stunde weiter. Das sagt nichts über die Dauer des Spiels.|“Eine Stunde nach dem Spiel” counts one hour forward from the game. It says nothing about the duration of the game.
distance-later|In „zwei Stunden später“ messen die zwei Stunden den Abstand zu einem früheren Zeitpunkt. Das Ereignis selbst kann ganz kurz sein.|In “zwei Stunden später” (two hours later), the two hours measure the distance from an earlier time. The event itself can be very brief.
distance-earlier|In „einen Tag früher“ liegt das Ereignis einen Tag vor dem Zeitpunkt, den man zum Vergleich heranzieht.|In “einen Tag früher” (one day earlier), the event occurs a day before the reference time.
distance-before|„Drei Tage zuvor“ blickt von einem bereits genannten Zeitpunkt aus drei Tage zurück. Die ganze Zeitangabe kann am Satzanfang stehen.|“Drei Tage zuvor” (three days previously) counts back three days from a time already mentioned. The whole phrase can begin the sentence.
distance-prior|„Eine Stunde vorher“ gibt den Abstand zum nächsten Bezugspunkt an. Die Stunde wird rückwärts gezählt.|“Eine Stunde vorher” (an hour beforehand) gives the distance to a reference point. The hour is counted backwards.
distance-after|„Eine Woche nachher“ zählt vom Bezugspunkt aus eine Woche vorwärts. Das Ereignis beginnt oder geschieht dann.|“Eine Woche nachher” (one week afterwards) counts forward one week from the reference time. That is when the event occurs.
distance-anterior|„Kurz davor“ kann auch ein genaues Maß erhalten. In „eine Minute davor“ verweist „davor“ auf den Bezugspunkt und die Minute gibt den Abstand an.|In “eine Minute davor” (a minute before that), “davor” points to the reference time and the minute gives the distance.
distance-posterior|„Danach“ verweist auf ein anderes Ereignis. „Zwei Tage danach“ sagt, wie viel Zeit seit diesem Ereignis verstrichen ist.|“Danach” refers to another event. “Zwei Tage danach” (two days after that) specifies how much time has passed since it.
plural-article-attributive|Bei „die Lehrer und jungen Frauen“ gilt der Artikel auch für „jungen Frauen“. Die Endung von „jungen“ zeigt das an.|In “die Lehrer und jungen Frauen”, the ending on “jungen” shows that the article applies to the second group as well.
plural-article-substantive|In „die Lehrer und Studierenden“ bezeichnet das Partizip „Studierenden“ selbst eine Gruppe. Der Artikel „die“ gilt auch für sie.|In “die Lehrer und Studierenden”, the participle “Studierenden” names a group in its own right. The article “die” applies to that group too.
shared-article-pair|In „am Nachmittag und Abend“ gilt derselbe Artikel für beide Zeitangaben. Der Nachmittag und der Abend bleiben zwei verschiedene Zeiträume.|In “am Nachmittag und Abend”, the same article applies to both time expressions. The afternoon and the evening remain two separate periods.
shared-dem-prep|„Im“ enthält „dem“. Sowohl „dem Garten“ als auch „dem Haus“ passen dazu. Die beiden Nomen dürfen deshalb ihren Artikel teilen.|“Im” includes “dem”. Both “dem Garten” and “dem Haus” fit, so the two nouns can share the article.
shared-der-prep|In „zur Arbeit und Schule“ gehört das „der“ aus „zur“ zu zwei weiblichen Nomen im Dativ.|In “zur Arbeit und Schule”, the article “der” in “zur” applies to two feminine nouns in the dative.
shared-das-prep|„Ins“ enthält „das“. In „ins Bad und Schlafzimmer“ stehen beide Nomen im Akkusativ und beide brauchen „das“.|“Ins” includes “das”. In “ins Bad und Schlafzimmer”, both nouns are accusative and both require “das”.
serial-apposition|„Nummer zwei“ kennzeichnet in „vor dem Haus Nummer zwei“ das Haus. Der Fall ist an „dem Haus“ zu sehen, die Kennzeichnung bleibt unverändert.|In “vor dem Haus Nummer zwei”, “Nummer zwei” identifies the house. “Dem Haus” carries the case marking while the label keeps its citation form.
nx-person-inclusive|„Helfer:innen“ und „Helfer*innen“ bezeichnen mehrere Menschen verschiedener oder nicht festgelegter Geschlechter. Der Doppelpunkt oder Stern ist hier Teil der Wortschreibung. Diese Schreibweise gehört nicht zum Kernbestand der amtlichen Rechtschreibung.|“Helfer:innen” and “Helfer*innen” refer to multiple people without restricting their gender. The colon or asterisk is internal to the word. This spelling falls outside standard official German orthography.
participle-insert|In „Peter, in Berlin geboren, kommt“ nennt der Einschub eine Eigenschaft Peters. Das Partizip bezieht sich auf die Person vor dem ersten Komma.|In “Peter, in Berlin geboren, kommt” the inserted phrase tells us where Peter was born. The participle refers to the person before the first comma.
participle-insert_infl_rule|In „Peter, in Berlin geboren, kommt“ schließt das Komma den Einschub ab. „Geboren“ braucht hier keine Adjektivendung wie in „der geborene Berliner“.|In “Peter, in Berlin geboren, kommt” the comma closes the inserted phrase. “Geboren” has no adjective ending here, unlike “geborene” in “der geborene Berliner”.
nominal-topic|In „das Thema Bildung“ nennt „Bildung“ den Inhalt. „Thema“ bestimmt den Fall und die Übereinstimmung mit dem Verb.|In “das Thema Bildung”, “Bildung” names the subject matter. “Thema” determines case and agreement with the verb.
league-name|In „Zweitligist Hansa Rostock“ bezeichnet „Zweitligist“ die Spielklasse desselben Vereins. Der Vereinsname kann ohne Artikel stehen.|In “Zweitligist Hansa Rostock”, “Zweitligist” identifies the division of the named club. Its name can occur without an article.
enge-apposition-rule|Zwei eng verbundene Bezeichnungen benennen dieselbe Person oder Sache, ohne trennendes Komma.|Two adjacent descriptions identify the same referent without a separating comma.
appos-twodash|Ein Paar Gedankenstriche grenzt die erklärende Beifügung auf beiden Seiten ab.|Two dashes mark both boundaries of an explanatory apposition.
appos-onedash|Ein Gedankenstrich leitet die nachgetragene Bezeichnung ein.|One dash introduces a supplementary designation.
complex-ne|Verbindet mehrere Namensteile zu einem einzigen Eigennamen.|Combines name components into a single proper name.
quoted-constituent|Fasst den Inhalt zwischen zwei zusammengehörigen Anführungszeichen als zitierten Ausdruck auf.|Treats the material between matching quotation marks as one quoted constituent.
quoted-before-punct|Das Satzzeichen nach dem schliessenden Anführungszeichen gehört zum äusseren Satz.|Punctuation following the closing quotation mark belongs to the enclosing sentence.
speech-opening-edge|Hier beginnt ein Zitat. Der Satz ist vollständig, das schliessende Anführungszeichen kann erst in einem späteren Satz stehen.|A quotation starts here. This sentence is complete and the closing quotation mark may come in a later sentence.
speech-closing-edge|Hier endet ein Zitat, das schon vor diesem Satz begonnen haben kann. Das Schlusszeichen des Satzes steht noch im Zitat.|A quotation that may have started in an earlier sentence ends here. The final punctuation belongs inside the quotation.
continued-speech-marker|Der Doppelpunkt leitet eine wörtliche Äusserung ein. Das Zitat kann sich über weitere Sätze erstrecken.|The colon introduces direct speech. The quotation may continue across further sentences.
continued-quoted-statement|Der letzte Aussagesatz eines längeren Zitats steht vor dem Begleitsatz. Vor dem schliessenden Anführungszeichen entfällt der Punkt.|The last statement of a longer quotation precedes its reporting clause. The final period is omitted before the closing quotation mark.
continued-quoted-coordination|Das Zitat endet mit verbundenen Sätzen. Der Begleitsatz bezieht sich auf ihre gemeinsame Aussage.|The quotation ends in coordinated clauses. The reporting clause refers to their combined content.
continued-quoted-presentation|Der letzte Satz des Zitats beginnt mit einem platzhaltenden „es“. Nach dem Zitat folgt der Begleitsatz.|The final sentence of the quotation begins with placeholder “es”. The reporting clause follows the quotation.
continued-quoted-question|Ein längeres Zitat endet mit einer Frage. Ihr Fragezeichen bleibt im Zitat, das Komma leitet zum Begleitsatz über.|A longer quotation ends in a question. Its question mark stays inside the quotation and the comma introduces the reporting clause.
continued-quoted-command|Am Ende des Zitats steht eine Aufforderung. Ihr Ausrufezeichen bleibt vor dem schliessenden Anführungszeichen erhalten.|The quotation ends in a command. Its exclamation mark remains before the closing quotation mark.
quoted-sentence|Liest das Zitat als vollständigen Satz und berücksichtigt sein eigenes Schlusszeichen.|Reads the quotation as a complete clause with its own final punctuation.
direct-speech|Bindet eine wörtlich wiedergegebene Aussage an das Verb des Sagens.|Attaches a directly quoted statement to the reporting verb.
direct-question|Die wörtliche Frage ist Inhalt des Sagens und behält ihren Fragecharakter.|The quoted question is the content of the report and retains its question force.
so-attribution|„So“ leitet die Quellenangabe mit vorangestelltem Verb ein, etwa „so erklärte er“.|“So” introduces the source with the verb first, as in “so erklärte er”.
reduced-attribution|„Wie berichtet“ nennt die Quelle in Kurzform. Das Partizip lässt offen, wer berichtet hat. Sein Inhalt ist die folgende Aussage.|“Wie berichtet” introduces a shortened attribution. The participle leaves the speaker implicit. The following statement gives the content.
short-condition|In „Wenn nötig, kommt er“ steht „wenn nötig“ für eine Bedingung ohne ausgesprochenes Subjekt und Verb. Das Komma kann hier entfallen.|In “Wenn nötig, kommt er”, the condition has no overt subject or verb. The comma is optional here.
basis-postposition-le|In „meiner Meinung nach“ steht „nach“ hinter dem Dativ. Die Wortgruppe nennt den Maßstab für die Aussage.|In “meiner Meinung nach”, “nach” follows the dative. The phrase gives the basis for the statement.
fronted-attribution|Eine Quellenangabe im Vorfeld nennt, wer die anschließende Aussage macht. Dahinter folgt nach dem Komma das finite Verb des Hauptsatzes.|A fronted source clause identifies who makes the following statement. The main clause starts with its finite verb after the comma.
wie-attribution|„Wie“ leitet eine Quellenangabe mit Verb am Ende ein, etwa „wie sie sagte“.|“Wie” introduces a verb-final attribution, as in “wie sie sagte”.
nominal-attribution|Eine Nominalgruppe nennt die Quelle der Aussage, etwa „so der Sprecher“.|A noun phrase identifies the source of the statement, as in “so der Sprecher”.
parenthetical-clause|Ein vollständiger Satz in Klammern bildet einen eigenen Einschub mit Schlusszeichen.|A complete sentence in parentheses forms an aside with its own final punctuation.
medial-parenthetical-clause|Der eingeklammerte Satz unterbricht einen anderen Satz, der nach der Klammer weitergeht.|A parenthetical clause interrupts a sentence that continues after the closing parenthesis.
announcement_rel|Der erste Satz kündigt an, worauf der zweite näher eingeht.|The first clause introduces what the second clause elaborates on.
colon-coordinated-statement|Nach dem Doppelpunkt bilden mehrere verbundene Aussagen den gemeinsamen Inhalt der Ankündigung.|Several linked statements after the colon supply the content of the announcement together.
quoted-coordinated-statement|Die verbundenen Aussagen stehen im selben Zitat und gehören gemeinsam zur Redewiedergabe.|The linked statements are inside one quotation and together form the reported message.
coordinated-clause-proj|In „Er glaubt, sie kommt und er geht“ können beide verbundenen Aussagen gemeinsam den Inhalt des Glaubens bilden.|In “Er glaubt, sie kommt und er geht”, both coordinated statements can jointly express the content of the belief.
clause-proj|In „Er glaubt, sie kommt“ nennt der zweite Satz den Inhalt des Glaubens. Auch ohne „dass“ ist er vom ersten Verb abhängig.|In “Er glaubt, sie kommt”, the second clause states what he believes. It depends on the first verb even without “dass”.
clause-announcement|Der Satz vor dem Doppelpunkt ist bereits vollständig. Darauf folgt eine Aussage, Frage oder Aufforderung, auch als Zitat.|The clause before the colon is complete. A separate statement or question follows, sometimes as a quotation.
prepositional-frame|„In Berlin“ in „In Berlin: Wer gewinnt?“ nennt den Rahmen für die folgende Frage. Die Präposition bestimmt den Kasus in der Ortsangabe.|In “In Berlin: Wer gewinnt?”, the opening phrase sets the scene for the question. The preposition controls the case inside that phrase.
specified-amount|Die Zahl und die Einheit brauchen hier noch einen Begleiter, etwa „die“ in „die fünf Euro“ oder „genannter“ in „statt genannter fünf Euro“.|The amount still needs a determiner or inflected modifier, as in “die fünf Euro” or “statt genannter fünf Euro”.
initial-quoted-statement|Die wörtliche Aussage steht vor dem Begleitsatz. Ihr Schlusspunkt entfällt vor dem schliessenden Anführungszeichen.|The quoted statement precedes the reporting clause. Its final period is omitted before the closing quotation mark.
initial-quoted-coordination|Mehrere verbundene Sätze im Zitat bilden zusammen den Inhalt der nachfolgenden Redewiedergabe.|Several coordinated clauses in the quotation jointly supply the content of the following report.
initial-quoted-presentation|Die Rede beginnt mit einem platzhaltenden „es“, etwa in „Es folgen drei Beiträge“, sagt er.|The quotation starts with a placeholder “es”, as in “Es folgen drei Beiträge”, sagt er.
initial-quoted-question|In „Wer kommt?“, fragt er gehört das Fragezeichen zur Frage und das Komma zum folgenden Begleitsatz.|In “Wer kommt?”, fragt er the question mark belongs to the quoted question and the comma introduces the reporting clause.
initial-quoted-command|Die zitierte Aufforderung behält das Ausrufezeichen. Das Verb im Begleitsatz muss eine Aufforderung als Inhalt zulassen.|A quoted command keeps its exclamation mark. The reporting verb has to allow a command as its message.
reporting-clause-after-question|Das Verb nach der Frage nennt die Person, die fragt. Die zitierte Frage gibt den Inhalt ihrer Frage an.|The verb after the quoted question identifies who is asking. The question supplies the content of that verb.
coordinated-antecedent-relative|In „der Mann und sein Sohn, die dort wohnen“ bezieht sich der Relativsatz im Plural auf beide zusammen.|In “der Mann und sein Sohn, die dort wohnen”, the plural relative clause refers to the man and his son together.
reporting-clause-after-quote|Der Begleitsatz nennt die Quelle der vorangestellten Rede. Das Zitat besetzt die Inhaltsstelle des Verbs.|The following clause identifies the speaker. The quotation supplies the content argument of the reporting verb.
title-and-subtitle|Der Gedankenstrich verbindet zwei vollständige Nominalgruppen zu einem Titel mit Untertitel.|A dash joins two complete noun phrases into a title with a subtitle.
subtitled-work|Der Titel mit Untertitel benennt das Werk. Für Kasus und Kongruenz im Satz ist die Werkbezeichnung massgeblich.|The title and subtitle identify the work. The noun denoting the work controls case and agreement in the sentence.
subtitle_rel|Der zweite Teil nach dem Gedankenstrich ist der Untertitel des ersten.|The part after the dash is the subtitle of the first part.
cited-nominal|Ein Werktitel darf seinen Artikel weglassen. In „der Roman »Kleiner Mann«“ steht der Titel in der Zitierform. Das Adjektiv trägt die starke Endung.|A title may omit its article. In “der Roman »Kleiner Mann«”, the title has citation case and the adjective takes the strong ending.
nominal-work-title|In „den Film »Die Vögel«“ bleibt der Titel unverändert. Nur „den Film“ steht im Akkusativ.|In “den Film »Die Vögel«”, the title keeps its original form. Only “den Film” takes accusative case.
quoted-title|Die Wörter zwischen den Anführungszeichen bilden gemeinsam einen Titel.|The words inside quotation marks form a title.
title-apposition|Ein zitierter Titel benennt das vorangehende Werk genauer, etwa „der Roman »Effi Briest«“.|A quoted title identifies the preceding work, as in “der Roman »Effi Briest«”.
interrupted-report|Ein Redebegleitsatz unterbricht das Zitat. Die beiden zitierten Teile gehören zusammen.|A reporting clause interrupts a quotation. The two quoted segments belong together.
dash-clause|Fasst den Satz zwischen Gedankenstrichen als eigenständigen Einschub auf.|Treats the clause between dashes as a separate aside.
dash-parenthesis|Fügt den mit Gedankenstrichen markierten Einschub an seinen Bezugsausdruck an.|Attaches the dash-delimited aside to its host expression.
colon-adjective-list|Nach dem Doppelpunkt folgt eine Liste von Eigenschaften als Nachtrag zum Satz.|A list of properties follows the colon as a supplement to the clause.
quoted-compound|In „‚Tatort‘-Zuschauer“ benennt das Zitat, worauf sich „Zuschauer“ bezieht. Der Teil nach dem Bindestrich bestimmt Genus, Zahl und Fall.|In “‚Tatort‘-Zuschauer”, the quotation names what the viewers watch. The noun after the hyphen supplies gender, number and case.
als-predicative-adjective|In „Der Sieg gilt als sicher“ nennt „sicher“ eine Eigenschaft des Sieges. In „Sie betrachtet ihn als klug“ und „Sie hält ihn für klug“ bezieht sich „klug“ auf das Objekt „ihn“.|In “Der Sieg gilt als sicher”, “sicher” describes the victory. In “Sie betrachtet ihn als klug” and “Sie hält ihn für klug”, “klug” describes the object “ihn”.
detached-connector|In „Aber: Peter schläft.“ verbindet „aber“ den folgenden Satz mit dem zuvor Gesagten. Der Doppelpunkt hebt den Gegensatz hervor. Der ganze Satz folgt erst danach.|In “Aber: Peter schläft.”, “aber” connects the following clause to earlier discourse. The colon highlights the contrast. A complete clause follows.
detached-evaluation|In „Wichtig: Peter schläft.“ bewertet „wichtig“ den ganzen Sachverhalt, dass Peter schläft. Die Bewertung kommt ohne ein ausgesprochenes „ist“ aus.|In “Wichtig: Peter schläft.”, “wichtig” evaluates the entire fact that Peter is asleep. No overt “ist” is needed.
scopal-preface|In „Übrigens: Peter schläft.“ kennzeichnet „übrigens“ die ganze folgende Aussage als zusätzliche Mitteilung.|In “Übrigens: Peter schläft.”, “übrigens” presents the entire following statement as an aside.
linking-preface|In „Trotzdem: Peter schläft.“ bezieht sich „trotzdem“ auf das Schlafen. Es geschieht entgegen einer zuvor geweckten Erwartung.|In “Trotzdem: Peter schläft.”, “trotzdem” links the sleeping event to an earlier expectation that it contradicts.
property-remnant|„und Maria schön“ enthält schon das zweite Subjekt und die dazugehörige Eigenschaft. Die Form von „sein“ ergibt sich aus dem ersten Teilsatz.|“und Maria schön” supplies the second subject and its property. The first clause provides the missing form of “sein”.
recurring-day-part|Macht aus „jeden Morgen“ eine wiederkehrende Zeitangabe. Der Akkusativ bezeichnet hier kein Objekt.|Turns “jeden Morgen” into a recurring time expression. The accusative here does not mark an object.
property-comma|Nach dem Komma in „Peter ist klug, Maria schön“ bilden „Maria“ und „schön“ das zweite Paar. Maria ist die Person, der die Eigenschaft zugesprochen wird.|After the comma in “Peter ist klug, Maria schön”, “Maria” and “schön” form the second pair. Maria is the person described as beautiful.
property-pair|In „klug und Maria schön“ wartet das erste Adjektiv „klug“ noch auf sein eigenes Subjekt. Die Aussage über Maria ist schon vollständig.|In “clever and Maria beautiful”, the first adjective “clever” still needs its subject. What is said about Maria is already specified.
passive-remnant|In „und der Film verkauft“ nennt der zweite Teil ein eigenes Subjekt. Der Film wird verkauft, obwohl „wurde“ nur im ersten Teil steht.|In “und der Film verkauft”, the second part supplies its own subject. The film was sold even though the auxiliary appears only in the first clause.
passive-comma|Das Komma in „Das Buch wurde gelesen, der Film verkauft“ trennt zwei Passivaussagen. „Der Film“ gehört zu „verkauft“.|The comma in “Das Buch wurde gelesen, der Film verkauft” separates two passive clauses. The film is the thing sold.
passive-pair|„Gelesen“ und „verkauft“ beschreiben zwei verschiedene Vorgänge. Das zweite Partizip ist schon mit seinem eigenen Subjekt verbunden.|“Gelesen” and “verkauft” describe different events. The second participle already has its own subject.
gapping-passive|Das ausgesprochene „wurde“ legt die Zeit und das Vorgangspassiv beider Aussagen fest. Seine Form richtet sich nach dem ersten Subjekt.|The overt “wurde” sets tense and eventive passive voice for both clauses. Its form agrees with the first subject.
coord-passives|Im Satz „Das Buch wurde gelesen und der Film verkauft“ ist das Buch das Gelesene und der Film das Verkaufte. Wer liest oder verkauft, bleibt jeweils offen.|In “Das Buch wurde gelesen und der Film verkauft”, the book is read and the film sold. Who read it and who sold it are independently unspecified.
identity-remnant|Nach „und“ oder „oder“ steht neben dem zweiten Subjekt ein Prädikatsnomen. In „und Maria Lehrerin“ bezeichnet es Marias Beruf.|After “and” or “or”, a predicate noun accompanies the second subject. In “and Maria a teacher” it names Maria’s occupation.
identity-comma|In „Peter ist Arzt, Maria Lehrerin“ markiert das Komma den Beginn der zweiten Aussage. Die beiden Nomen danach stehen im Nominativ.|In “Peter ist Arzt, Maria Lehrerin” the comma marks the start of the second statement. Both nouns following it are nominative.
identity-pair|„Arzt“ in „Peter ist Arzt, Maria Lehrerin“ ist die Berufsangabe zum ersten Subjekt. Der folgende Satzteil enthält seine eigene Beschreibung.|In “Peter is a doctor, Maria a teacher”, “a doctor” describes the first subject. The next clause supplies a separate description.
gapping-identity|Das ausgesprochene „war“ in „Peter war Arzt, Maria Lehrerin“ verbindet Peter mit seinem Beruf. Die Vergangenheit gilt für beide Aussagen.|The overt “was” in “Peter was a doctor, Maria a teacher” links Peter to his job. Both statements refer to the past.
coord-identities|Die zweite Aussage braucht eine eigene Verbindung zwischen den beiden Nominalgruppen. Aus „Maria Lehrerin“ ergibt sich so „Maria ist Lehrerin“, wenn der erste Satz in der Gegenwart steht.|The second clause needs its own link between two noun phrases. If the first clause is present tense, “Maria a teacher” means “Maria is a teacher”.
gapping-copula|In „Peter war klug, Maria schön“ liefert „war“ die Vergangenheit für beide Satzteile. Im zweiten Teil kann das Verb deshalb unausgesprochen bleiben.|In “Peter war klug, Maria schön”, “war” supplies past tense for both clauses. The second clause can leave the verb unspoken.
coord-properties|„Peter ist klug, Maria schön“ verbindet zwei Aussagen. Peter ist klug und Maria ist schön. Jede Eigenschaft hat ihr eigenes Subjekt.|“Peter ist klug, Maria schön” combines two statements. Peter is clever and Maria is beautiful. Each property has its own subject.
postinitial-connector|In „Peter hingegen schläft“ stellt „hingegen“ Peter einer anderen Person gegenüber. Der Konnektor steht direkt nach dem ersten Satzglied und setzt die Aussage in Kontrast zum vorher Gesagten.|In “Peter hingegen schläft”, “hingegen” contrasts Peter with someone else. The connector follows the first constituent and contrasts the statement with what came before.
postfield-clock|Bei „Er glich aus (51.).“ steht die Spielminute hinter dem zweiten Verbteil. Die Klammerangabe datiert den Ausgleich, der letzte Punkt schließt den Satz.|In “Er glich aus (51.).”, the minute of play follows the separated verb particle. The parentheses give the time of the equalizer. The final period ends the sentence.
wire-marker|Die Klammer nennt die Quelle einer Meldung. Hinter dem Schrägstrich kann ein Landesdienst stehen, etwa „bb“ für Berlin und Brandenburg. Der Strich danach kündigt den Nachrichtentext an.|The parentheses identify a news source. A suffix such as “bb” for Berlin and Brandenburg can identify a regional desk. The dash introduces the report.
agency-dateline|In „Berlin (dpa) – …“ nennt Berlin den Berichtsort und dpa die Quelle. Wo das Ereignis stattfand, kann im folgenden Satz stehen.|In “Berlin (dpa) – …”, Berlin is the dateline and dpa is the source. The following sentence may give a different location for the event.
news-dateline|Die Ortsangabe vor dem Gedankenstrich nennt den Berichtsort der Meldung. Das Geschehen kann sich an einem anderen Ort abspielen.|The place before the dash is the dateline of the report. The reported event can take place elsewhere.
nominal-topic-frame|Die Nominalgruppe vor dem Doppelpunkt nennt das Thema. Danach folgt ein selbstständiger Satz, der auch eine Frage sein kann.|The noun phrase before the colon sets the topic. A complete statement or question follows.
bare-topic-frame|In „Wahl: Wer gewinnt?“ darf „Wahl“ als Überschrift ohne Artikel stehen. Die Frage ist für sich vollständig.|In “Wahl: Wer gewinnt?” (Election: Who will win?), the heading can omit its article. The question is complete on its own.
colon-directive|Nach dem Doppelpunkt folgt eine Aufforderung mit einem Verb im Imperativ. „Geh!“ behält seine Befehlsform auch in „Sie sagt: Geh!“|A command follows the colon. The verb in “Go!” keeps its imperative form in “She says: Go!”
quoted-directive|Die Anführungszeichen geben eine Aufforderung wörtlich wieder. Ihr Satzzeichen gehört zum Zitat.|The quotation marks reproduce a command verbatim. Its final punctuation belongs to the quotation.
colon-presentative|Im Satz nach dem Doppelpunkt besetzt „es“ die erste Stelle. In „Es folgen Titel“ bestimmt „Titel“ die Verbform.|In the clause after the colon, “es” fills the first position. In “Es folgen Titel”, the subject “Titel” determines verb agreement.
quoted-presentative|Das Zitat beginnt mit einem Platzhalter. In „Es folgen Titel“ verweist „es“ auf keinen Gegenstand.|The quotation begins with a placeholder. In “Es folgen Titel”, “es” does not refer to an object.
colon-statement|Die Aussage nach dem Doppelpunkt nennt den Inhalt des einleitenden Verbs.|The statement after the colon supplies the content of the introductory verb.
colon-question|Die Frage nach dem Doppelpunkt ergänzt das einleitende Verb und behält ihr Fragezeichen.|The question after the colon complements the introductory verb and retains its question mark.
als-setting-participle|In „schneller als erwartet“ vergleicht man das tatsächliche Tempo mit dem erwarteten. Wer die Erwartung hatte, bleibt offen.|In “schneller als erwartet”, the actual speed is compared with the expected speed. The person who had the expectation is left implicit.
als-setting-period|Bei „schneller als letzten Monat“ liefert „letzten Monat“ den Zeitpunkt, für den das frühere Tempo gilt.|In “schneller als letzten Monat”, the time expression specifies the period whose speed is used for comparison.
als-setting-pp|In „höher als vor zwei Jahren“ bezeichnet die Zeitangabe die Vergleichssituation. Die Präposition „vor“ verlangt hier den Dativ.|In “höher als vor zwei Jahren”, the time phrase describes the comparison situation. The preposition “vor” requires the dative here.
als-setting|„Als“ verbindet den Vergleich mit einer Zeit oder einem Ort, etwa „als gestern“ oder „als hier“.|“Als” introduces a time or place for the comparison, as in “als gestern” or “als hier”.
comparative-setting|Die gesteigerte Form vergleicht zwei Situationen. In „läuft schneller als gestern“ bezieht sich „gestern“ auf den früheren Lauf.|The comparative contrasts two situations. In “läuft schneller als gestern”, “gestern” describes the earlier run.
more-setting|„Mehr“ vergleicht den Umfang einer Handlung mit dem bei anderer Gelegenheit, etwa „liest mehr als früher“.|“Mehr” compares how much someone does across situations, as in “liest mehr als früher”.
less-setting|„Weniger“ bezeichnet einen geringeren Umfang als zu einer anderen Zeit oder an einem anderen Ort.|“Weniger” indicates a smaller amount than at another time or place.
more-subject|In „liest mehr als ich“ bezeichnet der Nominativ nach „als“ die Person, mit deren Lesemenge verglichen wird.|In “liest mehr als ich”, the nominative following “als” identifies the person who reads less.
less-subject|In „liest weniger als ich“ gibt „ich“ an, wer im Vergleich mehr liest.|In “liest weniger als ich”, the pronoun “ich” identifies the person who reads more.
comparative-standard|„Als“ leitet die Vergleichsgrösse ein, etwa „der Mann“ in „schneller als der Mann“.|“Als” introduces the standard of comparison, as in “schneller als der Mann”.
remnant-aux|Im zweiten Satzteil ist das Hilfsverb ausgesprochen. Das Vollverb kann für beide Teile gelten.|The second clause has an overt auxiliary. Both clauses can share the main verb.
remnant-pair|Ordnet dem zweiten Subjekt sein Objekt zu, etwa „Maria Wein“ in „Peter trinkt Bier und Maria Wein“.|Pairs the second subject with its object, as in “Maria Wein” in “Peter trinkt Bier und Maria Wein”.
remnant-aux-pair|Ergänzt das zweite Subjekt und Hilfsverb um das zugehörige Objekt.|Adds the object belonging to the second subject and its overt auxiliary.
gapping-perfect|Das Partizip steht im ersten Teil und wird im zweiten mitverstanden, wie in „Er hat Bier getrunken und sie Wein“.|The first clause supplies the participle understood in the second, as in “Er hat Bier getrunken und sie Wein”.
right-node-sharing|Ein einziges Partizip am rechten Rand gehört zu beiden Teilen, wie „getrunken“ in „Er hat Bier und sie Wein getrunken“.|A single final participle serves both clauses, as in “Er hat Bier und sie Wein getrunken”.
gap-objects|Nimmt das erste Objekt zu dem bereits erkannten zweiten Paar aus Subjekt und Objekt hinzu.|Adds the first object to the already identified second subject and object pair.
perfect-objects|Verbindet das erste Objekt mit der Perfektkonstruktion, in der beide Teile dasselbe Partizip verwenden.|Links the first object to the perfect construction where both parts use the same participle.
gapping-finite|Das gebeugte Vollverb aus dem ersten Teil liefert die fehlende Handlung im zweiten Teil.|The finite main verb of the first clause supplies the missing action in the second.
parallel-perfect|Das erste Hilfsverb stellt die Perfektform für die parallelen Aussagen bereit.|The first auxiliary supplies the perfect construction for the parallel clauses.
coord-ellipsis|Schliesst die Koordination ab. Jedes Subjekt erhält sein eigenes Objekt und eine eigene Handlung.|Completes the coordination, pairing each subject with its own object and event.
sharing-verb|Das zweite Verb stellt eine Objektstelle für das gemeinsam verwendete Objekt bereit.|The second verb makes an object position available for the shared object.
sharing-object|Verknüpft das nur einmal genannte Objekt mit der Objektstelle des zweiten Verbs.|Links the single overt object to the second verb’s object slot.
sharing-left|Prüft, ob das erste Verb dasselbe Objekt wie das zweite zulässt.|Checks whether the first verb can take the same object as the second.
coord-shared-object|Beide Verben beziehen sich auf denselben ausdrücklich genannten Gegenstand.|Both verbs refer to the same overt object.
gapping-final|Im Nebensatz steht das Verb am Ende des ersten Teils und wird für den zweiten ergänzt.|In a subordinate clause the verb ends the first part and is understood in the second.
sharing-final|Das Verb ganz am Ende gehört zu beiden Teilen und muss zu beiden Subjekten passen.|The final verb serves both parts and must agree with both subjects.
final-objects|Die beiden Objekte werden ihren jeweiligen Subjekten im Satz mit Verbendstellung zugeordnet.|Pairs each object with the corresponding subject in a verb-final construction.
coord-final-gap|Vervollständigt den Nebensatz mit zwei Aussagen und nur einem ausgesprochenen finiten Verb.|Completes a subordinate clause with two predications and a single overt finite verb.
object-pair|Im zweiten Teil steht das Objekt vor dem Subjekt. Der Kasus hilft, die beiden Rollen zu unterscheiden.|The second object precedes its subject. Case helps distinguish the two roles.
inverse-subjects|Ordnet die beiden Subjekte ihren Objekten zu, wenn das erste Objekt vorangestellt ist.|Matches the two subjects to their objects when the first object is fronted.
inverse-finite|Das finite Verb steht nach dem vorangestellten Objekt und gilt auch für den zweiten Teil.|The finite verb follows the fronted object and also serves the second clause.
coord-fronted-gap|Schliesst die beiden Aussagen mit vorangestelltem Objekt und ausgespartem zweitem Verb zusammen.|Completes the coordination with a fronted object and an omitted second verb.
split-subject|Der zweite Teil des geteilten Ausdrucks ergänzt das vorangestellte Subjekt.|The later part of the split expression extends the initial subject.
split-object|Ein nachgestelltes Glied ergänzt das weiter vorne stehende Objekt.|A later conjunct extends an object that occurred earlier.
split-weder|„Weder“ eröffnet eine verneinte Reihung. Die Fortsetzung erwartet „noch“.|“Weder” opens a negative coordination that expects “noch”.
split-sowohl|„Sowohl“ eröffnet eine Reihung. Die Fortsetzung wird mit „als auch“ eingeleitet.|“Sowohl” opens a coordination continued by “als auch”.
split-marker|Prüft den zweiten Teil des paarigen Bindeworts gegen den ersten.|Checks the second half of a paired conjunction against its opening half.
split-pair|Verbindet den ersten Ausdruck mit dem nachgestellten zweiten Glied über die dazwischenliegende Verbgruppe hinweg.|Links the first phrase to a later conjunct across the intervening verb group.
coord-correlative|Schliesst eine Verbindung mit passendem Bindewortpaar wie „weder … noch“ ab.|Completes a coordination with a matching pair such as “weder … noch”.
recipient-right|Ordnet dem zweiten Vorgang den Empfänger im Dativ zu.|Assigns the dative recipient to the second event.
theme-right|Ordnet dem zweiten Vorgang das übertragene Objekt zu.|Assigns the transferred object to the second event.
theme-left|Verbindet den ersten Vorgang mit dem ersten übertragenen Gegenstand.|Links the first event to the first transferred item.
recipient-left|Verbindet den ersten Vorgang mit dem zugehörigen Empfänger.|Links the first event to its own recipient.
gapping-transfer|Das Verb des Gebens steht nur im ersten Hauptsatz. Beide Teile haben eigene Empfänger und Gegenstände.|The transfer verb occurs only in the first main clause. Both parts have their own recipients and objects.
theme-first|Ordnet das zuerst genannte übertragene Objekt der ersten Aussage zu.|Assigns the first mentioned transferred object to the first predication.
gapping-three-final|Ein einziges Verb in Endstellung versorgt zwei Gruppen aus Subjekt, Empfänger und Gegenstand.|A single verb in final position supplies two sets of subject, recipient and object.
final-recipient|Ergänzt den Empfänger des ersten Vorgangs bei Verbendstellung.|Adds the first event’s recipient in a verb-final clause.
shared-three-final|Das Schlussverb bezieht sich auf zwei Gebevorgänge mit einem gemeinsamen Gegenstand.|The final verb applies to two transfers of one shared item.
before-dative|Ergänzt vor dem gemeinsamen Schlussverb die Dativstelle für den Empfänger.|Supplies the recipient’s dative position before the shared final verb.
before-subject|Verknüpft das Subjekt mit dem Empfänger vor dem gemeinsamen Schlussverb.|Links the subject to the recipient before the shared final verb.
coord-shared-theme|Ein vorangestellter Gegenstand wird in beiden Teilsätzen an unterschiedliche Empfänger weitergegeben.|One fronted item is transferred to different recipients in the two clauses.
split-vp-right|Bereitet den nachgestellten zweiten Teil einer geteilten Verbgruppe vor.|Builds the later part of a split verb phrase.
split-vp-subject|Das Subjekt steht zwischen den beiden Teilen und gilt für beide Verbgruppen.|The intervening subject applies to both verb phrases.
split-vp-aux|Das Hilfsverb zwischen den Teilen bildet mit beiden Verbgruppen die Zeitform.|The intervening auxiliary supplies tense for both verb phrases.
split-vp-left|Verknüpft den ersten Verbteil mit der nachfolgenden gemeinsamen Konstruktion.|Links the first verbal part to the shared construction that follows.
coord-split-vp|Schliesst die getrennten Verbgruppen mit gemeinsamem Subjekt und Hilfsverb zusammen.|Completes the split coordination with one shared subject and auxiliary.
series-pair|Fasst ein weiteres Subjekt und sein Objekt als Glied einer Ellipsenreihe zusammen.|Groups another subject and its object as a member of a series with omitted verbs.
series-comma|Ein Komma trennt zwei Glieder innerhalb einer fortgesetzten Reihe mit ausgelassenen Verben.|A comma separates two members inside a continuing series with omitted verbs.
remnant-comma|Das Komma leitet ein weiteres Subjekt-Objekt-Paar ein, dem die Verbhandlung des ersten Teils zugeordnet wird.|A comma introduces a further subject and object pair that inherits the first verb’s action.
series-v2|Das Verb an zweiter Stelle gilt für mehrere folgende Subjekt-Objekt-Paare, wie in „Peter trinkt Bier, Maria Wein und Hans Wasser“.|The verb in second position supplies further subject and object pairs, as in “Peter trinkt Bier, Maria Wein und Hans Wasser”.
series-final|Das Verb am Ende des ersten Nebensatzteils wird für die folgenden Glieder der Reihe mitverstanden.|The verb at the end of the first subordinate clause is understood for later members of the list.
series-share|Das einzige Verb am Ende der ganzen Reihe gehört zu allen vorausgehenden Gliedern.|The single verb at the end of the entire series applies to all preceding members.
parts-second|Ordnet das zweite Partizip der zweiten Handlung zu.|Assigns the second participle to the second event.
parts-pred-right|Verknüpft den rechten Teil mit der zugehörigen Partizipgruppe.|Connects the right conjunct to its participial predicate.
parts-pred-left|Verknüpft den linken Teil mit seiner eigenen Partizipgruppe.|Connects the left conjunct to its own participial predicate.
parts-first|Das erste ausgesprochene Partizip liefert die Handlung für den ersten Teil.|The first overt participle supplies the event for the first conjunct.
parts-aux|Ein ausgesprochenes Hilfsverb ist für die beiden unterschiedlichen Partizipien zuständig.|One overt auxiliary serves both distinct participles.
coord-parts|Beide Handlungen haben ein eigenes Partizip. Das fehlende zweite Hilfsverb wird passend zum Subjekt ergänzt.|Each event has its own participle. The omitted second auxiliary agrees with its subject.
series-inverse-comma|Ein Komma grenzt ein weiteres Reihenglied mit Objekt vor Subjekt ab.|A comma delimits another list member with object before subject.
series-inverse|Ordnet in der ganzen Reihe mit vorangestellten Objekten die Subjekte den passenden Handlungen zu.|Maps subjects to their events throughout the series with fronted objects.
series-recipient-comma|Ein Komma trennt in der Reihe einen weiteren Teil mit eigenem Empfänger ab.|A comma sets off a further list member with its own recipient.
series-recipient|Fügt der Reihe ein Glied mit einem weiteren Empfänger im Dativ hinzu.|Extends the series with another dative recipient.
series-transfer-pair|Fasst Empfänger und Gegenstand einer weiteren Übergabe in der Reihe zusammen.|Pairs the recipient and item of another transfer in the list.
series-transfer|Verteilt die Bedeutung des einmal genannten Verbs auf die ganze Reihe von Übergaben.|Applies the single overt verb to every transfer in the series.
periphery-verb|Das weiter rechts stehende Verb stellt die gemeinsame Ergänzungsstelle bereit.|The verb further to the right supplies the shared complement slot.
periphery-subject|Das eingebettete Subjekt gehört zu dem Vorgang, dessen Ende erst später ausgesprochen wird.|The embedded subject belongs to the event whose final material is pronounced later.
periphery-dass|„Dass“ eröffnet den eingebetteten Satz mit einem gemeinsam genutzten Schlussteil.|“Dass” introduces an embedded clause with shared final material.
periphery-report|Das übergeordnete Verb des Sagens oder Denkens erhält den eingebetteten Inhalt als Ergänzung.|The higher verb of saying or thinking takes the embedded content as its complement.
periphery-main|Verbindet das Vorfeld mit dem Hauptsatzteil, der einen gemeinsamen Abschluss erwartet.|Connects the initial phrase to the main clause awaiting shared final material.
periphery-embedding|Verbindet das Vorfeld des übergeordneten Satzes mit einer Konstruktion, deren eingebettetes Ende geteilt ist.|Links the matrix clause’s initial phrase to a construction sharing the end of an embedded clause.
periphery-pair|Ordnet den beiden Hauptsatzteilen denselben noch ausstehenden Abschluss zu.|Assigns the same pending ending to two main clauses.
periphery-complements|Die eingebetteten Ergänzungssätze teilen sich Material, das erst ganz rechts steht.|The embedded complement clauses share material at the far right.
coord-particle-edge|Die einmal ausgesprochene abtrennbare Partikel vervollständigt die Verben beider Teile.|The single overt separable particle completes both verbs.
coord-verbal-edge|Die Verbform am rechten Rand vervollständigt zwei längere, parallel aufgebaute Teile.|The verb at the right edge completes two longer parallel expressions.
cluster-gap|Hält im ersten Teil eine Stelle für die gemeinsam verwendete Verbgruppe frei.|Reserves a position in the first conjunct for the shared verb cluster.
cluster-part|Verknüpft das Partizip mit den offenen Argumenten des gemeinsamen Verbkomplexes.|Links the participle to the open arguments of the shared verb cluster.
cluster-right|Bildet rechts die Verbgruppe, die auch der erste Teil benötigt.|Builds the verb cluster on the right that the first conjunct also requires.
cluster-share|Der gesamte Verbkomplex mit Hilfsverb und Partizip gilt für beide Aussagen.|The entire cluster of auxiliary and participle applies to both predications.
series-aux-comma|Ein Komma trennt einen weiteren Teil mit eigenem Hilfsverb von der Fortsetzung der Reihe.|A comma separates another member with its own auxiliary from the rest of the series.
series-aux|Verknüpft das Bindewort der Reihe mit einem weiteren Teil, der ein Hilfsverb enthält.|Links the list conjunction to another member containing an auxiliary.
series-aux-pair|Erweitert die Reihe um ein weiteres Paar mit ausdrücklich genanntem Hilfsverb.|Extends the series with a further pair containing an overt auxiliary.
series-perfect|Vervollständigt die Perfektreihe, in der sich mehrere Hilfsverben ein Partizip teilen.|Completes a perfect-tense series whose auxiliaries share one participle.
series-predicate-comma|Ein Komma trennt zwei Prädikate innerhalb einer Reihe mit gemeinsamem Objekt.|A comma separates two predicates in a series sharing one object.
series-predicate|Verbindet das Bindewort mit einem weiteren Prädikat, das dasselbe Objekt verlangt.|Joins the conjunction to a further predicate requiring the same object.
series-object|Prüft, ob das gemeinsame Objekt zu jedem Verb der ganzen Reihe passt.|Checks that the shared object satisfies every verb in the list.
wh-tail-adv|Ein Frageadverb wie „wo“ bildet eine verkürzte Anschlussfrage, etwa „Wann schläft er und wo?“.|A question adverb such as “wo” forms a reduced follow-up question, as in “Wann schläft er und wo?”.
wh-tail-pp|Eine fragende Präpositionalgruppe wie „mit wem“ bildet die verkürzte zweite Frage.|An interrogative prepositional phrase such as “mit wem” forms the reduced second question.
wh-tail-ap|Eine fragende Adjektivgruppe wie „wie lange“ bildet den Nachtrag zur ersten Frage.|An interrogative adjective phrase such as “wie lange” supplies the follow-up to the first question.
wh-followup|Ergänzt in der verkürzten Anschlussfrage den mitgemeinten Satzinhalt der ersten Frage.|Supplies the understood clause from the first question in the reduced follow-up.
wh-series|Jedes Fragewort in der Reihe erfragt eine eigene Angabe zum selben Geschehen, etwa „wann, wo und warum“.|Each question word asks for a distinct detail of the same event, as in “wann, wo und warum”.
wh-boundary|Markiert die Grenze zwischen den Gliedern einer Reihe von Frageausdrücken.|Marks a boundary between items in a series of question expressions.
wh-adv-pp|Verbindet ein Frageadverb mit einer folgenden Präpositionalgruppe, etwa „wann und mit wem“.|Joins a question adverb to a following prepositional phrase, as in “wann und mit wem”.
wh-pp-adv|Verbindet eine fragende Präpositionalgruppe mit einem folgenden Frageadverb, etwa „mit wem und wann“.|Joins an interrogative prepositional phrase to a following question adverb, as in “mit wem und wann”.
`);

// The GG reuses the same agreement codes on listed irregular and full forms.
function listedNounHint(key){
 const m=/^nx-(dict-)?([ngdac]+)-([sp])(-irr)?$/.exec(key);
 if(!m||(!m[1]&&!m[4]))return;
 const [,dict,cases,num]=m;
 const scope=cases==='c'?L('alle vier Fälle','all four cases'):agreement(cases+'-list').split(' · ')[1];
 const number=num==='s'?L('Singular','singular'):L('Plural','plural');
 return (dict?L('Übernimmt die im Wörterbuch erfasste vollständige Wortform.','Uses the complete word form from the dictionary.'):
              L('Verwendet eine gesondert gespeicherte unregelmässige Form.','Uses a separately listed irregular form.'))+
  L(' Sie gilt im '+number+' für '+scope+'.',' In the '+number+' it covers '+scope+'.');
}

function finiteVerbHint(key){
 const m=/^vx-(pres|past|imp)-([a-z0-9-]+?)(-irr|_suffix)$/.exec(key);
 if(!m)return;
 const [,tense,rest,kind]=m;
 const tags=rest.split('-');
 const mood=tags.includes('conj')?
  (tags.includes('ind')?L('Indikativ oder Konjunktiv I','indicative or subjunctive I'):
   tense==='past'?L('Konjunktiv II','subjunctive II'):L('Konjunktiv I','subjunctive I')):
  tags.includes('ind')?L('Indikativ','indicative'):'';
 const imperative=tense==='imp'||tags.includes('imp');
 const time=imperative&&!tags.includes('ind')?L('Imperativ','imperative'):
  tense==='past'&&tags.includes('conj')?mood:
  [tense==='past'?L('Präteritum','past tense'):L('Präsens','present tense'),mood].filter(Boolean).join(' · ');
 const people=[];
 let number;
 for(const tag of tags){
  if(tag==='sg'||tag==='pl')number=tag;
  if(number&&/^[123]$/.test(tag))people.push((number==='sg'?['','ich','du','er/sie/es']:['','wir','ihr','sie/Sie'])[tag]);
 }
 if(!people.length)return;
 const example={
  'pres-ind-sg-3-ind-pl-2-irr':'er ruft / ihr ruft',
  'pres-ind-sg-3-pl-2-irr':'er vollbringt / ihr vollbringt',
  'pres-ind-sg-2-3-ind-imp-pl-2-irr':'du sitzt / er sitzt / ihr sitzt',
  'pres-ind-sg-3-irr':'er sieht','past-ind-sg-1-3-irr':'ich sah / er sah',
  'pres-sg-conj-3-irr':'er lese','pres-sg-conj-3_suffix':'er mache',
  'pres-sg-1_suffix':'ich mache','pres-ind-sg-2_suffix':'du machst',
  'pres-pl-1-3_suffix':'wir machen / sie machen','imp-pl-2_suffix':'macht!',
  'past-sg-1-3_suffix':'ich machte / er machte','past-sg-2_suffix':'du machtest',
  'past-pl-1-3_suffix':'wir machten / sie machten','past-pl-2_suffix':'ihr machtet',
 }[key.slice(3)];
 return (kind==='-irr'?L('Verwendet eine gespeicherte Verbform.','Uses a listed verb form.'):L('Bildet die regelmässige Verbform.','Forms the regular verb form.'))+
  ' '+time+' · '+people.join(L(' oder ',' or '))+(example?' · '+example:'');
}

function specificRule(name){
 const t=name.toLowerCase(), key=t.replace(/_infl_rule$/,'');
 // A phrasal rule may share the base name of an inflection rule.
 const text=(key!==t&&ruleText(t))||ruleText(key)||(t.endsWith('_infl_rule')&&atomic(t));
 if(text)return text;
 const specialized=constructionHint(key);
 if(specialized)return specialized;
 if(!t.endsWith('_infl_rule'))return;
 if(key.startsWith('nx-'))return listedNounHint(key);
 if(key.startsWith('vx-'))return finiteVerbHint(key);
 if(key.endsWith('_part')){
  const vc=key.endsWith('-vc_part'),form=key.slice(0,vc?-8:-5);
  const particle={ueberein:'überein',vorwaerts:'vorwärts',rueber:'rüber',ueber:'über',
   zurueck:'zurück',rueck:'rück',gegenueber:'gegenüber',herueber:'herüber',
   hinueber:'hinüber',uebrig:'übrig'}[form]||form;
  if(vc)return L('Verbindet die Partikel „'+particle+'“ mit dem Verb. Das Verb erwartet noch eine weitere verbale Ergänzung.',
                 'Joins the particle “'+particle+'” to the verb. The verb still requires a further verbal complement.');
  return L('Verbindet die abtrennbare Partikel „'+particle+'“ mit dem Verb. In dieser Form werden beide zusammengeschrieben.',
           'Joins the separable particle “'+particle+'” to the verb. They are written as a single word in this form.');
 }
 if(key.startsWith('nn-check-')){
  const group=/^nn-check-s(\d+)-(.+)$/.exec(key);
  if(group)return L('Prüft '+group[1]+' Buchstaben am Wortanfang, etwa „'+group[2]+'-“, auf fehlende oder zusätzliche Fugenzeichen. Ein Treffer sperrt die Ersatzanalyse als Name.',
                    'Checks the first '+group[1]+' letters, such as “'+group[2]+'-”, for missing or extra linking letters. A match blocks fallback as a name.');
  const form=key.slice(9);
  return L('Prüft, ob „'+form+'-“ eine unzulässige Fuge im zusammengesetzten Nomen erzeugt.',
           'Checks whether “'+form+'-” would create an unlicensed link in a compound noun.');
 }
 if(key==='nn-einzel'||key==='nn-doppel'){
  const form=key.slice(3), meaning=form==='einzel'?L('einzeln','single'):L('doppelt','double');
  return L('„'+form+'-“ beschreibt das folgende Nomen als „'+meaning+'“. Es führt keinen zweiten Gegenstand ein.',
           '“'+form+'-” describes the following noun as “'+meaning+'”. It does not introduce a second entity.');
 }
 if(key.startsWith('nn-')){
  const hyphen=key.startsWith('nn-hyph-'), left=key.slice(hyphen?8:3);
  return L('Fügt „'+left+'“ '+(hyphen?'mit Bindestrich':'direkt')+' vor das Grundwort. Das rechte Nomen bestimmt Genus und Beugung.',
           'Attaches “'+left+'” '+(hyphen?'with a hyphen':'directly')+' before the head noun. The noun on the right determines gender and inflection.');
 }
 const numeral=/^(1000|[1-9]00|[2-9]0|1\d|[2-9]|(?:und)?eins?)-(card|ord)$/.exec(key);
 if(numeral){
  const [,value,kind]=numeral;
  const number=kind==='ord'?L('Stamm einer Ordnungszahl','Ordinal stem'):L('Grundzahl','Cardinal number');
  const prefix=number+' · ';
  if(value==='1000')return prefix+L('„Tausend“ multipliziert die vorangehende Zahl mit 1 000, etwa „zwei“ → „zweitausend“.','“Tausend” multiplies the preceding number by 1,000, as in “zwei” → “zweitausend”.');
  if(+value>=100)return prefix+L('Fügt nach „tausend“ weitere '+value+' hinzu, etwa 1 000 + '+value+' = '+(1000+Number(value))+'.',
                                  'Adds '+value+' after “tausend”, as in 1,000 + '+value+' = '+(1000+Number(value))+'.');
  if(+value>=20)return prefix+L('Die Einer stehen zuerst. „Und“ verbindet sie mit dem Zehner '+value+', etwa 2 + '+value+' = '+(2+Number(value))+'.',
                                 'Units come first. “Und” links them to the tens value '+value+', as in 2 + '+value+' = '+(2+Number(value))+'.');
  if(+value)return prefix+L('Addiert '+value+' zu einem Hunderter oder Tausender, etwa 100 + '+value+' = '+(100+Number(value))+'.',
                             'Adds '+value+' to a multiple of a hundred or thousand, as in 100 + '+value+' = '+(100+Number(value))+'.');
  return prefix+L('Erhöht den Zahlenwert um eins. Der angefügte Wortteil lautet „'+value+'“.',
                  'Adds one to the number using the form “'+value+'”.');
 }
}

function constructionHint(key){
 let m;
 if((m=/^(vorgestern|gestern|heute|morgen|übermorgen)-day-part$/.exec(key))){
  const day=m[1];
  return L('„'+day+'“ und eine Tageszeit bilden eine gemeinsame Angabe wie „'+day+' Abend“.','“'+day+'” and a part of the day form one time expression, as in “'+day+' Abend”.');
 }
 if((m=/^(isect|scop)-slash-intro-(vini|vfin)$/.exec(key))){
  const first=m[2]==='vini';
  return (first?L('Im Satz mit vorangestelltem Verb','In a verb-initial clause'):L('Im Satz mit Verb am Ende','In a verb-final clause'))+
    (m[1]==='isect'?L(' bleibt eine Stelle für eine beschreibende Angabe offen.',' a descriptive modifier is left open.'):
      L(' bleibt eine Stelle für eine Angabe mit eigenem Geltungsbereich offen.',' a scope-bearing modifier is left open.'));
 }
 if((m=/^3rd-slash-intro-([0-3])$/.exec(key))){
  return L('Bei der aufgeteilten Infinitivgruppe bleiben Teile im Mittelfeld. '+(m[1]==='0'?'Das höhere Verb fügt keine eigene Ergänzung ein.':'Die Ergänzung des höheren Verbs steht an Listenposition '+m[1]+'.'),
   'Part of the split infinitive phrase stays in the middle field. '+(m[1]==='0'?'The higher verb adds no complement.':'The higher verb’s complement occupies slot '+m[1]+'.'));
 }
 if((m=/^lockere-apposition-(?:(casagr|nomin)-)?rule(1|2-1|2-2)-(nodash|dash)$/.exec(key))){
  const [,agreement,shape,separator]=m;
  const phrase=shape==='1'?L('Die Beifügung als vollständige Nominalgruppe','The complete noun phrase in apposition'):
   shape==='2-1'?L('Die erweiterte Beifügung ohne Artikel','The expanded articleless apposition'):L('Die einfache Beifügung ohne Artikel','The bare apposition');
  return phrase+(separator==='dash'?L(' ist mit Gedankenstrich abgesetzt.',' is set off by a dash.'):L(' steht ohne Gedankenstrich.',' appears without a dash.'))+
   (agreement==='nomin'?L(' Sie steht im Nominativ.',' It takes the nominative.'):
    agreement==='casagr'||shape==='1'?L(' Ihr Fall stimmt mit dem Bezugswort überein.',' It agrees in case with its host.'):'');
 }
 if((m=/^(object|series|remnant|periphery)-(und|oder|aber)$/.exec(key))){
  const target={
   object:['den zweiten Teil mit vorangestelltem Objekt','the second part with a fronted object'],
   series:['ein weiteres Glied der Ellipsenreihe','another item in a series with omitted verbs'],
   remnant:['die ausgesprochenen Satzglieder des verkürzten zweiten Teils','the overt phrases in the reduced second clause'],
   periphery:['den zweiten Teil mit gemeinsamem Abschluss','the second part with a shared ending'],
  }[m[1]];
  return L('„'+m[2]+'“ leitet '+target[0]+' ein.','“'+m[2]+'” introduces '+target[1]+'.');
 }
 if((m=/^coord-(atb|final)-(internal|external)$/.exec(key))){
  const order=m[1]==='atb'?L('Beide Verben teilen sich ein vorangestelltes Subjekt.','Both verbs share a fronted subject.'):L('Beide Verben in Endstellung teilen sich ein Subjekt.','Both final verbs share one subject.');
  return order+(m[2]==='internal'?L(' Das erste Verb ordnet es intern wie ein Objekt ein, das zweite wie ein Subjekt. Im Satz steht es für beide im Nominativ.',' The first verb treats it internally like an object, the second like a subject. Both require the nominative here.'):
    L(' Das erste Verb ordnet es intern wie ein Subjekt ein, das zweite wie ein Objekt. Im Satz steht es für beide im Nominativ.',' The first verb treats it internally like a subject, the second like an object. Both require the nominative here.'));
 }
 if((m=/^state-von-(.+)$/.exec(key))){
  return L('Bei „'+m[1]+'“ nennt „von“ mit Dativ, wer oder was am beschriebenen Zustand beteiligt ist. Das Subjekt entspricht dem Akkusativobjekt im Aktiv.',
   'With “'+m[1]+'”, “von” plus dative names a participant in the state. The subject corresponds to the active accusative object.');
 }
 if((m=/^(pers-passiv|participle-nerg)(-pp)?-lrule-([123])$/.exec(key.replace("nerg-lrule-pp-", "nerg-pp-lrule-")))){
  const [,role,pp,i]=m;
  const pos=L(['','erste','zweite','dritte'][i],['','first','second','third'][i]);
  return (role==='pers-passiv'?
   L('Die '+pos+' Ergänzung in der Valenzliste des Verbs wird zum Passivsubjekt.','The '+pos+' complement in the verb’s argument list becomes the passive subject.'):
   L('Das Partizip II beschreibt die '+pos+' Ergänzung des Verbs, wie „gelesen“ das Buch in „das gelesene Buch“.','The past participle describes the '+pos+' complement of the verb, like “gelesen” describing the book in “das gelesene Buch”.'))+
   (pp?L(' „Von“ oder „durch“ führt den Handelnden ein.',' “Von” or “durch” introduces the agent.'):L(' Der Handelnde bleibt offen.',' The agent is left implicit.'));
 }
 if((m=/^participle-zu-inf(-sep)?(?:-pp([12]))?$/.exec(key))){
  return (m[1]?L('Bildet ein Partizip mit getrenntem „zu“, etwa „das zu lesende Buch“.','Forms a participle with a separate “zu”, as in “das zu lesende Buch”.'):
   L('Bildet ein Partizip mit eingebautem „zu“, etwa „die aufzuräumende Wohnung“.','Forms a participle with embedded “zu”, as in “die aufzuräumende Wohnung”.'))+
   (m[2]?L(' Die handelnde Person wird genannt. Bezug auf Ergänzung '+m[2]+' des Verbs.',' The agent is stated. The participle refers to complement '+m[2]+' of the verb.'):'');
 }
 if((m=/^eps-vcomp-([0-3])(-nosubj)?$/.exec(key))){
  const n=+m[1];
  const link=L('Verknüpft die leere Verbposition mit dem vorangestellten Verb. ',
               'Links the silent verb position to the fronted verb. ');
  if(!n)return link+L('Die Liste der Ergänzungen des rechten Prädikatsteils bleibt unverändert.',
                      'The complement list of the right-hand predicate stays unchanged.');
  return link+(m[2]?
   L('Die Dativergänzung steht in der gemeinsamen Liste an Stelle '+n+'. Ein inhaltliches Subjekt fehlt.',
     'The dative complement occupies position '+n+' in the shared list. There is no referential subject.'):
   L('Die Ergänzung des vorangestellten Verbs steht in der gemeinsamen Liste an Stelle '+n+'. Das Subjekt im Nominativ zählt separat.',
     'The fronted verb’s complement occupies position '+n+' in the shared list. The nominative subject is counted separately.'));
 }
 if((m=/^(vcomp-h|h-vc-rule)-([0-4])$/.exec(key))){
  const left=m[1]==='vcomp-h',n=+m[2];
  return (left?L('Das abhängige Verb steht vor dem übergeordneten Verb.','The dependent verb precedes the higher verb.'):
   L('Das übergeordnete Verb steht vor dem abhängigen Verb.','The higher verb precedes the dependent verb.'))+
   (n?L(' Die eigene Ergänzung des übergeordneten Verbs steht in der gemeinsamen Liste an Stelle '+n+'.',' The higher verb’s own complement occupies position '+n+' in the shared list.'):
    L(' Es übernimmt die Ergänzungen des abhängigen Verbs ohne eine eigene hinzuzufügen.',' The higher verb inherits the dependent verb’s complements without adding one of its own.'));
 }
 if((m=/^bare-(.*druck)$/.exec(key))){
  const word=m[1][0].toUpperCase()+m[1].slice(1);
  return L('„'+word+'“ bezeichnet eine Belastung. In dieser Bedeutung darf es im Singular ohne Artikel stehen.',
           '“'+word+'” denotes pressure or strain. This sense permits a singular noun without an article.');
 }
 if((m=/^bind-anc-([123])$/.exec(key)))return L('Verknüpft den ausgelagerten Relativsatz mit dem möglichen Bezugswort an Stelle '+m[1]+' der Liste.','Links the extraposed relative clause to candidate '+m[1]+' in the list of antecedents.');
 if((m=/^(clocktime|year|month|day|time)-(v|n)-mod$/.exec(key))){
  const what={clocktime:['Uhrzeit','clock time'],year:['Jahreszahl','year'],month:['Monatsangabe','month'],day:['Tagesangabe','day'],time:['Zeitangabe','time expression']}[m[1]];
  return m[2]==='n'?L('Die '+what[0]+' bestimmt ein Nomen zeitlich näher.','The '+what[1]+' modifies a noun.'):
   L('Die '+what[0]+' gibt an, wann etwas geschieht.','The '+what[1]+' specifies when the event happens.');
 }
}

function ruleHint(t){
 t=t.toLowerCase();
 const operation=specificRule(t);
 if(operation)return operation;
 if(t.endsWith('-day-part'))return L('Der Tag und die Tageszeit bilden eine gemeinsame Zeitangabe wie „heute Abend“.','The day and the part of the day form a single time expression, as in “heute Abend”.');
 if(/^degree-(viel|wenig)-det$/.test(t))return L('„Sehr“ verstärkt die Mengenangabe zum Nomen.','“Sehr” intensifies the quantity specified for the noun.');
 if(t.startsWith('periphery-')||t==='coord-particle-edge'||t==='coord-verbal-edge')return L('Am Schluss stehen Wörter, die zu beiden Satzteilen gehören. Die zwei Adjektive beschreiben verschiedene Dinge.','The words at the end belong to both clauses. The adjectives describe different things.');
 if(/^coord-(atb|final)-(internal|external)$/.test(t))return L('Zwei Verben haben dasselbe Subjekt im Nominativ. Seine Rolle kann bei jedem Verb anders sein.','Two verbs share a nominative subject. Each may assign it a different role.');
 if(t.startsWith('cluster-'))return L('Hilfsverb und Partizip gelten für mehrere Aussagen im Nebensatz.','An auxiliary and a participle supply the perfect for multiple embedded events.');
 if(t.startsWith('parts-')||t==='coord-parts')return L('Beide Partizipien sind ausgesprochen. Das fehlende Hilfsverb richtet sich nach dem zweiten Subjekt.','Both participles are overt. The missing auxiliary agrees with the second subject.');
 if(t==='series-object'||t.startsWith('series-predicate'))return L('Alle genannten Verben verlangen dasselbe Objekt am Satzende.','Every verb in the list selects the shared final object.');
 if(t==='remnant-comma'||t.startsWith('series-'))return L('Ein weiterer Teil der Aufzählung. Kasus und Verbform werden für diesen Teil geprüft.','Another member of the list. Case and verb agreement are checked for this member.');
 if(t==='coord-correlative'||t==='split-marker')return feature('--PAIRING');
 if(t==='coord-split-vp'||t.startsWith('split-vp-'))return L('Beide Verbgruppen teilen sich Subjekt und Hilfsverb.','Both verb phrases share the subject and auxiliary.');
 if(/^(recipient-|theme-|gapping-transfer|final-recipient|gapping-three-final)/.test(t))return L('Beide Satzteile nennen jeweils einen Gegenstand und einen Empfänger.','Each clause specifies a theme and a recipient.');
 if(/^(shared-three-final|before-dative|before-subject|coord-shared-theme)/.test(t))return L('Der Gegenstand am Anfang und das Verb am Ende gelten für beide Satzteile.','Both clauses share the initial object and the final verb.');
 if(t==='sgf-mixed')return feature('--MIXED');
 if(t==='sgf-coord')return feature('SGF');
 if(t==='sharing-final')return L('Die Verbform am Ende passt zu beiden Subjekten.','The final verb form agrees with both subjects.');
 if(t==='gapping-final')return L('Das Verb im Nebensatz gilt für zwei Paare aus Subjekt und Objekt.','The embedded verb serves two subject–object pairs.');
 if(t==='coord-final-gap'||t==='final-objects')return L('Ein einziges ausgesprochenes Verb trägt zwei Aussagen im Nebensatz.','A single overt verb contributes two predications in the embedded clause.');
 if(t.startsWith('split-'))return L('Ein Satzglied wird erst nach der Verbgruppe durch eine Alternative ergänzt.','An alternative to a constituent follows the verb group.');
 if(/^(inverse-|object-|coord-fronted-gap)/.test(t))return L('Das Objekt steht hier vor dem Subjekt. Der Kasus bestimmt die Rollen.','The object precedes the subject here. Case identifies their roles.');
 if(t==='coord-ellipsis'||t==='coord-shared-object')return feature('--PARALLEL');
 if(t==='right-node-sharing')return L('Das Partizip am Ende beschreibt beide Vorgänge.','The final participle describes both events.');
 if(t.startsWith('sharing-'))return L('Beide Verben verlangen dasselbe Objekt im passenden Fall.','The same object must satisfy both verbs’ case requirements.');
 if(t.startsWith('remnant-'))return L('Verbindet das Bindewort mit den ausgesprochenen Teilen des zweiten Satzes.','Combines the conjunction with the overt material in the second clause.');
 if(/^(gapping-|gap-objects|parallel-perfect|perfect-objects)/.test(t))return L('Zwei Subjekt-Objekt-Paare werden mit den passenden Verbformen verbunden. Eine fehlende Verbform wird mitverstanden.','Each subject and object is matched to its verb. A missing verb form is understood.');
 if(t==='comparative-standard'||t==='als_sprep-kokom')return predicate('_als_p_sel_rel');
 if(t==='compound-stem-lrule'||t==='compound-noun-synsem'||/^nn-.+_infl_rule$/.test(t))return L('Setzt zwei Wortteile zusammen. Das rechte Nomen bestimmt Genus und Beugung, etwa „das Buch“ in „das Sprachbuch“.','Combines two word parts. The noun on the right determines gender and inflection, as in “das Buch” in “das Sprachbuch”.');
 if(/^(imp-h-subj|imp-subj-h|imp-addr-silr)$/.test(t))return L('Die Aufforderung nennt ausdrücklich, wer handeln soll, etwa „einer“ in „Hilf mir mal einer!“.','The command explicitly identifies who should act, as in “Hilf mir mal einer!”.');
 if(t==='imp-filler-h')return L('Eine Angabe wie „nun“ oder „jetzt“ steht vor dem Imperativ.','A modifier like “nun” or “jetzt” precedes the imperative.');
 if(/^imp-(object(-pl)?-h|comp-gap)$/.test(t))return L('Das Objekt steht vor dem Imperativ, etwa „das“ in „Das lies mal!“.','The object precedes the imperative, as in “Das lies mal!”.');
 if(/^(imperative|v-fin-imperative|imp-get-rpunct-msgpred)$/.test(t))return L('Der Imperativ zeigt die Anrede. „Du“ oder „ihr“ kann unausgesprochen bleiben.','The imperative indicates the addressee. “Du” or “ihr” can remain implicit.');
 if(/^(colon-adjective-list|list-colon|gg-list-supplement|gg-list-colon-head)$/.test(t))return L('Hinter dem Doppelpunkt folgt eine Liste von Eigenschaften als Nachtrag zum vollständigen Satz.','The colon introduces a list of properties as an aside after a complete clause.');
 if(/^(direct-|colon-|report-colon)/.test(t))return L('Das Verb verlangt hier eine Aussage oder Frage als Ergänzung. Das Schlusszeichen der Rede bestimmt ihre eigene Satzart.','The verb takes a statement or question as its complement. The punctuation inside the quotation marks its own sentence type.');
 if(/^(title-apposition|quoted-title)/.test(t))return predicate('title_rel');
 if(/^(quoted-|quote-)/.test(t))return L('Die Anführungszeichen bilden ein Paar. Der Inhalt behält seine grammatische Funktion.','The quotation marks form a pair. The contents keep their grammatical role.');
 if(/^(so-|wie-|nominal-)attribution|^interrupted-report|^v1-parenthesis/.test(t))return predicate('v1-parenthesis_rel');
 if(/parenthetical-clause|^dash-(clause|parenthesis)/.test(t))return predicate('parenthesis_rel');
 if(/^punct_(question|exclamation)_rparen/.test(t))return L('Das Satzzeichen vor der Klammer gehört nur zum Einschub.','The mark before the closing parenthesis belongs only to the aside.');
 if(/^punct_ellipsis/.test(t))return L('Auslassungspunkte schließen hier die Aussage ab.','The ellipsis closes the statement here.');
 if(/^(q-tag-rule|confirmation-tag-rule)/.test(t))return L('Verbindet eine vollständige Äußerung mit einer kurzen Rückfrage wie „nicht wahr?“.','Combines a complete utterance with a short tag question such as “isn’t it?”.');
 if(/get-rpunct/.test(t))return L('Übernimmt die Satzart vom letzten Satzzeichen.','Reads the clause type from the final punctuation mark.');
 if(/punct/.test(t))return L('Regel zur Einbindung von Satzzeichen.','Rule attaching punctuation.');
 if(/infl|lrule/.test(t))return L('Eine Wortregel bildet eine neue Form oder legt die grammatischen Merkmale des Wortes fest.','A lexical rule derives a word form or specifies its grammatical properties.');
 if(/det-n/.test(t))return L('Artikel und Nomen bilden zusammen eine Nominalgruppe.','A determiner and a noun combine into a noun phrase.');
 if(/filler|slash/.test(t))return L('Verbindet eine vorangestellte Gruppe mit ihrer offenen Stelle im Satz.','Links a fronted phrase to its gap in the clause.');
 if(/h-comp|comp-h|h-c|c-h/.test(t))return L('Ein Kopf verbindet sich mit einer Ergänzung, etwa ein Verb mit seinem Objekt.','A head combines with a complement, such as a verb with its object.');
 if(/s-h|h-s/.test(t))return L('Regel zur Verbindung eines Kopfes mit seinem Subjekt.','Rule combining a head with its subject.');
 return L('Diese Grammatikregel bestimmt, wie die darunterstehenden Teile zusammenpassen.','This rule specifies how the parts below it combine.');
}

function combinedTypes(type,parents){
 const seen=new Set(),names=[];
 function visit(t){
  if(seen.has(t))return;
  seen.add(t);
  if(parents[t])parents[t].forEach(visit);
  else if(!/^g\(/.test(t))names.push(t);
 }
 visit(type);
 return names;
}
function valueHint(n,resolve,parents){
 const v=resolve(n),t=v.type;
 let owner=n;
 while(owner.parent&&/^(FIRST|LIST|REST|\+LIST)$/i.test(owner.key))owner=owner.parent;
 const context=feature(owner.key);
 const quoted=t.startsWith('"');
 const plain=quoted?t.slice(1,-1):t;
 const pred=v.fields.find(c=>c.key.toUpperCase()==='PRED');
 if(quoted)return plain.endsWith('_rel')||plain==='q-tag'?predicate(plain):L('Wörtlich gespeicherter Text.','Literal text.')+' '+(context||feature('FORM'));
 const meaning=typeHint(t);
 if(meaning)return meaning+(context&&['+','-','na','bool','*null*','*list*','*top*','*undef*','luk'].includes(t)?' '+context:'');
 if(/^g\(/.test(t)){
  const names=combinedTypes(t,parents);
  const args=names.filter(k=>/^arg-\d+-rel$/.test(k)).length;
  const label=names.includes('event-rel')?L('Vorgang mit '+args+' beteiligten Rollen.','Event with '+args+' participant roles.'):
   names.includes('verb-head')?typeHint('verb-head'):names.includes('prep-sem-type')?typeHint('prep-sem-type'):
   names.includes('no_punct_min')?typeHint('no_punct'):names.some(k=>k.includes('punct'))?feature('PUNCT'):
   names.some(k=>k.includes('-cons*'))?atomic('*cons*'):context;
  return L('Kombination mehrerer Bedingungen. ','Combination of constraints. ')+(label||atomic('*avm*'))+(pred&&resolve(pred).type.endsWith('_rel"')?' '+predicate(resolve(pred).type.slice(1,-1)):'');
 }
 if(pred&&resolve(pred).type.endsWith('_rel"'))return predicate(resolve(pred).type.slice(1,-1));
 const children=v.fields.map(c=>feature(c.key)).filter(Boolean);
 return [context,children.find(s=>s!==context)].filter(Boolean).join(' ')||L('Die Gruppe übernimmt die Eigenschaften der hier aufgeführten Bestandteile.','The phrase inherits properties from the parts listed here.');
}

function semanticHint(el){
 const {term,v,props}=el.dataset;
 if(term==='dependency'){
  const {kind,pair,evidence}=el.dataset;
  const info={
   particle:L('Die Verbpartikel gehört zum Verb links. Zusammen bilden sie „'+el.querySelector('text').textContent+'“.','The particle belongs to the verb on the left. Together they form “'+el.querySelector('text').textContent+'”.'),
   auxGap:L('Nach dem zweiten Subjekt wird eine passende Form des Hilfsverbs mitverstanden. Der offene Kreis zeigt die Stelle.','A matching auxiliary is understood after the second subject. The open circle marks its position.'),
   perfectGap:L('Im zweiten Teil sind Hilfsverb und Partizip mitgemeint. Die Linie zeigt, wo das gebeugte Hilfsverb stünde.','The auxiliary and participle are both understood in the second clause. The line marks where the finite auxiliary would appear.'),
   verbGap:L('Das Verb gilt auch für das zweite Paar. Der Kreis zeigt, wo die passende Verbform stünde.','The verb also applies to the second pair. The circle marks where the appropriate verb form would appear.'),
   sharedVerb:L('Das Verb am Ende beschreibt beide Vorgänge.','The final verb describes both events.'),
   subjectGap:L('Das Subjekt des ersten Teils gilt auch für das zweite Verb. Dort wird es nicht wiederholt.','The subject of the first clause also belongs to the second verb and is not repeated.'),
   split:L('Die beiden markierten Satzglieder erfüllen dieselbe Funktion. Dazwischen steht ein anderer Teil des Satzes.','The linked constituents have the same role and are separated by intervening material.'),
   sharedObject:L('Beide Verben beziehen sich auf dasselbe Objekt am Ende. Sein Fall passt zu beiden Verben.','Both verbs take the same final object. Its case is compatible with both verbs.'),
   bracket:L('Das gebeugte Verb und der rechte Verbteil bilden die Satzklammer. Dazwischen können weitere Satzteile stehen.','The finite verb and the verb form on the right form a bracket around intervening words.'),
   fronting:L('Der vorangestellte Ausdruck gehört als Ergänzung zu diesem Verb. Die gestrichelte Linie zeigt den Bezug über die dazwischenliegenden Wörter hinweg.','The fronted expression is an argument of this verb. The dashed line shows their link across the intervening words.')
  };
  return [pair,info[kind],evidence];
 }
 if(term==='groups')return ['MRS',L('Eine Gruppe enthält Analysen mit derselben Bedeutungsstruktur. Die Nummerierung der Variablen, die Reihenfolge der Beziehungen und die Textpositionen spielen keine Rolle.','A group contains analyses with the same meaning structure. Variable numbering, relation order and character positions are ignored.')];
 if(term==='edge')return [L('Chart-Kante','Chart edge'),L('Ein Zwischenergebnis für einen Abschnitt des Satzes. Über die Nummer findet ACE diesen Baustein wieder.','A partial analysis covering a span of the sentence. ACE uses its number to identify it.')];
 if(term==='time')return ['ACE',L('Zeit für das Starten des Parsers und die Analyse dieses Satzes.','Time to start the parser and analyze this sentence.')];
 if(term==='score')return ['Score',L('Bewertung der Analyse durch das Modell. ACE nutzt diese Werte für die Rangfolge. Es sind keine Prozentangaben.','Model score used to rank analyses. The value is not a percentage.')];
 if(term==='AVM')return ['AVM',L('Attribut-Wert-Matrix. Links steht jeweils eine Eigenschaft, rechts ihr Wert. Kopiert wird die vollständige Struktur in der Schreibweise von ACE.','Attribute-value matrix. Each property is on the left and its value on the right. Copy includes the full structure in ACE notation.')];
 if(term==='UDF')return ['UDF',L('Ableitung in Textform. Die Klammern zeigen, wie ACE die Regeln auf die Wörter angewendet hat.','Derivation in text form. Brackets show how ACE applied the rules to the words.')];
 if(term==='HCONS')return [term,feature(term)];
 if(term==='qeq')return [el.textContent,atomic(term)];
 if(term==='MRS')return ['MRS',L('Bedeutung des Satzes. Gleiche Buchstaben mit gleicher Zahl verbinden dieselben Dinge, Vorgänge oder Bedeutungsbereiche.','Sentence meaning. Matching letters and numbers connect the same things, events or scopes.')];
 if(term==='PRED')return [el.textContent,predicate(el.textContent)];
 const variable={x:L('Person oder Sache','Person or thing'),h:L('Reichweite','Scope label'),e:L('Ereignis oder Zustand','Event or state'),i:L('Bezugsgröße','Referent'),u:L('Offener Bezug','Open reference')};
 const properties=[...(props||'').matchAll(/([\w-]+):\s+(\S+)/g)].map(([,key,value])=>(typeHint(value)||feature(key)||value));
 const ref=/^[a-z]\d+$/.test(v)?variable[v[0]]:typeHint(v);
 return [term+' '+v,[feature(term)||L('Weitere Angabe zur Bedeutung.','Additional semantic information.'),ref,...properties].filter(Boolean).join(' '),props];
}

function treeDefinition(label,display,rules,full){
 const title=display?display+' · GG '+label:label;
 const category=treeHint(label,display);
 const operation=rules&&!rules.includes(' → ')&&specificRule(rules);
 if(full&&operation)return [rules,operation,title+' · '+category];
 return [title,operation?category+' '+operation:category,rules];
}

function initDefinitions(){
 const tip=document.getElementById('definition');
 const selector='[data-label],[data-term],[data-attr],[data-type],[data-seq],[data-toggle],[data-tag],[data-more],[data-go]';
 let active,anchor;
 function hide(){
  tip.hidden=true;
  active?.removeAttribute('aria-describedby');
  active=null;
 }
 function show(target){
  const item=target.closest(selector);
  const el=item?.closest('.av-toggle,[data-go]')||item;
  if(el===active)return;
  hide();
  if(!el)return;
  const {label,display,rules,term}=el.dataset;
  const full=el.classList.contains('node')&&document.getElementById('mode').value==='full';
  const [title,body,extra]=label!==undefined?treeDefinition(label,display,rules,full):
   term?semanticHint(el):el.closest('.matrix-reader').explain(el);
  active=el;
  tip.replaceChildren();
  for(const [tag,content] of [['strong',title],['span',body],['small',extra]]){
   if(!content||tag==='small'&&content===title)continue;
   const line=document.createElement(tag);
   line.textContent=content;tip.append(line);
  }
  tip.hidden=false;
  el.setAttribute('aria-describedby',tip.id);
  const rect=el.getBoundingClientRect(),box=tip.getBoundingClientRect();
  anchor=rect;
  const x=Math.min(innerWidth-box.width-10,Math.max(10,rect.left+Math.min(rect.width/2,100)-box.width/2));
  const y=rect.bottom+10+box.height<innerHeight?rect.bottom+10:rect.top-box.height-10;
  tip.style.left=x+'px';tip.style.top=Math.max(8,Math.min(innerHeight-box.height-8,y))+'px';
 }
 document.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')show(e.target)});
 document.addEventListener('pointerout',e=>{if(e.pointerType!=='touch'&&active&&!active.contains(e.relatedTarget))hide()});
 document.addEventListener('focusin',e=>show(e.target));
 document.addEventListener('focusout',hide);
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')show(e.target);else hide()});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!tip.hidden){hide();e.stopImmediatePropagation()}
 },true);
 window.addEventListener('scroll',()=>{
  if(!active)return;
  const now=active.getBoundingClientRect();
  if(now.left!==anchor.left||now.top!==anchor.top)hide();
 },true);
 window.addEventListener('resize',hide);
}
