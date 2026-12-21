# Sketchleaf

[Install in Obsidian](https://community.obsidian.md/plugins/sketchleaf) · [简体中文](README.zh-CN.md) · [User guide](docs/guide.md) · [Release notes](CHANGELOG.md)

## Why I built Sketchleaf

I type most of my notes on a computer. When I need a fraction, a sketch or a diagram, I’d rather pick up a pen than try to draw with a mouse. I built Sketchleaf as a lightweight way to keep typing on my computer and write on my iPad, right in the same Obsidian note.

**Try it.** Install and enable Sketchleaf in Community plugins (Obsidian 1.8.7+). In Live Preview, place the cursor on a blank line and run **Sketchleaf: Insert drawing board** from the command palette. Draw, select **Done**, and use **Edit** to continue later.

![A binary tree drawn inside an Obsidian note](https://raw.githubusercontent.com/lfu-frank/sketchleaf/main/docs/desktop.png)

## Share a board over Wi-Fi

1. Open the same synced vault on both devices, join the same Wi-Fi and enable **Live editing** on both. A wired computer on the same local network also works.
2. On the computer, go to **Settings → Sketchleaf → Device connection → Show QR**. Scan with the iPad camera and confirm within three minutes. Pair only trusted devices, as either can edit boards across the vault.
3. Once connected, open the same board. **Tap Done to share your changes.** Each device keeps its strokes private until you submit them. The other device then sees the update immediately, and the scanning device saves the SVG.

For a full-screen writing surface, tap **Start companion** on iPad, then **Write on iPad** on the computer. Keep your usual vault sync for notes and saved files. Local pairing needs no server. [Optional Cloudflare pairing (Beta)](relay/README.md) helps when the computer cannot host the local pairing service.

## Turn handwriting into LaTeX

1. In **Settings → Sketchleaf → LaTeX handwriting recognition**, choose Gemini, Qwen or OpenAI, select a model, enter your API key and click **Save**. Use **Test** to check the connection.
2. Select a handwritten equation and choose **Convert handwriting to LaTeX with AI**. Review the preview before replacing the ink. In Formula Studio on iPad, circle a misread exponent and rewrite just that part.

AI recognition sends an image of the selected handwriting to your provider, which may charge for recognition and tests. Keys use Obsidian secret storage. **Sync to device** sends the saved configuration **including your key** to the paired device over the encrypted connection. Confirm on the receiving device to save it. You can draw, keep the original ink or type LaTeX offline.

## Other tools

- **Write and sketch.** Use pressure-sensitive ink, highlighters and an eraser. On iPad, write with Apple Pencil, pan with a finger and pinch to zoom.
- **Build diagrams.** Search 14 templates, including mind maps and flowcharts. Select a shape and tap **+** to add a connected node. Arrows follow as you move shapes.
- **Reuse a drawing.** Copy or export the whole board or just a selection as PNG or SVG. Back up the editable SVGs in your vault’s `Sketchleaf/` folder. Removing a board from a note leaves its file in place.

![Tablet drawing tools and a flowchart](https://raw.githubusercontent.com/lfu-frank/sketchleaf/main/docs/tablet.png)

## Settings at a glance

| Section | What you can change |
| --- | --- |
| LaTeX handwriting recognition | Choose the provider and model, test the key, sync it to a trusted device or clear it. |
| This device | Choose English or Chinese, input mode and canvas theme. On tablets, position the toolbar and adjust palm rejection. |
| Board & drawing | Choose plain, dotted, grid, ruled or Cornell paper. Set pen color, width, pressure, hold to straighten, automatic editing and tablet eraser behavior. |
| Devices | Pair, reconnect automatically, start companion mode or forget a device. Connection options include the local address and optional Worker. |
| Maintenance & diagnostics | Run checks on a temporary board or reset drawing preferences without deleting drawings. |

[Manual installation](docs/guide.md#manual-installation) · [Connection help](docs/guide.md#connection-settings) · [Report an issue](https://github.com/lfu-frank/sketchleaf/issues) · [MIT license](LICENSE)
