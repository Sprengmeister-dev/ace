# A speculative first tree with Jev and GG 1337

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
