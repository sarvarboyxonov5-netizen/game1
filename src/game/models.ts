import * as THREE from 'three';
import { ENEMY_LOADOUTS, EnemyKind, getWeaponSkinSpec, WeaponId, WeaponSkinId } from './types';
import { getContactShadowTexture, getWeaponSkinTexture } from './textures';

export interface WeaponRig {
  root: THREE.Group;
  muzzleFlash: THREE.Group;
  coreMesh: THREE.Mesh;
  spinGroup?: THREE.Group;
  dispose: () => void;
}

export interface EnemyVisualRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg?: THREE.Group;
  rightLeg?: THREE.Group;
  weaponArm?: THREE.Group;
  headGroup?: THREE.Group;
  laserSight?: THREE.Mesh;
  spinBarrel?: THREE.Group;
  opticMat: THREE.MeshStandardMaterial;
  telegraphRing?: THREE.Mesh;
  hitFlashMaterials: THREE.MeshStandardMaterial[];
  dispose: () => void;
}

export interface DroppedWeaponVisual {
  root: THREE.Group;
  weaponGroup: THREE.Group;
  ringMesh: THREE.Mesh;
  dispose: () => void;
}

const shared = {
  box: new THREE.BoxGeometry(1, 1, 1),
  octa: new THREE.OctahedronGeometry(0.45, 0),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
  cone: new THREE.ConeGeometry(0.5, 1, 10),
  torus: new THREE.TorusGeometry(0.65, 0.08, 8, 20),
  plane: new THREE.PlaneGeometry(1, 1),
  laser: new THREE.CylinderGeometry(0.015, 0.015, 1, 6, 1, true),
};
shared.laser.rotateX(Math.PI / 2);

export function buildWeaponViewModel(
  weaponId: WeaponId,
  accentHex: string,
  skinId: WeaponSkinId = 'default',
): WeaponRig {
  const root = new THREE.Group();
  const skin = getWeaponSkinSpec(skinId);
  const skinTex = getWeaponSkinTexture(skin.id);

  const gunMetalMat = new THREE.MeshPhysicalMaterial({
    color: skin.id === 'default' ? 0xffffff : 0xf8fafc,
    map: skinTex,
    metalness: skin.metalness,
    roughness: skin.roughness,
    clearcoat: skin.clearcoat,
    clearcoatRoughness: skin.clearcoatRoughness,
    envMapIntensity: 1.55,
  });
  const polymerMat = new THREE.MeshPhysicalMaterial({
    color: skin.secondaryHex,
    metalness: skin.id === 'chrome_specter' || skin.id === 'gold_alloy' ? 0.72 : 0.25,
    roughness: skin.id === 'chrome_specter' ? 0.16 : 0.56,
    clearcoat: skin.clearcoat * 0.65,
    clearcoatRoughness: skin.clearcoatRoughness,
    envMapIntensity: 1.15,
  });
  const barrelMat = new THREE.MeshPhysicalMaterial({
    color: skin.id === 'gold_alloy' ? 0xfef08a : 0xcbd5e1,
    metalness: 0.96,
    roughness: 0.11,
    clearcoat: 0.75,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.65,
  });
  const accentColor =
    skin.id !== 'default'
      ? skin.accentHex
      : weaponId === 'laser'
        ? '#a855f7'
        : weaponId === 'shotgun'
          ? '#f97316'
          : weaponId === 'sniper'
            ? '#34d399'
            : weaponId === 'minigun'
              ? '#facc15'
              : weaponId === 'launcher'
                ? '#f43f5e'
                : accentHex;

  const coreMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: skin.emissiveIntensity,
    metalness: 0.18,
    roughness: 0.15,
  });

  let coreMesh: THREE.Mesh;
  let spinGroup: THREE.Group | undefined;
  let muzzleZ = -0.78;
  let muzzleY = 0.02;

  if (weaponId === 'pistol') {
    const slide = new THREE.Mesh(shared.box, gunMetalMat);
    slide.scale.set(0.068, 0.072, 0.34);
    slide.position.set(0, 0.02, -0.18);
    root.add(slide);

    const frame = new THREE.Mesh(shared.box, polymerMat);
    frame.scale.set(0.062, 0.048, 0.3);
    frame.position.set(0, -0.025, -0.16);
    root.add(frame);

    const grip = new THREE.Mesh(shared.box, polymerMat);
    grip.scale.set(0.056, 0.14, 0.075);
    grip.rotation.x = -0.28;
    grip.position.set(0, -0.1, -0.04);
    root.add(grip);

    const barrel = new THREE.Mesh(shared.cyl, barrelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.scale.set(0.026, 0.1, 0.026);
    barrel.position.set(0, 0.02, -0.37);
    root.add(barrel);

    coreMesh = new THREE.Mesh(shared.box, coreMat);
    coreMesh.scale.set(0.02, 0.016, 0.025);
    coreMesh.position.set(0, 0.065, -0.05);
    root.add(coreMesh);

    const frontSight = new THREE.Mesh(shared.box, coreMat);
    frontSight.scale.set(0.012, 0.016, 0.014);
    frontSight.position.set(0, 0.065, -0.32);
    root.add(frontSight);

    muzzleZ = -0.43;
    muzzleY = 0.02;
  } else if (weaponId === 'smg') {
    const body = new THREE.Mesh(shared.box, gunMetalMat);
    body.scale.set(0.082, 0.098, 0.38);
    body.position.set(0, 0, -0.16);
    root.add(body);

    const shroud = new THREE.Mesh(shared.box, polymerMat);
    shroud.scale.set(0.068, 0.072, 0.22);
    shroud.position.set(0, 0.01, -0.42);
    root.add(shroud);

    const barrel = new THREE.Mesh(shared.cyl, barrelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.scale.set(0.03, 0.18, 0.03);
    barrel.position.set(0, 0.012, -0.56);
    root.add(barrel);

    const extMag = new THREE.Mesh(shared.box, polymerMat);
    extMag.scale.set(0.042, 0.2, 0.055);
    extMag.rotation.x = 0.18;
    extMag.position.set(0, -0.12, -0.34);
    root.add(extMag);

    const reflex = new THREE.Mesh(shared.box, gunMetalMat);
    reflex.scale.set(0.05, 0.042, 0.07);
    reflex.position.set(0, 0.07, -0.12);
    root.add(reflex);

    coreMesh = new THREE.Mesh(shared.box, coreMat);
    coreMesh.scale.set(0.086, 0.02, 0.24);
    coreMesh.position.set(0, 0.015, -0.2);
    root.add(coreMesh);

    muzzleZ = -0.66;
    muzzleY = 0.012;
  } else if (weaponId === 'shotgun') {
    const receiver = new THREE.Mesh(shared.box, gunMetalMat);
    receiver.scale.set(0.098, 0.11, 0.42);
    receiver.position.set(0, 0, -0.14);
    root.add(receiver);

    const upperBarrel = new THREE.Mesh(shared.cyl, barrelMat);
    upperBarrel.rotation.x = Math.PI / 2;
    upperBarrel.scale.set(0.042, 0.56, 0.042);
    upperBarrel.position.set(0, 0.032, -0.58);
    root.add(upperBarrel);

    const underTube = new THREE.Mesh(shared.cyl, gunMetalMat);
    underTube.rotation.x = Math.PI / 2;
    underTube.scale.set(0.036, 0.48, 0.036);
    underTube.position.set(0, -0.016, -0.54);
    root.add(underTube);

    const pump = new THREE.Mesh(shared.box, polymerMat);
    pump.scale.set(0.09, 0.076, 0.22);
    pump.position.set(0, -0.024, -0.46);
    root.add(pump);

    const grip = new THREE.Mesh(shared.box, polymerMat);
    grip.scale.set(0.06, 0.13, 0.08);
    grip.rotation.x = -0.35;
    grip.position.set(0, -0.09, 0.03);
    root.add(grip);

    coreMesh = new THREE.Mesh(shared.box, coreMat);
    coreMesh.scale.set(0.102, 0.024, 0.18);
    coreMesh.position.set(0, 0.02, -0.18);
    root.add(coreMesh);

    muzzleZ = -0.88;
    muzzleY = 0.032;
  } else if (weaponId === 'laser') {
    const chassis = new THREE.Mesh(shared.box, gunMetalMat);
    chassis.scale.set(0.105, 0.12, 0.46);
    chassis.position.set(0, 0, -0.14);
    root.add(chassis);

    for (const side of [-1, 1]) {
      const prong = new THREE.Mesh(shared.box, barrelMat);
      prong.scale.set(0.024, 0.046, 0.52);
      prong.position.set(side * 0.038, 0.016, -0.56);
      root.add(prong);
    }

    coreMesh = new THREE.Mesh(shared.cyl, coreMat);
    coreMesh.rotation.x = Math.PI / 2;
    coreMesh.scale.set(0.028, 0.48, 0.028);
    coreMesh.position.set(0, 0.016, -0.54);
    root.add(coreMesh);

    const battery = new THREE.Mesh(shared.box, polymerMat);
    battery.scale.set(0.078, 0.09, 0.18);
    battery.position.set(0, -0.085, -0.2);
    root.add(battery);

    const optic = new THREE.Mesh(shared.cyl, coreMat);
    optic.rotation.x = Math.PI / 2;
    optic.scale.set(0.034, 0.12, 0.034);
    optic.position.set(0, 0.082, -0.1);
    root.add(optic);

    muzzleZ = -0.84;
    muzzleY = 0.016;
  } else if (weaponId === 'sniper') {
    const receiver = new THREE.Mesh(shared.box, gunMetalMat);
    receiver.scale.set(0.08, 0.1, 0.54);
    receiver.position.set(0, 0, -0.16);
    root.add(receiver);

    const handguard = new THREE.Mesh(shared.box, polymerMat);
    handguard.scale.set(0.068, 0.068, 0.34);
    handguard.position.set(0, 0.005, -0.52);
    root.add(handguard);

    // Long fluted sniper barrel + muzzle brake
    const barrel = new THREE.Mesh(shared.cyl, barrelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.scale.set(0.026, 0.62, 0.026);
    barrel.position.set(0, 0.022, -0.68);
    root.add(barrel);

    const brake = new THREE.Mesh(shared.box, gunMetalMat);
    brake.scale.set(0.048, 0.042, 0.09);
    brake.position.set(0, 0.022, -0.96);
    root.add(brake);

    // Telescopic scope + mounts
    const scopeMount = new THREE.Mesh(shared.box, gunMetalMat);
    scopeMount.scale.set(0.038, 0.04, 0.18);
    scopeMount.position.set(0, 0.072, -0.16);
    root.add(scopeMount);

    const scopeTube = new THREE.Mesh(shared.cyl, polymerMat);
    scopeTube.rotation.x = Math.PI / 2;
    scopeTube.scale.set(0.046, 0.32, 0.046);
    scopeTube.position.set(0, 0.11, -0.18);
    root.add(scopeTube);

    coreMesh = new THREE.Mesh(shared.cyl, coreMat);
    coreMesh.rotation.x = Math.PI / 2;
    coreMesh.scale.set(0.034, 0.025, 0.034);
    coreMesh.position.set(0, 0.11, -0.34);
    root.add(coreMesh);

    const mag = new THREE.Mesh(shared.box, polymerMat);
    mag.scale.set(0.048, 0.12, 0.09);
    mag.position.set(0, -0.095, -0.24);
    root.add(mag);

    muzzleZ = -1.01;
    muzzleY = 0.022;
  } else if (weaponId === 'minigun') {
    const housing = new THREE.Mesh(shared.box, gunMetalMat);
    housing.scale.set(0.14, 0.135, 0.36);
    housing.position.set(0, -0.02, -0.16);
    root.add(housing);

    const drum = new THREE.Mesh(shared.cyl, polymerMat);
    drum.rotation.z = Math.PI / 2;
    drum.scale.set(0.14, 0.18, 0.14);
    drum.position.set(-0.04, -0.13, -0.22);
    root.add(drum);

    const topHandle = new THREE.Mesh(shared.box, polymerMat);
    topHandle.scale.set(0.04, 0.06, 0.22);
    topHandle.position.set(0, 0.08, -0.16);
    root.add(topHandle);

    coreMesh = new THREE.Mesh(shared.box, coreMat);
    coreMesh.scale.set(0.144, 0.024, 0.22);
    coreMesh.position.set(0, -0.015, -0.18);
    root.add(coreMesh);

    // 6-barrel rotating cluster
    spinGroup = new THREE.Group();
    spinGroup.position.set(0, -0.01, -0.56);
    for (let b = 0; b < 6; b++) {
      const a = (b / 6) * Math.PI * 2;
      const brl = new THREE.Mesh(shared.cyl, barrelMat);
      brl.rotation.x = Math.PI / 2;
      brl.scale.set(0.02, 0.54, 0.02);
      brl.position.set(Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0);
      spinGroup.add(brl);
    }
    const collar = new THREE.Mesh(shared.cyl, gunMetalMat);
    collar.rotation.x = Math.PI / 2;
    collar.scale.set(0.11, 0.045, 0.11);
    collar.position.set(0, 0, -0.18);
    spinGroup.add(collar);
    root.add(spinGroup);

    muzzleZ = -0.84;
    muzzleY = -0.01;
  } else if (weaponId === 'launcher') {
    const body = new THREE.Mesh(shared.box, gunMetalMat);
    body.scale.set(0.125, 0.13, 0.42);
    body.position.set(0, 0, -0.16);
    root.add(body);

    const drum = new THREE.Mesh(shared.cyl, polymerMat);
    drum.rotation.x = Math.PI / 2;
    drum.scale.set(0.15, 0.14, 0.15);
    drum.position.set(0, -0.055, -0.26);
    root.add(drum);

    const heavyBarrel = new THREE.Mesh(shared.cyl, barrelMat);
    heavyBarrel.rotation.x = Math.PI / 2;
    heavyBarrel.scale.set(0.088, 0.44, 0.088);
    heavyBarrel.position.set(0, 0.022, -0.54);
    root.add(heavyBarrel);

    const muzzleLip = new THREE.Mesh(shared.torus, gunMetalMat);
    muzzleLip.scale.set(0.068, 0.068, 0.08);
    muzzleLip.position.set(0, 0.022, -0.76);
    root.add(muzzleLip);

    coreMesh = new THREE.Mesh(shared.box, coreMat);
    coreMesh.scale.set(0.06, 0.026, 0.34);
    coreMesh.position.set(0, 0.082, -0.34);
    root.add(coreMesh);

    const grip = new THREE.Mesh(shared.box, polymerMat);
    grip.scale.set(0.056, 0.13, 0.075);
    grip.rotation.x = -0.3;
    grip.position.set(0, -0.1, 0.02);
    root.add(grip);

    muzzleZ = -0.81;
    muzzleY = 0.022;
  } else {
    // Default / Assault Rifle
    const receiver = new THREE.Mesh(shared.box, gunMetalMat);
    receiver.scale.set(0.09, 0.11, 0.48);
    receiver.position.set(0, 0, -0.15);
    root.add(receiver);

    const rail = new THREE.Mesh(shared.box, polymerMat);
    rail.scale.set(0.052, 0.025, 0.36);
    rail.position.set(0, 0.066, -0.12);
    root.add(rail);

    const sightFrame = new THREE.Mesh(shared.box, gunMetalMat);
    sightFrame.scale.set(0.056, 0.048, 0.08);
    sightFrame.position.set(0, 0.096, -0.04);
    root.add(sightFrame);

    const shroud = new THREE.Mesh(shared.box, polymerMat);
    shroud.scale.set(0.068, 0.078, 0.34);
    shroud.position.set(0, 0.012, -0.48);
    root.add(shroud);

    const barrel = new THREE.Mesh(shared.cyl, barrelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.scale.set(0.032, 0.32, 0.032);
    barrel.position.set(0, 0.018, -0.58);
    root.add(barrel);

    coreMesh = new THREE.Mesh(shared.box, coreMat);
    coreMesh.scale.set(0.094, 0.024, 0.26);
    coreMesh.position.set(0, 0.015, -0.22);
    root.add(coreMesh);

    const mag = new THREE.Mesh(shared.box, polymerMat);
    mag.scale.set(0.054, 0.16, 0.085);
    mag.rotation.x = 0.22;
    mag.position.set(0, -0.11, -0.22);
    root.add(mag);

    const grip = new THREE.Mesh(shared.box, polymerMat);
    grip.scale.set(0.05, 0.13, 0.065);
    grip.rotation.x = -0.32;
    grip.position.set(0, -0.09, 0.02);
    root.add(grip);

    muzzleZ = -0.78;
    muzzleY = 0.018;
  }

  // Muzzle Flash Cluster
  const muzzleFlash = new THREE.Group();
  muzzleFlash.position.set(0, muzzleY, muzzleZ);
  const flashMat = new THREE.MeshBasicMaterial({
    color: accentColor,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  const flashScale =
    weaponId === 'shotgun' || weaponId === 'launcher'
      ? 1.55
      : weaponId === 'sniper'
        ? 1.35
        : weaponId === 'pistol'
          ? 0.75
          : 1.0;
  const flashCore = new THREE.Mesh(shared.octa, flashMat);
  flashCore.scale.set(0.14 * flashScale, 0.14 * flashScale, 0.32 * flashScale);
  const flashCross = new THREE.Mesh(shared.box, flashMat);
  flashCross.scale.set(0.24 * flashScale, 0.04 * flashScale, 0.04);
  const flashCrossV = new THREE.Mesh(shared.box, flashMat);
  flashCrossV.scale.set(0.04 * flashScale, 0.24 * flashScale, 0.04);
  muzzleFlash.add(flashCore, flashCross, flashCrossV);
  muzzleFlash.visible = false;
  root.add(muzzleFlash);

  return {
    root,
    muzzleFlash,
    coreMesh,
    spinGroup,
    dispose: () => {
      gunMetalMat.dispose();
      polymerMat.dispose();
      barrelMat.dispose();
      coreMat.dispose();
      flashMat.dispose();
    },
  };
}

function buildArticulatedLeg(
  armorMat: THREE.Material,
  jointMat: THREE.Material,
  scale = 1,
): THREE.Group {
  const hip = new THREE.Group();

  const thigh = new THREE.Mesh(shared.box, armorMat);
  thigh.scale.set(0.22 * scale, 0.44 * scale, 0.25 * scale);
  thigh.position.set(0, -0.22 * scale, 0);
  thigh.castShadow = true;
  hip.add(thigh);

  const knee = new THREE.Mesh(shared.cyl, jointMat);
  knee.rotation.z = Math.PI / 2;
  knee.scale.set(0.16 * scale, 0.22 * scale, 0.16 * scale);
  knee.position.set(0, -0.45 * scale, 0.03 * scale);
  hip.add(knee);

  const shin = new THREE.Mesh(shared.box, jointMat);
  shin.scale.set(0.18 * scale, 0.42 * scale, 0.22 * scale);
  shin.position.set(0, -0.66 * scale, -0.02 * scale);
  shin.castShadow = true;
  hip.add(shin);

  const boot = new THREE.Mesh(shared.box, armorMat);
  boot.scale.set(0.24 * scale, 0.12 * scale, 0.36 * scale);
  boot.position.set(0, -0.84 * scale, 0.05 * scale);
  boot.castShadow = true;
  hip.add(boot);

  return hip;
}

export function buildEnemyModel(kind: EnemyKind): EnemyVisualRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const hitFlashMaterials: THREE.MeshStandardMaterial[] = [];
  const extraDisposables: { dispose: () => void }[] = [];

  const shadowMat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const shadow = new THREE.Mesh(shared.plane, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  const shadowScale = kind === 'boss' ? 3.8 : kind === 'heavy' ? 2.4 : 1.75;
  shadow.scale.set(shadowScale, shadowScale, 1);
  root.add(shadow);

  let opticMat: THREE.MeshStandardMaterial;
  let telegraphRing: THREE.Mesh | undefined;
  let leftLeg: THREE.Group | undefined;
  let rightLeg: THREE.Group | undefined;
  let weaponArm: THREE.Group | undefined;
  let headGroup: THREE.Group | undefined;
  let laserSight: THREE.Mesh | undefined;
  let spinBarrel: THREE.Group | undefined;

  const loadout = ENEMY_LOADOUTS[kind];

  const attachHeldWeapon = (
    parent: THREE.Group,
    weaponId: WeaponId,
    accentHex: string,
    armScale: number,
    posX: number,
    posY: number,
    posZ: number,
  ) => {
    const arm = new THREE.Group();
    arm.position.set(posX, posY, posZ);
    const rig = buildWeaponViewModel(weaponId, accentHex, 'default');
    rig.root.rotation.y = Math.PI; // point barrel toward +Z (enemy facing direction)
    rig.root.scale.setScalar(armScale);
    rig.root.position.set(0, 0, 0.18);
    arm.add(rig.root);
    parent.add(arm);
    extraDisposables.push(rig);
    if (rig.spinGroup) spinBarrel = rig.spinGroup;
    weaponArm = arm;
  };

  if (kind === 'scout') {
    const hullMat = new THREE.MeshPhysicalMaterial({
      color: 0x334155,
      metalness: 0.82,
      roughness: 0.26,
      clearcoat: 0.65,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.35,
    });
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.45,
      roughness: 0.58,
      envMapIntensity: 1.1,
    });
    opticMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 2.1,
      roughness: 0.15,
      metalness: 0.1,
    });
    hitFlashMaterials.push(hullMat, wingMat);

    const hull = new THREE.Mesh(shared.octa, hullMat);
    hull.scale.set(1.05, 0.72, 1.35);
    hull.position.set(0, 1.45, 0);
    hull.castShadow = true;
    bodyGroup.add(hull);

    for (const side of [-1, 1]) {
      const pod = new THREE.Mesh(shared.box, wingMat);
      pod.scale.set(0.28, 0.24, 0.75);
      pod.position.set(side * 0.68, 1.48, 0.06);
      pod.rotation.z = side * -0.25;
      pod.castShadow = true;
      bodyGroup.add(pod);
    }

    const eye = new THREE.Mesh(shared.box, opticMat);
    eye.scale.set(0.46, 0.16, 0.18);
    eye.position.set(0, 1.48, 0.56);
    bodyGroup.add(eye);

    const fin = new THREE.Mesh(shared.cone, wingMat);
    fin.scale.set(0.32, 0.45, 0.32);
    fin.rotation.x = Math.PI;
    fin.position.set(0, 1.05, 0);
    bodyGroup.add(fin);

    attachHeldWeapon(bodyGroup, loadout.weapon, '#38bdf8', 1.15, 0.48, 1.25, 0.1);
  } else if (kind === 'striker' || kind === 'breacher' || kind === 'sniper') {
    const primaryHex =
      kind === 'breacher' ? 0x7c2d12 : kind === 'sniper' ? 0x1e293b : 0x475569;
    const secondaryHex =
      kind === 'breacher' ? 0x292524 : kind === 'sniper' ? 0x0f172a : 0x1e293b;
    const visorHex =
      kind === 'breacher' ? 0xf97316 : kind === 'sniper' ? 0x34d399 : 0x38bdf8;
    const accentHex =
      kind === 'breacher' ? '#f97316' : kind === 'sniper' ? '#34d399' : '#38bdf8';

    const armorMat = new THREE.MeshPhysicalMaterial({
      color: primaryHex,
      metalness: 0.78,
      roughness: 0.28,
      clearcoat: 0.55,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.3,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: secondaryHex,
      metalness: 0.35,
      roughness: 0.62,
      envMapIntensity: 1.0,
    });
    opticMat = new THREE.MeshStandardMaterial({
      color: visorHex,
      emissive: visorHex,
      emissiveIntensity: 2.3,
      roughness: 0.2,
      metalness: 0.1,
    });
    hitFlashMaterials.push(armorMat, frameMat);

    leftLeg = buildArticulatedLeg(armorMat, frameMat, 1.0);
    leftLeg.position.set(-0.24, 0.9, 0);
    root.add(leftLeg);

    rightLeg = buildArticulatedLeg(armorMat, frameMat, 1.0);
    rightLeg.position.set(0.24, 0.9, 0);
    root.add(rightLeg);

    const pelvis = new THREE.Mesh(shared.box, frameMat);
    pelvis.scale.set(0.58, 0.18, 0.38);
    pelvis.position.set(0, 0.94, 0);
    bodyGroup.add(pelvis);

    const torso = new THREE.Mesh(shared.box, armorMat);
    torso.scale.set(kind === 'breacher' ? 0.96 : 0.82, 0.76, 0.52);
    torso.position.set(0, 1.36, 0);
    torso.castShadow = true;
    bodyGroup.add(torso);

    const reactor = new THREE.Mesh(shared.box, opticMat);
    reactor.scale.set(0.26, 0.22, 0.08);
    reactor.position.set(0, 1.38, 0.27);
    bodyGroup.add(reactor);

    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(shared.box, armorMat);
      pauldron.scale.set(
        kind === 'breacher' ? 0.32 : 0.24,
        0.32,
        kind === 'breacher' ? 0.5 : 0.42,
      );
      pauldron.position.set(side * (kind === 'breacher' ? 0.62 : 0.54), 1.56, 0);
      pauldron.castShadow = true;
      bodyGroup.add(pauldron);
    }

    // Left support forearm
    const leftArm = new THREE.Mesh(shared.box, frameMat);
    leftArm.scale.set(0.16, 0.46, 0.18);
    leftArm.position.set(-0.54, 1.24, 0.12);
    leftArm.rotation.x = -0.35;
    bodyGroup.add(leftArm);

    // Head with tactical helmet / sniper optic lens
    headGroup = new THREE.Group();
    headGroup.position.set(0, 1.94, 0.02);
    bodyGroup.add(headGroup);

    const head = new THREE.Mesh(shared.box, frameMat);
    head.scale.set(0.4, 0.34, 0.38);
    head.castShadow = true;
    headGroup.add(head);

    const visor = new THREE.Mesh(shared.box, opticMat);
    visor.scale.set(kind === 'sniper' ? 0.18 : 0.34, 0.12, 0.09);
    visor.position.set(kind === 'sniper' ? 0.08 : 0, 0.02, 0.2);
    headGroup.add(visor);

    if (kind === 'sniper') {
      const antenna = new THREE.Mesh(shared.cyl, armorMat);
      antenna.scale.set(0.03, 0.35, 0.03);
      antenna.position.set(-0.18, 0.28, -0.05);
      headGroup.add(antenna);

      const laserMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      });
      laserSight = new THREE.Mesh(shared.laser, laserMat);
      laserSight.visible = false;
      bodyGroup.add(laserSight);
      extraDisposables.push(laserMat);
    }

    attachHeldWeapon(bodyGroup, loadout.weapon, accentHex, 1.45, 0.48, 1.28, 0.06);
  } else if (kind === 'heavy') {
    const hullMat = new THREE.MeshPhysicalMaterial({
      color: 0x3f3f46,
      metalness: 0.85,
      roughness: 0.28,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
      envMapIntensity: 1.35,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      metalness: 0.4,
      roughness: 0.65,
    });
    opticMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xeab308,
      emissiveIntensity: 2.3,
      roughness: 0.15,
    });
    hitFlashMaterials.push(hullMat, darkMat);

    leftLeg = buildArticulatedLeg(hullMat, darkMat, 1.25);
    leftLeg.position.set(-0.36, 1.1, 0);
    root.add(leftLeg);

    rightLeg = buildArticulatedLeg(hullMat, darkMat, 1.25);
    rightLeg.position.set(0.36, 1.1, 0);
    root.add(rightLeg);

    const torso = new THREE.Mesh(shared.box, hullMat);
    torso.scale.set(1.22, 1.02, 0.78);
    torso.position.set(0, 1.66, 0);
    torso.castShadow = true;
    bodyGroup.add(torso);

    const ammoPack = new THREE.Mesh(shared.box, darkMat);
    ammoPack.scale.set(0.84, 0.74, 0.36);
    ammoPack.position.set(0, 1.68, -0.52);
    bodyGroup.add(ammoPack);

    const chestCore = new THREE.Mesh(shared.box, opticMat);
    chestCore.scale.set(0.36, 0.24, 0.08);
    chestCore.position.set(0, 1.72, 0.4);
    bodyGroup.add(chestCore);

    headGroup = new THREE.Group();
    headGroup.position.set(0, 2.32, 0.04);
    bodyGroup.add(headGroup);

    const head = new THREE.Mesh(shared.box, darkMat);
    head.scale.set(0.48, 0.34, 0.44);
    headGroup.add(head);

    const visor = new THREE.Mesh(shared.box, opticMat);
    visor.scale.set(0.4, 0.11, 0.09);
    visor.position.set(0, 0.02, 0.23);
    headGroup.add(visor);

    attachHeldWeapon(bodyGroup, 'minigun', '#facc15', 1.65, 0.68, 1.48, 0.12);
  } else {
    // Mini-Boss Juggernaut with heavy twin armor and launcher
    const hullMat = new THREE.MeshPhysicalMaterial({
      color: 0x4c1d31,
      metalness: 0.84,
      roughness: 0.24,
      clearcoat: 0.7,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.4,
    });
    const darkArmorMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      metalness: 0.38,
      roughness: 0.64,
      envMapIntensity: 1.0,
    });
    opticMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 2.5,
      roughness: 0.15,
      metalness: 0.1,
    });
    hitFlashMaterials.push(hullMat, darkArmorMat);

    leftLeg = buildArticulatedLeg(hullMat, darkArmorMat, 1.48);
    leftLeg.position.set(-0.54, 1.32, 0);
    root.add(leftLeg);

    rightLeg = buildArticulatedLeg(hullMat, darkArmorMat, 1.48);
    rightLeg.position.set(0.54, 1.32, 0);
    root.add(rightLeg);

    const torso = new THREE.Mesh(shared.box, hullMat);
    torso.scale.set(1.68, 1.45, 1.05);
    torso.position.set(0, 1.98, 0);
    torso.castShadow = true;
    bodyGroup.add(torso);

    const chestCore = new THREE.Mesh(shared.octa, opticMat);
    chestCore.scale.set(0.55, 0.55, 0.26);
    chestCore.position.set(0, 2.02, 0.55);
    bodyGroup.add(chestCore);

    headGroup = new THREE.Group();
    headGroup.position.set(0, 2.96, 0.05);
    bodyGroup.add(headGroup);

    const head = new THREE.Mesh(shared.box, darkArmorMat);
    head.scale.set(0.7, 0.52, 0.66);
    head.castShadow = true;
    headGroup.add(head);

    const visor = new THREE.Mesh(shared.box, opticMat);
    visor.scale.set(0.6, 0.16, 0.1);
    visor.position.set(0, 0.03, 0.34);
    headGroup.add(visor);

    for (const side of [-1, 1]) {
      const shoulder = new THREE.Mesh(shared.box, hullMat);
      shoulder.scale.set(0.54, 0.58, 0.88);
      shoulder.position.set(side * 1.12, 2.58, 0);
      shoulder.castShadow = true;
      bodyGroup.add(shoulder);
    }

    attachHeldWeapon(bodyGroup, 'launcher', '#f43f5e', 2.05, 1.12, 1.9, 0.18);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    });
    telegraphRing = new THREE.Mesh(shared.torus, ringMat);
    telegraphRing.position.set(0, 2.0, 0.65);
    telegraphRing.visible = false;
    bodyGroup.add(telegraphRing);
  }

  return {
    root,
    bodyGroup,
    leftLeg,
    rightLeg,
    weaponArm,
    headGroup,
    laserSight,
    spinBarrel,
    opticMat,
    telegraphRing,
    hitFlashMaterials,
    dispose: () => {
      shadowMat.dispose();
      opticMat.dispose();
      hitFlashMaterials.forEach((m) => m.dispose());
      extraDisposables.forEach((d) => d.dispose());
      if (telegraphRing) {
        (telegraphRing.material as THREE.Material).dispose();
      }
    },
  };
}

export function buildDroppedWeaponVisual(
  weaponId: WeaponId,
  accentHex: string,
): DroppedWeaponVisual {
  const root = new THREE.Group();
  const weaponGroup = new THREE.Group();
  const rig = buildWeaponViewModel(weaponId, accentHex, 'default');
  rig.root.scale.setScalar(1.55);
  rig.root.rotation.x = 0.22;
  rig.root.position.set(0, 0, 0.22);
  weaponGroup.add(rig.root);
  weaponGroup.position.y = 0.55;
  root.add(weaponGroup);

  const ringMat = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
  });
  const ringMesh = new THREE.Mesh(shared.torus, ringMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.scale.setScalar(0.85);
  ringMesh.position.y = 0.08;
  root.add(ringMesh);

  return {
    root,
    weaponGroup,
    ringMesh,
    dispose: () => {
      rig.dispose();
      ringMat.dispose();
    },
  };
}

export function buildPickupMesh(): THREE.Group {
  const group = new THREE.Group();
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 1.8,
    roughness: 0.2,
    metalness: 0.15,
  });
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.4,
    roughness: 0.25,
    metalness: 0.7,
  });

  const crystal = new THREE.Mesh(shared.octa, crystalMat);
  crystal.scale.set(0.55, 0.75, 0.55);
  group.add(crystal);

  const ring = new THREE.Mesh(shared.torus, ringMat);
  ring.scale.set(0.65, 0.65, 0.65);
  ring.rotation.x = Math.PI / 3;
  group.add(ring);

  return group;
}

export function buildCoinMesh(): THREE.Group {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
    metalness: 0.92,
    roughness: 0.18,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.4,
    metalness: 0.95,
    roughness: 0.12,
  });

  const disc = new THREE.Mesh(shared.cyl, goldMat);
  disc.rotation.x = Math.PI / 2;
  disc.scale.set(0.42, 0.11, 0.42);
  group.add(disc);

  const rim = new THREE.Mesh(shared.torus, rimMat);
  rim.scale.set(0.32, 0.32, 0.32);
  group.add(rim);

  return group;
}
