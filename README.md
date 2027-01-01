# ACE 0.9.34 for Apple Silicon

This branch builds Woodley Packard's [Answer Constraint Engine](https://github.com/delph-in/ace) from the upstream [0.9.34 tag](https://github.com/delph-in/ace/tree/ace-0.9.34). It includes a native macOS build, optional profiling counters and regression tests for the German grammar GG. The independent [GG 1341 grammar](https://github.com/Sprengmeister-dev/gg/tree/gg-1341) is available as a separate source release.

**Licensing.** [ACE and included libraries](LICENSE) have their own terms. ACE proper uses the MIT license. The forty-two GG patches contain material from GG, copyright DFKI GmbH and contributors. The grammar and these patches are distributed under the [LGPLLR](apple-silicon/LICENSE.GG), without warranty. See the [change and attribution notices](apple-silicon/GG-NOTICE.md).

## Build and test

Use a native arm64 shell with Xcode Command Line Tools, Homebrew and Python 3. Run the following from the repository root.

```sh
brew install gcc@14 boost
./apple-silicon/build.sh
git clone --depth 1 --branch gg-1341 https://github.com/Sprengmeister-dev/gg.git build/gg
python3 explorer/passive.py build/gg/lexicon.tdl
build/ace -g build/gg/ace/config.parse.tdl -G build/gg.dat
build/ace -g build/gg.dat --check-chart-plan
echo 'Der Hund schläft.' | build/ace -g build/gg.dat -T
python3 apple-silicon/test.py --benchmark
```

The build downloads REPP 0.2.2 over HTTPS and checks its SHA-256 digest. To build offline, place the archive at `build/repp.tgz` first. The legacy C sources require permissive GNU C flags and emit warnings. The build uses a fresh copy of the source for each run. Temporary sources and binaries stay under `build/`.

The GG 1341 tag includes patches 1–42. No additional patches are needed. Recompile the grammar for this binary. Frozen images include architecture-specific code and depend on the mapped address. The Apple Silicon build uses 0x8000000000. Other platforms retain the original release address.

### Alternative build from GG 1311

To reproduce the grammar from the [upstream source snapshot](https://github.com/Sprengmeister-dev/gg/tree/gg-1311), replace the clone and patch commands above with the following commands. Continue with the lexical index and compilation steps.

```sh
git clone --depth 1 --branch gg-1311 https://github.com/Sprengmeister-dev/gg.git build/gg
# Start with a clean GG 1311 tree. Apply each patch once in this order.
patch -p1 -d build/gg < apple-silicon/gg-labels.patch
patch -p1 -d build/gg < apple-silicon/gg-question-tags.patch
patch -p1 -d build/gg < apple-silicon/gg-punctuation.patch
patch -p1 -d build/gg < apple-silicon/gg-disambiguation.patch
patch -p1 -d build/gg < apple-silicon/gg-participles.patch
patch -p1 -d build/gg < apple-silicon/gg-adjunction.patch
patch -p1 -d build/gg < apple-silicon/gg-temporal.patch
patch -p1 -d build/gg < apple-silicon/gg-imperatives.patch
patch -p1 -d build/gg < apple-silicon/gg-case.patch
patch -p1 -d build/gg < apple-silicon/gg-swiss.patch
patch -p1 -d build/gg < apple-silicon/gg-reflexive-state.patch
patch -p1 -d build/gg < apple-silicon/gg-topics.patch
patch -p1 -d build/gg < apple-silicon/gg-compounds.patch
patch -p1 -d build/gg < apple-silicon/gg-comparatives.patch
patch -p1 -d build/gg < apple-silicon/gg-nominal-support.patch
patch -p1 -d build/gg < apple-silicon/gg-coord-ellipsis.patch
patch -p1 -d build/gg < apple-silicon/gg-hoehle.patch
patch -p1 -d build/gg < apple-silicon/gg-coord-series.patch
patch -p1 -d build/gg < apple-silicon/gg-ambiguity.patch
patch -p1 -d build/gg < apple-silicon/gg-dass.patch
patch -p1 -d build/gg < apple-silicon/gg-questions.patch
patch -p1 -d build/gg < apple-silicon/gg-attachment.patch
patch -p1 -d build/gg < apple-silicon/gg-garden.patch
patch -p1 -d build/gg < apple-silicon/gg-secondary.patch
patch -p1 -d build/gg < apple-silicon/gg-wh-coordination.patch
patch -p1 -d build/gg < apple-silicon/gg-wiktionary.patch
patch -p1 -d build/gg < apple-silicon/gg-lexical-coverage.patch
patch -p1 -d build/gg < apple-silicon/gg-lexical-residual.patch
patch -p1 -d build/gg < apple-silicon/gg-bare-singular.patch
patch -p1 -d build/gg < apple-silicon/gg-proper-names.patch
patch -p1 -d build/gg < apple-silicon/gg-scope-display.patch
patch -p1 -d build/gg < apple-silicon/gg-day-part.patch
patch -p1 -d build/gg < apple-silicon/gg-infinitives.patch
patch -p1 -d build/gg < apple-silicon/gg-abstract-case.patch
patch -p1 -d build/gg < apple-silicon/gg-abstract-nouns.patch
patch -p1 -d build/gg < apple-silicon/gg-nominal-heads.patch
patch -p1 -d build/gg < apple-silicon/gg-infinitive-conversion.patch
patch -p1 -d build/gg < apple-silicon/gg-news-coverage.patch
patch -p1 -d build/gg < apple-silicon/gg-news-syntax.patch
patch -p1 -d build/gg < apple-silicon/gg-lexical-contrasts.patch
patch -p1 -d build/gg < apple-silicon/gg-continued-quotes.patch
patch -p1 -d build/gg < apple-silicon/gg-clause-series.patch
for file in wiktionary.tdl wiktionary.tab wiktionary-senses.tsv property-adjectives.tdl place-adjectives.tdl multiword-places.tdl family-names.tdl tmr/registered-names.tdl tmr/us-given-names.tdl NOTICE.md; do
  curl -fLsS "https://raw.githubusercontent.com/Sprengmeister-dev/gg/gg-1341/$file" -o "build/gg/$file"
done
```

The label patch sets `recursive-label-path-in-label := SYNSEM LOC.` in `ace/config.tdl`. ACE otherwise looks under `SYNSEM LOCAL` when labeling the gap after the slash. Skip the patch if the setting already exists. Recompile the image after changing the configuration.

The four variadic calls to walk_dg in transfer.c now use pointer-sized null terminators. An integer zero caused an invalid pointer read when compiling GG trigger rules on ARM64. Upstream also has a [separate fix for this issue](https://github.com/delph-in/ace/commit/d8022f6).

### Non-ASCII letters in multiword entries

The lexical index compares the first component by wide characters.
The subsequent components in `morpho.c` now use the same case-insensitive
comparison when byte comparison fails on a non-ASCII stem. The token
lattice still records original case. GG uses those token constraints to
accept *Bad Überkingen* and reject *Bad überkingen*. Rebuild ACE and
the optional diagnostic binaries with the same sources when testing
these forms. The GG tests in `tests/multiword_places.py` cover the
case constraints and the full place inventory.

## Regression check and profiling

The six sentences in [gg.txt](apple-silicon/gg.txt) yielded 29 readings with GG 1327. In *Ich glaube, dass er morgen kommt.* the temporal modifier now has one derivation. The benchmark reports the median of seven warm runs after one warm-up, with semantic output redirected to the null device.

```sh
./apple-silicon/build.sh --profile
python3 apple-silicon/test.py --ace build/ace-profile
build/ace-profile -g build/gg.dat -T -i < apple-silicon/gg.txt > build/profile.txt
```

The profiling build enables ACE's TIM_IN timers and writes per-sentence operation counts to standard error. Slab bytes measure cumulative requests including reused storage. Recursive copy calls may share existing structures. These counters do not measure physical memory traffic. Use the ordinary build for latency measurements.

See the [timing breakdown and search checks](apple-silicon/SEARCH-PROFILE.md) and [commands for reproducing the measurements](apple-silicon/PERFORMANCE.md#reproduce-the-search-checks).

See the [ACE license](LICENSE) and the separate [GG license](apple-silicon/LICENSE.GG).

## ACE Explorer

Choose **Satzglieder / Constituents** for a school grammar view of the selected reading. Select a phrase to see word classes, form, function and grammar evidence. Try comparing the two readings of *Der Mann sieht die Frau mit dem Fernglas.* See the [German teaching notes and regression checks](explorer/satzglieder.md).

With a GG checkout that includes the Wiktionary import, the server reads
`build/wiktionary-senses.tsv` or `build/gg/wiktionary-senses.tsv`. Keep
the file from the same grammar build as `gg.dat`. Only glosses for the
current MRS predicates are returned. The German definitions link to
[Wiktionary](https://de.wiktionary.org/), via [Kaikki and Wiktextract](https://kaikki.org/dewiktionary/rawdata.html)
under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
Try *Der Marienkäfer schläft.* and *Er biss ins Gras.* Run
`node explorer/test_dictionary.cjs` to test the browser's sense switch
against the parser and the installed glosses.


Build the parser and GG image above with this checkout, then run the browser UI.

```sh
python3 explorer/server.py --open
```

On macOS, `./explorer/desktop.sh` creates a standalone launcher named **ACE Explorer** on the Desktop. Keep this checkout at its current path. The launcher starts the local Python service and opens the default browser. The service listens on 127.0.0.1:8765, runs ACE on demand and exits after 30 minutes without requests. Open tabs send a heartbeat. Local parsing needs no external services or additional JavaScript or Python packages. Optional Jev previews and ranking use TypeSafe over HTTPS.

The running service detects local changes to Explorer code, browser assets, the ACE executable, the GG image and its lookup tables. After the files settle and active requests finish, it restarts on the same socket. Open tabs check the server instance every five seconds and when they become visible. Each tab keeps its input across the reload and reruns a submitted sentence. Unsubmitted drafts stay unsubmitted. The service does not fetch updates or rebuild the grammar. Run `python3 explorer/test_restart.py` to test repeated updates on a temporary local port.

**Jev preview and parallel search.** Build the additional executable with
`./apple-silicon/build.sh --jev-preview` alongside the regular ACE binary.
The *⚡ Jev ↗* switch is on by default. *Analyze* and Enter submit the
sentence to TypeSafe for word class, verb form and auxiliary predictions.
When the result has distinct meanings eligible for ranking, the Explorer
also requests scores automatically. Both requests may incur API charges.
Turn the switch off before analyzing to keep subsequent searches local.
The browser remembers your choice. Opening or automatically restoring a
tab, replaying a teaching example with preset readings and requesting
estimated word classes stay local.

The full search starts immediately. A separate ACE process loads the same
GG image and prepares its lexical candidates while Jev answers. The candidates
stay on the machine. The preview worker tries a subset, asks ACE for one
reading and returns only a complete derivation under the selected root, case
and spelling settings. The heuristic can miss. It favors ordinary verb
arguments, personal passives and verbal PP attachment. The preview is
read-only and has no persistent rank. The full search alone supplies the
final list, feature requests and filters. It ignores late previews. The extra
process consumes CPU and memory, so a short or easy parse may take longer.
Only one preview runs at a time. The service skips previews exceeding
80 questions.

For longer clauses with ambiguous verb groups and PP attachment, the first
worker checks the actual lexical lattice. It can continue alone or distribute
the complete search across two or three processes. This includes active
perfects, past perfects, infinitives with modals or future auxiliaries and
passives. A unique promising position needs no network wait. Jev helps
choose among competing positions. *Parallel ACE* reports the worker count
and elapsed time. Chart edges sum work across workers. Every lexical path
remains eligible. On resource errors, ambiguous cross-worker score ties
or incomplete results the Explorer retries ordinary ACE.

ACE defaults to a **1.5 GiB (1536 MiB) sentence arena**. Chart building
and unpacking check the same allocation. The assisted search reserves
256 MiB for the preview and divides the remaining 1280 MiB between full
search workers. If necessary, ordinary ACE can retry with the full budget
after the preview exits. The mapped grammar, other process memory and the
browser are outside the arena. Rebuild both executables after updating.
The new partition protocol checks the worker count before syntax begins.

**Jev ranking.** When available, Jev order is the default with the switch
on. You can also select *Rank with Jev ↗* manually for a single result.
Both paths send the sentence and contrasting semantic facts to
[TypeSafe](https://docs.typesafe.ai/introduction) as one `choice` question to
`jev-latest` without a confirmation dialog. Local results appear immediately.
A remote failure leaves them available. Switching back to ACE order makes
no external request.

The Python service reads `TYPESAFE_API_KEY`, then a plain key in
`~/jev.txt`, then a macOS generic password named `api.typesafe.ai`.
Keep the key outside this checkout. The browser gets a single-use ticket
valid for ten minutes for one of the 16 most recent questions. Reordering
an already scored result reuses its scores.

Each percentage is a relative weight for one meaning among the presented
alternatives. Indistinguishable summaries share a weight, so repeated
trees should not be summed. ACE ranks, feature requests and the existing
reading filters remain available. Incomplete results, a single distinct
summary, more than 255 choices or a question larger than 32 KiB skip Jev.
Run `cd explorer && python3 -m unittest test_jev test_jev_preview test_jev_search` with a local GG image
to check the integration without sending a request. The parallel integration
test requires the preview binary. With Chrome, Playwright and a local
Explorer on port 8765, run `node explorer/test_jev_default.cjs` to check
the browser defaults, local mode, manual override and fallback with mocked
Jev responses. See the [Jev benchmark](apple-silicon/JEV.md)
for timings, tradeoffs and live reproduction instructions.

- Choose a German example or enter one sentence (up to 320 characters). The UI shows up to 500 analyses. Each parser request has a 45-second timeout.
- In Semantics, try *Er sah es immer noch nicht ein.* The four readings share two senses of *einsehen*. Select a sense to move to a matching ACE reading. The switch prefers an otherwise identical MRS and warns when this cannot be verified. Matching uses the word span and any separate particle span. The bilingual glossary in `explorer/glossary.js` covers 46 senses across 22 headwords. Only glossed contrasts in the loaded readings are offered. Raw MRS, argument frames and original ACE ranks are preserved. Run `node explorer/test_senses.cjs` with the local grammar.
- The tree menu offers Compact, Teaching view and All rules. Teaching view follows the GG subject extraction rule through the original tree. For a fronted subject, it shows the verb phrase as VP and the verb as V. Other gaps, such as a fronted object, keep their GG labels. Hover over VP to see its original label. The browser remembers the chosen view. SVG exports reflect the displayed labels, while the feature inspector and JSON retain the grammar's analysis.
- The legend shows the categories in the displayed tree. Colors follow the constituent before the slash. For example, *EPS/ADV* is purple for an empty verb position and *ADV* is pink for an adverb. In comparison mode gray identifies shared nodes.
- **Literatur / Literature** is an optional tree toolbar switch, off by default and saved locally. Select a marked word above the tree to see the construction, its evidence and links to papers, chapters or publisher records. Select a topic from **Alle Phänomene / All phenomena** to narrow the highlights. In *Dem Ingenieur ist nichts zu schwer.* select *Ingenieur* for both the prefield and the dative of judgement. Try *Hoffentlich sieht uns keiner und zeigt uns an.* for two studies of subject gaps. The [German catalogue](explorer/literatur.md) lists examples by topic and the ACE rank of a matching analysis. Refresh it with `node explorer/test_literature.cjs --catalog`. The curated references cover selected constructions and can describe alternative analyses. Only following an external link contacts the publisher or host. Each comparison pane uses its own derivation, independently of the Links switch. Extend `studies`, `studyTopics` and `studyAnchors` in `explorer/semantics.js` and run `node explorer/test_literature.cjs` and `node explorer/test_dependencies.cjs`.
- **Bezüge / Links** draws reading-specific dependencies below the words. Try *Er sah es immer noch nicht ein.* Purple links require a separate particle leaf and a matching event in the MRS. Blue brackets follow the finite verb and its verbal complement within a single clause. Dashed green links require a fronting construction and an unambiguous predicate argument. For example, *Was hast du gesagt?* has two links ending at *gesagt*. Hover, tap or focus a link for its evidence. The overlay is selective and leaves the original derivation intact. Folded phrases retain external links. Run `node explorer/test_dependencies.cjs` against the installed image.
- Use the horizontal scrollbar or trackpad for wide trees. Drag the canvas to pan, use Ctrl + wheel to zoom, or use the frame button to fit the entire tree.
- Click the plus or minus below a phrase to expand or fold it. Click a word at the bottom of the tree to open its lexical entry for the selected reading. Click a node to inspect its ACE feature structure. Compact nodes group unary chains. Use the inspector menu to choose the exact rule in the chain. Coindex numbers are local to one structure.
- Compare two ranks and jump between differences. Colors identify differences in local rule name, category, token span, daughter boundaries or lexical form. This comparison does not test equality of every feature value.
- Export the visible tree as SVG, the selected MRS strings as text or the complete result set as JSON. On-demand feature structures are available separately via the copy button.

### Capitalization

GG checks capitalization by default. The **Aa** button beside the input switches the check off or on and repeats the analysis. Reloading restores the default. The same setting applies to subsequent inputs, lexical retries and feature matrices. The API accepts a boolean `strictCase` in `POST /parse` and defaults to true.

The [tenth grammar patch](apple-silicon/gg-swiss.patch) adds Swiss spelling alternatives to the grammar and corrects strong verb inflection. *Ich weiss nicht, worüber sie sich unterhalten haben.* and its *weiß* counterpart each yield three derivations in two groups after the [eleventh patch](apple-silicon/gg-reflexive-state.patch). It excludes the reflexive object-state analysis of transitive *unterhalten* and preserves both perfect readings. The Explorer displays the original word and its character span.

[Patch 24](apple-silicon/gg-secondary.patch) separates time and place settings from depictives and requires a referential subject for adjectival secondary predication. Participles on nominal and PP copulas share their holder with the subject. Object states with lexical *haben* are tested independently. The same patch licenses intervening complements and bare predicate roles as in *Er ist verletzt Weltmeister geworden*. The last smoke input now yields 22 trees in five MRS groups. See [the Explorer test](explorer/test_explorer.py).

[Patch 23](apple-silicon/gg-garden.patch) extends local PP attachment and separates short D-relative answers from ordinary roots. The optional ACE setting `fallback-parsing-roots` defers these answers until no ordinary analysis survives unpacking. Use `-r fragment-d-relative` to inspect them separately. Explicit roots override this preference.

The Explorer switch **Nur Sätze / Sentences only** limits ACE to `utterance-v-scnd utterance-turn-seq utterance-coord`, including for feature requests. It is off by default and saved in the browser. Standalone phrases and dependent questions are excluded when enabled. See [the tests](explorer/test_fragments.py).

[Patch 42](apple-silicon/gg-clause-series.patch) supports [independent verb complexes in coordinated clauses](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/news-syntax.md#stand-qf2-am-1-januar-2027) and expands inflection, verb frames, compounds and names. Refresh the lexical files as shown above.

[Patch 41](apple-silicon/gg-continued-quotes.patch) supports [quotations across sentence boundaries](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/news-syntax.md#satzgrenzen-innerhalb-direkter-rede) with strict punctuation.

[Patch 40](apple-silicon/gg-lexical-contrasts.patch) updates [verb paradigms, nominal gender, adverb groups and question determiners](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/news-syntax.md#stand-z3-am-1-januar-2027).

[Patch 39](apple-silicon/gg-news-syntax.patch) adds [coordination, nominal projections, everyday verbs and time expressions](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/news-syntax.md).

[Patch 38](apple-silicon/gg-news-coverage.patch) extends [news coverage](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/news-coverage.md) for names, nominal groups, verb frames, coordination, measures and dates. Fetch the accompanying lexical data and source notices as shown above.

[Patch 37](apple-silicon/gg-infinitive-conversion.patch) introduces [productive infinitive conversion](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/infinitive-conversion.md), improves [nominal and prepositional constructions](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/chart-repairs.md) and constrains punctuation inside quantities and time expressions.

[Patch 36](apple-silicon/gg-nominal-heads.patch) adds [noun paradigms, independent nominal senses and hyphenated compounds](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/nominal-heads.md).

[Patch 35](apple-silicon/gg-abstract-nouns.patch) adds [bare abstract noun senses and inflection](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/abstract-nouns.md). Refresh the dictionary files as shown above.

[Patch 34](apple-silicon/gg-abstract-case.patch) adds [case and selection for bare abstract nouns](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/abstract-case.md).

[Patch 33](apple-silicon/gg-infinitives.patch) adds [infinitive conversion, bare abstract subjects and the valence of *veranlassen*](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/infinitives.md).

[Patch 32](apple-silicon/gg-day-part.patch) adds [day parts and quantity determiners](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/day-part.md) and extends [bare singular constructions](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/pnc.md). Refresh the dictionary files as shown above to include the updated food entries.

[Patch 31](apple-silicon/gg-scope-display.patch) updates the grammar version to GG 1330. The Explorer shows [the property selected by *bleiben*](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/stay.md#anzeige-im-ace-explorer) once and retains both scope references in the evidence panel.

[Patch 30](apple-silicon/gg-proper-names.patch) adds [names and contextual Roman numerals](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/proper-names.md) and constrains predication with *bleiben*.

[Patch 29](apple-silicon/gg-bare-singular.patch) licenses selected bare singulars, constrains role predicates and handles the irregular comparative *besser*. See the [analysis and corpus results](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/bare-singular.md).

[Patch 28](apple-silicon/gg-lexical-residual.patch) expands lexical coverage, handles numeric compounds and preserves argument roles across particle-verb word orders. See the [study and tests](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/lexical-residual.md).

[Patch 27](apple-silicon/gg-lexical-coverage.patch) extends lexical coverage and licenses [dative judges](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/lexical-coverage.md). The Explorer shows whose perspective sets the threshold in *Dem Ingenieur ist nichts zu schwer.* Use the matching GG 1341 dictionary tables.

[Patch 26](apple-silicon/gg-wiktionary.patch) integrates the [German Wiktionary data and sense glosses](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/wiktionary.md) distributed under CC BY-SA 4.0 with GG 1341.

[Patch 25](apple-silicon/gg-wh-coordination.patch) links a reduced follow-up question to the overt event (see the [study and tests](https://github.com/Sprengmeister-dev/gg/blob/gg-1341/docs/wh-coordination.md)), as in *Wann schläft er, und wo?* It also licenses comma-separated question lists and mixed adverbial and prepositional questions. The Explorer connects the understood verb to the remnant and shows the open values on the same event card.

The Explorer uses the variable bound by each question word to distinguish time, location, reason, manner, degree, origin and destination. For example, *Wann hast du ihn gestern gesehen?* asks for a time even though *gestern* already restricts the answer to a day.

[Patch 22](apple-silicon/gg-attachment.patch) gives *Er fragte mich nach dem Weg.* one analysis for the question topic and one for an independent modifier. *Was wurde ich gefragt?* gets one passive analysis. The Explorer displays the question word and distinguishes an omitted agent from the requested information. If a modified participle also admits a secondary predicate with nominal *werden*, the default order favors a double-object passive at the same verb span with an explicit addressee and content. All original ranks remain available. See the [study and controls](https://github.com/Sprengmeister-dev/gg/blob/gg-1322/docs/fragen-anbindung.md).

[Patch 21](apple-silicon/gg-questions.patch) adds the missing accusative complements of *fragen*. Try *Der Mann, der mich fragte, sah mich.* or *Was hast du mich gefragt?* The Explorer distinguishes the addressee from the question content when both are expressed. See the [valence study](https://github.com/Sprengmeister-dev/gg/blob/gg-1321/docs/fragen.md).

[Patch 20](apple-silicon/gg-dass.patch) constrains extra *dass* clauses with *glauben*. The pronoun variant *Ich glaube, dass Karl für die große und sie glaubt, dass er für die kleine Lösung eintritt.* retains the shared reading. Compact and teaching views show the clauses (S), verb phrases (VP) and subordinate clauses (CP). The mark S · V ∅ indicates that the two clauses share the final verb. Click a node to inspect the ACE features or switch to the full view for the original grouping.

GG 1320 includes [patch 19](apple-silicon/gg-ambiguity.patch), which refines *glauben*, *eintreten*, possessives and clause attachment. Try *Ich glaube, dass Karl für die große und Maria glaubt, dass Heinz für die kleine Lösung eintritt.* The Explorer places the parallel analysis first when the tree and semantic links support sharing. Select ACE order to restore the original order. The numbers still identify the original analyses.

GG 1319 includes the [eighteenth patch](apple-silicon/gg-coord-series.patch) for recursive coordination and shared right edges. Try *Peter trinkt Bier, Maria Wein, Hans Wasser und Karl Tee.* The Explorer links all three gaps to *trinkt* and shows the events in sentence order. For *Karl tritt für die große und Heinz tritt für die kleine Lösung ein.* the shared reading supplies *[Lösung]* for Karl while keeping the two objects distinct.

GG 1318 includes the [seventeenth patch](apple-silicon/gg-hoehle.patch), which extends coordination following [Höhle (1983)](https://www.ling.uni-potsdam.de/~thiersch/Hoehle83.pdf#page=3). Try *Ich glaube, daß Karl den Kater füttert und Heinz den Hund.* The compact and teaching views group the two clauses and mark the understood verb with VP ∅. The feature panel shows the source rule. Full and comparison views retain the original ACE tree. Links also show shared subjects and split constituents.

GG 1317 includes the [sixteenth patch](apple-silicon/gg-coord-ellipsis.patch), which adds gapping and right-edge sharing. Try *Er hat roten und sie weissen getrunken.* in CH mode. In **Links** (*Bezüge*), a dashed orange arc ends at the position of the understood auxiliary. A pink arc marks the shared participle. The meaning view distinguishes singular and plural *sie* and shows both drinking events. For a shared object, try *Peter kauft und Maria liest das Buch.* and select the reading with both verbs linked to the book.

GG 1316 includes the [fifteenth patch](apple-silicon/gg-nominal-support.patch), which separates nominal ellipsis from comparison. Try *Peter lief schneller.* and *Er trinkt roten und sie trinkt weissen.* The Explorer shows each adjective with its own participant and preserves the original spelling.

GG 1315 includes the [fourteenth patch](apple-silicon/gg-comparatives.patch), which links a comparative to a local nominative standard. Try *Er lief schneller als der Mann.* The Explorer follows the shared semantic arguments to display the comparison.

The [thirteenth patch](apple-silicon/gg-compounds.patch) combines licensed left forms with inflecting nominal heads. Try *Die Spracherkennungssoftware funktioniert.* The MRS contains two linked compound relations. Recompile the image before testing.

The [twelfth patch](apple-silicon/gg-topics.patch) consolidates PP frames and enables direct nominal questions. Try *Ich weiss nicht, wovon sie geredet haben.* in CH mode and *Was hast du gesagt?* in either mode. Each has a single ACE derivation. The grammar also preserves a viewpoint alongside a topic in *Vom Balkon aus haben sie über das Buch geredet.*

Select **CH** (default) beside the input to allow both spellings. **DE** skips token mapping rules prefixed with `swiss_` via `--no-swiss-spelling`. Existing spellings in the GG lexicon remain available. The browser remembers this choice separately from interface language and capitalization. Rebuild ACE and the grammar and restart the Explorer when updating from an older version.

With the [ninth grammar patch](apple-silicon/gg-case.patch), *Lest das mal!* has two readings with the particle *mal*. One is a command and one is a declarative with an omitted subject. *Lest das Mal!* has five readings of the temporal noun. For comparison, the following command produces all seven readings.

```sh
echo 'Lest das mal!' | build/ace -g build/gg.dat -T --ignore-case
```

The option skips the grammar's `strict_case_` token and lexical filters. It preserves punctuation checks, original text and earlier lexical constraints. The grammar works with stock ACE in its default mode. Rebuild the ACE fork to use the comparison option. Run `python3 apple-silicon/check_capitalization.py build/gg-before-case.dat build/gg.dat --tests ../gg/tests` with a baseline built from GG commit `5d30a83` and the full GG checkout to compare 540 inputs.

### German question tags

The [GG 1311 patch](apple-silicon/gg-question-tags.patch) updates the four dormant question-tag schemata for GG's current MRS representation. Apply the patches in the order shown above, skipping any already installed. Run `python3 explorer/test_question_tags.py` after rebuilding.

Try *Der Mann sieht die Frau mit dem Fernglas, nicht wahr?* The tree groups the host and Q-TAG under TURN. The tag's ARG1 scopes over the host through a qeq constraint. The question has its own index, so the assertion retains its original sentence force.

The rules require a literal comma, a lowercase tag and one final question mark. They support *nicht wahr*, *oder*, *oder nicht* and *stimmt’s* (either apostrophe) after a complete verb-second clause, coordinated clauses or a predicative adjective such as *Schön, oder?* A verb-first yes/no question accepts only *oder nicht?* The geographical name *Oder* requires capitalization. Existing independent analyses, for example of *nicht wahr* as a negated adjective, remain available.

### Punctuation and reported speech

Apply [gg-punctuation.patch](apple-silicon/gg-punctuation.patch) after the two earlier GG 1311 patches. Rebuild the grammar for each ACE executable. Run `python3 -m unittest discover -s explorer -p 'test_*.py'` and `node explorer/test_semantics.cjs`. The patch targets parsing. Generation has not been validated.

The analysis follows the open problems in [Kilian, chapter 8](https://www.grin.com/document/114333). REPP preserves word boundaries and quotation marks. Token mapping retains alternative readings for a colon and for a spaced ASCII hyphen between capitalized stems. GG checks matching delimiters through QPAIR. Clause type and valence determine whether a reporting verb can take the quoted content. The parenthesis rules keep a local sentence force on PAREN so the surrounding clause retains its own final mark. The GG switch stays at `strictpunct`.

Try *Peter, wie sie meinte, schlief.*, *Er fragt: „Kommst du?“* and *Peter schläft (er kommt?).* An interrupted quotation currently needs one enclosing pair spanning the utterance and a matching internal pair with commas. Sentence titles with an internal question or exclamation mark and external punctuation have a dedicated apposition analysis. A single input can still have independent readings through GG's existing coordination and fragment rules.

### Clause coordination and predicative adjectives

Apply [gg-disambiguation.patch](apple-silicon/gg-disambiguation.patch) after the punctuation patch and rebuild each grammar image. The change affects the raw ACE derivations. The Explorer still displays all returned analyses.

In *Peter schläft – er ist müde.*, the second clause enters finite coordination. The imperative rule excludes verb-second clauses. GG distinguishes an empty lexical relation list on predicative *sein* from a verb's own relations without requiring both conjuncts to agree on auxiliary status. For identity clauses, the spelling of a bare nominalized adjective must support the nominal reading. An overt determiner still licenses ellipsis, as in *Er ist der Alte.* Run `python3 explorer/test_punctuation.py` to check the readings and their semantics.

The lexical filter checks the case of a single token against the spelling of a competing proper name. It suppresses *Sehr* for lowercase *sehr* only when another native entry covers the same span. A capitalized surname and mixed-case names such as *eBay* remain available.

Degree and temporal modifiers can attach directly to a predicative adjective. The grammar uses GG's `_V1-HD` to exclude a redundant attachment to its projection in a split verb construction. Secondary predicates require a verbal host. A bare adjective ending cannot supply the separator in *müde, hungrig und krank*. The entry for *rund* before a cardinal allows *die rund 100 Menschen* with the approximation applied to the number.

The changes can alter ACE's ranking. For cross-build comparisons with `--reference`, compile both images from the same patched grammar. For example, *Er ist sehr müde* has one analysis, while *Er ist sehr müde und hungrig* still allows two scopes for *sehr*.

### Perfect auxiliaries and object states

Apply [gg-participles.patch](apple-silicon/gg-participles.patch) after the disambiguation patch and rebuild each image. Run `python3 explorer/test_participles.py` to check both the derivations and their semantic arguments.

In *Wird der Mann die Frau mit dem Fernglas gesehen haben?* the instrument can modify the seeing event or the noun phrase. In *Er hat das Fenster geöffnet* the grammar also allows a state of the window. The [research note](apple-silicon/gg-participles.md) explains the distinction, the lexical pilot and its limits.

### GG 1314 and imperatives

The [eighth grammar patch](apple-silicon/gg-imperatives.patch) applies to GG 1313. It enables separated particles, explicit addressees and prefield constituents in imperative clauses. *Nun sieh mal einer an!* has the local sentence force `surprise`. *Nun sieh mal einer das an!* has `comm` with *das* as object. Both retain imperative morphology. The Explorer uses the ACE reading to select the explanation in German or English.

The [full GG 1314 source checkout](https://github.com/Sprengmeister-dev/gg/tree/5d30a83c637449847c09558fe957b344f6e36e79) includes a [research note](https://github.com/Sprengmeister-dev/gg/blob/5d30a83c637449847c09558fe957b344f6e36e79/docs/imperatives.md) and 65 focused cases alongside the earlier 128 tests. Reproduce the per-sentence comparison using `python3 apple-silicon/check_imperatives.py build/gg-1313.dat build/gg-imperatives.dat --tests ../gg/tests` with an unpatched GG 1313 image, a candidate at commit `5d30a83` and the GG 1314 tests. The two source tables are part of the full checkout. The grammar patch only contains files needed for parsing.

### GG 1313 and temporal modifiers

The [seventh grammar patch](apple-silicon/gg-temporal.patch) applies to GG 1312. It corrects temporal attachment, coordination of predicates and spaced compound separators. *Heute ist der Mann extrem müde.* now has a single analysis with the adjective phrase *extrem müde*. Run `python3 build/gg/tests/regression.py --ace build/ace build/gg.dat` with the full GG 1313 checkout. The [research note](https://github.com/Sprengmeister-dev/gg/blob/gg-1313/docs/temporal.md) explains the [comparison](apple-silicon/check_temporal.py).

### GG 1312 and passive readings

[gg-adjunction.patch](apple-silicon/gg-adjunction.patch) restricts repeated attachment sites in auxiliary chains. With *Wird der Mann von der Frau mit dem Fernglas gesehen worden sein?* ACE now returns seven derivations for seven distinct semantic structures. The [research note](apple-silicon/gg-adjunction.md) explains the constraint, counterexamples and comparison with GG 1311. Run `python3 explorer/test_adjunction.py` after rebuilding.

In the Explorer, **Passive ranking** brings the two readings in which the woman sees the man to the front. For an explicit *von … aus*, the complete viewpoint expression gets priority. **ACE order** restores the parser’s order. The control appears when the preference distinguishes readings. The browser remembers the setting. Original ranks, scores and group IDs remain available in either order.

Run `python3 explorer/passive.py /path/to/gg/lexicon.tdl` after updating the lexicon and restart the server. This generates a local index of human senses in `build/gg-human.json`. Without it the ranking can still recognize first and second person and explicit viewpoints.

### When no reading is found

The Explorer highlights potential causes in German and English. It can quote the word reported in a lexical gap and check small changes to capitalization, spelling, compounds, punctuation, articles or verb forms. Only a variant that ACE parses under the current settings is shown. The check is local and limited to 12 candidates in a single batch with a 1.5 second budget. A successful variant suggests a possible change. The original sentence may also be grammatical. The input changes only when the user selects the variant. Successful parses, including guesses about proper names, do not trigger this diagnostic.

### Optional local retry

After a failed parse the Explorer can offer a second attempt. Train the local model from [UD German GSD](https://universaldependencies.org/treebanks/de_gsd/index.html) training data ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). The second command optionally indexes the installed GG noun stems.

```sh
python3 explorer/word_classes.py /path/to/de_gsd-ud-train.conllu
python3 explorer/word_classes.py --lexicon /path/to/gg/lexicon.tdl
```

Restart the local server after changing the model. The files stay under `build/`. The training file used here has SHA-256 `6cb1b600029292fb7bf60531a1d6d7824544791d732c0f7abae8102a2ac337bf`. The repository ships neither corpus nor weights.

The retry sends the same token boundaries and punctuation to ACE in YY format. It estimates STTS tags for open-class words only. If REPP cannot be aligned to the input, the retry stops. For *Arbeits- und Freizeit*, a noun can be restored only when both compounds and a unique shared head occur in the local stem index. This is a lexical hypothesis. The tree shows the original wording and the expandable notice lists the forms and tags supplied to ACE. These hints can produce incorrect readings. They are never used automatically in regular parses.

### Exploring a reading

Open **Semantics → Plain language**. Select a participant, event or modifier to read its explanation. The diagram follows shared MRS arguments, so a phrase such as *mit dem Fernglas* can appear under the verb in one reading and under a noun in another. The comparison link selects a reading with a different attachment when available. **Behind the scenes** shows the supporting predicates and highlights the linked identifiers. **MRS details** lists every relation and the scope constraints. **Raw data** preserves the exact ACE output.

The heading reflects the selected reading. For multi-clause sentences, follow the numbered links between predicates. Clause quotations come from the corresponding syntax tree. The links themselves follow shared MRS arguments, coordination indices, labels and qeq constraints. **All relations and their scope** includes entries without surface words and predicates without a dedicated explanation. Select an entry to inspect its evidence.

The prompts use GG verb frames when available. An open role means that this reading does not give an explicit referent. Where another reading fills the same role of the same predicate, you can compare the two. The view makes no guesses about who a pronoun refers to without a shared reference. No text is sent to an external service. Run `node explorer/test_semantics.cjs` with a built parser and the question-tag patch to check the view against live ACE readings.

### Filtering spurious ambiguity

The filter above the analysis list remembers your choice on this device. **All analyses** keeps the ACE order. **One per meaning** shows the highest-ranked analysis of each MRS group. **Grouped** lets you expand individual groups and compare their syntactic alternatives. Search uses original ranks and rule names. The full JSON export retains every loaded analysis.

For *Peter trinkt Bier, Maria Wein und Hans Wasser.* the Explorer defaults to **Mass noun as singular**. A bare object of *trinken* may have the same form in both numbers. Even when the verb is understood, the filter follows its MRS object index. It hides a plural only when the same lexical derivation with a singular zero article and otherwise identical MRS is available. Explicit quantities such as *zwei Wasser* are protected. The preference is reversible via **All analyses** and does not merge MRS groups or alter ACE ranks. Run `node explorer/test_mass.cjs` for the regression examples.

The server compares the structures of the loaded MRS readings. It preserves predicates, constants, typed variables and properties, shared references, argument roles, top and index, scope and individual constraints. Variable IDs, relation order and character offsets do not affect grouping. This checks structural equivalence, not every possible paraphrase. For unsupported notation or highly symmetric cases that exceed the search budget, the server groups only exact text matches. Run `python3 explorer/test_mrs_groups.py` to test the comparison.

### Parser output

When ACE reports tree labels or on-demand matrices, it reapplies syntactic rules to propagate the selected reading’s constraints to the daughters. This resolves locally ambiguous forms such as *die Frau* in *Der Mann sieht die Frau*. The shared parse hypotheses remain unchanged. Context reconstruction takes extra time for labeled output, especially with hundreds of readings.

The CLI flag `--report-both` appends a tab and the labeled tree to the usual derivation. For the inspector, `-R -n N --feature-rank N` returns the selected derivation and one LUI-style AVM per node. The UI verifies the derivation before displaying the reloaded features. Run `python3 explorer/test_explorer.py` for the GG integration checks.

### Reading HPSG feature structures

Choose **DE** or **EN** in the main window or the feature panel. The browser saves the preference locally. The input language is German in either mode. Hover over, focus or tap a tree label, feature, type, shared value or MRS argument for a definition. Escape dismisses the tooltip. Rule names, raw output and copied feature structures retain ACE’s original notation.

The bilingual glossary lives in `explorer/glossary.js`. Run `node explorer/test_glossary.cjs` to check representative definitions. For generated intersection types like `g(614)`, the feature stream includes `TYPE name parent ...` lines. These names depend on the loaded grammar, so the viewer uses the actual parent types and local features to explain them.

The inspector renders ACE's LUI output as bracketed attribute–value matrices. The default **Kern** view selects GG attributes for readability. Click a +N control to reveal the remaining attributes at that level. **Semantik** focuses on SYNSEM.LOC.CONT when available. **Alle Merkmale** exposes the original paths including FIRST, REST, LIST and LAST. **AVM kopieren** always copies the original ACE notation.

- Click an underlined type to expand the corresponding submatrix. Click its italic heading to collapse it.
- Angle brackets abbreviate a list with a known end. An empty list and an underspecified list are distinct. A difference list is abbreviated only when its shared tail can be identified. Use the dots to inspect the underlying representation.
- Click a boxed number to highlight shared values and list their explicit paths in ACE's serialization. Selecting a path opens it in the full view. Tags are local to one node's AVM.
- Search by attribute, dotted path, type or tag such as `#18`. Full screen and font size controls are available for deep structures.

## Parser memory during enumeration

The slab allocator aligns a leaf DAG node at the next free pointer boundary.
For unpacking, ACE counts the daughter alternatives that pass the frozen-edge
and rule filters in each slot before allocating the decomposition array.
Both passes use the same predicate and preserve the enumeration order.

A local paired measurement used one GG image, sentence roots, one reading
and the same 900 MiB limits for both builds. Of 247 distinct coordination
controls, one stopped before chart construction and had no RAM reading.
For the other 246, ACE reported a median of 13,664 KiB before and 13,013 KiB
after the change. The sum of the per-input RAM readings fell by 4.38%.
This measures parser allocations on these controls only. Both builds
accepted the same 169 inputs and rejected the other 77.

### Deferred binary edges

In packed parsing, ordinary binary syntax rules still unify with their
first daughter and run the cycle check and packing restrictor. ACE saves
the quick-check vector and the information needed to replay that step,
without first copying the projected graph. When a second daughter gets
past the filters, ACE reconstructs the graph once and keeps it for later
attempts. This trades extra unifications for less memory in the chart.
Explicit hyperactive rules retain their own strategy. Lexical rules,
generation, quick-check training, unpacked parsing and LUI are excluded.

Use `--eager-active` to retain the intermediate graphs for comparison.
In both modes the ranked parser waits until daughter instantiation to
concatenate the surface strings of non-leaf hypotheses. Leaves supply
their own strings. No score threshold or reading cap is added.

Run `python3 apple-silicon/check_deferred.py /path/to/gg.dat` after
building. This compares the reading counts and chart statistics with
both settings across 20 GG examples in forward and reverse order. With
the development GG image, the two orders together used 3,254,006 versus
1,940,594 KiB at one reading and 3,275,410 versus 1,962,000 KiB at up to
32 readings. These sums of ACE allocation counters do not measure peak
process memory. Equal counts on these controls do not establish
equivalence for other inputs or grammars.

### Memory across sentences and during ranked enumeration

The non-interactive parser clears its sentence arena **before** reading
the next line. ACE retains at most 16 one-MiB slabs for reuse. LUI still
keeps the previous chart available for inspection. A two-way cache
with 8,192 sets shares immutable chart quick-check vectors only after
an exact comparison. The table is cleared with the arena, before lexical
processing can access a pointer from the previous sentence.

During enumeration ACE recycles detached agenda nodes and rejected
private candidates with one to eight daughters. A candidate that has
entered a second agenda or a cache stays alive. Rank expansion precedes
recycling. There is no additional pruning or change to the resource limits.

Keep a copy of the previous executable and run

```sh
python3 apple-silicon/check_chart_memory.py /path/to/gg.dat --reference build/ace-before
```

The test forces a chart abort and an unpacking abort between short
sentences. It also compares reading counts and chart counters at ranks
1 and 32 in both orders. The sums of ACE arena readings for the 40
inputs in each run fell from 2,014,138 to 1,905,552 KiB and from
2,036,932 to 1,928,242 KiB on the development image.

On a separate fixed GG image we sampled positions 1, 51, …, 4951 of
the Leipzig news development split, one worker, one reading, sentence
roots, 900 MiB and 45 seconds. The 94 cases that completed chart work in
both runs used 9,430,633 versus 8,405,847 KiB summed across inputs.
All 94 had the same reading and chart counts. Three had lexical gaps,
two still reached a limit and one additional sentence parsed. This
diagnostic uses a longer timeout than the coverage benchmark.

On development ID 17669, macOS `/usr/bin/time -l` reported peak RSS
of 953,450,496 versus 575,160,320 bytes (2.48 versus 2.60 s elapsed).
In a separate persistent process, after a short warm-up and that same
sentence, idle RSS was 933,872 versus 355,392 KiB. These are single-example
observations from the earlier one-process-per-request Explorer. The
current Explorer reuses ACE for ordinary requests. See the [startup,
memory and throughput measurements](apple-silicon/PERFORMANCE.md).

The Explorer caches only one key and byte offset per 128 TSV entries.
It reads the blocks requested by the current predicates. An unsorted
or duplicate-key dictionary falls back to a streaming scan. On the
115,772-entry development dictionary Python's traced retained memory
for a nine-predicate lookup fell from about 43 MiB to 0.09 MiB.
Run `cd explorer && python3 -m unittest test_gloss_index` to check
boundaries, replacement, legacy ordering and missing files.

## Optional GG chart diagnostics

Run `bash apple-silicon/build.sh --diagnose` to build `build/ace-diagnose`.
The normal ACE binary and grammar image can stay in place. The diagnostics
are intended for single-process parsing per stream with GG. The companion
GG script `scripts/chart_diagnosis.py` reads tab-separated stderr records
beginning with `@G` before each ordinary reading count.

* B gives the chart size and overflow count. X marks a skipped chart outside 2–96 vertices.
* V gives a vertex, outgoing character start and incoming end (negative means unavailable or conflicting).
* P gives start, end, active-in-the-chart passive edge count and up to 64 distinct HEAD types.
* F gives start, split, end, observed conflict count for this split, rule, zero-based daughter, feature path and two unordered types.

For F, only final daughter unifications of binary rules with a traceable
path are sampled. Each split retains up to three different rules. The observer
stores at most 32,768 splits, omits oversized strings and masks literal
type values. Failed predictions and quick checks are outside this trace.

The diagnostic build also samples up to 128 failed start symbol checks
(`@R`, root name, path and two types) and 128 failed daughter unifications
during reconstruction (`@U`, edge start and end, rule, zero-based argument,
path and two types) per chart. Offsets are chart vertices. Neither report
contains input tokens. A packed edge can be tested repeatedly. Aggregate
by sentence before counting. In particular, failure at a root on one
derivation leaves open the possibility of a later reconstruction failure
on a different derivation. Paths are relative to the unified daughter. An observed type
clash explains one rejected attempt. Successful parses can exhibit the
same clash. Tracing adds work and may affect resource-limited outcomes.

### Lexical diagnostics without parsing

Build with `bash apple-silicon/build.sh --lexical-audit` and run
`build/ace-lexical-audit -g IMAGE -R -n 1` on UTF-8 lines. This separate
binary enumerates all positions lacking a spanning lexical edge at the
ordinary lattice reduction step. It exits that step before syntactic
parsing. On stderr, a tab-separated `@L covered` marks lexical coverage,
ordinary gap diagnostics identify missing positions, and `@L end`
delimits one input. An end marker alone is an error or skipped input.
An ambiguous lattice position can have several spellings. ACE reports
a shortest outgoing token as a diagnostic clue. These positions need
not correspond one-to-one to words. The tool returns no trees and can
exit with status 255 even on an entirely covered vocabulary. The normal
ACE build retains its first-gap report and full syntax pipeline.

Build with `bash apple-silicon/build.sh --lexical-profile` for the second
observation point, after lexical filtering and optional supertagging.
Run `build/ace-lexical-profile -g IMAGE -R -n 1` with a GG image. After
a successful reduction the tab-separated records on stderr have the form
`@P start end codes`. Offsets are inherited from the lexical tokens.
Codes indicate noun (N), verb (V), finite verb (F), adjective (A),
adverb (W), preposition (P), determiner (D), particle (T), or coordinator
(K). R reports a named_rel predicate. A hyphen means none of these
categories applied. More than one code can apply to the same edge.
`@P skip` reports a sign without the required token or head information.
`@L profile` closes the profile and `@L end` delimits an input as above.
This mode emits no surface words in profile records. The ordinary ACE
error diagnostics may still contain words from the input.

### Faster grammar builds

The stand-alone compiler can distribute the rule compatibility checks
across processes. Use this option when building a grammar from TDL in
a single-threaded ACE process. The default is one process. The maximum
is eight, including the parent. This setting has no effect on parsing a
frozen image. Do not enable it in a multithreaded host using libace.

```sh
# From the ACE source tree on Apple Silicon
bash apple-silicon/build.sh
cc -std=c11 -O2 tests/rule-closure.c -o build/test-closure
build/test-closure
# From the GG source tree, with a reference image of this same grammar
ACE_RULE_WORKERS=4 ../ace-fork/build/ace -g ace/config.parse.tdl -G build/candidate.dat
python3 ../ace-fork/apple-silicon/check-rule-filters.py build/reference.dat build/candidate.dat
```

Each worker owns a disjoint set of rows and uses its own temporary
unification state. The parent waits for all workers before mirroring
the symmetric table. A failed worker aborts compilation. All three
packing modes still perform their own unifications.

The two kinds of reachability have different boundary conditions.
Left and right edge reachability includes paths of length zero. Chains
of lexical rules require a positive length and allow only lexical rules
without a spelling change in the interior. The implementation uses
Warshall's recurrence on sets of 64 bits. The standalone test compares
both modes with queue-based traversal, including graphs that span
multiple words and paths through cycles. The image check additionally
compares all ten active rule matrices byte for byte in native Apple
Silicon images generated from identical sources and configuration.
