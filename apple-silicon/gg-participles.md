# When does *haben* describe an object state?

Research note for GG 1311 and ACE 0.9.34, December 2026. The implementation is
[gg-participles.patch](gg-participles.patch). It operates during unification in
the grammar. The Explorer's grouping algorithm and GG's `strictpunct` setting
are unchanged.

## The diagnostic

*Wird der Mann die Frau mit dem Fernglas gesehen haben?* had seven derivations
in four groups of equivalent Minimal Recursion Semantics (MRS) structures.

| Analysis | Before | After | What the PP modifies |
| --- | ---: | ---: | --- |
| Future perfect | 1 | 1 | *die Frau* |
| Future perfect | 3 | 3 | the seeing event |
| Lexical *haben* with a passive secondary predicate | 1 | 0 | *die Frau* |
| Lexical *haben* with a passive secondary predicate | 2 | 0 | the having event |

The last two groups assigned the woman to the object of lexical *haben*.
The passive participle *gesehen* contributed a separate seeing event. Its
patient was an unbound individual. An analysis of this form neither says
that the man saw the woman nor explains what state she is in.

Two controls matter. *Er hat das Fenster geöffnet* can report an opening
or describe the window's current state. *Ich will den Rechner repariert
haben* also allows someone else to do the repair. See Michael Cysouw,
[*Encyclopaedia of German diatheses*, §10.5.22](https://refubium.fu-berlin.de/bitstream/handle/fub188/41154/374-Cysouw-2023.pdf?isAllowed=y&save=y&sequence=1),
on the possessor passive and its contrast with the perfect. For the HPSG
problem of linking a secondary predicate to a participant, see Stefan Müller,
[*Depictive Secondary Predicates in German and English*](https://hpsg.hu-berlin.de/~stefan/Pub/depiktiv-2006.html).

## Hypothesis and implementation

The following is a working hypothesis for this grammar. In the object-state
use of transitive *haben*, a passive participle needs a possible state of
the object and must share its patient with that object. Being perceived
or loved does not by itself establish such a state. A blanket ban on a
participle next to lexical *haben* would also remove the window reading.

1. The transitive lexical entry `haben-t` identifies its `ARG2` with
   `ARG0.--STATE.--STATE-HOLDER` and requires `--STATE-REQ +`. Auxiliary
   `haben-aux-gen` carries no such requirement.
2. In `participle-secondary-predication-lrule`, the input participle's
   `HOOK.XARG` supplies the holder. In the passive transitive case this
   is the patient. Its event's `--STATE-OK` unifies with the host's
   `--STATE-REQ`. Thus in the state reading of *geöffnet*, the window is
   shared by *haben*, *öffnen* and `parg_d_rel`. The opener stays unspecified.
   The rule for ordinary adjectival depictives stays independent.
3. `nonresult-transitive-le` sets `--STATE-OK -` for six transitive senses
   of *sehen, hören, erblicken, beobachten, kennen* and *lieben*. These are
   sense annotations. Inflected forms, sentence templates, tense and word
   order play no part in the lexical choice. Unclassified senses remain
   underspecified. When the host makes no state demand, a minus is compatible
   with it. The private record is instantiated only where needed and omitted
   from the exported MRS.
4. `CAT.--SEC-HOST` obtains the modified event at intersective attachment
   and via the adjunct gap for fronting. The category is shared by coordinated
   participles. Scopal modification passes the link up, so *nicht gesehen*
   cannot evade the constraint. An intersective modifier can form a larger
   frame adjunct with its own category. This preserves *So gesehen hat er
   ein Problem* and *Er hat so gesehen ein Problem*. A first version using
   the modifier's external argument directly lost these readings.

The patch also supplies the missing irregular participle *geflochten* for
the existing stem *flecht*. This permits a positive control with a different
host, *Sie trägt die Haare geflochten*.

## A coverage failure that exposed a separate construction

In [UD German GSD](https://universaldependencies.org/treebanks/de_gsd/index.html)
training sentence `train-s1224`, the old grammar grouped *gehört* with the
adjectives after a colon. Removing that analysis exposed a gap. The intended
perfect needs to be complete **before** the colon.

The new `colon-adjective-list` rule combines a complete declarative V2 clause,
a literal colon and a coordinated predicative adjective phrase, as in
*Ich habe das Zimmer gesehen: hell und sauber.* The lowercase continuation
opens a separate token path. The ordinary punctuation and reported-speech
paths remain available. The colon contributes empty semantic lists.
`parenthesis_rel` connects the clause event to the coordinated supplement.
The adjectives share a referent whose identity is left to context. The rule
does not assume that the last noun is what the speaker is describing.

## Evaluation and limits

Run `python3 explorer/test_participles.py` after rebuilding. The checks
inspect derivations and semantic variables, including both PP targets,
the patient of *geöffnet*, a fronted participle, negation, coordination,
modal and relative clauses, frame adjuncts and the colon boundary.

The local comparison used the preceding four GG patches as baseline. The
four retained MRS strings for the diagnostic matched the original strings
including multiplicity. In a development set of 413 distinct inputs, 378
had at least one analysis before the change and 381 afterwards. The three
gains involve *geflochten*. These examples were used to develop the patch.

| Corpus selection | Inputs | Parsed before | Parsed after |
| --- | ---: | ---: | ---: |
| German GSD dev, all | 799 | 266 | 266 |
| [German HDT](https://universaldependencies.org/treebanks/de_hdt/index.html) dev, sample | 800 | 197 | 197 |
| German GSD train, lemma *haben* and XPOS `VVPP` in the same sentence | 730 | 167 | 167 |

For replication, use CoNLL-U sentence order, sample the HDT records with
Python's `random.Random(1311).sample(records, 800)` and pass the `# text`
fields to native ACE with `-n 1 -R --timeout 4 --max-chart-megabytes 900
--max-unpack-megabytes 900`. Compare the sets of successful sentence IDs.
No previously successful ID was lost. Counts include resource failures among
the unsuccessful inputs. The SHA-256 prefixes of the local files in table
order were `01e8e6749735`, `4f5572e341b2` and `6cb1b6000292`.

Coverage measures the existence of a parse. It cannot establish that all
legitimate readings survive. This pilot leaves unclassified verbs permissive,
so *Ich habe das Buch gelesen* still has an extra candidate. The distinction
between frame adjuncts and object states uses syntactic projection as a
proxy. Expanded participles may therefore still overgenerate. A fuller
analysis would need independent evidence about affectedness, possessor
datives, subject-oriented readings and context-dependent changes of state.
The construction does not encode the full semantics of a beneficiary.
Generation has not been evaluated.
