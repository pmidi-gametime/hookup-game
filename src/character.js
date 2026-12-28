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
const LIP_COLORS_F = [0xc94a6a, 0xb83254, 0xd96b7e, 0xa8384c, 0xc95b72];
const MEN_ACCENT_COLORS = [0xdba948, 0xc83e52, 0x48a9c5, 0xe8ebf2, 0x3b8c6e, 0x9b5de5];
const HAT_COLORS = [0x212430, 0x7a1e28, 0x1e4d3a, 0x3b4861, 0x1b2b4a, 0x8f1d2c, 0x7a4e1e];

export function randomizeCharacterPart(part, gender, prevApp = null) {
  const isWoman = gender === "woman";
  const pickRand = (arr, exclude = null) => {
    const pool = exclude !== null ? arr.filter((x) => x !== exclude) : arr;
    const src = pool.length ? pool : arr;
    return src[Math.floor(Math.random() * src.length)];
  };

  if (part === "hair") {
    const styles = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const hairStyle = pickRand(styles, prevApp ? prevApp.hairStyle : null);
    const hairColor = pickRand(HAIR_COLORS, prevApp ? prevApp.hairColor : null);
    const hatColor = pickRand(HAT_COLORS);
    return { hairStyle, hairColor, hatColor };
  }

  if (part === "style") {
    const topColor = pickRand(isWoman ? TOP_COLORS_F : TOP_COLORS_M, prevApp ? prevApp.topColor : null);
    const bottomColor = pickRand(BOTTOM_COLORS, prevApp ? prevApp.bottomColor : null);
    if (isWoman) {
      const hasEarrings = prevApp ? !prevApp.hasEarrings : Math.random() < 0.6;
      const lipColor = pickRand(LIP_COLORS_F);
      return { hasEarrings, lipColor, topColor, bottomColor };
    }
    // Men: guarantee a different facial hair style (0 = Clean Shaven, 1 = Trimmed Beard, 2 = Goatee & Stache) + fresh outfit/accent!
    const prevFh = prevApp ? (prevApp.facialHair === 1 || prevApp.facialHair === 2 ? prevApp.facialHair : 0) : null;
    const facialHair = pickRand([0, 1, 2], prevFh);
    const accentColor = pickRand(MEN_ACCENT_COLORS, prevApp ? prevApp.accentColor : null);
    return { facialHair, topColor, bottomColor, accentColor };
  }

  if (part === "shoes") {
    if (isWoman) {
      // Cycle/randomize across Manhattan Heels, NYC Sneakers, City Boots + fresh shoe color!
      const prevMode = prevApp ? (prevApp.wearHeels ? "heels" : (prevApp.isSneaker ? "sneaker" : "boot")) : null;
      const nextMode = pickRand(["heels", "sneaker", "boot"], prevMode);
      const shoeColor = pickRand(SHOE_COLORS_F, prevApp ? prevApp.shoeColor : null);
      return {
        wearHeels: nextMode === "heels",
        isSneaker: nextMode === "sneaker",
        shoeColor
      };
    }
    const isSneaker = prevApp ? !prevApp.isSneaker : Math.random() < 0.5;
    const shoeColor = pickRand(SNEAKER_COLORS_M, prevApp ? prevApp.shoeColor : null);
    return { wearHeels: false, isSneaker, shoeColor };
  }

  return {};
}
const WOMAN_HAIR_NAMES = [
  "Long Flowing Waves",
  "Sleek High Ponytail",
  "SoHo Jawline Bob",
  "Glam Top Bun",
  "Curly Halo",
  "Twin Space Buns",
  "Side-Swept Braid",
  "Half-Up Half-Down",
  "Asymmetrical Pixie"
];
const MAN_HAIR_NAMES = [
  "NYC Fade & Quiff",
  "Midtown Side-Part",
  "Curly Top Fade",
  "Swept Man-Bun",
  "Knit Beanie",
  "Bold Mohawk",
  "Surfer Flow",
  "High Flat-Top",
  "Backwards Cap"
];

const matPool = new Map();
function getLambert(color) {
  let m = matPool.get(color);
  if (!m) {
    m = new THREE.MeshLambertMaterial({ color });
    matPool.set(color, m);
  }
  return m;
}
function shadeInt(hex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

const matEyeWhite = new THREE.MeshBasicMaterial({ color: 0xf8fbff });
const matEyePupil = new THREE.MeshBasicMaterial({ color: 0x11131a });
const matEyeGlint = new THREE.MeshBasicMaterial({ color: 0xffffff });
const matMouthM = new THREE.MeshLambertMaterial({ color: 0x5c2c22 });
const matBlushF = new THREE.MeshLambertMaterial({ color: 0xe6849a });
const matGold = new THREE.MeshLambertMaterial({ color: 0xefd06b, emissive: 0x523b08, emissiveIntensity: 0.25 });
const matSoleWhite = getLambert(0xf0f2f7);
const matSoleDark = getLambert(0x161820);
const matLace = getLambert(0xe2e6f0);

// Shared stylized low-poly arcade geometries (cohesive with body, ultra-low draw calls!)
const G = {
  pelvisM: new THREE.BoxGeometry(0.38, 0.18, 0.22),
  pelvisF: new THREE.BoxGeometry(0.36, 0.18, 0.22),
  chestM: new THREE.BoxGeometry(0.44, 0.50, 0.25),
  chestF: new THREE.BoxGeometry(0.35, 0.50, 0.23),
  apron: new THREE.BoxGeometry(0.32, 0.52, 0.04),
  skirt: new THREE.CylinderGeometry(0.18, 0.24, 0.24, 7),
  lapel: new THREE.BoxGeometry(0.14, 0.42, 0.03),

  // Crisp cohesive stylized head + short neck + sculpted 3D facial features
  neck: new THREE.CylinderGeometry(0.056, 0.064, 0.065, 8),
  headM: new THREE.BoxGeometry(0.245, 0.26, 0.24),
  headF: new THREE.BoxGeometry(0.228, 0.248, 0.228),
  ear: new THREE.BoxGeometry(0.032, 0.062, 0.042),
  earring: new THREE.TorusGeometry(0.018, 0.005, 5, 10),
  eyeWhite: new THREE.BoxGeometry(0.048, 0.036, 0.010),
  eyePupil: new THREE.BoxGeometry(0.025, 0.028, 0.012),
  eyeGlint: new THREE.BoxGeometry(0.010, 0.010, 0.012),
  lashWing: new THREE.BoxGeometry(0.018, 0.010, 0.010),
  browM: new THREE.BoxGeometry(0.056, 0.016, 0.014),
  browF: new THREE.BoxGeometry(0.050, 0.012, 0.012),
  noseM: new THREE.BoxGeometry(0.028, 0.040, 0.024),
  noseF: new THREE.BoxGeometry(0.022, 0.032, 0.020),
  mouthM: new THREE.BoxGeometry(0.066, 0.015, 0.012),
  lipsF: new THREE.BoxGeometry(0.062, 0.022, 0.014),
  blush: new THREE.BoxGeometry(0.034, 0.016, 0.008),
  beardChin: new THREE.BoxGeometry(0.252, 0.072, 0.062),
  mustache: new THREE.BoxGeometry(0.088, 0.018, 0.016),
  goatee: new THREE.BoxGeometry(0.076, 0.046, 0.020),

  // Crisp stylized hairstyles (sit cleanly ABOVE brows/eyes — never cover the face!)
  hairCrownM: new THREE.BoxGeometry(0.268, 0.074, 0.266),
  hairCrownF: new THREE.BoxGeometry(0.252, 0.072, 0.252),
  hairBang: new THREE.BoxGeometry(0.19, 0.036, 0.042),
  hairLongBack: new THREE.BoxGeometry(0.258, 0.35, 0.085),
  hairSidePanel: new THREE.BoxGeometry(0.048, 0.26, 0.12),
  hairBobSide: new THREE.BoxGeometry(0.048, 0.19, 0.15),
  hairBobBack: new THREE.BoxGeometry(0.258, 0.21, 0.085),
  hairBun: new THREE.BoxGeometry(0.115, 0.095, 0.115),
  hairBand: new THREE.TorusGeometry(0.052, 0.012, 5, 10),
  hairPonytail: new THREE.BoxGeometry(0.092, 0.24, 0.085),
  hairCurlBlock: new THREE.BoxGeometry(0.095, 0.085, 0.095),
  hairQuiff: new THREE.BoxGeometry(0.19, 0.062, 0.14),
  hairSideFade: new THREE.BoxGeometry(0.032, 0.095, 0.18),
  hairBackM: new THREE.BoxGeometry(0.252, 0.145, 0.062),
  hairManBun: new THREE.BoxGeometry(0.072, 0.068, 0.072),
  beanieTop: new THREE.BoxGeometry(0.268, 0.105, 0.262),
  beanieRim: new THREE.BoxGeometry(0.282, 0.044, 0.278),
  spaceBun: new THREE.BoxGeometry(0.088, 0.082, 0.088),
  sideBraid: new THREE.BoxGeometry(0.066, 0.29, 0.066),
  pixieSwoop: new THREE.BoxGeometry(0.18, 0.056, 0.15),
  mohawkRidge: new THREE.BoxGeometry(0.074, 0.095, 0.275),
  flatTopBlock: new THREE.BoxGeometry(0.248, 0.115, 0.244),
  capCrown: new THREE.BoxGeometry(0.266, 0.088, 0.262),
  capBrim: new THREE.BoxGeometry(0.21, 0.022, 0.125),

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
  const seed = opts.seed ?? Math.floor(Math.random() * 100000);
  const hash = (salt) => (Math.imul(seed + salt * 7919, 2654435761) >>> 0);
  const pick = (arr, salt = 0) => arr[hash(salt) % arr.length];

  const skinColor = opts.skinColor ?? pick(SKIN_TONES, 1);
  const hairColor = opts.hairColor ?? pick(HAIR_COLORS, 3);
  const topColor = opts.topColor ?? pick(isWoman ? TOP_COLORS_F : TOP_COLORS_M, 5);
  const bottomColor = opts.bottomColor ?? pick(BOTTOM_COLORS, 7);
  const shoeColor = opts.shoeColor ?? pick(isWoman ? SHOE_COLORS_F : SNEAKER_COLORS_M, 9);
  const isBartender = !!opts.isBartender;

  const matSkin = getLambert(skinColor);
  const matNose = getLambert(shadeInt(skinColor, 0.90));
  const matHair = getLambert(hairColor);
  const matTop = getLambert(isBartender ? 0x181a24 : topColor);
  const matBottom = getLambert(bottomColor);
  const matShoe = getLambert(shoeColor);
  const accentColor = opts.accentColor ?? (isBartender ? 0xf2f2f2 : pick(MEN_ACCENT_COLORS, 13));
  const matAccent = getLambert(accentColor);

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const hips = new THREE.Group();
  hips.position.y = 0.935;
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

  // ==================== CLEAN COHESIVE HEAD, 3D FACE & HAIRSTYLE ====================
  const head = new THREE.Group();
  head.position.y = chestH + 0.015;
  torso.add(head);

  const headHalfD = isWoman ? 0.114 : 0.120;
  const headHalfW = isWoman ? 0.114 : 0.1225;

  // Short sturdy neck connecting torso cleanly to chin
  const neck = new THREE.Mesh(G.neck, matSkin);
  neck.position.set(0, 0.026, 0);
  head.add(neck);

  // Stylized geometric head (matches body silhouette cleanly!)
  const skull = new THREE.Mesh(isWoman ? G.headF : G.headM, matSkin);
  skull.position.set(0, 0.168, 0);
  head.add(skull);

  // Clean 3D Ears (+ gold hoop earrings on women!)
  const hasEarrings = isWoman && (typeof opts.hasEarrings === "boolean" ? opts.hasEarrings : (hash(15) % 4 !== 0));
  for (const sgn of [-1, 1]) {
    const ear = new THREE.Mesh(G.ear, matSkin);
    ear.position.set(sgn * (headHalfW + 0.012), 0.165, -0.005);
    head.add(ear);
    if (hasEarrings) {
      const hoop = new THREE.Mesh(G.earring, matGold);
      hoop.position.set(sgn * (headHalfW + 0.020), 0.128, 0.004);
      hoop.rotation.y = Math.PI / 2;
      head.add(hoop);
    }
  }

  // Crisp 3D Eyes (sclera + dark pupil + white sparkle glint + subtle lashes for women)
  const eyeY = 0.184;
  const eyeX = isWoman ? 0.050 : 0.054;
  for (const sgn of [-1, 1]) {
    const ew = new THREE.Mesh(G.eyeWhite, matEyeWhite);
    ew.position.set(sgn * eyeX, eyeY, headHalfD + 0.004);
    head.add(ew);

    const ep = new THREE.Mesh(G.eyePupil, matEyePupil);
    ep.position.set(sgn * eyeX, eyeY - 0.001, headHalfD + 0.007);
    head.add(ep);

    const eg = new THREE.Mesh(G.eyeGlint, matEyeGlint);
    eg.position.set(sgn * eyeX - 0.007, eyeY + 0.007, headHalfD + 0.010);
    head.add(eg);

    if (isWoman) {
      const lash = new THREE.Mesh(G.lashWing, matEyePupil);
      lash.position.set(sgn * (eyeX + 0.026), eyeY + 0.014, headHalfD + 0.006);
      lash.rotation.z = sgn * 0.25;
      head.add(lash);
    }

    // Eyebrows cleanly above eyes (never overlapped by hair!)
    const brow = new THREE.Mesh(isWoman ? G.browF : G.browM, matHair);
    brow.position.set(sgn * eyeX, eyeY + 0.036, headHalfD + 0.007);
    brow.rotation.z = sgn * (seed % 2 === 0 ? -0.08 : 0.05);
    head.add(brow);
  }

  // Subtle 3D Nose
  const nose = new THREE.Mesh(isWoman ? G.noseF : G.noseM, matNose);
  nose.position.set(0, 0.148, headHalfD + 0.011);
  head.add(nose);

  // Clean 3D Mouth / Rosy Lips (+ optional blush on women & trimmed beard/goatee on men)
  const facialHair = isWoman ? 0 : (Number.isFinite(opts.facialHair) ? opts.facialHair : (hash(17) % 5));
  let facialHairName = isWoman ? (hasEarrings ? "Gold Hoops" : "Minimalist") : "Clean Shaven";
  if (isWoman) {
    const matLip = getLambert(opts.lipColor ?? pick(LIP_COLORS_F, 2));
    const lips = new THREE.Mesh(G.lipsF, matLip);
    lips.position.set(0, 0.098, headHalfD + 0.005);
    head.add(lips);
    for (const sgn of [-1, 1]) {
      const bl = new THREE.Mesh(G.blush, matBlushF);
      bl.position.set(sgn * 0.068, 0.138, headHalfD + 0.002);
      head.add(bl);
    }
  } else {
    if (facialHair === 1) {
      facialHairName = "Trimmed Beard";
      // Crisp trimmed NYC beard + mustache
      const beard = new THREE.Mesh(G.beardChin, matHair);
      beard.position.set(0, 0.072, headHalfD - 0.020);
      head.add(beard);
      const stache = new THREE.Mesh(G.mustache, matHair);
      stache.position.set(0, 0.114, headHalfD + 0.008);
      head.add(stache);
    } else if (facialHair === 2) {
      facialHairName = "Goatee & Stache";
      // Neat goatee + mustache
      const goatee = new THREE.Mesh(G.goatee, matHair);
      goatee.position.set(0, 0.084, headHalfD + 0.005);
      head.add(goatee);
      const stache = new THREE.Mesh(G.mustache, matHair);
      stache.position.set(0, 0.116, headHalfD + 0.008);
      head.add(stache);
    }
    const mouth = new THREE.Mesh(G.mouthM, matMouthM);
    mouth.position.set(0, 0.098, headHalfD + 0.009);
    head.add(mouth);
  }

  // ==================== 18 CLEAN GEOMETRIC NYC HAIRSTYLES (9 WOMEN + 9 MEN, ALWAYS CLEAR OF EYES!) ====================
  const hairStyle = Number.isFinite(opts.hairStyle) ? (((opts.hairStyle % 9) + 9) % 9) : (hash(19) % 9);
  const crown = new THREE.Mesh(isWoman ? G.hairCrownF : G.hairCrownM, matHair);
  crown.position.set(0, 0.305, -0.005);

  if (isWoman) {
    if (hairStyle === 0) {
      // 1. Long Flowing Waves + High Side-Swept Bangs
      head.add(crown);
      const back = new THREE.Mesh(G.hairLongBack, matHair);
      back.position.set(0, 0.135, -0.138);
      head.add(back);
      for (const sgn of [-1, 1]) {
        const panel = new THREE.Mesh(G.hairSidePanel, matHair);
        panel.position.set(sgn * 0.124, 0.155, -0.032);
        head.add(panel);
      }
      const bang = new THREE.Mesh(G.hairBang, matHair);
      bang.position.set(0.018, 0.270, 0.106);
      bang.rotation.z = -0.10;
      head.add(bang);
    } else if (hairStyle === 1) {
      // 2. Sleek High Ponytail with Gold Hair Tie (full clean back coverage!)
      head.add(crown);
      const back = new THREE.Mesh(G.hairBackM, matHair);
      back.scale.set(1.0, 1.38, 1.0);
      back.position.set(0, 0.192, -0.125);
      head.add(back);
      const tie = new THREE.Mesh(G.hairBand, matGold);
      tie.position.set(0, 0.265, -0.155);
      tie.rotation.x = 0.5;
      head.add(tie);
      const pony = new THREE.Mesh(G.hairPonytail, matHair);
      pony.position.set(0, 0.170, -0.205);
      pony.rotation.x = -0.28;
      head.add(pony);
    } else if (hairStyle === 2) {
      // 3. Chic SoHo Jawline Bob
      head.add(crown);
      const bobBack = new THREE.Mesh(G.hairBobBack, matHair);
      bobBack.position.set(0, 0.190, -0.134);
      head.add(bobBack);
      for (const sgn of [-1, 1]) {
        const side = new THREE.Mesh(G.hairBobSide, matHair);
        side.position.set(sgn * 0.124, 0.195, -0.025);
        head.add(side);
      }
      const bang = new THREE.Mesh(G.hairBang, matHair);
      bang.position.set(0, 0.272, 0.105);
      head.add(bang);
    } else if (hairStyle === 3) {
      // 4. Glamorous High Top Bun with Gold Band (full clean back coverage!)
      head.add(crown);
      const back = new THREE.Mesh(G.hairBackM, matHair);
      back.scale.set(1.0, 1.38, 1.0);
      back.position.set(0, 0.192, -0.125);
      head.add(back);
      const bun = new THREE.Mesh(G.hairBun, matHair);
      bun.position.set(0, 0.375, -0.035);
      head.add(bun);
      const band = new THREE.Mesh(G.hairBand, matGold);
      band.position.set(0, 0.342, -0.035);
      band.rotation.x = Math.PI / 2;
      head.add(band);
    } else if (hairStyle === 4) {
      // 5. Stylized Curly Halo (full lush curl coverage across crown, sides & ENTIRE back!)
      head.add(crown);
      const backBase = new THREE.Mesh(G.hairBobBack, matHair);
      backBase.position.set(0, 0.192, -0.130);
      head.add(backBase);
      const curlCoords = [
        [0, 0.352, -0.01], [-0.095, 0.335, -0.02], [0.095, 0.335, -0.02],
        [-0.135, 0.245, -0.045], [0.135, 0.245, -0.045],
        [-0.130, 0.165, -0.065], [0.130, 0.165, -0.065],
        [-0.095, 0.255, -0.138], [0, 0.258, -0.145], [0.095, 0.255, -0.138],
        [-0.092, 0.162, -0.136], [0, 0.160, -0.142], [0.092, 0.162, -0.136]
      ];
      for (const [cx, cy, cz] of curlCoords) {
        const cb = new THREE.Mesh(G.hairCurlBlock, matHair);
        cb.position.set(cx, cy, cz);
        head.add(cb);
      }
    } else if (hairStyle === 5) {
      // 6. Playful Twin Space Buns with Gold Bands (full clean back coverage!)
      head.add(crown);
      const back = new THREE.Mesh(G.hairBackM, matHair);
      back.scale.set(1.0, 1.38, 1.0);
      back.position.set(0, 0.192, -0.125);
      head.add(back);
      for (const sgn of [-1, 1]) {
        const sb = new THREE.Mesh(G.spaceBun, matHair);
        sb.position.set(sgn * 0.118, 0.365, -0.025);
        head.add(sb);
        const band = new THREE.Mesh(G.hairBand, matGold);
        band.scale.set(0.85, 0.85, 0.85);
        band.position.set(sgn * 0.112, 0.335, -0.025);
        band.rotation.x = Math.PI / 2;
        head.add(band);
      }
    } else if (hairStyle === 6) {
      // 7. Side-Swept Long Braid draped cleanly over one shoulder!
      head.add(crown);
      const back = new THREE.Mesh(G.hairBobBack, matHair);
      back.position.set(0, 0.200, -0.130);
      head.add(back);
      const sideSign = hash(23) % 2 === 0 ? 1 : -1;
      const braid = new THREE.Mesh(G.sideBraid, matHair);
      braid.position.set(sideSign * 0.142, 0.105, 0.015);
      braid.rotation.z = sideSign * 0.12;
      head.add(braid);
      const tie = new THREE.Mesh(G.hairBand, matGold);
      tie.scale.set(0.68, 0.68, 0.68);
      tie.position.set(sideSign * 0.155, -0.015, 0.018);
      tie.rotation.x = Math.PI / 2;
      head.add(tie);
      const bang = new THREE.Mesh(G.hairBang, matHair);
      bang.position.set(-sideSign * 0.02, 0.272, 0.105);
      bang.rotation.z = sideSign * 0.12;
      head.add(bang);
    } else if (hairStyle === 7) {
      // 8. Half-Up Half-Down (Long Back Waves + Cute Top Half-Bun!)
      head.add(crown);
      const back = new THREE.Mesh(G.hairLongBack, matHair);
      back.position.set(0, 0.135, -0.138);
      head.add(back);
      const halfBun = new THREE.Mesh(G.spaceBun, matHair);
      halfBun.position.set(0, 0.372, -0.042);
      head.add(halfBun);
      const band = new THREE.Mesh(G.hairBand, matGold);
      band.scale.set(0.85, 0.85, 0.85);
      band.position.set(0, 0.340, -0.042);
      band.rotation.x = Math.PI / 2;
      head.add(band);
    } else {
      // 9. Chic Asymmetrical Pixie Cut + Bold Side Swoop!
      head.add(crown);
      const swoop = new THREE.Mesh(G.pixieSwoop, matHair);
      swoop.position.set(0.035, 0.335, 0.045);
      swoop.rotation.z = -0.18;
      swoop.rotation.x = -0.10;
      head.add(swoop);
      const back = new THREE.Mesh(G.hairBackM, matHair);
      back.scale.set(0.98, 1.25, 0.95);
      back.position.set(0, 0.198, -0.125);
      head.add(back);
    }
  } else {
    if (hairStyle === 0) {
      // 1. Classic NYC Fade + Swept Quiff
      head.add(crown);
      const quiff = new THREE.Mesh(G.hairQuiff, matHair);
      quiff.position.set(0, 0.342, 0.045);
      quiff.rotation.x = -0.16;
      head.add(quiff);
      const back = new THREE.Mesh(G.hairBackM, matHair);
      back.position.set(0, 0.222, -0.136);
      head.add(back);
    } else if (hairStyle === 1) {
      // 2. Slick Midtown Side-Part
      head.add(crown);
      for (const sgn of [-1, 1]) {
        const side = new THREE.Mesh(G.hairSideFade, matHair);
        side.position.set(sgn * 0.128, 0.252, -0.028);
        head.add(side);
      }
      const back = new THREE.Mesh(G.hairBackM, matHair);
      back.position.set(0, 0.222, -0.136);
      head.add(back);
    } else if (hairStyle === 2) {
      // 3. Short Textured Curly Top + Fade
      head.add(crown);
      for (const [cx, cy, cz] of [[0, 0.348, 0.02], [-0.075, 0.342, -0.015], [0.075, 0.342, -0.015], [0, 0.338, -0.075]]) {
        const cb = new THREE.Mesh(G.hairCurlBlock, matHair);
        cb.scale.set(0.82, 0.62, 0.82);
        cb.position.set(cx, cy, cz);
        head.add(cb);
      }
      const back = new THREE.Mesh(G.hairBackM, matHair);
      back.scale.set(1, 0.75, 1);
      back.position.set(0, 0.238, -0.134);
      head.add(back);
    } else if (hairStyle === 3) {
      // 4. Swept Crown + Small Man-Bun
      head.add(crown);
      const back = new THREE.Mesh(G.hairBackM, matHair);
      back.position.set(0, 0.225, -0.136);
      head.add(back);
      const knot = new THREE.Mesh(G.hairManBun, matHair);
      knot.position.set(0, 0.278, -0.175);
      head.add(knot);
    } else if (hairStyle === 4) {
      // 5. Neat Short Crop (or Midtown Knit Beanie sitting cleanly ABOVE brows!)
      if (!isBartender && !opts.noHat) {
        const matBeanie = getLambert(opts.hatColor ?? pick([0x212430, 0x7a1e28, 0x1e4d3a, 0x3b4861], 11));
        const bTop = new THREE.Mesh(G.beanieTop, matBeanie);
        bTop.position.set(0, 0.322, -0.008);
        head.add(bTop);
        const bRim = new THREE.Mesh(G.beanieRim, matBeanie);
        bRim.position.set(0, 0.275, -0.005);
        head.add(bRim);
      } else {
        head.add(crown);
        const back = new THREE.Mesh(G.hairBackM, matHair);
        back.scale.set(1, 0.72, 0.9);
        back.position.set(0, 0.242, -0.132);
        head.add(back);
      }
    } else if (hairStyle === 5) {
      // 6. Bold NYC Mohawk / Fauxhawk!
      const ridge = new THREE.Mesh(G.mohawkRidge, matHair);
      ridge.position.set(0, 0.335, -0.01);
      head.add(ridge);
      const backTail = new THREE.Mesh(G.mohawkRidge, matHair);
      backTail.scale.set(0.85, 0.85, 0.45);
      backTail.position.set(0, 0.245, -0.138);
      head.add(backTail);
    } else if (hairStyle === 6) {
      // 7. Long Rock / Surfer Flow!
      head.add(crown);
      const longBack = new THREE.Mesh(G.hairBobBack, matHair);
      longBack.position.set(0, 0.178, -0.138);
      head.add(longBack);
      for (const sgn of [-1, 1]) {
        const wave = new THREE.Mesh(G.hairBobSide, matHair);
        wave.position.set(sgn * 0.132, 0.185, -0.025);
        head.add(wave);
      }
    } else if (hairStyle === 7) {
      // 8. Classic NYC High Flat-Top Fade!
      const flatTop = new THREE.Mesh(G.flatTopBlock, matHair);
      flatTop.position.set(0, 0.338, -0.004);
      head.add(flatTop);
      const back = new THREE.Mesh(G.hairBackM, matHair);
      back.scale.set(0.96, 0.65, 0.85);
      back.position.set(0, 0.248, -0.132);
      head.add(back);
    } else {
      // 9. Backwards NYC Baseball Cap (or crisp short buzz if bartender/noHat)
      if (!isBartender && !opts.noHat) {
        const matCap = getLambert(opts.hatColor ?? pick([0x1b2b4a, 0x8f1d2c, 0x1c1e26, 0x20523c, 0x7a4e1e], 29));
        const cap = new THREE.Mesh(G.capCrown, matCap);
        cap.position.set(0, 0.312, -0.005);
        head.add(cap);
        const brim = new THREE.Mesh(G.capBrim, matCap);
        brim.position.set(0, 0.278, -0.175);
        head.add(brim);
        const back = new THREE.Mesh(G.hairBackM, matHair);
        back.scale.set(0.92, 0.55, 0.85);
        back.position.set(0, 0.215, -0.128);
        head.add(back);
      } else {
        head.add(crown);
        const back = new THREE.Mesh(G.hairBackM, matHair);
        back.scale.set(1, 0.68, 0.88);
        back.position.set(0, 0.244, -0.130);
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
  const wearHeels = isWoman && (typeof opts.wearHeels === "boolean" ? opts.wearHeels : (hash(21) % 3 !== 0));
  const isSneaker = typeof opts.isSneaker === "boolean" ? opts.isSneaker : (hash(25) % 2 === 0);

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

  const hairStyleName = isWoman ? WOMAN_HAIR_NAMES[hairStyle] : MAN_HAIR_NAMES[hairStyle];
  const footwearName = wearHeels ? "Manhattan Heels" : (isSneaker ? "NYC Sneakers" : "City Boots");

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
    appearance: {
      gender,
      seed,
      skinColor,
      hairColor,
      topColor,
      bottomColor,
      accentColor,
      shoeColor,
      hairStyle,
      facialHair,
      hasEarrings,
      wearHeels,
      isSneaker,
      hairStyleName,
      facialHairName,
      footwearName
    },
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
  let hipX = 0, hipY = 0.935, hipZ = 0, hipRx = 0, hipRz = 0;
  let torsoRx = 0, torsoRy = 0, torsoRz = 0;
  let headRx = 0, headRy = 0, headRz = 0;
  let lShX = 0, lShY = 0, lShZ = 0.08;
  let rShX = 0, rShY = 0, rShZ = -0.08;
  let lElX = -0.18, rElX = -0.18;
  let lHpX = 0, lHpY = 0, lHpZ = 0, rHpX = 0, rHpY = 0, rHpZ = 0;
  let lKnX = 0, lKnZ = 0, rKnX = 0, rKnZ = 0;

  if (action === "dance_twerk") {
    // 💃 FEMALE TWERK: Ultra-wide squat stance (thighs splayed wide, shins vertical), hands braced on knees,
    // butt pushed far back & arched up with rapid rhythmic hip-pop shake!
    const pop = Math.sin(actionTime * 18.0);
    const sway = Math.sin(actionTime * 9.0);
    hipX = sway * 0.05;
    hipY = 0.78 + pop * 0.035;           // Calibrated so shoe soles stay 100% flush above every floor & rug!
    hipZ = -0.24 + pop * 0.065;          // Butt pushed way back!
    hipRx = 0.52 + pop * 0.34;           // Pelvis tilted back & up (butt out + popping!)
    hipRz = sway * 0.14;
    // Proud arched lower back leaning slightly forward with sassy over-the-shoulder head glance!
    torsoRx = 0.12 - pop * 0.30;
    torsoRy = sway * 0.10;
    torsoRz = -sway * 0.10;
    headRx = -0.42 + pop * 0.06;
    headRy = 0.32 + sway * 0.18;
    headRz = sway * 0.10;
    // Arms angled outward & forward to plant hands right onto the wide-spread knees!
    lShX = -0.58 + pop * 0.08; lShY = 0.18; lShZ = -0.44; lElX = -0.22;
    rShX = -0.58 + pop * 0.08; rShY = -0.18; rShZ = 0.44; rElX = -0.22;
    // Wide-open squat: left leg (-X) splayed out with NEGATIVE Z, right leg (+X) with POSITIVE Z,
    // knees counter-rotated so shins drop straight down to planted shoes!
    lHpX = -0.82 - pop * 0.22; lHpY = -0.22; lHpZ = -0.92;
    rHpX = -0.82 - pop * 0.22; rHpY = 0.22; rHpZ = 0.92;
    lKnX = 0.46; lKnZ = 0.88;
    rKnX = 0.46; rKnZ = -0.88;
  } else if (action === "dance_carlton") {
    // 🕺 MALE DANCE: Iconic Fresh Prince CARLTON — synchronized sweeping double-arm swings + joyful hip sway!
    const sway = Math.sin(actionTime * 6.8);
    const bounce = Math.abs(Math.cos(actionTime * 6.8));
    hipX = -sway * 0.15;
    hipY = 0.84 + bounce * 0.08;
    hipRz = sway * 0.12;
    torsoRx = 0.06 + bounce * 0.05;
    torsoRy = sway * 0.36;
    torsoRz = -sway * 0.24;
    headRx = -0.08 + bounce * 0.10;
    headRz = sway * 0.24;
    // Both elbows bent 90° swinging TOGETHER side-to-side in unison!
    lShX = -0.58 - Math.abs(sway) * 0.34;
    rShX = -0.58 - Math.abs(sway) * 0.34;
    lShY = sway * 0.58;
    rShY = sway * 0.58;
    lShZ = 0.52 + sway * 0.72;
    rShZ = -0.52 + sway * 0.72;
    lElX = -1.38;
    rElX = -1.38;
    // Alternating step & knee bounce!
    lHpX = -0.18 - Math.max(0, sway) * 0.32; lHpZ = 0.10; lKnX = 0.30 + Math.max(0, sway) * 0.52;
    rHpX = -0.18 - Math.max(0, -sway) * 0.32; rHpZ = -0.10; rKnX = 0.30 + Math.max(0, -sway) * 0.52;
  } else if (action === "stumble_fall") {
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
      hipY = 0.935 + Math.abs(Math.cos(t * 2.1)) * 0.05 * moveFactor;
      torsoRx = 0.08 * moveFactor;
      torsoRy = stride * 0.11 * moveFactor;
    } else {
      hipY = 0.935 + Math.sin(t * 2.0) * 0.014;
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

  // Smooth exponential damping on all joints (crisp 28/s for combat & dance, silky 16/s for walk/idle!)
  const rate = (action === "punch_left" || action === "punch_right" || action === "kick" || action === "dance_twerk" || action === "dance_carlton") ? 26 : 16;
  rig.body.position.y = damp(rig.body.position.y, bodyY, rate, dt);
  rig.body.rotation.x = damp(rig.body.rotation.x, bodyRx, rate, dt);
  rig.body.rotation.y = damp(rig.body.rotation.y, 0, rate, dt);
  rig.body.rotation.z = damp(rig.body.rotation.z, 0, rate, dt);

  rig.hips.position.x = damp(rig.hips.position.x, hipX, rate, dt);
  rig.hips.position.y = damp(rig.hips.position.y, hipY, rate, dt);
  rig.hips.position.z = damp(rig.hips.position.z, hipZ, rate, dt);
  rig.hips.rotation.x = damp(rig.hips.rotation.x, hipRx, rate, dt);
  rig.hips.rotation.z = damp(rig.hips.rotation.z, hipRz, rate, dt);
  rig.torso.rotation.x = damp(rig.torso.rotation.x, torsoRx, rate, dt);
  rig.torso.rotation.y = damp(rig.torso.rotation.y, torsoRy, rate, dt);
  rig.torso.rotation.z = damp(rig.torso.rotation.z, torsoRz, rate, dt);
  rig.head.rotation.x = damp(rig.head.rotation.x, headRx, rate, dt);
  rig.head.rotation.y = damp(rig.head.rotation.y, headRy, rate, dt);
  rig.head.rotation.z = damp(rig.head.rotation.z, headRz, rate, dt);

  lSh.x = damp(lSh.x, lShX, rate, dt); lSh.y = damp(lSh.y, lShY, rate, dt); lSh.z = damp(lSh.z, lShZ, rate, dt);
  rSh.x = damp(rSh.x, rShX, rate, dt); rSh.y = damp(rSh.y, rShY, rate, dt); rSh.z = damp(rSh.z, rShZ, rate, dt);
  lEl.x = damp(lEl.x, lElX, rate, dt); rEl.x = damp(rEl.x, rElX, rate, dt);
  lHp.x = damp(lHp.x, lHpX, rate, dt); lHp.y = damp(lHp.y, lHpY, rate, dt); lHp.z = damp(lHp.z, lHpZ, rate, dt);
  rHp.x = damp(rHp.x, rHpX, rate, dt); rHp.y = damp(rHp.y, rHpY, rate, dt); rHp.z = damp(rHp.z, rHpZ, rate, dt);
  lKn.x = damp(lKn.x, lKnX, rate, dt); lKn.z = damp(lKn.z, lKnZ, rate, dt);
  rKn.x = damp(rKn.x, rKnX, rate, dt); rKn.z = damp(rKn.z, rKnZ, rate, dt);
}
