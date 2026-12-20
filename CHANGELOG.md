# Changelog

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
