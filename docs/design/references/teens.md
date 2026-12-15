# Witch Hunt — Teen Design References (T01–T12)

Cosmetic **pilgrim youth** avatars for the attic circle. Same sprite by day; exported `teen_id_night` silhouette for all other clients after lights-out.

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

Lobby minimum **6**; matchmaking often **8–11**. When only **eight** teens sit, these silhouette keys must never collide:

| Priority shape | Teen(s) | Must read as |
| --- | --- | --- |
| **Hood dome** | T01 Riley | Rounded peak, no brim |
| **Sharp collar wings** | T02 Jules | Shoulder-level V-notch |
| **Vertical drape** | T03 Sam | Single tall column (+ scarf tail) |
| **Forehead notch** | T04 Quinn | Thin band + boot block |
| **Round void (glasses)** | T05 Avery | Eye-level circles (empty at night) |
| **Top spikes** | T06 Casey | Jagged hair crown |
| **Wide cape arc** | T07 Morgan | Trapezoid shoulders |
| **Low cap + pack bump** | T08 River | Short wide stance, rear loop |

Teens **T09–T12** stay in the full **12** cosmetic pool; if a lobby rolls 9+, add **asym braid**, **hips-akimbo**, **diagonal strap**, **(hidden) chest oval**—see per-teen notes.

**Anti-pairing checklist (art QA):** Do not ship if any pair passes silhouette test only by **hue** (Riley hood vs River cap both “round top” → offset cap with **flat brim**; Morgan wide vs Jules collar both “wide shoulders” → collar is **angular**, mantle is **curved**).

---

## T01 — Riley

| | |
| --- | --- |
| **Vibe** | Soft-spoken skeptic; always half a step behind the group, listening for lies. |
| **Pilgrim look** | Charcoal **gray cloak** over undyed tunic; hood usually up but not hiding the face—doubt, not stealth. |

### Design references

| Lens | Notes |
| --- | --- |
| Costume history | Medieval **travel cloak** (short mantle, wool); neutral pilgrim drab—not Benedictine black. |
| Pixel precedents | Earthbound-style **neutral teen** (sample 4-up top-left) for body; cloak mass like a **Gothic PC portrait hood** shrunk to 3 px bump. |
| Silhouette hook | **Hood bump** — single rounded apex center-top; no brim line. |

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
| Skin | `#e8b896` |
| Cloak light / dark | `#7a808a` / `#52575f` |
| Tunic | `#6a6358` |
| Boots | `#3d3429` |
| Hair | `#3a2e28` |

### Silhouette test

- **Must read at night:** Smooth **arch** over head—only teen with **closed hood dome** and no horizontal brim.
- **Fail if:** Silhouette matches T08 (cap)—cap must be **flatter** and wider.

### 8-player differentiation

- vs **T07 Morgan:** Riley = **narrow** column under arch; Morgan = **broad** trapezoid.
- vs **T03 Sam:** Sam = **tall narrow** with **hanging scarf tail**; Riley = compact with **rounded top only**.

---

## T02 — Jules

| | |
| --- | --- |
| **Vibe** | Practical fixer; jokes through frayed hems and keeps everyone moving. |
| **Pilgrim look** | **Travel coat** with visible **patches** (2–3 square pixels); road-worn but cared-for. |

### Design references

| Lens | Notes |
| --- | --- |
| Costume history | **Mending** on wool coats; pilgrimage “second best” garment; contrast **repaired** vs **Eden’s** neat kit. |
| Pixel precedents | **Striped beanie** teen (sample top-right) → translate stripes to **coat hem** or **patch grid**, not necessarily hat; **sharp collar** from FF Tactics **Chemist** coat angular lapel. |
| Silhouette hook | **Sharp collar** — outward **V** at shoulders, 2 px each side. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | Short dusty blond; no hat (collar is the read) |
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
| Hair | `#c9b078` |

### Silhouette test

- **Must read:** **Winged shoulders** at mid-torso—distinct from cape curve (T07) and spike hair (T06).

### 8-player differentiation

- vs **T07 Morgan:** Jules = **angular** shoulder points; Morgan = **smooth wide arc**.
- vs **T06 Casey:** Collar at **shoulder line**; spikes at **hair line** (higher).

---

## T03 — Sam

| | |
| --- | --- |
| **Vibe** | Devout, quiet; counts breaths when the attic goes still. |
| **Pilgrim look** | Long **prayer scarf** (stole-length) over simple cream robe—almost altar-server modest. |

### Design references

| Lens | Notes |
| --- | --- |
| Costume history | Narrow **stole / scarf** on lay pilgrims; echoes **prayer shawl** without clergy ownership. |
| Pixel precedents | **Vertical drape** like RPG **white mage** skirt but **narrower**; sample hero **red shirt** proportions for base body, elongated by scarf. |
| Silhouette hook | **Tall narrow** — total height uses +2 px scarf tail below hem. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | Tonsure-adjacent short dark hair (not literal tonsure—2 px dark cap) |
| **Torso** | Cream robe `#e8e0d0` / `#cfc6b5` |
| **Legs** | Same robe to ankle; bare sandal straps |
| **Accessory** | **Prayer scarf** `#6b5b7a` hanging center-front—**critical** vertical stroke |

### Day palette (hex)

| Swatch | Hex |
| --- | --- |
| Skin | `#f0d5c4` |
| Robe | `#ebe3d4` / `#d5cbb8` |
| Scarf | `#5c4f6e` / `#3d3550` |
| Sandal | `#8b7355` |
| Hair | `#2a2420` |

### Silhouette test

- **Must read:** **Tallest straight rectangle** + **center tail** (1–2 px wide) below knees.

### 8-player differentiation

- vs **T01 Riley:** Sam **taller/narrower**, no hood dome.
- vs **T11 Eden:** Both vertical straps—Sam = **center scarf tail**; Eden = **cross-chest satchel strap** at **diagonal**.

---

## T04 — Quinn

| | |
| --- | --- |
| **Vibe** | Trail-leader energy; first to kick dust off the rug, last to sit. |
| **Pilgrim look** | **Worn headband**; **scuffed road boots** (thick sole pixels). |

### Design references

| Lens | Notes |
| --- | --- |
| Costume history | **Headband / fillet** on travelers; heavy **walking boots** on pilgrimage routes. |
| Pixel precedents | **Link-style** forester (roles sample C5) **cowlick** optional—here use **headband notch** instead of hair spike; boot block like sample **black shoe** mass ×1.5 height. |
| Silhouette hook | **Headband notch** — shallow **M** or gap at forehead on outline. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | Messy auburn; **headband** 1 px `#8b4049` |
| **Torso** | Rust travel vest over off-white shirt |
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

- vs **T05 Avery:** Notch is **top outline**; glasses are **mid-face voids**.
- vs **T08 River:** Quinn **tall** with **big feet**; River **short wide** with cap brim.

---

## T05 — Avery

| | |
| --- | --- |
| **Vibe** | Scribe’s kid; annotates everything, trusts ink more than oaths. |
| **Pilgrim look** | **Spectacles**; **ink-stained cuffs** on rolled sleeves. |

### Design references

| Lens | Notes |
| --- | --- |
| Costume history | Portable **writing kit** culture; spectacles as status + study (17–19 c. travelers). |
| Pixel precedents | Undertale-style **1 px glasses** as **twin circles**; body from sample **red shirt** teen, muted for librarian traveler. |
| Silhouette hook | **Round frames (void)** — cut **2 circular negatives** at eye row in night mask (export as filled + artist verifies voids read). |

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

- vs **T04 Quinn:** Forehead band vs **eye holes**.
- vs all hooded/hatted:** Only **facial accessory** silhouette.

---

## T06 — Casey

| | |
| --- | --- |
| **Vibe** | Shrine-hopping enthusiast; collects pins, stories, and grudges. |
| **Pilgrim look** | **Tabard** with **three shrine pins** (triangular layout on chest); **spiky short hair**. |

### Design references

| Lens | Notes |
| --- | --- |
| Costume history | **Pilgrim badges / signs** on hats and cloaks (Santiago scallop simplified to pixels). |
| Pixel precedents | Roles sample **C1 blond hero** **spiky hair** profile—non-blond, shorter spikes; tabard from **heraldic surcoat** minus armor read. |
| Silhouette hook | **Spiky short hair** — 3–5 px **jagged crown** (highest contrast at top edge). |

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

- vs **T09 Skye:** Casey = **symmetric spikes**; Skye = **one-sided braid mass**.
- vs **T02 Jules:** Spikes **above** ears; collar **at** shoulders.

---

## T07 — Morgan

| | |
| --- | --- |
| **Vibe** | Big-sibling energy; volunteered to carry the heaviest pack. |
| **Pilgrim look** | **Heavy pilgrim mantle** draped wide over both shoulders—near **Bulwark** day vibes without armor. |

### Design references

| Lens | Notes |
| --- | --- |
| Costume history | **Mantle / cope**-like wool wrap on long roads; practical weight, not nobility fur. |
| Pixel precedents | Roles sample **C2 knight** cape **width**—strip metal; keep **cloth trapezoid** only. |
| Silhouette hook | **Wide shoulders** — top width **≥ 12 px** on 16 px core (widest pilgrim). |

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
| Skin | `#8d6449` |
| Mantle | `#5c4f68` / `#3a3242` |
| Undertunic | `#7a6548` |
| Pants | `#3d3d42` |
| Hair | `#252528` |

### Silhouette test

- **Must read:** **Widest upper body**—trapezoid, not spike, not hood peak.

### 8-player differentiation

- vs **T02 Jules:** Smooth **width** vs **angular collar**.
- vs **T08 River:** Morgan **tall-wide shoulders**; River **low-wide stance** (mass at hips/feet).

---

## T08 — River

| | |
| --- | --- |
| **Vibe** | Easy grin, tired feet; treats the sanctum like another camp on the road. |
| **Pilgrim look** | **Wool cap**; **staff loop** on bedroll pack (rear silhouette bump). |

### Design references

| Lens | Notes |
| --- | --- |
| Costume history | **Monmouth cap** / wool watch cap—common traveler headwear. |
| Pixel precedents | Sample **striped beanie** teen → use **solid cap + brim hint**; **short wide** chibi like **Stardew** farmer child scale. |
| Silhouette hook | **Short wide stance** + **flat cap brim** + **pack loop** rear bump. |

### Layer breakdown

| Layer | Content |
| --- | --- |
| **Hair / hat** | **Wool cap** `#6b5a4a`; minimal side hair |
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

- vs **T01 Riley:** Cap = **brim line** + **low**; hood = **central dome**.
- vs **T04 Quinn:** River **shorter/wider**; Quinn **boot emphasis**, not stance width.

---

## T09 — Skye

| | |
| --- | --- |
| **Vibe** | Superstitious romantic; trades saint stories for safety. |
| **Pilgrim look** | **Saint’s tokens** braided into **asymmetrical** side braid. |

### Design references

| Lens | Notes |
| --- | --- |
| Costume history | **Badge ribbons**, braided **offerings**; folk Catholic road piety simplified. |
| Pixel precedents | Sample **blue bob** teen (bottom-left) → shift to **one long side braid** + **token beads** (day); roles **C6 elf** **ear/horizontal hair** logic for **asymmetry**. |
| Silhouette hook | **Asymmetrical hair** — mass **left OR right** (+2 px bulge one side). |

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
| Hair | `#4a6a8a` / `#355a72` |
| Smock | `#9a8aaa` / `#7a6a88` |
| Tokens (day) | `#c9a030` / `#b85a5a` |
| Boots | `#4a4048` |

### Silhouette test

- **Must read:** Only teen with **lopsided head/hair mass** (not spike crown, not hood center).

### 8-player differentiation

- vs **T06 Casey:** Braid **one side**; spikes **symmetric top**.
- vs **T12 Blair:** Skye = **hair asymmetry**; Blair = **center chest** (hidden at night—differentiate by **hair** when both present).

---

## T10 — Phoenix

| | |
| --- | --- |
| **Vibe** | Defiant; cracked knuckles from rope-work and arguments. |
| **Pilgrim look** | **Gloves**; habitual **hands on hips** pose (idle frame). |

### Design references

| Lens | Notes |
| --- | --- |
| Costume history | **Work gloves** on wagon crews; stance reads confidence, not nobility. |
| Pixel precedents | Hero **akimbo** pose from battle RPG **32×32** idle; keep **elbows out** 1 px each side for silhouette. |
| Silhouette hook | **Hands on hips** — **triangular void** at waist + **elbow points**. |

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

- vs **T07 Morgan:** Phoenix **narrow waist**, elbows out; Morgan **solid trapezoid**.
- Less critical in **8-seat** if not picked—still ship for **9–12** lobbies.

---

## T11 — Eden

| | |
| --- | --- |
| **Vibe** | Dutiful; memorized the route psalms before leaving home. |
| **Pilgrim look** | **Scripture satchel** with **diagonal strap** across chest. |

### Design references

| Lens | Notes |
| --- | --- |
| Costume history | **Girdle book** / **satchel** for scripture on pilgrimage. |
| Pixel precedents | Sample **wide hat + green tunic** (bottom-right)—Eden uses **satchel strap** instead of hat as primary read; **strap line** like **Messenger bag** diagonal in modern pixel games. |
| Silhouette hook | **Strap line** — **single diagonal** from shoulder to opposite hip (1 px). |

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

- vs **T03 Sam:** Eden = **diagonal**; Sam = **vertical center tail**.
- vs **T12 Blair:** Strap **crosses**; Blair emblem **hidden at night**—day only conflict.

---

## T12 — Blair

| | |
| --- | --- |
| **Vibe** | Ironic edge; smuggled a **forbidden chapbook** “for research.” |
| **Pilgrim look** | Subtle **central emblem** on tabard (occult-meets-saint mashup)—**ironic** pilgrim. |

### Design references

| Lens | Notes |
| --- | --- |
| Costume history | **Hidden texts** on road; outer **respectable pilgrim**, inner **contraband**—emblem is tease, not Coven reveal. |
| Pixel precedents | Sample **wide brim pilgrim**—Blair can share **green/brown** family with Eden but **no satchel**; emblem = **small oval** on chest (day). |
| Silhouette hook | **Central emblem** — **oval at sternum** (day); **hidden at night** per [`roles.md`](../../roles.md)—night ID = **slightly shorter hair fringe** + **plain tunic** (unique **rounded bottom hem** optional). |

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

- vs **T11 Eden:** No diagonal strap; if both in 12-seat, Blair **shorter fringe** vs Eden **center part symmetry**.
- **Design intent:** Night parity—Blair must not leak **purple Coven** in emblem color; emblem stripped in export.

---

## Roster matrix (quick QA)

| ID | Night key shape | Hair / hat | Accessory (day) | Skin tone band |
| --- | --- | --- | --- | --- |
| T01 | Hood dome | Hood | Cord | Light |
| T02 | Collar V | Short blond | Thimble | Medium |
| T03 | Vertical tail | Short dark | Scarf | Light |
| T04 | Forehead notch | Headband | Waterskin | Medium |
| T05 | Eye voids | Bob | Glasses | Light |
| T06 | Spike crown | Spiky | Pins | Light |
| T07 | Wide mantle | Under mantle | Strap | Medium-dark |
| T08 | Cap + wide feet | Wool cap | Staff loop | Light |
| T09 | Asym braid | Braid | Tokens | Light |
| T10 | Akimbo waist | Cropped | Gloves | Medium |
| T11 | Diagonal strap | Parted | Satchel | Light |
| T12 | Fringe / hem* | Bangs | Emblem† | Light-medium |

\*Night: no emblem. †Day-only detail.

---

## Reference sample → teen mapping

| `pixel-teens-sample` position | Primary teen direction | Secondary |
| --- | --- | --- |
| Top-left, red shirt / teal pants | **T04 Quinn** (body proportions) | Wayfarer palette swap base |
| Top-right, striped beanie / purple | **T02 Jules** (patch coat energy) | Cap stripped → **T08** variant palette |
| Bottom-left, blue hair / yellow shorts | **T09 Skye** (hair volume) | Hair recolor for other ids |
| Bottom-right, wide hat / green tunic | **T11 Eden** / **T12 Blair** | Eden = strap; Blair = no hat, emblem |

| `pixel-roles-sample` archetype | Borrow for teens (day) | **Do not** use on teens |
| --- | --- | --- |
| C1 spiky blond | **T06** hair shape | Red hero vest literal |
| C2 helm + cape | **T07** mantle width only | Helm |
| C3 witch hat | — | Hat / robes |
| C4 ninja mask | — | Mask (reserved Acolyte night) |
| C5 green tunic + buckle | **T08** tunic palette | Cowlick → use on Quinn if needed |
| C6 elf gown | **T09** asymmetry logic | Ears, gown |

---

## Deliverables per teen

```text
art/teens/T##_day.png
art/teens/T##_night.png
```

Metadata per [`character-design.md`](../../character-design.md) (`teen_id`, `feet_px`, `silhouette_key`).

**Checklist:** 12/12 pass silhouette at 24 px · 2+ skin tones · no night emblem/leak · feet on circle anchor.