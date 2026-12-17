(() => {
  'use strict';

  const TARGET_FPS = 20;
  const FRAME_MS = 1000 / TARGET_FPS;
  const INTRO_DURATION = 2.6;
  const SPINE_COUNT = 26;
  const MAX_SHORTCUTS = 10;
  const CELL_W = 6;
  const CELL_H = 10;
  const FONT_SIZE = 10;
  const STORAGE_KEYS = {
    shortcuts: 'koipond_shortcuts',
    shortcutsMigrated: 'koipond_shortcuts_v2',
    clock12h: 'koipond_clock_12h',
    hudHidden: 'koipond_hud_hidden',
  };

  const DEFAULT_SHORTCUTS = [
    { name: 'github', url: 'https://github.com' },
    { name: 'youtube', url: 'https://youtube.com' },
    { name: 'gmail', url: 'https://mail.google.com' },
    { name: 'gemini', url: 'https://gemini.google.com' },
  ];

  // High-contrast terminal palette
  const PALETTE = [
    '#040605', // 0: pond background
    '#080c10', // 1: soft floor shadow over water
    '#0d131a', // 2: deep floor shadow over stone
    '#11181f', // 3: slate stone crevice
    '#19222b', // 4: slate stone dark
    '#2a3947', // 5: slate stone mid
    '#3a4e61', // 6: slate stone light
    '#4d647a', // 7: slate stone highlight
    '#1a2920', // 8: mossy stone dark
    '#283f31', // 9: mossy stone mid
    '#0d171d', // 10: water current faint
    '#162630', // 11: water current soft
    '#203642', // 12: water current mid
    '#385563', // 13: water glint
    '#9e3b27', // 14: coral-vermilion flank
    '#d45439', // 15: coral-vermilion mid
    '#ed6a4e', // 16: coral-vermilion dorsal
    '#aba497', // 17: ivory koi flank
    '#dcd6ca', // 18: ivory koi mid
    '#f4efe6', // 19: ivory koi dorsal
    '#a68229', // 20: yamabuki gold flank
    '#deb54a', // 21: yamabuki gold mid
    '#f7d672', // 22: yamabuki gold dorsal
    '#282d33', // 23: sumi charcoal dark
    '#383f47', // 24: sumi charcoal mid
    '#4e5761', // 25: sumi charcoal dorsal
    '#6f7d85', // 26: feathered pearl fin outer
    '#95a3ab', // 27: feathered pearl fin mid
    '#bcc7ce', // 28: feathered pearl fin base highlight
    '#7d7354', // 29: feathered gold fin outer
    '#b8a97a', // 30: feathered gold fin mid
    '#d8cb9e', // 31: feathered gold fin base highlight
    '#121518', // 32: koi eye
    '#3a4c54', // 33: ripple fading
    '#75919c', // 34: ripple mid
    '#c5d8e0', // 35: ripple crest
    '#e8f3f7', // 36: intro droplet glow peak
    '#1b2b16', // 37: lily pad deep shadow
    '#2f4725', // 38: lily pad dark / veins
    '#4e6e38', // 39: lily pad mossy mid
    '#789950', // 40: lily pad sage
    '#a6c46c', // 41: lily pad sunlit
    '#cbe08d', // 42: lily pad chartreuse highlight
    '#c95b7e', // 43: lotus rose outer
    '#f09bb6', // 44: lotus rose mid
    '#ffd9e6', // 45: lotus rose inner
    '#fff0f6', // 46: lotus rose highlight
    '#d6cfb8', // 47: lotus cream outer
    '#f2ede0', // 48: lotus cream mid
    '#ffffff', // 49: lotus cream inner
    '#ffe066', // 50: lotus golden stamen
    '#070c0c', // 51: deep basin stone darkest
    '#0b1214', // 52: deep basin stone mid
    '#0e171a', // 53: deep basin stone edge
    '#131e22', // 54: deep basin faint shimmer
    '#1c2b30', // 55: deep basin shimmer peak
    '#142925', // 56: submerged pondweed dark
    '#1d3832', // 57: submerged pondweed mid
    '#274a40', // 58: submerged pondweed tip
    '#38522d', // 59: floating duckweed dark
    '#51703e', // 60: floating duckweed mid
    '#6d8f52', // 61: floating duckweed bright
    '#243822', // 62: corner reed dark
    '#3a5732', // 63: corner reed mid
    '#557844', // 64: corner reed bright
    '#223036', // 65: koi kick wake fading
    '#3e545c', // 66: koi kick wake bright
    '#d48599', // 67: drifting rose petal
    '#e6e0cf', // 68: drifting cream petal
    '#f5c842', // 69: lotus golden stamen outer
  ];

  const C = {
    BG: 0,
    SHADOW_WATER: 1,
    SHADOW_STONE: 2,
    STONE_CREVICE: 3,
    STONE_0: 4,
    STONE_1: 5,
    STONE_2: 6,
    STONE_3: 7,
    MOSS_0: 8,
    MOSS_1: 9,
    WATER_0: 10,
    WATER_1: 11,
    WATER_2: 12,
    GLINT: 13,
    CORAL_0: 14,
    CORAL_1: 15,
    CORAL_2: 16,
    IVORY_0: 17,
    IVORY_1: 18,
    IVORY_2: 19,
    GOLD_0: 20,
    GOLD_1: 21,
    GOLD_2: 22,
    SUMI_0: 23,
    SUMI_1: 24,
    SUMI_2: 25,
    FIN_PEARL_0: 26,
    FIN_PEARL_1: 27,
    FIN_PEARL_2: 28,
    FIN_GOLD_0: 29,
    FIN_GOLD_1: 30,
    FIN_GOLD_2: 31,
    EYE: 32,
    RIPPLE_0: 33,
    RIPPLE_1: 34,
    RIPPLE_2: 35,
    DROPLET_PEAK: 36,
    PAD_SHADOW: 37,
    PAD_0: 38,
    PAD_1: 39,
    PAD_2: 40,
    PAD_3: 41,
    PAD_4: 42,
    ROSE_0: 43,
    ROSE_1: 44,
    ROSE_2: 45,
    ROSE_3: 46,
    CREAM_0: 47,
    CREAM_1: 48,
    CREAM_2: 49,
    STAMEN: 50,
    BASIN_STONE_0: 51,
    BASIN_STONE_1: 52,
    BASIN_STONE_2: 53,
    BASIN_SHIMMER_0: 54,
    BASIN_SHIMMER_1: 55,
    WEED_0: 56,
    WEED_1: 57,
    WEED_2: 58,
    DUCK_0: 59,
    DUCK_1: 60,
    DUCK_2: 61,
    REED_0: 62,
    REED_1: 63,
    REED_2: 64,
    WAKE_0: 65,
    WAKE_1: 66,
    PETAL_ROSE: 67,
    PETAL_CREAM: 68,
    STAMEN_DEEP: 69,
  };

  // Terminal glyph ramp (extended with pondweed, bud, duckweed, and reed glyphs)
  const GLYPHS = ' .,:;~=+*%#@()o/\\|';
  const G = Object.create(null);
  for (let i = 0; i < GLYPHS.length; i += 1) {
    G[GLYPHS[i]] = i;
  }

  const BAYER_4X4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5,
  ];

  const FONT_FAMILY =
    '"JetBrains Mono", "Cascadia Mono", Consolas, "SF Mono", "Liberation Mono", "Courier New", monospace';

  const canvas = document.getElementById('pond-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const atlasCanvas = document.createElement('canvas');
  const atlasCtx = typeof atlasCanvas.getContext === 'function' ? atlasCanvas.getContext('2d') : null;

  const hudCenterEl = document.getElementById('hud-center');
  const statusBarEl = document.getElementById('status-bar');
  const clockEl = document.getElementById('clock');
  const searchFormEl = document.getElementById('search-form');
  const searchInputEl = document.getElementById('search-input');
  const voiceBtnEl = document.getElementById('voice-btn');
  const shortcutListEl = document.getElementById('shortcut-list');
  const shortcutAddBtnEl = document.getElementById('shortcut-add-btn');
  const shortcutModalEl = document.getElementById('shortcut-modal');
  const shortcutNameEl = document.getElementById('shortcut-name');
  const shortcutUrlEl = document.getElementById('shortcut-url');
  const shortcutCancelEl = document.getElementById('shortcut-cancel');
  const hudToggleEl = document.getElementById('hud-toggle');
  const fpsEl = document.getElementById('fps-indicator');

  const grid = {
    viewW: 1280,
    viewH: 720,
    dpr: 1,
    scaleX: 1,
    scaleY: 1,
    cellW: CELL_W,
    cellH: CELL_H,
    aspect: CELL_H / CELL_W,
    offsetX: 0,
    offsetY: 0,
    offsetXDev: 0,
    offsetYDev: 0,
    sprW: CELL_W,
    sprH: CELL_H,
    cols: 214,
    rows: 72,
    font: `${FONT_SIZE}px ${FONT_FAMILY}`,
    atlasReady: false,
    glyphIdx: new Uint8Array(0),
    colorIdx: new Uint8Array(0),
    stoneGlyph: new Uint8Array(0),
    stoneColor: new Uint8Array(0),
    bucketHead: new Int32Array(PALETTE.length),
    bucketNext: new Int32Array(0),
  };

  const state = {
    time: 0,
    introTime: 0,
    rainTimer: 1.3,
    fpsAvg: TARGET_FPS,
    lastRafTs: 0,
    lastDrawTs: 0,
    rafId: 0,
    paused: false,
    resizeTimer: 0,
    koi: [],
    ripples: [],
    pads: [],
    pondweeds: [],
    duckweed: [],
    reeds: [],
    wakes: [],
    petals: [],
  };

  const SHADOW_OFF_COLS = 2.2;
  const SHADOW_OFF_ROWS = 1.3;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hash2D(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function wrapAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  // --- Offscreen Glyph Atlas ---

  function buildGlyphAtlas() {
    if (!atlasCtx || typeof ctx.drawImage !== 'function') {
      grid.atlasReady = false;
      return;
    }

    const sprW = Math.max(4, Math.round(CELL_W * grid.dpr));
    const sprH = Math.max(7, Math.round(CELL_H * grid.dpr));
    grid.sprW = sprW;
    grid.sprH = sprH;

    atlasCanvas.width = GLYPHS.length * sprW;
    atlasCanvas.height = PALETTE.length * sprH;
    if (typeof atlasCtx.clearRect === 'function') {
      atlasCtx.clearRect(0, 0, atlasCanvas.width, atlasCanvas.height);
    }

    const fontPx = Math.round(FONT_SIZE * grid.dpr);
    atlasCtx.font = `${fontPx}px ${FONT_FAMILY}`;
    atlasCtx.textAlign = 'center';
    atlasCtx.textBaseline = 'middle';

    const cxOff = sprW * 0.5;
    const cyOff = sprH * 0.5;

    for (let c = 1; c < PALETTE.length; c += 1) {
      atlasCtx.fillStyle = PALETTE[c];
      const y = c * sprH + cyOff;
      for (let g = 1; g < GLYPHS.length; g += 1) {
        atlasCtx.fillText(GLYPHS[g], g * sprW + cxOff, y);
      }
    }

    grid.atlasReady = true;
  }

  // --- Layer 1: Deep-Basin Radial-Dimmed Submerged River Stones (cached per resize) ---

  function buildStoneFloor() {
    const { cols, rows, cellW, cellH, viewW, viewH, stoneGlyph, stoneColor } = grid;
    stoneGlyph.fill(0);
    stoneColor.fill(0);

    const areaScale = clamp(Math.sqrt((viewW * viewH) / (1280 * 720)), 0.75, 1.35);
    const clusterCount = clamp(Math.round(20 * areaScale), 16, 24);
    const stones = [];

    // Concentrate rich stone beds along the perimeter, corners, and side shelves
    // with sparse deep stepping beds transitioning softly toward the darker center basin
    const bedAnchors = [
      [0.09, 0.86], [0.24, 0.90], [0.42, 0.92], [0.60, 0.91], [0.78, 0.89], [0.92, 0.82],
      [0.06, 0.64], [0.08, 0.42], [0.08, 0.19], [0.23, 0.10], [0.44, 0.08], [0.66, 0.09],
      [0.84, 0.13], [0.93, 0.32], [0.93, 0.58], [0.18, 0.74], [0.82, 0.72], [0.19, 0.27],
      [0.81, 0.27], [0.34, 0.77], [0.67, 0.76], [0.35, 0.24], [0.66, 0.25], [0.50, 0.56],
    ];

    for (let c = 0; c < clusterCount; c += 1) {
      const seedBase = c * 37 + cols * 5 + rows * 11;
      const anchor = bedAnchors[c % bedAnchors.length];
      const cx = (anchor[0] + (hash2D(seedBase, 1) - 0.5) * 0.07) * viewW;
      const cy = (anchor[1] + (hash2D(seedBase, 2) - 0.5) * 0.07) * viewH;
      const count = 3 + Math.floor(hash2D(seedBase, 3) * 4);

      for (let s = 0; s < count; s += 1) {
        const sid = seedBase + s * 19;
        const offsetAng = hash2D(sid, 4) * Math.PI * 2;
        const offsetDist = (12 + hash2D(sid, 5) * 54) * areaScale;
        const rx = (26 + hash2D(sid, 6) * 40) * areaScale;
        const ry = rx * (0.58 + hash2D(sid, 7) * 0.32);
        const rot = hash2D(sid, 8) * Math.PI;
        const mossTint = hash2D(sid, 9) > 0.78;
        stones.push({
          x: cx + Math.cos(offsetAng) * offsetDist,
          y: cy + Math.sin(offsetAng) * offsetDist,
          rx,
          ry,
          cos: Math.cos(rot),
          sin: Math.sin(rot),
          mossTint,
          wobbleSeed: hash2D(sid, 10) * Math.PI * 2,
        });
      }
    }

    const stoneChars = [G['.'], G[':'], G['='], G['+'], G['#']];
    const lightX = -0.55;
    const lightY = -0.58;
    const lightZ = 0.6;
    const invHalfW = 1 / Math.max(1, viewW * 0.5);
    const invHalfH = 1 / Math.max(1, viewH * 0.5);
    const centerX = viewW * 0.5;
    const centerY = viewH * 0.48;

    for (let s = 0; s < stones.length; s += 1) {
      const st = stones[s];
      const maxR = Math.max(st.rx, st.ry) * 1.08 + cellW;
      const minCol = Math.max(0, Math.floor((st.x - maxR) / cellW));
      const maxCol = Math.min(cols - 1, Math.ceil((st.x + maxR) / cellW));
      const minRow = Math.max(0, Math.floor((st.y - maxR) / cellH));
      const maxRow = Math.min(rows - 1, Math.ceil((st.y + maxR) / cellH));

      for (let r = minRow; r <= maxRow; r += 1) {
        const wy = r * cellH + cellH * 0.5;
        const ey = (wy - centerY) * invHalfH;
        const rowOffset = r * cols;
        for (let c = minCol; c <= maxCol; c += 1) {
          const wx = c * cellW + cellW * 0.5;
          const dx = wx - st.x;
          const dy = wy - st.y;
          const lx = dx * st.cos + dy * st.sin;
          const ly = -dx * st.sin + dy * st.cos;

          const ang = Math.atan2(ly, lx);
          const wobble = 1.0 + 0.05 * Math.sin(ang * 3.0 + st.wobbleSeed);
          const nx = lx / (st.rx * wobble);
          const ny = ly / (st.ry * wobble);
          const rr = nx * nx + ny * ny;
          if (rr > 1.0) continue;

          const ex = (wx - centerX) * invHalfW;
          const edgeFactor = clamp(Math.hypot(ex, ey), 0, 1);
          const bayer = (BAYER_4X4[(r & 3) * 4 + (c & 3)] + 0.5) / 16;

          const nz = Math.sqrt(Math.max(0, 1.0 - rr));
          const wnx = nx * st.cos - ny * st.sin;
          const wny = nx * st.sin + ny * st.cos;
          const diffuse = Math.max(0, wnx * lightX + wny * lightY + nz * lightZ);
          const rim = Math.sqrt(rr);
          const idx = rowOffset + c;

          // Deep-basin radial attenuation under central HUD (edgeFactor < 0.55)
          if (edgeFactor < 0.55) {
            const basinT = clamp((edgeFactor - 0.1) / 0.45, 0, 1);
            const depthGain = basinT * basinT * (3 - 2 * basinT);
            // Thin density smoothly near center so HUD floats over calm deep water
            if (depthGain + (bayer - 0.5) * 0.42 < 0.24) continue;

            const attLum = clamp((diffuse * 0.78 + 0.16) * lerp(0.18, 0.92, depthGain), 0.05, 0.95);
            if (rim > 0.87 || depthGain < 0.55) {
              stoneGlyph[idx] = G['.'];
              stoneColor[idx] =
                depthGain < 0.34
                  ? C.BASIN_STONE_0
                  : depthGain < 0.65
                    ? C.BASIN_STONE_1
                    : C.BASIN_STONE_2;
            } else {
              stoneGlyph[idx] = attLum > 0.52 ? G[':'] : G['.'];
              stoneColor[idx] = attLum > 0.6 ? C.STONE_0 : C.BASIN_STONE_2;
            }
            continue;
          }

          if (rim > 0.87) {
            stoneGlyph[idx] = G['.'];
            stoneColor[idx] = C.STONE_CREVICE;
            continue;
          }

          const rimLift = clamp((edgeFactor - 0.55) / 0.3, 0, 1);
          const lum = clamp(
            diffuse * (0.86 + 0.08 * rimLift) * (1.0 - rim * 0.23) + (0.14 + 0.04 * rimLift),
            0.08,
            0.99
          );
          const dithered = clamp(lum + (bayer - 0.5) * 0.24, 0.05, 0.99);

          const chIndex = Math.min(stoneChars.length - 1, Math.floor(dithered * stoneChars.length));
          stoneGlyph[idx] = stoneChars[chIndex];

          if (st.mossTint && dithered < 0.58) {
            stoneColor[idx] = dithered < 0.3 ? C.MOSS_0 : C.MOSS_1;
          } else {
            stoneColor[idx] =
              dithered < 0.28
                ? C.STONE_0
                : dithered < 0.54
                  ? C.STONE_1
                  : dithered < 0.78
                    ? C.STONE_2
                    : C.STONE_3;
          }
        }
      }
    }
  }

  // --- Layer 2: Submerged Swaying Pondweed (Edge Beds — Under Koi) ---

  function initPondweed() {
    const { viewW, viewH } = grid;
    const scale = clamp(Math.sqrt((viewW * viewH) / (1280 * 720)), 0.75, 1.25);
    const clusterAnchors = [
      { nx: 0.05, ny: 0.50, dir: 0.2 },
      { nx: 0.09, ny: 0.88, dir: -0.95 },
      { nx: 0.29, ny: 0.94, dir: -1.45 },
      { nx: 0.72, ny: 0.93, dir: -1.72 },
      { nx: 0.94, ny: 0.52, dir: 2.95 },
      { nx: 0.90, ny: 0.12, dir: 2.25 },
      { nx: 0.28, ny: 0.07, dir: 1.48 },
    ];

    state.pondweeds = [];
    const count = viewW < 680 ? 5 : clusterAnchors.length;
    for (let i = 0; i < count; i += 1) {
      const a = clusterAnchors[i];
      const fronds = [];
      const frondCount = 3 + (i % 3);
      for (let f = 0; f < frondCount; f += 1) {
        const sid = i * 29 + f * 13;
        fronds.push({
          ox: (hash2D(sid, 1) - 0.5) * 26 * scale,
          oy: (hash2D(sid, 2) - 0.5) * 18 * scale,
          angle: a.dir + (hash2D(sid, 3) - 0.5) * 0.7,
          len: (28 + hash2D(sid, 4) * 26) * scale,
          phase: hash2D(sid, 5) * Math.PI * 2,
          speed: 0.65 + hash2D(sid, 6) * 0.45,
        });
      }
      state.pondweeds.push({
        x: a.nx * viewW,
        y: a.ny * viewH,
        fronds,
      });
    }
  }

  function drawPondweed() {
    const { cols, rows, cellW, cellH, offsetX, offsetY, glyphIdx, colorIdx } = grid;
    const t = state.time;

    for (let i = 0; i < state.pondweeds.length; i += 1) {
      const cluster = state.pondweeds[i];
      for (let f = 0; f < cluster.fronds.length; f += 1) {
        const fr = cluster.fronds[f];
        const baseX = cluster.x + fr.ox;
        const baseY = cluster.y + fr.oy;
        const dirX = Math.cos(fr.angle);
        const dirY = Math.sin(fr.angle);
        const perpX = -dirY;
        const perpY = dirX;
        const steps = Math.max(5, Math.round(fr.len / 6.5));

        for (let s = 1; s <= steps; s += 1) {
          const frac = s / steps;
          const sway = Math.sin(t * fr.speed + fr.phase + frac * 3.1) * (frac * frac * 9.5);
          const wx = baseX + dirX * (fr.len * frac) + perpX * sway;
          const wy = baseY + dirY * (fr.len * frac) + perpY * sway;
          const c = Math.floor((wx - offsetX) / cellW);
          const r = Math.floor((wy - offsetY) / cellH);
          if (c < 0 || c >= cols || r < 0 || r >= rows) continue;

          const idx = r * cols + c;
          const bendSlope = Math.cos(t * fr.speed + fr.phase + frac * 3.1);
          const g =
            frac > 0.82
              ? G[',']
              : Math.abs(bendSlope) < 0.35
                ? G['~']
                : bendSlope > 0
                  ? G['(']
                  : G[')'];
          glyphIdx[idx] = g;
          colorIdx[idx] = frac < 0.35 ? C.WEED_0 : frac < 0.75 ? C.WEED_1 : C.WEED_2;
        }
      }
    }
  }

  // --- Layer 3: Ambient Water Currents & Deep-Basin Shimmer ---

  function drawWaterCurrents(t) {
    const { cols, rows, cellW, cellH, viewW, viewH, glyphIdx, colorIdx } = grid;
    const invHalfW = 1 / Math.max(1, viewW * 0.5);
    const invHalfH = 1 / Math.max(1, viewH * 0.5);
    const centerX = viewW * 0.5;
    const centerY = viewH * 0.48;

    for (let r = 0; r < rows; r += 1) {
      const wy = r * cellH + cellH * 0.5;
      const ey = (wy - centerY) * invHalfH;
      const rowOffset = r * cols;
      for (let c = 0; c < cols; c += 1) {
        const idx = rowOffset + c;
        if (glyphIdx[idx] !== 0 || colorIdx[idx] !== 0) continue;

        const wx = c * cellW + cellW * 0.5;
        const ex = (wx - centerX) * invHalfW;
        const edgeFactor = Math.hypot(ex, ey);

        const w1 = Math.sin(wx * 0.011 + wy * 0.008 - t * 0.62);
        const w2 = Math.sin(-wx * 0.009 + wy * 0.013 + t * 0.46 + 1.7);
        const wave = (w1 + w2) * 0.5;

        if (edgeFactor < 0.58) {
          // Subtle living water shimmer across the darker central basin
          const basinDrift = Math.sin(wx * 0.018 - wy * 0.012 - t * 0.85);
          if (wave > 0.54 && hash2D(c, r) > 0.72) {
            glyphIdx[idx] = wave > 0.78 && basinDrift > 0.4 ? G['~'] : wave > 0.66 ? G[':'] : G['.'];
            colorIdx[idx] = wave > 0.72 ? C.BASIN_SHIMMER_1 : C.BASIN_SHIMMER_0;
          }
          continue;
        }

        if (wave > 0.38) {
          const cellSeed = hash2D(c, r);
          const drift = Math.sin(c * 0.34 - t * 1.1 + r * 0.62);
          if (wave > 0.76 && cellSeed > 0.76 && drift > 0.32) {
            glyphIdx[idx] = G['~'];
            colorIdx[idx] = C.WATER_2;
          } else if (wave > 0.58 && cellSeed > 0.64 && drift > 0.05) {
            glyphIdx[idx] = G[':'];
            colorIdx[idx] = C.WATER_1;
          } else if (cellSeed > 0.72) {
            glyphIdx[idx] = G['.'];
            colorIdx[idx] = C.WATER_0;
          }
        }

        const shimmer =
          Math.sin(wx * 0.032 - wy * 0.025 + t * 1.85) *
          Math.cos(wx * 0.017 + wy * 0.029 - t * 1.3);
        if (shimmer > 0.86 && hash2D(c * 3, r * 5) > 0.7) {
          glyphIdx[idx] = shimmer > 0.94 ? G[':'] : G['.'];
          colorIdx[idx] = C.GLINT;
        }
      }
    }
  }

  // --- Layer 3: Graceful Tapered Koi with Kinematic Spine & Feathered Fins (4-7 fish) ---

  const VARIETIES = ['kohaku', 'sanke', 'yamabuki', 'kohaku', 'sanke', 'showa', 'yamabuki'];

  function maxJointBend(i) {
    const frac = i / (SPINE_COUNT - 1);
    if (frac <= 0.32) {
      return 0.045 + 0.015 * (frac / 0.32);
    }
    const t = (frac - 0.32) / 0.68;
    return 0.06 + 0.125 * (0.45 * t + 0.55 * t * t);
  }

  function resetKoiSpine(k) {
    const backX = -Math.cos(k.heading);
    const backY = -Math.sin(k.heading);
    const fwdX = -backX;
    const fwdY = -backY;
    for (let i = 0; i < SPINE_COUNT; i += 1) {
      const px = k.x + backX * i * k.segLen;
      const py = k.y + backY * i * k.segLen;
      k.chain[i].x = px;
      k.chain[i].y = py;
      k.spine[i].x = px;
      k.spine[i].y = py;
      k.spine[i].tx = fwdX;
      k.spine[i].ty = fwdY;
    }
  }

  function createKoi(index, total) {
    const { viewW, viewH } = grid;
    const variety = VARIETIES[index % VARIETIES.length];
    const angle = (index / total) * Math.PI * 2 + 0.45;
    const radiusX = viewW * 0.28;
    const radiusY = viewH * 0.25;
    const x = clamp(viewW * 0.5 + Math.cos(angle) * radiusX, 110, Math.max(120, viewW - 110));
    const y = clamp(viewH * 0.5 + Math.sin(angle) * radiusY, 90, Math.max(100, viewH - 90));
    const heading = wrapAngle(angle + Math.PI * 0.58 + (hash2D(index, 11) - 0.5) * 0.5);

    const scale = 0.9 + hash2D(index, 12) * 0.26;
    const bodyLen = 142 * scale;
    const segLen = bodyLen / (SPINE_COUNT - 1);
    const maxHalfWidth = 19.5 * scale;

    // Distinct per-fish kick-and-glide cadence and speed profile
    const minDriftSpeed = 20 + hash2D(index, 13) * 8;
    const cruisePeak = 56 + hash2D(index, 16) * 14;
    const startInKick = hash2D(index, 17) > 0.5;
    const phaseDuration = startInKick
      ? 0.75 + hash2D(index, 18) * 0.5
      : 1.55 + hash2D(index, 19) * 1.55;
    const phaseTimer = hash2D(index, 20) * phaseDuration;

    const chain = new Array(SPINE_COUNT);
    const spine = new Array(SPINE_COUNT);
    for (let i = 0; i < SPINE_COUNT; i += 1) {
      chain[i] = { x: 0, y: 0 };
      spine[i] = { x: 0, y: 0, tx: 1, ty: 0 };
    }

    const koi = {
      id: index,
      variety,
      x,
      y,
      heading,
      angularVel: 0,
      speed: lerp(minDriftSpeed, cruisePeak, startInKick ? 0.65 : 0.3),
      minDriftSpeed,
      cruisePeak,
      dragLinear: 0.42 + hash2D(index, 21) * 0.08,
      dragQuad: 0.0048 + hash2D(index, 22) * 0.001,
      baseThrust: 44 + hash2D(index, 23) * 10,
      phaseMode: startInKick ? 'kick' : 'glide',
      phaseTimer,
      phaseDuration,
      effort: startInKick ? 0.65 : 0.05,
      tailAmplitude: startInKick ? 0.085 : 0.03,
      swimPhase: hash2D(index, 14) * Math.PI * 2,
      wanderSeed: hash2D(index, 15) * 100,
      startleBurst: 0,
      startleTimer: 0,
      startleTargetHeading: heading,
      wakeCooldown: hash2D(index, 24) * 0.25,
      scale,
      bodyLen,
      segLen,
      maxHalfWidth,
      chain,
      spine,
    };

    resetKoiSpine(koi);
    return koi;
  }

  function initKoiFlock() {
    const areaFactor = Math.sqrt((grid.viewW * grid.viewH) / (1280 * 720));
    const count = clamp(Math.round(5.8 * areaFactor), 4, 7);
    state.koi = [];
    for (let i = 0; i < count; i += 1) {
      state.koi.push(createKoi(i, count));
    }
  }

  function solveKoiSpine(k, dt) {
    const chain = k.chain;
    const spine = k.spine;
    const segLen = k.segLen;
    const glideFactor = clamp(1 - (k.effort + k.startleBurst * 0.7), 0, 1);
    const relaxFactor = Math.exp(-0.55 * glideFactor * dt);

    // 1. Solve distance-constrained backbone chain with progressive joint limits
    chain[0].x = k.x;
    chain[0].y = k.y;
    let prevBackAngle = wrapAngle(k.heading + Math.PI);
    const chainBends = new Float32Array(SPINE_COUNT);

    for (let i = 1; i < SPINE_COUNT; i += 1) {
      const dx = chain[i].x - chain[i - 1].x;
      const dy = chain[i].y - chain[i - 1].y;
      const rawAngle = dx * dx + dy * dy > 1e-8 ? Math.atan2(dy, dx) : prevBackAngle;
      let bend = wrapAngle(rawAngle - prevBackAngle) * relaxFactor;
      const backboneLimit = maxJointBend(i) * 0.78;
      bend = clamp(bend, -backboneLimit, backboneLimit);
      chainBends[i] = bend;

      const clampedAngle = wrapAngle(prevBackAngle + bend);
      chain[i].x = chain[i - 1].x + Math.cos(clampedAngle) * segLen;
      chain[i].y = chain[i - 1].y + Math.sin(clampedAngle) * segLen;
      prevBackAngle = clampedAngle;
    }

    // 2. Layer posterior-only sinusoidal undulation in joint-angle space
    //    so exact segment spacing and progressive anti-fold limits always hold
    spine[0].x = k.x;
    spine[0].y = k.y;
    let prevRenderAngle = wrapAngle(k.heading + Math.PI);

    for (let i = 1; i < SPINE_COUNT; i += 1) {
      const frac = i / (SPINE_COUNT - 1);
      const rearWeight = Math.pow(Math.max(0, (frac - 0.3) / 0.7), 2);
      const waveBend = rearWeight * k.tailAmplitude * Math.sin(k.swimPhase - frac * 5.2);
      const limit = maxJointBend(i);
      const totalBend = clamp(chainBends[i] + waveBend, -limit, limit);
      const segAngle = wrapAngle(prevRenderAngle + totalBend);

      spine[i].x = spine[i - 1].x + Math.cos(segAngle) * segLen;
      spine[i].y = spine[i - 1].y + Math.sin(segAngle) * segLen;
      prevRenderAngle = segAngle;
    }

    // 3. Smooth forward tangents for shading, eyes, and fin roots
    for (let i = 0; i < SPINE_COUNT; i += 1) {
      const a = spine[Math.max(0, i - 1)];
      const b = spine[Math.min(SPINE_COUNT - 1, i + 1)];
      let tx = a.x - b.x;
      let ty = a.y - b.y;
      const len = Math.hypot(tx, ty) || 1;
      spine[i].tx = tx / len;
      spine[i].ty = ty / len;
    }
  }

  function updateKoi(dt) {
    const { viewW, viewH } = grid;
    const koiList = state.koi;
    const marginX = clamp(viewW * 0.11, 80, 150);
    const marginY = clamp(viewH * 0.12, 70, 130);

    for (let i = 0; i < koiList.length; i += 1) {
      const k = koiList[i];

      // --- Organic Kick-and-Glide Rhythm ---
      k.phaseTimer += dt;
      if (k.phaseTimer >= k.phaseDuration) {
        k.phaseTimer = 0;
        if (k.phaseMode === 'kick') {
          k.phaseMode = 'glide';
          k.phaseDuration = 1.5 + Math.random() * 1.7;
        } else {
          k.phaseMode = 'kick';
          k.phaseDuration = 0.7 + Math.random() * 0.6;
        }
      }

      const phaseFrac = clamp(k.phaseTimer / Math.max(0.1, k.phaseDuration), 0, 1);
      const targetEffort =
        k.phaseMode === 'kick' ? 0.55 + 0.45 * Math.sin(phaseFrac * Math.PI) : 0;
      k.effort = lerp(k.effort, targetEffort, Math.min(1, dt * 4.5));

      // Decay click-startle impulse smoothly
      k.startleBurst = Math.max(0, k.startleBurst - dt * 1.15);
      k.startleTimer = Math.max(0, k.startleTimer - dt);

      // Hydrodynamic thrust + quadratic/linear water drag
      const thrust = k.baseThrust * k.effort + 96 * k.startleBurst;
      const drag = k.dragLinear * k.speed + k.dragQuad * k.speed * k.speed;
      k.speed = clamp(k.speed + (thrust - drag) * dt, k.minDriftSpeed, k.cruisePeak * 1.85);

      // Tail beat cadence and amplitude coupled to effort & startle
      const activity = clamp(k.effort + k.startleBurst * 0.85, 0, 1.35);
      const beatFreq = lerp(1.6, 7.2, Math.min(1, activity));
      k.swimPhase += beatFreq * dt;
      const targetTailAmp = lerp(0.022, 0.115, Math.min(1.15, activity));
      k.tailAmplitude = lerp(k.tailAmplitude, targetTailAmp, Math.min(1, dt * 4.0));

      // --- Smooth Wide-Arc Heading Steering (Isotropic Space) ---
      const cosH = Math.cos(k.heading);
      const sinH = Math.sin(k.heading);

      // Lazy autonomous wandering bias
      const wanderOff =
        Math.sin(state.time * 0.27 + k.wanderSeed) * 0.42 +
        Math.sin(state.time * 0.11 + k.wanderSeed * 1.9) * 0.28;
      const wanderAng = k.heading + wanderOff;
      let desX = cosH * 1.15 + Math.cos(wanderAng) * 0.32;
      let desY = sinH * 1.15 + Math.sin(wanderAng) * 0.32;

      // Predictive soft boundary avoidance using look-ahead nose projection
      const lookDist = clamp(k.bodyLen * 0.95 + k.speed * 1.25, 115, 220);
      const lx = k.x + cosH * lookDist;
      const ly = k.y + sinH * lookDist;

      let boundX = 0;
      let boundY = 0;
      if (lx < marginX) boundX += Math.pow((marginX - lx) / marginX, 1.4);
      else if (lx > viewW - marginX) boundX -= Math.pow((lx - (viewW - marginX)) / marginX, 1.4);
      if (ly < marginY) boundY += Math.pow((marginY - ly) / marginY, 1.4);
      else if (ly > viewH - marginY) boundY -= Math.pow((ly - (viewH - marginY)) / marginY, 1.4);

      // Gentle close-edge safeguard so fish curve along banks rather than stalling in corners
      if (k.x < marginX * 0.75) boundX += ((marginX * 0.75 - k.x) / (marginX * 0.75)) * 1.3;
      else if (k.x > viewW - marginX * 0.75) boundX -= ((k.x - (viewW - marginX * 0.75)) / (marginX * 0.75)) * 1.3;
      if (k.y < marginY * 0.75) boundY += ((marginY * 0.75 - k.y) / (marginY * 0.75)) * 1.3;
      else if (k.y > viewH - marginY * 0.75) boundY -= ((k.y - (viewH - marginY * 0.75)) / (marginY * 0.75)) * 1.3;

      if (boundX !== 0 || boundY !== 0) {
        const bMag = Math.hypot(boundX, boundY);
        const bStrength = clamp(bMag * 1.45, 0, 2.4);
        // Blend slightly toward open pond center when pinned near a corner
        const toCx = viewW * 0.5 - k.x;
        const toCy = viewH * 0.5 - k.y;
        const toCLen = Math.hypot(toCx, toCy) || 1;
        desX += (boundX / bMag * 0.8 + (toCx / toCLen) * 0.2) * bStrength;
        desY += (boundY / bMag * 0.8 + (toCy / toCLen) * 0.2) * bStrength;
      }

      // Gentle Boids separation + alignment (smooth steering bias only)
      let sepX = 0;
      let sepY = 0;
      let alignX = 0;
      let alignY = 0;
      let alignCount = 0;
      const sepRadius = 155;
      const alignRadius = 240;

      for (let j = 0; j < koiList.length; j += 1) {
        if (i === j) continue;
        const other = koiList[j];
        const dx = k.x - other.x;
        const dy = k.y - other.y;
        const dist = Math.hypot(dx, dy) || 0.001;

        if (dist < sepRadius) {
          const w = (sepRadius - dist) / sepRadius;
          sepX += (dx / dist) * w * w;
          sepY += (dy / dist) * w * w;
        }
        if (dist > 65 && dist < alignRadius) {
          alignX += Math.cos(other.heading);
          alignY += Math.sin(other.heading);
          alignCount += 1;
        }
      }

      if (sepX !== 0 || sepY !== 0) {
        desX += sepX * 1.9;
        desY += sepY * 1.9;
      }
      if (alignCount > 0) {
        desX += (alignX / alignCount) * 0.28;
        desY += (alignY / alignCount) * 0.28;
      }

      // Smooth turn-away steering during click startle
      if (k.startleTimer > 0) {
        const sWeight = clamp(k.startleTimer, 0, 1) * 1.75;
        desX += Math.cos(k.startleTargetHeading) * sWeight;
        desY += Math.sin(k.startleTargetHeading) * sWeight;
      }

      const desiredHeading = Math.atan2(desY, desX);
      const angleErr = wrapAngle(desiredHeading - k.heading);

      const isStartled = k.startleTimer > 0;
      const maxTurnRate = isStartled ? 1.55 : 0.82;
      const maxAngAccel = isStartled ? 4.2 : 2.1;
      const targetAngVel = clamp(angleErr * 1.65, -maxTurnRate, maxTurnRate);
      const angAccel = clamp((targetAngVel - k.angularVel) * 5.0, -maxAngAccel, maxAngAccel);

      k.angularVel = clamp(k.angularVel + angAccel * dt, -maxTurnRate, maxTurnRate);
      k.heading = wrapAngle(k.heading + k.angularVel * dt);

      k.x += Math.cos(k.heading) * k.speed * dt;
      k.y += Math.sin(k.heading) * k.speed * dt;

      k.x = clamp(k.x, 18, Math.max(24, viewW - 18));
      k.y = clamp(k.y, 18, Math.max(24, viewH - 18));

      solveKoiSpine(k, dt);

      // Emit subtle wake specks behind tail tip during active kick bursts
      k.wakeCooldown -= dt;
      if ((k.effort > 0.34 || k.startleBurst > 0.25) && k.wakeCooldown <= 0) {
        k.wakeCooldown = 0.16 + Math.random() * 0.09;
        emitKoiWake(k);
      }
    }
  }

  function emitKoiWake(k) {
    const tail = k.spine[SPINE_COUNT - 1];
    const backX = -tail.tx;
    const backY = -tail.ty;
    const sideX = -backY;
    const sideY = backX;
    const burstCount = k.startleBurst > 0.35 ? 3 : 2;

    for (let i = 0; i < burstCount; i += 1) {
      const side = (i % 2 === 0 ? 1 : -1) * (0.55 + Math.random() * 0.6);
      const speed = 9 + Math.random() * 10;
      state.wakes.push({
        x: tail.x + backX * (5 + Math.random() * 7) + sideX * side * 3,
        y: tail.y + backY * (5 + Math.random() * 7) + sideY * side * 3,
        vx: (backX * 0.55 + sideX * side * 0.85) * speed,
        vy: (backY * 0.55 + sideY * side * 0.85) * speed,
        age: 0,
        life: 0.6 + Math.random() * 0.3,
      });
    }
    if (state.wakes.length > 52) {
      state.wakes.splice(0, state.wakes.length - 52);
    }
  }

  function updateWakeParticles(dt) {
    const drag = Math.exp(-2.1 * dt);
    for (let i = state.wakes.length - 1; i >= 0; i -= 1) {
      const w = state.wakes[i];
      w.age += dt / w.life;
      if (w.age >= 1) {
        state.wakes.splice(i, 1);
        continue;
      }
      w.x += w.vx * dt;
      w.y += w.vy * dt;
      w.vx *= drag;
      w.vy *= drag;
    }
  }

  function drawWakeParticles() {
    const { cols, rows, cellW, cellH, offsetX, offsetY, glyphIdx, colorIdx } = grid;
    for (let i = 0; i < state.wakes.length; i += 1) {
      const w = state.wakes[i];
      const c = Math.floor((w.x - offsetX) / cellW);
      const r = Math.floor((w.y - offsetY) / cellH);
      if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
      const idx = r * cols + c;
      const fresh = 1 - w.age;
      glyphIdx[idx] = fresh > 0.55 ? G[':'] : G['.'];
      colorIdx[idx] = fresh > 0.48 ? C.WAKE_1 : C.WAKE_0;
    }
  }

  function koiHalfWidthAt(u, maxHalfW) {
    if (u < 0.16) {
      return maxHalfW * (0.36 + 0.64 * Math.pow(Math.sin((u / 0.16) * (Math.PI * 0.5)), 0.62));
    }
    if (u < 0.34) {
      const shoulderT = (u - 0.16) / 0.18;
      return maxHalfW * (1.0 + 0.06 * Math.sin(shoulderT * Math.PI) - 0.06 * shoulderT);
    }
    const tailT = (u - 0.34) / 0.66;
    return maxHalfW * (0.85 * Math.pow(1 - tailT, 1.38) + 0.09);
  }

  function projectToSpine(spine, wx, wy) {
    let bestDistSq = Infinity;
    let bestU = 0;
    let bestPx = spine[0].x;
    let bestPy = spine[0].y;
    let bestTx = spine[0].tx;
    let bestTy = spine[0].ty;

    for (let i = 0; i < SPINE_COUNT - 1; i += 1) {
      const a = spine[i];
      const b = spine[i + 1];
      const abx = b.x - a.x;
      const aby = b.y - a.y;
      const len2 = abx * abx + aby * aby;
      const t = len2 > 1e-6 ? clamp(((wx - a.x) * abx + (wy - a.y) * aby) / len2, 0, 1) : 0;
      const px = a.x + abx * t;
      const py = a.y + aby * t;
      const dx = wx - px;
      const dy = wy - py;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestU = (i + t) / (SPINE_COUNT - 1);
        bestPx = px;
        bestPy = py;
        // Forward tangent points from b (tail-side) toward a (head-side)
        if (len2 > 1e-6) {
          const invLen = 1 / Math.sqrt(len2);
          bestTx = -abx * invLen;
          bestTy = -aby * invLen;
        } else {
          bestTx = a.tx;
          bestTy = a.ty;
        }
      }
    }

    return {
      dist: Math.sqrt(bestDistSq),
      u: bestU,
      px: bestPx,
      py: bestPy,
      tx: bestTx,
      ty: bestTy,
    };
  }

  function pickKoiColor(k, u, vNorm, shade) {
    const n1 = Math.sin(u * 12.5 + vNorm * 2.8 + k.id * 2.3);
    const n2 = Math.cos(u * 20.0 - vNorm * 3.8 + k.id * 1.7);
    const spot = Math.sin(u * 25.0 + vNorm * 4.8 + k.id * 4.1);

    const tone = (c0, c1, c2) => (shade < 0.36 ? c0 : shade < 0.7 ? c1 : c2);

    if (k.variety === 'kohaku') {
      const hasCoral = u < 0.22 || (n1 + n2 * 0.4 > 0.1 && u < 0.84);
      return hasCoral
        ? tone(C.CORAL_0, C.CORAL_1, C.CORAL_2)
        : tone(C.IVORY_0, C.IVORY_1, C.IVORY_2);
    }

    if (k.variety === 'sanke') {
      if (u > 0.22 && spot > 0.66 && n2 < 0.12) {
        return tone(C.SUMI_0, C.SUMI_1, C.SUMI_2);
      }
      const hasCoral = u < 0.2 || (n1 > 0.16 && u < 0.82);
      return hasCoral
        ? tone(C.CORAL_0, C.CORAL_1, C.CORAL_2)
        : tone(C.IVORY_0, C.IVORY_1, C.IVORY_2);
    }

    if (k.variety === 'yamabuki') {
      return tone(C.GOLD_0, C.GOLD_1, C.GOLD_2);
    }

    // showa: balanced coral-vermilion and ivory bands with velvety sumi accents
    if (n1 + n2 * 0.45 > 0.08) {
      return tone(C.CORAL_0, C.CORAL_1, C.CORAL_2);
    }
    if (n2 - n1 * 0.35 > -0.12) {
      return tone(C.IVORY_0, C.IVORY_1, C.IVORY_2);
    }
    return tone(C.SUMI_0, C.SUMI_1, C.SUMI_2);
  }

  function drawPadShadows() {
    const { cols, rows, cellW, cellH, offsetX, offsetY, glyphIdx, colorIdx } = grid;
    const offX = SHADOW_OFF_COLS * cellW;
    const offY = SHADOW_OFF_ROWS * cellH;

    for (let i = 0; i < state.pads.length; i += 1) {
      const p = state.pads[i];
      const padR = p.r;
      const shX = p.x + offX;
      const shY = p.y + offY;

      const sMinC = Math.max(0, Math.floor((shX - padR - offsetX) / cellW));
      const sMaxC = Math.min(cols - 1, Math.ceil((shX + padR - offsetX) / cellW));
      const sMinR = Math.max(0, Math.floor((shY - padR - offsetY) / cellH));
      const sMaxR = Math.min(rows - 1, Math.ceil((shY + padR - offsetY) / cellH));

      for (let r = sMinR; r <= sMaxR; r += 1) {
        const wy = offsetY + (r + 0.5) * cellH;
        const rowOffset = r * cols;
        for (let c = sMinC; c <= sMaxC; c += 1) {
          const wx = offsetX + (c + 0.5) * cellW;
          const dx = wx - shX;
          const dy = wy - shY;
          const d = Math.hypot(dx, dy);
          if (d > padR) continue;

          if (p.hasNotch) {
            const ang = Math.atan2(dy, dx);
            if (Math.abs(wrapAngle(ang - p.notchAngle)) < (p.isBaby ? 0.24 : 0.3) && d > padR * 0.14) {
              continue;
            }
          }

          const idx = rowOffset + c;
          const curCol = colorIdx[idx];
          if (
            curCol === 0 ||
            (curCol >= C.WATER_0 && curCol <= C.GLINT) ||
            curCol === C.BASIN_SHIMMER_0 ||
            curCol === C.BASIN_SHIMMER_1
          ) {
            glyphIdx[idx] = G['.'];
            colorIdx[idx] = C.SHADOW_WATER;
          } else {
            colorIdx[idx] = C.SHADOW_STONE;
          }
        }
      }
    }
  }

  function drawKoiShadows() {
    const { cols, rows, cellW, cellH, offsetX, offsetY, glyphIdx, colorIdx } = grid;
    const offX = SHADOW_OFF_COLS * cellW;
    const offY = SHADOW_OFF_ROWS * cellH;

    for (let f = 0; f < state.koi.length; f += 1) {
      const k = state.koi[f];
      const spine = k.spine;

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (let i = 0; i < SPINE_COUNT; i += 1) {
        const sx = spine[i].x + offX;
        const sy = spine[i].y + offY;
        if (sx < minX) minX = sx;
        if (sx > maxX) maxX = sx;
        if (sy < minY) minY = sy;
        if (sy > maxY) maxY = sy;
      }

      const padX = k.maxHalfWidth + cellW;
      const padY = k.maxHalfWidth + cellH;
      const minC = Math.max(0, Math.floor((minX - padX - offsetX) / cellW));
      const maxC = Math.min(cols - 1, Math.ceil((maxX + padX - offsetX) / cellW));
      const minR = Math.max(0, Math.floor((minY - padY - offsetY) / cellH));
      const maxR = Math.min(rows - 1, Math.ceil((maxY + padY - offsetY) / cellH));

      for (let r = minR; r <= maxR; r += 1) {
        const wy = offsetY + (r + 0.5) * cellH;
        const rowOffset = r * cols;
        for (let c = minC; c <= maxC; c += 1) {
          const wx = offsetX + (c + 0.5) * cellW;
          const proj = projectToSpine(spine, wx - offX, wy - offY);
          const hw = koiHalfWidthAt(proj.u, k.maxHalfWidth) * 0.94;
          if (proj.dist > hw) continue;

          const idx = rowOffset + c;
          const curCol = colorIdx[idx];
          if (
            curCol === 0 ||
            (curCol >= C.WATER_0 && curCol <= C.GLINT) ||
            curCol === C.BASIN_SHIMMER_0 ||
            curCol === C.BASIN_SHIMMER_1
          ) {
            glyphIdx[idx] = G['.'];
            colorIdx[idx] = C.SHADOW_WATER;
          } else if (
            (curCol >= C.STONE_CREVICE && curCol <= C.MOSS_1) ||
            (curCol >= C.BASIN_STONE_0 && curCol <= C.BASIN_STONE_2) ||
            (curCol >= C.WEED_0 && curCol <= C.WEED_2)
          ) {
            colorIdx[idx] = C.SHADOW_STONE;
          }
        }
      }
    }
  }

  function paintFeatheredFan(ax, ay, centerAngle, halfSpread, minR, maxR, finBright, finMid, finOuter, waveBias) {
    const { cols, rows, cellW, cellH, offsetX, offsetY, glyphIdx, colorIdx } = grid;
    const minC = Math.max(0, Math.floor((ax - maxR - cellW - offsetX) / cellW));
    const maxC = Math.min(cols - 1, Math.ceil((ax + maxR + cellW - offsetX) / cellW));
    const minRow = Math.max(0, Math.floor((ay - maxR - cellH - offsetY) / cellH));
    const maxRow = Math.min(rows - 1, Math.ceil((ay + maxR + cellH - offsetY) / cellH));
    const finChars = [G['.'], G[','], G[':'], G['+']];

    for (let r = minRow; r <= maxRow; r += 1) {
      const wy = offsetY + (r + 0.5) * cellH;
      const dy = wy - ay;
      const rowOffset = r * cols;
      for (let c = minC; c <= maxC; c += 1) {
        const wx = offsetX + (c + 0.5) * cellW;
        const dx = wx - ax;
        const dist = Math.hypot(dx, dy);
        if (dist < minR || dist > maxR) continue;

        const rNorm = (dist - minR) / Math.max(1, maxR - minR);
        const targetAngle = centerAngle + waveBias * rNorm * rNorm;
        const relAng = Math.abs(wrapAngle(Math.atan2(dy, dx) - targetAngle));
        const maxLocalSpread = halfSpread * (0.48 + 0.52 * rNorm);
        if (relAng > maxLocalSpread) continue;

        const aNorm = relAng / Math.max(0.05, maxLocalSpread);
        const edgeLimit = 1.0 - 0.22 * aNorm * aNorm;
        if (rNorm > edgeLimit) continue;

        const bayer = (BAYER_4X4[(r & 3) * 4 + (c & 3)] + 0.5) / 16;
        const rayRib = 0.88 + 0.12 * Math.cos(relAng * 16.0);
        const density = clamp((1.0 - rNorm * 0.6) * (1.0 - 0.44 * aNorm * aNorm) * rayRib, 0, 1);
        const cutoff = rNorm < 0.55 ? 0.18 : 0.25;

        if (density + (bayer - 0.5) * 0.3 < cutoff) continue;

        const idx = rowOffset + c;
        const gIdx = Math.min(finChars.length - 1, Math.floor(clamp(density + (bayer - 0.5) * 0.22, 0, 0.99) * finChars.length));
        glyphIdx[idx] = finChars[gIdx];
        colorIdx[idx] = density > 0.64 ? finBright : density > 0.36 ? finMid : finOuter;
      }
    }
  }

  function drawAllKoiFins() {
    for (let f = 0; f < state.koi.length; f += 1) {
      drawKoiFins(state.koi[f]);
    }
  }

  function drawKoiFins(k) {
    const finBright = k.variety === 'yamabuki' ? C.FIN_GOLD_2 : C.FIN_PEARL_2;
    const finMid = k.variety === 'yamabuki' ? C.FIN_GOLD_1 : C.FIN_PEARL_1;
    const finOuter = k.variety === 'yamabuki' ? C.FIN_GOLD_0 : C.FIN_PEARL_0;

    const activity = clamp(k.effort + k.startleBurst * 0.8, 0, 1);
    const glideFactor = 1 - activity;
    const turnNorm = clamp(Math.abs(k.angularVel) / 0.82, 0, 1);

    // Paired feathered pectoral fans at shoulder (segment 5):
    // flare wider during glides & turning arcs, tuck slightly closer during bursts
    const pIdx = 5;
    const pAnchor = k.spine[pIdx];
    const pHeading = Math.atan2(pAnchor.ty, pAnchor.tx);
    const sweepAmp = lerp(0.18, 0.08, glideFactor);
    const pSweep = Math.sin(k.swimPhase - 0.85) * sweepAmp;
    const pRootOff = koiHalfWidthAt(pIdx / (SPINE_COUNT - 1), k.maxHalfWidth) * 0.45;
    const pLen = (27 + 5 * glideFactor + 2.5 * turnNorm) * k.scale;
    const pHalfSpread = 0.44 + 0.09 * glideFactor + 0.04 * turnNorm;

    for (let side = -1; side <= 1; side += 2) {
      const insideTurn = side * k.angularVel > 0 ? turnNorm : 0;
      const flareAngle =
        Math.PI * (0.49 + 0.13 * glideFactor + 0.08 * turnNorm + 0.06 * insideTurn);
      const fanAngle = pHeading + side * (flareAngle + pSweep * side);
      const rootX = pAnchor.x + Math.cos(pHeading + side * Math.PI * 0.5) * pRootOff;
      const rootY = pAnchor.y + Math.sin(pHeading + side * Math.PI * 0.5) * pRootOff;
      paintFeatheredFan(
        rootX,
        rootY,
        fanAngle,
        pHalfSpread,
        2,
        pLen,
        finBright,
        finMid,
        finOuter,
        -side * (0.14 + 0.06 * activity)
      );
    }

    // Subtle feathered pelvic fins at mid-belly (segment 12)
    const vIdx = 12;
    const vAnchor = k.spine[vIdx];
    const vHeading = Math.atan2(vAnchor.ty, vAnchor.tx);
    const vLen = (15 + 2 * glideFactor) * k.scale;
    for (let side = -1; side <= 1; side += 2) {
      const vAng = vHeading + side * (Math.PI * (0.66 + 0.08 * glideFactor) + pSweep * 0.35 * side);
      paintFeatheredFan(vAnchor.x, vAnchor.y, vAng, 0.36, 2, vLen, finBright, finMid, finOuter, -side * 0.1);
    }

    // Flowing forked caudal tail fin behind last segment:
    // spreads gracefully open during glides and sweeps in sync with beat during kicks
    const tailPt = k.spine[SPINE_COUNT - 1];
    const tailBackAngle = Math.atan2(-tailPt.ty, -tailPt.tx);
    const beatCos = Math.abs(Math.cos(k.swimPhase - 5.2));
    const beatSin = Math.sin(k.swimPhase - 5.2);
    const kickSpread = 0.25 + 0.21 * beatCos;
    const glideSpread = 0.36 + 0.08 * glideFactor;
    const lobeSpread = lerp(kickSpread, glideSpread, glideFactor * 0.78);
    const tailWave = beatSin * (0.05 + 0.22 * activity);
    const lobeLen = (36 + 3 * glideFactor) * k.scale;

    for (let side = -1; side <= 1; side += 2) {
      const lobeAngle = tailBackAngle + side * lobeSpread;
      paintFeatheredFan(
        tailPt.x,
        tailPt.y,
        lobeAngle,
        0.24 + 0.04 * glideFactor,
        2,
        lobeLen,
        finBright,
        finMid,
        finOuter,
        tailWave + side * 0.09
      );
    }
  }

  function drawKoiBodies() {
    const { cols, rows, cellW, cellH, offsetX, offsetY, glyphIdx, colorIdx } = grid;
    // 100% solid body characters (no sparse '.' interior or row-striping dithers)
    const bodyChars = [G[':'], G['+'], G['='], G['%'], G['#'], G['@']];

    for (let f = 0; f < state.koi.length; f += 1) {
      const k = state.koi[f];
      const spine = k.spine;

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;

      for (let i = 0; i < SPINE_COUNT; i += 1) {
        const pt = spine[i];
        if (pt.x < minX) minX = pt.x;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.y > maxY) maxY = pt.y;
      }

      const padX = k.maxHalfWidth + cellW * 2;
      const padY = k.maxHalfWidth + cellH * 2;
      const minC = Math.max(0, Math.floor((minX - padX - offsetX) / cellW));
      const maxC = Math.min(cols - 1, Math.ceil((maxX + padX - offsetX) / cellW));
      const minR = Math.max(0, Math.floor((minY - padY - offsetY) / cellH));
      const maxR = Math.min(rows - 1, Math.ceil((maxY + padY - offsetY) / cellH));

      for (let r = minR; r <= maxR; r += 1) {
        const wy = offsetY + (r + 0.5) * cellH;
        const rowOffset = r * cols;

        for (let c = minC; c <= maxC; c += 1) {
          const wx = offsetX + (c + 0.5) * cellW;
          const proj = projectToSpine(spine, wx, wy);
          const hw = koiHalfWidthAt(proj.u, k.maxHalfWidth);
          if (proj.dist > hw) continue;

          const nx = -proj.ty;
          const ny = proj.tx;
          const signedOffset = (wx - proj.px) * nx + (wy - proj.py) * ny;
          const vNorm = clamp(signedOffset / Math.max(1, hw), -1, 1);

          // Symmetrical dorsal convexity + subtle top-left light (prevents horizontal striping)
          const dome = Math.sqrt(Math.max(0, 1 - vNorm * vNorm));
          const lightBias = -0.28 * (nx * vNorm) - 0.28 * (ny * vNorm);
          const shade = clamp(0.24 + dome * 0.68 + lightBias * 0.22, 0.14, 0.99);

          const idx = rowOffset + c;
          const gSlot = Math.min(bodyChars.length - 1, Math.floor(shade * bodyChars.length));
          glyphIdx[idx] = bodyChars[gSlot];
          colorIdx[idx] = pickKoiColor(k, proj.u, vNorm, shade);
        }
      }

      // Crisp paired eyes near head segment 2
      const eyePt = spine[2];
      const enx = -eyePt.ty;
      const eny = eyePt.tx;
      const eyeOffset = koiHalfWidthAt(2 / (SPINE_COUNT - 1), k.maxHalfWidth) * 0.56;
      for (let side = -1; side <= 1; side += 2) {
        const ex = eyePt.x + enx * eyeOffset * side;
        const ey = eyePt.y + eny * eyeOffset * side;
        const ec = Math.round((ex - offsetX) / cellW - 0.5);
        const er = Math.round((ey - offsetY) / cellH - 0.5);
        if (ec >= 0 && ec < cols && er >= 0 && er < rows) {
          const eIdx = er * cols + ec;
          glyphIdx[eIdx] = G[':'];
          colorIdx[eIdx] = C.EYE;
        }
      }
    }
  }

  // --- Layer 4: Delicate Concentric Ripples (Raindrops + Clicks) ---

  function spawnRipple(x, y, maxR, duration, interactive, gx, gy) {
    const cellGx = typeof gx === 'number' ? gx : (x - grid.offsetX) / grid.cellW - 0.5;
    const cellGy = typeof gy === 'number' ? gy : (y - grid.offsetY) / grid.cellH - 0.5;
    state.ripples.push({
      x,
      y,
      gx: cellGx,
      gy: cellGy,
      age: 0,
      maxR: maxR || 95 + Math.random() * 55,
      duration: duration || 2.1 + Math.random() * 0.8,
      seed: Math.random() * 10,
      interactive: !!interactive,
    });
    if (state.ripples.length > 16) {
      state.ripples.shift();
    }
  }

  function updateRipples(dt) {
    state.rainTimer -= dt;
    if (state.rainTimer <= 0) {
      state.rainTimer = 1.6 + Math.random() * 2.2;
      const rx = grid.viewW * (0.08 + Math.random() * 0.84);
      const ry = grid.viewH * (0.08 + Math.random() * 0.84);
      spawnRipple(rx, ry, 76 + Math.random() * 54, 2.2 + Math.random() * 0.7, false);
    }

    for (let i = state.ripples.length - 1; i >= 0; i -= 1) {
      const rp = state.ripples[i];
      rp.age += dt / rp.duration;
      if (rp.age >= 1) {
        state.ripples.splice(i, 1);
      }
    }
  }

  function drawRipples() {
    const { cols, rows, cellW, cellH, glyphIdx, colorIdx } = grid;
    const bandWidth = 5.2;

    for (let i = 0; i < state.ripples.length; i += 1) {
      const rp = state.ripples[i];
      const age = clamp(rp.age, 0, 1);
      const outerR = rp.maxR * (1 - Math.pow(1 - age, 1.6));
      const fade = 1 - age;
      if (fade <= 0.04) continue;

      const rings = rp.interactive && outerR > 42
        ? [outerR, outerR * 0.66, outerR * 0.42]
        : outerR > 24
          ? [outerR, outerR * 0.66]
          : [outerR];

      for (let rIdx = 0; rIdx < rings.length; rIdx += 1) {
        const ringR = rings[rIdx];
        const ringFade = rIdx === 0 ? fade : rIdx === 1 ? fade * 0.68 : fade * 0.45;
        const reachCols = (ringR + bandWidth * 2) / cellW;
        const reachRows = (ringR + bandWidth * 2) / cellH;
        const minC = Math.max(0, Math.floor(rp.gx - reachCols));
        const maxC = Math.min(cols - 1, Math.ceil(rp.gx + reachCols));
        const minR = Math.max(0, Math.floor(rp.gy - reachRows));
        const maxR = Math.min(rows - 1, Math.ceil(rp.gy + reachRows));

        for (let r = minR; r <= maxR; r += 1) {
          const dy = (r - rp.gy) * cellH;
          const rowOffset = r * cols;
          for (let c = minC; c <= maxC; c += 1) {
            const dx = (c - rp.gx) * cellW;
            const d = Math.hypot(dx, dy);
            const delta = Math.abs(d - ringR);
            if (delta > bandWidth) continue;

            const ang = Math.atan2(dy, dx);
            const crest =
              Math.sin(ang * 5 + rp.seed + age * 2.2) +
              0.55 * Math.cos(ang * 9 - rp.seed * 1.7);
            if (crest < -1.65 + age * 1.95) continue;

            const intensity = ringFade * (1 - delta / bandWidth);
            if (intensity < 0.08) continue;

            const idx = rowOffset + c;
            glyphIdx[idx] = intensity > 0.62 ? G['+'] : intensity > 0.28 ? G[':'] : G['.'];
            colorIdx[idx] =
              ringFade > 0.62 ? C.RIPPLE_2 : ringFade > 0.34 ? C.RIPPLE_1 : C.RIPPLE_0;
          }
        }
      }
    }
  }

  function startleNearbyKoi(x, y) {
    const startleRadius = 240;
    for (let i = 0; i < state.koi.length; i += 1) {
      const k = state.koi[i];
      const dx = k.x - x;
      const dy = k.y - y;
      const dist = Math.hypot(dx, dy);
      if (dist < startleRadius) {
        const strength = 1 - dist / startleRadius;
        // Set smooth turn-away target and kick burst without snapping heading or velocity
        k.startleTargetHeading = dist > 1e-3 ? Math.atan2(dy, dx) : wrapAngle(k.heading + Math.PI * 0.5);
        k.startleTimer = Math.max(k.startleTimer, 0.85 + 0.55 * strength);
        k.startleBurst = Math.min(1.0, k.startleBurst + 0.55 + 0.45 * strength);
        k.phaseMode = 'kick';
        k.phaseTimer = 0;
        k.phaseDuration = 0.8 + 0.35 * strength;
      }
    }
  }

  // --- Layer 9: Surface Flora (Duckweed, Baby/Mature Lily Pads, Buds, Lotuses & Drifting Petals) ---

  function initLilyPads() {
    const { viewW, viewH, cellW, cellH } = grid;
    const scale = clamp(Math.sqrt((viewW * viewH) / (1280 * 720)), 0.76, 1.26);

    // Mature V-notched pads framing all 4 perimeter quadrants (keeping center HUD open)
    const matureAnchors = [
      { nx: 0.12, ny: 0.20, r: 47, notch: 0.62, bud: null },
      { nx: 0.87, ny: 0.20, r: 48, notch: 3.7, bud: null },
      { nx: 0.14, ny: 0.80, r: 46, notch: -0.85, bud: null },
      { nx: 0.84, ny: 0.78, r: 49, notch: 2.75, bud: null },
      { nx: 0.19, ny: 0.29, r: 34, notch: 2.35, bud: null },
      { nx: 0.09, ny: 0.32, r: 29, notch: 5.2, bud: 'rose' },
      { nx: 0.79, ny: 0.15, r: 33, notch: 5.05, bud: null },
      { nx: 0.90, ny: 0.32, r: 31, notch: 1.9, bud: 'cream' },
      { nx: 0.24, ny: 0.85, r: 32, notch: 1.4, bud: null },
      { nx: 0.75, ny: 0.86, r: 33, notch: 4.3, bud: 'rose' },
      { nx: 0.91, ny: 0.70, r: 30, notch: 0.2, bud: null },
    ];

    // Satellite baby lily pads (r ~ 2.2-4.5 cells) clustered near outer pads
    const babyAnchors = [
      { nx: 0.05, ny: 0.25, rCells: 3.2, notch: 1.1, hasNotch: true, bud: null },
      { nx: 0.23, ny: 0.16, rCells: 2.6, notch: 4.0, hasNotch: false, bud: null },
      { nx: 0.74, ny: 0.22, rCells: 3.4, notch: 2.8, hasNotch: true, bud: 'cream' },
      { nx: 0.94, ny: 0.24, rCells: 2.5, notch: 0.5, hasNotch: false, bud: null },
      { nx: 0.07, ny: 0.74, rCells: 3.5, notch: -0.3, hasNotch: true, bud: null },
      { nx: 0.29, ny: 0.90, rCells: 2.7, notch: 2.2, hasNotch: false, bud: null },
      { nx: 0.89, ny: 0.88, rCells: 3.1, notch: 3.5, hasNotch: true, bud: null },
      { nx: 0.70, ny: 0.81, rCells: 2.5, notch: 5.1, hasNotch: false, bud: null },
    ];

    const matureCount = viewW < 680 ? 7 : matureAnchors.length;
    const babyCount = viewW < 680 ? 4 : babyAnchors.length;
    state.pads = [];

    const safeMarginX = Math.min(viewW * 0.18, Math.max(46, cellW * 7.5));
    const safeMarginY = Math.min(viewH * 0.22, Math.max(46, cellH * 4.6));

    for (let i = 0; i < matureCount; i += 1) {
      const a = matureAnchors[i];
      // Keep primary quadrant pads strictly inside viewport bounds so blooms never clip
      const rawX = a.nx * viewW;
      const rawY = a.ny * viewH;
      const bx = i < 4 ? clamp(rawX, safeMarginX, viewW - safeMarginX) : rawX;
      const by = i < 4 ? clamp(rawY, safeMarginY, viewH - safeMarginY) : rawY;
      state.pads.push({
        baseX: bx,
        baseY: by,
        x: bx,
        y: by,
        r: a.r * scale,
        baseNotch: a.notch,
        notchAngle: a.notch,
        hasNotch: true,
        isBaby: false,
        phase: i * 1.45,
        lotus: null,
        lotusPetals: 0,
        bud: a.bud,
      });
    }

    for (let i = 0; i < babyCount; i += 1) {
      const b = babyAnchors[i];
      state.pads.push({
        baseX: b.nx * viewW,
        baseY: b.ny * viewH,
        x: b.nx * viewW,
        y: b.ny * viewH,
        r: b.rCells * cellW * clamp(scale, 0.85, 1.2),
        baseNotch: b.notch,
        notchAngle: b.notch,
        hasNotch: b.hasNotch,
        isBaby: true,
        phase: (i + 12) * 1.37,
        lotus: null,
        lotusPetals: 0,
        bud: b.bud,
      });
    }

    // Deterministically guarantee exactly 4 well-spaced lotus blossoms (one per
    // viewport quadrant) safely inside bounds: 2 vivid rose-pink + 2 warm cream
    const halfW = viewW * 0.5;
    const halfH = viewH * 0.5;
    const inBoundsMature = state.pads
      .filter(
        (p) =>
          !p.isBaby &&
          p.baseX >= safeMarginX - 1 &&
          p.baseX <= viewW - safeMarginX + 1 &&
          p.baseY >= safeMarginY - 1 &&
          p.baseY <= viewH - safeMarginY + 1
      )
      .sort((a, b) => b.r - a.r);

    const quadrants = [
      (p) => p.baseX < halfW && p.baseY < halfH,
      (p) => p.baseX >= halfW && p.baseY < halfH,
      (p) => p.baseX < halfW && p.baseY >= halfH,
      (p) => p.baseX >= halfW && p.baseY >= halfH,
    ];
    const selected = [];

    for (let q = 0; q < quadrants.length; q += 1) {
      const match = inBoundsMature.find((p) => !selected.includes(p) && quadrants[q](p));
      if (match) selected.push(match);
    }

    // Fallback if any extreme aspect ratio left a quadrant empty
    const minSep = Math.min(viewW, viewH) * 0.36;
    for (let i = 0; i < inBoundsMature.length && selected.length < 4; i += 1) {
      const cand = inBoundsMature[i];
      if (selected.includes(cand)) continue;
      let tooClose = false;
      for (let j = 0; j < selected.length; j += 1) {
        if (Math.hypot(cand.baseX - selected[j].baseX, cand.baseY - selected[j].baseY) < minSep) {
          tooClose = true;
          break;
        }
      }
      if (!tooClose) selected.push(cand);
    }

    // Diagonal balance: TL rose, TR cream, BL cream, BR rose (2 vivid rose-pink + 2 warm cream)
    const varieties = ['rose', 'cream', 'cream', 'rose'];
    const petalCounts = [10, 8, 10, 10];
    for (let i = 0; i < selected.length; i += 1) {
      const pad = selected[i];
      pad.lotus = varieties[i % varieties.length];
      pad.lotusPetals = petalCounts[i % petalCounts.length];
      pad.bud = null;
    }
  }

  function initDuckweed() {
    const { viewW, viewH } = grid;
    const scale = clamp(Math.sqrt((viewW * viewH) / (1280 * 720)), 0.75, 1.25);
    const pockets = [
      { nx: 0.14, ny: 0.25 },
      { nx: 0.83, ny: 0.17 },
      { nx: 0.18, ny: 0.84 },
      { nx: 0.81, ny: 0.83 },
      { nx: 0.06, ny: 0.36 },
      { nx: 0.92, ny: 0.65 },
    ];
    const glyphs = [G['.'], G[':'], G['o']];
    const colors = [C.DUCK_0, C.DUCK_1, C.DUCK_2];

    state.duckweed = [];
    const pocketCount = viewW < 680 ? 4 : pockets.length;
    for (let p = 0; p < pocketCount; p += 1) {
      const cx = pockets[p].nx * viewW;
      const cy = pockets[p].ny * viewH;
      const specks = 11 + (p % 5);
      for (let s = 0; s < specks; s += 1) {
        const sid = p * 53 + s * 17;
        const ang = hash2D(sid, 1) * Math.PI * 2;
        const dist = (10 + hash2D(sid, 2) * 34) * scale;
        state.duckweed.push({
          baseX: cx + Math.cos(ang) * dist,
          baseY: cy + Math.sin(ang) * dist,
          phase: hash2D(sid, 3) * Math.PI * 2,
          glyph: glyphs[Math.floor(hash2D(sid, 4) * glyphs.length)],
          color: colors[Math.floor(hash2D(sid, 5) * colors.length)],
        });
      }
    }
  }

  function drawDuckweed() {
    const { cols, rows, cellW, cellH, offsetX, offsetY, glyphIdx, colorIdx } = grid;
    const t = state.time;
    for (let i = 0; i < state.duckweed.length; i += 1) {
      const d = state.duckweed[i];
      const wx = d.baseX + Math.sin(t * 0.42 + d.phase) * 2.2;
      const wy = d.baseY + Math.cos(t * 0.35 + d.phase * 1.4) * 1.8;
      const c = Math.floor((wx - offsetX) / cellW);
      const r = Math.floor((wy - offsetY) / cellH);
      if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
      const idx = r * cols + c;
      glyphIdx[idx] = d.glyph;
      colorIdx[idx] = d.color;
    }
  }

  function initDriftingPetals() {
    const { viewW, viewH } = grid;
    const specs = [
      { nx: 0.24, ny: 0.34, color: C.PETAL_ROSE, vx: 8.5, vy: 3.6 },
      { nx: 0.68, ny: 0.62, color: C.PETAL_CREAM, vx: 7.2, vy: 4.1 },
      { nx: 0.45, ny: 0.22, color: C.PETAL_ROSE, vx: 9.4, vy: 2.9 },
    ];
    state.petals = specs.map((sp, idx) => ({
      x: sp.nx * viewW,
      y: sp.ny * viewH,
      vx: sp.vx,
      vy: sp.vy,
      color: sp.color,
      phase: idx * 2.15,
    }));
  }

  function updateDriftingPetals(dt) {
    const { viewW, viewH } = grid;
    const t = state.time;
    const pad = 16;
    for (let i = 0; i < state.petals.length; i += 1) {
      const pt = state.petals[i];
      pt.x += (pt.vx + Math.sin(t * 0.45 + pt.phase) * 2.4) * dt;
      pt.y += (pt.vy + Math.cos(t * 0.38 + pt.phase * 1.2) * 2.0) * dt;
      if (pt.x > viewW + pad) pt.x = -pad;
      if (pt.x < -pad) pt.x = viewW + pad;
      if (pt.y > viewH + pad) pt.y = -pad;
      if (pt.y < -pad) pt.y = viewH + pad;
    }
  }

  function drawDriftingPetals() {
    const { cols, rows, cellW, cellH, offsetX, offsetY, glyphIdx, colorIdx } = grid;
    const petalChars = [G[','], G['*'], G['.']];
    const t = state.time;
    for (let i = 0; i < state.petals.length; i += 1) {
      const pt = state.petals[i];
      const c = Math.floor((pt.x - offsetX) / cellW);
      const r = Math.floor((pt.y - offsetY) / cellH);
      if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
      const idx = r * cols + c;
      const chSlot = Math.floor((t * 0.55 + pt.phase) % petalChars.length);
      glyphIdx[idx] = petalChars[Math.abs(chSlot)];
      colorIdx[idx] = pt.color;
    }
  }

  // --- Layer 10: Subtle Overhanging Corner Reeds (Topmost Layer) ---

  function initCornerReeds() {
    const { viewW, viewH } = grid;
    const scale = clamp(Math.sqrt((viewW * viewH) / (1280 * 720)), 0.72, 1.25);

    // Opposite corners only: top-left & bottom-right
    state.reeds = [
      // Top-left corner blades arching softly down-right
      {
        x0: 0, y0: 0,
        cx: 42 * scale, cy: 18 * scale,
        x1: 96 * scale, y1: 58 * scale,
        phase: 0.4, sway: 5.5 * scale,
      },
      {
        x0: 14 * scale, y0: 0,
        cx: 36 * scale, cy: 40 * scale,
        x1: 72 * scale, y1: 92 * scale,
        phase: 1.7, sway: 6.2 * scale,
      },
      {
        x0: 0, y0: 22 * scale,
        cx: 26 * scale, cy: 56 * scale,
        x1: 48 * scale, y1: 108 * scale,
        phase: 2.9, sway: 4.8 * scale,
      },
      // Bottom-right corner blades arching softly up-left
      {
        x0: viewW, y0: viewH,
        cx: viewW - 44 * scale, cy: viewH - 22 * scale,
        x1: viewW - 102 * scale, y1: viewH - 64 * scale,
        phase: 1.1, sway: 5.8 * scale,
      },
      {
        x0: viewW - 18 * scale, y0: viewH,
        cx: viewW - 42 * scale, cy: viewH - 44 * scale,
        x1: viewW - 76 * scale, y1: viewH - 98 * scale,
        phase: 2.4, sway: 6.4 * scale,
      },
      {
        x0: viewW, y0: viewH - 24 * scale,
        cx: viewW - 28 * scale, cy: viewH - 58 * scale,
        x1: viewW - 52 * scale, y1: viewH - 112 * scale,
        phase: 3.7, sway: 5.0 * scale,
      },
    ];
  }

  function drawCornerReeds() {
    const { cols, rows, cellW, cellH, offsetX, offsetY, glyphIdx, colorIdx } = grid;
    const t = state.time;

    for (let i = 0; i < state.reeds.length; i += 1) {
      const rd = state.reeds[i];
      const breeze = Math.sin(t * 0.65 + rd.phase) * rd.sway;
      const tipX = rd.x1 + breeze;
      const tipY = rd.y1 - breeze * 0.45;
      const steps = 18;

      let prevX = rd.x0;
      let prevY = rd.y0;
      for (let s = 1; s <= steps; s += 1) {
        const u = s / steps;
        const inv = 1 - u;
        const wx = inv * inv * rd.x0 + 2 * inv * u * rd.cx + u * u * tipX;
        const wy = inv * inv * rd.y0 + 2 * inv * u * rd.cy + u * u * tipY;
        const ddx = wx - prevX;
        const ddy = wy - prevY;
        prevX = wx;
        prevY = wy;

        const c = Math.floor((wx - offsetX) / cellW);
        const r = Math.floor((wy - offsetY) / cellH);
        if (c < 0 || c >= cols || r < 0 || r >= rows) continue;

        const idx = r * cols + c;
        let g;
        if (u > 0.88) {
          g = G[','];
        } else if (Math.abs(ddy) > Math.abs(ddx) * 2.1) {
          g = G['|'];
        } else {
          g = ddx * ddy >= 0 ? G['\\'] : G['/'];
        }
        glyphIdx[idx] = g;
        colorIdx[idx] = u < 0.34 ? C.REED_0 : u < 0.72 ? C.REED_1 : C.REED_2;
      }
    }
  }

  function updateLilyPads() {
    for (let i = 0; i < state.pads.length; i += 1) {
      const p = state.pads[i];
      const amp = p.isBaby ? 2.4 : 3.8;
      p.x = p.baseX + Math.sin(state.time * 0.52 + p.phase) * amp;
      p.y = p.baseY + Math.cos(state.time * 0.41 + p.phase * 1.3) * (amp * 0.78);
      p.notchAngle = p.baseNotch + Math.sin(state.time * 0.29 + p.phase) * 0.08;
    }
  }

  function drawLotusBud(pad) {
    const { cols, rows, cellW, cellH, offsetX, offsetY, glyphIdx, colorIdx } = grid;
    const bx = pad.x - Math.cos(pad.notchAngle) * (pad.r * 0.14);
    const by = pad.y - Math.sin(pad.notchAngle) * (pad.r * 0.14);
    const isRose = pad.bud === 'rose';
    const cTip = isRose ? C.ROSE_2 : C.CREAM_2;
    const cMid = isRose ? C.ROSE_1 : C.CREAM_1;
    const cBase = isRose ? C.ROSE_0 : C.CREAM_0;

    const offsets = [
      { dc: 0, dr: 0, g: G['*'], c: cTip },
      { dc: -1, dr: 0, g: G['o'], c: cMid },
      { dc: 1, dr: 0, g: G['o'], c: cMid },
      { dc: 0, dr: -1, g: G['+'], c: cTip },
      { dc: 0, dr: 1, g: G['+'], c: cBase },
    ];
    const centerC = Math.round((bx - offsetX) / cellW - 0.5);
    const centerR = Math.round((by - offsetY) / cellH - 0.5);

    for (let i = 0; i < offsets.length; i += 1) {
      const o = offsets[i];
      const c = centerC + o.dc;
      const r = centerR + o.dr;
      if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
      const idx = r * cols + c;
      glyphIdx[idx] = o.g;
      colorIdx[idx] = o.c;
    }
  }

  function drawLilyPads() {
    const { cols, rows, cellW, cellH, offsetX, offsetY, glyphIdx, colorIdx } = grid;
    const padChars = [G['.'], G[':'], G['+'], G['*'], G['%'], G['#'], G['@']];

    for (let i = 0; i < state.pads.length; i += 1) {
      const p = state.pads[i];
      const padR = p.r;

      // Solid densely dithered pad blade with crisp V-notch, veins & bright rim
      const minC = Math.max(0, Math.floor((p.x - padR - cellW - offsetX) / cellW));
      const maxC = Math.min(cols - 1, Math.ceil((p.x + padR + cellW - offsetX) / cellW));
      const minR = Math.max(0, Math.floor((p.y - padR - cellH - offsetY) / cellH));
      const maxR = Math.min(rows - 1, Math.ceil((p.y + padR + cellH - offsetY) / cellH));

      for (let r = minR; r <= maxR; r += 1) {
        const wy = offsetY + (r + 0.5) * cellH;
        const dy = wy - p.y;
        const rowOffset = r * cols;
        for (let c = minC; c <= maxC; c += 1) {
          const wx = offsetX + (c + 0.5) * cellW;
          const dx = wx - p.x;
          const d = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          const wobble = Math.sin(ang * 6 + p.phase) * (p.isBaby ? 0.8 : 1.6);
          const edgeR = padR + wobble;
          if (d > edgeR) continue;

          const relAng = Math.abs(wrapAngle(ang - p.notchAngle));
          if (p.hasNotch && relAng < (p.isBaby ? 0.25 : 0.31) && d > edgeR * 0.11) continue;

          const normR = d / edgeR;
          const idx = rowOffset + c;
          const bayer = (BAYER_4X4[(r & 3) * 4 + (c & 3)] + 0.5) / 16;

          const spokePhase = Math.abs(Math.sin((ang - p.notchAngle) * 4.5));
          const isVein = !p.isBaby && spokePhase < 0.085 && normR > 0.14 && normR < 0.9;
          const isNotchEdge = p.hasNotch && relAng < (p.isBaby ? 0.32 : 0.39) && d > edgeR * 0.14;
          const isRim = normR > (p.isBaby ? 0.82 : 0.87);
          const topLeftBias = (-dx - dy) / (edgeR * 1.414);

          if (isNotchEdge) {
            glyphIdx[idx] = G[':'];
            colorIdx[idx] = C.PAD_0;
          } else if (isVein) {
            glyphIdx[idx] = normR > 0.55 ? G[':'] : G['+'];
            colorIdx[idx] = C.PAD_0;
          } else if (isRim) {
            if (topLeftBias > -0.15) {
              glyphIdx[idx] = G['%'];
              colorIdx[idx] = C.PAD_4;
            } else {
              glyphIdx[idx] = G['*'];
              colorIdx[idx] = C.PAD_1;
            }
          } else {
            const shade = clamp(0.48 + topLeftBias * 0.34 + (1 - normR) * 0.16, 0.1, 0.99);
            const dithered = clamp(shade + (bayer - 0.5) * 0.22, 0.05, 0.99);
            const gSlot = Math.min(padChars.length - 1, Math.floor(dithered * padChars.length));
            glyphIdx[idx] = padChars[gSlot];
            colorIdx[idx] =
              dithered < 0.24
                ? C.PAD_0
                : dithered < 0.45
                  ? C.PAD_1
                  : dithered < 0.68
                    ? C.PAD_2
                    : dithered < 0.88
                      ? C.PAD_3
                      : C.PAD_4;
          }
        }
      }
    }
  }

  // Dedicated top-layer floral pass rendered strictly AFTER all pads & duckweed
  function drawLotusBlossomsAndBuds() {
    for (let i = 0; i < state.pads.length; i += 1) {
      const p = state.pads[i];
      if (p.bud && !p.lotus) drawLotusBud(p);
    }
    for (let i = 0; i < state.pads.length; i += 1) {
      const p = state.pads[i];
      if (p.lotus) drawLotusBlossom(p);
    }
  }

  function drawLotusBlossom(pad) {
    const { cols, rows, cellW, cellH, offsetX, offsetY, glyphIdx, colorIdx } = grid;
    const aspect = cellH / cellW;

    // Anchor blossom to host pad's gentle bobbing offset, slightly opposite the V-notch
    const fxPx = pad.x - Math.cos(pad.notchAngle) * (pad.r * 0.16);
    const fyPx = pad.y - Math.sin(pad.notchAngle) * (pad.r * 0.16);
    const centerWX = (fxPx - offsetX) / cellW;
    const centerWY = (fyPx - offsetY) / cellW;

    // Large unmistakable isotropic bloom radius (~5.0-6.5 world units) via gy = wy / ASPECT
    const bloomR = clamp((pad.r / cellW) * 0.82, 5.0, 6.5);
    const totalPetals = pad.lotusPetals || 10;
    const outerCount = Math.ceil(totalPetals * 0.5);
    const innerCount = Math.floor(totalPetals * 0.5);
    const baseRot = pad.phase * 0.35 + pad.notchAngle * 0.25;
    const innerRot = baseRot + Math.PI / outerCount;

    // Precompute petal direction vectors once per blossom (zero per-cell trig or allocations)
    const innerCos = new Array(innerCount);
    const innerSin = new Array(innerCount);
    const innerStep = (Math.PI * 2) / innerCount;
    for (let k = 0; k < innerCount; k += 1) {
      const a = innerRot + k * innerStep;
      innerCos[k] = Math.cos(a);
      innerSin[k] = Math.sin(a);
    }

    const outerCos = new Array(outerCount);
    const outerSin = new Array(outerCount);
    const outerStep = (Math.PI * 2) / outerCount;
    for (let k = 0; k < outerCount; k += 1) {
      const a = baseRot + k * outerStep;
      outerCos[k] = Math.cos(a);
      outerSin[k] = Math.sin(a);
    }

    const innerCenter = bloomR * 0.35;
    const invInnerLen = 1 / (bloomR * 0.40);
    const innerWid = bloomR * 0.33;
    const outerCenter = bloomR * 0.52;
    const invOuterLen = 1 / (bloomR * 0.48);
    const outerWid = bloomR * 0.36;
    const bloomRSq = bloomR * bloomR;
    const invBloomR = 1 / bloomR;

    const minC = Math.max(0, Math.floor(centerWX - bloomR - 1));
    const maxC = Math.min(cols - 1, Math.ceil(centerWX + bloomR + 1));
    const minR = Math.max(0, Math.floor((centerWY - bloomR) / aspect - 1));
    const maxR = Math.min(rows - 1, Math.ceil((centerWY + bloomR) / aspect + 1));

    const isRose = pad.lotus === 'rose';
    const cOuter = isRose ? C.ROSE_0 : C.CREAM_0;
    const cMid = isRose ? C.ROSE_1 : C.CREAM_1;
    const cInner = isRose ? C.ROSE_2 : C.CREAM_2;

    // 1. Solidly fill overlapping inner + outer petal whorls using dense glyphs (@, #, *, +)
    for (let r = minR; r <= maxR; r += 1) {
      const wy = (r + 0.5) * aspect;
      const dy = wy - centerWY;
      const dySq = dy * dy;
      const rowOffset = r * cols;
      for (let c = minC; c <= maxC; c += 1) {
        const wx = c + 0.5;
        const dx = wx - centerWX;
        const dSq = dx * dx + dySq;
        if (dSq > bloomRSq) continue;

        const normD = Math.sqrt(dSq) * invBloomR;
        const idx = rowOffset + c;

        // Inner cupped petal whorl sits over outer petals
        let bestQ = 2.0;
        let bestU = 0;
        for (let k = 0; k < innerCount; k += 1) {
          const ca = innerCos[k];
          const sa = innerSin[k];
          const along = dx * ca + dy * sa;
          if (along < 0) continue;
          const across = -dx * sa + dy * ca;
          const u = (along - innerCenter) * invInnerLen;
          const v = across / (innerWid * (1 - 0.26 * (u > 0 ? u : 0)));
          const q = u * u + v * v;
          if (q < bestQ) {
            bestQ = q;
            bestU = u;
          }
        }

        if (bestQ <= 1.0 || normD < 0.34) {
          const isInnerCoreRing = normD < 0.48 || bestQ < 0.45;
          glyphIdx[idx] = isInnerCoreRing ? G['@'] : bestQ <= 1.0 && bestU > 0.45 ? G['*'] : G['#'];
          colorIdx[idx] = normD < 0.62 ? cInner : cMid;
          continue;
        }

        // Outer radiating petal whorl
        bestQ = 2.0;
        bestU = 0;
        for (let k = 0; k < outerCount; k += 1) {
          const ca = outerCos[k];
          const sa = outerSin[k];
          const along = dx * ca + dy * sa;
          if (along < 0) continue;
          const across = -dx * sa + dy * ca;
          const u = (along - outerCenter) * invOuterLen;
          const v = across / (outerWid * (1 - 0.26 * (u > 0 ? u : 0)));
          const q = u * u + v * v;
          if (q < bestQ) {
            bestQ = q;
            bestU = u;
          }
        }

        if (bestQ <= 1.0) {
          const edgeTone = bestU > 0.42 || bestQ > 0.72;
          glyphIdx[idx] = bestU > 0.68 ? G['+'] : edgeTone ? G['*'] : G['#'];
          colorIdx[idx] = edgeTone ? cOuter : cMid;
        }
      }
    }

    // 2. Crisp 5-cell golden stamen core (@, *) in #ffe066 / #f5c842
    const coreC = Math.round(centerWX - 0.5);
    const coreR = Math.round(centerWY / aspect - 0.5);
    const coreCells = [
      { dc: 0, dr: 0, g: G['@'], c: C.STAMEN },
      { dc: -1, dr: 0, g: G['*'], c: C.STAMEN },
      { dc: 1, dr: 0, g: G['*'], c: C.STAMEN },
      { dc: 0, dr: -1, g: G['*'], c: C.STAMEN_DEEP },
      { dc: 0, dr: 1, g: G['*'], c: C.STAMEN_DEEP },
    ];
    for (let i = 0; i < coreCells.length; i += 1) {
      const cell = coreCells[i];
      const c = coreC + cell.dc;
      const r = coreR + cell.dr;
      if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
      const idx = r * cols + c;
      glyphIdx[idx] = cell.g;
      colorIdx[idx] = cell.c;
    }
  }

  // --- Layer 6: Intro Expanding Droplet Reveal (~2.6s) ---

  function applyIntroDropletReveal() {
    const p = state.introTime / INTRO_DURATION;
    if (p >= 1) return;

    const { cols, rows, cellW, cellH, viewW, viewH, glyphIdx, colorIdx } = grid;
    const cx = viewW * 0.5;
    const cy = viewH * 0.5;
    const maxRevealR = Math.hypot(cx, cy) + 40;
    const revealR = maxRevealR * (1 - Math.pow(1 - p, 1.5));
    const crestHalf = 24;
    const wakeOffset = 28;
    const fade = 1 - p * 0.55;

    for (let r = 0; r < rows; r += 1) {
      const wy = r * cellH + cellH * 0.5;
      const dy = wy - cy;
      const rowOffset = r * cols;
      for (let c = 0; c < cols; c += 1) {
        const wx = c * cellW + cellW * 0.5;
        const dx = wx - cx;
        const dist = Math.hypot(dx, dy);
        const idx = rowOffset + c;

        if (dist > revealR + crestHalf) {
          glyphIdx[idx] = 0;
          colorIdx[idx] = 0;
          continue;
        }

        const crestDist = Math.abs(dist - revealR);
        if (crestDist <= crestHalf) {
          const norm = 1 - crestDist / crestHalf;
          if (norm > 0.72) {
            glyphIdx[idx] = G['@'];
            colorIdx[idx] = fade > 0.45 ? C.DROPLET_PEAK : C.RIPPLE_2;
          } else if (norm > 0.45) {
            glyphIdx[idx] = G['#'];
            colorIdx[idx] = C.RIPPLE_2;
          } else if (norm > 0.22) {
            glyphIdx[idx] = G[':'];
            colorIdx[idx] = C.RIPPLE_1;
          } else {
            glyphIdx[idx] = G['.'];
            colorIdx[idx] = C.RIPPLE_0;
          }
        } else if (revealR > 48 && Math.abs(dist - (revealR - wakeOffset)) <= crestHalf * 0.42) {
          glyphIdx[idx] = (r + c) % 2 === 0 ? G[':'] : G['.'];
          colorIdx[idx] = C.RIPPLE_1;
        }
      }
    }
  }

  // --- Frame Render Pipeline (Offscreen Glyph Atlas + FillText Fallback) ---

  function renderFrame() {
    const {
      cols,
      rows,
      cellW,
      cellH,
      sprW,
      sprH,
      viewW,
      viewH,
      dpr,
      font,
      atlasReady,
      glyphIdx,
      colorIdx,
      stoneGlyph,
      stoneColor,
      bucketHead,
      bucketNext,
    } = grid;

    // 1. Deep-basin radial-dimmed submerged stones (cached buffer)
    glyphIdx.set(stoneGlyph);
    colorIdx.set(stoneColor);

    // 2. Submerged swaying pondweed (edge beds — under koi)
    drawPondweed();

    // 3. Subtle ambient water currents & deep-basin shimmer
    drawWaterCurrents(state.time);

    // 4. Soft lily pad underwater shadows + koi floor shadows
    drawPadShadows();
    drawKoiShadows();

    // 5. Subtle koi kick wakes
    drawWakeParticles();

    // 6. All koi fins & forked tails
    drawAllKoiFins();

    // 7. All solid per-cell rasterized koi bodies (zero bleed-through)
    drawKoiBodies();

    // 8. Concentric click & raindrop ripples
    drawRipples();

    // 9. Surface flora: duckweed, baby/mature pads, then dedicated top lotus pass & drifting petals
    drawDuckweed();
    drawLilyPads();
    drawLotusBlossomsAndBuds();
    drawDriftingPetals();

    // 10. Subtle overhanging corner reed blades
    drawCornerReeds();

    // 11. Intro expanding droplet reveal
    applyIntroDropletReveal();

    if (atlasReady) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = PALETTE[0];
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const offX = grid.offsetXDev;
      const offY = grid.offsetYDev;
      for (let r = 0; r < rows; r += 1) {
        const dy = offY + r * sprH;
        const rowOffset = r * cols;
        for (let c = 0; c < cols; c += 1) {
          const idx = rowOffset + c;
          const g = glyphIdx[idx];
          const colId = colorIdx[idx];
          if (g === 0 || colId === 0) continue;
          ctx.drawImage(
            atlasCanvas,
            g * sprW,
            colId * sprH,
            sprW,
            sprH,
            offX + c * sprW,
            dy,
            sprW,
            sprH
          );
        }
      }
      return;
    }

    // Color-bucketed text fallback
    ctx.setTransform(grid.scaleX, 0, 0, grid.scaleY, 0, 0);
    ctx.fillStyle = PALETTE[0];
    ctx.fillRect(0, 0, viewW, viewH);

    bucketHead.fill(-1);
    const total = cols * rows;
    for (let i = 0; i < total; i += 1) {
      const g = glyphIdx[i];
      const c = colorIdx[i];
      if (g === 0 || c === 0) continue;
      bucketNext[i] = bucketHead[c];
      bucketHead[c] = i;
    }

    ctx.font = font;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    for (let c = 1; c < PALETTE.length; c += 1) {
      let idx = bucketHead[c];
      if (idx === -1) continue;
      ctx.fillStyle = PALETTE[c];
      while (idx !== -1) {
        const row = (idx / cols) | 0;
        const col = idx - row * cols;
        ctx.fillText(
          GLYPHS[glyphIdx[idx]],
          grid.offsetX + (col + 0.5) * cellW,
          grid.offsetY + (row + 0.5) * cellH
        );
        idx = bucketNext[idx];
      }
    }
  }

  // --- Pointer Projection & Canvas Sizing ---

  function pointerToPondPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const cssX = clientX - rect.left;
    const cssY = clientY - rect.top;
    const liveScaleX = rect.width > 0 ? canvas.width / rect.width : grid.scaleX;
    const liveScaleY = rect.height > 0 ? canvas.height / rect.height : grid.scaleY;

    const gx = grid.atlasReady
      ? (cssX * liveScaleX - grid.offsetXDev) / grid.sprW - 0.5
      : (cssX - grid.offsetX) / grid.cellW - 0.5;
    const gy = grid.atlasReady
      ? (cssY * liveScaleY - grid.offsetYDev) / grid.sprH - 0.5
      : (cssY - grid.offsetY) / grid.cellH - 0.5;

    return {
      gx,
      gy,
      x: grid.offsetX + (gx + 0.5) * grid.cellW,
      y: grid.offsetY + (gy + 0.5) * grid.cellH,
    };
  }

  function rebuildGrid(isInitial) {
    const rect = typeof canvas.getBoundingClientRect === 'function' ? canvas.getBoundingClientRect() : null;
    const viewW = Math.max(320, Math.round((rect && rect.width) || window.innerWidth || 1280));
    const viewH = Math.max(240, Math.round((rect && rect.height) || window.innerHeight || 720));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);

    const prevW = grid.viewW;
    const prevH = grid.viewH;
    const scaleX = canvas.width / viewW;
    const scaleY = canvas.height / viewH;

    grid.viewW = viewW;
    grid.viewH = viewH;
    grid.dpr = dpr;
    grid.scaleX = scaleX;
    grid.scaleY = scaleY;
    grid.font = `${FONT_SIZE}px ${FONT_FAMILY}`;

    buildGlyphAtlas();

    if (grid.atlasReady) {
      grid.cellW = grid.sprW / scaleX;
      grid.cellH = grid.sprH / scaleY;
      grid.cols = Math.ceil(canvas.width / grid.sprW);
      grid.rows = Math.ceil(canvas.height / grid.sprH);
    } else {
      grid.cellW = CELL_W;
      grid.cellH = CELL_H;
      grid.cols = Math.ceil(viewW / CELL_W);
      grid.rows = Math.ceil(viewH / CELL_H);
    }

    grid.offsetXDev = 0;
    grid.offsetYDev = 0;
    grid.offsetX = 0;
    grid.offsetY = 0;
    grid.aspect = grid.cellH / grid.cellW;

    const total = grid.cols * grid.rows;
    grid.glyphIdx = new Uint8Array(total);
    grid.colorIdx = new Uint8Array(total);
    grid.stoneGlyph = new Uint8Array(total);
    grid.stoneColor = new Uint8Array(total);
    grid.bucketNext = new Int32Array(total);

    buildStoneFloor();
    initPondweed();
    initLilyPads();
    initDuckweed();
    initCornerReeds();
    if (isInitial || state.petals.length === 0) {
      initDriftingPetals();
    }

    if (isInitial || state.koi.length === 0) {
      initKoiFlock();
    } else if (prevW > 0 && prevH > 0) {
      const sx = viewW / prevW;
      const sy = viewH / prevH;
      for (let i = 0; i < state.koi.length; i += 1) {
        const k = state.koi[i];
        k.x = clamp(k.x * sx, 24, Math.max(30, viewW - 24));
        k.y = clamp(k.y * sy, 24, Math.max(30, viewH - 24));
        resetKoiSpine(k);
      }
      for (let i = 0; i < state.petals.length; i += 1) {
        state.petals[i].x = clamp(state.petals[i].x * sx, 0, viewW);
        state.petals[i].y = clamp(state.petals[i].y * sy, 0, viewH);
      }
      state.wakes.length = 0;
    }
  }

  function handleResize() {
    window.clearTimeout(state.resizeTimer);
    state.resizeTimer = window.setTimeout(() => {
      rebuildGrid(false);
      renderFrame();
    }, 120);
  }

  // --- 20 FPS Animation Loop & Visibility Pause ---

  function stepSimulation(dt) {
    state.time += dt;
    state.introTime = Math.min(INTRO_DURATION, state.introTime + dt);
    updateKoi(dt);
    updateWakeParticles(dt);
    updateRipples(dt);
    updateLilyPads();
    updateDriftingPetals(dt);
  }

  function tick(ts) {
    if (state.paused) return;
    state.rafId = window.requestAnimationFrame(tick);

    if (!state.lastRafTs) {
      state.lastRafTs = ts;
      state.lastDrawTs = ts;
      stepSimulation(FRAME_MS / 1000);
      renderFrame();
      return;
    }

    const elapsed = ts - state.lastDrawTs;
    if (elapsed < FRAME_MS - 1.5) return;

    const dt = clamp(elapsed / 1000, 0.01, 0.12);
    state.lastDrawTs = ts;
    state.lastRafTs = ts;

    const instantFps = 1000 / Math.max(1, elapsed);
    state.fpsAvg = lerp(state.fpsAvg, instantFps, 0.2);
    if (fpsEl) {
      fpsEl.textContent = `${Math.round(state.fpsAvg)} fps`;
    }

    stepSimulation(dt);
    renderFrame();
  }

  function startLoop() {
    if (state.paused || state.rafId) return;
    state.lastRafTs = 0;
    state.lastDrawTs = 0;
    state.rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (state.rafId) {
      window.cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      state.paused = true;
      stopLoop();
    } else {
      state.paused = false;
      startLoop();
    }
  }

  // --- HUD: Clock, Search, Voice, Shortcuts & Toggle ---

  let use12hClock = false;
  try {
    use12hClock = window.localStorage.getItem(STORAGE_KEYS.clock12h) === '1';
  } catch {
    use12hClock = false;
  }

  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    let hours = now.getHours();
    const mins = String(now.getMinutes()).padStart(2, '0');
    if (use12hClock) {
      hours = hours % 12 || 12;
    }
    clockEl.textContent = `${String(hours).padStart(2, '0')}:${mins}`;
  }

  function toggleClockFormat() {
    use12hClock = !use12hClock;
    try {
      window.localStorage.setItem(STORAGE_KEYS.clock12h, use12hClock ? '1' : '0');
    } catch {
      // Ignore storage quota errors
    }
    updateClock();
  }

  function resolveSearchDestination(raw) {
    const query = raw.trim();
    if (!query) return null;

    if (/^https?:\/\//i.test(query)) {
      return query;
    }
    if (!/\s/.test(query)) {
      if (
        /^localhost(:\d+)?(\/.*)?$/i.test(query) ||
        /^(\d{1,3}\.){3}\d{1,3}(:\d+)?(\/.*)?$/.test(query) ||
        /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/.*)?$/i.test(query)
      ) {
        return `https://${query}`;
      }
    }
    return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  }

  function navigateTo(url) {
    if (!url) return;
    window.location.assign(url);
  }

  function isLegacyRedditShortcut(item) {
    return (
      item.name.trim().toLowerCase() === 'reddit' ||
      /^https?:\/\/(www\.)?reddit\.com\/?$/i.test(item.url.trim())
    );
  }

  function loadShortcuts() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.shortcuts);
      if (!raw) return DEFAULT_SHORTCUTS.map((item) => ({ name: item.name, url: item.url }));
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return DEFAULT_SHORTCUTS.map((item) => ({ name: item.name, url: item.url }));
      }
      const list = parsed
        .filter(
          (item) =>
            item &&
            typeof item.name === 'string' &&
            typeof item.url === 'string' &&
            /^https?:\/\//i.test(item.url)
        )
        .slice(0, MAX_SHORTCUTS)
        .map((item) => ({ name: item.name, url: item.url }));

      const migrated = window.localStorage.getItem(STORAGE_KEYS.shortcutsMigrated) === '1';
      if (!migrated) {
        let hasGemini = list.some((item) => /gemini\.google\.com/i.test(item.url));
        let changed = false;
        for (let i = 0; i < list.length; i += 1) {
          if (isLegacyRedditShortcut(list[i])) {
            if (!hasGemini) {
              list[i] = { name: 'gemini', url: 'https://gemini.google.com' };
              hasGemini = true;
              changed = true;
            }
          }
        }
        if (changed) {
          window.localStorage.setItem(STORAGE_KEYS.shortcuts, JSON.stringify(list));
        }
        window.localStorage.setItem(STORAGE_KEYS.shortcutsMigrated, '1');
      }

      return list;
    } catch {
      return DEFAULT_SHORTCUTS.map((item) => ({ name: item.name, url: item.url }));
    }
  }

  let shortcuts = loadShortcuts();

  function saveShortcuts() {
    try {
      window.localStorage.setItem(STORAGE_KEYS.shortcuts, JSON.stringify(shortcuts));
    } catch {
      // Ignore storage errors
    }
  }

  function normalizeShortcutUrl(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return null;
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(withScheme);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
      return parsed.href;
    } catch {
      return null;
    }
  }

  function renderShortcuts() {
    if (!shortcutListEl) return;
    shortcutListEl.textContent = '';

    for (let i = 0; i < shortcuts.length; i += 1) {
      const sc = shortcuts[i];
      const item = document.createElement('div');
      item.className = 'shortcut-item';

      const link = document.createElement('a');
      link.className = 'shortcut-link';
      link.href = sc.url;
      link.textContent = sc.name;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'shortcut-remove';
      removeBtn.setAttribute('aria-label', `Remove ${sc.name}`);
      removeBtn.textContent = '\u00d7';
      removeBtn.addEventListener('click', () => {
        shortcuts.splice(i, 1);
        saveShortcuts();
        renderShortcuts();
      });

      item.appendChild(link);
      item.appendChild(removeBtn);
      shortcutListEl.appendChild(item);
    }

    if (shortcutAddBtnEl) {
      shortcutAddBtnEl.hidden = shortcuts.length >= MAX_SHORTCUTS;
    }
  }

  function setShortcutModalOpen(open) {
    if (!shortcutModalEl || !shortcutAddBtnEl) return;
    shortcutModalEl.hidden = !open;
    shortcutAddBtnEl.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      shortcutNameEl.value = '';
      shortcutUrlEl.value = '';
      shortcutNameEl.focus();
    }
  }

  function isHudHidden() {
    return hudCenterEl ? hudCenterEl.classList.contains('is-hidden') : false;
  }

  function setHudHidden(hidden) {
    if (!hudCenterEl) return;
    hudCenterEl.classList.toggle('is-hidden', hidden);
    if (statusBarEl) {
      statusBarEl.classList.toggle('is-hud-hidden', hidden);
    }
    if (hudToggleEl) {
      hudToggleEl.setAttribute('aria-pressed', hidden ? 'true' : 'false');
    }
    if (hidden) {
      setShortcutModalOpen(false);
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.hudHidden, hidden ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }

  // Web Speech API voice search
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isListening = false;

  function setListeningState(listening) {
    isListening = listening;
    if (voiceBtnEl) {
      voiceBtnEl.classList.toggle('is-listening', listening);
      voiceBtnEl.setAttribute('aria-pressed', listening ? 'true' : 'false');
    }
    if (searchFormEl) {
      searchFormEl.classList.toggle('is-listening', listening);
    }
  }

  function stopVoiceSearch() {
    if (recognition && isListening) {
      try {
        recognition.abort();
      } catch {
        // Ignore abort errors
      }
    }
    setListeningState(false);
  }

  function initVoiceSearch() {
    if (!voiceBtnEl) return;
    if (!SpeechRec) {
      voiceBtnEl.hidden = true;
      return;
    }

    voiceBtnEl.addEventListener('click', () => {
      if (isListening) {
        stopVoiceSearch();
        return;
      }
      try {
        recognition = new SpeechRec();
        recognition.lang = navigator.language || 'en-US';
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setListeningState(true);
        };

        recognition.onresult = (event) => {
          let transcript = '';
          let isFinal = false;
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            transcript += event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              isFinal = true;
            }
          }
          if (searchInputEl && transcript) {
            searchInputEl.value = transcript.trim();
          }
          if (isFinal && transcript.trim()) {
            const dest = resolveSearchDestination(transcript);
            setListeningState(false);
            navigateTo(dest);
          }
        };

        recognition.onerror = () => {
          setListeningState(false);
        };

        recognition.onend = () => {
          setListeningState(false);
        };

        recognition.start();
      } catch {
        setListeningState(false);
      }
    });
  }

  function isEditableElement(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable === true;
  }

  function bindEvents() {
    canvas.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      const pt = pointerToPondPoint(ev.clientX, ev.clientY);
      spawnRipple(pt.x, pt.y, 125, 2.3, true, pt.gx, pt.gy);
      startleNearbyKoi(pt.x, pt.y);
    });

    if (clockEl) {
      clockEl.addEventListener('click', toggleClockFormat);
      clockEl.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          toggleClockFormat();
        }
      });
    }

    if (searchFormEl) {
      searchFormEl.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const dest = resolveSearchDestination(searchInputEl ? searchInputEl.value : '');
        navigateTo(dest);
      });
    }

    if (shortcutAddBtnEl) {
      shortcutAddBtnEl.addEventListener('click', () => {
        setShortcutModalOpen(shortcutModalEl.hidden);
      });
    }

    if (shortcutCancelEl) {
      shortcutCancelEl.addEventListener('click', () => {
        setShortcutModalOpen(false);
      });
    }

    if (shortcutModalEl) {
      shortcutModalEl.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const normalizedUrl = normalizeShortcutUrl(shortcutUrlEl.value);
        if (!normalizedUrl) {
          shortcutUrlEl.focus();
          return;
        }
        let label = shortcutNameEl.value.trim();
        if (!label) {
          try {
            label = new URL(normalizedUrl).hostname.replace(/^www\./, '').slice(0, 16);
          } catch {
            label = 'link';
          }
        }
        if (shortcuts.length < MAX_SHORTCUTS) {
          shortcuts.push({ name: label.slice(0, 16), url: normalizedUrl });
          saveShortcuts();
          renderShortcuts();
        }
        setShortcutModalOpen(false);
      });
    }

    if (hudToggleEl) {
      hudToggleEl.addEventListener('click', () => {
        setHudHidden(!isHudHidden());
      });
    }

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        if (isListening) {
          stopVoiceSearch();
          return;
        }
        if (shortcutModalEl && !shortcutModalEl.hidden) {
          setShortcutModalOpen(false);
          return;
        }
        if (document.activeElement === searchInputEl) {
          searchInputEl.value = '';
          searchInputEl.blur();
        }
        return;
      }

      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (isEditableElement(ev.target)) return;

      if (ev.key === 'h' || ev.key === 'H') {
        ev.preventDefault();
        setHudHidden(!isHudHidden());
      } else if (ev.key === '/' && searchInputEl) {
        ev.preventDefault();
        if (isHudHidden()) {
          setHudHidden(false);
        }
        searchInputEl.focus();
      }
    });

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  function init() {
    rebuildGrid(true);
    updateClock();
    window.setInterval(updateClock, 1000);
    renderShortcuts();
    initVoiceSearch();
    bindEvents();

    try {
      if (window.localStorage.getItem(STORAGE_KEYS.hudHidden) === '1') {
        setHudHidden(true);
      }
    } catch {
      // Ignore storage errors
    }

    renderFrame();
    if (!document.hidden) {
      startLoop();
    }
  }

  init();
})();
