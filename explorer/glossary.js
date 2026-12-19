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
--ASK|Welche Rolle kann ein Ausdruck bei „fragen“ spielen? Die Merkmale darunter unterscheiden die befragte Person und den Inhalt.|Which role can an expression play with “fragen”? The features below distinguish the addressee from the question content.
--ASK-TARGET|Kann man diesen Beteiligten befragen? In „Ich frage dich etwas“ ist das „dich“.|Can this participant be asked a question? In “Ich frage dich etwas” this is “dich”.
--ASK-CONTENT|Kann dieser Ausdruck als zweiter Akkusativ sagen, was gefragt wird, etwa „die Uhrzeit“?|Can this expression be the second accusative describing what is asked, as in “die Uhrzeit”?
--ASK-REL|Kennzeichnet eine kommaweise Aufzählung, die sonst die Grenze vor einer indirekten Frage verdecken kann.|Marks a comma-separated list that could otherwise obscure the boundary before an indirect question.
--INTENSITY|Kann „sehr“ unmittelbar den Vorgang verstärken? Bei „sehr viel essen“ verstärkt es die Menge.|Can “sehr” intensify the event directly? In “sehr viel essen” it intensifies the quantity.
--QUANTITY-ADV|„Viel“ oder „wenig“ kann sich auf einen Vorgang beziehen, etwa in „Er schläft viel“.|“Viel” or “wenig” can modify an event, as in “Er schläft viel”.
--BARE-LOAD|Bezeichnet das Nomen ohne Artikel eine Belastung? „Druck“ in „Er spürt Druck“ hat diese Lesart, ein Kunstdruck hat sie nicht.|Does the noun without an article describe a burden? “Druck” in “Er spürt Druck” means pressure, whereas an art print does not.
--DIRECT-PNC|Darf eine Präposition das Nomen direkt ohne Artikel anschließen? Bei „ohne Druck“ kann „Druck“ schon allein eine vollständige Nominalgruppe bilden.|Can a preposition take the noun directly without an article? In “ohne Druck”, “Druck” already forms a complete noun phrase on its own.
--LOAD-EDGE|Unterscheidet „unter Druck“ von einer Mengenangabe wie „unter zehn“. Direkt vor der Belastung leitet „unter“ eine Präpositionalgruppe ein.|Distinguishes “unter Druck” (under pressure) from a quantity such as “unter zehn” (below ten). Before a burden, “unter” introduces a prepositional phrase.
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
comp_rel|Die Steigerung vergleicht eine Eigenschaft oder die Art einer Handlung (ARG1) mit einem Maßstab (ARG2). Dieser kann unausgesprochen bleiben.|A comparative relates a property or manner (ARG1) to a standard (ARG2). The standard can be implicit.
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
steigen|steigen-increase_v_n-haben|zunehmen|increase|Die Preise steigen.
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
function ruleHint(t){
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
  const [title,body,extra]=label!==undefined?[display?display+' · GG '+label:label,treeHint(label,display)+(full?' '+ruleHint(rules):''),rules]:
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
