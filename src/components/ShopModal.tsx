import React, { useState } from 'react';
import { X, Check, Lock, Coins, ArrowUpCircle, Palette } from 'lucide-react';
import {
  EconomyState,
  UPGRADES,
  UpgradeId,
  WEAPON_ORDER,
  WEAPON_SKINS,
  WEAPONS,
  WeaponId,
  WeaponSkinId,
} from '../game/types';

interface ShopModalProps {
  economy: EconomyState;
  onBuyWeapon: (id: WeaponId) => void;
  onEquipWeapon: (id: WeaponId) => void;
  onBuyUpgrade: (id: UpgradeId) => void;
  onBuySkin: (skinId: WeaponSkinId, targetWeapon: WeaponId) => void;
  onEquipSkin: (skinId: WeaponSkinId, targetWeapon: WeaponId) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  economy,
  onBuyWeapon,
  onEquipWeapon,
  onBuyUpgrade,
  onBuySkin,
  onEquipSkin,
  onClose,
}) => {
  const [tab, setTab] = useState<'weapons' | 'skins' | 'upgrades'>('weapons');
  const [paintWeapon, setPaintWeapon] = useState<WeaponId>(economy.equippedWeapon);

  const activePaintWeapon = economy.unlockedWeapons.includes(paintWeapon)
    ? paintWeapon
    : economy.equippedWeapon;
  const activeWeaponSkin = economy.weaponSkins[activePaintWeapon] ?? 'default';

  return (
    <div className="fixed inset-0 z-50 bg-[#090d16]/88 flex items-center justify-center safe-modal-pad">
      <div className="w-full max-w-4xl max-h-[92dvh] bg-[#0e1526] border border-slate-700 rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">
              Qurol-yarog&apos; Do&apos;koni
            </h2>
            <div className="flex items-center gap-1.5 bg-amber-500/15 border border-amber-400/40 rounded-lg px-2.5 py-1">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="font-mono-num text-sm font-bold text-amber-300">
                {economy.coins.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setTab('weapons')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  tab === 'weapons'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Qurollar ({WEAPON_ORDER.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('skins')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1 ${
                  tab === 'skins'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Bo&apos;yoqlar</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('upgrades')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  tab === 'upgrades'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Kuchaytirish
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body (Scrollable for landscape phones) */}
        <div className="p-3 sm:p-4 overflow-y-auto flex-1">
          {tab === 'weapons' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {WEAPON_ORDER.map((id, index) => {
                const w = WEAPONS[id];
                const unlocked = economy.unlockedWeapons.includes(id);
                const equipped = economy.equippedWeapon === id;
                const canAfford = economy.coins >= w.price;

                const dmgDisplay = w.damage * w.pellets;
                const dmgPct = Math.min(100, (dmgDisplay / 150) * 100);
                const ratePct = Math.min(100, (0.052 / w.fireRate) * 100);

                return (
                  <div
                    key={id}
                    className={`rounded-xl p-3.5 border flex flex-col justify-between gap-3 ${
                      equipped
                        ? 'bg-[#111c33] border-cyan-400'
                        : 'bg-slate-900/90 border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-white">
                          {index + 1}. {w.name}
                        </span>
                        {equipped ? (
                          <span className="text-[11px] font-semibold text-cyan-300">
                            Tanlangan
                          </span>
                        ) : unlocked ? (
                          <span className="text-[11px] font-medium text-emerald-400">
                            Ochilgan
                          </span>
                        ) : (
                          <span className="text-[11px] font-mono-num font-bold text-amber-300 flex items-center gap-1">
                            <Coins className="w-3 h-3" />
                            {w.price}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                        {w.description}
                      </p>

                      {/* Stat bars */}
                      <div className="mt-2.5 space-y-1.5 text-[11px]">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 w-14">Zarar</span>
                          <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-rose-400"
                              style={{ width: `${dmgPct}%` }}
                            />
                          </div>
                          <span className="font-mono-num text-slate-200 w-8 text-right">
                            {dmgDisplay}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 w-14">Tezlik</span>
                          <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-cyan-400"
                              style={{ width: `${ratePct}%` }}
                            />
                          </div>
                          <span className="font-mono-num text-slate-200 w-8 text-right">
                            {w.magSize}
                          </span>
                        </div>
                      </div>
                    </div>

                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => onEquipWeapon(id)}
                        disabled={equipped}
                        className={`min-h-[40px] w-full rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          equipped
                            ? 'bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 cursor-default'
                            : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        <span>{equipped ? 'Faol qurol' : 'Tanlash'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onBuyWeapon(id)}
                        disabled={!canAfford}
                        className={`min-h-[40px] w-full rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                          canAfford
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                            : 'bg-slate-800/60 text-slate-500 border border-slate-800 cursor-not-allowed'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Sotib olish · {w.price}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : tab === 'skins' ? (
            <div className="space-y-3">
              {/* Target Weapon Selector for Painting */}
              <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-xl p-2 overflow-x-auto">
                <span className="text-xs font-semibold text-slate-300 whitespace-nowrap px-1">
                  Bo&apos;yaladigan qurol:
                </span>
                {WEAPON_ORDER.filter((w) => economy.unlockedWeapons.includes(w)).map((wId) => {
                  const isSel = activePaintWeapon === wId;
                  return (
                    <button
                      key={wId}
                      type="button"
                      onClick={() => setPaintWeapon(wId)}
                      className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        isSel
                          ? 'bg-cyan-400 text-slate-950'
                          : 'bg-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      {WEAPONS[wId].shortName}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {WEAPON_SKINS.map((skin) => {
                  const unlocked = economy.unlockedSkins.includes(skin.id);
                  const equipped = activeWeaponSkin === skin.id;
                  const canAfford = economy.coins >= skin.price;

                  return (
                    <div
                      key={skin.id}
                      className={`rounded-xl p-3 border flex flex-col justify-between gap-2.5 ${
                        equipped
                          ? 'bg-[#111c33] border-cyan-400'
                          : 'bg-slate-900/90 border-slate-800'
                      }`}
                    >
                      <div className="space-y-2">
                        {/* Procedural Paint Preview Swatch */}
                        <div
                          className="h-12 rounded-lg border border-white/15 relative overflow-hidden"
                          style={{
                            background: `linear-gradient(135deg, ${skin.primaryHex} 0%, ${skin.secondaryHex} 60%, ${skin.accentHex} 100%)`,
                          }}
                        >
                          <div
                            className="absolute inset-y-0 right-3 w-3 opacity-80"
                            style={{ backgroundColor: skin.accentHex }}
                          />
                        </div>

                        <div className="flex items-center justify-between gap-1">
                          <span className="font-display text-sm font-bold text-white truncate">
                            {skin.name}
                          </span>
                          {!unlocked && (
                            <span className="text-[11px] font-mono-num font-bold text-amber-300 flex items-center gap-1 shrink-0">
                              <Coins className="w-3 h-3" />
                              {skin.price}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 leading-snug">
                          {skin.description}
                        </p>
                      </div>

                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => onEquipSkin(skin.id, activePaintWeapon)}
                          disabled={equipped}
                          className={`min-h-[38px] w-full rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                            equipped
                              ? 'bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 cursor-default'
                              : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                          <span>{equipped ? "Qo'llangan" : "Qo'llash"}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onBuySkin(skin.id, activePaintWeapon)}
                          disabled={!canAfford}
                          className={`min-h-[38px] w-full rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                            canAfford
                              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                              : 'bg-slate-800/60 text-slate-500 border border-slate-800 cursor-not-allowed'
                          }`}
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Ochish · {skin.price}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {UPGRADES.map((up) => {
                const lvl = economy.upgrades[up.id];
                const isMax = lvl >= up.maxLevel;
                const price = up.basePrice + lvl * up.priceStep;
                const canAfford = !isMax && economy.coins >= price;

                return (
                  <div
                    key={up.id}
                    className="rounded-xl p-3.5 border border-slate-800 bg-slate-900/90 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-white">
                          {up.name}
                        </span>
                        <span className="font-mono-num text-xs font-semibold text-cyan-300">
                          {lvl} / {up.maxLevel}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">{up.description}</p>
                      <div className="text-[11px] font-medium text-emerald-400 mt-1">
                        Har daraja: {up.bonusPerLevelLabel}
                      </div>

                      {/* Level pips */}
                      <div className="grid grid-cols-5 gap-1.5 mt-2.5">
                        {Array.from({ length: up.maxLevel }).map((_, idx) => (
                          <div
                            key={idx}
                            className={`h-1.5 rounded-full ${
                              idx < lvl ? 'bg-cyan-400' : 'bg-slate-800'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onBuyUpgrade(up.id)}
                      disabled={!canAfford || isMax}
                      className={`min-h-[40px] w-full rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                        isMax
                          ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 cursor-default'
                          : canAfford
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                            : 'bg-slate-800/60 text-slate-500 border border-slate-800 cursor-not-allowed'
                      }`}
                    >
                      <ArrowUpCircle className="w-4 h-4" />
                      <span>
                        {isMax ? 'Maksimal daraja' : `Kuchaytirish · ${price} koin`}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
