# ACE 0.9.34 for Apple Silicon

This branch builds Woodley Packard's [Answer Constraint Engine](https://github.com/delph-in/ace) from the upstream [0.9.34 tag](https://github.com/delph-in/ace/tree/ace-0.9.34). It includes a native macOS build, optional profiling counters and a regression test for the German GG (1311) grammar.

## Build and test

Use a native arm64 shell with Xcode Command Line Tools, Homebrew and Python 3. Run the following from the repository root.

```sh
brew install gcc@14 boost
./apple-silicon/build.sh
build/ace -g /path/to/gg/ace/config.parse.tdl -G build/gg.dat
echo 'Der Hund schläft.' | build/ace -g build/gg.dat -T
python3 apple-silicon/test.py --benchmark
```

The build downloads REPP 0.2.2 over HTTPS and checks its SHA-256 digest. To build offline, place the archive at `build/repp.tgz` first. The legacy C sources require permissive GNU C flags and emit warnings. The build uses a fresh copy of the source for each run. Temporary sources and binaries stay under `build/`.

Obtain [GG](http://svn.delph-in.net/trunk/dfki/gg/) separately. Recompile the grammar for this binary. Frozen images include architecture-specific code and depend on the mapped address. The Apple Silicon build uses 0x8000000000. Other platforms retain the original release address.

The four variadic calls to walk_dg in transfer.c now use pointer-sized null terminators. An integer zero caused an invalid pointer read when compiling GG trigger rules on ARM64. Upstream also has a [separate fix for this issue](https://github.com/delph-in/ace/commit/d8022f6).

## Regression check and profiling

The six sentences in [gg.txt](apple-silicon/gg.txt) produced 278 readings with GG (1311). Both builds were checked against the byte-for-byte MRS output of an Intel 0.9.34 build under Rosetta. To repeat the comparison, capture the other build's standard output with `-T` and the same corpus, then pass `--reference reference.mrs` to the test. The benchmark reports the median of seven warm runs after one warm-up, with semantic output redirected to the null device.

```sh
./apple-silicon/build.sh --profile
python3 apple-silicon/test.py --ace build/ace-profile
build/ace-profile -g build/gg.dat -T -i < apple-silicon/gg.txt > build/profile.txt
```

The profiling build enables ACE's TIM_IN timers and writes per-sentence operation counts to standard error. Slab bytes measure cumulative requests including reused storage. Recursive copy calls may share existing structures. These counters do not measure physical memory traffic. Use the ordinary build for latency measurements.

See [LICENSE](LICENSE) for the upstream terms.
