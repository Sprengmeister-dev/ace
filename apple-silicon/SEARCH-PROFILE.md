# ACE search with GG 1337

The five complex inputs took **3.124 s before and 2.953 s after** the
search changes. That is about 5.5% less time, far from the target of
0.312 s. A smaller set of three sentences with one requested result
showed a larger gain. Enumeration on the full controls is the more
useful check for preserving analyses.

## What changed

The rule index skipped 13.57 million candidate pairs. The two caches
answered 5.88 million ordered quick-check queries. Rechecking a known
conflict path on the current graphs avoided 42,486 full comparisons.
The parser made about 40% fewer calls to its arena allocator. Cumulative
requested bytes fell by 51%. These figures include temporary allocations
and do not measure peak memory. The retained chart size barely changed.

The number of recursive visits in the copy routine stayed at 91.17
million. An unchanged node can still have a child affected by unifying
a shared variable elsewhere. In that case an identity check at the
parent alone cannot establish that the entire subtree is unchanged.
Similarly, two edges with equal quick-check vectors can still differ in
their variable bindings. Reusing a complete analysis based only on those
vectors could lose valid readings.

## Where the time goes

Chart construction and packing account for 88.1% of the instrumented
time. Finishing a unification in the chart alone costs about 21% of the
total. Eliminating that entire operation at zero cost would only yield
about 1.27 times the speed on this profile. The three most expensive
syntax rules handle complements, subjects and imperative subjects.
Together these account for 68,942 attempts and about 1.06 s, including
work also attributed to unification and graph construction.

A more promising target is to avoid building whole families of partial
phrases. A conservative preliminary analysis could propagate necessary
constraints from the permitted sentence roots and the two daughters
before constructing full feature structures. To reject a span safely,
the preliminary grammar must cover every derivation of the full grammar,
including unary chains, generalization packing and lexical alternatives.
The current version uses no such additional pruning.

## Controls

Both executables used the same grammar image and sentence roots on the
same arm64 Mac. The reference is `8c74646`. Timings below are medians of
three pairs of uninstrumented runs, alternating order. Each run starts
one process for the entire set. OS file caches may be warm. No sample
hit the 501-reading limit.

| Inputs | Derivations | Reference | Candidate |
|---|---:|---:|---:|
| 20 grammatical and ungrammatical controls, forward and reverse | 80 | 5.924 s | 5.383 s |
| Five complex cases | 39 | 3.124 s | 2.953 s |

The complete ordered derivation strings and chart counters agreed on
these inputs. Matching the sampled results cannot establish equivalence
for every input. No comparison of the semantic output was performed. A separate
verification build repeated cached decisions and checked each shortcut
against its original operation. See [reproduction commands](PERFORMANCE.md#reproduce-the-search-checks).

| Complex input | Readings |
|---|---:|
| Der Mann, der gestern mit seiner Frau in die Stadt gefahren ist, hat mir erzählt, dass er dort einen alten Freund getroffen hat. | 22 |
| Der Mann, der die Frau mit dem Fernglas gesehen hat, schläft. | 3 |
| Ich glaube, dass Karl für die große und Maria glaubt, dass Heinz für die kleine Lösung eintritt. | 7 |
| Wird der Mann von der Frau mit dem Fernglas gesehen worden sein? | 7 |
| Der Mann, der gestern mit seiner Frau in die Stadt gefahren ist, haben mir erzählt, dass er dort einen alten Freund getroffen hat. | 0 |

### First reading on news text

One run on 100 Leipzig news development sentences (every 50th line from
line 1 through 4951) took 55.45 s on the reference and 49.40 s on the
candidate. This 10.9% reduction is a single observation. Each run had
three resource limits and three skipped inputs. The 94 completed pairs
matched on chart and reading counts. The sum of reported arena sizes went
from 8,722,845 to 8,723,765 KiB (+0.01%). The test requested only the
first reading and cannot establish that all other readings agree.

```sh
awk 'NR <= 5000 && NR % 50 == 1' "$NEWS_DEV" > build/news-100.txt
python3 apple-silicon/check_chart_memory.py build/gg.dat --reference "$OLD" --ace build/ace --sample build/news-100.txt
```

## Detailed profile

5 inputs, 39 readings, 3576.6 ms of instrumented wall time.

### Execution phases

| Phase | ms | Share |
|---|---:|---:|
| chart | 2285.36 | 63.9% |
| packing | 866.24 | 24.2% |
| lexicon | 319.21 | 8.9% |
| unpacking | 53.68 | 1.5% |
| startup | 29.22 | 0.8% |
| input | 20.88 | 0.6% |
| output | 1.96 | 0.1% |

### Exclusive time by operation

Calls are charged to their innermost timed function. Startup includes housekeeping between input lines. Use a file as stdin to avoid measuring interactive waits.

| Phase | Function | Calls | ms |
|---|---|---:|---:|
| chart | `finalize_tmp` | 82,763 | 751.94 |
| chart | `unify_dg_tmp` | 223,431 | 738.43 |
| packing | `compare_graphs` | 93,154 | 432.12 |
| packing | `pack_edge` | 57,970 | 352.43 |
| chart | `parse_process_edge` | 178,009 | 304.44 |
| chart | `preview_active` | 71,800 | 292.12 |
| chart | `extract_qc` | 132,014 | 125.67 |
| lexicon | `lexical_lookup_into_chart` | 5 | 83.55 |
| lexicon | `unify_dg_tmp` | 157,818 | 76.75 |
| chart | `build_edge` | 134,016 | 52.96 |
| lexicon | `finalize_tmp` | 5,101 | 44.82 |
| lexicon | `apply_lexical_filtering` | 5 | 44.16 |
| packing | `packing_compare` | 133,160 | 37.56 |
| lexicon | `reduce_lexical_lattice` | 5 | 32.40 |
| lexicon | `lexical_parse_lattice` | 5 | 29.91 |
| unpacking | `finalize_tmp` | 1,914 | 25.29 |
| packing | `finalize_tmp` | 2,480 | 23.03 |
| startup | `initialize_engine` | 1 | 21.30 |
| unpacking | `unify_dg_tmp` | 4,447 | 19.58 |
| chart | `unify_and_build1` | 202,884 | 17.11 |
| packing | `block` | 8,304 | 16.34 |
| input | `parse_line` | 5 | 13.13 |
| startup | `clear_slab` | 10 | 7.83 |
| input | `apply_token_mapping` | 5 | 5.42 |
| lexicon | `extract_qc` | 5,101 | 4.70 |
| unpacking | `extract_mrs` | 39 | 4.25 |
| unpacking | `iterate_cell_root_hypotheses` | 5 | 3.47 |
| packing | `extract_qc` | 2,480 | 2.25 |
| output | `parse_show_result` | 39 | 1.96 |
| lexicon | `unify_and_build1` | 4,919 | 1.89 |
| chart | `recall_hyper` | 20,547 | 1.71 |
| packing | `compact_generalization_edges` | 5 | 1.57 |
| unpacking | `instantiate_hypothesis` | 5,521 | 1.10 |
| input | `unify_dg_tmp` | 6,960 | 1.05 |
| lexicon | `build_edge` | 3,773 | 1.04 |
| chart | `prepare_parse_chart` | 5 | 0.98 |
| packing | `record_packing` | 25,671 | 0.94 |
| input | `build_token_chart` | 5 | 0.56 |
| input | `preprocess_line` | 5 | 0.55 |
| input | `compare_graphs` | 796 | 0.16 |
| startup | `other` | 0 | 0.10 |

### Most expensive syntax rules

Inclusive time for rule applications, already included above. Attempts include unsuccessful unifications.

| Rule | Attempts | ms |
|---|---:|---:|
| `comp-h` | 27,663 | 409.99 |
| `subj-h` | 22,546 | 336.95 |
| `imp-subj-h` | 18,733 | 314.45 |
| `isect-h` | 9,749 | 127.02 |
| `h-subj-extraposed` | 7,216 | 74.52 |
| `recursive-ev-coord` | 17,673 | 63.46 |
| `v1-parenthesis-nodash` | 7,457 | 53.91 |
| `h-comp-extraposed` | 5,651 | 52.21 |
| `recursive-ev-coord-none` | 13,063 | 38.97 |
| `recursive-ev-coord-no_tense` | 16,983 | 37.25 |
| `h-comp` | 3,441 | 33.08 |
| `ucomp-h` | 2,417 | 32.78 |
| `isect-slash-intro-vfin` | 3,949 | 30.03 |
| `subj-slash-intro` | 3,667 | 29.95 |
| `scop-slash-intro-vfin` | 3,949 | 27.87 |
| `comp-slash-intro` | 3,573 | 27.71 |
| `eps-vcomp-0` | 1,724 | 25.76 |
| `v-fin-imperative` | 1,477 | 24.45 |
| `eps-vcomp-1` | 1,653 | 23.68 |
| `eps-vcomp-2` | 1,389 | 17.45 |

### Separate operation counters

Slab bytes sum allocation requests including rolled-back storage. They do not measure peak resident memory. A dash means no counter.

| Event | Reference | Current |
|---|---:|---:|
| `slab_calls` | 24,318,629 | 14,616,354 |
| `hops` | 19,356,143 | 21,143,852 |
| `deref` | 364,395,125 | 364,459,318 |
| `unify1` | 75,277,930 | 75,277,930 |
| `copy_ss` | 91,166,938 | 91,166,938 |
| `subsumption` | 51,382,092 | 43,964,131 |
| `slab_bytes` | 1,972,841,620 | 972,799,796 |
| `index_fills` | – | 3,096 |
| `join_hits` | – | 4,515,370 |
| `packing_hits` | – | 1,359,804 |
| `path_rejects` | – | 42,486 |
| `unchanged_arcs` | – | 64,482,273 |
| `pairs_skipped` | – | 13,568,581 |
