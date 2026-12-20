# Sketchleaf

[简体中文](README.zh-CN.md) · [Release notes](CHANGELOG.md)

Draw in the space between two paragraphs of an Obsidian note. Sketchleaf saves each board as an SVG in your vault, so adding a stroke leaves the surrounding Markdown alone.

![A binary search tree with the path to 3 highlighted on a Sketchleaf board](https://raw.githubusercontent.com/lfu-frank/sketchleaf/main/docs/tree.png)

## Selection and line styles

Use the pointer to click a shape or drag a selection box on desktop. Copy, delete and undo are below the canvas. On mobile, tap a shape or stroke to select it and drag the selection to move it. Tap empty space to deselect. Switch away from text or hand first.

Desktop editing starts with the pointer. Use Cmd/Ctrl+C, X and V to copy, cut and paste objects between boards in this vault while the plugin is running. This internal clipboard leaves the system clipboard alone. Select connected nodes and their connector together to retain the links within the copy.

Choose Line (I), Curve (C) or Arrow (A). Select a straight, curved or orthogonal path, arrowheads and stroke style above the canvas. Select a single line (V) to edit its path, arrowheads and style below the canvas. Drag a circular handle to move or reconnect an endpoint and the diamond to bend a curve. Endpoints snap to blue ports on rectangles and ellipses. Matching older SVG polylines remain editable. Partial erasing can break the recognizable geometry. For shapes, use the style selector below the canvas. Update all devices to 0.16.0 before using dashes or dots. Older versions cannot edit these SVGs.

## Input profiles

On a focused desktop board, use the wheel to zoom at the pointer and right-drag to pan. In hand mode the wheel pans. Shift-click toggles objects, Cmd/Ctrl+A selects all and Alt-drag duplicates. Use the arrow keys to nudge by one unit or Shift for ten. Hold Shift while drawing to constrain angles and proportions. Escape clears the selection before finishing.

On tablet, choose one of three stroke widths above the canvas. Ink and highlighter retain separate widths during editing. Pen erasing returns to the previous tool after a successful erase. Disable this in tablet settings if preferred.

Choose Automatic, Desktop or Tablet in Settings → Sketchleaf. Automatic uses tablet controls on mobile. Input mode is local to this device. On desktop, select tools and shapes directly at the top. Adjust color, width, paper and zoom below the canvas.

- Desktop: focus the canvas and press ? for shortcuts. Use P for pen, E for eraser, R for rectangle and F to fit. Space-drag or middle-drag pans. Cmd/Ctrl + wheel zooms at the pointer.
- Tablet: draw with a pen, pan with one finger and pinch with two. Touch never draws ink. Tap with the text tool to enter a label. Undo, redo and view controls sit above the canvas. The bottom toolbar keeps pen, highlighter, eraser, selection, shapes and More within reach. Narrow screens wrap controls.
- The stylus takes priority over touch gestures on tablets. If your palm still moves the canvas, enable **Settings → Sketchleaf → Input on this device → Enhanced palm rejection**. This optional setting ignores canvas touches with the pen or highlighter active. Switch to the hand tool to pan and zoom. Interrupted ink strokes keep multiple samples or a single pressure-confirmed dot.
- When the tablet writes the SVG, each stroke is recorded locally first. Rapid strokes can share a file write within 240 ms and still undo individually.

## Try it

1. Put the cursor on an empty line outside a list or code block.
2. Open the command palette and run **Sketchleaf → Insert drawing board**, or use the editor context menu.
3. Draw with a mouse or stylus. Pause at the end of a nearly straight stroke to straighten it. Use the top toolbar on desktop or **Shapes** on tablet for lines, arrows, rectangles, ellipses and connectors.
4. Select **Done** to hide the tools. Select **Edit** in the lower right to draw again. Use Live Preview or Reading view to see the board. Source mode shows its ID.

For example, sketch a tree with the ellipse tool, draw connectors between blue anchor points, then move a node with the lasso. The attached arrow follows the node. Select whole strokes to move, duplicate or delete them. Use the partial eraser to erase only part of a stroke. Undo and redo history belongs to the open board session.

## Groups, templates and pens

Select objects and press Cmd/Ctrl+G to group or add Shift to ungroup. Selection actions include alignment, equal spacing for three or more items, scaling and recoloring. Font sizes round to the closest available preset. Older builds display shapes but may lose grouping on edit.

Open Diagram templates from the desktop bottom bar or More on mobile. Insert a linked list, binary tree or flowchart. Click one node to move it independently and double-click to edit its label. Save selections as named templates for reuse in this vault on this device. Inserted objects sync with the board.

Favorite pens stores up to four pen or highlighter combinations per vault on this device. The partial eraser remembers its size. Lasso whole strokes to use the selection menu.

## Tablet controls

- Open More for partial erase, lasso, text, pan, paper and zoom. Tap the active eraser again to resume the previous pen or shape. The stroke eraser removes a whole label. The partial eraser only cuts ink.
- Choose **T**, tap the board, enter one or more lines, pick a color and font size, then save. Tap the label to edit it, or drag it with T selected. The limit is 2,000 UTF-16 code units per label.
- Pan with two fingers, pinch to zoom, or select the hand tool and drag. Draw beyond any edge. **Fit all** centers strokes, shapes and text with a margin, up to 600%. On an empty board it resets the view to 100% at the origin. **Done** returns to the page overview. The display uses a fixed-size canvas. World coordinates are limited to ±10 million units per axis.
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
| Pen pressure | On | Uses pressure reported by supported styluses. |
| Hold to straighten | On | Pause for about half a second to straighten a stroke. |
| Live editing | On | Enables paired editing. Disabling it disconnects active sessions. |

Reopen a board to pick up new paper, color, or width defaults. **Reset** restores preferences and keeps your drawings. **Diagnostics and reset → Run checks** uses an isolated test board and, when live editing is enabled and supported, two local WebRTC peers.

## Storage and portability

Starting in 0.23.1, the device writing the SVG records pending edits in local vault storage. Reopening the board on that device retries the edits against the current SVG. Successful writes clear the saved batch. If a write fails while editing, tap the status to retry or choose **Save recovery copy** to create a separate SVG at the vault root. The copy requires a writable vault and leaves the original and pending edits intact. If local storage is unavailable, keep the app open until the SVG is saved.

New notes use a fenced `sketchleaf` block containing a 24-character board ID. The corresponding file is `Sketchleaf/<id>.svg`. Copying the whole block shares a board between notes. Insert a new board for an independent drawing.

- Keep the SVG folder in sync with your notes. The ID is not an ordinary attachment link. Exclude the folder from orphan-file cleaners. Removing a block leaves its SVG intact.
- Open the SVG in an image viewer without the plugin. Export a copy for editing in other apps. Sketchleaf rejects unexpected file changes to avoid overwriting them. Paper guides are local display preferences.
- Avoid editing the same board on two devices at once.
- The private prototype used `inline-ink` blocks and the `Inline Ink/` folder. See [migration notes](docs/migration.md) before updating.

## Live editing and privacy

Once the board opens, keep writing while the other device saves. Version 0.24.0 sends an initial snapshot and then replaces the changed range of strokes over the ordered connection. It can send up to 32 operations before waiting for a disk acknowledgement. Additional strokes remain editable and queued locally. Older compatible peers use the previous snapshot protocol. On reconnect, wait for the initial board to load. A receipt does not clear unsaved work.

1. Update both devices to 0.24.0 for incremental live editing. Live editing requires at least 0.19.1. Open the same vault on the same Wi-Fi and let your vault sync service finish. Keep both apps open. Existing QR pairings can reconnect.
2. On Mac choose **Settings → Sketchleaf → Device connection → Show QR**. Scan with the iPad Camera, check the origin and confirm within three minutes. Only pair devices you trust. Both devices can read and edit all boards in this vault.
3. Enable **Live editing** in settings. Existing and new boards opened on either device automatically share one connection. Vault sync still transfers the note and embed location. Alternatively, start companion mode on iPad and choose **Write on iPad** on Mac to open boards remotely.
4. Each device can draw, erase, move and undo its own changes. The scanning device saves the SVG. **Saved by peer** confirms a local save only. Let vault sync finish before editing offline on the other device. Simultaneous changes to the same object can produce duplicates.
5. Turning live editing back on reconnects using the saved pairing. Leave automatic reconnect enabled on the other device or tap Connect there. Unconfirmed edits are queued in local Obsidian storage and retried when the same devices share the same board again. Retry failed saves on the scanning device. Manage automatic reconnect and pairing removal under **Connection options**. Do not forget a device or clear storage with pending edits. Independent offline edits and sync conflict copies still require manual reconciliation.

Pairing uses encrypted signaling through either a [private Cloudflare deployment](relay/README.md) or vault sync. The relay sees IPs, room IDs, tickets, timing and sizes. Messages expire after three minutes. With vault signaling, sync `Sketchleaf/Connections/*.json` on each device as prompted. Encrypted files may remain in the vault. Keep QR codes and device keys private. WebRTC carries active boards and edits directly with no external STUN or TURN. Restricted networks and messages above four million serialized characters can interrupt a session.

## Development

The readable JavaScript entry point runs directly in Obsidian. QR generation uses the bundled MIT-licensed qrcode-generator by Kazuhiko Arase. Run `node bundle-qr.cjs` to refresh it. With Node.js, Chrome, zip and unzip installed, run `npm ci`, `npm test`, then `npm run package`. The tests exercise drawing, selection, persistence, settings and two local WebRTC endpoints. The package task verifies the individual release files in `dist/sketchleaf/` and creates a manual installation ZIP.

Tested on macOS with synthetic pen and touch input. Physical iPad pressure and cross-device pairing still need verification. For bug reports include the plugin and Obsidian versions, device, steps and expected result. Do not post vault contents or pairing codes.

## License

[MIT](LICENSE) · franklin
