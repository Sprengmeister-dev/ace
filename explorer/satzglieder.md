# Satzglieder und Prädikat im ACE Explorer

Unter **Satzglieder** zeigt der Explorer die gewählte GG-Ableitung. Ein Klick
auf eine Gruppe zeigt ihre Form, die Wortarten und, soweit verfügbar, eine
Erklärung. **Grammatischer Nachweis** nennt die Regel, die die Gruppe
einbindet, ihre Eigenregel und die lokal verankerten MRS-Prädikate.
**Merkmale der Phrase** öffnet die Merkmalsstruktur am ursprünglichen
Baumknoten. Die Nummer der Analyse bleibt erhalten.

## Beispiele direkt ausprobieren

Öffne **Beispiele → Satzglieder**. Die 20 Einträge laden den Satz, die
passende Analyse und eine Frage für den Unterricht. Mit den Pfeilen neben
der Frage kannst du vor- und zurückblättern. Bei **Mehrdeutigkeit**,
**Rollentausch** und **Zustand oder Handlung** öffnen sich zwei Lesarten
nebeneinander. Der Explorer markiert die Stelle, an der sie sich unterscheiden.
Die bisherigen Beispielsätze stehen unter **Weitere Beispiele**.

Der Test `node explorer/test_school_examples.cjs` prüft die Auswahl der
Lesarten mit ACE in beiden Reihenfolgen der Analyseergebnisse.

## Drei Beispiele für den Unterricht

1. *Den Mann sieht die Frau.* „Den Mann“ steht im Vorfeld und ist
   Akkusativobjekt. „Die Frau“ ist das Subjekt. Zur Kontrolle lässt sich
   *Die Mutter sieht die Tochter.* eingeben. Vergleichen zeigt, was sich
   bei einem Wechsel der Rollen ändert.
2. *Der Mann sieht die Frau mit dem Fernglas.* In einer Ableitung ist
   „mit dem Fernglas“ eine eigene Angabe. In der anderen gehört es zum
   Akkusativobjekt. Ein Klick auf „die Frau mit dem Fernglas“ zeigt das
   Attribut. Die Frage „Womit?“ allein entscheidet die Anbindung nicht.
3. *Warum hat Peter das Buch jetzt in die Ecke geworfen?* In der bevorzugten
   Analyse bilden „hat“ und „geworfen“ die Satzklammer. „In die Ecke“
   bezeichnet das Ziel. Der Akkusativ innerhalb dieser Präpositionalgruppe
   macht sie nicht zum Akkusativobjekt. Diese Funktion erfüllt „das Buch“.

## Fachliche Entscheidungen

Die Trennung zwischen Wortart, Form und Funktion orientiert sich am
[Verzeichnis grundlegender grammatischer Fachausdrücke, Abschnitt 4.3](https://grammis.ids-mannheim.de/pdf/sgt/Verzeichnis%20grammatischer%20Fachausdruecke%20Finale%20Version%20Januar%202020.pdf#page=33).
Für ausgewählte Zielergänzungen verwenden wir die genauere Bezeichnung
[Direktivkomplement](https://grammis.ids-mannheim.de/terminologie/63).
Die Zuordnung zu konkreten GG-Regeln ist eine Implementationsentscheidung.

- Die Verbformen bilden das verbale Prädikat. Ein Prädikativ wie „müde“
  wird separat gezeigt. Die Bezeichnung „Satzglieder und Prädikat“ vermeidet
  es, jedes angezeigte Element zum Satzglied zu erklären. Auch Einleitewörter,
  Verbzusätze und Negation können eigene Felder bekommen.
- Bei einer Voranstellung wird die Lückenregel im Restsatz ausgewertet.
  Subjektregeln haben Vorrang vor Kasusheuristiken. So können ein
  Nominativ als Prädikativ und ein ganzer Nebensatz als Subjekt erscheinen.
  Ein Agens im Passiv wird über das Verb, den gemeinsamen Referenten
  und die Passivmarkierung identifiziert.
- Eine regierte Präposition wird über die MRS mit dem Verb abgeglichen.
  Für geprüfte Verb-Präpositions-Paare kann das dritte Argument ein Ziel
  ausdrücken. Freie Richtungsangaben bleiben davon getrennt. Die Unterscheidung
  von Ort und Zeit berücksichtigt auch das Bezugswort, etwa den Wochentag
  in „am Montag“.
- Nebensätze erscheinen als Ganzes und auf einer weiteren Ebene mit
  ihren eigenen Bestandteilen. Jede Ebene bewahrt die Reihenfolge ihrer
  Wörter. Bei Koordinationen können gemeinsame und ausgelassene Teile
  über die bereits im Baum verwendeten Bezüge sichtbar werden.

## Weitere Unterscheidungen

| Beispiel | Entscheidung |
|---|---|
| *Wann, wo und warum schläft er?* | Drei Frageausdrücke beziehen sich auf dasselbe Ereignis. Jeder erhält seine eigene Funktion. |
| *Wann kommt er und mit wem?* | Das Verb der zweiten Frage wird mitverstanden. Die Präposition bleibt bei ihrem Pronomen. |
| *Er setzt den Mann unter grossen Druck.* | Die Ergänzung bezeichnet einen erreichten Zustand. Beim räumlichen *in die Ecke werfen* bezeichnet sie ein Ziel. |
| *Er legt Wert darauf.* | Das Nomen ist Teil eines Funktionsverbgefüges. Das Pronominaladverb füllt eine Präpositionalstelle. |
| *Peter lief schneller als der Mann.* | Der Vergleichsmassstab gehört zur Gradangabe. Ein vollständiger Vergleichssatz erhält eine eigene Gliederung. |
| *Den Mann, den sehe ich.* | Der erste Ausdruck ist linksversetzt. Das wiederaufnehmende Pronomen besetzt die Objektstelle. |
| *Peter sagt: „Er kommt.“* | Die direkte Rede enthält einen vollständigen Satz mit eigenem Subjekt und Prädikat. |
| *Dem Mann wird geholfen.* | Die Person steht im Dativ. Die Ansicht fügt kein Subjekt hinzu. |

Der grammatische Nachweis orientiert sich an den [GG-Analysen für Funktionsverbgefüge](https://github.com/Sprengmeister-dev/gg/blob/gg-1334/docs/pnc.md),
[Vergleichsgruppen](https://github.com/Sprengmeister-dev/gg/blob/gg-1334/docs/comparatives.md),
[Fragekoordination](https://github.com/Sprengmeister-dev/gg/blob/gg-1334/docs/wh-coordination.md)
und [Zeichensetzung](https://github.com/Sprengmeister-dev/gg/blob/gg-1334/docs/punctuation.md).

## Grenzen und Tests

Die Sicht erklärt einzelne Lesarten, auch solche, die ohne Kontext
unwahrscheinlich wirken. Fragehilfen sind keine eindeutigen Tests.
Wortarten stammen aus den lexikalischen GG-Kategorien. Die feinere
Bedeutung von Angaben und ausgewählte Verbklassen sind nur teilweise
abgedeckt. Seltene Konstruktionen, Ellipsen und geschätzte Lexikoneinträge
können ungenaue oder offene Zuordnungen ergeben. „Alle Analysen“ zeigt
auch die in der bevorzugten Auswahl zurückgestellten Alternativen.

Mit installiertem ACE und GG im Repository-Stamm ausführen

```sh
node explorer/test_school.cjs
node explorer/test_dependencies.cjs
```

Die Tests prüfen erwartete Funktionsfolgen für 51 Eingaben. Wo es mehrere
Lesarten gibt, müssen die ausdrücklich getesteten Varianten vorkommen.
Für sämtliche abgerufenen Ableitungen werden zusätzlich Wortabdeckung,
Reihenfolge je Ebene und die Unverändertheit des Eingabebaums geprüft.

### Gesamtkorpus von GG 1334

Für die breite Prüfung muss der GG-Quellstand zum installierten Image passen.
Das folgende Beispiel verwendet einen benachbarten Checkout von
[GG 1334](https://github.com/Sprengmeister-dev/gg/tree/gg-1334).

```sh
python3 explorer/school_corpus.py ../gg-public > build/school.jsonl &&
node explorer/test_school_corpus.cjs < build/school.jsonl
```

Der Generator liest alle Satzlisten aus dem GG-Regressionslauf einschliesslich
der produktiven Kompositatests, die Warum-Studie und zusätzliche Explorer-Beispiele.
Identische Eingaben zählen einmal. Für den geprüften Stand ergaben sich
4.641 Eingaben, davon 3.223 mit mindestens einer Ableitung. Der Bestand
enthält bewusst auch ungrammatische Sätze und Negativkontrollen.

In 5.496 Ableitungen kamen 190 verschiedene verzweigende Regeln vor.
Alle 27.635 dargestellten Einheiten über sämtliche Satzebenen hatten
eine Funktion und eine Wortartenangabe je Blatt. Der Test prüft die Identität
und Reihenfolge der Blätter, unveränderte Quelldaten, Bezüge und ausgewählte
Bedingungen wie die Passivmarkierung beim Agens. Zusätzlich enthalten
`school_cases.json` und `test_school.cjs` explizite Erwartungen an die
Funktionsfolgen von 57 beziehungsweise 51 Beispielen.

Eine vollständige Beschriftung im Testbestand belegt keine fehlerfreie
Interpretation aller möglichen deutschen Sätze. Für neue, nicht eindeutig
abbildbare GG-Strukturen bleibt die Anzeige „Funktion offen“ erhalten.
