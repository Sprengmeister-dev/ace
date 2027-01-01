# ACE startup, chart memory and throughput

## Build and operation

Build ACE and compile GG as described in the [README](../README.md).
The startup optimization requires recompiling the image once with
`-G`. An older image can still be loaded. It uses the runtime rule
filter and the original dynamically loaded quick-check extractor.

* The compiler unifies every rule with each root instance once, packs
  the answers into bits and stores them with the first-daughter type
  vectors and quick-check instructions at the end of the image.
  Root selection with `-r` still happens at runtime. Rule headers sit
  together so scanning their flags touches fewer private pages.
  The image is still native to the platform and must come from a trusted
  source. `--check-chart-plan` recomputes the table and vectors for
  verification outside the timed runs.
* Lexical expansion visits candidate rules in grammar order using the
  existing filter. Large anchored alternations of literal words with
  one capture and an optional literal suffix use sorted string slices.
  Other regular expressions continue to use Boost.
* For deferred binary syntax, ACE checks cycles and reads the next
  daughter's types from the live unification, skipping the same arcs
  as packing. It materializes the feature graph on demand. Modes that
  need a complete copy use the existing path. `--eager-active` disables
  deferred construction. The per-chart vector cache compares all entries
  and is cleared before the underlying arena can be reused.
* The Explorer sends ordinary analyses to one serialized ACE process.
  Each input is parsed anew. ACE terminates each output stream's response
  with a NUL byte under `--explorer-frames`. A change of options, binary
  or grammar starts a new process. The worker retires on failure, a
  skipped input, a reported resource limit, a chart of at least 128 MiB,
  256 requests or 30 seconds idle. Feature inspection and word-class
  estimation use isolated subprocesses. Set `ACE_EXPLORER_ONESHOT=1` to
  use a fresh process for every request. An older binary that rejects
  the protocol falls back to this mode automatically.

To use a separate build without changing the desktop installation, put
`ace`, `gg.dat` and the optional Explorer indexes in one directory and run

```sh
export ACE_EXPLORER_BUILD=/absolute/path/to/build
python3 explorer/server.py --port 8766 --open
```

## Reproduction

Use the same grammar sources and the same native build flags for both
images. Set OLD and OLD_IMAGE to the previous executable and its image.

```sh
python3 apple-silicon/benchmark_startup.py "$OLD" "$OLD_IMAGE" build/ace build/gg.dat
python3 apple-silicon/check_chart_memory.py build/gg.dat --reference "$OLD" --reference-image "$OLD_IMAGE" --ace build/ace
export LC_ALL=en_US.UTF-8
/usr/bin/time -lp build/ace -g build/gg.dat -n 1 \
  -r 'utterance-v-scnd utterance-turn-seq utterance-coord' \
  --max-chart-megabytes 900 --max-unpack-megabytes 900 --timeout 14 < sentences.txt >/dev/null
```

Run the last command separately for each executable and image. Use a
single line for peak memory examples or the same file of distinct
sentences for throughput. The startup test alternates launch order and
uses twelve different sentences, sentence roots, `--report-both` and
a 501-reading cap. It measures the parser through its pipes, including
reading the output. Browser rendering and Python tree conversion are
outside this measurement. The first sentence is excluded from the warm
median. Fresh processes can still benefit from an OS file cache.

## Measurements on Apple Silicon

Reference ACE `02108d2`, GG `2950207`, native arm64 builds on the same
Mac. The updated build verified 228,150 rule/instance combinations and
3,042 quick-check vectors. The following measurements use the default
parser settings described above. Each column represents one run.

| Short-sentence latency | Previous, fresh | Updated, fresh | Updated, reused |
|---|---:|---:|---:|
| First sentence | 341.3 ms | 36.8 ms | 31.6 ms |
| Median of the next 11 | 298.9 ms | 52.5 ms | 21.0 ms |
| Total for all 12 | 3906.5 ms | 801.3 ms | 437.0 ms |

The next table uses one fresh process per input with one requested
reading. All sizes are MiB. macOS reports separate values for peak
memory footprint and maximum resident set size (RSS). RSS includes
resident file-backed pages. ACE's own sentence arena counter excludes
the mapped grammar. These quantities cannot be added together.

| Input | Footprint before / after | Peak RSS before / after | Elapsed before / after |
|---|---:|---:|---:|
| Peter schläft. | 203.5 / 17.5 | 288.9 / 87.9 | 1.14 / 0.42 s |
| Der Mann sieht die Frau mit dem Fernglas. | 227.8 / 43.4 | 321.2 / 125.2 | 0.44 / 0.16 s |
| Relative clause below | 412.4 / 230.1 | 518.2 / 326.5 | 1.21 / 0.79 s |

> Der Mann, der gestern mit seiner Frau in die Stadt gefahren ist, hat mir erzählt, dass er dort einen alten Freund getroffen hat.

These individual times are sensitive to filesystem cache state. The
complete relative clause used 196,763 versus 195,841 KiB in ACE's arena.
Most of the footprint reduction comes from the grammar startup path.

### Batch comparison

For a local copy of the Leipzig news development split, use one sentence
per line, selecting positions 1, 51, 101 through 4951 in the same order.

```sh
python3 apple-silicon/check_chart_memory.py build/gg.dat --reference "$OLD" \
  --reference-image "$OLD_IMAGE" --ace build/ace --sample sentences.txt
```

The tool measures one process per batch and checks reading and chart
counts on all pairs that ran to completion. It reports skipped sentences
and resource limits separately. The counters cannot establish equality
of individual interpretations.

On the 100-line sample the previous build took 62.98 seconds and the
new one took 58.86 seconds, a 6.5% reduction in elapsed time. Each
run encountered three resource limits and skipped three lines. All
94 complete pairs matched on reading and chart counts. Their summed
arena counters were 8,756,555 and 8,722,845 KiB respectively, a
0.39% reduction. This single run measures throughput for the sample,
with no estimate of variation between runs. It is too small to draw
conclusions about the coverage of GG.

The fixed control suite also matched on 40 inputs at both one and 32
requested readings. Recovery after forced chart and unpacking limits
passed. The GG tests for name pairs, shared compounds, proper names
and family names exercised 388 cases.

### Experimental option

`--share-chart-templates` allows competing derivations to share parts
of private rule graphs. It is off by default and the Explorer never
requests it. The prototype reduced the number of limit hits from
three to one on the news sample. Five of 94 complete pairs differed
in internal chart counts despite matching numbers of readings at
the one-reading cap. Disabling binary template sharing eliminated
these differences on those five cases. ACE's generalization code
uses pointer identity, so the effects of additional sharing on
packing require further investigation before general use. None of
the main measurements above use this option.

## Search inside an individual sentence

See [the measured breakdown for GG 1337](SEARCH-PROFILE.md) for results, examples and limitations.

The search changes operate on ACE's packed chart. They do not impose a
beam, predict senses or stop at the first complete constituent.

* Each zero-width cell has an ordered list of initial rules. A bounded
  index stores the offsets passing the existing rule filter for a daughter
  rule at that position and direction. ACE scans the full list for
  generalized daughters, short lists and tracing. A different list
  length invalidates the entry. All remaining tests run in agenda order.
* Pair caches for quick checks use the ordered addresses of two immutable
  chart vectors. They distinguish joining from packing. A hash collision
  replaces the entry. Clearing the arena invalidates both caches.
* A failed packing comparison suggests a feature path for the next
  comparison between the same rules. This path is only a hint. ACE must
  find both paths on the current graphs and confirm that neither type
  subsumes the other. A miss, a string type or missing path falls back
  to ordinary graph comparison.
* Copying on change avoids writing an entire prospective node and then
  rolling it back. For a non-frozen chart node with unchanged type and
  arc set, the first changed child triggers allocation. The unchanged
  prefix is then taken from the original node. Shared children, variable
  identity and cycle detection still use ACE's generation markers.
  No result spanning two sentences is cached.

### Reproduce the search checks

Keep a reference binary built from `8c74646`. Use the same grammar image
for all runs. Build from the repository root.

```sh
./apple-silicon/build.sh
./apple-silicon/build.sh --verify-search
./apple-silicon/build.sh --profile
./apple-silicon/build.sh --profile-stages
python3 apple-silicon/check_chart_search.py build/gg.dat --reference "$OLD" --repeat 3
python3 apple-silicon/check_chart_search.py build/gg.dat --reference "$OLD" --ace build/ace-verify-search
```

The verification build repeats cached checks, including both directions
of subsumption. It checks skipped starter rules and runs the original
graph comparison for every path-based rejection. The Python check
compares complete ordered derivation strings and chart statistics.
It rejects a truncated enumeration, a resource warning or a changed
decision on a positive or negative control. It ignores the MRS field.

### Profile the same five complex inputs

```sh
export LC_ALL=en_US.UTF-8
PYTHONPATH=apple-silicon python3 -c 'from check_chart_search import LONG; print(*LONG, sep="\n")' > build/complex.txt
for mode in profile profile-stages
do
  build/ace-"$mode" -g build/gg.dat -n 501 --timeout 20 \
    --max-chart-megabytes 900 --max-unpack-megabytes 900 \
    -r 'utterance-v-scnd utterance-turn-seq utterance-coord' \
    < build/complex.txt > /dev/null 2> "build/$mode.log"
done
python3 apple-silicon/summarize_stages.py build/profile-stages.log --counts build/profile.log
```

The stage build measures wall time from engine initialization to shutdown
in a separate process. Use file input. Startup includes input waits and
between-sentence housekeeping. The timer pauses the enclosing stage while
a nested scope runs. Per-rule totals include nested work and overlap
the function breakdown. Allocation and cache counters use a separate
executable to avoid measuring the extra counter increments as parser
time. Use ordinary, uninstrumented executables for speed comparisons.
