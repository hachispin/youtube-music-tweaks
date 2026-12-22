# Local checks

Open `tests/index.html` in your browser with the two userscripts in the parent directory. Keep the tab visible while it runs. If your browser restricts local scripts, run `python3 -m http.server 8000 --bind 127.0.0.1` from the project root and open [the checks](http://127.0.0.1:8000/tests/).

The page loads each userscript in an isolated frame, supplies a small `GM_addStyle` implementation and simulates both colour schemes. It checks each script alone and both loading orders. The thumbnail tests simulate failed and successful image loads locally.

The search checks cover empty and hidden sections, history, messages, and mixed song suggestions. They replace the list 20 times to verify that transient play buttons are skipped and that the settled result still gets its controls. For a live check, type quickly, clear the field, and navigate recent searches with the arrow keys and Enter.

The last two checks count MutationObserver records after the initial render. Each runs 30 rounds of changes to the text, link and button label on 500 rows. The mixed run also changes a single play button per round. Callback time excludes initial registration, rendering and network activity. Use record counts for reproducible comparisons. Timings vary by browser and machine.

## Checking an upstream change

1. Inspect the affected control on YouTube Music and compare its markup with the appropriate fixture in `checks.js`.
2. Reproduce the change in that fixture and run the checks before editing the script.
3. Edit the relevant CSS block or renderer lookup, then reload the checks.
4. Verify on the live site too. The fixtures cannot detect a YouTube rollout or reproduce Firefox's Tampermonkey sandbox.

For a manual smoke test, open Music from a fresh tab. Select a category, search, clear the filter, start the first song and open the queue. Scroll a long list, return to it, then change tracks. Check the playlist dialog and test keyboard navigation to a play button. Repeat in both colour schemes.
