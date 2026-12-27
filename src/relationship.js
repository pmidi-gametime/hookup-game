import { drawCharacterHeadshot } from "./courting.js?v=46";

// ============================================================================
// HOOKUP — Serious Relationship Progression (Phases 1 -> 2 -> 3 Marriage Boss!)
//  - Unlocks after 3+ hookups with a specific NPC
//  - Phase 1: Scheduled Meetups (specific place & time), Trust, & Flaking Drama
//  - Phase 2: Move Into Your Midtown Loft (Going #2, Dirty Dishes, Dinner, Night Out)
//  - Phase 3: MARRIAGE BOSS LEVEL (Compromise, Sacrifice, Compatibility & GAME OVER!)
//  - Breakup at any time -> reverts to casual dating; Exes can offer to get back together!
// ============================================================================

const TIME_NAMES = ["DUSK NEON", "MIDNIGHT", "BRIGHT DAY"];

const PHASE1_MEETUPS = [
  { buildingId: "velvet_tap", buildingName: "The Velvet Tap", floor: "ground", timeIdx: 1, prompt: "Meet for midnight cocktails at The Velvet Tap" },
  { buildingId: "ne_pizza", buildingName: "Joe's Late-Night Pizza", floor: "ground", timeIdx: 0, prompt: "Grab a dusk slice together at Joe's Late-Night Pizza" },
  { buildingId: "sw_vinyl", buildingName: "Bleeker Vinyl & Cafe", floor: "ground", timeIdx: 2, prompt: "Meet for daytime coffee & records at Bleeker Vinyl & Cafe" },
  { buildingId: "omalleys_dive", buildingName: "O'Malley's Dive", floor: "ground", timeIdx: 1, prompt: "Meet for a midnight pint at O'Malley's Dive" },
  { buildingId: "nw_mercer_apts", buildingName: "Your Midtown Loft (Rooftop)", floor: "roof", timeIdx: 0, prompt: "Watch the dusk skyline on Your Midtown Loft Rooftop" }
];

const PHASE2_COHAB_EVENTS = [
  {
    id: "bathroom_poop",
    icon: "🚽",
    spot: "bathroom",
    title: "COHABITATION REALITY CHECK #1: THE #2 BARRIER",
    opener: "Hey babe, pass me my phone? Also don't come in here for 15 minutes... actually wait, we live together now—just leave the door open and keep talking to me while I drop a #2!",
    choices: [
      {
        label: "😂 \"True love means zero shame—handing you the phone, hold my breath!\" (Break the #2 barrier)",
        bond: 28,
        sanity: -8,
        reply: "HAHAHA okay you're officially a keeper!! Nothing left to hide now ♥",
        expr: "smitten"
      },
      {
        label: "🚪 \"Love you to death, babe, but closed bathroom door is a sacred NYC boundary!\" (Healthy compromise)",
        bond: 22,
        sanity: 8,
        reply: "Fair enough! Gotta preserve SOME mystery in a Manhattan apartment... I respect it ♥",
        expr: "blush"
      },
      {
        label: "🤢 \"Are you deadass right now?! That's disgusting, close the damn door!\"",
        bond: -18,
        sanity: 4,
        reply: "Whoa, chill!! Everybody poops! Didn't realize I moved in with a princess...",
        expr: "angry"
      }
    ]
  },
  {
    id: "dirty_dishes",
    icon: "🍽️",
    spot: "sink",
    title: "COHABITATION REALITY CHECK #2: MOUNT EVEREST IN THE SINK",
    opener: "Oh, that towering stack of crusty bowls and the red pasta pot in the sink? Relax, babe—I'm letting them 'soak'! ...okay fine, since Tuesday.",
    choices: [
      {
        label: "🧽 \"Grab a sponge—we're tackling Mount Everest together & splitting dish nights 50/50!\" (Teamwork)",
        bond: 30,
        sanity: 5,
        reply: "Deal!! You wash, I dry—and I swear no more 4-day 'soaks' ♥",
        expr: "smitten"
      },
      {
        label: "😤 \"I'll wash 'em tonight, just please rinse your plates before we summon Midtown roaches.\"",
        bond: 16,
        sanity: -10,
        reply: "Ugh fine, fair point... NYC roaches do NOT need an invitation. Thanks babe.",
        expr: "blush"
      },
      {
        label: "📝 \"Leaving a passive-aggressive sticky note on the fridge right now.\"",
        bond: -20,
        sanity: -5,
        reply: "A sticky note?! In OUR loft?! Oh, so we're roommates now?!",
        expr: "angry"
      }
    ]
  },
  {
    id: "dinner_loop",
    icon: "🍕",
    spot: "dining",
    title: "COHABITATION REALITY CHECK #3: WHAT'S FOR DINNER?!",
    opener: "I'm STARVING! Literally anything sounds good... wait, no not Joe's Pizza, we had that. Not bodega wraps either. Not Thai. Not burgers. You pick—just not anything I just vetoed!",
    choices: [
      {
        label: "🍝 \"Say less—I'm ordering handmade pasta & garlic knots right now. Decision made!\" (Take charge)",
        bond: 32,
        sanity: 6,
        reply: "OMG YES!! How did you literally read my mind?! Best partner in Manhattan ♥",
        expr: "smitten"
      },
      {
        label: "🎲 \"5-3-1 Rule: I name 5 spots, you narrow to 3, I pick 1. No vetoes!\" (Smart system)",
        bond: 24,
        sanity: 10,
        reply: "Hahaha okay that's actually genius—officially adopting the 5-3-1 rule forever ♥",
        expr: "blush"
      },
      {
        label: "🙄 \"Cool, guess we're eating air for dinner then.\"",
        bond: -16,
        sanity: -4,
        reply: "Don't get hangry with me!! I'm ALREADY hangry!!",
        expr: "angry"
      }
    ]
  },
  {
    id: "where_to_go",
    icon: "🌃",
    spot: "couch",
    title: "COHABITATION REALITY CHECK #4: FRIDAY NIGHT SHOWDOWN",
    opener: "It's Friday night in Midtown! Do we dress up for overpriced martinis at The Velvet Tap, get rowdy at O'Malley's Dive, or stay right here on the couch in sweatpants bingeing trash TV?",
    choices: [
      {
        label: "🍸 \"Compromise: one dressed-up round at The Velvet Tap, then straight back to sweatpants & TV!\"",
        bond: 30,
        sanity: 8,
        reply: "Wait—best of BOTH worlds?! Put your shoes on, I love your brain ♥",
        expr: "smitten"
      },
      {
        label: "🛋️ \"Honestly? Sweatpants, couch, & zero yellow cabs trying to hit us sounds heavenly.\"",
        bond: 24,
        sanity: 4,
        reply: "YES!! Peak couple era unlocked—pass the remote ♥",
        expr: "blush"
      },
      {
        label: "🍺 \"I'm going to O'Malley's with or without you—stay home if you want.\"",
        bond: -22,
        sanity: 6,
        reply: "Wow, okay... real romantic. Have fun getting launched by a brawler solo!",
        expr: "angry"
      }
    ]
  }
];

const MARRIAGE_BOSS_ROUNDS = [
  {
    title: "⚔️ MARRIAGE BOSS — TRIAL 1 OF 3: THE SINGLE-LIFE SACRIFICE",
    opener: "Look me in the eyes. If we actually get married, no more 3 AM Midtown brawls, no more flirting with strangers on 5th Ave, and DEFINITELY no more threesomes. Are you truly ready to give up the player life for me?",
    choices: [
      {
        label: "💍 \"I'm done chasing strangers—you're worth giving up the wild Midtown nights.\" (True Sacrifice)",
        bondGood: 22, bondBad: 10, sanity: -18,
        replyGood: "Hearing you say that for real... my heart just melted. I'm all in with you ♥",
        replyBad: "Sounds sweet, though I kinda wonder if you're gonna resent giving all that up..."
      },
      {
        label: "🤝 \"I'll hang up the flirting forever—just let me keep ONE chaotic boys/girls night a month!\" (Compromise)",
        bondGood: 16, bondBad: 6, sanity: -6,
        replyGood: "Haha deal—no flirting, just blowing off steam with your friends once a month. Healthy!",
        replyBad: "Ugh, fine... I guess we can try that, even if it makes me nervous."
      },
      {
        label: "😤 \"Nobody's putting a leash on me—I do what I want in Manhattan!\" (Refuse Sacrifice)",
        bondGood: -32, bondBad: -36, sanity: 15,
        replyGood: "Wow... if you won't even meet me halfway, maybe we shouldn't be getting married at all!",
        replyBad: "Yeah, I KNEW you weren't actually ready for commitment!"
      }
    ]
  },
  {
    title: "⚔️ MARRIAGE BOSS — TRIAL 2 OF 3: MONEY, IN-LAWS & THE SUBURBS",
    opener: "Real talk—my parents want us to combine bank accounts, move out of Manhattan to New Jersey, and buy a beige Honda Odyssey. Where do we draw the line?",
    choices: [
      {
        label: "⚖️ \"Joint savings for our future + Sunday dinners in Jersey—but we KEEP our Midtown Loft & NO minivan!\" (Master Compromise)",
        bondGood: 26, bondBad: 12, sanity: -10,
        replyGood: "YES!! Financial teamwork AND keeping our NYC skyline? Okay, we're an unstoppable power couple ♥",
        replyBad: "My parents are gonna complain nonstop, but... alright, I'll back you up."
      },
      {
        label: "🚐 \"Whatever makes you happy—pack the boxes, I'll even drive the beige minivan.\" (Total Surrender)",
        bondGood: 14, bondBad: 4, sanity: -32,
        replyGood: "Wait, really?! You'd give up Manhattan for me?! Just promise you won't secretly hate it...",
        replyBad: "You're saying yes way too fast—you're gonna lose your mind in New Jersey!"
      },
      {
        label: "💸 \"Separate money forever, never visiting Jersey, my way or the highway!\" (Zero Compromise)",
        bondGood: -30, bondBad: -35, sanity: 14,
        replyGood: "Marriage literally CANNOT survive without compromise! You're scaring me right now...",
        replyBad: "See?! Every big decision turns into a war with us!"
      }
    ]
  },
  {
    title: "⚔️ MARRIAGE BOSS — FINAL TRIAL: ARE THEY REALLY 'THE ONE'?",
    opener: "This is it. Standing right here, ring in hand—after the dates, the flaking, the dirty dishes, the #2 barrier, and every sacrifice... look deep down: am I really the right person for you?",
    isFinalAltar: true
  }
];

const NOT_IN_MOOD_EXCUSES = [
  "Ugh, babe, I've got a pounding headache and ate way too much Joe's Pizza... totally not in the mood tonight. I'm crawling into bed. 🛏️",
  "I love you honey, I'm deadass exhausted—let's just sleep tonight. Catch me tomorrow? 🛏️",
  "Not tonight babe, my back hurts and I'm half-asleep already. I'm heading straight to bed—goodnight! 🛏️",
  "Honestly? Not feeling it right now—I'm gonna crawl under the duvet and pass out. Don't wake me up! 🛏️"
];

const MARRIED_LIFE_SITUATIONS = [
  {
    id: "spark_check",
    title: "💍 MARRIED LIFE: KEEPING THE SPARK ALIVE",
    opener: "Hey babe... now that we're actually married, promise we won't turn into one of those boring couples who just scroll on our phones in silence?",
    choices: [
      { label: "🍸 \"Never! Let's hit The Velvet Tap, get tipsy, and pretend we just met!\" (+20% Integrity)", bond: 20, reply: "OMG YES!! Roleplaying strangers at our favorite bar—you still got it ♥", expr: "smitten" },
      { label: "🛋️ \"Honestly, scrolling in sweatpants next to you is kinda my favorite vibe.\" (+12% Integrity)", bond: 12, reply: "Haha okay, lowkey sweet—as long as we still go out sometimes ♥", expr: "blush" },
      { label: "🙄 \"Relax, we're married now—I don't gotta try anymore.\"", bond: -24, reply: "EXCUSE ME?! Don't have to try?! Keep talking like that and see how fast divorce papers show up!!", expr: "angry" }
    ]
  },
  {
    id: "ikea_budget",
    title: "💍 MARRIED LIFE: THE $400 THROW PILLOW WAR",
    opener: "Sooo... I may have spent $400 from our joint account on decorative velvet throw pillows you're not allowed to actually sleep on. Please don't freak out!",
    choices: [
      { label: "😂 \"Babe, $400?! Fine—keep two, return two, and next round at O'Malley's is on you!\" (+18% Integrity)", bond: 18, reply: "Hahaha fair deal!! You're way too good at compromising ♥", expr: "smitten" },
      { label: "💸 \"Whatever makes our loft look fancy, honey—just warn me next time!\" (+14% Integrity)", bond: 14, reply: "Aww thank youuu! Our Midtown Loft DOES look like a magazine cover now ♥", expr: "blush" },
      { label: "🤬 \"Four hundred bucks on fake pillows?! You're deadass out of your mind!\"", bond: -22, reply: "Oh, like YOU don't blow $200 a week on mezcal shots?! Unbelievable!!", expr: "angry" }
    ]
  },
  {
    id: "jealousy_talk",
    title: "💍 MARRIED LIFE: MIDTOWN JEALOUSY CHECK",
    opener: "Real talk—half the people at The Velvet Tap keep eyeing you whenever we walk in. Tell me straight: are you actually loyal, or are you still craving attention from strangers?",
    choices: [
      { label: "💍 \"Let 'em stare—I put a ring on YOU for a reason, babe.\" (+22% Integrity)", bond: 22, reply: "Okay, THAT'S what I needed to hear... still gonna swing on anyone who tries you though ♥", expr: "smitten" },
      { label: "😅 \"Chill, I can't control people looking—just don't launch EVERY stranger through a window!\" (+10% Integrity)", bond: 10, reply: "No promises! If somebody hits on my spouse in Midtown, they're flying!", expr: "blush" },
      { label: "😒 \"You're being way too clingy and paranoid—back off.\"", bond: -26, reply: "PARANOID?! Oh, so you ARE hiding something!! Don't test me!!", expr: "angry" }
    ]
  },
  {
    id: "inlaws_visit",
    title: "💍 MARRIED LIFE: SURPRISE IN-LAWS WEEKEND",
    opener: "Don't panic, babe—my parents just texted saying they're coming into Manhattan THIS weekend and wanna crash on our L-sectional sofa!",
    choices: [
      { label: "🍝 \"I'll hide the mezcal and make fresh espresso—we'll survive them together!\" (+20% Integrity)", bond: 20, reply: "You are an actual SAINT!! I owe you big time after they leave ♥", expr: "smitten" },
      { label: "🏨 \"Love your parents, let's split a hotel room nearby so we keep our sanity!\" (+16% Integrity)", bond: 16, reply: "Honestly? Genius boundary. Our loft stays peaceful AND they feel spoiled ♥", expr: "blush" },
      { label: "🚪 \"Hell no, tell 'em to stay in New Jersey!\"", bond: -20, reply: "Wow, classy!! My mom was already side-eyeing you at the wedding!", expr: "angry" }
    ]
  },
  {
    id: "post_cheat_counseling",
    onlyWhenCheated: true,
    title: "💔 MARRIED LIFE: REBUILDING AFTER CHEATING",
    opener: "Look... I got my punches out, and I'm still here—barely. Why the hell should I trust you again after you cheated on me?!",
    choices: [
      { label: "🙏 \"I messed up badly and I'm genuinely sorry. Zero more flirting—let me earn your trust back.\" (+26% Integrity)", bond: 26, reply: "Ugh... you better mean every word of that. One more slip-up and we're DONE for real.", expr: "blush" },
      { label: "💍 \"Let's go to couples therapy & start fresh—I don't wanna lose you.\" (+22% Integrity)", bond: 22, reply: "Fine... we'll try counseling. Don't make me regret giving you a second chance.", expr: "cool" },
      { label: "🙄 \"Oh come on, it was just a Midtown fling—get over it already!\"", bond: -35, reply: "GET OVER IT?! OH FUCK YOU—WE'RE GETTING A DIVORCE!!", expr: "angry" }
    ]
  }
];

export class RelationshipSystem {
  constructor(dom, sfx, world, callbacks) {
    this.dom = dom;
    this.sfx = sfx;
    this.world = world;
    this.cb = callbacks;

    this.activePartner = null;
    this.phase = 0; // 0 = casual | 1 = Dating | 2 = Cohabitation | 3 = Marriage Boss | 4 = MARRIED LIFE!
    this.bond = 50; // 0..100 Relationship Integrity / Trust
    this.sanity = 100; // 0..100 Personal Freedom (for Phase 3 Boss!)
    this.phaseStepsDone = 0;
    this.currentMeetup = null;
    this.currentCohabEvent = null;
    this.usedCohabIds = new Set();
    this.bossRound = 0;
    this.flakedCount = 0;
    this.cheatedCount = 0;
    this.pendingSpouseBed = false;
    this.marriedDialogIdx = 0;
    this.marriedPartner = null;

    this.dom.relCloseBtn.addEventListener("click", () => this.closeModal());
    this.dom.marriedContinueBtn.addEventListener("click", () => {
      const spouse = this.marriedPartner;
      this.dom.marriedOverlay.classList.add("hidden");
      if (spouse) {
        this.enterMarriedLife(spouse);
      } else {
        this.cb.onClose?.();
      }
    });
  }

  isOpen() {
    return !this.dom.relModal.classList.contains("hidden") || !this.dom.marriedOverlay.classList.contains("hidden");
  }

  closeModal(silent = false) {
    this.dom.relModal.classList.add("hidden");
    if (!silent) this.cb.onClose?.();
  }

  handleNumberKey(num) {
    if (this.dom.relModal.classList.contains("hidden")) return false;
    const btns = this.dom.relChoices.querySelectorAll("button");
    const btn = btns[num - 1];
    if (btn) {
      btn.click();
      return true;
    }
    return false;
  }

  // Compatibility assessment for Phase 3 ("know if they are the right person or not"!)
  getCompatibility(npc) {
    if (!npc) return { level: "mid", label: "Work In Progress ♥♥", good: true };
    const supNote = npc.isSuperficial ? " · Superficial Flake ⚠️" : "";
    if (npc.chemistry >= 64 && !npc.isSuperficial) {
      return { level: "soulmate", label: "Soulmate Match ♥♥♥ (Truly Right For You!)", good: true };
    }
    if (npc.chemistry >= 38 && !npc.isSuperficial) {
      return { level: "mid", label: "Real Work Required ♥♥ (Can Work With Compromise)", good: true };
    }
    if (npc.isSuperficial) {
      return { level: "red_flag", label: `High-Maintenance / Superficial ⚠️ (Loves Gifts, Flakes on Dates!)`, good: false };
    }
    return { level: "red_flag", label: `Major Red Flags ⚠️ (Incompatible — Think Twice!)${supNote}`, good: false };
  }

  // Start Phase 1: Evolving beyond a fling after 3+ hookups (or Pause Menu test!)
  startPhase1(npc, silentBanner = false) {
    if (this.activePartner && this.activePartner !== npc) {
      this.activePartner.relStage = "ex";
      this.activePartner.mood = "chill";
    }
    this.activePartner = npc;
    this.phase = 1;
    this.bond = 42;
    this.sanity = 100;
    this.phaseStepsDone = 0;
    this.flakedCount = 0;
    this.currentCohabEvent = null;
    this.usedCohabIds.clear();
    this.world.setDirtyDishesVisible(false);

    npc.relStage = "phase1_dating";
    npc.mood = "chill";
    this._scheduleNextMeetup();
    this.updateHud();
    if (!silentBanner) {
      this.sfx.playChime(true);
      this.cb.onToast?.(`💕 Official! Phase 1 Dating with ${npc.name} — check your meetup time & spot!`);
    }
  }

  _scheduleNextMeetup() {
    const npc = this.activePartner;
    if (!npc) return;
    const pick = PHASE1_MEETUPS[(this.phaseStepsDone + Math.floor(Math.random() * 2)) % PHASE1_MEETUPS.length];
    // Superficial gift-demanding partners USUALLY flake on dates (~85%!) vs normal ~35%!
    const flakeOdds = npc.isSuperficial ? 0.85 : (this.phaseStepsDone === 1 ? 0.65 : 0.30);
    const willFlake = Math.random() < flakeOdds;
    this.currentMeetup = {
      ...pick,
      timeName: TIME_NAMES[pick.timeIdx],
      willFlake,
      arrived: false,
      placedNpc: false
    };
    this.updateHud();
  }

  // Start Phase 2: Moving Into Your Midtown Loft!
  startPhase2(npc) {
    this.activePartner = npc;
    this.phase = 2;
    this.bond = Math.max(55, this.bond);
    this.sanity = 100;
    this.phaseStepsDone = 0;
    this.currentMeetup = null;
    this.usedCohabIds.clear();
    npc.relStage = "phase2_cohab";
    npc.mood = "cohab_partner";

    this._queueNextCohabEvent();
    this.updateHud();
    this.sfx.playChime(true);
    this.cb.onToast?.(`📦 ${npc.name} moved into Your Midtown Loft! Head home to experience living together!`);
  }

  _queueNextCohabEvent() {
    const remaining = PHASE2_COHAB_EVENTS.filter((e) => !this.usedCohabIds.has(e.id));
    const pool = remaining.length ? remaining : PHASE2_COHAB_EVENTS;
    const ev = pool[0]; // deterministic rich variety: #2 -> Dishes -> Dinner -> Friday Night!
    this.currentCohabEvent = ev;
    this.world.setDirtyDishesVisible(ev.id === "dirty_dishes");

    // Position live-in partner right at the relevant spot in Your Midtown Loft!
    const apt = this.world.playerApt;
    const npc = this.activePartner;
    if (apt && npc) {
      const spotPos = ev.spot === "bathroom" ? apt.bathroomPos
        : ev.spot === "sink" ? apt.sinkPos
        : ev.spot === "dining" ? apt.diningPos
        : apt.couchPos;
      npc.pos.copy(spotPos);
      npc.vel.set(0, 0, 0);
      npc.action = "none";
      npc.routeQueue = [];
      npc.barkText = ev.id === "bathroom_poop" ? "Babe, pass my phone... door's open! 🚽"
        : ev.id === "dirty_dishes" ? "Relax, the dishes are 'soaking'! 🍽️"
        : ev.id === "dinner_loop" ? "I'm starving—pick dinner! (Not pizza!) 🍕"
        : "Friday night—Velvet Tap or sweatpants?! 🌃";
      npc.barkType = "flirt";
      npc.barkTimer = 8.0;
    }
    this.updateHud();
  }

  // Start Phase 3: MARRIAGE BOSS LEVEL!
  startPhase3(npc) {
    this.activePartner = npc;
    this.phase = 3;
    this.bond = Math.max(60, this.bond);
    this.sanity = 100;
    this.bossRound = 0;
    this.currentMeetup = null;
    this.currentCohabEvent = null;
    this.world.setDirtyDishesVisible(false);
    npc.relStage = "phase3_engaged";
    npc.mood = "cohab_partner";

    // Place partner in Your Midtown Loft ready for the Marriage Boss showdown
    const apt = this.world.playerApt;
    if (apt) {
      npc.pos.copy(apt.couchPos);
      npc.vel.set(0, 0, 0);
      npc.action = "none";
      npc.routeQueue = [];
    }
    this.updateHud();
    this.openMarriageBossRound();
  }

  // Called every frame from main loop to check Phase 1 meetup arrival & partner placement!
  update(player, location, timeMoodIdx) {
    const npc = this.activePartner;
    if (!npc || this.isOpen()) return;

    // PHASE 1: When player is at the right time & building -> either Partner is waiting OR they FLAKE!
    if (this.phase === 1 && this.currentMeetup && !this.currentMeetup.arrived) {
      const m = this.currentMeetup;
      const rightTime = timeMoodIdx === m.timeIdx;
      const targetB = this.world.buildings.find((b) => b.id === m.buildingId);

      // If partner isn't flaking and it's the scheduled time, place them cleanly inside the meetup venue!
      if (rightTime && !m.willFlake && !m.placedNpc && targetB) {
        m.placedNpc = true;
        if (m.floor === "roof") {
          npc.pos.copy(targetB.roofSpawn);
        } else {
          npc.pos.set(targetB.cx - 1.5, targetB.floor1Y, targetB.cz - 1.0);
        }
        npc.vel.set(0, 0, 0);
        npc.routeQueue = [];
        npc.mood = "meetup_waiting";
        npc.barkText = "Hey babe! Right on time! Come talk to me ♥";
        npc.barkType = "flirt";
        npc.barkTimer = 8.0;
      }

      const rightPlace = location?.building?.id === m.buildingId && (m.floor === "roof" ? location.floor === "roof" : location.floor === "ground");
      if (rightTime && rightPlace) {
        if (m.willFlake) {
          m.arrived = true;
          this.flakedCount++;
          this.openPhase1FlakeModal(m);
        }
      }
    }
  }

  // Triggered when player presses [E] to talk to their active Phase 1/2/3 partner (or an Ex!)
  tryInteractWithNpc(npc) {
    if (!npc) return false;

    // 1. Active Phase 1 Partner at their scheduled meetup!
    if (this.activePartner === npc && this.phase === 1 && this.currentMeetup) {
      const m = this.currentMeetup;
      const loc = this.cb.getPlayer().location;
      const rightTime = this.cb.getTimeMoodIdx() === m.timeIdx;
      const rightPlace = loc?.building?.id === m.buildingId && (m.floor === "roof" ? loc.floor === "roof" : loc.floor === "ground");
      if (rightTime && rightPlace && !m.willFlake) {
        m.arrived = true;
        this.openPhase1SuccessModal(m);
        return true;
      }
      // Talking outside the meetup -> reminder + option to break up!
      this.openPhase1CheckInModal(m);
      return true;
    }

    // 2. Active Phase 2 Live-In Partner inside Your Midtown Loft!
    if (this.activePartner === npc && this.phase === 2 && this.currentCohabEvent) {
      this.openPhase2CohabModal(this.currentCohabEvent);
      return true;
    }

    // 3. Active Phase 3 Marriage Boss Partner!
    if (this.activePartner === npc && this.phase === 3) {
      this.openMarriageBossRound();
      return true;
    }

    // 4. PHASE 4 MARRIED SPOUSE!
    if (this.activePartner === npc && this.phase === 4) {
      this.openSpouseDialog();
      return true;
    }

    // 5. Past Relationship EX -> offers to get back together!
    if (npc.relStage === "ex" && !this.activePartner) {
      this.openExReconnectModal(npc);
      return true;
    }

    return false;
  }

  // ==================== PHASE 4: MARRIED LIFE! ====================
  enterMarriedLife(spouse) {
    this.activePartner = spouse;
    this.marriedPartner = spouse;
    this.phase = 4;
    this.bond = Math.max(68, this.bond);
    this.cheatedCount = 0;
    this.pendingSpouseBed = false;
    spouse.relStage = "married";
    spouse.mood = "spouse_follow";
    spouse.spouseTargetNpc = null;
    spouse.spousePunchesLeft = 0;
    spouse.barkText = "Officially married!! Don't even THINK about flirting with anyone else! 💍";
    spouse.barkType = "flirt";
    spouse.barkTimer = 5.5;
    this.updateHud();
    this.cb.onStartMarriedLife?.(spouse);
    this.cb.onToast?.(`💍 Married to ${spouse.name}! They follow you everywhere now — talk [E] anytime (or watch out if you flirt!).`);
    this.cb.onClose?.();
  }

  openSpouseDialog() {
    const spouse = this.activePartner;
    if (!spouse || this.phase !== 4) return;
    const player = this.cb.getPlayer();
    const inBar = player.location?.building?.kind === "bar" ? player.location.building : null;
    const inApt = player.location?.floor === "apartment";

    if (spouse.mood === "spouse_beating_player") {
      this.cb.onToast?.(`🥊 ${spouse.name} is still furious and throwing hands — dodge until they calm down!`);
      return;
    }

    const statusLine = this.bond >= 75 ? "Happily Married 💍♥"
      : this.bond >= 45 ? "Married · Tense Waters 💍"
      : "On Thin Ice ⚠️ (Risk of Divorce!)";

    const opener = this.cheatedCount > 0 && this.bond < 55
      ? "Don't act all innocent after what you pulled... we seriously need to talk about this marriage."
      : this.pendingSpouseBed && inApt
        ? "We made it upstairs to bed, babe ♥ Ready?"
        : spouse.drunk >= 0.45
          ? "*hic* Best decision we ever made, babe! Where are we going next? 💍🍸"
          : "Hey spouse ♥ What's the move tonight—drinks, bed, or talking things out?";

    const choices = [
      {
        label: inApt
          ? `🛏️ "Come to bed with me, babe ♥" (Intimate Time)`
          : `🛏️ "Wanna head back to our loft bed, babe? ♥"`,
        cls: "hookup",
        onClick: () => this._trySpouseIntimacy(inApt)
      },
      {
        label: this.cheatedCount > 0 && this.bond < 65
          ? "💔 \"Let's talk about my cheating & try to fix this marriage...\" (Marriage Talk)"
          : "💬 \"Let's talk about married life...\" (Marriage Check-In)",
        cls: "flirt",
        onClick: () => this._openMarriedSituation()
      },
      {
        label: inBar
          ? `🍸 "Let's grab a drink at ${inBar.name}!" (Order Together)`
          : "🍸 \"Let's go grab drinks at a bar!\"",
        cls: "flirt",
        onClick: () => {
          if (inBar) {
            this.closeModal(true);
            this.cb.onOpenSpouseBar?.(inBar.barId, spouse);
          } else {
            this.closeModal();
            spouse.barkText = "First round's on the joint account! Lead us to a bar! 🍸";
            spouse.barkType = "flirt";
            spouse.barkTimer = 4.5;
            this.cb.onToast?.(`🍸 Lead ${spouse.name} into The Velvet Tap or O'Malley's Dive to drink together!`);
          }
        }
      },
      {
        label: "💔 \"This marriage isn't working... I want a divorce.\" (Divorce)",
        cls: "fight",
        onClick: () => this._openDivorceConfirm()
      }
    ];

    this._openModal({
      badge: `💍 MARRIED TO ${spouse.name.toUpperCase()}`,
      title: `Married Life with ${spouse.name}`,
      sub: `${statusLine} · Drunk: ${Math.round(spouse.drunk * 100)}%`,
      speech: opener,
      npcExpr: this.bond >= 65 ? "smitten" : this.bond >= 40 ? "cool" : "angry",
      playerExpr: "cool",
      choices
    });
  }

  _trySpouseIntimacy(inApt) {
    const spouse = this.activePartner;
    if (!spouse) return;

    // Realistic married mood roll: higher when buzzed & happy, ~35% chance NOT IN THE MOOD -> crawls off to bed!
    const moodChance = Math.min(0.90, Math.max(0.25, 0.58 + spouse.drunk * 0.30 + ((this.bond - 65) / 160) - this.cheatedCount * 0.14));
    const inTheMood = this.pendingSpouseBed || Math.random() <= moodChance;

    if (!inTheMood) {
      const excuse = NOT_IN_MOOD_EXCUSES[Math.floor(Math.random() * NOT_IN_MOOD_EXCUSES.length)];
      this.sfx.playChime(false);
      this._openModal({
        badge: "🛏️ NOT IN THE MOOD TONIGHT",
        title: `${spouse.name} Turned You Down!`,
        sub: "Welcome to married life... (Drinks or sweet talk boost the odds!)",
        speech: excuse,
        npcExpr: "unimpressed",
        playerExpr: "unimpressed",
        choices: [
          {
            label: "😴 \"Haha alright babe, get some sleep!\" (+6% Integrity)",
            cls: "reject-nice",
            onClick: () => {
              this.bond = Math.min(100, this.bond + 6);
              this.updateHud();
              this.closeModal();
              this.cb.onSpouseCrawlToBed?.(spouse);
            }
          },
          {
            label: "😒 \"Seriously?! Again?! Whatever...\" (-10% Integrity)",
            cls: "fight",
            onClick: () => {
              this.bond = Math.max(0, this.bond - 10);
              this.updateHud();
              this.closeModal();
              this.cb.onSpouseCrawlToBed?.(spouse);
            }
          }
        ]
      });
      return;
    }

    this.pendingSpouseBed = false;
    this.sfx.playChime(true);
    if (inApt) {
      this.closeModal(true);
      this.cb.onStartSpouseSex?.(spouse);
    } else {
      this.pendingSpouseBed = true;
      this.closeModal();
      spouse.barkText = "Ooh yes babe ♥ Lead me upstairs to our Midtown Loft bed!";
      spouse.barkType = "flirt";
      spouse.barkTimer = 5.0;
      this.cb.onToast?.(`♥ ${spouse.name} is in the mood! Head upstairs to Your Midtown Loft (or any 2F apt) & press [E]!`);
    }
  }

  _openMarriedSituation() {
    const spouse = this.activePartner;
    if (!spouse) return;

    let ev;
    if (this.cheatedCount > 0 && this.bond < 68) {
      ev = MARRIED_LIFE_SITUATIONS.find((s) => s.id === "post_cheat_counseling");
    } else {
      const normalPool = MARRIED_LIFE_SITUATIONS.filter((s) => !s.onlyWhenCheated);
      ev = normalPool[(this.marriedDialogIdx++) % normalPool.length];
    }

    const choices = ev.choices.map((ch) => ({
      label: ch.label,
      cls: ch.bond > 0 ? "flirt" : "fight",
      onClick: () => {
        this.bond = Math.max(0, Math.min(100, this.bond + ch.bond));
        this.updateHud();
        this.sfx.playChime(ch.bond > 0);
        if (this.bond <= 12) {
          this.openMarriageCollapseModal(`${ch.reply} That's the last straw—this marriage is OVER!`);
          return;
        }
        this._openModal({
          badge: "💍 MARRIAGE UPDATE",
          title: `${spouse.name} Replies`,
          sub: `Marriage Integrity: ${Math.round(this.bond)}% (${ch.bond >= 0 ? "+" : ""}${ch.bond}%)`,
          speech: ch.reply,
          npcExpr: ch.expr,
          playerExpr: ch.bond > 0 ? "blush" : "unimpressed",
          choices: [
            { label: "💍 Continue Married Life →", cls: "flirt", onClick: () => this.closeModal() }
          ]
        });
      }
    }));

    this._openModal({
      badge: "💍 MARRIED LIFE",
      title: ev.title,
      sub: `Marriage Integrity: ${Math.round(this.bond)}%`,
      speech: ev.opener,
      npcExpr: ev.onlyWhenCheated ? "angry" : "cool",
      playerExpr: "cool",
      choices
    });
  }

  _openDivorceConfirm() {
    const spouse = this.activePartner;
    if (!spouse) return;
    this._openModal({
      badge: "💔 DIVORCE PAPERS",
      title: `Divorce ${spouse.name}?`,
      sub: "You'll revert back to casual single dating (they'll become your Ex).",
      speech: "Wait—you're really throwing away our whole marriage right here in Midtown?!",
      npcExpr: "angry",
      playerExpr: "cool",
      choices: [
        {
          label: "💔 \"Yes—sign the papers. We're done.\"",
          cls: "fight",
          onClick: () => this.breakUp(`💔 Divorced ${spouse.name}! You're back to casual single dating in Manhattan.`)
        },
        {
          label: "💍 \"No, sorry—I didn't mean it. Let's stay together!\"",
          cls: "flirt",
          onClick: () => this.closeModal()
        }
      ]
    });
  }

  // Triggered when Marriage Integrity drops critically low (from cheating or nonstop fights!)
  openMarriageCollapseModal(reasonSpeech) {
    const spouse = this.activePartner;
    if (!spouse) return;
    this.sfx.playChime(false);
    this._openModal({
      badge: "🚨 MARRIAGE FALLING APART!!",
      title: `${spouse.name} Wants a Divorce!`,
      sub: `Marriage Integrity collapsed to ${Math.round(this.bond)}%`,
      speech: reasonSpeech || "I can't take this anymore!! The cheating, the drama—I'm calling my lawyer unless you give me one damn good reason to stay!!",
      npcExpr: "angry",
      playerExpr: "unimpressed",
      showBossBars: true,
      choices: [
        {
          label: "🙏 \"Please don't leave—I'll do couples therapy and prove myself!\" (Last Chance to Save Marriage)",
          cls: "hookup",
          onClick: () => {
            this.bond = 34;
            this.updateHud();
            this.sfx.playChime(true);
            this.closeModal();
            this.cb.onToast?.(`💍 Barely saved the marriage (${this.bond}% Integrity)—treat ${spouse.name} right!`);
          }
        },
        {
          label: "💔 \"You're right—this marriage is dead. Let's get divorced.\" (Back to Single Life)",
          cls: "fight",
          onClick: () => this.breakUp(`💔 Marriage with ${spouse.name} fell apart! Reverted back to casual dating.`)
        }
      ]
    });
  }

  // Triggered immediately when player hooks up with someone OTHER than their spouse!
  openCheatingCaughtModal(loverNames) {
    const spouse = this.activePartner;
    if (!spouse || this.phase !== 4) return;
    this.cheatedCount++;
    this.bond = Math.max(0, this.bond - 42);
    this.updateHud();
    this.sfx.playChime(false);

    const furyLine = `OH YOU CHEATING PIECE OF SHIT!! I JUST FOUND OUT YOU SLEPT WITH ${loverNames.toUpperCase()}!! WE'RE MARRIED!! YOU'RE ABOUT TO CATCH THESE HANDS ALL OVER MANHATTAN!!`;

    this._openModal({
      badge: "🚨 CAUGHT CHEATING!!",
      title: `${spouse.name} FOUND OUT!!`,
      sub: `Marriage Integrity crashed to ${Math.round(this.bond)}% · Brace Yourself!!`,
      speech: furyLine,
      npcExpr: "angry",
      playerExpr: "unimpressed",
      showBossBars: true,
      choices: [
        {
          label: "😬 \"Babe wait, I can explain—\" (Brace for Impact!)",
          cls: "fight",
          onClick: () => {
            this.closeModal();
            this.cb.onStartCheatingBeatdown?.(spouse, this.bond <= 15);
          }
        },
        {
          label: "💔 \"Yeah I cheated—file for divorce then!\"",
          cls: "fight",
          onClick: () => {
            this.closeModal();
            this.cb.onStartCheatingBeatdown?.(spouse, true);
          }
        }
      ]
    });
  }

  // Triggered when spouse finishes punching you around after cheating and calms down!
  onSpouseCalmDownAfterCheating(forceCollapse = false) {
    const spouse = this.activePartner;
    if (!spouse || this.phase !== 4) return;
    if (forceCollapse || this.bond <= 15) {
      this.openMarriageCollapseModal("I got my hits in, and I STILL can't even look at you!! This marriage is hanging by a thread—are we divorcing or what?!");
    } else {
      spouse.mood = "spouse_follow";
      spouse.barkText = "Huff... okay, I'm done hitting you... FOR NOW. Don't push me! 😤";
      spouse.barkType = "angry";
      spouse.barkTimer = 5.0;
      this.cb.onToast?.(`😮‍💨 ${spouse.name} finally calmed down after beating you up — talk [E] to repair your marriage (${Math.round(this.bond)}%)!`);
    }
  }

  // ==================== MODAL RENDERER ====================
  _openModal({ badge, title, sub, speech, npcExpr = "blush", playerExpr = "cool", showBossBars = false, choices = [] }) {
    const npc = this.activePartner || this._modalNpc;
    const player = this.cb.getPlayer();
    document.exitPointerLock?.();

    this.dom.relPhaseBadge.textContent = badge;
    this.dom.relTitle.textContent = title;
    this.dom.relSub.textContent = sub;
    this.dom.relSpeech.textContent = `"${speech}"`;

    drawCharacterHeadshot(this.dom.relPlayerCanvas, player.rig.appearance, playerExpr, player.drunk);
    if (npc) {
      drawCharacterHeadshot(this.dom.relNpcCanvas, npc.rig.appearance, npcExpr, npc.drunk);
      this.dom.relNpcName.textContent = `${npc.name} (${npc.gender === "woman" ? "♀" : "♂"})`;
    }

    this.dom.relBondFill.style.width = `${Math.max(0, Math.min(100, this.bond))}%`;
    this.dom.relBondLabel.textContent = `${Math.round(this.bond)}%`;

    this.dom.relSanityWrap.classList.toggle("hidden", !showBossBars);
    if (showBossBars) {
      this.dom.relSanityFill.style.width = `${Math.max(0, Math.min(100, this.sanity))}%`;
      this.dom.relSanityLabel.textContent = `${Math.round(this.sanity)}%`;
    }

    this.dom.relCard.classList.toggle("boss-mode", !!showBossBars);

    this.dom.relChoices.innerHTML = "";
    choices.forEach((c, idx) => {
      const btn = document.createElement("button");
      btn.className = `dlg-choice-btn ${c.cls || ""}`;
      btn.textContent = `${idx + 1}. ${c.label}`;
      btn.addEventListener("click", c.onClick);
      this.dom.relChoices.appendChild(btn);
    });

    this.dom.relModal.classList.remove("hidden");
  }

  // ==================== PHASE 1 MODALS ====================
  openPhase1CheckInModal(m) {
    const npc = this.activePartner;
    this._openModal({
      badge: "💕 PHASE 1: SERIOUS DATING",
      title: `Dating ${npc.name}`,
      sub: `Next Date: ${m.buildingName} at ${m.timeName} (Press [T] to change time)`,
      speech: `Can't wait for our date at ${m.buildingName} during ${m.timeName}! Don't stand me up, okay? ♥`,
      npcExpr: "blush",
      choices: [
        { label: `💕 "See you at ${m.buildingName} (${m.timeName})!"`, cls: "flirt", onClick: () => this.closeModal() },
        { label: `💔 "Honestly, I'm not feeling serious anymore—let's break up."`, cls: "fight", onClick: () => this.breakUp("💔 Broke things off—back to casual Midtown dating!") }
      ]
    });
  }

  openPhase1SuccessModal(m) {
    const npc = this.activePartner;
    const compat = this.getCompatibility(npc);
    this.sfx.playChime(true);
    this._openModal({
      badge: "💕 PHASE 1: TRUST BUILT!",
      title: `Date Night at ${m.buildingName}`,
      sub: `You showed up on time! (${m.timeName}) · ${compat.label}`,
      speech: `You actually made it to ${m.buildingName} on time!! In New York that's basically a marriage proposal ♥ Having the best night with you.`,
      npcExpr: "smitten",
      playerExpr: "blush",
      choices: [
        {
          label: "♥ \"You're worth showing up for—I'm really into where this is going.\"",
          cls: "hookup",
          onClick: () => {
            this.bond = Math.min(100, this.bond + 30);
            this.phaseStepsDone++;
            npc.mood = "chill";
            this._advanceOrSchedulePhase1();
          }
        },
        {
          label: "😂 \"Barely dodged two yellow cabs to get here, you owe me a kiss!\"",
          cls: "flirt",
          onClick: () => {
            this.bond = Math.min(100, this.bond + 26);
            this.phaseStepsDone++;
            npc.mood = "chill";
            this._advanceOrSchedulePhase1();
          }
        },
        {
          label: "💔 \"Actually... seeing you here made me realize I just want casual.\"",
          cls: "fight",
          onClick: () => this.breakUp(`💔 You ended things with ${npc.name} at ${m.buildingName}. Back to casual dating!`)
        }
      ]
    });
  }

  openPhase1FlakeModal(m) {
    const npc = this.activePartner;
    this.sfx.playChime(false);
    const flakeText = npc.isSuperficial
      ? `[TEXT FROM ${npc.name.toUpperCase()}]: Omg sooo sorry babe!! Got invited to a VIP rooftop sample sale 😭 I totally flaked! Buy me something cute from SoHo Boutique to make it up to me??`
      : `[TEXT FROM ${npc.name.toUpperCase()}]: Omg sooo sorry babe!! My subway got stuck / my friend had a huge meltdown 😭 I totally flaked—can we please make it up next date??`;
    this._openModal({
      badge: npc.isSuperficial ? "📱 PHASE 1: SUPERFICIAL FLAKE!!" : "📱 PHASE 1: THEY FLAKED!!",
      title: `Stood Up at ${m.buildingName}?!`,
      sub: `You arrived on time (${m.timeName}) — ${npc.name} is nowhere to be found!`,
      speech: flakeText,
      npcExpr: "unimpressed",
      playerExpr: "angry",
      choices: [
        {
          label: "🗣️ \"I'm serious about us, so don't leave me hanging on 5th Ave again.\" (Set firm boundary)",
          cls: "flirt",
          onClick: () => {
            this.bond = Math.min(100, this.bond + 28);
            this.phaseStepsDone++;
            this.sfx.playChime(true);
            this.cb.onToast?.(`💬 ${npc.name} respected your honesty and promised to show up next time!`);
            this._advanceOrSchedulePhase1();
          }
        },
        {
          label: "💛 \"NYC is chaos—no stress, just make it up to me next time.\" (Show patience)",
          cls: "reject-nice",
          onClick: () => {
            this.bond = Math.min(100, this.bond + 18);
            this.phaseStepsDone++;
            this.sfx.playChime(true);
            this.cb.onToast?.(`💛 ${npc.name} is relieved you're patient—next meetup scheduled!`);
            this._advanceOrSchedulePhase1();
          }
        },
        {
          label: "💔 \"Nah, I'm not chasing flakes. We're done—back to single life!\" (Break up)",
          cls: "fight",
          onClick: () => this.breakUp(`💔 Dumped ${npc.name} after they flaked! Reverted back to casual dating.`)
        }
      ]
    });
  }

  _advanceOrSchedulePhase1() {
    const npc = this.activePartner;
    if (this.phaseStepsDone >= 2 || this.bond >= 88) {
      // Offer transition to PHASE 2: Move In Together!
      this.sfx.playChime(true);
      this._openModal({
        badge: "📦 PHASE 1 COMPLETE → MOVE IN?!",
        title: `Ready to Live Together with ${npc.name}?`,
        sub: "Phase 2 unlocks realistic apartment cohabitation in Your Midtown Loft!",
        speech: "Look, half my clothes are already at Your Midtown Loft anyway... wanna make it real and let me officially MOVE IN with you? ♥",
        npcExpr: "smitten",
        playerExpr: "blush",
        choices: [
          {
            label: "📦 \"Hell yes—grab your boxes, move into Your Midtown Loft!\" (Start Phase 2!)",
            cls: "hookup",
            onClick: () => {
              this.closeModal();
              this.startPhase2(npc);
            }
          },
          {
            label: "💔 \"Whoa, way too fast—I need my own space. Let's break up.\"",
            cls: "fight",
            onClick: () => this.breakUp(`💔 ${npc.name} wasn't ready to take it slow—you broke up and reverted to casual dating.`)
          }
        ]
      });
    } else {
      this._scheduleNextMeetup();
      this.closeModal();
      this.cb.onToast?.(`📅 Next Date: ${this.currentMeetup.buildingName} at ${this.currentMeetup.timeName}!`);
    }
  }

  // ==================== PHASE 2: COHABITATION MODALS ====================
  openPhase2CohabModal(ev) {
    const npc = this.activePartner;
    const choices = ev.choices.map((ch) => ({
      label: ch.label,
      cls: ch.bond >= 24 ? "hookup" : ch.bond > 0 ? "flirt" : "fight",
      onClick: () => {
        this.bond = Math.max(0, Math.min(100, this.bond + ch.bond));
        this.sanity = Math.max(0, Math.min(100, this.sanity + (ch.sanity || 0)));
        this.usedCohabIds.add(ev.id);
        this.phaseStepsDone++;
        if (ev.id === "dirty_dishes") this.world.setDirtyDishesVisible(false);
        this.sfx.playChime(ch.bond > 0);

        if (this.bond <= 15) {
          this._openModal({
            badge: "💥 COHABITATION MELTDOWN!",
            title: "Living Together Broke Down!",
            sub: `Relationship Integrity dropped to ${Math.round(this.bond)}%`,
            speech: `${ch.reply} Honestly? Living together is a disaster—I'm packing my stuff!`,
            npcExpr: "angry",
            playerExpr: "angry",
            choices: [
              { label: "💔 \"Fine, take your crusty pasta pot and go!\" (Break up)", cls: "fight", onClick: () => this.breakUp(`💔 ${npc.name} moved out! You're back to casual Midtown dating.`) }
            ]
          });
          return;
        }

        this._openModal({
          badge: `${ev.icon} COHABITATION RESULT`,
          title: `${npc.name} Reacts`,
          sub: `Bond ${ch.bond >= 0 ? "+" : ""}${ch.bond}% (Total: ${Math.round(this.bond)}%)`,
          speech: ch.reply,
          npcExpr: ch.expr,
          playerExpr: ch.bond > 0 ? "blush" : "unimpressed",
          choices: [
            {
              label: this.phaseStepsDone >= 3 ? "💍 Continue → Big Talk Ahead!" : "🏠 Continue Living Together →",
              cls: "flirt",
              onClick: () => {
                if (this.phaseStepsDone >= 3) {
                  this._offerPhase3Boss();
                } else {
                  this._queueNextCohabEvent();
                  this.closeModal();
                  this.cb.onToast?.(`${this.currentCohabEvent.icon} Next loft moment: ${this.currentCohabEvent.title}`);
                }
              }
            }
          ]
        });
      }
    }));

    choices.push({
      label: "💔 \"Living together broke me—I can't do this. Let's break up.\"",
      cls: "fight",
      onClick: () => this.breakUp(`💔 You ended cohabitation with ${npc.name} and reverted to casual dating.`)
    });

    this._openModal({
      badge: `${ev.icon} PHASE 2: LIVING TOGETHER (${this.phaseStepsDone + 1}/3)`,
      title: ev.title,
      sub: `Your Midtown Loft · Bond: ${Math.round(this.bond)}%`,
      speech: ev.opener,
      npcExpr: ev.id === "dirty_dishes" ? "cool" : "tipsy",
      playerExpr: "cool",
      choices
    });
  }

  _offerPhase3Boss() {
    const npc = this.activePartner;
    const compat = this.getCompatibility(npc);
    this._openModal({
      badge: "⚔️ PHASE 3 UNLOCKED: MARRIAGE BOSS LEVEL!!",
      title: `The Ultimate Question with ${npc.name}`,
      sub: `Compatibility Readout: ${compat.label}`,
      speech: "We survived the dirty dishes, the dinner loops, AND the open bathroom door... I think we're ready for the final boss: MARRIAGE. Ready to find out if we're truly meant to be?",
      npcExpr: "smitten",
      playerExpr: "blush",
      choices: [
        {
          label: "⚔️💍 \"Bring it on—let's face the Marriage Boss Level!\" (Start Phase 3)",
          cls: "hookup",
          onClick: () => this.startPhase3(npc)
        },
        {
          label: "💔 \"Whoa, marriage?! I'm not ready for that—let's break up.\"",
          cls: "fight",
          onClick: () => this.breakUp(`💔 You backed out before marriage—reverted to casual dating!`)
        }
      ]
    });
  }

  // ==================== PHASE 3: MARRIAGE BOSS LEVEL!! ====================
  openMarriageBossRound() {
    const npc = this.activePartner;
    if (!npc) return;
    const compat = this.getCompatibility(npc);
    const round = MARRIAGE_BOSS_ROUNDS[Math.min(this.bossRound, MARRIAGE_BOSS_ROUNDS.length - 1)];

    // FINAL ALTAR DECISION!
    if (round.isFinalAltar) {
      const truthNote = compat.level === "soulmate"
        ? `💚 GUT CHECK: ${npc.name} has genuine SOULMATE chemistry with you—compromise felt natural!`
        : compat.level === "mid"
          ? `💛 GUT CHECK: ${npc.name} took real work & compromise—definitely doable if you commit!`
          : `⚠️ GUT CHECK: Major compatibility RED FLAGS with ${npc.name}! Think hard before saying "I do"...`;

      this._openModal({
        badge: "💍 MARRIAGE BOSS — FINAL ALTAR",
        title: round.title,
        sub: truthNote,
        speech: round.opener,
        npcExpr: compat.good ? "smitten" : "unimpressed",
        playerExpr: "blush",
        showBossBars: true,
        choices: [
          {
            label: `💍 "I DO! Let's get married, ${npc.name}!!" (Commit Forever → Ending)`,
            cls: "hookup",
            onClick: () => this.triggerMarriageGameOver(npc, compat)
          },
          {
            label: `💔 "I can't do this—you're not the right one for me. Call it off!" (Runaway Breakup!)`,
            cls: "fight",
            onClick: () => this.breakUp(`💔 Left ${npc.name} at the altar! You're free and back to casual Midtown dating!`)
          }
        ]
      });
      return;
    }

    // TRIAL 1 & TRIAL 2: Compromise vs Sacrifice vs Stubborn Ego!
    const choices = round.choices.map((ch) => ({
      label: ch.label,
      cls: ch.bondGood > 0 ? "flirt" : "fight",
      onClick: () => {
        const dBond = compat.good ? ch.bondGood : ch.bondBad;
        this.bond = Math.max(0, Math.min(100, this.bond + dBond));
        this.sanity = Math.max(0, Math.min(100, this.sanity + ch.sanity));
        this.sfx.playChime(dBond > 0);

        if (this.bond <= 20 || this.sanity <= 10) {
          const reason = this.bond <= 20
            ? `Relationship Integrity shattered (${Math.round(this.bond)}%)!`
            : `You sacrificed too much of yourself (Personal Freedom hit ${Math.round(this.sanity)}%)!`;
          this._openModal({
            badge: "💔 BOSS DEFEAT — NOT MEANT TO BE",
            title: "The Engagement Collapsed!",
            sub: reason,
            speech: compat.good ? ch.replyGood : ch.replyBad,
            npcExpr: "angry",
            playerExpr: "unimpressed",
            showBossBars: true,
            choices: [
              { label: "💔 \"Guess we weren't right for each other—back to single life!\"", cls: "fight", onClick: () => this.breakUp(`💔 Engagement ended with ${npc.name}—reverted back to casual dating!`) }
            ]
          });
          return;
        }

        this.bossRound++;
        this._openModal({
          badge: `⚔️ TRIAL ${this.bossRound} SURVIVED!`,
          title: `${npc.name} Responds`,
          sub: `Integrity: ${Math.round(this.bond)}% · Personal Freedom: ${Math.round(this.sanity)}%`,
          speech: compat.good ? ch.replyGood : ch.replyBad,
          npcExpr: dBond > 0 ? "blush" : "angry",
          playerExpr: "cool",
          showBossBars: true,
          choices: [
            { label: "⚔️ Face Next Marriage Trial →", cls: "hookup", onClick: () => this.openMarriageBossRound() }
          ]
        });
      }
    }));

    choices.push({
      label: "💔 \"Actually, forget marriage—we should break up.\"",
      cls: "fight",
      onClick: () => this.breakUp(`💔 You called off the engagement with ${npc.name} and reverted to casual dating!`)
    });

    this._openModal({
      badge: `⚔️ MARRIAGE BOSS — ROUND ${this.bossRound + 1}/3`,
      title: round.title,
      sub: `${compat.label} · Balance Integrity & Personal Freedom!`,
      speech: round.opener,
      npcExpr: "cool",
      playerExpr: "cool",
      showBossBars: true,
      choices
    });
  }

  // ==================== HILARIOUS "GAME OVER — YOU GOT MARRIED!" ENDING ====================
  triggerMarriageGameOver(npc, compat) {
    this.closeModal(true);
    this.marriedPartner = npc;
    this.sfx.playSparkleWin();
    setTimeout(() => this.sfx.playChime(true), 260);
    setTimeout(() => this.sfx.playSparkleWin(), 540);

    const st = this.cb.getStats ? this.cb.getStats() : { hookups: 3, launches: 0, bestDist: 0 };
    const day = this.cb.getCurrentDay ? this.cb.getCurrentDay() : 1;

    this.dom.marriedSub.textContent = compat.level === "red_flag"
      ? `CONGRATULATIONS... YOU MARRIED ${npc.name.toUpperCase()} DESPITE EVERY SINGLE RED FLAG.`
      : `CONGRATULATIONS... YOU PLAYED YOURSELF & MARRIED ${npc.name.toUpperCase()}.`;

    this.dom.marriedJoke.textContent = compat.level === "red_flag"
      ? `You ignored every Midtown warning sign and traded 3 AM bar brawls, rooftop parkour, and yellow-cab dodges for fighting over throw pillows at IKEA, letting crusty pots 'soak' for 6 days, and going #2 with the bathroom door wide open. Good luck... you're gonna need it.`
      : `You beat the Final Boss of adulthood! You officially traded 3 AM bar brawls, rooftop parkour, and Midtown hookups for splitting a Costco membership, negotiating Friday night dinner for 90 minutes, and going #2 with the door open. Your wild single days are OVER. (You won... or did you?)`;

    this.dom.marriedStats.innerHTML = `
      <div><span>Spouse:</span> <b>${npc.name} (${compat.level === "soulmate" ? "Soulmate ♥♥♥" : compat.level === "mid" ? "Compromise Match ♥♥" : "Red Flag Special ⚠️"})</b></div>
      <div><span>Days in Midtown:</span> <b>Day ${day}</b></div>
      <div><span>Total Hookups Before Settling Down:</span> <b>${st.hookups}</b></div>
      <div><span>People Launched Across Manhattan:</span> <b>${st.launches} (Best: ${st.bestDist}m)</b></div>
    `;

    this.dom.marriedOverlay.classList.remove("hidden");
  }

  // ==================== BREAKUP & EX RECONCILIATION ====================
  breakUp(toastMsg) {
    const ex = this.activePartner;
    this.closeModal();
    if (!ex) return;
    this._finishBreakup(ex, toastMsg);
  }

  _finishBreakup(ex, toastMsg) {
    const oldPhase = Math.max(this.phase, ex.exHighestPhase || 1);
    ex.relStage = "ex";
    ex.exHighestPhase = oldPhase;
    ex.exReconnectCooldown = 22; // after ~22s in Midtown, ex can offer to get back together!
    ex.mood = "chill";
    ex.routeQueue = [];
    this.world.setDirtyDishesVisible(false);

    // If they lived in your loft, send them back outside onto the street so they don't awkwardly squat in your apartment!
    if (this.world.playerApt && ex.pos.y > 3.5) {
      const outDoor = this.world.playerApt.doorPos.clone();
      outDoor.z += 2.6;
      ex.pos.copy(outDoor);
    }

    this.activePartner = null;
    this.phase = 0;
    this.currentMeetup = null;
    this.currentCohabEvent = null;
    this.updateHud();
    this.cb.onBreakupComplete?.(ex);
    if (toastMsg) this.cb.onToast?.(toastMsg);
  }

  // Past relationship Ex offers to get back together!
  openExReconnectModal(exNpc) {
    this._modalNpc = exNpc;
    const prevPhase = exNpc.exHighestPhase || 1;
    this.sfx.playChime(true);

    this._openModal({
      badge: "💔 EX ENCOUNTER — SECOND CHANCE?",
      title: `Your Ex, ${exNpc.name}, Wants You Back!`,
      sub: `Former Phase ${prevPhase} Partner · Reverted to Casual Dating`,
      speech: "Ugh... hey. Look, I tried dating other people in Midtown and everybody out here is deadass mid compared to you. I miss us. Wanna get back together?",
      npcExpr: "blush",
      playerExpr: "cool",
      choices: [
        {
          label: prevPhase >= 2
            ? `💕 "I missed you too—move back into my loft, let's give it another shot!" (Resume Phase 2)`
            : `💕 "Alright, let's try dating for real again!" (Resume Phase 1)`,
          cls: "hookup",
          onClick: () => {
            this.closeModal();
            if (prevPhase >= 2) {
              this.startPhase2(exNpc);
            } else {
              this.startPhase1(exNpc);
            }
          }
        },
        {
          label: "🍸 \"No labels—let's just keep it casual FWB.\"",
          cls: "flirt",
          onClick: () => {
            exNpc.relStage = "casual";
            exNpc.vibe = 78;
            this.closeModal();
            this.cb.onToast?.(`🍸 Kept things casual with ${exNpc.name}—no strings attached!`);
          }
        },
        {
          label: "🖕 \"Hard pass—lose my number, we're done for good.\"",
          cls: "fight",
          onClick: () => {
            exNpc.exReconnectCooldown = 999999;
            exNpc.relStage = "casual";
            exNpc.vibe = 0;
            exNpc.barkText = "Fine! Your loss anyway!!";
            exNpc.barkType = "angry";
            exNpc.barkTimer = 4.0;
            this.closeModal();
            this.cb.onToast?.(`👋 Shut the door on ${exNpc.name} for good!`);
          }
        }
      ]
    });
  }

  updateHud() {
    if (!this.activePartner || this.phase === 0) {
      this.dom.relBanner.classList.add("hidden");
      return;
    }
    const name = this.activePartner.name;
    if (this.phase === 1 && this.currentMeetup) {
      const m = this.currentMeetup;
      this.dom.relBannerText.textContent = `💕 PHASE 1 (${name} · ${Math.round(this.bond)}%): Meet at ${m.buildingName} at ${m.timeName} ([T] time)`;
    } else if (this.phase === 2 && this.currentCohabEvent) {
      this.dom.relBannerText.textContent = `🏠 PHASE 2 (${name} Moved In · ${Math.round(this.bond)}%): Visit Your Midtown Loft — ${this.currentCohabEvent.icon} ${this.currentCohabEvent.title.split(": ")[1] || "Talk to partner"}`;
    } else if (this.phase === 3) {
      this.dom.relBannerText.textContent = `⚔️💍 PHASE 3 MARRIAGE BOSS (${name} · ${Math.round(this.bond)}%): Talk to ${name} in Your Midtown Loft!`;
    } else if (this.phase === 4) {
      this.dom.relBannerText.textContent = `💍 MARRIED TO ${name.toUpperCase()} · Integrity ${Math.round(this.bond)}% ([E] Talk · Drinks · Bed)`;
    }
    this.dom.relBanner.classList.remove("hidden");
  }
}
