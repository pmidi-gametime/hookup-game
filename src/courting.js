import { BAR_MENUS, ALL_GIFTS_BY_ID } from "./social.js?v=66";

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

// Gender-specific NYC slang opener decks (keyed by `${npc.gender}_to_${player.gender}` where needed!)
const STREET_OPENERS = {
  not_into_you: {
    woman_to_man: [
      "Boy, get your dusty ass outta my face—not in a million years.",
      "Fuck off, clown—you deadass thought you had a shot with me?!",
      "Eat shit, bro. Take that weak-ass game back to the subway.",
      "Keep walking, thirsty ass—I don't mess with broke energy."
    ],
    man_to_woman: [
      "Nah, miss me with that—get the fuck outta my face.",
      "Fuck off already—you're killing my whole vibe.",
      "Eat shit, fucker. Keep walking.",
      "Beat it—ain't nobody got time for your drama tonight."
    ]
  },
  ice_cold: [
    "Midtown's packed with corny smooth talkers. You got five seconds—don't fumble.",
    "Deadass way too sober for sidewalk game. Make it quick.",
    "You really stopped me on 5th Ave for this? Better not be mid."
  ],
  skeptical: [
    "Bold move stepping to a stranger in NYC. What's the pitch, slick?",
    "Let me guess—you bout to drop some whack pickup line?",
    "Not usually down for street chats, so you better come correct."
  ],
  curious: [
    "Ayy what's good! Midtown's deadass wild tonight, right?",
    "Not a bad face to run into on the block. Where you headed?",
    "Yo, finally somebody out here with actual good vibes!"
  ],
  into_you: {
    woman_to_man: [
      "Whoa—hold up, handsome. My night just got way more lit ♥",
      "Damn, okay... I definitely wouldn't mind walking with you, big guy ♥",
      "Wait, don't curve me—you're lowkey the finest dude I seen all night ♥"
    ],
    man_to_woman: [
      "Ayy hold up, gorgeous—my night just went from mid to fire ♥",
      "Damn ma, you got the whole sidewalk staring. Where you off to? ♥",
      "Wait, don't walk past me—you're deadass the baddest woman on 5th Ave ♥"
    ]
  },
  fireworks: {
    woman_to_man: [
      "No cap, I spotted you across the crosswalk and forgot where I was going ♥",
      "Skip the games, papi—are you thinking what I'm thinking? ♥",
      "Instant chemistry is deadass real... tell me you're free right now ♥"
    ],
    man_to_woman: [
      "No cap shorty, I saw you across the street and completely blanked ♥",
      "Forget this noisy block, ma—you down to dip outta here right now? ♥",
      "Real talk, you're stupid fine—tell me we're not wasting time tonight ♥"
    ]
  }
};

const BAR_OPENERS = {
  not_into_you: {
    woman_to_man: [
      "Fuck off, dipshit—I'm drinking in peace, take your goofy ass elsewhere.",
      "Eat shit, fucker. Wouldn't touch you if you bought out the whole bar.",
      "Boy bye—go bother somebody who gives a fuck.",
      "Get lost, creep—your whole fit is screaming red flags."
    ],
    man_to_woman: [
      "Fuck off already—I'm just tryna drink in peace, alright?",
      "Eat shit, fucker. Not even six shots deep.",
      "Beat it—go bark up somebody else's tree.",
      "Nah, I'm good. Take that loud energy somewhere else."
    ]
  },
  ice_cold: [
    "Another hopeful sliding up to the bar? Standards are higher than these towers, sweetheart.",
    "Way too sober to be impressed right now. Good luck not fumbling.",
    "Unless you're funnier than this bartender, save your breath."
  ],
  skeptical: [
    "Got nerve stepping right up to me. Let's see if you actually got game.",
    "Put something stiff in my hand and maybe your jokes'll hit.",
    "Alright Midtown Casanova—shoot your shot, let's see what you got."
  ],
  curious: [
    "Vibe in here is crazy tonight, right? Pull up a stool and talk to me.",
    "Was lowkey hoping somebody cool would walk through those doors.",
    "Ayy what's good! Saving me from doom-scrolling at the bar?"
  ],
  into_you: {
    woman_to_man: [
      "Well hey there, handsome—best view in the whole bar just walked up ♥",
      "Been eyeing you since you stepped in, papi. Took you long enough ♥",
      "Oh thank god—was hoping you'd come shoot your shot with me ♥"
    ],
    man_to_woman: [
      "Damn gorgeous—best view in the whole bar just walked right up ♥",
      "Been peeking you since you walked through the doors, ma. Took you long enough ♥",
      "Ayy shorty—was hoping you'd come vibe with me tonight ♥"
    ]
  },
  fireworks: {
    woman_to_man: [
      "Finally!! Was waiting all night for a guy like you to come over ♥",
      "Real talk? One look at you and I'm ready to bounce outta here right now ♥",
      "Forget the small talk, handsome—you had me the second you walked in ♥"
    ],
    man_to_woman: [
      "Finally!! Was waiting all night for a baddie like you to slide over ♥",
      "No cap ma, one look at you and I'm ready to ditch this bar right now ♥",
      "Skip the small talk, gorgeous—you had me the second those doors swung open ♥"
    ]
  }
};

// 26 unique NYC-slang prescripted flirt replies (with gender-aware phrasing!)
const STREET_REPLY_DECK = [
  {
    text: "Ngl, I deadass dodged three yellow cabs just to come shoot my shot.",
    bonus: 0.12, gain: 18,
    winReply: "Haha okay, risking your life in NYC traffic definitely earns points. What's the move?",
    failReply: "Should've kept walking—I'm way too sober for sidewalk game."
  },
  {
    text: "Real talk? You're easily the baddest view in all four blocks of Midtown.",
    textForMan: "Real talk? You're easily the finest guy in all four blocks of Midtown.",
    bonus: 0.09, gain: 17,
    winReply: "Okay smooth!! Flattery might lowkey work on me... got any plans?",
    failReply: "Corny as hell. You drop that same line on everybody on 5th Ave?"
  },
  {
    text: "Was bout to grab a slice at Joe's, then you completely ruined my focus.",
    bonus: 0.11, gain: 19,
    winReply: "Whoa, beating New York pizza is highkey a huge compliment ♥ Keep talking.",
    failReply: "Go eat your pizza then—I ain't that easy to fold."
  },
  {
    text: "Tell me you're tryna get into some trouble, 'cause I'm terrible at behaving.",
    bonus: 0.06, gain: 23,
    winReply: "Ooh, chaotic AND honest? I mess with that energy ♥",
    failReply: "Sounds messy as hell. Buy me a drink before talking trouble."
  },
  {
    text: "If I parkour across two rooftops right now, do I get your number?",
    bonus: 0.10, gain: 20,
    winReply: "Hahaha don't break your neck—you already got my attention ♥",
    failReply: "Chill out, Spider-Man. Try actually having game."
  },
  {
    text: "No cap, the streetlights deadass got brighter the second you turned around.",
    bonus: 0.08, gain: 18,
    winReply: "Okay, hella corny—but kinda cute. You got me smiling ♥",
    failReply: "Oof, that line belongs on a Times Square t-shirt."
  },
  {
    text: "Quick question: are you always this distracting, or you just showing out tonight?",
    bonus: 0.12, gain: 19,
    winReply: "Only when somebody fine is actually paying attention ♥",
    failReply: "Mid effort. Gonna take way more than that to impress me."
  },
  {
    text: "Forget sightseeing—let's go make a story we're gonna regret tomorrow.",
    bonus: 0.05, gain: 24,
    winReply: "Now THAT'S the Manhattan energy I came outside for ♥",
    failReply: "Slow your roll! Put a cocktail in my hand before talking regrets."
  },
  {
    text: "You look like somebody who knows where the stiffest pours in Midtown are.",
    bonus: 0.13, gain: 17,
    winReply: "Oh facts—I definitely know my way around Velvet Tap and O'Malley's ♥",
    failReply: "Yeah I do, and I usually drink 'em without randoms."
  },
  {
    text: "Bet I can make you laugh harder than anybody else on this whole block.",
    bonus: 0.11, gain: 18,
    winReply: "Bold bet! Keep talking slick like that and you might win ♥",
    failReply: "Still waiting on the funny part, bro..."
  },
  {
    text: "Wait—did we deadass just lock eyes across the crosswalk like a movie?",
    bonus: 0.10, gain: 19,
    winReply: "Haha okay, you got main-character rizz. I'm listening ♥",
    failReply: "More like a horror movie if a cab clips us. Nice try though."
  },
  {
    text: "Just looking for somebody cool enough to dip off this loud-ass street with.",
    bonus: 0.11, gain: 20,
    winReply: "Well lucky you—you just found your favorite bad influence ♥",
    failReply: "Big talk. Prove you ain't boring first."
  }
];

const BAR_REPLY_DECK = [
  {
    text: "Ngl, these neon lights hit way different reflecting in your eyes.",
    bonus: 0.10, gain: 18,
    winReply: "Okay smooth talker—you deadass got me smiling. What's the play?",
    failReply: "Oof, way too sober for poetry. Get a drink in my hand first?"
  },
  {
    text: "Careful—one more look like that and I'm losing all my chill.",
    bonus: 0.12, gain: 20,
    winReply: "Haha don't act chill on my account... I love a little chaos ♥",
    failReply: "Cute try. Ask what I'm drinking if you actually want my attention."
  },
  {
    text: "Lowkey, everybody else in this bar just turned into background extras.",
    bonus: 0.11, gain: 21,
    winReply: "Stoppp, you're making me blush! Tell me your spot's nearby ♥",
    failReply: "Slick talk, still not sold. One more round might flip me though."
  },
  {
    text: "You, me, rooftop breeze, terrible decisions. You down or what?",
    bonus: 0.05, gain: 27,
    winReply: "Oh damn... terrible decisions are literally my specialty ♥",
    failReply: "Whoa, slow down! Buy me a drink before talking rooftops."
  },
  {
    text: "Is it the bartender's heavy pours, or you got this whole room spinning?",
    bonus: 0.12, gain: 19,
    winReply: "*giggle* Deadass a little bit of both... keep talking ♥",
    failReply: "Pretty sure it's just the well liquor. Try again!"
  },
  {
    text: "Pulled up for one quick drink, and now I'm not leaving without you.",
    bonus: 0.07, gain: 24,
    winReply: "Whoa—confident AND direct? Yeah, that rizz is working ♥",
    failReply: "Bold assumption! You haven't won me over yet."
  },
  {
    text: "Spill a secret nobody else in this packed bar knows about you.",
    bonus: 0.13, gain: 19,
    winReply: "Mmm... maybe I'll whisper it to you somewhere way quieter ♥",
    failReply: "Buy me a round first and maybe I'll spill."
  },
  {
    text: "Keep it a buck: from 1 to 10, how badly am I winning you over?",
    bonus: 0.09, gain: 20,
    winReply: "Solid 9—and climbing fast if you keep looking at me like that ♥",
    failReply: "Right now? Solid 3. Order me something strong to boost your stats."
  },
  {
    text: "If we dip outta this crowd right now, ain't nobody even gonna notice.",
    bonus: 0.08, gain: 23,
    winReply: "Now you're speaking my exact language... ♥",
    failReply: "Almost there—just need a tiny bit more liquid courage first!"
  },
  {
    text: "You got the kinda smile that starts bar brawls and ruins tomorrow's plans.",
    bonus: 0.12, gain: 22,
    winReply: "Hahaha guilty as charged! Good thing you look like you can scrap ♥",
    failReply: "Careful—I might actually swing if your next line is weaker."
  },
  {
    text: "I'm trash at small talk—wanna skip straight to the fun part?",
    bonus: 0.06, gain: 25,
    winReply: "Finally somebody who doesn't waste time! I'm down ♥",
    failReply: "Easy tiger! Impress me a little first."
  },
  {
    text: "One more laugh like that and I'm deadass stealing you for the night.",
    bonus: 0.14, gain: 21,
    winReply: "Consider me officially stolen ♥",
    failReply: "Haha keep trying—you're slowly growing on me!"
  },
  {
    text: "This bar's fire, but the company right in front of me is undefeated.",
    bonus: 0.11, gain: 18,
    winReply: "Aww, look at you turning on that Midtown rizz ♥",
    failReply: "Flattery's free—cocktails ain't. Hint hint!"
  },
  {
    text: "Give me two minutes and I'll make this the craziest night you had all year.",
    bonus: 0.07, gain: 26,
    winReply: "Ohhh bold promise... I'm definitely holding you to that ♥",
    failReply: "Talk's cheap, slick. Show me some effort!"
  }
];

const NOT_INTO_YOU_WARNINGS = {
  woman_to_man: [
    "Did I fucking stutter, boy?! Get outta my face before I drop your ass!",
    "Eat shit, fucker—keep talking and I'm launching you out the door!",
    "Fuck off, dusty creep! Push it one more time and catch these hands!",
    "Are you deaf or just slow?! Get the fuck away from me, bro!"
  ],
  man_to_woman: [
    "Did I fucking stutter?! Get the fuck outta my face!",
    "Eat shit, fucker—say one more word and see what happens!",
    "Fuck off already! Push it one more time and we're throwing hands!",
    "Piss off, asshole! You're deadass asking to get launched!"
  ]
};

const NOT_INTO_YOU_SNAP = {
  woman_to_man: [
    "EAT SHIT, FUCKER!! YOU ASKED FOR THIS SMOKE!!",
    "I TOLD YOUR DUSTY ASS TO FUCK OFF!! CATCH THESE HANDS!!",
    "ALRIGHT CLOWN—TIME TO FLY ACROSS 5TH AVENUE!!"
  ],
  man_to_woman: [
    "EAT SHIT, FUCKER!! YOU ASKED FOR IT!!",
    "I TOLD YOU TO FUCK OFF!! CATCH THESE HANDS!!",
    "ALRIGHT—TIME TO FLY ACROSS MANHATTAN!!"
  ]
};

// Polite & Insulting Rejection Pools (always available in every flirting dialog!)
const REJECT_NICE_PLAYER = {
  man_to_woman: [
    "You seem super cool, honestly just flying solo tonight. Have a good one!",
    "Appreciate the love, fr—just not feeling it tonight. Take care!",
    "Flattering as hell, honestly, just not my vibe tonight. Stay safe out here.",
    "No hard feelings at all—just doing my own thing tonight. Catch you around!"
  ],
  woman_to_man: [
    "You seem sweet, honestly just flying solo tonight. Have a good one!",
    "Appreciate you shooting your shot, fr—just not my vibe tonight. Take care!",
    "No hard feelings—just not feeling it tonight. Stay safe out here!",
    "Flattering as hell, honestly, just doing my own thing tonight. Catch you around!"
  ]
};

const REJECT_NICE_NPC_REPLY = {
  not_into_you: [
    "Pfft, bold of you to turn ME down—good, keep walking.",
    "Whatever, saves me the headache. Later."
  ],
  default: [
    "Respect the honesty! No sweat—have a wild night in Midtown.",
    "Fair enough, appreciate you keeping it real. Catch ya around!",
    "All good! Plenty of people out on 5th Ave—stay safe out here.",
    "Haha fair play—respect for being straight up. Take it easy!"
  ]
};

// Keyed by `${player.gender}_to_${npc.gender}` (what the PLAYER says to roast the NPC!)
const REJECT_INSULT_PLAYER = {
  man_to_woman: [
    "Nah, hard pass—looking like a clearance rack with that fake-ass energy.",
    "Fuck outta here—ain't enough liquor at O'Malley's to make that happen.",
    "Deadass no thanks—your whole vibe is screaming 3 AM Craigslist.",
    "Beat it—I wouldn't hit that with a borrowed ten-foot pole.",
    "Pass—you got way too much attitude for somebody looking that busted."
  ],
  woman_to_man: [
    "Boy bye—get your dusty broke ass away from me before I gag.",
    "Fuck outta here, clown—you deadass thought you had a shot with that weak game?!",
    "Hard pass, bro—looking like a Midtown subway rat in hand-me-downs.",
    "Deadass wouldn't touch your goofy ass even ten shots deep.",
    "Beat it, dipshit—ain't nobody trying to downgrade tonight."
  ]
};

// Keyed by `${npc.gender}_to_${player.gender}` (how the NPC reacts to getting roasted!)
const REJECT_INSULT_NPC_SNAP = {
  woman_to_man: [
    "OH FUCK YOU, DUSTY ASS BITCH!! CATCH THESE HANDS RIGHT NOW!!",
    "WHO THE FUCK YOU TALKING TO, CLOWN?! EAT SHIT AND FLY DOWN 5TH AVE!!",
    "SAY THAT AGAIN TO MY FACE, FUCKER!! IT'S ON NOW!!"
  ],
  man_to_woman: [
    "OH FUCK YOU TOO!! TALKING CRAZY LIKE THAT—CATCH THESE HANDS!!",
    "EAT SHIT, ASSHOLE!! NOBODY TALKS TO ME LIKE THAT IN MIDTOWN!!",
    "ALRIGHT, FUCK IT—YOU'RE ABOUT TO FLY ACROSS 42ND STREET!!"
  ]
};

const REJECT_INSULT_NPC_STORM_OFF = {
  woman_to_man: [
    "Fuck you too, broke-ass loser!! Go die mad about it!",
    "Eat shit, fucker—you're way too ugly to be acting picky!"
  ],
  man_to_woman: [
    "Fuck you too!! Go choke on a street hot dog, asshole!",
    "Eat shit—you're doing me a massive favor, trust me!"
  ]
};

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

// Gender-specific Street Heckler Confrontations (woman-to-woman, man-to-man, woman-to-man, man-to-woman!)
const HECKLER_OPENERS = {
  woman_to_woman: [
    "Fuck you, fat bitch—watch where you're walking with that busted fake hair!!",
    "Yo, who the fuck you mean-muggin', sis?! Bout to snatch that cheap wig into traffic!",
    "Move your messy ass, bitch—looking like a clearance rack out here!!",
    "The fuck you staring at, girl?! Keep that side-eye moving before I drag you down 5th Ave!"
  ],
  man_to_man: [
    "Yo, watch where the fuck you're walking, bro—you deadass want smoke right now?!",
    "The fuck you mean-muggin' me for, son?! Square the fuck up!!",
    "Move your goofy ass, fucker—acting tough in them beat-up ass kicks!",
    "Nah, you just bumped my shoulder, dipshit—catch this fade right here!!"
  ],
  woman_to_man: [
    "Yo, get your dusty ass out my way, bro—before I drop you on this crosswalk!!",
    "What the fuck you staring at, clown?! Keep your broke ass moving!",
    "Deadass step back, fucker—you ain't built for this smoke!!",
    "Move it, creep! Talking crazy with a haircut like a Midtown pothole!"
  ],
  man_to_woman: [
    "Yo, watch where the fuck you're walking—this ain't a runway, move it!!",
    "The fuck you bumping into me for?! Step off before I lose my cool!",
    "Move your loud ass, bitch—quit blocking the whole goddamn sidewalk!!",
    "What the fuck you looking at?! Mind your own damn business!"
  ]
};

const HECKLER_DEESCALATE_WIN = {
  woman_to_woman: [
    "Yeah, that's what I thought, sis. Keep it cute and keep it moving.",
    "Mmmhm, smart choice. Fix that attitude before somebody checks you."
  ],
  man_to_man: [
    "Yeah, that's what I thought, bro. Watch yourself next time.",
    "Aight, aight—keep stepping before I change my mind, son."
  ],
  default: [
    "Yeah, that's what I thought. Keep walking before I change my mind.",
    "Alright, alright—watch yourself on this block next time."
  ]
};

const HECKLER_HUMOR_WIN = [
  "Heh... aight, fair enough—them yellow cabs deadass wildin' tonight. Catch ya later.",
  "Haha okay smartass, you got it. Stay safe out here."
];

const HECKLER_FAIL_SNAP = {
  woman_to_woman: [
    "TOO LATE FOR 'MY BAD', BITCH!! ABOUT TO SNATCH YOUR WHOLE SOUL!!",
    "OH WE GOT A COMEDIAN?! EAT SHIT, FAKE-ASS BITCH!!",
    "NAH FUCK THAT—CATCH THESE HANDS RIGHT NOW!!"
  ],
  man_to_man: [
    "TOO LATE FOR 'MY BAD', BRO!! CATCH THIS FADE!!",
    "OH YOU TRYNA BE FUNNY, SON?! EAT SHIT, FUCKER!!",
    "DEADASS DON'T GIVE A FUCK—TIME TO FLY DOWN 5TH AVE!!"
  ],
  default: [
    "TOO LATE FOR 'MY BAD', FUCKER!! CATCH THESE HANDS!!",
    "OH WE GOT A COMEDIAN?! EAT SHIT, ASSHOLE!!",
    "I DON'T GIVE A FUCK—YOU'RE ABOUT TO FLY DOWN 5TH AVENUE!!"
  ]
};

const APPROACH_FLIRT_AT_MAN = [
  "Hold up, papi—you deadass too fine to walk past me without saying hi ♥",
  "Okay ngl, my girls dared me to come shoot my shot with the finest guy in Midtown ♥",
  "Wait a sec, handsome! Tell me you're free tonight—had to come hit on you ♥",
  "Whoa, stop playing—you got way too much swag to be walking around solo ♥"
];

const APPROACH_FLIRT_AT_WOMAN = [
  "Yo hold up, ma—you deadass the baddest woman on all four blocks ♥",
  "Ayy shorty, don't curve me—had to shoot my shot before I regretted it all week ♥",
  "Damn gorgeous, you got the whole block staring—let me buy you a drink ♥",
  "Real talk, you're stupid fine—tell me you ain't busy tonight ♥"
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
    const hitPenalty = npc.wasHitByPlayer ? 0.38 : 0;
    const raw = 0.15 + chemFactor * 0.55 + drunkBoost + moveBonus - hitPenalty;
    return Math.max(0.03, Math.min(0.97, raw));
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

  _pairKey(npc) {
    const pGender = this.cb.getPlayer().gender || "man";
    return `${npc.gender}_to_${pGender}`;
  }

  _pickPairPool(obj, npc) {
    if (Array.isArray(obj)) return obj;
    const key = this._pairKey(npc);
    return obj[key] || obj.default || obj.woman_to_man || obj.man_to_woman || Object.values(obj)[0];
  }

  _pickFreshOpener(inBar, tier, npc) {
    const rawPool = (inBar ? BAR_OPENERS : STREET_OPENERS)[tier] || BAR_OPENERS.curious;
    const pool = this._pickPairPool(rawPool, npc);
    const filtered = pool.filter((l) => l !== this._lastOpener);
    const chosen = (filtered.length ? filtered : pool)[Math.floor(Math.random() * (filtered.length ? filtered.length : pool.length))];
    this._lastOpener = chosen;
    return chosen;
  }

  open(npc, customSpeech = null) {
    // If this NPC led you to the store and you're both inside, jump straight into "Can I have it?"!
    const pl = this.cb.getPlayer();
    if (!customSpeech && npc.mood === "leading_to_store" && npc.targetGift && pl.location?.building?.storeTheme === npc.targetGift.storeTheme) {
      this.openStoreRequest(npc, npc.targetGift);
      return;
    }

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
    const player = this.cb.getPlayer();
    const inBed = npc.action === "in_bed";
    const inApt = player.location?.floor === "apartment";
    if (!line) {
      if (inBed) {
        const bedLines = [
          "Whoa... still catching my breath here ♥ You already looking at me like that again?!",
          "Mmm, best round in Manhattan... give me two seconds or you already wanna go again? ♥",
          "Don't smile at me like that—I barely caught my breath ♥"
        ];
        line = bedLines[Math.floor(Math.random() * bedLines.length)];
      } else if (npc.mood === "apt_date") {
        line = inApt
          ? "We're already upstairs in the apartment ♥ Ready to hop in bed?"
          : "I'm all yours ♥ Lead me up the stairs into any 2F Apartment!";
      } else if (npc.mood === "waiting_threesome") {
        line = "I'm waiting right here ♥♥ Go court someone else who's down for a threesome and bring them back to me!";
      } else if (npc.mood === "threesome_recruit") {
        const waiter = this.cb.getThreesomeWaiter?.();
        line = `I'm totally down for a threesome! Lead me back to ${waiter ? waiter.name : "your friend"} ♥♥`;
      } else if (npc.mood === "leading_to_store" && npc.targetGift) {
        line = `Follow me!! We're heading to ${npc.targetGift.storeName} so I can show you that ${npc.targetGift.icon} ${npc.targetGift.name} 🛍️♥`;
      } else if (npc.mood === "bar_date" && inBar) {
        line = npc.askedDrinkPref
          ? `We're here! Order me a ${getDrinkName(inBar.barId, npc.favDrinks[inBar.barId])} from the bartender ♥`
          : "Love this spot! Ask me what I'm drinking, or go grab us a round from the bartender!";
      } else if (npc.mood === "bar_date" && !inBar) {
        line = "Lead the way to The Velvet Tap or O'Malley's Dive—I'm right behind you!";
      } else if (npc.mood === "hostile") {
        line = "Seriously? After picking a fight with me?! You better have a good excuse.";
      } else {
        line = this._pickFreshOpener(!!inBar, prof.tier, npc);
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

  // Auto-triggered Street Heckler Confrontation Popup (gender-specific NYC slang!)
  openConfrontation(npc) {
    clearTimeout(this.advanceTimer);
    this.pendingAdvance = null;
    this.activeNpc = npc;
    this.confrontationMode = true;
    this.npcExpr = "angry";
    this.playerExpr = "cool";

    const pool = this._pickPairPool(HECKLER_OPENERS, npc);
    const opener = pool[Math.floor(Math.random() * pool.length)];
    this.sfx.playChime(false);
    this._renderState("npc", opener, false);
    this._renderConfrontationChoices(npc);
    this.dom.courtingModal.classList.remove("hidden");
  }

  _renderConfrontationChoices(npc) {
    const player = this.cb.getPlayer();
    const pair = this._pairKey(npc);
    const isW2W = pair === "woman_to_woman";
    const isM2M = pair === "man_to_man";

    const calmLine = isW2W
      ? "Chill sis, I wasn't even looking at you—my bad, I'm passing through."
      : isM2M
        ? "Yo chill bro, my bad—I ain't tryna start nothing, just passing through."
        : "Relax, my bad—just passing through, no smoke.";

    const jokeLine = isW2W
      ? "Girl relax—save all that heat for these crazy yellow cabs!"
      : "Easy tough guy—save all that rage for these Midtown yellow cabs!";

    const fightLine = isW2W
      ? "Fuck you too, fake-ass bitch—let's scrap right now!!"
      : isM2M
        ? "Eat shit, fucker—deadass square up right now!!"
        : "Eat shit, fucker—let's throw hands right now!!";

    const winCalmPool = this._pickPairPool(HECKLER_DEESCALATE_WIN, npc);
    const snapPool = this._pickPairPool(HECKLER_FAIL_SNAP, npc);

    const choices = [
      {
        label: `🕊️ "${calmLine}" (Try to avoid fight)`,
        cls: "",
        onClick: () => {
          this._speakThenAdvance(calmLine, () => {
            const calmOdds = Math.max(0.45, 0.72 - player.drunk * 0.2);
            if (Math.random() <= calmOdds) {
              this.npcExpr = "cool";
              this.playerExpr = "cool";
              this.sfx.playChime(true);
              const line = winCalmPool[Math.floor(Math.random() * winCalmPool.length)];
              this._renderState("npc", line, false);
              this._showSingleCloseButton("1. Walk away peacefully →");
            } else {
              this._triggerConfrontationBrawl(npc, snapPool[0]);
            }
          });
        }
      },
      {
        label: `😂 "${jokeLine}" (Defuse with humor)`,
        cls: "flirt",
        onClick: () => {
          this._speakThenAdvance(jokeLine, () => {
            if (Math.random() <= 0.75) {
              this.npcExpr = "blush";
              this.playerExpr = "blush";
              this.sfx.playChime(true);
              const line = HECKLER_HUMOR_WIN[Math.floor(Math.random() * HECKLER_HUMOR_WIN.length)];
              this._renderState("npc", line, false);
              this._showSingleCloseButton("1. Laugh it off & walk away →");
            } else {
              this._triggerConfrontationBrawl(npc, snapPool[1 % snapPool.length]);
            }
          });
        }
      },
      {
        label: `🥊 "${fightLine}" (Start Brawl!)`,
        cls: "fight",
        onClick: () => {
          this._speakThenAdvance(fightLine, () => {
            this._triggerConfrontationBrawl(npc, snapPool[2 % snapPool.length]);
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

    // Non-alcoholic sober-up drinks (Club Soda / Diner Coffee) actually reduce their buzz!
    if (drink.buzz < 0) {
      npc.drunk = Math.max(0, npc.drunk + drink.buzz);
      npc.vibe = Math.min(100, npc.vibe + 8);
      this.npcExpr = "cool";
      this.playerExpr = "cool";
      this.open(npc, `Ooh, smart move—that ${drink.name} definitely saved me from spinning out! Feeling much sharper now.`);
      return;
    }

    npc.drinksBought = (npc.drinksBought || 0) + 1;
    const limit = npc.drinkLimit || (npc.drinkLimit = 3 + Math.floor(Math.random() * 3)); // 3 to 5 drinks before passing out!
    const buzzGain = Math.max(0.14, Math.min(0.26, drink.buzz * 0.68));

    // TOO MANY DRINKS (3-5 drinks!) -> PARTNER PASSES OUT COLD ON THE BAR FLOOR UNTIL TOMORROW!!
    if (npc.drinksBought >= limit) {
      npc.drunk = 1.0;
      this.close(true);
      if (this.cb.onNpcPassOut) {
        this.cb.onNpcPassOut(npc, drink);
      }
      return;
    }

    npc.drunk = Math.min(0.92, npc.drunk + buzzGain);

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

    let speech;
    if (npc.drinksBought >= limit - 1) {
      speech = `Whoa... *hic* that ${drink.name} hit HARD—the whole bar is spinning! One more drink and I'm passing out on this floor... ♥`;
    } else if (isFavorite) {
      speech = `WAIT—you actually remembered I love a ${drink.name}?! *sip* Okay, I'm seriously impressed... ♥`;
    } else {
      speech = `Mmm, cheers! That ${drink.name} hits just right... *hic* So where were we? ♥`;
    }

    this.open(npc, speech);
  }

  // Show YOUR spoken reply (all options disappear!), then smoothly advance to the NPC's reaction & next beat!
  _speakThenAdvance(playerLine, onNext, playerExpression = "blush") {
    clearTimeout(this.advanceTimer);
    this.playerExpr = playerExpression;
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

    const locTag = npc.action === "in_bed"
      ? "2F Apartment (In Bed)"
      : player.location?.floor === "apartment"
        ? "2F Apartment"
        : inBar ? inBar.name : "Street";
    const supTag = (npc.isSuperficial && !npc.giftReceived && !this.confrontationMode) ? " · 🛍️ High-Maintenance" : "";
    this.dom.courtNpcSub.textContent = this.confrontationMode
      ? `${locTag} · NYC Hothead · Picking a Fight!`
      : `${locTag} · ${drunkState} · ${moodLabel}${supTag}`;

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

    // EVOLVE BEYOND A FLING! After 3+ hookups together, offer to start a real relationship (Phase 1)!
    const canEvolveToDating = (npc.hookupCount || 0) >= 3 && npc.relStage === "casual" && !this.cb.hasActiveRelationship?.();
    if (canEvolveToDating) {
      const evolveLine = `We've been to bed ${npc.hookupCount} times... wanna stop calling this a fling and actually date for real? ♥`;
      choices.push({
        label: `💕 "${evolveLine}" (Take Relationship to Next Level!)`,
        cls: "hookup",
        onClick: () => {
          this._speakThenAdvance(evolveLine, () => {
            this.npcExpr = "smitten";
            this.playerExpr = "blush";
            this.sfx.playChime(true);
            this._renderState(
              "npc",
              "WAIT—for real?! I've been catching feelings since night two!! Yes, let's make it official and actually date ♥",
              false
            );
            this.dom.courtChoices.innerHTML = "";
            const startBtn = document.createElement("button");
            startBtn.className = "dlg-choice-btn hookup";
            startBtn.textContent = "1. 💕 Make It Official! (Start Phase 1: Dating) →";
            startBtn.addEventListener("click", () => {
              const partner = npc;
              this.close();
              this.cb.onStartPhase1?.(partner);
            });
            this.dom.courtChoices.appendChild(startBtn);
          });
        }
      });
    }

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
        // CASE B: Already in bed (post-coitus) vs already upstairs in 2F apt vs street/bar invite!
        const playerNow = this.cb.getPlayer();
        const inBedNow = npc.action === "in_bed";
        const inAptNow = playerNow.location?.floor === "apartment";

        const aptLines = inBedNow
          ? [
            "Wanna go another round? ♥",
            "Caught your breath yet? Let's go round two! ♥"
          ]
          : inAptNow
            ? [
              "We're already upstairs—come get in bed with me ♥",
              "Bed's right here—ready for a good time? ♥"
            ]
            : prof.tier === "fireworks"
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
              if (npc.wantsThreesome && !inBedNow) {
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
              } else if (inBedNow || inAptNow) {
                // Already upstairs / already in bed -> jump straight into another round!
                this.npcExpr = "smitten";
                this.sfx.playChime(true);
                this._renderState("npc", inBedNow ? "Ooh, you're insatiable ♥ Come back here!" : "Thought you'd never ask ♥ Get over here!", false);
                this.dom.courtChoices.innerHTML = "";
                const roundBtn = document.createElement("button");
                roundBtn.className = "dlg-choice-btn hookup";
                roundBtn.textContent = inBedNow ? "1. 🛏️ Go Another Round! ♥ →" : "1. 🛏️ Hop Into Bed! ♥ →";
                roundBtn.addEventListener("click", () => {
                  const target = npc;
                  this.close(true);
                  this.cb.onStartImmediateBedRound?.(target);
                });
                this.dom.courtChoices.appendChild(roundBtn);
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

    // NPC-LED STORE SHOPPING & GIFT FLIRT OPTIONS!
    const ownedGifts = this.cb.getPlayer().gifts || [];
    const desiredGift = npc.desiredGiftId ? ALL_GIFTS_BY_ID[npc.desiredGiftId] : null;
    if (prof.tier !== "not_into_you" && !npc.giftReceived) {
      if (desiredGift && ownedGifts.includes(desiredGift.id)) {
        // Player already has the EXACT gender-specific gift in their bag (e.g. just bought it at the store counter)!
        choices.push({
          label: `🎁 "Got you that ${desiredGift.icon} ${desiredGift.name} from ${desiredGift.storeName}!" (Give Gift ♥)`,
          cls: "hookup",
          onClick: () => {
            this.cb.onEndShoppingLead?.(npc);
            this._giveStoreGift(npc, desiredGift, true);
          }
        });
      } else if (npc.mood === "leading_to_store" && npc.targetGift) {
        choices.push({
          label: `🛍️ "Keep leading the way to ${npc.targetGift.storeName}!"`,
          cls: "hookup",
          onClick: () => {
            this.close();
            this.cb.onToast?.(`🛍️ Follow ${npc.name} to ${npc.targetGift.storeName}!`);
          }
        });
        choices.push({
          label: `👋 "Actually, let's skip shopping and keep talking here."`,
          cls: "",
          onClick: () => {
            this.cb.onEndShoppingLead?.(npc);
            this._renderState("npc", "Alright, fine—we can skip the store for now. Keep talking though ♥", true);
          }
        });
      } else if (npc.isSuperficial && desiredGift && !readyForApt) {
        // Superficial NPC offers to LEAD you to the store to look at the gender-specific item they want!
        const askGiftLine = npc.askedForGift
          ? `Take me over to ${desiredGift.storeName}—show me that ${desiredGift.name} you want!`
          : "What's catching your eye in Midtown? Take me to a store and show me!";
        choices.push({
          label: `🛍️ "${askGiftLine}"`,
          cls: "flirt",
          onClick: () => {
            this._speakThenAdvance(askGiftLine, () => {
              if (this.cb.onPlayerFlirtedWhileMarried?.(npc)) {
                this.close();
                return;
              }
              npc.askedForGift = true;
              this.npcExpr = "blush";
              this.sfx.playChime(true);
              const invite = npc.gender === "woman"
                ? `Ooh, finally someone with taste! Come walk with me to ${desiredGift.storeName}—I've been DYING for that ${desiredGift.icon} ${desiredGift.name} ♥`
                : `Ayy, now you're talking! Walk with me over to ${desiredGift.storeName}—I've had my eye on that ${desiredGift.icon} ${desiredGift.name} all week ♥`;
              this._renderState("npc", invite, false);
              this.dom.courtChoices.innerHTML = "";

              const leadBtn = document.createElement("button");
              leadBtn.className = "dlg-choice-btn hookup";
              leadBtn.textContent = `1. 🛍️ "Lead the way to ${desiredGift.storeName}!" (Follow ${npc.name})`;
              leadBtn.addEventListener("click", () => {
                this.cb.onStartShoppingLead?.(npc, desiredGift);
                this.close();
              });
              this.dom.courtChoices.appendChild(leadBtn);

              const laterBtn = document.createElement("button");
              laterBtn.className = "dlg-choice-btn";
              laterBtn.textContent = `2. 👋 "Maybe later—let's keep talking here."`;
              laterBtn.addEventListener("click", () => {
                this._renderState("npc", "Haha alright, smooth talker—impress me with words then!", true);
              });
              this.dom.courtChoices.appendChild(laterBtn);
            });
          }
        });
      } else if (ownedGifts.length > 0) {
        // Player has a store gift in their bag matching this NPC's gender (or any gift)!
        const matchGenderGift = ownedGifts.map((id) => ALL_GIFTS_BY_ID[id]).find((g) => g && g.targetGender === npc.gender);
        const giftObj = matchGenderGift || ALL_GIFTS_BY_ID[ownedGifts[0]];
        if (giftObj) {
          choices.push({
            label: `🎁 "Surprise—brought you a ${giftObj.icon} ${giftObj.name}!" (+Chemistry & Vibe)`,
            cls: "hookup",
            onClick: () => this._giveStoreGift(npc, giftObj, npc.isSuperficial && npc.desiredGiftId === giftObj.id)
          });
        }
      }
    }

    // Add varied multi-location Drink / Bar action BEFORE filling remaining flirt slots so it's never cut!
    let drinkAction = null;
    if (!inBar && !readyForApt && npc.mood !== "bar_date" && npc.mood !== "apt_date") {
      const barInvites = [
        "Let me buy you a drink at a bar nearby?",
        "First round's on me—walk with me to a bar?",
        "Come grab a cocktail with me at The Velvet Tap or O'Malley's?"
      ];
      const inv = barInvites[Math.floor(Math.random() * barInvites.length)];
      drinkAction = {
        label: `🍸 "${inv}"`,
        cls: "flirt",
        onClick: () => this._chooseInviteToBar(inv)
      };
    } else if (inBar && !npc.askedDrinkPref && !readyForApt) {
      const askLines = [
        "What are you drinking? Let me grab it from the bartender.",
        "What's your poison tonight? Next round's on me.",
        "Tell me your favorite drink here and I'll go order it."
      ];
      const ask = askLines[Math.floor(Math.random() * askLines.length)];
      drinkAction = {
        label: `🍸 "${ask}"`,
        cls: "flirt",
        onClick: () => this._chooseAskFavoriteDrink(inBar, ask)
      };
    } else if (inBar && (npc.drinksBought > 0 || npc.askedDrinkPref)) {
      const anotherLabel = npc.drinksBought > 0
        ? `🍸 "Let me buy you another drink!" (Order from Bartender)`
        : `🍸 Order Their Drink at the Bartender →`;
      drinkAction = {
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
      };
    }

    // Draw 1 or 2 BRAND-NEW never-just-seen flirt replies so we always have 2 crisp positive/contextual choices!
    const slotsTaken = choices.length + (drinkAction ? 1 : 0);
    const replyCount = Math.max(1, 2 - slotsTaken);
    const freshReplies = this._drawFreshReplies(!!inBar, replyCount);
    freshReplies.forEach((rep) => {
      const spoken = (npc.gender === "man" && rep.textForMan) ? rep.textForMan : rep.text;
      choices.push({
        label: `"${spoken}"`,
        cls: "flirt",
        onClick: () => this._chooseFlirtReply({ ...rep, text: spoken })
      });
    });
    if (drinkAction) choices.push(drinkAction);

    // Always append Reject Nicely & Reject+Insult so EVERY flirting screen lets you turn them down or roast them!
    const positiveChoices = choices.slice(0, 3);
    const player = this.cb.getPlayer();
    const playerToNpcKey = `${player.gender}_to_${npc.gender}`;

    const nicePool = REJECT_NICE_PLAYER[playerToNpcKey] || REJECT_NICE_PLAYER.man_to_woman;
    const niceLine = nicePool[Math.floor(Math.random() * nicePool.length)];
    const insultPool = REJECT_INSULT_PLAYER[playerToNpcKey] || REJECT_INSULT_PLAYER.man_to_woman;
    const insultLine = insultPool[Math.floor(Math.random() * insultPool.length)];

    const finalChoices = [
      ...positiveChoices,
      {
        label: `👋 "${niceLine}" (Reject nicely)`,
        cls: "reject-nice",
        onClick: () => this._chooseRejectNicely(niceLine)
      },
      {
        label: `🖕 "${insultLine}" (Reject & insult!)`,
        cls: "fight",
        onClick: () => this._chooseRejectInsult(insultLine)
      }
    ];

    this.dom.courtChoices.innerHTML = "";
    finalChoices.forEach((c, idx) => {
      const btn = document.createElement("button");
      btn.className = `dlg-choice-btn ${c.cls}`;
      btn.textContent = `${idx + 1}. ${c.label}`;
      btn.addEventListener("click", c.onClick);
      this.dom.courtChoices.appendChild(btn);
    });
  }

  _chooseRejectNicely(spokenLine) {
    const npc = this.activeNpc;
    if (!npc) return;
    const prof = getSpectrumProfile(npc.chemistry);

    this._speakThenAdvance(spokenLine, () => {
      npc.mood = "chill";
      npc.vibe = Math.max(10, npc.vibe - 15);
      this.cb.onRejectNpc?.(npc);

      const pool = prof.tier === "not_into_you" ? REJECT_NICE_NPC_REPLY.not_into_you : REJECT_NICE_NPC_REPLY.default;
      const reply = pool[Math.floor(Math.random() * pool.length)];
      this.npcExpr = prof.tier === "not_into_you" ? "unimpressed" : "cool";
      this.playerExpr = "cool";
      this.sfx.playChime(true);
      npc.barkText = reply;
      npc.barkType = "normal";
      npc.barkTimer = 4.0;
      this._renderState("npc", reply, false);
      this._showSingleCloseButton("1. Part ways peacefully →");
    }, "cool");
  }

  _chooseRejectInsult(spokenLine) {
    const npc = this.activeNpc;
    if (!npc) return;
    const prof = getSpectrumProfile(npc.chemistry);

    this._speakThenAdvance(spokenLine, () => {
      npc.vibe = 0;
      this.cb.onRejectNpc?.(npc);

      // High chance they snap & try to fight you (always if hostile/not-into-you/buzzed!), otherwise curse you out & storm off!
      const snapChance = (prof.tier === "not_into_you" || npc.drunk >= 0.45) ? 1.0 : 0.7;
      if (Math.random() <= snapChance) {
        const snapPool = this._pickPairPool(REJECT_INSULT_NPC_SNAP, npc);
        const snapLine = snapPool[Math.floor(Math.random() * snapPool.length)];
        this.npcExpr = "angry";
        this.playerExpr = "angry";
        this.sfx.playChime(false);
        this._renderState("npc", snapLine, false);
        this.dom.courtChoices.innerHTML = `<div class="court-continue-hint" style="color:#ff4c65;font-weight:900;">🥊 ${npc.name.toUpperCase()} SNAPPED — INCOMING PUNCH!!</div>`;

        const launchAttack = () => {
          npc.mood = "hostile";
          npc.vibe = 0;
          npc.attackCooldown = 1.25; // clean 1+ second grace window for player to react & fight!
          npc.barkText = snapLine;
          npc.barkType = "angry";
          npc.barkTimer = 3.8;
          this.close();
          this.cb.onStartFight(npc);
        };
        this.pendingAdvance = launchAttack;
        this.advanceTimer = setTimeout(() => this._flushPendingAdvance(), 950);
      } else {
        const stormPool = this._pickPairPool(REJECT_INSULT_NPC_STORM_OFF, npc);
        const stormLine = stormPool[Math.floor(Math.random() * stormPool.length)];
        npc.mood = "chill";
        this.npcExpr = "angry";
        this.playerExpr = "unimpressed";
        this.sfx.playChime(false);
        npc.barkText = stormLine;
        npc.barkType = "angry";
        npc.barkTimer = 4.5;
        this._renderState("npc", stormLine, false);
        this._showSingleCloseButton("1. Walk away →");
      }
    }, "angry");
  }

  // Auto-triggered when the NPC finishes leading you into the store & shows you the item they want!
  openStoreRequest(npc, gift) {
    clearTimeout(this.advanceTimer);
    this.pendingAdvance = null;
    this.activeNpc = npc;
    this.confrontationMode = false;
    this.npcExpr = "blush";
    this.playerExpr = "cool";

    const ownedGifts = this.cb.getPlayer().gifts || [];
    const alreadyInBag = ownedGifts.includes(gift.id);
    const canAfford = this.cb.canAffordStorePurchase ? this.cb.canAffordStorePurchase() : true;
    const askLine = npc.gender === "woman"
      ? `OMG look at this ${gift.icon} ${gift.name} (${gift.price})!! I'm literally OBSESSED... pleeease, can I have it? 🥺♥`
      : `Yooo look at this ${gift.icon} ${gift.name} (${gift.price})—so clean!! Come on, can I have it? 🙏♥`;

    this.sfx.playChime(true);
    this._renderState("npc", askLine, false);
    this.dom.courtChoices.innerHTML = "";

    if (alreadyInBag) {
      const giveBtn = document.createElement("button");
      giveBtn.className = "dlg-choice-btn hookup";
      giveBtn.textContent = `1. 🎁 "Already grabbed it at the counter—here's your ${gift.icon} ${gift.name}!" (Give Gift ♥)`;
      giveBtn.addEventListener("click", () => this._buyGiftForNpcInStore(npc, gift, true));
      this.dom.courtChoices.appendChild(giveBtn);

      const keepBtn = document.createElement("button");
      keepBtn.className = "dlg-choice-btn fight";
      keepBtn.textContent = `2. 👋 "Actually, I bought this one for myself—sorry!"`;
      keepBtn.addEventListener("click", () => this._handleCantAffordGift(npc, gift, true));
      this.dom.courtChoices.appendChild(keepBtn);
    } else if (canAfford) {
      const buyBtn = document.createElement("button");
      buyBtn.className = "dlg-choice-btn hookup";
      buyBtn.textContent = `1. 💳 "Of course—it's yours!" (Buy ${gift.icon} ${gift.name} · ${gift.price})`;
      buyBtn.addEventListener("click", () => this._buyGiftForNpcInStore(npc, gift, false));
      this.dom.courtChoices.appendChild(buyBtn);

      const brokeBtn = document.createElement("button");
      brokeBtn.className = "dlg-choice-btn";
      brokeBtn.textContent = `2. 💸 "Whoa, ${gift.price}?! Sorry—I can't afford it..."`;
      brokeBtn.addEventListener("click", () => this._handleCantAffordGift(npc, gift, false));
      this.dom.courtChoices.appendChild(brokeBtn);

      const noBtn = document.createElement("button");
      noBtn.className = "dlg-choice-btn fight";
      noBtn.textContent = `3. 👋 "Nah, I'm not buying you that."`;
      noBtn.addEventListener("click", () => this._handleCantAffordGift(npc, gift, true));
      this.dom.courtChoices.appendChild(noBtn);
    } else {
      const note = document.createElement("div");
      note.className = "court-continue-hint";
      note.style.color = "#ffae42";
      note.style.fontWeight = "800";
      note.style.marginBottom = "8px";
      note.textContent = "💸 DAILY STORE LIMIT REACHED (1 store item per day — resets tomorrow!)";
      this.dom.courtChoices.appendChild(note);

      const cantBtn1 = document.createElement("button");
      cantBtn1.className = "dlg-choice-btn";
      cantBtn1.textContent = `1. 💸 "Ugh... I already bought something today—I can't afford it!"`;
      cantBtn1.addEventListener("click", () => this._handleCantAffordGift(npc, gift, false));
      this.dom.courtChoices.appendChild(cantBtn1);

      const cantBtn2 = document.createElement("button");
      cantBtn2.className = "dlg-choice-btn";
      cantBtn2.textContent = `2. 😬 "My card's tapped out till tomorrow—sorry, can't afford it!"`;
      cantBtn2.addEventListener("click", () => this._handleCantAffordGift(npc, gift, false));
      this.dom.courtChoices.appendChild(cantBtn2);
    }

    this.dom.courtingModal.classList.remove("hidden");
  }

  _buyGiftForNpcInStore(npc, gift, fromBag = false) {
    const spoken = fromBag
      ? `Already picked up this ${gift.name} at the counter for you—here you go! 🎁♥`
      : `Say less—${gift.name} is yours! Ring it up! 💳♥`;
    this._speakThenAdvance(spoken, () => {
      if (this.cb.onPlayerFlirtedWhileMarried?.(npc)) {
        this.cb.onEndShoppingLead?.(npc);
        this.close();
        return;
      }
      if (fromBag) {
        this.cb.onConsumeGift?.(gift.id);
      } else {
        this.cb.onSpendDailyStorePurchase?.(gift);
      }
      this.cb.onEndShoppingLead?.(npc);
      npc.giftReceived = true;
      const chemGain = 30;
      const vibeGain = 44;
      npc.chemistry = Math.min(98, npc.chemistry + chemGain);
      npc.vibe = Math.min(100, npc.vibe + vibeGain);
      this.npcExpr = "smitten";
      this.playerExpr = "blush";
      this.sfx.playSparkleWin();
      const reply = npc.gender === "woman"
        ? `OMG STOP EVERYTHING!! You actually bought me the ${gift.icon} ${gift.name}?! Okay, NOW you're speaking my love language!! ♥♥`
        : `NO WAY!! You actually copped me the ${gift.icon} ${gift.name}?! Alright, you're officially built different!! ♥♥`;
      this._renderState("npc", reply, true);
      this.cb.onToast?.(`🎁 Gave ${gift.icon} ${gift.name} to ${npc.name}! (+${chemGain}% Chemistry, +${vibeGain}% Vibe)`);
    });
  }

  _handleCantAffordGift(npc, gift, wasBluntRefusal) {
    const spoken = wasBluntRefusal
      ? `Yeah, no—I'm definitely not buying you a ${gift.price} ${gift.name}.`
      : `Ugh, sorry—I can't afford it right now...`;
    this._speakThenAdvance(spoken, () => {
      this.cb.onEndShoppingLead?.(npc);
      // Sometimes NPC gets MAD & flirt dialog ends; sometimes they say "that's okay!" & keep flirting!
      const madChance = wasBluntRefusal ? 0.72 : (npc.chemistry < 45 ? 0.58 : 0.48);
      if (Math.random() < madChance) {
        npc.chemistry = Math.max(8, npc.chemistry - 14);
        npc.vibe = Math.max(0, npc.vibe - 28);
        this.npcExpr = "angry";
        this.playerExpr = "unimpressed";
        this.sfx.playChime(false);
        const madLine = npc.gender === "woman"
          ? `Are you DEADASS right now?! You walked me all the way to ${gift.storeName} and you can't even afford it?! Ugh, don't waste my time—I'm out! 😤`
          : `Nah you're joking right?! Dragged me all the way to ${gift.storeName} just to say you can't afford it?! Forget it, I'm out! 😤`;
        this._renderState("npc", madLine, false);
        npc.barkText = "Can't even afford it?! Broke energy!! 😤";
        npc.barkType = "angry";
        npc.barkTimer = 4.5;
        this._showSingleCloseButton(`1. 😬 "Yikes..." (Flirt Dialog Ended)`);
        this.cb.onToast?.(`😤 ${npc.name} got mad that you couldn't afford the ${gift.name} and ended the conversation!`);
      } else {
        npc.vibe = Math.min(100, npc.vibe + 8);
        this.npcExpr = "blush";
        this.playerExpr = "cool";
        this.sfx.playChime(true);
        const okLine = npc.gender === "woman"
          ? `Aww, haha—that's okay! Honestly it's cute that you even walked over to ${gift.storeName} with me. Keep talking to me though ♥`
          : `Hey, no stress at all—that's totally okay! Still had fun walking over to ${gift.storeName} with you. So what's the move now? ♥`;
        this._renderState("npc", okLine, true);
        this.cb.onToast?.(`♥ ${npc.name} said "that's okay!" — keep flirting!`);
      }
    });
  }

  _giveStoreGift(npc, gift, isExactMatch) {
    const spoken = `Surprise—picked up this ${gift.name} from ${gift.storeName} just for you ♥`;
    this._speakThenAdvance(spoken, () => {
      if (this.cb.onPlayerFlirtedWhileMarried?.(npc)) {
        this.close();
        return;
      }
      this.cb.onConsumeGift?.(gift.id);
      npc.giftReceived = true;
      const chemGain = isExactMatch ? 30 : 16;
      const vibeGain = isExactMatch ? 44 : 26;
      npc.chemistry = Math.min(98, npc.chemistry + chemGain);
      npc.vibe = Math.min(100, npc.vibe + vibeGain);
      this.npcExpr = "smitten";
      this.playerExpr = "blush";
      this.sfx.playSparkleWin();
      const reply = isExactMatch
        ? `OMG STOP EVERYTHING!! You actually bought me the ${gift.icon} ${gift.name}?! Okay, NOW you're speaking my love language!! ♥♥`
        : `Whoa—a ${gift.icon} ${gift.name} from ${gift.storeName}?! Okay, you definitely know how to spoil somebody ♥`;
      this._renderState("npc", reply, true);
      this.cb.onToast?.(`🎁 Gifted ${gift.icon} ${gift.name} to ${npc.name}! (+${chemGain}% Chemistry, +${vibeGain}% Vibe)`);
    });
  }

  _triggerHostileSnap(npc) {
    const snapPool = this._pickPairPool(NOT_INTO_YOU_SNAP, npc);
    const snapLine = snapPool[Math.floor(Math.random() * snapPool.length)];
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
      // If player is married and spouse catches you flirting -> spouse attacks BOTH of you!
      if (this.cb.onPlayerFlirtedWhileMarried?.(npc)) {
        this.close();
        return;
      }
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
        const warnPool = this._pickPairPool(NOT_INTO_YOU_WARNINGS, npc);
        const warn = warnPool[npc.flirtStep % warnPool.length];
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
      if (this.cb.onPlayerFlirtedWhileMarried?.(npc)) {
        this.close();
        return;
      }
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
      if (this.cb.onPlayerFlirtedWhileMarried?.(npc)) {
        this.close();
        return;
      }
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
