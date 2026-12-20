import React from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  ShoppingBag,
  Coins,
  Maximize2,
  SlidersHorizontal,
  Gift,
  Trophy,
  Star,
  ArrowLeft,
  Lock,
  CheckCircle2,
  BookOpen,
  ShieldCheck,
  ChevronRight,
  Download,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  APP_VERSION,
  BestRecordsMap,
  canClaimDailyBonus,
  getNextDailyRewardAmount,
  getPreviousZone,
  getZoneDifficulty,
  PlayerProgressState,
  QUALITY_PRESETS,
  QualityTier,
  WEAPONS,
  WeaponId,
  ZONES,
  ZoneId,
} from '../game/types';

interface TitleOverlayProps {
  menuScreen: 'main' | 'zones';
  selectedZone: ZoneId;
  quality: QualityTier;
  fps: number;
  showFps: boolean;
  coins: number;
  equippedWeapon: WeaponId;
  muted: boolean;
  records: BestRecordsMap;
  progress: PlayerProgressState;
  onGoToZones: () => void;
  onBackToMain: () => void;
  onSelectZone: (zone: ZoneId) => void;
  onSelectQuality: (tier: QualityTier) => void;
  onOpenShop: () => void;
  onOpenSettings: () => void;
  onOpenDailyBonus: () => void;
  onOpenRecords: () => void;
  onOpenRateUs: () => void;
  onOpenControls: () => void;
  onOpenPrivacy: () => void;
  onToggleMute: () => void;
  onRequestFullscreen: () => void;
  onStart: () => void;
}

const QUALITY_TIERS: QualityTier[] = ['low', 'medium', 'high'];

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  menuScreen,
  selectedZone,
  quality,
  fps,
  showFps,
  coins,
  equippedWeapon,
  muted,
  records,
  progress,
  onGoToZones,
  onBackToMain,
  onSelectZone,
  onSelectQuality,
  onOpenShop,
  onOpenSettings,
  onOpenDailyBonus,
  onOpenRecords,
  onOpenRateUs,
  onOpenControls,
  onOpenPrivacy,
  onToggleMute,
  onRequestFullscreen,
  onStart,
}) => {
  const fpsColor =
    fps >= 50 ? 'text-emerald-400' : fps >= 30 ? 'text-amber-400' : 'text-rose-400';

  const { isInstallable, install } = usePWAInstall();
  const dailyReady = canClaimDailyBonus(progress);
  const dailyRewardAmount = getNextDailyRewardAmount(progress);
  const selectedZoneMeta = ZONES.find((z) => z.id === selectedZone) ?? ZONES[0];
  const selectedZoneDiff = getZoneDifficulty(selectedZoneMeta.id);

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col justify-between safe-screen-pad overflow-y-auto"
      style={{
        background:
          menuScreen === 'main'
            ? 'linear-gradient(90deg, rgba(9,13,22,0.92) 0%, rgba(9,13,22,0.72) 34%, rgba(9,13,22,0.14) 68%, rgba(9,13,22,0) 100%)'
            : 'linear-gradient(180deg, rgba(9,13,22,0.78) 0%, rgba(9,13,22,0.3) 42%, rgba(9,13,22,0.94) 100%)',
      }}
    >
      {/* Top Bar: Brand + Coins + FPS + Fullscreen + Mute */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5">
          {menuScreen === 'zones' && (
            <button
              type="button"
              onClick={onBackToMain}
              aria-label="Bosh menyuga qaytish"
              className="min-h-[44px] px-3 bg-[#090d16]/85 border border-slate-700/80 hover:border-cyan-400/70 rounded-xl text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-cyan-400" />
              <span>Orqaga</span>
            </button>
          )}

          <svg viewBox="0 0 36 36" className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" aria-hidden="true">
            <polygon
              points="18,2 33,10 33,26 18,34 3,26 3,10"
              fill="rgba(6,182,212,0.16)"
              stroke="#06b6d4"
              strokeWidth="2"
            />
            <circle cx="18" cy="18" r="5" fill="#38bdf8" />
            <line x1="18" y1="6" x2="18" y2="11" stroke="#e2e8f0" strokeWidth="2" />
            <line x1="18" y1="25" x2="18" y2="30" stroke="#e2e8f0" strokeWidth="2" />
            <line x1="6" y1="18" x2="11" y2="18" stroke="#e2e8f0" strokeWidth="2" />
            <line x1="25" y1="18" x2="30" y2="18" stroke="#e2e8f0" strokeWidth="2" />
          </svg>
          <div>
            <h1 className="font-display text-lg sm:text-2xl font-bold tracking-wide text-white leading-none">
              KIBER-ARENA 3D
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
              Faol qurol: {WEAPONS[equippedWeapon].name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="bg-[#090d16]/85 border border-amber-500/40 rounded-xl px-2.5 py-2 flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="font-mono-num text-xs sm:text-sm font-bold text-amber-300">
              {coins.toLocaleString()}
            </span>
          </div>

          {showFps && (
            <div className="bg-[#090d16]/85 border border-slate-700/80 rounded-xl px-2.5 py-2 flex items-center gap-1">
              <span className={`font-mono-num text-xs sm:text-sm font-bold ${fpsColor}`}>
                {fps}
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">FPS</span>
            </div>
          )}

          {isInstallable && (
            <button
              type="button"
              onClick={() => void install()}
              aria-label="Ilovani o'rnatish"
              className="min-h-[44px] px-3 bg-cyan-500/20 border border-cyan-400/70 hover:bg-cyan-500/30 rounded-xl flex items-center gap-1.5 text-cyan-200 text-xs font-semibold whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">O&apos;rnatish</span>
            </button>
          )}

          <button
            type="button"
            onClick={onRequestFullscreen}
            aria-label="To'liq ekran"
            className="min-w-[44px] min-h-[44px] bg-[#090d16]/85 border border-slate-700/80 hover:border-slate-500 rounded-xl flex items-center justify-center text-slate-200"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Ovozni yoqish' : "Ovozni o'chirish"}
            className="min-w-[44px] min-h-[44px] bg-[#090d16]/85 border border-slate-700/80 hover:border-slate-500 rounded-xl flex items-center justify-center text-slate-200 transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Screen 1: Left-Aligned Vertical AAA Main Menu (3D arena showcase open on the right) */}
      {menuScreen === 'main' ? (
        <div className="w-full max-w-[330px] sm:max-w-[360px] flex-1 min-h-0 flex flex-col justify-between pt-2 sm:pt-4 gap-2">
          <div className="my-auto overflow-y-auto pr-0.5 space-y-2">
            {/* Compact Selected Zone Readout */}
            <div className="bg-[#090d16]/85 border border-slate-700/80 rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-300">
              <span className="truncate">
                Zona: <strong className={selectedZoneMeta.accentClass}>{selectedZoneMeta.name}</strong>
                <span className="text-slate-400"> · {selectedZoneDiff.difficultyLabel}</span>
              </span>
              <span className="font-mono-num text-cyan-300 shrink-0 font-semibold">
                {progress.unlockedZones.length}/{ZONES.length}
              </span>
            </div>

            {/* Vertical Column Menu Stack */}
            <nav aria-label="Asosiy menyu" className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={onGoToZones}
                className="w-full min-h-[46px] sm:min-h-[50px] px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 active:scale-[0.99] text-slate-950 font-display font-bold text-sm sm:text-base flex items-center justify-between transition-all whitespace-nowrap shrink-0"
              >
                <span className="flex items-center gap-2.5">
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current shrink-0" />
                  <span>O&apos;yinni boshlash</span>
                </span>
                <ChevronRight className="w-4 h-4 opacity-75 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onOpenShop}
                className="w-full min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-slate-950 font-display font-bold text-xs sm:text-sm flex items-center justify-between transition-all whitespace-nowrap shrink-0"
              >
                <span className="flex items-center gap-2.5">
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>Do&apos;kon</span>
                </span>
                <span className="font-mono-num text-[11px] font-bold text-slate-900/80 shrink-0">
                  {coins.toLocaleString()} koin
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenDailyBonus}
                className={`w-full min-h-[44px] px-4 rounded-xl font-display font-semibold text-xs sm:text-sm flex items-center justify-between border transition-colors whitespace-nowrap shrink-0 ${
                  dailyReady
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 hover:bg-emerald-500/30'
                    : 'bg-[#090d16]/88 border-slate-700/80 text-slate-200 hover:border-slate-500'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Gift className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Kunlik Bonus</span>
                </span>
                <span
                  className={`font-mono-num text-[11px] shrink-0 ${
                    dailyReady ? 'text-emerald-300 font-bold' : 'text-slate-400'
                  }`}
                >
                  {dailyReady ? `+${dailyRewardAmount}` : 'Olingan'}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenRecords}
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#090d16]/88 border border-slate-700/80 hover:border-cyan-400/70 text-slate-100 font-display font-semibold text-xs sm:text-sm flex items-center justify-between transition-colors whitespace-nowrap shrink-0"
              >
                <span className="flex items-center gap-2.5">
                  <Trophy className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Rekordlar</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#090d16]/88 border border-slate-700/80 hover:border-cyan-400/70 text-slate-100 font-display font-semibold text-xs sm:text-sm flex items-center justify-between transition-colors whitespace-nowrap shrink-0"
              >
                <span className="flex items-center gap-2.5">
                  <SlidersHorizontal className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Sozlamalar</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onOpenControls}
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#090d16]/88 border border-slate-700/80 hover:border-cyan-400/70 text-slate-100 font-display font-semibold text-xs sm:text-sm flex items-center justify-between transition-colors whitespace-nowrap shrink-0"
              >
                <span className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Qo&apos;llanma</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onOpenRateUs}
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#090d16]/88 border border-slate-700/80 hover:border-amber-400/70 text-slate-100 font-display font-semibold text-xs sm:text-sm flex items-center justify-between transition-colors whitespace-nowrap shrink-0"
              >
                <span className="flex items-center gap-2.5">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                  <span>Baholash</span>
                </span>
                <span className="font-mono-num text-[11px] text-amber-300 shrink-0">
                  {progress.userRating > 0 ? `${progress.userRating}/5` : '★'}
                </span>
              </button>
            </nav>
          </div>

          {/* Left Footer Meta */}
          <div className="flex items-center justify-between gap-2 px-1 text-[11px] text-slate-400 shrink-0">
            <span className="truncate">Chap joystik · O&apos;ng ekran: Nishon</span>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-cyan-300 shrink-0 font-medium py-1"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Maxfiylik · v{APP_VERSION}</span>
            </button>
          </div>
        </div>
      ) : (
        /* Screen 2: Zone Selection Screen with Sequential Unlocking & Progressive Difficulty */
        <div className="w-full max-w-6xl mx-auto mt-auto pt-2 space-y-2.5 sm:space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                Zona tanlash
              </h2>
              <p className="text-[11px] text-slate-300">
                Keyingi zonada dushmanlar kuchayadi, koin va ball mukofoti esa oshib boradi
              </p>
            </div>
            <div className="text-xs font-mono-num font-semibold text-cyan-300 shrink-0">
              {progress.unlockedZones.length} / {ZONES.length} ochiq
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2.5">
            {ZONES.map((z) => {
              const unlocked = progress.unlockedZones.includes(z.id);
              const completed = progress.completedZones.includes(z.id);
              const active = unlocked && selectedZone === z.id;
              const rec = records[z.id];
              const diff = getZoneDifficulty(z.id);
              const prevZoneId = getPreviousZone(z.id);
              const prevZoneName = prevZoneId
                ? ZONES.find((pz) => pz.id === prevZoneId)?.name ?? ''
                : '';

              return (
                <button
                  key={z.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onSelectZone(z.id)}
                  className={`text-left rounded-xl p-2.5 sm:p-3 border transition-colors ${
                    !unlocked
                      ? 'bg-[#090d16]/70 border-slate-800/80 opacity-70 cursor-not-allowed'
                      : active
                        ? 'bg-[#0e172a]/95 border-cyan-400'
                        : 'bg-[#090d16]/85 border-slate-700/80 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-display text-xs sm:text-sm font-bold truncate ${
                        !unlocked ? 'text-slate-400' : active ? z.accentClass : 'text-slate-100'
                      }`}
                    >
                      {diff.tierNumber}. {z.name}
                    </span>
                    {!unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    ) : completed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : null}
                  </div>

                  {/* Difficulty & Reward Line (Clean inline typography, zero pills) */}
                  <div className="mt-1 flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold truncate">
                    <span className={diff.difficultyColorClass}>{diff.difficultyLabel}</span>
                    <span className="text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono-num text-amber-300">{diff.rewardLabel} koin</span>
                  </div>

                  {unlocked ? (
                    <>
                      <p className="hidden lg:block text-[11px] text-slate-400 mt-1 line-clamp-1">
                        {z.subtitle}
                      </p>
                      <div className="mt-1 flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-400 font-mono-num truncate">
                        <span>{rec.bestScore.toLocaleString()}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rec.bestWave}-to&apos;lqin</span>
                      </div>
                    </>
                  ) : (
                    <p className="text-[10px] sm:text-[11px] text-amber-300/90 mt-1 line-clamp-2">
                      Avval {prevZoneName} 3-to&apos;lqinini yuting
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2.5 sm:gap-3 bg-[#090d16]/90 border border-slate-700/80 rounded-2xl p-2 sm:p-3">
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-xs font-semibold text-slate-300 whitespace-nowrap">
                Grafika:
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-900 rounded-xl border border-slate-800">
                {QUALITY_TIERS.map((tier) => {
                  const isSelected = quality === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => onSelectQuality(tier)}
                      className={`min-h-[40px] px-2.5 sm:px-3.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'bg-cyan-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {QUALITY_PRESETS[tier].label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={onStart}
              className="min-h-[44px] sm:min-h-[46px] px-5 sm:px-7 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 active:scale-[0.98] text-slate-950 font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              <span>Jangga kirish</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
