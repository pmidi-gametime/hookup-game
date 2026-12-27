import { BAR_MENUS } from "./social.js?v=28";

// ============================================================================
// HOOKUP — Back-and-Forth Branching Courting Conversation Engine
// Clean big-text UI:
//  - NPC delivers a line -> 2-3 focused replies appear
//  - Clicking a reply hides all buttons, shows YOUR spoken line briefly,
//    then advances cleanly to the NPC's reaction & the NEXT conversation beat!
//  - Continuous 0..100 chemistry spectrum + Street -> Bar -> Bartender -> Apt flow!
// ============================================================================

function hexToCss(num) {
  return "#" + (num >>> 0).toString(16).padStart(6, "0");
}

function getDrinkName(barId, drinkId) {
  const menu = BAR_MENUS[barId];
  const found = menu?.drinks?.find((d) => d.id === drinkId);
  return found ? found.name : "House Special";
}

function getSpectrumProfile(chem) {
  if (chem <= 17) return { tier: "not_into_you", label: "Not Into You" };
  if (chem <= 34) return { tier: "ice_cold", label: "Ice Cold" };
  if (chem <= 54) return { tier: "skeptical", label: "Skeptical" };
  if (chem <= 72) return { tier: "curious", label: "Intrigued" };
  if (chem <= 87) return { tier: "into_you", label: "Really Into You ♥" };
  return { tier: "fireworks", label: "Instant Fireworks ♥♥" };
}

// Massive varied NYC opener decks per chemistry tier (street & bar!) + no-repeat deck picker
const STREET_OPENERS = {
  not_into_you: [
    "Eat shit, fucker. Keep walking.",
    "Get the fuck out of my face, asshole.",
    "Don't even look at me, dipshit. Move along.",
    "Fuck off—I'm not in the mood for your bullshit."
  ],
  ice_cold: [
    "Midtown's full of smooth talkers. You've got five seconds to be interesting.",
    "I'm way too sober for sidewalk flirting. Make it quick.",
    "You really just stepped in front of me on 5th Ave? This better be good."
  ],
  skeptical: [
    "Bold move stopping a stranger in Manhattan. What's the pitch?",
    "Let me guess—you're gonna tell me I look better than the skyline?",
    "Not usually into street chats, so you better bring your A-game."
  ],
  curious: [
    "Well hey there! Crazy night in Manhattan, right?",
    "Not a bad face to run into on the sidewalk. Going somewhere fun?",
    "Whoa, finally someone on this block who doesn't look stressed out!"
  ],
  into_you: [
    "Whoa—hold on. My night just got way more interesting ♥",
    "Well hello... I definitely wouldn't mind walking with you for a bit ♥",
    "Wait, don't walk past me—you're easily the cutest person I've seen all night ♥"
  ],
  fireworks: [
    "Don't laugh, but I saw you across the street and forgot where I was going ♥",
    "Forget this crowded avenue... are you thinking what I'm thinking? ♥",
    "Okay, instant chemistry is real—tell me you're free right now ♥"
  ]
};

const BAR_OPENERS = {
  not_into_you: [
    "Fuck off, asshole—I'm drinking in peace.",
    "Eat shit, fucker. Not even if you were the last person in New York.",
    "Beat it, creep—go bother somebody who gives a shit.",
    "Get lost, dipshit. Take your weak pickup lines somewhere else."
  ],
  ice_cold: [
    "Another hopeful at the bar? My standards are higher than these skyscrapers.",
    "I'm still way too sober to be impressed. Good luck.",
    "Unless you're funnier than this bartender, you're wasting your breath."
  ],
  skeptical: [
    "You've got nerve walking right up to me. Let's see if you're actually funny.",
    "Buy me something strong and maybe I'll pretend your jokes land.",
    "Alright Midtown Casanova—hit me with your best shot."
  ],
  curious: [
    "Great vibe in here tonight, right? Grab a stool and talk to me.",
    "I was hoping someone interesting would walk through those swinging doors.",
    "Hey there! Saving me from staring at my phone all night?"
  ],
  into_you: [
    "Well hello... best view in the bar just walked up to me ♥",
    "I've been eyeing you since you walked in. Took you long enough ♥",
    "Oh thank god—I was hoping you'd come over and talk to me ♥"
  ],
  fireworks: [
    "Finally! I was waiting all night for someone like you to come over ♥",
    "Honestly? One look at you and I'm ready to ditch this bar right now ♥",
    "Skip the small talk—you had me the second you walked through the door ♥"
  ]
};

// 24 unique prescripted flirt replies (12 Street + 12 Bar, each with bespoke NPC reactions!)
// Tracked with a no-repeat deck so EVERY conversation & turn serves brand-new options!
const STREET_REPLY_DECK = [
  {
    text: "I dodged three yellow cabs just to come say hi to you.",
    bonus: 0.12, gain: 18,
    winReply: "Haha okay, risking your life in Midtown traffic earns points. Where are we headed?",
    failReply: "Should've kept walking—I'm way too sober for street pickup lines."
  },
  {
    text: "Honestly? You're the best view in all four blocks of Midtown.",
    bonus: 0.09, gain: 17,
    winReply: "Smooth! Flattery might actually work on me... got any fun plans?",
    failReply: "Cheesy. Do you use that line on everyone on this sidewalk?"
  },
  {
    text: "I was gonna grab a slice at Joe's, then you completely ruined my focus.",
    bonus: 0.11, gain: 19,
    winReply: "Whoa, beating New York pizza is a huge compliment ♥ Tell me more.",
    failReply: "Go eat your pizza—I'm not that easy to charm."
  },
  {
    text: "Tell me you're looking for trouble, because I'm terrible at behaving.",
    bonus: 0.06, gain: 23,
    winReply: "Oh, dangerous AND honest? I like where your head's at ♥",
    failReply: "Sounds messy. You'd need to buy me a drink before I sign up for trouble."
  },
  {
    text: "If I jump across two rooftops right now, do I get your number?",
    bonus: 0.10, gain: 20,
    winReply: "Hahaha don't break your neck—you already have my attention ♥",
    failReply: "Save the parkour, Spider-Man. Try actually being smooth."
  },
  {
    text: "The streetlights just got brighter the second you turned around.",
    bonus: 0.08, gain: 18,
    winReply: "Okay, corny—but weirdly adorable. You're making me smile ♥",
    failReply: "Oof, that line belongs in a tourist brochure."
  },
  {
    text: "Quick question: are you always this distracting, or is it just tonight?",
    bonus: 0.12, gain: 19,
    winReply: "Only when somebody cute is actually paying attention ♥",
    failReply: "Nice try. Gonna take more than a rehearsed question to impress me."
  },
  {
    text: "Forget the sightseeing—let's go make a story we'll regret tomorrow.",
    bonus: 0.05, gain: 24,
    winReply: "Now THAT is the kind of Manhattan energy I came out for ♥",
    failReply: "Slow down there! At least buy me a cocktail before talking regrets."
  },
  {
    text: "You look like someone who knows where the best drinks in Midtown are.",
    bonus: 0.13, gain: 17,
    winReply: "Oh, I definitely know my way around The Velvet Tap and O'Malley's ♥",
    failReply: "Yeah, I do—and I usually drink them without strangers."
  },
  {
    text: "I bet I can make you laugh harder than anyone else on 5th Avenue.",
    bonus: 0.11, gain: 18,
    winReply: "Bold bet! Keep talking like that and you might actually win ♥",
    failReply: "Still waiting on the funny part..."
  },
  {
    text: "Wait—did we just lock eyes across the crosswalk like a movie scene?",
    bonus: 0.10, gain: 19,
    winReply: "Haha okay, you've got main-character charm. I'm listening ♥",
    failReply: "More like a horror movie if a taxi doesn't brake. Nice try though."
  },
  {
    text: "Just looking for someone cool enough to ditch this noisy street with.",
    bonus: 0.11, gain: 20,
    winReply: "Well, lucky you—you just found your favorite bad influence ♥",
    failReply: "Big talk. Prove you're actually interesting first."
  }
];

const BAR_REPLY_DECK = [
  {
    text: "Neon lights look way better reflecting in your eyes.",
    bonus: 0.10, gain: 18,
    winReply: "Okay, smooth talker—you actually got me smiling. What's your move?",
    failReply: "Oof, a little too sober for poetry. Get a drink in my hand first?"
  },
  {
    text: "Careful—one more look like that and I'll forget how to act cool.",
    bonus: 0.12, gain: 20,
    winReply: "Haha, don't act cool on my account... I like a little chaos ♥",
    failReply: "Cute try. Ask what I'm drinking if you actually want my attention."
  },
  {
    text: "Everyone else in this bar just turned into background extras.",
    bonus: 0.11, gain: 21,
    winReply: "Stoppp, you're making me blush! Tell me you live nearby ♥",
    failReply: "Smooth words, still not sold. One more drink might change my mind."
  },
  {
    text: "You, me, rooftop breeze, terrible judgment. What do you say?",
    bonus: 0.05, gain: 27,
    winReply: "Oh damn... terrible judgment is literally my favorite kind ♥",
    failReply: "Whoa, slow down! Buy me a drink before talking about rooftops."
  },
  {
    text: "Is it the bartender's pours, or are you making this whole room spin?",
    bonus: 0.12, gain: 19,
    winReply: "*giggle* Definitely a little bit of both... keep talking ♥",
    failReply: "Pretty sure it's just the cheap liquor. Try again!"
  },
  {
    text: "I came in for one quick drink, and now I'm not leaving without you.",
    bonus: 0.07, gain: 24,
    winReply: "Whoa—confident AND direct? Yeah, that's definitely working on me ♥",
    failReply: "Bold assumption! You haven't won me over yet."
  },
  {
    text: "Tell me a secret nobody else in this bar knows about you.",
    bonus: 0.13, gain: 19,
    winReply: "Mmm... maybe I'll whisper it to you somewhere quieter ♥",
    failReply: "Buy me a round first and maybe I'll spill a secret."
  },
  {
    text: "Be honest: on a scale of 1 to 10, how badly am I winning you over?",
    bonus: 0.09, gain: 20,
    winReply: "Solid 9—and climbing fast if you keep looking at me like that ♥",
    failReply: "Right now? Solid 3. Order me something strong to bump your score."
  },
  {
    text: "If we ditch this crowd right now, nobody's even gonna notice.",
    bonus: 0.08, gain: 23,
    winReply: "Now you're speaking my exact language... ♥",
    failReply: "Almost there—just need a tiny bit more liquid courage first!"
  },
  {
    text: "You've got the kind of smile that starts bar fights and ruins schedules.",
    bonus: 0.12, gain: 22,
    winReply: "Hahaha guilty as charged! Good thing you look like you can handle it ♥",
    failReply: "Careful—I might actually start a bar fight if your next line is weaker."
  },
  {
    text: "I'm terrible at small talk—wanna skip straight to the fun part?",
    bonus: 0.06, gain: 25,
    winReply: "Finally someone who doesn't waste time! I'm intrigued ♥",
    failReply: "Easy tiger! Charm me a little first."
  },
  {
    text: "One more laugh like that and I'm stealing you for the rest of the night.",
    bonus: 0.14, gain: 21,
    winReply: "Consider me officially stolen ♥",
    failReply: "Haha, keep trying—you're slowly growing on me!"
  },
  {
    text: "This bar's great, but the company sitting right here is unbeatable.",
    bonus: 0.11, gain: 18,
    winReply: "Aww, look at you turning on the Manhattan charm ♥",
    failReply: "Flattery's free—cocktails aren't. Hint hint!"
  },
  {
    text: "Give me two minutes and I'll make this the best night you've had all year.",
    bonus: 0.07, gain: 26,
    winReply: "Ohhh bold promise... I'm definitely holding you to that ♥",
    failReply: "Talk is cheap, sweetheart. Show me some effort!"
  }
];

const NOT_INTO_YOU_WARNINGS = [
  "Did I fucking stutter?! Get out of my face before I beat your ass.",
  "Eat shit, fucker. Say one more word to me and see what happens.",
  "Fuck off, creep! Push it one more time and we're throwing hands.",
  "Are you deaf or just stupid?! Get the fuck away from me!",
  "Piss off, asshole! One more pickup line and you're eating pavement."
];

const NOT_INTO_YOU_SNAP = [
  "EAT SHIT, FUCKER!! YOU ASKED FOR IT!!",
  "I TOLD YOU TO FUCK OFF!! CATCH THESE HANDS!!",
  "ALRIGHT ASSHOLE—TIME TO FLY ACROSS MANHATTAN!!",
  "FUCK YOU!! NOBODY TALKS TO ME LIKE THAT!!"
];

export function drawCharacterHeadshot(canvas, appearance, expression = "cool", drunk = 0) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const isWoman = appearance?.gender === "woman";
  const skin = hexToCss(appearance?.skinColor ?? 0xe8b58a);
  const hair = hexToCss(appearance?.hairColor ?? 0x261d1a);
  const top = hexToCss(appearance?.topColor ?? (isWoman ? 0xd62e7a : 0x263859));

  const bg = ctx.createRadialGradient(W / 2, H * 0.4, 8, W / 2, H / 2, W * 0.72);
  if (expression === "smitten" || expression === "blush") {
    bg.addColorStop(0, "#5c184c");
    bg.addColorStop(1, "#180b24");
  } else if (expression === "angry" || expression === "cold") {
    bg.addColorStop(0, "#4a1b2a");
    bg.addColorStop(1, "#160a14");
  } else if (drunk > 0.45) {
    bg.addColorStop(0, "#4f2e12");
    bg.addColorStop(1, "#181021");
  } else {
    bg.addColorStop(0, "#1c3354");
    bg.addColorStop(1, "#0d1224");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  if (isWoman) {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.roundRect(W * 0.21, H * 0.16, W * 0.58, H * 0.64, 24);
    ctx.fill();
  }

  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.roundRect(W * 0.15, H * 0.74, W * 0.70, H * 0.34, 24);
  ctx.fill();

  ctx.fillStyle = skin;
  ctx.fillRect(W * 0.42, H * 0.63, W * 0.16, H * 0.15);

  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.roundRect(W * 0.28, H * 0.22, W * 0.44, H * 0.46, 18);
  ctx.fill();

  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.roundRect(W * 0.26, H * 0.15, W * 0.48, H * 0.17, 14);
  ctx.fill();
  if (isWoman) {
    ctx.beginPath();
    ctx.roundRect(W * 0.24, H * 0.22, W * 0.10, H * 0.36, 8);
    ctx.roundRect(W * 0.66, H * 0.22, W * 0.10, H * 0.36, 8);
    ctx.fill();
  }

  const blushAlpha = Math.max(drunk * 0.55, (expression === "blush" || expression === "smitten") ? 0.48 : 0);
  if (blushAlpha > 0.05) {
    ctx.fillStyle = `rgba(255, 82, 145, ${blushAlpha})`;
    ctx.beginPath();
    ctx.ellipse(W * 0.37, H * 0.50, 8, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(W * 0.63, H * 0.50, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const eyeY = H * 0.43;
  const eyeLX = W * 0.40;
  const eyeRX = W * 0.60;

  if (expression === "smitten") {
    ctx.fillStyle = "#ff4fd8";
    ctx.font = "900 17px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("♥", eyeLX, eyeY);
    ctx.fillText("♥", eyeRX, eyeY);
  } else {
    ctx.fillStyle = "#141724";
    const eyeH = drunk > 0.55 ? 4 : 7;
    ctx.beginPath();
    ctx.roundRect(eyeLX - 4, eyeY - eyeH / 2, 8, eyeH, 3);
    ctx.roundRect(eyeRX - 4, eyeY - eyeH / 2, 8, eyeH, 3);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(eyeLX - 2, eyeY - eyeH / 2 + 1, 2, 2);
    ctx.fillRect(eyeRX - 2, eyeY - eyeH / 2 + 1, 2, 2);
  }

  ctx.strokeStyle = hair;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (expression === "angry") {
    ctx.moveTo(eyeLX - 7, eyeY - 12); ctx.lineTo(eyeLX + 6, eyeY - 7);
    ctx.moveTo(eyeRX + 7, eyeY - 12); ctx.lineTo(eyeRX - 6, eyeY - 7);
  } else if (expression === "unimpressed" || expression === "cold") {
    ctx.moveTo(eyeLX - 7, eyeY - 9); ctx.lineTo(eyeLX + 6, eyeY - 9);
    ctx.moveTo(eyeRX - 6, eyeY - 12); ctx.lineTo(eyeRX + 7, eyeY - 8);
  } else {
    ctx.moveTo(eyeLX - 6, eyeY - 10); ctx.lineTo(eyeLX + 6, eyeY - 11);
    ctx.moveTo(eyeRX - 6, eyeY - 11); ctx.lineTo(eyeRX + 6, eyeY - 10);
  }
  ctx.stroke();

  ctx.strokeStyle = isWoman ? "#c93860" : "#5e2b25";
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (expression === "blush" || expression === "smitten") {
    ctx.arc(W / 2, H * 0.55, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  } else if (expression === "angry" || expression === "unimpressed" || expression === "cold") {
    ctx.arc(W / 2, H * 0.62, 8, 1.2 * Math.PI, 1.8 * Math.PI);
  } else if (drunk > 0.55) {
    ctx.moveTo(W * 0.43, H * 0.57);
    ctx.quadraticCurveTo(W * 0.52, H * 0.62, W * 0.59, H * 0.54);
  } else {
    ctx.moveTo(W * 0.43, H * 0.57);
    ctx.quadraticCurveTo(W * 0.51, H * 0.60, W * 0.58, H * 0.56);
  }
  ctx.stroke();

  ctx.font = "800 14px Arial, sans-serif";
  if (expression === "smitten" || expression === "blush") {
    ctx.fillStyle = "#ff5ce0";
    ctx.fillText("♥", W * 0.84, H * 0.22);
    ctx.fillText("♥", W * 0.16, H * 0.28);
  } else if (drunk > 0.55) {
    ctx.fillStyle = "#ffb838";
    ctx.fillText("🍸", W * 0.83, H * 0.22);
  } else if (expression === "cold") {
    ctx.fillStyle = "#88d4ff";
    ctx.fillText("❄️", W * 0.83, H * 0.22);
  }
}

const HECKLER_OPENERS = [
  "Hey asshole, watch where the fuck you're walking!!",
  "What the fuck are you staring at, dipshit? You want a problem?!",
  "Move it, fucker! This is MY goddamn sidewalk!",
  "Nice outfit, clown—did you pull it out of a Midtown dumpster?",
  "You've got a real punchable face, you know that?"
];

const HECKLER_DEESCALATE_WIN = [
  "Yeah, that's what I thought. Watch yourself next time, pal.",
  "Alright, alright—keep moving before I change my mind."
];

const HECKLER_HUMOR_WIN = [
  "Heh... alright, fair enough. Those yellow cabs really are maniacs. Catch ya later.",
  "Haha, okay smartass, you got me. Have a good night."
];

const HECKLER_FAIL_SNAP = [
  "Too late for 'my bad', fucker!! Catch these hands!!",
  "Oh, we got a comedian?! Eat shit, asshole!!",
  "I don't give a fuck—you're about to fly down 5th Avenue!!"
];

const APPROACH_FLIRT_AT_MAN = [
  "Hold up, handsome—I saw you from across the room and couldn't let you walk past ♥",
  "Okay, sorry to be bold, but you're way too cute for me NOT to come say hi ♥",
  "Wait a second! Tell me you're free tonight—I had to come hit on you ♥",
  "Whoa, stop walking—my friends dared me to talk to the hottest guy in Midtown ♥"
];

const APPROACH_FLIRT_AT_WOMAN = [
  "Hold up, gorgeous—I saw you walk by and had to come introduce myself ♥",
  "Sorry to interrupt, but you're easily the most stunning woman on all four blocks ♥",
  "Wait—don't disappear on me! Buy you a drink or sweep you off your feet? ♥",
  "I don't usually do this, but I'd hate myself if I didn't come hit on you tonight ♥"
];

export class CourtingSystem {
  constructor(dom, sfx, callbacks) {
    this.dom = dom;
    this.sfx = sfx;
    this.cb = callbacks; // { getPlayer, isInBar, onStartBarDate, onStartAptDate, onStartFight, onClose, onToast }
    this.activeNpc = null;
    this.confrontationMode = false;
    this.npcExpr = "cool";
    this.playerExpr = "cool";
    this.pendingAdvance = null;
    this.advanceTimer = null;
    // Shuffled no-repeat queues so EVERY conversation & turn deals brand-new options!
    this._streetQueue = [];
    this._barQueue = [];
    this._lastOpener = "";

    this.dom.courtQuickCloseBtn.addEventListener("click", () => this.close());
    this.dom.courtQuickFightBtn.addEventListener("click", () => {
      if (!this.activeNpc) return;
      const npc = this.activeNpc;
      npc.mood = "hostile";
      npc.vibe = Math.max(0, npc.vibe - 30);
      this.close();
      this.cb.onStartFight(npc);
    });
    this.dom.courtSpeech.addEventListener("click", () => this._flushPendingAdvance());
  }

  isOpen() {
    return !this.dom.courtingModal.classList.contains("hidden");
  }

  close(silent = false) {
    clearTimeout(this.advanceTimer);
    this.pendingAdvance = null;
    this.activeNpc = null;
    this.dom.courtingModal.classList.add("hidden");
    if (!silent && this.cb.onClose) this.cb.onClose();
  }

  handleNumberKey(num) {
    if (!this.isOpen()) return false;
    if (this.pendingAdvance) {
      this._flushPendingAdvance();
      return true;
    }
    const btns = this.dom.courtChoices.querySelectorAll("button");
    const btn = btns[num - 1];
    if (btn) {
      btn.click();
      return true;
    }
    return false;
  }

  _calcFlirtChance(npc, moveBonus = 0) {
    if (npc.chemistry <= 17) return 0;
    const chemFactor = (npc.chemistry - 18) / 82;
    const drunkBoost = Math.pow(Math.min(1, npc.drunk), 0.85) * 0.55;
    const raw = 0.15 + chemFactor * 0.55 + drunkBoost + moveBonus;
    return Math.max(0.05, Math.min(0.97, raw));
  }

  _drawFreshReplies(inBar, count) {
    const deck = inBar ? BAR_REPLY_DECK : STREET_REPLY_DECK;
    const queue = inBar ? this._barQueue : this._streetQueue;
    const out = [];
    while (out.length < count) {
      if (queue.length === 0) {
        // Refill with a freshly shuffled copy of the full deck!
        const indices = deck.map((_, idx) => idx);
        for (let i = indices.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        queue.push(...indices);
      }
      const nextIdx = queue.pop();
      const item = deck[nextIdx];
      if (!out.includes(item)) out.push(item);
    }
    return out;
  }

  _pickFreshOpener(inBar, tier) {
    const pool = (inBar ? BAR_OPENERS : STREET_OPENERS)[tier] || BAR_OPENERS.curious;
    const filtered = pool.filter((l) => l !== this._lastOpener);
    const chosen = (filtered.length ? filtered : pool)[Math.floor(Math.random() * (filtered.length ? filtered.length : pool.length))];
    this._lastOpener = chosen;
    return chosen;
  }

  open(npc, customSpeech = null) {
    clearTimeout(this.advanceTimer);
    this.pendingAdvance = null;
    this.activeNpc = npc;
    this.confrontationMode = false;

    const prof = getSpectrumProfile(npc.chemistry);
    const inBar = this.cb.isInBar();

    this.npcExpr = npc.mood === "hostile" || prof.tier === "not_into_you" ? "angry"
      : (npc.vibe >= 72 || prof.tier === "fireworks") ? "smitten"
      : npc.drunk >= 0.48 ? "tipsy"
      : prof.tier === "into_you" ? "blush"
      : "cool";
    this.playerExpr = "cool";

    let line = customSpeech;
    if (!line) {
      if (npc.mood === "apt_date") {
        line = "I'm all yours ♥ Lead me up the stairs into any 2F Apartment!";
      } else if (npc.mood === "waiting_threesome") {
        line = "I'm waiting right here ♥♥ Go court someone else who's down for a threesome and bring them back to me!";
      } else if (npc.mood === "threesome_recruit") {
        const waiter = this.cb.getThreesomeWaiter?.();
        line = `I'm totally down for a threesome! Lead me back to ${waiter ? waiter.name : "your friend"} ♥♥`;
      } else if (npc.mood === "bar_date" && inBar) {
        line = npc.askedDrinkPref
          ? `We're here! Order me a ${getDrinkName(inBar.barId, npc.favDrinks[inBar.barId])} from the bartender ♥`
          : "Love this spot! Ask me what I'm drinking, or go grab us a round from the bartender!";
      } else if (npc.mood === "bar_date" && !inBar) {
        line = "Lead the way to The Velvet Tap or O'Malley's Dive—I'm right behind you!";
      } else if (npc.mood === "hostile") {
        line = "Seriously? After picking a fight with me?! You better have a good excuse.";
      } else {
        line = this._pickFreshOpener(!!inBar, prof.tier);
      }
    }

    this._renderState("npc", line, true);
    this.dom.courtingModal.classList.remove("hidden");
  }

  // Spontaneous admirer walked right up to hit on the player out of the blue!
  openApproachedFlirt(npc) {
    const player = this.cb.getPlayer();
    npc.vibe = Math.min(100, Math.max(npc.vibe, 45) + 12);
    const pool = player.gender === "man" ? APPROACH_FLIRT_AT_MAN : APPROACH_FLIRT_AT_WOMAN;
    const opener = pool[Math.floor(Math.random() * pool.length)];
    this.sfx.playChime(true);
    this.open(npc, opener);
    this.npcExpr = npc.vibe >= 72 ? "smitten" : "blush";
    this._renderState("npc", opener, true);
  }

  // Auto-triggered Street Heckler Confrontation Popup (try to avoid fight OR brawl!)
  openConfrontation(npc) {
    clearTimeout(this.advanceTimer);
    this.pendingAdvance = null;
    this.activeNpc = npc;
    this.confrontationMode = true;
    this.npcExpr = "angry";
    this.playerExpr = "cool";

    const opener = HECKLER_OPENERS[Math.floor(Math.random() * HECKLER_OPENERS.length)];
    this.sfx.playChime(false);
    this._renderState("npc", opener, false);
    this._renderConfrontationChoices(npc);
    this.dom.courtingModal.classList.remove("hidden");
  }

  _renderConfrontationChoices(npc) {
    const player = this.cb.getPlayer();
    const choices = [
      {
        label: "🕊️ \"Relax man, my bad—I'm just passing through.\" (Try to avoid fight)",
        cls: "",
        onClick: () => {
          this._speakThenAdvance("Relax man, my bad—I'm just passing through.", () => {
            const calmOdds = Math.max(0.45, 0.72 - player.drunk * 0.2);
            if (Math.random() <= calmOdds) {
              this.npcExpr = "cool";
              this.playerExpr = "cool";
              this.sfx.playChime(true);
              const line = HECKLER_DEESCALATE_WIN[Math.floor(Math.random() * HECKLER_DEESCALATE_WIN.length)];
              this._renderState("npc", line, false);
              this._showSingleCloseButton("1. Walk away peacefully →");
            } else {
              this._triggerConfrontationBrawl(npc, HECKLER_FAIL_SNAP[0]);
            }
          });
        }
      },
      {
        label: "😂 \"Easy tough guy—save that rage for the yellow cabs.\" (Defuse with humor)",
        cls: "flirt",
        onClick: () => {
          this._speakThenAdvance("Easy tough guy—save that rage for the yellow cabs.", () => {
            if (Math.random() <= 0.75) {
              this.npcExpr = "blush";
              this.playerExpr = "blush";
              this.sfx.playChime(true);
              const line = HECKLER_HUMOR_WIN[Math.floor(Math.random() * HECKLER_HUMOR_WIN.length)];
              this._renderState("npc", line, false);
              this._showSingleCloseButton("1. Laugh it off & walk away →");
            } else {
              this._triggerConfrontationBrawl(npc, HECKLER_FAIL_SNAP[1]);
            }
          });
        }
      },
      {
        label: "🥊 \"Eat shit, fucker—let's throw hands right now!\" (Start Brawl!)",
        cls: "fight",
        onClick: () => {
          this._speakThenAdvance("Eat shit, fucker—let's throw hands right now!", () => {
            this._triggerConfrontationBrawl(npc, HECKLER_FAIL_SNAP[2]);
          });
        }
      }
    ];

    this.dom.courtChoices.innerHTML = "";
    choices.forEach((c, idx) => {
      const btn = document.createElement("button");
      btn.className = `dlg-choice-btn ${c.cls}`;
      btn.textContent = `${idx + 1}. ${c.label}`;
      btn.addEventListener("click", c.onClick);
      this.dom.courtChoices.appendChild(btn);
    });
  }

  _showSingleCloseButton(label) {
    this.dom.courtChoices.innerHTML = "";
    const btn = document.createElement("button");
    btn.className = "dlg-choice-btn";
    btn.textContent = label;
    btn.addEventListener("click", () => this.close());
    this.dom.courtChoices.appendChild(btn);
  }

  _triggerConfrontationBrawl(npc, snapLine) {
    this.npcExpr = "angry";
    this.playerExpr = "cool";
    this.sfx.playChime(false);
    this._renderState("npc", snapLine, false);
    this.dom.courtChoices.innerHTML = `<div class="court-continue-hint" style="color:#ff4c65;font-weight:900;">🥊 STREET BRAWL — INCOMING PUNCH!!</div>`;

    const launchAttack = () => {
      npc.mood = "hostile";
      npc.vibe = 0;
      npc.attackCooldown = 1.25; // clean 1+ second grace window for player to react & fight!
      npc.barkText = snapLine;
      npc.barkType = "angry";
      npc.barkTimer = 3.5;
      this.close();
      this.cb.onStartFight(npc);
    };
    this.pendingAdvance = launchAttack;
    this.advanceTimer = setTimeout(() => this._flushPendingAdvance(), 900);
  }

  // Automatically reopens the conversation right after bartender pours your date's drink!
  openAfterBartenderDrink(npc, barId, drink, isFavorite) {
    const prof = getSpectrumProfile(npc.chemistry);
    npc.drunk = Math.min(1, npc.drunk + Math.max(0.18, drink.buzz * 1.15));
    npc.drinksBought = (npc.drinksBought || 0) + 1;

    if (prof.tier === "not_into_you") {
      this.npcExpr = "cold";
      this.playerExpr = "unimpressed";
      this.open(npc, `Thanks for the free ${drink.name}, I guess... still not into you though.`);
      return;
    }

    const baseGain = 15 + Math.round(drink.buzz * 28);
    const favBonus = isFavorite ? 22 : 0;
    npc.vibe = Math.min(100, npc.vibe + baseGain + favBonus);
    if (npc.mood === "hostile") npc.mood = "bar_date";
    npc.flirtStep = Math.min(2, (npc.flirtStep || 0) + 1);

    this.npcExpr = npc.vibe >= 72 ? "smitten" : "tipsy";
    this.playerExpr = "blush";

    const speech = isFavorite
      ? `WAIT—you actually remembered I love a ${drink.name}?! *sip* Okay, I'm seriously impressed... ♥`
      : `Mmm, cheers! That ${drink.name} hits just right... *hic* So where were we? ♥`;

    this.open(npc, speech);
  }

  // Show YOUR spoken reply (all options disappear!), then smoothly advance to the NPC's reaction & next beat!
  _speakThenAdvance(playerLine, onNext) {
    clearTimeout(this.advanceTimer);
    this.playerExpr = "blush";
    this._renderState("player", playerLine, false);

    // Clear all choices cleanly & show subtle click/auto-continue cue
    this.dom.courtChoices.innerHTML = `<div class="court-continue-hint">Listening for ${this.activeNpc.name}'s reply... (click or press 1)</div>`;

    this.pendingAdvance = onNext;
    this.advanceTimer = setTimeout(() => this._flushPendingAdvance(), 900);
  }

  _flushPendingAdvance() {
    if (!this.pendingAdvance) return;
    clearTimeout(this.advanceTimer);
    const fn = this.pendingAdvance;
    this.pendingAdvance = null;
    fn();
  }

  _renderState(speaker, speechText, showChoices) {
    const npc = this.activeNpc;
    if (!npc) return;
    const player = this.cb.getPlayer();
    const inBar = this.cb.isInBar();
    const prof = getSpectrumProfile(npc.chemistry);

    // Highlight whoever is currently talking!
    this.dom.courtPlayerBox.classList.toggle("speaking", speaker === "player");
    this.dom.courtNpcBox.classList.toggle("speaking", speaker === "npc");

    drawCharacterHeadshot(this.dom.courtPlayerCanvas, player.rig.appearance, this.playerExpr, player.drunk);
    drawCharacterHeadshot(this.dom.courtNpcCanvas, npc.rig.appearance, this.npcExpr, npc.drunk);

    this.dom.courtPlayerName.textContent = player.gender === "man" ? "YOU (♂)" : "YOU (♀)";
    this.dom.courtNpcName.textContent = `${npc.name} (${npc.gender === "woman" ? "♀" : "♂"})`;

    const drunkState = npc.drunk >= 0.70 ? "Hammered"
      : npc.drunk >= 0.42 ? "Buzzed"
      : npc.drunk >= 0.18 ? "Tipsy"
      : "Sober";

    const moodLabel = prof.tier === "not_into_you" ? "Not Into You"
      : npc.vibe >= 72 ? "Won Over ♥"
      : prof.label;

    const locTag = inBar ? inBar.name : "Street";
    this.dom.courtNpcSub.textContent = this.confrontationMode
      ? `${locTag} · NYC Hothead · Picking a Fight!`
      : `${locTag} · ${drunkState} · ${moodLabel}`;

    this.dom.courtSpeakerTag.textContent = speaker === "player" ? "YOU SAY:" : `${npc.name.toUpperCase()} SAYS:`;
    this.dom.courtSpeakerTag.classList.toggle("player-turn", speaker === "player");
    this.dom.courtSpeech.textContent = `"${speechText}"`;
    this.dom.courtSpeech.classList.toggle("player-turn", speaker === "player");

    const oddsPct = Math.round(this._calcFlirtChance(npc, 0.08) * 100);
    this.dom.courtVibeFill.style.width = `${Math.max(0, Math.min(100, npc.vibe))}%`;
    this.dom.courtDrunkFill.style.width = `${Math.round(npc.drunk * 100)}%`;
    if (this.confrontationMode) {
      this.dom.courtOddsBadge.textContent = "⚠ STREET CONFRONTATION";
      this.dom.courtOddsBadge.className = "court-odds low";
    } else {
      this.dom.courtOddsBadge.textContent = prof.tier === "not_into_you"
        ? "Chemistry: 0% (No Spark)"
        : `Flirt Odds: ~${oddsPct}%`;
      this.dom.courtOddsBadge.className = `court-odds ${oddsPct >= 70 ? "high" : oddsPct >= 42 ? "mid" : "low"}`;
    }

    if (showChoices) {
      this._renderFocusedChoices(npc, prof, inBar);
    }
  }

  // Strictly 2-3 focused, large-text replies at a time — ALWAYS freshly drawn from the shuffled 26-line pool!
  _renderFocusedChoices(npc, prof, inBar) {
    const choices = [];
    const waiter = this.cb.getThreesomeWaiter ? this.cb.getThreesomeWaiter() : null;
    const isSeekingThird = !!(waiter && waiter !== npc && npc.mood !== "threesome_recruit" && npc.mood !== "apt_date");

    // If they're ready for an apartment (or Instant Fireworks!), make it the hero choice!
    const readyForApt = (npc.vibe >= 72 || prof.tier === "fireworks") && prof.tier !== "not_into_you"
      && npc.mood !== "apt_date" && npc.mood !== "waiting_threesome" && npc.mood !== "threesome_recruit";

    if (readyForApt) {
      // CASE A: You already have a 1st partner waiting for a threesome -> ask THIS NPC to be your 3rd!
      if (isSeekingThird) {
        choices.push({
          label: `♥♥ "Want to join me & ${waiter.name} for a threesome?"`,
          cls: "hookup",
          onClick: () => {
            this._speakThenAdvance(`Want to join me and ${waiter.name} for a threesome?`, () => {
              if (npc.upForThreesome) {
                npc.mood = "threesome_recruit";
                this.npcExpr = "smitten";
                this.sfx.playChime(true);
                this.cb.onStartThreesomeRecruit(npc);
                this._renderState("npc", `WAIT—a threesome with you AND ${waiter.name}?! Hell yes, lead me over to them right now! ♥♥`, false);
                this.dom.courtChoices.innerHTML = "";
                const goBtn = document.createElement("button");
                goBtn.className = "dlg-choice-btn hookup";
                goBtn.textContent = `1. Bring ${npc.name} Back to ${waiter.name} →`;
                goBtn.addEventListener("click", () => {
                  this.close();
                  this.cb.onToast(`♥♥ ${npc.name} is down! Walk back to ${waiter.name} to assemble the 3-way!`);
                });
                this.dom.courtChoices.appendChild(goBtn);
              } else {
                this.npcExpr = "blush";
                this.sfx.playChime(false);
                this._renderState(
                  "npc",
                  `Whoa, flattering—but I'm strictly a 1-on-1 person! Try asking someone else for ${waiter.name}, or ditch them and come upstairs with just me ♥`,
                  false
                );
                this.dom.courtChoices.innerHTML = "";
                const soloBtn = document.createElement("button");
                soloBtn.className = "dlg-choice-btn flirt";
                soloBtn.textContent = `1. "Forget the 3-way—let's go upstairs just us two ♥"`;
                soloBtn.addEventListener("click", () => {
                  this.cb.onCancelThreesome?.();
                  npc.mood = "apt_date";
                  this.cb.onStartAptDate(npc);
                  this.close();
                  this.cb.onToast(`♥ ${npc.name} is following you — lead them up the stairs to any 2F Apartment!`);
                });
                const keepLooking = document.createElement("button");
                keepLooking.className = "dlg-choice-btn";
                keepLooking.textContent = `2. Keep looking for a 3rd for ${waiter.name}`;
                keepLooking.addEventListener("click", () => this.close());
                this.dom.courtChoices.appendChild(soloBtn);
                this.dom.courtChoices.appendChild(keepLooking);
              }
            });
          }
        });
      } else {
        // CASE B: Standard apartment invite — if this NPC (~20%) ONLY does threesomes, they send you to recruit a 3rd!
        const aptLines = prof.tier === "fireworks"
          ? [
            "Forget the bar—come back to an apartment with me right now.",
            "Skip the small talk—let's go upstairs to a nearby apartment ♥"
          ]
          : [
            "Let's get out of here—come upstairs to my apartment.",
            "Ditch this crowd with me—there's an apartment right upstairs ♥"
          ];
        const aptLine = aptLines[Math.floor(Math.random() * aptLines.length)];
        choices.push({
          label: `♥ "${aptLine}"`,
          cls: "hookup",
          onClick: () => {
            this._speakThenAdvance(aptLine, () => {
              if (npc.wantsThreesome) {
                npc.mood = "waiting_threesome";
                this.npcExpr = "smitten";
                this.sfx.playChime(true);
                this.cb.onStartThreesomeWait(npc);
                this._renderState(
                  "npc",
                  "Mmm, I'm totally into you—but I ONLY go to bed for a threesome! Go court someone else who's down, bring 'em back to me, and we'll all go upstairs ♥♥",
                  false
                );
                this.dom.courtChoices.innerHTML = "";
                const huntBtn = document.createElement("button");
                huntBtn.className = "dlg-choice-btn hookup";
                huntBtn.textContent = "1. Go Find a 3rd Partner! ♥♥ →";
                huntBtn.addEventListener("click", () => {
                  this.close();
                  this.cb.onToast(`♥♥ ${npc.name} is waiting! Court another person into a threesome and bring them back!`);
                });
                this.dom.courtChoices.appendChild(huntBtn);
              } else {
                npc.mood = "apt_date";
                this.npcExpr = "smitten";
                this.sfx.playChime(true);
                this.cb.onStartAptDate(npc);
                this._renderState("npc", "Thought you'd never ask ♥ Lead the way!", false);
                this.dom.courtChoices.innerHTML = "";
                const goBtn = document.createElement("button");
                goBtn.className = "dlg-choice-btn hookup";
                goBtn.textContent = "1. Lead Them to an Apartment →";
                goBtn.addEventListener("click", () => {
                  this.close();
                  this.cb.onToast(`♥ ${npc.name} is following you — lead them up the stairs to any 2F Apartment!`);
                });
                this.dom.courtChoices.appendChild(goBtn);
              }
            });
          }
        });
      }
    }

    // Draw 1 or 2 BRAND-NEW never-just-seen flirt replies from the shuffled pool!
    const replyCount = readyForApt ? 1 : 2;
    const freshReplies = this._drawFreshReplies(!!inBar, replyCount);
    freshReplies.forEach((rep) => {
      choices.push({
        label: `"${rep.text}"`,
        cls: "flirt",
        onClick: () => this._chooseFlirtReply(rep)
      });
    });

    // Add varied multi-location Drink / Bar action!
    if (!inBar && !readyForApt && npc.mood !== "bar_date" && npc.mood !== "apt_date") {
      const barInvites = [
        "Let me buy you a drink at a bar nearby?",
        "First round's on me—walk with me to a bar?",
        "Come grab a cocktail with me at The Velvet Tap or O'Malley's?"
      ];
      const inv = barInvites[Math.floor(Math.random() * barInvites.length)];
      choices.push({
        label: `🍸 "${inv}"`,
        cls: "flirt",
        onClick: () => this._chooseInviteToBar(inv)
      });
    } else if (inBar && !npc.askedDrinkPref && !readyForApt) {
      const askLines = [
        "What are you drinking? Let me grab it from the bartender.",
        "What's your poison tonight? Next round's on me.",
        "Tell me your favorite drink here and I'll go order it."
      ];
      const ask = askLines[Math.floor(Math.random() * askLines.length)];
      choices.push({
        label: `🍸 "${ask}"`,
        cls: "flirt",
        onClick: () => this._chooseAskFavoriteDrink(inBar, ask)
      });
    } else if (inBar && (npc.drinksBought > 0 || npc.askedDrinkPref)) {
      const anotherLabel = npc.drinksBought > 0
        ? `🍸 "Let me buy you another drink!" (Order from Bartender)`
        : `🍸 Order Their Drink at the Bartender →`;
      choices.push({
        label: anotherLabel,
        cls: "flirt",
        onClick: () => {
          npc.mood = "bar_date";
          this.cb.onStartBarDate(npc);
          if (npc.drinksBought > 0 && this.cb.onOpenBarForDate) {
            // Direct shortcut straight to bartender's drink menu for another round!
            const targetNpc = npc;
            this.close(true);
            this.cb.onOpenBarForDate(inBar.barId, targetNpc);
          } else {
            this.close();
            this.cb.onToast(`🍸 Walk up to the bartender [E] inside ${inBar.name} to order for ${npc.name}!`);
          }
        }
      });
    }

    this.dom.courtChoices.innerHTML = "";
    choices.slice(0, 3).forEach((c, idx) => {
      const btn = document.createElement("button");
      btn.className = `dlg-choice-btn ${c.cls}`;
      btn.textContent = `${idx + 1}. ${c.label}`;
      btn.addEventListener("click", c.onClick);
      this.dom.courtChoices.appendChild(btn);
    });
  }

  _triggerHostileSnap(npc) {
    const snapLine = NOT_INTO_YOU_SNAP[Math.floor(Math.random() * NOT_INTO_YOU_SNAP.length)];
    this.npcExpr = "angry";
    this.playerExpr = "unimpressed";
    this.sfx.playChime(false);
    this._renderState("npc", snapLine, false);
    this.dom.courtChoices.innerHTML = `<div class="court-continue-hint" style="color:#ff4c65;font-weight:900;">🥊 ${npc.name.toUpperCase()} SNAPPED — INCOMING PUNCH!!</div>`;

    const launchAttack = () => {
      npc.mood = "hostile";
      npc.vibe = 0;
      npc.attackCooldown = 1.25; // clean 1+ second grace window for player to react & fight!
      npc.barkText = snapLine;
      npc.barkType = "angry";
      npc.barkTimer = 3.5;
      this.close();
      this.cb.onStartFight(npc);
    };
    this.pendingAdvance = launchAttack;
    this.advanceTimer = setTimeout(() => this._flushPendingAdvance(), 950);
  }

  _chooseFlirtReply(rep) {
    const npc = this.activeNpc;
    if (!npc) return;
    const prof = getSpectrumProfile(npc.chemistry);

    this._speakThenAdvance(rep.text, () => {
      npc.flirtStep++;

      if (prof.tier === "not_into_you") {
        npc.pushLuck = (npc.pushLuck || 0) + 1;
        if (npc.pushLuck >= 2) {
          this._triggerHostileSnap(npc);
          return;
        }
        this.npcExpr = "angry";
        this.playerExpr = "unimpressed";
        this.sfx.playChime(false);
        const warn = NOT_INTO_YOU_WARNINGS[npc.flirtStep % NOT_INTO_YOU_WARNINGS.length];
        this._renderState("npc", warn, true);
        return;
      }

      const chance = this._calcFlirtChance(npc, rep.bonus);
      const success = Math.random() <= chance;

      if (success) {
        const gain = Math.round(rep.gain * (1 + npc.drunk * 0.55));
        npc.vibe = Math.min(100, npc.vibe + gain);
        this.npcExpr = npc.vibe >= 72 ? "smitten" : "blush";
        this.playerExpr = "blush";
        this.sfx.playChime(true);
        this._renderState("npc", rep.winReply, true);
      } else {
        npc.vibe = Math.max(0, npc.vibe - 4);
        this.npcExpr = "unimpressed";
        this.playerExpr = "unimpressed";
        this.sfx.playChime(false);
        this._renderState("npc", rep.failReply, true);
      }
    });
  }

  _chooseInviteToBar(spokenLine = "Let me buy you a drink at a bar nearby?") {
    const npc = this.activeNpc;
    if (!npc) return;
    const prof = getSpectrumProfile(npc.chemistry);

    this._speakThenAdvance(spokenLine, () => {
      if (prof.tier === "not_into_you") {
        npc.pushLuck = (npc.pushLuck || 0) + 1;
        if (npc.pushLuck >= 2) {
          this._triggerHostileSnap(npc);
          return;
        }
        this.npcExpr = "angry";
        this.sfx.playChime(false);
        this._renderState("npc", "Eat shit, fucker—I'm not going anywhere with you. Back off!", true);
        return;
      }
      if (prof.tier === "ice_cold" && npc.vibe < 30) {
        this.npcExpr = "unimpressed";
        this.sfx.playChime(false);
        this._renderState("npc", "Whoa, slow down—give me at least one good line before I follow you to a bar!", true);
        return;
      }

      npc.mood = "bar_date";
      npc.vibe = Math.min(100, npc.vibe + 12);
      this.npcExpr = "blush";
      this.sfx.playChime(true);
      this.cb.onStartBarDate(npc);

      this._renderState("npc", "Ooh, twist my arm! Lead me to The Velvet Tap or O'Malley's Dive 🍸", false);
      this.dom.courtChoices.innerHTML = "";
      const goBtn = document.createElement("button");
      goBtn.className = "dlg-choice-btn flirt";
      goBtn.textContent = "1. Lead Them to a Bar →";
      goBtn.addEventListener("click", () => {
        this.close();
        this.cb.onToast(`🍸 ${npc.name} is following you — lead them into The Velvet Tap or O'Malley's Dive!`);
      });
      this.dom.courtChoices.appendChild(goBtn);
    });
  }

  _chooseAskFavoriteDrink(bar, spokenLine = "What are you drinking? Let me grab it from the bartender.") {
    const npc = this.activeNpc;
    if (!npc) return;
    const prof = getSpectrumProfile(npc.chemistry);

    this._speakThenAdvance(spokenLine, () => {
      if (prof.tier === "not_into_you") {
        npc.pushLuck = (npc.pushLuck || 0) + 1;
        if (npc.pushLuck >= 2) {
          this._triggerHostileSnap(npc);
          return;
        }
        this.npcExpr = "angry";
        this.sfx.playChime(false);
        this._renderState("npc", "Shove your free drink up your ass, fucker. Leave me alone!", true);
        return;
      }

      npc.askedDrinkPref = true;
      npc.mood = "bar_date";
      npc.vibe = Math.min(100, npc.vibe + 12);
      this.npcExpr = "blush";
      this.sfx.playChime(true);
      this.cb.onStartBarDate(npc);

      const favName = getDrinkName(bar.barId, npc.favDrinks[bar.barId]);
      this._renderState("npc", `Ooh, I'm obsessed with the ${favName} here! Go grab me one from the bartender? ♥`, false);
      this.dom.courtChoices.innerHTML = "";
      const goBtn = document.createElement("button");
      goBtn.className = "dlg-choice-btn hookup";
      goBtn.textContent = `1. Walk to Bartender & Order "${favName}" →`;
      goBtn.addEventListener("click", () => {
        this.close();
        this.cb.onToast(`🍸 Walk up to the bartender [E] to order "${favName}" for ${npc.name}!`);
      });
      this.dom.courtChoices.appendChild(goBtn);
    });
  }
}
