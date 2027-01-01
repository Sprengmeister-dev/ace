#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
d=$(mktemp -d build/cloud.XXXXXXXX)
mkdir -p "$d"/{src/{csaw,post},gg/{ace,pet,rpp,tmr,lkb},explorer,build,apple-silicon}
cp cloud/Dockerfile LICENSE "$d/"
cp *.c *.h Makefile cloud/scratch.patch build/repp.tgz "$d/src/"
cp csaw/*.[ch] "$d/src/csaw/"
cp post/*.[ch] post/Makefile "$d/src/post/"
g=../gg-public
cp "$g"/*.{tdl,tab,vpm,smi,fsr,mtr} "$g"/{tgrp.mem,Version.lisp,LICENSE,NOTICE.md} "$d/gg/"
cp "$g"/ace/*.tdl "$d/gg/ace/"
cp "$g"/pet/qc.tdl "$d/gg/pet/"
cp "$g"/lkb/nogen*.set "$d/gg/lkb/"
cp "$g"/tmr/*.tdl "$d/gg/tmr/"
cp "$g"/rpp/*.rpp "$d/gg/rpp/"
cp apple-silicon/LICENSE.GG "$d/apple-silicon/"
cp build/{stts,gg-nouns,gg-human}.json "$g/wiktionary-senses.tsv" "$d/build/"
cp explorer/{glossary.js,language.js,probes.js,school.js,semantics.js,style.css,logo.svg,server.py,ace_worker.py,diagnostics.py,passive.py,preferences.py,word_classes.py,mrs_groups.py} cloud/cloud_server.py "$d/explorer/"
sed 's/> Lokal</> Cloud</' explorer/index.html > "$d/explorer/index.html"
sed '/^setInterval(heartbeat,/d; /visibilitychange.*heartbeat/d' explorer/app.js > "$d/explorer/app.js"
echo "$d"
