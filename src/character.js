import * as THREE from "three";

// ============================================================================
// HOOKUP — Articulated Multi-Limb 3D Humanoid Rig & Procedural Animation Engine
// ============================================================================
// Supports: Man & Woman rigs, varied Manhattan outfits, casual walk/sprint,
// drunk stumbling, tripping/falling down, slowly getting back up,
// Left Punch, Right Punch, Kick, Duck, Dodge, and Airborne Ragdoll Tumbling!

const SKIN_TONES = [0xf5cfa8, 0xe8b58a, 0xd4966a, 0xa86b42, 0x704328];
const HAIR_COLORS = [0x1c1717, 0x452b1b, 0x8a5a2b, 0xd6a752, 0xa83228, 0x222738, 0xd8469f];
const TOP_COLORS_M = [0x263859, 0x1e1f26, 0x7a2424, 0x285943, 0x4f355e, 0x8f6028, 0x3b495c];
const TOP_COLORS_F = [0xc92c6d, 0x2b6cb0, 0x22232e, 0x9b2c2c, 0x2d8a68, 0xd48b28, 0x7b3fa8];
const BOTTOM_COLORS = [0x1e2538, 0x2b2d36, 0x3f4a61, 0x45352b, 0x1a1a22];

const matPool = new Map();
function getLambert(color) {
  let m = matPool.get(color);
  if (!m) {
    m = new THREE.MeshLambertMaterial({ color });
    matPool.set(color, m);
  }
  return m;
}
const matEyeShared = new THREE.MeshBasicMaterial({ color: 0x11131a });

// Shared limb geometries (zero duplicate GPU buffers across 35+ characters!)
const G = {
  pelvisM: new THREE.BoxGeometry(0.38, 0.18, 0.22),
  pelvisF: new THREE.BoxGeometry(0.36, 0.18, 0.22),
  chestM: new THREE.BoxGeometry(0.44, 0.50, 0.25),
  chestF: new THREE.BoxGeometry(0.35, 0.50, 0.23),
  apron: new THREE.BoxGeometry(0.32, 0.52, 0.04),
  skirt: new THREE.CylinderGeometry(0.18, 0.24, 0.24, 7),
  lapel: new THREE.BoxGeometry(0.14, 0.42, 0.03),
  skull: new THREE.BoxGeometry(0.24, 0.27, 0.24),
  eye: new THREE.BoxGeometry(0.035, 0.035, 0.02),
  hairTop: new THREE.BoxGeometry(0.265, 0.09, 0.265),
  hairBackF: new THREE.BoxGeometry(0.27, 0.34, 0.09),
  hairBackM: new THREE.BoxGeometry(0.255, 0.16, 0.07),
  upperArm: new THREE.BoxGeometry(0.11, 0.30, 0.11),
  forearm: new THREE.BoxGeometry(0.095, 0.28, 0.095),
  thigh: new THREE.BoxGeometry(0.13, 0.42, 0.13),
  shin: new THREE.BoxGeometry(0.11, 0.41, 0.11),
  shoe: new THREE.BoxGeometry(0.12, 0.09, 0.22)
};

export function createCharacterRig(opts = {}) {
  const gender = opts.gender || "man";
  const isWoman = gender === "woman";
  const seed = opts.seed ?? Math.floor(Math.random() * 10000);
  const pick = (arr, offset = 0) => arr[(seed + offset) % arr.length];

  const skinColor = opts.skinColor ?? pick(SKIN_TONES, 1);
  const hairColor = opts.hairColor ?? pick(HAIR_COLORS, 3);
  const topColor = opts.topColor ?? pick(isWoman ? TOP_COLORS_F : TOP_COLORS_M, 5);
  const bottomColor = opts.bottomColor ?? pick(BOTTOM_COLORS, 7);
  const shoeColor = opts.shoeColor ?? (isWoman ? 0x221726 : 0x1e1f24);
  const isBartender = !!opts.isBartender;

  const matSkin = getLambert(skinColor);
  const matHair = getLambert(hairColor);
  const matTop = getLambert(isBartender ? 0x181a24 : topColor);
  const matBottom = getLambert(bottomColor);
  const matShoe = getLambert(shoeColor);
  const matAccent = getLambert(isBartender ? 0xf2f2f2 : 0xdba948);

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const hips = new THREE.Group();
  hips.position.y = 0.90;
  body.add(hips);

  const pelvisMesh = new THREE.Mesh(isWoman ? G.pelvisF : G.pelvisM, matBottom);
  hips.add(pelvisMesh);

  const torso = new THREE.Group();
  torso.position.y = 0.08;
  hips.add(torso);

  const chestW = isWoman ? 0.35 : 0.44;
  const chestH = 0.50;
  const chestD = isWoman ? 0.23 : 0.25;
  const chestMesh = new THREE.Mesh(isWoman ? G.chestF : G.chestM, matTop);
  chestMesh.position.y = chestH / 2;
  torso.add(chestMesh);

  if (isBartender) {
    const apron = new THREE.Mesh(G.apron, matAccent);
    apron.position.set(0, 0.14, chestD / 2 + 0.03);
    torso.add(apron);
  } else if (isWoman) {
    const skirt = new THREE.Mesh(G.skirt, matBottom);
    skirt.position.set(0, -0.09, 0);
    hips.add(skirt);
  } else {
    const lapel = new THREE.Mesh(G.lapel, matAccent);
    lapel.position.set(0, 0.25, chestD / 2 + 0.025);
    torso.add(lapel);
  }

  const head = new THREE.Group();
  head.position.y = chestH + 0.04;
  torso.add(head);

  const skull = new THREE.Mesh(G.skull, matSkin);
  skull.position.y = 0.19;
  head.add(skull);

  const eyeL = new THREE.Mesh(G.eye, matEyeShared);
  eyeL.position.set(-0.055, 0.21, 0.132);
  const eyeR = new THREE.Mesh(G.eye, matEyeShared);
  eyeR.position.set(0.055, 0.21, 0.132);
  head.add(eyeL, eyeR);

  // Hair sits cleanly proud of skull (zero coplanar skull/hair flashing!)
  const hairTop = new THREE.Mesh(G.hairTop, matHair);
  hairTop.position.set(0, 0.355, -0.005);
  head.add(hairTop);

  const hairBack = new THREE.Mesh(isWoman ? G.hairBackF : G.hairBackM, matHair);
  hairBack.position.set(0, isWoman ? 0.16 : 0.24, -0.155);
  head.add(hairBack);

  const buildArm = (side) => {
    const sgn = side === "L" ? -1 : 1;
    const shoulder = new THREE.Group();
    shoulder.position.set(sgn * (chestW / 2 + 0.065), chestH - 0.07, 0);
    torso.add(shoulder);

    const upperArm = new THREE.Mesh(G.upperArm, matTop);
    upperArm.position.y = -0.13;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.28;
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(G.forearm, matSkin);
    forearm.position.y = -0.13;
    elbow.add(forearm);

    return { shoulder, elbow };
  };

  const buildLeg = (side) => {
    const sgn = side === "L" ? -1 : 1;
    const hip = new THREE.Group();
    hip.position.set(sgn * (isWoman ? 0.10 : 0.115), -0.06, 0);
    hips.add(hip);

    const thigh = new THREE.Mesh(G.thigh, matBottom);
    thigh.position.y = -0.20;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.41;
    hip.add(knee);

    const shin = new THREE.Mesh(G.shin, isWoman ? matSkin : matBottom);
    shin.position.y = -0.19;
    knee.add(shin);

    const shoe = new THREE.Mesh(G.shoe, matShoe);
    shoe.position.set(0, -0.40, 0.045);
    knee.add(shoe);

    return { hip, knee };
  };

  const armL = buildArm("L");
  const armR = buildArm("R");
  const legL = buildLeg("L");
  const legR = buildLeg("R");

  return {
    root,
    body,
    hips,
    torso,
    head,
    armL,
    armR,
    legL,
    legR,
    gender,
    appearance: { gender, skinColor, hairColor, topColor, bottomColor },
    animTime: Math.random() * 10,
    smoothSpeed: 0,
    airTime: 0
  };
}

function damp(cur, target, rate, dt) {
  return cur + (target - cur) * Math.min(1, dt * rate);
}

// ============================================================================
// SMOOTH PROCEDURAL FULL-BODY ANIMATOR (Zero Twitching!)
// ============================================================================
export function animateCharacterRig(rig, dt, state) {
  const {
    speed = 0,
    drunk = 0,
    grounded = true,
    action = "none",
    actionTime = 0,
    actionDur = 0.35,
    ragdollSpin = null
  } = state;

  // Smooth speed & coyote airborne timer so limbs NEVER flicker between idle/walk/jump!
  rig.smoothSpeed = damp(rig.smoothSpeed ?? 0, speed, 12, dt);
  rig.airTime = grounded ? 0 : (rig.airTime ?? 0) + dt;
  const sSpeed = rig.smoothSpeed;

  rig.animTime += dt * (sSpeed > 0.2 ? (1.1 + sSpeed * 1.05) : 1.0);
  const t = rig.animTime;

  const lSh = rig.armL.shoulder.rotation;
  const rSh = rig.armR.shoulder.rotation;
  const lEl = rig.armL.elbow.rotation;
  const rEl = rig.armR.elbow.rotation;
  const lHp = rig.legL.hip.rotation;
  const rHp = rig.legR.hip.rotation;
  const lKn = rig.legL.knee.rotation;
  const rKn = rig.legR.knee.rotation;

  // 1. AIRBORNE RAGDOLL TUMBLING
  if (action === "ragdoll") {
    rig.hips.position.set(0, 0.65, 0);
    rig.body.position.set(0, 0, 0);
    if (ragdollSpin) rig.body.rotation.set(ragdollSpin.x, ragdollSpin.y, ragdollSpin.z);
    const flail = Math.sin(t * 14);
    lSh.set(-2.2 + flail * 0.6, 0, 0.9);
    rSh.set(-2.2 - flail * 0.6, 0, -0.9);
    lEl.set(-0.6, 0, 0);
    rEl.set(-0.6, 0, 0);
    lHp.set(flail * 0.8, 0, 0.25);
    rHp.set(-flail * 0.8, 0, -0.25);
    lKn.set(0.7, 0, 0);
    rKn.set(0.7, 0, 0);
    return;
  }

  // 1b. PEACEFULLY LYING ON BACK IN BED (20-second post-hookup rest!)
  if (action === "in_bed") {
    const breathe = Math.sin(t * 2.2) * 0.03;
    rig.body.position.set(0, 0.14, 0);
    rig.body.rotation.set(-Math.PI / 2, 0, 0);
    rig.hips.position.set(0, 0.90, 0);
    rig.torso.rotation.set(breathe, 0, 0);
    rig.head.rotation.set(0.12, Math.sin(t * 0.7) * 0.12, 0);
    lSh.set(0.08, 0, 0.22 + breathe);
    rSh.set(0.08, 0, -0.22 - breathe);
    lEl.set(-0.25, 0, 0);
    rEl.set(-0.25, 0, 0);
    lHp.set(0.04, 0, 0.08);
    rHp.set(0.04, 0, -0.08);
    lKn.set(0.12, 0, 0);
    rKn.set(0.12, 0, 0);
    return;
  }

  // 1c. PASSED OUT COLD ON THE FLOOR (over-served at bar — unresponsive until tomorrow!)
  if (action === "passed_out") {
    const fall = Math.min(1, actionTime / 0.65);
    const ease = 1 - Math.pow(1 - fall, 2.2);
    const snore = Math.sin(t * 1.45) * 0.035 * ease;
    rig.body.position.set(0, 0.16 * ease, 0);
    rig.body.rotation.set(ease * (Math.PI / 2 - 0.06), 0, ease * 0.18);
    rig.hips.position.set(0, THREE.MathUtils.lerp(0.90, 0.24, ease), 0);
    rig.torso.rotation.set(snore, 0, 0.08 * ease);
    rig.head.rotation.set(-0.15 * ease, 0.45 * ease, 0.25 * ease);
    lSh.set(-1.35 * ease, 0, 0.85 * ease + snore);
    rSh.set(-0.65 * ease, 0, -0.95 * ease - snore);
    lEl.set(-0.45 * ease, 0, 0);
    rEl.set(-0.55 * ease, 0, 0);
    lHp.set(-0.15 * ease, 0, 0.24 * ease);
    rHp.set(0.12 * ease, 0, -0.22 * ease);
    lKn.set(0.35 * ease, 0, 0);
    rKn.set(0.18 * ease, 0, 0);
    return;
  }

  // 1d. SITTING RELAXED ON LOFT COUCH WATCHING NYC LIVE TV!
  if (action === "sit_couch") {
    const chill = Math.sin(t * 1.6) * 0.025;
    rig.body.position.set(0, 0, 0);
    rig.body.rotation.set(0, 0, 0);
    rig.hips.position.set(0, 0.62, 0.04);
    rig.torso.rotation.set(-0.14 + chill, 0, 0);
    rig.head.rotation.set(0.06 + chill * 0.5, Math.sin(t * 0.65) * 0.08, 0);
    lSh.set(-0.35, 0, 0.32);
    rSh.set(-0.35, 0, -0.32);
    lEl.set(-0.85, 0, 0.18);
    rEl.set(-0.85, 0, -0.18);
    lHp.set(-1.45, 0, 0.10);
    rHp.set(-1.45, 0, -0.10);
    lKn.set(1.45, 0, 0);
    rKn.set(1.45, 0, 0);
    return;
  }

  // Compute target pose values, then smoothly damp every joint toward target!
  let bodyY = 0, bodyRx = 0;
  let hipX = 0, hipY = 0.90;
  let torsoRx = 0, torsoRy = 0, torsoRz = 0;
  let headRx = 0, headRz = 0;
  let lShX = 0, lShY = 0, lShZ = 0.08;
  let rShX = 0, rShY = 0, rShZ = -0.08;
  let lElX = -0.18, rElX = -0.18;
  let lHpX = 0, lHpZ = 0, rHpX = 0, rHpZ = 0;
  let lKnX = 0, rKnX = 0;

  if (action === "stumble_fall") {
    const p = THREE.MathUtils.clamp(actionTime / Math.max(0.1, actionDur), 0, 1);
    const fallEase = Math.min(1, p * 2.4);
    bodyRx = fallEase * (Math.PI / 2 - 0.08);
    bodyY = 0.18 * fallEase;
    hipY = 0.90 * (1 - fallEase * 0.72);
    lShX = -1.3 * fallEase; lShZ = 0.55 * fallEase;
    rShX = -1.1 * fallEase; rShZ = -0.65 * fallEase;
    lHpX = -0.25 * fallEase; lHpZ = 0.2;
    rHpX = 0.15 * fallEase; rHpZ = -0.15;
    lKnX = 0.45 * fallEase;
  } else if (action === "get_up") {
    const p = THREE.MathUtils.clamp(actionTime / Math.max(0.1, actionDur), 0, 1);
    const inv = 1 - p;
    bodyRx = inv * (Math.PI / 2 - 0.1);
    hipY = THREE.MathUtils.lerp(0.32, 0.90, p);
    lShX = -1.2 * inv; lShZ = 0.35 * inv;
    rShX = -1.2 * inv; rShZ = -0.35 * inv;
    lHpX = -0.9 * Math.sin(p * Math.PI);
    lKnX = 1.2 * Math.sin(p * Math.PI);
    rHpX = -0.5 * inv;
    rKnX = 0.8 * inv;
    torsoRz = Math.sin(p * Math.PI * 3) * 0.14 * inv;
  } else {
    const moveFactor = THREE.MathUtils.clamp(sSpeed / 5.5, 0, 1.35);
    const stride = Math.sin(t * 2.1);
    const opp = Math.sin(t * 2.1 + Math.PI);

    if (rig.airTime > 0.14) {
      lHpX = -0.45; lKnX = 0.75;
      rHpX = 0.32; rKnX = 0.35;
      lShX = -0.85; lShZ = 0.35;
      rShX = -0.85; rShZ = -0.35;
    } else if (moveFactor > 0.04) {
      const blend = Math.min(1, moveFactor * 2.5);
      const amp = Math.min(1.0, (0.25 + moveFactor * 0.62) * blend);
      lHpX = stride * amp;
      rHpX = opp * amp;
      lKnX = Math.max(0, -stride) * amp * 1.15;
      rKnX = Math.max(0, -opp) * amp * 1.15;
      lShX = opp * amp * 0.85;
      rShX = stride * amp * 0.85;
      lElX = -0.22 - Math.max(0, stride) * 0.42 * blend;
      rElX = -0.22 - Math.max(0, opp) * 0.42 * blend;
      hipY = 0.90 + Math.abs(Math.cos(t * 2.1)) * 0.05 * moveFactor;
      torsoRx = 0.08 * moveFactor;
      torsoRy = stride * 0.11 * moveFactor;
    } else {
      hipY = 0.90 + Math.sin(t * 2.0) * 0.014;
      lShZ = 0.08 + Math.sin(t * 1.6) * 0.02;
      rShZ = -0.08 - Math.sin(t * 1.6) * 0.02;
    }

    if (drunk > 0.12) {
      const d = drunk;
      const wobble = Math.sin(t * 1.5);
      const lurch = Math.cos(t * 1.05);
      torsoRz += wobble * 0.25 * d;
      torsoRx += (0.12 + lurch * 0.14) * d;
      headRz += -wobble * 0.2 * d;
      headRx += 0.1 * d;
      lShZ += (0.25 + Math.abs(wobble) * 0.3) * d;
      rShZ -= (0.25 + Math.abs(lurch) * 0.3) * d;
      if (moveFactor > 0.05) {
        lHpZ = 0.15 * d;
        rHpZ = -0.15 * d;
        hipX = wobble * 0.10 * d;
      }
    }

    const p = THREE.MathUtils.clamp(actionTime / Math.max(0.05, actionDur), 0, 1);
    const snap = Math.sin(p * Math.PI);

    if (action === "punch_left") {
      torsoRy = -0.75 * snap;
      torsoRx += 0.18 * snap;
      lShX = -1.58 * snap; lShY = 0.22 * snap; lShZ = 0.12; lElX = -0.08;
      rShX = -1.05 * snap; rShZ = -0.15; rElX = -1.35 * snap;
    } else if (action === "punch_right") {
      torsoRy = 0.85 * snap;
      torsoRx += 0.22 * snap;
      rShX = -1.62 * snap; rShY = -0.25 * snap; rShZ = -0.12; rElX = -0.06;
      lShX = -1.05 * snap; lShZ = 0.15; lElX = -1.35 * snap;
    } else if (action === "kick") {
      torsoRx = -0.35 * snap;
      torsoRy = -0.35 * snap;
      rHpX = -1.85 * snap; rKnX = 0.12 * snap;
      lShX = -0.9 * snap; lShZ = 0.65 * snap;
      rShX = 0.6 * snap; rShZ = -0.55 * snap;
    } else if (action === "duck") {
      hipY = 0.56;
      lHpX = -0.85; rHpX = -0.85;
      lKnX = 1.45; rKnX = 1.45;
      torsoRx = 0.42;
      lShX = -1.15; lShY = 0.15; lShZ = 0.12; lElX = -1.55;
      rShX = -1.15; rShY = -0.15; rShZ = -0.12; rElX = -1.55;
    } else if (action === "dodge") {
      torsoRz = 0.45 * snap;
      hipY = 0.78;
      lShX = -1.0 * snap; lShZ = 0.3; lElX = -1.2 * snap;
      rShX = -1.0 * snap; rShZ = -0.3; rElX = -1.2 * snap;
    }
  }

  // Smooth exponential damping on all joints (crisp 24/s for combat, silky 16/s for walk/idle!)
  const rate = (action === "punch_left" || action === "punch_right" || action === "kick") ? 28 : 16;
  rig.body.position.y = damp(rig.body.position.y, bodyY, rate, dt);
  rig.body.rotation.x = damp(rig.body.rotation.x, bodyRx, rate, dt);
  rig.body.rotation.y = damp(rig.body.rotation.y, 0, rate, dt);
  rig.body.rotation.z = damp(rig.body.rotation.z, 0, rate, dt);

  rig.hips.position.x = damp(rig.hips.position.x, hipX, rate, dt);
  rig.hips.position.y = damp(rig.hips.position.y, hipY, rate, dt);
  rig.torso.rotation.x = damp(rig.torso.rotation.x, torsoRx, rate, dt);
  rig.torso.rotation.y = damp(rig.torso.rotation.y, torsoRy, rate, dt);
  rig.torso.rotation.z = damp(rig.torso.rotation.z, torsoRz, rate, dt);
  rig.head.rotation.x = damp(rig.head.rotation.x, headRx, rate, dt);
  rig.head.rotation.z = damp(rig.head.rotation.z, headRz, rate, dt);

  lSh.x = damp(lSh.x, lShX, rate, dt); lSh.y = damp(lSh.y, lShY, rate, dt); lSh.z = damp(lSh.z, lShZ, rate, dt);
  rSh.x = damp(rSh.x, rShX, rate, dt); rSh.y = damp(rSh.y, rShY, rate, dt); rSh.z = damp(rSh.z, rShZ, rate, dt);
  lEl.x = damp(lEl.x, lElX, rate, dt); rEl.x = damp(rEl.x, rElX, rate, dt);
  lHp.x = damp(lHp.x, lHpX, rate, dt); lHp.z = damp(lHp.z, lHpZ, rate, dt);
  rHp.x = damp(rHp.x, rHpX, rate, dt); rHp.z = damp(rHp.z, rHpZ, rate, dt);
  lKn.x = damp(lKn.x, lKnX, rate, dt); rKn.x = damp(rKn.x, rKnX, rate, dt);
}
