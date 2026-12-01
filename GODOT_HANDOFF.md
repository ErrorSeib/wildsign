# Wildsign Godot Milestone 1

Open `godot/project.godot` in Godot 4 and press **F6** from `scenes/milestone.tscn` or **F5** from anywhere in the project. The milestone was built with Godot **4.7.2**. For a playable Windows x64 build, download and unzip the test package, then launch `Wildsign-Millrace.exe`. [Windows test ZIP](docs/godot-milestone-1/Wildsign-Millrace-Windows-x64.zip)

Walk with WASD, the arrow keys, the left stick, or the D-pad. Use **E** or controller **A** to interact. Read the sign, find Pip on the south bank, then continue east to Crabble. The touch D-pad appears on touch devices or when launching with `-- --touch`. Battle menus also support pointer input. Treat **Shell** and **Glass** as alternatives to attacking. Three calm points unlock Mercy.

## Implementation

- The branch starts at `main` commit `ba8f542`, which contains the v0.76.8 payload at `e91a669`. The React/Electron game keeps its source, assets, save paths, and release pipeline. The current architecture decision remains appropriate for that game while the native slice is evaluated.
- Native 2D with the Compatibility renderer keeps the original pixel silhouettes sharp and uses one render path for desktop and eventual Android. The slice includes the workshop exterior, a crossable bridge, the millrace, the sign, Pip and Old Merrit, and an original riverbank battle backdrop. Separate scenes own the player, exploration, and battle. Character walk cycles, creature blinks and idle frames, strike motion, shadows, and animated water glints and motes run in Godot.
- The prototype starts with Spriglet and stages one Crabble encounter at the town’s edge. Crabble is drawn from the adjacent Millrace Path encounter table. The battle uses original species IDs, base stats, move definitions and PP, the type chart, and Crabble’s ACT definitions. It supports damage, turn order, Check, ACT, Mercy, retreat, and returning to town.
- `godot/tools/import_legacy.ts` bundles the existing TypeScript game-data modules and writes a versioned JSON snapshot. It preserves zone IDs, tile rows, evaluated walkability, objects, dialogue, links, encounter tables, species and evolution IDs, and combat definitions. The runtime consumes selected dialogue objects and battle content. The authored millrace composition has its own positions and collision shapes. Rebuild the data from the repository root with these commands.

  ```sh
  npx --yes esbuild@0.28.2 godot/tools/import_legacy.ts --bundle --platform=node --outfile=/tmp/wildsign-godot-import.cjs
  node /tmp/wildsign-godot-import.cjs
  ```

  The Python/Pillow art tool regenerates the checked-in pixel art and the scene layout. Neither build tool is needed to play.

## Verification and limits

Ran the native project on Linux with Godot 4.7.2. Targeted checks covered movement, river collision, bridge traversal, camera tracking, environmental interaction, imported NPC dialogue, Fight and move PP, retreat and rematch, ACT effects, Mercy gating, and return to exploration. Synthetic input checked touch holds and releases, touch interaction, and controller stick and A. Gameplay images came from the running Godot viewport. [Alder Hollow](docs/godot-milestone-1/01-alder-hollow.png) · [Pip](docs/godot-milestone-1/02-pip-dialogue.png) · [Battle](docs/godot-milestone-1/03-millrace-battle.png) · [Mercy](docs/godot-milestone-1/04-mercy.png)

Exported an unsigned Windows x64 executable using the matching Godot template. The archive passed its integrity check, and its embedded game pack launched with Godot on Linux. Windows execution and physical controller and Android testing are pending. The slice covers two creatures and one encounter. Starter selection, capture, evolution, progression, audio, interiors, and legacy saves are outside the demo.

If the slice is approved, the next useful comparison is to assemble one additional area from reusable tiles and props, then port Rook’s starter-selection flow and validate the original battle and save contracts against it.
