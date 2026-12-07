# BrickSmith

Browser generator of 3D-printable building bricks that fit the popular commercially available interlocking brick systems, including their engineering line (pins, axles, beams), plus original articulated **minipeople** figures. Pick a part, set its size, check it in the live 3D preview, download STL or 3MF.

It's one self-contained HTML file: nothing to install, no server needed (it loads three.js and manifold-3d from the jsDelivr CDN, so it needs an internet connection).

**Live:** https://droogia.github.io/bricksmith/

**Version:** v0.6

## Features

a) System parts
   - a.1) Bricks and plates of any size (width × length in studs, height in plates)
   - a.2) Tiles (smooth top)
   - a.3) Thin baseplates up to 48×48 studs (own size setting, thickness 0.4–3.2 mm, square or rounded corners, green or grey)
   - a.4) Road baseplates: on 32×32 plates the area is split 7-18-7 studs on both sides into 9 squares; click them on a small map to make them flat (presets: no roads, straight, crossroad, T-junction, curve, dead end, all flat; rotate 90°)
   - a.5) Round 1×1 and 2×2 bricks, plates and tiles
   - a.6) Slopes and inverted slopes (angle set by flat rows and front edge)
   - a.7) Brackets with forward-facing side studs (1 to 4 rows)
   - a.8) Hollow studs option

b) Engineering parts
   - b.1) Engineering bricks 1×N with pin holes between or under the studs
   - b.2) Studless beams, full or thin, optional axle holes at the ends
   - b.3) Cross axles, printed lying down for strength
   - b.4) Friction pins, long pins and pins with an axle end

c) Minipeople (original design at the usual 4-brick figure scale)
   - c.1) Bodies: standard, broad, slim, child
   - c.2) Legs: standard, short, robe / dress
   - c.3) Heads: round, tall oval, wide, blocky; top with solid stud, hollow stud or none
   - c.4) Optional cap: beanie, cap with visor, wide-brim hat, top hat (sits on the head stud)
   - c.5) Separate parts with swivel joints: cap, head, torso, arms, hands, hips, legs
   - c.6) Feet sit on studs, heads take bricks on top, hands hold 3.2 mm bars
   - c.7) Whole figure or a single part; assembled or print-layout preview

d) Fit test kits
   - d.1) 2 to 6 pieces with stepped tube Ø, stud Ø, stud socket Ø, pin hole Ø or axle hole size
   - d.2) Each piece carries 1 … n notches, so you know which value it is after printing

e) Fit & tolerances: every dimension that affects the fit is editable, with **Nominal dimensions** and **FDM starting point** presets

f) Export
   - f.1) STL (binary) or 3MF; in 3MF every part is a separate object
   - f.2) Parts are already turned to their best printing orientation and laid out on the bed
   - f.3) Any number of copies of the whole set
   - f.4) All solids are closed and manifold (built with manifold-3d CSG)

g) Preview
   - g.1) Colour chosen from 9 swatches: white, yellow, orange, red, green (same as the green baseplates), grey, light / dark blue, black (baseplates: green or grey)
   - g.2) Baseplate studs are drawn as GPU instances, so even 48×48 plates update instantly; the full solid is built only when you download

h) Settings are remembered in the browser between sessions

## Usage

Open `bricksmith.html` in a browser (or use the Live link). `index.html` only redirects to `bricksmith.html` for GitHub Pages.

1. Choose a part type, or one of the **Quick picks**.
2. Set the size or figure options (quick picks never change the road map of a baseplate); the preview updates as you type (arrow keys step the numbers).
3. Optional: open **Fit & tolerances** and adjust for your printer.
4. Set **Copies** and the file name, then press **Download STL** or **Download 3MF**.

Tip: before printing a batch, print a **Fit test kit** for the tube Ø (the grip on studs), try every piece on real bricks, and enter the best value in Fit & tolerances.

## Tests

The geometry is tested in Node (22 or newer):

```
npm install
npm test
```

The tests extract the geometry code from `bricksmith.html` and build every part type, checking that each result is a valid closed solid.

## Files

| File | Purpose |
|---|---|
| `bricksmith.html` | The app (single file) |
| `index.html` | Redirect helper for GitHub Pages |
| `tests/geometry.test.mjs` | Geometry tests (Node test runner) |
| `package.json` | Test dependency (manifold-3d) |

## Changelog

- **v0.6** (2026-12-07): palette: red and green (baseplate green) replace light and dark green.
- **v0.5** (2026-12-07): fast baseplate preview (instanced studs, full solid built on export), tidy grouped quick picks, 9-colour swatch palette.
- **v0.4** (2026-12-07): baseplates get their own size, green/grey colour and flat road areas on 32×32 plates.
- **v0.3** (2026-12-06): thin baseplates, minipeople caps, minipeople face the camera in the preview.
- **v0.2** (2026-12-06): round parts, inverted slopes, brackets, engineering pins, minipeople, fit test kits, multi-part 3MF export, print-orientation layout.
- **v0.1** (2026-12-06): first version: bricks, plates, tiles, slopes, engineering bricks, beams and axles; STL and 3MF export.

---

The brand names of the commercial brick systems are trademarks of their owners; this project is not affiliated with or endorsed by them.
