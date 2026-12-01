# NoCode Outline

This collection contains 1,161 icons derived from LottieFiles’ Generative Icons 0.1.2. The NoCode preset uses the shared outline weight in `style.json` on the original 32 × 32 canvas. Inline SVGs inherit the surrounding text color through `currentColor`. The preset starts `add-remove` on its plus glyph to match the demo’s create action.

## Use an icon

Extract `nocode-outline.zip`. Use a file from `svg/` for a static icon or paste its SVG markup inline to inherit text color. Set its display width and height together. Give icon-only controls an accessible name on the control.

The `animated/` folder contains the Light motion for each icon. To play an inline instance, call `beginElement()` on its timing element. For example, the folder animation uses `nocode_folder_m`; the two sidebar-toggle transitions use `nocode_sidebar_toggle_a` and `nocode_sidebar_toggle_b`. When repeating an inline animated SVG or a masked icon in one document, give each instance unique IDs and update its references. Use the static asset for reduced motion.

Keep the included MIT license and LottieFiles copyright notice with redistributed copies. [Upstream library](https://github.com/LottieFiles/generative-icons) · [License](https://generativeicons.com/LICENSE.txt)

## Rebuild in the NoCode repository

Edit `design-system/icon-library/style.json` to change the stroke weight across the collection. From the repository root, run `python3 scripts/build-nocode-icon-library.py` with Node.js 22 or newer on the path. The builder verifies the two pinned npm archives in `upstream/` and every icon against the release catalog, then regenerates the ZIP and the offline comparison page’s data.
