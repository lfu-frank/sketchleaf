# Sketchleaf

Draw diagrams and handwritten notes between paragraphs in Obsidian. Each board is an editable SVG in your vault. Drawing and export work offline without an account.

[Install from Obsidian Community](https://community.obsidian.md/plugins/sketchleaf) · [User guide](docs/guide.md) · [简体中文](README.zh-CN.md) · [Release notes](CHANGELOG.md)

![Desktop board with a binary tree, drawing tools on the left and a minimap in the lower right](https://raw.githubusercontent.com/lfu-frank/sketchleaf/main/docs/desktop.png)

## Draw your first board

1. In Obsidian **1.8.7 or later**, open **Settings → Community plugins → Browse**. Search for **Sketchleaf**, install it and enable it.
2. In Live Preview, place the cursor on a blank line. Open the command palette and run **Sketchleaf: Insert drawing board**.
3. Choose the pen to write, or try **Diagram templates → Binary tree** on desktop. On a tablet, open templates from **More**. Use the pointer to move a node and watch the arrows follow.
4. Select **Done** to return to the note. Select **Edit** in Live Preview or Reading view to continue.

Boards open with the pointer selected. Try these controls on your first diagram.

| Action | Desktop | Tablet |
| --- | --- | --- |
| Write | Press `P` and drag | Select the pen and write with a stylus. Tap the pen again for color and width. |
| Edit a label | Select a shape and press Enter | Double-tap the shape with the pointer |
| Pan and zoom | Hold Space and drag, scroll to zoom | Drag with one finger, pinch with two |
| Export PNG or SVG | Open **Export or copy image** | Open **More → Export** |

<details>
<summary>See the tablet toolbar and shape picker</summary>

![Tablet layout with the Shapes menu open beside a Start, Process and End flowchart](https://raw.githubusercontent.com/lfu-frank/sketchleaf/main/docs/tablet.png)

</details>

## Settings

Open **Settings → Sketchleaf**. The defaults work for drawing on one device. Tablet controls appear in tablet mode.

<details>
<summary>Input, paper and pen settings</summary>

The first four settings apply only to this device.

| Setting | Default | What it changes |
| --- | --- | --- |
| Input mode | Automatic | Override detection with Desktop for mouse and keyboard or Tablet for touch and pen. |
| Canvas appearance | Follow Obsidian theme | Choose Light paper or Dark canvas. Saved SVGs keep light-paper colors. |
| Tablet dock position | Left side | Move the toolbar to the right for left-handed writing, or to the bottom. |
| Enhanced palm rejection | Off | Ignore fingers while using the pen or highlighter. Switch to the hand tool to pan and zoom. |
| Paper | Dots | Choose Grid, Ruled or Plain instead. Boards with their own paper choice keep it. |
| Pen color | Black | Start with black, blue, red or green when you reopen a board. |
| Stroke width | Medium | Choose Fine, Medium or Bold for new strokes after reopening. Existing strokes stay unchanged. |
| Edit new boards immediately | On | Turn off to insert a board in viewing mode and select Edit later. |
| Pen pressure | On | Vary stroke width with pressure on supported styluses. |
| Resume after erasing | Off | On tablets, return to the previous tool after erasing with the stylus. |
| Hold to straighten | On | Pause for half a second at the end of a nearly straight stroke to straighten it. |

</details>

<details>
<summary>Device connections, diagnostics and reset</summary>

| Setting or action | When to use it |
| --- | --- |
| Live editing | On by default. Unpaired devices make no automatic connections. Turn off to pause sharing and keep the pairing. |
| Device connection | Show QR to pair. Connect resumes a session and Disconnect ends it. |
| Companion mode | Select Start companion on the paired iPad, then Write on iPad on the Mac to open the chosen board full screen. |
| Reconnect automatically | On by default after pairing. Turn off to connect manually on startup or resume. |
| Change device → Forget | Wait for pending saves, then remove the pairing. Drawings and relay settings remain. |
| Private relay | Leave blank for vault sync. On desktop with Obsidian 1.11.4+, disconnect before saving a Worker address and key or importing them from files. |
| Cloudflare pairing | Available after relay setup when idle and unpaired. Turn off before showing a new QR to use vault sync. |
| Run diagnostics → Run checks | Test a temporary board and, when available, a connection between two local WebRTC peers. |
| Restore defaults → Reset | Reset drawing preferences while keeping drawings, per-board paper choices and connection preferences. |

</details>

## Use a Mac and iPad without Cloudflare

**Taking turns?** Sync the note and the `Sketchleaf/` folder. Wait for sync to finish before opening the board on the other device. Skip pairing entirely.

**Editing together?** Open the same synced vault on both devices, use matching plugin versions, join the same Wi-Fi and keep both apps open. Enable **Live editing** on both. Pair only trusted devices because either can edit every board in the vault.

![On Mac choose Device connection → Show QR. Scan with the iPad camera and confirm within three minutes. Sync both devices until Connected appears.](https://raw.githubusercontent.com/lfu-frank/sketchleaf/main/docs/pairing.png)

- **Manual sync** — Include `Sketchleaf/Connections/*.json`. Sync the iPad, then the Mac. When the Mac shows **Reply saved**, sync the Mac again, then the iPad.
- **Once connected** — Open the same board. Select **Done** on each device to submit its local draft. The scanning device saves the SVG. [Pairing and recovery](docs/guide.md#pair-two-devices)
- **Want to skip the JSON sync steps?** An [optional private Cloudflare Worker](relay/README.md) exchanges encrypted connection messages. Drawings travel directly over WebRTC. Keep syncing notes and SVGs as usual.

## Storage and privacy

- Unpaired boards save automatically. Back up `Sketchleaf/` and exclude it from orphan-file cleaners. Copying a board block reuses the SVG. Deleting the block keeps the file.
- Vault sync can retain encrypted connection files. An optional Worker sees IP addresses, hashed room IDs, tickets, timing and message sizes. Relay import reads only the configuration files you select.
- **Copy PNG** and **Copy SVG** write to the system clipboard. Copying objects between boards uses Sketchleaf’s internal clipboard.

[Manual installation](docs/guide.md#manual-installation) · [Report an issue](https://github.com/lfu-frank/sketchleaf/issues) · [MIT license](LICENSE)
