#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
[[ $(uname -sm) == 'Darwin arm64' ]] || { echo 'Run from a native Apple Silicon shell.' >&2; exit 1; }
cc=$(brew --prefix gcc@14)/bin/gcc-14
boost=$(brew --prefix boost)
mkdir -p build
if [[ ! -f build/repp.tgz ]]; then
    curl -fsSL https://sweaglesw.org/linguistics/repp-0.2.2.tar.gz -o build/repp.tgz
fi
echo '1b805ac7bc3a338f61e41f3cc651e9711e64f3ac86da606c262cee014055b721  build/repp.tgz' | shasum -a 256 -c -
work=$(mktemp -d build/ace.XXXXXXXX)
trap 'rm -rf -- "$work"' EXIT
mkdir -p "$work/src" "$work/compat/boost"
# Boost.Regex includes the C++ assertion header even in C translation units.
echo '#include <assert.h>' > "$work/compat/boost/assert.hpp"
cp -R *.c *.h Makefile csaw post "$work/src/"
tar xzf build/repp.tgz -C "$work"
flags="-O3 -g -std=gnu11 -fpermissive -fcommon -fno-strict-aliasing -fno-omit-frame-pointer -funsigned-char -I../compat -DMACOSX_GCC -I$boost/include"
out=ace
if [[ ${1:-} == --diagnose ]]; then
    flags="$flags -DGG_DIAGNOSE"
    out=ace-diagnose
elif [[ ${1:-} == --lexical-audit ]]; then
    flags="$flags -DGG_LEXICAL_AUDIT"
    out=ace-lexical-audit
elif [[ ${1:-} == --lexical-profile ]]; then
    flags="$flags -DGG_LEXICAL_AUDIT -DGG_LEXICAL_PROFILE"
    out=ace-lexical-profile
elif [[ ${1:-} == --jev-preview ]]; then
    flags="$flags -DACE_JEV_PREVIEW"
    out=ace-jev
elif [[ ${1:-} == --verify-search ]]; then
    flags="$flags -DACE_VERIFY_SEARCH"
    out=ace-verify-search
elif [[ ${1:-} == --profile-stages ]]; then
    python3 apple-silicon/profile_stages.py "$work/src"
    out=ace-profile-stages
elif [[ ${1:-} == --profile ]]; then
    python3 apple-silicon/instrument.py "$work/src"
    flags="$flags -DTIM_IN"
    out=ace-profile
fi
(
    cd "$work/repp-0.2.2"
    "$cc" $flags -Iinclude -c librepp/*.c
    ar rcs librepp.a *.o
)
(
    cd "$work/src"
    make -j6 ace CC="$cc" CFLAGS="$flags -I../repp-0.2.2/include -Ipost -DPOST -DUSE_HMM" \
        DELPHIN_LIBS= EXPORT_DYNAMIC_CFLAG= POST_LIBS=-lutil \
        REPP_LIBS=../repp-0.2.2/librepp.a BOOST_REGEX_LIBS="$boost/lib/libboost_regex.a -lc++"
)
cp "$work/src/ace" "build/$out"
file "build/$out"
