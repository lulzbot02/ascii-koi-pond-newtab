# ASCII Koi Pond New Tab

A zero-dependency Manifest V3 Chrome New Tab extension featuring a calm 20 FPS procedural ASCII koi pond simulation and a minimalist monospace HUD.

## Features

- **Procedural ASCII Pond (`#070a09`):** Full-viewport HTML5 Canvas character grid rendered in a muted terminal palette (soft coral-orange, warm ivory, mossy olive, dusty rose, and slate blue-grey).
- **Submerged River Stones & Ambient Currents:** Clustered river stones with stipple dithering and top-left lighting beneath crossing low-frequency water waves and subtle glints.
- **Articulated Koi Flock:** 4–7 swimming koi across multiple varieties (Kohaku, Sanke, Vermilion, Yamabuki Gold, and Showa) with 32-segment position-history spines, quadratic tail flex, floor drop shadows, paired pectoral fins, forked caudal tails, and boids steering.
- **Interactive & Raindrop Ripples:** Decelerating concentric ripples from periodic raindrops and pond clicks (which gently startle nearby koi).
- **Floating Lily Pads & Lotus Blossoms:** Notched lily pads with radial veins and multi-petal pink/cream lotus flowers floating above the swimming koi.
- **Intro Droplet Reveal:** Smooth 2.6-second expanding droplet wave that unveils the pond on page load.
- **Minimalist HUD:** Centered `HH:MM` clock (click to toggle 24h/12h), glassmorphic `>` search bar with URL detection and Web Speech API voice search, `localStorage` shortcut bar with inline `+ add` and `×` remove controls, and a bottom status bar with `[H] hud` visibility toggle and live FPS readout.
- **CPU-Friendly Performance:** Calm 20 FPS render cadence, debounced resize handling, and automatic `visibilitychange` loop pausing when the tab is hidden.

## Chrome Setup (Load Unpacked)

1. Clone or download this repository:
   ```bash
   git clone https://github.com/lulzbot02/ascii-koi-pond-newtab.git
   ```
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the `ascii-koi-pond-newtab` folder.
5. Open a new tab to view the pond.

## Controls

- **Click pond:** Spawn expanding concentric water ripples and gently startle nearby koi.
- **`H`:** Hide or show the centered HUD for unobstructed pond viewing.
- **`/`:** Focus the search bar (`Esc` to close the shortcut modal, stop voice input, or unfocus).
- **Click clock:** Toggle between 24-hour and 12-hour time display.

## License

MIT License — see [LICENSE](LICENSE) for details.
