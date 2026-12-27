import * as THREE from "three";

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
    ctx.font = "900 46px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 18;
    ctx.fillStyle = fgColor;
    ctx.fillText(text, w / 2, h / 2 + 2);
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
    this.interactables = [];
    this.facadeMats = {};
    this._matCache = new Map();
    this._staticBatches = new Map(); // material -> Array<BufferGeometry>
    this._querySeen = new Set();

    this._initSharedMaterials();
    this._buildStreetsAndBlocks();
    this._buildAllBuildings();
    this._buildStreetProps();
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

    // Ground floor slab (inset inside outer walls & raised cleanly above sidewalk y=0.22 -> zero z-fighting!)
    this.addBox(W - wallT * 2 - 0.04, 0.08, D - wallT * 2 - 0.04, cx, floor1Y + 0.015, cz, matFloor1, false, "floor");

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
      const steps = 10;
      const w = x1 - x0;
      const cx = (x0 + x1) / 2;
      const dz = (zEnd - zStart) / steps;
      const dy = (yEnd - yStart) / steps;
      for (let i = 0; i < steps; i++) {
        const sy = yStart + dy * (i + 0.5);
        const sz = zStart + dz * (i + 0.5);
        this._pushStatic(new THREE.BoxGeometry(w - 0.1, Math.abs(dy) + 0.14, Math.abs(dz) + 0.1), matStep, cx, sy, sz);
      }
      this.ramps.push({
        minX: x0, maxX: x1,
        minZ: Math.min(zStart, zEnd), maxZ: Math.max(zStart, zEnd),
        axis: "z",
        dir: zEnd > zStart ? 1 : -1,
        yStart,
        yEnd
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
    const barMat = this._lambert(isVelvet ? 0x4d1a34 : 0x6b4024);
    const topMat = isVelvet ? this.matGold : this.matWoodMid;
    const accent = isVelvet ? 0xff4fd8 : 0x43f07d;

    const bx = b.cx - 6.5;
    const bz = b.cz - 0.5;
    this.addBox(1.4, 1.15, 11.5, bx, y0 + 0.575, bz, barMat, true, "counter");
    this.addBox(1.65, 0.12, 11.8, bx, y0 + 1.18, bz, topMat, false, "decor");

    this.addBox(0.7, 2.8, 10.5, b.cx - 10.0, y0 + 1.5, bz, this.matWoodDark, true, "shelf");
    this._pushStatic(new THREE.BoxGeometry(0.14, 0.22, 10.2), this._basic(accent), b.cx - 9.6, y0 + 2.9, bz);

    // Overhead glowing ceiling light fixtures
    this._pushStatic(new THREE.BoxGeometry(6.5, 0.14, 0.8), this._basic(isVelvet ? 0xffb3f0 : 0xffe4a8), b.cx - 1.5, y0 + 4.1, b.cz);

    const bottleColors = [0xff4fd8, 0x48e5ff, 0xffb838, 0x43f07d, 0xff5a5a];
    for (let i = 0; i < 12; i++) {
      const bm = this._lambert(bottleColors[i % bottleColors.length], bottleColors[i % bottleColors.length], 0.45);
      this._pushStatic(new THREE.CylinderGeometry(0.06, 0.08, 0.38, 5), bm, b.cx - 9.8, y0 + (i % 2 === 0 ? 1.55 : 2.25), bz - 4.4 + i * 0.8);
    }

    for (let i = 0; i < 6; i++) {
      const sz = bz - 4.4 + i * 1.75;
      this._pushStatic(new THREE.CylinderGeometry(0.06, 0.15, 0.72, 6), this.matMetal, bx + 1.25, y0 + 0.36, sz);
      this._pushStatic(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 8), isVelvet ? this.matRed : this.matWoodMid, bx + 1.25, y0 + 0.76, sz);
    }

    if (isVelvet) {
      [-3.2, 2.2].forEach((offZ) => {
        this.addBox(2.2, 0.85, 1.4, b.cx + 1.0, y0 + 0.425, b.cz + offZ, this.matRed, true, "furniture");
        this.addBox(1.5, 0.78, 1.2, b.cx + 1.0, y0 + 0.39, b.cz + offZ + 1.6, this.matWoodDark, true, "furniture");
      });
      this._pushStatic(new THREE.PlaneGeometry(5.5, 5.5), this._basic(0x52174c), b.cx - 1.0, y0 + 0.065, b.cz + 1.5, -Math.PI / 2, 0, 0);
    } else {
      const px = b.cx + 0.8;
      const pz = b.cz + 2.2;
      this.addBox(3.0, 0.85, 1.8, px, y0 + 0.425, pz, this.matWoodDark, true, "furniture");
      this._pushStatic(new THREE.BoxGeometry(2.65, 0.08, 1.45), this._lambert(0x1b964c, 0x0a3b1e, 0.2), px, y0 + 0.88, pz);
      this.addBox(1.1, 1.9, 0.9, b.cx + 2.5, y0 + 0.95, b.cz - 7.8, this._lambert(0xffaa22, 0xff6600, 0.5), true, "furniture");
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
    const y0 = b.floor1Y;
    this.addBox(1.3, 1.05, 5.5, b.cx - 6.8, y0 + 0.525, b.cz, this.matWoodMid, true, "counter");
    const shelfColors = {
      bodega: 0x38ad64, pizza: 0xe65830, tech: 0x2e87d6,
      cafe: 0x9e6330, boutique: 0xd44697, pharmacy: 0x35b8cc
    };
    const smat = this._lambert(shelfColors[b.storeTheme] || 0x557799);
    [-2.5, 1.2].forEach((ox) => {
      this.addBox(1.1, 1.85, 6.2, b.cx + ox, y0 + 0.925, b.cz + 2.2, smat, true, "shelf");
    });
    this._pushStatic(new THREE.BoxGeometry(5.5, 0.12, 0.7), this._basic(0xf0f6ff), b.cx - 1.5, y0 + 4.1, b.cz);
  }

  _furnishLobbyInterior(b) {
    const y0 = b.floor1Y;
    this.addBox(1.4, 1.1, 4.8, b.cx - 6.5, y0 + 0.55, b.cz, this.matWoodDark, true, "counter");
    this.addBox(0.5, 1.8, 3.6, b.cx - 10.1, y0 + 1.4, b.cz - 5.2, this.matGold, false, "decor");
    this._pushStatic(new THREE.BoxGeometry(4.2, 0.14, 0.8), this._basic(0xffe8bd), b.cx - 1.5, y0 + 4.1, b.cz);
  }

  _furnishApartmentFloor(b) {
    if (b.isPlayerHome) {
      this._furnishPlayerLoft(b);
      return;
    }
    const y2 = b.floor2Y;
    this._pushStatic(new THREE.PlaneGeometry(6.5, 5.2), this._lambert(b.accent), b.cx - 3.0, y2 + 0.03, b.cz + 1.2, -Math.PI / 2, 0, 0);

    const bedX = b.cx - 6.5;
    const bedZ = b.cz - 4.8;
    this.addBox(2.6, 0.55, 3.0, bedX, y2 + 0.275, bedZ, this.matWoodDark, true, "bed");
    this.addBox(2.4, 0.25, 2.8, bedX, y2 + 0.65, bedZ, this.matWhite, false, "decor");
    this.addBox(0.9, 0.22, 0.55, bedX - 0.55, y2 + 0.85, bedZ - 1.0, this.matRed, false, "decor");
    this.addBox(0.9, 0.22, 0.55, bedX + 0.55, y2 + 0.85, bedZ - 1.0, this.matRed, false, "decor");

    this.addBox(3.4, 0.85, 1.2, b.cx - 3.0, y2 + 0.425, b.cz + 4.8, this._lambert(0x4a5a85), true, "furniture");
    this.addBox(2.0, 0.48, 1.0, b.cx - 3.0, y2 + 0.24, b.cz + 2.8, this.matWoodMid, true, "furniture");
    this._pushStatic(new THREE.BoxGeometry(3.2, 0.12, 0.6), this._basic(0xffe0ad), b.cx - 3.0, y2 + 4.1, b.cz);

    this.interactables.push({
      id: `apt_${b.id}`,
      type: "apartment_bed",
      buildingId: b.id,
      buildingName: b.name,
      pos: new THREE.Vector3(bedX + 1.8, y2 + 0.9, bedZ + 1.6),
      label: `Hook Up in ${b.name} (2F Apt)`
    });
  }

  // Player's upgraded Midtown Loft (Bedroom + Living Room + TV + Kitchenette + Sink + Bathroom Nook!)
  _furnishPlayerLoft(b) {
    this.playerApt = b;
    const y2 = b.floor2Y;
    const matTile = this._lambert(0xbfd4e0);
    const matPorcelain = this._lambert(0xf2f6ff);
    const matSteel = this._lambert(0x9aa6ba);
    const matSofa = this._lambert(0x2e5b7d);
    const matRug = this._lambert(0x52316b);
    const matPlant = this._lambert(0x2d9954);
    const matCounter = this._lambert(0xdce2ed);

    // 1. PLUSH QUEEN BEDROOM ZONE (same bed coords for seamless hookup & sleep animations!)
    const bedX = b.cx - 6.5;
    const bedZ = b.cz - 4.8;
    this.addBox(2.8, 0.55, 3.1, bedX, y2 + 0.275, bedZ, this.matWoodDark, true, "bed");
    this.addBox(2.8, 1.35, 0.22, bedX, y2 + 0.95, bedZ - 1.55, this.matWoodMid, true, "furniture"); // headboard
    this.addBox(2.55, 0.26, 2.85, bedX, y2 + 0.66, bedZ, this.matWhite, false, "decor");
    this.addBox(2.58, 0.14, 1.75, bedX, y2 + 0.78, bedZ + 0.45, this._lambert(0x3a649e), false, "decor"); // duvet throw
    this.addBox(0.95, 0.22, 0.55, bedX - 0.58, y2 + 0.86, bedZ - 1.0, this.matRed, false, "decor");
    this.addBox(0.95, 0.22, 0.55, bedX + 0.58, y2 + 0.86, bedZ - 1.0, this.matRed, false, "decor");
    // Bedside nightstand & warm lamp
    this.addBox(0.85, 0.65, 0.75, bedX - 2.1, y2 + 0.325, bedZ - 1.1, this.matWoodMid, true, "furniture");
    this._pushStatic(new THREE.CylinderGeometry(0.14, 0.22, 0.34, 6), this._basic(0xffe09c), bedX - 2.1, y2 + 0.92, bedZ - 1.1);

    // 2. BATHROOM NOOK (NW corner — porcelain toilet, vanity sink, mirror, & privacy half-wall!)
    this._pushStatic(new THREE.PlaneGeometry(4.4, 3.2), matTile, b.cx - 8.1, y2 + 0.03, b.cz - 8.8, -Math.PI / 2, 0, 0);
    this.addBox(3.0, 2.3, 0.24, b.cx - 8.8, y2 + 1.15, b.cz - 7.1, this._lambert(0x636e85), true, "furniture"); // bathroom partition
    // Porcelain Toilet (tank + bowl + seat)
    const tX = b.cx - 9.4;
    const tZ = b.cz - 9.3;
    this.addBox(0.75, 0.95, 0.35, tX, y2 + 0.48, tZ - 0.35, matPorcelain, true, "furniture");
    this.addBox(0.66, 0.46, 0.68, tX, y2 + 0.23, tZ + 0.1, matPorcelain, true, "furniture");
    // Vanity + glowing bathroom mirror
    this.addBox(1.5, 0.85, 0.75, b.cx - 6.8, y2 + 0.425, b.cz - 9.8, this.matWoodMid, true, "furniture");
    this._pushStatic(new THREE.BoxGeometry(1.3, 1.0, 0.08), this._basic(0x9be8ff), b.cx - 6.8, y2 + 1.65, b.cz - 10.12);

    // 3. COZY LIVING ROOM (Area rug, velvet couch, coffee table, glowing Flat-Screen TV, plant!)
    this._pushStatic(new THREE.PlaneGeometry(6.8, 5.6), matRug, b.cx - 2.0, y2 + 0.03, b.cz + 4.8, -Math.PI / 2, 0, 0);
    // Couch facing south toward TV
    this.addBox(3.8, 0.55, 1.3, b.cx - 2.2, y2 + 0.28, b.cz + 4.2, matSofa, true, "furniture");
    this.addBox(3.8, 0.75, 0.3, b.cx - 2.2, y2 + 0.82, b.cz + 3.7, matSofa, true, "furniture");
    // Coffee table
    this.addBox(2.1, 0.42, 1.0, b.cx - 2.2, y2 + 0.21, b.cz + 6.2, this.matWoodMid, true, "furniture");
    // Media console & glowing Flat-Screen TV against south wall
    this.addBox(3.4, 0.62, 0.75, b.cx - 2.2, y2 + 0.31, b.cz + 9.4, this.matWoodDark, true, "furniture");
    this._pushStatic(new THREE.BoxGeometry(2.6, 1.45, 0.12), this._lambert(0x161a24), b.cx - 2.2, y2 + 1.48, b.cz + 9.65);
    this._pushStatic(new THREE.BoxGeometry(2.4, 1.25, 0.06), this._basic(0x4dc9ff), b.cx - 2.2, y2 + 1.48, b.cz + 9.58);
    // Potted plant & warm corner floor lamp
    this._pushStatic(new THREE.CylinderGeometry(0.32, 0.24, 0.55, 7), this._lambert(0xb55a3c), b.cx - 8.6, y2 + 0.28, b.cz + 8.6);
    this._pushStatic(new THREE.DodecahedronGeometry(0.68, 0), matPlant, b.cx - 8.6, y2 + 1.1, b.cz + 8.6);
    this._pushStatic(new THREE.CylinderGeometry(0.05, 0.08, 2.0, 6), this.matGold, b.cx - 8.6, y2 + 1.0, b.cz + 5.8);
    this._pushStatic(new THREE.CylinderGeometry(0.28, 0.36, 0.38, 7), this._basic(0xffe7a8), b.cx - 8.6, y2 + 2.08, b.cz + 5.8);
    // Framed Midtown neon wall art on west wall
    this._pushStatic(new THREE.BoxGeometry(0.1, 1.5, 2.8), this.matGold, b.cx - 10.15, y2 + 2.0, b.cz + 2.2);
    this._pushStatic(new THREE.BoxGeometry(0.08, 1.28, 2.55), this._basic(0xff66cc), b.cx - 10.1, y2 + 2.0, b.cz + 2.2);

    // 4. FULL KITCHENETTE (East-south wing — fridge, sink, stovetop, & cozy 2-seat dining table!)
    const kX = b.cx + 9.3;
    this.addBox(1.25, 2.25, 1.25, kX, y2 + 1.125, b.cz + 1.1, matSteel, true, "furniture"); // stainless fridge
    this.addBox(1.15, 0.92, 6.2, kX, y2 + 0.46, b.cz + 5.2, this.matWoodMid, true, "counter"); // base cabinets
    this.addBox(1.22, 0.1, 6.3, kX, y2 + 0.96, b.cz + 5.2, matCounter, false, "decor"); // marble countertop
    // Sink basin + faucet
    const sinkZ = b.cz + 4.4;
    this._pushStatic(new THREE.BoxGeometry(0.75, 0.08, 1.25), this._lambert(0x495366), kX - 0.05, y2 + 1.0, sinkZ);
    this._pushStatic(new THREE.CylinderGeometry(0.04, 0.04, 0.38, 6), matSteel, kX + 0.38, y2 + 1.18, sinkZ);
    // Stovetop burners
    this._pushStatic(new THREE.BoxGeometry(0.85, 0.06, 1.2), this._lambert(0x1b1e28), kX - 0.05, y2 + 1.02, b.cz + 7.1);
    // 2-Seat Dining Table
    this.addBox(1.6, 0.78, 1.6, b.cx + 4.8, y2 + 0.39, b.cz + 4.8, this.matWoodDark, true, "furniture");
    // Warm overhead loft pendant strip
    this._pushStatic(new THREE.BoxGeometry(5.5, 0.12, 0.7), this._basic(0xffe6b8), b.cx - 1.5, y2 + 4.1, b.cz + 1.5);

    // 5. DYNAMIC 3D DIRTY DISHES PILE (toggled visible during Phase 2 Cohabitation!)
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
    b.couchPos = new THREE.Vector3(b.cx - 2.2, y2 + 0.05, b.cz + 2.4);
    b.diningPos = new THREE.Vector3(b.cx + 3.2, y2 + 0.05, b.cz + 4.8);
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
        const rampY = THREE.MathUtils.lerp(r.yStart, r.yEnd, t);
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
    const lim = WORLD_BOUNDS + 4;
    if (pos.x < -lim) { pos.x = -lim; vel.x = Math.abs(vel.x) * 0.65; bounced = true; }
    if (pos.x > lim) { pos.x = lim; vel.x = -Math.abs(vel.x) * 0.65; bounced = true; }
    if (pos.z < -lim) { pos.z = -lim; vel.z = Math.abs(vel.z) * 0.65; bounced = true; }
    if (pos.z > lim) { pos.z = lim; vel.z = -Math.abs(vel.z) * 0.65; bounced = true; }

    if (pos.y < 0.28) {
      pos.y = 0.28;
      if (vel.y < -2.2) {
        vel.y = -vel.y * 0.45;
        vel.x *= 0.72;
        vel.z *= 0.72;
        bounced = true;
      } else {
        vel.y = 0;
        vel.x *= 0.82;
        vel.z *= 0.82;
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
