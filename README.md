# NAÏVETÉ: Base Instincts — v2.7.9 Neighborhood Trail Edition

**Imperfection is our protocol.**

This release is built from the SHA-256-verified v2.7.8 Comic Board source.
It replaces the dark comic mat with an original full-color neighborhood
adventure-board illustration, inspired by the supplied arcade map, comic
cover and connection map. Colorful paving and looping paths create the
look of a printed family board game. The transparent dock and centered
auto-fitting field remain. Original card art, gameplay, XP, cosmetics,
saves and registration tools are unchanged. No new movement mechanics
are introduced.

## Play locally (Windows / VS Code)

Extract the source ZIP to a new directory and open the folder containing
`index.html`. No npm dependencies are required. Node.js 20+ is recommended.

```powershell
$env:PORT = '8091'
npm.cmd run dev
```

Open http://localhost:8091 in Chrome or Edge. Use a different port for an
isolated playtest to avoid modifying earlier localhost autosaves. Ctrl+C
stops the server. Python-only alternative: `py -m http.server 8091`.

Use an HTTP server; opening index.html directly as a file is not supported
because the game uses JavaScript modules, JSON assets and a service worker.

## Manual GitHub Pages upload

The separate **GitHub Pages Upload** ZIP is already the complete deployable
static site. Its files are at the ZIP root, rather than an enclosing folder.

1. Export a JSON save from the previous game if you want a portable backup.
   Keep a copy of your existing GitHub repository/accepted build.
2. Extract the **GitHub Pages Upload** ZIP into a fresh directory.
3. In your existing repository, select the branch that GitHub Pages serves.
   Upload the **contents** of the extracted directory to the publishing root
   (or its configured /docs folder). Keep `assets/` intact. Ensure the
   root includes index.html, rulebook.html, app.js, engine.js, viewport.js,
   ui.js, features.js, profile.js, cosmetics.js, saves.js, ai.js, registration.js, sw.js, comic-board.css, other stylesheets,
   manifest.webmanifest and .nojekyll. Do not upload the ZIP itself.
4. Commit the files manually. For a branch-based GitHub Pages setup, choose
   Settings → Pages → Deploy from a branch, with the intended branch/root.
   If your site has an existing GitHub Actions deployment, keep its configured
   process and use the full source ZIP / npm build instead.
5. Open the published URL when the deployment completes. Verify the v2.7.9 Neighborhood Trail title, Profile, Collection, Rules and Guide. Refresh once to let the updated service
   worker take control if you see an earlier interface.

All runtime URLs are relative to the publishing folder, including assets,
rulebook and service-worker registration. No API keys, backend credentials,
external services or npm installation are needed for the static upload.
No repository was modified and no site was published by this delivery.

## Source build and automated checks

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

The build creates dist/ with the deployable static site; the preview server
defaults to port 4173 unless PORT is set. Alternatively upload the prebuilt
GitHub Pages ZIP. The source ZIP includes tests, evidence and documentation.

## Neighborhood adventure-board theme

The game mat uses the original illustrated neighborhood
`assets/board/neighborhood-adventure-mat.png`. The artwork is stretched to
fit the game window so the perimeter route and scenery remain visible on
different screen ratios. The streets, arcade landmarks and winding path are
decorative; they never determine where cards can connect or move.

The actual coordinate grid has softly colored paving tied to each coordinate,
not to its visual index. As the viewport changes, colors stay stable. Only
the engine's valid placement targets turn gold; a tap on other spaces does
nothing in ordinary play. The Guide may still inspect invalid positions.

When there is spare screen area, symmetric actual grid slots are displayed
around the occupied/candidate extent only if maximum fitted card size remains
unchanged. The dock retains its transparent background and separate safe
area, so it cannot cover a placement target. The art is cached locally with
the game after the service worker has installed. The earlier comic mat
remains available in the untouched v2.7.8 archive.

Theme styling is isolated in `comic-board.css`; the original Center Stage
layout is retained underneath. The illustration and paving tones are
presentation only. No external font, image or API dependencies.

## Arena navigation

- Top strip: Cyan and Pink portraits, Prize markers, hand counts, active turn,
  round, deck, discard and live deck links.
- Fit / minus / plus: Fit is the largest safe view, including legal targets
  and planned/injection-destination tiles. Minus reduces scale; plus restores
  it up to 100% fit. No panning or off-window board content is required.
- Hand arrows: paged hand navigation; no horizontal page/hand scrolling.
  Card selections and sequence queue identities survive paging.
- Actions: Rotate, Discard, Inject, Sequence and End turn are always in the dock.
  Sequence controls appear inside the dock; numbered previews and removable
  queue chips indicate order. The main board adapts to the available space.
- Rules, Match info, Activity and Menu open bounded dialogs. Longer reference
  text and save lists may scroll *inside* the dialog, not the play window.
- Guide opens the connector debugger. Green pins show the actual game connector
  edges/lanes; red marks are the original editable visual-only 2×3 registration dots.
  Toggle Guide on, pick a card, then tap any displayed square to inspect it.
  Rejected taps explain the mismatch without consuming a card. Open Guide again
  for a detailed JSON report with target, rotation, neighboring cards, alignment,
  reachability and qualification; copy the report for troubleshooting.

The central board automatically uses the largest available unobstructed field
area; the former fixed 104px tile-width ceiling is removed. The transparent
hand dock floats on the same playing mat, with opaque, readable cards and
controls. It reserves space so it cannot cover legal targets. Large hands
are paginated rather than scrolled; short landscape screens use a side dock.
On exceptionally extended routes or very small screens, fit may make the
board cards small rather than crop them. The main window never needs to scroll.

## Player profile, XP and collection (v2.7.6)

Click the **level badge** beside the Rules and Menu buttons, or Menu → Profile.
A single browser-local profile is created automatically. Change your display
name, see total XP, level, progress to the next level, wins, losses, captured
Prizes and completed human matches. Select **Game settings** for autosave,
difficulty, AI move delay, Pink Avatar appearance, starting hand and draw rate.
Use **New match / profile side** to choose your side (Cyan or Pink) and match
mode. Preferences are stored separately from match autosave, so they persist
even when autosave is disabled. Existing valid v2.7.4 preferences are migrated
on first launch. New matches use the profile defaults; named saves retain
their saved match rules. Settings changes update the applicable current
options and future-match defaults.

### Progression policy (local, unranked)

| Event in an eligible completed match | XP |
|---|---:|
| Finish a match | 25 |
| Each Prize captured by your selected side | 25 |
| Win the match | 50 |
| Standard 2–0 or 2–1 win | 125 total |
| Loss with one Prize | 50 total |
| Loss with no Prizes | 25 total |

Level starts at 1. Every 100 XP grants one level, with remaining XP carried
over. Rewards are for completed local Player vs Player or Player vs Computer
matches, credited to the profile side chosen when the match starts. Computer
vs Computer, unfinished matches and imported/legacy saves are not eligible.
A locally created match has a stable profile-linked match ID; autosaves and
named save slots retain this ID, so loading or replaying it cannot re-award the
same match. Starting/restarting a match creates a fresh ID. Imported JSON is
always practice, including JSON previously exported from the same browser.

The profile record contains settings and match receipts; completion is written
in a single localStorage record before credit is displayed. If storage fails,
no successful credit is reported. Use a single active game tab for best result;
local storage does not offer transactional multi-tab guarantees. This is local
casual progression, not authenticated, tamper-proof or server-ranked. Clearing
site storage, using a different browser/browser profile, or using a different
origin loses access to that profile; no cross-device cloud sync or profile
export/import is implemented. Match JSON import/export remains independent.

### Unlockable cosmetics and badges

Open Profile → My collection or Menu → Collection. Win or complete eligible
local matches to earn XP under the unchanged reward rules. Existing XP from
v2.7.5 automatically counts. The avatar skins use decorative frames and
stickers around existing avatar artwork (not replacement characters); the
card backs are tinted and patterned variations of the original logo artwork.
Both original Pink Avatar options remain available regardless of level.

| Level | Unlock |
|---:|---|
| 1 | Classic avatar and Original card back |
| 2 | Star Explorer avatar look |
| 3 | Sunburst card back |
| 4 | Rainbow Hero avatar look |
| 5 | Galaxy card back |
| 6 | Crown Champion avatar look |
| 7 | Victory card back |

The eight badge milestones are completed first match, first win, three
Prizes, five wins, Level 5, ten completed matches, at least one completed
PvP and PvC match, and Level 10. Badges are calculated from the existing
match receipts; there are no XP charges or stat bonuses. Equipping unlocked
items saves the preference locally. The selected avatar look appears on
your configured side; the selected back decorates the shared deck and
draw animation for everyone on this device. Nothing changes card identity,
visibility of playable hand faces, scores, geometry, or eligibility.

### Orientation correction and debugging

The original card art uses a low side connector on Pink (and a high side
connector in inverted Cyan). Rotating a lateral Hand or Elbow moves its
side connector to the opposite height. The engine previously only tested
reciprocal cardinal edges. v2.7.6 now checks both edge and lane. A rotated
horizontal Hand cannot join a fixed horizontal Arm at the mismatched height;
rotated Elbows and rotated Hands at matching heights remain legal. Vertical
Hands have a single printed wrist connector: south for Pink, north for Cyan,
and cannot be rotated. This resolves the previous abstract two-ended vertical
Hand assumption using the supplied actual artwork. Vertical Arms still connect
both directions. Deck links accept the appropriate reachable adjacent Limb
and do not require a horizontal edge height match to the communal deck.

A single shared engine check covers legal previews, placement, capture,
pipeline traversal, injection and AI/sequence validation. Formerly legal
but physically misaligned branches in old local match saves may be moved
to discard during validation. All 48 playable identities, existing match
scores, profile XP, settings and named saved source records are preserved.
The original editable dots still save separately; tuning cannot change legal
connections. Green pins are approximate edge positions for the engine's
logical upper/center/lower lanes, not pixel-exact image calibration.

### Younger-player interface

The same no-document-scroll arena is retained with brighter team colors,
larger controls, a Pick → Tap gold → End turn flow, simpler feedback and
a four-step illustrated Rules panel. Turn = rotate 180°, Drop = discard
(no replacement), Extend = inject, Plan = sequence. The advanced mechanics
and save/settings menus remain available. The compact landscape layout
still uses smaller controls to fit the screen; real child usability and
touch acceptance have not yet been tested.

## Rulebook

`RULEBOOK.md` and `rulebook.html` contain Official Game Rulebook v2.2,
Digital Play & Collect Edition; the in-game Rules dialog summarizes it. The original
supplied v2.0 text is retained in evidence/supplied-rulebook-v2.0.txt.

The standard digital match remains first to 2 Prizes, Cyan starts, five-card
deal plus standard opening draw, fixed vertical/straight profiles, rotated
elbow/horizontal Hand profiles, continuous qualified Limb pipelines, terminal
Hands, Tire Break, deck bonus, discard recycling, injection, sequence and
Prize overlap. The rules clarify that alternate starter and Prize-limit
agreements are available for tabletop variants but not selectable in this
browser implementation. No new game mechanics were silently introduced.

## Save compatibility

The game engine, AI, saves and profile modules are byte-for-byte unchanged from v2.7.6, including its corrected orientation and migration logic. Game state formats and
localStorage keys remain compatible. Named saves, autosave, JSON export/import,
restart, three game modes, Avatar selection and playtest settings are retained.
Settings and activity/rule dialogs pause computer turns while open.
A separate localhost port is recommended for testing since localStorage is
origin-specific; old saves on a different origin can be exported and imported.

## Acceptance and limitations

The 183-test automated suite covers original game regressions, responsive geometry,
large-hand page conservation, extra visual grid slots that do not reduce fitted card scale, stable paving colors and the exact legal target set while resizing, persistent profile identity/settings, XP calculations,
same-match replay protection, receipt validation on load, cosmetic unlocks,
connector lane and wrist orientation, failed
storage writes, and an application-module DOM-contract harness including a simulated reload.
The latter exercises the actual app/controller and menu/save code but is
not a real rendering browser or visual acceptance.

The Chromium launcher exists but its actual browser executable is missing.
The prior v2.7.4 cloud-browser preview also could not reach the development server. Therefore live visual layout,
touch interactions and real service-worker offline behavior are not marked
accepted. The optional disposable browser script is included:

```powershell
py -m pip install playwright
py -m playwright install chromium
py tests/browser_smoke.py
```

It targets a fresh browser context and local temporary HTTP server, never
your everyday browser saves. You can set CHROMIUM_PATH to an installed Chrome
or Chromium executable. Browser acceptance checks normal gameplay, control
bounds/no document scrolling, fit and centered board containment, transparent dock/non-overlap and illustrated playmat at desktop, mobile and landscape sizes, 43-card
hand paging without missing/duplicate cards, registration, menus, AI pause,
save/reload and offline reloading.

See evidence/ for automated test results, static delivery validation, previous
v2.7.3 acceptance evidence and the browser validation limitation.
This release is a development milestone awaiting real-browser playtest.
