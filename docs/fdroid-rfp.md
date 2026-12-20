# طلب إضافة التطبيق إلى F-Droid (RFP)

انسخ النص ده في Issue جديد على https://gitlab.com/fdroid/rfp/-/issues/new (قالب "App inclusion request"):

---

**App name:** Mozkrat El Tafawok (مذكرة التفوق)

**Description:** Free Arabic app for Egyptian maths students: a library of study notes, ministry model exams with solutions, textbook solutions and explanation videos. The interface is bundled with the app (works offline); content is downloaded from the official site on demand. No account, no ads, no trackers.

**License:** GNU GPL v3.0 (`LICENSE` in the repository)

**Source code:** https://github.com/sayedalaeraj/mozkrat-app

**Issue tracker:** https://github.com/sayedalaeraj/mozkrat-app/issues

**Website:** https://sayedalaeraj.github.io/mozkrat/

**Privacy policy:** https://sayedalaeraj.github.io/mozkrat/privacy.html

**Package name:** com.sayedalaeraj.mozkrat

**Version:** 2.1 (versionCode 7)

**Build:** Gradle + Android Gradle Plugin 8.5.2, `gradle assembleRelease`, JDK 17, compileSdk 34. A GitHub Actions workflow in `.github/workflows/build.yml` builds an unsigned release APK from source on every push (verified working).

**Dependencies:** only `androidx.webkit` (Apache-2.0). No Google Play Services, no Firebase, no analytics, no advertising SDKs.

**Fastlane metadata:** included under `fastlane/metadata/android/en-US/`.

**Notes:** The Android app is a thin WebView host that serves the bundled web UI from `app/src/main/assets` through `WebViewAssetLoader`; it does not simply open a remote website. The proprietary analytics and push SDKs used on the public web version are removed from the Android flavour.
