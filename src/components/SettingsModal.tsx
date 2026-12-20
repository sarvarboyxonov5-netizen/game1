import React, { useState } from 'react';
import {
  X,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Gauge,
  Eye,
  BookOpen,
  ShieldCheck,
  Trash2,
  Vibrate,
} from 'lucide-react';
import {
  APP_VERSION,
  GameSettings,
  QUALITY_PRESETS,
  QualityTier,
} from '../game/types';

interface SettingsModalProps {
  settings: GameSettings;
  onSelectQuality: (tier: QualityTier) => void;
  onChangeSensitivity: (val: number) => void;
  onToggleHaptics: () => void;
  onToggleDrs: () => void;
  onChangeFov: (fov: number) => void;
  onToggleShowFps: () => void;
  onToggleMute: () => void;
  onOpenControls: () => void;
  onOpenPrivacy: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const TIERS: QualityTier[] = ['low', 'medium', 'high'];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onSelectQuality,
  onChangeSensitivity,
  onToggleHaptics,
  onToggleDrs,
  onChangeFov,
  onToggleShowFps,
  onToggleMute,
  onOpenControls,
  onOpenPrivacy,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="fixed inset-0 z-50 bg-[#090d16]/88 flex items-center justify-center safe-modal-pad">
      <div className="w-full max-w-2xl max-h-[92dvh] bg-[#0e1526] border border-slate-700 rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-5 h-5 text-cyan-400" />
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">
              O&apos;yin Sozlamalari
            </h2>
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

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {/* Graphics & Touch Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-300">Grafika sifati</div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-900 rounded-xl border border-slate-800">
                {TIERS.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => onSelectQuality(tier)}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                      settings.quality === tier
                        ? 'bg-cyan-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {QUALITY_PRESETS[tier].label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400">
                Android qurilmalarda yuqori FPS uchun O&apos;rta yoki Past tavsiya etiladi.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Vibrate className="w-3.5 h-3.5 text-cyan-400" />
                <span>Vibratsiya (Haptika)</span>
              </div>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-900 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => !settings.hapticsEnabled && onToggleHaptics()}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                    settings.hapticsEnabled
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Yoqilgan
                </button>
                <button
                  type="button"
                  onClick={() => settings.hapticsEnabled && onToggleHaptics()}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                    !settings.hapticsEnabled
                      ? 'bg-slate-200 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  O&apos;chirilgan
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Otish, zarba, sakrash va qurol olishda yengil taktil aks-sado beradi.
              </p>
            </div>
          </div>

          {/* Sliders: Sensitivity & FOV */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">Nishon sezgirligi</span>
                <span className="font-mono-num text-cyan-300 font-bold">
                  {settings.sensitivity.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={0.4}
                max={2.4}
                step={0.1}
                value={settings.sensitivity}
                onChange={(e) => onChangeSensitivity(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">Ko&apos;rish burchagi (FOV)</span>
                <span className="font-mono-num text-cyan-300 font-bold">
                  {settings.baseFov}°
                </span>
              </div>
              <input
                type="range"
                min={65}
                max={90}
                step={1}
                value={settings.baseFov}
                onChange={(e) => onChangeFov(parseInt(e.target.value, 10))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Toggle Cards: DRS, FPS Counter, Audio */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={onToggleDrs}
              className={`rounded-xl p-3 border text-left transition-colors flex flex-col justify-between gap-2 ${
                settings.drsEnabled
                  ? 'bg-cyan-500/12 border-cyan-400/60'
                  : 'bg-slate-900/80 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <Gauge className="w-4 h-4 text-cyan-400" />
                <span
                  className={`text-[11px] font-bold ${
                    settings.drsEnabled ? 'text-cyan-300' : 'text-slate-400'
                  }`}
                >
                  {settings.drsEnabled ? 'Yoqilgan' : "O'chirilgan"}
                </span>
              </div>
              <div>
                <div className="text-xs font-semibold text-white">Dinamik FPS (DRS)</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  FPS tushganda rezolyutsiyani moslaydi
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onToggleShowFps}
              className={`rounded-xl p-3 border text-left transition-colors flex flex-col justify-between gap-2 ${
                settings.showFps
                  ? 'bg-emerald-500/12 border-emerald-400/60'
                  : 'bg-slate-900/80 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <Eye className="w-4 h-4 text-emerald-400" />
                <span
                  className={`text-[11px] font-bold ${
                    settings.showFps ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  {settings.showFps ? "Ko'rsatish" : 'Yashirish'}
                </span>
              </div>
              <div>
                <div className="text-xs font-semibold text-white">FPS Ko&apos;rsatkichi</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Ekranda jonli kadr tezligini aks ettirish
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className={`rounded-xl p-3 border text-left transition-colors flex flex-col justify-between gap-2 ${
                !settings.muted
                  ? 'bg-amber-500/12 border-amber-400/60'
                  : 'bg-slate-900/80 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                {settings.muted ? (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-amber-400" />
                )}
                <span
                  className={`text-[11px] font-bold ${
                    !settings.muted ? 'text-amber-300' : 'text-slate-400'
                  }`}
                >
                  {settings.muted ? "O'chirilgan" : 'Yoqilgan'}
                </span>
              </div>
              <div>
                <div className="text-xs font-semibold text-white">Ovoz Effektlari</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Otishma, portlash va jang tovushlari
                </div>
              </div>
            </button>
          </div>

          {/* Info, Guide, Privacy & Reset */}
          <div className="pt-2 border-t border-slate-800 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onOpenControls}
                className="min-h-[44px] px-3.5 rounded-xl bg-slate-900/85 border border-slate-800 hover:border-cyan-400/60 text-xs font-semibold text-slate-100 flex items-center gap-2 transition-colors"
              >
                <BookOpen className="w-4 h-4 text-sky-400" />
                <span>Boshqaruv qo&apos;llanmasi</span>
              </button>

              <button
                type="button"
                onClick={onOpenPrivacy}
                className="min-h-[44px] px-3.5 rounded-xl bg-slate-900/85 border border-slate-800 hover:border-emerald-400/60 text-xs font-semibold text-slate-100 flex items-center gap-2 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Maxfiylik siyosati</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 bg-slate-900/60 border border-slate-800/80 rounded-xl px-3.5 py-2.5 flex-wrap">
              <div className="text-xs text-slate-400">
                Kiber-Arena 3D · <span className="font-mono-num text-slate-300">v{APP_VERSION}</span>
              </div>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="min-h-[38px] px-3 rounded-lg border border-rose-500/40 text-rose-300 hover:bg-rose-500/15 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Progressni tozalash</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-rose-300 font-semibold">Ishonchingiz komilmi?</span>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[36px] px-2.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-semibold"
                  >
                    Yo&apos;q
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="min-h-[36px] px-3 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold"
                  >
                    Ha, tozalash
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-slate-800 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-bold text-xs sm:text-sm"
          >
            Saqlash va Yopish
          </button>
        </div>
      </div>
    </div>
  );
};
