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
} from './gl.js?v=22';
import {
  createAlloyWheelTexture,
  createBallastTexture,
  createBarkTexture,
  createBasketballCourtTexture,
  createBasketballTexture,
  createBrushedSteelTexture,
  createCarFrontGrilleTexture,
  createCarGlassTexture,
  createCarPaintTexture,
  createConcreteTexture,
  createContactShadowTexture,
  createCorrugatedRoofTexture,
  createFabricWeaveTexture,
  createFoliageTexture,
  createHeadlightPoolTexture,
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
} from './textures.js?v=22';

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
    openEast: true,
    paverStyle: 'autumn',
    image: '/nowhere-line/assets/hit-avenue.jpg',
    description: 'Golden sunset through crimson maples, Victorian lamps, and the rustic Autumn Maple Orchard off the east ramp.',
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
    openEast: true,
    paverStyle: 'autumn',
    image: '/nowhere-line/assets/amber-crossing.jpg',
    description: 'Brick clocktower junction, iron valley footbridge, and the Watchmaker Courtyard & Gazebo off the east ramp.',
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
    openEast: true,
    paverStyle: 'summer',
    image: '/nowhere-line/assets/dream-alley.jpg',
    description: 'Bright summer sunlight, lush rolling valley hills, and the Capybara Sanctuary & Petting Zoo right off the east platform!',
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
    openEast: true,
    paverStyle: 'rain',
    image: '/nowhere-line/assets/pinecrest-ridge.jpg',
    description: 'Steep evergreen canyon station with the cedar Fire Lookout Cabin & Alpine Campfire right off the east ramp.',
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
    description: 'Rain-slicked mirror platforms beneath jagged snow-capped peaks — drive north straight into the lit Mountain Tunnel!',
    led: ['Northstar Tunnel', 'AHEAD', 'Neon Arcade', '6 Min'],
    skyTop: parseRGB('#202834'), skyMid: parseRGB('#475262'), skyHor: parseRGB('#8290a0'),
    cloudCol: parseRGB('#7b8796'), cloudDensity: 0.85,
    fogColor: parseRGB('#566373'), fogDensity: 0.0058,
    sunColor: parseRGB('#b6cce6'), sunIntensity: 1.2, sunDir: [-0.35, 0.65, 0.65],
    hemiSky: parseRGB('#8da3bd'), hemiGround: parseRGB('#252d38'), hemiIntensity: 0.85,
    groundCol: parseRGB('#222931')
  },
  {
    id: 'northstar-gateway',
    name: 'Northstar Gateway',
    short: 'NORTHSTAR',
    subtitle: 'North Portal · Starlight Ave',
    weatherLabel: 'STARLIGHT NIGHT',
    zoneTag: 'NORTHSTAR ENTRY',
    accent: '#22d3ee',
    z: 3120,
    zMin: 3084,
    zMax: 3156,
    canopySide: -1,
    openEast: true,
    paverStyle: 'rain',
    image: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#071326"/><stop offset="60%" stop-color="#0e2a4a"/><stop offset="100%" stop-color="#143c5e"/></linearGradient></defs><rect width="320" height="180" fill="url(#g)"/><path d="M0 132 L58 66 L112 124 L170 84 L235 128 L320 96 L320 180 L0 180 Z" fill="#0d1b2d"/><rect x="195" y="54" width="26" height="86" fill="#0f2338" stroke="#22d3ee" stroke-width="1.5"/><rect x="230" y="36" width="32" height="104" fill="#102740" stroke="#38bdf8" stroke-width="1.5"/><rect x="270" y="64" width="24" height="76" fill="#0f2338" stroke="#ec4899" stroke-width="1.5"/><line x1="0" y1="146" x2="320" y2="146" stroke="#22d3ee" stroke-width="2"/><text x="16" y="30" fill="#7dd3fc" font-family="monospace" font-size="11" font-weight="700">NORTHSTAR GATEWAY · 3120M</text></svg>'),
    description: 'Emerge from the 360m Mountain Tunnel into Northstar City — neon glass plazas, cool starlight skies, and Starlight Avenue.',
    led: ['Neon Arcade', '2 Min', 'Aurora Terminus', '7 Min'],
    skyTop: parseRGB('#070d1d'), skyMid: parseRGB('#0f2340'), skyHor: parseRGB('#1d4b6e'),
    cloudCol: parseRGB('#38bdf8'), cloudDensity: 0.24,
    fogColor: parseRGB('#10263f'), fogDensity: 0.0024,
    sunColor: parseRGB('#7dd3fc'), sunIntensity: 0.95, sunDir: [0.42, 0.58, 0.70],
    hemiSky: parseRGB('#38bdf8'), hemiGround: parseRGB('#121c2c'), hemiIntensity: 0.92,
    groundCol: parseRGB('#151d29')
  },
  {
    id: 'neon-arcade',
    name: 'Neon Arcade',
    short: 'NEON ARCADE',
    subtitle: 'Northstar Entertainment Core',
    weatherLabel: 'NEON NIGHT',
    zoneTag: 'NEON DISTRICT',
    accent: '#ec4899',
    z: 3480,
    zMin: 3444,
    zMax: 3516,
    canopySide: -1,
    openEast: true,
    paverStyle: 'city',
    image: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#120824"/><stop offset="65%" stop-color="#281140"/><stop offset="100%" stop-color="#3c1756"/></linearGradient></defs><rect width="320" height="180" fill="url(#g)"/><rect x="24" y="42" width="42" height="118" fill="#181228" stroke="#ec4899" stroke-width="2"/><rect x="82" y="24" width="52" height="136" fill="#151026" stroke="#22d3ee" stroke-width="2"/><rect x="150" y="50" width="46" height="110" fill="#1b1230" stroke="#f472b6" stroke-width="2"/><rect x="212" y="30" width="48" height="130" fill="#13162b" stroke="#38bdf8" stroke-width="2"/><rect x="274" y="58" width="32" height="102" fill="#1c112d" stroke="#a855f7" stroke-width="2"/><line x1="0" y1="158" x2="320" y2="158" stroke="#ec4899" stroke-width="2.5"/><text x="16" y="24" fill="#f9a8d4" font-family="monospace" font-size="11" font-weight="700">NEON ARCADE · STARLIGHT AVE</text></svg>'),
    description: 'Vibrant neon towers, Starlight Ramen Bar, Northstar Tech Arcade, glowing crosswalks, and pulsing midnight traffic.',
    led: ['Skybridge Central', '2 Min', 'Aurora Terminus', '5 Min'],
    skyTop: parseRGB('#0b071c'), skyMid: parseRGB('#24123d'), skyHor: parseRGB('#4b1d5e'),
    cloudCol: parseRGB('#e879f9'), cloudDensity: 0.28,
    fogColor: parseRGB('#1d1433'), fogDensity: 0.0022,
    sunColor: parseRGB('#f0abfc'), sunIntensity: 0.92, sunDir: [0.35, 0.55, 0.75],
    hemiSky: parseRGB('#c084fc'), hemiGround: parseRGB('#1b132b'), hemiIntensity: 0.96,
    groundCol: parseRGB('#191726')
  },
  {
    id: 'skybridge-central',
    name: 'Skybridge Central',
    short: 'SKYBRIDGE',
    subtitle: 'Northstar Financial Towers',
    weatherLabel: 'CYBER NIGHT',
    zoneTag: 'SKYBRIDGE CORE',
    accent: '#a855f7',
    z: 3840,
    zMin: 3804,
    zMax: 3876,
    canopySide: -1,
    openEast: true,
    paverStyle: 'city',
    image: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#090c1f"/><stop offset="65%" stop-color="#1c1a47"/><stop offset="100%" stop-color="#2e2466"/></linearGradient></defs><rect width="320" height="180" fill="url(#g)"/><rect x="30" y="18" width="54" height="146" fill="#12162d" stroke="#a855f7" stroke-width="2"/><rect x="220" y="14" width="60" height="150" fill="#12162d" stroke="#38bdf8" stroke-width="2"/><rect x="84" y="68" width="136" height="16" fill="#1e2948" stroke="#38bdf8" stroke-width="2"/><rect x="84" y="106" width="136" height="14" fill="#251d47" stroke="#c084fc" stroke-width="2"/><text x="16" y="24" fill="#d8b4fe" font-family="monospace" font-size="11" font-weight="700">SKYBRIDGE CENTRAL · 3840M</text></svg>'),
    description: 'Soaring violet-lit skyscrapers linked by elevated glass skybridges spanning the tracks and Starlight Avenue.',
    led: ['Aurora Terminus', '2 Min', 'Mountain Tunnel', '7 Min'],
    skyTop: parseRGB('#070b1a'), skyMid: parseRGB('#1a1c42'), skyHor: parseRGB('#33326b'),
    cloudCol: parseRGB('#818cf8'), cloudDensity: 0.26,
    fogColor: parseRGB('#161938'), fogDensity: 0.0021,
    sunColor: parseRGB('#a5b4fc'), sunIntensity: 0.96, sunDir: [0.28, 0.62, 0.72],
    hemiSky: parseRGB('#818cf8'), hemiGround: parseRGB('#16182c'), hemiIntensity: 0.94,
    groundCol: parseRGB('#171929')
  },
  {
    id: 'aurora-terminus',
    name: 'Aurora Terminus',
    short: 'AURORA BAY',
    subtitle: 'Northern Waterfront Overlook',
    weatherLabel: 'AURORA BOREALIS',
    zoneTag: 'AURORA BAY',
    accent: '#34d399',
    z: 4200,
    zMin: 4164,
    zMax: 4236,
    canopySide: -1,
    openEast: true,
    paverStyle: 'rain',
    image: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#041219"/><stop offset="55%" stop-color="#0a2d36"/><stop offset="100%" stop-color="#0f3d42"/></linearGradient></defs><rect width="320" height="180" fill="url(#g)"/><path d="M0 58 Q80 20 160 52 T320 42 L320 74 Q240 88 160 66 T0 84 Z" fill="#34d399" opacity="0.38"/><path d="M0 80 Q95 44 190 72 T320 60 L320 88 Q210 100 130 82 T0 98 Z" fill="#a855f7" opacity="0.28"/><rect x="0" y="138" width="320" height="42" fill="#082430"/><line x1="0" y1="138" x2="320" y2="138" stroke="#34d399" stroke-width="2"/><text x="16" y="24" fill="#6ee7b7" font-family="monospace" font-size="11" font-weight="700">AURORA TERMINUS · 4200M</text></svg>'),
    description: 'Northernmost coastal terminus beneath shimmering emerald-violet Aurora Borealis ribbons — keep driving north into the Loop Mountain Tunnel back to Hit Avenue!',
    led: ['Hit Ave Loop Tunnel', 'AHEAD', 'Hit Avenue', '3 Min'],
    skyTop: parseRGB('#040e18'), skyMid: parseRGB('#0b2d38'), skyHor: parseRGB('#18555c'),
    cloudCol: parseRGB('#34d399'), cloudDensity: 0.34,
    fogColor: parseRGB('#0c2934'), fogDensity: 0.0020,
    sunColor: parseRGB('#6ee7b7'), sunIntensity: 1.05, sunDir: [0.22, 0.56, 0.80],
    hemiSky: parseRGB('#34d399'), hemiGround: parseRGB('#0e212b'), hemiIntensity: 1.02,
    groundCol: parseRGB('#112126')
  }
];

export const WORLD_Z_MIN = -280;
export const WORLD_Z_MAX = 4520;
export const TUNNEL_Z_START = 2600;
export const TUNNEL_Z_END = 2960;
export const NORTH_LOOP_TUNNEL_START = 4280;
export const NORTH_LOOP_TUNNEL_END = 4480;
export const SOUTH_LOOP_TUNNEL_START = -260;
export const SOUTH_LOOP_TUNNEL_END = -60;
export const LOOP_WRAP_NORTH_Z = 4420;
export const LOOP_WRAP_SOUTH_Z = -200;
export const LOOP_SHIFT_Z = LOOP_WRAP_NORTH_Z - LOOP_WRAP_SOUTH_Z; // 4620m (exact 231 * 20m tunnel rib alignment!)
export const PLATFORM_Y = 0.95;

export function isInAnyTunnel(z, pad = 0) {
  return (
    (z >= TUNNEL_Z_START - pad && z <= TUNNEL_Z_END + pad) ||
    (z >= NORTH_LOOP_TUNNEL_START - pad && z <= NORTH_LOOP_TUNNEL_END + pad) ||
    (z >= SOUTH_LOOP_TUNNEL_START - pad && z <= SOUTH_LOOP_TUNNEL_END + pad)
  );
}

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
    if (isInAnyTunnel(z, 10)) continue;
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

      // Omit outer fence on East (+1) side for open-plaza stations (Harbor Pier, Downtown, Midtown, Northstar City)!
      if (!(side === 1 && st.openEast)) {
        const fenceX = side * (1.75 + platWidth - 0.14);
        group.add(new Mesh3D(geoBox(0.08, 0.08, len), ironMat).setPos(fenceX, PLATFORM_Y + 1.15, st.z));
        group.add(new Mesh3D(geoBox(0.06, 0.06, len), ironMat).setPos(fenceX, PLATFORM_Y + 0.18, st.z));
        // Solid full-height fence collider so player can NEVER noclip through station fences from either side!
        buildingColliders.push({
          minX: fenceX - 0.24, maxX: fenceX + 0.24, minZ: st.zMin, maxZ: st.zMax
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

  // Photorealistic Multi-Part 3D City Vehicles (Yellow Cabs, Sedans, SUVs & Northstar Cyber-Coupes!)
  const wheelTireMat = createMaterial({ color: '#111419', roughness: 0.90, metalness: 0.04 });
  const alloyRimMat = createMaterial({ map: createAlloyWheelTexture(), roughness: 0.24, metalness: 0.82 });
  const carGlassMat = createMaterial({ map: createCarGlassTexture(), roughness: 0.08, metalness: 0.72 });
  const carGrilleMat = createMaterial({ map: createCarFrontGrilleTexture(), roughness: 0.34, metalness: 0.65 });
  const bumperMat = createMaterial({ color: '#14171e', roughness: 0.62, metalness: 0.18 });
  const chromeTrimMat = createMaterial({ color: '#e2e8f0', roughness: 0.14, metalness: 0.94 });
  const headMat = createMaterial({ color: '#fffdf2', emissive: '#fff4cf', emissiveIntensity: 3.1, castShadow: false });
  const tailMat = createMaterial({ color: '#ff3b3b', emissive: '#ef4444', emissiveIntensity: 2.8, castShadow: false });
  const drlAmberMat = createMaterial({ color: '#ffd080', emissive: '#f59e0b', emissiveIntensity: 2.2, castShadow: false });
  const taxiSignMat = createMaterial({ color: '#fff2b2', emissive: '#facc15', emissiveIntensity: 2.6, castShadow: false });
  const shadowMat = createMaterial({ map: createContactShadowTexture(), transparent: true, opacity: 0.90, unlit: true, depthWrite: false, castShadow: false });
  const headPoolMat = createMaterial({ map: createHeadlightPoolTexture(), transparent: true, opacity: 0.72, unlit: true, depthWrite: false, castShadow: false });

  function buildRealisticCar({ color, isTaxi = false, isSuv = false, neonMat = null, neonHex = null }) {
    const car = new Node3D();
    const paintMat = createMaterial({
      map: createCarPaintTexture(color, isTaxi, neonHex),
      roughness: 0.14,
      metalness: 0.72,
      bumpScale: 0.12
    });

    // 1. Deep Grounded Ambient-Occlusion Shadow + Projected Road Headlight Cone!
    car.add(new Mesh3D(geoPlane(2.72, 5.35), shadowMat).setPos(0, 0.21, 0).setRot(-Math.PI / 2, 0, 0));
    car.add(new Mesh3D(geoPlane(2.8, 5.2), headPoolMat).setPos(0, 0.22, 4.65).setRot(-Math.PI / 2, 0, 0));

    // 2. Sculpted Lower Aerodynamic Chassis, Rocker Panels & Bumpers
    car.add(new Mesh3D(geoBox(1.94, 0.22, 4.58), bumperMat).setPos(0, 0.44, 0));
    car.add(new Mesh3D(geoBox(1.96, 0.56, 4.46), paintMat).setPos(0, 0.80, 0));
    // Sculpted Hood Deck (Front) & Rear Trunk / Hatch
    car.add(new Mesh3D(geoBox(1.86, 0.14, 1.38), paintMat).setPos(0, 1.10, 1.46).setRot(0.06, 0, 0));
    if (!isSuv) {
      car.add(new Mesh3D(geoBox(1.86, 0.12, 0.95), paintMat).setPos(0, 1.11, -1.68).setRot(-0.04, 0, 0));
    }

    // 3. Tapered Greenhouse Cabin, Sloped Windshield, Rear Glass, Roof & Side Mirrors
    const cabLen = isSuv ? 2.75 : 2.18;
    const cabZ = isSuv ? -0.45 : -0.18;
    const cabH = isSuv ? 0.68 : 0.56;
    const cabY = 1.08 + cabH * 0.5;
    car.add(new Mesh3D(geoBox(1.66, cabH, cabLen), carGlassMat).setPos(0, cabY, cabZ));
    // Painted Roof Cap & Chrome Side Window Beltline Trim
    car.add(new Mesh3D(geoBox(1.62, 0.08, cabLen - 0.18), paintMat).setPos(0, cabY + cabH * 0.5 + 0.02, cabZ));
    // Sloped Laminated Front Windshield & Rear Glass Panels
    car.add(new Mesh3D(geoBox(1.62, 0.68, 0.07), carGlassMat).setPos(0, cabY - 0.02, cabZ + cabLen * 0.5 + 0.14).setRot(-0.46, 0, 0));
    if (!isSuv) {
      car.add(new Mesh3D(geoBox(1.60, 0.64, 0.07), carGlassMat).setPos(0, cabY - 0.02, cabZ - cabLen * 0.5 - 0.14).setRot(0.46, 0, 0));
    }
    // Side-View Wing Mirrors
    [-1.04, 1.04].forEach((mx) => {
      car.add(new Mesh3D(geoBox(0.18, 0.11, 0.16), paintMat).setPos(mx, 1.14, 0.68));
    });

    // NYC Yellow Cab Illuminated Roof Medallion Light Box!
    if (isTaxi) {
      car.add(new Mesh3D(geoBox(0.68, 0.20, 0.24), taxiSignMat).setPos(0, cabY + cabH * 0.5 + 0.15, 0.05));
    }
    if (neonMat) {
      car.add(new Mesh3D(geoBox(1.78, 0.07, 4.1), neonMat).setPos(0, 0.30, 0));
    }

    // 4. Detailed Front Fascia (Textured Chrome Grille + License Plate + Dual LED Headlights + Amber Markers)
    car.add(new Mesh3D(geoPlane(1.18, 0.44), carGrilleMat).setPos(0, 0.72, 2.25));
    [-0.68, 0.68].forEach((hx) => {
      car.add(new Mesh3D(geoBox(0.36, 0.15, 0.09), headMat).setPos(hx, 0.84, 2.22));
      car.add(new Mesh3D(geoBox(0.12, 0.10, 0.08), drlAmberMat).setPos(hx + Math.sign(hx) * 0.22, 0.82, 2.18));
    });

    // 5. Detailed Rear Fascia (Full-Width Ruby LED Brake Bar + License Plate + Twin Chrome Exhausts)
    car.add(new Mesh3D(geoBox(1.76, 0.14, 0.09), tailMat).setPos(0, 0.86, -2.23));
    car.add(new Mesh3D(geoBox(0.46, 0.22, 0.05), chromeTrimMat).setPos(0, 0.62, -2.24));
    [-0.56, 0.56].forEach((ex) => {
      car.add(new Mesh3D(geoCylinder(0.055, 0.055, 0.18, 8), chromeTrimMat).setPos(ex, 0.38, -2.28).setRot(Math.PI * 0.5, 0, 0));
    });

    // 6. Four Spinning Multi-Part Wheels (Deep Rubber Tire + Textured 5-Spoke Machined Alloy Rims!)
    const wheels = [];
    const tireGeo = geoCylinder(0.35, 0.35, 0.24, 14);
    const rimGeo = geoCylinder(0.31, 0.31, 0.26, 14);
    [-0.95, 0.95].forEach((wx) => {
      [-1.38, 1.38].forEach((wz) => {
        const wNode = new Node3D().setPos(wx, 0.50, wz);
        wNode.add(new Mesh3D(tireGeo, wheelTireMat).setRot(0, 0, Math.PI * 0.5));
        wNode.add(new Mesh3D(rimGeo, alloyRimMat).setRot(0, 0, Math.PI * 0.5));
        car.add(wNode);
        wheels.push(wNode);
      });
    });

    return { node: car, wheels };
  }

  // 10 Realistic Live Moving 3D AI City Cars cruising up & down Nowhere Boulevard & East Avenue!
  const downtownCarSpecs = [
    { color: '#f5b82e', isTaxi: true, isSuv: false },
    { color: '#b91c1c', isTaxi: false, isSuv: false },
    { color: '#1d4ed8', isTaxi: false, isSuv: true },
    { color: '#e2e8f0', isTaxi: false, isSuv: false },
    { color: '#1e293b', isTaxi: false, isSuv: true },
    { color: '#0f766e', isTaxi: false, isSuv: false },
    { color: '#f5b82e', isTaxi: true, isSuv: false },
    { color: '#64748b', isTaxi: false, isSuv: true },
    { color: '#4c1d95', isTaxi: false, isSuv: false },
    { color: '#f1f5f9', isTaxi: false, isSuv: true }
  ];

  for (let i = 0; i < downtownCarSpecs.length; i++) {
    const laneIdx = i % 4;
    const laneX = laneIdx === 0 ? 18.6 : (laneIdx === 1 ? 25.4 : (laneIdx === 2 ? 72.6 : 79.4));
    const dir = laneIdx % 2 === 0 ? 1 : -1;
    const speed = 9.5 + (i % 4) * 2.8;
    const built = buildRealisticCar(downtownCarSpecs[i]);
    const startZ = 1350 + i * 52;
    built.node.setPos(laneX, 0, startZ).setRot(0, dir > 0 ? 0 : Math.PI, 0);
    cityGroup.add(built.node);
    trafficCars.push({ node: built.node, wheels: built.wheels, x: laneX, z: startZ, dir, speed, minZ: 1335, maxZ: 1885 });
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

  // 8 NEW OFF-STATION SIDE QUEST COLLECTIBLES (Across ALL Stops + Capybara Sanctuary!)
  makeQuestProp('orchard-cider', 34.5, 0.16, 14.0, '#f59e0b', 'box');
  makeQuestProp('brass-pendulum', 32.5, 0.16, 376.0, '#eab308', 'beacon');
  makeQuestProp('yuzu-crate', 19.8, 0.18, 708.5, '#facc15', 'box');
  makeQuestProp('harbor-bottle', 28.6, 0.42, 1091.0, '#38bdf8', 'beacon');
  makeQuestProp('ranger-radio', 33.5, 0.16, 2176.0, '#22c55e', 'box');
  makeQuestProp('tunnel-sensor', 3.2, 0.08, 2972.0, '#22d3ee', 'beacon');
  makeQuestProp('arcade-token', 43.2, 0.16, 3530.0, '#ec4899', 'box');
  makeQuestProp('aurora-prism', 31.8, 0.42, 4203.0, '#34d399', 'beacon');

  /* =========================================================================
     CAPYBARA SANCTUARY & PETTING ZOO (DREAM ALLEY EAST: x=12..44, z=695..745)
     + OFF-STATION LANDMARKS AT HIT AVENUE, AMBER CROSSING & PINECREST RIDGE!
     ========================================================================= */
  const landmarksGroup = new Node3D();
  const capybaras = [];

  // 1. CAPYBARA SANCTUARY & PETTING ZOO (Dream Alley East!)
  const meadowMat = createMaterial({ map: foliageTex, color: '#437c3b', roughness: 0.90, bumpScale: 0.42, castShadow: false });
  const warmTimberMat = createMaterial({ map: createWoodPlankTexture('#8c5e38', 2, 1), roughness: 0.78, bumpScale: 0.52 });
  const stoneRimMat = createMaterial({ map: createRockTexture(), color: '#8f98a3', roughness: 0.86, bumpScale: 0.55 });
  const hotSpringMat = createMaterial({ color: '#38d9c8', emissive: '#14b8a6', emissiveIntensity: 0.35, roughness: 0.08, metalness: 0.35 });
  const yuzuMat = createMaterial({ color: '#facc15', emissive: '#eab308', emissiveIntensity: 0.25, roughness: 0.38 });
  const melonMat = createMaterial({ color: '#15803d', roughness: 0.55 });
  const melonRedMat = createMaterial({ color: '#ef4444', roughness: 0.48 });

  // Sunlit fenced pasture slab
  landmarksGroup.add(new Mesh3D(geoBox(34, 0.16, 52), meadowMat).setPos(28, 0.08, 720));
  landmarksGroup.add(new Mesh3D(geoBox(6.5, 0.14, 14), sidewalkMat).setPos(12.2, 0.10, 720));

  // Grand Timber Petting Zoo Archway + Illuminated Sign (x = 13.5, z = 720)
  [-3.4, 3.4].forEach((az) => {
    landmarksGroup.add(new Mesh3D(geoCylinder(0.18, 0.22, 4.2, 8), warmTimberMat).setPos(13.5, 2.1, 720 + az));
    solidCylinders.push({ x: 13.5, z: 720 + az, r: 0.28, minY: 0, maxY: 4.2 });
  });
  landmarksGroup.add(new Mesh3D(geoBox(0.45, 0.42, 7.6), warmTimberMat).setPos(13.5, 4.15, 720));
  const zooSignTex = createStorefrontSignTexture('CAPYBARA SANCTUARY', 'PETTING ZOO & YUZU HOT SPRING', '#1b2e1e', '#facc15');
  landmarksGroup.add(
    new Mesh3D(geoPlane(6.2, 1.45), createMaterial({ map: zooSignTex, emissiveMap: zooSignTex, emissive: '#ffffff', emissiveIntensity: 0.65, doubleSided: true }))
      .setPos(13.25, 4.85, 720)
      .setRot(0, -Math.PI * 0.5, 0)
  );

  // Solid Split-Rail Timber Perimeter Fence (with open 6.2m front gate at x=13.5, z=716.9..723.1!)
  const addFenceRun = (cx, cz, lenX, lenZ) => {
    landmarksGroup.add(new Mesh3D(geoBox(lenX, 0.12, lenZ), warmTimberMat).setPos(cx, 1.05, cz));
    landmarksGroup.add(new Mesh3D(geoBox(lenX, 0.10, lenZ), warmTimberMat).setPos(cx, 0.56, cz));
    buildingColliders.push({ minX: cx - lenX * 0.5 - 0.18, maxX: cx + lenX * 0.5 + 0.18, minZ: cz - lenZ * 0.5 - 0.18, maxZ: cz + lenZ * 0.5 + 0.18 });
  };
  addFenceRun(28.5, 695.0, 30.5, 0.22); // South fence
  addFenceRun(28.5, 745.0, 30.5, 0.22); // North fence
  addFenceRun(43.8, 720.0, 0.22, 50.2); // East fence
  addFenceRun(13.5, 705.6, 0.22, 21.2); // West fence south of gate
  addFenceRun(13.5, 734.4, 0.22, 21.2); // West fence north of gate
  for (let fx = 14; fx <= 44; fx += 5) {
    [695, 745].forEach((fz) => landmarksGroup.add(new Mesh3D(geoCylinder(0.11, 0.13, 1.35, 7), warmTimberMat).setPos(fx, 0.68, fz)));
  }
  for (let fz = 695; fz <= 745; fz += 5) {
    landmarksGroup.add(new Mesh3D(geoCylinder(0.11, 0.13, 1.35, 7), warmTimberMat).setPos(43.8, 0.68, fz));
    if (Math.abs(fz - 720) > 3.5) landmarksGroup.add(new Mesh3D(geoCylinder(0.11, 0.13, 1.35, 7), warmTimberMat).setPos(13.5, 0.68, fz));
  }

  // Steaming Japanese Yuzu Hot-Spring Soaking Pool (x = 31.5, z = 720, r = 5.2m)
  landmarksGroup.add(new Mesh3D(geoCylinder(5.45, 5.85, 0.62, 18), stoneRimMat).setPos(31.5, 0.34, 720));
  landmarksGroup.add(new Mesh3D(geoCylinder(4.85, 4.85, 0.16, 18), hotSpringMat).setPos(31.5, 0.54, 720));
  solidCylinders.push({ x: 31.5, z: 720, r: 5.25, minY: 0, maxY: 1.5 });
  // Floating Golden Yuzu Citrus Fruits bobbing in the thermal bath!
  [
    [29.2, 718.5], [30.6, 722.4], [33.4, 718.2], [32.8, 722.8], [34.5, 720.4], [28.4, 720.9]
  ].forEach(([yx, yz]) => {
    landmarksGroup.add(new Mesh3D(geoSphere(0.15, 10, 8), yuzuMat).setPos(yx, 0.65, yz));
  });
  const springLight = new PointLight3D('#fde68a', 10, 26).setPos(31.5, 3.8, 720);
  landmarksGroup.add(springLight);
  lampLights.push({ light: springLight, stationZ: 720, baseIntensity: 10, range: 95 });

  // Wooden Watermelon & Greens Feeding Trough (x = 18.2, z = 708)
  landmarksGroup.add(new Mesh3D(geoBox(2.6, 0.55, 1.15), warmTimberMat).setPos(18.2, 0.42, 708));
  landmarksGroup.add(new Mesh3D(geoSphere(0.24, 10, 8), melonMat).setPos(17.5, 0.78, 708));
  landmarksGroup.add(new Mesh3D(geoBox(0.38, 0.16, 0.28), melonRedMat).setPos(18.3, 0.74, 708));
  landmarksGroup.add(new Mesh3D(geoSphere(0.18, 9, 7), yuzuMat).setPos(19.0, 0.76, 708));
  obstacles.push({ minX: 16.8, maxX: 19.6, minZ: 707.3, maxZ: 708.7, bottomY: 0.16, topY: 0.78 });

  // Sculpted Realistic 3D Capybara Factory (Blocky Barrel Body, Blunt Rectangular Snout, High Ears, Webbed Feet!)
  const capyFurBase = createFabricWeaveTexture('#7c5638', 1.4);
  const capyEyeMat = createMaterial({ color: '#0d0e12', roughness: 0.12, metalness: 0.2 });
  const capyNoseMat = createMaterial({ color: '#2b1e16', roughness: 0.62 });
  const capyBirdMat = createMaterial({ color: '#38bdf8', roughness: 0.55 });

  function createCapybara({ id, name, furColor, scale = 1.0, x, y = 0.16, z, yaw = 0, inBath = false, hasYuzuHat = false, hasBird = false, roam = false, fact }) {
    const rootCapy = new Node3D().setPos(x, y, z).setRot(0, yaw, 0);
    const furMat = createMaterial({ map: capyFurBase, color: furColor, roughness: 0.88, bumpScale: 0.42 });
    const bellyMat = createMaterial({ map: capyFurBase, color: furColor, roughness: 0.92 });
    const s = scale;

    // Rounded barrel torso
    const body = new Node3D().setPos(0, (inBath ? 0.34 : 0.48) * s, 0);
    body.add(new Mesh3D(geoSphere(0.42 * s, 14, 11), furMat).setScale(0.92, 0.84, 1.48));
    body.add(new Mesh3D(geoBox(0.64 * s, 0.52 * s, 0.86 * s), bellyMat).setPos(0, -0.02 * s, 0));

    // Signature Capybara Head: iconic blocky rectangular muzzle, high-set rounded ears & calm dark eyes!
    const head = new Node3D().setPos(0, 0.22 * s, 0.62 * s);
    head.add(new Mesh3D(geoBox(0.36 * s, 0.34 * s, 0.48 * s), furMat).setPos(0, 0.02 * s, 0.08 * s));
    head.add(new Mesh3D(geoBox(0.32 * s, 0.26 * s, 0.26 * s), furMat).setPos(0, -0.02 * s, 0.34 * s)); // Blunt rectangular snout!
    head.add(new Mesh3D(geoBox(0.24 * s, 0.11 * s, 0.06 * s), capyNoseMat).setPos(0, 0.03 * s, 0.47 * s)); // Wide dark nose
    // Calm half-closed dark eyes & tiny high rounded ears
    [-0.18, 0.18].forEach((ex) => {
      head.add(new Mesh3D(geoSphere(0.038 * s, 8, 6), capyEyeMat).setPos(ex * s, 0.10 * s, 0.20 * s));
      head.add(new Mesh3D(geoCylinder(0.055 * s, 0.045 * s, 0.07 * s, 8), furMat).setPos(ex * 0.82 * s, 0.22 * s, -0.04 * s));
    });
    // Famous Izu Shaboten Zoo golden Yuzu balanced calmly on top of head!
    if (hasYuzuHat) {
      head.add(new Mesh3D(geoSphere(0.11 * s, 10, 8), yuzuMat).setPos(0, 0.28 * s, 0.12 * s));
    }
    body.add(head);

    // Little bluebird calmly perched on the capybara's back ("nature's chair"!)
    if (hasBird) {
      const bird = new Node3D().setPos(0.06 * s, 0.36 * s, -0.06 * s);
      bird.add(new Mesh3D(geoSphere(0.09, 8, 6), capyBirdMat).setScale(0.85, 0.9, 1.3));
      bird.add(new Mesh3D(geoSphere(0.06, 8, 6), capyBirdMat).setPos(0, 0.08, 0.08));
      bird.add(new Mesh3D(geoCone(0.025, 0.07, 6), yuzuMat).setPos(0, 0.08, 0.15).setRot(Math.PI * 0.5, 0, 0));
      body.add(bird);
    }

    // 4 Sturdy Short Capybara Legs
    const legs = [];
    if (!inBath) {
      [[-0.24, 0.36], [0.24, 0.36], [-0.25, -0.38], [0.25, -0.38]].forEach(([lx, lz]) => {
        const leg = new Node3D().setPos(lx * s, 0.32 * s, lz * s);
        leg.add(new Mesh3D(geoCylinder(0.085 * s, 0.075 * s, 0.36 * s, 8), furMat).setPos(0, -0.14 * s, 0));
        leg.add(new Mesh3D(geoBox(0.13 * s, 0.06 * s, 0.17 * s), capyNoseMat).setPos(0, -0.30 * s, 0.03 * s));
        rootCapy.add(leg);
        legs.push(leg);
      });
    }
    rootCapy.add(body);
    landmarksGroup.add(rootCapy);

    const obj = {
      id, name, fact, inBath, roam,
      root: rootCapy, body, head, legs,
      x, y, z, homeX: x, homeZ: z, yaw,
      targetX: x, targetZ: z,
      phase: Math.random() * Math.PI * 2,
      pauseTimer: 1 + Math.random() * 3,
      happyTimer: 0,
      petted: false
    };
    capybaras.push(obj);
    return obj;
  }

  // 6 Famous Real-Life Inspired Capybaras in the Sanctuary!
  createCapybara({
    id: 'gort', name: 'Gort', furColor: '#91633f', scale: 1.15,
    x: 28.2, y: 0.38, z: 720.2, yaw: -Math.PI * 0.45, inBath: true, hasYuzuHat: true,
    fact: 'Gort is soaking in a traditional Japanese yuzu hot spring! In real life, Izu Shaboten Zoo capybaras balance yuzu citrus on their heads while soaking for hours.'
  });
  createCapybara({
    id: 'quandale', name: 'Quandale', furColor: '#845938', scale: 1.08,
    x: 22.8, y: 0.16, z: 726.0, yaw: -1.1, roam: true,
    fact: 'Quandale is completely unfazed by anything! Real capybaras are called "nature’s chairs" because birds, monkeys, and turtles frequently perch on their backs.'
  });
  createCapybara({
    id: 'yuzu', name: 'Yuzu', furColor: '#9c6e47', scale: 1.02,
    x: 33.4, y: 0.36, z: 718.6, yaw: -2.1, inBath: true,
    fact: 'Yuzu loves deep water! Real capybaras have partially webbed feet and can hold their breath underwater for up to 5 minutes to stay cool or hide from jaguars.'
  });
  createCapybara({
    id: 'biscuit', name: 'Biscuit', furColor: '#7a5233', scale: 1.12,
    x: 19.6, y: 0.16, z: 711.2, yaw: 2.8, roam: false,
    fact: 'Biscuit is munching watermelon! Real capybaras are the world’s largest rodents (up to 145 lbs) and their front teeth grow continuously their whole lives.'
  });
  createCapybara({
    id: 'pumpkin', name: 'Pumpkin', furColor: '#a67449', scale: 0.96,
    x: 25.5, y: 0.16, z: 734.5, yaw: 0.8, roam: true, hasBird: true,
    fact: 'Look at the bluebird riding Pumpkin! Real capybaras are fiercely social herd animals that greet each other with soft chirps, whistles, and happy purrs.'
  });
  createCapybara({
    id: 'mochi', name: 'Mochi', furColor: '#8c6140', scale: 0.92,
    x: 21.5, y: 0.16, z: 718.5, yaw: -0.9, roam: true,
    fact: 'Mochi loves chin scratches! Despite looking chill, real capybaras can sprint up to 22 mph — about as fast as a small horse — when startled.'
  });

  // 2. HIT AVENUE OFF-STATION: Autumn Maple Orchard Cider Stand (x = 24, z = -4)
  landmarksGroup.add(new Mesh3D(geoBox(28, 0.14, 42), createMaterial({ map: createPlatformPaverTexture('autumn'), roughness: 0.84, castShadow: false })).setPos(24, 0.08, 0));
  landmarksGroup.add(new Mesh3D(geoBox(4.8, 1.1, 1.6), warmTimberMat).setPos(24, 0.62, -6));
  landmarksGroup.add(new Mesh3D(geoBox(5.6, 0.24, 2.8), roofMat).setPos(24, 3.1, -6).setRot(0.14, 0, 0));
  [-2.2, 2.2].forEach((px) => landmarksGroup.add(new Mesh3D(geoCylinder(0.12, 0.14, 3.0, 7), warmTimberMat).setPos(24 + px, 1.55, -6)));
  buildingColliders.push({ minX: 21.3, maxX: 26.7, minZ: -7.1, maxZ: -4.9 });
  const ciderSignTex = createStorefrontSignTexture('MAPLE ORCHARD CIDER', 'HEIRLOOM APPLES · HIT AVENUE', '#2b160c', '#ffae34');
  landmarksGroup.add(new Mesh3D(geoPlane(4.4, 1.0), createMaterial({ map: ciderSignTex, emissiveMap: ciderSignTex, emissive: '#ffffff', emissiveIntensity: 0.7, doubleSided: true })).setPos(24, 2.55, -5.1));
  const orchardLight = new PointLight3D('#ffbe66', 10, 22).setPos(24, 2.7, -4.5);
  landmarksGroup.add(orchardLight);
  lampLights.push({ light: orchardLight, stationZ: 0, baseIntensity: 10, range: 85 });

  // 3. AMBER CROSSING OFF-STATION: Watchmaker's Courtyard & Valley Gazebo (x = 24, z = 360)
  landmarksGroup.add(new Mesh3D(geoBox(26, 0.14, 44), sidewalkMat).setPos(24, 0.08, 362));
  landmarksGroup.add(new Mesh3D(geoCylinder(3.8, 4.1, 0.35, 8), stoneRimMat).setPos(25, 0.24, 360));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const gx = 25 + Math.cos(a) * 3.1;
    const gz = 360 + Math.sin(a) * 3.1;
    landmarksGroup.add(new Mesh3D(geoCylinder(0.11, 0.13, 3.4, 7), ironMat).setPos(gx, 1.9, gz));
    solidCylinders.push({ x: gx, z: gz, r: 0.22, minY: 0, maxY: 3.6 });
  }
  landmarksGroup.add(new Mesh3D(geoCone(4.4, 2.1, 8), ironMat).setPos(25, 4.6, 360));

  // 4. PINECREST RIDGE OFF-STATION: Cedar Fire Lookout Cabin & Campfire (x = 24, z = 2160)
  landmarksGroup.add(new Mesh3D(geoBox(28, 0.14, 44), createMaterial({ map: createTerrainTexture(), color: '#27382e', roughness: 0.92, castShadow: false })).setPos(24, 0.08, 2162));
  landmarksGroup.add(new Mesh3D(geoBox(6.4, 3.4, 5.2), warmTimberMat).setPos(24, 1.78, 2152));
  landmarksGroup.add(new Mesh3D(geoCone(5.2, 2.6, 4), roofMat).setPos(24, 4.75, 2152).setRot(0, Math.PI * 0.25, 0));
  buildingColliders.push({ minX: 20.6, maxX: 27.4, minZ: 2149.2, maxZ: 2154.8 });
  // Crackling Alpine Campfire Ring (x = 24, z = 2162)
  landmarksGroup.add(new Mesh3D(geoCylinder(1.05, 1.15, 0.34, 10), stoneRimMat).setPos(24, 0.24, 2162));
  landmarksGroup.add(new Mesh3D(geoCone(0.45, 0.95, 7), createMaterial({ color: '#ff8822', emissive: '#ff6a00', emissiveIntensity: 3.0 })).setPos(24, 0.65, 2162));
  solidCylinders.push({ x: 24, z: 2162, r: 1.18, minY: 0, maxY: 1.2 });
  const campLight = new PointLight3D('#ff8a33', 13, 28).setPos(24, 1.6, 2162);
  landmarksGroup.add(campLight);
  lampLights.push({ light: campLight, stationZ: 2160, baseIntensity: 13, range: 95 });

  root.add(landmarksGroup);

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

  // 6. Starlight Ramen Bar Interior (Northstar City — z = 280)
  buildInteriorRoom('ramen', 280, 'STARLIGHT RAMEN BAR', {
    subtitle: 'MIDNIGHT BROTH · NORTHSTAR CITY',
    floor: '#382a24', floorMap: intWoodTex, wall: '#261b26', wallMap: intWallTex, ceiling: '#120d16',
    lightColor: '#ffae52', accentColor: '#ec4899', signBg: '#1b0d1a',
    populate(room, cx, cz, cols) {
      const barMat = createMaterial({ map: intWoodTex, color: '#6b3f28', roughness: 0.45, bumpScale: 0.35 });
      const stoolMat = createMaterial({ color: '#ec4899', roughness: 0.5, metalness: 0.25 });
      const lanternMat = createMaterial({ color: '#fff2cc', emissive: '#ff8a3d', emissiveIntensity: 2.2 });
      room.add(new Mesh3D(geoBox(8.6, 1.05, 1.2), barMat).setPos(0, 0.6, -2.5));
      cols.push({ minX: cx - 4.5, maxX: cx + 4.5, minZ: cz - 3.25, maxZ: cz - 1.75 });
      [-3.4, -1.7, 0, 1.7, 3.4].forEach((sx) => {
        room.add(new Mesh3D(geoCylinder(0.28, 0.24, 0.72, 10), stoolMat).setPos(sx, 0.42, -1.1));
        cols.push({ minX: cx + sx - 0.35, maxX: cx + sx + 0.35, minZ: cz - 1.45, maxZ: cz - 0.75 });
        room.add(new Mesh3D(geoSphere(0.24, 10, 8), lanternMat).setPos(sx, 3.35, -2.1));
      });
    }
  });

  // 7. Northstar Tech Arcade Interior (Northstar City — z = 330)
  buildInteriorRoom('arcade', 330, 'NORTHSTAR TECH ARCADE', {
    subtitle: '24H NEON CABINETS · STARLIGHT AVE',
    floor: '#1a2034', floorMap: intMarbleTex, wall: '#16142c', wallMap: intWallTex, ceiling: '#0b0a18',
    lightColor: '#38bdf8', accentColor: '#22d3ee', signBg: '#0b1024',
    populate(room, cx, cz, cols) {
      const cabMat = createMaterial({ color: '#1e1b4b', roughness: 0.35, metalness: 0.55 });
      const scrCols = ['#22d3ee', '#ec4899', '#a855f7', '#32d583'];
      [-4.6, -2.2, 2.2, 4.6].forEach((ax, idx) => {
        room.add(new Mesh3D(geoBox(1.1, 2.15, 0.95), cabMat).setPos(ax, 1.15, -4.4));
        const scrMat = createMaterial({ color: scrCols[idx % 4], emissive: scrCols[idx % 4], emissiveIntensity: 2.2 });
        room.add(new Mesh3D(geoBox(0.84, 0.72, 0.1), scrMat).setPos(ax, 1.52, -3.9));
        cols.push({ minX: cx + ax - 0.65, maxX: cx + ax + 0.65, minZ: cz - 5.0, maxZ: cz - 3.85 });
      });
      // Center illuminated neon air-hockey table
      room.add(new Mesh3D(geoBox(3.4, 0.88, 1.8), cabMat).setPos(0, 0.52, -0.4));
      room.add(new Mesh3D(geoBox(3.1, 0.06, 1.5), createMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 1.1 })).setPos(0, 0.98, -0.4));
      cols.push({ minX: cx - 1.85, maxX: cx + 1.85, minZ: cz - 1.4, maxZ: cz + 0.6 });
    }
  });

  // 8. Northstar Sky-Gallery Interior (Skybridge Central — z = 380)
  buildInteriorRoom('gallery', 380, 'NORTHSTAR SKY-GALLERY', {
    subtitle: 'OBSERVATORY LOUNGE · SKYBRIDGE CORE',
    floor: '#242b3c', floorMap: intMarbleTex, wall: '#1b2436', wallMap: intWallTex, ceiling: '#0e1422',
    lightColor: '#a5b4fc', accentColor: '#a855f7', signBg: '#11162a',
    populate(room, cx, cz, cols) {
      const pedMat = createMaterial({ map: intMarbleTex, color: '#e2e8f0', roughness: 0.25 });
      const holoMat = createMaterial({ color: '#c084fc', emissive: '#a855f7', emissiveIntensity: 1.9, transparent: true, opacity: 0.72 });
      [-3.6, 0, 3.6].forEach((px) => {
        room.add(new Mesh3D(geoBox(1.2, 1.1, 1.2), pedMat).setPos(px, 0.62, -2.0));
        room.add(new Mesh3D(geoSphere(0.45, 12, 10), holoMat).setPos(px, 1.72, -2.0));
        cols.push({ minX: cx + px - 0.72, maxX: cx + px + 0.72, minZ: cz - 2.72, maxZ: cz - 1.28 });
      });
    }
  });

  root.add(intGroup);

  /* =========================================================================
     NORTHSTAR MOUNTAIN TUNNEL (z = 2600 -> z = 2960, 360M LIT ALPINE BORE)
     Drive straight north past Mountain Terrain through a lit concrete tunnel
     carved directly through the snow-capped alpine mountain range!
     ========================================================================= */
  const tunnelGroup = new Node3D();
  const tunnelWallMat = createMaterial({ map: createConcreteTexture('#323946', 4, 2), roughness: 0.88, bumpScale: 0.62, castShadow: false });
  const tunnelArchMat = createMaterial({ map: createConcreteTexture('#4b5563', 2, 2), roughness: 0.82, bumpScale: 0.55, castShadow: false });
  const tunnelRoofMat = createMaterial({ map: createConcreteTexture('#222731', 4, 2), roughness: 0.92, castShadow: false });
  const tunnelLampMat = createMaterial({ color: '#fff3d1', emissive: '#ffbe5c', emissiveIntensity: 3.4 });
  const tunnelStripMat = createMaterial({ color: '#bae6fd', emissive: '#22d3ee', emissiveIntensity: 2.5 });

  const tunLen = TUNNEL_Z_END - TUNNEL_Z_START; // 360m
  const tunMidZ = (TUNNEL_Z_START + TUNNEL_Z_END) * 0.5; // 2780

  // Continuous solid concrete tunnel walls, roof, angled upper haunches & emergency catwalks
  tunnelGroup.add(new Mesh3D(geoBox(0.95, 6.8, tunLen), tunnelWallMat).setPos(-4.6, 3.4, tunMidZ));
  tunnelGroup.add(new Mesh3D(geoBox(0.95, 6.8, tunLen), tunnelWallMat).setPos(4.6, 3.4, tunMidZ));
  tunnelGroup.add(new Mesh3D(geoBox(10.4, 1.1, tunLen), tunnelRoofMat).setPos(0, 6.75, tunMidZ));
  // Raised concrete emergency safety walkways along both sides inside the bore
  [-3.25, 3.25].forEach((wx) => {
    tunnelGroup.add(new Mesh3D(geoBox(1.75, 0.72, tunLen), tunnelArchMat).setPos(wx, 0.36, tunMidZ));
  });
  // Solid tunnel wall colliders (prevent ANY noclip out into mountain rock!)
  buildingColliders.push({ minX: -14.0, maxX: -4.1, minZ: TUNNEL_Z_START - 2, maxZ: TUNNEL_Z_END + 2 });
  buildingColliders.push({ minX: 4.1, maxX: 14.0, minZ: TUNNEL_Z_START - 2, maxZ: TUNNEL_Z_END + 2 });

  // Reinforced Concrete Structural Ribs + Bright Overhead & Sidewall Tunnel Lights every 20m!
  for (let tz = TUNNEL_Z_START + 10; tz <= TUNNEL_Z_END - 10; tz += 20) {
    // Structural concrete rib pillars & ceiling beam
    tunnelGroup.add(new Mesh3D(geoBox(0.45, 6.4, 0.55), tunnelArchMat).setPos(-4.05, 3.2, tz));
    tunnelGroup.add(new Mesh3D(geoBox(0.45, 6.4, 0.55), tunnelArchMat).setPos(4.05, 3.2, tz));
    tunnelGroup.add(new Mesh3D(geoBox(8.6, 0.45, 0.55), tunnelArchMat).setPos(0, 6.1, tz));

    // Glowing overhead sodium-amber LED light bar + cyan wall safety sconces
    tunnelGroup.add(new Mesh3D(geoBox(2.8, 0.14, 0.9), tunnelLampMat).setPos(0, 5.82, tz));
    tunnelGroup.add(new Mesh3D(geoBox(0.14, 0.24, 1.4), tunnelStripMat).setPos(-4.02, 2.35, tz));
    tunnelGroup.add(new Mesh3D(geoBox(0.14, 0.24, 1.4), tunnelStripMat).setPos(4.02, 2.35, tz));

    // Dynamic 3D PointLight inside the tunnel every 40m (illuminates train windshield & concrete bore!)
    if ((tz - TUNNEL_Z_START) % 40 === 10) {
      const tLight = new PointLight3D('#ffd58c', 15, 42).setPos(0, 5.3, tz);
      tunnelGroup.add(tLight);
      lampLights.push({ light: tLight, stationZ: tz, baseIntensity: 15, range: 85 });
    }
  }

  // Grand Reinforced Stone/Concrete South & North Tunnel Portals with Illuminated Headers!
  [
    { z: TUNNEL_Z_START, dir: -1, title: 'NORTHSTAR MOUNTAIN TUNNEL', sub: '360M BORE · TO NORTHSTAR CITY', accent: '#22d3ee' },
    { z: TUNNEL_Z_END, dir: 1, title: 'ALPINE SUMMIT TUNNEL', sub: 'SOUTHBOUND · TO MOUNTAIN TERRAIN', accent: '#ffae34' }
  ].forEach((portal) => {
    const pz = portal.z;
    // Massive flanking portal wing walls + overhead lintel arch
    tunnelGroup.add(new Mesh3D(geoBox(7.5, 11.5, 2.8), tunnelArchMat).setPos(-8.0, 5.75, pz));
    tunnelGroup.add(new Mesh3D(geoBox(7.5, 11.5, 2.8), tunnelArchMat).setPos(8.0, 5.75, pz));
    tunnelGroup.add(new Mesh3D(geoBox(23.5, 4.8, 3.0), tunnelArchMat).setPos(0, 8.9, pz));
    buildingColliders.push({ minX: -12.0, maxX: -4.1, minZ: pz - 1.6, maxZ: pz + 1.6 });
    buildingColliders.push({ minX: 4.1, maxX: 12.0, minZ: pz - 1.6, maxZ: pz + 1.6 });

    // Glowing overhead portal nameplate + clearance beacon lamps
    const pSignTex = createStorefrontSignTexture(portal.title, portal.sub, '#0b1019', portal.accent);
    const signMesh = new Mesh3D(
      geoPlane(8.6, 1.85),
      createMaterial({ map: pSignTex, emissiveMap: pSignTex, emissive: '#ffffff', emissiveIntensity: 1.05, doubleSided: true })
    ).setPos(0, 8.2, pz + portal.dir * 1.56);
    if (portal.dir === -1) signMesh.setRot(0, Math.PI, 0);
    tunnelGroup.add(signMesh);

    [-3.6, 3.6].forEach((bx) => {
      tunnelGroup.add(new Mesh3D(geoSphere(0.28, 8, 6), tunnelLampMat).setPos(bx, 6.45, pz + portal.dir * 1.55));
    });
    const pLight = new PointLight3D(portal.accent, 14, 34).setPos(0, 6.8, pz + portal.dir * 3.5);
    tunnelGroup.add(pLight);
    lampLights.push({ light: pLight, stationZ: pz, baseIntensity: 14, range: 95 });
  });

  root.add(tunnelGroup);

  /* =========================================================================
     WHOLE NEW SECOND CITY: "NORTHSTAR CITY" (z = 3040 -> z = 4280)
     Neon-cyber waterfront metropolis beyond the Alpine Mountain Tunnel:
     - Walkable Starlight Avenue (x=22) & Aurora Boulevard (x=76)
     - Neon Skyscrapers, 3 Overhead Glass Skybridges, Starlight Hologram Spire
     - 3 Enterable Buildings (Ramen Bar, Tech Arcade, Sky-Gallery)
     - Aurora Borealis Ribbons & Walkable Aurora Overlook Pier at z = 4200!
     ========================================================================= */
  const northCity = new Node3D();
  const neonSidewalkMat = createMaterial({ map: createSidewalkTexture(), color: '#8a99b0', roughness: 0.52, metalness: 0.12, bumpScale: 0.42, castShadow: false });
  const neonRoadVMat = createMaterial({ map: createRoadAsphaltTexture(false), color: '#788496', roughness: 0.46, metalness: 0.14, bumpScale: 0.48, castShadow: false });
  const neonRoadHMat = createMaterial({ map: createRoadAsphaltTexture(true), color: '#788496', roughness: 0.46, metalness: 0.14, bumpScale: 0.48, castShadow: false });
  const cyberCyanMat = createMaterial({ color: '#bae6fd', emissive: '#22d3ee', emissiveIntensity: 2.6 });
  const cyberPinkMat = createMaterial({ color: '#fbcfe8', emissive: '#ec4899', emissiveIntensity: 2.5 });
  const cyberVioletMat = createMaterial({ color: '#ddd6fe', emissive: '#a855f7', emissiveIntensity: 2.4 });
  const cyberMintMat = createMaterial({ color: '#bbf7d0', emissive: '#34d399', emissiveIntensity: 2.4 });
  const cyberGlassMat = createMaterial({ map: glassPair.map, emissiveMap: glassPair.emissiveMap, color: '#88c0f0', emissive: '#a8d8ff', emissiveIntensity: 1.25, roughness: 0.12, metalness: 0.82, bumpScale: 0.25 });

  // Main Northstar City ground slab (walkable area x: 7..134, z: 3060..3960)
  northCity.add(new Mesh3D(geoBox(132, 0.36, 900), neonSidewalkMat).setPos(73, -0.04, 3510));
  // Starlight Avenue (x = 22) & Aurora Boulevard (x = 76)
  northCity.add(new Mesh3D(geoBox(14, 0.08, 860), neonRoadVMat).setPos(22, 0.14, 3510));
  northCity.add(new Mesh3D(geoBox(14, 0.08, 860), neonRoadVMat).setPos(76, 0.14, 3510));

  // Cross Streets at Northstar Gateway (3120), Neon Arcade (3480), Skybridge Central (3840)
  [3120, 3480, 3840].forEach((cz) => {
    northCity.add(new Mesh3D(geoBox(120, 0.09, 13), neonRoadHMat).setPos(68, 0.15, cz));
    const stripeMat = createMaterial({ color: '#bae6fd', emissive: '#22d3ee', emissiveIntensity: 0.45, roughness: 0.5 });
    for (let sx = 16.5; sx <= 27.5; sx += 2.2) {
      northCity.add(new Mesh3D(geoBox(1.1, 0.02, 3.2), stripeMat).setPos(sx, 0.20, cz - 7.8));
      northCity.add(new Mesh3D(geoBox(1.1, 0.02, 3.2), stripeMat).setPos(sx, 0.20, cz + 7.8));
    }
    northCity.add(new Mesh3D(geoCylinder(0.12, 0.15, 6.4, 7), ironMat).setPos(14.5, 3.2, cz - 7.2));
    solidCylinders.push({ x: 14.5, z: cz - 7.2, r: 0.24, minY: 0, maxY: 6.5 });
    northCity.add(new Mesh3D(geoBox(11.5, 0.14, 0.14), ironMat).setPos(20.2, 6.2, cz - 7.2));
    northCity.add(new Mesh3D(geoBox(0.32, 0.16, 11.2), cyberCyanMat).setPos(14.5, 6.22, cz));
  });

  // Starlight Plaza Holographic Spire Monument (x = 49, z = 3530)
  northCity.add(new Mesh3D(geoCylinder(4.6, 5.2, 0.7, 14), createMaterial({ color: '#1e293b', roughness: 0.35 })).setPos(49, 0.42, 3530));
  solidCylinders.push({ x: 49, z: 3530, r: 5.25, minY: 0, maxY: 16 });
  northCity.add(new Mesh3D(geoCylinder(0.45, 1.4, 14.5, 10), cyberCyanMat).setPos(49, 7.6, 3530));
  northCity.add(new Mesh3D(geoCylinder(2.6, 2.6, 0.28, 16), cyberPinkMat).setPos(49, 4.2, 3530));
  northCity.add(new Mesh3D(geoCylinder(1.8, 1.8, 0.24, 16), cyberVioletMat).setPos(49, 8.8, 3530));
  const spireLight = new PointLight3D('#22d3ee', 15, 42).setPos(49, 6.5, 3530);
  northCity.add(spireLight);
  lampLights.push({ light: spireLight, stationZ: 3530, baseIntensity: 15, range: 130 });

  // Illuminated Overhead Steel-and-Glass Skybridges at Skybridge Central (z = 3808, 3872)
  [3808, 3872].forEach((sz, idx) => {
    const accentM = idx === 0 ? cyberCyanMat : cyberVioletMat;
    northCity.add(new Mesh3D(geoBox(54, 2.8, 4.4), createMaterial({ color: '#1e293b', roughness: 0.28, metalness: 0.72 })).setPos(10, 9.6, sz));
    northCity.add(new Mesh3D(geoBox(54, 1.5, 4.6), createMaterial({ color: '#93c5fd', emissive: '#38bdf8', emissiveIntensity: 0.55, transparent: true, opacity: 0.62 })).setPos(10, 9.6, sz));
    northCity.add(new Mesh3D(geoBox(54, 0.18, 4.7), accentM).setPos(10, 8.15, sz));
    northCity.add(new Mesh3D(geoBox(54, 0.18, 4.7), accentM).setPos(10, 11.05, sz));
  });

  // Northstar City Neon Skyscrapers + 3 Enterable Buildings!
  const northStores = [
    { z: 3452, name: 'Starlight Ramen Bar', sub: 'MIDNIGHT NOODLES · OPEN', bg: '#1c0d1b', fg: '#ec4899', interiorId: 'ramen' },
    { z: 3504, name: 'Northstar Tech Arcade', sub: '24H NEON ARCADE · ENTER', bg: '#091426', fg: '#22d3ee', interiorId: 'arcade' },
    { z: 3812, name: 'Northstar Sky-Gallery', sub: 'OBSERVATORY LOUNGE · OPEN', bg: '#14112b', fg: '#a855f7', interiorId: 'gallery' },
    { z: 3148, name: 'Gateway Transit Exchange', sub: 'NORTHSTAR METRO HUB', bg: '#0b1929', fg: '#38bdf8' },
    { z: 3630, name: 'Prism Cyber Hotel', sub: 'SKY SUITES · STARLIGHT AVE', bg: '#1b112e', fg: '#f472b6' },
    { z: 3868, name: 'Quantum Spire Tower', sub: 'NORTHSTAR FINANCIAL', bg: '#0f1629', fg: '#34d399' }
  ];
  const northBldgs = [
    { x: 49, z: 3148, w: 26, d: 24, h: 48, neon: cyberCyanMat, store: northStores[3] },
    { x: 49, z: 3255, w: 28, d: 34, h: 66, neon: cyberVioletMat },
    { x: 49, z: 3365, w: 28, d: 34, h: 58, neon: cyberPinkMat },
    { x: 49, z: 3452, w: 26, d: 22, h: 42, neon: cyberPinkMat, store: northStores[0] },
    { x: 49, z: 3504, w: 26, d: 22, h: 52, neon: cyberCyanMat, store: northStores[1] },
    { x: 49, z: 3630, w: 28, d: 34, h: 78, neon: cyberPinkMat, store: northStores[4] },
    { x: 49, z: 3735, w: 28, d: 34, h: 72, neon: cyberVioletMat },
    { x: 49, z: 3812, w: 26, d: 24, h: 86, neon: cyberVioletMat, store: northStores[2] },
    { x: 49, z: 3868, w: 26, d: 24, h: 92, neon: cyberMintMat, store: northStores[5] },
    // East Row along Aurora Boulevard (x = 104)
    { x: 104, z: 3180, w: 30, d: 42, h: 64, neon: cyberCyanMat },
    { x: 104, z: 3320, w: 30, d: 42, h: 84, neon: cyberPinkMat },
    { x: 104, z: 3480, w: 32, d: 44, h: 98, neon: cyberCyanMat },
    { x: 104, z: 3640, w: 30, d: 42, h: 88, neon: cyberVioletMat },
    { x: 104, z: 3820, w: 32, d: 46, h: 104, neon: cyberMintMat },
    // West Skyline framing the left side of the tracks (x = -26)
    { x: -26, z: 3180, w: 26, d: 40, h: 56, neon: cyberCyanMat },
    { x: -26, z: 3360, w: 26, d: 42, h: 74, neon: cyberPinkMat },
    { x: -26, z: 3520, w: 26, d: 42, h: 82, neon: cyberVioletMat },
    { x: -26, z: 3700, w: 26, d: 42, h: 76, neon: cyberCyanMat },
    { x: -26, z: 3840, w: 26, d: 44, h: 90, neon: cyberMintMat }
  ];
  northBldgs.forEach((b) => {
    northCity.add(new Mesh3D(geoBox(b.w, b.h, b.d), cyberGlassMat).setPos(b.x, b.h * 0.5, b.z));
    // Glowing vertical neon corner accents & rooftop crown strip!
    northCity.add(new Mesh3D(geoBox(b.w + 0.4, 0.55, b.d + 0.4), b.neon).setPos(b.x, b.h + 0.28, b.z));
    northCity.add(new Mesh3D(geoBox(0.35, b.h * 0.85, 0.35), b.neon).setPos(b.x - b.w * 0.5 - 0.05, b.h * 0.5, b.z - b.d * 0.5 - 0.05));
    northCity.add(new Mesh3D(geoBox(0.35, b.h * 0.85, 0.35), b.neon).setPos(b.x - b.w * 0.5 - 0.05, b.h * 0.5, b.z + b.d * 0.5 + 0.05));
    buildingColliders.push({ minX: b.x - b.w * 0.5 - 0.6, maxX: b.x + b.w * 0.5 + 0.6, minZ: b.z - b.d * 0.5 - 0.6, maxZ: b.z + b.d * 0.5 + 0.6 });

    if (b.store) {
      const signTex = createStorefrontSignTexture(b.store.name, b.store.sub, b.store.bg, b.store.fg);
      northCity.add(
        new Mesh3D(geoPlane(12.2, 2.7), createMaterial({ map: signTex, emissiveMap: signTex, emissive: '#ffffff', emissiveIntensity: 1.05, doubleSided: true }))
          .setPos(b.x - b.w * 0.5 - 0.14, 4.9, b.z)
          .setRot(0, -Math.PI * 0.5, 0)
      );
      if (b.store.interiorId) {
        const doorX = b.x - b.w * 0.5 - 0.12;
        northCity.add(new Mesh3D(geoBox(0.24, 3.0, 2.5), createMaterial({ color: b.store.fg, emissive: b.store.fg, emissiveIntensity: 0.9, roughness: 0.2 })).setPos(doorX, 1.55, b.z));
        northCity.add(new Mesh3D(geoBox(1.5, 0.16, 3.8), ironMat).setPos(doorX - 0.65, 3.25, b.z));
        buildingDoors.push({
          id: b.store.interiorId,
          name: b.store.name,
          interiorId: b.store.interiorId,
          doorX: doorX - 1.15,
          doorZ: b.z,
          returnX: doorX - 2.35,
          returnZ: b.z
        });
      }
    }
  });

  // Neon Streetlights & Live Moving Traffic Cars along Starlight Ave & Aurora Blvd!
  for (let lz = 3100; lz <= 3910; lz += 42) {
    [13.8, 30.2, 68.0].forEach((lx) => {
      northCity.add(new Mesh3D(geoCylinder(0.08, 0.12, 6.4, 6), ironMat).setPos(lx, 3.2, lz));
      solidCylinders.push({ x: lx, z: lz, r: 0.22, minY: 0, maxY: 6.4 });
      northCity.add(new Mesh3D(geoBox(0.9, 0.14, 0.28), lz % 84 === 0 ? cyberPinkMat : cyberCyanMat).setPos(lx + (lx < 22 ? 0.45 : -0.45), 6.35, lz));
    });
  }
  const neonCarColors = ['#0f172a', '#3b0764', '#083344', '#be185d', '#1d4ed8', '#065f46'];
  for (let i = 0; i < 10; i++) {
    const lane = i % 4;
    const x = lane === 0 ? 18.8 : (lane === 1 ? 25.2 : (lane === 2 ? 72.8 : 79.2));
    const dir = (lane === 0 || lane === 2) ? 1 : -1;
    const z = 3100 + i * 82;
    const isCyan = i % 2 === 0;
    const built = buildRealisticCar({
      color: neonCarColors[i % neonCarColors.length],
      isSuv: i % 3 === 0,
      neonMat: isCyan ? cyberCyanMat : cyberPinkMat,
      neonHex: isCyan ? '#22d3ee' : '#ec4899'
    });
    built.node.setPos(x, 0, z).setRot(0, dir > 0 ? 0 : Math.PI, 0);
    northCity.add(built.node);
    trafficCars.push({ node: built.node, wheels: built.wheels, x, z, dir, speed: 12.5 + (i % 4) * 2.6, minZ: 3085, maxZ: 3935 });
  }

  // AURORA TERMINUS WATERFRONT (z = 4200): Northern Bay, Illuminated Overlook Pier, Aurora Sky Ribbons & Rail End Buffer!
  northCity.add(new Mesh3D(geoPlane(260, 360), waterMat).setPos(130, -0.1, 4200).setRot(-Math.PI / 2, 0, 0));
  northCity.add(new Mesh3D(geoBox(28, 0.35, 32), pierWoodMat).setPos(20.5, 0.25, 4200));
  [-15.4, 15.4].forEach((sideZ) => {
    const rz = 4200 + sideZ;
    northCity.add(new Mesh3D(geoBox(25.5, 0.10, 0.10), cyberMintMat).setPos(21.0, 1.18, rz));
    buildingColliders.push({ minX: 8.5, maxX: 34.4, minZ: rz - 0.28, maxZ: rz + 0.28 });
  });
  // Glowing Aurora Pier End Beacon (x = 33.5, z = 4200)
  northCity.add(new Mesh3D(geoCylinder(0.45, 0.72, 6.2, 10), ironMat).setPos(33.5, 3.3, 4200));
  northCity.add(new Mesh3D(geoSphere(0.75, 10, 8), cyberMintMat).setPos(33.5, 6.7, 4200));
  solidCylinders.push({ x: 33.5, z: 4200, r: 0.85, minY: 0, maxY: 7.4 });
  const auroraBeacon = new PointLight3D('#34d399', 16, 46).setPos(33.5, 6.8, 4200);
  northCity.add(auroraBeacon);
  lampLights.push({ light: auroraBeacon, stationZ: 4200, baseIntensity: 16, range: 140 });

  // Shimmering Emerald & Violet Aurora Borealis Sky Curtains high above Aurora Terminus!
  const auroraRibbons = [];
  const auroraMats = [
    createMaterial({ color: '#34d399', emissive: '#34d399', emissiveIntensity: 1.4, transparent: true, opacity: 0.26, unlit: true, doubleSided: true, depthWrite: false }),
    createMaterial({ color: '#a855f7', emissive: '#a855f7', emissiveIntensity: 1.25, transparent: true, opacity: 0.22, unlit: true, doubleSided: true, depthWrite: false }),
    createMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 1.35, transparent: true, opacity: 0.24, unlit: true, doubleSided: true, depthWrite: false })
  ];
  for (let i = 0; i < 6; i++) {
    const rb = new Mesh3D(geoPlane(220, 28), auroraMats[i % 3])
      .setPos(-25 + i * 22, 48 + (i % 3) * 14, 4120 + i * 55)
      .setRot(0.18, (i % 2 === 0 ? 0.22 : -0.18), 0);
    northCity.add(rb);
    auroraRibbons.push({ mesh: rb, baseX: -25 + i * 22, phase: i * 1.1 });
  }

  // NORTHERN & SOUTHERN LOOP MOUNTAIN TUNNELS (Aurora Terminus 4280m <-> Hit Avenue -60m!)
  // Driving north past Aurora Terminus enters a lit mountain tunnel and seamlessly emerges right at Hit Avenue!
  function buildLoopMountainTunnel(zStart, zEnd, portalZ, portalDir, portalTitle, portalSub, accentHex) {
    const len = zEnd - zStart;
    const midZ = (zStart + zEnd) * 0.5;
    tunnelGroup.add(new Mesh3D(geoBox(0.95, 6.8, len), tunnelWallMat).setPos(-4.6, 3.4, midZ));
    tunnelGroup.add(new Mesh3D(geoBox(0.95, 6.8, len), tunnelWallMat).setPos(4.6, 3.4, midZ));
    tunnelGroup.add(new Mesh3D(geoBox(10.4, 1.1, len), tunnelRoofMat).setPos(0, 6.75, midZ));
    [-3.25, 3.25].forEach((wx) => {
      tunnelGroup.add(new Mesh3D(geoBox(1.75, 0.72, len), tunnelArchMat).setPos(wx, 0.36, midZ));
    });
    buildingColliders.push({ minX: -14.0, maxX: -4.1, minZ: zStart - 2, maxZ: zEnd + 2 });
    buildingColliders.push({ minX: 4.1, maxX: 14.0, minZ: zStart - 2, maxZ: zEnd + 2 });

    // Exact 20m-aligned structural ribs + overhead lights + cyan/amber wall sconces (matches wrap shift 4620m!)
    const firstRib = Math.ceil((zStart + 5 - 10) / 20) * 20 + 10;
    for (let tz = firstRib; tz <= zEnd - 5; tz += 20) {
      tunnelGroup.add(new Mesh3D(geoBox(0.45, 6.4, 0.55), tunnelArchMat).setPos(-4.05, 3.2, tz));
      tunnelGroup.add(new Mesh3D(geoBox(0.45, 6.4, 0.55), tunnelArchMat).setPos(4.05, 3.2, tz));
      tunnelGroup.add(new Mesh3D(geoBox(8.6, 0.45, 0.55), tunnelArchMat).setPos(0, 6.1, tz));
      tunnelGroup.add(new Mesh3D(geoBox(2.8, 0.14, 0.9), tunnelLampMat).setPos(0, 5.82, tz));
      tunnelGroup.add(new Mesh3D(geoBox(0.14, 0.24, 1.4), tunnelStripMat).setPos(-4.02, 2.35, tz));
      tunnelGroup.add(new Mesh3D(geoBox(0.14, 0.24, 1.4), tunnelStripMat).setPos(4.02, 2.35, tz));
      if ((((tz - 10) % 40) + 40) % 40 === 0) {
        const tLight = new PointLight3D('#ffd58c', 15, 42).setPos(0, 5.3, tz);
        tunnelGroup.add(tLight);
        lampLights.push({ light: tLight, stationZ: tz, baseIntensity: 15, range: 85 });
      }
    }

    // Grand Concrete Tunnel Portal + Illuminated Sign
    tunnelGroup.add(new Mesh3D(geoBox(7.5, 11.5, 2.8), tunnelArchMat).setPos(-8.0, 5.75, portalZ));
    tunnelGroup.add(new Mesh3D(geoBox(7.5, 11.5, 2.8), tunnelArchMat).setPos(8.0, 5.75, portalZ));
    tunnelGroup.add(new Mesh3D(geoBox(23.5, 4.8, 3.0), tunnelArchMat).setPos(0, 8.9, portalZ));
    buildingColliders.push({ minX: -12.0, maxX: -4.1, minZ: portalZ - 1.6, maxZ: portalZ + 1.6 });
    buildingColliders.push({ minX: 4.1, maxX: 12.0, minZ: portalZ - 1.6, maxZ: portalZ + 1.6 });

    const pSignTex = createStorefrontSignTexture(portalTitle, portalSub, '#0b1019', accentHex);
    const signMesh = new Mesh3D(
      geoPlane(8.8, 1.85),
      createMaterial({ map: pSignTex, emissiveMap: pSignTex, emissive: '#ffffff', emissiveIntensity: 1.05, doubleSided: true })
    ).setPos(0, 8.2, portalZ + portalDir * 1.56);
    if (portalDir === -1) signMesh.setRot(0, Math.PI, 0);
    tunnelGroup.add(signMesh);

    [-3.6, 3.6].forEach((bx) => {
      tunnelGroup.add(new Mesh3D(geoSphere(0.28, 8, 6), tunnelLampMat).setPos(bx, 6.45, portalZ + portalDir * 1.55));
    });
    const pLight = new PointLight3D(accentHex, 14, 34).setPos(0, 6.8, portalZ + portalDir * 3.5);
    tunnelGroup.add(pLight);
    lampLights.push({ light: pLight, stationZ: portalZ, baseIntensity: 14, range: 95 });
  }

  // North Loop Portal past Aurora Terminus (z = 4280 -> 4480) + South Loop Portal south of Hit Avenue (z = -260 -> -60)
  buildLoopMountainTunnel(
    NORTH_LOOP_TUNNEL_START, NORTH_LOOP_TUNNEL_END, NORTH_LOOP_TUNNEL_START, -1,
    'HIT AVENUE LOOP TUNNEL', 'NORTHSTAR EXPRESS · BACK TO HIT AVENUE', '#ffae34'
  );
  buildLoopMountainTunnel(
    SOUTH_LOOP_TUNNEL_START, SOUTH_LOOP_TUNNEL_END, SOUTH_LOOP_TUNNEL_END, 1,
    'AURORA LOOP TUNNEL', 'TO NORTHSTAR CITY · AURORA TERMINUS', '#34d399'
  );

  root.add(northCity);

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
      // NEVER place trees in Harbor Bay, Downtown, Mountain Tunnels, Northstar City, Capybara Zoo, or Off-Station Clearings!
      const inOffStationClearing =
        (z >= -28 && z <= 28) ||
        (z >= 336 && z <= 388) ||
        (z >= 688 && z <= 754) ||
        (z >= 2136 && z <= 2188);
      const forceWest = onlyWest || inOffStationClearing || (z >= 895 && z <= 1275) || (z >= 1310 && z <= 1910) || (z >= 2580 && z <= 4520);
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

  addTreeCluster(-52, 560, 320, ['#b8321c', '#d8691e', '#e39a2b', '#8d2417', '#c94c1d'], 'deciduous', false);
  addTreeCluster(540, 960, 220, ['#2e6930', '#3d7d34', '#4d8e3b', '#235427', '#569942'], 'deciduous', false);
  addTreeCluster(960, 1280, 110, ['#2e6930', '#3d7d34', '#4d8e3b'], 'deciduous', true); // Keep Harbor bay clear on East!
  addTreeCluster(1920, 2580, 340, ['#1b3329', '#213d32', '#26453a', '#162922'], 'pine', false);
  addTreeCluster(2975, 3100, 95, ['#132d2b', '#163834', '#1d4440'], 'pine', true); // Northern mountain foothills!

  // Dream Alley rolling valley hills
  const hillMat = createMaterial({ map: foliageTex, color: '#396b34', roughness: 0.92, bumpScale: 0.45, castShadow: false });
  [
    { x: -78, z: 720, rx: 48, ry: 28, rz: 105 },
    { x: 84, z: 740, rx: 54, ry: 34, rz: 110 }
  ].forEach((h) => root.add(new Mesh3D(geoSphere(1, 14, 10), hillMat).setPos(h.x, -4, h.z).setScale(h.rx, h.ry, h.rz)));

  // Pinecrest Ridge & Mountain Terrain Jagged Snow-Capped Alpine Peaks (flanking & towering ABOVE the 360m Mountain Tunnel!)
  const rockMat = createMaterial({ map: createRockTexture(), roughness: 0.90, bumpScale: 0.72, castShadow: false });
  const snowMat = createMaterial({ map: createConcreteTexture('#e8eff7', 3, 3), roughness: 0.56, bumpScale: 0.32, castShadow: false });
  [
    { x: -95, z: 2180, r: 72, h: 105 }, { x: 96, z: 2190, r: 76, h: 112 },
    { x: -120, z: 2560, r: 82, h: 124 }, { x: 125, z: 2550, r: 84, h: 132 },
    // Flanking colossal massif cones carved strictly CLEAR of the tunnel bore (x ∈ [-4.8, +4.8])!
    { x: -74, z: 2710, r: 66, h: 158 }, { x: 76, z: 2725, r: 68, h: 168 },
    { x: -72, z: 2860, r: 64, h: 146 }, { x: 74, z: 2875, r: 66, h: 154 },
    // Distant northern snow peaks behind Aurora Bay
    { x: -115, z: 4340, r: 82, h: 118 }, { x: 120, z: 4380, r: 86, h: 126 }
  ].forEach((pk) => {
    const ry = Math.random() * Math.PI;
    root.add(new Mesh3D(geoCone(pk.r, pk.h, 7), rockMat).setPos(pk.x, pk.h * 0.45 - 6, pk.z).setRot(0, ry, 0));
    root.add(new Mesh3D(geoCone(pk.r * 0.42, pk.h * 0.42, 7), snowMat).setPos(pk.x, pk.h * 0.76 - 6, pk.z).setRot(0, ry, 0));
  });
  // Towering snow-capped summit saddle sitting directly ABOVE the Mountain Tunnel roof (y >= 7.3 — bore stays 100% open!)
  root.add(new Mesh3D(geoBox(128, 22, 340), rockMat).setPos(0, 18.4, tunMidZ));
  root.add(new Mesh3D(geoCone(78, 125, 7), rockMat).setPos(0, 84, tunMidZ).setRot(0, 0.4, 0));
  root.add(new Mesh3D(geoCone(36, 56, 7), snowMat).setPos(0, 128, tunMidZ).setRot(0, 0.4, 0));

  // Flanking Mountain Massifs & Elevated Saddles ABOVE the Northern Loop Tunnel (z = 4280..4480) & Southern Loop Tunnel (z = -260..-60)!
  [
    { midZ: (NORTH_LOOP_TUNNEL_START + NORTH_LOOP_TUNNEL_END) * 0.5, snowy: true },
    { midZ: (SOUTH_LOOP_TUNNEL_START + SOUTH_LOOP_TUNNEL_END) * 0.5, snowy: false }
  ].forEach(({ midZ, snowy }) => {
    root.add(new Mesh3D(geoBox(120, 20, 192), rockMat).setPos(0, 17.6, midZ));
    root.add(new Mesh3D(geoCone(66, 112, 7), rockMat).setPos(-78, 50, midZ).setRot(0, 0.6, 0));
    root.add(new Mesh3D(geoCone(66, 116, 7), rockMat).setPos(80, 52, midZ).setRot(0, 1.1, 0));
    root.add(new Mesh3D(geoCone(64, 98, 7), rockMat).setPos(0, 74, midZ).setRot(0, 0.2, 0));
    if (snowy) {
      root.add(new Mesh3D(geoCone(30, 44, 7), snowMat).setPos(0, 110, midZ).setRot(0, 0.2, 0));
    }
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
    env.sunStrength = focusZ > 2280 && focusZ < 2960 ? lerp(1.0, 0.15, clamp((focusZ - 2280) / 240, 0, 1)) : (focusZ >= 2960 ? 0.35 : 1.0);

    // Dramatic enclosed lighting inside ALL 3 lit Mountain Tunnels (Alpine 2600..2960, North Loop 4280..4480, South Loop -260..-60)!
    const calcTunFactor = (zA, zB) => clamp((focusZ - (zA - 10)) / 24, 0, 1) * clamp(((zB + 10) - focusZ) / 24, 0, 1);
    const tunIn = Math.max(
      calcTunFactor(TUNNEL_Z_START, TUNNEL_Z_END),
      calcTunFactor(NORTH_LOOP_TUNNEL_START, NORTH_LOOP_TUNNEL_END),
      calcTunFactor(SOUTH_LOOP_TUNNEL_START, SOUTH_LOOP_TUNNEL_END)
    );
    if (tunIn > 0.01) {
      env.sunIntensity = lerp(env.sunIntensity, 0.05, tunIn);
      env.hemiIntensity = lerp(env.hemiIntensity, 0.22, tunIn);
      env.fogDensity = lerp(env.fogDensity, 0.0046, tunIn);
      const tunFog = [0.06, 0.07, 0.09];
      lerpRGB(env.fogColor, env.fogColor, tunFog, tunIn);
      lerpRGB(env.skyTop, env.skyTop, [0.02, 0.03, 0.04], tunIn);
      lerpRGB(env.skyMid, env.skyMid, [0.03, 0.04, 0.06], tunIn);
      lerpRGB(env.skyHor, env.skyHor, [0.05, 0.06, 0.08], tunIn);
    }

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

    // Falling alpine rain ONLY around Pinecrest Ridge & Mountain Terrain (stops cleanly inside the tunnel & Northstar City!)
    const rainVis = clamp((focusZ - 2100) / 260, 0, 1) * (1 - tunIn) * clamp((2970 - focusZ) / 40, 0, 1);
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

    // Animate live city traffic cars & spinning alloy wheels along Nowhere Boulevard & Starlight Ave!
    for (const car of trafficCars) {
      const cMin = car.minZ !== undefined ? car.minZ : 1335;
      const cMax = car.maxZ !== undefined ? car.maxZ : 1885;
      car.z += car.dir * car.speed * dt;
      if (car.z > cMax) car.z = cMin;
      else if (car.z < cMin) car.z = cMax;
      car.node.position.z = car.z;
      if (car.wheels) {
        const spin = (car.speed * dt) / 0.35;
        for (const w of car.wheels) w.rotation.x += spin;
      }
    }

    // Gently undulate Aurora Borealis ribbons above Aurora Terminus!
    for (const rb of auroraRibbons) {
      rb.mesh.position.x = rb.baseX + Math.sin(nowSec * 0.45 + rb.phase) * 14;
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
      const r = ll.range || 120;
      ll.light.intensity = Math.abs(focusZ - ll.stationZ) < r ? ll.baseIntensity : 0;
    }

    // Animate our 6 Capybara Sanctuary capybaras (gentle soaking bob, meadow waddling, happy petting bounce!)
    for (const capy of capybaras) {
      capy.phase += dt * (capy.inBath ? 2.1 : 4.2);
      if (capy.happyTimer > 0) {
        capy.happyTimer = Math.max(0, capy.happyTimer - dt);
        const hop = Math.abs(Math.sin(capy.happyTimer * 14)) * 0.24;
        capy.body.position.y = (capy.inBath ? 0.34 : 0.48) + hop;
        capy.head.rotation.x = -0.22 + Math.sin(capy.happyTimer * 16) * 0.14;
      } else {
        capy.body.position.y = (capy.inBath ? 0.34 : 0.48) + Math.sin(capy.phase) * (capy.inBath ? 0.03 : 0.015);
        capy.head.rotation.x = Math.sin(capy.phase * 0.7) * 0.06;
        capy.head.rotation.y = Math.sin(capy.phase * 0.45) * 0.14;
      }
      if (capy.roam) {
        const dx = capy.targetX - capy.x;
        const dz = capy.targetZ - capy.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.35) {
          capy.pauseTimer -= dt;
          for (const l of capy.legs) l.rotation.x *= 0.85;
          if (capy.pauseTimer <= 0) {
            capy.pauseTimer = 2.0 + Math.random() * 3.5;
            // Pick a sunny spot inside the fenced meadow safely clear of the hot spring!
            for (let tries = 0; tries < 6; tries++) {
              const nx = 16.5 + Math.random() * 23.0;
              const nz = 700.0 + Math.random() * 40.0;
              if (Math.hypot(nx - 31.5, nz - 720) > 6.6 && Math.hypot(nx - 18.2, nz - 708) > 2.4) {
                capy.targetX = nx;
                capy.targetZ = nz;
                break;
              }
            }
          }
        } else {
          const spd = 1.15;
          capy.x += (dx / d) * spd * dt;
          capy.z += (dz / d) * spd * dt;
          const targetYaw = Math.atan2(dx, dz);
          let diff = targetYaw - capy.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          capy.yaw += diff * Math.min(1, dt * 4.5);
          capy.root.setPos(capy.x, capy.y, capy.z).setRot(0, capy.yaw, 0);
          capy.legs.forEach((l, li) => {
            l.rotation.x = Math.sin(capy.phase * 1.8 + (li % 2 === 0 ? 0 : Math.PI)) * 0.34;
          });
        }
      }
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
    capybaras,
    updateEnvironment
  };
}
