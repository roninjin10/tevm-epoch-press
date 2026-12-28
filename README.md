# Epoch Press

Explore three illustrated stories about eligibility rules. Change a threshold to run two local [Tevm](https://github.com/evmts/tevm) transactions, then open any highlighted number to inspect how the result follows from the receipts and individual decisions.

![Cedar Assembly, the first case study](assets/assembly.webp)

## Read the first edition

Use Node.js 24, npm 11 and a current Chromium browser with Web Workers, Blob URLs and DecompressionStream. Installation requires internet access. The simulation uses synthetic inputs and requires no wallet, login, RPC endpoint or credentials.

```sh
npm ci --ignore-scripts
npm run build
npm start
```

Open [the reader](http://127.0.0.1:4173/). Choose another port with `PORT=4174 npm start` if needed. **Who gets a seat at the table?** starts at 50 tokens. Of 240 members, 156 qualify. The old minimum of 100 admitted 96. The 60 new voters include people exactly at the new minimum.

1. Drag **Voting threshold** or use the arrow keys. Press End to require 200 tokens. Expect 16 eligible members and a net change of −80. **Original** restores the old policy. **Reset** returns to the story's opening scenario. Cancel a replay with Escape.
2. Open **View evidence** and expand either receipt. Filter **Decision events** to see who changed status. Rows use the same zero-based indices as the Solidity logs.
3. Choose **Library** for the harbor rota and village mill stories. **Reading preferences** changes number formatting and article size.
4. After **Offline ready** appears on localhost or HTTPS, reload without a connection. For a portable edition, choose **Export → Offline reader**. Open the resulting HTML directly in a modern browser. All fonts, art, data and the Tevm worker travel with it. **Print edition** includes the selected rule and transaction hash.

## Write and publish

Open **Studio** to edit the current story. Replace Scores with `0, 50, 100`. Keep the original minimum at 100 and the starting value at 50. Insert `{{eligible}}` into a section body. Choose **Run & save edition**. Expect two eligible members and one new voter. The reader holds one local edition. Export a copy before replacing it. In-progress edits stay in the current tab until a reload or replacement.

- **Story source** saves the version 2 input, including its starting rule. Edit in plain JSON or import via Library. See [the samples](src/stories.mjs) and [validator](src/language.mjs).
- **Evidence archive** saves the story, selected rule, bound values, transaction metadata and per-row outcomes. Imports replay both runs and reject mismatches before replacing the current edition.
- Each section has a heading, a plain text body and one figure chosen from `dots`, `bars` or `none`. Separate paragraphs with a blank line. Use queries in section bodies for numbers. Literal digits and markup in prose are rejected.
- `{{rule}}` and `{{oldRule}}` read the thresholds. `{{eligible}}` and `{{baseline}}` read the totals. `{{population}}` counts events. `{{share}}` is the current eligible fraction rounded half up to a tenth of a percent, displayed as a dash on empty rolls. `{{change}}` is the signed difference. `{{retained}}`, `{{gained}}`, `{{lost}}`, `{{neither}}` and `{{excluded}}` count decisions.
- A file may contain up to 192 KiB. Use 0–512 scores in 0–65,535, integer thresholds in 1–1,000 on a common step, 1–24 sections, up to 32,000 body characters and 1–160 query references. Browser replays have a 30-second limit.

After building, compile a story and check the archive independently.

```sh
npm run press -- compile dist/assembly.json dist/weekend
npm run press -- verify dist/weekend.epoch.json
```

The first command writes `dist/weekend.html` and `dist/weekend.epoch.json`. Both commands print the bound values and current transaction hash. Changing `proof.values.eligible` in a copy prompts a stale-claim error. Recompile the original source. A missing fixture requires a `fixture` object with a descriptive `label` and a `scores` array. Verification checks consistency with the supplied inputs. It cannot establish authorship, historical accuracy or the truth of unbound prose. Open HTML only from sources you trust.

## How execution works

[Roll.sol](contracts/Roll.sol) admits scores at or above the minimum, stores the count and emits one Decision per row. [The engine](src/engine.mjs) installs compiled code in a fresh memory client for each run. It checks storage, receipt status, log order and row values. [Replay](src/replay.mjs) joins the original and current logs by row index. Inputs and thresholds are modeled. Totals and row decisions come from the EVM. Shares and changes are calculated from these observations. The model assumes fixed balances or hours, no transfers and no attendance prediction.

The build renders initial stories from executed fixtures. Browser changes run in an isolated worker. A canceled or failed run leaves the last completed edition available. The compiler embeds the worker and local assets in a static page. The optional service worker caches that page for repeat visits. The printout and archive refer to the last completed run.

## Verification and maintenance

```sh
npm test
npm run verify
npm audit
```

`npm run verify` checks the Solidity artifact, runs the Node suite, rebuilds the site and exercises 1366 and 390 pixel browser journeys. Install the Chromium revision for the pinned playwright-core with `npx playwright-core install chromium` or set `CHROME_PATH` to a compatible executable. Browser logs report the runtime, initial navigation and replay of the 512-row mill fixture. Screenshots land in `test-results/`. Timing includes browser automation overhead and varies by machine. For intentional contract changes, run `npm run compile` and review the generated [artifact](src/roll.mjs). Keep the pinned Tevm, EthereumJS and viem versions together.

The hosted reader stores preferences, rule choices and one validated local story in browser storage per pathname. The version 1 trial fixture `{"version":1,"threshold":120}` migrates to a version 2 rules array. The original smoke-test checkout saved no state. Export an archive before upgrading, rebuild and serve the new files at the same path, then verify the previous threshold and import a backup if needed. A damaged record disables saving. Use **Reading preferences → Clear reading data** to reset it. Standalone exports keep edits only for the session.

If the worker cannot start, check browser support for Blob workers and gzip decompression. If a hosted page is stale, clear site data after backing up the local edition and reload online. Stop the server with Control-C and remove `dist/`, `node_modules/` and `test-results/` to clean up generated files.

This is a development edition. The [release checklist](BUILD.md) includes dependency review and independent pre-release and post-release onboarding and upgrade rehearsals. See the [changelog](CHANGELOG.md).
