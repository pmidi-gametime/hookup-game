// ============================================================================
// HOOKUP — Apartment Bed Comedy Minigames (Stylized Arcade Canvas 2D)
// 1. Man:   "Steaming Bun" timing game (Hot Dog into swaying steaming bun 3x -> mayo squirts!)
// 2. Woman: "Cucumber Wash" W/S rhythm game (starts slow, speeds up -> sparkling soap finish!)
// ============================================================================

const DRINK_VISUALS = {
  martini: { color: "#4e2a1e", foam: "#e8d2b5", label: "Espresso Martini" },
  old_fashioned: { color: "#d4731e", foam: "#ffd18c", label: "Old Fashioned" },
  velvet_shot: { color: "#ff4fd8", foam: "#ffc2f2", label: "Velvet Mezcal" },
  water: { color: "#7ce6ff", foam: "#e6fbff", label: "Club Soda & Lime" },
  stout: { color: "#2b1912", foam: "#f5ebd6", label: "O'Malley's Stout" },
  boilermaker: { color: "#e09c26", foam: "#fff2cc", label: "Midtown Boilermaker" },
  rocket_fuel: { color: "#43f07d", foam: "#ccffdc", label: "Mystery Top-Shelf" },
  coffee: { color: "#3d2214", foam: "#c79e79", label: "Diner Coffee" },
  espresso: { color: "#2b160c", foam: "#d49b63", label: "Double Espresso" },
  cold_brew: { color: "#331a0e", foam: "#e8d2b5", label: "Nitro Cold Brew" },
  cortado: { color: "#8c5b37", foam: "#f7ede0", label: "Oat Milk Cortado" },
  red_eye: { color: "#1c0d07", foam: "#c2864e", label: "Instant Sober Red Eye" }
};

function hexToCss(num) {
  return "#" + (num >>> 0).toString(16).padStart(6, "0");
}

export class HookupMinigame {
  constructor(dom, sfx, onComplete, onCancel) {
    this.dom = dom;
    this.sfx = sfx;
    this.onComplete = onComplete;
    this.onCancel = onCancel;
    this.canvas = dom.minigameCanvas;
    this.ctx = this.canvas.getContext("2d");
    // 2x Retina backing buffer (1080x720) with 540x360 logical coordinates -> razor-sharp at large screen sizes!
    this.logicalW = 540;
    this.logicalH = 360;
    this.canvas.width = this.logicalW * 2;
    this.canvas.height = this.logicalH * 2;

    this.active = false;
    this.mode = "man"; // "man" | "woman" | "drink"
    this.partnerName = "Date";
    this.buildingName = "Apartment";
    this.drinkData = null;
    this.extraMeta = null;
    this.playerAppearance = null;
    this.playerDrunk = 0;
    this.rafId = 0;
    this.lastTs = 0;
    this.state = null;

    this._onKeyDown = (e) => this._handleKey(e);
    this._onPointerDown = () => this._handleActionClick();
    this._onMouseMove = (e) => this._handleMouseMove(e);

    this.canvas.addEventListener("mousedown", this._onPointerDown);
    window.addEventListener("mousemove", this._onMouseMove);
  }

  isOpen() {
    return this.active;
  }

  start(gender, partnerName, buildingName) {
    this.mode = gender === "woman" ? "woman" : "man";
    this.partnerName = partnerName || "Your Date";
    this.buildingName = buildingName || "Midtown Apartment";
    this.drinkData = null;
    this.active = true;

    if (this.mode === "man") {
      this.dom.minigameTitle.textContent = "🌭 SPECIAL DELIVERY";
      this.dom.minigameHint.textContent = "Press [SPACE] or CLICK to slip the hot dog into the swaying steaming bun 3 times!";
      this._initHotDogState();
    } else {
      this.dom.minigameTitle.textContent = "🥒 SQUEAKY CLEAN RHYTHM";
      this.dom.minigameHint.textContent = "Wash the cucumber in rhythm! Move MOUSE UP/DOWN (or press [W] / [S]) — starts slow, gets faster!";
      this._initCucumberState();
    }

    this.dom.minigameOverlay.classList.remove("hidden");
    window.addEventListener("keydown", this._onKeyDown);
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame((ts) => this._tick(ts));
  }

  startThreesomeChampagne(partnerNames, buildingName) {
    this.mode = "threesome";
    this.partnerName = partnerNames || "Both Partners";
    this.buildingName = buildingName || "Midtown Apartment";
    this.drinkData = null;
    this.active = true;

    this.dom.minigameTitle.textContent = "🍾🍾 DOUBLE CHAMPAGNE POP (3-WAY!)";
    this.dom.minigameHint.textContent = "Keep BOTH bars in the gold ZONE for 6 seconds! Pump MOUSE UP/DOWN (Left) + Tap [SPACE] (Right)!";
    this._initChampagneState();

    this.dom.minigameOverlay.classList.remove("hidden");
    window.addEventListener("keydown", this._onKeyDown);
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame((ts) => this._tick(ts));
  }

  startDrinkPour(drink, playerAppearance, currentDrunk = 0, extraMeta = null) {
    this.mode = "drink";
    this.drinkData = drink || { id: "old_fashioned", name: "Midtown Old Fashioned", buzz: 0.25 };
    this.extraMeta = extraMeta;
    this.playerAppearance = playerAppearance || { gender: "man", skinColor: 0xe8b58a, hairColor: 0x1c1717, topColor: 0x263859 };
    this.playerDrunk = currentDrunk;
    this.active = true;

    this.dom.minigameTitle.textContent = extraMeta?.buddyNpc
      ? `🍻 YOUR TURN: ${this.drinkData.name.toUpperCase()} (vs. ${extraMeta.buddyNpc.name.toUpperCase()})`
      : `🍸 DRINK UP: ${this.drinkData.name.toUpperCase()}`;
    this.dom.minigameHint.textContent = "Move MOUSE UP to tilt the glass & pour into your mouth — move DOWN to ease off before spilling!";
    this._initDrinkState();

    this.dom.minigameOverlay.classList.remove("hidden");
    window.addEventListener("keydown", this._onKeyDown);
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame((ts) => this._tick(ts));
  }

  stop() {
    this.active = false;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener("keydown", this._onKeyDown);
    this.dom.minigameOverlay.classList.add("hidden");
  }

  _finish(skipped = false, extra = null) {
    const mode = this.mode;
    const pName = this.partnerName;
    const bName = this.buildingName;
    const drink = this.drinkData;
    const extraMeta = this.extraMeta;
    this.extraMeta = null;
    this.stop();
    if (this.onComplete) this.onComplete(pName, bName, skipped, { mode, drink, ...(extraMeta || {}), ...(extra || {}) });
  }

  // ==================== MINIGAME 1: HOT DOG & STEAMING BUN (3x SLIDE IN/OUT -> MAYO!) ====================
  _initHotDogState() {
    const W = this.logicalW;
    const H = this.logicalH;
    this.state = {
      phase: "aim", // aim | launch | miss | slip_in | slip_out | mayo | done
      t: 0,
      hitsDone: 0,
      hitsGoal: 3,
      bunPhase: 0,
      bunX: W / 2,
      bunY: 128,
      bunSpeed: 2.25,
      bunAmp: 155,
      dogX: W / 2,
      dogY: H - 92,
      dogTargetY: 128,
      slipProgress: 0,
      phaseTimer: 0,
      feedback: "",
      feedbackTimer: 0,
      steam: Array.from({ length: 14 }, (_, i) => ({
        ox: (Math.random() - 0.5) * 90,
        y: -Math.random() * 70,
        r: 8 + Math.random() * 12,
        spd: 24 + Math.random() * 20,
        phase: i * 0.7
      })),
      splatters: []
    };
  }

  _triggerHotDogLaunch() {
    const s = this.state;
    if (!s || s.phase !== "aim") return;
    s.phase = "launch";
    s.phaseTimer = 0;
    this.sfx.playWhoosh(1.1);
  }

  _spawnMayoSplatters() {
    const W = this.logicalW;
    const H = this.logicalH;
    const s = this.state;
    s.splatters = [];
    for (let i = 0; i < 18; i++) {
      const cx = W * 0.12 + Math.random() * W * 0.76;
      const cy = H * 0.12 + Math.random() * H * 0.70;
      const blobs = Array.from({ length: 6 }, () => ({
        ang: Math.random() * Math.PI * 2,
        dist: 11 + Math.random() * 30,
        r: 8 + Math.random() * 15
      }));
      s.splatters.push({
        x: cx,
        y: cy,
        r: 20 + Math.random() * 26,
        delay: i * 0.05,
        drip: 0,
        dripSpeed: 18 + Math.random() * 34,
        blobs
      });
    }
  }

  _updateHotDog(dt) {
    const s = this.state;
    const W = this.logicalW;
    const H = this.logicalH;
    s.t += dt;
    if (s.feedbackTimer > 0) s.feedbackTimer -= dt;

    // Animate rising bun steam
    for (const p of s.steam) {
      p.y -= p.spd * dt;
      if (p.y < -85) {
        p.y = 0;
        p.ox = (Math.random() - 0.5) * 90;
      }
    }

    if (s.phase === "aim") {
      s.bunPhase += dt * s.bunSpeed;
      s.bunX = W / 2 + Math.sin(s.bunPhase) * s.bunAmp;
      s.dogX = W / 2;
      s.dogY = H - 92;
    } else if (s.phase === "launch") {
      // Bun keeps swaying slightly as hot dog rushes upward!
      s.bunPhase += dt * s.bunSpeed;
      s.bunX = W / 2 + Math.sin(s.bunPhase) * s.bunAmp;
      s.dogY -= 580 * dt;
      if (s.dogY <= s.bunY + 78) {
        const diff = Math.abs(s.dogX - s.bunX);
        if (diff <= 48) {
          // HIT TARGET! Lock bun & smoothly slide hot dog inside!
          s.hitsDone++;
          s.phase = "slip_in";
          s.phaseTimer = 0;
          s.slipProgress = 0;
          s.dogX = s.bunX;
          s.feedback = s.hitsDone >= s.hitsGoal
            ? "3 / 3 — ALL THE WAY IN!! 🌭🔥"
            : `${s.hitsDone} / ${s.hitsGoal} — RIGHT ON TARGET! 🌭`;
          s.feedbackTimer = 1.4;
          this.sfx.playChime(true);
        } else {
          // Missed the opening!
          s.phase = "miss";
          s.phaseTimer = 0;
          s.feedback = "MISSED THE BUN! TRY AGAIN!";
          s.feedbackTimer = 1.1;
          this.sfx.playBoing();
        }
      }
    } else if (s.phase === "miss") {
      s.bunPhase += dt * s.bunSpeed;
      s.bunX = W / 2 + Math.sin(s.bunPhase) * s.bunAmp;
      s.phaseTimer += dt;
      s.dogY += 280 * dt;
      s.dogX += (s.dogX >= s.bunX ? 1 : -1) * 140 * dt;
      if (s.phaseTimer > 0.72) {
        s.phase = "aim";
        s.dogX = W / 2;
        s.dogY = H - 92;
      }
    } else if (s.phase === "slip_in") {
      s.phaseTimer += dt;
      const slideDur = s.hitsDone >= s.hitsGoal ? 1.25 : 0.9;
      s.slipProgress = Math.min(1, s.phaseTimer / slideDur);
      // Smoothly ease hot dog into the steaming bun
      const ease = 1 - Math.pow(1 - s.slipProgress, 2.2);
      s.dogY = (s.bunY + 78) - ease * 82;
      if (s.slipProgress >= 1) {
        if (s.hitsDone < s.hitsGoal) {
          // Slide back OUT of the bun for the next round!
          s.phase = "slip_out";
          s.phaseTimer = 0;
          s.slipOutStartX = s.dogX;
          s.feedback = s.hitsDone === 1
            ? "SLIDING OUT... GET READY FOR ROUND 2!"
            : "SLIDING OUT... ONE LAST TIME FOR THE FINALE!";
          s.feedbackTimer = 1.4;
        } else {
          // 3RD TIME'S THE CHARM — SPICY MAYO SQUIRT FINALE!!
          s.phase = "mayo";
          s.phaseTimer = 0;
          s.feedback = "🌶️ SPICY MAYO!! — 3 / 3 PERFECT FIT! ★";
          s.feedbackTimer = 2.4;
          this._spawnMayoSplatters();
          this.sfx.playSquirt();
          setTimeout(() => { if (this.active) this.sfx.playSquirt(); }, 220);
          setTimeout(() => { if (this.active) this.sfx.playSparkleWin(); }, 460);
        }
      }
    } else if (s.phase === "slip_out") {
      s.phaseTimer += dt;
      const holdDur = 0.16;
      const outDur = 0.78;
      if (s.phaseTimer > holdDur) {
        const p = Math.min(1, (s.phaseTimer - holdDur) / outDur);
        const ease = p * p * (3 - 2 * p); // smoothstep out of the bun & down to launch pad
        const deepY = s.bunY - 4;
        const launchY = H - 92;
        s.dogY = deepY + (launchY - deepY) * ease;
        // Once clear of the bun mouth, glide back to center launch position
        const centerBlend = Math.max(0, (p - 0.55) / 0.45);
        s.dogX = s.slipOutStartX + (W / 2 - s.slipOutStartX) * centerBlend;
        if (p >= 1) {
          // Speed up the swaying bun slightly each round!
          s.bunSpeed = s.hitsDone === 1 ? 2.95 : 3.65;
          s.phase = "aim";
          s.dogX = W / 2;
          s.dogY = launchY;
        }
      }
    } else if (s.phase === "mayo") {
      s.phaseTimer += dt;
      for (const sp of s.splatters) {
        if (s.phaseTimer > sp.delay) {
          sp.drip += sp.dripSpeed * dt;
        }
      }
      if (s.phaseTimer > 2.2) {
        s.phase = "done";
        this._finish(false);
      }
    }
  }

  _drawHotDog() {
    const ctx = this.ctx;
    const s = this.state;
    const W = this.logicalW;
    const H = this.logicalH;

    // Warm neon diner backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1c102b");
    bg.addColorStop(1, "#0d0f1f");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Top 3-Hit Progress Tracker (1 / 3 -> 2 / 3 -> 3 / 3!)
    ctx.save();
    const pipW = 74;
    const pipGap = 12;
    const totalPipW = s.hitsGoal * pipW + (s.hitsGoal - 1) * pipGap;
    const startPipX = (W - totalPipW) / 2;
    for (let i = 0; i < s.hitsGoal; i++) {
      const done = i < s.hitsDone;
      const px = startPipX + i * (pipW + pipGap);
      ctx.fillStyle = done ? "rgba(67, 240, 125, 0.25)" : "rgba(255, 255, 255, 0.08)";
      ctx.strokeStyle = done ? "#43f07d" : "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, 12, pipW, 26, 9);
      ctx.fill();
      ctx.stroke();

      ctx.font = "900 13px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = done ? "#43f07d" : "#9ea8c7";
      ctx.fillText(done ? `🌭 #${i + 1} ✓` : `🌭 #${i + 1}`, px + pipW / 2, 25);
    }
    ctx.restore();

    // Subtle vertical center aim guide rail
    ctx.save();
    ctx.strokeStyle = "rgba(72, 229, 255, 0.25)";
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2, 120);
    ctx.lineTo(W / 2, H - 60);
    ctx.stroke();
    ctx.restore();

    // Alignment target indicator glow when bun crosses center!
    const aligned = Math.abs(s.bunX - W / 2) <= 44;
    if (s.phase === "aim") {
      ctx.fillStyle = aligned ? "rgba(67, 240, 125, 0.28)" : "rgba(255, 255, 255, 0.06)";
      ctx.beginPath();
      ctx.arc(W / 2, s.bunY, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = aligned ? "#43f07d" : "rgba(255,255,255,0.22)";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Rising steam wisps from the bun
    for (const p of s.steam) {
      const alpha = Math.max(0, 0.36 * (1 - Math.abs(p.y) / 85));
      ctx.fillStyle = `rgba(255, 248, 238, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.bunX + p.ox + Math.sin(s.t * 3 + p.phase) * 8, s.bunY - 30 + p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Compute dynamic bun spread (0 = snugly closed split-top bun, 1 = stretched wide around hot dog!)
    const dogTipY = s.dogY - 56;
    const bunBottomY = s.bunY + 46;
    const horizAligned = Math.abs(s.dogX - s.bunX) < 42 && s.phase !== "miss";
    let targetSpread = 0;
    if (s.phase === "mayo" || s.phase === "done") {
      targetSpread = 1;
    } else if (horizAligned && dogTipY < bunBottomY + 6) {
      const pen = Math.max(0, Math.min(1, (bunBottomY + 6 - dogTipY) / 76));
      targetSpread = Math.pow(pen, 0.72);
    }
    s.bunSpread = (s.bunSpread ?? 0) + (targetSpread - (s.bunSpread ?? 0)) * 0.32;
    const spread = Math.max(0, Math.min(1, s.bunSpread));
    const lipShift = spread * 17.5; // inner edge widens from ±3px (snugly closed) -> ±20.5px (hugging 38px hot dog!)
    const wedgeTilt = Math.sin(spread * Math.PI) * 0.085; // subtle flare as tip wedges bun open!

    // Back half of the steaming toasted bun (starts snug & widens cleanly with the lobes)
    ctx.save();
    ctx.translate(s.bunX, s.bunY);
    const backHalfW = 37 + lipShift;
    ctx.fillStyle = "#d99241";
    ctx.beginPath();
    ctx.roundRect(-backHalfW, -48, backHalfW * 2, 96, 32);
    ctx.fill();
    // Toasted golden interior slot (narrow seam when closed -> opens wide for hot dog!)
    const slotHalfW = 4 + lipShift;
    ctx.fillStyle = "#5c2e16";
    ctx.beginPath();
    ctx.roundRect(-slotHalfW, -42, slotHalfW * 2, 88, Math.min(22, slotHalfW + 4));
    ctx.fill();
    ctx.restore();

    // The grilled hot dog (slides right into the opening bun slot!)
    ctx.save();
    ctx.translate(s.dogX, s.dogY);
    // Hot dog body
    const dogGrad = ctx.createLinearGradient(-18, 0, 18, 0);
    dogGrad.addColorStop(0, "#b83b28");
    dogGrad.addColorStop(0.45, "#e85d3f");
    dogGrad.addColorStop(1, "#9e2d1d");
    ctx.fillStyle = dogGrad;
    ctx.beginPath();
    ctx.roundRect(-19, -56, 38, 112, 19);
    ctx.fill();
    // Glossy highlight & grill marks
    ctx.fillStyle = "rgba(255, 220, 195, 0.38)";
    ctx.beginPath();
    ctx.roundRect(-10, -44, 7, 86, 4);
    ctx.fill();
    ctx.strokeStyle = "rgba(70, 18, 10, 0.45)";
    ctx.lineWidth = 3;
    for (let gy = -32; gy <= 32; gy += 16) {
      ctx.beginPath();
      ctx.moveTo(-12, gy);
      ctx.lineTo(12, gy - 5);
      ctx.stroke();
    }
    ctx.restore();

    // Front bun halves (snugly closed together until hot dog slides in and spreads them apart!)
    const lobeW = 35;
    // Left bun half
    ctx.save();
    ctx.translate(s.bunX - (3 + lipShift), s.bunY);
    ctx.rotate(wedgeTilt);
    const bunGradL = ctx.createLinearGradient(-lobeW, 0, 0, 0);
    bunGradL.addColorStop(0, "#c77d2e");
    bunGradL.addColorStop(0.55, "#f2b866");
    bunGradL.addColorStop(1, "#e09b46");
    ctx.fillStyle = bunGradL;
    ctx.beginPath();
    ctx.roundRect(-lobeW, -44, lobeW, 88, 17);
    ctx.fill();
    ctx.fillStyle = "#fff3d1";
    [[-21, -24], [-15, -4], [-22, 18]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.ellipse(sx, sy, 3.2, 5.2, 0.35, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Right bun half
    ctx.save();
    ctx.translate(s.bunX + (3 + lipShift), s.bunY);
    ctx.rotate(-wedgeTilt);
    const bunGradR = ctx.createLinearGradient(0, 0, lobeW, 0);
    bunGradR.addColorStop(0, "#e09b46");
    bunGradR.addColorStop(0.45, "#f2b866");
    bunGradR.addColorStop(1, "#c77d2e");
    ctx.fillStyle = bunGradR;
    ctx.beginPath();
    ctx.roundRect(0, -44, lobeW, 88, 17);
    ctx.fill();
    ctx.fillStyle = "#fff3d1";
    [[16, -20], [21, 2], [15, 22]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.ellipse(sx, sy, 3.2, 5.2, -0.35, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // THICK CREAMY MAYO SQUIRT SPLATTERS & DRIPS ACROSS THE SCREEN!!
    if (s.phase === "mayo" || s.phase === "done") {
      for (const sp of s.splatters) {
        if (s.phaseTimer < sp.delay) continue;
        const grow = Math.min(1, (s.phaseTimer - sp.delay) * 9);
        ctx.save();
        // Warm creamy mayonnaise outer shadow rim so thick dollops pop cleanly
        ctx.fillStyle = "rgba(232, 224, 196, 0.96)";
        ctx.beginPath();
        ctx.arc(sp.x, sp.y + 2, (sp.r + 2) * grow, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(sp.x - sp.r * 0.28, sp.y, sp.r * 0.56, sp.drip * grow + 2, 9);
        ctx.fill();

        // Rich ivory-white mayo dollop & blobs
        ctx.fillStyle = "#fffdf2";
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * grow, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(sp.x - sp.r * 0.24, sp.y, sp.r * 0.48, sp.drip * grow, 8);
        ctx.fill();
        for (const b of sp.blobs) {
          ctx.beginPath();
          ctx.arc(sp.x + Math.cos(b.ang) * b.dist * grow, sp.y + Math.sin(b.ang) * b.dist * grow, b.r * grow, 0, Math.PI * 2);
          ctx.fill();
        }
        // Glossy wet mayo highlight sheen
        ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
        ctx.beginPath();
        ctx.arc(sp.x - sp.r * 0.26, sp.y - sp.r * 0.26, sp.r * 0.24 * grow, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Stylized "Spicy Mayo!" splash typography popping right over the mayo-splattered screen!
      const titleT = Math.max(0, s.phaseTimer - 0.16);
      if (titleT > 0) {
        const pop = Math.min(1, titleT * 5.2);
        const overshoot = pop < 0.7 ? (pop / 0.7) * 1.14 : (1.14 - ((pop - 0.7) / 0.3) * 0.14);
        const wobble = Math.sin(s.phaseTimer * 7.5) * 0.025;
        ctx.save();
        ctx.translate(W / 2, H / 2 - 4);
        ctx.rotate(-0.11 + wobble);
        ctx.scale(overshoot, overshoot);

        // Stylized bold brush/script display font
        ctx.font = 'italic 900 64px "Brush Script MT", "Marker Felt", "Comic Sans MS", "Trebuchet MS", cursive, sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineJoin = "round";

        // Deep chili-red drop shadow & thick outer outline
        ctx.shadowColor = "rgba(56, 8, 8, 0.88)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        ctx.strokeStyle = "#8f1111";
        ctx.lineWidth = 14;
        ctx.strokeText("Spicy Mayo!", 0, 0);

        // Fiery habanero-orange inner stroke
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        ctx.strokeStyle = "#ff5c1a";
        ctx.lineWidth = 6.5;
        ctx.strokeText("Spicy Mayo!", 0, 0);

        // Creamy golden-mayo gradient fill
        const grad = ctx.createLinearGradient(0, -34, 0, 34);
        grad.addColorStop(0, "#fffef6");
        grad.addColorStop(0.55, "#ffebb3");
        grad.addColorStop(1, "#ffae3d");
        ctx.fillStyle = grad;
        ctx.fillText("Spicy Mayo!", 0, 0);

        // Playful chili & sparkle accents framing the lettering
        ctx.font = "900 28px sans-serif";
        ctx.fillStyle = "#ff3b30";
        ctx.fillText("🌶️", -178, -24);
        ctx.fillText("🌶️", 174, 22);
        ctx.fillStyle = "#fff24c";
        ctx.fillText("✦", 162, -34);
        ctx.fillText("✦", -166, 30);
        ctx.restore();
      }
    }

    // Bottom prompt / feedback banner (strong shadow so it pops cleanly over ketchup splatters!)
    ctx.save();
    ctx.font = "900 18px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(8, 12, 24, 0.95)";
    ctx.shadowBlur = 10;
    if (s.feedbackTimer > 0) {
      ctx.fillStyle = "#fff24c";
      ctx.fillText(s.feedback, W / 2, H - 20, W - 28);
    } else if (s.phase === "aim") {
      ctx.fillStyle = aligned ? "#43f07d" : "#9ea8c7";
      ctx.fillText(
        aligned ? `NOW! PRESS [SPACE] OR CLICK! (${s.hitsDone + 1} / ${s.hitsGoal})` : `ROUND ${s.hitsDone + 1} / ${s.hitsGoal} — WAIT FOR ALIGNMENT...`,
        W / 2,
        H - 20,
        W - 28
      );
    }
    ctx.restore();
  }

  // ==================== MINIGAME 2: CUCUMBER WASH RHYTHM (W / S) ====================
  _initCucumberState() {
    this.state = {
      phase: "play", // play | sparkle | done
      t: 0,
      strokesDone: 0,
      strokesGoal: 14,
      expectedKey: "W", // alternates W (up) -> S (down) -> W -> S
      beatInterval: 0.84, // starts slow (~71 BPM), speeds up smoothly toward 0.35s (~170 BPM)!
      beatProgress: 0.55, // 0..1; sweet spot near 1.0 (or wrap 0.0)
      handY: 0.5,        // 0 (top) .. 1 (bottom)
      handTargetY: 0.78,
      handPulse: 0,
      lastMouseY: null,
      mouseStrokeAccum: 0,
      mouseStrokeCd: 0,
      feedback: "START SLOW — MOVE MOUSE UP or PRESS [W] ON THE BEAT!",
      feedbackColor: "#48e5ff",
      feedbackTimer: 2.2,
      doneTimer: 0,
      bubbles: [],
      foamSplatters: [],
      dirtSpots: Array.from({ length: 10 }, (_, i) => ({
        x: (Math.random() - 0.5) * 34,
        y: -95 + i * 20,
        r: 4 + Math.random() * 4
      }))
    };
  }

  _spawnSoapSplatters() {
    const W = this.logicalW;
    const H = this.logicalH;
    const s = this.state;
    s.foamSplatters = [];
    for (let i = 0; i < 22; i++) {
      const cx = W * 0.08 + Math.random() * W * 0.84;
      const cy = H * 0.08 + Math.random() * H * 0.78;
      const puffs = Array.from({ length: 7 }, () => ({
        ang: Math.random() * Math.PI * 2,
        dist: 12 + Math.random() * 34,
        r: 10 + Math.random() * 18
      }));
      s.foamSplatters.push({
        x: cx,
        y: cy,
        r: 22 + Math.random() * 28,
        delay: i * 0.045,
        drip: 0,
        dripSpeed: 20 + Math.random() * 36,
        puffs
      });
    }
  }

  _spawnSoapBubbles(cx, cy, count = 7) {
    const s = this.state;
    for (let i = 0; i < count; i++) {
      s.bubbles.push({
        x: cx + (Math.random() - 0.5) * 56,
        y: cy + (Math.random() - 0.5) * 26,
        vx: (Math.random() - 0.5) * 85,
        vy: -45 - Math.random() * 75,
        r: 5 + Math.random() * 10,
        life: 0.9 + Math.random() * 0.5
      });
    }
  }

  _handleCucumberKey(keyChar) {
    const s = this.state;
    if (!s || s.phase !== "play") return;

    const W = this.logicalW;
    const H = this.logicalH;
    const cucX = W * 0.44;
    const cucCenterY = H * 0.5;

    // Beat timing window: generous around beat peak (beatProgress >= 0.45 or <= 0.25)
    const distFromBeat = Math.min(Math.abs(1 - s.beatProgress), s.beatProgress);
    const rightDir = keyChar === s.expectedKey;

    if (rightDir && distFromBeat <= 0.44) {
      s.strokesDone++;
      s.handTargetY = keyChar === "W" ? 0.16 : 0.84;
      s.handPulse = 1.0;
      s.expectedKey = keyChar === "W" ? "S" : "W";
      // Reset beat phase smoothly so player can ride the accelerating tempo naturally!
      s.beatProgress = 0.05;
      // Start slow (0.84s) -> progressively speed up to 0.36s!
      const pct = s.strokesDone / s.strokesGoal;
      s.beatInterval = 0.84 - pct * 0.48;

      const isPerfect = distFromBeat <= 0.22;
      s.feedback = isPerfect
        ? (pct > 0.65 ? "🔥 BLAZING RHYTHM!!" : "✨ PERFECT STROKE!")
        : "🫧 NICE WASH!";
      s.feedbackColor = isPerfect ? "#43f07d" : "#48e5ff";
      s.feedbackTimer = 0.7;

      this.sfx.playBeatPop(s.strokesDone);
      this._spawnSoapBubbles(cucX, cucCenterY + (s.handTargetY - 0.5) * 160, isPerfect ? 10 : 6);

      if (s.strokesDone >= s.strokesGoal) {
        s.phase = "sparkle";
        s.doneTimer = 0;
        s.feedback = "🫧 FOAMY SQUEAKY CLEAN!! ★";
        s.feedbackColor = "#fff24c";
        s.feedbackTimer = 2.6;
        this._spawnSoapBubbles(cucX, cucCenterY, 32);
        this._spawnSoapSplatters();
        this.sfx.playSquirt();
        setTimeout(() => { if (this.active) this.sfx.playSquirt(); }, 210);
        setTimeout(() => { if (this.active) this.sfx.playSparkleWin(); }, 460);
      }
    } else {
      // Off-beat or wrong key — gentle bounce back without punishing reset!
      s.feedback = !rightDir
        ? `PRESS [${s.expectedKey}] ${s.expectedKey === "W" ? "UP ▲" : "DOWN ▼"}!`
        : "WAIT FOR THE BEAT RING!";
      s.feedbackColor = "#ff6b6b";
      s.feedbackTimer = 0.75;
      this.sfx.playBoing();
    }
  }

  _updateCucumber(dt) {
    const s = this.state;
    s.t += dt;
    if (s.feedbackTimer > 0) s.feedbackTimer -= dt;
    if (s.handPulse > 0) s.handPulse = Math.max(0, s.handPulse - dt * 4);
    if (s.mouseStrokeCd > 0) s.mouseStrokeCd = Math.max(0, s.mouseStrokeCd - dt);

    // Smooth fast hand slide up and down holding the cucumber
    s.handY += (s.handTargetY - s.handY) * Math.min(1, dt * 18);

    // Update floating soap bubbles
    for (let i = s.bubbles.length - 1; i >= 0; i--) {
      const b = s.bubbles[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0) s.bubbles.splice(i, 1);
    }

    if (s.phase === "play") {
      s.beatProgress += dt / s.beatInterval;
      if (s.beatProgress >= 1.28) {
        // Missed beat — gently wrap & keep rhythm ticking cleanly
        s.beatProgress = 0.08;
        s.feedback = `KEEP THE RHYTHM — PRESS [${s.expectedKey}]!`;
        s.feedbackColor = "#ffb838";
        s.feedbackTimer = 0.6;
      }
    } else if (s.phase === "sparkle") {
      s.doneTimer += dt;
      for (const sp of s.foamSplatters) {
        if (s.doneTimer > sp.delay) {
          sp.drip += sp.dripSpeed * dt;
        }
      }
      if (s.doneTimer > 2.3) {
        s.phase = "done";
        this._finish(false);
      }
    }
  }

  _drawCucumber() {
    const ctx = this.ctx;
    const s = this.state;
    const W = this.logicalW;
    const H = this.logicalH;

    // Bright bubbly kitchen-sink backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#102838");
    bg.addColorStop(1, "#0d1626");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle tile grid
    ctx.strokeStyle = "rgba(120, 220, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    const cucX = W * 0.42;
    const cucY = H * 0.5;
    const cucH = 235;
    const cleanPct = s.strokesDone / s.strokesGoal;

    // === FRESH GREEN CUCUMBER ===
    ctx.save();
    ctx.translate(cucX, cucY);
    const cGrad = ctx.createLinearGradient(-34, 0, 34, 0);
    cGrad.addColorStop(0, "#1f6e33");
    cGrad.addColorStop(0.42, "#46b856");
    cGrad.addColorStop(1, "#1a5929");
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.roundRect(-34, -cucH / 2, 68, cucH, 34);
    ctx.fill();

    // Subtle cucumber ridges & bright gloss highlight (gets shinier as you wash!)
    ctx.fillStyle = `rgba(210, 255, 220, ${0.22 + cleanPct * 0.35})`;
    ctx.beginPath();
    ctx.roundRect(-18, -cucH / 2 + 18, 11, cucH - 36, 6);
    ctx.fill();

    // Little garden dirt specks that wash away cleanly!
    const remainingDirt = Math.ceil((1 - cleanPct) * s.dirtSpots.length);
    ctx.fillStyle = "rgba(88, 60, 32, 0.65)";
    for (let i = 0; i < remainingDirt; i++) {
      const d = s.dirtSpots[i];
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sparkling clean stars when nearing completion
    if (cleanPct > 0.45) {
      ctx.fillStyle = "#fff8b0";
      const sparkleCount = Math.floor(cleanPct * 6);
      for (let i = 0; i < sparkleCount; i++) {
        const sy = -85 + i * 35;
        const sx = (i % 2 === 0 ? -24 : 24);
        const sc = 4 + Math.sin(s.t * 8 + i) * 3;
        ctx.beginPath();
        ctx.arc(sx, sy, sc, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // === ANIMATED HAND HOLDING & WASHING THE CUCUMBER (Moves smoothly UP & DOWN!) ===
    const handCenterY = (cucY - 82) + s.handY * 164;
    ctx.save();
    ctx.translate(cucX, handCenterY);
    const squash = 1 + s.handPulse * 0.08;
    ctx.scale(squash, 1 / squash);

    // Wrist & forearm entering cleanly from the left
    ctx.fillStyle = "#f0be97";
    ctx.beginPath();
    ctx.roundRect(-145, -18, 118, 36, 16);
    ctx.fill();

    // Soapy foam lather cuff around the cucumber
    ctx.fillStyle = "rgba(235, 250, 255, 0.85)";
    for (const [fx, fy, fr] of [[-28, -22, 12], [0, -24, 14], [28, -20, 11], [-26, 22, 11], [4, 24, 13], [28, 20, 10]]) {
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stylized wrapped fingers gripping across the front of the cucumber
    for (let fi = 0; fi < 4; fi++) {
      const fy = -21 + fi * 14;
      ctx.fillStyle = "#f2c39e";
      ctx.strokeStyle = "#c9926b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-36, fy - 6, 76, 12.5, 6);
      ctx.fill();
      ctx.stroke();
    }
    // Thumb wrapping on side
    ctx.fillStyle = "#ebb78f";
    ctx.beginPath();
    ctx.roundRect(-42, -26, 22, 16, 8);
    ctx.fill();
    ctx.restore();

    // Floating soap bubbles
    for (const b of s.bubbles) {
      ctx.save();
      ctx.strokeStyle = `rgba(180, 245, 255, ${Math.min(1, b.life)})`;
      ctx.fillStyle = `rgba(140, 235, 255, ${Math.min(0.32, b.life * 0.3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // === RIGHT-SIDE RHYTHM BEAT TRACKER ===
    const rx = W * 0.78;
    const ry = H * 0.48;
    const bpm = Math.round(60 / s.beatInterval);

    // Beat target circle
    const cueColor = s.expectedKey === "W" ? "#ff4fd8" : "#48e5ff";
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(rx, ry, 44, 0, Math.PI * 2);
    ctx.stroke();

    // Shrinking rhythm ring converging right onto the circle!
    const ringR = Math.max(40, 88 - Math.min(1.05, s.beatProgress) * 46);
    ctx.strokeStyle = cueColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(rx, ry, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Cue key label inside target circle
    ctx.fillStyle = cueColor;
    ctx.font = "900 32px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(s.expectedKey, rx, ry - 4);
    ctx.font = "800 12px Inter, Arial, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(s.expectedKey === "W" ? "▲ UP" : "▼ DOWN", rx, ry + 22);

    // Tempo & progress readout (clearly outside max ring radius!)
    ctx.fillStyle = "#ffb838";
    ctx.font = "800 13px Inter, Arial, sans-serif";
    ctx.fillText(`${bpm} BPM`, rx, ry - 102);
    ctx.fillStyle = "#cdd5ee";
    ctx.fillText(`${s.strokesDone} / ${s.strokesGoal} CLEAN`, rx, ry + 102);
    ctx.restore();

    // Cleanliness progress bar at top
    const barW = W - 80;
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.roundRect(40, 18, barW, 12, 6);
    ctx.fill();
    ctx.fillStyle = "#43f07d";
    ctx.beginPath();
    ctx.roundRect(40, 18, barW * cleanPct, 12, 6);
    ctx.fill();

    // WHITE FOAMY SOAP SUDS ALL OVER THE SCREEN AT FINISH!!
    if (s.phase === "sparkle" || s.phase === "done") {
      for (const sp of s.foamSplatters) {
        if (s.doneTimer < sp.delay) continue;
        const grow = Math.min(1, (s.doneTimer - sp.delay) * 9);
        ctx.save();
        // Soft pale cyan-white frothy shadow base
        ctx.fillStyle = "rgba(220, 245, 255, 0.92)";
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * grow, 0, Math.PI * 2);
        ctx.fill();
        // Slow foamy white drip running down the screen
        ctx.beginPath();
        ctx.roundRect(sp.x - sp.r * 0.28, sp.y, sp.r * 0.56, sp.drip * grow, 10);
        ctx.fill();
        // Thick pure-white bubbly foam puffs
        ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
        for (const pf of sp.puffs) {
          const px = sp.x + Math.cos(pf.ang) * pf.dist * grow;
          const py = sp.y + Math.sin(pf.ang) * pf.dist * grow;
          ctx.beginPath();
          ctx.arc(px, py, pf.r * grow, 0, Math.PI * 2);
          ctx.fill();
        }
        // Subtle iridescent soap bubble rims on the foam
        ctx.strokeStyle = "rgba(175, 232, 255, 0.65)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(sp.x - sp.r * 0.2, sp.y - sp.r * 0.15, sp.r * 0.42 * grow, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Bottom feedback line (with dark pill/shadow so it pops cleanly over white soap foam!)
    ctx.save();
    ctx.font = "900 19px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(8, 12, 24, 0.92)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = s.feedbackColor;
    ctx.fillText(s.feedback, W / 2, H - 22);
    ctx.restore();
  }

  // ==================== MINIGAME 3: MOUSE-TILT DRINK POURING ====================
  _initDrinkState() {
    const vis = DRINK_VISUALS[this.drinkData?.id] || DRINK_VISUALS.old_fashioned;
    this.state = {
      phase: "pour", // pour | done_wait | finished
      t: 0,
      mouseNormY: 0.82,  // bottom = upright (0 deg), top = tilted steep (112 deg)
      tiltDeg: 10,       // actual smoothed glass tilt angle in degrees
      liquidLeft: 1.0,   // 1.0 -> 0.0 inside glass
      drankPct: 0,       // 0..1 cleanly swallowed
      spilledPct: 0,     // 0..1 spilled on shirt!
      pourState: "idle", // idle | sweet | spill
      gulpSoundCd: 0,
      splashSoundCd: 0,
      doneTimer: 0,
      feedback: "MOVE MOUSE UP SLOWLY TO START POURING!",
      feedbackColor: "#48e5ff",
      vis,
      drops: [],
      shirtStains: []
    };
  }

  _handleMouseMove(e) {
    if (!this.active || !this.state) return;
    if (this.mode === "drink") {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.height <= 0) return;
      const ny = (e.clientY - rect.top) / rect.height;
      this.state.mouseNormY = Math.max(0, Math.min(1, ny));
    } else if (this.mode === "woman" && this.state.phase === "play") {
      const s = this.state;
      if (s.lastMouseY === null) {
        s.lastMouseY = e.clientY;
        return;
      }
      const dy = e.clientY - s.lastMouseY;
      s.lastMouseY = e.clientY;
      if (s.mouseStrokeCd > 0 || Math.abs(dy) < 1) return;

      // Reset accumulator on direction change so up/down mouse strokes feel crisp & natural
      if ((dy < 0 && s.mouseStrokeAccum > 0) || (dy > 0 && s.mouseStrokeAccum < 0)) {
        s.mouseStrokeAccum = 0;
      }
      s.mouseStrokeAccum += dy;

      const THRESH = 32;
      if (s.mouseStrokeAccum <= -THRESH && s.expectedKey === "W") {
        s.mouseStrokeAccum = 0;
        s.mouseStrokeCd = 0.14;
        this._handleCucumberKey("W");
      } else if (s.mouseStrokeAccum >= THRESH && s.expectedKey === "S") {
        s.mouseStrokeAccum = 0;
        s.mouseStrokeCd = 0.14;
        this._handleCucumberKey("S");
      }
    } else if (this.mode === "threesome" && this.state.phase === "shake") {
      const s = this.state;
      if (s.lastMouseY === null) {
        s.lastMouseY = e.clientY;
        return;
      }
      const dy = Math.abs(e.clientY - s.lastMouseY);
      s.lastMouseY = e.clientY;
      if (dy > 2) {
        s.leftPressure = Math.min(1, s.leftPressure + Math.min(0.065, dy * 0.0022));
        s.leftShake = Math.min(1, s.leftShake + 0.45);
      }
    }
  }

  _updateDrink(dt) {
    const s = this.state;
    const W = this.logicalW;
    const H = this.logicalH;
    s.t += dt;
    if (s.gulpSoundCd > 0) s.gulpSoundCd -= dt;
    if (s.splashSoundCd > 0) s.splashSoundCd -= dt;

    // Update falling droplets & splashes
    for (let i = s.drops.length - 1; i >= 0; i--) {
      const d = s.drops[i];
      d.vy += 520 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.life -= dt;
      if (d.life <= 0 || d.y > H + 10) s.drops.splice(i, 1);
    }

    if (s.phase === "done_wait") {
      s.doneTimer += dt;
      if (s.doneTimer > 1.35) {
        s.phase = "finished";
        const efficiency = Math.max(0.15, s.drankPct / Math.max(0.01, s.drankPct + s.spilledPct));
        this._finish(false, {
          drankPct: s.drankPct,
          spilledPct: s.spilledPct,
          cleanPour: s.spilledPct < 0.22,
          efficiency
        });
      }
      return;
    }

    // Target tilt from mouse Y: bottom edge (0.88) = 0 deg upright; top edge (0.12) = 112 deg fully tipped!
    const normTilt = Math.max(0, Math.min(1, (0.88 - s.mouseNormY) / 0.76));
    // Subtle drunk hand tremor makes pouring harder when buzzed!
    const tremor = (0.04 + this.playerDrunk * 0.16) * (Math.sin(s.t * 4.7) * 6 + Math.cos(s.t * 7.3) * 4);
    const targetDeg = Math.max(0, Math.min(115, normTilt * 112 + tremor));
    s.tiltDeg += (targetDeg - s.tiltDeg) * Math.min(1, dt * 13);

    // Dynamic physics: full glass pours at shallow angle (24°..54°); as it empties you must tilt steeper!
    const emptyProgress = 1 - s.liquidLeft; // 0 (full) -> 1 (empty)
    const minPourDeg = 22 + emptyProgress * 52; // 22° when full -> 74° near bottom
    const maxSafeDeg = minPourDeg + 27;         // 27° sweet-spot window!

    const geom = this._getDrinkGeometry(s.tiltDeg);
    const { mouthX, mouthY, rimX, rimY } = geom;

    if (s.liquidLeft > 0.005) {
      if (s.tiltDeg < minPourDeg) {
        s.pourState = "idle";
        s.feedback = "MOVE MOUSE UP TO POUR INTO YOUR MOUTH!";
        s.feedbackColor = "#9ea8c7";
      } else if (s.tiltDeg <= maxSafeDeg) {
        // SWEET SPOT — smooth stream straight into your mouth!
        s.pourState = "sweet";
        const rate = 0.32;
        const amt = Math.min(s.liquidLeft, rate * dt);
        s.liquidLeft -= amt;
        s.drankPct += amt;
        s.feedback = "GLUG GLUG... PERFECT POUR! 🍸";
        s.feedbackColor = "#43f07d";

        if (s.gulpSoundCd <= 0) {
          this.sfx.playGulp();
          s.gulpSoundCd = 0.24;
        }
        // Ballistic droplets arcing cleanly from glass rim directly into center of open mouth!
        const tFlight = 0.28;
        const dvx = (mouthX - rimX) / tFlight + (Math.random() - 0.5) * 12;
        const dvy = (mouthY - rimY - 0.5 * 520 * tFlight * tFlight) / tFlight;
        s.drops.push({
          x: rimX + (Math.random() - 0.5) * 3,
          y: rimY,
          vx: dvx,
          vy: dvy,
          r: 3.8 + Math.random() * 2.2,
          life: tFlight + 0.03,
          spill: false
        });
      } else {
        // TOO STEEP — GUSHING & SPILLING ALL OVER YOUR SHIRT!
        s.pourState = "spill";
        const excess = Math.min(1, (s.tiltDeg - maxSafeDeg) / 30);
        const totalAmt = Math.min(s.liquidLeft, (0.48 + excess * 0.35) * dt);
        const drankShare = totalAmt * 0.25;
        const spillShare = totalAmt * 0.75;
        s.liquidLeft -= totalAmt;
        s.drankPct += drankShare;
        s.spilledPct += spillShare;
        s.feedback = "💦 TOO FAST! YOU'RE SPILLING IT — MOVE MOUSE DOWN!";
        s.feedbackColor = "#ff4c65";

        if (s.splashSoundCd <= 0) {
          this.sfx.playSplash();
          s.splashSoundCd = 0.22;
        }
        // Wild spraying spill droplets missing mouth & staining shirt
        for (let k = 0; k < 2; k++) {
          s.drops.push({
            x: rimX + (Math.random() - 0.5) * 10,
            y: rimY,
            vx: -110 - Math.random() * 120 + (Math.random() - 0.5) * 90,
            vy: -30 + Math.random() * 60,
            r: 4.5 + Math.random() * 3.5,
            life: 0.65,
            spill: true
          });
        }
        if (s.shirtStains.length < 16 && Math.random() < 0.35) {
          s.shirtStains.push({
            x: mouthX - 42 + Math.random() * 88,
            y: H * 0.84 + Math.random() * 38,
            r: 6 + Math.random() * 10
          });
        }
      }
    }

    // Glass empty OR spilled too much -> finish!
    if (s.liquidLeft <= 0.005) {
      s.phase = "done_wait";
      s.doneTimer = 0;
      if (s.spilledPct < 0.22) {
        s.feedback = "★ CLEAN POUR! NOT A DROP WASTED!";
        s.feedbackColor = "#43f07d";
        this.sfx.playSparkleWin();
      } else if (s.spilledPct < 0.55) {
        s.feedback = "🍸 SLOPPY CHUG — GOT MOST OF IT DOWN!";
        s.feedbackColor = "#ffb838";
        this.sfx.playChime(true);
      } else {
        s.feedback = "💦 SPILLED HALF OF IT ON YOUR SHIRT!";
        s.feedbackColor = "#ff6b6b";
        this.sfx.playBoing();
      }
    }
  }

  _getDrinkGeometry(tiltDeg) {
    const W = this.logicalW;
    const H = this.logicalH;
    const headX = W * 0.30;
    const headY = H * 0.66;
    const headRot = -0.28;
    // Exact world coordinates of the rotated open mouth center (local 32, 16)!
    const mouthX = headX + 32 * Math.cos(headRot) - 16 * Math.sin(headRot);
    const mouthY = headY + 32 * Math.sin(headRot) + 16 * Math.cos(headRot);
    // Position glass pivot cleanly right & above the open mouth so pour NEVER crosses forehead or eye!
    const glassPivotX = mouthX + 94;
    const glassPivotY = mouthY - 82;
    const rad = -(tiltDeg * Math.PI) / 180;
    const rimX = glassPivotX + Math.cos(rad) * (-30) - Math.sin(rad) * (-56);
    const rimY = glassPivotY + Math.sin(rad) * (-30) + Math.cos(rad) * (-56);
    return { headX, headY, headRot, mouthX, mouthY, glassPivotX, glassPivotY, rad, rimX, rimY };
  }

  _drawDrink() {
    const ctx = this.ctx;
    const s = this.state;
    const W = this.logicalW;
    const H = this.logicalH;
    const app = this.playerAppearance || {};
    const isWoman = app.gender === "woman";
    const skin = hexToCss(app.skinColor ?? 0xe8b58a);
    const hair = hexToCss(app.hairColor ?? 0x1c1717);
    const top = hexToCss(app.topColor ?? 0x263859);

    // Warm neon bar backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1c122e");
    bg.addColorStop(1, "#0c0f1d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // === PLAYER CHARACTER HEAD TILTED BACK & OPEN MOUTH TARGET ===
    const geom = this._getDrinkGeometry(s.tiltDeg);
    const { headX, headY, headRot, mouthX, mouthY, glassPivotX, glassPivotY, rad, rimX, rimY } = geom;

    // Shirt / shoulders at bottom
    ctx.fillStyle = top;
    ctx.beginPath();
    ctx.roundRect(headX - 82, H * 0.78, 164, 96, 32);
    ctx.fill();

    // Visible wet drink stains on shirt if you spilled!
    ctx.fillStyle = s.vis.color;
    for (const st of s.shirtStains) {
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Neck & tilted-back cartoon head (profile facing right-upward!)
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(headRot);

    if (isWoman) {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.roundRect(-62, -52, 74, 118, 28);
      ctx.fill();
    }

    // Face
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.roundRect(-48, -54, 96, 102, 34);
    ctx.fill();

    // Hair top
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.roundRect(-52, -60, 98, 32, 18);
    ctx.fill();

    // Eye looking up at the glass!
    ctx.fillStyle = "#141724";
    ctx.beginPath();
    ctx.arc(16, -14, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(18, -17, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Rosy buzz cheeks
    ctx.fillStyle = `rgba(255, 82, 145, ${0.22 + this.playerDrunk * 0.5})`;
    ctx.beginPath();
    ctx.ellipse(4, 4, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Open mouth ready to catch the drink!
    const mouthOpen = s.pourState === "sweet" ? 18 : 13;
    ctx.fillStyle = "#5c1624";
    ctx.beginPath();
    ctx.ellipse(32, 16, 16, mouthOpen, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isWoman ? "#d93b6b" : "#9c4d42";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // === TILTING TRANSPARENT GLASS HELD CLEANLY ABOVE OPEN MOUTH ===
    if (s.pourState === "sweet" && s.liquidLeft > 0.01) {
      ctx.save();
      ctx.strokeStyle = s.vis.color;
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(rimX, rimY);
      ctx.quadraticCurveTo(mouthX + (rimX - mouthX) * 0.35, rimY + 14, mouthX, mouthY);
      ctx.stroke();
      ctx.strokeStyle = s.vis.foam;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    // Draw Glass & Dynamic Liquid Level inside
    ctx.save();
    ctx.translate(glassPivotX, glassPivotY);
    ctx.rotate(rad);

    // Clip interior of glass so liquid tilts horizontally with gravity!
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-28, -54, 56, 108, 10);
    ctx.clip();

    const liqH = 98 * s.liquidLeft;
    if (liqH > 1) {
      ctx.fillStyle = s.vis.color;
      ctx.fillRect(-30, 52 - liqH, 60, liqH + 8);
      // Foam / highlight cap
      ctx.fillStyle = s.vis.foam;
      ctx.fillRect(-30, 52 - liqH, 60, 7);
    }
    ctx.restore();

    // Glass rim & glossy walls
    ctx.strokeStyle = "rgba(215, 245, 255, 0.85)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-30, -56, 60, 112, 10);
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fillRect(-22, -48, 8, 96);
    ctx.restore();

    // Falling droplets & spill splashes
    for (const d of s.drops) {
      ctx.fillStyle = d.spill ? s.vis.color : s.vis.foam;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // === RIGHT-SIDE TILT SWEET-SPOT GAUGE ===
    const gx = W * 0.78;
    const gy = 68;
    const gw = 26;
    const gh = 200;

    // Background gauge bar (top = 115° too steep, bottom = 0° upright)
    ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
    ctx.beginPath();
    ctx.roundRect(gx, gy, gw, gh, 10);
    ctx.fill();

    // Dynamic green sweet-spot zone (moves upward as glass empties!)
    const emptyProgress = 1 - s.liquidLeft;
    const minPourDeg = 22 + emptyProgress * 52;
    const maxSafeDeg = minPourDeg + 27;
    const yFromDeg = (deg) => gy + gh - (Math.min(115, Math.max(0, deg)) / 115) * gh;

    const sweetTop = yFromDeg(maxSafeDeg);
    const sweetBot = yFromDeg(minPourDeg);
    ctx.fillStyle = "rgba(67, 240, 125, 0.55)";
    ctx.fillRect(gx + 2, sweetTop, gw - 4, Math.max(4, sweetBot - sweetTop));

    // Red spill danger zone above sweet spot
    ctx.fillStyle = "rgba(255, 76, 101, 0.42)";
    ctx.fillRect(gx + 2, gy + 2, gw - 4, Math.max(0, sweetTop - gy - 2));

    // Current tilt pointer needle
    const curY = yFromDeg(s.tiltDeg);
    ctx.fillStyle = s.pourState === "spill" ? "#ff4c65" : s.pourState === "sweet" ? "#43f07d" : "#ffffff";
    ctx.beginPath();
    ctx.roundRect(gx - 8, curY - 4, gw + 16, 8, 4);
    ctx.fill();

    // Labels for gauge
    ctx.font = "800 11px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ff788a";
    ctx.fillText("SPILL!", gx + gw / 2, gy - 10);
    ctx.fillStyle = "#9ea8c7";
    ctx.fillText("UPRIGHT", gx + gw / 2, gy + gh + 16);

    // Top Progress Bars: Drank vs Spilled
    ctx.textAlign = "left";
    ctx.font = "800 12px Inter, Arial, sans-serif";
    ctx.fillStyle = "#43f07d";
    ctx.fillText(`DRANK ${Math.round(s.drankPct * 100)}%`, 24, 24);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath(); ctx.roundRect(24, 30, 180, 10, 5); ctx.fill();
    ctx.fillStyle = "#43f07d";
    ctx.beginPath(); ctx.roundRect(24, 30, 180 * Math.min(1, s.drankPct), 10, 5); ctx.fill();

    ctx.fillStyle = "#ff6b6b";
    ctx.fillText(`SPILLED ${Math.round(s.spilledPct * 100)}%`, 224, 24);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath(); ctx.roundRect(224, 30, 140, 10, 5); ctx.fill();
    ctx.fillStyle = "#ff4c65";
    ctx.beginPath(); ctx.roundRect(224, 30, 140 * Math.min(1, s.spilledPct), 10, 5); ctx.fill();

    // Bottom feedback line
    ctx.font = "900 18px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = s.feedbackColor;
    ctx.fillText(s.feedback, W / 2, H - 18);
  }

  // ==================== MINIGAME 4: DOUBLE CHAMPAGNE POP (3-WAY!) ====================
  _initChampagneState() {
    // Randomize hold duration cleanly between 5.5s and 7.5s (5-8 seconds range!)
    const holdGoal = 5.5 + Math.floor(Math.random() * 5) * 0.5;
    this.state = {
      phase: "shake", // shake | popped | done
      t: 0,
      leftPressure: 0.12,   // 0..1 (mouse up/down shakes Left bottle)
      rightPressure: 0.12,  // 0..1 (Space / click shakes Right bottle)
      leftShake: 0,
      rightShake: 0,
      lastMouseY: null,
      bothReadyTimer: 0,
      holdGoal,
      lastHoldTickSec: 0,
      popTimer: 0,
      corkL: { x: 0, y: 0, vx: -70, vy: -520, rot: 0 },
      corkR: { x: 0, y: 0, vx: 70, vy: -540, rot: 0 },
      foamSplatters: [],
      confetti: [],
      feedback: `KEEP BOTH IN THE GOLD ZONE FOR ${holdGoal.toFixed(1)}s — MOUSE ↕ + [SPACE]!`,
      feedbackColor: "#ffb838"
    };
  }

  _shakeRightBottle() {
    const s = this.state;
    if (!s || s.phase !== "shake") return;
    s.rightPressure = Math.min(1, s.rightPressure + 0.13);
    s.rightShake = 1.0;
    this.sfx.playBeatPop(Math.round(s.rightPressure * 12));
  }

  _spawnChampagneExplosion() {
    const W = this.logicalW;
    const H = this.logicalH;
    const s = this.state;

    // 24 creamy golden-white champagne foam splatters & drips across the whole screen!
    s.foamSplatters = [];
    for (let i = 0; i < 24; i++) {
      const cx = W * 0.08 + Math.random() * W * 0.84;
      const cy = H * 0.08 + Math.random() * H * 0.78;
      const puffs = Array.from({ length: 6 }, () => ({
        ang: Math.random() * Math.PI * 2,
        dist: 12 + Math.random() * 32,
        r: 9 + Math.random() * 17
      }));
      s.foamSplatters.push({
        x: cx,
        y: cy,
        r: 20 + Math.random() * 26,
        delay: i * 0.04,
        drip: 0,
        dripSpeed: 22 + Math.random() * 36,
        puffs
      });
    }

    // Pink hearts & gold champagne confetti burst!
    s.confetti = [];
    const colors = ["#ff4fd8", "#ffd447", "#48e5ff", "#fff5cc", "#ff7be0"];
    for (let i = 0; i < 42; i++) {
      s.confetti.push({
        x: (i % 2 === 0 ? W * 0.30 : W * 0.70) + (Math.random() - 0.5) * 30,
        y: H * 0.34,
        vx: (Math.random() - 0.5) * 320,
        vy: -160 - Math.random() * 260,
        size: 8 + Math.random() * 10,
        color: colors[i % colors.length],
        isHeart: i % 3 === 0,
        rot: Math.random() * 6.28,
        vrot: (Math.random() - 0.5) * 10
      });
    }
  }

  _updateChampagne(dt) {
    const s = this.state;
    const W = this.logicalW;
    const H = this.logicalH;
    s.t += dt;
    s.leftShake = Math.max(0, s.leftShake - dt * 5.5);
    s.rightShake = Math.max(0, s.rightShake - dt * 5.5);

    if (s.phase === "shake") {
      // Natural pressure decay so you must actively juggle BOTH bottles throughout the 5-8s hold!
      s.leftPressure = Math.max(0, s.leftPressure - 0.16 * dt);
      s.rightPressure = Math.max(0, s.rightPressure - 0.16 * dt);

      const leftHot = s.leftPressure >= 0.78;
      const rightHot = s.rightPressure >= 0.78;

      if (leftHot && rightHot) {
        s.bothReadyTimer += dt;
        const leftSec = Math.max(0, s.holdGoal - s.bothReadyTimer);
        const curWholeSec = Math.floor(s.bothReadyTimer);
        if (curWholeSec > s.lastHoldTickSec) {
          s.lastHoldTickSec = curWholeSec;
          this.sfx.playBeatPop(8 + curWholeSec);
        }
        s.feedback = `🔥 HOLD BOTH FULL!! ${leftSec.toFixed(1)}s TO POP!!`;
        s.feedbackColor = "#43f07d";
        if (s.bothReadyTimer >= s.holdGoal) {
          s.phase = "popped";
          s.popTimer = 0;
          s.corkL = { x: W * 0.30, y: H * 0.30, vx: -85, vy: -520, rot: 0 };
          s.corkR = { x: W * 0.70, y: H * 0.30, vx: 85, vy: -540, rot: 0 };
          s.feedback = "🍾🍾 DOUBLE POP!! LEGENDARY 3-WAY!! ★";
          s.feedbackColor = "#fff24c";
          this._spawnChampagneExplosion();
          this.sfx.playCorkPop();
          setTimeout(() => { if (this.active) this.sfx.playCorkPop(); }, 140);
          setTimeout(() => { if (this.active) this.sfx.playSparkleWin(); }, 380);
        }
      } else {
        // Gentle bleed if one bottle drops out of the zone (keeps tension high without punishing resets!)
        s.bothReadyTimer = Math.max(0, s.bothReadyTimer - dt * 0.45);
        s.lastHoldTickSec = Math.floor(s.bothReadyTimer);
        if (leftHot && !rightHot) {
          s.feedback = "LEFT FULL! TAP [SPACE] FAST FOR RIGHT BOTTLE!";
          s.feedbackColor = "#48e5ff";
        } else if (!leftHot && rightHot) {
          s.feedback = "RIGHT FULL! PUMP MOUSE UP/DOWN FOR LEFT BOTTLE!";
          s.feedbackColor = "#ff4fd8";
        } else {
          s.feedback = `HOLD BOTH IN GOLD ZONE (${s.bothReadyTimer.toFixed(1)}s / ${s.holdGoal.toFixed(1)}s)`;
          s.feedbackColor = "#ffb838";
        }
      }
    } else if (s.phase === "popped") {
      s.popTimer += dt;
      // Fly corks off screen
      s.corkL.x += s.corkL.vx * dt;
      s.corkL.y += s.corkL.vy * dt;
      s.corkL.vy += 420 * dt;
      s.corkL.rot -= 12 * dt;

      s.corkR.x += s.corkR.vx * dt;
      s.corkR.y += s.corkR.vy * dt;
      s.corkR.vy += 420 * dt;
      s.corkR.rot += 12 * dt;

      for (const sp of s.foamSplatters) {
        if (s.popTimer > sp.delay) sp.drip += sp.dripSpeed * dt;
      }
      for (const c of s.confetti) {
        c.vy += 380 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.vrot * dt;
      }

      if (s.popTimer > 2.35) {
        s.phase = "done";
        this._finish(false, { isThreeWay: true });
      }
    }
  }

  _drawChampagneBottle(cx, cy, pressure, shakeAmt, popped, labelText, accentColor) {
    const ctx = this.ctx;
    const s = this.state;
    const isHot = pressure >= 0.78;

    const jitterX = (isHot ? Math.sin(s.t * 48) * 4 : 0) + (Math.random() - 0.5) * shakeAmt * 5;
    const jitterY = Math.sin(s.t * 28) * shakeAmt * 18;

    ctx.save();
    ctx.translate(cx + jitterX, cy + jitterY);
    ctx.rotate(Math.sin(s.t * 22) * shakeAmt * 0.14);

    // Bottle body (rich emerald champagne glass)
    const bGrad = ctx.createLinearGradient(-34, 0, 34, 0);
    bGrad.addColorStop(0, "#0c3d22");
    bGrad.addColorStop(0.42, "#1f7d47");
    bGrad.addColorStop(1, "#0a2e1a");
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.roundRect(-34, -15, 68, 128, 22);
    ctx.fill();

    // Bottle tapered neck
    ctx.beginPath();
    ctx.roundRect(-14, -78, 28, 72, 8);
    ctx.fill();

    // Gold foil neck wrap
    ctx.fillStyle = "#f2bf3d";
    ctx.beginPath();
    ctx.roundRect(-15, -78, 30, 34, 5);
    ctx.fill();

    // Cork (only drawn in neck before pop!)
    if (!popped) {
      ctx.fillStyle = "#e0b377";
      ctx.beginPath();
      ctx.roundRect(-12, -98, 24, 24, 6);
      ctx.fill();
      ctx.fillStyle = "#f7d7a3";
      ctx.beginPath();
      ctx.roundRect(-15, -102, 30, 10, 5);
      ctx.fill();
    }

    // Fancy neon-gold champagne label
    ctx.fillStyle = "#fff7de";
    ctx.beginPath();
    ctx.roundRect(-28, 16, 56, 52, 6);
    ctx.fill();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#1a1424";
    ctx.font = "900 10px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("MIDTOWN", 0, 35, 50);
    ctx.fillStyle = "#c92072";
    ctx.font = "900 10.5px Inter, Arial, sans-serif";
    ctx.fillText(labelText, 0, 54, 50);

    // Gloss highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    ctx.beginPath();
    ctx.roundRect(-22, -4, 9, 104, 4);
    ctx.fill();
    ctx.restore();
  }

  _drawChampagne() {
    const ctx = this.ctx;
    const s = this.state;
    const W = this.logicalW;
    const H = this.logicalH;

    // Penthouse party neon gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#240e38");
    bg.addColorStop(1, "#0d0f22");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Top Center 5-8s Dual-Hold Progress Bar!
    const holdPct = Math.min(1, s.bothReadyTimer / Math.max(0.1, s.holdGoal));
    const bothHot = s.leftPressure >= 0.78 && s.rightPressure >= 0.78;
    const hbW = W - 180;
    const hbX = (W - hbW) / 2;
    ctx.save();
    ctx.font = "900 12px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = bothHot ? "#43f07d" : "#ffd447";
    ctx.fillText(
      `HOLD BOTH FULL: ${Math.min(s.holdGoal, s.bothReadyTimer).toFixed(1)}s / ${s.holdGoal.toFixed(1)}s`,
      W / 2,
      20
    );
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.beginPath();
    ctx.roundRect(hbX, 26, hbW, 12, 6);
    ctx.fill();
    const barGrad = ctx.createLinearGradient(hbX, 0, hbX + hbW, 0);
    barGrad.addColorStop(0, "#ff4fd8");
    barGrad.addColorStop(0.5, "#ffd447");
    barGrad.addColorStop(1, "#43f07d");
    ctx.fillStyle = barGrad;
    if (holdPct > 0.005) {
      ctx.beginPath();
      ctx.roundRect(hbX, 26, Math.max(8, hbW * holdPct), 12, 6);
      ctx.fill();
    }
    ctx.restore();

    // Draw Twin Pressure Gauges (outer left & outer right)
    const drawGauge = (gx, pressure, title, color) => {
      const gy = 56;
      const gw = 24;
      const gh = 212;
      const hot = pressure >= 0.78;

      ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
      ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 10); ctx.fill();

      // Glowing Gold POP ZONE at top 22%
      const zoneH = gh * 0.22;
      ctx.fillStyle = hot ? "rgba(67, 240, 125, 0.45)" : "rgba(255, 200, 60, 0.35)";
      ctx.fillRect(gx + 2, gy + 2, gw - 4, zoneH);

      // Rising pressure fill
      const fillH = Math.max(4, (gh - 4) * pressure);
      ctx.fillStyle = hot ? "#43f07d" : color;
      ctx.beginPath();
      ctx.roundRect(gx + 3, gy + gh - 2 - fillH, gw - 6, fillH, 7);
      ctx.fill();

      ctx.font = "900 11px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = hot ? "#43f07d" : "#ffd447";
      ctx.fillText(hot ? "HOLD!" : "ZONE", gx + gw / 2, gy - 10);
      ctx.fillStyle = "#e0e6f8";
      ctx.fillText(title, gx + gw / 2, gy + gh + 18);
    };

    drawGauge(42, s.leftPressure, "MOUSE ↕", "#ff4fd8");
    drawGauge(W - 66, s.rightPressure, "SPACE", "#48e5ff");

    // Draw Both Shaking Champagne Bottles!
    const popped = s.phase === "popped" || s.phase === "done";
    this._drawChampagneBottle(W * 0.31, H * 0.56, s.leftPressure, s.leftShake, popped, "MOUSE ↕", "#ff4fd8");
    this._drawChampagneBottle(W * 0.69, H * 0.56, s.rightPressure, s.rightShake, popped, "[SPACE]", "#48e5ff");

    // Center "♥♥" & live circular hold-countdown ring!
    ctx.save();
    const ringX = W / 2;
    const ringY = H * 0.48;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ringX, ringY, 34, 0, Math.PI * 2);
    ctx.stroke();

    if (holdPct > 0.005) {
      ctx.strokeStyle = bothHot ? "#43f07d" : "#ffd447";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ringX, ringY, 34, -Math.PI / 2, -Math.PI / 2 + holdPct * Math.PI * 2);
      ctx.stroke();
    }

    ctx.font = "900 22px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = bothHot ? "#43f07d" : "#ff4fd8";
    ctx.fillText("♥♥", ringX, ringY - 6);
    ctx.font = "900 12px Inter, Arial, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(popped ? "POP!" : `${Math.max(0, s.holdGoal - s.bothReadyTimer).toFixed(1)}s`, ringX, ringY + 14);
    ctx.restore();

    // Flying Corks + Champagne Spray + Pink Hearts & Gold Confetti on Double Pop!
    if (popped) {
      [s.corkL, s.corkR].forEach((ck) => {
        ctx.save();
        ctx.translate(ck.x, ck.y);
        ctx.rotate(ck.rot);
        ctx.fillStyle = "#e8bc82";
        ctx.beginPath(); ctx.roundRect(-12, -12, 24, 24, 6); ctx.fill();
        ctx.restore();
      });

      // Foamy golden-white champagne splatters all over screen!
      for (const sp of s.foamSplatters) {
        if (s.popTimer < sp.delay) continue;
        const grow = Math.min(1, (s.popTimer - sp.delay) * 9);
        ctx.save();
        ctx.fillStyle = "rgba(255, 246, 212, 0.92)";
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r * grow, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.roundRect(sp.x - sp.r * 0.26, sp.y, sp.r * 0.52, sp.drip * grow, 10); ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
        for (const pf of sp.puffs) {
          ctx.beginPath();
          ctx.arc(sp.x + Math.cos(pf.ang) * pf.dist * grow, sp.y + Math.sin(pf.ang) * pf.dist * grow, pf.r * grow, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Pink hearts & confetti raining over the foam!
      for (const c of s.confetti) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        if (c.isHeart) {
          ctx.font = `900 ${Math.round(c.size * 1.6)}px Arial, sans-serif`;
          ctx.textAlign = "center";
          ctx.fillText("♥", 0, 0);
        } else {
          ctx.fillRect(-c.size / 2, -c.size / 3, c.size, c.size * 0.65);
        }
        ctx.restore();
      }
    }

    // Bottom status bar with strong shadow so it pops cleanly over champagne foam
    ctx.save();
    ctx.font = "900 16px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(8, 12, 24, 0.95)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = s.feedbackColor;
    ctx.fillText(s.feedback, W / 2, H - 18, W - 28);
    ctx.restore();
  }

  // ==================== INPUT & LOOP ====================
  _handleKey(e) {
    if (!this.active) return;
    if (e.code === "Escape") {
      e.preventDefault();
      this.stop();
      if (this.onCancel) this.onCancel();
      return;
    }
    if (this.mode === "man") {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        this._triggerHotDogLaunch();
      }
    } else if (this.mode === "woman") {
      if (e.code === "KeyW" || e.code === "ArrowUp") {
        e.preventDefault();
        this._handleCucumberKey("W");
      } else if (e.code === "KeyS" || e.code === "ArrowDown") {
        e.preventDefault();
        this._handleCucumberKey("S");
      }
    } else if (this.mode === "drink") {
      // Optional keyboard tilt fallback (W/Up tilts steeper, S/Down eases upright)
      if (e.code === "KeyW" || e.code === "ArrowUp") {
        this.state.mouseNormY = Math.max(0.05, this.state.mouseNormY - 0.08);
      } else if (e.code === "KeyS" || e.code === "ArrowDown") {
        this.state.mouseNormY = Math.min(0.95, this.state.mouseNormY + 0.08);
      }
    } else if (this.mode === "threesome") {
      if (e.code === "Space" || e.code === "Enter" || e.code === "KeyW") {
        e.preventDefault();
        this._shakeRightBottle();
      }
    }
  }

  _handleActionClick() {
    if (!this.active) return;
    if (this.mode === "man") {
      this._triggerHotDogLaunch();
    } else if (this.mode === "threesome") {
      this._shakeRightBottle();
    }
  }

  _tick(ts) {
    if (!this.active) return;
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;

    this.ctx.setTransform(2, 0, 0, 2, 0, 0);

    if (this.mode === "man") {
      this._updateHotDog(dt);
      this._drawHotDog();
    } else if (this.mode === "woman") {
      this._updateCucumber(dt);
      this._drawCucumber();
    } else if (this.mode === "threesome") {
      this._updateChampagne(dt);
      this._drawChampagne();
    } else {
      this._updateDrink(dt);
      this._drawDrink();
    }

    if (this.active) {
      this.rafId = requestAnimationFrame((nextTs) => this._tick(nextTs));
    }
  }
}
