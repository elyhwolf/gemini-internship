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
} from './gl.js?v=72';
import {
  createAlloyWheelTexture,
  createBallastTexture,
  createBarkTexture,
  createBasketballCourtTexture,
  createBasketballTexture,
  createBrushedSteelTexture,
  createCarFrontGrilleTexture,
  createCarGaugeClusterTexture,
  createCarGlassTexture,
  createCarInfotainmentTexture,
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
} from './textures.js?v=72';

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
    openWest: true,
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
    subtitle: 'Nowhere Transportation',
    weatherLabel: 'CLEAR SUMMER',
    zoneTag: 'PALISADES VALLEY',
    accent: '#38bdf8',
    z: 720,
    zMin: 684,
    zMax: 756,
    canopySide: -1,
    openEast: true,
    paverStyle: 'summer',
    image: '/nowhere-line/assets/dream-alley.jpg?v=2',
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
    openWest: true, // Open west ramp straight onto Westside Avenue!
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
    openWest: true,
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
    openWest: true,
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
    openEast: true,
    openWest: true,
    paverStyle: 'rain',
    image: '/nowhere-line/assets/mountain-terrain.jpg',
    description: 'Snow-capped alpine station with the Summit Ski Lodge, Glacier Observatory, Bonfire & Target Range — or drive north into the lit Mountain Tunnel!',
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
    openWest: true,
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
    openWest: true,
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
    openWest: true,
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
    openWest: true,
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

      // Omit outer fence on open-plaza sides (East or West) and build grand plaza steps straight to the city/landmarks!
      const isOpenSide = (side === 1 && st.openEast) || (side === -1 && st.openWest);
      if (!isOpenSide) {
        const fenceX = side * (1.75 + platWidth - 0.14);
        group.add(new Mesh3D(geoBox(0.08, 0.08, len), ironMat).setPos(fenceX, PLATFORM_Y + 1.15, st.z));
        group.add(new Mesh3D(geoBox(0.06, 0.06, len), ironMat).setPos(fenceX, PLATFORM_Y + 0.18, st.z));
        // Solid station fence collider (walk-proof, cleanly jumpable!)
        buildingColliders.push({
          minX: fenceX - 0.24, maxX: fenceX + 0.24, minZ: st.zMin, maxZ: st.zMax, maxY: PLATFORM_Y + 1.08
        });
        const postGeo = geoBox(0.08, 1.2, 0.08);
        for (let fz = st.zMin; fz <= st.zMax; fz += 3.6) {
          group.add(new Mesh3D(postGeo, ironMat).setPos(fenceX, PLATFORM_Y + 0.6, fz));
        }
      } else {
        // Wide grand plaza steps leading smoothly down from platform (y=0.95) to city/pier/clocktower sidewalk!
        const ramp = new Mesh3D(geoBox(4.2, 0.16, 26), paverMat).setPos(side * 8.7, PLATFORM_Y * 0.48, st.z).setRot(0, 0, -side * 0.22);
        group.add(ramp);
      }

      [-12, 12].forEach((bz) => {
        if (isOpenSide && Math.abs(bz) < 15) return;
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
    // Solid landable station canopy roof (never clip through canopy while flying, and you can land on top!)
    obstacles.push({
      minX: colX - 2.95, maxX: colX + 2.95, minZ: st.z - canopyLen * 0.5, maxZ: st.z + canopyLen * 0.5,
      bottomY: PLATFORM_Y + 3.85, topY: PLATFORM_Y + 4.90
    });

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
      if (((st.openEast && valSide === 1) || (st.openWest && valSide === -1)) && Math.abs(lz - st.z) < 14) continue;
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
  buildingColliders.push({ minX: -17.3, maxX: -10.7, minZ: 356.7, maxZ: 363.3, maxY: 16.5 });
  root.add(new Mesh3D(geoCone(4.4, 6.5, 4), ironMat).setPos(-14, 25, 360).setRot(0, Math.PI / 4, 0));
  root.add(new Mesh3D(geoBox(14, 0.5, 2.8), ironMat).setPos(0, 6.9, 344)); // Historic iron footbridge spanning tracks
  // Glowing Brass Clocktower Entrance Door (East face -> Enterable Gear Chamber & Belfry Lift!)
  const landmarkDoorGlow = createMaterial({ color: '#ffdf9e', emissive: '#ffae34', emissiveIntensity: 1.25, roughness: 0.2 });
  const landmarkDoorFrame = createMaterial({ color: '#1b2028', metalness: 0.72, roughness: 0.28 });
  root.add(new Mesh3D(geoBox(0.32, 3.0, 2.4), landmarkDoorFrame).setPos(-10.95, 1.56, 359.0));
  root.add(new Mesh3D(geoBox(0.14, 2.68, 1.9), landmarkDoorGlow).setPos(-10.82, 1.44, 359.0));
  const clockSignTex = createStorefrontSignTexture('AMBER CLOCKTOWER', 'GEAR CHAMBER · BELFRY LIFT', '#1c140e', '#f59e0b');
  root.add(new Mesh3D(geoPlane(4.8, 1.15), createMaterial({ map: clockSignTex, emissiveMap: clockSignTex, emissive: '#ffffff', emissiveIntensity: 0.85, doubleSided: true })).setPos(-10.82, 3.85, 359.0).setRot(0, Math.PI * 0.5, 0));
  buildingDoors.push({
    id: 'door-clocktower',
    name: 'Amber Crossing Clocktower',
    interiorId: 'clocktower',
    doorX: -9.5,
    doorZ: 359.0,
    returnX: -8.4,
    returnZ: 359.0,
    returnYaw: Math.PI * 0.5
  });

  /* =========================================================================
     HARBOR PIER LANDMARK: REFLECTIVE BAY, WOODEN PIER, SAILBOATS & LIGHTHOUSE
     ========================================================================= */
  const waterMat = createMaterial({ map: createWaterTexture(), roughness: 0.07, metalness: 0.35, wetness: 0.95, doubleSided: true, castShadow: false });
  // Harbor Bay water aligned strictly to the seawall & railing edges: x ∈ [9.8, 289.8], z ∈ [908, 1268] (ZERO water past the railing!)
  root.add(new Mesh3D(geoPlane(280, 360), waterMat).setPos(149.8, -0.1, 1088).setRot(-Math.PI / 2, 0, 0));

  // Walkable wooden pier extending from Harbor Pier right platform out over the bay!
  const pierDeck = new Mesh3D(geoBox(24, 0.35, 30), pierWoodMat).setPos(18.5, 0.25, 1080);
  root.add(pierDeck);
  const ropeMat = createMaterial({ color: '#c4a478', roughness: 0.9 });
  for (let px = 10; px <= 29; px += 6) {
    [-13, 13].forEach((pz) => root.add(new Mesh3D(geoCylinder(0.22, 0.24, 2.4, 7), woodMat).setPos(px, -0.4, 1080 + pz)));
  }
  // Nautical timber safety railings (with open 4.2m walkway gate at South-East x=23..28 for the Lighthouse Footbridge!)
  [-14.6, 14.6].forEach((sideZ) => {
    const rz = 1080 + sideZ;
    if (sideZ < 0) {
      // Split south railing to open directly onto the Lighthouse Timber Footbridge (x = 22.8..27.6)!
      root.add(new Mesh3D(geoBox(13.5, 0.09, 0.09), ropeMat).setPos(15.6, 1.22, rz));
      root.add(new Mesh3D(geoBox(13.5, 0.07, 0.07), ropeMat).setPos(15.6, 0.82, rz));
      obstacles.push({ minX: 9.0, maxX: 22.4, minZ: rz - 0.35, maxZ: rz + 0.35, bottomY: 0.42, topY: 1.15 });
      root.add(new Mesh3D(geoBox(2.8, 0.09, 0.09), ropeMat).setPos(29.0, 1.22, rz));
      obstacles.push({ minX: 27.8, maxX: 30.2, minZ: rz - 0.35, maxZ: rz + 0.35, bottomY: 0.42, topY: 1.15 });
    } else {
      root.add(new Mesh3D(geoBox(21.5, 0.09, 0.09), ropeMat).setPos(19.5, 1.22, rz));
      root.add(new Mesh3D(geoBox(21.5, 0.07, 0.07), ropeMat).setPos(19.5, 0.82, rz));
      obstacles.push({ minX: 9.0, maxX: 30.2, minZ: rz - 0.35, maxZ: rz + 0.35, bottomY: 0.42, topY: 1.15 });
    }
    for (let px = 10; px <= 29.5; px += 4.8) {
      if (sideZ < 0 && px > 22.0 && px < 28.0) continue;
      root.add(new Mesh3D(geoCylinder(0.11, 0.13, 1.05, 7), woodMat).setPos(px, 0.92, rz));
      if (px > 26) {
        root.add(new Mesh3D(geoSphere(0.18, 8, 6), lampGlassMat).setPos(px, 1.56, rz));
        const dL = new PointLight3D('#ffd48a', 8, 18).setPos(px, 1.7, rz);
        root.add(dL);
        lampLights.push({ light: dL, stationZ: 1080, baseIntensity: 8 });
      }
    }
  });

  // Harbor Pier East Boat-Boarding Edge Railing (leaves 7m open boarding gate z=1076.5..1083.5 right at the Harbor Sailboat!)
  [[1065.4, 1076.5], [1083.5, 1094.6]].forEach(([z0, z1]) => {
    const len = z1 - z0;
    const cz = (z0 + z1) * 0.5;
    root.add(new Mesh3D(geoBox(0.09, 0.09, len), ropeMat).setPos(30.2, 1.22, cz));
    root.add(new Mesh3D(geoBox(0.07, 0.07, len), ropeMat).setPos(30.2, 0.82, cz));
    obstacles.push({ minX: 29.9, maxX: 30.5, minZ: z0, maxZ: z1, bottomY: 0.42, topY: 1.15 });
    for (let pz = z0; pz <= z1 + 0.1; pz += 3.7) {
      root.add(new Mesh3D(geoCylinder(0.11, 0.13, 1.05, 7), woodMat).setPos(30.2, 0.92, Math.min(z1, pz)));
    }
  });

  // Continuous Harbor Bay Waterfront Seawall & Safety Railing marking where the water begins (z=890..1065.4 & z=1094.6..1270)
  const seawallMat = createMaterial({ map: createConcreteTexture('#64748b', 6, 1), roughness: 0.82 });
  const addShoreRailingZ = (rx, zStart, zEnd) => {
    const len = zEnd - zStart;
    const midZ = (zStart + zEnd) * 0.5;
    root.add(new Mesh3D(geoBox(0.95, 0.42, len), seawallMat).setPos(rx, 0.12, midZ));
    root.add(new Mesh3D(geoBox(0.10, 0.10, len), ropeMat).setPos(rx, 1.06, midZ));
    root.add(new Mesh3D(geoBox(0.07, 0.07, len), ropeMat).setPos(rx, 0.66, midZ));
    obstacles.push({ minX: rx - 0.32, maxX: rx + 0.32, minZ: zStart, maxZ: zEnd, bottomY: 0, topY: 1.08 });
    for (let pz = zStart; pz <= zEnd + 0.1; pz += 7.5) {
      const zp = Math.min(zEnd, pz);
      root.add(new Mesh3D(geoCylinder(0.10, 0.12, 1.12, 6), woodMat).setPos(rx, 0.60, zp));
    }
  };
  const addShoreRailingX = (rz, xStart, xEnd) => {
    const len = xEnd - xStart;
    const midX = (xStart + xEnd) * 0.5;
    root.add(new Mesh3D(geoBox(len, 0.42, 0.95), seawallMat).setPos(midX, 0.12, rz));
    root.add(new Mesh3D(geoBox(len, 0.10, 0.10), ropeMat).setPos(midX, 1.06, rz));
    root.add(new Mesh3D(geoBox(len, 0.07, 0.07), ropeMat).setPos(midX, 0.66, rz));
    obstacles.push({ minX: xStart, maxX: xEnd, minZ: rz - 0.32, maxZ: rz + 0.32, bottomY: 0, topY: 1.08 });
    for (let px = xStart; px <= xEnd + 0.1; px += 7.5) {
      const xp = Math.min(xEnd, px);
      root.add(new Mesh3D(geoCylinder(0.10, 0.12, 1.12, 6), woodMat).setPos(xp, 0.60, rz));
    }
  };
  // South water boundary (z = 908, clear of the z=900 road crossing!) -> West shoreline up to Harbor Pier (z = 908..1065.4) -> North of pier (z = 1094.6..1268) -> North boundary (z = 1268)
  addShoreRailingX(908.0, 9.8, 120.0);
  addShoreRailingZ(9.8, 908.0, 1065.4);
  addShoreRailingZ(9.8, 1094.6, 1268.0);
  addShoreRailingX(1268.0, 9.8, 120.0);

  // Walkable Timber Lighthouse Footbridge (L-shaped boardwalk from Pier South edge -> Harbor Lighthouse Door!)
  root.add(new Mesh3D(geoBox(4.8, 0.32, 13.0), pierWoodMat).setPos(25.2, 0.25, 1059.5)); // South span z: 1053..1066
  root.add(new Mesh3D(geoBox(20.5, 0.32, 5.2), pierWoodMat).setPos(35.0, 0.25, 1055.0)); // East span x: 24.8..45.2
  // Footbridge posts & dock lanterns
  for (let fx = 28; fx <= 43; fx += 5) {
    root.add(new Mesh3D(geoCylinder(0.12, 0.14, 2.2, 7), woodMat).setPos(fx, -0.35, 1052.5));
    root.add(new Mesh3D(geoCylinder(0.12, 0.14, 2.2, 7), woodMat).setPos(fx, -0.35, 1057.5));
    if (fx === 33 || fx === 43) {
      root.add(new Mesh3D(geoSphere(0.16, 8, 6), lampGlassMat).setPos(fx, 1.35, 1052.5));
    }
  }
  // Rocky stone breakwater beneath Harbor Lighthouse (walkable flat top around door + solid central tower collider!)
  root.add(new Mesh3D(geoCylinder(6.8, 8.8, 0.72, 12), createMaterial({ color: '#4b5563', roughness: 0.92 })).setPos(48, 0.06, 1055));
  solidCylinders.push({ x: 48, z: 1055, r: 3.1, minY: -1, maxY: 16 });

  // Harbor Lighthouse on rocky outcrop — NOW 100% ENTERABLE with Spiral Lantern Lift!
  const whiteMat = createMaterial({ color: '#f1f5f9', roughness: 0.45 });
  const redMat = createMaterial({ color: '#c82828', roughness: 0.5 });
  root.add(new Mesh3D(geoCylinder(2.0, 3.0, 14, 10), whiteMat).setPos(48, 7, 1055));
  root.add(new Mesh3D(geoCylinder(2.3, 2.5, 3.2, 10), redMat).setPos(48, 9, 1055));
  root.add(new Mesh3D(geoSphere(1.1, 8, 6), lampGlassMat).setPos(48, 15.2, 1055));
  lighthouseBeam = new PointLight3D('#ffe49e', 18, 55).setPos(48, 15.5, 1055);
  root.add(lighthouseBeam);
  // Glowing Brass Lighthouse Entrance Door on West Face (x = 45.0, z = 1055)
  root.add(new Mesh3D(geoBox(0.36, 2.9, 2.1), landmarkDoorFrame).setPos(45.05, 1.85, 1055));
  root.add(new Mesh3D(geoBox(0.16, 2.55, 1.65), landmarkDoorGlow).setPos(44.92, 1.72, 1055));
  const lhSignTex = createStorefrontSignTexture('HARBOR LIGHTHOUSE', 'KEEPER QUARTERS · LANTERN LIFT', '#0b1929', '#38bdf8');
  root.add(new Mesh3D(geoPlane(4.4, 1.05), createMaterial({ map: lhSignTex, emissiveMap: lhSignTex, emissive: '#ffffff', emissiveIntensity: 0.9, doubleSided: true })).setPos(44.9, 3.9, 1055).setRot(0, -Math.PI * 0.5, 0));
  buildingDoors.push({
    id: 'door-lighthouse',
    name: 'Harbor Bay Lighthouse',
    interiorId: 'lighthouse',
    doorX: 43.6,
    doorZ: 1055,
    returnX: 42.4,
    returnZ: 1055,
    returnYaw: -Math.PI * 0.5
  });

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

  // =========================================================================
  // RIDEABLE HARBOR PIER BOAT -> TREASURE ISLAND (x = 128, z = 1080) & 1,000 CR CHEST!
  // =========================================================================
  const boatHullMat = createMaterial({ color: '#f8fafc', roughness: 0.34, metalness: 0.14 });
  const boatNavyMat = createMaterial({ color: '#1e3a5f', roughness: 0.42, metalness: 0.18 });
  const boatTeakMat = createMaterial({ map: createWoodPlankTexture('#8b5a2b', 2, 3), color: '#b87d44', roughness: 0.68 });
  const boatBrassMat = createMaterial({ color: '#f59e0b', metalness: 0.88, roughness: 0.22 });
  const boatSailMat = createMaterial({ color: '#fef9ef', roughness: 0.55, doubleSided: true });

  // Playable 3D Harbor Launch Sailboat moored right at the East edge of Harbor Pier (x = 32.8, z = 1080)
  const harborBoat = new Node3D().setPos(32.8, 0.18, 1080);
  harborBoat.add(new Mesh3D(geoBox(5.2, 0.62, 2.3), boatHullMat).setPos(0, 0.12, 0));
  harborBoat.add(new Mesh3D(geoBox(5.3, 0.16, 2.36), boatNavyMat).setPos(0, 0.32, 0));
  harborBoat.add(new Mesh3D(geoCone(1.15, 1.6, 4), boatHullMat).setPos(3.35, 0.14, 0).setRot(0, Math.PI * 0.25, -Math.PI * 0.5));
  harborBoat.add(new Mesh3D(geoBox(4.6, 0.12, 1.95), boatTeakMat).setPos(0, 0.44, 0));
  // Gunwales & raised stern passenger bench (clear of mast, boom & sail!)
  harborBoat.add(new Mesh3D(geoBox(4.9, 0.28, 0.14), boatTeakMat).setPos(0, 0.58, -1.04));
  harborBoat.add(new Mesh3D(geoBox(4.9, 0.28, 0.14), boatTeakMat).setPos(0, 0.58, 1.04));
  harborBoat.add(new Mesh3D(geoBox(0.82, 0.38, 1.85), boatTeakMat).setPos(-1.35, 0.69, 0));
  // Forward mast, high boom, crisp sail & glowing bow lantern (100% clear of passenger!)
  harborBoat.add(new Mesh3D(geoCylinder(0.055, 0.075, 5.2, 8), woodMat).setPos(1.45, 3.0, 0));
  harborBoat.add(new Mesh3D(geoBox(1.85, 0.06, 0.06), woodMat).setPos(0.55, 2.25, 0));
  harborBoat.add(new Mesh3D(geoPlane(1.8, 2.85), boatSailMat).setPos(0.58, 3.72, 0.06));
  harborBoat.add(new Mesh3D(geoSphere(0.14, 8, 6), lampGlassMat).setPos(2.75, 0.78, 0));
  root.add(harborBoat);

  // Second moored wooden runabout alongside the pier (x = 32.8, z = 1087.5)
  const dockBoat2 = new Node3D().setPos(32.8, 0.16, 1087.5);
  dockBoat2.add(new Mesh3D(geoBox(4.2, 0.55, 1.9), boatNavyMat).setPos(0, 0.1, 0));
  dockBoat2.add(new Mesh3D(geoBox(3.7, 0.1, 1.6), boatTeakMat).setPos(0, 0.38, 0));
  dockBoat2.add(new Mesh3D(geoBox(0.55, 0.24, 1.55), boatTeakMat).setPos(0, 0.5, 0));
  root.add(dockBoat2);

  // Lush 3D Treasure Island in the middle of Harbor Bay (center: x = 128, z = 1080)
  const islandSandMat = createMaterial({ color: '#e6c88c', roughness: 0.88, castShadow: false });
  const islandGrassMat = createMaterial({ map: createTerrainTexture(), color: '#3b7a3e', roughness: 0.9, castShadow: false });
  const islandPalmMat = createMaterial({ color: '#2b6e35', roughness: 0.84 });
  const islandRockMat = createMaterial({ color: '#64748b', roughness: 0.9 });
  const islandGroup = new Node3D().setPos(128, 0, 1080);
  // Wide sandy beach shoal + grassy elevated terrace
  islandGroup.add(new Mesh3D(geoCylinder(15.2, 18.2, 0.85, 22), islandSandMat).setPos(0, 0.12, 0));
  islandGroup.add(new Mesh3D(geoCylinder(11.4, 13.4, 0.52, 20), islandGrassMat).setPos(0, 0.62, 0));
  // West Wooden Jetty Dock (world x: 108..116, z: 1077.8..1082.2)
  islandGroup.add(new Mesh3D(geoBox(9.2, 0.34, 4.4), pierWoodMat).setPos(-16.0, 0.28, 0));
  [-19.5, -15.5, -11.5].forEach((jx) => {
    [-1.9, 1.9].forEach((jz) => {
      islandGroup.add(new Mesh3D(geoCylinder(0.14, 0.16, 2.2, 7), woodMat).setPos(jx, -0.35, jz));
    });
  });
  islandGroup.add(new Mesh3D(geoSphere(0.18, 8, 6), lampGlassMat).setPos(-19.5, 1.35, -1.9));
  const islandLight = new PointLight3D('#fde68a', 15, 36).setPos(129, 3.8, 1080);
  root.add(islandLight);
  lampLights.push({ light: islandLight, stationZ: 1080, baseIntensity: 15, range: 160 });

  // Coastal Palm / Pine Trees & Boulders framing Treasure Island
  [
    { ox: -5.5, oz: -6.8, h: 6.2 },
    { ox: 6.4, oz: -5.2, h: 6.8 },
    { ox: 5.2, oz: 6.6, h: 5.8 },
    { ox: -6.2, oz: 6.2, h: 5.4 }
  ].forEach((pt) => {
    islandGroup.add(new Mesh3D(geoCylinder(0.18, 0.30, pt.h, 8), woodMat).setPos(pt.ox, 0.8 + pt.h * 0.5, pt.oz));
    islandGroup.add(new Mesh3D(geoSphere(1.9, 10, 8), islandPalmMat).setPos(pt.ox, 0.8 + pt.h + 0.4, pt.oz));
    islandGroup.add(new Mesh3D(geoSphere(1.4, 8, 6), islandPalmMat).setPos(pt.ox + 0.9, 0.8 + pt.h - 0.1, pt.oz + 0.6));
    solidCylinders.push({ x: 128 + pt.ox, z: 1080 + pt.oz, r: 0.42, minY: 0, maxY: pt.h + 2 });
  });
  [[-3.2, 8.2], [8.5, 1.8], [3.4, -8.5]].forEach(([rx, rz]) => {
    islandGroup.add(new Mesh3D(geoSphere(1.15, 8, 6), islandRockMat).setPos(rx, 0.95, rz).setScale(1.3, 0.72, 1.1));
    solidCylinders.push({ x: 128 + rx, z: 1080 + rz, r: 1.25, minY: 0, maxY: 1.8 });
  });

  // 3D Brass-Bound Wooden Treasure Chest with Hinged Lid & Glowing 1,000 CR Gold Pile (world x = 129, z = 1080)!
  const chestWoodMat = createMaterial({ map: createWoodPlankTexture('#6b3a19', 2, 2), color: '#7c431d', roughness: 0.65 });
  const chestGoldMat = createMaterial({ color: '#facc15', emissive: '#eab308', emissiveIntensity: 1.25, metalness: 0.92, roughness: 0.14 });
  const chestGemMat = createMaterial({ color: '#34d399', emissive: '#10b981', emissiveIntensity: 1.4, roughness: 0.1 });
  const chestNode = new Node3D().setPos(1.2, 0.88, 0);
  // Stone pedestal under chest
  chestNode.add(new Mesh3D(geoCylinder(1.25, 1.45, 0.22, 12), islandRockMat).setPos(0, 0.11, 0));
  // Chest lower body + brass straps & front lock clasp
  chestNode.add(new Mesh3D(geoBox(1.45, 0.68, 0.92), chestWoodMat).setPos(0, 0.56, 0));
  [-0.56, 0.56].forEach((sx) => chestNode.add(new Mesh3D(geoBox(0.11, 0.72, 0.96), boatBrassMat).setPos(sx, 0.56, 0)));
  chestNode.add(new Mesh3D(geoBox(0.24, 0.24, 0.08), boatBrassMat).setPos(-0.74, 0.68, 0).setRot(0, Math.PI * 0.5, 0));
  // Glowing gold coins & emerald gems tucked inside the chest!
  const chestLoot = new Node3D().setPos(0, 0.82, 0);
  chestLoot.add(new Mesh3D(geoBox(1.22, 0.24, 0.72), chestGoldMat));
  [[-0.28, 0.18, -0.14], [0.22, 0.20, 0.12], [0.0, 0.22, -0.05]].forEach(([gx, gy, gz]) => {
    chestLoot.add(new Mesh3D(geoSphere(0.14, 8, 6), chestGoldMat).setPos(gx, gy, gz));
  });
  chestLoot.add(new Mesh3D(geoCone(0.11, 0.26, 6), chestGemMat).setPos(-0.08, 0.26, 0.14));
  chestNode.add(chestLoot);
  // Hinged lid pivot on east edge so it swings open dramatically facing the arriving player!
  const chestLidPivot = new Node3D().setPos(0.46, 0.90, 0);
  chestLidPivot.add(new Mesh3D(geoBox(1.48, 0.28, 0.94), chestWoodMat).setPos(-0.46, 0.14, 0));
  [-0.56, 0.56].forEach((sx) => chestLidPivot.add(new Mesh3D(geoBox(0.11, 0.31, 0.98), boatBrassMat).setPos(-0.46 + sx, 0.14, 0)));
  chestNode.add(chestLidPivot);
  islandGroup.add(chestNode);
  obstacles.push({ minX: 128.2, maxX: 130.2, minZ: 1079.2, maxZ: 1080.8, bottomY: 0.85, topY: 1.9 });

  root.add(islandGroup);

  // =========================================================================
  // 4 MORE PLAYABLE HARBOR BAY ISLANDS (CANNON COVE, MINI-GOLF ATOLL,
  // BEACON PARKOUR SPIRE & SUNSET REEF) — SAIL BETWEEN ALL 5 ISLANDS!
  // =========================================================================
  const harborIslands = [
    {
      id: 'treasure-island', name: 'Treasure Island', cx: 128, cz: 1080, radius: 15.0, grassRadius: 11.4,
      jetty: { minX: 107.4, maxX: 116.8, minZ: 1077.5, maxZ: 1082.5 },
      dockSpawn: { x: 111.0, y: 0.45, z: 1080, yaw: Math.PI * 0.5 },
      boatPark: { x: 106.2, z: 1080, yaw: Math.PI },
      jettyAct: { x: 110.5, z: 1080 }
    },
    {
      id: 'cannon-cove', name: 'Cannon Cove Island', cx: 186, cz: 1018, radius: 15.5, grassRadius: 11.8,
      jetty: { minX: 165.4, maxX: 174.8, minZ: 1015.5, maxZ: 1020.5 },
      dockSpawn: { x: 169.0, y: 0.45, z: 1018, yaw: Math.PI * 0.5 },
      boatPark: { x: 164.2, z: 1018, yaw: Math.PI },
      jettyAct: { x: 168.5, z: 1018 }
    },
    {
      id: 'minigolf-atoll', name: 'Mini-Golf Atoll', cx: 184, cz: 1146, radius: 15.5, grassRadius: 11.8,
      jetty: { minX: 163.4, maxX: 172.8, minZ: 1143.5, maxZ: 1148.5 },
      dockSpawn: { x: 167.0, y: 0.45, z: 1146, yaw: Math.PI * 0.5 },
      boatPark: { x: 162.2, z: 1146, yaw: Math.PI },
      jettyAct: { x: 166.5, z: 1146 }
    },
    {
      id: 'parkour-spire', name: 'Beacon Parkour Island', cx: 112, cz: 976, radius: 15.0, grassRadius: 11.4,
      jetty: { minX: 109.5, maxX: 114.5, minZ: 987.2, maxZ: 996.6 },
      dockSpawn: { x: 112.0, y: 0.45, z: 993.0, yaw: Math.PI },
      boatPark: { x: 112.0, z: 997.8, yaw: Math.PI * 0.5 },
      jettyAct: { x: 112.0, z: 993.5 }
    },
    {
      id: 'sunset-reef', name: 'Sunset Reef Island', cx: 112, cz: 1184, radius: 15.0, grassRadius: 11.4,
      jetty: { minX: 109.5, maxX: 114.5, minZ: 1163.4, maxZ: 1172.8 },
      dockSpawn: { x: 112.0, y: 0.45, z: 1167.0, yaw: 0 },
      boatPark: { x: 112.0, z: 1162.2, yaw: -Math.PI * 0.5 },
      jettyAct: { x: 112.0, z: 1166.5 }
    }
  ];

  function buildIslandBase(isl, beaconColor) {
    const g = new Node3D().setPos(isl.cx, 0, isl.cz);
    g.add(new Mesh3D(geoCylinder(isl.radius, isl.radius + 3.0, 0.85, 22), islandSandMat).setPos(0, 0.12, 0));
    g.add(new Mesh3D(geoCylinder(isl.grassRadius, isl.grassRadius + 2.0, 0.52, 20), islandGrassMat).setPos(0, 0.62, 0));
    // Wooden Jetty Dock aligned to isl.jetty
    const jw = isl.jetty.maxX - isl.jetty.minX;
    const jd = isl.jetty.maxZ - isl.jetty.minZ;
    const jcx = (isl.jetty.minX + isl.jetty.maxX) * 0.5 - isl.cx;
    const jcz = (isl.jetty.minZ + isl.jetty.maxZ) * 0.5 - isl.cz;
    g.add(new Mesh3D(geoBox(jw, 0.34, jd), pierWoodMat).setPos(jcx, 0.28, jcz));
    // Tall glowing harbor beacon lantern at the jetty entrance so every island is easy to spot across the water!
    g.add(new Mesh3D(geoCylinder(0.10, 0.14, 3.8, 8), woodMat).setPos(jcx, 2.0, jcz + (jw > jd ? -1.8 : 0)));
    const bMat = createMaterial({ color: beaconColor, emissive: beaconColor, emissiveIntensity: 2.2 });
    g.add(new Mesh3D(geoSphere(0.32, 10, 8), bMat).setPos(jcx, 4.1, jcz + (jw > jd ? -1.8 : 0)));
    const iLight = new PointLight3D(beaconColor, 14, 38).setPos(isl.cx, 4.2, isl.cz);
    root.add(iLight);
    lampLights.push({ light: iLight, stationZ: 1080, baseIntensity: 14, range: 190 });
    root.add(g);
    return g;
  }

  // --- ISLAND 2: CANNON COVE (x = 186, z = 1018) — Playable 3D Naval Cannon vs Sea Buoys! ---
  const cannonIsl = buildIslandBase(harborIslands[1], '#f97316');
  // Stone fort parapet & rotating 3D brass naval cannon facing East (toward sea buoys!)
  cannonIsl.add(new Mesh3D(geoBox(1.2, 1.15, 7.6), islandRockMat).setPos(7.5, 1.38, 0));
  obstacles.push({ minX: 192.8, maxX: 194.2, minZ: 1014.0, maxZ: 1022.0, bottomY: 0.85, topY: 1.98 });
  const cannonMount = new Node3D().setPos(6.0, 1.32, 0);
  cannonMount.add(new Mesh3D(geoBox(1.2, 0.55, 0.85), chestWoodMat).setPos(0, 0.0, 0));
  const cannonBarrelPivot = new Node3D().setPos(0, 0.38, 0);
  cannonBarrelPivot.add(new Mesh3D(geoCylinder(0.20, 0.28, 2.1, 12), boatBrassMat).setPos(0.55, 0.08, 0).setRot(0, 0, -1.42));
  cannonMount.add(cannonBarrelPivot);
  cannonIsl.add(cannonMount);
  // 3 Floating Red/White Sea Target Buoys bobbing east of Cannon Cove!
  const cannonBuoys = [];
  [-5.0, 0, 5.0].forEach((bz, bi) => {
    const bNode = new Node3D().setPos(214 + (bi === 1 ? 4 : 0), 0.2, 1018 + bz);
    bNode.add(new Mesh3D(geoCylinder(0.95, 1.15, 0.75, 12), redMat).setPos(0, 0.35, 0));
    bNode.add(new Mesh3D(geoCylinder(0.55, 0.75, 1.05, 12), whiteMat).setPos(0, 1.15, 0));
    bNode.add(new Mesh3D(geoSphere(0.32, 8, 6), createMaterial({ color: '#facc15', emissive: '#eab308', emissiveIntensity: 1.8 })).setPos(0, 1.92, 0));
    root.add(bNode);
    cannonBuoys.push({ node: bNode, x: 214 + (bi === 1 ? 4 : 0), z: 1018 + bz, phase: bi * 1.6 });
  });

  // --- ISLAND 3: MINI-GOLF ATOLL (x = 184, z = 1146) — Playable 3D Coastal Putting Green! ---
  const golfIsl = buildIslandBase(harborIslands[2], '#34d399');
  const turfMat = createMaterial({ color: '#16a34a', roughness: 0.72, castShadow: false });
  const golfCupMat = createMaterial({ color: '#090d16', roughness: 0.9 });
  // Putting green strip, wooden border rails, cup & red flagstick!
  golfIsl.add(new Mesh3D(geoBox(13.5, 0.14, 5.2), turfMat).setPos(1.2, 0.90, 0));
  golfIsl.add(new Mesh3D(geoBox(13.8, 0.24, 0.24), chestWoodMat).setPos(1.2, 0.98, -2.65));
  golfIsl.add(new Mesh3D(geoBox(13.8, 0.24, 0.24), chestWoodMat).setPos(1.2, 0.98, 2.65));
  golfIsl.add(new Mesh3D(geoBox(0.24, 0.24, 5.5), chestWoodMat).setPos(8.0, 0.98, 0));
  golfIsl.add(new Mesh3D(geoCylinder(0.22, 0.22, 0.06, 12), golfCupMat).setPos(6.6, 0.96, 0));
  golfIsl.add(new Mesh3D(geoCylinder(0.035, 0.035, 2.3, 6), whiteMat).setPos(6.6, 2.1, 0));
  golfIsl.add(new Mesh3D(geoBox(0.75, 0.42, 0.05), redMat).setPos(6.22, 3.0, 0));
  // Palms around Mini-Golf Atoll
  [[-4.5, -7.2], [5.8, -6.8], [5.8, 6.8], [-4.5, 7.2]].forEach(([ox, oz]) => {
    golfIsl.add(new Mesh3D(geoCylinder(0.18, 0.28, 5.6, 8), woodMat).setPos(ox, 3.6, oz));
    golfIsl.add(new Mesh3D(geoSphere(1.8, 10, 8), islandPalmMat).setPos(ox, 6.7, oz));
    solidCylinders.push({ x: 184 + ox, z: 1146 + oz, r: 0.38, minY: 0, maxY: 7.5 });
  });

  // --- ISLAND 4: BEACON PARKOUR SPIRE (x = 112, z = 976) — 7-Step 3D Jumping Pillar Challenge! ---
  const parkourIsl = buildIslandBase(harborIslands[3], '#38bdf8');
  const parkourPlatMat = createMaterial({ map: createWoodPlankTexture('#64748b', 2, 2), color: '#94a3b8', roughness: 0.62 });
  const parkourGlowMat = createMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 1.5 });
  const parkourSteps = [
    { ox: -5.2, oz: 4.8, y: 1.65, r: 1.9 },
    { ox: -6.8, oz: 0.5, y: 2.40, r: 1.8 },
    { ox: -4.2, oz: -4.5, y: 3.15, r: 1.8 },
    { ox: 1.2, oz: -6.0, y: 3.90, r: 1.8 },
    { ox: 5.8, oz: -2.8, y: 4.65, r: 1.8 },
    { ox: 4.5, oz: 2.8, y: 5.40, r: 1.8 },
    { ox: 0.0, oz: 0.0, y: 6.20, r: 2.5 } // Summit Platform!
  ];
  parkourSteps.forEach((st, idx) => {
    const h = st.y - 0.6;
    parkourIsl.add(new Mesh3D(geoCylinder(st.r, st.r * 1.08, h, 12), parkourPlatMat).setPos(st.ox, 0.6 + h * 0.5, st.oz));
    parkourIsl.add(new Mesh3D(geoCylinder(st.r + 0.05, st.r + 0.05, 0.10, 12), idx === 6 ? chestGoldMat : parkourGlowMat).setPos(st.ox, st.y, st.oz));
    // Exact full-radius solid cylinder collider (matches flared base st.r * 1.08 — ZERO noclip!) + wall-jumpable surface!
    solidCylinders.push({
      x: 112 + st.ox,
      z: 976 + st.oz,
      r: st.r * 1.08 + 0.04,
      minY: 0.5,
      maxY: st.y + 0.06,
      parkourWall: true
    });
  });
  // Summit Beacon Brazier at top of pillar 7 (112, 6.26, 976)
  const summitBeaconMat = createMaterial({ color: '#64748b', emissive: '#0284c7', emissiveIntensity: 0.45, roughness: 0.2 });
  const summitBeaconOrb = new Mesh3D(geoSphere(0.55, 12, 10), summitBeaconMat).setPos(0, 7.35, 0);
  parkourIsl.add(new Mesh3D(geoCylinder(0.32, 0.48, 0.9, 10), islandRockMat).setPos(0, 6.65, 0));
  parkourIsl.add(summitBeaconOrb);
  solidCylinders.push({ x: 112, z: 976, r: 0.52, minY: 6.2, maxY: 7.95 });
  function setParkourBeaconLit(lit) {
    summitBeaconMat.color = parseRGB(lit ? '#fef08a' : '#64748b');
    summitBeaconMat.emissive = parseRGB(lit ? '#facc15' : '#0284c7');
    summitBeaconMat.emissiveIntensity = lit ? 2.6 : 0.45;
  }

  // --- ISLAND 5: SUNSET REEF (x = 112, z = 1184) — Captain Mara's Trivia + 3D Ring-Toss! ---
  const reefIsl = buildIslandBase(harborIslands[4], '#ec4899');
  // Bronze Tide-Bell Shrine & Captain Mara NPC
  reefIsl.add(new Mesh3D(geoBox(0.35, 3.2, 0.35), woodMat).setPos(-4.2, 2.3, 1.2));
  reefIsl.add(new Mesh3D(geoBox(0.35, 3.2, 0.35), woodMat).setPos(-1.6, 2.3, 1.2));
  reefIsl.add(new Mesh3D(geoBox(3.4, 0.32, 0.48), woodMat).setPos(-2.9, 3.9, 1.2));
  reefIsl.add(new Mesh3D(geoCone(0.52, 0.85, 10), boatBrassMat).setPos(-2.9, 3.2, 1.2));
  const maraNpc = makeCarExitDriver('#ec4899');
  maraNpc.root.visible = true;
  maraNpc.root.setPos(112 - 2.9, 0.88, 1184 + 2.4).setRot(0, Math.PI, 0);
  root.add(maraNpc.root);
  solidCylinders.push({ x: 112 - 2.9, z: 1184 + 2.4, r: 0.42, minY: 0, maxY: 2.5 });
  // 3D Driftwood Ring-Toss Posts on East side of Sunset Reef (world x = 119.5, z = 1181, 1184, 1187)
  [-3.0, 0, 3.0].forEach((rz) => {
    reefIsl.add(new Mesh3D(geoCylinder(0.28, 0.34, 0.16, 10), islandRockMat).setPos(7.5, 0.96, rz));
    reefIsl.add(new Mesh3D(geoCylinder(0.08, 0.09, 1.25, 8), boatBrassMat).setPos(7.5, 1.62, rz));
    solidCylinders.push({ x: 119.5, z: 1184 + rz, r: 0.34, minY: 0, maxY: 2.3 });
  });

  const islandChest = {
    lidPivot: chestLidPivot,
    opened: false,
    openAngle: 0
  };
  function setIslandChestOpen(open) {
    islandChest.opened = Boolean(open);
  }
  function setHarborBoatTransform(x, y, z, yaw, roll = 0) {
    harborBoat.setPos(x, y, z).setRot(0, yaw, roll);
  }
  function setCannonAim(yawOffset) {
    cannonBarrelPivot.rotation.y = yawOffset;
  }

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

  // Broad concrete downtown city ground slab (walkable East x: 7..135 AND Westside Promenade x: -86..-7, z: 1320..1900!)
  cityGroup.add(new Mesh3D(geoBox(132, 0.36, 580), sidewalkMat).setPos(73, -0.04, 1610));
  cityGroup.add(new Mesh3D(geoBox(82, 0.36, 580), sidewalkMat).setPos(-48, -0.04, 1610));

  // Nowhere Boulevard (x = 22), East Avenue (x = 76), Westside Avenue (x = -14.5) & Palisades Lane (x = -51)
  cityGroup.add(new Mesh3D(geoBox(14, 0.08, 560), roadVMat).setPos(22, 0.14, 1610));
  cityGroup.add(new Mesh3D(geoBox(14, 0.08, 560), roadVMat).setPos(76, 0.14, 1610));
  cityGroup.add(new Mesh3D(geoBox(10, 0.08, 560), roadVMat).setPos(-14.5, 0.14, 1610));
  cityGroup.add(new Mesh3D(geoBox(10, 0.08, 560), roadVMat).setPos(-51, 0.14, 1610));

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

  function addBuilding(x, z, w, h, d, mat, signSpec = null, doorSpec = null, doorSide = -1) {
    cityGroup.add(new Mesh3D(geoBox(w, h, d), mat).setPos(x, h * 0.5 + 0.14, z));
    cityGroup.add(new Mesh3D(geoBox(w * 0.72, 1.8, d * 0.72), ironMat).setPos(x, h + 1.0, z));
    if (h > 55) {
      cityGroup.add(new Mesh3D(geoCylinder(0.18, 0.45, 14, 6), steelSideMat).setPos(x, h + 8.5, z));
      cityGroup.add(new Mesh3D(geoSphere(0.45, 6, 6), createMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 3.0 })).setPos(x, h + 15.5, z));
    }
    const faceSign = doorSide < 0 ? -1 : 1;
    const faceX = x + faceSign * (w * 0.5 + 0.15);
    if (signSpec) {
      const sTex = createStorefrontSignTexture(signSpec.title, signSpec.sub, signSpec.bg, signSpec.accent);
      const sMat = createMaterial({ map: sTex, emissiveMap: sTex, emissive: '#ffffff', emissiveIntensity: 0.75, doubleSided: true });
      cityGroup.add(new Mesh3D(geoPlane(Math.min(w * 0.85, 10.6), 2.6), sMat).setPos(faceX, 4.4, z).setRot(0, faceSign < 0 ? -Math.PI / 2 : Math.PI / 2, 0));
      // Angled architectural storefront awning over the entrance
      const awningMat = createMaterial({ color: signSpec.bg, roughness: 0.65 });
      cityGroup.add(new Mesh3D(geoBox(1.8, 0.14, 5.6), awningMat).setPos(x + faceSign * (w * 0.5 + 0.85), 3.25, z).setRot(0, 0, -faceSign * 0.24));
      const pL = new PointLight3D(signSpec.accent, 8, 18).setPos(x + faceSign * (w * 0.5 + 2.0), 4.4, z);
      cityGroup.add(pL);
      lampLights.push({ light: pL, stationZ: z, baseIntensity: 8 });
    }
    // Illuminated walk-in ground-floor doorway on street-facing side!
    const doorX = x + faceSign * (w * 0.5 + 0.12);
    cityGroup.add(new Mesh3D(geoBox(0.35, 3.1, 2.8), doorFrameMat).setPos(doorX, 1.68, z));
    cityGroup.add(new Mesh3D(geoBox(0.14, 2.75, 2.2), doorGlowMat).setPos(doorX + faceSign * 0.12, 1.54, z));
    const entryInfo = doorSpec || { id: `lobby-${x}-${z}`, name: `Tower ${z} Lobby`, interiorId: 'bank' };
    buildingDoors.push({
      id: entryInfo.id,
      name: entryInfo.name,
      interiorId: entryInfo.interiorId,
      doorX: doorX + faceSign * 1.3,
      doorZ: z,
      returnX: doorX + faceSign * 2.35,
      returnZ: z,
      returnYaw: faceSign < 0 ? -Math.PI * 0.5 : Math.PI * 0.5
    });

    buildingColliders.push({ minX: x - w * 0.5 - 0.6, maxX: x + w * 0.5 + 0.6, minZ: z - d * 0.5 - 0.6, maxZ: z + d * 0.5 + 0.6, maxY: h + 0.15 });
  }

  // Iconic Enterable Downtown & Midtown Buildings along Nowhere Blvd (x = 48..49)
  addBuilding(48, 1412, 22, 26, 28, brickFacade,
    { title: 'APEX COFFEE', sub: 'ROASTERY · ESPRESSO BAR', bg: '#1c120d', accent: '#ffae34' },
    { id: 'door-coffee', name: 'Apex Coffee Roasters', interiorId: 'coffee' });
  addBuilding(48, 1546, 24, 38, 30, limeFacade,
    { title: 'NOWHERE BOOKS', sub: 'VINYL · PRESS · GALLERY', bg: '#0f172a', accent: '#38bdf8' },
    { id: 'door-books', name: 'Nowhere Books & Vinyl', interiorId: 'books' });
  addBuilding(48, 1588, 22, 46, 28, glassFacadeA,
    { title: 'MERIDIAN GRAND HOTEL', sub: 'SUITES · ELEVATOR ROOFTOP POOL', bg: '#1a1410', accent: '#f59e0b' },
    { id: 'door-meridian', name: 'Meridian Grand Hotel', interiorId: 'hotel-lobby' });
  addBuilding(49, 1660, 26, 64, 34, glassFacadeA,
    { title: 'METRO BANK TOWER', sub: 'VAULT · TRADING ELEVATOR', bg: '#0b1324', accent: '#60a5fa' },
    { id: 'door-bank', name: 'Metro Bank Tower', interiorId: 'bank' });
  addBuilding(49, 1712, 24, 52, 32, limeFacade,
    { title: 'VERITAS LOFTS', sub: 'PENTHOUSES · ROOF CONSERVATORY', bg: '#10211c', accent: '#34d399' },
    { id: 'door-veritas', name: 'Veritas Penthouse Lofts', interiorId: 'apt-lobby' });
  addBuilding(49, 1762, 26, 88, 34, glassFacadeA,
    { title: 'TRANSIT HQ', sub: 'OPERATIONS · 30F OBSERVATORY', bg: '#09111f', accent: '#a855f7' },
    { id: 'door-hq', name: 'Transit HQ Operations', interiorId: 'hq' });
  addBuilding(49, 1842, 24, 58, 36, glassFacadeA,
    { title: 'NOWHERE STYLE', sub: 'BOUTIQUE · CUSTOM OUTFITS', bg: '#210b19', accent: '#f472b6' },
    { id: 'door-boutique', name: 'Nowhere Style Boutique', interiorId: 'boutique' });

  // Outer East Skyline Row (across East Avenue, x = 104) — EVERY BUILDING BESPOKE & ENTERABLE!
  const jailStoneMat = createMaterial({ map: createJailBlockTexture(3, 4), roughness: 0.88, bumpScale: 0.62 });
  addBuilding(104, 1365, 28, 28, 40, jailStoneMat,
    { title: 'NOWHERE COUNTY JAIL', sub: 'DEPT OF CORRECTIONS · CELLBLOCK A', bg: '#16141a', accent: '#ef4444' },
    { id: 'door-jail', name: 'Nowhere County Jail', interiorId: 'jail' });
  [
    [1415, 74, glassFacadeA, 'One Nowhere Grand Hotel', 'hotel-lobby', { title: 'ONE NOWHERE HOTEL', sub: '24F ROOFTOP SKYBAR · ELEVATOR', bg: '#1b140d', accent: '#f59e0b' }],
    [1475, 62, brickFacade, 'Eastside 24H Chrome Diner', 'diner', { title: 'EASTSIDE 24H DINER', sub: 'SHAKES · PANCAKES · JUKEBOX', bg: '#260b12', accent: '#fb7185' }],
    [1535, 84, glassFacadeA, 'Skyline Grand Cinema', 'cinema', { title: 'SKYLINE GRAND CINEMA', sub: 'WIDESCREEN · POPCORN LOUNGE', bg: '#180c24', accent: '#c084fc' }],
    [1595, 54, limeFacade, 'Parkside Modern Art Museum', 'museum', { title: 'PARKSIDE ART MUSEUM', sub: 'SCULPTURE & GALLERY · OPEN', bg: '#121826', accent: '#38bdf8' }],
    [1665, 92, glassFacadeA, 'Apex Financial Tower', 'bank', { title: 'APEX FINANCIAL TOWER', sub: 'BULLION VAULT · 40F TRADING', bg: '#0b1426', accent: '#60a5fa' }],
    [1730, 70, glassFacadeA, 'Midtown Spa & Lap Pool', 'gym', { title: 'MIDTOWN SPA & POOL', sub: 'HEATED POOL · GYM · SAUNA', bg: '#0b2229', accent: '#2dd4bf' }],
    [1795, 86, glassFacadeA, 'Northgate Sound Studio', 'studio', { title: 'NORTHGATE STUDIO', sub: 'RECORDING · SYNTHS · ON AIR', bg: '#1f1021', accent: '#f472b6' }],
    [1855, 58, limeFacade, 'Summit View Apartments', 'apt-lobby', { title: 'SUMMIT VIEW LOFTS', sub: 'GAMER LOFTS · SKY GARDEN', bg: '#0f201a', accent: '#34d399' }]
  ].forEach(([bz, bh, mat, bName, bInt, sSpec]) => addBuilding(104, bz, 28, bh, 42, mat, sSpec, { id: `east-${bz}`, name: bName, interiorId: bInt }));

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
    buildingColliders.push({ minX: courtX - courtW * 0.5 - 0.5, maxX: courtX + courtW * 0.5 + 0.5, minZ: fz - 0.25, maxZ: fz + 0.25, maxY: 3.4 });
  });
  // West & East fences with open center gate (z ∈ [1365, 1371])
  [-1, 1].forEach((side) => {
    const fx = courtX + side * (courtW * 0.5 + 0.3);
    [-9.5, 9.5].forEach((segOff) => {
      const sz = courtZ + segOff;
      cityGroup.add(new Mesh3D(geoBox(0.08, 3.2, 13.0), fenceMeshMat).setPos(fx, 1.78, sz));
      cityGroup.add(new Mesh3D(geoBox(0.08, 0.08, 13.0), ironMat).setPos(fx, 3.38, sz));
      buildingColliders.push({ minX: fx - 0.25, maxX: fx + 0.25, minZ: sz - 6.5, maxZ: sz + 6.5, maxY: 3.4 });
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

  // West Skyline across the rail tracks (x = -34 & -68) — NOW 100% WALKABLE & ENTERABLE with East-facing Storefronts!
  [
    [-34, 1380, 44, limeFacade, 'Westside Lanes Bowling', 'bowling', { title: 'WESTSIDE LANES', sub: 'BOWLING · BILLIARDS · OPEN', bg: '#1d1026', accent: '#f59e0b' }],
    [-34, 1445, 66, glassFacadeA, 'Boulevard Grand Hotel', 'hotel-lobby', { title: 'BOULEVARD GRAND', sub: 'LUXURY HOTEL · 24F POOL', bg: '#1c140e', accent: '#ffae34' }],
    [-34, 1515, 52, brickFacade, 'Railside 24H Diner', 'diner', { title: 'RAILSIDE 24H DINER', sub: 'CLASSIC BOOTH · JUKEBOX', bg: '#260b12', accent: '#fb7185' }],
    [-34, 1590, 78, glassFacadeA, 'Palisades Sound Lab', 'studio', { title: 'PALISADES SOUND LAB', sub: 'MIXING DESK · VOCAL BOOTH', bg: '#190f24', accent: '#a855f7' }],
    [-34, 1670, 62, limeFacade, 'Westside Modern Museum', 'museum', { title: 'WESTSIDE MUSEUM', sub: 'CONTEMPORARY ART & LIGHT', bg: '#0f172a', accent: '#38bdf8' }],
    [-34, 1745, 86, glassFacadeA, 'Hudson View Residences', 'apt-lobby', { title: 'HUDSON RESIDENCES', sub: 'ELEVATOR · SKY GARDEN', bg: '#0e201a', accent: '#34d399' }],
    [-34, 1825, 58, glassFacadeA, 'Midtown Grand Cinema', 'cinema', { title: 'MIDTOWN CINEMA', sub: 'REEL LOUNGE · POPCORN', bg: '#190d26', accent: '#c084fc' }],
    [-68, 1420, 82, glassFacadeA, 'Ironworks Athletic Club', 'gym', { title: 'IRONWORKS CLUB', sub: 'INDOOR LAP POOL · SAUNA', bg: '#0b2229', accent: '#2dd4bf' }],
    [-68, 1560, 96, glassFacadeA, 'Reserve Bullion Tower', 'bank', { title: 'RESERVE TOWER', sub: 'GOLD VAULT · 40F BOARDROOM', bg: '#0b1426', accent: '#60a5fa' }],
    [-68, 1710, 90, glassFacadeA, 'Velvet Underground Club', 'club', { title: 'VELVET UNDERGROUND', sub: 'NIGHTCLUB · LIVE DJ DECK', bg: '#1f0b24', accent: '#ec4899' }]
  ].forEach(([bx, bz, bh, mat, bName, bInt, sSpec]) => {
    addBuilding(bx, bz, 26, bh, 42, mat, sSpec, { id: `west-${bx}-${bz}`, name: bName, interiorId: bInt }, 1);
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
    const bodyPivot = new Node3D();
    car.add(bodyPivot);
    const paintMat = createMaterial({
      map: createCarPaintTexture(color, isTaxi, neonHex),
      roughness: 0.14,
      metalness: 0.72,
      bumpScale: 0.12
    });
    const hazardMat = createMaterial({ color: '#f59e0b', emissive: '#f59e0b', emissiveIntensity: 0.0, roughness: 0.25 });
    const brakeMat = createMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.9, roughness: 0.22 });
    const steamMat = createMaterial({ color: '#e2e8f0', emissive: '#cbd5e1', emissiveIntensity: 0.25, roughness: 0.95, opacity: 0.62 });

    // 1. Deep Grounded Ambient-Occlusion Shadow + Projected Road Headlight Cone!
    car.add(new Mesh3D(geoPlane(2.72, 5.35), shadowMat).setPos(0, 0.21, 0).setRot(-Math.PI / 2, 0, 0));
    car.add(new Mesh3D(geoPlane(2.8, 5.2), headPoolMat).setPos(0, 0.22, 4.65).setRot(-Math.PI / 2, 0, 0));

    // 2. Sculpted Lower Aerodynamic Chassis, Rocker Panels & Bumpers (mounted on bodyPivot for realistic brake pitch & turn roll!)
    bodyPivot.add(new Mesh3D(geoBox(1.94, 0.22, 4.58), bumperMat).setPos(0, 0.44, 0));
    bodyPivot.add(new Mesh3D(geoBox(1.96, 0.56, 4.46), paintMat).setPos(0, 0.80, 0));
    // Sculpted Hood Deck (Front) & Rear Trunk / Hatch
    bodyPivot.add(new Mesh3D(geoBox(1.86, 0.14, 1.38), paintMat).setPos(0, 1.10, 1.46).setRot(0.06, 0, 0));
    if (!isSuv) {
      bodyPivot.add(new Mesh3D(geoBox(1.86, 0.12, 0.95), paintMat).setPos(0, 1.11, -1.68).setRot(-0.04, 0, 0));
    }

    // Articulated Driver-Side Door (hinged at front pillar x = 0.98, z = 0.72 so it swings outward realistically!)
    const driverDoorPivot = new Node3D().setPos(0.98, 0.80, 0.72);
    driverDoorPivot.add(new Mesh3D(geoBox(0.08, 0.54, 1.06), paintMat).setPos(0.01, 0, -0.53));
    driverDoorPivot.add(new Mesh3D(geoBox(0.06, 0.34, 0.86), carGlassMat).setPos(0.0, 0.40, -0.53));
    driverDoorPivot.add(new Mesh3D(geoBox(0.04, 0.05, 0.16), chromeTrimMat).setPos(0.06, 0.14, -0.84));
    bodyPivot.add(driverDoorPivot);

    // 3. Tapered Greenhouse Cabin, Sloped Windshield, Rear Glass, Roof & Side Mirrors
    const cabLen = isSuv ? 2.75 : 2.18;
    const cabZ = isSuv ? -0.45 : -0.18;
    const cabH = isSuv ? 0.68 : 0.56;
    const cabY = 1.08 + cabH * 0.5;
    bodyPivot.add(new Mesh3D(geoBox(1.66, cabH, cabLen), carGlassMat).setPos(0, cabY, cabZ));
    // Painted Roof Cap & Chrome Side Window Beltline Trim
    bodyPivot.add(new Mesh3D(geoBox(1.62, 0.08, cabLen - 0.18), paintMat).setPos(0, cabY + cabH * 0.5 + 0.02, cabZ));
    // Sloped Laminated Front Windshield & Rear Glass Panels
    bodyPivot.add(new Mesh3D(geoBox(1.62, 0.68, 0.07), carGlassMat).setPos(0, cabY - 0.02, cabZ + cabLen * 0.5 + 0.14).setRot(-0.46, 0, 0));
    if (!isSuv) {
      bodyPivot.add(new Mesh3D(geoBox(1.60, 0.64, 0.07), carGlassMat).setPos(0, cabY - 0.02, cabZ - cabLen * 0.5 - 0.14).setRot(0.46, 0, 0));
    }
    // Side-View Wing Mirrors
    [-1.04, 1.04].forEach((mx) => {
      bodyPivot.add(new Mesh3D(geoBox(0.18, 0.11, 0.16), paintMat).setPos(mx, 1.14, 0.68));
    });

    // NYC Yellow Cab Illuminated Roof Medallion Light Box!
    if (isTaxi) {
      bodyPivot.add(new Mesh3D(geoBox(0.68, 0.20, 0.24), taxiSignMat).setPos(0, cabY + cabH * 0.5 + 0.15, 0.05));
    }
    if (neonMat) {
      bodyPivot.add(new Mesh3D(geoBox(1.78, 0.07, 4.1), neonMat).setPos(0, 0.30, 0));
    }

    // 4. Detailed Front Fascia (Textured Chrome Grille + License Plate + Dual LED Headlights + Blinking Amber Hazards)
    bodyPivot.add(new Mesh3D(geoPlane(1.18, 0.44), carGrilleMat).setPos(0, 0.72, 2.25));
    [-0.68, 0.68].forEach((hx) => {
      bodyPivot.add(new Mesh3D(geoBox(0.36, 0.15, 0.09), headMat).setPos(hx, 0.84, 2.22));
      bodyPivot.add(new Mesh3D(geoBox(0.16, 0.12, 0.10), hazardMat).setPos(hx + Math.sign(hx) * 0.22, 0.82, 2.19));
    });

    // 5. Detailed Rear Fascia (Dynamic Ruby LED Brake Bar + Rear Amber Hazards + License Plate + Twin Chrome Exhausts)
    bodyPivot.add(new Mesh3D(geoBox(1.76, 0.14, 0.09), brakeMat).setPos(0, 0.86, -2.23));
    [-0.86, 0.86].forEach((hx) => {
      bodyPivot.add(new Mesh3D(geoBox(0.16, 0.12, 0.10), hazardMat).setPos(hx, 0.86, -2.24));
    });
    bodyPivot.add(new Mesh3D(geoBox(0.46, 0.22, 0.05), chromeTrimMat).setPos(0, 0.62, -2.24));
    [-0.56, 0.56].forEach((ex) => {
      bodyPivot.add(new Mesh3D(geoCylinder(0.055, 0.055, 0.18, 8), chromeTrimMat).setPos(ex, 0.38, -2.28).setRot(Math.PI * 0.5, 0, 0));
    });

    // Accident Hood Steam Plume (hidden until fender-bender!)
    const accidentSmoke = new Node3D().setPos(0, 1.24, 1.65);
    accidentSmoke.visible = false;
    const smokePuffs = [];
    for (let s = 0; s < 4; s++) {
      const puff = new Mesh3D(geoSphere(0.18 + s * 0.05, 8, 6), steamMat).setPos((s % 2 ? 0.12 : -0.12), s * 0.28, (s - 1.5) * 0.12);
      accidentSmoke.add(puff);
      smokePuffs.push(puff);
    }
    bodyPivot.add(accidentSmoke);

    // 6. Four Spinning Multi-Part Wheels with Front Steering Pivots!
    const wheels = [];
    const frontSteerPivots = [];
    const tireGeo = geoCylinder(0.35, 0.35, 0.24, 14);
    const rimGeo = geoCylinder(0.31, 0.31, 0.26, 14);
    [-0.95, 0.95].forEach((wx) => {
      [-1.38, 1.38].forEach((wz) => {
        const steerNode = new Node3D().setPos(wx, 0.50, wz);
        const wNode = new Node3D();
        wNode.add(new Mesh3D(tireGeo, wheelTireMat).setRot(0, 0, Math.PI * 0.5));
        wNode.add(new Mesh3D(rimGeo, alloyRimMat).setRot(0, 0, Math.PI * 0.5));
        steerNode.add(wNode);
        car.add(steerNode);
        wheels.push(wNode);
        if (wz > 0) frontSteerPivots.push(steerNode);
      });
    });

    return { node: car, bodyPivot, driverDoorPivot, wheels, frontSteerPivots, hazardMat, brakeMat, accidentSmoke, smokePuffs };
  }

  // 10 Realistic Live Moving 3D AI City Cars cruising up & down Nowhere Boulevard & East Avenue — STOPPABLE & RIDEABLE!
  const DOWNTOWN_DRIVERS = [
    { name: 'Sal "Speedy" Moretti', initials: 'SM', role: 'Yellow Cab #402 · 28 Years on Nowhere Blvd', accent: '#facc15', lines: ['Hop in, pal! Best view of the Nowhere Transportation 2066A is right here from the front passenger seat.', 'Been driving Nowhere Boulevard since Apex Coffee was just a roaster cart. Where we cruisin’ today?', 'Watch the crosswalks at Downtown Central—people jump straight off the platform onto the avenue!'] },
    { name: 'Tessa Lindholm', initials: 'TL', role: 'Street Photographer · Crimson Coupe', accent: '#ef4444', lines: ['Just chasing that golden twilight reflection off Metro Bank Tower. Need a lift up the boulevard?', 'I always keep my camera on the dash—Midtown Plaza neon hits different right around dusk.', 'Funny thing: I met Uma over at Dream Alley yesterday and took forty shots of Gort in the yuzu bath!'] },
    { name: 'Ray Brooks', initials: 'RB', role: 'Devon’s Cousin · Blue City SUV', accent: '#3b82f6', lines: ['Heading past Nowhere Park Court to see if Devon is still undefeated in pickup! Want to ride along?', 'My SUV has the smoothest suspension on East Avenue—just watch out when I hit the express lane.', 'If you ever get bored downtown, take the elevator up to the 5th-floor rooftop pool at Meridian Grand!'] },
    { name: 'Clara Sterling', initials: 'CS', role: 'Financial Analyst · Pearl Sedan', accent: '#e2e8f0', lines: ['Just wrapped a wild session on the Metro Bank trading floor—Nowhere Transportation stock is up 14%!', 'Want a ride? I can cruise you past the Central Fountain and Midtown Plaza while we talk markets.', 'Pro tip: step into Metro Bank Tower and ride the elevator to Floor 04 to trade live stocks yourself!'] },
    { name: 'Mateo Cruz', initials: 'MC', role: 'Sound Engineer · Midnight SUV', accent: '#a855f7', lines: ['Testing my new bass mix on the car speakers before my session at Northgate Sound Studio! Hop in!', 'Nothing beats cruising past Skyline Cinema with the windows cracked and the city lights rolling by.', 'Swing by Northgate Sound Studio if you want to play our live 8-pad beat & synth desk!'] },
    { name: 'Hannah Cho', initials: 'HC', role: 'Botanist · Emerald Sedan', accent: '#10b981', lines: ['Delivering fresh citrus saplings to the Veritas Lofts rooftop conservatory! Need a ride?', 'Did you know you can ride the elevator all the way up to Floor 05 in Veritas Lofts to feed the koi fish?', 'This avenue feels so alive when the twilight lamps flicker on.'] },
    { name: 'Vinny "Nightshift" Park', initials: 'VP', role: 'Yellow Cab #819 · Downtown Express', accent: '#facc15', lines: ['Flagged me down just in time! Climb in and take in the skyline from the passenger seat.', 'I know every shortcut from Nowhere County Jail to Midtown Plaza—though I hope you stay out of Cell A!', 'Eastside 24H Diner serves the tallest stack of buttermilk pancakes in the whole city.'] },
    { name: 'Owen Gallagher', initials: 'OG', role: 'Structural Architect · Slate SUV', accent: '#64748b', lines: ['Checking the glass skybridges up near Midtown Plaza. Hop in for a quick architectural tour!', 'Every single tower on this boulevard has a working 5-floor elevator now—even the Westside row!', 'Wait till you drive 2066A north through the 360-meter Mountain Tunnel into Northstar City.'] },
    { name: 'Priya’s Sister Ananya', initials: 'AN', role: 'Lighting Designer · Violet Coupe', accent: '#c084fc', lines: ['Heading to check on my sister Priya by the Central Fountain! Want to ride along?', 'I programmed half the twilight facade lights along Nowhere Boulevard—looks pretty sharp from inside the car, right?', 'Try catching a movie reel at Skyline Grand Cinema or rolling a strike at Westside Lanes!'] },
    { name: 'Darius Vance', initials: 'DV', role: 'Transit Historian · Pearl SUV', accent: '#38bdf8', lines: ['Cruising parallel to Nowhere Transportation 2066A! Hop in and race the light rail down the avenue.', 'That brick clocktower back at Amber Crossing has been ticking since 1904—you can even ride its lift to the Great Bell!', 'Nothing like a sunset cruise through Nowhere City.'] }
  ];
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

  function makeCarExitDriver(accentHex) {
    const g = new Node3D();
    g.visible = false;
    const jMat = createMaterial({ color: accentHex || '#38bdf8', roughness: 0.72 });
    const pMat = createMaterial({ color: '#1e293b', roughness: 0.8 });
    const shoeMat = createMaterial({ color: '#18181b', roughness: 0.7 });
    const sMat = createMaterial({ color: '#d8a684', roughness: 0.62 });
    const hMat = createMaterial({ color: '#1f1916', roughness: 0.85 });
    const cardMat = createMaterial({ color: '#f8fafc', emissive: '#e2e8f0', emissiveIntensity: 0.22, roughness: 0.45 });

    // Torso
    g.add(new Mesh3D(geoBox(0.36, 0.54, 0.20), jMat).setPos(0, 1.12, 0));
    // Articulated Legs
    const leftLeg = new Node3D().setPos(-0.09, 0.84, 0);
    leftLeg.add(new Mesh3D(geoBox(0.13, 0.62, 0.14), pMat).setPos(0, -0.31, 0));
    leftLeg.add(new Mesh3D(geoBox(0.14, 0.10, 0.22), shoeMat).setPos(0, -0.62, 0.04));
    g.add(leftLeg);

    const rightLeg = new Node3D().setPos(0.09, 0.84, 0);
    rightLeg.add(new Mesh3D(geoBox(0.13, 0.62, 0.14), pMat).setPos(0, -0.31, 0));
    rightLeg.add(new Mesh3D(geoBox(0.14, 0.10, 0.22), shoeMat).setPos(0, -0.62, 0.04));
    g.add(rightLeg);

    // Articulated Arms + Holdable Insurance/License Card
    const leftArm = new Node3D().setPos(-0.23, 1.32, 0);
    leftArm.add(new Mesh3D(geoBox(0.11, 0.48, 0.11), jMat).setPos(0, -0.22, 0));
    leftArm.add(new Mesh3D(geoSphere(0.055, 8, 6), sMat).setPos(0, -0.47, 0));
    g.add(leftArm);

    const rightArm = new Node3D().setPos(0.23, 1.32, 0);
    rightArm.add(new Mesh3D(geoBox(0.11, 0.48, 0.11), jMat).setPos(0, -0.22, 0));
    rightArm.add(new Mesh3D(geoSphere(0.055, 8, 6), sMat).setPos(0, -0.47, 0));
    const infoCard = new Mesh3D(geoBox(0.16, 0.20, 0.02), cardMat).setPos(0, -0.48, 0.11);
    infoCard.visible = false;
    rightArm.add(infoCard);
    g.add(rightArm);

    // Articulated Head
    const head = new Node3D().setPos(0, 1.54, 0);
    head.add(new Mesh3D(geoSphere(0.125, 10, 8), sMat));
    head.add(new Mesh3D(geoSphere(0.132, 8, 8), hMat).setPos(0, 0.04, -0.02));
    g.add(head);

    return { root: g, leftLeg, rightLeg, leftArm, rightArm, head, infoCard };
  }

  for (let i = 0; i < downtownCarSpecs.length; i++) {
    const laneIdx = i % 4;
    const laneX = laneIdx === 0 ? 18.6 : (laneIdx === 1 ? 25.4 : (laneIdx === 2 ? 72.6 : 79.4));
    const altLaneX = laneIdx === 0 ? 25.4 : (laneIdx === 1 ? 18.6 : (laneIdx === 2 ? 79.4 : 72.6));
    const dir = laneIdx % 2 === 0 ? 1 : -1;
    const speed = 9.5 + (i % 4) * 2.8;
    const built = buildRealisticCar(downtownCarSpecs[i]);
    const drv = DOWNTOWN_DRIVERS[i % DOWNTOWN_DRIVERS.length];
    const exitDriver = makeCarExitDriver(drv.accent);
    cityGroup.add(exitDriver.root);
    const startZ = 1350 + i * 52;
    built.node.setPos(laneX, 0, startZ).setRot(0, dir > 0 ? 0 : Math.PI, 0);
    cityGroup.add(built.node);
    trafficCars.push({
      id: `dt-car-${i}`,
      node: built.node,
      bodyPivot: built.bodyPivot,
      driverDoorPivot: built.driverDoorPivot,
      wheels: built.wheels,
      frontSteerPivots: built.frontSteerPivots,
      hazardMat: built.hazardMat,
      brakeMat: built.brakeMat,
      accidentSmoke: built.accidentSmoke,
      smokePuffs: built.smokePuffs,
      exitDriver,
      x: laneX,
      laneX,
      altLaneX,
      z: startZ,
      dir,
      yaw: dir > 0 ? 0 : Math.PI,
      phase: 'drive', // 'drive' | 'halt' | 'turning' | 'accident'
      phaseTimer: 0,
      turnStartX: laneX,
      turnTargetX: altLaneX,
      turnBaseZ: startZ,
      turnStartYaw: dir > 0 ? 0 : Math.PI,
      justHaltedAtEnd: false,
      accidentPartner: null,
      accidentSpot: null,
      accidentRole: 0,
      accidentMediated: false,
      accidentCooldown: 0,
      accidentJustStarted: false,
      doorOpenAmt: 0,
      steerAngle: 0,
      pitchAmt: 0,
      rollAmt: 0,
      joltTimer: 0,
      speed,
      curSpeed: speed,
      minZ: 1335,
      maxZ: 1885,
      city: 'Nowhere City',
      bodyColor: downtownCarSpecs[i].color,
      neonHex: '#f59e0b',
      carLabel: downtownCarSpecs[i].isTaxi ? 'Yellow Cab' : (downtownCarSpecs[i].isSuv ? 'City SUV' : 'City Sedan'),
      driver: drv,
      stopped: false,
      stopTimer: 0,
      playerRiding: false,
      dialogueIdx: 0
    });
  }

  // Hyper-Accurate 3D Inside-the-Car Interior Cockpit Rig (US LHD: Driver on Left +X, Passenger Camera on Right -X!)
  // Includes painted hood & wing mirrors visible outside, sculpted leather dash, glowing speedometer/RPM cluster,
  // live GPS infotainment screen, AC vents, glovebox, gear shifter, cupholders + coffee cup, 12-segment steering wheel,
  // articulated driver gripping the wheel, inner door panels, A/B pillars, sun visors, rear-view mirror, seats & dome light!
  const carCabinRig = new Node3D();
  carCabinRig.visible = false;
  const carGaugeTex = createCarGaugeClusterTexture();
  const carNavTex = createCarInfotainmentTexture();

  const cabHoodMat = createMaterial({ color: '#1e3a5f', roughness: 0.20, metalness: 0.65, doubleSided: true });
  const cabDashMat = createMaterial({ color: '#14171f', roughness: 0.58, metalness: 0.14, doubleSided: true });
  const cabLeatherMat = createMaterial({ color: '#1c191e', roughness: 0.68, metalness: 0.08, doubleSided: true });
  const cabStitchMat = createMaterial({ color: '#2b2630', roughness: 0.62, doubleSided: true });
  const cabHeadlinerMat = createMaterial({ color: '#252932', roughness: 0.85, doubleSided: true });
  const cabCarpetMat = createMaterial({ color: '#0f1218', roughness: 0.94, doubleSided: true });
  const cabChromeMat = createMaterial({ color: '#cbd5e1', roughness: 0.18, metalness: 0.88, doubleSided: true });
  const cabVentMat = createMaterial({ color: '#0b0e14', roughness: 0.45, metalness: 0.4 });
  const cabAmbientMat = createMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.8 });
  const cabGaugeMat = createMaterial({ map: carGaugeTex, emissive: '#ffffff', emissiveIntensity: 0.92, roughness: 0.2 });
  const cabNavMat = createMaterial({ map: carNavTex, emissive: '#ffffff', emissiveIntensity: 0.95, roughness: 0.18 });
  const cabDriverJacketMat = createMaterial({ color: '#1e293b', roughness: 0.72 });
  const cabDriverSkinMat = createMaterial({ color: '#d8a684', roughness: 0.62 });
  const cabDriverHairMat = createMaterial({ color: '#1f1916', roughness: 0.84 });
  const cabMirrorGlassMat = createMaterial({ color: '#8fa4bc', roughness: 0.08, metalness: 0.92 });
  const cabWindshieldMat = createMaterial({ color: '#8ab4d8', transparent: true, opacity: 0.09, roughness: 0.06, metalness: 0.2, doubleSided: true, depthWrite: false });

  // 1. Exterior Painted Car Hood, Front Fender Shoulders & Wing Mirrors (visible straight out the windshield!)
  carCabinRig.add(new Mesh3D(geoBox(1.76, 0.12, 1.38), cabHoodMat).setPos(0, 0.86, 1.62).setRot(0.06, 0, 0));
  carCabinRig.add(new Mesh3D(geoBox(0.24, 0.18, 1.32), cabHoodMat).setPos(0.84, 0.89, 1.56).setRot(0.05, 0, 0));
  carCabinRig.add(new Mesh3D(geoBox(0.24, 0.18, 1.32), cabHoodMat).setPos(-0.84, 0.89, 1.56).setRot(0.05, 0, 0));
  // Windshield wipers resting at base of glass
  carCabinRig.add(new Mesh3D(geoBox(0.56, 0.025, 0.03), cabVentMat).setPos(0.32, 0.95, 1.04).setRot(0, 0.12, 0));
  carCabinRig.add(new Mesh3D(geoBox(0.52, 0.025, 0.03), cabVentMat).setPos(-0.28, 0.95, 1.02).setRot(0, 0.12, 0));
  // Exterior Left & Right Side-View Wing Mirrors
  [1, -1].forEach((s) => {
    carCabinRig.add(new Mesh3D(geoBox(0.16, 0.05, 0.06), cabDashMat).setPos(s * 0.96, 1.01, 0.62));
    carCabinRig.add(new Mesh3D(geoBox(0.22, 0.13, 0.10), cabHoodMat).setPos(s * 1.08, 1.05, 0.62));
    carCabinRig.add(new Mesh3D(geoBox(0.18, 0.10, 0.02), cabMirrorGlassMat).setPos(s * 1.08, 1.05, 0.565));
  });

  // 2. Floor Pan & Footwells
  carCabinRig.add(new Mesh3D(geoBox(1.80, 0.08, 2.30), cabCarpetMat).setPos(0, 0.28, -0.05));

  // 3. Sculpted Multi-Tier Leather Dashboard, Gauge Binnacle, Infotainment & Glovebox
  carCabinRig.add(new Mesh3D(geoBox(1.78, 0.34, 0.58), cabDashMat).setPos(0, 0.82, 0.78));
  carCabinRig.add(new Mesh3D(geoBox(1.78, 0.06, 0.56), cabLeatherMat).setPos(0, 0.99, 0.78)); // Stitched top pad
  // Glowing ambient LED accent strip across the dashboard
  carCabinRig.add(new Mesh3D(geoBox(1.72, 0.018, 0.02), cabAmbientMat).setPos(0, 0.935, 0.49));
  // Driver's Recessed Instrument Cluster Hood (+X = Left side!) + High-Res Gauge Texture
  carCabinRig.add(new Mesh3D(geoBox(0.54, 0.24, 0.24), cabDashMat).setPos(0.44, 1.05, 0.64));
  carCabinRig.add(new Mesh3D(geoPlane(0.46, 0.17), cabGaugeMat).setPos(0.44, 1.045, 0.515).setRot(-0.14, Math.PI, 0));
  // Center Floating Infotainment / Live GPS Navigation Screen
  carCabinRig.add(new Mesh3D(geoBox(0.38, 0.23, 0.04), cabDashMat).setPos(0, 1.04, 0.54).setRot(-0.12, 0, 0));
  carCabinRig.add(new Mesh3D(geoPlane(0.35, 0.20), cabNavMat).setPos(0, 1.04, 0.516).setRot(-0.12, Math.PI, 0));
  // 4 Slatted Chrome-Trimmed AC Air Vents across the dashboard
  [0.74, 0.14, -0.14, -0.74].forEach((vx) => {
    carCabinRig.add(new Mesh3D(geoBox(0.16, 0.075, 0.03), cabChromeMat).setPos(vx, 0.88, 0.495));
    carCabinRig.add(new Mesh3D(geoBox(0.14, 0.055, 0.035), cabVentMat).setPos(vx, 0.88, 0.492));
  });
  // Passenger Glovebox with Chrome Latch (directly in front of your seat on the right, x = -0.44)
  carCabinRig.add(new Mesh3D(geoBox(0.58, 0.24, 0.04), cabStitchMat).setPos(-0.46, 0.72, 0.485));
  carCabinRig.add(new Mesh3D(geoBox(0.12, 0.025, 0.025), cabChromeMat).setPos(-0.34, 0.79, 0.465));

  // 4. Center Console, Climate Knobs, Automatic Gear Shifter & Coffee Cup in Cupholder!
  carCabinRig.add(new Mesh3D(geoBox(0.32, 0.34, 1.48), cabDashMat).setPos(0, 0.56, -0.02));
  carCabinRig.add(new Mesh3D(geoBox(0.28, 0.03, 0.76), cabChromeMat).setPos(0, 0.735, 0.22));
  // Automatic PRNDL Gear Shifter
  carCabinRig.add(new Mesh3D(geoCylinder(0.055, 0.075, 0.07, 10), cabLeatherMat).setPos(0, 0.77, 0.28));
  carCabinRig.add(new Mesh3D(geoCylinder(0.014, 0.014, 0.14, 8), cabChromeMat).setPos(0, 0.84, 0.28).setRot(-0.12, 0, 0));
  carCabinRig.add(new Mesh3D(geoBox(0.075, 0.055, 0.055), cabLeatherMat).setPos(0, 0.91, 0.27));
  // Cupholders + Takeaway Coffee Cup right beside you!
  carCabinRig.add(new Mesh3D(geoCylinder(0.048, 0.048, 0.03, 12), cabVentMat).setPos(-0.07, 0.74, 0.04));
  carCabinRig.add(new Mesh3D(geoCylinder(0.048, 0.048, 0.03, 12), cabVentMat).setPos(0.07, 0.74, 0.04));
  carCabinRig.add(new Mesh3D(geoCylinder(0.042, 0.032, 0.13, 12), createMaterial({ color: '#e2e8f0', roughness: 0.55 })).setPos(-0.07, 0.80, 0.04));
  carCabinRig.add(new Mesh3D(geoCylinder(0.044, 0.044, 0.022, 12), createMaterial({ color: '#18181b', roughness: 0.4 })).setPos(-0.07, 0.87, 0.04));
  // Padded Center Armrest Lid
  carCabinRig.add(new Mesh3D(geoBox(0.30, 0.08, 0.56), cabLeatherMat).setPos(0, 0.77, -0.34));

  // 5. Detailed 12-Segment Sculpted Steering Wheel & Column (Left / Driver's side, x = +0.44!)
  const wheelGroup = new Node3D().setPos(0.44, 0.99, 0.34).setRot(-0.34, 0, 0);
  const rimR = 0.185;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const seg = new Mesh3D(geoBox(0.105, 0.032, 0.032), cabLeatherMat)
      .setPos(Math.cos(a) * rimR, Math.sin(a) * rimR, 0)
      .setRot(0, 0, a + Math.PI * 0.5);
    wheelGroup.add(seg);
  }
  // 3 Brushed Aluminum Spokes + Center Airbag Horn Pad
  wheelGroup.add(new Mesh3D(geoBox(0.34, 0.038, 0.024), cabChromeMat).setPos(0, 0, -0.005));
  wheelGroup.add(new Mesh3D(geoBox(0.042, 0.17, 0.024), cabChromeMat).setPos(0, -0.09, -0.005));
  wheelGroup.add(new Mesh3D(geoCylinder(0.068, 0.072, 0.042, 14), cabDashMat).setPos(0, 0, -0.01).setRot(Math.PI * 0.5, 0, 0));
  wheelGroup.add(new Mesh3D(geoCylinder(0.022, 0.022, 0.048, 12), cabChromeMat).setPos(0, 0, -0.012).setRot(Math.PI * 0.5, 0, 0));
  carCabinRig.add(wheelGroup);
  // Steering column & turn-signal/wiper stalks
  carCabinRig.add(new Mesh3D(geoCylinder(0.045, 0.055, 0.24, 10), cabDashMat).setPos(0.44, 0.95, 0.46).setRot(Math.PI * 0.42, 0, 0));
  carCabinRig.add(new Mesh3D(geoBox(0.24, 0.02, 0.02), cabDashMat).setPos(0.44, 0.99, 0.44));

  // 6. Articulated Seated 3D Driver Beside You (Left Seat, x = +0.44, gripping the steering wheel!)
  carCabinRig.add(new Mesh3D(geoBox(0.40, 0.48, 0.22), cabDriverJacketMat).setPos(0.44, 0.94, -0.14).setRot(-0.14, 0, 0));
  carCabinRig.add(new Mesh3D(geoCylinder(0.06, 0.07, 0.11, 10), cabDriverSkinMat).setPos(0.44, 1.22, -0.12));
  carCabinRig.add(new Mesh3D(geoSphere(0.115, 14, 12), cabDriverSkinMat).setPos(0.44, 1.33, -0.10));
  carCabinRig.add(new Mesh3D(geoSphere(0.122, 12, 10), cabDriverHairMat).setPos(0.44, 1.375, -0.125));
  // Driver's Left & Right Arms reaching forward onto the Steering Wheel at 10-and-2!
  [1, -1].forEach((side) => {
    carCabinRig.add(new Mesh3D(geoCylinder(0.048, 0.042, 0.44, 8), cabDriverJacketMat)
      .setPos(0.44 + side * 0.19, 1.03, 0.10)
      .setRot(Math.PI * 0.46, 0, side * 0.14));
    carCabinRig.add(new Mesh3D(geoSphere(0.042, 8, 8), cabDriverSkinMat).setPos(0.44 + side * 0.16, 1.04, 0.31));
  });

  // 7. Leather Bucket Seats (Driver + Passenger + Rear Bench if you look behind you — cleanly behind passenger eye!)
  [0.44, -0.44].forEach((sx) => {
    carCabinRig.add(new Mesh3D(geoBox(0.50, 0.14, 0.54), cabLeatherMat).setPos(sx, 0.56, -0.04));
    carCabinRig.add(new Mesh3D(geoBox(0.48, 0.62, 0.14), cabLeatherMat).setPos(sx, 0.92, -0.36).setRot(-0.14, 0, 0));
    carCabinRig.add(new Mesh3D(geoBox(0.24, 0.18, 0.10), cabStitchMat).setPos(sx, 1.30, -0.42));
  });
  // Rear bench seat & rear shelf behind front seats
  carCabinRig.add(new Mesh3D(geoBox(1.56, 0.22, 0.54), cabLeatherMat).setPos(0, 0.56, -0.82));
  carCabinRig.add(new Mesh3D(geoBox(1.56, 0.58, 0.16), cabLeatherMat).setPos(0, 0.94, -1.08).setRot(-0.18, 0, 0));

  // 8. Sculpted Inner Door Panels (Armrests, Speaker Grilles, Chrome Handles), A/B Pillars, Roof Headliner, Sun Visors & Rear-View Mirror!
  [1, -1].forEach((s) => {
    // Inner door card + padded armrest + chrome door handle + speaker grille
    carCabinRig.add(new Mesh3D(geoBox(0.10, 0.62, 1.92), cabDashMat).setPos(s * 0.90, 0.64, -0.06));
    carCabinRig.add(new Mesh3D(geoBox(0.14, 0.07, 0.72), cabLeatherMat).setPos(s * 0.85, 0.78, 0.04));
    carCabinRig.add(new Mesh3D(geoBox(0.03, 0.04, 0.12), cabChromeMat).setPos(s * 0.84, 0.88, 0.28));
    carCabinRig.add(new Mesh3D(geoCylinder(0.08, 0.08, 0.02, 12), cabVentMat).setPos(s * 0.85, 0.54, 0.36).setRot(0, 0, Math.PI * 0.5));
    // Slanted Front A-Pillar framing the windshield cleanly
    carCabinRig.add(new Mesh3D(geoBox(0.075, 0.78, 0.09), cabHeadlinerMat).setPos(s * 0.83, 1.32, 0.76).setRot(-0.56, 0, 0));
    // Center B-Pillar behind front windows
    carCabinRig.add(new Mesh3D(geoBox(0.08, 0.76, 0.12), cabHeadlinerMat).setPos(s * 0.87, 1.28, -0.44));
    // Rear C-Pillar
    carCabinRig.add(new Mesh3D(geoBox(0.09, 0.72, 0.18), cabHeadlinerMat).setPos(s * 0.84, 1.26, -1.06).setRot(0.32, 0, 0));
    // Upper roof side rail
    carCabinRig.add(new Mesh3D(geoBox(0.09, 0.07, 1.85), cabHeadlinerMat).setPos(s * 0.82, 1.61, -0.22));
    // Folded Sun Visors under windshield header
    carCabinRig.add(new Mesh3D(geoBox(0.46, 0.04, 0.18), cabHeadlinerMat).setPos(s * 0.42, 1.56, 0.46).setRot(0.24, 0, 0));
  });
  // Roof Headliner + Windshield Header + Dome Light + Hanging Rear-View Mirror
  carCabinRig.add(new Mesh3D(geoBox(1.68, 0.07, 1.72), cabHeadlinerMat).setPos(0, 1.64, -0.28));
  carCabinRig.add(new Mesh3D(geoBox(1.68, 0.08, 0.14), cabHeadlinerMat).setPos(0, 1.60, 0.56));
  carCabinRig.add(new Mesh3D(geoBox(0.20, 0.03, 0.10), createMaterial({ color: '#fef3c7', emissive: '#fde68a', emissiveIntensity: 1.6 })).setPos(0, 1.60, 0.24));
  // Rear-view mirror stalk + housing + reflective glass (crystal-clear windshield with zero alpha-sort flicker!)
  carCabinRig.add(new Mesh3D(geoCylinder(0.012, 0.012, 0.11, 6), cabDashMat).setPos(0, 1.53, 0.56).setRot(0.3, 0, 0));
  carCabinRig.add(new Mesh3D(geoBox(0.25, 0.072, 0.032), cabDashMat).setPos(0, 1.48, 0.54));
  carCabinRig.add(new Mesh3D(geoBox(0.22, 0.056, 0.015), cabMirrorGlassMat).setPos(0, 1.48, 0.515));

  // Warm interior dome PointLight so dashboard, shifter, steering wheel & driver stay richly visible at night!
  const cabLight = new PointLight3D('#ffedd5', 1.45, 3.8).setPos(0, 1.54, 0.16);
  carCabinRig.add(cabLight);

  carCabinRig.syncForCar = function syncForCar(car) {
    if (!car) return;
    if (car.bodyColor) cabHoodMat.color = parseRGB(car.bodyColor);
    if (car.neonHex) {
      cabAmbientMat.color = parseRGB(car.neonHex);
      cabAmbientMat.emissive = parseRGB(car.neonHex);
    }
    if (car.driver && car.driver.accent) {
      cabDriverJacketMat.color = parseRGB(car.driver.accent);
    }
  };
  root.add(carCabinRig);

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
  // Quest 8: Historic Clocktower Relay at Amber Crossing (just north of Clocktower doorway!)
  makeQuestProp('clocktower-relay', -9.5, 0.08, 363.2, '#a855f7', 'beacon');
  // Quest 12: Vinnie's Stash Locker Key tucked behind Amber Crossing clocktower!
  makeQuestProp('vinnie-stash', -18.5, 0.08, 366, '#ef4444', 'box');

  // 8 NEW OFF-STATION SIDE QUEST COLLECTIBLES (Across ALL Stops + Capybara Sanctuary!)
  makeQuestProp('orchard-cider', 34.5, 0.16, 14.0, '#f59e0b', 'box');
  makeQuestProp('brass-pendulum', 32.5, 0.16, 376.0, '#eab308', 'beacon');
  makeQuestProp('yuzu-crate', 20.7, 0.18, 708.0, '#facc15', 'box');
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
  const zooSignTex = createStorefrontSignTexture("UMA'S CAPYBARA ZOO", 'PETTING SANCTUARY & YUZU BATH', '#1b2e1e', '#facc15');
  landmarksGroup.add(
    new Mesh3D(geoPlane(6.2, 1.45), createMaterial({ map: zooSignTex, emissiveMap: zooSignTex, emissive: '#ffffff', emissiveIntensity: 0.65, doubleSided: true }))
      .setPos(13.25, 4.85, 720)
      .setRot(0, -Math.PI * 0.5, 0)
  );

  // Solid Split-Rail Timber Perimeter Fence (with open 6.2m front gate at x=13.5, z=716.9..723.1!)
  const addFenceRun = (cx, cz, lenX, lenZ) => {
    landmarksGroup.add(new Mesh3D(geoBox(lenX, 0.12, lenZ), warmTimberMat).setPos(cx, 1.05, cz));
    landmarksGroup.add(new Mesh3D(geoBox(lenX, 0.10, lenZ), warmTimberMat).setPos(cx, 0.56, cz));
    buildingColliders.push({ minX: cx - lenX * 0.5 - 0.18, maxX: cx + lenX * 0.5 + 0.18, minZ: cz - lenZ * 0.5 - 0.18, maxZ: cz + lenZ * 0.5 + 0.18, maxY: 1.15 });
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

  // 2. HIT AVENUE OFF-STATION: Enterable Autumn Maple Press Cider Barn (x = 24, z = -7)
  landmarksGroup.add(new Mesh3D(geoBox(28, 0.14, 42), createMaterial({ map: createPlatformPaverTexture('autumn'), roughness: 0.84, castShadow: false })).setPos(24, 0.08, 0));
  landmarksGroup.add(new Mesh3D(geoBox(6.6, 3.6, 5.0), warmTimberMat).setPos(24, 1.88, -7.2));
  landmarksGroup.add(new Mesh3D(geoCone(5.4, 2.5, 4), roofMat).setPos(24, 4.92, -7.2).setRot(0, Math.PI * 0.25, 0));
  landmarksGroup.add(new Mesh3D(geoBox(2.2, 2.7, 0.28), landmarkDoorFrame).setPos(24, 1.44, -4.65));
  landmarksGroup.add(new Mesh3D(geoBox(1.75, 2.38, 0.14), landmarkDoorGlow).setPos(24, 1.32, -4.55));
  buildingColliders.push({ minX: 20.4, maxX: 27.6, minZ: -9.9, maxZ: -4.5, maxY: 4.8 });
  const ciderSignTex = createStorefrontSignTexture('MAPLE CIDER MILL', 'PRESS BARN · TASTING ROOM', '#2b160c', '#ffae34');
  landmarksGroup.add(new Mesh3D(geoPlane(4.8, 1.1), createMaterial({ map: ciderSignTex, emissiveMap: ciderSignTex, emissive: '#ffffff', emissiveIntensity: 0.82, doubleSided: true })).setPos(24, 3.35, -4.52));
  const orchardLight = new PointLight3D('#ffbe66', 10, 22).setPos(24, 2.8, -3.5);
  landmarksGroup.add(orchardLight);
  lampLights.push({ light: orchardLight, stationZ: 0, baseIntensity: 10, range: 85 });
  buildingDoors.push({
    id: 'door-cider-mill',
    name: 'Maple Press Cider Mill',
    interiorId: 'cider-mill',
    doorX: 24,
    doorZ: -3.3,
    returnX: 24,
    returnZ: -2.2,
    returnYaw: 0
  });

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

  // 4. PINECREST RIDGE OFF-STATION: Enterable Cedar Fire Lookout Cabin & Campfire (x = 24, z = 2152)
  landmarksGroup.add(new Mesh3D(geoBox(28, 0.14, 44), createMaterial({ map: createTerrainTexture(), color: '#27382e', roughness: 0.92, castShadow: false })).setPos(24, 0.08, 2162));
  landmarksGroup.add(new Mesh3D(geoBox(6.4, 3.4, 5.2), warmTimberMat).setPos(24, 1.78, 2152));
  landmarksGroup.add(new Mesh3D(geoCone(5.2, 2.6, 4), roofMat).setPos(24, 4.75, 2152).setRot(0, Math.PI * 0.25, 0));
  landmarksGroup.add(new Mesh3D(geoBox(2.2, 2.65, 0.28), landmarkDoorFrame).setPos(24, 1.44, 2154.68));
  landmarksGroup.add(new Mesh3D(geoBox(1.75, 2.35, 0.14), landmarkDoorGlow).setPos(24, 1.32, 2154.78));
  const cabinSignTex = createStorefrontSignTexture('PINECREST LOOKOUT', 'RANGER CABIN · WEATHER RADIO', '#172920', '#34d399');
  landmarksGroup.add(new Mesh3D(geoPlane(4.6, 1.05), createMaterial({ map: cabinSignTex, emissiveMap: cabinSignTex, emissive: '#ffffff', emissiveIntensity: 0.85, doubleSided: true })).setPos(24, 3.25, 2154.82));
  buildingColliders.push({ minX: 20.6, maxX: 27.4, minZ: 2149.2, maxZ: 2154.8, maxY: 4.6 });
  buildingDoors.push({
    id: 'door-lookout-cabin',
    name: 'Pinecrest Fire Lookout Cabin',
    interiorId: 'lookout-cabin',
    doorX: 24,
    doorZ: 2156.0,
    returnX: 24,
    returnZ: 2157.2,
    returnYaw: 0
  });
  // Crackling Alpine Campfire Ring (x = 24, z = 2162)
  landmarksGroup.add(new Mesh3D(geoCylinder(1.05, 1.15, 0.34, 10), stoneRimMat).setPos(24, 0.24, 2162));
  landmarksGroup.add(new Mesh3D(geoCone(0.45, 0.95, 7), createMaterial({ color: '#ff8822', emissive: '#ff6a00', emissiveIntensity: 3.0 })).setPos(24, 0.65, 2162));
  solidCylinders.push({ x: 24, z: 2162, r: 1.18, minY: 0, maxY: 1.2 });
  const campLight = new PointLight3D('#ff8a33', 13, 28).setPos(24, 1.6, 2162);
  landmarksGroup.add(campLight);
  lampLights.push({ light: campLight, stationZ: 2160, baseIntensity: 13, range: 95 });

  // 4b. PINECREST RIDGE WEST: Enterable Timber General Store & Bait Shop (x = -23, z = 2160)
  landmarksGroup.add(new Mesh3D(geoBox(24, 0.14, 42), createMaterial({ map: createTerrainTexture(), color: '#27382e', roughness: 0.92, castShadow: false })).setPos(-20, 0.08, 2160));
  landmarksGroup.add(new Mesh3D(geoBox(6.8, 3.6, 8.4), warmTimberMat).setPos(-24, 1.88, 2160));
  landmarksGroup.add(new Mesh3D(geoBox(7.8, 0.45, 9.2), roofMat).setPos(-24, 3.85, 2160));
  landmarksGroup.add(new Mesh3D(geoBox(0.28, 2.65, 2.2), landmarkDoorFrame).setPos(-20.52, 1.44, 2160));
  landmarksGroup.add(new Mesh3D(geoBox(0.14, 2.35, 1.75), landmarkDoorGlow).setPos(-20.42, 1.32, 2160));
  const genSignTex = createStorefrontSignTexture('PINECREST GENERAL', 'TRAIL GEAR · PIE · JUKEBOX', '#1c1917', '#f59e0b');
  landmarksGroup.add(new Mesh3D(geoPlane(4.8, 1.05), createMaterial({ map: genSignTex, emissiveMap: genSignTex, emissive: '#ffffff', emissiveIntensity: 0.88, doubleSided: true })).setPos(-20.42, 3.25, 2160).setRot(0, Math.PI * 0.5, 0));
  buildingColliders.push({ minX: -27.6, maxX: -20.5, minZ: 2155.6, maxZ: 2164.4, maxY: 4.1 });
  buildingDoors.push({
    id: 'door-general-store', name: 'Pinecrest General Store', interiorId: 'general-store',
    doorX: -19.2, doorZ: 2160, returnX: -18.0, returnZ: 2160, returnYaw: Math.PI * 0.5
  });

  // 5. MOUNTAIN TERRAIN WEST & EAST: Summit Alpine Ski Lodge, Glacier Observatory, Bonfire & Target Range!
  const alpineGroundMat = createMaterial({ map: createTerrainTexture(), color: '#2d3748', roughness: 0.92, castShadow: false });
  const snowRoofMat = createMaterial({ color: '#e2e8f0', roughness: 0.55 });
  const domeGlassMat = createMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.45, roughness: 0.14, metalness: 0.72 });
  landmarksGroup.add(new Mesh3D(geoBox(28, 0.14, 58), alpineGroundMat).setPos(-21, 0.08, 2520));
  landmarksGroup.add(new Mesh3D(geoBox(28, 0.14, 58), alpineGroundMat).setPos(21, 0.08, 2520));

  // 5a. Summit Alpine Ski Lodge (West, x = -24, z = 2520)
  landmarksGroup.add(new Mesh3D(geoBox(7.8, 4.2, 10.6), warmTimberMat).setPos(-24.5, 2.18, 2520));
  landmarksGroup.add(new Mesh3D(geoCone(7.6, 3.8, 4), snowRoofMat).setPos(-24.5, 6.1, 2520).setRot(0, Math.PI * 0.25, 0));
  landmarksGroup.add(new Mesh3D(geoBox(1.1, 3.2, 1.1), stoneRimMat).setPos(-26.5, 5.4, 2517));
  landmarksGroup.add(new Mesh3D(geoBox(0.28, 2.75, 2.3), landmarkDoorFrame).setPos(-20.52, 1.48, 2520));
  landmarksGroup.add(new Mesh3D(geoBox(0.14, 2.45, 1.85), landmarkDoorGlow).setPos(-20.42, 1.36, 2520));
  const lodgeSignTex = createStorefrontSignTexture('SUMMIT SKI LODGE', 'FIREPLACE · HOT COCOA · 5F LIFT', '#23160f', '#ffae34');
  landmarksGroup.add(new Mesh3D(geoPlane(5.2, 1.15), createMaterial({ map: lodgeSignTex, emissiveMap: lodgeSignTex, emissive: '#ffffff', emissiveIntensity: 0.92, doubleSided: true })).setPos(-20.42, 3.55, 2520).setRot(0, Math.PI * 0.5, 0));
  const lodgeLight = new PointLight3D('#ffae52', 14, 28).setPos(-18.5, 3.2, 2520);
  landmarksGroup.add(lodgeLight);
  lampLights.push({ light: lodgeLight, stationZ: 2520, baseIntensity: 14, range: 95 });
  buildingColliders.push({ minX: -28.6, maxX: -20.5, minZ: 2514.5, maxZ: 2525.5, maxY: 5.8 });
  buildingDoors.push({
    id: 'door-ski-lodge', name: 'Summit Alpine Ski Lodge', interiorId: 'ski-lodge',
    doorX: -19.2, doorZ: 2520, returnX: -18.0, returnZ: 2520, returnYaw: Math.PI * 0.5
  });

  // Mountain Terrain Outdoor Bonfire Pit (x = -15, z = 2532)
  landmarksGroup.add(new Mesh3D(geoCylinder(1.15, 1.25, 0.36, 10), stoneRimMat).setPos(-15, 0.24, 2532));
  landmarksGroup.add(new Mesh3D(geoCone(0.5, 1.05, 7), createMaterial({ color: '#ff8822', emissive: '#ff6a00', emissiveIntensity: 3.2 })).setPos(-15, 0.72, 2532));
  solidCylinders.push({ x: -15, z: 2532, r: 1.25, minY: 0, maxY: 1.2 });
  const mtnFireLight = new PointLight3D('#ff8a33', 13, 24).setPos(-15, 1.7, 2532);
  landmarksGroup.add(mtnFireLight);
  lampLights.push({ light: mtnFireLight, stationZ: 2520, baseIntensity: 13, range: 95 });

  // Mountain Terrain Outdoor Snowball Target Range (x = -15, z = 2504)
  const targetRedMat = createMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.8 });
  [-17.2, -15.0, -12.8].forEach((tx) => {
    landmarksGroup.add(new Mesh3D(geoCylinder(0.08, 0.08, 1.8, 6), warmTimberMat).setPos(tx, 0.95, 2500.5));
    landmarksGroup.add(new Mesh3D(geoCylinder(0.52, 0.52, 0.12, 14), snowRoofMat).setPos(tx, 1.85, 2500.5).setRot(Math.PI * 0.5, 0, 0));
    landmarksGroup.add(new Mesh3D(geoCylinder(0.26, 0.26, 0.15, 12), targetRedMat).setPos(tx, 1.85, 2500.5).setRot(Math.PI * 0.5, 0, 0));
    obstacles.push({ minX: tx - 0.55, maxX: tx + 0.55, minZ: 2500.0, maxZ: 2501.0, bottomY: 0, topY: 2.35 });
  });

  // 5b. Glacier Observatory & Weather Dome (East, x = 24, z = 2520)
  landmarksGroup.add(new Mesh3D(geoCylinder(4.6, 4.9, 3.8, 14), createMaterial({ color: '#cbd5e1', roughness: 0.4, metalness: 0.45 })).setPos(24.5, 1.98, 2520));
  landmarksGroup.add(new Mesh3D(geoSphere(4.5, 16, 12), domeGlassMat).setPos(24.5, 4.1, 2520));
  landmarksGroup.add(new Mesh3D(geoBox(0.28, 2.7, 2.2), landmarkDoorFrame).setPos(19.95, 1.46, 2520));
  landmarksGroup.add(new Mesh3D(geoBox(0.14, 2.4, 1.8), createMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 1.5 })).setPos(19.86, 1.34, 2520));
  const obsSignTex = createStorefrontSignTexture('GLACIER OBSERVATORY', 'TELESCOPE · STAR SCANNER', '#0c192c', '#38bdf8');
  landmarksGroup.add(new Mesh3D(geoPlane(5.2, 1.1), createMaterial({ map: obsSignTex, emissiveMap: obsSignTex, emissive: '#ffffff', emissiveIntensity: 0.92, doubleSided: true })).setPos(19.82, 3.45, 2520).setRot(0, -Math.PI * 0.5, 0));
  buildingColliders.push({ minX: 19.9, maxX: 29.4, minZ: 2515.0, maxZ: 2525.0, maxY: 7.2 });
  buildingDoors.push({
    id: 'door-observatory', name: 'Glacier Observatory', interiorId: 'observatory',
    doorX: 18.6, doorZ: 2520, returnX: 17.5, returnZ: 2520, returnYaw: -Math.PI * 0.5
  });

  // 6. AURORA TERMINUS WEST: Enterable Aurora Bay Boathouse & Café (x = -23, z = 4200)
  landmarksGroup.add(new Mesh3D(geoBox(24, 0.14, 42), createMaterial({ map: createTerrainTexture(), color: '#14262e', roughness: 0.92, castShadow: false })).setPos(-20, 0.08, 4200));
  landmarksGroup.add(new Mesh3D(geoBox(7.2, 3.8, 9.4), createMaterial({ map: createWoodPlankTexture('#324b5c', 3, 2), color: '#385568', roughness: 0.72 })).setPos(-24, 1.98, 4200));
  landmarksGroup.add(new Mesh3D(geoCone(6.4, 2.8, 4), roofMat).setPos(-24, 5.2, 4200).setRot(0, Math.PI * 0.25, 0));
  landmarksGroup.add(new Mesh3D(geoBox(0.28, 2.7, 2.2), landmarkDoorFrame).setPos(-20.32, 1.46, 4200));
  landmarksGroup.add(new Mesh3D(geoBox(0.14, 2.4, 1.8), createMaterial({ color: '#bbf7d0', emissive: '#34d399', emissiveIntensity: 1.5 })).setPos(-20.22, 1.34, 4200));
  const boatSignTex = createStorefrontSignTexture('AURORA BOATHOUSE', 'SMOKED SALMON · NORTHERN LIGHTS', '#062026', '#34d399');
  landmarksGroup.add(new Mesh3D(geoPlane(5.2, 1.1), createMaterial({ map: boatSignTex, emissiveMap: boatSignTex, emissive: '#ffffff', emissiveIntensity: 0.92, doubleSided: true })).setPos(-20.22, 3.35, 4200).setRot(0, Math.PI * 0.5, 0));
  buildingColliders.push({ minX: -27.8, maxX: -20.3, minZ: 4195.2, maxZ: 4204.8, maxY: 5.0 });
  buildingDoors.push({
    id: 'door-boathouse', name: 'Aurora Bay Boathouse', interiorId: 'boathouse',
    doorX: -19.0, doorZ: 4200, returnX: -17.8, returnZ: 4200, returnYaw: Math.PI * 0.5
  });

  // 7. ULTRA-RARE WATERFRONT FISHING RODS: Harbor Pier (1 in 10,000 = 0.01%) & Aurora Pier (1 in 100,000 = 0.001%)!
  const tackleMat = createMaterial({ color: '#dc2626', roughness: 0.45 });
  const rodMat = createMaterial({ color: '#eab308', roughness: 0.35, metalness: 0.4 });
  const harborFishingSpawned = Math.random() < 0.0001; // Exact 1 in 10,000 spawn chance!
  const auroraFishingSpawned = Math.random() < 0.00001; // Exact 0.001% (1 in 100,000) mythic spawn chance!
  const fishingSpots = [];
  if (harborFishingSpawned) fishingSpots.push({ x: 28.4, z: 1080, y: 0.62 });
  if (auroraFishingSpawned) fishingSpots.push({ x: 32.0, z: 4200, y: 0.45 });
  fishingSpots.forEach((fp) => {
    landmarksGroup.add(new Mesh3D(geoBox(0.7, 0.42, 0.46), tackleMat).setPos(fp.x, fp.y + 0.21, fp.z - 0.7));
    landmarksGroup.add(new Mesh3D(geoCylinder(0.025, 0.04, 2.4, 6), rodMat).setPos(fp.x + 0.6, fp.y + 1.1, fp.z).setRot(0, 0, -0.58));
  });

  // 8. ALL-12-STOPS 3D OUTDOOR ACTIVITIES & HIT AVENUE PLAZA ATTRACTIONS (100% SOLID COLLIDERS — ZERO NOCLIP!)
  const addSolidProp = (x, z, w, d, topY = 2.6, jumpable = false) => {
    const minX = x - w * 0.5, maxX = x + w * 0.5, minZ = z - d * 0.5, maxZ = z + d * 0.5;
    if (jumpable) obstacles.push({ minX, maxX, minZ, maxZ, bottomY: 0.0, topY });
    else buildingColliders.push({ minX, maxX, minZ, maxZ, maxY: topY });
  };
  const actWoodMat = createMaterial({ map: createWoodPlankTexture('#8b5a2b', 2, 2), color: '#c49664', roughness: 0.78 });
  const actStoneMat = createMaterial({ color: '#94a3b8', roughness: 0.72 });
  const actBrassMat = createMaterial({ color: '#eab308', metalness: 0.85, roughness: 0.22 });
  const actAmberGlow = createMaterial({ color: '#ffdf9e', emissive: '#f59e0b', emissiveIntensity: 1.9 });
  const actCyanGlow = createMaterial({ color: '#bae6fd', emissive: '#22d3ee', emissiveIntensity: 2.0 });
  const actPinkGlow = createMaterial({ color: '#fbcfe8', emissive: '#ec4899', emissiveIntensity: 2.0 });
  const actRedMat = createMaterial({ color: '#dc2626', roughness: 0.45 });
  const actWhiteMat = createMaterial({ color: '#f8fafc', roughness: 0.55 });
  const actDarkMat = createMaterial({ color: '#18181b', roughness: 0.45 });
  const actSnowMat = createMaterial({ color: '#f1f5f9', roughness: 0.82 });

  // HIT AVENUE (z=0, right past the east brick ramp!): Cider Press Pergola, Speed Chess Park, Archery Range & Busker Stage!
  // a) Autumn Cider Press & Tasting Pergola (x=18.5, z=6.5)
  landmarksGroup.add(new Mesh3D(geoBox(4.2, 0.25, 3.2), actWoodMat).setPos(18.5, 0.14, 6.5));
  landmarksGroup.add(new Mesh3D(geoBox(3.6, 1.05, 1.1), actWoodMat).setPos(18.5, 0.78, 6.5));
  addSolidProp(18.5, 6.5, 3.6, 1.15, 1.32, true);
  landmarksGroup.add(new Mesh3D(geoBox(4.6, 0.16, 3.6), actRedMat).setPos(18.5, 3.15, 6.5));
  [-1.9, 1.9].forEach((px) => [-1.4, 1.4].forEach((pz) => {
    landmarksGroup.add(new Mesh3D(geoCylinder(0.10, 0.10, 3.0, 8), actWoodMat).setPos(18.5 + px, 1.65, 6.5 + pz));
    addSolidProp(18.5 + px, 6.5 + pz, 0.3, 0.3, 3.0, false);
  }));
  landmarksGroup.add(new Mesh3D(geoCylinder(0.45, 0.48, 0.88, 12), actWoodMat).setPos(20.1, 0.70, 5.4));
  addSolidProp(20.1, 5.4, 0.96, 0.96, 1.14, true);
  landmarksGroup.add(new Mesh3D(geoSphere(0.18, 8, 6), actAmberGlow).setPos(18.5, 2.88, 6.5));

  // b) Hit Avenue Speed Chess & Checkers Park Tables (x=16.5, z=-10.5) + 3D Chess Opponent Arthur (~1000 ELO)!
  [-1.6, 1.6].forEach((oz) => {
    landmarksGroup.add(new Mesh3D(geoCylinder(0.22, 0.28, 0.82, 10), actStoneMat).setPos(16.5, 0.42, -10.5 + oz));
    landmarksGroup.add(new Mesh3D(geoBox(1.35, 0.12, 1.35), actStoneMat).setPos(16.5, 0.86, -10.5 + oz));
    landmarksGroup.add(new Mesh3D(geoBox(0.88, 0.04, 0.88), actDarkMat).setPos(16.5, 0.94, -10.5 + oz));
    landmarksGroup.add(new Mesh3D(geoBox(0.42, 0.05, 0.42), actWhiteMat).setPos(16.3, 0.95, -10.7 + oz));
    landmarksGroup.add(new Mesh3D(geoBox(0.42, 0.05, 0.42), actWhiteMat).setPos(16.7, 0.95, -10.3 + oz));
    addSolidProp(16.5, -10.5 + oz, 1.4, 1.4, 0.96, true);
  });
  // Seated 3D Park Chess Opponent (Arthur) waiting at the stone table
  const chessNpc = makeCarExitDriver('#92400e');
  chessNpc.root.visible = true;
  chessNpc.root.setPos(17.65, -0.18, -12.1).setRot(0, -Math.PI * 0.5, 0);
  landmarksGroup.add(chessNpc.root);
  addSolidProp(17.65, -12.1, 0.7, 0.7, 1.7, false);

  // c) Orchard Archery Target Range (x=27.5, z=-14.0) — solid wooden firing table & target bales!
  [-2.2, 0, 2.2].forEach((oz) => {
    landmarksGroup.add(new Mesh3D(geoBox(0.45, 1.8, 1.4), actWoodMat).setPos(29.8, 0.9, -14.0 + oz));
    landmarksGroup.add(new Mesh3D(geoCylinder(0.58, 0.58, 0.12, 14), actWhiteMat).setPos(29.52, 1.15, -14.0 + oz).setRot(0, 0, Math.PI * 0.5));
    landmarksGroup.add(new Mesh3D(geoCylinder(0.36, 0.36, 0.14, 12), actRedMat).setPos(29.50, 1.15, -14.0 + oz).setRot(0, 0, Math.PI * 0.5));
    landmarksGroup.add(new Mesh3D(geoCylinder(0.14, 0.14, 0.16, 10), actBrassMat).setPos(29.48, 1.15, -14.0 + oz).setRot(0, 0, Math.PI * 0.5));
    addSolidProp(29.8, -14.0 + oz, 0.7, 1.5, 1.85, false);
  });
  landmarksGroup.add(new Mesh3D(geoBox(0.6, 0.95, 5.2), actWoodMat).setPos(26.2, 0.48, -14.0));
  addSolidProp(26.2, -14.0, 0.75, 5.3, 0.98, true);

  // d) Hit Avenue Acoustic Busker Stage (x=19.0, z=-22.0)
  landmarksGroup.add(new Mesh3D(geoBox(4.4, 0.45, 3.4), actWoodMat).setPos(19.0, 0.24, -22.0));
  addSolidProp(19.0, -22.0, 4.4, 3.4, 0.48, true);
  landmarksGroup.add(new Mesh3D(geoCylinder(0.03, 0.03, 1.55, 8), actDarkMat).setPos(18.6, 1.22, -22.0));
  landmarksGroup.add(new Mesh3D(geoSphere(0.08, 8, 6), actBrassMat).setPos(18.6, 2.02, -22.0));
  landmarksGroup.add(new Mesh3D(geoBox(0.85, 0.95, 0.55), actDarkMat).setPos(20.4, 0.92, -21.2));
  addSolidProp(20.4, -21.2, 0.9, 0.65, 1.4, true);

  // AMBER CROSSING (z=360): Brass Telescope Plinth & Vintage Vinyl Cart
  landmarksGroup.add(new Mesh3D(geoCylinder(0.45, 0.58, 1.1, 12), actStoneMat).setPos(18.5, 0.55, 348));
  landmarksGroup.add(new Mesh3D(geoCylinder(0.12, 0.16, 1.35, 10), actBrassMat).setPos(18.5, 1.38, 348).setRot(0.42, 0.5, 0));
  addSolidProp(18.5, 348, 1.2, 1.2, 1.15, true);
  landmarksGroup.add(new Mesh3D(geoBox(2.8, 1.0, 1.4), actWoodMat).setPos(18.5, 0.55, 372));
  landmarksGroup.add(new Mesh3D(geoBox(3.1, 0.16, 1.8), actRedMat).setPos(18.5, 2.65, 372));
  [-1.3, 1.3].forEach((ox) => landmarksGroup.add(new Mesh3D(geoCylinder(0.06, 0.06, 2.5, 8), actWoodMat).setPos(18.5 + ox, 1.35, 372)));
  addSolidProp(18.5, 372, 2.9, 1.5, 2.7, false);

  // DREAM ALLEY (z=720): Yuzu Lemonade Stand & Valley Artist Easel
  landmarksGroup.add(new Mesh3D(geoBox(2.6, 1.05, 1.3), actWoodMat).setPos(14.5, 0.54, 706));
  landmarksGroup.add(new Mesh3D(geoBox(2.9, 0.16, 1.6), actBrassMat).setPos(14.5, 2.55, 706));
  addSolidProp(14.5, 706, 2.7, 1.4, 2.6, false);
  landmarksGroup.add(new Mesh3D(geoBox(0.14, 1.6, 1.25), actWhiteMat).setPos(18.5, 1.35, 736).setRot(0, 0.3, -0.18));
  landmarksGroup.add(new Mesh3D(geoCylinder(0.05, 0.05, 1.9, 6), actWoodMat).setPos(18.5, 0.95, 736));
  addSolidProp(18.5, 736, 0.9, 1.3, 2.0, false);

  // HARBOR PIER (z=1080): Brass Coastal Foghorn/Binoculars & Lobster Roll Cart
  landmarksGroup.add(new Mesh3D(geoCylinder(0.14, 0.18, 1.35, 10), actBrassMat).setPos(22.0, 1.15, 1094));
  landmarksGroup.add(new Mesh3D(geoBox(0.55, 0.22, 0.35), actBrassMat).setPos(22.0, 1.86, 1094));
  addSolidProp(22.0, 1094, 0.7, 0.7, 1.9, false);
  landmarksGroup.add(new Mesh3D(geoBox(2.8, 1.1, 1.4), actRedMat).setPos(16.5, 0.72, 1068));
  landmarksGroup.add(new Mesh3D(geoBox(3.1, 0.16, 1.8), actWhiteMat).setPos(16.5, 2.75, 1068));
  addSolidProp(16.5, 1068, 2.9, 1.5, 2.8, false);

  // DOWNTOWN CENTRAL (z=1440): Glowing Street-Food Taco & Pretzel Cart
  landmarksGroup.add(new Mesh3D(geoBox(3.2, 1.35, 1.6), actRedMat).setPos(30.5, 0.85, 1435));
  landmarksGroup.add(new Mesh3D(geoBox(3.4, 0.18, 1.9), actAmberGlow).setPos(30.5, 2.65, 1435));
  addSolidProp(30.5, 1435, 3.3, 1.7, 2.7, false);

  // MIDTOWN PLAZA (z=1800): Upright Painted Street Piano & Gelato Kiosk
  landmarksGroup.add(new Mesh3D(geoBox(1.55, 1.28, 0.72), actDarkMat).setPos(31.5, 0.82, 1794));
  landmarksGroup.add(new Mesh3D(geoBox(1.42, 0.14, 0.35), actWhiteMat).setPos(31.5, 0.96, 1794.38));
  addSolidProp(31.5, 1794, 1.65, 0.95, 1.48, true);
  landmarksGroup.add(new Mesh3D(geoBox(2.6, 1.15, 1.4), actCyanGlow).setPos(31.5, 0.78, 1814));
  addSolidProp(31.5, 1814, 2.7, 1.5, 1.4, true);

  // PINECREST RIDGE (z=2160): Timber Axe-Throwing Target Wall
  landmarksGroup.add(new Mesh3D(geoBox(0.38, 2.2, 2.8), actWoodMat).setPos(26.2, 1.1, 2146));
  landmarksGroup.add(new Mesh3D(geoCylinder(0.65, 0.65, 0.12, 14), actRedMat).setPos(25.95, 1.25, 2146).setRot(0, 0, Math.PI * 0.5));
  landmarksGroup.add(new Mesh3D(geoCylinder(0.28, 0.28, 0.14, 12), actWhiteMat).setPos(25.92, 1.25, 2146).setRot(0, 0, Math.PI * 0.5));
  addSolidProp(26.2, 2146, 0.6, 2.9, 2.2, false);

  // MOUNTAIN TERRAIN (z=2520): Giant Alpine Snowman Sculpting Spot
  landmarksGroup.add(new Mesh3D(geoSphere(0.72, 12, 10), actSnowMat).setPos(-16.5, 0.68, 2518));
  landmarksGroup.add(new Mesh3D(geoSphere(0.50, 12, 10), actSnowMat).setPos(-16.5, 1.56, 2518));
  landmarksGroup.add(new Mesh3D(geoSphere(0.32, 10, 8), actSnowMat).setPos(-16.5, 2.22, 2518));
  addSolidProp(-16.5, 2518, 1.5, 1.5, 2.5, false);

  // NORTHSTAR GATEWAY (z=3120): Cyber-Drone Racing Neon Gate
  landmarksGroup.add(new Mesh3D(geoBox(0.24, 3.6, 0.24), actCyanGlow).setPos(14.5, 1.8, 3110.2));
  landmarksGroup.add(new Mesh3D(geoBox(0.24, 3.6, 0.24), actCyanGlow).setPos(14.5, 1.8, 3113.8));
  landmarksGroup.add(new Mesh3D(geoBox(0.28, 0.28, 3.9), actCyanGlow).setPos(14.5, 3.55, 3112));
  addSolidProp(14.5, 3110.2, 0.4, 0.4, 3.6, false);
  addSolidProp(14.5, 3113.8, 0.4, 0.4, 3.6, false);

  // SKYBRIDGE PLAZA (z=3360): Holographic Street DJ Deck
  landmarksGroup.add(new Mesh3D(geoBox(1.8, 1.1, 0.9), actDarkMat).setPos(14.5, 0.65, 3356));
  landmarksGroup.add(new Mesh3D(geoBox(1.6, 0.14, 0.72), actPinkGlow).setPos(14.5, 1.25, 3356));
  addSolidProp(14.5, 3356, 1.9, 1.0, 1.32, true);

  // STARLIGHT AVE / NEON ARCADE (z=3520): Starlight Cyber-Claw Capsule Kiosk
  landmarksGroup.add(new Mesh3D(geoBox(1.4, 2.4, 1.4), actDarkMat).setPos(30.5, 1.35, 3516));
  landmarksGroup.add(new Mesh3D(geoBox(1.18, 1.1, 1.18), actCyanGlow).setPos(30.5, 1.82, 3516));
  addSolidProp(30.5, 3516, 1.5, 1.5, 2.55, false);

  // AURORA TERMINUS (z=4200): Aurora Borealis Star-Chart Observatory Pad
  landmarksGroup.add(new Mesh3D(geoCylinder(1.6, 1.8, 0.22, 16), actStoneMat).setPos(18.5, 0.35, 4194));
  landmarksGroup.add(new Mesh3D(geoCylinder(0.14, 0.18, 1.3, 10), actCyanGlow).setPos(18.5, 1.05, 4194));
  addSolidProp(18.5, 4194, 0.65, 0.65, 1.7, false);

  // =========================================================================
  // 8 HIDDEN 3D EASTER EGGS & HYPER-REALISTIC WORLD SECRET ANIMATIONS (v74)
  // =========================================================================
  const eggGroup = new Node3D();
  root.add(eggGroup);
  const eggGoldMat = createMaterial({ color: '#facc15', emissive: '#eab308', emissiveIntensity: 1.35, metalness: 0.92, roughness: 0.14 });
  const eggBrassMat = createMaterial({ color: '#d97706', metalness: 0.88, roughness: 0.22 });
  const eggCyanMat = createMaterial({ color: '#67e8f9', emissive: '#06b6d4', emissiveIntensity: 2.1, roughness: 0.12 });
  const eggPinkMat = createMaterial({ color: '#f472b6', emissive: '#ec4899', emissiveIntensity: 2.1, roughness: 0.12 });
  const eggMintMat = createMaterial({ color: '#34d399', emissive: '#10b981', emissiveIntensity: 2.0, roughness: 0.14 });
  const eggStoneMat = createMaterial({ color: '#475569', roughness: 0.85 });
  const eggWhaleMat = createMaterial({ color: '#1e293b', roughness: 0.36, metalness: 0.18 });
  const eggBellyMat = createMaterial({ color: '#cbd5e1', roughness: 0.55 });

  // 1. HIT AVENUE (-12.5, -22.5): The 1904 Golden Rail Spike in the Autumn Maples
  const goldenSpikeNode = new Node3D().setPos(-12.5, 0.08, -22.5);
  goldenSpikeNode.add(new Mesh3D(geoBox(1.8, 0.22, 0.42), actWoodMat).setPos(0, 0.11, 0));
  const spikePin = new Mesh3D(geoCylinder(0.08, 0.05, 0.56, 8), eggGoldMat).setPos(0, 0.42, 0);
  const spikeHead = new Mesh3D(geoBox(0.24, 0.09, 0.24), eggGoldMat).setPos(0, 0.72, 0);
  goldenSpikeNode.add(spikePin).add(spikeHead);
  eggGroup.add(goldenSpikeNode);
  obstacles.push({ minX: -13.5, maxX: -11.5, minZ: -22.9, maxZ: -22.1, bottomY: 0, topY: 0.75 });

  // 2. DREAM ALLEY (34.5, 720): The Capybara King Golden Yuzu Shrine
  const capyShrine = new Node3D().setPos(34.5, 0.16, 720);
  capyShrine.add(new Mesh3D(geoCylinder(0.72, 0.88, 0.92, 10), eggStoneMat).setPos(0, 0.46, 0));
  const capyCrownYuzu = new Node3D().setPos(0, 1.38, 0);
  capyCrownYuzu.add(new Mesh3D(geoSphere(0.32, 12, 10), eggGoldMat));
  capyCrownYuzu.add(new Mesh3D(geoCylinder(0.22, 0.26, 0.16, 8), eggBrassMat).setPos(0, 0.30, 0));
  capyShrine.add(capyCrownYuzu);
  eggGroup.add(capyShrine);
  solidCylinders.push({ x: 34.5, z: 720, r: 0.9, minY: 0, maxY: 1.8 });

  // 3. HARBOR BAY (152, 1045): Articulated 14-Meter Breaching 3D Humpback Whale + Treasure Island Whale Bell (140.5, 1080)
  const whaleBell = new Node3D().setPos(140.5, 0.65, 1080);
  whaleBell.add(new Mesh3D(geoCylinder(0.09, 0.11, 1.8, 8), actWoodMat).setPos(0, 0.9, 0));
  whaleBell.add(new Mesh3D(geoCone(0.32, 0.48, 10), eggBrassMat).setPos(0.32, 1.55, 0));
  eggGroup.add(whaleBell);
  solidCylinders.push({ x: 140.5, z: 1080, r: 0.4, minY: 0, maxY: 2.4 });

  const whaleRoot = new Node3D().setPos(152, -8, 1048);
  whaleRoot.add(new Mesh3D(geoSphere(2.2, 14, 10), eggWhaleMat).setScale(1.0, 0.85, 2.8));
  whaleRoot.add(new Mesh3D(geoSphere(1.85, 12, 8), eggBellyMat).setPos(0, -0.58, 0.4).setScale(0.9, 0.65, 2.3));
  const whaleFinL = new Mesh3D(geoBox(3.6, 0.22, 1.15), eggWhaleMat).setPos(-2.5, -0.25, 0.8).setRot(0, 0.35, -0.25);
  const whaleFinR = new Mesh3D(geoBox(3.6, 0.22, 1.15), eggWhaleMat).setPos(2.5, -0.25, 0.8).setRot(0, -0.35, 0.25);
  const whaleTail = new Node3D().setPos(0, 0, -5.6);
  whaleTail.add(new Mesh3D(geoCylinder(0.45, 1.15, 3.2, 10), eggWhaleMat).setPos(0, 0, -1.2).setRot(Math.PI * 0.5, 0, 0));
  whaleTail.add(new Mesh3D(geoBox(4.4, 0.22, 1.4), eggWhaleMat).setPos(0, 0, -3.1));
  whaleRoot.add(whaleFinL).add(whaleFinR).add(whaleTail);
  whaleRoot.visible = false;
  eggGroup.add(whaleRoot);

  // 4. DOWNTOWN CENTRAL (35.5, 1515): The 1978 Brass Transit Time Capsule + Floating Holo Train 2066A
  const capsuleNode = new Node3D().setPos(35.5, 0.16, 1515);
  capsuleNode.add(new Mesh3D(geoCylinder(0.85, 0.98, 0.55, 12), eggStoneMat).setPos(0, 0.28, 0));
  const capsuleLid = new Mesh3D(geoCylinder(0.76, 0.76, 0.14, 12), eggBrassMat).setPos(0, 0.62, 0);
  const capsuleHoloTrain = new Node3D().setPos(0, 0.5, 0);
  capsuleHoloTrain.add(new Mesh3D(geoBox(0.32, 0.32, 1.35), eggGoldMat));
  capsuleHoloTrain.add(new Mesh3D(geoBox(0.35, 0.08, 1.38), eggCyanMat).setPos(0, 0.04, 0));
  capsuleHoloTrain.visible = false;
  capsuleNode.add(capsuleLid).add(capsuleHoloTrain);
  eggGroup.add(capsuleNode);
  solidCylinders.push({ x: 35.5, z: 1515, r: 1.0, minY: 0, maxY: 1.2 });

  // 5. MIDTOWN PLAZA (33.0, 1775): Phantom Midnight Brass Gramophone & Jazz Spotlight
  const gramNode = new Node3D().setPos(33.0, 0.16, 1775);
  gramNode.add(new Mesh3D(geoBox(0.92, 0.88, 0.92), actWoodMat).setPos(0, 0.44, 0));
  const gramHorn = new Node3D().setPos(0, 1.15, 0);
  gramHorn.add(new Mesh3D(geoCylinder(0.08, 0.10, 0.55, 8), eggBrassMat).setPos(0, 0.15, 0));
  gramHorn.add(new Mesh3D(geoCone(0.46, 0.65, 12), eggGoldMat).setPos(0, 0.58, 0.22).setRot(-1.15, 0, 0));
  const gramBeam = new Mesh3D(geoCylinder(0.18, 1.9, 6.2, 14), createMaterial({ color: '#fde68a', emissive: '#f59e0b', emissiveIntensity: 1.2, transparent: true, opacity: 0.26, depthWrite: false })).setPos(0, 3.2, 0);
  gramBeam.visible = false;
  gramNode.add(gramHorn).add(gramBeam);
  eggGroup.add(gramNode);
  obstacles.push({ minX: 32.4, maxX: 33.6, minZ: 1774.4, maxZ: 1775.6, bottomY: 0.16, topY: 1.5 });

  // 6. PINECREST RIDGE (-19.5, 2138): Levitating Space Meteorite Crater
  const meteorCrater = new Node3D().setPos(-19.5, 0.08, 2138);
  meteorCrater.add(new Mesh3D(geoCylinder(2.1, 2.5, 0.36, 14), eggStoneMat).setPos(0, 0.18, 0));
  const meteorRock = new Node3D().setPos(0, 0.72, 0);
  meteorRock.add(new Mesh3D(geoSphere(0.62, 10, 8), createMaterial({ color: '#1e1b4b', emissive: '#10b981', emissiveIntensity: 0.75, metalness: 0.8, roughness: 0.32 })).setScale(1.15, 0.88, 0.96));
  const meteorRing = new Mesh3D(geoCylinder(1.25, 1.25, 0.04, 16), eggMintMat);
  meteorRing.visible = false;
  meteorRock.add(meteorRing);
  meteorCrater.add(meteorRock);
  eggGroup.add(meteorCrater);
  solidCylinders.push({ x: -19.5, z: 2138, r: 1.5, minY: 0, maxY: 1.5 });

  // 7. MOUNTAIN TERRAIN (24.5, 2494): Harmonic Alpine Ice-Crystal Cluster
  const crystalGroup = new Node3D().setPos(24.5, 0.08, 2494);
  const crystalSpires = [];
  [[0, 0, 2.4, 0.34], [-0.75, 0.45, 1.7, 0.24], [0.82, 0.35, 1.85, 0.26], [-0.45, -0.75, 1.5, 0.22], [0.55, -0.65, 1.65, 0.23]].forEach(([cx, cz, ch, cr], ci) => {
    const sp = new Mesh3D(geoCone(cr, ch, 6), eggCyanMat).setPos(cx, ch * 0.5, cz);
    crystalGroup.add(sp);
    crystalSpires.push({ mesh: sp, baseY: ch * 0.5, phase: ci * 0.85 });
  });
  eggGroup.add(crystalGroup);
  solidCylinders.push({ x: 24.5, z: 2494, r: 1.35, minY: 0, maxY: 2.6 });

  // 8. NORTHSTAR CITY (49.0, 3538): Starlight Spire Secret Orbital Fireworks Console
  const fwConsole = new Node3D().setPos(49.0, 0.16, 3538);
  fwConsole.add(new Mesh3D(geoBox(1.1, 1.25, 0.75), actDarkMat).setPos(0, 0.62, 0));
  fwConsole.add(new Mesh3D(geoBox(0.88, 0.14, 0.52), eggPinkMat).setPos(0, 1.30, 0));
  eggGroup.add(fwConsole);
  obstacles.push({ minX: 48.3, maxX: 49.7, minZ: 3537.5, maxZ: 3538.5, bottomY: 0.16, topY: 1.4 });
  const fwRockets = [];

  const eggAnim = {
    spikeTimer: 0,
    capyTimer: 0,
    whaleTimer: 0,
    capsuleTimer: 0,
    gramTimer: 0,
    meteorTimer: 0,
    crystalTimer: 0
  };

  function triggerEasterEgg(eggId) {
    if (eggId === 'egg-golden-spike') {
      eggAnim.spikeTimer = 4.2;
      spawnWaterRipple(-12.5, 0.24, -22.5, '#facc15');
    } else if (eggId === 'egg-capy-king') {
      eggAnim.capyTimer = 5.0;
      spawnWaterRipple(34.5, 0.26, 720, '#facc15');
    } else if (eggId === 'egg-bay-whale') {
      eggAnim.whaleTimer = 5.8;
      whaleRoot.visible = true;
      spawnWaterRipple(152, 0.06, 1048, '#bae6fd');
    } else if (eggId === 'egg-time-capsule') {
      eggAnim.capsuleTimer = 7.5;
      capsuleHoloTrain.visible = true;
    } else if (eggId === 'egg-street-concert') {
      eggAnim.gramTimer = 7.0;
      gramBeam.visible = true;
    } else if (eggId === 'egg-meteorite') {
      eggAnim.meteorTimer = 6.5;
      meteorRing.visible = true;
    } else if (eggId === 'egg-ice-crystal') {
      eggAnim.crystalTimer = 6.0;
    } else if (eggId === 'egg-sky-fireworks') {
      const cols = ['#22d3ee', '#ec4899', '#facc15', '#34d399', '#a855f7'];
      for (let i = 0; i < 5; i++) {
        const fx = 49 + (i - 2) * 8.5;
        const fz = 3530 + (i % 2 === 0 ? -6 : 6);
        const fMat = createMaterial({ color: cols[i], emissive: cols[i], emissiveIntensity: 2.8 });
        const fMesh = new Mesh3D(geoSphere(0.45, 10, 8), fMat).setPos(fx, 1.5, fz);
        eggGroup.add(fMesh);
        fwRockets.push({ mesh: fMesh, x: fx, z: fz, y: 1.5, peakY: 26 + i * 3.5, delay: i * 0.35, t: 0, burst: false });
      }
    }
  }

  const outdoorActivities = [
    // 8 Hidden Easter Eggs & World Secrets!
    { id: 'egg-golden-spike', x: -12.5, z: -22.5, radius: 3.3, mood: 'is-quest', kind: 'easter-egg', eggId: 'egg-golden-spike', label: 'Inspect 1904 Golden Rail Spike' },
    { id: 'egg-capy-king', x: 34.5, z: 720, radius: 3.4, mood: 'is-quest', kind: 'easter-egg', eggId: 'egg-capy-king', label: 'Crown the Capybara King Shrine' },
    { id: 'egg-bay-whale', x: 140.5, z: 1080, radius: 3.6, mood: 'is-train', kind: 'easter-egg', eggId: 'egg-bay-whale', label: 'Ring Whale-Watcher Bell Over Harbor Bay' },
    { id: 'egg-time-capsule', x: 35.5, z: 1515, radius: 3.4, mood: 'is-quest', kind: 'easter-egg', eggId: 'egg-time-capsule', label: 'Unlock 1978 Transit Time Capsule' },
    { id: 'egg-street-concert', x: 33.0, z: 1775, radius: 3.4, mood: 'is-kiosk', kind: 'easter-egg', eggId: 'egg-street-concert', label: 'Spin Phantom Midtown Brass Gramophone' },
    { id: 'egg-meteorite', x: -19.5, z: 2138, radius: 3.6, mood: 'is-quest', kind: 'easter-egg', eggId: 'egg-meteorite', label: 'Touch Pinecrest Space Meteorite' },
    { id: 'egg-ice-crystal', x: 24.5, z: 2494, radius: 3.6, mood: 'is-kiosk', kind: 'easter-egg', eggId: 'egg-ice-crystal', label: 'Resonate Alpine Ice-Crystal Cluster' },
    { id: 'egg-sky-fireworks', x: 49.0, z: 3538, radius: 3.5, mood: 'is-quest', kind: 'easter-egg', eggId: 'egg-sky-fireworks', label: 'Launch Northstar Sky-Fireworks Finale' },
    // Hit Avenue (right past the east brick ramp!)
    { id: 'act-hit-cider', x: 18.5, z: 6.5, radius: 3.4, mood: 'is-seat', kind: 'cider-press', label: 'Press Fresh Autumn Cider (+100% HP/Energy)' },
    { id: 'act-hit-chess', x: 16.5, z: -10.5, radius: 3.6, mood: 'is-quest', kind: 'speed-chess', label: 'Play Park Chess vs. Arthur (~1000 ELO)' },
    { id: 'act-hit-archery', x: 27.0, z: -14.0, radius: 3.6, mood: 'is-quest', kind: 'archery', label: 'Shoot Autumn Orchard Archery Range' },
    { id: 'act-hit-busker', x: 19.0, z: -22.0, radius: 3.5, mood: 'is-kiosk', kind: 'busker-stage', label: 'Perform Acoustic Busker Set' },
    // Hit Avenue / Amber Crossing Grade Crossing (z = 180) — Interactive Lemonade Stand!
    { id: 'act-crossing-lemonade', x: 11.5, z: 184.5, radius: 3.6, mood: 'is-seat', kind: 'lemonade-shop', label: 'Buy Fresh Crossing Lemonade (25 CR · Overcharge Energy >100!)' },
    // Amber Crossing
    { id: 'act-amber-scope', x: 18.5, z: 348, radius: 3.2, mood: 'is-kiosk', kind: 'telescope', label: 'Gaze Through Brass Valley Telescope' },
    { id: 'act-amber-vinyl', x: 18.5, z: 372, radius: 3.2, mood: 'is-quest', kind: 'vinyl-dig', label: 'Crate-Dig for Rare Vintage Vinyl' },
    // Dream Alley
    { id: 'act-dream-yuzu', x: 14.5, z: 706, radius: 3.2, mood: 'is-seat', kind: 'yuzu-stand', label: 'Drink Fresh Yuzu Lemonade (+100% Energy)' },
    { id: 'act-dream-paint', x: 18.5, z: 736, radius: 3.2, mood: 'is-quest', kind: 'easel-paint', label: 'Paint Valley Landscape on Easel' },
    // Harbor Pier & 5-Island Archipelago Boats, Games & Challenges!
    { id: 'act-harbor-boat-go', x: 29.5, z: 1080, radius: 3.6, mood: 'is-train', kind: 'boat-board', islandId: 'harbor-pier', label: 'Drive Harbor Sailboat' },
    { id: 'act-island-boat-1', x: 110.5, z: 1080, radius: 3.8, mood: 'is-train', kind: 'boat-board', islandId: 'treasure-island', label: 'Board Harbor Sailboat' },
    { id: 'act-island-chest', x: 129.2, z: 1080, radius: 3.4, mood: 'is-quest', kind: 'island-chest', label: 'Open Island Treasure Chest (+1,000 CR)' },
    { id: 'act-island-boat-2', x: 168.5, z: 1018, radius: 3.8, mood: 'is-train', kind: 'boat-board', islandId: 'cannon-cove', label: 'Board Harbor Sailboat' },
    { id: 'act-island-cannon', x: 191.2, z: 1018, radius: 3.8, mood: 'is-quest', kind: 'island-cannon', label: 'Fire Brass Naval Cannon Challenge' },
    { id: 'act-island-boat-3', x: 166.5, z: 1146, radius: 3.8, mood: 'is-train', kind: 'boat-board', islandId: 'minigolf-atoll', label: 'Board Harbor Sailboat' },
    { id: 'act-island-golf', x: 180.2, z: 1146, radius: 3.6, mood: 'is-quest', kind: 'island-golf', label: 'Play Coastal Mini-Golf Challenge' },
    { id: 'act-island-boat-4', x: 112.0, z: 993.5, radius: 3.8, mood: 'is-train', kind: 'boat-board', islandId: 'parkour-spire', label: 'Board Harbor Sailboat' },
    { id: 'act-island-beacon', x: 112.0, z: 976.0, radius: 3.2, minY: 5.6, mood: 'is-quest', kind: 'island-beacon', label: 'Ignite Summit Parkour Beacon (+500 CR)' },
    { id: 'act-island-boat-5', x: 112.0, z: 1166.5, radius: 3.8, mood: 'is-train', kind: 'boat-board', islandId: 'sunset-reef', label: 'Board Harbor Sailboat' },
    { id: 'act-island-trivia', x: 109.1, z: 1185.6, radius: 3.4, mood: 'is-quest', kind: 'island-trivia', label: 'Take Captain Mara’s Maritime Challenge' },
    { id: 'act-island-ring', x: 115.2, z: 1184.0, radius: 3.6, mood: 'is-quest', kind: 'island-ring', label: 'Play Driftwood Ring-Toss Challenge' },
    { id: 'act-harbor-horn', x: 22.0, z: 1094, radius: 3.2, mood: 'is-train', kind: 'foghorn', label: 'Sound Harbor Foghorn & Spot Ferries' },
    { id: 'act-harbor-roll', x: 16.5, z: 1068, radius: 3.2, mood: 'is-seat', kind: 'lobster-roll', label: 'Order Fresh Pier Lobster Roll (+100% HP/Energy)' },
    // Downtown Central
    { id: 'act-dt-fountain', x: 42.0, z: 1485, radius: 3.8, mood: 'is-quest', kind: 'fountain-wish', label: 'Toss Lucky Coin into Central Fountain' },
    { id: 'act-dt-taco', x: 30.5, z: 1435, radius: 3.4, mood: 'is-seat', kind: 'street-food', label: 'Grab Hot Pretzel & Street Tacos (+100% HP/Energy)' },
    // Midtown Plaza
    { id: 'act-mid-piano', x: 31.5, z: 1794, radius: 3.2, mood: 'is-kiosk', kind: 'street-piano', label: 'Play Midtown Street Piano' },
    { id: 'act-mid-gelato', x: 31.5, z: 1814, radius: 3.2, mood: 'is-seat', kind: 'gelato', label: 'Order Double Espresso Gelato (+100% Energy)' },
    // Pinecrest Ridge
    { id: 'act-pine-axe', x: 24.8, z: 2146, radius: 3.5, mood: 'is-quest', kind: 'axe-throw', label: 'Throw Timber Axe at Pine Target' },
    { id: 'act-pine-camp', x: 24, z: 2162, radius: 3.2, mood: 'is-seat', kind: 'campfire', label: 'Strum Acoustic Guitar by Campfire (+100% Energy)' },
    // Mountain Terrain
    { id: 'act-mtn-snowman', x: -16.5, z: 2518, radius: 3.2, mood: 'is-quest', kind: 'snowman', label: 'Sculpt Giant Alpine Snowman' },
    { id: 'act-mtn-bonfire', x: -15, z: 2532, radius: 3.1, mood: 'is-seat', kind: 'bonfire', label: 'Warm Up & Roast Marshmallows (+100% HP/Energy)' },
    { id: 'act-mtn-targets', x: -15, z: 2504, radius: 3.4, mood: 'is-quest', kind: 'snowball', label: 'Throw Snowball at Alpine Target Range' },
    // Northstar Gateway, Skybridge Plaza, Starlight Ave & Aurora Terminus
    { id: 'act-ns-drone', x: 14.5, z: 3112, radius: 3.5, mood: 'is-quest', kind: 'cyber-drone', label: 'Fly Cyber-Drone Through Neon Gate' },
    { id: 'act-sky-dj', x: 14.5, z: 3356, radius: 3.4, mood: 'is-kiosk', kind: 'street-dj', label: 'Drop Live Skybridge Synth Set' },
    { id: 'act-star-claw', x: 30.5, z: 3516, radius: 3.3, mood: 'is-quest', kind: 'cyber-claw', label: 'Play Starlight Cyber-Claw Capsule' },
    { id: 'act-aurora-obs', x: 18.5, z: 4194, radius: 3.4, mood: 'is-kiosk', kind: 'aurora-obs', label: 'Log Aurora Borealis Spectrum' }
  ];
  if (harborFishingSpawned) {
    outdoorActivities.push({ id: 'act-harbor-fish', x: 28.0, z: 1080, radius: 3.2, mood: 'is-kiosk', kind: 'fish-harbor', label: 'Cast Fishing Line into Harbor Bay' });
  }
  if (auroraFishingSpawned) {
    outdoorActivities.push({ id: 'act-aurora-fish', x: 31.5, z: 4200, radius: 3.2, mood: 'is-kiosk', kind: 'fish-aurora', label: 'MYTHIC: Fish for Luminous Aurora Trout' });
  }

  root.add(landmarksGroup);

  /* =========================================================================
     25+ BESPOKE FURNISHED 3D BUILDING INTERIORS & WORKING ELEVATORS (x = 500!)
     Every single building in Hit Ave, Amber Crossing, Harbor Pier, Downtown,
     Midtown, Pinecrest Ridge & Northstar City is 100% enterable with unique
     furniture, working multi-floor elevators, live 3D animations & [E] props!
     ========================================================================= */
  const intGroup = new Node3D();
  const exitDoorMat = createMaterial({ color: '#32d583', emissive: '#32d583', emissiveIntensity: 1.4 });
  const elevBrassMat = createMaterial({ color: '#d4a64a', metalness: 0.88, roughness: 0.22 });
  const elevSteelMat = createMaterial({ map: createBrushedSteelTexture(1, 2), color: '#b4c0ce', metalness: 0.86, roughness: 0.24 });
  const elevDarkMat = createMaterial({ color: '#141922', metalness: 0.55, roughness: 0.36 });
  const elevCallAmberMat = createMaterial({ color: '#ffdf9e', emissive: '#ffae34', emissiveIntensity: 2.2 });
  const elevCallCyanMat = createMaterial({ color: '#bae6fd', emissive: '#22d3ee', emissiveIntensity: 2.3 });
  const intGoldMat = createMaterial({ color: '#f5c542', metalness: 0.92, roughness: 0.16 });
  const intVelvetMat = createMaterial({ color: '#7f1d1d', roughness: 0.86 });
  const intPoolMat = createMaterial({ color: '#2dd4bf', emissive: '#0d9488', emissiveIntensity: 0.55, roughness: 0.08, metalness: 0.38 });
  const intNeonPink = createMaterial({ color: '#fbcfe8', emissive: '#ec4899', emissiveIntensity: 2.3 });
  const intNeonCyan = createMaterial({ color: '#bae6fd', emissive: '#22d3ee', emissiveIntensity: 2.3 });
  const intNeonViolet = createMaterial({ color: '#ddd6fe', emissive: '#a855f7', emissiveIntensity: 2.2 });
  const intNeonMint = createMaterial({ color: '#bbf7d0', emissive: '#34d399', emissiveIntensity: 2.1 });
  const intSkyWindowMat = createMaterial({ color: '#0f2042', emissive: '#2563eb', emissiveIntensity: 0.65, roughness: 0.1, metalness: 0.6 });
  const intAuroraWindowMat = createMaterial({ color: '#0b2b36', emissive: '#14b8a6', emissiveIntensity: 0.78, roughness: 0.1, metalness: 0.6 });

  const interiorAnims = {
    clockGears: [],
    clockPendulum: null,
    lighthouseLens: null,
    miniTrain: null,
    djBars: [],
    discoPrism: null,
    museumSculpture: null,
    bowlingBall: null,
    bowlingPins: [],
    bowlingTimer: 0,
    bowlingActive: false,
    cinemaScreenMat: null,
    cinemaReelIdx: 0,
    clubPulseTimer: 0
  };

  function buildInteriorRoom(id, centerZ, title, cfg) {
    const rw = cfg.width || 14;
    const rh = cfg.height || 4.6;
    const rd = cfg.depth || 14;
    const cx = 500;
    const room = new Node3D().setPos(cx, 0, centerZ);
    room.visible = false; // Hidden while outdoors or in other rooms for blazing 60 FPS!

    const flMat = createMaterial({
      map: cfg.floorMap || null,
      color: cfg.floor,
      roughness: cfg.floorRough ?? 0.45,
      metalness: cfg.floorMetal ?? 0.14,
      bumpScale: cfg.floorMap ? 0.44 : 0.0,
      doubleSided: true,
      castShadow: false
    });
    const wlMat = createMaterial({ map: cfg.wallMap || null, color: cfg.wall, roughness: 0.76, bumpScale: cfg.wallMap ? 0.38 : 0.0, doubleSided: true, castShadow: false });
    const ceilMat = createMaterial({ color: cfg.ceiling, roughness: 0.68, doubleSided: true, castShadow: false });
    const trimAccentMat = createMaterial({ color: '#1a1e26', roughness: 0.45, metalness: 0.35, doubleSided: true, castShadow: false });

    // Floor, Ceiling, Architectural Crown/Baseboard Molding, Ceiling Coffer Beams & 4 Solid Interior Walls!
    room.add(new Mesh3D(geoBox(rw, 0.16, rd), flMat).setPos(0, 0, 0));
    room.add(new Mesh3D(geoBox(rw, 0.2, rd), ceilMat).setPos(0, rh, 0));
    room.add(new Mesh3D(geoBox(rw, rh, 0.28), wlMat).setPos(0, rh * 0.5, -rd * 0.5));
    room.add(new Mesh3D(geoBox(rw, rh, 0.28), wlMat).setPos(0, rh * 0.5, rd * 0.5));
    room.add(new Mesh3D(geoBox(0.28, rh, rd), wlMat).setPos(rw * 0.5, rh * 0.5, 0));
    // Architectural baseboard & crown trim + recessed ceiling beams (upgraded luxury visuals!)
    room.add(new Mesh3D(geoBox(rw, 0.22, 0.34), trimAccentMat).setPos(0, 0.18, -rd * 0.5));
    room.add(new Mesh3D(geoBox(rw, 0.22, 0.34), trimAccentMat).setPos(0, 0.18, rd * 0.5));
    room.add(new Mesh3D(geoBox(0.34, 0.22, rd), trimAccentMat).setPos(rw * 0.5, 0.18, 0));
    [-rd * 0.25, rd * 0.25].forEach((bz) => {
      room.add(new Mesh3D(geoBox(rw - 0.4, 0.18, 0.26), trimAccentMat).setPos(0, rh - 0.14, bz));
    });

    if (cfg.elevator) {
      // Split West Wall cleanly around the real walk-in 3D Elevator Doorway!
      const ez = cfg.elevator.localZ ?? 2.2;
      const doorHalf = 1.15;
      const doorH = 2.88;
      const nLen = (ez - doorHalf) - (-rd * 0.5);
      const sLen = (rd * 0.5) - (ez + doorHalf);
      if (nLen > 0.1) room.add(new Mesh3D(geoBox(0.28, rh, nLen), wlMat).setPos(-rw * 0.5, rh * 0.5, -rd * 0.5 + nLen * 0.5));
      if (sLen > 0.1) room.add(new Mesh3D(geoBox(0.28, rh, sLen), wlMat).setPos(-rw * 0.5, rh * 0.5, ez + doorHalf + sLen * 0.5));
      room.add(new Mesh3D(geoBox(0.28, rh - doorH, doorHalf * 2 + 0.2), wlMat).setPos(-rw * 0.5, doorH + (rh - doorH) * 0.5, ez));
    } else {
      room.add(new Mesh3D(geoBox(0.28, rh, rd), wlMat).setPos(-rw * 0.5, rh * 0.5, 0));
      room.add(new Mesh3D(geoBox(0.34, 0.22, rd), trimAccentMat).setPos(-rw * 0.5, 0.18, 0));
    }

    // Recessed overhead lighting + warm room point lights
    const lStrip = createMaterial({ color: '#fff8e8', emissive: cfg.lightColor, emissiveIntensity: 2.0 });
    [-rw * 0.23, rw * 0.23].forEach((lx) => {
      room.add(new Mesh3D(geoBox(0.35, 0.08, rd * 0.62), lStrip).setPos(lx, rh - 0.12, 0));
    });
    room.add(new PointLight3D(cfg.lightColor, 14, 24).setPos(0, rh - 0.6, 0));
    room.add(new PointLight3D(cfg.accentColor, 9, 18).setPos(0, rh - 1.0, -rd * 0.32));

    // Glowing Wall Sign (dynamically updates via setSignTitle to match the exact street building you entered!)
    const signTex = createStorefrontSignTexture(title, cfg.subtitle, cfg.signBg, cfg.accentColor);
    const signMat = createMaterial({ map: signTex, emissiveMap: signTex, emissive: '#ffffff', emissiveIntensity: 0.85, doubleSided: true });
    const signTexCache = new Map([[title.toUpperCase(), signTex]]);
    room.add(new Mesh3D(geoPlane(6.8, 1.8), signMat).setPos(0, Math.min(3.35, rh - 1.15), -rd * 0.5 + 0.22));
    if (!cfg.noStreetExit) {
      room.add(new Mesh3D(geoBox(2.4, 2.8, 0.18), exitDoorMat).setPos(0, 1.48, rd * 0.5 - 0.18));
    } else {
      // Upper Floor Panoramic Skyline / Aurora Window on South Wall!
      const winMat = cfg.windowStyle === 'aurora' ? intAuroraWindowMat : intSkyWindowMat;
      room.add(new Mesh3D(geoBox(rw - 2.6, 2.75, 0.16), winMat).setPos(0, 2.15, rd * 0.5 - 0.2));
      [-3.2, 0, 3.2].forEach((mx) => room.add(new Mesh3D(geoBox(0.14, 2.8, 0.22), elevDarkMat).setPos(mx, 2.15, rd * 0.5 - 0.22)));
      for (let wi = -5; wi <= 5; wi++) {
        const dotMat = (wi % 2 === 0) ? elevCallAmberMat : (cfg.windowStyle === 'aurora' ? intNeonMint : elevCallCyanMat);
        room.add(new Mesh3D(geoBox(0.32, 0.14 + Math.abs(wi % 3) * 0.18, 0.05), dotMat).setPos(wi * 0.95, 1.3 + ((wi + 5) % 4) * 0.42, rd * 0.5 - 0.29));
      }
    }

    // Custom Room Furnishings, REAL WALK-IN 3D RIDEABLE ELEVATOR CAB & Interactive [E] Props!
    const roomColliders = [];
    const roomProps = [];
    let elevatorInfo = null;

    if (cfg.elevator) {
      const eStyle = cfg.elevator.style || 'brass';
      const frameMat = eStyle === 'cyber' ? intNeonCyan : (eStyle === 'brass' ? elevBrassMat : elevSteelMat);
      const doorMat = eStyle === 'cyber' ? elevDarkMat : elevSteelMat;
      const cabWallMat = eStyle === 'cyber'
        ? createMaterial({ color: '#101b30', roughness: 0.24, metalness: 0.65, doubleSided: true })
        : createMaterial({ map: intWoodTex, color: '#6b4228', roughness: 0.42, metalness: 0.18, doubleSided: true });
      const mirrorMat = createMaterial({ color: '#b8cde0', roughness: 0.06, metalness: 0.92, doubleSided: true });
      const callMat = eStyle === 'cyber' ? elevCallCyanMat : elevCallAmberMat;
      const ez = cfg.elevator.localZ ?? 2.2;
      const ex = -rw * 0.5;
      const cabD = 2.65; // Walk-in depth along -X
      const cabW = 2.85; // Width along Z
      const cabH = 3.05;

      // Exterior Doorway Jambs + Overhead Digital Floor Header + Exterior Call Button
      room.add(new Mesh3D(geoBox(0.36, 3.05, 0.22), frameMat).setPos(ex + 0.06, 1.56, ez - 1.22));
      room.add(new Mesh3D(geoBox(0.36, 3.05, 0.22), frameMat).setPos(ex + 0.06, 1.56, ez + 1.22));
      room.add(new Mesh3D(geoBox(0.38, 0.28, 2.7), frameMat).setPos(ex + 0.06, 3.02, ez));
      const flTex = createStorefrontSignTexture(cfg.elevator.floorLabel || 'ELEVATOR · 5 FLOORS', 'WALK INSIDE · PRESS E TO RIDE', '#0d1118', eStyle === 'cyber' ? '#22d3ee' : '#ffae34');
      room.add(new Mesh3D(geoPlane(2.45, 0.62), createMaterial({ map: flTex, emissiveMap: flTex, emissive: '#ffffff', emissiveIntensity: 0.96, doubleSided: true })).setPos(ex + 0.28, 3.56, ez).setRot(0, Math.PI * 0.5, 0));
      room.add(new Mesh3D(geoBox(0.14, 0.52, 0.28), elevDarkMat).setPos(ex + 0.16, 1.38, ez + 1.56));
      room.add(new Mesh3D(geoBox(0.16, 0.14, 0.14), callMat).setPos(ex + 0.18, 1.46, ez + 1.56));

      // REAL WALK-IN 3D ELEVATOR CAB (Polished Floor, Paneled Walls, Mirror, Handrails, Ceiling Light & 1-5 Floor Buttons!)
      const cabNode = new Node3D().setPos(ex - cabD * 0.5, 0, ez);
      cabNode.add(new Mesh3D(geoBox(cabD + 0.2, 0.16, cabW), createMaterial({ map: intMarbleTex, color: '#dce4ec', roughness: 0.18, doubleSided: true })).setPos(0, 0, 0));
      cabNode.add(new Mesh3D(geoBox(cabD + 0.2, 0.18, cabW), createMaterial({ color: '#1b202a', roughness: 0.5, doubleSided: true })).setPos(0, cabH, 0));
      // Warm Glowing Recessed Elevator Ceiling Light Panel!
      cabNode.add(new Mesh3D(geoBox(1.6, 0.06, 1.8), createMaterial({ color: '#fff8e8', emissive: eStyle === 'cyber' ? '#22d3ee' : '#ffd584', emissiveIntensity: 2.2 })).setPos(0, cabH - 0.1, 0));
      // Back Wall + Full-Width Polished Vanity Mirror!
      cabNode.add(new Mesh3D(geoBox(0.18, cabH, cabW), cabWallMat).setPos(-cabD * 0.5, cabH * 0.5, 0));
      cabNode.add(new Mesh3D(geoBox(0.06, 1.75, 2.05), mirrorMat).setPos(-cabD * 0.5 + 0.12, 1.65, 0));
      // North & South Side Walls + Brass/Cyber Safety Handrails!
      cabNode.add(new Mesh3D(geoBox(cabD, cabH, 0.18), cabWallMat).setPos(0, cabH * 0.5, -cabW * 0.5));
      cabNode.add(new Mesh3D(geoBox(cabD, cabH, 0.18), cabWallMat).setPos(0, cabH * 0.5, cabW * 0.5));
      cabNode.add(new Mesh3D(geoCylinder(0.035, 0.035, cabW - 0.4, 8), frameMat).setPos(-cabD * 0.5 + 0.22, 1.02, 0).setRot(Math.PI * 0.5, 0, 0));
      cabNode.add(new Mesh3D(geoCylinder(0.035, 0.035, cabD - 0.5, 8), frameMat).setPos(0, 1.02, -cabW * 0.5 + 0.22).setRot(0, 0, Math.PI * 0.5));
      cabNode.add(new Mesh3D(geoCylinder(0.035, 0.035, cabD - 0.5, 8), frameMat).setPos(0, 1.02, cabW * 0.5 - 0.22).setRot(0, 0, Math.PI * 0.5));
      // Interior 5-Floor Illuminated Button Console inside the Elevator Cab (South-East corner)!
      cabNode.add(new Mesh3D(geoBox(0.42, 0.92, 0.12), elevDarkMat).setPos(cabD * 0.5 - 0.42, 1.38, cabW * 0.5 - 0.14));
      for (let bi = 0; bi < 5; bi++) {
        cabNode.add(new Mesh3D(geoSphere(0.042, 8, 6), callMat).setPos(cabD * 0.5 - 0.42, 1.08 + bi * 0.15, cabW * 0.5 - 0.20));
      }
      cabNode.add(new PointLight3D(eStyle === 'cyber' ? '#38bdf8' : '#ffe099', 9, 10).setPos(0, 2.55, 0));
      room.add(cabNode);

      // Twin Animated 3D Sliding Metallic Elevator Doors (slide wide open so you can literally walk inside!)
      const leftDoor = new Mesh3D(geoBox(0.14, 2.82, 1.12), doorMat).setPos(ex - 0.04, 1.48, ez - 0.56);
      const rightDoor = new Mesh3D(geoBox(0.14, 2.82, 1.12), doorMat).setPos(ex - 0.04, 1.48, ez + 0.56);
      room.add(leftDoor, rightDoor);

      elevatorInfo = {
        x: cx + ex + 1.15,
        z: centerZ + ez,
        cabCenterX: cx + ex - cabD * 0.5,
        cabCenterZ: centerZ + ez,
        cabBounds: {
          minX: cx + ex - cabD + 0.42,
          maxX: cx + ex + 0.85,
          minZ: centerZ + ez - 1.02,
          maxZ: centerZ + ez + 1.02
        },
        doorX: cx + ex,
        doorZMin: centerZ + ez - 1.02,
        doorZMax: centerZ + ez + 1.02,
        spawnX: cx + ex - cabD * 0.5,
        spawnZ: centerZ + ez,
        spawnYaw: Math.PI * 0.5,
        style: eStyle,
        floorLabel: cfg.elevator.floorLabel || 'FLOOR 01',
        floors: cfg.elevator.floors,
        cabNode,
        leftDoor,
        rightDoor,
        baseEz: ez,
        doorProgress: 1.0, // Open on arrival so you can walk straight in/out!
        doorTarget: 1.0
      };
    }

    if (cfg.populate) cfg.populate(room, cx, centerZ, roomColliders, roomProps);

    intGroup.add(room);
    interiors[id] = {
      id,
      title,
      node: room,
      noStreetExit: Boolean(cfg.noStreetExit),
      floorLabel: cfg.elevator ? cfg.elevator.floorLabel : null,
      elevator: elevatorInfo,
      props: roomProps,
      bounds: { minX: cx - rw * 0.5 + 0.8, maxX: cx + rw * 0.5 - 0.8, minZ: centerZ - rd * 0.5 + 0.8, maxZ: centerZ + rd * 0.5 - 0.8 },
      spawn: cfg.spawnLocal ? { x: cx + cfg.spawnLocal.x, y: 0.08, z: centerZ + cfg.spawnLocal.z } : { x: cx, y: 0.08, z: centerZ + rd * 0.5 - 2.4 },
      exitPos: { x: cx, z: centerZ + rd * 0.5 - 0.9 },
      colliders: roomColliders,
      setSignTitle(customTitle) {
        const key = (customTitle || title).toUpperCase();
        let tex = signTexCache.get(key);
        if (!tex) {
          tex = createStorefrontSignTexture(key, cfg.subtitle, cfg.signBg, cfg.accentColor);
          signTexCache.set(key, tex);
        }
        signMat.map = tex;
        signMat.emissiveMap = tex;
      }
    };
  }

  const intWoodTex = createWoodPlankTexture('#6c482e', 3, 3);
  const intMarbleTex = createMarbleTexture('#dce2e9', '#6e7c90', 3, 3);
  const intWallTex = createConcreteTexture('#c8ccd2', 2, 1);

  // ALL 5 FLOORS ON EVERY SINGLE MULTI-STORY ELEVATOR!
  const GRAND_HOTEL_FLOORS = [
    { floorNum: '01', label: 'Grand Lobby & Concierge', sub: 'Street Exit · Lounge · Bell', interiorId: 'hotel-lobby' },
    { floorNum: '02', label: 'Presidential Sky Suite', sub: 'King Bed · Jacuzzi · Minibar', interiorId: 'hotel-suite' },
    { floorNum: '03', label: 'Rooftop Infinity Pool & Live DJ Skybar', sub: 'Heated Pool · Live Beat Pad', interiorId: 'hotel-rooftop' }
  ];
  const CYBER_HOTEL_FLOORS = [
    { floorNum: '01', label: 'Prism Neon Atrium', sub: 'Street Exit · Hologram Lobby', interiorId: 'cyber-hotel-lobby' },
    { floorNum: '02', label: 'Cyber Executive Sky-Suite', sub: 'Neon Canopy Bed · Holo Lounge', interiorId: 'cyber-hotel-suite' },
    { floorNum: '03', label: 'Aurora Rooftop Pool & Skybar', sub: 'Infinity Pool · Live DJ Pad', interiorId: 'cyber-hotel-rooftop' }
  ];
  const BANK_TOWER_FLOORS = [
    { floorNum: '01', label: 'Metro Tower Marble Atrium', sub: 'Street Exit · Security Desk', interiorId: 'bank' },
    { floorNum: 'B1', label: 'Subterranean 24K Gold Bullion Vault', sub: 'Blast Door · Gold Reserve', interiorId: 'bank-vault' },
    { floorNum: '03', label: 'Live Stock Market Trading Floor', sub: 'Buy/Sell Live Stocks · Market Bell', interiorId: 'bank-penthouse' }
  ];
  const TRANSIT_HQ_FLOORS = [
    { floorNum: '01', label: 'Signal Control Operations', sub: 'Street Exit · Rail Telemetry', interiorId: 'hq' },
    { floorNum: '02', label: 'Holographic 12-Station Observatory', sub: 'Live 3D Mini-2066A Table', interiorId: 'hq-observatory' }
  ];
  const APT_TOWER_FLOORS = [
    { floorNum: '01', label: 'Residential Mailroom Lobby', sub: 'Street Exit · Parcel Lockers', interiorId: 'apt-lobby' },
    { floorNum: '02', label: 'Penthouse Gamer & Synth Loft', sub: 'RGB Desk · Mini-Fridge · Sofa', interiorId: 'apt-loft' },
    { floorNum: '03', label: 'Rooftop Botanical Conservatory', sub: 'Glass Greenhouse · Koi Pond', interiorId: 'apt-garden' }
  ];
  const CLOCKTOWER_FLOORS = [
    { floorNum: '01', label: 'Clockwork Gear Chamber', sub: 'Street Exit · Giant Brass Gears', interiorId: 'clocktower' },
    { floorNum: '02', label: 'Great Bell Belfry Deck', sub: 'Tollable Bronze Station Bell', interiorId: 'clocktower-belfry' }
  ];
  const LIGHTHOUSE_FLOORS = [
    { floorNum: '01', label: 'Lighthouse Keeper Quarters', sub: 'Pier Exit · Nautical Charts', interiorId: 'lighthouse' },
    { floorNum: '02', label: 'Fresnel Lantern Room & Foghorn', sub: 'Spinning Beacon · Bay Foghorn', interiorId: 'lighthouse-top' }
  ];

  // REAL 3D SERVED FOOD ASSETS BUILDER (Pop onto restaurant counters when ordered, consumed when eaten!)
  const servedFoods = {};
  const foodPlateMat = createMaterial({ color: '#f8fafc', roughness: 0.22, metalness: 0.08 });
  const foodCeramicRed = createMaterial({ color: '#991b1b', roughness: 0.25 });
  const foodBrothMat = createMaterial({ color: '#d97706', emissive: '#b45309', emissiveIntensity: 0.2, roughness: 0.12 });
  const foodNoodleMat = createMaterial({ color: '#fde68a', roughness: 0.65 });
  const foodSalmonMat = createMaterial({ color: '#fb7185', roughness: 0.22 });
  const foodTunaMat = createMaterial({ color: '#dc2626', roughness: 0.22 });
  const foodNoriMat = createMaterial({ color: '#14261c', roughness: 0.85 });
  const foodPancakeMat = createMaterial({ color: '#c6833e', roughness: 0.72 });
  const foodButterMat = createMaterial({ color: '#fef08a', roughness: 0.35 });
  const foodSyrupMat = createMaterial({ color: '#78350f', roughness: 0.12, metalness: 0.25 });
  const foodShakeMat = createMaterial({ color: '#f9a8d4', roughness: 0.28 });

  function addServedFoodToRoom(room, foodId, lx, ly, lz, kind) {
    const g = new Node3D().setPos(lx, ly, lz);
    g.visible = false;
    if (kind === 'ramen') {
      g.add(new Mesh3D(geoCylinder(0.28, 0.18, 0.20, 14), foodCeramicRed).setPos(0, 0.10, 0));
      g.add(new Mesh3D(geoCylinder(0.24, 0.24, 0.03, 14), foodBrothMat).setPos(0, 0.17, 0));
      g.add(new Mesh3D(geoSphere(0.14, 10, 8), foodNoodleMat).setPos(-0.04, 0.18, 0.02).setScale(1.2, 0.35, 1.0));
      g.add(new Mesh3D(geoCylinder(0.08, 0.08, 0.03, 10), foodPlateMat).setPos(0.09, 0.19, -0.05));
      g.add(new Mesh3D(geoSphere(0.045, 8, 6), yuzuMat).setPos(0.09, 0.21, -0.05)); // Soft-boiled egg yolk!
      g.add(new Mesh3D(geoBox(0.09, 0.02, 0.11), createMaterial({ color: '#9a3412', roughness: 0.5 })).setPos(-0.08, 0.20, -0.07)); // Chashu pork
      g.add(new Mesh3D(geoBox(0.36, 0.015, 0.015), warmTimberMat).setPos(0.08, 0.22, 0.12).setRot(0, 0.28, 0)); // Chopsticks
      g.add(new Mesh3D(geoBox(0.36, 0.015, 0.015), warmTimberMat).setPos(0.08, 0.22, 0.16).setRot(0, 0.22, 0));
    } else if (kind === 'sushi') {
      // Cedar geta sushi board + 4 glossy Salmon & Tuna Nigiri + Wasabi!
      g.add(new Mesh3D(geoBox(0.68, 0.05, 0.36), warmTimberMat).setPos(0, 0.04, 0));
      [-0.22, -0.07, 0.08, 0.23].forEach((sx, si) => {
        g.add(new Mesh3D(geoBox(0.10, 0.06, 0.18), foodPlateMat).setPos(sx, 0.09, 0)); // Sushi rice
        g.add(new Mesh3D(geoBox(0.11, 0.035, 0.20), si % 2 === 0 ? foodSalmonMat : foodTunaMat).setPos(sx, 0.13, 0)); // Fish slice
        g.add(new Mesh3D(geoBox(0.04, 0.09, 0.19), foodNoriMat).setPos(sx, 0.105, 0)); // Nori band
      });
      g.add(new Mesh3D(geoCone(0.045, 0.06, 8), createMaterial({ color: '#65a30d', roughness: 0.7 })).setPos(0.28, 0.09, -0.12)); // Wasabi
    } else if (kind === 'pancakes') {
      // White diner plate + 4 stacked golden buttermilk pancakes + butter pat + syrup!
      g.add(new Mesh3D(geoCylinder(0.32, 0.28, 0.03, 16), foodPlateMat).setPos(0, 0.02, 0));
      for (let pi = 0; pi < 4; pi++) {
        g.add(new Mesh3D(geoCylinder(0.22 - pi * 0.008, 0.22 - pi * 0.008, 0.042, 16), foodPancakeMat).setPos(0, 0.055 + pi * 0.044, 0));
      }
      g.add(new Mesh3D(geoCylinder(0.18, 0.20, 0.015, 14), foodSyrupMat).setPos(0, 0.215, 0));
      g.add(new Mesh3D(geoBox(0.08, 0.04, 0.08), foodButterMat).setPos(0, 0.24, 0));
    } else if (kind === 'milkshake') {
      // Tall fountain strawberry milkshake with whipped cream, cherry & straw!
      g.add(new Mesh3D(geoCylinder(0.11, 0.075, 0.34, 12), foodShakeMat).setPos(0, 0.17, 0));
      g.add(new Mesh3D(geoSphere(0.10, 10, 8), foodPlateMat).setPos(0, 0.35, 0)); // Whipped cream
      g.add(new Mesh3D(geoSphere(0.032, 8, 6), foodTunaMat).setPos(0.01, 0.44, 0)); // Cherry!
      g.add(new Mesh3D(geoCylinder(0.012, 0.012, 0.24, 6), foodTunaMat).setPos(0.05, 0.42, 0.02).setRot(0, 0, -0.22)); // Straw
    } else if (kind === 'coffee') {
      // Espresso latte cup + saucer + golden butter croissant on walnut tray!
      g.add(new Mesh3D(geoBox(0.58, 0.03, 0.36), warmTimberMat).setPos(0, 0.02, 0));
      g.add(new Mesh3D(geoCylinder(0.14, 0.12, 0.02, 12), foodPlateMat).setPos(-0.13, 0.045, 0));
      g.add(new Mesh3D(geoCylinder(0.09, 0.07, 0.13, 12), foodPlateMat).setPos(-0.13, 0.11, 0));
      g.add(new Mesh3D(geoCylinder(0.08, 0.08, 0.02, 12), foodPancakeMat).setPos(-0.13, 0.17, 0)); // Latte crema
      g.add(new Mesh3D(geoSphere(0.11, 10, 8), foodPancakeMat).setPos(0.14, 0.08, 0).setScale(1.35, 0.62, 0.78)); // Croissant
    } else if (kind === 'cider') {
      // Spiced cider mug + cinnamon stick + 2 golden apple cider donuts!
      g.add(new Mesh3D(geoBox(0.62, 0.03, 0.36), warmTimberMat).setPos(0, 0.02, 0));
      g.add(new Mesh3D(geoCylinder(0.095, 0.085, 0.18, 12), foodCeramicRed).setPos(-0.15, 0.11, 0));
      g.add(new Mesh3D(geoCylinder(0.082, 0.082, 0.02, 12), foodBrothMat).setPos(-0.15, 0.19, 0));
      g.add(new Mesh3D(geoCylinder(0.09, 0.09, 0.055, 12), foodPancakeMat).setPos(0.12, 0.06, -0.05));
      g.add(new Mesh3D(geoCylinder(0.09, 0.09, 0.055, 12), foodPancakeMat).setPos(0.16, 0.11, 0.05));
    } else if (kind === 'popcorn') {
      // Striped cinema popcorn tub overflowing with golden kernels!
      g.add(new Mesh3D(geoCylinder(0.17, 0.13, 0.32, 12), foodTunaMat).setPos(0, 0.16, 0));
      g.add(new Mesh3D(geoCylinder(0.16, 0.14, 0.10, 12), foodPlateMat).setPos(0, 0.16, 0));
      for (let ki = 0; ki < 7; ki++) {
        const ka = (ki / 7) * Math.PI * 2;
        g.add(new Mesh3D(geoSphere(0.055, 8, 6), foodButterMat).setPos(Math.cos(ka) * 0.08, 0.33 + (ki % 2) * 0.03, Math.sin(ka) * 0.08));
      }
    } else if (kind === 'lemonade') {
      // Frosted glass of golden citrus lemonade + lemon wheel + striped straw + coaster!
      const lemLiquidMat = createMaterial({ color: '#facc15', emissive: '#eab308', emissiveIntensity: 0.22, roughness: 0.14 });
      g.add(new Mesh3D(geoCylinder(0.14, 0.14, 0.02, 12), warmTimberMat).setPos(0, 0.01, 0));
      g.add(new Mesh3D(geoCylinder(0.105, 0.082, 0.30, 14), lemLiquidMat).setPos(0, 0.17, 0));
      g.add(new Mesh3D(geoCylinder(0.11, 0.11, 0.04, 14), foodPlateMat).setPos(0, 0.31, 0)); // Ice rim
      g.add(new Mesh3D(geoCylinder(0.065, 0.065, 0.018, 12), foodButterMat).setPos(0.09, 0.32, 0).setRot(0, 0, 1.1)); // Lemon slice
      g.add(new Mesh3D(geoCylinder(0.012, 0.012, 0.24, 6), foodTunaMat).setPos(-0.04, 0.36, 0.02).setRot(0, 0, 0.22)); // Straw
    } else if (kind === 'lobster-roll') {
      // Paper boat tray + toasted split-top brioche bun + buttered red lobster chunks + lemon wedge!
      const bunMat = createMaterial({ color: '#d99142', roughness: 0.72 });
      const lobsterMat = createMaterial({ color: '#ef4444', roughness: 0.28 });
      const herbMat = createMaterial({ color: '#22c55e', roughness: 0.75 });
      g.add(new Mesh3D(geoBox(0.56, 0.04, 0.30), foodPlateMat).setPos(0, 0.02, 0)); // Paper boat tray
      g.add(new Mesh3D(geoBox(0.44, 0.13, 0.16), bunMat).setPos(0, 0.10, 0)); // Toasted brioche bun
      [-0.14, -0.04, 0.06, 0.15].forEach((ox, li) => {
        g.add(new Mesh3D(geoSphere(0.068, 9, 7), li % 2 === 0 ? lobsterMat : foodSalmonMat).setPos(ox, 0.18 + (li % 2) * 0.018, 0).setScale(1.15, 0.75, 0.9));
      });
      g.add(new Mesh3D(geoBox(0.28, 0.018, 0.06), herbMat).setPos(0, 0.22, 0)); // Chives garnish
      g.add(new Mesh3D(geoSphere(0.055, 8, 6), foodButterMat).setPos(0.22, 0.07, 0.08).setScale(1.1, 0.65, 0.7)); // Lemon wedge
    } else if (kind === 'street-tacos') {
      // Foil street tray + 2 loaded golden corn tacos + salted soft pretzel!
      const foilMat = createMaterial({ color: '#cbd5e1', metalness: 0.65, roughness: 0.28 });
      const shellMat = createMaterial({ color: '#eab308', roughness: 0.72 });
      const salsaMat = createMaterial({ color: '#dc2626', roughness: 0.4 });
      const limeMat = createMaterial({ color: '#4ade80', roughness: 0.55 });
      g.add(new Mesh3D(geoBox(0.66, 0.03, 0.40), foilMat).setPos(0, 0.02, 0));
      [-0.14, 0.04].forEach((tx) => {
        g.add(new Mesh3D(geoBox(0.11, 0.14, 0.24), shellMat).setPos(tx, 0.10, 0));
        g.add(new Mesh3D(geoBox(0.08, 0.06, 0.22), salsaMat).setPos(tx, 0.17, 0));
        g.add(new Mesh3D(geoBox(0.06, 0.03, 0.20), limeMat).setPos(tx, 0.20, 0));
      });
      // Soft pretzel next to the tacos
      g.add(new Mesh3D(geoCylinder(0.10, 0.10, 0.045, 12), foodPancakeMat).setPos(0.21, 0.06, 0.04));
      g.add(new Mesh3D(geoSphere(0.042, 8, 6), limeMat).setPos(0.22, 0.06, -0.12)); // Lime wedge
    } else if (kind === 'gelato') {
      // Waffle cone stand + 3 stacked scoops (espresso, cream, pistachio) + dark chocolate drizzle!
      const coneMat = createMaterial({ color: '#c6833e', roughness: 0.78 });
      const espressoMat = createMaterial({ color: '#5c3a21', roughness: 0.35 });
      const pistachioMat = createMaterial({ color: '#86efac', roughness: 0.35 });
      g.add(new Mesh3D(geoCylinder(0.12, 0.14, 0.03, 12), foodPlateMat).setPos(0, 0.02, 0));
      g.add(new Mesh3D(geoCone(0.085, 0.24, 12), coneMat).setPos(0, 0.14, 0).setRot(Math.PI, 0, 0));
      g.add(new Mesh3D(geoSphere(0.082, 10, 8), espressoMat).setPos(0, 0.29, 0));
      g.add(new Mesh3D(geoSphere(0.074, 10, 8), foodPlateMat).setPos(0.01, 0.39, 0));
      g.add(new Mesh3D(geoSphere(0.065, 10, 8), pistachioMat).setPos(-0.01, 0.48, 0));
    } else if (kind === 'marshmallows') {
      // Steaming alpine cocoa mug + 2 toasted marshmallow skewers on a log slab!
      const cocoaMat = createMaterial({ color: '#451a03', roughness: 0.18 });
      const toastMat = createMaterial({ color: '#fef3c7', roughness: 0.65 });
      g.add(new Mesh3D(geoCylinder(0.32, 0.34, 0.05, 12), warmTimberMat).setPos(0, 0.03, 0));
      g.add(new Mesh3D(geoCylinder(0.10, 0.09, 0.19, 12), foodCeramicRed).setPos(-0.12, 0.14, 0));
      g.add(new Mesh3D(geoCylinder(0.085, 0.085, 0.02, 12), cocoaMat).setPos(-0.12, 0.23, 0));
      [0.06, 0.16].forEach((mx, mi) => {
        g.add(new Mesh3D(geoCylinder(0.012, 0.012, 0.34, 6), warmTimberMat).setPos(mx, 0.18, mi * 0.06 - 0.03).setRot(0, 0, -0.25));
        g.add(new Mesh3D(geoCylinder(0.042, 0.042, 0.075, 10), toastMat).setPos(mx + 0.04, 0.32, mi * 0.06 - 0.03).setRot(0, 0, -0.25));
      });
    }
    room.add(g);
    servedFoods[foodId] = { node: g, served: false };
    return g;
  }

  // Mount real 3D served food & drink assets onto EVERY outdoor recharge station counter!
  addServedFoodToRoom(landmarksGroup, 'outdoor-cider-press', 18.5, 1.31, 6.5, 'cider');
  addServedFoodToRoom(root, 'outdoor-lemonade-shop', 11.75, 1.18, 184.35, 'lemonade');
  addServedFoodToRoom(landmarksGroup, 'outdoor-yuzu-stand', 14.5, 1.07, 706.0, 'lemonade');
  addServedFoodToRoom(landmarksGroup, 'outdoor-lobster-roll', 16.5, 1.28, 1068.0, 'lobster-roll');
  addServedFoodToRoom(landmarksGroup, 'outdoor-street-food', 30.5, 1.53, 1435.0, 'street-tacos');
  addServedFoodToRoom(landmarksGroup, 'outdoor-gelato', 31.5, 1.36, 1814.0, 'gelato');
  addServedFoodToRoom(landmarksGroup, 'outdoor-bonfire', -15.0, 0.14, 2530.4, 'marshmallows');

  // 1. Apex Coffee Roasters Interior (z = 0) — + Walk-in Elevator + Real 3D Served Latte & Croissant!
  buildInteriorRoom('coffee', 0, 'APEX COFFEE ROASTERS', {
    subtitle: 'ARTISAN ESPRESSO · FRESH CROISSANTS',
    floor: '#b89476', floorMap: intWoodTex, wall: '#463228', wallMap: intWallTex, ceiling: '#1e1714',
    lightColor: '#ffd699', accentColor: '#ffae34', signBg: '#1c120d',
    populate(room, cx, cz, cols, props) {
      const counterMat = createMaterial({ map: intWoodTex, color: '#9c6b46', roughness: 0.55, bumpScale: 0.42 });
      const chromeMat = createMaterial({ map: createBrushedSteelTexture(1, 1), color: '#d8e0e8', metalness: 0.90, roughness: 0.16 });
      room.add(new Mesh3D(geoBox(6.8, 1.05, 1.2), counterMat).setPos(0, 0.6, -2.8));
      cols.push({ minX: cx - 3.6, maxX: cx + 3.6, minZ: cz - 3.55, maxZ: cz - 2.05 });
      room.add(new Mesh3D(geoBox(1.4, 0.72, 0.65), chromeMat).setPos(-1.6, 1.48, -2.8));
      room.add(new Mesh3D(geoBox(1.1, 0.55, 0.6), createMaterial({ color: '#fde68a', transparent: true, opacity: 0.65 })).setPos(1.5, 1.4, -2.8));
      [-4.2, 4.2].forEach((tx) => {
        [-0.5, 2.8].forEach((tz) => {
          if (tx < 0 && tz > 0) return; // Clear space in front of West-wall Elevator!
          room.add(new Mesh3D(geoCylinder(0.65, 0.65, 0.08, 12), counterMat).setPos(tx, 0.82, tz));
          room.add(new Mesh3D(geoCylinder(0.08, 0.12, 0.78, 8), ironMat).setPos(tx, 0.42, tz));
          cols.push({ minX: cx + tx - 0.82, maxX: cx + tx + 0.82, minZ: cz + tz - 0.82, maxZ: cz + tz + 0.82 });
        });
      });
      // Real 3D Served Latte Art & Butter Croissant on the espresso bar!
      addServedFoodToRoom(room, 'latte-croissant', 0.1, 1.13, -2.55, 'coffee');
      props.push({
        id: 'coffee-espresso', x: cx + 0.1, z: cz - 1.25, radius: 2.4, mood: 'is-seat',
        label: 'Order Latte Art Espresso & Butter Croissant', actionType: 'food', foodId: 'latte-croissant',
        dishName: 'Latte Art Espresso & Croissant',
        sfx: 'chime', message: 'Barista Nora served a steaming Latte Art Espresso & Butter Croissant right onto the bar!'
      });
    }
  });

  // 2. Nowhere Books & Vinyl Interior (z = 40)
  buildInteriorRoom('books', 40, 'NOWHERE BOOKS & VINYL', {
    subtitle: 'RARE EDITIONS · RECORDS',
    floor: '#9c7c62', floorMap: intWoodTex, wall: '#3c3430', wallMap: intWallTex, ceiling: '#1a1716',
    lightColor: '#ffe0a8', accentColor: '#38bdf8', signBg: '#0f172a',
    populate(room, cx, cz, cols, props) {
      const shelfMat = createMaterial({ map: intWoodTex, color: '#8a5d3b', roughness: 0.72, bumpScale: 0.4 });
      const bookCols = ['#b91c1c', '#1d4ed8', '#047857', '#d97706', '#6d28d9'];
      [-5.6, 5.6].forEach((sx) => {
        [-3.2, 0.8].forEach((sz) => {
          if (sx < 0 && sz > 0) return; // Clear space for Elevator doorway!
          room.add(new Mesh3D(geoBox(0.8, 2.8, 3.2), shelfMat).setPos(sx, 1.48, sz));
          cols.push({ minX: cx + sx - 0.62, maxX: cx + sx + 0.62, minZ: cz + sz - 1.78, maxZ: cz + sz + 1.78 });
          bookCols.forEach((col, bi) => {
            room.add(new Mesh3D(geoBox(0.86, 0.34, 2.8), createMaterial({ color: col, roughness: 0.8 })).setPos(sx, 0.55 + bi * 0.48, sz));
          });
        });
      });
      room.add(new Mesh3D(geoBox(4.8, 1.0, 1.1), shelfMat).setPos(0, 0.58, -2.8));
      room.add(new Mesh3D(geoBox(0.82, 0.14, 0.64), elevDarkMat).setPos(1.5, 1.15, -2.8));
      room.add(new Mesh3D(geoCylinder(0.24, 0.24, 0.04, 14), ironMat).setPos(1.5, 1.24, -2.8));
      cols.push({ minX: cx - 2.6, maxX: cx + 2.6, minZ: cz - 3.55, maxZ: cz - 2.05 });
      props.push({
        id: 'books-vinyl', x: cx + 1.5, z: cz - 1.2, radius: 2.3, mood: 'is-kiosk',
        label: 'Spin 1968 Nowhere Jazz Pressing', actionType: 'jukebox',
        sfx: 'jazz', message: 'Warm crackle of rare vinyl fills the bookshop stacks.'
      });
    }
  });

  // 3. Metro Bank & Skyscraper Atrium Lobby (z = 80) — NOW WITH WORKING ELEVATOR (B1 Vault / 01 Atrium / 40F Trading!)
  buildInteriorRoom('bank', 80, 'METRO TOWER ATRIUM', {
    subtitle: 'DOWNTOWN SKYLINE LOBBY · ELEVATOR',
    floor: '#d2dae2', floorMap: intMarbleTex, floorRough: 0.14, floorMetal: 0.25, wall: '#3c4658', wallMap: intWallTex, ceiling: '#1e2530',
    lightColor: '#e2eeff', accentColor: '#60a5fa', signBg: '#0b1324',
    elevator: { style: 'brass', floorLabel: 'FLOOR 01 · ATRIUM', floors: BANK_TOWER_FLOORS },
    populate(room, cx, cz, cols) {
      const marbleMat = createMaterial({ map: intMarbleTex, color: '#e8edf2', roughness: 0.18, metalness: 0.14, bumpScale: 0.28 });
      [-4.6, 4.6].forEach((px) => {
        [-3.5, 2.2].forEach((pz) => {
          if (px < 0 && pz > 0) return; // Clear space in front of West-wall Elevator!
          room.add(new Mesh3D(geoCylinder(0.45, 0.48, 4.5, 12), marbleMat).setPos(px, 2.3, pz));
          cols.push({ minX: cx + px - 0.66, maxX: cx + px + 0.66, minZ: cz + pz - 0.66, maxZ: cz + pz + 0.66 });
        });
      });
      room.add(new Mesh3D(geoBox(6.2, 1.1, 1.25), marbleMat).setPos(0, 0.62, -2.8));
      cols.push({ minX: cx - 3.3, maxX: cx + 3.3, minZ: cz - 3.6, maxZ: cz - 2.0 });
    }
  });

  // 4. Transit HQ Signal Operations Room (z = 120) — NOW WITH ELEVATOR TO 30F DISPATCH OBSERVATORY!
  buildInteriorRoom('hq', 120, 'TRANSIT HQ OPERATIONS', {
    subtitle: 'NOWHERE LINE TELEMETRY · 30F ELEVATOR',
    floor: '#1f242e', floorRough: 0.25, floorMetal: 0.28, wall: '#141923', ceiling: '#0e1118',
    lightColor: '#c4d8ff', accentColor: '#a855f7', signBg: '#09111f',
    elevator: { style: 'cyber', floorLabel: 'FLOOR 01 · OPS', floors: TRANSIT_HQ_FLOORS },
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
  jailColliders.push({ minX: jailCx - 4.7, maxX: jailCx - 2.1, minZ: jailCz - 5.15, maxZ: jailCz - 3.85 });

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

  jailRoom.visible = false;
  intGroup.add(jailRoom);
  interiors.jail = {
    id: 'jail',
    title: 'Nowhere County Jail',
    node: jailRoom,
    props: [],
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

  // 6. Starlight Ramen & Sushi Bar Interior (Northstar City — z = 280) — ACTUALLY SERVES 3D RAMEN & SUSHI!
  buildInteriorRoom('ramen', 280, 'STARLIGHT RAMEN & SUSHI BAR', {
    subtitle: 'MIDNIGHT BROTH · SALMON & TUNA NIGIRI',
    floor: '#382a24', floorMap: intWoodTex, wall: '#261b26', wallMap: intWallTex, ceiling: '#120d16',
    lightColor: '#ffae52', accentColor: '#ec4899', signBg: '#1b0d1a',
    populate(room, cx, cz, cols, props) {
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
      // REAL 3D SERVED FOOD ASSETS: Tonkotsu Ramen Bowl (left) + Salmon & Tuna Nigiri Sushi Platter (right)!
      addServedFoodToRoom(room, 'ramen-bowl', -1.7, 1.13, -2.25, 'ramen');
      addServedFoodToRoom(room, 'sushi-platter', 1.7, 1.13, -2.25, 'sushi');
      props.push(
        {
          id: 'ramen-bowl', x: cx - 1.7, z: cz - 0.1, radius: 2.2, mood: 'is-seat',
          label: 'Order Steaming Tonkotsu Ramen Bowl', actionType: 'food', foodId: 'ramen-bowl',
          dishName: 'Tonkotsu Ramen Bowl',
          sfx: 'chime', message: 'Chef Rina slides a steaming Tonkotsu Ramen Bowl with soft-boiled egg & chopsticks onto the bar!'
        },
        {
          id: 'sushi-platter', x: cx + 1.7, z: cz - 0.1, radius: 2.2, mood: 'is-quest',
          label: 'Order Salmon & Tuna Nigiri Sushi Platter', actionType: 'food', foodId: 'sushi-platter',
          dishName: 'Salmon & Tuna Nigiri Platter',
          sfx: 'chime', message: 'Chef Rina serves a fresh Cedar Board of Salmon & Tuna Nigiri with wasabi right in front of you!'
        }
      );
    }
  });

  // 7. Northstar Tech Arcade Interior (Northstar City — z = 330) — PLAYABLE RAIL-RUNNER REFLEX GAME!
  buildInteriorRoom('arcade', 330, 'NORTHSTAR TECH ARCADE', {
    subtitle: '24H NEON CABINETS · PLAYABLE REFLEX GAME',
    floor: '#1a2034', floorMap: intMarbleTex, wall: '#16142c', wallMap: intWallTex, ceiling: '#0b0a18',
    lightColor: '#38bdf8', accentColor: '#22d3ee', signBg: '#0b1024',
    populate(room, cx, cz, cols, props) {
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
      props.push({
        id: 'arcade-play', x: cx - 2.2, z: cz - 2.9, radius: 2.4, mood: 'is-kiosk',
        label: 'Play Rail-Runner Reflex Arcade Cabinet', actionType: 'arcade-game',
        sfx: 'arcade', message: 'Rail-Runner Reflex Cabinet booted up!'
      });
    }
  });

  // 8. Northstar Sky-Gallery Interior (Skybridge Central — z = 380, with Elevator up to Aurora Rooftop!)
  buildInteriorRoom('gallery', 380, 'NORTHSTAR SKY-GALLERY', {
    subtitle: 'OBSERVATORY LOUNGE · ELEVATOR TO SKYBAR',
    floor: '#242b3c', floorMap: intMarbleTex, wall: '#1b2436', wallMap: intWallTex, ceiling: '#0e1422',
    lightColor: '#a5b4fc', accentColor: '#a855f7', signBg: '#11162a',
    populate(room, cx, cz, cols, props) {
      const pedMat = createMaterial({ map: intMarbleTex, color: '#e2e8f0', roughness: 0.25 });
      const holoMat = createMaterial({ color: '#c084fc', emissive: '#a855f7', emissiveIntensity: 1.9, transparent: true, opacity: 0.72 });
      [-3.6, 0, 3.6].forEach((px) => {
        room.add(new Mesh3D(geoBox(1.2, 1.1, 1.2), pedMat).setPos(px, 0.62, -2.0));
        room.add(new Mesh3D(geoSphere(0.45, 12, 10), holoMat).setPos(px, 1.72, -2.0));
        cols.push({ minX: cx + px - 0.72, maxX: cx + px + 0.72, minZ: cz - 2.72, maxZ: cz - 1.28 });
      });
      props.push({
        id: 'gallery-holo', x: cx, z: cz - 0.2, radius: 2.3, mood: 'is-kiosk',
        label: 'Activate Hologram Sphere Audio Tour', actionType: 'chime',
        sfx: 'synth', message: 'Northstar Sky-Gallery Exhibit: Take the West-wall Elevator straight up to the 36F Aurora Rooftop Pool!'
      });
    }
  });

  // 9. GRAND HOTEL — FLOOR 1: GRAND LOBBY & CONCIERGE (z = 440)
  buildInteriorRoom('hotel-lobby', 440, 'GRAND HOTEL LOBBY', {
    subtitle: 'CONCIERGE · WORKING ELEVATOR TO 12F & 24F',
    width: 16, depth: 16, height: 5.0,
    floor: '#e6ded2', floorMap: intMarbleTex, floorRough: 0.14, floorMetal: 0.22, wall: '#3b2e26', wallMap: intWallTex, ceiling: '#1e1612',
    lightColor: '#ffe0a8', accentColor: '#f59e0b', signBg: '#1b140d',
    elevator: { style: 'brass', floorLabel: 'FLOOR 01 · LOBBY', floors: GRAND_HOTEL_FLOORS },
    populate(room, cx, cz, cols, props) {
      const mahogMat = createMaterial({ map: intWoodTex, color: '#5c3322', roughness: 0.48, bumpScale: 0.35 });
      const sofaMat = createMaterial({ color: '#7f1d1d', roughness: 0.85 });
      // Curved Concierge Reception Desk + Brass Bell!
      room.add(new Mesh3D(geoBox(6.8, 1.12, 1.35), mahogMat).setPos(0, 0.62, -4.0));
      room.add(new Mesh3D(geoCylinder(0.14, 0.18, 0.12, 12), intGoldMat).setPos(1.2, 1.24, -3.65));
      cols.push({ minX: cx - 3.6, maxX: cx + 3.6, minZ: cz - 4.85, maxZ: cz - 3.15 });
      // Crystal Chandelier suspended overhead
      room.add(new Mesh3D(geoCylinder(0.05, 0.05, 1.2, 6), elevBrassMat).setPos(0, 4.35, -0.5));
      room.add(new Mesh3D(geoCylinder(1.2, 0.7, 0.55, 14), createMaterial({ color: '#fff8dc', emissive: '#ffcf70', emissiveIntensity: 1.9 })).setPos(0, 3.65, -0.5));
      // Velvet Lounge Sofas + Marble Coffee Table + Brass Luggage Trolley!
      room.add(new Mesh3D(geoBox(1.4, 0.78, 3.6), sofaMat).setPos(5.4, 0.46, 0.2));
      cols.push({ minX: cx + 4.5, maxX: cx + 6.3, minZ: cz - 1.8, maxZ: cz + 2.2 });
      room.add(new Mesh3D(geoBox(1.1, 0.45, 2.2), createMaterial({ map: intMarbleTex, color: '#f1f5f9', roughness: 0.2 })).setPos(3.5, 0.3, 0.2));
      cols.push({ minX: cx + 2.8, maxX: cx + 4.2, minZ: cz - 1.0, maxZ: cz + 1.4 });
      // Brass Luggage Cart with Stacked Leather Suitcases
      room.add(new Mesh3D(geoBox(1.4, 0.14, 0.95), intVelvetMat).setPos(-3.8, 0.26, -2.0));
      room.add(new Mesh3D(geoBox(0.95, 0.62, 0.55), createMaterial({ color: '#78350f', roughness: 0.65 })).setPos(-3.8, 0.64, -2.0));
      room.add(new Mesh3D(geoBox(0.1, 1.7, 0.1), elevBrassMat).setPos(-4.4, 1.08, -2.0));
      room.add(new Mesh3D(geoBox(0.1, 1.7, 0.1), elevBrassMat).setPos(-3.2, 1.08, -2.0));
      room.add(new Mesh3D(geoBox(1.3, 0.1, 0.1), elevBrassMat).setPos(-3.8, 1.9, -2.0));
      cols.push({ minX: cx - 4.6, maxX: cx - 3.0, minZ: cz - 2.6, maxZ: cz - 1.4 });
      props.push({
        id: 'hotel-bell', x: cx + 1.2, z: cz - 2.3, radius: 2.3, mood: 'is-kiosk',
        label: 'Ring Brass Concierge Bell', actionType: 'bell',
        sfx: 'bell', message: 'DING! "Welcome to the Grand Hotel! Use our brass elevator on the west wall for the 12F Sky Suite & 24F Rooftop Infinity Pool!"'
      });
    }
  });

  // 10. GRAND HOTEL — FLOOR 12: PRESIDENTIAL SKY SUITE (z = 490)
  buildInteriorRoom('hotel-suite', 490, '12F PRESIDENTIAL SKY SUITE', {
    subtitle: 'KING BED · JACUZZI SPA · MINIBAR',
    width: 16, depth: 16, height: 4.6,
    floor: '#c4a684', floorMap: intWoodTex, wall: '#302b28', wallMap: intWallTex, ceiling: '#1a1715',
    lightColor: '#ffe6b8', accentColor: '#f59e0b', signBg: '#1b140d',
    noStreetExit: true,
    spawnLocal: { x: -5.4, z: 2.2 },
    elevator: { style: 'brass', floorLabel: 'FLOOR 12 · SUITE', floors: GRAND_HOTEL_FLOORS },
    populate(room, cx, cz, cols, props) {
      const bedMat = createMaterial({ color: '#f8fafc', roughness: 0.85 });
      const duvetMat = createMaterial({ color: '#1e3a5f', roughness: 0.82 });
      const frameMat = createMaterial({ map: intWoodTex, color: '#4c2c1c', roughness: 0.55 });
      // Plush King Bed + Headboard + Glowing Nightstands
      room.add(new Mesh3D(geoBox(3.4, 0.55, 3.6), frameMat).setPos(0.8, 0.35, -4.4));
      room.add(new Mesh3D(geoBox(3.1, 0.32, 3.3), bedMat).setPos(0.8, 0.74, -4.4));
      room.add(new Mesh3D(geoBox(3.15, 0.16, 2.2), duvetMat).setPos(0.8, 0.92, -3.85));
      room.add(new Mesh3D(geoBox(3.6, 1.65, 0.24), frameMat).setPos(0.8, 1.15, -6.25));
      [-1.35, 2.95].forEach((nx) => {
        room.add(new Mesh3D(geoBox(0.75, 0.65, 0.75), frameMat).setPos(nx, 0.4, -5.6));
        room.add(new Mesh3D(geoCylinder(0.18, 0.24, 0.38, 10), lampGlassMat).setPos(nx, 0.94, -5.6));
      });
      cols.push({ minX: cx - 1.9, maxX: cx + 3.5, minZ: cz - 6.5, maxZ: cz - 2.4 });
      // Luxury Corner Jacuzzi Spa Tub!
      room.add(new Mesh3D(geoBox(3.0, 0.75, 3.0), createMaterial({ map: intMarbleTex, color: '#e2e8f0', roughness: 0.2 })).setPos(5.4, 0.44, -4.5));
      room.add(new Mesh3D(geoBox(2.4, 0.14, 2.4), intPoolMat).setPos(5.4, 0.80, -4.5));
      cols.push({ minX: cx + 3.8, maxX: cx + 7.0, minZ: cz - 6.2, maxZ: cz - 2.8 });
      // Stocked Minibar & Widescreen Skyline TV Lounge
      room.add(new Mesh3D(geoBox(1.1, 1.15, 2.6), frameMat).setPos(6.6, 0.65, 1.8));
      room.add(new Mesh3D(geoBox(0.2, 1.25, 2.4), createMaterial({ color: '#0f172a', emissive: '#38bdf8', emissiveIntensity: 0.7 })).setPos(7.3, 2.2, 1.8));
      room.add(new Mesh3D(geoBox(1.2, 0.75, 3.2), intVelvetMat).setPos(2.8, 0.45, 2.0));
      cols.push({ minX: cx + 5.8, maxX: cx + 7.4, minZ: cz + 0.3, maxZ: cz + 3.3 });
      cols.push({ minX: cx + 2.0, maxX: cx + 3.6, minZ: cz + 0.2, maxZ: cz + 3.8 });
      props.push(
        {
          id: 'suite-bed', x: cx + 0.8, z: cz - 1.4, radius: 2.5, mood: 'is-seat',
          label: 'Rest on King Bed (+100% HP & Sprint Energy)', actionType: 'boost',
          sfx: 'chime', message: 'Power nap on Egyptian cotton sheets! Health and Sprint Energy restored to 100%.'
        },
        {
          id: 'suite-jacuzzi', x: cx + 4.4, z: cz - 2.2, radius: 2.4, mood: 'is-kiosk',
          label: 'Soak in Warm Jacuzzi Spa', actionType: 'boost',
          sfx: 'splash', message: 'Warm spa jets melt away the commute. Health & Energy topped up!'
        }
      );
    }
  });

  // 11. GRAND HOTEL — FLOOR 24: ROOFTOP INFINITY POOL & SKYBAR (z = 540)
  buildInteriorRoom('hotel-rooftop', 540, '24F ROOFTOP POOL & SKYBAR', {
    subtitle: 'INFINITY POOL · LIVE DJ BOOTH · CITY VIEWS',
    width: 18, depth: 16, height: 5.2,
    floor: '#2b3342', floorMap: intMarbleTex, floorRough: 0.28, wall: '#182030', wallMap: intWallTex, ceiling: '#0b101d',
    lightColor: '#7dd3fc', accentColor: '#f59e0b', signBg: '#0b1324',
    noStreetExit: true,
    spawnLocal: { x: -6.4, z: 2.2 },
    elevator: { style: 'brass', floorLabel: 'FLOOR 24 · ROOFTOP', floors: GRAND_HOTEL_FLOORS },
    populate(room, cx, cz, cols, props) {
      // Glowing Heated Rooftop Infinity Pool!
      room.add(new Mesh3D(geoBox(6.4, 0.45, 7.6), createMaterial({ map: intMarbleTex, color: '#cbd5e1', roughness: 0.25 })).setPos(3.2, 0.28, -1.6));
      room.add(new Mesh3D(geoBox(5.6, 0.14, 6.8), intPoolMat).setPos(3.2, 0.50, -1.6));
      room.add(new PointLight3D('#2dd4bf', 10, 18).setPos(3.2, 1.6, -1.6));
      cols.push({ minX: cx - 0.1, maxX: cx + 6.5, minZ: cz - 5.5, maxZ: cz + 2.3 });
      // Rooftop Live DJ Booth + Animated Equalizer Bars!
      room.add(new Mesh3D(geoBox(3.4, 1.15, 1.2), elevDarkMat).setPos(-3.8, 0.65, -4.6));
      room.add(new Mesh3D(geoBox(3.2, 0.14, 1.0), intNeonCyan).setPos(-3.8, 1.25, -4.6));
      for (let bi = 0; bi < 6; bi++) {
        const bMat = bi % 2 === 0 ? intNeonPink : intNeonCyan;
        const bar = new Mesh3D(geoBox(0.32, 1.4, 0.14), bMat).setPos(-5.0 + bi * 0.48, 2.0, -7.45);
        room.add(bar);
        interiorAnims.djBars.push({ mesh: bar, phase: bi * 0.9 });
      }
      cols.push({ minX: cx - 5.7, maxX: cx - 1.9, minZ: cz - 5.4, maxZ: cz - 3.8 });
      // Neon Cocktail Skybar Counter on East Side
      room.add(new Mesh3D(geoBox(1.2, 1.1, 4.4), createMaterial({ map: intWoodTex, color: '#5c3c24', roughness: 0.45 })).setPos(-3.4, 0.62, 0.2));
      cols.push({ minX: cx - 4.2, maxX: cx - 2.6, minZ: cz - 2.1, maxZ: cz + 2.5 });
      props.push(
        {
          id: 'roof-dj', x: cx - 3.8, z: cz - 2.9, radius: 2.5, mood: 'is-kiosk',
          label: 'Open Live 8-Pad Rooftop DJ & Synth Desk', actionType: 'beatpad',
          sfx: 'dj', message: 'Rooftop 8-Pad DJ & Synth Console ready!'
        },
        {
          id: 'roof-pool', x: cx - 0.8, z: cz - 1.6, radius: 2.6, mood: 'is-seat',
          label: 'Swim in the 24F Infinity Pool (Playable!)', actionType: 'swim',
          poolBounds: { minX: cx + 0.9, maxX: cx + 5.5, minZ: cz - 4.5, maxZ: cz + 1.3, waterY: 0.42, exitX: cx - 0.8, exitZ: cz - 1.6, color: '#2dd4bf', name: '24F Infinity Pool' },
          sfx: 'splash', message: 'Dove into the 24F Infinity Pool! Use WASD to swim, SPACE to splash, E/ESC to climb out.'
        }
      );
    }
  });

  // 12. PRISM CYBER HOTEL — FLOOR 1: NEON PRISM ATRIUM (z = 590)
  buildInteriorRoom('cyber-hotel-lobby', 590, 'PRISM CYBER HOTEL LOBBY', {
    subtitle: 'NORTHSTAR SKY SUITES · 18F & 36F ELEVATOR',
    width: 16, depth: 16, height: 5.0,
    floor: '#141a2b', floorMap: intMarbleTex, floorRough: 0.12, floorMetal: 0.35, wall: '#131026', wallMap: intWallTex, ceiling: '#090714',
    lightColor: '#22d3ee', accentColor: '#ec4899', signBg: '#140b24',
    elevator: { style: 'cyber', floorLabel: 'FLOOR 01 · PRISM', floors: CYBER_HOTEL_FLOORS },
    populate(room, cx, cz, cols, props) {
      room.add(new Mesh3D(geoBox(6.6, 1.08, 1.3), elevDarkMat).setPos(0, 0.6, -4.0));
      room.add(new Mesh3D(geoBox(6.6, 0.12, 1.36), intNeonPink).setPos(0, 1.18, -4.0));
      cols.push({ minX: cx - 3.5, maxX: cx + 3.5, minZ: cz - 4.8, maxZ: cz - 3.2 });
      // Floating Glowing Cyber Prism Monument in Center!
      room.add(new Mesh3D(geoCylinder(1.2, 1.4, 0.55, 8), elevDarkMat).setPos(2.8, 0.34, 0.4));
      room.add(new Mesh3D(geoCone(0.85, 2.2, 6), intNeonCyan).setPos(2.8, 1.8, 0.4));
      cols.push({ minX: cx + 1.3, maxX: cx + 4.3, minZ: cz - 1.1, maxZ: cz + 1.9 });
      props.push({
        id: 'cyber-concierge', x: cx, z: cz - 2.3, radius: 2.4, mood: 'is-kiosk',
        label: 'Tap Holographic Prism Check-In', actionType: 'bell',
        sfx: 'synth', message: 'PRISM CHECK-IN COMPLETE! Take the cyber-glass elevator on the west wall to the 18F Sky-Suite or 36F Aurora Pool!'
      });
    }
  });

  // 13. PRISM CYBER HOTEL — FLOOR 18: CYBER EXECUTIVE SKY-SUITE (z = 640)
  buildInteriorRoom('cyber-hotel-suite', 640, '18F CYBER SKY-SUITE', {
    subtitle: 'NEON CANOPY BED · AURORA PANORAMA',
    width: 16, depth: 16, height: 4.6,
    floor: '#161d30', floorMap: intMarbleTex, floorRough: 0.18, wall: '#151228', wallMap: intWallTex, ceiling: '#0a0817',
    lightColor: '#a855f7', accentColor: '#22d3ee', signBg: '#120b24',
    noStreetExit: true,
    windowStyle: 'aurora',
    spawnLocal: { x: -5.4, z: 2.2 },
    elevator: { style: 'cyber', floorLabel: 'FLOOR 18 · SUITE', floors: CYBER_HOTEL_FLOORS },
    populate(room, cx, cz, cols, props) {
      room.add(new Mesh3D(geoBox(3.4, 0.45, 3.6), elevDarkMat).setPos(1.0, 0.3, -4.2));
      room.add(new Mesh3D(geoBox(3.5, 0.12, 3.7), intNeonCyan).setPos(1.0, 0.12, -4.2));
      room.add(new Mesh3D(geoBox(3.1, 0.34, 3.2), createMaterial({ color: '#e2e8f0', roughness: 0.78 })).setPos(1.0, 0.7, -4.2));
      room.add(new Mesh3D(geoBox(3.15, 0.14, 2.0), createMaterial({ color: '#4c1d95', roughness: 0.75 })).setPos(1.0, 0.9, -3.7));
      cols.push({ minX: cx - 0.9, maxX: cx + 2.9, minZ: cz - 6.2, maxZ: cz - 2.2 });
      // Neon Holo Lounge Desk
      room.add(new Mesh3D(geoBox(1.2, 0.9, 3.2), elevDarkMat).setPos(6.0, 0.52, 0.8));
      room.add(new Mesh3D(geoBox(0.18, 1.1, 2.2), intNeonPink).setPos(6.6, 1.55, 0.8));
      cols.push({ minX: cx + 5.2, maxX: cx + 6.9, minZ: cz - 1.0, maxZ: cz + 2.6 });
      props.push({
        id: 'cyber-bed', x: cx + 1.0, z: cz - 1.4, radius: 2.5, mood: 'is-seat',
        label: 'Recharge in Cyber Canopy Bed (+100% HP/Energy)', actionType: 'boost',
        sfx: 'synth', message: 'Zero-gravity memory foam recharge complete! HP & Sprint Energy at 100%.'
      });
    }
  });

  // 14. PRISM CYBER HOTEL — FLOOR 36: AURORA ROOFTOP POOL & SKYBAR (z = 690)
  buildInteriorRoom('cyber-hotel-rooftop', 690, '36F AURORA SKYBAR & POOL', {
    subtitle: 'NORTHSTAR ROOFTOP · AURORA BOREALIS VIEW',
    width: 18, depth: 16, height: 5.2,
    floor: '#111b2b', floorMap: intMarbleTex, floorRough: 0.15, wall: '#0c1626', wallMap: intWallTex, ceiling: '#060c14',
    lightColor: '#34d399', accentColor: '#22d3ee', signBg: '#071c22',
    noStreetExit: true,
    windowStyle: 'aurora',
    spawnLocal: { x: -6.4, z: 2.2 },
    elevator: { style: 'cyber', floorLabel: 'FLOOR 36 · AURORA', floors: CYBER_HOTEL_FLOORS },
    populate(room, cx, cz, cols, props) {
      room.add(new Mesh3D(geoBox(6.6, 0.45, 7.6), elevDarkMat).setPos(3.2, 0.28, -1.5));
      room.add(new Mesh3D(geoBox(5.8, 0.14, 6.8), intNeonMint).setPos(3.2, 0.50, -1.5));
      room.add(new PointLight3D('#34d399', 11, 20).setPos(3.2, 1.8, -1.5));
      cols.push({ minX: cx - 0.2, maxX: cx + 6.6, minZ: cz - 5.4, maxZ: cz + 2.4 });
      room.add(new Mesh3D(geoBox(3.4, 1.12, 1.2), elevDarkMat).setPos(-3.8, 0.64, -4.6));
      room.add(new Mesh3D(geoBox(3.4, 0.14, 1.24), intNeonViolet).setPos(-3.8, 1.24, -4.6));
      cols.push({ minX: cx - 5.7, maxX: cx - 1.9, minZ: cz - 5.4, maxZ: cz - 3.8 });
      props.push(
        {
          id: 'aurora-dj', x: cx - 3.8, z: cz - 2.9, radius: 2.5, mood: 'is-kiosk',
          label: 'Trigger Aurora Synth Lightshow', actionType: 'dj',
          sfx: 'dj', message: 'Emerald & cyan aurora lasers sweep across the 36th-floor rooftop!'
        },
        {
          id: 'aurora-pool', x: cx - 0.8, z: cz - 1.5, radius: 2.6, mood: 'is-seat',
          label: 'Swim in Heated Aurora Pool (Playable!)', actionType: 'swim',
          poolBounds: { minX: cx + 0.8, maxX: cx + 5.6, minZ: cz - 4.4, maxZ: cz + 1.4, waterY: 0.42, exitX: cx - 0.8, exitZ: cz - 1.5, color: '#34d399', name: '36F Aurora Rooftop Pool' },
          sfx: 'splash', message: 'Dove into the 36F Aurora Rooftop Pool! Use WASD to swim, SPACE to splash, E/ESC to climb out.'
        }
      );
    }
  });

  // 15. METRO BANK — FLOOR B1: SUBTERRANEAN GOLD BULLION VAULT (z = 740)
  buildInteriorRoom('bank-vault', 740, 'B1 GOLD BULLION VAULT', {
    subtitle: 'REINFORCED STEEL · 24K GOLD RESERVE',
    width: 16, depth: 16, height: 4.6,
    floor: '#2b323d', floorMap: intMarbleTex, floorRough: 0.3, wall: '#1f252e', wallMap: intWallTex, ceiling: '#14181f',
    lightColor: '#ffd984', accentColor: '#f59e0b', signBg: '#12151c',
    noStreetExit: true,
    spawnLocal: { x: -5.4, z: 2.2 },
    elevator: { style: 'brass', floorLabel: 'FLOOR B1 · VAULT', floors: BANK_TOWER_FLOORS },
    populate(room, cx, cz, cols, props) {
      // Colossal Open Circular Steel Bank Vault Blast Door!
      room.add(new Mesh3D(geoCylinder(1.85, 1.85, 0.45, 20), elevSteelMat).setPos(-4.2, 2.0, -4.8).setRot(Math.PI * 0.5, 0.45, 0));
      room.add(new Mesh3D(geoCylinder(0.45, 0.45, 0.6, 12), elevBrassMat).setPos(-4.2, 2.0, -4.65).setRot(Math.PI * 0.5, 0.45, 0));
      cols.push({ minX: cx - 6.0, maxX: cx - 2.4, minZ: cz - 5.8, maxZ: cz - 3.8 });
      // Gleaming Pallets Stacked High with 24K Gold Bullion Bars!
      [[1.2, -3.5], [4.4, -3.5], [2.8, 0.4]].forEach(([gx, gz]) => {
        room.add(new Mesh3D(geoBox(2.2, 0.28, 1.6), woodMat).setPos(gx, 0.22, gz));
        for (let layer = 0; layer < 3; layer++) {
          for (let bx = -0.65; bx <= 0.65; bx += 0.65) {
            room.add(new Mesh3D(geoBox(0.52, 0.26, 1.15), intGoldMat).setPos(gx + bx, 0.48 + layer * 0.28, gz));
          }
        }
        cols.push({ minX: cx + gx - 1.25, maxX: cx + gx + 1.25, minZ: cz + gz - 0.95, maxZ: cz + gz + 0.95 });
      });
      // Red Laser Security Grid Beams!
      const laserMat = createMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 3.0 });
      [1.2, 2.2, 3.2].forEach((ly) => {
        room.add(new Mesh3D(geoBox(0.04, 0.04, 6.2), laserMat).setPos(6.8, ly, -1.6));
      });
      props.push({
        id: 'vault-gold', x: cx + 2.8, z: cz + 2.2, radius: 2.5, mood: 'is-quest',
        label: 'Inspect 24K Gold Bullion Reserve', actionType: 'chime',
        sfx: 'metal', message: 'Solid 400-oz Nowhere Federal bullion bars! Laser grid armed — look, do not pocket!'
      });
    }
  });

  // 16. METRO BANK — FLOOR 40: SKYLINE TRADING FLOOR & BOARDROOM (z = 790)
  buildInteriorRoom('bank-penthouse', 790, '40F SKYLINE TRADING FLOOR', {
    subtitle: 'MARKET TICKERS · OPENING BELL · SKYLINE VIEW',
    width: 16, depth: 16, height: 4.8,
    floor: '#d8e0e8', floorMap: intMarbleTex, floorRough: 0.16, wall: '#1b2434', wallMap: intWallTex, ceiling: '#111622',
    lightColor: '#e0f2fe', accentColor: '#32d583', signBg: '#0a1420',
    noStreetExit: true,
    spawnLocal: { x: -5.4, z: 2.2 },
    elevator: { style: 'brass', floorLabel: 'FLOOR 40 · TRADING', floors: BANK_TOWER_FLOORS },
    populate(room, cx, cz, cols, props) {
      // Sleek Glass Executive Table + Glowing Green/Amber Stock Ticker Strip!
      room.add(new Mesh3D(geoBox(6.4, 0.14, 2.6), createMaterial({ color: '#93c5fd', transparent: true, opacity: 0.65, roughness: 0.1 })).setPos(1.2, 0.92, -1.2));
      room.add(new Mesh3D(geoBox(4.8, 0.82, 0.9), elevSteelMat).setPos(1.2, 0.48, -1.2));
      cols.push({ minX: cx - 2.1, maxX: cx + 4.5, minZ: cz - 2.65, maxZ: cz + 0.25 });
      room.add(new Mesh3D(geoBox(14.5, 0.42, 0.14), intNeonMint).setPos(0, 3.85, -7.65));
      // Bronze Opening Market Bell Podium
      room.add(new Mesh3D(geoBox(0.95, 1.15, 0.95), elevDarkMat).setPos(5.4, 0.65, -4.5));
      room.add(new Mesh3D(geoCone(0.28, 0.42, 12), intGoldMat).setPos(5.4, 1.48, -4.5));
      cols.push({ minX: cx + 4.75, maxX: cx + 6.05, minZ: cz - 5.15, maxZ: cz - 3.85 });
      props.push(
        {
          id: 'market-bell', x: cx + 5.4, z: cz - 2.8, radius: 2.5, mood: 'is-kiosk',
          label: 'Ring the Opening Market Bell!', actionType: 'bell',
          sfx: 'bell', message: 'CLANG-CLANG! Nowhere Exchange is OPEN — Nowhere Transportation stock surges!'
        },
        {
          id: 'stock-terminal', x: cx + 1.2, z: cz + 1.2, radius: 2.6, mood: 'is-quest',
          label: 'Open Live Stock Market Trading Terminal', actionType: 'stocks',
          sfx: 'chime', message: 'Connected to Nowhere Exchange Live Market Terminal!'
        }
      );
    }
  });

  // 17. TRANSIT HQ — FLOOR 30: DISPATCH OBSERVATORY WITH LIVE 3D HOLO RAIL TABLE! (z = 840)
  buildInteriorRoom('hq-observatory', 840, '30F RAIL DISPATCH OBSERVATORY', {
    subtitle: 'HOLOGRAPHIC 12-STATION CORRIDOR TABLE',
    width: 16, depth: 16, height: 4.8,
    floor: '#161c28', floorRough: 0.22, floorMetal: 0.32, wall: '#101624', ceiling: '#090d16',
    lightColor: '#a5b4fc', accentColor: '#22d3ee', signBg: '#09111f',
    noStreetExit: true,
    spawnLocal: { x: -5.4, z: 2.2 },
    elevator: { style: 'cyber', floorLabel: 'FLOOR 30 · OBS', floors: TRANSIT_HQ_FLOORS },
    populate(room, cx, cz, cols, props) {
      // Giant Center Holographic Rail Corridor Table with Animated Miniature 2066A!
      room.add(new Mesh3D(geoBox(7.8, 0.95, 2.8), elevDarkMat).setPos(1.0, 0.55, -1.6));
      room.add(new Mesh3D(geoBox(7.2, 0.08, 0.32), intNeonCyan).setPos(1.0, 1.08, -1.6));
      for (let si = 0; si < 12; si++) {
        room.add(new Mesh3D(geoCylinder(0.08, 0.08, 0.22, 8), elevCallAmberMat).setPos(-2.3 + si * 0.6, 1.18, -1.6));
      }
      const miniTrain = new Mesh3D(geoBox(0.62, 0.22, 0.24), intNeonPink).setPos(1.0, 1.24, -1.6);
      room.add(miniTrain);
      interiorAnims.miniTrain = miniTrain;
      cols.push({ minX: cx - 3.0, maxX: cx + 5.0, minZ: cz - 3.15, maxZ: cz - 0.05 });
      props.push({
        id: 'hq-pa-test', x: cx + 1.0, z: cz + 0.9, radius: 2.6, mood: 'is-kiosk',
        label: 'Test System-Wide 12-Station PA Chime', actionType: 'chime',
        sfx: 'elevator', message: 'System-wide PA Chime broadcast across all 12 stations from Hit Avenue to Aurora Terminus!'
      });
    }
  });

  // 18. RESIDENTIAL TOWER — FLOOR 1: MODERN APARTMENT LOBBY (z = 890)
  buildInteriorRoom('apt-lobby', 890, 'RESIDENTIAL TOWER LOBBY', {
    subtitle: 'MAILROOM · ELEVATOR TO 8F LOFT & 18F GARDEN',
    floor: '#d6cfc4', floorMap: intWoodTex, wall: '#38403c', wallMap: intWallTex, ceiling: '#1b201e',
    lightColor: '#fff1d0', accentColor: '#34d399', signBg: '#0f201a',
    elevator: { style: 'steel', floorLabel: 'FLOOR 01 · LOBBY', floors: APT_TOWER_FLOORS },
    populate(room, cx, cz, cols, props) {
      // Brass Mailbox Bank + Parcel Lockers + Indoor Potted Tree!
      room.add(new Mesh3D(geoBox(5.6, 2.2, 0.65), elevBrassMat).setPos(1.2, 1.2, -5.8));
      cols.push({ minX: cx - 1.8, maxX: cx + 4.2, minZ: cz - 6.3, maxZ: cz - 5.3 });
      room.add(new Mesh3D(geoCylinder(0.6, 0.45, 0.85, 10), stoneRimMat).setPos(4.8, 0.5, 0.4));
      room.add(new Mesh3D(geoSphere(1.15, 10, 8), createMaterial({ map: foliageTex, color: '#2f6e3a', roughness: 0.85 })).setPos(4.8, 2.0, 0.4));
      cols.push({ minX: cx + 4.0, maxX: cx + 5.6, minZ: cz - 0.4, maxZ: cz + 1.2 });
      props.push({
        id: 'apt-mail', x: cx + 1.2, z: cz - 4.4, radius: 2.3, mood: 'is-kiosk',
        label: 'Check Resident Parcel Locker', actionType: 'chime',
        sfx: 'chime', message: 'Parcel Locker #8B: Take the West-wall Elevator up to the 8F Gamer Loft or 18F Rooftop Botanical Conservatory!'
      });
    }
  });

  // 19. RESIDENTIAL TOWER — FLOOR 8: PENTHOUSE GAMER & SYNTH LOFT (z = 940)
  buildInteriorRoom('apt-loft', 940, '8F PENTHOUSE GAMER LOFT', {
    subtitle: 'DUAL-MONITOR RIG · SYNTH · MINI-FRIDGE',
    floor: '#9e7f62', floorMap: intWoodTex, wall: '#282634', wallMap: intWallTex, ceiling: '#15141c',
    lightColor: '#c4b5fd', accentColor: '#34d399', signBg: '#111827',
    noStreetExit: true,
    spawnLocal: { x: -4.4, z: 2.2 },
    elevator: { style: 'steel', floorLabel: 'FLOOR 08 · LOFT', floors: APT_TOWER_FLOORS },
    populate(room, cx, cz, cols, props) {
      // Dual-Monitor RGB Gaming Desk!
      room.add(new Mesh3D(geoBox(3.4, 0.82, 1.15), elevDarkMat).setPos(1.5, 0.48, -5.2));
      room.add(new Mesh3D(geoBox(1.15, 0.72, 0.08), intNeonCyan).setPos(0.75, 1.32, -5.45));
      room.add(new Mesh3D(geoBox(1.15, 0.72, 0.08), intNeonPink).setPos(2.25, 1.32, -5.45));
      room.add(new Mesh3D(geoBox(0.9, 0.06, 0.32), intNeonViolet).setPos(1.5, 0.94, -4.95));
      cols.push({ minX: cx - 0.35, maxX: cx + 3.35, minZ: cz - 5.95, maxZ: cz - 4.45 });
      // Cozy Living Room Sofa + Mini-Fridge!
      room.add(new Mesh3D(geoBox(3.2, 0.8, 1.35), createMaterial({ color: '#334155', roughness: 0.88 })).setPos(1.8, 0.48, 0.5));
      cols.push({ minX: cx + 0.0, maxX: cx + 3.6, minZ: cz - 0.3, maxZ: cz + 1.3 });
      room.add(new Mesh3D(geoBox(0.95, 1.35, 0.9), createMaterial({ color: '#e11d48', roughness: 0.35, metalness: 0.45 })).setPos(5.4, 0.75, -4.8));
      cols.push({ minX: cx + 4.8, maxX: cx + 6.0, minZ: cz - 5.4, maxZ: cz - 4.2 });
      props.push(
        {
          id: 'loft-synth', x: cx + 1.5, z: cz - 3.6, radius: 2.3, mood: 'is-kiosk',
          label: 'Jam on RGB Synth & Gaming Rig', actionType: 'synth',
          sfx: 'synth', message: 'Analog arpeggio ripples through the loft studio monitors!'
        },
        {
          id: 'loft-fridge', x: cx + 5.0, z: cz - 3.4, radius: 2.2, mood: 'is-seat',
          label: 'Grab Ice-Cold Drink from Mini-Fridge (+Energy)', actionType: 'boost',
          sfx: 'chime', message: 'Ice-cold sparkling yuzu soda! Sprint Energy & Health maxed out.'
        }
      );
    }
  });

  // 20. RESIDENTIAL TOWER — FLOOR 18: ROOFTOP BOTANICAL CONSERVATORY (z = 990)
  buildInteriorRoom('apt-garden', 990, '18F ROOFTOP CONSERVATORY', {
    subtitle: 'GLASS GREENHOUSE · KOI POND · CITRUS GROVE',
    width: 16, depth: 16, height: 5.0,
    floor: '#6b7064', floorMap: intMarbleTex, wall: '#20382e', wallMap: intWallTex, ceiling: '#122826',
    lightColor: '#d9f99d', accentColor: '#34d399', signBg: '#0d2219',
    noStreetExit: true,
    windowStyle: 'aurora',
    spawnLocal: { x: -5.4, z: 2.2 },
    elevator: { style: 'steel', floorLabel: 'FLOOR 18 · GARDEN', floors: APT_TOWER_FLOORS },
    populate(room, cx, cz, cols, props) {
      // Glowing Indoor Koi Pond!
      room.add(new Mesh3D(geoCylinder(2.6, 2.8, 0.45, 16), stoneRimMat).setPos(2.0, 0.28, -1.2));
      room.add(new Mesh3D(geoCylinder(2.2, 2.2, 0.14, 16), intPoolMat).setPos(2.0, 0.48, -1.2));
      // Little orange koi fish dots in the pond
      [[1.3, -1.6], [2.6, -0.8], [2.1, -1.9]].forEach(([kx, kz]) => {
        room.add(new Mesh3D(geoSphere(0.14, 8, 6), createMaterial({ color: '#fb923c', emissive: '#f97316', emissiveIntensity: 0.5 })).setPos(kx, 0.56, kz));
      });
      cols.push({ minX: cx - 0.8, maxX: cx + 4.8, minZ: cz - 4.0, maxZ: cz + 1.6 });
      // Raised Cedar Planter Beds with Lush Citrus Foliage!
      [[5.6, -4.4], [-1.8, -5.2]].forEach(([px, pz]) => {
        room.add(new Mesh3D(geoBox(2.4, 0.72, 1.5), warmTimberMat).setPos(px, 0.42, pz));
        room.add(new Mesh3D(geoSphere(1.05, 10, 8), createMaterial({ map: foliageTex, color: '#3b823f', roughness: 0.85 })).setPos(px, 1.55, pz));
        room.add(new Mesh3D(geoSphere(0.14, 8, 6), yuzuMat).setPos(px + 0.4, 1.65, pz + 0.5));
        cols.push({ minX: cx + px - 1.35, maxX: cx + px + 1.35, minZ: cz + pz - 0.9, maxZ: cz + pz + 0.9 });
      });
      props.push({
        id: 'garden-koi', x: cx - 1.3, z: cz - 1.2, radius: 2.5, mood: 'is-seat',
        label: 'Feed the Conservatory Koi Fish (+Full HP)', actionType: 'boost',
        sfx: 'splash', message: 'The koi shimmer to the surface beneath the glass roof! Peaceful serenity restores full HP & Energy.'
      });
    }
  });

  // 21. 24H MIDNIGHT CHROME DINER (z = 1040)
  buildInteriorRoom('diner', 1040, 'MIDNIGHT 24H CHROME DINER', {
    subtitle: 'SHAKES · PANCAKES · VINTAGE JUKEBOX',
    width: 16, depth: 14,
    floor: '#d8dee6', floorMap: intMarbleTex, floorRough: 0.25, wall: '#3c1824', wallMap: intWallTex, ceiling: '#1c1218',
    lightColor: '#ffd4c4', accentColor: '#fb7185', signBg: '#260b12',
    populate(room, cx, cz, cols, props) {
      const redBoothMat = createMaterial({ color: '#b91c1c', roughness: 0.62 });
      const chromeMat = elevSteelMat;
      // Chrome Milkshake Counter + Spinning Barstools
      room.add(new Mesh3D(geoBox(8.2, 1.05, 1.25), chromeMat).setPos(-1.2, 0.6, -3.4));
      room.add(new Mesh3D(geoBox(8.2, 0.14, 1.32), intNeonPink).setPos(-1.2, 1.15, -3.4));
      cols.push({ minX: cx - 5.5, maxX: cx + 3.1, minZ: cz - 4.2, maxZ: cz - 2.6 });
      [-4.2, -2.4, -0.6, 1.2].forEach((sx) => {
        room.add(new Mesh3D(geoCylinder(0.28, 0.26, 0.72, 10), redBoothMat).setPos(sx, 0.42, -1.9));
        cols.push({ minX: cx + sx - 0.36, maxX: cx + sx + 0.36, minZ: cz - 2.26, maxZ: cz - 1.54 });
      });
      // Red Vinyl Diner Booths along East Wall
      [-1.8, 2.2].forEach((bz) => {
        room.add(new Mesh3D(geoBox(2.2, 0.88, 1.4), createMaterial({ color: '#f8fafc', roughness: 0.35 })).setPos(5.4, 0.5, bz));
        room.add(new Mesh3D(geoBox(2.2, 1.1, 0.6), redBoothMat).setPos(5.4, 0.62, bz - 1.0));
        room.add(new Mesh3D(geoBox(2.2, 1.1, 0.6), redBoothMat).setPos(5.4, 0.62, bz + 1.0));
        cols.push({ minX: cx + 4.1, maxX: cx + 6.7, minZ: cz + bz - 1.4, maxZ: cz + bz + 1.4 });
      });
      // Glowing Vintage Wurlitzer Jukebox on West Wall!
      room.add(new Mesh3D(geoBox(1.1, 2.1, 1.2), elevBrassMat).setPos(-6.4, 1.12, 0.5));
      room.add(new Mesh3D(geoBox(0.18, 1.5, 0.85), intNeonCyan).setPos(-5.8, 1.2, 0.5));
      cols.push({ minX: cx - 7.1, maxX: cx - 5.6, minZ: cz - 0.25, maxZ: cz + 1.25 });
      // REAL 3D SERVED FOOD ASSETS: Buttermilk Pancake Stack + Strawberry Chrome Milkshake!
      addServedFoodToRoom(room, 'pancake-stack', -1.8, 1.19, -3.1, 'pancakes');
      addServedFoodToRoom(room, 'milkshake', 0.4, 1.19, -3.1, 'milkshake');
      props.push(
        {
          id: 'diner-jukebox', x: cx - 4.8, z: cz + 0.5, radius: 2.4, mood: 'is-kiosk',
          label: 'Play Vintage Neon Jukebox', actionType: 'jukebox',
          sfx: 'jazz', message: 'Classic late-night electric piano riff fills the chrome diner!'
        },
        {
          id: 'diner-pancakes', x: cx - 1.8, z: cz - 0.8, radius: 2.2, mood: 'is-seat',
          label: 'Order Tall Stack of Buttermilk Pancakes', actionType: 'food', foodId: 'pancake-stack',
          dishName: 'Buttermilk Pancake Stack',
          sfx: 'chime', message: 'Ruby serves a hot 4-layer Buttermilk Pancake Stack with melting butter & maple syrup!'
        },
        {
          id: 'diner-shake', x: cx + 0.4, z: cz - 0.8, radius: 2.2, mood: 'is-quest',
          label: 'Order Classic Strawberry Chrome Milkshake', actionType: 'food', foodId: 'milkshake',
          dishName: 'Strawberry Chrome Milkshake',
          sfx: 'chime', message: 'Ruby sets down a frosted Strawberry Milkshake topped with whipped cream & a cherry!'
        }
      );
    }
  });

  // 22. SKYLINE GRAND CINEMA THEATER (z = 1090) — + Walk-in Elevator + Served 3D Popcorn Bucket!
  buildInteriorRoom('cinema', 1090, 'SKYLINE GRAND CINEMA', {
    subtitle: 'WIDESCREEN PROJECTION · SERVED POPCORN',
    width: 16, depth: 16, height: 5.2,
    floor: '#2b1420', floorRough: 0.88, wall: '#1d1024', ceiling: '#0d0812',
    lightColor: '#c084fc', accentColor: '#f59e0b', signBg: '#180c24',
    populate(room, cx, cz, cols, props) {
      // Giant Glowing Widescreen Cinema Screen on North Wall!
      const scrMat = createMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 1.45, roughness: 0.2 });
      interiorAnims.cinemaScreenMat = scrMat;
      room.add(new Mesh3D(geoBox(11.6, 3.6, 0.22), elevDarkMat).setPos(0, 2.6, -7.55));
      room.add(new Mesh3D(geoBox(10.8, 3.1, 0.12), scrMat).setPos(0, 2.6, -7.4));
      // 3 Rows of Plush Red Velvet Theater Seats!
      [-2.8, -0.4, 2.0].forEach((rz, ri) => {
        room.add(new Mesh3D(geoBox(9.2, 0.92, 0.95), intVelvetMat).setPos(0, 0.52 + ri * 0.16, rz));
        cols.push({ minX: cx - 4.75, maxX: cx + 4.75, minZ: cz + rz - 0.62, maxZ: cz + rz + 0.62 });
      });
      // Popcorn Concession Counter at Rear-Right + Real 3D Served Popcorn Tub!
      room.add(new Mesh3D(geoBox(2.8, 1.05, 1.1), elevDarkMat).setPos(5.2, 0.6, 5.4));
      room.add(new Mesh3D(geoBox(0.95, 0.85, 0.75), yuzuMat).setPos(5.2, 1.52, 5.4));
      cols.push({ minX: cx + 3.6, maxX: cx + 6.8, minZ: cz + 4.7, maxZ: cz + 6.1 });
      addServedFoodToRoom(room, 'popcorn-bucket', 4.3, 1.13, 5.2, 'popcorn');
      props.push(
        {
          id: 'cinema-popcorn', x: cx + 4.8, z: cz + 3.9, radius: 2.4, mood: 'is-seat',
          label: 'Order Buttered Cinema Popcorn Bucket', actionType: 'food', foodId: 'popcorn-bucket',
          dishName: 'Buttered Cinema Popcorn',
          sfx: 'chime', message: 'Freshly popped striped bucket of golden buttered popcorn served at concessions!'
        },
        {
          id: 'cinema-reel', x: cx - 5.8, z: cz - 3.6, radius: 2.8, mood: 'is-kiosk',
          label: 'Switch 70mm Cinema Film Reel', actionType: 'cinema',
          sfx: 'synth', message: 'Projector reel switched! New widescreen feature rolling on the main screen.'
        }
      );
    }
  });

  // 23. NOWHERE SOUND & SYNTH RECORDING STUDIO (z = 1140) — + Walk-in Elevator + Live 8-Pad Beat & Synth Desk!
  buildInteriorRoom('studio', 1140, 'NOWHERE SOUND STUDIO', {
    subtitle: '32-CH MIXING CONSOLE · PLAYABLE BEAT PAD',
    width: 16, depth: 14,
    floor: '#6b4c38', floorMap: intWoodTex, wall: '#241e2c', wallMap: intWallTex, ceiling: '#120f18',
    lightColor: '#f0abfc', accentColor: '#ec4899', signBg: '#1f1021',
    populate(room, cx, cz, cols, props) {
      room.add(new Mesh3D(geoBox(5.6, 0.95, 1.65), elevDarkMat).setPos(-0.8, 0.55, -2.6));
      room.add(new Mesh3D(geoBox(5.2, 0.14, 1.25), intNeonCyan).setPos(-0.8, 1.06, -2.6).setRot(0.18, 0, 0));
      cols.push({ minX: cx - 3.8, maxX: cx + 2.2, minZ: cz - 3.6, maxZ: cz - 1.6 });
      const onAirTex = createStorefrontSignTexture('ON AIR', 'LIVE RECORDING SESSION', '#3b0909', '#ef4444');
      room.add(new Mesh3D(geoPlane(2.8, 0.85), createMaterial({ map: onAirTex, emissiveMap: onAirTex, emissive: '#ff4444', emissiveIntensity: 1.2, doubleSided: true })).setPos(5.4, 3.2, -6.7));
      room.add(new Mesh3D(geoCylinder(0.55, 0.55, 0.65, 14), createMaterial({ color: '#b91c1c', roughness: 0.35 })).setPos(5.0, 0.62, -1.8).setRot(Math.PI * 0.5, 0, 0));
      room.add(new Mesh3D(geoCylinder(0.32, 0.32, 0.25, 12), elevSteelMat).setPos(4.2, 0.92, -1.3));
      room.add(new Mesh3D(geoCylinder(0.38, 0.38, 0.04, 12), intGoldMat).setPos(5.9, 1.42, -1.4));
      cols.push({ minX: cx + 3.7, maxX: cx + 6.4, minZ: cz - 2.8, maxZ: cz - 0.6 });
      props.push(
        {
          id: 'studio-synth', x: cx - 0.8, z: cz - 0.6, radius: 2.5, mood: 'is-kiosk',
          label: 'Open Interactive 8-Pad Beat & Synth Studio', actionType: 'beatpad',
          sfx: 'synth', message: 'ON AIR! Live 8-Pad Beat & Synth Studio Console active!'
        },
        {
          id: 'studio-drums', x: cx + 3.4, z: cz - 0.2, radius: 2.4, mood: 'is-seat',
          label: 'Play Live Acoustic Drum Fill', actionType: 'dj',
          sfx: 'dj', message: 'Tight studio drum fill echoing through the live room!'
        }
      );
    }
  });

  // 24. MIDTOWN LUXURY SPA, GYM & INDOOR LAP POOL (z = 1190) — + Walk-in Elevator!
  buildInteriorRoom('gym', 1190, 'MIDTOWN ATHLETIC & SPA CLUB', {
    subtitle: 'HEATED INDOOR LAP POOL · WEIGHTS · CEDAR SAUNA',
    width: 18, depth: 16, height: 4.8,
    floor: '#cad5df', floorMap: intMarbleTex, floorRough: 0.24, wall: '#243840', wallMap: intWallTex, ceiling: '#132026',
    lightColor: '#ccfbf1', accentColor: '#2dd4bf', signBg: '#0b2229',
    populate(room, cx, cz, cols, props) {
      room.add(new Mesh3D(geoBox(6.2, 0.35, 9.6), createMaterial({ map: intMarbleTex, color: '#e2e8f0', roughness: 0.2 })).setPos(4.2, 0.22, -1.0));
      room.add(new Mesh3D(geoBox(5.4, 0.14, 8.8), intPoolMat).setPos(4.2, 0.40, -1.0));
      room.add(new Mesh3D(geoBox(0.08, 0.08, 8.6), yuzuMat).setPos(4.2, 0.48, -1.0));
      cols.push({ minX: cx + 1.0, maxX: cx + 7.4, minZ: cz - 5.9, maxZ: cz + 3.9 });
      [-6.2, -4.0].forEach((tx) => {
        room.add(new Mesh3D(geoBox(1.1, 0.28, 2.3), elevDarkMat).setPos(tx, 0.22, -4.2));
        room.add(new Mesh3D(geoBox(1.0, 1.25, 0.24), elevSteelMat).setPos(tx, 0.92, -5.2));
        room.add(new Mesh3D(geoBox(0.75, 0.32, 0.08), intNeonCyan).setPos(tx, 1.38, -5.05));
        cols.push({ minX: cx + tx - 0.72, maxX: cx + tx + 0.72, minZ: cz - 5.5, maxZ: cz - 2.9 });
      });
      // Cedar Steam Sauna Alcove (South-West corner, safely clear of Elevator doorway at z=2.2!)
      room.add(new Mesh3D(geoBox(2.8, 2.8, 2.6), warmTimberMat).setPos(-5.2, 1.48, 5.4));
      cols.push({ minX: cx - 6.8, maxX: cx - 3.6, minZ: cz + 4.0, maxZ: cz + 6.8 });
      props.push(
        {
          id: 'gym-sauna', x: cx - 2.8, z: cz + 5.2, radius: 2.5, mood: 'is-seat',
          label: 'Relax in Cedar Steam Sauna (+100% HP & Energy)', actionType: 'boost',
          sfx: 'chime', message: 'Aromatic cedar steam melts all fatigue! Health & Sprint Energy at 100%.'
        },
        {
          id: 'gym-pool', x: cx + 0.2, z: cz - 1.0, radius: 2.6, mood: 'is-kiosk',
          label: 'Swim Laps in Heated Indoor Pool (Playable!)', actionType: 'swim',
          poolBounds: { minX: cx + 1.9, maxX: cx + 6.5, minZ: cz - 4.9, maxZ: cz + 2.9, waterY: 0.34, exitX: cx + 0.2, exitZ: cz - 1.0, color: '#38bdf8', name: 'Heated Indoor Lap Pool' },
          sfx: 'splash', message: 'Dove into the Heated Indoor Lap Pool! Use WASD to swim laps, SPACE to splash, E/ESC to exit.'
        }
      );
    }
  });

  // 25. MODERN ART & HOLOGRAM MUSEUM (z = 1240) — + Walk-in Elevator!
  buildInteriorRoom('museum', 1240, 'CONTEMPORARY ART MUSEUM', {
    subtitle: 'SCULPTURE COURT · FRAMED WORKS · AUDIO GUIDE',
    width: 16, depth: 16, height: 5.0,
    floor: '#e4e8ee', floorMap: intMarbleTex, floorRough: 0.14, wall: '#d0d6df', wallMap: intWallTex, ceiling: '#252c38',
    lightColor: '#ffffff', accentColor: '#38bdf8', signBg: '#0f172a',
    populate(room, cx, cz, cols, props) {
      // Revolving Centerpiece Kinetic Sculpture on Marble Plinth!
      room.add(new Mesh3D(geoBox(2.2, 1.05, 2.2), createMaterial({ map: intMarbleTex, color: '#f8fafc', roughness: 0.16 })).setPos(0, 0.6, -1.0));
      const sculp = new Node3D().setPos(0, 2.15, -1.0);
      sculp.add(new Mesh3D(geoBox(1.15, 1.15, 1.15), intGoldMat).setRot(0.6, 0.7, 0.4));
      sculp.add(new Mesh3D(geoCylinder(1.25, 1.25, 0.1, 18), intNeonCyan).setRot(0.9, 0, 0.5));
      room.add(sculp);
      interiorAnims.museumSculpture = sculp;
      cols.push({ minX: cx - 1.35, maxX: cx + 1.35, minZ: cz - 2.35, maxZ: cz + 0.35 });
      // Large Framed Modern Art Canvases along West & East Gallery Walls (keeping the West elevator bay completely clear!)
      const artSpecs = [
        { x: -7.7, z: -3.2, ry: Math.PI * 0.5, col: '#e11d48', sub: '#facc15' },
        { x: 7.7, z: -2.4, ry: -Math.PI * 0.5, col: '#059669', sub: '#a7f3d0' },
        { x: 7.7, z: 2.2, ry: -Math.PI * 0.5, col: '#7c3aed', sub: '#f472b6' }
      ];
      artSpecs.forEach((a) => {
        room.add(new Mesh3D(geoBox(0.14, 2.35, 3.1), elevDarkMat).setPos(a.x, 2.4, a.z));
        room.add(new Mesh3D(geoBox(0.18, 1.95, 2.65), createMaterial({ color: a.col, emissive: a.sub, emissiveIntensity: 0.25 })).setPos(a.x + (a.x < 0 ? 0.04 : -0.04), 2.4, a.z));
      });
      props.push({
        id: 'museum-guide', x: cx, z: cz + 1.4, radius: 2.5, mood: 'is-kiosk',
        label: 'Listen to Curator Sculpture Audio Guide', actionType: 'chime',
        sfx: 'chime', message: 'Curator Note: "Orbital Transit #9" celebrates the twin-city Mountain Tunnel linking Hit Avenue and Northstar City.'
      });
    }
  });

  // 26. RETRO BOWLING & BILLIARDS HALL (z = 1290) — + Walk-in Elevator + Animated Strike!
  buildInteriorRoom('bowling', 1290, 'NOWHERE STRIKE BOWLING', {
    subtitle: 'NEON LANES · INTERACTIVE STRIKE · POOL TABLE',
    width: 16, depth: 18, height: 4.8,
    floor: '#282234', floorMap: intWoodTex, wall: '#1f182e', wallMap: intWallTex, ceiling: '#120d1c',
    lightColor: '#f5d0fe', accentColor: '#f59e0b', signBg: '#1d1026',
    populate(room, cx, cz, cols, props) {
      const laneMat = createMaterial({ map: intWoodTex, color: '#d8ab72', roughness: 0.18, metalness: 0.12 });
      const pinMat = createMaterial({ color: '#f8fafc', roughness: 0.25 });
      const pinStripe = createMaterial({ color: '#dc2626', roughness: 0.35 });
      // Twin Polished Hardwood Bowling Lanes with Glowing Neon Gutter Rails!
      [-4.2, -1.4].forEach((lx, laneIdx) => {
        room.add(new Mesh3D(geoBox(1.85, 0.12, 11.2), laneMat).setPos(lx, 0.12, -2.0));
        room.add(new Mesh3D(geoBox(0.12, 0.18, 11.2), laneIdx === 0 ? intNeonCyan : intNeonPink).setPos(lx - 1.0, 0.18, -2.0));
        room.add(new Mesh3D(geoBox(0.12, 0.18, 11.2), laneIdx === 0 ? intNeonCyan : intNeonPink).setPos(lx + 1.0, 0.18, -2.0));
        // 10-Pin Bowling Triangle at Far End of Each Lane!
        const rows = [[0], [-0.26, 0.26], [-0.52, 0, 0.52], [-0.78, -0.26, 0.26, 0.78]];
        rows.forEach((row, ri) => {
          row.forEach((ox) => {
            const pNode = new Node3D().setPos(lx + ox, 0.42, -6.2 - ri * 0.34);
            pNode.add(new Mesh3D(geoCylinder(0.06, 0.11, 0.52, 8), pinMat));
            pNode.add(new Mesh3D(geoCylinder(0.068, 0.068, 0.08, 8), pinStripe).setPos(0, 0.1, 0));
            room.add(pNode);
            if (laneIdx === 0) {
              interiorAnims.bowlingPins.push({ node: pNode, baseX: lx + ox, baseY: 0.42, baseZ: -6.2 - ri * 0.34, vx: (ox || 0.2) * 3.8, vz: -2.4 - ri * 0.6 });
            }
          });
        });
      });
      // Solid Lane Guardrail so players bowl from the foul line without walking on the waxed lanes
      cols.push({ minX: cx - 5.6, maxX: cx - 0.1, minZ: cz - 7.8, maxZ: cz + 2.8 });
      // Animated 3D Neon Bowling Ball waiting on Lane 1 + Glowing Aim Guide!
      const bBall = new Mesh3D(geoSphere(0.24, 12, 10), createMaterial({ color: '#ec4899', emissive: '#be185d', emissiveIntensity: 0.5, roughness: 0.15 })).setPos(-4.2, 0.42, 2.8);
      room.add(bBall);
      interiorAnims.bowlingBall = bBall;
      const bGuide = new Mesh3D(geoBox(0.08, 0.03, 9.2), createMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.8 })).setPos(-4.2, 0.22, -1.9);
      bGuide.visible = false;
      room.add(bGuide);
      interiorAnims.bowlingGuide = bGuide;
      // Emerald Felt Billiards / Pool Table on East Side with 3D Animated Billiard Balls!
      room.add(new Mesh3D(geoBox(2.4, 0.92, 4.2), warmTimberMat).setPos(4.5, 0.52, -0.6));
      room.add(new Mesh3D(geoBox(2.0, 0.08, 3.8), createMaterial({ color: '#059669', roughness: 0.85 })).setPos(4.5, 1.0, -0.6));
      const poolBallColors = ['#f8fafc', '#facc15', '#2563eb', '#dc2626', '#7c3aed', '#f97316', '#16a34a', '#111827'];
      interiorAnims.billiardsBalls = [];
      poolBallColors.forEach((col, bi) => {
        const bx = bi === 0 ? 4.5 : 4.5 + ((bi % 3) - 1) * 0.16;
        const bz = bi === 0 ? 0.65 : -1.2 - Math.floor((bi - 1) / 3) * 0.16;
        const bm = new Mesh3D(geoSphere(0.068, 8, 6), createMaterial({ color: col, roughness: 0.18, metalness: 0.1 })).setPos(bx, 1.11, bz);
        room.add(bm);
        interiorAnims.billiardsBalls.push({ mesh: bm, baseX: bx, baseZ: bz, x: bx, z: bz, vx: 0, vz: 0 });
      });
      cols.push({ minX: cx + 3.1, maxX: cx + 5.9, minZ: cz - 2.9, maxZ: cz + 1.7 });
      props.push(
        {
          id: 'bowling-roll', x: cx - 4.2, z: cz + 4.4, radius: 2.6, mood: 'is-quest',
          label: 'Play Interactive 3D Bowling (Lane 1)', actionType: 'bowling',
          sfx: 'bowling', message: 'Stepped up to Lane 1! Use A/D to aim, hold SPACE to power your roll!'
        },
        {
          id: 'bowling-pool', x: cx + 2.4, z: cz - 0.6, radius: 2.4, mood: 'is-seat',
          label: 'Break the Rack on the Pool Table', actionType: 'billiards',
          sfx: 'metal', message: 'CRACK! Clean 8-ball break — billiard balls scatter across the felt!'
        }
      );
    }
  });

  // 27. VELVET UNDERGROUND & CYBER-JAZZ NIGHTCLUB (z = 1340)
  buildInteriorRoom('club', 1340, 'STARLIGHT CYBER-JAZZ CLUB', {
    subtitle: 'NEON DANCEFLOOR · HOLO PRISM · LIVE DJ',
    width: 16, depth: 16, height: 5.0,
    floor: '#120e1e', wall: '#180d26', ceiling: '#090612',
    lightColor: '#ec4899', accentColor: '#22d3ee', signBg: '#1f0b24',
    populate(room, cx, cz, cols, props) {
      // Illuminated Checkerboard Neon Dancefloor Tiles!
      const danceCols = [intNeonPink, intNeonCyan, intNeonViolet, intNeonMint];
      for (let gx = -2; gx <= 2; gx++) {
        for (let gz = -2; gz <= 2; gz++) {
          const dm = danceCols[(gx + gz + 8) % 4];
          room.add(new Mesh3D(geoBox(1.18, 0.06, 1.18), dm).setPos(gx * 1.3, 0.11, gz * 1.3 - 0.5));
        }
      }
      // Spinning Holographic Disco Prism Suspended Overhead!
      const prism = new Mesh3D(geoSphere(0.82, 10, 8), intNeonCyan).setPos(0, 3.8, -0.5);
      room.add(prism);
      interiorAnims.discoPrism = prism;
      // Glowing Cyber Bar + DJ Stage on North Wall!
      room.add(new Mesh3D(geoBox(6.8, 1.15, 1.4), elevDarkMat).setPos(0, 0.65, -5.4));
      room.add(new Mesh3D(geoBox(6.8, 0.14, 1.45), intNeonPink).setPos(0, 1.25, -5.4));
      cols.push({ minX: cx - 3.6, maxX: cx + 3.6, minZ: cz - 6.3, maxZ: cz - 4.5 });
      props.push({
        id: 'club-drop', x: cx, z: cz - 3.6, radius: 2.8, mood: 'is-kiosk',
        label: 'Drop Cyber-Jazz Lightshow & Bass!', actionType: 'dj',
        sfx: 'dj', message: 'Club lasers & sub-bass shaking the dancefloor!'
      });
    }
  });

  // 28. HIT AVENUE MAPLE PRESS CIDER MILL (z = 1390) — + Walk-in Elevator + Served 3D Cider & Apple Donuts!
  buildInteriorRoom('cider-mill', 1390, 'MAPLE PRESS CIDER MILL', {
    subtitle: 'HEIRLOOM APPLE PRESS · SERVED CIDER & DONUTS',
    floor: '#7a5233', floorMap: intWoodTex, wall: '#4d301e', wallMap: intWoodTex, ceiling: '#2b1b11',
    lightColor: '#ffcf80', accentColor: '#ffae34', signBg: '#2b160c',
    populate(room, cx, cz, cols, props) {
      [-5.2, 5.2].forEach((bx) => {
        [-3.2, -1.2, 0.8].forEach((bz) => {
          if (bx < 0 && bz > 0) return; // Clear space for Elevator!
          room.add(new Mesh3D(geoCylinder(0.62, 0.62, 1.25, 12), warmTimberMat).setPos(bx, 0.7, bz));
          room.add(new Mesh3D(geoCylinder(0.65, 0.65, 0.1, 12), ironMat).setPos(bx, 0.95, bz));
        });
        cols.push({ minX: cx + bx - 0.85, maxX: cx + bx + 0.85, minZ: cz - 4.0, maxZ: cz + (bx < 0 ? -0.3 : 1.6) });
      });
      room.add(new Mesh3D(geoBox(5.2, 1.05, 1.3), warmTimberMat).setPos(0, 0.6, -2.6));
      room.add(new Mesh3D(geoCylinder(0.28, 0.24, 0.45, 10), yuzuMat).setPos(-1.1, 1.36, -2.5));
      room.add(new Mesh3D(geoCylinder(0.28, 0.24, 0.45, 10), yuzuMat).setPos(1.1, 1.36, -2.5));
      cols.push({ minX: cx - 2.8, maxX: cx + 2.8, minZ: cz - 3.4, maxZ: cz - 1.8 });
      // REAL 3D SERVED CIDER MUG & APPLE CIDER DONUTS!
      addServedFoodToRoom(room, 'cider-donuts', 0, 1.13, -2.35, 'cider');
      props.push({
        id: 'cider-taste', x: cx, z: cz - 0.9, radius: 2.5, mood: 'is-seat',
        label: 'Order Warm Spiced Maple Cider & Apple Donuts', actionType: 'food', foodId: 'cider-donuts',
        dishName: 'Spiced Cider & Apple Donuts',
        sfx: 'chime', message: 'Clara pours a steaming mug of Hit Avenue Spiced Cider with fresh cinnamon apple donuts!'
      });
    }
  });

  // 29. AMBER CROSSING CLOCKTOWER — FLOOR 1: GEAR CHAMBER (z = 1440, with Antique Belfry Lift!)
  buildInteriorRoom('clocktower', 1440, 'CLOCKTOWER GEAR CHAMBER', {
    subtitle: 'AMBER CROSSING · WORKING BELFRY LIFT',
    width: 14, depth: 14, height: 5.2,
    floor: '#4c4944', floorMap: intMarbleTex, wall: '#543528', wallMap: intWallTex, ceiling: '#261a14',
    lightColor: '#ffd480', accentColor: '#f59e0b', signBg: '#1c140e',
    elevator: { style: 'brass', floorLabel: 'FLOOR 01 · GEARS', floors: CLOCKTOWER_FLOORS },
    populate(room, cx, cz, cols, props) {
      // Giant Interlocking Spinning 3D Brass Clockwork Gears + Swinging Pendulum!
      const gearSpecs = [
        { x: 1.0, y: 2.6, z: -4.2, r: 1.55, speed: 0.75 },
        { x: 3.4, y: 2.1, z: -4.0, r: 1.05, speed: -1.12 },
        { x: -1.4, y: 3.1, z: -4.1, r: 0.95, speed: -1.25 }
      ];
      gearSpecs.forEach((g) => {
        const gNode = new Node3D().setPos(g.x, g.y, g.z);
        gNode.add(new Mesh3D(geoCylinder(g.r, g.r, 0.24, 14), elevBrassMat).setRot(Math.PI * 0.5, 0, 0));
        gNode.add(new Mesh3D(geoBox(g.r * 2.1, 0.24, 0.28), intGoldMat));
        gNode.add(new Mesh3D(geoBox(0.24, g.r * 2.1, 0.28), intGoldMat));
        room.add(gNode);
        interiorAnims.clockGears.push({ node: gNode, speed: g.speed });
      });
      const pend = new Node3D().setPos(1.0, 4.4, -3.4);
      pend.add(new Mesh3D(geoCylinder(0.05, 0.05, 3.0, 8), elevBrassMat).setPos(0, -1.5, 0));
      pend.add(new Mesh3D(geoCylinder(0.55, 0.55, 0.16, 14), intGoldMat).setPos(0, -3.0, 0).setRot(Math.PI * 0.5, 0, 0));
      room.add(pend);
      interiorAnims.clockPendulum = pend;
      cols.push({ minX: cx - 2.6, maxX: cx + 4.8, minZ: cz - 5.2, maxZ: cz - 3.0 });
      props.push({
        id: 'clock-wind', x: cx + 1.0, z: cz - 1.9, radius: 2.6, mood: 'is-kiosk',
        label: 'Inspect 1904 Clockwork Escapement', actionType: 'chime',
        sfx: 'metal', message: 'Every brass gear ticks in sync with Amber Crossing! Take the brass Belfry Lift up to the Great Bell!'
      });
    }
  });

  // 30. AMBER CROSSING CLOCKTOWER — FLOOR 5: GREAT BELL BELFRY (z = 1490)
  buildInteriorRoom('clocktower-belfry', 1490, '5F CLOCKTOWER BELFRY', {
    subtitle: 'GREAT STATION BELL · VALLEY PANORAMA',
    width: 14, depth: 14, height: 5.2,
    floor: '#52493f', floorMap: intWoodTex, wall: '#543528', wallMap: intWallTex, ceiling: '#261a14',
    lightColor: '#ffe099', accentColor: '#f59e0b', signBg: '#1c140e',
    noStreetExit: true,
    spawnLocal: { x: -4.4, z: 2.2 },
    elevator: { style: 'brass', floorLabel: 'FLOOR 05 · BELFRY', floors: CLOCKTOWER_FLOORS },
    populate(room, cx, cz, cols, props) {
      // Colossal Suspended Bronze Great Station Bell!
      room.add(new Mesh3D(geoBox(4.8, 0.36, 0.36), warmTimberMat).setPos(1.0, 4.3, -1.2));
      room.add(new Mesh3D(geoCone(1.55, 2.25, 16), elevBrassMat).setPos(1.0, 2.8, -1.2));
      room.add(new Mesh3D(geoSphere(0.32, 10, 8), intGoldMat).setPos(1.0, 1.55, -1.2));
      cols.push({ minX: cx - 0.6, maxX: cx + 2.6, minZ: cz - 2.8, maxZ: cz + 0.4 });
      props.push({
        id: 'belfry-bell', x: cx + 1.0, z: cz + 1.4, radius: 2.8, mood: 'is-quest',
        label: 'Toll the Great Amber Crossing Bell!', actionType: 'bell',
        sfx: 'foghorn', message: 'BOOOONG!! The Great Bronze Bell echoes all the way across the autumn valley!'
      });
    }
  });

  // 31. HARBOR LIGHTHOUSE — FLOOR 1: KEEPER'S QUARTERS (z = 1540, with Spiral Lantern Lift!)
  buildInteriorRoom('lighthouse', 1540, 'LIGHTHOUSE KEEPER QUARTERS', {
    subtitle: 'NAUTICAL CHARTS · SPIRAL LIFT TO LANTERN ROOM',
    floor: '#70533c', floorMap: intWoodTex, wall: '#dce4ec', wallMap: intWallTex, ceiling: '#1e2c3a',
    lightColor: '#ffe8b8', accentColor: '#38bdf8', signBg: '#0b1929',
    elevator: { style: 'steel', floorLabel: 'FLOOR 01 · QUARTERS', floors: LIGHTHOUSE_FLOORS },
    populate(room, cx, cz, cols, props) {
      // Nautical Map Table + Brass Compass + Glowing Sea-Chart Lamp!
      room.add(new Mesh3D(geoBox(3.8, 0.92, 2.2), warmTimberMat).setPos(1.4, 0.52, -1.6));
      room.add(new Mesh3D(geoBox(3.2, 0.06, 1.7), createMaterial({ color: '#e0f2fe', roughness: 0.7 })).setPos(1.4, 1.02, -1.6));
      room.add(new Mesh3D(geoCylinder(0.22, 0.22, 0.14, 12), intGoldMat).setPos(2.4, 1.12, -1.3));
      cols.push({ minX: cx - 0.7, maxX: cx + 3.5, minZ: cz - 2.9, maxZ: cz - 0.3 });
      props.push({
        id: 'lighthouse-chart', x: cx + 1.4, z: cz + 0.5, radius: 2.5, mood: 'is-kiosk',
        label: 'Inspect Harbor Bay Nautical Charts', actionType: 'chime',
        sfx: 'chime', message: 'Harbor Bay Depth Charts logged! Ride the Spiral Lift on the west wall up to the 4F Fresnel Lantern Room!'
      });
    }
  });

  // 32. HARBOR LIGHTHOUSE — FLOOR 4: FRESNEL LANTERN ROOM (z = 1590)
  buildInteriorRoom('lighthouse-top', 1590, '4F FRESNEL LANTERN ROOM', {
    subtitle: 'ROTATING BEACON LENS · HARBOR FOGHORN',
    width: 14, depth: 14, height: 5.0,
    floor: '#2b3642', floorRough: 0.35, wall: '#172536', ceiling: '#0c1522',
    lightColor: '#fff0b3', accentColor: '#ffae34', signBg: '#0b1929',
    noStreetExit: true,
    spawnLocal: { x: -4.4, z: 2.2 },
    elevator: { style: 'steel', floorLabel: 'FLOOR 04 · LANTERN', floors: LIGHTHOUSE_FLOORS },
    populate(room, cx, cz, cols, props) {
      // Rotating Giant Golden Fresnel Beacon Lens!
      room.add(new Mesh3D(geoCylinder(1.2, 1.4, 1.2, 14), ironMat).setPos(1.0, 0.68, -1.4));
      const lensNode = new Node3D().setPos(1.0, 2.25, -1.4);
      lensNode.add(new Mesh3D(geoCylinder(0.95, 0.95, 1.6, 12), createMaterial({ color: '#fff8dc', emissive: '#ffcf66', emissiveIntensity: 2.4 })));
      lensNode.add(new Mesh3D(geoBox(0.32, 0.45, 7.2), createMaterial({ color: '#fef08a', emissive: '#fde047', emissiveIntensity: 1.8, transparent: true, opacity: 0.34 })));
      room.add(lensNode);
      interiorAnims.lighthouseLens = lensNode;
      cols.push({ minX: cx - 0.6, maxX: cx + 2.6, minZ: cz - 3.0, maxZ: cz + 0.2 });
      // Brass Foghorn Pull Lever Pedestal
      room.add(new Mesh3D(geoBox(0.9, 1.15, 0.9), ironMat).setPos(4.6, 0.65, 1.6));
      room.add(new Mesh3D(geoCylinder(0.08, 0.08, 0.65, 8), elevBrassMat).setPos(4.6, 1.45, 1.6));
      cols.push({ minX: cx + 4.0, maxX: cx + 5.2, minZ: cz + 1.0, maxZ: cz + 2.2 });
      props.push({
        id: 'lighthouse-foghorn', x: cx + 3.2, z: cz + 1.6, radius: 2.5, mood: 'is-quest',
        label: 'Sound the Harbor Bay Foghorn!', actionType: 'foghorn',
        sfx: 'foghorn', message: 'BWOOOOOOOH! Deep maritime foghorn blasts across Harbor Pier and the bay sailboats!'
      });
    }
  });

  // 33. PINECREST RIDGE FIRE LOOKOUT CABIN (z = 1640)
  buildInteriorRoom('lookout-cabin', 1640, 'PINECREST LOOKOUT CABIN', {
    subtitle: 'WOOD STOVE · TOPO MAP · ALPINE SHORTWAVE',
    floor: '#6b482c', floorMap: intWoodTex, wall: '#5c3c24', wallMap: intWoodTex, ceiling: '#362214',
    lightColor: '#ffbe78', accentColor: '#34d399', signBg: '#172920',
    populate(room, cx, cz, cols, props) {
      // Glowing Cast-Iron Wood Stove!
      room.add(new Mesh3D(geoBox(1.3, 1.35, 1.2), ironMat).setPos(-4.4, 0.74, -4.4));
      room.add(new Mesh3D(geoBox(0.75, 0.45, 0.14), createMaterial({ color: '#ff8822', emissive: '#ff5500', emissiveIntensity: 3.0 })).setPos(-4.4, 0.65, -3.76));
      room.add(new Mesh3D(geoCylinder(0.18, 0.18, 3.2, 8), ironMat).setPos(-4.4, 2.95, -4.4));
      cols.push({ minX: cx - 5.2, maxX: cx - 3.6, minZ: cz - 5.2, maxZ: cz - 3.6 });
      // Center Alpine Topographic Relief Map Table!
      room.add(new Mesh3D(geoBox(3.6, 0.92, 2.4), warmTimberMat).setPos(0.4, 0.52, -1.6));
      room.add(new Mesh3D(geoCone(0.65, 0.55, 7), createMaterial({ color: '#64748b', roughness: 0.8 })).setPos(0.4, 1.24, -1.6));
      room.add(new Mesh3D(geoCone(0.45, 0.4, 7), createMaterial({ color: '#e2e8f0', roughness: 0.5 })).setPos(1.1, 1.18, -1.2));
      cols.push({ minX: cx - 1.55, maxX: cx + 2.35, minZ: cz - 2.95, maxZ: cz - 0.25 });
      // Vintage Alpine Shortwave Radio Desk!
      room.add(new Mesh3D(geoBox(2.2, 0.95, 1.0), warmTimberMat).setPos(4.8, 0.55, -4.2));
      room.add(new Mesh3D(geoBox(1.1, 0.52, 0.55), ironMat).setPos(4.8, 1.28, -4.2));
      room.add(new Mesh3D(geoBox(0.55, 0.2, 0.08), intNeonMint).setPos(4.8, 1.32, -3.9));
      cols.push({ minX: cx + 3.5, maxX: cx + 6.1, minZ: cz - 4.9, maxZ: cz - 3.5 });
      props.push(
        {
          id: 'cabin-stove', x: cx - 4.4, z: cz - 2.4, radius: 2.5, mood: 'is-seat',
          label: 'Warm Up by the Wood Stove (+100% HP/Energy)', actionType: 'boost',
          sfx: 'chime', message: 'Crackling pine logs warm your boots! Full Health & Sprint Energy restored.'
        },
        {
          id: 'cabin-radio', x: cx + 4.8, z: cz - 2.5, radius: 2.5, mood: 'is-kiosk',
          label: 'Tune Alpine Weather Shortwave Radio', actionType: 'chime',
          sfx: 'arcade', message: 'SHORTWAVE CH-7: "Alpine storm holding above Mountain Terrain — Northstar Tunnel clear at 110 MPH!"'
        }
      );
    }
  });

  // 34. SUMMIT ALPINE SKI LODGE (Mountain Terrain West — z = 1690, Fireplace, Served Hot Cocoa & 5F Elevator!)
  buildInteriorRoom('ski-lodge', 1690, 'SUMMIT ALPINE SKI LODGE', {
    subtitle: 'STONE HEARTH · HOT COCOA BAR · 5F LIFT',
    floor: '#6b482e', floorMap: intWoodTex, wall: '#543824', wallMap: intWoodTex, ceiling: '#332014',
    lightColor: '#ffbe70', accentColor: '#ffae34', signBg: '#23160f',
    populate(room, cx, cz, cols, props) {
      room.add(new Mesh3D(geoBox(2.8, 3.6, 1.3), stoneRimMat).setPos(0, 1.85, -5.8));
      room.add(new Mesh3D(geoBox(1.4, 0.9, 0.3), createMaterial({ color: '#ff8822', emissive: '#ff5500', emissiveIntensity: 3.2 })).setPos(0, 0.72, -5.1));
      cols.push({ minX: cx - 1.55, maxX: cx + 1.55, minZ: cz - 6.6, maxZ: cz - 4.95 });
      room.add(new Mesh3D(geoBox(1.3, 1.05, 5.2), warmTimberMat).setPos(4.6, 0.6, -1.2));
      cols.push({ minX: cx + 3.85, maxX: cx + 5.35, minZ: cz - 3.9, maxZ: cz + 1.5 });
      addServedFoodToRoom(room, 'hot-cocoa', 4.35, 1.13, -1.2, 'latte');
      props.push(
        {
          id: 'lodge-cocoa', x: cx + 3.0, z: cz - 1.2, radius: 2.4, mood: 'is-seat',
          label: 'Order Spiced Hot Cocoa & Alpine Fondue', actionType: 'food', foodId: 'hot-cocoa',
          dishName: 'Spiced Hot Cocoa & Fondue',
          sfx: 'bell', message: 'The lodge bartender slides a steaming mug of Spiced Hot Cocoa & warm croissant onto the cedar bar!'
        },
        {
          id: 'lodge-fire', x: cx, z: cz - 3.4, radius: 2.6, mood: 'is-quest',
          label: 'Relax by the Roaring Hearth (+100% HP/Energy)', actionType: 'boost',
          sfx: 'chime', message: 'Warm alpine hearth fire restores full Health & Sprint Energy!'
        }
      );
    }
  });

  // 35. GLACIER OBSERVATORY & WEATHER DOME (Mountain Terrain East — z = 1740, Star Scanner!)
  buildInteriorRoom('observatory', 1740, 'GLACIER OBSERVATORY', {
    subtitle: 'ALPINE TELESCOPE · CONSTELLATION SCANNER',
    floor: '#1f2937', floorMap: intMarbleTex, wall: '#182234', wallMap: intWallTex, ceiling: '#0b1220',
    lightColor: '#7dd3fc', accentColor: '#38bdf8', signBg: '#0c192c',
    populate(room, cx, cz, cols, props) {
      room.add(new Mesh3D(geoCylinder(1.2, 1.5, 1.1, 12), ironMat).setPos(0, 0.62, -1.6));
      room.add(new Mesh3D(geoCylinder(0.42, 0.56, 3.8, 12), createMaterial({ color: '#e2e8f0', roughness: 0.25, metalness: 0.72 })).setPos(0, 2.35, -1.6).setRot(-0.62, 0.25, 0));
      cols.push({ minX: cx - 1.6, maxX: cx + 1.6, minZ: cz - 3.2, maxZ: cz + 0.0 });
      props.push({
        id: 'obs-scan', x: cx, z: cz + 1.2, radius: 2.8, mood: 'is-quest',
        label: 'Scan Constellations with Glacier Telescope (+40 CR)', actionType: 'stars',
        sfx: 'synth', message: 'Telescope locked onto an alpine nebula!'
      });
    }
  });

  // 36. PINECREST GENERAL STORE & BAIT SHOP (Pinecrest Ridge West — z = 1790)
  buildInteriorRoom('general-store', 1790, 'PINECREST GENERAL STORE', {
    subtitle: 'CAMPFIRE PIE · TRAIL GEAR · MOUNTAIN JUKEBOX',
    floor: '#6b482e', floorMap: intWoodTex, wall: '#5c4028', wallMap: intWoodTex, ceiling: '#362415',
    lightColor: '#ffd494', accentColor: '#f59e0b', signBg: '#1c1917',
    populate(room, cx, cz, cols, props) {
      room.add(new Mesh3D(geoBox(6.4, 1.05, 1.2), warmTimberMat).setPos(0, 0.6, -3.2));
      cols.push({ minX: cx - 3.4, maxX: cx + 3.4, minZ: cz - 3.9, maxZ: cz - 2.5 });
      addServedFoodToRoom(room, 'campfire-pie', 0, 1.13, -3.0, 'cider');
      room.add(new Mesh3D(geoBox(1.2, 1.9, 0.9), createMaterial({ color: '#7c2d12', roughness: 0.4 })).setPos(-4.6, 1.0, -2.6));
      room.add(new Mesh3D(geoBox(0.9, 0.9, 0.14), createMaterial({ color: '#fde68a', emissive: '#f59e0b', emissiveIntensity: 2.2 })).setPos(-4.6, 1.35, -2.12));
      cols.push({ minX: cx - 5.3, maxX: cx - 3.9, minZ: cz - 3.2, maxZ: cz - 2.0 });
      props.push(
        {
          id: 'gen-pie', x: cx, z: cz - 1.4, radius: 2.4, mood: 'is-seat',
          label: 'Order Warm Campfire Pie & Apple Cider', actionType: 'food', foodId: 'campfire-pie',
          dishName: 'Campfire Pie & Cider',
          sfx: 'bell', message: 'Fresh Campfire Pie & warm spiced cider served right onto the Pinecrest General Store counter!'
        },
        {
          id: 'gen-jukebox', x: cx - 4.2, z: cz - 0.8, radius: 2.4, mood: 'is-kiosk',
          label: 'Play Vintage Mountain Jukebox', actionType: 'chime',
          sfx: 'jazz', message: 'Warm vinyl jazz chord echoes through the cedar rafters of Pinecrest General Store!'
        }
      );
    }
  });

  // 37. AURORA BAY BOATHOUSE & CAFÉ (Aurora Terminus West — z = 1840)
  buildInteriorRoom('boathouse', 1840, 'AURORA BAY BOATHOUSE', {
    subtitle: 'SMOKED SALMON · NORTHERN LIGHTS LOUNGE',
    floor: '#324b5c', floorMap: intWoodTex, wall: '#1f3646', wallMap: intWoodTex, ceiling: '#0c1f2c',
    lightColor: '#6ee7b7', accentColor: '#34d399', signBg: '#062026',
    populate(room, cx, cz, cols, props) {
      room.add(new Mesh3D(geoBox(6.8, 1.05, 1.2), warmTimberMat).setPos(0, 0.6, -3.0));
      cols.push({ minX: cx - 3.6, maxX: cx + 3.6, minZ: cz - 3.7, maxZ: cz - 2.3 });
      addServedFoodToRoom(room, 'salmon-plate', 0, 1.13, -2.8, 'sushi');
      props.push({
        id: 'boat-salmon', x: cx, z: cz - 1.2, radius: 2.5, mood: 'is-seat',
        label: 'Order Fresh Aurora Smoked Salmon Platter', actionType: 'food', foodId: 'salmon-plate',
        dishName: 'Aurora Smoked Salmon Platter',
        sfx: 'bell', message: 'Chef serves a fresh cedar plank of Aurora Bay Smoked Salmon right onto the boathouse bar!'
      });
    }
  });

  function setActiveInteriorRoom(activeId) {
    Object.entries(interiors).forEach(([id, room]) => {
      if (room.node) room.node.visible = (id === activeId);
    });
  }

  // Interactive 3D Bowling Physics (aimOffset: -0.9..+0.9, hook: -0.6..+0.6, power: 0.4..1.0)
  function setBowlingGuide(visible, aimOffset = 0) {
    if (!interiorAnims.bowlingGuide) return;
    interiorAnims.bowlingGuide.visible = Boolean(visible);
    interiorAnims.bowlingGuide.position.x = -4.2 + aimOffset;
    if (interiorAnims.bowlingBall && !interiorAnims.bowlingActive) {
      interiorAnims.bowlingBall.setPos(-4.2 + aimOffset, 0.42, 2.8);
    }
  }

  function triggerBowlingRoll(aimOffset = 0, hook = 0, power = 0.85, onResult = null) {
    interiorAnims.bowlingActive = true;
    interiorAnims.bowlingTimer = 0.01;
    interiorAnims.bowlingAim = aimOffset;
    interiorAnims.bowlingHook = hook;
    interiorAnims.bowlingPower = Math.max(0.45, Math.min(1.0, power));
    interiorAnims.bowlingOnResult = onResult;
    interiorAnims.bowlingImpactDone = false;
    interiorAnims.bowlingHitPins = new Set();
    if (interiorAnims.bowlingGuide) interiorAnims.bowlingGuide.visible = false;
  }

  function triggerBowlingStrike() {
    triggerBowlingRoll(0, 0, 0.92, null);
  }

  function triggerBilliardsBreak() {
    if (!interiorAnims.billiardsBalls) return;
    interiorAnims.billiardsTimer = 3.2;
    interiorAnims.billiardsBalls.forEach((b, idx) => {
      b.x = b.baseX;
      b.z = b.baseZ;
      if (idx === 0) {
        b.vx = (Math.random() - 0.5) * 0.4;
        b.vz = -4.8;
      } else {
        const ang = (idx / 7) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        const spd = 1.6 + Math.random() * 2.4;
        b.vx = Math.cos(ang) * spd;
        b.vz = Math.sin(ang) * spd - 0.8;
      }
    });
  }

  // Live 3D Activity Effects (Arrows, Axes, Snowballs, Gold Coins, Water Ripples, Fishing Bobber, Drone, Snowman Props!)
  const activityFxGroup = new Node3D();
  root.add(activityFxGroup);
  const fxProjectiles = [];
  const fxStuckProps = [];
  const fxRipples = [];

  const fxArrowShaftMat = createMaterial({ color: '#92400e', roughness: 0.72 });
  const fxArrowFletchMat = createMaterial({ color: '#ef4444', roughness: 0.55 });
  const fxSteelMat = createMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.18 });
  const fxSnowMat = createMaterial({ color: '#f8fafc', roughness: 0.9 });
  const fxGoldMat = createMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.7, metalness: 0.9, roughness: 0.14 });
  const fxCyanMat = createMaterial({ color: '#67e8f9', emissive: '#06b6d4', emissiveIntensity: 1.9 });
  const fxBobberMat = createMaterial({ color: '#ef4444', emissive: '#b91c1c', emissiveIntensity: 0.5 });

  // 3D Target Reticle Ring (shows aim point on Archery / Axe / Snowball targets)
  const rangeReticle = new Node3D();
  rangeReticle.add(new Mesh3D(geoCylinder(0.24, 0.24, 0.05, 16), fxCyanMat).setRot(0, 0, Math.PI * 0.5));
  rangeReticle.visible = false;
  activityFxGroup.add(rangeReticle);

  function setRangeGuide(visible, x = 0, y = 1.2, z = 0, rotY = 0) {
    rangeReticle.visible = Boolean(visible);
    if (visible) rangeReticle.setPos(x, y, z).setRot(0, rotY, 0);
  }

  // 3D Fishing Bobber
  const fishingBobber = new Node3D();
  fishingBobber.add(new Mesh3D(geoSphere(0.11, 10, 8), fxBobberMat));
  fishingBobber.add(new Mesh3D(geoCylinder(0.018, 0.018, 0.26, 6), fxSnowMat).setPos(0, 0.14, 0));
  fishingBobber.visible = false;
  activityFxGroup.add(fishingBobber);
  const fishingState = { active: false, x: 0, y: 0, z: 0, biting: false };

  function setFishingBobber(visible, x = 0, y = 0, z = 0, biting = false) {
    fishingState.active = Boolean(visible);
    fishingState.x = x;
    fishingState.y = y;
    fishingState.z = z;
    fishingState.biting = Boolean(biting);
    fishingBobber.visible = Boolean(visible);
    if (visible) fishingBobber.setPos(x, y, z);
  }

  // 3D Cyber-Drone (Northstar Gateway Neon Gate)
  const cyberDroneNode = new Node3D();
  cyberDroneNode.add(new Mesh3D(geoBox(0.55, 0.14, 0.55), createMaterial({ color: '#0f172a', metalness: 0.75, roughness: 0.25 })));
  cyberDroneNode.add(new Mesh3D(geoBox(0.62, 0.05, 0.14), fxCyanMat).setPos(0, 0.02, 0));
  const droneRotors = [];
  [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]].forEach(([rx, rz]) => {
    cyberDroneNode.add(new Mesh3D(geoBox(0.22, 0.04, 0.06), fxSteelMat).setPos(rx * 0.55, 0.04, rz * 0.55).setRot(0, Math.atan2(rx, rz), 0));
    const rotor = new Mesh3D(geoCylinder(0.20, 0.20, 0.025, 10), fxCyanMat).setPos(rx, 0.09, rz);
    cyberDroneNode.add(rotor);
    droneRotors.push(rotor);
  });
  cyberDroneNode.visible = false;
  activityFxGroup.add(cyberDroneNode);

  function setCyberDrone(visible, x = 14.5, y = 2.0, z = 3112, yaw = 0, pitch = 0, roll = 0) {
    cyberDroneNode.visible = Boolean(visible);
    if (visible) cyberDroneNode.setPos(x, y, z).setRot(pitch, yaw, roll);
  }

  // 3D Snowman Sculpting Accessories (Mountain Terrain z=2518, x=-16.5)
  const snowmanAcc = new Node3D().setPos(-16.5, 0, 2518);
  const snowStage1 = new Node3D(); // Coal eyes + carrot nose
  const coalMat = createMaterial({ color: '#111827', roughness: 0.9 });
  const carrotMat = createMaterial({ color: '#f97316', roughness: 0.7 });
  snowStage1.add(new Mesh3D(geoSphere(0.05, 8, 6), coalMat).setPos(0.28, 2.30, -0.10));
  snowStage1.add(new Mesh3D(geoSphere(0.05, 8, 6), coalMat).setPos(0.28, 2.30, 0.10));
  snowStage1.add(new Mesh3D(geoCone(0.055, 0.30, 8), carrotMat).setPos(0.42, 2.20, 0).setRot(0, 0, -Math.PI * 0.5));
  snowStage1.visible = false;
  const snowStage2 = new Node3D(); // Red scarf + stick arms
  snowStage2.add(new Mesh3D(geoCylinder(0.36, 0.38, 0.14, 12), fxArrowFletchMat).setPos(0, 1.94, 0));
  snowStage2.add(new Mesh3D(geoCylinder(0.035, 0.04, 1.1, 6), fxArrowShaftMat).setPos(0, 1.66, 0.78).setRot(1.15, 0, 0));
  snowStage2.add(new Mesh3D(geoCylinder(0.035, 0.04, 1.1, 6), fxArrowShaftMat).setPos(0, 1.66, -0.78).setRot(-1.15, 0, 0));
  snowStage2.visible = false;
  const snowStage3 = new Node3D(); // Classic Top Hat
  snowStage3.add(new Mesh3D(geoCylinder(0.44, 0.44, 0.06, 14), coalMat).setPos(0, 2.50, 0));
  snowStage3.add(new Mesh3D(geoCylinder(0.28, 0.30, 0.46, 14), coalMat).setPos(0, 2.75, 0));
  snowStage3.add(new Mesh3D(geoCylinder(0.305, 0.305, 0.08, 14), fxArrowFletchMat).setPos(0, 2.58, 0));
  snowStage3.visible = false;
  snowmanAcc.add(snowStage1).add(snowStage2).add(snowStage3);
  activityFxGroup.add(snowmanAcc);

  function upgradeSnowman(level) {
    snowStage1.visible = level >= 1;
    snowStage2.visible = level >= 2;
    snowStage3.visible = level >= 3;
  }

  function spawnWaterRipple(x, y, z, color = '#67e8f9') {
    const rMat = createMaterial({ color, emissive: color, emissiveIntensity: 1.15, roughness: 0.1 });
    const ring = new Mesh3D(geoCylinder(0.28, 0.28, 0.025, 16), rMat).setPos(x, y, z);
    activityFxGroup.add(ring);
    fxRipples.push({ mesh: ring, age: 0, maxAge: 0.95 });
  }

  function spawnActivityProjectile(kind, startPos, targetPos, onImpact = null) {
    const node = new Node3D().setPos(startPos.x, startPos.y, startPos.z);
    if (kind === 'arrow') {
      node.add(new Mesh3D(geoCylinder(0.016, 0.016, 0.92, 6), fxArrowShaftMat).setRot(Math.PI * 0.5, 0, 0));
      node.add(new Mesh3D(geoCone(0.036, 0.12, 6), fxSteelMat).setPos(0, 0, 0.48).setRot(Math.PI * 0.5, 0, 0));
      node.add(new Mesh3D(geoBox(0.14, 0.015, 0.16), fxArrowFletchMat).setPos(0, 0, -0.38));
      node.add(new Mesh3D(geoBox(0.015, 0.14, 0.16), fxArrowFletchMat).setPos(0, 0, -0.38));
    } else if (kind === 'axe') {
      node.add(new Mesh3D(geoCylinder(0.022, 0.024, 0.58, 8), fxArrowShaftMat).setRot(Math.PI * 0.5, 0, 0));
      node.add(new Mesh3D(geoBox(0.045, 0.20, 0.16), fxSteelMat).setPos(0, 0.07, 0.22));
    } else if (kind === 'coin') {
      node.add(new Mesh3D(geoCylinder(0.08, 0.08, 0.02, 12), fxGoldMat));
    } else if (kind === 'cannonball') {
      node.add(new Mesh3D(geoSphere(0.24, 10, 8), createMaterial({ color: '#1e293b', metalness: 0.85, roughness: 0.25 })));
    } else if (kind === 'golfball') {
      node.add(new Mesh3D(geoSphere(0.09, 10, 8), fxSnowMat));
    } else if (kind === 'ring') {
      node.add(new Mesh3D(geoCylinder(0.26, 0.26, 0.06, 14), fxGoldMat));
    } else {
      node.add(new Mesh3D(geoSphere(0.11, 10, 8), fxSnowMat));
    }
    activityFxGroup.add(node);
    const dist = Math.hypot(targetPos.x - startPos.x, targetPos.z - startPos.z);
    const dur = kind === 'arrow' ? Math.max(0.22, dist / 24)
      : (kind === 'cannonball' ? Math.max(0.55, dist / 26)
      : (kind === 'golfball' ? Math.max(0.45, dist / 9.5)
      : (kind === 'coin' || kind === 'ring' ? 0.62 : Math.max(0.32, dist / 14))));
    const arcH = kind === 'arrow' ? 0.55
      : (kind === 'cannonball' ? 4.4
      : (kind === 'golfball' ? 0.02
      : (kind === 'coin' || kind === 'ring' ? 1.85 : 1.15)));
    fxProjectiles.push({
      kind, node,
      sx: startPos.x, sy: startPos.y, sz: startPos.z,
      tx: targetPos.x, ty: targetPos.y, tz: targetPos.z,
      t: 0, dur, arcH,
      yaw: Math.atan2(targetPos.x - startPos.x, targetPos.z - startPos.z),
      onImpact
    });
  }

  function cycleCinemaReel() {
    if (!interiorAnims.cinemaScreenMat) return;
    const reels = [
      { col: '#bae6fd', em: '#38bdf8' },
      { col: '#fbcfe8', em: '#ec4899' },
      { col: '#fde68a', em: '#f59e0b' },
      { col: '#bbf7d0', em: '#34d399' }
    ];
    interiorAnims.cinemaReelIdx = (interiorAnims.cinemaReelIdx + 1) % reels.length;
    const r = reels[interiorAnims.cinemaReelIdx];
    interiorAnims.cinemaScreenMat.color = parseRGB(r.col);
    interiorAnims.cinemaScreenMat.emissive = parseRGB(r.em);
  }

  function triggerClubPulse() {
    interiorAnims.clubPulseTimer = 4.5;
  }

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

  // Main Northstar City ground slab (walkable East x: 7..134 AND Westside Promenade x: -46..-7, z: 3060..3960!)
  northCity.add(new Mesh3D(geoBox(132, 0.36, 900), neonSidewalkMat).setPos(73, -0.04, 3510));
  northCity.add(new Mesh3D(geoBox(42, 0.36, 900), neonSidewalkMat).setPos(-27, -0.04, 3510));
  // Starlight Avenue (x = 22), Aurora Boulevard (x = 76) & Northstar West Promenade (x = -10.5)
  northCity.add(new Mesh3D(geoBox(14, 0.08, 860), neonRoadVMat).setPos(22, 0.14, 3510));
  northCity.add(new Mesh3D(geoBox(14, 0.08, 860), neonRoadVMat).setPos(76, 0.14, 3510));
  northCity.add(new Mesh3D(geoBox(7.5, 0.08, 860), neonRoadVMat).setPos(-10.5, 0.14, 3510));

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

  // Northstar City Neon Skyscrapers — ALL 19 SKYSCRAPERS 100% ENTERABLE WITH BESPOKE INTERIORS & ELEVATORS!
  const northBldgs = [
    // Main Starlight Ave Row (x = 49)
    { x: 49, z: 3148, w: 26, d: 24, h: 48, neon: cyberCyanMat, store: { name: 'Gateway Transit Exchange', sub: 'NORTHSTAR OPS · 30F ELEVATOR', bg: '#0b1929', fg: '#38bdf8', interiorId: 'hq' } },
    { x: 49, z: 3255, w: 28, d: 34, h: 66, neon: cyberVioletMat, store: { name: 'Starlight Cinema Dome', sub: '70MM WIDESCREEN · POPCORN', bg: '#180c24', fg: '#c084fc', interiorId: 'cinema' } },
    { x: 49, z: 3365, w: 28, d: 34, h: 58, neon: cyberPinkMat, store: { name: 'Neon Strike Bowling', sub: 'GLOWING LANES · BILLIARDS', bg: '#1d1026', fg: '#ec4899', interiorId: 'bowling' } },
    { x: 49, z: 3452, w: 26, d: 22, h: 42, neon: cyberPinkMat, store: { name: 'Starlight Ramen Bar', sub: 'MIDNIGHT NOODLES · OPEN', bg: '#1c0d1b', fg: '#ec4899', interiorId: 'ramen' } },
    { x: 49, z: 3504, w: 26, d: 22, h: 52, neon: cyberCyanMat, store: { name: 'Northstar Tech Arcade', sub: '24H NEON ARCADE · ENTER', bg: '#091426', fg: '#22d3ee', interiorId: 'arcade' } },
    { x: 49, z: 3630, w: 28, d: 34, h: 78, neon: cyberPinkMat, store: { name: 'Prism Cyber Hotel', sub: 'SKY SUITES · 36F AURORA POOL', bg: '#1b112e', fg: '#f472b6', interiorId: 'cyber-hotel-lobby' } },
    { x: 49, z: 3735, w: 28, d: 34, h: 72, neon: cyberVioletMat, store: { name: 'Pulse Cyber-Jazz Club', sub: 'NEON DANCEFLOOR · LIVE DJ', bg: '#1f0b24', fg: '#ec4899', interiorId: 'club' } },
    { x: 49, z: 3812, w: 26, d: 24, h: 86, neon: cyberVioletMat, store: { name: 'Northstar Sky-Gallery', sub: 'OBSERVATORY · ELEVATOR TO 36F', bg: '#14112b', fg: '#a855f7', interiorId: 'gallery' } },
    { x: 49, z: 3868, w: 26, d: 24, h: 92, neon: cyberMintMat, store: { name: 'Quantum Spire Tower', sub: 'VAULT · 40F TRADING ELEVATOR', bg: '#0f1629', fg: '#34d399', interiorId: 'bank' } },
    // East Row along Aurora Boulevard (x = 104)
    { x: 104, z: 3180, w: 30, d: 42, h: 64, neon: cyberCyanMat, store: { name: 'Aurora Residences', sub: 'GAMER LOFTS · 18F GARDEN', bg: '#0f201a', fg: '#34d399', interiorId: 'apt-lobby' } },
    { x: 104, z: 3320, w: 30, d: 42, h: 84, neon: cyberPinkMat, store: { name: 'Midnight Synth Diner', sub: '24H SHAKES · NEON JUKEBOX', bg: '#260b12', fg: '#fb7185', interiorId: 'diner' } },
    { x: 104, z: 3480, w: 32, d: 44, h: 98, neon: cyberCyanMat, store: { name: 'Solaris Cyber Hotel', sub: 'ELEVATOR · 36F AURORA POOL', bg: '#140b24', fg: '#22d3ee', interiorId: 'cyber-hotel-lobby' } },
    { x: 104, z: 3640, w: 30, d: 42, h: 88, neon: cyberVioletMat, store: { name: 'Helios Sound Studio', sub: 'SYNTHS · MIXING · ON AIR', bg: '#1f1021', fg: '#a855f7', interiorId: 'studio' } },
    { x: 104, z: 3820, w: 32, d: 46, h: 104, neon: cyberMintMat, store: { name: 'Aether Spa & Pool Club', sub: 'HEATED LAP POOL · SAUNA', bg: '#0b2229', fg: '#2dd4bf', interiorId: 'gym' } },
    // West Skyline framing the left side of the tracks (x = -26) — East-facing doors onto West Promenade!
    { x: -26, z: 3180, w: 26, d: 40, h: 56, neon: cyberCyanMat, doorSide: 1, store: { name: 'West Portal Coffee Lab', sub: 'NITRO ESPRESSO · ROASTERY', bg: '#1c120d', fg: '#ffae34', interiorId: 'coffee' } },
    { x: -26, z: 3360, w: 26, d: 42, h: 74, neon: cyberPinkMat, doorSide: 1, store: { name: 'Cyberia Modern Museum', sub: 'KINETIC SCULPTURES · OPEN', bg: '#0f172a', fg: '#38bdf8', interiorId: 'museum' } },
    { x: -26, z: 3520, w: 26, d: 42, h: 82, neon: cyberVioletMat, doorSide: 1, store: { name: 'Starlight Vinyl & Press', sub: 'RARE RECORDS · BOOKS', bg: '#14112b', fg: '#a855f7', interiorId: 'books' } },
    { x: -26, z: 3700, w: 26, d: 42, h: 76, neon: cyberCyanMat, doorSide: 1, store: { name: 'Nova Sky-Suites Hotel', sub: 'PRISM ELEVATOR · 36F POOL', bg: '#140b24', fg: '#22d3ee', interiorId: 'cyber-hotel-lobby' } },
    { x: -26, z: 3840, w: 26, d: 44, h: 90, neon: cyberMintMat, doorSide: 1, store: { name: 'Eclipse Rooftop Lounge', sub: 'CYBER NIGHTCLUB · DJ DECK', bg: '#1f0b24', fg: '#34d399', interiorId: 'club' } }
  ];
  northBldgs.forEach((b, idx) => {
    northCity.add(new Mesh3D(geoBox(b.w, b.h, b.d), cyberGlassMat).setPos(b.x, b.h * 0.5, b.z));
    // Glowing vertical neon corner accents & rooftop crown strip!
    const faceSign = b.doorSide > 0 ? 1 : -1;
    northCity.add(new Mesh3D(geoBox(b.w + 0.4, 0.55, b.d + 0.4), b.neon).setPos(b.x, b.h + 0.28, b.z));
    northCity.add(new Mesh3D(geoBox(0.35, b.h * 0.85, 0.35), b.neon).setPos(b.x + faceSign * (b.w * 0.5 + 0.05), b.h * 0.5, b.z - b.d * 0.5 - 0.05));
    northCity.add(new Mesh3D(geoBox(0.35, b.h * 0.85, 0.35), b.neon).setPos(b.x + faceSign * (b.w * 0.5 + 0.05), b.h * 0.5, b.z + b.d * 0.5 + 0.05));
    buildingColliders.push({ minX: b.x - b.w * 0.5 - 0.6, maxX: b.x + b.w * 0.5 + 0.6, minZ: b.z - b.d * 0.5 - 0.6, maxZ: b.z + b.d * 0.5 + 0.6, maxY: b.h + 0.56 });

    if (b.store) {
      const signTex = createStorefrontSignTexture(b.store.name, b.store.sub, b.store.bg, b.store.fg);
      northCity.add(
        new Mesh3D(geoPlane(12.2, 2.7), createMaterial({ map: signTex, emissiveMap: signTex, emissive: '#ffffff', emissiveIntensity: 1.05, doubleSided: true }))
          .setPos(b.x + faceSign * (b.w * 0.5 + 0.14), 4.9, b.z)
          .setRot(0, faceSign < 0 ? -Math.PI * 0.5 : Math.PI * 0.5, 0)
      );
      const doorX = b.x + faceSign * (b.w * 0.5 + 0.12);
      northCity.add(new Mesh3D(geoBox(0.24, 3.0, 2.5), createMaterial({ color: b.store.fg, emissive: b.store.fg, emissiveIntensity: 0.9, roughness: 0.2 })).setPos(doorX, 1.55, b.z));
      northCity.add(new Mesh3D(geoBox(1.5, 0.16, 3.8), ironMat).setPos(doorX + faceSign * 0.65, 3.25, b.z));
      buildingDoors.push({
        id: `north-${idx}-${b.store.interiorId}`,
        name: b.store.name,
        interiorId: b.store.interiorId,
        doorX: doorX + faceSign * 1.15,
        doorZ: b.z,
        returnX: doorX + faceSign * 2.35,
        returnZ: b.z,
        returnYaw: faceSign < 0 ? -Math.PI * 0.5 : Math.PI * 0.5
      });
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
  const NORTHSTAR_DRIVERS = [
    { name: 'Kenji Takahashi', initials: 'KT', role: 'Cyber-Coupe Courier · Starlight Ave', accent: '#22d3ee', lines: ['Starlight Avenue hits differently at midnight! Hop in and cruise beneath the neon skybridges.', 'I pick up midnight tonkotsu & salmon nigiri from Starlight Ramen Bar every shift.', 'Keep driving north to Aurora Terminus and you can loop straight back to Hit Avenue!'] },
    { name: 'Sora Vance', initials: 'SV', role: 'Hologram Artist · Neon Pink Coupe', accent: '#ec4899', lines: ['Need a lift down Aurora Boulevard? My cyber-coupe runs whisper-quiet on magnetic suspension!', 'I designed the rotating hologram spheres inside Northstar Sky-Gallery—have you ridden its elevator to the 36F pool?', 'Love watching the northern lights shimmer above Aurora Terminus.'] },
    { name: 'Milo Reyes', initials: 'MR', role: 'Arcade Champ · Starlight SUV', accent: '#a855f7', lines: ['Just set a new reflex record at Northstar Tech Arcade! Hop in for a midnight cruise!', 'Prism Cyber Hotel’s 5-floor glass elevator takes you right up to the Aurora Rooftop Pool.', 'Starlight Ave never sleeps—watch the neon crosswalks glow!'] },
    { name: 'Freya Lind', initials: 'FL', role: 'Aurora Researcher · Emerald Coupe', accent: '#34d399', lines: ['Headed back from Aurora Overlook Pier! Climb in and let’s cruise under the skybridges.', 'My sister Captain Astrid watches the northern beacon—did you pick up her Aurora Compass Prism yet?', 'Northstar City was built to shine all night beneath the aurora ribbons.'] }
  ];
  for (let i = 0; i < 10; i++) {
    const lane = i % 4;
    const x = lane === 0 ? 18.8 : (lane === 1 ? 25.2 : (lane === 2 ? 72.8 : 79.2));
    const altLaneX = lane === 0 ? 25.2 : (lane === 1 ? 18.8 : (lane === 2 ? 79.2 : 72.8));
    const dir = (lane === 0 || lane === 2) ? 1 : -1;
    const z = 3100 + i * 82;
    const isCyan = i % 2 === 0;
    const built = buildRealisticCar({
      color: neonCarColors[i % neonCarColors.length],
      isSuv: i % 3 === 0,
      neonMat: isCyan ? cyberCyanMat : cyberPinkMat,
      neonHex: isCyan ? '#22d3ee' : '#ec4899'
    });
    const drv = NORTHSTAR_DRIVERS[i % NORTHSTAR_DRIVERS.length];
    const exitDriver = makeCarExitDriver(drv.accent);
    northCity.add(exitDriver.root);
    built.node.setPos(x, 0, z).setRot(0, dir > 0 ? 0 : Math.PI, 0);
    northCity.add(built.node);
    trafficCars.push({
      id: `ns-car-${i}`,
      node: built.node,
      bodyPivot: built.bodyPivot,
      driverDoorPivot: built.driverDoorPivot,
      wheels: built.wheels,
      frontSteerPivots: built.frontSteerPivots,
      hazardMat: built.hazardMat,
      brakeMat: built.brakeMat,
      accidentSmoke: built.accidentSmoke,
      smokePuffs: built.smokePuffs,
      exitDriver,
      x,
      laneX: x,
      altLaneX,
      z,
      dir,
      yaw: dir > 0 ? 0 : Math.PI,
      phase: 'drive',
      phaseTimer: 0,
      turnStartX: x,
      turnTargetX: altLaneX,
      turnBaseZ: z,
      turnStartYaw: dir > 0 ? 0 : Math.PI,
      justHaltedAtEnd: false,
      accidentPartner: null,
      accidentSpot: null,
      accidentRole: 0,
      accidentMediated: false,
      accidentCooldown: 0,
      accidentJustStarted: false,
      doorOpenAmt: 0,
      steerAngle: 0,
      pitchAmt: 0,
      rollAmt: 0,
      joltTimer: 0,
      speed: 12.5 + (i % 4) * 2.6,
      curSpeed: 12.5 + (i % 4) * 2.6,
      minZ: 3085,
      maxZ: 3935,
      city: 'Northstar City',
      bodyColor: neonCarColors[i % neonCarColors.length],
      neonHex: isCyan ? '#22d3ee' : '#ec4899',
      carLabel: i % 3 === 0 ? 'Cyber SUV' : 'Cyber Coupe',
      driver: drv,
      stopped: false,
      stopTimer: 0,
      playerRiding: false,
      dialogueIdx: 0
    });
  }

  // AURORA TERMINUS WATERFRONT (z = 4200): Northern Bay, Illuminated Overlook Pier, Aurora Sky Ribbons & Rail End Buffer!
  northCity.add(new Mesh3D(geoPlane(260, 360), waterMat).setPos(130, -0.1, 4200).setRot(-Math.PI / 2, 0, 0));
  northCity.add(new Mesh3D(geoBox(28, 0.35, 32), pierWoodMat).setPos(20.5, 0.25, 4200));
  [-15.4, 15.4].forEach((sideZ) => {
    const rz = 4200 + sideZ;
    northCity.add(new Mesh3D(geoBox(25.5, 0.10, 0.10), cyberMintMat).setPos(21.0, 1.18, rz));
    buildingColliders.push({ minX: 8.5, maxX: 34.4, minZ: rz - 0.28, maxZ: rz + 0.28, maxY: 1.6 });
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

  // Autumn Crossing 3D Lemonade Stand at z = 180 (Buy Lemonade with Credits for >100 Overcharged Energy!)
  {
    const lx = 11.5, lz = 185.6;
    const lemWoodMat = createMaterial({ map: createWoodPlankTexture('#a16207', 2, 2), color: '#d99a4e', roughness: 0.78 });
    const lemYellowMat = createMaterial({ color: '#facc15', emissive: '#eab308', emissiveIntensity: 0.28, roughness: 0.35 });
    const lemWhiteMat = createMaterial({ color: '#fefce8', roughness: 0.55 });
    const lemGlassMat = createMaterial({ color: '#fde047', emissive: '#facc15', emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.15 });
    // Wooden counter & side posts
    root.add(new Mesh3D(geoBox(3.0, 1.05, 1.25), lemWoodMat).setPos(lx, 0.56, lz));
    root.add(new Mesh3D(geoBox(3.15, 0.12, 1.42), lemWhiteMat).setPos(lx, 1.12, lz));
    [[-1.38, -0.52], [1.38, -0.52], [-1.38, 0.52], [1.38, 0.52]].forEach(([px, pz]) => {
      root.add(new Mesh3D(geoBox(0.11, 2.55, 0.11), lemWoodMat).setPos(lx + px, 1.32, lz + pz));
    });
    // Yellow & cream striped canopy awning
    for (let si = 0; si < 5; si++) {
      root.add(new Mesh3D(geoBox(0.66, 0.14, 1.85), si % 2 === 0 ? lemYellowMat : lemWhiteMat).setPos(lx - 1.32 + si * 0.66, 2.66, lz).setRot(0.12, 0, 0));
    }
    // Glowing signboard on the canopy header
    const lemSignTex = createStorefrontSignTexture('FRESH LEMONADE', '25 CR · OVERCHARGE ENERGY >100', '#422006', '#facc15');
    root.add(new Mesh3D(geoPlane(2.9, 0.68), createMaterial({ map: lemSignTex, emissiveMap: lemSignTex, emissive: '#ffffff', emissiveIntensity: 0.92, doubleSided: true })).setPos(lx, 2.28, lz - 0.64).setRot(0, Math.PI, 0));
    // Glass lemonade pitcher + stacked yellow cups on the counter!
    root.add(new Mesh3D(geoCylinder(0.14, 0.18, 0.36, 10), lemGlassMat).setPos(lx - 0.55, 1.36, lz - 0.15));
    [0.25, 0.52, 0.78].forEach((cx) => {
      root.add(new Mesh3D(geoCylinder(0.065, 0.05, 0.18, 8), lemYellowMat).setPos(lx + cx, 1.27, lz - 0.22));
    });
    // Friendly 3D Lemonade Vendor standing behind the counter!
    const lemVendor = makeCarExitDriver('#eab308');
    lemVendor.root.visible = true;
    lemVendor.root.setPos(lx, 0.08, lz + 0.95).setRot(0, Math.PI, 0);
    root.add(lemVendor.root);
    // Warm lantern light + solid collider (zero noclip!)
    const lemLight = new PointLight3D('#fde047', 11, 22).setPos(lx, 2.4, lz - 0.8);
    root.add(lemLight);
    lampLights.push({ light: lemLight, stationZ: 180, baseIntensity: 11, range: 95 });
    buildingColliders.push({ minX: lx - 1.65, maxX: lx + 1.65, minZ: lz - 0.75, maxZ: lz + 1.35, maxY: 2.75 });
  }

  const trunkMat = createMaterial({ map: createBarkTexture(), roughness: 0.94, bumpScale: 0.68 });
  const crownMat = createMaterial({ map: foliageTex, color: '#ffffff', roughness: 0.86, bumpScale: 0.55 });
  function addTreeCluster(zStart, zEnd, count, palette, style = 'deciduous', onlyWest = false) {
    const trunks = new InstancedMesh3D(geoCylinder(0.18, 0.34, 4.2, 7), trunkMat, count);
    // Multi-tiered realistic evergreens (3 layered boughs) & lush asymmetric deciduous canopies (2 layered clusters)!
    const crownGeoA = style === 'pine' ? geoCone(2.7, 5.2, 9) : geoSphere(2.8, 10, 8);
    const crownGeoB = style === 'pine' ? geoCone(2.1, 4.6, 9) : geoSphere(2.15, 9, 7);
    const crownGeoC = style === 'pine' ? geoCone(1.4, 3.8, 8) : null;
    const crownsA = new InstancedMesh3D(crownGeoA, crownMat, count);
    const crownsB = new InstancedMesh3D(crownGeoB, crownMat, count);
    const crownsC = crownGeoC ? new InstancedMesh3D(crownGeoC, crownMat, count) : null;
    crownsB.castShadow = false;
    if (crownsC) crownsC.castShadow = false;
    [trunks, crownsA, crownsB, crownsC].forEach((m) => {
      if (!m) return;
      m.zMin = zStart - 30;
      m.zMax = zEnd + 30;
    });

    for (let i = 0; i < count; i++) {
      const z = zStart + Math.random() * (zEnd - zStart);
      // NEVER place trees in Harbor Bay (z=890..1270), Aurora Bay (z=4020..4380), Downtown, Mountain Tunnels, Northstar City, Capybara Zoo, or Off-Station Clearings!
      const inOffStationClearing =
        (z >= -28 && z <= 28) ||
        (z >= 336 && z <= 388) ||
        (z >= 688 && z <= 754) ||
        (z >= 2120 && z <= 2200) ||
        (z >= 2480 && z <= 2564) ||
        (z >= 4158 && z <= 4244);
      const forceWest = onlyWest || (z >= 870 && z <= 1290) || (z >= 1310 && z <= 1910) || (z >= 2580 && z <= 4520);
      const side = forceWest ? -1 : (Math.random() > 0.5 ? 1 : -1);
      const minDistX = inOffStationClearing ? 34.0 : 12.0;
      const x = side * (minDistX + Math.random() * 58);
      const sc = 0.72 + Math.random() * 0.95;
      const ry = Math.random() * Math.PI * 2;
      const rgb = parseRGB(palette[i % palette.length]);
      const j = 0.88 + Math.random() * 0.24;
      const colA = [clamp(rgb[0] * j * 0.92, 0, 1), clamp(rgb[1] * j * 0.92, 0, 1), clamp(rgb[2] * j * 0.92, 0, 1)];
      const colB = [clamp(rgb[0] * j * 1.04, 0, 1), clamp(rgb[1] * j * 1.04, 0, 1), clamp(rgb[2] * j * 1.04, 0, 1)];
      const colC = [clamp(rgb[0] * j * 1.14, 0, 1), clamp(rgb[1] * j * 1.14, 0, 1), clamp(rgb[2] * j * 1.14, 0, 1)];

      trunks.setInstance(i, { x, y: 2.0 * sc, z }, { x: 0, y: ry, z: 0 }, { x: sc, y: sc, z: sc });
      solidCylinders.push({ x, z, r: 0.36 * sc, minY: 0, maxY: 4.5 * sc });
      if (style === 'pine') {
        crownsA.setInstance(i, { x, y: 4.6 * sc, z }, { x: 0, y: ry, z: 0 }, { x: sc, y: sc, z: sc }, colA);
        crownsB.setInstance(i, { x, y: 7.1 * sc, z }, { x: 0, y: ry + 0.5, z: 0 }, { x: sc, y: sc, z: sc }, colB);
        crownsC.setInstance(i, { x, y: 9.4 * sc, z }, { x: 0, y: ry + 1.1, z: 0 }, { x: sc, y: sc, z: sc }, colC);
      } else {
        crownsA.setInstance(i, { x, y: 5.2 * sc, z }, { x: 0, y: ry, z: 0 }, { x: sc * 1.05, y: sc * 0.92, z: sc * 1.05 }, colA);
        crownsB.setInstance(i, { x: x + Math.cos(ry) * 0.85 * sc, y: 6.45 * sc, z: z + Math.sin(ry) * 0.85 * sc }, { x: 0, y: ry, z: 0 }, { x: sc * 0.92, y: sc * 0.85, z: sc * 0.92 }, colB);
      }
    }
    root.add(trunks, crownsA, crownsB);
    if (crownsC) root.add(crownsC);
  }

  addTreeCluster(-52, 560, 320, ['#b8321c', '#d8691e', '#e39a2b', '#8d2417', '#c94c1d'], 'deciduous', false);
  addTreeCluster(540, 960, 220, ['#2e6930', '#3d7d34', '#4d8e3b', '#235427', '#569942'], 'deciduous', false);
  addTreeCluster(960, 1280, 110, ['#2e6930', '#3d7d34', '#4d8e3b'], 'deciduous', true); // Keep Harbor bay clear on East!
  addTreeCluster(1920, 2580, 340, ['#1b3329', '#213d32', '#26453a', '#162922'], 'pine', false);
  addTreeCluster(2975, 3100, 95, ['#132d2b', '#163834', '#1d4440'], 'pine', true); // Northern mountain foothills!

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

  let trafficAnimClock = 0;

  function updateEnvironment(dt, focusZ, trainZ, env) {
    trafficAnimClock += dt;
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

    // Animate live city traffic cars:
    // 1) Realistic avenue-end halt (door swings open, articulated driver walks out & looks around, climbs back in, door shuts, steered U-turn with body roll)
    // 2) Zero car-to-car noclip + live fender-bender accident scene where both NPCs step out and exchange insurance info!
    const t = trafficAnimClock;
    const hazardPulse = Math.sin(t * 7.5) > 0 ? 2.4 : 0.0;
    const setDriverPose = (drv, x, z, yaw, walkPhase, walkAmp, talking, showCard) => {
      if (!drv || !drv.root) return;
      drv.root.visible = true;
      drv.root.setPos(x, 0, z).setRot(0, yaw, 0);
      const stride = Math.sin(walkPhase) * 0.55 * walkAmp;
      drv.leftLeg.rotation.x = stride;
      drv.rightLeg.rotation.x = -stride;
      if (talking) {
        drv.leftArm.rotation.x = -0.35 + Math.sin(t * 4.4) * 0.28;
        drv.leftArm.rotation.z = 0.14;
        drv.rightArm.rotation.x = showCard ? -1.05 + Math.sin(t * 2.5) * 0.08 : -0.45 + Math.cos(t * 3.8) * 0.25;
        drv.rightArm.rotation.z = -0.10;
        drv.head.rotation.y = Math.sin(t * 2.1) * 0.18;
        drv.head.rotation.x = Math.sin(t * 3.4) * 0.08;
      } else {
        drv.leftArm.rotation.x = -stride * 0.8;
        drv.leftArm.rotation.z = 0.06;
        drv.rightArm.rotation.x = stride * 0.8;
        drv.rightArm.rotation.z = -0.06;
        drv.head.rotation.y = walkAmp < 0.15 ? Math.sin(t * 1.9) * 0.42 : 0;
        drv.head.rotation.x = 0;
      }
      if (drv.infoCard) drv.infoCard.visible = Boolean(showCard);
    };

    for (const car of trafficCars) {
      const cMin = car.minZ !== undefined ? car.minZ : 1335;
      const cMax = car.maxZ !== undefined ? car.maxZ : 1885;
      car.accidentJustStarted = false;
      if (car.accidentCooldown > 0) car.accidentCooldown = Math.max(0, car.accidentCooldown - dt);
      if (car.joltTimer > 0) car.joltTimer = Math.max(0, car.joltTimer - dt);

      if (car.stopped && !car.playerRiding) {
        car.stopTimer = Math.max(0, car.stopTimer - dt);
        if (car.stopTimer <= 0) car.stopped = false;
      }

      let targetDoor = 0;
      let targetSteer = 0;
      let targetPitch = 0;
      let targetRoll = 0;
      let hazardsOn = false;
      let brakingHard = false;

      if (car.phase === 'accident') {
        // FULL LIVE ACCIDENT & INFO-EXCHANGE SCENE (14.5 seconds total)
        car.curSpeed = 0;
        hazardsOn = true;
        brakingHard = true;
        car.phaseTimer -= dt;
        const elapsed = 14.5 - car.phaseTimer;
        const sinY = Math.sin(car.yaw);
        const cosY = Math.cos(car.yaw);
        // Door exit point in world space (driver side local x=+1.35, z=+0.15)
        const doorWorldX = car.x + cosY * 1.38 + sinY * 0.15;
        const doorWorldZ = car.z - sinY * 1.38 + cosY * 0.15;
        const spot = car.accidentSpot || { x: doorWorldX + 0.6, z: doorWorldZ };
        const partner = car.accidentPartner;
        const offsetSign = car.accidentRole === 0 ? -0.62 : 0.62;
        const standX = spot.x;
        const standZ = spot.z + offsetSign;

        if (elapsed < 0.7) {
          // 0.0 - 0.7s: Driver door swings open
          targetDoor = clamp(elapsed / 0.65, 0, 1);
          if (car.exitDriver) car.exitDriver.root.visible = false;
        } else if (elapsed < 2.6) {
          // 0.7 - 2.6s: Driver steps out & walks to meeting point between bumpers
          targetDoor = elapsed < 1.5 ? 1 : clamp(1 - (elapsed - 1.5) / 0.7, 0.25, 1);
          const u = clamp((elapsed - 0.7) / 1.9, 0, 1);
          const sU = u * u * (3 - 2 * u);
          const dx = lerp(doorWorldX, standX, sU);
          const dz = lerp(doorWorldZ, standZ, sU);
          const faceYaw = Math.atan2(standX - doorWorldX, standZ - doorWorldZ);
          setDriverPose(car.exitDriver, dx, dz, faceYaw, elapsed * 9.5, 1.0, false, false);
        } else if (elapsed < 11.8) {
          // 2.6 - 11.8s: Exchanging insurance cards & gesturing beside the cars!
          targetDoor = 0.25;
          const facePartnerYaw = car.accidentRole === 0 ? 0 : Math.PI;
          const showCard = elapsed > 4.8 && elapsed < 10.6;
          setDriverPose(car.exitDriver, standX, standZ, facePartnerYaw, 0, 0, true, showCard);
        } else if (elapsed < 13.7) {
          // 11.8 - 13.7s: Walk back to driver door
          const u = clamp((elapsed - 11.8) / 1.9, 0, 1);
          const sU = u * u * (3 - 2 * u);
          targetDoor = clamp(0.25 + sU * 0.75, 0.25, 1);
          const dx = lerp(standX, doorWorldX, sU);
          const dz = lerp(standZ, doorWorldZ, sU);
          const faceYaw = Math.atan2(doorWorldX - standX, doorWorldZ - standZ);
          setDriverPose(car.exitDriver, dx, dz, faceYaw, elapsed * 9.5, 1.0, false, false);
        } else {
          // 13.7 - 14.5s: Driver back inside, door swings shut cleanly
          if (car.exitDriver) car.exitDriver.root.visible = false;
          targetDoor = clamp(1 - (elapsed - 13.7) / 0.75, 0, 1);
        }

        // Animate subtle hood steam puffs on the front car/rear-ender
        if (car.accidentSmoke) {
          car.accidentSmoke.visible = elapsed < 12.2;
          if (car.smokePuffs) {
            for (let s = 0; s < car.smokePuffs.length; s++) {
              const ph = ((t * 0.85 + s * 0.25) % 1);
              car.smokePuffs[s].setPos(
                Math.sin(t * 2.2 + s * 1.7) * 0.16 * ph,
                0.08 + ph * 1.15,
                Math.cos(t * 1.8 + s) * 0.12 * ph
              );
              const sc = 0.55 + ph * 1.1;
              car.smokePuffs[s].setScale(sc, sc * 0.85, sc);
            }
          }
        }

        if (car.phaseTimer <= 0) {
          if (car.exitDriver) car.exitDriver.root.visible = false;
          if (car.accidentSmoke) car.accidentSmoke.visible = false;
          car.phase = 'drive';
          car.accidentPartner = null;
          car.accidentSpot = null;
          car.accidentMediated = false;
          car.accidentCooldown = 16.0;
          car.curSpeed = 1.4;
          if (partner && partner.phase === 'accident') {
            partner.phaseTimer = Math.min(partner.phaseTimer, 0.05);
          }
        }
      } else if (car.phase === 'halt') {
        // POLISHED AVENUE-END HALT: hazards blink, door opens, driver steps out & checks avenue, climbs back in, door closes!
        car.curSpeed = 0;
        hazardsOn = true;
        brakingHard = true;
        car.phaseTimer -= dt;
        const totalHalt = 3.4;
        const elapsed = totalHalt - car.phaseTimer;
        const sinY = Math.sin(car.yaw);
        const cosY = Math.cos(car.yaw);
        const doorX = car.x + cosY * 1.32 + sinY * 0.18;
        const doorZ = car.z - sinY * 1.32 + cosY * 0.18;
        const outX = car.x + cosY * 2.18 + sinY * 0.45;
        const outZ = car.z - sinY * 2.18 + cosY * 0.45;

        if (elapsed < 0.55) {
          targetDoor = clamp(elapsed / 0.52, 0, 1);
          if (car.exitDriver) car.exitDriver.root.visible = false;
        } else if (elapsed < 1.35) {
          targetDoor = 1;
          const u = clamp((elapsed - 0.55) / 0.8, 0, 1);
          const sU = u * u * (3 - 2 * u);
          const dx = lerp(doorX, outX, sU);
          const dz = lerp(doorZ, outZ, sU);
          const faceYaw = Math.atan2(outX - doorX, outZ - doorZ);
          setDriverPose(car.exitDriver, dx, dz, faceYaw, elapsed * 9.0, 1.0, false, false);
        } else if (elapsed < 2.15) {
          targetDoor = 0.72;
          // Driver stands outside looking left & right down the avenue
          setDriverPose(car.exitDriver, outX, outZ, car.yaw, 0, 0, false, false);
        } else if (elapsed < 2.95) {
          targetDoor = 1;
          const u = clamp((elapsed - 2.15) / 0.8, 0, 1);
          const sU = u * u * (3 - 2 * u);
          const dx = lerp(outX, doorX, sU);
          const dz = lerp(outZ, doorZ, sU);
          const faceYaw = Math.atan2(doorX - outX, doorZ - outZ);
          setDriverPose(car.exitDriver, dx, dz, faceYaw, elapsed * 9.0, 1.0, false, false);
        } else {
          if (car.exitDriver) car.exitDriver.root.visible = false;
          targetDoor = clamp(1 - (elapsed - 2.95) / 0.42, 0, 1);
        }

        if (car.phaseTimer <= 0) {
          if (car.exitDriver) car.exitDriver.root.visible = false;
          car.phase = 'turning';
          car.phaseTimer = 0;
          car.turnStartX = car.x;
          car.turnTargetX = car.altLaneX;
          car.turnBaseZ = car.z;
          car.turnStartYaw = car.dir > 0 ? 0 : Math.PI;
        }
      } else if (car.phase === 'turning') {
        // POLISHED 180-DEGREE CURVED U-TURN WITH STEERED FRONT WHEELS, BODY ROLL & SMOOTH ARC VELOCITY!
        if (car.exitDriver) car.exitDriver.root.visible = false;
        if (car.accidentSmoke) car.accidentSmoke.visible = false;
        hazardsOn = true;
        const turnDur = 2.65;
        car.phaseTimer = Math.min(turnDur, car.phaseTimer + dt);
        const rawT = car.phaseTimer / turnDur;
        // Smoother quintic ease for realistic steering wheel lock & unwind
        const ease = rawT * rawT * rawT * (rawT * (rawT * 6 - 15) + 10);
        const arcRadiusZ = Math.abs(car.turnTargetX - car.turnStartX) * 0.52;
        car.x = lerp(car.turnStartX, car.turnTargetX, ease);
        car.z = car.turnBaseZ + car.dir * Math.sin(ease * Math.PI) * arcRadiusZ;
        const turnSign = car.turnTargetX > car.turnStartX ? -1 : 1;
        car.yaw = car.turnStartYaw + turnSign * ease * Math.PI;
        const turnArcWeight = Math.sin(rawT * Math.PI);
        targetSteer = turnSign * 0.48 * turnArcWeight;
        targetRoll = -turnSign * 0.055 * turnArcWeight;
        car.curSpeed = 1.4 + turnArcWeight * 3.8;

        if (car.phaseTimer >= turnDur) {
          car.dir = -car.dir;
          const prevLane = car.laneX;
          car.laneX = car.altLaneX;
          car.altLaneX = prevLane;
          car.x = car.laneX;
          car.z = clamp(car.turnBaseZ, cMin + 2, cMax - 2);
          car.yaw = car.dir > 0 ? 0 : Math.PI;
          car.phase = 'drive';
          car.curSpeed = 1.6;
        }
      } else {
        // NORMAL DRIVING PHASE: smooth avenue-end braking + smart same-lane car-following (prevents casual noclip!)
        if (car.exitDriver) car.exitDriver.root.visible = false;
        if (car.accidentSmoke) car.accidentSmoke.visible = false;

        const distToEnd = car.dir > 0 ? (cMax - car.z) : (car.z - cMin);
        let targetSpd = (car.stopped && !car.playerRiding) ? 0 : car.speed;
        if (distToEnd < 28) {
          targetSpd = Math.min(targetSpd, Math.max(0, Math.pow(distToEnd / 28, 0.85) * car.speed));
          if (distToEnd < 18) brakingHard = true;
        }

        // Look ahead in the same lane so normal traffic slows gracefully behind slower/halted cars
        let nearestAhead = 999;
        let aheadCar = null;
        for (const other of trafficCars) {
          if (other === car || other.city !== car.city) continue;
          if (Math.abs(other.x - car.x) > 2.35) continue;
          const dz = (other.z - car.z) * car.dir;
          if (dz > 0 && dz < nearestAhead) {
            nearestAhead = dz;
            aheadCar = other;
          }
        }
        if (aheadCar && nearestAhead < 14.5) {
          if (nearestAhead < 6.4) {
            targetSpd = Math.min(targetSpd, Math.max(0, aheadCar.curSpeed * 0.4));
            brakingHard = true;
          } else {
            const frac = clamp((nearestAhead - 6.4) / 8.1, 0, 1);
            targetSpd = Math.min(targetSpd, lerp(aheadCar.curSpeed, car.speed, frac));
            if (targetSpd < car.curSpeed - 1.5) brakingHard = true;
          }
        }

        const prevSpd = car.curSpeed !== undefined ? car.curSpeed : car.speed;
        const accelRate = targetSpd < prevSpd ? 3.8 : 2.6;
        car.curSpeed = lerp(prevSpd, targetSpd, Math.min(1, dt * accelRate));
        if (Math.abs(car.curSpeed) < 0.08 && targetSpd <= 0.1) car.curSpeed = 0;

        // Realistic chassis brake nose-dive & acceleration squat
        const accelDelta = (car.curSpeed - prevSpd) / Math.max(0.008, dt);
        targetPitch = clamp(-accelDelta * 0.0045, -0.042, 0.048);

        car.z += car.dir * car.curSpeed * dt;
        car.yaw = car.dir > 0 ? 0 : Math.PI;

        if (distToEnd <= 1.2 || (car.dir > 0 && car.z >= cMax) || (car.dir < 0 && car.z <= cMin)) {
          car.z = clamp(car.z, cMin, cMax);
          car.curSpeed = 0;
          car.phase = 'halt';
          car.phaseTimer = 3.4;
          car.justHaltedAtEnd = true;
        }
      }

      // Smoothly interpolate door swing, front steering, suspension pitch/roll, and lights
      car.doorOpenAmt = lerp(car.doorOpenAmt || 0, targetDoor, Math.min(1, dt * 7.5));
      car.steerAngle = lerp(car.steerAngle || 0, targetSteer, Math.min(1, dt * 8.5));
      car.pitchAmt = lerp(car.pitchAmt || 0, targetPitch, Math.min(1, dt * 9.0));
      car.rollAmt = lerp(car.rollAmt || 0, targetRoll, Math.min(1, dt * 7.0));

      const joltPitch = car.joltTimer > 0 ? Math.sin(car.joltTimer * 44) * 0.075 * (car.joltTimer / 0.45) : 0;
      if (car.bodyPivot) {
        car.bodyPivot.setRot(car.pitchAmt + joltPitch, 0, car.rollAmt);
      }
      if (car.driverDoorPivot) {
        car.driverDoorPivot.rotation.y = car.doorOpenAmt * 1.08;
      }
      if (car.frontSteerPivots) {
        for (const sp of car.frontSteerPivots) sp.rotation.y = car.steerAngle;
      }
      if (car.hazardMat) {
        car.hazardMat.emissiveIntensity = hazardsOn ? hazardPulse : 0.0;
      }
      if (car.brakeMat) {
        car.brakeMat.emissiveIntensity = (brakingHard || car.stopped) ? 2.4 : 0.85;
      }
    }

    // STRICT CAR-TO-CAR PHYSICAL COLLISION RESOLUTION (ZERO NOCLIP!) + TRIGGER LIVE ACCIDENT SCENE!
    for (let i = 0; i < trafficCars.length; i++) {
      const a = trafficCars[i];
      for (let j = i + 1; j < trafficCars.length; j++) {
        const b = trafficCars[j];
        if (a.city !== b.city) continue;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const minSepX = 2.18;
        const minSepZ = 4.92;
        if (Math.abs(dx) < minSepX && Math.abs(dz) < minSepZ) {
          // Physically separate both cars immediately so they NEVER clip through each other!
          const overlapX = minSepX - Math.abs(dx);
          const overlapZ = minSepZ - Math.abs(dz);
          if (Math.abs(dx) < 1.35 || overlapZ <= overlapX) {
            const push = (overlapZ * 0.5 + 0.04) * (dz >= 0 ? 1 : -1);
            a.z -= push;
            b.z += push;
          } else {
            const push = (overlapX * 0.5 + 0.04) * (dx >= 0 ? 1 : -1);
            a.x -= push;
            b.x += push;
          }

          // If they actually collided while moving (and neither is already in an accident), launch the full accident scene!
          const impactSpeed = Math.abs(a.curSpeed || 0) + Math.abs(b.curSpeed || 0);
          const canTriggerAccident = a.phase !== 'accident' && b.phase !== 'accident'
            && (a.accidentCooldown || 0) <= 0 && (b.accidentCooldown || 0) <= 0
            && (impactSpeed > 1.6 || a.phase === 'turning' || b.phase === 'turning');
          if (canTriggerAccident) {
            const midZ = (a.z + b.z) * 0.5;
            const sideX = Math.max(a.x, b.x) + 1.95;
            const spot = { x: sideX, z: midZ };
            a.phase = 'accident';
            b.phase = 'accident';
            a.phaseTimer = 14.5;
            b.phaseTimer = 14.5;
            a.curSpeed = 0;
            b.curSpeed = 0;
            a.joltTimer = 0.45;
            b.joltTimer = 0.45;
            a.accidentPartner = b;
            b.accidentPartner = a;
            a.accidentSpot = spot;
            b.accidentSpot = spot;
            a.accidentRole = 0;
            b.accidentRole = 1;
            a.accidentMediated = false;
            b.accidentMediated = false;
            a.accidentJustStarted = true;
          } else {
            // Soft bump while already stopped/cooling down: zero velocity so no jitter
            a.curSpeed = Math.min(a.curSpeed || 0, 0.2);
            b.curSpeed = Math.min(b.curSpeed || 0, 0.2);
          }
        }
      }
    }

    // Apply final world transforms & wheel spin after physical separation
    for (const car of trafficCars) {
      car.node.setPos(car.x, 0, car.z).setRot(0, car.yaw, 0);
      if (car.wheels && car.curSpeed > 0.05) {
        const spin = (car.curSpeed * dt) / 0.35;
        for (const w of car.wheels) w.rotation.x += spin;
      }
    }

    // Animate 3D Sliding Walk-In Elevator Doors smoothly in every active room!
    for (const r of Object.values(interiors)) {
      if (!r.elevator || !r.node || !r.node.visible) continue;
      const ev = r.elevator;
      ev.doorProgress += (ev.doorTarget - ev.doorProgress) * Math.min(1, dt * 6.5);
      if (Math.abs(ev.doorTarget - ev.doorProgress) < 0.005) ev.doorProgress = ev.doorTarget;
      const slide = ev.doorProgress * 1.04;
      ev.leftDoor.position.z = ev.baseEz - 0.56 - slide;
      ev.rightDoor.position.z = ev.baseEz + 0.56 + slide;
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

    // Animate live 3D Interior Centerpieces (Clocktower Gears, Lighthouse Lens, Holo Train, DJ Bars, Bowling Strike!)
    for (const g of interiorAnims.clockGears) g.node.rotation.z = nowSec * g.speed;
    if (interiorAnims.clockPendulum) interiorAnims.clockPendulum.rotation.z = Math.sin(nowSec * 1.9) * 0.34;
    if (interiorAnims.lighthouseLens) interiorAnims.lighthouseLens.rotation.y = nowSec * 1.15;
    if (interiorAnims.miniTrain) interiorAnims.miniTrain.position.x = 1.0 + Math.sin(nowSec * 0.65) * 3.1;
    if (interiorAnims.discoPrism) {
      const spinSpd = interiorAnims.clubPulseTimer > 0 ? 3.8 : 1.1;
      interiorAnims.discoPrism.rotation.y += dt * spinSpd;
      interiorAnims.discoPrism.rotation.x = Math.sin(nowSec * 1.4) * 0.28;
    }
    if (interiorAnims.clubPulseTimer > 0) interiorAnims.clubPulseTimer = Math.max(0, interiorAnims.clubPulseTimer - dt);
    const djBoost = interiorAnims.clubPulseTimer > 0 ? 1.5 : 1.0;
    for (const b of interiorAnims.djBars) {
      b.mesh.scale.y = (0.35 + 0.65 * Math.abs(Math.sin(nowSec * 5.2 + b.phase))) * djBoost;
    }
    if (interiorAnims.museumSculpture) {
      interiorAnims.museumSculpture.rotation.y = nowSec * 0.55;
      interiorAnims.museumSculpture.position.y = 2.15 + Math.sin(nowSec * 1.8) * 0.14;
    }
    if (interiorAnims.bowlingActive && interiorAnims.bowlingBall) {
      interiorAnims.bowlingTimer += dt;
      const bt = interiorAnims.bowlingTimer;
      const spdDur = 1.38 - (interiorAnims.bowlingPower || 0.85) * 0.42;
      const aimX = -4.2 + (interiorAnims.bowlingAim || 0);
      const hook = interiorAnims.bowlingHook || 0;
      if (bt < spdDur) {
        const u = bt / spdDur;
        const ballX = Math.max(-5.05, Math.min(-3.35, aimX + hook * u * u));
        interiorAnims.bowlingBall.position.x = ballX;
        interiorAnims.bowlingBall.position.z = lerp(2.8, -6.5, u);
        interiorAnims.bowlingBall.rotation.x -= dt * (14 + (interiorAnims.bowlingPower || 0.85) * 10);
      } else if (bt < spdDur + 1.85) {
        const u = Math.min(1, (bt - spdDur) / 0.65);
        const finalX = Math.max(-5.05, Math.min(-3.35, aimX + hook));
        const isGutter = Math.abs(finalX - (-4.2)) > 0.78;
        if (!interiorAnims.bowlingImpactDone) {
          interiorAnims.bowlingImpactDone = true;
          interiorAnims.bowlingHitPins = new Set();
          if (!isGutter) {
            const impactRadius = 0.48 + (interiorAnims.bowlingPower || 0.85) * 0.44;
            const centerErr = Math.abs(finalX - (-4.2));
            interiorAnims.bowlingPins.forEach((p, idx) => {
              const dx = Math.abs(p.baseX - finalX);
              if (centerErr < 0.22 && (interiorAnims.bowlingPower || 0.85) > 0.72) {
                interiorAnims.bowlingHitPins.add(idx); // Clean pocket STRIKE!
              } else if (dx < impactRadius) {
                interiorAnims.bowlingHitPins.add(idx);
              }
            });
          }
          if (typeof interiorAnims.bowlingOnResult === 'function') {
            const count = interiorAnims.bowlingHitPins.size;
            interiorAnims.bowlingOnResult(count, count === 10, isGutter);
          }
        }
        interiorAnims.bowlingBall.position.z = -7.3;
        interiorAnims.bowlingPins.forEach((p, idx) => {
          if (interiorAnims.bowlingHitPins && interiorAnims.bowlingHitPins.has(idx)) {
            p.node.setPos(p.baseX + p.vx * u * 0.45, p.baseY + Math.sin(u * Math.PI) * 0.9, p.baseZ + p.vz * u * 0.35);
            p.node.setRot(u * 2.2, 0, u * (p.vx >= 0 ? -1.8 : 1.8));
          }
        });
      } else {
        interiorAnims.bowlingActive = false;
        interiorAnims.bowlingTimer = 0;
        interiorAnims.bowlingBall.setPos(-4.2, 0.42, 2.8);
        for (const p of interiorAnims.bowlingPins) {
          p.node.setPos(p.baseX, p.baseY, p.baseZ).setRot(0, 0, 0);
        }
      }
    }

    // Animate 3D Billiards Break Balls
    if (interiorAnims.billiardsTimer > 0 && interiorAnims.billiardsBalls) {
      interiorAnims.billiardsTimer = Math.max(0, interiorAnims.billiardsTimer - dt);
      for (const b of interiorAnims.billiardsBalls) {
        b.x += b.vx * dt;
        b.z += b.vz * dt;
        b.vx *= Math.pow(0.28, dt);
        b.vz *= Math.pow(0.28, dt);
        if (b.x < 3.62) { b.x = 3.62; b.vx = Math.abs(b.vx) * 0.8; }
        if (b.x > 5.38) { b.x = 5.38; b.vx = -Math.abs(b.vx) * 0.8; }
        if (b.z < -2.38) { b.z = -2.38; b.vz = Math.abs(b.vz) * 0.8; }
        if (b.z > 1.18) { b.z = 1.18; b.vz = -Math.abs(b.vz) * 0.8; }
        b.mesh.setPos(b.x, 1.11, b.z);
      }
    }

    // Animate Live 3D Activity Projectiles (Arrows, Spinning Axes, Snowballs, Gold Coins)
    for (let i = fxProjectiles.length - 1; i >= 0; i--) {
      const p = fxProjectiles[i];
      p.t += dt;
      const u = Math.min(1, p.t / p.dur);
      const x = lerp(p.sx, p.tx, u);
      const z = lerp(p.sz, p.tz, u);
      const y = lerp(p.sy, p.ty, u) + Math.sin(u * Math.PI) * p.arcH;
      p.node.setPos(x, y, z);
      if (p.kind === 'arrow') {
        const pitch = -Math.cos(u * Math.PI) * 0.35;
        p.node.setRot(pitch, p.yaw, 0);
      } else if (p.kind === 'axe') {
        p.node.setRot(p.t * 16.5, p.yaw, 0);
      } else if (p.kind === 'coin') {
        p.node.setRot(p.t * 18, p.yaw, p.t * 9);
      }
      if (u >= 1) {
        if (p.kind === 'arrow' || p.kind === 'axe') {
          // Stick arrow or axe physically into the target bale!
          p.node.setPos(p.tx, p.ty, p.tz);
          if (p.kind === 'axe') p.node.setRot(0.35, p.yaw, 0);
          fxStuckProps.push(p.node);
          while (fxStuckProps.length > 14) {
            const old = fxStuckProps.shift();
            old.visible = false;
            const ci = activityFxGroup.children.indexOf(old);
            if (ci >= 0) activityFxGroup.children.splice(ci, 1);
          }
        } else {
          if (p.kind === 'coin') spawnWaterRipple(p.tx, p.ty + 0.05, p.tz, '#facc15');
          else spawnWaterRipple(p.tx, p.ty, p.tz, '#f8fafc');
          p.node.visible = false;
          const ci = activityFxGroup.children.indexOf(p.node);
          if (ci >= 0) activityFxGroup.children.splice(ci, 1);
        }
        if (typeof p.onImpact === 'function') p.onImpact();
        fxProjectiles.splice(i, 1);
      }
    }

    // Animate 3D Expanding Water Ripples & Snow Puffs
    for (let i = fxRipples.length - 1; i >= 0; i--) {
      const r = fxRipples[i];
      r.age += dt;
      const u = r.age / r.maxAge;
      const sc = 0.6 + u * 3.8;
      r.mesh.setScale(sc, Math.max(0.05, 1 - u), sc);
      if (u >= 1) {
        r.mesh.visible = false;
        const ci = activityFxGroup.children.indexOf(r.mesh);
        if (ci >= 0) activityFxGroup.children.splice(ci, 1);
        fxRipples.splice(i, 1);
      }
    }

    // Animate 3D Fishing Bobber & Cyber-Drone Rotors
    if (fishingState.active && fishingBobber.visible) {
      const bob = fishingState.biting ? (-0.18 + Math.sin(nowSec * 22) * 0.08) : (Math.sin(nowSec * 3.8) * 0.045);
      fishingBobber.setPos(fishingState.x, fishingState.y + bob, fishingState.z);
    }
    if (cyberDroneNode.visible) {
      for (const rot of droneRotors) rot.rotation.y += dt * 28;
    }
    // Smoothly swing open the Treasure Island 1,000 CR Chest lid & bob Cannon Cove buoys!
    const targetLid = islandChest.opened ? -1.42 : 0;
    islandChest.openAngle = lerp(islandChest.openAngle, targetLid, Math.min(1, dt * 6.5));
    islandChest.lidPivot.rotation.z = islandChest.openAngle;
    for (const cb of cannonBuoys) {
      cb.node.position.y = 0.20 + Math.sin(nowSec * 2.4 + cb.phase) * 0.14;
      cb.node.rotation.z = Math.sin(nowSec * 1.9 + cb.phase) * 0.08;
    }

    // Animate All 8 Hyper-Realistic 3D Easter Eggs!
    if (eggAnim.spikeTimer > 0) {
      eggAnim.spikeTimer = Math.max(0, eggAnim.spikeTimer - dt);
      const lift = Math.sin(eggAnim.spikeTimer * 5.0) * 0.14;
      spikePin.position.y = 0.42 + Math.max(0, lift);
      spikeHead.position.y = 0.72 + Math.max(0, lift);
    }
    if (eggAnim.capyTimer > 0) {
      eggAnim.capyTimer = Math.max(0, eggAnim.capyTimer - dt);
      capyCrownYuzu.position.y = 1.38 + Math.sin(nowSec * 6.5) * 0.22;
      capyCrownYuzu.rotation.y += dt * 4.5;
    } else {
      capyCrownYuzu.rotation.y += dt * 0.9;
    }
    if (eggAnim.whaleTimer > 0) {
      eggAnim.whaleTimer = Math.max(0, eggAnim.whaleTimer - dt);
      const u = 1 - eggAnim.whaleTimer / 5.8; // 0 -> 1 parabolic breach arc!
      const wy = -4.8 + Math.sin(u * Math.PI) * 14.5;
      const wz = 1040 + u * 22;
      const pitch = Math.cos(u * Math.PI) * 0.85;
      whaleRoot.setPos(152, wy, wz).setRot(-pitch, 0.25, Math.sin(u * Math.PI * 2) * 0.14);
      whaleFinL.rotation.z = -0.25 + Math.sin(nowSec * 7) * 0.28;
      whaleFinR.rotation.z = 0.25 - Math.sin(nowSec * 7) * 0.28;
      whaleTail.rotation.x = Math.sin(nowSec * 8) * 0.32;
      if (Math.abs(u - 0.14) < 0.02 || Math.abs(u - 0.86) < 0.02) {
        spawnWaterRipple(152, 0.08, wz, '#e0f2fe');
      }
      if (eggAnim.whaleTimer <= 0) whaleRoot.visible = false;
    }
    if (eggAnim.capsuleTimer > 0) {
      eggAnim.capsuleTimer = Math.max(0, eggAnim.capsuleTimer - dt);
      const u = Math.min(1, (7.5 - eggAnim.capsuleTimer) / 1.2);
      capsuleLid.position.y = 0.62 + u * 0.45;
      capsuleLid.rotation.y += dt * 3.2;
      capsuleHoloTrain.position.y = 0.85 + u * 1.45 + Math.sin(nowSec * 3.5) * 0.12;
      capsuleHoloTrain.rotation.y += dt * 2.2;
      if (eggAnim.capsuleTimer <= 0) {
        capsuleLid.position.y = 0.62;
        capsuleHoloTrain.visible = false;
      }
    }
    if (eggAnim.gramTimer > 0) {
      eggAnim.gramTimer = Math.max(0, eggAnim.gramTimer - dt);
      gramHorn.rotation.y += dt * 3.6;
      const pulse = 1 + Math.sin(nowSec * 10) * 0.08;
      gramHorn.setScale(pulse, pulse, pulse);
      if (eggAnim.gramTimer <= 0) {
        gramHorn.setScale(1, 1, 1);
        gramBeam.visible = false;
      }
    }
    if (eggAnim.meteorTimer > 0) {
      eggAnim.meteorTimer = Math.max(0, eggAnim.meteorTimer - dt);
      const u = Math.sin(Math.min(1, eggAnim.meteorTimer / 6.5) * Math.PI);
      meteorRock.position.y = 0.72 + u * 2.4;
      meteorRock.rotation.y += dt * 4.2;
      meteorRock.rotation.x += dt * 2.1;
      meteorRing.rotation.z += dt * 6.0;
      if (eggAnim.meteorTimer <= 0) {
        meteorRock.setPos(0, 0.72, 0).setRot(0, 0, 0);
        meteorRing.visible = false;
      }
    }
    if (eggAnim.crystalTimer > 0) {
      eggAnim.crystalTimer = Math.max(0, eggAnim.crystalTimer - dt);
      for (const sp of crystalSpires) {
        sp.mesh.position.y = sp.baseY + Math.abs(Math.sin(nowSec * 5.2 + sp.phase)) * 0.85;
      }
      if (eggAnim.crystalTimer <= 0) {
        for (const sp of crystalSpires) sp.mesh.position.y = sp.baseY;
      }
    }
    for (let i = fwRockets.length - 1; i >= 0; i--) {
      const r = fwRockets[i];
      r.t += dt;
      if (r.t < r.delay) continue;
      const ft = r.t - r.delay;
      if (!r.burst) {
        r.y += dt * 26;
        r.mesh.setPos(r.x, r.y, r.z);
        if (r.y >= r.peakY) {
          r.burst = true;
          r.burstT = 0;
        }
      } else {
        r.burstT += dt;
        const sc = 1 + r.burstT * 14.5;
        r.mesh.setScale(sc, sc, sc);
        if (r.burstT >= 0.95) {
          r.mesh.visible = false;
          const ci = eggGroup.children.indexOf(r.mesh);
          if (ci >= 0) eggGroup.children.splice(ci, 1);
          fwRockets.splice(i, 1);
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
    carCabinRig,
    servedFoods,
    outdoorActivities,
    setActiveInteriorRoom,
    setBowlingGuide,
    triggerBowlingRoll,
    triggerBowlingStrike,
    triggerBilliardsBreak,
    setRangeGuide,
    setFishingBobber,
    harborIslands,
    setCyberDrone,
    setHarborBoatTransform,
    setIslandChestOpen,
    setParkourBeaconLit,
    setCannonAim,
    triggerEasterEgg,
    upgradeSnowman,
    spawnWaterRipple,
    spawnActivityProjectile,
    cycleCinemaReel,
    triggerClubPulse,
    updateEnvironment
  };
}
