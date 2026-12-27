# HOOKUP — Manhattan 3rd-Person Social Brawler

Browser-based stylized 3D Manhattan open-world social RPG & arcade brawler built with **Three.js** (zero build step, static-hostable on Render).

- **Repository:** `https://github.com/pmidi-gametime/hookup-game.git` (`main` branch)
- **Workspace Path:** `/Users/paulmiddleton/Documents/Hookup`

## Features

- **4 Full Enterable Manhattan City Blocks (16 Buildings):** Skyscrapers, avenues, crosswalks, streetlamps, hydrants, subway entrance, rooftop water towers, and Midtown skyline backdrop running at 110–120 FPS (batched static geometry + spatial collision grid).
- **2 Distinct Bars:** **The Velvet Tap** (upscale neon cocktail lounge) and **O'Malley's Dive** (gritty brick corner pub with pool table & jukebox), plus corner bodegas, pizza parlor, cafe, boutique, pharmacy, and apartment buildings.
- **Every Building Enterable:** Swinging brass/wood doors and automatic glass sliding doors accessible to both player and NPCs, with climbable interior stairwells up to furnished **2F Apartments** and **jumpable Rooftops**.
- **Always 3rd-Person Camera & Midnight Default:** Inverted Y-axis & Midnight lighting by default (rebindable / toggleable via `T` and `Esc`), plus cruising NYC yellow taxis & cars that launch you sky-high before you slowly get back up.
- **Bustling Sidewalks & Street Hecklers:** 56+ pedestrians across all 4 blocks walking, stumbling drunk, tripping/falling down, and getting back up—plus NYC hotheads who auto-pop confrontational insult dialogs (try to de-escalate, defuse with humor, or brawl!).
- **Multi-Location Prescripted Courting System:** Twin live Canvas headshots, big-text turn-by-turn dialogue from a shuffled 26-exchange no-repeat deck, 6-tier continuous `0..100` attraction spectrum (from R-rated hostile *Not Into You* NPCs who snap and attack if you keep flirting, up to *Instant Fireworks / Straight to Bed*), Street → Bar following, favorite-drink bonus orders at the bartender, and Apartment escorting.
- **Arcade Comedy Minigames:**
  - **Mouse-Tilt Drinking Pour:** Tilt your glass up/down with the mouse to pour into your mouth along a dynamic sweet-spot gauge without spilling (with drunk hand tremor and shirt stains!).
  - **Man Bed Minigame (`🌭 SPECIAL DELIVERY`):** Time launching a grilled hot dog into a swaying steaming bun → ketchup splatters across the screen.
  - **Woman Bed Minigame (`🥒 SQUEAKY CLEAN RHYTHM`):** Accelerating `W`/`S` rhythm hand-wash → foamy white soap suds all over the screen.
  - **20-Second Post-Hookup Bed Scene:** Lie side-by-side on the 2F apartment Queen Bed with pillow-talk lines and a live countdown before getting back up.
- **Zero-Health-Bar Fist-Fighting:** Left Punch (`LMB`/`J`), Right Punch (`RMB`/`K`), Big Kick (`F`/`L`), Duck (`C`/`Ctrl` + Duck Uppercut), and Dodge (`Q`). Hostile NPCs punch you flying too, and calm back down once they land a hit on you.

## Run Locally

```bash
cd /Users/paulmiddleton/Documents/Hookup
python3 -m http.server 8095
```

Open http://localhost:8095/ in Chrome.

## Deploy (Render Static Site)

- **Root Directory:** *(blank)*
- **Build Command:** *(blank)*
- **Publish Directory:** `.`
