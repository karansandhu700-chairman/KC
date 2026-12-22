"""Verify local policy/permission flows on a disposable Android emulator only."""
import re
import subprocess
import time
import xml.etree.ElementTree as ET


def adb(*args):
    return subprocess.check_output(["adb", "shell", *args], timeout=20)


def find(label):
    for _ in range(6):
        try:
            adb("uiautomator", "dump", "/sdcard/ui.xml")
            tree = ET.fromstring(adb("cat", "/sdcard/ui.xml"))
            for node in tree.iter("node"):
                if label in (node.get("text"), node.get("content-desc")):
                    return [int(x) for x in re.findall(r"\d+", node.get("bounds"))]
        except (ET.ParseError, subprocess.SubprocessError):
            pass
        time.sleep(1)
    raise AssertionError("Missing " + label)


def tap(label):
    left, top, right, bottom = find(label)
    adb("input", "tap", str((left + right) // 2), str((top + bottom) // 2))
    time.sleep(0.6)


tap("Decline")
find("AI processing is off")
tap("Privacy Policy")
find("Privacy Policy")
adb("input", "keyevent", "4")
tap("Terms of Service")
find("Terms of Service")
tap("Done")
tap("Review my choice")
find("Before you chat")
print("PASS Android decline, offline policies, back, close and review choice")
