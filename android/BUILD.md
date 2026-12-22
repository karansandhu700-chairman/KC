# Retired Android wrapper

Do not use this project for a KC release. The current phone code and shared app identifier live in [mobile](../mobile/LAUNCH.md). The old instructions below refer to a different host and package. They are preserved only for historical context.

<details><summary>Historical build notes</summary>

# KC Android APK Build

## What this is
A Trusted Web Activity (TWA) wrapper that runs keychat.app as a native Android app.
No WebView — it uses Chrome Custom Tabs in fullscreen, so it's fast and gets all PWA features.

## Build steps

### 1. Generate a signing keystore (once)
```bash
keytool -genkey -v -keystore kc-release.keystore -alias kc -keyalg RSA -keysize 2048 -validity 10000
```
Keep the keystore and password safe — you need the same one for every Play Store update.

### 2. Build the signed APK
```bash
cd android
./gradlew assembleRelease \
  -PKEYSTORE_FILE=../kc-release.keystore \
  -PKEYSTORE_PASSWORD=your_password \
  -PKEY_ALIAS=kc \
  -PKEY_PASSWORD=your_password
```
The signed APK will be at: `app/build/outputs/apk/release/app-release.apk`

### 3. Set up Digital Asset Links
After signing, get the SHA-256 fingerprint:
```bash
keytool -list -v -keystore kc-release.keystore -alias kc | grep SHA256
```
Then create `.well-known/assetlinks.json` on keychat.app with:
```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "app.keychat.twa",
    "sha256_cert_fingerprints": ["YOUR_SHA256_FINGERPRINT"]
  }
}]
```

### 4. Upload to Play Store
1. Go to https://play.google.com/console
2. Create a new app → "KC"
3. Upload the signed APK
4. Fill in the store listing (screenshots, description, etc.)
5. Submit for review

## Requirements
- Android Studio or Gradle 8.5+
- JDK 11+
- Android SDK 34

</details>
