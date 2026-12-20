import React from 'react';
import { RotateCcw, Play, MapPin, ShoppingBag, Coins, Trophy, ArrowRight, BookOpen, Vibrate } from 'lucide-react';
import {
  BestRecordsMap,
  getZoneDifficulty,
  QUALITY_PRESETS,
  QualityTier,
  ZONES,
  ZoneId,
} from '../game/types';

interface PauseModalProps {
  quality: QualityTier;
  sensitivity: number;
  hapticsEnabled: boolean;
  muted: boolean;
  coins: number;
  onSelectQuality: (tier: QualityTier) => void;
  onChangeSensitivity: (val: number) => void;
  onToggleHaptics: () => void;
  onToggleMute: () => void;
  onOpenShop: () => void;
  onOpenControls: () => void;
  onResume: () => void;
  onRestart: () => void;
  onExitToTitle: () => void;
}

const TIERS: QualityTier[] = ['low', 'medium', 'high'];

export const PauseModal: React.FC<PauseModalProps> = ({
  quality,
  sensitivity,
  hapticsEnabled,
  muted,
  coins,
  onSelectQuality,
  onChangeSensitivity,
  onToggleHaptics,
  onToggleMute,
  onOpenShop,
  onOpenControls,
  onResume,
  onRestart,
  onExitToTitle,
}) => {
  return (
    <div className="fixed inset-0 z-40 bg-[#090d16]/78 flex items-center justify-center safe-modal-pad">
      <div className="w-full max-w-xl max-h-[92dvh] overflow-y-auto bg-[#0e1526] border border-slate-700 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">
            O&apos;yin to&apos;xtatildi
          </h2>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-amber-500/15 border border-amber-400/40 rounded-lg px-2.5 py-1 text-xs font-mono-num font-bold text-amber-300">
              <Coins className="w-3.5 h-3.5" />
              {coins.toLocaleString()}
            </div>
            <button
              type="button"
              onClick={onOpenControls}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-sky-300 hover:border-sky-400/70 flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Qo&apos;llanma</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:border-slate-500"
            >
              {muted ? "Ovoz: O'chirilgan" : 'Ovoz: Yoqilgan'}
            </button>
          </div>
        </div>

        {/* Landscape 2-col settings grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-300">Grafika sifati</div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-900 rounded-xl border border-slate-800">
              {TIERS.map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => onSelectQuality(tier)}
                  className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${
                    quality === tier
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {QUALITY_PRESETS[tier].label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Vibrate className="w-3.5 h-3.5 text-cyan-400" />
              <span>Vibratsiya (Haptika)</span>
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-900 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => !hapticsEnabled && onToggleHaptics()}
                className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${
                  hapticsEnabled
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Yoqilgan
              </button>
              <button
                type="button"
                onClick={() => hapticsEnabled && onToggleHaptics()}
                className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${
                  !hapticsEnabled
                    ? 'bg-slate-200 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                O&apos;chirilgan
              </button>
            </div>
          </div>
        </div>

        {/* Sensitivity */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300">Nishon sezgirligi</span>
            <span className="font-mono-num text-cyan-300 font-semibold">
              {sensitivity.toFixed(1)}x
            </span>
          </div>
          <input
            type="range"
            min={0.4}
            max={2.4}
            step={0.1}
            value={sensitivity}
            onChange={(e) => onChangeSensitivity(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <button
            type="button"
            onClick={onResume}
            className="col-span-2 sm:col-span-1 min-h-[44px] rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Davom etish</span>
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            className="min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Do&apos;kon</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Qayta</span>
          </button>

          <button
            type="button"
            onClick={onExitToTitle}
            className="min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <MapPin className="w-4 h-4" />
            <span>Zonalar</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  stats: {
    score: number;
    wave: number;
    kills: number;
    accuracy: number;
    coinsEarned: number;
    zone: ZoneId;
  };
  records: BestRecordsMap;
  onOpenShop: () => void;
  onRestart: () => void;
  onExitToTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  records,
  onOpenShop,
  onRestart,
  onExitToTitle,
}) => {
  const zoneMeta = ZONES.find((z) => z.id === stats.zone) ?? ZONES[0];
  const best = records[stats.zone];
  const isNewRecord = stats.score > 0 && stats.score >= best.bestScore;

  return (
    <div className="fixed inset-0 z-40 bg-[#090d16]/84 flex items-center justify-center safe-modal-pad">
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-[#0e1526] border border-slate-700 rounded-2xl p-5 space-y-4 text-center">
        <div>
          <div className="text-xs font-semibold text-slate-400">{zoneMeta.name}</div>
          <h2 className="font-display text-2xl font-bold text-white mt-0.5">
            Jang yakunlandi
          </h2>
          {isNewRecord && (
            <p className="text-xs font-semibold text-amber-300 mt-1">
              Yangi shaxsiy rekord!
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[11px] text-slate-400">Ball</div>
            <div className="font-mono-num text-lg font-bold text-cyan-300">
              {stats.score.toLocaleString()}
            </div>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[11px] text-slate-400">To&apos;lqin</div>
            <div className="font-mono-num text-lg font-bold text-slate-100">
              {stats.wave}
            </div>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[11px] text-slate-400">Koinlar</div>
            <div className="font-mono-num text-lg font-bold text-amber-300">
              +{stats.coinsEarned}
            </div>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[11px] text-slate-400">Aniqlik</div>
            <div className="font-mono-num text-lg font-bold text-emerald-400">
              {stats.accuracy}%
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400 font-mono-num">
          Eng yaxshi: {best.bestScore.toLocaleString()} ball · {best.bestWave}-to&apos;lqin · {stats.kills} yo&apos;q qilindi
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={onExitToTitle}
            className="min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <MapPin className="w-4 h-4" />
            <span>Zonalar</span>
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            className="min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Do&apos;kon</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="min-h-[44px] rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Qayta</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface VictoryModalProps {
  stats: {
    score: number;
    wave: number;
    kills: number;
    accuracy: number;
    coinsEarned: number;
    zone: ZoneId;
  };
  newlyUnlockedZone: ZoneId | null;
  nextZone: ZoneId | null;
  onPlayNextZone: (zone: ZoneId) => void;
  onContinueEndless: () => void;
  onExitToZones: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  stats,
  newlyUnlockedZone,
  nextZone,
  onPlayNextZone,
  onContinueEndless,
  onExitToZones,
}) => {
  const currentMeta = ZONES.find((z) => z.id === stats.zone) ?? ZONES[0];
  const currentDiff = getZoneDifficulty(currentMeta.id);
  const victoryBonusCoins = Math.round(105 * currentDiff.rewardMult);
  const unlockedMeta = newlyUnlockedZone ? ZONES.find((z) => z.id === newlyUnlockedZone) : null;
  const nextMeta = nextZone ? ZONES.find((z) => z.id === nextZone) : null;

  return (
    <div className="fixed inset-0 z-40 bg-[#090d16]/84 flex items-center justify-center safe-modal-pad">
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-[#0e1526] border border-emerald-500/50 rounded-2xl p-5 space-y-4 text-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center mb-2">
            <Trophy className="w-6 h-6 text-emerald-400" />
          </div>
          <div className="text-xs font-semibold text-emerald-300">
            {currentMeta.name} · {currentDiff.difficultyLabel} ({currentDiff.rewardLabel})
          </div>
          <h2 className="font-display text-2xl font-bold text-white mt-0.5">
            Zona yutildi!
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            3-to&apos;lqin Mini-Bossi mag&apos;lub etildi · +{victoryBonusCoins} g&apos;alaba koini
          </p>
        </div>

        {unlockedMeta && (
          <div className="rounded-xl bg-cyan-500/15 border border-cyan-400/60 px-3.5 py-2.5 text-xs font-semibold text-cyan-200">
            Yangi zona ochildi: <span className="font-bold text-white">{unlockedMeta.name}</span>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[11px] text-slate-400">Ball</div>
            <div className="font-mono-num text-lg font-bold text-cyan-300">
              {stats.score.toLocaleString()}
            </div>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[11px] text-slate-400">Yo&apos;q qilindi</div>
            <div className="font-mono-num text-lg font-bold text-slate-100">{stats.kills}</div>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[11px] text-slate-400">Koinlar</div>
            <div className="font-mono-num text-lg font-bold text-amber-300">
              +{stats.coinsEarned}
            </div>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[11px] text-slate-400">Aniqlik</div>
            <div className="font-mono-num text-lg font-bold text-emerald-400">
              {stats.accuracy}%
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onExitToZones}
            className="min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <MapPin className="w-4 h-4" />
            <span>Zonalar</span>
          </button>

          <button
            type="button"
            onClick={onContinueEndless}
            className="min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Cheksiz davom</span>
          </button>

          {nextMeta && (
            <button
              type="button"
              onClick={() => onPlayNextZone(nextMeta.id)}
              className="min-h-[44px] rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <span>Keyingi zona</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

