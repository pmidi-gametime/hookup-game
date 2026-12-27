import * as THREE from "three";

// ============================================================================
// HOOKUP — Midtown Manhattan Traffic System (NYC Yellow Taxis, Sedans, SUVs)
// ============================================================================
// Drives continuously along all 6 road lanes (Central Avenue, Central Street,
// and Outer Perimeter Streets). Detects player & NPC collisions -> launches!

const CAR_COLORS = [
  0x222938, // Midnight Black Town Car
  0xc9303e, // Crimson Sedan
  0x2b5c9e, // Navy Coupe
  0xdfe4ed, // Silver SUV
  0x365947  // Dark Green Cruiser
];

const SHARED_CAR = {
  cabinMat: new THREE.MeshLambertMaterial({ color: 0x1d2d45 }),
  wheelMat: new THREE.MeshLambertMaterial({ color: 0x181b24 }),
  headMat: new THREE.MeshBasicMaterial({ color: 0xfff4c2 }),
  tailMat: new THREE.MeshBasicMaterial({ color: 0xff2838 }),
  signMat: new THREE.MeshBasicMaterial({ color: 0xfff099 }),
  stripeMat: new THREE.MeshBasicMaterial({ color: 0x14161c }),
  chassisGeom: new THREE.BoxGeometry(2.08, 0.72, 4.45),
  cabinGeom: new THREE.BoxGeometry(1.76, 0.66, 2.3),
  glassGeom: new THREE.BoxGeometry(1.86, 0.44, 2.02),
  signGeom: new THREE.BoxGeometry(0.86, 0.24, 0.34),
  stripeGeom: new THREE.BoxGeometry(0.05, 0.14, 3.6),
  lightGeom: new THREE.BoxGeometry(0.38, 0.18, 0.10),
  tireGeom: new THREE.CylinderGeometry(0.34, 0.34, 0.26, 8),
  // Shared explosion & shockwave geometries (60+ FPS zero-churn)
  fireGeom: new THREE.DodecahedronGeometry(1.0, 1),
  ringGeom: new THREE.RingGeometry(0.78, 1.0, 28),
  debrisGeom: new THREE.BoxGeometry(0.55, 0.32, 0.65)
};

function createVehicleMesh(isTaxi, colorHex) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshLambertMaterial({ color: isTaxi ? 0xffc414 : colorHex });

  const chassis = new THREE.Mesh(SHARED_CAR.chassisGeom, bodyMat);
  chassis.position.y = 0.62;
  g.add(chassis);

  const cabin = new THREE.Mesh(SHARED_CAR.cabinGeom, bodyMat);
  cabin.position.set(0, 1.24, -0.18);
  g.add(cabin);

  const glass = new THREE.Mesh(SHARED_CAR.glassGeom, SHARED_CAR.cabinMat);
  glass.position.set(0, 1.24, -0.18);
  g.add(glass);

  if (isTaxi) {
    const signBox = new THREE.Mesh(SHARED_CAR.signGeom, SHARED_CAR.signMat);
    signBox.position.set(0, 1.68, -0.05);
    g.add(signBox);

    const stripeL = new THREE.Mesh(SHARED_CAR.stripeGeom, SHARED_CAR.stripeMat);
    stripeL.position.set(-1.08, 0.68, 0);
    const stripeR = new THREE.Mesh(SHARED_CAR.stripeGeom, SHARED_CAR.stripeMat);
    stripeR.position.set(1.08, 0.68, 0);
    g.add(stripeL, stripeR);
  }

  [-0.7, 0.7].forEach((ox) => {
    const hl = new THREE.Mesh(SHARED_CAR.lightGeom, SHARED_CAR.headMat);
    hl.position.set(ox, 0.66, 2.26);
    const tl = new THREE.Mesh(SHARED_CAR.lightGeom, SHARED_CAR.tailMat);
    tl.position.set(ox, 0.68, -2.26);
    g.add(hl, tl);
  });

  const wheels = [];
  const wheelPositions = [
    [-1.02, 0.34, 1.38], [1.02, 0.34, 1.38],
    [-1.02, 0.34, -1.38], [1.02, 0.34, -1.38]
  ];
  wheelPositions.forEach(([wx, wy, wz]) => {
    const tire = new THREE.Mesh(SHARED_CAR.tireGeom, SHARED_CAR.wheelMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, wy, wz);
    g.add(tire);
    wheels.push(tire);
  });

  return { group: g, wheels };
}

// Road lanes covering central crossroads + perimeter streets (right-hand US driving!)
const LANES = [
  // Central N-S Avenue (x = 0)
  { axis: "z", fixed: 3.3, dir: -1, speed: 15.5 },  // northbound
  { axis: "z", fixed: -3.3, dir: 1, speed: 16.5 },  // southbound
  // Central E-W Street (z = 0)
  { axis: "x", fixed: 3.3, dir: 1, speed: 15.0 },   // eastbound
  { axis: "x", fixed: -3.3, dir: -1, speed: 16.0 }, // westbound
  // Outer North & South Streets (z = ±70)
  { axis: "x", fixed: -66.8, dir: 1, speed: 14.5 },
  { axis: "x", fixed: 66.8, dir: -1, speed: 14.5 },
  // Outer West & East Avenues (x = ±70)
  { axis: "z", fixed: -66.8, dir: 1, speed: 14.5 },
  { axis: "z", fixed: 66.8, dir: -1, speed: 14.5 }
];

export class TrafficSystem {
  constructor(scene) {
    this.scene = scene;
    this.cars = [];
    this.explosions = [];
    this.explosionCooldown = 0;
    this._spawnCars();
  }

  _spawnCars() {
    let idx = 0;
    LANES.forEach((lane, laneIdx) => {
      const count = laneIdx < 4 ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const isTaxi = (idx % 2 === 0);
        const colorHex = CAR_COLORS[idx % CAR_COLORS.length];
        const { group, wheels } = createVehicleMesh(isTaxi, colorHex);
        const span = 156;
        const along = -78 + (i + 0.35 + (laneIdx % 2) * 0.25) * (span / count);

        const pos = new THREE.Vector3();
        if (lane.axis === "z") {
          pos.set(lane.fixed, 0, along);
          group.rotation.y = lane.dir > 0 ? 0 : Math.PI;
        } else {
          pos.set(along, 0, lane.fixed);
          group.rotation.y = lane.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        }
        group.position.copy(pos);
        this.scene.add(group);

        this.cars.push({
          id: `car_${idx}`,
          isTaxi,
          label: isTaxi ? "NYC YELLOW CAB" : "MIDTOWN SEDAN",
          lane,
          pos,
          vel: new THREE.Vector3(
            lane.axis === "x" ? lane.dir * lane.speed : 0,
            0,
            lane.axis === "z" ? lane.dir * lane.speed : 0
          ),
          speed: lane.speed + (idx % 3) * 1.1,
          group,
          wheels,
          alive: true,
          respawnTimer: 0,
          hornCooldown: 0,
          hitCooldown: 0
        });
        idx++;
      }
    });
  }

  _spawnExplosion(centerPos) {
    // 1. Bright fireball core + outer orange blast sphere
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff3a8, transparent: true, opacity: 1.0 });
    const core = new THREE.Mesh(SHARED_CAR.fireGeom, coreMat);
    core.position.set(centerPos.x, 1.3, centerPos.z);
    this.scene.add(core);

    const flameMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.9 });
    const flame = new THREE.Mesh(SHARED_CAR.fireGeom, flameMat);
    flame.position.set(centerPos.x, 1.5, centerPos.z);
    this.scene.add(flame);

    // 2. Expanding ground shockwave ring
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffb838, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
    const ring = new THREE.Mesh(SHARED_CAR.ringGeom, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(centerPos.x, 0.28, centerPos.z);
    this.scene.add(ring);

    // 3. Tumbling charred & flaming car debris chunks
    const debris = [];
    const debrisColors = [0xffc414, 0x222630, 0xff5522, 0x3b3f4a];
    for (let i = 0; i < 12; i++) {
      const dm = new THREE.MeshLambertMaterial({
        color: debrisColors[i % debrisColors.length],
        emissive: i % 2 === 0 ? 0xff4400 : 0x000000,
        emissiveIntensity: i % 2 === 0 ? 0.65 : 0
      });
      const mesh = new THREE.Mesh(SHARED_CAR.debrisGeom, dm);
      mesh.position.set(
        centerPos.x + (Math.random() - 0.5) * 2.2,
        1.0 + Math.random() * 1.2,
        centerPos.z + (Math.random() - 0.5) * 2.2
      );
      this.scene.add(mesh);
      const ang = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 7 + Math.random() * 14;
      debris.push({
        mesh,
        mat: dm,
        vel: new THREE.Vector3(Math.cos(ang) * spd, 10 + Math.random() * 14, Math.sin(ang) * spd),
        spin: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14)
      });
    }

    this.explosions.push({
      pos: centerPos.clone(),
      age: 0,
      dur: 2.4,
      core, coreMat,
      flame, flameMat,
      ring, ringMat,
      debris
    });
  }

  _updateExplosions(dt) {
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const ex = this.explosions[i];
      ex.age += dt;
      const p = ex.age / ex.dur;

      // Expand & fade fireball + tighter shockwave ring matching 12m blast radius
      const coreScale = 1.0 + Math.min(1, ex.age * 3.8) * 4.2;
      ex.core.scale.setScalar(coreScale);
      ex.core.position.y = 1.2 + ex.age * 2.4;
      ex.coreMat.opacity = Math.max(0, 1 - ex.age * 1.45);

      const flameScale = 1.2 + Math.min(1, ex.age * 2.6) * 5.8;
      ex.flame.scale.setScalar(flameScale);
      ex.flame.position.y = 1.4 + ex.age * 3.4;
      ex.flameMat.opacity = Math.max(0, 0.9 - ex.age * 0.78);
      if (ex.age > 0.65) ex.flameMat.color.setHex(0x28262e);

      const ringScale = 1.2 + ex.age * 13.5;
      ex.ring.scale.setScalar(ringScale);
      ex.ringMat.opacity = Math.max(0, 0.9 - ex.age * 1.25);

      // Simulate bouncing car debris
      for (const d of ex.debris) {
        d.vel.y -= 24 * dt;
        d.mesh.position.addScaledVector(d.vel, dt);
        d.mesh.rotation.x += d.spin.x * dt;
        d.mesh.rotation.y += d.spin.y * dt;
        d.mesh.rotation.z += d.spin.z * dt;
        if (d.mesh.position.y < 0.25) {
          d.mesh.position.y = 0.25;
          d.vel.y = Math.abs(d.vel.y) * 0.45;
          d.vel.x *= 0.75;
          d.vel.z *= 0.75;
        }
      }

      if (p >= 1) {
        this.scene.remove(ex.core, ex.flame, ex.ring);
        ex.coreMat.dispose();
        ex.flameMat.dispose();
        ex.ringMat.dispose();
        for (const d of ex.debris) {
          this.scene.remove(d.mesh);
          d.mat.dispose();
        }
        this.explosions.splice(i, 1);
      }
    }
  }

  update(dt, player, npcs, sfx, onPlayerHit, onNpcHit, onCarExplosion) {
    const limit = 80;
    if (this.explosionCooldown > 0) this.explosionCooldown -= dt;
    this._updateExplosions(dt);

    for (const car of this.cars) {
      if (!car.alive) {
        car.respawnTimer -= dt;
        if (car.respawnTimer <= 0) {
          // Respawn fresh vehicle cleanly at the far end of its Manhattan avenue!
          car.alive = true;
          car.group.visible = true;
          car.hitCooldown = 1.0;
          if (car.lane.axis === "z") {
            car.pos.set(car.lane.fixed, 0, car.lane.dir > 0 ? -limit : limit);
          } else {
            car.pos.set(car.lane.dir > 0 ? -limit : limit, 0, car.lane.fixed);
          }
          car.group.position.copy(car.pos);
        }
        continue;
      }

      if (car.hornCooldown > 0) car.hornCooldown -= dt;
      if (car.hitCooldown > 0) car.hitCooldown -= dt;

      const step = car.speed * dt;
      if (car.lane.axis === "z") {
        car.pos.z += car.lane.dir * step;
        if (car.pos.z > limit) car.pos.z = -limit;
        if (car.pos.z < -limit) car.pos.z = limit;
        car.vel.set(0, 0, car.lane.dir * car.speed);
      } else {
        car.pos.x += car.lane.dir * step;
        if (car.pos.x > limit) car.pos.x = -limit;
        if (car.pos.x < -limit) car.pos.x = limit;
        car.vel.set(car.lane.dir * car.speed, 0, 0);
      }

      car.group.position.copy(car.pos);
      for (const w of car.wheels) w.rotation.x += step * 2.8;

      // Honk warning if player is right ahead on the road
      const pdx = player.pos.x - car.pos.x;
      const pdz = player.pos.z - car.pos.z;
      const pDist = Math.hypot(pdx, pdz);
      if (player.pos.y < 1.5 && pDist < 11 && pDist > 3.2 && car.hornCooldown <= 0) {
        const dot = (pdx * car.vel.x + pdz * car.vel.z) / (pDist * car.speed);
        if (dot > 0.72) {
          car.hornCooldown = 2.6;
          sfx.playHorn();
        }
      }

      // PLAYER HIT DETECTION
      if (car.hitCooldown <= 0 && !player.isRagdoll && player.action !== "get_up" && player.pos.y < 1.85) {
        const halfX = car.lane.axis === "x" ? 2.45 : 1.28;
        const halfZ = car.lane.axis === "z" ? 2.45 : 1.28;
        if (Math.abs(pdx) < halfX && Math.abs(pdz) < halfZ) {
          car.hitCooldown = 1.6;
          onPlayerHit(car);
        }
      }

      // NPC HIT DETECTION
      for (const npc of npcs) {
        if (npc.pos.y > 1.85 || npc.carImmunity > 0) continue;
        const ndx = npc.pos.x - car.pos.x;
        const ndz = npc.pos.z - car.pos.z;
        const halfX = car.lane.axis === "x" ? 2.35 : 1.2;
        const halfZ = car.lane.axis === "z" ? 2.35 : 1.2;
        if (Math.abs(ndx) < halfX && Math.abs(ndz) < halfZ) {
          npc.carImmunity = 1.8;
          onNpcHit(npc, car);
        }
      }
    }

    // Car-to-car collisions disabled: vehicles pass smoothly through intersections while still hitting players & NPCs!
  }
}
