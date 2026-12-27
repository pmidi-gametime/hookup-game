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
const SNEAKER_COLORS_M = [0x1e222e, 0x9e2626, 0x244c7a, 0xe8e8ee, 0x3d2a1c];
const SHOE_COLORS_F = [0x1d1624, 0xb8245a, 0xd9a84c, 0xf0eff5, 0x5c2626];
const IRIS_COLORS = ["#2b5c8f", "#4a3322", "#2e6b48", "#3b3f52", "#6e4c2a"];
const LIP_COLORS_F = ["#c94a6a", "#b83254", "#d96b7e", "#a8384c", "#c95b72"];

const matPool = new Map();
function getLambert(color) {
  let m = matPool.get(color);
  if (!m) {
    m = new THREE.MeshLambertMaterial({ color });
    matPool.set(color, m);
  }
  return m;
}
const matGold = new THREE.MeshLambertMaterial({ color: 0xefd06b, emissive: 0x523b08, emissiveIntensity: 0.25 });
const matSoleWhite = getLambert(0xf0f2f7);
const matSoleDark = getLambert(0x161820);
const matLace = getLambert(0xe2e6f0);

function hexToCss(num) {
  return "#" + (num >>> 0).toString(16).padStart(6, "0");
}

function shadeHex(num, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((num & 255) * factor)));
  return `rgb(${r},${g},${b})`;
}

// Cached expressive stylized face textures (zero per-NPC canvas duplication!)
const faceMatCache = new Map();
function getFaceMaterial(skinColor, hairColor, isWoman, variant) {
  const key = `${skinColor}|${hairColor}|${isWoman ? "F" : "M"}|${variant}`;
  let m = faceMatCache.get(key);
  if (m) return m;

  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");

  // Transparent background so the curved face overlay blends seamlessly onto the sculpted 3D head!
  ctx.clearRect(0, 0, 128, 128);

  const hairCss = hexToCss(hairColor);
  const irisCss = IRIS_COLORS[variant % IRIS_COLORS.length];
  const hasBeard = !isWoman && (variant % 3 === 1);
  const hasGoatee = !isWoman && (variant % 3 === 2);

  // Subtle warm cheek blush
  ctx.fillStyle = isWoman ? "rgba(235, 92, 128, 0.24)" : "rgba(215, 110, 95, 0.12)";
  ctx.beginPath();
  ctx.ellipse(29, 76, 13, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(99, 76, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eyebrows matching hair color
  ctx.strokeStyle = hairCss;
  ctx.lineCap = "round";
  ctx.lineWidth = isWoman ? 4.2 : 6.0;
  const browTilt = (variant % 2 === 0) ? 1.5 : -1.0;
  // Left brow
  ctx.beginPath();
  ctx.moveTo(24, 38 - browTilt);
  ctx.quadraticCurveTo(40, 32, 54, 38 + browTilt);
  ctx.stroke();
  // Right brow
  ctx.beginPath();
  ctx.moveTo(74, 38 + browTilt);
  ctx.quadraticCurveTo(88, 32, 104, 38 - browTilt);
  ctx.stroke();

  // Crisp stylized eyes (white sclera, colored iris, dark pupil, bright catchlight, upper lid/lashes!)
  for (const [ex, side] of [[40, -1], [88, 1]]) {
    // Sclera
    ctx.fillStyle = "#f9fbff";
    ctx.beginPath();
    ctx.ellipse(ex, 56, 12.5, isWoman ? 10.5 : 9.0, 0, 0, Math.PI * 2);
    ctx.fill();

    // Colored Iris
    ctx.fillStyle = irisCss;
    ctx.beginPath();
    ctx.arc(ex, 56, 6.8, 0, Math.PI * 2);
    ctx.fill();

    // Dark Pupil
    ctx.fillStyle = "#10121a";
    ctx.beginPath();
    ctx.arc(ex, 56, 4.0, 0, Math.PI * 2);
    ctx.fill();

    // Specular catchlight sparkle!
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex - 2.3, 53.2, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Upper eyelid & subtle lash wing for women
    ctx.strokeStyle = "#141620";
    ctx.lineWidth = isWoman ? 3.4 : 2.6;
    ctx.beginPath();
    ctx.arc(ex, 57, 12.5, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    if (isWoman) {
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ex + side * 11, 51);
      ctx.lineTo(ex + side * 16, 46);
      ctx.stroke();
    }
  }

  // Subtle nose bridge shadow (3D nose sits right over this!)
  ctx.fillStyle = shadeHex(skinColor, 0.80);
  ctx.beginPath();
  ctx.ellipse(64, 76, 5.5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Optional NYC trimmed beard or goatee on men
  if (hasBeard) {
    ctx.fillStyle = hairCss;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(22, 82);
    ctx.quadraticCurveTo(28, 118, 64, 122);
    ctx.quadraticCurveTo(100, 118, 106, 82);
    ctx.lineTo(94, 86);
    ctx.quadraticCurveTo(64, 108, 34, 86);
    ctx.closePath();
    ctx.fill();
    // Mustache
    ctx.beginPath();
    ctx.ellipse(64, 88, 18, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  } else if (hasGoatee) {
    ctx.fillStyle = hairCss;
    ctx.globalAlpha = 0.74;
    ctx.beginPath();
    ctx.ellipse(64, 106, 15, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(64, 88, 14, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }

  // Expressive mouth / lips
  if (isWoman) {
    const lipCss = LIP_COLORS_F[variant % LIP_COLORS_F.length];
    ctx.fillStyle = lipCss;
    ctx.beginPath();
    ctx.moveTo(47, 96);
    ctx.quadraticCurveTo(56, 90, 64, 93);
    ctx.quadraticCurveTo(72, 90, 81, 96);
    ctx.quadraticCurveTo(64, 108, 47, 96);
    ctx.fill();
    // Glossy lip highlight
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.ellipse(64, 99, 7, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = "#4d231c";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (variant % 2 === 0) {
      // Confident smile
      ctx.moveTo(48, 96);
      ctx.quadraticCurveTo(64, 105, 80, 95);
    } else {
      // Cheeky NYC smirk
      ctx.moveTo(50, 97);
      ctx.quadraticCurveTo(66, 101, 81, 92);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  m = new THREE.MeshLambertMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1
  });
  faceMatCache.set(key, m);
  return m;
}

// Shared limb, sculpted head, hairstyle, hand & shoe geometries (zero duplicate GPU buffers!)
const G = {
  pelvisM: new THREE.BoxGeometry(0.38, 0.18, 0.22),
  pelvisF: new THREE.BoxGeometry(0.36, 0.18, 0.22),
  chestM: new THREE.BoxGeometry(0.44, 0.50, 0.25),
  chestF: new THREE.BoxGeometry(0.35, 0.50, 0.23),
  apron: new THREE.BoxGeometry(0.32, 0.52, 0.04),
  skirt: new THREE.CylinderGeometry(0.18, 0.24, 0.24, 7),
  lapel: new THREE.BoxGeometry(0.14, 0.42, 0.03),

  // Sculpted head + neck + ears + 3D nose + curved face plate
  neck: new THREE.CylinderGeometry(0.058, 0.068, 0.12, 8),
  headCranium: new THREE.SphereGeometry(0.138, 12, 10),
  headJawM: new THREE.CylinderGeometry(0.118, 0.098, 0.125, 10),
  headJawF: new THREE.CylinderGeometry(0.112, 0.084, 0.118, 10),
  facePlate: new THREE.CylinderGeometry(0.134, 0.116, 0.175, 10, 1, true, -Math.PI * 0.34, Math.PI * 0.68),
  ear: new THREE.SphereGeometry(0.032, 6, 6),
  earring: new THREE.TorusGeometry(0.022, 0.005, 5, 10),
  noseM: new THREE.ConeGeometry(0.024, 0.052, 5),
  noseF: new THREE.ConeGeometry(0.019, 0.042, 5),

  // Varied stylized NYC hair shapes
  hairCap: new THREE.SphereGeometry(0.148, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.58),
  hairBangSwept: new THREE.BoxGeometry(0.24, 0.062, 0.09),
  hairLongBack: new THREE.BoxGeometry(0.27, 0.36, 0.10),
  hairSideLock: new THREE.CylinderGeometry(0.042, 0.034, 0.28, 7),
  hairBobSide: new THREE.BoxGeometry(0.075, 0.22, 0.18),
  hairBobBack: new THREE.BoxGeometry(0.27, 0.22, 0.10),
  hairBun: new THREE.SphereGeometry(0.088, 10, 8),
  hairBand: new THREE.TorusGeometry(0.055, 0.012, 5, 10),
  hairPonytail: new THREE.ConeGeometry(0.072, 0.30, 8),
  hairCurlPuff: new THREE.DodecahedronGeometry(0.095, 0),
  hairQuiff: new THREE.BoxGeometry(0.19, 0.088, 0.22),
  hairSideTrim: new THREE.BoxGeometry(0.045, 0.12, 0.18),
  hairBackShort: new THREE.BoxGeometry(0.24, 0.14, 0.07),
  hairManBun: new THREE.SphereGeometry(0.058, 8, 6),
  beanieCap: new THREE.SphereGeometry(0.154, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.56),
  beanieCuff: new THREE.TorusGeometry(0.144, 0.026, 6, 14),

  // Arms & upgraded sculpted hands (wrist cuff + palm + fingers + thumb!)
  upperArm: new THREE.BoxGeometry(0.11, 0.30, 0.11),
  forearm: new THREE.CylinderGeometry(0.048, 0.041, 0.24, 8),
  wristCuff: new THREE.CylinderGeometry(0.053, 0.051, 0.045, 8),
  handPalm: new THREE.BoxGeometry(0.078, 0.082, 0.052),
  handFingers: new THREE.BoxGeometry(0.074, 0.058, 0.044),
  handThumb: new THREE.BoxGeometry(0.028, 0.048, 0.028),

  // Legs & upgraded shoes (sneakers / loafers / heels!)
  thigh: new THREE.BoxGeometry(0.13, 0.42, 0.13),
  shin: new THREE.BoxGeometry(0.11, 0.39, 0.11),
  shoeUpper: new THREE.BoxGeometry(0.118, 0.068, 0.20),
  shoeToe: new THREE.SphereGeometry(0.058, 8, 6),
  shoeSole: new THREE.BoxGeometry(0.126, 0.032, 0.245),
  shoeTongue: new THREE.BoxGeometry(0.084, 0.042, 0.06),
  shoeLace: new THREE.BoxGeometry(0.072, 0.012, 0.07),
  heelBlock: new THREE.BoxGeometry(0.048, 0.065, 0.048),
  heelFront: new THREE.BoxGeometry(0.106, 0.048, 0.175),
  heelSole: new THREE.BoxGeometry(0.11, 0.018, 0.185)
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
  const shoeColor = opts.shoeColor ?? pick(isWoman ? SHOE_COLORS_F : SNEAKER_COLORS_M, 9);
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

  // ==================== SCULPTED HEAD, NECK, FACE & HAIRSTYLE ====================
  const head = new THREE.Group();
  head.position.y = chestH + 0.04;
  torso.add(head);

  // Smooth cylindrical neck connecting torso collar to head
  const neck = new THREE.Mesh(G.neck, matSkin);
  neck.position.set(0, 0.035, 0);
  head.add(neck);

  // Sculpted rounded cranium + tapered jawline
  const cranium = new THREE.Mesh(G.headCranium, matSkin);
  cranium.position.set(0, 0.225, 0);
  cranium.scale.set(0.96, 1.04, 0.98);
  head.add(cranium);

  const jaw = new THREE.Mesh(isWoman ? G.headJawF : G.headJawM, matSkin);
  jaw.position.set(0, 0.148, 0.008);
  head.add(jaw);

  // Expressive curved front face texture (eyes, iris, catchlights, brows, lips, optional facial hair!)
  const faceVariant = seed % 6;
  const faceMesh = new THREE.Mesh(G.facePlate, getFaceMaterial(skinColor, hairColor, isWoman, faceVariant));
  faceMesh.position.set(0, 0.195, 0.008);
  head.add(faceMesh);

  // Subtle 3D nose protruding cleanly on front face
  const nose = new THREE.Mesh(isWoman ? G.noseF : G.noseM, matSkin);
  nose.rotation.x = Math.PI * 0.42;
  nose.position.set(0, 0.184, 0.132);
  head.add(nose);

  // Left & Right Ears (+ optional gold hoop earrings on women!)
  for (const sgn of [-1, 1]) {
    const ear = new THREE.Mesh(G.ear, matSkin);
    ear.scale.set(0.55, 1.05, 0.78);
    ear.position.set(sgn * 0.128, 0.195, -0.005);
    head.add(ear);
    if (isWoman && seed % 5 !== 0) {
      const hoop = new THREE.Mesh(G.earring, matGold);
      hoop.position.set(sgn * 0.136, 0.158, 0.005);
      hoop.rotation.y = Math.PI / 2;
      head.add(hoop);
    }
  }

  // Varied NYC Hairstyles (5 distinct styles for women, 5 for men; crown sits below y=0.36 so fedoras still fit cleanly!)
  const hairStyle = seed % 5;
  const hairCap = new THREE.Mesh(G.hairCap, matHair);
  hairCap.position.set(0, 0.232, -0.008);
  hairCap.scale.set(0.98, 0.96, 1.01);

  if (isWoman) {
    if (hairStyle === 0) {
      // 1. Long Flowing Manhattan Waves + Side-Swept Bangs + Framing Locks
      head.add(hairCap);
      const back = new THREE.Mesh(G.hairLongBack, matHair);
      back.position.set(0, 0.11, -0.118);
      head.add(back);
      for (const sgn of [-1, 1]) {
        const lock = new THREE.Mesh(G.hairSideLock, matHair);
        lock.position.set(sgn * 0.122, 0.12, 0.02);
        lock.rotation.z = sgn * 0.08;
        head.add(lock);
      }
      const bang = new THREE.Mesh(G.hairBangSwept, matHair);
      bang.position.set(0.015, 0.305, 0.082);
      bang.rotation.z = -0.14;
      head.add(bang);
    } else if (hairStyle === 1) {
      // 2. Sleek High Ponytail with Gold Hair Band
      head.add(hairCap);
      const band = new THREE.Mesh(G.hairBand, matGold);
      band.position.set(0, 0.285, -0.145);
      band.rotation.x = 0.55;
      head.add(band);
      const pony = new THREE.Mesh(G.hairPonytail, matHair);
      pony.position.set(0, 0.17, -0.215);
      pony.rotation.x = -0.35;
      head.add(pony);
      const bang = new THREE.Mesh(G.hairBangSwept, matHair);
      bang.position.set(-0.015, 0.302, 0.08);
      bang.rotation.z = 0.10;
      head.add(bang);
    } else if (hairStyle === 2) {
      // 3. Chic SoHo Jawline Bob
      head.add(hairCap);
      const bobBack = new THREE.Mesh(G.hairBobBack, matHair);
      bobBack.position.set(0, 0.17, -0.112);
      head.add(bobBack);
      for (const sgn of [-1, 1]) {
        const side = new THREE.Mesh(G.hairBobSide, matHair);
        side.position.set(sgn * 0.125, 0.18, -0.015);
        head.add(side);
      }
      const fringe = new THREE.Mesh(G.hairBangSwept, matHair);
      fringe.position.set(0, 0.305, 0.085);
      head.add(fringe);
    } else if (hairStyle === 3) {
      // 4. Glamorous High Top Bun with Gold Band
      head.add(hairCap);
      const bun = new THREE.Mesh(G.hairBun, matHair);
      bun.position.set(0, 0.405, -0.045);
      head.add(bun);
      const band = new THREE.Mesh(G.hairBand, matGold);
      band.position.set(0, 0.365, -0.045);
      band.rotation.x = Math.PI / 2;
      head.add(band);
      for (const sgn of [-1, 1]) {
        const wisp = new THREE.Mesh(G.hairSideLock, matHair);
        wisp.scale.set(0.55, 0.55, 0.55);
        wisp.position.set(sgn * 0.118, 0.19, 0.052);
        head.add(wisp);
      }
    } else {
      // 5. Voluminous Midtown Curls / Halo Afro
      head.add(hairCap);
      const puffOffsets = [
        [0, 0.34, -0.02], [-0.11, 0.30, -0.02], [0.11, 0.30, -0.02],
        [-0.14, 0.21, -0.04], [0.14, 0.21, -0.04], [0, 0.25, -0.13],
        [-0.09, 0.17, -0.11], [0.09, 0.17, -0.11]
      ];
      for (const [px, py, pz] of puffOffsets) {
        const puff = new THREE.Mesh(G.hairCurlPuff, matHair);
        puff.position.set(px, py, pz);
        head.add(puff);
      }
    }
  } else {
    if (hairStyle === 0) {
      // 1. Classic NYC Fade + Swept Quiff
      head.add(hairCap);
      const quiff = new THREE.Mesh(G.hairQuiff, matHair);
      quiff.position.set(0, 0.348, 0.032);
      quiff.rotation.x = -0.18;
      head.add(quiff);
      const back = new THREE.Mesh(G.hairBackShort, matHair);
      back.position.set(0, 0.225, -0.122);
      head.add(back);
    } else if (hairStyle === 1) {
      // 2. Slick Midtown Side-Part
      head.add(hairCap);
      const partTop = new THREE.Mesh(G.hairQuiff, matHair);
      partTop.scale.set(1.08, 0.72, 1.04);
      partTop.position.set(0.015, 0.335, 0.005);
      partTop.rotation.z = -0.12;
      head.add(partTop);
      for (const sgn of [-1, 1]) {
        const side = new THREE.Mesh(G.hairSideTrim, matHair);
        side.position.set(sgn * 0.126, 0.24, -0.025);
        head.add(side);
      }
      const back = new THREE.Mesh(G.hairBackShort, matHair);
      back.position.set(0, 0.22, -0.122);
      head.add(back);
    } else if (hairStyle === 2) {
      // 3. Textured Curly Crown Fade
      head.add(hairCap);
      for (const [px, py, pz] of [[0, 0.345, 0.02], [-0.075, 0.33, -0.01], [0.075, 0.33, -0.01], [0, 0.32, -0.08]]) {
        const puff = new THREE.Mesh(G.hairCurlPuff, matHair);
        puff.scale.set(0.82, 0.68, 0.82);
        puff.position.set(px, py, pz);
        head.add(puff);
      }
    } else if (hairStyle === 3) {
      // 4. Swept Flow + Small Man-Bun
      head.add(hairCap);
      const back = new THREE.Mesh(G.hairBackShort, matHair);
      back.position.set(0, 0.23, -0.12);
      head.add(back);
      const knot = new THREE.Mesh(G.hairManBun, matHair);
      knot.position.set(0, 0.29, -0.165);
      head.add(knot);
    } else {
      // 5. Crisp Buzz Fade (or stylish Midtown Beanie on non-bartender street men!)
      if (!isBartender && seed % 2 === 0 && !opts.noHat) {
        const matBeanie = getLambert(pick([0x212430, 0x7a1e28, 0x1e4d3a, 0x3b4861], 11));
        const bCap = new THREE.Mesh(G.beanieCap, matBeanie);
        bCap.position.set(0, 0.242, -0.008);
        head.add(bCap);
        const bCuff = new THREE.Mesh(G.beanieCuff, matBeanie);
        bCuff.rotation.x = Math.PI / 2;
        bCuff.position.set(0, 0.285, -0.006);
        head.add(bCuff);
      } else {
        head.add(hairCap);
        const back = new THREE.Mesh(G.hairBackShort, matHair);
        back.scale.set(0.95, 0.72, 0.85);
        back.position.set(0, 0.24, -0.118);
        head.add(back);
      }
    }
  }

  // ==================== ARMS + SCULPTED HANDS (PALM, FINGERS & THUMB!) ====================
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

    // Subtle sleeve cuff at elbow transition
    const cuff = new THREE.Mesh(G.wristCuff, matTop);
    cuff.position.y = -0.02;
    elbow.add(cuff);

    const forearm = new THREE.Mesh(G.forearm, matSkin);
    forearm.position.y = -0.125;
    elbow.add(forearm);

    // Sculpted Hand (palm + curled fingers + inner thumb!)
    const hand = new THREE.Group();
    hand.position.set(0, -0.265, 0.005);
    elbow.add(hand);

    const palm = new THREE.Mesh(G.handPalm, matSkin);
    hand.add(palm);

    const fingers = new THREE.Mesh(G.handFingers, matSkin);
    fingers.position.set(0, -0.054, 0.010);
    fingers.rotation.x = -0.22;
    hand.add(fingers);

    const thumb = new THREE.Mesh(G.handThumb, matSkin);
    thumb.position.set(-sgn * 0.044, -0.012, 0.024);
    thumb.rotation.z = sgn * 0.32;
    thumb.rotation.x = -0.18;
    hand.add(thumb);

    return { shoulder, elbow, hand };
  };

  // ==================== LEGS + UPGRADED NYC SHOES (SNEAKERS / BOOTS / HEELS!) ====================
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
    shin.position.y = -0.185;
    knee.add(shin);

    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.40, 0.04);
    knee.add(shoeGroup);

    const wearHeels = isWoman && (seed % 3 !== 0);
    if (wearHeels) {
      // Sleek Manhattan Heels / Dress Pumps
      const vamp = new THREE.Mesh(G.heelFront, matShoe);
      vamp.position.set(0, 0.012, 0.02);
      shoeGroup.add(vamp);
      const toe = new THREE.Mesh(G.shoeToe, matShoe);
      toe.scale.set(0.88, 0.50, 1.05);
      toe.position.set(0, 0.004, 0.105);
      shoeGroup.add(toe);
      const sole = new THREE.Mesh(G.heelSole, matSoleDark);
      sole.position.set(0, -0.022, 0.032);
      shoeGroup.add(sole);
      const heel = new THREE.Mesh(G.heelBlock, matShoe);
      heel.position.set(0, -0.008, -0.056);
      shoeGroup.add(heel);
    } else {
      // Fresh NYC Sneakers / Leather Boots (rounded toe cap + white/dark midsole + tongue & laces!)
      const isSneaker = (seed % 2 === 0);
      const upper = new THREE.Mesh(G.shoeUpper, matShoe);
      upper.position.set(0, 0.010, 0.0);
      shoeGroup.add(upper);

      const toe = new THREE.Mesh(G.shoeToe, matShoe);
      toe.scale.set(1.0, 0.62, 1.05);
      toe.position.set(0, 0.002, 0.095);
      shoeGroup.add(toe);

      const sole = new THREE.Mesh(G.shoeSole, isSneaker ? matSoleWhite : matSoleDark);
      sole.position.set(0, -0.028, 0.018);
      shoeGroup.add(sole);

      const tongue = new THREE.Mesh(G.shoeTongue, matShoe);
      tongue.position.set(0, 0.046, 0.012);
      tongue.rotation.x = 0.25;
      shoeGroup.add(tongue);

      if (isSneaker) {
        const lace = new THREE.Mesh(G.shoeLace, matLace);
        lace.position.set(0, 0.046, 0.048);
        shoeGroup.add(lace);
      }
    }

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
