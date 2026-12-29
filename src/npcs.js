import * as THREE from "three";
import { createCharacterRig, animateCharacterRig } from "./character.js?v=81";
import { GIFTS_BY_GENDER } from "./social.js?v=68";

// ============================================================================
// HOOKUP — Manhattan NPC System (NYC Sidewalk Foot-Traffic Network, Crosswalks,
//          Clean Doorway & Interior Routing, Drunk Stumble/Fall, Flirting & Brawls)
// ============================================================================

const MALE_NAMES = [
  "Marco", "Vinny", "Dante", "Liam", "Marcus", "Devon", "Sully", "Theo",
  "Rico", "Caleb", "Gabe", "Leo", "Sal", "Bruno", "Julian", "Owen",
  "Frankie", "Joey", "Rocco", "Toby", "Hector", "Vince", "Mikey", "Ray"
];
const FEMALE_NAMES = [
  "Chloe", "Sienna", "Maya", "Elena", "Jade", "Nadia", "Tessa", "Bianca",
  "Lola", "Ruby", "Zoe", "Camila", "Kira", "Valerie", "Nina", "Harper",
  "Gina", "Roxy", "Carmen", "Lexi", "Amber", "Brianna", "Stella", "Mona"
];

const AMBIENT_STREET_BARKS = [
  "Hey, I'm walkin' here!",
  "Watch the shoes, pal.",
  "Midtown's wild tonight.",
  "Grabbed a slice at Joe's—still burnin' my tongue.",
  "Those yellow cabs don't brake for nobody.",
  "Need a drink at O'Malley's..."
];

const DEALER_BARKS = [
  "Psst... hey. Wanna bend reality for 30 seconds?",
  "Yo—got that cosmic Midtown special right here...",
  "Step deeper into the alley... got the good stuff.",
  "Ever seen galaxies melt over 5th Ave? Come check this out.",
  "Shhh... one hit and the whole city goes technicolor."
];

const DRUNK_BARKS = [
  "*hic* Who tilted the sidewalk?!",
  "Best bartender in Manhattan... *slur*",
  "Whoa—gravity just got personal!",
  "One more round at the Tap, baby!",
  "Wait... why are there two Empire State Buildings?",
  "I'm not drunk, the street's movin'!"
];

const FLIRT_BARKS_AT_MAN = [
  "Ayy handsome—buy a girl a drink or what? ♥",
  "Damn papi, love that swag ♥",
  "Slide over here, big guy ♥",
  "Ngl, you're lowkey the finest dude in Midtown ♥",
  "You look like trouble... deadass my favorite kind ♥"
];

const FLIRT_BARKS_AT_WOMAN = [
  "Yo gorgeous, let me put a drink in your hand ♥",
  "Damn ma, best view in Manhattan just walked in ♥",
  "Ayy shorty, tryna dip outta this crowd with me? ♥",
  "No cap, you got serious baddie energy ♥",
  "One drink with me, babe—promise I ain't boring ♥"
];

const VELVET_DRINK_IDS = ["martini", "old_fashioned", "velvet_shot"];
const OMALLEY_DRINK_IDS = ["stout", "boilermaker", "rocket_fuel"];

// ============================================================================
// EXACT MANHATTAN SIDEWALK & ZEBRA CROSSWALK GRAPH
// ============================================================================
// Every sidewalk edge sits squarely in the 4m sidewalk band (between building
// facade at ±11 / ±59 and road curb at ±7 / ±63), with dedicated bypass nodes
// around the NW NYC Subway Kiosk (x ∈ [-11.6, -9.4], z ∈ [-21.7, -17.3]).
const NYC_NODES = {
  // NW Block
  NW_NW: { x: -60.9, z: -60.9 },
  NW_NE: { x: -8.9, z: -60.9 },
  NW_SUB_N: { x: -8.15, z: -23.0 },
  NW_SUB_S: { x: -8.15, z: -16.0 },
  NW_SE: { x: -8.9, z: -9.1 },
  NW_SW: { x: -60.9, z: -9.1 },

  // NE Block
  NE_NW: { x: 9.1, z: -60.9 },
  NE_NE: { x: 60.9, z: -60.9 },
  NE_SE: { x: 60.9, z: -9.1 },
  NE_SW: { x: 9.1, z: -9.1 },

  // SW Block
  SW_NW: { x: -60.9, z: 9.1 },
  SW_NE: { x: -9.1, z: 9.1 },
  SW_SE: { x: -9.1, z: 60.9 },
  SW_SW: { x: -60.9, z: 60.9 },

  // SE Block
  SE_NW: { x: 9.1, z: 9.1 },
  SE_NE: { x: 60.9, z: 9.1 },
  SE_SE: { x: 60.9, z: 60.9 },
  SE_SW: { x: 9.1, z: 60.9 }
};

const NYC_EDGE_DEFS = [
  // NW perimeter sidewalks (with smooth bypass around subway entrance)
  { a: "NW_NW", b: "NW_NE", kind: "sidewalk" },
  { a: "NW_NE", b: "NW_SUB_N", kind: "sidewalk", narrow: true },
  { a: "NW_SUB_N", b: "NW_SUB_S", kind: "sidewalk", narrow: true },
  { a: "NW_SUB_S", b: "NW_SE", kind: "sidewalk", narrow: true },
  { a: "NW_SE", b: "NW_SW", kind: "sidewalk" },
  { a: "NW_SW", b: "NW_NW", kind: "sidewalk" },

  // NE perimeter sidewalks
  { a: "NE_NW", b: "NE_NE", kind: "sidewalk" },
  { a: "NE_NE", b: "NE_SE", kind: "sidewalk" },
  { a: "NE_SE", b: "NE_SW", kind: "sidewalk" },
  { a: "NE_SW", b: "NE_NW", kind: "sidewalk" },

  // SW perimeter sidewalks
  { a: "SW_NW", b: "SW_NE", kind: "sidewalk" },
  { a: "SW_NE", b: "SW_SE", kind: "sidewalk" },
  { a: "SW_SE", b: "SW_SW", kind: "sidewalk" },
  { a: "SW_SW", b: "SW_NW", kind: "sidewalk" },

  // SE perimeter sidewalks
  { a: "SE_NW", b: "SE_NE", kind: "sidewalk" },
  { a: "SE_NE", b: "SE_SE", kind: "sidewalk" },
  { a: "SE_SE", b: "SE_SW", kind: "sidewalk" },
  { a: "SE_SW", b: "SE_NW", kind: "sidewalk" },

  // Central 5th Ave & 42nd St zebra crosswalks
  { a: "NW_SE", b: "NE_SW", kind: "crosswalk" },
  { a: "SW_NE", b: "SE_NW", kind: "crosswalk" },
  { a: "NW_SE", b: "SW_NE", kind: "crosswalk" },
  { a: "NE_SW", b: "SE_NW", kind: "crosswalk" },

  // Outer perimeter intersection crosswalks
  { a: "NW_NE", b: "NE_NW", kind: "crosswalk" },
  { a: "SW_SE", b: "SE_SW", kind: "crosswalk" },
  { a: "NW_SW", b: "SW_NW", kind: "crosswalk" },
  { a: "NE_SE", b: "SE_NE", kind: "crosswalk" }
];

// Build adjacency lookup once at module load
const NYC_ADJ = {};
for (const id of Object.keys(NYC_NODES)) NYC_ADJ[id] = [];
for (const e of NYC_EDGE_DEFS) {
  const na = NYC_NODES[e.a];
  const nb = NYC_NODES[e.b];
  const len = Math.hypot(nb.x - na.x, nb.z - na.z);
  NYC_ADJ[e.a].push({ to: e.b, kind: e.kind, narrow: !!e.narrow, len });
  NYC_ADJ[e.b].push({ to: e.a, kind: e.kind, narrow: !!e.narrow, len });
}

// Extended outdoor navigation graph (includes all 4 deep cross-alleys & 16 alley mouths so
// followers who fall off roofs into alleys ALWAYS find a 100% wall-free path to any door!)
const FOLLOW_NAV_NODES = Object.entries(NYC_NODES).map(([id, n]) => ({ id, x: n.x, z: n.z }));
[
  { tag: "NW", x: -35, z: -35 },
  { tag: "NE", x: 35, z: -35 },
  { tag: "SW", x: -35, z: 35 },
  { tag: "SE", x: 35, z: 35 }
].forEach((b) => {
  FOLLOW_NAV_NODES.push({ id: `${b.tag}_ALLEY_C`, x: b.x, z: b.z });
  FOLLOW_NAV_NODES.push({ id: `${b.tag}_ALLEY_N`, x: b.x, z: b.z - 25.9 });
  FOLLOW_NAV_NODES.push({ id: `${b.tag}_ALLEY_S`, x: b.x, z: b.z + 25.9 });
  FOLLOW_NAV_NODES.push({ id: `${b.tag}_ALLEY_W`, x: b.x - 25.9, z: b.z });
  FOLLOW_NAV_NODES.push({ id: `${b.tag}_ALLEY_E`, x: b.x + 25.9, z: b.z });
});

// Primary long sidewalk promenades for evenly distributing initial NYC foot traffic
const SPAWN_PROMENADES = NYC_EDGE_DEFS.filter((e) => e.kind === "sidewalk" && e.a !== "NW_SUB_N" && e.a !== "NW_SUB_S");

function pointToSegmentInfo(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / lenSq));
  const cx = ax + vx * t;
  const cz = az + vz * t;
  return { x: cx, z: cz, t, distSq: (px - cx) * (px - cx) + (pz - cz) * (pz - cz) };
}

function segmentIntersectsRect(ax, az, bx, bz, minX, maxX, minZ, maxZ) {
  let t0 = 0;
  let t1 = 1;
  const dx = bx - ax;
  const dz = bz - az;
  const checks = [
    [-dx, ax - minX],
    [dx, maxX - ax],
    [-dz, az - minZ],
    [dz, maxZ - az]
  ];
  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-6) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
}

export class NPCManager {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.npcs = [];
    this._edgeBuildings = new Map(); // "A|B" -> Array<building> whose door sits right on that sidewalk!
    this._buildingEdgeMap = new Map(); // building.id -> { a, b }
    this._followNavAdj = [];
    this._mapBuildingsToSidewalks();
    this._buildFollowNavGraph();
    this._spawnAllNpcs();
  }

  _buildFollowNavGraph() {
    const N = FOLLOW_NAV_NODES.length;
    this._followNavAdj = Array.from({ length: N }, () => []);
    for (let i = 0; i < N; i++) {
      const a = FOLLOW_NAV_NODES[i];
      for (let j = i + 1; j < N; j++) {
        const b = FOLLOW_NAV_NODES[j];
        const dist = Math.hypot(b.x - a.x, b.z - a.z);
        if (dist > 66) continue;
        if (!this._segmentHitsAnyBuilding(a.x, a.z, b.x, b.z, 0.35)) {
          this._followNavAdj[i].push({ to: j, dist });
          this._followNavAdj[j].push({ to: i, dist });
        }
      }
    }
  }

  // Map every building's storefront door to the exact sidewalk edge running past it
  _mapBuildingsToSidewalks() {
    for (const b of this.world.buildings) {
      const outDoor = this._getDoorPoint(b, false);
      let bestEdge = null;
      let bestDistSq = Infinity;
      for (const e of NYC_EDGE_DEFS) {
        if (e.kind !== "sidewalk") continue;
        const na = NYC_NODES[e.a];
        const nb = NYC_NODES[e.b];
        const info = pointToSegmentInfo(outDoor.x, outDoor.z, na.x, na.z, nb.x, nb.z);
        if (info.distSq < bestDistSq) {
          bestDistSq = info.distSq;
          bestEdge = e;
        }
      }
      if (bestEdge) {
        this._buildingEdgeMap.set(b.id, { a: bestEdge.a, b: bestEdge.b });
        for (const key of [`${bestEdge.a}|${bestEdge.b}`, `${bestEdge.b}|${bestEdge.a}`]) {
          let arr = this._edgeBuildings.get(key);
          if (!arr) {
            arr = [];
            this._edgeBuildings.set(key, arr);
          }
          arr.push(b);
        }
      }
    }
  }

  // Furniture-free interior waypoints for every building type (never overlaps counters, booths, shelves, or pool table!)
  _getIndoorWaypoints(b) {
    if (b.barId === "velvet") {
      return [
        [-3.6, -5.5], [-3.6, -1.5], [-3.6, 2.5], [-3.6, 5.8],
        [-1.6, -5.5], [-1.6, 0.2], [-1.6, 6.2],
        [3.5, -5.0], [3.5, 0.5], [3.5, 6.5],
        [0.2, 7.6]
      ];
    }
    if (b.barId === "omalleys") {
      return [
        [-3.6, -5.5], [-3.6, -1.2], [-3.6, 2.5], [-3.6, 5.4],
        [-1.8, -6.5], [-1.8, -1.0], [-1.8, 5.4],
        [3.6, -4.5], [3.6, 1.5], [3.6, 5.4],
        [0.6, 5.4], [0.4, -7.2]
      ];
    }
    if (b.kind === "store") {
      return [
        [-4.4, -5.5], [-4.4, 0.0], [-4.4, 6.5],
        [-0.65, -4.5], [-0.65, 2.0], [-0.65, 7.2],
        [3.5, -1.2], [3.5, 3.0], [3.5, 7.0]
      ];
    }
    // Apartment lobbies (clear of west reception desk & NE stairwell)
    return [
      [-3.8, -6.0], [-3.8, 0.0], [-3.8, 6.0],
      [0.5, -5.5], [0.5, 0.5], [0.5, 6.5],
      [3.5, 2.0], [3.5, 6.5]
    ];
  }

  _pickCleanInteriorSpot(b, avoidPos = null) {
    const pts = this._getIndoorWaypoints(b);
    let chosen = pts[Math.floor(Math.random() * pts.length)];
    if (avoidPos) {
      for (let tries = 0; tries < 5; tries++) {
        const cand = pts[Math.floor(Math.random() * pts.length)];
        const wx = b.cx + cand[0];
        const wz = b.cz + cand[1];
        if (Math.hypot(wx - avoidPos.x, wz - avoidPos.z) > 2.2) {
          chosen = cand;
          break;
        }
      }
    }
    return new THREE.Vector3(
      b.cx + chosen[0] + (Math.random() - 0.5) * 0.45,
      b.floor1Y,
      b.cz + chosen[1] + (Math.random() - 0.5) * 0.45
    );
  }

  // Interior foyer bridge so west-door buildings walk cleanly around the front counter & east-door buildings stay clear of stairs!
  _getInteriorFoyerPoints(b) {
    if (b.doorSide === "west") {
      return [
        new THREE.Vector3(b.cx - 8.4, b.floor1Y, b.cz + 4.4),
        new THREE.Vector3(b.cx - 4.4, b.floor1Y, b.cz + 4.4)
      ];
    }
    if (b.doorSide === "east") {
      return [new THREE.Vector3(b.cx + 3.8, b.floor1Y, b.cz + 0.6)];
    }
    if (b.doorSide === "south") {
      return [new THREE.Vector3(b.cx, b.floor1Y, b.cz + 7.2)];
    }
    return [new THREE.Vector3(b.cx, b.floor1Y, b.cz - 7.2)];
  }

  // Compute right-hand sidewalk lane point for an edge fromNode -> toNode
  _getEdgeLanePoint(fromId, toId, t, laneOffset, isNarrow = false) {
    const a = NYC_NODES[fromId];
    const b = NYC_NODES[toId];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    const ux = dx / len;
    const uz = dz / len;
    // US right-hand sidewalk flow: facing (ux, uz), right-hand vector is (-uz, ux)
    const rx = -uz;
    const rz = ux;
    const clampedOff = isNarrow ? Math.max(-0.32, Math.min(0.38, laneOffset * 0.5)) : laneOffset;
    return new THREE.Vector3(
      a.x + dx * t + rx * clampedOff,
      0.22,
      a.z + dz * t + rz * clampedOff
    );
  }

  // Pick next corner node with realistic NYC pedestrian forward momentum (rarely U-turns!)
  _chooseNextNode(currId, prevId) {
    const neighbors = NYC_ADJ[currId];
    if (!neighbors || !neighbors.length) return null;
    if (neighbors.length === 1) return neighbors[0];

    const curr = NYC_NODES[currId];
    const prev = prevId ? NYC_NODES[prevId] : null;
    let inX = 0;
    let inZ = 0;
    if (prev) {
      const len = Math.hypot(curr.x - prev.x, curr.z - prev.z) || 1;
      inX = (curr.x - prev.x) / len;
      inZ = (curr.z - prev.z) / len;
    }

    const weights = neighbors.map((n) => {
      if (!prev) return 1.0;
      if (n.to === prevId) return 0.04; // almost never immediately U-turn
      const target = NYC_NODES[n.to];
      const len = Math.hypot(target.x - curr.x, target.z - curr.z) || 1;
      const outX = (target.x - curr.x) / len;
      const outZ = (target.z - curr.z) / len;
      const dot = inX * outX + inZ * outZ;
      if (dot > 0.65) return n.kind === "crosswalk" ? 1.35 : 1.75; // love continuing straight down the avenue!
      if (Math.abs(dot) < 0.35) return 1.15; // crisp 90-degree Manhattan corner turn
      return 0.2;
    });

    let total = 0;
    for (const w of weights) total += w;
    let r = Math.random() * total;
    for (let i = 0; i < neighbors.length; i++) {
      r -= weights[i];
      if (r <= 0) return neighbors[i];
    }
    return neighbors[neighbors.length - 1];
  }

  // Queue a full clean sidewalk step (or occasional storefront pop-in when walking right past a door!)
  _queueNextSidewalkLeg(npc) {
    const currId = npc.navNode;
    if (!currId || !NYC_NODES[currId]) {
      this._rejoinNetwork(npc);
      return;
    }
    const edge = this._chooseNextNode(currId, npc.prevNavNode);
    if (!edge) return;

    const toId = edge.to;
    const isCrosswalk = edge.kind === "crosswalk";
    const endPt = this._getEdgeLanePoint(currId, toId, 1.0, isCrosswalk ? npc.laneOffset * 0.45 : npc.laneOffset, edge.narrow);

    // If walking along a sidewalk edge that has storefront doors, pop inside bars frequently & stores occasionally!
    const edgeKey = `${currId}|${toId}`;
    const hostBuildings = !isCrosswalk ? this._edgeBuildings.get(edgeKey) : null;
    if (hostBuildings && hostBuildings.length && !npc.justExitedBuildingId) {
      const b = hostBuildings[Math.floor(Math.random() * hostBuildings.length)];
      const enterChance = b.kind === "bar" ? 0.28 : b.kind === "store" ? 0.12 : 0;
      if (enterChance > 0 && Math.random() < enterChance) {
        const outDoor = this._getDoorPoint(b, false);
        const inDoor = this._getDoorPoint(b, true);
        const foyer = this._getInteriorFoyerPoints(b);
        const spot = this._pickCleanInteriorSpot(b);
        // Walk along sidewalk -> straight to outside door -> through door -> foyer -> interior spot!
        const barVisits = b.kind === "bar" ? (3 + Math.floor(Math.random() * 3)) : (1 + Math.floor(Math.random() * 2));
        npc.routeQueue = [
          { x: outDoor.x, y: 0.22, z: outDoor.z, kind: "door_out", building: b },
          { x: inDoor.x, y: b.floor1Y, z: inDoor.z, kind: "door_in", building: b },
          ...foyer.map((fp) => ({ x: fp.x, y: b.floor1Y, z: fp.z, kind: "indoor_pass", building: b })),
          { x: spot.x, y: b.floor1Y, z: spot.z, kind: "indoor_hangout", building: b, visitsLeft: barVisits }
        ];
        npc.prevNavNode = currId;
        npc.navNode = toId;
        return;
      }
    }
    npc.justExitedBuildingId = null;

    if (isCrosswalk) {
      // Approach curb edge first, check oncoming cabs, then stride briskly across zebra crosswalk!
      const curbPt = this._getEdgeLanePoint(currId, toId, 0.08, npc.laneOffset * 0.45, false);
      npc.routeQueue = [
        { x: curbPt.x, y: 0.22, z: curbPt.z, kind: "curb_check", fromId: currId, toId },
        { x: endPt.x, y: 0.22, z: endPt.z, kind: "crosswalk", fromId: currId, toId }
      ];
    } else {
      npc.routeQueue = [
        { x: endPt.x, y: 0.22, z: endPt.z, kind: "sidewalk", fromId: currId, toId }
      ];
    }
    npc.prevNavNode = currId;
    npc.navNode = toId;
  }

  // Queue a guaranteed furniture-safe exit from any building onto its adjacent sidewalk!
  _queueExitBuilding(npc, b) {
    const foyer = this._getInteriorFoyerPoints(b).slice().reverse();
    const inDoor = this._getDoorPoint(b, true);
    const outDoor = this._getDoorPoint(b, false);
    const edgeRef = this._buildingEdgeMap.get(b.id);
    const nextNodeId = edgeRef ? (Math.random() < 0.5 ? edgeRef.a : edgeRef.b) : this._findNearestNodeId(outDoor.x, outDoor.z);
    const otherNodeId = edgeRef ? (nextNodeId === edgeRef.a ? edgeRef.b : edgeRef.a) : null;
    const sidewalkTarget = otherNodeId
      ? this._getEdgeLanePoint(otherNodeId, nextNodeId, 1.0, npc.laneOffset, false)
      : new THREE.Vector3(NYC_NODES[nextNodeId].x, 0.22, NYC_NODES[nextNodeId].z);

    // Pre-foyer clear aisle step so indoor NPCs never clip booths, pool tables, or store shelves while exiting!
    const preSteps = [];
    if (b.barId === "velvet" && npc.pos.z < b.cz + 5.4) {
      const safeX = npc.pos.x > b.cx + 1.0 ? b.cx + 3.5 : Math.min(npc.pos.x, b.cx - 1.6);
      preSteps.push({ x: safeX, y: b.floor1Y, z: b.cz + 6.4, kind: "indoor_pass", building: b });
    } else if (b.barId === "omalleys" && npc.pos.z > b.cz - 5.2) {
      const safeX = npc.pos.x > b.cx + 1.2 ? b.cx + 3.6 : Math.min(npc.pos.x, b.cx - 1.8);
      preSteps.push({ x: safeX, y: b.floor1Y, z: b.cz - 5.8, kind: "indoor_pass", building: b });
    } else if (b.kind === "store" && npc.pos.z > b.cz - 1.5 && npc.pos.z < b.cz + 5.8) {
      const foyerZ = foyer[0] ? foyer[0].z : inDoor.z;
      const crossZ = foyerZ > b.cz + 2.0 ? b.cz + 7.0 : b.cz - 4.2;
      preSteps.push({ x: npc.pos.x, y: b.floor1Y, z: crossZ, kind: "indoor_pass", building: b });
    }

    npc.routeQueue = [
      ...preSteps,
      ...foyer.map((fp) => ({ x: fp.x, y: b.floor1Y, z: fp.z, kind: "indoor_pass", building: b })),
      { x: inDoor.x, y: b.floor1Y, z: inDoor.z, kind: "door_in", building: b },
      { x: outDoor.x, y: 0.22, z: outDoor.z, kind: "door_out", building: b },
      { x: sidewalkTarget.x, y: 0.22, z: sidewalkTarget.z, kind: "sidewalk", fromId: otherNodeId, toId: nextNodeId }
    ];
    npc.prevNavNode = otherNodeId;
    npc.navNode = nextNodeId;
    npc.justExitedBuildingId = b.id;
  }

  // Queue next furniture-free indoor step (for bar regulars, shoppers, lobby residents, or visiting walkers)
  _queueNextIndoorStep(npc, b, visitsLeft = 2) {
    const isHome = npc.homeBuilding && npc.homeBuilding.id === b.id;
    // NYC Bar Regulars STAY partying inside their home bar so bars NEVER empty out!
    // Store/lobby regulars occasionally step out (6%), and visiting street pedestrians leave after visitsLeft hits 0.
    const shouldLeave = (b.kind === "bar" && isHome)
      ? false
      : isHome
        ? (Math.random() < 0.06)
        : (visitsLeft <= 0);
    if (shouldLeave) {
      this._queueExitBuilding(npc, b);
      return;
    }
    const nextSpot = this._pickCleanInteriorSpot(b, npc.pos);
    // Route via open cross-aisles so NPCs never clip shelves, booths, or pool table!
    const route = [];
    if (b.kind === "store" && Math.abs(nextSpot.x - npc.pos.x) > 2.4 && npc.pos.z > b.cz - 1.5 && nextSpot.z > b.cz - 1.5) {
      const aisleZ = (npc.pos.z + nextSpot.z) * 0.5 > b.cz + 2.2 ? b.cz + 7.0 : b.cz - 4.0;
      route.push({ x: npc.pos.x, y: b.floor1Y, z: aisleZ, kind: "indoor_pass", building: b });
      route.push({ x: nextSpot.x, y: b.floor1Y, z: aisleZ, kind: "indoor_pass", building: b });
    } else if (b.barId === "velvet" && ((npc.pos.x < b.cx - 0.3 && nextSpot.x > b.cx + 2.2) || (npc.pos.x > b.cx + 2.2 && nextSpot.x < b.cx - 0.3))) {
      const passZ = npc.pos.z > b.cz + 0.5 ? b.cz + 6.4 : b.cz - 5.4;
      route.push({ x: npc.pos.x, y: b.floor1Y, z: passZ, kind: "indoor_pass", building: b });
      route.push({ x: nextSpot.x, y: b.floor1Y, z: passZ, kind: "indoor_pass", building: b });
    } else if (b.barId === "omalleys" && ((npc.pos.x < b.cx - 0.8 && nextSpot.x > b.cx + 2.2) || (npc.pos.x > b.cx + 2.2 && nextSpot.x < b.cx - 0.8))) {
      const passZ = npc.pos.z > b.cz + 2.2 ? b.cz + 5.6 : b.cz - 5.2;
      route.push({ x: npc.pos.x, y: b.floor1Y, z: passZ, kind: "indoor_pass", building: b });
      route.push({ x: nextSpot.x, y: b.floor1Y, z: passZ, kind: "indoor_pass", building: b });
    }
    route.push({ x: nextSpot.x, y: b.floor1Y, z: nextSpot.z, kind: "indoor_hangout", building: b, visitsLeft: visitsLeft - 1 });
    npc.routeQueue = route;
  }

  _findNearestNodeId(x, z) {
    let bestId = "NW_SE";
    let bestSq = Infinity;
    for (const [id, n] of Object.entries(NYC_NODES)) {
      const dSq = (n.x - x) * (n.x - x) + (n.z - z) * (n.z - z);
      if (dSq < bestSq) {
        bestSq = dSq;
        bestId = id;
      }
    }
    return bestId;
  }

  // Safely reconnect ANY NPC (after spawn, ragdoll flight, brawl, bed rest, or brief bump) onto a valid obstacle-free path!
  _rejoinNetwork(npc) {
    const loc = this.world.getLocationAt(npc.pos);
    npc.routeQueue = [];
    npc.curbWaitTimer = 0;

    // 1. Inside a building on 2F Apartment or Rooftop -> walk cleanly down the switchback stairs first!
    if (loc.building && loc.floor !== "ground") {
      const stairPt = this._routeStairs(npc, loc.building, loc.floor, false);
      npc.routeQueue = [{ x: stairPt.x, y: stairPt.y, z: stairPt.z, kind: "stairs_down", building: loc.building }];
      return;
    }

    // 2. Inside a building on ground floor -> roam cleanly if home, otherwise exit through its doorway!
    if (loc.building && loc.floor === "ground") {
      const b = loc.building;
      if (npc.homeBuilding && npc.homeBuilding.id === b.id) {
        this._queueNextIndoorStep(npc, b, 3);
      } else {
        this._queueExitBuilding(npc, b);
      }
      return;
    }

    // 3. Outside -> snap orthogonally onto the closest unobstructed sidewalk edge (never cutting through a building!)
    let bestEdge = null;
    let bestInfo = null;
    let bestSq = Infinity;
    for (const e of NYC_EDGE_DEFS) {
      if (e.kind !== "sidewalk") continue;
      const na = NYC_NODES[e.a];
      const nb = NYC_NODES[e.b];
      const info = pointToSegmentInfo(npc.pos.x, npc.pos.z, na.x, na.z, nb.x, nb.z);
      if (info.distSq < bestSq && !this._segmentHitsAnyBuilding(npc.pos.x, npc.pos.z, info.x, info.z, 0.25)) {
        bestSq = info.distSq;
        bestEdge = e;
        bestInfo = info;
      }
    }

    if (!bestEdge) {
      // Fallback: nearest sidewalk edge regardless of distance
      for (const e of NYC_EDGE_DEFS) {
        if (e.kind !== "sidewalk") continue;
        const na = NYC_NODES[e.a];
        const nb = NYC_NODES[e.b];
        const info = pointToSegmentInfo(npc.pos.x, npc.pos.z, na.x, na.z, nb.x, nb.z);
        if (info.distSq < bestSq) {
          bestSq = info.distSq;
          bestEdge = e;
          bestInfo = info;
        }
      }
    }

    const goForward = Math.random() < 0.5;
    const fromId = goForward ? bestEdge.a : bestEdge.b;
    const toId = goForward ? bestEdge.b : bestEdge.a;
    const targetEnd = this._getEdgeLanePoint(fromId, toId, 1.0, npc.laneOffset, bestEdge.narrow);

    if (bestSq > 1.8 * 1.8) {
      npc.routeQueue.push({ x: bestInfo.x, y: 0.22, z: bestInfo.z, kind: "rejoin_sidewalk" });
    }
    npc.routeQueue.push({ x: targetEnd.x, y: 0.22, z: targetEnd.z, kind: "sidewalk", fromId, toId });
    npc.prevNavNode = fromId;
    npc.navNode = toId;
  }

  _segmentHitsAnyBuilding(ax, az, bx, bz, pad = 0.5) {
    for (const b of this.world.buildings) {
      if (segmentIntersectsRect(ax, az, bx, bz, b.minX - pad, b.maxX + pad, b.minZ - pad, b.maxZ + pad)) {
        return true;
      }
    }
    return false;
  }

  _isCarThreateningCrosswalk(fromId, toId, trafficCars) {
    if (!trafficCars || !trafficCars.length) return false;
    const a = NYC_NODES[fromId];
    const b = NYC_NODES[toId];
    const midX = (a.x + b.x) * 0.5;
    const midZ = (a.z + b.z) * 0.5;
    const crossEastWest = Math.abs(b.x - a.x) > Math.abs(b.z - a.z);

    for (const car of trafficCars) {
      if (crossEastWest && car.lane.axis === "z") {
        // Pedestrian crosses along X -> watch N/S cars near midX heading toward midZ
        if (Math.abs(car.pos.x - midX) < 6.5) {
          const ahead = (midZ - car.pos.z) * car.lane.dir;
          if (ahead > -3.5 && ahead < 17.5) return true;
        }
      } else if (!crossEastWest && car.lane.axis === "x") {
        // Pedestrian crosses along Z -> watch E/W cars near midZ heading toward midX
        if (Math.abs(car.pos.z - midZ) < 6.5) {
          const ahead = (midX - car.pos.x) * car.lane.dir;
          if (ahead > -3.5 && ahead < 17.5) return true;
        }
      }
    }
    return false;
  }

  _spawnAllNpcs() {
    let idCounter = 1;
    let mIdx = 0;
    let fIdx = 0;
    const nextName = (gender) => (gender === "woman"
      ? FEMALE_NAMES[(fIdx++) % FEMALE_NAMES.length]
      : MALE_NAMES[(mIdx++) % MALE_NAMES.length]);

    const addNpc = (cfg) => {
      const gender = cfg.gender;
      const rig = createCharacterRig({
        gender,
        seed: cfg.seed ?? (idCounter * 173 + 19),
        isBartender: !!cfg.isBartender,
        topColor: cfg.topColor,
        bottomColor: cfg.bottomColor,
        shoeColor: cfg.shoeColor
      });
      rig.root.position.copy(cfg.pos);
      this.scene.add(rig.root);

      const chemRoll = cfg.chemistry ?? Math.floor(Math.random() * 101);
      const favIdx = (idCounter + Math.floor(Math.random() * 3)) % 3;
      const winnable = chemRoll > 17;
      const wantsThreesome = cfg.wantsThreesome ?? (winnable && Math.random() < 0.22);
      const upForThreesome = cfg.upForThreesome ?? (winnable && (wantsThreesome || Math.random() < 0.55));
      // ~30% of winnable NPCs are superficial / materialistic (lead you to a store for a gender-specific item & usually flake on dates!)
      const isSuperficial = cfg.isSuperficial ?? (winnable && !cfg.isBartender && Math.random() < 0.30);
      const genderGiftPool = GIFTS_BY_GENDER[gender] || GIFTS_BY_GENDER.woman;
      const desiredGiftId = isSuperficial
        ? genderGiftPool[(idCounter + Math.floor(Math.random() * genderGiftPool.length)) % genderGiftPool.length]
        : null;

      // Natural NYC walking pace: brisk commuters, normal strollers, & slower drunk walkers
      const drunk = cfg.drunk ?? 0;
      const paceRoll = Math.random();
      const baseWalkSpeed = drunk > 0.5
        ? 1.7 + Math.random() * 0.35
        : paceRoll < 0.36
          ? 2.75 + Math.random() * 0.55 // Brisk Manhattan commuter
          : 2.05 + Math.random() * 0.5; // Casual Midtown stroller

      const npc = {
        id: `npc_${idCounter++}`,
        name: cfg.name || nextName(gender),
        gender,
        role: cfg.role || "Midtown Local",
        homeBuilding: cfg.homeBuilding || null,
        barId: cfg.barId || null,
        isBartender: !!cfg.isBartender,
        isDrugDealer: !!cfg.isDrugDealer,
        dealerId: cfg.dealerId || null,
        alleyName: cfg.alleyName || null,
        homePos: cfg.homePos ? cfg.homePos.clone() : null,
        pos: cfg.pos.clone(),
        vel: new THREE.Vector3(),
        yaw: cfg.yaw ?? Math.random() * Math.PI * 2,
        speed: 0,
        grounded: true,
        drunk,
        baseWalkSpeed,
        laneOffset: 0.42 + Math.random() * 0.55, // US right-hand sidewalk lane!
        chemistry: chemRoll,
        wantsThreesome,
        upForThreesome,
        isSuperficial,
        desiredGiftId,
        askedForGift: false,
        giftReceived: false,
        vibe: cfg.vibe ?? (chemRoll >= 88 ? 78 : chemRoll >= 70 ? 52 : chemRoll <= 17 ? 10 : Math.round(18 + chemRoll * 0.35)),
        favDrinks: {
          velvet: VELVET_DRINK_IDS[favIdx],
          omalleys: OMALLEY_DRINK_IDS[favIdx]
        },
        askedDrinkPref: false,
        drinksBought: 0,
        drinkLimit: 3 + Math.floor(Math.random() * 3), // Takes 3 to 5 bought drinks before passing out!
        flirtStep: 0,
        isHeckler: !!cfg.isHeckler,
        heckledPlayer: false,
        isStreetHostile: !!cfg.isStreetHostile,
        ambushedPlayer: false,
        approachedPlayer: false,
        mood: cfg.mood || "chill",
        action: "none",
        actionTime: 0,
        actionDur: 0.4,
        stumbleCooldown: 5 + Math.random() * 10,
        ragdollSpin: new THREE.Vector3(),
        ragdollSpinVel: new THREE.Vector3(),
        launchOrigin: null,
        launchReported: false,
        carImmunity: 0,
        attackCooldown: 0,
        navNode: cfg.navNode || null,
        prevNavNode: cfg.prevNavNode || null,
        routeQueue: cfg.routeQueue || [],
        justExitedBuildingId: null,
        curbWaitTimer: 0,
        waitTimer: cfg.waitTimer ?? (Math.random() * 1.5),
        stuckTime: 0,
        barkText: "",
        barkTimer: 1 + Math.random() * 5,
        barkType: "normal",
        passedOutDay: 0,
        hookupCount: 0,
        relStage: "casual", // casual | phase1_dating | phase2_cohab | phase3_engaged | ex
        exHighestPhase: 0,
        exReconnectCooldown: 0,
        hookedUp: false,
        rig
      };
      this.npcs.push(npc);
      return npc;
    };

    // 1. BARTENDERS in both bars + BARISTA in Bleeker Vinyl & Cafe!
    for (const inter of this.world.interactables) {
      if (inter.type === "bartender") {
        addNpc({
          name: inter.barId === "velvet" ? "Sasha (Bartender)" : "Seamus (Bartender)",
          gender: inter.barId === "velvet" ? "woman" : "man",
          role: `${inter.barName} Bartender`,
          barId: inter.barId,
          isBartender: true,
          pos: inter.bartenderPos.clone(),
          yaw: Math.PI / 2,
          drunk: 0.05
        });
      } else if (inter.type === "cafe_barista") {
        addNpc({
          name: "Milo (Barista)",
          gender: "man",
          role: `${inter.barName} Barista & Vinyl DJ`,
          barId: inter.barId,
          isBartender: true,
          pos: inter.bartenderPos.clone(),
          yaw: Math.PI / 2,
          drunk: 0.0
        });
      } else if (inter.type === "store_clerk") {
        const clerkNames = {
          bodega: ["Sal (Bodega Owner)", "man"],
          pizza: ["Tony (Pizza Chef)", "man"],
          tech: ["Kai (Tech Specialist)", "man"],
          boutique: ["Celine (Stylist)", "woman"],
          pharmacy: ["Priya (Pharmacist)", "woman"]
        };
        const [cName, cGender] = clerkNames[inter.storeTheme] || ["Midtown Clerk", "man"];
        addNpc({
          name: cName,
          gender: cGender,
          role: `${inter.barName} Clerk`,
          barId: inter.storeId,
          isBartender: true,
          pos: inter.bartenderPos.clone(),
          yaw: Math.PI / 2,
          drunk: 0.0
        });
      } else if (inter.type === "drug_dealer") {
        addNpc({
          name: inter.dealerName,
          gender: "man",
          role: "Alley Dealer",
          isDrugDealer: true,
          dealerId: inter.dealerId,
          alleyName: inter.alleyName,
          seed: inter.dealerSeed,
          topColor: inter.dealerId === "alley_nw" ? 0x1a1526 : 0x12211d,
          bottomColor: 0x12131a,
          shoeColor: 0x181a24,
          pos: inter.dealerPos.clone(),
          homePos: inter.dealerPos.clone(),
          yaw: inter.dealerPos.x < 0 ? 0.78 : -2.35,
          drunk: 0.1
        });
      }
    }

    // 2. BAR PATRONS in BOTH Bars (spawned ONLY on furniture-free walkable bar floor spots!)
    const velvet = this.world.buildings.find((b) => b.barId === "velvet");
    const omalleys = this.world.buildings.find((b) => b.barId === "omalleys");

    const spawnBarCrowd = (bar, count, baseDrunk) => {
      if (!bar) return;
      const spots = this._getIndoorWaypoints(bar);
      for (let i = 0; i < count; i++) {
        const gender = i % 2 === 0 ? "woman" : "man";
        const [ox, oz] = spots[i % spots.length];
        const px = bar.cx + ox + (Math.random() - 0.5) * 0.4;
        const pz = bar.cz + oz + (Math.random() - 0.5) * 0.4;
        const isRowdyDrunk = (i === 2 || i === 6);
        const startDrunk = isRowdyDrunk
          ? THREE.MathUtils.clamp(0.66 + Math.random() * 0.24, 0.62, 0.90)
          : THREE.MathUtils.clamp(baseDrunk * 0.25 + Math.random() * 0.16, 0.04, 0.26);
        const spectrumPresets = [10, 26, 44, 62, 78, 93, 35, 70];
        const chem = Math.max(0, Math.min(100, spectrumPresets[i % spectrumPresets.length] + Math.floor((Math.random() - 0.5) * 12)));
        const npc = addNpc({
          gender,
          role: `${bar.name} Regular`,
          homeBuilding: bar,
          barId: bar.barId,
          pos: new THREE.Vector3(px, bar.floor1Y, pz),
          drunk: startDrunk,
          chemistry: chem,
          isSuperficial: (i === 1 || i === 4) ? true : undefined, // guarantees 1 man & 1 woman superficial gift-lover in each bar!
          wantsThreesome: i === 3 || i === 4 ? true : undefined,
          upForThreesome: (i === 5 || i === 6 || i === 7) ? true : undefined
        });
        this._queueNextIndoorStep(npc, bar, 3);
      }
    };
    spawnBarCrowd(velvet, 10, 0.35);
    spawnBarCrowd(omalleys, 10, 0.52);

    // 3. STORE / LOBBY VISITORS (spawned on clean open aisles inside every non-bar building!)
    const otherBuildings = this.world.buildings.filter((b) => b.kind !== "bar");
    otherBuildings.forEach((b, i) => {
      const gender = i % 2 === 0 ? "man" : "woman";
      const spots = this._getIndoorWaypoints(b);
      const [ox, oz] = spots[i % spots.length];
      const npc = addNpc({
        gender,
        role: b.kind === "store" ? `${b.name} Shopper` : `${b.name} Resident`,
        homeBuilding: b,
        pos: new THREE.Vector3(b.cx + ox, b.floor1Y, b.cz + oz),
        drunk: i % 4 === 0 ? 0.55 : 0.08
      });
      this._queueNextIndoorStep(npc, b, 3);
    });

    // 4. BUSTLING TWO-WAY MANHATTAN FOOT TRAFFIC across ALL 4 City Blocks!
    // Spawn 56 pedestrians directly onto the 16 sidewalk promenades in flowing two-way right-hand lanes!
    const totalPeds = 56;
    for (let pedIdx = 0; pedIdx < totalPeds; pedIdx++) {
      const edge = SPAWN_PROMENADES[pedIdx % SPAWN_PROMENADES.length];
      const reverse = (Math.floor(pedIdx / SPAWN_PROMENADES.length) % 2) === 1;
      const fromId = reverse ? edge.b : edge.a;
      const toId = reverse ? edge.a : edge.b;
      const t = 0.14 + ((pedIdx * 0.29) % 0.72);
      const laneOff = 0.42 + (pedIdx % 4) * 0.16;

      const startPos = this._getEdgeLanePoint(fromId, toId, t, laneOff, edge.narrow);
      const endPos = this._getEdgeLanePoint(fromId, toId, 1.0, laneOff, edge.narrow);
      const yaw = Math.atan2(endPos.x - startPos.x, endPos.z - startPos.z);

      const gender = pedIdx % 2 === 0 ? "woman" : "man";
      const isHeckler = (pedIdx % 5 === 1);
      const isStreetHostile = !isHeckler && ((pedIdx % 8 === 3) || (gender === "woman" && pedIdx % 16 === 2));
      const isDrunkWalker = !isHeckler && !isStreetHostile && (pedIdx % 4 === 0);

      const npc = addNpc({
        gender,
        isHeckler,
        isStreetHostile,
        role: isStreetHostile ? "Midtown Brawler" : isHeckler ? "NYC Hothead" : isDrunkWalker ? "Tipsy Night Owl" : "Manhattan Pedestrian",
        pos: startPos,
        yaw,
        drunk: isDrunkWalker ? (0.60 + Math.random() * 0.34) : (isHeckler || isStreetHostile) ? (0.15 + Math.random() * 0.25) : (Math.random() * 0.14),
        chemistry: (isHeckler || isStreetHostile) ? Math.floor(Math.random() * 16) : undefined,
        navNode: toId,
        prevNavNode: fromId,
        waitTimer: 0,
        routeQueue: [{ x: endPos.x, y: 0.22, z: endPos.z, kind: "sidewalk", fromId, toId }]
      });
      npc.laneOffset = laneOff;
    }
  }

  // Over-served partner passes out flat on the floor until the next day!
  passOutNpc(npc, dayNum) {
    npc.action = "passed_out";
    npc.actionTime = 0;
    npc.actionDur = 999999;
    npc.passedOutDay = dayNum;
    npc.mood = "passed_out";
    npc.drunk = 1.0;
    npc.speed = 0;
    npc.vel.set(0, 0, 0);
    npc.routeQueue = [];
    npc.barkText = "Whoa... room's... spinning... *THUD* 💤";
    npc.barkType = "drunk";
    npc.barkTimer = 5.5;
  }

  // Wake any passed-out NPCs once the next day arrives!
  wakePassedOutNpcs(newDay) {
    const woken = [];
    for (const npc of this.npcs) {
      if (npc.action === "passed_out" && newDay > (npc.passedOutDay || 0)) {
        npc.action = "get_up";
        npc.actionTime = 0;
        npc.actionDur = npc.relStage === "married" ? 1.45 : 1.85;
        npc.drunk = 0.18;
        npc.drinksBought = 0;
        npc.drinkLimit = 3 + Math.floor(Math.random() * 3);
        npc.passedOutDay = 0;
        npc.followStuckTime = 0;
        if (npc.relStage === "married") {
          npc.mood = "spouse_follow";
          npc.spouseSeekingPlayer = true;
          npc.barkText = "Ughh... my head!! Where's my spouse?! Running to find you, babe!! 💍🏃";
          npc.barkType = "flirt";
          npc.barkTimer = 6.5;
        } else if (npc.relStage === "phase2_cohab" || npc.relStage === "phase3_engaged") {
          npc.mood = "cohab_partner";
          npc.barkText = "Ughh... my head... heading back to our loft!";
          npc.barkType = "drunk";
          npc.barkTimer = 6.0;
        } else {
          npc.mood = "chill";
          npc.barkText = "Ughh... my head... did I pass out on the bar floor?!";
          npc.barkType = "drunk";
          npc.barkTimer = 6.0;
        }
        woken.push(npc);
      }
    }
    return woken;
  }

  // Launch an NPC across the Manhattan cityscape with exaggerated hit power!
  launchNpc(npc, dirX, dirZ, horizPower, upPower, sfx, isHostileAfter = true, launchedByPlayer = true) {
    npc.action = "ragdoll";
    npc.actionTime = 0;
    npc.actionDur = 4.0;
    npc.grounded = false;
    npc.routeQueue = [];
    // Lift cleanly above road/curb surface on frame 0 so upward arc is never clipped at high FPS!
    npc.pos.y = Math.max(npc.pos.y, 0.36);
    npc.vel.set(dirX * horizPower, upPower, dirZ * horizPower);
    npc.ragdollSpin.set(0, 0, 0);
    npc.ragdollSpinVel.set(
      (Math.random() - 0.5) * 16 + 8,
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 16
    );
    npc.launchOrigin = launchedByPlayer ? npc.pos.clone() : null;
    npc.launchReported = !launchedByPlayer;
    if (isHostileAfter && !npc.isBartender) {
      npc.mood = "hostile";
      npc.vibe = Math.max(0, npc.vibe - 30);
    }
    npc.barkText = ["WHOAAAA!!", "MY SHOES!!", "OH COME ON!!", "I CAN SEE JERSEY!!", "HEY!!"][Math.floor(Math.random() * 5)];
    npc.barkType = "angry";
    npc.barkTimer = 2.6;
    if (sfx && launchedByPlayer) sfx.playPunchHit(horizPower > 24);
  }

  // Helper: point cleanly outside or inside a building's swinging/sliding street door
  _getDoorPoint(b, inside = false) {
    const dist = inside ? -2.0 : 2.1;
    const p = b.doorPos.clone();
    if (b.doorSide === "south") p.z += dist;
    else if (b.doorSide === "north") p.z -= dist;
    else if (b.doorSide === "east") p.x += dist;
    else if (b.doorSide === "west") p.x -= dist;
    return p;
  }

  // Helper: route inside a building between 1F <-> 2F Apartment <-> Rooftop via exact non-oscillating switchback stairwell waypoints!
  _routeStairs(npc, b, fromFloor, wantUp) {
    const f1Approach = new THREE.Vector3(b.cx + 3.6, b.floor1Y, b.cz + 1.4);
    const f1Entry = new THREE.Vector3(b.cx + 6.3, b.floor1Y, b.cz - 0.6);
    const land2F = new THREE.Vector3(b.cx + 6.3, b.floor2Y, b.cz - 9.5);
    const aptClear2F = new THREE.Vector3(b.cx + 3.4, b.floor2Y, b.cz - 9.2);
    const f2Start = new THREE.Vector3(b.cx + 9.0, b.floor2Y, b.cz - 9.5);
    const roofExit = new THREE.Vector3(b.cx + 9.0, b.roofY, b.cz - 0.5);
    const roofClear = new THREE.Vector3(b.cx + 4.2, b.roofY, b.cz - 0.5);

    const inFlight1X = npc.pos.x >= b.cx + 5.05 && npc.pos.x <= b.cx + 7.55;
    const inFlight2X = npc.pos.x >= b.cx + 7.75;

    if (wantUp) {
      // Phase A: 1F ground floor or climbing Flight 1 -> 2F Landing
      if (npc.pos.y < b.floor2Y - 0.55) {
        if (inFlight1X && npc.pos.z <= b.cz - 0.1) return land2F;
        // If west of the stairwell and north of its south opening, walk around the south edge cleanly!
        if (npc.pos.x < b.cx + 4.8 && npc.pos.z < b.cz - 0.8) {
          // West-door buildings have a counter on the west side; route via open center-south floor first!
          if (npc.pos.x < b.cx - 4.5 && b.doorSide === "west") {
            return new THREE.Vector3(b.cx - 4.4, b.floor1Y, b.cz + 4.4);
          }
          return f1Approach;
        }
        return f1Entry;
      }
      // Phase B: 2F Apartment, 2F Landing, or climbing Flight 2 -> Rooftop!
      // Center on Flight 2 (x >= cx + 8.15 on landing, or x >= cx + 7.75 once already on Flight 2) and climb straight south!
      if ((npc.pos.z > b.cz - 8.55 && inFlight2X) || npc.pos.x >= b.cx + 8.15) return roofExit;
      // If inside 2F Apartment south of landing corridor, go north to aptClear2F first (avoids stairwell cutout)
      if (npc.pos.x < b.cx + 4.9 && npc.pos.z > b.cz - 8.4) return aptClear2F;
      return f2Start;
    }

    // Going DOWN (Roof -> 2F -> 1F)
    if (npc.pos.y >= b.roofY - 0.55) {
      if (inFlight2X && npc.pos.z <= b.cz - 0.2) return f2Start;
      // Avoid bumping the stairwell hood from the west/north side on the roof
      if (npc.pos.x < b.cx + 7.6 && npc.pos.z < b.cz - 1.2) return roofClear;
      return roofExit;
    }
    // Mid-way down Flight 2 -> continue straight north to 2F Landing (f2Start)
    if (inFlight2X && npc.pos.z > b.cz - 8.65) {
      return f2Start;
    }
    // On 2F Landing or 2F Apartment heading down to 1F
    if (inFlight1X) return f1Entry;
    if (npc.pos.x < b.cx + 4.9 && npc.pos.z > b.cz - 8.4) return aptClear2F;
    return land2F;
  }

  // Clean rooftop obstacle router (routes around SW skyscraper spire & NE stairwell hood/cutout!)
  _routeOnRoof(fromPos, b, goalPos) {
    const spireMinX = b.cx - 10.4;
    const spireMaxX = b.cx - 0.6;
    const spireMinZ = b.cz + 0.6;
    const spireMaxZ = b.cz + 10.4;

    const stairMinX = b.cx + 4.7;
    const stairMaxX = b.cx + 10.7;
    const stairMinZ = b.cz - 10.7;
    const stairMaxZ = b.cz - 1.5;

    const blockedByRoof = (ax, az, bx, bz) =>
      segmentIntersectsRect(ax, az, bx, bz, spireMinX, spireMaxX, spireMinZ, spireMaxZ)
      || segmentIntersectsRect(ax, az, bx, bz, stairMinX, stairMaxX, stairMinZ, stairMaxZ);

    if (!blockedByRoof(fromPos.x, fromPos.z, goalPos.x, goalPos.z)) {
      return goalPos;
    }

    // Clean unobstructed open roof deck hubs
    const hubs = [
      new THREE.Vector3(b.cx + 0.6, b.roofY, b.cz - 0.5),  // Central open deck
      new THREE.Vector3(b.cx + 3.6, b.roofY, b.cz - 0.5),  // Just west of stair exit
      new THREE.Vector3(b.cx + 0.8, b.roofY, b.cz + 7.6),  // SE open deck
      new THREE.Vector3(b.cx - 7.6, b.roofY, b.cz - 0.8),  // NW open deck
      new THREE.Vector3(b.cx + 0.5, b.roofY, b.cz - 7.6)   // North open deck
    ];

    let bestHub = null;
    let bestScore = Infinity;
    for (const h of hubs) {
      const d1 = Math.hypot(h.x - fromPos.x, h.z - fromPos.z);
      if (d1 < 0.9) continue;
      if (blockedByRoof(fromPos.x, fromPos.z, h.x, h.z)) continue;
      const d2 = Math.hypot(goalPos.x - h.x, goalPos.z - h.z);
      const clearSecond = !blockedByRoof(h.x, h.z, goalPos.x, goalPos.z);
      const score = d1 + d2 + (clearSecond ? 0 : 12);
      if (score < bestScore) {
        bestScore = score;
        bestHub = h;
      }
    }
    return bestHub || hubs[0];
  }

  // Exact parapet-free, spire-free, stairwell-free open roof drop edge facing `targetPos`!
  _getRoofDropEdge(b, targetPos) {
    const dx = targetPos.x - b.cx;
    const dz = targetPos.z - b.cz;
    let launchX, launchZ, dirX, dirZ;
    if (Math.abs(dx) >= Math.abs(dz)) {
      if (dx >= 0) {
        // East open gap (south of stairwell hood, north of SE parapet)
        launchX = b.maxX - 0.55;
        launchZ = THREE.MathUtils.clamp(targetPos.z, b.cz - 0.8, b.cz + 5.4);
        dirX = 1; dirZ = 0;
      } else {
        // West open gap (south of NW parapet, north of SW spire)
        launchX = b.minX + 0.55;
        launchZ = THREE.MathUtils.clamp(targetPos.z, b.cz - 5.4, b.cz + 0.1);
        dirX = -1; dirZ = 0;
      }
    } else {
      if (dz >= 0) {
        // South open gap (east of SW spire, west of SE parapet)
        launchX = THREE.MathUtils.clamp(targetPos.x, b.cx - 0.1, b.cx + 5.4);
        launchZ = b.maxZ - 0.55;
        dirX = 0; dirZ = 1;
      } else {
        // North open gap (east of NW parapet, west of NE stairwell hood)
        launchX = THREE.MathUtils.clamp(targetPos.x, b.cx - 5.4, b.cx + 3.8);
        launchZ = b.minZ + 0.55;
        dirX = 0; dirZ = -1;
      }
    }
    return {
      launch: new THREE.Vector3(launchX, b.roofY, launchZ),
      dirX,
      dirZ
    };
  }

  // Compute exact open-corridor launch & landing points for jumping from roof `nb` to neighboring roof `pb`!
  _getRoofToRoofJumpPlan(nb, pb) {
    const dx = pb.cx - nb.cx;
    const dz = pb.cz - nb.cz;
    const centerDist = Math.hypot(dx, dz);
    if (centerDist > 36) return null; // Too far across a wide avenue — jump off & take stairs instead!

    let launchX, launchZ, landX, landZ;
    if (Math.abs(dx) >= Math.abs(dz)) {
      const sign = dx > 0 ? 1 : -1;
      launchX = sign > 0 ? nb.maxX - 0.55 : nb.minX + 0.55;
      landX = sign > 0 ? pb.minX + 2.2 : pb.maxX - 2.2;
      // Shared open Z corridor clear of both buildings' parapets, spires & stairwells!
      const zMin = Math.max(sign > 0 ? nb.cz - 0.8 : nb.cz - 5.4, sign > 0 ? pb.cz - 5.4 : pb.cz - 0.8);
      const zMax = Math.min(sign > 0 ? nb.cz + 5.4 : nb.cz + 0.1, sign > 0 ? pb.cz + 0.1 : pb.cz + 5.4);
      const sharedZ = zMin <= zMax ? (zMin + zMax) * 0.5 : (nb.cz + pb.cz) * 0.5;
      launchZ = sharedZ;
      landZ = sharedZ;
    } else {
      const sign = dz > 0 ? 1 : -1;
      launchZ = sign > 0 ? nb.maxZ - 0.55 : nb.minZ + 0.55;
      landZ = sign > 0 ? pb.minZ + 2.2 : pb.maxZ - 2.2;
      // Shared open X corridor clear of both buildings' parapets, spires & stairwells!
      const xMin = Math.max(sign > 0 ? nb.cx - 0.1 : nb.cx - 5.4, sign > 0 ? pb.cx - 5.4 : pb.cx - 0.1);
      const xMax = Math.min(sign > 0 ? nb.cx + 5.4 : nb.cx + 3.8, sign > 0 ? pb.cx + 3.8 : pb.cx + 5.4);
      const sharedX = xMin <= xMax ? (xMin + xMax) * 0.5 : (nb.cx + pb.cx) * 0.5;
      launchX = sharedX;
      landX = sharedX;
    }

    const launch = new THREE.Vector3(launchX, nb.roofY, launchZ);
    const land = new THREE.Vector3(landX, pb.roofY, landZ);
    const gapDist = Math.hypot(land.x - launch.x, land.z - launch.z);
    if (gapDist > 13.5) return null;
    return { launch, land, gapDist, targetBuilding: pb };
  }

  // Intelligent multi-building, doorway, alley-Dijkstra, rooftop-jump & switchback stairwell router for following NPCs!
  // Returns `{ target: Vector3, jumpAction?: { type: "roof_hop"|"roof_drop", ... }, onStairs?: boolean }`
  _computeSmartFollowPlan(npc, player, followSlotIdx) {
    const npcLoc = this.world.getLocationAt(npc.pos);
    const pLoc = this.world.getLocationAt(player.pos);
    const nb = npcLoc.building;
    const pb = pLoc.building;

    const sideSign = followSlotIdx === 0 ? -1 : 1;
    const backDist = 1.9 + followSlotIdx * 0.45;
    const sideDist = followSlotIdx === 0 ? 0.65 : 0.95;
    const fwdX = Math.sin(player.yaw);
    const fwdZ = Math.cos(player.yaw);
    const rightX = Math.cos(player.yaw);
    const rightZ = -Math.sin(player.yaw);
    const playerSlot = new THREE.Vector3(
      player.pos.x - fwdX * backDist + rightX * sideSign * sideDist,
      player.pos.y,
      player.pos.z - fwdZ * backDist + rightZ * sideSign * sideDist
    );

    // CASE 1: Same building!
    if (nb && pb && nb.id === pb.id) {
      if (npcLoc.floor === pLoc.floor) {
        if (npcLoc.floor === "roof") {
          // Clamp follow slot cleanly onto roof bounds & route around spire / stairwell hood!
          const clampedGoal = new THREE.Vector3(
            THREE.MathUtils.clamp(playerSlot.x, nb.minX + 1.0, nb.maxX - 1.0),
            nb.roofY,
            THREE.MathUtils.clamp(playerSlot.z, nb.minZ + 1.0, nb.maxZ - 1.0)
          );
          return { target: this._routeOnRoof(npc.pos, nb, clampedGoal) };
        }
        if (npcLoc.floor === "apartment" && npc.pos.x > nb.cx + 4.8 && player.pos.x < nb.cx + 4.5) {
          return { target: new THREE.Vector3(nb.cx + 3.4, nb.floor2Y, nb.cz - 9.0), onStairs: true };
        }
        return { target: playerSlot };
      }
      const floorRank = { ground: 0, apartment: 1, roof: 2 };
      const wantUp = (floorRank[pLoc.floor] ?? 0) > (floorRank[npcLoc.floor] ?? 0);
      return { target: this._routeStairs(npc, nb, npcLoc.floor, wantUp), onStairs: true };
    }

    // CASE 2: NPC is on a ROOF (`nb`), and player is on ANOTHER ROOF (`pb`) OR jumped down to the street/ground!
    if (nb && npcLoc.floor === "roof") {
      // 2a. Player jumped to ANOTHER building's roof -> try to JUMP across if neighboring!
      if (pb && pLoc.floor === "roof" && pb.id !== nb.id) {
        const plan = this._getRoofToRoofJumpPlan(nb, pb);
        if (plan) {
          const routedLaunch = this._routeOnRoof(npc.pos, nb, plan.launch);
          const distLaunch = Math.hypot(plan.launch.x - npc.pos.x, plan.launch.z - npc.pos.z);
          if (distLaunch < 1.35) {
            return {
              target: plan.land,
              jumpAction: { type: "roof_hop", plan }
            };
          }
          return { target: routedLaunch };
        }
      }

      // 2b. Player jumped off the roof (to street/sidewalk/alley, or onto a far building's roof across an avenue) ->
      //     JUMP OFF THIS ROOF toward the player and continue following (or run into pb's front door & up the stairs!)
      const dropGoal = (pb && pb.id !== nb.id) ? this._getDoorPoint(pb, false) : player.pos;
      const dropEdge = this._getRoofDropEdge(nb, dropGoal);
      const routedEdge = this._routeOnRoof(npc.pos, nb, dropEdge.launch);
      const distEdge = Math.hypot(dropEdge.launch.x - npc.pos.x, dropEdge.launch.z - npc.pos.z);
      if (distEdge < 1.25) {
        return {
          target: new THREE.Vector3(dropEdge.launch.x + dropEdge.dirX * 3.2, 0.22, dropEdge.launch.z + dropEdge.dirZ * 3.2),
          jumpAction: { type: "roof_drop", dirX: dropEdge.dirX, dirZ: dropEdge.dirZ }
        };
      }
      return { target: routedEdge };
    }

    // CASE 3: NPC is inside building `nb` (1F or 2F), and player left it (or is on another building's roof!)
    if (nb && (!pb || pb.id !== nb.id)) {
      if (npcLoc.floor !== "ground") {
        return { target: this._routeStairs(npc, nb, npcLoc.floor, false), onStairs: true };
      }
      const outDoor = this._getDoorPoint(nb, false);
      const inDoor = this._getDoorPoint(nb, true);
      // West-door buildings have a counter right in front of the door — route around it cleanly!
      if (nb.doorSide === "west" && npc.pos.x > nb.cx - 4.8 && npc.pos.z < nb.cz + 3.2) {
        return { target: new THREE.Vector3(nb.cx - 4.4, nb.floor1Y, nb.cz + 4.4) };
      }
      if (Math.hypot(npc.pos.x - inDoor.x, npc.pos.z - inDoor.z) > 2.0 && Math.hypot(npc.pos.x - nb.doorPos.x, npc.pos.z - nb.doorPos.z) > 2.2) {
        return { target: inDoor };
      }
      return { target: outDoor };
    }

    // CASE 4: NPC is outside (street/sidewalk/alley), player is inside or on the roof of building `pb`!
    if (!nb && pb) {
      const outDoor = this._getDoorPoint(pb, false);
      const inDoor = this._getDoorPoint(pb, true);
      if (Math.hypot(npc.pos.x - pb.doorPos.x, npc.pos.z - pb.doorPos.z) > 2.6) {
        if (this._segmentHitsAnyBuilding(npc.pos.x, npc.pos.z, outDoor.x, outDoor.z, 0.35)) {
          return { target: this._pickBestCornerToward(npc.pos, outDoor) };
        }
        return { target: outDoor };
      }
      return { target: inDoor };
    }

    // CASE 5: Both outside — shortest wall-free Manhattan path (handles alleys & corners cleanly!)
    if (this._segmentHitsAnyBuilding(npc.pos.x, npc.pos.z, playerSlot.x, playerSlot.z, 0.35)) {
      return { target: this._pickBestCornerToward(npc.pos, playerSlot) };
    }
    return { target: playerSlot };
  }

  _computeSmartFollowTarget(npc, player, followSlotIdx) {
    return this._computeSmartFollowPlan(npc, player, followSlotIdx).target;
  }

  // Exact shortest-path Dijkstra over all 38 sidewalk corners + cross-alleys + alley mouths!
  _pickBestCornerToward(fromPos, goalPos) {
    const N = FOLLOW_NAV_NODES.length;
    const dist = new Float32Array(N).fill(Infinity);
    const parent = new Int16Array(N).fill(-1);
    const visited = new Uint8Array(N);

    // Seed all nav nodes directly visible from `fromPos`
    for (let i = 0; i < N; i++) {
      const n = FOLLOW_NAV_NODES[i];
      const d = Math.hypot(n.x - fromPos.x, n.z - fromPos.z);
      if (d < 0.7) {
        dist[i] = d;
        continue;
      }
      if (!this._segmentHitsAnyBuilding(fromPos.x, fromPos.z, n.x, n.z, 0.28)) {
        dist[i] = d;
      }
    }

    let bestGoalNode = -1;
    let bestGoalTotal = Infinity;

    for (let iter = 0; iter < N; iter++) {
      let u = -1;
      let uDist = Infinity;
      for (let i = 0; i < N; i++) {
        if (!visited[i] && dist[i] < uDist) {
          uDist = dist[i];
          u = i;
        }
      }
      if (u === -1 || uDist >= bestGoalTotal) break;
      visited[u] = 1;

      const nu = FOLLOW_NAV_NODES[u];
      const dGoal = Math.hypot(goalPos.x - nu.x, goalPos.z - nu.z);
      if (!this._segmentHitsAnyBuilding(nu.x, nu.z, goalPos.x, goalPos.z, 0.28)) {
        if (uDist + dGoal < bestGoalTotal) {
          bestGoalTotal = uDist + dGoal;
          bestGoalNode = u;
        }
      }

      const edges = this._followNavAdj[u];
      for (let e = 0; e < edges.length; e++) {
        const v = edges[e].to;
        if (visited[v]) continue;
        const nd = uDist + edges[e].dist;
        if (nd < dist[v]) {
          dist[v] = nd;
          parent[v] = u;
        }
      }
    }

    if (bestGoalNode !== -1) {
      // Walk back to the first step along the optimal path (skipping nodes we're already standing on!)
      let step = bestGoalNode;
      while (parent[step] !== -1) {
        const pIdx = parent[step];
        const pn = FOLLOW_NAV_NODES[pIdx];
        if (Math.hypot(pn.x - fromPos.x, pn.z - fromPos.z) < 1.2) break;
        step = pIdx;
      }
      const chosen = FOLLOW_NAV_NODES[step];
      return new THREE.Vector3(chosen.x, 0.22, chosen.z);
    }

    // Fallback: closest visible nav node toward goal
    let best = null;
    let bestScore = Infinity;
    for (const n of FOLLOW_NAV_NODES) {
      const dFrom = Math.hypot(n.x - fromPos.x, n.z - fromPos.z);
      if (dFrom < 1.2) continue;
      if (this._segmentHitsAnyBuilding(fromPos.x, fromPos.z, n.x, n.z, 0.22)) continue;
      const dGoal = Math.hypot(n.x - goalPos.x, n.z - goalPos.z);
      const score = dFrom * 0.7 + dGoal;
      if (score < bestScore) {
        bestScore = score;
        best = n;
      }
    }
    return best ? new THREE.Vector3(best.x, 0.22, best.z) : goalPos;
  }

  // Start an NPC leading the player to a specific store & item they want!
  startLeadingToStore(npc, gift) {
    const store = this.world.buildings.find((b) => b.storeTheme === gift.storeTheme || b.id === gift.buildingId);
    if (!store) return false;
    npc.mood = "leading_to_store";
    npc.targetStore = store;
    npc.targetGift = gift;
    npc.storeLeadArrived = false;
    npc.storeAskTriggered = false;
    npc.leadStuckTime = 0;
    npc.routeQueue = [];
    npc.barkText = `Follow me to ${gift.storeName}! Wait til you see this ${gift.icon} ${gift.name}! 🛍️`;
    npc.barkType = "flirt";
    npc.barkTimer = 5.5;
    return true;
  }

  // Clean multi-building / doorway / corner-rounding router for an NPC leading the player to a store item!
  _computeLeadToStoreTarget(npc, store) {
    const npcLoc = this.world.getLocationAt(npc.pos);
    const nb = npcLoc.building;
    // Open spot right in front of the store's counter / item display (clear of furniture in all 5 stores!)
    const itemSpot = new THREE.Vector3(store.cx - 2.4, store.floor1Y, store.cz + 0.6);

    // Already inside the target store -> walk straight to the item display spot!
    if (nb && nb.id === store.id) {
      if (npcLoc.floor !== "ground") {
        return this._routeStairs(npc, nb, npcLoc.floor, false);
      }
      return itemSpot;
    }

    // Inside some OTHER building -> exit through its street door first!
    if (nb && nb.id !== store.id) {
      if (npcLoc.floor !== "ground") {
        return this._routeStairs(npc, nb, npcLoc.floor, false);
      }
      const outDoor = this._getDoorPoint(nb, false);
      const inDoor = this._getDoorPoint(nb, true);
      if (Math.hypot(npc.pos.x - inDoor.x, npc.pos.z - inDoor.z) > 2.0 && Math.hypot(npc.pos.x - nb.doorPos.x, npc.pos.z - nb.doorPos.z) > 2.2) {
        return inDoor;
      }
      return outDoor;
    }

    // Outside on Manhattan streets -> navigate cleanly around corners to the store's front door!
    const outDoor = this._getDoorPoint(store, false);
    const inDoor = this._getDoorPoint(store, true);
    if (Math.hypot(npc.pos.x - store.doorPos.x, npc.pos.z - store.doorPos.z) > 2.6) {
      if (this._segmentHitsAnyBuilding(npc.pos.x, npc.pos.z, outDoor.x, outDoor.z, 0.35)) {
        return this._pickBestCornerToward(npc.pos, outDoor);
      }
      return outDoor;
    }
    return inDoor;
  }

  // NYC Bar Crowd Keeper: guarantees The Velvet Tap & O'Malley's Dive NEVER become empty!
  _maintainBarCrowds(dt, player, activeDialogueNpc) {
    this._barCrowdCheckTimer = (this._barCrowdCheckTimer || 0) - dt;
    if (this._barCrowdCheckTimer > 0) return;
    this._barCrowdCheckTimer = 3.5;

    const bars = this.world.buildings.filter((b) => b.kind === "bar");
    const minCrowd = 7;

    for (const bar of bars) {
      let insideCount = 0;
      for (const n of this.npcs) {
        if (n.isBartender || n.action === "passed_out") continue;
        const loc = this.world.getLocationAt(n.pos);
        if (loc.building && loc.building.id === bar.id && loc.floor === "ground") {
          insideCount++;
        }
      }
      if (insideCount >= minCrowd) continue;

      let needed = minCrowd - insideCount;
      const inDoor = this._getDoorPoint(bar, true);
      const outDoor = this._getDoorPoint(bar, false);
      const foyer = this._getInteriorFoyerPoints(bar);

      // 1. First bring back this bar's own idle regulars who ended up outside (e.g. punched out or wandered away)
      const candidates = this.npcs.filter((n) =>
        !n.isBartender &&
        n !== activeDialogueNpc &&
        n.action === "none" &&
        n.mood === "chill" &&
        n.relStage === "casual" &&
        n.homeBuilding &&
        n.homeBuilding.id === bar.id
      );

      // 2. If still short (e.g., regulars passed out or dating player), recruit offscreen idle street pedestrians!
      if (candidates.length < needed) {
        for (const n of this.npcs) {
          if (candidates.length >= needed + 2) break;
          if (n.isBartender || n === activeDialogueNpc || n.action !== "none" || n.mood !== "chill" || n.relStage !== "casual") continue;
          if (n.homeBuilding && n.homeBuilding.kind === "bar") continue;
          const distP = Math.hypot(player.pos.x - n.pos.x, player.pos.z - n.pos.z);
          if (distP > 24) candidates.push(n);
        }
      }

      for (const npc of candidates) {
        if (needed <= 0) break;
        const loc = this.world.getLocationAt(npc.pos);
        if (loc.building && loc.building.id === bar.id && loc.floor === "ground") continue;

        const distP = Math.hypot(player.pos.x - npc.pos.x, player.pos.z - npc.pos.z);
        const distDoor = Math.hypot(npc.pos.x - outDoor.x, npc.pos.z - outDoor.z);
        const spot = this._pickCleanInteriorSpot(bar);

        if (distDoor < 14 && !loc.building) {
          // Nearby outside -> visibly walk right through the front door into the bar!
          npc.routeQueue = [
            { x: outDoor.x, y: 0.22, z: outDoor.z, kind: "door_out", building: bar },
            { x: inDoor.x, y: bar.floor1Y, z: inDoor.z, kind: "door_in", building: bar },
            ...foyer.map((fp) => ({ x: fp.x, y: bar.floor1Y, z: fp.z, kind: "indoor_pass", building: bar })),
            { x: spot.x, y: bar.floor1Y, z: spot.z, kind: "indoor_hangout", building: bar, visitsLeft: 4 }
          ];
          needed--;
        } else if (distP > 18) {
          // Far away offscreen -> arrive cleanly right at the bar's entrance & walk in!
          const spawnPt = Math.hypot(player.pos.x - outDoor.x, player.pos.z - outDoor.z) > 6 ? outDoor : inDoor;
          npc.pos.set(spawnPt.x, spawnPt === outDoor ? 0.22 : bar.floor1Y, spawnPt.z);
          npc.vel.set(0, 0, 0);
          npc.grounded = true;
          npc.routeQueue = [
            { x: inDoor.x, y: bar.floor1Y, z: inDoor.z, kind: "door_in", building: bar },
            ...foyer.map((fp) => ({ x: fp.x, y: bar.floor1Y, z: fp.z, kind: "indoor_pass", building: bar })),
            { x: spot.x, y: bar.floor1Y, z: spot.z, kind: "indoor_hangout", building: bar, visitsLeft: 4 }
          ];
          needed--;
        }
      }
    }
  }

  update(dt, player, activeDialogueNpc, sfx, onBigLaunchDistance, onNpcPunchPlayer, onHecklerConfront, onStreetAmbush, onFlirtApproach, trafficCars = null, onExReconnectApproach = null, onSpouseEvent = null, onNpcStoreAsk = null, extraCamPos = null) {
    let followSlotCounter = 0;
    this._maintainBarCrowds(dt, player, activeDialogueNpc);

    for (const npc of this.npcs) {
      if (npc.carImmunity > 0) npc.carImmunity -= dt;
      if (npc.attackCooldown > 0) npc.attackCooldown -= dt;
      if (npc.barkTimer > 0) npc.barkTimer -= dt;
      if (npc.exReconnectCooldown > 0) npc.exReconnectCooldown -= dt;
      if (npc.jumpCooldown > 0) npc.jumpCooldown -= dt;

      // Safety guard: recover any NPC that ever went out-of-bounds or NaN so nobody (especially spouses/dates!) can ever disappear!
      const isCompanion = npc.relStage === "married"
        || npc.mood === "bar_date" || npc.mood === "apt_date" || npc.mood === "threesome_recruit"
        || npc.mood === "waiting_threesome" || npc.mood === "leading_to_store" || npc.mood === "buddy_drinks"
        || npc.mood === "spouse_follow" || npc.mood === "defend_player";
      const badCoords = !Number.isFinite(npc.pos.x) || !Number.isFinite(npc.pos.y) || !Number.isFinite(npc.pos.z)
        || npc.pos.y < -1.5 || npc.pos.y > 46;
      const outOfMap = Math.abs(npc.pos.x) > 73.2 || Math.abs(npc.pos.z) > 73.2;

      if (badCoords || outOfMap) {
        if (!badCoords && outOfMap) {
          // Gently pull back inside the Manhattan curb right where they are (preserving spouse/flirt state!)
          npc.pos.x = THREE.MathUtils.clamp(npc.pos.x, -71.0, 71.0);
          npc.pos.z = THREE.MathUtils.clamp(npc.pos.z, -71.0, 71.0);
          npc.pos.y = Math.max(0.22, npc.pos.y);
          npc.vel.x *= -0.4;
          npc.vel.z *= -0.4;
        } else if (isCompanion) {
          // Recover active spouse / flirting partner safely near the player instead of warping them away!
          npc.pos.set(
            THREE.MathUtils.clamp(player.pos.x + 2.2, -70, 70),
            Math.max(0.22, player.pos.y),
            THREE.MathUtils.clamp(player.pos.z + 2.2, -70, 70)
          );
          npc.vel.set(0, 0, 0);
          npc.grounded = true;
          npc.action = "none";
        } else if (npc.homeBuilding && npc.homeBuilding.kind === "bar") {
          const spot = this._pickCleanInteriorSpot(npc.homeBuilding);
          npc.pos.set(spot.x, npc.homeBuilding.floor1Y, spot.z);
          npc.vel.set(0, 0, 0);
          npc.grounded = true;
          npc.action = "none";
          npc.routeQueue = [];
        } else {
          const fallback = NYC_NODES.NW_SE;
          npc.pos.set(fallback.x, 0.22, fallback.z);
          npc.vel.set(0, 0, 0);
          npc.grounded = true;
          npc.action = "none";
          npc.routeQueue = [];
        }
      }

      // Always keep visibility accurate across EVERY state (and also near live Loft TV camera!)
      const toPlayerX = player.pos.x - npc.pos.x;
      const toPlayerZ = player.pos.z - npc.pos.z;
      const distSq = toPlayerX * toPlayerX + toPlayerZ * toPlayerZ;
      const nearTvCam = !!(extraCamPos && ((extraCamPos.x - npc.pos.x) ** 2 + (extraCamPos.z - npc.pos.z) ** 2) < 40 * 40);
      const isVisible = distSq < 52 * 52 || nearTvCam;
      if (npc.rig.root.visible !== isVisible) npc.rig.root.visible = isVisible;

      // 1. AIRBORNE RAGDOLL FLIGHT PHYSICS
      if (npc.action === "ragdoll") {
        npc.actionTime += dt;
        npc.vel.y -= 23.0 * dt;
        npc.pos.addScaledVector(npc.vel, dt);
        npc.ragdollSpin.addScaledVector(npc.ragdollSpinVel, dt);

        const bounced = this.world.resolveRagdollBounce(npc.pos, npc.vel, 0.52);
        if (bounced) {
          npc.ragdollSpinVel.multiplyScalar(0.68);
          if (npc.launchOrigin && npc.vel.length() > 6 && npc.pos.distanceTo(player.pos) < 18 && sfx) {
            sfx.playBounce();
          }
        }

        const horizSpd = Math.hypot(npc.vel.x, npc.vel.z);
        if ((npc.actionTime > 0.45 && horizSpd < 1.1 && Math.abs(npc.vel.y) < 0.8) || npc.actionTime > 3.8) {
          if (!npc.launchReported && npc.launchOrigin) {
            const dist = Math.round(npc.pos.distanceTo(npc.launchOrigin));
            npc.launchReported = true;
            if (dist >= 8 && onBigLaunchDistance) onBigLaunchDistance(npc, dist);
          }
          npc.action = "get_up";
          npc.actionTime = 0;
          npc.actionDur = 1.65;
          npc.vel.set(0, 0, 0);
        }

        npc.rig.root.position.copy(npc.pos);
        npc.rig.root.rotation.y = npc.yaw;
        animateCharacterRig(npc.rig, dt, {
          speed: 0,
          drunk: npc.drunk,
          grounded: false,
          action: "ragdoll",
          actionTime: npc.actionTime,
          actionDur: npc.actionDur,
          ragdollSpin: npc.ragdollSpin
        });
        continue;
      }

      // 1b. LYING IN BED NEXT TO PLAYER FOR 20 SECONDS POST-HOOKUP!
      if (npc.action === "in_bed") {
        npc.actionTime += dt;
        npc.speed = 0;
        if (npc.barkTimer <= 0) {
          const pillowTalk = [
            "Whoa... best night in Manhattan ♥",
            "Give me a second to catch my breath... ♥",
            "Worth every yellow cab we dodged ♥",
            "Five more seconds... ♥"
          ];
          npc.barkText = pillowTalk[Math.floor(Math.random() * pillowTalk.length)];
          npc.barkType = "flirt";
          npc.barkTimer = 4.6;
        }
        if (npc.actionTime >= npc.actionDur) {
          if (npc.bedExitPos) npc.pos.copy(npc.bedExitPos);
          npc.action = "get_up";
          npc.actionTime = 0;
          npc.actionDur = 1.4;
          npc.mood = npc.relStage === "married" ? "spouse_follow" : "chill";
          npc.routeQueue = [];
          npc.barkText = npc.relStage === "married"
            ? "Okay I'm up, babe—ready to roll? 💍"
            : "That was unforgettable... see you back at the bar ♥";
          npc.barkType = "flirt";
          npc.barkTimer = 6.0;
        }
        npc.rig.root.position.copy(npc.pos);
        npc.rig.root.rotation.y = npc.yaw;
        animateCharacterRig(npc.rig, dt, {
          speed: 0, drunk: npc.drunk, grounded: true,
          action: "in_bed", actionTime: npc.actionTime, actionDur: npc.actionDur
        });
        continue;
      }

      // 1c. PASSED OUT ON THE FLOOR — COMPLETELY UNRESPONSIVE UNTIL THE NEXT DAY!
      if (npc.action === "passed_out") {
        npc.actionTime += dt;
        npc.speed = 0;
        npc.vel.set(0, 0, 0);
        const distSqP = (player.pos.x - npc.pos.x) ** 2 + (player.pos.z - npc.pos.z) ** 2;
        const vis = distSqP < 48 * 48;
        if (npc.rig.root.visible !== vis) npc.rig.root.visible = vis;
        if (vis && npc.barkTimer <= 0 && distSqP < 12 * 12) {
          const snores = [
            "💤 *Zzz...*",
            "💤 *snore... no more shots...*",
            "💤 *out cold til tomorrow...*",
            "💤 *mumble... water...*"
          ];
          npc.barkText = snores[Math.floor(Math.random() * snores.length)];
          npc.barkType = "drunk";
          npc.barkTimer = 4.8 + Math.random() * 2.5;
        }
        npc.rig.root.position.copy(npc.pos);
        npc.rig.root.rotation.y = npc.yaw;
        animateCharacterRig(npc.rig, dt, {
          speed: 0, drunk: 1.0, grounded: true,
          action: "passed_out", actionTime: npc.actionTime, actionDur: 1.0
        });
        continue;
      }

      // 2. DRUNK STUMBLE-FALL & SLOWLY GETTING BACK UP
      if (npc.action === "stumble_fall") {
        npc.actionTime += dt;
        npc.speed = 0;
        if (npc.actionTime >= npc.actionDur) {
          npc.action = "get_up";
          npc.actionTime = 0;
          npc.actionDur = 1.75;
        }
        npc.rig.root.position.copy(npc.pos);
        npc.rig.root.rotation.y = npc.yaw;
        animateCharacterRig(npc.rig, dt, {
          speed: 0, drunk: npc.drunk, grounded: true,
          action: "stumble_fall", actionTime: npc.actionTime, actionDur: npc.actionDur
        });
        continue;
      }

      if (npc.action === "get_up") {
        npc.actionTime += dt;
        npc.speed = 0;
        if (npc.actionTime >= npc.actionDur) {
          npc.action = "none";
          npc.actionTime = 0;
          npc.stumbleCooldown = 8 + Math.random() * 10;
          this._rejoinNetwork(npc);
        }
        npc.rig.root.position.copy(npc.pos);
        npc.rig.root.rotation.y = npc.yaw;
        animateCharacterRig(npc.rig, dt, {
          speed: 0, drunk: npc.drunk, grounded: true,
          action: "get_up", actionTime: npc.actionTime, actionDur: npc.actionDur
        });
        continue;
      }

      // 3. NPC PUNCH ANIMATION RECOVERY
      if (npc.action === "punch_left" || npc.action === "punch_right") {
        npc.actionTime += dt;
        if (npc.actionTime >= npc.actionDur) {
          npc.action = "none";
          npc.actionTime = 0;
        }
      }

      // Bartenders stay behind their bar & face patrons
      if (npc.isBartender) {
        const dx = player.pos.x - npc.pos.x;
        const dz = player.pos.z - npc.pos.z;
        if (Math.hypot(dx, dz) < 7) {
          npc.yaw = Math.atan2(dx, dz);
        }
        npc.rig.root.position.copy(npc.pos);
        npc.rig.root.rotation.y = npc.yaw;
        animateCharacterRig(npc.rig, dt, { speed: 0, drunk: 0, grounded: true, action: "none" });
        continue;
      }

      // Alley drug dealers lurk in their deep alley corner, watch the player & whisper shady offers!
      if (npc.isDrugDealer) {
        if (npc.homePos) {
          const hx = npc.homePos.x - npc.pos.x;
          const hz = npc.homePos.z - npc.pos.z;
          const hDist = Math.hypot(hx, hz);
          if (hDist > 0.35) {
            const step = Math.min(hDist, dt * 3.0);
            npc.pos.x += (hx / hDist) * step;
            npc.pos.z += (hz / hDist) * step;
            npc.pos.y = npc.homePos.y;
          }
        }
        const dx = player.pos.x - npc.pos.x;
        const dz = player.pos.z - npc.pos.z;
        const distP = Math.hypot(dx, dz);
        if (distP < 14) {
          npc.yaw = Math.atan2(dx, dz);
          if (npc.barkTimer <= 0 && distP < 13) {
            npc.barkText = DEALER_BARKS[Math.floor(Math.random() * DEALER_BARKS.length)];
            npc.barkType = "dealer";
            npc.barkTimer = 5.5 + Math.random() * 4.0;
          }
        }
        npc.rig.root.position.copy(npc.pos);
        npc.rig.root.rotation.y = npc.yaw;
        animateCharacterRig(npc.rig, dt, { speed: 0, drunk: 0.12, grounded: true, action: "none" });
        continue;
      }

      // Pause walking if currently talking to player
      if (activeDialogueNpc === npc) {
        const dx = player.pos.x - npc.pos.x;
        const dz = player.pos.z - npc.pos.z;
        npc.yaw = Math.atan2(dx, dz);
        npc.speed = 0;
        npc.rig.root.position.copy(npc.pos);
        npc.rig.root.rotation.y = npc.yaw;
        animateCharacterRig(npc.rig, dt, { speed: 0, drunk: npc.drunk, grounded: npc.grounded, action: "none" });
        continue;
      }

      // Distance-based animation culling (visibility already updated at top of loop!)
      const isFollowing = npc.mood === "bar_date" || npc.mood === "apt_date" || npc.mood === "threesome_recruit" || npc.mood === "buddy_drinks" || npc.mood === "spouse_follow";
      const isLeadingStore = npc.mood === "leading_to_store";
      const isSpouseRage = npc.mood === "spouse_attack_npc" || npc.mood === "spouse_beating_player";
      const isDefending = npc.mood === "defend_player";
      const isWaiting = npc.mood === "waiting_threesome" || npc.mood === "cohab_partner" || npc.mood === "meetup_waiting";
      const isApproachingFlirt = npc.mood === "approaching_flirt";

      if (!isVisible && !isFollowing && !isLeadingStore && !isWaiting && !isApproachingFlirt && !isSpouseRage && !isDefending) {
        continue;
      }

      const distPlayer = Math.sqrt(distSq);
      const isOppositeGender = npc.gender !== player.gender;

      // 4. BEHAVIOR STATES: Waiting | Approaching | Following | Hostile | NYC Foot Traffic Roaming
      let moveDirX = 0;
      let moveDirZ = 0;
      let targetSpeed = 0;

      if (npc.mood === "defend_player") {
        // FLIRT PARTNER / SPOUSE DEFENDING YOUR HONOR AGAINST AN ATTACKER!!
        const target = npc.defendTargetNpc;
        npc.defendTimer = (npc.defendTimer || 8.0) - dt;
        const targetGone = !target || target.action === "ragdoll" || target.action === "passed_out" || npc.defendTimer <= 0;
        if (targetGone) {
          npc.defendTargetNpc = null;
          npc.mood = npc.defendPrevMood || "bar_date";
          npc.defendPrevMood = null;
        } else {
          const tx = target.pos.x - npc.pos.x;
          const tz = target.pos.z - npc.pos.z;
          const tDist = Math.hypot(tx, tz) || 1;
          if (tDist > 1.85) {
            moveDirX = tx / tDist;
            moveDirZ = tz / tDist;
            targetSpeed = 7.2;
          } else {
            npc.yaw = Math.atan2(tx, tz);
            if (npc.action === "none") {
              npc.action = Math.random() > 0.5 ? "punch_right" : "punch_left";
              npc.actionTime = 0;
              npc.actionDur = 0.42;
              this.launchNpc(target, tx / tDist, tz / tDist, 25.0, 13.5, sfx, false, false);
              if (onSpouseEvent) onSpouseEvent("defended_player", npc, target);
              npc.defendTargetNpc = null;
              npc.mood = npc.defendPrevMood || "bar_date";
              npc.defendPrevMood = null;
              const winLines = npc.gender === "man"
                ? ["Nobody puts hands on you while I'm here ♥", "Handled that clown for you, gorgeous! 😤♥", "Mess with my date and fly across Midtown! 🥊"]
                : ["Nobody touches my man! You good, babe? ♥", "Mess with us and catch these hands!! 😤♥", "Handled that fool—let's keep moving ♥"];
              npc.barkText = winLines[Math.floor(Math.random() * winLines.length)];
              npc.barkType = "flirt";
              npc.barkTimer = 4.2;
            }
          }
        }
      } else if (npc.mood === "spouse_attack_npc") {
        // JEALOUS SPOUSE ATTACKING A FLIRTING NPC!!
        const target = npc.spouseTargetNpc;
        npc.spouseRageTimer = (npc.spouseRageTimer || 6.0) - dt;
        const targetGone = !target || target.action === "ragdoll" || target.action === "passed_out" || npc.spouseRageTimer <= 0;
        if (targetGone) {
          npc.spouseTargetNpc = null;
          if (npc.spouseAlsoBeatPlayer) {
            npc.spouseAlsoBeatPlayer = false;
            npc.mood = "spouse_beating_player";
            npc.spousePunchesLeft = Math.max(1, npc.spousePunchesLeft || 1);
            npc.spouseBeatTimer = 14.0;
            npc.attackCooldown = 0.9;
            npc.barkText = "NOW IT'S YOUR TURN, CHEATER!! 🥊";
            npc.barkType = "angry";
            npc.barkTimer = 3.5;
          } else {
            npc.mood = "spouse_follow";
            npc.barkText = "Nobody flirts with MY spouse in Midtown!! 💍😤";
            npc.barkType = "angry";
            npc.barkTimer = 4.0;
          }
        } else {
          const tx = target.pos.x - npc.pos.x;
          const tz = target.pos.z - npc.pos.z;
          const tDist = Math.hypot(tx, tz) || 1;
          if (tDist > 1.8) {
            moveDirX = tx / tDist;
            moveDirZ = tz / tDist;
            targetSpeed = 6.2;
          } else {
            npc.yaw = Math.atan2(tx, tz);
            if (npc.action === "none") {
              npc.action = "punch_right";
              npc.actionTime = 0;
              npc.actionDur = 0.42;
              this.launchNpc(target, tx / tDist, tz / tDist, 23, 12.5, sfx, false, false);
              if (onSpouseEvent) onSpouseEvent("hit_npc", npc, target);
              npc.spouseTargetNpc = null;
              if (npc.spouseAlsoBeatPlayer) {
                npc.spouseAlsoBeatPlayer = false;
                npc.mood = "spouse_beating_player";
                npc.spousePunchesLeft = Math.max(1, npc.spousePunchesLeft || 1);
                npc.spouseBeatTimer = 14.0;
                npc.attackCooldown = 1.1;
                npc.barkText = "AND NOW YOU'RE GETTING IT TOO!! 🥊";
                npc.barkType = "angry";
                npc.barkTimer = 3.5;
              } else {
                npc.mood = "spouse_follow";
              }
            }
          }
        }
      } else if (npc.mood === "spouse_beating_player") {
        // FURIOUS SPOUSE BEATING YOU UP FOR FLIRTING / CHEATING — THEN CALMS DOWN!
        npc.spouseBeatTimer = (npc.spouseBeatTimer ?? 14.0) - dt;
        if ((npc.spousePunchesLeft || 0) <= 0 || npc.spouseBeatTimer <= 0) {
          npc.mood = "spouse_follow";
          npc.spousePunchesLeft = 0;
          if (onSpouseEvent) onSpouseEvent("calmed_down", npc, null);
        } else if (distPlayer > 1.85) {
          moveDirX = toPlayerX / (distPlayer || 1);
          moveDirZ = toPlayerZ / (distPlayer || 1);
          targetSpeed = 5.6;
        } else {
          npc.yaw = Math.atan2(toPlayerX, toPlayerZ);
          if (npc.attackCooldown <= 0 && npc.action === "none") {
            npc.action = Math.random() > 0.5 ? "punch_left" : "punch_right";
            npc.actionTime = 0;
            npc.actionDur = 0.42;
            npc.attackCooldown = 2.6; // gives player time to land & get back up between angry punches!
            if (onNpcPunchPlayer) onNpcPunchPlayer(npc);
          }
        }
      } else if (isApproachingFlirt) {
        if (distPlayer > 12.5 || Math.abs(player.pos.y - npc.pos.y) > 2.2) {
          npc.mood = "chill";
          this._rejoinNetwork(npc);
        } else if (distPlayer > 2.3) {
          moveDirX = toPlayerX / distPlayer;
          moveDirZ = toPlayerZ / distPlayer;
          targetSpeed = 4.2;
        } else {
          npc.yaw = Math.atan2(toPlayerX, toPlayerZ);
          npc.mood = "chill";
          npc.approachedPlayer = true;
          this._rejoinNetwork(npc);
          if (onFlirtApproach) onFlirtApproach(npc, true);
        }
      } else if (isWaiting) {
        if (distPlayer < 12) npc.yaw = Math.atan2(toPlayerX, toPlayerZ);
        if (npc.mood === "waiting_threesome" && npc.barkTimer <= 0 && distPlayer < 15) {
          npc.barkText = ["Waiting right here for our 3rd! ♥♥", "Go find someone fun for us! ♥♥", "Bring back a 3rd and let's go upstairs! ♥♥"][Math.floor(Math.random() * 3)];
          npc.barkType = "flirt";
          npc.barkTimer = 5.2;
        }
      } else if (isLeadingStore) {
        // NPC LEADING PLAYER TO THE STORE & ITEM THEY WANT, THEN INSTIGATING "CAN I HAVE IT?"!
        const store = npc.targetStore;
        const gift = npc.targetGift;
        if (!store || !gift) {
          npc.mood = "chill";
        } else {
          const npcLoc = this.world.getLocationAt(npc.pos);
          const pLoc = this.world.getLocationAt(player.pos);
          const inTargetStore = npcLoc.building && npcLoc.building.id === store.id && npcLoc.floor === "ground";
          const playerInTargetStore = pLoc.building && pLoc.building.id === store.id && pLoc.floor === "ground";
          const itemSpot = new THREE.Vector3(store.cx - 2.4, store.floor1Y, store.cz + 0.6);
          const distItem = Math.hypot(itemSpot.x - npc.pos.x, itemSpot.z - npc.pos.z);

          if (inTargetStore && distItem < 2.2) {
            npc.storeLeadArrived = true;
            npc.yaw = Math.atan2(toPlayerX, toPlayerZ);
            if (playerInTargetStore && distPlayer < 4.8) {
              if (!npc.storeAskTriggered && onNpcStoreAsk) {
                if (onNpcStoreAsk(npc, gift)) {
                  npc.storeAskTriggered = true;
                }
              }
            } else if (npc.barkTimer <= 0) {
              npc.barkText = `Over here inside ${gift.storeName}!! Come look at this ${gift.icon} ${gift.name}! 🛍️`;
              npc.barkType = "flirt";
              npc.barkTimer = 4.2;
            }
          } else {
            // Wait & wave back if player falls too far behind on the walk over!
            const tooFarFromPlayer = !inTargetStore && distPlayer > 11.5;
            if (tooFarFromPlayer) {
              npc.yaw = Math.atan2(toPlayerX, toPlayerZ);
              if (npc.barkTimer <= 0) {
                npc.barkText = `Hey, keep up! ${gift.storeName} is right this way! 🛍️`;
                npc.barkType = "flirt";
                npc.barkTimer = 4.0;
              }
            } else {
              const goal = this._computeLeadToStoreTarget(npc, store);
              const gx = goal.x - npc.pos.x;
              const gz = goal.z - npc.pos.z;
              const gDist = Math.hypot(gx, gz);
              if (gDist > 0.3) {
                moveDirX = gx / gDist;
                moveDirZ = gz / gDist;
                if ((npc.leadStuckTime || 0) > 0.35) {
                  const steerSign = npc.steerDir || 1;
                  const ang = steerSign * 0.95;
                  const c = Math.cos(ang);
                  const s = Math.sin(ang);
                  const sx = moveDirX * c - moveDirZ * s;
                  const sz = moveDirX * s + moveDirZ * c;
                  moveDirX = sx;
                  moveDirZ = sz;
                }
                const onRoad = Math.abs(npc.pos.x) < 7.5 || Math.abs(npc.pos.z) < 7.5;
                targetSpeed = onRoad ? 5.6 : 4.5;
              }
              // Clean doorway/corner nudge if ever wedged on a wall corner while leading
              if ((npc.leadStuckTime || 0) > 2.2) {
                npc.pos.set(goal.x, goal.y + 0.05, goal.z);
                npc.vel.set(0, 0, 0);
                npc.leadStuckTime = 0;
                npc.steerDir = -(npc.steerDir || 1);
                this.world.resolveActorCollision(npc.pos, npc.vel, 0.38, 1.72);
              }
              if (npc.barkTimer <= 0) {
                npc.barkText = [
                  `Come on, ${gift.storeName} is right over here! 🛍️`,
                  `Wait til you see this ${gift.icon} ${gift.name} ♥`,
                  `Follow me—almost at ${gift.storeName}! 🛍️`
                ][Math.floor(Math.random() * 3)];
                npc.barkType = "flirt";
                npc.barkTimer = 5.0;
              }
            }
          }
        }
      } else if (isFollowing) {
        const slotIdx = followSlotCounter++;
        const followPlan = this._computeSmartFollowPlan(npc, player, slotIdx);
        const followTarget = followPlan.target;
        const fx = followTarget.x - npc.pos.x;
        const fz = followTarget.z - npc.pos.z;
        const fDist = Math.hypot(fx, fz);
        const dy = Math.abs(player.pos.y - npc.pos.y);

        // Execute dramatic rooftop jump across buildings OR leap off a roof after the player!
        if (followPlan.jumpAction && npc.grounded && (npc.jumpCooldown || 0) <= 0) {
          const ja = followPlan.jumpAction;
          if (ja.type === "roof_hop") {
            const { land, gapDist, targetBuilding } = ja.plan;
            const jdx = land.x - npc.pos.x;
            const jdz = land.z - npc.pos.z;
            const jLen = Math.hypot(jdx, jdz) || 1;
            const dh = land.y - npc.pos.y;
            const canLikelyMake = gapDist <= 9.2 && dh <= 1.8;
            const nailedAttempt = canLikelyMake && Math.random() < 0.70;
            // Compute realistic parabolic jump arc (either nails the landing OR falls short into the alley/street!)
            const vy = nailedAttempt
              ? Math.max(10.8, Math.sqrt(2 * 24.0 * Math.max(1.9, dh + 2.0)))
              : Math.max(8.4, 9.2 - Math.random() * 1.4);
            const disc = Math.max(0.25, vy * vy - 2 * 24.0 * dh);
            const flightT = (vy + Math.sqrt(disc)) / 24.0;
            const hSpeed = nailedAttempt
              ? Math.min(11.2, (jLen / Math.max(0.45, flightT)) * 1.07)
              : Math.min(5.6, (jLen / Math.max(0.55, flightT)) * 0.56);

            npc.vel.x = (jdx / jLen) * hSpeed;
            npc.vel.z = (jdz / jLen) * hSpeed;
            npc.vel.y = vy;
            npc.pos.y += 0.12;
            npc.grounded = false;
            npc.airFollowJump = true;
            npc.airJumpTime = 0;
            npc.roofJumpTargetBuilding = targetBuilding;
            npc.jumpCooldown = 1.6;
            npc.yaw = Math.atan2(jdx, jdz);
            npc.barkText = ["HOLD MY DRINK—JUMPING OVER!! 🏃", "WATCH THIS ROOFTOP LEAP!! 🔥", "HERE I COME!! 🏙️"][Math.floor(Math.random() * 3)];
            npc.barkType = "flirt";
            npc.barkTimer = 3.0;
          } else if (ja.type === "roof_drop") {
            // Leap cleanly off the roof edge down to follow the player on the street!
            npc.vel.x = ja.dirX * 6.4;
            npc.vel.z = ja.dirZ * 6.4;
            npc.vel.y = 5.4;
            npc.pos.y += 0.12;
            npc.grounded = false;
            npc.airFollowJump = true;
            npc.airJumpTime = 0;
            npc.roofJumpTargetBuilding = null;
            npc.jumpCooldown = 1.6;
            npc.yaw = Math.atan2(ja.dirX, ja.dirZ);
            npc.barkText = ["WAIT UP—GERONIMOOO!! 🪂", "JUMPING DOWN AFTER YOU!! 🏃", "WHOA—HERE I COME!!"][Math.floor(Math.random() * 3)];
            npc.barkType = "flirt";
            npc.barkTimer = 3.2;
          }
        }

        const arrivedAtPlayer = dy < 1.5 && distPlayer < (2.1 + slotIdx * 0.45);
        if (!npc.airFollowJump && !arrivedAtPlayer && fDist > 0.30) {
          moveDirX = fx / fDist;
          moveDirZ = fz / fDist;

          // Only apply lateral obstacle steer when NOT aligned on a narrow stairwell flight
          if (!followPlan.onStairs && (npc.followStuckTime || 0) > 0.45) {
            const steerSign = (npc.steerDir || 1);
            const ang = steerSign * 0.95;
            const c = Math.cos(ang);
            const s = Math.sin(ang);
            const sx = moveDirX * c - moveDirZ * s;
            const sz = moveDirX * s + moveDirZ * c;
            moveDirX = sx;
            moveDirZ = sz;
          }

          const onRoad = Math.abs(npc.pos.x) < 7.5 || Math.abs(npc.pos.z) < 7.5;
          if (npc.spouseSeekingPlayer) {
            targetSpeed = 8.6; // visibly sprinting across Midtown to find their spouse!
          } else if (followPlan.onStairs) {
            targetSpeed = 6.8; // brisk stair sprint up to 2F & Rooftop!
          } else {
            targetSpeed = distPlayer > 7.5 ? 7.8 : (onRoad || dy > 1.2) ? 6.6 : 5.0;
          }
        }

        // Spouse who just woke up from passing out reunites with player!
        if (npc.spouseSeekingPlayer && dy < 1.5 && distPlayer < 3.4) {
          npc.spouseSeekingPlayer = false;
          npc.barkText = "Found you, babe!! Never letting you pour me that many shots again! 💍";
          npc.barkType = "flirt";
          npc.barkTimer = 5.5;
        }

        // Smart stuck recovery: NEVER teleport away a follower who is actively jumping or running to stairs!
        // Only gently un-wedge along the immediate waypoint if genuinely stuck, or catch up if > 60m away across Manhattan.
        const veryFarAcrossCity = distPlayer > 60 && !npc.airFollowJump && !followPlan.onStairs;
        const wedgedLimit = npc.spouseSeekingPlayer ? 2.6 : 2.3;
        if (!npc.airFollowJump && (npc.followStuckTime || 0) > wedgedLimit) {
          // Gently step straight toward the next concrete waypoint (stair step / doorway / corner) instead of warping across buildings!
          const stepDist = Math.min(fDist, 2.2);
          if (fDist > 0.25) {
            npc.pos.x += (fx / fDist) * stepDist;
            npc.pos.z += (fz / fDist) * stepDist;
            if (followPlan.onStairs) {
              npc.pos.y = THREE.MathUtils.lerp(npc.pos.y, followTarget.y, 0.35);
            }
          }
          npc.vel.set(0, 0, 0);
          npc.followStuckTime = 0;
          npc.steerDir = -(npc.steerDir || 1);
          this.world.resolveActorCollision(npc.pos, npc.vel, 0.38, 1.72);
        } else if (veryFarAcrossCity) {
          // Far across the city: drop near the entrance / stairs of player's block so they visibly run right up!
          const pLoc = this.world.getLocationAt(player.pos);
          const pb = pLoc.building;
          if (pb && pLoc.floor === "ground") {
            const outDoor = this._getDoorPoint(pb, false);
            npc.pos.set(outDoor.x, 0.25, outDoor.z);
          } else if (pb && pLoc.floor === "apartment") {
            npc.pos.set(pb.cx + 6.3, pb.floor1Y + 0.05, pb.cz - 0.8);
          } else if (pb && pLoc.floor === "roof") {
            npc.pos.set(pb.cx + 9.0, pb.floor2Y + 0.05, pb.cz - 9.4);
          } else {
            const fwdX = Math.sin(player.yaw);
            const fwdZ = Math.cos(player.yaw);
            const rightX = Math.cos(player.yaw);
            const rightZ = -Math.sin(player.yaw);
            npc.pos.set(
              player.pos.x - fwdX * 10.5 + rightX * (slotIdx === 0 ? -2.0 : 2.0),
              player.pos.y + 0.05,
              player.pos.z - fwdZ * 10.5 + rightZ * (slotIdx === 0 ? -2.0 : 2.0)
            );
          }
          npc.vel.set(0, 0, 0);
          npc.followStuckTime = 0;
          this.world.resolveActorCollision(npc.pos, npc.vel, 0.38, 1.72);
        }

        if (npc.barkTimer <= 0) {
          const lines = npc.spouseSeekingPlayer
            ? ["Babe!! Wait up, I just woke up!! 💍🏃", "Running to find you, babe!! 💍🏃", "Don't leave me at the bar again!! 💍🏃"]
            : npc.mood === "spouse_follow"
              ? ["Love walking Midtown with you, babe 💍", "Don't even THINK about flirting with anyone! 💍", "We have food at home, you know! ♥", "Hold my hand crossing 5th Ave! 💍"]
              : npc.mood === "buddy_drinks"
                ? ["Lead me to O'Malley's or The Velvet Tap! 🍺", "Let's see who passes out first! 🍻", "First round's gonna hit crazy! 🥃"]
                : npc.mood === "bar_date"
                  ? ["Lead me to a bar! 🍸", "The Velvet Tap or O'Malley's? 🍸", "Can't wait for that drink!"]
                  : npc.mood === "threesome_recruit"
                    ? ["Lead me back to your friend! ♥♥", "A 3-way in Midtown?! Let's go! ♥♥", "Where are they waiting? ♥♥"]
                    : ["Lead the way ♥", "Any nearby 2F Apartment! ♥", "Right behind you! ♥"];
          npc.barkText = lines[Math.floor(Math.random() * lines.length)];
          npc.barkType = npc.mood === "buddy_drinks" ? "drunk" : "flirt";
          npc.barkTimer = npc.spouseSeekingPlayer ? 3.2 : 5.4;
        }
      } else if (npc.mood === "hostile" && distPlayer < 22 && Math.abs(player.pos.y - npc.pos.y) < 2.2) {
        if (distPlayer > 1.75) {
          moveDirX = toPlayerX / distPlayer;
          moveDirZ = toPlayerZ / distPlayer;
          targetSpeed = 3.6;
        } else {
          npc.yaw = Math.atan2(toPlayerX, toPlayerZ);
          if (npc.attackCooldown <= 0 && npc.action === "none") {
            npc.action = Math.random() > 0.5 ? "punch_left" : "punch_right";
            npc.actionTime = 0;
            npc.actionDur = 0.42;
            npc.attackCooldown = 1.35 + Math.random() * 0.5;
            if (onNpcPunchPlayer) onNpcPunchPlayer(npc);
          }
        }
        if (distPlayer > 20) {
          npc.mood = npc.relStage === "married" ? "spouse_follow" : "chill";
          if (npc.mood === "chill") this._rejoinNetwork(npc);
        }
      } else {
        // === AUTHENTIC NYC FOOT TRAFFIC & CLEAN INDOOR ROUTING ===
        if (!npc.routeQueue || npc.routeQueue.length === 0) {
          this._rejoinNetwork(npc);
        }

        const wp = npc.routeQueue[0];
        if (wp) {
          const wx = wp.x - npc.pos.x;
          const wz = wp.z - npc.pos.z;
          const wDist = Math.hypot(wx, wz);
          const arrivalR = wp.kind === "indoor_pass" || wp.kind === "door_in" || wp.kind === "door_out" || wp.kind === "stairs_down"
            ? 0.95
            : 1.15;

          if (wDist < arrivalR) {
            if (wp.kind === "curb_check") {
              // Real NYC pedestrian curb awareness: wait briefly if a cab is barreling into the crosswalk!
              const cabComing = npc.drunk < 0.62 && this._isCarThreateningCrosswalk(wp.fromId, wp.toId, trafficCars);
              if (cabComing && npc.curbWaitTimer < 3.0) {
                npc.curbWaitTimer += dt;
                const dest = NYC_NODES[wp.toId];
                if (dest) npc.yaw = Math.atan2(dest.x - npc.pos.x, dest.z - npc.pos.z);
              } else {
                npc.curbWaitTimer = 0;
                npc.routeQueue.shift();
              }
            } else if (wp.kind === "indoor_hangout") {
              npc.waitTimer -= dt;
              if (npc.waitTimer <= 0) {
                npc.routeQueue.shift();
                npc.waitTimer = 2.8 + Math.random() * 4.5;
                this._queueNextIndoorStep(npc, wp.building, wp.visitsLeft ?? 1);
              }
            } else if (wp.kind === "stairs_down") {
              npc.routeQueue.shift();
              this._rejoinNetwork(npc);
            } else {
              // Sidewalk corner / crosswalk / door transition!
              if (wp.kind === "sidewalk" && !wp.pausedOnce && npc.baseWalkSpeed < 2.5 && Math.random() < 0.22) {
                wp.pausedOnce = true;
                npc.waitTimer = 1.0 + Math.random() * 1.8;
              } else if (wp.pausedOnce && npc.waitTimer > 0) {
                npc.waitTimer -= dt;
              } else {
                npc.routeQueue.shift();
                if (npc.routeQueue.length === 0) {
                  this._queueNextSidewalkLeg(npc);
                }
              }
            }
          } else {
            moveDirX = wx / wDist;
            moveDirZ = wz / wDist;

            // Gentle drunk weave ONLY on wide sidewalks (never inside narrow doorways or stairs!)
            if (npc.drunk > 0.35 && (wp.kind === "sidewalk" || wp.kind === "crosswalk")) {
              const weave = Math.sin(npc.rig.animTime * 1.35) * 0.28 * npc.drunk;
              const perpX = -moveDirZ;
              const perpZ = moveDirX;
              moveDirX += perpX * weave;
              moveDirZ += perpZ * weave;
              const len = Math.hypot(moveDirX, moveDirZ) || 1;
              moveDirX /= len;
              moveDirZ /= len;
            }

            // Soft lateral separation so NYC crowds smoothly stream around each other without clumping!
            if (wp.kind === "sidewalk" || wp.kind === "crosswalk" || wp.kind === "indoor_hangout") {
              let sepX = 0;
              let sepZ = 0;
              for (const other of this.npcs) {
                if (other === npc || !other.rig.root.visible || other.action === "ragdoll" || other.action === "in_bed") continue;
                const ox = npc.pos.x - other.pos.x;
                const oz = npc.pos.z - other.pos.z;
                const d2 = ox * ox + oz * oz;
                if (d2 > 0.001 && d2 < 0.85 * 0.85 && Math.abs(npc.pos.y - other.pos.y) < 1.0) {
                  const d = Math.sqrt(d2);
                  const push = (0.85 - d) * 0.85;
                  sepX += (ox / d) * push;
                  sepZ += (oz / d) * push;
                }
              }
              if (sepX !== 0 || sepZ !== 0) {
                moveDirX += sepX;
                moveDirZ += sepZ;
                const len = Math.hypot(moveDirX, moveDirZ) || 1;
                moveDirX /= len;
                moveDirZ /= len;
              }
            }

            // Briskly hustle across crosswalks like real New Yorkers; relax pace inside bars/stores!
            if (wp.kind === "crosswalk") {
              targetSpeed = npc.baseWalkSpeed * 1.24;
            } else if (wp.kind === "indoor_hangout" || wp.kind === "indoor_pass") {
              targetSpeed = Math.min(2.1, npc.baseWalkSpeed * 0.82);
            } else {
              targetSpeed = npc.baseWalkSpeed;
            }
          }
        }

        // Aggressive Midtown street brawlers spot you on the sidewalk & rush right in attacking!
        // For female players, ONLY female NPCs can ever initiate unsolicited hostility!
        const allowedUnsolicitedHostile = player.gender !== "woman" || npc.gender === "woman";
        if (allowedUnsolicitedHostile && npc.isStreetHostile && !npc.ambushedPlayer && distPlayer < 8.5 && Math.abs(player.pos.y - npc.pos.y) < 1.2 && player.pos.y < 1.0 && onStreetAmbush) {
          if (onStreetAmbush(npc)) {
            npc.ambushedPlayer = true;
            npc.mood = "hostile";
            npc.attackCooldown = 0.85;
            const shouts = (npc.gender === "woman" && player.gender === "woman")
              ? [
                "FUCK YOU BITCH, WITCHA FAKE HAIR!!",
                "YO SIS, CATCH THESE HANDS!!",
                "BOUT TO SNATCH THAT WIG INTO TRAFFIC!!"
              ]
              : (npc.gender === "man" && player.gender === "man")
                ? [
                  "YO BRO, CATCH THIS FADE RIGHT NOW!!",
                  "WRONG BLOCK, SON!! SQUARE UP!!",
                  "HEY ASSHOLE!! TIME TO FLY DOWN 5TH AVE!!"
                ]
                : [
                  "HEY ASSHOLE!! CATCH THESE HANDS!!",
                  "WRONG BLOCK, FUCKER!!",
                  "DEADASS TIME TO FLY DOWN 5TH AVENUE!!"
                ];
            npc.barkText = shouts[Math.floor(Math.random() * shouts.length)];
            npc.barkType = "angry";
            npc.barkTimer = 3.5;
          }
        }

        // Hot-headed NYC street hecklers stop you & auto-pop an insult confrontation when you pass close!
        if (allowedUnsolicitedHostile && npc.isHeckler && !npc.heckledPlayer && distPlayer < 3.4 && Math.abs(player.pos.y - npc.pos.y) < 1.2 && onHecklerConfront) {
          if (onHecklerConfront(npc)) {
            npc.heckledPlayer = true;
            npc.yaw = Math.atan2(toPlayerX, toPlayerZ);
          }
        }

        // Spontaneous Ex Reconciliation: past relationship exes occasionally walk up to offer getting back together!
        if (npc.relStage === "ex" && npc.exReconnectCooldown <= 0 && distPlayer < 6.2 && Math.abs(player.pos.y - npc.pos.y) < 1.3 && onExReconnectApproach) {
          if (onExReconnectApproach(npc)) {
            npc.exReconnectCooldown = 45;
            npc.yaw = Math.atan2(toPlayerX, toPlayerZ);
          }
        }

        // Spontaneous Opposite-Gender Admirers: walk right up out of the blue to hit on you!
        if (isOppositeGender && npc.chemistry >= 58 && !npc.approachedPlayer && !npc.isHeckler && !npc.isStreetHostile
          && distPlayer > 2.6 && distPlayer < 9.0 && Math.abs(player.pos.y - npc.pos.y) < 1.3 && onFlirtApproach) {
          if (onFlirtApproach(npc, false)) {
            npc.mood = "approaching_flirt";
            const approachBarks = player.gender === "man"
              ? ["Yo handsome, hold up! Let me talk to you ♥", "Wait papi, don't curve me! ♥", "Ayy big guy, I HAVE to meet you ♥"]
              : ["Ayy shorty, hold up! Let me talk to you ♥", "Wait ma, don't walk off! ♥", "Yo gorgeous, I HAVE to shoot my shot ♥"];
            npc.barkText = approachBarks[Math.floor(Math.random() * approachBarks.length)];
            npc.barkType = "flirt";
            npc.barkTimer = 3.6;
          }
        }

        // Opposite-gender bar patrons actively turn & flirt ONLY if they actually have chemistry with you (never Not Into You / punched)!
        if (npc.barId && isOppositeGender && npc.relStage !== "married" && npc.chemistry >= 45 && !npc.wasHitByPlayer
          && distPlayer < 6.5 && Math.abs(player.pos.y - npc.pos.y) < 1.5) {
          npc.yaw = Math.atan2(toPlayerX, toPlayerZ);
          targetSpeed *= 0.25;
          if (npc.barkTimer <= 0) {
            const pool = player.gender === "man" ? FLIRT_BARKS_AT_MAN : FLIRT_BARKS_AT_WOMAN;
            npc.barkText = pool[Math.floor(Math.random() * pool.length)];
            npc.barkType = "flirt";
            npc.barkTimer = 5.5 + Math.random() * 4;
            // If player is married and spouse sees this patron hitting on you -> JEALOUS SPOUSE ATTACKS THEM!
            if (onSpouseEvent) onSpouseEvent("npc_flirted_at_player", npc, null);
          }
        } else if (npc.barkTimer <= 0 && distPlayer < 12) {
          if (npc.drunk > 0.5) {
            npc.barkText = DRUNK_BARKS[Math.floor(Math.random() * DRUNK_BARKS.length)];
            npc.barkType = "drunk";
          } else {
            npc.barkText = AMBIENT_STREET_BARKS[Math.floor(Math.random() * AMBIENT_STREET_BARKS.length)];
            npc.barkType = "normal";
          }
          npc.barkTimer = 6.5 + Math.random() * 7;
        }

        // Random Drunk Stumble -> Fall Flat -> Slowly Get Back Up!
        if (npc.drunk > 0.52 && npc.grounded && npc.action === "none") {
          npc.stumbleCooldown -= dt;
          if (npc.stumbleCooldown <= 0) {
            npc.stumbleCooldown = 9 + Math.random() * 11;
            if (Math.random() < npc.drunk * 0.72) {
              npc.action = "stumble_fall";
              npc.actionTime = 0;
              npc.actionDur = 2.1;
              npc.barkText = ["WHOA—oof!", "Sidewalk jumped up at me!", "I'm good! I'm good..."][Math.floor(Math.random() * 3)];
              npc.barkType = "drunk";
              npc.barkTimer = 2.5;
            }
          }
        }
      }

      // Integrate horizontal + gravity + 3D world collision (preserves true parabolic momentum during rooftop jumps!)
      const prevX = npc.pos.x;
      const prevZ = npc.pos.z;
      const wasGrounded = npc.grounded;
      if (npc.airFollowJump) {
        // Keep jump arc velocity cleanly in mid-air (with safety timeout so they never hang!)
        npc.airJumpTime = (npc.airJumpTime || 0) + dt;
        npc.vel.y -= 24.0 * dt;
        if (npc.airJumpTime > 2.4) {
          npc.airFollowJump = false;
          npc.roofJumpTargetBuilding = null;
        }
      } else {
        npc.vel.x = moveDirX * targetSpeed;
        npc.vel.z = moveDirZ * targetSpeed;
        npc.vel.y = npc.grounded ? -0.25 : npc.vel.y - 24.0 * dt;
      }
      npc.pos.addScaledVector(npc.vel, dt);
      npc.grounded = this.world.resolveActorCollision(npc.pos, npc.vel, 0.38, 1.72);
      const actualMoved = Math.hypot(npc.pos.x - prevX, npc.pos.z - prevZ) / Math.max(0.001, dt);
      npc.speed = npc.airFollowJump ? Math.hypot(npc.vel.x, npc.vel.z) : (actualMoved < 0.18 ? 0 : Math.min(targetSpeed, actualMoved));

      // Detect landing from a rooftop jump or roof-drop!
      if (npc.airFollowJump && npc.grounded) {
        npc.airFollowJump = false;
        npc.followStuckTime = 0;
        if (npc.roofJumpTargetBuilding) {
          const landLoc = this.world.getLocationAt(npc.pos);
          if (landLoc.building && landLoc.building.id === npc.roofJumpTargetBuilding.id && landLoc.floor === "roof") {
            npc.barkText = ["NAILED THAT JUMP!! 🔥", "Parkour!! Right behind you! ♥", "Easy rooftop hop! 🏙️"][Math.floor(Math.random() * 3)];
            npc.barkType = "flirt";
            npc.barkTimer = 3.6;
          } else if (landLoc.floor !== "roof") {
            // Missed the rooftop jump -> immediately sprint into that building & climb the stairs to meet player!
            npc.barkText = ["Oof!! Missed the roof—running up the stairs!! 🏃", "Whoa! I'm okay—taking the stairs to meet you!! 🏃"][Math.floor(Math.random() * 2)];
            npc.barkType = "flirt";
            npc.barkTimer = 4.2;
          }
          npc.roofJumpTargetBuilding = null;
        }
      } else if (!wasGrounded && npc.grounded) {
        npc.followStuckTime = 0;
      }

      // Track stuck time for following or store-leading NPCs (never while mid-air!)
      if (isFollowing) {
        if (!npc.airFollowJump && targetSpeed > 0.5 && actualMoved < 0.45) {
          npc.followStuckTime = (npc.followStuckTime || 0) + dt;
          if (!npc.steerDir) npc.steerDir = Math.random() > 0.5 ? 1 : -1;
        } else {
          npc.followStuckTime = Math.max(0, (npc.followStuckTime || 0) - dt * 2.5);
        }
      }
      if (isLeadingStore) {
        if (targetSpeed > 0.5 && actualMoved < 0.45) {
          npc.leadStuckTime = (npc.leadStuckTime || 0) + dt;
          if (!npc.steerDir) npc.steerDir = Math.random() > 0.5 ? 1 : -1;
        } else {
          npc.leadStuckTime = Math.max(0, (npc.leadStuckTime || 0) - dt * 2.5);
        }
      }

      // Stuck failsafe for free-walking NPCs: smoothly rejoin nearest clear sidewalk/indoor route!
      if (targetSpeed > 0.5 && actualMoved < 0.35 && !isFollowing && !isLeadingStore && npc.mood !== "hostile") {
        npc.stuckTime = (npc.stuckTime || 0) + dt;
        if (npc.stuckTime > 0.7) {
          this._rejoinNetwork(npc);
          npc.stuckTime = 0;
        }
      } else {
        npc.stuckTime = 0;
      }

      if (targetSpeed > 0.25 && npc.speed > 0.2) {
        const desiredYaw = Math.atan2(moveDirX, moveDirZ);
        let diff = desiredYaw - npc.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        npc.yaw += diff * Math.min(1, dt * 7);
      }

      npc.rig.root.position.copy(npc.pos);
      npc.rig.root.rotation.y = npc.yaw;
      animateCharacterRig(npc.rig, dt, {
        speed: npc.speed,
        drunk: npc.drunk,
        grounded: npc.grounded,
        action: npc.action,
        actionTime: npc.actionTime,
        actionDur: npc.actionDur
      });
    }
  }
}
