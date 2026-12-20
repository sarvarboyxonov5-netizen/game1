import React from 'react';
import {
  X,
  ShieldCheck,
  BookOpen,
  Smartphone,
  Vibrate,
  Zap,
  Play,
  Flame,
  Snowflake,
  HeartPulse,
  Bomb,
} from 'lucide-react';
import { APP_VERSION } from '../game/types';

interface PrivacyPolicyModalProps {
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#090d16]/88 flex items-center justify-center safe-modal-pad">
      <div className="w-full max-w-2xl max-h-[92dvh] bg-[#0e1526] border border-slate-700 rounded-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white leading-tight">
                Maxfiylik Siyosati
              </h2>
              <p className="text-[11px] text-slate-400">
                Kiber-Arena 3D · Versiya {APP_VERSION}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <section className="bg-slate-900/75 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
            <h3 className="font-display font-bold text-white text-sm">
              1. Shaxsiy ma&apos;lumotlar yig&apos;ilmaydi
            </h3>
            <p className="text-xs text-slate-300">
              Kiber-Arena 3D to&apos;liq oflayn rejimda ishlaydi. Ilova foydalanuvchilarning ismi,
              elektron pochtasi, telefon raqami, aniq joylashuvi (GPS), kamera, mikrofon, kontaktlar
              yoki qurilma identifikatorlarini yig&apos;maydi va tashqi serverlarga yubormaydi.
            </p>
          </section>

          <section className="bg-slate-900/75 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
            <h3 className="font-display font-bold text-white text-sm">
              2. Qurilma ichidagi lokal saqlash
            </h3>
            <p className="text-xs text-slate-300">
              O&apos;yin jarayoni — koinlar, ochilgan zonalar, qurollar, yangilanishlar, rekordlar,
              kunlik bonus va grafik sozlamalar faqat sizning qurilmangizning ichki xotirasida
              saqlanadi. Sozlamalar bo&apos;limidagi &quot;Progressni tozalash&quot; tugmasi orqali barcha
              saqlangan ma&apos;lumotlarni istalgan vaqtda o&apos;chirishingiz mumkin.
            </p>
          </section>

          <section className="bg-slate-900/75 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
            <h3 className="font-display font-bold text-white text-sm">
              3. Reklama va uchinchi tomon SDK lari
            </h3>
            <p className="text-xs text-slate-300">
              O&apos;yinda uchinchi tomon reklama tarmoqlari, kuzatuv (tracking) analitikasi yoki
              yashirin pullik obunalar mavjud emas. Barcha o&apos;yin ichidagi koinlar faqat jang
              natijasi va kunlik bonus orqali beriladi.
            </p>
          </section>

          <section className="bg-slate-900/75 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
            <h3 className="font-display font-bold text-white text-sm">
              4. Aloqa va qo&apos;llab-quvvatlash
            </h3>
            <p className="text-xs text-slate-300">
              Maxfiylik siyosati yoki o&apos;yin yuzasidan savollar uchun Google Play Market ilova
              sahifasidagi &quot;Dasturchi bilan bog&apos;lanish&quot; bo&apos;limidan foydalanishingiz mumkin.
            </p>
          </section>
        </div>

        <div className="px-4 py-3 border-t border-slate-800 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-bold text-xs sm:text-sm"
          >
            Tushunarli
          </button>
        </div>
      </div>
    </div>
  );
};

interface ControlsGuideModalProps {
  isFirstStart?: boolean;
  onConfirmStart?: () => void;
  onClose: () => void;
}

export const ControlsGuideModal: React.FC<ControlsGuideModalProps> = ({
  isFirstStart = false,
  onConfirmStart,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#090d16]/88 flex items-center justify-center safe-modal-pad">
      <div className="w-full max-w-2xl max-h-[92dvh] bg-[#0e1526] border border-slate-700 rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white leading-tight">
                Android Boshqaruv Qo&apos;llanmasi
              </h2>
              <p className="text-[11px] text-slate-400">
                Sensorli boshqaruv, haptika va 5 zona taktik obyektlari
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-200">
            <Smartphone className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Sensorli ekran boshqaruvi</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
              <div className="font-display font-bold text-cyan-300">Chap joystik — Harakat</div>
              <p className="text-slate-300 mt-1">
                Barmoqni surib yuring. Joystikni chetga ko&apos;proq sursangiz, jangchi tez yuguradi.
              </p>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
              <div className="font-display font-bold text-cyan-300">O&apos;ng ekran — Nishon</div>
              <p className="text-slate-300 mt-1">
                Ekranning o&apos;ng qismini surib atrofga qarang. Otish tugmasini bosib turib ham nishonni burish mumkin.
              </p>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
              <div className="font-display font-bold text-amber-300">
                Otish, Sakrash va Tezlash
              </div>
              <p className="text-slate-300 mt-1">
                O&apos;ng pastdagi tugmalar bilan o&apos;q uzing, sakrang, tez siljish (Dash) qiling, o&apos;qlang va optik pritselni yoqing.
              </p>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
              <div className="font-display font-bold text-emerald-300">
                Qurol almashtirish va Olish
              </div>
              <p className="text-slate-300 mt-1">
                Yuqori paneldan qurollarni tanlang. Dushman tushirgan qurol yaqinida &quot;Olish&quot; tugmasi chiqadi.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 bg-slate-900/65 border border-cyan-500/30 rounded-xl p-3 text-xs text-slate-300">
            <Vibrate className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-white">Haptik vibratsiya:</strong> Otish, dushmanga zarba,
              sakrash va qurol olishda telefon yengil tebranadi. Sozlamalar yoki Pauza oynasidan
              istalgan vaqtda o&apos;chirish mumkin.
            </span>
          </div>

          {/* Zone Tactical Objects */}
          <div className="space-y-2">
            <h3 className="font-display text-xs sm:text-sm font-bold text-white">
              Zonalardagi taktik obyektlar
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="flex items-start gap-2.5 bg-slate-900/65 border border-slate-800 rounded-xl p-2.5">
                <Zap className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white">Tramplin va Geyzer:</span>{' '}
                  <span className="text-slate-400">
                    Ustiga chiqsangiz balandga sakratib zarbalardan qochishga yordam beradi.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5 bg-slate-900/65 border border-slate-800 rounded-xl p-2.5">
                <Bomb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white">Portlovchi bochka:</span>{' '}
                  <span className="text-slate-400">
                    O&apos;q uzib portlating — atrofidagi barcha dushmanlarga kuchli zarar yetadi.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5 bg-slate-900/65 border border-slate-800 rounded-xl p-2.5">
                <Snowflake className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white">Krio-generator:</span>{' '}
                  <span className="text-slate-400">
                    Yaqinida tursangiz energiya qalqonini tez tiklaydi.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5 bg-slate-900/65 border border-slate-800 rounded-xl p-2.5">
                <HeartPulse className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white">Bio-spora va Magma:</span>{' '}
                  <span className="text-slate-400">
                    Yashil gullar jonni tiklaydi; Vulkan zonasidagi qizil lavadan ehtiyot bo&apos;ling!
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-400/35 rounded-xl p-3 text-xs text-cyan-200">
            <Flame className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Har bir keyingi zona qiyinlashadi, lekin unda beriladigan koin va ball mukofoti ham
              <strong> 2.2x </strong> gacha oshadi!
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-slate-800 flex items-center justify-end gap-2 shrink-0">
          {isFirstStart && onConfirmStart ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold"
              >
                Orqaga
              </button>
              <button
                type="button"
                onClick={onConfirmStart}
                className="min-h-[44px] px-6 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-bold text-xs sm:text-sm flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Tushunarli, Jangga!</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-6 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-bold text-xs sm:text-sm"
            >
              Yopish
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
