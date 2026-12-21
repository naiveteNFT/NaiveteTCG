# NAÏVETÉ v2.8.2 Neighborhood Crew — GitHub Pages upload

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
   Watch all four rotating crew scenes over about one minute, plus the original cyclist, skateboarder, ball player and bench visitor, and miniature scenery roll and draw; tap the speaker to enable
   sound. Profile → Game settings controls pawn motion, character animations and volume separately.

If you use a GitHub Actions build instead, use the separate source archive
and its README. All URLs in this static build are relative to the site root.

For local testing, run `py -m http.server 8091` from this folder and open
http://localhost:8091. Do not double-click index.html as file:// is unsupported.

The updated rulebook is available in-game and as rulebook.html / RULEBOOK.md.
The release passed its automated tests, but real browser visual/touch, speaker output and
offline acceptance remain pending. No site was deployed by this delivery.
