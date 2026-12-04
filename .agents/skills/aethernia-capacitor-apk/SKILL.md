---
name: aethernia-capacitor-apk
description: >
  Capacitor 8 Android native integration, App-Only production lock, AndroidManifest/MainActivity
  standards, and GitHub Actions APK CI/CD pipeline for Aethernia. Use whenever touching Capacitor
  plugins, native storage, haptics, Android config, or APK build workflows.
---

# Aethernia Capacitor Android & APK CI/CD

## 1. Native Plugin Safety
- All calls to native Capacitor plugins (`@capacitor/haptics`, `@capacitor/preferences`, `@capacitor/status-bar`, `@capacitor/app`, `@capacitor/splash-screen`) MUST:
  1. Check `Capacitor.isNativePlatform()` before invoking native APIs.
  2. Be wrapped in `try / catch` (or `.catch(() => {})`) so local `npm run dev` web previews never throw errors.
- Keep Capacitor plugin versions aligned with `@capacitor/core` major version (`^8.x` in `package.json`).

## 2. App-Only Production Lock
- Preserve the production platform guard in `src/App.tsx`:
  - When `import.meta.env.PROD && !Capacitor.isNativePlatform()`, render `NativeAppOnlyLockScreen` (`"กรุณาเล่นผ่านแอปพลิเคชัน Aethernia บนมือถือเท่านั้น"`) instead of booting the game.
  - Development mode (`npm run dev`) remains accessible in browser previews.

## 3. Android Native Configuration
- **`capacitor.config.ts` & `android/app/src/main/res/values/strings.xml`**:
  - Maintain `appName: 'Aethernia'`, `appId: 'com.aethernia.rpg'`, and `webDir: 'dist'`.
- **`android/app/src/main/AndroidManifest.xml`**:
  - Enforce `android:screenOrientation="portrait"` on `.MainActivity`.
  - Keep `android:hardwareAccelerated="true"` and `android:largeHeap="true"` on `<application>`.
- **`android/app/src/main/java/com/aethernia/rpg/MainActivity.java`**:
  - Enable **Immersive Fullscreen Mode** (hide Status Bar + Navigation Bar via `WindowInsetsControllerCompat` in `onCreate` and `onWindowFocusChanged`).
  - Enable notch support (`LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES` on API 28+).
  - Keep `WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON` enabled so auto-farming never sleeps the screen.

## 4. Sync & GitHub Actions APK Workflow
- After building web assets (`npm run build`), always run `npx cap sync android` to copy `dist/` and update Android plugins.
- Keep `.github/workflows/build-apk.yml` configured with:
  - **Node.js 22** (`actions/setup-node@v4`) + **Java 21 Temurin** (`actions/setup-java@v4`).
  - `npm install` → `npm run build` → `npx cap sync android`.
  - `chmod +x android/gradlew` → `./gradlew assembleDebug`.
  - Upload `android/app/build/outputs/apk/debug/app-debug.apk` as Artifact **`Aethernia-APK`**.
