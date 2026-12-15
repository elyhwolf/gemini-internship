import {
  Mesh3D,
  Node3D,
  PointLight3D,
  SpotLight3D,
  clamp,
  createMaterial,
  geoBox,
  geoCylinder,
  geoPlane,
  geoTorus,
  lerp
} from './gl.js?v=72';
import {
  createCabinFloorTexture,
  createContactShadowTexture,
  createDynamicCabinMonitor,
  createDynamicHeadsign,
  createSeatFabricTexture,
  createTrainFrontFasciaTexture,
  createTrainSidePanelTexture
} from './textures.js?v=72';
import {
  LOOP_SHIFT_Z,
  LOOP_WRAP_NORTH_Z,
  LOOP_WRAP_SOUTH_Z,
  PLATFORM_Y,
  STATION_SPECS,
  WORLD_Z_MAX,
  WORLD_Z_MIN,
  getNearestStation
} from './world.js?v=83';

export class LightRail2066A {
  constructor(root) {
    this.group = new Node3D();
    this.z = 0;
    this.velocity = 0;
    this.maxSpeedMs = 49.2; // 110 MPH symmetric forward & reverse high-speed rail!
    this.doorsOpen = true;
    this.doorProgress = 1.0;
    this.headlightsOn = true;
    this.manualDrive = false;
    this.autoTargetStation = null;
    this.routeDir = 1;
    this.lastWrapDeltaZ = 0;
    this.lastMonitorTick = 0;

    this.doorPanels = [];
    this.wheels = [];
    this.headlightBeams = [];
    this.seats = [];
    this.sparkLight = null;

    this.headsign = createDynamicHeadsign();
    this.cabinMonitor = createDynamicCabinMonitor();

    this._buildMesh();
    this.group.setPos(0, 0, this.z);
    root.add(this.group);
  }

  _buildMesh() {
    const g = this.group;
    const len = 26.0;
    const halfL = len * 0.5;
    const halfW = 1.35;
    const floorY = PLATFORM_Y;
    const roofY = 3.55;
    const bodyH = roofY - floorY;

    const whitePaint = createMaterial({ map: createTrainSidePanelTexture(), roughness: 0.28, metalness: 0.24, bumpScale: 0.0 });
    const cabBodyMat = createMaterial({ color: '#dde3ec', roughness: 0.34, metalness: 0.18, bumpScale: 0.0 });
    const cabInteriorMat = createMaterial({ color: '#cfd6df', roughness: 0.62, metalness: 0.08, bumpScale: 0.0 });
    const roofPaint = createMaterial({ color: '#d2dae4', roughness: 0.38, metalness: 0.28, bumpScale: 0.0 });
    const darkBand = createMaterial({ color: '#141820', roughness: 0.34, metalness: 0.32, bumpScale: 0.0 });
    const glassMat = createMaterial({ color: '#1b2634', transparent: true, opacity: 0.30, roughness: 0.06, metalness: 0.22, doubleSided: true, depthWrite: false, castShadow: false });
    const steelMat = createMaterial({ color: '#ccd6e2', metalness: 0.85, roughness: 0.22, bumpScale: 0.0 });
    const rubberMat = createMaterial({ color: '#1b1e24', roughness: 0.92, bumpScale: 0.0 });
    const ceilingMat = createMaterial({ color: '#dce2ea', roughness: 0.58, metalness: 0.06, bumpScale: 0.0 });
    const ledStripMat = createMaterial({ color: '#ffffff', emissive: '#fff4de', emissiveIntensity: 1.8, castShadow: false });

    // Grounded soft radial under-carriage contact shadow + rotating steel bogie wheels
    const trainShadowMat = createMaterial({ map: createContactShadowTexture(), transparent: true, opacity: 0.88, unlit: true, depthWrite: false, doubleSided: true, castShadow: false });
    g.add(new Mesh3D(geoPlane(3.2, len + 1.2), trainShadowMat).setPos(0, 0.04, 0).setRot(-Math.PI / 2, 0, 0));
    g.add(new Mesh3D(geoBox(2.55, 0.42, len - 0.8), darkBand).setPos(0, floorY - 0.22, 0));
    const wheelGeo = geoCylinder(0.36, 0.36, 0.14, 12);
    const wheelMat = createMaterial({ color: '#475569', metalness: 0.78, roughness: 0.3 });
    [-9.2, -7.4, -0.9, 0.9, 7.4, 9.2].forEach((wz) => {
      [-0.74, 0.74].forEach((wx) => {
        const w = new Mesh3D(wheelGeo, wheelMat).setPos(wx, 0.42, wz).setRot(0, 0, Math.PI / 2);
        g.add(w);
        this.wheels.push(w);
      });
    });

    // Full-length walkable cabin floor, solid non-overlapping roof & clean interior ceiling (zero Z-fighting!)
    const floorMat = createMaterial({ map: createCabinFloorTexture(), roughness: 0.82, bumpScale: 0.18 });
    g.add(new Mesh3D(geoBox(2.60, 0.08, len - 0.18), floorMat).setPos(0, floorY, 0));
    g.add(new Mesh3D(geoBox(2.74, 0.14, len + 0.12), roofPaint).setPos(0, roofY + 0.02, 0));
    g.add(new Mesh3D(geoBox(2.08, 0.20, len - 1.4), roofPaint).setPos(0, roofY + 0.19, 0));
    g.add(new Mesh3D(geoBox(2.58, 0.04, len - 0.24), ceilingMat).setPos(0, roofY - 0.09, 0));

    [-0.65, 0.65].forEach((lx) => {
      g.add(new Mesh3D(geoBox(0.14, 0.03, len - 3.6), ledStripMat).setPos(lx, roofY - 0.135, 0));
    });
    [-6.5, 0, 6.5].forEach((lz) => {
      g.add(new PointLight3D('#fff3db', 3.4, 13).setPos(0, roofY - 0.4, lz));
    });

    // Articulated rubber accordion bellows ring (hollow center so aisle is 100% walkable!)
    [-halfW - 0.02, halfW + 0.02].forEach((bx) => {
      g.add(new Mesh3D(geoBox(0.14, bodyH, 0.9), rubberMat).setPos(bx, floorY + bodyH * 0.5, 0));
    });
    g.add(new Mesh3D(geoBox(2.82, 0.22, 0.9), rubberMat).setPos(0, roofY + 0.10, 0));

    // Side walls spanning cleanly all the way to front & rear cab bulkheads (z = ±12.90, ZERO corner gaps!)
    const wallSegments = [
      { z0: -12.90, z1: -6.35 },
      { z0: -4.45, z1: 4.45 },
      { z0: 6.35, z1: 12.90 }
    ];
    const safetyMat = createMaterial({ color: '#f5b82e', unlit: true });

    [-1, 1].forEach((side) => {
      const wx = side * halfW;
      wallSegments.forEach((seg) => {
        const segLen = seg.z1 - seg.z0;
        const segMid = (seg.z0 + seg.z1) * 0.5;
        // Exterior livery side + clean smooth interior composite side (never coplanar!)
        g.add(new Mesh3D(geoBox(0.08, 0.94, segLen), [
          side > 0 ? whitePaint : cabInteriorMat,
          side < 0 ? whitePaint : cabInteriorMat,
          cabBodyMat, cabBodyMat, cabBodyMat, cabBodyMat
        ]).setPos(wx, floorY + 0.47, segMid));
        g.add(new Mesh3D(geoBox(0.08, 0.34, segLen), cabBodyMat).setPos(wx, roofY - 0.24, segMid));
        g.add(new Mesh3D(geoBox(0.11, 0.08, segLen), darkBand).setPos(wx, floorY + 0.98, segMid));
        g.add(new Mesh3D(geoBox(0.11, 0.08, segLen), darkBand).setPos(wx, roofY - 0.43, segMid));

        const winH = (roofY - 0.47) - (floorY + 1.02);
        const winMidY = (floorY + 1.02) + winH * 0.5;
        g.add(new Mesh3D(geoPlane(segLen - 0.04, winH), glassMat).setPos(wx, winMidY, segMid).setRot(0, side > 0 ? Math.PI / 2 : -Math.PI / 2, 0));
        for (let mz = seg.z0 + 0.12; mz <= seg.z1 - 0.12; mz += 2.2) {
          g.add(new Mesh3D(geoBox(0.10, winH, 0.14), darkBand).setPos(wx, winMidY, mz));
        }
      });

      [-5.4, 5.4].forEach((dz) => {
        g.add(new Mesh3D(geoBox(0.10, 0.40, 1.90), cabBodyMat).setPos(wx, roofY - 0.27, dz));
        [-1, 1].forEach((leafDir) => {
          const doorGroup = new Node3D();
          const leafW = 0.94;
          const doorH = bodyH - 0.46;
          doorGroup.add(new Mesh3D(geoBox(0.06, 0.94, leafW), [
            side > 0 ? whitePaint : cabInteriorMat,
            side < 0 ? whitePaint : cabInteriorMat,
            cabBodyMat, cabBodyMat, cabBodyMat, cabBodyMat
          ]).setPos(0, floorY + 0.47, 0));
          doorGroup.add(new Mesh3D(geoBox(0.07, doorH - 0.94, 0.11), darkBand).setPos(0, floorY + 0.94 + (doorH - 0.94) * 0.5, -leafDir * (leafW * 0.5 - 0.06)));
          doorGroup.add(new Mesh3D(geoBox(0.03, doorH - 1.06, leafW - 0.16), glassMat).setPos(0, floorY + 0.94 + (doorH - 0.94) * 0.5, 0));
          doorGroup.add(new Mesh3D(geoBox(0.075, 0.06, leafW - 0.06), safetyMat).setPos(0, floorY + 0.16, 0));

          const closedZ = dz + leafDir * (leafW * 0.5);
          const openZ = dz + leafDir * (leafW * 1.44);
          doorGroup.setPos(wx + side * 0.07, 0, openZ);
          g.add(doorGroup);
          this.doorPanels.push({ mesh: doorGroup, closedZ, openZ });
        });
      });
    });

    // Authentic NJ Transit 2066A Front & Rear Cabs (strictly non-overlapping joints, zero Z-fighting!)
    const fasciaMat = createMaterial({ map: createTrainFrontFasciaTexture(), roughness: 0.30, metalness: 0.14, bumpScale: 0.0 });
    const headsignMat = createMaterial({ map: this.headsign.texture, emissiveMap: this.headsign.texture, emissive: '#ffae34', emissiveIntensity: 1.4, castShadow: false });
    const topLampMat = createMaterial({ color: '#fff8db', unlit: true, castShadow: false });
    const frontBulbMat = createMaterial({ color: '#fff6d1', unlit: true, castShadow: false });
    const rearBulbMat = createMaterial({ color: '#ef4444', unlit: true, castShadow: false });

    [1, -1].forEach((endDir) => {
      const ez = endDir * halfL;
      const rotY = endDir > 0 ? 0 : Math.PI;

      // Lower front/rear cab bulkhead (y = floorY .. floorY+1.02)
      g.add(new Mesh3D(geoBox(2.74, 1.02, 0.20), [
        cabBodyMat, cabBodyMat, darkBand, darkBand,
        endDir > 0 ? fasciaMat : darkBand,
        endDir < 0 ? fasciaMat : darkBand
      ]).setPos(0, floorY + 0.51, ez));

      g.add(new Mesh3D(geoBox(2.78, 0.34, 0.34), rubberMat).setPos(0, floorY - 0.14, ez + endDir * 0.10));
      g.add(new Mesh3D(geoBox(0.55, 0.28, 0.50), darkBand).setPos(0, floorY - 0.24, ez + endDir * 0.32));

      // Solid corner A-pillars sealing side walls to front windshield (y = floorY+1.02 .. roofY-0.05)
      const pillarBot = floorY + 1.02;
      const pillarTop = roofY - 0.05;
      const pillarH = pillarTop - pillarBot;
      [-1.25, 1.25].forEach((px) => {
        g.add(new Mesh3D(geoBox(0.24, pillarH, 0.22), [
          cabBodyMat, cabBodyMat, cabBodyMat, cabBodyMat,
          endDir > 0 ? cabBodyMat : cabInteriorMat,
          endDir < 0 ? cabBodyMat : cabInteriorMat
        ]).setPos(px, pillarBot + pillarH * 0.5, ez));
      });

      // Top headsign header box sitting cleanly BETWEEN the left & right A-pillars (x = -1.13..+1.13)
      const headerH = 0.42;
      const headerY = pillarTop - headerH * 0.5;
      g.add(new Mesh3D(geoBox(2.26, headerH, 0.20), darkBand).setPos(0, headerY, ez));
      g.add(new Mesh3D(geoPlane(1.92, 0.32), headsignMat).setPos(0, headerY, ez + endDir * 0.12).setRot(0, rotY, 0));
      g.add(new Mesh3D(geoBox(0.26, 0.14, 0.12), topLampMat).setPos(0, roofY + 0.14, ez + endDir * 0.06));

      // Panoramic front/rear cab windshield glass filling the exact aperture cleanly
      const windBot = pillarBot;
      const windTop = pillarTop - headerH;
      const windH = windTop - windBot;
      g.add(new Mesh3D(geoPlane(2.26, windH), glassMat).setPos(0, windBot + windH * 0.5, ez + endDir * 0.02).setRot(0, rotY, 0));

      [-0.86, 0.86].forEach((hx) => {
        g.add(new Mesh3D(geoPlane(0.28, 0.14), endDir > 0 ? frontBulbMat : rearBulbMat).setPos(hx, floorY + 0.28, ez + endDir * 0.12).setRot(0, rotY, 0));
      });

      if (endDir > 0) {
        const spot = new SpotLight3D('#fff0c4', 28, 72).setPos(0, floorY + 0.5, ez + 0.35);
        g.add(spot);
        this.headlightBeams.push(spot);

        // Operator cab desk, angled telemetry display & master controller throttle handle
        g.add(new Mesh3D(geoBox(2.38, 0.80, 0.72), darkBand).setPos(0, floorY + 0.40, halfL - 0.52));
        g.add(new Mesh3D(geoBox(0.62, 0.06, 0.26), createMaterial({ color: '#0b1220', roughness: 0.4 })).setPos(0, floorY + 0.83, halfL - 0.68).setRot(0.32, 0, 0));
        g.add(new Mesh3D(geoPlane(0.54, 0.20), createMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.9, unlit: true, doubleSided: true, castShadow: false })).setPos(0, floorY + 0.87, halfL - 0.69).setRot(-Math.PI * 0.5 + 0.32, 0, 0));
        // Master throttle shaft + dark ergonomic T-handle grip
        g.add(new Mesh3D(geoCylinder(0.022, 0.026, 0.26, 10), steelMat).setPos(-0.56, floorY + 0.93, halfL - 0.60).setRot(0.22, 0, 0));
        g.add(new Mesh3D(geoBox(0.16, 0.045, 0.055), rubberMat).setPos(-0.56, floorY + 1.06, halfL - 0.56));
      }
    });

    // 3D Diamond Roof Pantograph contacting overhead wire
    const pantGroup = new Node3D().setPos(0, 0, 5.5);
    const pantMat = createMaterial({ color: '#272c35', metalness: 0.7, roughness: 0.35 });
    const baseY = roofY + 0.32;
    const wireY = 5.45;
    const midY = (baseY + wireY) * 0.5;
    [-0.55, 0.55].forEach((px) => {
      pantGroup.add(new Mesh3D(geoCylinder(0.024, 0.024, 1.25, 6), pantMat).setPos(px * 0.55, (baseY + midY) * 0.5, 0.35).setRot(0.52, 0, px > 0 ? 0.2 : -0.2));
      pantGroup.add(new Mesh3D(geoCylinder(0.02, 0.02, 1.25, 6), pantMat).setPos(px * 0.55, (midY + wireY) * 0.5, 0.35).setRot(-0.52, 0, px > 0 ? -0.2 : 0.2));
    });
    pantGroup.add(new Mesh3D(geoBox(1.45, 0.05, 0.14), pantMat).setPos(0, wireY - 0.02, 0));
    g.add(pantGroup);

    this.sparkLight = new PointLight3D('#7dd3fc', 0, 12).setPos(0, wireY - 0.1, 5.5);
    g.add(this.sparkLight);

    // Walkable Interior: Blue Patterned Seats, Stainless Grab Poles, Straps & Live Ceiling Monitor
    const seatShellMat = createMaterial({ color: '#cbd5e1', roughness: 0.45 });
    const seatFabMat = createMaterial({ map: createSeatFabricTexture(), roughness: 0.88 });
    [-10.4, -8.8, -7.2, -3.2, -1.6, 1.6, 3.2, 7.2, 8.8, 10.2].forEach((sz) => {
      [-1, 1].forEach((side) => {
        const sx = side * 0.92;
        this.seats.push({
          localX: side * 0.86,
          localZ: sz,
          side,
          yaw: side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5
        });
        g.add(new Mesh3D(geoBox(0.56, 0.09, 0.52), seatShellMat).setPos(sx, floorY + 0.46, sz));
        g.add(new Mesh3D(geoBox(0.50, 0.07, 0.46), seatFabMat).setPos(sx, floorY + 0.52, sz));
        g.add(new Mesh3D(geoBox(0.1, 0.58, 0.5), seatShellMat).setPos(sx + side * 0.24, floorY + 0.78, sz));
        g.add(new Mesh3D(geoBox(0.06, 0.48, 0.44), seatFabMat).setPos(sx + side * 0.19, floorY + 0.78, sz));
        g.add(new Mesh3D(geoBox(0.08, 0.46, 0.08), darkBand).setPos(sx - side * 0.15, floorY + 0.23, sz));
      });
    });

    const poleGeo = geoCylinder(0.022, 0.022, bodyH - 0.12, 7);
    [-8.0, -4.4, -1.0, 1.0, 4.4, 8.0].forEach((pz) => {
      [-0.64, 0.64].forEach((px) => g.add(new Mesh3D(poleGeo, steelMat).setPos(px, floorY + (bodyH - 0.12) * 0.5, pz)));
    });

    const strapGeo = geoTorus(0.075, 0.014, 8, 5);
    [-0.64, 0.64].forEach((px) => {
      g.add(new Mesh3D(geoCylinder(0.02, 0.02, len - 4.0, 6), steelMat).setPos(px, roofY - 0.42, 0).setRot(Math.PI / 2, 0, 0));
      for (let hz = -9.5; hz <= 9.5; hz += 1.9) {
        g.add(new Mesh3D(strapGeo, darkBand).setPos(px, roofY - 0.62, hz));
      }
    });

    // Live Ceiling Passenger Monitor
    g.add(new Mesh3D(geoBox(0.86, 0.46, 0.12), darkBand).setPos(0, roofY - 0.42, 3.6));
    const monMat = createMaterial({ map: this.cabinMonitor.texture, unlit: true, doubleSided: true });
    g.add(new Mesh3D(geoPlane(0.78, 0.39), monMat).setPos(0, roofY - 0.42, 3.53).setRot(0, Math.PI, 0));
    g.add(new Mesh3D(geoPlane(0.78, 0.39), monMat).setPos(0, roofY - 0.42, 3.67));
  }

  getSpeedMph() { return this.velocity * 2.23694; }

  setDoors(open, audio) {
    if (open && Math.abs(this.velocity) > 1.2) return false;
    if (this.doorsOpen !== open) {
      this.doorsOpen = open;
      if (audio) audio.playDoorChime(open);
    }
    return true;
  }

  toggleHeadlights() {
    this.headlightsOn = !this.headlightsOn;
    this.headlightBeams.forEach((b) => { b.intensity = this.headlightsOn ? 28 : 0; });
  }

  dispatchToStation(stationId, audio) {
    const st = STATION_SPECS.find((s) => s.id === stationId);
    if (!st) return;
    this.manualDrive = false;
    this.autoTargetStation = st;
    this.setDoors(false, audio);
    this.headsign.update(st.name);
    if (audio) audio.playHorn();
  }

  departNextStation(audio) {
    const current = getNearestStation(this.z);
    const idx = STATION_SPECS.findIndex((s) => s.id === current.id);
    // Continuous 12-station loop: Aurora Terminus drives straight north through the Loop Tunnel back to Hit Avenue!
    const nextIdx = (idx + 1) % STATION_SPECS.length;
    this.dispatchToStation(STATION_SPECS[nextIdx].id, audio);
    return STATION_SPECS[nextIdx];
  }

  isPointInside(wx, wz) {
    return Math.abs(wx) < 1.22 && Math.abs(wz - this.z) < 12.1;
  }

  isNearDoorway(wx, wz) {
    const dz = wz - this.z;
    return (Math.abs(dz - 5.4) < 1.25 || Math.abs(dz + 5.4) < 1.25) && Math.abs(wx) < 2.25;
  }

  findNearestSeat(wx, wz, npcs = []) {
    let best = null;
    let bestDist = Infinity;
    for (const s of this.seats) {
      const seatWz = this.z + s.localZ;
      const occupied = npcs.some((n) => n.onTrain && Math.hypot(n.localX - s.localX, n.localZ - s.localZ) < 0.55);
      if (occupied) continue;
      const d = Math.hypot(wx - s.localX, wz - seatWz);
      if (d < bestDist) {
        bestDist = d;
        best = { ...s, dist: d, worldZ: seatWz };
      }
    }
    return best;
  }

  update(dt, throttleInput, audio, onStationArrive) {
    const targetDoor = this.doorsOpen ? 1 : 0;
    this.doorProgress += (targetDoor - this.doorProgress) * Math.min(1, dt * 5.2);
    for (const dp of this.doorPanels) {
      dp.mesh.position.z = lerp(dp.closedZ, dp.openZ, this.doorProgress);
    }

    if (this.manualDrive) {
      if (this.doorsOpen && Math.abs(throttleInput) > 0.05) this.setDoors(false, audio);
      if (this.doorProgress < 0.2) {
        if (Math.abs(throttleInput) > 0.05) {
          // Punchy traction acceleration + stronger active braking when opposing current velocity!
          const isBraking = this.velocity !== 0 && Math.sign(throttleInput) !== Math.sign(this.velocity);
          const accelRate = isBraking ? 16.5 : 11.2;
          this.velocity += throttleInput * accelRate * dt;
        } else {
          this.velocity *= Math.max(0, 1 - dt * 0.32);
          if (Math.abs(this.velocity) < 0.05) this.velocity = 0;
        }
        this.velocity = clamp(this.velocity, -this.maxSpeedMs, this.maxSpeedMs);
      }
    } else if (this.autoTargetStation) {
      if (this.doorProgress > 0.15) {
        this.velocity *= Math.max(0, 1 - dt * 4);
      } else {
        // Shortest distance around the 4620m continuous Mountain Tunnel loop (Aurora <-> Hit Avenue is only 420m north!)
        let dist = this.autoTargetStation.z - this.z;
        if (dist > LOOP_SHIFT_Z * 0.5) dist -= LOOP_SHIFT_Z;
        else if (dist < -LOOP_SHIFT_Z * 0.5) dist += LOOP_SHIFT_Z;
        const dir = Math.sign(dist);
        const absD = Math.abs(dist);
        if (absD < 0.45 && Math.abs(this.velocity) < 1.0) {
          this.z = this.autoTargetStation.z;
          this.velocity = 0;
          const arrived = this.autoTargetStation;
          this.autoTargetStation = null;
          this.setDoors(true, audio);
          if (onStationArrive) onStationArrive(arrived);
        } else {
          const desiredSpeed = Math.min(34.0, Math.sqrt(absD * 4.2));
          const targetVel = dir * desiredSpeed;
          const delta = targetVel - this.velocity;
          const maxChange = (Math.abs(targetVel) > Math.abs(this.velocity) ? 6.4 : 8.5) * dt;
          this.velocity += clamp(delta, -maxChange, maxChange);
        }
      }
    } else {
      this.velocity *= Math.max(0, 1 - dt * 3.5);
      if (Math.abs(this.velocity) < 0.05) this.velocity = 0;
    }

    const stepZ = this.velocity * dt;
    this.z += stepZ;
    this.lastWrapDeltaZ = 0;
    // Seamless invisible loop wrap deep inside the identical 20m-ribbed Loop Mountain Tunnel!
    if (this.z >= LOOP_WRAP_NORTH_Z) {
      this.z -= LOOP_SHIFT_Z;
      this.lastWrapDeltaZ = -LOOP_SHIFT_Z;
    } else if (this.z <= LOOP_WRAP_SOUTH_Z) {
      this.z += LOOP_SHIFT_Z;
      this.lastWrapDeltaZ = LOOP_SHIFT_Z;
    }
    this.z = clamp(this.z, WORLD_Z_MIN + 10, WORLD_Z_MAX - 10);

    const deltaZ = stepZ + this.lastWrapDeltaZ;
    this.group.position.z = this.z;

    const wheelRot = stepZ / 0.36;
    for (const w of this.wheels) w.rotation.x += wheelRot;

    if (this.sparkLight) {
      this.sparkLight.intensity = (Math.abs(this.velocity) > 8 && Math.random() < 0.03)
        ? 10 + Math.random() * 14
        : this.sparkLight.intensity * 0.72;
    }

    const now = performance.now();
    if (now - this.lastMonitorTick > 160) {
      this.lastMonitorTick = now;
      const targetName = this.autoTargetStation ? `NEXT: ${this.autoTargetStation.name}` : getNearestStation(this.z).name;
      this.cabinMonitor.update(targetName, this.getSpeedMph(), this.doorsOpen, this.manualDrive);
    }

    return deltaZ;
  }
}
