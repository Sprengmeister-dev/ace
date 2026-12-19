# Automatische Bereinigung nach einem GG-Update

Der Explorer startet die Wartung im Hintergrund beim Serverstart, auch beim
automatischen Neustart nach dem Austausch von `build/gg.dat`. War der Server
ausgeschaltet, wird die Installation beim nächsten Start geprüft.
Bei längerem Betrieb prüft der Server stündlich erneut.

Die Einstellung ist lokal. Im ACE-Repository aktiviert
`touch build/.gg-auto-clean` die Wartung. Eine zweite Markierung mit
`touch ../gg-public/build/.gg-auto-clean` bezieht den benachbarten GG-Build
ein. Wer die jeweilige Markierung entfernt, nimmt das Verzeichnis aus der
Wartung. Ohne die erste Markierung ist die gesamte Wartung deaktiviert.

## Schutzregeln

- Die installierte Grammatik muss mit dem lokalen ACE „Der Hund schläft.“
  analysieren. Die erste Installation legt nur eine Sicherung an.
- Bei einem Update wird das neue Abbild komprimiert und durch vollständiges
  Entpacken und SHA-256-Vergleich geprüft. Zwei verschiedene Installationen
  bleiben in `build/.gg-retention/` erhalten. In `state.json` steht das
  zuletzt gesicherte Abbild zuerst, danach die Rückfallversion. Die Archive
  enthalten ausschließlich die Grammatikabbilder. Zum Wiederherstellen bei
  Bedarf mit `gzip -dc ARCHIV > wiederhergestellt.dat` separat entpacken und
  mit dem passenden ACE testen.
- Nur von Git ignorierte `.dat`-Dateien mit ACE-GG-Kennung im markierten
  Build-Verzeichnis kommen infrage. Sie müssen mindestens eine Stunde alt sein,
  vor dem installierten Bild entstanden sein und dürfen keine höhere
  GG-Versionsnummer haben. Vor dem Löschen prüft der Dienst die Dateimetadaten
  erneut. Jede `gg.dat`, offene Dateien, Hardlinks, symbolische Links und
  deren Ziele innerhalb der beiden untersuchten Build-Bäume bleiben erhalten.
- Eine leere Datei `.keep` schützt ein ganzes Verzeichnis einschließlich
  seiner Unterverzeichnisse. `probe.dat.keep` schützt nur `probe.dat`.
  Für länger laufende Versuchsreihen mit Pausen zwischen Zugriffen den
  Versuchsordner vorab mit `.keep` markieren.

`python3 explorer/build_cleanup.py` zeigt mögliche Kandidaten ohne Löschen.
`python3 explorer/build_cleanup.py --apply` führt denselben Wartungslauf wie
der Server aus. Das begrenzte Protokoll steht in `build/.gg-cleanup.log`.
