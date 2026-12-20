# Capacitor & WebView keep rules for R8 release minification
-keep class com.getcapacitor.** { *; }
-keep class uz.kiberarena.shooter.** { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
-dontwarn com.getcapacitor.**
