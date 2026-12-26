#!/usr/bin/env bash
# Starts an Android phone (emulator) on a GitHub runner and waits until it is ready. Used by .github/workflows/mobile-app.yml
set -eo pipefail
T="$(find "$ANDROID_HOME/cmdline-tools" -name sdkmanager | sort -V | tail -1)"
export PATH="$(dirname "$T"):$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules > /dev/null
sudo udevadm control --reload-rules && sudo udevadm trigger --name-match=kvm; sudo chmod 666 /dev/kvm
IMG="system-images;android-35;google_apis;x86_64"
yes 2>/dev/null | sdkmanager --sdk_root="$ANDROID_HOME" emulator platform-tools "$IMG" > /dev/null || true
# without these the tools create the phone in one folder and look for it in another
export ANDROID_USER_HOME="$HOME/.android" ANDROID_EMULATOR_HOME="$HOME/.android" ANDROID_AVD_HOME="$HOME/.android/avd"
mkdir -p "$ANDROID_AVD_HOME"
echo no | avdmanager create avd -n kc -k "$IMG" -d pixel_6 --force
emulator -list-avds | grep -qw kc
LOG="$RUNNER_TEMP/emulator.log"
# swangle: with the usual swiftshader the emulator itself crashes while it draws KC
nohup emulator -avd kc -no-window -no-audio -no-boot-anim -no-snapshot -gpu swangle_indirect -memory 4096 -dns-server 8.8.8.8,1.1.1.1 > "$LOG" 2>&1 &
PID=$!; SECONDS=0
until timeout 8 adb shell getprop sys.boot_completed 2>/dev/null | grep -q 1; do
  if ! kill -0 "$PID" 2>/dev/null || [ "$SECONDS" -gt 300 ]; then echo "The phone did not start:"; tail -40 "$LOG"; exit 1; fi
  sleep 3
done
echo "Android phone ready after $SECONDS seconds"
for k in window_animation_scale transition_animation_scale animator_duration_scale; do adb shell settings put global $k 0; done
adb shell settings put system screen_off_timeout 1800000; adb shell svc power stayon true
adb shell input keyevent KEYCODE_WAKEUP; adb shell wm dismiss-keyguard
# the test phone sometimes starts without internet; wait for it, so a test never fails for that
for i in $(seq 1 30); do
  # GitHub lets no ping through, but the first line shows an address as soon as the phone can look names up
  if adb shell "ping -c 1 -W 1 kc-app.pages.dev 2>&1" | grep -q "^PING kc-app.pages.dev ("; then echo "The phone has internet after $i tries"; exit 0; fi
  if [ "$i" = 10 ] || [ "$i" = 20 ]; then adb shell cmd connectivity airplane-mode enable; sleep 2; adb shell cmd connectivity airplane-mode disable; fi
  sleep 2
done
echo "::warning::The phone still has no internet"
