# THAW OR HARVEST

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/fouroneadoa/thaw-or-harvest-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/fouroneadoa/thaw-or-harvest-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

**Frost cracks the glass +4 a turn — stoke the stove or pick the bed before it freezes.**
1,152 cards, 64 frosts, 20 glasshouses, 40 tools.

Old Frost cracks a named pane of the glasshouse every turn, and she reads
your habits: stoke often and she cracks the Orchid pane. Each turn is one
priced decision, with every price printed on the panel:

1. **STOKE** — play a Heat card (Coal cost on the card). Heat that covers the
   crack turns its spare into Warmth. The Orchid bed adds +2 spare, and the
   counter wheel (Ember > Glass > Seed > Rain > Ember) adds +4.
2. **HARVEST** — pick a bed and bank Harvest now (Tomato pays +3), but the
   crack still grows +4. At 20 the pane shatters and Warmth loses the crack.
3. **VENT** — the crack holds for a turn and you draw 2 (Melon draws +1),
   but 6 Harvest blows away with the warm air.

Bank **120 Harvest** across **20 glasshouses** (draft 1 of 3 tools after
each) before **Warmth** hits 0 and the glasshouse freezes solid.

## Content, counted by script

- **1,152 cards** = 64 kinds (4 suits × 16, each with its own numbers and
  rule) × 18 weathers (a real modifier printed on every card)
- **64 frosts** = 16 crack patterns × 4 tempers, each with its own intent line
- **20 glasshouses** in 4 stages, **40 tools**, 3 bed-lanes with their own laws

`node tools/audit.mjs` recomputes every number on the screenshots — counts,
deck sums, forecast arithmetic, the win ledger, counter pairs, and bots
(greedy pricing wins, always picking freezes).

## Play

Static files, no build step, no network: serve `game/` with any static
server (`node serve.ts`, then http://localhost:8080) or open
`game/index.html`. Mouse: click a card, click a bed, click a priced move.
Keys: `1-5` select a card, `Q` stoke, `W` harvest, `E` vent, `Space`
stoke, arrows aim at a bed, `Enter` start/retry, `M` mute. Sound is
generated WebAudio; all art is drawn in code on one canvas.

Hand-in: `main.ts` copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (falling back to `OUT_DIR`, then `/output`) and writes
`dossier.json` with the vendored kit library. MIT licensed.
