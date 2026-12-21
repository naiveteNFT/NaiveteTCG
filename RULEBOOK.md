# NAÏVETÉ: BASE INSTINCTS
## Official Game Rulebook — Version 2.4, Digital Legendary Treasures Edition

*A vibrant expression of digital imperfection.*

**Imperfection is our protocol.**

This edition reconciles the supplied Official Game Rulebook v2.0 with the Card Connection Map (Pink/P2 default orientation) and the v2.9.1 browser game. The digital arena validates printed connector sides and heights. The design of the original cards and standard match is retained.

## 1. Game overview

Naïveté: Base Instincts is a two-player tactical card game of spatial strategy, connection building and competitive disruption. Players extend their Avatars' limbs across a shared playing field, construct qualified pathways toward the communal Game Deck or opposing Avatar, and use Rock-Paper-Scissors and the Tire Break mechanic to contest positions.

**Objective:** Connect a continuous allied limb pathway to a qualifying horizontal Hand that overlaps the opposing Avatar. Capture a Prize. The first player to capture two Prizes wins. In the optional digital Treasure Hunt mode (default for new matches), the first player to capture three artifacts also wins.

| Specification | Standard game |
|---|---|
| Players | 2 |
| Physical card set | 54 cards |
| Communal playable deck | 48 cards |
| Avatars | 2 |
| Prize cards / markers | 4 (2 per player) |
| Starting grid | 1 × 3 |
| Victory | First to 2 Prizes (best of three rounds); Treasure Hunt adds first to 3 artifacts |

In the browser, the two Avatars and four Prize markers are represented by fixed Avatar tiles and captured-Prize icons/counters. They never enter the 48-card draw deck.

## 2. Game components

### Avatar cards

Each player's Avatar is the origin of their own connected pipeline. Pink is Player 2, using the default 0° orientation. Cyan is Player 1, inverted 180° relative to Pink. Both Avatars remain in place for the entire match.

### Prize cards

In tabletop play, each player has two Prize cards stacked behind their Avatar. Each successful capture removes one Prize from the opponent's stack. In the digital arena, the same progress is represented by two Prize markers and a score counter for each player. Captured Prizes remain between rounds.

### Limb cards

Horizontal Arms and Vertical Arms extend straight lanes. Left and Right Elbows redirect a connection through a right-angle bend and may turn 180° when not directly linked to their owner's Avatar.

### Hand and Specialty Hand cards

Rock, Paper, Scissors and Boxing Glove cards are terminal Hand cards. They establish an active Hand at the end of a limb pipeline, contest an existing position, or score on the opponent Avatar if their profile qualifies. A Hand does not carry a pathway through to another card.

## 3. Complete card distribution

| Limb card | Quantity |
|---|---:|
| Horizontal Arm | 2 |
| Vertical Arm | 6 |
| Right Elbow | 7 |
| Left Elbow | 7 |
| Subtotal | 22 |

| Standard Hand card | Quantity |
|---|---:|
| Vertical Scissors | 3 |
| Vertical Paper | 2 |
| Vertical Rock | 2 |
| Left Hand Paper | 2 |
| Right Hand Paper | 2 |
| Left Hand Rock | 2 |
| Right Hand Rock | 2 |
| Left Hand Scissors | 2 |
| Right Hand Scissors | 3 |
| Subtotal | 20 |

| Specialty Hand card | Quantity |
|---|---:|
| Vertical Boxing Glove | 2 |
| Left Boxing Glove | 2 |
| Right Boxing Glove | 2 |
| Subtotal | 6 |

The communal deck contains 22 Limbs, 20 standard Hands and six Specialty Hands: 48 cards in total. The physical set also contains two Avatar cards and four Prize cards, bringing the total to 54.

## 4. Game setup

1. Shuffle the communal 48-card deck.
2. Place Player 1 (Cyan) at (0, −1), the deck at (0, 0), and Player 2 (Pink) at (0, +1).
3. Keep the directly rearward tile of each Avatar reserved for the Prize stack. Neither the deck nor an Avatar's own tile can be covered by ordinary placements.
4. Deal five cards to each player. All other playable cards remain in the communal deck.
5. Cyan starts the standard browser match and receives one standard opening draw, bringing Cyan to six cards and Pink to five.

The opening field is one column by three rows. It grows orthogonally as players place cards. Tabletop players may mutually agree on the first player. The present browser build consistently starts with Cyan. Playtest settings allow a starting hand of 3, 5 or 7 cards and a standard draw of 0, 1 or 2; the defaults are the official standard.

## 5. Card orientation and connector mechanics

### 5.1 Vertical orientation

All cards occupy vertical, portrait-shaped cells. Never rotate a card 90°. Only Left/Right Elbows and horizontal Rock, Paper, Scissors or Boxing Glove cards have a manual 180° rotation in the browser. Straight limbs and vertical Hand cards are fixed.

### 5.2 Character-relative direction

The Card Connection Map uses Pink (P2) as its default reference. Cyan mirrors its orientation by 180°. Left and Right card names are character-relative rather than universally screen-left or screen-right.

| Pink default profile | Connection edges |
|---|---|
| Horizontal Arm | East and west |
| Vertical Arm | North and south |
| Left Elbow | North and east |
| Right Elbow | North and west |
| Left horizontal Hand | East-facing input |
| Right horizontal Hand | West-facing input |
| Vertical Hand | South-facing printed wrist; terminal (Cyan: north) |

A manual 180° rotation moves a rotatable card's edges to their opposite directions. Pink's fixed vertical Hand has one south-facing wrist; Cyan's wrist faces north. Neither has a second connector or passes a connection onward. Pink's default lateral connector is lower; Cyan's is upper. A 180° turn reverses both its side and height. Two lateral connector points must meet at the same height.

### 5.3 Direct Avatar links

A card placed directly beside its own Avatar must use that player's default orientation. On Pink's screen-east side, the qualifying initial options are Right Hand, Right Elbow, or Horizontal Arm. On screen-west, they are Left Hand, Left Elbow, or Horizontal Arm. Cyan uses the inverted character-relative arrangement.

The abstract map also identifies vertical profiles, but the standard starting layout has the communal deck immediately forward and a reserved Prize space immediately behind each Avatar. Those occupied/reserved tiles cannot be used as ordinary direct placements.

### 5.4 Qualified pipeline extensions

Every placement must have a matching orthogonal edge from an accessible allied Limb or Avatar, and that parent must be part of a continuous allied path back to the player's Avatar. Matching edges alone are not sufficient; the card profiles must qualify.

| Parent | Qualifying continuation, provided edges align |
|---|---|
| Avatar | Eligible default-oriented direct card |
| Horizontal Arm | Horizontal Arm, elbow, or matching horizontal Hand |
| Vertical Arm | Vertical Arm, elbow, or vertical Hand |
| Elbow | Another aligned elbow, or a vertical Limb/Hand along its vertical lane |
| Rotated Elbow | The elbow options plus an aligned rotated horizontal Hand on its lateral lane |
| Any Hand | None; Hands are terminal |

A horizontal Hand that is not rotated cannot receive directly from an elbow. A rotated horizontal Hand can receive from a matching rotated elbow; a fixed horizontal Arm cannot feed a rotated hand at the opposite edge height. A fixed horizontal Arm feeds an aligned default-oriented horizontal Hand. Vertical Hands cannot feed sideways Hands. Diagonal adjacency is never a connection.

For example, a Pink route can begin with Right Elbow on the east side, continue north through Vertical Arm, turn toward Cyan with a rotated Left Elbow, and finish by overlapping Cyan with a correctly rotated Right Hand. The mirror works for Cyan. Card orientation and edge alignment must still qualify at every placement.

## 6. Active Hand selection and upgrades

An active Hand is a terminal position on a player's connected pipeline. The player may replace an allied Limb or allied Hand with a legal connected card. The incoming card becomes the active card in that cell; the displaced card enters the communal discard pile. The former card cannot continue supplying its connectors.

An allied Hand can be upgraded to another Hand or replaced by a Limb to extend the pipeline, provided the new card has an independent qualifying connection. Players may maintain multiple live terminal positions if their pipelines allow them.

A disconnected Hand is not a valid attacker. A Hand does not extend a connection to another tile merely because its illustration or profile appears to touch the next tile.

## 7. Turn structure

After the opening deal, players alternate turns. Under standard settings, the active player draws one card at the beginning of their turn, plus one if they have a qualifying live deck link. The round winner also begins the next round with the standard draw.

During a turn a player may:

- Play any number of legal cards from their hand, one at a time or through a qualifying sequence.
- Extend, redirect, replace and contest reachable positions.
- Inject a correctly oriented Limb as described in section 11.
- Discard at most one card voluntarily, without a replacement draw.
- End the turn, whether or not a placement is available.

If no card qualifies, pass by ending the turn; an invalid placement is never permitted. Passing does not end the round. Computer players use a bounded turn strategy for pacing; it does not impose a three-move limit on human players.

### 7.1 Deck exhaustion

Whenever a draw is requested and the communal deck is empty, shuffle the communal discard pile into a fresh deck and continue drawing. Clear the discard pile. Do not shuffle active board cards, Avatars, Prize markers or cards held in either hand. If both draw and discard piles are empty, the draw stops.

## 8. Deck connection and bonus draws

A deck connection requires a continuous live allied limb pipeline ending at the central communal deck. The starting Avatar-to-deck adjacency does not qualify. Terminal Hands cannot carry a deck connection.

When a player establishes a qualifying deck connection, that player immediately draws one additional card. At the start of each of their subsequent turns, they draw one extra card while the connection remains intact. The link bonus is in addition to the standard draw.

After a replacement, takeover or injection, re-evaluate both players' networks. Breaking a deck connection stops future bonus draws. Re-establishing a connection during the player's own turn grants the immediate bonus again. No opponent-turn bonus is transferred to the other player.

## 9. Rock-Paper-Scissors trump mechanic

The standard hierarchy is:

| Hand type | Defeats |
|---|---|
| Rock | Scissors |
| Scissors | Paper |
| Paper | Rock and Boxing Glove |
| Boxing Glove | Rock and Scissors |

An exposed position is an occupied enemy cell that the attacking player can legally reach from their own live pipeline. A connected Limb or Hand may replace an exposed opposing Limb. The displaced Limb is discarded. A Limb cannot replace an opposing Hand.

An opposing Hand can only be replaced by a connected Hand that wins the hierarchy, including equal-type precedence under Tire Break. Direction and connector requirements still apply.

## 10. Tire Break — activation precedence

When two opposing Hand cards compete for the same reachable occupied cell, compare the incoming Hand with the defending Hand using the hierarchy. The newest qualifying winning Hand takes the contested position; discard the displaced Hand. This rule concerns a legal placement or injected Hand challenge, not adjacency by itself.

### 10.1 Same-Hand challenges

Rock versus Rock, Paper versus Paper, Scissors versus Scissors and Boxing Glove versus Boxing Glove are ties won by the newest qualifying activation. The incoming card must still be connected and legally oriented.

### 10.2 Boxing Gloves

Boxing Gloves defeat Rock and Scissors but lose to Paper. This applies to all three orientations of Boxing Glove. A newer Glove defeats an equal defending Glove. A losing challenge is not a legal placement and does not consume the unplayed card.

### 10.3 Pipeline cleanup

After each placement or injection, trace both players' pipelines from their Avatars. Discard every Limb or Hand that no longer reaches its own Avatar via qualified matching edges. A challenged position does not automatically destroy the entire field; unrelated, still-connected pipelines remain.

## 11. Special moves

### 11.1 Inject Limb

Insert a correctly oriented Limb between a connected parent Limb and its terminal Hand. The inserted Limb must support the existing entry and exit direction and both qualified interfaces. Move the Hand exactly one tile farther along the lane without changing the Hand's orientation.

The destination must be legal. It cannot be a reserved rear tile, own occupied tile, communal deck or either Avatar. An opponent's Limb may be displaced; an opponent's Hand requires the moved Hand to win the Tire Break hierarchy. A shifted Hand cannot capture a Prize by moving onto the opponent Avatar. Apply cleanup and deck-link updates after the atomic injection.

### 11.2 Multi-card sequence (browser convenience)

Select Sequence, queue two to eight distinct cards from the active hand in the desired order, and rotate the last queued card when allowed. Preview displays a legal ordered route; Next route cycles other discovered routes. Each step must be adjacent to the previous step and use an unused coordinate. The search is bounded and may not display every possible legal route.

Play route commits the entire selected sequence only after revalidating every step. Nothing is consumed if validation fails. A Prize capture must be the final step in a sequence. Cancel exits without spending cards.

### 11.3 Visual registration overlay

The optional Guide overlays the original six regions (2 × 3) and ten editable edge marks (red when active). Green pins are read-only game connector sides and upper/lower/center lanes. With Guide on, pick a card and tap a square to see whether the move fits; the detailed diagnostic is available in the Guide panel. Tune dots adjusts visual marks in this browser, and Reset dots clears those adjustments. Tuning never affects legal placements, scoring, AI or save-game rules.

## 12. Capturing a Prize and round reset

To capture a Prize, place a qualifying horizontal Rock, Paper, Scissors or Boxing Glove directly onto the opposing Avatar tile from an adjacent, reachable allied Limb. The same qualified edge and direction rules apply. Merely touching or approaching the Avatar, placing a Limb next to it, or injecting a Hand toward it does not score.

On a successful overlap:

1. The attacking Hand and every occupied playable field card enter the communal discard pile.
2. The scoring player receives one Prize; both Avatars and the central deck remain.
3. Both deck links and active Hand positions reset.
4. Each player retains unplayed cards in hand.
5. If the scoring player now has two Prizes, the match ends. Otherwise the next round begins with the previous round's winner taking the first turn and drawing one standard card (or the configured playtest draw).

The scoring card never permanently overwrites the opponent Avatar. The field resets after the final Prize too.

## 13. Victory conditions

The standard match is best of three: first to capture two Prizes wins. The final score can be 2–0 or 2–1.

Tabletop variants may be agreed before play, including a single-round victory (one Prize) or another agreed Prize limit using sufficient markers. The browser still supports the standard two-Prize match as Classic mode. Other agreed Prize limits are tabletop-only.

### 13.1 Digital Treasure Hunt (optional, on by default)

- Each new Hunt match places six distinct random artifacts on empty grid tiles, with three mirrored pairs on the two Avatar rows, two or three columns from the central column. Artifact types and eligible locations are randomly selected; none replaces an Avatar, the Game Deck, or a reserved Prize space.
- The 22 collectible types have three rarity tiers: 10 Common (70% spawn weight), 8 Rare (25%) and 4 Legendary (5%). Each of six slots first draws a rarity using the weights of available tiers, then draws uniformly from unclaimed types in that tier. Types do not repeat in a match; weights are renormalized if a tier runs out. No rarity is guaranteed. Rarity affects art and collection prestige only; every artifact still earns one point and 15 XP on eligible completion.
- An artifact marker does **not** occupy a tile, change connectors or make it legal. Select a card, then build a qualified route from your Avatar until a legal placement reaches the marked tile. A legal limb injection that advances a connected Hand onto a marked tile also claims it. Preview, inspecting, tapping a nonlegal marker or moving scenery never claims an artifact.
- Each artifact is claimed once and adds one artifact point to the player's independent treasure counter. It cannot be stolen back by an opposing takeover. The markers disappear when claimed; claimed and unclaimed positions remain across Prize round resets, saves and reloads.
- The first player to collect **three artifacts** wins immediately; capturing **two Prizes** still wins immediately. The counters are separate, not additive. A winning artifact move ends the match and retains the final field; Prize victories retain the usual field reset. Batch routes must end at a winning move, with no queued cards after it.
- In eligible local PvP/PvC matches, your selected profile side's collected artifact types become permanent trophy counts after the match completes, win or lose. Each artifact adds 15 XP; existing match/Prize/win XP is unchanged. A match receipt permits credit once, including saved replays. Imported, spectator and legacy unregistered matches are practice without rewards. Profile records are browser-local.
- The expanded Trophy Cabinet shows unique types, copy totals, duplicate counts, tier progress, collection filters and cosmetic collector milestones. Milestones are calculated from existing match receipts; they do not change XP, card power or gameplay. All previous artifact types retain their IDs and counts as Common.
- Choose **Menu → New match → Victory goals → Classic** to play without artifacts. Existing saved matches without a hunt retain Classic rules. Computer players evaluate legal treasure captures as well as Prize routes.

## 14. Digital arena controls

| Control | Purpose |
|---|---|
| Select card / tap again | Reveal legal positions; rotate a rotatable selection |
| Rotate (R) | Rotate selected card, or last queued card, 180° |
| Gold tile / lightning | Legal placement or takeover |
| Star on enemy Avatar | Qualifying Prize overlap |
| Treasure icon | Artifact target (collect only on a legal move) |
| Discard | Voluntarily discard one selected card per turn |
| Inject | Select a Limb and choose a qualifying terminal Hand target |
| Sequence | Queue, preview, choose and commit a multi-card route |
| Hand arrows | View every card in large hands without scrolling |
| Fit / − / + | Fit entire field at largest safe size; reduce scale or restore fit |
| End turn | Pass to the opponent |
| Escape | Cancel placement mode or close an open dialog |
| Guide | Engine pins, placement diagnostics, visual dot tune and reset |
| Info / Log / Rules | Match settings, activity and rule reference |
| Menu | New match, restart, save, load, settings and quit |

In v2.9.1 Legendary Treasures, the board stays centered and automatically fits the available game window. The transparent hand dock shares the playing mat without covering placement targets. Colored paving, illustrated paths, animated neighborhood characters and their shared activities, pawns, dice, day/night lighting and miniature card draws are decorative; they never change gameplay. Only gold targets indicate valid placement. Use the speaker button or Profile → Game settings for optional simulated sound, pawn movement, character animation, and automatic or fixed daytime/nighttime lighting, automatic or fixed seasons, weather and optional original music. All environmental effects pause with menus and hidden tabs; reduced-motion preferences disable moving weather. The hand fans into a gentle arc inside its dock with selectable centers and familiar paging. The selected card lifts without resizing the board. Small docks and connector debugging use the straight row for precision. Longer documentation and saved-slot lists use contained dialogs. Card connection and Prize rules remain unchanged; optional artifact scoring is described in §13.1.

Local PvP, Player vs Computer and Computer vs Computer modes are available. Local named saves, JSON export/import and autosave preserve the match on the same browser origin. The game does not require online accounts or multiplayer networking.

### Player profile and XP (browser-only feature)

The v2.7.6 player profile stores your display name, preferences, statistics,
and XP on the same browser origin. Choose Cyan or Pink as your profile side
when starting a human match. A completed eligible match gives 25 XP, plus
25 XP per Prize captured by that side, 15 XP per artifact captured, plus 50 XP for winning. Every 100 XP
increases the profile level by one. Computer-only, imported and legacy
matches give no XP; locally saved replays can receive credit only once per
match ID. Progression does not alter card legality, round structure or Prize requirements. This is an optional digital feature, not a tabletop
rule or online ranking.

## 15. Quick reference

- Match edges AND qualified card profiles; never connect diagonally.
- Keep direct Avatar links in the default player orientation.
- Use Limbs to carry the pathway; Hands are terminal.
- Only elbows and horizontal Hands may manually rotate 180°.
- Draw at the start of each turn and gain a bonus from a live deck link.
- Play as many legal cards as desired; discard at most one voluntarily.
- Cover exposed enemy Limbs with a qualifying connected card; challenge enemy Hands with a winning Hand.
- Newest equal-type activation wins. Paper defeats Boxing Glove.
- Recycle the discard pile when a draw requires it; clean disconnected pipelines immediately.
- Overlap the opposing Avatar with a qualifying horizontal terminal Hand to earn a Prize.
- Clear playable field cards after every Prize, retain unplayed hands, and let the round winner start the next round.
- Capture two Prizes to win, or three artifacts in Treasure Hunt mode.

---

**NAÏVETÉ: BASE INSTINCTS**

*A vibrant expression of digital imperfection.*

**Imperfection is our protocol.**
