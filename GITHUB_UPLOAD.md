# NAÏVETÉ v2.9.1 Legendary Treasures — GitHub Pages upload

This directory contains the complete prebuilt static game. No dependency
installation or build step is needed to publish it.

1. Back up the existing repository and export a game save if needed.
2. Upload the extracted files and folders (not the ZIP) to the existing
   GitHub Pages publishing root. Keep the assets/ directory and .nojekyll.
3. Commit to the branch that currently publishes your site.
4. After Pages redeploys, open the game, refresh, and check the title, the
   Profile, Collection, Rules and Guide panels, hand navigation and the board controls.
   Check that the board stays inside the game window as it expands and the
   transparent hand dock does not cover placement targets. Confirm the
   illustrated neighborhood board background, pastel inactive paving and gold active grid cells.
   Watch the four-minute simulated day/night cycle. Profile → Game settings → Neighborhood time lets you preview Always day or Always night immediately. Confirm the new evening routines and lighting, and enable the speaker to hear the different soundscapes. Pawn motion, character animations and sound remain independently optional.
   In Profile → Game settings select Winter (snow), Spring, or automatic seasons, and enable Playful music with its separate volume.
   Start a new Treasure Hunt match and verify six markers, legal captures, three-artifact victory and the profile Treasure cabinet; repeat with Classic mode to verify the two-Prize route. Existing browser saves retain their previous Classic or Hunt state.
   Check the fanned dock at desktop and phone size; select cards individually, rotate, page through a large hand, and test the Guide (straight row for debugging). Visit the trophy cabinet, filter Common/Rare/Legendary/Collected/Still to discover, and inspect the 12 illustrated treasures. Not every hunt will spawn a Legendary. Check saved artifact counts after completing and reloading a local match.
   Save/profile backward compatibility is retained, but older releases cannot read new artifact IDs; keep backups before an upgrade or rollback.

If you use a GitHub Actions build instead, use the separate source archive
and its README. All URLs in this static build are relative to the site root.

For local testing, run `py -m http.server 8091` from this folder and open
http://localhost:8091. Do not double-click index.html as file:// is unsupported.

The updated rulebook is available in-game and as rulebook.html / RULEBOOK.md.
The release passed its automated tests, but real browser visual/touch, speaker output and
offline acceptance remain pending. No site was deployed by this delivery.
