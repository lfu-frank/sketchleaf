# Sketchleaf user guide

[Quick start](../README.md) · [简体中文](../README.zh-CN.md) · [Release notes](../CHANGELOG.md)

## Edit a board

Both desktop and tablet start with the pointer. Click or tap a shape to select it. Drag it to move it, or use the lasso to select several objects. Tap empty space to clear the selection.

| Action | Desktop | Tablet |
| --- | --- | --- |
| Draw | Press `P` and drag | Select the pen and write with a stylus |
| Pan and zoom | Space-drag to pan, scroll to zoom | Drag with one finger, pinch with two |
| Edit a label | Select a shape and press Enter | Double-tap a shape with the pointer selected |
| Erase part of a stroke | Choose Partial erase | Tap the active eraser again and choose Partial |
| Export | Open Export or copy image | Open More → Export |

Press `?` on a focused desktop board for the full shortcut list. On tablets, move the toolbar to the left, right or bottom. Tap the active pen to change its color and width. If your palm moves the canvas, enable **Enhanced palm rejection** in **Settings → Sketchleaf** and use the hand tool to pan while writing.

### Diagrams and templates

Drag a connector to a blue port on a rectangle or ellipse. To reshape a curve, select it and drag the diamond handle. Hold Cmd/Ctrl while dragging on desktop to bypass snapping.

Use Cmd/Ctrl+G to group a selection and Cmd/Ctrl+Shift+G to ungroup it. When copying between boards, include both nodes and their connector to preserve their links. The internal clipboard lasts for the current plugin session.

Open **Diagram templates** from the desktop toolbar or **More** on a tablet. Start with a linked list, binary tree or flowchart, or save your selection as a reusable template. Custom templates and favorite pens stay on this device.

## Pair two devices

Use file sync alone if you switch devices between sessions. Wait for sync to finish before editing on the other device. For live editing, pair only devices you trust. Each can read and change every board in the vault.

1. Use matching Sketchleaf versions. Open the same vault on both devices, finish syncing, join the same local network and keep both apps open. Enable **Live editing** in Sketchleaf settings on both devices.
2. With 0.44.0+ on both devices, allow local network access. On the Mac, open **Settings → Sketchleaf → Device connection → Show QR**. Scan with the iPad camera, check the displayed address and confirm within three minutes. Keep the QR code private.
3. Wait for **Connected**. Ethernet and Wi-Fi can share a network. Guest networks that isolate devices may block WebRTC. Continue syncing notes and SVGs separately.
4. Open the same board on both devices. To let your Mac choose the board on your iPad, start companion mode on the iPad and select **Write on iPad** on the Mac.
5. Select **Done** on each device to submit its draft. The scanning device writes the SVG. **Saved by peer** confirms that local write. Wait for vault sync before switching to offline editing.

Closing a paired board without submitting keeps the draft on that device. Reopen it there to continue. Avoid simultaneous changes to the same object, which can produce duplicates.

### Connection settings

New invitations default to **Local network**. The desktop listens on one private IPv4 address and a random high port during setup. Local HTTP carries authenticated requests and AES-GCM encrypted connection messages. The listener closes when WebRTC connects or setup ends. No JSON sync or internet is needed to pair. Allow incoming connections on trusted networks. With multiple interfaces, select the address on the tablet’s network.

Automatic reconnection uses the saved IP and port. If the Mac changes addresses, restore the previous network if needed to finish pending saves. Once both sides have saved, forget the pairing and scan again. A DHCP reservation can keep the address stable.

**Upgrading from file-based pairing** — Starting with 0.44.3, Sketchleaf stops exchanging connection messages through vault files. Existing local network and Worker pairings are unaffected. For a retired pairing, finish pending saves on the previous version before forgetting the device on both ends and scanning a new QR. If saves are pending after upgrading, keep the pairing and local storage intact and temporarily restore the previous version to finish them. Old encrypted files in `Sketchleaf/Connections/` are left untouched.

Under **Connection options → New pairing method**, choose Local network or Cloudflare Worker (Beta). Both require a direct WebRTC connection.

Pairing stores a device key, any relay ticket and your reconnect preference in local Obsidian storage. Unpaired installations make no automatic connections. Paired devices reconnect on startup and resume by default. **Disconnect** ends the session. Disable **Live editing** to pause it across restarts. **Forget** removes the pairing and keeps drawings and relay settings.

WebRTC uses no external STUN or TURN servers. Restricted networks or messages above four million serialized characters can interrupt a session.

### Optional private relay (Beta)

The desktop configuring a [private Cloudflare Worker](../relay/README.md) needs Obsidian 1.11.4 or later. Local network pairing works without a Worker. Relay messages expire after three minutes.

Disconnect before changing the relay. For a new pairing, choose **Connection options → New pairing method → Cloudflare Worker (Beta)** to reveal the relay fields. Enter its HTTPS origin and key, or use **Import files** to select `origin` and `signal.json` from `~/.config/sketchleaf/`. These files supply the address and ticket-signing key. Verify the address and choose **Save relay**. Obsidian stores the configuration in secret storage under `sketchleaf-signal`. To keep an existing pairing, use the same address and key, then select **Connect**.

## Recover a drawing

A fenced `sketchleaf` block contains the ID of its file at `Sketchleaf/<id>.svg`. Insert a new board for an independent drawing. If you want to edit the SVG in another app, export a copy. Sketchleaf stops writing if it detects an unexpected file format.

If a save fails, keep the app open. Tap the status to retry on the saving device, or choose **Save recovery copy** to create a separate SVG at the vault root. Reopening the board retries locally recorded writes. For pending paired edits, reconnect the same devices and reopen the board. Keep the pairing and local storage intact until the save is confirmed.

Run **Settings → Sketchleaf → Diagnostics and reset → Run checks** to test an isolated board and, when available, two local WebRTC peers. [Report issues](https://github.com/lfu-frank/sketchleaf/issues) with versions, device and reproduction steps. Omit private notes, keys and QR codes.

## Manual installation

Back up your vault. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/lfu-frank/sketchleaf/releases/latest) and place all three files directly inside `.obsidian/plugins/sketchleaf/` (earlier releases up to 0.43.1 also include `sketchleaf-<version>.zip`). For upgrades, replace only those three files so settings and boards are preserved. Reload the plugin list and enable Sketchleaf. Users of the private Inline Ink prototype should first read the [migration notes](migration.md).

## Development

Edit the JavaScript files in `src/`. With Node.js, Chrome, zip and unzip installed, run `npm ci`, `npm test` and `npm run package`. Use `npm run build` to rebuild only `main.js`. The build bundles Kazuhiko Arase’s MIT-licensed qrcode-generator. The package task verifies the release files and creates the installation ZIP in `dist/`.

Automated tests use synthetic pen and touch events on macOS. Physical iPad pressure and cross-device pairing still need verification.
