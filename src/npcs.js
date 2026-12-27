import * as THREE from "three";
import { createCharacterRig, animateCharacterRig } from "./character.js?v=31";

// ============================================================================
// HOOKUP — Manhattan NPC System (Sober & Drunk Animation, Stumble/Fall/Get-Up,
//          Door Traversal, Bar Flirting, Brawl Retaliation & City-Launch Physics)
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

export class NPCManager {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.npcs = [];
    this._spawnAllNpcs();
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
        seed: idCounter * 173 + 19,
        isBartender: !!cfg.isBartender
      });
      rig.root.position.copy(cfg.pos);
      this.scene.add(rig.root);

      // Continuous 0..100 chemistry spectrum + ~20% threesome-only requirement & ~50% down-for-threesome!
      const chemRoll = cfg.chemistry ?? Math.floor(Math.random() * 101);
      const favIdx = (idCounter + Math.floor(Math.random() * 3)) % 3;
      const winnable = chemRoll > 17;
      const wantsThreesome = cfg.wantsThreesome ?? (winnable && Math.random() < 0.22);
      const upForThreesome = cfg.upForThreesome ?? (winnable && (wantsThreesome || Math.random() < 0.55));

      const npc = {
        id: `npc_${idCounter++}`,
        name: cfg.name || nextName(gender),
        gender,
        role: cfg.role || "Midtown Local",
        homeBuilding: cfg.homeBuilding || null,
        barId: cfg.barId || null,
        isBartender: !!cfg.isBartender,
        pos: cfg.pos.clone(),
        vel: new THREE.Vector3(),
        yaw: cfg.yaw ?? Math.random() * Math.PI * 2,
        speed: 0,
        grounded: true,
        drunk: cfg.drunk ?? 0,          // 0..1
        chemistry: chemRoll,            // 0..100 hidden attraction spectrum!
        wantsThreesome,                 // ~20%: insists on a threesome before going to bed!
        upForThreesome,                 // ~55%: willing to join as the 3rd for a threesome!
        vibe: cfg.vibe ?? (chemRoll >= 88 ? 78 : chemRoll >= 70 ? 52 : chemRoll <= 17 ? 10 : Math.round(18 + chemRoll * 0.35)),
        favDrinks: {
          velvet: VELVET_DRINK_IDS[favIdx],
          omalleys: OMALLEY_DRINK_IDS[favIdx]
        },
        askedDrinkPref: false,
        drinksBought: 0,
        flirtStep: 0,
        isHeckler: !!cfg.isHeckler,
        heckledPlayer: false,
        isStreetHostile: !!cfg.isStreetHostile,
        ambushedPlayer: false,
        approachedPlayer: false,
        mood: cfg.mood || "chill",      // chill | flirting | hostile | bar_date | apt_date | waiting_threesome | threesome_recruit | approaching_flirt | drunk
        action: "none",                 // none | stumble_fall | get_up | ragdoll | punch_left | punch_right
        actionTime: 0,
        actionDur: 0.4,
        stumbleCooldown: 5 + Math.random() * 10,
        ragdollSpin: new THREE.Vector3(),
        ragdollSpinVel: new THREE.Vector3(),
        launchOrigin: null,
        launchReported: false,
        carImmunity: 0,
        attackCooldown: 0,
        waypoint: null,
        waitTimer: Math.random() * 2.5,
        barkText: "",
        barkTimer: 1 + Math.random() * 5,
        barkType: "normal",
        hookedUp: false,
        rig
      };
      this.npcs.push(npc);
      return npc;
    };

    // 1. BARTENDERS in both bars (The Velvet Tap & O'Malley's Dive)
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
      }
    }

    // 2. BAR PATRONS in BOTH Bars (Mix of Men & Women so opposite gender always hits on you!)
    const velvet = this.world.buildings.find((b) => b.barId === "velvet");
    const omalleys = this.world.buildings.find((b) => b.barId === "omalleys");

    const spawnBarCrowd = (bar, count, baseDrunk) => {
      if (!bar) return;
      for (let i = 0; i < count; i++) {
        const gender = i % 2 === 0 ? "woman" : "man";
        const px = bar.cx - 3.8 + (i % 3) * 3.1 + (Math.random() - 0.5) * 0.8;
        const pz = bar.cz - 4.5 + Math.floor(i / 3) * 3.8 + (Math.random() - 0.5) * 0.8;
        // Keep most patrons guarded/sober (so buying drinks to get them drunk is real strategy!),
        // with 2 visibly hammered stumblers per bar!
        const isRowdyDrunk = (i === 2 || i === 6);
        const startDrunk = isRowdyDrunk
          ? THREE.MathUtils.clamp(0.66 + Math.random() * 0.24, 0.62, 0.90)
          : THREE.MathUtils.clamp(baseDrunk * 0.25 + Math.random() * 0.16, 0.04, 0.26);
        // Guarantee ~20% threesome seekers & plenty of willing 3rds in both bars!
        const spectrumPresets = [10, 26, 44, 62, 78, 93, 35, 70];
        const chem = Math.max(0, Math.min(100, spectrumPresets[i % spectrumPresets.length] + Math.floor((Math.random() - 0.5) * 12)));
        addNpc({
          gender,
          role: `${bar.name} Regular`,
          homeBuilding: bar,
          barId: bar.barId,
          pos: new THREE.Vector3(px, bar.floor1Y, pz),
          drunk: startDrunk,
          chemistry: chem,
          wantsThreesome: i === 3 || i === 4 ? true : undefined, // guarantees 1 man & 1 woman threesome seeker in each bar!
          upForThreesome: (i === 5 || i === 6 || i === 7) ? true : undefined
        });
      }
    };
    spawnBarCrowd(velvet, 8, 0.35);
    spawnBarCrowd(omalleys, 8, 0.52);

    // 3. STORE / LOBBY VISITORS (inside other enterable buildings across all 4 blocks)
    const otherBuildings = this.world.buildings.filter((b) => b.kind !== "bar");
    otherBuildings.forEach((b, i) => {
      const gender = i % 2 === 0 ? "man" : "woman";
      addNpc({
        gender,
        role: b.kind === "store" ? `${b.name} Shopper` : `${b.name} Resident`,
        homeBuilding: b,
        pos: new THREE.Vector3(b.cx + 1.2, b.floor1Y, b.cz - 2.0),
        drunk: i % 4 === 0 ? 0.55 : 0.08
      });
    });

    // 4. BUSTLING MANHATTAN SIDEWALK CROWDS across ALL 4 city blocks (inner avenues + outer sidewalks!)
    // Includes casual walkers, drunk night owls, AND hot-headed NYC street hecklers who pick fights!
    const blockOrigins = [
      { x: -35, z: -35 }, // NW block
      { x: 35, z: -35 },  // NE block
      { x: -35, z: 35 },  // SW block
      { x: 35, z: 35 }    // SE block
    ];
    // 14 sidewalk positions ringing each of the 4 blocks (4 * 14 = 56 active Manhattan pedestrians!)
    const ringOffsets = [
      [-26, -26], [-8, -26.2], [10, -26.2], [26, -26],
      [-26, 26], [-8, 26.2], [10, 26.2], [26, 26],
      [-26.2, -10], [-26.2, 10],
      [26.2, -10], [26.2, 10],
      [0, -26.0], [0, 26.0]
    ];

    let pedIdx = 0;
    blockOrigins.forEach((bo) => {
      ringOffsets.forEach(([ox, oz]) => {
        const sx = bo.x + ox + (Math.random() - 0.5) * 1.4;
        const sz = bo.z + oz + (Math.random() - 0.5) * 1.4;
        const gender = pedIdx % 2 === 0 ? "woman" : "man";
        const isHeckler = (pedIdx % 5 === 1); // ~11 NYC street hecklers (auto-insult popup!)
        const isStreetHostile = !isHeckler && (pedIdx % 8 === 3); // ~7 aggressive street brawlers who attack you on sight!
        const isDrunkWalker = !isHeckler && !isStreetHostile && (pedIdx % 4 === 0);
        addNpc({
          gender,
          isHeckler,
          isStreetHostile,
          role: isStreetHostile ? "Midtown Brawler" : isHeckler ? "NYC Hothead" : isDrunkWalker ? "Tipsy Night Owl" : "Manhattan Pedestrian",
          pos: new THREE.Vector3(sx, 0.22, sz),
          drunk: isDrunkWalker ? (0.60 + Math.random() * 0.34) : (isHeckler || isStreetHostile) ? (0.15 + Math.random() * 0.25) : (Math.random() * 0.14),
          chemistry: (isHeckler || isStreetHostile) ? Math.floor(Math.random() * 16) : undefined
        });
        pedIdx++;
      });
    });
  }

  // Launch an NPC across the Manhattan cityscape with exaggerated hit power!
  launchNpc(npc, dirX, dirZ, horizPower, upPower, sfx, isHostileAfter = true, launchedByPlayer = true) {
    npc.action = "ragdoll";
    npc.actionTime = 0;
    npc.actionDur = 4.0;
    npc.grounded = false;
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

  _pickNewWaypoint(npc) {
    // Bar patrons roam around their bar or step outside through the swinging door
    if (npc.homeBuilding && npc.barId && Math.random() < 0.82) {
      const b = npc.homeBuilding;
      return new THREE.Vector3(
        b.cx - 4.0 + Math.random() * 7.8,
        b.floor1Y,
        b.cz - 7.5 + Math.random() * 14.0
      );
    }
    // 30% chance a sidewalk NPC walks right into a random building through its swinging/sliding door!
    if (!npc.barId && Math.random() < 0.32) {
      const b = this.world.buildings[Math.floor(Math.random() * this.world.buildings.length)];
      return new THREE.Vector3(b.cx - 1 + Math.random() * 3, b.floor1Y, b.cz - 1 + Math.random() * 3);
    }
    // Walk along ALL 4 blocks' inner AND outer sidewalks so every stretch of Manhattan feels alive!
    const anchors = [
      // Central crossroads & inner avenues
      [-10, -10], [10, -10], [-10, 10], [10, 10],
      [-35, -9.2], [35, -9.2], [-35, 9.2], [35, 9.2],
      [-9.2, -35], [9.2, -35], [-9.2, 35], [9.2, 35],
      [-58, -9.2], [58, -9.2], [-58, 9.2], [58, 9.2],
      // Outer perimeter block sidewalks
      [-60.5, -35], [-60.5, 35], [60.5, -35], [60.5, 35],
      [-35, -60.5], [35, -60.5], [-35, 60.5], [35, 60.5],
      [-60, -60], [60, -60], [-60, 60], [60, 60]
    ];
    const [ax, az] = anchors[Math.floor(Math.random() * anchors.length)];
    return new THREE.Vector3(ax + (Math.random() - 0.5) * 2.4, 0.22, az + (Math.random() - 0.5) * 2.4);
  }

  // Helper: point cleanly outside or inside a building's swinging/sliding street door
  _getDoorPoint(b, inside = false) {
    const dist = inside ? -1.9 : 2.1;
    const p = b.doorPos.clone();
    if (b.doorSide === "south") p.z += dist;
    else if (b.doorSide === "north") p.z -= dist;
    else if (b.doorSide === "east") p.x += dist;
    else if (b.doorSide === "west") p.x -= dist;
    return p;
  }

  // Intelligent multi-building, doorway, & switchback stairwell router for following dates (1 or 2 partners!)
  _computeSmartFollowTarget(npc, player, followSlotIdx) {
    const npcLoc = this.world.getLocationAt(npc.pos);
    const pLoc = this.world.getLocationAt(player.pos);
    const nb = npcLoc.building;
    const pb = pLoc.building;

    // Staggered formation slot behind player so 2 partners in a 3-way don't collide with each other!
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

    // Helper: route inside a building between 1F <-> 2F Apartment <-> Rooftop via exact stairwell waypoints!
    const routeStairs = (b, fromFloor, wantUp) => {
      const f1Entry = new THREE.Vector3(b.cx + 6.3, b.floor1Y, b.cz - 0.8);
      const land2F = new THREE.Vector3(b.cx + 6.3, b.floor2Y, b.cz - 9.4);
      const aptExit2F = new THREE.Vector3(b.cx + 3.6, b.floor2Y, b.cz - 8.6);
      const f2Start = new THREE.Vector3(b.cx + 9.0, b.floor2Y, b.cz - 9.4);
      const roofExit = new THREE.Vector3(b.cx + 9.0, b.roofY, b.cz - 0.8);

      if (fromFloor === "ground" && wantUp) {
        // Approach Flight 1 mouth first, then climb straight north to 2F landing!
        if (npc.pos.x < b.cx + 4.9 || npc.pos.z > b.cz - 0.4) return f1Entry;
        return land2F;
      }
      if (fromFloor === "apartment" && wantUp) {
        // Walk to Flight 2 north start, then climb straight south to rooftop!
        if (npc.pos.x < b.cx + 7.6 || npc.pos.z > b.cz - 8.2) return f2Start;
        return roofExit;
      }
      if (fromFloor === "roof" && !wantUp) {
        // Walk to Flight 2 top mouth on roof, then descend north to 2F landing!
        if (npc.pos.x < b.cx + 7.6 || npc.pos.z < b.cz - 2.2) return roofExit;
        return f2Start;
      }
      if (fromFloor === "apartment" && !wantUp) {
        // Walk to Flight 1 top landing on 2F, then descend south to 1F!
        if (npc.pos.x < b.cx + 4.9 || npc.pos.z > b.cz - 8.0) return land2F;
        return f1Entry;
      }
      return aptExit2F;
    };

    // CASE 1: Same building!
    if (nb && pb && nb.id === pb.id) {
      if (npcLoc.floor === pLoc.floor) {
        // If NPC just stepped off 2F landing onto 2F apartment, guide cleanly past stair rail into room
        if (npcLoc.floor === "apartment" && npc.pos.x > nb.cx + 4.8 && player.pos.x < nb.cx + 4.5) {
          return new THREE.Vector3(nb.cx + 3.5, nb.floor2Y, nb.cz - 8.6);
        }
        return playerSlot;
      }
      const floorRank = { ground: 0, apartment: 1, roof: 2 };
      const wantUp = (floorRank[pLoc.floor] ?? 0) > (floorRank[npcLoc.floor] ?? 0);
      return routeStairs(nb, npcLoc.floor, wantUp);
    }

    // CASE 2: NPC is inside a building `nb`, but player left it (outside or in another building)
    if (nb && (!pb || pb.id !== nb.id)) {
      if (npcLoc.floor !== "ground") {
        return routeStairs(nb, npcLoc.floor, false);
      }
      const outDoor = this._getDoorPoint(nb, false);
      const inDoor = this._getDoorPoint(nb, true);
      // Aim through the interior door threshold first, then straight outside!
      if (Math.hypot(npc.pos.x - inDoor.x, npc.pos.z - inDoor.z) > 2.0 && Math.hypot(npc.pos.x - nb.doorPos.x, npc.pos.z - nb.doorPos.z) > 2.2) {
        return inDoor;
      }
      return outDoor;
    }

    // CASE 3: NPC is outside, player entered building `pb`!
    if (!nb && pb) {
      const outDoor = this._getDoorPoint(pb, false);
      const inDoor = this._getDoorPoint(pb, true);
      // Walk to outside door approach (opens sliding/swinging door!), then walk right inside!
      if (Math.hypot(npc.pos.x - pb.doorPos.x, npc.pos.z - pb.doorPos.z) > 2.6) {
        return outDoor;
      }
      return inDoor;
    }

    // CASE 4: Both outside on streets/sidewalks!
    return playerSlot;
  }

  update(dt, player, activeDialogueNpc, sfx, onBigLaunchDistance, onNpcPunchPlayer, onHecklerConfront, onStreetAmbush, onFlirtApproach) {
    let followSlotCounter = 0;
    for (const npc of this.npcs) {
      if (npc.carImmunity > 0) npc.carImmunity -= dt;
      if (npc.attackCooldown > 0) npc.attackCooldown -= dt;
      if (npc.barkTimer > 0) npc.barkTimer -= dt;

      // 1. AIRBORNE RAGDOLL FLIGHT PHYSICS (Punched across skyscrapers / hit by cab!)
      if (npc.action === "ragdoll") {
        npc.actionTime += dt;
        npc.vel.y -= 23.0 * dt; // punchy realistic-arcade gravity
        npc.pos.addScaledVector(npc.vel, dt);
        npc.ragdollSpin.addScaledVector(npc.ragdollSpinVel, dt);

        const bounced = this.world.resolveRagdollBounce(npc.pos, npc.vel, 0.52);
        if (bounced) {
          npc.ragdollSpinVel.multiplyScalar(0.68);
          // Only play bounce sound if the PLAYER launched this NPC and they're close by!
          if (npc.launchOrigin && npc.vel.length() > 6 && npc.pos.distanceTo(player.pos) < 18 && sfx) {
            sfx.playBounce();
          }
        }

        const horizSpd = Math.hypot(npc.vel.x, npc.vel.z);
        if (npc.actionTime > 0.45 && horizSpd < 1.1 && Math.abs(npc.vel.y) < 0.8) {
          if (!npc.launchReported && npc.launchOrigin) {
            const dist = Math.round(npc.pos.distanceTo(npc.launchOrigin));
            npc.launchReported = true;
            if (dist >= 8 && onBigLaunchDistance) onBigLaunchDistance(npc, dist);
          }
          // Transition smoothly into groaning & slowly getting back up!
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
          npc.mood = "chill";
          npc.barkText = "That was unforgettable... see you back at the bar ♥";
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

      // Distance-based visibility & animation culling (keeps 100-120 FPS even with ~85 NPCs across Manhattan!)
      const toPlayerX = player.pos.x - npc.pos.x;
      const toPlayerZ = player.pos.z - npc.pos.z;
      const distSq = toPlayerX * toPlayerX + toPlayerZ * toPlayerZ;
      const isVisible = distSq < 48 * 48;
      if (npc.rig.root.visible !== isVisible) npc.rig.root.visible = isVisible;

      const isFollowing = npc.mood === "bar_date" || npc.mood === "apt_date" || npc.mood === "threesome_recruit";
      const isWaiting = npc.mood === "waiting_threesome";
      const isApproachingFlirt = npc.mood === "approaching_flirt";

      // Far-away non-active NPCs skip full limb animation until closer
      if (!isVisible && !isFollowing && !isWaiting && !isApproachingFlirt) {
        continue;
      }

      const distPlayer = Math.sqrt(distSq);
      const isOppositeGender = npc.gender !== player.gender;

      // 4. BEHAVIOR STATES: Waiting | Approaching to Hit on Player | Following | Hostile | Roaming
      let moveDirX = 0;
      let moveDirZ = 0;
      let targetSpeed = 0;

      if (isApproachingFlirt) {
        // Eager admirer walks straight up to the player to hit on them!
        if (distPlayer > 12.5 || Math.abs(player.pos.y - npc.pos.y) > 2.2) {
          npc.mood = "chill";
        } else if (distPlayer > 2.3) {
          moveDirX = toPlayerX / distPlayer;
          moveDirZ = toPlayerZ / distPlayer;
          targetSpeed = 4.2;
        } else {
          npc.yaw = Math.atan2(toPlayerX, toPlayerZ);
          npc.mood = "chill";
          npc.approachedPlayer = true;
          if (onFlirtApproach) onFlirtApproach(npc, true); // arrived -> open flirting popup!
        }
      } else if (isWaiting) {
        // Stand patiently waiting for the player to bring back a 3rd!
        if (distPlayer < 10) npc.yaw = Math.atan2(toPlayerX, toPlayerZ);
        if (npc.barkTimer <= 0 && distPlayer < 15) {
          npc.barkText = ["Waiting right here for our 3rd! ♥♥", "Go find someone fun for us! ♥♥", "Bring back a 3rd and let's go upstairs! ♥♥"][Math.floor(Math.random() * 3)];
          npc.barkType = "flirt";
          npc.barkTimer = 5.2;
        }
      } else if (isFollowing) {
        const slotIdx = followSlotCounter++;
        const followTarget = this._computeSmartFollowTarget(npc, player, slotIdx);
        const fx = followTarget.x - npc.pos.x;
        const fz = followTarget.z - npc.pos.z;
        const fDist = Math.hypot(fx, fz);
        const dy = Math.abs(player.pos.y - npc.pos.y);

        // Only pause when actually on the same floor AND close to player!
        const arrivedAtPlayer = dy < 1.5 && distPlayer < (2.1 + slotIdx * 0.45);
        if (!arrivedAtPlayer && fDist > 0.35) {
          moveDirX = fx / fDist;
          moveDirZ = fz / fDist;

          // Obstacle sidestep steering if briefly rubbing against a bar counter, doorframe, or corner!
          if ((npc.followStuckTime || 0) > 0.35) {
            const steerSign = (npc.steerDir || 1);
            const ang = steerSign * 0.95; // ~55 deg smooth slide around obstacle
            const c = Math.cos(ang);
            const s = Math.sin(ang);
            const sx = moveDirX * c - moveDirZ * s;
            const sz = moveDirX * s + moveDirZ * c;
            moveDirX = sx;
            moveDirZ = sz;
          }

          // Sprint briskly when catching up, crossing streets, or climbing stairs!
          const onRoad = Math.abs(npc.pos.x) < 7.5 || Math.abs(npc.pos.z) < 7.5;
          targetSpeed = distPlayer > 7.5 ? 7.6 : (onRoad || dy > 1.2) ? 6.4 : 4.8;
        }

        // Fail-safe intelligent catch-up: if truly stuck (>1.8s) or player sprinted >22m away / jumped rooftops,
        // smoothly reposition right behind the player on their exact floor so dates/3-ways NEVER get lost!
        const farBehind = distPlayer > 22 || (dy > 4.6 && distPlayer > 11);
        if (farBehind || (npc.followStuckTime || 0) > 1.85) {
          const back = 2.0 + slotIdx * 0.65;
          const lat = (slotIdx === 0 ? -0.75 : 0.75);
          const fwdX = Math.sin(player.yaw);
          const fwdZ = Math.cos(player.yaw);
          const rightX = Math.cos(player.yaw);
          const rightZ = -Math.sin(player.yaw);
          npc.pos.set(
            player.pos.x - fwdX * back + rightX * lat,
            player.pos.y + 0.05,
            player.pos.z - fwdZ * back + rightZ * lat
          );
          npc.vel.set(0, 0, 0);
          npc.followStuckTime = 0;
          npc.steerDir = -(npc.steerDir || 1);
          this.world.resolveActorCollision(npc.pos, npc.vel, 0.38, 1.72);
        }

        if (npc.barkTimer <= 0) {
          const lines = npc.mood === "bar_date"
            ? ["Lead me to a bar! 🍸", "The Velvet Tap or O'Malley's? 🍸", "Can't wait for that drink!"]
            : npc.mood === "threesome_recruit"
              ? ["Lead me back to your friend! ♥♥", "A 3-way in Midtown?! Let's go! ♥♥", "Where are they waiting? ♥♥"]
              : ["Lead the way ♥", "Any nearby 2F Apartment! ♥", "Right behind you! ♥"];
          npc.barkText = lines[Math.floor(Math.random() * lines.length)];
          npc.barkType = "flirt";
          npc.barkTimer = 4.8;
        }
      } else if (npc.mood === "hostile" && distPlayer < 22 && Math.abs(player.pos.y - npc.pos.y) < 2.2) {
        // Square up & swing back at the player! (Player can Duck or Dodge!)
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
        if (distPlayer > 20) npc.mood = "chill";
      } else {
        // Casual walking OR drunk stumbling around bars & sidewalks
        if (!npc.waypoint) npc.waypoint = this._pickNewWaypoint(npc);
        const wx = npc.waypoint.x - npc.pos.x;
        const wz = npc.waypoint.z - npc.pos.z;
        const wDist = Math.hypot(wx, wz);

        if (wDist < 1.3) {
          npc.waitTimer -= dt;
          if (npc.waitTimer <= 0) {
            npc.waypoint = this._pickNewWaypoint(npc);
            npc.waitTimer = 1.5 + Math.random() * 3.5;
          }
        } else {
          moveDirX = wx / wDist;
          moveDirZ = wz / wDist;
          // Drunk wandering weave!
          if (npc.drunk > 0.3) {
            const weave = Math.sin(npc.rig.animTime * 1.4) * 0.45 * npc.drunk;
            const perpX = -moveDirZ;
            const perpZ = moveDirX;
            moveDirX += perpX * weave;
            moveDirZ += perpZ * weave;
            const len = Math.hypot(moveDirX, moveDirZ) || 1;
            moveDirX /= len;
            moveDirZ /= len;
          }
          targetSpeed = npc.drunk > 0.5 ? 1.85 : 2.45;
        }

        // Aggressive Midtown street brawlers spot you on the sidewalk & rush right in attacking!
        if (npc.isStreetHostile && !npc.ambushedPlayer && distPlayer < 8.5 && Math.abs(player.pos.y - npc.pos.y) < 1.2 && player.pos.y < 1.0 && onStreetAmbush) {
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
        if (npc.isHeckler && !npc.heckledPlayer && distPlayer < 3.4 && Math.abs(player.pos.y - npc.pos.y) < 1.2 && onHecklerConfront) {
          if (onHecklerConfront(npc)) {
            npc.heckledPlayer = true;
            npc.yaw = Math.atan2(toPlayerX, toPlayerZ);
          }
        }

        // Spontaneous Opposite-Gender Admirers: sometimes walk right up out of the blue to hit on you!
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

        // Opposite-gender bar patrons actively turn & flirt / hit on the player!
        if (npc.barId && isOppositeGender && distPlayer < 6.5 && Math.abs(player.pos.y - npc.pos.y) < 1.5) {
          npc.yaw = Math.atan2(toPlayerX, toPlayerZ);
          targetSpeed *= 0.25;
          if (npc.barkTimer <= 0) {
            const pool = player.gender === "man" ? FLIRT_BARKS_AT_MAN : FLIRT_BARKS_AT_WOMAN;
            npc.barkText = pool[Math.floor(Math.random() * pool.length)];
            npc.barkType = "flirt";
            npc.barkTimer = 5.5 + Math.random() * 4;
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

      // Integrate horizontal + gravity + 3D world collision (with stuck-detection so NPCs never twitch against walls!)
      const prevX = npc.pos.x;
      const prevZ = npc.pos.z;
      npc.vel.x = moveDirX * targetSpeed;
      npc.vel.z = moveDirZ * targetSpeed;
      npc.vel.y = npc.grounded ? -0.25 : npc.vel.y - 24.0 * dt;
      npc.pos.addScaledVector(npc.vel, dt);
      npc.grounded = this.world.resolveActorCollision(npc.pos, npc.vel, 0.38, 1.72);
      const actualMoved = Math.hypot(npc.pos.x - prevX, npc.pos.z - prevZ) / Math.max(0.001, dt);
      npc.speed = actualMoved < 0.18 ? 0 : Math.min(targetSpeed, actualMoved);

      // Track stuck time for following NPCs (drives obstacle sidestep & fail-safe catch-up!)
      if (isFollowing) {
        if (targetSpeed > 0.5 && actualMoved < 0.45) {
          npc.followStuckTime = (npc.followStuckTime || 0) + dt;
          if (!npc.steerDir) npc.steerDir = Math.random() > 0.5 ? 1 : -1;
        } else {
          npc.followStuckTime = Math.max(0, (npc.followStuckTime || 0) - dt * 2.5);
        }
      }

      // If a roaming NPC is walking into a counter/wall and stuck, immediately pick a clean new waypoint
      if (targetSpeed > 0.5 && actualMoved < 0.35 && !isFollowing && npc.mood !== "hostile") {
        npc.stuckTime = (npc.stuckTime || 0) + dt;
        if (npc.stuckTime > 0.65) {
          npc.waypoint = this._pickNewWaypoint(npc);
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
