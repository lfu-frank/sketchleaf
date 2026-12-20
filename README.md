# Sketchleaf

Draw diagrams and handwritten notes between paragraphs in Obsidian. Each board is an editable SVG in your vault. Drawing and export work offline, without an account.

[Install from Obsidian Community](https://community.obsidian.md/plugins/sketchleaf) · [User guide](docs/guide.md) · [简体中文](README.zh-CN.md) · [Release notes](CHANGELOG.md)

![A binary search tree with the path to 3 highlighted](https://raw.githubusercontent.com/lfu-frank/sketchleaf/main/docs/tree.png)

## Draw your first board

1. In Obsidian **1.8.7 or later**, open **Settings → Community plugins → Browse**, search for **Sketchleaf**, then install and enable it.
2. Place the cursor on a blank line in a note. Run **Sketchleaf: Insert drawing board** from the command palette.
3. Choose the pen to write, or connect two shapes with an arrow. Move a shape with the pointer and the arrow follows.
4. Select **Done** to return to the note. Use **Edit** to reopen the board in Live Preview or Reading view.

On desktop, press `?` on a focused board for shortcuts. On a tablet, select the pen to write with a stylus, drag with one finger to pan and pinch to zoom.

## Storage and privacy

- **Files.** Sync and back up the `Sketchleaf/` folder with your notes. Exclude it from orphan-file cleaners. Copying a board block reuses the same SVG. Deleting the block keeps the file.
- **Sharing.** Unpaired boards save automatically. [Pairing](docs/guide.md#pair-two-devices) gives both devices access to all boards in the vault. Edits stay local until you select **Done**. Paired devices reconnect automatically by default.
- **Network.** WebRTC carries drawings directly between devices. Pairing exchanges encrypted messages through vault sync or an optional [private Cloudflare Worker](relay/README.md). The Worker sees IP addresses, room IDs, tickets, timing and message sizes. To import an existing relay address and key, Sketchleaf reads only the configuration files you select.
- **Clipboard.** Copy PNG and Copy SVG write to the system clipboard. Copying objects between boards uses Sketchleaf’s internal clipboard.

[Manual installation](docs/guide.md#manual-installation) · [Report an issue](https://github.com/lfu-frank/sketchleaf/issues) · [MIT license](LICENSE)
