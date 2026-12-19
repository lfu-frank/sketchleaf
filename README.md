# Sketchleaf

[简体中文](README.zh-CN.md) · [Release notes](CHANGELOG.md)

Draw in the space between two paragraphs of an Obsidian note. Sketchleaf saves each board as an SVG in your vault, so adding a stroke leaves the surrounding Markdown alone.

![A binary search tree with the path to 3 highlighted on a Sketchleaf board](https://raw.githubusercontent.com/lfu-frank/sketchleaf/main/docs/tree.png)

## Try it

1. Put the cursor on an empty line outside a list or code block.
2. Open the command palette and run **Sketchleaf → Insert drawing board**, or use the editor context menu.
3. Draw with a mouse or stylus. Pause at the end of a nearly straight stroke to straighten it. Use **Shapes** for lines, arrows, rectangles, ellipses and connectors.
4. Select **Done** to hide the tools. Select **Edit** in the lower right to draw again. Use Live Preview or Reading view to see the board. Source mode shows its ID.

For example, sketch a tree with the ellipse tool, draw connectors between blue anchor points, then move a node with the lasso. The attached arrow follows the node. Select whole strokes to move, duplicate or delete them. Use the scissors to erase only part of a stroke. Undo and redo history belongs to the open board session.

## Tablet controls in 0.9.0

- Both tabs share the eraser, scissors and text tool. Tap the active eraser again to resume the previous pen or shape. The stroke eraser removes a whole label. Scissors only cut ink.
- Choose **T**, tap the board, enter one or more lines, pick a color and font size, then save. Tap the label to edit it, or drag it with T selected. The limit is 2,000 UTF-16 code units per label.
- Pan with two fingers, pinch to zoom, or select the hand tool and drag. Draw beyond any edge. **Fit all** and **Done** show the board overview. The display uses a fixed-size canvas. World coordinates are limited to ±10 million units per axis.
- Back up your vault and update all devices before using these features. Version 0.8.0 cannot open drawings with text or extended bounds. Opening existing files does not rewrite them.

## Install the preview

[Browse published builds](https://github.com/lfu-frank/sketchleaf/releases) · [Report an issue](https://github.com/lfu-frank/sketchleaf/issues)

This project is in preview. Back up your vault before testing. Copy the folder from the release ZIP into your vault's plugin directory, normally `.obsidian/plugins/sketchleaf/`. The folder should directly contain `main.js`, `manifest.json` and `styles.css`. Reload the installed plugin list and enable **Sketchleaf** under **Settings → Community plugins** on each device.

## Settings

Open **Settings → Sketchleaf**. The interface follows Obsidian's language, with Chinese and English available.

| Preference | Default | Effect |
| --- | --- | --- |
| Paper | Dots | Grid, ruled and plain are also available. Individual boards can override this locally. |
| Pen | Black, medium | Choose the initial color and width. Existing marks keep their attributes. |
| Edit new boards immediately | On | Start drawing right after insertion. Existing boards open with the tools hidden. |
| Draw with a finger | Off | Use the fingerprint button to change this for one session. |
| Pen pressure | On | Uses pressure reported by supported styluses. |
| Hold to straighten | On | Pause for about half a second to straighten a stroke. |
| Show live preview | On | Shows a pairing control. Disabling it disconnects active sessions. |

Reopen a board to pick up new paper, color, width or finger defaults. **Reset** restores preferences and keeps your drawings. **Run checks** uses an isolated test board and, when live preview is enabled and supported, two local WebRTC peers.

## Storage and portability

New notes use a fenced `sketchleaf` block containing a 24-character board ID. The corresponding file is `Sketchleaf/<id>.svg`. Copying the whole block shares a board between notes. Insert a new board for an independent drawing.

- Keep the SVG folder in sync with your notes. The ID is not an ordinary attachment link. Exclude the folder from orphan-file cleaners. Removing a block leaves its SVG intact.
- Open the SVG in an image viewer without the plugin. Export a copy for editing in other apps. Sketchleaf rejects unexpected file changes to avoid overwriting them. Paper guides are local display preferences.
- Avoid editing the same board on two devices at once.
- The private prototype used `inline-ink` blocks and the `Inline Ink/` folder. See [migration notes](docs/migration.md) before updating.

## Optional live preview and privacy

File sync is handled by your own vault sync service. For a one-way live preview, open the same board on both devices on the same Wi-Fi network. Select **Edit → Live preview** on each. On the drawing device, create an invitation. Paste it on the viewer and accept. Copy the reply back to the writer, choose **Next**, then **Connect**. Pair within three minutes. Keep both apps in the foreground.

Only the writer saves strokes. Disconnect with the radio button. The viewer returns to the local SVG, which can lag behind until file sync finishes. Very large boards, restricted Wi-Fi networks, or unavailable WebRTC support can prevent a preview. The preview stops above four million serialized characters.

Drawing works offline. Sketchleaf has no analytics, account or hosted relay. Pairing exchanges network connection details and streams **the entire selected board** to the paired peer over WebRTC. Treat pairing codes as private. No STUN or TURN servers are configured. Use the clipboard only between trusted devices. Disable live preview if you do not want peer connections.

## Development

The readable JavaScript entry point runs directly in Obsidian. No runtime dependencies or bundling step are required. With Node.js, Chrome, zip and unzip installed, run `npm ci`, `npm test`, then `npm run package`. The tests exercise drawing, selection, persistence, settings and two local WebRTC endpoints. The package task verifies the individual release files in `dist/sketchleaf/` and creates a manual installation ZIP.

Tested on macOS with synthetic pen and touch input. Physical iPad pressure and cross-device pairing still need verification. For bug reports include the plugin and Obsidian versions, device, steps and expected result. Do not post vault contents or pairing codes.

## License

[MIT](LICENSE) · franklin
