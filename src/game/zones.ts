import * as THREE from 'three';
import { createZoneTextures, ProceduralTextureSet } from './textures';
import { ZoneId } from './types';

export interface BoxCollider {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface ZonePad {
  x: number;
  z: number;
  radius: number;
  kind: 'boost' | 'geyser' | 'cryo' | 'heal' | 'slick' | 'lava';
}

export interface ZoneBarrel {
  x: number;
  z: number;
  active: boolean;
  mesh: THREE.Mesh;
}

export interface BuiltZone {
  id: ZoneId;
  group: THREE.Group;
  keyLight: THREE.DirectionalLight;
  accentHex: string;
  arenaHalfSize: number;
  colliders: BoxCollider[];
  spawnPoints: THREE.Vector3[];
  pads: ZonePad[];
  barrels: ZoneBarrel[];
  resetZoneInteractives: () => void;
  updateAtmosphere: (time: number, dt: number) => void;
  setNormalMapsEnabled: (enabled: boolean) => void;
  setAmbientParticleRatio: (ratio: number) => void;
  dispose: () => void;
}

const ARENA_HALF = 26;

export function raycastColliders(
  originX: number,
  originY: number,
  originZ: number,
  dirX: number,
  dirY: number,
  dirZ: number,
  maxDist: number,
  colliders: BoxCollider[],
): number {
  let closest = maxDist;
  const invX = dirX !== 0 ? 1 / dirX : 1e9;
  const invY = dirY !== 0 ? 1 / dirY : 1e9;
  const invZ = dirZ !== 0 ? 1 / dirZ : 1e9;

  for (let i = 0; i < colliders.length; i++) {
    const b = colliders[i];
    const tx1 = (b.minX - originX) * invX;
    const tx2 = (b.maxX - originX) * invX;
    let tmin = tx1 < tx2 ? tx1 : tx2;
    let tmax = tx1 > tx2 ? tx1 : tx2;

    const ty1 = (b.minY - originY) * invY;
    const ty2 = (b.maxY - originY) * invY;
    const tyMin = ty1 < ty2 ? ty1 : ty2;
    const tyMax = ty1 > ty2 ? ty1 : ty2;
    if (tyMin > tmin) tmin = tyMin;
    if (tyMax < tmax) tmax = tyMax;

    const tz1 = (b.minZ - originZ) * invZ;
    const tz2 = (b.maxZ - originZ) * invZ;
    const tzMin = tz1 < tz2 ? tz1 : tz2;
    const tzMax = tz1 > tz2 ? tz1 : tz2;
    if (tzMin > tmin) tmin = tzMin;
    if (tzMax < tmax) tmax = tzMax;

    if (tmax >= 0 && tmin <= tmax && tmin < closest) {
      if (tmin >= 0) closest = tmin;
    }
  }
  return closest;
}

interface CoverDef {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
}

function getLayoutForZone(zone: ZoneId): CoverDef[] {
  if (zone === 'cyber') {
    return [
      { x: -6, z: -6, w: 3.2, h: 2.2, d: 1.4 },
      { x: 6, z: -6, w: 3.2, h: 2.2, d: 1.4 },
      { x: -6, z: 6, w: 3.2, h: 2.2, d: 1.4 },
      { x: 6, z: 6, w: 3.2, h: 2.2, d: 1.4 },
      { x: -13, z: 0, w: 2.6, h: 4.5, d: 2.6 },
      { x: 13, z: 0, w: 2.6, h: 4.5, d: 2.6 },
      { x: 0, z: -14, w: 4.5, h: 2.8, d: 2.0 },
      { x: 0, z: 14, w: 4.5, h: 2.8, d: 2.0 },
      { x: -17, z: -15, w: 3.8, h: 3.2, d: 3.8 },
      { x: 17, z: -15, w: 3.8, h: 3.2, d: 3.8 },
      { x: -17, z: 15, w: 3.8, h: 3.2, d: 3.8 },
      { x: 17, z: 15, w: 3.8, h: 3.2, d: 3.8 },
    ];
  }
  if (zone === 'desert') {
    return [
      { x: -7, z: -4, w: 2.8, h: 2.7, d: 6.2 },
      { x: 7.5, z: 4.5, w: 2.8, h: 2.7, d: 6.2 },
      { x: 0, z: -11, w: 5.8, h: 2.5, d: 2.6 },
      { x: 0, z: 11, w: 5.8, h: 2.5, d: 2.6 },
      { x: -15, z: -12, w: 4.0, h: 3.6, d: 3.2 },
      { x: 15, z: -12, w: 3.2, h: 3.6, d: 4.0 },
      { x: -15, z: 12, w: 3.4, h: 3.2, d: 3.4 },
      { x: 15, z: 12, w: 3.4, h: 3.2, d: 3.4 },
      { x: -19, z: 0, w: 2.4, h: 2.0, d: 4.8 },
      { x: 19, z: 0, w: 2.4, h: 2.0, d: 4.8 },
    ];
  }
  if (zone === 'jungle') {
    return [
      { x: -7.5, z: -7.5, w: 3.4, h: 2.6, d: 2.2 },
      { x: 7.5, z: -7.5, w: 3.4, h: 2.6, d: 2.2 },
      { x: -7.5, z: 7.5, w: 3.4, h: 2.6, d: 2.2 },
      { x: 7.5, z: 7.5, w: 3.4, h: 2.6, d: 2.2 },
      { x: 0, z: -13, w: 4.8, h: 3.0, d: 2.4 },
      { x: 0, z: 13, w: 4.8, h: 3.0, d: 2.4 },
      { x: -14, z: 0, w: 2.4, h: 3.2, d: 4.4 },
      { x: 14, z: 0, w: 2.4, h: 3.2, d: 4.4 },
      { x: -18, z: -14, w: 3.6, h: 3.4, d: 3.6 },
      { x: 18, z: 14, w: 3.6, h: 3.4, d: 3.6 },
    ];
  }
  if (zone === 'volcano') {
    return [
      { x: -6.5, z: 0, w: 2.4, h: 2.4, d: 4.8 },
      { x: 6.5, z: 0, w: 2.4, h: 2.4, d: 4.8 },
      { x: 0, z: -9, w: 4.6, h: 2.2, d: 2.2 },
      { x: 0, z: 9, w: 4.6, h: 2.2, d: 2.2 },
      { x: -13.5, z: -11, w: 3.8, h: 3.6, d: 3.0 },
      { x: 13.5, z: -11, w: 3.8, h: 3.6, d: 3.0 },
      { x: -13.5, z: 11, w: 3.8, h: 3.6, d: 3.0 },
      { x: 13.5, z: 11, w: 3.8, h: 3.6, d: 3.0 },
      { x: -19, z: 0, w: 2.8, h: 2.8, d: 3.8 },
      { x: 19, z: 0, w: 2.8, h: 2.8, d: 3.8 },
    ];
  }
  return [
    { x: 0, z: -6.5, w: 4.4, h: 2.3, d: 1.6 },
    { x: 0, z: 6.5, w: 4.4, h: 2.3, d: 1.6 },
    { x: -9, z: 0, w: 2.0, h: 3.0, d: 4.6 },
    { x: 9, z: 0, w: 2.0, h: 3.0, d: 4.6 },
    { x: -14, z: -13, w: 3.6, h: 3.8, d: 3.6 },
    { x: 14, z: -13, w: 3.6, h: 3.8, d: 3.6 },
    { x: -14, z: 13, w: 3.6, h: 3.8, d: 3.6 },
    { x: 14, z: 13, w: 3.6, h: 3.8, d: 3.6 },
    { x: -19, z: -3, w: 2.6, h: 2.4, d: 3.0 },
    { x: 19, z: 3, w: 2.6, h: 2.4, d: 3.0 },
  ];
}

function createSkyDome(
  zone: ZoneId,
  sunDir: THREE.Vector3,
): { mesh: THREE.Mesh; material: THREE.ShaderMaterial; geo: THREE.SphereGeometry } {
  const skyColors =
    zone === 'cyber'
      ? {
          top: new THREE.Color(0x030712),
          horizon: new THREE.Color(0x0d2847),
          sun: new THREE.Color(0x38bdf8),
          cloud: new THREE.Color(0x06b6d4),
          mode: 0.0,
        }
      : zone === 'desert'
        ? {
            top: new THREE.Color(0x285687),
            horizon: new THREE.Color(0xe0a067),
            sun: new THREE.Color(0xfff0c2),
            cloud: new THREE.Color(0xffdfb8),
            mode: 1.0,
          }
        : zone === 'jungle'
          ? {
              top: new THREE.Color(0x1f5f5b),
              horizon: new THREE.Color(0xa7d9a2),
              sun: new THREE.Color(0xfef3c7),
              cloud: new THREE.Color(0xdcfce7),
              mode: 3.0,
            }
          : zone === 'volcano'
            ? {
                top: new THREE.Color(0x1c0b09),
                horizon: new THREE.Color(0x9a3412),
                sun: new THREE.Color(0xfb923c),
                cloud: new THREE.Color(0x7c2d12),
                mode: 4.0,
              }
            : {
                top: new THREE.Color(0x163d66),
                horizon: new THREE.Color(0x9ec9eb),
                sun: new THREE.Color(0xe0f2fe),
                cloud: new THREE.Color(0x5eead4),
                mode: 2.0,
              };

  const geo = new THREE.SphereGeometry(185, 24, 16);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTime: { value: 0 },
      uTopColor: { value: skyColors.top },
      uHorizonColor: { value: skyColors.horizon },
      uSunColor: { value: skyColors.sun },
      uCloudColor: { value: skyColors.cloud },
      uSunDir: { value: sunDir.clone().normalize() },
      uMode: { value: skyColors.mode },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform vec3 uCloudColor;
      uniform vec3 uSunDir;
      uniform float uMode;
      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 3; i++) {
          v += a * noise(p);
          p *= 2.02;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.52));

        // Rayleigh & Mie atmospheric horizon scatter + crisp solar disc
        float horizonBand = pow(1.0 - h, 3.2);
        col = mix(col, uHorizonColor * 1.18, horizonBand * 0.42);

        float sunDot = max(dot(dir, uSunDir), 0.0);
        float broadGlow = pow(sunDot, 4.0) * 0.28;
        float halo = pow(sunDot, 22.0) * 0.46;
        float disc = smoothstep(0.9965, 0.9992, sunDot);
        col += uSunColor * (broadGlow + halo + disc * 1.35);

        if (dir.y > 0.015) {
          vec2 skyUv = dir.xz / (dir.y + 0.22);
          if (uMode < 0.5) {
            float star = step(0.991, hash21(floor(dir.xz * 140.0 + dir.y * 70.0)));
            col += vec3(0.65, 0.88, 1.0) * star * smoothstep(0.08, 0.58, dir.y) * 0.85;
            float aurora = fbm(skyUv * 1.45 + vec2(uTime * 0.04, -uTime * 0.02));
            col += uCloudColor * smoothstep(0.42, 0.84, aurora) * smoothstep(0.05, 0.52, dir.y) * 0.34;
          } else if (uMode < 1.5) {
            float c1 = fbm(skyUv * 0.85 + vec2(uTime * 0.022, uTime * 0.008));
            float c2 = fbm(skyUv * 1.85 - vec2(uTime * 0.014, 0.0));
            float cloudMask = smoothstep(0.45, 0.82, c1 * 0.72 + c2 * 0.28) * smoothstep(0.02, 0.28, dir.y);
            col = mix(col, uCloudColor, cloudMask * 0.58);
          } else if (uMode < 2.5) {
            float c = fbm(skyUv * 1.2 + vec2(uTime * 0.03, -uTime * 0.015));
            float ribbon = smoothstep(0.4, 0.84, c) * smoothstep(0.05, 0.45, dir.y);
            col = mix(col, uCloudColor, ribbon * 0.44);
          } else if (uMode < 3.5) {
            // Layered tropical clouds catching warm sunlight
            float c1 = fbm(skyUv * 0.95 + vec2(uTime * 0.024, uTime * 0.01));
            float c2 = fbm(skyUv * 2.1 + vec2(uTime * 0.012, -uTime * 0.008));
            float cloudMask = smoothstep(0.42, 0.82, c1 * 0.7 + c2 * 0.3) * smoothstep(0.03, 0.34, dir.y);
            col = mix(col, uCloudColor, cloudMask * 0.64);
          } else {
            // Volcano smoky ash clouds + fiery ember underglow
            float c = fbm(skyUv * 1.35 + vec2(-uTime * 0.032, uTime * 0.015));
            float ashMask = smoothstep(0.36, 0.82, c) * smoothstep(0.02, 0.58, dir.y);
            col = mix(col, uCloudColor * 0.48, ashMask * 0.72);
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  return { mesh, material, geo };
}

export function buildZone(
  zone: ZoneId,
  scene: THREE.Scene,
  anisotropy: number,
  shadowsEnabled: boolean,
  shadowMapSize: number,
  normalMapsEnabled: boolean,
  ambientParticleCap: number,
): BuiltZone {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const textures: ProceduralTextureSet = createZoneTextures(zone, anisotropy);
  disposables.push(textures);

  const colliders: BoxCollider[] = [];

  const theme =
    zone === 'cyber'
      ? {
          skyHex: 0x0a1c33,
          fogDensity: 0.013,
          accentHex: '#06b6d4',
          keyColor: 0xe0f2fe,
          keyIntensity: 1.85,
          hemiSky: 0x38bdf8,
          hemiGround: 0x0f172a,
          hemiIntensity: 0.85,
          floorTint: 0xffffff,
          floorMetal: 0.35,
          coverMetal: 0.62,
          perimeterColor: 0x0f172a,
          trimColor: 0x06b6d4,
          particleColor: 0x22d3ee,
        }
      : zone === 'desert'
        ? {
            skyHex: 0xda9d66,
            fogDensity: 0.012,
            accentHex: '#f59e0b',
            keyColor: 0xffedd5,
            keyIntensity: 2.3,
            hemiSky: 0xfde68a,
            hemiGround: 0x78350f,
            hemiIntensity: 0.92,
            floorTint: 0xffffff,
            floorMetal: 0.04,
            coverMetal: 0.38,
            perimeterColor: 0x8c5630,
            trimColor: 0xf59e0b,
            particleColor: 0xfde68a,
          }
        : zone === 'jungle'
          ? {
              skyHex: 0x93cfa0,
              fogDensity: 0.015,
              accentHex: '#22c55e',
              keyColor: 0xfef3c7,
              keyIntensity: 2.15,
              hemiSky: 0xbbf7d0,
              hemiGround: 0x1e3a1e,
              hemiIntensity: 1.0,
              floorTint: 0xffffff,
              floorMetal: 0.08,
              coverMetal: 0.25,
              perimeterColor: 0x166534,
              trimColor: 0x22c55e,
              particleColor: 0xd9f99d,
            }
          : zone === 'volcano'
            ? {
                skyHex: 0x451a0e,
                fogDensity: 0.015,
                accentHex: '#f97316',
                keyColor: 0xfdba74,
                keyIntensity: 2.05,
                hemiSky: 0xfb923c,
                hemiGround: 0x1c0a06,
                hemiIntensity: 0.88,
                floorTint: 0xffffff,
                floorMetal: 0.22,
                coverMetal: 0.55,
                perimeterColor: 0x292524,
                trimColor: 0xf97316,
                particleColor: 0xfb923c,
              }
            : {
                skyHex: 0x9ec9eb,
                fogDensity: 0.013,
                accentHex: '#38bdf8',
                keyColor: 0xf0f9ff,
                keyIntensity: 1.95,
                hemiSky: 0xe0f2fe,
                hemiGround: 0x475569,
                hemiIntensity: 1.05,
                floorTint: 0xffffff,
                floorMetal: 0.16,
                coverMetal: 0.65,
                perimeterColor: 0x7dd3fc,
                trimColor: 0x0ea5e9,
                particleColor: 0xe0f2fe,
              };

  scene.background = new THREE.Color(theme.skyHex);
  scene.fog = new THREE.FogExp2(theme.skyHex, theme.fogDensity);

  // Lighting Rig (Warm/Cool contrast + soft shadow bias)
  const hemi = new THREE.HemisphereLight(theme.hemiSky, theme.hemiGround, theme.hemiIntensity);
  group.add(hemi);

  const keyLight = new THREE.DirectionalLight(theme.keyColor, theme.keyIntensity);
  keyLight.position.set(24, 38, 18);
  keyLight.castShadow = shadowsEnabled;
  keyLight.shadow.mapSize.width = shadowMapSize;
  keyLight.shadow.mapSize.height = shadowMapSize;
  keyLight.shadow.camera.near = 4;
  keyLight.shadow.camera.far = 95;
  const d = 32;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  group.add(keyLight);

  const rimLight = new THREE.DirectionalLight(theme.trimColor, 0.62);
  rimLight.position.set(-22, 16, -24);
  group.add(rimLight);

  // Living GLSL Sky Dome
  const sky = createSkyDome(zone, keyLight.position);
  group.add(sky.mesh);
  disposables.push(sky.geo, sky.material);

  // Extended Normal-Mapped Ground Plane with Realistic Reflections
  const groundGeo = new THREE.PlaneGeometry(240, 240);
  const normalScaleVal = normalMapsEnabled ? 1.45 : 0;
  const floorClearcoat =
    zone === 'ice'
      ? 0.95
      : zone === 'cyber'
        ? 0.55
        : zone === 'volcano'
          ? 0.35
          : zone === 'jungle'
            ? 0.3
            : 0.04;
  const floorEnvIntensity =
    zone === 'ice' ? 1.5 : zone === 'cyber' ? 1.3 : zone === 'volcano' ? 1.05 : 0.88;

  const groundMat = new THREE.MeshPhysicalMaterial({
    color: theme.floorTint,
    map: textures.floorMap,
    roughnessMap: textures.floorRoughness,
    normalMap: textures.floorNormal,
    normalScale: new THREE.Vector2(normalScaleVal, normalScaleVal),
    emissive: textures.floorEmissive ? 0xffffff : 0x000000,
    emissiveMap: textures.floorEmissive ?? null,
    emissiveIntensity: textures.floorEmissive ? 1.55 : 0,
    roughness: zone === 'ice' ? 0.18 : zone === 'cyber' ? 0.38 : 0.82,
    metalness: theme.floorMetal,
    clearcoat: floorClearcoat,
    clearcoatRoughness: zone === 'ice' ? 0.08 : 0.24,
    envMapIntensity: floorEnvIntensity,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);
  disposables.push(groundGeo, groundMat);

  // Combat Boundary Ring
  const borderGeo = new THREE.RingGeometry(ARENA_HALF * 1.38, ARENA_HALF * 1.41, 4);
  const borderMat = new THREE.MeshBasicMaterial({
    color: theme.trimColor,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
  });
  const borderRing = new THREE.Mesh(borderGeo, borderMat);
  borderRing.rotation.x = -Math.PI / 2;
  borderRing.rotation.z = Math.PI / 4;
  borderRing.position.y = 0.03;
  group.add(borderRing);
  disposables.push(borderGeo, borderMat);

  // Normal-Mapped Arena Cover Obstacles via InstancedMesh
  const covers = getLayoutForZone(zone);
  const coverGeo = new THREE.BoxGeometry(1, 1, 1);
  const coverMat = new THREE.MeshPhysicalMaterial({
    map: textures.coverMap,
    roughnessMap: textures.coverRoughness,
    normalMap: textures.coverNormal,
    normalScale: new THREE.Vector2(normalScaleVal, normalScaleVal),
    roughness: zone === 'ice' ? 0.24 : 0.56,
    metalness: theme.coverMetal,
    clearcoat: zone === 'cyber' || zone === 'ice' ? 0.52 : 0.16,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.25,
  });
  const coverInstanced = new THREE.InstancedMesh(coverGeo, coverMat, covers.length);
  coverInstanced.castShadow = true;
  coverInstanced.receiveShadow = true;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < covers.length; i++) {
    const c = covers[i];
    dummy.position.set(c.x, c.h * 0.5, c.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(c.w, c.h, c.d);
    dummy.updateMatrix();
    coverInstanced.setMatrixAt(i, dummy.matrix);

    colliders.push({
      minX: c.x - c.w * 0.5,
      maxX: c.x + c.w * 0.5,
      minY: 0,
      maxY: c.h,
      minZ: c.z - c.d * 0.5,
      maxZ: c.z + c.d * 0.5,
    });
  }
  coverInstanced.instanceMatrix.needsUpdate = true;
  coverInstanced.computeBoundingSphere();
  group.add(coverInstanced);
  disposables.push(coverGeo, coverMat);

  // Cover Top Accent Strips
  const trimGeo = new THREE.BoxGeometry(1, 1, 1);
  const trimMat = new THREE.MeshStandardMaterial({
    color: theme.trimColor,
    emissive: theme.trimColor,
    emissiveIntensity: zone === 'cyber' ? 1.8 : zone === 'volcano' ? 1.2 : 0.65,
    roughness: 0.25,
    metalness: 0.4,
  });
  const trimInstanced = new THREE.InstancedMesh(trimGeo, trimMat, covers.length);
  for (let i = 0; i < covers.length; i++) {
    const c = covers[i];
    dummy.position.set(c.x, c.h + 0.06, c.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(c.w * 0.92, 0.12, c.d * 0.92);
    dummy.updateMatrix();
    trimInstanced.setMatrixAt(i, dummy.matrix);
  }
  trimInstanced.instanceMatrix.needsUpdate = true;
  trimInstanced.computeBoundingSphere();
  group.add(trimInstanced);
  disposables.push(trimGeo, trimMat);

  // Grounded Contact Base Plinths under Cover Blocks for Realistic Anchoring
  const plinthGeo = new THREE.BoxGeometry(1, 1, 1);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x0b0f17,
    roughness: 0.9,
    metalness: 0.2,
  });
  const plinthInstanced = new THREE.InstancedMesh(plinthGeo, plinthMat, covers.length);
  plinthInstanced.receiveShadow = true;
  for (let i = 0; i < covers.length; i++) {
    const c = covers[i];
    dummy.position.set(c.x, 0.05, c.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(c.w + 0.24, 0.1, c.d + 0.24);
    dummy.updateMatrix();
    plinthInstanced.setMatrixAt(i, dummy.matrix);
  }
  plinthInstanced.instanceMatrix.needsUpdate = true;
  plinthInstanced.computeBoundingSphere();
  group.add(plinthInstanced);
  disposables.push(plinthGeo, plinthMat);

  // Outer Perimeter Silhouettes (Instanced)
  const perimCount = 48;
  const perimGeo =
    zone === 'cyber'
      ? new THREE.BoxGeometry(1, 1, 1)
      : zone === 'desert'
        ? new THREE.DodecahedronGeometry(1, 0)
        : zone === 'jungle'
          ? new THREE.CylinderGeometry(0.45, 0.8, 1, 7)
          : new THREE.ConeGeometry(1, 2.2, 6);
  const perimMat = new THREE.MeshStandardMaterial({
    color: zone === 'jungle' ? 0x5c4033 : theme.perimeterColor,
    roughness: zone === 'ice' ? 0.18 : 0.78,
    metalness: zone === 'cyber' ? 0.65 : zone === 'ice' ? 0.12 : 0.06,
    flatShading: zone !== 'cyber',
  });
  const perimInstanced = new THREE.InstancedMesh(perimGeo, perimMat, perimCount);
  perimInstanced.receiveShadow = true;

  const tintColor = new THREE.Color();
  for (let i = 0; i < perimCount; i++) {
    const angle = (i / perimCount) * Math.PI * 2;
    const radius = ARENA_HALF + 8 + (i % 3) * 7 + Math.sin(i * 2.3) * 3;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    const scaleH =
      zone === 'cyber'
        ? 8 + (i % 5) * 3.5
        : zone === 'jungle'
          ? 6.5 + (i % 4) * 2.4
          : zone === 'volcano'
            ? 6.5 + (i % 5) * 3.2
            : 4.5 + (i % 4) * 2.6;
    const scaleW =
      zone === 'cyber'
        ? 3.5 + (i % 3) * 1.5
        : zone === 'jungle'
          ? 0.55 + (i % 3) * 0.18
          : 4.0 + (i % 3) * 2.4;

    dummy.position.set(px, scaleH * 0.45, pz);
    dummy.rotation.set(zone === 'jungle' ? (i % 2 === 0 ? 0.08 : -0.06) : 0, angle + i * 0.3, 0);
    dummy.scale.set(scaleW, scaleH, scaleW);
    dummy.updateMatrix();
    perimInstanced.setMatrixAt(i, dummy.matrix);

    const shade = 0.85 + ((i * 17) % 30) / 100;
    tintColor.setHex(zone === 'jungle' ? 0x5c4033 : theme.perimeterColor).multiplyScalar(shade);
    perimInstanced.setColorAt(i, tintColor);
  }
  perimInstanced.instanceMatrix.needsUpdate = true;
  if (perimInstanced.instanceColor) perimInstanced.instanceColor.needsUpdate = true;
  perimInstanced.computeBoundingSphere();
  group.add(perimInstanced);
  disposables.push(perimGeo, perimMat);

  // Signature Landmarks per Zone
  if (zone === 'ice') {
    const crystalGeo = new THREE.OctahedronGeometry(1, 0);
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const crystals = new THREE.InstancedMesh(crystalGeo, crystalMat, 16);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.15;
      const r = ARENA_HALF + 3.2;
      const s = 1.4 + (i % 3) * 0.7;
      dummy.position.set(Math.cos(a) * r, s * 1.1, Math.sin(a) * r);
      dummy.rotation.set((i % 2) * 0.2, a, 0.15);
      dummy.scale.set(s * 0.7, s * 1.9, s * 0.7);
      dummy.updateMatrix();
      crystals.setMatrixAt(i, dummy.matrix);
    }
    crystals.instanceMatrix.needsUpdate = true;
    crystals.computeBoundingSphere();
    group.add(crystals);
    disposables.push(crystalGeo, crystalMat);
  } else if (zone === 'cyber') {
    const archMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.9,
      roughness: 0.2,
    });
    const archGeo = new THREE.BoxGeometry(1, 1, 1);
    const arches = new THREE.InstancedMesh(archGeo, archMat, 8);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const rx = Math.cos(a) * (ARENA_HALF + 1.5);
      const rz = Math.sin(a) * (ARENA_HALF + 1.5);
      dummy.position.set(rx, 6.2, rz);
      dummy.rotation.set(0, a + Math.PI / 2, 0);
      dummy.scale.set(8.5, 0.28, 0.4);
      dummy.updateMatrix();
      arches.setMatrixAt(i * 2, dummy.matrix);

      dummy.position.set(rx, 3.1, rz);
      dummy.scale.set(0.28, 6.2, 0.4);
      dummy.updateMatrix();
      arches.setMatrixAt(i * 2 + 1, dummy.matrix);
    }
    arches.instanceMatrix.needsUpdate = true;
    arches.computeBoundingSphere();
    group.add(arches);
    disposables.push(archGeo, archMat);
  } else if (zone === 'jungle') {
    // Tropical Canopy Crowns atop the 48 tree trunks + inner bamboo/stone obelisks
    const crownGeo = new THREE.ConeGeometry(2.8, 2.4, 7);
    const crownMat = new THREE.MeshStandardMaterial({
      color: 0x228b22,
      roughness: 0.78,
      metalness: 0.02,
      flatShading: true,
    });
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, perimCount * 2);
    for (let i = 0; i < perimCount; i++) {
      const angle = (i / perimCount) * Math.PI * 2;
      const radius = ARENA_HALF + 8 + (i % 3) * 7 + Math.sin(i * 2.3) * 3;
      const px = Math.cos(angle) * radius;
      const pz = Math.sin(angle) * radius;
      const scaleH = 6.5 + (i % 4) * 2.4;

      dummy.position.set(px, scaleH * 0.9, pz);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.scale.set(1.25, 1.0, 1.25);
      dummy.updateMatrix();
      crowns.setMatrixAt(i * 2, dummy.matrix);

      dummy.position.set(px, scaleH * 1.06, pz);
      dummy.rotation.set(0, i * 1.4, 0);
      dummy.scale.set(0.88, 0.95, 0.88);
      dummy.updateMatrix();
      crowns.setMatrixAt(i * 2 + 1, dummy.matrix);

      const gTint = 0.8 + ((i * 23) % 35) / 100;
      tintColor.setHex(i % 2 === 0 ? 0x2e8b57 : 0x3b9a47).multiplyScalar(gTint);
      crowns.setColorAt(i * 2, tintColor);
      crowns.setColorAt(i * 2 + 1, tintColor);
    }
    crowns.instanceMatrix.needsUpdate = true;
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    crowns.computeBoundingSphere();
    group.add(crowns);
    disposables.push(crownGeo, crownMat);
  } else if (zone === 'volcano') {
    // Glowing Magma Geyser Vents & Obsidian Spires around perimeter
    const ventGeo = new THREE.CylinderGeometry(0.9, 1.6, 1.4, 7);
    const ventMat = new THREE.MeshStandardMaterial({
      color: 0x292524,
      emissive: 0xea580c,
      emissiveIntensity: 1.5,
      roughness: 0.45,
      flatShading: true,
    });
    const vents = new THREE.InstancedMesh(ventGeo, ventMat, 12);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.25;
      const r = ARENA_HALF + 3.5;
      const s = 1.1 + (i % 3) * 0.45;
      dummy.position.set(Math.cos(a) * r, 0.65 * s, Math.sin(a) * r);
      dummy.rotation.set(0, a, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      vents.setMatrixAt(i, dummy.matrix);
    }
    vents.instanceMatrix.needsUpdate = true;
    vents.computeBoundingSphere();
    group.add(vents);
    disposables.push(ventGeo, ventMat);
  }

  // Zone-Specific Interactive Tactical Objects Inside the Arena
  const pads: ZonePad[] = [];
  const barrels: ZoneBarrel[] = [];
  const animatedCores: THREE.Object3D[] = [];
  let holoBeacon: THREE.Object3D | null = null;

  if (zone === 'cyber') {
    // 2 Cyber Boost Jump Pads + Central Overhead Holographic Core
    const padCoords: [number, number][] = [
      [-10.5, -10.5],
      [10.5, 10.5],
    ];
    const padBaseGeo = new THREE.CylinderGeometry(2.1, 2.35, 0.16, 20);
    const padRingGeo = new THREE.TorusGeometry(1.7, 0.11, 8, 24);
    const padCoreGeo = new THREE.OctahedronGeometry(0.45, 0);
    const padBaseMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.85,
      roughness: 0.2,
      clearcoat: 0.8,
    });
    const padGlowMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 2.3,
      roughness: 0.15,
    });
    disposables.push(padBaseGeo, padRingGeo, padCoreGeo, padBaseMat, padGlowMat);

    for (const [px, pz] of padCoords) {
      const base = new THREE.Mesh(padBaseGeo, padBaseMat);
      base.position.set(px, 0.08, pz);
      group.add(base);

      const ring = new THREE.Mesh(padRingGeo, padGlowMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(px, 0.2, pz);
      group.add(ring);

      const core = new THREE.Mesh(padCoreGeo, padGlowMat);
      core.position.set(px, 0.95, pz);
      group.add(core);
      animatedCores.push(core);

      pads.push({ x: px, z: pz, radius: 2.15, kind: 'boost' });
    }

    // Floating overhead holographic beacon (does not block spawn at 0,0)
    const holoGroup = new THREE.Group();
    holoGroup.position.set(0, 7.6, 0);
    const hRingGeo = new THREE.TorusGeometry(2.8, 0.12, 8, 28);
    const hMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.55,
    });
    const h1 = new THREE.Mesh(hRingGeo, hMat);
    const h2 = new THREE.Mesh(hRingGeo, hMat);
    h2.rotation.x = Math.PI / 2;
    h2.scale.setScalar(0.72);
    holoGroup.add(h1, h2);
    group.add(holoGroup);
    holoBeacon = holoGroup;
    disposables.push(hRingGeo, hMat);
  } else if (zone === 'desert') {
    // 5 Shootable Explosive Fuel Barrels inside the arena
    const barrelPositions: [number, number][] = [
      [-4.5, -7.5],
      [4.5, 7.5],
      [-11.5, 2.5],
      [11.5, -2.5],
      [0, 16.5],
    ];
    const bGeo = new THREE.CylinderGeometry(0.58, 0.58, 1.45, 14);
    const bMat = new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.35,
      metalness: 0.65,
      roughness: 0.28,
      clearcoat: 0.75,
    });
    const stripeGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.24, 14);
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    disposables.push(bGeo, bMat, stripeGeo, stripeMat);

    for (const [bx, bz] of barrelPositions) {
      const mesh = new THREE.Mesh(bGeo, bMat);
      mesh.position.set(bx, 0.725, bz);
      mesh.castShadow = true;
      const stripe = new THREE.Mesh(stripeGeo, stripeMat);
      mesh.add(stripe);
      group.add(mesh);
      barrels.push({ x: bx, z: bz, active: true, mesh });
    }
  } else if (zone === 'ice') {
    // 3 Mirror-Glossy Ice Slick Speed Zones + 2 Cryo Shield Generators
    const slickCoords: [number, number][] = [
      [-5.2, 0],
      [5.2, 0],
      [0, -13.5],
    ];
    const slickGeo = new THREE.CircleGeometry(3.4, 24);
    const slickMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
      roughness: 0.04,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.9,
      transparent: true,
      opacity: 0.78,
    });
    disposables.push(slickGeo, slickMat);
    for (const [sx, sz] of slickCoords) {
      const m = new THREE.Mesh(slickGeo, slickMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(sx, 0.04, sz);
      group.add(m);
      pads.push({ x: sx, z: sz, radius: 3.35, kind: 'slick' });
    }

    const cryoCoords: [number, number][] = [
      [0, 14],
      [-15.5, -5.5],
    ];
    const auraGeo = new THREE.RingGeometry(2.4, 2.85, 24);
    const cryoColGeo = new THREE.OctahedronGeometry(0.6, 0);
    const cryoMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.8,
      roughness: 0.1,
      clearcoat: 1.0,
    });
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    disposables.push(auraGeo, cryoColGeo, cryoMat, auraMat);
    for (const [cx, cz] of cryoCoords) {
      const ring = new THREE.Mesh(auraGeo, auraMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(cx, 0.05, cz);
      group.add(ring);

      const core = new THREE.Mesh(cryoColGeo, cryoMat);
      core.scale.set(0.85, 1.8, 0.85);
      core.position.set(cx, 1.3, cz);
      group.add(core);
      animatedCores.push(core);

      pads.push({ x: cx, z: cz, radius: 2.95, kind: 'cryo' });
    }
  } else if (zone === 'jungle') {
    // 3 Healing Bio-Spore Flora Nodes + 4 Interior Mossy Ruin Columns
    const healCoords: [number, number][] = [
      [-10.5, 6.2],
      [10.5, -6.2],
      [0, -17.5],
    ];
    const healRingGeo = new THREE.RingGeometry(2.1, 2.55, 24);
    const healBloomGeo = new THREE.DodecahedronGeometry(0.55, 0);
    const healRingMat = new THREE.MeshBasicMaterial({
      color: 0x4ade80,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
    });
    const healBloomMat = new THREE.MeshPhysicalMaterial({
      color: 0x4ade80,
      emissive: 0x16a34a,
      emissiveIntensity: 1.9,
      roughness: 0.25,
      clearcoat: 0.7,
    });
    disposables.push(healRingGeo, healBloomGeo, healRingMat, healBloomMat);
    for (const [hx, hz] of healCoords) {
      const ring = new THREE.Mesh(healRingGeo, healRingMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(hx, 0.05, hz);
      group.add(ring);

      const bloom = new THREE.Mesh(healBloomGeo, healBloomMat);
      bloom.position.set(hx, 0.9, hz);
      group.add(bloom);
      animatedCores.push(bloom);

      pads.push({ x: hx, z: hz, radius: 2.6, kind: 'heal' });
    }

    // 4 Interior Ancient Mossy Pillars + Canopy Crowns
    const pillarCoords: [number, number][] = [
      [-11, -11],
      [11, 11],
      [-16, 10],
      [16, -10],
    ];
    const pTrunkGeo = new THREE.CylinderGeometry(0.75, 0.95, 5.2, 8);
    const pCrownGeo = new THREE.ConeGeometry(2.7, 2.1, 7);
    const pTrunkMat = new THREE.MeshStandardMaterial({
      color: 0x4b5340,
      roughness: 0.85,
      flatShading: true,
    });
    const pCrownMat = new THREE.MeshStandardMaterial({
      color: 0x2d8a3e,
      roughness: 0.75,
      flatShading: true,
    });
    disposables.push(pTrunkGeo, pCrownGeo, pTrunkMat, pCrownMat);
    for (const [px, pz] of pillarCoords) {
      const trunk = new THREE.Mesh(pTrunkGeo, pTrunkMat);
      trunk.position.set(px, 2.6, pz);
      trunk.castShadow = true;
      group.add(trunk);

      const crown = new THREE.Mesh(pCrownGeo, pCrownMat);
      crown.position.set(px, 5.6, pz);
      group.add(crown);

      colliders.push({
        minX: px - 0.9,
        maxX: px + 0.9,
        minY: 0,
        maxY: 5.2,
        minZ: pz - 0.9,
        maxZ: pz + 0.9,
      });
    }
  } else if (zone === 'volcano') {
    // 3 Active Lava Pools (Hazard) + 2 Thermal Air Geysers (Upward Launch)
    const lavaCoords: [number, number][] = [
      [-10.5, -5.5],
      [10.5, 5.5],
      [0, 14.5],
    ];
    const lavaGeo = new THREE.CircleGeometry(2.85, 24);
    const lavaMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 2.35,
      roughness: 0.25,
    });
    disposables.push(lavaGeo, lavaMat);
    for (const [lx, lz] of lavaCoords) {
      const pool = new THREE.Mesh(lavaGeo, lavaMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(lx, 0.04, lz);
      group.add(pool);
      pads.push({ x: lx, z: lz, radius: 2.8, kind: 'lava' });
    }

    const geyserCoords: [number, number][] = [
      [-10.5, 11],
      [10.5, -11],
    ];
    const gRingGeo = new THREE.TorusGeometry(1.75, 0.16, 8, 22);
    const gCoreGeo = new THREE.ConeGeometry(0.7, 1.4, 10);
    const gMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.0,
      roughness: 0.2,
    });
    disposables.push(gRingGeo, gCoreGeo, gMat);
    for (const [gx, gz] of geyserCoords) {
      const ring = new THREE.Mesh(gRingGeo, gMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(gx, 0.14, gz);
      group.add(ring);

      const plume = new THREE.Mesh(gCoreGeo, gMat);
      plume.position.set(gx, 0.75, gz);
      group.add(plume);
      animatedCores.push(plume);

      pads.push({ x: gx, z: gz, radius: 2.2, kind: 'geyser' });
    }
  }

  // Atmospheric Ambient Dust / Snow / Fireflies / Embers (1 single Points draw call)
  const maxAmbient = 150;
  const ambientGeo = new THREE.BufferGeometry();
  const ambientPositions = new Float32Array(maxAmbient * 3);
  for (let i = 0; i < maxAmbient; i++) {
    ambientPositions[i * 3] = (Math.random() - 0.5) * 54;
    ambientPositions[i * 3 + 1] = 0.5 + Math.random() * 9.5;
    ambientPositions[i * 3 + 2] = (Math.random() - 0.5) * 54;
  }
  ambientGeo.setAttribute('position', new THREE.BufferAttribute(ambientPositions, 3));
  ambientGeo.setDrawRange(0, Math.min(maxAmbient, ambientParticleCap));

  const ambientMat = new THREE.PointsMaterial({
    color: theme.particleColor,
    size: zone === 'ice' || zone === 'volcano' ? 0.17 : 0.13,
    transparent: true,
    opacity: zone === 'volcano' || zone === 'jungle' ? 0.72 : 0.55,
    depthWrite: false,
  });
  const ambientPoints = new THREE.Points(ambientGeo, ambientMat);
  group.add(ambientPoints);
  disposables.push(ambientGeo, ambientMat);

  scene.add(group);

  const spawnPoints: THREE.Vector3[] = [
    new THREE.Vector3(-21, 0, -21),
    new THREE.Vector3(21, 0, -21),
    new THREE.Vector3(-21, 0, 21),
    new THREE.Vector3(21, 0, 21),
    new THREE.Vector3(0, 0, -22),
    new THREE.Vector3(0, 0, 22),
    new THREE.Vector3(-22, 0, 0),
    new THREE.Vector3(22, 0, 0),
  ];

  return {
    id: zone,
    group,
    keyLight,
    accentHex: theme.accentHex,
    arenaHalfSize: ARENA_HALF,
    colliders,
    spawnPoints,
    pads,
    barrels,
    resetZoneInteractives: () => {
      for (let i = 0; i < barrels.length; i++) {
        barrels[i].active = true;
        barrels[i].mesh.visible = true;
      }
    },
    updateAtmosphere: (time: number, dt: number) => {
      sky.material.uniforms.uTime.value = time;
      if (holoBeacon) {
        holoBeacon.rotation.y = time * 0.65;
        holoBeacon.rotation.z = Math.sin(time * 0.5) * 0.2;
      }
      for (let i = 0; i < animatedCores.length; i++) {
        const core = animatedCores[i];
        core.rotation.y = time * 1.9 + i;
        core.position.y = 0.92 + Math.sin(time * 3.1 + i) * 0.14;
      }

      const posAttr = ambientGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const count = ambientGeo.drawRange.count;
      const vy =
        zone === 'ice'
          ? -1.4
          : zone === 'volcano'
            ? 1.95
            : zone === 'cyber'
              ? 0.75
              : 0.35;
      const vx = zone === 'desert' ? 1.8 : zone === 'jungle' ? 0.5 : 0.35;
      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        arr[idx] += vx * dt;
        arr[idx + 1] += vy * dt;
        if (arr[idx] > 27) arr[idx] = -27;
        if (arr[idx + 1] < 0.3) arr[idx + 1] = 10;
        if (arr[idx + 1] > 10.2) arr[idx + 1] = 0.4;
      }
      posAttr.needsUpdate = true;
    },
    setNormalMapsEnabled: (enabled: boolean) => {
      const s = enabled ? 1.45 : 0;
      groundMat.normalScale.set(s, s);
      coverMat.normalScale.set(s, s);
    },
    setAmbientParticleRatio: (cap: number) => {
      ambientGeo.setDrawRange(0, Math.min(maxAmbient, cap));
    },
    dispose: () => {
      scene.remove(group);
      disposables.forEach((d) => d.dispose());
    },
  };
}
