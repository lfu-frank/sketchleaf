# Changelog

## 0.44.3 — Simplified pairing

**Before upgrading from file-based pairing**, submit your drafts and confirm both devices have saved their edits. After updating, forget the old pairing on both devices and scan a new QR. [Migration and recovery](https://github.com/lfu-frank/sketchleaf/blob/main/docs/guide.md#connection-settings)

- Pair a Mac and iPad over the local network by default. No internet connection or signaling files are needed. Automatic reconnect uses the saved address.
- Vault-file pairing has been retired. Note and SVG sync is unchanged. Existing LAN and Cloudflare Worker pairings are preserved.
- Cloudflare Worker is optional and marked Beta. Its configuration appears only when selected. Both methods need direct WebRTC connectivity.
- Choose English, 简体中文 or Follow Obsidian for settings, pairing and diagnostics on each device.

For manual installation, copy `main.js`, `manifest.json` and `styles.css` into `.obsidian/plugins/sketchleaf/`. Keep your existing settings and drawings.

## 0.44.2 — Settings language

- Choose Follow Obsidian, 简体中文 or English for settings, pairing dialogs and diagnostics on this device. Board tools continue to follow Obsidian.

## 0.44.1 — Connection settings

- Show Worker credentials and import controls only for Cloudflare Worker (Beta). Select it before first setup. Existing pairings keep their method and saved credentials.

## 0.44.0 — Local network pairing

- New desktop QR invitations use a temporary private IPv4 listener by default. Both devices need 0.44.0 or later. Reconnect with the stored address and rotated pairing key.
- Existing pairings keep their transport. Vault sync remains available and Cloudflare Worker is an opt-in Beta.
- Keep syncing notes and SVGs separately. Only connection setup uses the temporary listener.

## 0.43.2 — Community scan fixes & attested releases

- Remove all Obsidian community CSS lint warnings in `styles.css`: replace `column-gap` with `gap`, eliminate `display: contents` layout wrappers, remove all `!important` overrides (using `--ii-cursor` and clean cascade ordering), and replace `:has()` selectors with JS-maintained scoped state classes (`.ii-has-board`, `.ii-only-edit-action`, `.ii-swatch`, `.ii-dark-dialog`).
- Add `.github/workflows/release.yml` to build from locked dependencies, attest build provenance (`actions/attest-build-provenance`) for `main.js`, `styles.css`, and `manifest.json`, and publish only the 3 Obsidian release assets without extra archive files.
- Update manual installation docs to install directly from the 3 release files (`main.js`, `manifest.json`, `styles.css`) and add automated tests covering scoped native edit controls, grab/dark CSS, and clipboard isolation/download fallback.

## 0.43.1 — Tablet toolbar

- Center icons and color swatches on both side rails, including companion mode.
- Start each tablet editing session with the selection pointer. Keep partial erasing in the eraser settings and remove its duplicate from More.

## 0.43.0 — Community review preparation

- Require Obsidian 1.8.7 for local storage. Keep existing boards, drafts, pairing IDs and pending queues.
- Remove Node imports from the plugin. Desktop relay owners can import their existing files into Obsidian secret storage (1.11.4+). Vault signaling and paired tablets keep the existing protocol.
- Validate IDs and connector references on snapshots and incremental updates. Preserve the live editing preference on reset and check open boards before forgetting a pairing.
- Add searchable settings with a legacy renderer, use window-specific timers and move fixed presentation rules into CSS.

## 0.42.0 — Independent GoodNotes-style Pad popover cards (Shapes, Style, Eraser & More)

- Separate the fullscreen Pad tool rail (`.ii-quick`, always a calm fixed `58px` frosted capsule that never stretches) from a dedicated floating popover card (`.ii-pad-popover`, `268px` frosted glass card with title header & close button) floating cleanly beside the rail.
- Isolate each popover into its own clean purpose-built layout — zero mixed controls or stuck colors:
  - **Shapes popover**: clean 4-column icon+label shape grid (`矩形 / 椭圆 / 直线 / 箭头 / 曲线 / 连线 / 识别`), with no colors or dropdowns leaked underneath; picking any shape **closes the popover immediately** and dynamically updates the Shapes rail icon to show the armed shape.
  - **Style popover** (`●` color dot or second tap on active Pen/Highlighter): dedicated horizontal color swatch row + 3-column stroke width pills + clean dropdowns (favorite pens / fill / corner radius / line style).
  - **Eraser popover**: 2-column iOS-style `[整笔 | 局部]` segmented bar + 3-column eraser radius buttons + full-width `[擦完返回]` toggle.
  - **More (`⋯`) popover**: clean 2-column labeled tile grid (`局部擦除 / 抓手 / 纸张 / 缩放 / 深浅主题 / 图形模板 / 导出图片 / 在 iPad 书写`), auto-closing on action.
- Auto-dismiss any open Pad popover on Apple Pencil touch-down or 1-finger canvas pan.

## 0.41.0 — Default-left Pad rail, redesigned popover drawer state machine & single-active tool fix

- Set the Pad floating tool rail to **default to the left edge** (`padDockPos` default `'left'`, still switchable to right or bottom anytime) so right-handed Apple Pencil users get immediate left-thumb tool switching and an unobstructed bottom edge.
- Fix the **Shapes + Text (and Shapes + Eraser) duplicate highlight bug**: derive toolbar active state from a single source of truth (`p.mode` + `moreOpen`) so strictly one primary tool button is highlighted at any time and switching from Shapes to Text immediately closes the shapes panel.
- Redesign fullscreen Pad toolbar interaction into a clean **Minimal Rail + Auto-Dismiss Popover Drawer** model (similar to Apple Freeform / Procreate / GoodNotes):
  - Switching to Pen, Highlighter, Eraser, Select, Lasso, or Text keeps the canvas unobstructed with just the slim left rail + live color/style dot (`styleBtn`).
  - Tapping the already-active tool (Pen / Highlighter / Eraser / Shapes) or tapping the color/style dot toggles its contextual floating popover cleanly — never randomly jumping back to Pen when tapping Eraser or Text again.
  - Touching Apple Pencil to the canvas automatically dismisses any open popover so you never have to close drawers manually.
  - Hide redundant left-rail selection actions when the in-canvas floating selection bar (`selBar`) is already displayed.

## 0.40.0 — Studio Pad ergonomics: Left/Right/Bottom dock, direct tools & Apple Pencil workflow

- Add **Left / Right / Bottom floating Pad dock positions** (`sketchleaf:pad-dock`), switchable in one tap from the top-right capsule or Settings: right-handed Apple Pencil users can dock tools vertically on the left edge for left-thumb access while keeping the entire bottom edge clear for a resting palm (and left-handed users can dock on the right).
- Optimize Pad tool ergonomics:
  - Promote **Lasso** and **Text** directly onto the primary Pad tool dock alongside Pen, Highlighter, Eraser, Select, Shapes, and More.
  - Add **independent color & stroke-width memory** per tool family (Pen vs Highlighter vs Shapes) and **Eraser mode memory** (remembers Stroke vs Partial eraser when toggling back to Eraser).
  - Add one-tap **Palm Lock toggle** (`加强防误触锁`) right in the top-right capsule and a one-tap **Dark/Light Canvas toggle** in the view controls.
- Upgrade Apple Pencil ergonomics:
  - Add **Apple Pencil Hover preview cursor** (live pen-tip stroke-width dot and dashed eraser radius ring before touching the glass).
  - Support **stylus barrel/side eraser button** (`buttons & 32` / `button === 5`) for instant temporary erasing without leaving the active pen tool.
  - Support **double-tap with Apple Pencil or finger** on any shape or text label in Select mode to edit its label directly.

## 0.32.0 — Reliable iPad 1-finger pan, Apple Pencil shape resizing, persistent eraser & redesigned Pad dock

- Fix iPad 1-finger canvas panning: raise resting-palm rejection threshold (`> 95px` so realistic fingertip contacts aren't rejected), stop `lostpointercapture` from cancelling active touch pan/pinch gestures, remove redundant pointer capture calls, and add a seamless `TouchEvent` finger pan/pinch fallback for iPadOS WKWebView.
- Enable 8-point shape resizing on tablets with Apple Pencil and finger support (`20px` touch-friendly circular handles, live connector port tracking, and embedded label auto-centering).
- Change tablet eraser default (`autoResume: false`) so erasing stays on the Eraser tool like standard iPad note apps, with an inline one-tap `擦完返回 / Auto-return` toggle pill right in the eraser bar.
- Redesign fullscreen Pad UI toward GoodNotes / Apple Freeform ergonomics: split floating top-left (`Undo/Redo`) and top-right (`Fit/Zen/Done`) frosted capsules leaving the top center unobstructed, unified bottom 2-tier pen dock grouping color swatches + stroke widths + favorite pens together above elevated primary tool buttons with active indicator dots and 44pt HIG touch targets.

## 0.31.0 — Interactive Minimap, Z-order layering & HD PNG/SVG export

- Add an interactive translucent **Minimap** in the bottom-right corner on desktop editing mode (toggleable from the view pill), showing a live overview of all board content and a blue viewport frame with click-to-jump and drag-to-pan navigation.
- Add **Z-order layer controls** (`Bring to front`, `Bring forward`, `Send backward`, `Send to back`) in the floating selection inspector, selection menu, and desktop shortcuts (`]` / `[`, plus `Shift` for front/back), preserving attached connector links and full undo/redo compatibility.
- Add an **Export & Copy dialog** (`1×` / `2×` / `3×` HD PNG with light, dark, or transparent background and optional paper grid, plus one-click Copy PNG to clipboard, Download PNG, Copy SVG, and Download SVG).

## 0.30.0 — Shape fills, rounded corners, stroke width inspector & auto-centered node labels

- Add soft CS-friendly **shape fill colors** (none, slate, blue, red, green, amber, purple at 85% opacity) for rectangles and ovals with dark-canvas adaptive tints while preserving light-paper fills in saved `.svg` files.
- Add **corner radius presets** (`Sharp 0`, `Rounded 12`, `Pill 24`) for rectangles, stored as standards-compliant `<rect rx="...">` elements in `.svg` for crisp rendering in every external viewer and full backward compatibility with unstyled polylines.
- Add **fill color, corner radius, and stroke width** pickers to both the shape creation bar and the floating selection inspector (all undoable and WebRTC-synced).
- Upgrade **node-embedded labels**: press `Enter` on any selected shape on desktop to edit its centered label immediately; resizing a labeled shape or changing its font size from the floating bar now automatically re-centers the label inside the host shape without distorting its typography.

## 0.29.0 — Modular codebase, desktop fullscreen editing, CS smart snapping & dark canvas mode

- Modularize the 4,400+ line `main.js` monolith into 8 clean `src/` modules (`i18n`, `svg`, `board`, `geometry`, `input`, `panel`, `sync`, `plugin`) with a zero-runtime-dependency Node build script (`build.cjs`) that produces the exact 3-file Obsidian release bundle.
- Launch full-screen Miro editing (`100vw × 100dvh`) immediately when clicking Edit on desktop (preserving note scroll position with a matched placeholder) and restore cleanly inline on Done or Escape.
- Upgrade CS diagram auto-snapping:
  - Snap start corner, moving edges/centers, and **equal width / equal height** (`= W` / `= H` teal brackets) while creating or resizing rectangles and ovals.
  - Snap **equal spacing** (smart distribution with pink gap indicators) while moving nodes alongside neighbors.
  - Add subtle horizontal/vertical auto-snap (`±4°`) for straight lines/arrows, glowing target port rings when locking connectors, and `Cmd/Ctrl + drag` temporary snap bypass.
- Add device-local **Canvas appearance** (`auto` / `light` / `dark`) for Obsidian dark-theme support: renders dark canvas (`#1e232c`), subtle dark paper dots/grids, and high-contrast adaptive ink on screen while keeping saved `.svg` files light-paper friendly and printable.

## 0.28.0 — Phase 3: Miro-style desktop workspace & direct canvas editing

- Refactor desktop editing UI into a canvas-first Miro layout: left vertical floating tool rail, top-right floating action pill, bottom-left Undo/Redo pill, bottom-right Zoom (`-` / `%` / `+`), Fit, Paper & Templates pill, top-center tool options, and spacious expanded desktop dialog (`1520×960` max).
- Add 8-point selection resize handles (`nw/n/ne/e/se/s/sw/w`) on desktop with Shift aspect-ratio lock, Alt center scaling, live edge snap guides, automatic text font-size scaling, and attached connector port tracking.
- Upgrade desktop alignment guides into real magnetic snap-to-align (`±6px` threshold) during both object moves and resizes.
- Add Miro-style hover connection ports on rectangles and ovals in Select mode: hover any shape to reveal its 4 blue ports and drag directly from a port to create a snapped connector arrow without leaving Select mode.
- Upgrade desktop text creation and node double-click editing to a non-modal inline canvas editor inside `.ii-hud` with live zoom-matched font size, color, auto-commit on outside click, and quick font-size + alignment controls in the floating selection inspector.

## 0.27.0 — Phase 2: Edge-to-edge iPad writing experience & floating Pad UI

- Make full-screen tablet editing and companion mode truly edge-to-edge (`100vw × 100dvh`) with translucent frosted-glass floating top pill and bottom pen dock so toggling tools never shifts the canvas.
- Add a one-tap bottom-toolbar collapse button (Zen mode) in full-screen tablet mode and an inline Stroke/Partial eraser switcher right in the eraser bar.
- Add standard iPad note-app gestures: two-finger quick tap to Undo and three-finger quick tap to Redo (with movement/pinch rejection and subtle HUD toast feedback).
- Upgrade Hold-to-Shape: holding still at the end of a pen or highlighter stroke now automatically snaps rectangles, ovals, hand-drawn arrows, and straight lines into crisp geometry.
- Add an edge-clamped in-canvas floating selection bar above lasso/tap selections on tablet for instant recolor, duplicate, group/ungroup, save template, and delete.

## 0.26.2 — Prevent iPad ghost click-through after tapping Done/Edit

- Add a capture-phase ghost-click shield on `window` (`touchend`/`mousedown`/`mouseup`/`click`) when tablet Edit/Expand/Done activates on `pointerup`, preventing the follow-up WebKit synthetic click from hitting buttons underneath the closed full-screen board while immediately allowing any subsequent real tap.

## 0.26.1 — Reliable cross-version device sync, one-sided disconnect, and live status UI

- Negotiate peer identity, version, and capabilities inside the existing WebRTC SDP wrapper (100% compatible with 0.25.x peers) and automatically quantize outgoing wire coordinates to integers when talking to legacy peers, preventing "Invalid preview data. Disconnected" errors across mixed versions.
- Fix floating-point drift on move/paste and ensure SVG `extent()` uses clean integer bounds.
- Flush `bye` / `bye:forget` packets before closing `RTCPeerConnection` and mark peer-initiated disconnects as intentional on the receiving device so disconnecting or forgetting on either Mac or iPad cleanly stops both sides without triggering a reconnect loop.
- Add live device connection status indicators in the Obsidian desktop status bar (with one-click disconnect/reconnect menu), on boards (green connected badge), and in Sketchleaf settings (status dot with peer device name and version).

## 0.26.0 — HiDPI dual-layer canvas and smooth Bezier ink foundation

- Split board rendering into a static backing canvas and a transparent live-ink overlay canvas (`liveCanvas`) so active strokes, selections, guides, and ports never repaint the underlying paper and committed ink.
- Add `ResizeObserver`-driven dynamic viewport sizing (`viewW`/`viewH`) and real `devicePixelRatio` HiDPI scaling (with iOS WebKit pixel caps) for sharp, aspect-adaptive full-screen rendering.
- Upgrade ink rendering to midpoint quadratic Bezier curves with smooth interpolated variable-width pressure segments and 1-decimal sub-unit precision while preserving full backward compatibility with all legacy integer SVGs.
- Add a non-blocking `.ii-hud` overlay mount inside the board viewport to prepare for upcoming Pad and Desktop floating UI overhauls.

## 0.25.1 — Reliable letter-by-letter tablet stylus writing

- Ignore stale `lostpointercapture` events from a finished stroke when iPadOS reuses the same stylus `pointerId` for the next rapid stroke, and release pointer capture explicitly when strokes end.
- Prevent default WebKit touch/Scribble/selection gestures on the editing canvas and add a stylus `TouchEvent` fallback with seamless `PointerEvent` adoption when iPadOS drops `pointerdown` or `pointerup`.
- Accept stylus `pointermove` recovery whenever `(buttons & 1)` or `pressure > 0` (fixing iPadOS `buttons === 0` quirks while keeping hover ignored), and avoid focusing the canvas on tablet.
- Prevent resting palm taps right after pen lifts from silently switching the tool to Select, clear stale toolbar/window pointer state when the pen returns to the canvas, and defer standalone SVG disk flushes while actively writing.

## 0.25.0 — Full-screen tablet editing and explicit submission

- Tap Edit on a tablet to start full-screen with the pen selected. Tap Done with a finger to return directly to the note.
- Keep paired edits in a device-local draft until Done. Exclude unfinished work from peer snapshots, pen previews and SVG saves. Restore local drafts when reopening the board.
- Keep standalone autosave and retry of previously submitted edits.

## 0.24.1 — Tablet writing and view controls

- Keep live previews moving while delaying board redraws between letters and grouping SVG writes after a pause. Keep the local recovery journal and periodic saves.
- Preserve tablet pen additions in the existing paired queue during an automatic reconnect to the same board.
- Handle tablet expand and Done on release inside the button, including when the follow-up click is missing. Reuse the loaded board when expanding.
- Tested timed handwriting, touch controls and reconnect replay in Chrome. Physical iPad verification is pending.

## 0.24.0 — Continuous handwriting in live sessions

- Keep drawing while prior strokes await disk confirmation. Paired 0.24.0 devices send up to 32 outstanding edits and transfer changed ranges after the initial snapshot. Compatible older devices retain their existing protocol.
- Keep ordinary save indicators out of the pen's way and defer incoming redraws during active ink. Errors and retry controls remain accessible.
- Cache committed ink on larger boards, reuse parsed content for matching SVG bytes and batch incoming additions on the saving device.
- Exercise slow writes with 41 strokes across two local WebRTC peers, reconnect replay, cache invalidation and undo in Chrome. Physical iPad and external file sync still need verification.

## 0.23.3 — Short handwriting strokes

- Draw dots explicitly while writing and on redraw. Keep a pressure-confirmed dot when pen capture ends early.
- Accept a pressed, moving tablet pen when the initial down event is missing. Keep the final position alongside coalesced samples.
- Journal each tablet stroke immediately and group rapid strokes into SVG writes over a 240 ms window. Each stroke still has its own undo action.

## 0.23.2 — Tablet palm rejection

- Let the stylus take over from a touch gesture or a held toolbar button. Resting fingers can remain on the screen between strokes.
- Keep sampled pen and highlighter strokes when pointer capture is interrupted. Cancelled erases, moves and unfinished shapes still leave the board unchanged.
- Add an optional device-local **Enhanced palm rejection** switch for pen and highlighter tools. The hand tool still supports touch navigation.

## 0.23.1 — Recovery and live editing

- Limit stale SVG repair to the current board connection so reconnecting respects deletions synced while offline.
- Record unsaved SVG edits locally and retry them when the board reopens. Save a separate recovery SVG from an open board after a failed write.
- Send smaller drawing previews between updated peers and retain full snapshots for older peers.
- Skip redundant SVG parsing and use cached stroke bounds for painting, selection and erasing.

## 0.23.0 — Pen and touch tools

- Recall four local pen or highlighter presets and choose a small, medium or large partial eraser.
- Recolor a lasso selection, arrange it, or save it as a template. Select one node from an inserted diagram with a single tap.

## 0.22.0 — Diagram templates

- Insert a linked list, binary tree or flowchart with grouped labels and bound connectors.
- Double-click a node to edit its label and save named selections locally for reuse.

## 0.21.0 — Groups and layout

- Group and ungroup objects, align edges and centers, distribute spacing and scale selections.
- Keep group relationships in existing SVG IDs and remap groups on duplicate and paste.

## 0.20.0 — Editable connectors

- Select an existing line to change its path, arrowheads and stroke style. Drag endpoints and the diamond curve handle with a mouse, stylus or touch.
- Snap straight, curved and orthogonal lines to shape ports. Preserve arrowheads and bends when moving nodes.
- Show a dashed circular cursor over a broken stroke for partial erase.
- Keep the existing SVG and live protocol. Detect editable paths from their polyline geometry.

## 0.19.1 — One connection for all boards

- Update both devices together. Protocol 4 multiplexes new and existing boards over one paired session with independent save acknowledgements and replay queues.
- Manage live editing only in settings. Re-enabling reconnects using the existing pairing.
- Keep six primary controls in the mobile toolbar and wrap additional tools on narrow screens.

## 0.19.0 — Object editing and routed lines

- Open desktop boards in select mode and label the partial eraser.
- Copy, cut and paste selections across boards in one vault. Remap connector references on paste.
- Draw arcs and orthogonal paths with independent arrowheads and line styles using existing SVG polylines.

## 0.18.0 — Desktop navigation and pen controls

- Pan with the right button, zoom on focused boards, toggle selections, constrain shapes, duplicate by dragging and nudge with arrow keys.
- Choose three widths directly on tablet, smooth pen pressure, filter large touch contacts and return after erasing.
- Distinguish disabled live editing, existing pairings and connection attempts when scanning a code.

## 0.17.0 — Shared editing

- Both devices can edit the selected board over WebRTC. The scanning device saves the SVG and acknowledges changes. Update both devices before connecting.
- Queue unconfirmed changes locally and retry when the same board is shared again.
- Remove temporary code exchange, link pasting and legacy relay settings. Show companion controls on the scanning device.

## 0.16.0 — Direct selection and line styles

- Keep the desktop toolbar on one line and move history, duplicate and delete below the board.
- Tap to select shapes on touch devices. Drag the selection to move it.
- Save dashed and dotted geometry in SVG. Older versions require an update to edit boards using these styles.
- Hide manual pairing by default. Enable it under Advanced if needed.

## 0.15.0 — Separate desktop and tablet toolbars

- Choose shapes, selection, text and drawing tools directly on desktop. Adjust color and view below the canvas.
- Keep history and view controls above the tablet canvas and drawing tools below it.
- Remove finger drawing and ignore legacy preferences. Use a pen for ink, one finger to pan on tablets and two to zoom. Touch still works for text.

## 0.14.0 — Local input preferences

- Switch between automatic, desktop and tablet controls independently on each device.
- Add focused keyboard shortcuts, help, temporary mouse panning and pointer-centered zoom.
- Add larger tablet controls, fixed undo and redo, and single-finger navigation when finger drawing is off.

## 0.13.0 — Private Cloudflare pairing

- Carry the relay address and a scoped writer ticket in the QR. Remember the paired device and use the relay on reconnect.
- Add an encrypted round-trip check on provisioned desktops, role-specific authorization and request limits. Keep vault and manual pairing available.
- Update both devices and recreate old pairings to use the new transport.

## 0.12.1 — Pairing progress

- Show the request, response and direct connection stages. Dismiss the dialog without cancelling pairing to run vault sync.
- Keep the three-minute scan window and allow up to ten minutes for vault signaling from QR creation.

## 0.12.0 — Companion mode and remembered devices

- Pair with a QR code or a temporary Obsidian link. Remember one device locally and retry after connection loss.
- Use encrypted signaling files in a synced vault, or configure a self-hosted HTTPS relay on both devices.
- Start companion mode on the tablet, then choose Write on iPad on Mac. Unfinished edits delay switching. Manual pairing remains available.

## 0.10.0 — Device sessions

- Pair once per WebRTC session. Choose Send this board to switch drawings, including after closing all views.
- Show the device role and connection state in settings. Disconnect even with no boards open.
- Match frames by board ID and folder. Defer switching while the receiving board has unfinished edits. Live preview requires updating both devices. SVG storage is unchanged.

## 0.9.1 — Fit and paper fixes

- Fit all now frames the actual drawing, including text and pressure strokes, independently of the SVG page size.
- Redraw dots, grid and ruled lines directly on the canvas when changing paper. Paper remains a local display preference.

## 0.9.0 — Tablet editing preview

- Both tool tabs now include erasers and editable multiline labels. Tap the eraser again to resume the last drawing tool.
- Pan and zoom in all directions. The SVG grows to include new strokes, with no fixed page count.
- Prevent overlapping toolbar presses and discard interrupted gestures. Fix fast eraser passes and preserve negative coordinates during selection and live preview.
- Upgrade both devices first. New text and expanded SVG bounds require 0.9.0.

## 0.8.0 — Sketchleaf preview

- New plugin ID, drawing folder and Markdown block name. Reads the private prototype format without rewriting notes.
- English and Simplified Chinese interface, native preferences, and an option to disable live preview.
- Moved diagnostics from the command palette to settings. Only the drawing board insertion command remains.
- Includes pressure-sensitive strokes, partial erasing, selection, shapes, connectors, zoom, board extension and one-way WebRTC preview.
- The iPad and Mac combination has not been tested on physical devices.
