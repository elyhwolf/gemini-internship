import { Mesh3D, Node3D, createMaterial, geoBox, geoCone, geoCylinder, geoPlane, geoSphere, parseRGB } from './gl.js?v=72';
import { createContactShadowTexture, createDenimTexture, createFabricWeaveTexture, createHumanFaceTexture } from './textures.js?v=72';
import { PLATFORM_Y, STATION_SPECS } from './world.js?v=82';

export const PLAYER_PROFILES = {
  noah: {
    id: 'noah',
    name: 'Noah',
    role: 'Hit Avenue Commuter',
    bio: 'Balanced commuter with classic tailored coat & messenger satchel.',
    unlockedByDefault: true,
    coat: '#262b35',
    shirt: '#d6dce5',
    pants: '#1a1e26',
    scarf: '#c8722c',
    skin: '#d9b194',
    hair: '#241914',
    hairStyle: 'quiff',
    shoes: '#523420',
    bag: '#633c22',
    height: 1.80,
    speed: 5.0
  },
  maya: {
    id: 'maya',
    name: 'Maya',
    role: 'Midtown Architect',
    bio: 'Quick-footed designer rocking an autumn trench & clean kicks.',
    unlockedByDefault: true,
    coat: '#b89468',
    shirt: '#e8e2d5',
    pants: '#252930',
    scarf: '#4c5938',
    skin: '#cc9c7c',
    hair: '#1f1612',
    hairStyle: 'layered',
    shoes: '#e5e7eb',
    bag: '#1a1d22',
    height: 1.72,
    speed: 5.3
  },
  kai: {
    id: 'kai',
    name: 'Kai',
    role: 'Downtown Courier',
    bio: 'Fastest starter sprinter along Nowhere Boulevard.',
    unlockedByDefault: true,
    coat: '#20324a',
    shirt: '#94a3b8',
    pants: '#343942',
    scarf: '#1c2432',
    skin: '#d9b392',
    hair: '#15161a',
    hairStyle: 'fade',
    shoes: '#1e2024',
    bag: '#181b20',
    height: 1.77,
    speed: 5.5
  },
  zara: {
    id: 'zara',
    name: 'Zara',
    role: 'Northstar Cyber Runner',
    bio: 'Midnight neon courier from Starlight Ave with ultra-smooth agility.',
    unlockedByDefault: false,
    questUnlock: 'midnight-ramen-token',
    questName: 'Midnight Ramen Token',
    price: 650,
    coat: '#312e81',
    shirt: '#22d3ee',
    pants: '#0f172a',
    scarf: '#ec4899',
    skin: '#cfa082',
    hair: '#cbd5e1',
    hairStyle: 'layered',
    shoes: '#22d3ee',
    bag: '#4c1d95',
    height: 1.74,
    speed: 5.7
  },
  devon: {
    id: 'devon',
    name: 'Devon',
    role: 'Nowhere Park Baller',
    bio: 'Undisputed pickup hoops captain — elite court speed & stamina.',
    unlockedByDefault: false,
    questUnlock: 'king-of-court',
    questName: 'King of Nowhere Court',
    price: 800,
    coat: '#7f1d1d',
    shirt: '#fef3c7',
    pants: '#18181b',
    scarf: '#f59e0b',
    skin: '#7c5038',
    hair: '#141210',
    hairStyle: 'fade',
    shoes: '#dc2626',
    bag: '#1a1d22',
    height: 1.84,
    speed: 5.8
  },
  astrid: {
    id: 'astrid',
    name: 'Astrid',
    role: 'Aurora Bay Navigator',
    bio: 'Northern lighthouse & aurora expedition captain in dress maritime coat.',
    unlockedByDefault: false,
    questUnlock: 'aurora-loop-run',
    questName: 'Aurora Loop Run',
    price: 950,
    coat: '#064e3b',
    shirt: '#f8fafc',
    pants: '#0f172a',
    scarf: '#34d399',
    skin: '#e6c2a8',
    hair: '#d9a45b',
    hairStyle: 'layered',
    shoes: '#523420',
    bag: '#633c22',
    height: 1.76,
    speed: 5.6
  },
  viktor: {
    id: 'viktor',
    name: 'Viktor',
    role: 'The Ghost · Outlaw Legend',
    bio: 'Legendary fare-evader who outran every Nowhere Line inspector three times over.',
    unlockedByDefault: false,
    questOnly: true,
    questUnlock: 'outlaw-most-wanted',
    questName: 'Most Wanted: Triple Escape [HARD]',
    coat: '#0f172a',
    shirt: '#18181b',
    pants: '#090b0f',
    scarf: '#dc2626',
    skin: '#d9b59a',
    hair: '#1e1b18',
    hairStyle: 'quiff',
    shoes: '#18181b',
    bag: 'none',
    height: 1.85,
    speed: 5.9
  },
  cleo: {
    id: 'cleo',
    name: 'Cleo',
    role: 'Skyline Mogul · 24K VIP',
    bio: 'Penthouse investor who knows every secret floor across both twin cities.',
    unlockedByDefault: false,
    questOnly: true,
    questUnlock: 'high-roller-mogul',
    questName: 'High-Roller Building Mogul [HARD]',
    coat: '#b45309',
    shirt: '#fef3c7',
    pants: '#18181b',
    scarf: '#fbbf24',
    skin: '#9e6b4b',
    hair: '#1c1410',
    hairStyle: 'layered',
    shoes: '#fbbf24',
    bag: '#18181b',
    height: 1.75,
    speed: 5.8
  },
  kairo: {
    id: 'kairo',
    name: 'Kairo',
    role: '808 Producer · Twin-City Connect',
    bio: 'Underground beatmaker connected to every single neighborhood from Hit Ave to Starlight.',
    unlockedByDefault: false,
    questOnly: true,
    questUnlock: 'social-butterfly-pro',
    questName: 'Twin-City Syndicate Network [HARD]',
    coat: '#581c87',
    shirt: '#22d3ee',
    pants: '#0f172a',
    scarf: '#ec4899',
    skin: '#cfa082',
    hair: '#0f172a',
    hairStyle: 'fade',
    shoes: '#22d3ee',
    bag: '#4c1d95',
    height: 1.79,
    speed: 5.9
  },
  jax: {
    id: 'jax',
    name: 'Jax',
    role: 'Iron Rail Ace · 75 MPH Express',
    bio: 'Master light rail operator who conquered all 12 stations at 75+ MPH.',
    unlockedByDefault: false,
    questOnly: true,
    questUnlock: 'iron-commuter-marathon',
    questName: 'Grand Twin-City Iron Marathon [HARD]',
    coat: '#1e40af',
    shirt: '#f8fafc',
    pants: '#0f172a',
    scarf: '#f59e0b',
    skin: '#d4a684',
    hair: '#3b281c',
    hairStyle: 'quiff',
    shoes: '#1d4ed8',
    bag: '#1e3a5f',
    height: 1.82,
    speed: 6.0
  },
  uma: {
    id: 'uma',
    name: 'Uma',
    role: 'Sanctuary Director · Capybara Queen',
    bio: 'Beloved founder of Dream Alley Capybara Sanctuary — unlocked by earning the whole herd’s trust.',
    unlockedByDefault: false,
    questOnly: true,
    questUnlock: 'capybara-billionaire',
    questName: 'Sanctuary Patron & Herd Master [INSANE]',
    coat: '#3f6212',
    shirt: '#fef3c7',
    pants: '#292524',
    scarf: '#eab308',
    skin: '#c99672',
    hair: '#1f1612',
    hairStyle: 'layered',
    shoes: '#7c2d12',
    bag: '#633c22',
    height: 1.72,
    speed: 5.9
  },
  dante: {
    id: 'dante',
    name: 'Dante',
    role: 'Apex Champion · Court & Street King',
    bio: 'Undefeated 5-time streetball legend who never loses a chase or a brawl.',
    unlockedByDefault: false,
    questOnly: true,
    questUnlock: 'street-king-gauntlet',
    questName: 'Court & Outlaw Gauntlet [INSANE]',
    coat: '#991b1b',
    shirt: '#ffffff',
    pants: '#111827',
    scarf: '#fbbf24',
    skin: '#8b5a3c',
    hair: '#111111',
    hairStyle: 'fade',
    shoes: '#ef4444',
    bag: 'none',
    height: 1.88,
    speed: 6.1
  },
  phantom: {
    id: 'phantom',
    name: 'Phantom 2066',
    role: 'Mythic Conductor · Fastest on the Line',
    bio: 'The mythical shadow conductor of Car 2066A. Only true legends who conquer the Phantom Trial unlock them.',
    unlockedByDefault: false,
    questOnly: true,
    questUnlock: 'phantom-2066-trial',
    questName: 'Trial of the Phantom Conductor [INSANE]',
    coat: '#090d16',
    shirt: '#0ea5e9',
    pants: '#090d16',
    scarf: '#22d3ee',
    skin: '#cbd5e1',
    hair: '#e2e8f0',
    hairStyle: 'quiff',
    shoes: '#22d3ee',
    bag: 'none',
    height: 1.86,
    speed: 6.3
  }
};

export const OUTFIT_PRESETS = [
  { id: 'classic', name: 'Classic Commuter', coat: '#262b35', shirt: '#d6dce5', scarf: '#c8722c', pants: '#1a1e26', shoes: '#523420', bag: '#633c22' },
  { id: 'trench', name: 'Autumn Trench', coat: '#b89468', shirt: '#f1ece2', scarf: '#7c2d12', pants: '#232730', shoes: '#3b2418', bag: '#292524' },
  { id: 'executive', name: 'Midtown Executive', coat: '#1e293b', shirt: '#f8fafc', scarf: '#6366f1', pants: '#0f172a', shoes: '#111827', bag: '#1e1b18' },
  { id: 'alpine', name: 'Alpine Storm', coat: '#1e40af', shirt: '#e2e8f0', scarf: '#38bdf8', pants: '#1f2937', shoes: '#18181b', bag: '#0f172a' },
  { id: 'harbor', name: 'Harbor Streetwear', coat: '#166534', shirt: '#fef3c7', scarf: '#f59e0b', pants: '#334155', shoes: '#f1f5f9', bag: '#451a03' },
  { id: 'noir', name: 'Midnight Noir', coat: '#111318', shirt: '#334155', scarf: '#dc2626', pants: '#090a0d', shoes: '#0f1115', bag: 'none' }
];

const shadowDiscMat = createMaterial({ map: createContactShadowTexture(), transparent: true, opacity: 0.75, unlit: true, depthWrite: false, doubleSided: true, castShadow: false });
const fabricTex = createFabricWeaveTexture(2, 2);
const denimTex = createDenimTexture(2, 3);
const buckleMat = createMaterial({ color: '#cbd5e1', metalness: 0.88, roughness: 0.22, bumpScale: 0.0 });
const soleMat = createMaterial({ color: '#e8ecf2', roughness: 0.65, bumpScale: 0.0 });
const treadMat = createMaterial({ color: '#17191f', roughness: 0.92, bumpScale: 0.0 });
const questBeaconMat = createMaterial({ color: '#ffae34', emissive: '#ffae34', emissiveIntensity: 2.0, roughness: 0.2, castShadow: false });

export function createHumanRig(profile) {
  const root = new Node3D();
  const s = (profile.height || 1.78) / 1.78;
  const style = profile.hairStyle || ((profile.height || 1.78) < 1.73 ? 'layered' : 'quiff');

  const coatMat = createMaterial({ map: fabricTex, color: profile.coat, roughness: 0.78, bumpScale: 0.12 });
  const shirtMat = createMaterial({ map: fabricTex, color: profile.shirt || '#d6dce5', roughness: 0.84, bumpScale: 0.06 });
  const pantsMat = createMaterial({ map: denimTex, color: profile.pants, roughness: 0.86, bumpScale: 0.14 });
  const scarfMat = createMaterial({ map: fabricTex, color: profile.scarf, roughness: 0.88, bumpScale: 0.14 });
  const skinMat = createMaterial({ color: profile.skin, roughness: 0.56, bumpScale: 0.0 });
  const faceMat = createMaterial({
    map: createHumanFaceTexture(profile.skin || '#d9b194', profile.hair || '#241914', style),
    roughness: 0.58,
    metalness: 0.02,
    bumpScale: 0.0
  });
  const hairMat = createMaterial({ color: profile.hair, roughness: 0.72, bumpScale: 0.0 });
  const shoeMat = createMaterial({ color: profile.shoes, roughness: 0.44, bumpScale: 0.0 });
  const bagMat = createMaterial({ map: fabricTex, color: profile.bag === 'none' ? '#272a30' : profile.bag, roughness: 0.58, bumpScale: 0.12 });
  const beltMat = createMaterial({ color: '#1b1d22', roughness: 0.45, bumpScale: 0.0 });

  const shadow = new Mesh3D(geoPlane(0.94 * s, 0.94 * s), shadowDiscMat).setPos(0, 0.02, 0).setRot(-Math.PI / 2, 0, 0);
  root.add(shadow);

  // Natural Sculpted Pelvis & Hips
  const pelvis = new Node3D().setPos(0, 0.94 * s, 0);
  root.add(pelvis);
  pelvis.add(new Mesh3D(geoCylinder(0.155 * s, 0.165 * s, 0.16 * s, 14), pantsMat).setPos(0, -0.02 * s, 0).setScale(1.12, 1.0, 0.76));

  const torso = new Node3D();
  pelvis.add(torso);

  // Cohesive, realistic human upper body (athletic chest-to-waist taper + natural trapezius slope!)
  torso.add(new Mesh3D(geoCylinder(0.190 * s, 0.148 * s, 0.52 * s, 18), coatMat).setPos(0, 0.30 * s, 0).setScale(1.13, 1.0, 0.74));
  // Smooth anatomical trapezius / collarbone slope connecting shoulders into the neck (zero flat shelf!)
  torso.add(new Mesh3D(geoCylinder(0.088 * s, 0.194 * s, 0.088 * s, 16), coatMat).setPos(0, 0.575 * s, 0).setScale(1.10, 1.0, 0.72));
  // Tailored shirt V-front + angled open coat lapels & jacket buttons!
  torso.add(new Mesh3D(geoBox(0.088 * s, 0.42 * s, 0.026 * s), shirtMat).setPos(0, 0.32 * s, 0.128 * s));
  [-1, 1].forEach((side) => {
    torso.add(new Mesh3D(geoBox(0.048 * s, 0.28 * s, 0.022 * s), coatMat).setPos(side * 0.068 * s, 0.40 * s, 0.136 * s).setRot(0, side * -0.18, side * 0.22));
    // Tailored hip pocket flaps
    torso.add(new Mesh3D(geoBox(0.095 * s, 0.026 * s, 0.018 * s), coatMat).setPos(side * 0.115 * s, 0.14 * s, 0.128 * s).setRot(0, side * 0.32, 0));
  });
  [0.26, 0.17].forEach((by) => {
    torso.add(new Mesh3D(geoCylinder(0.012 * s, 0.012 * s, 0.014 * s, 8), buckleMat).setPos(0.032 * s, by * s, 0.144 * s).setRot(Math.PI * 0.5, 0, 0));
  });
  // Tailored jacket lower hem smoothly continuing down to hips
  torso.add(new Mesh3D(geoCylinder(0.158 * s, 0.186 * s, 0.22 * s, 16), coatMat).setPos(0, -0.02 * s, 0).setScale(1.13, 1.0, 0.78));

  // Natural sloping deltoid shoulders (sleek & proportioned!)
  [-0.206, 0.206].forEach((shx) => {
    torso.add(new Mesh3D(geoSphere(0.080 * s, 12, 10), coatMat).setPos(shx * s, 0.50 * s, 0).setScale(1.06, 0.92, 0.92));
  });
  // Structured leather belt + subtle buckle
  torso.add(new Mesh3D(geoCylinder(0.164 * s, 0.166 * s, 0.046 * s, 16), beltMat).setPos(0, 0.06 * s, 0).setScale(1.14, 1.0, 0.78));
  torso.add(new Mesh3D(geoBox(0.056 * s, 0.042 * s, 0.022 * s), buckleMat).setPos(0, 0.06 * s, 0.134 * s));
  // Clean layered collar / scarf wrap around base of neck
  torso.add(new Mesh3D(geoCylinder(0.086 * s, 0.122 * s, 0.072 * s, 16), scarfMat).setPos(0, 0.562 * s, 0).setScale(1.04, 1.0, 0.94));

  // Transit Fare Inspector / Corrections Officer uniform details
  if (profile.isInspector || profile.isGuard) {
    const vestMat = createMaterial({
      color: profile.isInspector ? '#facc15' : '#94a3b8',
      emissive: profile.isInspector ? '#ca8a04' : '#334155',
      emissiveIntensity: 0.35,
      roughness: 0.45
    });
    const badgeMat = createMaterial({ color: '#f5b82e', metalness: 0.9, roughness: 0.2 });
    torso.add(new Mesh3D(geoCylinder(0.175 * s, 0.168 * s, 0.048 * s, 16), vestMat).setPos(0, 0.20 * s, 0).setScale(1.15, 1.0, 0.78));
    torso.add(new Mesh3D(geoCylinder(0.188 * s, 0.182 * s, 0.042 * s, 16), vestMat).setPos(0, 0.35 * s, 0).setScale(1.15, 1.0, 0.78));
    torso.add(new Mesh3D(geoBox(0.05 * s, 0.062 * s, 0.018 * s), badgeMat).setPos(-0.105 * s, 0.43 * s, 0.136 * s));
  }

  // Commuter backpack (cleanly fitted flush to upper back + sculpted shoulder straps!)
  const bagMesh = new Node3D();
  bagMesh.add(new Mesh3D(geoBox(0.25 * s, 0.34 * s, 0.11 * s), bagMat).setPos(0, 0.30 * s, -0.17 * s));
  bagMesh.add(new Mesh3D(geoBox(0.20 * s, 0.13 * s, 0.035 * s), bagMat).setPos(0, 0.22 * s, -0.23 * s));
  [-0.135, 0.135].forEach((sx) => {
    bagMesh.add(new Mesh3D(geoBox(0.036 * s, 0.36 * s, 0.022 * s), bagMat).setPos(sx * s, 0.36 * s, 0.126 * s).setRot(-0.06, 0, sx * 0.2));
  });
  bagMesh.visible = profile.bag !== 'none';
  torso.add(bagMesh);

  // =========================================================================
  // REAL 3D WEARABLE SHOP ASSETS (HATS, GLASSES, BACK GEAR, CHAINS & LUXURY!)
  // =========================================================================
  const hatMainMat = createMaterial({ color: '#1e293b', roughness: 0.55 });
  const hatAccentMat = createMaterial({ color: '#f59e0b', roughness: 0.35, metalness: 0.55 });
  const goldLuxuryMat = createMaterial({ color: '#fbbf24', emissive: '#d97706', emissiveIntensity: 0.25, roughness: 0.18, metalness: 0.92 });
  const rubyGemMat = createMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.85, roughness: 0.15 });
  const neonGearMat = createMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 1.45, roughness: 0.2 });
  const glassLensMat = createMaterial({ color: '#090d16', roughness: 0.12, metalness: 0.85 });
  const backMainMat = createMaterial({ color: '#334155', roughness: 0.38, metalness: 0.65 });
  const backAccentMat = createMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 1.1, roughness: 0.25 });
  const wingHoloMat = createMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.25, transparent: true, opacity: 0.68, doubleSided: true });

  // 3D Back Gear Attachments (Jetpack, Cape, Katana, Acoustic Guitar, Aurora Wings)
  const backGearNodes = {};

  // 1) Twin-Thruster Cyber Jetpack
  const jetpackNode = new Node3D();
  jetpackNode.visible = false;
  jetpackNode.add(new Mesh3D(geoBox(0.26 * s, 0.32 * s, 0.12 * s), backMainMat).setPos(0, 0.33 * s, -0.18 * s));
  [-0.095, 0.095].forEach((tx) => {
    jetpackNode.add(new Mesh3D(geoCylinder(0.055 * s, 0.062 * s, 0.36 * s, 12), backMainMat).setPos(tx * s, 0.31 * s, -0.22 * s));
    jetpackNode.add(new Mesh3D(geoCone(0.062 * s, 0.09 * s, 10), backAccentMat).setPos(tx * s, 0.10 * s, -0.22 * s).setRot(Math.PI, 0, 0));
    jetpackNode.add(new Mesh3D(geoSphere(0.042 * s, 8, 6), neonGearMat).setPos(tx * s, 0.04 * s, -0.22 * s));
  });
  torso.add(jetpackNode);
  backGearNodes.jetpack = jetpackNode;

  // 2) Royal Flowing Transit Cape
  const capeNode = new Node3D();
  capeNode.visible = false;
  capeNode.add(new Mesh3D(geoBox(0.42 * s, 0.84 * s, 0.035 * s), backMainMat).setPos(0, 0.10 * s, -0.19 * s).setRot(0.10, 0, 0));
  capeNode.add(new Mesh3D(geoBox(0.44 * s, 0.06 * s, 0.05 * s), goldLuxuryMat).setPos(0, 0.51 * s, -0.14 * s));
  [-0.17, 0.17].forEach((cx) => {
    capeNode.add(new Mesh3D(geoSphere(0.032 * s, 8, 6), goldLuxuryMat).setPos(cx * s, 0.52 * s, 0.06 * s));
  });
  torso.add(capeNode);
  backGearNodes.cape = capeNode;

  // 3) Northstar Cyber Katana Scabbard (mounted diagonally)
  const katanaNode = new Node3D().setPos(0.02 * s, 0.34 * s, -0.19 * s).setRot(0, 0, -0.56);
  katanaNode.visible = false;
  katanaNode.add(new Mesh3D(geoBox(0.045 * s, 0.88 * s, 0.032 * s), backMainMat).setPos(0, -0.06 * s, 0));
  katanaNode.add(new Mesh3D(geoBox(0.11 * s, 0.024 * s, 0.065 * s), goldLuxuryMat).setPos(0, 0.38 * s, 0));
  katanaNode.add(new Mesh3D(geoCylinder(0.022 * s, 0.022 * s, 0.24 * s, 8), backAccentMat).setPos(0, 0.50 * s, 0));
  torso.add(katanaNode);
  backGearNodes.katana = katanaNode;

  // 4) Acoustic Busker Guitar (slung diagonally)
  const guitarNode = new Node3D().setPos(-0.02 * s, 0.30 * s, -0.20 * s).setRot(0, 0, 0.48);
  guitarNode.visible = false;
  guitarNode.add(new Mesh3D(geoCylinder(0.16 * s, 0.16 * s, 0.08 * s, 14), backMainMat).setPos(0, -0.14 * s, 0).setRot(Math.PI * 0.5, 0, 0));
  guitarNode.add(new Mesh3D(geoCylinder(0.12 * s, 0.12 * s, 0.08 * s, 12), backMainMat).setPos(0, 0.04 * s, 0).setRot(Math.PI * 0.5, 0, 0));
  guitarNode.add(new Mesh3D(geoCylinder(0.048 * s, 0.048 * s, 0.086 * s, 10), glassLensMat).setPos(0, -0.06 * s, 0).setRot(Math.PI * 0.5, 0, 0));
  guitarNode.add(new Mesh3D(geoBox(0.046 * s, 0.46 * s, 0.028 * s), backAccentMat).setPos(0, 0.34 * s, 0));
  guitarNode.add(new Mesh3D(geoBox(0.075 * s, 0.11 * s, 0.032 * s), backMainMat).setPos(0, 0.58 * s, 0));
  torso.add(guitarNode);
  backGearNodes.guitar = guitarNode;

  // 5) Holographic Aurora Neon Wings
  const wingsNode = new Node3D().setPos(0, 0.36 * s, -0.18 * s);
  wingsNode.visible = false;
  [-1, 1].forEach((side) => {
    wingsNode.add(new Mesh3D(geoBox(0.56 * s, 0.24 * s, 0.022 * s), wingHoloMat).setPos(side * 0.34 * s, 0.12 * s, -0.06 * s).setRot(0, side * -0.28, side * 0.32));
    wingsNode.add(new Mesh3D(geoBox(0.42 * s, 0.16 * s, 0.022 * s), backAccentMat).setPos(side * 0.28 * s, -0.06 * s, -0.08 * s).setRot(0, side * -0.32, side * -0.18));
  });
  torso.add(wingsNode);
  backGearNodes.wings = wingsNode;

  // 6) 10,000 CR ARTICULATED TITANIUM METAL FLIGHT WINGS (FLAPS LIVE WHEN FLYING!)
  // 3D 24K Gold Cuban Chain + Medallion on chest
  const goldChainNode = new Node3D();
  goldChainNode.visible = false;
  goldChainNode.add(new Mesh3D(geoCylinder(0.115 * s, 0.125 * s, 0.026 * s, 14), goldLuxuryMat).setPos(0, 0.52 * s, 0.02 * s).setScale(1.12, 1.0, 0.92).setRot(0.35, 0, 0));
  goldChainNode.add(new Mesh3D(geoCylinder(0.038 * s, 0.038 * s, 0.016 * s, 12), goldLuxuryMat).setPos(0, 0.43 * s, 0.142 * s).setRot(Math.PI * 0.5, 0, 0));
  torso.add(goldChainNode);

  // Realistic Sculpted Human Head with 1024x512 Anatomical Face Texture + 3D Nose, Jawline & Multi-Volume Hair!
  const headGroup = new Node3D().setPos(0, 0.595 * s, 0.004 * s);
  torso.add(headGroup);
  // Natural anatomical neck with sternocleidomastoid taper
  headGroup.add(new Mesh3D(geoCylinder(0.048 * s, 0.062 * s, 0.11 * s, 14), skinMat).setPos(0, 0.045 * s, -0.004 * s));
  // Smooth sculpted cranium + painted 2x retina face texture (u=0.25 faces +Z forward!)
  headGroup.add(new Mesh3D(geoSphere(0.114 * s, 28, 22), faceMat).setPos(0, 0.192 * s, 0).setScale(0.86, 1.07, 0.94));
  // Subtle sculpted 3D nose bridge & rounded tip so side & 3/4 silhouettes look genuinely human!
  headGroup.add(new Mesh3D(geoCone(0.014 * s, 0.042 * s, 8), skinMat).setPos(0, 0.178 * s, 0.104 * s).setRot(0.32, 0, 0).setScale(0.82, 1.0, 0.95));
  headGroup.add(new Mesh3D(geoSphere(0.0125 * s, 8, 6), skinMat).setPos(0, 0.162 * s, 0.110 * s).setScale(1.05, 0.78, 0.88));
  // Subtle proportioned ears (flush to sides of skull)
  [-0.098, 0.098].forEach((earX) => {
    headGroup.add(new Mesh3D(geoSphere(0.018 * s, 10, 8), skinMat).setPos(earX * s, 0.184 * s, -0.008 * s).setScale(0.48, 1.28, 0.85));
  });

  // Sculpted Multi-Volume 3D Hair (strictly above forehead / behind ears so NEVER overlapping eyes!)
  if (profile.isInspector || profile.isGuard) {
    const capMat = createMaterial({ color: '#111827', roughness: 0.55 });
    headGroup.add(new Mesh3D(geoCylinder(0.112 * s, 0.104 * s, 0.064 * s, 14), capMat).setPos(0, 0.285 * s, 0));
    headGroup.add(new Mesh3D(geoBox(0.148 * s, 0.014 * s, 0.095 * s), capMat).setPos(0, 0.258 * s, 0.088 * s).setRot(0.16, 0, 0));
    headGroup.add(new Mesh3D(geoBox(0.032 * s, 0.032 * s, 0.014 * s), buckleMat).setPos(0, 0.282 * s, 0.108 * s));
  } else if (style === 'layered') {
    // Rich layered crown + flowing back hair volume + side framing locks behind ears
    headGroup.add(new Mesh3D(geoSphere(0.108 * s, 16, 12), hairMat).setPos(0, 0.246 * s, -0.022 * s).setScale(0.95, 0.84, 0.96));
    headGroup.add(new Mesh3D(geoCylinder(0.090 * s, 0.106 * s, 0.21 * s, 14), hairMat).setPos(0, 0.122 * s, -0.068 * s).setScale(1.08, 1.0, 0.58));
    [-0.088, 0.088].forEach((lx) => {
      headGroup.add(new Mesh3D(geoCylinder(0.026 * s, 0.020 * s, 0.16 * s, 10), hairMat).setPos(lx * s, 0.14 * s, -0.028 * s));
    });
  } else if (style === 'fade') {
    // Crisp high-top fade crown + subtle back nape blend
    headGroup.add(new Mesh3D(geoCylinder(0.086 * s, 0.094 * s, 0.048 * s, 16), hairMat).setPos(0, 0.296 * s, -0.005 * s).setScale(0.97, 1.0, 1.03));
    headGroup.add(new Mesh3D(geoSphere(0.096 * s, 12, 10), hairMat).setPos(0, 0.245 * s, -0.032 * s).setScale(0.92, 0.72, 0.82));
  } else {
    // Sculpted modern swept quiff + natural side/back crown volume
    headGroup.add(new Mesh3D(geoSphere(0.088 * s, 14, 10), hairMat).setPos(0.008 * s, 0.292 * s, 0.004 * s).setScale(1.10, 0.58, 1.15).setRot(-0.15, 0, 0));
    headGroup.add(new Mesh3D(geoSphere(0.098 * s, 14, 10), hairMat).setPos(0, 0.252 * s, -0.030 * s).setScale(0.95, 0.78, 0.88));
  }

  // 3D Wearable Headwear (Beanie, Baseball Cap, Fedora, Velvet Top Hat, 24K Gold Crown, Cyber Helmet)
  const hatNodes = {};

  const beanieNode = new Node3D();
  beanieNode.visible = false;
  beanieNode.add(new Mesh3D(geoSphere(0.112 * s, 14, 10), hatMainMat).setPos(0, 0.282 * s, -0.005 * s).setScale(0.96, 0.82, 1.02));
  beanieNode.add(new Mesh3D(geoCylinder(0.112 * s, 0.110 * s, 0.042 * s, 14), hatAccentMat).setPos(0, 0.258 * s, -0.004 * s));
  beanieNode.add(new Mesh3D(geoSphere(0.032 * s, 8, 6), hatAccentMat).setPos(0, 0.365 * s, -0.015 * s));
  headGroup.add(beanieNode);
  hatNodes.beanie = beanieNode;

  const capNode = new Node3D();
  capNode.visible = false;
  capNode.add(new Mesh3D(geoSphere(0.110 * s, 14, 10), hatMainMat).setPos(0, 0.278 * s, -0.004 * s).setScale(0.96, 0.72, 1.02));
  capNode.add(new Mesh3D(geoBox(0.155 * s, 0.014 * s, 0.105 * s), hatAccentMat).setPos(0, 0.258 * s, 0.095 * s).setRot(0.14, 0, 0));
  headGroup.add(capNode);
  hatNodes.cap = capNode;

  const fedoraNode = new Node3D();
  fedoraNode.visible = false;
  fedoraNode.add(new Mesh3D(geoCylinder(0.185 * s, 0.188 * s, 0.014 * s, 16), hatMainMat).setPos(0, 0.268 * s, 0).setScale(0.94, 1.0, 1.12));
  fedoraNode.add(new Mesh3D(geoCylinder(0.095 * s, 0.112 * s, 0.105 * s, 14), hatMainMat).setPos(0, 0.322 * s, -0.005 * s));
  fedoraNode.add(new Mesh3D(geoCylinder(0.110 * s, 0.114 * s, 0.024 * s, 14), hatAccentMat).setPos(0, 0.285 * s, -0.005 * s));
  headGroup.add(fedoraNode);
  hatNodes.fedora = fedoraNode;

  const tophatNode = new Node3D();
  tophatNode.visible = false;
  tophatNode.add(new Mesh3D(geoCylinder(0.175 * s, 0.178 * s, 0.016 * s, 16), hatMainMat).setPos(0, 0.268 * s, 0));
  tophatNode.add(new Mesh3D(geoCylinder(0.114 * s, 0.104 * s, 0.21 * s, 16), hatMainMat).setPos(0, 0.378 * s, 0));
  tophatNode.add(new Mesh3D(geoCylinder(0.108 * s, 0.108 * s, 0.032 * s, 16), goldLuxuryMat).setPos(0, 0.295 * s, 0));
  headGroup.add(tophatNode);
  hatNodes.tophat = tophatNode;

  const crownNode = new Node3D();
  crownNode.visible = false;
  crownNode.add(new Mesh3D(geoCylinder(0.114 * s, 0.106 * s, 0.055 * s, 14), goldLuxuryMat).setPos(0, 0.292 * s, 0));
  for (let p = 0; p < 5; p++) {
    const ang = (p / 5) * Math.PI * 2;
    crownNode.add(new Mesh3D(geoCone(0.028 * s, 0.072 * s, 4), goldLuxuryMat).setPos(Math.sin(ang) * 0.096 * s, 0.348 * s, Math.cos(ang) * 0.096 * s));
  }
  crownNode.add(new Mesh3D(geoSphere(0.020 * s, 8, 6), rubyGemMat).setPos(0, 0.300 * s, 0.112 * s));
  headGroup.add(crownNode);
  hatNodes.crown = crownNode;

  const helmetNode = new Node3D();
  helmetNode.visible = false;
  helmetNode.add(new Mesh3D(geoSphere(0.132 * s, 16, 12), hatMainMat).setPos(0, 0.215 * s, -0.005 * s).setScale(0.95, 1.06, 1.04));
  helmetNode.add(new Mesh3D(geoBox(0.185 * s, 0.058 * s, 0.065 * s), neonGearMat).setPos(0, 0.210 * s, 0.102 * s));
  headGroup.add(helmetNode);
  hatNodes.helmet = helmetNode;

  // 3D Wearable Eyewear (Aviators, Cyber Neon Shades, Gold Frames)
  const glassesNodes = {};

  const aviatorsNode = new Node3D().setPos(0, 0.200 * s, 0.104 * s);
  aviatorsNode.visible = false;
  aviatorsNode.add(new Mesh3D(geoBox(0.058 * s, 0.042 * s, 0.012 * s), glassLensMat).setPos(-0.042 * s, 0, 0));
  aviatorsNode.add(new Mesh3D(geoBox(0.058 * s, 0.042 * s, 0.012 * s), glassLensMat).setPos(0.042 * s, 0, 0));
  aviatorsNode.add(new Mesh3D(geoBox(0.155 * s, 0.010 * s, 0.014 * s), goldLuxuryMat).setPos(0, 0.018 * s, 0.002 * s));
  headGroup.add(aviatorsNode);
  glassesNodes.aviators = aviatorsNode;

  const neonShadesNode = new Node3D().setPos(0, 0.202 * s, 0.106 * s);
  neonShadesNode.visible = false;
  neonShadesNode.add(new Mesh3D(geoBox(0.168 * s, 0.044 * s, 0.018 * s), neonGearMat));
  headGroup.add(neonShadesNode);
  glassesNodes['neon-shades'] = neonShadesNode;

  const goldFramesNode = new Node3D().setPos(0, 0.200 * s, 0.104 * s);
  goldFramesNode.visible = false;
  goldFramesNode.add(new Mesh3D(geoCylinder(0.028 * s, 0.028 * s, 0.012 * s, 12), goldLuxuryMat).setPos(-0.040 * s, 0, 0).setRot(Math.PI * 0.5, 0, 0));
  goldFramesNode.add(new Mesh3D(geoCylinder(0.028 * s, 0.028 * s, 0.012 * s, 12), goldLuxuryMat).setPos(0.040 * s, 0, 0).setRot(Math.PI * 0.5, 0, 0));
  goldFramesNode.add(new Mesh3D(geoBox(0.032 * s, 0.008 * s, 0.010 * s), goldLuxuryMat));
  headGroup.add(goldFramesNode);
  glassesNodes['gold-frames'] = goldFramesNode;

  // Smooth Natural Articulated Arms
  function makeArm(side) {
    const pivot = new Node3D().setPos(side * 0.235 * s, 0.49 * s, 0);
    pivot.add(new Mesh3D(geoCylinder(0.056 * s, 0.048 * s, 0.29 * s, 12), coatMat).setPos(0, -0.145 * s, 0));
    pivot.add(new Mesh3D(geoSphere(0.046 * s, 8, 6), coatMat).setPos(0, -0.29 * s, 0));
    const forePivot = new Node3D().setPos(0, -0.29 * s, 0);
    forePivot.add(new Mesh3D(geoCylinder(0.046 * s, 0.038 * s, 0.245 * s, 12), coatMat).setPos(0, -0.122 * s, 0));
    forePivot.add(new Mesh3D(geoCylinder(0.039 * s, 0.034 * s, 0.03 * s, 10), shirtMat).setPos(0, -0.25 * s, 0));
    // Natural sculpted rounded hand
    forePivot.add(new Mesh3D(geoSphere(0.040 * s, 10, 8), skinMat).setPos(0, -0.295 * s, 0.006 * s).setScale(0.82, 1.18, 0.92));
    if (profile.isInspector && side === 1) {
      forePivot.add(new Mesh3D(geoBox(0.062 * s, 0.032 * s, 0.13 * s), beltMat).setPos(0, -0.31 * s, 0.055 * s));
      forePivot.add(new Mesh3D(geoBox(0.042 * s, 0.012 * s, 0.055 * s), createMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.6 })).setPos(0, -0.29 * s, 0.065 * s));
    }
    pivot.add(forePivot);
    torso.add(pivot);
    return { pivot, forePivot };
  }

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Hand-Held 3D Activity Props (hidden until playing an interactive activity!)
  const actWoodMat = createMaterial({ color: '#8b5a2b', roughness: 0.72 });
  const actSteelMat = createMaterial({ color: '#cbd5e1', metalness: 0.88, roughness: 0.22 });
  const actStringMat = createMaterial({ color: '#f8fafc', roughness: 0.6 });
  const actBowlMat = createMaterial({ color: '#ec4899', emissive: '#be185d', emissiveIntensity: 0.45, roughness: 0.14 });
  const actGoldPropMat = createMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.5, metalness: 0.9, roughness: 0.16 });
  const actSnowPropMat = createMaterial({ color: '#f1f5f9', roughness: 0.92 });

  const bowProp = new Node3D().setPos(0, -0.32 * s, 0.08 * s);
  bowProp.add(new Mesh3D(geoCylinder(0.022 * s, 0.024 * s, 0.56 * s, 8), actWoodMat).setPos(0, 0.24 * s, 0.08 * s).setRot(-0.26, 0, 0));
  bowProp.add(new Mesh3D(geoCylinder(0.022 * s, 0.024 * s, 0.56 * s, 8), actWoodMat).setPos(0, -0.24 * s, 0.08 * s).setRot(0.26, 0, 0));
  bowProp.add(new Mesh3D(geoCylinder(0.006 * s, 0.006 * s, 1.02 * s, 6), actStringMat).setPos(0, 0, -0.04 * s));
  bowProp.visible = false;
  leftArm.forePivot.add(bowProp);

  const axeProp = new Node3D().setPos(0, -0.32 * s, 0.08 * s);
  axeProp.add(new Mesh3D(geoCylinder(0.02 * s, 0.022 * s, 0.56 * s, 8), actWoodMat).setPos(0, 0, 0.18 * s).setRot(Math.PI * 0.5, 0, 0));
  axeProp.add(new Mesh3D(geoBox(0.04 * s, 0.18 * s, 0.14 * s), actSteelMat).setPos(0, 0.06 * s, 0.42 * s));
  axeProp.visible = false;
  rightArm.forePivot.add(axeProp);

  const snowballProp = new Node3D().setPos(0, -0.32 * s, 0.06 * s);
  snowballProp.add(new Mesh3D(geoSphere(0.085 * s, 10, 8), actSnowPropMat));
  snowballProp.visible = false;
  rightArm.forePivot.add(snowballProp);

  const bowlingProp = new Node3D().setPos(0, -0.34 * s, 0.06 * s);
  bowlingProp.add(new Mesh3D(geoSphere(0.16 * s, 12, 10), actBowlMat));
  bowlingProp.visible = false;
  rightArm.forePivot.add(bowlingProp);

  const rodProp = new Node3D().setPos(0, -0.30 * s, 0.08 * s);
  rodProp.add(new Mesh3D(geoCylinder(0.012 * s, 0.024 * s, 1.85 * s, 8), actWoodMat).setPos(0, 0.12 * s, 0.88 * s).setRot(1.32, 0, 0));
  rodProp.add(new Mesh3D(geoCylinder(0.04 * s, 0.04 * s, 0.05 * s, 8), actSteelMat).setPos(0, 0.02 * s, 0.22 * s).setRot(0, 0, Math.PI * 0.5));
  rodProp.visible = false;
  rightArm.forePivot.add(rodProp);

  const coinProp = new Node3D().setPos(0, -0.32 * s, 0.06 * s);
  coinProp.add(new Mesh3D(geoCylinder(0.055 * s, 0.055 * s, 0.014 * s, 10), actGoldPropMat));
  coinProp.visible = false;
  rightArm.forePivot.add(coinProp);

  const guitarProp = new Node3D().setPos(0.04 * s, 0.16 * s, 0.20 * s).setRot(0, 0, -0.45);
  guitarProp.add(new Mesh3D(geoCylinder(0.16 * s, 0.18 * s, 0.08 * s, 12), actWoodMat).setPos(-0.14 * s, 0, 0).setRot(Math.PI * 0.5, 0, 0));
  guitarProp.add(new Mesh3D(geoBox(0.56 * s, 0.06 * s, 0.04 * s), actWoodMat).setPos(0.18 * s, 0, 0.02 * s));
  guitarProp.visible = false;
  torso.add(guitarProp);

  const activityProps = { bow: bowProp, axe: axeProp, snowball: snowballProp, bowling: bowlingProp, rod: rodProp, coin: coinProp, guitar: guitarProp };

  // Smooth Natural Articulated Legs & Sleek Sneakers
  function makeLeg(side) {
    const pivot = new Node3D().setPos(side * 0.105 * s, -0.02 * s, 0);
    pivot.add(new Mesh3D(geoCylinder(0.078 * s, 0.062 * s, 0.43 * s, 12), pantsMat).setPos(0, -0.215 * s, 0));
    pivot.add(new Mesh3D(geoSphere(0.060 * s, 8, 6), pantsMat).setPos(0, -0.43 * s, 0.006 * s));
    const knee = new Node3D().setPos(0, -0.43 * s, 0);
    knee.add(new Mesh3D(geoCylinder(0.060 * s, 0.044 * s, 0.41 * s, 12), pantsMat).setPos(0, -0.205 * s, 0));
    knee.add(new Mesh3D(geoBox(0.096 * s, 0.064 * s, 0.21 * s), shoeMat).setPos(0, -0.425 * s, 0.036 * s));
    knee.add(new Mesh3D(geoSphere(0.048 * s, 8, 6), shoeMat).setPos(0, -0.432 * s, 0.128 * s).setScale(0.98, 0.56, 1.12));
    knee.add(new Mesh3D(geoBox(0.102 * s, 0.026 * s, 0.255 * s), soleMat).setPos(0, -0.464 * s, 0.05 * s));
    knee.add(new Mesh3D(geoBox(0.104 * s, 0.012 * s, 0.258 * s), treadMat).setPos(0, -0.482 * s, 0.05 * s));
    pivot.add(knee);
    pelvis.add(pivot);
    return { pivot, knee };
  }

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  let questMarker = null;
  if (profile.isQuestNpc) {
    questMarker = new Node3D().setPos(0, 2.28 * s, 0);
    questMarker.add(new Mesh3D(geoCone(0.13, 0.22, 4), questBeaconMat).setPos(0, 0.11, 0));
    questMarker.add(new Mesh3D(geoCone(0.13, 0.22, 4), questBeaconMat).setPos(0, -0.11, 0).setRot(Math.PI, 0, 0));
    root.add(questMarker);
  }

  return {
    root,
    pelvis,
    torso,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    questMarker,
    basePelvisY: 0.94 * s,
    walkPhase: Math.random() * Math.PI * 2,
    applyOutfit(outfit) {
      if (outfit.coat) coatMat.color = parseRGB(outfit.coat);
      if (outfit.shirt) shirtMat.color = parseRGB(outfit.shirt);
      if (outfit.scarf) scarfMat.color = parseRGB(outfit.scarf);
      if (outfit.pants) pantsMat.color = parseRGB(outfit.pants);
      if (outfit.shoes) shoeMat.color = parseRGB(outfit.shoes);
      if (outfit.bag !== undefined || outfit.backGear !== undefined) {
        Object.values(backGearNodes).forEach((n) => { n.visible = false; });
        if (outfit.backGear && outfit.backGear !== 'none' && backGearNodes[outfit.backGear]) {
          bagMesh.visible = false;
          backGearNodes[outfit.backGear].visible = true;
          if (outfit.backColor) backMainMat.color = parseRGB(outfit.backColor);
          if (outfit.backAccent) {
            backAccentMat.color = parseRGB(outfit.backAccent);
            backAccentMat.emissive = parseRGB(outfit.backAccent);
            wingHoloMat.color = parseRGB(outfit.backAccent);
            wingHoloMat.emissive = parseRGB(outfit.backAccent);
          }
        } else if (outfit.bag === 'none') {
          bagMesh.visible = false;
        } else if (outfit.bag) {
          bagMesh.visible = true;
          bagMat.color = parseRGB(outfit.bag);
        }
      }
      if (outfit.hat !== undefined) {
        Object.values(hatNodes).forEach((n) => { n.visible = false; });
        if (outfit.hat && outfit.hat !== 'none' && hatNodes[outfit.hat]) {
          hatNodes[outfit.hat].visible = true;
          if (outfit.hatColor) hatMainMat.color = parseRGB(outfit.hatColor);
          if (outfit.hatAccent) {
            hatAccentMat.color = parseRGB(outfit.hatAccent);
            neonGearMat.color = parseRGB(outfit.hatAccent);
            neonGearMat.emissive = parseRGB(outfit.hatAccent);
          }
        }
      }
      if (outfit.glasses !== undefined) {
        Object.values(glassesNodes).forEach((n) => { n.visible = false; });
        if (outfit.glasses && outfit.glasses !== 'none' && glassesNodes[outfit.glasses]) {
          glassesNodes[outfit.glasses].visible = true;
          if (outfit.glassesColor) {
            neonGearMat.color = parseRGB(outfit.glassesColor);
            neonGearMat.emissive = parseRGB(outfit.glassesColor);
          }
        }
      }
      if (outfit.chain !== undefined) {
        goldChainNode.visible = Boolean(outfit.chain && outfit.chain !== 'none');
      }
    },
    setActivityProp(kind = 'none') {
      Object.entries(activityProps).forEach(([k, n]) => {
        n.visible = (k === kind);
      });
    },
    animate(dt, speed, sprinting = false, airborne = false, seated = false, flying = false) {
      // Smoothly restore swim/activity body tilt when returning to normal locomotion
      this.pelvis.rotation.x *= 0.82;
      this.pelvis.rotation.z *= 0.82;
      this.headGroup.rotation.x *= 0.82;
      // Reset basketball Z-roll angles smoothly when returning to normal locomotion
      this.torso.rotation.z *= 0.82;
      this.leftArm.pivot.rotation.z *= 0.82;
      this.rightArm.pivot.rotation.z *= 0.82;
      if (this.questMarker && this.questMarker.visible) {
        const t = performance.now() * 0.003;
        this.questMarker.rotation.y = t;
        this.questMarker.position.y = 2.30 * s + Math.sin(t * 1.4) * 0.08;
      }
      if (seated) {
        const sway = performance.now() * 0.0022;
        this.pelvis.position.y = this.basePelvisY - 0.36 * s;
        this.torso.rotation.x = -0.06 + Math.sin(sway * 0.8) * 0.015;
        this.torso.rotation.y = Math.sin(sway * 0.5) * 0.025;
        this.headGroup.rotation.y = Math.sin(sway * 0.45) * 0.12;
        // Legs bent naturally 90° forward on train seat
        this.leftLeg.pivot.rotation.x = -1.48;
        this.rightLeg.pivot.rotation.x = -1.44;
        this.leftLeg.knee.rotation.x = 1.46;
        this.rightLeg.knee.rotation.x = 1.42;
        // Arms relaxed resting forward toward lap
        this.leftArm.pivot.rotation.x = -0.42;
        this.rightArm.pivot.rotation.x = -0.40;
        this.leftArm.forePivot.rotation.x = -0.68;
        this.rightArm.forePivot.rotation.x = -0.66;
        return;
      }
      if (airborne) {
        this.leftLeg.pivot.rotation.x = -0.55;
        this.rightLeg.pivot.rotation.x = 0.28;
        this.leftLeg.knee.rotation.x = 0.85;
        this.rightLeg.knee.rotation.x = 0.38;
        this.leftArm.pivot.rotation.x = -0.78;
        this.rightArm.pivot.rotation.x = -0.45;
        this.leftArm.forePivot.rotation.x = -0.55;
        this.rightArm.forePivot.rotation.x = -0.45;
        this.torso.rotation.x = 0.14;
        this.headGroup.rotation.y *= 0.85;
        return;
      }
      if (speed > 0.15) {
        const rate = sprinting ? 13.8 : 8.4;
        this.walkPhase += dt * rate;
        const swing = Math.sin(this.walkPhase) * (sprinting ? 0.84 : 0.48);
        const opp = -swing;
        this.leftLeg.pivot.rotation.x = swing;
        this.rightLeg.pivot.rotation.x = opp;
        this.leftLeg.knee.rotation.x = Math.max(0, -Math.cos(this.walkPhase)) * (sprinting ? 1.05 : 0.48);
        this.rightLeg.knee.rotation.x = Math.max(0, Math.cos(this.walkPhase)) * (sprinting ? 1.05 : 0.48);
        // Athletic Fortnite/GTA sprint arm pump (elbows tightly bent when sprinting!)
        this.leftArm.pivot.rotation.x = opp * (sprinting ? 0.92 : 0.72);
        this.rightArm.pivot.rotation.x = swing * (sprinting ? 0.92 : 0.72);
        this.leftArm.forePivot.rotation.x = sprinting ? (-0.88 - Math.max(0, swing) * 0.42) : (-0.24 - Math.max(0, swing) * 0.32);
        this.rightArm.forePivot.rotation.x = sprinting ? (-0.88 - Math.max(0, opp) * 0.42) : (-0.24 - Math.max(0, opp) * 0.32);
        this.torso.rotation.x = sprinting ? 0.22 : 0.05;
        this.torso.rotation.y = Math.sin(this.walkPhase) * (sprinting ? 0.12 : 0.07);
        this.headGroup.rotation.y = -this.torso.rotation.y * 0.65;
        this.pelvis.position.y = this.basePelvisY + Math.abs(Math.sin(this.walkPhase)) * (sprinting ? 0.085 : 0.04);
      } else {
        const idle = performance.now() * 0.002;
        this.leftLeg.pivot.rotation.x *= 0.82;
        this.rightLeg.pivot.rotation.x *= 0.82;
        this.leftLeg.knee.rotation.x *= 0.82;
        this.rightLeg.knee.rotation.x *= 0.82;
        this.leftArm.pivot.rotation.x *= 0.82;
        this.rightArm.pivot.rotation.x *= 0.82;
        this.leftArm.forePivot.rotation.x = -0.14;
        this.rightArm.forePivot.rotation.x = -0.14;
        this.torso.rotation.x *= 0.85;
        this.torso.rotation.y = Math.sin(idle * 0.6) * 0.035;
        this.headGroup.rotation.y = Math.sin(idle * 0.4) * 0.08;
        this.pelvis.position.y = this.basePelvisY + Math.sin(idle) * 0.012;
      }
    },
    animateBasketball(dt, opts) {
      const k = Math.min(1, dt * 15);
      const blend = (cur, tgt) => cur + (tgt - cur) * k;
      const mode = opts.mode || 'dribble';
      const speed = opts.speed || 0;
      const sprinting = Boolean(opts.sprinting);
      const hand = opts.hand === -1 ? -1 : 1; // 1 = right hand, -1 = left hand
      const bouncePhase = opts.bouncePhase || 0;
      const meter = opts.meter || 0;

      // Leg locomotion (athletic court footwork)
      if (mode === 'shoot') {
        const dip = Math.sin(Math.min(1, meter / 0.35) * Math.PI);
        const ext = Math.max(0, (meter - 0.32) / 0.55);
        this.pelvis.position.y = blend(this.pelvis.position.y, this.basePelvisY - dip * 0.14 * s + ext * 0.04 * s);
        this.leftLeg.pivot.rotation.x = blend(this.leftLeg.pivot.rotation.x, -0.32 * dip + 0.06 * ext);
        this.rightLeg.pivot.rotation.x = blend(this.rightLeg.pivot.rotation.x, -0.38 * dip - 0.04 * ext);
        this.leftLeg.knee.rotation.x = blend(this.leftLeg.knee.rotation.x, 0.68 * dip + 0.08);
        this.rightLeg.knee.rotation.x = blend(this.rightLeg.knee.rotation.x, 0.72 * dip + 0.08);
      } else if (opts.airborne) {
        this.pelvis.position.y = blend(this.pelvis.position.y, this.basePelvisY + 0.04 * s);
        this.leftLeg.pivot.rotation.x = blend(this.leftLeg.pivot.rotation.x, -0.22);
        this.rightLeg.pivot.rotation.x = blend(this.rightLeg.pivot.rotation.x, 0.16);
        this.leftLeg.knee.rotation.x = blend(this.leftLeg.knee.rotation.x, 0.36);
        this.rightLeg.knee.rotation.x = blend(this.rightLeg.knee.rotation.x, 0.24);
      } else if (speed > 0.15) {
        const rate = sprinting ? 14.5 : (mode === 'defense' ? 11.2 : 9.8);
        this.walkPhase += dt * rate;
        const amp = mode === 'defense' ? 0.36 : (sprinting ? 0.76 : 0.48);
        const sw = Math.sin(this.walkPhase) * amp;
        this.leftLeg.pivot.rotation.x = blend(this.leftLeg.pivot.rotation.x, sw - (mode === 'defense' ? 0.24 : 0.08));
        this.rightLeg.pivot.rotation.x = blend(this.rightLeg.pivot.rotation.x, -sw - (mode === 'defense' ? 0.24 : 0.08));
        this.leftLeg.knee.rotation.x = blend(this.leftLeg.knee.rotation.x, Math.max(0.24, -Math.cos(this.walkPhase) * 0.85));
        this.rightLeg.knee.rotation.x = blend(this.rightLeg.knee.rotation.x, Math.max(0.24, Math.cos(this.walkPhase) * 0.85));
        const crouch = mode === 'defense' ? 0.13 : 0.07;
        this.pelvis.position.y = blend(this.pelvis.position.y, this.basePelvisY - crouch * s + Math.abs(Math.sin(this.walkPhase)) * 0.055 * s);
      } else {
        const crouch = mode === 'defense' ? 0.14 : 0.06;
        this.pelvis.position.y = blend(this.pelvis.position.y, this.basePelvisY - crouch * s);
        this.leftLeg.pivot.rotation.x = blend(this.leftLeg.pivot.rotation.x, mode === 'defense' ? -0.28 : -0.10);
        this.rightLeg.pivot.rotation.x = blend(this.rightLeg.pivot.rotation.x, mode === 'defense' ? -0.28 : -0.10);
        this.leftLeg.knee.rotation.x = blend(this.leftLeg.knee.rotation.x, mode === 'defense' ? 0.56 : 0.22);
        this.rightLeg.knee.rotation.x = blend(this.rightLeg.knee.rotation.x, mode === 'defense' ? 0.56 : 0.22);
      }

      // Upper-body authentic NBA basketball mechanics!
      if (mode === 'shoot') {
        const lift = Math.min(1, meter / 0.82);
        const shootArm = this.rightArm;
        const guideArm = this.leftArm;
        this.torso.rotation.x = blend(this.torso.rotation.x, 0.12 - lift * 0.18);
        this.torso.rotation.y = blend(this.torso.rotation.y, -0.16); // Slight athletic shooting shoulder alignment!
        this.torso.rotation.z = blend(this.torso.rotation.z, 0);
        this.headGroup.rotation.y = blend(this.headGroup.rotation.y, 0.14);

        shootArm.pivot.rotation.x = blend(shootArm.pivot.rotation.x, -0.82 - lift * 1.75);
        shootArm.pivot.rotation.z = blend(shootArm.pivot.rotation.z, 0.12);
        shootArm.forePivot.rotation.x = blend(shootArm.forePivot.rotation.x, -1.42 + lift * 0.96);

        guideArm.pivot.rotation.x = blend(guideArm.pivot.rotation.x, -0.78 - lift * 1.38);
        guideArm.pivot.rotation.z = blend(guideArm.pivot.rotation.z, -0.18);
        guideArm.forePivot.rotation.x = blend(guideArm.forePivot.rotation.x, -1.25 + lift * 0.52);
      } else if (mode === 'followThrough') {
        // High gooseneck follow-through after releasing the jumper!
        this.torso.rotation.x = blend(this.torso.rotation.x, -0.05);
        this.torso.rotation.y = blend(this.torso.rotation.y, -0.12);
        this.torso.rotation.z = blend(this.torso.rotation.z, 0);
        this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -2.68);
        this.rightArm.pivot.rotation.z = blend(this.rightArm.pivot.rotation.z, 0.08);
        this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -0.16);
        this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, -1.75);
        this.leftArm.pivot.rotation.z = blend(this.leftArm.pivot.rotation.z, -0.22);
        this.leftArm.forePivot.rotation.x = blend(this.leftArm.forePivot.rotation.x, -0.45);
      } else if (mode === 'dribble') {
        const pump = Math.abs(Math.sin(bouncePhase));
        const activeArm = hand === 1 ? this.rightArm : this.leftArm;
        const guardArm = hand === 1 ? this.leftArm : this.rightArm;
        const crossLean = opts.crossover > 0 ? hand * 0.24 : 0;

        this.torso.rotation.x = blend(this.torso.rotation.x, sprinting ? 0.26 : 0.16);
        this.torso.rotation.y = blend(this.torso.rotation.y, hand * 0.14);
        this.torso.rotation.z = blend(this.torso.rotation.z, crossLean);
        this.headGroup.rotation.y = blend(this.headGroup.rotation.y, -hand * 0.12);

        // Active hand pumps smoothly down with the ball bounce and catches cleanly at the top
        activeArm.pivot.rotation.x = blend(activeArm.pivot.rotation.x, -0.52 - pump * 0.42);
        activeArm.pivot.rotation.z = blend(activeArm.pivot.rotation.z, hand * 0.26);
        activeArm.forePivot.rotation.x = blend(activeArm.forePivot.rotation.x, -0.95 + (1 - pump) * 0.58);

        // Off-hand shields the ball from the on-ball defender
        guardArm.pivot.rotation.x = blend(guardArm.pivot.rotation.x, -0.62);
        guardArm.pivot.rotation.z = blend(guardArm.pivot.rotation.z, -hand * 0.42);
        guardArm.forePivot.rotation.x = blend(guardArm.forePivot.rotation.x, -0.82);
      } else if (mode === 'defense') {
        if (opts.stunned) {
          // Ankle-broken stagger lean!
          this.torso.rotation.x = blend(this.torso.rotation.x, -0.16);
          this.torso.rotation.z = blend(this.torso.rotation.z, 0.34);
          this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, -1.1);
          this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -0.6);
          this.leftArm.pivot.rotation.z = blend(this.leftArm.pivot.rotation.z, -0.78);
          this.rightArm.pivot.rotation.z = blend(this.rightArm.pivot.rotation.z, 0.78);
        } else if (opts.blocking) {
          // Full vertical shot contest / rim-protection swat!
          this.torso.rotation.x = blend(this.torso.rotation.x, -0.06);
          this.torso.rotation.z = blend(this.torso.rotation.z, 0);
          this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, -2.85);
          this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -2.92);
          this.leftArm.pivot.rotation.z = blend(this.leftArm.pivot.rotation.z, -0.14);
          this.rightArm.pivot.rotation.z = blend(this.rightArm.pivot.rotation.z, 0.14);
          this.leftArm.forePivot.rotation.x = blend(this.leftArm.forePivot.rotation.x, -0.10);
          this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -0.10);
        } else if (opts.reaching) {
          // Crisp on-ball steal swipe
          this.torso.rotation.x = blend(this.torso.rotation.x, 0.32);
          this.torso.rotation.y = blend(this.torso.rotation.y, 0.28);
          this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -1.52);
          this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -0.18);
          this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, -0.58);
          this.leftArm.pivot.rotation.z = blend(this.leftArm.pivot.rotation.z, -0.55);
        } else {
          // Authentic wide defensive slide stance with active hands!
          const handWave = Math.sin(performance.now() * 0.008) * 0.12;
          this.torso.rotation.x = blend(this.torso.rotation.x, 0.24);
          this.torso.rotation.y = blend(this.torso.rotation.y, 0);
          this.torso.rotation.z = blend(this.torso.rotation.z, 0);
          this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, -0.82 + handWave);
          this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -0.82 - handWave);
          this.leftArm.pivot.rotation.z = blend(this.leftArm.pivot.rotation.z, -0.62);
          this.rightArm.pivot.rotation.z = blend(this.rightArm.pivot.rotation.z, 0.62);
          this.leftArm.forePivot.rotation.x = blend(this.leftArm.forePivot.rotation.x, -0.58);
          this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -0.58);
        }
      }
    },
    animateActivity(dt, opts = {}) {
      const k = Math.min(1, dt * 14);
      const blend = (cur, tgt) => cur + (tgt - cur) * k;
      const t = performance.now() * 0.001;
      const mode = opts.mode || 'idle';
      const meter = opts.meter || 0;
      const speed = opts.speed || 0;
      const released = Boolean(opts.released);

      if (mode === 'swim') {
        const moving = speed > 0.12;
        const stroke = t * (moving ? 5.8 : 2.6);
        const kick = t * (moving ? 10.5 : 4.2);
        const splashBoost = opts.splashing ? Math.sin(t * 18) * 0.45 : 0;
        // Horizontal prone swimming posture in water!
        this.pelvis.rotation.x = blend(this.pelvis.rotation.x, moving ? 1.44 : 1.05);
        this.pelvis.rotation.z = blend(this.pelvis.rotation.z, Math.sin(stroke) * (moving ? 0.18 : 0.05));
        this.pelvis.position.y = blend(this.pelvis.position.y, this.basePelvisY - 0.12 * s + Math.sin(t * 3.2) * 0.045 * s);
        this.torso.rotation.x = blend(this.torso.rotation.x, -0.18);
        this.torso.rotation.y = blend(this.torso.rotation.y, Math.sin(stroke) * (moving ? 0.22 : 0.06));
        this.headGroup.rotation.x = blend(this.headGroup.rotation.x, moving ? -0.92 : -0.68);
        this.headGroup.rotation.y = blend(this.headGroup.rotation.y, Math.sin(stroke * 0.5) * 0.18);

        if (moving) {
          // Authentic alternating freestyle arm pull
          this.leftArm.pivot.rotation.x = -1.55 + Math.sin(stroke) * 1.35 + splashBoost;
          this.rightArm.pivot.rotation.x = -1.55 - Math.sin(stroke) * 1.35 - splashBoost;
          this.leftArm.pivot.rotation.z = -0.32 - Math.max(0, Math.cos(stroke)) * 0.36;
          this.rightArm.pivot.rotation.z = 0.32 + Math.max(0, -Math.cos(stroke)) * 0.36;
          this.leftArm.forePivot.rotation.x = -0.35 - Math.max(0, Math.sin(stroke)) * 0.55;
          this.rightArm.forePivot.rotation.x = -0.35 - Math.max(0, -Math.sin(stroke)) * 0.55;
        } else {
          // Gentle breaststroke treading water
          this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, -1.1 + Math.sin(stroke) * 0.32);
          this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -1.1 + Math.sin(stroke) * 0.32);
          this.leftArm.pivot.rotation.z = blend(this.leftArm.pivot.rotation.z, -0.55 - Math.cos(stroke) * 0.35);
          this.rightArm.pivot.rotation.z = blend(this.rightArm.pivot.rotation.z, 0.55 + Math.cos(stroke) * 0.35);
          this.leftArm.forePivot.rotation.x = blend(this.leftArm.forePivot.rotation.x, -0.45);
          this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -0.45);
        }
        // Flutter kick legs
        const kAmp = moving ? 0.42 : 0.22;
        this.leftLeg.pivot.rotation.x = Math.sin(kick) * kAmp;
        this.rightLeg.pivot.rotation.x = -Math.sin(kick) * kAmp;
        this.leftLeg.knee.rotation.x = 0.22 + Math.max(0, -Math.cos(kick)) * 0.35;
        this.rightLeg.knee.rotation.x = 0.22 + Math.max(0, Math.cos(kick)) * 0.35;
        return;
      }

      // Upright grounded posture for all standing activities
      this.pelvis.rotation.x = blend(this.pelvis.rotation.x, 0);
      this.pelvis.rotation.z = blend(this.pelvis.rotation.z, 0);
      this.headGroup.rotation.x = blend(this.headGroup.rotation.x, 0);

      if (mode === 'archery') {
        this.pelvis.position.y = blend(this.pelvis.position.y, this.basePelvisY - 0.04 * s);
        this.torso.rotation.y = blend(this.torso.rotation.y, 0.48);
        this.torso.rotation.x = blend(this.torso.rotation.x, 0.04);
        this.headGroup.rotation.y = blend(this.headGroup.rotation.y, -0.44);
        // Left bow arm extended forward toward target
        this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, -1.52);
        this.leftArm.pivot.rotation.z = blend(this.leftArm.pivot.rotation.z, -0.46);
        this.leftArm.forePivot.rotation.x = blend(this.leftArm.forePivot.rotation.x, -0.06);
        // Right draw arm pulls string back smoothly as meter fills, snaps on release!
        if (released) {
          this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -1.35);
          this.rightArm.pivot.rotation.z = blend(this.rightArm.pivot.rotation.z, 0.72);
          this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -0.35);
        } else {
          this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -1.42 + meter * 0.32);
          this.rightArm.pivot.rotation.z = blend(this.rightArm.pivot.rotation.z, 0.28 + meter * 0.42);
          this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -0.85 - meter * 0.85);
        }
        this.leftLeg.pivot.rotation.x = blend(this.leftLeg.pivot.rotation.x, -0.14);
        this.rightLeg.pivot.rotation.x = blend(this.rightLeg.pivot.rotation.x, 0.14);
        this.leftLeg.knee.rotation.x = blend(this.leftLeg.knee.rotation.x, 0.18);
        this.rightLeg.knee.rotation.x = blend(this.rightLeg.knee.rotation.x, 0.14);
      } else if (mode === 'throw') {
        if (released) {
          this.torso.rotation.x = blend(this.torso.rotation.x, 0.28);
          this.torso.rotation.y = blend(this.torso.rotation.y, -0.38);
          this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -0.95);
          this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -0.12);
          this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, 0.35);
        } else {
          this.torso.rotation.x = blend(this.torso.rotation.x, -0.16 * meter);
          this.torso.rotation.y = blend(this.torso.rotation.y, 0.42 * meter);
          this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -2.1 - meter * 0.85);
          this.rightArm.pivot.rotation.z = blend(this.rightArm.pivot.rotation.z, 0.22);
          this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -0.65 - meter * 0.45);
          this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, -1.15);
        }
        this.leftLeg.pivot.rotation.x = blend(this.leftLeg.pivot.rotation.x, -0.18);
        this.rightLeg.pivot.rotation.x = blend(this.rightLeg.pivot.rotation.x, 0.22);
      } else if (mode === 'bowl') {
        if (released) {
          // Pro bowling slide & high forward follow-through!
          this.pelvis.position.y = blend(this.pelvis.position.y, this.basePelvisY - 0.18 * s);
          this.torso.rotation.x = blend(this.torso.rotation.x, 0.38);
          this.torso.rotation.y = blend(this.torso.rotation.y, -0.18);
          this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -2.15);
          this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -0.12);
          this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, 0.45);
          this.leftArm.pivot.rotation.z = blend(this.leftArm.pivot.rotation.z, -0.58);
          this.leftLeg.pivot.rotation.x = blend(this.leftLeg.pivot.rotation.x, -0.52);
          this.leftLeg.knee.rotation.x = blend(this.leftLeg.knee.rotation.x, 0.72);
          this.rightLeg.pivot.rotation.x = blend(this.rightLeg.pivot.rotation.x, 0.58);
          this.rightLeg.knee.rotation.x = blend(this.rightLeg.knee.rotation.x, 0.28);
        } else {
          // Backswing proportional to power meter!
          this.pelvis.position.y = blend(this.pelvis.position.y, this.basePelvisY - (0.04 + meter * 0.12) * s);
          this.torso.rotation.x = blend(this.torso.rotation.x, 0.18 + meter * 0.22);
          this.torso.rotation.y = blend(this.torso.rotation.y, 0.16 * meter);
          this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, 0.25 + meter * 1.15);
          this.rightArm.pivot.rotation.z = blend(this.rightArm.pivot.rotation.z, 0.16);
          this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -0.18);
          this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, -0.55);
          this.leftArm.pivot.rotation.z = blend(this.leftArm.pivot.rotation.z, -0.35);
          this.leftLeg.pivot.rotation.x = blend(this.leftLeg.pivot.rotation.x, -0.16 - meter * 0.22);
          this.leftLeg.knee.rotation.x = blend(this.leftLeg.knee.rotation.x, 0.24 + meter * 0.34);
          this.rightLeg.pivot.rotation.x = blend(this.rightLeg.pivot.rotation.x, 0.12 + meter * 0.18);
        }
      } else if (mode === 'fish') {
        const tug = opts.reeling ? Math.sin(t * 16) * 0.34 : Math.sin(t * 2.2) * 0.06;
        this.torso.rotation.x = blend(this.torso.rotation.x, opts.reeling ? -0.14 : 0.06);
        this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -1.18 + tug);
        this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -0.55);
        this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, -0.92 - tug * 0.5);
        this.leftArm.forePivot.rotation.x = blend(this.leftArm.forePivot.rotation.x, -0.78);
      } else if (mode === 'strum' || mode === 'piano' || mode === 'dj') {
        const beat = Math.sin(t * (mode === 'dj' ? 11.5 : 8.2));
        this.torso.rotation.x = blend(this.torso.rotation.x, 0.08 + Math.abs(beat) * 0.05);
        this.headGroup.rotation.x = blend(this.headGroup.rotation.x, beat * 0.08);
        this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -0.82 + beat * 0.28);
        this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -0.85 - beat * 0.22);
        this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, -0.88 - beat * 0.24);
        this.leftArm.forePivot.rotation.x = blend(this.leftArm.forePivot.rotation.x, -0.78 + beat * 0.18);
      } else if (mode === 'eat' || mode === 'sculpt') {
        const rep = Math.sin(t * 7.5);
        this.rightArm.pivot.rotation.x = blend(this.rightArm.pivot.rotation.x, -1.05 + rep * 0.35);
        this.rightArm.forePivot.rotation.x = blend(this.rightArm.forePivot.rotation.x, -1.15 - rep * 0.35);
        this.leftArm.pivot.rotation.x = blend(this.leftArm.pivot.rotation.x, -0.65 - rep * 0.18);
      }
    }
  };
}

/* ============================================================================
   10 NAMED CHARACTERS (NATURAL IN-WORLD VOICE + FOLLOW-UP CONVERSATION + HINTS)
   ============================================================================ */
export const NAMED_NPCS = [
  {
    id: 'elena',
    name: 'Elena Morales',
    initials: 'EM',
    accent: '#e5833b',
    role: 'Station Attendant · Hit Avenue',
    stationId: 'hit-avenue',
    x: 3.8, y: PLATFORM_Y, z: -15.5, yaw: 0.4,
    profile: { coat: '#1b4353', shirt: '#f1f5f9', pants: '#171b24', scarf: '#e5833b', skin: '#cfa082', hair: '#1d1512', shoes: '#16181e', bag: 'none', height: 1.71, isQuestNpc: true },
    questId: 'first-commute',
    topicLabel: 'Ask about the Nowhere Line',
    topicText: 'Eight stations stretch from these maple woods all the way through Nowhere City and up into the alpine storm at Mountain Terrain. Car 2066A runs every stop.',
    lines: {
      offer: 'Evening, traveler. Good timing—car 2066A is already holding at the platform. Before you head north to Dream Alley, stamp your transit pass at the silver validator right behind me.',
      active: 'Just tap the silver Ticket Validator right here on the east platform, then step aboard 2066A heading north toward Dream Alley.',
      done: 'Safe travels tonight. If you make it as far as Downtown Central, grab an espresso on Nowhere Boulevard for me.',
      hint: 'Validate at the silver Ticket Validator (E), then board 2066A and ride north to Dream Alley.'
    }
  },
  {
    id: 'marcus',
    name: 'Marcus Cole',
    initials: 'MC',
    accent: '#38bdf8',
    role: 'Jazz Saxophonist · Dream Alley',
    stationId: 'dream-alley',
    x: -3.7, y: PLATFORM_Y, z: 714, yaw: 1.3,
    profile: { coat: '#633824', shirt: '#e2d9c8', pants: '#1f232c', scarf: '#d99a2b', skin: '#8d5b3e', hair: '#121215', shoes: '#362218', bag: '#4a2f20', height: 1.83, isQuestNpc: true },
    questId: 'lost-vinyl',
    topicLabel: 'Ask about tonight’s gig',
    topicText: 'I play late-night sets down near Nowhere Books in Downtown Central. Half the city takes the light rail straight into the avenue right before dusk.',
    lines: {
      offer: 'Hey—could I ask a quick favor? I set my crate of rare pressings down on the timber boardwalk at Harbor Pier one stop north and left it behind when the doors chimed. Any chance you could bring it back?',
      active: 'Harbor Pier is just one stop north. Step off the east side onto the wooden pier over the water—you cannot miss the crate.',
      ready: 'You actually tracked it down! Not a warp or scratch on a single record. Here is 250 Credits—you just saved tonight’s set.',
      done: 'Still owe you one for those records. Swing by Nowhere Books in Downtown whenever you want some quiet.',
      hint: 'Ride north to Harbor Pier, walk east onto the wooden boardwalk, collect the Vinyl Crate (E), and return.'
    }
  },
  {
    id: 'priya',
    name: 'Priya Nair',
    initials: 'PN',
    accent: '#fb923c',
    role: 'Urban Architect · Central Fountain',
    stationId: 'downtown-central',
    x: 42.5, y: 0.16, z: 1485, yaw: -1.4,
    profile: { coat: '#2b3b4e', shirt: '#f8fafc', pants: '#1e222b', scarf: '#38bdf8', skin: '#b37e5d', hair: '#181414', shoes: '#22262e', bag: '#2c2520', height: 1.70, isQuestNpc: true },
    questId: 'downtown-espresso',
    topicLabel: 'Ask about Nowhere City',
    topicText: 'We designed Downtown Central so the rail platforms open straight onto Nowhere Boulevard. Every storefront and lobby along the avenue is open to the public—even Transit HQ up in Midtown.',
    lines: {
      offer: 'Welcome to Nowhere City! I am wrapped up reviewing the fountain lighting, and my double espresso has been waiting outside Apex Coffee Roasters just south down Nowhere Boulevard. Mind grabbing it for me?',
      active: 'Apex Coffee Roasters is the warm brick storefront just south along Nowhere Boulevard—watch for taxis when you cross the street.',
      ready: 'Still steaming hot! Nobody pulls a shot like Nora at Apex. Here is 300 Credits—take some time to explore the downtown lobbies while you are here.',
      done: 'Look at that twilight hitting the glass towers. Best time of day on Nowhere Boulevard.',
      hint: 'Walk south on Nowhere Blvd to Apex Coffee Roasters, pick up the espresso (E), and return to the Fountain.'
    }
  },
  {
    id: 'vance',
    name: 'Chief Dispatcher Vance',
    initials: 'CV',
    accent: '#a855f7',
    role: 'Rail Operations · Midtown Plaza',
    stationId: 'midtown-plaza',
    x: -3.8, y: PLATFORM_Y, z: 1796, yaw: 1.2,
    profile: { coat: '#1e2430', shirt: '#cbd5e1', pants: '#151820', scarf: '#a855f7', skin: '#dcb496', hair: '#5a5f69', shoes: '#14161a', bag: 'none', height: 1.84, isQuestNpc: true },
    questId: 'express-operator',
    topicLabel: 'Ask about car 2066A',
    topicText: 'She is a classic articulated Nowhere Transportation light-rail workhorse. Smooth regenerative brakes, crisp traction whine, and she can cruise past sixty on the mountain grade without breaking a sweat.',
    lines: {
      offer: 'My relief motorman got stuck in Midtown traffic and Pinecrest Ridge is waiting on an express run. Think you can step into 2066A’s front cab, open her up past fifty miles an hour on the climb north, and dock cleanly at Pinecrest Ridge?',
      active: 'Take the front cab of 2066A, push past 50 MPH climbing north toward Pinecrest Ridge, bring her to a full stop at the platform, and open the sliding doors.',
      done: 'Smooth throttle, clean stop, zero jolt on the brakes. You have a natural feel for the rails.',
      hint: 'Press F to drive 2066A manually, reach 50+ MPH north, stop at Pinecrest Ridge, and press O to open doors.'
    }
  },
  {
    id: 'chen',
    name: 'Dr. Lin Chen',
    initials: 'LC',
    accent: '#7aa2d4',
    role: 'Alpine Meteorologist · Mountain Terrain',
    stationId: 'mountain-terrain',
    x: -3.5, y: PLATFORM_Y, z: 2514, yaw: 0.4,
    profile: { coat: '#24474e', shirt: '#e2e8f0', pants: '#1c2128', scarf: '#7aa2d4', skin: '#dec0a4', hair: '#16161a', shoes: '#1b1d22', bag: '#22262e', height: 1.73, isQuestNpc: true },
    questId: 'summit-beacon',
    topicLabel: 'Ask about the storm',
    topicText: 'Cold Pacific air piles straight against these peaks and spills right down onto the platforms. That is why the stone stays mirror-slick under the Victorian lamps all evening.',
    lines: {
      offer: 'This low-pressure wall rolling over the peaks is extraordinary, but the wind knocked our wireless link offline. Could you walk down to the far north end of the platform and pull the barometric log straight off our blue Weather Beacon?',
      active: 'Follow the rain-slicked west platform to the far north end—our glowing blue Alpine Weather Beacon is mounted right by the railing.',
      ready: 'Look at that pressure drop—no wonder the clouds are sitting right on the tracks. Here is 450 Credits for braving the downpour.',
      done: 'Quiet up here, isn’t it? Just the rain, the lamps, and the peaks.',
      hint: 'Walk north along the Mountain Terrain platform to the blue Weather Beacon (E), then return to Dr. Chen.'
    }
  },
  {
    id: 'arthur',
    name: 'Arthur Pendelton',
    initials: 'AP',
    accent: '#38bdf8',
    role: 'Proprietor · Nowhere Books & Vinyl',
    interiorId: 'books',
    x: 500, y: 0.08, z: 35.8, yaw: 0,
    profile: { coat: '#4c3224', shirt: '#f5efe6', pants: '#23262e', scarf: '#38bdf8', skin: '#e0be9e', hair: '#94a3b8', shoes: '#2c1e16', bag: 'none', height: 1.76, isQuestNpc: true },
    questId: 'rare-edition',
    topicLabel: 'Ask about the shop',
    topicText: 'Every shelf holds out-of-print architecture monographs and late-sixties jazz pressings. Commuters duck in here whenever the evening chill rolls down Nowhere Boulevard.',
    lines: {
      offer: 'Ah, welcome in! A collector stopped by earlier and accidentally left a brass bookmark from a 1924 first edition over at Apex Coffee Roasters down the block. Would you step inside Apex Coffee and ask Nora behind the bar if she set it aside?',
      active: 'Apex Coffee Roasters is just south on Nowhere Boulevard. Step through their doorway and speak with Barista Nora.',
      ready: 'Splendid—not even a fingerprint on the brass! You have done this shop a real service. Please take 300 Credits.',
      done: 'Make yourself at home among the stacks whenever you are in Downtown.',
      hint: 'Enter Apex Coffee Roasters on Nowhere Blvd, talk to Barista Nora, and return to Arthur.'
    }
  },
  {
    id: 'nora',
    name: 'Barista Nora',
    initials: 'BN',
    accent: '#f59e0b',
    role: 'Head Barista · Apex Coffee Roasters',
    interiorId: 'coffee',
    x: 500, y: 0.08, z: -4.2, yaw: 0,
    profile: { coat: '#292524', shirt: '#fef3c7', pants: '#1c1917', scarf: '#f59e0b', skin: '#d8ab8c', hair: '#3b2416', shoes: '#18181b', bag: 'none', height: 1.68, isQuestNpc: false },
    questId: null,
    topicLabel: 'Ask for coffee recommendations',
    topicText: 'Our dark twilight roast is built for commuters heading all the way up to Mountain Terrain. Warm, smoky, and strong enough to keep you awake through the storm.',
    lines: {
      default: 'Welcome in from Nowhere Boulevard! Fresh single-origin espresso all evening—and do look both ways before crossing the avenue out front.'
    }
  },
  {
    id: 'sofia',
    name: 'Engineer Sofia',
    initials: 'ES',
    accent: '#a855f7',
    role: 'Signal Control · Transit HQ',
    interiorId: 'hq',
    x: 500, y: 0.08, z: 115.8, yaw: 0,
    profile: { coat: '#1e293b', shirt: '#e0f2fe', pants: '#0f172a', scarf: '#a855f7', skin: '#cca084', hair: '#17171a', shoes: '#111827', bag: 'none', height: 1.72, isQuestNpc: true },
    questId: 'clocktower-relay',
    topicLabel: 'Ask about the control room',
    topicText: 'From this console we monitor every switch, crossing signal, and overhead catenary feeder across all 2.8 kilometers of the Nowhere Line.',
    lines: {
      offer: 'Good timing—the historic brick clocktower down at Amber Crossing is dropping telemetry packets on our southern circuit. If you ride south to Amber Crossing and reset the relay beacon beside the tower, Operations will make it worth your while.',
      active: 'Head south to Amber Crossing and inspect the glowing violet Signal Relay mounted right beside the brick clocktower.',
      ready: 'Green across every board! Telemetry lock is back at one hundred percent. Here is 400 Credits from Transit HQ.',
      done: 'Every signal from Hit Avenue to Mountain Terrain is running clean thanks to you.',
      hint: 'Travel to Amber Crossing (360m), reset the violet Clocktower Relay (E), and return to Transit HQ.'
    }
  },
  {
    id: 'reyes',
    name: 'Chief Reyes',
    initials: 'CR',
    accent: '#60a5fa',
    role: 'Tower Security · Metro Bank Lobby',
    interiorId: 'bank',
    x: 500, y: 0.08, z: 75.8, yaw: 0,
    profile: { coat: '#172554', shirt: '#f8fafc', pants: '#0f172a', scarf: '#60a5fa', skin: '#b37e5d', hair: '#1e293b', shoes: '#090a0d', bag: 'none', height: 1.82, isQuestNpc: true },
    questId: 'city-insider',
    topicLabel: 'Ask about the district',
    topicText: 'Metro Bank sits right at the heart of Nowhere Boulevard. Between the coffee roastery, the bookshop, and Transit HQ to the north, this strip never really sleeps.',
    lines: {
      offer: 'Running an evening lobby check across our partner buildings on Nowhere Boulevard. If you are already exploring Downtown, step inside Apex Coffee, Nowhere Books, and Transit HQ to confirm all three lobbies are open, then check back with me.',
      active: 'Just walk through the doors of Apex Coffee Roasters, Nowhere Books, and Transit HQ, then swing back to Metro Bank Lobby.',
      ready: 'All three flagship lobbies accounted for and clear. Appreciate the help—here is 500 Credits.',
      done: 'Everything on Nowhere Boulevard is running smoothly tonight.',
      hint: 'Enter Apex Coffee, Nowhere Books, and Transit HQ (E at each glowing entrance), then return to Chief Reyes.'
    }
  },
  {
    id: 'sasha',
    name: 'Stylist Sasha',
    initials: 'SS',
    accent: '#f472b6',
    role: 'Creative Director · Nowhere Style',
    interiorId: 'boutique',
    x: 500, y: 0.08, z: 156, yaw: 0,
    profile: { coat: '#831843', shirt: '#fdf2f8', pants: '#18181b', scarf: '#f472b6', skin: '#d8b094', hair: '#1f1612', shoes: '#f8fafc', bag: 'none', height: 1.73, isQuestNpc: true },
    questId: 'fresh-fit',
    topicLabel: 'Ask about Midtown fashion',
    topicText: 'Out here you go from crisp autumn woods to coastal breeze to a full alpine rainstorm in ten minutes—your coat and boots have to look sharp in every climate.',
    lines: {
      offer: 'Welcome to Nowhere Style! You have great posture, but let us elevate your silhouette. Try putting together a fresh custom outfit at our fitting station and let me see the finished look.',
      active: 'Open the Wardrobe fitting studio and customize your coat, knit, trousers, or footwear—then talk to me again!',
      ready: 'Now THAT is effortless Midtown tailoring. Sharp lines, clean contrast. Take 250 Credits on the house!',
      done: 'Drop by anytime you feel like switching coats before heading up to the mountains.',
      hint: 'Press U (or click the Wardrobe icon in the top-right) to customize your outfit, then talk to Sasha.'
    }
  },
  {
    id: 'vinnie',
    name: 'Vinnie "Two-Stops" Salgado',
    initials: 'VS',
    accent: '#ef4444',
    role: 'Inmate · Nowhere County Jail Cell B',
    stationId: 'downtown-central',
    interiorId: 'jail',
    x: 498.5, y: 0.08, z: 217.5, yaw: -0.6,
    profile: { coat: '#ea580c', shirt: '#f8fafc', pants: '#c2410c', scarf: '#ea580c', skin: '#cfa080', hair: '#1c1816', hairStyle: 'fade', shoes: '#1e2024', bag: 'none', height: 1.76, isQuestNpc: true },
    questId: 'vinnie-stash',
    topicLabel: 'Ask how to escape this jail',
    topicText: 'Listen close: the last guy in Cell A left a bent steel shiv on the edge of the bunk. Grab it (E), pry open that rusty air-vent grate in your back wall, slip down the maintenance tunnel to the Guard Control Desk, and flip the Sallyport Override Switch!',
    lines: {
      offer: 'Caught by the fare inspectors, huh? Happens to the best of us. Once you break out of Cell A, do me a favor—I stashed a waterproof locker box behind the brick clocktower at Amber Crossing. Grab it before the county finds it and keep 450 Credits.',
      active: 'Escape Cell A first (grab the bunk shiv, pry the rear vent, flip the Sallyport switch), then ride down to Amber Crossing and search behind the brick clocktower.',
      ready: 'You actually got my stash out of Amber Crossing! Legend. Here is your cut.',
      done: 'Keep your pass stamped—or at least keep your running shoes laced.',
      hint: 'Grab the bunk shiv in Cell A, pry the rear air-vent grate, flip the Guard Control Override, then retrieve Vinnie’s stash behind Amber Crossing clocktower.'
    }
  },
  {
    id: 'devon',
    name: 'Devon "Handles" Brooks',
    initials: 'DB',
    accent: '#10b981',
    role: 'Streetball Captain · Nowhere Park Court',
    stationId: 'downtown-central',
    x: 49.0, y: 0.22, z: 1373.5, yaw: Math.PI,
    profile: { coat: '#166534', shirt: '#f8fafc', pants: '#111827', scarf: '#166534', skin: '#8d5b3e', hair: '#121215', hairStyle: 'fade', shoes: '#f8fafc', bag: 'none', height: 1.86, isQuestNpc: true },
    questId: 'king-of-court',
    topicLabel: 'Ask about pickup rules',
    topicText: 'Simple 2K streetball rules: First to 7 wins. 2 points inside the arc, 3 from downtown. Hold Space to shoot and release in the Green Window, press C for a Crossover ankle-breaker, Shift for Turbo, Space on defense to Block, and E to Steal!',
    lines: {
      offer: 'Welcome to Nowhere Park Court! We run full-speed pickup right here under the Downtown lights. Think you can take me and Tasha to 7?',
      active: 'Step onto the hardwood and beat us to 7 points! Hold Space to shoot in the green zone and press C for a crossover.',
      ready: 'Buckets from everywhere! You officially run Nowhere Park Court—take 450 Credits.',
      done: 'Anytime you want a rematch, step onto the court and call next.',
      hint: 'Start a Pickup Basketball game on Nowhere Park Court and be first to 7 points!'
    }
  },
  {
    id: 'rina',
    name: 'Chef Rina Sato',
    initials: 'RS',
    accent: '#ec4899',
    role: 'Head Chef · Starlight Ramen Bar',
    stationId: 'neon-arcade',
    interiorId: 'ramen',
    x: 500, y: 0.08, z: 276.15, yaw: 0,
    profile: { coat: '#1e1b2e', shirt: '#f472b6', pants: '#111827', scarf: '#ec4899', skin: '#e6c5a8', hair: '#151520', hairStyle: 'long', shoes: '#18181b', bag: 'none', height: 1.66, isQuestNpc: false },
    questId: null,
    topicLabel: 'Ask about Northstar City',
    topicText: 'Ever since they bored the 360-meter tunnel straight through the Alpine massif, trains from Hit Avenue roll right into Starlight Avenue! Grab a bowl and check out the Tech Arcade next door.',
    lines: {
      offer: 'Welcome to Starlight Ramen Bar! Fresh midnight tonkotsu right off Neon Arcade Station.',
      active: 'Nothing warms you up after the Alpine Mountain Tunnel like hot ramen.',
      ready: 'Enjoy the neon skyline out on Starlight Avenue!',
      done: 'Stop back anytime you take 2066A north through the mountain!',
      hint: ''
    }
  },
  {
    id: 'zoe',
    name: 'Zoe Vega',
    initials: 'ZV',
    accent: '#22d3ee',
    role: 'Arcade Champion · Northstar Tech Arcade',
    stationId: 'neon-arcade',
    interiorId: 'arcade',
    x: 502.4, y: 0.08, z: 329.5, yaw: -Math.PI * 0.65,
    profile: { coat: '#0f2942', shirt: '#22d3ee', pants: '#111827', scarf: '#38bdf8', skin: '#d8ad8c', hair: '#2a1c36', hairStyle: 'short', shoes: '#e2e8f0', bag: 'none', height: 1.71, isQuestNpc: true },
    questId: 'midnight-ramen-token',
    topicLabel: 'Ask about Aurora Terminus',
    topicText: 'Keep driving 2066A two stops past Neon Arcade, under the glowing Skybridges, and you hit Aurora Terminus. Walk out on the glass pier and look up—the northern lights ripple right over the bay.',
    lines: {
      offer: 'Welcome to Northstar Tech Arcade! Somebody dropped our Golden High-Score Token over by the Starlight Holographic Spire down the plaza. Grab it for me and I will pay 380 Credits!',
      active: 'Head east across Starlight Ave to the glowing Holographic Spire (z=3530) to grab the Golden Arcade Token.',
      ready: 'You found the Golden Token! My cabinet streak lives on—here is 380 Credits.',
      done: 'See you on the high-score board!',
      hint: 'Collect the Golden Arcade Token by the Starlight Holographic Spire and return to Zoe Vega.'
    }
  },
  {
    id: 'astrid',
    name: 'Captain Astrid Lind',
    initials: 'AL',
    accent: '#34d399',
    role: 'Northern Beacon Keeper · Aurora Terminus',
    stationId: 'aurora-terminus',
    x: 26.5, y: 0.42, z: 4200, yaw: -Math.PI * 0.5,
    profile: { coat: '#0d3b3e', shirt: '#e2e8f0', pants: '#111827', scarf: '#34d399', skin: '#ebd0b8', hair: '#c9a66b', hairStyle: 'bob', shoes: '#1e293b', bag: 'none', height: 1.74, isQuestNpc: true },
    questId: 'aurora-loop-run',
    topicLabel: 'Ask about the Loop Tunnel',
    topicText: 'Just past Aurora Terminus sits the Hit Avenue Loop Mountain Tunnel! Drive 2066A straight north into the lit mountain bore and you will burst right back out into the crimson autumn maples of Hit Avenue.',
    lines: {
      offer: 'Welcome to Aurora Terminus! Ready for the ultimate run? Grab the Aurora Compass Prism by the emerald beacon at the tip of this pier, then take 2066A north through the Loop Mountain Tunnel all the way back to Hit Avenue for 520 Credits!',
      active: 'Grab the Aurora Compass Prism near the emerald beacon at the end of the pier, then ride 2066A north through the Loop Tunnel back to Hit Avenue!',
      ready: 'You completed the entire Trans-Mountain Loop!',
      done: 'The northern beacon stays lit for every train on the Nowhere Line.',
      hint: 'Grab the Aurora Prism by the pier beacon, then ride 2066A north through the Loop Tunnel to Hit Avenue.'
    }
  },
  {
    id: 'ben',
    name: 'Orchardist Ben',
    initials: 'OB',
    accent: '#f59e0b',
    role: 'Maple Orchard Cider Stand · Hit Avenue East',
    stationId: 'hit-avenue',
    x: 24.0, y: 0.16, z: -3.2, yaw: -Math.PI * 0.35,
    profile: { coat: '#7c3419', shirt: '#fef3c7', pants: '#292524', scarf: '#d97706', skin: '#e2bc9b', hair: '#4a3222', hairStyle: 'short', shoes: '#3b2416', bag: 'none', height: 1.80, isQuestNpc: true },
    questId: 'orchard-cider',
    topicLabel: 'Ask about the Maple Orchard',
    topicText: 'Step straight down the east ramp off Hit Avenue anytime—these crimson maples produce the sweetest autumn cider on the whole corridor.',
    lines: {
      offer: 'Hey neighbor! A delivery cart rattled past and left my Golden Maple Cider Jug deeper in the eastern orchard clearing. Mind fetching it for 220 Credits?',
      active: 'Look northeast of the cider stand deeper in the Hit Avenue clearing for the glowing Golden Maple Cider Jug.',
      ready: 'Fresh and still warm! Thanks a ton—take 220 Credits and enjoy the autumn breeze.',
      done: 'Stop by the Maple Orchard Cider Stand anytime you loop back to Hit Avenue!',
      hint: 'Find the Golden Maple Cider Jug east of the cider stand at Hit Avenue.'
    }
  },
  {
    id: 'otto',
    name: 'Watchmaker Otto',
    initials: 'WO',
    accent: '#eab308',
    role: 'Clocktower Keeper · Amber Crossing Courtyard',
    stationId: 'amber-crossing',
    x: 25.0, y: 0.42, z: 360.0, yaw: -Math.PI * 0.5,
    profile: { coat: '#3f362c', shirt: '#e7e5e4', pants: '#1c1917', scarf: '#ca8a04', skin: '#e5c2a4', hair: '#9ca3af', hairStyle: 'parted', shoes: '#1c1917', bag: 'none', height: 1.73, isQuestNpc: true },
    questId: 'clocktower-chime',
    topicLabel: 'Ask about the Clocktower',
    topicText: 'The brick clocktower across the tracks has kept rail time for ninety years. Without its solid brass pendulum, the valley bells fall silent.',
    lines: {
      offer: 'Ah, a traveler with sharp eyes! A mischievous crow carried off my spare Antique Brass Pendulum to the north edge of this courtyard. Bring it back to the gazebo for 260 Credits?',
      active: 'Search the northeast corner of the Amber Crossing courtyard (z=376) for the gleaming Brass Pendulum.',
      ready: 'Magnificent! Right on the second—here is 260 Credits for saving the valley chime.',
      done: 'Listen closely—the Amber Crossing clocktower ticks true again.',
      hint: 'Recover the Antique Brass Pendulum in the Amber Crossing courtyard.'
    }
  },
  {
    id: 'uma',
    name: 'Uma',
    initials: 'UM',
    accent: '#32d583',
    role: 'Sanctuary Director · Capybara Petting Zoo',
    stationId: 'dream-alley',
    x: 15.2, y: 0.16, z: 716.2, yaw: -Math.PI * 0.4,
    profile: { coat: '#2d5a3c', shirt: '#fef9c3', pants: '#3f3728', scarf: '#facc15', skin: '#d8ad8c', hair: '#181416', hairStyle: 'long', shoes: '#422c1b', bag: '#5c4028', height: 1.67, isQuestNpc: true },
    questId: 'capybara-whisperer',
    topicLabel: 'Ask Uma about real-life capybaras',
    topicText: 'I run the sanctuary here with 6 real-life capybaras: Gort, Quandale, Yuzu, Biscuit, Pumpkin, and Mochi! Real capybaras are semi-aquatic giant rodents native to South America—they have webbed feet, love warm yuzu baths, and even let birds perch on their backs!',
    lines: {
      offer: 'Hey! I’m Uma, and welcome to my Capybara Sanctuary & Petting Zoo! Step inside the gate, pet at least 3 of our 6 capybaras (Gort is soaking in the yuzu hot spring!), and grab the Fresh Yuzu Fruit Crate by the trough for 420 Credits!',
      active: 'Walk up to Gort, Quandale, Yuzu, Biscuit, Pumpkin, or Mochi and press E to pet them—and grab the Fresh Yuzu Fruit Crate by the watermelon trough!',
      ready: 'Look how happy the whole herd is—you can hear them purring from here! Here is 420 Credits, honorary Capybara Keeper.',
      done: 'Feel free to visit me, Gort, and the herd anytime you stop at Dream Alley!',
      hint: 'Pet 3 capybaras (E) in Uma’s Dream Alley Petting Zoo and collect the Fresh Yuzu Fruit Crate.'
    }
  },
  {
    id: 'sal',
    name: 'Captain Sal',
    initials: 'CS',
    accent: '#06b6d4',
    role: 'Harbor Tug Captain · Harbor Pier',
    stationId: 'harbor-pier',
    x: 19.5, y: 0.42, z: 1078.0, yaw: -Math.PI * 0.5,
    profile: { coat: '#1e3a5f', shirt: '#f1f5f9', pants: '#0f172a', scarf: '#0ea5e9', skin: '#c9936d', hair: '#64748b', hairStyle: 'short', shoes: '#1e293b', bag: 'none', height: 1.81, isQuestNpc: true },
    questId: 'harbor-bottle',
    topicLabel: 'Ask about Harbor Bay',
    topicText: 'Stay clear of the unrailed far edge of the pier—the tide runs swift past the lighthouse breakwater. Tucked against the north dock bollards you can spot treasures washed in from the bay.',
    lines: {
      offer: 'Ahoy! A glowing Sea-Glass Bottle washed up near the north bollards at the far end of Harbor Pier. Careful near the water—bring it back to me for 280 Credits!',
      active: 'Walk carefully out toward the north-east tip of Harbor Pier (x=28.6, z=1091) to pick up the Sea-Glass Bottle.',
      ready: 'Old maritime coordinates from the northern aurora bay! Worth every bit of 280 Credits.',
      done: 'Smooth sailing along the Nowhere Line, friend.',
      hint: 'Pick up the Sea-Glass Bottle near the far north edge of Harbor Pier.'
    }
  },
  {
    id: 'ranger-priya',
    name: 'Ranger Priya',
    initials: 'RP',
    accent: '#22c55e',
    role: 'Alpine Trail Ranger · Pinecrest Lookout',
    stationId: 'pinecrest-ridge',
    x: 21.5, y: 0.16, z: 2161.0, yaw: -Math.PI * 0.45,
    profile: { coat: '#1f4d36', shirt: '#ecfdf5', pants: '#27272a', scarf: '#f97316', skin: '#b37a56', hair: '#151518', hairStyle: 'long', shoes: '#362314', bag: '#3f2e1f', height: 1.70, isQuestNpc: true },
    questId: 'pinecrest-ranger',
    topicLabel: 'Ask about Pinecrest Canyon',
    topicText: 'The cedar fire lookout keeps watch over the entire alpine climb toward Mountain Terrain and the 360-meter tunnel into Northstar City.',
    lines: {
      offer: 'Warm up by the campfire! I dropped my Emergency Trail Radio out by the north edge of the Pinecrest Lookout clearing in the mist. Recover it for 320 Credits?',
      active: 'Check the northeast side of the Pinecrest Lookout clearing (x=33.5, z=2176) for the Emergency Trail Radio.',
      ready: 'Loud and clear—weather alerts are back online! Here is 320 Credits.',
      done: 'Keep warm out there on the climb up to Mountain Terrain!',
      hint: 'Recover the Emergency Trail Radio east of the Pinecrest Lookout campfire.'
    }
  },
  {
    id: 'marcus-chen',
    name: 'Engineer Marcus Chen',
    initials: 'MC',
    accent: '#22d3ee',
    role: 'Tunnel Lead Engineer · Northstar Gateway',
    stationId: 'northstar-gateway',
    x: 21.5, y: 0.16, z: 3120.0, yaw: -Math.PI * 0.5,
    profile: { coat: '#1e293b', shirt: '#38bdf8', pants: '#0f172a', scarf: '#22d3ee', skin: '#e3c09f', hair: '#14161c', hairStyle: 'fade', shoes: '#18181b', bag: '#0f172a', height: 1.79, isQuestNpc: true },
    questId: 'tunnel-survey',
    topicLabel: 'Ask about the Mountain Tunnel',
    topicText: 'Boring 360 meters straight through solid alpine granite took three winters. Those warm sodium overheads and cyan safety strips run 24/7 to guide 2066A straight into Starlight Avenue.',
    lines: {
      offer: 'Welcome to Northstar City! One of our Optical Fiber Sensor Cores popped loose just outside the North Tunnel Portal at z=2972. Fetch it for 360 Credits?',
      active: 'Head south along the tracks to the North Portal of the Mountain Tunnel (z=2972) and grab the glowing Sensor Core.',
      ready: 'Telemetry is green across all 360 meters of granite! Here is 360 Credits.',
      done: 'Enjoy Northstar City—and take 2066A north past Aurora Terminus to loop right back to Hit Avenue!',
      hint: 'Collect the Optical Fiber Sensor Core just outside the North Tunnel Portal (z=2972).'
    }
  },
  {
    id: 'julian',
    name: 'Concierge Julian',
    initials: 'CJ',
    accent: '#f59e0b',
    role: 'Head Concierge · Grand Hotel Lobby',
    interiorId: 'hotel-lobby',
    x: 500, y: 0.08, z: 434.4, yaw: 0,
    profile: { coat: '#1e1b24', shirt: '#f8fafc', pants: '#11131a', scarf: '#d4a64a', skin: '#cfa082', hair: '#2a221d', hairStyle: 'short', shoes: '#14161a', bag: 'none', height: 1.81, isQuestNpc: false },
    questId: null,
    topicLabel: 'Ask about the hotel floors',
    topicText: 'Step over to our brushed-brass express elevator on the west wall! Floor 12 houses our Presidential Sky Suite with a King Bed and Jacuzzi Spa, and Floor 24 opens onto our heated Rooftop Infinity Pool & Live DJ Skybar.',
    lines: {
      default: 'Good evening and welcome to the Grand Hotel! Ring the brass desk bell anytime, or take the West-wall Elevator straight up to the 12F Sky Suite and 24F Rooftop Pool.'
    }
  },
  {
    id: 'dj-nova',
    name: 'DJ Nova',
    initials: 'DN',
    accent: '#22d3ee',
    role: 'Resident DJ · 24F Rooftop Skybar',
    interiorId: 'hotel-rooftop',
    x: 496.2, y: 0.08, z: 534.0, yaw: 0,
    profile: { coat: '#1b1433', shirt: '#22d3ee', pants: '#111827', scarf: '#ec4899', skin: '#a87250', hair: '#15131e', hairStyle: 'fade', shoes: '#f8fafc', bag: 'none', height: 1.77, isQuestNpc: false },
    questId: null,
    topicLabel: 'Ask about the rooftop view',
    topicText: 'From 24 stories up you can see Nowhere Transportation 2066A rolling down Nowhere Boulevard like a ribbon of light. Step up to the decks and hit E if you want to drop a synth track!',
    lines: {
      default: 'Welcome to the 24th-floor Rooftop Skybar! Grab a dip in the infinity pool or step behind my turntables to trigger a skyline synth drop.'
    }
  },
  {
    id: 'ruby',
    name: 'Ruby Vance',
    initials: 'RV',
    accent: '#fb7185',
    role: 'Midnight Server · 24H Chrome Diner',
    interiorId: 'diner',
    x: 498.8, y: 0.08, z: 1035.05, yaw: 0,
    profile: { coat: '#9f1239', shirt: '#fff1f2', pants: '#18181b', scarf: '#fda4af', skin: '#e2bda0', hair: '#4a2515', hairStyle: 'bob', shoes: '#18181b', bag: 'none', height: 1.67, isQuestNpc: false },
    questId: null,
    topicLabel: 'Ask about the jukebox',
    topicText: 'That Wurlitzer on the west wall has been spinning midnight jazz and soul since the rail line opened. Walk over and hit E to drop a nickel in!',
    lines: {
      default: 'Slide into a red booth, hun! Hot pancakes and vanilla malts at the counter will put your Health and Sprint Energy right back to 100%.'
    }
  },
  {
    id: 'captain-bram',
    name: 'Keeper Bram',
    initials: 'KB',
    accent: '#38bdf8',
    role: 'Lighthouse Keeper · Harbor Bay',
    interiorId: 'lighthouse',
    x: 501.4, y: 0.08, z: 1536.35, yaw: 0,
    profile: { coat: '#1e3a5f', shirt: '#f1f5f9', pants: '#1e293b', scarf: '#f59e0b', skin: '#d8ae8e', hair: '#94a3b8', hairStyle: 'short', shoes: '#2b1e16', bag: 'none', height: 1.80, isQuestNpc: false },
    questId: null,
    topicLabel: 'Ask about the Lantern Room',
    topicText: 'Take the steel Spiral Lift on the west wall straight up to Floor 04! The rotating golden Fresnel lens sweeps all of Harbor Bay—and you are welcome to pull the brass foghorn lever.',
    lines: {
      default: 'Welcome across the footbridge! Not many travelers make it out to the Harbor Lighthouse—ride the Spiral Lift up to the Lantern Room and sound the foghorn!'
    }
  },
  {
    id: 'clara',
    name: 'Clara Maple',
    initials: 'CM',
    accent: '#ffae34',
    role: 'Orchard Brewer · Maple Press Cider Mill',
    interiorId: 'cider-mill',
    x: 500, y: 0.08, z: 1385.85, yaw: 0,
    profile: { coat: '#7c2d12', shirt: '#fef3c7', pants: '#292524', scarf: '#f59e0b', skin: '#dfb89b', hair: '#5c2d16', hairStyle: 'long', shoes: '#3b2416', bag: 'none', height: 1.69, isQuestNpc: false },
    questId: null,
    topicLabel: 'Ask about the Hit Ave orchard',
    topicText: 'Every crimson maple and heirloom apple tree around Hit Avenue gets pressed right here in our oak barrels. Grab a warm mug at the counter before boarding 2066A!',
    lines: {
      default: 'Step in out of the autumn breeze! Try a steaming mug of spiced Hit Avenue maple cider at the bar—it will restore your full Health and Energy.'
    }
  }
];

const AMBIENT_POOLS = {
  'hit-avenue': [
    'Those crimson maples glow like embers right before dusk. Easily my favorite stop on the line.',
    'Keep back behind the yellow tactile strip when 2066A rolls in—it carries real weight.',
    'Nothing beats stepping out into crisp autumn air after a long day in Downtown.'
  ],
  'amber-crossing': [
    'That red-brick clocktower has watched light-rail cars cross this valley for generations.',
    'One stop north and the clouds open straight into bright summer sun at Dream Alley.',
    'Sometimes you can hear the old crossing bells echoing all the way down the ridge.'
  ],
  'dream-alley': [
    'Clear summer skies every afternoon here. Feels worlds away from the alpine storm up north.',
    'Have you talked to Marcus on the west platform? Looked like he lost something important.',
    'Head one stop north to Harbor Pier if you want to smell the salt air off the bay.'
  ],
  'harbor-pier': [
    'You can walk straight off the east platform onto the wooden boardwalk overlooking the sailboats.',
    'Stay back from the far edge of the pier—Harbor Bay drops off deep and cold right there.',
    'When the lighthouse lamp sweeps across the water, the whole harbor shimmers.'
  ],
  'downtown-central': [
    'Look both ways before stepping onto Nowhere Boulevard—those yellow cabs do not slow down.',
    'Every glowing doorway along the avenue is open. Apex Coffee and Nowhere Books are right across the street.',
    'Walk north past the Central Fountain and you will hit Metro Bank and Transit HQ.'
  ],
  'midtown-plaza': [
    'That violet glass skybridge overhead looks unreal once the city dusk settles in.',
    'Nowhere Style Boutique just opened across the boulevard if you want a sharper coat.',
    'Chief Vance over on the platform has been looking for a steady hand to run the north express.'
  ],
  'pinecrest-ridge': [
    'Feel that crisp drop in temperature? You are climbing straight into the alpine weather front.',
    'The tall evergreens up here smell like cedar and rain.',
    'Just one more stop north and you hit the storm peaks at Mountain Terrain.'
  ],
  'mountain-terrain': [
    'Watch your footing on the rain-slicked stone—the lamp reflections look like glass.',
    'Keep driving 2066A straight north past this platform and you will enter the lit 360m Mountain Tunnel to Northstar City!',
    'Hard to believe we left sunny Harbor Pier less than five minutes ago.'
  ],
  'northstar-gateway': [
    'Coming out of that lit alpine tunnel into the neon skyline of Northstar City never gets old.',
    'Walk straight off the east platform onto Starlight Avenue—the whole new city is open!',
    'Next stop north is Neon Arcade, right beside Starlight Ramen Bar and the Tech Arcade.'
  ],
  'neon-arcade': [
    'Starlight Ramen Bar and Northstar Tech Arcade are both open right across Starlight Avenue!',
    'Look at that holographic spire glowing down the plaza—Northstar City really comes alive at midnight.',
    'Watch for neon cabs speeding down Starlight Avenue when crossing the street.'
  ],
  'skybridge-central': [
    'Those glowing glass skybridges span straight across the light-rail corridor and Starlight Avenue.',
    'Northstar Sky-Gallery is open right across the plaza if you want to explore inside.',
    'One more stop north and you reach the northern lights at Aurora Terminus!'
  ],
  'aurora-terminus': [
    'Look up—emerald and violet Aurora Borealis ribbons are shimmering right over Aurora Bay!',
    'Step out onto the illuminated Aurora Overlook Pier and talk to Captain Astrid by the beacon.',
    'Four kilometers north of Hit Avenue—from autumn maples through a mountain tunnel to the northern lights!'
  ],
  cabin: [
    'Watching autumn maples turn into city skyscrapers through these windows never gets old.',
    'Love the gentle hum of the traction motors when 2066A accelerates out of the station.',
    'Once the sliding doors chime open, you can step straight out onto either platform.'
  ]
};

export function createCommuterCrowd(root) {
  const coats = ['#2b3445', '#523428', '#234238', '#424752', '#7a5a42', '#1f2633', '#5c2a2a', '#2e3f5c'];
  const scarves = ['#c97b36', '#94a3b8', '#b83227', '#d8cbb8', '#334155', '#5a7247'];
  const skins = ['#e0be9e', '#c69574', '#8d5b3e', '#d6aa8a', '#b37e5d'];
  const hairs = ['#1a1614', '#3b281c', '#5e442f', '#121215', '#786c62'];
  const firstNames = ['Sam', 'Jordan', 'Taylor', 'Devon', 'Avery', 'Chloe', 'Mateo', 'Nadia', 'Liam', 'Zoe', 'Omar', 'Hana'];

  const npcs = [];
  const namedMap = {};

  NAMED_NPCS.forEach((def) => {
    const rig = createHumanRig(def.profile);
    rig.root.setPos(def.x, def.y, def.z).setRot(0, def.yaw, 0);
    root.add(rig.root);
    const npc = {
      id: def.id,
      name: def.name,
      initials: def.initials,
      accent: def.accent,
      role: def.role,
      isNamed: true,
      interiorId: def.interiorId || null,
      questId: def.questId,
      topicLabel: def.topicLabel,
      topicText: def.topicText,
      lines: def.lines,
      rig,
      x: def.x,
      y: def.y,
      z: def.z,
      baseYaw: def.yaw,
      onTrain: false,
      stationary: true
    };
    npcs.push(npc);
    namedMap[def.id] = npc;
  });

  STATION_SPECS.forEach((st, sIdx) => {
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const name = firstNames[(sIdx * 2 + i) % firstNames.length];
      const rig = createHumanRig({
        coat: coats[(sIdx * 2 + i) % coats.length],
        pants: '#1e222a',
        scarf: scarves[(sIdx + i) % scarves.length],
        skin: skins[(sIdx + i) % skins.length],
        hair: hairs[(sIdx + i + 1) % hairs.length],
        shoes: '#1a1c20',
        bag: '#272a30',
        height: 1.68 + ((sIdx + i) % 3) * 0.05
      });
      const x = side * (2.8 + i * 0.9);
      const z = st.z + (i === 0 ? -9 : 11);
      rig.root.setPos(x, PLATFORM_Y, z);
      root.add(rig.root);

      npcs.push({
        id: `commuter-${st.id}-${i}`,
        name,
        initials: name.slice(0, 2).toUpperCase(),
        accent: st.accent,
        role: `${st.name} Commuter`,
        isNamed: false,
        dialoguePool: AMBIENT_POOLS[st.id] || AMBIENT_POOLS['hit-avenue'],
        dialogueIdx: i,
        rig,
        station: st,
        side,
        x,
        y: PLATFORM_Y,
        z,
        targetZ: st.z + (Math.random() - 0.5) * 38,
        pauseTimer: Math.random() * 4,
        speed: 1.35 + Math.random() * 0.5,
        onTrain: false,
        stationary: false
      });
    }
  });

  const cityWalkers = [
    { x: 12.6, zMin: 1390, zMax: 1520 },
    { x: 33.8, zMin: 1395, zMax: 1560 },
    { x: 33.8, zMin: 1620, zMax: 1810 },
    { x: 12.6, zMin: 1650, zMax: 1820 },
    { x: 39.0, zMin: 1465, zMax: 1505 },
    { x: 58.0, zMin: 1465, zMax: 1505 },
    { x: 66.0, zMin: 1410, zMax: 1590 }
  ];
  cityWalkers.forEach((cw, i) => {
    const name = firstNames[(i + 5) % firstNames.length];
    const rig = createHumanRig({
      coat: coats[(i + 2) % coats.length],
      pants: '#1c2028',
      scarf: scarves[(i + 3) % scarves.length],
      skin: skins[(i + 1) % skins.length],
      hair: hairs[i % hairs.length],
      shoes: '#1a1c20',
      bag: '#272a30',
      height: 1.68 + (i % 3) * 0.05
    });
    const z = (cw.zMin + cw.zMax) * 0.5;
    rig.root.setPos(cw.x, 0.16, z);
    root.add(rig.root);
    npcs.push({
      id: `city-local-${i}`,
      name,
      initials: name.slice(0, 2).toUpperCase(),
      accent: '#fb923c',
      role: 'Nowhere City Local',
      isNamed: false,
      dialoguePool: AMBIENT_POOLS['downtown-central'],
      dialogueIdx: i,
      rig,
      x: cw.x,
      y: 0.16,
      z,
      zMin: cw.zMin,
      zMax: cw.zMax,
      targetZ: cw.zMax,
      pauseTimer: Math.random() * 2,
      speed: 1.55 + Math.random() * 0.45,
      onTrain: false,
      stationary: false,
      isCity: true
    });
  });

  const riderSeats = [
    { localX: -0.88, localZ: -7.2, yaw: Math.PI * 0.5 },
    { localX: 0.88, localZ: -1.6, yaw: -Math.PI * 0.5 },
    { localX: -0.88, localZ: 7.2, yaw: Math.PI * 0.5 }
  ];
  for (let i = 0; i < riderSeats.length; i++) {
    const name = firstNames[(i + 8) % firstNames.length];
    const rig = createHumanRig({
      coat: coats[(i + 3) % coats.length],
      pants: '#1a1d24',
      scarf: scarves[(i + 1) % scarves.length],
      skin: skins[(i + 2) % skins.length],
      hair: hairs[i % hairs.length],
      hairStyle: i === 1 ? 'layered' : (i === 2 ? 'fade' : 'quiff'),
      shoes: '#1f2329',
      bag: 'none',
      height: 1.70 + i * 0.05
    });
    const { localX, localZ, yaw } = riderSeats[i];
    rig.root.setPos(localX, PLATFORM_Y, localZ).setRot(0, yaw, 0);
    root.add(rig.root);
    npcs.push({
      id: `rider-${i}`,
      name,
      initials: name.slice(0, 2).toUpperCase(),
      accent: '#38bdf8',
      role: 'Nowhere Transportation 2066A Passenger',
      isNamed: false,
      dialoguePool: AMBIENT_POOLS.cabin,
      dialogueIdx: i,
      rig,
      onTrain: true,
      seated: true,
      localX,
      localZ,
      x: localX,
      y: PLATFORM_Y,
      z: localZ
    });
  }

  /* =========================================================================
     NEIGHBORHOOD STREET THUGS (UNAVOIDABLE PROXIMITY AMBUSH ENCOUNTERS!)
     ========================================================================= */
  const thugDefs = [
    { id: 'thug-rico', name: 'Rico "Knuckles" Vance', initials: 'RV', x: 18.5, y: 0.08, z: 1460, zMin: 1445, zMax: 1485, coat: '#18181b', scarf: '#dc2626', skin: '#c89b7b', hair: '#121215', taunt: 'Wrong block, commuter. Empty your pockets or throw hands!' },
    { id: 'thug-dante', name: 'Dante "Ironjaw" Cruz', initials: 'DC', x: 56.0, y: 0.08, z: 1515, zMin: 1495, zMax: 1540, coat: '#271216', scarf: '#ef4444', skin: '#a87654', hair: '#141414', taunt: 'Nobody walks through East Block without paying the toll!' },
    { id: 'thug-vex', name: 'Vex "Shadow" Monroe', initials: 'VM', x: 24.0, y: 0.08, z: 1785, zMin: 1760, zMax: 1810, coat: '#111827', scarf: '#b91c1c', skin: '#7c5035', hair: '#0f0f12', taunt: 'You just stepped onto Midtown turf — nowhere to run!' },
    { id: 'thug-kira', name: 'Kira "Viper" Sato', initials: 'KS', x: 20.0, y: 0.08, z: 3180, zMin: 3155, zMax: 3205, coat: '#1e1b2e', scarf: '#e11d48', skin: '#e2c1a5', hair: '#111116', taunt: 'Welcome to Northstar, rookie. Let\'s see if you can stand!' },
    { id: 'thug-marcus', name: 'Marcus "Sledge" Cole', initials: 'MC', x: 24.0, y: 0.08, z: 3515, zMin: 3490, zMax: 3545, coat: '#1f1916', scarf: '#dc2626', skin: '#6b4228', hair: '#101012', taunt: 'Neon Strip belongs to us tonight. Square up!' },
    { id: 'thug-sloan', name: 'Sloan "Razor" Bell', initials: 'SB', x: 15.0, y: 0.42, z: 1078, zMin: 1066, zMax: 1094, coat: '#171717', scarf: '#f97316', skin: '#d5a888', hair: '#2c1e16', taunt: 'Harbor Pier toll collector — and I only take knockouts!' }
  ];
  thugDefs.forEach((td, ti) => {
    const rig = createHumanRig({
      coat: td.coat,
      shirt: '#09090b',
      pants: '#111318',
      scarf: td.scarf,
      skin: td.skin,
      hair: td.hair,
      hairStyle: ti % 2 === 0 ? 'fade' : 'quiff',
      shoes: '#09090b',
      bag: 'none',
      height: 1.84 + (ti % 3) * 0.04
    });
    rig.root.setPos(td.x, td.y, td.z).setRot(0, 0, 0);
    root.add(rig.root);
    npcs.push({
      id: td.id,
      name: td.name,
      initials: td.initials,
      accent: '#ef4444',
      role: 'Neighborhood Street Thug',
      isNamed: false,
      isCity: true,
      isThug: true,
      taunt: td.taunt,
      dialoguePool: [td.taunt],
      dialogueIdx: 0,
      rig,
      x: td.x,
      y: td.y,
      z: td.z,
      homeX: td.x,
      homeZ: td.z,
      zMin: td.zMin,
      zMax: td.zMax,
      targetZ: td.zMax,
      speed: 2.35,
      pauseTimer: 0.6
    });
  });

  /* =========================================================================
     RANDOMIZED NJ TRANSIT FARE INSPECTORS (APPEAR AT RANDOM 3-4 OF 8 STOPS!)
     ========================================================================= */
  const inspectorDefs = [
    { id: 'insp-1', name: 'Inspector Kowalski', initials: 'IK', skin: '#dfb89b', hair: '#2a221d', height: 1.83 },
    { id: 'insp-2', name: 'Inspector Vance', initials: 'IV', skin: '#946243', hair: '#121215', height: 1.80 },
    { id: 'insp-3', name: 'Inspector Reyes', initials: 'IR', skin: '#cc9c7c', hair: '#1d1512', height: 1.76 },
    { id: 'insp-4', name: 'Inspector Dawson', initials: 'ID', skin: '#d8ae8e', hair: '#4a382b', height: 1.84 }
  ];
  const inspectors = inspectorDefs.map((def) => {
    const rig = createHumanRig({
      coat: '#132238',
      shirt: '#e2e8f0',
      pants: '#0f172a',
      scarf: '#1e293b',
      skin: def.skin,
      hair: def.hair,
      shoes: '#111318',
      bag: 'none',
      height: def.height,
      isInspector: true
    });
    root.add(rig.root);
    return {
      ...def,
      accent: '#facc15',
      role: 'Nowhere Transportation Fare Enforcement',
      rig,
      stationId: null,
      homeX: 3.4,
      homeZ: -5.4,
      x: 3.4,
      y: PLATFORM_Y,
      z: -5.4,
      yaw: 0,
      hp: 100,
      maxHp: 100,
      state: 'patrol', // patrol | chasing | fighting | knockedOut | cleared
      knockoutTimer: 0,
      attackCooldown: 0,
      visible: false
    };
  });

  function rollInspectorAssignments() {
    // Pick 3 or 4 random stations out of 8 (never every stop!)
    const pool = [...STATION_SPECS];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const activeCount = Math.random() < 0.5 ? 3 : 4;
    const chosen = pool.slice(0, activeCount);

    inspectors.forEach((insp, idx) => {
      if (idx < chosen.length) {
        const st = chosen[idx];
        const side = st.openEast ? 1 : -st.canopySide;
        insp.stationId = st.id;
        insp.homeX = side * 3.1;
        insp.homeZ = st.z + (idx % 2 === 0 ? -4.8 : 4.8);
        insp.x = insp.homeX;
        insp.y = PLATFORM_Y;
        insp.z = insp.homeZ;
        insp.yaw = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        insp.state = 'patrol';
        insp.hp = insp.maxHp;
        insp.knockoutTimer = 0;
        insp.visible = true;
        insp.rig.root.visible = true;
        insp.rig.root.setPos(insp.x, insp.y, insp.z).setRot(0, insp.yaw, 0);
      } else {
        insp.stationId = null;
        insp.visible = false;
        insp.rig.root.visible = false;
      }
    });
  }
  rollInspectorAssignments();

  function getInspectorAtStation(stationId) {
    return inspectors.find((i) => i.visible && i.stationId === stationId && i.state !== 'knockedOut') || null;
  }

  /* =========================================================================
     NOWHERE COUNTY JAIL PATROLLING OFFICER (Officer Briggs)
     ========================================================================= */
  const guardRig = createHumanRig({
    coat: '#1e293b',
    shirt: '#cbd5e1',
    pants: '#0f172a',
    scarf: '#1e293b',
    skin: '#d4a684',
    hair: '#2a221d',
    shoes: '#111318',
    bag: 'none',
    height: 1.84,
    isGuard: true
  });
  guardRig.root.setPos(496, 0.08, 223.2);
  root.add(guardRig.root);
  const jailGuard = {
    id: 'officer-briggs',
    name: 'Officer Briggs',
    initials: 'OB',
    accent: '#ef4444',
    role: 'Nowhere County Corrections',
    rig: guardRig,
    x: 496,
    y: 0.08,
    z: 223.2,
    dir: 1,
    speed: 1.65,
    stunTimer: 0
  };

  /* =========================================================================
     TOWN BASKETBALL COURT STREETBALLER (Tasha Reyes — plays pickup with Devon!)
     ========================================================================= */
  const tashaRig = createHumanRig({
    coat: '#b91c1c',
    shirt: '#fef2f2',
    pants: '#18181b',
    scarf: '#b91c1c',
    skin: '#c48f6e',
    hair: '#1a1514',
    hairStyle: 'layered',
    shoes: '#f8fafc',
    bag: 'none',
    height: 1.74
  });
  tashaRig.root.setPos(45.5, 0.22, 1364.5).setRot(0, 0.4, 0);
  root.add(tashaRig.root);
  const courtDefender = {
    id: 'tasha-court',
    name: 'Tasha Reyes',
    initials: 'TR',
    accent: '#ef4444',
    role: 'Streetball Guard · Nowhere Park Court',
    isNamed: false,
    dialoguePool: [
      'Watch Devon’s step-back three—he hits that all evening under the lights.',
      'Hold Space or Click right when the shot meter hits green for a clean swish!',
      'Think you can guard me off the dribble? Step on the court with Devon and call next.'
    ],
    dialogueIdx: 0,
    rig: tashaRig,
    x: 45.5,
    y: 0.22,
    z: 1364.5,
    homeX: 45.5,
    homeZ: 1364.5,
    onTrain: false,
    stationary: true,
    baseYaw: 0.4
  };
  npcs.push(courtDefender);

  function update(dt, train, playerPos, questState) {
    // Update Jail Guard Patrol inside Nowhere County Jail
    if (jailGuard.stunTimer > 0) {
      jailGuard.stunTimer = Math.max(0, jailGuard.stunTimer - dt);
      jailGuard.rig.root.rotation.x = Math.PI * 0.48;
      jailGuard.rig.root.position.y = 0.22;
    } else {
      jailGuard.rig.root.rotation.x = 0;
      jailGuard.x += jailGuard.dir * jailGuard.speed * dt;
      if (jailGuard.x > 505.5) jailGuard.dir = -1;
      if (jailGuard.x < 491.5) jailGuard.dir = 1;
      jailGuard.rig.root.setPos(jailGuard.x, jailGuard.y, jailGuard.z).setRot(0, jailGuard.dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0);
      jailGuard.rig.animate(dt, jailGuard.speed, false, false, false);
    }

    // Update Inspectors (patrol & knockout recovery; chasing/fighting driven by main.js!)
    for (const insp of inspectors) {
      if (!insp.visible) continue;
      if (insp.state === 'knockedOut') {
        insp.knockoutTimer -= dt;
        insp.rig.root.rotation.x = Math.PI * 0.48;
        insp.rig.root.position.y = insp.y + 0.14;
        if (insp.knockoutTimer <= 0) {
          insp.state = 'patrol';
          insp.hp = insp.maxHp;
          insp.x = insp.homeX;
          insp.z = insp.homeZ;
          insp.rig.root.rotation.x = 0;
          insp.rig.root.setPos(insp.x, insp.y, insp.z);
        }
      } else if (insp.state === 'patrol' || insp.state === 'cleared') {
        insp.rig.root.rotation.x = 0;
        const dx = playerPos.x - insp.x;
        const dz = playerPos.z - insp.z;
        const d = Math.hypot(dx, dz);
        if (d < 8.0) {
          const targetYaw = Math.atan2(dx, dz);
          let diff = targetYaw - insp.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          insp.yaw += diff * Math.min(1, dt * 6);
        }
        insp.rig.root.setPos(insp.x, insp.y, insp.z).setRot(0, insp.yaw, 0);
        insp.rig.animate(dt, 0, false, false, false);
      }
    }

    for (const npc of npcs) {
      if (npc.brawlState === 'fighting') continue;
      if (npc.brawlState === 'knockedOut') {
        npc.knockoutTimer = (npc.knockoutTimer || 0) - dt;
        npc.rig.root.rotation.x = Math.PI * 0.48;
        npc.rig.root.setPos(npc.x, (npc.y || 0) + 0.14, npc.z);
        if (npc.knockoutTimer <= 0) {
          npc.brawlState = null;
          npc.rig.root.rotation.x = 0;
          if (npc.homeX !== undefined && npc.homeZ !== undefined) {
            npc.x = npc.homeX;
            npc.z = npc.homeZ;
          }
          npc.rig.root.setPos(npc.x, npc.y || 0, npc.z);
        }
        continue;
      }
      if (npc.onTrain) {
        npc.x = npc.localX;
        npc.z = train.z + npc.localZ;
        npc.rig.root.setPos(npc.x, PLATFORM_Y, npc.z);
        npc.rig.animate(dt, 0, false, false, Boolean(npc.seated));
        continue;
      }

      if (npc.stationary) {
        const dx = playerPos.x - npc.x;
        const dz = playerPos.z - npc.z;
        const d = Math.hypot(dx, dz);
        const targetYaw = d < 7.0 ? Math.atan2(dx, dz) : npc.baseYaw;
        let diff = targetYaw - npc.rig.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        npc.rig.root.rotation.y += diff * Math.min(1, dt * 6);
        if (npc.rig.questMarker && questState && npc.questId) {
          const q = questState[npc.questId];
          npc.rig.questMarker.visible = Boolean(q && q.status !== 'completed');
        }
        npc.rig.animate(dt, 0, false);
        continue;
      }

      const dxp = playerPos.x - npc.x;
      const dzp = playerPos.z - npc.z;
      if (Math.hypot(dxp, dzp) < 2.8) {
        npc.rig.root.rotation.y = Math.atan2(dxp, dzp);
        npc.rig.animate(dt, 0, false);
        continue;
      }

      if (!npc.isCity && Math.abs(train.z - npc.station.z) < 40 && Math.abs(npc.z - train.z) < 16) {
        const targetYaw = npc.side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        npc.rig.root.rotation.y += (targetYaw - npc.rig.root.rotation.y) * Math.min(1, dt * 4);
        npc.rig.animate(dt, 0, false);
        continue;
      }

      if (npc.pauseTimer > 0) {
        npc.pauseTimer -= dt;
        npc.rig.animate(dt, 0, false);
        if (npc.pauseTimer <= 0) {
          npc.targetZ = npc.isCity
            ? (npc.zMin + Math.random() * (npc.zMax - npc.zMin))
            : (npc.station.z + (Math.random() - 0.5) * 44);
        }
      } else {
        const dz = npc.targetZ - npc.z;
        if (Math.abs(dz) < 0.6) {
          npc.pauseTimer = 1.8 + Math.random() * 3.8;
          npc.rig.animate(dt, 0, false);
        } else {
          const dir = Math.sign(dz);
          npc.z += dir * npc.speed * dt;
          npc.rig.root.setPos(npc.x, npc.y, npc.z);
          npc.rig.root.rotation.y = dir > 0 ? 0 : Math.PI;
          npc.rig.animate(dt, npc.speed, false);
        }
      }
    }
  }

  return {
    npcs,
    namedMap,
    inspectors,
    rollInspectorAssignments,
    getInspectorAtStation,
    jailGuard,
    courtDefender,
    update
  };
}
