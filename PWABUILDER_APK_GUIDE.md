# Kiber-Arena 3D — PWABuilder orqali Imzolangan Release APK va AAB olish

Android Studio o'rnatmasdan, **PWABuilder** orqali **Google Play Market** uchun tayyor **imzolangan Release APK** va **AAB** fayllarini olish bo'yicha to'liq qadam-baqadam qo'llanma.

---

## 1-qadam: O'yinni ochiq HTTPS manzilga joylang
PWABuilder faqat **ochiq HTTPS** havola bilan ishlaydi (localhost emas).
- AI Studio'dagi **Publish** tugmasi orqali jonli havolangizni oling  
  *(yoki `dist/` papkasini Netlify / Vercel / Cloudflare Pages ga yuklang)*.
- Tekshirib ko'ring:
  - `https://SIZNING-DOMENINGIZ/` — o'yin ochilishi kerak
  - `https://SIZNING-DOMENINGIZ/manifest.webmanifest` — manifest ko'rinishi kerak
  - `https://SIZNING-DOMENINGIZ/privacy.html` — maxfiylik siyosati ochilishi kerak

---

## 2-qadam: PWABuilder'da paket yig'ish
1. [https://www.pwabuilder.com](https://www.pwabuilder.com) saytini oching.
2. Yuqoridagi qatorga o'yiningizning **HTTPS** havolasini yozib, **Start** bosing.
3. Tekshiruv tugagach **Package For Stores** → **Android** → **Generate Package** tugmasini bosing.
4. Quyidagi qiymatlarni kiriting:
   - **Package ID:** `uz.kiberarena.shooter`
   - **App name:** `Kiber-Arena 3D`
   - **Launcher name:** `KiberArena`
   - **Display mode:** `fullscreen`
   - **Orientation:** `landscape`
   - **Status bar / Nav bar color:** `#090d16`
   - **Signing key:** `Create new` (yangi imzo kaliti yarating va parollarini albatta xavfsiz joyga yozib qo'ying!)
5. **Download Package** ni bosib, ZIP arxivini yuklab oling.

Arxiv ichida quyidagi asosiy fayllar bo'ladi:
- `app-release-signed.apk` — telefoningizga to'g'ridan-to'g'ri o'rnatish uchun **imzolangan Release APK**
- `app-release-bundle.aab` — **Google Play Market** ga yuklanadigan rasmiy AAB fayl
- `assetlinks.json` — Chrome manzil satrini yo'qotish uchun raqamli tasdiq fayli
- `signing.keystore` — ilova imzo kaliti (**hech qachon yo'qotmang!**)

---

## 3-qadam: Chrome manzil satrini yo'qotish (`assetlinks.json`)
APK telefoningizda **100% haqiqiy to'liq ekran o'yin** bo'lib ochilishi uchun:
1. PWABuilder ZIP ichidagi `assetlinks.json` faylidan **SHA-256** barmoq izini nusxalang.
2. Loyihadagi `public/.well-known/assetlinks.json` faylidagi `"BU_YERGA_PWABUILDER_BERGAN_SHA256_KALITNI_QOYING"` o'rniga o'sha SHA-256 kalitni qo'ying.
3. Qayta deploy (Publish) qiling.

*(Play Market'ga yuklagandan keyin Play Console → **App Integrity** → **App signing key certificate** dagi SHA-256 kalitni ham `sha256_cert_fingerprints` ro'yxatiga qo'shib qo'ying.)*

---

## 4-qadam: Google Play Console'ga yuklash
1. **Google Play Console** → **Create app** → `Kiber-Arena 3D` (O'yin / Action).
2. **Release → Production / Closed testing** bo'limiga `app-release-bundle.aab` faylini yuklang.
3. **App content → Privacy Policy** ga quyidagi havolani kiriting:  
   `https://SIZNING-DOMENINGIZ/privacy.html`
4. `play-store/` papkasidagi tayyor `app-icon-512x512.png` va `feature-graphic-1024x500.png` rasmlarini joylashtiring.

---

### Muhim eslatma
`signing.keystore` fayli va uning parollarini xavfsiz bulutda yoki fleshkada saqlang — kelajakda Play Market'dagi o'yiningizni yangilash (v1.0.1, v1.1.0...) uchun aynan shu kalit kerak bo'ladi.
