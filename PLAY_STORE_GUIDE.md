# Kiber-Arena 3D — Google Play Marketga Joylash Qo'llanmasi

Ushbu qo'llanma **Kiber-Arena 3D** loyihasini Google Play Console orqali rasman nashr qilish (`.aab` reliz paketi, imzolash kaliti, do'kon rasmlari va majburiy shakllar) uchun tayyorlandi.

---

## 1. Tayyorlangan Play Market Materiallari

Loyihada quyidagi barcha texnik va vizual talablar allaqachon sozlangan:

- **Target SDK / Compile SDK**: `35` (Google Playning Android 15 API talabiga to'liq mos)
- **Min SDK**: `23` (Android 6.0 va undan yuqori barcha qurilmalar)
- **Orientatsiya va To'liq Ekran**: Majburiy `sensorLandscape`, displey kesimlari (`shortEdges`) va Android Hardware Back tugmasi himoyasi
- **O'yin ichidagi majburiy hujjatlar**: O'zbekcha **Maxfiylik siyosati**, **Boshqaruv qo'llanmasi**, versiya raqami (`v1.0.0`) va **Progressni tozalash** tugmasi
- **Kod optimizatsiyasi**: `minifyEnabled true` va `shrinkResources true` (R8 siqish yoqilgan)
- **Do'kon grafikalari** (`play-store/` papkasida):
  - `play-store/app-icon-512x512.png` — Ilova ikonka rasmi (512 × 512 px)
  - `play-store/feature-graphic-1024x500.png` — Play Store banner rasmi (1024 × 500 px)

---

## 2. Raqamli Imzo Kaliti (Keystore) Yaratish

Google Play faqat imzolangan `.aab` faylini qabul qiladi. Noutbukingizda terminalni ochib, loyiha papkasida quyidagi buyruqni bajaring (faqat **bir marta** yaratiladi va hech qachon yo'qotilmasligi kerak!):

```bash
keytool -genkey -v -keystore kiber-arena-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias kiberarena
```

Terminal so'raganda kuchli parol hamda ism/tashkilot ma'lumotlarini kiriting.

### Kalitni loyihaga ulash:

1. `android/keystore.properties.example` faylidan nusxa olib, `android/keystore.properties` nomli yangi fayl yarating.
2. Ichiga o'zingiz yaratgan parollarni yozing:

```properties
storeFile=../kiber-arena-release.jks
storePassword=SIZNING_PAROLINGIZ
keyAlias=kiberarena
keyPassword=SIZNING_PAROLINGIZ
```

> **Muhim:** `.jks` kalit fayli va `keystore.properties` faylini **`.gitignore`** avtomatik himoyalaydi — ularni GitHub yoki begona joylarga yuklamang, lekin xavfsiz zaxira nusxasini saqlab qo'ying!

---

## 3. Play Market uchun `.aab` Reliz Faylini Yig'ish

Kalit ulanganidan so'ng bitta buyruq bilan tayyor reliz paketini yarating:

```bash
npm run android:aab
```

Muvaffaqiyatli yakunlangach, tayyor fayl mana bu manzilda paydo bo'ladi:

```text
android/app/build/outputs/bundle/release/app-release.aab
```

*(Agar avval telefonda oddiy `.apk` sifatida tekshirmoqchi bo'lsangiz: `npm run android:apk` — natija `android/app/build/outputs/apk/release/app-release.apk` da bo'ladi).*

---

## 4. Google Play Console Shakllarini To'ldirish

### A. Store Listing (Ilova Sahifasi)
- **Ilova nomi**: `Kiber-Arena 3D`
- **Qisqa tavsif (80 belgigacha)**:
  `5 xil zonali, qurollar do'koni va Mini-Boss janglariga ega 3D oflayn shooter!`
- **To'liq tavsif**:
  `Kiber-Arena 3D — Android telefonlar uchun yuqori FPS bilan optimizatsiyalangan 3D birinchi shaxs shooter o'yini! Kiber-Arenadan boshlab Cho'l Bazasi, Muz Stansiyasi, Jungli Bazasi va Vulkan Kraterigacha bo'lgan 5 ta noyob zonani zabt eting. Har bir yangi zonada dushmanlar kuchayadi, ammo qo'lga kiritiladigan koin va ball mukofotlari 2.2x gacha oshadi! 8 xil qurol, bo'yoqlar, kunlik bonus va 100% internetsiz oflayn o'yin jarayoni.`
- **App Icon**: `play-store/app-icon-512x512.png`
- **Feature Graphic**: `play-store/feature-graphic-1024x500.png`
- **Screenshots**: Telefonda gorizontal (landscape) holatda o'yin bosh menyusi, zona tanlash, do'kon va jang jarayonidan kamida 2-4 ta skrinshot yuklang.

### B. Data Safety (Ma'lumotlar Xavfsizligi)
- *"Does your app collect or share any of the required user data types?"* -> **No (Yo'q)**
- O'yinda maxfiylik siyosati havolasi so'ralsa, ilova ichidagi **Maxfiylik siyosati** matnini oddiy GitHub Pages yoki shaxsiy sahifangizga joylab URL manzilini kiriting.

### C. App Content & Rating
- **Ads (Reklama)**: `No, my app does not contain ads`
- **In-app purchases**: `No`
- **Content Rating (IARC)**: O'yin janri *Action / Sci-Fi Shooter* (fantastik robotlarga qarshi, real qon va zo'ravonliksiz) -> odatda **PEGI 7 / Everyone 10+** darajasini oladi.
- **Testing & Release**: Yangi dasturchi akkauntlari uchun Google Play talabiga binoan avval **Closed Testing (Yopiq test)** bo'limiga `app-release.aab` ni yuklab, testerlarni qo'shing, so'ng **Production** ga chiqaring.
