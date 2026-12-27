#!/bin/bash
# The iPhone app as a new customer: with internet, without, and when the internet comes back.
# usage: iphone-smoke.sh <KC.app> <folder for pictures>   (a Mac with Xcode; KC's address is blocked in /etc/hosts and freed again)
APP="$1"; OUT="$2"; HERE="$(cd "$(dirname "$0")" && pwd)"; SITE=kc-app.pages.dev; BAD=0; mkdir -p "$OUT"
ID="$(xcrun simctl list devices available -j | python3 -c 'import json,sys; d=json.load(sys.stdin)["devices"]; print([x["udid"] for k in sorted(d) if "iOS" in k for x in d[k] if x["name"].startswith("iPhone")][-1])')"
swiftc -O "$HERE/words.swift" -o "$OUT/../words" || exit 1
say() { if [ "$1" = 1 ]; then echo "PASS $2"; else echo "FAIL $2: $3"; BAD=1; fi; }
# takes a picture until the words are on it, at most $3 times
until_words() { WORDS=""; for _ in $(seq "$3"); do sleep 4; xcrun simctl io "$ID" screenshot "$OUT/$1.png" >/dev/null 2>&1; WORDS="$("$OUT/../words" "$OUT/$1.png")"; echo "$WORDS" | grep -qiE "$2" && return 0; done; return 1; }
net() { if [ "$1" = off ]; then echo "127.0.0.1 $SITE" | sudo tee -a /etc/hosts >/dev/null; echo "::1 $SITE" | sudo tee -a /etc/hosts >/dev/null; else sudo sed -i '' "/$SITE/d" /etc/hosts; fi; sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder; sleep 2; }
trap 'net on' EXIT
FIRST="Sign in|Swipe up|Create account"

xcrun simctl boot "$ID"; xcrun simctl bootstatus "$ID" -b >/dev/null
xcrun simctl install "$ID" "$APP"; xcrun simctl launch "$ID" app.kc.chat
until_words iphone "$FIRST" 25; say $((! $?)) "a new customer sees KC's first screen" "$WORDS"
sleep 20; xcrun simctl spawn "$ID" launchctl list | grep -q app.kc.chat; say $((! $?)) "the app is still running" "it closed"

xcrun simctl terminate "$ID" app.kc.chat; xcrun simctl uninstall "$ID" app.kc.chat; net off
xcrun simctl install "$ID" "$APP"; xcrun simctl launch "$ID" app.kc.chat
until_words iphone-no-internet "offline|Error loading" 15
echo "$WORDS" | grep -qi "offline. Connect to the internet" && ! echo "$WORDS" | grep -qiE "Error loading|undefined"; say $((! $?)) "without internet KC says so in plain words" "$WORDS"
net on; until_words iphone-internet-back "$FIRST" 25; say $((! $?)) "KC opens by itself when the internet is back" "$WORDS"
exit $BAD
