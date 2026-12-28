// ============================================================================
// HOOKUP — Bars, Drinking Menu, Gender-Aware Flirting, Insult Swaps & Hookups
// ============================================================================

export const STORE_GIFTS = {
  bodega: {
    storeName: "24/7 Midtown Bodega",
    clerkName: "Sal (Bodega Owner)",
    buildingId: "nw_bodega",
    items: [
      { id: "roses", icon: "🌹", name: "Long-Stem Bodega Roses", price: "$45", targetGender: "woman", storeTheme: "bodega", buildingId: "nw_bodega", storeName: "24/7 Midtown Bodega", desc: "Classic Midtown romance straight from the corner bucket." },
      { id: "chopped_cheese", icon: "🥪", name: "VIP Gold-Foil Chopped Cheese", price: "$28", targetGender: "man", storeTheme: "bodega", buildingId: "nw_bodega", storeName: "24/7 Midtown Bodega", desc: "Sizzling NYC delicacy wrapped in gold foil. Instant street cred." }
    ]
  },
  pizza: {
    storeName: "Joe's Late-Night Pizza",
    clerkName: "Tony (Pizza Chef)",
    buildingId: "ne_pizza",
    items: [
      { id: "heart_pizza", icon: "🍕", name: "Heart-Shaped Truffle Pie", price: "$48", targetGender: "woman", storeTheme: "pizza", buildingId: "ne_pizza", storeName: "Joe's Late-Night Pizza", desc: "Piping hot brick-oven truffle pie shaped like a heart." },
      { id: "slice_tower", icon: "🍕", name: "Box of 6 Sicilian Pepperoni Squares", price: "$36", targetGender: "man", storeTheme: "pizza", buildingId: "ne_pizza", storeName: "Joe's Late-Night Pizza", desc: "Crispy corner slices dripping with hot honey & pepperoni." }
    ]
  },
  tech: {
    storeName: "Neon Tech & Gadgets",
    clerkName: "Kai (Tech Specialist)",
    buildingId: "ne_tech",
    items: [
      { id: "rose_earbuds", icon: "🎧", name: "Rose-Gold Studio Earbuds", price: "$399", targetGender: "woman", storeTheme: "tech", buildingId: "ne_tech", storeName: "Neon Tech & Gadgets", desc: "Sleek rose-gold noise-canceling buds for tuning out NYC sirens." },
      { id: "smartwatch", icon: "⌚", name: "Titanium SmartWatch Ultra", price: "$899", targetGender: "man", storeTheme: "tech", buildingId: "ne_tech", storeName: "Neon Tech & Gadgets", desc: "Flashy 5th Avenue flex that high-maintenance dates obsess over." }
    ]
  },
  boutique: {
    storeName: "SoHo Style Boutique",
    clerkName: "Celine (Stylist)",
    buildingId: "sw_boutique",
    items: [
      { id: "handbag", icon: "👜", name: "Designer SoHo Handbag", price: "$1,450", targetGender: "woman", storeTheme: "boutique", buildingId: "sw_boutique", storeName: "SoHo Style Boutique", desc: "Ultimate high-maintenance status symbol. Huge chemistry boost!" },
      { id: "leather_jacket", icon: "🧥", name: "Italian Suede Bomber Jacket", price: "$1,180", targetGender: "man", storeTheme: "boutique", buildingId: "sw_boutique", storeName: "SoHo Style Boutique", desc: "Paris-meets-SoHo runway drip that turns heads on 5th Ave." }
    ]
  },
  pharmacy: {
    storeName: "24H Midtown Pharmacy",
    clerkName: "Priya (Pharmacist)",
    buildingId: "se_pharmacy",
    items: [
      { id: "perfume", icon: "💎", name: "Midnight Designer Perfume", price: "$280", targetGender: "woman", storeTheme: "pharmacy", buildingId: "se_pharmacy", storeName: "24H Midtown Pharmacy", desc: "Smells like rooftop champagne & poor financial decisions." },
      { id: "cologne", icon: "🧴", name: "Cedar & Amber Reserve Cologne", price: "$240", targetGender: "man", storeTheme: "pharmacy", buildingId: "se_pharmacy", storeName: "24H Midtown Pharmacy", desc: "Smoky Midtown penthouse cologne in a heavy cut-glass bottle." }
    ]
  }
};

export const ALL_GIFTS_BY_ID = {};
export const GIFTS_BY_GENDER = { woman: [], man: [] };
Object.values(STORE_GIFTS).forEach((s) => {
  s.items.forEach((item) => {
    ALL_GIFTS_BY_ID[item.id] = item;
    if (item.targetGender === "woman") GIFTS_BY_GENDER.woman.push(item.id);
    else if (item.targetGender === "man") GIFTS_BY_GENDER.man.push(item.id);
  });
});

export const DEALER_GOODS = [
  {
    id: "neon_acid",
    tripType: "acid",
    icon: "🌈",
    name: "5th Ave Neon Acid Tab",
    price: "$80",
    tag: "30s · CLASSIC TRIP",
    desc: "Reversed controls, full rainbow hue-shift, 6-point starbursts on bright lights & swirling galaxy-cloud timelapse sky."
  },
  {
    id: "cosmic_shrooms",
    tripType: "shrooms",
    icon: "🍄",
    name: "Midtown Cosmic Shrooms",
    price: "$60",
    tag: "30s · MOON GRAVITY",
    desc: "Floaty low-gravity rooftop mega-jumps, breathing FOV, warm golden-aurora timelapse clouds & melting wave vision. Controls reversed!"
  },
  {
    id: "galaxy_dust",
    tripType: "stardust",
    icon: "🌌",
    name: "Galactic Alley Stardust",
    price: "$100",
    tag: "30s · TURBO + SUPERNOVA",
    desc: "1.75× warp-speed sprint, Supernova mega-punches, blazing starbursts, meteor-shower hyper-galaxy sky & reversed controls!"
  }
];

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
  },
  bleeker_cafe: {
    title: "BLEEKER VINYL & CAFE",
    subtitle: "Fresh Manhattan espresso & live spinning vinyl · Order a coffee to sober up!",
    drinks: [
      { id: "espresso", name: "Double Midtown Espresso", desc: "Rich dark crema shot. Clears your head fast.", buzz: -0.45 },
      { id: "cold_brew", name: "Bleeker Nitro Cold Brew", desc: "Velvety chilled brew. Serious hangover killer.", buzz: -0.65 },
      { id: "cortado", name: "Oat Milk Cortado", desc: "Smooth Greenwich Village classic.", buzz: -0.30 },
      { id: "red_eye", name: "The 'Instant Sober' Red Eye", desc: "Drip coffee + double espresso. Straight back to 0% buzz!", buzz: -1.0 }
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

  openBarMenu(barId, activeDateNpc = null, buddyNpc = null) {
    const menu = BAR_MENUS[barId] || BAR_MENUS.velvet;
    this.activeBarId = barId;
    this.activeNpc = null;
    this.dom.dialogueModal.classList.add("hidden");
    this.dom.barModalTitle.textContent = menu.title;

    const player = this.cb.getPlayer();
    const dateInBar = activeDateNpc && activeDateNpc.mood === "bar_date";
    const spouseInBar = buddyNpc && buddyNpc.relStage === "married";
    const buddyInBar = buddyNpc && (buddyNpc.mood === "buddy_drinks" || spouseInBar);
    this.dom.barModalSub.textContent = spouseInBar
      ? `💍 DRINKS WITH YOUR SPOUSE (${buddyNpc.name}) — YOU: ${Math.round(player.drunk * 100)}% vs. ${buddyNpc.name.toUpperCase()}: ${Math.round(buddyNpc.drunk * 100)}% (Loosens the mood!)`
      : buddyInBar
        ? `🍻 DRINK-OFF vs. ${buddyNpc.name} — YOU: ${Math.round(player.drunk * 100)}% BUZZ vs. ${buddyNpc.name.toUpperCase()}: ${Math.round(buddyNpc.drunk * 100)}% BUZZ (Last one standing wins!)`
        : dateInBar
          ? `Ordering with ${activeDateNpc.name} ♥ — Buy them a drink to raise their buzz & reopen flirting!`
          : menu.subtitle;
    this.dom.drinkList.innerHTML = "";

    // If the player brought a same-gender drinking buddy OR their married spouse, show shared rounds on top!
    if (buddyInBar) {
      const hdr = document.createElement("div");
      hdr.className = "section-label";
      hdr.style.marginTop = "2px";
      hdr.style.color = spouseInBar ? "#ffd447" : "#ffb838";
      hdr.textContent = spouseInBar
        ? `💍 SHARE A ROUND WITH YOUR SPOUSE (${buddyNpc.name.toUpperCase()})`
        : `🍻 TAKE TURNS DRINKING WITH ${buddyNpc.name.toUpperCase()} (UNTIL SOMEONE PASSES OUT!)`;
      this.dom.drinkList.appendChild(hdr);

      menu.drinks.filter((d) => d.buzz > 0).forEach((drink) => {
        const btn = document.createElement("button");
        btn.className = "drink-item fav-drink";
        const pct = Math.round(drink.buzz * 100);
        btn.innerHTML = `
          <div>
            <div class="drink-name">🍻 Round of ${drink.name} <span class="fav-tag">YOU → ${buddyNpc.name.toUpperCase()}</span></div>
            <div class="drink-desc">You pour &amp; chug first, then ${buddyNpc.name} slams one right after!</div>
          </div>
          <div class="drink-strength">+${pct}% BUZZ EACH</div>
        `;
        btn.addEventListener("click", () => {
          this.sfx.playDrink();
          this.dom.barModal.classList.add("hidden");
          this.activeBarId = null;
          if (this.cb.onStartBuddyRound) {
            this.cb.onStartBuddyRound(barId, buddyNpc, drink);
          }
        });
        this.dom.drinkList.appendChild(btn);
      });

      const hdrSelf = document.createElement("div");
      hdrSelf.className = "section-label";
      hdrSelf.style.marginTop = "10px";
      hdrSelf.textContent = "🥃 OR ORDER SOLO / SOBER UP";
      this.dom.drinkList.appendChild(hdrSelf);
    }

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
        const pct = Math.round(Math.max(0.14, Math.min(0.26, drink.buzz * 0.68)) * 100);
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

  openStoreMenu(storeTheme, storeName) {
    const catalog = STORE_GIFTS[storeTheme] || STORE_GIFTS.boutique;
    const player = this.cb.getPlayer();
    const canAfford = this.cb.canAffordStorePurchase ? this.cb.canAffordStorePurchase() : true;
    this.activeBarId = storeTheme;
    this.activeNpc = null;
    this.dom.dialogueModal.classList.add("hidden");
    this.dom.barModalTitle.textContent = `🛍️ ${(storeName || catalog.storeName).toUpperCase()}`;
    this.dom.barModalSub.textContent = canAfford
      ? "Limit 1 store purchase per day · Gender-specific luxury gifts to impress dates!"
      : "💸 Daily budget spent (1 store item/day) — come back tomorrow to buy another!";
    this.dom.drinkList.innerHTML = "";

    const owned = player.gifts || [];
    catalog.items.forEach((item) => {
      const hasIt = owned.includes(item.id);
      const genderBadge = item.targetGender === "woman"
        ? '<span class="fav-tag" style="background:#ff4fd8;color:#fff;">FOR HER ♀</span>'
        : '<span class="fav-tag" style="background:#38bdf8;color:#08121f;">FOR HIM ♂</span>';
      const btn = document.createElement("button");
      btn.className = `drink-item ${hasIt || !canAfford ? "" : "fav-drink"}`;
      btn.innerHTML = `
        <div>
          <div class="drink-name">${item.icon} ${item.name} ${genderBadge} ${hasIt ? '<span class="fav-tag" style="background:#43f07d;">IN BAG ✓</span>' : ""}</div>
          <div class="drink-desc">${item.desc}</div>
        </div>
        <div class="drink-strength">${hasIt ? "OWNED" : (!canAfford ? "CAN'T AFFORD" : item.price)}</div>
      `;
      btn.addEventListener("click", () => {
        if (hasIt) {
          this.cb.onToast?.(`🛍️ You already have ${item.icon} ${item.name} in your bag — gift it during flirting!`);
          return;
        }
        if (!canAfford) {
          this.sfx.playChime(false);
          this.cb.onToast?.("💸 You already bought 1 store item today — can't afford another until tomorrow!");
          return;
        }
        this.sfx.playChime(true);
        if (this.cb.onBuyGift) this.cb.onBuyGift(item);
        this.openStoreMenu(storeTheme, storeName); // refresh OWNED / daily budget badge!
      });
      this.dom.drinkList.appendChild(btn);
    });

    this.dom.barModal.classList.remove("hidden");
  }

  openDealerMenu(dealerName, alleyName) {
    this.activeBarId = "drug_dealer";
    this.activeNpc = null;
    this.dom.dialogueModal.classList.add("hidden");
    this.dom.barModalTitle.textContent = `🕶️ ${dealerName.toUpperCase()} — ALLEY STASH`;
    this.dom.barModalSub.textContent = `${alleyName} · Reverses all controls, cranks cosmic colors + starbursts & galaxy-cloud sky for 30s!`;
    this.dom.drinkList.innerHTML = "";

    DEALER_GOODS.forEach((item) => {
      const btn = document.createElement("button");
      btn.className = "drink-item fav-drink";
      btn.innerHTML = `
        <div>
          <div class="drink-name">${item.icon} ${item.name} <span class="fav-tag" style="background:linear-gradient(90deg,#c84bff,#38ffad);color:#090b16;">${item.tag}</span></div>
          <div class="drink-desc">${item.desc}</div>
        </div>
        <div class="drink-strength" style="color:#d696ff;">${item.price}</div>
      `;
      btn.addEventListener("click", () => {
        this.dom.barModal.classList.add("hidden");
        this.activeBarId = null;
        if (this.cb.onBuyDrugs) this.cb.onBuyDrugs(item, dealerName);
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
    const inBar = player.location?.building?.kind === "bar";
    let opener = "";

    if (npc.mood === "buddy_drinks") {
      opener = inBar
        ? `We made it! Ready to go drink-for-drink until one of us hits the floor?! 🍻`
        : `Right behind you! Lead us to The Velvet Tap or O'Malley's Dive for buddy drinks! 🍺`;
    } else if (npc.mood === "following") {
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

  // Buddy's turn immediately after YOU finish pouring your drink in a Buddy Drink-Off!
  openBuddyTurnResult(buddyNpc, barId, drink, pourMeta) {
    const player = this.cb.getPlayer();
    this.activeNpc = buddyNpc;
    this.activeBarId = barId;

    // Buddy slams the same drink! (Always takes 3-5 drinks before passing out!)
    buddyNpc.drinksBought = (buddyNpc.drinksBought || 0) + 1;
    const limit = buddyNpc.drinkLimit || (buddyNpc.drinkLimit = 3 + Math.floor(Math.random() * 3));
    const buzzGain = Math.max(0.14, Math.min(0.26, drink.buzz * 0.68));
    buddyNpc.vibe = Math.min(100, buddyNpc.vibe + 10);
    this.sfx.playGulp();

    // DID YOUR BUDDY PASS OUT?! (Only after 3-5 drinks!)
    if (buddyNpc.drinksBought >= limit) {
      buddyNpc.drunk = 1.0;
      this.activeNpc = null;
      this.activeBarId = null;
      this.dom.dialogueModal.classList.add("hidden");
      if (this.cb.onBuddyPassOut) {
        this.cb.onBuddyPassOut(buddyNpc, drink);
      }
      return;
    }

    buddyNpc.drunk = Math.min(0.92, buddyNpc.drunk + buzzGain);

    // Both still standing — show live buzz scoreboard & instant Next Round buttons!
    const myPct = Math.round(player.drunk * 100);
    const buddyPct = Math.round(buddyNpc.drunk * 100);
    const isW = player.gender === "woman";
    const pal = isW ? "sis" : "bro";
    let smackTalk = "";
    if (buddyNpc.drinksBought >= limit - 1) {
      smackTalk = `*GLUG GLUG* WHOA—*hic* that ${drink.name} almost folded me, ${pal}... room's spinning crazy! One more and I'm on the floor...`;
    } else if (pourMeta && (pourMeta.spilledPct || 0) >= 0.45) {
      smackTalk = `*GLUG!* Hahaha you spilled half yours on your shirt, ${pal}!! Watch how a real New Yorker drinks! Next round? 🍻`;
    } else {
      smackTalk = `*GLUG GLUG* AHHH!! Smooth ${drink.name}! Still standing strong, ${pal}—don't tap out on me yet! 🍻`;
    }

    this.dom.dlgName.textContent = `🍻 DRINK-OFF vs. ${buddyNpc.name} (${buddyNpc.gender === "woman" ? "♀" : "♂"})`;
    this.dom.dlgRole.textContent = `YOU: ${myPct}% BUZZ  vs.  ${buddyNpc.name.toUpperCase()}: ${buddyPct}% BUZZ · Last One Standing Wins!`;
    this.dom.dlgVibeFill.style.width = `${myPct}%`;
    this.dom.dlgDrunkFill.style.width = `${buddyPct}%`;
    this.dom.dlgText.textContent = `"${smackTalk}"`;

    const choices = [
      {
        label: `🔁 Same Again! (${drink.name} — Your Turn!)`,
        cls: "hookup",
        onClick: () => {
          this.dom.dialogueModal.classList.add("hidden");
          if (this.cb.onStartBuddyRound) {
            this.cb.onStartBuddyRound(barId, buddyNpc, drink);
          }
        }
      },
      {
        label: "🍻 Pick a Different Drink (Next Round)",
        cls: "flirt",
        onClick: () => {
          this.openBarMenu(barId, null, buddyNpc);
        }
      },
      {
        label: buddyNpc.relStage === "married" ? "💍 Back to Married Night Out" : "✋ Call It a Night (Truce!)",
        cls: "",
        onClick: () => {
          if (buddyNpc.relStage !== "married") {
            buddyNpc.mood = "chill";
            this.cb.onDismissBuddy?.(buddyNpc);
            this.cb.onToast?.(`🍻 Called a truce with ${buddyNpc.name} while you're both still standing!`);
          }
          buddyNpc.barkText = buddyNpc.relStage === "married"
            ? "Fun drinks, babe! Ready to head home to our loft? 💍"
            : `Good drinking with ya, ${pal}! Till next time! 🍻`;
          buddyNpc.barkType = "drunk";
          buddyNpc.barkTimer = 4.5;
          this.closeAll();
        }
      }
    ];

    this.dom.dlgChoices.innerHTML = "";
    choices.forEach((c, idx) => {
      const b = document.createElement("button");
      b.className = `dlg-choice-btn ${c.cls}`;
      b.textContent = `${idx + 1}. ${c.label}`;
      b.addEventListener("click", c.onClick);
      this.dom.dlgChoices.appendChild(b);
    });
    this.dom.dialogueModal.classList.remove("hidden");
  }

  _renderDialogue(npc, speechText) {
    const player = this.cb.getPlayer();
    const isOpp = npc.gender !== player.gender;
    const inBarObj = player.location?.building?.kind === "bar" ? player.location.building : null;
    const drunkTag = npc.drunk > 0.65 ? "Hammered" : npc.drunk > 0.32 ? "Tipsy" : "Sober";
    const vibeTag = npc.mood === "buddy_drinks" ? "Drinking Buddy 🍻"
      : npc.mood === "following" ? "Following You ♥"
      : npc.mood === "hostile" ? "Ready to Brawl"
      : (isOpp && npc.barId ? "Hitting on You ♥" : "Chatting");

    this.dom.dlgName.textContent = `${npc.name} (${npc.gender === "woman" ? "♀" : "♂"})`;
    this.dom.dlgRole.textContent = `${npc.role} · ${drunkTag} · ${vibeTag}`;
    this.dom.dlgVibeFill.style.width = `${Math.max(0, Math.min(100, npc.vibe))}%`;
    this.dom.dlgDrunkFill.style.width = `${Math.round(npc.drunk * 100)}%`;
    this.dom.dlgText.textContent = `"${speechText}"`;

    const choices = [];

    // BUDDY DRINKS! Ask same-gender NPC to go for buddy drinks & take turns until one passes out!
    if (!isOpp) {
      if (npc.mood === "buddy_drinks" && inBarObj) {
        choices.push({
          label: `🍻 Start Buddy Drink-Off! (Take Turns vs. ${npc.name})`,
          cls: "hookup",
          onClick: () => {
            this.openBarMenu(inBarObj.barId, null, npc);
          }
        });
      } else if (npc.mood !== "buddy_drinks") {
        choices.push({
          label: "🍺 Grab Buddy Drinks! (Drink till someone passes out)",
          cls: "hookup",
          onClick: () => {
            if (npc.mood === "hostile") {
              this.sfx.playChime(false);
              this._renderDialogue(npc, "Get lost—I ain't grabbing drinks with you after that!");
              return;
            }
            npc.mood = "buddy_drinks";
            npc.vibe = Math.min(100, npc.vibe + 18);
            this.sfx.playChime(true);
            this.cb.onStartBuddyDrinks?.(npc);
            const isW = player.gender === "woman";
            const hype = inBarObj
              ? (isW
                ? `OMG YES SIS!! We're already in ${inBarObj.name}—let's go drink-for-drink until one of us drops! 🍸`
                : `SAY LESS, BRO!! We're already in ${inBarObj.name}—let's go round-for-round till somebody hits the floor! 🍻`)
              : (isW
                ? `OMG YES SIS!! Lead me to The Velvet Tap or O'Malley's—let's see who taps out first! 🍸`
                : `SAY LESS, BRO!! Lead me to O'Malley's or The Velvet Tap—we're drinking till somebody passes out! 🍻`);
            this._renderDialogue(npc, hype);
          }
        });
      }
    }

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

    // If currently following as drinking buddy, offer friendly rain check
    if (npc.mood === "buddy_drinks") {
      choices.push({
        label: "👋 Rain Check (Dismiss Buddy)",
        cls: "",
        onClick: () => {
          npc.mood = "chill";
          this.cb.onDismissBuddy?.(npc);
          this.closeAll();
          this.cb.onToast?.(`👋 Told ${npc.name} you'll grab drinks another time!`);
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
