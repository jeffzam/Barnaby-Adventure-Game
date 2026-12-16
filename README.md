# Clockwork & Casserole

A three-act point-and-click comedy set in New Babbage. Junior Occult Adjuster Barnaby Pip must get his mentor out of a tea urn and his hands on the Royal Patent Guild’s Master Ledger.

![Barnaby with Mortimer and the Aether-Percolator](art/title.webp)

## Play

Download [index.html](index.html) using GitHub’s **Download raw file** button and open the saved file in a modern browser. The file includes the game, artwork, fonts and sound engine. It works offline without an installation or server.

- Click or tap the floor to walk. Select a glint to interact. The eye button or **H** shows hotspot names.
- Select a pocket item, then another item or a target in the room. Select the same item again or press **Escape** to put it away.
- Advance dialogue with a tap, **Space** or **Enter**. Choose replies with a click, tap or number key.
- Open the light bulb for a clue. A second button reveals the solution. Wrong guesses are safe, and the debate can be retried.
- The speaker button mutes all sound. If the browser offers local English speech voices, the menu also lets you switch spoken dialogue on or off. Otherwise the game uses text and musical cues.
- The game saves discoveries in browser storage when available. Choose **Continue** in the same browser and file location. A debate interrupted by leaving the game restarts from the challenge. Private browsing and some local file settings limit storage.
- Landscape gives the largest play area on tablets and phones.

## Project

The story and character designs come from the supplied *Clockwork & Casserole* script and cast sheet. The game adds optional dialogue, character animation, original illustrations and a synthesized score. Zelda explicitly loans her notary stamp after stamping the pass, so Barnaby has it for the final puzzle.

The three acts span the Ministry basement, Gaslight Square, Zelda’s omnibus and the Guild. The script targets about 30 minutes. Actual play time depends on exploration, hints and how much dialogue you listen to.

### Build and test

Edit the readable files under `src/`. The builder embeds them and the files under `art/` into the offline edition. Run from the repository root with Node.js.

```sh
node tools/build.cjs
```

The optional browser test requires Playwright and Google Chrome. Use `CHANNEL=msedge` in your environment to select Edge instead. With Playwright installed, run the following command.

```sh
node tools/playtest.cjs
```

The test drives the file through two puzzle routes, a losing debate, a three-point retry and a perfect debate, two save reloads, credits and replay. It checks for page exceptions and requests to external web services. Set `SNAPSHOTS=1` to capture screenshots under the ignored `tmp/` directory.

### Files

| Path | Contents |
| --- | --- |
| `src/story.js` | Dialogue, clues, item recipes and debate rules |
| `src/stage.js` | Character animation, facial landmarks, scenery and effects |
| `src/game.js` | Travel, controls, inventory, saves and credits |
| `src/sound.js` | Score, sound effects and on-device speech |
| `src/shell.html`, `src/style.css` | Title screen and interface |
| `art/` | WebP artwork, sprite sheets and embedded font sources |

Alegreya and Berkshire Swash are distributed under the SIL Open Font License. See the [Alegreya license](art/Alegreya-LICENSE.txt) and [Berkshire Swash license](art/Berkshire-Swash-LICENSE.txt). The reference video and its soundtrack are not distributed with the game.
