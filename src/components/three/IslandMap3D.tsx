import { useEffect, useRef, useState, type JSX } from 'react';
import * as THREE from 'three';
import { RotateCcw, Lock, Compass } from 'lucide-react';
import { REGIONS } from '../../data/regions';
import type { Language, RegionId } from '../../types/game';

export interface IslandMap3DProps {
  language: Language;
  unlockedSet: Set<RegionId>;
  unlockedStickers: RegionId[];
  selectedRegionId: RegionId | null;
  boatRegionId: RegionId;
  fullScreen?: boolean;
  onSelectRegion: (regionId: RegionId) => void;
}

interface WorldPoint {
  x: number;
  z: number;
}

/**
 * Accurate recognizable Indonesia geography in 2D map space (sx = East/West, sy = North/South).
 * After rotateX(-PI/2), worldX = sx, worldZ = -sy.
 */
interface LandmassPolygon {
  id: string;
  regionId: RegionId;
  points: [number, number][];
  height: number;
  mountains?: { x: number; z: number; r: number; h: number }[];
}

const INDONESIA_LANDMASSES: readonly LandmassPolygon[] = [
  // 1. Northern Sumatra (Aceh & Sumut — NW tip down to Lake Toba)
  {
    id: 'sumatra-north',
    regionId: 1,
    points: [
      [-15.2, 4.9],
      [-14.2, 5.2],
      [-12.6, 3.8],
      [-11.3, 2.2],
      [-11.9, 0.8],
      [-13.2, 1.9],
      [-14.5, 3.6],
    ],
    height: 0.42,
    mountains: [
      { x: -13.6, z: -3.2, r: 0.55, h: 0.72 },
      { x: -12.3, z: -2.0, r: 0.48, h: 0.62 },
    ],
  },
  // 2. Southern Sumatra (Sumbar, Riau, Sumsel, Lampung)
  {
    id: 'sumatra-south',
    regionId: 2,
    points: [
      [-11.3, 2.1],
      [-9.8, 0.9],
      [-8.5, -0.7],
      [-7.7, -2.5],
      [-8.6, -3.2],
      [-9.8, -1.9],
      [-11.1, -0.3],
      [-11.9, 0.8],
    ],
    height: 0.4,
    mountains: [
      { x: -10.3, z: 0.2, r: 0.5, h: 0.68 },
      { x: -9.1, z: 1.5, r: 0.45, h: 0.58 },
    ],
  },
  // 3. Western Java (Banten, Jakarta, Jawa Barat)
  {
    id: 'java-west',
    regionId: 3,
    points: [
      [-7.3, -3.5],
      [-5.9, -3.1],
      [-3.8, -3.4],
      [-3.7, -4.4],
      [-5.6, -4.5],
      [-7.1, -4.2],
    ],
    height: 0.36,
    mountains: [{ x: -5.3, z: 3.9, r: 0.46, h: 0.66 }],
  },
  // 4. Central & East Java + Madura
  {
    id: 'java-east',
    regionId: 4,
    points: [
      [-3.8, -3.4],
      [-1.5, -3.6],
      [0.6, -4.0],
      [0.9, -4.8],
      [-1.2, -5.0],
      [-3.7, -4.4],
    ],
    height: 0.38,
    mountains: [
      { x: -2.2, z: 4.2, r: 0.44, h: 0.65 },
      { x: -0.3, z: 4.5, r: 0.42, h: 0.62 },
    ],
  },
  // 5. Bali
  {
    id: 'bali',
    regionId: 5,
    points: [
      [1.2, -4.3],
      [2.15, -4.25],
      [2.3, -4.95],
      [1.45, -5.15],
    ],
    height: 0.34,
    mountains: [{ x: 1.75, z: 4.6, r: 0.34, h: 0.54 }],
  },
  // 6a. Lombok & Sumbawa (NTB)
  {
    id: 'ntb',
    regionId: 6,
    points: [
      [2.6, -4.45],
      [4.5, -4.5],
      [4.7, -5.15],
      [2.75, -5.15],
    ],
    height: 0.32,
  },
  // 6b. Flores, Komodo & Timor (NTT)
  {
    id: 'ntt',
    regionId: 6,
    points: [
      [5.0, -4.5],
      [7.4, -4.4],
      [7.6, -5.15],
      [5.1, -5.25],
    ],
    height: 0.34,
    mountains: [{ x: 6.2, z: 4.8, r: 0.38, h: 0.52 }],
  },
  {
    id: 'timor',
    regionId: 6,
    points: [
      [6.1, -5.6],
      [8.0, -5.3],
      [8.1, -6.0],
      [6.0, -6.2],
    ],
    height: 0.3,
  },
  // 7. Kalimantan (Borneo — unmistakable big broad island in upper center!)
  {
    id: 'kalimantan',
    regionId: 7,
    points: [
      [-4.9, 1.4],
      [-3.1, 3.1],
      [-0.6, 4.3],
      [1.1, 3.6],
      [1.5, 1.5],
      [0.6, -0.9],
      [-1.0, -1.6],
      [-3.4, -1.4],
      [-4.8, -0.2],
    ],
    height: 0.44,
    mountains: [
      { x: -1.4, z: -2.2, r: 0.65, h: 0.72 },
      { x: -2.8, z: -0.6, r: 0.52, h: 0.54 },
    ],
  },
  // 8. Sulawesi (UNMISTAKABLE 4-armed K / orchid silhouette!)
  {
    id: 'sulawesi',
    regionId: 8,
    points: [
      // South leg up to central torso
      [2.4, -2.5],
      [3.1, -2.5],
      [3.2, -0.9],
      // Southeast arm
      [4.5, -2.2],
      [5.1, -1.7],
      [3.9, -0.2],
      // East arm
      [5.4, 0.6],
      [5.2, 1.2],
      [3.6, 0.7],
      // Long curved North peninsula (Minahasa / Manado)
      [3.7, 2.2],
      [5.9, 2.7],
      [6.2, 2.1],
      [4.4, 1.7],
      // Back down west coast
      [3.0, 2.2],
      [2.5, 0.3],
      [2.2, -1.4],
    ],
    height: 0.38,
    mountains: [{ x: 3.1, z: 0.4, r: 0.42, h: 0.6 }],
  },
  // 9a. Maluku — Halmahera (mini K-shape!)
  {
    id: 'maluku-north',
    regionId: 9,
    points: [
      [7.1, 2.7],
      [7.8, 2.7],
      [7.7, 1.6],
      [8.6, 1.9],
      [8.7, 1.3],
      [7.7, 1.0],
      [7.9, -0.1],
      [7.2, -0.1],
      [7.1, 1.2],
    ],
    height: 0.34,
  },
  // 9b. Maluku — Seram & Buru
  {
    id: 'maluku-south',
    regionId: 9,
    points: [
      [6.8, -1.5],
      [8.9, -1.3],
      [9.1, -2.1],
      [6.9, -2.2],
    ],
    height: 0.32,
  },
  // 10. Papua (UNMISTAKABLE Kepala Burung / Bird's Head + broad eastern body!)
  {
    id: 'papua',
    regionId: 10,
    points: [
      // Bird's Head (Sorong / Raja Ampat)
      [9.4, 1.2],
      [10.7, 1.4],
      [11.3, 0.4],
      // Cenderawasih Bay neck
      [11.9, 0.0],
      // Broad northern coast
      [13.4, 0.5],
      [15.4, 0.0],
      [15.6, -2.8],
      // Southern bulge (Merauke / Asmat)
      [13.8, -3.1],
      [12.1, -2.0],
      [10.8, -1.2],
      [10.2, -0.5],
      [9.5, 0.2],
    ],
    height: 0.46,
    mountains: [
      { x: 13.2, z: 0.8, r: 0.68, h: 0.92 }, // Puncak Jaya / Jayawijaya snow peak!
      { x: 14.3, z: 1.4, r: 0.54, h: 0.72 },
    ],
  },
];

// Exact geographic pin coordinates on each real Indonesian island!
const REGION_WORLD_POS: Record<RegionId, WorldPoint> = {
  1: { x: -13.0, z: -2.9 }, // Aceh & Sumut (Lake Toba)
  2: { x: -9.8, z: 0.7 }, // Sumbar & Sumsel (Padang / Palembang)
  3: { x: -5.4, z: 3.8 }, // Jakarta & Jawa Barat
  4: { x: -1.7, z: 4.2 }, // Jateng, Jogja, Jatim
  5: { x: 1.75, z: 4.7 }, // Bali
  6: { x: 5.5, z: 4.85 }, // Nusa Tenggara (Komodo / Flores)
  7: { x: -1.8, z: -0.9 }, // Kalimantan
  8: { x: 3.3, z: -0.2 }, // Sulawesi
  9: { x: 7.7, z: 0.8 }, // Maluku
  10: { x: 12.9, z: 0.9 }, // Papua
};

function createExtrudedIsland(
  points: [number, number][],
  depth: number,
  bevelSize: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = (prev[0] + curr[0]) / 2;
    const midY = (prev[1] + curr[1]) / 2;
    if (i === 1) {
      shape.lineTo(midX, midY);
    } else {
      shape.quadraticCurveTo(prev[0], prev[1], midX, midY);
    }
  }
  const last = points[points.length - 1];
  const first = points[0];
  shape.quadraticCurveTo(last[0], last[1], (last[0] + first[0]) / 2, (last[1] + first[1]) / 2);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function buildPinisiBoat(): THREE.Group {
  const boat = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xc97b3e,
    roughness: 0.52,
    metalness: 0.06,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xff6e42,
    roughness: 0.48,
  });
  const sailMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  const mastMat = new THREE.MeshStandardMaterial({
    color: 0x7c4a21,
    roughness: 0.72,
  });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.34, 0.5), hullMat);
  hull.position.y = 0.17;
  hull.castShadow = true;
  boat.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.52, 4), hullMat);
  bow.rotation.z = -Math.PI / 2;
  bow.rotation.x = Math.PI / 4;
  bow.position.set(0.82, 0.2, 0);
  bow.castShadow = true;
  boat.add(bow);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.4), trimMat);
  cabin.position.set(-0.34, 0.4, 0);
  cabin.castShadow = true;
  boat.add(cabin);

  const frontMast = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 1.32, 8), mastMat);
  frontMast.position.set(0.28, 0.9, 0);
  frontMast.castShadow = true;
  boat.add(frontMast);

  const rearMast = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 1.04, 8), mastMat);
  rearMast.position.set(-0.22, 0.78, 0);
  rearMast.castShadow = true;
  boat.add(rearMast);

  const mainSailShape = new THREE.Shape();
  mainSailShape.moveTo(0, 0);
  mainSailShape.lineTo(0.66, 0.14);
  mainSailShape.quadraticCurveTo(0.34, 0.6, 0, 1.04);
  mainSailShape.closePath();
  const mainSail = new THREE.Mesh(new THREE.ShapeGeometry(mainSailShape), sailMat);
  mainSail.position.set(0.3, 0.38, 0.02);
  mainSail.castShadow = true;
  boat.add(mainSail);

  const rearSailShape = new THREE.Shape();
  rearSailShape.moveTo(0, 0);
  rearSailShape.lineTo(0.48, 0.1);
  rearSailShape.quadraticCurveTo(0.24, 0.46, 0, 0.8);
  rearSailShape.closePath();
  const rearSail = new THREE.Mesh(new THREE.ShapeGeometry(rearSailShape), sailMat);
  rearSail.position.set(-0.2, 0.38, 0.02);
  rearSail.castShadow = true;
  boat.add(rearSail);

  const redFlag = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.085, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.5 })
  );
  redFlag.position.set(0.42, 1.5, 0);
  const whiteFlag = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.085, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
  );
  whiteFlag.position.set(0.42, 1.415, 0);
  boat.add(redFlag, whiteFlag);

  return boat;
}

function buildFluffyCloud(): THREE.Group {
  const cloud = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
  });
  const spheres = [
    { x: 0, y: 0, z: 0, r: 0.65 },
    { x: 0.58, y: -0.06, z: 0.06, r: 0.48 },
    { x: -0.55, y: -0.08, z: -0.05, r: 0.5 },
    { x: 0.18, y: 0.22, z: -0.1, r: 0.44 },
  ];
  for (const s of spheres) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(s.r, 12, 10), mat);
    m.position.set(s.x, s.y, s.z);
    m.scale.set(1.22, 0.72, 0.88);
    cloud.add(m);
  }
  return cloud;
}

export function IslandMap3D({
  language,
  unlockedSet,
  unlockedStickers,
  selectedRegionId,
  boatRegionId,
  fullScreen = false,
  onSelectRegion,
}: IslandMap3DProps): JSX.Element {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);
  const [hoveredRegionId, setHoveredRegionId] = useState<RegionId | null>(null);

  const onSelectRef = useRef(onSelectRegion);
  onSelectRef.current = onSelectRegion;

  const boatTargetRef = useRef<WorldPoint>(REGION_WORLD_POS[boatRegionId] ?? REGION_WORLD_POS[1]);
  const selectedIdRef = useRef<RegionId | null>(selectedRegionId);
  selectedIdRef.current = selectedRegionId;

  const cameraResetRef = useRef<(() => void) | null>(null);
  const cameraFocusRef = useRef<((regionId: RegionId) => void) | null>(null);

  useEffect(() => {
    boatTargetRef.current = REGION_WORLD_POS[boatRegionId] ?? REGION_WORLD_POS[1];
    if (selectedRegionId) {
      cameraFocusRef.current?.(selectedRegionId);
    }
  }, [boatRegionId, selectedRegionId]);

  const unlockedKey = Array.from(unlockedSet).sort((a, b) => a - b).join(',');
  const stickerKey = [...unlockedStickers].sort((a, b) => a - b).join(',');

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setWebglReady(false);
        return;
      }
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'default',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    setWebglReady(true);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    container.innerHTML = '';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x88dcff);
    scene.fog = new THREE.Fog(0x88dcff, 34, 72);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 140);

    // Bright sunlit tropical Ghibli daylight
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1ca3be, 1.15);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff5d6, 1.55);
    sunLight.position.set(16, 26, 18);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 75;
    sunLight.shadow.camera.left = -24;
    sunLight.shadow.camera.right = 24;
    sunLight.shadow.camera.top = 16;
    sunLight.shadow.camera.bottom = -16;
    sunLight.shadow.bias = -0.0006;
    scene.add(sunLight);

    // Vibrant animated turquoise tropical sea
    const oceanGeo = new THREE.PlaneGeometry(86, 48, 52, 28);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanBaseY = new Float32Array(oceanGeo.attributes.position.count);
    for (let i = 0; i < oceanBaseY.length; i++) {
      oceanBaseY[i] = oceanGeo.attributes.position.getY(i);
    }
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x1eb3cc,
      roughness: 0.28,
      metalness: 0.12,
      flatShading: true,
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.receiveShadow = true;
    scene.add(oceanMesh);

    // Interactive real-geography extruded Indonesian islands!
    const interactiveMeshes: THREE.Object3D[] = [];
    const beacons = new Map<RegionId, THREE.Group>();
    const rings = new Map<RegionId, THREE.Mesh>();
    const stickerSet = new Set<RegionId>(unlockedStickers);

    for (const landmass of INDONESIA_LANDMASSES) {
      const unlocked = unlockedSet.has(landmass.regionId);
      const group = new THREE.Group();

      // Shallow turquoise reef glow halo under coastline
      const reefGeo = createExtrudedIsland(landmass.points, 0.05, 0.36);
      const reefMat = new THREE.MeshBasicMaterial({
        color: unlocked ? 0x5be3eb : 0x76c9d8,
        transparent: true,
        opacity: 0.55,
      });
      const reef = new THREE.Mesh(reefGeo, reefMat);
      reef.position.y = 0.03;
      group.add(reef);

      // Golden sandy beach shelf
      const beachGeo = createExtrudedIsland(landmass.points, 0.22, 0.16);
      const beachMat = new THREE.MeshStandardMaterial({
        color: unlocked ? 0xffe29a : 0xd5dce0,
        roughness: 0.78,
      });
      const beach = new THREE.Mesh(beachGeo, beachMat);
      beach.position.y = 0.04;
      beach.receiveShadow = true;
      beach.castShadow = true;
      beach.userData.regionId = landmass.regionId;
      group.add(beach);
      interactiveMeshes.push(beach);

      // Lush emerald green island interior raised above beach
      const lushGeo = createExtrudedIsland(landmass.points, landmass.height, 0.03);
      const lushMat = new THREE.MeshStandardMaterial({
        color: unlocked ? 0x57c759 : 0x99b3ad,
        roughness: 0.72,
      });
      const lush = new THREE.Mesh(lushGeo, lushMat);
      lush.position.y = 0.18;
      lush.scale.set(0.95, 1, 0.94);
      lush.receiveShadow = true;
      lush.castShadow = true;
      lush.userData.regionId = landmass.regionId;
      group.add(lush);
      interactiveMeshes.push(lush);

      // Sculpted volcanic peaks & highland forests
      if (landmass.mountains) {
        for (const mt of landmass.mountains) {
          const isSnowPeak = landmass.regionId === 10 && mt.h > 0.8;
          const cone = new THREE.Mesh(
            new THREE.ConeGeometry(mt.r, mt.h, 7),
            new THREE.MeshStandardMaterial({
              color: unlocked ? (isSnowPeak ? 0x3b8e4f : 0x3da84a) : 0x869e99,
              roughness: 0.78,
              flatShading: true,
            })
          );
          cone.position.set(mt.x, 0.52 + mt.h / 2, mt.z);
          cone.castShadow = true;
          cone.userData.regionId = landmass.regionId;
          group.add(cone);
          interactiveMeshes.push(cone);

          if (isSnowPeak && unlocked) {
            const snowCap = new THREE.Mesh(
              new THREE.ConeGeometry(mt.r * 0.38, mt.h * 0.34, 7),
              new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
            );
            snowCap.position.set(mt.x, 0.52 + mt.h * 0.84, mt.z);
            group.add(snowCap);
          }
        }
      }

      scene.add(group);
    }

    // Glowing floating beacons & star crowns on all 10 Nusantara regions
    for (const region of REGIONS) {
      const unlocked = unlockedSet.has(region.id);
      const hasSticker = stickerSet.has(region.id);
      const pt = REGION_WORLD_POS[region.id];

      const beaconGroup = new THREE.Group();
      beaconGroup.position.set(pt.x, 0.85, pt.z);

      // Floating diamond / star marker
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(unlocked ? 0.38 : 0.24, 0),
        new THREE.MeshStandardMaterial({
          color: hasSticker ? 0xffca3a : unlocked ? 0xff6e42 : 0xb0c4ce,
          emissive: hasSticker ? 0xd99b00 : unlocked ? 0xcc481f : 0x000000,
          emissiveIntensity: unlocked ? 0.35 : 0,
          roughness: 0.25,
          metalness: 0.2,
        })
      );
      gem.castShadow = true;
      gem.userData.regionId = region.id;
      beaconGroup.add(gem);
      interactiveMeshes.push(gem);

      // Selection pulse ring
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.65, 0.92, 28),
        new THREE.MeshBasicMaterial({
          color: 0xffd23f,
          transparent: true,
          opacity: 0.95,
          side: THREE.DoubleSide,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(pt.x, 0.72, pt.z);
      ring.visible = selectedIdRef.current === region.id;
      scene.add(ring);
      rings.set(region.id, ring);

      scene.add(beaconGroup);
      beacons.set(region.id, beaconGroup);
    }

    // Dashed sailing route pearls across Nusantara seas
    const routePts = REGIONS.map((r) => {
      const p = REGION_WORLD_POS[r.id];
      return new THREE.Vector3(p.x, 0.16, p.z + 1.2);
    });
    const curve = new THREE.CatmullRomCurve3(routePts);
    const pearlGeo = new THREE.SphereGeometry(0.12, 8, 8);
    const pearlMat = new THREE.MeshStandardMaterial({ color: 0xfff8dc, roughness: 0.4 });
    for (let i = 0; i <= 58; i++) {
      const pt = curve.getPoint(i / 58);
      const pearl = new THREE.Mesh(pearlGeo, pearlMat);
      pearl.position.copy(pt);
      scene.add(pearl);
    }

    // 3D Pinisi Sailboat
    const pinisi = buildPinisiBoat();
    const startPt = boatTargetRef.current;
    pinisi.position.set(startPt.x, 0.15, startPt.z + 1.65);
    scene.add(pinisi);

    // Fluffy sunlit tropical clouds drifting gently
    const clouds: { mesh: THREE.Group; speed: number; baseY: number }[] = [];
    for (let i = 0; i < 8; i++) {
      const cloud = buildFluffyCloud();
      const baseY = 5.6 + (i % 3) * 0.9;
      cloud.position.set(-22 + i * 6.5, baseY, -7 + (i % 3) * 6.5);
      scene.add(cloud);
      clouds.push({ mesh: cloud, speed: 0.16 + (i % 3) * 0.06, baseY });
    }

    // Smooth camera framing the iconic Indonesia archipelago (default starts focused nicely on Sumatra & Java!)
    const isNarrow = width < 560;
    const initialX = Math.max(-11.5, Math.min(11.5, startPt.x * 0.72));
    const camState = {
      targetX: initialX,
      targetZ: 1.0,
      desiredTargetX: initialX,
      desiredTargetZ: 1.0,
      pitch: isNarrow ? 0.68 : 0.62,
      desiredPitch: isNarrow ? 0.68 : 0.62,
      distance: isNarrow ? 18.5 : 23.5,
      desiredDistance: isNarrow ? 18.5 : 23.5,
    };

    cameraFocusRef.current = (regionId: RegionId) => {
      const pt = REGION_WORLD_POS[regionId];
      camState.desiredTargetX = Math.max(-13, Math.min(13, pt.x));
      camState.desiredTargetZ = Math.max(-2, Math.min(4.5, pt.z));
      camState.desiredDistance = isNarrow ? 15.5 : 18.5;
    };

    cameraResetRef.current = () => {
      camState.desiredTargetX = 0;
      camState.desiredTargetZ = 0.8;
      camState.desiredPitch = width < 560 ? 0.72 : 0.64;
      camState.desiredDistance = width < 560 ? 25.0 : 27.0;
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let isDragging = false;
    let dragDist = 0;
    let lastX = 0;
    let lastY = 0;

    const pickRegionAt = (clientX: number, clientY: number): RegionId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.regionId as RegionId | undefined) ?? null;
      }
      return null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        dragDist += Math.hypot(dx, dy);

        camState.desiredTargetX = Math.max(
          -15,
          Math.min(15, camState.desiredTargetX - dx * 0.038)
        );
        camState.desiredTargetZ = Math.max(
          -4.5,
          Math.min(5.5, camState.desiredTargetZ - dy * 0.028)
        );
      } else if (e.pointerType === 'mouse') {
        const hovered = pickRegionAt(e.clientX, e.clientY);
        setHoveredRegionId(hovered);
        renderer.domElement.style.cursor = hovered ? 'pointer' : 'grab';
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      renderer.domElement.releasePointerCapture?.(e.pointerId);
      if (dragDist < 10) {
        const picked = pickRegionAt(e.clientX, e.clientY);
        if (picked) onSelectRef.current(picked);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointercancel', handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let animFrameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const motion = prefersReducedMotion ? 0.15 : 1;

      const posAttr = oceanGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const wave =
          Math.sin(vx * 0.34 + t * 1.2 * motion) * 0.09 +
          Math.cos(vz * 0.42 + t * 0.95 * motion) * 0.07;
        posAttr.setY(i, oceanBaseY[i] + wave * motion);
      }
      posAttr.needsUpdate = true;

      beacons.forEach((group, regionId) => {
        const isSel = selectedIdRef.current === regionId;
        group.rotation.y = t * 1.4 * motion + regionId;
        group.position.y = (isSel ? 1.55 : 1.18) + Math.sin(t * 2.4 * motion + regionId) * 0.12;
        const scale = isSel ? 1.35 : 1;
        group.scale.set(scale, scale, scale);

        const ring = rings.get(regionId);
        if (ring) {
          ring.visible = isSel;
          if (isSel) {
            const rs = 1 + Math.sin(t * 3.2 * motion) * 0.08;
            ring.scale.set(rs, rs, 1);
          }
        }
      });

      const desiredX = boatTargetRef.current.x;
      const desiredZ = boatTargetRef.current.z + 1.65;
      const dx = desiredX - pinisi.position.x;
      const dz = desiredZ - pinisi.position.z;
      pinisi.position.x += dx * 0.05;
      pinisi.position.z += dz * 0.05;
      pinisi.position.y = 0.14 + Math.sin(t * 2.3 * motion) * 0.06;
      pinisi.rotation.z = Math.sin(t * 1.9 * motion) * 0.06;
      if (Math.hypot(dx, dz) > 0.08) {
        const heading = Math.atan2(-dz, dx);
        pinisi.rotation.y += (heading - pinisi.rotation.y) * 0.08;
      }

      for (const c of clouds) {
        c.mesh.position.x += c.speed * 0.014 * motion;
        if (c.mesh.position.x > 25) c.mesh.position.x = -25;
        c.mesh.position.y = c.baseY + Math.sin(t * 0.65 * motion + c.mesh.position.x) * 0.1;
      }

      camState.targetX += (camState.desiredTargetX - camState.targetX) * 0.08;
      camState.targetZ += (camState.desiredTargetZ - camState.targetZ) * 0.08;
      camState.pitch += (camState.desiredPitch - camState.pitch) * 0.08;
      camState.distance += (camState.desiredDistance - camState.distance) * 0.08;

      const camY = Math.sin(camState.pitch) * camState.distance;
      const camZ = camState.targetZ + Math.cos(camState.pitch) * camState.distance;
      camera.position.set(camState.targetX, camY, camZ);
      camera.lookAt(camState.targetX, 0.2, camState.targetZ);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointercancel', handlePointerUp);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [unlockedKey, stickerKey]);

  const isId = language === 'id';
  const activeHoverRegion = hoveredRegionId
    ? REGIONS.find((r) => r.id === hoveredRegionId) ?? null
    : null;

  return (
    <section
      aria-label={isId ? 'Peta Laut Nusantara' : 'Nusantara Sea Map'}
      className={
        fullScreen
          ? 'relative w-full h-full overflow-hidden'
          : 'relative w-full h-72 sm:h-96 rounded-3xl overflow-hidden border'
      }
      style={{
        background: 'linear-gradient(180deg, #88DCFF 0%, #27BCD4 100%)',
      }}
    >
      <div
        ref={containerRef}
        data-testid="island-map-3d-canvas"
        className="absolute inset-0 w-full h-full"
      />

      {!webglReady && (
        <div className="absolute inset-0 flex flex-wrap items-center justify-center gap-2 p-4">
          {REGIONS.map((region) => {
            const unlocked = unlockedSet.has(region.id);
            return (
              <button
                key={`fallback-pin-${region.id}`}
                type="button"
                onClick={() => onSelectRegion(region.id)}
                className="w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-bold shadow-md cursor-pointer"
                style={{
                  backgroundColor: unlocked ? '#FFFFFF' : '#D5E5EE',
                  borderColor: unlocked ? '#FF6E42' : '#9EB5C2',
                  color: 'var(--color-ink)',
                }}
                aria-label={`${region.id}. ${region.name[language]}`}
              >
                {unlocked ? region.id : <Lock className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      )}

      {/* Compact top-center floating island banner + overview button */}
      <div className="pointer-events-none absolute inset-x-3 top-20 sm:top-22 flex items-center justify-between gap-2 z-10 max-w-5xl mx-auto">
        <div
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-md"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            color: 'var(--color-ink)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <Compass className="w-4 h-4 text-[#FF6E42]" />
          <span>
            {activeHoverRegion
              ? `${activeHoverRegion.id}. ${activeHoverRegion.name[language]}`
              : isId
                ? 'Geser Peta Indonesia 3D · Ketuk pulau untuk berlayar!'
                : 'Drag 3D Indonesia Map · Tap an island to sail!'}
          </span>
        </div>

        {webglReady && (
          <button
            type="button"
            onClick={() => cameraResetRef.current?.()}
            className="pointer-events-auto btn-toy-cloud inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer"
            aria-label={isId ? 'Lihat seluruh Indonesia' : 'View all of Indonesia'}
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#18A4BC]" />
            <span>{isId ? 'Lihat Semua' : 'Full Map'}</span>
          </button>
        )}
      </div>
    </section>
  );
}
