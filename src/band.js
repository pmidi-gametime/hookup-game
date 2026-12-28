import * as THREE from "three";
import { createCharacterRig } from "./character.js?v=78";

// ============================================================================
// HOOKUP — O'Malley's Dive 3-Piece Live Band (Bari Sax, Electric Guitar, Drums)
// Choreographed & Web-Audio-reactive to the user's live "Peter Gunn" MP3!
// ============================================================================

const PETER_GUNN_BPM = 124; // ~2.067 beats/sec (~0.4839s/beat)

function createKickDrumLogoTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#f4edd8";
  ctx.fillRect(0, 0, 256, 256);

  // Subtle vintage parchment drumhead rim
  ctx.strokeStyle = "#1d261e";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#22a853";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 98, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#102b19";
  ctx.font = "900 32px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("O'MALLEY'S", 128, 108);

  ctx.fillStyle = "#b82828";
  ctx.font = "800 20px system-ui, sans-serif";
  ctx.fillText("LIVE · NYC", 128, 146);

  // Small shamrock/star emblem
  ctx.fillStyle = "#22a853";
  ctx.font = "900 26px system-ui, sans-serif";
  ctx.fillText("★", 128, 182);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMusicNoteTexture(symbol, color) {
  const c = document.createElement("canvas");
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 96, 96);
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.fillStyle = color;
  ctx.font = "900 66px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(symbol, 48, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Map exact timestamp (seconds) in assets/music/omalleys_peter_gunn.mp3 (~213s) to musical section!
function getPeterGunnSection(t) {
  const sec = ((t % 213.5) + 213.5) % 213.5;
  if (sec < 5.0) return { name: "sax_intro", sax: 0.95, guitar: 0.35, drums: 0.25 };
  if (sec < 12.8) return { name: "intro_chord", sax: 0.25, guitar: 0.72, drums: 0.45 };
  if (sec < 15.2) return { name: "count_in", sax: 0.2, guitar: 0.3, drums: 0.95 };
  if (sec < 24.2) return { name: "vamp", sax: 0.3, guitar: 0.88, drums: 0.82 };
  if (sec < 59.0) return { name: "sax_theme", sax: 1.0, guitar: 0.65, drums: 0.86 };
  if (sec < 79.5) return { name: "guitar_solo", sax: 0.22, guitar: 1.0, drums: 0.90 };
  if (sec < 104.5) return { name: "sax_solo", sax: 1.0, guitar: 0.62, drums: 0.92 };
  if (sec < 119.5) return { name: "breakdown", sax: 0.35, guitar: 0.68, drums: 0.72 };
  if (sec < 137.2) return { name: "guitar_solo", sax: 0.22, guitar: 1.0, drums: 0.90 };
  if (sec < 156.2) return { name: "sax_theme", sax: 1.0, guitar: 0.66, drums: 0.88 };
  if (sec < 162.0) return { name: "guitar_solo", sax: 0.28, guitar: 0.96, drums: 0.85 };
  if (sec < 183.5) return { name: "sax_solo", sax: 1.0, guitar: 0.65, drums: 0.94 };
  if (sec < 194.8) return { name: "finale", sax: 0.95, guitar: 0.95, drums: 1.0 };
  return { name: "outro", sax: 0.85, guitar: 0.82, drums: 0.40 };
}

export class LiveBand {
  constructor(scene, stage) {
    this.scene = scene;
    this.stage = stage; // { cx, y, cz }
    this.root = new THREE.Group();
    this.root.position.set(stage.cx, stage.y, stage.cz);
    // Stage sits on South wall looking North (-Z) into O'Malley's Dive!
    this.root.rotation.y = Math.PI;
    scene.add(this.root);

    this.fallbackClock = 16.0; // starts in groove when muted
    this.noteSpawnTimer = 0;
    this.notes = [];

    // Shared stage materials
    this.matBrass = new THREE.MeshLambertMaterial({ color: 0xf2c64d, emissive: 0x6b4a0c, emissiveIntensity: 0.35 });
    this.matBrassBright = new THREE.MeshLambertMaterial({ color: 0xffde75, emissive: 0x7d5810, emissiveIntensity: 0.42 });
    this.matChrome = new THREE.MeshLambertMaterial({ color: 0xdce4ee, emissive: 0x2a303a, emissiveIntensity: 0.2 });
    this.matBlack = new THREE.MeshLambertMaterial({ color: 0x161820 });
    this.matDrumShell = new THREE.MeshLambertMaterial({ color: 0xb81d2c, emissive: 0x3b070c, emissiveIntensity: 0.25 });
    this.matDrumHead = new THREE.MeshLambertMaterial({ color: 0xf4eee0 });
    this.matGuitarBody = new THREE.MeshLambertMaterial({ color: 0xc92626, emissive: 0x400a0a, emissiveIntensity: 0.22 });
    this.matGuitarPick = new THREE.MeshLambertMaterial({ color: 0xf7f1e1 });
    this.matMaple = new THREE.MeshLambertMaterial({ color: 0xd9a86c });
    this.matWood = new THREE.MeshLambertMaterial({ color: 0x452616 });
    this.matShades = new THREE.MeshBasicMaterial({ color: 0x0b0c12 });

    // Dynamic glowing materials for spotlights & footlights
    this.spotMats = [
      new THREE.MeshBasicMaterial({ color: 0x48e5ff }), // Guitarist electric cyan spot (-X)
      new THREE.MeshBasicMaterial({ color: 0xff4d6d }), // Drums crimson spot
      new THREE.MeshBasicMaterial({ color: 0x43f07d }), // O'Malley's emerald spot
      new THREE.MeshBasicMaterial({ color: 0xffd257 })  // Bari Sax golden hero spot (+X)
    ];
    this.footlightMat = new THREE.MeshBasicMaterial({ color: 0xffcf6b });
    this.ampConeMeshes = [];

    // Dedicated warm stage spotlight (illuminates the 3-piece band dramatically when inside O'Malley's!)
    this.stageLight = new THREE.PointLight(0xffcf6e, 24, 15, 1.5);
    this.stageLight.position.set(0, 2.9, 1.4);
    this.root.add(this.stageLight);

    // Build stage lights, amps, monitors, mic stand
    this._buildStageGear();

    // Build all 3 musicians + their instruments!
    this._buildDrummer();
    this._buildGuitarist();
    this._buildBariSaxophonist();

    // Pre-create floating music note textures
    this.noteMats = [
      new THREE.SpriteMaterial({ map: createMusicNoteTexture("♫", "#ffd859"), transparent: true, opacity: 0.92, depthWrite: false }),
      new THREE.SpriteMaterial({ map: createMusicNoteTexture("♪", "#43f07d"), transparent: true, opacity: 0.92, depthWrite: false }),
      new THREE.SpriteMaterial({ map: createMusicNoteTexture("♬", "#5ee7ff"), transparent: true, opacity: 0.92, depthWrite: false })
    ];
  }

  _addCoolShades(rig) {
    // Classic dark jazz/blues sunglasses sitting cleanly across the eyes
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.058, 0.032), this.matShades);
    frame.position.set(0, 0.184, 0.132);
    rig.head.add(frame);
  }

  _buildStageGear() {
    // Overhead lighting truss bar + 4 glowing spotlights
    const truss = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 0.12), this.matBlack);
    truss.position.set(0, 3.22, 1.05);
    this.root.add(truss);

    this.spotMeshes = [];
    const spotXs = [-2.4, -0.8, 0.8, 2.4];
    // Local +X = viewer's Left (Bari Sax); Local -X = viewer's Right (Guitarist)
    spotXs.forEach((sx, i) => {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.28, 8), this.matBlack);
      can.position.set(sx, 3.04, 1.0);
      can.rotation.x = 0.55;
      this.root.add(can);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.13, 10), this.spotMats[i]);
      lens.position.set(sx, 2.93, 0.92);
      lens.rotation.x = Math.PI / 2 + 0.55;
      this.root.add(lens);
      this.spotMeshes.push(lens);
    });

    // Warm glowing front footlights along stage lip (local +Z = front facing bar!)
    for (let fx = -3.2; fx <= 3.21; fx += 1.28) {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.18), this.matBlack);
      housing.position.set(fx, 0.06, 1.56);
      this.root.add(housing);
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.06), this.footlightMat);
      bulb.position.set(fx, 0.09, 1.47);
      this.root.add(bulb);
    }

    // Two vintage tube amp / PA speaker stacks flanking the band
    const matGrill = new THREE.MeshLambertMaterial({ color: 0x2c2620 });
    for (const ax of [-3.45, 3.45]) {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.15, 0.62), this.matBlack);
      cab.position.set(ax, 0.575, -0.55);
      cab.rotation.y = ax < 0 ? 0.26 : -0.26;
      this.root.add(cab);

      const grill = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.96, 0.04), matGrill);
      grill.position.set(0, 0, 0.31);
      cab.add(grill);

      // Brass piping trim + two pulsing speaker cones
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 0.06), this.matBrass);
      trim.position.set(0, 0.52, 0.31);
      cab.add(trim);

      for (const cy of [-0.24, 0.22]) {
        const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.05, 10), this.matBrass);
        cone.rotation.x = Math.PI / 2;
        cone.position.set(0, cy, 0.33);
        cab.add(cone);
        this.ampConeMeshes.push(cone);
      }

      // Amp head on top with glowing green/amber power pilot light
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.46), this.matBlack);
      head.position.set(0, 0.74, 0);
      cab.add(head);
      const pilot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), new THREE.MeshBasicMaterial({ color: ax > 0 ? 0x43f07d : 0xff5a5a }));
      pilot.position.set(0.24, 0.74, 0.24);
      cab.add(pilot);
    }

    // Two angled floor monitor wedges at front left & right
    for (const mx of [-1.75, 1.75]) {
      const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.38), this.matBlack);
      wedge.position.set(mx, 0.14, 1.22);
      wedge.rotation.x = -0.45;
      this.root.add(wedge);
    }

    // Classic chrome mic stand in front of bari sax / center-front
    const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.04, 10), this.matBlack);
    micBase.position.set(1.15, 0.02, 1.12);
    this.root.add(micBase);
    const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.38, 6), this.matChrome);
    micPole.position.set(1.15, 0.71, 1.12);
    this.root.add(micPole);
    const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), this.matChrome);
    micHead.position.set(1.15, 1.42, 1.07);
    this.root.add(micHead);
  }

  // ==================== 1. DRUMMER + FULL 3D DRUM KIT ====================
  _buildDrummer() {
    const drumGroup = new THREE.Group();
    drumGroup.position.set(0, 0, -0.55); // Center-back of stage
    this.root.add(drumGroup);

    // Subtle dark carpet mat under the drum kit
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 1.85),
      new THREE.MeshLambertMaterial({ color: 0x26171d })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.015, 0.15);
    drumGroup.add(rug);

    // Drum throne (seat)
    const thronePost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.18, 0.56, 8), this.matChrome);
    thronePost.position.set(0, 0.28, -0.35);
    drumGroup.add(thronePost);
    const thronePad = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 10), this.matBlack);
    thronePad.position.set(0, 0.58, -0.35);
    drumGroup.add(thronePad);

    // Drummer character rig (seated on throne)
    const drummer = createCharacterRig({
      gender: "man",
      skinColor: 0xe8b58a,
      hairColor: 0x3b2314,
      topColor: 0x1a1c24,
      bottomColor: 0x1e2538,
      shoeColor: 0x141418,
      seed: 101
    });
    this._addCoolShades(drummer);
    drummer.root.position.set(0, -0.18, -0.35);
    drumGroup.add(drummer.root);

    // Seated leg pose
    drummer.legL.hip.rotation.x = -1.25;
    drummer.legL.knee.rotation.x = 1.25;
    drummer.legR.hip.rotation.x = -1.25;
    drummer.legR.knee.rotation.x = 1.25;

    // Attach wooden drumsticks to both forearms!
    const stickGeo = new THREE.CylinderGeometry(0.013, 0.016, 0.42, 5);
    const stickL = new THREE.Mesh(stickGeo, this.matMaple);
    stickL.rotation.x = Math.PI / 2;
    stickL.position.set(0, -0.26, 0.18);
    drummer.armL.elbow.add(stickL);

    const stickR = new THREE.Mesh(stickGeo, this.matMaple);
    stickR.rotation.x = Math.PI / 2;
    stickR.position.set(0, -0.26, 0.18);
    drummer.armR.elbow.add(stickR);

    // BASS KICK DRUM with custom "O'MALLEY'S LIVE NYC" front resonant head!
    const kickGroup = new THREE.Group();
    kickGroup.position.set(0, 0.46, 0.38);
    drumGroup.add(kickGroup);

    const kickShell = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.50, 16), this.matDrumShell);
    kickShell.rotation.x = Math.PI / 2;
    kickGroup.add(kickShell);

    const kickRimFront = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.025, 6, 16), this.matChrome);
    kickRimFront.position.z = 0.25;
    kickGroup.add(kickRimFront);

    const kickHeadMat = new THREE.MeshLambertMaterial({ map: createKickDrumLogoTexture() });
    const kickHeadFront = new THREE.Mesh(new THREE.CircleGeometry(0.43, 16), kickHeadMat);
    kickHeadFront.position.z = 0.258;
    kickGroup.add(kickHeadFront);

    const kickHeadBack = new THREE.Mesh(new THREE.CircleGeometry(0.43, 16), this.matDrumHead);
    kickHeadBack.rotation.y = Math.PI;
    kickHeadBack.position.z = -0.256;
    kickGroup.add(kickHeadBack);

    // Two rack toms mounted atop the kick drum
    for (const tx of [-0.21, 0.21]) {
      const tom = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.22, 12), this.matDrumShell);
      tom.position.set(tx, 0.99, 0.34);
      tom.rotation.x = -0.35;
      drumGroup.add(tom);
      const head = new THREE.Mesh(new THREE.CircleGeometry(0.17, 12), this.matDrumHead);
      head.rotation.x = -Math.PI / 2 - 0.35;
      head.position.set(tx, 1.10, 0.30);
      drumGroup.add(head);
    }

    // Snare drum on chrome stand (drummer's left-front -> local +X is drummer's left!)
    const snareStand = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.12, 0.68, 6), this.matChrome);
    snareStand.position.set(0.36, 0.34, 0.12);
    drumGroup.add(snareStand);
    const snare = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.15, 12), this.matChrome);
    snare.position.set(0.36, 0.72, 0.12);
    snare.rotation.x = -0.14;
    drumGroup.add(snare);
    const snareHead = new THREE.Mesh(new THREE.CircleGeometry(0.20, 12), this.matDrumHead);
    snareHead.rotation.x = -Math.PI / 2 - 0.14;
    snareHead.position.set(0.36, 0.80, 0.11);
    drumGroup.add(snareHead);

    // Floor tom (drummer's right -> local -X)
    const floorTom = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.44, 12), this.matDrumShell);
    floorTom.position.set(-0.56, 0.52, 0.12);
    drumGroup.add(floorTom);
    const floorHead = new THREE.Mesh(new THREE.CircleGeometry(0.24, 12), this.matDrumHead);
    floorHead.rotation.x = -Math.PI / 2;
    floorHead.position.set(-0.56, 0.745, 0.12);
    drumGroup.add(floorHead);

    // Hi-hat cymbals (drummer's left -> local +X)
    const hhStand = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.08, 1.05, 6), this.matChrome);
    hhStand.position.set(0.68, 0.525, 0.16);
    drumGroup.add(hhStand);
    const hiHat = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.21, 0.03, 12), this.matBrassBright);
    hiHat.position.set(0.68, 1.03, 0.16);
    drumGroup.add(hiHat);

    // Crash cymbal (high left-front)
    const crashStand = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.10, 1.48, 6), this.matChrome);
    crashStand.position.set(0.64, 0.74, 0.54);
    drumGroup.add(crashStand);
    const crashCymbal = new THREE.Group();
    crashCymbal.position.set(0.64, 1.48, 0.54);
    const crashDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.022, 14), this.matBrassBright);
    crashDisc.rotation.x = -0.24;
    crashCymbal.add(crashDisc);
    drumGroup.add(crashCymbal);

    // Ride cymbal (right-front)
    const rideStand = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.10, 1.36, 6), this.matChrome);
    rideStand.position.set(-0.68, 0.68, 0.46);
    drumGroup.add(rideStand);
    const rideCymbal = new THREE.Group();
    rideCymbal.position.set(-0.68, 1.36, 0.46);
    const rideDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.024, 14), this.matBrass);
    rideDisc.rotation.x = -0.22;
    rideCymbal.add(rideDisc);
    drumGroup.add(rideCymbal);

    this.drummer = {
      rig: drummer,
      kickGroup,
      hiHat,
      crashCymbal,
      rideCymbal,
      crashWobble: 0
    };
  }

  // ==================== 2. ELECTRIC GUITARIST ====================
  _buildGuitarist() {
    // Stage Left (viewer's Right when looking at stage from bar): local -X
    const rig = createCharacterRig({
      gender: "man",
      skinColor: 0xd4966a,
      hairColor: 0x1c1717,
      topColor: 0x7a1e28, // Deep burgundy rock jacket
      bottomColor: 0x1a1c24,
      shoeColor: 0x15151a,
      seed: 202
    });
    this._addCoolShades(rig);

    const basePos = new THREE.Vector3(-2.25, 0, 0.45);
    rig.root.position.copy(basePos);
    rig.root.rotation.y = 0.24; // Angled slightly inward toward center
    this.root.add(rig.root);

    // Build detailed 3D Double-Cutaway Electric Guitar attached to torso!
    const guitar = new THREE.Group();
    guitar.position.set(0.06, 0.16, 0.22);
    guitar.rotation.z = 0.28; // Classic rock diagonal tilt (neck rising toward left hand!)
    guitar.rotation.y = -0.14;
    rig.torso.add(guitar);

    // Leather guitar strap over shoulder
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.27), this.matBlack);
    strap.position.set(-0.08, 0.26, -0.04);
    strap.rotation.z = -0.35;
    rig.torso.add(strap);

    // Guitar body (lower bout + upper horns)
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.30, 0.07), this.matGuitarBody);
    lowerBody.position.set(-0.18, -0.02, 0);
    guitar.add(lowerBody);
    const upperBout = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.07), this.matGuitarBody);
    upperBout.position.set(0.04, 0.0, 0);
    guitar.add(upperBout);

    // Cream pickguard, chrome bridge & dual humbucker pickups
    const pickguard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.02), this.matGuitarPick);
    pickguard.position.set(-0.06, -0.03, 0.038);
    guitar.add(pickguard);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.025), this.matChrome);
    bridge.position.set(-0.22, -0.01, 0.04);
    guitar.add(bridge);
    for (const px of [-0.14, -0.02]) {
      const pickup = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.025), this.matChrome);
      pickup.position.set(px, -0.01, 0.044);
      guitar.add(pickup);
    }

    // Long maple fretboard neck + dark rosewood fingerboard + headstock + tuning pegs!
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.042), this.matMaple);
    neck.position.set(0.46, 0.01, -0.005);
    guitar.add(neck);
    const fretboard = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.062, 0.014), this.matWood);
    fretboard.position.set(0.44, 0.01, 0.02);
    guitar.add(fretboard);
    const headstock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.04), this.matGuitarBody);
    headstock.position.set(0.86, 0.02, -0.005);
    headstock.rotation.z = 0.12;
    guitar.add(headstock);
    for (let t = 0; t < 3; t++) {
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 5), this.matChrome);
      peg.position.set(0.80 + t * 0.05, 0.08, 0);
      guitar.add(peg);
    }

    this.guitarist = {
      rig,
      guitar,
      basePos,
      baseYaw: 0.24
    };
  }

  // ==================== 3. BARITONE SAXOPHONIST (HERO SPOT!) ====================
  _buildBariSaxophonist() {
    // Stage Right (viewer's Left when looking at stage from bar): local +X
    const rig = createCharacterRig({
      gender: "man",
      skinColor: 0xf5cfa8,
      hairColor: 0x3b2a1c,
      topColor: 0x1b2d4f, // Sharp midnight-blue jazz suit jacket w/ gold lapel
      bottomColor: 0x191c26,
      shoeColor: 0x15151a,
      seed: 303,
      noHat: true
    });
    this._addCoolShades(rig);

    // Classic jazz fedora / trilby hat on the Bari Sax player!
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 12), this.matBlack);
    hatBrim.position.set(0, 0.34, 0);
    rig.head.add(hatBrim);
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.13, 10), this.matBlack);
    hatCrown.position.set(0, 0.41, 0);
    rig.head.add(hatCrown);
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.162, 0.03, 10), this.matBrass);
    hatBand.position.set(0, 0.365, 0);
    rig.head.add(hatBand);

    const basePos = new THREE.Vector3(2.15, 0, 0.55);
    rig.root.position.copy(basePos);
    rig.root.rotation.y = -0.26; // Angled slightly inward toward center
    this.root.add(rig.root);

    // Build UNMISTAKABLE BIG GOLDEN BARITONE SAXOPHONE!
    // Signature features: coiled upper "pigtail" neck crook, long thick brass body,
    // deep low-A bottom U-bow down past the hip, huge upturned flared brass bell, pearl keys!
    const sax = new THREE.Group();
    sax.position.set(0.08, 0.22, 0.26);
    rig.torso.add(sax);

    // Black ebonite mouthpiece angled up toward player's mouth
    const mouthpiece = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.14, 6), this.matBlack);
    mouthpiece.position.set(-0.04, 0.43, -0.08);
    mouthpiece.rotation.x = 0.75;
    mouthpiece.rotation.z = -0.18;
    sax.add(mouthpiece);

    // Signature BARI SAX coiled upper neck loop ("pigtail" crook)!
    const neckLoop = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.026, 8, 14), this.matBrassBright);
    neckLoop.position.set(0.01, 0.34, 0.01);
    neckLoop.rotation.y = Math.PI / 2;
    sax.add(neckLoop);

    // Thick gleaming brass main body tube descending past the hip!
    const mainTube = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.068, 0.78, 10), this.matBrass);
    mainTube.position.set(0.03, -0.05, 0.02);
    mainTube.rotation.z = 0.08;
    sax.add(mainTube);

    // Row of gleaming key cups / pearl buttons down the front of the body tube
    for (let k = 0; k < 6; k++) {
      const key = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 7), this.matBrassBright);
      key.rotation.x = Math.PI / 2;
      key.position.set(0.01 + k * 0.006, 0.16 - k * 0.09, 0.075);
      sax.add(key);
    }

    // Deep Low-A bottom U-bow (curves forward and back up!)
    const bottomBow = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.066, 8, 14, Math.PI), this.matBrass);
    bottomBow.position.set(0.06, -0.42, 0.11);
    bottomBow.rotation.y = Math.PI / 2;
    bottomBow.rotation.z = Math.PI;
    sax.add(bottomBow);

    // Thick ascending bell bow rising in front of the main body!
    const bellTube = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.068, 0.56, 10), this.matBrass);
    bellTube.position.set(0.07, -0.14, 0.22);
    bellTube.rotation.x = 0.08;
    sax.add(bellTube);

    // HUGE flared golden Baritone Saxophone Bell!
    const bellFlare = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.085, 0.24, 14), this.matBrassBright);
    bellFlare.position.set(0.07, 0.22, 0.26);
    bellFlare.rotation.x = 0.26;
    sax.add(bellFlare);

    const bellRim = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.018, 6, 14), this.matBrassBright);
    bellRim.position.set(0.07, 0.33, 0.29);
    bellRim.rotation.x = Math.PI / 2 + 0.26;
    sax.add(bellRim);

    const bellInner = new THREE.Mesh(new THREE.CircleGeometry(0.165, 12), this.matBlack);
    bellInner.position.set(0.07, 0.32, 0.286);
    bellInner.rotation.x = -Math.PI / 2 + 0.26;
    sax.add(bellInner);

    // World-space anchor at the top of the bell for spawning floating musical notes!
    const bellTip = new THREE.Object3D();
    bellTip.position.set(0.07, 0.42, 0.34);
    sax.add(bellTip);

    this.saxist = {
      rig,
      sax,
      bellTip,
      basePos,
      baseYaw: -0.26
    };
  }

  _spawnMusicNote(worldPos, matIdx) {
    if (this.notes.length >= 12) return;
    const sp = new THREE.Sprite(this.noteMats[matIdx % this.noteMats.length].clone());
    sp.position.copy(worldPos);
    const s = 0.34 + Math.random() * 0.16;
    sp.scale.set(s, s, 1);
    this.scene.add(sp);
    this.notes.push({
      sprite: sp,
      age: 0,
      life: 1.55 + Math.random() * 0.5,
      baseX: worldPos.x,
      baseZ: worldPos.z,
      phase: Math.random() * Math.PI * 2,
      vy: 0.72 + Math.random() * 0.35
    });
  }

  // Called every frame from ManhattanWorld.updateLiveBand(dt, audioState, isPlayerInside)
  update(dt, audioState, isPlayerInside = true) {
    if (this.stageLight) this.stageLight.visible = !!isPlayerInside;
    if (!isPlayerInside && !(audioState && audioState.playing)) return;
    const playing = !!(audioState && audioState.playing);
    if (!playing) {
      this.fallbackClock += dt;
    }
    const songTime = playing ? audioState.time : this.fallbackClock;
    const sec = getPeterGunnSection(songTime);

    const bps = PETER_GUNN_BPM / 60; // ~2.067 beats/sec
    const beat = songTime * bps;
    const beatFrac = beat - Math.floor(beat);
    const eighth = beat * 2;
    const eighthFrac = eighth - Math.floor(eighth);
    const quarterSin = Math.sin(beat * Math.PI * 2);
    const halfSin = Math.sin(beat * Math.PI);
    const slowSway = Math.sin(beat * Math.PI * 0.5);

    // Blend live Web Audio FFT energy with musical section energy (so animations stay super punchy even at low vol/muted)
    const bass = playing && audioState.bass > 0.02 ? audioState.bass : (0.35 + 0.45 * Math.pow(1 - beatFrac, 3)) * sec.drums;
    const mid = playing && audioState.mid > 0.02 ? audioState.mid : (0.35 + 0.45 * Math.abs(halfSin)) * Math.max(sec.sax, sec.guitar);
    const high = playing && audioState.high > 0.02 ? audioState.high : (0.28 + 0.4 * Math.pow(1 - eighthFrac, 2)) * sec.drums;
    const energy = playing && audioState.energy > 0.02 ? audioState.energy : (bass + mid + high) / 3;

    // ==================== 1. ANIMATE DRUMMER ====================
    {
      const d = this.drummer;
      const dr = d.rig;
      const act = sec.drums;
      const isCountIn = sec.name === "count_in";
      const isFinale = sec.name === "finale";

      // Head bob + torso groove in the pocket!
      dr.head.rotation.x = 0.14 + Math.max(0, quarterSin) * 0.24 * act;
      dr.head.rotation.y = halfSin * 0.18 * act;
      dr.torso.rotation.x = 0.12 + bass * 0.12 * act;
      dr.torso.rotation.z = halfSin * 0.08 * act;

      if (isCountIn) {
        // Raising sticks and clicking "1 - 2 - 3 - 4!"
        const clickPulse = Math.pow(1 - beatFrac, 3);
        dr.armL.shoulder.rotation.set(-1.35 + clickPulse * 0.35, 0, -0.35 + clickPulse * 0.25);
        dr.armL.elbow.rotation.set(-0.9, 0, 0);
        dr.armR.shoulder.rotation.set(-1.35 + clickPulse * 0.35, 0, 0.35 - clickPulse * 0.25);
        dr.armR.elbow.rotation.set(-0.9, 0, 0);
      } else {
        // Right hand: crisp 8th-note ride/hi-hat drive (signature Peter Gunn pulse!)
        const rideHit = Math.pow(1 - eighthFrac, 2.6);
        dr.armR.shoulder.rotation.set(-0.92 - rideHit * 0.38 * act, 0, 0.28);
        dr.armR.elbow.rotation.set(-0.55 - rideHit * 0.55 * act, 0, 0);

        // Left hand: strong snare backbeat on beats 2 & 4 (plus crash smash on finale / big peaks!)
        const barBeat = beat % 4;
        const snarePhase = (barBeat >= 1 && barBeat < 2) ? (barBeat - 1) : (barBeat >= 3 ? (barBeat - 3) : 1);
        const snareHit = snarePhase < 1 ? Math.pow(1 - snarePhase, 3.2) : 0;
        const crashHit = isFinale && high > 0.55 ? 0.65 : 0;
        dr.armL.shoulder.rotation.set(-0.85 - (snareHit * 0.62 + crashHit) * act, 0, -0.22 - crashHit * 0.25);
        dr.armL.elbow.rotation.set(-0.62 - snareHit * 0.55 * act, 0, 0);

        if (crashHit > 0.3 || (high > 0.72 && act > 0.8)) {
          d.crashWobble = Math.min(1, d.crashWobble + dt * 5.5);
        }
      }

      // Kick drum pedal pump on beats 1 & 3 + live bass thump!
      const kickPulse = bass * act;
      dr.legR.hip.rotation.x = -1.25 - kickPulse * 0.16;
      dr.legR.knee.rotation.x = 1.25 + kickPulse * 0.16;
      const ks = 1 + kickPulse * 0.065;
      d.kickGroup.scale.set(ks, ks, 1 + kickPulse * 0.04);

      // Cymbal shimmer & wobble!
      d.crashWobble = Math.max(0, d.crashWobble - dt * 1.9);
      d.crashCymbal.rotation.x = Math.sin(songTime * 19) * 0.18 * d.crashWobble;
      d.crashCymbal.rotation.z = Math.cos(songTime * 15) * 0.14 * d.crashWobble;
      d.rideCymbal.rotation.x = Math.sin(songTime * 16) * 0.06 * act * (0.4 + high);
      d.hiHat.position.y = 1.03 + Math.pow(1 - eighthFrac, 3) * 0.025 * act;
    }

    // ==================== 2. ANIMATE ELECTRIC GUITARIST ====================
    {
      const g = this.guitarist;
      const gr = g.rig;
      const isSolo = sec.name === "guitar_solo";
      const act = sec.guitar;

      // Step slightly forward into the spotlight during guitar solos!
      const targetZ = g.basePos.z + (isSolo ? 0.42 : 0);
      g.rig.root.position.z += (targetZ - g.rig.root.position.z) * Math.min(1, dt * 3.5);
      gr.root.rotation.y = g.baseYaw + Math.sin(beat * Math.PI * 0.5) * (isSolo ? 0.24 : 0.10);

      // Rhythmic knee bounce & hip groove
      const bounce = Math.abs(Math.sin(beat * Math.PI)) * (isSolo ? 0.09 : 0.05) * act;
      gr.hips.position.y = 0.90 - bounce;
      gr.legL.hip.rotation.x = -bounce * 2.4;
      gr.legL.knee.rotation.x = bounce * 4.4;
      gr.legR.hip.rotation.x = -bounce * 2.4;
      gr.legR.knee.rotation.x = bounce * 4.4;

      // Lean back & lift guitar neck during hot blues/surf string-bend solos!
      const soloLean = isSolo ? (-0.18 - Math.max(0, Math.sin(beat * Math.PI * 0.5)) * 0.16 * (0.5 + mid)) : 0.04;
      gr.torso.rotation.x = soloLean + bass * 0.06;
      gr.torso.rotation.z = slowSway * (isSolo ? 0.18 : 0.09) * act;
      gr.head.rotation.x = isSolo ? (0.12 + Math.sin(beat * Math.PI * 2) * 0.26) : (0.08 + quarterSin * 0.14 * act);
      gr.head.rotation.y = slowSway * 0.22;

      // Tilt guitar body up dramatically on solo bends
      g.guitar.rotation.z = 0.28 + (isSolo ? 0.22 + mid * 0.18 : bass * 0.05);

      // Right arm: crisp 8th-note Peter Gunn picking & strumming!
      const strum = Math.sin(eighth * Math.PI * 2) * (isSolo ? 0.34 : 0.24) * act;
      gr.armR.shoulder.rotation.set(-0.78 + strum * 0.35, 0, -0.26);
      gr.armR.elbow.rotation.set(-0.95 + strum * 0.65, 0, -0.35);

      // Left arm: reaches up fretboard & slides up/down during riffs and high solo bends!
      const fretSlide = isSolo ? Math.sin(beat * Math.PI * 1.5) * 0.25 : Math.sin(beat * Math.PI) * 0.10;
      gr.armL.shoulder.rotation.set(-0.88 - fretSlide * 0.4, 0, 0.34 - fretSlide * 0.25);
      gr.armL.elbow.rotation.set(-0.85 + fretSlide * 0.3, 0, 0.22);
    }

    // ==================== 3. ANIMATE BARITONE SAXOPHONIST ====================
    {
      const s = this.saxist;
      const sr = s.rig;
      const isPlayingSax = sec.sax >= 0.7;
      const isSolo = sec.name === "sax_solo" || sec.name === "sax_theme" || sec.name === "sax_intro";

      // Step proudly forward into hero spotlight when blowing the big Peter Gunn bari sax melody/solo!
      const targetZ = s.basePos.z + (isPlayingSax ? 0.46 : -0.05);
      sr.root.position.z += (targetZ - sr.root.position.z) * Math.min(1, dt * 3.2);
      sr.root.rotation.y = s.baseYaw + Math.sin(beat * Math.PI * 0.5) * (isPlayingSax ? 0.28 : 0.14);

      // Deep groovy knee bend & side-to-side blues swagger!
      const dip = Math.abs(Math.sin(beat * Math.PI)) * (isPlayingSax ? 0.11 : 0.065);
      sr.hips.position.y = 0.90 - dip;
      sr.legL.hip.rotation.x = -dip * 2.5;
      sr.legL.knee.rotation.x = dip * 4.6;
      sr.legR.hip.rotation.x = -dip * 2.5 + (isPlayingSax ? 0.08 : 0);
      sr.legR.knee.rotation.x = dip * 4.6;

      if (isPlayingSax) {
        // WAILING ON THE BARI SAX: dramatic lean-back on big honks + rhythmic bell pumping!
        const wail = Math.max(0, Math.sin(beat * Math.PI * 0.5)) * (0.45 + mid * 0.85);
        const pump = Math.sin(beat * Math.PI * 2) * 0.12 * (0.5 + bass);
        sr.torso.rotation.x = -0.10 - wail * 0.26 + pump;
        sr.torso.rotation.z = slowSway * 0.20;
        sr.head.rotation.x = 0.16 - wail * 0.14;
        sr.head.rotation.y = -slowSway * 0.12;

        // Saxophone tucked up to mouthpiece & pumping with the groove!
        s.sax.position.y = 0.22 + Math.abs(pump) * 0.15;
        s.sax.rotation.x = -0.08 - wail * 0.18 + pump * 0.5;
        s.sax.rotation.z = slowSway * 0.14;

        // Both hands gripping the upper & lower bari sax key stacks, fingers/wrists working!
        const fingerPump = Math.sin(eighth * Math.PI * 2) * 0.08;
        sr.armL.shoulder.rotation.set(-0.92 + fingerPump, 0, -0.25);
        sr.armL.elbow.rotation.set(-0.98 - fingerPump, 0, 0.32);
        sr.armR.shoulder.rotation.set(-0.62 - fingerPump, 0, 0.28);
        sr.armR.elbow.rotation.set(-0.82 + fingerPump, 0, -0.30);
      } else {
        // Resting between sax melodies (during Guitar Solos / Vamp): vibing & grooving with the band!
        sr.torso.rotation.x = 0.04 + quarterSin * 0.06;
        sr.torso.rotation.z = halfSin * 0.14;
        sr.head.rotation.x = 0.06 + Math.max(0, quarterSin) * 0.22;
        sr.head.rotation.y = -0.28 + slowSway * 0.18; // glancing over admiring the guitarist!

        // Lower sax slightly off mouth while dancing/grooving
        s.sax.position.y = 0.12;
        s.sax.rotation.x = 0.10;
        s.sax.rotation.z = halfSin * 0.12;

        sr.armL.shoulder.rotation.set(-0.65, 0, -0.18);
        sr.armL.elbow.rotation.set(-0.78, 0, 0.22);
        sr.armR.shoulder.rotation.set(-0.52, 0, 0.22);
        sr.armR.elbow.rotation.set(-0.68, 0, -0.22);
      }

      // Spawn glowing floating musical notes from the Bari Sax bell (or Guitar during guitar solo!)
      this.noteSpawnTimer -= dt;
      if (this.noteSpawnTimer <= 0 && (isSolo || sec.name === "finale" || sec.name === "outro")) {
        this.noteSpawnTimer = isSolo ? 0.52 : 0.78;
        const pos = new THREE.Vector3();
        if (sec.name === "guitar_solo") {
          this.guitarist.guitar.getWorldPosition(pos);
          pos.y += 0.35;
          this._spawnMusicNote(pos, 2); // electric cyan ♬
        } else {
          s.bellTip.getWorldPosition(pos);
          this._spawnMusicNote(pos, Math.random() < 0.65 ? 0 : 1); // golden ♫ & emerald ♪
        }
      }
    }

    // ==================== 4. STAGE LIGHTS, AMP CONES & FLOATING NOTES ====================
    // Spotlights flare brightly for whichever musician is featured!
    const spotScales = [
      0.85 + sec.guitar * 0.55 + high * 0.35, // viewer-right (guitar)
      0.85 + sec.drums * 0.45 + bass * 0.45,  // center-right
      0.85 + sec.drums * 0.45 + mid * 0.45,   // center-left
      0.85 + sec.sax * 0.65 + mid * 0.40      // viewer-left (bari sax hero!)
    ];
    for (let i = 0; i < this.spotMeshes.length; i++) {
      const sc = spotScales[i];
      this.spotMeshes[i].scale.set(sc, sc, 1);
    }

    // Footlight color warmth pulses with bass & energy
    const fl = 0.55 + energy * 0.45;
    this.footlightMat.color.setRGB(Math.min(1, 0.98 * fl + 0.18), Math.min(1, 0.78 * fl + 0.14), Math.min(1, 0.35 * fl + 0.08));

    // Dynamic stage spotlight follows the current soloist & pulses with the music!
    if (this.stageLight) {
      const targetLightX = sec.name === "guitar_solo" ? -1.8 : (sec.sax >= 0.7 ? 1.6 : 0);
      this.stageLight.position.x += (targetLightX - this.stageLight.position.x) * Math.min(1, dt * 4);
      this.stageLight.intensity = 22 + energy * 14;
      if (sec.name === "guitar_solo") {
        this.stageLight.color.setHex(0x8ae8ff);
      } else if (sec.sax >= 0.7) {
        this.stageLight.color.setHex(0xffd268);
      } else {
        this.stageLight.color.setHex(0x98ffba);
      }
    }

    // Vintage speaker cones physically thump with bass!
    const coneScale = 1 + bass * 0.16;
    for (const c of this.ampConeMeshes) {
      c.scale.set(coneScale, 1, coneScale);
    }

    // Animate floating music notes upward with gentle wave
    for (let i = this.notes.length - 1; i >= 0; i--) {
      const n = this.notes[i];
      n.age += dt;
      if (n.age >= n.life) {
        this.scene.remove(n.sprite);
        n.sprite.material.dispose();
        this.notes.splice(i, 1);
        continue;
      }
      const p = n.age / n.life;
      n.sprite.position.y += n.vy * dt;
      n.sprite.position.x = n.baseX + Math.sin(n.age * 4.2 + n.phase) * 0.22;
      n.sprite.material.opacity = p < 0.2 ? (p / 0.2) * 0.92 : (1 - p) * 0.92;
    }
  }
}
