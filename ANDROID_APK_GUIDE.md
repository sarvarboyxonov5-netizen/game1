# Kiber-Arena 3D — Android telefonga APK o'rnatish qo'llanmasi (USB Debugging)

Telefoningiz noutbukka **USB Debugging** orqali ulangan bo'lsa, o'yinni ikki xil usulda telefoningizga o'rnatishingiz mumkin:

---

## 1-usul: Haqiqiy APK fayl qilib o'rnatish (100% Oflayn, Capacitor + ADB)

### Talablar (noutbukda):
- **Node.js** (18+)
- **Android Studio** (yoki Android SDK + `adb`)

### Qadamlar:
1. AI Studio'dan loyihani noutbukingizga yuklab oling (**Download / Export ZIP**) va arxivdan chiqaring. *(Loyiha ichida `android/` papkasi va barcha ikonkalar allaqachon tayyorlab qo'yilgan!)*
2. Loyiha papkasida terminal (CMD / PowerShell / Terminal) oching va kutubxonalarni o'rnating:
   ```bash
   npm install
   ```
3. Telefoningiz USB Debugging orqali ko'rinayotganini tekshiring:
   ```bash
   adb devices
   ```
   *(Ro'yxatda telefoningiz ID raqami va yonida `device` yozuvi chiqishi kerak. Telefonda "Allow USB debugging?" oynasi chiqsa **Allow** bosing.)*
4. O'yinni yig'ing va to'g'ridan-to'g'ri telefoningizga APK qilib o'rnating:
   ```bash
   npm run android:run
   ```
   Yoki Android Studio'da ochib **Run (▶)** / **Build > Build Bundle(s) / APK(s) > Build APK(s)** bosing:
   ```bash
   npm run cap:sync
   npm run android:open
   ```
   Tayyor APK fayl `android/app/build/outputs/apk/debug/app-debug.apk` manzilida yaratiladi. Uni qo'lda o'rnatish uchun:
   ```bash
   adb install -r android/app/build/outputs/apk/debug/app-debug.apk
   ```

---

## 2-usul: Tezkor sinov va Brauzer orqali oflayn o'rnatish (`adb reverse`)

Agar hozir noutbukingizda Android Studio bo'lmasa, USB Debugging orqali darhol sinab ko'rishingiz mumkin:
1. Noutbukda loyihani ishga tushiring:
   ```bash
   npm install
   npm run build
   npm run preview -- --port 3000
   ```
2. Terminalda USB orqali portni telefon Chrome'iga yo'naltiring:
   ```bash
   adb reverse tcp:3000 tcp:3000
   ```
3. Telefoningizdagi **Chrome** brauzerida `http://localhost:3000` manzilini oching.
4. O'yin oflayn keshga tushadi — Chrome menyusidan **Ilovani o'rnatish (Add to Home screen)** ni bosib to'liq ekran rejimida o'ynashingiz mumkin.
