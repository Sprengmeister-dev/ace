FROM debian:bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends locales python3 libboost-regex1.74.0 && localedef -i en_US -f UTF-8 en_US.UTF-8 && rm -rf /var/lib/apt/lists/*
ENV LC_ALL=en_US.UTF-8 PYTHONDONTWRITEBYTECODE=1
WORKDIR /app
FROM base AS compiler
RUN apt-get update && apt-get install -y --no-install-recommends build-essential libboost-regex-dev
COPY src/ /src/
WORKDIR /src
RUN echo '1b805ac7bc3a338f61e41f3cc651e9711e64f3ac86da606c262cee014055b721  repp.tgz' | sha256sum -c - && tar xzf repp.tgz && cd repp-0.2.2 && gcc -O2 -fcommon -funsigned-char -Iinclude -c librepp/*.c && ar rcs librepp.a *.o
RUN patch dag.c < scratch.patch && make -j4 ace CFLAGS="-O3 -std=gnu11 -fcommon -fno-strict-aliasing -fno-omit-frame-pointer -funsigned-char -Irepp-0.2.2/include -Ipost -DPOST -DUSE_HMM -w" DELPHIN_LIBS= POST_LIBS=-lutil REPP_LIBS=repp-0.2.2/librepp.a BOOST_REGEX_LIBS="-lboost_regex -lstdc++"
COPY gg/ gg/
RUN ulimit -s 65536 && ACE_BUILD_SCRATCH=1 timeout 600 ./ace -g gg/ace/config.parse.tdl -G gg.dat
RUN chmod 644 gg.dat
FROM base
COPY --from=compiler /src/ace /src/gg.dat build/
COPY build/ build/
COPY apple-silicon/ apple-silicon/
COPY explorer/ explorer/
COPY LICENSE .
USER 65534:65534
RUN python3 -c "from explorer.server import parse; assert parse('Der Hund schläft.')['analyses']"
CMD ["python3","explorer/cloud_server.py"]
