import {
  InstancedMesh3D,
  Mesh3D,
  Node3D,
  PointLight3D,
  Points3D,
  clamp,
  createMaterial,
  geoBox,
  geoCone,
  geoCylinder,
  geoPlane,
  geoSphere,
  lerp,
  lerpRGB,
  parseRGB
} from './gl.js';
import {
  createBallastTexture,
  createBarkTexture,
  createBasketballCourtTexture,
  createBasketballTexture,
  createBrushedSteelTexture,
  createConcreteTexture,
  createContactShadowTexture,
  createCorrugatedRoofTexture,
  createFoliageTexture,
  createJailBlockTexture,
  createKioskTexture,
  createLedBoardTexture,
  createMarbleTexture,
  createPlatformPaverTexture,
  createRoadAsphaltTexture,
  createRockTexture,
  createSidewalkTexture,
  createSkyscraperFacadePair,
  createSkyscraperFacadeTexture,
  createStationSignTexture,
  createStorefrontSignTexture,
  createTactileTexture,
  createTerrainTexture,
  createWaterTexture,
  createWoodPlankTexture
} from './textures.js';

export const STATION_SPECS = [
  {
    id: 'hit-avenue',
    name: 'Hit Avenue',
    short: 'HIT AVE',
    subtitle: 'Trains to Nowhere',
    weatherLabel: 'AUTUMN DUSK',
    zoneTag: 'AUTUMN WOODS',
    accent: '#e5833b',
    z: 0,
    zMin: -36,
    zMax: 36,
    canopySide: -1,
    openEast: false,
    paverStyle: 'autumn',
    image: '/nowhere-line/assets/hit-avenue.jpg',
    description: 'Golden sunset through crimson maples, Victorian lamps, and turquoise steel canopies.',
    led: ['Dreamliner', '2 Min', 'Downtown Exp', '5 Min'],
    skyTop: parseRGB('#24304c'), skyMid: parseRGB('#cb6740'), skyHor: parseRGB('#ffbf6e'),
    cloudCol: parseRGB('#ffbe88'), cloudDensity: 0.45,
    fogColor: parseRGB('#7d4f3d'), fogDensity: 0.0040,
    sunColor: parseRGB('#ffad60'), sunIntensity: 2.35, sunDir: [0.38, 0.34, 0.86],
    hemiSky: parseRGB('#ffd6ad'), hemiGround: parseRGB('#3b2822'), hemiIntensity: 0.85,
    groundCol: parseRGB('#34281f')
  },
  {
    id: 'amber-crossing',
    name: 'Amber Crossing',
    short: 'AMBER XING',
    subtitle: 'Historic River Junction',
    weatherLabel: 'GOLDEN HOUR',
    zoneTag: 'RIVER JUNCTION',
    accent: '#f59e0b',
    z: 360,
    zMin: 324,
    zMax: 396,
    canopySide: 1,
    openEast: false,
    paverStyle: 'autumn',
    image: '/nowhere-line/assets/amber-crossing.jpg',
    description: 'Brick clocktower junction with an iron footbridge spanning the tracks over the valley.',
    led: ['Dream Alley', '2 Min', 'Harbor Pier', '6 Min'],
    skyTop: parseRGB('#2e4c7a'), skyMid: parseRGB('#d68b52'), skyHor: parseRGB('#ffe09c'),
    cloudCol: parseRGB('#ffe8c4'), cloudDensity: 0.35,
    fogColor: parseRGB('#9a7b63'), fogDensity: 0.0028,
    sunColor: parseRGB('#ffd08a'), sunIntensity: 2.65, sunDir: [0.32, 0.48, 0.82],
    hemiSky: parseRGB('#ffe4bf'), hemiGround: parseRGB('#42352a'), hemiIntensity: 0.95,
    groundCol: parseRGB('#3b3727')
  },
  {
    id: 'dream-alley',
    name: 'Dream Alley',
    short: 'DREAM ALLEY',
    subtitle: 'Hudson Bergen Light Rail',
    weatherLabel: 'CLEAR SUMMER',
    zoneTag: 'PALISADES VALLEY',
    accent: '#38bdf8',
    z: 720,
    zMin: 684,
    zMax: 756,
    canopySide: -1,
    openEast: false,
    paverStyle: 'summer',
    image: '/nowhere-line/assets/dream-alley.jpg',
    description: 'Bright summer sunlight, lush rolling valley hills, and crisp Hudson-Bergen canopies.',
    led: ['Harbor Pier', 'SOON', 'Downtown Exp', '4 Min'],
    skyTop: parseRGB('#276ad4'), skyMid: parseRGB('#6db4f5'), skyHor: parseRGB('#cfe9ff'),
    cloudCol: parseRGB('#ffffff'), cloudDensity: 0.32,
    fogColor: parseRGB('#a8d3f6'), fogDensity: 0.0020,
    sunColor: parseRGB('#fff8e6'), sunIntensity: 3.0, sunDir: [0.35, 0.82, 0.45],
    hemiSky: parseRGB('#c2e2ff'), hemiGround: parseRGB('#495c3c'), hemiIntensity: 1.15,
    groundCol: parseRGB('#2e4228')
  },
  {
    id: 'harbor-pier',
    name: 'Harbor Pier',
    short: 'HARBOR PIER',
    subtitle: 'Bayfront Promenade',
    weatherLabel: 'COASTAL BREEZE',
    zoneTag: 'BAY WATERFRONT',
    accent: '#06b6d4',
    z: 1080,
    zMin: 1044,
    zMax: 1116,
    canopySide: -1,
    openEast: true, // Open promenade directly onto wooden waterfront pier!
    paverStyle: 'summer',
    image: '/nowhere-line/assets/harbor-pier.jpg',
    description: 'Walk straight off the platform onto the timber boardwalk overlooking sailboats and the lighthouse.',
    led: ['Downtown Central', '2 Min', 'Midtown Plaza', '5 Min'],
    skyTop: parseRGB('#1d5bb8'), skyMid: parseRGB('#5aa6e8'), skyHor: parseRGB('#c7ecff'),
    cloudCol: parseRGB('#f4faff'), cloudDensity: 0.36,
    fogColor: parseRGB('#95c8e8'), fogDensity: 0.0021,
    sunColor: parseRGB('#fff6de'), sunIntensity: 2.85, sunDir: [0.55, 0.72, 0.42],
    hemiSky: parseRGB('#b8e2ff'), hemiGround: parseRGB('#2c485e'), hemiIntensity: 1.1,
    groundCol: parseRGB('#2f4438')
  },
  {
    id: 'downtown-central',
    name: 'Downtown Central',
    short: 'DOWNTOWN',
    subtitle: 'Nowhere City Metropolis',
    weatherLabel: 'CITY TWILIGHT',
    zoneTag: 'DOWNTOWN CITY',
    accent: '#fb923c',
    z: 1440,
    zMin: 1404,
    zMax: 1476,
    canopySide: -1,
    openEast: true, // Wide open plaza directly into the full walkable Downtown City!
    paverStyle: 'city',
    image: '/nowhere-line/assets/downtown-central.jpg',
    description: 'Step straight off the platform into Downtown City — skyscrapers, Apex Coffee, City Fountain, and live avenues.',
    led: ['Midtown Plaza', '1 Min', 'Mountain Exp', '6 Min'],
    skyTop: parseRGB('#182442'), skyMid: parseRGB('#544875'), skyHor: parseRGB('#e58c65'),
    cloudCol: parseRGB('#d89c88'), cloudDensity: 0.44,
    fogColor: parseRGB('#4d4660'), fogDensity: 0.0026,
    sunColor: parseRGB('#ffbe88'), sunIntensity: 2.15, sunDir: [-0.45, 0.34, 0.82],
    hemiSky: parseRGB('#a8b4d8'), hemiGround: parseRGB('#2a2834'), hemiIntensity: 0.95,
    groundCol: parseRGB('#2c3038')
  },
  {
    id: 'midtown-plaza',
    name: 'Midtown Plaza',
    short: 'MIDTOWN',
    subtitle: 'Financial & Arts District',
    weatherLabel: 'NEON DUSK',
    zoneTag: 'MIDTOWN SKYLINE',
    accent: '#a855f7',
    z: 1800,
    zMin: 1764,
    zMax: 1836,
    canopySide: -1,
    openEast: true, // Connected directly to North Nowhere Boulevard!
    paverStyle: 'city',
    image: '/nowhere-line/assets/midtown-plaza.jpg',
    description: 'Upper metropolis hub beneath the Transit HQ Tower with glass skybridge and bustling boulevard.',
    led: ['Pinecrest Ridge', '3 Min', 'Mountain Terrain', '7 Min'],
    skyTop: parseRGB('#131b34'), skyMid: parseRGB('#3a355c'), skyHor: parseRGB('#9e6878'),
    cloudCol: parseRGB('#9e88a6'), cloudDensity: 0.48,
    fogColor: parseRGB('#39364f'), fogDensity: 0.0032,
    sunColor: parseRGB('#e2a696'), sunIntensity: 1.75, sunDir: [-0.52, 0.32, 0.79],
    hemiSky: parseRGB('#8e9ac4'), hemiGround: parseRGB('#222230'), hemiIntensity: 0.9,
    groundCol: parseRGB('#282b33')
  },
  {
    id: 'pinecrest-ridge',
    name: 'Pinecrest Ridge',
    short: 'PINECREST',
    subtitle: 'Highland Timber Canyon',
    weatherLabel: 'ALPINE MIST',
    zoneTag: 'PINE CANYON',
    accent: '#34d399',
    z: 2160,
    zMin: 2124,
    zMax: 2196,
    canopySide: 1,
    openEast: false,
    paverStyle: 'rain',
    image: '/nowhere-line/assets/pinecrest-ridge.jpg',
    description: 'Steep evergreen canyon station perched high on the climb toward the alpine summit.',
    led: ['Mountain Terrain', '2 Min', 'Cloudview Summit', '8 Min'],
    skyTop: parseRGB('#1f2c38'), skyMid: parseRGB('#455868'), skyHor: parseRGB('#889eac'),
    cloudCol: parseRGB('#a8bac8'), cloudDensity: 0.65,
    fogColor: parseRGB('#556878'), fogDensity: 0.0048,
    sunColor: parseRGB('#bdd4e6'), sunIntensity: 1.45, sunDir: [-0.38, 0.55, 0.74],
    hemiSky: parseRGB('#8fa8bc'), hemiGround: parseRGB('#202d2a'), hemiIntensity: 0.88,
    groundCol: parseRGB('#222e2a')
  },
  {
    id: 'mountain-terrain',
    name: 'Mountain Terrain',
    short: 'MTN TERRAIN',
    subtitle: 'Alpine Summit Terminus',
    weatherLabel: 'ALPINE STORM',
    zoneTag: 'SUMMIT PEAKS',
    accent: '#7aa2d4',
    z: 2520,
    zMin: 2484,
    zMax: 2556,
    canopySide: 1,
    openEast: false,
    paverStyle: 'rain',
    image: '/nowhere-line/assets/mountain-terrain.jpg',
    description: 'Rain-slicked mirror platforms beneath jagged snow-capped peaks and rolling storm mist.',
    led: ['Pinecrest Ridge', '3 Min', 'Cloudview Summit', '10 Min'],
    skyTop: parseRGB('#202834'), skyMid: parseRGB('#475262'), skyHor: parseRGB('#8290a0'),
    cloudCol: parseRGB('#7b8796'), cloudDensity: 0.85,
    fogColor: parseRGB('#566373'), fogDensity: 0.0058,
    sunColor: parseRGB('#b6cce6'), sunIntensity: 1.2, sunDir: [-0.35, 0.65, 0.65],
    hemiSky: parseRGB('#8da3bd'), hemiGround: parseRGB('#252d38'), hemiIntensity: 0.85,
    groundCol: parseRGB('#222931')
  }
];

export const WORLD_Z_MIN = -65;
export const WORLD_Z_MAX = 2600;
export const PLATFORM_Y = 0.95;

export function getStationById(id) {
  return STATION_SPECS.find((s) => s.id === id) || STATION_SPECS[0];
}

export function getNearestStation(z) {
  let best = STATION_SPECS[0];
  let bestDist = Infinity;
  for (const s of STATION_SPECS) {
    const d = Math.abs(z - s.z);
    if (d < bestDist) { bestDist = d; best = s; }
  }
  return best;
}

export function buildWorld(root) {
  const interactables = [];
  const lampLights = [];
  const mistLayers = [];
  const crossingLights = [];
  const trafficCars = [];
  const trafficSignals = [];
  const buildingColliders = []; // { minX, maxX, minZ, maxZ } for city buildings & solid structures
  const solidCylinders = [];    // { x, z, r, minY, maxY } for every column, lamp, mast, tree, fountain & hoop!
  const obstacles = [];         // { minX, maxX, minZ, maxZ, bottomY, topY } jumpable solid 3D obstacles!
  const buildingDoors = [];     // { id, name, interiorId, doorX, doorZ, returnX, returnZ }
  const interiors = {};         // { coffee, books, bank, hq, boutique, jail }
  const questProps = {};        // { id: Node3D }
  let lighthouseBeam = null;
  let fountainPlume = null;

  const totalLen = WORLD_Z_MAX - WORLD_Z_MIN + 40;
  const centerZ = (WORLD_Z_MIN + WORLD_Z_MAX) * 0.5;

  // Continuous Track Bed & Terrain Ground
  const ballastMat = createMaterial({ map: createBallastTexture(), roughness: 0.92, metalness: 0.04, bumpScale: 0.68, castShadow: false });
  root.add(new Mesh3D(geoBox(5.6, 0.3, totalLen), ballastMat).setPos(0, -0.15, centerZ));

  const groundMat = createMaterial({ map: createTerrainTexture(), color: '#34281f', roughness: 0.95, bumpScale: 0.52, doubleSided: true, castShadow: false });
  root.add(new Mesh3D(geoPlane(720, totalLen + 420), groundMat).setPos(0, -0.32, centerZ).setRot(-Math.PI / 2, 0, 0));

  // Gleaming Twin Steel Rails across all 2.7km
  const railMat = createMaterial({ color: '#c4ccd6', metalness: 0.92, roughness: 0.18, castShadow: false });
  [-0.72, 0.72].forEach((rx) => root.add(new Mesh3D(geoBox(0.08, 0.14, totalLen), railMat).setPos(rx, 0.07, centerZ)));

  // Instanced Rail Ties (2,200+ ties in ONE GPU draw call!)
  const tieSpacing = 1.2;
  const tieCount = Math.floor(totalLen / tieSpacing);
  const ties = new InstancedMesh3D(geoBox(2.35, 0.09, 0.24), createMaterial({ map: createWoodPlankTexture('#3d3128', 1, 1), roughness: 0.92, bumpScale: 0.55, castShadow: false }), tieCount);
  for (let i = 0; i < tieCount; i++) {
    ties.setInstance(i, { x: 0, y: 0.01, z: WORLD_Z_MIN - 15 + i * tieSpacing }, { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1 });
  }
  root.add(ties);

  // Continuous Overhead Catenary Wires + Masts
  const wireMat = createMaterial({ color: '#1b2028', unlit: true, castShadow: false });
  root.add(new Mesh3D(geoCylinder(0.016, 0.016, totalLen, 5), wireMat).setPos(0, 5.45, centerZ).setRot(Math.PI / 2, 0, 0));
  root.add(new Mesh3D(geoCylinder(0.013, 0.013, totalLen, 5), wireMat).setPos(0, 6.05, centerZ).setRot(Math.PI / 2, 0, 0));

  const mastMat = createMaterial({ map: createBrushedSteelTexture(1, 3), color: '#6b7582', metalness: 0.75, roughness: 0.34, bumpScale: 0.25 });
  const mastGeo = geoCylinder(0.09, 0.12, 6.8, 7);
  for (let z = WORLD_Z_MIN; z <= WORLD_Z_MAX; z += 42) {
    const inStation = STATION_SPECS.some((s) => z >= s.zMin - 4 && z <= s.zMax + 4);
    const side = inStation ? -4.8 : -3.2;
    root.add(new Mesh3D(mastGeo, mastMat).setPos(side, 3.4, z));
    solidCylinders.push({ x: side, z, r: 0.22, minY: 0, maxY: 6.8 });
    root.add(new Mesh3D(geoBox(Math.abs(side) + 0.6, 0.09, 0.09), mastMat).setPos(side * 0.5 + 0.1, 6.05, z));
    root.add(new Mesh3D(geoCylinder(0.02, 0.02, 0.65, 5), mastMat).setPos(0, 5.75, z));
  }

  /* =========================================================================
     BUILD ALL 8 UNIQUE 3D STATIONS
     ========================================================================= */
  const tactileMat = createMaterial({ map: createTactileTexture(), roughness: 0.52, bumpScale: 0.65, castShadow: false });
  const roofMat = createMaterial({ map: createCorrugatedRoofTexture(), metalness: 0.72, roughness: 0.28, bumpScale: 0.55, doubleSided: true });
  const tealSteelMat = createMaterial({ map: createBrushedSteelTexture(1, 2), color: '#216169', metalness: 0.62, roughness: 0.32, bumpScale: 0.22 });
  const ironMat = createMaterial({ color: '#1b2028', metalness: 0.78, roughness: 0.30 });
  const curbMat = createMaterial({ map: createConcreteTexture('#49505a', 1, 24), roughness: 0.86, bumpScale: 0.48 });
  const lampGlassMat = createMaterial({ color: '#ffe5a8', emissive: '#ffba52', emissiveIntensity: 1.8, roughness: 0.15, castShadow: false });
  const woodMat = createMaterial({ map: createWoodPlankTexture('#754c2e', 1, 2), roughness: 0.78, bumpScale: 0.52 });
  const pierWoodMat = createMaterial({ map: createWoodPlankTexture('#6b482f', 5, 7), roughness: 0.76, bumpScale: 0.58 });
  const steelSideMat = createMaterial({ map: createBrushedSteelTexture(1, 2), color: '#c4ccd6', metalness: 0.85, roughness: 0.24, bumpScale: 0.24 });

  const paverMats = {
    autumn: createMaterial({ map: createPlatformPaverTexture('autumn'), roughness: 0.78, metalness: 0.05, bumpScale: 0.58 }),
    summer: createMaterial({ map: createPlatformPaverTexture('summer'), roughness: 0.74, metalness: 0.06, bumpScale: 0.56 }),
    city: createMaterial({ map: createPlatformPaverTexture('city'), roughness: 0.66, metalness: 0.10, bumpScale: 0.54 }),
    rain: createMaterial({ map: createPlatformPaverTexture('rain'), roughness: 0.22, metalness: 0.22, wetness: 0.92, bumpScale: 0.48 })
  };

  STATION_SPECS.forEach((st) => {
    const group = new Node3D();
    const len = st.zMax - st.zMin;
    const paverMat = paverMats[st.paverStyle];

    [-1, 1].forEach((side) => {
      const platWidth = 5.0;
      const platX = side * (1.75 + platWidth * 0.5);

      group.add(new Mesh3D(geoBox(platWidth, PLATFORM_Y, len), paverMat).setPos(platX, PLATFORM_Y * 0.5, st.z));
      group.add(new Mesh3D(geoBox(0.18, PLATFORM_Y, len), curbMat).setPos(side * 1.72, PLATFORM_Y * 0.5, st.z));
      group.add(new Mesh3D(geoBox(0.62, 0.03, len), tactileMat).setPos(side * 2.08, PLATFORM_Y + 0.015, st.z));

      [-1, 1].forEach((endDir) => {
        group.add(
          new Mesh3D(geoBox(platWidth, 0.16, 4.6), paverMat)
            .setPos(platX, PLATFORM_Y * 0.45, st.z + endDir * (len * 0.5 + 2.1))
            .setRot(endDir * 0.21, 0, 0)
        );
      });

      // Omit outer fence on East (+1) side for open-plaza stations (Harbor Pier, Downtown Central, Midtown Plaza)!
      if (!(side === 1 && st.openEast)) {
        const fenceX = side * (1.75 + platWidth - 0.14);
        group.add(new Mesh3D(geoBox(0.08, 0.08, len), ironMat).setPos(fenceX, PLATFORM_Y + 1.15, st.z));
        group.add(new Mesh3D(geoBox(0.06, 0.06, len), ironMat).setPos(fenceX, PLATFORM_Y + 0.18, st.z));
        obstacles.push({
          minX: fenceX - 0.22, maxX: fenceX + 0.22, minZ: st.zMin, maxZ: st.zMax,
          bottomY: PLATFORM_Y, topY: PLATFORM_Y + 1.25
        });
        const postGeo = geoBox(0.08, 1.2, 0.08);
        for (let fz = st.zMin; fz <= st.zMax; fz += 3.6) {
          group.add(new Mesh3D(postGeo, ironMat).setPos(fenceX, PLATFORM_Y + 0.6, fz));
        }
      } else {
        // Wide grand plaza steps leading smoothly down from platform (y=0.95) to city/pier sidewalk!
        const ramp = new Mesh3D(geoBox(4.2, 0.16, 26), paverMat).setPos(8.7, PLATFORM_Y * 0.48, st.z).setRot(0, 0, -0.22);
        group.add(ramp);
      }

      [-12, 12].forEach((bz) => {
        if (side === 1 && st.openEast && Math.abs(bz) < 15) return;
        const bx = side * 5.3;
        const wz = st.z + bz;
        const bench = new Node3D().setPos(bx, PLATFORM_Y, wz);
        bench.add(new Mesh3D(geoBox(0.55, 0.07, 2.2), woodMat).setPos(0, 0.48, 0));
        bench.add(new Mesh3D(geoBox(0.07, 0.45, 2.2), woodMat).setPos(side * 0.24, 0.74, 0));
        [-0.85, 0.85].forEach((lz) => bench.add(new Mesh3D(geoBox(0.5, 0.48, 0.08), ironMat).setPos(0, 0.24, lz)));
        group.add(bench);
        obstacles.push({
          minX: bx - 0.55, maxX: bx + 0.55, minZ: wz - 1.3, maxZ: wz + 1.3,
          bottomY: PLATFORM_Y, topY: PLATFORM_Y + 0.54
        });
      });
    });

    // Grade crossings at platform ends
    [-1, 1].forEach((endDir) => {
      group.add(new Mesh3D(geoBox(3.5, 0.12, 3.6), curbMat).setPos(0, 0.08, st.z + endDir * (len * 0.5 + 3.2)));
    });

    // Turquoise Steel Truss Canopy + Corrugated Pitched Roof
    const cs = st.canopySide;
    const canopyLen = 48;
    const colX = cs * 4.55;
    const colGeo = geoCylinder(0.16, 0.19, 4.1, 8);
    const strutGeo = geoBox(1.75, 0.11, 0.11);
    for (let cz = st.z - 22; cz <= st.z + 22; cz += 7.3) {
      group.add(new Mesh3D(colGeo, tealSteelMat).setPos(colX, PLATFORM_Y + 2.05, cz));
      solidCylinders.push({ x: colX, z: cz, r: 0.26, minY: PLATFORM_Y, maxY: PLATFORM_Y + 4.2 });
      [-1, 1].forEach((dir) => {
        group.add(new Mesh3D(strutGeo, tealSteelMat).setPos(colX + dir * 0.82, PLATFORM_Y + 3.65, cz).setRot(0, 0, dir * 0.42));
      });
    }
    group.add(new Mesh3D(geoBox(0.26, 0.26, canopyLen), tealSteelMat).setPos(colX, PLATFORM_Y + 4.15, st.z));
    group.add(new Mesh3D(geoBox(3.15, 0.1, canopyLen), roofMat).setPos(colX - cs * 1.35, PLATFORM_Y + 4.35, st.z).setRot(0, 0, cs * 0.36));
    group.add(new Mesh3D(geoBox(3.15, 0.1, canopyLen), roofMat).setPos(colX + cs * 1.35, PLATFORM_Y + 4.35, st.z).setRot(0, 0, -cs * 0.36));

    // Warm recessed canopy downlights (real-time 2048px shadow map casts authentic truss & canopy roof shadows!)
    const downlightMat = createMaterial({ color: '#fff4d6', emissive: '#ffcf86', emissiveIntensity: 1.8, castShadow: false });
    for (let dlz = st.z - 20; dlz <= st.z + 20; dlz += 8) {
      group.add(new Mesh3D(geoBox(0.18, 0.06, 0.9), downlightMat).setPos(colX - cs * 0.65, PLATFORM_Y + 4.02, dlz));
    }

    // Overhead Station Signs + Glowing Amber LED Boards
    const signTex = createStationSignTexture(st.name, st.subtitle, st.accent);
    const signMat = createMaterial({ map: signTex, emissiveMap: signTex, emissive: '#ffffff', emissiveIntensity: 0.28, roughness: 0.4 });
    const ledTex = createLedBoardTexture(st.led[0], st.led[1], st.led[2], st.led[3]);
    const ledMat = createMaterial({ map: ledTex, emissiveMap: ledTex, emissive: '#ffae34', emissiveIntensity: 1.0, roughness: 0.25 });
    [-11, 11].forEach((sz) => group.add(new Mesh3D(geoBox(2.6, 0.78, 0.14), signMat).setPos(colX - cs * 0.9, PLATFORM_Y + 3.25, st.z + sz)));
    [-2, 18].forEach((lz) => group.add(new Mesh3D(geoBox(2.3, 0.62, 0.16), ledMat).setPos(colX - cs * 1.1, PLATFORM_Y + 3.15, st.z + lz)));

    // System Map & Ticket Validator Stainless Kiosks
    const mapTex = createKioskTexture(st.name, 'map');
    const mapFrontMat = createMaterial({ map: mapTex, emissiveMap: mapTex, emissive: '#ffffff', emissiveIntensity: 0.16, metalness: 0.4, roughness: 0.32 });
    const mapKiosk = new Mesh3D(geoBox(1.45, 2.35, 0.68), [steelSideMat, steelSideMat, steelSideMat, steelSideMat, mapFrontMat, mapFrontMat])
      .setPos(cs * 5.2, PLATFORM_Y + 1.175, st.z - 17)
      .setRot(0, cs < 0 ? Math.PI / 2 : -Math.PI / 2, 0);
    group.add(mapKiosk);
    obstacles.push({
      minX: cs * 5.2 - 0.65, maxX: cs * 5.2 + 0.65, minZ: st.z - 17.95, maxZ: st.z - 16.05,
      bottomY: PLATFORM_Y, topY: PLATFORM_Y + 2.35
    });
    interactables.push({
      id: `map-${st.id}`,
      stationId: st.id,
      type: 'map',
      label: `Inspect ${st.name} System Map`,
      position: { x: cs * 4.4, y: PLATFORM_Y, z: st.z - 17 },
      radius: 3.4
    });

    const valSide = -cs;
    const valTex = createKioskTexture(st.name, 'validator');
    const valFrontMat = createMaterial({ map: valTex, emissiveMap: valTex, emissive: '#aa3525', emissiveIntensity: 0.4, metalness: 0.4, roughness: 0.3 });
    const valKiosk = new Mesh3D(geoBox(1.1, 2.15, 0.62), [steelSideMat, steelSideMat, steelSideMat, steelSideMat, valFrontMat, valFrontMat])
      .setPos(valSide * 5.1, PLATFORM_Y + 1.075, st.z - 18)
      .setRot(0, valSide < 0 ? Math.PI / 2 : -Math.PI / 2, 0);
    group.add(valKiosk);
    obstacles.push({
      minX: valSide * 5.1 - 0.6, maxX: valSide * 5.1 + 0.6, minZ: st.z - 18.8, maxZ: st.z - 17.2,
      bottomY: PLATFORM_Y, topY: PLATFORM_Y + 2.15
    });
    interactables.push({
      id: `val-${st.id}`,
      stationId: st.id,
      type: 'validator',
      label: `Validate Pass at ${st.name}`,
      position: { x: valSide * 4.3, y: PLATFORM_Y, z: st.z - 18 },
      radius: 3.4
    });

    // Twin-Globe Victorian Streetlamps
    const poleGeo = geoCylinder(0.06, 0.14, 4.3, 7);
    const globeBig = geoSphere(0.24, 8, 6);
    const globeSm = geoSphere(0.18, 8, 6);
    for (let i = 0; i < 6; i++) {
      const lz = st.z - 25 + i * 10;
      const lampX = valSide * 5.45;
      if (st.openEast && valSide === 1 && Math.abs(lz - st.z) < 14) continue;
      group.add(new Mesh3D(poleGeo, ironMat).setPos(lampX, PLATFORM_Y + 2.15, lz));
      solidCylinders.push({ x: lampX, z: lz, r: 0.22, minY: PLATFORM_Y, maxY: PLATFORM_Y + 4.5 });
      group.add(new Mesh3D(globeBig, lampGlassMat).setPos(lampX, PLATFORM_Y + 4.45, lz));
      group.add(new Mesh3D(globeSm, lampGlassMat).setPos(lampX - valSide * 0.32, PLATFORM_Y + 3.92, lz));
      if (i % 2 === 0) {
        const baseInt = st.paverStyle === 'summer' ? 1.8 : 11.5;
        const ptLight = new PointLight3D('#ffba66', baseInt, 24).setPos(lampX - valSide * 0.3, PLATFORM_Y + 4.2, lz);
        group.add(ptLight);
        lampLights.push({ light: ptLight, stationZ: st.z, baseIntensity: baseInt });
      }
    }

    root.add(group);
  });

  /* =========================================================================
     AMBER CROSSING LANDMARK: HISTORIC BRICK CLOCKTOWER & FOOTBRIDGE (z=360)
     ========================================================================= */
  const brickMat = createMaterial({ map: createSkyscraperFacadeTexture('brick'), roughness: 0.85 });
  root.add(new Mesh3D(geoBox(6, 22, 6), brickMat).setPos(-14, 11, 360));
  buildingColliders.push({ minX: -17.3, maxX: -10.7, minZ: 356.7, maxZ: 363.3 });
  root.add(new Mesh3D(geoCone(4.4, 6.5, 4), ironMat).setPos(-14, 25, 360).setRot(0, Math.PI / 4, 0));
  root.add(new Mesh3D(geoBox(14, 0.5, 2.8), ironMat).setPos(0, 6.9, 344)); // Historic iron footbridge spanning tracks

  /* =========================================================================
     HARBOR PIER LANDMARK: REFLECTIVE BAY, WOODEN PIER, SAILBOATS & LIGHTHOUSE
     ========================================================================= */
  const waterMat = createMaterial({ map: createWaterTexture(), roughness: 0.07, metalness: 0.35, wetness: 0.95, doubleSided: true, castShadow: false });
  root.add(new Mesh3D(geoPlane(240, 340), waterMat).setPos(130, -0.1, 1080).setRot(-Math.PI / 2, 0, 0));

  // Walkable wooden pier extending from Harbor Pier right platform out over the bay!
  const pierDeck = new Mesh3D(geoBox(24, 0.35, 30), pierWoodMat).setPos(18.5, 0.25, 1080);
  root.add(pierDeck);
  const ropeMat = createMaterial({ color: '#c4a478', roughness: 0.9 });
  for (let px = 10; px <= 29; px += 6) {
    [-13, 13].forEach((pz) => root.add(new Mesh3D(geoCylinder(0.22, 0.24, 2.4, 7), woodMat).setPos(px, -0.4, 1080 + pz)));
  }
  // Nautical timber safety railings, mooring bollards & glowing dock lanterns along North & South edges of pier
  [-14.6, 14.6].forEach((sideZ) => {
    const rz = 1080 + sideZ;
    root.add(new Mesh3D(geoBox(21.5, 0.09, 0.09), ropeMat).setPos(19.5, 1.22, rz));
    root.add(new Mesh3D(geoBox(21.5, 0.07, 0.07), ropeMat).setPos(19.5, 0.82, rz));
    obstacles.push({ minX: 9.0, maxX: 30.2, minZ: rz - 0.35, maxZ: rz + 0.35, bottomY: 0.42, topY: 1.28 });
    for (let px = 10; px <= 29.5; px += 4.8) {
      root.add(new Mesh3D(geoCylinder(0.11, 0.13, 1.05, 7), woodMat).setPos(px, 0.92, rz));
      if (px > 26) {
        root.add(new Mesh3D(geoSphere(0.18, 8, 6), lampGlassMat).setPos(px, 1.56, rz));
        const dL = new PointLight3D('#ffd48a', 8, 18).setPos(px, 1.7, rz);
        root.add(dL);
        lampLights.push({ light: dL, stationZ: 1080, baseIntensity: 8 });
      }
    }
  });
  // Rocky stone breakwater beneath Harbor Lighthouse
  root.add(new Mesh3D(geoCylinder(6.5, 8.8, 2.6, 10), createMaterial({ color: '#4b5563', roughness: 0.92 })).setPos(48, 0.4, 1055));
  solidCylinders.push({ x: 48, z: 1055, r: 8.8, minY: -1, maxY: 16 });

  // Harbor Lighthouse on rocky outcrop
  const whiteMat = createMaterial({ color: '#f1f5f9', roughness: 0.45 });
  const redMat = createMaterial({ color: '#c82828', roughness: 0.5 });
  root.add(new Mesh3D(geoCylinder(2.0, 3.0, 14, 10), whiteMat).setPos(48, 7, 1055));
  root.add(new Mesh3D(geoCylinder(2.3, 2.5, 3.2, 10), redMat).setPos(48, 9, 1055));
  root.add(new Mesh3D(geoSphere(1.1, 8, 6), lampGlassMat).setPos(48, 15.2, 1055));
  lighthouseBeam = new PointLight3D('#ffe49e', 18, 55).setPos(48, 15.5, 1055);
  root.add(lighthouseBeam);

  // Sailboats floating on the bay
  [
    { x: 42, z: 1110 }, { x: 64, z: 1086 }, { x: 56, z: 1030 }
  ].forEach((b) => {
    const boat = new Node3D().setPos(b.x, 0.25, b.z);
    boat.add(new Mesh3D(geoBox(2.2, 0.8, 6.2), whiteMat));
    boat.add(new Mesh3D(geoCylinder(0.06, 0.08, 7.5, 6), woodMat).setPos(0, 4.0, 0));
    boat.add(new Mesh3D(geoPlane(0.1, 6.2), createMaterial({ color: '#f8fafc', doubleSided: true })).setPos(0, 4.2, 1.4).setScale(22, 1, 1));
    root.add(boat);
  });

  /* =========================================================================
     THE WHOLE EXPLORABLE CITY (DOWNTOWN CENTRAL z=1440 <-> MIDTOWN PLAZA z=1800)
     Walk right off the platforms onto Nowhere Boulevard, past 36+ skyscrapers,
     Apex Coffee Roasters, Central Fountain Plaza, and live moving city cars!
     ========================================================================= */
  const cityGroup = new Node3D();
  const sidewalkMat = createMaterial({ map: createSidewalkTexture(), roughness: 0.78, bumpScale: 0.48, castShadow: false });
  const roadVMat = createMaterial({ map: createRoadAsphaltTexture(false), roughness: 0.74, metalness: 0.06, bumpScale: 0.56, castShadow: false });
  const roadHMat = createMaterial({ map: createRoadAsphaltTexture(true), roughness: 0.74, metalness: 0.06, bumpScale: 0.56, castShadow: false });
  const glassPair = createSkyscraperFacadePair('glass');
  const limePair = createSkyscraperFacadePair('limestone');
  const brickPair = createSkyscraperFacadePair('brick');
  const glassFacadeA = createMaterial({ map: glassPair.map, emissiveMap: glassPair.emissiveMap, emissive: '#ffffff', emissiveIntensity: 1.05, roughness: 0.14, metalness: 0.76, bumpScale: 0.30 });
  const limeFacade = createMaterial({ map: limePair.map, emissiveMap: limePair.emissiveMap, emissive: '#ffffff', emissiveIntensity: 0.95, roughness: 0.64, metalness: 0.10, bumpScale: 0.58 });
  const brickFacade = createMaterial({ map: brickPair.map, emissiveMap: brickPair.emissiveMap, emissive: '#ffffff', emissiveIntensity: 0.95, roughness: 0.80, bumpScale: 0.66 });

  // Broad concrete downtown city ground slab (walkable area x: 7..135, z: 1320..1900)
  cityGroup.add(new Mesh3D(geoBox(132, 0.36, 580), sidewalkMat).setPos(73, -0.04, 1610));

  // Nowhere Boulevard (North-South 4-lane avenue at x = 22) + East Avenue (x = 76)
  cityGroup.add(new Mesh3D(geoBox(14, 0.08, 560), roadVMat).setPos(22, 0.14, 1610));
  cityGroup.add(new Mesh3D(geoBox(14, 0.08, 560), roadVMat).setPos(76, 0.14, 1610));

  // Cross Streets at Downtown Central (z = 1440), Park Street (z = 1620), and Midtown Plaza (z = 1800)
  [1440, 1620, 1800].forEach((cz) => {
    cityGroup.add(new Mesh3D(geoBox(120, 0.09, 13), roadHMat).setPos(68, 0.15, cz));
    // Crisp white pedestrian crosswalk stripes across Nowhere Blvd + real 3D cycling Traffic Light Gantries!
    const stripeMat = createMaterial({ color: '#e2e8f0', roughness: 0.7 });
    for (let sx = 16.5; sx <= 27.5; sx += 2.2) {
      cityGroup.add(new Mesh3D(geoBox(1.1, 0.02, 3.2), stripeMat).setPos(sx, 0.20, cz - 7.8));
      cityGroup.add(new Mesh3D(geoBox(1.1, 0.02, 3.2), stripeMat).setPos(sx, 0.20, cz + 7.8));
    }

    // Steel traffic signal mast + overhead arm + cycling Red / Yellow / Green lenses
    cityGroup.add(new Mesh3D(geoCylinder(0.12, 0.15, 6.4, 7), ironMat).setPos(14.5, 3.2, cz - 7.2));
    solidCylinders.push({ x: 14.5, z: cz - 7.2, r: 0.24, minY: 0, maxY: 6.5 });
    cityGroup.add(new Mesh3D(geoBox(11.5, 0.14, 0.14), ironMat).setPos(20.2, 6.2, cz - 7.2));
    cityGroup.add(new Mesh3D(geoBox(0.45, 1.3, 0.36), ironMat).setPos(22, 5.7, cz - 7.2));
    const redL = createMaterial({ color: '#450a0a', emissive: '#ef4444', emissiveIntensity: 0.2 });
    const yelL = createMaterial({ color: '#451a03', emissive: '#f59e0b', emissiveIntensity: 0.2 });
    const grnL = createMaterial({ color: '#052e16', emissive: '#22c55e', emissiveIntensity: 2.6 });
    cityGroup.add(new Mesh3D(geoSphere(0.14, 7, 6), redL).setPos(22, 6.08, cz - 7.4));
    cityGroup.add(new Mesh3D(geoSphere(0.14, 7, 6), yelL).setPos(22, 5.72, cz - 7.4));
    cityGroup.add(new Mesh3D(geoSphere(0.14, 7, 6), grnL).setPos(22, 5.36, cz - 7.4));
    trafficSignals.push({ red: redL, yel: yelL, grn: grnL, offset: cz * 0.01 });
  });

  // Downtown Central Park Plaza & Animated Illuminated Fountain (x = 49, z = 1485)
  const grassMat = createMaterial({ color: '#386334', roughness: 0.92 });
  cityGroup.add(new Mesh3D(geoBox(32, 0.12, 46), grassMat).setPos(49, 0.18, 1485));
  const basinMat = createMaterial({ color: '#cbd5e1', roughness: 0.45 });
  const fountainWaterMat = createMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.55, roughness: 0.08, metalness: 0.52 });
  cityGroup.add(new Mesh3D(geoCylinder(5.2, 5.6, 0.85, 16), basinMat).setPos(49, 0.62, 1485));
  solidCylinders.push({ x: 49, z: 1485, r: 5.75, minY: 0, maxY: 3.6 });
  cityGroup.add(new Mesh3D(geoCylinder(4.6, 4.6, 0.15, 16), fountainWaterMat).setPos(49, 0.98, 1485));
  fountainPlume = new Mesh3D(geoCylinder(0.42, 0.85, 3.4, 10), fountainWaterMat).setPos(49, 2.4, 1485);
  cityGroup.add(fountainPlume);
  const fLight = new PointLight3D('#7dd3fc', 10, 22).setPos(49, 3.2, 1485);
  cityGroup.add(fLight);
  lampLights.push({ light: fLight, stationZ: 1485, baseIntensity: 10 });

  // Helper to place realistic skyscrapers, illuminated enterable glass doorways & solid colliders
  const doorGlowMat = createMaterial({ color: '#ffdf9e', emissive: '#ffae34', emissiveIntensity: 1.2, roughness: 0.2 });
  const doorFrameMat = createMaterial({ color: '#181d26', metalness: 0.7, roughness: 0.3 });

  function addBuilding(x, z, w, h, d, mat, signSpec = null, doorSpec = null) {
    cityGroup.add(new Mesh3D(geoBox(w, h, d), mat).setPos(x, h * 0.5 + 0.14, z));
    cityGroup.add(new Mesh3D(geoBox(w * 0.72, 1.8, d * 0.72), ironMat).setPos(x, h + 1.0, z));
    if (h > 55) {
      cityGroup.add(new Mesh3D(geoCylinder(0.18, 0.45, 14, 6), steelSideMat).setPos(x, h + 8.5, z));
      cityGroup.add(new Mesh3D(geoSphere(0.45, 6, 6), createMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 3.0 })).setPos(x, h + 15.5, z));
    }
    if (signSpec) {
      const sTex = createStorefrontSignTexture(signSpec.title, signSpec.sub, signSpec.bg, signSpec.accent);
      const sMat = createMaterial({ map: sTex, emissiveMap: sTex, emissive: '#ffffff', emissiveIntensity: 0.75, doubleSided: true });
      cityGroup.add(new Mesh3D(geoPlane(Math.min(w * 0.8, 10), 2.6), sMat).setPos(x - w * 0.5 - 0.15, 4.4, z).setRot(0, -Math.PI / 2, 0));
      // Angled architectural storefront awning over the entrance
      const awningMat = createMaterial({ color: signSpec.bg, roughness: 0.65 });
      cityGroup.add(new Mesh3D(geoBox(1.8, 0.14, 5.6), awningMat).setPos(x - w * 0.5 - 0.85, 3.25, z).setRot(0, 0, 0.24));
      const pL = new PointLight3D(signSpec.accent, 8, 18).setPos(x - w * 0.5 - 2.0, 4.4, z);
      cityGroup.add(pL);
      lampLights.push({ light: pL, stationZ: z, baseIntensity: 8 });
    }
    // Illuminated walk-in ground-floor doorway on west face (facing Nowhere Blvd or East Ave!)
    const doorX = x - w * 0.5 - 0.12;
    cityGroup.add(new Mesh3D(geoBox(0.35, 3.1, 2.8), doorFrameMat).setPos(doorX, 1.68, z));
    cityGroup.add(new Mesh3D(geoBox(0.14, 2.75, 2.2), doorGlowMat).setPos(doorX - 0.12, 1.54, z));
    const entryInfo = doorSpec || { id: `lobby-${x}-${z}`, name: `Tower ${z} Lobby`, interiorId: 'bank' };
    buildingDoors.push({
      id: entryInfo.id,
      name: entryInfo.name,
      interiorId: entryInfo.interiorId,
      doorX: doorX - 1.3,
      doorZ: z,
      returnX: doorX - 2.3,
      returnZ: z
    });

    buildingColliders.push({ minX: x - w * 0.5 - 0.6, maxX: x + w * 0.5 + 0.6, minZ: z - d * 0.5 - 0.6, maxZ: z + d * 0.5 + 0.6 });
  }

  // Iconic Enterable Downtown & Midtown Buildings along Nowhere Blvd (x = 48..49)
  addBuilding(48, 1412, 22, 26, 28, brickFacade,
    { title: 'APEX COFFEE', sub: 'ROASTERY · ESPRESSO BAR', bg: '#1c120d', accent: '#ffae34' },
    { id: 'door-coffee', name: 'Apex Coffee Roasters', interiorId: 'coffee' });
  addBuilding(48, 1546, 24, 38, 30, limeFacade,
    { title: 'NOWHERE BOOKS', sub: 'VINYL · PRESS · GALLERY', bg: '#0f172a', accent: '#38bdf8' },
    { id: 'door-books', name: 'Nowhere Books & Vinyl', interiorId: 'books' });
  addBuilding(48, 1588, 22, 46, 28, glassFacadeA, null,
    { id: 'door-meridian', name: 'Meridian Suites Lobby', interiorId: 'bank' });
  addBuilding(49, 1660, 26, 64, 34, glassFacadeA,
    { title: 'METRO BANK', sub: 'DOWNTOWN TOWER', bg: '#0b1324', accent: '#60a5fa' },
    { id: 'door-bank', name: 'Metro Bank Tower Lobby', interiorId: 'bank' });
  addBuilding(49, 1712, 24, 52, 32, limeFacade, null,
    { id: 'door-veritas', name: 'Veritas Lofts Lobby', interiorId: 'books' });
  addBuilding(49, 1762, 26, 88, 34, glassFacadeA,
    { title: 'TRANSIT HQ', sub: 'NOWHERE LINE OPERATIONS', bg: '#09111f', accent: '#a855f7' },
    { id: 'door-hq', name: 'Transit HQ Operations', interiorId: 'hq' });
  addBuilding(49, 1842, 24, 58, 36, glassFacadeA,
    { title: 'NOWHERE STYLE', sub: 'BOUTIQUE · CUSTOM OUTFITS', bg: '#210b19', accent: '#f472b6' },
    { id: 'door-boutique', name: 'Nowhere Style Boutique', interiorId: 'boutique' });

  // Outer East Skyline Row (across East Avenue, x = 104) — INCLUDING NOWHERE COUNTY JAIL!
  const jailStoneMat = createMaterial({ map: createJailBlockTexture(3, 4), roughness: 0.88, bumpScale: 0.62 });
  addBuilding(104, 1365, 28, 28, 40, jailStoneMat,
    { title: 'NOWHERE COUNTY JAIL', sub: 'DEPT OF CORRECTIONS · CELLBLOCK A', bg: '#16141a', accent: '#ef4444' },
    { id: 'door-jail', name: 'Nowhere County Jail', interiorId: 'jail' });
  [
    [1415, 74, glassFacadeA, 'One Nowhere Center', 'bank'],
    [1475, 62, brickFacade, 'Eastside Roastery', 'coffee'],
    [1535, 84, glassFacadeA, 'Skyline Spire', 'hq'],
    [1595, 54, limeFacade, 'Parkside Gallery', 'books'],
    [1665, 92, glassFacadeA, 'Apex Financial Tower', 'bank'],
    [1730, 70, glassFacadeA, 'Midtown Atelier', 'boutique'],
    [1795, 86, glassFacadeA, 'Northgate Exchange', 'bank'],
    [1855, 58, limeFacade, 'Summit View Apartments', 'books']
  ].forEach(([bz, bh, mat, bName, bInt]) => addBuilding(104, bz, 28, bh, 42, mat, null, { id: `east-${bz}`, name: bName, interiorId: bInt }));

  /* =========================================================================
     TOWN BASKETBALL COURT ("NOWHERE PARK COURT" — x = 49, z = 1368)
     Full painted asphalt court, twin hoops, chain-link perimeter, floodlights,
     bleachers & playable 3D physics basketball!
     ========================================================================= */
  const courtX = 49, courtZ = 1368;
  const courtW = 20, courtL = 32;
  const courtMat = createMaterial({ map: createBasketballCourtTexture(), roughness: 0.72, bumpScale: 0.34, castShadow: false });
  cityGroup.add(new Mesh3D(geoBox(courtW, 0.08, courtL), courtMat).setPos(courtX, 0.18, courtZ));

  // Twin 3D Streetball Hoop Stanchions (North z=1382.2 & South z=1353.8)
  const backboardMat = createMaterial({ color: '#e2e8f0', transparent: true, opacity: 0.55, roughness: 0.12, metalness: 0.25, doubleSided: true });
  const rimMat = createMaterial({ color: '#ea580c', metalness: 0.65, roughness: 0.3 });
  const netMat = createMaterial({ color: '#f8fafc', transparent: true, opacity: 0.78, roughness: 0.9, doubleSided: true });
  const hoopPositions = [];
  [-1, 1].forEach((dir) => {
    const hz = courtZ + dir * 13.8;
    const poleZ = hz + dir * 1.1;
    cityGroup.add(new Mesh3D(geoCylinder(0.11, 0.13, 3.85, 8), ironMat).setPos(courtX, 2.08, poleZ));
    solidCylinders.push({ x: courtX, z: poleZ, r: 0.28, minY: 0.16, maxY: 4.0 });
    cityGroup.add(new Mesh3D(geoBox(0.16, 0.16, 1.35), ironMat).setPos(courtX, 3.52, hz + dir * 0.52));
    cityGroup.add(new Mesh3D(geoBox(1.95, 1.2, 0.08), backboardMat).setPos(courtX, 3.58, hz));
    cityGroup.add(new Mesh3D(geoBox(0.62, 0.48, 0.09), rimMat).setPos(courtX, 3.36, hz - dir * 0.02));
    const rimZ = hz - dir * 0.44;
    cityGroup.add(new Mesh3D(geoCylinder(0.28, 0.28, 0.05, 14), rimMat).setPos(courtX, 3.12, rimZ));
    cityGroup.add(new Mesh3D(geoCylinder(0.26, 0.15, 0.48, 12), netMat).setPos(courtX, 2.86, rimZ));
    hoopPositions.push({ x: courtX, y: 3.12, z: rimZ, dir });
  });

  // Perimeter Chain-Link Fence Posts & Rails (with wide 6m entry gates on West & East sides!)
  const fenceMeshMat = createMaterial({ color: '#64748b', transparent: true, opacity: 0.28, metalness: 0.6, roughness: 0.5, doubleSided: true, castShadow: false });
  // North & South full fences
  [-1, 1].forEach((sd) => {
    const fz = courtZ + sd * (courtL * 0.5 + 0.3);
    cityGroup.add(new Mesh3D(geoBox(courtW + 0.6, 3.2, 0.08), fenceMeshMat).setPos(courtX, 1.78, fz));
    cityGroup.add(new Mesh3D(geoBox(courtW + 0.6, 0.08, 0.08), ironMat).setPos(courtX, 3.38, fz));
    buildingColliders.push({ minX: courtX - courtW * 0.5 - 0.5, maxX: courtX + courtW * 0.5 + 0.5, minZ: fz - 0.25, maxZ: fz + 0.25 });
  });
  // West & East fences with open center gate (z ∈ [1365, 1371])
  [-1, 1].forEach((side) => {
    const fx = courtX + side * (courtW * 0.5 + 0.3);
    [-9.5, 9.5].forEach((segOff) => {
      const sz = courtZ + segOff;
      cityGroup.add(new Mesh3D(geoBox(0.08, 3.2, 13.0), fenceMeshMat).setPos(fx, 1.78, sz));
      cityGroup.add(new Mesh3D(geoBox(0.08, 0.08, 13.0), ironMat).setPos(fx, 3.38, sz));
      buildingColliders.push({ minX: fx - 0.25, maxX: fx + 0.25, minZ: sz - 6.5, maxZ: sz + 6.5 });
    });
  });

  // 4 Tall Court Floodlight Towers + Illuminated Sign
  [-1, 1].forEach((sx) => {
    [-1, 1].forEach((sz) => {
      const lx = courtX + sx * (courtW * 0.5 + 0.4);
      const lz = courtZ + sz * (courtL * 0.5 + 0.4);
      cityGroup.add(new Mesh3D(geoCylinder(0.11, 0.14, 7.2, 7), ironMat).setPos(lx, 3.7, lz));
      solidCylinders.push({ x: lx, z: lz, r: 0.24, minY: 0, maxY: 7.4 });
      cityGroup.add(new Mesh3D(geoBox(1.1, 0.35, 0.45), lampGlassMat).setPos(lx - sx * 0.4, 7.2, lz));
    });
  });
  const courtLight = new PointLight3D('#fff4d6', 14, 38).setPos(courtX, 7.0, courtZ);
  cityGroup.add(courtLight);
  lampLights.push({ light: courtLight, stationZ: courtZ, baseIntensity: 14 });

  // Court-side wooden bleachers on East edge (jumpable!)
  cityGroup.add(new Mesh3D(geoBox(1.3, 0.65, 6.2), woodMat).setPos(courtX + 8.6, 0.52, courtZ - 8.5));
  obstacles.push({ minX: courtX + 7.8, maxX: courtX + 9.4, minZ: courtZ - 11.7, maxZ: courtZ - 5.3, bottomY: 0.18, topY: 0.86 });

  // Live 3D Playable Basketball!
  const basketballMat = createMaterial({ map: createBasketballTexture(), roughness: 0.58, bumpScale: 0.32 });
  const basketballMesh = new Mesh3D(geoSphere(0.16, 14, 12), basketballMat).setPos(courtX, 0.38, courtZ);
  root.add(basketballMesh);

  const basketballCourt = {
    centerX: courtX,
    centerZ: courtZ,
    minX: courtX - courtW * 0.5 + 0.5,
    maxX: courtX + courtW * 0.5 - 0.5,
    minZ: courtZ - courtL * 0.5 + 0.5,
    maxZ: courtZ + courtL * 0.5 - 0.5,
    northHoop: hoopPositions[1], // z = 1381.4 (player attacks North!)
    southHoop: hoopPositions[0], // z = 1354.6 (NPC attacks South!)
    ballMesh: basketballMesh
  };

  // Jumpable Concrete Street Planters & Park Benches along Nowhere Boulevard (realistic parkour obstacles!)
  const planterMat = createMaterial({ map: createConcreteTexture('#707782', 1, 1), roughness: 0.84, bumpScale: 0.52 });
  const foliageTex = createFoliageTexture();
  const shrubMat = createMaterial({ map: foliageTex, color: '#336a3a', roughness: 0.88, bumpScale: 0.58 });
  [1405, 1460, 1515, 1575, 1645, 1705, 1775, 1835].forEach((pz) => {
    cityGroup.add(new Mesh3D(geoBox(1.8, 0.72, 3.2), planterMat).setPos(31.2, 0.52, pz));
    cityGroup.add(new Mesh3D(geoBox(1.4, 0.42, 2.7), shrubMat).setPos(31.2, 0.96, pz));
    obstacles.push({ minX: 30.1, maxX: 32.3, minZ: pz - 1.75, maxZ: pz + 1.75, bottomY: 0.16, topY: 0.88 });
  });

  // West Skyline Silhouette across the rail tracks (x = -34 & -68) so the city wraps 360°!
  [
    [-34, 1380, 44, limeFacade], [-34, 1445, 66, glassFacadeA], [-34, 1515, 52, brickFacade],
    [-34, 1590, 78, glassFacadeA], [-34, 1670, 62, limeFacade], [-34, 1745, 86, glassFacadeA],
    [-34, 1825, 58, glassFacadeA], [-68, 1420, 82, glassFacadeA], [-68, 1560, 96, glassFacadeA],
    [-68, 1710, 90, glassFacadeA]
  ].forEach(([bx, bz, bh, mat]) => {
    cityGroup.add(new Mesh3D(geoBox(26, bh, 42), mat).setPos(bx, bh * 0.5, bz));
    buildingColliders.push({ minX: bx - 13.5, maxX: bx + 13.5, minZ: bz - 21.5, maxZ: bz + 21.5 });
  });

  // Illuminated Neon Skybridge spanning over Midtown Plaza tracks (z = 1800)
  cityGroup.add(new Mesh3D(geoBox(26, 2.8, 3.6), glassFacadeA).setPos(0, 8.2, 1814));
  cityGroup.add(new Mesh3D(geoBox(26, 0.22, 3.8), createMaterial({ color: '#c084fc', emissive: '#a855f7', emissiveIntensity: 2.2 })).setPos(0, 6.7, 1814));

  // City Streetlights along Nowhere Boulevard
  for (let lz = 1350; lz <= 1870; lz += 40) {
    [14.2, 29.8].forEach((lx) => {
      cityGroup.add(new Mesh3D(geoCylinder(0.08, 0.11, 6.2, 6), ironMat).setPos(lx, 3.1, lz));
      solidCylinders.push({ x: lx, z: lz, r: 0.22, minY: 0, maxY: 6.3 });
      cityGroup.add(new Mesh3D(geoBox(1.4, 0.14, 0.22), lampGlassMat).setPos(lx + (lx < 22 ? 0.6 : -0.6), 6.2, lz));
    });
    if (lz % 80 === 0) {
      const sl = new PointLight3D('#ffd599', 10, 28).setPos(22, 6.0, lz);
      cityGroup.add(sl);
      lampLights.push({ light: sl, stationZ: lz, baseIntensity: 10 });
    }
  }

  // 10 Live Moving 3D AI City Cars cruising up & down Nowhere Boulevard & East Avenue!
  const carColors = ['#f5b82e', '#d13434', '#2563eb', '#e2e8f0', '#1e293b', '#10b981', '#f5b82e', '#94a3b8', '#7c3aed', '#e2e8f0'];
  const wheelMat = createMaterial({ color: '#111317', roughness: 0.9 });
  const headMat = createMaterial({ color: '#fff8d6', unlit: true, castShadow: false });
  const tailMat = createMaterial({ color: '#ef4444', unlit: true, castShadow: false });
  const shadowMat = createMaterial({ map: createContactShadowTexture(), transparent: true, opacity: 0.82, unlit: true, depthWrite: false, castShadow: false });

  for (let i = 0; i < 10; i++) {
    const car = new Node3D();
    const laneIdx = i % 4;
    const laneX = laneIdx === 0 ? 18.6 : (laneIdx === 1 ? 25.4 : (laneIdx === 2 ? 72.6 : 79.4));
    const dir = laneIdx % 2 === 0 ? 1 : -1;
    const speed = 9.5 + (i % 4) * 2.8;
    const bodyMat = createMaterial({ color: carColors[i], roughness: 0.16, metalness: 0.68 });

    // Ground contact shadow + car chassis + glass cabin + headlights/taillights + wheels
    car.add(new Mesh3D(geoPlane(2.4, 4.9), shadowMat).setPos(0, 0.21, 0).setRot(-Math.PI / 2, 0, 0));
    car.add(new Mesh3D(geoBox(1.95, 0.72, 4.4), bodyMat).setPos(0, 0.76, 0));
    car.add(new Mesh3D(geoBox(1.68, 0.62, 2.25), createMaterial({ color: '#1e293b', roughness: 0.14, metalness: 0.6 })).setPos(0, 1.38, -0.15));
    [-0.96, 0.96].forEach((wx) => {
      [-1.35, 1.35].forEach((wz) => car.add(new Mesh3D(geoCylinder(0.34, 0.34, 0.22, 8), wheelMat).setPos(wx, 0.48, wz).setRot(0, 0, Math.PI / 2)));
    });
    [-0.65, 0.65].forEach((hx) => {
      car.add(new Mesh3D(geoBox(0.32, 0.16, 0.08), headMat).setPos(hx, 0.78, 2.22));
      car.add(new Mesh3D(geoBox(0.32, 0.16, 0.08), tailMat).setPos(hx, 0.78, -2.22));
    });

    const startZ = 1350 + i * 52;
    car.setPos(laneX, 0, startZ).setRot(0, dir > 0 ? 0 : Math.PI, 0);
    cityGroup.add(car);
    trafficCars.push({ node: car, x: laneX, z: startZ, dir, speed });
  }

  root.add(cityGroup);

  /* =========================================================================
     3D QUEST COLLECTIBLE PROPS IN THE WORLD (GLOWING BEACONS!)
     ========================================================================= */
  function makeQuestProp(id, x, y, z, color, shape = 'box') {
    const node = new Node3D().setPos(x, y, z);
    const propMat = createMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.35 });
    const mesh = shape === 'beacon'
      ? new Mesh3D(geoCylinder(0.28, 0.36, 1.5, 8), propMat).setPos(0, 0.75, 0)
      : new Mesh3D(geoBox(0.55, 0.42, 0.55), propMat).setPos(0, 0.35, 0);
    const halo = new Mesh3D(
      geoCylinder(0.55, 0.55, 0.08, 16),
      createMaterial({ color: '#ffae34', emissive: '#ffae34', emissiveIntensity: 1.8, transparent: true, opacity: 0.65 })
    ).setPos(0, 0.06, 0);
    node.add(mesh, halo);
    node.add(new PointLight3D('#ffae34', 5, 10).setPos(0, 1.1, 0));
    root.add(node);
    questProps[id] = node;
    return node;
  }

  // Quest 2: Marcus's Lost Vinyl Crate on Harbor Pier boardwalk!
  makeQuestProp('vinyl-crate', 15.5, 0.42, 1084, '#e5833b', 'box');
  // Quest 3: Priya's Espresso Pickup outside Apex Coffee Roasters in Downtown City!
  makeQuestProp('coffee-order', 35.4, 0.16, 1414, '#f59e0b', 'box');
  // Quest 5: Alpine Weather Beacon at north end of Mountain Terrain!
  makeQuestProp('alpine-beacon', -3.8, PLATFORM_Y, 2549, '#38bdf8', 'beacon');
  // Quest 8: Historic Clocktower Relay at Amber Crossing!
  makeQuestProp('clocktower-relay', -9.5, 0.08, 360, '#a855f7', 'beacon');
  // Quest 12: Vinnie's Stash Locker Key tucked behind Amber Crossing clocktower!
  makeQuestProp('vinnie-stash', -18.5, 0.08, 366, '#ef4444', 'box');

  /* =========================================================================
     5 BESPOKE FURNISHED 3D BUILDING INTERIORS (ISOLATED STUDIO AT x = 500!)
     ========================================================================= */
  const intGroup = new Node3D();
  const exitDoorMat = createMaterial({ color: '#32d583', emissive: '#32d583', emissiveIntensity: 1.4 });

  function buildInteriorRoom(id, centerZ, title, cfg) {
    const rw = 14, rh = 4.6, rd = 14;
    const cx = 500;
    const room = new Node3D().setPos(cx, 0, centerZ);
    const flMat = createMaterial({
      map: cfg.floorMap || null,
      color: cfg.floor,
      roughness: cfg.floorRough ?? 0.55,
      metalness: cfg.floorMetal ?? 0.1,
      bumpScale: cfg.floorMap ? 0.42 : 0.0,
      castShadow: false
    });
    const wlMat = createMaterial({ map: cfg.wallMap || null, color: cfg.wall, roughness: 0.8, bumpScale: cfg.wallMap ? 0.36 : 0.0, castShadow: false });
    const ceilMat = createMaterial({ color: cfg.ceiling, roughness: 0.7, castShadow: false });

    // Floor, Ceiling & 4 Solid Interior Walls
    room.add(new Mesh3D(geoBox(rw, 0.16, rd), flMat).setPos(0, 0, 0));
    room.add(new Mesh3D(geoBox(rw, 0.2, rd), ceilMat).setPos(0, rh, 0));
    room.add(new Mesh3D(geoBox(rw, rh, 0.25), wlMat).setPos(0, rh * 0.5, -rd * 0.5));
    room.add(new Mesh3D(geoBox(rw, rh, 0.25), wlMat).setPos(0, rh * 0.5, rd * 0.5));
    room.add(new Mesh3D(geoBox(0.25, rh, rd), wlMat).setPos(-rw * 0.5, rh * 0.5, 0));
    room.add(new Mesh3D(geoBox(0.25, rh, rd), wlMat).setPos(rw * 0.5, rh * 0.5, 0));

    // Recessed overhead lighting + warm room point lights
    const lStrip = createMaterial({ color: '#fff8e8', emissive: cfg.lightColor, emissiveIntensity: 2.0 });
    [-3.2, 3.2].forEach((lx) => {
      room.add(new Mesh3D(geoBox(0.35, 0.08, 8.5), lStrip).setPos(lx, rh - 0.12, 0));
    });
    room.add(new PointLight3D(cfg.lightColor, 14, 22).setPos(0, rh - 0.6, 0));
    room.add(new PointLight3D(cfg.accentColor, 8, 16).setPos(0, rh - 1.0, -4.5));

    // Glowing Wall Sign + Illuminated Exit Door at south wall (+rd/2)
    const signTex = createStorefrontSignTexture(title, cfg.subtitle, cfg.signBg, cfg.accentColor);
    room.add(new Mesh3D(geoPlane(6.8, 1.8), createMaterial({ map: signTex, emissiveMap: signTex, emissive: '#ffffff', emissiveIntensity: 0.85, doubleSided: true })).setPos(0, 3.2, -rd * 0.5 + 0.22));
    room.add(new Mesh3D(geoBox(2.4, 2.8, 0.18), exitDoorMat).setPos(0, 1.48, rd * 0.5 - 0.18));

    // Custom Room Furnishings + Per-Room Solid Furniture Colliders (ZERO interior noclip!)
    const roomColliders = [];
    if (cfg.populate) cfg.populate(room, cx, centerZ, roomColliders);

    intGroup.add(room);
    interiors[id] = {
      id,
      title,
      bounds: { minX: cx - rw * 0.5 + 0.8, maxX: cx + rw * 0.5 - 0.8, minZ: centerZ - rd * 0.5 + 0.8, maxZ: centerZ + rd * 0.5 - 0.8 },
      spawn: { x: cx, y: 0.08, z: centerZ + 4.4 },
      exitPos: { x: cx, z: centerZ + rd * 0.5 - 0.9 },
      colliders: roomColliders
    };
  }

  const intWoodTex = createWoodPlankTexture('#6c482e', 3, 3);
  const intMarbleTex = createMarbleTexture('#dce2e9', '#6e7c90', 3, 3);
  const intWallTex = createConcreteTexture('#c8ccd2', 2, 1);

  // 1. Apex Coffee Roasters Interior (z = 0)
  buildInteriorRoom('coffee', 0, 'APEX COFFEE ROASTERS', {
    subtitle: 'ARTISAN ESPRESSO · DOWNTOWN',
    floor: '#b89476', floorMap: intWoodTex, wall: '#463228', wallMap: intWallTex, ceiling: '#1e1714',
    lightColor: '#ffd699', accentColor: '#ffae34', signBg: '#1c120d',
    populate(room, cx, cz, cols) {
      const counterMat = createMaterial({ map: intWoodTex, color: '#9c6b46', roughness: 0.55, bumpScale: 0.42 });
      const chromeMat = createMaterial({ map: createBrushedSteelTexture(1, 1), color: '#d8e0e8', metalness: 0.90, roughness: 0.16 });
      room.add(new Mesh3D(geoBox(6.8, 1.05, 1.2), counterMat).setPos(0, 0.6, -2.8));
      cols.push({ minX: cx - 3.6, maxX: cx + 3.6, minZ: cz - 3.55, maxZ: cz - 2.05 });
      room.add(new Mesh3D(geoBox(1.4, 0.72, 0.65), chromeMat).setPos(-1.6, 1.48, -2.8));
      room.add(new Mesh3D(geoBox(1.1, 0.55, 0.6), createMaterial({ color: '#fde68a', transparent: true, opacity: 0.65 })).setPos(1.5, 1.4, -2.8));
      [-4.2, 4.2].forEach((tx) => {
        [-0.5, 2.8].forEach((tz) => {
          room.add(new Mesh3D(geoCylinder(0.65, 0.65, 0.08, 12), counterMat).setPos(tx, 0.82, tz));
          room.add(new Mesh3D(geoCylinder(0.08, 0.12, 0.78, 8), ironMat).setPos(tx, 0.42, tz));
          cols.push({ minX: cx + tx - 0.82, maxX: cx + tx + 0.82, minZ: cz + tz - 0.82, maxZ: cz + tz + 0.82 });
        });
      });
    }
  });

  // 2. Nowhere Books & Vinyl Interior (z = 40)
  buildInteriorRoom('books', 40, 'NOWHERE BOOKS & VINYL', {
    subtitle: 'RARE EDITIONS · RECORDS',
    floor: '#9c7c62', floorMap: intWoodTex, wall: '#3c3430', wallMap: intWallTex, ceiling: '#1a1716',
    lightColor: '#ffe0a8', accentColor: '#38bdf8', signBg: '#0f172a',
    populate(room, cx, cz, cols) {
      const shelfMat = createMaterial({ map: intWoodTex, color: '#8a5d3b', roughness: 0.72, bumpScale: 0.4 });
      const bookCols = ['#b91c1c', '#1d4ed8', '#047857', '#d97706', '#6d28d9'];
      [-5.6, 5.6].forEach((sx) => {
        [-3.2, 0.8].forEach((sz) => {
          room.add(new Mesh3D(geoBox(0.8, 2.8, 3.2), shelfMat).setPos(sx, 1.48, sz));
          cols.push({ minX: cx + sx - 0.62, maxX: cx + sx + 0.62, minZ: cz + sz - 1.78, maxZ: cz + sz + 1.78 });
          bookCols.forEach((col, bi) => {
            room.add(new Mesh3D(geoBox(0.86, 0.34, 2.8), createMaterial({ color: col, roughness: 0.8 })).setPos(sx, 0.55 + bi * 0.48, sz));
          });
        });
      });
      room.add(new Mesh3D(geoBox(4.8, 1.0, 1.1), shelfMat).setPos(0, 0.58, -2.8));
      cols.push({ minX: cx - 2.6, maxX: cx + 2.6, minZ: cz - 3.55, maxZ: cz - 2.05 });
    }
  });

  // 3. Metro Bank & Skyscraper Atrium Lobby (z = 80)
  buildInteriorRoom('bank', 80, 'METRO TOWER ATRIUM', {
    subtitle: 'DOWNTOWN SKYLINE LOBBY',
    floor: '#d2dae2', floorMap: intMarbleTex, floorRough: 0.14, floorMetal: 0.25, wall: '#3c4658', wallMap: intWallTex, ceiling: '#1e2530',
    lightColor: '#e2eeff', accentColor: '#60a5fa', signBg: '#0b1324',
    populate(room, cx, cz, cols) {
      const marbleMat = createMaterial({ map: intMarbleTex, color: '#e8edf2', roughness: 0.18, metalness: 0.14, bumpScale: 0.28 });
      [-4.6, 4.6].forEach((px) => {
        [-3.5, 2.2].forEach((pz) => {
          room.add(new Mesh3D(geoCylinder(0.45, 0.48, 4.5, 12), marbleMat).setPos(px, 2.3, pz));
          cols.push({ minX: cx + px - 0.66, maxX: cx + px + 0.66, minZ: cz + pz - 0.66, maxZ: cz + pz + 0.66 });
        });
      });
      room.add(new Mesh3D(geoBox(6.2, 1.1, 1.25), marbleMat).setPos(0, 0.62, -2.8));
      cols.push({ minX: cx - 3.3, maxX: cx + 3.3, minZ: cz - 3.6, maxZ: cz - 2.0 });
    }
  });

  // 4. Transit HQ Signal Operations Room (z = 120)
  buildInteriorRoom('hq', 120, 'TRANSIT HQ OPERATIONS', {
    subtitle: 'NOWHERE LINE TELEMETRY',
    floor: '#1f242e', floorRough: 0.25, floorMetal: 0.28, wall: '#141923', ceiling: '#0e1118',
    lightColor: '#c4d8ff', accentColor: '#a855f7', signBg: '#09111f',
    populate(room, cx, cz, cols) {
      const deskMat = createMaterial({ color: '#1e293b', roughness: 0.4, metalness: 0.45 });
      const screenMat = createMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.5 });
      room.add(new Mesh3D(geoBox(7.2, 0.95, 1.3), deskMat).setPos(0, 0.55, -2.6));
      cols.push({ minX: cx - 3.8, maxX: cx + 3.8, minZ: cz - 3.45, maxZ: cz - 1.75 });
      [-2.2, 0, 2.2].forEach((mx) => room.add(new Mesh3D(geoBox(1.4, 0.85, 0.12), screenMat).setPos(mx, 1.52, -2.8)));
    }
  });

  // 5. Nowhere Style Boutique Loft (z = 160)
  buildInteriorRoom('boutique', 160, 'NOWHERE STYLE BOUTIQUE', {
    subtitle: 'BESPOKE COMMUTER WARDROBE',
    floor: '#e6e0d6', floorMap: intMarbleTex, floorRough: 0.22, wall: '#3d333f', wallMap: intWallTex, ceiling: '#1e1920',
    lightColor: '#fff1f5', accentColor: '#f472b6', signBg: '#210b19',
    populate(room, cx, cz, cols) {
      const brassMat = createMaterial({ color: '#e2b866', metalness: 0.82, roughness: 0.25 });
      const rackCols = ['#262b35', '#b89468', '#1e40af', '#166534', '#991b1b'];
      [-4.8, 4.8].forEach((rx) => {
        room.add(new Mesh3D(geoBox(0.14, 1.9, 5.2), brassMat).setPos(rx, 1.05, -0.4));
        cols.push({ minX: cx + rx - 0.52, maxX: cx + rx + 0.52, minZ: cz - 3.1, maxZ: cz + 2.3 });
        rackCols.forEach((col, i) => {
          room.add(new Mesh3D(geoBox(0.55, 1.15, 0.42), createMaterial({ color: col, roughness: 0.78 })).setPos(rx, 1.18, -2.2 + i * 0.9));
        });
      });
      // Center velvet ottoman & fitting mirror
      room.add(new Mesh3D(geoCylinder(1.2, 1.2, 0.52, 14), createMaterial({ color: '#831843', roughness: 0.85 })).setPos(0, 0.34, 0.6));
      cols.push({ minX: cx - 1.35, maxX: cx + 1.35, minZ: cz - 0.75, maxZ: cz + 1.95 });
    }
  });

  /* =========================================================================
     6. NOWHERE COUNTY JAIL — MULTI-ROOM 3D PRISON ESCAPE FACILITY (x=500, z=220)
     Player Cell A (bars + bunk + shiv + pryable rear vent) -> Rear Maintenance
     Tunnel -> Security Control Room (Override Switch) -> Sallyport Exit to City!
     ========================================================================= */
  const jailCx = 500, jailCz = 220;
  const jailW = 24, jailH = 4.6, jailD = 20;
  const jailRoom = new Node3D().setPos(jailCx, 0, jailCz);
  const jailFloorMat = createMaterial({ map: createConcreteTexture('#50565f', 5, 4), roughness: 0.82, bumpScale: 0.45, castShadow: false });
  const jailWallMat = createMaterial({ map: createJailBlockTexture(5, 2), roughness: 0.88, bumpScale: 0.55, castShadow: false });
  const jailCeilMat = createMaterial({ color: '#1b1f26', roughness: 0.78, castShadow: false });
  const barMat = createMaterial({ color: '#2b323d', metalness: 0.85, roughness: 0.28 });
  const bunkMat = createMaterial({ color: '#3b424e', metalness: 0.5, roughness: 0.5 });
  const mattressMat = createMaterial({ color: '#9ca3af', roughness: 0.92 });
  const ventMat = createMaterial({ color: '#525b68', metalness: 0.72, roughness: 0.48 });

  // Outer Jail Shell (x: 488..512, z: 210..230)
  jailRoom.add(new Mesh3D(geoBox(jailW, 0.16, jailD), jailFloorMat).setPos(0, 0, 0));
  jailRoom.add(new Mesh3D(geoBox(jailW, 0.2, jailD), jailCeilMat).setPos(0, jailH, 0));
  jailRoom.add(new Mesh3D(geoBox(jailW, jailH, 0.3), jailWallMat).setPos(0, jailH * 0.5, -jailD * 0.5));
  jailRoom.add(new Mesh3D(geoBox(jailW, jailH, 0.3), jailWallMat).setPos(0, jailH * 0.5, jailD * 0.5));
  jailRoom.add(new Mesh3D(geoBox(0.3, jailH, jailD), jailWallMat).setPos(-jailW * 0.5, jailH * 0.5, 0));
  jailRoom.add(new Mesh3D(geoBox(0.3, jailH, jailD), jailWallMat).setPos(jailW * 0.5, jailH * 0.5, 0));

  // Cool institutional fluorescent lighting
  const jailLampMat = createMaterial({ color: '#e2f2ff', emissive: '#cde6ff', emissiveIntensity: 1.9, castShadow: false });
  [-6, 0, 6].forEach((lx) => {
    jailRoom.add(new Mesh3D(geoBox(0.35, 0.08, 3.6), jailLampMat).setPos(lx, jailH - 0.12, 3.5));
    jailRoom.add(new PointLight3D('#d8ecff', 11, 20).setPos(lx, jailH - 0.5, 3.5));
  });
  jailRoom.add(new PointLight3D('#fca5a5', 8, 14).setPos(-7.5, jailH - 0.7, -4.5));
  jailRoom.add(new PointLight3D('#93c5fd', 10, 16).setPos(7.5, jailH - 0.7, -3.5));

  const jailColliders = [];
  // Rear cellblock partition wall at local z = -7.2 (world z = 212.8), leaving a rear maintenance crawl tunnel behind (z = 210.4..212.4)!
  // Gap at local x = -7.5 (vent opening, 1.8m wide) sealed initially by removable vent grate!
  jailRoom.add(new Mesh3D(geoBox(3.6, jailH, 0.28), jailWallMat).setPos(-10.2, jailH * 0.5, -7.2));
  jailColliders.push({ minX: jailCx - 12.0, maxX: jailCx - 8.4, minZ: jailCz - 7.5, maxZ: jailCz - 6.9 });
  jailRoom.add(new Mesh3D(geoBox(10.6, jailH, 0.28), jailWallMat).setPos(-1.3, jailH * 0.5, -7.2));
  jailColliders.push({ minX: jailCx - 6.6, maxX: jailCx + 4.0, minZ: jailCz - 7.5, maxZ: jailCz - 6.9 });
  // Upper wall above the vent opening
  jailRoom.add(new Mesh3D(geoBox(1.8, 2.4, 0.28), jailWallMat).setPos(-7.5, 3.4, -7.2));

  // Pryable Steel Air-Vent Grate at local (-7.5, 1.1, -7.2) -> world (492.5, 212.8)!
  const ventMesh = new Mesh3D(geoBox(1.75, 2.15, 0.14), ventMat).setPos(-7.5, 1.1, -7.2);
  jailRoom.add(ventMesh);
  const ventCollider = { minX: jailCx - 8.5, maxX: jailCx - 6.5, minZ: jailCz - 7.5, maxZ: jailCz - 6.9, active: true };
  jailColliders.push(ventCollider);

  // Solid concrete dividers between Cell A (x: -12..-5), Cell B (x: -5..+2), and Security Control (x: +4..+12)
  // Divider between Cell A & Cell B at local x = -5.0, z = -7.2..-1.2
  jailRoom.add(new Mesh3D(geoBox(0.28, jailH, 6.0), jailWallMat).setPos(-5.0, jailH * 0.5, -4.2));
  jailColliders.push({ minX: jailCx - 5.3, maxX: jailCx - 4.7, minZ: jailCz - 7.3, maxZ: jailCz - 1.1 });
  // East wall of Cell B at local x = +2.0, z = -7.2..-1.2
  jailRoom.add(new Mesh3D(geoBox(0.28, jailH, 6.0), jailWallMat).setPos(2.0, jailH * 0.5, -4.2));
  jailColliders.push({ minX: jailCx + 1.7, maxX: jailCx + 2.3, minZ: jailCz - 7.3, maxZ: jailCz - 1.1 });

  // Solid Iron Cell Bars along local z = -1.2 (world z = 218.8) for Cell A & Cell B
  for (let bx = -11.6; bx <= 1.8; bx += 0.42) {
    // Leave 1.6m sliding cell gate gap at local x = -7.5..-5.9 in Cell A!
    if (bx > -7.5 && bx < -5.9) continue;
    jailRoom.add(new Mesh3D(geoCylinder(0.035, 0.035, jailH, 7), barMat).setPos(bx, jailH * 0.5, -1.2));
  }
  jailRoom.add(new Mesh3D(geoBox(14.0, 0.16, 0.16), barMat).setPos(-5.0, 3.2, -1.2));
  // Fixed bar colliders on both sides of Cell A gate + all of Cell B front
  jailColliders.push({ minX: jailCx - 12.0, maxX: jailCx - 7.45, minZ: jailCz - 1.5, maxZ: jailCz - 0.9 });
  jailColliders.push({ minX: jailCx - 5.95, maxX: jailCx + 2.2, minZ: jailCz - 1.5, maxZ: jailCz - 0.9 });

  // Animated Sliding Cell A Gate (local x = -6.7, z = -1.2 -> world 493.3, 218.8)
  const cellGateNode = new Node3D().setPos(-6.7, 0, -1.2);
  for (let gx = -0.68; gx <= 0.68; gx += 0.34) {
    cellGateNode.add(new Mesh3D(geoCylinder(0.036, 0.036, 3.15, 7), barMat).setPos(gx, 1.58, 0));
  }
  cellGateNode.add(new Mesh3D(geoBox(1.55, 0.12, 0.10), barMat).setPos(0, 1.55, 0));
  cellGateNode.add(new Mesh3D(geoBox(1.55, 0.12, 0.10), barMat).setPos(0, 3.12, 0));
  jailRoom.add(cellGateNode);
  const cellGateCollider = { minX: jailCx - 7.55, maxX: jailCx - 5.85, minZ: jailCz - 1.5, maxZ: jailCz - 0.9, active: true };
  jailColliders.push(cellGateCollider);

  // Cell A Furnishings: Steel Bunk Bed + Stainless Toilet/Sink + Hidden Metal Shiv Prop!
  jailRoom.add(new Mesh3D(geoBox(2.4, 0.45, 1.1), bunkMat).setPos(-10.4, 0.45, -4.5));
  jailRoom.add(new Mesh3D(geoBox(2.2, 0.18, 0.96), mattressMat).setPos(-10.4, 0.76, -4.5));
  jailColliders.push({ minX: jailCx - 11.75, maxX: jailCx - 9.05, minZ: jailCz - 5.2, maxZ: jailCz - 3.8 });
  jailRoom.add(new Mesh3D(geoBox(0.65, 0.85, 0.65), steelSideMat).setPos(-5.8, 0.48, -6.4));
  jailColliders.push({ minX: jailCx - 6.3, maxX: jailCx - 5.3, minZ: jailCz - 6.9, maxZ: jailCz - 5.9 });

  // Hidden Bent Metal Shiv/Tool glinting beside the Cell A bunk (local -9.1, 0.88, -4.5 -> world 490.9, 215.5)
  const shivMesh = new Mesh3D(
    geoBox(0.32, 0.05, 0.08),
    createMaterial({ color: '#fde68a', emissive: '#ffae34', emissiveIntensity: 1.5 })
  ).setPos(-9.4, 0.88, -4.2);
  jailRoom.add(shivMesh);

  // Cell B Furnishings (for fellow inmate Vinnie)
  jailRoom.add(new Mesh3D(geoBox(2.4, 0.45, 1.1), bunkMat).setPos(-3.4, 0.45, -4.5));
  jailRoom.add(new Mesh3D(geoBox(2.2, 0.18, 0.96), mattressMat).setPos(-3.4, 0.76, -4.5));

  // Security Control Desk & Glowing Sallyport Override Panel (East Wing, local x = +8.2, z = -2.0 -> world 508.2, 218.0)
  jailRoom.add(new Mesh3D(geoBox(3.6, 1.05, 1.2), bunkMat).setPos(8.2, 0.56, -2.0));
  jailColliders.push({ minX: jailCx + 6.2, maxX: jailCx + 10.2, minZ: jailCz - 2.8, maxZ: jailCz - 1.2 });
  const overrideMat = createMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 2.2 });
  jailRoom.add(new Mesh3D(geoBox(0.75, 0.55, 0.16), overrideMat).setPos(8.2, 1.38, -2.0));

  // Heavy Steel Sallyport Exit Door at South Wall (local x = 0, z = +9.8 -> world 500, 229.8)
  const sallyportDoorMat = createMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 1.4 });
  jailRoom.add(new Mesh3D(geoBox(2.8, 3.0, 0.22), sallyportDoorMat).setPos(0, 1.58, jailD * 0.5 - 0.18));
  const jailSignTex = createStorefrontSignTexture('NOWHERE COUNTY JAIL', 'CELLBLOCK A · SALLYPORT', '#141218', '#ef4444');
  jailRoom.add(new Mesh3D(geoPlane(7.2, 1.7), createMaterial({ map: jailSignTex, emissiveMap: jailSignTex, emissive: '#ffffff', emissiveIntensity: 0.85, doubleSided: true })).setPos(0, 3.6, jailD * 0.5 - 0.25).setRot(0, Math.PI, 0));

  intGroup.add(jailRoom);
  interiors.jail = {
    id: 'jail',
    title: 'Nowhere County Jail',
    bounds: { minX: jailCx - jailW * 0.5 + 0.7, maxX: jailCx + jailW * 0.5 - 0.7, minZ: jailCz - jailD * 0.5 + 0.7, maxZ: jailCz + jailD * 0.5 - 0.7 },
    spawn: { x: jailCx - 7.5, y: 0.08, z: jailCz - 4.0 }, // Inside Locked Cell A!
    visitorSpawn: { x: jailCx, y: 0.08, z: jailCz + 7.2 }, // Front lobby when visiting voluntarily
    exitPos: { x: jailCx, z: jailCz + jailD * 0.5 - 1.0 },
    returnX: 87.5,
    returnZ: 1365,
    colliders: jailColliders,
    shivPos: { x: jailCx - 9.4, z: jailCz - 4.2 },
    ventPos: { x: jailCx - 7.5, z: jailCz - 6.8 },
    overridePos: { x: jailCx + 8.2, z: jailCz - 0.5 },
    shivMesh,
    ventMesh,
    ventCollider,
    cellGateNode,
    cellGateCollider,
    overrideMat,
    sallyportDoorMat
  };

  root.add(intGroup);

  /* =========================================================================
     GRADE CROSSINGS, FORESTS, PALISADES HILLS & ALPINE PEAKS
     ========================================================================= */
  [180, 540, 900, 1980, 2340].forEach((cz) => {
    root.add(new Mesh3D(geoBox(64, 0.08, 7.5), createMaterial({ color: '#2a2d33', roughness: 0.9 })).setPos(0, 0.04, cz));
    [-1, 1].forEach((side) => {
      root.add(new Mesh3D(geoCylinder(0.08, 0.1, 3.8, 7), mastMat).setPos(side * 4.2, 1.9, cz + side * 4.4));
      solidCylinders.push({ x: side * 4.2, z: cz + side * 4.4, r: 0.2, minY: 0, maxY: 3.8 });
      const bulbMat = createMaterial({ color: '#450a0a', emissive: '#ef4444', emissiveIntensity: 0.2 });
      root.add(new Mesh3D(geoSphere(0.22, 8, 6), bulbMat).setPos(side * 4.2, 3.25, cz + side * 4.4));
      crossingLights.push({ mat: bulbMat, z: cz, phase: side > 0 ? 0 : Math.PI });
    });
  });

  const trunkMat = createMaterial({ map: createBarkTexture(), roughness: 0.94, bumpScale: 0.68 });
  const crownMat = createMaterial({ map: foliageTex, color: '#ffffff', roughness: 0.86, bumpScale: 0.55 });
  function addTreeCluster(zStart, zEnd, count, palette, style = 'deciduous', onlyWest = false) {
    const trunks = new InstancedMesh3D(geoCylinder(0.18, 0.34, 4.2, 7), trunkMat, count);
    const crownGeo = style === 'pine' ? geoCone(2.5, 9.6, 8) : geoSphere(2.8, 9, 7);
    const crowns = new InstancedMesh3D(crownGeo, crownMat, count);

    for (let i = 0; i < count; i++) {
      const z = zStart + Math.random() * (zEnd - zStart);
      // NEVER place trees in Harbor Bay water (z ∈ [895, 1265], east of tracks) or Downtown City (z ∈ [1310, 1910], east of tracks)!
      const forceWest = onlyWest || (z >= 895 && z <= 1275) || (z >= 1310 && z <= 1910);
      const side = forceWest ? -1 : (Math.random() > 0.5 ? 1 : -1);
      const x = side * (12.0 + Math.random() * 62);
      const sc = 0.72 + Math.random() * 0.95;
      const ry = Math.random() * Math.PI * 2;
      const rgb = parseRGB(palette[i % palette.length]);
      const j = 0.88 + Math.random() * 0.24;

      trunks.setInstance(i, { x, y: 2.0 * sc, z }, { x: 0, y: ry, z: 0 }, { x: sc, y: sc, z: sc });
      solidCylinders.push({ x, z, r: 0.36 * sc, minY: 0, maxY: 4.5 * sc });
      crowns.setInstance(
        i,
        { x, y: (style === 'pine' ? 6.4 : 5.4) * sc, z },
        { x: 0, y: ry, z: 0 },
        { x: sc * (0.9 + Math.random() * 0.35), y: sc * (0.9 + Math.random() * 0.35), z: sc },
        [clamp(rgb[0] * j, 0, 1), clamp(rgb[1] * j, 0, 1), clamp(rgb[2] * j, 0, 1)]
      );
    }
    root.add(trunks, crowns);
  }

  addTreeCluster(-65, 560, 320, ['#b8321c', '#d8691e', '#e39a2b', '#8d2417', '#c94c1d'], 'deciduous', false);
  addTreeCluster(540, 960, 220, ['#2e6930', '#3d7d34', '#4d8e3b', '#235427', '#569942'], 'deciduous', false);
  addTreeCluster(960, 1280, 110, ['#2e6930', '#3d7d34', '#4d8e3b'], 'deciduous', true); // Keep Harbor bay clear on East!
  addTreeCluster(1920, 2600, 340, ['#1b3329', '#213d32', '#26453a', '#162922'], 'pine', false);

  // Dream Alley rolling valley hills
  const hillMat = createMaterial({ map: foliageTex, color: '#396b34', roughness: 0.92, bumpScale: 0.45, castShadow: false });
  [
    { x: -78, z: 720, rx: 48, ry: 28, rz: 105 },
    { x: 84, z: 740, rx: 54, ry: 34, rz: 110 }
  ].forEach((h) => root.add(new Mesh3D(geoSphere(1, 14, 10), hillMat).setPos(h.x, -4, h.z).setScale(h.rx, h.ry, h.rz)));

  // Pinecrest Ridge & Mountain Terrain Jagged Snow-Capped Alpine Peaks!
  const rockMat = createMaterial({ map: createRockTexture(), roughness: 0.90, bumpScale: 0.72, castShadow: false });
  const snowMat = createMaterial({ map: createConcreteTexture('#e8eff7', 3, 3), roughness: 0.56, bumpScale: 0.32, castShadow: false });
  [
    { x: -95, z: 2180, r: 72, h: 105 }, { x: 96, z: 2190, r: 76, h: 112 },
    { x: -45, z: 2680, r: 90, h: 155 }, { x: 55, z: 2705, r: 98, h: 174 },
    { x: -120, z: 2560, r: 82, h: 124 }, { x: 125, z: 2550, r: 84, h: 132 },
    { x: 0, z: 2750, r: 118, h: 198 }
  ].forEach((pk) => {
    const ry = Math.random() * Math.PI;
    root.add(new Mesh3D(geoCone(pk.r, pk.h, 7), rockMat).setPos(pk.x, pk.h * 0.45 - 6, pk.z).setRot(0, ry, 0));
    root.add(new Mesh3D(geoCone(pk.r * 0.42, pk.h * 0.42, 7), snowMat).setPos(pk.x, pk.h * 0.76 - 6, pk.z).setRot(0, ry, 0));
  });

  const mistMat = createMaterial({ color: '#c9d6e4', transparent: true, opacity: 0.16, unlit: true, doubleSided: true, depthWrite: false });
  for (let i = 0; i < 8; i++) {
    const bx = (i % 2 === 0 ? -1 : 1) * (18 + i * 8);
    const sheet = new Mesh3D(geoPlane(180, 26), mistMat).setPos(bx, 10 + i * 4.5, 2420 + i * 32);
    root.add(sheet);
    mistLayers.push({ mesh: sheet, speed: 1.4 + i * 0.35, baseX: bx });
  }

  /* =========================================================================
     3D WEATHER PARTICLES (FALLING AUTUMN LEAVES + ALPINE RAIN STREAKS)
     ========================================================================= */
  const leafCount = 300;
  const leafPos = new Float32Array(leafCount * 3);
  const leafCols = new Float32Array(leafCount * 3);
  const leafPal = [parseRGB('#d94624'), parseRGB('#e8892a'), parseRGB('#c22b18'), parseRGB('#f0b638')];
  for (let i = 0; i < leafCount; i++) {
    leafPos[i * 3] = (Math.random() - 0.5) * 34;
    leafPos[i * 3 + 1] = Math.random() * 14;
    leafPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
    const c = leafPal[i % leafPal.length];
    leafCols[i * 3] = c[0]; leafCols[i * 3 + 1] = c[1]; leafCols[i * 3 + 2] = c[2];
  }
  const leafPoints = new Points3D(leafPos, { colors: leafCols, size: 4.5, opacity: 0.9 });
  root.add(leafPoints);

  const rainCount = 850;
  const rainPos = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (Math.random() - 0.5) * 42;
    rainPos[i * 3 + 1] = Math.random() * 22;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * 56;
  }
  const rainPoints = new Points3D(rainPos, { color: '#cfe0f5', size: 2.2, opacity: 0.65 });
  root.add(rainPoints);

  function updateEnvironment(dt, focusZ, trainZ, env) {
    // Interpolate smoothly across all 8 station biomes!
    let idx = 0;
    for (let i = 0; i < STATION_SPECS.length - 1; i++) {
      if (focusZ >= STATION_SPECS[i].z) idx = i;
    }
    const stA = STATION_SPECS[idx];
    const stB = STATION_SPECS[Math.min(STATION_SPECS.length - 1, idx + 1)];
    const span = Math.max(1, stB.z - stA.z);
    const rawT = clamp((focusZ - stA.z) / span, 0, 1);
    const st = rawT * rawT * (3 - 2 * rawT);

    lerpRGB(env.skyTop, stA.skyTop, stB.skyTop, st);
    lerpRGB(env.skyMid, stA.skyMid, stB.skyMid, st);
    lerpRGB(env.skyHor, stA.skyHor, stB.skyHor, st);
    lerpRGB(env.cloudCol, stA.cloudCol, stB.cloudCol, st);
    lerpRGB(env.fogColor, stA.fogColor, stB.fogColor, st);
    lerpRGB(env.sunColor, stA.sunColor, stB.sunColor, st);
    lerpRGB(env.hemiSky, stA.hemiSky, stB.hemiSky, st);
    lerpRGB(env.hemiGround, stA.hemiGround, stB.hemiGround, st);
    lerpRGB(groundMat.color, stA.groundCol, stB.groundCol, st);

    env.cloudDensity = lerp(stA.cloudDensity, stB.cloudDensity, st);
    env.sunDir[0] = lerp(stA.sunDir[0], stB.sunDir[0], st);
    env.sunDir[1] = lerp(stA.sunDir[1], stB.sunDir[1], st);
    env.sunDir[2] = lerp(stA.sunDir[2], stB.sunDir[2], st);
    env.fogDensity = lerp(stA.fogDensity, stB.fogDensity, st);
    env.sunIntensity = lerp(stA.sunIntensity, stB.sunIntensity, st);
    env.hemiIntensity = lerp(stA.hemiIntensity, stB.hemiIntensity, st);
    env.sunStrength = focusZ > 2280 ? lerp(1.0, 0.15, clamp((focusZ - 2280) / 240, 0, 1)) : 1.0;

    const nowSec = performance.now() * 0.001;

    // Falling autumn leaves around Hit Avenue & Amber Crossing
    const leafVis = clamp(1 - (focusZ - 320) / 240, 0, 1);
    leafPoints.visible = leafVis > 0.02;
    if (leafPoints.visible) {
      leafPoints.opacity = leafVis * 0.9;
      leafPoints.position.z = focusZ;
      for (let i = 0; i < leafCount; i++) {
        leafPos[i * 3] += Math.sin(nowSec * 1.4 + i) * dt * 0.55;
        leafPos[i * 3 + 1] -= dt * (0.9 + (i % 5) * 0.15);
        if (leafPos[i * 3 + 1] < 0.2) leafPos[i * 3 + 1] = 13.5;
      }
      leafPoints.dirty = true;
    }

    // Falling alpine rain around Pinecrest Ridge & Mountain Terrain
    const rainVis = clamp((focusZ - 2100) / 260, 0, 1);
    rainPoints.visible = rainVis > 0.02;
    if (rainPoints.visible) {
      rainPoints.opacity = rainVis * 0.72;
      rainPoints.position.z = focusZ;
      for (let i = 0; i < rainCount; i++) {
        rainPos[i * 3] -= dt * 1.6;
        rainPos[i * 3 + 1] -= dt * 19.5;
        if (rainPos[i * 3 + 1] < 0.1) {
          rainPos[i * 3 + 1] = 21;
          rainPos[i * 3] = (Math.random() - 0.5) * 42;
        }
      }
      rainPoints.dirty = true;
    }

    // Animate live city traffic cars along Nowhere Boulevard & East Avenue!
    for (const car of trafficCars) {
      car.z += car.dir * car.speed * dt;
      if (car.z > 1885) car.z = 1335;
      else if (car.z < 1335) car.z = 1885;
      car.node.position.z = car.z;
    }

    // Animate Harbor Lighthouse pulse, cycling Downtown Traffic Signals & Central Fountain Plume
    if (lighthouseBeam) {
      lighthouseBeam.intensity = Math.abs(focusZ - 1080) < 220 ? (10 + 12 * (0.5 + 0.5 * Math.sin(nowSec * 2.2))) : 0;
    }
    if (fountainPlume) {
      fountainPlume.scale.y = 0.88 + 0.18 * Math.sin(nowSec * 4.2);
    }
    for (const sig of trafficSignals) {
      const cyc = (nowSec + sig.offset) % 12;
      sig.grn.emissiveIntensity = cyc < 5.5 ? 2.8 : 0.15;
      sig.yel.emissiveIntensity = cyc >= 5.5 && cyc < 7.2 ? 2.8 : 0.15;
      sig.red.emissiveIntensity = cyc >= 7.2 ? 2.8 : 0.15;
    }

    for (const m of mistLayers) m.mesh.position.x = m.baseX + Math.sin(nowSec * 0.12 * m.speed) * 18;

    for (const cl of crossingLights) {
      const dist = Math.abs(trainZ - cl.z);
      cl.mat.emissiveIntensity = dist < 85 ? (Math.sin(nowSec * 10 + cl.phase) > 0 ? 3.5 : 0.2) : 0.1;
    }

    for (const ll of lampLights) {
      ll.light.intensity = Math.abs(focusZ - ll.stationZ) < 120 ? ll.baseIntensity : 0;
    }

    // Gently bob visible quest collectibles
    Object.values(questProps).forEach((p, idx) => {
      if (p.visible && p.children[0]) {
        p.children[0].rotation.y = nowSec * 1.3 + idx;
      }
    });
  }

  return {
    interactables,
    buildingColliders,
    solidCylinders,
    obstacles,
    buildingDoors,
    interiors,
    trafficCars,
    questProps,
    basketballCourt,
    updateEnvironment
  };
}
