# PP attachment and passive readings in GG 1312

GG 1312 is the December 2026 revision of GG 1311 in this fork. The
[grammar patch](gg-adjunction.patch) changes the derivations produced by
ACE. A separate [preference in the Explorer](../explorer/passive.py)
orders the surviving analyses. ACE stays at 0.9.34 and GG uses `strictpunct`.

## What accounts for the extra trees?

> Wird der Mann von der Frau mit dem Fernglas gesehen worden sein?

A free prepositional phrase (PP) can modify *gesehen*, *gesehen worden*,
*gesehen worden sein* or the phrase after `eps-vcomp-0` connects the cluster
to fronted *wird*. The seeing event has the same index throughout. For two
successive free PPs the left PP must attach at least as high as the right
one. This gives 4 + 3 + 2 + 1 = 10 trees for one meaning.

| Attachment of *von der Frau* | Attachment of *mit dem Fernglas* | GG 1311 trees | GG 1312 trees |
| --- | --- | ---: | ---: |
| Perceiver | Seeing | 4 | 1 |
| Perceiver | Woman | 1 | 1 |
| Modifier of the man | Seeing | 4 | 1 |
| Modifier of the man | Man | 1 | 1 |
| Modifier of the man | Woman | 1 | 1 |
| Free modifier of seeing | Seeing | 10 | 1 |
| Free modifier of seeing | Woman | 4 | 1 |

In the last two rows the perceiver is unspecified. A context might suggest
a viewpoint near the woman. The bare `_von_p_rel` supplies no evidence for
an elided *aus*. The explicit circumposition has its own relation.

## A local normal form

[Crysmann (2004), section 4.1](https://www.dfki.de/fileadmin/user_upload/import/3519_crysmann.pdf)
discusses high syntactic attachment and underspecified semantic attachment.
This experiment addresses the narrower case where auxiliary projections
share an event index.

* A preposition marks its head with `--PP-ADJ nf-pp`. In `isect-h` the
  phrase shares `LOC.--LOW-ADJ` with that mark on the left modifier.
* Perfect *haben* and *sein*, future *werden* and passive *werden* mark
  their verbal complement with `nf-aux`. Combining the two marks gives
  `nf-pp-aux`, which requires `--OVERT-FORM fin-sm`.
* At local combination, `vcomp-h-0` supplies the head's verb form.
  `eps-vcomp-0` supplies `*undef*` for an absent head. A nonfinite or absent
  selector therefore excludes this low PP attachment. The PP can still
  attach above that step. An overt finite selector allows the low site.

Applying the restriction at lexical selection lost *Mit dem Fernglas
gesehen hat er die Frau.* Checking the local combination leaves that fronted
constituent possible. Extending the restriction to overt finite selectors
lost two MRS structures in a relative clause. The rule leaves other
auxiliaries, selected PPs and the scopal modifier schema alone.

## A reversible preference

The Explorer aligns lexical entries with MRS predicates by character span.
It checks the passive marker `parg_d_rel` and the verb's `--PSV` value.
For each *von* token and verb it prefers a complete `_von-aus_p_rel`
linked to that event and the preposition. Otherwise it favors a human
referent of `_von_p_sel_rel` that fills the verb's first semantic argument.
For *sehen* that role is the perceiver. A free `_von_p_rel` on the same event
with a human referent moves down only with a competing selected reading.
A nominal attachment receives no penalty. Two PPs can independently supply
a perceiver and a viewpoint.

The human signal uses GG's explicit `KEYSORT` values `human`, `count-human`
and `mass-human`, plus first or second person in MRS. This is a heuristic.
Lexical coverage, context and other kinds of referents can limit its usefulness.
Ties preserve ACE order. The JSON field `readingOrder` contains one-based
ACE ranks or `null` when no preference applies. The original `analyses`
array, scores and group identifiers stay in ACE order. Only the loaded
analyses (up to 500) participate.

## Reproduction and limits

Follow the [build instructions](../README.md#build-and-test). Immediately
after applying the participles patch, save the baseline with
`build/ace -g /path/to/gg/ace/config.parse.tdl -G build/baseline.dat`.
Then apply the adjunction patch and finish the build. From the repository root run

```sh
python3 apple-silicon/check_adjunction.py build/baseline.dat
python3 explorer/test_adjunction.py
python3 explorer/test_participles.py
```

The [88 targeted inputs](gg-adjunction.txt) produced 1,183 trees before
and 623 after the change. Both images parsed 86 inputs. All 450 MRS groups
summed across sentences were retained. The check compares the full set of
canonical MRS structures for each sentence, including roles, variable
properties and scope constraints. It ignores character spans, variable
numbering and relation order. In the active *Wird der Mann die Frau mit dem
Fernglas gesehen haben?* four trees became two, preserving both attachments.

This is a parsing regression suite. MRS equivalence alone cannot establish
syntactic equivalence or guarantee coverage outside the sample. Generation
has not been evaluated.
