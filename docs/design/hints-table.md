# Seer & Confessor hints table

Authoritative copy lives in `packages/shared/src/seer-hints.ts`. **Seer** and **Confessor** both call `nextSeerHint(roleId, rotation)`; each consult cycles hint 1 → 2 → 3 → 1 per target **role id** (not per seat). Player-facing briefing copy: [role-player-briefings.md](./role-player-briefings.md).

**Gibberish roles:** `herbalist`, `witch`, and `nymph` return garbled lines (Seer cannot read them reliably). All other roles below are readable.

| role_id | display name | readable? | hint 1 | hint 2 | hint 3 | notes |
| --- | --- | --- | --- | --- | --- | --- |
| `wayfarer` | Wayfarer | yes | Dust on their boots — a pilgrim road, nothing sharper. | They watch the fire like everyone else. | No omen clings to them; ordinary conscience. | |
| `doubter` | Doubter | yes | They flinch when the Cantor speaks — still, only road dust. | A skeptic's glare, not a hex. | They swear this is only a story. Believe the swear, not the storm. | |
| `herbalist` | Sister of Salves | no | ░▒▓█▓▒░ … vials hum sideways … ░▒▓ | ⌇⌇ the salves spell nothing you can read ⌇⌇ | ¤¤¤ sister-of-??? ¤¤¤ | Gibberish |
| `seer` | Seer | yes | Eyes that have already looked elsewhere. | Crystal-breath; another mirror in the circle. | Vision washes over them — reader, not read. | |
| `witch` | Witch | no | ✦✧✦ cauldron static ✦✧✦ not even the moon knows ✦✧✦ | ⟨⟨⟨ forbidden syllables ⟨⟨⟨ | ▓▒░ … green fire eats the name … ░▒▓ | Gibberish |
| `nymph` | Nymph | no | ~*~ glamour tangled ~*~ | ☽…☾ the circle laughs in perfume ☾…☽ | ∿∿∿ siren scrape ∿∿∿ | Gibberish |
| `hex_thief` | Hex Snatcher | yes | A hand closes over someone else's prayer — stolen mid-breath. | Shadow-hooks from the knuckles; another's working goes slack. | They snatch at charms like purse-strings; the night skips a beat. | Coven tone |
| `bulwark` | Bulwark | yes | Broad shoulders; ward-stones in their stance. | They stand as if the room leaned on them. | Shield-heart — protector, not predator. | |
| `matriarch` | Coven Mother | yes | A veil speaks before they do — silence rides their blessing. | Regal patience with thorns beneath; your voice would kneel. | The ring stills when their glance lands — mother of quiet. | Coven tone |
| `black_scribe` | Black Ledger Scribe | yes | Ink runs backward from their fingertips; secrets already filed. | A ledger only they can read; your name is scored in it. | Floating script curls behind their eyes — archivist of guilt. | Coven tone |
| `false_witness` | False Witness | yes | Their testimony wears a mask — smudged at the edges. | They point with a borrowed outrage; the story is costume. | Bookshelf shadow; oaths bend when they swear them. | Coven tone |
| `mad_prophet` | Mad Prophet | yes | Prophecy with teeth — not the choir you expect. | Jagged halo; slaughter without consensus. | They answer to a different thunder; the knife moves alone. | Coven tone |
| `mourning_witch` | Mourning Witch | yes | Grief like barbed wire; they spare only the simplest heart. | Veil and thorn — mercy for road dust, none for brocade. | Hearth-smoke mourns through them; wrath with a filter. | Coven tone |
| `mesmerist` | Circle Mesmerist | yes | Spiral patience; tomorrow's tally may not be yours. | Rug-deep gaze; strings tied to the ballot. | Eyes that count twice — perfume and puppet-thread. | Coven tone |
| `witchfinder` | Witch Hunter | yes | A Witch Hunter's stare — hunter, not hunted. | Relic iron; one shot in the dark. | Their vote will ride alone when the second sun rises. | |
| `elder` | Elder | yes | Scales in their sleeves; judgment counts double. | Gray patience; the vote bends toward them. | An old road knows which way guilt runs. | |
| `binder` | Stockade Binder | yes | Manacles click in their shadow. | Stockade ink on their cuffs. | They measure chains, not cauldrons. | |
| `confessor` | Confessor | yes | Gold-quiet aura; truth asked, not taken. | They lean close — and show their own face. | Confession door ajar; secrets trade both ways. | |
| `constable` | Minister | yes | Iron prayer on their breath — law, not craft. | The Minister hunts; the night does not name them witch. | A badge's weight; justice walks with them. | |
| `two_witness` | Two-by-Two Witness | yes | Two threads in their fingers; they compare whispers. | Gossip-saint; truth by pairs. | They point twice before they trust once. | |
| `pretender` | False Convert | yes | Coven-shaped dreams that aren't quite yours. | A pilgrim mask with wax at the edges. | They almost smell like the cauldron. | Trap pilgrim |
| `lone_heretic` | Lone Heretic | yes | A third creed stitched in private — neither pew nor inner ring. | They hunger for the cliff edge: half the town ash, half spared. | Lonely heresy; victory in the wreckage between banners. | Neutral |
| `rival` | Rival Cultist | yes | Another altar's ash on their cuffs — hunger beside hunger. | Second sigil; a cult that does not share your candle. | They plot a rival extinguishing; the dark may strike twice. | Neutral evil |