# Parallel full search and preview with Jev and GG 1337

## Full search

Across two live passes over eight constructed sentences, **all readings**
took 23.208 s with local ACE and 15.400 s with Jev and the parallel search
(1.51×). Both conditions returned the same ordered 498 derivations after
removing chart-local edge numbers. This is a small, passive-heavy sample.

The totals below include both passes. The assisted times include Jev latency
and competition from the preview. The first three cases kept a single full
search worker. The other five used four each time. The 1.63× aggregate gain
on those ten runs reflects parallel work. This comparison does not isolate
Jev's contribution to choosing a position. The aggregate ACE arena counters
for the full search rose by 60% over all 16 runs, excluding the preview.
Those counters sum allocations across workers, not peak RSS.

| # | Construction | Local full (ms) | Assisted full (ms) |
|---|---|---:|---:|
| 1 | Relative clause and reported speech | 1454 | 1547 |
| 2 | Relative clause with PP | 684 | 654 |
| 3 | Elliptical coordination | 664 | 646 |
| 4 | Future perfect passive | 2309 | 1241 |
| 5 | Passive with time and location | 5677 | 3235 |
| 6 | Passive inside relative clause | 2394 | 1769 |
| 7 | Passive question with relative clause | 6844 | 3572 |
| 8 | Declarative passive with relative clause | 3182 | 2736 |

### Additional controls

A separate live pass over ten more sentences took 11.173 s locally and
10.615 s assisted. The eight positive cases went from 5.712 to 4.013 s.
The two rejected inputs went from 5.461 to 6.602 s because an empty
partitioned search is checked by ordinary ACE, including diagnostics.
All 53 ordered derivations and both rejections matched. The inputs below
include alternative verbs, an active future, agreement failure and missing
final punctuation. These are individual observations without repetitions.

| Sentence | Local (ms) | Assisted (ms) | Readings | Full workers used for final list |
|---|---:|---:|---:|---:|
| Der Mann wurde gestern von der Frau nach dem Weg gefragt. | 1659 | 617 | 6 | 4 |
| Der Brief ist gestern von der Frau im Garten geschrieben worden. | 1394 | 726 | 6 | 4 |
| Ist das Buch von den Kindern in der Schule gelesen worden? | 309 | 366 | 7 | 1 |
| Das neue Auto wurde gestern von dem Mann in Berlin gekauft. | 428 | 364 | 8 | 4 |
| Die Frau ist gestern von dem Mann in der Stadt getroffen worden. | 711 | 574 | 6 | 4 |
| Der alte Mann wurde gestern von seiner Tochter im Krankenhaus besucht. | 131 | 183 | 4 | 1 |
| Die Tür wurde am Abend von einem Mann mit einem Schlüssel geöffnet. | 616 | 492 | 12 | 4 |
| Der Mann wird morgen mit seiner Frau in die Stadt fahren. | 464 | 691 | 4 | 1 |
| Die Kinder wurde gestern von dem Mann im Garten gefragt. | 2949 | 2819 | 0 | 1 |
| Wird der Mann von der Frau mit dem Fernglas gesehen worden sein | 2512 | 3783 | 0 | 1 |

### Why the partition covers every path

ACE assigns topologically ordered numbers to lattice vertices. A path from
the start to the end crosses a cut at position `k` exactly once on an edge
with `left <= k < right`. This includes arcs spanning multiple tokens. Each
such arc belongs to exactly one worker. All other arcs are available to every
worker. Identical descriptions stay together and their multiplicity is
preserved. The loop in `prepare_parse_chart` retains the original lexical
seed order. No worker uses a probability threshold to remove a path.

The scheduler looks for a form of *werden* in at least ten words. Of the
positions with at least four personal passive candidates, it chooses the
largest product of candidate count and Jev passive probability (minimum
probability 0.5). This is a scheduling heuristic. Each worker allows 400 ms
after lexical preparation for the shared answer. Its ACE chart and unpack
limits are 384 MB each. A missing answer or unsuitable position reverts to
ordinary ACE. The regular executable contains no candidate mask.

The coordinator checks identical lattice descriptions, process status,
reading counts, limits and fallback roots. It combines all readings by
ACE score, without deduplication. On failure, empty results, a cross-worker
score tie or more than 500 combined readings, ordinary ACE handles the
entire input. Feature inspection replays the owning worker and local rank.
The browser checks that the returned derivation matches the displayed tree.
The path argument establishes coverage at the lexical boundary. It does
not prove implementation equivalence of ACE packing on arbitrary grammars.

Run `python3 explorer/benchmark_jev.py --live --parallel --runs 2` with the
build described below. This makes up to 16 paid requests. The earlier
preview-only experiment is reproduced by omitting `--parallel`.

## Earlier preview-only measurements

In 24 live trials the time to the first available tree fell from a total of
31.504 s to 9.117 s (3.46×). Returning **all** readings took 35.144 s
without the extra process and 36.193 s with it, about 3% longer.

## Scope and interpretation

These are eight constructed sentences, with three runs each. The first
four informed the design. The next four stress related passive constructions.
This sample deliberately overrepresents passive clauses. It cannot estimate
corpus performance. The service used `jev-latest` and answers varied across
requests. No scores or parser outputs were cached for the timed runs.

Times below are medians in milliseconds. “One” requests one reading from
the ordinary ACE executable. “First” takes whichever completes earlier,
the speculative tree or the parallel regular result. The final two columns
show the complete Explorer search alone and with the preview. Each factor
divides the median for one reading by the median for the first available
tree. The [script](../explorer/benchmark_jev.py) contains the exact sentences.

| # | Construction | Trees | One | First | Factor | Full alone | Full in parallel |
|---|---|---:|---:|---:|---:|---:|---:|
| 1 | Relative clause and reported speech | 22 | 658 | 378 | 1.74× | 728 | 760 |
| 2 | Relative clause with PP | 3 | 338 | 268 | 1.26× | 385 | 329 |
| 3 | Elliptical coordination | 7 | 266 | 272 | 0.98× | 291 | 272 |
| 4 | Future perfect passive | 7 | 1062 | 222 | 4.78× | 1055 | 1079 |
| 5 | Passive with time and location | 24 | 2841 | 252 | 11.27× | 3600 | 2732 |
| 6 | Passive inside relative clause | 12 | 1182 | 810 | 1.46× | 1197 | 1403 |
| 7 | Passive question with relative clause | 86 | 2308 | 290 | 7.96× | 2587 | 3432 |
| 8 | Declarative passive with relative clause | 88 | 1303 | 284 | 4.59× | 1605 | 1563 |

The median of the 24 individual speed ratios was 2.49×. The median service
time among successful previews was 173 ms. One preview failed and two
arrived after the complete search. All three cases count at the full
parallel time. All 23 returned trees occurred in the reference set.
The full ordered derivations matched the corresponding independent run
in all 24 trials after removing chart-local edge IDs. This checks syntax
and order on the sample only.

In a separate offline replay of one set of Jev predictions, ACE reported
27,201–99,452 KiB of arena usage for the additional process. For sentence
5 the preview kept 32 of 201 lexical candidates and used 44,230 KiB,
while the regular search used 722,089 KiB. These are ACE allocator
counters from `dag.c`. They exclude the mapped grammar and do not measure
combined peak RSS. The regular process still builds its own chart.

## Reproduction

Use the same GG image and build options for both processes. The run above
used the GG 1337 release image and the regular binary at `9f4c7b2`. The
preview is a separate binary compiled with `ACE_JEV_PREVIEW`. Set
`ACE_EXPLORER_BUILD` if the two executables and image are outside `build`.
The command below sends up to 24 requests to TypeSafe and can incur costs.

```sh
./apple-silicon/build.sh --jev-preview
python3 explorer/benchmark_jev.py --live --runs 3
```

The script warms up both local workers once. They may recycle after large charts.
The order reverses on the second pass. For each sentence the script first
measures ordinary one-reading ACE, then ordinary full Explorer search and
then the two concurrent searches. It uses Swiss spelling, strict case and
sentence roots. Times include service latency and preview process startup.
They exclude browser rendering, loopback HTTP and the separate optional
ranking action. The standalone one-reading measurement ends at ACE output.
The preview also builds the Explorer tree. The order of the three conditions
is fixed, so variation from caches and competing CPU load is possible.
