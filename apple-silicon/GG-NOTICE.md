# German grammar GG

Copyright DFKI GmbH and the respective contributors. Individual notices in
the [GG source](https://github.com/Sprengmeister-dev/gg/tree/gg-1341)
identify the authors and rights holders. The original grammar was developed
at DFKI and the University of Bonn. This is an independent adaptation.

The forty-two grammar patches in this directory contain portions of GG. They
and the grammar are distributed under the **Lesser General Public License
for Linguistic Resources (LGPLLR)** without warranty. A complete copy,
including the disclaimer of warranty, is in [LICENSE.GG](LICENSE.GG).
Keep it with copies of the patches. The [software license](../LICENSE)
covers ACE and lists terms for included components.

Nicolai Kilian changed the following aspects of GG from 2026-12-13 through 2027-01-01.
Each patch records its provenance and each affected grammar file carries
a dated notice. Apply the full series to a clean
[GG 1311 source tree](https://github.com/Sprengmeister-dev/gg/tree/gg-1311)
in the order shown in the [build instructions](../README.md#alternative-build-from-gg-1311).
GG 1341 contains all 42 patches. Start with patch 42 for GG 1340, 41 for GG 1339, 40 for GG 1338, 39 for GG 1337, 38 for GG 1336, 37 for GG 1335, 36 for GG 1334, 35 for GG 1333, 34 for GG 1332, 33 for GG 1331, 32 for GG 1330, 31 for GG 1329, 30 for GG 1328, 29 for GG 1327, 28 for GG 1326, 27 for GG 1325, 26 for GG 1324, 25 for GG 1323, 23 for GG 1322, 22 for GG 1321, 21 for GG 1320, 19 for GG 1319, 18 for GG 1318, 17 for GG 1317 and 16 for GG 1316. Continue through patch 42 and refresh the lexical files and notices.

| Patch | Change |
| --- | --- |
| [1](gg-labels.patch) | ACE labels for gaps |
| [2](gg-question-tags.patch) | Punctuation, sentence force and scope of question tags |
| [3](gg-punctuation.patch) | Quotation, parenthesis and reporting constructions |
| [4](gg-disambiguation.patch) | Coordination, degree modification and lexical selection |
| [5](gg-participles.patch) | Perfect auxiliaries and object states |
| [6](gg-adjunction.patch) | Prepositional phrase attachment and fork version |
| [7](gg-temporal.patch) | Temporal extraction, predicate coordination, compound tokenization and version 1313 |
| [8](gg-imperatives.patch) | Imperative morphology and syntax, lexical valence, surprise idioms, variable mapping and version 1314 |
| [9](gg-case.patch) | Capitalization, spelling of modifiers and particles, word-class guesses and nominal entries |
| [10](gg-swiss.patch) | Swiss spelling alternatives, legacy forms, strong verb classes, participles and auxiliary selection |
| [11](gg-reflexive-state.patch) | Reflexive patient constraint on object states of transitive *unterhalten* |
| [12](gg-topics.patch) | PP selection, speech topics, wh questions and participial host sharing |
| [13](gg-compounds.patch) | Nominal stem composition, inflection, spelling and semantic links |
| [14](gg-comparatives.patch) | Local nominative standards for adverbial and predicative comparisons and version 1315 |
| [15](gg-nominal-support.patch) | Adjectival ellipsis, lexical role constraints, motion results, *Sturm laufen* and version 1316 |
| [16](gg-coord-ellipsis.patch) | Gapping, shared participles and shared objects in coordinated V2 clauses and version 1317 |
| [17](gg-hoehle.patch) | Embedded gapping, peripheral sharing, split conjuncts and subject gaps after Höhle, version 1318 |
| [18](gg-coord-series.patch) | Recursive coordination, auxiliary gaps, shared nominatives and combined right edges, version 1319 |
| [19](gg-ambiguity.patch) | Belief complements and predication, event selection, possessive marking and local clause attachment, version 1320 |
| [20](gg-dass.patch) | Free *dass* clauses and the projection of possible degree correlates |
| [21](gg-questions.patch) | Accusative objects of *fragen*, interrogative complements and their selection |
| [22](gg-attachment.patch) | PP attachment with *nach*, depictive control with *werden* and ACE chart packing |
| [23](gg-garden.patch) | Local PP attachment and D-relative short answers |
| [24](gg-secondary.patch) | Depictives, settings, copular control and object states |
| [25](gg-wh-coordination.patch) | Interrogative follow-ups, mixed modifiers, temporal boundaries and wh lists |
| [26](gg-wiktionary.patch) | Dictionary types, morphology and configuration |
| [27](gg-lexical-coverage.patch) | Lexical coverage, morphology, technical forms and degree modification |
| [28](gg-lexical-residual.patch) | Lexical coverage, numeric compounds and particle-verb argument order |
| [29](gg-bare-singular.patch) | Bare singulars, role predicates and irregular comparative morphology |
| [30](gg-proper-names.patch) | Names, Roman numerals and predication with bleiben |
| [31](gg-scope-display.patch) | GG 1330 version marker for the scope display update |
| [32](gg-day-part.patch) | Day parts, quantity determiners and bare singular constructions |
| [33](gg-infinitives.patch) | Infinitive conversion, bare abstract subjects and verb valence |
| [34](gg-abstract-case.patch) | Case and selection of bare abstract nouns |
| [35](gg-abstract-nouns.patch) | Bare abstract noun senses and inflection |
| [36](gg-nominal-heads.patch) | Noun paradigms, valence and hyphenated compounds |
| [37](gg-infinitive-conversion.patch) | Productive infinitive conversion, nominal and PP repairs, time and quantity punctuation |
| [38](gg-news-coverage.patch) | Names, nominal groups, verb frames, coordination, measures and dates |
| [39](gg-news-syntax.patch) | Coordination, nominal projections, everyday verbs and time expressions |
| [40](gg-lexical-contrasts.patch) | Verb paradigms, nominal gender, adverb groups and question determiners |
| [41](gg-continued-quotes.patch) | Quotations across sentence boundaries and punctuation of direct speech |
| [42](gg-clause-series.patch) | Clause coordination, inflection, verb frames, measures and names |

Patches 40 and 42 also require the lexical resources listed in the [GG source notices](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/NOTICE.md). Retain the attribution and license information for each data source.

The Explorer reads the user-supplied grammar through ACE. Rebuild the
image and the optional human-sense index to substitute a compatible
modified grammar. No frozen grammar image is included in this repository.

Patches 26, 27, 32 and 42 require the three [Wiktionary-derived files](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/wiktionary.md) from GG 1341 (CC BY-SA 4.0). See the build instructions in the README.
