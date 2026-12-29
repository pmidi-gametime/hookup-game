import * as THREE from "three";
import { LiveBand } from "./band.js?v=81";

// ============================================================================
// HOOKUP — 4-Block Detailed Manhattan 3D World Generator (Batched for 60 FPS)
// ============================================================================
// Merges all static architecture, props, streetlamps, and skyline towers by
// material (~1,200 meshes -> ~25 draw calls!) and indexes all 3D colliders in
// a spatial hash grid for instant O(1) collision lookups.

export const WORLD_BOUNDS = 76;
const GRID_CELL = 16;

function makeCanvasTexture(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFacadeTexture(style) {
  return makeCanvasTexture(256, 512, (ctx, w, h) => {
    const palettes = {
      glass: { base: "#1d2d4a", trim: "#324970", winLit: ["#ffe6a3", "#8de8ff", "#ffd18c", "#c8f2ff"], winDark: "#121e33", prob: 0.58 },
      deco: { base: "#4f4842", trim: "#6e655c", winLit: ["#ffdf94", "#ffc875", "#e8f6ff"], winDark: "#20202b", prob: 0.52 },
      brick: { base: "#69352d", trim: "#85463c", winLit: ["#ffe09c", "#ffbe6b", "#fff1cc"], winDark: "#211820", prob: 0.48 },
      steel: { base: "#282e3f", trim: "#3d465e", winLit: ["#a6ebff", "#ffe5a8", "#ff9ee5"], winDark: "#151926", prob: 0.62 }
    };
    const p = palettes[style] || palettes.glass;
    ctx.fillStyle = p.base;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = p.trim;
    for (let x = 0; x < w; x += 32) ctx.fillRect(x, 0, 5, h);
    for (let y = 0; y < h; y += 32) ctx.fillRect(0, y, w, 6);

    let seed = style.charCodeAt(0) * 137;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let row = 0; row < 16; row++) {
      for (let col = 0; col < 8; col++) {
        const wx = col * 32 + 7;
        const wy = row * 32 + 9;
        if (rand() < p.prob) {
          ctx.fillStyle = p.winLit[Math.floor(rand() * p.winLit.length)];
          ctx.fillRect(wx, wy, 19, 18);
          ctx.fillStyle = "rgba(18, 22, 38, 0.22)";
          ctx.fillRect(wx, wy, 19, 5);
        } else {
          ctx.fillStyle = p.winDark;
          ctx.fillRect(wx, wy, 19, 18);
          ctx.fillStyle = "rgba(130, 180, 240, 0.14)";
          ctx.fillRect(wx + 2, wy + 2, 6, 12);
        }
      }
    }
  });
}

function createSignTexture(text, bgColor, fgColor, glowColor) {
  return makeCanvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    // Auto-fit font size so long shop & bar banners NEVER clip past the neon border!
    const maxTextW = w - 52;
    let fontSize = 46;
    ctx.font = `900 ${fontSize}px Inter, Arial, sans-serif`;
    while (fontSize > 20 && ctx.measureText(text).width > maxTextW) {
      fontSize -= 2;
      ctx.font = `900 ${fontSize}px Inter, Arial, sans-serif`;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 18;
    ctx.fillStyle = fgColor;
    ctx.fillText(text, w / 2, h / 2 + 2, maxTextW);
  });
}

function createAsphaltTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#222631";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      const v = 30 + Math.floor(Math.random() * 20);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 7})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  }, 24, 24);
}

function createSidewalkTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#7b818f";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#575d6b";
    ctx.lineWidth = 3;
    for (let i = 0; i <= 256; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
    }
  }, 10, 10);
}

function createHardwoodTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#8a5c38";
    ctx.fillRect(0, 0, w, h);
    const plankH = 32;
    const tones = ["#94653f", "#825432", "#9e6f47", "#7a4e2d", "#8f613b"];
    for (let row = 0; row < h / plankH; row++) {
      const y = row * plankH;
      const offset = (row % 2) * 64;
      for (let col = -1; col < 3; col++) {
        ctx.fillStyle = tones[(row * 3 + col + 5) % tones.length];
        ctx.fillRect(col * 128 + offset, y, 126, plankH - 2);
        // Subtle wood grain lines
        ctx.fillStyle = "rgba(50, 26, 10, 0.14)";
        ctx.fillRect(col * 128 + offset + 6, y + 9, 114, 2);
        ctx.fillRect(col * 128 + offset + 14, y + 20, 96, 1.5);
      }
    }
  }, 5, 5);
}

function createLoftRugTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#2b1c40";
    ctx.fillRect(0, 0, w, h);
    // Gold geometric penthouse border
    ctx.strokeStyle = "#e3b659";
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = "#ff5ec4";
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, w - 52, h - 52);
    // Art-deco diamond lattice
    ctx.strokeStyle = "rgba(227, 182, 89, 0.42)";
    ctx.lineWidth = 2.5;
    for (let y = 40; y < h - 40; y += 36) {
      for (let x = 40; x < w - 40; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x + 18, y);
        ctx.lineTo(x + 36, y + 18);
        ctx.lineTo(x + 18, y + 36);
        ctx.lineTo(x, y + 18);
        ctx.closePath();
        ctx.stroke();
      }
    }
  }, 1, 1);
}

function createSkylineArtTexture(accent = "#ff55c4") {
  return makeCanvasTexture(256, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#120c2b");
    g.addColorStop(0.58, "#3e174d");
    g.addColorStop(1, accent);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Glowing moon
    ctx.fillStyle = "#fff1c2";
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.28, 16, 0, Math.PI * 2);
    ctx.fill();
    // Stylized Manhattan skyline silhouettes & lit windows
    const heights = [48, 72, 56, 98, 66, 86, 52, 78, 60, 90, 50];
    heights.forEach((bh, i) => {
      const bx = i * 24;
      ctx.fillStyle = "#0e1020";
      ctx.fillRect(bx, h - bh, 21, bh);
      ctx.fillStyle = "#ffe296";
      for (let wy = h - bh + 6; wy < h - 6; wy += 9) {
        for (let wx = bx + 3; wx < bx + 18; wx += 6) {
          if ((wx + wy + i) % 3 !== 0) ctx.fillRect(wx, wy, 3, 4);
        }
      }
    });
  }, 1, 1);
}

function createMarbleTileTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#e8eef5";
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#f2f5fa" : "#d3dce8";
        ctx.fillRect(c * 64 + 1, r * 64 + 1, 62, 62);
      }
    }
  }, 3, 3);
}

// Fast BufferGeometry merger (collapses hundreds of static boxes/cylinders into 1 draw call per material)
function mergeGeometries(geomList) {
  let totalVerts = 0;
  const nonIndexed = [];
  for (const g of geomList) {
    const ni = g.index ? g.toNonIndexed() : g;
    totalVerts += ni.attributes.position.count;
    nonIndexed.push(ni);
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  let vOffset = 0;
  for (const ni of nonIndexed) {
    const posAttr = ni.attributes.position;
    const normAttr = ni.attributes.normal;
    const uvAttr = ni.attributes.uv;
    const count = posAttr.count;

    positions.set(posAttr.array, vOffset * 3);
    if (normAttr) {
      normals.set(normAttr.array, vOffset * 3);
    }
    if (uvAttr) {
      uvs.set(uvAttr.array, vOffset * 2);
    }
    vOffset += count;
    ni.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  merged.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  merged.computeBoundingSphere();
  return merged;
}

const BUILDING_CATALOG = [
  // === NW BLOCK ===
  {
    id: "velvet_tap", block: "NW", qx: 1, qz: 1,
    name: "The Velvet Tap", kind: "bar", barId: "velvet",
    doorType: "swing", doorSide: "south", style: "deco", roofY: 9.2, spireH: 38,
    accent: 0xff4fd8, signText: "THE VELVET TAP", signBg: "#1a0822", signFg: "#ff99eb", signGlow: "#ff33cc"
  },
  {
    id: "nw_mercer_apts", block: "NW", qx: -1, qz: 1,
    name: "Your Midtown Loft", kind: "apartment", isPlayerHome: true,
    doorType: "swing", doorSide: "south", style: "brick", roofY: 9.2, spireH: 26,
    accent: 0x4dc9ff, signText: "YOUR LOFT · MERCER", signBg: "#0d1f36", signFg: "#99f0ff", signGlow: "#4dc9ff"
  },
  {
    id: "nw_bodega", block: "NW", qx: 1, qz: -1,
    name: "24/7 Midtown Bodega", kind: "store", storeTheme: "bodega",
    doorType: "slide", doorSide: "east", style: "glass", roofY: 10.0, spireH: 34,
    accent: 0x43f07d, signText: "24/7 BODEGA", signBg: "#0b2416", signFg: "#a6ffcb", signGlow: "#34e878"
  },
  {
    id: "nw_astoria_tower", block: "NW", qx: -1, qz: -1,
    name: "Astoria Residences", kind: "apartment",
    doorType: "slide", doorSide: "west", style: "steel", roofY: 10.6, spireH: 52,
    accent: 0x62b4ff, signText: "ASTORIA TOWER", signBg: "#101829", signFg: "#d9ecff", signGlow: "#55aaff"
  },

  // === NE BLOCK ===
  {
    id: "ne_pizza", block: "NE", qx: -1, qz: 1,
    name: "Joe's Late-Night Pizza", kind: "store", storeTheme: "pizza",
    doorType: "swing", doorSide: "south", style: "brick", roofY: 9.2, spireH: 24,
    accent: 0xff6b35, signText: "JOE'S PIZZA", signBg: "#291008", signFg: "#ffd38c", signGlow: "#ff5e24"
  },
  {
    id: "ne_lexington_apts", block: "NE", qx: 1, qz: 1,
    name: "Lexington Lofts", kind: "apartment",
    doorType: "slide", doorSide: "south", style: "glass", roofY: 10.0, spireH: 48,
    accent: 0x48e5ff, signText: "LEXINGTON LOFTS", signBg: "#0c1d2b", signFg: "#c9f6ff", signGlow: "#36d9ff"
  },
  {
    id: "ne_tech", block: "NE", qx: -1, qz: -1,
    name: "Neon Tech & Gadgets", kind: "store", storeTheme: "tech",
    doorType: "slide", doorSide: "west", style: "steel", roofY: 9.6, spireH: 42,
    accent: 0x48e5ff, signText: "NEON TECH", signBg: "#0a172e", signFg: "#99f0ff", signGlow: "#00d9ff"
  },
  {
    id: "ne_plaza_apts", block: "NE", qx: 1, qz: -1,
    name: "Parkview Suites", kind: "apartment",
    doorType: "swing", doorSide: "north", style: "deco", roofY: 10.4, spireH: 56,
    accent: 0xffc857, signText: "PARKVIEW SUITES", signBg: "#21190c", signFg: "#ffe7ab", signGlow: "#ffbb33"
  },

  // === SW BLOCK ===
  {
    id: "sw_vinyl", block: "SW", qx: 1, qz: -1,
    name: "Bleeker Vinyl & Cafe", kind: "store", storeTheme: "cafe",
    doorType: "swing", doorSide: "north", style: "brick", roofY: 9.2, spireH: 28,
    accent: 0xffb838, signText: "VINYL & CAFE", signBg: "#241608", signFg: "#ffe3a8", signGlow: "#ffaa22"
  },
  {
    id: "sw_chelsea_apts", block: "SW", qx: -1, qz: -1,
    name: "Chelsea Brownstone", kind: "apartment",
    doorType: "swing", doorSide: "north", style: "brick", roofY: 9.6, spireH: 22,
    accent: 0x74c7ff, signText: "CHELSEA APTS", signBg: "#1b1624", signFg: "#d9e8ff", signGlow: "#6bb8ff"
  },
  {
    id: "sw_boutique", block: "SW", qx: 1, qz: 1,
    name: "SoHo Style Boutique", kind: "store", storeTheme: "boutique",
    doorType: "slide", doorSide: "east", style: "glass", roofY: 10.2, spireH: 40,
    accent: 0xff6ec7, signText: "SOHO BOUTIQUE", signBg: "#260c1f", signFg: "#ffd4f0", signGlow: "#ff55bb"
  },
  {
    id: "sw_hudson_apts", block: "SW", qx: -1, qz: 1,
    name: "Hudson Heights", kind: "apartment",
    doorType: "slide", doorSide: "south", style: "steel", roofY: 10.8, spireH: 50,
    accent: 0x5cc8ff, signText: "HUDSON HEIGHTS", signBg: "#0e1929", signFg: "#d1efff", signGlow: "#48c2ff"
  },

  // === SE BLOCK ===
  {
    id: "omalleys_dive", block: "SE", qx: -1, qz: -1,
    name: "O'Malley's Dive", kind: "bar", barId: "omalleys",
    doorType: "swing", doorSide: "north", style: "brick", roofY: 9.2, spireH: 26,
    accent: 0x43f07d, signText: "O'MALLEY'S DIVE", signBg: "#082112", signFg: "#a6ffbe", signGlow: "#2ee86c"
  },
  {
    id: "se_midtown_apts", block: "SE", qx: 1, qz: -1,
    name: "Eastside Apartments", kind: "apartment",
    doorType: "swing", doorSide: "north", style: "deco", roofY: 9.6, spireH: 44,
    accent: 0x4dc9ff, signText: "EASTSIDE APTS", signBg: "#111b2b", signFg: "#cbeeff", signGlow: "#45b8ff"
  },
  {
    id: "se_pharmacy", block: "SE", qx: -1, qz: 1,
    name: "24H Midtown Pharmacy", kind: "store", storeTheme: "pharmacy",
    doorType: "slide", doorSide: "west", style: "glass", roofY: 9.8, spireH: 36,
    accent: 0x3be8ff, signText: "24H PHARMACY", signBg: "#0a212b", signFg: "#b8f7ff", signGlow: "#2de2ff"
  },
  {
    id: "se_empire_apts", block: "SE", qx: 1, qz: 1,
    name: "Madison Residences", kind: "apartment",
    doorType: "slide", doorSide: "east", style: "steel", roofY: 10.6, spireH: 60,
    accent: 0xffb838, signText: "MADISON TOWER", signBg: "#1a1729", signFg: "#ffebb8", signGlow: "#ffaa33"
  }
];

const BLOCK_CENTERS = {
  NW: { x: -35, z: -35 },
  NE: { x: 35, z: -35 },
  SW: { x: -35, z: 35 },
  SE: { x: 35, z: 35 }
};

export class ManhattanWorld {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.colliderGrid = new Map();
    this.ramps = [];
    this.doors = [];
    this.buildings = [];
    this.playerApt = null;
    this.dirtyDishesGroup = null;
    this.vinylRecordMesh = null;
    this.interactables = [];
    this.facadeMats = {};
    this._matCache = new Map();
    this._staticBatches = new Map(); // material -> Array<BufferGeometry>
    this._querySeen = new Set();

    this._initSharedMaterials();
    this._buildStreetsAndBlocks();
    this._buildAllBuildings();
    this._buildStreetProps();
    this._buildAlleyDealerSpots();
    this._buildSkylineBackdrop();
    this._finalizeStaticBatches();
    this._buildColliderGrid();
  }

  _lambert(colorHex, emissiveHex = 0x000000, emissiveIntensity = 0) {
    const key = `${colorHex}_${emissiveHex}_${emissiveIntensity}`;
    let m = this._matCache.get(key);
    if (!m) {
      m = new THREE.MeshLambertMaterial({
        color: colorHex,
        emissive: emissiveHex,
        emissiveIntensity
      });
      this._matCache.set(key, m);
    }
    return m;
  }

  _basic(colorHex) {
    const key = `basic_${colorHex}`;
    let m = this._matCache.get(key);
    if (!m) {
      m = new THREE.MeshBasicMaterial({ color: colorHex });
      this._matCache.set(key, m);
    }
    return m;
  }

  _initSharedMaterials() {
    this.asphaltTex = createAsphaltTexture();
    this.sidewalkTex = createSidewalkTexture();
    this.matAsphalt = new THREE.MeshLambertMaterial({ map: this.asphaltTex });
    this.matSidewalk = new THREE.MeshLambertMaterial({ map: this.sidewalkTex });
    this.matConcrete = this._lambert(0x5c6375);
    this.matRoof = this._lambert(0x464d5e);
    this.matWoodDark = this._lambert(0x543020);
    this.matWoodMid = this._lambert(0x825535);
    this.matMetal = this._lambert(0x6d778c);
    this.matGlass = new THREE.MeshLambertMaterial({
      color: 0x8be2ff,
      emissive: 0x1e4e6e,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 0.48
    });
    this.matRed = this._lambert(0xd63649);
    this.matGold = this._lambert(0xe3b14d);
    this.matWhite = this._lambert(0xe4eaf7);

    // Reusable shared stair sign texture (1 texture instead of 16!)
    this.stairSignMat = new THREE.MeshBasicMaterial({
      map: createSignTexture("STAIRS → 2F / ROOF", "#072617", "#99ffbe", "#32e875")
    });

    ["glass", "deco", "brick", "steel"].forEach((s) => {
      const tex = createFacadeTexture(s);
      this.facadeMats[s] = new THREE.MeshLambertMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.45
      });
    });
  }

  // Queue any static BufferGeometry into a material batch (merged at the end into 1 draw call!)
  _pushStatic(geom, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
    geom.applyMatrix4(m);
    let arr = this._staticBatches.get(mat);
    if (!arr) {
      arr = [];
      this._staticBatches.set(mat, arr);
    }
    arr.push(geom);
  }

  addBox(w, h, d, x, y, z, mat, collide = true, tag = "solid") {
    this._pushStatic(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
    if (collide) {
      this.colliders.push({
        id: this.colliders.length,
        minX: x - w / 2, maxX: x + w / 2,
        minY: y - h / 2, maxY: y + h / 2,
        minZ: z - d / 2, maxZ: z + d / 2,
        tag
      });
    }
  }

  _finalizeStaticBatches() {
    for (const [mat, geoms] of this._staticBatches.entries()) {
      if (!geoms.length) continue;
      const merged = mergeGeometries(geoms);
      const mesh = new THREE.Mesh(merged, mat);
      mesh.matrixAutoUpdate = false;
      this.scene.add(mesh);
    }
    this._staticBatches.clear();
  }

  _buildColliderGrid() {
    for (const c of this.colliders) {
      const x0 = Math.floor(c.minX / GRID_CELL);
      const x1 = Math.floor(c.maxX / GRID_CELL);
      const z0 = Math.floor(c.minZ / GRID_CELL);
      const z1 = Math.floor(c.maxZ / GRID_CELL);
      for (let gx = x0; gx <= x1; gx++) {
        for (let gz = z0; gz <= z1; gz++) {
          const key = `${gx},${gz}`;
          let cell = this.colliderGrid.get(key);
          if (!cell) {
            cell = [];
            this.colliderGrid.set(key, cell);
          }
          cell.push(c);
        }
      }
    }
  }

  _getNearbyColliders(x, z, pad = 1.0) {
    const x0 = Math.floor((x - pad) / GRID_CELL);
    const x1 = Math.floor((x + pad) / GRID_CELL);
    const z0 = Math.floor((z - pad) / GRID_CELL);
    const z1 = Math.floor((z + pad) / GRID_CELL);

    if (x0 === x1 && z0 === z1) {
      return this.colliderGrid.get(`${x0},${z0}`) || [];
    }
    const out = [];
    this._querySeen.clear();
    for (let gx = x0; gx <= x1; gx++) {
      for (let gz = z0; gz <= z1; gz++) {
        const cell = this.colliderGrid.get(`${gx},${gz}`);
        if (!cell) continue;
        for (const c of cell) {
          if (!this._querySeen.has(c.id)) {
            this._querySeen.add(c.id);
            out.push(c);
          }
        }
      }
    }
    return out;
  }

  _buildStreetsAndBlocks() {
    // Master Asphalt Road Plane
    this._pushStatic(new THREE.BoxGeometry(190, 0.4, 190), this.matAsphalt, 0, -0.2, 0);

    // 4 Raised Sidewalk Blocks
    Object.values(BLOCK_CENTERS).forEach((bc) => {
      this.addBox(56, 0.22, 56, bc.x, 0.11, bc.z, this.matSidewalk, true, "sidewalk");
    });

    // Outer perimeter sidewalks
    this.addBox(190, 0.22, 18, 0, 0.11, -86, this.matSidewalk, true, "sidewalk");
    this.addBox(190, 0.22, 18, 0, 0.11, 86, this.matSidewalk, true, "sidewalk");
    this.addBox(18, 0.22, 154, -86, 0.11, 0, this.matSidewalk, true, "sidewalk");
    this.addBox(18, 0.22, 154, 86, 0.11, 0, this.matSidewalk, true, "sidewalk");

    // Road markings: stop centerlines cleanly outside intersections & separate Y layers to prevent ANY z-fighting!
    const matYellow = this._basic(0xf2bc2e);
    const matStripe = this._basic(0xdce4f2);
    const roadCenters = [-70, 0, 70];
    const segs = [[-62, -9], [9, 62]];

    roadCenters.forEach((rx) => {
      segs.forEach(([a, b]) => {
        const len = b - a;
        const mid = (a + b) * 0.5;
        [-0.22, 0.22].forEach((off) => {
          this._pushStatic(new THREE.PlaneGeometry(0.16, len), matYellow, rx + off, 0.03, mid, -Math.PI / 2, 0, 0);
        });
      });
    });
    roadCenters.forEach((rz) => {
      segs.forEach(([a, b]) => {
        const len = b - a;
        const mid = (a + b) * 0.5;
        [-0.22, 0.22].forEach((off) => {
          this._pushStatic(new THREE.PlaneGeometry(len, 0.16), matYellow, mid, 0.03, rz + off, -Math.PI / 2, 0, 0);
        });
      });
    });

    const intersections = [[0, 0], [0, -70], [0, 70], [-70, 0], [70, 0]];
    intersections.forEach(([ix, iz]) => {
      for (let i = -5; i <= 5; i += 2) {
        [-8.5, 8.5].forEach((dz) => {
          this._pushStatic(new THREE.PlaneGeometry(0.8, 2.8), matStripe, ix + i, 0.04, iz + dz, -Math.PI / 2, 0, 0);
        });
        [-8.5, 8.5].forEach((dx) => {
          this._pushStatic(new THREE.PlaneGeometry(2.8, 0.8), matStripe, ix + dx, 0.04, iz + i, -Math.PI / 2, 0, 0);
        });
      }
    });
  }

  _buildAllBuildings() {
    BUILDING_CATALOG.forEach((spec) => this._buildSingleBuilding(spec));
  }

  _buildSingleBuilding(spec) {
    const bc = BLOCK_CENTERS[spec.block];
    const cx = bc.x + spec.qx * 13;
    const cz = bc.z + spec.qz * 13;
    const W = 22;
    const D = 22;
    const halfW = W / 2;
    const halfD = D / 2;
    const floor1Y = 0.22;
    const floor2Y = 4.65;
    const roofY = spec.roofY;
    const wallT = 0.5;
    const doorW = 3.2;
    const doorH = 3.1;

    const bInfo = {
      ...spec,
      cx, cz, W, D,
      minX: cx - halfW, maxX: cx + halfW,
      minZ: cz - halfD, maxZ: cz + halfD,
      floor1Y, floor2Y, roofY,
      doorPos: new THREE.Vector3(),
      insidePos: new THREE.Vector3(cx, floor1Y, cz),
      aptPos: new THREE.Vector3(cx - 2, floor2Y + 0.15, cz),
      roofSpawn: new THREE.Vector3(cx + 2.2, roofY + 0.25, cz - 1.5)
    };
    this.buildings.push(bInfo);

    const floor1Color = spec.barId === "velvet" ? 0x3b2032
      : spec.barId === "omalleys" ? 0x4d3726
      : spec.kind === "store" ? 0x555e70
      : 0x484e63;
    const matFloor1 = this._lambert(floor1Color);
    const matFloor2 = this._lambert(0x7a573b);
    const matExtBase = this._lambert(
      spec.style === "brick" ? 0x733b31 : spec.style === "deco" ? 0x585049 : spec.style === "glass" ? 0x2f4466 : 0x363d52
    );

    // Ground floor slab (inset inside outer walls & flush just 8mm above sidewalk -> zero z-fighting & zero shoe burial!)
    this.addBox(W - wallT * 2 - 0.04, 0.02, D - wallT * 2 - 0.04, cx, floor1Y - 0.002, cz, matFloor1, false, "floor");

    const stairMinX = cx + 5.0;
    const stairMaxX = cx + 10.45;
    const stairMinZ = cz - 10.45;
    const stairMaxZ = cz - 1.8;

    const addFloorWithCutout = (yTop, thickness, mat, tag, inset = 0) => {
      const yMid = yTop - thickness / 2;
      const inMinX = cx - halfW + inset;
      const inMaxX = cx + halfW - inset;
      const inMinZ = cz - halfD + inset;
      const inMaxZ = cz + halfD - inset;
      const fullD = inMaxZ - inMinZ;
      const leftW = stairMinX - inMinX;
      this.addBox(leftW, thickness, fullD, inMinX + leftW / 2, yMid, cz, mat, true, tag);
      const rightW = inMaxX - stairMinX;
      const southD = inMaxZ - stairMaxZ;
      this.addBox(rightW, thickness, southD, stairMinX + rightW / 2, yMid, stairMaxZ + southD / 2, mat, true, tag);
    };

    // 2nd floor slab inset cleanly inside outer walls (no coplanar outer edge flash!); roof sits cleanly ON TOP of walls!
    const roofThick = 0.34;
    addFloorWithCutout(floor2Y, 0.28, matFloor2, "floor2", wallT + 0.04);
    addFloorWithCutout(roofY, roofThick, this.matRoof, "roof", 0);

    // Outer walls stop right under roof slab (roofY - roofThick) & E/W walls inset by wallT so NO corner overlaps!
    const totalWallH = (roofY - roofThick) - floor1Y;
    const ewSpan = D - wallT * 2;
    const buildOuterWall = (side) => {
      const hasDoor = spec.doorSide === side;
      const isNS = side === "north" || side === "south";
      const posFixed = side === "north" ? cz - halfD + wallT / 2
        : side === "south" ? cz + halfD - wallT / 2
        : side === "west" ? cx - halfW + wallT / 2
        : cx + halfW - wallT / 2;
      const winOff = side === "north" || side === "west" ? -(wallT / 2 + 0.06) : (wallT / 2 + 0.06);

      if (!hasDoor) {
        if (isNS) {
          this.addBox(W, totalWallH, wallT, cx, floor1Y + totalWallH / 2, posFixed, matExtBase, true, "wall");
          this._addWindowStrip(cx, floor2Y + 1.9, posFixed + winOff, W - 3.5, 2.0, true, spec.accent);
        } else {
          this.addBox(wallT, totalWallH, ewSpan, posFixed, floor1Y + totalWallH / 2, cz, matExtBase, true, "wall");
          this._addWindowStrip(posFixed + winOff, floor2Y + 1.9, cz, ewSpan - 3.0, 2.0, false, spec.accent);
        }
      } else {
        const span = isNS ? W : ewSpan;
        const sideLen = (span - doorW) / 2;
        const lintelH = totalWallH - doorH;
        if (isNS) {
          this.addBox(sideLen, doorH, wallT, cx - doorW / 2 - sideLen / 2, floor1Y + doorH / 2, posFixed, matExtBase, true, "wall");
          this.addBox(sideLen, doorH, wallT, cx + doorW / 2 + sideLen / 2, floor1Y + doorH / 2, posFixed, matExtBase, true, "wall");
          this.addBox(W, lintelH, wallT, cx, floor1Y + doorH + lintelH / 2, posFixed, matExtBase, true, "wall");
          this._addWindowStrip(cx - 6.2, floor1Y + 1.7, posFixed + winOff, 5.2, 2.1, true, spec.accent);
          this._addWindowStrip(cx + 6.2, floor1Y + 1.7, posFixed + winOff, 5.2, 2.1, true, spec.accent);
          this._addWindowStrip(cx, floor2Y + 1.9, posFixed + winOff, W - 3.5, 2.0, true, spec.accent);
        } else {
          this.addBox(wallT, doorH, sideLen, posFixed, floor1Y + doorH / 2, cz - doorW / 2 - sideLen / 2, matExtBase, true, "wall");
          this.addBox(wallT, doorH, sideLen, posFixed, floor1Y + doorH / 2, cz + doorW / 2 + sideLen / 2, matExtBase, true, "wall");
          this.addBox(wallT, lintelH, ewSpan, posFixed, floor1Y + doorH + lintelH / 2, cz, matExtBase, true, "wall");
          this._addWindowStrip(posFixed + winOff, floor1Y + 1.7, cz - 6.2, 5.0, 2.1, false, spec.accent);
          this._addWindowStrip(posFixed + winOff, floor1Y + 1.7, cz + 6.2, 5.0, 2.1, false, spec.accent);
          this._addWindowStrip(posFixed + winOff, floor2Y + 1.9, cz, ewSpan - 3.0, 2.0, false, spec.accent);
        }

        const doorX = isNS ? cx : posFixed;
        const doorZ = isNS ? posFixed : cz;
        bInfo.doorPos.set(doorX, floor1Y, doorZ);
        this._buildWorkingDoor(spec, doorX, floor1Y, doorZ, doorW, doorH, side);
        this._buildStorefrontSignAndAwning(spec, doorX, floor1Y + doorH + 0.65, doorZ, side);
      }
    };

    buildOuterWall("north");
    buildOuterWall("south");
    buildOuterWall("west");
    buildOuterWall("east");

    this._buildStairwell(bInfo, stairMinX, stairMaxX, stairMinZ, stairMaxZ);

    if (spec.kind === "bar") this._furnishBarInterior(bInfo);
    else if (spec.kind === "store") this._furnishStoreInterior(bInfo);
    else this._furnishLobbyInterior(bInfo);

    this._furnishApartmentFloor(bInfo);
    this._buildRooftopAndSkyscraper(bInfo, stairMinX, stairMaxX, stairMinZ, stairMaxZ);
  }

  _addWindowStrip(x, y, z, len, h, isNS, accentColor) {
    const matWin = this._lambert(0xffe8b5, accentColor || 0xffd280, 0.45);
    const geom = isNS ? new THREE.BoxGeometry(len, h, 0.08) : new THREE.BoxGeometry(0.08, h, len);
    this._pushStatic(geom, matWin, x, y, z);
  }

  _buildWorkingDoor(spec, x, yBase, z, doorW, doorH, side) {
    const isNS = side === "north" || side === "south";
    const group = new THREE.Group();
    group.position.set(x, yBase, z);
    if (side === "north") group.rotation.y = Math.PI;
    else if (side === "east") group.rotation.y = Math.PI / 2;
    else if (side === "west") group.rotation.y = -Math.PI / 2;
    this.scene.add(group);

    // Merge static doorframes into static world batches!
    const frameMat = spec.doorType === "swing" ? this.matGold : this.matMetal;
    const rotY = group.rotation.y;
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    const toWorld = (lx, ly, lz) => [x + lx * cosR + lz * sinR, yBase + ly, z - lx * sinR + lz * cosR];
    const [jLx, jLy, jLz] = toWorld(-doorW / 2 + 0.07, doorH / 2, 0);
    const [jRx, jRy, jRz] = toWorld(doorW / 2 - 0.07, doorH / 2, 0);
    const [hx, hy, hz] = toWorld(0, doorH - 0.08, 0);
    this._pushStatic(new THREE.BoxGeometry(0.14, doorH, 0.56), frameMat, jLx, jLy, jLz, 0, rotY, 0);
    this._pushStatic(new THREE.BoxGeometry(0.14, doorH, 0.56), frameMat, jRx, jRy, jRz, 0, rotY, 0);
    this._pushStatic(new THREE.BoxGeometry(doorW, 0.16, 0.56), frameMat, hx, hy, hz, 0, rotY, 0);

    const leafW = doorW / 2 - 0.12;
    const leafH = doorH - 0.14;
    const leafMat = spec.doorType === "swing"
      ? this._lambert(spec.kind === "bar" ? 0x5c2b1e : 0x6b452b)
      : this.matGlass;

    let leftPivot, rightPivot;
    if (spec.doorType === "swing") {
      leftPivot = new THREE.Group();
      leftPivot.position.set(-doorW / 2 + 0.12, 0, 0);
      const lPanel = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.12), leafMat);
      lPanel.position.set(leafW / 2, leafH / 2, 0);
      leftPivot.add(lPanel);

      rightPivot = new THREE.Group();
      rightPivot.position.set(doorW / 2 - 0.12, 0, 0);
      const rPanel = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.12), leafMat);
      rPanel.position.set(-leafW / 2, leafH / 2, 0);
      rightPivot.add(rPanel);
      group.add(leftPivot, rightPivot);
    } else {
      leftPivot = new THREE.Group();
      leftPivot.position.set(-leafW / 2, 0, 0);
      const lPanel = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.08), leafMat);
      lPanel.position.set(0, leafH / 2, 0);
      leftPivot.add(lPanel);

      rightPivot = new THREE.Group();
      rightPivot.position.set(leafW / 2, 0, 0);
      const rPanel = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.08), leafMat);
      rPanel.position.set(0, leafH / 2, 0);
      rightPivot.add(rPanel);
      group.add(leftPivot, rightPivot);
    }

    this.doors.push({
      type: spec.doorType,
      pos: new THREE.Vector3(x, yBase + 1.2, z),
      leftPivot,
      rightPivot,
      leafW,
      openAmount: 0,
      targetOpen: 0,
      wasOpen: false,
      buildingId: spec.id,
      isNS
    });
  }

  _buildStorefrontSignAndAwning(spec, x, y, z, side) {
    const out = side === "north" ? -1 : side === "south" ? 1 : side === "west" ? -1 : 1;
    const isNS = side === "north" || side === "south";

    const signTex = createSignTexture(spec.signText, spec.signBg, spec.signFg, spec.signGlow);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    const signW = spec.kind === "bar" ? 9.5 : 7.6;
    const signH = spec.kind === "bar" ? 2.1 : 1.65;
    const signMesh = new THREE.Mesh(new THREE.BoxGeometry(signW, signH, 0.35), signMat);
    if (isNS) {
      signMesh.position.set(x, y + 0.7, z + out * 0.45);
      if (side === "north") signMesh.rotation.y = Math.PI;
    } else {
      signMesh.position.set(x + out * 0.45, y + 0.7, z);
      signMesh.rotation.y = side === "east" ? Math.PI / 2 : -Math.PI / 2;
    }
    signMesh.matrixAutoUpdate = false;
    signMesh.updateMatrix();
    this.scene.add(signMesh);

    const awnMat = this._lambert(spec.accent, spec.accent, 0.15);
    if (isNS) {
      this._pushStatic(new THREE.BoxGeometry(6.8, 0.25, 1.8), awnMat, x, y - 0.5, z + out * 1.15, out * 0.22, 0, 0);
    } else {
      this._pushStatic(new THREE.BoxGeometry(1.8, 0.25, 6.8), awnMat, x + out * 1.15, y - 0.5, z, 0, 0, -out * 0.22);
    }
  }

  _buildStairwell(b, minX, maxX, minZ, maxZ) {
    const midX = minX + 2.65;
    const landZ = minZ + 1.8;
    const matStep = this._lambert(0x6c758a);
    const matRail = this.matGold;

    const buildFlight = (x0, x1, zStart, zEnd, yStart, yEnd) => {
      const steps = 16;
      const w = x1 - x0;
      const cx = (x0 + x1) / 2;
      const dz = (zEnd - zStart) / steps;
      const dy = (yEnd - yStart) / steps;
      const stepH = Math.abs(dy) + 0.06;
      for (let i = 0; i < steps; i++) {
        // Align exact top surface of step i to yStart + dy * (i + 0.5) so shoes rest 100% flush with zero clipping!
        const topY = yStart + dy * (i + 0.5);
        const sz = zStart + dz * (i + 0.5);
        this._pushStatic(new THREE.BoxGeometry(w - 0.1, stepH, Math.abs(dz) + 0.04), matStep, cx, topY - stepH / 2, sz);
      }
      this.ramps.push({
        minX: x0, maxX: x1,
        minZ: Math.min(zStart, zEnd), maxZ: Math.max(zStart, zEnd),
        axis: "z",
        dir: zEnd > zStart ? 1 : -1,
        yStart,
        yEnd,
        steps
      });
    };

    buildFlight(minX + 0.05, midX - 0.05, maxZ, landZ, b.floor1Y, b.floor2Y);
    this.addBox(maxX - minX, 0.24, landZ - minZ, (minX + maxX) / 2, b.floor2Y - 0.12, (minZ + landZ) / 2, matStep, true, "landing");
    buildFlight(midX + 0.1, maxX - 0.05, landZ, maxZ, b.floor2Y, b.roofY);

    const railH = b.roofY - b.floor1Y;
    this._pushStatic(new THREE.BoxGeometry(0.12, railH, 0.12), matRail, midX, b.floor1Y + railH / 2, landZ);
    this._pushStatic(new THREE.BoxGeometry(2.6, 0.55, 0.1), this.stairSignMat, (minX + midX) / 2, b.floor1Y + 3.4, maxZ + 0.1);
  }

  _furnishBarInterior(b) {
    const isVelvet = b.barId === "velvet";
    const y0 = b.floor1Y;
    const matBrass = this._lambert(0xe5bd57, 0x5c4312, 0.25);
    const matWalnut = this._lambert(0x4a2a1b);
    const matMarble = this._lambert(0xedf2fa);
    const matWarmGlow = this._basic(0xffe9b5);
    const accent = isVelvet ? 0xff4fd8 : 0x43f07d;

    const bx = b.cx - 6.5;
    const bz = b.cz - 0.5;

    if (isVelvet) {
      // === THE VELVET TAP — UPSCALE NEON MANHATTAN COCKTAIL LOUNGE ===
      const matVelvetRug = new THREE.MeshLambertMaterial({ map: createLoftRugTexture() });
      const matLoungeArt = new THREE.MeshBasicMaterial({ map: createSkylineArtTexture("#ff4fd8") });
      const matNeonSign = new THREE.MeshBasicMaterial({ map: createSignTexture("VELVET COCKTAILS", "#1e0726", "#ffb8f4", "#ff33cc") });
      const matPlush = this._lambert(0x7a1647);
      const matBarFront = this._lambert(0x3a0f2b);
      const matPinkGlow = this._basic(0xff7be5);

      // Rich Art-Deco lounge carpet under seating + velvet bar front with brass footrail & marble top!
      this._pushStatic(new THREE.PlaneGeometry(9.6, 13.5), matVelvetRug, b.cx + 0.6, y0 + 0.016, b.cz + 1.2, -Math.PI / 2, 0, 0);
      this.addBox(1.4, 1.15, 11.5, bx, y0 + 0.575, bz, matBarFront, true, "counter");
      this.addBox(1.68, 0.12, 11.8, bx, y0 + 1.18, bz, matMarble, false, "decor");
      this._pushStatic(new THREE.BoxGeometry(0.08, 0.08, 11.4), matBrass, bx + 0.82, y0 + 0.20, bz); // brass footrail
      this._pushStatic(new THREE.BoxGeometry(0.06, 0.06, 11.6), matPinkGlow, bx + 0.80, y0 + 1.10, bz); // under-bar pink LED!

      // Backlit 3-tier brass & neon liquor display wall + glowing VELVET COCKTAILS sign!
      this.addBox(0.7, 3.0, 10.6, b.cx - 10.0, y0 + 1.5, bz, matWalnut, true, "shelf");
      [1.35, 2.05, 2.75].forEach((sy) => {
        this._pushStatic(new THREE.BoxGeometry(0.12, 0.06, 10.2), matPinkGlow, b.cx - 9.62, y0 + sy, bz);
      });
      this._pushStatic(new THREE.BoxGeometry(0.14, 0.85, 4.4), matNeonSign, b.cx - 10.12, y0 + 3.45, bz);
      const bottleColors = [0xff4fd8, 0x48e5ff, 0xffb838, 0x43f07d, 0xff5a5a, 0xc97bff];
      for (let i = 0; i < 24; i++) {
        const tier = i % 3;
        const col = Math.floor(i / 3);
        const bm = this._lambert(bottleColors[i % bottleColors.length], bottleColors[i % bottleColors.length], 0.5);
        this._pushStatic(new THREE.CylinderGeometry(0.055, 0.075, 0.36, 5), bm, b.cx - 9.75, y0 + 1.55 + tier * 0.70, bz - 4.2 + col * 1.18);
      }

      // Plush gold-trimmed velvet bar stools with backrests + cocktail shakers on counter
      for (let i = 0; i < 6; i++) {
        const sz = bz - 4.4 + i * 1.75;
        this._pushStatic(new THREE.CylinderGeometry(0.055, 0.16, 0.72, 6), matBrass, bx + 1.25, y0 + 0.36, sz);
        this._pushStatic(new THREE.CylinderGeometry(0.30, 0.28, 0.14, 8), matPlush, bx + 1.25, y0 + 0.76, sz);
        this._pushStatic(new THREE.BoxGeometry(0.08, 0.34, 0.42), matPlush, bx + 1.52, y0 + 0.96, sz);
      }
      for (const gz of [-3.2, 0.4, 3.0]) {
        this._pushStatic(new THREE.CylinderGeometry(0.12, 0.03, 0.16, 7), this._basic(0x99f0ff), bx + 0.25, y0 + 1.38, bz + gz);
        this._pushStatic(new THREE.CylinderGeometry(0.02, 0.08, 0.14, 6), matBrass, bx + 0.25, y0 + 1.28, bz + gz);
      }

      // Upgraded VIP Velvet Booths (exact same collision boxes -> NPCs never get stuck!)
      [-3.2, 2.2].forEach((offZ) => {
        this.addBox(2.2, 0.85, 1.4, b.cx + 1.0, y0 + 0.425, b.cz + offZ, matPlush, true, "furniture");
        this._pushStatic(new THREE.BoxGeometry(2.25, 0.55, 0.26), matPlush, b.cx + 1.0, y0 + 1.05, b.cz + offZ - 0.58);
        this._pushStatic(new THREE.BoxGeometry(2.28, 0.07, 0.28), matBrass, b.cx + 1.0, y0 + 1.34, b.cz + offZ - 0.58);
        this.addBox(1.5, 0.78, 1.2, b.cx + 1.0, y0 + 0.39, b.cz + offZ + 1.6, matWalnut, true, "furniture");
        this._pushStatic(new THREE.BoxGeometry(1.56, 0.07, 1.26), matMarble, b.cx + 1.0, y0 + 0.80, b.cz + offZ + 1.6);
        // Glowing candle votive + pink martini glass on each VIP table
        this._pushStatic(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 6), matWarmGlow, b.cx + 1.0, y0 + 0.91, b.cz + offZ + 1.6);
        this._pushStatic(new THREE.CylinderGeometry(0.11, 0.03, 0.14, 6), matPinkGlow, b.cx + 0.55, y0 + 0.95, b.cz + offZ + 1.5);
      });

      // 3 Hanging Brass & Pink Art-Deco Chandeliers + ceiling neon cove!
      for (const [cxOff, czOff] of [[-5.6, -2.5], [-5.6, 2.5], [1.0, 0.5]]) {
        this._pushStatic(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 5), matBrass, b.cx + cxOff, y0 + 3.82, b.cz + czOff);
        this._pushStatic(new THREE.CylinderGeometry(0.68, 0.68, 0.06, 10), matBrass, b.cx + cxOff, y0 + 3.44, b.cz + czOff);
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2;
          this._pushStatic(new THREE.SphereGeometry(0.09, 6, 6), matPinkGlow, b.cx + cxOff + Math.cos(ang) * 0.64, y0 + 3.48, b.cz + czOff + Math.sin(ang) * 0.64);
        }
      }
      this._pushStatic(new THREE.BoxGeometry(12.0, 0.08, 0.12), matPinkGlow, b.cx - 1.5, y0 + 4.08, b.cz - 10.1);

      // Sleek DJ Booth & Dual Speakers in SE corner (well clear of door & walkways!)
      this.addBox(2.2, 1.15, 1.4, b.cx + 8.0, y0 + 0.575, b.cz + 7.8, matBarFront, true, "furniture");
      this._pushStatic(new THREE.BoxGeometry(1.9, 0.45, 0.08), this._basic(0x48e5ff), b.cx + 8.0, y0 + 0.72, b.cz + 7.06);
      this._pushStatic(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 8), this._lambert(0x181a24), b.cx + 7.55, y0 + 1.18, b.cz + 7.8);
      this._pushStatic(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 8), this._lambert(0x181a24), b.cx + 8.45, y0 + 1.18, b.cz + 7.8);
      this.addBox(0.75, 1.85, 0.75, b.cx + 9.6, y0 + 0.925, b.cz + 8.8, this._lambert(0x191d2b), true, "furniture");
      this._pushStatic(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 8), matBrass, b.cx + 9.2, y0 + 1.25, b.cz + 8.8, 0, 0, Math.PI / 2);

      // Framed neon skyline lounge art on north wall
      this._pushStatic(new THREE.BoxGeometry(3.8, 1.8, 0.10), matBrass, b.cx - 1.2, y0 + 2.3, b.cz - 10.16);
      this._pushStatic(new THREE.BoxGeometry(3.5, 1.55, 0.08), matLoungeArt, b.cx - 1.2, y0 + 2.3, b.cz - 10.10);
    } else {
      // === O'MALLEY'S DIVE — HISTORIC MIDTOWN IRISH CORNER PUB ===
      const matPubWood = new THREE.MeshLambertMaterial({ map: createHardwoodTexture() });
      const matPubSign = new THREE.MeshBasicMaterial({ map: createSignTexture("COLD PINTS · O'MALLEY'S", "#072112", "#a8ffc4", "#2be86e") });
      const matSportsTV = new THREE.MeshBasicMaterial({ map: createSignTexture("NYG 24  ·  LIVE", "#0d3818", "#fff5a8", "#32e875") });
      const matMahogany = this._lambert(0x522916);
      const matGreenGlass = this._lambert(0x16803d, 0x0d5929, 0.45);

      // Warm scuffed hardwood pub floor (inset inside walls, avoids z-fighting!)
      this._pushStatic(new THREE.PlaneGeometry(19.6, 19.6), matPubWood, b.cx, y0 + 0.014, b.cz, -Math.PI / 2, 0, 0);

      // Classic heavy mahogany bar counter + brass footrail + 3 gleaming brass draft beer tap towers!
      this.addBox(1.4, 1.15, 11.5, bx, y0 + 0.575, bz, matMahogany, true, "counter");
      this.addBox(1.70, 0.14, 11.8, bx, y0 + 1.18, bz, this.matWoodMid, false, "decor");
      this._pushStatic(new THREE.BoxGeometry(0.08, 0.08, 11.4), matBrass, bx + 0.82, y0 + 0.20, bz);
      [-2.8, 0.0, 2.8].forEach((tz, ti) => {
        this._pushStatic(new THREE.CylinderGeometry(0.09, 0.12, 0.52, 7), matBrass, bx + 0.15, y0 + 1.48, bz + tz);
        const handleCol = [0x43f07d, 0xffb838, 0xe03444][ti];
        this._pushStatic(new THREE.CylinderGeometry(0.035, 0.025, 0.26, 6), this._lambert(handleCol), bx + 0.30, y0 + 1.66, bz + tz, 0, 0, -0.35);
      });

      // Backlit mahogany Irish pub shelf + 24 liquor bottles + glowing COLD PINTS neon sign + corner Sports TV!
      this.addBox(0.7, 3.0, 10.6, b.cx - 10.0, y0 + 1.5, bz, matMahogany, true, "shelf");
      this._pushStatic(new THREE.BoxGeometry(0.14, 0.16, 10.2), this._basic(0x43f07d), b.cx - 9.6, y0 + 2.95, bz);
      this._pushStatic(new THREE.BoxGeometry(0.14, 0.82, 4.6), matPubSign, b.cx - 10.12, y0 + 3.48, bz);
      const bottleColors = [0x43f07d, 0xffb838, 0xd4731e, 0x8f3a1e, 0xffd26b];
      for (let i = 0; i < 20; i++) {
        const tier = i % 2;
        const col = Math.floor(i / 2);
        const bm = this._lambert(bottleColors[i % bottleColors.length], bottleColors[i % bottleColors.length], 0.3);
        this._pushStatic(new THREE.CylinderGeometry(0.055, 0.075, 0.36, 5), bm, b.cx - 9.75, y0 + 1.55 + tier * 0.72, bz - 4.2 + col * 0.94);
      }
      // Corner Sports TV mounted high on south-west wall
      this._pushStatic(new THREE.BoxGeometry(2.2, 1.3, 0.14), this._lambert(0x161922), b.cx - 7.5, y0 + 3.1, b.cz + 9.95);
      this._pushStatic(new THREE.BoxGeometry(2.0, 1.1, 0.08), matSportsTV, b.cx - 7.5, y0 + 3.1, b.cz + 9.86);

      // Classic wooden Irish pub bar stools
      for (let i = 0; i < 6; i++) {
        const sz = bz - 4.4 + i * 1.75;
        this._pushStatic(new THREE.CylinderGeometry(0.06, 0.16, 0.72, 6), matWalnut, bx + 1.25, y0 + 0.36, sz);
        this._pushStatic(new THREE.CylinderGeometry(0.29, 0.29, 0.12, 8), this.matWoodMid, bx + 1.25, y0 + 0.76, sz);
      }

      // Regulation Pool Table (exact same collider -> NPCs walk smoothly around it!) + Billiard Balls + Green Stained-Glass Lamp!
      const px = b.cx + 0.8;
      const pz = b.cz + 2.2;
      this.addBox(3.0, 0.85, 1.8, px, y0 + 0.425, pz, matMahogany, true, "furniture");
      this._pushStatic(new THREE.BoxGeometry(2.68, 0.08, 1.48), this._lambert(0x189448, 0x0a3b1e, 0.22), px, y0 + 0.88, pz);
      // Rack of colored billiard balls + cue ball
      const ballCols = [0xffffff, 0xffd028, 0x2665d6, 0xe03444, 0x1a1c24, 0xff7b28, 0x8f2be0];
      [[-0.7, 0], [0.4, 0], [0.55, 0.1], [0.55, -0.1], [0.7, 0.2], [0.7, 0], [0.7, -0.2]].forEach(([bxo, bzo], bi) => {
        this._pushStatic(new THREE.SphereGeometry(0.055, 6, 6), this._lambert(ballCols[bi]), px + bxo, y0 + 0.96, pz + bzo);
      });
      // Classic hanging green stained-glass billiard lamp over pool table!
      this._pushStatic(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 5), matBrass, px - 0.7, y0 + 3.65, pz);
      this._pushStatic(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 5), matBrass, px + 0.7, y0 + 3.65, pz);
      this._pushStatic(new THREE.BoxGeometry(2.3, 0.34, 0.65), matGreenGlass, px, y0 + 2.98, pz);
      this._pushStatic(new THREE.BoxGeometry(2.1, 0.08, 0.45), matWarmGlow, px, y0 + 2.80, pz);

      // Retro Wurlitzer Jukebox with glowing neon arch (same collider!)
      this.addBox(1.1, 1.9, 0.9, b.cx + 2.5, y0 + 0.95, b.cz - 7.8, this._lambert(0x7a3418), true, "furniture");
      this._pushStatic(new THREE.BoxGeometry(0.95, 1.4, 0.08), this._basic(0xffb838), b.cx + 2.5, y0 + 1.05, b.cz - 7.32);
      this._pushStatic(new THREE.BoxGeometry(0.72, 0.55, 0.08), this._basic(0x48e5ff), b.cx + 2.5, y0 + 1.35, b.cz - 7.28);

      // === LIVE MUSIC STAGE ON BACK (SOUTH) WALL + 3-PIECE PETER GUNN BAND! ===
      const sx = b.cx - 0.1;
      const sz = b.cz + 8.15;
      const stageH = 0.55;
      const matStageDeck = this._lambert(0x3a2013);
      const matCurtain = this._lambert(0x5c1120);
      const matStageSign = new THREE.MeshBasicMaterial({
        map: createSignTexture("★ LIVE AT O'MALLEY'S ★", "#081c11", "#ffe680", "#43f07d")
      });

      // Raised hardwood stage platform (clear of pool table z=+3.1 & NPC aisle z<=+6.0!)
      this.addBox(8.0, stageH, 3.4, sx, y0 + stageH / 2, sz, matMahogany, true, "furniture");
      this._pushStatic(new THREE.BoxGeometry(7.92, 0.04, 3.32), matStageDeck, sx, y0 + stageH + 0.01, sz);
      this._pushStatic(new THREE.BoxGeometry(8.06, 0.08, 0.08), matBrass, sx, y0 + stageH - 0.02, sz - 1.70);
      // Side wooden step so player can hop onto the stage if desired
      this.addBox(0.75, 0.28, 1.15, sx + 4.35, y0 + 0.14, sz - 0.55, matWalnut, true, "furniture");

      // Deep crimson velvet stage backdrop curtain + pleated columns + mahogany frame + glowing neon banner!
      this._pushStatic(new THREE.BoxGeometry(7.8, 3.35, 0.12), matCurtain, sx, y0 + stageH + 1.67, b.cz + 10.02);
      for (let cxOff = -3.4; cxOff <= 3.41; cxOff += 0.85) {
        this._pushStatic(new THREE.CylinderGeometry(0.11, 0.11, 3.32, 6), matCurtain, sx + cxOff, y0 + stageH + 1.66, b.cz + 9.94);
      }
      this._pushStatic(new THREE.BoxGeometry(0.24, 3.55, 0.24), matMahogany, sx - 3.95, y0 + stageH + 1.77, b.cz + 9.96);
      this._pushStatic(new THREE.BoxGeometry(0.24, 3.55, 0.24), matMahogany, sx + 3.95, y0 + stageH + 1.77, b.cz + 9.96);
      this._pushStatic(new THREE.BoxGeometry(4.6, 0.68, 0.10), matStageSign, sx, y0 + 3.44, b.cz + 9.86);

      // Instantiate animated 3-piece live band (Bari Sax, Electric Guitar, Drums)!
      this.omalleysBand = new LiveBand(this.scene, { cx: sx, y: y0 + stageH, cz: sz });

      // Pub Dartboard moved neatly to east wall + 2 cozy whiskey-barrel high-top tables along SE wall!
      this._pushStatic(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 12), this._lambert(0x161820), b.cx + 10.12, y0 + 1.95, b.cz + 6.4, 0, 0, Math.PI / 2);
      this._pushStatic(new THREE.CylinderGeometry(0.32, 0.32, 0.09, 12), this.matRed, b.cx + 10.10, y0 + 1.95, b.cz + 6.4, 0, 0, Math.PI / 2);
      this._pushStatic(new THREE.CylinderGeometry(0.16, 0.16, 0.10, 10), this._lambert(0x28b85a), b.cx + 10.08, y0 + 1.95, b.cz + 6.4, 0, 0, Math.PI / 2);
      for (const bzOff of [4.8, 8.0]) {
        this.addBox(1.1, 1.02, 1.1, b.cx + 8.0, y0 + 0.51, b.cz + bzOff, matWalnut, true, "furniture");
        this._pushStatic(new THREE.CylinderGeometry(0.58, 0.58, 0.08, 10), this.matWoodMid, b.cx + 8.0, y0 + 1.04, b.cz + bzOff);
        this._pushStatic(new THREE.CylinderGeometry(0.08, 0.06, 0.22, 6), this._basic(0xffcf59), b.cx + 8.18, y0 + 1.18, b.cz + bzOff - 0.12); // frosty pint!
      }
      // Warm Edison pub bulb string across ceiling
      for (let ex = -5.5; ex <= 6.5; ex += 2.4) {
        this._pushStatic(new THREE.SphereGeometry(0.11, 6, 6), matWarmGlow, b.cx + ex, y0 + 3.92, b.cz - 1.5);
        this._pushStatic(new THREE.SphereGeometry(0.11, 6, 6), matWarmGlow, b.cx + ex, y0 + 3.92, b.cz + 4.5);
      }
    }

    this.interactables.push({
      id: `bartender_${b.barId}`,
      type: "bartender",
      barId: b.barId,
      barName: b.name,
      pos: new THREE.Vector3(bx + 1.6, y0 + 1.0, bz),
      bartenderPos: new THREE.Vector3(bx - 1.2, y0, bz),
      label: `Order Drink at ${b.name}`
    });
  }

  _furnishStoreInterior(b) {
    if (b.storeTheme === "cafe") {
      this._furnishVinylCafeInterior(b);
      return;
    }
    const y0 = b.floor1Y;
    const cxBar = b.cx - 6.8;
    const matBrass = this._lambert(0xe5bd57, 0x5c4312, 0.25);
    const matMarble = this._lambert(0xf0f4fa);
    const matWalnut = this._lambert(0x52311f);
    const matTile = new THREE.MeshLambertMaterial({ map: createMarbleTileTexture() });
    const matWarmGlow = this._basic(0xffe9b5);
    const matPlant = this._lambert(0x2da859);

    if (b.storeTheme === "bodega") {
      // === 24/7 MIDTOWN BODEGA — Checkered Tile, Glowing Drink Coolers, Flowers & Sleeping 3D Bodega Cat! ===
      this._pushStatic(new THREE.PlaneGeometry(19.6, 19.6), matTile, b.cx, y0 + 0.014, b.cz, -Math.PI / 2, 0, 0);
      this.addBox(1.3, 1.05, 5.5, cxBar, y0 + 0.525, b.cz, this._lambert(0x276b43), true, "counter");
      this.addBox(1.42, 0.08, 5.65, cxBar, y0 + 1.08, b.cz, matMarble, false, "decor");
      // Sleeping orange 3D Bodega Cat right on the deli counter!!
      this._pushStatic(new THREE.BoxGeometry(0.42, 0.20, 0.30), this._lambert(0xe88b35), cxBar + 0.12, y0 + 1.22, b.cz + 1.65);
      this._pushStatic(new THREE.BoxGeometry(0.22, 0.18, 0.22), this._lambert(0xf29f4b), cxBar + 0.34, y0 + 1.26, b.cz + 1.65);
      this._pushStatic(new THREE.ConeGeometry(0.05, 0.10, 4), this._lambert(0xe88b35), cxBar + 0.36, y0 + 1.40, b.cz + 1.58);
      this._pushStatic(new THREE.ConeGeometry(0.05, 0.10, 4), this._lambert(0xe88b35), cxBar + 0.36, y0 + 1.40, b.cz + 1.72);
      // Fresh bodega rose bucket by the counter
      this._pushStatic(new THREE.CylinderGeometry(0.22, 0.18, 0.42, 7), this._lambert(0x1f7d47), cxBar + 0.10, y0 + 1.32, b.cz - 1.8);
      this._pushStatic(new THREE.SphereGeometry(0.24, 7, 7), this.matRed, cxBar + 0.10, y0 + 1.62, b.cz - 1.8);
      // Neon DELI sign + glowing cold drink coolers along west & south walls
      const matDeliSign = new THREE.MeshBasicMaterial({ map: createSignTexture("CHOPPED CHEESE · FLOWERS", "#0a2414", "#b8ffce", "#34e878") });
      this._pushStatic(new THREE.BoxGeometry(0.12, 0.85, 5.2), matDeliSign, b.cx - 10.12, y0 + 3.2, b.cz);
      for (let c = 0; c < 4; c++) {
        const cz = b.cz - 4.2 + c * 2.8;
        this._pushStatic(new THREE.BoxGeometry(0.65, 2.5, 2.3), this._lambert(0x1e2c3a), b.cx - 9.8, y0 + 1.25, cz);
        this._pushStatic(new THREE.BoxGeometry(0.08, 2.1, 2.0), this._basic(c % 2 === 0 ? 0x62e8ff : 0x6bffa8), b.cx - 9.42, y0 + 1.3, cz);
      }
      // Colorful snack & grocery aisles (exact same shelf colliders -> NPCs never get stuck!)
      const packCols = [0xff4c65, 0xffb838, 0x43f07d, 0x48e5ff, 0xff7be0];
      [-2.5, 1.2].forEach((ox, ri) => {
        this.addBox(1.1, 1.85, 6.2, b.cx + ox, y0 + 0.925, b.cz + 2.2, this._lambert(0x28543d), true, "shelf");
        for (let k = 0; k < 10; k++) {
          this._pushStatic(new THREE.BoxGeometry(1.18, 0.28, 0.42), this._lambert(packCols[(k + ri * 2) % packCols.length]), b.cx + ox, y0 + 0.72 + (k % 2) * 0.65, b.cz - 0.3 + k * 0.54);
        }
      });
      this._pushStatic(new THREE.BoxGeometry(7.2, 0.10, 0.65), this._basic(0xe6fff2), b.cx - 1.5, y0 + 4.1, b.cz + 1.0);
    } else if (b.storeTheme === "pizza") {
      // === JOE'S LATE-NIGHT PIZZA — Red-Checkered Tile, Brick Wood-Fired Oven, Giant 3D Pepperoni Slices! ===
      const matPizzaFloor = new THREE.MeshLambertMaterial({ map: createMarbleTileTexture() });
      const matPizzaSign = new THREE.MeshBasicMaterial({ map: createSignTexture("HOT SLICES $3 · HEART PIES", "#2b0d06", "#ffe39c", "#ff5e24") });
      this._pushStatic(new THREE.PlaneGeometry(19.6, 19.6), matPizzaFloor, b.cx, y0 + 0.014, b.cz, -Math.PI / 2, 0, 0);
      this.addBox(1.3, 1.05, 5.5, cxBar, y0 + 0.525, b.cz, this._lambert(0x8c2a1e), true, "counter");
      this.addBox(1.42, 0.10, 5.65, cxBar, y0 + 1.08, b.cz, matMarble, false, "decor");
      // Glass warm display case with 3 giant 3D pepperoni pizzas!
      this._pushStatic(new THREE.BoxGeometry(0.85, 0.46, 3.8), this.matGlass, cxBar + 0.08, y0 + 1.35, b.cz);
      for (const pz of [-1.2, 0.0, 1.2]) {
        this._pushStatic(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 12), this._lambert(0xe3a84b), cxBar + 0.08, y0 + 1.20, b.cz + pz);
        this._pushStatic(new THREE.CylinderGeometry(0.38, 0.38, 0.07, 12), this._lambert(0xffcf4d), cxBar + 0.08, y0 + 1.21, b.cz + pz);
        this._pushStatic(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 6), this.matRed, cxBar + 0.18, y0 + 1.22, b.cz + pz + 0.12);
      }
      // Glowing brick wood-fired pizza oven on west wall!
      this.addBox(1.4, 2.6, 4.4, b.cx - 9.6, y0 + 1.3, b.cz, this._lambert(0x7d3426), true, "shelf");
      this._pushStatic(new THREE.BoxGeometry(0.16, 0.85, 1.8), this._basic(0xff7724), b.cx - 8.85, y0 + 1.25, b.cz);
      this._pushStatic(new THREE.BoxGeometry(0.12, 0.85, 5.2), matPizzaSign, b.cx - 10.12, y0 + 3.28, b.cz);
      // Classic pizzeria red-checkered dining booths/islands (same aisle footprints!)
      [-2.5, 1.2].forEach((ox) => {
        this.addBox(1.1, 0.92, 6.2, b.cx + ox, y0 + 0.46, b.cz + 2.2, this._lambert(0x78231a), true, "shelf");
        this._pushStatic(new THREE.BoxGeometry(1.18, 0.08, 6.28), this._lambert(0xe84838), b.cx + ox, y0 + 0.95, b.cz + 2.2);
        for (const tz of [0.0, 2.2, 4.4]) {
          this._pushStatic(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 6), matMarble, b.cx + ox - 0.15, y0 + 1.08, b.cz + tz);
          this._pushStatic(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 6), this.matRed, b.cx + ox + 0.15, y0 + 1.08, b.cz + tz);
        }
      });
      // Warm hanging red pizzeria pendant globes
      for (const [lx, lz] of [[-2.5, 1.0], [1.2, 3.2], [-6.6, 0]]) {
        this._pushStatic(new THREE.SphereGeometry(0.24, 7, 7), matWarmGlow, b.cx + lx, y0 + 3.25, b.cz + lz);
      }
    } else if (b.storeTheme === "tech") {
      // === NEON TECH & GADGETS — Sleek Futuristic Cyan-White Apple/Cyber Showroom! ===
      const matTechFloor = this._lambert(0xdfe8f5);
      const matCyanGlow = this._basic(0x48e5ff);
      const matTechSign = new THREE.MeshBasicMaterial({ map: createSignTexture("NEON TECH · LUXURY GEAR", "#061426", "#99f5ff", "#00d9ff") });
      this._pushStatic(new THREE.PlaneGeometry(19.6, 19.6), matTechFloor, b.cx, y0 + 0.014, b.cz, -Math.PI / 2, 0, 0);
      this.addBox(1.3, 1.05, 5.5, cxBar, y0 + 0.525, b.cz, this._lambert(0x162136), true, "counter");
      this.addBox(1.42, 0.08, 5.65, cxBar, y0 + 1.08, b.cz, matMarble, false, "decor");
      this._pushStatic(new THREE.BoxGeometry(0.06, 0.06, 5.5), matCyanGlow, cxBar + 0.72, y0 + 1.00, b.cz);
      this._pushStatic(new THREE.BoxGeometry(0.12, 1.05, 5.8), matTechSign, b.cx - 10.12, y0 + 2.8, b.cz);
      // Sleek illuminated glass gadget display islands with glowing gold smartwatches, laptops & VR headsets!
      [-2.5, 1.2].forEach((ox) => {
        this.addBox(1.1, 0.96, 6.2, b.cx + ox, y0 + 0.48, b.cz + 2.2, matMarble, true, "shelf");
        this._pushStatic(new THREE.BoxGeometry(1.16, 0.06, 6.26), matCyanGlow, b.cx + ox, y0 + 0.96, b.cz + 2.2);
        for (let g = 0; g < 5; g++) {
          const gz = b.cz - 0.1 + g * 1.15;
          this._pushStatic(new THREE.BoxGeometry(0.46, 0.05, 0.34), this._lambert(0x1c2230), b.cx + ox, y0 + 1.02, gz);
          this._pushStatic(new THREE.BoxGeometry(0.44, 0.32, 0.05), g % 2 === 0 ? matCyanGlow : matBrass, b.cx + ox, y0 + 1.18, gz - 0.16, -0.2, 0, 0);
        }
      });
      // Futuristic cyan neon ceiling light bars
      for (const lz of [-3.5, 1.5, 6.5]) {
        this._pushStatic(new THREE.BoxGeometry(9.0, 0.08, 0.22), matCyanGlow, b.cx - 1.0, y0 + 4.05, b.cz + lz);
      }
    } else if (b.storeTheme === "boutique") {
      // === SOHO STYLE BOUTIQUE — Pink Marble, Brass Designer Racks, Velvet Handbag Pedestals & Gold Mirror! ===
      const matBoutiqueFloor = this._lambert(0xf7e4ef);
      const matPinkGlow = this._basic(0xff7be5);
      const matBoutiqueSign = new THREE.MeshBasicMaterial({ map: createSignTexture("SOHO COUTURE · LUXURY", "#240a1d", "#ffd6f4", "#ff4fd8") });
      this._pushStatic(new THREE.PlaneGeometry(19.6, 19.6), matBoutiqueFloor, b.cx, y0 + 0.014, b.cz, -Math.PI / 2, 0, 0);
      this.addBox(1.3, 1.05, 5.5, cxBar, y0 + 0.525, b.cz, this._lambert(0x4a1638), true, "counter");
      this.addBox(1.42, 0.09, 5.65, cxBar, y0 + 1.08, b.cz, matMarble, false, "decor");
      this._pushStatic(new THREE.BoxGeometry(0.12, 0.95, 5.2), matBoutiqueSign, b.cx - 10.12, y0 + 3.1, b.cz);
      // Luxury velvet designer handbag pedestals & brass clothing racks (same aisle footprints!)
      const dressCols = [0xff4fd8, 0x222638, 0xd63649, 0xe5bd57, 0x48e5ff];
      [-2.5, 1.2].forEach((ox, ri) => {
        this.addBox(1.1, 0.92, 6.2, b.cx + ox, y0 + 0.46, b.cz + 2.2, this._lambert(0x6e1f52), true, "shelf");
        this._pushStatic(new THREE.BoxGeometry(1.16, 0.07, 6.26), matBrass, b.cx + ox, y0 + 0.94, b.cz + 2.2);
        // Brass overhead garment rail + hanging designer outfits & luxury handbags!
        this._pushStatic(new THREE.CylinderGeometry(0.035, 0.035, 6.0, 6), matBrass, b.cx + ox, y0 + 2.15, b.cz + 2.2, Math.PI / 2, 0, 0);
        for (let k = 0; k < 6; k++) {
          const kz = b.cz - 0.2 + k * 0.95;
          const dc = dressCols[(k + ri * 2) % dressCols.length];
          this._pushStatic(new THREE.BoxGeometry(0.52, 0.72, 0.14), this._lambert(dc), b.cx + ox, y0 + 1.65, kz);
          // Designer handbag on pedestal top
          this._pushStatic(new THREE.BoxGeometry(0.32, 0.26, 0.16), this._lambert(k % 2 === 0 ? 0xff4fd8 : 0xe5bd57), b.cx + ox, y0 + 1.12, kz);
        }
      });
      // Full-length gold-framed dressing mirror on south wall + chandelier!
      this._pushStatic(new THREE.BoxGeometry(2.4, 2.8, 0.10), matBrass, b.cx - 1.0, y0 + 1.65, b.cz + 10.14);
      this._pushStatic(new THREE.BoxGeometry(2.1, 2.5, 0.08), this._basic(0xd9f5ff), b.cx - 1.0, y0 + 1.65, b.cz + 10.08);
      this._pushStatic(new THREE.CylinderGeometry(0.75, 0.75, 0.07, 10), matBrass, b.cx - 0.6, y0 + 3.55, b.cz + 2.2);
      this._pushStatic(new THREE.SphereGeometry(0.18, 7, 7), matPinkGlow, b.cx - 0.6, y0 + 3.45, b.cz + 2.2);
    } else {
      // === 24H MIDTOWN PHARMACY — Crisp Mint/White Tile, Glowing RX & Luxury Perfume Counter! ===
      const matRxFloor = this._lambert(0xe4f5f7);
      const matRxGlow = this._basic(0x3be8ff);
      const matRxSign = new THREE.MeshBasicMaterial({ map: createSignTexture("24H RX · LUXURY PERFUME", "#07212b", "#b8f7ff", "#2de2ff") });
      this._pushStatic(new THREE.PlaneGeometry(19.6, 19.6), matRxFloor, b.cx, y0 + 0.014, b.cz, -Math.PI / 2, 0, 0);
      this.addBox(1.3, 1.05, 5.5, cxBar, y0 + 0.525, b.cz, this._lambert(0x1f6478), true, "counter");
      this.addBox(1.42, 0.09, 5.65, cxBar, y0 + 1.08, b.cz, matMarble, false, "decor");
      // Glowing glass perfume display case with jewel-toned luxury fragrance bottles!
      this._pushStatic(new THREE.BoxGeometry(0.75, 0.54, 2.8), this.matGlass, cxBar + 0.06, y0 + 1.38, b.cz);
      [0xff4fd8, 0x48e5ff, 0xffd447, 0xb36bff].forEach((pc, pi) => {
        this._pushStatic(new THREE.CylinderGeometry(0.08, 0.11, 0.24, 7), this._lambert(pc, pc, 0.45), cxBar + 0.06, y0 + 1.24, b.cz - 0.9 + pi * 0.6);
      });
      this._pushStatic(new THREE.BoxGeometry(0.12, 0.95, 5.2), matRxSign, b.cx - 10.12, y0 + 3.1, b.cz);
      // Bright stocked pharmacy & wellness aisles (exact same colliders!)
      const boxCols = [0x3be8ff, 0x43f07d, 0xff6b8a, 0xffd447, 0xffffff];
      [-2.5, 1.2].forEach((ox, ri) => {
        this.addBox(1.1, 1.85, 6.2, b.cx + ox, y0 + 0.925, b.cz + 2.2, matMarble, true, "shelf");
        for (let k = 0; k < 10; k++) {
          this._pushStatic(new THREE.BoxGeometry(1.18, 0.25, 0.42), this._lambert(boxCols[(k + ri) % boxCols.length]), b.cx + ox, y0 + 0.72 + (k % 2) * 0.62, b.cz - 0.3 + k * 0.54);
        }
      });
      this._pushStatic(new THREE.BoxGeometry(7.2, 0.10, 0.7), matRxGlow, b.cx - 1.5, y0 + 4.1, b.cz + 1.0);
    }

    // Potted greenery in corner + Store Clerk Interactable for buying luxury gifts to impress dates!
    this._pushStatic(new THREE.CylinderGeometry(0.28, 0.22, 0.5, 7), matMarble, b.cx + 8.8, y0 + 0.25, b.cz + 8.8);
    this._pushStatic(new THREE.DodecahedronGeometry(0.58, 0), matPlant, b.cx + 8.8, y0 + 0.98, b.cz + 8.8);

    this.interactables.push({
      id: `store_${b.id}`,
      type: "store_clerk",
      storeTheme: b.storeTheme,
      storeId: b.id,
      barName: b.name,
      pos: new THREE.Vector3(cxBar + 1.5, y0 + 1.0, b.cz),
      bartenderPos: new THREE.Vector3(cxBar - 1.2, y0, b.cz),
      label: `🛍️ Shop Gifts at ${b.name}`
    });
  }

  // === BLEEKER VINYL & CAFE — Artisanal Espresso Bar, Flip-Through Vinyl Crates & Spinning Hi-Fi Turntable! ===
  _furnishVinylCafeInterior(b) {
    const y0 = b.floor1Y;
    const matCafeWood = new THREE.MeshLambertMaterial({ map: createHardwoodTexture() });
    const matCafeRug = new THREE.MeshLambertMaterial({ map: createLoftRugTexture() });
    const matMenuBoard = new THREE.MeshBasicMaterial({ map: createSignTexture("ESPRESSO · COLD BREW · VINYL", "#121714", "#ffe8b0", "#ffb838") });
    const matWalnut = this._lambert(0x52311f);
    const matMarble = this._lambert(0xf2efe6);
    const matBrass = this._lambert(0xe5bd57, 0x5c4312, 0.25);
    const matSteel = this._lambert(0xc2ccdc);
    const matWarmGlow = this._basic(0xffe7ae);
    const matPlant = this._lambert(0x2da859);

    // Warm espresso hardwood floor + cozy Persian listening rug in SE lounge corner
    this._pushStatic(new THREE.PlaneGeometry(19.6, 19.6), matCafeWood, b.cx, y0 + 0.014, b.cz, -Math.PI / 2, 0, 0);
    this._pushStatic(new THREE.PlaneGeometry(6.0, 5.4), matCafeRug, b.cx + 6.8, y0 + 0.022, b.cz + 6.4, -Math.PI / 2, 0, 0);

    // 1. ARTISANAL ESPRESSO & PASTRY BAR (keeps exact store counter footprint -> NPC aisles stay 100% clear!)
    const cxBar = b.cx - 6.8;
    this.addBox(1.3, 1.05, 5.5, cxBar, y0 + 0.525, b.cz, matWalnut, true, "counter");
    this.addBox(1.42, 0.10, 5.65, cxBar, y0 + 1.08, b.cz, matMarble, false, "decor");
    // Gleaming 2-Group Commercial Chrome Espresso Machine!
    this._pushStatic(new THREE.BoxGeometry(0.65, 0.56, 1.25), matSteel, cxBar - 0.1, y0 + 1.40, b.cz - 1.35);
    this._pushStatic(new THREE.BoxGeometry(0.68, 0.10, 1.28), matBrass, cxBar - 0.1, y0 + 1.68, b.cz - 1.35);
    // Glass Pastry Display Case stocked with croissants & donuts!
    this._pushStatic(new THREE.BoxGeometry(0.75, 0.52, 1.45), this.matGlass, cxBar + 0.05, y0 + 1.38, b.cz + 1.45);
    [0xe0a243, 0xff7be0, 0x6e3a20, 0xe8b050].forEach((pc, pi) => {
      this._pushStatic(new THREE.SphereGeometry(0.12, 7, 6), this._lambert(pc), cxBar + 0.05, y0 + 1.24, b.cz + 1.0 + pi * 0.30);
    });
    // Back espresso shelving + Chalkboard Menu Sign + hanging Edison pendants!
    this.addBox(0.65, 2.6, 6.2, b.cx - 10.0, y0 + 1.3, b.cz, matWalnut, true, "shelf");
    this._pushStatic(new THREE.BoxGeometry(0.12, 0.95, 5.2), matMenuBoard, b.cx - 10.12, y0 + 3.25, b.cz);
    for (const pz of [-1.8, 0.0, 1.8]) {
      this._pushStatic(new THREE.CylinderGeometry(0.025, 0.025, 1.15, 5), matBrass, cxBar + 0.2, y0 + 3.65, b.cz + pz);
      this._pushStatic(new THREE.SphereGeometry(0.18, 7, 7), matWarmGlow, cxBar + 0.2, y0 + 3.02, b.cz + pz);
    }

    // 2. AUTHENTIC FLIP-THROUGH VINYL RECORD BINS (exact same shelf footprint dx = -2.5 & +1.2!)
    const albumCols = [0xff4fd8, 0xffb838, 0x48e5ff, 0x43f07d, 0xe03c4b, 0x9b59ff, 0xf2e8cf, 0xff7b28];
    [-2.5, 1.2].forEach((ox, rackIdx) => {
      this.addBox(1.1, 1.05, 6.2, b.cx + ox, y0 + 0.525, b.cz + 2.2, matWalnut, true, "shelf");
      this._pushStatic(new THREE.BoxGeometry(1.16, 0.06, 6.26), matBrass, b.cx + ox, y0 + 1.06, b.cz + 2.2);
      // Dozens of colorful vinyl LP album sleeves standing upright in the flip bins!
      for (let r = 0; r < 14; r++) {
        const ac = albumCols[(r + rackIdx * 3) % albumCols.length];
        this._pushStatic(
          new THREE.BoxGeometry(0.84, 0.42, 0.09),
          this._lambert(ac),
          b.cx + ox,
          y0 + 1.24,
          b.cz - 0.5 + r * 0.41,
          0.16,
          0,
          0
        );
      }
      // Overhead glowing brass record-aisle track light
      this._pushStatic(new THREE.BoxGeometry(0.18, 0.08, 5.4), matWarmGlow, b.cx + ox, y0 + 3.85, b.cz + 2.2);
    });

    // 3. HI-FI SPINNING VINYL TURNTABLE LISTENING STATION (East wall, clear of stairs & aisles!)
    const ttX = b.cx + 8.6;
    const ttZ = b.cz + 2.8;
    this.addBox(1.3, 0.96, 2.6, ttX, y0 + 0.48, ttZ, matWalnut, true, "furniture");
    // Turntable plinth + brass tonearm + glowing tube amp!
    this._pushStatic(new THREE.BoxGeometry(0.75, 0.12, 0.85), this._lambert(0x222633), ttX, y0 + 1.02, ttZ - 0.45);
    this._pushStatic(new THREE.BoxGeometry(0.05, 0.04, 0.42), matBrass, ttX + 0.24, y0 + 1.12, ttZ - 0.45, 0, -0.35, 0);
    // Tube amplifier with warm glowing vacuum tubes
    this._pushStatic(new THREE.BoxGeometry(0.65, 0.26, 0.72), this._lambert(0x1b1e28), ttX, y0 + 1.10, ttZ + 0.55);
    for (const tz of [0.38, 0.55, 0.72]) {
      this._pushStatic(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 6), this._basic(0xff9c38), ttX - 0.12, y0 + 1.30, ttZ + tz);
    }
    // Twin vintage walnut Hi-Fi studio speakers flanking the turntable!
    for (const spZ of [-1.75, 1.75]) {
      this.addBox(0.8, 1.55, 0.8, ttX, y0 + 0.775, ttZ + spZ, matWalnut, true, "furniture");
      this._pushStatic(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 10), matBrass, ttX - 0.42, y0 + 1.10, ttZ + spZ, 0, 0, Math.PI / 2);
      this._pushStatic(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 10), this._lambert(0x141720), ttX - 0.42, y0 + 0.55, ttZ + spZ, 0, 0, Math.PI / 2);
    }

    // Dynamic Spinning 3D Vinyl Record Mesh on the turntable!
    const vinylGroup = new THREE.Group();
    vinylGroup.position.set(ttX - 0.04, y0 + 1.10, ttZ - 0.45);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.025, 18), this._lambert(0x11131a));
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 12), this.matRed);
    const marker = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.032, 0.02), matBrass);
    marker.position.x = 0.14;
    vinylGroup.add(disc, label, marker);
    this.scene.add(vinylGroup);
    this.vinylRecordMesh = vinylGroup;

    // 4. COZY CAFE BISTRO TABLES, POTTED PLANTS & FRAMED VINYL ALBUM ART WALL!
    for (const tzOff of [6.4, 8.8]) {
      const tx = b.cx + 6.4;
      const tz = b.cz + tzOff;
      this.addBox(1.15, 0.08, 1.15, tx, y0 + 0.78, tz, matMarble, true, "furniture");
      this._pushStatic(new THREE.CylinderGeometry(0.06, 0.22, 0.76, 8), matBrass, tx, y0 + 0.38, tz);
      this._pushStatic(new THREE.CylinderGeometry(0.08, 0.06, 0.14, 7), this.matWhite, tx - 0.18, y0 + 0.89, tz); // ceramic mug
      this._pushStatic(new THREE.BoxGeometry(0.55, 0.08, 0.55), matWalnut, tx - 0.9, y0 + 0.45, tz);
      this._pushStatic(new THREE.BoxGeometry(0.55, 0.08, 0.55), matWalnut, tx + 0.9, y0 + 0.45, tz);
    }
    // Framed vinyl album sleeve gallery along south wall!
    for (let a = 0; a < 6; a++) {
      const ax = b.cx - 6.8 + a * 2.4;
      this._pushStatic(new THREE.BoxGeometry(1.15, 1.15, 0.08), matBrass, ax, y0 + 2.35, b.cz + 10.14);
      this._pushStatic(new THREE.BoxGeometry(0.98, 0.98, 0.08), this._lambert(albumCols[a % albumCols.length]), ax, y0 + 2.35, b.cz + 10.09);
      this._pushStatic(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 12), this._lambert(0x141722), ax + 0.22, y0 + 2.35, b.cz + 10.05, Math.PI / 2, 0, 0);
    }
    // Lush cafe plants in corners
    for (const [px, pz] of [[-9.0, 8.8], [9.0, 9.0]]) {
      this._pushStatic(new THREE.CylinderGeometry(0.30, 0.22, 0.52, 7), matMarble, b.cx + px, y0 + 0.26, b.cz + pz);
      this._pushStatic(new THREE.DodecahedronGeometry(0.62, 0), matPlant, b.cx + px, y0 + 1.05, b.cz + pz);
    }

    // Cafe Barista Interactable (Buy artisanal coffee to sober up!)
    this.interactables.push({
      id: "barista_bleeker",
      type: "cafe_barista",
      barId: "bleeker_cafe",
      barName: b.name,
      pos: new THREE.Vector3(cxBar + 1.5, y0 + 1.0, b.cz),
      bartenderPos: new THREE.Vector3(cxBar - 1.2, y0, b.cz),
      label: `☕ Order Coffee & Sober Up (${b.name})`
    });
  }

  updateVinylSpin(dt) {
    if (this.vinylRecordMesh) {
      this.vinylRecordMesh.rotation.y += dt * 1.85;
    }
  }

  updateLiveBand(dt, bandAudioState, isPlayerInside) {
    if (this.omalleysBand) {
      this.omalleysBand.update(dt, bandAudioState, isPlayerInside);
    }
  }

  // Fancy NYC Apartment Lobbies (3 distinct architectural styles matching each building's facade!)
  _furnishLobbyInterior(b) {
    const y0 = b.floor1Y;
    const matBrass = this._lambert(0xe5bd57, 0x5c4312, 0.25);
    const matMarble = this._lambert(0xedf2fa);
    const matTile = new THREE.MeshLambertMaterial({ map: createMarbleTileTexture() });
    const matRug = new THREE.MeshLambertMaterial({ map: createLoftRugTexture() });
    const matArt = new THREE.MeshBasicMaterial({ map: createSkylineArtTexture(b.style === "deco" ? "#ffb838" : "#48e5ff") });
    const matWarmGlow = this._basic(0xffe9b5);
    const matPlant = this._lambert(0x2da859);

    // Polished marble tile floor + ornate lobby rug in center!
    this._pushStatic(new THREE.PlaneGeometry(19.6, 19.6), matTile, b.cx, y0 + 0.014, b.cz, -Math.PI / 2, 0, 0);
    this._pushStatic(new THREE.PlaneGeometry(6.8, 5.4), matRug, b.cx + 0.8, y0 + 0.022, b.cz + 1.0, -Math.PI / 2, 0, 0);

    // Upgraded concierge reception desk (exact same collider -> NPCs walk smoothly around it!)
    const deskMat = b.style === "brick" ? this._lambert(0x522b1a) : b.style === "deco" ? this._lambert(0x2d243b) : this._lambert(0x1f344d);
    this.addBox(1.4, 1.1, 4.8, b.cx - 6.5, y0 + 0.55, b.cz, deskMat, true, "counter");
    this.addBox(1.52, 0.09, 4.95, b.cx - 6.5, y0 + 1.12, b.cz, matMarble, false, "decor");
    this._pushStatic(new THREE.BoxGeometry(0.08, 0.08, 4.6), matBrass, b.cx - 5.75, y0 + 0.96, b.cz);
    // Brass concierge lamp & floral vase on desk
    this._pushStatic(new THREE.CylinderGeometry(0.06, 0.11, 0.30, 6), matBrass, b.cx - 6.4, y0 + 1.32, b.cz - 1.5);
    this._pushStatic(new THREE.SphereGeometry(0.18, 7, 7), matWarmGlow, b.cx - 6.4, y0 + 1.54, b.cz - 1.5);
    this._pushStatic(new THREE.CylinderGeometry(0.12, 0.09, 0.28, 7), matMarble, b.cx - 6.4, y0 + 1.30, b.cz + 1.4);
    this._pushStatic(new THREE.SphereGeometry(0.19, 7, 7), this._lambert(b.accent), b.cx - 6.4, y0 + 1.52, b.cz + 1.4);

    // Brass NYC apartment mailbox bank on west wall + framed Manhattan skyline art!
    this.addBox(0.5, 1.9, 3.6, b.cx - 10.1, y0 + 1.45, b.cz - 5.2, matBrass, false, "decor");
    this._pushStatic(new THREE.BoxGeometry(0.10, 1.75, 3.2), matBrass, b.cx - 10.12, y0 + 2.15, b.cz + 4.4);
    this._pushStatic(new THREE.BoxGeometry(0.08, 1.52, 2.95), matArt, b.cx - 10.06, y0 + 2.15, b.cz + 4.4);

    // Hanging lobby chandelier + potted corner palms!
    this._pushStatic(new THREE.CylinderGeometry(0.035, 0.035, 0.78, 6), matBrass, b.cx - 0.5, y0 + 3.80, b.cz + 0.5);
    this._pushStatic(new THREE.CylinderGeometry(0.82, 0.82, 0.07, 10), matBrass, b.cx - 0.5, y0 + 3.40, b.cz + 0.5);
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2;
      this._pushStatic(new THREE.SphereGeometry(0.10, 6, 6), matWarmGlow, b.cx - 0.5 + Math.cos(ang) * 0.78, y0 + 3.46, b.cz + 0.5 + Math.sin(ang) * 0.78);
    }
    for (const [px, pz] of [[-8.8, 8.6], [8.6, 8.6]]) {
      this._pushStatic(new THREE.CylinderGeometry(0.32, 0.24, 0.58, 8), matMarble, b.cx + px, y0 + 0.29, b.cz + pz);
      this._pushStatic(new THREE.DodecahedronGeometry(0.68, 0), matPlant, b.cx + px, y0 + 1.15, b.cz + pz);
    }
    // Cozy lobby waiting bench tucked along SE wall (well clear of doorways & stairs!)
    this.addBox(1.1, 0.56, 3.2, b.cx + 8.6, y0 + 0.28, b.cz + 4.2, this._lambert(b.accent), true, "furniture");
  }

  _furnishApartmentFloor(b) {
    if (b.isPlayerHome) {
      this._furnishPlayerLoft(b);
      return;
    }
    const y2 = b.floor2Y;

    // 4 curated luxury Manhattan upstairs interior palettes varied by building style & kind!
    const theme = b.style === "brick"
      ? { sofa: 0x6b2833, duvet: 0x8a3444, pillow: 0xf4cf76, wood: 0x4f2c1c, accentHex: "#ff9b54", artHex: "#ff8c42" }
      : b.style === "deco"
        ? { sofa: 0x1d4d4f, duvet: 0x1e5c5e, pillow: 0xf0c259, wood: 0x3b2218, accentHex: "#ffd059", artHex: "#ffb838" }
        : b.style === "glass"
          ? { sofa: 0x264b73, duvet: 0x2a5682, pillow: 0x7be0ff, wood: 0x5c3e2b, accentHex: "#5ce1ff", artHex: "#48e5ff" }
          : { sofa: 0x4a2961, duvet: 0x5c2c73, pillow: 0xff7bd5, wood: 0x2f232e, accentHex: "#ff4fd8", artHex: "#ff4fd8" };

    // Shared luxury textures cached on `this` so all 15 upstairs apartments batch into minimal GPU draw calls!
    if (!this._aptSharedMats) {
      this._aptSharedMats = {
        hardwood: new THREE.MeshLambertMaterial({ map: createHardwoodTexture() }),
        rug: new THREE.MeshLambertMaterial({ map: createLoftRugTexture() }),
        artPink: new THREE.MeshBasicMaterial({ map: createSkylineArtTexture("#ff4fd8") }),
        artGold: new THREE.MeshBasicMaterial({ map: createSkylineArtTexture("#ffb838") }),
        artCyan: new THREE.MeshBasicMaterial({ map: createSkylineArtTexture("#48e5ff") }),
        artWarm: new THREE.MeshBasicMaterial({ map: createSkylineArtTexture("#ff8c42") }),
        tvScreen: new THREE.MeshBasicMaterial({ map: createSkylineArtTexture("#63c5ff") })
      };
    }
    const sm = this._aptSharedMats;
    const matArt = b.style === "brick" ? sm.artWarm : b.style === "deco" ? sm.artGold : b.style === "glass" ? sm.artCyan : sm.artPink;
    const matBrass = this._lambert(0xe5bd57, 0x5c4312, 0.25);
    const matMarble = this._lambert(0xedf2fa);
    const matWood = this._lambert(theme.wood);
    const matSofa = this._lambert(theme.sofa);
    const matDuvet = this._lambert(theme.duvet);
    const matPillowAcc = this._lambert(theme.pillow);
    const matCream = this._lambert(0xf7f2e8);
    const matWarmGlow = this._basic(0xffe9b5);
    const matPlant = this._lambert(0x2da859);
    const matTVFrame = this._lambert(0x161922);

    // 1. Rich Herringbone Hardwood Floor + Ornate Patterned Area Rug + Perimeter Crown Trim!
    this._pushStatic(new THREE.PlaneGeometry(14.8, 19.8), sm.hardwood, b.cx - 2.6, y2 + 0.015, b.cz, -Math.PI / 2, 0, 0);
    this._pushStatic(new THREE.PlaneGeometry(6.8, 5.4), sm.rug, b.cx - 3.0, y2 + 0.032, b.cz + 2.2, -Math.PI / 2, 0, 0);
    this._pushStatic(new THREE.BoxGeometry(14.6, 0.14, 0.12), matBrass, b.cx - 2.6, y2 + 4.02, b.cz - 10.05);
    this._pushStatic(new THREE.BoxGeometry(14.6, 0.14, 0.12), matBrass, b.cx - 2.6, y2 + 4.02, b.cz + 10.05);

    // 2. Boutique King Bed Suite (EXACT same bed collider -> NPCs & bed hookups work identically!)
    const bedX = b.cx - 6.5;
    const bedZ = b.cz - 4.8;
    this.addBox(2.6, 0.55, 3.0, bedX, y2 + 0.275, bedZ, matWood, true, "bed");
    this.addBox(2.44, 0.26, 2.84, bedX, y2 + 0.65, bedZ, matCream, false, "decor");
    // Folded luxury duvet & throw across lower half of mattress
    this._pushStatic(new THREE.BoxGeometry(2.48, 0.12, 1.75), matDuvet, bedX, y2 + 0.76, bedZ + 0.52);
    this._pushStatic(new THREE.BoxGeometry(2.50, 0.06, 0.42), matPillowAcc, bedX, y2 + 0.82, bedZ + 1.12);
    // Tall tufted upholstered headboard with gleaming brass border!
    this._pushStatic(new THREE.BoxGeometry(2.74, 1.48, 0.18), matDuvet, bedX, y2 + 1.05, bedZ - 1.54);
    this._pushStatic(new THREE.BoxGeometry(2.80, 0.08, 0.22), matBrass, bedX, y2 + 1.80, bedZ - 1.54);
    // Plush sleeping pillows + accent velvet throw pillows
    this._pushStatic(new THREE.BoxGeometry(0.92, 0.20, 0.52), matCream, bedX - 0.56, y2 + 0.88, bedZ - 1.05);
    this._pushStatic(new THREE.BoxGeometry(0.92, 0.20, 0.52), matCream, bedX + 0.56, y2 + 0.88, bedZ - 1.05);
    this._pushStatic(new THREE.BoxGeometry(0.56, 0.20, 0.30), matPillowAcc, bedX - 0.45, y2 + 0.90, bedZ - 0.68);
    this._pushStatic(new THREE.BoxGeometry(0.56, 0.20, 0.30), matPillowAcc, bedX + 0.45, y2 + 0.90, bedZ - 0.68);

    // Flanking Walnut Nightstands with Warm Glowing Brass Bedside Lamps!
    for (const nxOff of [-1.72, 1.72]) {
      this._pushStatic(new THREE.BoxGeometry(0.68, 0.60, 0.64), matWood, bedX + nxOff, y2 + 0.30, bedZ - 1.15);
      this._pushStatic(new THREE.BoxGeometry(0.72, 0.06, 0.68), matMarble, bedX + nxOff, y2 + 0.62, bedZ - 1.15);
      this._pushStatic(new THREE.CylinderGeometry(0.05, 0.09, 0.24, 7), matBrass, bedX + nxOff, y2 + 0.77, bedZ - 1.15);
      this._pushStatic(new THREE.CylinderGeometry(0.15, 0.20, 0.24, 8), matWarmGlow, bedX + nxOff, y2 + 1.00, bedZ - 1.15);
    }

    // Framed Manhattan Skyline Art above the bed headboard!
    this._pushStatic(new THREE.BoxGeometry(2.6, 1.32, 0.08), matBrass, bedX, y2 + 2.65, bedZ - 1.62);
    this._pushStatic(new THREE.BoxGeometry(2.38, 1.12, 0.06), matArt, bedX, y2 + 2.65, bedZ - 1.56);

    // 3. Designer Living Room (EXACT same sofa & coffee table colliders!)
    const sx = b.cx - 3.0;
    const sz = b.cz + 4.8;
    this.addBox(3.4, 0.85, 1.2, sx, y2 + 0.425, sz, matSofa, true, "furniture");
    // Plush sculpted armrests, backrest cushion & contrasting accent throw pillows
    this._pushStatic(new THREE.BoxGeometry(0.28, 0.44, 1.24), matSofa, sx - 1.64, y2 + 0.68, sz);
    this._pushStatic(new THREE.BoxGeometry(0.28, 0.44, 1.24), matSofa, sx + 1.64, y2 + 0.68, sz);
    this._pushStatic(new THREE.BoxGeometry(3.26, 0.56, 0.30), matSofa, sx, y2 + 1.02, sz + 0.46);
    this._pushStatic(new THREE.BoxGeometry(0.54, 0.36, 0.20), matPillowAcc, sx - 1.12, y2 + 0.94, sz + 0.22, 0, 0.22, 0.12);
    this._pushStatic(new THREE.BoxGeometry(0.54, 0.36, 0.20), matPillowAcc, sx + 1.12, y2 + 0.94, sz + 0.22, 0, -0.22, -0.12);

    // Marble-Topped Coffee Table with Candle Votive, Art Book & Cocktail Glasses
    this.addBox(2.0, 0.48, 1.0, sx, y2 + 0.24, b.cz + 2.8, matWood, true, "furniture");
    this._pushStatic(new THREE.BoxGeometry(2.08, 0.07, 1.06), matMarble, sx, y2 + 0.50, b.cz + 2.8);
    this._pushStatic(new THREE.BoxGeometry(0.46, 0.06, 0.34), matPillowAcc, sx - 0.45, y2 + 0.56, b.cz + 2.8);
    this._pushStatic(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 7), matWarmGlow, sx + 0.05, y2 + 0.60, b.cz + 2.75);
    this._pushStatic(new THREE.CylinderGeometry(0.06, 0.03, 0.16, 7), this._basic(0x9beaff), sx + 0.52, y2 + 0.61, b.cz + 2.85);

    // Tall Brass Globe Floor Lamp + Lush Potted Monstera Plant flanking the sofa!
    this._pushStatic(new THREE.CylinderGeometry(0.18, 0.20, 0.05, 8), matBrass, sx + 2.15, y2 + 0.03, sz + 0.1);
    this._pushStatic(new THREE.CylinderGeometry(0.03, 0.03, 1.85, 6), matBrass, sx + 2.15, y2 + 0.96, sz + 0.1);
    this._pushStatic(new THREE.SphereGeometry(0.22, 8, 8), matWarmGlow, sx + 2.15, y2 + 1.96, sz + 0.1);
    this._pushStatic(new THREE.CylinderGeometry(0.24, 0.19, 0.52, 8), matCream, sx - 2.25, y2 + 0.26, sz + 0.1);
    this._pushStatic(new THREE.SphereGeometry(0.42, 8, 8), matPlant, sx - 2.25, y2 + 0.85, sz + 0.1);
    this._pushStatic(new THREE.SphereGeometry(0.30, 7, 7), this._lambert(0x36bf68), sx - 2.12, y2 + 1.15, sz + 0.22);

    // 4. Entertainment Media Console + Wall-Mounted 4K Skyline TV on South Wall!
    this._pushStatic(new THREE.BoxGeometry(3.4, 0.58, 0.62), matWood, sx, y2 + 0.29, b.cz + 9.48);
    this._pushStatic(new THREE.BoxGeometry(3.48, 0.06, 0.66), matMarble, sx, y2 + 0.60, b.cz + 9.48);
    this._pushStatic(new THREE.BoxGeometry(2.6, 1.48, 0.10), matTVFrame, sx, y2 + 1.88, b.cz + 9.96);
    this._pushStatic(new THREE.BoxGeometry(2.42, 1.30, 0.06), sm.tvScreen, sx, y2 + 1.88, b.cz + 9.89);

    // 5. Boutique Apartment Kitchenette / Wine Bar along West Wall (clear of bed & sofa!)
    this._pushStatic(new THREE.BoxGeometry(0.95, 0.96, 4.4), matWood, b.cx - 9.45, y2 + 0.48, b.cz + 3.2);
    this._pushStatic(new THREE.BoxGeometry(1.04, 0.08, 4.5), matMarble, b.cx - 9.42, y2 + 0.99, b.cz + 3.2);
    // Chrome espresso maker & colorful wine bottles on counter + glowing under-shelf strip
    this._pushStatic(new THREE.BoxGeometry(0.34, 0.42, 0.34), this._lambert(0xbec8d8), b.cx - 9.45, y2 + 1.24, b.cz + 2.0);
    [0x43f07d, 0xffb838, 0xff4fd8, 0x48e5ff].forEach((bc, bi) => {
      this._pushStatic(new THREE.CylinderGeometry(0.055, 0.065, 0.34, 6), this._lambert(bc, bc, 0.35), b.cx - 9.48, y2 + 1.20, b.cz + 3.2 + bi * 0.42);
    });
    this._pushStatic(new THREE.BoxGeometry(0.10, 0.08, 4.0), matWarmGlow, b.cx - 9.92, y2 + 2.25, b.cz + 3.2);
    // Framed art on west wall above kitchenette
    this._pushStatic(new THREE.BoxGeometry(0.08, 1.25, 2.4), matBrass, b.cx - 10.02, y2 + 2.75, b.cz + 3.2);
    this._pushStatic(new THREE.BoxGeometry(0.06, 1.06, 2.2), matArt, b.cx - 9.96, y2 + 2.75, b.cz + 3.2);

    // 6. Hanging Brass Ring Chandelier with 6 Warm Globe Bulbs overhead!
    const chX = b.cx - 3.0;
    const chZ = b.cz + 0.8;
    this._pushStatic(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 5), matBrass, chX, y2 + 3.84, chZ);
    this._pushStatic(new THREE.CylinderGeometry(0.76, 0.76, 0.06, 12), matBrass, chX, y2 + 3.48, chZ);
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2;
      this._pushStatic(new THREE.SphereGeometry(0.10, 7, 7), matWarmGlow, chX + Math.cos(ang) * 0.72, y2 + 3.52, chZ + Math.sin(ang) * 0.72);
    }

    this.interactables.push({
      id: `apt_${b.id}`,
      type: "apartment_bed",
      buildingId: b.id,
      buildingName: b.name,
      pos: new THREE.Vector3(bedX + 1.8, y2 + 0.9, bedZ + 1.6),
      label: `Hook Up in ${b.name} (2F Apt)`
    });
  }

  // Player's LUXURY MANHATTAN PENTHOUSE LOFT (Herringbone Wood, Brass Chandelier, L-Sectional,
  // Fireplace & 4K TV, Chef's Marble Kitchenette + Wine Bar, Designer Bedroom Suite, Spa Bathroom!)
  _furnishPlayerLoft(b) {
    this.playerApt = b;
    const y2 = b.floor2Y;

    const matHardwood = new THREE.MeshLambertMaterial({ map: createHardwoodTexture() });
    const matRug = new THREE.MeshLambertMaterial({ map: createLoftRugTexture() });
    const matSpaTile = new THREE.MeshLambertMaterial({ map: createMarbleTileTexture() });
    const matArtPink = new THREE.MeshBasicMaterial({ map: createSkylineArtTexture("#ff4fd8") });
    const matArtGold = new THREE.MeshBasicMaterial({ map: createSkylineArtTexture("#ffb838") });

    const matPorcelain = this._lambert(0xf6f9ff);
    const matMarble = this._lambert(0xedf2fa);
    const matSteel = this._lambert(0xadb8cc);
    const matBrass = this._lambert(0xe5bd57, 0x5c4312, 0.25);
    const matWalnut = this._lambert(0x4a2a1b);
    const matVelvetTeal = this._lambert(0x1f5c78);
    const matVelvetNavy = this._lambert(0x213b6e);
    const matVelvetBlush = this._lambert(0xd95b96);
    const matCream = this._lambert(0xf5efe4);
    const matPlant = this._lambert(0x2da859);
    const matWarmGlow = this._basic(0xffe9b5);
    const matFlame = this._basic(0xff842b);
    const matFrostedGlass = new THREE.MeshLambertMaterial({
      color: 0xc2f0ff,
      emissive: 0x265973,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.52
    });

    // === 0. LUXURY ARCHITECTURAL FINISHES (Herringbone Floor, Crown Molding, LED Cove, Stair Railing!) ===
    // Herringbone hardwood floor over living/bedroom/kitchen (cleanly avoids stairwell cutout!)
    this._pushStatic(new THREE.PlaneGeometry(14.8, 19.8), matHardwood, b.cx - 2.6, y2 + 0.015, b.cz, -Math.PI / 2, 0, 0);
    this._pushStatic(new THREE.PlaneGeometry(5.6, 11.4), matHardwood, b.cx + 7.6, y2 + 0.015, b.cz + 4.2, -Math.PI / 2, 0, 0);

    // Crisp cream wainscoting/baseboard & ceiling crown molding + glowing warm cove strip!
    this._pushStatic(new THREE.BoxGeometry(20.0, 0.22, 0.14), matCream, b.cx, y2 + 0.11, b.cz + 10.22);
    this._pushStatic(new THREE.BoxGeometry(0.14, 0.22, 20.0), matCream, b.cx - 10.22, y2 + 0.11, b.cz);
    this._pushStatic(new THREE.BoxGeometry(20.0, 0.16, 0.18), matCream, b.cx, y2 + 4.12, b.cz + 10.18);
    this._pushStatic(new THREE.BoxGeometry(0.18, 0.16, 20.0), matCream, b.cx - 10.18, y2 + 4.12, b.cz);
    // Warm architectural LED cove strips along west & south ceiling edges
    this._pushStatic(new THREE.BoxGeometry(14.0, 0.08, 0.12), matWarmGlow, b.cx - 2.5, y2 + 4.02, b.cz + 10.06);
    this._pushStatic(new THREE.BoxGeometry(0.12, 0.08, 14.0), matWarmGlow, b.cx - 10.06, y2 + 4.02, b.cz + 1.5);

    // Sleek brass loft guardrail along the stairwell edge (west side of stairs, leaves 2F entry open!)
    this._pushStatic(new THREE.BoxGeometry(0.08, 0.08, 5.8), matBrass, b.cx + 4.95, y2 + 0.98, b.cz - 4.7);
    for (let rz = -7.2; rz <= -2.0; rz += 1.3) {
      this._pushStatic(new THREE.CylinderGeometry(0.03, 0.03, 0.98, 6), matBrass, b.cx + 4.95, y2 + 0.49, b.cz + rz);
    }

    // === 1. BOUTIQUE HOTEL BEDROOM SUITE (same bed coords for hookups & sleep!) ===
    const bedX = b.cx - 6.5;
    const bedZ = b.cz - 4.8;
    // Soft cream shag rug framing the bed
    this._pushStatic(new THREE.PlaneGeometry(5.2, 4.6), matCream, bedX, y2 + 0.025, bedZ + 0.3, -Math.PI / 2, 0, 0);
    // Walnut platform bed with tall brass-inlaid tufted headboard
    this.addBox(2.9, 0.52, 3.15, bedX, y2 + 0.26, bedZ, matWalnut, true, "bed");
    this.addBox(3.1, 1.55, 0.22, bedX, y2 + 1.05, bedZ - 1.56, matVelvetNavy, true, "furniture");
    this._pushStatic(new THREE.BoxGeometry(3.2, 0.08, 0.26), matBrass, bedX, y2 + 1.84, bedZ - 1.56);
    // Crisp hotel linens, layered navy quilted duvet, & 4 plush accent pillows!
    this.addBox(2.65, 0.28, 2.9, bedX, y2 + 0.65, bedZ, this.matWhite, false, "decor");
    this.addBox(2.70, 0.16, 1.85, bedX, y2 + 0.79, bedZ + 0.48, matVelvetNavy, false, "decor");
    this.addBox(2.72, 0.08, 0.55, bedX, y2 + 0.86, bedZ + 1.05, matVelvetBlush, false, "decor"); // designer throw runner
    this.addBox(0.95, 0.22, 0.55, bedX - 0.60, y2 + 0.87, bedZ - 1.02, this.matRed, false, "decor");
    this.addBox(0.95, 0.22, 0.55, bedX + 0.60, y2 + 0.87, bedZ - 1.02, this.matRed, false, "decor");
    this.addBox(0.62, 0.18, 0.36, bedX - 0.48, y2 + 0.90, bedZ - 0.62, matBrass, false, "decor");
    this.addBox(0.62, 0.18, 0.36, bedX + 0.48, y2 + 0.90, bedZ - 0.62, matBrass, false, "decor");
    // Tufted bedroom ottoman bench at foot of bed
    this.addBox(2.1, 0.44, 0.62, bedX, y2 + 0.22, bedZ + 2.15, matVelvetBlush, true, "furniture");
    // Twin matching walnut nightstands + glowing brass dome bedside lamps!
    for (const side of [-2.05, 2.05]) {
      this.addBox(0.82, 0.64, 0.72, bedX + side, y2 + 0.32, bedZ - 1.15, matWalnut, true, "furniture");
      this._pushStatic(new THREE.CylinderGeometry(0.06, 0.12, 0.34, 7), matBrass, bedX + side, y2 + 0.80, bedZ - 1.15);
      this._pushStatic(new THREE.SphereGeometry(0.22, 8, 6), matWarmGlow, bedX + side, y2 + 1.02, bedZ - 1.15);
    }

    // === 2. SPA-STYLE MARBLE BATHROOM NOOK (NW corner) ===
    this._pushStatic(new THREE.PlaneGeometry(4.6, 3.4), matSpaTile, b.cx - 8.0, y2 + 0.025, b.cz - 8.7, -Math.PI / 2, 0, 0);
    // Half-height marble wall + frosted glass privacy screen with brass frame
    this.addBox(3.1, 1.35, 0.24, b.cx - 8.75, y2 + 0.675, b.cz - 7.05, matMarble, true, "furniture");
    this._pushStatic(new THREE.BoxGeometry(3.0, 1.35, 0.08), matFrostedGlass, b.cx - 8.75, y2 + 2.02, b.cz - 7.05);
    this._pushStatic(new THREE.BoxGeometry(3.12, 0.08, 0.14), matBrass, b.cx - 8.75, y2 + 2.72, b.cz - 7.05);
    // Porcelain Toilet + Chrome Flush Handle + Toilet Paper Roll Holder!
    const tX = b.cx - 9.4;
    const tZ = b.cz - 9.3;
    this.addBox(0.75, 0.95, 0.35, tX, y2 + 0.48, tZ - 0.35, matPorcelain, true, "furniture");
    this.addBox(0.66, 0.46, 0.68, tX, y2 + 0.23, tZ + 0.1, matPorcelain, true, "furniture");
    this._pushStatic(new THREE.BoxGeometry(0.18, 0.05, 0.06), matBrass, tX + 0.42, y2 + 0.86, tZ - 0.35);
    this._pushStatic(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 7), this.matWhite, b.cx - 8.5, y2 + 0.68, b.cz - 7.22, 0, 0, Math.PI / 2);
    // Floating Marble Vanity + Vessel Sink + Brass Faucet + Backlit LED Mirror + Plush Towels
    this.addBox(1.75, 0.82, 0.78, b.cx - 6.75, y2 + 0.41, b.cz - 9.75, matWalnut, true, "furniture");
    this.addBox(1.82, 0.08, 0.82, b.cx - 6.75, y2 + 0.86, b.cz - 9.75, matMarble, false, "decor");
    this._pushStatic(new THREE.CylinderGeometry(0.26, 0.20, 0.18, 8), matPorcelain, b.cx - 6.75, y2 + 0.98, b.cz - 9.72);
    this._pushStatic(new THREE.BoxGeometry(1.52, 1.15, 0.08), matWarmGlow, b.cx - 6.75, y2 + 1.82, b.cz - 10.16);
    this._pushStatic(new THREE.BoxGeometry(1.36, 1.0, 0.08), this._basic(0xb5f0ff), b.cx - 6.75, y2 + 1.82, b.cz - 10.11);
    this._pushStatic(new THREE.BoxGeometry(0.45, 0.16, 0.32), matVelvetBlush, b.cx - 6.08, y2 + 0.98, b.cz - 9.75);

    // === 3. DESIGNER PENTHOUSE LIVING ROOM (Brass Chandelier, L-Sectional, Fireplace, 4K TV, Hi-Fi!) ===
    this._pushStatic(new THREE.PlaneGeometry(7.2, 6.0), matRug, b.cx - 2.0, y2 + 0.025, b.cz + 5.2, -Math.PI / 2, 0, 0);

    // 3-Tier Brass & Glowing Crystal Chandelier hanging above living room!
    const chX = b.cx - 2.1;
    const chZ = b.cz + 5.2;
    this._pushStatic(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 6), matBrass, chX, y2 + 3.85, chZ);
    this._pushStatic(new THREE.CylinderGeometry(0.95, 0.95, 0.07, 12), matBrass, chX, y2 + 3.42, chZ);
    this._pushStatic(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 10), matBrass, chX, y2 + 3.22, chZ);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      this._pushStatic(new THREE.SphereGeometry(0.11, 6, 6), matWarmGlow, chX + Math.cos(ang) * 0.92, y2 + 3.52, chZ + Math.sin(ang) * 0.92);
    }
    this._pushStatic(new THREE.SphereGeometry(0.16, 7, 7), matWarmGlow, chX, y2 + 3.10, chZ);

    // L-Shaped Velvet Sectional Sofa (main bench + west chaise wing + gold/blush throw pillows!)
    this.addBox(4.0, 0.52, 1.32, b.cx - 2.1, y2 + 0.26, b.cz + 4.1, matVelvetTeal, true, "furniture");
    this.addBox(4.0, 0.72, 0.30, b.cx - 2.1, y2 + 0.82, b.cz + 3.58, matVelvetTeal, true, "furniture");
    this.addBox(1.35, 0.52, 1.55, b.cx - 4.75, y2 + 0.26, b.cz + 4.85, matVelvetTeal, true, "furniture"); // chaise wing
    this.addBox(0.30, 0.72, 2.2, b.cx - 5.32, y2 + 0.82, b.cz + 4.55, matVelvetTeal, true, "furniture"); // armrest
    // Plush decorative throw pillows along the sectional
    this._pushStatic(new THREE.BoxGeometry(0.48, 0.42, 0.22), matVelvetBlush, b.cx - 3.4, y2 + 0.72, b.cz + 3.92, 0.15, 0.2, 0);
    this._pushStatic(new THREE.BoxGeometry(0.48, 0.42, 0.22), matBrass, b.cx - 0.8, y2 + 0.72, b.cz + 3.92, 0.15, -0.2, 0);
    this._pushStatic(new THREE.BoxGeometry(0.46, 0.38, 0.22), matCream, b.cx - 2.1, y2 + 0.70, b.cz + 3.90, 0.12, 0.05, 0);

    // Marble & Brass Coffee Table + Champagne Ice Bucket + Coffee-Table Books!
    this.addBox(2.2, 0.10, 1.1, b.cx - 2.0, y2 + 0.42, b.cz + 6.25, matMarble, true, "furniture");
    for (const [lx, lz] of [[-0.95, -0.45], [0.95, -0.45], [-0.95, 0.45], [0.95, 0.45]]) {
      this._pushStatic(new THREE.CylinderGeometry(0.035, 0.035, 0.40, 6), matBrass, b.cx - 2.0 + lx, y2 + 0.20, b.cz + 6.25 + lz);
    }
    this._pushStatic(new THREE.BoxGeometry(0.48, 0.07, 0.36), this.matRed, b.cx - 2.55, y2 + 0.50, b.cz + 6.25);
    this._pushStatic(new THREE.BoxGeometry(0.42, 0.06, 0.32), matCream, b.cx - 2.52, y2 + 0.56, b.cz + 6.22, 0, 0.2, 0);
    // Silver champagne ice bucket + gold bottle neck!
    this._pushStatic(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 8), matSteel, b.cx - 1.4, y2 + 0.60, b.cz + 6.25);
    this._pushStatic(new THREE.CylinderGeometry(0.05, 0.07, 0.30, 6), this._lambert(0x1f7d47), b.cx - 1.4, y2 + 0.76, b.cz + 6.25, 0, 0, 0.22);

    // Built-In Entertainment Wall: Walnut Console + Glowing Electric Fireplace + 4K Skyline TV + Hi-Fi Speakers!
    this.addBox(4.4, 0.68, 0.80, b.cx - 2.0, y2 + 0.34, b.cz + 9.45, matWalnut, true, "furniture");
    // Glowing modern electric fireplace inset
    this._pushStatic(new THREE.BoxGeometry(1.75, 0.36, 0.08), this._lambert(0x14141c), b.cx - 2.0, y2 + 0.36, b.cz + 9.03);
    this._pushStatic(new THREE.BoxGeometry(1.55, 0.20, 0.06), matFlame, b.cx - 2.0, y2 + 0.32, b.cz + 9.01);
    // Huge sleek 4K TV displaying glowing Midtown skyline (swaps to live NYC broadcast when watching from couch!)
    this._pushStatic(new THREE.BoxGeometry(3.2, 1.72, 0.12), this._lambert(0x12151f), b.cx - 2.0, y2 + 1.82, b.cz + 9.72);
    this.loftTvSkylineMat = matArtGold;
    const tvScreenMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.54), matArtGold);
    tvScreenMesh.position.set(b.cx - 2.0, y2 + 1.82, b.cz + 9.64);
    tvScreenMesh.rotation.y = Math.PI; // Faces North (-Z) toward the L-sectional couch!
    this.scene.add(tvScreenMesh);
    this.loftTvScreen = tvScreenMesh;
    this.loftTvCenter = new THREE.Vector3(b.cx - 2.0, y2 + 1.82, b.cz + 9.64);
    this.loftCouchSeatPos = new THREE.Vector3(b.cx - 2.1, y2, b.cz + 4.30);
    this.loftCouchStandPos = new THREE.Vector3(b.cx - 2.1, y2 + 0.05, b.cz + 5.15);

    this.interactables.push({
      id: "loft_couch_tv",
      type: "watch_tv",
      buildingId: b.id,
      pos: new THREE.Vector3(b.cx - 2.1, y2 + 0.7, b.cz + 4.55),
      label: "📺 Sit on Couch & Watch NYC Live TV"
    });
    // Twin Hi-Fi tower speakers flanking the TV
    for (const sx of [-4.65, 0.65]) {
      this.addBox(0.55, 1.45, 0.55, b.cx + sx, y2 + 0.725, b.cz + 9.45, this._lambert(0x1c202e), true, "furniture");
      this._pushStatic(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 8), matBrass, b.cx + sx, y2 + 1.05, b.cz + 9.16, Math.PI / 2, 0, 0);
      this._pushStatic(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 8), matBrass, b.cx + sx, y2 + 0.58, b.cz + 9.16, Math.PI / 2, 0, 0);
    }

    // Lush Potted Fiddle-Leaf Fig Plants & Designer Brass Arc Floor Lamp
    for (const [px, pz, s] of [[-8.6, 8.6, 1.0], [-8.8, 0.2, 0.85], [3.5, 9.1, 0.9]]) {
      this._pushStatic(new THREE.CylinderGeometry(0.32 * s, 0.24 * s, 0.58 * s, 8), matCream, b.cx + px, y2 + 0.29 * s, b.cz + pz);
      this._pushStatic(new THREE.CylinderGeometry(0.33 * s, 0.33 * s, 0.08, 8), matBrass, b.cx + px, y2 + 0.54 * s, b.cz + pz);
      this._pushStatic(new THREE.CylinderGeometry(0.06, 0.09, 0.9 * s, 6), matWalnut, b.cx + px, y2 + 0.85 * s, b.cz + pz);
      this._pushStatic(new THREE.DodecahedronGeometry(0.68 * s, 0), matPlant, b.cx + px, y2 + 1.45 * s, b.cz + pz);
      this._pushStatic(new THREE.DodecahedronGeometry(0.48 * s, 0), this._lambert(0x3bc96c), b.cx + px + 0.22, y2 + 1.82 * s, b.cz + pz - 0.14);
    }
    // Tall Brass Floor Lamp in SW lounge corner
    this._pushStatic(new THREE.CylinderGeometry(0.28, 0.30, 0.08, 8), matMarble, b.cx - 8.6, y2 + 0.04, b.cz + 5.6);
    this._pushStatic(new THREE.CylinderGeometry(0.045, 0.06, 2.25, 6), matBrass, b.cx - 8.6, y2 + 1.15, b.cz + 5.6);
    this._pushStatic(new THREE.CylinderGeometry(0.32, 0.42, 0.42, 8), matWarmGlow, b.cx - 8.6, y2 + 2.32, b.cz + 5.6);

    // Framed Manhattan Gallery Art Wall along West Wall!
    this._pushStatic(new THREE.BoxGeometry(0.12, 1.85, 3.3), matBrass, b.cx - 10.14, y2 + 2.15, b.cz + 3.4);
    this._pushStatic(new THREE.BoxGeometry(0.08, 1.62, 3.05), matArtPink, b.cx - 10.08, y2 + 2.15, b.cz + 3.4);
    this._pushStatic(new THREE.BoxGeometry(0.10, 1.35, 2.1), matBrass, b.cx - 10.14, y2 + 2.15, b.cz - 4.8);
    this._pushStatic(new THREE.BoxGeometry(0.08, 1.15, 1.9), matArtGold, b.cx - 10.08, y2 + 2.15, b.cz - 4.8);

    // === 4. CHEF'S MARBLE KITCHENETTE, WINE BAR & BISTRO DINING ===
    const kX = b.cx + 9.3;
    // Stainless French-Door Fridge with Brass Handles
    this.addBox(1.30, 2.38, 1.35, kX, y2 + 1.19, b.cz + 1.1, matSteel, true, "furniture");
    this._pushStatic(new THREE.BoxGeometry(0.08, 1.05, 0.06), matBrass, kX - 0.68, y2 + 1.65, b.cz + 0.96);
    this._pushStatic(new THREE.BoxGeometry(0.08, 1.05, 0.06), matBrass, kX - 0.68, y2 + 1.65, b.cz + 1.24);
    // Walnut Base Cabinets + Veined Marble Countertop + Subway Backsplash
    this.addBox(1.18, 0.92, 6.6, kX, y2 + 0.46, b.cz + 5.3, matWalnut, true, "counter");
    this.addBox(1.26, 0.10, 6.7, kX, y2 + 0.96, b.cz + 5.3, matMarble, false, "decor");
    this._pushStatic(new THREE.BoxGeometry(0.08, 1.15, 6.6), matSpaTile, kX + 0.62, y2 + 1.56, b.cz + 5.3);
    // Upper Hanging Cabinets + Glowing Under-Cabinet LED Strip!
    this._pushStatic(new THREE.BoxGeometry(0.72, 1.05, 5.4), matWalnut, kX + 0.22, y2 + 2.68, b.cz + 5.4);
    this._pushStatic(new THREE.BoxGeometry(0.12, 0.06, 5.2), matWarmGlow, kX - 0.05, y2 + 2.13, b.cz + 5.4);
    // Sink basin + curved brass faucet
    const sinkZ = b.cz + 4.4;
    this._pushStatic(new THREE.BoxGeometry(0.75, 0.08, 1.25), this._lambert(0x495366), kX - 0.05, y2 + 1.0, sinkZ);
    this._pushStatic(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 6), matBrass, kX + 0.36, y2 + 1.20, sinkZ);
    this._pushStatic(new THREE.BoxGeometry(0.28, 0.04, 0.05), matBrass, kX + 0.24, y2 + 1.40, sinkZ);
    // Espresso Machine & Wine Bottles on Countertop!
    this._pushStatic(new THREE.BoxGeometry(0.46, 0.48, 0.42), this._lambert(0x222633), kX + 0.1, y2 + 1.25, b.cz + 2.6);
    this._pushStatic(new THREE.BoxGeometry(0.48, 0.10, 0.44), matSteel, kX + 0.1, y2 + 1.48, b.cz + 2.6);
    [0x9e1b32, 0x2d8549, 0xd4a438].forEach((wc, wi) => {
      this._pushStatic(new THREE.CylinderGeometry(0.06, 0.07, 0.38, 6), this._lambert(wc), kX + 0.25, y2 + 1.20, b.cz + 7.9 + wi * 0.24);
    });
    // Induction Stovetop Burners
    this._pushStatic(new THREE.BoxGeometry(0.85, 0.06, 1.25), this._lambert(0x161922), kX - 0.05, y2 + 1.02, b.cz + 6.7);

    // Chic Round Marble Bistro Dining Table + 2 Velvet Dining Chairs + Hanging Brass Pendant + Flowers!
    const dX = b.cx + 4.9;
    const dZ = b.cz + 4.8;
    this.addBox(1.55, 0.08, 1.55, dX, y2 + 0.78, dZ, matMarble, true, "furniture");
    this._pushStatic(new THREE.CylinderGeometry(0.08, 0.28, 0.76, 8), matBrass, dX, y2 + 0.38, dZ);
    // Centerpiece vase + pink blooms
    this._pushStatic(new THREE.CylinderGeometry(0.10, 0.08, 0.26, 7), matPorcelain, dX, y2 + 0.95, dZ);
    this._pushStatic(new THREE.SphereGeometry(0.16, 7, 7), matVelvetBlush, dX, y2 + 1.15, dZ);
    // Two stylish dining chairs (north & south of table)
    for (const czOff of [-1.05, 1.05]) {
      this._pushStatic(new THREE.BoxGeometry(0.62, 0.08, 0.62), matVelvetBlush, dX, y2 + 0.46, dZ + czOff);
      this._pushStatic(new THREE.BoxGeometry(0.62, 0.54, 0.09), matVelvetBlush, dX, y2 + 0.76, dZ + czOff + (czOff > 0 ? 0.28 : -0.28));
      this._pushStatic(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 5), matBrass, dX - 0.24, y2 + 0.22, dZ + czOff);
      this._pushStatic(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 5), matBrass, dX + 0.24, y2 + 0.22, dZ + czOff);
    }
    // Hanging brass bistro pendant globe
    this._pushStatic(new THREE.CylinderGeometry(0.025, 0.025, 1.15, 5), matBrass, dX, y2 + 3.62, dZ);
    this._pushStatic(new THREE.SphereGeometry(0.24, 8, 8), matWarmGlow, dX, y2 + 2.98, dZ);

    // === 5. DYNAMIC 3D DIRTY DISHES PILE (toggled visible during Phase 2 Cohabitation!) ===
    const dishes = new THREE.Group();
    dishes.position.set(kX - 0.05, y2 + 1.02, sinkZ);
    const dishMat = this._lambert(0xede6d3);
    const grimeMat = this._lambert(0x9c6533);
    for (let i = 0; i < 6; i++) {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.07, 8), i % 2 === 0 ? dishMat : grimeMat);
      plate.position.set((i % 2 - 0.5) * 0.08, i * 0.075, (i % 3 - 1) * 0.08);
      plate.rotation.z = (i - 2.5) * 0.06;
      dishes.add(plate);
    }
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 8), this.matRed);
    pot.position.set(0, 0.52, -0.22);
    dishes.add(pot);
    dishes.visible = false;
    this.scene.add(dishes);
    this.dirtyDishesGroup = dishes;

    // Key semantic anchor positions inside Your Midtown Loft for spawn & Phase 2 cohabitation!
    b.playerSpawnPos = new THREE.Vector3(b.cx - 0.8, y2 + 0.05, b.cz - 1.8);
    b.bathroomPos = new THREE.Vector3(b.cx - 8.2, y2 + 0.05, b.cz - 9.0);
    b.sinkPos = new THREE.Vector3(kX - 1.35, y2 + 0.05, sinkZ);
    b.couchPos = new THREE.Vector3(b.cx - 2.2, y2 + 0.05, b.cz + 2.2);
    b.diningPos = new THREE.Vector3(b.cx + 3.0, y2 + 0.05, b.cz + 4.8);
    b.loftPartnerSpots = [b.couchPos, b.diningPos, b.sinkPos, new THREE.Vector3(b.cx - 3.2, y2 + 0.05, b.cz - 3.6)];

    this.interactables.push({
      id: `apt_${b.id}`,
      type: "apartment_bed",
      isPlayerHome: true,
      buildingId: b.id,
      buildingName: b.name,
      pos: new THREE.Vector3(bedX + 1.8, y2 + 0.9, bedZ + 1.6),
      label: `Your Loft Bed (Sleep til Tomorrow)`
    });
  }

  setDirtyDishesVisible(visible) {
    if (this.dirtyDishesGroup) this.dirtyDishesGroup.visible = !!visible;
  }

  _buildRooftopAndSkyscraper(b, stairMinX, stairMaxX, stairMinZ, stairMaxZ) {
    const ry = b.roofY;
    const halfW = b.W / 2;
    const halfD = b.D / 2;
    const pH = 0.85;

    // Non-overlapping corner parapets (E/W wings start cleanly past N/S thickness -> zero corner z-fighting!)
    const corners = [
      [b.cx - halfW + 2.2, b.cz - halfD + 0.25, 4.4, 0.5],
      [b.cx + halfW - 2.2, b.cz - halfD + 0.25, 4.4, 0.5],
      [b.cx - halfW + 2.2, b.cz + halfD - 0.25, 4.4, 0.5],
      [b.cx + halfW - 2.2, b.cz + halfD - 0.25, 4.4, 0.5],
      [b.cx - halfW + 0.25, b.cz - halfD + 2.45, 0.5, 3.9],
      [b.cx - halfW + 0.25, b.cz + halfD - 2.45, 0.5, 3.9],
      [b.cx + halfW - 0.25, b.cz - halfD + 2.45, 0.5, 3.9],
      [b.cx + halfW - 0.25, b.cz + halfD - 2.45, 0.5, 3.9]
    ];
    corners.forEach(([px, pz, pw, pd]) => {
      this.addBox(pw, pH, pd, px, ry + pH / 2, pz, this.matConcrete, true, "parapet");
    });

    this.addBox(stairMaxX - stairMinX + 0.4, 0.25, stairMaxZ - stairMinZ + 0.4,
      (stairMinX + stairMaxX) / 2, ry + 3.1, (stairMinZ + stairMaxZ) / 2, this.matConcrete, true, "roof_hood");
    this.addBox(stairMaxX - stairMinX + 0.4, 3.0, 0.3, (stairMinX + stairMaxX) / 2, ry + 1.5, stairMinZ, this.matConcrete, true, "roof_hood");

    const towerW = 9.2;
    const towerD = 9.2;
    const towerH = b.spireH;
    const tx = b.cx - halfW + towerW / 2 + 0.8;
    const tz = b.cz + halfD - towerD / 2 - 0.8;
    const fMat = this.facadeMats[b.style];
    this.addBox(towerW, towerH, towerD, tx, ry + towerH / 2, tz, fMat, true, "skyscraper");

    if (towerH >= 32) {
      const crownH = 6.5;
      this.addBox(towerW * 0.68, crownH, towerD * 0.68, tx, ry + towerH + crownH / 2, tz, fMat, false, "decor");
      this._pushStatic(new THREE.CylinderGeometry(0.08, 0.35, 9, 5), this.matMetal, tx, ry + towerH + crownH + 4.5, tz);
      this._pushStatic(new THREE.SphereGeometry(0.32, 6, 6), this._basic(0xff2b4a), tx, ry + towerH + crownH + 9.0, tz);
    }

    if ((Math.abs(b.cx + b.cz) % 2) === 0 || b.kind === "bar") {
      const wx = b.cx - 4.5;
      const wz = b.cz - 6.2;
      for (const [lx, lz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) {
        this._pushStatic(new THREE.BoxGeometry(0.22, 2.6, 0.22), this.matMetal, wx + lx, ry + 1.3, wz + lz);
      }
      this._pushStatic(new THREE.CylinderGeometry(1.45, 1.5, 2.7, 8), this.matWoodMid, wx, ry + 3.85, wz);
      this._pushStatic(new THREE.ConeGeometry(1.62, 1.1, 8), this.matRoof, wx, ry + 5.75, wz);
    }

    this.addBox(2.4, 1.1, 1.8, b.cx + 1.5, ry + 0.55, b.cz + 5.5, this.matMetal, true, "hvac");
  }

  _buildStreetProps() {
    const poleMat = this._lambert(0x323947);
    const lampGlow = this._basic(0xffe4a3);
    const hydrantMat = this._lambert(0xe02c3f);
    const trashMat = this._lambert(0x2d6e4b);
    const trunkMat = this._lambert(0x5c402c);
    const leafMat = this._lambert(0x35824e);

    Object.values(BLOCK_CENTERS).forEach((bc) => {
      const edges = [
        [-22, 26.5], [0, 26.5], [22, 26.5],
        [-22, -26.5], [0, -26.5], [22, -26.5],
        [-26.5, -18], [-26.5, 18],
        [26.5, -18], [26.5, 18]
      ];
      edges.forEach(([ox, oz], idx) => {
        const px = bc.x + ox;
        const pz = bc.z + oz;
        this._pushStatic(new THREE.CylinderGeometry(0.09, 0.14, 5.6, 5), poleMat, px, 3.0, pz);
        const ax = px + (ox > 0 ? 0.5 : ox < 0 ? -0.5 : 0);
        const az = pz + (oz > 0 ? 0.5 : oz < 0 ? -0.5 : 0);
        this._pushStatic(new THREE.BoxGeometry(1.2, 0.1, 0.1), poleMat, ax, 5.75, az);
        this._pushStatic(new THREE.SphereGeometry(0.24, 6, 6), lampGlow, ax, 5.55, az);

        if (idx % 3 === 0) {
          this._pushStatic(new THREE.CylinderGeometry(0.16, 0.2, 0.75, 6), hydrantMat, px + 1.5, 0.58, pz);
        }
        if (idx % 3 === 1) {
          this._pushStatic(new THREE.CylinderGeometry(0.28, 0.24, 0.85, 6), trashMat, px - 1.4, 0.64, pz);
        }
        if (idx === 1 || idx === 4) {
          const tx = px + 4.5;
          this._pushStatic(new THREE.CylinderGeometry(0.16, 0.22, 2.5, 5), trunkMat, tx, 1.45, pz);
          this._pushStatic(new THREE.DodecahedronGeometry(1.55, 0), leafMat, tx, 3.3, pz);
        }
      });
    });

    const sigMat = this._lambert(0xe6a817);
    const redGlow = this._basic(0xff2a3c);
    const grnGlow = this._basic(0x32f57c);
    [[-8.5, -8.5], [8.5, -8.5], [-8.5, 8.5], [8.5, 8.5]].forEach(([tx, tz]) => {
      this._pushStatic(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 5), poleMat, tx, 3.2, tz);
      this._pushStatic(new THREE.BoxGeometry(0.55, 1.35, 0.45), sigMat, tx, 5.5, tz);
      this._pushStatic(new THREE.SphereGeometry(0.13, 5, 5), redGlow, tx, 5.85, tz + (tz > 0 ? -0.24 : 0.24));
      this._pushStatic(new THREE.SphereGeometry(0.13, 5, 5), grnGlow, tx, 5.15, tz + (tz > 0 ? -0.24 : 0.24));
    });

    // NYC Subway Entrance Kiosk
    const subX = -10.5;
    const subZ = -19.5;
    const railMat = this._lambert(0x217548);
    this.addBox(0.18, 1.15, 4.4, subX - 1.1, 0.78, subZ, railMat, true, "prop");
    this.addBox(0.18, 1.15, 4.4, subX + 1.1, 0.78, subZ, railMat, true, "prop");
    this._pushStatic(new THREE.SphereGeometry(0.28, 6, 6), this._basic(0x43f07d), subX - 1.1, 2.35, subZ + 2.1);
    this._pushStatic(new THREE.CylinderGeometry(0.06, 0.08, 1.5, 5), railMat, subX - 1.1, 1.55, subZ + 2.1);
  }

  _buildAlleyDealerSpots() {
    const dumpsterMat = this._lambert(0x1f4f38);
    const lidMat = this._lambert(0x191d26);
    const bagMat = this._lambert(0x141720);
    const crateMat = this._lambert(0x6b4b2b);
    const lampCaseMat = this._lambert(0x222634);

    // 2 hidden deep-alley drug dealer spots in opposite Manhattan blocks (NW & SE cross-alleys!)
    const spots = [
      {
        dealerId: "alley_nw",
        dealerName: "Slick Vic",
        alleyName: "NW Deep Alley (Behind The Velvet Tap & Your Loft)",
        cx: -35.0,
        cz: -35.0,
        dealerPos: new THREE.Vector3(-34.15, 0.22, -34.15),
        dumpPos: [-36.05, -36.15],
        cratePos: [-33.45, -36.35],
        neonCol: 0xc84bff,
        signBg: "#1a0729",
        signFg: "#e7a6ff",
        signGlow: "#c84bff",
        dealerSeed: 40419
      },
      {
        dealerId: "alley_se",
        dealerName: "Neon Ziggy",
        alleyName: "SE Deep Alley (Behind O'Malley's Dive & Pharmacy)",
        cx: 35.0,
        cz: 35.0,
        dealerPos: new THREE.Vector3(34.15, 0.22, 34.15),
        dumpPos: [36.05, 36.15],
        cratePos: [33.45, 36.35],
        neonCol: 0x38ffad,
        signBg: "#062118",
        signFg: "#a6ffdc",
        signGlow: "#38ffad",
        dealerSeed: 70727
      }
    ];

    for (const sp of spots) {
      const y0 = 0.22;
      // Gritty NYC alley dumpster + trash bags tucked cleanly into corner (plenty of 4m alley walk room!)
      this.addBox(1.55, 1.05, 0.95, sp.dumpPos[0], y0 + 0.525, sp.dumpPos[1], dumpsterMat, true, "prop");
      this._pushStatic(new THREE.BoxGeometry(1.62, 0.12, 1.02), lidMat, sp.dumpPos[0], y0 + 1.11, sp.dumpPos[1], 0.08, 0, 0);
      this._pushStatic(new THREE.DodecahedronGeometry(0.32, 0), bagMat, sp.dumpPos[0] + (sp.cx < 0 ? 1.0 : -1.0), y0 + 0.26, sp.dumpPos[1] + (sp.cz < 0 ? 0.15 : -0.15));
      this._pushStatic(new THREE.DodecahedronGeometry(0.26, 0), bagMat, sp.dumpPos[0] + (sp.cx < 0 ? 0.25 : -0.25), y0 + 0.22, sp.dumpPos[1] + (sp.cz < 0 ? 0.85 : -0.85));

      // Stacked wooden crates
      this.addBox(0.68, 0.56, 0.68, sp.cratePos[0], y0 + 0.28, sp.cratePos[1], crateMat, true, "prop");
      this._pushStatic(new THREE.BoxGeometry(0.54, 0.44, 0.54), crateMat, sp.cratePos[0], y0 + 0.78, sp.cratePos[1], 0, 0.35, 0);

      // Eerie glowing alley beacon sconce high on the corner brick wall (visible peeking down the alley!)
      const wallZ = sp.cz < 0 ? sp.cz - 1.92 : sp.cz + 1.92;
      const wallX = sp.cx < 0 ? sp.cx - 1.92 : sp.cx + 1.92;
      const glowMat = this._basic(sp.neonCol);
      this._pushStatic(new THREE.BoxGeometry(0.35, 0.22, 0.22), lampCaseMat, sp.cx, y0 + 3.45, wallZ);
      this._pushStatic(new THREE.SphereGeometry(0.24, 8, 6), glowMat, sp.cx, y0 + 3.22, wallZ + (sp.cz < 0 ? 0.14 : -0.14));

      // Glowing alley neon bar visible from both alley entrances (N-S & E-W!)
      this._pushStatic(new THREE.BoxGeometry(0.10, 1.35, 0.10), glowMat, wallX, y0 + 2.45, sp.cz);
      this._pushStatic(new THREE.BoxGeometry(1.35, 0.10, 0.10), glowMat, sp.cx, y0 + 2.95, wallZ);

      // Shady neon wall sign ("PSST... ALLEY") facing down the alley
      const signMat = new THREE.MeshBasicMaterial({
        map: createSignTexture("PSST... ★", sp.signBg, sp.signFg, sp.signGlow)
      });
      const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.45), signMat);
      signMesh.position.set(sp.cx, y0 + 2.35, wallZ + (sp.cz < 0 ? 0.08 : -0.08));
      if (sp.cz > 0) signMesh.rotation.y = Math.PI;
      this.scene.add(signMesh);

      this.interactables.push({
        type: "drug_dealer",
        dealerId: sp.dealerId,
        dealerName: sp.dealerName,
        alleyName: sp.alleyName,
        dealerSeed: sp.dealerSeed,
        pos: sp.dealerPos.clone(),
        dealerPos: sp.dealerPos.clone(),
        label: `🕶️ Talk to ${sp.dealerName} (Alley Dealer)`
      });
    }
  }

  _buildSkylineBackdrop() {
    const styles = ["glass", "deco", "steel", "brick"];
    const coords = [];
    for (let i = -110; i <= 110; i += 28) {
      coords.push([i, -104], [i, 104], [-104, i], [104, i]);
    }
    coords.forEach(([x, z], idx) => {
      const h = 42 + ((idx * 37) % 68);
      const w = 18 + ((idx * 13) % 8);
      const d = 18 + ((idx * 17) % 8);
      const mat = this.facadeMats[styles[idx % styles.length]];
      this._pushStatic(new THREE.BoxGeometry(w, h, d), mat, x, h / 2, z);
      if (h > 75) {
        this._pushStatic(new THREE.CylinderGeometry(0.1, 0.6, 20, 5), this.matMetal, x, h + 10, z);
        this._pushStatic(new THREE.SphereGeometry(0.45, 5, 5), this._basic(0xff2b4a), x, h + 20, z);
      }
    });
  }

  updateDoors(dt, actors, sfx) {
    for (const door of this.doors) {
      let nearest = 999;
      const triggerDist = door.type === "slide" ? 3.5 : 2.75;
      for (const a of actors) {
        if (Math.abs(a.pos.y - (door.pos.y - 1.2)) > 2.2) continue;
        const dx = a.pos.x - door.pos.x;
        const dz = a.pos.z - door.pos.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < nearest) nearest = dSq;
      }

      door.targetOpen = nearest < triggerDist * triggerDist ? 1 : 0;
      const diff = door.targetOpen - door.openAmount;
      if (Math.abs(diff) < 0.002) continue;

      const speed = door.type === "slide" ? 4.8 : 5.4;
      door.openAmount += diff * Math.min(1, dt * speed);

      if (!door.wasOpen && door.openAmount > 0.35 && nearest < triggerDist * triggerDist) {
        door.wasOpen = true;
        // Player-only SFX: only play door sound when the PLAYER themselves triggers the door!
        if (sfx && actors[0]) {
          const pd = Math.hypot(actors[0].pos.x - door.pos.x, actors[0].pos.z - door.pos.z);
          if (pd < triggerDist + 0.4) sfx.playDoor(door.type === "slide");
        }
      } else if (door.wasOpen && door.openAmount < 0.15) {
        door.wasOpen = false;
      }

      if (door.type === "swing") {
        const ang = door.openAmount * 1.48;
        door.leftPivot.rotation.y = -ang;
        door.rightPivot.rotation.y = ang;
      } else {
        const slideOffset = door.openAmount * (door.leafW * 0.92);
        door.leftPivot.position.x = -door.leafW / 2 - slideOffset;
        door.rightPivot.position.x = door.leafW / 2 + slideOffset;
      }
    }
  }

  resolveActorCollision(pos, vel, radius = 0.42, height = 1.75) {
    let grounded = false;

    const lim = WORLD_BOUNDS;
    if (pos.x < -lim) { pos.x = -lim; if (vel.x < 0) vel.x = 0; }
    if (pos.x > lim) { pos.x = lim; if (vel.x > 0) vel.x = 0; }
    if (pos.z < -lim) { pos.z = -lim; if (vel.z < 0) vel.z = 0; }
    if (pos.z > lim) { pos.z = lim; if (vel.z > 0) vel.z = 0; }

    let onRamp = false;
    for (const r of this.ramps) {
      if (pos.x >= r.minX - 0.15 && pos.x <= r.maxX + 0.15 && pos.z >= r.minZ - 0.15 && pos.z <= r.maxZ + 0.15) {
        const tRaw = (pos.z - r.minZ) / Math.max(0.01, r.maxZ - r.minZ);
        const t = r.dir > 0 ? THREE.MathUtils.clamp(tRaw, 0, 1) : THREE.MathUtils.clamp(1 - tRaw, 0, 1);
        let rampY;
        if (r.steps) {
          // Match exact stair tread height (flat across each tread, smooth glide over the nosing!) -> zero foot clipping!
          const sFloat = t * r.steps;
          const sIdx = Math.min(r.steps - 1, Math.floor(sFloat));
          const sFrac = sFloat - sIdx;
          const riseBlend = sFrac > 0.78 ? (sFrac - 0.78) / 0.22 : 0;
          rampY = THREE.MathUtils.lerp(r.yStart, r.yEnd, Math.min(1, (sIdx + 0.5 + riseBlend) / r.steps));
        } else {
          rampY = THREE.MathUtils.lerp(r.yStart, r.yEnd, t);
        }
        if (pos.y <= rampY + 0.65 && pos.y >= rampY - 0.9 && vel.y <= 1.2) {
          pos.y = rampY;
          vel.y = 0;
          grounded = true;
          onRamp = true;
        }
      }
    }

    if (pos.y <= 0) {
      pos.y = 0;
      if (vel.y < 0) vel.y = 0;
      grounded = true;
    }

    // Stable 3D collision resolution (clean floor snap tolerance so grounded NEVER flickers!)
    const nearby = this._getNearbyColliders(pos.x, pos.z, radius + 0.5);
    const rSq = radius * radius;
    let bestFloorY = (!onRamp && pos.y <= 0.05 && vel.y <= 0.1) ? 0 : -999;

    // Pass 1: Find highest walkable support surface under actor's footprint
    for (const c of nearby) {
      const nearX = Math.max(c.minX, Math.min(pos.x, c.maxX));
      const nearZ = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
      const dx = pos.x - nearX;
      const dz = pos.z - nearZ;
      if (dx * dx + dz * dz >= rSq) continue;

      // Support check: feet are within [-0.58m .. +0.08m] of collider top while not jumping upward
      if (vel.y <= 0.6 && pos.y >= c.maxY - 0.58 && pos.y <= c.maxY + 0.08) {
        if (!onRamp || c.maxY >= pos.y - 0.01) {
          if (c.maxY > bestFloorY) bestFloorY = c.maxY;
        }
      }
      // Head/ceiling check
      if (vel.y > 0 && pos.y + height > c.minY && pos.y + height < c.minY + 0.48 && pos.y < c.minY) {
        pos.y = c.minY - height;
        vel.y = 0;
      }
    }

    if (bestFloorY > -900) {
      pos.y = bestFloorY;
      if (vel.y < 0) vel.y = 0;
      grounded = true;
    }

    // Pass 2: Smooth horizontal wall/furniture push-out (ignoring floors we are standing on!)
    for (let pass = 0; pass < 2; pass++) {
      for (const c of nearby) {
        if (pos.y >= c.maxY - 0.14 || pos.y + height <= c.minY + 0.12) continue;
        const nearX = Math.max(c.minX, Math.min(pos.x, c.maxX));
        const nearZ = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
        const dx = pos.x - nearX;
        const dz = pos.z - nearZ;
        const distSq = dx * dx + dz * dz;
        if (distSq >= rSq) continue;

        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = radius - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        } else {
          const penLeft = Math.abs(pos.x - c.minX);
          const penRight = Math.abs(c.maxX - pos.x);
          const penFront = Math.abs(pos.z - c.minZ);
          const penBack = Math.abs(c.maxZ - pos.z);
          const m = Math.min(penLeft, penRight, penFront, penBack);
          if (m === penLeft) pos.x = c.minX - radius;
          else if (m === penRight) pos.x = c.maxX + radius;
          else if (m === penFront) pos.z = c.minZ - radius;
          else pos.z = c.maxZ + radius;
        }
      }
    }

    return grounded;
  }

  resolveRagdollBounce(pos, vel, radius = 0.52) {
    let bounced = false;
    // Keep ragdolls strictly inside playable Manhattan so cars NEVER knock NPCs/spouses off the map!
    const lim = 71.8;
    if (pos.x < -lim) { pos.x = -lim; vel.x = Math.max(4.5, Math.abs(vel.x) * 0.72); bounced = true; }
    if (pos.x > lim) { pos.x = lim; vel.x = -Math.max(4.5, Math.abs(vel.x) * 0.72); bounced = true; }
    if (pos.z < -lim) { pos.z = -lim; vel.z = Math.max(4.5, Math.abs(vel.z) * 0.72); bounced = true; }
    if (pos.z > lim) { pos.z = lim; vel.z = -Math.max(4.5, Math.abs(vel.z) * 0.72); bounced = true; }

    if (pos.y < 0.28 && vel.y <= 0) {
      pos.y = 0.28;
      if (vel.y < -2.2) {
        vel.y = -vel.y * 0.48;
        vel.x *= 0.78;
        vel.z *= 0.78;
        bounced = true;
      } else {
        vel.y = 0;
        vel.x *= 0.85;
        vel.z *= 0.85;
      }
    }

    const nearby = this._getNearbyColliders(pos.x, pos.z, radius + 1.0);
    const rSq = radius * radius;
    for (const c of nearby) {
      if (c.tag === "sidewalk") {
        if (pos.x >= c.minX && pos.x <= c.maxX && pos.z >= c.minZ && pos.z <= c.maxZ && pos.y < c.maxY + 0.22 && vel.y <= 0) {
          pos.y = c.maxY + 0.22;
          if (vel.y < -2.0) { vel.y = -vel.y * 0.42; bounced = true; }
          else vel.y = 0;
          vel.x *= 0.78;
          vel.z *= 0.78;
        }
        continue;
      }
      if (pos.y + radius < c.minY || pos.y - radius > c.maxY) continue;
      const nearX = Math.max(c.minX, Math.min(pos.x, c.maxX));
      const nearZ = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
      const dx = pos.x - nearX;
      const dz = pos.z - nearZ;
      const distSq = dx * dx + dz * dz;
      if (distSq >= rSq) continue;

      if (pos.y >= c.maxY - 0.55 && vel.y <= 0) {
        pos.y = c.maxY + 0.25;
        if (vel.y < -2.2) { vel.y = -vel.y * 0.45; bounced = true; }
        else vel.y = 0;
        vel.x *= 0.75;
        vel.z *= 0.75;
        continue;
      }

      const dist = Math.sqrt(distSq) || 0.001;
      const nx = dx / dist;
      const nz = dz / dist;
      pos.x = nearX + nx * (radius + 0.02);
      pos.z = nearZ + nz * (radius + 0.02);
      const dot = vel.x * nx + vel.z * nz;
      if (dot < 0) {
        vel.x -= 1.65 * dot * nx;
        vel.z -= 1.65 * dot * nz;
        bounced = true;
      }
    }
    return bounced;
  }

  raycastCamera(from, to, outVec = new THREE.Vector3()) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dz = to.z - from.z;
    const maxLen = Math.hypot(dx, dy, dz);
    if (maxLen < 0.01) return outVec.copy(to);
    const invLen = 1 / maxLen;
    const rx = dx * invLen;
    const ry = dy * invLen;
    const rz = dz * invLen;

    const midX = (from.x + to.x) * 0.5;
    const midZ = (from.z + to.z) * 0.5;
    const nearby = this._getNearbyColliders(midX, midZ, maxLen * 0.5 + 1.0);

    let closest = maxLen;
    for (const c of nearby) {
      if (c.tag === "sidewalk" || c.tag === "counter" || c.tag === "furniture") continue;
      let tmin = 0;
      let tmax = closest;

      if (Math.abs(rx) < 1e-6) {
        if (from.x < c.minX || from.x > c.maxX) continue;
      } else {
        let t1 = (c.minX - from.x) / rx;
        let t2 = (c.maxX - from.x) / rx;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      if (Math.abs(ry) < 1e-6) {
        if (from.y < c.minY || from.y > c.maxY) continue;
      } else {
        let t1 = (c.minY - from.y) / ry;
        let t2 = (c.maxY - from.y) / ry;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      if (Math.abs(rz) < 1e-6) {
        if (from.z < c.minZ || from.z > c.maxZ) continue;
      } else {
        let t1 = (c.minZ - from.z) / rz;
        let t2 = (c.maxZ - from.z) / rz;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }

      if (tmin > 0.15 && tmin < closest) closest = tmin;
    }

    const safeDist = Math.max(0.9, closest - 0.35);
    return outVec.set(from.x + rx * safeDist, from.y + ry * safeDist, from.z + rz * safeDist);
  }

  getLocationAt(pos) {
    for (const b of this.buildings) {
      if (pos.x >= b.minX && pos.x <= b.maxX && pos.z >= b.minZ && pos.z <= b.maxZ) {
        if (pos.y >= b.roofY - 0.5) {
          return { name: `${b.name} — Rooftop`, sub: "Jump across rooftops!", building: b, floor: "roof" };
        }
        if (pos.y >= b.floor2Y - 0.5) {
          return { name: `${b.name} — 2F Apartment`, sub: "Private Midtown Unit", building: b, floor: "apartment" };
        }
        const sub = b.kind === "bar" ? "Bar · Talk, Drink & Brawl" : b.kind === "store" ? "Midtown Store · Stairs in Back" : "Lobby · Stairs to 2F Apt & Roof";
        return { name: b.name, sub, building: b, floor: "ground" };
      }
    }
    if (Math.abs(pos.x) < 9 && Math.abs(pos.z) < 9) {
      return { name: "5th Ave & 42nd St", sub: "Midtown Crossroads · Watch for Taxis!", building: null, floor: "street" };
    }
    if (Math.abs(pos.x) < 7 || Math.abs(pos.z) < 7 || Math.abs(pos.x) > 63 || Math.abs(pos.z) > 63) {
      return { name: "Manhattan Avenue", sub: "Active Traffic · Look Both Ways!", building: null, floor: "street" };
    }
    return { name: "Midtown Sidewalk", sub: "4 Enterable City Blocks", building: null, floor: "street" };
  }
}
