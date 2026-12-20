import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from './audio';
import { haptics } from './haptics';
import {
  buildCoinMesh,
  buildDroppedWeaponVisual,
  buildEnemyModel,
  buildPickupMesh,
  buildWeaponViewModel,
  DroppedWeaponVisual,
  EnemyVisualRig,
  WeaponRig,
} from './models';
import {
  ENEMY_LOADOUTS,
  EconomyState,
  EnemyKind,
  GamePhase,
  getZoneDifficulty,
  HudSnapshot,
  InputState,
  QUALITY_PRESETS,
  QualityConfig,
  QualityTier,
  WeaponId,
  WEAPONS,
  ZoneId,
} from './types';
import { BoxCollider, buildZone, BuiltZone, raycastColliders, ZoneBarrel } from './zones';

// Pre-allocated scratch math helpers (Zero GC in render loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _rayDir = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);

interface EnemyEntity {
  active: boolean;
  id: number;
  kind: EnemyKind;
  rig: EnemyVisualRig;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  hp: number;
  maxHp: number;
  radius: number;
  height: number;
  speed: number;
  preferredDist: number;
  fireTimer: number;
  telegraphTimer: number;
  strafeDir: number;
  strafeTimer: number;
  hitFlashTimer: number;
  armRecoilTimer: number;
  burstRemaining: number;
  hoverPhase: number;
}

interface BoltEntity {
  active: boolean;
  fromPlayer: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  damage: number;
  scale: number;
}

interface SparkEntity {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  colorHex: number;
  gravity?: number;
}

interface CasingEntity {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  life: number;
  bounced: boolean;
}

interface PickupEntity {
  active: boolean;
  mesh: THREE.Group;
  x: number;
  z: number;
  life: number;
  phase: number;
}

interface WeaponDropEntity {
  active: boolean;
  weaponId: WeaponId;
  visual: DroppedWeaponVisual;
  x: number;
  z: number;
  life: number;
  phase: number;
}

interface CoinEntity {
  active: boolean;
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  value: number;
  life: number;
  spin: number;
}

const MAX_BOLTS = 72;
const MAX_SPARKS = 140;
const MAX_CASINGS = 44;
const MAX_PICKUPS = 10;
const MAX_WEAPON_DROPS = 12;
const MAX_COINS = 32;

export class ShooterEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private quality: QualityConfig;

  private builtZone: BuiltZone | null = null;
  private currentZoneId: ZoneId = 'cyber';
  private weapon: WeaponRig | null = null;
  private muzzleLight: THREE.PointLight | null = null;

  // Volumetric laser beam mesh for the Plasma Laser weapon
  private laserBeamMesh: THREE.Mesh;
  private laserBeamMat: THREE.MeshBasicMaterial;
  private laserBeamTimer = 0;

  // Expanding shockwave ring for Plasma Launcher AoE explosions
  private explosionRingMesh: THREE.Mesh;
  private explosionRingMat: THREE.MeshBasicMaterial;
  private explosionRingTimer = 0;

  // Instanced pools
  private boltMesh: THREE.InstancedMesh;
  private bolts: BoltEntity[] = [];
  private sparkMesh: THREE.InstancedMesh;
  private sparks: SparkEntity[] = [];
  private casingMesh: THREE.InstancedMesh;
  private casings: CasingEntity[] = [];

  private enemies: EnemyEntity[] = [];
  private nextEnemyId = 1;
  private pickups: PickupEntity[] = [];
  private weaponDrops: WeaponDropEntity[] = [];
  private closestDrop: WeaponDropEntity | null = null;
  private coins: CoinEntity[] = [];

  private phase: GamePhase = 'title';
  private frameId = 0;
  private lastTime = performance.now();
  private elapsedTime = 0;
  private disposed = false;

  // FPS tracker & Dynamic Resolution Scaling (DRS)
  private fpsFrames = 0;
  private fpsAccum = 0;
  private currentFps = 60;
  private drsEnabled = true;
  private drsScale = 1.0;
  private drsFrames = 0;
  private drsAccum = 0;
  private baseFov = 75;

  // Economy & Upgrade Multipliers
  private economy: EconomyState;
  private damageMult = 1;
  private reloadMult = 1;
  private speedMult = 1;

  // Player state
  private playerX = 0;
  private playerY = 1.7;
  private playerZ = 8;
  private playerVx = 0;
  private playerVy = 0;
  private playerVz = 0;
  private yaw = 0;
  private pitch = 0;
  private grounded = true;
  private sensitivity = 1.0;

  private hp = 100;
  private maxHp = 100;
  private shield = 50;
  private maxShield = 50;
  private shieldRegenDelay = 0;

  // 8-Weapon Mag State & Match-temporary pickups
  private equippedWeapon: WeaponId = 'pistol';
  private runWeapons: WeaponId[] = ['pistol'];
  private weaponAmmo: Record<WeaponId, number> = {
    pistol: WEAPONS.pistol.magSize,
    smg: WEAPONS.smg.magSize,
    rifle: WEAPONS.rifle.magSize,
    shotgun: WEAPONS.shotgun.magSize,
    laser: WEAPONS.laser.magSize,
    sniper: WEAPONS.sniper.magSize,
    minigun: WEAPONS.minigun.magSize,
    launcher: WEAPONS.launcher.magSize,
  };
  private fireCooldown = 0;
  private reloading = false;
  private reloadTimer = 0;
  private minigunSpinSpeed = 0;

  private dashCooldown = 0;
  private readonly dashMaxCooldown = 2.2;
  private dashTimer = 0;
  private dashDirX = 0;
  private dashDirZ = 0;

  // Game feel & FX timers
  private weaponRecoil = 0;
  private walkBobPhase = 0;
  private stepStrideAccum = 0;
  private wasGrounded = true;
  private landingDip = 0;
  private casingSoundCooldown = 0;
  private muzzleFlashTimer = 0;
  private hitstopTimer = 0;
  private shakeIntensity = 0;
  private hitMarkerAlpha = 0;
  private hitMarkerCritical = false;
  private damageFlashAlpha = 0;
  private waveBannerText = '';
  private waveBannerAlpha = 0;
  private zoneEffectText: string | null = null;
  private zoneEffectTone: 'buff' | 'hazard' | 'boost' | null = null;
  private zonePadBounceCooldown = 0;
  private zoneTickSoundTimer = 0;
  private zoneHazardSoundTimer = 0;
  private zoneSpeedMult = 1.0;
  private zoneIceSlide = false;

  // Wave & Score
  private wave = 1;
  private waveClearTimer = 0;
  private victoryTriggeredForRun = false;
  private score = 0;
  private sessionCoins = 0;
  private kills = 0;
  private shotsFired = 0;
  private shotsHit = 0;
  private titleOrbitAngle = 0;

  public input: InputState = {
    moveX: 0,
    moveY: 0,
    lookDeltaX: 0,
    lookDeltaY: 0,
    firing: false,
    sprinting: false,
    scoped: false,
    justJumped: false,
    justReloaded: false,
    justDashed: false,
    justPickedUp: false,
    switchWeapon: null,
  };

  private lastHudEmit = 0;
  private isHidden = false;
  private onHudUpdate: (hud: HudSnapshot) => void;
  private onCoinsEarned: (deltaCoins: number) => void;
  private onWeaponEquipped: (weapon: WeaponId) => void;
  private onGameOver: (finalStats: {
    score: number;
    wave: number;
    kills: number;
    accuracy: number;
    coinsEarned: number;
    zone: ZoneId;
  }) => void;
  private onZoneVictory?: (finalStats: {
    score: number;
    wave: number;
    kills: number;
    accuracy: number;
    coinsEarned: number;
    zone: ZoneId;
  }) => void;
  private onContextIssue?: (lost: boolean) => void;

  constructor(
    container: HTMLElement,
    initialZone: ZoneId,
    initialQuality: QualityTier,
    sensitivity: number,
    initialDrsEnabled: boolean,
    initialBaseFov: number,
    initialEconomy: EconomyState,
    onHudUpdate: (hud: HudSnapshot) => void,
    onCoinsEarned: (deltaCoins: number) => void,
    onWeaponEquipped: (weapon: WeaponId) => void,
    onGameOver: (finalStats: {
      score: number;
      wave: number;
      kills: number;
      accuracy: number;
      coinsEarned: number;
      zone: ZoneId;
    }) => void,
    onContextIssue?: (lost: boolean) => void,
    onZoneVictory?: (finalStats: {
      score: number;
      wave: number;
      kills: number;
      accuracy: number;
      coinsEarned: number;
      zone: ZoneId;
    }) => void,
  ) {
    this.container = container;
    this.currentZoneId = initialZone;
    this.quality = QUALITY_PRESETS[initialQuality];
    this.sensitivity = sensitivity;
    this.drsEnabled = initialDrsEnabled;
    this.baseFov = initialBaseFov;
    this.economy = initialEconomy;
    this.equippedWeapon = initialEconomy.equippedWeapon;
    this.onHudUpdate = onHudUpdate;
    this.onCoinsEarned = onCoinsEarned;
    this.onWeaponEquipped = onWeaponEquipped;
    this.onGameOver = onGameOver;
    this.onContextIssue = onContextIssue;
    this.onZoneVictory = onZoneVictory;

    this.isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && initialQuality === 'high',
      powerPreference: initialQuality === 'high' ? 'high-performance' : 'default',
      stencil: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
    );

    const canvas = this.renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    canvas.addEventListener('webglcontextlost', this.handleContextLost);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.scene = new THREE.Scene();
    const aspect =
      (container.clientWidth || window.innerWidth) /
      Math.max(1, container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(this.baseFov, aspect, 0.1, 240);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Laser Beam visual mesh
    const laserGeo = new THREE.CylinderGeometry(0.038, 0.038, 1, 8, 1, true);
    laserGeo.rotateX(Math.PI / 2);
    this.laserBeamMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    this.laserBeamMesh = new THREE.Mesh(laserGeo, this.laserBeamMat);
    this.laserBeamMesh.visible = false;
    this.scene.add(this.laserBeamMesh);

    // Explosion AoE Shockwave Ring mesh
    const ringGeo = new THREE.RingGeometry(0.4, 1.0, 24);
    ringGeo.rotateX(-Math.PI / 2);
    this.explosionRingMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.explosionRingMesh = new THREE.Mesh(ringGeo, this.explosionRingMat);
    this.explosionRingMesh.visible = false;
    this.scene.add(this.explosionRingMesh);

    // Instanced Bolt Pool
    const boltGeo = new THREE.BoxGeometry(0.14, 0.14, 0.85);
    const boltMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.boltMesh = new THREE.InstancedMesh(boltGeo, boltMat, MAX_BOLTS);
    this.boltMesh.frustumCulled = false;
    this.scene.add(this.boltMesh);

    const tmpColor = new THREE.Color(0x06b6d4);
    for (let i = 0; i < MAX_BOLTS; i++) {
      this.bolts.push({
        active: false,
        fromPlayer: true,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        damage: 0,
        scale: 1,
      });
      this.boltMesh.setMatrixAt(i, _zeroMatrix);
      this.boltMesh.setColorAt(i, tmpColor);
    }
    this.boltMesh.instanceMatrix.needsUpdate = true;
    if (this.boltMesh.instanceColor) this.boltMesh.instanceColor.needsUpdate = true;

    // Instanced Spark Pool
    const sparkGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, MAX_SPARKS);
    this.sparkMesh.frustumCulled = false;
    this.scene.add(this.sparkMesh);
    for (let i = 0; i < MAX_SPARKS; i++) {
      this.sparks.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.3,
        colorHex: 0x38bdf8,
        gravity: 18,
      });
      this.sparkMesh.setMatrixAt(i, _zeroMatrix);
      this.sparkMesh.setColorAt(i, tmpColor);
    }
    this.sparkMesh.instanceMatrix.needsUpdate = true;
    if (this.sparkMesh.instanceColor) this.sparkMesh.instanceColor.needsUpdate = true;

    // Instanced Shell Casings Pool
    const casingGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.088, 6);
    const casingMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.78,
      roughness: 0.24,
    });
    this.casingMesh = new THREE.InstancedMesh(casingGeo, casingMat, MAX_CASINGS);
    this.casingMesh.frustumCulled = false;
    this.scene.add(this.casingMesh);
    const brassColor = new THREE.Color(0xfbbf24);
    for (let i = 0; i < MAX_CASINGS; i++) {
      this.casings.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        vrx: 0,
        vry: 0,
        life: 0,
        bounced: false,
      });
      this.casingMesh.setMatrixAt(i, _zeroMatrix);
      this.casingMesh.setColorAt(i, brassColor);
    }
    this.casingMesh.instanceMatrix.needsUpdate = true;
    if (this.casingMesh.instanceColor) this.casingMesh.instanceColor.needsUpdate = true;

    // Pickup Pool
    for (let i = 0; i < MAX_PICKUPS; i++) {
      const mesh = buildPickupMesh();
      mesh.visible = false;
      this.scene.add(mesh);
      this.pickups.push({ active: false, mesh, x: 0, z: 0, life: 0, phase: i * 0.7 });
    }

    // Coin Pool
    for (let i = 0; i < MAX_COINS; i++) {
      const mesh = buildCoinMesh();
      mesh.visible = false;
      this.scene.add(mesh);
      this.coins.push({
        active: false,
        mesh,
        x: 0,
        y: 0.6,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        value: 10,
        life: 0,
        spin: i * 0.8,
      });
    }

    this.muzzleLight = new THREE.PointLight(0x38bdf8, 0, 9, 2);
    this.camera.add(this.muzzleLight);
    this.muzzleLight.position.set(0.25, -0.15, -0.9);

    this.syncEconomy(initialEconomy);
    this.loadZone(initialZone);
    this.applyQuality(initialQuality);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.isHidden = document.hidden;
    this.lastTime = performance.now();
    this.scheduleNextFrame();
  }

  private handleVisibilityChange = () => {
    if (this.disposed) return;
    this.isHidden = document.hidden;
    if (this.isHidden) {
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.frameId);
      this.frameId = 0;
    } else {
      this.lastTime = performance.now();
      this.scheduleNextFrame();
    }
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.frameId = 0;
    this.onContextIssue?.(true);
  };

  private handleContextRestored = () => {
    this.renderer.shadowMap.needsUpdate = true;
    this.updatePixelRatio();
    this.onContextIssue?.(false);
    this.lastTime = performance.now();
    this.scheduleNextFrame();
  };

  public handleResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.updatePixelRatio();
  };

  private updatePixelRatio(): void {
    if (this.isSoftwareGl) {
      this.renderer.setPixelRatio(1);
    } else {
      const baseDpr = Math.min(window.devicePixelRatio || 1, this.quality.dprCap);
      const scaled = baseDpr * this.drsScale;
      this.renderer.setPixelRatio(Math.max(this.quality.dprMin, scaled));
    }
  }

  public syncEconomy(economy: EconomyState): void {
    const prevSkin = this.economy.weaponSkins[this.equippedWeapon] ?? 'default';
    this.economy = economy;
    for (const w of economy.unlockedWeapons) {
      if (!this.runWeapons.includes(w)) {
        this.runWeapons.push(w);
      }
    }
    this.damageMult = 1 + economy.upgrades.damage * 0.14;
    this.reloadMult = Math.pow(0.89, economy.upgrades.reload);
    this.speedMult = 1 + economy.upgrades.speed * 0.07;

    const prevMaxHp = this.maxHp;
    const prevMaxShield = this.maxShield;
    this.maxHp = 100 + economy.upgrades.vitality * 20;
    this.maxShield = 50 + economy.upgrades.vitality * 12;
    if (this.maxHp > prevMaxHp) this.hp += this.maxHp - prevMaxHp;
    if (this.maxShield > prevMaxShield) this.shield += this.maxShield - prevMaxShield;

    if (economy.equippedWeapon !== this.equippedWeapon && this.phase !== 'playing') {
      this.switchWeapon(economy.equippedWeapon, false);
    } else {
      const nextSkin = economy.weaponSkins[this.equippedWeapon] ?? 'default';
      if (prevSkin !== nextSkin) {
        this.rebuildWeaponMesh();
      }
    }
  }

  public switchWeapon(weaponId: WeaponId, notifyParent = true): void {
    if (!this.runWeapons.includes(weaponId)) return;
    if (this.equippedWeapon === weaponId && this.weapon) return;

    this.equippedWeapon = weaponId;
    this.input.scoped = false;
    this.minigunSpinSpeed = 0;
    this.reloading = false;
    this.reloadTimer = 0;
    this.fireCooldown = 0.12;
    this.rebuildWeaponMesh();
    soundEngine.playReload();

    if (notifyParent && this.economy.unlockedWeapons.includes(weaponId)) {
      this.onWeaponEquipped(weaponId);
    }
    this.emitHud(true);
  }

  private rebuildWeaponMesh(): void {
    if (this.weapon) {
      this.camera.remove(this.weapon.root);
      this.weapon.dispose();
      this.weapon = null;
    }
    const accentHex = this.builtZone?.accentHex ?? '#06b6d4';
    const skinId = this.economy.weaponSkins[this.equippedWeapon] ?? 'default';
    this.weapon = buildWeaponViewModel(this.equippedWeapon, accentHex, skinId);
    this.weapon.root.position.set(0.24, -0.22, -0.32);
    this.weapon.root.visible = this.phase === 'playing' || this.phase === 'paused';
    this.camera.add(this.weapon.root);
  }

  public applyQuality(tier: QualityTier): void {
    this.quality = QUALITY_PRESETS[tier];
    this.drsScale = 1.0;
    this.drsFrames = 0;
    this.drsAccum = 0;
    this.updatePixelRatio();

    const shadowsOn = !this.isSoftwareGl && this.quality.shadows;
    this.renderer.shadowMap.enabled = shadowsOn;

    if (this.builtZone) {
      this.builtZone.keyLight.castShadow = shadowsOn;
      this.builtZone.setNormalMapsEnabled(this.quality.useNormalMaps);
      this.builtZone.setAmbientParticleRatio(this.quality.ambientParticles);

      if (this.builtZone.keyLight.shadow.mapSize.width !== this.quality.shadowMapSize) {
        this.builtZone.keyLight.shadow.mapSize.set(
          this.quality.shadowMapSize,
          this.quality.shadowMapSize,
        );
        if (this.builtZone.keyLight.shadow.map) {
          this.builtZone.keyLight.shadow.map.dispose();
          this.builtZone.keyLight.shadow.map = null;
        }
      }
    }
    this.renderer.shadowMap.needsUpdate = true;
  }

  public setSensitivity(sens: number): void {
    this.sensitivity = sens;
  }

  public setDrsEnabled(enabled: boolean): void {
    this.drsEnabled = enabled;
    if (!enabled) {
      this.drsScale = 1.0;
      this.drsFrames = 0;
      this.drsAccum = 0;
      this.updatePixelRatio();
    }
  }

  public setBaseFov(fov: number): void {
    this.baseFov = THREE.MathUtils.clamp(fov, 65, 90);
    if (this.phase !== 'playing') {
      this.camera.fov = this.baseFov;
      this.camera.updateProjectionMatrix();
    }
  }

  public loadZone(zoneId: ZoneId): void {
    this.currentZoneId = zoneId;
    if (this.builtZone) {
      this.builtZone.dispose();
      this.builtZone = null;
    }

    const maxAniso = Math.min(
      this.renderer.capabilities.getMaxAnisotropy(),
      this.quality.anisotropyCap,
    );
    const shadowsOn = !this.isSoftwareGl && this.quality.shadows;
    this.builtZone = buildZone(
      zoneId,
      this.scene,
      maxAniso,
      shadowsOn,
      this.quality.shadowMapSize,
      this.quality.useNormalMaps,
      this.quality.ambientParticles,
    );

    this.rebuildWeaponMesh();

    if (this.muzzleLight) {
      this.muzzleLight.color.set(this.builtZone.accentHex);
    }
  }

  public startGame(zoneId: ZoneId): void {
    if (this.currentZoneId !== zoneId || !this.builtZone) {
      this.loadZone(zoneId);
    }
    this.clearEntities();

    this.playerX = 0;
    this.playerY = 1.7;
    this.playerZ = 0;
    this.playerVx = 0;
    this.playerVy = 0;
    this.playerVz = 0;
    this.yaw = 0;
    this.pitch = 0;
    this.grounded = true;
    this.wasGrounded = true;
    this.stepStrideAccum = 0;
    this.landingDip = 0;
    this.casingSoundCooldown = 0;

    this.runWeapons = [...this.economy.unlockedWeapons];
    this.equippedWeapon = this.economy.equippedWeapon;
    this.rebuildWeaponMesh();

    this.hp = this.maxHp;
    this.shield = this.maxShield;
    this.weaponAmmo = {
      pistol: WEAPONS.pistol.magSize,
      smg: WEAPONS.smg.magSize,
      rifle: WEAPONS.rifle.magSize,
      shotgun: WEAPONS.shotgun.magSize,
      laser: WEAPONS.laser.magSize,
      sniper: WEAPONS.sniper.magSize,
      minigun: WEAPONS.minigun.magSize,
      launcher: WEAPONS.launcher.magSize,
    };
    this.input.scoped = false;
    this.input.justPickedUp = false;
    this.minigunSpinSpeed = 0;
    this.reloading = false;
    this.reloadTimer = 0;
    this.dashCooldown = 0;
    this.dashTimer = 0;

    this.wave = 1;
    this.waveClearTimer = 0;
    this.victoryTriggeredForRun = false;
    this.score = 0;
    this.sessionCoins = 0;
    this.kills = 0;
    this.shotsFired = 0;
    this.shotsHit = 0;
    this.hitMarkerAlpha = 0;
    this.damageFlashAlpha = 0;

    this.phase = 'playing';
    if (this.weapon) this.weapon.root.visible = true;

    this.spawnWave(1);
    this.emitHud(true);
  }

  public continueEndless(): void {
    this.waveClearTimer = 0;
    this.wave++;
    this.phase = 'playing';
    if (this.weapon) this.weapon.root.visible = true;
    this.spawnWave(this.wave);
    this.emitHud(true);
  }

  public setPhase(next: GamePhase): void {
    this.phase = next;
    if (next !== 'playing') {
      this.input.scoped = false;
      this.input.firing = false;
      this.input.justPickedUp = false;
    }
    if (this.weapon) {
      this.weapon.root.visible = next === 'playing' || next === 'paused';
    }
    if (next === 'title') {
      this.clearEntities();
      this.runWeapons = [...this.economy.unlockedWeapons];
      this.equippedWeapon = this.economy.equippedWeapon;
      this.rebuildWeaponMesh();
    }
    this.emitHud(true);
  }

  private clearEntities(): void {
    for (const e of this.enemies) {
      this.scene.remove(e.rig.root);
      e.rig.dispose();
    }
    this.enemies = [];

    for (const d of this.weaponDrops) {
      this.scene.remove(d.visual.root);
      d.visual.dispose();
    }
    this.weaponDrops = [];
    this.closestDrop = null;

    for (let i = 0; i < MAX_BOLTS; i++) {
      this.bolts[i].active = false;
      this.boltMesh.setMatrixAt(i, _zeroMatrix);
    }
    this.boltMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < MAX_SPARKS; i++) {
      this.sparks[i].active = false;
      this.sparkMesh.setMatrixAt(i, _zeroMatrix);
    }
    this.sparkMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < MAX_CASINGS; i++) {
      this.casings[i].active = false;
      this.casingMesh.setMatrixAt(i, _zeroMatrix);
    }
    this.casingMesh.instanceMatrix.needsUpdate = true;

    for (const p of this.pickups) {
      p.active = false;
      p.mesh.visible = false;
    }

    for (const c of this.coins) {
      c.active = false;
      c.mesh.visible = false;
    }

    this.laserBeamMesh.visible = false;
    this.explosionRingMesh.visible = false;
  }

  private spawnWave(waveNum: number): void {
    if (!this.builtZone) return;
    this.builtZone.resetZoneInteractives();
    const diff = getZoneDifficulty(this.currentZoneId);
    const isBossWave = waveNum % 3 === 0;
    const baseCount = isBossWave ? 4 + Math.floor(waveNum * 0.6) : 5 + waveNum * 2;
    const extraCount = isBossWave
      ? Math.max(0, diff.extraEnemiesPerWave - 1)
      : diff.extraEnemiesPerWave;
    const totalCount = baseCount + extraCount;
    const spawns = this.builtZone.spawnPoints;

    for (let i = 0; i < totalCount; i++) {
      let kind: EnemyKind = 'scout';
      if (isBossWave && i === 0) {
        kind = 'boss';
      } else if ((waveNum >= 2 || diff.tierNumber >= 3) && i === 2) {
        kind = 'heavy';
      } else if ((waveNum >= 2 || diff.tierNumber >= 2) && i % 5 === 3) {
        kind = 'sniper';
      } else if (i % 4 === 1) {
        kind = 'breacher';
      } else if (
        (waveNum >= 2 && i % 2 === 0) ||
        (diff.strikerBonusRatio > 0 && ((i + waveNum) % 5) / 5 < diff.strikerBonusRatio)
      ) {
        kind = 'striker';
      }

      const sp = spawns[(i + waveNum) % spawns.length];
      const jitterX = (Math.random() - 0.5) * 3.5;
      const jitterZ = (Math.random() - 0.5) * 3.5;

      const rig = buildEnemyModel(kind);
      const sx = THREE.MathUtils.clamp(sp.x + jitterX, -23, 23);
      const sz = THREE.MathUtils.clamp(sp.z + jitterZ, -23, 23);
      rig.root.position.set(sx, 0, sz);
      this.scene.add(rig.root);

      const scaleHp = (1 + (waveNum - 1) * 0.16) * diff.enemyHpMult;
      const baseHp =
        kind === 'boss'
          ? 520
          : kind === 'heavy'
            ? 235
            : kind === 'breacher'
              ? 128
              : kind === 'striker'
                ? 100
                : kind === 'sniper'
                  ? 82
                  : 58;
      const maxHp = Math.round(baseHp * scaleHp);

      const baseSpeed =
        kind === 'boss'
          ? 3.2
          : kind === 'heavy'
            ? 2.85
            : kind === 'sniper'
              ? 3.8
              : kind === 'striker'
                ? 4.45
                : kind === 'breacher'
                  ? 5.35
                  : 6.1;

      const preferredDist =
        kind === 'sniper'
          ? 17.5
          : kind === 'boss'
            ? 12.5
            : kind === 'heavy'
              ? 11
              : kind === 'striker'
                ? 9.5
                : kind === 'scout'
                  ? 7.8
                  : 4.8; // breacher rushes close with shotgun

      this.enemies.push({
        active: true,
        id: this.nextEnemyId++,
        kind,
        rig,
        x: sx,
        y: 0,
        z: sz,
        vx: 0,
        vz: 0,
        hp: maxHp,
        maxHp,
        radius: kind === 'boss' ? 1.45 : kind === 'heavy' ? 0.96 : 0.72,
        height: kind === 'boss' ? 3.2 : kind === 'heavy' ? 2.55 : 2.15,
        speed: baseSpeed * diff.enemySpeedMult,
        preferredDist,
        fireTimer: (1.0 + Math.random() * 1.4) * diff.enemyFireRateMult,
        telegraphTimer: 0,
        strafeDir: Math.random() > 0.5 ? 1 : -1,
        strafeTimer: 1.5 + Math.random() * 2,
        hitFlashTimer: 0,
        armRecoilTimer: 0,
        burstRemaining: 0,
        hoverPhase: Math.random() * Math.PI * 2,
      });
    }

    this.waveBannerText = isBossWave
      ? `${waveNum}-TO'LQIN · OG'IR MINI-BOSS`
      : `${waveNum}-TO'LQIN BOSHLANDI`;
    this.waveBannerAlpha = 1.0;
    soundEngine.playWaveStart(isBossWave);
  }

  private scheduleNextFrame(): void {
    if (this.disposed || this.isHidden) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else if (
      this.phase === 'paused' ||
      this.phase === 'victory' ||
      this.phase === 'gameover'
    ) {
      // Save battery & keep Android device cool while modals/overlays cover the arena
      this.frameId = window.setTimeout(() => {
        if (!this.disposed && !this.isHidden) {
          this.frameId = requestAnimationFrame(this.tick);
        }
      }, 240);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    this.elapsedTime += dt;

    this.fpsFrames++;
    this.fpsAccum += rawDt;
    if (this.fpsAccum >= 0.4) {
      this.currentFps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsFrames = 0;
      this.fpsAccum = 0;
    }

    // Fast Dynamic FPS Resolution Scaling (DRS) tuned for steady Android 60 FPS & thermal safety
    if (this.drsEnabled && !this.isSoftwareGl && this.phase === 'playing') {
      this.drsFrames++;
      this.drsAccum += rawDt;
      if (this.drsAccum >= 1.0) {
        const avgFps = this.drsFrames / this.drsAccum;
        this.drsFrames = 0;
        this.drsAccum = 0;
        if (avgFps < 52 && this.drsScale > 0.68) {
          this.drsScale = Math.max(0.68, this.drsScale - 0.08);
          this.updatePixelRatio();
        } else if (avgFps >= 58 && this.drsScale < 1.0) {
          this.drsScale = Math.min(1.0, this.drsScale + 0.04);
          this.updatePixelRatio();
        }
      }
    }

    if (this.builtZone) {
      this.builtZone.updateAtmosphere(this.elapsedTime, dt);
    }

    if (this.phase === 'title') {
      this.updateTitleOrbit(dt);
    } else if (this.phase === 'playing') {
      if (this.hitstopTimer > 0) {
        this.hitstopTimer -= dt;
      } else {
        this.updatePlaying(dt);
      }
    }

    this.renderer.render(this.scene, this.camera);

    if (now - this.lastHudEmit >= 65) {
      this.emitHud(false);
      this.lastHudEmit = now;
    }

    this.scheduleNextFrame();
  };

  private updateTitleOrbit(dt: number): void {
    this.titleOrbitAngle += dt * 0.16;
    const r = 21;
    const cx = Math.cos(this.titleOrbitAngle) * r;
    const cz = Math.sin(this.titleOrbitAngle) * r;
    this.camera.position.set(cx, 9.5, cz);
    this.camera.lookAt(0, 1.8, 0);
  }

  private updatePlaying(dt: number): void {
    if (!this.builtZone) return;

    // Weapon Switch request
    if (this.input.switchWeapon) {
      const req = this.input.switchWeapon;
      this.input.switchWeapon = null;
      this.switchWeapon(req, true);
    }

    const isScoped =
      this.equippedWeapon === 'sniper' && this.input.scoped && !this.reloading;

    // 1. Camera Look (precision dampened when Sniper is scoped)
    if (this.input.lookDeltaX !== 0 || this.input.lookDeltaY !== 0) {
      const lookScale = isScoped ? 0.42 : 1.0;
      this.yaw -= this.input.lookDeltaX * 0.0022 * this.sensitivity * lookScale;
      this.pitch -= this.input.lookDeltaY * 0.0022 * this.sensitivity * lookScale;
      this.pitch = THREE.MathUtils.clamp(this.pitch, -1.36, 1.36);
      this.input.lookDeltaX = 0;
      this.input.lookDeltaY = 0;
    }

    // 2. Movement & Dash
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);

    _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    let wishX = _right.x * this.input.moveX + _forward.x * this.input.moveY;
    let wishZ = _right.z * this.input.moveX + _forward.z * this.input.moveY;
    const wishLen = Math.hypot(wishX, wishZ);
    if (wishLen > 1) {
      wishX /= wishLen;
      wishZ /= wishLen;
    }

    if (this.input.justDashed) {
      this.input.justDashed = false;
      if (this.dashCooldown <= 0) {
        this.dashCooldown = this.dashMaxCooldown;
        this.dashTimer = 0.18;
        if (wishLen > 0.1) {
          this.dashDirX = wishX / Math.max(wishLen, 0.001);
          this.dashDirZ = wishZ / Math.max(wishLen, 0.001);
        } else {
          this.dashDirX = _forward.x;
          this.dashDirZ = _forward.z;
        }
        soundEngine.playDash();
        haptics.dash();
      }
    }

    // Zone Interactive Tactical Pads Evaluation
    this.updateZoneMechanics(dt);

    const baseSpeed = (this.input.sprinting ? 10.8 : 7.8) * this.speedMult * this.zoneSpeedMult;
    const targetVx = this.dashTimer > 0 ? this.dashDirX * 22 * this.speedMult : wishX * baseSpeed;
    const targetVz = this.dashTimer > 0 ? this.dashDirZ * 22 * this.speedMult : wishZ * baseSpeed;

    const accel = this.grounded ? (this.zoneIceSlide ? 5.0 : 14) : 6;
    const dampAlpha = 1 - Math.exp(-accel * dt);
    this.playerVx = THREE.MathUtils.lerp(this.playerVx, targetVx, dampAlpha);
    this.playerVz = THREE.MathUtils.lerp(this.playerVz, targetVz, dampAlpha);

    if (this.input.justJumped) {
      this.input.justJumped = false;
      if (this.grounded) {
        this.playerVy = 8.2;
        this.grounded = false;
      }
    }
    this.playerVy -= 22 * dt;
    this.playerY += this.playerVy * dt;
    if (this.playerY <= 1.7) {
      this.playerY = 1.7;
      this.playerVy = 0;
      this.grounded = true;
    }

    if (!this.wasGrounded && this.grounded) {
      soundEngine.playLanding();
      this.landingDip = 0.14;
      this.shakeIntensity = Math.max(this.shakeIntensity, 0.045);
      this.stepStrideAccum = 0;
    }
    this.wasGrounded = this.grounded;
    this.landingDip = THREE.MathUtils.lerp(this.landingDip, 0, 1 - Math.exp(-16 * dt));
    if (this.casingSoundCooldown > 0) this.casingSoundCooldown = Math.max(0, this.casingSoundCooldown - dt);

    this.moveWithCollisions(this.playerVx * dt, this.playerVz * dt, 0.62, this.builtZone.colliders);

    const targetFov = isScoped
      ? (WEAPONS.sniper.zoomFov ?? 34)
      : this.dashTimer > 0
        ? this.baseFov + 9
        : this.input.sprinting && wishLen > 0.2
          ? this.baseFov + 4
          : this.baseFov;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, 1 - Math.exp(-14 * dt));
      this.camera.updateProjectionMatrix();
    }

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeIntensity > 0.001) {
      shakeX = (Math.random() - 0.5) * this.shakeIntensity;
      shakeY = (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity *= Math.exp(-14 * dt);
    }

    const horizSpeed = Math.hypot(this.playerVx, this.playerVz);
    if (this.grounded && horizSpeed > 1.25) {
      this.walkBobPhase += dt * (horizSpeed * 0.92);
      this.stepStrideAccum += horizSpeed * dt;
      const strideThreshold = this.input.sprinting ? 2.15 : 1.9;
      if (this.stepStrideAccum >= strideThreshold) {
        this.stepStrideAccum -= strideThreshold;
        soundEngine.playFootstep(this.currentZoneId, this.input.sprinting);
      }
    } else if (this.grounded) {
      this.stepStrideAccum = Math.min(this.stepStrideAccum, 0.4);
    }

    const bobStrength = this.grounded ? Math.min(1, horizSpeed / 7.5) : 0;
    const bobOffsetY = Math.sin(this.walkBobPhase * 2) * 0.042 * bobStrength;
    const bobOffsetX = Math.cos(this.walkBobPhase) * 0.022 * bobStrength;

    this.camera.position.set(
      this.playerX + _right.x * bobOffsetX + shakeX,
      this.playerY + bobOffsetY - this.landingDip + shakeY,
      this.playerZ + _right.z * bobOffsetX,
    );
    this.camera.rotation.set(this.pitch + this.weaponRecoil * 0.12, this.yaw, 0);

    // 3. Weapon Reload & Firing
    const spec = WEAPONS[this.equippedWeapon];
    const reloadDur = spec.reloadTime * this.reloadMult;

    if (this.input.justReloaded) {
      this.input.justReloaded = false;
      this.triggerReload();
    }

    if (this.reloading) {
      this.reloadTimer += dt;
      if (this.reloadTimer >= reloadDur) {
        this.reloading = false;
        this.reloadTimer = 0;
        this.weaponAmmo[this.equippedWeapon] = spec.magSize;
      }
    }

    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.input.firing && !this.reloading && this.fireCooldown <= 0) {
      if (this.weaponAmmo[this.equippedWeapon] > 0) {
        this.fireWeapon();
      } else {
        this.triggerReload();
      }
    }

    // Laser Beam & Explosion Ring fade
    if (this.laserBeamTimer > 0) {
      this.laserBeamTimer -= dt;
      this.laserBeamMat.opacity = Math.max(0, this.laserBeamTimer / 0.12);
      this.laserBeamMesh.visible = this.laserBeamTimer > 0;
    }
    if (this.explosionRingTimer > 0) {
      this.explosionRingTimer -= dt;
      const progress = 1 - Math.max(0, this.explosionRingTimer) / 0.26;
      const ringRadius = 0.6 + progress * 5.2;
      this.explosionRingMesh.scale.set(ringRadius, 1, ringRadius);
      this.explosionRingMat.opacity = Math.max(0, (1 - progress) * 0.85);
      this.explosionRingMesh.visible = this.explosionRingTimer > 0;
    }

    // Minigun barrel spin speed
    if (spec.spinBarrel) {
      const targetSpin = this.input.firing && !this.reloading ? 24 : 0;
      this.minigunSpinSpeed = THREE.MathUtils.lerp(
        this.minigunSpinSpeed,
        targetSpin,
        1 - Math.exp(-8 * dt),
      );
    } else {
      this.minigunSpinSpeed = 0;
    }

    // Weapon Viewmodel Animation
    this.weaponRecoil = THREE.MathUtils.lerp(this.weaponRecoil, 0, 1 - Math.exp(-18 * dt));
    if (this.weapon) {
      this.weapon.root.visible = !isScoped;
      const reloadTilt = this.reloading
        ? Math.sin((this.reloadTimer / reloadDur) * Math.PI) * 0.65
        : 0;
      const swayX = Math.cos(this.walkBobPhase) * 0.011 * Math.min(1, horizSpeed / 7);
      const swayY = Math.abs(Math.sin(this.walkBobPhase)) * -0.014 * Math.min(1, horizSpeed / 7);
      this.weapon.root.position.set(
        0.24 + swayX,
        -0.22 + swayY - reloadTilt * 0.14 - this.landingDip * 0.28,
        -0.32 + this.weaponRecoil * 0.12,
      );
      this.weapon.root.rotation.set(this.weaponRecoil * 0.24 - reloadTilt, 0, reloadTilt * 0.35);

      if (this.weapon.spinGroup && this.minigunSpinSpeed > 0.05) {
        this.weapon.spinGroup.rotation.z += this.minigunSpinSpeed * dt;
      }

      if (this.muzzleFlashTimer > 0) {
        this.muzzleFlashTimer -= dt;
        this.weapon.muzzleFlash.visible = this.muzzleFlashTimer > 0;
        this.weapon.muzzleFlash.rotation.z += dt * 35;
      }
    }
    if (this.muzzleLight) {
      this.muzzleLight.intensity =
        this.muzzleFlashTimer > 0 && this.quality.dynamicMuzzleLight ? 2.6 : 0;
    }

    // 4. Shield Regen & FX decay
    if (this.shieldRegenDelay > 0) {
      this.shieldRegenDelay -= dt;
    } else if (this.shield < this.maxShield) {
      this.shield = Math.min(this.maxShield, this.shield + 9 * dt);
    }

    if (this.hitMarkerAlpha > 0) this.hitMarkerAlpha = Math.max(0, this.hitMarkerAlpha - dt * 3.8);
    if (this.damageFlashAlpha > 0)
      this.damageFlashAlpha = Math.max(0, this.damageFlashAlpha - dt * 2.6);
    if (this.waveBannerAlpha > 0)
      this.waveBannerAlpha = Math.max(0, this.waveBannerAlpha - dt * 0.42);

    // 5. Update Entities
    this.updateEnemies(dt);
    this.updateBolts(dt);
    this.updateSparks(dt);
    this.updateCasings(dt);
    this.updatePickups(dt);
    this.updateWeaponDrops(dt);
    this.updateCoins(dt);

    // 6. Wave Clear & Wave-3 Mini-Boss Victory Check
    let aliveCount = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      if (this.enemies[i].active) aliveCount++;
    }
    if (aliveCount === 0) {
      const diff = getZoneDifficulty(this.currentZoneId);
      if (this.wave === 3 && !this.victoryTriggeredForRun) {
        this.victoryTriggeredForRun = true;
        this.shield = Math.min(this.maxShield, this.shield + 28);
        const victoryBonus = Math.round((25 + this.wave * 10 + 50) * diff.rewardMult);
        this.awardCoins(victoryBonus);
        this.phase = 'victory';
        this.input.scoped = false;
        this.input.firing = false;
        if (this.weapon) this.weapon.root.visible = false;
        const acc =
          this.shotsFired > 0 ? Math.round((this.shotsHit / this.shotsFired) * 100) : 100;
        this.emitHud(true);
        this.onZoneVictory?.({
          score: this.score,
          wave: this.wave,
          kills: this.kills,
          accuracy: acc,
          coinsEarned: this.sessionCoins,
          zone: this.currentZoneId,
        });
        return;
      }

      if (this.waveClearTimer === 0) {
        this.waveClearTimer = 1.9;
        this.shield = Math.min(this.maxShield, this.shield + 28);
        const waveBonus = Math.round((25 + this.wave * 10) * diff.rewardMult);
        this.awardCoins(waveBonus);
        this.waveBannerText = `${this.wave}-TO'LQIN TOZALANDI · +${waveBonus} KOIN`;
        this.waveBannerAlpha = 1.0;
      } else {
        this.waveClearTimer -= dt;
        if (this.waveClearTimer <= 0) {
          this.waveClearTimer = 0;
          this.wave++;
          this.spawnWave(this.wave);
        }
      }
    }
  }

  private moveWithCollisions(
    dx: number,
    dz: number,
    radius: number,
    colliders: BoxCollider[],
  ): void {
    const limit = (this.builtZone?.arenaHalfSize ?? 26) - radius - 0.2;

    let nx = THREE.MathUtils.clamp(this.playerX + dx, -limit, limit);
    for (let i = 0; i < colliders.length; i++) {
      const b = colliders[i];
      if (this.playerY - 1.5 < b.maxY) {
        if (
          nx + radius > b.minX &&
          nx - radius < b.maxX &&
          this.playerZ + radius > b.minZ &&
          this.playerZ - radius < b.maxZ
        ) {
          if (dx > 0) nx = b.minX - radius;
          else if (dx < 0) nx = b.maxX + radius;
        }
      }
    }
    this.playerX = nx;

    let nz = THREE.MathUtils.clamp(this.playerZ + dz, -limit, limit);
    for (let i = 0; i < colliders.length; i++) {
      const b = colliders[i];
      if (this.playerY - 1.5 < b.maxY) {
        if (
          this.playerX + radius > b.minX &&
          this.playerX - radius < b.maxX &&
          nz + radius > b.minZ &&
          nz - radius < b.maxZ
        ) {
          if (dz > 0) nz = b.minZ - radius;
          else if (dz < 0) nz = b.maxZ + radius;
        }
      }
    }
    this.playerZ = nz;
  }

  private triggerReload(): void {
    const magSize = WEAPONS[this.equippedWeapon].magSize;
    if (this.reloading || this.weaponAmmo[this.equippedWeapon] === magSize) return;
    this.reloading = true;
    this.reloadTimer = 0;
    soundEngine.playReload();
    haptics.reload();
  }

  private fireWeapon(): void {
    if (!this.builtZone) return;
    const spec = WEAPONS[this.equippedWeapon];

    this.weaponAmmo[this.equippedWeapon]--;
    this.shotsFired++;
    this.fireCooldown = spec.fireRate;
    this.weaponRecoil = spec.recoilKick;
    this.muzzleFlashTimer = 0.045;
    soundEngine.playShoot(this.equippedWeapon);
    haptics.shoot(
      this.equippedWeapon === 'shotgun' ||
        this.equippedWeapon === 'sniper' ||
        this.equippedWeapon === 'launcher',
    );

    // Base forward vector
    _v1.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    const ox = this.camera.position.x;
    const oy = this.camera.position.y;
    const oz = this.camera.position.z;

    // Muzzle world position
    _v2.set(0.24, -0.18, -0.95).applyQuaternion(this.camera.quaternion).add(this.camera.position);

    // Eject physical shell casing + gunsmoke for ballistic firearms
    if (!spec.isLaser && !spec.aoeRadius) {
      this.spawnShellCasing(spec.id);
      this.spawnBarrelSmoke(_v2.x, _v2.y, _v2.z);
    }

    let anyHit = false;
    let firstHitX = 0;
    let firstHitY = 0;
    let firstHitZ = 0;

    for (let p = 0; p < spec.pellets; p++) {
      // Apply spread
      _rayDir.copy(_v1);
      if (spec.spread > 0) {
        _rayDir.x += (Math.random() - 0.5) * spec.spread * 2;
        _rayDir.y += (Math.random() - 0.5) * spec.spread * 2;
        _rayDir.z += (Math.random() - 0.5) * spec.spread * 2;
        _rayDir.normalize();
      }

      const wallDist = raycastColliders(
        ox,
        oy,
        oz,
        _rayDir.x,
        _rayDir.y,
        _rayDir.z,
        95,
        this.builtZone.colliders,
      );

      let bestEnemy: EnemyEntity | null = null;
      let bestBarrel: ZoneBarrel | null = null;
      let bestDist = wallDist;
      let bestHitY = 0;

      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (!e.active) continue;

        const centerY = e.kind === 'scout' ? 1.45 : e.height * 0.55;
        const hitRadius = e.radius * 1.15;
        const toEx = e.x - ox;
        const toEy = centerY - oy;
        const toEz = e.z - oz;
        const proj = toEx * _rayDir.x + toEy * _rayDir.y + toEz * _rayDir.z;
        if (proj < 0 || proj > bestDist) continue;

        const closestX = ox + _rayDir.x * proj;
        const closestY = oy + _rayDir.y * proj;
        const closestZ = oz + _rayDir.z * proj;

        const dx = closestX - e.x;
        const dy = (closestY - centerY) * 0.68;
        const dz = closestZ - e.z;
        const distSq = dx * dx + dy * dy + dz * dz;

        if (distSq <= hitRadius * hitRadius) {
          bestDist = proj;
          bestEnemy = e;
          bestHitY = closestY;
        }
      }

      // Check shootable tactical barrels (e.g. Desert Fuel Barrels)
      const barrels = this.builtZone.barrels;
      for (let b = 0; b < barrels.length; b++) {
        const brl = barrels[b];
        if (!brl.active) continue;
        const toBx = brl.x - ox;
        const toBy = 0.75 - oy;
        const toBz = brl.z - oz;
        const proj = toBx * _rayDir.x + toBy * _rayDir.y + toBz * _rayDir.z;
        if (proj < 0 || proj > bestDist) continue;
        const cx = ox + _rayDir.x * proj;
        const cy = oy + _rayDir.y * proj;
        const cz = oz + _rayDir.z * proj;
        const dx = cx - brl.x;
        const dy = (cy - 0.75) * 0.65;
        const dz = cz - brl.z;
        if (dx * dx + dy * dy + dz * dz <= 0.8 * 0.8) {
          bestDist = proj;
          bestBarrel = brl;
          bestEnemy = null;
        }
      }

      const hitX = ox + _rayDir.x * bestDist;
      const hitY = oy + _rayDir.y * bestDist;
      const hitZ = oz + _rayDir.z * bestDist;

      if (p === 0) {
        firstHitX = hitX;
        firstHitY = hitY;
        firstHitZ = hitZ;
      }

      if (!spec.isLaser) {
        _v3.set(hitX - _v2.x, hitY - _v2.y, hitZ - _v2.z);
        const tracerLen = Math.max(0.1, _v3.length());
        _v3.divideScalar(tracerLen);
        this.spawnBolt(
          true,
          _v2.x,
          _v2.y,
          _v2.z,
          _v3.x * 115,
          _v3.y * 115,
          _v3.z * 115,
          Math.min(0.22, tracerLen / 115),
          0,
          spec.id === 'shotgun' ? 0.75 : 1.0,
          spec.tracerColor,
        );
      }

      if (bestBarrel) {
        bestBarrel.active = false;
        bestBarrel.mesh.visible = false;
        this.detonatePlasmaGrenade(bestBarrel.x, 0.9, bestBarrel.z, 6.4, 185, null);
        anyHit = true;
      } else if (spec.aoeRadius) {
        if (this.detonatePlasmaGrenade(hitX, hitY, hitZ, spec.aoeRadius, spec.damage, bestEnemy)) {
          anyHit = true;
        }
      } else if (bestEnemy) {
        anyHit = true;
        const headThreshold = bestEnemy.kind === 'boss' ? 2.55 : 1.55;
        const isCrit = bestHitY >= headThreshold;
        const dmg = Math.round(spec.damage * this.damageMult * (isCrit ? spec.critMultiplier : 1));
        this.damageEnemy(bestEnemy, dmg, isCrit, hitX, hitY, hitZ);
      } else if (wallDist < 94) {
        this.spawnSparks(hitX, hitY, hitZ, spec.isLaser ? 8 : 3, spec.tracerColor);
      }
    }

    if (anyHit) {
      this.shotsHit++;
    }

    // Laser beam cylinder positioning
    if (spec.isLaser) {
      _v3.set(firstHitX - _v2.x, firstHitY - _v2.y, firstHitZ - _v2.z);
      const len = Math.max(0.2, _v3.length());
      this.laserBeamMesh.position.set(
        (_v2.x + firstHitX) * 0.5,
        (_v2.y + firstHitY) * 0.5,
        (_v2.z + firstHitZ) * 0.5,
      );
      this.laserBeamMesh.lookAt(firstHitX, firstHitY, firstHitZ);
      this.laserBeamMesh.scale.set(1, 1, len);
      this.laserBeamTimer = 0.12;
      this.laserBeamMesh.visible = true;
    }

    if (this.weaponAmmo[this.equippedWeapon] === 0) {
      this.triggerReload();
    }
  }

  private detonatePlasmaGrenade(
    bx: number,
    by: number,
    bz: number,
    radius: number,
    baseDamage: number,
    directEnemy: EnemyEntity | null,
  ): boolean {
    soundEngine.playExplosion();
    this.shakeIntensity = Math.min(0.32, this.shakeIntensity + 0.16);
    this.spawnSparks(bx, Math.max(0.2, by), bz, 22, 0xf43f5e);
    this.spawnSparks(bx, Math.max(0.35, by + 0.2), bz, 10, 0xfacc15);

    this.explosionRingMesh.position.set(bx, Math.max(0.08, by * 0.35), bz);
    this.explosionRingMesh.scale.set(0.6, 1, 0.6);
    this.explosionRingTimer = 0.26;
    this.explosionRingMesh.visible = true;

    let hitAny = false;
    const rSq = radius * radius;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.active) continue;
      const cy = e.kind === 'scout' ? 1.45 : e.height * 0.55;
      const dx = e.x - bx;
      const dy = cy - by;
      const dz = e.z - bz;
      const distSq = dx * dx + dy * dy + dz * dz;
      if (e === directEnemy || distSq <= rSq) {
        const dist = Math.sqrt(distSq);
        const falloff = e === directEnemy ? 1.0 : Math.max(0.45, 1 - (dist / radius) * 0.55);
        const dmg = Math.round(baseDamage * this.damageMult * falloff);
        this.damageEnemy(e, dmg, e === directEnemy, e.x, cy, e.z);
        hitAny = true;
      }
    }

    // Chain-detonate nearby explosive barrels
    if (this.builtZone) {
      const barrels = this.builtZone.barrels;
      for (let b = 0; b < barrels.length; b++) {
        const brl = barrels[b];
        if (!brl.active) continue;
        const dx = brl.x - bx;
        const dz = brl.z - bz;
        if (dx * dx + dz * dz <= rSq) {
          brl.active = false;
          brl.mesh.visible = false;
          this.detonatePlasmaGrenade(brl.x, 0.9, brl.z, 6.2, 175, null);
        }
      }
    }
    return hitAny;
  }

  private updateZoneMechanics(dt: number): void {
    if (!this.builtZone) return;
    if (this.zonePadBounceCooldown > 0) this.zonePadBounceCooldown -= dt;
    if (this.zoneTickSoundTimer > 0) this.zoneTickSoundTimer -= dt;
    if (this.zoneHazardSoundTimer > 0) this.zoneHazardSoundTimer -= dt;

    this.zoneEffectText = null;
    this.zoneEffectTone = null;
    this.zoneSpeedMult = 1.0;
    this.zoneIceSlide = false;

    const pads = this.builtZone.pads;
    for (let i = 0; i < pads.length; i++) {
      const pad = pads[i];
      const dx = this.playerX - pad.x;
      const dz = this.playerZ - pad.z;
      if (dx * dx + dz * dz <= pad.radius * pad.radius) {
        if ((pad.kind === 'boost' || pad.kind === 'geyser') && this.playerY <= 2.35) {
          if (this.zonePadBounceCooldown <= 0) {
            this.playerVy = 15.2;
            this.grounded = false;
            this.zonePadBounceCooldown = 0.65;
            soundEngine.playBoostPad();
          }
          this.zoneEffectText = pad.kind === 'boost' ? 'KIBER-TRAMPLIN!' : 'TERMAL GEYZER!';
          this.zoneEffectTone = 'boost';
        } else if (pad.kind === 'slick' && this.grounded) {
          this.zoneSpeedMult = 1.38;
          this.zoneIceSlide = true;
          this.zoneEffectText = 'MUZ TEZLIGI +38%';
          this.zoneEffectTone = 'buff';
        } else if (pad.kind === 'cryo') {
          this.shield = Math.min(this.maxShield, this.shield + 24 * dt);
          this.zoneEffectText = 'KRIO-QALQON +24/s';
          this.zoneEffectTone = 'buff';
          if (this.shield < this.maxShield && this.zoneTickSoundTimer <= 0) {
            soundEngine.playHealTick();
            this.zoneTickSoundTimer = 0.9;
          }
        } else if (pad.kind === 'heal') {
          this.hp = Math.min(this.maxHp, this.hp + 12 * dt);
          this.zoneEffectText = 'BIO-SHIFO +12/s';
          this.zoneEffectTone = 'buff';
          if (this.hp < this.maxHp && this.zoneTickSoundTimer <= 0) {
            soundEngine.playHealTick();
            this.zoneTickSoundTimer = 0.9;
          }
        } else if (pad.kind === 'lava' && this.playerY <= 2.05) {
          this.zoneEffectText = 'MAGMA XAVFI!';
          this.zoneEffectTone = 'hazard';
          this.damageFlashAlpha = Math.max(this.damageFlashAlpha, 0.36);
          const burn = 14 * dt;
          if (this.shield > 0) {
            const abs = Math.min(this.shield, burn);
            this.shield -= abs;
            this.hp = Math.max(0, this.hp - (burn - abs));
          } else {
            this.hp = Math.max(0, this.hp - burn);
          }
          if (this.zoneHazardSoundTimer <= 0) {
            soundEngine.playPlayerHit();
            this.zoneHazardSoundTimer = 0.65;
          }
          if (this.hp <= 0) {
            this.applyPlayerDamage(1);
          }
        }
      }
    }
  }

  private damageEnemy(
    enemy: EnemyEntity,
    dmg: number,
    isCrit: boolean,
    hx: number,
    hy: number,
    hz: number,
  ): void {
    if (!enemy.active) return;
    enemy.hp -= dmg;
    enemy.hitFlashTimer = 0.08;
    this.hitMarkerAlpha = 1.0;
    this.hitMarkerCritical = isCrit;

    soundEngine.playHit(isCrit);
    haptics.hit(isCrit);
    this.spawnSparks(hx, hy, hz, isCrit ? 9 : 5, isCrit ? 0xfacc15 : 0xf97316);

    if (enemy.hp <= 0) {
      enemy.active = false;
      const isBoss = enemy.kind === 'boss';
      const diff = getZoneDifficulty(this.currentZoneId);
      soundEngine.playEnemyKill(isBoss);
      haptics.kill(isBoss);
      this.kills++;
      const baseScore =
        enemy.kind === 'boss'
          ? 550
          : enemy.kind === 'heavy'
            ? 230
            : enemy.kind === 'sniper'
              ? 190
              : enemy.kind === 'breacher'
                ? 175
                : enemy.kind === 'striker'
                  ? 160
                  : 100;
      this.score += Math.round(baseScore * diff.rewardMult);
      this.hitstopTimer = isBoss ? 0.055 : 0.025;
      if (isBoss) this.shakeIntensity = 0.24;

      // Direct kill coin reward + 3D coin drops scaled by zone reward multiplier
      const baseDirectCoins =
        enemy.kind === 'boss'
          ? 50
          : enemy.kind === 'heavy'
            ? 18
            : enemy.kind === 'sniper'
              ? 15
              : enemy.kind === 'breacher'
                ? 14
                : enemy.kind === 'striker'
                  ? 12
                  : 8;
      this.awardCoins(Math.round(baseDirectCoins * diff.rewardMult));
      const coinDropValue = Math.round((isBoss ? 20 : 10) * diff.rewardMult);
      this.spawnCoinBurst(enemy.x, enemy.z, isBoss ? 6 : 1, coinDropValue);

      this.spawnSparks(enemy.x, 1.4, enemy.z, isBoss ? 28 : 14, isBoss ? 0xef4444 : 0x38bdf8);
      if (isBoss || Math.random() < 0.3) {
        this.spawnPickup(enemy.x, enemy.z);
      }

      // Drop armed robot's weapon for manual pickup
      const loadout = ENEMY_LOADOUTS[enemy.kind];
      if (loadout.dropsWeapon) {
        this.spawnWeaponDrop(enemy.x, enemy.z, loadout.weapon);
      }

      this.scene.remove(enemy.rig.root);
      enemy.rig.dispose();
    }
  }

  private awardCoins(amount: number): void {
    if (amount <= 0) return;
    this.sessionCoins += amount;
    this.onCoinsEarned(amount);
  }

  private updateEnemies(dt: number): void {
    if (!this.builtZone) return;
    const colliders = this.builtZone.colliders;
    const limit = this.builtZone.arenaHalfSize - 1.2;

    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.active) continue;

      if (e.hitFlashTimer > 0) {
        e.hitFlashTimer -= dt;
        const flashOn = e.hitFlashTimer > 0;
        for (const mat of e.rig.hitFlashMaterials) {
          mat.emissive.setHex(flashOn ? 0xffffff : 0x000000);
          mat.emissiveIntensity = flashOn ? 0.65 : 0;
        }
      }

      const toPx = this.playerX - e.x;
      const toPz = this.playerZ - e.z;
      const dist = Math.max(0.01, Math.hypot(toPx, toPz));
      const dirX = toPx / dist;
      const dirZ = toPz / dist;

      e.rig.root.rotation.y = Math.atan2(dirX, dirZ);

      e.hoverPhase += dt * (e.kind === 'scout' ? 4.5 : 6.5);
      if (e.kind === 'scout') {
        e.rig.bodyGroup.position.y = Math.sin(e.hoverPhase) * 0.16;
      } else {
        e.rig.bodyGroup.position.y = Math.abs(Math.sin(e.hoverPhase)) * 0.06;
      }

      e.strafeTimer -= dt;
      if (e.strafeTimer <= 0) {
        e.strafeDir *= -1;
        e.strafeTimer = 1.4 + Math.random() * 1.8;
      }

      let moveForward = 0;
      if (dist > e.preferredDist + 2.5) moveForward = 1;
      else if (dist < e.preferredDist - 2.5) moveForward = -0.6;

      const strafeX = -dirZ * e.strafeDir * 0.75;
      const strafeZ = dirX * e.strafeDir * 0.75;

      let vx = (dirX * moveForward + strafeX) * e.speed;
      let vz = (dirZ * moveForward + strafeZ) * e.speed;

      for (let j = 0; j < this.enemies.length; j++) {
        if (i === j || !this.enemies[j].active) continue;
        const o = this.enemies[j];
        const sx = e.x - o.x;
        const sz = e.z - o.z;
        const sDistSq = sx * sx + sz * sz;
        const minSep = e.radius + o.radius + 0.8;
        if (sDistSq > 0.001 && sDistSq < minSep * minSep) {
          const sDist = Math.sqrt(sDistSq);
          const push = ((minSep - sDist) / minSep) * 5.0;
          vx += (sx / sDist) * push;
          vz += (sz / sDist) * push;
        }
      }

      const prevX = e.x;
      const prevZ = e.z;

      let nx = THREE.MathUtils.clamp(e.x + vx * dt, -limit, limit);
      for (let c = 0; c < colliders.length; c++) {
        const b = colliders[c];
        if (
          nx + e.radius > b.minX &&
          nx - e.radius < b.maxX &&
          e.z + e.radius > b.minZ &&
          e.z - e.radius < b.maxZ
        ) {
          if (vx > 0) nx = b.minX - e.radius;
          else if (vx < 0) nx = b.maxX + e.radius;
          e.strafeDir *= -1;
        }
      }
      e.x = nx;

      let nz = THREE.MathUtils.clamp(e.z + vz * dt, -limit, limit);
      for (let c = 0; c < colliders.length; c++) {
        const b = colliders[c];
        if (
          e.x + e.radius > b.minX &&
          e.x - e.radius < b.maxX &&
          nz + e.radius > b.minZ &&
          nz - e.radius < b.maxZ
        ) {
          if (vz > 0) nz = b.minZ - e.radius;
          else if (vz < 0) nz = b.maxZ + e.radius;
        }
      }
      e.z = nz;
      e.rig.root.position.set(e.x, 0, e.z);

      // Articulated bipedal leg stride & recoil animation
      const actualSpeed = Math.hypot(e.x - prevX, e.z - prevZ) / Math.max(dt, 0.001);
      if (e.rig.leftLeg && e.rig.rightLeg) {
        const legAmp = Math.min(0.65, actualSpeed * 0.11);
        const swing = Math.sin(e.hoverPhase * 1.3) * legAmp;
        e.rig.leftLeg.rotation.x = swing;
        e.rig.rightLeg.rotation.x = -swing;
      }
      if (e.armRecoilTimer > 0) {
        e.armRecoilTimer = Math.max(0, e.armRecoilTimer - dt);
      }
      if (e.rig.weaponArm) {
        const kick = e.armRecoilTimer > 0 ? Math.sin((e.armRecoilTimer / 0.16) * Math.PI) : 0;
        e.rig.weaponArm.rotation.x = -kick * 0.28;
        e.rig.weaponArm.position.z = 0.06 - kick * 0.09;
      }
      if (e.rig.spinBarrel) {
        const barrelSpin = e.telegraphTimer > 0 || e.burstRemaining > 0 ? 18 : 2.5;
        e.rig.spinBarrel.rotation.z += barrelSpin * dt;
      }

      const eyeY = e.kind === 'boss' ? 2.1 : e.kind === 'heavy' ? 1.75 : 1.45;
      const toPlayerY = this.playerY - 0.15 - eyeY;
      const totalLen = Math.hypot(toPx, toPlayerY, toPz);
      const wallHit = raycastColliders(
        e.x,
        eyeY,
        e.z,
        toPx / totalLen,
        toPlayerY / totalLen,
        toPz / totalLen,
        totalLen,
        colliders,
      );
      const hasLos = wallHit >= totalLen - 0.4;

      const diff = getZoneDifficulty(this.currentZoneId);
      if (e.kind === 'boss') {
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          if (e.rig.telegraphRing) {
            e.rig.telegraphRing.visible = true;
            const pulse = 1 + Math.sin((0.65 - e.telegraphTimer) * 18) * 0.25;
            e.rig.telegraphRing.scale.set(pulse, pulse, 1);
          }
          if (e.telegraphTimer <= 0) {
            if (e.rig.telegraphRing) e.rig.telegraphRing.visible = false;
            this.fireEnemyVolley(e, eyeY);
            e.fireTimer = 2.0 * diff.enemyFireRateMult;
          }
        } else {
          e.fireTimer -= dt;
          if (e.fireTimer <= 0 && hasLos) {
            e.telegraphTimer = Math.max(0.45, 0.65 * diff.enemyFireRateMult);
          }
        }
      } else if (e.kind === 'sniper') {
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          if (e.rig.laserSight) {
            e.rig.laserSight.visible = hasLos;
            if (hasLos) {
              const beamDist = Math.max(1, totalLen - 0.5);
              e.rig.laserSight.position.set(0, 0, beamDist * 0.5 + 0.45);
              e.rig.laserSight.scale.set(1, 1, beamDist);
            }
          }
          if (e.telegraphTimer <= 0) {
            if (e.rig.laserSight) e.rig.laserSight.visible = false;
            if (hasLos) this.fireEnemyVolley(e, eyeY);
            e.fireTimer = (2.15 + Math.random() * 0.55) * diff.enemyFireRateMult;
          }
        } else {
          if (e.rig.laserSight) e.rig.laserSight.visible = false;
          e.fireTimer -= dt;
          if (e.fireTimer <= 0 && hasLos && dist < 44) {
            e.telegraphTimer = Math.max(0.55, 0.85 * diff.enemyFireRateMult);
          }
        }
      } else if (e.kind === 'heavy') {
        if (e.burstRemaining > 0) {
          e.fireTimer -= dt;
          if (e.fireTimer <= 0) {
            if (hasLos) this.fireEnemyVolley(e, eyeY);
            e.burstRemaining--;
            e.fireTimer = e.burstRemaining > 0 ? 0.16 : 2.1 * diff.enemyFireRateMult;
          }
        } else {
          e.fireTimer -= dt;
          if (e.fireTimer <= 0 && hasLos && dist < 34) {
            e.burstRemaining = 3;
            e.fireTimer = 0.05;
          }
        }
      } else {
        e.fireTimer -= dt;
        const maxRange = e.kind === 'breacher' ? 18 : 34;
        if (e.fireTimer <= 0 && hasLos && dist < maxRange) {
          this.fireEnemyVolley(e, eyeY);
          const baseCooldown =
            e.kind === 'breacher'
              ? 1.55 + Math.random() * 0.45
              : e.kind === 'striker'
                ? 1.45 + Math.random() * 0.5
                : 1.8 + Math.random() * 0.7;
          e.fireTimer = baseCooldown * diff.enemyFireRateMult;
        }
      }
    }
  }

  private fireEnemyVolley(e: EnemyEntity, eyeY: number): void {
    const diff = getZoneDifficulty(this.currentZoneId);
    const dx = this.playerX - e.x;
    const dy = this.playerY - 0.18 - eyeY;
    const dz = this.playerZ - e.z;
    const len = Math.max(0.01, Math.hypot(dx, dy, dz));
    e.armRecoilTimer = 0.16;

    const baseSpeed =
      e.kind === 'sniper'
        ? 38
        : e.kind === 'boss'
          ? 25
          : e.kind === 'heavy'
            ? 24
            : e.kind === 'striker'
              ? 23
              : e.kind === 'breacher'
                ? 21
                : 20;
    const speed = baseSpeed * diff.enemyProjectileSpeedMult;

    const baseDmg =
      e.kind === 'sniper'
        ? 22
        : e.kind === 'boss'
          ? 16
          : e.kind === 'striker'
            ? 12
            : e.kind === 'heavy'
              ? 9
              : e.kind === 'breacher'
                ? 6
                : 8;
    const dmg = Math.round(baseDmg * diff.enemyDamageMult);

    const offsets =
      e.kind === 'boss'
        ? [-0.14, 0, 0.14]
        : e.kind === 'breacher'
          ? [-0.16, -0.05, 0.05, 0.16]
          : e.kind === 'heavy'
            ? [(Math.random() - 0.5) * 0.09]
            : [0];

    const boltColor =
      e.kind === 'sniper'
        ? 0x34d399
        : e.kind === 'heavy'
          ? 0xfacc15
          : e.kind === 'breacher'
            ? 0xf97316
            : 0xef4444;
    const boltScale =
      e.kind === 'boss' ? 1.65 : e.kind === 'sniper' ? 1.35 : e.kind === 'breacher' ? 0.85 : 1.1;

    for (const ang of offsets) {
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const vx = ((dx / len) * cosA - (dz / len) * sinA) * speed;
      const vz = ((dx / len) * sinA + (dz / len) * cosA) * speed;
      const vy = (dy / len) * speed + (e.kind === 'breacher' ? (Math.random() - 0.5) * 1.4 : 0);
      this.spawnBolt(false, e.x, eyeY, e.z, vx, vy, vz, 2.5, dmg, boltScale, boltColor);
    }
  }

  private spawnBolt(
    fromPlayer: boolean,
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    life: number,
    damage: number,
    scale: number,
    colorHex: number,
  ): void {
    for (let i = 0; i < MAX_BOLTS; i++) {
      const b = this.bolts[i];
      if (!b.active) {
        b.active = true;
        b.fromPlayer = fromPlayer;
        b.x = x;
        b.y = y;
        b.z = z;
        b.vx = vx;
        b.vy = vy;
        b.vz = vz;
        b.life = life;
        b.damage = damage;
        b.scale = scale;

        _color.setHex(colorHex);
        this.boltMesh.setColorAt(i, _color);
        if (this.boltMesh.instanceColor) this.boltMesh.instanceColor.needsUpdate = true;
        return;
      }
    }
  }

  private updateBolts(dt: number): void {
    if (!this.builtZone) return;
    const colliders = this.builtZone.colliders;
    let dirty = false;

    for (let i = 0; i < MAX_BOLTS; i++) {
      const b = this.bolts[i];
      if (!b.active) continue;
      dirty = true;

      b.life -= dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;

      if (b.life <= 0 || b.y < 0.05) {
        b.active = false;
        this.boltMesh.setMatrixAt(i, _zeroMatrix);
        continue;
      }

      if (!b.fromPlayer) {
        let hitWall = false;
        for (let c = 0; c < colliders.length; c++) {
          const box = colliders[c];
          if (
            b.x >= box.minX &&
            b.x <= box.maxX &&
            b.y >= box.minY &&
            b.y <= box.maxY &&
            b.z >= box.minZ &&
            b.z <= box.maxZ
          ) {
            hitWall = true;
            break;
          }
        }
        if (hitWall) {
          b.active = false;
          this.boltMesh.setMatrixAt(i, _zeroMatrix);
          this.spawnSparks(b.x, b.y, b.z, 3, 0xef4444);
          continue;
        }

        const dx = b.x - this.playerX;
        const dy = b.y - (this.playerY - 0.35);
        const dz = b.z - this.playerZ;
        if (dx * dx + dy * dy * 0.4 + dz * dz < 0.58 * 0.58) {
          b.active = false;
          this.boltMesh.setMatrixAt(i, _zeroMatrix);
          this.applyPlayerDamage(b.damage);
          continue;
        }
      }

      _dummy.position.set(b.x, b.y, b.z);
      _dummy.lookAt(b.x + b.vx, b.y + b.vy, b.z + b.vz);
      _dummy.scale.set(b.scale, b.scale, b.scale);
      _dummy.updateMatrix();
      this.boltMesh.setMatrixAt(i, _dummy.matrix);
    }

    if (dirty) {
      this.boltMesh.instanceMatrix.needsUpdate = true;
    }
  }

  private applyPlayerDamage(amount: number): void {
    if (this.phase !== 'playing' || this.dashTimer > 0) return;
    this.shieldRegenDelay = 3.2;
    this.damageFlashAlpha = 0.85;
    this.shakeIntensity = Math.min(0.28, this.shakeIntensity + 0.14);
    soundEngine.playPlayerHit();
    haptics.damage();

    let remaining = amount;
    if (this.shield > 0) {
      const absorbed = Math.min(this.shield, remaining);
      this.shield -= absorbed;
      remaining -= absorbed;
    }
    this.hp = Math.max(0, this.hp - remaining);

    if (this.hp <= 0) {
      this.phase = 'gameover';
      if (this.weapon) this.weapon.root.visible = false;
      const accuracy = this.shotsFired > 0 ? Math.round((this.shotsHit / this.shotsFired) * 100) : 0;
      this.emitHud(true);
      this.onGameOver({
        score: this.score,
        wave: this.wave,
        kills: this.kills,
        accuracy,
        coinsEarned: this.sessionCoins,
        zone: this.currentZoneId,
      });
    }
  }

  private spawnSparks(
    x: number,
    y: number,
    z: number,
    count: number,
    colorHex: number,
    upwardBias = 1.5,
    gravity = 18,
  ): void {
    const cap = Math.min(MAX_SPARKS, this.quality.maxParticles);
    let spawned = 0;
    _color.setHex(colorHex);

    for (let i = 0; i < cap && spawned < count; i++) {
      const s = this.sparks[i];
      if (!s.active) {
        s.active = true;
        s.x = x;
        s.y = y;
        s.z = z;
        s.vx = (Math.random() - 0.5) * (gravity < 5 ? 1.4 : 9);
        s.vy = upwardBias + Math.random() * (gravity < 5 ? 1.5 : 5.5);
        s.vz = (Math.random() - 0.5) * (gravity < 5 ? 1.4 : 9);
        s.maxLife = (gravity < 5 ? 0.35 : 0.25) + Math.random() * 0.25;
        s.life = s.maxLife;
        s.colorHex = colorHex;
        s.gravity = gravity;
        this.sparkMesh.setColorAt(i, _color);
        spawned++;
      }
    }
    if (spawned > 0 && this.sparkMesh.instanceColor) {
      this.sparkMesh.instanceColor.needsUpdate = true;
    }
  }

  private spawnBarrelSmoke(x: number, y: number, z: number): void {
    if (this.quality.maxParticles < 45) return;
    this.spawnSparks(x, y, z, 2, 0x94a3b8, 0.7, -1.2);
  }

  private spawnShellCasing(weaponId: WeaponId): void {
    for (let i = 0; i < MAX_CASINGS; i++) {
      const c = this.casings[i];
      if (!c.active) {
        c.active = true;
        c.bounced = false;
        c.life = 2.2;
        _v3.set(0.28, -0.18, -0.42).applyQuaternion(this.camera.quaternion).add(this.camera.position);
        c.x = _v3.x;
        c.y = _v3.y;
        c.z = _v3.z;

        const rightVecX = Math.cos(this.yaw);
        const rightVecZ = -Math.sin(this.yaw);
        const ejectSpeed = weaponId === 'minigun' ? 3.8 : 2.6 + Math.random() * 1.1;
        c.vx = this.playerVx * 0.4 + rightVecX * ejectSpeed + (Math.random() - 0.5) * 0.8;
        c.vy = 2.3 + Math.random() * 1.1;
        c.vz = this.playerVz * 0.4 + rightVecZ * ejectSpeed + (Math.random() - 0.5) * 0.8;
        c.rx = Math.random() * Math.PI;
        c.ry = Math.random() * Math.PI;
        c.rz = Math.PI * 0.5;
        c.vrx = (Math.random() - 0.5) * 24;
        c.vry = (Math.random() - 0.5) * 24;

        _color.setHex(
          weaponId === 'shotgun' ? 0xef4444 : weaponId === 'sniper' ? 0xd97706 : 0xfbbf24,
        );
        this.casingMesh.setColorAt(i, _color);
        if (this.casingMesh.instanceColor) this.casingMesh.instanceColor.needsUpdate = true;
        return;
      }
    }
  }

  private updateCasings(dt: number): void {
    let dirty = false;
    for (let i = 0; i < MAX_CASINGS; i++) {
      const c = this.casings[i];
      if (!c.active) continue;
      dirty = true;

      c.life -= dt;
      if (c.life <= 0) {
        c.active = false;
        this.casingMesh.setMatrixAt(i, _zeroMatrix);
        continue;
      }

      if (c.y > 0.035 || c.vy > 0) {
        c.vy -= 16.5 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.z += c.vz * dt;
        c.rx += c.vrx * dt;
        c.ry += c.vry * dt;

        if (c.y <= 0.035) {
          c.y = 0.035;
          if (!c.bounced) {
            c.bounced = true;
            c.vy = Math.abs(c.vy) * 0.34;
            c.vx *= 0.45;
            c.vz *= 0.45;
            c.vrx *= 0.35;
            c.vry *= 0.35;
            if (this.casingSoundCooldown <= 0) {
              soundEngine.playShellCasing();
              this.casingSoundCooldown = 0.075;
            }
          } else {
            c.vy = 0;
            c.vx *= 0.2;
            c.vz *= 0.2;
            c.vrx = 0;
            c.vry = 0;
          }
        }
      }

      const scale = c.life < 0.35 ? Math.max(0.05, c.life / 0.35) : 1;
      _dummy.position.set(c.x, c.y, c.z);
      _dummy.rotation.set(c.rx, c.ry, c.rz);
      _dummy.scale.setScalar(scale);
      _dummy.updateMatrix();
      this.casingMesh.setMatrixAt(i, _dummy.matrix);
    }
    if (dirty) {
      this.casingMesh.instanceMatrix.needsUpdate = true;
    }
  }

  private updateSparks(dt: number): void {
    let dirty = false;
    for (let i = 0; i < MAX_SPARKS; i++) {
      const s = this.sparks[i];
      if (!s.active) continue;
      dirty = true;

      s.life -= dt;
      s.vy -= (s.gravity ?? 18) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;

      if (s.life <= 0 || s.y < 0.02) {
        s.active = false;
        this.sparkMesh.setMatrixAt(i, _zeroMatrix);
        continue;
      }

      const scale = Math.max(0.1, s.life / s.maxLife);
      _dummy.position.set(s.x, s.y, s.z);
      _dummy.rotation.set(s.life * 8, s.life * 6, 0);
      _dummy.scale.setScalar(scale);
      _dummy.updateMatrix();
      this.sparkMesh.setMatrixAt(i, _dummy.matrix);
    }
    if (dirty) {
      this.sparkMesh.instanceMatrix.needsUpdate = true;
    }
  }

  private spawnPickup(x: number, z: number): void {
    for (const p of this.pickups) {
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.z = z;
        p.life = 14;
        p.mesh.position.set(x, 0.85, z);
        p.mesh.visible = true;
        return;
      }
    }
  }

  private updatePickups(dt: number): void {
    for (const p of this.pickups) {
      if (!p.active) continue;
      p.life -= dt;
      p.phase += dt * 3;
      p.mesh.rotation.y += dt * 2.4;
      p.mesh.position.y = 0.85 + Math.sin(p.phase) * 0.16;

      if (p.life <= 0) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }

      const dx = p.x - this.playerX;
      const dz = p.z - this.playerZ;
      if (dx * dx + dz * dz < 1.8 * 1.8) {
        p.active = false;
        p.mesh.visible = false;
        this.hp = Math.min(this.maxHp, this.hp + 25);
        this.shield = Math.min(this.maxShield, this.shield + 20);
        soundEngine.playPickup();
      }
    }
  }

  private spawnWeaponDrop(x: number, z: number, weaponId: WeaponId): void {
    // Evict oldest drop if capped
    if (this.weaponDrops.length >= MAX_WEAPON_DROPS) {
      const oldest = this.weaponDrops.shift();
      if (oldest) {
        this.scene.remove(oldest.visual.root);
        oldest.visual.dispose();
      }
    }
    const accentHex = this.builtZone?.accentHex ?? '#38bdf8';
    const visual = buildDroppedWeaponVisual(weaponId, accentHex);
    visual.root.position.set(x, 0, z);
    this.scene.add(visual.root);
    this.weaponDrops.push({
      active: true,
      weaponId,
      visual,
      x,
      z,
      life: 26,
      phase: Math.random() * Math.PI * 2,
    });
  }

  private updateWeaponDrops(dt: number): void {
    let nearest: WeaponDropEntity | null = null;
    let nearestDistSq = 2.6 * 2.6;

    for (let i = this.weaponDrops.length - 1; i >= 0; i--) {
      const d = this.weaponDrops[i];
      if (!d.active) continue;
      d.life -= dt;
      d.phase += dt * 2.4;

      if (d.life <= 0) {
        this.scene.remove(d.visual.root);
        d.visual.dispose();
        this.weaponDrops.splice(i, 1);
        continue;
      }

      d.visual.weaponGroup.rotation.y += dt * 1.65;
      d.visual.weaponGroup.position.y = 0.56 + Math.sin(d.phase) * 0.1;
      const ringPulse = 1 + Math.sin(d.phase * 1.5) * 0.12;
      d.visual.ringMesh.scale.setScalar(ringPulse);

      const dx = d.x - this.playerX;
      const dz = d.z - this.playerZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < nearestDistSq) {
        nearestDistSq = distSq;
        nearest = d;
      }
    }

    this.closestDrop = nearest;

    if (this.input.justPickedUp) {
      this.input.justPickedUp = false;
      if (nearest) {
        const wId = nearest.weaponId;
        const alreadyCarried = this.runWeapons.includes(wId);
        if (!alreadyCarried) {
          this.runWeapons.push(wId);
        } else {
          this.awardCoins(5);
        }
        this.weaponAmmo[wId] = WEAPONS[wId].magSize;

        // Remove picked drop from scene
        const idx = this.weaponDrops.indexOf(nearest);
        if (idx >= 0) this.weaponDrops.splice(idx, 1);
        this.scene.remove(nearest.visual.root);
        nearest.visual.dispose();
        this.closestDrop = null;

        soundEngine.playWeaponPickup();
        haptics.pickup();
        this.switchWeapon(wId, false);
        if (this.waveBannerAlpha <= 0.1) {
          this.waveBannerText = alreadyCarried
            ? `${WEAPONS[wId].shortName} TO'LDIRILDI · +5 KOIN`
            : `YANGI QUROL: ${WEAPONS[wId].shortName.toUpperCase()}`;
          this.waveBannerAlpha = 0.72;
        }
        this.emitHud(true);
      }
    }
  }

  private spawnCoinBurst(x: number, z: number, count: number, valueEach: number): void {
    let spawned = 0;
    for (const c of this.coins) {
      if (!c.active && spawned < count) {
        c.active = true;
        c.x = x;
        c.y = 1.1;
        c.z = z;
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.0 + Math.random() * 2.5;
        c.vx = Math.cos(ang) * spd;
        c.vy = 4.2 + Math.random() * 2.0;
        c.vz = Math.sin(ang) * spd;
        c.value = valueEach;
        c.life = 18;
        c.mesh.position.set(c.x, c.y, c.z);
        c.mesh.visible = true;
        spawned++;
      }
    }
  }

  private updateCoins(dt: number): void {
    for (const c of this.coins) {
      if (!c.active) continue;
      c.life -= dt;
      c.spin += dt * 4.5;

      if (c.life <= 0) {
        c.active = false;
        c.mesh.visible = false;
        continue;
      }

      // Gravity bounce onto arena floor
      if (c.y > 0.65 || c.vy > 0) {
        c.vy -= 16 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.z += c.vz * dt;
        if (c.y <= 0.65) {
          c.y = 0.65;
          c.vy = 0;
          c.vx *= 0.25;
          c.vz *= 0.25;
        }
      }

      // Magnet pull toward player within 5.5m
      const dx = this.playerX - c.x;
      const dz = this.playerZ - c.z;
      const distSq = dx * dx + dz * dz;
      if (distSq < 5.5 * 5.5 && distSq > 0.01) {
        const dist = Math.sqrt(distSq);
        const pull = 12 * dt;
        c.x += (dx / dist) * pull;
        c.z += (dz / dist) * pull;
      }

      if (distSq < 1.55 * 1.55) {
        c.active = false;
        c.mesh.visible = false;
        this.awardCoins(c.value);
        soundEngine.playCoin();
        continue;
      }

      c.mesh.position.set(c.x, c.y + Math.sin(c.spin) * 0.12, c.z);
      c.mesh.rotation.y = c.spin;
      void _up;
    }
  }

  private emitHud(_force: boolean): void {
    let alive = 0;
    let activeBoss: EnemyEntity | null = null;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.active) {
        alive++;
        if (e.kind === 'boss') activeBoss = e;
      }
    }

    const spec = WEAPONS[this.equippedWeapon];
    const reloadDur = spec.reloadTime * this.reloadMult;
    const diff = getZoneDifficulty(this.currentZoneId);

    this.onHudUpdate({
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      shield: Math.round(this.shield),
      maxShield: this.maxShield,
      ammo: this.weaponAmmo[this.equippedWeapon],
      maxAmmo: spec.magSize,
      reloading: this.reloading,
      reloadProgress: this.reloading ? Math.min(1, this.reloadTimer / reloadDur) : 0,
      dashReady: this.dashCooldown <= 0,
      dashCooldownRatio: 1 - this.dashCooldown / this.dashMaxCooldown,
      wave: this.wave,
      enemiesRemaining: alive,
      score: this.score,
      sessionCoins: this.sessionCoins,
      totalCoins: this.economy.coins,
      equippedWeapon: this.equippedWeapon,
      unlockedWeapons: [...this.runWeapons],
      scoped:
        this.phase === 'playing' &&
        this.equippedWeapon === 'sniper' &&
        this.input.scoped &&
        !this.reloading,
      kills: this.kills,
      accuracy: this.shotsFired > 0 ? Math.round((this.shotsHit / this.shotsFired) * 100) : 100,
      fps: this.currentFps,
      hitMarkerAlpha: this.hitMarkerAlpha,
      hitMarkerCritical: this.hitMarkerCritical,
      damageFlashAlpha: this.damageFlashAlpha,
      waveBannerText: this.waveBannerText,
      waveBannerAlpha: this.waveBannerAlpha,
      zoneEffectText: this.zoneEffectText,
      zoneEffectTone: this.zoneEffectTone,
      zoneId: this.currentZoneId,
      zoneDifficultyLabel: diff.difficultyLabel,
      zoneRewardMult: diff.rewardMult,
      nearbyDrop: this.closestDrop
        ? {
            weaponId: this.closestDrop.weaponId,
            weaponName: WEAPONS[this.closestDrop.weaponId].name,
            alreadyCarried: this.runWeapons.includes(this.closestDrop.weaponId),
          }
        : null,
      boss: activeBoss
        ? {
            active: true,
            name: "OG'IR JUGGERNAUT",
            hp: Math.max(0, Math.round(activeBoss.hp)),
            maxHp: activeBoss.maxHp,
            telegraphing: activeBoss.telegraphTimer > 0,
          }
        : { active: false, name: '', hp: 0, maxHp: 1, telegraphing: false },
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.clearEntities();
    this.weapon?.dispose();
    this.builtZone?.dispose();
    this.boltMesh.geometry.dispose();
    (this.boltMesh.material as THREE.Material).dispose();
    this.sparkMesh.geometry.dispose();
    (this.sparkMesh.material as THREE.Material).dispose();
    this.casingMesh.geometry.dispose();
    (this.casingMesh.material as THREE.Material).dispose();
    this.laserBeamMesh.geometry.dispose();
    this.laserBeamMat.dispose();
    this.explosionRingMesh.geometry.dispose();
    this.explosionRingMat.dispose();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
