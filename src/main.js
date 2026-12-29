import * as THREE from "three";
import { ManhattanWorld } from "./world.js?v=84";
import { createCharacterRig, animateCharacterRig, randomizeCharacterPart } from "./character.js?v=81";
import { TrafficSystem } from "./traffic.js?v=50";
import { NPCManager } from "./npcs.js?v=86";
import { SocialSystem, ALL_GIFTS_BY_ID, GIFTS_BY_GENDER } from "./social.js?v=68";
import { SoundFX } from "./audio.js?v=68";
import { HookupMinigame } from "./minigame.js?v=55";
import { CourtingSystem } from "./courting.js?v=85";
import { RelationshipSystem } from "./relationship.js?v=46";

// ============================================================================
// HOOKUP — Main Game Loop, 3rd-Person Camera, Drunk Warble Shader & Combat
// ============================================================================

const dom = {
  canvas: document.getElementById("gameCanvas"),
  bubbleLayer: document.getElementById("bubbleLayer"),
  impactLayer: document.getElementById("impactLayer"),
  slowMoBanner: document.getElementById("slowMoBanner"),
  slowMoTitle: document.getElementById("slowMoTitle"),
  slowMoSub: document.getElementById("slowMoSub"),
  blackoutOverlay: document.getElementById("blackoutOverlay"),
  blackoutText: document.getElementById("blackoutText"),
  hookupOverlay: document.getElementById("hookupOverlay"),
  hookupTitle: document.getElementById("hookupTitle"),
  hookupText: document.getElementById("hookupText"),
  hookupBonus: document.getElementById("hookupBonus"),
  hookupContinueBtn: document.getElementById("hookupContinueBtn"),
  minigameOverlay: document.getElementById("minigameOverlay"),
  minigameTitle: document.getElementById("minigameTitle"),
  minigameHint: document.getElementById("minigameHint"),
  minigameCanvas: document.getElementById("minigameCanvas"),
  testMinigameBtn: document.getElementById("testMinigameBtn"),
  testThreesomeBtn: document.getElementById("testThreesomeBtn"),
  testDrinkBtn: document.getElementById("testDrinkBtn"),
  testPhase1Btn: document.getElementById("testPhase1Btn"),
  testPhase2Btn: document.getElementById("testPhase2Btn"),
  testPhase3Btn: document.getElementById("testPhase3Btn"),
  relBanner: document.getElementById("relBanner"),
  relBannerText: document.getElementById("relBannerText"),
  tripBanner: document.getElementById("tripBanner"),
  tripBannerText: document.getElementById("tripBannerText"),
  relModal: document.getElementById("relModal"),
  relCard: document.getElementById("relCard"),
  relPhaseBadge: document.getElementById("relPhaseBadge"),
  relTitle: document.getElementById("relTitle"),
  relSub: document.getElementById("relSub"),
  relCloseBtn: document.getElementById("relCloseBtn"),
  relPlayerCanvas: document.getElementById("relPlayerCanvas"),
  relNpcCanvas: document.getElementById("relNpcCanvas"),
  relNpcName: document.getElementById("relNpcName"),
  relBondFill: document.getElementById("relBondFill"),
  relBondLabel: document.getElementById("relBondLabel"),
  relSanityWrap: document.getElementById("relSanityWrap"),
  relSanityFill: document.getElementById("relSanityFill"),
  relSanityLabel: document.getElementById("relSanityLabel"),
  relSpeech: document.getElementById("relSpeech"),
  relChoices: document.getElementById("relChoices"),
  marriedOverlay: document.getElementById("marriedOverlay"),
  marriedSub: document.getElementById("marriedSub"),
  marriedJoke: document.getElementById("marriedJoke"),
  marriedStats: document.getElementById("marriedStats"),
  marriedContinueBtn: document.getElementById("marriedContinueBtn"),
  titleScreen: document.getElementById("titleScreen"),
  pickManBtn: document.getElementById("pickManBtn"),
  pickWomanBtn: document.getElementById("pickWomanBtn"),
  startGameBtn: document.getElementById("startGameBtn"),
  saveResumeBox: document.getElementById("saveResumeBox"),
  saveSummaryText: document.getElementById("saveSummaryText"),
  continueSaveBtn: document.getElementById("continueSaveBtn"),
  newGameBtn: document.getElementById("newGameBtn"),
  avatarPreviewModal: document.getElementById("avatarPreviewModal"),
  avatarPreviewCanvas: document.getElementById("avatarPreviewCanvas"),
  avatarEyebrow: document.getElementById("avatarEyebrow"),
  avatarTraits: document.getElementById("avatarTraits"),
  avatarContinueBtn: document.getElementById("avatarContinueBtn"),
  avatarRandomizeBtn: document.getElementById("avatarRandomizeBtn"),
  hud: document.getElementById("hud"),
  locationName: document.getElementById("locationName"),
  locationSub: document.getElementById("locationSub"),
  dateBanner: document.getElementById("dateBanner"),
  dateBannerText: document.getElementById("dateBannerText"),
  statLaunches: document.getElementById("statLaunches"),
  statBestDist: document.getElementById("statBestDist"),
  statHookups: document.getElementById("statHookups"),
  statGifts: document.getElementById("statGifts"),
  buzzLabel: document.getElementById("buzzLabel"),
  buzzFill: document.getElementById("buzzFill"),
  fpsPill: document.getElementById("fpsPill"),
  timePill: document.getElementById("timePill"),
  promptPill: document.getElementById("promptPill"),
  promptText: document.getElementById("promptText"),
  minimapCanvas: document.getElementById("minimapCanvas"),
  dialogueModal: document.getElementById("dialogueModal"),
  dlgName: document.getElementById("dlgName"),
  dlgRole: document.getElementById("dlgRole"),
  dlgVibeFill: document.getElementById("dlgVibeFill"),
  dlgDrunkFill: document.getElementById("dlgDrunkFill"),
  dlgText: document.getElementById("dlgText"),
  dlgChoices: document.getElementById("dlgChoices"),
  courtingModal: document.getElementById("courtingModal"),
  courtPlayerBox: document.getElementById("courtPlayerBox"),
  courtNpcBox: document.getElementById("courtNpcBox"),
  courtPlayerCanvas: document.getElementById("courtPlayerCanvas"),
  courtNpcCanvas: document.getElementById("courtNpcCanvas"),
  courtPlayerName: document.getElementById("courtPlayerName"),
  courtNpcName: document.getElementById("courtNpcName"),
  courtNpcSub: document.getElementById("courtNpcSub"),
  courtOddsBadge: document.getElementById("courtOddsBadge"),
  courtVibeFill: document.getElementById("courtVibeFill"),
  courtDrunkFill: document.getElementById("courtDrunkFill"),
  courtSpeakerTag: document.getElementById("courtSpeakerTag"),
  courtSpeech: document.getElementById("courtSpeech"),
  courtChoices: document.getElementById("courtChoices"),
  courtQuickFightBtn: document.getElementById("courtQuickFightBtn"),
  courtQuickCloseBtn: document.getElementById("courtQuickCloseBtn"),
  barModal: document.getElementById("barModal"),
  barModalTitle: document.getElementById("barModalTitle"),
  barModalSub: document.getElementById("barModalSub"),
  drinkList: document.getElementById("drinkList"),
  closeBarModalBtn: document.getElementById("closeBarModalBtn"),
  pauseModal: document.getElementById("pauseModal"),
  resumeBtn: document.getElementById("resumeBtn"),
  saveNowBtn: document.getElementById("saveNowBtn"),
  sensSlider: document.getElementById("sensSlider"),
  invertYToggle: document.getElementById("invertYToggle"),
  muteToggle: document.getElementById("muteToggle"),
  cycleTimeBtn: document.getElementById("cycleTimeBtn"),
  soberUpBtn: document.getElementById("soberUpBtn"),
  backTitleBtn: document.getElementById("backTitleBtn"),
  toastStack: document.getElementById("toastStack"),
  chips: {
    lmb: document.getElementById("chipLmb"),
    rmb: document.getElementById("chipRmb"),
    kick: document.getElementById("chipKick"),
    duck: document.getElementById("chipDuck"),
    dodge: document.getElementById("chipDodge"),
    dance: document.getElementById("chipDance"),
    jump: document.getElementById("chipJump")
  }
};

// ---------------- THREE.JS RENDERER & POST-PROCESS DRUNK WARBLE ----------------
const renderer = new THREE.WebGLRenderer({ canvas: dom.canvas, antialias: false, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x262d52);
scene.fog = new THREE.FogExp2(0x262d52, 0.0038);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.35, 260);

// Offscreen render target (only used when Drunk Warble, Slow-Mo, or Hit Flash is active!)
let renderTarget = new THREE.WebGLRenderTarget(
  Math.max(320, Math.floor(window.innerWidth * 0.8)),
  Math.max(200, Math.floor(window.innerHeight * 0.8)),
  { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }
);

const postScene = new THREE.Scene();
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const postUniforms = {
  tDiffuse: { value: renderTarget.texture },
  uTime: { value: 0 },
  uDrunk: { value: 0 },
  uSlowMo: { value: 0 },
  uFlash: { value: 0 },
  uTrip: { value: 0 },
  uTripMode: { value: 0 } // 0 = Acid (classic), 1 = Shrooms (warm melt), 2 = Stardust (warp starbursts)
};

const postMat = new THREE.ShaderMaterial({
  uniforms: postUniforms,
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uDrunk;
    uniform float uSlowMo;
    uniform float uFlash;
    uniform float uTrip;
    uniform float uTripMode;
    varying vec2 vUv;

    vec3 hueShift(vec3 col, float angle) {
      const vec3 k = vec3(0.57735, 0.57735, 0.57735);
      float cosA = cos(angle);
      return col * cosA + cross(k, col) * sin(angle) + k * dot(k, col) * (1.0 - cosA);
    }

    void main() {
      vec2 uv = vUv;
      // Drunk screen warble: wavy sinusoidal underwater/liquor distortion + subtle tilt sway
      if (uDrunk > 0.01) {
        float w = uDrunk * uDrunk * 0.022 + uDrunk * 0.009;
        uv.x += sin(uv.y * 8.5 + uTime * 3.1) * w;
        uv.y += cos(uv.x * 6.5 + uTime * 2.4) * (w * 0.72);
        // Subtle zoom breathe
        vec2 centered = uv - 0.5;
        float zoom = 1.0 - sin(uTime * 1.8) * 0.025 * uDrunk;
        uv = clamp(centered * zoom + 0.5, 0.002, 0.998);
      }

      // Trip UV distortion (mode-specific!)
      if (uTrip > 0.005) {
        if (uTripMode < 0.5) {
          // MODE 0 — 5th Ave Neon Acid (EXACT classic trip!)
          float tw = uTrip * 0.0045;
          uv.x += sin(uv.y * 10.0 + uTime * 2.6) * tw;
          uv.y += cos(uv.x * 9.0 - uTime * 2.1) * tw;
        } else if (uTripMode < 1.5) {
          // MODE 1 — Midtown Cosmic Shrooms (deeper dreamy organic melting waves + slow breathe!)
          float tw = uTrip * 0.0135;
          uv.x += sin(uv.y * 7.2 + uTime * 2.0) * tw + cos(uv.x * 5.0 - uTime * 1.4) * (tw * 0.45);
          uv.y += cos(uv.x * 6.4 - uTime * 1.7) * (tw * 0.92);
        } else {
          // MODE 2 — Galactic Alley Stardust (crisp subtle electric warp-speed pulse!)
          vec2 c = uv - 0.5;
          float pulse = 1.0 - uTrip * (0.028 + 0.014 * sin(uTime * 5.2));
          uv = c * pulse + 0.5;
        }
        uv = clamp(uv, 0.002, 0.998);
      }

      vec3 col = texture2D(tDiffuse, uv).rgb;

      // Double-vision ghosting & RGB chromatic split when heavily intoxicated
      if (uDrunk > 0.18) {
        float split = (uDrunk - 0.15) * 0.012;
        float r = texture2D(tDiffuse, clamp(uv + vec2(split, 0.0), 0.002, 0.998)).r;
        float b = texture2D(tDiffuse, clamp(uv - vec2(split, 0.0), 0.002, 0.998)).b;
        vec3 ghost = texture2D(tDiffuse, clamp(uv + vec2(sin(uTime * 1.9) * split * 2.2, cos(uTime * 1.5) * split), 0.002, 0.998)).rgb;
        col = mix(col, vec3(r, col.g, b), 0.55);
        col = mix(col, ghost, clamp((uDrunk - 0.35) * 0.38, 0.0, 0.28));
      }

      // Psychedelic Trip Filter (3 distinct alley stash styles!)
      if (uTrip > 0.005) {
        vec2 fromC = uv - 0.5;
        float edge = length(fromC);

        if (uTripMode < 0.5) {
          // MODE 0 — 5th Ave Neon Acid (EXACT classic trip!)
          vec2 chromaOff = fromC * (0.011 * uTrip * (0.35 + edge));
          float cr = texture2D(tDiffuse, clamp(uv + chromaOff, 0.002, 0.998)).r;
          float cb = texture2D(tDiffuse, clamp(uv - chromaOff, 0.002, 0.998)).b;
          col = mix(col, vec3(cr, col.g, cb), 0.65 * uTrip);

          vec3 starburst = vec3(0.0);
          float baseAng = uTime * 0.22;
          for (int ax = 0; ax < 3; ax++) {
            float ang = baseAng + float(ax) * 1.0471975;
            vec2 dir = vec2(cos(ang), sin(ang) * 1.5);
            for (int st = 1; st <= 5; st++) {
              float f = float(st);
              vec2 delta = dir * (f * 0.0085);
              vec3 s1 = texture2D(tDiffuse, clamp(uv + delta, 0.002, 0.998)).rgb;
              vec3 s2 = texture2D(tDiffuse, clamp(uv - delta, 0.002, 0.998)).rgb;
              float b1 = smoothstep(0.48, 0.92, max(s1.r, max(s1.g, s1.b)));
              float b2 = smoothstep(0.48, 0.92, max(s2.r, max(s2.g, s2.b)));
              float falloff = exp(-f * 0.42);
              vec3 prism = 0.65 + 0.35 * cos(f * 0.95 + uTime * 2.6 + vec3(0.0, 2.094, 4.188));
              starburst += (s1 * b1 + s2 * b2) * falloff * prism;
            }
          }
          col += starburst * (0.38 * uTrip);

          float shiftAng = uTime * 0.68 + sin(vUv.x * 3.6 + uTime * 1.15) * 0.38 + cos(vUv.y * 3.1 - uTime * 0.85) * 0.26;
          vec3 shifted = hueShift(col, shiftAng);
          col = mix(col, shifted, 0.78 * uTrip);
          float luma = dot(col, vec3(0.299, 0.587, 0.114));
          col = mix(vec3(luma), col, 1.0 + uTrip * 1.28);
        } else if (uTripMode < 1.5) {
          // MODE 1 — Midtown Cosmic Shrooms (dreamy golden-emerald-rose melt + soft glowing halos!)
          vec2 drift = vec2(sin(uTime * 1.3), cos(uTime * 1.1)) * (0.011 * uTrip);
          vec3 trail = texture2D(tDiffuse, clamp(uv + drift, 0.002, 0.998)).rgb;
          col = mix(col, trail, 0.28 * uTrip);

          // Soft dreamy golden/pink light blooms & gentle 4-point halos
          vec3 bloom = vec3(0.0);
          float baseAng = 0.785 + sin(uTime * 0.5) * 0.2;
          for (int ax = 0; ax < 2; ax++) {
            float ang = baseAng + float(ax) * 1.570796;
            vec2 dir = vec2(cos(ang), sin(ang) * 1.5);
            for (int st = 1; st <= 4; st++) {
              float f = float(st);
              vec2 delta = dir * (f * 0.009);
              vec3 s1 = texture2D(tDiffuse, clamp(uv + delta, 0.002, 0.998)).rgb;
              vec3 s2 = texture2D(tDiffuse, clamp(uv - delta, 0.002, 0.998)).rgb;
              float b1 = smoothstep(0.45, 0.90, max(s1.r, max(s1.g, s1.b)));
              float b2 = smoothstep(0.45, 0.90, max(s2.r, max(s2.g, s2.b)));
              vec3 warmTint = mix(vec3(1.0, 0.78, 0.35), vec3(1.0, 0.45, 0.85), f * 0.24);
              bloom += (s1 * b1 + s2 * b2) * exp(-f * 0.45) * warmTint;
            }
          }
          col += bloom * (0.36 * uTrip);

          // Warm golden-rose-emerald organic palette shift & lush saturation
          float warmShift = sin(uTime * 0.42 + vUv.y * 2.2) * 0.62;
          vec3 warmCol = hueShift(col, warmShift) * vec3(1.12, 1.02, 0.92);
          col = mix(col, warmCol, 0.82 * uTrip);
          float luma = dot(col, vec3(0.299, 0.587, 0.114));
          col = mix(vec3(luma), col, 1.0 + uTrip * 1.15);
        } else {
          // MODE 2 — Galactic Alley Stardust (radial warp-speed edge streaks + blazing electric starbursts!)
          vec3 warpAccum = vec3(0.0);
          for (int rw = 1; rw <= 4; rw++) {
            float wf = float(rw) * 0.014 * uTrip * smoothstep(0.18, 0.72, edge);
            warpAccum += texture2D(tDiffuse, clamp(uv - fromC * wf, 0.002, 0.998)).rgb;
          }
          col = mix(col, warpAccum * 0.25, 0.45 * uTrip * smoothstep(0.20, 0.70, edge));

          vec2 chromaOff = fromC * (0.017 * uTrip * (0.4 + edge));
          float cr = texture2D(tDiffuse, clamp(uv + chromaOff, 0.002, 0.998)).r;
          float cb = texture2D(tDiffuse, clamp(uv - chromaOff, 0.002, 0.998)).b;
          col = mix(col, vec3(cr, col.g, cb), 0.78 * uTrip);

          // Giant blazing 6-point electric cyan/gold/violet cosmic starbursts!
          vec3 starburst = vec3(0.0);
          float baseAng = uTime * 0.48;
          for (int ax = 0; ax < 3; ax++) {
            float ang = baseAng + float(ax) * 1.0471975;
            vec2 dir = vec2(cos(ang), sin(ang) * 1.5);
            for (int st = 1; st <= 5; st++) {
              float f = float(st);
              vec2 delta = dir * (f * 0.0115);
              vec3 s1 = texture2D(tDiffuse, clamp(uv + delta, 0.002, 0.998)).rgb;
              vec3 s2 = texture2D(tDiffuse, clamp(uv - delta, 0.002, 0.998)).rgb;
              float b1 = smoothstep(0.42, 0.88, max(s1.r, max(s1.g, s1.b)));
              float b2 = smoothstep(0.42, 0.88, max(s2.r, max(s2.g, s2.b)));
              float falloff = exp(-f * 0.36);
              vec3 cosmicTint = mix(vec3(0.35, 0.95, 1.0), vec3(1.0, 0.35, 0.95), fract(f * 0.35 + uTime * 0.6));
              starburst += (s1 * b1 + s2 * b2) * falloff * cosmicTint;
            }
          }
          col += starburst * (0.50 * uTrip);

          // Electric cyber-ultraviolet hyper-saturation & punchy contrast
          float shiftAng = sin(uTime * 1.25) * 0.45 - 0.55;
          vec3 electric = hueShift(col, shiftAng) * vec3(0.95, 1.06, 1.18);
          col = mix(col, electric, 0.76 * uTrip);
          float luma = dot(col, vec3(0.299, 0.587, 0.114));
          col = mix(vec3(luma), col, 1.0 + uTrip * 1.38);
        }
        col = max(col, vec3(0.0));
      }

      // Vignette (warm magenta-amber when drunk, mode-tinted aura during trip, gold-red during slow-mo)
      float d = distance(vUv, vec2(0.5));
      if (uDrunk > 0.1) {
        float vig = smoothstep(0.42, 0.88, d) * uDrunk * 0.35;
        col = mix(col, vec3(0.28, 0.06, 0.25), vig);
      }
      if (uTrip > 0.01) {
        float tvig = smoothstep(0.46, 0.92, d) * uTrip * 0.32;
        vec3 aura = uTripMode < 0.5
          ? (0.5 + 0.5 * cos(uTime * 1.5 + vec3(0.0, 2.1, 4.2)))
          : uTripMode < 1.5
            ? vec3(0.95, 0.55, 0.25)
            : vec3(0.25, 0.85, 1.0);
        col = mix(col, aura * 0.35, tvig);
      }
      if (uSlowMo > 0.01) {
        float svig = smoothstep(0.35, 0.85, d) * uSlowMo * 0.55;
        col = mix(col, vec3(0.45, 0.16, 0.05), svig);
      }

      // Crisp punch impact flash
      col += vec3(1.0, 0.92, 0.75) * uFlash * 0.22;

      // Convert linear render-target color back to sRGB so brightness NEVER dims when post-processing activates!
      col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));

      gl_FragColor = vec4(col, 1.0);
    }
  `
});
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

// ---------------- 360° PROCEDURAL TIMELAPSE COSMIC SKY DOME (3 DISTINCT ALLEY TRIP SKIES!) ----------------
const _tripFogColAcid = new THREE.Color(0x28104a);
const _tripFogColShrooms = new THREE.Color(0x3a1c2e);
const _tripFogColStardust = new THREE.Color(0x0b163d);
const cosmicSkyUniforms = {
  uTime: { value: 0 },
  uAlpha: { value: 0 },
  uTripMode: { value: 0 }
};

const cosmicSkyMat = new THREE.ShaderMaterial({
  uniforms: cosmicSkyUniforms,
  side: THREE.BackSide,
  depthWrite: false,
  transparent: true,
  fog: false,
  vertexShader: `
    varying vec3 vDir;
    void main() {
      vDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform float uAlpha;
    uniform float uTripMode;
    varying vec3 vDir;

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.52;
      for (int i = 0; i < 4; i++) {
        v += amp * vnoise(p);
        p = p * 2.05 + vec2(13.7, 7.3);
        amp *= 0.5;
      }
      return v;
    }

    vec3 rotY(vec3 v, float a) {
      float c = cos(a);
      float s = sin(a);
      return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z);
    }

    vec3 drawGalaxy(vec3 d, vec3 center, vec3 coreCol, vec3 armCol, float spin, float radiusScale) {
      vec3 cDir = normalize(center);
      float facing = dot(d, cDir);
      if (facing < 0.15) return vec3(0.0);
      vec3 refUp = abs(cDir.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
      vec3 uAx = normalize(cross(refUp, cDir));
      vec3 vAx = cross(cDir, uAx);
      vec2 p = vec2(dot(d, uAx), dot(d, vAx)) / max(0.25, facing);
      p *= radiusScale;
      p.y *= 1.55;
      float r = length(p);
      float ang = atan(p.y, p.x);
      float core = exp(-r * 8.5);
      float spiral = pow(0.5 + 0.5 * cos(ang * 2.0 - log(r + 0.04) * 5.2 + spin), 2.4);
      float dust = fbm(p * 3.8 + vec2(spin * 0.2, -spin * 0.15));
      float arms = spiral * exp(-r * 2.3) * (0.55 + 0.85 * dust);
      float halo = exp(-r * 1.45) * 0.25;
      return coreCol * core * 1.65 + armCol * (arms * 1.35 + halo);
    }

    void main() {
      vec3 d = normalize(vDir);
      float elev = clamp(d.y, -0.1, 1.0);
      float skyMask = smoothstep(-0.08, 0.16, d.y);
      vec3 col = vec3(0.0);

      if (uTripMode < 0.5) {
        // MODE 0 — 5th Ave Neon Acid (EXACT classic timelapse clouds & galaxies!)
        vec3 zenithCol = vec3(0.03, 0.02, 0.12);
        vec3 horizonCol = vec3(0.22, 0.06, 0.34);
        col = mix(horizonCol, zenithCol, pow(clamp(elev, 0.0, 1.0), 0.55));

        vec3 celD = rotY(d, uTime * 0.16);
        vec2 nebUv = celD.xz / (max(celD.y, 0.06) + 0.42);
        float n1 = fbm(nebUv * 1.3 + vec2(uTime * 0.05, -uTime * 0.03));
        float n2 = fbm(nebUv * 2.4 - vec2(uTime * 0.04, uTime * 0.06));
        vec3 nebCol = mix(vec3(0.55, 0.10, 0.85), vec3(0.08, 0.78, 0.95), n2);
        nebCol = mix(nebCol, vec3(1.0, 0.28, 0.72), smoothstep(0.52, 0.85, n1));
        col += nebCol * smoothstep(0.36, 0.82, n1) * 0.72 * skyMask;

        col += drawGalaxy(celD, vec3(0.42, 0.62, -0.66), vec3(1.0, 0.92, 0.72), vec3(0.88, 0.35, 1.0), uTime * 0.85, 2.3) * skyMask;
        col += drawGalaxy(celD, vec3(-0.58, 0.56, 0.58), vec3(0.85, 0.96, 1.0), vec3(0.18, 0.88, 1.0), -uTime * 0.72, 2.7) * skyMask;
        col += drawGalaxy(celD, vec3(-0.18, 0.88, -0.44), vec3(1.0, 0.82, 0.95), vec3(1.0, 0.45, 0.25), uTime * 0.62, 3.1) * skyMask;

        vec2 starGrid = vec2(atan(celD.z, celD.x) * 26.0, asin(clamp(celD.y, -1.0, 1.0)) * 26.0);
        vec2 sgId = floor(starGrid);
        vec2 sgUv = fract(starGrid) - 0.5;
        float sr = hash21(sgId);
        if (sr > 0.78) {
          vec2 jitter = (vec2(hash21(sgId + 11.3), hash21(sgId + 27.9)) - 0.5) * 0.65;
          float sd = length(sgUv - jitter);
          float twinkle = 0.6 + 0.4 * sin(uTime * 7.5 + sr * 80.0);
          float star = smoothstep(0.11, 0.015, sd) * twinkle * skyMask;
          vec3 sTint = mix(vec3(0.75, 0.9, 1.0), vec3(1.0, 0.85, 0.65), fract(sr * 19.3));
          col += sTint * star * 1.35;
        }

        vec2 cloudUv = d.xz / (max(d.y, 0.08) + 0.32);
        float c1 = fbm(cloudUv * 1.35 + vec2(uTime * 0.42, uTime * 0.18));
        float c2 = fbm(cloudUv * 2.55 + vec2(uTime * 0.68, -uTime * 0.26));
        float cloudDensity = smoothstep(0.46, 0.80, c1 * 0.68 + c2 * 0.38) * smoothstep(0.02, 0.24, d.y);
        vec3 cloudBase = vec3(0.14, 0.08, 0.28);
        vec3 cloudRim = mix(vec3(1.0, 0.42, 0.82), vec3(0.32, 0.95, 1.0), c2);
        vec3 cloudCol = mix(cloudBase, cloudRim, smoothstep(0.38, 0.78, c2) * 0.85);
        col = mix(col, cloudCol, cloudDensity * 0.76);
      } else if (uTripMode < 1.5) {
        // MODE 1 — Midtown Cosmic Shrooms (Golden Sunset + Emerald/Pink Northern Lights Aurora + Billowing Clouds!)
        vec3 zenithCol = vec3(0.07, 0.04, 0.18);
        vec3 horizonCol = vec3(0.46, 0.16, 0.24);
        col = mix(horizonCol, zenithCol, pow(clamp(elev, 0.0, 1.0), 0.50));

        vec2 skyUv = d.xz / (max(d.y, 0.07) + 0.36);
        float wNoise = fbm(skyUv * 1.6 + vec2(uTime * 0.12, -uTime * 0.09));
        float ribbon1 = pow(0.5 + 0.5 * sin(skyUv.x * 3.4 + wNoise * 4.5 + uTime * 0.75), 3.0);
        float ribbon2 = pow(0.5 + 0.5 * cos(skyUv.y * 2.9 - wNoise * 3.8 + uTime * 0.58), 3.0);
        vec3 aurora = vec3(0.18, 0.95, 0.62) * ribbon1 * 0.85 + vec3(1.0, 0.42, 0.78) * ribbon2 * 0.72;
        col += aurora * smoothstep(0.06, 0.42, d.y) * 0.78;

        // Warm golden-rose drifting galaxy core
        vec3 celD = rotY(d, uTime * 0.09);
        col += drawGalaxy(celD, vec3(0.25, 0.74, -0.62), vec3(1.0, 0.94, 0.65), vec3(1.0, 0.48, 0.28), uTime * 0.45, 2.2) * skyMask;

        // Warm twinkling stars
        vec2 starGrid = vec2(atan(celD.z, celD.x) * 22.0, asin(clamp(celD.y, -1.0, 1.0)) * 22.0);
        vec2 sgId = floor(starGrid);
        vec2 sgUv = fract(starGrid) - 0.5;
        float sr = hash21(sgId);
        if (sr > 0.80) {
          float sd = length(sgUv);
          float star = smoothstep(0.12, 0.015, sd) * (0.65 + 0.35 * sin(uTime * 5.0 + sr * 50.0)) * skyMask;
          col += vec3(1.0, 0.92, 0.70) * star * 1.15;
        }

        // Lush sunset-lit billowing timelapse clouds
        float c1 = fbm(skyUv * 1.25 + vec2(uTime * 0.28, uTime * 0.14));
        float c2 = fbm(skyUv * 2.30 - vec2(uTime * 0.18, -uTime * 0.24));
        float cloudDensity = smoothstep(0.42, 0.78, c1 * 0.65 + c2 * 0.40) * smoothstep(0.01, 0.22, d.y);
        vec3 cloudBase = vec3(0.28, 0.11, 0.24);
        vec3 cloudRim = mix(vec3(1.0, 0.72, 0.32), vec3(1.0, 0.38, 0.68), c2);
        vec3 cloudCol = mix(cloudBase, cloudRim, smoothstep(0.32, 0.76, c2) * 0.92);
        col = mix(col, cloudCol, cloudDensity * 0.82);
      } else {
        // MODE 2 — Galactic Alley Stardust (HYPER-SPEED 2.6× Galaxies + Shooting Stars / Meteors + Electric Clouds!)
        vec3 zenithCol = vec3(0.01, 0.02, 0.09);
        vec3 horizonCol = vec3(0.08, 0.16, 0.38);
        col = mix(horizonCol, zenithCol, pow(clamp(elev, 0.0, 1.0), 0.45));

        vec3 celD = rotY(d, uTime * 0.42);
        vec2 nebUv = celD.xz / (max(celD.y, 0.05) + 0.38);
        float n1 = fbm(nebUv * 1.6 + vec2(uTime * 0.14, -uTime * 0.10));
        vec3 nebCol = mix(vec3(0.05, 0.65, 1.0), vec3(0.75, 0.15, 1.0), n1);
        col += nebCol * smoothstep(0.34, 0.80, n1) * 0.82 * skyMask;

        // 3 Giant Blazing Hyper-Speed Spiral Galaxies!
        col += drawGalaxy(celD, vec3(0.36, 0.65, -0.66), vec3(0.95, 1.0, 1.0), vec3(0.12, 0.92, 1.0), uTime * 1.9, 1.75) * skyMask;
        col += drawGalaxy(celD, vec3(-0.55, 0.58, 0.58), vec3(1.0, 0.92, 0.68), vec3(1.0, 0.28, 0.88), -uTime * 1.7, 1.95) * skyMask;
        col += drawGalaxy(celD, vec3(0.08, 0.88, 0.45), vec3(0.92, 0.96, 1.0), vec3(0.45, 0.55, 1.0), uTime * 1.5, 2.2) * skyMask;

        // Dense hyper-twinkling starfield
        vec2 starGrid = vec2(atan(celD.z, celD.x) * 32.0, asin(clamp(celD.y, -1.0, 1.0)) * 32.0);
        vec2 sgId = floor(starGrid);
        vec2 sgUv = fract(starGrid) - 0.5;
        float sr = hash21(sgId);
        if (sr > 0.72) {
          vec2 jitter = (vec2(hash21(sgId + 7.1), hash21(sgId + 19.3)) - 0.5) * 0.65;
          float sd = length(sgUv - jitter);
          float star = smoothstep(0.11, 0.012, sd) * (0.55 + 0.45 * sin(uTime * 12.0 + sr * 90.0)) * skyMask;
          col += mix(vec3(0.55, 0.95, 1.0), vec3(1.0, 0.82, 1.0), fract(sr * 13.7)) * star * 1.65;
        }

        // Streaking Shooting Stars / Meteors flashing rapidly across the sky!
        vec2 mUv = d.xz / (max(d.y, 0.12) + 0.30);
        vec2 mMove = mUv * 1.8 + vec2(uTime * 2.8, uTime * 1.4);
        vec2 mCell = floor(mMove);
        vec2 mLoc = fract(mMove) - 0.5;
        float mr = hash21(mCell);
        if (mr > 0.86) {
          float streak = exp(-abs(mLoc.y - mLoc.x * 0.5) * 28.0) * smoothstep(0.45, 0.0, abs(mLoc.x)) * skyMask;
          col += vec3(0.75, 0.98, 1.0) * streak * 2.2;
        }

        // Warp-speed electric timelapse clouds!
        vec2 cloudUv = d.xz / (max(d.y, 0.08) + 0.32);
        float c1 = fbm(cloudUv * 1.5 + vec2(uTime * 0.95, uTime * 0.42));
        float c2 = fbm(cloudUv * 2.8 + vec2(uTime * 1.35, -uTime * 0.55));
        float cloudDensity = smoothstep(0.52, 0.84, c1 * 0.65 + c2 * 0.38) * smoothstep(0.02, 0.24, d.y);
        vec3 cloudCol = mix(vec3(0.08, 0.12, 0.30), vec3(0.32, 0.95, 1.0), smoothstep(0.40, 0.78, c2));
        col = mix(col, cloudCol, cloudDensity * 0.65);
      }

      gl_FragColor = vec4(col, uAlpha);
    }
  `
});

const cosmicSkyMesh = new THREE.Mesh(new THREE.SphereGeometry(205, 32, 20), cosmicSkyMat);
cosmicSkyMesh.renderOrder = -10;
cosmicSkyMesh.frustumCulled = false;
cosmicSkyMesh.visible = false;
scene.add(cosmicSkyMesh);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderTarget.setSize(
    Math.max(320, Math.floor(window.innerWidth * 0.8)),
    Math.max(200, Math.floor(window.innerHeight * 0.8))
  );
});

// ---------------- LIGHTING & MANHATTAN ATMOSPHERE ----------------
// Only 2 lightweight directional/hemisphere lights + 1 single dynamic interior PointLight (60 FPS!)
const hemiLight = new THREE.HemisphereLight(0xc2d8ff, 0x5c4b70, 1.45);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffc68f, 1.35);
sunLight.position.set(55, 85, 42);
scene.add(sunLight);

const interiorLight = new THREE.PointLight(0xff9ee8, 0, 26, 1.3);
scene.add(interiorLight);

// Lighting presets: Dusk Neon (default — vibrant twilight Manhattan!), Night, Sunny Day
const TIME_MOODS = [
  { name: "DUSK NEON", bg: 0x262d52, fog: 0x262d52, fogDens: 0.0038, hemiSky: 0xc2d8ff, hemiGnd: 0x5c4b70, hemiInt: 1.65, sunCol: 0xffc68f, sunInt: 1.85, exp: 1.28 },
  { name: "MIDNIGHT", bg: 0x10162e, fog: 0x10162e, fogDens: 0.0048, hemiSky: 0x7694db, hemiGnd: 0x352b4a, hemiInt: 1.15, sunCol: 0x9bbaff, sunInt: 1.1, exp: 1.18 },
  { name: "BRIGHT DAY", bg: 0x74b3f0, fog: 0x92c7f5, fogDens: 0.0024, hemiSky: 0xe6f4ff, hemiGnd: 0x767580, hemiInt: 1.55, sunCol: 0xfff5dc, sunInt: 2.0, exp: 1.18 }
];
let timeMoodIdx = 1; // Default to MIDNIGHT (Night Time)!
let currentDay = 1;

function advanceToNextDay(announce = true) {
  currentDay++;
  const m = TIME_MOODS[timeMoodIdx];
  dom.timePill.textContent = `[T] ${m.name} · DAY ${currentDay}`;
  const woken = npcManager ? npcManager.wakePassedOutNpcs(currentDay) : [];
  if (typeof saveGame === "function") saveGame(true);
  if (announce) {
    if (woken.length > 0) {
      const marriedWoken = woken.find((n) => n.relStage === "married");
      if (marriedWoken) {
        showToast(`☀️ Good morning — Day ${currentDay}! Your spouse ${marriedWoken.name} woke up hungover and is running to find you! 💍🏃`);
      } else {
        const names = woken.map((n) => n.name).join(", ");
        showToast(`☀️ Good morning — Day ${currentDay}! ${names} finally woke up hungover!`);
      }
    } else {
      showToast(`☀️ Good morning — Day ${currentDay} in Manhattan!`);
    }
  }
}

function applyTimeMood(idx, allowDayAdvance = false) {
  const prevIdx = timeMoodIdx;
  timeMoodIdx = ((idx % TIME_MOODS.length) + TIME_MOODS.length) % TIME_MOODS.length;
  const m = TIME_MOODS[timeMoodIdx];
  scene.background.setHex(m.bg);
  scene.fog.color.setHex(m.fog);
  scene.fog.density = m.fogDens;
  hemiLight.color.setHex(m.hemiSky);
  hemiLight.groundColor.setHex(m.hemiGnd);
  hemiLight.intensity = m.hemiInt;
  sunLight.color.setHex(m.sunCol);
  sunLight.intensity = m.sunInt;
  renderer.toneMappingExposure = m.exp;
  dom.timePill.textContent = `[T] ${m.name} · DAY ${currentDay}`;
  // Cycling into BRIGHT DAY starts the next morning & wakes any passed-out NPCs!
  if (allowDayAdvance && timeMoodIdx === 2 && prevIdx !== 2) {
    advanceToNextDay(true);
  }
}
applyTimeMood(1, false);

// ---------------- BUILD WORLD, TRAFFIC, NPCS & AUDIO ----------------
const sfx = new SoundFX();
const world = new ManhattanWorld(scene);
const traffic = new TrafficSystem(scene);
const npcManager = new NPCManager(scene, world);

// ---------------- LOFT COUCH EASTER EGG: REAL-TIME NYC LIVE TV BROADCAST! ----------------
const tvRT = new THREE.WebGLRenderTarget(640, 360, {
  minFilter: THREE.LinearFilter,
  magFilter: THREE.LinearFilter
});
const tvLiveMat = new THREE.MeshBasicMaterial({ map: tvRT.texture });
const tvCam = new THREE.PerspectiveCamera(56, 640 / 360, 0.25, 160);
const tvInteriorLight = new THREE.PointLight(0xffd2a6, 0, 28, 1.5);
scene.add(tvInteriorLight);

let tvWatching = false;
let tvChannelIdx = 0; // 0: Velvet Tap, 1: O'Malley's, 2: Bleeker Cafe (60% indoor) | 3: 5th Ave, 4: Taxi Cam (40% street)
let tvChannelTimer = 0;
let tvChannelDuration = 10.0;
let tvWatchElapsed = 0;
let tvBreakingNpc = null;
let tvBreakingTimer = 0;
let tvCurrentLabel = "CH 1 · THE VELVET TAP — LIVE BAR CAM 🍸";

function pickNextTvChannel(prevIdx = -1) {
  // Exact 60% indoor (both bars + coffee shop) / 40% street mix, never repeating the exact same clip back-to-back!
  const indoorChs = [0, 1, 2];
  const streetChs = [3, 4];
  const wantIndoor = Math.random() < 0.60;
  let pool = (wantIndoor ? indoorChs : streetChs).filter((c) => c !== prevIdx);
  if (!pool.length) pool = wantIndoor ? indoorChs : streetChs;
  return pool[Math.floor(Math.random() * pool.length)];
}

function startWatchingTv() {
  if (!world.loftTvScreen || !world.loftCouchSeatPos) return;
  if (player.isRagdoll || player.action === "blackout" || player.action === "in_bed") return;
  tvWatching = true;
  tvWatchElapsed = 0;
  tvChannelTimer = 0;
  tvChannelDuration = 8.0 + Math.random() * 4.0;
  tvChannelIdx = pickNextTvChannel(-1);
  tvBreakingNpc = null;
  tvBreakingTimer = 0;
  player.pos.copy(world.loftCouchSeatPos);
  player.vel.set(0, 0, 0);
  player.yaw = 0;
  player.action = "sit_couch";
  player.actionTime = 0;
  world.loftTvScreen.material = tvLiveMat;
  sfx.playWhoosh(1.4);
  document.exitPointerLock?.();
  updateDateBanner();
}

function stopWatchingTv() {
  if (!tvWatching) return;
  tvWatching = false;
  tvBreakingNpc = null;
  tvBreakingTimer = 0;
  tvInteriorLight.intensity = 0;
  if (world.loftTvScreen && world.loftTvSkylineMat) {
    world.loftTvScreen.material = world.loftTvSkylineMat;
    world.loftTvScreen.visible = true;
  }
  if (world.loftCouchStandPos) {
    player.pos.copy(world.loftCouchStandPos);
  }
  player.vel.set(0, 0, 0);
  player.action = "none";
  player.actionTime = 0;
  sfx.playWhoosh(0.95);
  updateDateBanner();
  if (gameStarted && !isPaused) safePointerLock();
}

function updateAndRenderTvFeed(dt, now) {
  if (!tvWatching || !world.loftTvScreen) return;
  tvWatchElapsed += dt;
  tvChannelTimer += dt;
  const t = now * 0.001;

  // Check if any NPC is currently flying through the air after getting smashed by a cab -> BREAKING NEWS CUT!
  if (tvBreakingTimer > 0) {
    tvBreakingTimer -= dt;
    if (tvBreakingTimer <= 0) tvBreakingNpc = null;
  }
  if (!tvBreakingNpc) {
    const ragNpc = npcManager.npcs.find((n) => n.action === "ragdoll");
    if (ragNpc) {
      tvBreakingNpc = ragNpc;
      tvBreakingTimer = 3.0;
    }
  }

  // Hold on each live NYC clip for 8-12 seconds, then switch (60% bars/coffee shop, 40% street)!
  if (tvChannelTimer >= tvChannelDuration) {
    tvChannelTimer = 0;
    tvChannelDuration = 8.0 + Math.random() * 4.0;
    tvChannelIdx = pickNextTvChannel(tvChannelIdx);
  }

  let insideBarOrShop = null;
  if (tvBreakingNpc) {
    // 🚨 BREAKING NEWS: LIVE TAXI SMASH CAM FOLLOWING FLYING PEDESTRIAN (slow smooth orbit!)
    tvCurrentLabel = `🚨 BREAKING NEWS · ${tvBreakingNpc.name.toUpperCase()} SMASHED ON 5TH AVE!`;
    const p = tvBreakingNpc.pos;
    tvCam.position.set(p.x + Math.cos(t * 0.30) * 7.8, Math.max(2.6, p.y + 3.2), p.z + Math.sin(t * 0.30) * 7.8);
    tvCam.lookAt(p.x, p.y + 1.0, p.z);
  } else if (tvChannelIdx === 0) {
    // INDOOR (20%): The Velvet Tap — Live Neon Cocktail Lounge Flirting Cam!
    const b = world.buildings.find((x) => x.barId === "velvet");
    tvCurrentLabel = "CH 1 · THE VELVET TAP — LIVE BAR FLIRTING CAM 🍸";
    if (b) {
      insideBarOrShop = b;
      const pan = Math.sin(t * 0.16) * 2.4;
      tvCam.position.set(b.cx + 3.4, b.floor1Y + 2.5, b.cz + 6.4);
      tvCam.lookAt(b.cx - 2.2, b.floor1Y + 1.35, b.cz - 0.8 + pan);
    }
  } else if (tvChannelIdx === 1) {
    // INDOOR (20%): O'Malley's Dive — Live Peter Gunn Band & Bar Crowd Cam!
    const b = world.buildings.find((x) => x.barId === "omalleys");
    tvCurrentLabel = "CH 2 · O'MALLEY'S DIVE — LIVE BAND & BAR CAM 🎷";
    if (b) {
      insideBarOrShop = b;
      const pan = Math.sin(t * 0.18) * 1.9;
      tvCam.position.set(b.cx + pan, b.floor1Y + 2.2, b.cz + 1.4);
      tvCam.lookAt(b.cx - 0.1, b.floor1Y + 1.65, b.cz + 8.15);
    }
  } else if (tvChannelIdx === 2) {
    // INDOOR (20%): Bleeker Vinyl & Cafe — Live Vinyl & Coffee Shop Cam!
    const b = world.buildings.find((x) => x.id === "sw_vinyl");
    tvCurrentLabel = "CH 3 · BLEEKER VINYL & CAFE — LIVE CAM ☕🎵";
    if (b) {
      insideBarOrShop = b;
      const pan = Math.sin(t * 0.16) * 1.8;
      tvCam.position.set(b.cx + 3.2, b.floor1Y + 2.4, b.cz + 6.4);
      tvCam.lookAt(b.cx - 2.6, b.floor1Y + 1.25, b.cz + pan);
    }
  } else if (tvChannelIdx === 3) {
    // STREET (20%): 5th Ave & 42nd St Live Intersection / Yellow Cab Traffic Cam (slow cinematic orbit!)
    tvCurrentLabel = "CH 4 · 5TH AVE LIVE TRAFFIC & CROSSWALK CAM 🚕";
    const ang = t * 0.085;
    tvCam.position.set(Math.cos(ang) * 14.5, 4.6, Math.sin(ang) * 14.5);
    tvCam.lookAt(0, 1.3, 0);
  } else {
    // STREET (20%): Live Manhattan Taxi Hood / Chase Cam barreling down Midtown!
    tvCurrentLabel = "CH 5 · MIDTOWN YELLOW CAB DASHCAM 🚕💨";
    const taxi = traffic.cars.find((c) => c.alive && c.isTaxi) || traffic.cars[0];
    if (taxi) {
      const dir = taxi.vel.lengthSq() > 0.1 ? taxi.vel.clone().normalize() : new THREE.Vector3(0, 0, 1);
      tvCam.position.set(
        taxi.pos.x - dir.x * 5.2 + dir.z * 2.1,
        2.9,
        taxi.pos.z - dir.z * 5.2 - dir.x * 2.1
      );
      tvCam.lookAt(taxi.pos.x + dir.x * 8.5, 1.35, taxi.pos.z + dir.z * 8.5);
    }
  }

  // Light up indoor bar/shop briefly for the live TV feed!
  if (insideBarOrShop) {
    tvInteriorLight.position.set(insideBarOrShop.cx - 1.0, insideBarOrShop.floor1Y + 3.5, insideBarOrShop.cz + 1.0);
    tvInteriorLight.color.setHex(
      insideBarOrShop.barId === "velvet" ? 0xff9ae8
        : insideBarOrShop.barId === "omalleys" ? 0xffcf78
        : 0xffe8c2
    );
    tvInteriorLight.intensity = 30;
  } else {
    tvInteriorLight.intensity = 0;
  }

  // Render live Manhattan camera cleanly into the Loft 4K TV texture (hide TV mesh during offscreen pass!)
  world.loftTvScreen.visible = false;
  renderer.setRenderTarget(tvRT);
  renderer.render(scene, tvCam);
  renderer.setRenderTarget(null);
  world.loftTvScreen.visible = true;
}

// ---------------- PLAYER STATE (ALWAYS 3RD-PERSON!) ----------------
let selectedGender = "man";
let gameStarted = false;
let isPaused = false;
let mouseSensitivity = 1.0;
let invertY = true; // Default to Inverted Y-Axis!

const stats = {
  launches: 0,
  bestDist: 0,
  hookups: 0
};

const player = {
  gender: "man",
  pos: world.playerApt?.playerSpawnPos ? world.playerApt.playerSpawnPos.clone() : new THREE.Vector3(-9.6, 0.22, -8.8), // Starts inside YOUR Midtown Loft!
  vel: new THREE.Vector3(),
  yaw: 0,
  grounded: true,
  speed: 0,
  drunk: 0,               // 0..1
  tripTimer: 0,           // 30-second cosmic alley drug trip countdown!
  tripFade: 0,            // 0..1 smooth visual fade for psychedelic shader + galaxy sky
  tripType: "acid",       // acid | shrooms | stardust
  gifts: [],              // Purchased Midtown store gifts!
  storePurchaseDay: 0,    // Tracks the Day # of the player's 1/day store purchase!
  leadingStoreNpc: null,  // Superficial NPC currently leading player to a store item!
  action: "none",         // none | punch_left | punch_right | kick | duck | dodge | stumble_fall | get_up | ragdoll
  actionTime: 0,
  actionDur: 0.35,
  hitDealtThisSwing: false,
  wasDuckingTimer: 0,
  dodgeInvuln: 0,
  isRagdoll: false,       // true when launched by Car, NPC Punch, or Car Explosion!
  ragdollTime: 0,
  ragdollPeakY: 0,
  slowMoTimer: 0,         // exact real-time seconds of slow-mo remaining (2.0s max!)
  ragdollLabel: "TAXI SMASH!",
  ragdollSpin: new THREE.Vector3(),
  ragdollSpinVel: new THREE.Vector3(),
  bedRestTimer: 0,
  bedPartner: null,
  bedPartners: [],
  bedExitPos: null,
  blackoutPhase: "none", // none | crumple | wake
  blackoutTimer: 0,
  followingDate: null,
  drinkingBuddy: null,    // Same-gender buddy following you for turn-by-turn bar drinks!
  threesomeWaiter: null,  // 1st NPC waiting for you to bring back a 3rd!
  threesomeRecruit: null, // 2nd NPC following you back to the 1st NPC!
  aptPartners: [],        // 1 or 2 NPCs actively following you upstairs to an apartment!
  location: null,
  rig: null
};

function rebuildPlayerRig(gender, forcedSeed = null, forcedCustom = null) {
  if (player.rig) {
    scene.remove(player.rig.root);
  }
  player.gender = gender;
  const seed = Number.isFinite(forcedSeed) ? forcedSeed : Math.floor(Math.random() * 1000000);
  player.seed = seed;
  player.avatarCustom = (forcedCustom && typeof forcedCustom === "object") ? { ...forcedCustom } : {};
  // Randomized 3D character from the selected gender's full pool + any per-part Hair/Style/Shoes choices!
  player.rig = createCharacterRig({ gender, seed, ...player.avatarCustom });
  player.rig.root.position.copy(player.pos);
  scene.add(player.rig.root);
}
rebuildPlayerRig("man");

// Camera state (smooth 3rd-person orbit — starts facing across Your Midtown Loft!)
let camYaw = Math.PI;
let camPitch = 0.24;
let lastMouseX = null;
let lastMouseY = null;

function safePointerLock() {
  try {
    const res = dom.canvas.requestPointerLock?.();
    if (res && typeof res.catch === "function") res.catch(() => {});
  } catch (_) {}
}
let slowMoAlpha = 0;
let timeScale = 1.0;
let hitStopTimer = 0;
let screenShake = 0;
let flashAmount = 0;
let titleOrbitAngle = 0;
let hecklerCooldown = 6.0; // short grace period on start before first street heckler picks a fight!
let streetAmbushCooldown = 8.0; // grace period before random hostile street brawlers rush you!
let flirtApproachCooldown = 9.0; // spontaneous opposite-gender admirers walking up to hit on you!

// ---------------- 3D FLOATING WAVING HEARTS PARTICLE SYSTEM (BED SCENE) ----------------
function createHeartTexture() {
  const c = document.createElement("canvas");
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext("2d");
  ctx.font = "900 72px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#ff2eb8";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#ff4fd8";
  ctx.fillText("♥", 48, 52);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const heartTexture = createHeartTexture();
const bedHearts = []; // { sprite, mat, baseX, baseZ, y, age, maxAge, vy, waveAmp, waveFreq, phase, scale }
let bedHeartSpawnTimer = 0;
let bedHeartEmitLeft = 0;
const bedHeartOrigin = new THREE.Vector3();

function spawnOneBedHeart() {
  const mat = new THREE.SpriteMaterial({ map: heartTexture, transparent: true, opacity: 1, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  const bx = bedHeartOrigin.x + (Math.random() - 0.5) * 1.9;
  const bz = bedHeartOrigin.z + (Math.random() - 0.5) * 1.8;
  const by = bedHeartOrigin.y + 0.25 + Math.random() * 0.2;
  const scale = 0.28 + Math.random() * 0.22;
  sprite.position.set(bx, by, bz);
  sprite.scale.set(scale, scale, 1);
  scene.add(sprite);

  bedHearts.push({
    sprite,
    mat,
    baseX: bx,
    baseZ: bz,
    y: by,
    age: 0,
    maxAge: 1.7 + Math.random() * 0.7,
    vy: 0.95 + Math.random() * 0.45,
    waveAmp: 0.22 + Math.random() * 0.2,
    waveFreq: 4.0 + Math.random() * 2.5,
    phase: Math.random() * Math.PI * 2,
    scale
  });
}

function updateBedHearts(dt) {
  if (bedHeartEmitLeft > 0) {
    bedHeartEmitLeft = Math.max(0, bedHeartEmitLeft - dt);
    bedHeartSpawnTimer -= dt;
    if (bedHeartSpawnTimer <= 0) {
      spawnOneBedHeart();
      bedHeartSpawnTimer = 0.14;
    }
  }

  for (let i = bedHearts.length - 1; i >= 0; i--) {
    const h = bedHearts[i];
    h.age += dt;
    const p = h.age / h.maxAge;
    h.y += h.vy * dt;
    const waveX = Math.sin(h.age * h.waveFreq + h.phase) * h.waveAmp;
    const waveZ = Math.cos(h.age * (h.waveFreq * 0.7) + h.phase) * (h.waveAmp * 0.55);
    h.sprite.position.set(h.baseX + waveX, h.y, h.baseZ + waveZ);

    const grow = Math.min(1, h.age * 5) * (1 + p * 0.35);
    h.sprite.scale.set(h.scale * grow, h.scale * grow, 1);
    h.mat.opacity = p < 0.7 ? 1 : Math.max(0, 1 - (p - 0.7) / 0.3);

    if (p >= 1) {
      scene.remove(h.sprite);
      h.mat.dispose();
      bedHearts.splice(i, 1);
    }
  }
}

// ---------------- HELPERS: TOASTS & ARCADE IMPACT POPUPS ----------------
let _toastTimer = null;
function showToast(msg) {
  dom.toastStack.innerHTML = "";
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  dom.toastStack.appendChild(el);
  if (_toastTimer) clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => {
    el.remove();
    _toastTimer = null;
  }, 2600);
}

function spawnImpactPop(worldPos, text, color = "#fff24c") {
  const p = worldPos.clone().project(camera);
  if (p.z > 1) return;
  const sx = (p.x * 0.5 + 0.5) * window.innerWidth;
  const sy = (-p.y * 0.5 + 0.5) * window.innerHeight;
  const el = document.createElement("div");
  el.className = "impact-pop";
  el.textContent = text;
  el.style.left = `${sx}px`;
  el.style.top = `${sy}px`;
  el.style.color = color;
  dom.impactLayer.appendChild(el);
  setTimeout(() => el.remove(), 960);
}

function flashChip(key) {
  const chip = dom.chips[key];
  if (!chip) return;
  chip.classList.add("active");
  setTimeout(() => chip.classList.remove("active"), 180);
}

// ---------------- BED COMEDY MINIGAME & SOCIAL SYSTEM ----------------
let pendingHookupTarget = null;
let pendingCheatingLovers = null;

function startPostHookupBedRest(partnersInput, building) {
  const partners = Array.isArray(partnersInput)
    ? partnersInput.filter(Boolean)
    : partnersInput ? [partnersInput] : [];
  const isThreeWay = partners.length >= 2;

  const b = building || player.location?.building || world.buildings.find((x) => x.kind === "apartment");
  const bedX = b.cx - 6.5;
  const bedZ = b.cz - 4.8;
  const matY = b.floor2Y + 0.80;

  // Player lays in bed for 3 seconds with floating waving hearts, then gets up to walk around!
  // Partner(s) stay relaxing side-by-side in bed for 20 seconds!
  player.vel.set(0, 0, 0);
  player.isRagdoll = false;
  player.action = "in_bed";
  player.actionTime = 0;
  player.actionDur = 3.0;
  player.bedRestTimer = 3.0;
  player.bedPartners = partners;
  player.bedPartner = partners[0] || null;
  player.bedExitPos = new THREE.Vector3(bedX + 2.15, b.floor2Y + 0.05, bedZ + 0.4);
  // In a 3-way, player lies right in the middle flanked by both partners!
  player.pos.set(isThreeWay ? bedX : bedX - 0.52, matY, bedZ + 0.65);
  player.yaw = 0;
  player.drunk = Math.max(0, player.drunk - 0.25);

  // Trigger 3 seconds of floating waving hearts rising out of the bed (double burst for a 3-way!)
  bedHeartOrigin.set(bedX, matY, bedZ - 0.1);
  bedHeartEmitLeft = 3.0;
  bedHeartSpawnTimer = 0;
  for (let i = 0; i < (isThreeWay ? 10 : 5); i++) spawnOneBedHeart();

  const partnerOffsets = isThreeWay ? [-0.82, 0.82] : [0.52];
  partners.forEach((pNpc, idx) => {
    pNpc.vel.set(0, 0, 0);
    pNpc.action = "in_bed";
    pNpc.actionTime = 0;
    pNpc.actionDur = 20.0; // NPC partner(s) stay in bed for 20 seconds!
    pNpc.mood = pNpc.relStage === "married" ? "spouse_follow" : "chill";
    pNpc.hookedUp = true;
    pNpc.hookupCount = (pNpc.hookupCount || 0) + 1;
    pNpc.vibe = 100;
    pNpc.pos.set(bedX + (partnerOffsets[idx] ?? 0.52), matY, bedZ + 0.65);
    pNpc.yaw = 0;
    pNpc.bedExitPos = new THREE.Vector3(bedX + 2.15, b.floor2Y + 0.05, bedZ + 1.45 + idx * 1.1);
    pNpc.barkText = isThreeWay
      ? (idx === 0 ? "Best 3-way in Midtown!! ♥♥" : "We HAVE to do that again... ♥♥")
      : "Whoa... best night in Manhattan ♥";
    pNpc.barkType = "flirt";
    pNpc.barkTimer = 5.0;
  });

  stats.hookups += isThreeWay ? 2 : 1;
  dom.statHookups.textContent = String(stats.hookups);
  player.followingDate = null;
  player.threesomeWaiter = null;
  player.threesomeRecruit = null;
  player.aptPartners = [];
  sfx.playChime(true);
  // Check if player just slept with their SPOUSE vs CHEATED with someone else!
  if (relationship.phase === 4 && relationship.activePartner) {
    const spouse = relationship.activePartner;
    const cheatedWith = partners.filter((p) => p !== spouse);
    if (cheatedWith.length > 0) {
      pendingCheatingLovers = cheatedWith.map((p) => p.name).join(" & ");
      showToast(`🚨 Uh-oh... ${spouse.name} is about to find out you cheated with ${pendingCheatingLovers}!!`);
    } else if (partners.includes(spouse)) {
      relationship.bond = Math.min(100, relationship.bond + 14);
      relationship.updateHud();
      showToast(`💍♥ Amazing night with your spouse ${spouse.name}! (+14% Marriage Integrity)`);
    }
  } else {
    const milestonePartner = partners.find((p) => p.hookupCount === 3 && p.relStage === "casual");
    if (milestonePartner) {
      showToast(`💕 3rd time with ${milestonePartner.name}! Talk to them [E] to start dating for real!`);
    } else {
      showToast(isThreeWay ? `♥♥ 3-WAY COMPLETE! (+2 Hookups · Total: ${stats.hookups})` : `♥ Hookup #${stats.hookups}!`);
    }
  }
  if (gameStarted && !isPaused) safePointerLock();
  saveGame(true);
}

const minigame = new HookupMinigame(
  dom,
  sfx,
  (partnerName, buildingName, skipped, meta) => {
    if (meta?.mode === "drink") {
      const drink = meta.drink;
      if (drink) {
        const eff = skipped ? 1.0 : (meta.efficiency ?? 1.0);
        const appliedBuzz = drink.buzz * eff;
        player.drunk = THREE.MathUtils.clamp(player.drunk + appliedBuzz, 0, 1);

        // If this was YOUR turn in a Buddy Drink-Off!
        if (meta.buddyNpc) {
          const buddy = meta.buddyNpc;
          if (player.drunk >= 0.96) {
            buddy.mood = "chill";
            buddy.barkText = "HAHAHA LIGHTWEIGHT!! I WIN THE DRINK-OFF!! 🏆🍻";
            buddy.barkType = "drunk";
            buddy.barkTimer = 5.5;
            if (player.drinkingBuddy === buddy) player.drinkingBuddy = null;
            updateDateBanner();
            showToast(`🥴 YOU PASSED OUT FIRST!! ${buddy.name} won the buddy drink-off!`);
            startDrunkBlackout();
            if (gameStarted && !isPaused) safePointerLock();
            return;
          }
          // You survived your pour -> immediately hand the glass to your buddy!
          document.exitPointerLock?.();
          social.openBuddyTurnResult(buddy, meta.barId, drink, meta);
          return;
        }

        if (player.drunk >= 0.96) {
          startDrunkBlackout();
          if (gameStarted && !isPaused) safePointerLock();
          return;
        }
      }
      if (gameStarted && !isPaused) safePointerLock();
      return;
    }

    if (pendingHookupTarget) {
      const partner = pendingHookupTarget;
      pendingHookupTarget = null;
      startPostHookupBedRest(partner, player.location?.building);
    } else {
      // Launched from Pause Menu Test button -> also demonstrate laying in the nearby apartment bed for 20s!
      const testApt = world.buildings.find((b) => b.id === "nw_mercer_apts");
      startPostHookupBedRest(null, testApt);
    }
  },
  () => {
    pendingHookupTarget = null;
    if (gameStarted && !isPaused) safePointerLock();
  }
);

function setActiveDate(npc, stage) {
  if (stage === "apt_date") {
    player.aptPartners = [npc];
    player.followingDate = npc;
    npc.mood = "apt_date";
  } else {
    if (player.followingDate && player.followingDate !== npc && player.followingDate !== player.threesomeWaiter) {
      player.followingDate.mood = "chill";
    }
    player.followingDate = npc;
    npc.mood = stage;
  }
  updateDateBanner();
}

function updateDateBanner() {
  if (tvWatching) {
    dom.dateBannerText.textContent = `📺 ${tvCurrentLabel} · Click anywhere to stand up`;
    dom.dateBanner.classList.remove("hidden");
    return;
  }

  if (player.action === "in_bed" && player.bedRestTimer > 0) {
    const secs = Math.ceil(player.bedRestTimer);
    const names = player.bedPartners.length >= 2
      ? ` with ${player.bedPartners[0].name} & ${player.bedPartners[1].name}`
      : player.bedPartner ? ` with ${player.bedPartner.name}` : "";
    dom.dateBannerText.textContent = `🛏️ Laying in bed${names}... getting up in ${secs}s ♥`;
    dom.dateBanner.classList.remove("hidden");
    return;
  }

  if (player.aptPartners.length >= 2) {
    dom.dateBannerText.textContent = `♥♥ 3-WAY READY! Lead ${player.aptPartners[0].name} & ${player.aptPartners[1].name} up to any 2F Apartment!`;
    dom.dateBanner.classList.remove("hidden");
    return;
  }

  if (player.threesomeWaiter && player.threesomeRecruit) {
    dom.dateBannerText.textContent = `♥♥ ${player.threesomeRecruit.name} is down! Bring them back to ${player.threesomeWaiter.name} (gold dot on map)!`;
    dom.dateBanner.classList.remove("hidden");
    return;
  }

  if (player.threesomeWaiter && (!player.followingDate || player.followingDate === player.threesomeWaiter)) {
    dom.dateBannerText.textContent = `♥♥ ${player.threesomeWaiter.name} wants a threesome! Court another person who's down & bring them back!`;
    dom.dateBanner.classList.remove("hidden");
    return;
  }

  if (player.leadingStoreNpc && player.leadingStoreNpc.mood === "leading_to_store" && player.leadingStoreNpc.targetGift) {
    const lNpc = player.leadingStoreNpc;
    const g = lNpc.targetGift;
    dom.dateBannerText.textContent = lNpc.storeLeadArrived
      ? `🛍️ ${lNpc.name} is inside ${g.storeName} showing you ${g.icon} ${g.name}! Walk right up to them!`
      : `🛍️ Follow ${lNpc.name} to ${g.storeName} for ${g.icon} ${g.name}! (Gold dot on map)`;
    dom.dateBanner.classList.remove("hidden");
    return;
  }

  if (player.drinkingBuddy && player.drinkingBuddy.mood === "buddy_drinks") {
    const b = player.drinkingBuddy;
    const inBar = player.location?.building?.kind === "bar" ? player.location.building : null;
    dom.dateBannerText.textContent = inBar
      ? `🍻 Drink-Off with ${b.name}! Talk to bartender or ${b.name} [E]`
      : `🍺 ${b.name} is following for buddy drinks — head to a bar!`;
    dom.dateBanner.classList.remove("hidden");
    return;
  }

  const d = player.followingDate;
  if (!d || (d.mood !== "bar_date" && d.mood !== "apt_date")) {
    dom.dateBanner.classList.add("hidden");
    return;
  }
  const inBar = player.location?.building?.kind === "bar" ? player.location.building : null;
  if (d.mood === "apt_date") {
    dom.dateBannerText.textContent = `♥ ${d.name} is ready — lead them up the stairs into any 2F Apartment!`;
  } else if (player.gender === "woman" && d.gender === "man" && d.treatStoreGift) {
    const g = d.treatStoreGift;
    const inTargetStore = player.location?.building?.storeTheme === g.storeTheme || player.location?.building?.id === g.buildingId;
    dom.dateBannerText.textContent = inTargetStore
      ? `🛍️ Inside ${g.storeName}! Talk to ${d.name} [E] to have him buy you the ${g.icon} ${g.name}!`
      : `🛍️ Lead ${d.name} to ${g.storeName} so he can buy you the ${g.icon} ${g.name}!`;
  } else if (inBar) {
    dom.dateBannerText.textContent = (player.gender === "woman" && d.gender === "man")
      ? `🍸 ${d.name} is in ${inBar.name}! Talk to him [E] to have him buy you a drink!`
      : d.askedDrinkPref
        ? `🍸 ${d.name} is in ${inBar.name}! Order their favorite drink from the bartender [E]!`
        : `🍸 ${d.name} is in ${inBar.name}! Ask what they drink [E] or order at the bartender [E]!`;
  } else {
    dom.dateBannerText.textContent = (player.gender === "woman" && d.gender === "man")
      ? `🍸 ${d.name} is following you — lead him into The Velvet Tap or O'Malley's Dive so he can buy your drink!`
      : `🍸 ${d.name} is following you — lead them into The Velvet Tap or O'Malley's Dive!`;
  }
  dom.dateBanner.classList.remove("hidden");
}

// Universal Fight Starter: ALWAYS gives player a crisp 1.25s grace window after dialog closes!
function beginDialogBrawl(npc) {
  npc.mood = "hostile";
  npc.attackCooldown = 1.25;
  // Give clean spacing if NPC was nose-to-nose during conversation
  const dx = npc.pos.x - player.pos.x;
  const dz = npc.pos.z - player.pos.z;
  const dist = Math.hypot(dx, dz) || 1;
  if (dist < 2.2) {
    npc.pos.x = player.pos.x + (dx / dist) * 2.3;
    npc.pos.z = player.pos.z + (dz / dist) * 2.3;
  }
  if (player.followingDate === npc) player.followingDate = null;
  if (player.drinkingBuddy === npc) player.drinkingBuddy = null;
  if (player.threesomeWaiter === npc) player.threesomeWaiter = null;
  if (player.threesomeRecruit === npc) player.threesomeRecruit = null;
  if (player.aptPartners.includes(npc)) player.aptPartners = player.aptPartners.filter((p) => p !== npc);
  updateDateBanner();
  if (!npc.barkText || npc.barkTimer <= 0) {
    npc.barkText = "OH IT'S ON NOW!!";
    npc.barkType = "angry";
    npc.barkTimer = 3.0;
  }
}

// Drunk Blackout: crumple to ground -> fade to black -> wake up groggily in a nearby 2F Apartment bed!
function startDrunkBlackout() {
  if (player.action === "blackout" || player.action === "in_bed") return;
  if (social.isOpen()) social.closeAll();
  if (courting.isOpen()) courting.close();
  player.action = "blackout";
  player.blackoutPhase = "crumple";
  player.blackoutTimer = 0;
  player.actionTime = 0;
  player.actionDur = 1.6;
  player.vel.set(0, 0, 0);
  player.isRagdoll = false;
  dom.blackoutText.textContent = "🥴 TOO MUCH TO DRINK...";
  dom.blackoutOverlay.style.opacity = "0";
  dom.blackoutOverlay.classList.remove("hidden");
  showToast("🥴 You had way too much — everything is spinning to black...");
}

const relationship = new RelationshipSystem(dom, sfx, world, {
  getPlayer: () => player,
  getTimeMoodIdx: () => timeMoodIdx,
  getCurrentDay: () => currentDay,
  getStats: () => stats,
  onClose: () => {
    if (gameStarted && !isPaused) safePointerLock();
  },
  onToast: (m) => showToast(m),
  onBreakupComplete: () => {
    updateDateBanner();
    saveGame(true);
  },
  onStartMarriedLife: (spouse) => {
    spouse.pos.set(player.pos.x + 1.4, player.pos.y, player.pos.z + 1.4);
    spouse.vel.set(0, 0, 0);
    updateDateBanner();
    saveGame(true);
  },
  onSpouseCrawlToBed: (spouse) => {
    const apt = world.playerApt || world.buildings.find((b) => b.kind === "apartment");
    if (apt) {
      const bedX = apt.cx - 6.5;
      const bedZ = apt.cz - 4.8;
      spouse.vel.set(0, 0, 0);
      spouse.pos.set(bedX + 0.52, apt.floor2Y + 0.80, bedZ + 0.65);
      spouse.yaw = 0;
      spouse.action = "in_bed";
      spouse.actionTime = 0;
      spouse.actionDur = 18.0;
      spouse.bedExitPos = new THREE.Vector3(bedX + 2.15, apt.floor2Y + 0.05, bedZ + 1.4);
      spouse.barkText = "Not in the mood tonight... *Zzz* 🛏️";
      spouse.barkType = "normal";
      spouse.barkTimer = 6.0;
    }
    showToast(`🛏️ ${spouse.name} wasn't in the mood and crawled off to bed!`);
  },
  onStartSpouseSex: (spouse) => {
    pendingHookupTarget = [spouse];
    document.exitPointerLock?.();
    minigame.start(player.gender, spouse.name, player.location?.building?.name || "Your Midtown Loft");
  },
  onOpenSpouseBar: (barId, spouse) => {
    document.exitPointerLock?.();
    social.openBarMenu(barId, null, spouse);
  },
  onStartCheatingBeatdown: (spouse, forceCollapse) => {
    spouse.mood = "spouse_beating_player";
    spouse.spousePunchesLeft = 3;
    spouse.spouseBeatTimer = 18.0;
    spouse.spouseForceCollapse = !!forceCollapse;
    spouse.attackCooldown = 1.25;
    spouse.barkText = "YOU CHEATING PIECE OF SHIT!! CATCH THESE HANDS!! 🥊";
    spouse.barkType = "angry";
    spouse.barkTimer = 4.5;
    if (spouse.pos.distanceTo(player.pos) > 5.0 || Math.abs(spouse.pos.y - player.pos.y) > 1.5) {
      spouse.pos.set(player.pos.x + 2.2, player.pos.y, player.pos.z + 1.4);
    }
    showToast(`🚨🥊 ${spouse.name} IS FURIOUS ABOUT YOUR CHEATING! Brace yourself until they calm down!`);
    if (gameStarted && !isPaused) safePointerLock();
  }
});

const courting = new CourtingSystem(dom, sfx, {
  getPlayer: () => player,
  isInBar: () => (player.location?.building?.kind === "bar" ? player.location.building : null),
  getThreesomeWaiter: () => player.threesomeWaiter,
  hasActiveRelationship: () => !!relationship.activePartner,
  onStartPhase1: (npc) => {
    relationship.startPhase1(npc);
    saveGame(true);
  },
  onConsumeGift: (giftId) => {
    const idx = player.gifts.indexOf(giftId);
    if (idx !== -1) player.gifts.splice(idx, 1);
    if (dom.statGifts) dom.statGifts.textContent = String(player.gifts.length);
    saveGame(true);
  },
  onPlayerFlirtedWhileMarried: (flirtNpc) => {
    if (relationship.phase !== 4 || !relationship.activePartner || relationship.activePartner === flirtNpc) return false;
    const spouse = relationship.activePartner;
    if (spouse.action === "passed_out" || spouse.action === "in_bed") return false;
    if (spouse.pos.distanceTo(player.pos) > 24) return false;

    // CAUGHT FLIRTING! Spouse gets hostile to BOTH the NPC and YOU!!
    relationship.bond = Math.max(0, relationship.bond - 22);
    relationship.updateHud();
    spouse.mood = "spouse_attack_npc";
    spouse.spouseTargetNpc = flirtNpc;
    spouse.spouseAlsoBeatPlayer = true;
    spouse.spousePunchesLeft = 1;
    spouse.spouseForceCollapse = relationship.bond <= 15;
    spouse.spouseRageTimer = 7.0;
    spouse.barkText = "FLIRTING RIGHT IN FRONT OF MY FACE?! BOTH OF YOU ARE GETTING LAUNCHED!! 🥊";
    spouse.barkType = "angry";
    spouse.barkTimer = 4.5;
    sfx.playChime(false);
    showToast(`💍🚨 CAUGHT FLIRTING!! ${spouse.name} is attacking BOTH ${flirtNpc.name} AND YOU!! (-22% Integrity)`);
    return true;
  },
  onStartBarDate: (npc) => setActiveDate(npc, "bar_date"),
  onStartAptDate: (npc) => setActiveDate(npc, "apt_date"),
  onNpcBoughtDrinkForPlayer: (npc, barId, drink) => {
    document.exitPointerLock?.();
    minigame.startDrinkPour(drink, player.rig.appearance, player.drunk);
  },
  onNpcBoughtGiftForPlayer: (npc, gift) => {
    player.gifts.push(gift.id);
    player.lastPurchasedStoreTheme = gift.storeTheme;
    if (dom.statGifts) dom.statGifts.textContent = String(player.gifts.length);
    updateDateBanner();
    saveGame(true);
    showToast(`🛍️ ${npc.name} bought you a brand-new ${gift.icon} ${gift.name} (${gift.price})! ♥`);
  },
  onStartImmediateBedRound: (npc) => {
    pendingHookupTarget = [npc];
    document.exitPointerLock?.();
    minigame.start(player.gender, npc.name, player.location?.building?.name || "2F Apartment");
  },
  onStartThreesomeWait: (npc) => {
    if (player.threesomeWaiter && player.threesomeWaiter !== npc) {
      player.threesomeWaiter.mood = "chill";
    }
    player.threesomeWaiter = npc;
    player.threesomeRecruit = null;
    player.aptPartners = [];
    if (player.followingDate === npc) player.followingDate = null;
    npc.mood = "waiting_threesome";
    updateDateBanner();
  },
  onStartThreesomeRecruit: (npc) => {
    if (player.threesomeRecruit && player.threesomeRecruit !== npc) {
      player.threesomeRecruit.mood = "chill";
    }
    player.threesomeRecruit = npc;
    player.followingDate = npc;
    npc.mood = "threesome_recruit";
    updateDateBanner();
  },
  onCancelThreesome: () => {
    if (player.threesomeWaiter) {
      player.threesomeWaiter.mood = "chill";
      player.threesomeWaiter = null;
    }
    player.threesomeRecruit = null;
    updateDateBanner();
  },
  onOpenBarForDate: (barId, npc) => {
    document.exitPointerLock?.();
    social.openBarMenu(barId, npc);
  },
  onRejectNpc: (npc) => {
    if (player.followingDate === npc) player.followingDate = null;
    if (player.leadingStoreNpc === npc) player.leadingStoreNpc = null;
    if (player.threesomeWaiter === npc) player.threesomeWaiter = null;
    if (player.threesomeRecruit === npc) player.threesomeRecruit = null;
    if (player.aptPartners.includes(npc)) player.aptPartners = player.aptPartners.filter((p) => p !== npc);
    updateDateBanner();
  },
  canAffordStorePurchase: () => (player.storePurchaseDay || 0) < currentDay,
  onSpendDailyStorePurchase: (gift) => {
    player.storePurchaseDay = currentDay;
    player.lastPurchasedStoreTheme = gift.storeTheme;
    stats.giftsBought = (stats.giftsBought || 0) + 1;
    if (dom.statGifts) dom.statGifts.textContent = String((player.gifts?.length || 0) + (stats.giftsBought || 0));
    saveGame(true);
  },
  onStartShoppingLead: (npc, gift) => {
    if (player.leadingStoreNpc && player.leadingStoreNpc !== npc) {
      player.leadingStoreNpc.mood = "chill";
    }
    if (player.followingDate === npc) player.followingDate = null;
    player.leadingStoreNpc = npc;
    npcManager.startLeadingToStore(npc, gift);
    updateDateBanner();
    showToast(`🛍️ Follow ${npc.name} to ${gift.storeName} to see the ${gift.icon} ${gift.name}!`);
  },
  onEndShoppingLead: (npc) => {
    if (npc && npc.mood === "leading_to_store") {
      npc.mood = "chill";
      npc.targetStore = null;
      npc.targetGift = null;
      npc.storeLeadArrived = false;
      npc.storeAskTriggered = false;
    }
    if (player.leadingStoreNpc === npc) player.leadingStoreNpc = null;
    updateDateBanner();
  },
  onNpcPassOut: (npc, drink) => {
    npcManager.passOutNpc(npc, currentDay);
    if (player.followingDate === npc) player.followingDate = null;
    if (player.threesomeWaiter === npc) player.threesomeWaiter = null;
    if (player.threesomeRecruit === npc) player.threesomeRecruit = null;
    if (player.aptPartners.includes(npc)) player.aptPartners = player.aptPartners.filter((p) => p !== npc);
    updateDateBanner();
    saveGame(true);
    sfx.playBoing();
    if (npc.relStage === "married") {
      showToast(`💍🥴 Your spouse ${npc.name} had too many drinks and passed out until Day ${currentDay + 1}! They'll run to find you tomorrow!`);
    } else {
      showToast(`🥴 Too many drinks! ${npc.name} passed out on the floor until Day ${currentDay + 1}! (Press [T] to cycle to Bright Day)`);
    }
    if (gameStarted && !isPaused) safePointerLock();
  },
  onStartFight: (npc) => beginDialogBrawl(npc),
  onClose: () => {
    if (gameStarted && !isPaused) safePointerLock();
  },
  onToast: (m) => showToast(m)
});

function anyUiModalOpen() {
  return social.isOpen() || courting.isOpen() || minigame.isOpen() || relationship.isOpen();
}

const social = new SocialSystem(dom, sfx, {
  getPlayer: () => player,
  onDrink: (drink) => {
    player.drunk = THREE.MathUtils.clamp(player.drunk + drink.buzz, 0, 1);
    if (player.drunk >= 0.96) startDrunkBlackout();
  },
  onStartDrinkPour: (drink) => {
    document.exitPointerLock?.();
    minigame.startDrinkPour(drink, player.rig.appearance, player.drunk);
  },
  canAffordStorePurchase: () => (player.storePurchaseDay || 0) < currentDay,
  onBuyGift: (item) => {
    if ((player.storePurchaseDay || 0) >= currentDay) {
      showToast("💸 You already bought 1 store item today — can't afford another until tomorrow!");
      return;
    }
    if (!player.gifts.includes(item.id)) {
      player.gifts.push(item.id);
      player.storePurchaseDay = currentDay;
      player.lastPurchasedStoreTheme = item.storeTheme;
      if (dom.statGifts) dom.statGifts.textContent = String(player.gifts.length + (stats.giftsBought || 0));
      saveGame(true);
      showToast(`🛍️ Bought ${item.icon} ${item.name}! (Daily 1/day store purchase used)`);
    }
  },
  onBuyDrugs: (item, dealerName) => {
    player.tripType = item.tripType || "acid";
    player.tripTimer = 30.0;
    // Cancel any mid-approach unsolicited admirer so nobody interrupts the trip!
    for (const n of npcManager.npcs) {
      if (n.mood === "approaching_flirt") n.mood = "chill";
    }
    sfx.playTripStart(player.tripType);
    if (gameStarted && !isPaused) safePointerLock();
    const msg = player.tripType === "shrooms"
      ? `${item.icon} Dropped ${item.name} from ${dealerName}! 30s MOON-GRAVITY SHROOM TRIP — REVERSED CONTROLS + MEGA JUMPS!! 🍄`
      : player.tripType === "stardust"
        ? `${item.icon} Snorted ${item.name} from ${dealerName}! 30s WARP-SPEED STARDUST — TURBO SPRINT + SUPERNOVA PUNCHES + REVERSED!! 🌌`
        : `${item.icon} Dropped ${item.name} from ${dealerName}! 30s NEON ACID TRIP — ALL CONTROLS REVERSED!! 🌈`;
    showToast(msg);
  },
  onStartBuddyDrinks: (buddyNpc) => {
    if (player.drinkingBuddy && player.drinkingBuddy !== buddyNpc) {
      player.drinkingBuddy.mood = "chill";
    }
    player.drinkingBuddy = buddyNpc;
    buddyNpc.mood = "buddy_drinks";
    updateDateBanner();
    showToast(`🍺 ${buddyNpc.name} is down for buddy drinks! Head into The Velvet Tap or O'Malley's Dive!`);
  },
  onDismissBuddy: (buddyNpc) => {
    if (player.drinkingBuddy === buddyNpc) player.drinkingBuddy = null;
    updateDateBanner();
  },
  onStartBuddyRound: (barId, buddyNpc, drink) => {
    document.exitPointerLock?.();
    minigame.startDrinkPour(drink, player.rig.appearance, player.drunk, { buddyNpc, barId });
  },
  onBuddyPassOut: (buddyNpc, drink) => {
    npcManager.passOutNpc(buddyNpc, currentDay);
    if (player.drinkingBuddy === buddyNpc) player.drinkingBuddy = null;
    updateDateBanner();
    saveGame(true);
    sfx.playSparkleWin();
    if (buddyNpc.relStage === "married") {
      showToast(`💍🥴 Your spouse ${buddyNpc.name} had too many drinks and passed out until Day ${currentDay + 1}! They'll run to find you tomorrow!`);
    } else {
      showToast(`🏆 YOU OUTDRANK ${buddyNpc.name}!! They passed out cold on the floor until Day ${currentDay + 1}! 🍻`);
    }
    if (gameStarted && !isPaused) safePointerLock();
  },
  onServeDateDrink: (dateNpc, barId, drink, isFav) => {
    // Bartender serves the drink -> automatically reopens the Courting Headshot Popup!
    courting.openAfterBartenderDrink(dateNpc, barId, drink, isFav);
    updateDateBanner();
  },
  onStartFight: (npc) => beginDialogBrawl(npc),
  onStartFollow: (npc) => {
    if (player.followingDate && player.followingDate !== npc) {
      player.followingDate.mood = "chill";
    }
    player.followingDate = npc;
    dom.dateBannerText.textContent = `${npc.name} is following you — lead them up the stairs into any 2F Apartment!`;
    dom.dateBanner.classList.remove("hidden");
  },
  onCloseModal: () => {
    if (gameStarted && !isPaused) {
      safePointerLock();
    }
  },
  onToast: (m) => showToast(m),
  onHookupComplete: () => {
    stats.hookups++;
    dom.statHookups.textContent = String(stats.hookups);
    player.followingDate = null;
    dom.dateBanner.classList.add("hidden");
    player.drunk = Math.max(0, player.drunk - 0.25);
  }
});

// ---------------- INPUT HANDLING ----------------
const keys = {};

window.addEventListener("keydown", (e) => {
  if (!gameStarted) return;

  if (minigame.isOpen()) return;

  if (relationship.isOpen()) {
    if (e.code === "Escape" && dom.marriedOverlay.classList.contains("hidden")) {
      relationship.closeModal();
    } else if (e.key >= "1" && e.key <= "6") {
      relationship.handleNumberKey(Number(e.key));
    }
    return;
  }

  if (courting.isOpen()) {
    if (e.code === "Escape") {
      courting.close();
    } else if (e.key >= "1" && e.key <= "6") {
      courting.handleNumberKey(Number(e.key));
    }
    return;
  }

  if (e.code === "Escape") {
    if (tvWatching) {
      stopWatchingTv();
    } else if (social.isOpen()) {
      social.closeAll();
    } else if (isPaused) {
      setPaused(false);
    } else {
      setPaused(true);
    }
    return;
  }

  // Dialogue numeric shortcuts (1-5)
  if (social.isOpen()) {
    if (e.key >= "1" && e.key <= "6") {
      social.handleNumberKey(Number(e.key));
    }
    return;
  }

  if (isPaused) return;
  keys[e.code] = true;

  if (e.code === "KeyT") {
    applyTimeMood(timeMoodIdx + 1, true);
  } else if (e.code === "KeyE") {
    if (tvWatching && tvWatchElapsed > 0.22) {
      stopWatchingTv();
    } else {
      triggerInteract();
    }
  } else if (e.code === "Space") {
    e.preventDefault();
    if (tvWatching && tvWatchElapsed > 0.22) {
      stopWatchingTv();
    } else {
      tryPlayerJump();
    }
  } else if (e.code === "KeyJ") {
    tryPlayerAttack("punch_left");
  } else if (e.code === "KeyK") {
    tryPlayerAttack("punch_right");
  } else if (e.code === "KeyF" || e.code === "KeyL") {
    tryPlayerAttack("kick");
  } else if (e.code === "KeyQ") {
    tryPlayerDodge();
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

window.addEventListener("mousedown", (e) => {
  if (tvWatching && tvWatchElapsed > 0.22) {
    e.preventDefault();
    e.stopImmediatePropagation();
    stopWatchingTv();
  }
}, true);

dom.canvas.addEventListener("mousedown", (e) => {
  if (!gameStarted || isPaused || anyUiModalOpen() || tvWatching) return;
  if (document.pointerLockElement !== dom.canvas) {
    safePointerLock();
  }
  if (e.button === 0) tryPlayerAttack("punch_left");
  else if (e.button === 2) tryPlayerAttack("punch_right");
  else if (e.button === 1) {
    e.preventDefault();
    tryPlayerAttack("kick");
  }
});

dom.canvas.addEventListener("contextmenu", (e) => e.preventDefault());

window.addEventListener("mousemove", (e) => {
  if (!gameStarted || isPaused || anyUiModalOpen()) {
    lastMouseX = null;
    lastMouseY = null;
    return;
  }
  const sens = 0.0026 * mouseSensitivity;
  const tripFlip = player.tripTimer > 0 ? -1 : 1;
  const ySign = (invertY ? -1 : 1) * tripFlip;
  if (document.pointerLockElement === dom.canvas) {
    camYaw -= e.movementX * sens * tripFlip;
    camPitch = THREE.MathUtils.clamp(camPitch + e.movementY * sens * ySign, -0.35, 1.05);
  } else {
    // Seamless unlocked free mouse-look fallback (just like Myma & Sparrow)
    if (lastMouseX !== null) {
      const dx = e.clientX - lastMouseX;
      const dy = e.clientY - lastMouseY;
      if (Math.abs(dx) < 120 && Math.abs(dy) < 120) {
        camYaw -= dx * sens * tripFlip;
        camPitch = THREE.MathUtils.clamp(camPitch + dy * sens * ySign, -0.35, 1.05);
      }
    }
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
  }
});

window.addEventListener("blur", () => { lastMouseX = null; lastMouseY = null; });
document.addEventListener("mouseleave", () => { lastMouseX = null; lastMouseY = null; });

// ---------------- SINGLE-SLOT AUTO-SAVE & LOAD GAME (localStorage) ----------------
const SAVE_KEY = "hookup_nyc_autosave_v1";
let autoSaveTimer = 0;

function readSavedGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data && data.version === 1 ? data : null;
  } catch {
    return null;
  }
}

function saveGame(silent = true) {
  if (!gameStarted) return false;
  try {
    const npcStates = {};
    for (const n of npcManager.npcs) {
      if (n.isBartender || n.isDrugDealer) continue;
      npcStates[n.id] = {
        chemistry: n.chemistry,
        vibe: n.vibe,
        drunk: Math.round(n.drunk * 100) / 100,
        hookupCount: n.hookupCount || 0,
        relStage: n.relStage || "casual",
        exHighestPhase: n.exHighestPhase || 0,
        isSuperficial: !!n.isSuperficial,
        desiredGiftId: n.desiredGiftId || null,
        askedForGift: !!n.askedForGift,
        giftReceived: !!n.giftReceived,
        passedOutDay: n.passedOutDay || 0,
        action: n.action === "passed_out" ? "passed_out" : "none"
      };
    }

    const payload = {
      version: 1,
      savedAt: Date.now(),
      player: {
        gender: player.gender,
        seed: player.seed,
        avatarCustom: player.avatarCustom || {},
        pos: [player.pos.x, player.pos.y, player.pos.z],
        yaw: player.yaw,
        camYaw,
        camPitch,
        drunk: Math.round(player.drunk * 100) / 100,
        gifts: [...(player.gifts || [])],
        storePurchaseDay: player.storePurchaseDay || 0
      },
      stats: { ...stats },
      worldState: { currentDay, timeMoodIdx },
      settings: { mouseSensitivity, invertY, muted: sfx.muted },
      relationship: {
        activePartnerId: relationship.activePartner ? relationship.activePartner.id : null,
        activePartnerName: relationship.activePartner ? relationship.activePartner.name : null,
        phase: relationship.phase,
        bond: relationship.bond,
        sanity: relationship.sanity,
        phaseStepsDone: relationship.phaseStepsDone,
        bossRound: relationship.bossRound,
        flakedCount: relationship.flakedCount,
        cheatedCount: relationship.cheatedCount,
        pendingSpouseBed: !!relationship.pendingSpouseBed,
        currentMeetup: relationship.currentMeetup ? { ...relationship.currentMeetup, placedNpc: false } : null,
        usedCohabIds: [...relationship.usedCohabIds]
      },
      npcs: npcStates
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    if (!silent) showToast("💾 Progress saved!");
    return true;
  } catch {
    return false;
  }
}

function clearSavedGame() {
  try { localStorage.removeItem(SAVE_KEY); } catch {}
}

function refreshTitleSaveUI(syncSavedGender = false) {
  const saved = readSavedGame();
  if (saved) {
    const savedGender = saved.player?.gender === "woman" ? "woman" : "man";
    if (syncSavedGender && selectedGender !== savedGender) {
      selectGender(savedGender, saved.player?.seed ?? null, saved.player?.avatarCustom || null);
    }
    const gLabel = savedGender === "woman" ? "Woman" : "Man";
    const day = saved.worldState?.currentDay || 1;
    const h = saved.stats?.hookups || 0;
    const gCount = (saved.player?.gifts || []).length;
    const rp = saved.relationship;
    const relStr = rp?.phase === 4 && rp.activePartnerName
      ? `💍 Married to ${rp.activePartnerName}`
      : rp?.phase === 3 && rp.activePartnerName
        ? `⚔️ Engaged to ${rp.activePartnerName}`
        : rp?.phase === 2 && rp.activePartnerName
          ? `🏠 Living w/ ${rp.activePartnerName}`
          : rp?.phase === 1 && rp.activePartnerName
            ? `💕 Dating ${rp.activePartnerName}`
            : "Single in Midtown";
    dom.saveSummaryText.textContent = `${gLabel} · Day ${day} · ♥ ${h} Hookups · 🛍️ ${gCount} Gifts · ${relStr}`;

    const genderMatches = selectedGender === savedGender;
    dom.continueSaveBtn.disabled = !genderMatches;
    dom.continueSaveBtn.classList.toggle("btn-disabled", !genderMatches);
    dom.continueSaveBtn.textContent = genderMatches
      ? `▶ CONTINUE SAVED GAME (${gLabel.toUpperCase()})`
      : `🔒 SAVED GAME IS ${gLabel.toUpperCase()} ONLY`;
    dom.newGameBtn.textContent = genderMatches
      ? "✨ START NEW GAME"
      : `✨ START NEW GAME AS ${selectedGender === "woman" ? "WOMAN" : "MAN"}`;

    dom.saveResumeBox.classList.remove("hidden");
    dom.startGameBtn.classList.add("hidden");
  } else {
    dom.continueSaveBtn.disabled = false;
    dom.continueSaveBtn.classList.remove("btn-disabled");
    dom.saveResumeBox.classList.add("hidden");
    dom.startGameBtn.classList.remove("hidden");
  }
}

function loadSavedGame(data) {
  if (!data) return;
  sfx.ensure();

  selectGender(data.player?.gender === "woman" ? "woman" : "man", data.player?.seed ?? null, data.player?.avatarCustom || null);
  if (Array.isArray(data.player?.pos) && data.player.pos.length === 3) {
    player.pos.set(data.player.pos[0], data.player.pos[1], data.player.pos[2]);
  }
  player.yaw = data.player?.yaw ?? 0;
  camYaw = data.player?.camYaw ?? Math.PI;
  camPitch = data.player?.camPitch ?? 0.24;
  player.vel.set(0, 0, 0);
  player.drunk = data.player?.drunk ?? 0;
  player.tripTimer = 0;
  player.tripFade = 0;
  cosmicSkyMesh.visible = false;
  player.gifts = Array.isArray(data.player?.gifts) ? [...data.player.gifts] : [];
  player.storePurchaseDay = data.player?.storePurchaseDay || 0;
  player.leadingStoreNpc = null;
  player.action = "none";
  player.isRagdoll = false;
  player.followingDate = null;
  player.drinkingBuddy = null;
  player.threesomeWaiter = null;
  player.threesomeRecruit = null;
  player.aptPartners = [];

  stats.launches = data.stats?.launches || 0;
  stats.bestDist = data.stats?.bestDist || 0;
  stats.hookups = data.stats?.hookups || 0;
  dom.statLaunches.textContent = String(stats.launches);
  dom.statBestDist.textContent = String(stats.bestDist) + "m";
  dom.statHookups.textContent = String(stats.hookups);
  if (dom.statGifts) dom.statGifts.textContent = String(player.gifts.length);

  currentDay = data.worldState?.currentDay || 1;
  applyTimeMood(data.worldState?.timeMoodIdx ?? 1, false);
  if (data.settings) {
    mouseSensitivity = data.settings.mouseSensitivity ?? 1.0;
    invertY = data.settings.invertY ?? true;
    dom.sensSlider.value = String(mouseSensitivity);
    dom.invertYToggle.checked = invertY;
    dom.muteToggle.checked = !!data.settings.muted;
    sfx.setMuted(!!data.settings.muted);
  }

  const npcMap = data.npcs || {};
  for (const n of npcManager.npcs) {
    const st = npcMap[n.id];
    if (!st) continue;
    n.chemistry = st.chemistry ?? n.chemistry;
    n.vibe = st.vibe ?? n.vibe;
    n.drunk = st.drunk ?? n.drunk;
    n.hookupCount = st.hookupCount || 0;
    n.relStage = st.relStage || "casual";
    n.exHighestPhase = st.exHighestPhase || 0;
    n.isSuperficial = !!st.isSuperficial;
    // Keep desiredGiftId strictly gender-specific even when loading older saves!
    const loadedGift = st.desiredGiftId ? ALL_GIFTS_BY_ID[st.desiredGiftId] : null;
    if (n.isSuperficial && (!loadedGift || loadedGift.targetGender !== n.gender)) {
      const pool = GIFTS_BY_GENDER[n.gender] || GIFTS_BY_GENDER.woman;
      n.desiredGiftId = pool[Math.floor(Math.random() * pool.length)];
    } else {
      n.desiredGiftId = st.desiredGiftId || null;
    }
    n.askedForGift = !!st.askedForGift;
    n.giftReceived = !!st.giftReceived;
    n.passedOutDay = st.passedOutDay || 0;
    if (st.action === "passed_out" && currentDay <= n.passedOutDay) {
      npcManager.passOutNpc(n, n.passedOutDay);
    } else {
      n.action = "none";
      n.mood = "chill";
    }
  }

  const rp = data.relationship;
  relationship.activePartner = null;
  relationship.marriedPartner = null;
  relationship.phase = 0;
  relationship.currentMeetup = null;
  relationship.currentCohabEvent = null;
  world.setDirtyDishesVisible(false);

  if (rp && rp.phase > 0 && rp.activePartnerId) {
    const partner = npcManager.npcs.find((n) => n.id === rp.activePartnerId);
    if (partner) {
      relationship.activePartner = partner;
      relationship.phase = rp.phase;
      relationship.bond = rp.bond ?? 60;
      relationship.sanity = rp.sanity ?? 100;
      relationship.phaseStepsDone = rp.phaseStepsDone || 0;
      relationship.bossRound = rp.bossRound || 0;
      relationship.flakedCount = rp.flakedCount || 0;
      relationship.cheatedCount = rp.cheatedCount || 0;
      relationship.pendingSpouseBed = !!rp.pendingSpouseBed;
      relationship.usedCohabIds = new Set(rp.usedCohabIds || []);

      if (rp.phase === 1) {
        partner.relStage = "phase1_dating";
        relationship.currentMeetup = rp.currentMeetup || null;
        if (!relationship.currentMeetup) relationship._scheduleNextMeetup();
      } else if (rp.phase === 2) {
        partner.relStage = "phase2_cohab";
        partner.mood = "cohab_partner";
        relationship._queueNextCohabEvent();
      } else if (rp.phase === 3) {
        partner.relStage = "phase3_engaged";
        partner.mood = "cohab_partner";
        if (world.playerApt?.couchPos) partner.pos.copy(world.playerApt.couchPos);
      } else if (rp.phase === 4) {
        relationship.marriedPartner = partner;
        partner.relStage = "married";
        if (partner.action !== "passed_out") {
          partner.mood = "spouse_follow";
          partner.pos.set(player.pos.x + 1.4, player.pos.y, player.pos.z + 1.4);
        }
      }
    }
  }
  relationship.updateHud();
  updateDateBanner();

  gameStarted = true;
  dom.titleScreen.classList.add("hidden");
  dom.hud.classList.remove("hidden");
  safePointerLock();
  showToast(`💾 Loaded saved game — Welcome back to Day ${currentDay} in Manhattan!`);
}

function startFreshNewGame(forcedSeed = null, forcedCustom = null) {
  clearSavedGame();
  sfx.ensure();
  selectGender(selectedGender, forcedSeed, forcedCustom);
  if (world.playerApt?.playerSpawnPos) {
    player.pos.copy(world.playerApt.playerSpawnPos);
    camYaw = Math.PI;
    camPitch = 0.24;
    player.yaw = 0;
  }
  player.vel.set(0, 0, 0);
  player.drunk = 0;
  player.tripTimer = 0;
  player.tripFade = 0;
  cosmicSkyMesh.visible = false;
  player.gifts = [];
  player.storePurchaseDay = 0;
  player.lastPurchasedStoreTheme = null;
  player.leadingStoreNpc = null;
  player.action = "none";
  player.isRagdoll = false;
  player.followingDate = null;
  player.drinkingBuddy = null;
  player.threesomeWaiter = null;
  player.threesomeRecruit = null;
  player.aptPartners = [];
  stats.launches = 0;
  stats.bestDist = 0;
  stats.hookups = 0;
  dom.statLaunches.textContent = "0";
  dom.statBestDist.textContent = "0m";
  dom.statHookups.textContent = "0";
  if (dom.statGifts) dom.statGifts.textContent = "0";
  currentDay = 1;
  applyTimeMood(1, false);
  if (relationship.activePartner) {
    relationship.activePartner.relStage = "casual";
    relationship.activePartner.mood = "chill";
  }
  relationship.activePartner = null;
  relationship.marriedPartner = null;
  relationship.phase = 0;
  relationship.currentMeetup = null;
  relationship.currentCohabEvent = null;
  world.setDirtyDishesVisible(false);
  relationship.updateHud();
  updateDateBanner();
  for (const n of npcManager.npcs) {
    if (n.isBartender || n.isDrugDealer) continue;
    n.hookupCount = 0;
    n.relStage = "casual";
    n.mood = "chill";
    n.action = "none";
    n.passedOutDay = 0;
    n.giftReceived = false;
    n.askedForGift = false;
    n.boughtGiftForPlayer = false;
    n.giftsBoughtForPlayerCount = 0;
    n.lastPurchasedStoreTheme = null;
    n.treatStoreGift = null;
    n.drinksBoughtForPlayer = 0;
    n.wasHitByPlayer = false;
  }

  gameStarted = true;
  avatarPreviewOpen = false;
  dom.titleScreen.classList.add("hidden");
  dom.avatarPreviewModal.classList.add("hidden");
  dom.hud.classList.remove("hidden");
  safePointerLock();
  saveGame(true);
  showToast("🏠 Welcome to Your Midtown Loft! Head downstairs to 5th Ave & The Velvet Tap — auto-save enabled!");
}

window.addEventListener("beforeunload", () => saveGame(true));

// ---------------- LARGE 3D AVATAR PREVIEW / RANDOMIZER WINDOW ----------------
const avatarPreviewCtx = dom.avatarPreviewCanvas.getContext("2d");
const avatarPreviewScene = new THREE.Scene();
avatarPreviewScene.background = new THREE.Color(0x0d1226);

const avHemi = new THREE.HemisphereLight(0xf6f9ff, 0x262d4f, 1.2);
avatarPreviewScene.add(avHemi);
const avKey = new THREE.DirectionalLight(0xfff5e4, 1.4);
avKey.position.set(2.4, 3.4, 3.8);
avatarPreviewScene.add(avKey);
const avRimCyan = new THREE.DirectionalLight(0x4ee8ff, 0.85);
avRimCyan.position.set(-3.2, 2.2, -1.6);
avatarPreviewScene.add(avRimCyan);
const avRimPink = new THREE.DirectionalLight(0xff52d9, 0.75);
avRimPink.position.set(2.8, 1.9, -2.4);
avatarPreviewScene.add(avRimPink);

// Neon Midtown runway pedestal
const avPedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(0.92, 1.04, 0.14, 36),
  new THREE.MeshLambertMaterial({ color: 0x161c34 })
);
avPedestal.position.y = -0.07;
avatarPreviewScene.add(avPedestal);

const avRingOuter = new THREE.Mesh(
  new THREE.TorusGeometry(0.93, 0.02, 10, 48),
  new THREE.MeshBasicMaterial({ color: 0x48e5ff })
);
avRingOuter.rotation.x = Math.PI / 2;
avRingOuter.position.y = 0.005;
avatarPreviewScene.add(avRingOuter);

const avRingInner = new THREE.Mesh(
  new THREE.TorusGeometry(0.65, 0.013, 8, 40),
  new THREE.MeshBasicMaterial({ color: 0xff4fd8 })
);
avRingInner.rotation.x = Math.PI / 2;
avRingInner.position.y = 0.008;
avatarPreviewScene.add(avRingInner);

// Subtle Manhattan skyline silhouette in studio backdrop
const avBgTowerMat = new THREE.MeshBasicMaterial({ color: 0x121833 });
for (const [bx, bw, bh, bz] of [
  [-2.6, 0.85, 3.4, -4.8],
  [-1.55, 0.95, 4.3, -5.2],
  [-0.4, 1.05, 3.8, -5.5],
  [0.85, 0.9, 4.5, -5.2],
  [2.0, 0.85, 3.6, -4.9],
  [3.0, 0.9, 3.1, -4.7]
]) {
  const tw = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.4), avBgTowerMat);
  tw.position.set(bx, bh * 0.5 - 0.6, bz);
  avatarPreviewScene.add(tw);
}

const avatarPreviewCam = new THREE.PerspectiveCamera(34, 1.5, 0.1, 40);
avatarPreviewCam.position.set(0, 1.12, 3.55);
avatarPreviewCam.lookAt(0, 0.94, 0);

let avatarPreviewOpen = false;
let avatarPreviewRig = null;
let avatarPreviewSeed = Math.floor(Math.random() * 1000000);
let avatarPreviewCustom = {};
let avatarPreviewYaw = 0.22;
let avatarPreviewSpinVel = 0;
let avatarPreviewPop = 0;
let avatarPreviewDragging = false;
let avatarPreviewLastX = 0;

function pickDistinctAvatarSeed(gender, prevApp) {
  for (let tries = 0; tries < 18; tries++) {
    const candidate = Math.floor(Math.random() * 1000000);
    if (!prevApp) return candidate;
    const h = (salt) => (Math.imul(candidate + salt * 7919, 2654435761) >>> 0);
    const nextHair = h(19) % 9;
    if (nextHair !== prevApp.hairStyle) return candidate;
  }
  return Math.floor(Math.random() * 1000000);
}

function rebuildPreviewAvatar(withSound = false, resetYaw = true) {
  if (avatarPreviewRig) {
    avatarPreviewScene.remove(avatarPreviewRig.root);
    avatarPreviewRig = null;
  }
  avatarPreviewRig = createCharacterRig({
    gender: selectedGender,
    seed: avatarPreviewSeed,
    ...avatarPreviewCustom
  });
  avatarPreviewRig.root.position.set(0, 0, 0);
  avatarPreviewScene.add(avatarPreviewRig.root);

  if (resetYaw) avatarPreviewYaw = 0.22;
  avatarPreviewSpinVel = 0;
  avatarPreviewPop = withSound ? 0.85 : 0.35;

  const app = avatarPreviewRig.appearance;
  const gLabel = selectedGender === "woman" ? "WOMAN" : "MAN";
  dom.avatarEyebrow.textContent = `NEW GAME · ${gLabel} AVATAR`;
  dom.avatarTraits.innerHTML = [
    `<button type="button" class="avatar-trait-pill" data-part="hair" title="Click to randomize Hair">🎲 <b>Hair</b>${app.hairStyleName}</button>`,
    `<button type="button" class="avatar-trait-pill" data-part="style" title="Click to randomize Style &amp; Outfit">🎲 <b>Style</b>${app.facialHairName}</button>`,
    `<button type="button" class="avatar-trait-pill" data-part="shoes" title="Click to randomize Shoes">🎲 <b>Shoes</b>${app.footwearName}</button>`
  ].join("");

  if (withSound) {
    sfx.ensure();
    sfx.playWhoosh(1.35);
  }
}

function randomizePreviewAvatar(withSound = false) {
  const prevApp = avatarPreviewRig?.appearance || null;
  avatarPreviewSeed = pickDistinctAvatarSeed(selectedGender, prevApp);
  avatarPreviewCustom = {};
  rebuildPreviewAvatar(withSound, true);
}

function randomizePreviewPart(part) {
  const prevApp = avatarPreviewRig?.appearance || null;
  const patch = randomizeCharacterPart(part, selectedGender, prevApp);
  avatarPreviewCustom = { ...avatarPreviewCustom, ...patch };
  rebuildPreviewAvatar(true, false);
}

function openAvatarPreview() {
  sfx.ensure();
  avatarPreviewOpen = true;
  dom.titleScreen.classList.add("hidden");
  dom.avatarPreviewModal.classList.remove("hidden");
  randomizePreviewAvatar(false);
}

function updateAndRenderAvatarPreview(dt) {
  if (!avatarPreviewOpen || !avatarPreviewRig) return;

  if (avatarPreviewPop > 0.001) {
    avatarPreviewPop = Math.max(0, avatarPreviewPop - dt * 5.0);
  }
  const popScale = 1 + Math.sin(avatarPreviewPop * Math.PI) * 0.05;
  avatarPreviewRig.root.scale.setScalar(popScale);
  avatarPreviewRig.root.rotation.y = avatarPreviewYaw;
  animateCharacterRig(avatarPreviewRig, dt, {
    speed: 0,
    drunk: 0,
    grounded: true,
    action: "none",
    actionT: 0,
    isRagdoll: false
  });

  const rect = dom.avatarPreviewCanvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;

  const dpr = renderer.getPixelRatio();
  const cssW = Math.max(160, Math.min(Math.floor(rect.width), window.innerWidth));
  const cssH = Math.max(160, Math.min(Math.floor(rect.height), window.innerHeight));
  const pixW = Math.min(Math.floor(cssW * dpr), renderer.domElement.width);
  const pixH = Math.min(Math.floor(cssH * dpr), renderer.domElement.height);
  if (pixW <= 0 || pixH <= 0) return;

  if (dom.avatarPreviewCanvas.width !== pixW || dom.avatarPreviewCanvas.height !== pixH) {
    dom.avatarPreviewCanvas.width = pixW;
    dom.avatarPreviewCanvas.height = pixH;
  }

  avatarPreviewCam.aspect = cssW / cssH;
  avatarPreviewCam.updateProjectionMatrix();

  renderer.setRenderTarget(null);
  renderer.setViewport(0, 0, cssW, cssH);
  renderer.setScissor(0, 0, cssW, cssH);
  renderer.setScissorTest(true);
  renderer.clear(true, true, true);
  renderer.render(avatarPreviewScene, avatarPreviewCam);

  const srcY = Math.max(0, renderer.domElement.height - pixH);
  avatarPreviewCtx.clearRect(0, 0, pixW, pixH);
  avatarPreviewCtx.drawImage(renderer.domElement, 0, srcY, pixW, pixH, 0, 0, pixW, pixH);

  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
}

dom.avatarPreviewCanvas.addEventListener("pointerdown", (e) => {
  avatarPreviewDragging = true;
  avatarPreviewLastX = e.clientX;
  avatarPreviewSpinVel = 0;
  dom.avatarPreviewCanvas.setPointerCapture?.(e.pointerId);
});
dom.avatarPreviewCanvas.addEventListener("pointermove", (e) => {
  if (!avatarPreviewDragging) return;
  const dx = e.clientX - avatarPreviewLastX;
  avatarPreviewLastX = e.clientX;
  avatarPreviewYaw += dx * 0.012;
});
dom.avatarPreviewCanvas.addEventListener("pointerup", () => { avatarPreviewDragging = false; });
dom.avatarPreviewCanvas.addEventListener("pointercancel", () => { avatarPreviewDragging = false; });

dom.avatarTraits.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-part]");
  if (!btn) return;
  randomizePreviewPart(btn.dataset.part);
});

dom.avatarRandomizeBtn.addEventListener("click", () => randomizePreviewAvatar(true));
dom.avatarContinueBtn.addEventListener("click", () => startFreshNewGame(avatarPreviewSeed, avatarPreviewCustom));

// ---------------- TITLE SCREEN & PAUSE MENU UI ----------------
function selectGender(g, forcedSeed = null, forcedCustom = null) {
  selectedGender = g;
  dom.pickManBtn.classList.toggle("selected", g === "man");
  dom.pickWomanBtn.classList.toggle("selected", g === "woman");
  rebuildPlayerRig(g, forcedSeed, forcedCustom);
}

dom.pickManBtn.addEventListener("click", () => {
  selectGender("man");
  refreshTitleSaveUI(false);
});
dom.pickWomanBtn.addEventListener("click", () => {
  selectGender("woman");
  refreshTitleSaveUI(false);
});

dom.startGameBtn.addEventListener("click", () => openAvatarPreview());
dom.continueSaveBtn.addEventListener("click", () => {
  const saved = readSavedGame();
  if (!saved) return;
  const savedGender = saved.player?.gender === "woman" ? "woman" : "man";
  if (savedGender !== selectedGender) return;
  loadSavedGame(saved);
});
dom.newGameBtn.addEventListener("click", () => openAvatarPreview());
refreshTitleSaveUI(true);

function setPaused(p) {
  isPaused = p;
  dom.pauseModal.classList.toggle("hidden", !p);
  if (p) {
    saveGame(true);
    document.exitPointerLock?.();
  } else {
    safePointerLock();
  }
}

dom.resumeBtn.addEventListener("click", () => setPaused(false));
dom.saveNowBtn.addEventListener("click", () => saveGame(false));
dom.sensSlider.addEventListener("input", () => { mouseSensitivity = Number(dom.sensSlider.value); });
dom.invertYToggle.addEventListener("change", () => { invertY = dom.invertYToggle.checked; });
dom.muteToggle.addEventListener("change", () => { sfx.setMuted(dom.muteToggle.checked); });
dom.cycleTimeBtn.addEventListener("click", () => applyTimeMood(timeMoodIdx + 1, true));
dom.soberUpBtn.addEventListener("click", () => {
  player.drunk = 0;
  showToast("☕ Fresh Midtown espresso — 100% sober!");
  setPaused(false);
});
dom.backTitleBtn.addEventListener("click", () => {
  saveGame(true);
  isPaused = false;
  gameStarted = false;
  dom.pauseModal.classList.add("hidden");
  dom.hud.classList.add("hidden");
  refreshTitleSaveUI(true);
  dom.titleScreen.classList.remove("hidden");
  document.exitPointerLock?.();
});

dom.testMinigameBtn.addEventListener("click", () => {
  pendingHookupTarget = null;
  setPaused(false);
  document.exitPointerLock?.();
  minigame.start(player.gender, "Midtown Date", "Test Apartment");
});

dom.testThreesomeBtn.addEventListener("click", () => {
  pendingHookupTarget = null;
  setPaused(false);
  document.exitPointerLock?.();
  minigame.startThreesomeChampagne("Both Partners", "Test Penthouse");
});

dom.testDrinkBtn.addEventListener("click", () => {
  pendingHookupTarget = null;
  setPaused(false);
  document.exitPointerLock?.();
  minigame.startDrinkPour(
    { id: "old_fashioned", name: "Smoked Midtown Old Fashioned", buzz: 0.28 },
    player.rig.appearance,
    player.drunk
  );
});

function pickTestPartner() {
  const opp = npcManager.npcs.filter((n) => !n.isBartender && !n.isDrugDealer && n.gender !== player.gender && n.action !== "passed_out");
  return relationship.activePartner || opp.find((n) => n.chemistry >= 65) || opp[0];
}

dom.testPhase1Btn.addEventListener("click", () => {
  const partner = pickTestPartner();
  if (!partner) return;
  partner.hookupCount = Math.max(3, partner.hookupCount || 0);
  setPaused(false);
  relationship.startPhase1(partner, false);
  // Match time & warp player right outside the scheduled venue so they can test Phase 1 right away!
  const m = relationship.currentMeetup;
  if (m) {
    applyTimeMood(m.timeIdx, false);
    const b = world.buildings.find((x) => x.id === m.buildingId);
    if (b) {
      if (m.floor === "roof") player.pos.copy(b.roofSpawn);
      else player.pos.set(b.cx, b.floor1Y + 0.1, b.cz + 4.5);
      player.vel.set(0, 0, 0);
    }
  }
});

dom.testPhase2Btn.addEventListener("click", () => {
  const partner = pickTestPartner();
  if (!partner) return;
  partner.hookupCount = Math.max(3, partner.hookupCount || 0);
  setPaused(false);
  if (world.playerApt?.playerSpawnPos) {
    player.pos.copy(world.playerApt.playerSpawnPos);
    player.vel.set(0, 0, 0);
    camYaw = Math.PI;
    player.yaw = 0;
  }
  relationship.startPhase2(partner);
});

dom.testPhase3Btn.addEventListener("click", () => {
  const partner = pickTestPartner();
  if (!partner) return;
  partner.hookupCount = Math.max(3, partner.hookupCount || 0);
  setPaused(false);
  if (world.playerApt?.playerSpawnPos) {
    player.pos.copy(world.playerApt.playerSpawnPos);
    player.vel.set(0, 0, 0);
    camYaw = Math.PI;
    player.yaw = 0;
  }
  relationship.startPhase3(partner);
});

// Quick Teleport Buttons in Pause Menu
document.querySelectorAll(".btn-warp[data-warp]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const dest = btn.dataset.warp;
    const velvet = world.buildings.find((b) => b.barId === "velvet");
    const omalleys = world.buildings.find((b) => b.barId === "omalleys");
    const bodega = world.buildings.find((b) => b.id === "nw_bodega");
    const boutique = world.buildings.find((b) => b.id === "sw_boutique");
    const vinyl = world.buildings.find((b) => b.id === "sw_vinyl");
    const mercer = world.buildings.find((b) => b.id === "nw_mercer_apts");

    player.vel.set(0, 0, 0);
    player.isRagdoll = false;
    player.slowMoTimer = 0;
    player.bedRestTimer = 0;
    player.bedPartner = null;
    dom.slowMoBanner.classList.add("hidden");
    player.action = "none";

    if (dest === "center") { player.pos.set(-9.6, 0.25, -8.8); camYaw = -2.35; player.yaw = 0.78; }
    else if (dest === "velvet" && velvet) { player.pos.set(velvet.cx, velvet.floor1Y + 0.1, velvet.cz + 4.5); camYaw = 0; player.yaw = Math.PI; }
    else if (dest === "omalleys" && omalleys) { player.pos.set(omalleys.cx, omalleys.floor1Y + 0.1, omalleys.cz - 4.5); camYaw = Math.PI; player.yaw = 0; }
    else if (dest === "rooftop" && velvet) { player.pos.copy(velvet.roofSpawn); camYaw = -2.4; camPitch = 0.2; player.yaw = 0.7; }
    else if (dest === "apartment" && mercer) { player.pos.copy(mercer.playerSpawnPos || mercer.aptPos); camYaw = Math.PI; player.yaw = 0; }
    else if (dest === "vinyl" && vinyl) { player.pos.set(vinyl.cx, vinyl.floor1Y + 0.1, vinyl.cz - 5.5); camYaw = Math.PI; player.yaw = 0; }
    else if (dest === "boutique" && boutique) { player.pos.set(boutique.cx - 4.2, boutique.floor1Y + 0.1, boutique.cz); camYaw = Math.PI / 2; player.yaw = -Math.PI / 2; }
    else if (dest === "bodega" && bodega) { player.pos.set(bodega.cx - 4.2, bodega.floor1Y + 0.1, bodega.cz); camYaw = Math.PI / 2; player.yaw = -Math.PI / 2; }

    if (player.aptPartners.length) {
      player.aptPartners.forEach((p, i) => {
        p.pos.set(player.pos.x + 1.2 + i * 1.1, player.pos.y, player.pos.z + 1.2);
      });
    } else if (player.followingDate) {
      player.followingDate.pos.set(player.pos.x + 1.4, player.pos.y, player.pos.z + 1.4);
    } else if (player.drinkingBuddy && player.drinkingBuddy.mood === "buddy_drinks") {
      player.drinkingBuddy.pos.set(player.pos.x + 1.4, player.pos.y, player.pos.z + 1.4);
    }
    // Married spouse follows you everywhere — even through quick warps!
    if (relationship.phase === 4 && relationship.activePartner && relationship.activePartner.mood === "spouse_follow") {
      relationship.activePartner.pos.set(player.pos.x - 1.3, player.pos.y, player.pos.z + 1.2);
    }
    setPaused(false);
  });
});

// ---------------- PLAYER ACTIONS: JUMP, PUNCH, KICK, DUCK, DODGE ----------------
function tryPlayerJump() {
  if (player.isRagdoll || player.action === "in_bed" || player.action === "blackout" || player.action === "get_up" || player.action === "stumble_fall") return;
  if (!player.grounded) return;
  const isShrooms = player.tripTimer > 0 && player.tripType === "shrooms";
  player.vel.y = isShrooms ? 14.2 : 10.6; // Shrooms = floaty moon-gravity rooftop leaps!
  player.grounded = false;
  sfx.playWhoosh(isShrooms ? 0.92 : 1.25);
  flashChip("jump");
}

function tryPlayerAttack(move) {
  if (player.isRagdoll || player.action === "in_bed" || player.action === "blackout" || player.action === "get_up" || player.action === "stumble_fall") return;
  if (player.action === "punch_left" || player.action === "punch_right" || player.action === "kick") return;

  player.action = move;
  player.actionTime = 0;
  player.actionDur = move === "kick" ? 0.42 : 0.30;
  player.hitDealtThisSwing = false;

  // Face camera forward direction when throwing blows
  const forwardX = -Math.sin(camYaw);
  const forwardZ = -Math.cos(camYaw);
  player.yaw = Math.atan2(forwardX, forwardZ);

  // Small forward lunge step into punches/kicks
  const lunge = move === "kick" ? 5.5 : 3.2;
  player.vel.x += forwardX * lunge;
  player.vel.z += forwardZ * lunge;

  sfx.playWhoosh(move === "kick" ? 0.72 : 1.05);
  flashChip(move === "punch_left" ? "lmb" : move === "punch_right" ? "rmb" : "kick");
}

function tryPlayerDodge() {
  if (player.isRagdoll || player.action === "in_bed" || player.action === "blackout" || player.action === "get_up" || player.action === "stumble_fall") return;
  if (player.action === "dodge") return;

  player.action = "dodge";
  player.actionTime = 0;
  player.actionDur = 0.28;
  player.dodgeInvuln = 0.42;

  // Dodge along held lateral key, or crisp right sidestep by default
  const rightX = Math.cos(camYaw);
  const rightZ = -Math.sin(camYaw);
  const dir = keys["KeyA"] ? -1 : 1;
  player.vel.x = rightX * dir * 13.5;
  player.vel.z = rightZ * dir * 13.5;
  sfx.playWhoosh(1.4);
  flashChip("dodge");
}

// Exaggerated Manhattan Fist-Fight Hitbox Check (NO HEALTH BARS — pure sky-launching physics!)
function resolvePlayerMeleeHit() {
  if (player.hitDealtThisSwing) return;
  const reach = player.action === "kick" ? 2.55 : 2.15;
  const fwdX = Math.sin(player.yaw);
  const fwdZ = Math.cos(player.yaw);

  let hitAny = false;
  for (const npc of npcManager.npcs) {
    if (npc.action === "ragdoll" || npc.action === "passed_out") continue;
    const dx = npc.pos.x - player.pos.x;
    const dy = (npc.pos.y + 0.9) - (player.pos.y + 0.9);
    const dz = npc.pos.z - player.pos.z;
    if (Math.abs(dy) > 1.7) continue;
    const dist = Math.hypot(dx, dz);
    if (dist > reach) continue;
    const dot = (dx * fwdX + dz * fwdZ) / (dist || 1);
    if (dot < 0.22 && dist > 0.85) continue;

    hitAny = true;
    const isDuckUppercut = player.wasDuckingTimer > 0;
    const isKick = player.action === "kick";
    const isRight = player.action === "punch_right";

    // Punchy Manhattan launch power (globally tuned for fun street-to-street arcs; Stardust = Supernova!)
    const drunkBoost = 1 + player.drunk * 0.2;
    const stardustBoost = (player.tripTimer > 0 && player.tripType === "stardust") ? 1.75 : 1.0;
    let horizPower = (isKick ? 28 : isRight ? 21 : 16) * stardustBoost;
    let upPower = (isKick ? 14.5 : isRight ? 11.5 : 8.5) * stardustBoost;
    let popLabel = stardustBoost > 1 ? "🌌 SUPERNOVA!!" : (isKick ? "BOOTED!!" : isRight ? "WHAM!!" : "BAM!!");
    let popColor = stardustBoost > 1 ? "#48e5ff" : "#fff24c";

    if (isDuckUppercut) {
      upPower = 19;
      horizPower = 24;
      popLabel = "UPPERCUT!!";
      popColor = "#ff4fd8";
    }

    const dirX = dist > 0.2 ? (dx / dist) * 0.55 + fwdX * 0.45 : fwdX;
    const dirZ = dist > 0.2 ? (dz / dist) * 0.55 + fwdZ * 0.45 : fwdZ;
    const dLen = Math.hypot(dirX, dirZ) || 1;

    npcManager.launchNpc(npc, dirX / dLen, dirZ / dLen, horizPower * drunkBoost, upPower * drunkBoost, sfx, true);
    // Hitting an opposite-gender NPC drops their Vibe meter to 0 and tanks their Flirt Odds dramatically!
    if (npc.gender !== player.gender && !npc.isBartender && !npc.isDrugDealer) {
      npc.vibe = 0;
      npc.chemistry = Math.max(6, Math.round(npc.chemistry * 0.20));
      npc.wasHitByPlayer = true;
      if (player.followingDate === npc) player.followingDate = null;
      if (player.leadingStoreNpc === npc) player.leadingStoreNpc = null;
      if (player.threesomeWaiter === npc) player.threesomeWaiter = null;
      if (player.threesomeRecruit === npc) player.threesomeRecruit = null;
      if (player.aptPartners.includes(npc)) player.aptPartners = player.aptPartners.filter((p) => p !== npc);
      updateDateBanner();
    }
    spawnImpactPop(new THREE.Vector3(npc.pos.x, npc.pos.y + 1.6, npc.pos.z), popLabel, popColor);
    stats.launches++;
    dom.statLaunches.textContent = String(stats.launches);
  }

  if (hitAny) {
    player.hitDealtThisSwing = true;
    hitStopTimer = 0.055; // crisp arcade hit-stop!
    screenShake = 0.38;
    flashAmount = 0.85;
  }
}

// ---------------- INTERACT ([E] TALK / ORDER DRINK / APARTMENT HOOKUP) ----------------
function findBestInteraction() {
  // 1. If 1 or 2 date partners are ready (`apt_date`) and you're on ANY 2nd-floor apartment!
  if (player.location?.floor === "apartment") {
    const activeAptDates = player.aptPartners.length
      ? player.aptPartners.filter((p) => p.mood === "apt_date" && player.pos.distanceTo(p.pos) < 12)
      : (player.followingDate && player.followingDate.mood === "apt_date" && player.pos.distanceTo(player.followingDate.pos) < 12 ? [player.followingDate] : []);

    if (activeAptDates.length >= 2) {
      return {
        type: "hookup",
        partners: activeAptDates.slice(0, 2),
        buildingName: player.location.building.name,
        label: `Go to Bed with ${activeAptDates[0].name} & ${activeAptDates[1].name} ♥♥ (3-Way!)`
      };
    } else if (activeAptDates.length === 1 && player.aptPartners.length <= 1) {
      return {
        type: "hookup",
        partners: [activeAptDates[0]],
        buildingName: player.location.building.name,
        label: `Go to Bed with ${activeAptDates[0].name} ♥`
      };
    } else if (relationship.phase === 4 && relationship.pendingSpouseBed && relationship.activePartner && player.pos.distanceTo(relationship.activePartner.pos) < 12) {
      return {
        type: "hookup",
        partners: [relationship.activePartner],
        buildingName: player.location.building.name,
        label: `💍 Go to Bed with Your Spouse (${relationship.activePartner.name}) ♥`
      };
    }
  }

  // 2. Bartender drink order counter OR Your Midtown Loft Bed (Sleep til Tomorrow!) / Dirty Dishes Sink!
  let best = null;
  let bestDist = 3.8;
  for (const inter of world.interactables) {
    if (inter.type === "bartender") {
      const d = player.pos.distanceTo(inter.pos);
      if (d < bestDist) {
        bestDist = d;
        const withSpouse = relationship.phase === 4 && relationship.activePartner && relationship.activePartner.action !== "passed_out" && relationship.activePartner.pos.distanceTo(player.pos) < 16;
        const withBuddy = player.drinkingBuddy && player.drinkingBuddy.mood === "buddy_drinks" && player.drinkingBuddy.pos.distanceTo(player.pos) < 16;
        const withDate = player.followingDate && player.followingDate.mood === "bar_date" && player.followingDate.pos.distanceTo(player.pos) < 14;
        best = {
          type: "bartender",
          inter,
          label: withSpouse
            ? `💍 Drinks with Your Spouse (${relationship.activePartner.name})! (${inter.barName})`
            : withBuddy
              ? `🍻 Buddy Drink-Off with ${player.drinkingBuddy.name}! (${inter.barName})`
              : withDate
                ? `Order Drink for ${player.followingDate.name} ♥ (${inter.barName})`
                : inter.label
        };
      }
    } else if (inter.type === "cafe_barista") {
      const d = player.pos.distanceTo(inter.pos);
      if (d < bestDist) {
        bestDist = d;
        best = {
          type: "cafe_barista",
          inter,
          label: inter.label
        };
      }
    } else if (inter.type === "store_clerk") {
      const d = player.pos.distanceTo(inter.pos);
      if (d < bestDist) {
        bestDist = d;
        best = {
          type: "store_clerk",
          inter,
          label: inter.label
        };
      }
    } else if (inter.type === "drug_dealer") {
      const d = player.pos.distanceTo(inter.pos);
      if (d < bestDist) {
        bestDist = d;
        best = {
          type: "drug_dealer",
          inter,
          label: inter.label
        };
      }
    } else if (inter.type === "watch_tv" && player.location?.building?.isPlayerHome && player.location?.floor === "apartment") {
      const d = player.pos.distanceTo(inter.pos);
      if (d < 3.0 && d < bestDist) {
        bestDist = d;
        best = {
          type: "watch_tv",
          inter,
          label: inter.label
        };
      }
    } else if (inter.type === "apartment_bed" && inter.isPlayerHome && player.location?.floor === "apartment") {
      const d = player.pos.distanceTo(inter.pos);
      if (d < 2.6 && d < bestDist) {
        bestDist = d;
        best = {
          type: "sleep_home",
          inter,
          label: `🛏️ Sleep in Your Loft Bed (Next Morning · Day ${currentDay + 1})`
        };
      }
    }
  }

  // 2b. Phase 2 Dirty Dishes Sink interaction inside Your Midtown Loft
  if (relationship.phase === 2 && relationship.currentCohabEvent?.id === "dirty_dishes" && world.playerApt?.sinkPos && player.location?.building?.isPlayerHome && player.location?.floor === "apartment") {
    const dSink = player.pos.distanceTo(world.playerApt.sinkPos);
    if (dSink < 2.8 && dSink < bestDist) {
      bestDist = dSink;
      best = {
        type: "cohab_event",
        label: `🍽️ Confront ${relationship.activePartner?.name} About the Dirty Dishes!`
      };
    }
  }

  // 3. Nearest non-ragdoll NPC to talk / flirt / insult (or unresponsive passed-out NPC / Relationship Partner / Ex!)
  for (const npc of npcManager.npcs) {
    if (npc.action === "ragdoll" || npc.isBartender || npc.isDrugDealer) continue;
    const d = player.pos.distanceTo(npc.pos);
    if (d < bestDist) {
      bestDist = d;
      if (npc.action === "passed_out") {
        best = {
          type: "passed_out_npc",
          npc,
          label: `💤 ${npc.name} is passed out on the floor (unresponsive til Day ${(npc.passedOutDay || currentDay) + 1})`
        };
      } else if (relationship.activePartner === npc) {
        const tag = relationship.phase === 4 ? "💍 Talk to Spouse"
          : relationship.phase === 3 ? "⚔️💍 Marriage Boss"
          : relationship.phase === 2 ? `🏠 ${relationship.currentCohabEvent?.icon || "♥"} Talk to Live-In Partner`
          : "💕 Talk to Partner";
        best = {
          type: "npc",
          npc,
          label: `${tag} (${npc.name})`
        };
      } else if (npc.relStage === "ex" && !relationship.activePartner) {
        best = {
          type: "npc",
          npc,
          label: `💔 Talk to Your Ex (${npc.name})`
        };
      } else {
        best = {
          type: "npc",
          npc,
          label: `Talk to ${npc.name}${npc.gender !== player.gender && npc.barId && npc.chemistry >= 45 && !npc.wasHitByPlayer ? " ♥" : ""}`
        };
      }
    }
  }

  return best;
}

function triggerInteract() {
  const target = findBestInteraction();
  if (!target) return;

  if (target.type === "passed_out_npc") {
    sfx.playBoing();
    showToast(`💤 ${target.npc.name} is passed out cold on the floor — unresponsive until Day ${(target.npc.passedOutDay || currentDay) + 1}! (Press [T] to advance to morning)`);
    return;
  }

  if (target.type === "watch_tv") {
    startWatchingTv();
    return;
  }

  if (target.type === "sleep_home") {
    player.drunk = 0;
    applyTimeMood(2, false);
    advanceToNextDay(true);
    sfx.playChime(true);
    return;
  }

  if (target.type === "cohab_event" && relationship.currentCohabEvent) {
    document.exitPointerLock?.();
    relationship.openPhase2CohabModal(relationship.currentCohabEvent);
    return;
  }

  document.exitPointerLock?.();

  if (target.type === "hookup") {
    pendingHookupTarget = target.partners;
    const labelNames = target.partners.map((p) => p.name).join(" & ");
    if (target.partners.length >= 2) {
      minigame.startThreesomeChampagne(labelNames, target.buildingName);
    } else {
      minigame.start(player.gender, labelNames, target.buildingName);
    }
  } else if (target.type === "bartender") {
    const spouseNearby = relationship.phase === 4 && relationship.activePartner && relationship.activePartner.action !== "passed_out" && relationship.activePartner.pos.distanceTo(player.pos) < 16
      ? relationship.activePartner
      : null;
    const buddyNearby = spouseNearby || (player.drinkingBuddy && player.drinkingBuddy.mood === "buddy_drinks" && player.drinkingBuddy.pos.distanceTo(player.pos) < 16
      ? player.drinkingBuddy
      : null);
    const dateNearby = player.followingDate && player.followingDate.mood === "bar_date" && player.followingDate.pos.distanceTo(player.pos) < 16
      ? player.followingDate
      : null;
    social.openBarMenu(target.inter.barId, dateNearby, buddyNearby);
  } else if (target.type === "cafe_barista") {
    social.openBarMenu("bleeker_cafe");
  } else if (target.type === "store_clerk") {
    social.openStoreMenu(target.inter.storeTheme, target.inter.barName);
  } else if (target.type === "drug_dealer") {
    social.openDealerMenu(target.inter.dealerName, target.inter.alleyName);
  } else if (target.type === "npc") {
    // Check if this NPC is our active Phase 1/2/3 partner or an Ex offering to get back together!
    if (relationship.tryInteractWithNpc(target.npc)) return;
    if (target.npc.gender !== player.gender) {
      courting.open(target.npc);
    } else {
      social.openDialogue(target.npc);
    }
  }
}

// ---------------- UNIFIED PLAYER RAGDOLL LAUNCH (Car Smash, NPC Payback, Explosion Shockwave) ----------------
// Full-speed 100% normal time (slow-mo disabled!) with dramatic aerial follow cam all the way up & down!
function launchPlayerRagdoll(vx, vy, vz, bannerLabel) {
  player.isRagdoll = true;
  player.ragdollTime = 0;
  player.pos.y = Math.max(player.pos.y, 0.36); // Clear asphalt/curb on frame 0 so upward flight never clips at 120 FPS!
  player.ragdollPeakY = player.pos.y;
  player.ragdollLabel = bannerLabel;
  player.action = "ragdoll";
  player.actionTime = 0;
  player.grounded = false;
  player.vel.set(vx, vy, vz);
  player.ragdollSpin.set(0, 0, 0);
  player.ragdollSpinVel.set(
    (Math.random() > 0.5 ? 1 : -1) * (7.5 + Math.random() * 3.5),
    (Math.random() - 0.5) * 9,
    (Math.random() - 0.5) * 9
  );
  player.slowMoTimer = 0;
  timeScale = 1.0;
  slowMoAlpha = 0;
  screenShake = 0.42;
}

function handlePlayerHitByCar(car) {
  sfx.playCarSmash(!!car.isTaxi);
  const carDir = car.vel.clone().normalize();
  // Diagonal cross-street launch so taxis/cars send you flying across the avenue!
  const sideSign = Math.random() > 0.5 ? 1 : -1;
  const perpX = -carDir.z * sideSign;
  const perpZ = carDir.x * sideSign;
  launchPlayerRagdoll(
    carDir.x * 22.0 + perpX * 13.5,
    18.5,
    carDir.z * 22.0 + perpZ * 13.5,
    car.isTaxi ? "TAXI SMASH!!" : "MIDTOWN EXPRESS!!"
  );
  spawnImpactPop(new THREE.Vector3(player.pos.x, player.pos.y + 1.8, player.pos.z), car.isTaxi ? "TAXI SMASH!!" : "CAR SMASH!!", "#ffb838");
}

function handleCarExplosion(center) {
  const distToPlayer = player.pos.distanceTo(center);
  if (gameStarted && distToPlayer < 75) {
    sfx.playExplosion();
    spawnImpactPop(new THREE.Vector3(center.x, 3.0, center.z), "💥 KABOOM!!", "#ff7722");
  }
  if (gameStarted && distToPlayer < 32) {
    screenShake = Math.max(screenShake, 0.55 * (1 - distToPlayer / 32));
  }

  // Tighter, punchier shockwave radius & impact power
  const BLAST_RADIUS = 12;
  for (const npc of npcManager.npcs) {
    const dx = npc.pos.x - center.x;
    const dz = npc.pos.z - center.z;
    const dist = Math.hypot(dx, dz);
    if (dist < BLAST_RADIUS && Math.abs(npc.pos.y - center.y) < 8) {
      const falloff = 1 - dist / BLAST_RADIUS;
      const nx = dist > 0.1 ? dx / dist : Math.cos(Math.random() * 6.28);
      const nz = dist > 0.1 ? dz / dist : Math.sin(Math.random() * 6.28);
      npcManager.launchNpc(npc, nx, nz, 7 + falloff * 7, 5 + falloff * 4.5, null, false, false);
    }
  }

  if (gameStarted && !social.isOpen() && !player.isRagdoll && distToPlayer < BLAST_RADIUS && Math.abs(player.pos.y - center.y) < 8) {
    const dx = player.pos.x - center.x;
    const dz = player.pos.z - center.z;
    const d2 = Math.hypot(dx, dz) || 1;
    const falloff = 1 - Math.min(1, distToPlayer / BLAST_RADIUS);
    launchPlayerRagdoll(
      (dx / d2) * (7.5 + falloff * 6.5),
      5.5 + falloff * 4.0,
      (dz / d2) * (7.5 + falloff * 6.5),
      "SHOCKWAVE!!"
    );
  }
}

// ---------------- FLOATING NPC BUBBLES & MINIMAP ----------------
const bubblePool = new Map();

const _headProj = new THREE.Vector3();

function updateSpeechBubbles() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  const candidates = [];
  for (const npc of npcManager.npcs) {
    if (!gameStarted || isPaused || !npc.barkText || npc.barkTimer <= 0) continue;
    if (Math.abs(npc.pos.y - player.pos.y) > 2.4) continue;
    const dx = npc.pos.x - player.pos.x;
    const dz = npc.pos.z - player.pos.z;
    const distSq = dx * dx + dz * dz;
    if (distSq < 196) candidates.push({ npc, distSq });
  }
  candidates.sort((a, b) => a.distSq - b.distSq);
  const visibleSet = new Set(candidates.slice(0, 3).map((c) => c.npc.id));

  for (const npc of npcManager.npcs) {
    let el = bubblePool.get(npc.id);
    if (!visibleSet.has(npc.id)) {
      if (el && el.style.display !== "none") el.style.display = "none";
      continue;
    }

    _headProj.set(npc.pos.x, npc.pos.y + 2.18, npc.pos.z).project(camera);
    if (_headProj.z > 1) {
      if (el && el.style.display !== "none") el.style.display = "none";
      continue;
    }

    if (!el) {
      el = document.createElement("div");
      el.className = "npc-bubble";
      dom.bubbleLayer.appendChild(el);
      bubblePool.set(npc.id, el);
    }

    el.style.display = "block";
    const text = `${npc.name}: ${npc.barkText}`;
    if (el.textContent !== text) el.textContent = text;
    const cls = `npc-bubble ${npc.barkType}`;
    if (el.className !== cls) el.className = cls;
    el.style.left = `${(_headProj.x * 0.5 + 0.5) * w}px`;
    el.style.top = `${(-_headProj.y * 0.5 + 0.5) * h}px`;
  }
}

const mmCtx = dom.minimapCanvas.getContext("2d");

function renderMinimap() {
  const S = 150;
  const scale = S / 160; // maps [-80..+80] to [0..150]
  const toM = (v) => v * scale + S / 2;

  mmCtx.fillStyle = "#0e1220";
  mmCtx.fillRect(0, 0, S, S);

  // Draw roads
  mmCtx.fillStyle = "#222736";
  [-70, 0, 70].forEach((r) => {
    mmCtx.fillRect(toM(r - 7), 0, 14 * scale, S);
    mmCtx.fillRect(0, toM(r - 7), S, 14 * scale);
  });

  // Draw 16 enterable buildings color-coded by type (Your Midtown Loft highlighted in gold border!)
  for (const b of world.buildings) {
    mmCtx.fillStyle = b.barId === "velvet" ? "#ff4fd8"
      : b.barId === "omalleys" ? "#43f07d"
      : b.isPlayerHome ? "#48c9ff"
      : b.kind === "apartment" ? "#3b8fc2"
      : "#a67b3c";
    mmCtx.fillRect(toM(b.minX), toM(b.minZ), b.W * scale, b.D * scale);
    if (b.isPlayerHome) {
      mmCtx.strokeStyle = "#ffd447";
      mmCtx.lineWidth = 1.6;
      mmCtx.strokeRect(toM(b.minX), toM(b.minZ), b.W * scale, b.D * scale);
    }
    if (relationship.phase === 1 && relationship.currentMeetup?.buildingId === b.id) {
      mmCtx.strokeStyle = "#ff4fd8";
      mmCtx.lineWidth = 2.0;
      mmCtx.strokeRect(toM(b.minX) - 1, toM(b.minZ) - 1, b.W * scale + 2, b.D * scale + 2);
    }
    if (player.leadingStoreNpc?.mood === "leading_to_store" && player.leadingStoreNpc.targetStore?.id === b.id) {
      mmCtx.strokeStyle = "#ffd028";
      mmCtx.lineWidth = 2.2;
      mmCtx.strokeRect(toM(b.minX) - 1, toM(b.minZ) - 1, b.W * scale + 2, b.D * scale + 2);
    }
  }

  // Moving taxis & cars (only show alive cars)
  for (const car of traffic.cars) {
    if (!car.alive) continue;
    mmCtx.fillStyle = car.isTaxi ? "#ffd028" : "#8f9bb3";
    mmCtx.fillRect(toM(car.pos.x) - 1.5, toM(car.pos.z) - 1.5, 3, 3);
  }

  // NPCs (highlight alley dealers in glowing violet, spouse/waiting/store-leading in gold, dates in pink, buddy in amber!)
  for (const npc of npcManager.npcs) {
    const isDealer = !!npc.isDrugDealer;
    const isSpouse = npc.relStage === "married";
    const isWaiter = npc.mood === "waiting_threesome";
    const isStoreLead = npc.mood === "leading_to_store";
    const isBuddy = npc.mood === "buddy_drinks";
    const isDate = npc.mood === "bar_date" || npc.mood === "apt_date" || npc.mood === "threesome_recruit";
    const isOut = npc.action === "passed_out";
    mmCtx.fillStyle = isDealer ? "#c84bff" : isOut ? "#8a78a8" : (isWaiter || isSpouse || isStoreLead) ? "#ffd028" : isBuddy ? "#ffae2b" : isDate ? "#ff4fd8" : npc.mood === "hostile" ? "#ff4455" : "rgba(255,255,255,0.5)";
    const r = (isWaiter || isSpouse || isStoreLead) ? 4.0 : (isDate || isBuddy) ? 3.2 : isDealer ? 3.0 : isOut ? 2.4 : 1.5;
    mmCtx.beginPath();
    mmCtx.arc(toM(npc.pos.x), toM(npc.pos.z), r, 0, Math.PI * 2);
    mmCtx.fill();
  }

  // Active Store Waypoint on Minimap (pulsing beacon + dashed route line to target store!)
  const activeStoreTarget = (player.leadingStoreNpc?.mood === "leading_to_store" && player.leadingStoreNpc.targetStore)
    ? player.leadingStoreNpc.targetStore
    : null;
  if (activeStoreTarget) {
    const sx = toM(activeStoreTarget.cx);
    const sz = toM(activeStoreTarget.cz);
    const px0 = toM(player.pos.x);
    const pz0 = toM(player.pos.z);
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.008);

    // Subtle dashed gold guide line from player to target store
    mmCtx.save();
    mmCtx.strokeStyle = "rgba(255, 212, 71, 0.72)";
    mmCtx.lineWidth = 1.4;
    mmCtx.setLineDash([3, 3]);
    mmCtx.beginPath();
    mmCtx.moveTo(px0, pz0);
    mmCtx.lineTo(sx, sz);
    mmCtx.stroke();
    mmCtx.restore();

    // Pulsing outer ring + bright gold diamond waypoint pin on the target store!
    mmCtx.strokeStyle = `rgba(255, 224, 61, ${0.55 + pulse * 0.45})`;
    mmCtx.lineWidth = 1.8;
    mmCtx.beginPath();
    mmCtx.arc(sx, sz, 5.2 + pulse * 3.0, 0, Math.PI * 2);
    mmCtx.stroke();

    mmCtx.fillStyle = "#ffe03d";
    mmCtx.beginPath();
    mmCtx.moveTo(sx, sz - 4.2);
    mmCtx.lineTo(sx + 4.2, sz);
    mmCtx.lineTo(sx, sz + 4.2);
    mmCtx.lineTo(sx - 4.2, sz);
    mmCtx.closePath();
    mmCtx.fill();
    mmCtx.fillStyle = "#ffffff";
    mmCtx.beginPath();
    mmCtx.arc(sx, sz, 1.5, 0, Math.PI * 2);
    mmCtx.fill();
  }

  // Player marker + facing cone
  const px = toM(player.pos.x);
  const pz = toM(player.pos.z);
  mmCtx.fillStyle = "#48e5ff";
  mmCtx.beginPath();
  mmCtx.arc(px, pz, 3.6, 0, Math.PI * 2);
  mmCtx.fill();
  mmCtx.strokeStyle = "#ffffff";
  mmCtx.lineWidth = 1.6;
  mmCtx.beginPath();
  mmCtx.moveTo(px, pz);
  mmCtx.lineTo(px + Math.sin(player.yaw) * 8, pz + Math.cos(player.yaw) * 8);
  mmCtx.stroke();
}

// ---------------- UPDATE PLAYER MOVEMENT & PHYSICS ----------------
function updatePlayer(dt, rawDt) {
  // Smooth buzz sobering over time
  if (player.drunk > 0) {
    player.drunk = Math.max(0, player.drunk - rawDt * 0.0045);
  }

  // 30-second Psychedelic Alley Drug Trip countdown & smooth cosmic sky/filter blend!
  if (player.tripTimer > 0) {
    player.tripTimer = Math.max(0, player.tripTimer - rawDt);
    const fadeTarget = player.tripTimer < 2.2 ? Math.max(0, player.tripTimer / 2.2) : 1.0;
    player.tripFade += (fadeTarget - player.tripFade) * Math.min(1, rawDt * 3.8);
    if (player.tripTimer <= 0) {
      player.tripFade = 0;
      cosmicSkyMesh.visible = false;
      applyTimeMood(timeMoodIdx, false);
    }
  } else if (player.tripFade > 0.001) {
    player.tripFade = Math.max(0, player.tripFade - rawDt * 2.0);
    if (player.tripFade <= 0.001) {
      player.tripFade = 0;
      cosmicSkyMesh.visible = false;
      applyTimeMood(timeMoodIdx, false);
    }
  }

  if (player.wasDuckingTimer > 0) player.wasDuckingTimer -= dt;
  if (player.dodgeInvuln > 0) player.dodgeInvuln -= dt;

  // Arrow-key camera look fallback (also reversed during trip!)
  const arrowSens = 2.0 * rawDt * (player.tripTimer > 0 ? -1 : 1);
  if (keys["ArrowLeft"]) camYaw += arrowSens;
  if (keys["ArrowRight"]) camYaw -= arrowSens;
  if (keys["ArrowUp"]) camPitch = THREE.MathUtils.clamp(camPitch - arrowSens * 0.7, -0.35, 1.05);
  if (keys["ArrowDown"]) camPitch = THREE.MathUtils.clamp(camPitch + arrowSens * 0.7, -0.35, 1.05);

  // Slow-mo disabled: keep full 100% normal speed at all times!
  timeScale = 1.0;
  slowMoAlpha = 0;

  // 1. PLAYER AIRBORNE RAGDOLL LAUNCH (Car Smash, NPC Payback Punch, or Explosion Shockwave!)
  if (player.isRagdoll) {
    player.ragdollTime += rawDt;
    player.actionTime += dt;
    player.vel.y -= 21.0 * dt;
    player.pos.addScaledVector(player.vel, dt);
    player.ragdollSpin.addScaledVector(player.ragdollSpinVel, dt);
    if (player.pos.y > player.ragdollPeakY) player.ragdollPeakY = player.pos.y;

    const bounced = world.resolveRagdollBounce(player.pos, player.vel, 0.5);
    if (bounced) {
      player.ragdollSpinVel.multiplyScalar(0.6);
      sfx.playBounce();
    }

    const horizSpd = Math.hypot(player.vel.x, player.vel.z);
    if (player.actionTime > 0.55 && horizSpd < 1.5 && Math.abs(player.vel.y) < 1.1) {
      player.isRagdoll = false;
      player.action = "get_up";
      player.actionTime = 0;
      player.actionDur = 1.7;
      player.vel.set(0, 0, 0);
    }

    player.rig.root.position.copy(player.pos);
    player.rig.root.rotation.y = player.yaw;
    animateCharacterRig(player.rig, dt, {
      speed: 0, drunk: player.drunk, grounded: false,
      action: "ragdoll", actionTime: player.actionTime, actionDur: 3, ragdollSpin: player.ragdollSpin
    });
    return;
  }

  if (tvWatching) {
    player.vel.set(0, 0, 0);
    player.speed = 0;
    player.rig.root.position.copy(player.pos);
    player.rig.root.rotation.y = player.yaw;
    animateCharacterRig(player.rig, dt, {
      speed: 0, drunk: player.drunk, grounded: true,
      action: "sit_couch", actionTime: tvWatchElapsed, actionDur: 1.0
    });
    return;
  }

  // 1a. DRUNK BLACKOUT: crumple to ground -> fade to black -> wake up right on the floor where you passed out!
  if (player.action === "blackout") {
    player.blackoutTimer += rawDt;
    player.actionTime += dt;
    player.vel.set(0, 0, 0);

    if (player.blackoutPhase === "crumple") {
      // Collapse onto the ground while screen fades smoothly to black (0 -> 1.95s)
      const fadeIn = Math.min(1, Math.max(0, (player.blackoutTimer - 0.35) / 1.35));
      dom.blackoutOverlay.style.opacity = String(fadeIn);
      if (player.blackoutTimer >= 1.95) {
        // Screen is completely black -> stay RIGHT ON THE FLOOR where you passed out!
        player.drunk = 0.24; // wake up groggy/hungover
        player.blackoutPhase = "wake";
        player.blackoutTimer = 0;
        applyTimeMood(2, false); // Next morning Bright Day!
        advanceToNextDay(false);
        const locName = player.location?.name ? player.location.name.toUpperCase() : "MANHATTAN FLOOR";
        dom.blackoutText.textContent = `THE NEXT MORNING — DAY ${currentDay} (FLOOR · ${locName})`;
      }
      player.rig.root.position.copy(player.pos);
      player.rig.root.rotation.y = player.yaw;
      animateCharacterRig(player.rig, dt, {
        speed: 0, drunk: 1.0, grounded: true,
        action: "stumble_fall", actionTime: player.actionTime, actionDur: 1.5
      });
      return;
    } else {
      // Hold black briefly (0.8s), then fade back in showing you waking up right on the floor!
      const fadeOut = player.blackoutTimer < 0.8 ? 1 : Math.max(0, 1 - (player.blackoutTimer - 0.8) / 1.1);
      dom.blackoutOverlay.style.opacity = String(fadeOut);
      if (player.blackoutTimer >= 1.95) {
        dom.blackoutOverlay.classList.add("hidden");
        dom.blackoutOverlay.style.opacity = "0";
        player.blackoutPhase = "none";
        player.action = "get_up";
        player.actionTime = 0;
        player.actionDur = 1.65;
        showToast(`🤕 Ughh... you woke up hungover right on the floor where you passed out! (Day ${currentDay})`);
      }
      player.rig.root.position.copy(player.pos);
      player.rig.root.rotation.y = player.yaw;
      animateCharacterRig(player.rig, dt, {
        speed: 0, drunk: player.drunk, grounded: true,
        action: "passed_out", actionTime: player.actionTime, actionDur: 1.0
      });
      return;
    }
  }

  // 1b. STAYING IN BED FOR 3 SECONDS WITH FLOATING HEARTS (NPC stays 20s!)
  if (tvWatching && world.loftTvCenter && world.loftCouchSeatPos) {
    // Cozy over-the-shoulder living-room camera showing you chilling on the couch + live 4K NYC TV!
    const seat = world.loftCouchSeatPos;
    const tvC = world.loftTvCenter;
    _camPivot.set(tvC.x, tvC.y - 0.14, tvC.z);
    _camIdeal.set(seat.x + 1.25, seat.y + 1.98, seat.z - 1.05);
    smoothCamPos.lerp(_camIdeal, Math.min(1, rawDt * 7));
    smoothLookAt.lerp(_camPivot, Math.min(1, rawDt * 9));
    camera.position.copy(smoothCamPos);
    camera.lookAt(smoothLookAt);
    return;
  }

  if (player.action === "in_bed") {
    player.bedRestTimer -= rawDt;
    player.actionTime += dt;
    player.vel.set(0, 0, 0);
    if (player.bedRestTimer <= 0) {
      player.bedRestTimer = 0;
      player.bedPartner = null;
      if (player.bedExitPos) player.pos.copy(player.bedExitPos);
      player.action = "get_up";
      player.actionTime = 0;
      player.actionDur = 1.0;
      if (pendingCheatingLovers && relationship.phase === 4 && relationship.activePartner) {
        const lovers = pendingCheatingLovers;
        pendingCheatingLovers = null;
        setTimeout(() => {
          if (relationship.phase === 4 && relationship.activePartner) {
            relationship.openCheatingCaughtModal(lovers);
          }
        }, 1100);
      }
    }
    player.rig.root.position.copy(player.pos);
    player.rig.root.rotation.y = player.yaw;
    animateCharacterRig(player.rig, dt, {
      speed: 0, drunk: player.drunk, grounded: true,
      action: "in_bed", actionTime: player.actionTime, actionDur: player.actionDur
    });
    return;
  }

  // 2. SLOWLY GETTING BACK UP OR DRUNK STUMBLE FALL
  if (player.action === "get_up" || player.action === "stumble_fall") {
    player.actionTime += dt;
    player.vel.x *= 0.85;
    player.vel.z *= 0.85;
    player.vel.y -= 24 * dt;
    player.pos.addScaledVector(player.vel, dt);
    player.grounded = world.resolveActorCollision(player.pos, player.vel, 0.42, 1.75);
    if (player.actionTime >= player.actionDur) {
      if (player.action === "stumble_fall") {
        player.action = "get_up";
        player.actionTime = 0;
        player.actionDur = 1.6;
      } else {
        player.action = "none";
        player.actionTime = 0;
      }
    }
    player.rig.root.position.copy(player.pos);
    player.rig.root.rotation.y = player.yaw;
    animateCharacterRig(player.rig, dt, {
      speed: 0, drunk: player.drunk, grounded: true,
      action: player.action, actionTime: player.actionTime, actionDur: player.actionDur
    });
    return;
  }

  // 3. STANDARD MOVEMENT + DUCK + HOLD [R] DANCE + COMBAT SWINGS
  const isDuckHeld = !!(keys["KeyC"] || keys["ControlLeft"] || keys["ControlRight"]);
  const isDanceHeld = !!(keys["KeyR"] && !anyUiModalOpen() && player.grounded && !isDuckHeld);
  const danceActionName = player.gender === "woman" ? "dance_twerk" : "dance_carlton";

  if (isDanceHeld && (player.action === "none" || player.action === "dance_twerk" || player.action === "dance_carlton")) {
    if (player.action !== danceActionName) {
      player.action = danceActionName;
      player.actionTime = 0;
      player.dancePulseTimer = 0.35;
    } else {
      player.actionTime += dt;
    }
    dom.chips.dance?.classList.add("active");
    dom.chips.duck.classList.remove("active");

    // Impress nearby NPCs with your moves!
    player.dancePulseTimer = (player.dancePulseTimer || 0) - rawDt;
    if (player.dancePulseTimer <= 0) {
      player.dancePulseTimer = 0.95;
      const nowMs = performance.now();
      for (const npc of npcManager.npcs) {
        if (npc.isBartender || npc.isDrugDealer || npc.action === "ragdoll" || npc.action === "passed_out" || npc.action === "in_bed" || npc.mood === "hostile") continue;
        if (Math.abs(npc.pos.y - player.pos.y) > 1.8) continue;
        const dx = player.pos.x - npc.pos.x;
        const dz = player.pos.z - npc.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 7.8) continue;

        // Nearby NPC turns to watch your dance!
        npc.yaw = Math.atan2(dx, dz);
        const oppGender = npc.gender !== player.gender;

        if (oppGender) {
          if (npc.chemistry > 17) {
            npc.vibe = Math.min(100, npc.vibe + 8);
            npc.chemistry = Math.min(98, npc.chemistry + 4);
            if (!npc.lastDanceReact || nowMs - npc.lastDanceReact > 4500) {
              npc.lastDanceReact = nowMs;
              const lines = player.gender === "woman"
                ? [
                  "DAAAMN!! Look at those moves!! 🔥♥",
                  "WHOA—okay, she's got my full attention!! ♥",
                  "Sheesh!! Throw it back, queen!! 🔥",
                  "Alright, drinks are DEFINITELY on me now!! ♥"
                ]
                : [
                  "OMG IS THAT THE CARLTON?! Haha okay I'm obsessed!! ♥",
                  "Haha wait—why is that actually kinda cute?! 🔥♥",
                  "Okay goofy king, you actually got rhythm!! ♥",
                  "Not the Fresh Prince moves in Midtown!! I love it ♥"
                ];
              npc.barkText = lines[Math.floor(Math.random() * lines.length)];
              npc.barkType = "flirt";
              npc.barkTimer = 3.8;
              spawnImpactPop(new THREE.Vector3(npc.pos.x, npc.pos.y + 2.0, npc.pos.z), "♥ IMPRESSED!", "#ff4fd8");
              sfx.playChime(true);
            }
          } else if (!npc.lastDanceReact || nowMs - npc.lastDanceReact > 6000) {
            npc.lastDanceReact = nowMs;
            npc.barkText = player.gender === "woman"
              ? "Girl, really? Right here in Midtown...?"
              : "Sir, please stop doing the Carlton in front of me...";
            npc.barkType = "normal";
            npc.barkTimer = 3.5;
          }
        } else if (dist < 6.0 && (!npc.lastDanceReact || nowMs - npc.lastDanceReact > 6500)) {
          npc.lastDanceReact = nowMs;
          npc.barkText = player.gender === "woman"
            ? ["Yaaas go off, sis!! 💃🔥", "Okay bestie, work it!! 🔥"][Math.floor(Math.random() * 2)]
            : ["Ayyy my boy hitting the Carlton!! 🕺🔥", "Fresh Prince energy right there, bro!! 🕺"][Math.floor(Math.random() * 2)];
          npc.barkType = "normal";
          npc.barkTimer = 3.2;
        }
      }
    }
  } else {
    dom.chips.dance?.classList.remove("active");
    if (player.action === "dance_twerk" || player.action === "dance_carlton") {
      player.action = "none";
      player.actionTime = 0;
    }
    if (isDuckHeld && (player.action === "none" || player.action === "duck")) {
      player.action = "duck";
      player.wasDuckingTimer = 0.48;
      dom.chips.duck.classList.add("active");
    } else {
      dom.chips.duck.classList.remove("active");
      if (player.action === "duck") player.action = "none";
    }
  }

  // Advance timed combat / dodge action
  if (player.action === "punch_left" || player.action === "punch_right" || player.action === "kick" || player.action === "dodge") {
    player.actionTime += dt;
    // Active hitbox window during punch/kick peak!
    if ((player.action === "punch_left" || player.action === "punch_right" || player.action === "kick")
      && player.actionTime > player.actionDur * 0.25 && player.actionTime < player.actionDur * 0.72) {
      resolvePlayerMeleeHit();
    }
    if (player.actionTime >= player.actionDur) {
      player.action = "none";
      player.actionTime = 0;
    }
  }

  // Input directional vector relative to camera yaw
  let ix = 0;
  let iz = 0;
  if (!anyUiModalOpen()) {
    if (keys["KeyW"]) iz += 1;
    if (keys["KeyS"]) iz -= 1;
    if (keys["KeyA"]) ix -= 1;
    if (keys["KeyD"]) ix += 1;
    // During cosmic drug trip, reverse ALL walking directions (L->R, U->D)!
    if (player.tripTimer > 0) {
      ix = -ix;
      iz = -iz;
    }
  }

  const fwdX = -Math.sin(camYaw);
  const fwdZ = -Math.cos(camYaw);
  const rightX = Math.cos(camYaw);
  const rightZ = -Math.sin(camYaw);

  let moveX = fwdX * iz + rightX * ix;
  let moveZ = fwdZ * iz + rightZ * ix;
  const moveLen = Math.hypot(moveX, moveZ);

  const isDancing = player.action === "dance_twerk" || player.action === "dance_carlton";
  if (player.action !== "dodge" && !isDancing) {
    const sprinting = !!(keys["ShiftLeft"] || keys["ShiftRight"]);
    const speedMult = (player.tripTimer > 0 && player.tripType === "stardust") ? 1.75 : 1.0;
    const baseSpeed = (isDuckHeld ? 2.8 : sprinting ? 9.4 : 6.0) * speedMult;

    if (moveLen > 0.01) {
      moveX /= moveLen;
      moveZ /= moveLen;

      // Drunken steering sway when intoxicated!
      if (player.drunk > 0.2) {
        const sway = Math.sin(performance.now() * 0.0028) * player.drunk * 0.42;
        const px = -moveZ;
        const pz = moveX;
        moveX += px * sway;
        moveZ += pz * sway;
        const nl = Math.hypot(moveX, moveZ) || 1;
        moveX /= nl;
        moveZ /= nl;
      }

      const accel = player.grounded ? 16 : 6.5;
      player.vel.x += (moveX * baseSpeed - player.vel.x) * Math.min(1, dt * accel);
      player.vel.z += (moveZ * baseSpeed - player.vel.z) * Math.min(1, dt * accel);

      // Rotate character smoothly toward travel direction (unless mid-punch)
      if (player.action === "none" || player.action === "duck") {
        const targetYaw = Math.atan2(moveX, moveZ);
        let diff = targetYaw - player.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        player.yaw += diff * Math.min(1, dt * 12);
      }

      if (player.grounded) {
        sfx.playStep(!!player.location?.building);
      }

      // Rare hilarious drunken trip if sprinting while completely wasted!
      if (player.drunk > 0.78 && sprinting && player.grounded && player.action === "none" && Math.random() < dt * 0.16) {
        player.action = "stumble_fall";
        player.actionTime = 0;
        player.actionDur = 1.6;
      }
    } else if (player.grounded) {
      player.vel.x *= Math.max(0, 1 - dt * 12);
      player.vel.z *= Math.max(0, 1 - dt * 12);
    }
  } else {
    player.vel.x *= Math.max(0, 1 - dt * 5);
    player.vel.z *= Math.max(0, 1 - dt * 5);
  }

  // Gravity & 3D World Collision (Shrooms = dreamy floaty moon gravity!)
  const prevPx = player.pos.x;
  const prevPz = player.pos.z;
  const gravity = (player.tripTimer > 0 && player.tripType === "shrooms") ? 10.5 : 24.0;
  player.vel.y = player.grounded ? -0.25 : player.vel.y - gravity * dt;
  player.pos.addScaledVector(player.vel, dt);
  player.grounded = world.resolveActorCollision(player.pos, player.vel, 0.42, isDuckHeld ? 1.15 : 1.75);
  const actualPlayerSpeed = Math.hypot(player.pos.x - prevPx, player.pos.z - prevPz) / Math.max(0.001, dt);
  player.speed = actualPlayerSpeed < 0.15 ? 0 : Math.min(11, actualPlayerSpeed);

  // Sync character 3D rig & procedural animation
  player.rig.root.position.copy(player.pos);
  player.rig.root.rotation.y = player.yaw;
  animateCharacterRig(player.rig, dt, {
    speed: player.speed,
    drunk: player.drunk,
    grounded: player.grounded,
    action: player.action,
    actionTime: player.actionTime,
    actionDur: player.actionDur
  });
}

// ---------------- 3RD-PERSON & SLOW-MO CAMERA UPDATE ----------------
const smoothCamPos = new THREE.Vector3(-15, 4, -15);
const smoothLookAt = new THREE.Vector3(-12, 1.5, -10);

const _camPivot = new THREE.Vector3();
const _camIdeal = new THREE.Vector3();
const _camSafe = new THREE.Vector3();

function updateCamera(rawDt) {
  if (!gameStarted) {
    titleOrbitAngle += rawDt * 0.18;
    const rad = 46;
    camera.position.set(Math.cos(titleOrbitAngle) * rad, 24 + Math.sin(titleOrbitAngle * 1.5) * 4, Math.sin(titleOrbitAngle) * rad);
    camera.lookAt(0, 6, 0);
    return;
  }

  if (player.isRagdoll) {
    camYaw += rawDt * 0.65;
    const dist = 7.0;
    _camPivot.set(player.pos.x, player.pos.y + 0.9, player.pos.z);
    _camIdeal.set(
      _camPivot.x + Math.sin(camYaw) * dist,
      Math.max(1.8, _camPivot.y + 2.2),
      _camPivot.z + Math.cos(camYaw) * dist
    );
    world.raycastCamera(_camPivot, _camIdeal, _camSafe);
    smoothCamPos.lerp(_camSafe, Math.min(1, rawDt * 10));
    smoothLookAt.lerp(_camPivot, Math.min(1, rawDt * 14));
    camera.position.copy(smoothCamPos);
    camera.lookAt(smoothLookAt);
    return;
  }

  if (tvWatching && world.loftTvCenter && world.loftCouchSeatPos) {
    // Cozy over-the-shoulder living-room camera showing you chilling on the couch + live 4K NYC TV!
    const seat = world.loftCouchSeatPos;
    const tvC = world.loftTvCenter;
    _camPivot.set(tvC.x, tvC.y - 0.14, tvC.z);
    _camIdeal.set(seat.x + 1.25, seat.y + 1.98, seat.z - 1.05);
    smoothCamPos.lerp(_camIdeal, Math.min(1, rawDt * 7));
    smoothLookAt.lerp(_camPivot, Math.min(1, rawDt * 9));
    camera.position.copy(smoothCamPos);
    camera.lookAt(smoothLookAt);
    return;
  }

  if (player.action === "in_bed") {
    // Cozy angled 2F apartment camera framing you (and your partner!) lying cleanly on the Queen Bed!
    _camPivot.set(player.pos.x + 0.52, player.pos.y + 0.2, player.pos.z - 0.75);
    _camIdeal.set(player.pos.x + 2.85, player.pos.y + 2.05, player.pos.z + 1.55);
    world.raycastCamera(_camPivot, _camIdeal, _camSafe);
    smoothCamPos.lerp(_camSafe, Math.min(1, rawDt * 6));
    smoothLookAt.lerp(_camPivot, Math.min(1, rawDt * 8));
    camera.position.copy(smoothCamPos);
    camera.lookAt(smoothLookAt);
    return;
  }

  _camPivot.set(
    player.pos.x,
    player.pos.y + (player.action === "duck" ? 1.15 : 1.58),
    player.pos.z
  );

  const desiredDist = player.location?.building && player.location.floor !== "roof" ? 3.45 : 4.55;
  const cosP = Math.cos(camPitch);
  const sinP = Math.sin(camPitch);

  _camIdeal.set(
    _camPivot.x + Math.sin(camYaw) * cosP * desiredDist,
    _camPivot.y + sinP * desiredDist + 0.35,
    _camPivot.z + Math.cos(camYaw) * cosP * desiredDist
  );

  world.raycastCamera(_camPivot, _camIdeal, _camSafe);

  if (screenShake > 0) {
    _camSafe.x += (Math.random() - 0.5) * screenShake;
    _camSafe.y += (Math.random() - 0.5) * screenShake;
    screenShake = Math.max(0, screenShake - rawDt * 2.2);
  }

  smoothCamPos.lerp(_camSafe, Math.min(1, rawDt * 18));
  smoothLookAt.lerp(_camPivot, Math.min(1, rawDt * 22));
  camera.position.copy(smoothCamPos);
  camera.lookAt(smoothLookAt);

  if (player.drunk > 0.15) {
    camera.rotation.z += Math.sin(performance.now() * 0.0021) * player.drunk * 0.085;
  }
}

// ---------------- HUD UPDATE ----------------
function updateHud() {
  player.location = world.getLocationAt(player.pos);
  dom.locationName.textContent = player.location.name.toUpperCase();
  const isVinylCafe = player.location.building?.id === "sw_vinyl" && player.location.floor === "ground";
  const isOmalleysBar = player.location.building?.id === "omalleys_dive" && player.location.floor === "ground";
  dom.locationSub.textContent = isVinylCafe
    ? "☕ Artisanal Coffee (Sober Up) · ♪ Spinning Live Vinyl!"
    : isOmalleysBar
      ? "🎷 LIVE BAND ON STAGE: Peter Gunn · Talk, Drink & Brawl"
      : player.location.sub;
  updateDateBanner();

  // Move single dynamic interior light inside whichever building the player is currently in!
  const b = player.location.building;
  if (b && player.location.floor !== "roof") {
    const isHomeLoft = b.isPlayerHome && player.location.floor === "apartment";
    const isAnyApt = player.location.floor === "apartment";
    const ly = isAnyApt ? b.floor2Y + 3.3 : b.floor1Y + 3.6;
    interiorLight.position.set(isAnyApt ? b.cx - 3.0 : b.cx - 1.5, ly, isHomeLoft ? b.cz + 2.0 : isAnyApt ? b.cz + 1.0 : b.cz);
    interiorLight.color.setHex(
      isAnyApt ? 0xffe9c4
        : b.barId === "velvet" ? 0xff9ae8
        : b.barId === "omalleys" ? 0xffc873
        : b.storeTheme === "cafe" ? 0xffe0ad
        : 0xfff0d6
    );
    interiorLight.intensity = isHomeLoft ? 32 : (isAnyApt || b.kind === "bar" || b.storeTheme === "cafe") ? 28 : 22;
  } else {
    interiorLight.intensity = 0;
  }

  // Cosmic Trip countdown banner (shows exact active stash effect!)
  if (dom.tripBanner) {
    if (player.tripTimer > 0) {
      dom.tripBanner.classList.remove("hidden");
      const sec = Math.ceil(player.tripTimer);
      dom.tripBannerText.textContent = player.tripType === "shrooms"
        ? `🍄 SHROOM TRIP · ${sec}s · MOON JUMPS + CONTROLS REVERSED!`
        : player.tripType === "stardust"
          ? `🌌 STARDUST WARP · ${sec}s · TURBO SPEED + SUPERNOVA + REVERSED!`
          : `🌈 ACID TRIP · ${sec}s · CONTROLS REVERSED!`;
    } else {
      dom.tripBanner.classList.add("hidden");
    }
  }

  // Intoxication / Buzz bar
  const pct = Math.round(player.drunk * 100);
  dom.buzzFill.style.width = `${pct}%`;
  dom.buzzLabel.textContent = pct >= 80 ? "WASTED"
    : pct >= 55 ? "HAMMERED"
    : pct >= 30 ? "BUZZED"
    : pct >= 10 ? "TIPSY"
    : "SOBER";

  // Context prompt pill
  if (!anyUiModalOpen() && !isPaused && !tvWatching && !player.isRagdoll && player.action !== "in_bed" && player.action !== "blackout") {
    const inter = findBestInteraction();
    if (inter) {
      dom.promptText.textContent = inter.label;
      dom.promptPill.classList.remove("hidden");
    } else {
      dom.promptPill.classList.add("hidden");
    }
  } else {
    dom.promptPill.classList.add("hidden");
  }
}

// ---------------- MAIN ANIMATION LOOP ----------------
let lastTime = performance.now();
let frameCount = 0;
let fpsFrames = 0;
let fpsLastCheck = performance.now();

function loop(now) {
  requestAnimationFrame(loop);
  const rawDt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  frameCount++;
  fpsFrames++;
  if (now - fpsLastCheck >= 500) {
    const fps = Math.round((fpsFrames * 1000) / (now - fpsLastCheck));
    if (dom.fpsPill) dom.fpsPill.textContent = `${fps} FPS · ${renderer.info.render.calls} DC`;
    fpsFrames = 0;
    fpsLastCheck = now;
  }

  if (flashAmount > 0) flashAmount = Math.max(0, flashAmount - rawDt * 4.5);

  let simDt = rawDt * timeScale;
  if (hitStopTimer > 0) {
    hitStopTimer -= rawDt;
    simDt = rawDt * 0.05;
  }

  if (!isPaused && !minigame.isOpen()) {
    if (gameStarted && !anyUiModalOpen()) {
      if (hecklerCooldown > 0) hecklerCooldown -= rawDt;
      if (streetAmbushCooldown > 0) streetAmbushCooldown -= rawDt;
      if (flirtApproachCooldown > 0) flirtApproachCooldown -= rawDt;
    }

    traffic.update(
      simDt,
      player,
      npcManager.npcs,
      sfx,
      (car) => {
        if (gameStarted && !social.isOpen()) handlePlayerHitByCar(car);
      },
      (npc, car) => {
        const dir = car.vel.clone().normalize();
        // Diagonal cross-street fling — biased INWARD near outer perimeter avenues so cars NEVER knock NPCs off the map!
        const nearEdge = Math.abs(npc.pos.x) > 56 || Math.abs(npc.pos.z) > 56;
        let fx, fz;
        if (nearEdge) {
          const inX = -npc.pos.x;
          const inZ = -npc.pos.z;
          const inLen = Math.hypot(inX, inZ) || 1;
          fx = dir.x * 0.45 + (inX / inLen) * 0.85;
          fz = dir.z * 0.45 + (inZ / inLen) * 0.85;
        } else {
          const sideSign = Math.random() > 0.5 ? 1 : -1;
          fx = dir.x * 0.80 - dir.z * sideSign * 0.60;
          fz = dir.z * 0.80 + dir.x * sideSign * 0.60;
        }
        const fl = Math.hypot(fx, fz) || 1;
        // No global SFX for random NPCs getting clipped by cabs (player-only SFX!)
        npcManager.launchNpc(npc, fx / fl, fz / fl, 24.5, 15.5, null, false, false);
        if (tvWatching) {
          tvBreakingNpc = npc;
          tvBreakingTimer = 3.2;
        }
        if (npc.pos.distanceTo(player.pos) < 22) {
          spawnImpactPop(new THREE.Vector3(npc.pos.x, npc.pos.y + 1.5, npc.pos.z), "CAB SMASH!", "#ffb838");
        }
      },
      (center) => handleCarExplosion(center)
    );

    if (gameStarted) {
      updatePlayer(simDt, rawDt);
    }

    npcManager.update(
      simDt,
      player,
      social.activeNpc || courting.activeNpc,
      sfx,
      (npc, dist) => {
        if (dist > stats.bestDist) {
          stats.bestDist = dist;
          dom.statBestDist.textContent = `${dist}m`;
        }
      },
      (attacker) => {
        if (!gameStarted || anyUiModalOpen() || player.isRagdoll) return;
        if (player.action === "duck" || player.dodgeInvuln > 0) {
          spawnImpactPop(new THREE.Vector3(player.pos.x, player.pos.y + 1.9, player.pos.z), "DODGED!", "#48e5ff");
          sfx.playWhoosh(1.5);
          return;
        }
        // NPC punches player -> full-speed ragdoll launch + ends NPC hostility!
        const dx = player.pos.x - attacker.pos.x;
        const dz = player.pos.z - attacker.pos.z;
        const len = Math.hypot(dx, dz) || 1;
        sfx.playPunchHit(true);
        launchPlayerRagdoll(
          (dx / len) * 17.5,
          10.5,
          (dz / len) * 17.5,
          `${attacker.name.toUpperCase()} GOT YOU BACK!`
        );
        spawnImpactPop(new THREE.Vector3(player.pos.x, player.pos.y + 1.8, player.pos.z), "WHAM!!", "#ff4c65");

        // Furious married spouse punching you around after cheating / flirting -> stays mad for multiple hits, then calms down!
        if (attacker.mood === "spouse_beating_player") {
          attacker.spousePunchesLeft = Math.max(0, (attacker.spousePunchesLeft || 1) - 1);
          if (attacker.spousePunchesLeft > 0) {
            attacker.barkText = ["THAT'S FOR CHEATING ON ME!! 🥊", "STILL NOT DONE WITH YOU!! FLY!! 🥊", "HOW DARE YOU!! 🥊"][attacker.spousePunchesLeft % 3];
            attacker.barkType = "angry";
            attacker.barkTimer = 3.5;
          } else {
            attacker.mood = "spouse_follow";
            relationship.onSpouseCalmDownAfterCheating(attacker.spouseForceCollapse);
          }
        } else {
          // Normal payback landed -> NPC calms down & stops chasing you (don't restore vibe if opposite-gender NPC was hit!)
          attacker.mood = attacker.relStage === "married" ? "spouse_follow" : "chill";
          if (!attacker.wasHitByPlayer) {
            attacker.vibe = Math.max(attacker.vibe, 35);
          }
          attacker.barkText = ["Now we're even!", "That'll teach ya!", "Don't start what you can't finish!"][Math.floor(Math.random() * 3)];
          attacker.barkType = "normal";
          attacker.barkTimer = 3.5;

          // Any flirting companion following you (bar date, apt date, threesome, shopping lead, or spouse!) DEFENDS YOUR HONOR!!
          const defendMoods = new Set(["bar_date", "apt_date", "threesome_recruit", "leading_to_store", "spouse_follow"]);
          for (const ally of npcManager.npcs) {
            if (ally === attacker || ally.isBartender || ally.isDrugDealer) continue;
            if (ally.action === "ragdoll" || ally.action === "passed_out" || ally.action === "in_bed") continue;
            if (!defendMoods.has(ally.mood)) continue;
            if (ally.pos.distanceTo(attacker.pos) > 26) continue;
            ally.defendPrevMood = ally.mood;
            ally.mood = "defend_player";
            ally.defendTargetNpc = attacker;
            ally.defendTimer = 8.0;
            const warCries = ally.gender === "man"
              ? ["HEY!! NOBODY PUTS HANDS ON HER!! CATCH THIS FADE!! 🥊🔥", "OH HELL NAH—YOU JUST HIT MY DATE?! YOU'RE FLYING!! 🥊", "TOUCH HER AGAIN AND YOU'RE LANDING IN JERSEY!! 🥊"]
              : ["OH HELL NO!! NOBODY TOUCHES MY MAN!! CATCH THESE HANDS!! 🥊🔥", "EXCUSE ME?! YOU JUST HIT HIM?! SQUARE UP!! 🥊", "NOT IN FRONT OF ME—YOU'RE GETTING LAUNCHED!! 🥊"];
            ally.barkText = warCries[Math.floor(Math.random() * warCries.length)];
            ally.barkType = "angry";
            ally.barkTimer = 4.0;
          }
        }
      },
      (hecklerNpc) => {
        // Street heckler stops player & auto-pops an insult confrontation!
        if (!gameStarted || isPaused || anyUiModalOpen() || player.isRagdoll || player.action === "blackout" || hecklerCooldown > 0) {
          return false;
        }
        // For female players: ONLY woman-vs-woman unsolicited hecklers, and much rarer!
        if (player.gender === "woman") {
          if (hecklerNpc.gender !== "woman") return false;
          if (Math.random() > 0.45) {
            hecklerCooldown = 14.0;
            return false;
          }
          hecklerCooldown = 62.0;
        } else {
          hecklerCooldown = 20.0;
        }
        document.exitPointerLock?.();
        courting.openConfrontation(hecklerNpc);
        return true;
      },
      (brawlerNpc) => {
        // Aggressive street brawler attacks player unprovoked on the sidewalk!
        if (!gameStarted || isPaused || anyUiModalOpen() || player.isRagdoll || player.action === "blackout" || streetAmbushCooldown > 0) {
          return false;
        }
        // For female players: ONLY woman-vs-woman unsolicited brawlers, and much rarer!
        if (player.gender === "woman") {
          if (brawlerNpc.gender !== "woman") return false;
          if (Math.random() > 0.35) {
            streetAmbushCooldown = 18.0;
            return false;
          }
          streetAmbushCooldown = 78.0;
        } else {
          streetAmbushCooldown = 18.0;
        }
        return true;
      },
      (admirerNpc, arrived) => {
        // Opposite-gender admirer walks right up out of the blue to hit on the player (suspended while on drugs!)
        const busy = !gameStarted || isPaused || anyUiModalOpen() || player.isRagdoll || player.action === "blackout" || player.action === "in_bed" || player.tripTimer > 0;
        if (busy) return false;
        if (!arrived) {
          // Request permission to begin walking over (don't interrupt if player is already escorting a date!)
          if (flirtApproachCooldown > 0 || player.followingDate || player.aptPartners.length > 0) return false;
          flirtApproachCooldown = 26.0;
          return true;
        }
        // If player is married & spouse is nearby when an admirer walks up to hit on you -> JEALOUS SPOUSE ATTACKS THEM!
        if (relationship.phase === 4 && relationship.activePartner && relationship.activePartner !== admirerNpc) {
          const sp = relationship.activePartner;
          if (sp.mood === "spouse_follow" && sp.action !== "passed_out" && sp.action !== "in_bed" && sp.pos.distanceTo(player.pos) < 18) {
            sp.mood = "spouse_attack_npc";
            sp.spouseTargetNpc = admirerNpc;
            sp.spouseAlsoBeatPlayer = false;
            sp.spouseRageTimer = 6.5;
            sp.barkText = "EYES OFF MY SPOUSE, FUCKER!! CATCH THESE HANDS!! 🥊";
            sp.barkType = "angry";
            sp.barkTimer = 4.0;
            sfx.playChime(false);
            showToast(`💍🥊 ${sp.name} caught ${admirerNpc.name} hitting on you and attacked them!`);
            return true;
          }
        }
        // Arrived right next to player -> pop open the Courting Headshot dialog!
        document.exitPointerLock?.();
        courting.openApproachedFlirt(admirerNpc);
        return true;
      },
      traffic.cars,
      (exNpc) => {
        // Ex spontaneously spots you on the street & asks to get back together (suspended while on drugs!)
        const busy = !gameStarted || isPaused || anyUiModalOpen() || player.isRagdoll || player.action === "blackout" || player.action === "in_bed" || player.tripTimer > 0;
        if (busy || relationship.activePartner) return false;
        relationship.openExReconnectModal(exNpc);
        return true;
      },
      (evtType, actor, target) => {
        if (evtType === "npc_flirted_at_player" && relationship.phase === 4 && relationship.activePartner && relationship.activePartner !== actor) {
          const sp = relationship.activePartner;
          if (sp.mood === "spouse_follow" && sp.action !== "passed_out" && sp.action !== "in_bed" && sp.pos.distanceTo(actor.pos) < 16) {
            sp.mood = "spouse_attack_npc";
            sp.spouseTargetNpc = actor;
            sp.spouseAlsoBeatPlayer = false;
            sp.spouseRageTimer = 6.5;
            sp.barkText = "BACK THE FUCK OFF MY SPOUSE!! CATCH THESE HANDS!! 🥊";
            sp.barkType = "angry";
            sp.barkTimer = 4.0;
            showToast(`💍🥊 ${sp.name} caught ${actor.name} flirting with you and snapped!`);
          }
        } else if (evtType === "hit_npc" && target) {
          sfx.playPunchHit(true);
          spawnImpactPop(new THREE.Vector3(target.pos.x, target.pos.y + 1.8, target.pos.z), "SPOUSE SMASH!!", "#ffd447");
        } else if (evtType === "defended_player" && target) {
          spawnImpactPop(new THREE.Vector3(target.pos.x, target.pos.y + 1.8, target.pos.z), "DEFENDED!! 🥊♥", "#ff4fd8");
          sfx.playPunchHit(true);
        } else if (evtType === "calmed_down") {
          relationship.onSpouseCalmDownAfterCheating(actor.spouseForceCollapse);
        }
      },
      (storeNpc, gift) => {
        // NPC finished leading player into the store & instigates "Can I have it?" dialog!
        const busy = !gameStarted || isPaused || anyUiModalOpen() || player.isRagdoll || player.action === "blackout" || player.action === "in_bed";
        if (busy) return false;
        document.exitPointerLock?.();
        courting.openStoreRequest(storeNpc, gift);
        return true;
      },
      tvWatching ? tvCam.position : null
    );

    if (gameStarted) {
      relationship.update(player, player.location, timeMoodIdx);
    }

    // Check if player brought the threesome recruit back to the waiting 1st NPC -> ASSEMBLE 3-WAY!
    if (gameStarted && player.threesomeWaiter && player.threesomeRecruit) {
      const w = player.threesomeWaiter;
      const r = player.threesomeRecruit;
      if (w.pos.distanceTo(r.pos) < 5.5 || w.pos.distanceTo(player.pos) < 4.5 && r.pos.distanceTo(player.pos) < 7.5) {
        w.mood = "apt_date";
        r.mood = "apt_date";
        w.barkText = `Ooh, nice pick! Let's all head upstairs!! ♥♥`;
        w.barkType = "flirt";
        w.barkTimer = 5.0;
        r.barkText = `This is gonna be wild! Lead us to an apartment! ♥♥`;
        r.barkType = "flirt";
        r.barkTimer = 5.0;
        player.aptPartners = [w, r];
        player.followingDate = w;
        player.threesomeWaiter = null;
        player.threesomeRecruit = null;
        sfx.playChime(true);
        showToast(`♥♥ THREESOME ASSEMBLED! Lead ${w.name} & ${r.name} up to any 2F Apartment!`);
        updateDateBanner();
      }
    }

    const doorActors = gameStarted ? [player, ...npcManager.npcs] : npcManager.npcs;
    world.updateDoors(simDt, doorActors, gameStarted ? sfx : null);
    world.updateVinylSpin(simDt);
    updateBedHearts(rawDt);

    // Loop custom jazz-blues music inside Bleeker Vinyl & Cafe (with soft doorway bleed outside!)
    if (gameStarted) {
      const vinylB = world.buildings.find((x) => x.id === "sw_vinyl");
      const inVinyl = player.location?.building?.id === "sw_vinyl" && player.location.floor === "ground";
      let musicVol = 0;
      if (inVinyl) {
        musicVol = 0.58;
      } else if (vinylB && player.pos.y < 2.0) {
        const dDoor = player.pos.distanceTo(vinylB.doorPos);
        if (dDoor < 6.5) musicVol = 0.16 * (1 - dDoor / 6.5);
      }
      sfx.updateCafeMusic(rawDt, musicVol);

      // Loop live Peter Gunn band recording inside O'Malley's Dive (with warm street bleed outside!)
      const omalleysB = world.buildings.find((x) => x.id === "omalleys_dive");
      const inOmalleys = player.location?.building?.id === "omalleys_dive" && player.location.floor === "ground";
      let barVol = 0;
      if (inOmalleys) {
        barVol = 0.68;
      } else if (omalleysB && player.pos.y < 2.0) {
        const dDoor = player.pos.distanceTo(omalleysB.doorPos);
        if (dDoor < 7.5) barVol = 0.20 * (1 - dDoor / 7.5);
      }
      sfx.updateBarMusic(rawDt, barVol);

      // Loop funky cocktail-lounge groove inside The Velvet Tap (with warm street bleed outside!)
      const velvetB = world.buildings.find((x) => x.barId === "velvet");
      const inVelvet = player.location?.building?.barId === "velvet" && player.location.floor === "ground";
      let velvetVol = 0;
      if (inVelvet) {
        velvetVol = 0.62;
      } else if (velvetB && player.pos.y < 2.0) {
        const dDoor = player.pos.distanceTo(velvetB.doorPos);
        if (dDoor < 7.0) velvetVol = 0.18 * (1 - dDoor / 7.0);
      }
      sfx.updateVelvetMusic(rawDt, velvetVol);

      // 1. Outdoor NYC street & rooftop ambience (city_sounds.mp3) anytime player is outside!
      const locB = player.location?.building;
      const locFloor = player.location?.floor;
      const isOutside = !locB || locFloor === "roof";
      const cityVol = !locB ? 0.48 : (locFloor === "roof" ? 0.34 : 0);
      sfx.updateCityAmbience(rawDt, cityVol);

      // 2. Player's own 2F apartment (Your Midtown Loft) custom looping music!
      const inPlayerApt = !!(locB && locB.isPlayerHome && locFloor === "apartment");
      sfx.updatePlayerAptMusic(rawDt, inPlayerApt ? (tvWatching ? 0.24 : 0.50) : 0);

      // 3. Ipanema_Daydream inside any store, apartment lobby, or other 2F apartment that doesn't already have music!
      const inOtherStore = !!(locB && locB.kind === "store" && locB.id !== "sw_vinyl" && locFloor === "ground");
      const inAptLobby = !!(locB && locB.kind === "apartment" && locFloor === "ground");
      const inOther2FApt = !!(locB && !locB.isPlayerHome && locFloor === "apartment");
      let loungeVol = 0;
      if (!isOutside && (inOtherStore || inAptLobby || inOther2FApt)) {
        loungeVol = inOtherStore ? 0.46 : inOther2FApt ? 0.42 : 0.38;
      }
      sfx.updateLoungeMusic(rawDt, loungeVol);

      // Animate O'Malley's Dive 3-piece live band (also animates live when tuned to O'Malley's on Loft TV!)
      const tvOnOmalleys = tvWatching && !tvBreakingNpc && tvChannelIdx === 1;
      world.updateLiveBand(simDt, sfx.getBarBandState(), inOmalleys || barVol > 0.01 || tvOnOmalleys);
    }

    if (tvWatching) {
      updateAndRenderTvFeed(rawDt, now);
    }

    if (gameStarted) {
      updateHud();
      if (frameCount % 3 === 0) renderMinimap();
      autoSaveTimer += rawDt;
      if (autoSaveTimer >= 10.0) {
        autoSaveTimer = 0;
        saveGame(true);
      }
    }
  }

  updateCamera(rawDt);
  if (frameCount % 2 === 0) updateSpeechBubbles();

  // Keep 360° Cosmic Timelapse Sky Dome centered on camera, sync mode + FOV & blend cosmic fog while tripping!
  const tripVal = gameStarted ? player.tripFade : 0;
  const tripModeVal = player.tripType === "shrooms" ? 1.0 : player.tripType === "stardust" ? 2.0 : 0.0;
  const targetFov = (gameStarted && tripVal > 0.005)
    ? (player.tripType === "shrooms"
      ? 62 + Math.sin(now * 0.0022) * 8.5 * tripVal
      : player.tripType === "stardust"
        ? 62 + 16.0 * tripVal
        : 62)
    : 62;
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov += (targetFov - camera.fov) * Math.min(1, rawDt * 6.5);
    camera.updateProjectionMatrix();
  }

  if (tripVal > 0.005) {
    cosmicSkyMesh.visible = true;
    cosmicSkyMesh.position.copy(camera.position);
    cosmicSkyUniforms.uTime.value = now * 0.001;
    cosmicSkyUniforms.uAlpha.value = tripVal;
    cosmicSkyUniforms.uTripMode.value = tripModeVal;
    const baseMood = TIME_MOODS[timeMoodIdx];
    const targetFogCol = player.tripType === "shrooms"
      ? _tripFogColShrooms
      : player.tripType === "stardust"
        ? _tripFogColStardust
        : _tripFogColAcid;
    scene.fog.density = THREE.MathUtils.lerp(baseMood.fogDens, 0.0014, tripVal);
    scene.fog.color.setHex(baseMood.fog).lerp(targetFogCol, tripVal * 0.72);
  } else if (cosmicSkyMesh.visible) {
    cosmicSkyMesh.visible = false;
  }

  // Render live 3D Avatar Preview turntable cleanly before main Manhattan backdrop render
  if (avatarPreviewOpen) {
    updateAndRenderAvatarPreview(rawDt);
  }

  // Direct single-pass render when sober & not tripping; activate post-process shader for Drunk Warble OR Cosmic Trip!
  const drunkVal = gameStarted ? player.drunk : 0;
  const needPost = drunkVal > 0.01 || tripVal > 0.005;
  if (needPost) {
    postUniforms.uTime.value = now * 0.001;
    postUniforms.uDrunk.value = drunkVal;
    postUniforms.uSlowMo.value = 0;
    postUniforms.uFlash.value = flashAmount;
    postUniforms.uTrip.value = tripVal;
    postUniforms.uTripMode.value = tripModeVal;
    renderer.setRenderTarget(renderTarget);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
  } else {
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  }
}

requestAnimationFrame(loop);
