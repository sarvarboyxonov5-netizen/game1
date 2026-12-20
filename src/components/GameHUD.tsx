import React from 'react';
import { Pause, Volume2, VolumeX, Coins } from 'lucide-react';
import { HudSnapshot, WEAPON_ORDER, WEAPONS, WeaponId } from '../game/types';

interface GameHUDProps {
  hud: HudSnapshot;
  muted: boolean;
  showFps: boolean;
  onSwitchWeapon: (id: WeaponId) => void;
  onToggleMute: () => void;
  onPause: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  muted,
  showFps,
  onSwitchWeapon,
  onToggleMute,
  onPause,
}) => {
  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const shieldPct = Math.max(0, Math.min(100, (hud.shield / hud.maxShield) * 100));
  const fpsColor =
    hud.fps >= 50 ? 'text-emerald-400' : hud.fps >= 30 ? 'text-amber-400' : 'text-rose-400';

  return (
    <div className="fixed inset-0 z-10 pointer-events-none select-none overflow-hidden">
      {/* Red edge damage vignette */}
      {hud.damageFlashAlpha > 0.02 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: hud.damageFlashAlpha,
            boxShadow: 'inset 0 0 90px 28px rgba(239, 68, 68, 0.72)',
          }}
        />
      )}

      {/* Sniper Optical Scope Overlay */}
      {hud.scoped && (
        <div
          className="absolute inset-0 pointer-events-none flex items-center justify-center"
          style={{
            background:
              'radial-gradient(circle at center, rgba(0,0,0,0) 31%, rgba(6,10,18,0.88) 38%, rgba(4,7,13,0.98) 100%)',
          }}
        >
          <div className="relative w-[64vmin] h-[64vmin] rounded-full border-2 border-emerald-400/55 flex items-center justify-center">
            <div className="absolute inset-x-0 top-1/2 h-px bg-emerald-400/45" />
            <div className="absolute inset-y-0 left-1/2 w-px bg-emerald-400/45" />
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="absolute bottom-5 text-[11px] font-mono-num text-emerald-300/80">
              2.2x OPTIKA
            </span>
          </div>
        </div>
      )}

      {/* Top Row HUD */}
      <div className="flex items-start justify-between safe-hud-top gap-2">
        {/* Top-Left: Health, Shield, Wave, Score & Coins */}
        <div className="bg-[#090d16]/80 border border-slate-700/70 rounded-xl px-3 py-2 min-w-[165px] sm:min-w-[225px]">
          <div className="flex items-center justify-between text-xs text-slate-300 mb-1 gap-2">
            <span className="font-display font-semibold tracking-wide text-slate-100">
              {hud.wave}-TO&apos;LQIN
              <span className="text-[10px] font-medium text-slate-400 ml-1.5">
                · {hud.zoneDifficultyLabel} {hud.zoneRewardMult.toFixed(hud.zoneRewardMult % 1 === 0 ? 1 : 2)}x
              </span>
            </span>
            <span className="font-mono-num text-cyan-300 font-semibold">
              {hud.score.toLocaleString()}
            </span>
          </div>

          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mb-1">
            <div
              className="h-full bg-sky-400 transition-transform duration-75 origin-left"
              style={{ transform: `scaleX(${shieldPct / 100})` }}
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="h-2 flex-1 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-transform duration-75 origin-left ${
                  hpPct > 35 ? 'bg-emerald-400' : 'bg-rose-500'
                }`}
                style={{ transform: `scaleX(${hpPct / 100})` }}
              />
            </div>
            <span className="font-mono-num text-xs font-bold text-slate-100 w-8 text-right">
              {hud.hp}
            </span>
          </div>

          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400 font-mono-num">
            <span>Dushman: {hud.enemiesRemaining}</span>
            <span className="text-amber-300 font-semibold flex items-center gap-1">
              <Coins className="w-3 h-3" />
              {hud.totalCoins}
            </span>
          </div>
        </div>

        {/* Top-Center: Mini-Boss Bar (when active) OR Compact Weapon Switcher */}
        <div className="flex flex-col items-center gap-1.5 flex-1 max-w-md pointer-events-auto">
          {hud.boss.active && (
            <div className="w-full bg-[#090d16]/85 border border-rose-500/60 rounded-xl px-3.5 py-1.5 pointer-events-none">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-display font-bold text-rose-400">{hud.boss.name}</span>
                <span className="font-mono-num text-slate-200">
                  {hud.boss.hp} / {hud.boss.maxHp}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-500 origin-left"
                  style={{
                    transform: `scaleX(${Math.max(0, hud.boss.hp / Math.max(1, hud.boss.maxHp))})`,
                  }}
                />
              </div>
              {hud.boss.telegraphing && (
                <div className="mt-0.5 text-[10px] font-semibold text-amber-300 text-center">
                  ZARBA TAYYORLANMOQDA
                </div>
              )}
            </div>
          )}

          {/* Top Quick Weapon Switcher (horizontally scrollable for up to 8 unlocked weapons) */}
          <div className="flex items-center gap-1 bg-[#090d16]/80 border border-slate-700/70 rounded-xl p-1 max-w-full overflow-x-auto">
            {WEAPON_ORDER.map((id) => {
              const unlocked = hud.unlockedWeapons.includes(id);
              if (!unlocked) return null;
              const active = hud.equippedWeapon === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSwitchWeapon(id)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-cyan-400 text-slate-950'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {WEAPONS[id].shortName}
                </button>
              );
            })}
          </div>
        </div>

        {/* Top-Right: Live FPS, Mute & Pause */}
        <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
          {showFps && (
            <div className="bg-[#090d16]/80 border border-slate-700/70 rounded-xl px-2.5 py-2 flex items-center gap-1">
              <span className={`font-mono-num text-xs sm:text-sm font-bold ${fpsColor}`}>
                {hud.fps}
              </span>
              <span className="text-[10px] font-semibold text-slate-400">FPS</span>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Ovozni yoqish' : "Ovozni o'chirish"}
            className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] bg-[#090d16]/80 border border-slate-700/70 hover:border-slate-500 rounded-xl flex items-center justify-center text-slate-200 transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="To'xtatish"
            className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] bg-[#090d16]/80 border border-slate-700/70 hover:border-slate-500 rounded-xl flex items-center justify-center text-slate-100 transition-colors"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Wave Banner */}
      {hud.waveBannerAlpha > 0.05 && (
        <div
          className="absolute top-20 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-xl bg-[#090d16]/85 border border-cyan-500/40 text-center"
          style={{ opacity: Math.min(1, hud.waveBannerAlpha * 1.4) }}
        >
          <span className="font-display text-xs sm:text-base font-bold tracking-wider text-slate-100 whitespace-nowrap">
            {hud.waveBannerText}
          </span>
        </div>
      )}

      {/* Active Zone Tactical Buff / Hazard Indicator */}
      {hud.zoneEffectText && (
        <div
          className={`absolute top-28 left-1/2 -translate-x-1/2 px-3 py-1 rounded-lg border text-xs font-display font-bold tracking-wide whitespace-nowrap ${
            hud.zoneEffectTone === 'hazard'
              ? 'bg-rose-950/85 border-rose-400 text-rose-200'
              : hud.zoneEffectTone === 'boost'
                ? 'bg-cyan-950/85 border-cyan-400 text-cyan-200'
                : 'bg-emerald-950/85 border-emerald-400 text-emerald-200'
          }`}
        >
          {hud.zoneEffectText}
        </div>
      )}

      {/* Center Dynamic Reticle + Hit Marker */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center">
        <div className="w-1 h-1 rounded-full bg-white" />
        <div className="absolute -top-0.5 w-0.5 h-2 bg-white/85" />
        <div className="absolute -bottom-0.5 w-0.5 h-2 bg-white/85" />
        <div className="absolute -left-0.5 h-0.5 w-2 bg-white/85" />
        <div className="absolute -right-0.5 h-0.5 w-2 bg-white/85" />

        {hud.hitMarkerAlpha > 0.04 && (
          <svg
            viewBox="0 0 32 32"
            className="absolute inset-0 w-8 h-8"
            style={{ opacity: hud.hitMarkerAlpha }}
          >
            <line
              x1="6"
              y1="6"
              x2="12"
              y2="12"
              stroke={hud.hitMarkerCritical ? '#facc15' : '#ffffff'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <line
              x1="26"
              y1="6"
              x2="20"
              y2="12"
              stroke={hud.hitMarkerCritical ? '#facc15' : '#ffffff'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <line
              x1="6"
              y1="26"
              x2="12"
              y2="20"
              stroke={hud.hitMarkerCritical ? '#facc15' : '#ffffff'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <line
              x1="26"
              y1="26"
              x2="20"
              y2="20"
              stroke={hud.hitMarkerCritical ? '#facc15' : '#ffffff'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>

      {/* Ammo Readout (Android safe-area centered between thumb controls) */}
      <div className="absolute safe-bottom-center left-1/2 -translate-x-1/2 bg-[#090d16]/80 border border-slate-700/70 rounded-xl px-3.5 py-2 flex items-center gap-3">
        <span className="text-[11px] font-semibold text-cyan-300 hidden sm:inline">
          {WEAPONS[hud.equippedWeapon].shortName}
        </span>

        {hud.reloading ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-amber-300">O&apos;QLANMOQDA</span>
            <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-400 origin-left"
                style={{ transform: `scaleX(${hud.reloadProgress})` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-baseline gap-1 font-mono-num">
            <span
              className={`text-base sm:text-xl font-bold ${
                hud.ammo <= Math.max(2, Math.floor(hud.maxAmmo * 0.2))
                  ? 'text-rose-400'
                  : 'text-slate-100'
              }`}
            >
              {hud.ammo}
            </span>
            <span className="text-xs text-slate-400">/ {hud.maxAmmo}</span>
          </div>
        )}
      </div>
    </div>
  );
};
