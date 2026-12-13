#!/bin/bash
# Create a double-clickable local macOS launcher for this checkout.
set -euo pipefail
cd "$(dirname "$0")/.."
target="${1:-$HOME/Desktop/ACE Explorer.app}"
if [[ -e "$target" ]]; then echo "Already exists: $target" >&2; exit 1; fi
[[ -x build/ace && -s build/gg.dat ]] || { echo 'Build ACE and GG first.' >&2; exit 1; }
work=$(mktemp -d "$PWD/build/desktop.XXXXXXXX")
app="$work/ACE Explorer.app"
osacompile -o "$app" <<'APPLESCRIPT'
on run
    set configFile to (POSIX path of (path to me)) & "Contents/Resources/server-path"
    set serverPath to do shell script "/bin/cat " & quoted form of configFile
    set localURL to "http://127.0.0.1:8765/"
    set probe to "/usr/bin/curl --noproxy '*' -fsS --max-time 1 " & localURL & "health"
    try
        do shell script "test -r " & quoted form of serverPath
        do shell script "/usr/bin/nohup /usr/bin/python3 " & quoted form of serverPath & " </dev/null >/dev/null 2>&1 &"
        repeat 40 times
            try
                if (do shell script probe) is "ACE Explorer / 1" then
                    do shell script "/usr/bin/open " & quoted form of localURL
                    return
                end if
            end try
            delay 0.15
        end repeat
        error "Bitte prüfe die Installation und den lokalen Port 8765."
    on error err
        display alert "ACE Explorer konnte nicht starten" message err as critical
    end try
end run
APPLESCRIPT
resources="$app/Contents/Resources"
printf '%s' "$PWD/explorer/server.py" > "$resources/server-path"
mkdir "$work/ace.iconset"
swift -module-cache-path "$work/modules" explorer/icon.swift "$work/ace.iconset"
iconutil --convert icns "$work/ace.iconset" -o "$resources/applet.icns"
# Recent macOS versions may have an asset catalog that takes precedence.
if [[ -e "$resources/Assets.car" ]]; then mv "$resources/Assets.car" "$work/"; fi
/usr/libexec/PlistBuddy -c 'Set :CFBundleIconFile applet.icns' "$app/Contents/Info.plist"
codesign --force --sign - "$app"
cp -R "$app" "$target"
