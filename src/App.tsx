/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameHUD } from './components/GameHUD';
import { DailyBonusModal, RateUsModal, RecordsModal } from './components/MenuModals';
import { GameOverModal, PauseModal, VictoryModal } from './components/Modals';
import { ControlsGuideModal, PrivacyPolicyModal } from './components/PlayStoreModals';
import { RotateOverlay } from './components/RotateOverlay';
import { SettingsModal } from './components/SettingsModal';
import { ShopModal } from './components/ShopModal';
import { TitleOverlay } from './components/TitleOverlay';
import { TouchControls } from './components/TouchControls';
import { soundEngine } from './game/audio';
import { ShooterEngine } from './game/engine';
import { haptics } from './game/haptics';
import {
  BestRecordsMap,
  canClaimDailyBonus,
  EconomyState,
  GamePhase,
  GameSettings,
  getNextDailyRewardAmount,
  getNextZone,
  HudSnapshot,
  loadBestRecords,
  loadEconomy,
  loadProgress,
  loadSettings,
  PlayerProgressState,
  QualityTier,
  resetAllGameProgress,
  saveBestRecord,
  saveEconomy,
  saveProgress,
  saveSettings,
  UPGRADES,
  UpgradeId,
  WEAPON_SKINS,
  WEAPONS,
  WeaponId,
  WeaponSkinId,
  ZoneId,
} from './game/types';

const INITIAL_HUD: HudSnapshot = {
  hp: 100,
  maxHp: 100,
  shield: 50,
  maxShield: 50,
  ammo: 15,
  maxAmmo: 15,
  reloading: false,
  reloadProgress: 0,
  dashReady: true,
  dashCooldownRatio: 1,
  wave: 1,
  enemiesRemaining: 0,
  score: 0,
  sessionCoins: 0,
  totalCoins: 0,
  equippedWeapon: 'pistol',
  unlockedWeapons: ['pistol'],
  scoped: false,
  kills: 0,
  accuracy: 100,
  fps: 60,
  hitMarkerAlpha: 0,
  hitMarkerCritical: false,
  damageFlashAlpha: 0,
  waveBannerText: '',
  waveBannerAlpha: 0,
  zoneEffectText: null,
  zoneEffectTone: null,
  zoneId: 'cyber',
  zoneDifficultyLabel: 'Oson',
  zoneRewardMult: 1.0,
  nearbyDrop: null,
  boss: { active: false, name: '', hp: 0, maxHp: 1, telegraphing: false },
};

interface RunStats {
  score: number;
  wave: number;
  kills: number;
  accuracy: number;
  coinsEarned: number;
  zone: ZoneId;
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ShooterEngine | null>(null);

  const [progress, setProgress] = useState<PlayerProgressState>(() => loadProgress());
  const [settings, setSettings] = useState<GameSettings>(() => {
    const loaded = loadSettings();
    const prog = loadProgress();
    return prog.unlockedZones.includes(loaded.zone) ? loaded : { ...loaded, zone: 'cyber' };
  });
  const [records, setRecords] = useState<BestRecordsMap>(() => loadBestRecords());
  const [economy, setEconomy] = useState<EconomyState>(() => loadEconomy());
  const [phase, setPhase] = useState<GamePhase>('title');
  const [menuScreen, setMenuScreen] = useState<'main' | 'zones'>('main');
  const [shopOpen, setShopOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dailyOpen, setDailyOpen] = useState(false);
  const [recordsOpen, setRecordsOpen] = useState(false);
  const [rateOpen, setRateOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [pendingFirstStartZone, setPendingFirstStartZone] = useState<ZoneId | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [contextLost, setContextLost] = useState(false);
  const [portraitDismissed, setPortraitDismissed] = useState(false);
  const [isPortrait, setIsPortrait] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight > window.innerWidth : false,
  );
  const [gameOverStats, setGameOverStats] = useState<RunStats | null>(null);
  const [victoryStats, setVictoryStats] = useState<RunStats | null>(null);
  const [newlyUnlockedZone, setNewlyUnlockedZone] = useState<ZoneId | null>(null);

  // Track Portrait vs Landscape orientation for Android
  useEffect(() => {
    const checkOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth;
      setIsPortrait(portrait);
      if (!portrait) {
        setPortraitDismissed(false);
      }
    };
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  useEffect(() => {
    saveSettings(settings);
    soundEngine.setMuted(settings.muted);
    haptics.setEnabled(settings.hapticsEnabled);
  }, [settings]);

  useEffect(() => {
    saveEconomy(economy);
    engineRef.current?.syncEconomy(economy);
  }, [economy]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const economyRef = useRef(economy);
  economyRef.current = economy;
  const progressRef = useRef(progress);
  progressRef.current = progress;

  // Mount Three.js Engine once
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const initialSettings = loadSettings();
    const initialProgress = loadProgress();
    const safeInitialZone = initialProgress.unlockedZones.includes(initialSettings.zone)
      ? initialSettings.zone
      : 'cyber';
    const initialEconomy = loadEconomy();
    soundEngine.setMuted(initialSettings.muted);
    haptics.setEnabled(initialSettings.hapticsEnabled);

    const engine = new ShooterEngine(
      container,
      safeInitialZone,
      initialSettings.quality,
      initialSettings.sensitivity,
      initialSettings.drsEnabled,
      initialSettings.baseFov,
      initialEconomy,
      (snapshot) => setHud(snapshot),
      (deltaCoins) => {
        setEconomy((prev) => ({ ...prev, coins: prev.coins + deltaCoins }));
      },
      (weaponId) => {
        setEconomy((prev) =>
          prev.unlockedWeapons.includes(weaponId)
            ? { ...prev, equippedWeapon: weaponId }
            : prev,
        );
      },
      (finalStats) => {
        setRecords(saveBestRecord(finalStats.zone, finalStats.score, finalStats.wave));
        setGameOverStats(finalStats);
        setPhase('gameover');
      },
      (lost) => setContextLost(lost),
      (victoryData) => {
        setRecords(saveBestRecord(victoryData.zone, victoryData.score, victoryData.wave));
        const nextZoneId = getNextZone(victoryData.zone);
        let unlockedNow: ZoneId | null = null;
        setProgress((prev) => {
          const completedZones = prev.completedZones.includes(victoryData.zone)
            ? prev.completedZones
            : [...prev.completedZones, victoryData.zone];
          let unlockedZones = prev.unlockedZones;
          if (nextZoneId && !prev.unlockedZones.includes(nextZoneId)) {
            unlockedZones = [...prev.unlockedZones, nextZoneId];
            unlockedNow = nextZoneId;
          }
          const updated = { ...prev, completedZones, unlockedZones };
          saveProgress(updated);
          return updated;
        });
        setNewlyUnlockedZone(unlockedNow);
        setVictoryStats(victoryData);
        setPhase('victory');
      },
    );
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Android Hardware Back Button, Auto-Pause & Focus-Loss Touch Safety
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const menuScreenRef = useRef(menuScreen);
  menuScreenRef.current = menuScreen;
  const shopOpenRef = useRef(shopOpen);
  shopOpenRef.current = shopOpen;
  const settingsOpenRef = useRef(settingsOpen);
  settingsOpenRef.current = settingsOpen;
  const dailyOpenRef = useRef(dailyOpen);
  dailyOpenRef.current = dailyOpen;
  const recordsOpenRef = useRef(recordsOpen);
  recordsOpenRef.current = recordsOpen;
  const rateOpenRef = useRef(rateOpen);
  rateOpenRef.current = rateOpen;
  const privacyOpenRef = useRef(privacyOpen);
  privacyOpenRef.current = privacyOpen;
  const controlsOpenRef = useRef(controlsOpen);
  controlsOpenRef.current = controlsOpen;

  useEffect(() => {
    const handleBackAction = (): boolean => {
      if (privacyOpenRef.current) {
        setPrivacyOpen(false);
        return true;
      }
      if (controlsOpenRef.current) {
        setControlsOpen(false);
        setPendingFirstStartZone(null);
        return true;
      }
      if (shopOpenRef.current) {
        setShopOpen(false);
        return true;
      }
      if (settingsOpenRef.current) {
        setSettingsOpen(false);
        return true;
      }
      if (dailyOpenRef.current) {
        setDailyOpen(false);
        return true;
      }
      if (recordsOpenRef.current) {
        setRecordsOpen(false);
        return true;
      }
      if (rateOpenRef.current) {
        setRateOpen(false);
        return true;
      }
      if (phaseRef.current === 'title' && menuScreenRef.current === 'zones') {
        setMenuScreen('main');
        return true;
      }
      if (phaseRef.current === 'playing') {
        engineRef.current?.setPhase('paused');
        setPhase('paused');
        return true;
      }
      if (phaseRef.current === 'paused') {
        engineRef.current?.setPhase('playing');
        setPhase('playing');
        return true;
      }
      if (phaseRef.current === 'gameover' || phaseRef.current === 'victory') {
        setGameOverStats(null);
        setVictoryStats(null);
        setNewlyUnlockedZone(null);
        engineRef.current?.setPhase('title');
        setMenuScreen('zones');
        setPhase('title');
        return true;
      }
      return false;
    };

    const winBridge = window as unknown as { __kiberHandleBack?: () => boolean };
    winBridge.__kiberHandleBack = handleBackAction;

    const onVisibilityChange = () => {
      if (document.hidden && phaseRef.current === 'playing') {
        engineRef.current?.setPhase('paused');
        setPhase('paused');
      }
    };

    const onBlur = () => {
      if (engineRef.current) {
        engineRef.current.input.moveX = 0;
        engineRef.current.input.moveY = 0;
        engineRef.current.input.firing = false;
        engineRef.current.input.sprinting = false;
        engineRef.current.input.scoped = false;
      }
    };

    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      delete winBridge.__kiberHandleBack;
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const handleRequestLandscapeFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      const orient = screen.orientation as unknown as { lock?: (mode: string) => Promise<void> };
      if (orient?.lock) {
        await orient.lock('landscape');
      }
    } catch {
      // Some browsers restrict orientation lock outside PWA; allow user to proceed gracefully
    }
  }, []);

  const handleSelectZone = useCallback(
    (zone: ZoneId) => {
      if (!progress.unlockedZones.includes(zone)) return;
      setSettings((prev) => ({ ...prev, zone }));
      engineRef.current?.loadZone(zone);
    },
    [progress.unlockedZones],
  );

  const handleSelectQuality = useCallback((quality: QualityTier) => {
    setSettings((prev) => ({ ...prev, quality }));
    engineRef.current?.applyQuality(quality);
  }, []);

  const handleChangeSensitivity = useCallback((sensitivity: number) => {
    setSettings((prev) => ({ ...prev, sensitivity }));
    engineRef.current?.setSensitivity(sensitivity);
  }, []);

  const handleToggleHaptics = useCallback(() => {
    setSettings((prev) => {
      const next = !prev.hapticsEnabled;
      haptics.setEnabled(next);
      if (next) haptics.tap();
      return { ...prev, hapticsEnabled: next };
    });
  }, []);

  const handleToggleDrs = useCallback(() => {
    setSettings((prev) => {
      const nextDrs = !prev.drsEnabled;
      engineRef.current?.setDrsEnabled(nextDrs);
      return { ...prev, drsEnabled: nextDrs };
    });
  }, []);

  const handleChangeFov = useCallback((baseFov: number) => {
    setSettings((prev) => ({ ...prev, baseFov }));
    engineRef.current?.setBaseFov(baseFov);
  }, []);

  const handleToggleShowFps = useCallback(() => {
    setSettings((prev) => ({ ...prev, showFps: !prev.showFps }));
  }, []);

  const handleToggleMute = useCallback(() => {
    setSettings((prev) => {
      const nextMuted = !prev.muted;
      soundEngine.setMuted(nextMuted);
      if (!nextMuted) soundEngine.unlock();
      return { ...prev, muted: nextMuted };
    });
  }, []);

  const handleSwitchWeapon = useCallback((id: WeaponId) => {
    engineRef.current?.switchWeapon(id, true);
  }, []);

  const handleBuyWeapon = useCallback((id: WeaponId) => {
    const spec = WEAPONS[id];
    setEconomy((prev) => {
      if (prev.unlockedWeapons.includes(id) || prev.coins < spec.price) return prev;
      soundEngine.unlock();
      soundEngine.playPurchase();
      return {
        ...prev,
        coins: prev.coins - spec.price,
        unlockedWeapons: [...prev.unlockedWeapons, id],
        equippedWeapon: id,
      };
    });
  }, []);

  const handleEquipWeapon = useCallback((id: WeaponId) => {
    setEconomy((prev) => {
      if (!prev.unlockedWeapons.includes(id)) return prev;
      soundEngine.unlock();
      soundEngine.playReload();
      return { ...prev, equippedWeapon: id };
    });
  }, []);

  const handleBuyUpgrade = useCallback((id: UpgradeId) => {
    const spec = UPGRADES.find((u) => u.id === id);
    if (!spec) return;
    setEconomy((prev) => {
      const curLvl = prev.upgrades[id];
      if (curLvl >= spec.maxLevel) return prev;
      const price = spec.basePrice + curLvl * spec.priceStep;
      if (prev.coins < price) return prev;
      soundEngine.unlock();
      soundEngine.playPurchase();
      return {
        ...prev,
        coins: prev.coins - price,
        upgrades: { ...prev.upgrades, [id]: curLvl + 1 },
      };
    });
  }, []);

  const handleBuySkin = useCallback((skinId: WeaponSkinId, targetWeapon: WeaponId) => {
    const spec = WEAPON_SKINS.find((s) => s.id === skinId);
    if (!spec) return;
    setEconomy((prev) => {
      if (prev.unlockedSkins.includes(skinId) || prev.coins < spec.price) return prev;
      soundEngine.unlock();
      soundEngine.playPurchase();
      return {
        ...prev,
        coins: prev.coins - spec.price,
        unlockedSkins: [...prev.unlockedSkins, skinId],
        weaponSkins: { ...prev.weaponSkins, [targetWeapon]: skinId },
      };
    });
  }, []);

  const handleEquipSkin = useCallback((skinId: WeaponSkinId, targetWeapon: WeaponId) => {
    setEconomy((prev) => {
      if (!prev.unlockedSkins.includes(skinId)) return prev;
      soundEngine.unlock();
      soundEngine.playReload();
      return {
        ...prev,
        weaponSkins: { ...prev.weaponSkins, [targetWeapon]: skinId },
      };
    });
  }, []);

  const launchZone = useCallback(
    (zoneToStart: ZoneId) => {
      const safeZone = progress.unlockedZones.includes(zoneToStart) ? zoneToStart : 'cyber';
      soundEngine.unlock();
      if (!document.fullscreenElement) {
        void handleRequestLandscapeFullscreen();
      }
      setSettings((prev) => (prev.zone === safeZone ? prev : { ...prev, zone: safeZone }));
      setGameOverStats(null);
      setVictoryStats(null);
      setNewlyUnlockedZone(null);
      engineRef.current?.startGame(safeZone);
      setPhase('playing');
    },
    [progress.unlockedZones, handleRequestLandscapeFullscreen],
  );

  const handleStart = useCallback(() => {
    if (!progressRef.current.hasSeenControlsGuide) {
      setPendingFirstStartZone(settings.zone);
      setControlsOpen(true);
      return;
    }
    launchZone(settings.zone);
  }, [launchZone, settings.zone]);

  const handleConfirmFirstStart = useCallback(() => {
    const zoneToRun = pendingFirstStartZone ?? settings.zone;
    setPendingFirstStartZone(null);
    setControlsOpen(false);
    setProgress((prev) => ({ ...prev, hasSeenControlsGuide: true }));
    launchZone(zoneToRun);
  }, [pendingFirstStartZone, settings.zone, launchZone]);

  const handleResetProgress = useCallback(() => {
    const fresh = resetAllGameProgress();
    setSettings(fresh.settings);
    setRecords(fresh.records);
    setEconomy(fresh.economy);
    setProgress(fresh.progress);
    engineRef.current?.syncEconomy(fresh.economy);
    engineRef.current?.applyQuality(fresh.settings.quality);
    engineRef.current?.loadZone('cyber');
    engineRef.current?.setPhase('title');
    setMenuScreen('main');
    setPhase('title');
  }, []);

  const handleContinueEndless = useCallback(() => {
    soundEngine.unlock();
    setVictoryStats(null);
    setNewlyUnlockedZone(null);
    engineRef.current?.continueEndless();
    setPhase('playing');
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.setPhase('paused');
    setPhase('paused');
  }, []);

  const handleResume = useCallback(() => {
    soundEngine.unlock();
    engineRef.current?.setPhase('playing');
    setPhase('playing');
  }, []);

  const handleExitToZones = useCallback(() => {
    setGameOverStats(null);
    setVictoryStats(null);
    setNewlyUnlockedZone(null);
    engineRef.current?.setPhase('title');
    setMenuScreen('zones');
    setPhase('title');
  }, []);

  const handleClaimDailyBonus = useCallback((): number => {
    const now = Date.now();
    if (!canClaimDailyBonus(progressRef.current, now)) return 0;
    const amount = getNextDailyRewardAmount(progressRef.current);
    soundEngine.unlock();
    soundEngine.playPurchase();
    setEconomy((prev) => ({ ...prev, coins: prev.coins + amount }));
    setProgress((prev) => ({
      ...prev,
      dailyLastClaimAt: now,
      dailyStreak: prev.dailyStreak + 1,
    }));
    return amount;
  }, []);

  const handleSaveRating = useCallback((rating: number, feedback: string) => {
    soundEngine.unlock();
    soundEngine.playPickup();
    setProgress((prev) => ({
      ...prev,
      userRating: rating,
      userFeedback: feedback,
    }));
  }, []);

  const anyModalOpen =
    shopOpen || settingsOpen || dailyOpen || recordsOpen || rateOpen || privacyOpen || controlsOpen;

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#090d16]">
      {/* Isolated WebGL Canvas Container */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* Android Portrait -> Rotate to Landscape Prompt */}
      {isPortrait && !portraitDismissed && (
        <RotateOverlay
          onRequestLandscape={handleRequestLandscapeFullscreen}
          onDismiss={() => setPortraitDismissed(true)}
        />
      )}

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 bg-[#090d16] flex flex-col items-center justify-center p-6 text-center">
          <h2 className="font-display text-xl font-bold text-white">
            3D grafika qayta tiklanmoqda
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Qurilma grafik konteksti vaqtincha to&apos;xtatildi. Biroz kuting yoki sahifani yangilang.
          </p>
        </div>
      )}

      {/* Title Screen: Classic Main Menu or Zone Selection */}
      {phase === 'title' && (
        <TitleOverlay
          menuScreen={menuScreen}
          selectedZone={settings.zone}
          quality={settings.quality}
          fps={hud.fps}
          showFps={settings.showFps}
          coins={economy.coins}
          equippedWeapon={economy.equippedWeapon}
          muted={settings.muted}
          records={records}
          progress={progress}
          onGoToZones={() => setMenuScreen('zones')}
          onBackToMain={() => setMenuScreen('main')}
          onSelectZone={handleSelectZone}
          onSelectQuality={handleSelectQuality}
          onOpenShop={() => setShopOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenDailyBonus={() => setDailyOpen(true)}
          onOpenRecords={() => setRecordsOpen(true)}
          onOpenRateUs={() => setRateOpen(true)}
          onOpenControls={() => {
            setPendingFirstStartZone(null);
            setControlsOpen(true);
          }}
          onOpenPrivacy={() => setPrivacyOpen(true)}
          onToggleMute={handleToggleMute}
          onRequestFullscreen={handleRequestLandscapeFullscreen}
          onStart={handleStart}
        />
      )}

      {/* Playing HUD & Android Touch Controls */}
      {phase === 'playing' && (
        <>
          <GameHUD
            hud={hud}
            muted={settings.muted}
            showFps={settings.showFps}
            onSwitchWeapon={handleSwitchWeapon}
            onToggleMute={handleToggleMute}
            onPause={handlePause}
          />
          {engineRef.current && (
            <TouchControls
              engineInput={engineRef.current.input}
              dashReady={hud.dashReady}
              reloading={hud.reloading}
              showZoom={hud.equippedWeapon === 'sniper'}
              scoped={hud.scoped}
              nearbyDrop={hud.nearbyDrop}
            />
          )}
        </>
      )}

      {/* Pause Modal */}
      {phase === 'paused' && !anyModalOpen && (
        <PauseModal
          quality={settings.quality}
          sensitivity={settings.sensitivity}
          hapticsEnabled={settings.hapticsEnabled}
          muted={settings.muted}
          coins={economy.coins}
          onSelectQuality={handleSelectQuality}
          onChangeSensitivity={handleChangeSensitivity}
          onToggleHaptics={handleToggleHaptics}
          onToggleMute={handleToggleMute}
          onOpenShop={() => setShopOpen(true)}
          onOpenControls={() => {
            setPendingFirstStartZone(null);
            setControlsOpen(true);
          }}
          onResume={handleResume}
          onRestart={handleStart}
          onExitToTitle={handleExitToZones}
        />
      )}

      {/* Wave-3 Mini-Boss Victory Modal */}
      {phase === 'victory' && victoryStats && !anyModalOpen && (
        <VictoryModal
          stats={victoryStats}
          newlyUnlockedZone={newlyUnlockedZone}
          nextZone={getNextZone(victoryStats.zone)}
          onPlayNextZone={(z) => launchZone(z)}
          onContinueEndless={handleContinueEndless}
          onExitToZones={handleExitToZones}
        />
      )}

      {/* Game Over Modal */}
      {phase === 'gameover' && gameOverStats && !anyModalOpen && (
        <GameOverModal
          stats={gameOverStats}
          records={records}
          onOpenShop={() => setShopOpen(true)}
          onRestart={handleStart}
          onExitToTitle={handleExitToZones}
        />
      )}

      {/* Settings Modal */}
      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onSelectQuality={handleSelectQuality}
          onChangeSensitivity={handleChangeSensitivity}
          onToggleHaptics={handleToggleHaptics}
          onToggleDrs={handleToggleDrs}
          onChangeFov={handleChangeFov}
          onToggleShowFps={handleToggleShowFps}
          onToggleMute={handleToggleMute}
          onOpenControls={() => {
            setPendingFirstStartZone(null);
            setControlsOpen(true);
          }}
          onOpenPrivacy={() => setPrivacyOpen(true)}
          onResetProgress={handleResetProgress}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {/* Shop Modal */}
      {shopOpen && (
        <ShopModal
          economy={economy}
          onBuyWeapon={handleBuyWeapon}
          onEquipWeapon={handleEquipWeapon}
          onBuyUpgrade={handleBuyUpgrade}
          onBuySkin={handleBuySkin}
          onEquipSkin={handleEquipSkin}
          onClose={() => setShopOpen(false)}
        />
      )}

      {/* Daily Bonus Modal */}
      {dailyOpen && (
        <DailyBonusModal
          progress={progress}
          coins={economy.coins}
          onClaim={handleClaimDailyBonus}
          onClose={() => setDailyOpen(false)}
        />
      )}

      {/* Records Modal */}
      {recordsOpen && (
        <RecordsModal
          records={records}
          progress={progress}
          onClose={() => setRecordsOpen(false)}
        />
      )}

      {/* Rate Us Modal */}
      {rateOpen && (
        <RateUsModal
          initialRating={progress.userRating}
          initialFeedback={progress.userFeedback}
          onSaveRating={handleSaveRating}
          onClose={() => setRateOpen(false)}
        />
      )}

      {/* Controls Guide Modal */}
      {controlsOpen && (
        <ControlsGuideModal
          isFirstStart={pendingFirstStartZone !== null}
          onConfirmStart={handleConfirmFirstStart}
          onClose={() => {
            setControlsOpen(false);
            setPendingFirstStartZone(null);
          }}
        />
      )}

      {/* Privacy Policy Modal */}
      {privacyOpen && <PrivacyPolicyModal onClose={() => setPrivacyOpen(false)} />}
    </div>
  );
}
