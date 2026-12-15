import { initPlayableActivityModals } from './activities.js?v=85';
import { TransitAudio } from './audio.js?v=79';
import { OUTFIT_PRESETS, PLAYER_PROFILES, createCommuterCrowd, createHumanRig } from './characters.js?v=80';
import { PIECE_SVGS, ParkChessGame } from './chess.js?v=58';
import { Node3D, Renderer3D, clamp, lerp } from './gl.js?v=72';
import { QUEST_DEFS, QuestManager } from './quests.js?v=48';
import { LightRail2066A } from './train.js?v=72';
import {
  LOOP_SHIFT_Z,
  LOOP_WRAP_NORTH_Z,
  LOOP_WRAP_SOUTH_Z,
  NORTH_LOOP_TUNNEL_END,
  NORTH_LOOP_TUNNEL_START,
  PLATFORM_Y,
  SOUTH_LOOP_TUNNEL_END,
  SOUTH_LOOP_TUNNEL_START,
  STATION_SPECS,
  TUNNEL_Z_END,
  TUNNEL_Z_START,
  WORLD_Z_MAX,
  WORLD_Z_MIN,
  buildWorld,
  getNearestStation,
  getStationById,
  isInAnyTunnel
} from './world.js?v=86';

const CAM_MODES = ['third', 'first'];

const mountEl = document.getElementById('webglMount');
const radarCanvas = document.getElementById('radarCanvas');
const radarCtx = radarCanvas.getContext('2d');
const sysMapCanvas = document.getElementById('systemMapCanvas');
const sysMapCtx = sysMapCanvas.getContext('2d');

const renderer = new Renderer3D(mountEl);
const root = new Node3D();
const world = buildWorld(root);
const train = new LightRail2066A(root);
const crowd = createCommuterCrowd(root);
const audio = new TransitAudio();

const playerRigs = {};
Object.keys(PLAYER_PROFILES).forEach((id) => {
  playerRigs[id] = createHumanRig(PLAYER_PROFILES[id]);
});
Object.entries(playerRigs).forEach(([id, rig]) => {
  rig.root.visible = id === 'noah';
  root.add(rig.root);
});

const state = {
  started: false,
  dead: false,
  hp: 100,
  energy: 100,
  exhausted: false,
  sprintFov: 62,
  hitCooldown: 0,
  hudHidden: false,
  passValidated: false,
  charId: 'noah',
  outfits: Object.fromEntries(Object.keys(PLAYER_PROFILES).map((id) => [id, {}])),
  unlockedChars: new Set(Object.keys(PLAYER_PROFILES).filter((id) => PLAYER_PROFILES[id].unlockedByDefault !== false)),
  unlockedItems: new Set(),
  claimedRewards: new Set(),
  foundEggs: new Set(),
  teleportTokens: 0,
  tpFilter: 'all',
  tpSearch: '',
  lockerTab: 'wardrobe',
  lockerCategory: 'coat',
  cameraMode: 'third',
  selectedMapStationId: 'hit-avenue',
  mapMode: 'world', // 'world' (main map: all 49 buildings + landmarks + stations) | 'stations' (station kiosk: rail stations only)
  selectedMapPoi: null,
  dialogueOpen: false,
  dialoguePrimaryAction: null,
  dialogueTopicAction: null,
  dialogueFullText: '',
  dialogueTypingTimer: null,
  activeInterior: null, // { interiorId, name, buildingName, elevatorFloors, returnX, returnZ, returnYaw } when inside a building!
  doorTransition: false,
  elevatorOpen: false,
  elevatorRide: { active: false, phase: 0, startFloor: 1, endFloor: 1, targetFloor: null, elapsed: 0 },
  carRide: { active: false, car: null },
  boatRide: { active: false, x: 32.8, z: 1080, yaw: 0, speed: 0, wakeTimer: 0 },
  activityOpen: null, // 'stocks' | 'beatpad' | 'arcade' | null
  liveAct: {
    active: false,
    kind: null, // 'swim' | 'archery' | 'axe-throw' | 'snowball' | 'bowling' | 'fish-harbor' | 'fish-aurora' | 'cyber-drone' | 'snowman' | 'fountain-wish' | 'foghorn' | 'eat'
    score: 0,
    shots: 0,
    aim: 0,
    meter: 0,
    meterDir: 1,
    charging: false,
    releaseTimer: 0,
    splashTimer: 0,
    rippleTimer: 0,
    pool: null,
    fishPhase: 'wait', // wait | bite
    fishTimer: 0,
    fishProgress: 0,
    drone: { x: 14.5, y: 2.0, z: 3116, yaw: Math.PI, passedNorth: false },
    snowmanLevel: 0,
    eatTimer: 0,
    eatMsg: '',
    rollingLock: false
  },
  jail: {
    imprisoned: false,
    hasShiv: false,
    ventOpen: false,
    overrideFlipped: false
  },
  encounter: {
    mode: 'none', // none | prompt | chase | fight
    inspector: null,
    blockTimer: 0,
    punchCooldown: 0,
    chaseWhistleTimer: 0
  },
  hoops: {
    active: false,
    playerScore: 0,
    npcScore: 0,
    possession: 'loose', // player | npc | flight | swish | rebound | check | loose
    nextPossession: 'player',
    checkTimer: 0,
    charging: false,
    meter: 0,
    greenStart: 0.72,
    greenEnd: 0.86,
    shotType: '2PT MID',
    contestPct: 0,
    takeover: 0,
    streak: 0,
    shotClock: 24,
    dribbleHand: 1,
    crossoverTimer: 0,
    crossoverCooldown: 0,
    crossoverVelX: 0,
    crossoverVelZ: 0,
    defenderStunTimer: 0,
    blockJumpTimer: 0,
    followThroughTimer: 0,
    reachTimer: 0,
    npcFollowTimer: 0,
    npcJumpY: 0,
    velX: 0,
    velZ: 0,
    feedbackTimer: 0,
    greenFlashTimer: 0,
    ballPos: { x: 49, y: 0.38, z: 1368 },
    ballVel: { x: 0, y: 0, z: 0 },
    flightTime: 0,
    flightDur: 0.9,
    flightStart: { x: 49, y: 1.8, z: 1368 },
    flightTarget: { x: 49, y: 3.12, z: 1381.4 },
    arcHeight: 2.4,
    shooter: null,
    pendingPts: 2,
    willMake: false,
    wasGreen: false,
    npcShotTimer: 2.6,
    stealCooldown: 0,
    bounceTimer: 0,
    lastBounceSin: 0,
    reboundPickupDelay: 0
  },
  player: {
    pos: { x: 3.4, y: PLATFORM_Y, z: -10 },
    velY: 0,
    yaw: Math.PI * 0.12,
    onGround: true,
    aboardTrain: false,
    seated: false,
    seatLocalX: 0,
    seatLocalZ: 0,
    seatSide: 1,
    wallJumpVx: 0,
    wallJumpVz: 0,
    wallJumpCooldown: 0,
    coyoteTimer: 0,
    jumpBuffer: 0,
    spaceWasDown: false
  },
  cam: {
    eye: { x: 6.5, y: 3.4, z: -16 },
    yaw: Math.PI * 0.12,
    pitch: 0.22,
    dist: 5.4,
    cinematicAngle: 0.6,
    headBob: 0
  },
  drag: { active: false, pointerId: null, x: 0, y: 0 },
  touchJoy: { x: 0, y: 0, active: false, pointerId: null, sprintLock: false },
  keys: {},
  activeAction: null,
  paTimer: null
};

const SAVE_STORAGE_KEY = 'nowhere_line_save_v1';
const LOCKER_VAULT_KEY = 'nowhere_line_vault_v1';
let lastAutoSaveAt = performance.now();
let resetConfirmArmed = false;

function saveGearVault() {
  try {
    const vault = {
      charId: state.charId,
      outfits: state.outfits,
      unlockedChars: [...state.unlockedChars],
      unlockedItems: [...state.unlockedItems],
      teleportTokens: state.teleportTokens
    };
    localStorage.setItem(LOCKER_VAULT_KEY, JSON.stringify(vault));
  } catch (_) { }
}

function restoreGearVault(fallbackSaved = null) {
  let vault = null;
  try {
    const raw = localStorage.getItem(LOCKER_VAULT_KEY);
    if (raw) vault = JSON.parse(raw);
  } catch (_) { }
  const src = vault || fallbackSaved;
  if (!src || typeof src !== 'object') return;
  if (Array.isArray(src.unlockedChars)) {
    src.unlockedChars.forEach((cid) => { if (PLAYER_PROFILES[cid]) state.unlockedChars.add(cid); });
  }
  if (Array.isArray(src.unlockedItems)) {
    src.unlockedItems.forEach((iid) => state.unlockedItems.add(iid));
  }
  if (typeof src.teleportTokens === 'number') {
    state.teleportTokens = Math.max(state.teleportTokens, Math.floor(src.teleportTokens));
  }
  if (src.outfits && typeof src.outfits === 'object') {
    Object.keys(PLAYER_PROFILES).forEach((cid) => {
      if (src.outfits[cid] && Object.keys(src.outfits[cid]).length > 0) {
        state.outfits[cid] = { ...src.outfits[cid] };
        if (state.outfits[cid].backGear === 'metal-wings') state.outfits[cid].backGear = 'none';
        if (playerRigs[cid]) playerRigs[cid].applyOutfit(state.outfits[cid]);
      }
    });
  }
  if (src.charId && playerRigs[src.charId]) {
    state.unlockedChars.add(src.charId);
    state.charId = src.charId;
    Object.entries(playerRigs).forEach(([id, rig]) => { rig.root.visible = id === state.charId; });
  }
  syncCharacterSwitcherHUD();
  syncTeleportUI();
}

function readSavedGame() {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.player) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

function formatSaveTimestamp(ts) {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (_) {
    return 'just now';
  }
}

function updateSaveStatusUI(savedObj = null) {
  const line = document.getElementById('saveStatusLine');
  const data = savedObj || readSavedGame();
  if (!line) return;
  if (!data) {
    line.textContent = 'No save file yet. Autosaves every 20s and after milestones.';
    return;
  }
  const doneCount = data.quests && data.quests.state
    ? Object.values(data.quests.state).filter((q) => q.status === 'completed').length
    : 0;
  const cr = data.quests ? (data.quests.credits || 0) : 0;
  const totalQ = Object.keys(QUEST_DEFS).length;
  line.textContent = `Saved ${formatSaveTimestamp(data.savedAt)} · ${data.locationName || 'Hit Avenue'} · ${cr} CR · ${doneCount}/${totalQ} Quests`;
}

function saveGameProgress(manual = false) {
  if (!state.started || state.dead) return false;
  const nearSt = getNearestStation(state.activeInterior ? state.activeInterior.returnZ : state.player.pos.z);
  const locationName = state.activeInterior ? state.activeInterior.name : nearSt.name;
  const payload = {
    version: 1,
    savedAt: Date.now(),
    locationName,
    hp: state.hp,
    energy: state.energy,
    passValidated: state.passValidated,
    charId: state.charId,
    cameraMode: state.cameraMode,
    outfits: state.outfits,
    unlockedChars: [...state.unlockedChars],
    unlockedItems: [...state.unlockedItems],
    claimedRewards: [...state.claimedRewards],
    foundEggs: [...state.foundEggs],
    teleportTokens: state.teleportTokens,
    activeInterior: state.activeInterior,
    jail: { ...state.jail },
    player: {
      pos: { ...state.player.pos },
      yaw: state.player.yaw,
      aboardTrain: state.player.aboardTrain,
      seated: state.player.seated,
      seatLocalX: state.player.seatLocalX,
      seatLocalZ: state.player.seatLocalZ,
      seatSide: state.player.seatSide
    },
    train: {
      z: train.z,
      doorsOpen: train.doorsOpen,
      headlightsOn: train.headlightsOn,
      routeDir: train.routeDir
    },
    quests: quests.exportState()
  };

  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    saveGearVault();
    lastAutoSaveAt = performance.now();
    updateSaveStatusUI(payload);
    if (manual) {
      audio.playValidatorBeep();
      const s = quests.getTrackerSummary();
      announcePA(`Progress saved at ${locationName} (${s.credits} CR · ${s.completedCount}/${s.totalCount} quests).`);
    }
    return true;
  } catch (_) {
    if (manual) announcePA('Could not save progress — browser storage unavailable.');
    return false;
  }
}

function applySavedGame(data) {
  if (!data) return;
  if (typeof data.hp === 'number') state.hp = clamp(data.hp, 15, 500);
  if (typeof data.energy === 'number') state.energy = clamp(data.energy, 10, 200);
  state.exhausted = false;
  state.passValidated = Boolean(data.passValidated);
  const passPill = document.getElementById('passPill');
  passPill.classList.toggle('is-valid', state.passValidated);
  document.getElementById('passStatusText').textContent = state.passValidated ? 'PASS OK' : 'PASS';

  if (Array.isArray(data.unlockedChars)) {
    data.unlockedChars.forEach((cid) => {
      if (PLAYER_PROFILES[cid]) state.unlockedChars.add(cid);
    });
  }
  if (Array.isArray(data.unlockedItems)) {
    data.unlockedItems.forEach((iid) => state.unlockedItems.add(iid));
  }
  if (Array.isArray(data.claimedRewards)) {
    data.claimedRewards.forEach((rid) => state.claimedRewards.add(rid));
    if (state.claimedRewards.has('island-chest-1000')) world.setIslandChestOpen(true);
    if (state.claimedRewards.has('island-parkour-500')) world.setParkourBeaconLit(true);
  }
  if (Array.isArray(data.foundEggs)) {
    data.foundEggs.forEach((eid) => state.foundEggs.add(eid));
  }
  if (typeof data.teleportTokens === 'number') {
    state.teleportTokens = Math.max(0, Math.floor(data.teleportTokens));
  }
  syncTeleportUI();

  if (data.charId && playerRigs[data.charId]) {
    state.unlockedChars.add(data.charId);
    state.charId = data.charId;
    Object.entries(playerRigs).forEach(([id, rig]) => { rig.root.visible = id === state.charId; });
    syncCharacterSwitcherHUD();
  }

  if (data.outfits && typeof data.outfits === 'object') {
    Object.keys(PLAYER_PROFILES).forEach((cid) => {
      if (data.outfits[cid] && Object.keys(data.outfits[cid]).length > 0) {
        state.outfits[cid] = { ...data.outfits[cid] };
        if (state.outfits[cid].backGear === 'metal-wings') state.outfits[cid].backGear = 'none';
        if (playerRigs[cid]) playerRigs[cid].applyOutfit(state.outfits[cid]);
      }
    });
  }

  if (data.train) {
    train.z = clamp(Number(data.train.z) || 0, WORLD_Z_MIN + 18, WORLD_Z_MAX - 18);
    train.velocity = 0;
    train.autoTargetStation = null;
    train.manualDrive = false;
    train.group.position.z = train.z;
    train.routeDir = data.train.routeDir === -1 ? -1 : 1;
    train.doorsOpen = data.train.doorsOpen !== false;
    train.doorProgress = train.doorsOpen ? 1 : 0;
    if (typeof data.train.headlightsOn === 'boolean' && train.headlightsOn !== data.train.headlightsOn) {
      train.toggleHeadlights();
    }
    train.headsign.update(getNearestStation(train.z).name);
  }

  state.activeInterior = data.activeInterior && world.interiors[data.activeInterior.interiorId]
    ? { ...data.activeInterior }
    : null;
  world.setActiveInteriorRoom(state.activeInterior ? state.activeInterior.interiorId : null);
  if (state.activeInterior) {
    const r = world.interiors[state.activeInterior.interiorId];
    if (r && r.setSignTitle && (!state.activeInterior.entryInteriorId || state.activeInterior.interiorId === state.activeInterior.entryInteriorId)) {
      r.setSignTitle(state.activeInterior.buildingName || state.activeInterior.name);
    }
  }

  if (data.jail) {
    state.jail = {
      imprisoned: Boolean(data.jail.imprisoned),
      hasShiv: Boolean(data.jail.hasShiv),
      ventOpen: Boolean(data.jail.ventOpen),
      overrideFlipped: Boolean(data.jail.overrideFlipped)
    };
    const jail = world.interiors.jail;
    jail.shivMesh.visible = !state.jail.hasShiv;
    jail.ventMesh.visible = !state.jail.ventOpen;
    jail.ventCollider.active = !state.jail.ventOpen;
    jail.cellGateCollider.active = !state.jail.overrideFlipped;
    jail.cellGateNode.position.x = state.jail.overrideFlipped ? -8.3 : -6.7;
    const col = state.jail.overrideFlipped ? [0.2, 0.84, 0.51] : [0.93, 0.27, 0.27];
    jail.overrideMat.color = [...col];
    jail.overrideMat.emissive = [...col];
    jail.sallyportDoorMat.color = [...col];
    jail.sallyportDoorMat.emissive = [...col];
  }

  if (data.player && data.player.pos) {
    state.player.pos.x = Number(data.player.pos.x) || 3.4;
    state.player.pos.y = Number(data.player.pos.y) || PLATFORM_Y;
    state.player.pos.z = Number(data.player.pos.z) || -10;
    state.player.yaw = Number(data.player.yaw) || 0;
    state.player.aboardTrain = Boolean(data.player.aboardTrain) && !state.activeInterior;
    state.player.seated = Boolean(data.player.seated) && state.player.aboardTrain;
    state.player.seatLocalX = Number(data.player.seatLocalX) || 0;
    state.player.seatLocalZ = Number(data.player.seatLocalZ) || 0;
    state.player.seatSide = data.player.seatSide === -1 ? -1 : 1;
    state.cam.yaw = state.player.yaw;
  }

  if (data.quests) quests.importState(data.quests);
  if (data.cameraMode && CAM_MODES.includes(data.cameraMode)) setCameraMode(data.cameraMode, true);

  updateHealthUI();
  updateEnergyUI();
  updateQuestTrackerUI();
  updateDriveButtonUI();
  updateSaveStatusUI(data);
  snapCameraNow();
}

function clearSavedGame() {
  try { localStorage.removeItem(SAVE_STORAGE_KEY); } catch (_) { }
}

const quests = new QuestManager(world.questProps, (msg) => {
  audio.playDoorChime(true);
  announcePA(msg);
  updateQuestTrackerUI();
  if (state.started) saveGameProgress(false);
});

/* ============================================================================
   HEALTH, HAZARDS & CORRIDOR INCIDENT OVERLAY ("OFF THE LINE")
   ============================================================================ */
function clearHeldKeys() {
  Object.keys(state.keys).forEach((k) => { state.keys[k] = false; });
  state.drag.active = false;
}

function flashDamageVignette() {
  const el = document.getElementById('damageFlash');
  if (!el) return;
  el.classList.add('is-active');
  setTimeout(() => el.classList.remove('is-active'), 260);
}

function updateHealthUI() {
  const fill = document.getElementById('hpBarFill');
  const label = document.getElementById('hpLabel');
  const val = clamp(Math.round(state.hp), 0, 500);
  const pct = clamp(val, 0, 100);
  const over = val > 100;
  fill.style.width = `${pct}%`;
  fill.classList.toggle('is-low', val <= 35);
  fill.classList.toggle('is-overcharged', over);
  label.textContent = over ? `HP ${val} / 100` : `HP ${val}`;
}

function updateEnergyUI() {
  const fill = document.getElementById('energyBarFill');
  const label = document.getElementById('energyLabel');
  if (!fill || !label) return;
  const val = clamp(Math.round(state.energy), 0, 200);
  const pct = clamp(val, 0, 100);
  const over = val > 100;
  fill.style.width = `${pct}%`;
  fill.classList.toggle('is-exhausted', state.exhausted);
  fill.classList.toggle('is-low', !state.exhausted && val <= 28);
  fill.classList.toggle('is-resting', state.player.seated && val < 100);
  fill.classList.toggle('is-overcharged', over);
  label.textContent = state.exhausted
    ? `EXHAUSTED ${val}%`
    : (over ? `OVERCHARGED ${val}` : (state.player.seated && val < 100 ? `RESTING +NRG ${val}%` : `ENERGY ${val}`));
}

function triggerGameOver(reason) {
  if (state.dead) return;
  clearHeldKeys();
  state.dead = true;
  state.hp = 0;
  updateHealthUI();
  closeDialogue();
  audio.playHorn();
  const nearSt = getNearestStation(state.activeInterior ? state.activeInterior.returnZ : state.player.pos.z);
  const zMark = Math.round(state.activeInterior ? state.activeInterior.returnZ : state.player.pos.z);
  const stampEl = document.getElementById('goStationStamp');
  if (stampEl) stampEl.textContent = `SECTOR: ${nearSt.name.toUpperCase()} · ${zMark}m`;
  document.getElementById('gameOverReason').textContent = reason;
  document.getElementById('gameOverOverlay').hidden = false;
}

function applyDamage(amount, reason) {
  if (state.dead || state.hitCooldown > 0) return;
  // Guarding during a brawl cuts incoming damage cleanly!
  if (state.encounter.mode === 'fight' && state.encounter.blockTimer > 0) {
    if (state.encounter.isCivilian) {
      amount = Math.max(3, Math.round(amount * 0.25));
      state.energy = Math.max(0, state.energy - 4);
      updateEnergyUI();
    } else {
      amount = Math.max(3, Math.round(amount * 0.22));
    }
    audio.playPunch(true);
  }
  state.hp = Math.max(0, state.hp - amount);
  state.hitCooldown = state.encounter.mode === 'fight' ? (state.encounter.isCivilian ? 0.42 : 0.45) : 0.9;
  updateHealthUI();
  flashDamageVignette();
  if (state.encounter.mode !== 'fight') audio.playRailClack(1.0);
  if (state.hp <= 0) {
    if ((state.encounter.mode === 'fight' || state.encounter.mode === 'chase') && !state.encounter.isCivilian) {
      sendToCountyJail(state.encounter.inspector);
    } else {
      const fighter = state.encounter.inspector;
      if (fighter && state.encounter.isCivilian) {
        fighter.brawlState = null;
        if (fighter.homeX !== undefined && fighter.homeZ !== undefined) {
          fighter.x = fighter.homeX;
          fighter.z = fighter.homeZ;
        }
        fighter.rig.root.setPos(fighter.x, fighter.y || 0, fighter.z).setRot(0, fighter.baseYaw || 0, 0);
      }
      closeEncounterUI();
      triggerGameOver(reason);
    }
  } else if (state.encounter.mode !== 'fight') {
    announcePA(`Impact! -${amount} HP (${Math.round(state.hp)} HP remaining)`);
  }
}

/* ============================================================================
   TRAIN INSPECTOR ENFORCEMENT (RUN / FIGHT / ARREST -> COUNTY JAIL)
   ============================================================================ */
function closeEncounterUI() {
  document.getElementById('inspectorModal').hidden = true;
  document.getElementById('encounterBanner').hidden = true;
  state.encounter.mode = 'none';
  state.encounter.inspector = null;
  state.encounter.isCivilian = false;
  state.encounter.isThug = false;
}

function sendToCountyJail(inspector = null) {
  if (inspector) {
    inspector.state = 'patrol';
    inspector.x = inspector.homeX;
    inspector.z = inspector.homeZ;
    inspector.hp = inspector.maxHp;
  }
  closeEncounterUI();
  clearHeldKeys();
  endPickupBasketball(true);

  const jail = world.interiors.jail;
  state.dead = false;
  state.hp = 100;
  state.energy = 100;
  state.exhausted = false;
  state.player.aboardTrain = false;
  state.player.seated = false;
  train.manualDrive = false;
  updateDriveButtonUI();
  updateHealthUI();
  updateEnergyUI();

  // Reset jail cell locks & escape props
  state.jail.imprisoned = true;
  state.jail.hasShiv = false;
  state.jail.ventOpen = false;
  state.jail.overrideFlipped = false;
  jail.shivMesh.visible = true;
  jail.ventMesh.visible = true;
  jail.ventCollider.active = true;
  jail.cellGateCollider.active = true;
  jail.cellGateNode.position.x = -6.7;
  jail.overrideMat.color = [0.93, 0.27, 0.27];
  jail.overrideMat.emissive = [0.93, 0.27, 0.27];
  jail.sallyportDoorMat.color = [0.93, 0.27, 0.27];
  jail.sallyportDoorMat.emissive = [0.93, 0.27, 0.27];

  state.activeInterior = {
    interiorId: 'jail',
    name: 'Nowhere County Jail',
    buildingName: 'Nowhere County Jail',
    returnX: jail.returnX,
    returnZ: jail.returnZ,
    returnYaw: -Math.PI * 0.5
  };
  world.setActiveInteriorRoom('jail');
  state.player.pos.x = jail.spawn.x;
  state.player.pos.y = jail.spawn.y;
  state.player.pos.z = jail.spawn.z;
  state.player.velY = 0;
  state.cam.yaw = 0;
  state.cam.pitch = 0.08;
  setCameraMode('third', true);
  audio.playMetalClank();
  quests.onArrestedInJail();
  updateQuestTrackerUI();
  snapCameraNow();
  announcePA('ARRESTED — Locked in Cell A of Nowhere County Jail! Search your bunk (E) or talk to Vinnie to escape.');
}

function openInspectorConfrontation(insp) {
  if (!insp || state.encounter.mode !== 'none') return;
  clearHeldKeys();
  if (state.dialogueOpen) closeDialogue();
  document.getElementById('interactPrompt').hidden = true;
  state.activeAction = null;
  state.encounter.mode = 'prompt';
  state.encounter.inspector = insp;
  audio.playWhistle();
  document.getElementById('inspModalTitle').textContent = insp.name;
  document.getElementById('inspModalText').textContent = `Hold it right there! Show a validated Nowhere Line ticket before boarding Car 2066A. You have no stamp on file — run, fight, or step back to validate.`;
  document.getElementById('inspectorModal').hidden = false;
}

function startInspectorChase() {
  const insp = state.encounter.inspector;
  if (!insp) return;
  document.getElementById('inspectorModal').hidden = true;
  state.encounter.mode = 'chase';
  state.encounter.chaseWhistleTimer = 0.2;
  insp.state = 'chasing';
  const banner = document.getElementById('encounterBanner');
  document.getElementById('encBadge').textContent = `PURSUIT · ${insp.name.toUpperCase()}`;
  document.getElementById('encHpWrap').hidden = true;
  document.getElementById('encControls').textContent = 'HOLD SHIFT TO SPRINT AWAY (> 28m TO ESCAPE) · CLICK TO FIGHT';
  banner.hidden = false;
  audio.playWhistle();
  announcePA(`Running from ${insp.name}! Hold Shift to sprint away and break line of sight!`);
}

function startInspectorFight() {
  const insp = state.encounter.inspector;
  if (!insp) return;
  document.getElementById('inspectorModal').hidden = true;
  state.encounter.mode = 'fight';
  state.encounter.isCivilian = false;
  state.encounter.punchCooldown = 0;
  state.encounter.blockTimer = 0;
  insp.state = 'fighting';
  insp.hp = insp.maxHp;
  insp.attackCooldown = 0.85;
  const banner = document.getElementById('encounterBanner');
  document.getElementById('encBadge').textContent = `BRAWL · ${insp.name.toUpperCase()}`;
  document.getElementById('encStatus').textContent = 'LOSE = COUNTY JAIL';
  document.getElementById('encHpWrap').hidden = false;
  document.getElementById('encHpFill').style.width = '100%';
  document.getElementById('encHpLabel').textContent = `${insp.name.toUpperCase()} HP 100`;
  document.getElementById('encControls').textContent = 'CLICK / J / E: PUNCH   ·   SPACE / K: BLOCK   ·   SHIFT: SPRINT AWAY';
  banner.hidden = false;
  announcePA(`Fighting ${insp.name}! Click or press J to punch, Space/K to block!`);
}

function startCivilianBrawl(npc) {
  if (!npc || npc.onTrain || npc.brawlState === 'knockedOut' || state.encounter.mode !== 'none' || state.activeInterior || state.hoops.active) return;
  const isThug = Boolean(npc.isThug);
  const fighterName = npc.name || 'Neighborhood Local';
  if (npc.homeX === undefined) npc.homeX = npc.x;
  if (npc.homeZ === undefined) npc.homeZ = npc.z;
  npc.brawlState = 'fighting';
  npc.maxHp = isThug ? 220 : 175;
  npc.hp = npc.maxHp;
  npc.attackCooldown = isThug ? 0.65 : 0.72;
  npc.whiffWindow = 0;
  npc.comboStep = 0;
  state.encounter.mode = 'fight';
  state.encounter.isCivilian = true;
  state.encounter.isThug = isThug;
  state.encounter.inspector = npc;
  state.encounter.punchCooldown = 0;
  state.encounter.blockTimer = 0;
  const banner = document.getElementById('encounterBanner');
  document.getElementById('encBadge').textContent = isThug
    ? `THUG AMBUSH · ${fighterName.toUpperCase()}`
    : `STREET BRAWL · ${fighterName.toUpperCase()}`;
  document.getElementById('encStatus').textContent = isThug
    ? 'NO ESCAPE · UNAVOIDABLE FIGHT · LOSE = KNOCKED OUT'
    : 'BRUTAL BRAWLER · BLOCKS & COUNTERS · LOSE = KNOCKED OUT';
  document.getElementById('encHpWrap').hidden = false;
  document.getElementById('encHpFill').style.width = '100%';
  document.getElementById('encHpLabel').textContent = `${fighterName.toUpperCase()} HP ${npc.hp} / ${npc.maxHp}`;
  document.getElementById('encControls').textContent = isThug
    ? 'CLICK / J: PUNCH   ·   SPACE / K: BLOCK   ·   NO RUNNING FROM THUGS'
    : 'CLICK / J: PUNCH   ·   SPACE / K: BLOCK   ·   SHIFT: SPRINT AWAY (38m)';
  banner.hidden = false;
  if (isThug) audio.playWhistle();
  audio.playPunch(true);
  announcePA(isThug
    ? `THUG AMBUSH! ${fighterName}: "${npc.taunt || 'No running now — fight!'}"`
    : `STREET BRAWL! ${fighterName} squares up — watch their reflex counter-hooks!`);
}

function throwPlayerPunch() {
  if (state.encounter.punchCooldown > 0) return;
  if (state.energy < 6) {
    announcePA('Too exhausted to swing! Catch your breath.');
    return;
  }
  state.encounter.punchCooldown = 0.42;
  state.energy = Math.max(0, state.energy - 8);
  updateEnergyUI();

  // Punching Officer Briggs inside County Jail during an escape!
  if (state.activeInterior && state.activeInterior.interiorId === 'jail') {
    const g = crowd.jailGuard;
    if (g.stunTimer <= 0 && Math.hypot(state.player.pos.x - g.x, state.player.pos.z - g.z) < 2.8) {
      g.stunTimer = 14.0;
      audio.playPunch(false);
      announcePA('Knocked out Officer Briggs for 14 seconds! Hit the Guard Control Override Switch!');
    }
    return;
  }

  // Swinging J outdoors near a neighborhood civilian starts a Street Brawl!
  if (state.encounter.mode === 'none' && !state.activeInterior && !state.player.aboardTrain && !state.carRide.active && !state.boatRide.active && !state.hoops.active) {
    let closest = null, bestD = 3.4;
    for (const npc of crowd.npcs) {
      if (npc.onTrain || npc.brawlState === 'knockedOut') continue;
      const d = Math.hypot(state.player.pos.x - npc.x, state.player.pos.z - npc.z);
      if (d < bestD) { bestD = d; closest = npc; }
    }
    if (closest) {
      startCivilianBrawl(closest);
    } else {
      audio.playPunch(true);
      return;
    }
  }

  const insp = state.encounter.inspector;
  if (!insp) return;
  if (state.encounter.mode === 'chase') startInspectorFight();
  const isCiv = Boolean(state.encounter.isCivilian);
  const fName = insp.name || 'Neighborhood Local';
  const maxHp = insp.maxHp || 100;
  const d = Math.hypot(state.player.pos.x - insp.x, state.player.pos.z - insp.z);
  if (d < 3.1) {
    // Neighborhood brawlers reflex-block & counter-hook 22% of the time unless caught in their post-whiff window!
    if (isCiv && (insp.whiffWindow || 0) <= 0 && Math.random() < 0.22) {
      insp.hp = Math.max(1, insp.hp - 6);
      audio.playMetalClank();
      insp.rig.leftArm.pivot.rotation.x = -1.65;
      insp.rig.rightArm.pivot.rotation.x = -1.45;
      const pct = Math.round((insp.hp / maxHp) * 100);
      document.getElementById('encHpFill').style.width = `${pct}%`;
      document.getElementById('encHpLabel').textContent = `${fName.toUpperCase()} HP ${insp.hp} / ${maxHp}`;
      applyDamage(16, `Counter-hooked in a street brawl by ${fName}.`);
      if (!state.dead) announcePA(`${fName} blocked your punch and fired a counter-hook! (-16 HP)`);
      return;
    }

    const dmg = isCiv ? (20 + Math.floor(Math.random() * 7)) : (22 + Math.floor(Math.random() * 8));
    insp.hp = Math.max(0, insp.hp - dmg);
    audio.playPunch(false);
    // Knockback
    const nx = (insp.x - state.player.pos.x) / Math.max(d, 0.1);
    const nz = (insp.z - state.player.pos.z) / Math.max(d, 0.1);
    const kb = isCiv ? 0.42 : 0.55;
    insp.x += nx * kb;
    insp.z += nz * kb;
    const pct = Math.round((insp.hp / maxHp) * 100);
    document.getElementById('encHpFill').style.width = `${pct}%`;
    document.getElementById('encHpLabel').textContent = isCiv
      ? `${fName.toUpperCase()} HP ${insp.hp} / ${maxHp}`
      : `${fName.toUpperCase()} HP ${insp.hp}`;
    if (insp.hp <= 0) {
      if (isCiv) {
        const wasThug = Boolean(state.encounter.isThug || insp.isThug);
        const bounty = wasThug ? 250 : 150;
        insp.brawlState = 'knockedOut';
        insp.knockoutTimer = wasThug ? 90 : 45;
        closeEncounterUI();
        const koKey = `brawl-ko-${insp.id || fName}-${Math.round(insp.homeZ || insp.z || 0)}`;
        if (!state.claimedRewards.has(koKey)) {
          state.claimedRewards.add(koKey);
          quests.credits += bounty;
          updateQuestTrackerUI();
          saveGameProgress(false);
          audio.playSynthChord('dj');
          announcePA(`UNBELIEVABLE KNOCKOUT!! You defeated ${fName}! (+${bounty} CR)`);
        } else {
          announcePA(`KNOCKOUT! You beat ${fName} again in a street brawl!`);
        }
      } else {
        insp.state = 'knockedOut';
        insp.knockoutTimer = 35;
        closeEncounterUI();
        quests.onEvadeOrBeatInspector();
        updateQuestTrackerUI();
        announcePA(`Knocked out ${insp.name}! You can board Car 2066A now before backup arrives!`);
      }
    }
  } else {
    audio.playPunch(true);
  }
}

function checkInspectorBeforeBoarding() {
  if (state.activeInterior) return true;
  const nearSt = getNearestStation(state.player.pos.z);
  const insp = crowd.getInspectorAtStation(nearSt.id);
  if (!insp || insp.state === 'cleared' || insp.state === 'knockedOut') return true;
  if (Math.hypot(state.player.pos.x - insp.x, state.player.pos.z - insp.z) > 14) return true;

  if (state.passValidated) {
    insp.state = 'cleared';
    audio.playValidatorBeep();
    announcePA(`${insp.name}: "Validated ticket confirmed — all clear, enjoy the ride."`);
    return true;
  }
  openInspectorConfrontation(insp);
  return false;
}

/* ============================================================================
   TOWN BASKETBALL COURT — NBA 2K26-STYLE 3D PICKUP GAME (FIRST TO 7)
   - Spacebar-only shot timing with dynamic Green Window & Takeover meter
   - Accurate ballistic parabola, net swish drop, rim clanks & live rebounds
   - C for Crossover / Ankle-Breaker, Space on defense for Block / Contest
   ============================================================================ */
function evaluateHoopsShotSetup() {
  const c = world.basketballCourt;
  const px = state.player.pos.x;
  const pz = state.player.pos.z;
  const dx = px - c.northHoop.x;
  const dz = pz - c.northHoop.z;
  const dist = Math.hypot(dx, dz);

  // Matches the exact painted white 3-point arc on the court texture!
  const arcMetric = Math.hypot(dx / 6.05, dz / 9.15);
  let pts = 2;
  let shotType = '2PT MID';
  let baseWindow = 0.16;
  let fillSpeed = 1.08;

  if (dist < 2.85) {
    shotType = 'IN THE PAINT';
    baseWindow = 0.24;
    fillSpeed = 1.30;
  } else if (arcMetric >= 1.0) {
    pts = 3;
    if (dist > 11.4) {
      shotType = 'LIMITLESS 3PT';
      baseWindow = 0.085;
      fillSpeed = 1.18;
    } else {
      shotType = '3PT ARC';
      baseWindow = 0.13;
      fillSpeed = 1.10;
    }
  } else {
    shotType = 'MID-RANGE';
  }

  // Real-time 2K26 Defender Contest % based on Devon's closeout & angle to the rim
  const devon = crowd.namedMap['devon'];
  let contestPct = 0;
  if (devon) {
    const defDist = Math.hypot(px - devon.x, pz - devon.z);
    const toHoopX = (c.northHoop.x - px) / Math.max(0.01, dist);
    const toHoopZ = (c.northHoop.z - pz) / Math.max(0.01, dist);
    const toDefX = (devon.x - px) / Math.max(0.01, defDist);
    const toDefZ = (devon.z - pz) / Math.max(0.01, defDist);
    const inFront = clamp(toHoopX * toDefX + toHoopZ * toDefZ, 0, 1);
    if (defDist < 3.4) {
      const raw = (1 - defDist / 3.4) * (0.45 + 0.55 * inFront);
      contestPct = Math.round(clamp(raw * 100, 0, 96));
    }
    if (state.hoops.defenderStunTimer > 0) {
      contestPct = Math.round(contestPct * 0.25);
    }
  }

  // Takeover widens the green window cleanly; heavy contest tightens it
  const takeoverBonus = state.hoops.takeover >= 100 ? 0.045 : (state.hoops.takeover / 100) * 0.02;
  const contestPenalty = (contestPct / 100) * 0.065;
  const winWidth = clamp(baseWindow + takeoverBonus - contestPenalty, 0.055, 0.26);
  const center = 0.79;
  const greenStart = clamp(center - winWidth * 0.5, 0.62, 0.84);
  const greenEnd = clamp(greenStart + winWidth, greenStart + 0.055, 0.94);

  let coverageLabel = 'WIDE OPEN';
  if (contestPct >= 68) coverageLabel = `SMOTHERED (${contestPct}%)`;
  else if (contestPct >= 34) coverageLabel = `HEAVY CONTEST (${contestPct}%)`;
  else if (contestPct >= 14) coverageLabel = `LIGHT CONTEST (${contestPct}%)`;
  else if (contestPct >= 6) coverageLabel = `OPEN (${contestPct}%)`;

  return { dist, pts, shotType, contestPct, coverageLabel, greenStart, greenEnd, fillSpeed };
}

function showHoopsFeedback(grade, detail, tone = 'is-green') {
  const box = document.getElementById('hoopsFeedback');
  document.getElementById('hoopsFeedbackGrade').textContent = grade;
  document.getElementById('hoopsFeedbackDetail').textContent = detail;
  box.className = `hoops-feedback ${tone}`;
  box.hidden = false;
  state.hoops.feedbackTimer = 2.1;
}

function resetHoopsCheckBall(nextPossession) {
  const h = state.hoops;
  const c = world.basketballCourt;
  const devon = crowd.namedMap['devon'];
  h.possession = 'check';
  h.nextPossession = nextPossession;
  h.checkTimer = 0.78;
  h.charging = false;
  h.meter = 0;
  h.shotClock = 24;
  document.getElementById('shotMeterWrap').classList.remove('is-charging');
  document.getElementById('shotMeterFill').style.width = '0%';
  document.getElementById('shotMeterNeedle').style.left = '0%';

  if (nextPossession === 'player') {
    state.player.pos.x = c.centerX;
    state.player.pos.y = 0.22;
    state.player.pos.z = c.centerZ + 1.8;
    state.player.yaw = 0;
    state.cam.yaw = 0;
    state.cam.pitch = 0.16;
    if (devon) {
      devon.x = c.centerX;
      devon.z = c.centerZ + 5.8;
      devon.rig.root.setPos(devon.x, 0.22, devon.z).setRot(0, Math.PI, 0);
    }
  } else {
    state.player.pos.x = c.centerX;
    state.player.pos.y = 0.22;
    state.player.pos.z = c.centerZ - 4.8;
    state.player.yaw = 0;
    state.cam.yaw = Math.PI;
    state.cam.pitch = 0.16;
    if (devon) {
      devon.x = c.centerX;
      devon.z = c.centerZ - 0.6;
      devon.rig.root.setPos(devon.x, 0.22, devon.z).setRot(0, Math.PI, 0);
    }
  }
}

function startPickupBasketball() {
  if (state.hoops.active) return;
  closeDialogue();
  document.getElementById('interactPrompt').hidden = true;
  state.activeAction = null;

  const c = world.basketballCourt;
  const h = state.hoops;
  h.active = true;
  h.playerScore = 0;
  h.npcScore = 0;
  h.possession = 'player';
  h.charging = false;
  h.meter = 0;
  h.takeover = 0;
  h.streak = 0;
  h.shotClock = 24;
  h.dribbleHand = 1;
  h.crossoverTimer = 0;
  h.crossoverCooldown = 0;
  h.defenderStunTimer = 0;
  h.blockJumpTimer = 0;
  h.followThroughTimer = 0;
  h.reachTimer = 0;
  h.npcFollowTimer = 0;
  h.npcJumpY = 0;
  h.velX = 0;
  h.velZ = 0;
  h.feedbackTimer = 0;
  h.greenFlashTimer = 0;
  h.npcShotTimer = 2.8;
  state.player.pos.x = c.centerX;
  state.player.pos.y = 0.22;
  state.player.pos.z = c.centerZ + 1.2;
  state.player.velY = 0;
  state.player.onGround = true;
  state.player.yaw = 0;
  state.cam.yaw = 0;
  state.cam.pitch = 0.16;
  state.cam.dist = 5.6;

  const devon = crowd.namedMap['devon'];
  if (devon) {
    devon.x = c.centerX;
    devon.z = c.centerZ + 5.6;
    devon.rig.root.setPos(devon.x, 0.22, devon.z).setRot(0, Math.PI, 0);
  }

  document.getElementById('hoopsPlayerScore').textContent = '0';
  document.getElementById('hoopsNpcScore').textContent = '0';
  document.getElementById('hoopsTakeoverFill').style.width = '0%';
  document.getElementById('hoopsHud').classList.remove('is-takeover', 'is-green-flash');
  document.getElementById('hoopsFeedback').hidden = true;
  document.getElementById('shotMeterWrap').classList.remove('is-charging');
  document.getElementById('shotMeterFill').style.width = '0%';
  document.getElementById('shotMeterNeedle').style.left = '0%';
  document.getElementById('hoopsCallout').textContent = 'YOUR BALL — DRIVE NORTH · HOLD SPACE TO SHOOT';
  document.getElementById('hoopsHud').hidden = false;
  snapCameraNow();

  audio.setMusicTrack('hoops');
  audio.playWhistle();
  announcePA('Nowhere Park 2K Pickup Tip-Off! Hold SPACE to shoot, C for Crossover, Shift for Turbo, E to steal!');
}

function endPickupBasketball(silent = false) {
  if (!state.hoops.active) return;
  state.hoops.active = false;
  state.hoops.charging = false;
  state.hoops.possession = 'loose';
  document.getElementById('hoopsHud').hidden = true;
  document.getElementById('hoopsFeedback').hidden = true;
  const c = world.basketballCourt;
  state.hoops.ballPos = { x: c.centerX, y: 0.38, z: c.centerZ };
  c.ballMesh.setPos(c.centerX, 0.38, c.centerZ);
  // Return Devon & Tasha to court spots
  const devon = crowd.namedMap['devon'];
  if (devon) { devon.x = 49.0; devon.z = 1373.5; devon.rig.root.setPos(devon.x, 0.22, devon.z); }
  const tasha = crowd.courtDefender;
  if (tasha) { tasha.x = 45.5; tasha.z = 1364.5; tasha.rig.root.setPos(tasha.x, 0.22, tasha.z); }
  if (!silent) announcePA('Left Nowhere Park Basketball Court.');
}

function triggerCrossoverMove() {
  const h = state.hoops;
  if (!h.active || h.possession !== 'player' || h.charging || h.crossoverCooldown > 0) return;
  h.dribbleHand *= -1;
  h.crossoverTimer = 0.28;
  h.crossoverCooldown = 0.65;

  // Quick lateral burst perpendicular to camera facing!
  const rightX = -Math.cos(state.cam.yaw) * h.dribbleHand;
  const rightZ = Math.sin(state.cam.yaw) * h.dribbleHand;
  const fwdX = Math.sin(state.cam.yaw);
  const fwdZ = Math.cos(state.cam.yaw);
  h.crossoverVelX = rightX * 8.2 + fwdX * 2.2;
  h.crossoverVelZ = rightZ * 8.2 + fwdZ * 2.2;

  audio.playShoeSqueak();
  audio.playBallBounce(1.15);
  state.energy = Math.max(0, state.energy - 8);
  updateEnergyUI();

  // If Devon is guarding tightly, crossing him breaks his ankles for separation!
  const devon = crowd.namedMap['devon'];
  if (devon && Math.hypot(state.player.pos.x - devon.x, state.player.pos.z - devon.z) < 2.8) {
    h.defenderStunTimer = 0.68;
    showHoopsFeedback('ANKLE BREAKER', 'SPACE CREATED — PULL UP WITH SPACE!', 'is-green');
  } else {
    document.getElementById('hoopsCallout').textContent = 'SHARP CROSSOVER — ATTACK OR PULL UP (SPACE)!';
  }
}

function startBasketballShot() {
  const h = state.hoops;
  if (!h.active || h.possession !== 'player' || h.charging) return;
  const setup = evaluateHoopsShotSetup();
  h.charging = true;
  h.meter = 0.02;
  h.greenStart = setup.greenStart;
  h.greenEnd = setup.greenEnd;
  h.shotType = setup.shotType;
  h.contestPct = setup.contestPct;
  h.fillSpeed = setup.fillSpeed;

  const sweetEl = document.getElementById('shotSweetSpot');
  sweetEl.style.left = `${(h.greenStart * 100).toFixed(1)}%`;
  sweetEl.style.width = `${((h.greenEnd - h.greenStart) * 100).toFixed(1)}%`;
  document.getElementById('shotMeterWrap').classList.add('is-charging');
  document.getElementById('shotMeterLabel').textContent = `${setup.shotType} · RELEASE SPACE IN GREEN!`;
}

function releaseBasketballShot(autoLate = false) {
  const h = state.hoops;
  if (!h.active || !h.charging || h.possession !== 'player') return;
  h.charging = false;
  document.getElementById('shotMeterWrap').classList.remove('is-charging');

  const c = world.basketballCourt;
  const setup = evaluateHoopsShotSetup();
  const m = autoLate ? 1.0 : h.meter;
  const greenCenter = (h.greenStart + h.greenEnd) * 0.5;
  const inGreen = !autoLate && m >= h.greenStart && m <= h.greenEnd;
  const delta = m - greenCenter;

  let timingGrade = 'EXCELLENT';
  let feedbackTone = 'is-green';
  let baseMakeProb = 0.99;

  if (inGreen) {
    timingGrade = 'EXCELLENT';
    feedbackTone = 'is-green';
    baseMakeProb = setup.contestPct >= 72 ? 0.62 : (setup.contestPct >= 45 ? 0.86 : 0.995);
  } else if (Math.abs(delta) <= (h.greenEnd - h.greenStart) * 0.95) {
    timingGrade = delta < 0 ? 'SLIGHTLY EARLY' : 'SLIGHTLY LATE';
    feedbackTone = 'is-warn';
    baseMakeProb = clamp(0.62 - setup.contestPct * 0.0055, 0.14, 0.66);
  } else if (autoLate || m > 0.96) {
    timingGrade = 'VERY LATE';
    feedbackTone = 'is-bad';
    baseMakeProb = 0.06;
  } else {
    timingGrade = delta < 0 ? 'EARLY' : 'LATE';
    feedbackTone = 'is-bad';
    baseMakeProb = clamp(0.22 - setup.contestPct * 0.003, 0.05, 0.24);
  }

  if (h.takeover >= 100) baseMakeProb = clamp(baseMakeProb + 0.14, 0, 1);
  const willMake = Math.random() < baseMakeProb;

  // Launch accurate ballistic parabola from elevated jump-shot release hands!
  const startPos = {
    x: state.player.pos.x + Math.sin(state.player.yaw) * 0.32,
    y: state.player.pos.y + 2.08,
    z: state.player.pos.z + Math.cos(state.player.yaw) * 0.32
  };
  const missSign = Math.random() > 0.5 ? 1 : -1;
  const targetPos = {
    x: c.northHoop.x + (willMake ? 0 : missSign * (0.28 + Math.random() * 0.14)),
    y: c.northHoop.y + (willMake ? 0.06 : 0.04),
    z: c.northHoop.z + (willMake ? 0 : (delta < 0 ? -0.26 : 0.24))
  };

  h.possession = 'flight';
  h.shooter = 'player';
  h.pendingPts = setup.pts;
  h.willMake = willMake;
  h.wasGreen = inGreen;
  h.flightTime = 0;
  h.flightDur = clamp(0.54 + setup.dist * 0.048, 0.55, 1.18);
  h.arcHeight = clamp(1.35 + setup.dist * 0.19, 1.4, 3.65);
  h.flightStart = startPos;
  h.flightTarget = targetPos;
  h.shotClock = 24;
  h.followThroughTimer = 0.56;

  // Release feedback & 2K26 green flash!
  showHoopsFeedback(timingGrade, `${setup.coverageLabel} · ${setup.shotType}`, feedbackTone);
  if (inGreen) {
    audio.playGreenRelease();
    h.greenFlashTimer = 0.72;
    document.getElementById('hoopsHud').classList.add('is-green-flash');
    document.getElementById('hoopsCallout').textContent = setup.pts === 3
      ? 'GREEN RELEASE — FROM DOWNTOWN!'
      : (setup.shotType === 'IN THE PAINT' ? 'GREEN FINISH AT THE CUP!' : 'GREEN RELEASE — PURE MID-RANGE!');
  } else {
    document.getElementById('hoopsCallout').textContent = `${timingGrade} · ${setup.coverageLabel}`;
  }
  document.getElementById('shotMeterFill').style.width = '0%';
  document.getElementById('shotMeterNeedle').style.left = '0%';
  document.getElementById('shotMeterLabel').textContent = 'BALL IN FLIGHT...';
}

function tryBlockJump() {
  const h = state.hoops;
  if (!h.active || h.possession !== 'npc' || !state.player.onGround) return;
  state.player.velY = 6.2;
  state.player.onGround = false;
  h.blockJumpTimer = 0.62;
  audio.playShoeSqueak();
  document.getElementById('hoopsCallout').textContent = 'CONTESTING AT THE RIM!';
}

function tryStealBasketball() {
  const h = state.hoops;
  if (!h.active || h.possession !== 'npc' || h.stealCooldown > 0) return;
  h.stealCooldown = 0.85;
  h.reachTimer = 0.34;
  const devon = crowd.namedMap['devon'];
  if (!devon) return;
  const d = Math.hypot(state.player.pos.x - devon.x, state.player.pos.z - devon.z);
  if (d < 2.55) {
    if (Math.random() < 0.66) {
      h.possession = 'player';
      h.shotClock = 24;
      h.takeover = Math.min(100, h.takeover + 18);
      audio.playBallBounce(1.2);
      showHoopsFeedback('ON-BALL STRIP!', 'LOCKDOWN DEFENSE · YOUR BALL', 'is-green');
      document.getElementById('hoopsCallout').textContent = 'CLEAN STEAL! PUSH IN TRANSITION — HOLD SPACE TO SHOOT!';
    } else {
      showHoopsFeedback('REACH-IN MISS', 'STAY SQUARE IN FRONT OF DEVON', 'is-warn');
      document.getElementById('hoopsCallout').textContent = 'POKE MISSED — STAY SQUARE & PRESS SPACE TO CONTEST!';
    }
  }
}

function respawnPlayer(resetToStart = false) {
  clearHeldKeys();
  const refZ = state.activeInterior ? state.activeInterior.returnZ : state.player.pos.z;
  state.dead = false;
  state.hp = 100;
  state.energy = 100;
  state.exhausted = false;
  state.hitCooldown = 1.2;
  state.activeInterior = null;
  state.player.aboardTrain = false;
  state.player.seated = false;
  state.player.velY = 0;
  state.player.onGround = true;
  train.manualDrive = false;
  updateDriveButtonUI();
  updateHealthUI();
  updateEnergyUI();
  document.getElementById('gameOverOverlay').hidden = true;

  const targetSt = resetToStart ? STATION_SPECS[0] : getNearestStation(refZ);
  state.player.pos.x = targetSt.openEast ? 3.8 : targetSt.canopySide * -3.6;
  state.player.pos.y = PLATFORM_Y;
  state.player.pos.z = targetSt.z - 8;
  if (resetToStart) {
    train.z = 0;
    train.velocity = 0;
    train.autoTargetStation = null;
    train.group.position.z = 0;
    train.setDoors(true, audio);
  }
  setCameraMode('third', true);
  snapCameraNow();
  announcePA(`Emergency transfer complete — back on the ${targetSt.name} platform.`);
}

/* ============================================================================
   REALISTIC 3D PHYSICS: JUMPABLE OBSTACLES, PLATFORM CURBS & SOLID COLLISIONS!
   ============================================================================ */
function getSurfaceHeight(x, z, curY, currentlyAboard) {
  // Inside a furnished 3D building interior!
  if (state.activeInterior) return 0.08;

  let h = 0.08;

  // Inside NJ Transit 2066A floor OR standing ON TOP of the 2066A roof!
  if (currentlyAboard || (train.isPointInside(x, z) && train.doorProgress > 0.35 && curY < 2.5)) {
    h = Math.max(h, PLATFORM_Y);
  }
  if (!currentlyAboard && Math.abs(x) < 1.38 && Math.abs(z - train.z) < 12.8 && curY >= 3.35) {
    h = Math.max(h, 3.68);
  }

  // Retractable boarding bridge across open doorway-to-platform gap
  const dz = z - train.z;
  const nearDoor = Math.abs(dz - 5.4) < 1.65 || Math.abs(dz + 5.4) < 1.65;
  if (train.doorProgress > 0.35 && nearDoor && Math.abs(x) <= 2.1 && curY >= PLATFORM_Y - 0.35) {
    h = Math.max(h, PLATFORM_Y);
  }

  // Universal Smooth Walkable Ramps for ALL Stations with openEast or openWest (Hit Ave, Amber, Dream Alley, Harbor, Downtown, Midtown, Pinecrest, Mountain Terrain, Northstar, Aurora!)
  for (const st of STATION_SPECS) {
    if (Math.abs(z - st.z) > 13.5) continue;
    if (st.openEast && x >= 6.8 && x <= 10.8) {
      const targetBase = (st.id === 'harbor-pier' || st.id === 'aurora-terminus') ? 0.42 : 0.16;
      h = Math.max(h, lerp(PLATFORM_Y, targetBase, clamp((x - 6.8) / 4.0, 0, 1)));
    }
    if (st.openWest && x <= -6.8 && x >= -10.8) {
      h = Math.max(h, lerp(PLATFORM_Y, 0.16, clamp((-6.8 - x) / 4.0, 0, 1)));
    }
  }

  // Off-Station East & West Landmarks (Hit Ave Orchard, Amber Gazebo, Dream Alley Capybara Zoo, Pinecrest Cabin & Store, Mountain Ski Lodge & Observatory, Aurora Boathouse!)
  const inHitOrchard = x >= 6.8 && x <= 42 && z >= -24 && z <= 24;
  const inAmberCourtyard = x >= 6.8 && x <= 40 && z >= 338 && z <= 386;
  const inCapybaraZoo = x >= 6.8 && x <= 44.5 && z >= 694 && z <= 746;
  const inPinecrestLookout = x >= 6.8 && x <= 42 && z >= 2138 && z <= 2186;
  const inPinecrestWest = x <= -6.8 && x >= -34 && z >= 2124 && z <= 2196;
  const inMountainPlazas = Math.abs(x) >= 6.8 && Math.abs(x) <= 34 && z >= 2484 && z <= 2558;
  const inAuroraWest = x <= -6.8 && x >= -34 && z >= 4160 && z <= 4240;
  if (inHitOrchard || inAmberCourtyard || inCapybaraZoo || inPinecrestLookout || inPinecrestWest || inMountainPlazas || inAuroraWest) {
    const baseY = (inAmberCourtyard && Math.hypot(x - 25, z - 360) < 4.1) ? 0.42 : 0.16;
    h = Math.max(h, baseY);
  }

  // Harbor Pier wooden boardwalk + Timber Lighthouse Footbridge + Lighthouse Breakwater Deck!
  const onHarborMainPier = x >= 6.8 && x <= 30.2 && z >= 1065 && z <= 1095;
  const onLighthouseBridgeS = x >= 22.6 && x <= 27.8 && z >= 1052.4 && z <= 1066.5;
  const onLighthouseBridgeE = x >= 24.5 && x <= 45.4 && z >= 1052.2 && z <= 1057.8;
  const onLighthouseRock = Math.hypot(x - 48, z - 1055) <= 7.0;
  if (onHarborMainPier || onLighthouseBridgeS || onLighthouseBridgeE || onLighthouseRock) {
    const pierH = (onHarborMainPier && x <= 10.8) ? lerp(PLATFORM_Y, 0.42, clamp((x - 6.8) / 4.0, 0, 1)) : 0.42;
    h = Math.max(h, pierH);
  }

  // All 5 Harbor Bay Archipelago Islands & Wooden Jetty Docks!
  if (world.harborIslands) {
    for (const isl of world.harborIslands) {
      const j = isl.jetty;
      if (x >= j.minX && x <= j.maxX && z >= j.minZ && z <= j.maxZ) {
        h = Math.max(h, 0.45);
      }
      const distI = Math.hypot(x - isl.cx, z - isl.cz);
      if (distI <= isl.radius) {
        const islH = distI <= isl.grassRadius ? 0.88 : lerp(0.88, 0.55, clamp((distI - isl.grassRadius) / (isl.radius - isl.grassRadius), 0, 1));
        h = Math.max(h, islH);
      }
    }
  }

  // Amber Crossing West Clocktower Plaza Ramp (x ∈ [-24, -6.8], z ∈ [338, 386])
  if (x <= -6.8 && x >= -24 && z >= 338 && z <= 386) {
    const atClockRamp = Math.abs(z - 360) < 13.5;
    const westClockH = (x >= -10.8 && atClockRamp) ? lerp(PLATFORM_Y, 0.16, clamp((-6.8 - x) / 4.0, 0, 1)) : 0.16;
    h = Math.max(h, westClockH);
  }

  // Open Downtown & Midtown City sidewalks & grand plaza ramps (BOTH East & Westside Avenues!)
  if (z >= 1320 && z <= 1890) {
    const atCityRamp = Math.abs(z - 1440) < 13.5 || Math.abs(z - 1800) < 13.5;
    if (x >= 6.8 && x <= 134) {
      const cityH = (x <= 10.8 && atCityRamp) ? lerp(PLATFORM_Y, 0.16, clamp((x - 6.8) / 4.0, 0, 1)) : 0.16;
      h = Math.max(h, cityH);
    } else if (x <= -6.8 && x >= -86) {
      const cityWH = (x >= -10.8 && atCityRamp) ? lerp(PLATFORM_Y, 0.16, clamp((-6.8 - x) / 4.0, 0, 1)) : 0.16;
      h = Math.max(h, cityWH);
    }
  }

  // Alpine & Loop Mountain Tunnel raised emergency side catwalks (stand cleanly ON TOP at y=0.72!)
  if (isInAnyTunnel(z, 1) && Math.abs(x) >= 2.34 && Math.abs(x) <= 4.18 && curY >= 0.50) {
    h = Math.max(h, 0.72);
  }

  // Northstar City Overhead Glass Skybridges (walk/land on top at y=11.15!)
  if (x >= -17 && x <= 37 && ((z >= 3805.5 && z <= 3810.5) || (z >= 3869.5 && z <= 3874.5)) && curY >= 10.6) {
    h = Math.max(h, 11.15);
  }

  // WHOLE NEW SECOND CITY: Northstar City (East Starlight/Aurora AND Westside Promenade, z ∈ [3060, 3960])
  if (z >= 3060 && z <= 3960) {
    const atNorthRamp = Math.abs(z - 3120) < 13.5 || Math.abs(z - 3480) < 13.5 || Math.abs(z - 3840) < 13.5;
    if (x >= 6.8 && x <= 134) {
      const northH = (x <= 10.8 && atNorthRamp) ? lerp(PLATFORM_Y, 0.16, clamp((x - 6.8) / 4.0, 0, 1)) : 0.16;
      h = Math.max(h, northH);
    } else if (x <= -6.8 && x >= -46) {
      const northWH = (x >= -10.8 && atNorthRamp) ? lerp(PLATFORM_Y, 0.16, clamp((-6.8 - x) / 4.0, 0, 1)) : 0.16;
      h = Math.max(h, northWH);
    }
  }

  // Aurora Terminus Overlook Pier (z ∈ [4184, 4216])
  if (x >= 6.8 && x <= 34.4 && z >= 4184 && z <= 4216) {
    const auroraPierH = x <= 10.8 ? lerp(PLATFORM_Y, 0.42, clamp((x - 6.8) / 4.0, 0, 1)) : 0.42;
    h = Math.max(h, auroraPierH);
  }

  // All 12 station platforms — ONLY support standing if feet are near/above deck (must JUMP or use ramp from tracks!)
  for (const st of STATION_SPECS) {
    if (Math.abs(x) >= 1.64 && Math.abs(x) <= 6.85) {
      if (z >= st.zMin && z <= st.zMax) {
        if (curY >= PLATFORM_Y - 0.36) h = Math.max(h, PLATFORM_Y);
      } else if (z >= st.zMin - 4.6 && z < st.zMin) {
        h = Math.max(h, PLATFORM_Y * clamp((z - (st.zMin - 4.6)) / 4.6, 0, 1));
      } else if (z > st.zMax && z <= st.zMax + 4.6) {
        h = Math.max(h, PLATFORM_Y * clamp((st.zMax + 4.6 - z) / 4.6, 0, 1));
      }
    }
  }

  // Jumpable solid 3D obstacles (benches, kiosks, city planters, station canopy roofs!)
  for (const ob of world.obstacles) {
    if (x >= ob.minX && x <= ob.maxX && z >= ob.minZ && z <= ob.maxZ && curY >= ob.topY - 0.35) {
      h = Math.max(h, ob.topY);
    }
  }

  // Landable Solid Building Roofs (fly with Titanium Metal Wings and land right on top of ANY building!)
  for (const b of world.buildingColliders) {
    if (!b.maxY || b.maxY > 200) continue;
    if (x >= b.minX - 0.15 && x <= b.maxX + 0.15 && z >= b.minZ - 0.15 && z <= b.maxZ + 0.15 && curY >= b.maxY - 0.55) {
      h = Math.max(h, b.maxY);
    }
  }

  // Landable Flat-Topped Pillars / Spires / Fountain Pedestal
  for (const cyl of world.solidCylinders) {
    if (!cyl.maxY || cyl.maxY > 80) continue;
    if (Math.hypot(x - cyl.x, z - cyl.z) <= cyl.r + 0.18 && curY >= cyl.maxY - 0.45) {
      h = Math.max(h, cyl.maxY);
    }
  }

  // Fountain basin rim at (49, 1485) — jump onto the marble rim!
  const fd = Math.hypot(x - 49, z - 1485);
  if (fd <= 5.6 && curY >= 0.85) {
    h = Math.max(h, 1.05);
  }

  return h;
}

function pushOutOfBox(x, z, b, pad = 0.32) {
  const minX = b.minX - pad, maxX = b.maxX + pad;
  const minZ = b.minZ - pad, maxZ = b.maxZ + pad;
  if (x > minX && x < maxX && z > minZ && z < maxZ) {
    const pL = Math.abs(x - minX), pR = Math.abs(maxX - x);
    const pB = Math.abs(z - minZ), pF = Math.abs(maxZ - z);
    const m = Math.min(pL, pR, pB, pF);
    if (m === pL) x = minX;
    else if (m === pR) x = maxX;
    else if (m === pB) z = minZ;
    else z = maxZ;
  }
  return { x, z };
}

function solveHorizontalCollision(prevX, prevZ, nextX, nextZ, curY) {
  const P_RAD = 0.34;

  // 1. Inside a 3D Building Interior (5-pass solid walls, furniture, walk-in 3D elevator cab, jail bars & NPCs — ZERO noclip!)
  if (state.activeInterior) {
    const room = world.interiors[state.activeInterior.interiorId];
    let x = nextX;
    let z = nextZ;
    const ev = room.elevator;
    const inElevCorridor = Boolean(ev && ev.doorProgress > 0.55 && z >= ev.doorZMin && z <= ev.doorZMax && x <= room.bounds.minX + 0.55);
    const minAllowX = inElevCorridor ? ev.cabBounds.minX : room.bounds.minX;
    for (let iter = 0; iter < 5; iter++) {
      x = clamp(x, minAllowX, room.bounds.maxX);
      if (x < room.bounds.minX - 0.1 && ev) {
        z = clamp(z, ev.cabBounds.minZ, ev.cabBounds.maxZ);
      } else {
        z = clamp(z, room.bounds.minZ, room.bounds.maxZ);
      }
      if (room.colliders) {
        for (const c of room.colliders) {
          if (c.active === false) continue;
          const r = pushOutOfBox(x, z, c, P_RAD);
          x = r.x; z = r.z;
        }
      }
      const nRes = pushOutOfNpcs(x, z, curY);
      x = nRes.x; z = nRes.z;
      // Re-enforce furniture/chair colliders AFTER NPC push so no NPC can ever push you into a chair or table!
      if (room.colliders) {
        for (const c of room.colliders) {
          if (c.active === false) continue;
          const r = pushOutOfBox(x, z, c, P_RAD);
          x = r.x; z = r.z;
        }
      }
    }
    // Final strict clamp after collider/NPC push so player can NEVER escape room or elevator cab!
    x = clamp(x, minAllowX, room.bounds.maxX);
    z = (x < room.bounds.minX - 0.1 && ev)
      ? clamp(z, ev.cabBounds.minZ, ev.cabBounds.maxZ)
      : clamp(z, room.bounds.minZ, room.bounds.maxZ);
    return { x, z };
  }

  const inDowntownZ = nextZ >= 1320 && nextZ <= 1890;
  const inNorthCityZ = nextZ >= 3060 && nextZ <= 3960;
  const inCityZ = inDowntownZ || inNorthCityZ;
  const inHarborZ = nextZ >= 925 && nextZ <= 1240;
  const inAuroraPierZ = nextZ >= 4160 && nextZ <= 4240;
  const inOffStationEastZ =
    (nextZ >= -26 && nextZ <= 26) ||
    (nextZ >= 336 && nextZ <= 388) ||
    (nextZ >= 692 && nextZ <= 748) ||
    (nextZ >= 2124 && nextZ <= 2196) ||
    (nextZ >= 2484 && nextZ <= 2558);
  const inOffStationWestZ =
    (nextZ >= 2124 && nextZ <= 2196) ||
    (nextZ >= 2484 && nextZ <= 2558) ||
    (nextZ >= 4160 && nextZ <= 4240);
  const inTunnelZ = isInAnyTunnel(nextZ, 2);

  const minXBound = inTunnelZ ? -3.48 : (inDowntownZ ? -84 : (inNorthCityZ ? -44 : (inOffStationWestZ ? -34 : -22)));
  const maxXBound = inTunnelZ ? 3.48 : (inCityZ ? 128 : (inHarborZ ? 245 : (inOffStationEastZ ? 44 : (inAuroraPierZ ? 34 : 22))));
  let x = clamp(nextX, minXBound, maxXBound);
  let z = clamp(nextZ, WORLD_Z_MIN + 4, WORLD_Z_MAX - 10);

  // Keep player safely on whichever Harbor Bay Island beach & jetty they are exploring!
  if (inHarborZ && prevX > 80 && world.harborIslands) {
    let curIsl = null;
    let bestD = Infinity;
    for (const isl of world.harborIslands) {
      const d = Math.hypot(prevX - isl.cx, prevZ - isl.cz);
      if (d < bestD) { bestD = d; curIsl = isl; }
    }
    if (curIsl && bestD < 28) {
      const j = curIsl.jetty;
      const onJetty = x >= j.minX + 0.4 && x <= j.maxX - 0.4 && z >= j.minZ + 0.4 && z <= j.maxZ - 0.4;
      const dxI = x - curIsl.cx, dzI = z - curIsl.cz;
      const dI = Math.hypot(dxI, dzI);
      const maxR = curIsl.radius - 0.7;
      if (!onJetty && dI > maxR) {
        const nearJetty = x >= j.minX - 1.5 && x <= j.maxX + 1.5 && z >= j.minZ - 1.5 && z <= j.maxZ + 1.5;
        if (nearJetty) {
          x = clamp(x, j.minX + 0.4, j.maxX - 0.4);
          z = clamp(z, j.minZ + 0.4, j.maxZ - 0.4);
        } else {
          x = curIsl.cx + (dxI / dI) * maxR;
          z = curIsl.cz + (dzI / dI) * maxR;
        }
      }
    }
  }

  // If playing pickup basketball, keep comfortably within Nowhere Park Court bounds!
  if (state.hoops.active) {
    const c = world.basketballCourt;
    x = clamp(x, c.minX + 0.4, c.maxX - 0.4);
    z = clamp(z, c.minZ + 0.4, c.maxZ - 0.4);
  }

  // 2. Solid NJ Transit 2066A Interior Aisle, Door Jambs & Clean Open-Doorway Exit!
  const dz = z - train.z;
  const inNorthDoor = Math.abs(dz - 5.4) < 1.25;
  const inSouthDoor = Math.abs(dz + 5.4) < 1.25;
  const nearDoor = inNorthDoor || inSouthDoor;

  if (state.player.aboardTrain) {
    // 3-pass solid train cabin solver: NPCs + ALL 20 individual passenger seats + strict walkable aisle (NEVER clip into any chair!)
    const inOpenDoorway = train.doorProgress > 0.45 && nearDoor;
    const doorCenterZ = inNorthDoor ? train.z + 5.4 : train.z - 5.4;

    for (let iter = 0; iter < 3; iter++) {
      // 1. Push out of standing/seated passengers inside the train
      const nRes = pushOutOfNpcs(x, z, curY);
      x = nRes.x; z = nRes.z;

      // 2. Solid per-seat colliders for all 20 blue passenger seats (seats span x = ±0.64..±1.20)
      if (!state.player.seated && train.seats) {
        for (const seat of train.seats) {
          const sx = seat.side * 0.92;
          const sz = train.z + seat.localZ;
          const rS = pushOutOfBox(x, z, { minX: sx - 0.30, maxX: sx + 0.30, minZ: sz - 0.28, maxZ: sz + 0.28 }, 0.24);
          x = rS.x; z = rS.z;
        }
      }

      // 3. Enforce strict center aisle bounds ([-0.40, +0.40]) OR clean open doorway vestibule exit!
      if (inOpenDoorway) {
        if (Math.abs(x) > 0.42) {
          z = clamp(z, doorCenterZ - 1.02, doorCenterZ + 1.02);
        }
      } else {
        x = clamp(x, -0.40, 0.40);
      }
      z = clamp(z, train.z - 11.2, train.z + 11.2);
    }

    if (inOpenDoorway && Math.abs(x) > 1.54) {
      state.player.aboardTrain = false;
      state.player.seated = false;
      announcePA(`Stepped onto ${getNearestStation(z).name} platform.`);
    }
    return { x, z };
  }

  // 3. 5-pass ZERO-NOCLIP outdoor solver (2-sided platform slabs, fences, buildings, tunnel walls, clocktower, court, poles, trees, cars, train & people!)
  for (let iter = 0; iter < 5; iter++) {
    // 3a. Solid 2-Sided Station Platform Concrete Slabs (must JUMP with Space or use ramps from ANY side!)
    if (curY < PLATFORM_Y - 0.36) {
      for (const st of STATION_SPECS) {
        if (z < st.zMin - 0.5 || z > st.zMax + 0.5) continue;
        // West platform slab: leave smooth open ramp slot where st.openWest is true (|z - st.z| < 13)
        const onOpenWestRamp = st.openWest && Math.abs(z - st.z) < 13.0 && x < -5.8;
        if (!onOpenWestRamp) {
          const rW = pushOutOfBox(x, z, { minX: -6.85, maxX: -1.68, minZ: st.zMin, maxZ: st.zMax }, 0.24);
          x = rW.x; z = rW.z;
        }
        // East platform slab: leave smooth open ramp slot where st.openEast is true (|z - st.z| < 13)
        const onOpenEastRamp = st.openEast && Math.abs(z - st.z) < 13.0 && x > 5.8;
        if (!onOpenEastRamp) {
          const rE = pushOutOfBox(x, z, { minX: 1.68, maxX: 6.85, minZ: st.zMin, maxZ: st.zMax }, 0.24);
          x = rE.x; z = rE.z;
        }
      }
    }

    // 3b. Jumpable Solid 3D Obstacles (benches, stainless kiosks, concrete street planters, railings, canopy roofs!)
    for (const ob of world.obstacles) {
      const botY = ob.bottomY || 0;
      if (curY + 1.72 > botY && curY < ob.topY - 0.22) {
        const r = pushOutOfBox(x, z, ob, 0.28);
        x = r.x; z = r.z;
      }
    }

    // 3b2. Solid Tunnel Raised Concrete Emergency Walkways (MUST JUMP onto y=0.72 — ZERO knee-sinking!)
    if (isInAnyTunnel(z, 1) && curY < 0.56) {
      const rTW = pushOutOfBox(x, z, { minX: -4.25, maxX: -2.37, minZ: z - 2, maxZ: z + 2 }, 0.26);
      x = rTW.x; z = rTW.z;
      const rTE = pushOutOfBox(x, z, { minX: 2.37, maxX: 4.25, minZ: z - 2, maxZ: z + 2 }, 0.26);
      x = rTE.x; z = rTE.z;
    }

    // 3b3. Solid Northstar Overhead Glass Skybridges (cannot fly through them!)
    if (curY >= 6.3 && curY < 10.95) {
      for (const sz of [3808, 3872]) {
        const rSB = pushOutOfBox(x, z, { minX: -17, maxX: 37, minZ: sz - 2.35, maxZ: sz + 2.35 }, 0.32);
        x = rSB.x; z = rSB.z;
      }
    }

    // 3c. ALL Solid Buildings, Station Fences, Tunnel Walls, Clocktower, West Skyline & Basketball Court Fences
    // Solid at EVERY altitude below roof (zero noclip while flying!), fly cleanly over & land ON TOP above roof!
    for (const b of world.buildingColliders) {
      if (Math.abs(z - (b.minZ + b.maxZ) * 0.5) > (b.maxZ - b.minZ) * 0.5 + 2.0) continue;
      const bTop = b.maxY || 999;
      if (curY >= bTop - 0.28) continue;
      const r = pushOutOfBox(x, z, b, 0.30);
      x = r.x; z = r.z;
    }

    // 3d. ALL Solid Cylinders (Canopy Columns, Lamp Posts, Masts, Streetlights, Fountain, Spire, Lighthouse, Hoops, Parkour Pillars & Tree Trunks!)
    for (const cyl of world.solidCylinders) {
      if (Math.abs(z - cyl.z) > cyl.r + 1.2 || Math.abs(x - cyl.x) > cyl.r + 1.2) continue;
      const topClear = cyl.parkourWall ? 0.10 : 0.22;
      if (curY + 1.72 <= (cyl.minY || 0) || curY >= cyl.maxY - topClear) continue;
      const dx = x - cyl.x;
      const dcz = z - cyl.z;
      const dist = Math.hypot(dx, dcz);
      const minD = cyl.r + P_RAD;
      if (dist < minD) {
        const nx = dist > 0.001 ? dx / dist : 1;
        const nz = dist > 0.001 ? dcz / dist : 0;
        x = cyl.x + nx * minD;
        z = cyl.z + nz * minD;
      }
    }

    // 3e. Solid Moving City Cars (Downtown AND Northstar City — no walking through traffic!)
    if (inCityZ && curY < 1.5) {
      for (const car of world.trafficCars) {
        if (Math.abs(z - car.z) > 3.2 || Math.abs(x - car.x) > 2.2) continue;
        const r = pushOutOfBox(x, z, { minX: car.x - 1.05, maxX: car.x + 1.05, minZ: car.z - 2.3, maxZ: car.z + 2.3 }, 0.28);
        x = r.x; z = r.z;
      }
    }

    // 3f. Solid Exterior Train Hull Collision via pushOutOfBox (ZERO corner/side clipping + Fare Inspector check!)
    const tdz = z - train.z;
    const tNearDoor = Math.abs(tdz - 5.4) < 1.25 || Math.abs(tdz + 5.4) < 1.25;
    if (curY < 3.45 && Math.abs(tdz) < 13.55 && Math.abs(x) < 1.78) {
      if (train.doorProgress > 0.45 && tNearDoor && curY >= PLATFORM_Y - 0.25 && Math.abs(train.velocity) < 1.0) {
        if (Math.abs(x) < 1.15) {
          if (checkInspectorBeforeBoarding()) {
            state.player.aboardTrain = true;
            announcePA('Boarded Nowhere Transportation 2066A. Walk the aisle, press C to sit, F to drive, or G to depart.');
          } else {
            x = Math.sign(prevX || 1) * 2.15;
          }
        }
      } else {
        const rT = pushOutOfBox(x, z, { minX: -1.42, maxX: 1.42, minZ: train.z - 13.18, maxZ: train.z + 13.18 }, 0.30);
        x = rT.x; z = rT.z;
      }
    }

    // 3g. Solid Person-to-Person & Capybara Capsule Collision (NPCs, Inspectors & Sanctuary Capybaras!)
    const nRes = pushOutOfNpcs(x, z, curY);
    x = nRes.x; z = nRes.z;
    if (world.capybaras && z >= 690 && z <= 750) {
      for (const capy of world.capybaras) {
        if (capy.inBath) continue;
        const dx = x - capy.x, dcz = z - capy.z;
        const d = Math.hypot(dx, dcz);
        const minD = 0.78;
        if (d < minD) {
          const nx = d > 0.001 ? dx / d : 1;
          const nz = d > 0.001 ? dcz / d : 0;
          x = capy.x + nx * minD;
          z = capy.z + nz * minD;
        }
      }
    }

    // Re-enforce tunnel corridor wall bounds cleanly every pass (clear of concrete ribs & wall sconces!)
    if (isInAnyTunnel(z, 2)) {
      x = clamp(x, -3.48, 3.48);
    }
  }

  return { x, z };
}

function pushOutOfNpcs(x, z, curY) {
  const minDist = 0.68;
  for (const npc of crowd.npcs) {
    if (Math.abs(curY - npc.y) > 1.5) continue;
    const dx = x - npc.x;
    const dz = z - npc.z;
    const d = Math.hypot(dx, dz);
    if (d < minDist) {
      const nx = d > 0.001 ? dx / d : 1;
      const nz = d > 0.001 ? dz / d : 0;
      x = npc.x + nx * minDist;
      z = npc.z + nz * minDist;
    }
  }
  for (const insp of crowd.inspectors) {
    if (!insp.visible || insp.state === 'knockedOut') continue;
    if (Math.abs(curY - insp.y) > 1.5) continue;
    const dx = x - insp.x;
    const dz = z - insp.z;
    const d = Math.hypot(dx, dz);
    if (d < minDist) {
      const nx = d > 0.001 ? dx / d : 1;
      const nz = d > 0.001 ? dz / d : 0;
      x = insp.x + nx * minDist;
      z = insp.z + nz * minDist;
    }
  }
  if (state.activeInterior && state.activeInterior.interiorId === 'jail' && crowd.jailGuard.stunTimer <= 0) {
    const g = crowd.jailGuard;
    const dx = x - g.x, dz = z - g.z;
    const d = Math.hypot(dx, dz);
    if (d < minDist) {
      const nx = d > 0.001 ? dx / d : 1;
      const nz = d > 0.001 ? dz / d : 0;
      x = g.x + nx * minDist;
      z = g.z + nz * minDist;
    }
  }
  return { x, z };
}

/* ============================================================================
   3D CAMERA WALL-COLLISION SOLVER & INSTANT SNAP (ZERO WALL/VOID CLIPPING!)
   ============================================================================ */
function clipRayToBoxInside(ox, oz, dx, dz, minX, maxX, minZ, maxZ) {
  let tMax = 1.0;
  if (dx < -1e-5) tMax = Math.min(tMax, (minX - ox) / dx);
  else if (dx > 1e-5) tMax = Math.min(tMax, (maxX - ox) / dx);
  if (dz < -1e-5) tMax = Math.min(tMax, (minZ - oz) / dz);
  else if (dz > 1e-5) tMax = Math.min(tMax, (maxZ - oz) / dz);
  return clamp(tMax, 0.05, 1.0);
}

function rayHitAabb2D(ox, oz, dx, dz, minX, maxX, minZ, maxZ) {
  let tNear = 0.0;
  let tFar = 1.0;
  if (Math.abs(dx) < 1e-6) {
    if (ox < minX || ox > maxX) return null;
  } else {
    let t1 = (minX - ox) / dx;
    let t2 = (maxX - ox) / dx;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    tNear = Math.max(tNear, t1);
    tFar = Math.min(tFar, t2);
    if (tNear > tFar) return null;
  }
  if (Math.abs(dz) < 1e-6) {
    if (oz < minZ || oz > maxZ) return null;
  } else {
    let t1 = (minZ - oz) / dz;
    let t2 = (maxZ - oz) / dz;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    tNear = Math.max(tNear, t1);
    tFar = Math.min(tFar, t2);
    if (tNear > tFar) return null;
  }
  return (tNear >= 0.0 && tNear <= 1.0) ? tNear : null;
}

function resolveThirdPersonCamera(camTarget, desiredEye) {
  let ex = desiredEye.x;
  let ey = desiredEye.y;
  let ez = desiredEye.z;
  const ox = camTarget.x;
  const oy = camTarget.y;
  const oz = camTarget.z;
  const dx = ex - ox;
  const dy = ey - oy;
  const dz = ez - oz;

  if (state.activeInterior) {
    const room = world.interiors[state.activeInterior.interiorId];
    if (room && room.bounds) {
      // Room inner walls sit ~0.68m beyond room.bounds; allow camera cleanly into walk-in elevator cab when inside!
      const pad = state.activeInterior.interiorId === 'jail' ? 0.22 : 0.28;
      const ev = room.elevator;
      const inCab = Boolean(ev && ox < room.bounds.minX - 0.05);
      const minX = inCab ? (ev.cabBounds.minX - 0.15) : (room.bounds.minX - pad);
      const maxX = inCab ? (ev.cabBounds.maxX + 0.2) : (room.bounds.maxX + pad);
      const minZ = inCab ? (ev.cabBounds.minZ - 0.12) : (room.bounds.minZ - pad);
      const maxZ = inCab ? (ev.cabBounds.maxZ + 0.12) : (room.bounds.maxZ + pad);
      const maxY = inCab ? 2.75 : 4.05;

      let t = clipRayToBoxInside(ox, oz, dx, dz, minX, maxX, minZ, maxZ);

      // Clip vertically against floor and room/cab ceiling
      if (dy < -1e-5) t = Math.min(t, (0.45 - oy) / dy);
      else if (dy > 1e-5) t = Math.min(t, (maxY - oy) / dy);

      // In County Jail, also pull camera in before clipping through cell divider/corridor walls!
      if (state.activeInterior.interiorId === 'jail' && room.colliders) {
        const camPad = 0.24;
        for (const col of room.colliders) {
          if (col.active === false) continue;
          // Skip low furniture (bunks/toilets/desks) — clip only full-height cell walls & bar partitions
          const spanX = col.maxX - col.minX;
          const spanZ = col.maxZ - col.minZ;
          const isWallPartition = Math.min(spanX, spanZ) <= 0.72 && Math.max(spanX, spanZ) >= 1.4;
          if (!isWallPartition) continue;
          const hitT = rayHitAabb2D(
            ox, oz, dx, dz,
            col.minX - camPad, col.maxX + camPad,
            col.minZ - camPad, col.maxZ + camPad
          );
          if (hitT !== null && hitT > 0.04) t = Math.min(t, Math.max(0.08, hitT - 0.04));
        }
      }

      t = clamp(t, 0.14, 1.0);
      ex = clamp(ox + dx * t, minX, maxX);
      ey = clamp(oy + dy * t, 0.45, 4.05);
      ez = clamp(oz + dz * t, minZ, maxZ);
    }
  } else if (state.player.aboardTrain && !train.manualDrive) {
    // Keep 3rd-person camera cleanly inside NJ Transit 2066A cabin walls!
    const minX = -1.16;
    const maxX = 1.16;
    const minZ = train.z - 12.1;
    const maxZ = train.z + 12.1;
    const t = clipRayToBoxInside(ox, oz, dx, dz, minX, maxX, minZ, maxZ);
    ex = clamp(ox + dx * t, minX, maxX);
    ey = clamp(oy + dy * t, PLATFORM_Y + 0.55, PLATFORM_Y + 2.42);
    ez = clamp(oz + dz * t, minZ, maxZ);
  } else if (!train.manualDrive) {
    // Outdoors: prevent 3rd-person camera from clipping inside exterior city buildings!
    let t = 1.0;
    const camPad = 0.34;
    for (const b of world.buildingColliders) {
      if (ox >= b.minX - camPad && ox <= b.maxX + camPad && oz >= b.minZ - camPad && oz <= b.maxZ + camPad) continue;
      const hitT = rayHitAabb2D(ox, oz, dx, dz, b.minX - camPad, b.maxX + camPad, b.minZ - camPad, b.maxZ + camPad);
      if (hitT !== null && hitT > 0.04) t = Math.min(t, Math.max(0.14, hitT - 0.04));
    }
    ex = ox + dx * t;
    ey = Math.max(0.45, oy + dy * t);
    ez = oz + dz * t;
    // Keep 3rd-person walking camera cleanly inside any lit Mountain Tunnel bore!
    if (isInAnyTunnel(oz, 3) || isInAnyTunnel(ez, 2)) {
      ex = clamp(ex, -3.55, 3.55);
      ey = clamp(ey, 0.55, 5.45);
    }
  }

  return { x: ex, y: ey, z: ez };
}

function snapCameraNow() {
  const pPos = state.player.pos;
  const targetH = state.player.seated ? 1.12 : 1.48;
  const camTarget = { x: pPos.x, y: pPos.y + targetH, z: pPos.z };
  if (state.cameraMode === 'third' && !train.manualDrive) {
    const dist = state.activeInterior ? Math.min(state.cam.dist, 3.3) : (state.player.aboardTrain ? Math.min(state.cam.dist, 2.3) : state.cam.dist);
    const desired = {
      x: pPos.x - Math.sin(state.cam.yaw) * Math.cos(state.cam.pitch) * dist,
      y: clamp(pPos.y + targetH + Math.sin(state.cam.pitch) * dist, 0.5, state.activeInterior ? 4.0 : (state.player.aboardTrain ? 3.1 : 50)),
      z: pPos.z - Math.cos(state.cam.yaw) * Math.cos(state.cam.pitch) * dist
    };
    const resolved = resolveThirdPersonCamera(camTarget, desired);
    state.cam.eye.x = resolved.x;
    state.cam.eye.y = resolved.y;
    state.cam.eye.z = resolved.z;
  } else {
    state.cam.eye.x = pPos.x;
    state.cam.eye.y = pPos.y + (state.player.seated ? 1.24 : 1.66);
    state.cam.eye.z = pPos.z;
  }
}

/* ============================================================================
   ENTER & EXIT ALL CITY BUILDINGS — CLEAN 3D DOUBLE-DOOR ANIMATION
   ============================================================================ */
function runDoorTransition(kicker, title, isEntering, onSwap, opts = {}) {
  if (state.doorTransition) return;
  state.doorTransition = true;
  clearHeldKeys();
  document.getElementById('interactPrompt').hidden = true;
  state.activeAction = null;

  const overlay = document.getElementById('doorTransitionOverlay');
  document.getElementById('doorPlaqueKicker').textContent = kicker;
  document.getElementById('doorPlaqueTitle').textContent = title;

  // Reset state cleanly before starting transition
  overlay.classList.remove('is-closing', 'is-opening', 'is-elevator', 'is-cyber');
  if (opts.elevator) overlay.classList.add('is-elevator');
  if (opts.cyber) overlay.classList.add('is-cyber');
  overlay.hidden = false;
  void overlay.offsetWidth; // Force reflow for smooth CSS 3D door animation
  overlay.classList.add('is-closing');
  if (opts.elevator) audio.playElevatorRide();
  else audio.playDoorSwing(isEntering);

  const holdMs = opts.elevator ? 520 : 220;
  // Swap interior/exterior & snap camera instantaneously while doors are fully shut!
  setTimeout(() => {
    onSwap();
    snapCameraNow();
    overlay.classList.remove('is-closing');
    void overlay.offsetWidth;
    overlay.classList.add('is-opening');

    // Release control cleanly once double doors finish swinging open
    setTimeout(() => {
      overlay.hidden = true;
      overlay.classList.remove('is-opening', 'is-elevator', 'is-cyber');
      state.doorTransition = false;
    }, 540);
  }, holdMs);
}

const OTHER_BUILDING_LOBBIES = new Set([
  'hotel-lobby', 'cyber-hotel-lobby', 'bank', 'hq', 'apt-lobby', 'clocktower', 'lighthouse'
]);

function buildElevatorFloorsForBuilding(door, room) {
  if (!room || !room.elevator || !room.elevator.floors) return null;
  const baseFloors = room.elevator.floors;
  // If this building IS the primary lobby of its tower (Floor 01 matches door.interiorId),
  // keep its exact 5-floor stack and label Floor 01 with this exact building's name!
  if (baseFloors[0] && baseFloors[0].interiorId === door.interiorId) {
    return baseFloors.map((fl, idx) => idx === 0
      ? { ...fl, floorNum: '01', label: door.name, sub: fl.sub || 'Street Exit' }
      : { ...fl }
    );
  }
  // Otherwise, this is a standalone venue (e.g., Northstar Tech Arcade, Starlight Ramen, Apex Coffee, Cinema, Bowling, etc.):
  // Floor 01 MUST be THIS exact building (never Prism Hotel / Grand Hotel / Clocktower!),
  // and Floors 02..05 are upper-level amenities ONLY (zero cross-building lobby teleportation!).
  const isCyber = room.elevator.style === 'cyber';
  const upperPool = isCyber
    ? [
      { label: 'Midnight Ramen & Snack Mezzanine', sub: 'Served 3D Ramen & Nigiri', interiorId: 'ramen' },
      { label: 'Cyber Tech Arcade Floor', sub: 'Playable Rail-Runner Reflex', interiorId: 'arcade' },
      { label: 'Sound & Synth Broadcast Lab', sub: 'Playable 8-Pad Synth & Drums', interiorId: 'studio' },
      { label: 'Cyber Executive Sky-Suite', sub: 'Neon Canopy Bed · Holo Lounge', interiorId: 'cyber-hotel-suite' },
      { label: 'Aurora Rooftop Pool & Skybar', sub: 'Infinity Pool · Live DJ Pad', interiorId: 'cyber-hotel-rooftop' }
    ]
    : [
      { label: 'Mezzanine Espresso & Pastry Bar', sub: 'Served 3D Coffee & Croissant', interiorId: 'coffee' },
      { label: 'Sound & Synth Studio', sub: 'Playable 8-Pad Beat Studio', interiorId: 'studio' },
      { label: 'Private Art & Sculpture Gallery', sub: 'Kinetic Art · Curator Tour', interiorId: 'museum' },
      { label: 'Live Stock Market Trading Floor', sub: 'Buy & Sell Live Nowhere Stocks', interiorId: 'bank-penthouse' },
      { label: 'Rooftop Infinity Pool & DJ Skybar', sub: 'Heated Pool · Live Beat Pad', interiorId: 'hotel-rooftop' }
    ];
  const filteredUpper = upperPool
    .filter((u) => u.interiorId !== door.interiorId && !OTHER_BUILDING_LOBBIES.has(u.interiorId))
    .slice(0, 4);
  return [
    { floorNum: '01', label: door.name, sub: 'Street Exit · Main Floor', interiorId: door.interiorId },
    ...filteredUpper.map((u, i) => ({ floorNum: String(i + 2).padStart(2, '0'), ...u }))
  ];
}

function enterBuilding(door) {
  const room = world.interiors[door.interiorId];
  if (!room || state.doorTransition) return;
  closeElevatorPanel();
  runDoorTransition('ENTERING INTERIOR', door.name, true, () => {
    const customFloors = buildElevatorFloorsForBuilding(door, room);
    state.activeInterior = {
      interiorId: door.interiorId,
      entryInteriorId: door.interiorId,
      name: door.name,
      buildingName: door.name,
      elevatorFloors: customFloors,
      returnX: door.returnX,
      returnZ: door.returnZ,
      returnYaw: door.returnYaw !== undefined ? door.returnYaw : -Math.PI * 0.5
    };
    world.setActiveInteriorRoom(door.interiorId);
    if (room.setSignTitle) room.setSignTitle(door.name);
    if (room.elevator) {
      room.elevator.doorProgress = 1.0;
      room.elevator.doorTarget = 1.0;
    }
    const sp = (door.interiorId === 'jail' && !state.jail.imprisoned && room.visitorSpawn) ? room.visitorSpawn : room.spawn;
    state.player.aboardTrain = false;
    state.player.seated = false;
    state.player.pos.x = sp.x;
    state.player.pos.y = sp.y;
    state.player.pos.z = sp.z;
    state.player.velY = 0;
    state.player.onGround = true;
    state.player.yaw = Math.PI;
    state.cam.yaw = Math.PI; // Facing straight into the furnished room!
    state.cam.pitch = 0.08;
    quests.onEnterInterior(door.interiorId);
    updateQuestTrackerUI();
    const elevHint = room.elevator ? ' Use the West-wall Elevator (E) to visit upper floors!' : '';
    announcePA(`Entered ${door.name}.${elevHint}`);
  });
}

function exitBuilding() {
  if (!state.activeInterior || state.doorTransition) return;
  closeElevatorPanel();
  const info = state.activeInterior;
  const exitYaw = info.returnYaw !== undefined ? info.returnYaw : -Math.PI * 0.5;
  const nearSt = getNearestStation(info.returnZ);
  runDoorTransition('EXITING TO EXTERIOR', nearSt.name, false, () => {
    state.activeInterior = null;
    world.setActiveInteriorRoom(null);
    state.player.pos.x = info.returnX;
    state.player.pos.y = Math.max(0.16, getSurfaceHeight(info.returnX, info.returnZ, 0.5, false));
    state.player.pos.z = info.returnZ;
    state.player.velY = 0;
    state.player.onGround = true;
    state.player.yaw = exitYaw;
    state.cam.yaw = exitYaw;
    state.cam.pitch = 0.14;
    announcePA(`Exited ${info.buildingName || info.name}.`);
  });
}

/* ============================================================================
   WORKING MULTI-FLOOR ELEVATOR SYSTEM (HOTELS, TOWERS, CLOCKTOWER, LIGHTHOUSE)
   ============================================================================ */
function closeElevatorPanel() {
  state.elevatorOpen = false;
  const modal = document.getElementById('elevatorModal');
  if (modal) modal.hidden = true;
}

function rideElevatorToFloor(floor) {
  if (!state.activeInterior || state.doorTransition || state.elevatorRide.active) return;
  const curRoom = world.interiors[state.activeInterior.interiorId];
  const targetRoom = world.interiors[floor.interiorId];
  if (!curRoom || !targetRoom) return;
  closeElevatorPanel();
  clearHeldKeys();

  // REAL IN-CAB 3D ELEVATOR RIDE: Step inside the 3D elevator cab, watch the 3D doors physically slide SHUT,
  // watch the floor counter tick through floors 01..05 while riding inside the cab, then watch the doors slide OPEN on the new floor!
  const floors = state.activeInterior.elevatorFloors || (curRoom.elevator ? curRoom.elevator.floors : []);
  const curFl = floors.find((f) => f.interiorId === curRoom.id) || { floorNum: '01' };
  const startNum = parseInt(curFl.floorNum, 10) || 1;
  const endNum = parseInt(floor.floorNum, 10) || 1;

  if (curRoom.elevator) {
    state.player.pos.x = curRoom.elevator.cabCenterX;
    state.player.pos.y = 0.08;
    state.player.pos.z = curRoom.elevator.cabCenterZ;
    state.player.yaw = Math.PI * 0.5;
    state.cam.yaw = Math.PI * 0.5;
    state.cam.pitch = 0.04;
    curRoom.elevator.doorTarget = 0.0; // Physically slide 3D elevator doors SHUT!
    snapCameraNow();
  }

  state.elevatorRide = {
    active: true,
    swapped: false,
    startFloor: startNum,
    endFloor: endNum,
    targetFloor: floor,
    elapsed: 0,
    duration: 1.85
  };

  const banner = document.getElementById('elevRideBanner');
  document.getElementById('elevRideArrow').textContent = endNum >= startNum ? '▲' : '▼';
  document.getElementById('elevRideNum').textContent = String(startNum).padStart(2, '0');
  document.getElementById('elevRideDest').textContent = `${endNum >= startNum ? 'ASCENDING' : 'DESCENDING'} TO FLOOR ${floor.floorNum} · ${floor.label}`;
  banner.hidden = false;
  audio.playElevatorRide();
}

function openElevatorPanel(room) {
  if (!room || !room.elevator || state.doorTransition || state.elevatorRide.active) return;
  clearHeldKeys();
  state.elevatorOpen = true;
  document.getElementById('interactPrompt').hidden = true;
  const modal = document.getElementById('elevatorModal');
  modal.classList.toggle('is-cyber', room.elevator.style === 'cyber');

  const curInfo = state.activeInterior;
  const floors = (curInfo && curInfo.elevatorFloors) || room.elevator.floors;
  const curFloorObj = floors.find((f) => f.interiorId === room.id) || floors[0];
  document.getElementById('elevLedFloor').textContent = curFloorObj ? curFloorObj.floorNum : '01';
  document.getElementById('elevLedArrow').textContent = curFloorObj && curFloorObj.floorNum === '01' ? '▲' : '▼';
  document.getElementById('elevKicker').textContent = room.elevator.style === 'cyber'
    ? 'NORTHSTAR CYBER-GLASS LIFT · 5 FLOORS'
    : 'EXPRESS WALK-IN ELEVATOR · 5 FLOORS';
  document.getElementById('elevBuildingTitle').textContent = (curInfo && (curInfo.buildingName || curInfo.name)) || room.title;

  const list = document.getElementById('elevFloorsList');
  list.innerHTML = '';
  [...floors].reverse().forEach((fl) => {
    const isCur = fl.interiorId === room.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `elev-floor-btn${isCur ? ' is-current' : ''}`;
    btn.disabled = isCur;
    btn.innerHTML = `
      <span class="elev-num-badge">${fl.floorNum}</span>
      <span class="elev-floor-meta">
        <span class="elev-floor-name">${fl.label}</span>
        <span class="elev-floor-sub">${fl.sub}</span>
      </span>
      ${isCur ? '<span class="elev-status-pill">CURRENT</span>' : ''}
    `;
    if (!isCur) {
      btn.addEventListener('click', () => rideElevatorToFloor(fl));
    }
    list.appendChild(btn);
  });
  modal.hidden = false;
  audio.playValidatorBeep();
}

/* ============================================================================
   CITY CAR HAILING, DRIVER CONVERSATIONS & 3D INSIDE-CAR PASSENGER RIDES!
   ============================================================================ */
function startCarRide(car) {
  if (!car) return;
  closeDialogue();
  clearHeldKeys();
  state.carRide = { active: true, car };
  car.playerRiding = true;
  car.stopped = false;
  car.justHaltedAtEnd = false;
  state.player.aboardTrain = false;
  state.player.seated = false;
  state.cam.yaw = car.dir > 0 ? 0 : Math.PI;
  state.cam.pitch = 0.05;
  if (world.carCabinRig && world.carCabinRig.syncForCar) world.carCabinRig.syncForCar(car);
  setCameraMode('first', true); // Put player straight into realistic Inside-Car Passenger Cockpit View!
  document.getElementById('carRideKicker').textContent = `${car.carLabel.toUpperCase()} · ${car.city.toUpperCase()}`;
  document.getElementById('carRideDriver').textContent = `Driver: ${car.driver.name}`;
  document.getElementById('carRideHud').hidden = false;
  audio.playDoorSwing(true);
  announcePA(`Hopped into ${car.driver.name}'s ${car.carLabel}! Press T to chat or E to step out.`);
}

function exitCarRide(atAvenueEnd = false) {
  if (!state.carRide.active || !state.carRide.car) return;
  const car = state.carRide.car;
  car.playerRiding = false;
  if (!atAvenueEnd) {
    car.stopped = true;
    car.stopTimer = 5.0;
  }
  car.justHaltedAtEnd = false;
  car.node.visible = true;
  state.carRide = { active: false, car: null };
  world.carCabinRig.visible = false;
  document.getElementById('carRideHud').hidden = true;
  // Step cleanly onto the nearest safe sidewalk beside the lane!
  const dropX = car.x < 50 ? (car.x < 22 ? 13.4 : 30.8) : (car.x < 76 ? 67.2 : 84.8);
  state.player.pos.x = dropX;
  state.player.pos.y = 0.16;
  state.player.pos.z = car.z;
  state.player.velY = 0;
  state.player.onGround = true;
  // Smoothly glide back out from 1st-person car eye level to 3rd-person orbit!
  state.cam.eye = { x: dropX, y: 1.48, z: car.z };
  setCameraMode('third', true);
  audio.playDoorSwing(false);
  announcePA(atAvenueEnd
    ? `End of the avenue! Stepped out while ${car.driver.name} turns the ${car.carLabel} around.`
    : `Stepped out of ${car.driver.name}'s ${car.carLabel} onto the sidewalk.`);
}

function chatWithCarDriver(car, isInsideCar = false) {
  if (!car || !car.driver) return;
  const d = car.driver;
  quests.onTalkToPerson(`driver-${d.name}`);
  updateQuestTrackerUI();
  const line = d.lines[car.dialogueIdx % d.lines.length];
  car.dialogueIdx = (car.dialogueIdx + 1) % d.lines.length;
  openDialogue(
    { name: d.name, initials: d.initials, accent: d.accent, role: d.role },
    line,
    {
      topicLabel: 'Keep Chatting',
      onTopic: () => {
        const nextLine = d.lines[car.dialogueIdx % d.lines.length];
        car.dialogueIdx = (car.dialogueIdx + 1) % d.lines.length;
        typeDialogueText(nextLine);
      },
      primaryLabel: isInsideCar ? 'Stop & Step Out' : `Hop In & Ride with ${d.name.split(' ')[0]}`,
      onPrimary: () => {
        if (isInsideCar) { closeDialogue(); exitCarRide(); }
        else startCarRide(car);
      }
    }
  );
}

/* ============================================================================
   LIVE IN-BUILDING ACTIVITIES: STOCK TRADING, 8-PAD BEAT STUDIO, ARCADE DX
   ============================================================================ */
const STOCK_MARKET = [
  { sym: 'NWT', name: 'Nowhere Transportation', price: 142, prev: 142, shares: 0 },
  { sym: 'APX', name: 'Apex Coffee Roasters', price: 68, prev: 68, shares: 0 },
  { sym: 'CPY', name: "Uma's Capybara Sanctuary", price: 94, prev: 94, shares: 0 },
  { sym: 'NST', name: 'Northstar Energy Grid', price: 210, prev: 210, shares: 0 },
  { sym: 'MRD', name: 'Meridian Grand Hotels', price: 115, prev: 115, shares: 0 }
];
let stockTickInterval = null;

function renderStockTerminal() {
  const rows = document.getElementById('stockRows');
  if (!rows) return;
  let portVal = 0;
  STOCK_MARKET.forEach((s) => { portVal += s.price * s.shares; });
  document.getElementById('stockCashVal').textContent = `${quests.credits} CR`;
  document.getElementById('stockPortVal').textContent = `${portVal} CR`;
  rows.innerHTML = '';
  STOCK_MARKET.forEach((s) => {
    const diff = s.price - s.prev;
    const row = document.createElement('div');
    row.className = 'stock-row';
    row.innerHTML = `
      <div><span class="stock-sym">${s.sym} (${s.shares} sh)</span><span class="stock-name">${s.name}</span></div>
      <div class="stock-price">${s.price} CR</div>
      <div class="stock-chg ${diff >= 0 ? 'is-up' : 'is-down'}">${diff >= 0 ? '+' : ''}${diff}</div>
      <div class="stock-btns">
        <button type="button" class="stock-btn is-buy" data-act="buy">BUY</button>
        <button type="button" class="stock-btn is-sell" data-act="sell">SELL</button>
      </div>
    `;
    row.querySelector('[data-act="buy"]').addEventListener('click', () => {
      if (quests.credits < s.price) { announcePA(`Need ${s.price} CR to buy 1 share of ${s.sym}.`); return; }
      quests.credits -= s.price;
      s.shares += 1;
      audio.playValidatorBeep();
      updateQuestTrackerUI();
      renderStockTerminal();
    });
    row.querySelector('[data-act="sell"]').addEventListener('click', () => {
      if (s.shares <= 0) return;
      s.shares -= 1;
      quests.credits += s.price;
      audio.playServiceBell();
      updateQuestTrackerUI();
      renderStockTerminal();
    });
    rows.appendChild(row);
  });
}

function openStockTerminal() {
  clearHeldKeys();
  state.activityOpen = 'stocks';
  document.getElementById('stockModal').hidden = false;
  renderStockTerminal();
  if (stockTickInterval) clearInterval(stockTickInterval);
  stockTickInterval = setInterval(() => {
    STOCK_MARKET.forEach((s) => {
      s.prev = s.price;
      const delta = Math.round((Math.random() - 0.48) * Math.max(4, s.price * 0.08));
      s.price = Math.max(20, s.price + delta);
    });
    if (state.activityOpen === 'stocks') renderStockTerminal();
  }, 1500);
}

const BEAT_PADS = [
  { key: '1', label: 'SUB KICK', kind: 'dj' },
  { key: '2', label: 'CRISP SNARE', kind: 'metal' },
  { key: '3', label: 'HI-HAT', kind: 'arcade' },
  { key: '4', label: '808 DROP', kind: 'foghorn' },
  { key: '5', label: 'JAZZ CHORD', kind: 'jazz' },
  { key: '6', label: 'ANALOG SYNTH', kind: 'synth' },
  { key: '7', label: 'BELL CHIME', kind: 'bell' },
  { key: '8', label: 'CYBER PULSE', kind: 'dj' }
];

function triggerBeatPad(idx) {
  const pad = BEAT_PADS[idx];
  if (!pad) return;
  world.triggerClubPulse();
  if (pad.kind === 'metal') audio.playMetalClank();
  else if (pad.kind === 'foghorn') audio.playFoghorn();
  else if (pad.kind === 'bell') audio.playServiceBell();
  else audio.playSynthChord(pad.kind);
  const el = document.querySelector(`.beat-pad[data-idx="${idx}"]`);
  if (el) {
    el.classList.add('is-lit');
    setTimeout(() => el.classList.remove('is-lit'), 160);
  }
}

function openBeatPadStudio() {
  clearHeldKeys();
  state.activityOpen = 'beatpad';
  audio.setMusicPaused(true);
  const grid = document.getElementById('beatPadGrid');
  if (grid && !grid.children.length) {
    BEAT_PADS.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'beat-pad';
      btn.dataset.idx = String(idx);
      btn.innerHTML = `<kbd>${p.key}</kbd><span>${p.label}</span>`;
      btn.addEventListener('click', () => triggerBeatPad(idx));
      grid.appendChild(btn);
    });
  }
  document.getElementById('beatPadModal').hidden = false;
}

const arcadeState = { pos: 0, dir: 1, speed: 1.15, score: 0, best: 0, zoneStart: 40, zoneWidth: 20 };

function openArcadeCabinet() {
  clearHeldKeys();
  state.activityOpen = 'arcade';
  arcadeState.score = 0;
  arcadeState.speed = 1.15;
  arcadeState.zoneStart = 38;
  arcadeState.zoneWidth = 22;
  document.getElementById('arcadeScoreVal').textContent = '0';
  document.getElementById('arcadeBestVal').textContent = String(arcadeState.best);
  document.getElementById('arcadeTargetZone').style.left = `${arcadeState.zoneStart}%`;
  document.getElementById('arcadeTargetZone').style.width = `${arcadeState.zoneWidth}%`;
  document.getElementById('arcadeStatus').textContent = 'PRESS SPACE OR CLICK LOCK SIGNAL INSIDE THE CYAN ZONE (+25 CR PER HIT!)';
  document.getElementById('arcadeModal').hidden = false;
}

function hitArcadeReflex() {
  if (state.activityOpen !== 'arcade') return;
  const hit = arcadeState.pos >= arcadeState.zoneStart && arcadeState.pos <= (arcadeState.zoneStart + arcadeState.zoneWidth);
  if (hit) {
    arcadeState.score += 100;
    arcadeState.best = Math.max(arcadeState.best, arcadeState.score);
    arcadeState.speed = Math.min(2.6, arcadeState.speed + 0.14);
    arcadeState.zoneStart = 12 + Math.floor(Math.random() * 62);
    arcadeState.zoneWidth = Math.max(12, 22 - Math.floor(arcadeState.score / 200) * 2);
    let crNote = '';
    if (!state.claimedRewards.has('arcade-reflex')) {
      state.claimedRewards.add('arcade-reflex');
      quests.credits += 25;
      updateQuestTrackerUI();
      saveGameProgress(false);
      crNote = '+25 CR FIRST-TIME BONUS · ';
    }
    audio.playSynthChord('arcade');
    document.getElementById('arcadeScoreVal').textContent = String(arcadeState.score);
    document.getElementById('arcadeBestVal').textContent = String(arcadeState.best);
    document.getElementById('arcadeTargetZone').style.left = `${arcadeState.zoneStart}%`;
    document.getElementById('arcadeTargetZone').style.width = `${arcadeState.zoneWidth}%`;
    document.getElementById('arcadeStatus').textContent = `DIRECT HIT!! ${crNote}STREAK ${arcadeState.score} PTS!`;
  } else {
    arcadeState.score = 0;
    arcadeState.speed = 1.15;
    audio.playMetalClank();
    document.getElementById('arcadeScoreVal').textContent = '0';
    document.getElementById('arcadeStatus').textContent = 'MISSED THE SIGNAL — STREAK RESET! TRY AGAIN!';
  }
}

function closeAllActivities() {
  const wasBeatPad = state.activityOpen === 'beatpad';
  state.activityOpen = null;
  if (wasBeatPad) audio.setMusicPaused(false);
  if (stockTickInterval) { clearInterval(stockTickInterval); stockTickInterval = null; }
  ['stockModal', 'beatPadModal', 'arcadeModal'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  });
}

function triggerInteriorProp(prop) {
  if (!prop) return;
  if (prop.actionType === 'food' && prop.foodId && world.servedFoods[prop.foodId]) {
    const f = world.servedFoods[prop.foodId];
    if (!f.served) {
      f.served = true;
      f.node.visible = true;
      audio.playServiceBell();
      announcePA(prop.message || `Served fresh ${prop.dishName} right onto the counter!`);
      return;
    } else {
      f.served = false;
      f.node.visible = false;
      const dishKey = `hp-boost-interior-${state.activeInterior?.interiorId || 'room'}-${prop.dishName || prop.label}`;
      if (!state.claimedRewards.has(dishKey)) {
        state.claimedRewards.add(dishKey);
        state.hp = Math.min(500, state.hp + 50);
        if (state.energy < 100) state.energy = 100;
        state.exhausted = false;
        updateHealthUI();
        updateEnergyUI();
        saveGameProgress(false);
        audio.playValidatorBeep();
        announcePA(`Enjoyed the ${prop.dishName}! +50 HP (Now ${Math.round(state.hp)}/100 HP — one-time bonus claimed).`);
      } else {
        if (state.hp < 100) state.hp = 100;
        if (state.energy < 100) state.energy = 100;
        state.exhausted = false;
        updateHealthUI();
        updateEnergyUI();
        audio.playValidatorBeep();
        announcePA(`Enjoyed the ${prop.dishName}! (One-time bonus HP for this dish already claimed.)`);
      }
      return;
    }
  } else if (prop.actionType === 'stocks') {
    openStockTerminal();
    return;
  } else if (prop.actionType === 'beatpad') {
    openBeatPadStudio();
    return;
  } else if (prop.actionType === 'arcade-game') {
    openArcadeCabinet();
    return;
  } else if (prop.actionType === 'stars') {
    const discoveries = ['Andromeda Spiral Core', 'Orion Alpine Nebula', 'Aurora Borealis Magnetosphere', 'Cygnus Pulsar Cluster', 'Vega Ice Halo'];
    const pick = discoveries[Math.floor(Math.random() * discoveries.length)];
    audio.playSynthChord('synth');
    if (!state.claimedRewards.has('glacier-stars')) {
      state.claimedRewards.add('glacier-stars');
      quests.credits += 40;
      updateQuestTrackerUI();
      saveGameProgress(false);
      announcePA(`Glacier Observatory Discovery: Charted ${pick}! (+40 CR one-time reward)`);
    } else {
      announcePA(`Glacier Observatory: Observed ${pick} through the alpine lens.`);
    }
    playableModals.openLens('aurora');
    return;
  } else if (prop.actionType === 'boost') {
    const boostKey = `hp-boost-prop-${state.activeInterior?.interiorId || 'room'}-${prop.label || 'boost'}`;
    if (!state.claimedRewards.has(boostKey)) {
      state.claimedRewards.add(boostKey);
      state.hp = Math.min(500, state.hp + 50);
      saveGameProgress(false);
    } else if (state.hp < 100) {
      state.hp = 100;
    }
    if (state.energy < 100) state.energy = 100;
    state.exhausted = false;
    updateHealthUI();
    updateEnergyUI();
  } else if (prop.actionType === 'arcade') {
    if (!state.claimedRewards.has('interior-arcade')) {
      state.claimedRewards.add('interior-arcade');
      quests.credits += 15;
      updateQuestTrackerUI();
      saveGameProgress(false);
    }
  } else if (prop.actionType === 'bowling') {
    startLiveActivity('bowling');
    return;
  } else if (prop.actionType === 'billiards') {
    world.triggerBilliardsBreak();
    audio.playMetalClank();
    announcePA(prop.message || 'CRACK! Clean 8-ball break — billiard balls scatter across the felt!');
    return;
  } else if (prop.actionType === 'swim' && prop.poolBounds) {
    startLiveActivity('swim', { pool: prop.poolBounds });
    return;
  } else if (prop.actionType === 'cinema') {
    world.cycleCinemaReel();
  } else if (prop.actionType === 'dj') {
    world.triggerClubPulse();
    if (prop.id === 'aurora-dj') {
      openBeatPadStudio();
      return;
    }
  }

  switch (prop.sfx) {
    case 'bell': audio.playServiceBell(); break;
    case 'foghorn': audio.playFoghorn(); break;
    case 'bowling': audio.playBowlingStrike(); break;
    case 'splash': audio.playWaterSplash(); break;
    case 'jazz': audio.playSynthChord('jazz'); break;
    case 'synth': audio.playSynthChord('synth'); break;
    case 'arcade': audio.playSynthChord('arcade'); break;
    case 'dj': audio.playSynthChord('dj'); break;
    case 'metal': audio.playMetalClank(); break;
    case 'elevator': audio.playElevatorRide(); break;
    default: audio.playValidatorBeep(); break;
  }
  announcePA(prop.message || prop.label);
}

/* ============================================================================
   LIVE 3D PLAYABLE ACTIVITIES ENGINE (ARCHERY, BOWLING, SWIMMING, FISHING,
   AXE-THROW, SNOWBALL, CYBER-DRONE, SNOWMAN, COIN TOSS, FOGHORN, MODALS)
   ============================================================================ */
const playableModals = initPlayableActivityModals({ audio, announcePA });

function setLiveMeterVisual(val) {
  const pct = `${Math.round(clamp(val, 0, 1) * 100)}%`;
  const fill = document.getElementById('liveActMeterFill');
  if (fill) fill.style.width = pct;
  const needle = document.getElementById('liveActNeedle');
  if (needle) needle.style.left = pct;
}

function syncLiveActHud({ theme, title, scoreText, status, controls, showMeter = true, meter = 0, sweetLeft = 72, sweetWidth = 16 }) {
  const hud = document.getElementById('liveActivityHud');
  if (!hud) return;
  hud.hidden = false;
  if (theme) {
    hud.classList.remove('theme-archery', 'theme-bowling', 'theme-range', 'theme-water');
    hud.classList.add(theme);
  }
  const titleEl = document.getElementById('liveActTitle');
  const scoreEl = document.getElementById('liveActScore');
  const statusEl = document.getElementById('liveActStatus');
  const controlsEl = document.getElementById('liveActControls');
  if (title !== undefined && titleEl) titleEl.textContent = title;
  if (scoreText !== undefined && scoreEl) scoreEl.textContent = scoreText;
  if (status !== undefined && statusEl) statusEl.textContent = status;
  if (controls !== undefined && controlsEl) controlsEl.textContent = controls;
  const wrap = document.getElementById('liveActMeterWrap');
  if (wrap) wrap.hidden = !showMeter;
  setLiveMeterVisual(meter);
  const sweet = document.getElementById('liveActSweet');
  if (sweet) {
    sweet.style.left = `${sweetLeft}%`;
    sweet.style.width = `${sweetWidth}%`;
    sweet.hidden = sweetWidth <= 0;
  }
}

function startLiveActivity(kind, opts = {}) {
  const la = state.liveAct;
  if (la.active) exitLiveActivity();
  la.active = true;
  la.kind = kind;
  la.score = 0;
  la.shots = 0;
  la.aim = 0;
  la.meter = 0;
  la.meterDir = 1;
  la.charging = false;
  la.releaseTimer = 0;
  la.splashTimer = 0;
  la.rippleTimer = 0;
  la.rollingLock = false;
  la.pool = opts.pool || null;
  state.player.flying = false;
  state.player.velY = 0;
  const rig = playerRigs[state.charId];

  if (kind === 'swim' && la.pool) {
    const p = la.pool;
    state.player.pos.x = (p.minX + p.maxX) * 0.5;
    state.player.pos.y = p.waterY;
    state.player.pos.z = (p.minZ + p.maxZ) * 0.5;
    state.player.yaw = 0;
    rig.setActivityProp('none');
    audio.playWaterSplash();
    world.spawnWaterRipple(state.player.pos.x, p.waterY + 0.08, state.player.pos.z, p.color || '#2dd4bf');
    syncLiveActHud({
      theme: 'theme-water',
      title: p.name || 'Rooftop Pool',
      scoreText: 'SWIMMING',
      status: '',
      controls: 'WASD Swim · SPACE Splash · E / ESC Out',
      showMeter: false
    });
  } else if (kind === 'archery') {
    state.player.pos.x = 25.2;
    state.player.pos.y = 0;
    state.player.pos.z = -14.0;
    state.player.yaw = Math.PI * 0.5;
    rig.setActivityProp('bow');
    world.setRangeGuide(true, 29.42, 1.15, -14.0, 0);
    syncLiveActHud({
      theme: 'theme-archery',
      title: 'Orchard Archery',
      scoreText: '0 PTS',
      status: '',
      controls: 'A/D Aim · Hold SPACE Draw · ESC Leave',
      showMeter: true, meter: 0, sweetLeft: 74, sweetWidth: 16
    });
  } else if (kind === 'axe-throw') {
    state.player.pos.x = 22.0;
    state.player.pos.y = 0;
    state.player.pos.z = 2146;
    state.player.yaw = Math.PI * 0.5;
    rig.setActivityProp('axe');
    world.setRangeGuide(true, 25.86, 1.25, 2146, 0);
    syncLiveActHud({
      theme: 'theme-range',
      title: 'Timber Axe Range',
      scoreText: '0 PTS',
      status: '',
      controls: 'A/D Aim · Hold SPACE Throw · ESC Leave',
      showMeter: true, meter: 0, sweetLeft: 72, sweetWidth: 16
    });
  } else if (kind === 'snowball') {
    state.player.pos.x = -14.8;
    state.player.pos.y = 0;
    state.player.pos.z = 2504;
    state.player.yaw = -Math.PI * 0.5;
    rig.setActivityProp('snowball');
    world.setRangeGuide(true, -19.2, 1.25, 2504, 0);
    syncLiveActHud({
      theme: 'theme-range',
      title: 'Alpine Targets',
      scoreText: '0 PTS',
      status: '',
      controls: 'A/D Aim · Hold SPACE Pitch · ESC Leave',
      showMeter: true, meter: 0, sweetLeft: 70, sweetWidth: 18
    });
  } else if (kind === 'bowling') {
    state.player.pos.x = 500 - 4.2;
    state.player.pos.y = 0.08;
    state.player.pos.z = 1290 + 3.65;
    state.player.yaw = Math.PI;
    rig.setActivityProp('bowling');
    world.setBowlingGuide(true, 0);
    syncLiveActHud({
      theme: 'theme-bowling',
      title: 'Lane 1 Bowling',
      scoreText: '0 PINS',
      status: '',
      controls: 'A/D Line Up · Hold SPACE Roll · ESC Leave',
      showMeter: true, meter: 0, sweetLeft: 74, sweetWidth: 16
    });
  } else if (kind === 'fish-harbor' || kind === 'fish-aurora') {
    rig.setActivityProp('rod');
    la.fishPhase = 'wait';
    la.fishTimer = 2.0 + Math.random() * 2.4;
    la.fishProgress = 0;
    const isAurora = kind === 'fish-aurora';
    const bx = isAurora ? 36.2 : 33.4;
    const bz = isAurora ? 4200 : 1080;
    const by = isAurora ? -0.35 : -0.35;
    state.player.yaw = Math.PI * 0.5;
    world.setFishingBobber(true, bx, by, bz, false);
    world.spawnWaterRipple(bx, by + 0.04, bz, '#38bdf8');
    audio.playWaterSplash();
    syncLiveActHud({
      theme: 'theme-water',
      title: isAurora ? 'Aurora Pier Fishing' : 'Harbor Fishing',
      scoreText: '0 CAUGHT',
      status: 'LINE CAST',
      controls: 'Tap SPACE on Bite · ESC Pack Rod',
      showMeter: true, meter: 0, sweetLeft: 0, sweetWidth: 0
    });
  } else if (kind === 'cyber-drone') {
    rig.setActivityProp('none');
    la.drone = { x: 14.5, y: 2.0, z: 3116.5, yaw: Math.PI, passedNorth: false };
    state.player.yaw = Math.PI;
    world.setCyberDrone(true, la.drone.x, la.drone.y, la.drone.z, la.drone.yaw, 0, 0);
    audio.playSynthChord('dj');
    syncLiveActHud({
      kicker: 'NORTHSTAR GATEWAY · LIVE 3D DRONE',
      title: 'Cyber-Drone Neon Gate Flight',
      scoreText: 'GATE PASSES 0',
      status: 'Drone airborne! Fly straight through the glowing cyan Neon Gate!',
      controls: 'WASD Steer Drone · SPACE Climb · C Descend · ESC Land',
      showMeter: false
    });
  } else if (kind === 'snowman') {
    rig.setActivityProp('none');
    state.player.yaw = Math.atan2(-16.5 - state.player.pos.x, 2518 - state.player.pos.z);
    syncLiveActHud({
      kicker: 'MOUNTAIN TERRAIN · LIVE SCULPTING',
      title: 'Alpine Snowman Builder',
      scoreText: `STAGE ${la.snowmanLevel}/3`,
      status: 'Press SPACE to sculpt coal eyes, carrot nose, scarf, stick arms & top hat onto the 3D snowman!',
      controls: 'SPACE Add Snowman Detail · ESC Done',
      showMeter: true, meter: la.snowmanLevel / 3, sweetLeft: 0, sweetWidth: 0
    });
  } else if (kind === 'fountain-wish') {
    rig.setActivityProp('coin');
    state.player.yaw = Math.atan2(42.0 - state.player.pos.x, 1485 - state.player.pos.z);
    syncLiveActHud({
      kicker: 'DOWNTOWN CENTRAL · FOUNTAIN',
      title: 'Lucky Coin Toss',
      scoreText: 'WISHES 0',
      status: 'Hold SPACE to charge your coin toss and release to arc it into the fountain!',
      controls: 'Hold SPACE Charge & Release Toss · ESC Exit',
      showMeter: true, meter: 0, sweetLeft: 62, sweetWidth: 24
    });
  } else if (kind === 'foghorn') {
    rig.setActivityProp('none');
    state.player.yaw = Math.PI * 0.5;
    syncLiveActHud({
      kicker: 'HARBOR PIER · COASTAL SIGNAL',
      title: 'Harbor Brass Foghorn',
      scoreText: 'SIGNALS 0',
      status: 'Press SPACE to blast the brass foghorn across Harbor Bay and listen for ferry replies!',
      controls: 'SPACE Blast Foghorn · ESC Exit',
      showMeter: false
    });
  } else if (kind === 'island-cannon') {
    state.player.pos.x = 190.4;
    state.player.pos.y = 0.88;
    state.player.pos.z = 1018;
    state.player.yaw = Math.PI * 0.5;
    rig.setActivityProp('none');
    world.setCannonAim(0);
    world.setRangeGuide(true, 214, 1.4, 1018, 0);
    syncLiveActHud({
      theme: 'theme-range',
      title: 'Cannon Cove Naval Range',
      scoreText: '0 PTS',
      status: 'REACH 300 PTS FOR +400 CR',
      controls: 'A/D Aim Cannon · Hold SPACE Fire · ESC Leave',
      showMeter: true, meter: 0, sweetLeft: 72, sweetWidth: 16
    });
  } else if (kind === 'island-golf') {
    state.player.pos.x = 180.0;
    state.player.pos.y = 0.96;
    state.player.pos.z = 1146;
    state.player.yaw = Math.PI * 0.5;
    rig.setActivityProp('none');
    world.setRangeGuide(true, 190.6, 1.02, 1146, 0);
    syncLiveActHud({
      theme: 'theme-water',
      title: 'Coastal Mini-Golf',
      scoreText: '0 HOLES',
      status: 'SINK A HOLE-IN-ONE FOR +350 CR',
      controls: 'A/D Aim Putt · Hold SPACE Putt · ESC Leave',
      showMeter: true, meter: 0, sweetLeft: 74, sweetWidth: 14
    });
  } else if (kind === 'island-ring') {
    state.player.pos.x = 115.2;
    state.player.pos.y = 0.88;
    state.player.pos.z = 1184;
    state.player.yaw = Math.PI * 0.5;
    rig.setActivityProp('coin');
    world.setRangeGuide(true, 119.5, 1.75, 1184, 0);
    syncLiveActHud({
      theme: 'theme-archery',
      title: 'Driftwood Ring-Toss',
      scoreText: '0 PTS',
      status: 'REACH 200 PTS FOR +300 CR',
      controls: 'A/D Aim Posts · Hold SPACE Toss · ESC Leave',
      showMeter: true, meter: 0, sweetLeft: 70, sweetWidth: 18
    });
  } else if (kind === 'eat') {
    rig.setActivityProp('none');
    la.eatTimer = 2.0;
    la.eatMsg = opts.msg || 'Refreshed! Health & Sprint Energy restored.';
    if (typeof opts.hpAdd === 'number' && opts.hpAdd > 0) {
      state.hp = Math.min(500, state.hp + opts.hpAdd);
    } else if (state.hp < 100) {
      state.hp = 100;
    }
    if (state.energy < 100) state.energy = 100;
    state.exhausted = false;
    updateHealthUI();
    updateEnergyUI();
    audio.playServiceBell();
    const hpTxt = state.hp > 100 ? `HP ${Math.round(state.hp)}/100` : `HP ${Math.round(state.hp)}`;
    syncLiveActHud({
      kicker: 'REFRESHMENT',
      title: opts.title || 'Enjoying Treat',
      scoreText: opts.scoreText || `${hpTxt} · ENERGY ${Math.round(state.energy)}`,
      status: la.eatMsg,
      controls: 'Enjoying... (Auto-finishes or press ESC)',
      showMeter: true, meter: 1, sweetLeft: 0, sweetWidth: 0
    });
  }
}

function exitLiveActivity() {
  const la = state.liveAct;
  if (!la.active) return;
  const rig = playerRigs[state.charId];
  if (la.kind === 'swim' && la.pool) {
    state.player.pos.x = la.pool.exitX;
    state.player.pos.y = 0.08;
    state.player.pos.z = la.pool.exitZ;
    audio.playWaterSplash();
  }
  rig.setActivityProp('none');
  world.setRangeGuide(false);
  world.setBowlingGuide(false);
  world.setFishingBobber(false);
  world.setCyberDrone(false);
  la.active = false;
  la.kind = null;
  la.charging = false;
  la.pool = null;
  const hud = document.getElementById('liveActivityHud');
  if (hud) hud.hidden = true;
}

function handleLiveActKeyDown(code, repeat) {
  const la = state.liveAct;
  if (!la.active) return false;
  if (code === 'Escape' || (code === 'KeyE' && la.kind === 'swim')) {
    exitLiveActivity();
    return true;
  }
  if (code === 'Space' && !repeat) {
    if (la.kind === 'swim') {
      la.splashTimer = 0.55;
      audio.playWaterSplash();
      world.spawnWaterRipple(state.player.pos.x, (la.pool?.waterY || 0.4) + 0.08, state.player.pos.z, la.pool?.color || '#38bdf8');
      return true;
    }
    if ((la.kind === 'archery' || la.kind === 'axe-throw' || la.kind === 'snowball' || la.kind === 'bowling' || la.kind === 'fountain-wish' || la.kind === 'island-cannon' || la.kind === 'island-golf' || la.kind === 'island-ring') && !la.charging && !la.rollingLock) {
      la.charging = true;
      la.meter = 0.08;
      la.meterDir = 1;
      return true;
    }
    if (la.kind === 'fish-harbor' || la.kind === 'fish-aurora') {
      if (la.fishPhase === 'bite') {
        la.fishProgress = Math.min(1, la.fishProgress + 0.24);
        audio.playWaterSplash();
        const isAurora = la.kind === 'fish-aurora';
        world.spawnWaterRipple(isAurora ? 36.2 : 33.4, -0.31, isAurora ? 4200 : 1080, '#67e8f9');
        if (la.fishProgress >= 1) {
          la.score += 1;
          la.fishPhase = 'wait';
          la.fishTimer = 2.4 + Math.random() * 2.2;
          la.fishProgress = 0;
          const catches = isAurora
            ? ['Luminous Aurora Trout', 'Arctic Silver Salmon', 'Iridescent Glacial Koi']
            : ['Harbor Striped Bass', 'Atlantic Silver Salmon', 'Golden Pier Snapper'];
          const caught = catches[Math.floor(Math.random() * catches.length)];
          audio.playServiceBell();
          world.setFishingBobber(true, isAurora ? 36.2 : 33.4, -0.35, isAurora ? 4200 : 1080, false);
          syncLiveActHud({ scoreText: `CATCHES ${la.score}`, status: `LANDED A ${caught.toUpperCase()}! Released back — waiting for next bite...`, meter: 0 });
          announcePA(`Reeled in a ${caught}!`);
        }
      } else {
        syncLiveActHud({ status: 'Wait until the bobber plunges with a bite before reeling!' });
      }
      return true;
    }
    if (la.kind === 'snowman') {
      la.snowmanLevel = (la.snowmanLevel % 3) + 1;
      la.releaseTimer = 0.65;
      world.upgradeSnowman(la.snowmanLevel);
      audio.playServiceBell();
      const stageNames = ['', 'Added coal eyes & carrot nose!', 'Wrapped bright red scarf & stick arms!', 'Crowned with classic Alpine Top Hat!'];
      syncLiveActHud({ scoreText: `STAGE ${la.snowmanLevel}/3`, status: stageNames[la.snowmanLevel], meter: la.snowmanLevel / 3 });
      return true;
    }
    if (la.kind === 'foghorn') {
      la.score += 1;
      audio.playFoghorn();
      world.spawnWaterRipple(22.0, 1.85, 1094, '#fbbf24');
      syncLiveActHud({ scoreText: `SIGNALS ${la.score}`, status: 'BWOOOONG!! Passing Harbor Bay ferries echo back across the water!' });
      return true;
    }
  }
  return false;
}

function handleLiveActKeyUp(code) {
  const la = state.liveAct;
  if (!la.active || code !== 'Space' || !la.charging) return;
  la.charging = false;
  la.releaseTimer = 0.65;
  la.shots += 1;
  const power = la.meter;
  const px = state.player.pos.x;
  const py = state.player.pos.y + 1.38;
  const pz = state.player.pos.z;

  if (la.kind === 'archery') {
    const sweetErr = Math.abs(power - 0.82);
    const targetZ = -14.0 + la.aim;
    const nearestCenterZ = [-16.2, -14.0, -11.8].reduce((a, b) => (Math.abs(b - targetZ) < Math.abs(a - targetZ) ? b : a));
    const spreadY = (sweetErr * 1.1) * (Math.random() > 0.5 ? 1 : -1);
    const hitY = clamp(1.15 + spreadY, 0.55, 1.72);
    const hitZ = targetZ + (Math.random() - 0.5) * sweetErr * 0.6;
    audio.playValidatorBeep();
    world.spawnActivityProjectile('arrow', { x: px + 0.4, y: py, z: pz }, { x: 29.46, y: hitY, z: hitZ }, () => {
      const distFromBull = Math.hypot(hitY - 1.15, hitZ - nearestCenterZ);
      let pts = 0;
      let msg = 'Wide shot — adjust aim with A/D and release in the gold zone!';
      if (distFromBull < 0.22) { pts = 100; msg = 'GOLD-RING BULLSEYE!! (+100 pts)'; }
      else if (distFromBull < 0.42) { pts = 50; msg = 'RED RING HIT! (+50 pts)'; }
      else if (distFromBull < 0.62) { pts = 20; msg = 'Outer target hit! (+20 pts)'; }
      la.score += pts;
      audio.playBowlingStrike();
      syncLiveActHud({ scoreText: `SCORE ${la.score}`, status: msg, meter: 0 });
    });
  } else if (la.kind === 'axe-throw') {
    const sweetErr = Math.abs(power - 0.80);
    const hitY = clamp(1.25 + (sweetErr * 1.2) * (Math.random() > 0.5 ? 1 : -1), 0.5, 1.9);
    const hitZ = 2146 + la.aim;
    audio.playValidatorBeep();
    world.spawnActivityProjectile('axe', { x: px + 0.35, y: py, z: pz }, { x: 25.92, y: hitY, z: hitZ }, () => {
      const d = Math.hypot(hitY - 1.25, hitZ - 2146);
      const pts = d < 0.30 ? 100 : (d < 0.65 ? 50 : 15);
      la.score += pts;
      audio.playBowlingStrike();
      syncLiveActHud({ scoreText: `SCORE ${la.score}`, status: pts === 100 ? 'DEAD-CENTER AXE STICK!! (+100 pts)' : `Solid timber stick! (+${pts} pts)`, meter: 0 });
    });
  } else if (la.kind === 'snowball') {
    const sweetErr = Math.abs(power - 0.79);
    const hitY = clamp(1.25 + (sweetErr * 1.1) * (Math.random() > 0.5 ? 1 : -1), 0.5, 1.9);
    const hitZ = 2504 + la.aim;
    world.spawnActivityProjectile('snowball', { x: px - 0.35, y: py, z: pz }, { x: -19.2, y: hitY, z: hitZ }, () => {
      const d = Math.hypot(hitY - 1.25, hitZ - 2504);
      const pts = d < 0.35 ? 100 : (d < 0.75 ? 50 : 20);
      la.score += pts;
      audio.playBowlingStrike();
      syncLiveActHud({ scoreText: `SCORE ${la.score}`, status: pts === 100 ? 'ALPINE BULLSEYE SMASH!! (+100 pts)' : `Nice snowball hit! (+${pts} pts)`, meter: 0 });
    });
  } else if (la.kind === 'fountain-wish') {
    const tx = 42.0 + (Math.random() - 0.5) * 1.6;
    const tz = 1485 + (Math.random() - 0.5) * 1.6;
    world.spawnActivityProjectile('coin', { x: px, y: py, z: pz }, { x: tx, y: 0.78, z: tz }, () => {
      la.score += 1;
      audio.playWaterSplash();
      audio.playServiceBell();
      syncLiveActHud({ scoreText: `WISHES ${la.score}`, status: 'SPLASH! Your golden coin shimmered into the Central Fountain!', meter: 0 });
    });
  } else if (la.kind === 'island-cannon') {
    const sweetErr = Math.abs(power - 0.80);
    const targetZ = 1018 + la.aim;
    const hitX = 214 + (power - 0.80) * 18;
    const hitZ = targetZ + (Math.random() - 0.5) * sweetErr * 2.5;
    audio.playFoghorn();
    world.spawnActivityProjectile('cannonball', { x: 193.0, y: 1.95, z: 1018 }, { x: hitX, y: 0.25, z: hitZ }, () => {
      const buoys = [{ x: 214, z: 1013 }, { x: 218, z: 1018 }, { x: 214, z: 1023 }];
      let minD = Infinity;
      for (const b of buoys) minD = Math.min(minD, Math.hypot(hitX - b.x, hitZ - b.z));
      const pts = minD < 2.2 ? 150 : (minD < 4.5 ? 75 : 0);
      la.score += pts;
      audio.playWaterSplash();
      if (pts > 0) audio.playBowlingStrike();
      let msg = pts === 150 ? 'DIRECT BUOY HIT!! +150 PTS' : (pts === 75 ? 'SPLASH HIT! +75 PTS' : 'SPLASH MISS');
      if (la.score >= 300 && !state.claimedRewards.has('island-cannon-400')) {
        state.claimedRewards.add('island-cannon-400');
        quests.credits += 400;
        updateQuestTrackerUI();
        saveGameProgress(false);
        audio.playSynthChord('dj');
        msg = 'CANNON CHALLENGE COMPLETE!! +400 CR';
        announcePA('Cannon Cove Marksman Challenge complete! Earned +400 CR.');
      }
      syncLiveActHud({ scoreText: `${la.score} PTS`, status: msg, meter: 0 });
    });
  } else if (la.kind === 'island-golf') {
    const sweetErr = Math.abs(power - 0.81);
    const rollX = 180.8 + power * 12.1;
    const rollZ = 1146 + la.aim;
    audio.playValidatorBeep();
    world.spawnActivityProjectile('golfball', { x: 180.8, y: 1.02, z: 1146 }, { x: rollX, y: 1.02, z: rollZ }, () => {
      const holeDist = Math.hypot(rollX - 190.6, rollZ - 1146);
      if (holeDist < 0.72) {
        la.score += 1;
        audio.playServiceBell();
        let msg = 'HOLE IN ONE!!';
        if (!state.claimedRewards.has('island-golf-350')) {
          state.claimedRewards.add('island-golf-350');
          quests.credits += 350;
          updateQuestTrackerUI();
          saveGameProgress(false);
          audio.playSynthChord('dj');
          msg = 'HOLE IN ONE!! +350 CR CHALLENGE WON!';
          announcePA('Mini-Golf Atoll Hole-in-One Challenge complete! Earned +350 CR.');
        }
        syncLiveActHud({ scoreText: `${la.score} HOLES`, status: msg, meter: 0 });
      } else {
        const msg = sweetErr < 0.14 ? `SO CLOSE! (${holeDist.toFixed(1)}m from cup)` : (rollX > 190.6 ? 'TOO STRONG — PAST THE CUP' : 'SHORT OF THE CUP');
        syncLiveActHud({ scoreText: `${la.score} HOLES`, status: msg, meter: 0 });
      }
    });
  } else if (la.kind === 'island-ring') {
    const sweetErr = Math.abs(power - 0.79);
    const hitZ = 1184 + la.aim + (Math.random() - 0.5) * sweetErr * 1.4;
    const hitX = 119.5 + (power - 0.79) * 3.0;
    audio.playValidatorBeep();
    world.spawnActivityProjectile('ring', { x: px + 0.3, y: py, z: pz }, { x: hitX, y: 1.55, z: hitZ }, () => {
      const posts = [1181, 1184, 1187];
      let minD = Infinity;
      for (const pzPost of posts) minD = Math.min(minD, Math.hypot(hitX - 119.5, hitZ - pzPost));
      const pts = minD < 0.45 ? 100 : (minD < 0.95 ? 50 : 0);
      la.score += pts;
      if (pts > 0) audio.playServiceBell(); else audio.playMetalClank();
      let msg = pts === 100 ? 'RINGER!! +100 PTS' : (pts === 50 ? 'RIM BOUNCE +50 PTS' : 'WIDE TOSS');
      if (la.score >= 200 && !state.claimedRewards.has('island-ring-300')) {
        state.claimedRewards.add('island-ring-300');
        quests.credits += 300;
        updateQuestTrackerUI();
        saveGameProgress(false);
        audio.playSynthChord('dj');
        msg = 'RING-TOSS CHALLENGE COMPLETE!! +300 CR';
        announcePA('Sunset Reef Ring-Toss Challenge complete! Earned +300 CR.');
      }
      syncLiveActHud({ scoreText: `${la.score} PTS`, status: msg, meter: 0 });
    });
  } else if (la.kind === 'bowling') {
    la.rollingLock = true;
    const rig = playerRigs[state.charId];
    rig.setActivityProp('none'); // Ball leaves hand and rolls down Lane 1!
    const hook = (power - 0.82) * 0.55;
    syncLiveActHud({ status: 'Ball rolling down Lane 1...', meter: power });
    world.triggerBowlingRoll(la.aim, hook, power, (knocked, isStrike, isGutter) => {
      la.score += knocked;
      if (isGutter) {
        audio.playMetalClank();
        syncLiveActHud({ scoreText: `PINS ${la.score} · ROLL ${la.shots}`, status: 'GUTTER BALL! Adjust aim with A/D and try again!' });
      } else if (isStrike) {
        audio.playBowlingStrike();
        syncLiveActHud({ scoreText: `PINS ${la.score} · ROLL ${la.shots}`, status: 'STRIKE!! All 10 pins exploded down Lane 1!' });
      } else {
        audio.playBowlingStrike();
        syncLiveActHud({ scoreText: `PINS ${la.score} · ROLL ${la.shots}`, status: `Knocked down ${knocked} pins! Line up for the next roll.` });
      }
      setTimeout(() => {
        la.rollingLock = false;
        if (state.liveAct.active && state.liveAct.kind === 'bowling') {
          playerRigs[state.charId].setActivityProp('bowling');
          world.setBowlingGuide(true, la.aim);
        }
      }, 2100);
    });
  }
}

function updateLiveActivity(dt) {
  const la = state.liveAct;
  const rig = playerRigs[state.charId];
  if (la.releaseTimer > 0) la.releaseTimer = Math.max(0, la.releaseTimer - dt);
  if (la.splashTimer > 0) la.splashTimer = Math.max(0, la.splashTimer - dt);

  let fInput = 0, rInput = 0;
  if (state.keys['KeyW'] || state.keys['ArrowUp']) fInput += 1;
  if (state.keys['KeyS'] || state.keys['ArrowDown']) fInput -= 1;
  if (state.keys['KeyD'] || state.keys['ArrowRight']) rInput += 1;
  if (state.keys['KeyA'] || state.keys['ArrowLeft']) rInput -= 1;
  if (state.touchJoy.active) {
    fInput += -state.touchJoy.y;
    rInput += state.touchJoy.x;
  }

  if (la.kind === 'swim' && la.pool) {
    const p = la.pool;
    state.hp = Math.min(100, state.hp + 25 * dt);
    if (state.energy < 100) state.energy = Math.min(100, state.energy + 35 * dt);
    state.exhausted = false;
    updateHealthUI();
    updateEnergyUI();
    const camYaw = state.cam.yaw;
    let spd = 0;
    if (fInput !== 0 || rInput !== 0) {
      const mx = Math.sin(camYaw) * fInput + Math.cos(camYaw) * rInput;
      const mz = Math.cos(camYaw) * fInput - Math.sin(camYaw) * rInput;
      const len = Math.hypot(mx, mz) || 1;
      const vx = (mx / len) * 2.55;
      const vz = (mz / len) * 2.55;
      state.player.pos.x = clamp(state.player.pos.x + vx * dt, p.minX, p.maxX);
      state.player.pos.z = clamp(state.player.pos.z + vz * dt, p.minZ, p.maxZ);
      state.player.yaw = Math.atan2(vx, vz);
      spd = 2.55;
    }
    state.player.pos.y = p.waterY;
    la.rippleTimer -= dt;
    if (la.rippleTimer <= 0) {
      la.rippleTimer = spd > 0.1 ? 0.32 : 0.78;
      world.spawnWaterRipple(state.player.pos.x, p.waterY + 0.08, state.player.pos.z, p.color || '#2dd4bf');
    }
    rig.animateActivity(dt, { mode: 'swim', speed: spd, splashing: la.splashTimer > 0 });
    return spd;
  }

  if (la.charging) {
    la.meter += la.meterDir * dt * 1.18;
    if (la.meter >= 1) { la.meter = 1; la.meterDir = -1; }
    if (la.meter <= 0.08) { la.meter = 0.08; la.meterDir = 1; }
    setLiveMeterVisual(la.meter);
  }

  if (la.kind === 'archery') {
    la.aim = clamp(la.aim + rInput * dt * 2.8, -2.55, 2.55);
    state.player.yaw = Math.atan2(29.5 - state.player.pos.x, (-14.0 + la.aim) - state.player.pos.z);
    world.setRangeGuide(true, 29.42, 1.15, -14.0 + la.aim, 0);
    rig.animateActivity(dt, { mode: 'archery', meter: la.charging ? la.meter : 0, released: la.releaseTimer > 0 });
  } else if (la.kind === 'axe-throw') {
    la.aim = clamp(la.aim + rInput * dt * 2.2, -1.1, 1.1);
    state.player.yaw = Math.atan2(25.9 - state.player.pos.x, (2146 + la.aim) - state.player.pos.z);
    world.setRangeGuide(true, 25.86, 1.25, 2146 + la.aim, 0);
    rig.animateActivity(dt, { mode: 'throw', meter: la.charging ? la.meter : 0, released: la.releaseTimer > 0 });
  } else if (la.kind === 'snowball') {
    la.aim = clamp(la.aim - rInput * dt * 2.2, -1.3, 1.3);
    state.player.yaw = Math.atan2(-19.2 - state.player.pos.x, (2504 + la.aim) - state.player.pos.z);
    world.setRangeGuide(true, -19.2, 1.25, 2504 + la.aim, 0);
    rig.animateActivity(dt, { mode: 'throw', meter: la.charging ? la.meter : 0, released: la.releaseTimer > 0 });
  } else if (la.kind === 'island-cannon') {
    la.aim = clamp(la.aim + rInput * dt * 4.5, -6.5, 6.5);
    world.setCannonAim(-la.aim * 0.045);
    world.setRangeGuide(true, 214, 1.4, 1018 + la.aim, 0);
    rig.animate(dt, 0, false, false, false, false);
  } else if (la.kind === 'island-golf') {
    la.aim = clamp(la.aim + rInput * dt * 2.2, -2.0, 2.0);
    state.player.yaw = Math.atan2(190.6 - state.player.pos.x, (1146 + la.aim) - state.player.pos.z);
    world.setRangeGuide(true, 190.6, 1.02, 1146 + la.aim, 0);
    rig.animateActivity(dt, { mode: 'throw', meter: la.charging ? la.meter : 0, released: la.releaseTimer > 0 });
  } else if (la.kind === 'island-ring') {
    la.aim = clamp(la.aim + rInput * dt * 2.8, -3.5, 3.5);
    state.player.yaw = Math.atan2(119.5 - state.player.pos.x, (1184 + la.aim) - state.player.pos.z);
    world.setRangeGuide(true, 119.5, 1.75, 1184 + la.aim, 0);
    rig.animateActivity(dt, { mode: 'throw', meter: la.charging ? la.meter : 0, released: la.releaseTimer > 0 });
  } else if (la.kind === 'bowling') {
    if (!la.rollingLock) {
      la.aim = clamp(la.aim + rInput * dt * 1.15, -0.78, 0.78);
      state.player.pos.x = 500 - 4.2 + la.aim;
      world.setBowlingGuide(true, la.aim);
    }
    rig.animateActivity(dt, { mode: 'bowl', meter: la.charging ? la.meter : 0, released: la.releaseTimer > 0 || la.rollingLock });
  } else if (la.kind === 'fish-harbor' || la.kind === 'fish-aurora') {
    const isAurora = la.kind === 'fish-aurora';
    const bx = isAurora ? 36.2 : 33.4;
    const bz = isAurora ? 4200 : 1080;
    if (la.fishPhase === 'wait') {
      la.fishTimer -= dt;
      if (la.fishTimer <= 0) {
        la.fishPhase = 'bite';
        la.fishTimer = 5.5;
        la.fishProgress = 0.15;
        world.setFishingBobber(true, bx, -0.35, bz, true);
        world.spawnWaterRipple(bx, -0.31, bz, '#facc15');
        audio.playWaterSplash();
        syncLiveActHud({ status: 'BITE!! TAP SPACE RAPIDLY TO REEL IT IN!', meter: la.fishProgress });
      }
    } else {
      la.fishTimer -= dt;
      la.fishProgress = Math.max(0, la.fishProgress - dt * 0.24);
      setLiveMeterVisual(la.fishProgress);
      if (la.fishTimer <= 0 || la.fishProgress <= 0) {
        la.fishPhase = 'wait';
        la.fishTimer = 2.4 + Math.random() * 2.2;
        world.setFishingBobber(true, bx, -0.35, bz, false);
        syncLiveActHud({ status: 'It slipped off the hook! Waiting for the next bite...', meter: 0 });
      }
    }
    rig.animateActivity(dt, { mode: 'fish', reeling: la.fishPhase === 'bite' });
  } else if (la.kind === 'cyber-drone') {
    const d = la.drone;
    const prevZ = d.z;
    d.x = clamp(d.x + rInput * dt * 6.5, 8.0, 22.0);
    d.z = clamp(d.z - fInput * dt * 7.5, 3104, 3120);
    if (state.keys['Space']) d.y = clamp(d.y + dt * 4.2, 0.8, 6.2);
    if (state.keys['KeyC']) d.y = clamp(d.y - dt * 4.2, 0.8, 6.2);
    // Check if drone flew cleanly through the glowing Neon Gate at x=14.5, z=3112, y<3.6!
    if (((prevZ > 3112 && d.z <= 3112) || (prevZ < 3112 && d.z >= 3112)) && Math.abs(d.x - 14.5) < 2.2 && d.y < 3.6) {
      la.score += 1;
      audio.playSynthChord('dj');
      syncLiveActHud({ scoreText: `GATE PASSES ${la.score}`, status: 'CLEAN NEON GATE PASS!! Loop around and fly through again!' });
    }
    world.setCyberDrone(true, d.x, d.y, d.z, Math.PI, -fInput * 0.22, -rInput * 0.28);
    rig.animate(dt, 0, false, false, false, false);
  } else if (la.kind === 'snowman') {
    rig.animateActivity(dt, { mode: la.releaseTimer > 0 ? 'sculpt' : 'idle' });
  } else if (la.kind === 'fountain-wish') {
    rig.animateActivity(dt, { mode: 'throw', meter: la.charging ? la.meter : 0, released: la.releaseTimer > 0 });
  } else if (la.kind === 'eat') {
    la.eatTimer -= dt;
    rig.animateActivity(dt, { mode: 'eat' });
    if (la.eatTimer <= 0) exitLiveActivity();
  } else {
    rig.animate(dt, 0, false, false, false, false);
  }
  return 0;
}

document.getElementById('exitLiveActBtn')?.addEventListener('click', () => {
  if (state.boatRide.active) {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }));
  } else {
    exitLiveActivity();
  }
});

/* ============================================================================
   VISUAL LOCKER, UNLOCKABLE CHARACTERS & CREDIT SHOP (KEYS U / B)
   ============================================================================ */
const LOCKER_CATEGORIES = [
  { id: 'hat', label: 'Headwear & Crowns', sub: 'Caps, fedoras, helmets & crowns' },
  { id: 'glasses', label: 'Eyewear & Shades', sub: 'Aviators & cyber visors' },
  { id: 'backGear', label: 'Back Gear & Luxury', sub: 'Jetpacks, wings, capes & guitars' },
  { id: 'chain', label: 'Jewelry & Chains', sub: '24K gold medallions' },
  { id: 'coat', label: 'Outerwear & Coats', sub: 'Jackets, trenches & parkas' },
  { id: 'shirt', label: 'Shirts & Knits', sub: 'Tees, hoodies & sweaters' },
  { id: 'scarf', label: 'Scarves & Collars', sub: 'Neckwear & rail accents' },
  { id: 'pants', label: 'Trousers & Denim', sub: 'Tailored pants & cargos' },
  { id: 'shoes', label: 'Footwear', sub: 'Boots, runners & high-tops' },
  { id: 'bag', label: 'Bags & Packs', sub: 'Backpacks & commuter briefs' },
  { id: 'preset', label: 'Full Outfit Sets', sub: 'Curated head-to-toe looks' }
];

const LOCKER_CATALOG = [
  // --- HEADWEAR & CROWNS (3D VISIBLE ON CHARACTER!) ---
  { id: 'hat-none', slot: 'hat', hatStyle: 'none', name: 'No Headwear', color: 'none', accent: '#64748b', rarity: 'common', price: 0, desc: 'Show your natural hairstyle.' },
  { id: 'hat-beanie', slot: 'hat', hatStyle: 'beanie', name: 'Alpine Knit Beanie', color: '#1e3a5f', accent: '#f59e0b', rarity: 'rare', price: 180, desc: 'Warm ribbed 3D knit beanie with cuff.' },
  { id: 'hat-cap', slot: 'hat', hatStyle: 'cap', name: 'Nowhere Street Cap', color: '#111827', accent: '#ef4444', rarity: 'rare', price: 240, desc: 'Structured 3D streetwear baseball cap.' },
  { id: 'hat-fedora', slot: 'hat', hatStyle: 'fedora', name: 'Midtown Noir Fedora', color: '#1e293b', accent: '#fbbf24', rarity: 'epic', price: 520, desc: 'Classic wide-brim transit fedora with gold band.' },
  { id: 'hat-helmet', slot: 'hat', hatStyle: 'helmet', name: 'Northstar Cyber Helmet', color: '#0f172a', accent: '#22d3ee', rarity: 'epic', price: 980, questUnlock: 'iron-commuter-marathon', questName: 'Grand Twin-City Iron Marathon', desc: 'Full 3D neon-visor futuristic helmet.' },
  { id: 'hat-tophat', slot: 'hat', hatStyle: 'tophat', name: 'Executive Velvet Top Hat', color: '#18181b', accent: '#fbbf24', rarity: 'legendary', price: 1650, desc: 'Tall 3D velvet top hat with gilded satin ribbon.' },
  { id: 'hat-crown', slot: 'hat', hatStyle: 'crown', name: '24K Sovereign Gold Crown', color: '#fbbf24', accent: '#ef4444', rarity: 'legendary', price: 2800, questUnlock: 'nowhere-legend', questName: 'Nowhere Line Grandmaster', desc: 'Solid 24K gold 3D crown set with a glowing ruby.' },

  // --- EYEWEAR & SHADES (3D VISIBLE ON CHARACTER!) ---
  { id: 'glasses-none', slot: 'glasses', glassStyle: 'none', name: 'No Eyewear', color: 'none', accent: '#64748b', rarity: 'common', price: 0, desc: 'Unequip sunglasses or visors.' },
  { id: 'glasses-aviators', slot: 'glasses', glassStyle: 'aviators', name: 'Gold Aviator Shades', color: '#0f172a', accent: '#fbbf24', rarity: 'rare', price: 340, desc: '3D gold-bridge dark aviator sunglasses.' },
  { id: 'glasses-neon', slot: 'glasses', glassStyle: 'neon-shades', name: 'Northstar Cyber Visor', color: '#22d3ee', accent: '#ec4899', rarity: 'epic', price: 620, desc: 'Glowing 3D cyan wraparound AR visor.' },
  { id: 'glasses-gold', slot: 'glasses', glassStyle: 'gold-frames', name: '24K Vintage Wire Frames', color: '#fbbf24', accent: '#fef08a', rarity: 'epic', price: 780, questUnlock: 'high-roller-mogul', questName: 'High-Roller Building Mogul', desc: 'Polished 3D gold round frames.' },

  // --- BACK GEAR & LUXURY WEARABLES (3D VISIBLE ON BACK!) ---
  { id: 'back-none', slot: 'backGear', backStyle: 'none', name: 'Standard Back (No Gear)', color: 'none', accent: '#64748b', rarity: 'common', price: 0, desc: 'Unequip specialty back gear.' },
  { id: 'back-guitar', slot: 'backGear', backStyle: 'guitar', name: 'Acoustic Busker Guitar', color: '#b45309', accent: '#fde68a', rarity: 'epic', price: 1250, questUnlock: 'social-butterfly-pro', questName: 'Twin-City Syndicate Network', desc: '3D acoustic guitar slung diagonally on your back.' },
  { id: 'back-katana', slot: 'backGear', backStyle: 'katana', name: 'Northstar Cyber Katana', color: '#0f172a', accent: '#ec4899', rarity: 'epic', price: 1850, questUnlock: 'outlaw-most-wanted', questName: 'Most Wanted: Triple Escape', desc: '3D lacquered katana scabbard with neon hilt.' },
  { id: 'back-cape', slot: 'backGear', backStyle: 'cape', name: 'Royal Crimson Transit Cape', color: '#991b1b', accent: '#fbbf24', rarity: 'legendary', price: 2200, desc: 'Sweeping 3D crimson velvet cape with gold clasps.' },
  { id: 'back-jetpack', slot: 'backGear', backStyle: 'jetpack', name: 'Twin-Thruster Cyber Jetpack', color: '#334155', accent: '#22d3ee', rarity: 'legendary', price: 3200, desc: 'Chrome 3D jetpack with glowing cyan plasma nozzles.' },
  { id: 'back-wings', slot: 'backGear', backStyle: 'wings', name: 'Holographic Aurora Wings', color: '#0ea5e9', accent: '#38bdf8', rarity: 'legendary', price: 4500, desc: 'Ultra-rare translucent 3D glowing aurora cyber-wings.' },

  // --- JEWELRY & CHAINS (3D VISIBLE ON CHEST!) ---
  { id: 'chain-none', slot: 'chain', chainStyle: 'none', name: 'No Chain', color: 'none', accent: '#64748b', rarity: 'common', price: 0, desc: 'Unequip chest jewelry.' },
  { id: 'chain-gold', slot: 'chain', chainStyle: 'gold-chain', name: '24K Cuban Link Gold Chain', color: '#fbbf24', accent: '#fef08a', rarity: 'legendary', price: 1450, questUnlock: 'streetball-dynasty', questName: 'Undisputed Court Dynasty', desc: 'Heavy 3D solid gold Cuban link chain & medallion.' },

  // --- COATS / OUTERWEAR ---
  { id: 'coat-slate', slot: 'coat', name: 'Metro Slate Overcoat', color: '#262b35', accent: '#64748b', rarity: 'common', price: 0, desc: 'Standard commuter wool overcoat.' },
  { id: 'coat-camel', slot: 'coat', name: 'Autumn Trench', color: '#b89468', accent: '#7c5c34', rarity: 'common', price: 0, desc: 'Double-breasted camel trench coat.' },
  { id: 'coat-alpine-blue', slot: 'coat', name: 'Cobalt Rail Parka', color: '#1e40af', accent: '#60a5fa', rarity: 'common', price: 0, desc: 'Weather-sealed transit shell.' },
  { id: 'coat-capybara', slot: 'coat', name: 'Sanctuary Moss Parka', color: '#3f6212', accent: '#eab308', rarity: 'rare', price: 240, questUnlock: 'capybara-whisperer', questName: 'Capybara Whisperer', desc: 'Yuzu-trimmed parka gifted by Uma.' },
  { id: 'coat-varsity', slot: 'coat', name: 'Court King Varsity', color: '#991b1b', accent: '#fbbf24', rarity: 'epic', price: 340, questUnlock: 'king-of-court', questName: 'King of Nowhere Court', desc: 'Champion wool & leather varsity jacket.' },
  { id: 'coat-jailbreak', slot: 'coat', name: 'Outlaw Midnight Trench', color: '#0f172a', accent: '#f97316', rarity: 'epic', price: 360, questUnlock: 'jailbreak-escape', questName: 'County Jailbreak', desc: 'Long stealth trench from the jailbreak.' },
  { id: 'coat-emerald', slot: 'coat', name: 'Pinecrest Alpine Shell', color: '#166534', accent: '#86efac', rarity: 'rare', price: 220, desc: 'Insulated mountain ridge jacket.' },
  { id: 'coat-crimson', slot: 'coat', name: 'Crimson Express Coat', color: '#7f1d1d', accent: '#fca5a5', rarity: 'rare', price: 280, desc: 'Tailored scarlet wool commuter coat.' },
  { id: 'coat-velvet', slot: 'coat', name: 'Northstar Velvet Blazer', color: '#581c87', accent: '#c084fc', rarity: 'epic', price: 320, desc: 'Neon-district evening blazer.' },
  { id: 'coat-graphite', slot: 'coat', name: 'Obsidian Tech Bomber', color: '#1f242d', accent: '#38bdf8', rarity: 'rare', price: 250, desc: 'Matte ballistic nylon flight bomber.' },
  { id: 'coat-aurora-luxury', slot: 'coat', name: 'Aurora Iridescent Parka', color: '#0f766e', accent: '#2dd4bf', rarity: 'epic', price: 880, desc: 'High-tech polar weave shimmer shell.' },
  { id: 'coat-gilded', slot: 'coat', name: '24K Gilded Executive Coat', color: '#b45309', accent: '#fde047', rarity: 'legendary', price: 1150, desc: 'Gold-threaded VIP penthouse overcoat.' },

  // --- SHIRTS / KNITS ---
  { id: 'shirt-white', slot: 'shirt', name: 'Crisp Cotton Tee', color: '#f8fafc', accent: '#cbd5e1', rarity: 'common', price: 0, desc: 'Clean everyday commuter tee.' },
  { id: 'shirt-silver', slot: 'shirt', name: 'Heather Grey Knit', color: '#d6dce5', accent: '#94a3b8', rarity: 'common', price: 0, desc: 'Soft brushed crewneck sweater.' },
  { id: 'shirt-cream', slot: 'shirt', name: 'Warm Cream Oxford', color: '#fef3c7', accent: '#d97706', rarity: 'common', price: 0, desc: 'Button-down collared shirt.' },
  { id: 'shirt-summit', slot: 'shirt', name: 'Alpine Thermal Knit', color: '#bfdbfe', accent: '#1d4ed8', rarity: 'rare', price: 180, questUnlock: 'summit-beacon', questName: 'Alpine Summit Beacon', desc: 'Heavy-gauge glacier wool knit.' },
  { id: 'shirt-cyber', slot: 'shirt', name: 'Cyber Cyan Tech Tee', color: '#0ea5e9', accent: '#e0f2fe', rarity: 'rare', price: 150, desc: 'Breathable Northstar runner top.' },
  { id: 'shirt-slate', slot: 'shirt', name: 'Midnight Slate Hoodie', color: '#334155', accent: '#94a3b8', rarity: 'rare', price: 165, desc: 'Structured French-terry pullover.' },
  { id: 'shirt-onyx', slot: 'shirt', name: 'Onyx Turtleneck', color: '#18181b', accent: '#f59e0b', rarity: 'rare', price: 185, desc: 'Minimalist fine-ribbed mock neck.' },

  // --- SCARVES / COLLARS ---
  { id: 'scarf-amber', slot: 'scarf', name: 'Amber Signal Scarf', color: '#c8722c', accent: '#fdba74', rarity: 'common', price: 0, desc: 'Signature Nowhere Line woven scarf.' },
  { id: 'scarf-sky', slot: 'scarf', name: 'Skyline Knit Scarf', color: '#38bdf8', accent: '#bae6fd', rarity: 'common', price: 0, desc: 'Light breezy coastal wrap.' },
  { id: 'scarf-olive', slot: 'scarf', name: 'Pinecrest Wool Wrap', color: '#4c5938', accent: '#a3b18a', rarity: 'common', price: 0, desc: 'Forest-green ribbed scarf.' },
  { id: 'scarf-ramen', slot: 'scarf', name: 'Starlight Neon Scarf', color: '#ec4899', accent: '#22d3ee', rarity: 'epic', price: 220, questUnlock: 'midnight-ramen-token', questName: 'Midnight Ramen Token', desc: 'Vibrant magenta scarf from Starlight Bar.' },
  { id: 'scarf-crimson', slot: 'scarf', name: 'Express Red Scarf', color: '#dc2626', accent: '#fecaca', rarity: 'rare', price: 135, desc: 'Bold scarlet cashmere commuter wrap.' },
  { id: 'scarf-gold', slot: 'scarf', name: 'Solar Gold Silk Scarf', color: '#f59e0b', accent: '#fef08a', rarity: 'rare', price: 160, desc: 'Lustrous gilded evening scarf.' },
  { id: 'scarf-navy', slot: 'scarf', name: 'Executive Navy Collar', color: '#1e293b', accent: '#64748b', rarity: 'rare', price: 130, desc: 'Low-profile dark tailored muffler.' },

  // --- TROUSERS / PANTS ---
  { id: 'pants-charcoal', slot: 'pants', name: 'Charcoal Slacks', color: '#1a1e26', accent: '#475569', rarity: 'common', price: 0, desc: 'Tailored transit trousers.' },
  { id: 'pants-navy', slot: 'pants', name: 'Midnight Navy Chinos', color: '#0f172a', accent: '#334155', rarity: 'common', price: 0, desc: 'Clean tapered commuter chinos.' },
  { id: 'pants-stone', slot: 'pants', name: 'Espresso Utility Pants', color: '#44403c', accent: '#78716c', rarity: 'common', price: 0, desc: 'Durable brushed-twill trousers.' },
  { id: 'pants-indigo', slot: 'pants', name: 'Indigo Selvedge Denim', color: '#1e3a5f', accent: '#93c5fd', rarity: 'rare', price: 170, desc: 'Raw Japanese selvedge jeans.' },
  { id: 'pants-slate', slot: 'pants', name: 'Carbon Tech Cargos', color: '#334155', accent: '#38bdf8', rarity: 'rare', price: 200, desc: 'Articulated pocket street cargos.' },
  { id: 'pants-noir', slot: 'pants', name: 'Jet Noir Trousers', color: '#18181b', accent: '#52525b', rarity: 'rare', price: 160, desc: 'Sharp monochrome dress pants.' },

  // --- FOOTWEAR ---
  { id: 'shoes-leather', slot: 'shoes', name: 'Walnut Commuter Boots', color: '#523420', accent: '#a16207', rarity: 'common', price: 0, desc: 'Full-grain brown lace-up boots.' },
  { id: 'shoes-white', slot: 'shoes', name: 'Cloud White Sneakers', color: '#e5e7eb', accent: '#94a3b8', rarity: 'common', price: 0, desc: 'Crisp minimalist low-tops.' },
  { id: 'shoes-harbor', slot: 'shoes', name: 'Harbor Deck Boots', color: '#7c2d12', accent: '#fbbf24', rarity: 'rare', price: 195, questUnlock: 'harbor-bottle', questName: 'Message in a Bottle', desc: 'Waterproof brass-eyelet harbor boots.' },
  { id: 'shoes-stealth', slot: 'shoes', name: 'Stealth Onyx Runners', color: '#18181b', accent: '#38bdf8', rarity: 'rare', price: 180, desc: 'Cushioned all-black sprint shoes.' },
  { id: 'shoes-cobalt', slot: 'shoes', name: 'Cobalt Sprint Trainers', color: '#1d4ed8', accent: '#93c5fd', rarity: 'rare', price: 195, desc: 'High-traction transit runners.' },
  { id: 'shoes-crimson', slot: 'shoes', name: 'Court Crimson High-Tops', color: '#dc2626', accent: '#ffffff', rarity: 'epic', price: 230, desc: 'Pro-grade basketball court kicks.' },

  // --- BAGS / ACCESSORIES ---
  { id: 'bag-leather', slot: 'bag', name: 'Heritage Leather Pack', color: '#633c22', accent: '#d97706', rarity: 'common', price: 0, desc: 'Classic stitched commuter backpack.' },
  { id: 'bag-none', slot: 'bag', name: 'No Bag (Travel Light)', color: 'none', accent: '#64748b', rarity: 'common', price: 0, desc: 'Unequip your backpack or satchel.' },
  { id: 'bag-clocktower', slot: 'bag', name: 'Clocktower Brass Satchel', color: '#92400e', accent: '#fbbf24', rarity: 'epic', price: 260, questUnlock: 'clocktower-relay', questName: 'Clocktower Relay', desc: 'Brass-buckled courier bag from Amber Crossing.' },
  { id: 'bag-stealth', slot: 'bag', name: 'Obsidian Daypack', color: '#1a1d22', accent: '#94a3b8', rarity: 'rare', price: 185, desc: 'Waterproof matte-black commuter pack.' },
  { id: 'bag-navy', slot: 'bag', name: 'Executive Navy Brief', color: '#1e3a5f', accent: '#60a5fa', rarity: 'rare', price: 220, desc: 'Structured Midtown portfolio pack.' },
  { id: 'bag-cyber', slot: 'bag', name: 'Northstar Cyber Pack', color: '#4c1d95', accent: '#22d3ee', rarity: 'epic', price: 270, desc: 'Neon-trimmed Northstar tech sling.' },

  // --- FULL OUTFIT SETS ---
  { id: 'preset-classic', slot: 'preset', name: 'Classic Commuter', coat: '#262b35', shirt: '#f1f5f9', scarf: '#c8722c', pants: '#1a1e26', shoes: '#523420', bag: '#633c22', rarity: 'common', price: 0, desc: 'Hit Avenue signature transit look.' },
  { id: 'preset-freshfit', slot: 'preset', name: 'Midtown Fresh Fit', coat: '#166534', shirt: '#f8fafc', scarf: '#f59e0b', pants: '#1e3a5f', shoes: '#e5e7eb', bag: '#1a1d22', rarity: 'rare', price: 320, questUnlock: 'fresh-fit', questName: 'Midtown Fresh Fit', desc: 'Curated by the Midtown Style Studio.' },
  { id: 'preset-aurora', slot: 'preset', name: 'Aurora Borealis Set', coat: '#0f766e', shirt: '#f0fdfa', scarf: '#2dd4bf', pants: '#0f172a', shoes: '#e2e8f0', bag: '#134e4a', rarity: 'legendary', price: 480, questUnlock: 'aurora-loop-run', questName: 'Aurora Loop Run', desc: 'Full maritime & aurora expedition kit.' },
  { id: 'preset-noir', slot: 'preset', name: 'Midnight Noir Executive', coat: '#111318', shirt: '#18181b', scarf: '#dc2626', pants: '#090b0f', shoes: '#18181b', bag: '#1a1d22', hat: 'fedora', hatColor: '#111318', hatAccent: '#dc2626', glasses: 'aviators', rarity: 'epic', price: 420, desc: 'Sleek monochrome downtown executive fit with Fedora & Aviators.' },
  { id: 'preset-cyber', slot: 'preset', name: 'Northstar Cyber Runner', coat: '#1e1b4b', shirt: '#0ea5e9', scarf: '#ec4899', pants: '#0f172a', shoes: '#38bdf8', bag: 'none', backGear: 'katana', backColor: '#0f172a', backAccent: '#22d3ee', glasses: 'neon-shades', glassesColor: '#22d3ee', rarity: 'legendary', price: 1650, desc: 'Full neon-district runner fit with Cyber Visor & Katana.' },
  { id: 'preset-sovereign', slot: 'preset', name: 'Sovereign Billionaire Set', coat: '#18181b', shirt: '#fef3c7', scarf: '#fbbf24', pants: '#0f172a', shoes: '#fbbf24', bag: 'none', hat: 'crown', hatColor: '#fbbf24', hatAccent: '#ef4444', glasses: 'aviators', backGear: 'cape', backColor: '#991b1b', backAccent: '#fbbf24', chain: 'gold-chain', rarity: 'legendary', price: 3800, desc: 'The ultimate luxury flex: 24K Crown, Aviators, Royal Cape & Gold Chain.' }
];

// Pre-unlock starter items
LOCKER_CATALOG.forEach((item) => {
  if (item.price === 0 && !item.questUnlock) state.unlockedItems.add(item.id);
});

function renderItemSvg(item) {
  const c = item.color === 'none' ? '#334155' : (item.color || item.coat || '#334155');
  const a = item.accent || item.scarf || '#94a3b8';
  if (item.slot === 'hat') {
    if (item.hatStyle === 'none') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true"><circle cx="55" cy="46" r="24" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.28)" stroke-width="1.8" stroke-dasharray="5 4"/><line x1="39" y1="30" x2="71" y2="62" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round"/></svg>`;
    }
    if (item.hatStyle === 'crown') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true">
          <path d="M22 66 L26 30 L42 46 L55 20 L68 46 L84 30 L88 66 Z" fill="${c}" stroke="#fef08a" stroke-width="1.6" stroke-linejoin="round"/>
          <rect x="22" y="64" width="66" height="10" rx="3" fill="#d97706" stroke="#fef08a" stroke-width="1.3"/>
          <circle cx="55" cy="54" r="5" fill="${a}"/><circle cx="38" cy="57" r="3.2" fill="#38bdf8"/><circle cx="72" cy="57" r="3.2" fill="#38bdf8"/>
        </svg>`;
    }
    if (item.hatStyle === 'tophat') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true">
          <ellipse cx="55" cy="70" rx="36" ry="8" fill="${c}" stroke="rgba(255,255,255,0.24)" stroke-width="1.4"/>
          <path d="M34 22 L76 22 L73 68 L37 68 Z" fill="${c}" stroke="rgba(255,255,255,0.22)" stroke-width="1.4"/>
          <rect x="36" y="56" width="38" height="9" fill="${a}"/>
        </svg>`;
    }
    if (item.hatStyle === 'fedora') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true">
          <ellipse cx="55" cy="64" rx="40" ry="9" fill="${c}" stroke="rgba(255,255,255,0.24)" stroke-width="1.4"/>
          <path d="M32 62 L38 30 Q55 22 72 30 L78 62 Z" fill="${c}" stroke="rgba(255,255,255,0.22)" stroke-width="1.4"/>
          <rect x="34" y="52" width="42" height="7" rx="2" fill="${a}"/>
        </svg>`;
    }
    if (item.hatStyle === 'helmet') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true">
          <path d="M26 56 C26 24 84 24 84 56 L80 74 L30 74 Z" fill="${c}" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/>
          <rect x="32" y="42" width="46" height="14" rx="5" fill="${a}" opacity="0.92"/>
          <line x1="38" y1="47" x2="72" y2="47" stroke="#ffffff" stroke-width="2" opacity="0.7"/>
        </svg>`;
    }
    if (item.hatStyle === 'cap') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true">
          <path d="M26 58 C26 30 78 30 78 58 Z" fill="${c}" stroke="rgba(255,255,255,0.25)" stroke-width="1.5"/>
          <path d="M52 54 L94 60 Q92 68 50 64 Z" fill="${a}" stroke="rgba(255,255,255,0.22)" stroke-width="1.3"/>
        </svg>`;
    }
    // beanie
    return `<svg viewBox="0 0 110 92" aria-hidden="true">
        <circle cx="55" cy="22" r="7" fill="${a}"/>
        <path d="M28 60 C28 28 82 28 82 60 Z" fill="${c}" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
        <rect x="25" y="56" width="60" height="14" rx="5" fill="${a}" stroke="rgba(255,255,255,0.2)" stroke-width="1.3"/>
      </svg>`;
  }
  if (item.slot === 'glasses') {
    if (item.glassStyle === 'none') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true"><circle cx="55" cy="46" r="24" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.28)" stroke-width="1.8" stroke-dasharray="5 4"/><line x1="39" y1="30" x2="71" y2="62" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round"/></svg>`;
    }
    if (item.glassStyle === 'neon-shades') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true">
          <rect x="18" y="36" width="74" height="22" rx="6" fill="${c}" stroke="#ffffff" stroke-width="1.8"/>
          <line x1="26" y1="44" x2="84" y2="44" stroke="${a}" stroke-width="3.5" opacity="0.9"/>
        </svg>`;
    }
    if (item.glassStyle === 'gold-frames') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true">
          <circle cx="37" cy="48" r="14" fill="rgba(254,240,138,0.16)" stroke="${c}" stroke-width="3"/>
          <circle cx="73" cy="48" r="14" fill="rgba(254,240,138,0.16)" stroke="${c}" stroke-width="3"/>
          <line x1="51" y1="48" x2="59" y2="48" stroke="${c}" stroke-width="3"/>
        </svg>`;
    }
    // aviators
    return `<svg viewBox="0 0 110 92" aria-hidden="true">
        <path d="M22 38 L49 38 L47 56 Q35 64 24 54 Z" fill="${c}" stroke="${a}" stroke-width="2.4"/>
        <path d="M61 38 L88 38 L86 54 Q75 64 63 56 Z" fill="${c}" stroke="${a}" stroke-width="2.4"/>
        <line x1="20" y1="38" x2="90" y2="38" stroke="${a}" stroke-width="2.6"/>
      </svg>`;
  }
  if (item.slot === 'backGear') {
    if (item.backStyle === 'none') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true"><circle cx="55" cy="46" r="24" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.28)" stroke-width="1.8" stroke-dasharray="5 4"/><line x1="39" y1="30" x2="71" y2="62" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round"/></svg>`;
    }
    if (item.backStyle === 'jetpack') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true">
          <rect x="33" y="20" width="18" height="44" rx="7" fill="${c}" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/>
          <rect x="59" y="20" width="18" height="44" rx="7" fill="${c}" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/>
          <rect x="46" y="30" width="18" height="22" rx="3" fill="#1e293b"/>
          <polygon points="36,64 48,64 42,82" fill="${a}"/><polygon points="62,64 74,64 68,82" fill="${a}"/>
        </svg>`;
    }
    if (item.backStyle === 'wings') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true">
          <path d="M53 46 L14 20 L20 48 L36 58 L24 72 L53 58 Z" fill="${c}" opacity="0.85" stroke="${a}" stroke-width="1.6"/>
          <path d="M57 46 L96 20 L90 48 L74 58 L86 72 L57 58 Z" fill="${c}" opacity="0.85" stroke="${a}" stroke-width="1.6"/>
        </svg>`;
    }
    if (item.backStyle === 'cape') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true">
          <path d="M36 18 L74 18 L86 80 L24 80 Z" fill="${c}" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
          <rect x="34" y="16" width="42" height="7" rx="3" fill="${a}"/>
          <circle cx="36" cy="20" r="4" fill="${a}"/><circle cx="74" cy="20" r="4" fill="${a}"/>
        </svg>`;
    }
    if (item.backStyle === 'katana') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true">
          <line x1="26" y1="76" x2="78" y2="24" stroke="${c}" stroke-width="8" stroke-linecap="round"/>
          <line x1="72" y1="30" x2="86" y2="16" stroke="${a}" stroke-width="6" stroke-linecap="round"/>
          <line x1="65" y1="23" x2="79" y2="37" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>
        </svg>`;
    }
    // guitar
    return `<svg viewBox="0 0 110 92" aria-hidden="true">
        <line x1="58" y1="44" x2="84" y2="16" stroke="${a}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="44" cy="58" r="16" fill="${c}" stroke="${a}" stroke-width="1.6"/>
        <circle cx="55" cy="46" r="11" fill="${c}" stroke="${a}" stroke-width="1.4"/>
        <circle cx="49" cy="52" r="5" fill="#0f172a"/>
      </svg>`;
  }
  if (item.slot === 'chain') {
    if (item.chainStyle === 'none') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true"><circle cx="55" cy="46" r="24" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.28)" stroke-width="1.8" stroke-dasharray="5 4"/><line x1="39" y1="30" x2="71" y2="62" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round"/></svg>`;
    }
    return `<svg viewBox="0 0 110 92" aria-hidden="true">
        <path d="M32 20 Q55 64 78 20" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="6 3" stroke-linecap="round"/>
        <circle cx="55" cy="56" r="12" fill="${c}" stroke="${a}" stroke-width="2.4"/>
        <polygon points="55,48 59,56 55,64 51,56" fill="#0f172a"/>
      </svg>`;
  }
  if (item.slot === 'coat') {
    return `<svg viewBox="0 0 110 92" aria-hidden="true">
        <defs><linearGradient id="g-${item.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c}"/><stop offset="100%" stop-color="#0b1019" stop-opacity="0.45"/></linearGradient></defs>
        <path d="M36 14 L55 24 L74 14 L92 27 L86 76 L73 74 L74 42 L72 82 L38 82 L36 42 L37 74 L24 76 L18 27 Z" fill="${c}" stroke="rgba(255,255,255,0.22)" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M36 14 L55 24 L74 14 L92 27 L86 76 L73 74 L74 42 L72 82 L38 82 L36 42 L37 74 L24 76 L18 27 Z" fill="url(#g-${item.id})" opacity="0.5"/>
        <path d="M40 15 L55 34 L70 15 L63 12 L55 22 L47 12 Z" fill="${a}" opacity="0.92"/>
        <line x1="55" y1="34" x2="55" y2="82" stroke="rgba(0,0,0,0.45)" stroke-width="1.6"/>
        <circle cx="51" cy="46" r="2" fill="${a}"/><circle cx="51" cy="58" r="2" fill="${a}"/><circle cx="51" cy="70" r="2" fill="${a}"/>
        <rect x="40" y="59" width="10" height="3.2" rx="1.2" fill="rgba(255,255,255,0.22)"/>
        <rect x="60" y="59" width="10" height="3.2" rx="1.2" fill="rgba(255,255,255,0.22)"/>
      </svg>`;
  }
  if (item.slot === 'shirt') {
    return `<svg viewBox="0 0 110 92" aria-hidden="true">
        <path d="M38 16 Q55 26 72 16 L90 28 L82 44 L73 40 L73 80 L37 80 L37 40 L28 44 L20 28 Z" fill="${c}" stroke="rgba(255,255,255,0.26)" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M42 17 Q55 27 68 17" fill="none" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="44" y="34" width="22" height="3.5" rx="1.5" fill="${a}" opacity="0.65"/>
        <rect x="59" y="42" width="9" height="10" rx="1.5" fill="rgba(0,0,0,0.16)" stroke="${a}" stroke-width="1"/>
      </svg>`;
  }
  if (item.slot === 'scarf') {
    return `<svg viewBox="0 0 110 92" aria-hidden="true">
        <rect x="26" y="22" width="58" height="20" rx="10" fill="${c}" stroke="rgba(255,255,255,0.24)" stroke-width="1.4"/>
        <path d="M34 36 L52 36 L48 78 L30 78 Z" fill="${c}" stroke="rgba(255,255,255,0.2)" stroke-width="1.3"/>
        <path d="M58 34 L76 34 L78 70 L60 70 Z" fill="${c}" opacity="0.92" stroke="rgba(255,255,255,0.18)" stroke-width="1.3"/>
        <rect x="28" y="29" width="54" height="4.5" rx="2" fill="${a}" opacity="0.88"/>
        <line x1="33" y1="78" x2="33" y2="85" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
        <line x1="39" y1="78" x2="39" y2="85" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
        <line x1="45" y1="78" x2="45" y2="85" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
      </svg>`;
  }
  if (item.slot === 'pants') {
    return `<svg viewBox="0 0 110 92" aria-hidden="true">
        <path d="M34 14 L76 14 L80 82 L61 82 L55 42 L49 82 L30 82 Z" fill="${c}" stroke="rgba(255,255,255,0.24)" stroke-width="1.4" stroke-linejoin="round"/>
        <rect x="34" y="14" width="42" height="6" rx="1.5" fill="${a}" opacity="0.85"/>
        <line x1="55" y1="20" x2="55" y2="38" stroke="rgba(255,255,255,0.25)" stroke-width="1.4"/>
        <path d="M36 26 Q42 32 45 24" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.3"/>
        <path d="M74 26 Q68 32 65 24" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.3"/>
      </svg>`;
  }
  if (item.slot === 'shoes') {
    return `<svg viewBox="0 0 110 92" aria-hidden="true">
        <path d="M22 60 L26 30 L48 30 L56 48 L84 54 Q92 56 92 64 L92 70 L20 70 Z" fill="${c}" stroke="rgba(255,255,255,0.26)" stroke-width="1.5" stroke-linejoin="round"/>
        <rect x="19" y="67" width="74" height="7" rx="3" fill="${a}"/>
        <line x1="46" y1="36" x2="56" y2="38" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <line x1="49" y1="42" x2="59" y2="44" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <line x1="53" y1="48" x2="63" y2="50" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <path d="M26 56 L58 58 L74 64" fill="none" stroke="${a}" stroke-width="2.2" opacity="0.85"/>
      </svg>`;
  }
  if (item.slot === 'bag') {
    if (item.color === 'none') {
      return `<svg viewBox="0 0 110 92" aria-hidden="true">
          <circle cx="55" cy="46" r="26" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.28)" stroke-width="1.8" stroke-dasharray="5 4"/>
          <line x1="38" y1="29" x2="72" y2="63" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round"/>
        </svg>`;
    }
    return `<svg viewBox="0 0 110 92" aria-hidden="true">
        <path d="M44 22 C44 12 66 12 66 22" fill="none" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="30" y="22" width="50" height="58" rx="12" fill="${c}" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
        <rect x="36" y="48" width="38" height="24" rx="6" fill="rgba(0,0,0,0.25)" stroke="${a}" stroke-width="1.3"/>
        <line x1="38" y1="48" x2="72" y2="48" stroke="${a}" stroke-width="2.4"/>
        <rect x="51" y="34" width="8" height="10" rx="2" fill="${a}"/>
      </svg>`;
  }
  // Full Outfit Set silhouette
  return `<svg viewBox="0 0 110 92" aria-hidden="true">
      <path d="M38 14 L55 21 L72 14 L85 24 L80 50 L70 48 L70 52 L40 52 L40 48 L30 50 L25 24 Z" fill="${item.coat}" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/>
      <polygon points="48,17 55,34 62,17" fill="${item.shirt}"/>
      <rect x="43" y="16" width="24" height="6" rx="3" fill="${item.scarf}"/>
      <path d="M40 52 L70 52 L72 80 L59 80 L55 62 L51 80 L38 80 Z" fill="${item.pants}"/>
      <rect x="36" y="79" width="15" height="6" rx="2" fill="${item.shoes}"/>
      <rect x="59" y="79" width="15" height="6" rx="2" fill="${item.shoes}"/>
    </svg>`;
}

function renderCharacterSvg(profile, outfit = {}) {
  const coat = outfit.coat || profile.coat;
  const shirt = outfit.shirt || profile.shirt;
  const scarf = outfit.scarf || profile.scarf;
  const pants = outfit.pants || profile.pants;
  const skin = profile.skin || '#d9aa86';
  const hair = profile.hair || '#261b14';
  const hairShape = profile.hairStyle === 'bun'
    ? `<circle cx="60" cy="18" r="8" fill="${hair}"/><path d="M42 36 C42 20 78 20 78 36 C78 29 70 26 60 26 C50 26 42 29 42 36 Z" fill="${hair}"/>`
    : profile.hairStyle === 'long'
      ? `<path d="M39 36 C39 18 81 18 81 36 L83 62 L74 60 L74 36 C72 28 48 28 46 36 L46 60 L37 62 Z" fill="${hair}"/>`
      : profile.hairStyle === 'hoodie'
        ? `<path d="M40 36 C40 19 80 19 80 36 C74 26 46 26 40 36 Z" fill="${hair}"/><path d="M34 62 Q60 48 86 62" fill="none" stroke="${coat}" stroke-width="6" opacity="0.8"/>`
        : `<path d="M42 35 C42 19 78 19 78 35 C74 27 65 25 60 25 C52 25 45 28 42 35 Z" fill="${hair}"/>`;
  const backSvg = outfit.backGear === 'wings'
      ? `<path d="M40 76 L6 46 L14 82 L36 92 Z" fill="${outfit.backAccent || '#38bdf8'}" opacity="0.72"/><path d="M80 76 L114 46 L106 82 L84 92 Z" fill="${outfit.backAccent || '#38bdf8'}" opacity="0.72"/>`
      : outfit.backGear === 'cape'
        ? `<path d="M24 62 L96 62 L106 132 L14 132 Z" fill="${outfit.backColor || '#991b1b'}" opacity="0.92"/>`
        : outfit.backGear === 'jetpack'
          ? `<rect x="16" y="64" width="16" height="38" rx="5" fill="#475569"/><rect x="88" y="64" width="16" height="38" rx="5" fill="#475569"/>`
          : outfit.backGear === 'katana'
            ? `<line x1="22" y1="112" x2="96" y2="38" stroke="#0f172a" stroke-width="6"/><line x1="88" y1="46" x2="102" y2="32" stroke="${outfit.backAccent || '#ec4899'}" stroke-width="5"/>`
            : outfit.backGear === 'guitar'
              ? `<line x1="78" y1="54" x2="104" y2="26" stroke="#fde68a" stroke-width="5"/>`
              : '';
  const hatSvg = outfit.hat === 'crown'
    ? `<path d="M41 24 L44 8 L52 16 L60 4 L68 16 L76 8 L79 24 Z" fill="#fbbf24" stroke="#fef08a" stroke-width="1.2"/><circle cx="60" cy="18" r="2.6" fill="#ef4444"/>`
    : outfit.hat === 'tophat'
      ? `<ellipse cx="60" cy="23" rx="22" ry="4" fill="${outfit.hatColor || '#18181b'}"/><rect x="46" y="3" width="28" height="20" fill="${outfit.hatColor || '#18181b'}"/><rect x="46" y="18" width="28" height="4" fill="#fbbf24"/>`
      : outfit.hat === 'fedora'
        ? `<ellipse cx="60" cy="24" rx="24" ry="4.5" fill="${outfit.hatColor || '#1e293b'}"/><path d="M45 24 L49 10 L71 10 L75 24 Z" fill="${outfit.hatColor || '#1e293b'}"/><rect x="46" y="19" width="28" height="3.5" fill="${outfit.hatAccent || '#fbbf24'}"/>`
        : outfit.hat === 'helmet'
          ? `<path d="M40 38 C40 14 80 14 80 38 L78 48 L42 48 Z" fill="${outfit.hatColor || '#0f172a'}"/><rect x="45" y="31" width="30" height="9" rx="3" fill="${outfit.hatAccent || '#22d3ee'}"/>`
          : outfit.hat === 'cap'
            ? `<path d="M42 28 C42 14 78 14 78 28 Z" fill="${outfit.hatColor || '#111827'}"/><rect x="52" y="24" width="30" height="5" rx="2" fill="${outfit.hatAccent || '#ef4444'}"/>`
            : outfit.hat === 'beanie'
              ? `<circle cx="60" cy="11" r="4" fill="${outfit.hatAccent || '#f59e0b'}"/><path d="M42 26 C42 13 78 13 78 26 Z" fill="${outfit.hatColor || '#1e3a5f'}"/><rect x="41" y="23" width="38" height="6" rx="2" fill="${outfit.hatAccent || '#f59e0b'}"/>`
              : '';
  const glassesSvg = outfit.glasses === 'aviators'
    ? `<rect x="45" y="33" width="12" height="8" rx="2" fill="#090d16" stroke="#fbbf24" stroke-width="1.3"/><rect x="63" y="33" width="12" height="8" rx="2" fill="#090d16" stroke="#fbbf24" stroke-width="1.3"/><line x1="44" y1="34" x2="76" y2="34" stroke="#fbbf24" stroke-width="1.4"/>`
    : outfit.glasses === 'neon-shades'
      ? `<rect x="43" y="32" width="34" height="9" rx="3" fill="${outfit.glassesColor || '#22d3ee'}" stroke="#ffffff" stroke-width="1"/>`
      : outfit.glasses === 'gold-frames'
        ? `<circle cx="52" cy="37" r="5.5" fill="none" stroke="#fbbf24" stroke-width="1.6"/><circle cx="68" cy="37" r="5.5" fill="none" stroke="#fbbf24" stroke-width="1.6"/><line x1="57.5" y1="37" x2="62.5" y2="37" stroke="#fbbf24" stroke-width="1.6"/>`
        : '';
  const chainSvg = outfit.chain === 'gold-chain'
    ? `<path d="M47 64 Q60 84 73 64" fill="none" stroke="#fbbf24" stroke-width="3" stroke-dasharray="3 1.5"/><circle cx="60" cy="79" r="4.5" fill="#fbbf24" stroke="#fef08a" stroke-width="1"/>`
    : '';
  const hairBackSvg = (profile.hairStyle === 'layered' || profile.hairStyle === 'long')
    ? `<path d="M38 35 C38 15 82 15 82 35 L84 65 Q78 68 74 62 L74 36 C70 25 50 25 46 36 L46 62 Q42 68 36 65 Z" fill="${hair}"/>`
    : '';
  const hairFrontSvg = (profile.hairStyle === 'layered' || profile.hairStyle === 'long')
    ? `<path d="M41 34 C41 16 79 16 79 34 C74 25 66 23 60 24 C53 23 46 26 41 34 Z" fill="${hair}"/><path d="M47 21 Q60 17 73 22" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2" stroke-linecap="round"/>`
    : profile.hairStyle === 'fade'
      ? `<path d="M43 31 C43 17 77 17 77 31 L75 24 Q60 20 45 24 Z" fill="${hair}"/><path d="M48 21 Q60 18 72 21" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1.8" stroke-linecap="round"/>`
      : `<path d="M41 33 C41 15 79 15 79 33 C74 24 65 21 58 22 C50 23 45 26 41 33 Z" fill="${hair}"/><path d="M48 20 Q60 16 72 21" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 132" aria-hidden="true">
      <defs>
        <radialGradient id="bg-${profile.id}" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="${scarf}" stop-opacity="0.30"/>
          <stop offset="100%" stop-color="#0b1019" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="coat-${profile.id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${coat}"/>
          <stop offset="100%" stop-color="#090d16" stop-opacity="0.55"/>
        </linearGradient>
        <radialGradient id="face-${profile.id}" cx="46%" cy="38%" r="62%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.16"/>
          <stop offset="70%" stop-color="#000000" stop-opacity="0"/>
          <stop offset="100%" stop-color="#1a0d08" stop-opacity="0.24"/>
        </radialGradient>
      </defs>
      <rect width="120" height="132" fill="url(#bg-${profile.id})"/>
      ${backSvg}
      ${hairBackSvg}
      <path d="M18 132 L25 76 Q30 62 47 59 L73 59 Q90 62 95 76 L102 132 Z" fill="${coat}" stroke="rgba(255,255,255,0.18)" stroke-width="1.2"/>
      <path d="M18 132 L25 76 Q30 62 47 59 L73 59 Q90 62 95 76 L102 132 Z" fill="url(#coat-${profile.id})" opacity="0.45"/>
      <polygon points="48,60 60,98 72,60" fill="${shirt}"/>
      <path d="M47 60 L57 94 L42 84 Z" fill="${coat}" stroke="rgba(255,255,255,0.16)" stroke-width="0.9"/>
      <path d="M73 60 L63 94 L78 84 Z" fill="${coat}" stroke="rgba(255,255,255,0.16)" stroke-width="0.9"/>
      <rect x="43" y="55" width="34" height="9.5" rx="4.5" fill="${scarf}"/>
      <path d="M47 63 L54 63 L52 79 L45 78 Z" fill="${scarf}" opacity="0.92"/>
      ${chainSvg}
      <path d="M53 46 L67 46 L68 60 Q60 64 52 60 Z" fill="${skin}"/>
      <path d="M53 50 Q60 55 67 50 L67 56 Q60 59 53 56 Z" fill="rgba(24,12,8,0.22)"/>
      <ellipse cx="42.5" cy="38" rx="3.2" ry="5.5" fill="${skin}"/>
      <ellipse cx="77.5" cy="38" rx="3.2" ry="5.5" fill="${skin}"/>
      <path d="M43 32 C43 17 77 17 77 32 C77 45 71 54 60 55.5 C49 54 43 45 43 32 Z" fill="${skin}"/>
      <path d="M43 32 C43 17 77 17 77 32 C77 45 71 54 60 55.5 C49 54 43 45 43 32 Z" fill="url(#face-${profile.id})"/>
      ${hairFrontSvg}
      <path d="M47.5 32.5 Q52.5 30.2 56.8 32.2" fill="none" stroke="${hair}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M63.2 32.2 Q67.5 30.2 72.5 32.5" fill="none" stroke="${hair}" stroke-width="1.8" stroke-linecap="round"/>
      <ellipse cx="52.5" cy="36.5" rx="3.8" ry="2.2" fill="#f1f5f9"/>
      <ellipse cx="67.5" cy="36.5" rx="3.8" ry="2.2" fill="#f1f5f9"/>
      <circle cx="52.5" cy="36.5" r="1.9" fill="#3a281d"/><circle cx="52.5" cy="36.5" r="1.0" fill="#090b10"/><circle cx="53.2" cy="35.8" r="0.55" fill="#ffffff"/>
      <circle cx="67.5" cy="36.5" r="1.9" fill="#3a281d"/><circle cx="67.5" cy="36.5" r="1.0" fill="#090b10"/><circle cx="68.2" cy="35.8" r="0.55" fill="#ffffff"/>
      <path d="M48.6 35.8 Q52.5 33.8 56.4 35.8" fill="none" stroke="#181312" stroke-width="1.1"/>
      <path d="M63.6 35.8 Q67.5 33.8 71.4 35.8" fill="none" stroke="#181312" stroke-width="1.1"/>
      <path d="M59.5 36.5 L58.8 42.5 Q60 44 61.5 42.5" fill="none" stroke="rgba(68,36,24,0.38)" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M55 47.2 Q58 46.2 60 47 Q62 46.2 65 47.2 Q60 50.2 55 47.2 Z" fill="rgba(128,58,48,0.52)"/>
      <path d="M55.2 47.4 Q60 48.3 64.8 47.4" fill="none" stroke="rgba(64,28,20,0.55)" stroke-width="0.9"/>
      ${glassesSvg}
      ${hatSvg}
      <rect x="38" y="114" width="44" height="18" fill="${pants}" opacity="0.88"/>
    </svg>`;
}

function syncCharacterSwitcherHUD() {
  const switcher = document.querySelector('.char-switcher');
  if (!switcher) return;
  const unlockedList = Object.values(PLAYER_PROFILES).filter((p) => state.unlockedChars.has(p.id));
  switcher.innerHTML = '';
  unlockedList.forEach((p, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'char-btn' + (state.charId === p.id ? ' is-active' : '');
    btn.dataset.char = p.id;
    btn.textContent = `${idx + 1} ${p.name}`;
    btn.addEventListener('click', () => selectCharacter(p.id));
    switcher.appendChild(btn);
  });
}

function syncQuestUnlocks(silent = false) {
  const newlyUnlocked = [];
  Object.values(PLAYER_PROFILES).forEach((p) => {
    if (p.questUnlock && !state.unlockedChars.has(p.id) && quests.state[p.questUnlock]?.status === 'completed') {
      state.unlockedChars.add(p.id);
      newlyUnlocked.push(`Character: ${p.name}`);
    }
  });
  LOCKER_CATALOG.forEach((item) => {
    if (item.questUnlock && !state.unlockedItems.has(item.id) && quests.state[item.questUnlock]?.status === 'completed') {
      state.unlockedItems.add(item.id);
      newlyUnlocked.push(item.name);
    }
  });
  if (newlyUnlocked.length > 0) {
    syncCharacterSwitcherHUD();
    if (!silent) {
      announcePA(`Quest Unlock Earned: ${newlyUnlocked.join(', ')}! Open Style Locker (U) to equip.`);
    }
    if (document.getElementById('wardrobeDialog')?.open) renderLockerUI();
  }
}

function buildOutfitPatchForItem(item) {
  if (item.slot === 'preset') {
    return {
      coat: item.coat,
      shirt: item.shirt,
      scarf: item.scarf,
      pants: item.pants,
      shoes: item.shoes,
      bag: item.bag !== undefined ? item.bag : 'none',
      hat: item.hat !== undefined ? item.hat : 'none',
      hatColor: item.hatColor,
      hatAccent: item.hatAccent,
      glasses: item.glasses !== undefined ? item.glasses : 'none',
      glassesColor: item.glassesColor,
      backGear: item.backGear !== undefined ? item.backGear : 'none',
      backColor: item.backColor,
      backAccent: item.backAccent,
      chain: item.chain !== undefined ? item.chain : 'none'
    };
  }
  if (item.slot === 'hat') return { hat: item.hatStyle, hatColor: item.color, hatAccent: item.accent };
  if (item.slot === 'glasses') return { glasses: item.glassStyle, glassesColor: item.color };
  if (item.slot === 'backGear') return { backGear: item.backStyle, backColor: item.color, backAccent: item.accent, bag: item.backStyle === 'none' ? undefined : 'none' };
  if (item.slot === 'bag') return { bag: item.color, backGear: 'none' };
  if (item.slot === 'chain') return { chain: item.chainStyle };
  return { [item.slot]: item.color };
}

function applyOutfitToActiveCharacter(patch) {
  const rig = playerRigs[state.charId];
  const cleanPatch = {};
  ['coat', 'shirt', 'scarf', 'pants', 'shoes', 'bag', 'hat', 'hatColor', 'hatAccent', 'glasses', 'glassesColor', 'backGear', 'backColor', 'backAccent', 'chain'].forEach((k) => {
    if (patch[k] !== undefined) cleanPatch[k] = patch[k];
  });
  state.outfits[state.charId] = { ...(state.outfits[state.charId] || {}), ...cleanPatch };
  rig.applyOutfit(state.outfits[state.charId]);
  quests.onCustomizeOutfit();
  updateQuestTrackerUI();
  audio.playValidatorBeep();
  saveGameProgress(false);
  if (document.getElementById('wardrobeDialog')?.open) renderLockerUI();
}

let pendingPurchaseConfirm = null;

function closePurchaseConfirm() {
  pendingPurchaseConfirm = null;
  const ov = document.getElementById('lockerConfirmOverlay');
  if (ov) ov.hidden = true;
}

function openPurchaseConfirm({ title, desc, price, svgHtml, onConfirm }) {
  if (quests.credits < price) {
    announcePA(`Need ${price} CR for ${title} (you have ${quests.credits} CR). Complete quests to earn more!`);
    return;
  }
  pendingPurchaseConfirm = onConfirm;
  const ov = document.getElementById('lockerConfirmOverlay');
  const art = document.getElementById('lockerConfirmArt');
  const ttl = document.getElementById('lockerConfirmTitle');
  const dsc = document.getElementById('lockerConfirmDesc');
  const prc = document.getElementById('lockerConfirmPrice');
  const aft = document.getElementById('lockerConfirmAfter');
  if (art) art.innerHTML = svgHtml;
  if (ttl) ttl.textContent = title;
  if (dsc) dsc.textContent = desc || '';
  if (prc) prc.textContent = `-${price} CR`;
  if (aft) aft.textContent = `${quests.credits - price} CR`;
  if (ov) ov.hidden = false;
}

function purchaseLockerItem(item) {
  if (state.unlockedItems.has(item.id)) return true;
  openPurchaseConfirm({
    title: `Buy ${item.name}?`,
    desc: item.questUnlock
      ? `${item.desc} (Or unlock free by completing "${item.questName}".)`
      : item.desc,
    price: item.price,
    svgHtml: renderItemSvg(item),
    onConfirm: () => {
      if (state.unlockedItems.has(item.id) || quests.credits < item.price) return;
      quests.credits -= item.price;
      state.unlockedItems.add(item.id);
      audio.playValidatorBeep();
      updateQuestTrackerUI();
      applyOutfitToActiveCharacter(buildOutfitPatchForItem(item));
      announcePA(`Purchased & equipped ${item.name} for ${item.price} CR!`);
      renderLockerUI();
      saveGameProgress(false);
    }
  });
  return true;
}

function purchaseCharacter(profile) {
  if (state.unlockedChars.has(profile.id)) return true;
  const price = profile.price || 750;
  openPurchaseConfirm({
    title: `Unlock ${profile.name}?`,
    desc: `${profile.bio || profile.role} (Or unlock free by completing "${profile.questName}".)`,
    price,
    svgHtml: renderCharacterSvg(profile, state.outfits[profile.id] || {}),
    onConfirm: () => {
      if (state.unlockedChars.has(profile.id) || quests.credits < price) return;
      quests.credits -= price;
      state.unlockedChars.add(profile.id);
      audio.playValidatorBeep();
      syncCharacterSwitcherHUD();
      selectCharacter(profile.id);
      updateQuestTrackerUI();
      announcePA(`Unlocked & selected ${profile.name} for ${price} CR!`);
      renderLockerUI();
      saveGameProgress(false);
    }
  });
  return true;
}

function isItemEquipped(item) {
  const profile = PLAYER_PROFILES[state.charId];
  const outfit = state.outfits[state.charId] || {};
  if (item.slot === 'preset') {
    return (outfit.coat || profile.coat) === item.coat
      && (outfit.shirt || profile.shirt) === item.shirt
      && (outfit.scarf || profile.scarf) === item.scarf;
  }
  if (item.slot === 'hat') return (outfit.hat || 'none') === item.hatStyle;
  if (item.slot === 'glasses') return (outfit.glasses || 'none') === item.glassStyle;
  if (item.slot === 'backGear') return (outfit.backGear || 'none') === item.backStyle;
  if (item.slot === 'chain') return (outfit.chain || 'none') === item.chainStyle;
  const cur = outfit[item.slot] !== undefined ? outfit[item.slot] : profile[item.slot];
  return cur === item.color;
}

function renderLockerUI() {
  const profile = PLAYER_PROFILES[state.charId];
  const outfit = state.outfits[state.charId] || {};

  // Top mode tabs
  document.querySelectorAll('.locker-mode-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === state.lockerTab);
  });
  const credEl = document.getElementById('lockerCreditsVal');
  if (credEl) credEl.textContent = `${quests.credits} CR`;

  // Left preview stage
  const previewEl = document.getElementById('lockerAvatarPreview');
  if (previewEl) previewEl.innerHTML = renderCharacterSvg(profile, outfit);
  const nameEl = document.getElementById('lockerCharName');
  if (nameEl) nameEl.textContent = profile.name;
  const roleEl = document.getElementById('lockerCharRole');
  if (roleEl) roleEl.textContent = profile.role || 'Nowhere Line Commuter';

  // Category sidebar
  const catWrap = document.getElementById('lockerCatTabs');
  if (catWrap) {
    catWrap.innerHTML = '';
    if (state.lockerTab === 'wardrobe') {
      LOCKER_CATEGORIES.forEach((cat) => {
        const itemsInCat = LOCKER_CATALOG.filter((i) => i.slot === cat.id);
        const ownedCount = itemsInCat.filter((i) => state.unlockedItems.has(i.id)).length;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'locker-cat-btn' + (state.lockerCategory === cat.id ? ' is-active' : '');
        btn.innerHTML = `<span>${cat.label}</span><span class="cat-count">${ownedCount}/${itemsInCat.length}</span>`;
        btn.addEventListener('click', () => {
          state.lockerCategory = cat.id;
          renderLockerUI();
        });
        catWrap.appendChild(btn);
      });
    } else if (state.lockerTab === 'characters') {
      const totalChars = Object.keys(PLAYER_PROFILES).length;
      const ownedChars = state.unlockedChars.size;
      const info = document.createElement('div');
      info.className = 'locker-cat-btn is-active';
      info.innerHTML = `<span>Commuter Roster</span><span class="cat-count">${ownedChars}/${totalChars}</span>`;
      catWrap.appendChild(info);
    } else {
      const shopFilters = [
        { id: 'all', label: 'All Shop Items' },
        { id: 'luxury', label: 'Luxury & 3D Gear' },
        { id: 'chars', label: 'Unlockable Characters' },
        { id: 'coat', label: 'Outerwear & Coats' },
        { id: 'preset', label: 'Full Outfit Sets' },
        { id: 'gear', label: 'Shirts, Scarves & Gear' }
      ];
      if (!shopFilters.some((f) => f.id === state.shopFilter)) state.shopFilter = 'all';
      shopFilters.forEach((f) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'locker-cat-btn' + (state.shopFilter === f.id ? ' is-active' : '');
        btn.innerHTML = `<span>${f.label}</span>`;
        btn.addEventListener('click', () => {
          state.shopFilter = f.id;
          renderLockerUI();
        });
        catWrap.appendChild(btn);
      });
    }
  }

  const titleEl = document.getElementById('lockerSectionTitle');
  const hintEl = document.getElementById('lockerSectionHint');
  const grid = document.getElementById('lockerItemGrid');
  if (!grid) return;
  grid.innerHTML = '';

  // TAB 1: WARDROBE
  if (state.lockerTab === 'wardrobe') {
    const cat = LOCKER_CATEGORIES.find((c) => c.id === state.lockerCategory) || LOCKER_CATEGORIES[0];
    titleEl.textContent = cat.label.toUpperCase();
    hintEl.textContent = 'Click any owned garment to equip live in 3D, or unlock locked items via Quests or Credits.';
    const items = LOCKER_CATALOG.filter((i) => i.slot === cat.id);
    items.forEach((item) => {
      const owned = state.unlockedItems.has(item.id);
      const equipped = owned && isItemEquipped(item);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `locker-card${equipped ? ' is-equipped' : ''}${!owned ? ' is-locked' : ''}`;
      const badgeText = equipped
        ? 'WEARING'
        : owned
          ? 'OWNED'
          : (item.questUnlock ? 'QUEST / SHOP' : `${item.price} CR`);
      const badgeClass = equipped
        ? 'is-equipped'
        : owned
          ? 'is-owned'
          : (item.questUnlock ? 'is-quest' : 'is-price');
      const subLine = owned
        ? item.desc
        : (item.questUnlock ? `Free from "${item.questName}" or buy for ${item.price} CR` : `${item.desc} · ${item.price} CR`);
      card.innerHTML = `
          <div class="locker-rarity-bar is-${item.rarity}"></div>
          <div class="locker-card-art">
            ${renderItemSvg(item)}
            <span class="locker-card-badge ${badgeClass}">${badgeText}</span>
          </div>
          <div class="locker-card-info">
            <strong>${item.name}</strong>
            <span>${subLine}</span>
          </div>
        `;
      card.addEventListener('click', () => {
        if (owned) {
          applyOutfitToActiveCharacter(buildOutfitPatchForItem(item));
          announcePA(`Equipped ${item.name}`);
        } else {
          purchaseLockerItem(item);
        }
      });
      grid.appendChild(card);
    });
    return;
  }

  // TAB 2: CHARACTERS
  if (state.lockerTab === 'characters') {
    titleEl.textContent = 'PLAYABLE COMMUTERS & INSANE-QUEST LEGENDS';
    hintEl.textContent = 'Unlock special commuters via Quests, Credit Shop, or conquer INSANE Quests for exclusive legends!';
    Object.values(PLAYER_PROFILES).forEach((p) => {
      const owned = state.unlockedChars.has(p.id);
      const active = state.charId === p.id;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `locker-card is-char-card${active ? ' is-equipped' : ''}${!owned ? ' is-locked' : ''}`;
      const badgeClass = active ? 'is-equipped' : (owned ? 'is-owned' : 'is-quest');
      const questTierLabel = p.questName?.includes('[HARD]')
        ? 'HARD QUEST'
        : (p.questName?.includes('[MASTER]') ? 'MASTER QUEST' : 'INSANE QUEST');
      const badgeText = active ? 'ACTIVE' : (owned ? 'SELECT' : (p.questOnly ? questTierLabel : `${p.price} CR`));
      const subText = owned
        ? `${p.role || 'Commuter'} · Speed ${p.speed.toFixed(1)}`
        : (p.questOnly ? `Quest-Exclusive: "${p.questName}"` : `Quest: "${p.questName}" OR Buy ${p.price} CR`);
      card.innerHTML = `
          <div class="locker-rarity-bar is-${owned ? 'rare' : 'legendary'}"></div>
          <div class="locker-card-art is-portrait">
            ${renderCharacterSvg(p, state.outfits[p.id] || {})}
            <span class="locker-card-badge ${badgeClass}">${badgeText}</span>
          </div>
          <div class="locker-card-info">
            <strong>${p.name}</strong>
            <span>${subText}</span>
            <p class="locker-card-bio">${p.bio || ''}</p>
          </div>
        `;
      card.addEventListener('click', () => {
        if (owned) {
          selectCharacter(p.id);
          renderLockerUI();
        } else if (p.questOnly) {
          if (p.questUnlock && QUEST_DEFS[p.questUnlock]) {
            quests.trackedId = p.questUnlock;
            updateQuestTrackerUI();
          }
          announcePA(`${p.name} is Quest-Exclusive! Complete "${p.questName}" to unlock — now tracked on your HUD.`);
        } else {
          purchaseCharacter(p);
        }
      });
      grid.appendChild(card);
    });
    return;
  }

  // TAB 3: CREDIT SHOP
  titleEl.textContent = 'NOWHERE CREDIT SHOP';
  hintEl.textContent = `Spend mission Credits (${quests.credits} CR available) on Teleport Tokens, 3D luxury gear & characters.`;

  // FEATURED CONSUMABLE: ONE-TIME TELEPORT TOKEN (350 CR)
  if (state.shopFilter === 'all' || state.shopFilter === 'luxury') {
    const tpPrice = 350;
    const tpSvg = `<svg viewBox="0 0 110 92" aria-hidden="true">
      <defs><radialGradient id="tp-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.75"/><stop offset="100%" stop-color="#0284c7" stop-opacity="0"/></radialGradient></defs>
      <circle cx="55" cy="46" r="34" fill="url(#tp-glow)"/>
      <circle cx="55" cy="46" r="24" fill="#0c192c" stroke="#38bdf8" stroke-width="2.6" stroke-dasharray="6 4"/>
      <circle cx="55" cy="46" r="14" fill="none" stroke="#bae6fd" stroke-width="2"/>
      <polygon points="55,32 61,46 55,60 49,46" fill="#38bdf8"/>
    </svg>`;
    const tpCard = document.createElement('button');
    tpCard.type = 'button';
    tpCard.className = 'locker-card is-locked';
    tpCard.innerHTML = `
      <div class="locker-rarity-bar is-legendary"></div>
      <div class="locker-card-art">
        ${tpSvg}
        <span class="locker-card-badge ${quests.credits >= tpPrice ? 'is-price' : 'is-quest'}">${tpPrice} CR</span>
      </div>
      <div class="locker-card-info">
        <strong>One-Time Teleport Token</strong>
        <span>Warp instantly to ANY station, building interior, or landmark! (Owned: ${state.teleportTokens})</span>
      </div>
    `;
    tpCard.addEventListener('click', () => {
      openPurchaseConfirm({
        title: 'Buy One-Time Teleport Token?',
        desc: `Instantly teleport anywhere in Nowhere City or Northstar City — including inside any of the 53 buildings! You currently own ${state.teleportTokens}.`,
        price: tpPrice,
        svgHtml: tpSvg,
        onConfirm: () => {
          if (quests.credits < tpPrice) return;
          quests.credits -= tpPrice;
          state.teleportTokens += 1;
          audio.playValidatorBeep();
          syncTeleportUI();
          updateQuestTrackerUI();
          announcePA(`Purchased 1 Teleport Token! Press T or click TP (${state.teleportTokens}) to warp anywhere.`);
          renderLockerUI();
          saveGameProgress(false);
        }
      });
    });
    grid.appendChild(tpCard);
  }

  const showChars = state.shopFilter === 'all' || state.shopFilter === 'chars';
  if (showChars) {
    Object.values(PLAYER_PROFILES).filter((p) => p.unlockedByDefault === false && !p.questOnly).forEach((p) => {
      const owned = state.unlockedChars.has(p.id);
      const canAfford = quests.credits >= (p.price || 750);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `locker-card is-char-card${owned ? ' is-equipped' : ' is-locked'}`;
      card.innerHTML = `
          <div class="locker-rarity-bar is-legendary"></div>
          <div class="locker-card-art is-portrait">
            ${renderCharacterSvg(p, state.outfits[p.id] || {})}
            <span class="locker-card-badge ${owned ? 'is-owned' : (canAfford ? 'is-price' : 'is-quest')}">${owned ? 'UNLOCKED' : `${p.price} CR`}</span>
          </div>
          <div class="locker-card-info">
            <strong>${p.name} (Character)</strong>
            <span>${owned ? 'Owned · Click to play as ' + p.name : `Buy for ${p.price} CR · Or finish "${p.questName}"`}</span>
          </div>
        `;
      card.addEventListener('click', () => {
        if (owned) {
          selectCharacter(p.id);
          renderLockerUI();
        } else {
          purchaseCharacter(p);
        }
      });
      grid.appendChild(card);
    });
  }

  const shopItems = LOCKER_CATALOG.filter((item) => {
    if (item.price <= 0) return false;
    if (state.shopFilter === 'chars') return false;
    if (state.shopFilter === 'luxury') return ['hat', 'glasses', 'backGear', 'chain'].includes(item.slot) || item.price >= 800;
    if (state.shopFilter === 'coat') return item.slot === 'coat';
    if (state.shopFilter === 'preset') return item.slot === 'preset';
    if (state.shopFilter === 'gear') return ['shirt', 'scarf', 'pants', 'shoes', 'bag'].includes(item.slot);
    return true;
  });

  shopItems.forEach((item) => {
    const owned = state.unlockedItems.has(item.id);
    const equipped = owned && isItemEquipped(item);
    const canAfford = quests.credits >= item.price;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `locker-card${equipped ? ' is-equipped' : ''}${!owned ? ' is-locked' : ''}`;
    card.innerHTML = `
        <div class="locker-rarity-bar is-${item.rarity}"></div>
        <div class="locker-card-art">
          ${renderItemSvg(item)}
          <span class="locker-card-badge ${equipped ? 'is-equipped' : (owned ? 'is-owned' : (canAfford ? 'is-price' : 'is-quest'))}">${equipped ? 'WEARING' : (owned ? 'OWNED' : `${item.price} CR`)}</span>
        </div>
        <div class="locker-card-info">
          <strong>${item.name}</strong>
          <span>${owned ? 'Click to wear now' : (item.questUnlock ? `${item.price} CR · Or unlock via "${item.questName}"` : item.desc)}</span>
        </div>
      `;
    card.addEventListener('click', () => {
      if (owned) {
        applyOutfitToActiveCharacter(buildOutfitPatchForItem(item));
        announcePA(`Equipped ${item.name}`);
      } else {
        purchaseLockerItem(item);
      }
    });
    grid.appendChild(card);
  });
}

function initWardrobeUI() {
  document.querySelectorAll('.locker-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      closePurchaseConfirm();
      state.lockerTab = btn.dataset.tab || 'wardrobe';
      renderLockerUI();
    });
  });
  const confirmCancel = document.getElementById('lockerConfirmCancelBtn');
  const confirmBuy = document.getElementById('lockerConfirmBuyBtn');
  const confirmOverlay = document.getElementById('lockerConfirmOverlay');
  if (confirmCancel) confirmCancel.addEventListener('click', closePurchaseConfirm);
  if (confirmBuy) {
    confirmBuy.addEventListener('click', () => {
      const fn = pendingPurchaseConfirm;
      closePurchaseConfirm();
      if (fn) fn();
    });
  }
  if (confirmOverlay) {
    confirmOverlay.addEventListener('click', (e) => {
      if (e.target === confirmOverlay) closePurchaseConfirm();
    });
  }
  syncCharacterSwitcherHUD();
  syncTeleportUI();
  renderLockerUI();
}

function openWardrobe(initialTab = 'wardrobe') {
  if (state.dead) return;
  clearHeldKeys();
  closePurchaseConfirm();
  syncQuestUnlocks(true);
  state.lockerTab = typeof initialTab === 'string' ? initialTab : 'wardrobe';
  renderLockerUI();
  const dlg = document.getElementById('wardrobeDialog');
  if (!dlg.open) dlg.showModal();
}

/* ============================================================================
   ONE-TIME TELEPORT TOKEN DESTINATION PICKER (KEY T)
   ============================================================================ */
function syncTeleportUI() {
  const hudBadge = document.getElementById('tpTokenCount');
  if (hudBadge) hudBadge.textContent = String(state.teleportTokens);
  const dlgBadge = document.getElementById('tpDialogTokens');
  if (dlgBadge) dlgBadge.textContent = String(state.teleportTokens);
}

function getTeleportDestinations() {
  const list = [];
  STATION_SPECS.forEach((st) => {
    list.push({
      id: `st-${st.id}`,
      type: 'station',
      tag: st.z >= TUNNEL_Z_END ? 'NORTHSTAR STATION' : 'NOWHERE STATION',
      name: st.name,
      sub: st.district || 'Rail Platform',
      x: st.openEast ? 4.2 : -4.2,
      y: PLATFORM_Y,
      z: st.z
    });
  });
  (world.buildingDoors || []).forEach((door, idx) => {
    const nearSt = getNearestStation(door.z);
    list.push({
      id: `bldg-${door.interiorId}-${idx}`,
      type: 'building',
      tag: 'BUILDING INTERIOR',
      name: door.name || door.buildingName || 'City Building',
      sub: `Near ${nearSt.name} · Warps inside`,
      door
    });
  });
  const landmarks = [
    { id: 'lm-capybara', name: 'Capybara Sanctuary & Petting Zoo', sub: 'Dream Alley · Uma’s Yuzu Hot Spring', x: 18.5, y: 0.25, z: 720 },
    { id: 'lm-court', name: 'Nowhere Park Basketball Court', sub: 'Downtown Central · Pickup Hoops', x: 48.0, y: 0.25, z: 1368 },
    { id: 'lm-fountain', name: 'Nowhere City Central Fountain', sub: 'Downtown Central Plaza', x: 42.0, y: 0.25, z: 1488 },
    { id: 'lm-jail', name: 'Nowhere County Jail Yard', sub: 'East Avenue · Courthouse District', x: 84.0, y: 0.25, z: 1365 },
    { id: 'lm-aurora-pier', name: 'Aurora Overlook Pier', sub: 'Aurora Terminus · Waterfront Fishing & Beacon', x: 24.0, y: 0.45, z: 4200 }
  ];
  landmarks.forEach((lm) => list.push({ ...lm, type: 'landmark', tag: 'OUTDOOR LANDMARK' }));
  return list;
}

function executeTeleport(dest) {
  if (state.teleportTokens <= 0) {
    announcePA('No Teleport Tokens! Buy one in the Credit Shop (B) for 350 CR.');
    return;
  }
  state.teleportTokens -= 1;
  syncTeleportUI();
  const dlg = document.getElementById('teleportDialog');
  if (dlg && dlg.open) dlg.close();

  if (state.carRide.active) exitCarRide(false);
  if (train.manualDrive) toggleManualDrive();
  state.player.seated = false;
  state.player.aboardTrain = false;
  state.jail.imprisoned = false;
  state.encounter.mode = 'none';

  audio.playSynthChord('dj');
  audio.playDoorChime(true);

  if (dest.type === 'building' && dest.door) {
    state.activeInterior = null;
    state.player.pos.x = dest.door.x;
    state.player.pos.y = 0.25;
    state.player.pos.z = dest.door.z;
    enterBuilding(dest.door);
    announcePA(`Teleported inside ${dest.name}! (${state.teleportTokens} token${state.teleportTokens === 1 ? '' : 's'} left)`);
  } else {
    state.activeInterior = null;
    state.player.pos.x = dest.x;
    state.player.pos.y = dest.y;
    state.player.pos.z = dest.z;
    state.player.velY = 0;
    state.player.grounded = true;
    audio.setMusicTrack(dest.z >= TUNNEL_Z_END - 12 ? 'northstar' : 'main');
    announcePA(`Teleported to ${dest.name}! (${state.teleportTokens} token${state.teleportTokens === 1 ? '' : 's'} left)`);
  }
  updateQuestTrackerUI();
  saveGameProgress(false);
}

function renderTeleportList() {
  syncTeleportUI();
  const emptyBanner = document.getElementById('tpEmptyBanner');
  if (emptyBanner) emptyBanner.hidden = state.teleportTokens > 0;
  document.querySelectorAll('.tp-filter-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.tpFilter === state.tpFilter);
  });
  const grid = document.getElementById('tpDestGrid');
  if (!grid) return;
  grid.innerHTML = '';
  const q = (state.tpSearch || '').trim().toLowerCase();
  const items = getTeleportDestinations().filter((d) => {
    if (state.tpFilter !== 'all' && d.type !== state.tpFilter) return false;
    if (q && !d.name.toLowerCase().includes(q) && !d.sub.toLowerCase().includes(q) && !d.tag.toLowerCase().includes(q)) return false;
    return true;
  });
  items.forEach((dest) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tp-dest-card';
    btn.disabled = state.teleportTokens <= 0;
    const tagClass = dest.type === 'building' ? 'is-building' : (dest.type === 'landmark' ? 'is-landmark' : '');
    btn.innerHTML = `
      <span class="tp-dest-tag ${tagClass}">${dest.tag}</span>
      <strong>${dest.name}</strong>
      <span>${dest.sub}</span>
    `;
    btn.addEventListener('click', () => executeTeleport(dest));
    grid.appendChild(btn);
  });
}

function openTeleportDialog() {
  if (state.dead) return;
  clearHeldKeys();
  renderTeleportList();
  const dlg = document.getElementById('teleportDialog');
  if (dlg && !dlg.open) dlg.showModal();
}

/* ============================================================================
   PLAYABLE HIT AVENUE PARK CHESS (~1000 ELO NPC — ARTHUR)
   ============================================================================ */
const parkChess = new ParkChessGame();
let chessSelected = null;
let chessLegalMoves = [];
let chessAiTimer = null;

function setChessBanter(msg) {
  const el = document.getElementById('chessBanter');
  if (el) el.textContent = msg;
}

function renderParkChessBoard() {
  const boardEl = document.getElementById('chessBoard');
  const turnEl = document.getElementById('chessTurnPill');
  const capW = document.getElementById('chessCapWhite');
  const capB = document.getElementById('chessCapBlack');
  const movesEl = document.getElementById('chessMovesList');
  if (!boardEl) return;

  if (turnEl) {
    if (parkChess.status === 'checkmate-w') turnEl.textContent = 'CHECKMATE · YOU WIN!';
    else if (parkChess.status === 'checkmate-b') turnEl.textContent = 'CHECKMATE · ARTHUR WINS';
    else if (parkChess.status === 'stalemate') turnEl.textContent = 'STALEMATE · DRAW';
    else if (parkChess.turn === 'w') turnEl.textContent = parkChess.isInCheck(parkChess.board, 'w') ? 'CHECK! YOUR MOVE' : 'YOUR MOVE (WHITE)';
    else turnEl.textContent = 'ARTHUR IS THINKING...';
  }

  const inCheckKing = parkChess.isInCheck(parkChess.board, parkChess.turn)
    ? parkChess.findKing(parkChess.board, parkChess.turn)
    : null;

  boardEl.innerHTML = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = document.createElement('button');
      sq.type = 'button';
      const isLight = (r + c) % 2 === 0;
      let cls = `chess-sq ${isLight ? 'is-light' : 'is-dark'}`;
      if (parkChess.lastMove && ((parkChess.lastMove.fr === r && parkChess.lastMove.fc === c) || (parkChess.lastMove.tr === r && parkChess.lastMove.tc === c))) {
        cls += ' is-last';
      }
      if (chessSelected && chessSelected.r === r && chessSelected.c === c) cls += ' is-selected';
      if (inCheckKing && inCheckKing.r === r && inCheckKing.c === c) cls += ' is-check';
      const legalTarget = chessLegalMoves.find((m) => m.tr === r && m.tc === c);
      if (legalTarget) {
        cls += parkChess.board[r][c] ? ' is-legal-capture' : ' is-legal';
      }
      sq.className = cls;

      const piece = parkChess.board[r][c];
      let html = '';
      if (c === 0) html += `<span class="chess-coord is-rank">${8 - r}</span>`;
      if (r === 7) html += `<span class="chess-coord is-file">${'abcdefgh'[c]}</span>`;
      if (piece) {
        html += `<span class="chess-piece is-${piece[0]}">${PIECE_SVGS[piece[1]]}</span>`;
      }
      sq.innerHTML = html;

      sq.addEventListener('click', () => onChessSquareClick(r, c));
      boardEl.appendChild(sq);
    }
  }

  if (capW) capW.innerHTML = parkChess.capturedByWhite.map((p) => `<span class="chess-piece is-${p[0]}">${PIECE_SVGS[p[1]]}</span>`).join('');
  if (capB) capB.innerHTML = parkChess.capturedByBlack.map((p) => `<span class="chess-piece is-${p[0]}">${PIECE_SVGS[p[1]]}</span>`).join('');
  if (movesEl) {
    const pairs = [];
    for (let i = 0; i < parkChess.history.length; i += 2) {
      pairs.push(`${Math.floor(i / 2) + 1}. ${parkChess.history[i]}${parkChess.history[i + 1] ? '  ' + parkChess.history[i + 1] : ''}`);
    }
    movesEl.textContent = pairs.length ? pairs.join('   ') : 'No moves yet — White moves first.';
  }
}

function onChessSquareClick(r, c) {
  if (parkChess.status !== 'playing' || parkChess.turn !== 'w') return;

  const move = chessLegalMoves.find((m) => m.tr === r && m.tc === c);
  if (move) {
    parkChess.makeMove(move);
    chessSelected = null;
    chessLegalMoves = [];
    audio.playValidatorBeep();
    renderParkChessBoard();

    if (parkChess.status === 'checkmate-w') {
      audio.playServiceBell();
      setChessBanter('"Checkmate! Tip of the cap — you outplayed me cleanly!"');
      announcePA('Checkmate! You defeated Park Regular Arthur (~1000 ELO) at Hit Avenue Chess!');
      return;
    }
    if (parkChess.status === 'stalemate') {
      setChessBanter('"Stalemate! A fair draw under the autumn maples."');
      return;
    }

    setChessBanter('"Hmm, interesting line... let me see..."');
    if (chessAiTimer) clearTimeout(chessAiTimer);
    chessAiTimer = setTimeout(() => {
      const npcMove = parkChess.chooseNpcMove();
      if (npcMove) {
        parkChess.makeMove(npcMove);
        audio.playValidatorBeep();
      }
      renderParkChessBoard();
      if (parkChess.status === 'checkmate-b') {
        setChessBanter('"Checkmate! Good game — fancy a rematch?"');
      } else if (parkChess.status === 'stalemate') {
        setChessBanter('"Stalemate! Tough battle."');
      } else if (parkChess.isInCheck(parkChess.board, 'w')) {
        setChessBanter('"Check! Watch your King."');
      } else {
        const quips = [
          '"Your turn! Careful with that diagonal."',
          '"Solid move — let’s see how you handle this."',
          '"I’ve been playing at Hit Avenue tables for ten years. Your move!"',
          '"Not bad! What’s your plan now?"'
        ];
        setChessBanter(quips[parkChess.history.length % quips.length]);
      }
    }, 420);
    return;
  }

  const piece = parkChess.board[r][c];
  if (piece && piece[0] === 'w') {
    chessSelected = { r, c };
    chessLegalMoves = parkChess.getLegalMovesForSquare(r, c);
  } else {
    chessSelected = null;
    chessLegalMoves = [];
  }
  renderParkChessBoard();
}

function openParkChess(resetMatch = false) {
  if (state.dead) return;
  clearHeldKeys();
  if (chessAiTimer) { clearTimeout(chessAiTimer); chessAiTimer = null; }
  if (resetMatch || parkChess.status !== 'playing') {
    parkChess.reset();
    chessSelected = null;
    chessLegalMoves = [];
    setChessBanter('"Grab a seat by the maples! You play White — make your opening move."');
  }
  renderParkChessBoard();
  const dlg = document.getElementById('chessDialog');
  if (dlg && !dlg.open) dlg.showModal();
}

/* ============================================================================
   HUD, DIALOGUE, QUESTS & INTERACTIVE SCHEMATIC MAP
   ============================================================================ */
function announcePA(text) {
  const el = document.getElementById('paBanner');
  document.getElementById('paText').textContent = text;
  el.hidden = false;
  if (state.paTimer) clearTimeout(state.paTimer);
  state.paTimer = setTimeout(() => { el.hidden = true; }, 4800);
}

function updateQuestTrackerUI() {
  syncQuestUnlocks(false);
  const sum = quests.getTrackerSummary();
  document.getElementById('questTitle').textContent = sum.title;
  document.getElementById('questObjective').textContent = sum.objective;
  document.getElementById('creditsBadge').textContent = `${sum.credits} CR`;
  document.getElementById('questProgressCount').textContent = `${sum.completedCount}/${sum.totalCount}`;
  const lockerCred = document.getElementById('lockerCreditsVal');
  if (lockerCred) lockerCred.textContent = `${sum.credits} CR`;

  const wp = quests.getActiveWaypoint();
  const distEl = document.getElementById('questDistBadge');
  if (wp && !state.activeInterior) {
    const d = Math.round(Math.hypot(wp.x - state.player.pos.x, wp.z - state.player.pos.z));
    distEl.textContent = d < 12 ? 'HERE' : `${d}m`;
  } else {
    distEl.textContent = '';
  }
}

function typeDialogueText(fullText) {
  if (state.dialogueTypingTimer) {
    clearInterval(state.dialogueTypingTimer);
    state.dialogueTypingTimer = null;
  }
  const safeText = String(fullText ?? '');
  state.dialogueFullText = safeText;
  const el = document.getElementById('dlgText');
  el.textContent = '';
  let idx = 0;
  state.dialogueTypingTimer = setInterval(() => {
    idx += 3;
    if (idx >= safeText.length) {
      el.textContent = safeText;
      clearInterval(state.dialogueTypingTimer);
      state.dialogueTypingTimer = null;
    } else {
      el.textContent = safeText.slice(0, idx);
    }
  }, 16);
}

function finishDialogueTyping() {
  if (state.dialogueTypingTimer) {
    clearInterval(state.dialogueTypingTimer);
    state.dialogueTypingTimer = null;
    document.getElementById('dlgText').textContent = state.dialogueFullText;
    return true;
  }
  return false;
}

function openDialogue(npc, text, opts = {}) {
  // Support both openDialogue(npc, text, opts) and single-object openDialogue({ name, role, text, primaryLabel, onPrimary, ... })
  if (text === undefined && npc && typeof npc === 'object' && typeof npc.text === 'string') {
    opts = { ...npc, hint: npc.hint || npc.questLine };
    text = npc.text;
  } else if (opts && !opts.hint && opts.questLine) {
    opts = { ...opts, hint: opts.questLine };
  }
  clearHeldKeys();
  state.dialogueOpen = true;
  state.dialoguePrimaryAction = opts.onPrimary || null;
  state.dialogueTopicAction = opts.onTopic || null;

  const avatar = document.getElementById('dlgAvatar');
  avatar.textContent = npc.initials || npc.name.slice(0, 2).toUpperCase();
  avatar.style.background = npc.accent || '#e5833b';
  document.getElementById('dlgName').textContent = npc.name;
  document.getElementById('dlgRole').textContent = npc.role;

  const hintEl = document.getElementById('dlgHint');
  if (opts.hint) {
    hintEl.textContent = opts.hint;
    hintEl.hidden = false;
  } else {
    hintEl.hidden = true;
  }

  const topicBtn = document.getElementById('dlgTopicBtn');
  if (opts.topicLabel && opts.onTopic) {
    topicBtn.textContent = opts.topicLabel;
    topicBtn.hidden = false;
  } else {
    topicBtn.hidden = true;
  }

  const pBtn = document.getElementById('dlgPrimaryBtn');
  if (opts.primaryLabel && opts.onPrimary) {
    pBtn.textContent = opts.primaryLabel;
    pBtn.hidden = false;
  } else {
    pBtn.hidden = true;
  }

  document.getElementById('dialogueCard').hidden = false;
  typeDialogueText(text);
}

function closeDialogue() {
  if (state.dialogueTypingTimer) {
    clearInterval(state.dialogueTypingTimer);
    state.dialogueTypingTimer = null;
  }
  state.dialogueOpen = false;
  state.dialoguePrimaryAction = null;
  state.dialogueTopicAction = null;
  document.getElementById('dialogueCard').hidden = true;
}

function openQuestJournal() {
  const list = document.getElementById('questList');
  list.innerHTML = '';
  Object.values(QUEST_DEFS).forEach((def) => {
    const q = quests.state[def.id];
    const tracked = quests.trackedId === def.id;
    const row = document.createElement('div');
    row.className = 'q-item' + (tracked ? ' is-tracked' : '') + (q.status === 'completed' ? ' is-done' : '');

    let stepTxt = def.steps[q.stage] || 'Completed';
    if (def.id === 'full-line-explorer' && q.status !== 'completed') {
      stepTxt = `Discover all 8 stations (${quests.visitedStations.size} / 8 visited)`;
    }
    const statusLabel = q.status === 'completed' ? 'COMPLETE' : (q.status === 'active' ? 'IN PROGRESS' : 'AVAILABLE');
    row.innerHTML = `
      <div>
        <div class="q-item-title">${def.title}</div>
        <div class="q-item-desc">${stepTxt}</div>
      </div>
      <div class="q-item-right">
        <span class="q-reward">+${def.reward} CR &middot; ${statusLabel}</span>
      </div>
    `;
    if (q.status !== 'completed') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mini-action-btn' + (tracked ? ' is-accent' : '');
      btn.textContent = tracked ? 'Tracking' : 'Track Quest';
      btn.addEventListener('click', () => {
        quests.trackedId = def.id;
        updateQuestTrackerUI();
        openQuestJournal();
      });
      row.querySelector('.q-item-right').appendChild(btn);
    }
    list.appendChild(row);
  });
  renderFieldSecretsSection();
  const dlg = document.getElementById('questDialog');
  if (!dlg.open) dlg.showModal();
}

const EASTER_EGG_DEFS = [
  {
    id: 'egg-golden-spike',
    name: '1904 Golden Rail Spike',
    zone: 'HIT AVENUE',
    reward: 250,
    sfx: 'bell',
    clue: 'A ceremonial brass-and-gold track monument hidden just west of the southern end of Hit Avenue.',
    message: 'The 1904 ceremonial Golden Rail Spike rises from its stone plinth in a golden shockwave.'
  },
  {
    id: 'egg-capy-king',
    name: 'Capybara King Yuzu Shrine',
    zone: 'DREAM ALLEY',
    reward: 250,
    sfx: 'bell',
    clue: 'Behind Uma\'s Capybara Sanctuary in Dream Alley sits a carved shrine crowned with a golden citrus fruit.',
    message: 'The Sacred Golden Yuzu levitates and spins above the Capybara King Shrine.'
  },
  {
    id: 'egg-bay-whale',
    name: 'Harbor Bay Humpback Breach',
    zone: 'HARBOR BAY',
    reward: 350,
    sfx: 'whale',
    clue: 'Ring the brass whale-watcher bell on the eastern shore of Treasure Island — or sail into deep Harbor Bay.',
    message: 'A colossal 14-meter Humpback Whale breaches high above Harbor Bay in a thunderous spray.'
  },
  {
    id: 'egg-time-capsule',
    name: '1978 Transit Time Capsule',
    zone: 'DOWNTOWN CENTRAL',
    reward: 300,
    sfx: 'bell',
    clue: 'A sealed brass cylinder buried beside the Downtown Central plaza projects a relic of the original fleet.',
    message: 'The 1978 brass vault unseals, projecting a spinning golden hologram of Car 2066A.'
  },
  {
    id: 'egg-street-concert',
    name: 'Phantom Midnight Gramophone',
    zone: 'MIDTOWN PLAZA',
    reward: 250,
    sfx: 'jazz',
    clue: 'An antique brass horn gramophone rests along the eastern promenade of Midtown Plaza.',
    message: 'A warm theater spotlight descends from the sky as the Phantom Gramophone plays a midnight chord.'
  },
  {
    id: 'egg-meteorite',
    name: 'Pinecrest Space Meteorite',
    zone: 'PINECREST RIDGE',
    reward: 300,
    sfx: 'dj',
    clue: 'A smoking crater west of the Pinecrest Ridge tracks cradles an iridescent stone from orbit.',
    message: 'The Pinecrest Meteorite levitates inside a spinning emerald orbital ring.'
  },
  {
    id: 'egg-ice-crystal',
    name: 'Harmonic Alpine Ice-Crystals',
    zone: 'MOUNTAIN TERRAIN',
    reward: 300,
    sfx: 'synth',
    clue: 'A cluster of resonant cyan crystal spires juts out of the snowfield east of Mountain Terrain.',
    message: 'Five alpine ice spires oscillate in a shimmering harmonic chord across the snowfield.'
  },
  {
    id: 'egg-sky-fireworks',
    name: 'Starlight Spire Fireworks Console',
    zone: 'NORTHSTAR CITY',
    reward: 400,
    sfx: 'dj',
    clue: 'A brass launch console overlooks the neon boulevard of Northstar City, wired to five sky-rockets.',
    message: 'Five orbital sky-rockets streak above Northstar City and burst into neon constellations.'
  }
];

let eggStampTimer = null;
function showEggStamp(def, isNew) {
  const el = document.getElementById('eggStamp');
  if (!el) return;
  const kicker = document.getElementById('eggStampKicker');
  const title = document.getElementById('eggStampTitle');
  const badge = document.getElementById('eggStampReward');
  const count = state.foundEggs.size;
  kicker.textContent = isNew
    ? `FIELD SECRET DISCOVERED · ${count} / ${EASTER_EGG_DEFS.length}`
    : `FIELD SECRET REPLAY · ${def.zone}`;
  title.textContent = def.name;
  badge.textContent = isNew ? `+${def.reward} CR` : 'LOGGED';
  badge.classList.toggle('is-new', isNew);
  el.hidden = false;
  el.classList.remove('is-visible');
  void el.offsetWidth;
  el.classList.add('is-visible');
  if (eggStampTimer) clearTimeout(eggStampTimer);
  eggStampTimer = setTimeout(() => {
    el.classList.remove('is-visible');
    setTimeout(() => { el.hidden = true; }, 260);
  }, 4600);
}

function triggerEasterEggDiscovery(eggId) {
  const def = EASTER_EGG_DEFS.find((e) => e.id === eggId);
  if (!def) return;
  world.triggerEasterEgg(eggId);
  if (def.sfx === 'whale') {
    audio.playFoghorn();
    audio.playWaterSplash();
  } else if (def.sfx === 'jazz') {
    audio.playSynthChord('jazz');
  } else if (def.sfx === 'synth') {
    audio.playSynthChord('synth');
  } else if (def.sfx === 'dj') {
    audio.playSynthChord('dj');
  } else {
    audio.playServiceBell();
  }
  const isNew = !state.foundEggs.has(eggId);
  if (isNew) {
    state.foundEggs.add(eggId);
    quests.credits += def.reward;
    updateQuestTrackerUI();
    saveGameProgress(false);
  }
  showEggStamp(def, isNew);
  announcePA(isNew ? `${def.message} (+${def.reward} CR)` : def.message);
}

function renderFieldSecretsSection() {
  const sec = document.getElementById('questSecretsSection');
  if (!sec) return;
  const foundCount = state.foundEggs.size;
  const rows = EASTER_EGG_DEFS.map((def) => {
    const found = state.foundEggs.has(def.id);
    return `<div class="secret-row${found ? ' is-found' : ''}">
      <div class="secret-row-left">
        <span class="secret-zone">${def.zone}</span>
        <div class="secret-title">${found ? def.name : 'Undiscovered Field Secret'}</div>
        <div class="secret-clue">${found ? def.message : def.clue}</div>
      </div>
      <div class="secret-row-right">
        <span class="secret-tag${found ? ' is-found' : ''}">${found ? 'FOUND' : `+${def.reward} CR`}</span>
      </div>
    </div>`;
  }).join('');
  sec.innerHTML = `<div class="secrets-head">
    <span class="secrets-kicker">FIELD SECRETS LOG</span>
    <span class="secrets-count">${foundCount} / ${EASTER_EGG_DEFS.length} DISCOVERED</span>
  </div>
  <div class="secrets-list">${rows}</div>`;
}

const MAP_NODES = [
  { id: 'hit-avenue', x: 54, y: 388 },
  { id: 'amber-crossing', x: 96, y: 342 },
  { id: 'dream-alley', x: 146, y: 300 },
  { id: 'harbor-pier', x: 204, y: 274 },
  { id: 'downtown-central', x: 266, y: 238 },
  { id: 'midtown-plaza', x: 304, y: 194 },
  { id: 'pinecrest-ridge', x: 334, y: 148 },
  { id: 'mountain-terrain', x: 368, y: 104 },
  // 360m Alpine Mountain Tunnel runs from Mountain Terrain -> Northstar Gateway!
  { id: 'northstar-gateway', x: 432, y: 138 },
  { id: 'neon-arcade', x: 478, y: 192 },
  { id: 'skybridge-central', x: 518, y: 126 },
  { id: 'aurora-terminus', x: 558, y: 58 }
];

function zToMapPoint(z) {
  if (z <= STATION_SPECS[0].z) return { x: MAP_NODES[0].x, y: MAP_NODES[0].y };
  for (let i = 0; i < STATION_SPECS.length - 1; i++) {
    const zA = STATION_SPECS[i].z;
    const zB = STATION_SPECS[i + 1].z;
    if (z <= zB) {
      const t = clamp((z - zA) / Math.max(1, zB - zA), 0, 1);
      return { x: lerp(MAP_NODES[i].x, MAP_NODES[i + 1].x, t), y: lerp(MAP_NODES[i].y, MAP_NODES[i + 1].y, t) };
    }
  }
  const last = MAP_NODES[MAP_NODES.length - 1];
  return { x: last.x, y: last.y };
}

function worldToMapPoint(wx, wz) {
  const base = zToMapPoint(wz);
  const ahead = zToMapPoint(Math.min(STATION_SPECS[STATION_SPECS.length - 1].z, wz + 45));
  const behind = zToMapPoint(Math.max(STATION_SPECS[0].z, wz - 45));
  let tx = ahead.x - behind.x;
  let ty = ahead.y - behind.y;
  const len = Math.hypot(tx, ty) || 1;
  tx /= len; ty /= len;
  // East (+X in world) maps to the right/south-east perpendicular of the rail corridor on the schematic!
  const nx = -ty;
  const ny = tx;
  const scale = 0.56;
  return {
    x: clamp(base.x + nx * wx * scale, 14, 606),
    y: clamp(base.y + ny * wx * scale, 14, 426)
  };
}

const WORLD_MAP_LANDMARKS = [
  { id: 'lm-cider', name: 'Maple Press Cider Mill', short: 'Cider Mill', x: 24, z: -3, zone: 'HIT AVENUE', desc: 'Rustic autumn orchard press serving 3D spiced apple cider & warm cinnamon donuts.' },
  { id: 'lm-clock', name: 'Amber Crossing Clocktower', short: 'Clocktower', x: -11, z: 359, zone: 'AMBER CROSSING', desc: 'Historic stone clocktower with a 5-floor walk-in elevator up to the tollable bronze belfry.' },
  { id: 'lm-capy', name: "Uma's Capybara Sanctuary", short: 'Capybara Zoo', x: 24, z: 720, zone: 'DREAM ALLEY', desc: "Uma's real-life capybara petting zoo featuring Gort soaking in the yuzu citrus hot spring." },
  { id: 'lm-light', name: 'Harbor Bay Lighthouse', short: 'Lighthouse', x: 45, z: 1055, zone: 'HARBOR PIER', desc: 'Walk across the wooden footbridge to tour the keeper quarters and ride up to the foghorn lantern.' },
  { id: 'lm-court', name: 'Nowhere Park Basketball Court', short: 'Hoops Court', x: 52, z: 1370, zone: 'NOWHERE CITY', desc: 'Full 3D streetball pickup court — challenge Devon in a smooth first-to-7 NBA 2K-style match.' },
  { id: 'lm-jail', name: 'Nowhere County Jail', short: 'County Jail', x: 89, z: 1365, zone: 'EAST AVENUE', desc: 'Maximum-security transit holding cellblock with a full stealth escape route.' },
  { id: 'lm-cabin', name: 'Pinecrest Fire Lookout Cabin', short: 'Lookout Cabin', x: 24, z: 2156, zone: 'PINECREST RIDGE', desc: 'Timber ranger cabin perched above the pine valley with emergency trail radio gear.' },
  { id: 'lm-lodge', name: 'Summit Alpine Ski Lodge', short: 'Ski Lodge', x: -20, z: 2520, zone: 'MOUNTAIN TERRAIN', desc: 'Snow-capped mountain lodge with roaring fireplace, served 3D Hot Cocoa, Bonfire & Snowball Target Range.' },
  { id: 'lm-obs', name: 'Glacier Observatory', short: 'Observatory', x: 20, z: 2520, zone: 'MOUNTAIN TERRAIN', desc: 'Alpine research dome with an interactive star & nebula telescope (+40 CR per discovery).' },
  { id: 'lm-tunnel', name: 'Northstar Mountain Tunnel', short: 'Alpine Tunnel', x: 0, z: 2780, zone: 'ALPINE MASSIF', desc: '360-meter lit concrete tunnel carved straight through the snow-capped mountains into Northstar City.' }
];

function getBuildingCategory(interiorId) {
  if (['hotel-lobby', 'cyber-hotel-lobby', 'apt-lobby'].includes(interiorId)) return { tag: 'HOTEL / TOWER (5F LIFT)', color: '#a855f7' };
  if (['ramen', 'diner', 'coffee', 'cider-mill', 'club'].includes(interiorId)) return { tag: 'FOOD & NIGHTLIFE', color: '#f472b6' };
  if (['arcade', 'cinema', 'bowling', 'studio', 'museum', 'gallery', 'gym'].includes(interiorId)) return { tag: 'ENTERTAINMENT & CULTURE', color: '#22d3ee' };
  return { tag: 'LANDMARK / COMMERCE', color: '#f59e0b' };
}

function drawSystemMapCanvas() {
  const c = sysMapCtx;
  const w = sysMapCanvas.width;
  const h = sysMapCanvas.height;

  c.fillStyle = '#0b1019';
  c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(255,255,255,0.035)';
  c.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 32) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, h); c.stroke(); }
  for (let gy = 0; gy < h; gy += 32) { c.beginPath(); c.moveTo(0, gy); c.lineTo(w, gy); c.stroke(); }

  c.fillStyle = 'rgba(229, 131, 59, 0.12)';
  c.beginPath(); c.ellipse(84, 368, 72, 54, -0.25, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(229, 131, 59, 0.52)';
  c.font = '700 9px ui-monospace, Menlo, monospace';
  c.fillText('AUTUMN WOODS', 22, 422);

  c.fillStyle = 'rgba(14, 116, 178, 0.22)';
  c.beginPath(); c.moveTo(185, 290); c.quadraticCurveTo(280, 322, 360, 400); c.lineTo(420, 440); c.lineTo(175, 440); c.closePath(); c.fill();
  c.fillStyle = 'rgba(56, 189, 248, 0.55)';
  c.fillText('HARBOR BAY', 240, 365);

  c.fillStyle = 'rgba(251, 146, 60, 0.10)';
  c.fillRect(262, 168, 92, 92);
  c.fillStyle = 'rgba(255, 210, 145, 0.72)';
  c.fillText('NOWHERE CITY', 268, 274);

  // Alpine Peaks & Mountain Tunnel Massif
  c.fillStyle = 'rgba(148, 163, 184, 0.16)';
  c.beginPath(); c.moveTo(318, 140); c.lineTo(392, 42); c.lineTo(454, 140); c.closePath(); c.fill();
  c.fillStyle = 'rgba(186, 210, 238, 0.68)';
  c.fillText('MOUNTAIN TUNNEL', 344, 52);

  // Whole New Second City: Northstar City & Aurora Bay!
  c.fillStyle = 'rgba(236, 72, 153, 0.10)';
  c.fillRect(438, 108, 118, 116);
  c.strokeStyle = 'rgba(34, 211, 238, 0.24)';
  c.lineWidth = 1;
  for (let cx = 454; cx <= 546; cx += 22) { c.beginPath(); c.moveTo(cx, 110); c.lineTo(cx, 222); c.stroke(); }
  for (let cy = 124; cy <= 212; cy += 22) { c.beginPath(); c.moveTo(440, cy); c.lineTo(554, cy); c.stroke(); }
  c.fillStyle = 'rgba(125, 211, 252, 0.8)';
  c.fillText('NORTHSTAR CITY', 452, 238);

  c.fillStyle = 'rgba(52, 211, 153, 0.18)';
  c.beginPath(); c.ellipse(558, 52, 54, 34, -0.2, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(110, 231, 183, 0.75)';
  c.fillText('AURORA BAY', 518, 22);

  // Southern + Mountain Corridor Track Line (Stops 0..7)
  const lineGrad = c.createLinearGradient(50, 388, 370, 100);
  lineGrad.addColorStop(0, '#e5833b');
  lineGrad.addColorStop(0.4, '#38bdf8');
  lineGrad.addColorStop(0.7, '#fb923c');
  lineGrad.addColorStop(1, '#7aa2d4');
  c.strokeStyle = lineGrad;
  c.lineWidth = 5.5;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  for (let i = 0; i <= 7; i++) (i === 0 ? c.moveTo(MAP_NODES[i].x, MAP_NODES[i].y) : c.lineTo(MAP_NODES[i].x, MAP_NODES[i].y));
  c.stroke();

  // Dashed Glowing Mountain Tunnel Segment (Stop 7 Mountain Terrain -> Stop 8 Northstar Gateway)
  c.save();
  c.strokeStyle = '#ffcf7a';
  c.lineWidth = 5;
  c.setLineDash([7, 5]);
  c.beginPath();
  c.moveTo(MAP_NODES[7].x, MAP_NODES[7].y);
  c.lineTo(MAP_NODES[8].x, MAP_NODES[8].y);
  c.stroke();
  c.restore();

  // Northstar City & Aurora Bay Neon Corridor (Stops 8..11)
  const northGrad = c.createLinearGradient(430, 140, 560, 56);
  northGrad.addColorStop(0, '#22d3ee');
  northGrad.addColorStop(0.38, '#ec4899');
  northGrad.addColorStop(0.72, '#a855f7');
  northGrad.addColorStop(1, '#34d399');
  c.strokeStyle = northGrad;
  c.lineWidth = 5.5;
  c.beginPath();
  for (let i = 8; i < MAP_NODES.length; i++) (i === 8 ? c.moveTo(MAP_NODES[i].x, MAP_NODES[i].y) : c.lineTo(MAP_NODES[i].x, MAP_NODES[i].y));
  c.stroke();

  // Dashed Glowing Loop Mountain Tunnel curving from Aurora Terminus (11) all the way back to Hit Avenue (0)!
  c.save();
  c.strokeStyle = 'rgba(255, 196, 108, 0.72)';
  c.lineWidth = 3.2;
  c.setLineDash([6, 5]);
  c.beginPath();
  c.moveTo(MAP_NODES[11].x, MAP_NODES[11].y);
  c.bezierCurveTo(320, 8, 48, 86, MAP_NODES[0].x, MAP_NODES[0].y);
  c.stroke();
  c.fillStyle = 'rgba(255, 212, 138, 0.78)';
  c.font = '700 8.5px ui-monospace, Menlo, monospace';
  c.fillText('HIT AVE LOOP TUNNEL', 142, 46);
  c.restore();

  const wp = quests.getActiveWaypoint();
  const isWorldMap = state.mapMode === 'world';

  // In MAIN WORLD MAP mode: plot ALL 49 enterable buildings & ALL major landmarks!
  // In TRAIN-STATION KIOSK mode: show ONLY the 12 train stations!
  if (isWorldMap) {
    // 1. All 49 Enterable Buildings (color-coded city squares)
    for (const d of world.buildingDoors) {
      const pt = worldToMapPoint(d.doorX, d.doorZ);
      const cat = getBuildingCategory(d.interiorId);
      const isSel = state.selectedMapPoi && state.selectedMapPoi.id === d.id;
      if (isSel) {
        c.strokeStyle = '#ffffff'; c.lineWidth = 2;
        c.beginPath(); c.arc(pt.x, pt.y, 7.5, 0, Math.PI * 2); c.stroke();
      }
      c.fillStyle = cat.color;
      c.strokeStyle = '#090d14';
      c.lineWidth = 1.2;
      c.fillRect(pt.x - 3.1, pt.y - 3.1, 6.2, 6.2);
      c.strokeRect(pt.x - 3.1, pt.y - 3.1, 6.2, 6.2);
    }

    // 2. All Major World Landmarks (gold diamonds + crisp map labels)
    for (const lm of WORLD_MAP_LANDMARKS) {
      const pt = worldToMapPoint(lm.x, lm.z);
      const isSel = state.selectedMapPoi && state.selectedMapPoi.id === lm.id;
      c.save();
      c.translate(pt.x, pt.y);
      if (isSel) {
        c.strokeStyle = '#ffffff'; c.lineWidth = 2;
        c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 2); c.stroke();
      }
      c.rotate(Math.PI * 0.25);
      c.fillStyle = '#f59e0b';
      c.strokeStyle = '#0b1019';
      c.lineWidth = 1.6;
      c.fillRect(-4.2, -4.2, 8.4, 8.4);
      c.strokeRect(-4.2, -4.2, 8.4, 8.4);
      c.restore();

      c.fillStyle = isSel ? '#ffffff' : '#fde68a';
      c.font = '700 8.5px ui-monospace, Menlo, monospace';
      c.textAlign = 'left';
      c.fillText(lm.short, pt.x + 7, pt.y + 3);
    }
  }

  MAP_NODES.forEach((n, idx) => {
    const st = STATION_SPECS[idx];
    const isSelected = !state.selectedMapPoi && st.id === state.selectedMapStationId;
    if (isSelected) {
      c.strokeStyle = '#ffffff'; c.lineWidth = 2.4;
      c.beginPath(); c.arc(n.x, n.y, 11.5, 0, Math.PI * 2); c.stroke();
    }
    c.fillStyle = '#0b1019';
    c.beginPath(); c.arc(n.x, n.y, 6.8, 0, Math.PI * 2); c.fill();
    c.strokeStyle = st.accent; c.lineWidth = 3; c.stroke();

    if (wp && wp.stationId === st.id) {
      c.fillStyle = '#ffae34';
      c.beginPath(); c.arc(n.x, n.y - 14, 4, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = isSelected ? '#ffffff' : '#cbd5e1';
    c.font = `${isSelected ? '700' : '600'} 10px -apple-system, BlinkMacSystemFont, sans-serif`;
    const flipLabel = idx === 3 || idx === 4 || idx === 5 || idx === 6 || idx === 7 || idx === 11;
    c.textAlign = flipLabel ? 'right' : 'left';
    c.fillText(st.name, flipLabel ? n.x - 11 : n.x + 11, flipLabel ? n.y - 7 : n.y + 4);
  });
  c.textAlign = 'left';

  const tPt = zToMapPoint(train.z);
  c.fillStyle = '#38bdf8'; c.strokeStyle = '#ffffff'; c.lineWidth = 2;
  c.beginPath(); c.arc(tPt.x, tPt.y, 6.5, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#7dd3fc'; c.font = '700 9px ui-monospace, Menlo, monospace';
  c.fillText('2066A', tPt.x + 9, tPt.y + 14);

  const refZ = state.activeInterior ? state.activeInterior.returnZ : state.player.pos.z;
  const refX = state.activeInterior ? state.activeInterior.returnX : state.player.pos.x;
  const pPt = isWorldMap ? worldToMapPoint(refX, refZ) : zToMapPoint(refZ);
  c.fillStyle = '#32d583'; c.strokeStyle = '#080c12'; c.lineWidth = 2;
  c.beginPath(); c.arc(pPt.x, pPt.y, 5.5, 0, Math.PI * 2); c.fill(); c.stroke();
}

function isInCountyJail() {
  return Boolean(state.activeInterior && state.activeInterior.interiorId === 'jail');
}

function updatePoiDossier(poi) {
  state.selectedMapPoi = poi;
  const nearSt = getNearestStation(poi.z);
  state.selectedMapStationId = nearSt.id;
  document.getElementById('dossierThumb').style.backgroundImage = `url('${nearSt.image}')`;
  document.getElementById('dossierZone').textContent = poi.zone;
  document.getElementById('dossierWeather').textContent = poi.badge;
  document.getElementById('dossierTitle').textContent = poi.name;
  document.getElementById('dossierDesc').textContent = poi.desc;
  document.getElementById('dossierMarker').textContent = `X:${Math.round(poi.x)} Z:${Math.round(poi.z)}`;
  const refX = state.activeInterior ? state.activeInterior.returnX : state.player.pos.x;
  const refZ = state.activeInterior ? state.activeInterior.returnZ : state.player.pos.z;
  document.getElementById('dossierDist').textContent = `${Math.round(Math.hypot(poi.x - refX, poi.z - refZ))}m`;
  const rideBtn = document.getElementById('dossierRideBtn');
  if (rideBtn) {
    const inJail = isInCountyJail();
    rideBtn.disabled = inJail;
    rideBtn.style.opacity = inJail ? '0.45' : '';
    const lbl = rideBtn.querySelector('.ticket-label');
    if (lbl) lbl.textContent = inJail ? 'Locked in County Jail' : `Ride 2066A to ${nearSt.name}`;
  }
  drawSystemMapCanvas();
}

function updateStationDossier(stationId) {
  state.selectedMapPoi = null;
  state.selectedMapStationId = stationId;
  const st = getStationById(stationId);
  document.getElementById('dossierThumb').style.backgroundImage = `url('${st.image}')`;
  document.getElementById('dossierZone').textContent = st.zoneTag;
  document.getElementById('dossierWeather').textContent = st.weatherLabel;
  document.getElementById('dossierTitle').textContent = st.name;
  document.getElementById('dossierDesc').textContent = st.description;
  document.getElementById('dossierMarker').textContent = `${st.z}m`;
  document.getElementById('dossierDist').textContent = `${Math.round(Math.abs(st.z - train.z))}m`;
  const rideBtn = document.getElementById('dossierRideBtn');
  if (rideBtn) {
    const inJail = isInCountyJail();
    rideBtn.disabled = inJail;
    rideBtn.style.opacity = inJail ? '0.45' : '';
    const lbl = rideBtn.querySelector('.ticket-label');
    if (lbl) lbl.textContent = inJail ? 'Locked in County Jail' : 'Board & Ride Here';
  }
  drawSystemMapCanvas();
}

function openSystemMap(focusStationId = null, mode = 'world') {
  clearHeldKeys();
  state.mapMode = mode === 'stations' ? 'stations' : 'world';
  const isStationsOnly = state.mapMode === 'stations';
  const kicker = document.getElementById('mapDialogKicker');
  const title = document.getElementById('mapDialogTitle');
  const lgBld = document.getElementById('legendBuildings');
  const lgLm = document.getElementById('legendLandmarks');
  const lgHint = document.getElementById('mapLegendHint');
  if (kicker) kicker.textContent = isStationsOnly
    ? 'NOWHERE TRANSPORTATION · STATION PLATFORM RAIL MAP'
    : 'NOWHERE LINE · FULL WORLD ATLAS (49 BUILDINGS & LANDMARKS)';
  if (title) title.textContent = isStationsOnly
    ? 'Train-Station System Map'
    : 'World Map, Buildings & Landmarks';
  if (lgBld) lgBld.hidden = isStationsOnly;
  if (lgLm) lgLm.hidden = isStationsOnly;
  if (lgHint) lgHint.textContent = isStationsOnly
    ? 'Click any train station node to inspect or travel'
    : 'Click any station, building, or landmark to inspect';
  const refZ = state.activeInterior ? state.activeInterior.returnZ : state.player.pos.z;
  updateStationDossier(focusStationId || getNearestStation(refZ).id);
  const dlg = document.getElementById('mapDialog');
  if (!dlg.open) dlg.showModal();
}

function updateDriveButtonUI() {
  const btn = document.getElementById('driveToggleBtn');
  btn.classList.toggle('is-active', train.manualDrive);
  btn.textContent = train.manualDrive ? 'Exit Cab (F)' : 'Drive 2066A (F)';
}

function setCameraMode(mode, silent = false) {
  if (!CAM_MODES.includes(mode)) return;
  state.cameraMode = mode;
  document.querySelectorAll('.cam-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.cam === mode));

  if (!silent) {
    announcePA(mode === 'first' ? 'Camera: 1st-Person POV' : 'Camera: 3rd-Person Free Orbit');
  }
  document.getElementById('povReticle').hidden = mode !== 'first';
}

function boardTrainCabin() {
  if (isInCountyJail()) {
    announcePA('You cannot board Train 2066A from inside Nowhere County Jail — escape first!');
    return false;
  }
  if (!checkInspectorBeforeBoarding()) return false;
  state.activeInterior = null;
  train.manualDrive = false;
  updateDriveButtonUI();
  state.player.aboardTrain = true;
  state.player.seated = false;
  state.player.pos.x = 0;
  state.player.pos.y = PLATFORM_Y;
  state.player.pos.z = train.z - 5.2;
  state.cam.yaw = 0;
  state.cam.pitch = 0.08;
  setCameraMode('third', true);
  snapCameraNow();
  announcePA('Aboard Nowhere Transportation 2066A. Walk with WASD/Arrows, press C to sit in a seat, or F to drive.');
  return true;
}

function sitInNearestSeat() {
  if (!state.player.aboardTrain || state.activeInterior || train.manualDrive) return false;
  const seat = train.findNearestSeat(state.player.pos.x, state.player.pos.z, crowd.npcs);
  if (!seat) {
    announcePA('All nearby passenger seats are occupied.');
    return false;
  }
  state.player.seated = true;
  state.player.seatLocalX = seat.localX;
  state.player.seatLocalZ = seat.localZ;
  state.player.seatSide = seat.side;
  state.player.pos.x = seat.localX;
  state.player.pos.y = PLATFORM_Y;
  state.player.pos.z = train.z + seat.localZ;
  state.player.yaw = seat.yaw;
  state.cam.yaw = seat.yaw;
  state.cam.pitch = 0.02;
  setCameraMode('first', true);
  announcePA('Seated aboard Nowhere Transportation 2066A — recovering energy. Press C or move to stand up.');
  return true;
}

function standUpFromSeat(silent = false) {
  if (!state.player.seated) return;
  state.player.seated = false;
  state.player.pos.x = state.player.seatSide * 0.36;
  state.player.pos.y = PLATFORM_Y;
  state.player.pos.z = train.z + state.player.seatLocalZ;
  setCameraMode('third', true);
  if (!silent) announcePA('Stood up in the 2066A aisle.');
}

function toggleSeatInTrain() {
  if (!state.player.aboardTrain || state.activeInterior || train.manualDrive) {
    announcePA('Step aboard Nowhere Transportation 2066A to take a passenger seat.');
    return;
  }
  if (state.player.seated) standUpFromSeat();
  else sitInNearestSeat();
}

function toggleManualDrive() {
  if (state.dead) return;
  if (isInCountyJail()) {
    announcePA('Train controls are unavailable inside Nowhere County Jail — escape the cellblock first!');
    return;
  }
  if (!train.manualDrive && (!state.player.aboardTrain || state.activeInterior)) {
    announcePA('Step aboard Nowhere Transportation 2066A first to take the operator cab controls.');
    return;
  }
  if (state.activeInterior) state.activeInterior = null;
  if (train.manualDrive) {
    train.manualDrive = false;
    state.player.seated = false;
    state.player.pos.z = train.z + 9.2;
    setCameraMode('third', true);
    announcePA('Released operator controls. Walk freely inside the cabin, press C to sit, or step out with Arrow Keys.');
  } else {
    train.autoTargetStation = null;
    train.manualDrive = true;
    state.player.aboardTrain = true;
    state.player.seated = false;
    state.player.pos.x = 0;
    state.player.pos.y = PLATFORM_Y;
    state.player.pos.z = train.z + 10.6;
    state.cam.yaw = 0;
    state.cam.pitch = 0.02;
    setCameraMode('first', true);
    audio.playHorn();
    announcePA('Manual Drive Engaged — W/S Throttle & Brake, O Doors, Space Horn, F to exit cab.');
  }
  updateDriveButtonUI();
}

function selectCharacter(charId) {
  if (!playerRigs[charId]) return;
  if (!state.unlockedChars.has(charId)) {
    const p = PLAYER_PROFILES[charId];
    announcePA(`${p.name} is locked! Complete "${p.questName}" or unlock in Credit Shop (B) for ${p.price} CR.`);
    return;
  }
  state.charId = charId;
  Object.entries(playerRigs).forEach(([id, rig]) => { rig.root.visible = id === charId; });
  syncCharacterSwitcherHUD();
  announcePA(`Now controlling ${PLAYER_PROFILES[charId].name}.`);
}

/* ============================================================================
   CONTEXTUAL INTERACTABLES (BUILDINGS, PEOPLE, COLLECTIBLES, KIOSKS, BOARDING)
   ============================================================================ */
function detectInteractables() {
  const promptEl = document.getElementById('interactPrompt');
  const inspectorModalOpen = state.encounter.mode === 'prompt' || !document.getElementById('inspectorModal').hidden;
  if (!state.started || state.dead || state.hudHidden || state.dialogueOpen || state.doorTransition || state.elevatorOpen || state.elevatorRide.active || state.activityOpen || state.carRide.active || state.boatRide.active || state.liveAct.active || inspectorModalOpen || state.encounter.mode === 'fight' || state.hoops.active) {
    promptEl.hidden = true;
    state.activeAction = null;
    return;
  }

  let found = null;
  const px = state.player.pos.x;
  const pz = state.player.pos.z;

  // 1. Inside a Building: Exit Door, County Jail Escape Chain, OR Boutique Fitting Station!
  if (state.activeInterior) {
    const room = world.interiors[state.activeInterior.interiorId];
    if (state.activeInterior.interiorId === 'jail') {
      const jail = room;
      if (state.jail.imprisoned && !state.jail.hasShiv && Math.hypot(px - jail.shivPos.x, pz - jail.shivPos.z) < 2.2) {
        found = {
          key: 'E',
          mood: 'is-quest',
          label: 'Pick Up Bent Steel Shiv (Bunk)',
          action: () => {
            state.jail.hasShiv = true;
            jail.shivMesh.visible = false;
            audio.playMetalClank();
            quests.onJailStage('vent');
            updateQuestTrackerUI();
            announcePA('Picked up bent steel shiv! Pry open the rusty air-vent grate in your back cell wall.');
          }
        };
      } else if (state.jail.imprisoned && !state.jail.ventOpen && Math.hypot(px - jail.ventPos.x, pz - jail.ventPos.z) < 2.1) {
        found = {
          key: 'E',
          mood: state.jail.hasShiv ? 'is-seat' : 'is-door',
          label: state.jail.hasShiv ? 'Pry Open Rear Air-Vent Grate' : 'Vent Grate Locked (Search Bunk First)',
          action: () => {
            if (!state.jail.hasShiv) {
              announcePA('The vent bolts are rusted shut — grab the bent metal shiv on your cell bunk first!');
              return;
            }
            state.jail.ventOpen = true;
            jail.ventMesh.visible = false;
            jail.ventCollider.active = false;
            audio.playMetalClank();
            quests.onJailStage('override');
            updateQuestTrackerUI();
            announcePA('Air-vent pried open! Slip through the rear maintenance tunnel to the Guard Control Desk!');
          }
        };
      } else if (state.jail.imprisoned && !state.jail.overrideFlipped && Math.hypot(px - jail.overridePos.x, pz - jail.overridePos.z) < 2.6) {
        found = {
          key: 'E',
          mood: 'is-kiosk',
          label: 'Flip Sallyport Security Override',
          action: () => {
            state.jail.overrideFlipped = true;
            jail.cellGateCollider.active = false;
            jail.overrideMat.color = [0.2, 0.84, 0.51];
            jail.overrideMat.emissive = [0.2, 0.84, 0.51];
            jail.sallyportDoorMat.color = [0.2, 0.84, 0.51];
            jail.sallyportDoorMat.emissive = [0.2, 0.84, 0.51];
            audio.playMetalClank();
            audio.playValidatorBeep();
            quests.onJailStage('escape');
            updateQuestTrackerUI();
            announcePA('SALLYPORT UNLOCKED! Sprint to the green South Exit Door to break out onto East Ave!');
          }
        };
      } else if (state.jail.imprisoned && crowd.jailGuard.stunTimer <= 0 && Math.hypot(px - crowd.jailGuard.x, pz - crowd.jailGuard.z) < 2.8) {
        found = {
          key: 'E',
          mood: 'is-door',
          label: 'Stun Officer Briggs',
          action: throwPlayerPunch
        };
      } else if (Math.hypot(px - jail.exitPos.x, pz - jail.exitPos.z) < 2.8) {
        if (state.jail.imprisoned && !state.jail.overrideFlipped) {
          found = {
            key: 'E',
            mood: 'is-door',
            label: 'Sallyport Locked — Flip Guard Override',
            action: () => announcePA('Sallyport sealed! Reach the Guard Control Desk (East Wing) and flip the override switch.')
          };
        } else {
          found = {
            key: 'E',
            mood: 'is-seat',
            label: state.jail.imprisoned ? 'Escape Jail onto East Avenue!' : 'Exit Nowhere County Jail',
            action: () => {
              const wasInmate = state.jail.imprisoned;
              state.jail.imprisoned = false;
              exitBuilding();
              if (wasInmate) {
                quests.onJailStage('escaped');
                updateQuestTrackerUI();
                announcePA('JAILBREAK COMPLETE! You escaped Nowhere County Jail onto East Avenue!');
              }
            }
          };
        }
      }
    } else if (room.elevator && (Math.hypot(px - room.elevator.x, pz - room.elevator.z) < 2.65 || Math.hypot(px - room.elevator.cabCenterX, pz - room.elevator.cabCenterZ) < 2.25)) {
      const insideCab = px < room.bounds.minX - 0.05;
      const curFloors = state.activeInterior.elevatorFloors || room.elevator.floors;
      const curFlObj = curFloors.find((f) => f.interiorId === room.id);
      const flTag = curFlObj ? `FLOOR ${curFlObj.floorNum}` : room.elevator.floorLabel;
      found = {
        key: 'E',
        mood: 'is-kiosk',
        label: insideCab
          ? `Inside Elevator (${flTag}) — Select Floor 1–5`
          : `Walk Into Elevator / Select Floor 1–5`,
        action: () => openElevatorPanel(room)
      };
    } else if ((!state.activeInterior.entryInteriorId ? !room.noStreetExit : state.activeInterior.interiorId === state.activeInterior.entryInteriorId) && Math.hypot(px - room.exitPos.x, pz - room.exitPos.z) < 2.6) {
      found = { key: 'E', mood: 'is-door', label: `Exit ${state.activeInterior.buildingName || state.activeInterior.name}`, action: exitBuilding };
    } else if (state.activeInterior.interiorId === 'boutique' && Math.hypot(px - 500, pz - 160.6) < 2.6) {
      found = { key: 'U', mood: 'is-wardrobe', label: 'Open Commuter Wardrobe', action: openWardrobe };
    } else if (room.props && room.props.length) {
      for (const prop of room.props) {
        if (Math.hypot(px - prop.x, pz - prop.z) < (prop.radius || 2.3)) {
          let propLabel = prop.label;
          if (prop.actionType === 'stars' && state.claimedRewards.has('glacier-stars')) {
            propLabel = 'Scan Constellations with Glacier Telescope';
          }
          if (prop.actionType === 'food' && prop.foodId && world.servedFoods[prop.foodId] && world.servedFoods[prop.foodId].served) {
            propLabel = `Eat ${prop.dishName} (Served on Counter)`;
          }
          found = {
            key: 'E',
            mood: prop.mood || 'is-kiosk',
            label: propLabel,
            action: () => triggerInteriorProp(prop)
          };
          break;
        }
      }
    }
  }

  // 1a. Play Pickup Basketball at Nowhere Park Court!
  if (!found && !state.activeInterior && !state.hoops.active) {
    const c = world.basketballCourt;
    if (Math.hypot(px - c.centerX, pz - c.centerZ) < 4.5) {
      found = { key: 'E', mood: 'is-seat', label: 'Play Pickup Basketball (First to 7)', action: startPickupBasketball };
    }
  }

  // 1b. Seated on Train 2066A: Stand Up prompt
  if (!found && state.player.seated && state.player.aboardTrain && !train.manualDrive) {
    found = { key: 'C', mood: 'is-seat', label: 'Stand Up from Seat', action: () => standUpFromSeat() };
  }

  // 2. Active 3D Quest Collectible Props
  if (!found && !state.activeInterior) {
    for (const [propId, node] of Object.entries(world.questProps)) {
      if (!node.visible) continue;
      if (Math.hypot(px - node.position.x, pz - node.position.z) < 3.4) {
        const labels = {
          'vinyl-crate': 'Pick Up Rare Vinyl Crate',
          'coffee-order': 'Pick Up Apex Espresso Order',
          'alpine-beacon': 'Download Alpine Weather Beacon Log',
          'clocktower-relay': 'Reset Clocktower Signal Relay',
          'vinnie-stash': 'Pick Up Vinnie’s Hidden Stash Box',
          'orchard-cider': 'Pick Up Golden Maple Cider Jug',
          'brass-pendulum': 'Pick Up Antique Brass Pendulum',
          'yuzu-crate': 'Pick Up Fresh Yuzu Fruit Crate',
          'harbor-bottle': 'Pick Up Sea-Glass Message Bottle',
          'ranger-radio': 'Pick Up Emergency Trail Radio',
          'tunnel-sensor': 'Pick Up Optical Fiber Sensor Core',
          'arcade-token': 'Pick Up Golden Arcade Token',
          'aurora-prism': 'Pick Up Aurora Compass Prism'
        };
        found = {
          key: 'E',
          mood: 'is-quest',
          label: labels[propId] || 'Collect Item',
          action: () => { quests.onCollectProp(propId); updateQuestTrackerUI(); }
        };
        break;
      }
    }
  }

  // 2b. Pet & Befriend Real-Life Capybaras in the Dream Alley Capybara Sanctuary & Petting Zoo!
  if (!found && !state.activeInterior && world.capybaras && pz >= 690 && pz <= 750) {
    let bestCapy = null;
    let bestD = 3.8;
    for (const capy of world.capybaras) {
      const reach = capy.inBath ? 4.4 : 2.6;
      const d = Math.hypot(px - capy.x, pz - capy.z);
      if (d < reach && d < bestD) { bestD = d; bestCapy = capy; }
    }
    if (bestCapy) {
      found = {
        key: 'E',
        mood: 'is-seat',
        label: `Pet ${bestCapy.name} the Capybara${bestCapy.inBath ? ' (Yuzu Bath)' : ''}`,
        action: () => {
          bestCapy.happyTimer = 1.65;
          bestCapy.petted = true;
          audio.playCapybaraChirp();
          quests.onPetCapybara(bestCapy.id, bestCapy.name);
          updateQuestTrackerUI();
          announcePA(bestCapy.fact);
        }
      };
    }
  }

  // 3. Talk to ANY Named Quest NPC, Interior NPC, or Ambient Person!
  if (!found) {
    let bestNpc = null;
    let bestD = state.activeInterior ? 4.2 : 3.2;
    for (const npc of crowd.npcs) {
      if (npc.brawlState === 'knockedOut' || npc.state === 'knockedOut') continue;
      const d = Math.hypot(px - npc.x, pz - npc.z);
      if (d < bestD) { bestD = d; bestNpc = npc; }
    }
    if (bestNpc) {
      found = {
        key: 'E',
        mood: bestNpc.isNamed ? 'is-quest' : 'is-npc',
        label: `Talk to ${bestNpc.name}`,
        action: () => {
          if (bestNpc.isNamed) {
            const res = quests.onTalkToNamedNpc(bestNpc, state.passValidated);
            const isDevon = bestNpc.id === 'devon';
            const canBrawlNamed = !isDevon && !res.onAction && !bestNpc.onTrain && bestNpc.brawlState !== 'knockedOut';
            openDialogue(bestNpc, res.text, {
              hint: res.hint,
              topicLabel: isDevon ? 'Start Pickup Basketball (First to 7)' : bestNpc.topicLabel,
              onTopic: isDevon
                ? () => {
                  if (quests.state['king-of-court'].status === 'available') {
                    quests.acceptQuest('king-of-court', state.passValidated);
                    updateQuestTrackerUI();
                  }
                  startPickupBasketball();
                }
                : (bestNpc.topicText ? () => {
                  typeDialogueText(bestNpc.topicText);
                  document.getElementById('dlgTopicBtn').hidden = true;
                } : null),
              primaryLabel: res.actionLabel || (canBrawlNamed ? 'Start Street Brawl' : null),
              onPrimary: res.onAction ? () => {
                res.onAction();
                updateQuestTrackerUI();
                closeDialogue();
              } : (canBrawlNamed ? () => {
                closeDialogue();
                startCivilianBrawl(bestNpc);
              } : null)
            });
          } else {
            const personKey = bestNpc.id || `commuter-${bestNpc.name || bestNpc.role || 'rider'}-${Math.round(bestNpc.homeZ || bestNpc.z || 0)}`;
            quests.onTalkToPerson(personKey);
            updateQuestTrackerUI();
            const pool = bestNpc.dialoguePool || ['Beautiful evening along the Nowhere Line.'];
            const line = pool[bestNpc.dialogueIdx % pool.length];
            bestNpc.dialogueIdx = (bestNpc.dialogueIdx + 1) % pool.length;
            const canBrawlCiv = !bestNpc.onTrain && bestNpc.brawlState !== 'knockedOut';
            openDialogue(bestNpc, line, canBrawlCiv ? {
              primaryLabel: 'Start Street Brawl',
              onPrimary: () => {
                closeDialogue();
                startCivilianBrawl(bestNpc);
              }
            } : {});
          }
        }
      };
    }
  }

  // 4. Enter ANY City Building Doorway!
  if (!found && !state.activeInterior && !state.player.aboardTrain) {
    for (const door of world.buildingDoors) {
      if (Math.hypot(px - door.doorX, pz - door.doorZ) < 3.2) {
        const mood = door.interiorId === 'boutique' ? 'is-wardrobe' : (door.interiorId === 'hq' ? 'is-kiosk' : 'is-door');
        found = { key: 'E', mood, label: `Enter ${door.name}`, action: () => enterBuilding(door) };
        break;
      }
    }
  }

  // 4b. Outdoor Scenic Activities (Fishing Piers, 5-Island Archipelago Boats, Games, Challenges, Lemonade Stand, etc.)
  if (!found && !state.activeInterior && !state.player.aboardTrain && !state.carRide.active && !state.boatRide.active && world.outdoorActivities) {
    for (const act of world.outdoorActivities) {
      if (act.minY && state.player.pos.y < act.minY) continue;
      if (Math.hypot(px - act.x, pz - act.z) < act.radius) {
        let actLabel = act.label;
        if (act.kind === 'island-chest' && state.claimedRewards.has('island-chest-1000')) {
          actLabel = 'Inspect Opened Treasure Chest';
        } else if (act.kind === 'island-beacon' && state.claimedRewards.has('island-parkour-500')) {
          actLabel = 'Admire Lit Summit Parkour Beacon';
        } else if (act.kind === 'easter-egg' && state.foundEggs.has(act.eggId)) {
          actLabel = `Replay: ${act.label}`;
        } else if (['cider-press', 'yuzu-stand', 'lobster-roll', 'street-food', 'gelato', 'bonfire'].includes(act.kind)) {
          const foodSlot = world.servedFoods?.[`outdoor-${act.kind}`];
          const stallClaimKey = `hp-boost-stall-${act.id || act.kind}`;
          if (foodSlot && foodSlot.served) {
            const dishLabel = {
              'cider-press': 'Spiced Apple Cider & Donuts',
              'yuzu-stand': 'Fresh Yuzu Lemonade',
              'lobster-roll': 'Buttered Pier Lobster Roll',
              'street-food': 'Street Tacos & Pretzel',
              'gelato': 'Double Espresso Gelato',
              'bonfire': 'Toasted Marshmallows & Cocoa'
            }[act.kind];
            actLabel = state.claimedRewards.has(stallClaimKey)
              ? `Enjoy Served ${dishLabel}`
              : `Enjoy Served ${dishLabel} (+100 HP)`;
          } else if (state.claimedRewards.has(stallClaimKey)) {
            actLabel = `${act.label.replace(/\s*\([^)]*HP[^)]*\)/i, '')} (SERVE SNACK)`;
          }
        } else if (act.kind === 'lemonade-shop') {
          const lemSlot = world.servedFoods?.['outdoor-lemonade-shop'];
          if (lemSlot && lemSlot.served) {
            actLabel = 'Drink Served Crossing Lemonade';
          }
        }
        found = {
          key: 'E',
          mood: act.mood || 'is-quest',
          label: actLabel,
          action: () => {
            if (act.kind === 'easter-egg') {
              triggerEasterEggDiscovery(act.eggId);
            } else if (act.kind === 'speed-chess') {
              openParkChess(false);
            } else if (act.kind === 'boat-board') {
              const b = state.boatRide;
              b.active = true;
              b.speed = 0;
              b.wakeTimer = 0;
              if (act.islandId === 'harbor-pier') {
                b.x = 33.4; b.z = 1080; b.yaw = 0;
              } else {
                const isl = world.harborIslands?.find((it) => it.id === act.islandId);
                if (isl) { b.x = isl.boatPark.x; b.z = isl.boatPark.z; b.yaw = isl.boatPark.yaw; }
              }
              audio.playWaterSplash();
              audio.playFoghorn();
              syncLiveActHud({
                theme: 'theme-water',
                title: 'Harbor Sailboat',
                scoreText: '0 KTS',
                status: '',
                controls: '↑↓ / WS Throttle · ←→ / AD Steer · SPACE Horn · E Dock',
                showMeter: false
              });
              announcePA('Aboard the Harbor Sailboat! Sail across Harbor Bay to all 5 islands using Arrow Keys or WASD!');
            } else if (act.kind === 'island-chest') {
              world.setIslandChestOpen(true);
              if (!state.claimedRewards.has('island-chest-1000')) {
                state.claimedRewards.add('island-chest-1000');
                quests.credits += 1000;
                updateQuestTrackerUI();
                saveGameProgress(false);
                audio.playSynthChord('dj');
                audio.playServiceBell();
                announcePA('TREASURE CHEST OPENED!! Claimed +1,000 CR in Harbor Bay gold!');
              } else {
                audio.playServiceBell();
                announcePA('The Treasure Island chest is already open (+1,000 CR claimed).');
              }
            } else if (act.kind === 'island-beacon') {
              world.setParkourBeaconLit(true);
              if (!state.claimedRewards.has('island-parkour-500')) {
                state.claimedRewards.add('island-parkour-500');
                quests.credits += 500;
                updateQuestTrackerUI();
                saveGameProgress(false);
                audio.playSynthChord('dj');
                audio.playServiceBell();
                announcePA('SUMMIT PARKOUR BEACON LIT!! Claimed +500 CR Parkour Challenge reward!');
              } else {
                audio.playServiceBell();
                announcePA('The Summit Parkour Beacon shines golden across all 5 Harbor Bay islands!');
              }
            } else if (act.kind === 'island-trivia') {
              quests.onTalkToPerson('captain-mara-reef');
              updateQuestTrackerUI();
              const qs = [
                { q: 'Question 1/3: What is the name of the rail transit line running through both cities?', a: 'Nowhere Transportation', b: 'Atlantic Express', correct: 'a' },
                { q: 'Question 2/3: Who runs the Dream Alley Capybara Sanctuary?', a: 'Elena', b: 'Uma', correct: 'b' },
                { q: 'Question 3/3: What is the fleet car number of our light-rail train?', a: '2066A', b: '4040B', correct: 'a' }
              ];
              const askStep = (idx) => {
                const item = qs[idx];
                const pick = (choice) => {
                  if (choice !== item.correct) {
                    audio.playMetalClank();
                    closeDialogue();
                    announcePA('Captain Mara: "Not quite, sailor! Brush up and try the Maritime Challenge again!"');
                    return;
                  }
                  audio.playServiceBell();
                  if (idx + 1 < qs.length) {
                    askStep(idx + 1);
                  } else {
                    closeDialogue();
                    if (!state.claimedRewards.has('island-trivia-450')) {
                      state.claimedRewards.add('island-trivia-450');
                      quests.credits += 450;
                      updateQuestTrackerUI();
                      saveGameProgress(false);
                      audio.playSynthChord('dj');
                      announcePA('CAPTAIN MARA’S CHALLENGE COMPLETE!! 3/3 correct — Earned +450 CR!');
                    } else {
                      announcePA('Captain Mara: "3 for 3 again! True master of the Nowhere Line!"');
                    }
                  }
                };
                openDialogue({
                  initials: 'CM',
                  name: 'Captain Mara · Sunset Reef',
                  role: 'MARITIME TRIVIA CHALLENGE (+450 CR)',
                  text: item.q,
                  primaryLabel: item.a,
                  onPrimary: () => pick('a'),
                  topicLabel: item.b,
                  onTopic: () => pick('b')
                });
              };
              askStep(0);
            } else if (act.kind === 'island-cannon' || act.kind === 'island-golf' || act.kind === 'island-ring') {
              startLiveActivity(act.kind);
            } else if (act.kind === 'archery' || act.kind === 'axe-throw' || act.kind === 'snowball' || act.kind === 'fish-harbor' || act.kind === 'fish-aurora' || act.kind === 'cyber-drone' || act.kind === 'snowman' || act.kind === 'fountain-wish' || act.kind === 'foghorn') {
              startLiveActivity(act.kind);
            } else if (act.kind === 'busker-stage' || act.kind === 'street-piano' || act.kind === 'street-dj' || act.kind === 'campfire') {
              if (act.kind === 'busker-stage' || act.kind === 'campfire') {
                if (state.hp < 100) state.hp = 100;
                if (state.energy < 100) state.energy = 100;
                state.exhausted = false;
                updateHealthUI();
                updateEnergyUI();
              }
              openBeatPadStudio();
            } else if (act.kind === 'easel-paint') {
              playableModals.openEasel();
            } else if (act.kind === 'cyber-claw') {
              playableModals.openClaw();
            } else if (act.kind === 'telescope' || act.kind === 'aurora-obs') {
              playableModals.openLens(act.kind === 'aurora-obs' ? 'aurora' : 'telescope');
            } else if (act.kind === 'vinyl-dig') {
              playableModals.openVinyl();
            } else if (act.kind === 'lemonade-shop') {
              const lemSlot = world.servedFoods?.['outdoor-lemonade-shop'];
              if (lemSlot && lemSlot.served) {
                lemSlot.served = false;
                lemSlot.node.visible = false;
                const pendingBoost = lemSlot.pendingBoost || 50;
                const pendingLabel = lemSlot.pendingLabel || 'Fresh Crossing Lemonade';
                state.energy = Math.min(200, Math.max(state.energy, 100) + pendingBoost);
                state.exhausted = false;
                updateEnergyUI();
                saveGameProgress(false);
                startLiveActivity('eat', { title: pendingLabel, msg: `Drank ${pendingLabel}! Energy overcharged to ${Math.round(state.energy)}!` });
                return;
              }
              quests.onTalkToPerson('vendor-crossing-lemonade');
              updateQuestTrackerUI();
              const buyLemonade = (cost, boost, label) => {
                if (quests.credits < cost) {
                  audio.playMetalClank();
                  announcePA(`Not enough credits — need ${cost} CR (you have ${quests.credits} CR).`);
                  return;
                }
                quests.credits -= cost;
                updateQuestTrackerUI();
                saveGameProgress(false);
                closeDialogue();
                if (lemSlot) {
                  lemSlot.served = true;
                  lemSlot.pendingBoost = boost;
                  lemSlot.pendingLabel = label;
                  lemSlot.node.visible = true;
                  audio.playServiceBell();
                  announcePA(`Clara poured a chilled glass of ${label} onto the counter! Press E to drink!`);
                } else {
                  state.energy = Math.min(200, Math.max(state.energy, 100) + boost);
                  state.exhausted = false;
                  updateEnergyUI();
                  startLiveActivity('eat', { title: label, msg: `Drank ${label}! Energy overcharged to ${Math.round(state.energy)}!` });
                }
              };
              openDialogue({
                initials: 'CL',
                name: 'Clara · Autumn Crossing Lemonade',
                role: 'ROADSIDE STAND · OVERCHARGE ENERGY (>100)',
                text: `Freshly squeezed autumn citrus right by the tracks! Spend credits to boost your Sprint Energy past 100 (up to 200 MAX). You currently have ${quests.credits} CR and ${Math.round(state.energy)} Energy.`,
                primaryLabel: 'Buy Fresh Lemonade (25 CR · +50 Energy)',
                onPrimary: () => buyLemonade(25, 50, 'Fresh Crossing Lemonade'),
                topicLabel: 'Buy Super Citrus Pitcher (60 CR · +100 Energy)',
                onTopic: () => buyLemonade(60, 100, 'Super Citrus Pitcher')
              });
            } else if (act.kind === 'cider-press' || act.kind === 'yuzu-stand' || act.kind === 'lobster-roll' || act.kind === 'street-food' || act.kind === 'gelato' || act.kind === 'bonfire') {
              const stallClaimKey = `hp-boost-stall-${act.id || act.kind}`;
              const foodSlot = world.servedFoods?.[`outdoor-${act.kind}`];
              const infoMap = {
                'cider-press': { title: 'Warm Spiced Apple Cider', hpAdd: 100, msg: 'Pressed & sipped fresh Hit Avenue spiced apple cider!' },
                'yuzu-stand': { title: 'Dream Alley Yuzu Lemonade', hpAdd: 100, msg: 'Sipped fresh yuzu lemonade beside the capybara sanctuary!' },
                'lobster-roll': { title: 'Harbor Pier Lobster Roll', hpAdd: 100, msg: 'Enjoyed a warm buttered Harbor Pier lobster roll!' },
                'street-food': { title: 'Nowhere Blvd Street Tacos', hpAdd: 100, msg: 'Enjoyed hot street tacos & salted pretzel!' },
                'gelato': { title: 'Midtown Espresso Gelato', hpAdd: 100, msg: 'Double espresso gelato!' },
                'bonfire': { title: 'Alpine Bonfire Marshmallows', hpAdd: 100, msg: 'Roasted golden marshmallows by the Alpine Bonfire!' }
              };
              const info = infoMap[act.kind];
              // Step 1: Serve the real 3D food/drink asset onto the counter!
              if (foodSlot && !foodSlot.served) {
                foodSlot.served = true;
                foodSlot.node.visible = true;
                audio.playServiceBell();
                announcePA(`Served fresh ${info.title} right onto the counter! Press E to enjoy!`);
                return;
              }
              // Step 2: Eat / drink the served 3D asset!
              if (foodSlot) {
                foodSlot.served = false;
                foodSlot.node.visible = false;
              }
              if (!state.claimedRewards.has(stallClaimKey)) {
                state.claimedRewards.add(stallClaimKey);
                const newHp = Math.min(500, Math.round(state.hp) + info.hpAdd);
                startLiveActivity('eat', {
                  title: info.title,
                  hpAdd: info.hpAdd,
                  scoreText: `+${info.hpAdd} HP · NOW ${newHp}/100`,
                  msg: `${info.msg} +${info.hpAdd} HP (${newHp}/100 HP — one-time boost claimed).`
                });
                saveGameProgress(false);
              } else {
                startLiveActivity('eat', {
                  title: info.title,
                  hpAdd: 0,
                  scoreText: 'ENJOYED SNACK',
                  msg: `${info.msg} (One-time +${info.hpAdd} HP boost already claimed.)`
                });
              }
            }
          }
        };
        break;
      }
    }
  }

  // 5. Station System Map & Ticket Validator Kiosks
  if (!found && !state.activeInterior && !state.player.aboardTrain) {
    for (const item of world.interactables) {
      if (Math.hypot(px - item.position.x, pz - item.position.z) < item.radius) {
        found = {
          key: 'E',
          mood: item.type === 'validator' ? 'is-seat' : 'is-kiosk',
          label: item.label,
          action: () => {
            if (item.type === 'validator') {
              state.passValidated = true;
              audio.playValidatorBeep();
              document.getElementById('passPill').classList.add('is-valid');
              document.getElementById('passStatusText').textContent = 'PASS OK';
              quests.onValidatePass();
              updateQuestTrackerUI();
              announcePA('Transit pass validated. Cleared for all 8 Nowhere Line stops.');
            } else {
              openSystemMap(item.stationId, 'stations');
            }
          }
        };
        break;
      }
    }
  }

  // 6. Hail & Stop Passing City Cars (OR Watch/Mediate Live Fender-Bender Info Exchange!)
  if (!found && !state.activeInterior && !state.player.aboardTrain && !state.carRide.active) {
    let bestCar = null;
    let bestD = 5.8;
    for (const car of world.trafficCars) {
      const d = Math.hypot(px - car.x, pz - car.z);
      if (d < bestD) { bestD = d; bestCar = car; }
    }
    if (bestCar && bestCar.phase === 'accident') {
      const partnerName = bestCar.accidentPartner?.driver?.name || 'Other Driver';
      found = {
        key: 'E',
        mood: 'is-kiosk',
        label: `Watch Accident Info Exchange (${bestCar.driver.name} & ${partnerName})`,
        action: () => {
          const partner = bestCar.accidentPartner;
          const d1 = bestCar.driver;
          const d2 = partner?.driver || { name: 'Commuter Driver', initials: 'CD' };
          quests.onTalkToPerson(`driver-${d1.name}`);
          if (partner?.driver?.name) quests.onTalkToPerson(`driver-${partner.driver.name}`);
          updateQuestTrackerUI();
          const plate1 = `NWL-${String(204 + (bestCar.id.charCodeAt(bestCar.id.length - 1) % 790))}`;
          const plate2 = `NWL-${String(512 + ((partner?.id || '0').charCodeAt((partner?.id || '0').length - 1) % 480))}`;
          const alreadyHelped = bestCar.accidentMediated || partner?.accidentMediated || state.claimedRewards.has('accident-witness');
          openDialogue({
            initials: d1.initials,
            name: `${d1.name} & ${d2.name}`,
            role: `TRAFFIC FENDER-BENDER · ${bestCar.city.toUpperCase()}`,
            text: `${d1.name}: "Whoa—easy on the bumper! Everybody alright?"  ${d2.name}: "Yeah, just a scratch! Here's my Nowhere Mutual insurance card — plate ${plate2}. Let me snap a photo of ${plate1} too so we're all squared away."`,
            questLine: alreadyHelped
              ? 'Both drivers are wrapping up their insurance exchange.'
              : 'Both drivers stepped out with their hazard lights blinking to swap insurance & license plates.',
            primaryLabel: alreadyHelped ? 'Continue Watching' : 'Act as Witness & Mediate (+35 CR)',
            onPrimary: () => {
              if (!alreadyHelped) {
                bestCar.accidentMediated = true;
                if (partner) partner.accidentMediated = true;
                state.claimedRewards.add('accident-witness');
                quests.credits += 35;
                updateQuestTrackerUI();
                saveGameProgress(false);
                audio.playValidatorBeep();
                announcePA(`Good Samaritan Witness! Earned +35 CR (one-time reward) helping ${d1.name} & ${d2.name}.`);
              }
              closeDialogue();
            }
          });
        }
      };
    } else if (bestCar) {
      found = {
        key: 'E',
        mood: 'is-train',
        label: `Hail & Talk to ${bestCar.driver.name} (${bestCar.carLabel})`,
        action: () => {
          bestCar.stopped = true;
          bestCar.stopTimer = 25;
          audio.playHorn();
          chatWithCarDriver(bestCar, false);
        }
      };
    }
  }

  // 7. Open Train Doorway / Cab / Passenger Seats!
  if (!found && !state.activeInterior && !state.player.aboardTrain && train.isNearDoorway(px, pz) && train.doorProgress > 0.4) {
    found = {
      key: 'E',
      mood: 'is-train',
      label: state.player.pos.y < 0.6 ? 'Climb Aboard Nowhere Transportation 2066A' : 'Step Inside Nowhere Transportation 2066A',
      action: boardTrainCabin
    };
  }
  if (!found && !state.activeInterior && state.player.aboardTrain && !train.manualDrive && (pz - train.z) > 7.5) {
    found = { key: 'F', mood: 'is-train', label: 'Take Controls — Drive 2066A', action: () => toggleManualDrive() };
  }
  if (!found && !state.activeInterior && state.player.aboardTrain && !train.manualDrive && !state.player.seated) {
    const nearSeat = train.findNearestSeat(px, pz, crowd.npcs);
    if (nearSeat && nearSeat.dist < 1.85) {
      found = { key: 'C', mood: 'is-seat', label: 'Sit in Window Seat', action: () => sitInNearestSeat() };
    }
  }

  state.activeAction = found;
  const interactBtn = document.getElementById('interactBtn');
  if (found) {
    document.getElementById('interactKey').textContent = found.key;
    document.getElementById('interactLabel').textContent = found.label;
    interactBtn.className = `interact-btn ${found.mood || 'is-npc'}`;
    promptEl.hidden = false;
  } else {
    promptEl.hidden = true;
  }
}

/* ============================================================================
   LIVE RADAR
   ============================================================================ */
function drawRadar() {
  const w = radarCanvas.width;
  const h = radarCanvas.height;
  const c = radarCtx;
  c.fillStyle = '#090d14';
  c.fillRect(0, 0, w, h);

  if (state.activeInterior) {
    c.strokeStyle = 'rgba(255,255,255,0.22)';
    c.lineWidth = 2;
    c.strokeRect(24, 18, w - 48, h - 36);
    c.fillStyle = '#32d583';
    c.fillRect(w * 0.5 - 12, h - 22, 24, 5);
    c.fillStyle = '#ffae34';
    c.font = '700 10px ui-monospace, Menlo, monospace';
    c.textAlign = 'center';
    c.fillText(state.activeInterior.name.toUpperCase(), w * 0.5, 36);
    c.textAlign = 'left';
    document.getElementById('radarCoords').textContent = 'INDOORS';
    document.getElementById('radarZone').textContent = 'INTERIOR';
    return;
  }

  const centerX = state.player.pos.x;
  const centerZ = state.player.pos.z;
  const scaleZ = h / 145;
  const scaleX = w / 86;
  const toRadar = (wx, wz) => ({ x: w * 0.5 - (wx - centerX) * scaleX, y: h * 0.5 - (wz - centerZ) * scaleZ });

  const cityTop = toRadar(22, 1890).y;
  const cityBot = toRadar(22, 1320).y;
  if (cityBot > 0 && cityTop < h) {
    c.fillStyle = 'rgba(255, 255, 255, 0.08)';
    [-51, -14.5, 22, 76].forEach((ax) => {
      const p = toRadar(ax, centerZ);
      c.fillRect(p.x - 5, Math.max(0, cityTop), 10, Math.min(h, cityBot) - Math.max(0, cityTop));
    });
  }
  // Show glowing emerald doorway pins for ALL enterable buildings across the entire 4.5km world!
  c.fillStyle = 'rgba(50, 213, 131, 0.72)';
  for (const d of world.buildingDoors) {
    const dp = toRadar(d.doorX, d.doorZ);
    if (dp.x > 0 && dp.x < w && dp.y > 0 && dp.y < h) c.fillRect(dp.x - 2, dp.y - 2, 4, 4);
  }

  const railX = toRadar(0, centerZ).x;
  c.strokeStyle = 'rgba(148, 163, 184, 0.55)';
  c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(railX, 0); c.lineTo(railX, h); c.stroke();

  STATION_SPECS.forEach((st) => {
    const pTop = toRadar(0, st.zMax);
    const pBot = toRadar(0, st.zMin);
    if (pBot.y < -10 || pTop.y > h + 10) return;
    c.fillStyle = 'rgba(255, 174, 52, 0.22)';
    c.fillRect(railX - 16, pTop.y, 10, pBot.y - pTop.y);
    c.fillRect(railX + 6, pTop.y, 10, pBot.y - pTop.y);
    c.fillStyle = st.accent;
    c.font = '700 8px ui-monospace, Menlo, monospace';
    c.fillText(st.short, 5, clamp((pTop.y + pBot.y) * 0.5, 11, h - 5));
  });

  c.fillStyle = 'rgba(248, 113, 113, 0.78)';
  for (const car of world.trafficCars) {
    const cp = toRadar(car.x, car.z);
    if (cp.x < 0 || cp.x > w || cp.y < 0 || cp.y > h) continue;
    c.fillRect(cp.x - 1.5, cp.y - 2.5, 3, 5);
  }

  for (const npc of crowd.npcs) {
    const pt = toRadar(npc.x, npc.z);
    if (pt.x < 0 || pt.x > w || pt.y < 0 || pt.y > h) continue;
    c.fillStyle = npc.isNamed ? '#ffae34' : 'rgba(255,255,255,0.48)';
    c.beginPath(); c.arc(pt.x, pt.y, npc.isNamed ? 3 : 1.5, 0, Math.PI * 2); c.fill();
  }

  // Dashed Glowing Loop Mountain Tunnel curving from Aurora Terminus (11) all the way back to Hit Avenue (0)!
  c.save();
  c.strokeStyle = 'rgba(255, 196, 108, 0.72)';
  c.lineWidth = 3.2;
  c.setLineDash([6, 5]);
  c.beginPath();
  c.moveTo(MAP_NODES[11].x, MAP_NODES[11].y);
  c.bezierCurveTo(320, 8, 48, 86, MAP_NODES[0].x, MAP_NODES[0].y);
  c.stroke();
  c.fillStyle = 'rgba(255, 212, 138, 0.78)';
  c.font = '700 8.5px ui-monospace, Menlo, monospace';
  c.fillText('HIT AVE LOOP TUNNEL', 142, 46);
  c.restore();

  const wp = quests.getActiveWaypoint();
  if (wp) {
    const raw = toRadar(wp.x, wp.z);
    c.fillStyle = '#ffae34'; c.strokeStyle = '#ffffff'; c.lineWidth = 1.5;
    c.beginPath(); c.arc(clamp(raw.x, 8, w - 8), clamp(raw.y, 8, h - 8), 4.5, 0, Math.PI * 2); c.fill(); c.stroke();
  }

  const tFront = toRadar(0, train.z + 13);
  const tRear = toRadar(0, train.z - 13);
  c.fillStyle = '#38bdf8';
  c.fillRect(tFront.x - 4, tFront.y, 8, Math.max(7, tRear.y - tFront.y));

  c.save();
  c.translate(w * 0.5, h * 0.5);
  c.rotate(state.cam.yaw);
  c.fillStyle = '#32d583';
  c.beginPath();
  c.moveTo(0, -6); c.lineTo(4.5, 5); c.lineTo(0, 2.5); c.lineTo(-4.5, 5);
  c.closePath();
  c.fill();
  c.restore();

  const inCity = state.player.pos.x > 10 && state.player.pos.z >= 1320 && state.player.pos.z <= 1890;
  const nearest = getNearestStation(state.player.pos.z);
  document.getElementById('radarCoords').textContent = `Z: ${Math.round(state.player.pos.z)}m`;
  document.getElementById('radarZone').textContent = inCity ? 'NOWHERE CITY' : nearest.short;
}

/* ============================================================================
   MAIN 60FPS PHYSICS, HAZARDS & RENDER LOOP
   ============================================================================ */
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (state.hitCooldown > 0) state.hitCooldown = Math.max(0, state.hitCooldown - dt);

  const modalOpen = document.getElementById('mapDialog').open
    || document.getElementById('questDialog').open
    || document.getElementById('wardrobeDialog').open
    || document.getElementById('teleportDialog').open
    || document.getElementById('chessDialog').open
    || playableModals.isAnyOpen()
    || state.elevatorOpen
    || state.elevatorRide.active
    || Boolean(state.activityOpen)
    || state.encounter.mode === 'prompt';
  const frozen = !state.started || state.dead || modalOpen || state.dialogueOpen || state.doorTransition;

  // Bulletproof per-frame interior room & NPC visibility sync (fixes Clocktower / all-interiors perspective bleed permanently!)
  const activeInteriorId = state.activeInterior ? state.activeInterior.interiorId : null;
  world.setActiveInteriorRoom(activeInteriorId);
  for (const npc of crowd.npcs) {
    if (npc.interiorId) {
      npc.rig.root.visible = Boolean(activeInteriorId && activeInteriorId === npc.interiorId);
    }
  }

  // Live 3D Walk-In Elevator Cab Ride Animation (doors slide shut -> floor ticks 01..05 -> swap floor -> doors slide open!)
  if (state.elevatorRide.active && state.activeInterior) {
    const ride = state.elevatorRide;
    ride.elapsed += dt;
    const frac = clamp(ride.elapsed / 1.45, 0, 1);
    const curDisplayNum = Math.round(lerp(ride.startFloor, ride.endFloor, frac));
    const numEl = document.getElementById('elevRideNum');
    if (numEl) numEl.textContent = String(curDisplayNum).padStart(2, '0');

    if (!ride.swapped && ride.elapsed >= 0.85) {
      ride.swapped = true;
      const fl = ride.targetFloor;
      const targetRoom = world.interiors[fl.interiorId];
      if (targetRoom) {
        state.activeInterior.interiorId = fl.interiorId;
        state.activeInterior.name = fl.label;
        world.setActiveInteriorRoom(fl.interiorId);
        if (targetRoom.setSignTitle) {
          targetRoom.setSignTitle(fl.interiorId === state.activeInterior.entryInteriorId ? state.activeInterior.buildingName : null);
        }
        if (targetRoom.elevator) {
          targetRoom.elevator.doorProgress = 0.0;
          targetRoom.elevator.doorTarget = 0.0;
          state.player.pos.x = targetRoom.elevator.cabCenterX;
          state.player.pos.y = 0.08;
          state.player.pos.z = targetRoom.elevator.cabCenterZ;
        } else {
          state.player.pos.x = targetRoom.spawn.x;
          state.player.pos.y = targetRoom.spawn.y;
          state.player.pos.z = targetRoom.spawn.z;
        }
        state.player.yaw = Math.PI * 0.5;
        state.cam.yaw = Math.PI * 0.5;
        snapCameraNow();
        quests.onEnterInterior(fl.interiorId);
        updateQuestTrackerUI();
      }
    }
    if (ride.swapped && ride.elapsed >= 1.42) {
      const arrivedRoom = world.interiors[state.activeInterior.interiorId];
      if (arrivedRoom && arrivedRoom.elevator && arrivedRoom.elevator.doorTarget < 0.5) {
        arrivedRoom.elevator.doorTarget = 1.0; // Physically slide 3D elevator doors OPEN!
        audio.playDoorChime(true);
        const banner = document.getElementById('elevRideBanner');
        if (banner) banner.hidden = true;
      }
    }
    if (ride.elapsed >= ride.duration) {
      state.elevatorRide.active = false;
      const fl = ride.targetFloor;
      announcePA(`Arrived at Floor ${fl.floorNum} · ${fl.label}. Step out of the elevator!`);
    }
  }

  // Live Playable Arcade Cabinet Cursor Oscillation
  if (state.activityOpen === 'arcade') {
    arcadeState.pos += arcadeState.dir * arcadeState.speed * 78 * dt;
    if (arcadeState.pos >= 96) { arcadeState.pos = 96; arcadeState.dir = -1; }
    else if (arcadeState.pos <= 0) { arcadeState.pos = 0; arcadeState.dir = 1; }
    const cursorEl = document.getElementById('arcadeCursor');
    if (cursorEl) cursorEl.style.left = `${arcadeState.pos.toFixed(1)}%`;
  }

  if (state.encounter.punchCooldown > 0) state.encounter.punchCooldown = Math.max(0, state.encounter.punchCooldown - dt);
  if (state.encounter.blockTimer > 0) state.encounter.blockTimer = Math.max(0, state.encounter.blockTimer - dt);
  if (state.encounter.aggroCooldown > 0) state.encounter.aggroCooldown = Math.max(0, state.encounter.aggroCooldown - dt);
  if (state.hoops.stealCooldown > 0) state.hoops.stealCooldown = Math.max(0, state.hoops.stealCooldown - dt);

  let throttle = 0;
  if (!frozen && train.manualDrive) {
    if (state.keys['KeyW'] || state.keys['ArrowUp']) throttle += 1;
    if (state.keys['KeyS'] || state.keys['ArrowDown']) throttle -= 1;
    if (state.touchJoy.active && Math.abs(state.touchJoy.y) > 0.18) {
      throttle = clamp(throttle - state.touchJoy.y, -1, 1);
    }
  }

  const trainDeltaZ = train.update(dt, throttle, audio, (arrivedStation) => {
    if (state.encounter.mode === 'none') crowd.rollInspectorAssignments();
    const inspHere = crowd.getInspectorAtStation(arrivedStation.id);
    const inspHint = inspHere ? ` Fare enforcement on platform.` : '';
    announcePA(`Now arriving at ${arrivedStation.name}. Doors opening on both sides.${inspHint}`);
  });

  if (state.player.aboardTrain) {
    state.player.pos.z += trainDeltaZ;
    if (train.lastWrapDeltaZ !== 0) {
      state.cam.eye.z += train.lastWrapDeltaZ;
      announcePA(train.lastWrapDeltaZ < 0
        ? 'Hit Avenue Loop Tunnel — emerging back into Autumn Woods!'
        : 'Aurora Loop Tunnel — approaching Aurora Terminus & Northstar City!');
    }
    if (state.player.seated) {
      state.player.pos.x = state.player.seatLocalX;
      state.player.pos.y = PLATFORM_Y;
      state.player.pos.z = train.z + state.player.seatLocalZ;
    }
  } else if (train.manualDrive && train.lastWrapDeltaZ !== 0) {
    state.cam.eye.z += train.lastWrapDeltaZ;
  }

  // Seamless on-foot loop wrap if walking straight through the Northern or Southern Loop Mountain Tunnel!
  if (!state.activeInterior && !state.player.aboardTrain && !train.manualDrive) {
    if (state.player.pos.z >= LOOP_WRAP_NORTH_Z) {
      state.player.pos.z -= LOOP_SHIFT_Z;
      state.cam.eye.z -= LOOP_SHIFT_Z;
      announcePA('Loop Mountain Tunnel — emerging south toward Hit Avenue!');
    } else if (state.player.pos.z <= LOOP_WRAP_SOUTH_Z) {
      state.player.pos.z += LOOP_SHIFT_Z;
      state.cam.eye.z += LOOP_SHIFT_Z;
      announcePA('Loop Mountain Tunnel — emerging north toward Aurora Terminus!');
    }
  }

  const activeRig = playerRigs[state.charId];
  let moveSpeed = 0;
  const joyMag = state.touchJoy.active ? Math.hypot(state.touchJoy.x, state.touchJoy.y) : 0;
  const wantsSprint = !!(state.keys['ShiftLeft'] || state.keys['ShiftRight'] || state.touchJoy.sprintLock || joyMag > 0.88);
  let sprinting = false;

  if (!frozen && !train.manualDrive && !state.carRide.active && !state.boatRide.active && !state.liveAct.active) {
    let fInput = 0, rInput = 0;
    if (state.keys['KeyW'] || state.keys['ArrowUp']) fInput += 1;
    if (state.keys['KeyS'] || state.keys['ArrowDown']) fInput -= 1;
    if (state.keys['KeyD'] || state.keys['ArrowRight']) rInput += 1;
    if (state.keys['KeyA'] || state.keys['ArrowLeft']) rInput -= 1;
    if (state.touchJoy.active && joyMag > 0.12) {
      fInput += -state.touchJoy.y;
      rInput += state.touchJoy.x;
    }

    // Pressing any walk key or Space smoothly stands up from a train seat
    if (state.player.seated && (fInput !== 0 || rInput !== 0 || state.keys['Space'])) {
      standUpFromSeat(true);
    }

    const isMoving = (fInput !== 0 || rInput !== 0) && !state.player.seated && !(state.hoops.active && state.hoops.charging);
    sprinting = isMoving && wantsSprint && !state.exhausted && state.energy > 0.5 && !state.player.aboardTrain;

    // Character Energy / Stamina drain & recovery
    if (sprinting) {
      state.energy = Math.max(0, state.energy - (state.hoops.active ? 18 : 24) * dt);
      if (state.energy <= 0.1) {
        state.energy = 0;
        state.exhausted = true;
      }
    } else {
      const regenRate = state.player.seated ? 36 : (isMoving ? 14 : 24);
      if (state.energy < 100) state.energy = Math.min(100, state.energy + regenRate * dt);
      if (state.exhausted && state.energy >= 22) state.exhausted = false;
    }
    updateEnergyUI();

    if (state.liveAct.active) {
      if (!frozen) moveSpeed = updateLiveActivity(dt);
    } else if (state.hoops.active) {
      // Smooth NBA 2K26 athletic court momentum & deceleration (zero jerky start/stop!)
      let targetVx = 0, targetVz = 0;
      if (isMoving) {
        const len = Math.hypot(fInput, rInput);
        const nf = fInput / len, nr = rInput / len;
        const forwardX = Math.sin(state.cam.yaw);
        const forwardZ = Math.cos(state.cam.yaw);
        const rightX = -Math.cos(state.cam.yaw);
        const rightZ = Math.sin(state.cam.yaw);
        const takeoverSpd = state.hoops.takeover >= 100 ? 1.12 : 1.0;
        const baseSpd = PLAYER_PROFILES[state.charId].speed * 1.16 * takeoverSpd;
        const capSpd = baseSpd * (sprinting ? 1.56 : 1.0);
        targetVx = (forwardX * nf + rightX * nr) * capSpd;
        targetVz = (forwardZ * nf + rightZ * nr) * capSpd;
      }
      const accelLerp = Math.min(1, dt * (isMoving ? 11.5 : 13.5));
      state.hoops.velX = lerp(state.hoops.velX, targetVx, accelLerp);
      state.hoops.velZ = lerp(state.hoops.velZ, targetVz, accelLerp);
      moveSpeed = Math.hypot(state.hoops.velX, state.hoops.velZ);

      if (moveSpeed > 0.04) {
        const totalDx = state.hoops.velX * dt;
        const totalDz = state.hoops.velZ * dt;
        const subSteps = Math.max(1, Math.ceil(Math.hypot(totalDx, totalDz) / 0.24));
        let cx = state.player.pos.x;
        let cz = state.player.pos.z;
        for (let s = 0; s < subSteps; s++) {
          const solved = solveHorizontalCollision(cx, cz, cx + totalDx / subSteps, cz + totalDz / subSteps, state.player.pos.y);
          cx = solved.x;
          cz = solved.z;
        }
        state.player.pos.x = cx;
        state.player.pos.z = cz;
        state.cam.headBob += dt * (sprinting ? 13.5 : 8.5);
        if (state.player.onGround && moveSpeed > 1.2) audio.playFootstep('stone', sprinting);
      }

      // Authentic 2K26 facing: lock onto ball-handler on defense, face run direction on offense!
      const devonDef = crowd.namedMap['devon'];
      let targetYaw = state.player.yaw;
      if (state.hoops.possession === 'npc' && devonDef) {
        targetYaw = Math.atan2(devonDef.x - state.player.pos.x, devonDef.z - state.player.pos.z);
      } else if (moveSpeed > 0.35 && !state.hoops.charging) {
        targetYaw = Math.atan2(state.hoops.velX, state.hoops.velZ);
      }
      let diff = targetYaw - state.player.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.player.yaw += diff * Math.min(1, dt * 14);
    } else if (isMoving) {
      const len = Math.hypot(fInput, rInput);
      fInput /= len; rInput /= len;

      const forwardX = Math.sin(state.cam.yaw);
      const forwardZ = Math.cos(state.cam.yaw);
      const rightX = -Math.cos(state.cam.yaw);
      const rightZ = Math.sin(state.cam.yaw);

      const dirX = forwardX * fInput + rightX * rInput;
      const dirZ = forwardZ * fInput + rightZ * rInput;

      const baseSpd = PLAYER_PROFILES[state.charId].speed * (state.player.aboardTrain ? 0.65 : 1.0);
      moveSpeed = baseSpd * (sprinting ? 1.62 : 1.0);

      // ALWAYS run sub-stepped horizontal collision (even while flying!) so you can NEVER noclip through buildings or walls!
      const totalDx = dirX * moveSpeed * dt;
      const totalDz = dirZ * moveSpeed * dt;
      const subSteps = Math.max(1, Math.ceil(Math.hypot(totalDx, totalDz) / 0.24));
      let cx = state.player.pos.x;
      let cz = state.player.pos.z;
      for (let s = 0; s < subSteps; s++) {
        const solved = solveHorizontalCollision(cx, cz, cx + totalDx / subSteps, cz + totalDz / subSteps, state.player.pos.y);
        cx = solved.x;
        cz = solved.z;
      }
      state.player.pos.x = cx;
      state.player.pos.z = cz;

      const targetYaw = Math.atan2(dirX, dirZ);
      let diff = targetYaw - state.player.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.player.yaw += diff * Math.min(1, dt * 13);

      state.cam.headBob += dt * (sprinting ? 14.2 : 8.5);
      const surf = state.player.aboardTrain ? 'cabin' : (getNearestStation(state.player.pos.z).paverStyle === 'rain' ? 'wet' : 'stone');
      if (state.player.onGround) audio.playFootstep(surf, sprinting);
    }

    // Apply 2K26 Crossover Lateral Burst smoothly!
    if (state.hoops.active && state.hoops.crossoverTimer > 0) {
      state.hoops.crossoverTimer = Math.max(0, state.hoops.crossoverTimer - dt);
      const decay = state.hoops.crossoverTimer / 0.28;
      const solved = solveHorizontalCollision(
        state.player.pos.x,
        state.player.pos.z,
        state.player.pos.x + state.hoops.crossoverVelX * decay * dt,
        state.player.pos.z + state.hoops.crossoverVelZ * decay * dt,
        state.player.pos.y
      );
      state.player.pos.x = solved.x;
      state.player.pos.z = solved.z;
    }

    // Realistic Jump, Wall-Jump (Parkour Island) & Gravity Physics!
    const groundY = getSurfaceHeight(state.player.pos.x, state.player.pos.z, state.player.pos.y, state.player.aboardTrain);
    state.player.flying = false;
    state.player.wallJumpCooldown = Math.max(0, (state.player.wallJumpCooldown || 0) - dt);

    // Apply decaying horizontal wall-jump impulse through solid collision so you NEVER clip into opposite pillars!
    if (Math.hypot(state.player.wallJumpVx || 0, state.player.wallJumpVz || 0) > 0.08) {
      const wdx = state.player.wallJumpVx * dt;
      const wdz = state.player.wallJumpVz * dt;
      const wSteps = Math.max(1, Math.ceil(Math.hypot(wdx, wdz) / 0.2));
      let wx = state.player.pos.x, wz = state.player.pos.z;
      for (let s = 0; s < wSteps; s++) {
        const solved = solveHorizontalCollision(wx, wz, wx + wdx / wSteps, wz + wdz / wSteps, state.player.pos.y);
        wx = solved.x; wz = solved.z;
      }
      state.player.pos.x = wx;
      state.player.pos.z = wz;
      const damp = Math.exp(-5.5 * dt);
      state.player.wallJumpVx *= damp;
      state.player.wallJumpVz *= damp;
    } else {
      state.player.wallJumpVx = 0;
      state.player.wallJumpVz = 0;
    }

    if (state.hoops.active && state.hoops.charging) {
      // Smooth 2K26 Jump-Shot Elevation synced directly to the Shot Meter (rise -> apex!)
      const rise = Math.sin(clamp(state.hoops.meter / 0.88, 0, 1) * Math.PI * 0.55);
      const jumpPeak = state.hoops.shotType === 'LAYUP' ? 0.72 : 0.56;
      state.player.pos.y = groundY + rise * jumpPeak;
      state.player.velY = 0;
      state.player.onGround = rise < 0.08;
    } else {
      const spaceHeld = Boolean(state.keys['Space']);
      const spacePressed = spaceHeld && !state.player.spaceWasDown;
      if (state.player.onGround) {
        state.player.coyoteTimer = 0.13;
      } else {
        state.player.coyoteTimer = Math.max(0, (state.player.coyoteTimer || 0) - dt);
      }
      if (spacePressed) {
        state.player.jumpBuffer = 0.13;
      } else {
        state.player.jumpBuffer = Math.max(0, (state.player.jumpBuffer || 0) - dt);
      }

      // Detect adjacent Parkour Island pillar wall for wall-slide + wall-jump!
      let touchParkourWall = null;
      if (!state.player.onGround && !state.activeInterior && !state.player.aboardTrain && Math.hypot(state.player.pos.x - 112, state.player.pos.z - 976) < 18) {
        const px = state.player.pos.x, py = state.player.pos.y, pz = state.player.pos.z;
        for (const cyl of world.solidCylinders) {
          if (!cyl.parkourWall) continue;
          if (py < (cyl.minY || 0) - 0.1 || py >= cyl.maxY - 0.12) continue;
          const dx = px - cyl.x, dz = pz - cyl.z;
          const dist = Math.hypot(dx, dz);
          if (dist <= cyl.r + 0.64) {
            const nx = dist > 0.001 ? dx / dist : 1;
            const nz = dist > 0.001 ? dz / dist : 0;
            touchParkourWall = { nx, nz };
            break;
          }
        }
      }

      const canJumpNow = (state.player.onGround || state.player.coyoteTimer > 0) && (state.player.jumpBuffer > 0 || spaceHeld);
      if (canJumpNow && !state.player.aboardTrain && !state.player.seated && !state.hoops.active && state.encounter.mode !== 'fight') {
        state.player.velY = 8.4; // Crisp ~1.90m athletic jump — clears gates, fences & waterfront railings cleanly!
        state.player.onGround = false;
        state.player.coyoteTimer = 0;
        state.player.jumpBuffer = 0;
        state.energy = Math.max(0, state.energy - 3);
        if (state.energy <= 0.1) state.exhausted = true;
        updateEnergyUI();
        audio.playFootstep('stone', false);
      } else if (spacePressed && touchParkourWall && state.player.wallJumpCooldown <= 0 && !state.hoops.active && state.encounter.mode !== 'fight') {
        // Crisp Parkour Wall-Jump kicking upward and cleanly off the pillar wall!
        state.player.velY = 8.6;
        state.player.wallJumpVx = touchParkourWall.nx * 5.8;
        state.player.wallJumpVz = touchParkourWall.nz * 5.8;
        state.player.wallJumpCooldown = 0.18;
        state.player.jumpBuffer = 0;
        state.player.onGround = false;
        audio.playFootstep('stone', true);
      }

      // Variable jump height: releasing Space early while rising gives a clean short hop!
      if (!spaceHeld && state.player.spaceWasDown && state.player.velY > 3.2) {
        state.player.velY *= 0.62;
      }

      // Snappy asymmetric gravity (lighter on ascent, crisper on descent)
      const grav = state.player.velY > 0 ? 18.5 : 23.5;
      state.player.velY -= grav * dt;
      // Smooth wall-slide friction while hugging a Parkour Island pillar in mid-air
      if (touchParkourWall && state.player.velY < -2.6) {
        state.player.velY = -2.6;
      }
      state.player.pos.y += state.player.velY * dt;
      // Enforce zero-noclip horizontal push-out even when falling vertically near a pillar!
      if (!state.activeInterior && !state.player.aboardTrain && !state.player.onGround) {
        const solvedAir = solveHorizontalCollision(state.player.pos.x, state.player.pos.z, state.player.pos.x, state.player.pos.z, state.player.pos.y);
        state.player.pos.x = solvedAir.x;
        state.player.pos.z = solvedAir.z;
      }
      if (state.player.pos.y <= groundY) {
        if (state.player.velY < -14.8) {
          applyDamage(Math.round((-state.player.velY - 13) * 8), 'Fatal fall onto hard concrete.');
        }
        state.player.pos.y = groundY;
        state.player.velY = 0;
        state.player.onGround = true;
        state.player.wallJumpVx = 0;
        state.player.wallJumpVz = 0;
      } else if (state.player.pos.y > groundY + 0.08) {
        state.player.onGround = false;
      }
      state.player.spaceWasDown = spaceHeld;
    }

    // Real-Time Lethal / Hazard Checks (Train Impact, City Traffic Cars, Harbor Bay Water!)
    if (!state.activeInterior && !state.player.aboardTrain && !state.dead) {
      const px = state.player.pos.x;
      const py = state.player.pos.y;
      const pz = state.player.pos.z;

      // 1. Struck by moving Nowhere Transportation 2066A on the tracks!
      if (Math.abs(train.velocity) > 3.2 && Math.abs(px) < 1.52 && Math.abs(pz - train.z) < 13.3 && py < 2.2) {
        triggerGameOver('Struck by Nowhere Transportation 2066A on the active light-rail tracks.');
      }

      // 2. Hit by moving AI city traffic on Nowhere Boulevard (Downtown) OR Starlight Avenue (Northstar City)!
      const inTrafficZone = (pz >= 1320 && pz <= 1890) || (pz >= 3060 && pz <= 3960);
      if (!state.dead && !state.carRide.active && inTrafficZone && py < 1.45) {
        for (const car of world.trafficCars) {
          if (car.stopped || car.curSpeed < 2.0) continue;
          if (Math.abs(px - car.x) < 1.38 && Math.abs(pz - car.z) < 2.65) {
            state.player.pos.x += (px >= car.x ? 2.4 : -2.4);
            state.player.velY = 3.2;
            applyDamage(55, pz >= 3060 ? 'Hit by speeding neon traffic on Starlight Avenue.' : 'Hit by speeding traffic on Nowhere Boulevard.');
            break;
          }
        }
      }

      // 3. Fell off Harbor Pier or Aurora Overlook Pier into deep bay water! (Lighthouse Footbridge & Rock are safe!)
      const inHarborWaterBand = pz >= 915 && pz <= 1245 && px > 10.2;
      const onPierDeck = (px >= 6.8 && px <= 30.1 && pz >= 1065 && pz <= 1095)
        || (px >= 22.6 && px <= 27.8 && pz >= 1052.4 && pz <= 1066.5)
        || (px >= 24.5 && px <= 45.4 && pz >= 1052.2 && pz <= 1057.8)
        || Math.hypot(px - 48, pz - 1055) <= 7.0;
      const onAnyIsland = Boolean(world.harborIslands?.some((isl) => {
        const j = isl.jetty;
        return (px >= j.minX && px <= j.maxX && pz >= j.minZ && pz <= j.maxZ) || Math.hypot(px - isl.cx, pz - isl.cz) <= isl.radius + 0.5;
      }));
      if (!state.dead && !state.boatRide.active && !onAnyIsland && inHarborWaterBand && !onPierDeck && py <= 0.16) {
        triggerGameOver('Swept into the freezing deep waters of Harbor Bay.');
      }
      if (!state.dead && !state.boatRide.active && !onAnyIsland && pz >= 1066.6 && pz <= 1100 && px > 30.25 && px < 107.0) {
        triggerGameOver('Stepped off the end of Harbor Pier into Harbor Bay.');
      }
      const inAuroraWater = pz >= 4040 && pz <= 4360 && px > 10.2;
      const onAuroraPier = px >= 6.8 && px <= 34.4 && pz >= 4184 && pz <= 4216;
      if (!state.dead && inAuroraWater && !onAuroraPier && py <= 0.16) {
        triggerGameOver('Plunged into the freezing midnight waters of Aurora Bay.');
      }
    }
  }

  // Sync Rideable City Car Passenger Position & 3D Car Cockpit Interior Rig!
  // Hide exterior player rig while riding inside a car; sync carCabinRig AFTER updateEnvironment() so camera & cabin share exact car.z!
  // Hide exterior player rig while riding inside a car; also recharge Sprint Energy while relaxing in the passenger seat!
  if (state.carRide.active && state.carRide.car) {
    const car = state.carRide.car;
    if (state.energy < 100) {
      if (state.energy < 100) state.energy = Math.min(100, state.energy + 36 * dt);
      if (state.exhausted && state.energy >= 22) state.exhausted = false;
      updateEnergyUI();
    }
    const isInteriorView = state.cameraMode === 'first';
    state.player.pos.x = car.x - car.dir * 0.44;
    state.player.pos.y = 0.25;
    state.player.pos.z = car.z - car.dir * 0.06;
    state.player.yaw = car.dir > 0 ? 0 : Math.PI;
    world.carCabinRig.setPos(car.x, 0, car.z);
    world.carCabinRig.rotation.y = car.dir > 0 ? 0 : Math.PI;
    world.carCabinRig.visible = isInteriorView;
    // Hide the exterior solid car shell while inside the 3D interior cabin so roof/body NEVER clip into the camera!
    car.node.visible = !isInteriorView;
  } else if (world.carCabinRig) {
    world.carCabinRig.visible = false;
  }

  // Playable 3D Harbor Sailboat Driving Physics (Arrow Keys / WASD to steer & throttle, E to dock!)
  if (state.boatRide.active && !frozen) {
    const br = state.boatRide;
    let throttle = 0;
    let steer = 0;
    if (state.keys['ArrowUp'] || state.keys['KeyW']) throttle += 1;
    if (state.keys['ArrowDown'] || state.keys['KeyS']) throttle -= 1;
    if (state.keys['ArrowLeft'] || state.keys['KeyA']) steer += 1;
    if (state.keys['ArrowRight'] || state.keys['KeyD']) steer -= 1;
    if (state.touchJoy.active) {
      if (Math.abs(state.touchJoy.y) > 0.15) throttle = clamp(throttle - state.touchJoy.y, -1, 1);
      if (Math.abs(state.touchJoy.x) > 0.15) steer = clamp(steer - state.touchJoy.x, -1, 1);
    }

    const targetSpd = throttle > 0 ? 15.5 : (throttle < 0 ? -6.0 : 0);
    br.speed = lerp(br.speed, targetSpd, Math.min(1, dt * (throttle !== 0 ? 2.4 : 1.5)));
    const turnAuthority = 0.45 + Math.min(1, Math.abs(br.speed) / 6.0) * 0.95;
    br.yaw += steer * dt * 1.45 * turnAuthority * (br.speed < -0.5 ? -1 : 1);

    const fwdX = Math.cos(br.yaw);
    const fwdZ = -Math.sin(br.yaw);
    const BOAT_RAD = 2.65;
    const totalDx = fwdX * br.speed * dt;
    const totalDz = fwdZ * br.speed * dt;
    const steps = Math.max(1, Math.ceil(Math.hypot(totalDx, totalDz) / 0.35));
    let nx = br.x;
    let nz = br.z;
    let collided = false;

    const boatObstacles = [
      // Harbor Pier main deck
      { minX: 6.0, maxX: 30.6, minZ: 1064.5, maxZ: 1095.5 },
      // Second moored wooden runabout alongside pier
      { minX: 30.5, maxX: 35.1, minZ: 1086.2, maxZ: 1088.8 },
      // Lighthouse Footbridge (South & East spans)
      { minX: 22.4, maxX: 27.9, minZ: 1052.2, maxZ: 1066.5 },
      { minX: 24.5, maxX: 45.8, minZ: 1052.0, maxZ: 1058.0 }
    ];
    if (world.harborIslands) {
      for (const isl of world.harborIslands) {
        boatObstacles.push(isl.jetty);
      }
    }
    const boatCircles = [
      // Harbor Lighthouse rocky breakwater
      { x: 48, z: 1055, r: 9.2 + BOAT_RAD },
      // Bay sailboats
      { x: 42, z: 1110, r: 3.4 + BOAT_RAD },
      { x: 64, z: 1086, r: 3.4 + BOAT_RAD },
      { x: 56, z: 1030, r: 3.4 + BOAT_RAD },
      // Cannon Cove floating target buoys
      { x: 214, z: 1013, r: 1.4 + BOAT_RAD },
      { x: 218, z: 1018, r: 1.4 + BOAT_RAD },
      { x: 214, z: 1023, r: 1.4 + BOAT_RAD }
    ];
    if (world.harborIslands) {
      for (const isl of world.harborIslands) {
        boatCircles.push({ x: isl.cx, z: isl.cz, r: isl.radius + 2.4 + BOAT_RAD });
      }
    }

    for (let s = 0; s < steps; s++) {
      nx = clamp(nx + totalDx / steps, 32.4, 260.0);
      nz = clamp(nz + totalDz / steps, 922.0, 1238.0);
      for (let pass = 0; pass < 3; pass++) {
        for (const b of boatObstacles) {
          const r = pushOutOfBox(nx, nz, b, BOAT_RAD);
          if (r.x !== nx || r.z !== nz) collided = true;
          nx = r.x; nz = r.z;
        }
        for (const c of boatCircles) {
          const dx = nx - c.x, dz = nz - c.z;
          const d = Math.hypot(dx, dz);
          if (d < c.r) {
            const k = c.r / (d || 0.01);
            nx = c.x + dx * k;
            nz = c.z + dz * k;
            collided = true;
          }
        }
        nx = clamp(nx, 32.4, 260.0);
        nz = clamp(nz, 922.0, 1238.0);
      }
    }
    if (collided) br.speed *= 0.55;
    br.x = nx;
    br.z = nz;

    const tSec = now * 0.001;
    const bobY = 0.18 + Math.sin(tSec * 2.8) * 0.07;
    const bankRoll = Math.sin(tSec * 2.1) * 0.035 + steer * Math.min(1, Math.abs(br.speed) / 10) * 0.14;
    world.setHarborBoatTransform(br.x, bobY, br.z, br.yaw, bankRoll);

    // Seat player squarely on the rear cockpit bench (local x = -1.35, clear of mast/sail & deck floor!)
    state.player.pos.x = br.x - 1.35 * fwdX;
    state.player.pos.y = bobY + 0.88;
    state.player.pos.z = br.z - 1.35 * fwdZ;
    state.player.yaw = Math.atan2(fwdX, fwdZ);

    // Smooth trailing camera behind the boat
    const desiredCamYaw = Math.atan2(fwdX, fwdZ);
    let cyDiff = desiredCamYaw - state.cam.yaw;
    while (cyDiff > Math.PI) cyDiff -= Math.PI * 2;
    while (cyDiff < -Math.PI) cyDiff += Math.PI * 2;
    state.cam.yaw += cyDiff * Math.min(1, dt * 2.8);

    // Wake ripples when moving
    if (Math.abs(br.speed) > 1.2) {
      br.wakeTimer -= dt;
      if (br.wakeTimer <= 0) {
        br.wakeTimer = 0.22;
        world.spawnWaterRipple(br.x - 2.9 * fwdX, 0.02, br.z - 2.9 * fwdZ, '#bae6fd');
      }
    }

    // Auto-breach Harbor Bay Humpback Whale if sailing near deep bay waters (152, 1048)
    if (!state.foundEggs.has('egg-bay-whale') && Math.hypot(br.x - 152, br.z - 1048) < 22) {
      triggerEasterEggDiscovery('egg-bay-whale');
    }

    const nearPier = br.x <= 40.5 && br.z >= 1063 && br.z <= 1098;
    const nearIslandObj = world.harborIslands?.find((isl) => Math.hypot(br.x - isl.cx, br.z - isl.cz) <= isl.radius + 11.5);
    const kts = Math.round(Math.abs(br.speed) * 1.4);
    syncLiveActHud({
      scoreText: `${kts} KTS`,
      status: nearIslandObj ? `NEAR ${nearIslandObj.name.toUpperCase()} — PRESS E TO DOCK` : (nearPier ? 'NEAR HARBOR PIER — PRESS E TO DOCK' : ''),
      showMeter: false
    });
  } else {
    // Gentle idle bobbing wherever the Harbor Sailboat is moored
    const tSec = now * 0.001;
    const br = state.boatRide;
    world.setHarborBoatTransform(br.x, 0.18 + Math.sin(tSec * 2.1) * 0.05, br.z, br.yaw, Math.sin(tSec * 1.7) * 0.03);
  }

  if (state.liveAct.active && !frozen) {
    moveSpeed = updateLiveActivity(dt);
  }
  activeRig.root.setPos(state.player.pos.x, state.player.pos.y, state.player.pos.z);
  activeRig.root.rotation.y = state.player.yaw;
  activeRig.root.visible = state.cameraMode === 'third' && !train.manualDrive && !state.carRide.active;
  if (state.boatRide.active) {
    activeRig.animate(dt, 0, false, false, true, false);
  } else if (state.liveAct.active) {
    // Rig already animated inside updateLiveActivity(dt)
  } else if (state.hoops.active) {
    const h = state.hoops;
    let bMode = 'dribble';
    if (h.charging) bMode = 'shoot';
    else if (h.followThroughTimer > 0) bMode = 'followThrough';
    else if (h.possession === 'npc' || (h.possession === 'rebound' && h.shooter === 'npc')) bMode = 'defense';
    activeRig.animateBasketball(dt, {
      mode: bMode,
      speed: moveSpeed,
      sprinting,
      airborne: !state.player.onGround,
      hand: h.dribbleHand,
      bouncePhase: h.bounceTimer,
      crossover: h.crossoverTimer,
      meter: h.meter,
      blocking: h.blockJumpTimer > 0,
      reaching: h.reachTimer > 0
    });
  } else {
    activeRig.animate(dt, moveSpeed, sprinting, !state.player.onGround, state.player.seated, Boolean(state.player.flying));
  }

  const focusZ = state.activeInterior
    ? state.activeInterior.returnZ
    : (train.manualDrive ? train.z : state.player.pos.z);
  const nearestSt = getNearestStation(focusZ);

  crowd.update(dt, train, state.player.pos, quests.state);

  // Unavoidable Street Thug Proximity Ambush (< 7.5m)! Cannot be avoided once spotted!
  if (!frozen && state.encounter.mode === 'none' && !state.activeInterior && !state.player.aboardTrain && !state.carRide.active && !state.boatRide.active && !state.hoops.active) {
    for (const npc of crowd.npcs) {
      if (!npc.isThug || npc.brawlState === 'knockedOut') continue;
      if (Math.hypot(state.player.pos.x - npc.x, state.player.pos.z - npc.z) < 7.5) {
        if (state.dialogueOpen) closeDialogue();
        startCivilianBrawl(npc);
        break;
      }
    }
  }

  // Live Inspector Pursuit & Neighborhood Street Brawl Update!
  if (!frozen && state.encounter.mode === 'none' && sprinting && !state.activeInterior && !state.player.aboardTrain && !state.carRide.active && !state.boatRide.active && !state.hoops.active && (state.encounter.aggroCooldown || 0) <= 0) {
    for (const npc of crowd.npcs) {
      if (npc.onTrain || npc.brawlState === 'knockedOut') continue;
      if (Math.hypot(state.player.pos.x - npc.x, state.player.pos.z - npc.z) < 0.85) {
        state.encounter.aggroCooldown = 6.0;
        if (Math.random() < 0.45) {
          startCivilianBrawl(npc);
          announcePA(`${npc.name || 'Local'}: "Watch where you're sprinting!!" — STREET BRAWL STARTED!`);
        }
        break;
      }
    }
  }

  if (!frozen && (state.encounter.mode === 'chase' || state.encounter.mode === 'fight') && state.encounter.inspector) {
    const insp = state.encounter.inspector;
    const isCiv = Boolean(state.encounter.isCivilian);
    const isThug = Boolean(state.encounter.isThug || insp.isThug);
    const fName = insp.name || 'Neighborhood Local';
    const dx = state.player.pos.x - insp.x;
    const dz = state.player.pos.z - insp.z;
    const dist = Math.hypot(dx, dz);
    const escapeDist = isCiv ? 38 : 28;

    // Street Thug Ambushes are UNAVOIDABLE — no running away!
    if (!isThug && (state.activeInterior || dist > escapeDist)) {
      // Successfully escaped pursuit!
      if (isCiv) {
        insp.brawlState = null;
        if (insp.homeX !== undefined && insp.homeZ !== undefined) {
          insp.x = insp.homeX;
          insp.z = insp.homeZ;
        }
        insp.rig.root.setPos(insp.x, insp.y || 0, insp.z).setRot(0, insp.baseYaw || 0, 0);
        closeEncounterUI();
        announcePA(`Escaped the street brawl with ${fName}!`);
      } else {
        insp.state = 'patrol';
        insp.x = insp.homeX;
        insp.z = insp.homeZ;
        closeEncounterUI();
        quests.onEvadeOrBeatInspector();
        updateQuestTrackerUI();
        announcePA(`Outran ${insp.name}! You shook fare enforcement!`);
      }
    } else {
      const targetYaw = Math.atan2(dx, dz);
      insp.yaw = targetYaw;
      const chaseSpd = isThug ? (dist > 12 ? 7.6 : 6.1) : (isCiv ? 5.6 : (state.encounter.mode === 'chase' ? 6.15 : 4.6));
      if (dist > 1.38) {
        insp.x += (dx / dist) * chaseSpd * dt;
        insp.z += (dz / dist) * chaseSpd * dt;
        insp.y = getSurfaceHeight(insp.x, insp.z, insp.y || 0, false);
        insp.rig.animate(dt, chaseSpd, true, false, false);
      } else {
        insp.rig.animate(dt, 0, false, false, false);
      }
      insp.rig.root.setPos(insp.x, insp.y || 0, insp.z).setRot(0, insp.yaw, 0);

      if (state.encounter.mode === 'chase') {
        document.getElementById('encStatus').textContent = `DIST: ${Math.round(dist)}m / 28m TO ESCAPE`;
        state.encounter.chaseWhistleTimer -= dt;
        if (state.encounter.chaseWhistleTimer <= 0) {
          state.encounter.chaseWhistleTimer = 4.2;
          audio.playWhistle();
        }
        if (dist < 1.65) {
          startInspectorFight();
          announcePA(`${insp.name} caught up to you! Fight back (Click/J) or block (Space/K)!`);
        }
      } else if (state.encounter.mode === 'fight') {
        insp.attackCooldown -= dt;
        if (insp.whiffWindow > 0) insp.whiffWindow = Math.max(0, insp.whiffWindow - dt);
        if (isCiv) {
          if (dist < 2.65 && insp.attackCooldown <= 0) {
            insp.comboStep = ((insp.comboStep || 0) + 1) % 3;
            const isHeavy = insp.comboStep === 0;
            insp.attackCooldown = isHeavy ? 1.15 : 0.78;
            // Forward lunge step on heavy haymaker!
            if (isHeavy && dist > 1.15) {
              insp.x += (dx / dist) * 0.82;
              insp.z += (dz / dist) * 0.82;
              insp.rig.root.setPos(insp.x, insp.y || 0, insp.z);
            }
            insp.rig.rightArm.pivot.rotation.x = isHeavy ? -1.85 : -1.45;
            insp.rig.leftArm.pivot.rotation.x = isHeavy ? -1.25 : -0.85;
            const hitDist = Math.hypot(state.player.pos.x - insp.x, state.player.pos.z - insp.z);
            if (hitDist < 2.30) {
              audio.playPunch(false);
              if (isHeavy) {
                const kDist = Math.max(hitDist, 0.1);
                const solvedKb = solveHorizontalCollision(
                  state.player.pos.x, state.player.pos.z,
                  state.player.pos.x + ((state.player.pos.x - insp.x) / kDist) * 0.95,
                  state.player.pos.z + ((state.player.pos.z - insp.z) / kDist) * 0.95,
                  state.player.pos.y
                );
                state.player.pos.x = solvedKb.x;
                state.player.pos.z = solvedKb.z;
              }
              applyDamage(isHeavy ? 24 : 13, `Knocked out in a neighborhood street brawl by ${fName}.`);
            } else {
              // Player dodged out of range — clean whiff opening to counter-punch!
              audio.playPunch(true);
              insp.whiffWindow = 0.65;
            }
          }
        } else if (dist < 2.25 && insp.attackCooldown <= 0) {
          insp.attackCooldown = 1.15;
          insp.rig.rightArm.pivot.rotation.x = -1.35;
          audio.playPunch(false);
          applyDamage(20, `Detained by ${insp.name}`);
        }
      }
    }
  }

  // Live County Jail Cell Gate Animation & Officer Briggs Patrol Check!
  if (state.activeInterior && state.activeInterior.interiorId === 'jail') {
    const jail = world.interiors.jail;
    const targetGateX = state.jail.overrideFlipped ? -8.3 : -6.7;
    jail.cellGateNode.position.x = lerp(jail.cellGateNode.position.x, targetGateX, Math.min(1, dt * 4));
    if (state.jail.imprisoned && !state.jail.overrideFlipped && crowd.jailGuard.stunTimer <= 0) {
      const g = crowd.jailGuard;
      // Only catches escaped inmate if they step out into the main cellblock hallway (z > 219.2)
      if (state.player.pos.z > 219.2 && Math.hypot(state.player.pos.x - g.x, state.player.pos.z - g.z) < 1.65) {
        audio.playWhistle();
        state.player.pos.x = jail.spawn.x;
        state.player.pos.z = jail.spawn.z;
        announcePA('Officer Briggs spotted you in the hall and tossed you back into Cell A! Sneak past or stun him (E/Click)!');
      }
    }
  }

  // Live 3D Pickup Basketball Minigame Update — NBA 2K26 Smooth Physics & AI!
  if (!frozen && state.hoops.active) {
    const h = state.hoops;
    const c = world.basketballCourt;
    const devon = crowd.namedMap['devon'];
    const tasha = crowd.courtDefender;

    if (h.crossoverCooldown > 0) h.crossoverCooldown = Math.max(0, h.crossoverCooldown - dt);
    if (h.defenderStunTimer > 0) h.defenderStunTimer = Math.max(0, h.defenderStunTimer - dt);
    if (h.blockJumpTimer > 0) h.blockJumpTimer = Math.max(0, h.blockJumpTimer - dt);
    if (h.followThroughTimer > 0) h.followThroughTimer = Math.max(0, h.followThroughTimer - dt);
    if (h.reachTimer > 0) h.reachTimer = Math.max(0, h.reachTimer - dt);
    if (h.npcFollowTimer > 0) h.npcFollowTimer = Math.max(0, h.npcFollowTimer - dt);
    if (h.npcJumpY > 0) h.npcJumpY = Math.max(0, h.npcJumpY - dt * 2.2);

    if (h.feedbackTimer > 0) {
      h.feedbackTimer -= dt;
      if (h.feedbackTimer <= 0) document.getElementById('hoopsFeedback').hidden = true;
    }
    if (h.greenFlashTimer > 0) {
      h.greenFlashTimer -= dt;
      if (h.greenFlashTimer <= 0) document.getElementById('hoopsHud').classList.remove('is-green-flash');
    }

    // Update Takeover Meter Bar
    document.getElementById('hoopsTakeoverFill').style.width = `${Math.round(h.takeover)}%`;
    document.getElementById('hoopsHud').classList.toggle('is-takeover', h.takeover >= 100);

    // Update 24-Second Shot Clock
    if (h.possession === 'player' || h.possession === 'npc') {
      h.shotClock = Math.max(0, h.shotClock - dt);
      const clockEl = document.getElementById('hoopsShotClock');
      clockEl.textContent = String(Math.ceil(h.shotClock));
      clockEl.classList.toggle('is-low', h.shotClock <= 5);
      if (h.shotClock <= 0) {
        audio.playWhistle();
        const nextP = h.possession === 'player' ? 'npc' : 'player';
        showHoopsFeedback('SHOT CLOCK VIOLATION', 'TURNOVER — CHECK BALL', 'is-bad');
        resetHoopsCheckBall(nextP);
      }
    }

    if (h.possession === 'check') {
      h.checkTimer -= dt;
      h.ballPos.x = lerp(h.ballPos.x, h.nextPossession === 'player' ? state.player.pos.x + 0.35 : (devon ? devon.x : c.centerX), dt * 10);
      h.ballPos.y = 1.05 + Math.sin(h.checkTimer * 10) * 0.08;
      h.ballPos.z = lerp(h.ballPos.z, h.nextPossession === 'player' ? state.player.pos.z + 0.35 : (devon ? devon.z : c.centerZ), dt * 10);
      document.getElementById('hoopsCallout').textContent = h.nextPossession === 'player'
        ? 'CHECK BALL — YOUR POSSESSION!'
        : 'CHECK BALL — LOCK IN ON DEFENSE!';
      if (h.checkTimer <= 0) {
        h.possession = h.nextPossession;
        h.npcShotTimer = 2.6;
        h.shotClock = 24;
        document.getElementById('hoopsCallout').textContent = h.possession === 'player'
          ? 'YOUR BALL — DRIVE NORTH · HOLD SPACE TO SHOOT'
          : 'DEFENSE — PRESS SPACE TO BLOCK OR E TO STEAL!';
      }
    } else if (h.possession === 'player') {
      // Real-time 2K26 Zone & Coverage Badges + Dynamic Green Window preview!
      const liveSetup = evaluateHoopsShotSetup();
      const zoneEl = document.getElementById('hoopsZoneBadge');
      zoneEl.textContent = liveSetup.shotType;
      zoneEl.className = `hoops-zone-badge ${liveSetup.pts === 3 ? 'is-three' : (liveSetup.shotType === 'LAYUP' ? 'is-layup' : '')}`;

      const covEl = document.getElementById('hoopsCoverageBadge');
      covEl.textContent = liveSetup.coverageLabel;
      covEl.className = `hoops-coverage-badge ${liveSetup.contestPct >= 62 ? 'is-smothered' : (liveSetup.contestPct >= 26 ? 'is-contested' : '')}`;

      const sweetEl = document.getElementById('shotSweetSpot');
      if (!h.charging) {
        sweetEl.style.left = `${(liveSetup.greenStart * 100).toFixed(1)}%`;
        sweetEl.style.width = `${((liveSetup.greenEnd - liveSetup.greenStart) * 100).toFixed(1)}%`;
        document.getElementById('shotMeterLabel').textContent = h.takeover >= 100
          ? 'TAKEOVER ACTIVE · HOLD SPACE TO SHOOT'
          : `HOLD SPACE TO SHOOT (${liveSetup.shotType})`;
      }

      if (h.charging) {
        // Square up smoothly toward the North Hoop while rising into the jump shot!
        const aimYaw = Math.atan2(c.northHoop.x - state.player.pos.x, c.northHoop.z - state.player.pos.z);
        let diff = aimYaw - state.player.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        state.player.yaw += diff * Math.min(1, dt * 16);

        // Smooth 2K26 one-way shot meter fill synced to the jump shot!
        h.meter += dt * (h.fillSpeed || 1.12);
        const pct = clamp(h.meter, 0, 1) * 100;
        document.getElementById('shotMeterFill').style.width = `${pct.toFixed(1)}%`;
        document.getElementById('shotMeterNeedle').style.left = `${pct.toFixed(1)}%`;

        // Lift ball smoothly from chest gather up to overhead apex release point!
        const liftT = clamp(h.meter / 0.82, 0, 1);
        const fwdX = Math.sin(state.player.yaw);
        const fwdZ = Math.cos(state.player.yaw);
        h.ballPos.x = state.player.pos.x + fwdX * (0.34 - liftT * 0.06);
        h.ballPos.y = state.player.pos.y + 1.12 + liftT * 0.96;
        h.ballPos.z = state.player.pos.z + fwdZ * (0.34 - liftT * 0.06);

        if (h.meter >= h.greenStart && h.meter <= h.greenEnd) {
          document.getElementById('shotMeterLabel').textContent = 'GREEN WINDOW — RELEASE SPACE NOW!';
        } else if (h.meter > h.greenEnd) {
          document.getElementById('shotMeterLabel').textContent = 'LATE — RELEASE!';
        }

        // Auto-release VERY LATE if held past 100%, just like NBA 2K26
        if (h.meter >= 1.0) {
          releaseBasketballShot(true);
        }
      } else {
        // Crisp 2K26 Dribble Bounce in Active Hand (Left or Right, switches on Crossover!)
        const dribbleRate = moveSpeed > 0.25 ? (sprinting ? 10.6 : 8.4) : 5.8;
        h.bounceTimer += dt * dribbleRate;
        const sinVal = Math.sin(h.bounceTimer);
        const bounceH = Math.abs(sinVal) * 0.84;
        const handSide = h.dribbleHand;
        const rightX = -Math.cos(state.player.yaw) * 0.44 * handSide + Math.sin(state.player.yaw) * 0.34;
        const rightZ = Math.sin(state.player.yaw) * 0.44 * handSide + Math.cos(state.player.yaw) * 0.34;
        h.ballPos.x = state.player.pos.x + rightX;
        h.ballPos.y = state.player.pos.y + 0.18 + bounceH;
        h.ballPos.z = state.player.pos.z + rightZ;
        c.ballMesh.rotation.x += dt * (moveSpeed > 0.2 ? 7 : 3);
        if (h.lastBounceSin * sinVal <= 0 && Math.abs(sinVal) < 0.35) {
          audio.playBallBounce(moveSpeed > 0.25 ? 0.95 : 0.65);
        }
        h.lastBounceSin = sinVal;
      }

      // Devon plays realistic 2K26 on-ball defense (slide stance, vertical contest, ankle-breaker stagger!)
      if (devon) {
        const tx = lerp(state.player.pos.x, c.northHoop.x, 0.24);
        const tz = clamp(state.player.pos.z + 1.95, c.minZ + 1.2, c.northHoop.z - 0.9);
        const ddx = tx - devon.x, ddz = tz - devon.z;
        const dd = Math.hypot(ddx, ddz);
        const defCap = h.defenderStunTimer > 0 ? 1.15 : (h.charging ? 5.6 : 4.55);
        let defSpd = 0;
        if (dd > 0.16) {
          defSpd = Math.min(defCap, dd * 4.2);
          devon.x += (ddx / dd) * defSpd * dt;
          devon.z += (ddz / dd) * defSpd * dt;
        }
        const contestHop = (h.charging && h.meter > 0.52 && dd < 2.5 && h.defenderStunTimer <= 0) ? 0.42 : 0;
        devon.rig.animateBasketball(dt, {
          mode: 'defense',
          speed: defSpd,
          airborne: contestHop > 0.05,
          blocking: contestHop > 0.05,
          stunned: h.defenderStunTimer > 0
        });
        devon.rig.root.setPos(devon.x, 0.22 + contestHop, devon.z).setRot(0, Math.atan2(state.player.pos.x - devon.x, state.player.pos.z - devon.z), 0);
      }
      if (tasha) {
        const tx = c.centerX + (state.player.pos.x > c.centerX ? -4.2 : 4.2);
        const tz = c.northHoop.z - 5.0;
        tasha.x = lerp(tasha.x, tx, dt * 2.4);
        tasha.z = lerp(tasha.z, tz, dt * 2.4);
        tasha.rig.root.setPos(tasha.x, 0.22, tasha.z).setRot(0, Math.atan2(state.player.pos.x - tasha.x, state.player.pos.z - tasha.z), 0);
        tasha.rig.animate(dt, 1.4, false, false, false);
      }
    } else if (h.possession === 'npc' && devon) {
      document.getElementById('hoopsZoneBadge').textContent = 'DEFENSE';
      document.getElementById('hoopsZoneBadge').className = 'hoops-zone-badge';
      const defDist = Math.hypot(state.player.pos.x - devon.x, state.player.pos.z - devon.z);
      const playerContestPct = Math.round(clamp((1 - defDist / 3.4) * 100, 0, 96));
      const covEl = document.getElementById('hoopsCoverageBadge');
      covEl.textContent = h.blockJumpTimer > 0 && defDist < 2.5 ? 'BLOCK CONTEST!' : `${playerContestPct}% D`;
      covEl.className = `hoops-coverage-badge ${playerContestPct >= 45 ? '' : 'is-contested'}`;
      document.getElementById('shotMeterLabel').textContent = 'DEFENSE · PRESS SPACE TO BLOCK OR E TO STEAL';

      // Devon weaves smoothly toward the South Hoop (z = 1354.6) with authentic dribbling stroke!
      const tgtX = c.southHoop.x + Math.sin(now * 0.0022) * 3.9;
      const tgtZ = c.southHoop.z + 4.4;
      const ddx = tgtX - devon.x, ddz = tgtZ - devon.z;
      const dd = Math.hypot(ddx, ddz);
      let devonSpd = 0;
      if (dd > 0.35) {
        devonSpd = 4.35;
        devon.x += (ddx / dd) * devonSpd * dt;
        devon.z += (ddz / dd) * devonSpd * dt;
      }
      h.bounceTimer += dt * 7.8;
      devon.rig.animateBasketball(dt, {
        mode: h.npcShotTimer < 0.35 ? 'shoot' : 'dribble',
        speed: devonSpd,
        hand: 1,
        bouncePhase: h.bounceTimer,
        meter: h.npcShotTimer < 0.35 ? clamp((0.35 - h.npcShotTimer) / 0.35, 0, 1) : 0
      });
      devon.rig.root.setPos(devon.x, 0.22 + h.npcJumpY, devon.z).setRot(0, Math.atan2(c.southHoop.x - devon.x, c.southHoop.z - devon.z), 0);
      h.ballPos.x = devon.x + 0.38;
      h.ballPos.y = 0.24 + Math.abs(Math.sin(h.bounceTimer)) * 0.82;
      h.ballPos.z = devon.z - 0.34;

      h.npcShotTimer -= dt;
      if (h.npcShotTimer <= 0) {
        h.npcShotTimer = 2.8;
        h.npcJumpY = 0.52;
        h.npcFollowTimer = 0.55;
        const closeBlock = h.blockJumpTimer > 0 && defDist < 2.55;
        if (closeBlock && Math.random() < 0.72) {
          // Swatted into a live rebound!
          audio.playPunch(true);
          audio.playBallBounce(1.2);
          h.takeover = Math.min(100, h.takeover + 25);
          h.possession = 'rebound';
          h.reboundPickupDelay = 0.32;
          h.ballPos = { x: devon.x, y: 2.25, z: devon.z };
          h.ballVel = {
            x: (Math.random() - 0.5) * 4.5,
            y: 3.4,
            z: 4.5
          };
          showHoopsFeedback('BLOCKED!', 'REJECTED AT THE APEX — GRAB THE LOOSE BALL!', 'is-green');
          document.getElementById('hoopsCallout').textContent = 'SWATTED!! CHASE DOWN THE LOOSE BALL!';
        } else {
          const arcMetric = Math.hypot((devon.x - c.southHoop.x) / 6.05, (devon.z - c.southHoop.z) / 9.15);
          const pts = arcMetric >= 1.0 ? 3 : 2;
          const contestFactor = (h.blockJumpTimer > 0 && defDist < 3.0) ? 0.20 : (defDist < 2.1 ? 0.34 : 0.66);
          const willMake = Math.random() < contestFactor;
          const distToSouth = Math.hypot(devon.x - c.southHoop.x, devon.z - c.southHoop.z);
          h.possession = 'flight';
          h.shooter = 'npc';
          h.pendingPts = pts;
          h.willMake = willMake;
          h.wasGreen = false;
          h.flightTime = 0;
          h.flightDur = clamp(0.58 + distToSouth * 0.045, 0.62, 1.08);
          h.arcHeight = clamp(1.5 + distToSouth * 0.18, 1.6, 3.3);
          h.flightStart = { x: devon.x, y: 2.15, z: devon.z };
          h.flightTarget = {
            x: c.southHoop.x + (willMake ? 0 : (Math.random() > 0.5 ? 0.36 : -0.36)),
            y: c.southHoop.y + 0.05,
            z: c.southHoop.z + (willMake ? 0 : 0.25)
          };
          document.getElementById('hoopsCallout').textContent = defDist < 2.2
            ? 'DEVON SHOOTS OVER YOUR CONTEST!'
            : 'DEVON PULLS UP FOR THE JUMPER!';
        }
      }
    } else if (h.possession === 'flight') {
      // True Parabolic Ballistic Arc with Smooth Backspin!
      h.flightTime += dt;
      const t = clamp(h.flightTime / h.flightDur, 0, 1);
      const parabola = 4 * t * (1 - t) * h.arcHeight;
      h.ballPos.x = lerp(h.flightStart.x, h.flightTarget.x, t);
      h.ballPos.y = lerp(h.flightStart.y, h.flightTarget.y, t) + parabola;
      h.ballPos.z = lerp(h.flightStart.z, h.flightTarget.z, t);
      c.ballMesh.rotation.x -= dt * 11.5;

      if (t >= 1) {
        if (h.willMake) {
          // Ball drops cleanly through the orange rim and white nylon net!
          audio.playBasketScore(true);
          h.possession = 'swish';
          h.flightTime = 0;
          h.ballVel = { x: 0, y: -3.2, z: 0 };
          if (h.shooter === 'player') {
            h.playerScore += h.pendingPts;
            h.streak += 1;
            h.takeover = Math.min(100, h.takeover + (h.wasGreen ? 38 : 26));
            document.getElementById('hoopsPlayerScore').textContent = String(h.playerScore);
            document.getElementById('hoopsCallout').textContent = h.wasGreen
              ? `SPLASH!! +${h.pendingPts} PTS (${h.streak} IN A ROW!)`
              : `BUCKET! +${h.pendingPts} PTS — CHECK BALL!`;
          } else {
            h.npcScore += h.pendingPts;
            h.streak = 0;
            h.takeover = Math.max(0, h.takeover - 25);
            document.getElementById('hoopsNpcScore').textContent = String(h.npcScore);
            document.getElementById('hoopsCallout').textContent = `DEVON DRAINS +${h.pendingPts} — YOUR BALL NEXT!`;
          }
        } else {
          // Clank off the rim -> Live physics rebound battle!
          audio.playBasketScore(false);
          if (h.shooter === 'player') {
            h.streak = 0;
            h.takeover = Math.max(0, h.takeover - 15);
          }
          h.possession = 'rebound';
          h.reboundPickupDelay = 0.36;
          const outDirZ = h.shooter === 'player' ? -1 : 1;
          h.ballVel = {
            x: (Math.random() - 0.5) * 4.4,
            y: 3.1 + Math.random() * 1.3,
            z: outDirZ * (2.6 + Math.random() * 2.2)
          };
          document.getElementById('hoopsCallout').textContent = 'OFF THE IRON — CRASH THE GLASS FOR THE REBOUND!';
        }
      }
    } else if (h.possession === 'swish') {
      // Smooth Drop Through Net -> Asphalt Bounce -> Check Ball / Win!
      h.flightTime += dt;
      h.ballVel.y -= 13.5 * dt;
      h.ballPos.y += h.ballVel.y * dt;
      if (h.ballPos.y <= 0.36) {
        h.ballPos.y = 0.36;
        if (Math.abs(h.ballVel.y) > 1.2) {
          h.ballVel.y = -h.ballVel.y * 0.45;
          audio.playBallBounce(0.8);
        } else {
          h.ballVel.y = 0;
        }
      }
      if (h.flightTime >= 0.92) {
        if (h.playerScore >= 7) {
          announcePA(`GAME OVER — YOU WON NOWHERE PARK 2K PICKUP ${h.playerScore}-${h.npcScore}! (+450 CR)`);
          quests.onWinPickupBasketball();
          updateQuestTrackerUI();
          endPickupBasketball(true);
        } else if (h.npcScore >= 7) {
          announcePA(`LOCALS TAKE IT ${h.npcScore}-${h.playerScore}! Step back on court anytime for a rematch.`);
          endPickupBasketball(true);
        } else {
          resetHoopsCheckBall(h.shooter === 'player' ? 'npc' : 'player');
        }
      }
    } else if (h.possession === 'rebound') {
      // Live Physics Loose-Ball Rebound! Both You and Devon Crash the Boards!
      h.reboundPickupDelay = Math.max(0, h.reboundPickupDelay - dt);
      h.ballVel.y -= 14.5 * dt;
      h.ballPos.x = clamp(h.ballPos.x + h.ballVel.x * dt, c.minX + 0.6, c.maxX - 0.6);
      h.ballPos.z = clamp(h.ballPos.z + h.ballVel.z * dt, c.minZ + 0.6, c.maxZ - 0.6);
      h.ballPos.y += h.ballVel.y * dt;
      c.ballMesh.rotation.x += dt * 7;

      if (h.ballPos.y <= 0.36) {
        h.ballPos.y = 0.36;
        if (Math.abs(h.ballVel.y) > 1.0) {
          h.ballVel.y = -h.ballVel.y * 0.56;
          h.ballVel.x *= 0.82;
          h.ballVel.z *= 0.82;
          audio.playBallBounce(0.9);
        } else {
          h.ballVel.y = 0;
          h.ballVel.x *= 0.92;
          h.ballVel.z *= 0.92;
        }
      }

      // Devon hustles toward the live rebound too
      if (devon) {
        const rdx = h.ballPos.x - devon.x, rdz = h.ballPos.z - devon.z;
        const rd = Math.hypot(rdx, rdz);
        if (rd > 0.25) {
          const sp = 4.5;
          devon.x += (rdx / rd) * sp * dt;
          devon.z += (rdz / rd) * sp * dt;
          devon.rig.animate(dt, sp, true, false, false);
          devon.rig.root.setPos(devon.x, 0.22, devon.z).setRot(0, Math.atan2(rdx, rdz), 0);
        }
      }

      if (h.reboundPickupDelay <= 0 && h.ballPos.y < 1.85) {
        const pDist = Math.hypot(state.player.pos.x - h.ballPos.x, state.player.pos.z - h.ballPos.z);
        const dDist = devon ? Math.hypot(devon.x - h.ballPos.x, devon.z - h.ballPos.z) : 99;
        if (pDist < 1.45 && pDist <= dDist) {
          h.possession = 'player';
          h.shotClock = 24;
          audio.playBallBounce(1.1);
          showHoopsFeedback('REBOUND!', h.shooter === 'player' ? 'OFFENSIVE BOARD — PUT IT BACK!' : 'DEFENSIVE BOARD — PUSH NORTH!', 'is-green');
          document.getElementById('hoopsCallout').textContent = 'YOU SECURED THE BOARD! HOLD SPACE TO SHOOT!';
        } else if (dDist < 1.35) {
          h.possession = 'npc';
          h.shotClock = 24;
          h.npcShotTimer = 2.4;
          audio.playBallBounce(1.0);
          document.getElementById('hoopsCallout').textContent = 'DEVON GRABS THE REBOUND — SPACE TO BLOCK / E TO STEAL!';
        }
      }
    }

    c.ballMesh.setPos(h.ballPos.x, h.ballPos.y, h.ballPos.z);
  }

  world.updateEnvironment(dt, focusZ, train.z, renderer.env);
  // Detect any live car-to-car fender-bender near the player: play crash crunch + horn & announce the info-exchange scene!
  for (const car of world.trafficCars) {
    if (car.accidentJustStarted) {
      const partner = car.accidentPartner;
      const nearPlayer = !state.activeInterior && Math.hypot(state.player.pos.x - car.x, state.player.pos.z - car.z) < 90;
      const ridingInvolved = state.carRide.active && (state.carRide.car === car || state.carRide.car === partner);
      if (ridingInvolved) {
        exitCarRide(false);
      }
      if (nearPlayer || ridingInvolved) {
        audio.playMetalClank();
        audio.playHorn();
        announcePA(`Fender-bender on ${car.city} Avenue! ${car.driver.name} & ${partner?.driver?.name || 'another driver'} are stepping out to exchange insurance info.`);
      }
    }
  }
  // If the car you're riding in reached the end of the avenue and halted, let you step out cleanly while the driver turns around!
  if (state.carRide.active && state.carRide.car && state.carRide.car.justHaltedAtEnd) {
    exitCarRide(true);
  }
  if (state.activeInterior) {
    // Strictly seal interior sky & fog so outdoor sky/void can NEVER bleed into any building!
    renderer.env.fogDensity = 0.0004;
    renderer.env.skyTop = [0.06, 0.07, 0.10];
    renderer.env.skyMid = [0.06, 0.07, 0.10];
    renderer.env.skyHor = [0.07, 0.08, 0.11];
    renderer.env.fogColor = [0.06, 0.07, 0.10];
    const room = world.interiors[state.activeInterior.interiorId];
    if (room && room.bounds && !state.elevatorRide.active) {
      const ev = room.elevator;
      const inCab = Boolean(ev && state.player.pos.x < room.bounds.minX - 0.05);
      if (inCab) {
        state.player.pos.x = clamp(state.player.pos.x, ev.cabBounds.minX, ev.cabBounds.maxX);
        state.player.pos.z = clamp(state.player.pos.z, ev.cabBounds.minZ, ev.cabBounds.maxZ);
      } else {
        state.player.pos.x = clamp(state.player.pos.x, room.bounds.minX, room.bounds.maxX);
        state.player.pos.z = clamp(state.player.pos.z, room.bounds.minZ, room.bounds.maxZ);
      }
    }
  }
  quests.update(state.player.pos, nearestSt, train, Boolean(state.activeInterior));
  updateQuestTrackerUI();

  if (document.getElementById('mapDialog').open) drawSystemMapCanvas();

  // Automatic Perspective: 1st-Person ONLY when driving the train, riding inside a city car, or sitting on the train!
  // Smoothly returns to 3rd-Person everywhere else!
  const desiredCamMode = (train.manualDrive || state.carRide.active || state.player.seated) ? 'first' : 'third';
  if (state.cameraMode !== desiredCamMode) {
    setCameraMode(desiredCamMode, true);
  }

  // Camera Perspective Calculation (Auto 1st-Person for driving/car/seated, smooth 3rd-Person everywhere else!)
  const pPos = state.player.pos;
  const targetH = state.player.seated ? 1.12 : 1.48;
  let camTarget = { x: pPos.x, y: pPos.y + targetH, z: pPos.z };

  if (state.carRide.active && state.carRide.car) {
    const car = state.carRide.car;
    const isInteriorView = state.cameraMode === 'first';
    // Lock carCabinRig & player position AFTER updateEnvironment() so cabin and camera share the EXACT same car.z (ZERO jitter or lag!)
    state.player.pos.x = car.x - car.dir * 0.44;
    state.player.pos.y = 0.25;
    state.player.pos.z = car.z - car.dir * 0.06;
    world.carCabinRig.setPos(car.x, 0, car.z);
    world.carCabinRig.rotation.y = car.dir > 0 ? 0 : Math.PI;
    world.carCabinRig.visible = isInteriorView;
    car.node.visible = !isInteriorView;

    if (isInteriorView) {
      // Rock-solid, completely smooth, un-moving Inside-the-Car Passenger Seat Cockpit View!
      const eyeX = car.x - car.dir * 0.44;
      const eyeY = 1.24;
      const eyeZ = car.z - car.dir * 0.06;
      const safePitch = clamp(state.cam.pitch, -0.42, 0.34);
      state.cam.eye = { x: eyeX, y: eyeY, z: eyeZ };
      camTarget = {
        x: eyeX + Math.sin(state.cam.yaw) * Math.cos(safePitch) * 14,
        y: eyeY - Math.sin(safePitch) * 14,
        z: eyeZ + Math.cos(state.cam.yaw) * Math.cos(safePitch) * 14
      };
    } else {
      // Rock-solid 3rd-Person Chase Camera locked cleanly behind the City Car (zero rubber-banding!)
      const dist = 6.2;
      state.cam.eye = {
        x: car.x - Math.sin(state.cam.yaw) * Math.cos(state.cam.pitch) * dist,
        y: clamp(2.1 + Math.sin(state.cam.pitch) * dist, 1.1, 8.0),
        z: car.z - Math.cos(state.cam.yaw) * Math.cos(state.cam.pitch) * dist
      };
      camTarget = { x: car.x, y: 1.2, z: car.z };
    }
  } else if (world.carCabinRig) {
    world.carCabinRig.visible = false;
  }

  if (state.carRide.active && state.carRide.car) {
    // Camera already computed cleanly above!
  } else if (train.manualDrive && state.cameraMode === 'first') {
    // 1st-Person Operator Cab Windshield View when driving 2066A
    const sway = Math.abs(train.velocity) > 2 ? Math.sin(now * 0.008) * 0.02 : 0;
    state.cam.eye = { x: sway, y: PLATFORM_Y + 1.56, z: train.z + 11.45 };
    camTarget = {
      x: sway + Math.sin(state.cam.yaw) * 18,
      y: PLATFORM_Y + 1.0 - Math.sin(state.cam.pitch) * 8,
      z: train.z + 11.45 + Math.cos(state.cam.yaw) * 18
    };
  } else if (train.manualDrive && state.cameraMode === 'third') {
    // 3rd-Person Chase Camera orbiting NJ Transit 2066A (auto-tucks cleanly inside any Mountain Tunnel bore!)
    const inTunnelChase = isInAnyTunnel(train.z, 18);
    const dist = inTunnelChase ? 13.5 : Math.max(14, state.cam.dist * 2.4);
    camTarget = { x: 0, y: PLATFORM_Y + 1.7, z: train.z + 2 };
    let tx = -Math.sin(state.cam.yaw) * Math.cos(state.cam.pitch) * dist;
    let ty = Math.max(2.2, PLATFORM_Y + 2.4 + Math.sin(state.cam.pitch) * dist);
    const tz = train.z - Math.cos(state.cam.yaw) * Math.cos(state.cam.pitch) * dist;
    if (isInAnyTunnel(tz, 6)) {
      tx = clamp(tx, -3.4, 3.4);
      ty = clamp(ty, 2.2, 5.25);
    }
    const k = Math.min(1, dt * 8);
    state.cam.eye.x = lerp(state.cam.eye.x, tx, k);
    state.cam.eye.y = lerp(state.cam.eye.y, ty, k);
    state.cam.eye.z = lerp(state.cam.eye.z, tz, k);
    if (isInAnyTunnel(state.cam.eye.z, 4)) {
      state.cam.eye.x = clamp(state.cam.eye.x, -3.4, 3.4);
      state.cam.eye.y = clamp(state.cam.eye.y, 2.2, 5.25);
    }
  } else if (state.cameraMode === 'third') {
    const dist = state.activeInterior ? Math.min(state.cam.dist, 3.3) : (state.player.aboardTrain ? Math.min(state.cam.dist, 2.3) : state.cam.dist);
    const desiredEye = {
      x: pPos.x - Math.sin(state.cam.yaw) * Math.cos(state.cam.pitch) * dist,
      y: clamp(pPos.y + targetH + Math.sin(state.cam.pitch) * dist, 0.5, state.activeInterior ? 4.0 : (state.player.aboardTrain ? 3.1 : 50)),
      z: pPos.z - Math.cos(state.cam.yaw) * Math.cos(state.cam.pitch) * dist
    };
    const resolved = resolveThirdPersonCamera(camTarget, desiredEye);
    const k = Math.min(1, dt * 8.5);
    const lerped = {
      x: lerp(state.cam.eye.x, resolved.x, k),
      y: lerp(state.cam.eye.y, resolved.y, k),
      z: lerp(state.cam.eye.z, resolved.z, k)
    };
    // Re-clamp final lerped eye so fast camera turns can NEVER swing through a wall or show void!
    const safeEye = resolveThirdPersonCamera(camTarget, lerped);
    state.cam.eye.x = safeEye.x;
    state.cam.eye.y = safeEye.y;
    state.cam.eye.z = safeEye.z;
  } else {
    // 1st-Person Eye-Level POV (platforms, city, interiors & seated/standing inside 2066A!)
    const bob = (moveSpeed > 0.1 && state.player.onGround && !state.player.seated) ? Math.sin(state.cam.headBob) * (sprinting ? 0.068 : 0.042) : 0;
    const elevVib = state.elevatorRide.active ? Math.sin(now * 0.045) * 0.012 : 0;
    const eyeY = pPos.y + (state.player.seated ? 1.24 : 1.66) + bob + elevVib;
    state.cam.eye = { x: pPos.x, y: eyeY, z: pPos.z };
    camTarget = {
      x: pPos.x + Math.sin(state.cam.yaw) * Math.cos(state.cam.pitch) * 10,
      y: eyeY - Math.sin(state.cam.pitch) * 10,
      z: pPos.z + Math.cos(state.cam.yaw) * Math.cos(state.cam.pitch) * 10
    };
  }

  // Dynamic Biome Accent + Contextual Button Colors!
  document.documentElement.style.setProperty('--zone-accent', nearestSt.accent);

  // Update Top-Left Plaque & Speedometer (includes all Mountain Tunnels & Northstar City!)
  const inAlpineTunnel = !state.activeInterior && focusZ >= TUNNEL_Z_START && focusZ <= TUNNEL_Z_END;
  const inLoopTunnel = !state.activeInterior && ((focusZ >= NORTH_LOOP_TUNNEL_START && focusZ <= NORTH_LOOP_TUNNEL_END) || (focusZ >= SOUTH_LOOP_TUNNEL_START && focusZ <= SOUTH_LOOP_TUNNEL_END));
  const inMountainTunnel = inAlpineTunnel || inLoopTunnel;
  const inDowntownCity = !state.activeInterior && state.player.pos.x > 11 && state.player.pos.z >= 1320 && state.player.pos.z <= 1890;
  const inNorthstarCity = !state.activeInterior && state.player.pos.x > 11 && state.player.pos.z >= 3060 && state.player.pos.z <= 3960;
  const inCapybaraSanctuary = !state.activeInterior && state.player.pos.x > 11 && state.player.pos.z >= 692 && state.player.pos.z <= 748;
  document.getElementById('stationName').textContent = state.activeInterior
    ? state.activeInterior.name
    : (inCapybaraSanctuary ? 'Capybara Sanctuary' : (inLoopTunnel ? 'Hit Ave Loop Tunnel' : (inAlpineTunnel ? 'Northstar Tunnel' : (inNorthstarCity ? 'Northstar City' : (inDowntownCity ? 'Nowhere City' : nearestSt.name)))));
  document.getElementById('lineTag').textContent = state.activeInterior
    ? 'INDOOR BUILDING INTERIOR'
    : (inCapybaraSanctuary ? 'PETTING ZOO & YUZU HOT SPRING · DREAM ALLEY' : (inLoopTunnel ? 'NORTHERN LOOP BORE · TO HIT AVENUE' : (inAlpineTunnel ? '360M ALPINE BORE · TO NORTHSTAR CITY' : (inNorthstarCity ? 'STARLIGHT AVE · NORTHSTAR CITY' : (inDowntownCity ? 'NOWHERE BLVD · DOWNTOWN' : nearestSt.subtitle.toUpperCase())))));
  document.getElementById('weatherTag').textContent = state.activeInterior ? 'INDOORS' : (inMountainTunnel ? 'TUNNEL' : nearestSt.weatherLabel);
  document.getElementById('plaqueStripe').style.backgroundColor = inMountainTunnel ? '#ffcf7a' : nearestSt.accent;

  // Hide bottom-right Train Telemetry & Controls completely while inside Nowhere County Jail!
  const telemetryEl = document.getElementById('trainTelemetry');
  if (telemetryEl) telemetryEl.hidden = isInCountyJail();

  const mph = Math.abs(train.getSpeedMph());
  document.getElementById('speedoVal').textContent = String(Math.round(mph));
  document.getElementById('speedoBarFill').style.width = `${Math.min(100, (mph / 110) * 100)}%`;

  const doorBadge = document.getElementById('doorBadge');
  doorBadge.textContent = train.doorsOpen ? 'DOORS OPEN' : 'DOORS SHUT';
  doorBadge.classList.toggle('is-open', train.doorsOpen);

  // Contextual Cab Buttons: Drive / Sit / Doors / Depart ONLY appear while inside Train 2066A!
  // When outside the train, the ONLY button shown is Call Train 2066A (G)!
  const inTrainNow = Boolean(!state.activeInterior && (state.player.aboardTrain || train.manualDrive));
  const driveBtn = document.getElementById('driveToggleBtn');
  const doorsBtn = document.getElementById('doorsToggleBtn');
  const sitBtn = document.getElementById('sitToggleBtn');
  const departBtn = document.getElementById('departNextBtn');

  driveBtn.hidden = !inTrainNow;
  doorsBtn.hidden = !inTrainNow;

  const movingFast = Math.abs(train.velocity) > 1.2;
  if (inTrainNow) {
    doorsBtn.classList.toggle('is-doors-open', train.doorsOpen);
    doorsBtn.classList.toggle('is-doors-locked', !train.doorsOpen && movingFast);
    doorsBtn.classList.toggle('is-doors-closed', !train.doorsOpen && !movingFast);
    doorsBtn.textContent = train.doorsOpen ? 'Close Doors (O)' : (movingFast ? 'Doors Locked' : 'Open Doors (O)');
  }

  const canSitNow = inTrainNow && !train.manualDrive;
  sitBtn.hidden = !canSitNow;
  if (canSitNow) {
    sitBtn.classList.toggle('is-seated', state.player.seated);
    sitBtn.textContent = state.player.seated ? 'Stand Up (C)' : 'Sit Down (C)';
  }

  if (inTrainNow) {
    departBtn.textContent = train.autoTargetStation ? 'En Route (G)' : 'Depart Next (G)';
    departBtn.classList.remove('is-call');
    departBtn.classList.toggle('is-transit', Boolean(train.autoTargetStation));
  } else {
    const trainAtPlatform = Math.abs(train.z - nearestSt.z) < 22 && Math.abs(train.velocity) < 0.8;
    const callingHere = Boolean(train.autoTargetStation && train.autoTargetStation.id === nearestSt.id);
    departBtn.textContent = callingHere
      ? 'Calling 2066A...'
      : (trainAtPlatform ? 'Call 2066A · Here (G)' : 'Call Train 2066A (G)');
    departBtn.classList.add('is-call');
    departBtn.classList.toggle('is-transit', callingHere);
  }

  const ledEta = document.getElementById('ledEta');
  const ledDot = document.getElementById('ledDot');
  if (train.autoTargetStation) {
    document.getElementById('ledTrainName').textContent = `2066A → ${train.autoTargetStation.name.toUpperCase()}`;
    ledEta.textContent = `${Math.round(mph)} MPH`;
    ledDot.classList.remove('is-boarding');
  } else if (train.manualDrive) {
    document.getElementById('ledTrainName').textContent = '2066A · MANUAL CAB';
    ledEta.textContent = `${Math.round(mph)} MPH`;
    ledDot.classList.remove('is-boarding');
  } else {
    document.getElementById('ledTrainName').textContent = `2066A · ${nearestSt.short}`;
    ledEta.textContent = train.doorsOpen ? 'BOARDING' : 'READY';
    ledDot.classList.toggle('is-boarding', train.doorsOpen);
  }

  // Dynamic Music Crossfade: Gray Room (Jail Escape) / Jersey Club (Basketball) / Back At U (Northstar City) / Main World Loop!
  const inJailEscape = Boolean(state.activeInterior && state.activeInterior.interiorId === 'jail' && state.jail.imprisoned);
  const inNorthstarRegion = focusZ >= TUNNEL_Z_END - 12 && focusZ <= NORTH_LOOP_TUNNEL_END;
  const targetTrack = inJailEscape
    ? 'jail'
    : (state.hoops.active ? 'hoops' : (inNorthstarRegion ? 'northstar' : 'main'));
  audio.setMusicTrack(targetTrack);
  const trackTag = document.getElementById('mixerTrackTag');
  if (trackTag) {
    trackTag.textContent = targetTrack === 'jail'
      ? 'GRAY ROOM · JAIL'
      : (targetTrack === 'hoops'
        ? 'JERSEY CLUB · COURT'
        : (targetTrack === 'northstar' ? 'BACK AT U · NORTHSTAR' : 'MAIN LOOP'));
    trackTag.classList.toggle('is-jail', targetTrack === 'jail');
    trackTag.classList.toggle('is-hoops', targetTrack === 'hoops');
    trackTag.classList.toggle('is-northstar', targetTrack === 'northstar');
  }

  audio.updateContinuous(
    dt,
    train.getSpeedMph(),
    Math.abs(focusZ - train.z),
    nearestSt.id,
    Boolean(state.activeInterior) || state.player.aboardTrain || train.manualDrive
  );

  // Smooth dynamic FOV kick while sprinting OR cruising at high rail speeds!
  const trainSpeedFov = train.manualDrive ? clamp((mph / 110) * 11, 0, 11) : 0;
  const carCockpitFov = (state.carRide.active && state.cameraMode === 'first') ? 73.0 : null;
  const targetFov = carCockpitFov !== null
    ? carCockpitFov
    : (train.manualDrive ? (62 + trainSpeedFov) : (sprinting ? 68.5 : (state.player.seated ? 58.0 : 62.0)));
  state.sprintFov = lerp(state.sprintFov, targetFov, Math.min(1, dt * 8));

  if (state.started && !state.dead && now - lastAutoSaveAt > 20000) {
    saveGameProgress(false);
  }

  detectInteractables();
  syncTouchControlsUI();
  drawRadar();
  renderer.render(root, state.cam.eye, camTarget, state.sprintFov);
}

/* ============================================================================
   INPUT & UI EVENT WIRING
   ============================================================================ */
function dispatchOrCallTrain() {
  if (isInCountyJail()) {
    announcePA('You cannot call Train 2066A while inside Nowhere County Jail.');
    return;
  }
  const inTrainNow = Boolean(!state.activeInterior && (state.player.aboardTrain || train.manualDrive));
  if (inTrainNow) {
    const next = train.departNextStation(audio);
    updateDriveButtonUI();
    announcePA(`Nowhere Transportation 2066A departing for ${next.name}.`);
    return;
  }
  // Outside the train: ALWAYS call Train 2066A to your nearest station!
  const nearest = getNearestStation(state.activeInterior ? state.activeInterior.returnZ : state.player.pos.z);
  if (Math.abs(train.z - nearest.z) < 22 && Math.abs(train.velocity) < 0.8) {
    if (!train.doorsOpen) train.setDoors(true, audio);
    announcePA(`Nowhere Transportation 2066A is already waiting at ${nearest.name} platform — doors open for boarding!`);
  } else {
    train.dispatchToStation(nearest.id, audio);
    updateDriveButtonUI();
    announcePA(`Called Nowhere Transportation 2066A express to ${nearest.name}.`);
  }
}

window.addEventListener('resize', () => renderer.resize(window.innerWidth, window.innerHeight));
window.addEventListener('blur', clearHeldKeys);
document.addEventListener('visibilitychange', () => { if (document.hidden) clearHeldKeys(); });

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') {
    e.preventDefault();
    if (state.started && !state.dead) saveGameProgress(true);
    return;
  }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  state.keys[e.code] = true;
  if (!state.started) return;
  if (state.dead) {
    if (e.code === 'KeyR' || e.code === 'Enter') respawnPlayer(false);
    return;
  }

  if (e.code === 'Escape' && state.activityOpen) { closeAllActivities(); return; }
  if (e.code === 'Escape' && state.elevatorOpen) { closeElevatorPanel(); return; }
  if (state.liveAct.active && handleLiveActKeyDown(e.code, e.repeat)) {
    if (e.code === 'Space') e.preventDefault();
    return;
  }
  if (e.code === 'Escape' && state.hoops.active) { endPickupBasketball(); return; }
  if (e.code === 'Escape' && state.dialogueOpen) { closeDialogue(); return; }
  if (state.activityOpen === 'arcade') {
    if (e.code === 'Space' && !e.repeat) hitArcadeReflex();
    return;
  }
  if (state.activityOpen === 'beatpad') {
    const m = /^Digit([1-8])$/.exec(e.code);
    if (m) triggerBeatPad(parseInt(m[1], 10) - 1);
    return;
  }
  if (state.activityOpen) return;
  if (state.dialogueOpen) {
    if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') {
      if (finishDialogueTyping()) return;
      if (state.dialoguePrimaryAction) state.dialoguePrimaryAction();
      else closeDialogue();
    }
    return;
  }

  // Riding inside a City Car: E to exit onto sidewalk, T to chat with the driver!
  if (state.carRide.active) {
    if (e.code === 'KeyE') { exitCarRide(false); return; }
    if (e.code === 'KeyT') { chatWithCarDriver(state.carRide.car, true); return; }
    return;
  }

  // Driving the Harbor Sailboat: Arrow Keys/WASD steer, SPACE horn, E or ESC docks at Pier or Treasure Island!
  if (state.boatRide.active) {
    if (e.code === 'Space') {
      e.preventDefault();
      audio.playFoghorn();
      return;
    }
    if (e.code === 'KeyE' || e.code === 'Escape') {
      const br = state.boatRide;
      // Auto-breach Harbor Bay Humpback Whale if sailing near deep bay waters (152, 1048)
    if (!state.foundEggs.has('egg-bay-whale') && Math.hypot(br.x - 152, br.z - 1048) < 22) {
      triggerEasterEggDiscovery('egg-bay-whale');
    }

    const nearPier = br.x <= 40.5 && br.z >= 1063 && br.z <= 1098;
      const nearIsl = world.harborIslands?.find((isl) => Math.hypot(br.x - isl.cx, br.z - isl.cz) <= isl.radius + 11.5);
      if (nearIsl && e.code === 'KeyE') {
        br.active = false;
        br.speed = 0;
        br.x = nearIsl.boatPark.x; br.z = nearIsl.boatPark.z; br.yaw = nearIsl.boatPark.yaw;
        const hud = document.getElementById('liveActivityHud');
        if (hud) hud.hidden = true;
        state.player.pos.x = nearIsl.dockSpawn.x; state.player.pos.y = nearIsl.dockSpawn.y; state.player.pos.z = nearIsl.dockSpawn.z;
        state.player.yaw = nearIsl.dockSpawn.yaw;
        audio.playWaterSplash();
        announcePA(`Docked at ${nearIsl.name}!`);
      } else if (nearPier || e.code === 'Escape') {
        br.active = false;
        br.speed = 0;
        br.x = 33.4; br.z = 1080; br.yaw = 0;
        const hud = document.getElementById('liveActivityHud');
        if (hud) hud.hidden = true;
        state.player.pos.x = 28.5; state.player.pos.y = 0.42; state.player.pos.z = 1080;
        state.player.yaw = -Math.PI * 0.5;
        audio.playWaterSplash();
        announcePA('Docked back at Harbor Pier.');
      } else {
        announcePA('Steer close to Harbor Pier or any of the 5 Harbor Bay Islands and press E to dock (or ESC for pier).');
      }
      return;
    }
    return;
  }

  // Live 2K26 Pickup Basketball Controls (ONLY Space shoots/blocks, C Crossover, E Steal!)
  if (state.liveAct.active) {
    if (!frozen) moveSpeed = updateLiveActivity(dt);
  } else if (state.hoops.active) {
    if (e.code === 'Space' && !e.repeat) {
      if (state.hoops.possession === 'player' && !state.hoops.charging) {
        startBasketballShot();
      } else if (state.hoops.possession === 'npc') {
        tryBlockJump();
      }
      return;
    }
    if (e.code === 'KeyC' && state.hoops.possession === 'player') {
      triggerCrossoverMove();
      return;
    }
    if (e.code === 'KeyE' && state.hoops.possession === 'npc') {
      tryStealBasketball();
      return;
    }
  }

  if (e.code === 'KeyJ') {
    throwPlayerPunch();
    return;
  }
  if ((e.code === 'KeyK' || e.code === 'Space') && state.encounter.mode === 'fight') {
    state.encounter.blockTimer = 0.45;
    return;
  }

  if (e.code === 'KeyE') {
    if (state.activeAction) state.activeAction.action();
  } else if (e.code === 'KeyC') {
    toggleSeatInTrain();
  } else if (e.code === 'KeyU') {
    const dlg = document.getElementById('wardrobeDialog');
    if (dlg.open && state.lockerTab === 'wardrobe') dlg.close();
    else openWardrobe('wardrobe');
  } else if (e.code === 'KeyB') {
    const dlg = document.getElementById('wardrobeDialog');
    if (dlg.open && state.lockerTab === 'shop') dlg.close();
    else openWardrobe('shop');
  } else if (e.code === 'KeyT' && !state.carRide.active) {
    if (state.encounter.mode === 'fight' && state.encounter.isThug) {
      announcePA('Cannot teleport during a Thug Ambush — fight to survive!');
      return;
    }
    const dlg = document.getElementById('teleportDialog');
    if (dlg.open) dlg.close();
    else openTeleportDialog();
  } else if (e.code === 'KeyF') {
    toggleManualDrive();
  } else if (e.code === 'KeyG') {
    dispatchOrCallTrain();
  } else if (e.code === 'KeyO') {
    if (isInCountyJail()) {
      announcePA('Train door controls are unavailable inside Nowhere County Jail.');
      return;
    }
    if (state.activeInterior || (!state.player.aboardTrain && !train.manualDrive)) {
      announcePA('Step aboard Nowhere Transportation 2066A to operate the sliding doors.');
      return;
    }
    const ok = train.setDoors(!train.doorsOpen, audio);
    if (!ok) announcePA('Bring Train 2066A to a stop before opening doors.');
  } else if (e.code === 'KeyL') {
    if (isInCountyJail() || state.activeInterior || (!state.player.aboardTrain && !train.manualDrive)) return;
    train.toggleHeadlights();
    announcePA(`Train 2066A headlights ${train.headlightsOn ? 'ON' : 'OFF'}.`);
  } else if (e.code === 'Space' && train.manualDrive) {
    audio.playHorn();
  } else if (e.code === 'KeyM') {
    const dlg = document.getElementById('mapDialog');
    if (dlg.open) dlg.close();
    else openSystemMap();
  } else if (e.code === 'KeyQ') {
    const dlg = document.getElementById('questDialog');
    if (dlg.open) dlg.close();
    else openQuestJournal();
  } else if (e.code === 'KeyH') {
    togglePhotoMode();
  } else if (e.code === 'Digit1') {
    selectCharacter('noah');
  } else if (e.code === 'Digit2') {
    selectCharacter('maya');
  } else if (e.code === 'Digit3') {
    selectCharacter('kai');
  } else if (e.code === 'Digit4') {
    selectCharacter('zara');
  } else if (e.code === 'Digit5') {
    selectCharacter('devon');
  } else if (e.code === 'Digit6') {
    selectCharacter('astrid');
  }
});

window.addEventListener('keyup', (e) => {
  state.keys[e.code] = false;
  if (state.liveAct.active) {
    handleLiveActKeyUp(e.code);
  }
  if (e.code === 'Space' && state.hoops.active && state.hoops.charging) {
    releaseBasketballShot();
  }
});

let pointerDownAt = 0;
let pointerMoved = 0;
mountEl.addEventListener('pointerdown', (e) => {
  if (!state.started) return;
  if (state.touchJoy.active && e.pointerId === state.touchJoy.pointerId) return;
  if (state.drag.active && state.drag.pointerId !== e.pointerId) return;
  state.drag.active = true;
  state.drag.pointerId = e.pointerId;
  state.drag.x = e.clientX;
  state.drag.y = e.clientY;
  pointerDownAt = performance.now();
  pointerMoved = 0;
});

window.addEventListener('pointermove', (e) => {
  if (!state.drag.active || e.pointerId !== state.drag.pointerId) return;
  const dx = e.clientX - state.drag.x;
  const dy = e.clientY - state.drag.y;
  pointerMoved += Math.abs(dx) + Math.abs(dy);
  state.drag.x = e.clientX;
  state.drag.y = e.clientY;
  state.cam.yaw -= dx * 0.0055;
  const pitchMin = state.cameraMode === 'third' ? -0.18 : -0.75;
  const pitchMax = state.cameraMode === 'third' ? 1.05 : 0.75;
  state.cam.pitch = clamp(state.cam.pitch + dy * 0.0045, pitchMin, pitchMax);
});

const endCameraDrag = (e) => {
  if (!state.drag.active || e.pointerId !== state.drag.pointerId) return;
  state.drag.active = false;
  state.drag.pointerId = null;
  const quickClick = pointerMoved < 8 && (performance.now() - pointerDownAt) < 280;
  if (quickClick) {
    if (state.hoops.active) return; // Spacebar-only shooting & E to steal; mouse never interferes!
    if (state.encounter.mode === 'fight' || state.encounter.mode === 'chase' || (state.activeInterior && state.activeInterior.interiorId === 'jail')) {
      throwPlayerPunch();
    }
  }
};
window.addEventListener('pointerup', endCameraDrag);
window.addEventListener('pointercancel', endCameraDrag);

/* ============================================================================
   MOBILE & IPAD MULTI-TOUCH CONTROLS (VIRTUAL JOYSTICK + CONTEXT ACTION PAD)
   ============================================================================ */
function enableTouchMode() {
  document.body.classList.add('is-touch');
}
if ('ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0 || window.matchMedia?.('(pointer: coarse)')?.matches) {
  enableTouchMode();
}
window.addEventListener('touchstart', enableTouchMode, { once: true, passive: true });

function syncTouchControlsUI() {
  const tc = document.getElementById('touchControls');
  if (!tc) return;
  const hideAll = !state.started || state.dead || state.hudHidden || state.dialogueOpen;
  tc.style.visibility = hideAll ? 'hidden' : 'visible';
  if (hideAll) return;

  const useBtn = document.getElementById('touchInteractBtn');
  const jumpBtn = document.getElementById('touchJumpBtn');
  const punchBtn = document.getElementById('touchPunchBtn');
  const blockBtn = document.getElementById('touchBlockBtn');
  const ctxBtn = document.getElementById('touchContextBtn');
  const exitBtn = document.getElementById('touchExitBtn');

  const inFight = state.encounter.mode === 'fight' || state.encounter.mode === 'chase' || (state.activeInterior && state.activeInterior.interiorId === 'jail');
  if (punchBtn) punchBtn.hidden = !inFight;
  if (blockBtn) blockBtn.hidden = state.encounter.mode !== 'fight';

  if (exitBtn) {
    const canExit = state.liveAct.active || state.carRide.active || state.boatRide.active || train.manualDrive;
    exitBtn.hidden = !canExit;
    exitBtn.textContent = state.boatRide.active ? 'DOCK' : (train.manualDrive ? 'CAB' : 'EXIT');
  }

  if (ctxBtn) {
    if (state.hoops.active && state.hoops.possession === 'player') {
      ctxBtn.hidden = false;
      ctxBtn.textContent = 'CROSS';
    } else if (state.player.aboardTrain && !train.manualDrive) {
      ctxBtn.hidden = false;
      ctxBtn.textContent = state.player.seated ? 'STAND' : 'SIT';
    } else {
      ctxBtn.hidden = true;
    }
  }

  if (useBtn) {
    const ready = Boolean(state.activeAction) || state.boatRide.active || state.carRide.active || (state.hoops.active && state.hoops.possession === 'npc');
    useBtn.classList.toggle('is-ready', ready);
    useBtn.textContent = state.boatRide.active ? 'DOCK'
      : (state.carRide.active ? 'EXIT'
        : (state.hoops.active && state.hoops.possession === 'npc' ? 'STEAL' : 'USE'));
  }

  if (jumpBtn) {
    jumpBtn.textContent = state.hoops.active
      ? (state.hoops.possession === 'player' ? 'SHOOT' : 'BLOCK')
      : (state.liveAct.active ? 'ACT' : ((state.boatRide.active || train.manualDrive) ? 'HORN' : 'JUMP'));
  }
}

(() => {
  const joyBase = document.getElementById('touchJoyBase');
  const joyKnob = document.getElementById('touchJoyKnob');
  const sprintBtn = document.getElementById('touchSprintBtn');
  const jumpBtn = document.getElementById('touchJumpBtn');
  const useBtn = document.getElementById('touchInteractBtn');
  const punchBtn = document.getElementById('touchPunchBtn');
  const blockBtn = document.getElementById('touchBlockBtn');
  const ctxBtn = document.getElementById('touchContextBtn');
  const exitBtn = document.getElementById('touchExitBtn');

  if (joyBase && joyKnob) {
    const maxR = 38;
    const updateJoy = (clientX, clientY) => {
      const rect = joyBase.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      joyKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      state.touchJoy.x = dx / maxR;
      state.touchJoy.y = dy / maxR;
    };
    const resetJoy = (e) => {
      if (e && state.touchJoy.pointerId !== null && e.pointerId !== state.touchJoy.pointerId) return;
      state.touchJoy.active = false;
      state.touchJoy.pointerId = null;
      state.touchJoy.x = 0;
      state.touchJoy.y = 0;
      joyKnob.style.transform = 'translate3d(0, 0, 0)';
    };
    joyBase.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      state.touchJoy.active = true;
      state.touchJoy.pointerId = e.pointerId;
      joyBase.setPointerCapture?.(e.pointerId);
      updateJoy(e.clientX, e.clientY);
    });
    joyBase.addEventListener('pointermove', (e) => {
      if (!state.touchJoy.active || e.pointerId !== state.touchJoy.pointerId) return;
      e.stopPropagation();
      e.preventDefault();
      updateJoy(e.clientX, e.clientY);
    });
    joyBase.addEventListener('pointerup', resetJoy);
    joyBase.addEventListener('pointercancel', resetJoy);
  }

  sprintBtn?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    state.touchJoy.sprintLock = !state.touchJoy.sprintLock;
    sprintBtn.classList.toggle('is-active', state.touchJoy.sprintLock);
  });

  const dispatchSyntheticKey = (type, code) => {
    window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true }));
  };

  if (jumpBtn) {
    jumpBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      jumpBtn.classList.add('is-pressed');
      dispatchSyntheticKey('keydown', 'Space');
    });
    const releaseJump = (e) => {
      e.stopPropagation();
      jumpBtn.classList.remove('is-pressed');
      dispatchSyntheticKey('keyup', 'Space');
    };
    jumpBtn.addEventListener('pointerup', releaseJump);
    jumpBtn.addEventListener('pointercancel', releaseJump);
  }

  useBtn?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    dispatchSyntheticKey('keydown', 'KeyE');
    dispatchSyntheticKey('keyup', 'KeyE');
  });

  punchBtn?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    throwPlayerPunch();
  });

  blockBtn?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (state.encounter.mode === 'fight') state.encounter.blockTimer = 0.5;
  });

  ctxBtn?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    dispatchSyntheticKey('keydown', 'KeyC');
    dispatchSyntheticKey('keyup', 'KeyC');
  });

  exitBtn?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (train.manualDrive) {
      toggleManualDrive();
    } else if (state.boatRide.active || state.carRide.active) {
      dispatchSyntheticKey('keydown', 'KeyE');
      dispatchSyntheticKey('keyup', 'KeyE');
    } else {
      dispatchSyntheticKey('keydown', 'Escape');
      dispatchSyntheticKey('keyup', 'Escape');
    }
  });
})();

document.getElementById('inspRunBtn').addEventListener('click', startInspectorChase);
document.getElementById('inspFightBtn').addEventListener('click', startInspectorFight);
document.getElementById('inspBackBtn').addEventListener('click', () => {
  closeEncounterUI();
  announcePA('Stepped back from 2066A. Tap the silver Ticket Validator kiosk (E) to stamp your pass.');
});
document.getElementById('leaveCourtBtn').addEventListener('click', () => endPickupBasketball());

mountEl.addEventListener('wheel', (e) => {
  if (!state.started || state.cameraMode !== 'third') return;
  state.cam.dist = clamp(state.cam.dist + e.deltaY * 0.005, 2.4, 14.0);
}, { passive: true });

sysMapCanvas.addEventListener('click', (e) => {
  const rect = sysMapCanvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (sysMapCanvas.width / rect.width);
  const my = (e.clientY - rect.top) * (sysMapCanvas.height / rect.height);

  // In World Map mode, let players click ANY landmark or building as well as stations!
  if (state.mapMode === 'world') {
    let bestLm = null, bestLmD = 15;
    for (const lm of WORLD_MAP_LANDMARKS) {
      const pt = worldToMapPoint(lm.x, lm.z);
      const d = Math.hypot(mx - pt.x, my - pt.y);
      if (d < bestLmD) { bestLmD = d; bestLm = lm; }
    }
    if (bestLm) {
      updatePoiDossier({ id: bestLm.id, name: bestLm.name, x: bestLm.x, z: bestLm.z, zone: bestLm.zone, badge: 'LANDMARK', desc: bestLm.desc });
      return;
    }

    let bestBld = null, bestBldD = 11;
    for (const b of world.buildingDoors) {
      const pt = worldToMapPoint(b.doorX, b.doorZ);
      const d = Math.hypot(mx - pt.x, my - pt.y);
      if (d < bestBldD) { bestBldD = d; bestBld = b; }
    }
    if (bestBld) {
      const cat = getBuildingCategory(bestBld.interiorId);
      const nearSt = getNearestStation(bestBld.doorZ);
      updatePoiDossier({
        id: bestBld.id,
        name: bestBld.name,
        x: bestBld.doorX,
        z: bestBld.doorZ,
        zone: nearSt.name.toUpperCase(),
        badge: cat.tag,
        desc: `Enterable building near ${nearSt.name}. Step through the street doors to explore its interior, interact with props & NPCs, or ride the 5-floor elevator.`
      });
      return;
    }
  }

  let best = null, bestD = 34;
  for (const n of MAP_NODES) {
    const d = Math.hypot(mx - n.x, my - n.y);
    if (d < bestD) { bestD = d; best = n; }
  }
  if (best) updateStationDossier(best.id);
});

document.getElementById('dossierRideBtn').addEventListener('click', () => {
  if (isInCountyJail()) {
    announcePA('Cannot board Train 2066A from inside Nowhere County Jail — escape first!');
    return;
  }
  const st = getStationById(state.selectedMapStationId);
  document.getElementById('mapDialog').close();
  if (!boardTrainCabin()) return;
  train.dispatchToStation(st.id, audio);
  updateDriveButtonUI();
  announcePA(`Nowhere Transportation 2066A departing express for ${st.name}.`);
});

const initialSave = readSavedGame();
if (initialSave) {
  const doneCount = initialSave.quests && initialSave.quests.state
    ? Object.values(initialSave.quests.state).filter((q) => q.status === 'completed').length
    : 0;
  const cr = initialSave.quests ? (initialSave.quests.credits || 0) : 0;
  const totalQ = Object.keys(QUEST_DEFS).length;
  document.getElementById('enterTicketKicker').textContent = `SAVED AT ${(initialSave.locationName || 'HIT AVENUE').toUpperCase()} · ${cr} CR · ${doneCount}/${totalQ} QUESTS`;
  document.getElementById('enterTicketLabel').textContent = 'Continue Saved Journey';
  document.getElementById('newGameBtn').hidden = false;
}

document.getElementById('enterStationBtn').addEventListener('click', () => {
  const saved = readSavedGame();
  if (saved) applySavedGame(saved);
  restoreGearVault(saved);
  state.started = true;
  document.getElementById('titleOverlay').hidden = true;
  if (state.activeInterior && state.activeInterior.interiorId === 'jail' && state.jail.imprisoned) {
    audio.setMusicTrack('jail');
  } else if ((state.activeInterior ? state.activeInterior.returnZ : state.player.pos.z) >= TUNNEL_Z_END - 12) {
    audio.setMusicTrack('northstar');
  } else {
    audio.setMusicTrack('main');
  }
  audio.start();
  audio.playDoorChime(true);
  updateQuestTrackerUI();
  updateHealthUI();
  updateEnergyUI();
  announcePA(saved
    ? `Welcome back to ${saved.locationName || 'the Nowhere Line'}! Progress restored.`
    : 'Welcome to Hit Avenue. Talk to Elena (E), customize outfits (U), or press M for the 8-stop Map.');
});

document.getElementById('newGameBtn').addEventListener('click', () => {
  const prevSaved = readSavedGame();
  restoreGearVault(prevSaved);
  saveGearVault();
  clearSavedGame();
  state.started = true;
  document.getElementById('titleOverlay').hidden = true;
  audio.start();
  audio.playDoorChime(true);
  updateQuestTrackerUI();
  updateHealthUI();
  updateEnergyUI();
  updateSaveStatusUI(null);
  announcePA('Started a fresh mission at Hit Avenue — all your unlocked gear, characters & outfits were kept!');
});

document.querySelectorAll('.char-btn').forEach((b) => b.addEventListener('click', () => selectCharacter(b.dataset.char)));
document.getElementById('interactBtn').addEventListener('click', () => { if (state.activeAction) state.activeAction.action(); });

document.getElementById('dlgTopicBtn').addEventListener('click', () => { if (state.dialogueTopicAction) state.dialogueTopicAction(); });
document.getElementById('dlgPrimaryBtn').addEventListener('click', () => { if (state.dialoguePrimaryAction) state.dialoguePrimaryAction(); });
document.getElementById('dlgText').addEventListener('click', finishDialogueTyping);
document.getElementById('dlgDismissBtn').addEventListener('click', closeDialogue);
document.getElementById('dlgCloseBtn').addEventListener('click', closeDialogue);

document.querySelectorAll('.cam-btn').forEach((b) => b.addEventListener('click', () => setCameraMode(b.dataset.cam)));
document.querySelectorAll('.char-btn').forEach((b) => b.addEventListener('click', () => selectCharacter(b.dataset.char)));
document.getElementById('interactBtn').addEventListener('click', () => { if (state.activeAction) state.activeAction.action(); });

document.getElementById('driveToggleBtn').addEventListener('click', toggleManualDrive);
document.getElementById('sitToggleBtn').addEventListener('click', toggleSeatInTrain);
document.getElementById('doorsToggleBtn').addEventListener('click', () => {
  if (isInCountyJail()) {
    announcePA('Train door controls are unavailable inside Nowhere County Jail.');
    return;
  }
  if (state.activeInterior || (!state.player.aboardTrain && !train.manualDrive)) {
    announcePA('Step aboard Nowhere Transportation 2066A to operate the sliding doors.');
    return;
  }
  const ok = train.setDoors(!train.doorsOpen, audio);
  if (!ok) announcePA('Stop Train 2066A before opening the sliding doors.');
});
document.getElementById('departNextBtn').addEventListener('click', dispatchOrCallTrain);

document.getElementById('respawnStationBtn').addEventListener('click', () => respawnPlayer(false));
document.getElementById('restartFullBtn').addEventListener('click', () => respawnPlayer(true));

document.getElementById('openMapBtn').addEventListener('click', () => openSystemMap());
document.getElementById('closeMapBtn').addEventListener('click', () => document.getElementById('mapDialog').close());
document.getElementById('mapDialog').addEventListener('click', (e) => {
  if (e.target === document.getElementById('mapDialog')) document.getElementById('mapDialog').close();
});

document.getElementById('openQuestsBtn').addEventListener('click', openQuestJournal);
document.getElementById('questTrackerBtn').addEventListener('click', openQuestJournal);
document.getElementById('closeQuestBtn').addEventListener('click', () => document.getElementById('questDialog').close());
document.getElementById('questDialog').addEventListener('click', (e) => {
  if (e.target === document.getElementById('questDialog')) document.getElementById('questDialog').close();
});

document.getElementById('openWardrobeBtn').addEventListener('click', () => openWardrobe('wardrobe'));
document.getElementById('openShopBtn').addEventListener('click', () => openWardrobe('shop'));
document.getElementById('closeWardrobeBtn').addEventListener('click', () => document.getElementById('wardrobeDialog').close());
document.getElementById('openTeleportBtn').addEventListener('click', openTeleportDialog);
document.getElementById('closeTeleportBtn').addEventListener('click', () => document.getElementById('teleportDialog').close());
document.getElementById('closeChessBtn')?.addEventListener('click', () => document.getElementById('chessDialog').close());
document.getElementById('chessLeaveBtn')?.addEventListener('click', () => document.getElementById('chessDialog').close());
document.getElementById('chessNewGameBtn')?.addEventListener('click', () => openParkChess(true));
document.getElementById('chessDialog').addEventListener('click', (e) => {
  if (e.target === document.getElementById('chessDialog')) document.getElementById('chessDialog').close();
});
document.getElementById('teleportDialog').addEventListener('click', (e) => {
  if (e.target === document.getElementById('teleportDialog')) document.getElementById('teleportDialog').close();
});
document.getElementById('tpBuyMoreBtn').addEventListener('click', () => {
  document.getElementById('teleportDialog').close();
  openWardrobe('shop');
});
document.getElementById('tpSearchInput').addEventListener('input', (e) => {
  state.tpSearch = e.target.value || '';
  renderTeleportList();
});
document.querySelectorAll('.tp-filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.tpFilter = btn.dataset.tpFilter || 'all';
    renderTeleportList();
  });
});
document.getElementById('wardrobeDialog').addEventListener('click', (e) => {
  if (e.target === document.getElementById('wardrobeDialog')) document.getElementById('wardrobeDialog').close();
});

function togglePhotoMode() {
  state.hudHidden = !state.hudHidden;
  document.getElementById('hudLayer').classList.toggle('is-hidden', state.hudHidden);
  document.getElementById('restoreHudBtn').hidden = !state.hudHidden;
}

document.getElementById('photoModeBtn').addEventListener('click', togglePhotoMode);
document.getElementById('restoreHudBtn').addEventListener('click', togglePhotoMode);

const soundBtn = document.getElementById('soundBtn');
const soundOn = document.getElementById('soundOnIcon');
const soundOff = document.getElementById('soundOffIcon');
const audioMixerPopover = document.getElementById('audioMixerPopover');
const musicVolSlider = document.getElementById('musicVolSlider');
const sfxVolSlider = document.getElementById('sfxVolSlider');
const musicVolVal = document.getElementById('musicVolVal');
const sfxVolVal = document.getElementById('sfxVolVal');
const muteAllBtn = document.getElementById('muteAllBtn');

function syncAudioUI() {
  const mPct = Math.round(audio.musicVolume * 100);
  const sPct = Math.round(audio.sfxVolume * 100);
  musicVolSlider.value = String(mPct);
  sfxVolSlider.value = String(sPct);
  musicVolVal.textContent = `${mPct}%`;
  sfxVolVal.textContent = `${sPct}%`;

  const effectivelyMuted = !audio.enabled || (mPct === 0 && sPct === 0);
  soundBtn.classList.toggle('is-muted', effectivelyMuted);
  soundOn.hidden = effectivelyMuted;
  soundOff.hidden = !effectivelyMuted;

  muteAllBtn.textContent = audio.enabled ? 'Audio Active · Click to Mute' : 'Audio Muted · Click to Unmute';
  muteAllBtn.classList.toggle('is-doors-open', audio.enabled);
  muteAllBtn.classList.toggle('is-doors-locked', !audio.enabled);
}

// Restore saved Music & SFX volumes from localStorage
try {
  const savedM = localStorage.getItem('nl_music_vol');
  const savedS = localStorage.getItem('nl_sfx_vol');
  if (savedM !== null && Number.isFinite(Number(savedM))) audio.setMusicVolume(Number(savedM));
  if (savedS !== null && Number.isFinite(Number(savedS))) audio.setSfxVolume(Number(savedS));
} catch (_) { }
syncAudioUI();

const saveProgressBtn = document.getElementById('saveProgressBtn');
const saveMenuPopover = document.getElementById('saveMenuPopover');
const saveNowBtn = document.getElementById('saveNowBtn');
const resetSaveBtn = document.getElementById('resetSaveBtn');

saveProgressBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const nextOpen = saveMenuPopover.hidden;
  saveMenuPopover.hidden = !nextOpen;
  saveProgressBtn.setAttribute('aria-expanded', String(nextOpen));
  if (nextOpen) {
    audioMixerPopover.hidden = true;
    soundBtn.setAttribute('aria-expanded', 'false');
    resetConfirmArmed = false;
    resetSaveBtn.textContent = 'Reset Saved Progress';
    updateSaveStatusUI();
  }
});

saveMenuPopover.addEventListener('pointerdown', (e) => e.stopPropagation());
saveMenuPopover.addEventListener('click', (e) => e.stopPropagation());

saveNowBtn.addEventListener('click', () => {
  saveGameProgress(true);
  saveMenuPopover.hidden = true;
  saveProgressBtn.setAttribute('aria-expanded', 'false');
});

resetSaveBtn.addEventListener('click', () => {
  if (!resetConfirmArmed) {
    resetConfirmArmed = true;
    resetSaveBtn.textContent = 'Click Again to Confirm Reset';
    return;
  }
  state.started = false;
  clearSavedGame();
  window.location.reload();
});

window.addEventListener('beforeunload', () => {
  if (state.started && !state.dead) saveGameProgress(false);
});

soundBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const nextOpen = audioMixerPopover.hidden;
  audioMixerPopover.hidden = !nextOpen;
  soundBtn.setAttribute('aria-expanded', String(nextOpen));
  if (nextOpen) {
    saveMenuPopover.hidden = true;
    saveProgressBtn.setAttribute('aria-expanded', 'false');
  }
});

audioMixerPopover.addEventListener('pointerdown', (e) => e.stopPropagation());
audioMixerPopover.addEventListener('click', (e) => e.stopPropagation());

window.addEventListener('click', () => {
  if (!audioMixerPopover.hidden) {
    audioMixerPopover.hidden = true;
    soundBtn.setAttribute('aria-expanded', 'false');
  }
  if (!saveMenuPopover.hidden) {
    saveMenuPopover.hidden = true;
    saveProgressBtn.setAttribute('aria-expanded', 'false');
    resetConfirmArmed = false;
    resetSaveBtn.textContent = 'Reset Saved Progress';
  }
});

musicVolSlider.addEventListener('input', () => {
  const v = Number(musicVolSlider.value) / 100;
  if (!audio.enabled && v > 0) audio.setEnabled(true);
  audio.setMusicVolume(v);
  try { localStorage.setItem('nl_music_vol', String(v)); } catch (_) { }
  syncAudioUI();
});

sfxVolSlider.addEventListener('input', () => {
  const v = Number(sfxVolSlider.value) / 100;
  if (!audio.enabled && v > 0) audio.setEnabled(true);
  audio.setSfxVolume(v);
  try { localStorage.setItem('nl_sfx_vol', String(v)); } catch (_) { }
  syncAudioUI();
});

muteAllBtn.addEventListener('click', () => {
  audio.setEnabled(!audio.enabled);
  syncAudioUI();
});

const elevCloseBtn = document.getElementById('elevCloseBtn');
if (elevCloseBtn) elevCloseBtn.addEventListener('click', closeElevatorPanel);

const carChatBtn = document.getElementById('carChatBtn');
if (carChatBtn) carChatBtn.addEventListener('click', () => { if (state.carRide.active) chatWithCarDriver(state.carRide.car, true); });
const carExitBtn = document.getElementById('carExitBtn');
if (carExitBtn) carExitBtn.addEventListener('click', () => exitCarRide(false));

const closeStockBtn = document.getElementById('closeStockBtn');
if (closeStockBtn) closeStockBtn.addEventListener('click', closeAllActivities);
const closeBeatPadBtn = document.getElementById('closeBeatPadBtn');
if (closeBeatPadBtn) closeBeatPadBtn.addEventListener('click', closeAllActivities);
const closeArcadeBtn = document.getElementById('closeArcadeBtn');
if (closeArcadeBtn) closeArcadeBtn.addEventListener('click', closeAllActivities);
const arcadeHitBtn = document.getElementById('arcadeHitBtn');
if (arcadeHitBtn) arcadeHitBtn.addEventListener('click', hitArcadeReflex);

initWardrobeUI();
updateQuestTrackerUI();
updateHealthUI();
updateEnergyUI();
updateSaveStatusUI();
requestAnimationFrame(animate);
