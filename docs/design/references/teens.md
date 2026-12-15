# Witch Hunt — Teen Design References (T01–T12)

Cosmetic **pilgrim youth** avatars for the attic circle—**1980s high-school archetypes** (jock, cheerleader, band geek, etc.) in cloaks and road gear on the binding rug. Same sprite by day; exported `teen_id_night` silhouette for all other clients after lights-out.

**Runtime (v1):** The authoritative server assigns **`teen_id` at Deal**—draw **8 distinct** IDs from T01–T12 per 8-player match (no lobby picker). Cosmetic only; independent of secret **`role_id`**. Eliminated players keep their teen art **greyed** in ghost state.

**Specs:** [`character-design.md`](../../character-design.md) · **Roster IDs:** [`roles.md`](../../roles.md) · **Circle slots:** [`level-design.md`](../../level-design.md)

**Reference boards:**

| Board | Path |
| --- | --- |
| Teen body / modular swaps | [`../../../assets/reference/pixel-teens-sample.jpg`](../../../assets/reference/pixel-teens-sample.jpg) |
| Class costume vocabulary (night roles only) | [`../../../assets/reference/pixel-roles-sample.jpg`](../../../assets/reference/pixel-roles-sample.jpg) |

```text
pixel-teens-sample (4-up)     → hat volume, hair contrast, pilgrim brim
pixel-roles-sample (6-up)     → DO NOT copy armor/hats to day teens;
                                 borrow *shape language* only (spike hair,
                                 wide brim, horizontal mask line)
```

---

## Shared production notes

| Rule | Application |
| --- | --- |
| Frame | **32×32** export; **16×20** core figure; feet anchor **(16, 30)** |
| Outline | **1 px** `#1a1a2e` |
| Night export | Fill `#0d0d12`, rim `#2a2a35`; **no** emblem/glasses/hue |
| Layers | `body_legs` → `torso` → `head_skin` → `hair` (or hat) → `accessory` |

**Silhouette test:** View at **24 px** display height (in-game scale). If two teens read the same in black fill, change **head mass** or **one horizontal accessory**—not only tunic color.

---

## Eight-player circle (shape budget)

**v1** is **fixed 8** seats; each **Deal** draws **8 distinct** `teen_id` values from T01–T12. These eight silhouette keys must **never collide** in any draw:

| Priority shape | Teen(s) | Must read as |
| --- | --- | --- |
| **Hood dome** | T01 Marcus | Rounded peak (hoodie under cloak), no brim |
| **Sharp collar wings** | T02 Keisha | Shoulder-level V-notch (band coat) |
| **Vertical drape** | T03 David | Single tall column (+ lanyard tail) |
| **Forehead notch** | T04 Jennifer | Cheer bow notch + boot block |
| **Round void (glasses)** | T05 Lisa | Eye-level circles (empty at night) |
| **Top spikes** | T06 Derek | Jagged punk hair crown |
| **Wide cape arc** | T07 Tyler | Letterman trapezoid shoulders |
| **Low cap + pack bump** | T08 Miguel | Beanie brim, short wide stance, deck loop |

Teens **T09–T12** are in the **12** pool for random draw variety; when **Kim**, **Angela**, **Brian**, or **Stephanie** appear in an 8-seat match, their **asym braid**, **akimbo waist**, **diagonal strap**, and **(night-hidden) chest oval** must stay distinct from the eight keys above—see per-teen notes.

**Anti-pairing checklist (art QA):** Do not ship if any pair passes silhouette test only by **hue** (Marcus hood vs Miguel beanie both “round top” → beanie needs **flat brim**; Tyler wide vs Keisha collar both “wide shoulders” → collar is **angular**, letterman is **curved**).

---

## T01 — Marcus

| | |
| --- | --- |
| **Archetype** | **Varsity jock** — team captain energy, hates feeling out of control. |
| **Ethnicity / skin (art)** | Black; **medium-dark** skin tone band (`#8d6449` family + outline). |
| **Pilgrim look** | Charcoal **gray travel cloak** over **letterman sleeves** peeking at wrists; **hoodie hood** bumped under cloak—Friday-night game, shelter raid. |

### Design references

| Lens | Notes |
| --- | --- |
| 80s film / TV | *The Karate Kid* (Cobra Kai jock read), *Breakfast Club* athlete, *Teen Wolf* varsity crowd—confident stance, not bully caricature. |
| Costume history | Cloak = attic “pilgrim game” prop; **letterman + hoodie** = era truth under the bit. |
| Pixel precedents | Earthbound **neutral teen** body (sample 4-up top-left); hood mass like **Gothic portrait hood** shrunk to 3 px **dome** (not Miguel’s brim). |
| Silhouette hook | **Hood bump** — single rounded apex center-top; no horizontal brim. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | Dark brown under-hood fringe; 2–3 px visible if hood down variant (lobby cosmetic off = same silhouette with bump) |
| **Torso** | Gray cloak `#6b7078` + `#4a4e55` fold; charcoal undertunic |
| **Legs** | Dusty brown trousers, ankle boots |
| **Accessory** | Optional **prayer cord** at wrist (1 px); keep off night mask or merge into cloak |

### Day palette (hex)

| Swatch | Hex |
| --- | --- |
| Skin | `#8d6449` |
| Cloak light / dark | `#7a808a` / `#52575f` |
| Letterman / tunic | `#6a6358` / `#4a4e55` |
| Boots | `#3d3429` |
| Hair | `#252528` |

### Silhouette test

- **Must read at night:** Smooth **arch** over head—only teen with **closed hood dome** and no horizontal brim.
- **Fail if:** Silhouette matches T08 Miguel (beanie)—beanie must be **flatter** and wider with brim hint.

### 8-player differentiation

- vs **T07 Tyler:** Marcus = **narrow** column under arch; Tyler = **broad** trapezoid.
- vs **T03 David:** David = **tall narrow** with **lanyard tail**; Marcus = compact with **rounded top only**.

---

## T02 — Keisha

| | |
| --- | --- |
| **Archetype** | **Marching band** — section leader; fixes uniforms and morale when the attic panics. |
| **Ethnicity / skin (art)** | Black; **medium** skin tone band (`#c68659` family). |
| **Pilgrim look** | **Travel coat** over **band uniform** with visible **patches** (2–3 square pixels)—mended sash, not stereotype props. |

### Design references

| Lens | Notes |
| --- | --- |
| 80s film / TV | *School of Rock* ensemble discipline, *Fame* hallway energy, Friday-night **halftime** pride—personality = dependable fixer. |
| Costume history | Patches = **marching-band repairs** + road wear; contrast **patched** vs **Brian’s** neat prep kit. |
| Pixel precedents | Striped-beanie teen (sample top-right) → stripes become **hem/patch grid**; **sharp collar** from FF Tactics **Chemist** angular lapel. |
| Silhouette hook | **Sharp collar** — outward **V** at shoulders, 2 px each side. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | Short natural hair; no hat (collar is the read) |
| **Torso** | Ochre-brown coat `#a67c52` / `#7a5a3a`; patches `#6b8f71`, `#8b6b6b` |
| **Legs** | Dark olive pants |
| **Accessory** | **Thimble** on belt (1 px dot) optional |

### Day palette (hex)

| Swatch | Hex |
| --- | --- |
| Skin | `#c68659` |
| Coat / patch | `#b8895a` / `#5d7a65` |
| Collar highlight | `#d4c4a8` |
| Pants | `#4a5244` |
| Hair | `#2a2420` |

### Silhouette test

- **Must read:** **Winged shoulders** at mid-torso—distinct from cape curve (T07) and spike hair (T06).

### 8-player differentiation

- vs **T07 Tyler:** Keisha = **angular** shoulder points; Tyler = **smooth wide arc**.
- vs **T06 Derek:** Collar at **shoulder line**; spikes at **hair line** (higher).

---

## T03 — David

| | |
| --- | --- |
| **Archetype** | **AV club / choir nerd** — runs the projector in his head; quiet until the logic breaks. |
| **Ethnicity / skin (art)** | White; **light** skin tone band (`#f0d5c4` family). |
| **Pilgrim look** | Simple cream **pilgrim robe** + **AV lanyard / ID badge** hanging center-front (stole-length vertical read). |

### Design references

| Lens | Notes |
| --- | --- |
| 80s film / TV | *Revenge of the Nerds* AV booth, *Goonies* data kid, *WarGames* terminal kid—curiosity, not punchline. |
| Costume history | Lanyard borrows **pilgrim stole** silhouette; badge is **school ID**, not religious symbol. |
| Pixel precedents | **Vertical drape** like RPG **white mage** but **narrower**; sample **red shirt** body elongated by **lanyard tail**. |
| Silhouette hook | **Tall narrow** — +2 px **lanyard tail** below hem. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | Tonsure-adjacent short dark hair (not literal tonsure—2 px dark cap) |
| **Torso** | Cream robe `#e8e0d0` / `#cfc6b5` |
| **Legs** | Same robe to ankle; bare sandal straps |
| **Accessory** | **Lanyard / ID** `#6b5b7a` hanging center-front—**critical** vertical stroke |

### Day palette (hex)

| Swatch | Hex |
| --- | --- |
| Skin | `#f0d5c4` |
| Robe | `#ebe3d4` / `#d5cbb8` |
| Lanyard | `#5c4f6e` / `#3d3550` |
| Sandal | `#8b7355` |
| Hair | `#2a2420` |

### Silhouette test

- **Must read:** **Tallest straight rectangle** + **center tail** (1–2 px wide) below knees.

### 8-player differentiation

- vs **T01 Marcus:** David **taller/narrower**, no hood dome.
- vs **T11 Brian:** David = **center lanyard tail**; Brian = **cross-chest Trapper Keeper strap** at **diagonal**.

---

## T04 — Jennifer

| | |
| --- | --- |
| **Archetype** | **Cheerleader** — pep without malice; first to rally the circle after a night kill. |
| **Ethnicity / skin (art)** | White; **medium-light** skin (`#d4a574` family). |
| **Pilgrim look** | **Cheer bow** as forehead **headband notch**; **chunky cheer sneakers** read as pilgrim boot blocks. |

### Design references

| Lens | Notes |
| --- | --- |
| 80s film / TV | *Bring It On* earnest squad (toned down), *Karate Kid* sideline energy, yearbook **spirit leader**—archetype via bow + posture, not ethnic dress-up. |
| Costume history | Bow = **80s cheer** shape language in pixel form; boots = exaggerated sole for silhouette. |
| Pixel precedents | **Link-style** forester (roles C5) cowlick optional; **headband notch** = bow knuckle; boot block ×1.5 height. |
| Silhouette hook | **Headband notch** — shallow **M** at forehead on outline. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | Feathered **80s blowout** auburn; **cheer bow** 1 px `#8b4049` |
| **Torso** | Spirit **vest** over off-white shirt under short cloak |
| **Legs** | **Chunky boots** `#3a2f28` (define silhouette at feet) |
| **Accessory** | **Waterskin** hip bump (right), 2 px |

### Day palette (hex)

| Swatch | Hex |
| --- | --- |
| Skin | `#d4a574` |
| Vest / shirt | `#a65d3f` / `#e5dcc8` |
| Headband | `#7a3540` |
| Boots | `#352a22` |
| Hair | `#6b3d2a` |

### Silhouette test

- **Must read:** Only teen with **forehead notch** + **heavy boot blocks** (wider feet).

### 8-player differentiation

- vs **T05 Lisa:** Notch is **top outline**; glasses are **mid-face voids**.
- vs **T08 Miguel:** Jennifer **tall** with **big feet**; Miguel **short wide** with beanie brim.

---

## T05 — Lisa

| | |
| --- | --- |
| **Archetype** | **Honor roll / library** — color-coded notes, trusts the card catalog more than rumors. |
| **Ethnicity / skin (art)** | East Asian; **light-medium** skin (`#e8c9a8` family). |
| **Pilgrim look** | **Round glasses**; **pen/ink-stained cuffs** on rolled sleeves; dusty blue tunic under cloak. |

### Design references

| Lens | Notes |
| --- | --- |
| 80s film / TV | *Sixteen Candles* study montage mood, *Pretty in Pink* library scenes, *The Breakfast Club* brain—**glasses + posture**, not cliché props tied to ethnicity. |
| Costume history | Spectacles as **student** read; ink cuffs = **homework** grind. |
| Pixel precedents | Undertale **1 px glasses** as **twin circles**; sample **red shirt** teen, muted librarian palette. |
| Silhouette hook | **Round frames (void)** — two **eye-level circles** in night mask. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | Neat black bob, side part |
| **Torso** | Dusty blue tunic; **ink** `#2a3a5a` at cuffs |
| **Legs** | Gray leggings |
| **Accessory** | **Glasses** `#4a4a4a` rim (accessory layer); **quill** behind ear optional |

### Day palette (hex)

| Swatch | Hex |
| --- | --- |
| Skin | `#e8c9a8` |
| Tunic | `#5a7a9a` / `#466280` |
| Ink / glasses | `#1e2840` / `#3d3d3d` |
| Leggings | `#6a6a72` |
| Hair | `#1a1a22` |

### Silhouette test

- **Must read:** **Two eye-level circles** (or paired squares if circles fail at 24 px)—unique mid-face negative space.

### 8-player differentiation

- vs **T04 Jennifer:** Cheer bow vs **eye holes**.
- vs all hooded/hatted:** Only **facial accessory** silhouette.

---

## T06 — Derek

| | |
| --- | --- |
| **Archetype** | **Punk / metalhead** — button-jacket attitude; loud music in a quiet attic. |
| **Ethnicity / skin (art)** | White; **light** skin (`#f5d1b8` family). |
| **Pilgrim look** | **Tabard** with **band buttons** (triangular chest layout); **spiky short dyed hair** under cloak edge. |

### Design references

| Lens | Notes |
| --- | --- |
| 80s film / TV | *Lost Boys* boardwalk punk, *River’s Edge* edge without gore, *This Is Spinal Tap* button culture—**hair + pins**, not uniform cliché. |
| Costume history | Buttons = **concert pins** on pilgrim tabard game-piece. |
| Pixel precedents | Roles **C1** **spiky hair** profile—copper spikes; tabard from **heraldic surcoat** minus armor. |
| Silhouette hook | **Spiky short hair** — 3–5 px **jagged crown**. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | **Spiky** copper-orange hair |
| **Torso** | White tabard over green undertunic; **pins** as 1 px triangles (day only) |
| **Legs** | Brown shorts or breeches (show ankles—youthful) |
| **Accessory** | **Pin cluster** on tabard (day); night silhouette relies on **hair only** |

### Day palette (hex)

| Swatch | Hex |
| --- | --- |
| Skin | `#f5d1b8` |
| Hair | `#d07848` / `#a85a30` |
| Tabard / tunic | `#f0ece4` / `#4a7a55` |
| Pins (day) | `#c9a227` / `#8b5a9e` / `#4a8aaa` |
| Breeches | `#6b4a35` |

### Silhouette test

- **Must read:** **Jagged top silhouette**—no hat, no hood.

### 8-player differentiation

- vs **T09 Kim:** Derek = **symmetric spikes**; Kim = **one-sided braid mass**.
- vs **T02 Keisha:** Spikes **above** ears; collar **at** shoulders.

---

## T07 — Tyler

| | |
| --- | --- |
| **Archetype** | **Lineman / protector** — volunteered for the heaviest pack; shields friends by reflex. |
| **Ethnicity / skin (art)** | Black; **medium-dark** skin (`#8d6449` family—distinct hair/mantle read from Marcus). |
| **Pilgrim look** | **Oversized letterman** as **heavy mantle** draped wide—near **Bulwark** day vibes without armor. |

### Design references

| Lens | Notes |
| --- | --- |
| 80s film / TV | *Friday Night Lights* line brotherhood, *The Breakfast Club* athlete protector arc, *Stand by Me* older-bro energy. |
| Costume history | Mantle = **letterman spread** over wool cloak; practical mass, not royalty fur. |
| Pixel precedents | Roles **C2 knight** cape **width**—strip metal; keep **cloth trapezoid** only. |
| Silhouette hook | **Wide shoulders** — top width **≥ 12 px** on 16 px core (widest teen). |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | Low black puff under mantle |
| **Torso** | **Mantle** `#4a3f55` / `#2f2838`; brown undertunic |
| **Legs** | Sturdy pants, square shoes |
| **Accessory** | **Pack strap** under mantle (subtle); optional **walking stick** off-frame |

### Day palette (hex)

| Swatch | Hex |
| --- | --- |
| Skin | `#7a5840` |
| Mantle / letterman | `#5c4f68` / `#3a3242` |
| Undertunic | `#7a6548` |
| Pants | `#3d3d42` |
| Hair | `#252528` |

### Silhouette test

- **Must read:** **Widest upper body**—trapezoid, not spike, not hood peak.

### 8-player differentiation

- vs **T02 Keisha:** Smooth **width** vs **angular collar**.
- vs **T08 Miguel:** Tyler **tall-wide shoulders**; Miguel **low-wide stance** (mass at hips/feet).

---

## T08 — Miguel

| | |
| --- | --- |
| **Archetype** | **Skater** — easy grin, tired feet; treats the sanctum like another parking-lot hangout. |
| **Ethnicity / skin (art)** | Latino; **medium** skin (`#e0b090` family). |
| **Pilgrim look** | **Knit beanie**; **deck loop** on bedroll pack (rear silhouette bump); forest-green tunic. |

### Design references

| Lens | Notes |
| --- | --- |
| 80s film / TV | *Back to the Future* skate kid adjacent, *Stand by Me* wanderer, *Gleaming the Cube* deck culture—**beanie + stance**, not ethnic costume. |
| Costume history | Beanie = **80s skater** watch cap; loop = **deck straps** on pack. |
| Pixel precedents | Striped-beanie teen → **solid cap + brim hint**; **short wide** Stardew-scale chibi. |
| Silhouette hook | **Short wide stance** + **flat brim** + **rear pack loop**. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | **Beanie** `#6b5a4a`; minimal side hair |
| **Torso** | Green tunic (roles sample C5 **forest** palette family) |
| **Legs** | Short inseam—**wider stance** (feet +1 px apart vs default) |
| **Accessory** | **Staff loop** on pack—curved **D** on back-right silhouette |

### Day palette (hex)

| Swatch | Hex |
| --- | --- |
| Skin | `#e0b090` |
| Cap | `#7a6a58` / `#544838` |
| Tunic | `#3d7a4a` / `#2d5a38` |
| Pack | `#6a5038` |
| Boots | `#2a2420` |

### Silhouette test

- **Must read:** **Low center of mass**—wide feet, **horizontal brim**, optional **rear hook**.

### 8-player differentiation

- vs **T01 Marcus:** Beanie = **brim line** + **low**; hoodie = **central dome**.
- vs **T04 Jennifer:** Miguel **shorter/wider**; Jennifer **boot emphasis**, not stance width.

---

## T09 — Kim

| | |
| --- | --- |
| **Archetype** | **New wave / drama** — superstitious romantic; trades backstage rumors for safety. |
| **Ethnicity / skin (art)** | Korean American; **light-medium** skin (`#f2c9a8` family). |
| **Pilgrim look** | **Side braid** with **friendship pins / locker charms** (day beads)—asymmetrical **80s new-wave** hair mass. |

### Design references

| Lens | Notes |
| --- | --- |
| 80s film / TV | *Pretty in Pink* Andie mood (hair shape, not costume copy), *Valley Girl* theater kid, *Heathers* drama club toned to earnest—**braid + pins** as personality. |
| Costume history | Pins = **locker/friendship** tokens, not religious or ethnic dress codes. |
| Pixel precedents | Sample **blue bob** teen → **one long side braid** + bead dots; roles **C6** asymmetry logic. |
| Silhouette hook | **Asymmetrical hair** — +2 px bulge **one side**. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | **Side braid** with token bumps (beads = 1 px dots day-only) |
| **Torso** | Lavender-gray smock |
| **Legs** | Soft boots |
| **Accessory** | **Braided tokens** (merge into hair layer for export) |

### Day palette (hex)

| Swatch | Hex |
| --- | --- |
| Skin | `#f2c9a8` |
| Hair | `#2a2428` / `#1a1820` |
| Smock | `#9a8aaa` / `#7a6a88` |
| Tokens (day) | `#c9a030` / `#b85a5a` |
| Boots | `#4a4048` |

### Silhouette test

- **Must read:** Only teen with **lopsided head/hair mass** (not spike crown, not hood center).

### 8-player differentiation

- vs **T06 Derek:** Braid **one side**; spikes **symmetric top**.
- vs **T12 Stephanie:** Kim = **hair asymmetry**; Stephanie = **center chest** (hidden at night—differentiate by **hair** when both present).

---

## T10 — Angela

| | |
| --- | --- |
| **Archetype** | **Tough athlete** — field-hockey / track captain; cracked knuckles from rope drills and arguments. |
| **Ethnicity / skin (art)** | Black; **medium** skin (`#c8825a` family). |
| **Pilgrim look** | **Fingerless gloves**; habitual **hands on hips** idle (elbows out). |

### Design references

| Lens | Notes |
| --- | --- |
| 80s film / TV | *Aliens* Vasquez **stance** (not uniform copy), *A League of Their Own* grit, *G.I. Jane* attitude without military dress—**pose + gloves**. |
| Costume history | Work gloves on road crew; akimbo = **captain** read on the rug. |
| Pixel precedents | Battle RPG **32×32** akimbo idle; **elbows out** 1 px each side. |
| Silhouette hook | **Hands on hips** — waist **void** + **elbow points**. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | Short cropped waves |
| **Torso** | Brick-red doublet, no mantle |
| **Legs** | Standard trousers |
| **Accessory** | **Gloves** `#3a3a40`; **pose** is part of torso/arm layer |

### Day palette (hex)

| Swatch | Hex |
| --- | --- |
| Skin | `#c8825a` |
| Doublet | `#9a4540` / `#6e3028` |
| Gloves | `#353540` |
| Pants | `#4a4e55` |
| Hair | `#2e2420` |

### Silhouette test

- **Must read:** **Hourglass cut-in at waist** from akimbo—unique negative space.

### 8-player differentiation

- vs **T07 Tyler:** Angela **narrow waist**, elbows out; Tyler **solid trapezoid**.
- Pool-only in some deals—still ship; must pass silhouette when drawn in **8-seat** matches.

---

## T11 — Brian

| | |
| --- | --- |
| **Archetype** | **Preppy / debate** — dutiful; memorized the rulebook before the attic game started. |
| **Ethnicity / skin (art)** | White; **light** skin (`#ebc9a8` family). |
| **Pilgrim look** | **Trapper Keeper / binder** on **diagonal strap** across chest; neat parted hair. |

### Design references

| Lens | Notes |
| --- | --- |
| 80s film / TV | *The Breakfast Club* Brian, *Pretty in Pink* Blane prep read, *Say Anything* earnest scholar—**strap + tidy tunic**. |
| Costume history | Satchel = **school binder** on pilgrimage strap metaphor. |
| Pixel precedents | Sample wide-hat teen—Brian uses **diagonal strap** not hat; messenger-bag pixel line. |
| Silhouette hook | **Strap line** — single **diagonal** shoulder to hip (1 px). |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | Simple center-part brown hair (no hat) |
| **Torso** | Forest green tunic `#4e9a92` family |
| **Legs** | Dark boots |
| **Accessory** | **Satchel** on hip + **strap** across chest |

### Day palette (hex)

| Swatch | Hex |
| --- | --- |
| Skin | `#ebc9a8` |
| Tunic | `#4a9088` / `#357068` |
| Strap / satchel | `#5a4030` / `#3a2818` |
| Boots | `#433327` |
| Hair | `#5a4033` |

### Silhouette test

- **Must read:** **One diagonal** across torso (only linear cross-body element).

### 8-player differentiation

- vs **T03 David:** Brian = **diagonal**; David = **vertical center tail**.
- vs **T12 Stephanie:** Strap **crosses**; Stephanie emblem **hidden at night**—day only conflict.

---

## T12 — Stephanie

| | |
| --- | --- |
| **Archetype** | **Goth / alt lit** — ironic edge; smuggled a **banned paperback** “for research.” |
| **Ethnicity / skin (art)** | White; **light-medium** skin (`#d9b896` family). |
| **Pilgrim look** | Subtle **central patch/emblem** on tabard (occult-meets-yearbook mashup)—**ironic** pilgrim. |

### Design references

| Lens | Notes |
| --- | --- |
| 80s film / TV | *Beetlejuice* Lydia mood (palette, not likeness), *The Craft* prelude energy, *Heathers* dark poet—**fringe + emblem**, not ethnic goth costume. |
| Costume history | Outer respectable cloak; inner **contraband** read—emblem tease, not Coven reveal. |
| Pixel precedents | Share green/brown family with Brian but **no satchel**; emblem = **small oval** chest (day). |
| Silhouette hook | **Central emblem** (day); **hidden at night**—night ID = **fringe block** + **scalloped hem** optional. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | Dark bangs, straight fringe ( **rounded hem** on tunic pairs for night) |
| **Torso** | Charcoal tabard over muted teal; **emblem** on accessory layer (omit in `*_night.png`) |
| **Legs** | Standard |
| **Accessory** | **Chapbook** tucked at belt (1 px bump, day); emblem **off** at night |

### Day palette (hex)

| Swatch | Hex |
| --- | --- |
| Skin | `#d9b896` |
| Tabard | `#484850` / `#2e2e36` |
| Emblem (day) | `#7a5a8a` |
| Teal undertunic | `#3a6868` |
| Hair | `#1e1e28` |

### Silhouette test

- **Day:** Chest **oval** (do not rely on for night).
- **Night:** **Fringe block** + optional **scalloped tunic bottom**—must not match T05 circles or T03 tail.

### 8-player differentiation

- vs **T11 Brian:** No diagonal strap; if both in pool, Stephanie **shorter fringe** vs Brian **center-part symmetry**.
- **Design intent:** Night parity—Stephanie must not leak **purple Coven** in emblem color; emblem stripped in export.

---

## Roster matrix (quick QA)

| ID | Name | Archetype | Night key shape | Hair / hat | Accessory (day) | Skin tone band |
| --- | --- | --- | --- | --- | --- | --- |
| T01 | Marcus | Jock | Hood dome | Hoodie under cloak | Letterman cuff | Medium-dark |
| T02 | Keisha | Band | Collar V | Short natural | Patches | Medium |
| T03 | David | AV nerd | Vertical tail | Short dark | Lanyard | Light |
| T04 | Jennifer | Cheer | Forehead notch | Blowout + bow | Waterskin | Medium-light |
| T05 | Lisa | Honor roll | Eye voids | Bob | Glasses | Light-medium |
| T06 | Derek | Punk | Spike crown | Spiky dyed | Band buttons | Light |
| T07 | Tyler | Lineman | Wide mantle | Under mantle | Pack strap | Medium-dark |
| T08 | Miguel | Skater | Cap + wide feet | Beanie | Deck loop | Medium |
| T09 | Kim | New wave | Asym braid | Side braid | Pins | Light-medium |
| T10 | Angela | Athlete | Akimbo waist | Cropped | Gloves | Medium |
| T11 | Brian | Preppy | Diagonal strap | Parted | Trapper Keeper | Light |
| T12 | Stephanie | Goth | Fringe / hem* | Bangs | Emblem† | Light-medium |

\*Night: no emblem. †Day-only detail.

---

## Reference sample → teen mapping

| `pixel-teens-sample` position | Primary teen direction | Secondary |
| --- | --- | --- |
| Top-left, red shirt / teal pants | **T04 Jennifer** (body proportions) | Wayfarer palette swap base |
| Top-right, striped beanie / purple | **T02 Keisha** (patch coat energy) | Cap stripped → **T08 Miguel** variant |
| Bottom-left, blue hair / yellow shorts | **T09 Kim** (hair volume) | Hair recolor for other ids |
| Bottom-right, wide hat / green tunic | **T11 Brian** / **T12 Stephanie** | Brian = strap; Stephanie = no hat, emblem |

| `pixel-roles-sample` archetype | Borrow for teens (day) | **Do not** use on teens |
| --- | --- | --- |
| C1 spiky blond | **T06** hair shape | Red hero vest literal |
| C2 helm + cape | **T07** mantle width only | Helm |
| C3 witch hat | — | Hat / robes |
| C4 ninja mask | — | Mask (reserved Acolyte night) |
| C5 green tunic + buckle | **T08 Miguel** tunic palette | Cowlick → use on Jennifer if needed |
| C6 elf gown | **T09** asymmetry logic | Ears, gown |

---

## Deliverables per teen

```text
art/teens/T##_day.png
art/teens/T##_night.png
```

Metadata per [`character-design.md`](../../character-design.md) (`teen_id`, `feet_px`, `silhouette_key`).

**Checklist:** 12/12 pass silhouette at 24 px · 2+ skin tones · no night emblem/leak · feet on circle anchor.