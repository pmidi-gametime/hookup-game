// ============================================================================
// HOOKUP — Bars, Drinking Menu, Gender-Aware Flirting, Insult Swaps & Hookups
// ============================================================================

export const BAR_MENUS = {
  velvet: {
    title: "THE VELVET TAP",
    subtitle: "Upscale neon cocktail lounge · Smooth pours, heavy buzz",
    drinks: [
      { id: "martini", name: "Neon Espresso Martini", desc: "Sweet, dangerous, makes the skyline shimmer.", buzz: 0.22 },
      { id: "old_fashioned", name: "Smoked Midtown Old Fashioned", desc: "Velvet bourbon kick. Instant confidence.", buzz: 0.28 },
      { id: "velvet_shot", name: "Double Velvet Mezcal Shot", desc: "Instant screen warble. Guaranteed bad decisions.", buzz: 0.38 },
      { id: "water", name: "Club Soda & Lime", desc: "Takes the edge off your buzz.", buzz: -0.30 }
    ]
  },
  omalleys: {
    title: "O'MALLEY'S DIVE",
    subtitle: "Gritty Manhattan corner pub · Cheap pours, rowdy brawls",
    drinks: [
      { id: "stout", name: "Pint of O'Malley's Stout", desc: "Thick, dark, and poured heavy.", buzz: 0.20 },
      { id: "boilermaker", name: "Midtown Boilermaker", desc: "Draft beer + whiskey chaser. Classic brawler fuel.", buzz: 0.32 },
      { id: "rocket_fuel", name: "Seamus's Mystery Top-Shelf", desc: "Tastes like jet fuel. Instant stumbling guaranteed.", buzz: 0.44 },
      { id: "coffee", name: "Burnt Diner Coffee", desc: "Sobers you up a notch.", buzz: -0.35 }
    ]
  }
};

const CHAT_LINES_PLAYER = [
  "Wild night in Midtown, huh? Almost got clipped by a yellow cab.",
  "Grabbed a slice at Joe's earlier—still the best spot on the block.",
  "Think the bartender at O'Malley's pours heavier than The Velvet Tap?",
  "Ever tried jumping across the rooftops around here? View's insane."
];

const CHAT_REPLIES = [
  "Haha tell me about it! Those yellow cabs treat red lights like suggestions.",
  "No kidding! If you're looking for a stiff drink, O'Malley's never misses.",
  "Midtown's undefeated after midnight—just watch out for the hotheads on 5th Ave!",
  "Facts! Grab a round at the bar and watch the drama unfold.",
  "Right? Saw somebody get launched halfway across the avenue ten minutes ago!"
];

const INSULT_LINES_MAN = [
  "Bro, you dance like a busted parking meter.",
  "Deadass, did you get dressed in a dark subway tunnel, homie?",
  "Even the Midtown pigeons got more rizz than your goofy ass.",
  "Your kicks are cooked, bro—looking like you fought a rat for 'em."
];

const INSULT_LINES_WOMAN = [
  "Girl, what is that busted fake hair doing on your head?!",
  "Sis, did you pull that whack outfit out of a Midtown dumpster?",
  "Bitch please—your whole vibe screams Dollar Tree clearance rack.",
  "Fix that loud-ass attitude before your wig ends up on 5th Avenue!"
];

const INSULT_COMEBACKS_MAN = [
  "Bold talk from a dude with a haircut like a Midtown pothole, bro!",
  "Oh word?! Your personality got the charm of a wet subway seat, son!",
  "Keep yappin' and I'm bout to bounce your ass off a yellow cab!",
  "Say one more word, clown, and catch this fade right here!"
];

const INSULT_COMEBACKS_WOMAN = [
  "Fuck you, fat bitch—talking crazy with your busted fake hair!!",
  "Excuse me, sis?! Keep yappin' and I'm snatching that cheap wig off your head!",
  "Bitch, you deadass built like a broken fire hydrant—watch your mouth!!",
  "Say one more messy word, girl, and we're throwing hands right here!"
];

const HOOKUP_BLURBS = [
  "The Manhattan neon hums through the blinds. Somewhere down on 5th Avenue a cab honks, completely ignored.",
  "Two glasses of tap water, a skyline view, and zero regrets. Midtown never sleeps.",
  "Outside, sirens wail in the distance. Inside the 2nd-floor apartment, sparks fly until the neon flickers."
];

export class SocialSystem {
  constructor(dom, sfx, callbacks) {
    this.dom = dom;
    this.sfx = sfx;
    this.cb = callbacks; // { getPlayer, onDrink, onStartFight, onStartFollow, onCloseModal, onToast, onHookupComplete }
    this.activeNpc = null;
    this.activeBarId = null;

    this._bindButtons();
  }

  _bindButtons() {
    this.dom.closeBarModalBtn.addEventListener("click", () => this.closeAll());
    this.dom.hookupContinueBtn.addEventListener("click", () => {
      this.dom.hookupOverlay.classList.add("hidden");
      this.cb.onCloseModal();
    });
  }

  isOpen() {
    return !this.dom.dialogueModal.classList.contains("hidden")
      || !this.dom.barModal.classList.contains("hidden")
      || !this.dom.hookupOverlay.classList.contains("hidden");
  }

  closeAll() {
    this.activeNpc = null;
    this.activeBarId = null;
    this.dom.dialogueModal.classList.add("hidden");
    this.dom.barModal.classList.add("hidden");
    this.cb.onCloseModal();
  }

  openBarMenu(barId, activeDateNpc = null) {
    const menu = BAR_MENUS[barId] || BAR_MENUS.velvet;
    this.activeBarId = barId;
    this.activeNpc = null;
    this.dom.dialogueModal.classList.add("hidden");
    this.dom.barModalTitle.textContent = menu.title;

    const dateInBar = activeDateNpc && activeDateNpc.mood === "bar_date";
    this.dom.barModalSub.textContent = dateInBar
      ? `Ordering with ${activeDateNpc.name} ♥ — Buy them a drink to raise their buzz & reopen flirting!`
      : menu.subtitle;
    this.dom.drinkList.innerHTML = "";

    // If the player brought a date to the bar, show a dedicated "ORDER FOR [DATE]" section right on top!
    if (dateInBar) {
      const hdr = document.createElement("div");
      hdr.className = "section-label";
      hdr.style.marginTop = "2px";
      hdr.textContent = `🍸 ORDER A DRINK FOR ${activeDateNpc.name.toUpperCase()} ♥`;
      this.dom.drinkList.appendChild(hdr);

      menu.drinks.filter((d) => d.buzz > 0).forEach((drink) => {
        const isFav = activeDateNpc.askedDrinkPref && activeDateNpc.favDrinks?.[barId] === drink.id;
        const btn = document.createElement("button");
        btn.className = `drink-item ${isFav ? "fav-drink" : ""}`;
        const pct = Math.round(drink.buzz * 115);
        btn.innerHTML = `
          <div>
            <div class="drink-name">${drink.name} ${isFav ? `<span class="fav-tag">★ ${activeDateNpc.name.toUpperCase()}'S FAVORITE!</span>` : ""}</div>
            <div class="drink-desc">${isFav ? "Bonus flirt points + extra charm!" : drink.desc}</div>
          </div>
          <div class="drink-strength">+${pct}% DRUNK</div>
        `;
        btn.addEventListener("click", () => {
          this.sfx.playDrink();
          this.dom.barModal.classList.add("hidden");
          this.activeBarId = null;
          if (this.cb.onServeDateDrink) {
            this.cb.onServeDateDrink(activeDateNpc, barId, drink, isFav);
          }
        });
        this.dom.drinkList.appendChild(btn);
      });

      const hdrSelf = document.createElement("div");
      hdrSelf.className = "section-label";
      hdrSelf.style.marginTop = "10px";
      hdrSelf.textContent = "🥃 OR ORDER A DRINK FOR YOURSELF";
      this.dom.drinkList.appendChild(hdrSelf);
    }

    menu.drinks.forEach((drink) => {
      const btn = document.createElement("button");
      btn.className = "drink-item";
      const pct = Math.round(drink.buzz * 100);
      btn.innerHTML = `
        <div>
          <div class="drink-name">${drink.name}</div>
          <div class="drink-desc">${drink.desc}</div>
        </div>
        <div class="drink-strength">${pct > 0 ? `+${pct}% BUZZ` : `${pct}% BUZZ`}</div>
      `;
      btn.addEventListener("click", () => {
        this.sfx.playDrink();
        this.dom.barModal.classList.add("hidden");
        this.activeBarId = null;
        if (this.cb.onStartDrinkPour) {
          this.cb.onStartDrinkPour(drink);
        } else {
          this.cb.onDrink(drink);
        }
      });
      this.dom.drinkList.appendChild(btn);
    });

    this.dom.barModal.classList.remove("hidden");
  }

  openDialogue(npc) {
    if (npc.isBartender && npc.barId) {
      this.openBarMenu(npc.barId);
      return;
    }
    this.activeNpc = npc;
    this.activeBarId = null;
    this.dom.barModal.classList.add("hidden");

    const player = this.cb.getPlayer();
    const isOpp = npc.gender !== player.gender;
    let opener = "";

    if (npc.mood === "following") {
      opener = "Lead the way! Any nearby apartment building—just head up the stairs to the 2nd floor ♥";
    } else if (npc.mood === "hostile") {
      opener = "You've got nerve walking back up to me. Ready for round two?!";
    } else if (npc.barId && isOpp) {
      opener = player.gender === "man"
        ? `Hey handsome—${npc.name}. Buy me a drink or sweep me off my feet? ♥`
        : `Well hey gorgeous—I'm ${npc.name}. Didn't expect to meet someone like you in here ♥`;
    } else if (npc.drunk > 0.55) {
      opener = "*hic* Heyyy! Tell me straight—is the floor spinning or is it just Midtown?";
    } else {
      opener = `What's up? Name's ${npc.name}. Wild night in Manhattan, huh?`;
    }

    this._renderDialogue(npc, opener);
    this.dom.dialogueModal.classList.remove("hidden");
  }

  _renderDialogue(npc, speechText) {
    const player = this.cb.getPlayer();
    const isOpp = npc.gender !== player.gender;
    const drunkTag = npc.drunk > 0.65 ? "Hammered" : npc.drunk > 0.32 ? "Tipsy" : "Sober";
    const vibeTag = npc.mood === "following" ? "Following You ♥"
      : npc.mood === "hostile" ? "Ready to Brawl"
      : (isOpp && npc.barId ? "Hitting on You ♥" : "Chatting");

    this.dom.dlgName.textContent = `${npc.name} (${npc.gender === "woman" ? "♀" : "♂"})`;
    this.dom.dlgRole.textContent = `${npc.role} · ${drunkTag} · ${vibeTag}`;
    this.dom.dlgVibeFill.style.width = `${Math.max(0, Math.min(100, npc.vibe))}%`;
    this.dom.dlgDrunkFill.style.width = `${Math.round(npc.drunk * 100)}%`;
    this.dom.dlgText.textContent = `"${speechText}"`;

    const choices = [];

    // Same-gender casual banter only (no flirting!)
    // 1. Shoot the Breeze / Friendly Chat
    choices.push({
      label: "Shoot the Breeze 🗽",
      cls: "",
      onClick: () => {
        npc.vibe = Math.min(100, npc.vibe + 10);
        if (npc.mood === "hostile" && npc.vibe > 35) npc.mood = "chill";
        this.sfx.playChime(true);
        const line = CHAT_LINES_PLAYER[Math.floor(Math.random() * CHAT_LINES_PLAYER.length)];
        const reply = CHAT_REPLIES[Math.floor(Math.random() * CHAT_REPLIES.length)];
        this._renderDialogue(npc, `${reply}  (You: "${line}")`);
      }
    });

    // 2. Buy Them a Round (friendly bar drink!)
    if (npc.barId || player.location?.building?.kind === "bar") {
      choices.push({
        label: "Buy Them a Round 🍺",
        cls: "",
        onClick: () => {
          npc.drunk = Math.min(1, npc.drunk + 0.22);
          npc.vibe = Math.min(100, npc.vibe + 14);
          this.sfx.playDrink();
          this._renderDialogue(npc, npc.drunk > 0.72
            ? "Whoa, *hic* trying to drink me under the table?! Cheers, pal!"
            : "Appreciate it! Always good to drink with a real New Yorker.");
        }
      });
    }

    // 3. Swap Insults (Gender-Specific NYC Roast Battle!)
    choices.push({
      label: "Swap Insults 🔥",
      cls: "insult",
      onClick: () => {
        npc.vibe = Math.max(0, npc.vibe - 22);
        this.sfx.playChime(false);
        const isW = player.gender === "woman";
        const myPool = isW ? INSULT_LINES_WOMAN : INSULT_LINES_MAN;
        const cbPool = isW ? INSULT_COMEBACKS_WOMAN : INSULT_COMEBACKS_MAN;
        const myRoast = myPool[Math.floor(Math.random() * myPool.length)];
        const comeback = cbPool[Math.floor(Math.random() * cbPool.length)];
        if (npc.vibe <= 15) {
          npc.mood = "hostile";
        }
        this._renderDialogue(npc, `${comeback}  (You: "${myRoast}")`);
      }
    });

    // 5. Throw Hands!
    choices.push({
      label: "Throw Hands! 🥊",
      cls: "fight",
      onClick: () => {
        npc.mood = "hostile";
        const target = npc;
        this.closeAll();
        this.cb.onStartFight(target);
      }
    });

    // 6. Leave
    choices.push({
      label: "Walk Away [Esc]",
      cls: "",
      noNum: true,
      onClick: () => this.closeAll()
    });

    this.dom.dlgChoices.innerHTML = "";
    choices.forEach((c, idx) => {
      const b = document.createElement("button");
      b.className = `dlg-choice-btn ${c.cls}`;
      b.textContent = c.noNum ? c.label : `${idx + 1}. ${c.label}`;
      b.addEventListener("click", c.onClick);
      this.dom.dlgChoices.appendChild(b);
    });
  }

  handleNumberKey(num) {
    if (this.dom.dialogueModal.classList.contains("hidden")) return false;
    const btns = this.dom.dlgChoices.querySelectorAll("button");
    const idx = num - 1;
    if (btns[idx]) {
      btns[idx].click();
      return true;
    }
    return false;
  }

  triggerApartmentHookup(npc, buildingName) {
    this.sfx.playChime(true);
    npc.mood = "chill";
    npc.hookedUp = true;
    npc.vibe = 100;
    npc.barkText = "That was unforgettable... see you back at the bar ♥";
    npc.barkType = "flirt";
    npc.barkTimer = 8;

    const blurb = HOOKUP_BLURBS[Math.floor(Math.random() * HOOKUP_BLURBS.length)];
    this.dom.hookupTitle.textContent = `MEANWHILE, INSIDE ${buildingName.toUpperCase()}...`;
    this.dom.hookupText.textContent = `${npc.name} smiles and closes the apartment door. ${blurb}`;
    this.dom.hookupOverlay.classList.remove("hidden");
    this.cb.onHookupComplete(npc);
  }
}
