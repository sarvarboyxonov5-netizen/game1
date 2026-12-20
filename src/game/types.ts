export type ZoneId = 'cyber' | 'desert' | 'ice' | 'jungle' | 'volcano';
export type QualityTier = 'low' | 'medium' | 'high';
export type GamePhase = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';
export type EnemyKind = 'scout' | 'striker' | 'breacher' | 'sniper' | 'heavy' | 'boss';

export interface EnemyLoadoutInfo {
  weapon: WeaponId;
  label: string;
  dropsWeapon: boolean;
}

export const ENEMY_LOADOUTS: Record<EnemyKind, EnemyLoadoutInfo> = {
  scout: { weapon: 'smg', label: 'Razvedka Droni', dropsWeapon: false },
  striker: { weapon: 'rifle', label: 'Shturm Jangchi', dropsWeapon: true },
  breacher: { weapon: 'shotgun', label: 'Yorib Kiruvchi', dropsWeapon: true },
  sniper: { weapon: 'sniper', label: 'Snayper Bot', dropsWeapon: true },
  heavy: { weapon: 'minigun', label: 'Pulemyotchi Tank', dropsWeapon: true },
  boss: { weapon: 'launcher', label: "Og'ir Juggernaut", dropsWeapon: true },
};

export const APP_VERSION = '1.0.0';

export const ZONE_ORDER: ZoneId[] = ['cyber', 'desert', 'ice', 'jungle', 'volcano'];

export function getNextZone(zone: ZoneId): ZoneId | null {
  const idx = ZONE_ORDER.indexOf(zone);
  if (idx < 0 || idx + 1 >= ZONE_ORDER.length) return null;
  return ZONE_ORDER[idx + 1];
}

export function getPreviousZone(zone: ZoneId): ZoneId | null {
  const idx = ZONE_ORDER.indexOf(zone);
  if (idx <= 0) return null;
  return ZONE_ORDER[idx - 1];
}
export type WeaponId =
  | 'pistol'
  | 'smg'
  | 'rifle'
  | 'shotgun'
  | 'laser'
  | 'sniper'
  | 'minigun'
  | 'launcher';
export type UpgradeId = 'damage' | 'vitality' | 'reload' | 'speed';
export type WeaponSkinId =
  | 'default'
  | 'cyber_neon'
  | 'desert_camo'
  | 'ice_crystal'
  | 'carbon_tactical'
  | 'volcano_magma'
  | 'gold_alloy'
  | 'chrome_specter';

export interface WeaponSkinSpec {
  id: WeaponSkinId;
  name: string;
  description: string;
  price: number;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  emissiveIntensity: number;
  pattern: 'solid' | 'circuit' | 'camo' | 'frost' | 'carbon' | 'magma' | 'gold' | 'chrome';
}

export const WEAPON_SKINS: WeaponSkinSpec[] = [
  {
    id: 'default',
    name: 'Standart Titan',
    description: "Zavod holatidagi qora titan va po'lat qoplama.",
    price: 0,
    primaryHex: '#1e293b',
    secondaryHex: '#0f172a',
    accentHex: '#38bdf8',
    metalness: 0.85,
    roughness: 0.28,
    clearcoat: 0.25,
    clearcoatRoughness: 0.25,
    emissiveIntensity: 1.8,
    pattern: 'solid',
  },
  {
    id: 'cyber_neon',
    name: 'Kiber Neon',
    description: "Kobalt korpus va yorqin havorang kiber-chiziqlar.",
    price: 90,
    primaryHex: '#0c2340',
    secondaryHex: '#06b6d4',
    accentHex: '#22d3ee',
    metalness: 0.82,
    roughness: 0.22,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    emissiveIntensity: 2.4,
    pattern: 'circuit',
  },
  {
    id: 'desert_camo',
    name: "Cho'l Kamuflyaj",
    description: "Taktik qum, zaytun va bronza rangli harbiy naqsh.",
    price: 110,
    primaryHex: '#a38258',
    secondaryHex: '#4f583d',
    accentHex: '#f59e0b',
    metalness: 0.25,
    roughness: 0.62,
    clearcoat: 0.1,
    clearcoatRoughness: 0.5,
    emissiveIntensity: 1.4,
    pattern: 'camo',
  },
  {
    id: 'ice_crystal',
    name: 'Muz Kristall',
    description: "Muzdek tiniq jilo va qorli kristall aks ettirish.",
    price: 140,
    primaryHex: '#bae6fd',
    secondaryHex: '#0284c7',
    accentHex: '#7dd3fc',
    metalness: 0.55,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    emissiveIntensity: 2.0,
    pattern: 'frost',
  },
  {
    id: 'carbon_tactical',
    name: 'Taktik Karbon',
    description: "Yengil karbon tola to'qimasi va qizil lazer urg'usi.",
    price: 160,
    primaryHex: '#18181b',
    secondaryHex: '#27272a',
    accentHex: '#f43f5e',
    metalness: 0.62,
    roughness: 0.34,
    clearcoat: 0.72,
    clearcoatRoughness: 0.15,
    emissiveIntensity: 2.1,
    pattern: 'carbon',
  },
  {
    id: 'volcano_magma',
    name: 'Vulkan Magma',
    description: "Kuygan bazalt korpusda yonib turuvchi magma tomirlari.",
    price: 200,
    primaryHex: '#231917',
    secondaryHex: '#ea580c',
    accentHex: '#fb923c',
    metalness: 0.52,
    roughness: 0.36,
    clearcoat: 0.55,
    clearcoatRoughness: 0.18,
    emissiveIntensity: 2.5,
    pattern: 'magma',
  },
  {
    id: 'gold_alloy',
    name: 'Oltin Qotishma',
    description: "24K sayqallangan oltin va chuqur oynasimon lak.",
    price: 280,
    primaryHex: '#eab308',
    secondaryHex: '#854d0e',
    accentHex: '#fef08a',
    metalness: 0.96,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    emissiveIntensity: 2.0,
    pattern: 'gold',
  },
  {
    id: 'chrome_specter',
    name: 'Xrom Spektr',
    description: "Oynasimon xrom aks ettirish va binafsha spektr jilosi.",
    price: 340,
    primaryHex: '#e2e8f0',
    secondaryHex: '#6366f1',
    accentHex: '#c084fc',
    metalness: 1.0,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    emissiveIntensity: 2.3,
    pattern: 'chrome',
  },
];

export function getWeaponSkinSpec(id: WeaponSkinId | undefined): WeaponSkinSpec {
  return WEAPON_SKINS.find((s) => s.id === id) ?? WEAPON_SKINS[0];
}

export interface WeaponSpec {
  id: WeaponId;
  name: string;
  shortName: string;
  description: string;
  price: number;
  damage: number;
  pellets: number;
  fireRate: number; // seconds between shots
  magSize: number;
  reloadTime: number;
  spread: number;
  recoilKick: number;
  critMultiplier: number;
  isLaser?: boolean;
  zoomFov?: number;
  aoeRadius?: number;
  spinBarrel?: boolean;
  tracerColor: number;
}

export const WEAPONS: Record<WeaponId, WeaponSpec> = {
  pistol: {
    id: 'pistol',
    name: 'Taktik Pistolet',
    shortName: 'Pistolet',
    description: "Aniq, yengil va tez o'qlanadigan boshlang'ich qurol.",
    price: 0,
    damage: 28,
    pellets: 1,
    fireRate: 0.22,
    magSize: 15,
    reloadTime: 0.85,
    spread: 0.005,
    recoilKick: 0.75,
    critMultiplier: 1.65,
    tracerColor: 0x38bdf8,
  },
  smg: {
    id: 'smg',
    name: 'Tezkor SMG',
    shortName: 'SMG',
    description: "Yaqin masofada juda tez o'q uzuvchi avtomat to'pponcha.",
    price: 120,
    damage: 18,
    pellets: 1,
    fireRate: 0.075,
    magSize: 38,
    reloadTime: 1.05,
    spread: 0.025,
    recoilKick: 0.45,
    critMultiplier: 1.5,
    tracerColor: 0x22d3ee,
  },
  rifle: {
    id: 'rifle',
    name: 'Shturm Avtomat',
    shortName: 'Avtomat',
    description: "O'rta va uzoq masofalar uchun kuchli muvozanatli miltiq.",
    price: 260,
    damage: 30,
    pellets: 1,
    fireRate: 0.115,
    magSize: 30,
    reloadTime: 1.15,
    spread: 0.01,
    recoilKick: 0.9,
    critMultiplier: 1.65,
    tracerColor: 0xfbbf24,
  },
  shotgun: {
    id: 'shotgun',
    name: 'Taktik Drobovik',
    shortName: 'Drobovik',
    description: "Bir zarbada 7 ta sochma o'q otuvchi halokatli qurol.",
    price: 420,
    damage: 17,
    pellets: 7,
    fireRate: 0.68,
    magSize: 8,
    reloadTime: 1.4,
    spread: 0.068,
    recoilKick: 1.55,
    critMultiplier: 1.45,
    tracerColor: 0xf97316,
  },
  laser: {
    id: 'laser',
    name: 'Plazma Lazer',
    shortName: 'Lazer',
    description: 'Nuqtaviy aniqlik va yuqori kritik zararli energiya nuri.',
    price: 650,
    damage: 58,
    pellets: 1,
    fireRate: 0.34,
    magSize: 18,
    reloadTime: 1.25,
    spread: 0.001,
    recoilKick: 0.6,
    critMultiplier: 1.8,
    isLaser: true,
    tracerColor: 0xa855f7,
  },
  sniper: {
    id: 'sniper',
    name: "Snayper Miltig'i",
    shortName: 'Snayper',
    description: "2.2x optik pritselli uzoq masofali og'ir miltiq. Bir zarbada ulkan zarar.",
    price: 850,
    damage: 145,
    pellets: 1,
    fireRate: 0.92,
    magSize: 6,
    reloadTime: 1.6,
    spread: 0.0004,
    recoilKick: 1.9,
    critMultiplier: 2.2,
    zoomFov: 34,
    tracerColor: 0x34d399,
  },
  minigun: {
    id: 'minigun',
    name: 'Minigun Pulemyot',
    shortName: 'Minigun',
    description: "Aylanuvchi 6 stvolli og'ir pulemyot — dushman to'dasini bostiradi.",
    price: 1150,
    damage: 16,
    pellets: 1,
    fireRate: 0.052,
    magSize: 80,
    reloadTime: 1.85,
    spread: 0.032,
    recoilKick: 0.38,
    critMultiplier: 1.45,
    spinBarrel: true,
    tracerColor: 0xfacc15,
  },
  launcher: {
    id: 'launcher',
    name: 'Plazma Granatomyot',
    shortName: 'Granatomyot',
    description: "5.5m radiusda portlovchi plazma snaryadlari bilan bir nechta nishonni oladi.",
    price: 1450,
    damage: 115,
    pellets: 1,
    fireRate: 1.0,
    magSize: 5,
    reloadTime: 1.75,
    spread: 0.004,
    recoilKick: 1.75,
    critMultiplier: 1.35,
    aoeRadius: 5.5,
    tracerColor: 0xf43f5e,
  },
};

export const WEAPON_ORDER: WeaponId[] = [
  'pistol',
  'smg',
  'rifle',
  'shotgun',
  'laser',
  'sniper',
  'minigun',
  'launcher',
];

export interface UpgradeSpec {
  id: UpgradeId;
  name: string;
  description: string;
  maxLevel: number;
  basePrice: number;
  priceStep: number;
  bonusPerLevelLabel: string;
}

export const UPGRADES: UpgradeSpec[] = [
  {
    id: 'damage',
    name: 'Olov Kuchi',
    description: 'Barcha qurollarning zararini oshiradi.',
    maxLevel: 5,
    basePrice: 80,
    priceStep: 70,
    bonusPerLevelLabel: '+14% zarar',
  },
  {
    id: 'vitality',
    name: 'Titan Bronya',
    description: 'Maksimal jon va energiya qalqonini kengaytiradi.',
    maxLevel: 5,
    basePrice: 75,
    priceStep: 65,
    bonusPerLevelLabel: '+20 jon / +12 qalqon',
  },
  {
    id: 'reload',
    name: "Tezkor O'qlash",
    description: "Barcha qurollarni qayta o'qlash vaqtini qisqartiradi.",
    maxLevel: 5,
    basePrice: 70,
    priceStep: 60,
    bonusPerLevelLabel: '-11% vaqt',
  },
  {
    id: 'speed',
    name: 'Kinetik Tezlik',
    description: 'Yugurish va manyovr qilish tezligini oshiradi.',
    maxLevel: 5,
    basePrice: 70,
    priceStep: 60,
    bonusPerLevelLabel: '+7% tezlik',
  },
];

export type UpgradesState = Record<UpgradeId, number>;

export interface EconomyState {
  coins: number;
  unlockedWeapons: WeaponId[];
  equippedWeapon: WeaponId;
  upgrades: UpgradesState;
  unlockedSkins: WeaponSkinId[];
  weaponSkins: Partial<Record<WeaponId, WeaponSkinId>>;
}

export interface ZoneMeta {
  id: ZoneId;
  name: string;
  subtitle: string;
  accentHex: string;
  accentClass: string;
  surfaceTint: string;
  tag: string;
}

export const ZONES: ZoneMeta[] = [
  {
    id: 'cyber',
    name: 'Kiber-Arena',
    subtitle: "Kiber-tramplinlar, gologramma ustunlar va yuqori aniqlikdagi neon to'siqlar",
    accentHex: '#06b6d4',
    accentClass: 'text-cyan-400',
    surfaceTint: 'rgba(6, 182, 212, 0.14)',
    tag: 'Tramplinlar',
  },
  {
    id: 'desert',
    name: "Cho'l Bazasi",
    subtitle: "Portlovchi yoqilg'i bochkalari, harbiy bunkerlar va qumli kanyon",
    accentHex: '#f59e0b',
    accentClass: 'text-amber-400',
    surfaceTint: 'rgba(245, 158, 11, 0.14)',
    tag: 'Bochkalar',
  },
  {
    id: 'ice',
    name: 'Muz Stansiyasi',
    subtitle: "Sirpanchiq muz zonalari va qalqonni tez tiklovchi krio-generatorlar",
    accentHex: '#38bdf8',
    accentClass: 'text-sky-300',
    surfaceTint: 'rgba(56, 189, 248, 0.14)',
    tag: 'Krio-Qalqon',
  },
  {
    id: 'jungle',
    name: 'Jungli Bazasi',
    subtitle: "Jonni tiklovchi bio-spora gullari, moxli tosh ustunlar va tropik palma",
    accentHex: '#22c55e',
    accentClass: 'text-emerald-400',
    surfaceTint: 'rgba(34, 197, 94, 0.14)',
    tag: 'Bio-Shifo',
  },
  {
    id: 'volcano',
    name: 'Vulkan Krateri',
    subtitle: "Faol magma hovuzlari, yuqoriga ko'taruvchi termal geyzerlar va bazalt",
    accentHex: '#f97316',
    accentClass: 'text-orange-400',
    surfaceTint: 'rgba(249, 115, 22, 0.16)',
    tag: 'Geyzer & Lava',
  },
];

export interface ZoneDifficultyConfig {
  tierNumber: number;
  difficultyLabel: string;
  difficultyColorClass: string;
  enemyHpMult: number;
  enemySpeedMult: number;
  enemyDamageMult: number;
  enemyProjectileSpeedMult: number;
  enemyFireRateMult: number;
  extraEnemiesPerWave: number;
  strikerBonusRatio: number;
  rewardMult: number;
  rewardLabel: string;
}

export const ZONE_DIFFICULTY: Record<ZoneId, ZoneDifficultyConfig> = {
  cyber: {
    tierNumber: 1,
    difficultyLabel: 'Oson',
    difficultyColorClass: 'text-emerald-400',
    enemyHpMult: 1.0,
    enemySpeedMult: 1.0,
    enemyDamageMult: 1.0,
    enemyProjectileSpeedMult: 1.0,
    enemyFireRateMult: 1.0,
    extraEnemiesPerWave: 0,
    strikerBonusRatio: 0,
    rewardMult: 1.0,
    rewardLabel: '1.0x',
  },
  desert: {
    tierNumber: 2,
    difficultyLabel: "O'rta",
    difficultyColorClass: 'text-amber-300',
    enemyHpMult: 1.25,
    enemySpeedMult: 1.1,
    enemyDamageMult: 1.2,
    enemyProjectileSpeedMult: 1.08,
    enemyFireRateMult: 0.92,
    extraEnemiesPerWave: 1,
    strikerBonusRatio: 0.2,
    rewardMult: 1.25,
    rewardLabel: '1.25x',
  },
  ice: {
    tierNumber: 3,
    difficultyLabel: 'Qiyin',
    difficultyColorClass: 'text-sky-300',
    enemyHpMult: 1.55,
    enemySpeedMult: 1.18,
    enemyDamageMult: 1.4,
    enemyProjectileSpeedMult: 1.16,
    enemyFireRateMult: 0.85,
    extraEnemiesPerWave: 2,
    strikerBonusRatio: 0.35,
    rewardMult: 1.55,
    rewardLabel: '1.55x',
  },
  jungle: {
    tierNumber: 4,
    difficultyLabel: 'Juda qiyin',
    difficultyColorClass: 'text-orange-400',
    enemyHpMult: 1.9,
    enemySpeedMult: 1.26,
    enemyDamageMult: 1.65,
    enemyProjectileSpeedMult: 1.24,
    enemyFireRateMult: 0.78,
    extraEnemiesPerWave: 3,
    strikerBonusRatio: 0.5,
    rewardMult: 1.85,
    rewardLabel: '1.85x',
  },
  volcano: {
    tierNumber: 5,
    difficultyLabel: 'Ekstremal',
    difficultyColorClass: 'text-rose-400',
    enemyHpMult: 2.3,
    enemySpeedMult: 1.35,
    enemyDamageMult: 1.95,
    enemyProjectileSpeedMult: 1.32,
    enemyFireRateMult: 0.72,
    extraEnemiesPerWave: 4,
    strikerBonusRatio: 0.65,
    rewardMult: 2.2,
    rewardLabel: '2.2x',
  },
};

export function getZoneDifficulty(zone: ZoneId): ZoneDifficultyConfig {
  return ZONE_DIFFICULTY[zone] ?? ZONE_DIFFICULTY.cyber;
}

export interface QualityConfig {
  tier: QualityTier;
  label: string;
  dprCap: number;
  dprMin: number;
  shadows: boolean;
  shadowMapSize: number;
  maxParticles: number;
  anisotropyCap: number;
  dynamicMuzzleLight: boolean;
  useNormalMaps: boolean;
  ambientParticles: number;
}

export const QUALITY_PRESETS: Record<QualityTier, QualityConfig> = {
  low: {
    tier: 'low',
    label: 'Past',
    dprCap: 0.9,
    dprMin: 0.65,
    shadows: false,
    shadowMapSize: 256,
    maxParticles: 40,
    anisotropyCap: 1,
    dynamicMuzzleLight: false,
    useNormalMaps: false,
    ambientParticles: 35,
  },
  medium: {
    tier: 'medium',
    label: "O'rta",
    dprCap: 1.35,
    dprMin: 0.72,
    shadows: true,
    shadowMapSize: 512,
    maxParticles: 85,
    anisotropyCap: 4,
    dynamicMuzzleLight: false,
    useNormalMaps: true,
    ambientParticles: 75,
  },
  high: {
    tier: 'high',
    label: 'Yuqori',
    dprCap: 1.75,
    dprMin: 0.85,
    shadows: true,
    shadowMapSize: 1024,
    maxParticles: 135,
    anisotropyCap: 8,
    dynamicMuzzleLight: true,
    useNormalMaps: true,
    ambientParticles: 120,
  },
};

export interface BestRecord {
  bestScore: number;
  bestWave: number;
}

export type BestRecordsMap = Record<ZoneId, BestRecord>;

export interface BossHudState {
  active: boolean;
  name: string;
  hp: number;
  maxHp: number;
  telegraphing: boolean;
}

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  ammo: number;
  maxAmmo: number;
  reloading: boolean;
  reloadProgress: number;
  dashReady: boolean;
  dashCooldownRatio: number;
  wave: number;
  enemiesRemaining: number;
  score: number;
  sessionCoins: number;
  totalCoins: number;
  equippedWeapon: WeaponId;
  unlockedWeapons: WeaponId[];
  scoped: boolean;
  kills: number;
  accuracy: number;
  fps: number;
  hitMarkerAlpha: number;
  hitMarkerCritical: boolean;
  damageFlashAlpha: number;
  waveBannerText: string;
  waveBannerAlpha: number;
  zoneEffectText: string | null;
  zoneEffectTone: 'buff' | 'hazard' | 'boost' | null;
  zoneId: ZoneId;
  zoneDifficultyLabel: string;
  zoneRewardMult: number;
  nearbyDrop: {
    weaponId: WeaponId;
    weaponName: string;
    alreadyCarried: boolean;
  } | null;
  boss: BossHudState;
}

export interface InputState {
  moveX: number;
  moveY: number;
  lookDeltaX: number;
  lookDeltaY: number;
  firing: boolean;
  sprinting: boolean;
  scoped: boolean;
  justJumped: boolean;
  justReloaded: boolean;
  justDashed: boolean;
  justPickedUp: boolean;
  switchWeapon: WeaponId | null;
}

export interface GameSettings {
  zone: ZoneId;
  quality: QualityTier;
  sensitivity: number;
  muted: boolean;
  hapticsEnabled: boolean;
  drsEnabled: boolean;
  baseFov: number;
  showFps: boolean;
}

const SETTINGS_KEY = 'kiber_arena_settings_v2';
const RECORDS_KEY = 'kiber_arena_records_v2';
const ECONOMY_KEY = 'kiber_arena_economy_v2';

export const DEFAULT_SETTINGS: GameSettings = {
  zone: 'cyber',
  quality: 'medium',
  sensitivity: 1.0,
  muted: false,
  hapticsEnabled: true,
  drsEnabled: true,
  baseFov: 75,
  showFps: true,
};

export const DEFAULT_RECORDS: BestRecordsMap = {
  cyber: { bestScore: 0, bestWave: 0 },
  desert: { bestScore: 0, bestWave: 0 },
  ice: { bestScore: 0, bestWave: 0 },
  jungle: { bestScore: 0, bestWave: 0 },
  volcano: { bestScore: 0, bestWave: 0 },
};

export const DEFAULT_ECONOMY: EconomyState = {
  coins: 0,
  unlockedWeapons: ['pistol'],
  equippedWeapon: 'pistol',
  upgrades: {
    damage: 0,
    vitality: 0,
    reload: 0,
    speed: 0,
  },
  unlockedSkins: ['default'],
  weaponSkins: {},
};

function isZoneId(val: unknown): val is ZoneId {
  return (
    val === 'cyber' ||
    val === 'desert' ||
    val === 'ice' ||
    val === 'jungle' ||
    val === 'volcano'
  );
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      zone: isZoneId(parsed.zone) ? parsed.zone : 'cyber',
      quality: parsed.quality === 'low' || parsed.quality === 'high' ? parsed.quality : 'medium',
      sensitivity:
        typeof parsed.sensitivity === 'number'
          ? Math.min(2.5, Math.max(0.3, parsed.sensitivity))
          : 1.0,
      muted: Boolean(parsed.muted),
      hapticsEnabled:
        typeof parsed.hapticsEnabled === 'boolean' ? parsed.hapticsEnabled : true,
      drsEnabled: typeof parsed.drsEnabled === 'boolean' ? parsed.drsEnabled : true,
      baseFov:
        typeof parsed.baseFov === 'number' ? Math.min(90, Math.max(65, parsed.baseFov)) : 75,
      showFps: typeof parsed.showFps === 'boolean' ? parsed.showFps : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadBestRecords(): BestRecordsMap {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) return DEFAULT_RECORDS;
    const parsed = JSON.parse(raw) as Partial<BestRecordsMap>;
    return {
      cyber: parsed.cyber ?? { bestScore: 0, bestWave: 0 },
      desert: parsed.desert ?? { bestScore: 0, bestWave: 0 },
      ice: parsed.ice ?? { bestScore: 0, bestWave: 0 },
      jungle: parsed.jungle ?? { bestScore: 0, bestWave: 0 },
      volcano: parsed.volcano ?? { bestScore: 0, bestWave: 0 },
    };
  } catch {
    return DEFAULT_RECORDS;
  }
}

export function saveBestRecord(zone: ZoneId, score: number, wave: number): BestRecordsMap {
  const current = loadBestRecords();
  const prev = current[zone];
  const updated: BestRecordsMap = {
    ...current,
    [zone]: {
      bestScore: Math.max(prev.bestScore, score),
      bestWave: Math.max(prev.bestWave, wave),
    },
  };
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

function isSkinId(val: unknown): val is WeaponSkinId {
  return WEAPON_SKINS.some((s) => s.id === val);
}

export function loadEconomy(): EconomyState {
  try {
    const raw = localStorage.getItem(ECONOMY_KEY);
    if (!raw) return DEFAULT_ECONOMY;
    const parsed = JSON.parse(raw) as Partial<EconomyState>;
    const unlocked: WeaponId[] = Array.isArray(parsed.unlockedWeapons)
      ? parsed.unlockedWeapons.filter((w): w is WeaponId => w in WEAPONS)
      : ['pistol'];
    if (!unlocked.includes('pistol')) unlocked.unshift('pistol');
    const equipped: WeaponId =
      parsed.equippedWeapon && unlocked.includes(parsed.equippedWeapon)
        ? parsed.equippedWeapon
        : unlocked[0];

    const unlockedSkins: WeaponSkinId[] = Array.isArray(parsed.unlockedSkins)
      ? parsed.unlockedSkins.filter((s): s is WeaponSkinId => isSkinId(s))
      : ['default'];
    if (!unlockedSkins.includes('default')) unlockedSkins.unshift('default');

    const weaponSkins: Partial<Record<WeaponId, WeaponSkinId>> = {};
    if (parsed.weaponSkins && typeof parsed.weaponSkins === 'object') {
      for (const w of WEAPON_ORDER) {
        const sId = parsed.weaponSkins[w];
        if (sId && isSkinId(sId) && unlockedSkins.includes(sId)) {
          weaponSkins[w] = sId;
        }
      }
    }

    return {
      coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? Math.floor(parsed.coins) : 0,
      unlockedWeapons: unlocked,
      equippedWeapon: equipped,
      upgrades: {
        damage: Math.min(5, Math.max(0, parsed.upgrades?.damage ?? 0)),
        vitality: Math.min(5, Math.max(0, parsed.upgrades?.vitality ?? 0)),
        reload: Math.min(5, Math.max(0, parsed.upgrades?.reload ?? 0)),
        speed: Math.min(5, Math.max(0, parsed.upgrades?.speed ?? 0)),
      },
      unlockedSkins,
      weaponSkins,
    };
  } catch {
    return DEFAULT_ECONOMY;
  }
}

export function saveEconomy(economy: EconomyState): void {
  try {
    localStorage.setItem(ECONOMY_KEY, JSON.stringify(economy));
  } catch {
    // ignore
  }
}

export interface PlayerProgressState {
  unlockedZones: ZoneId[];
  completedZones: ZoneId[];
  dailyLastClaimAt: number;
  dailyStreak: number;
  userRating: number;
  userFeedback: string;
  hasSeenControlsGuide: boolean;
}

const PROGRESS_KEY = 'kiber_arena_progress_v1';

export const DAILY_REWARDS = [60, 90, 120, 160, 200, 260, 350];
export const DAILY_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export const DEFAULT_PROGRESS: PlayerProgressState = {
  unlockedZones: ['cyber'],
  completedZones: [],
  dailyLastClaimAt: 0,
  dailyStreak: 0,
  userRating: 0,
  userFeedback: '',
  hasSeenControlsGuide: false,
};

export function loadProgress(): PlayerProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgressState>;
    const unlockedZones: ZoneId[] = Array.isArray(parsed.unlockedZones)
      ? parsed.unlockedZones.filter((z): z is ZoneId => isZoneId(z))
      : ['cyber'];
    if (!unlockedZones.includes('cyber')) unlockedZones.unshift('cyber');

    const completedZones: ZoneId[] = Array.isArray(parsed.completedZones)
      ? parsed.completedZones.filter((z): z is ZoneId => isZoneId(z))
      : [];

    return {
      unlockedZones,
      completedZones,
      dailyLastClaimAt:
        typeof parsed.dailyLastClaimAt === 'number' && parsed.dailyLastClaimAt >= 0
          ? parsed.dailyLastClaimAt
          : 0,
      dailyStreak:
        typeof parsed.dailyStreak === 'number' && parsed.dailyStreak >= 0
          ? Math.floor(parsed.dailyStreak)
          : 0,
      userRating:
        typeof parsed.userRating === 'number' && parsed.userRating >= 0 && parsed.userRating <= 5
          ? Math.round(parsed.userRating)
          : 0,
      userFeedback: typeof parsed.userFeedback === 'string' ? parsed.userFeedback.slice(0, 240) : '',
      hasSeenControlsGuide: Boolean(parsed.hasSeenControlsGuide),
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: PlayerProgressState): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export function canClaimDailyBonus(progress: PlayerProgressState, now = Date.now()): boolean {
  if (progress.dailyLastClaimAt === 0) return true;
  return now - progress.dailyLastClaimAt >= DAILY_COOLDOWN_MS;
}

export function getNextDailyRewardAmount(progress: PlayerProgressState): number {
  const dayIdx = progress.dailyStreak % DAILY_REWARDS.length;
  return DAILY_REWARDS[dayIdx];
}

export function resetAllGameProgress(): {
  settings: GameSettings;
  records: BestRecordsMap;
  economy: EconomyState;
  progress: PlayerProgressState;
} {
  try {
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem(RECORDS_KEY);
    localStorage.removeItem(ECONOMY_KEY);
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    // ignore
  }
  return {
    settings: { ...DEFAULT_SETTINGS },
    records: {
      cyber: { bestScore: 0, bestWave: 0 },
      desert: { bestScore: 0, bestWave: 0 },
      ice: { bestScore: 0, bestWave: 0 },
      jungle: { bestScore: 0, bestWave: 0 },
      volcano: { bestScore: 0, bestWave: 0 },
    },
    economy: {
      ...DEFAULT_ECONOMY,
      unlockedWeapons: ['pistol'],
      upgrades: { ...DEFAULT_ECONOMY.upgrades },
      unlockedSkins: ['default'],
      weaponSkins: {},
    },
    progress: {
      ...DEFAULT_PROGRESS,
      unlockedZones: ['cyber'],
      completedZones: [],
    },
  };
}

