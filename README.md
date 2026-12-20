# Sketchleaf

Draw diagrams and handwritten notes between paragraphs in Obsidian. Each board is an editable SVG in your vault. Drawing and export work offline without an account.

[Install from Obsidian Community](https://community.obsidian.md/plugins/sketchleaf) · [User guide](docs/guide.md) · [简体中文](README.zh-CN.md) · [Release notes](CHANGELOG.md)

![Desktop board with a binary tree, drawing tools on the left and a minimap in the lower right](https://raw.githubusercontent.com/lfu-frank/sketchleaf/main/docs/desktop.png)

> **Upgrading to 0.44.3?** If you paired through vault files, finish saving on both devices before updating. Then forget the old pairing on both devices and [scan a new QR code](#use-a-mac-and-ipad-without-cloudflare). Existing LAN and Worker pairings keep working. [Recovery steps](docs/guide.md#connection-settings)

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

Language, input, appearance, dock position and palm rejection are saved on this device.

| Setting | Default | What it changes |
| --- | --- | --- |
| Settings language | Follow Obsidian | Choose 简体中文 or English for settings, pairing and diagnostics on this device. Board tools follow Obsidian. |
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
| New pairing method | Local network by default. Cloudflare Worker (Beta) is optional. |
| Local network address | When several addresses appear, choose the Mac address reachable from the iPad. |
| Cloudflare Worker (Beta) | Optional on desktop Obsidian 1.11.4+. Select this method to reveal the address, key and import controls. Save the relay before pairing. |
| Run diagnostics → Run checks | Test a temporary board and, when available, a connection between two local WebRTC peers. |
| Restore defaults → Reset | Reset drawing preferences while keeping drawings, per-board paper choices and connection preferences. |

</details>

## Use a Mac and iPad without Cloudflare

**Taking turns?** Sync the note and the `Sketchleaf/` folder. Wait for sync to finish before opening the board on the other device. Skip pairing entirely.

**Editing together?** Use **Local network**, the default pairing method. A wired Mac and an iPad on Wi-Fi work together if the network lets them reach each other. Pair only trusted devices because either can edit every board in the vault.

1. Update Sketchleaf on both devices, open the same synced vault and enable **Live editing**. Keep both apps open and allow local network access.
2. On the Mac, choose **Settings → Sketchleaf → Device connection → Show QR**. Scan with the iPad camera, verify the address and confirm within three minutes.
3. Once **Connected** appears, open the same board. Tap **Done** on each device to submit its draft. The iPad saves the SVG. Continue syncing notes and SVGs as usual.

Pairing works offline. The Mac opens a temporary listener on a private IPv4 address to exchange encrypted, authenticated messages over local HTTP. It closes once WebRTC connects. Automatic reconnection uses the saved address. [Troubleshoot pairing](docs/guide.md#connection-settings)

If the Mac cannot accept incoming HTTP connections, an [optional Cloudflare Worker (Beta)](relay/README.md) can exchange connection messages. Drawings still travel directly between devices over WebRTC. The Worker cannot bypass network isolation.

## Storage and privacy

- Unpaired boards save automatically. Back up `Sketchleaf/` and exclude it from orphan-file cleaners. Copying a board block reuses the SVG. Deleting the block keeps the file.
- An optional Worker sees IP addresses, hashed room IDs, tickets, timing and message sizes. Relay import reads only the configuration files you select.
- **Copy PNG** and **Copy SVG** write to the system clipboard. Copying objects between boards uses Sketchleaf’s internal clipboard.

[Manual installation](docs/guide.md#manual-installation) · [Report an issue](https://github.com/lfu-frank/sketchleaf/issues) · [MIT license](LICENSE)
