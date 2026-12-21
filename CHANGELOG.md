# Changelog

## 0.53.0 — Handwritten formulas and faster diagram editing

- Select handwritten math and convert it to editable LaTeX with Gemini, Qwen or OpenAI. Review the result and rewrite individual symbols on iPad.
- Choose a model and test your own API key in **LaTeX handwriting recognition**. Recognition sends handwriting to your provider and may incur charges. Sharing settings with a paired device also sends the key and requires confirmation to save.
- Search 14 diagram templates, add a connected shape with **+**, and route arrows vertically or horizontally.
- Try Cornell paper or export just the selected objects as PNG or SVG.

Update both devices for the new tools. Tap **Done** on each device and wait for saves before upgrading. Your usual vault sync still handles notes and saved SVGs.

## Implementation notes for 0.53.0

- **Miro-style Quick-Add `+` node triggers on Desktop & Pad (`src/panel.js`, `src/panel-render.js`)**:
  - Selecting any unlocked 4-port node now displays four crisp outer **`+`** triggers around the selection frame. **Click** any `+` to instantly spawn an equal-sized sibling/child node spaced `88px` in that direction (inheriting shape, color, fill, corner radius, and dash style) connected with an arrow; **drag** from any `+` to seamlessly route a free connector or place a linked node anywhere.
- **Vertical & horizontal orthogonal step routing (`src/geometry.js`, `src/panel.js`)**:
  - Added vertical step routing (**`stepV` / 纵阶梯折线**) with lossless 4-point SVG polyline round-trip and centered edge labels, plus automatic `stepV` selection when dragging a step connector from a top or bottom port.
- **Cornell Notes paper & searchable 14-template library (`src/geometry.js`, `src/templates.js`, `src/panel.js`, `src/plugin.js`)**:
  - Added **Cornell Notes (`康奈尔`)** paper (`paper = 4`, keeping existing `0–3` indices intact) featuring a top header band, classic left cue-column vertical divider, and infinite ruled main note lines adapted for both light and dark canvases.
  - Added live bilingual keyword search to the **Diagram templates** dialog plus a new **Notes & frames (`笔记与框架`)** category and 4 templates (**Mind map**, **2×2 matrix**, **Cornell notes frame**, and **Layered architecture** — 14 built-in templates total).
- **Visual floating selection bar & Selection-only export (`src/panel.js`, `src/panel-render.js`, `styles.css`)**:
  - Replaced raw native `<select>` dropdowns for Fill Color and Corner Radius inside the floating selection bar with 1-tap visual **fill swatches** and **corner-radius pills (`直 / 圆 / 囊`)** across Desktop and Pad.
  - Added **Selection only (`仅导出选区`)** to the Export dialog (PNG 1×/2×/3× & SVG copy/download) plus an **Export selection (`导出选区为图片`)** right-click context menu shortcut.
  - Upgraded LaTeX formula corner-handle and scale resizing to recompute exact bounding dimensions with `measureMath`.
- **Architecture modularization (`build.cjs`, `src/panel.js`, `src/math-studio.js`, `src/panel-render.js`)**:
  - Split the 4,344-line `src/panel.js` cleanly into 3 focused modules (`src/panel.js` controller, `src/math-studio.js` Formula Studio modal, and `src/panel-render.js` dual-layer rendering, minimap & export) compiled seamlessly into `main.js`.

## 0.52.4 — Reliable stroke-invariant local character recognition & live preview in Formula Studio patch mode

- **Stroke-count-, stroke-order-, and aspect-ratio-invariant local recognizer (`src/math.js`)**:
  - Replaced the brittle stroke-count-coupled matcher in `guessLocalMathChar` with a fast **16×16 blurred raster cosine similarity** matcher featuring semi-anisotropic aspect normalization (keeping extreme bars like `-`/`1` isotropic), so real human handwriting — including 2-stroke `a/b/d/h/n/p/r/u`, tall-skinny or wide-flat proportions, 3-o'clock/9-o'clock `o`/`0`, print/cursive `a` & `y`, tilted `-`, uppercase `B/C/D/G/P/R`, and letters accompanied by an accidental micro-dot — reliably produces instant 1-tap zero-AI candidates.
- **1:1 HiDPI formula canvas sizing, live 220 ms preview & above-the-fold layout (`src/panel.js`, `styles.css`)**:
  - Dynamically synced `padCanvas` backing dimensions (`padW × padH`) 1:1 with its live CSS pixel box (`syncPadSize()`), eliminating the `1.35×–2.0×` coordinate/aspect distortion across compact patch mode, split-screen, and portrait viewports.
  - Added a 220 ms live debounce refresh in `appendPadPoint` that reads uncommitted `padActive.stroke` (and unlocks action buttons if iPadOS WebKit drops `pointerup`), so single-character local candidates always show up immediately without requiring an extra lift or AI call.
  - Compacted the rewrite pad in Local Patch Mode (`height: 184px`) so the Formula Preview, patch actions, rewrite pad, and **Local (no AI)** preview strip stay comfortably visible above the fold on iPad screens.

## 0.52.3 — Fixed false `. ,` local preview appearing before writing in Formula Studio patch mode

- **Fixed false punctuation preview before writing (`src/math.js`, `src/panel.js`)**:
  - Blocked `padCanvas` input while circling on `previewCanvas`, cleared pending `padActive` / `padFingerPan` when entering or exiting patch mode, and ignored Apple Pencil hover residual pressure (`<= 0.03` or within `140 ms` of entering patch mode) so circling near the bottom of the preview card can never bleed a ghost dot onto the rewrite pad.
  - Filtered `< 6px` accidental micro-dots in both `guessLocalMathChar` and `updateLocalPreview` so the local preview bar stays cleanly hidden until real handwriting begins (while adding a real curved `,` stroke template for intentional commas).

## 0.52.2 — Upgraded built-in diagnostics & comprehensive test hardening (Obsidian Mobile CSS, MathJax 3 SVG, 45-symbol local benchmark & LAN suite)

- **Upgraded in-app diagnostics (`src/plugin.js`)**:
  - Expanded **Run diagnostics (`画板功能自检`)** inside Obsidian Settings to also verify LaTeX curly braces & multi-line parallel layout, local partial delete/insert, zero-AI single-character recognition (`guessLocalMathChar`), Formula Studio insert, and automatic return to Select (pointer) mode.
- **Hardened automated test coverage (`test.cjs`, `test-math.cjs`, `package.json`)**:
  - Added realistic Obsidian Desktop & Mobile (`.is-mobile button:not(.clickable-icon)`) host CSS simulation and multi-viewport (`390px`, `768px`, `1024px`) responsive overflow, button box-shadow, and hidden-control leak checks.
  - Added MathJax 3 + `#MJX-SVG-global-cache` SVG glyph inlining, Chromium data-URI decode, `\begin{gathered}` multi-line wrapping, and hit-box alignment integration tests.
  - Added a 45-symbol noisy handwriting benchmark (with reversed strokes and swapped stroke order) + complex expression rejection checks for `guessLocalMathChar`, plus Formula Studio `Before` local zero-AI insert, full-delete undo, and iPadOS `TouchEvent(stylus)` fallback tests.
  - Added `npm run test:full` script running the full Playwright + real LAN HTTP authentication & WebRTC suite (`SKETCHLEAF_TEST_LAN=1`).

## 0.52.1 — Pointer-like Formula mode (no stray drawing, auto-return to Select) & instant zero-AI local character preview in local patch mode

- **Pointer-like Formula mode (`src/panel.js`)**:
  - Fixed a bug where dragging on the canvas in `math` mode fell through to live freehand drawing before opening the dialog; `math` mode now uses the standard pointer cursor and behaves like pointer/text mode (dragging an existing formula moves it, tapping opens Formula Studio, never drawing stray strokes on paper).
  - After inserting or closing a formula in Formula Studio, Sketchleaf now automatically returns to **Select (pointer) mode** with the new formula selected so you can immediately reposition or resize it.
- **Instant zero-AI local character recognition preview during local Replace / Insert (`src/math.js`, `src/panel.js`, `styles.css`)**:
  - Added a fast, zero-dependency multi-stroke template matcher (`guessLocalMathChar`) recognizing handwritten digits (`0–9`), math letters (`a–z`, common uppercase), operators (`+`, `-`, `=`, `<`, `>`, `(`, `)`, `/`, `×`, `±`, `≤`, `≥`, `≠`), and common Greek symbols (`α`, `β`, `π`, `θ`, `λ`, `Δ`, `∞`).
  - When writing in local Replace / Insert Before / Insert After mode, a sleek **Local (no AI)** preview strip appears right below the canvas with ranked 1-tap candidate chips — tap the matched letter/symbol to apply it instantaneously with **zero LLM call and zero latency**, or tap **`✦ Replace part` / `✦ Insert`** for complex expressions.

## 0.52.0 — Formula circle-to-delete & insert, streamlined Gemini / Qwen / OpenAI AI settings & redesigned Settings layout

- **Full local circle operations in Formula Studio: Replace, Delete & Insert (`src/math.js`, `src/panel.js`, `styles.css`)**:
  - Circling any element on the Formula Preview Card now offers **`[Replace | Before | After]`** plus one-tap **`Delete part` (`删除选中`)** — delete runs instantly with zero AI call (and cleans up dangling `^{}` / `_{}` wrappers like `x^{2}` → `x`), while **Before / After** draws a crisp blue insertion caret `|` so you can handwrite missing terms and tap **`✦ Insert before` / `✦ Insert after`**.
  - Tapping the blank left or right edge of the preview card places an insertion caret directly at the start or end of the formula for effortless appending.
  - Every replace, delete, and insert pushes onto the non-overlapping **Before (`改前`)** comparison strip with multi-step **Undo (`撤销`)**.
- **Streamlined 3-provider AI Settings with auto-switched endpoints & filled API Key placeholder (`src/math.js`, `src/plugin.js`, `styles.css`)**:
  - Removed duplicate service/preset/model/URL fields and replaced them with a clean 3-field card: **AI provider** (**Google Gemini**, **Alibaba Qwen / DashScope**, **OpenAI** — endpoint switches automatically), **Model** (curated cost-effective vision models: `gemini-3.5-flash-lite`, `gemini-3.8-flash`, `qwen3.5-flash`, `qwen3-vl-plus`, `qwen-vl-max`, `gpt-5.4-nano`, `gpt-5.4-mini`, `gpt-4o-mini`, with proper `max_completion_tokens` handling for GPT-5.x), and **API Key**.
  - Once saved, the API Key field clearly indicates its filled state with a masked placeholder (**`••••••••••••••••（已填充，留空保留）`**), subtle green border, and **`已填充`** badge without ever exposing the raw secret.
- **Redesigned Settings layout (`src/plugin.js`, `styles.css`)**:
  - Added a compact top status overview banner (version, active Desktop/Tablet mode, AI readiness pill, and cross-device sync status pill), elevated AI recognition into a directly visible card, merged Board defaults & Drawing into a cohesive section, and separated **Maintenance & diagnostics** cleanly from **Devices**.

## 0.51.1 — Unified Formula Studio: exclusive tool highlight, zero blank boxes, non-overlapping parallel equations & clean Rewrite Pad

- **Exclusive `∑` tool highlight on Pad (`src/panel.js`)**:
  - Tapping **`∑`** on Pad now cleanly switches the active tool state to `math`, immediately clearing any previously highlighted tool (`Pen`, `Highlighter`, `Eraser`, `Shapes`, `Select`) and hiding the pen/eraser quick slots.
- **Eliminated blank boxes & Obsidian mobile button override artifacts (`src/panel.js`, `styles.css`)**:
  - Raised Formula Studio & Pad Text modal button selector specificity (`dialog.ii-dialog.ii-math-dialog …`) above Obsidian Mobile's `.is-mobile button:not(.clickable-icon)` defaults, stripped stray `box-shadow`, and added cascade-clean `[hidden]` overrides so hidden controls never leak onto the screen.
  - Hidden the empty top Formula Preview card on Pad until a formula exists, giving a clean, spacious `296px` handwriting canvas on open instead of two stacked empty boxes.
- **Fixed ghost-overlap & multi-line parallel equations (`src/math.js`, `src/panel.js`)**:
  - Added a strict `dry` pass to `layoutMathNode` / `collectMathHits` so hit-box collection never paints a duplicate unscaled ghost formula onto the preview canvas, and aligned hit boxes directly to the actual MathJax / native rendered bounds.
  - Added native multi-line `stack` layout for top-level `\\`, `\n`, `\newline`, and split `$...$\n$...$` blocks, fixed matrix vertical row height (`rowAsc + rowDesc`), wrapped multi-line top-level equations in `\begin{gathered}` for MathJax 3, and dynamically expanded preview height (`108 → 152px`) so parallel equations never overlap.
- **Unified single-entry circle-to-rewrite & synchronized Rewrite Pad (`src/panel.js`, `styles.css`)**:
  - Removed the duplicate bottom canvas `Patch` (`圈改`) tool — **circling directly on the top Interactive Formula Preview card** is now the single, AST-accurate entry point for partial rewrites.
  - Added a dedicated, non-overlapping **Before (`改前`)** mini-preview comparison strip right below the live formula with one-tap **Undo patch (`撤销替换`)**.
  - After AI recognition succeeds, original handwriting is archived cleanly (still available via one-tap **Original ink (`原笔迹`)** restore or **Insert ink (`插入手写`)**) and the bottom canvas transitions into a fresh **Rewrite Pad**, eliminating the mismatch where stale un-patched handwriting reappeared under a patched formula.

## 0.51.0 — Formula Studio: infinite 1-finger panned canvas, zero-keyboard circle-to-rewrite & partial AI replace

- **Fixed Eraser moving canvas & upgraded to camera-panned infinite formula canvas (`src/panel.js`, `styles.css`)**:
  - Replaced the native scrollable canvas container with a camera-transformed infinite dot-grid viewport (`padPanX, padPanY`, `touch-action: none`) so erasing with Apple Pencil **never moves the canvas**.
  - Enforced strict input separation: **1 finger (`touch`)** smoothly pans the infinite formula canvas in any direction (with a floating **Center (`回到笔迹`)** pill when panned away), while **Apple Pencil (`pen`/`stylus`)** strictly draws, erases, or circles without moving the canvas, and gently auto-advances the camera when writing near the right/bottom edge.
- **Zero-keyboard local circle-to-rewrite & partial AI replacement (`src/math.js`, `src/panel.js`)**:
  - Upgraded `parseLatexAst` and `layoutMathNode` to track exact source offsets and bounding hit boxes (`collectMathHits`, `pickMathPatchRange`, `spliceMathLatex`).
  - Circle any term, numerator, denominator, exponent, or symbol directly on the interactive **Formula Preview Card** (or circle strokes on the canvas with **`Patch` (`圈改`)**) using Apple Pencil → snaps cleanly to a syntactically balanced LaTeX subexpression, opens a focused local rewrite sheet, sends **only the rewritten fragment** to AI, and surgically splices it back into the full formula with 1-tap **Undo patch (`撤销替换`)** — completely keyboard-free.
- **Elevated Formula Studio visual design (`src/panel.js`, `styles.css`)**:
  - Redesigned the modal with a clean header (model badge + discreet **`⌨`** keyboard-fallback toggle + close icon), top interactive Preview Stage card, infinite dot-grid Studio Canvas with floating HUD, segmented **`[Pen | Erase | Patch]`** pill, icon history controls, glowing primary **`✦ AI to LaTeX` / `✦ Replace part`** button, and streamlined footer (`Color dots`, `S/M/L/XL`, `Insert ink`, `Insert formula`).

## 0.50.1 — LaTeX curly braces & cases rendering, infinitely expandable Pad formula canvas & Apple Pencil smart tap

- **Fixed LaTeX curly braces, `\begin{cases}`, matrices & MathJax SVG rendering (`src/math.js`)**:
  - Fixed MathJax 3 `data:image/svg+xml` export by adding `xmlns:xlink` and inlining referenced `#MJX-...` glyphs from Obsidian's `#MJX-SVG-global-cache` `<defs>` so stretchy delimiters render cleanly.
  - Upgraded the native LaTeX AST & Canvas layout engine to draw smooth curved vector curly braces (`\left\{ ... \right\}`, `\lbrace`/`\rbrace`), `\begin{cases}` / `\begin{pmatrix}` / `\begin{bmatrix}` / `\begin{Bmatrix}` / `\begin{aligned}`, `\underbrace` / `\overbrace`, and `\mathbb{R/Z/N/Q/C}`.
  - Raised OCR image resolution up to `1024px` for long equations.
- **Infinitely expandable formula handwriting canvas & direct keyboard refinement (`src/panel.js`, `styles.css`)**:
  - Enlarged Pad's formula dialog (`min(860px, 96vw)`) and placed the handwriting canvas inside a scrollable container that **auto-expands horizontally and vertically** as you write near the edges, plus explicit **`+W` (`+加宽`) / `+H` (`+加高`)** buttons and 1-finger scrolling while Apple Pencil writes.
  - Kept the LaTeX `<textarea>` and a sleek single-row chip strip directly visible below the preview on Pad so keyboard refinement is always 1 tap away.
- **Improved Pad Apple Pencil Pen ↔ Select interaction (`src/panel.js`, `styles.css`)**:
  - Quick Apple Pencil taps (`< 6px`) on an existing formula, text box, shape, or distant object while in Pen/Highlighter mode now **select the object** (and tapping an already-selected text/formula opens its editor) instead of leaving an accidental stray dot; tapping blank canvas while a selection is active cleanly **dismisses the selection** without drawing a stray dot.
  - Added a 1-tap **`Pen ↔ Select`** mode indicator & toggle pill directly in full-screen Pad's bottom-right navigation bar.

## 0.50.0 — True Desktop vs. Pad UX specialization

- **Device-tailored LaTeX formula dialog (`src/panel.js`, `styles.css`)**:
  - **Pad (handwriting-first)**: Larger `224px` Apple Pencil scratchpad, direct color dots & S/M/L/XL size pills (zero native dropdowns), and raw LaTeX code/chips collapsed by default inside **"Edit LaTeX code / symbols"** so virtual keyboards never pop up unexpectedly.
  - **Desktop (mouse & keyboard)**: Categorized 4-tab symbol & common template palette (**Basic**, **Calculus & Greek**, **CS & Logic**, **Templates** like quadratic/Pythagorean/Bayes/Master Theorem), direct color dots & size pills, and visible `⌘↵` / `Ctrl+↵` shortcut hint.
- **Pad touch ergonomics & de-dropdown pass (`src/panel.js`, `styles.css`)**:
  - Add a one-tap **Edit (`pencil`)** button directly on the floating selection bar for formulas, text boxes, shapes, and labeled connectors (no finicky double-tap required).
  - Replace Pad selection bar stroke-width & font-size `<select>` dropdowns with 1-tap `Thin / Med / Thick` and `A− / A+` pills, hide low-frequency "Save template" from Pad's selection bar, and make the bar smoothly scrollable on narrow screens.
  - Redesign Pad's modal text editor with an iOS-style top-aligned header (`Cancel · Text · Save`) + direct color dots & size pills so the Save button stays clearly visible above the iPadOS keyboard.
  - Add a 1-tap **Fountain / Ballpoint** toggle chip right inside full-screen Pad's top quick slot bar when using the Pen tool.
- **Streamlined Desktop left rail, top bar & keyboard shortcuts (`src/panel.js`, `src/input.js`, `styles.css`)**:
  - Slim Desktop's left rail to 14 high-frequency core tools (removing stylus-only/redundant `lasso`, `auto`, `connect` from the rail while preserving the `L` hotkey) so all tools fit on 13" laptops without vertical scrolling.
  - Replace cyclic single-button width toggle and text fill `<select>` with direct 3-level width buttons and visual fill-color dots on Desktop's top bar, and hide Pad-only Pen Style / Favorite Pens clutter on Desktop.
  - Add **`1`–`4`** number hotkeys on Desktop to instantly switch ink/highlighter color (or recolor the active selection).

## 0.49.1 — Smooth continuous Apple Pencil formula ink, dual insert choice & top quick bar fixes

- **Continuous Apple Pencil writing inside the formula scratchpad (`src/panel.js`, `styles.css`)**:
  - Ported the main canvas's iPadOS WebKit continuity engine to `.ii-math-pad`: non-passive `touchstart`/`touchmove` blocking to stop scroll/Scribble hijacking, stylus `TouchEvent` fallback, automatic recovery from dropped `pointerdown`/`pointerup`, committing (never discarding) strokes on `pointercancel`, and incremental segment rendering for silky rapid letter-by-letter writing.
- **Free choice between AI LaTeX and direct handwriting (`src/panel.js`)**:
  - After writing in the formula scratchpad, freely choose either **AI to LaTeX (`AI 识别`) → Insert LaTeX (`插入 LaTeX`)** or **Insert handwriting (`插入手写`)** directly as grouped editable vector strokes on the canvas.
- **Fixed full-screen Pad top quick bar & selection bar bugs (`styles.css`, `src/panel.js`)**:
  - Fixed CSS specificity bug where `.ii-pad-slots[hidden]` failed to hide in Select/Lasso/Text/Path/Zen modes and overlapped path controls.
  - Fixed swatch/width buttons inside `.ii-pad-slots` being stretched to 46px and colliding with the top-right action capsule on iPad portrait/Split View widths (now compact 36px slots with clean responsive second-row drop under `980px`).
  - Clear active selection immediately when starting a Pen or Highlighter stroke so the floating selection bar never lingers while drawing.

## 0.49.0 — Pad one-tap handwritten LaTeX scratchpad & sharper OCR ink

- **Streamlined Pad handwritten formula workflow (`src/panel.js`, `styles.css`)**:
  - Tapping **`∑`** on the Pad toolbar now opens a dedicated **Handwritten Math Scratchpad** immediately (without switching away from your current pen/highlighter tool and without triggering the on-screen keyboard).
  - Write directly with Apple Pencil (automatic palm rejection ignores stray finger touches once pen input is seen), fix mistakes effortlessly with built-in **Pen / Stroke Eraser / Undo / Redo / Clear**, and tap **Send to AI** (`发送识别`) to convert your strokes into LaTeX via Google Gemini or any configured AI service.
  - Supports iterative editing: erase or add strokes and tap **Re-read AI** (`重新识别`), or tweak the LaTeX text and symbol chips directly before tapping **Insert formula** (`插入公式`). Existing formulas can also open **Rewrite by hand** (`手写重写`).
- **Sharper OCR rendering & transparent AI status (`src/math.js`, `src/panel.js`)**:
  - Render OCR strokes with smooth quadratic Bezier curves, generous padding, and consistent readable stroke weight (`>= 3.2px` at 768px scale, crisp dots for `.` and `i`) so vision models no longer miss thin minus signs or decimal points.
  - Display the responding AI model name and latency (e.g. `gemini-3.5-flash-lite · 580 ms`) directly in the dialog status bar upon completion.

## 0.48.1 — Active Gemini 3.5/3.8 presets, connection test & clear API error reporting

- **Updated Google Gemini presets (`src/math.js`)**: Switch presets from legacy `gemini-2.5-*` models to active **`gemini-3.5-flash-lite`** and **`gemini-3.8-flash`**, remove `reasoning_effort: "none"` (which Gemini 3.x rejects with HTTP 400), and raise `max_tokens` to `1024`.
- **One-click connection test (`Settings → LaTeX handwriting recognition`)**: Add a **Test** button that sends a tiny synthetic `1 + 1` stroke to verify endpoint URL, model ID, API key, and network/proxy connectivity before drawing.
- **Clear API error diagnostics (`src/panel.js`, `src/math.js`)**: Surface the HTTP status and concise provider error message (e.g. `HTTP 400 / 403 / 404 / 429` or truncated output) directly in the Formula dialog instead of a generic failure message.

## 0.48.0 — AI recognition presets, Gemini 2.5 support & encrypted peer config push

- **One-tap Vision service presets (`Settings → LaTeX handwriting recognition`)**:
  - Pick **Google Gemini (2.5 Flash-Lite / 2.5 Flash)**, **Alibaba DashScope (Qwen3.5-Flash)**, **OpenAI (GPT-4o-mini)**, or **Local Ollama** from a preset dropdown to auto-fill the endpoint URL and model name—just paste your API key and save.
  - Automatically pass `reasoning_effort: "none"` for Gemini 2.5 Flash models so hidden thinking tokens never exhaust the `max_tokens` budget.
- **Encrypted peer-to-peer AI config push**:
  - When two devices are paired and connected (Mac ↔ iPad), send your saved LaTeX recognition settings directly to the connected peer over the existing encrypted WebRTC session—nothing is ever written to vault files.
  - The receiving device displays an explicit confirmation dialog (showing provider, model/host, and whether a key is included, never revealing the raw key) before saving locally to Obsidian `secretStorage`, and safely blocks sending to older peers (`< 0.48.0`).

## 0.47.3 — AI handwriting recognition

- Remove offline handwriting guesses and fallbacks. Manual LaTeX entry, editing and rendering still work offline.
- Configure a vision endpoint or Mathpix stroke recognition in a separate settings group. Review results before replacing ink and retry failures without losing strokes.

## 0.47.2 — Offline handwriting recognition

- Estimate symbol size from the selected strokes to keep small exponents and subscripts distinct from dots or stems.
- Separate closely spaced scripts from their base, recognize more handwritten forms of 2 and 3, and distinguish fraction bars from crossing operators.
- Render small handwriting at higher resolution for optional Vision OCR. Keep a locally recognized square when the model reads it as a prime, with a button to compare the two results.
- Add synthetic regression cases covering scale, spacing, stroke direction, pen jitter, decimal points and fractions.

## 0.47.1 — Upgraded handwritten math recognizer & optional Vision AI OCR

- **Much higher offline handwriting recognition accuracy (`src/math.js`)**:
  - Replace single-stroke 1D matching with a **stroke-order-independent 20×20 Gaussian-blurred raster classifier** + **Union-Find multi-stroke character clustering**, accurately handling 2–3 stroke digits, letters, and Greek symbols (`4`, `5`, `7`, `A`, `E`, `F`, `H`, `T`, `f`, `k`, `t`, `\pi`, `\theta`, `\neq`, `\pm`, `\le`, `\ge`) regardless of stroke direction.
  - Add one-tap **Alternative candidate chips** (`2 → z`, `5 → S`, etc.) inside the Formula dialog for instant ambiguity swaps.
- **Optional Vision AI / Local Ollama Math OCR (Settings → AI Math OCR)**:
  - Opt-in support for any OpenAI-compatible Vision endpoint or **100% local Ollama** (e.g. `qwen2.5vl:7b`) with API key stored in Obsidian `secretStorage`. When configured, handwritten formulas automatically run Vision AI in parallel for textbook-grade LaTeX accuracy while falling back cleanly to the offline engine when disconnected.

## 0.47.0 — Handwritten Math → LaTeX recognition, cleaner desktop eraser & Pad tool ergonomics

- **Handwritten Math → LaTeX recognition & crisp formula rendering (`src/math.js`)**:
  - Circle or select handwritten math strokes and tap **`∑` (Convert to LaTeX)** on the floating selection bar or desktop right-click menu to recognize fractions (`\frac{...}{...}`), square roots (`\sqrt{...}`), superscripts/subscripts (`^{}`, `_{}`), sums/integrals, operators (`+`, `-`, `=`, `\neq`, `\le`, `\ge`, `\pm`, `\to`), digits, and variables offline.
  - Preview and refine formulas in a live **LaTeX Formula dialog** with quick symbol chips (`a/b`, `√`, `x²`, `xᵢ`, `∑`, `∫`, `lim`, Greek letters, complexity `O(n \log n)`), or insert formulas directly with the **`∑`** (`M`) tool.
  - Render formulas using Obsidian's built-in MathJax 3 (with an instant zero-dependency structured math layout fallback for fraction bars, radicals, scripts, and big operators) and persist cleanly in standard SVG via `data-latex` with readable Unicode `<tspan>` fallback.
- **Desktop toolbar cleanup**:
  - Remove Partial Eraser (`cut`) and its `X` hotkey from desktop mode while keeping full Stroke / Partial / Highlighter-only eraser controls on Pad.
- **Pad tool ordering & sticky tool behavior**:
  - Move **Select** (and **Lasso**) to the front of the Pad tool rail (`#1` / `#2`) for quicker access and consistency with desktop mode.
  - Stop Pad tools from auto-switching after use or when a finger lightly taps an object while drawing, highlighting, erasing, or inserting shapes/formulas.

## 0.46.0 — Miro desktop controls & Pad fountain/ballpoint ergonomics

- **Desktop Miro workspace upgrades**:
  - Add a **right-click context menu** on both objects (Edit label, Copy, Cut, Duplicate, Group/Ungroup, Layer front/back, Lock/Unlock, Save template, Delete) and blank canvas (Paste, New sticky note, New text, Fit all, Reset 100%, Theme, Export), while preserving right-drag panning.
  - Support **double-clicking blank canvas** in Select mode to drop an inline text box immediately.
  - Add **Crossing marquee selection**: dragging right-to-left shows a green dashed box and selects any unlocked object touched by the box, while left-to-right retains exact enclosed selection.
  - Add **Object Lock / Unlock** (`⇧⌘/Ctrl + L`, floating selection bar, or right-click menu), persisted in SVG via `data-lock="1"` and synced across devices; locked items stay selectable for unlocking while ignoring moves, resizes, erasers, and marquee drags.
  - Add desktop zoom shortcuts: `⌘/Ctrl + 0` (100%), `⌘/Ctrl + 1` (Fit all), and `⌘/Ctrl + +/-`.
- **Pad note-taking upgrades**:
  - Add **Fountain pen vs. Ballpoint pen** stroke style switcher (`[Fountain | Ballpoint]`) in the Pen style bar: Fountain delivers expressive pressure tapering while Ballpoint draws uniform silky Bezier strokes.
  - Upgrade **Lasso selection** to forgiving `>= 75%` point enclosure for handwriting strokes and expose Stroke Width and Lock controls in the Pad floating selection bar.
  - Add a subtle bottom-right **Pad View HUD pill** showing live zoom `%` (tap to toggle Fit all / 100%) and a one-tap **Extend writing space down** button.

## 0.45.1 — Smooth native SVG ellipses & IT learning diagram templates

- **Mathematically smooth circles, ovals & curved arrows**:
  - Save circles and ovals as native SVG `<ellipse>` elements and render them with native Canvas 2D `ctx.ellipse()` (on canvas and HD PNG exports) with 0.1px canonical geometry, eliminating integer-polyline jaggedness at every zoom level.
  - Smooth curved arrows (`arc` / `reverse`) with quadratic Bezier rendering on canvas while preserving crisp arrowhead tips.
- **IT & CS learning diagram templates** (`src/templates.js`):
  - Expand built-in templates to 10 editable IT diagrams with category filter tabs (`All`, `Data structures`, `Systems & flow`): **Linked list**, **Binary tree** (upgraded circular nodes), **Array & pointers (sliding window)**, **Stack & queue**, **Hash table (chaining)**, **FSM / directed graph** (with edge labels), **Flowchart** (upgraded with Diamond decision & Yes/No edge labels), **Web architecture**, **Sequence diagram**, and **Process memory layout**.

## 0.45.0 — Miro-style rapid diagramming & GoodNotes-style Pad ergonomics

- **Miro desktop rapid diagramming**:
  - Drag from any hovered shape port into blank canvas space to automatically create a linked same-size child node (with live ghost preview, axis alignment, and atomic undo; hold `Alt` to draw a free arrow only).
  - Add **Diamond** (`D`) flowchart decision shapes and **Sticky Notes** (`N`, click to drop a warm rounded note and start typing immediately).
  - Add **Edge Labels**: double-click any line/arrow/curve or press `Enter` when selected to add a label centered on the connector with a clean canvas backdrop pill; edge labels stay centered automatically when connected nodes move, handles drag, or routes change.
- **Pad note-taking upgrades**:
  - Add a **top-center quick style & eraser slot capsule** in full-screen Pad mode for one-tap color switching (4 ink/highlighter dots), 3 stroke widths, and instant `[Stroke | Partial | HL only]` eraser controls without opening popovers.
  - Render **highlighters behind pen ink and text** (and above shape fills) so highlighting never washes out dark handwriting.
  - Add a **Highlighter-only eraser** toggle (works for both stroke and partial erasing, with an amber hover ring) and dedicated **highlighter hold-to-straighten** (`380ms` hold snaps highlights into crisp straight lines).
- **Fixes & reliability**:
  - Cleanly clear local drafts and preserve original Z-order when undoing strokes/deletions in paired draft mode.
  - Submit local drafts consistently when closing expanded/companion dialogs via `Escape`.
  - Apply the local Settings language override to the status bar, connection menu, and pairing notices; accept 1-decimal text box coordinates on SVG round-trip; bound long-session sync tracking caches.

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
