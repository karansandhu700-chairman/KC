#!/usr/bin/env bash
set -eo pipefail
tools=$(find "$ANDROID_HOME/cmdline-tools" -name sdkmanager | sort -V | tail -1)
test -x "$tools"
export PATH="$(dirname "$tools"):$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"
if [ -e /dev/kvm ] && [ ! -w /dev/kvm ]; then
  if command -v setfacl >/dev/null; then
    sudo setfacl -m "u:$(id -un):rw" /dev/kvm
  else
    sudo chgrp "$(id -gn)" /dev/kvm
    sudo chmod g+rw /dev/kvm
  fi
fi
sdkmanager --sdk_root="$ANDROID_HOME" "system-images;android-35;google_apis;x86_64" "emulator"
export ANDROID_USER_HOME="$HOME/.android"
export ANDROID_EMULATOR_HOME="$ANDROID_USER_HOME"
export ANDROID_AVD_HOME="$ANDROID_USER_HOME/avd"
mkdir -p "$ANDROID_AVD_HOME"
echo no | avdmanager create avd -d pixel_6 -n kcqa -k "system-images;android-35;google_apis;x86_64" --force
if [ ! -f "$ANDROID_AVD_HOME/kcqa.ini" ]; then
  ini=$(find "$HOME" "$RUNNER_TEMP" -name kcqa.ini -print -quit)
  test -f "$ini"
  export ANDROID_AVD_HOME="$(dirname "$ini")"
fi
emulator -list-avds | grep -w kcqa
emulator -avd kcqa -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader > "$RUNNER_TEMP/emulator.log" 2>&1 &
emulator_pid=$!
until timeout 8 adb shell getprop sys.boot_completed 2>/dev/null | grep -q 1; do
  if ! kill -0 "$emulator_pid" || [ "$SECONDS" -gt 400 ]; then tail -60 "$RUNNER_TEMP/emulator.log"; exit 1; fi
  sleep 5
done
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
adb shell settings put system screen_off_timeout 1800000
adb shell svc power stayon true
adb shell input keyevent KEYCODE_WAKEUP
adb shell input keyevent 82
adb shell wm dismiss-keyguard
adb shell wm size 1080x2400
adb shell wm density 380
adb install KC-QA.apk
adb shell wm dismiss-keyguard
adb shell am start -W app.kc.chat.qa/.MainActivity
capture() {
  adb shell dumpsys window | grep -E 'mCurrentFocus|mFocusedApp' | head -3 || true
  adb exec-out screencap -p > android-last-screen.png || true
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null || true
  adb shell cat /sdcard/ui.xml | python3 -c 'import sys,xml.etree.ElementTree as e; a=e.fromstring(sys.stdin.read()); print([(x.get("package"),x.get("text") or x.get("content-desc")) for x in a.iter("node") if x.get("text") or x.get("content-desc")][:20])' || true
}
trap 'capture' EXIT
for i in {1..15}; do
  sleep 3
  adb shell uiautomator dump /sdcard/ui.xml || continue
  adb shell cat /sdcard/ui.xml > "$RUNNER_TEMP/ui.xml"
  if [ "$i" = 2 ] || [ "$i" = 6 ]; then
    capture
    adb shell input keyevent KEYCODE_WAKEUP
    adb shell wm dismiss-keyguard
    if ! grep -q 'app.kc.chat.qa' "$RUNNER_TEMP/ui.xml"; then
      adb shell input keyevent KEYCODE_BACK
      adb shell am start -W app.kc.chat.qa/.MainActivity
    fi
  fi
  if grep -q 'Before you chat' "$RUNNER_TEMP/ui.xml"; then
    adb exec-out screencap -p > android-first-launch.png
    echo "PASS Android consent screen"
    python3 android-smoke.py
    trap - EXIT
    exit 0
  fi
done
adb logcat -d -s AndroidRuntime:E ReactNativeJS:E | tail -50
exit 1
