# Changelog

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
