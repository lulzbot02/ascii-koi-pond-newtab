(() => {
  'use strict';

  const TARGET_FPS = 20;
  const FRAME_MS = 1000 / TARGET_FPS;
  const INTRO_DURATION = 2.6;
  const SPINE_COUNT = 32;
  const MAX_SHORTCUTS = 10;
  const STORAGE_KEYS = {
    shortcuts: 'koipond_shortcuts',
    clock12h: 'koipond_clock_12h',
    hudHidden: 'koipond_hud_hidden',
  };

  const DEFAULT_SHORTCUTS = [
    { name: 'github', url: 'https://github.com' },
    { name: 'youtube', url: 'https://www.youtube.com' },
    { name: 'gmail', url: 'https://mail.google.com' },
    { name: 'reddit', url: 'https://www.reddit.com' },
  ];

  // Muted terminal palette (no harsh neon)
  const PALETTE = [
    '#070a09', // 0: pond background
    '#040605', // 1: deep drop shadow
    '#0a0f0e', // 2: soft rim shadow
    '#161e21', // 3: slate stone dark
    '#233036', // 4: slate stone mid
    '#34464e', // 5: slate stone light
    '#465a63', // 6: slate stone highlight
    '#1b261d', // 7: moss stone dark
    '#2b3b2c', // 8: moss stone mid
    '#3d523c', // 9: moss stone highlight
    '#0f1817', // 10: water current faint
    '#172524', // 11: water current soft
    '#213533', // 12: water current mid
    '#35504d', // 13: water glint soft
    '#4b6966', // 14: water glint peak
    '#914531', // 15: coral koi shade
    '#bd5e43', // 16: coral koi mid
    '#d87456', // 17: coral koi highlight
    '#7d3429', // 18: vermilion shade
    '#a84738', // 19: vermilion mid
    '#c95b49', // 20: vermilion highlight
    '#8f897a', // 21: ivory koi shade
    '#bfb8a6', // 22: ivory koi mid
    '#dfd9c8', // 23: ivory koi highlight
    '#826b36', // 24: yamabuki gold shade
    '#b0924c', // 25: yamabuki gold mid
    '#cfb065', // 26: yamabuki gold highlight
    '#23292b', // 27: sumi charcoal dark
    '#353e42', // 28: sumi charcoal mid
    '#9e998b', // 29: translucent ivory fin
    '#9c844a', // 30: translucent gold fin
    '#141819', // 31: koi eye
    '#243836', // 32: ripple faint
    '#3b5956', // 33: ripple mid
    '#5c807c', // 34: ripple crest
    '#8aa8a3', // 35: intro droplet peak
    '#203022', // 36: lily pad deep
    '#243626', // 37: lily pad base
    '#334a34', // 38: lily pad mid
    '#456144', // 39: lily pad vein
    '#587555', // 40: lily pad rim highlight
    '#9e626e', // 41: lotus rose outer
    '#bf7d8a', // 42: lotus rose mid
    '#d69ba6', // 43: lotus rose inner
    '#afa796', // 44: lotus cream outer
    '#d4ccb8', // 45: lotus cream mid
    '#ebe4d3', // 46: lotus cream inner
    '#cfa95c', // 47: lotus stamen gold
  ];

  const C = {
    BG: 0,
    SHADOW_DEEP: 1,
    SHADOW_SOFT: 2,
    SLATE_0: 3,
    SLATE_1: 4,
    SLATE_2: 5,
    SLATE_3: 6,
    MOSS_0: 7,
    MOSS_1: 8,
    MOSS_2: 9,
    WATER_0: 10,
    WATER_1: 11,
    WATER_2: 12,
    GLINT_0: 13,
    GLINT_1: 14,
    CORAL_0: 15,
    CORAL_1: 16,
    CORAL_2: 17,
    VERM_0: 18,
    VERM_1: 19,
    VERM_2: 20,
    IVORY_0: 21,
    IVORY_1: 22,
    IVORY_2: 23,
    GOLD_0: 24,
    GOLD_1: 25,
    GOLD_2: 26,
    SUMI_0: 27,
    SUMI_1: 28,
    FIN_IVORY: 29,
    FIN_GOLD: 30,
    EYE: 31,
    RIPPLE_0: 32,
    RIPPLE_1: 33,
    RIPPLE_2: 34,
    DROPLET_PEAK: 35,
    PAD_0: 36,
    PAD_1: 37,
    PAD_2: 38,
    PAD_3: 39,
    PAD_4: 40,
    ROSE_0: 41,
    ROSE_1: 42,
    ROSE_2: 43,
    CREAM_0: 44,
    CREAM_1: 45,
    CREAM_2: 46,
    STAMEN: 47,
  };

  // Single-character glyph table; index 0 is empty water
  const GLYPHS = ' .,:-~;=+oO*@c/\\|()v^';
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
  const FONT_SIZE = 14;

  const canvas = document.getElementById('pond-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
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
    cellW: 8,
    cellH: 15,
    cols: 160,
    rows: 48,
    font: `${FONT_SIZE}px ${FONT_FAMILY}`,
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
    rainTimer: 1.4,
    fpsAvg: TARGET_FPS,
    lastRafTs: 0,
    lastDrawTs: 0,
    rafId: 0,
    paused: false,
    resizeTimer: 0,
    koi: [],
    ripples: [],
    pads: [],
  };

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

  function setCell(col, row, gIdx, cIdx) {
    if (col < 0 || col >= grid.cols || row < 0 || row >= grid.rows) return;
    const idx = row * grid.cols + col;
    grid.glyphIdx[idx] = gIdx;
    grid.colorIdx[idx] = cIdx;
  }

  function directionalChar(dx, dy) {
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (absY > absX * 2.1) return '|';
    if (absX > absY * 2.1) return '-';
    return dx * dy >= 0 ? '\\' : '/';
  }

  // --- Layer 1: Submerged River Stones (cached per resize) ---

  function buildStoneFloor() {
    const { cols, rows, cellW, cellH, viewW, viewH, stoneGlyph, stoneColor } = grid;
    stoneGlyph.fill(0);
    stoneColor.fill(0);

    const areaScale = Math.sqrt((viewW * viewH) / (1280 * 720));
    const clusterCount = clamp(Math.round(8 * areaScale), 6, 12);
    const stones = [];

    for (let c = 0; c < clusterCount; c += 1) {
      const seedBase = c * 31 + cols * 7 + rows * 13;
      const cx = (0.09 + 0.82 * hash2D(seedBase, 1)) * viewW;
      const cy = (0.1 + 0.8 * hash2D(seedBase, 2)) * viewH;
      const count = 2 + Math.floor(hash2D(seedBase, 3) * 4);

      for (let s = 0; s < count; s += 1) {
        const sid = seedBase + s * 17;
        const offsetAng = hash2D(sid, 4) * Math.PI * 2;
        const offsetDist = (16 + hash2D(sid, 5) * 52) * clamp(areaScale, 0.8, 1.25);
        const rx = (22 + hash2D(sid, 6) * 38) * clamp(areaScale, 0.8, 1.2);
        const ry = rx * (0.56 + hash2D(sid, 7) * 0.34);
        const rot = hash2D(sid, 8) * Math.PI;
        const moss = hash2D(sid, 9) > 0.52;
        stones.push({
          x: cx + Math.cos(offsetAng) * offsetDist,
          y: cy + Math.sin(offsetAng) * offsetDist,
          rx,
          ry,
          cos: Math.cos(rot),
          sin: Math.sin(rot),
          moss,
        });
      }
    }

    const stoneChars = [G['.'], G[','], G[':'], G[';'], G['-'], G['='], G['+'], G['o']];
    const lightX = -0.55;
    const lightY = -0.55;
    const lightZ = 0.63;

    for (let s = 0; s < stones.length; s += 1) {
      const st = stones[s];
      const maxR = Math.max(st.rx, st.ry) + cellW;
      const minCol = Math.max(0, Math.floor((st.x - maxR) / cellW));
      const maxCol = Math.min(cols - 1, Math.ceil((st.x + maxR) / cellW));
      const minRow = Math.max(0, Math.floor((st.y - maxR) / cellH));
      const maxRow = Math.min(rows - 1, Math.ceil((st.y + maxR) / cellH));

      for (let r = minRow; r <= maxRow; r += 1) {
        const wy = r * cellH + cellH * 0.5;
        for (let c = minCol; c <= maxCol; c += 1) {
          const wx = c * cellW + cellW * 0.5;
          const dx = wx - st.x;
          const dy = wy - st.y;
          const lx = dx * st.cos + dy * st.sin;
          const ly = -dx * st.sin + dy * st.cos;
          const nx = lx / st.rx;
          const ny = ly / st.ry;
          const rr = nx * nx + ny * ny;
          if (rr > 1.0) continue;

          const nz = Math.sqrt(Math.max(0, 1.0 - rr));
          // Rotate normal back into world space for consistent top-left light
          const wnx = nx * st.cos - ny * st.sin;
          const wny = nx * st.sin + ny * st.cos;
          const diffuse = Math.max(0, wnx * lightX + wny * lightY + nz * lightZ);
          const rimFade = clamp((1.0 - Math.sqrt(rr)) * 2.2, 0.08, 1.0);
          const lum = clamp(diffuse * 0.85 * rimFade + 0.08, 0, 0.99);

          const bayer = (BAYER_4X4[(r & 3) * 4 + (c & 3)] + 0.5) / 16;
          if (lum + (bayer - 0.5) * 0.18 < 0.12) continue;

          const idx = r * cols + c;
          const dithered = clamp(lum + (bayer - 0.5) * 0.24, 0, 0.99);
          const chIndex = Math.min(stoneChars.length - 1, Math.floor(dithered * stoneChars.length));
          stoneGlyph[idx] = stoneChars[chIndex];

          if (st.moss) {
            stoneColor[idx] = dithered < 0.36 ? C.MOSS_0 : dithered < 0.68 ? C.MOSS_1 : C.MOSS_2;
          } else {
            stoneColor[idx] =
              dithered < 0.28
                ? C.SLATE_0
                : dithered < 0.54
                  ? C.SLATE_1
                  : dithered < 0.8
                    ? C.SLATE_2
                    : C.SLATE_3;
          }
        }
      }
    }
  }

  // --- Layer 2: Ambient Water Currents ---

  function drawWaterCurrents(t) {
    const { cols, rows, cellW, cellH, glyphIdx, colorIdx } = grid;

    for (let r = 0; r < rows; r += 1) {
      const wy = r * cellH + cellH * 0.5;
      const rowOffset = r * cols;
      for (let c = 0; c < cols; c += 1) {
        const idx = rowOffset + c;
        if (colorIdx[idx] !== 0) continue;

        const wx = c * cellW + cellW * 0.5;
        const w1 = Math.sin(wx * 0.011 + wy * 0.008 - t * 0.65);
        const w2 = Math.sin(-wx * 0.009 + wy * 0.013 + t * 0.48 + 1.7);
        const wave = (w1 + w2) * 0.5;

        if (wave > 0.46) {
          const cellSeed = hash2D(c + ((t * 1.3) | 0) * 0, r);
          const drift = Math.sin(c * 0.38 - t * 1.15 + r * 0.7);
          if (wave > 0.78 && cellSeed > 0.78 && drift > 0.35) {
            glyphIdx[idx] = G['~'];
            colorIdx[idx] = C.WATER_2;
          } else if (wave > 0.64 && cellSeed > 0.68 && drift > 0.1) {
            glyphIdx[idx] = G[':'];
            colorIdx[idx] = C.WATER_1;
          } else if (cellSeed > 0.76) {
            glyphIdx[idx] = G['.'];
            colorIdx[idx] = C.WATER_0;
          }
        }

        // Subtle sparse surface shimmer glints
        const shimmer = Math.sin(wx * 0.032 - wy * 0.025 + t * 1.85) * Math.cos(wx * 0.017 + wy * 0.029 - t * 1.3);
        if (shimmer > 0.87 && hash2D(c * 3, r * 5) > 0.72) {
          glyphIdx[idx] = shimmer > 0.94 ? G[':'] : G['.'];
          colorIdx[idx] = shimmer > 0.94 ? C.GLINT_1 : C.GLINT_0;
        }
      }
    }
  }

  // --- Layer 3: Articulated Koi Flock (4-7 fish) ---

  const VARIETIES = ['kohaku', 'sanke', 'vermilion', 'yamabuki', 'showa'];

  function createKoi(index, total) {
    const { viewW, viewH } = grid;
    const variety = VARIETIES[index % VARIETIES.length];
    const angle = (index / total) * Math.PI * 2 + 0.45;
    const radiusX = viewW * 0.28;
    const radiusY = viewH * 0.25;
    const x = clamp(viewW * 0.5 + Math.cos(angle) * radiusX, 110, Math.max(120, viewW - 110));
    const y = clamp(viewH * 0.5 + Math.sin(angle) * radiusY, 90, Math.max(100, viewH - 90));
    const heading = wrapAngle(angle + Math.PI * 0.58 + (hash2D(index, 11) - 0.5) * 0.5);

    const scale = 0.88 + hash2D(index, 12) * 0.28;
    const bodyLen = 156 * scale;
    const segLen = bodyLen / (SPINE_COUNT - 1);
    const maxHalfWidth = 20 * scale;
    const baseSpeed = 46 + hash2D(index, 13) * 14;

    const history = [];
    const stepBack = 3.2;
    const histCount = Math.ceil((bodyLen * 1.25) / stepBack) + 6;
    for (let i = 0; i < histCount; i += 1) {
      history.push({
        x: x - Math.cos(heading) * i * stepBack,
        y: y - Math.sin(heading) * i * stepBack,
      });
    }

    const spine = new Array(SPINE_COUNT);
    for (let i = 0; i < SPINE_COUNT; i += 1) {
      spine[i] = { x: 0, y: 0, tx: 1, ty: 0 };
    }

    return {
      id: index,
      variety,
      x,
      y,
      heading,
      speed: baseSpeed,
      baseSpeed,
      swimPhase: hash2D(index, 14) * Math.PI * 2,
      wanderSeed: hash2D(index, 15) * 100,
      startleBoost: 0,
      scale,
      bodyLen,
      segLen,
      maxHalfWidth,
      history,
      spine,
    };
  }

  function initKoiFlock() {
    const areaFactor = Math.sqrt((grid.viewW * grid.viewH) / (1280 * 720));
    const count = clamp(Math.round(5.5 * areaFactor), 4, 7);
    state.koi = [];
    for (let i = 0; i < count; i += 1) {
      state.koi.push(createKoi(i, count));
    }
  }

  function updateKoi(dt) {
    const { viewW, viewH } = grid;
    const koiList = state.koi;
    const marginX = clamp(viewW * 0.11, 75, 135);
    const marginY = clamp(viewH * 0.12, 65, 120);

    for (let i = 0; i < koiList.length; i += 1) {
      const k = koiList[i];
      k.startleBoost = Math.max(0, k.startleBoost - dt * 0.85);
      const speedTarget = k.baseSpeed * (1 + k.startleBoost * 1.35);
      k.speed = lerp(k.speed, speedTarget, Math.min(1, dt * 4));

      // Autonomous smooth wandering
      const wander =
        Math.sin(state.time * 0.42 + k.wanderSeed) * 0.42 +
        Math.sin(state.time * 0.17 + k.wanderSeed * 2.1) * 0.28;
      let turnRate = wander;

      // Soft boundary curving inward
      let steerX = 0;
      let steerY = 0;
      if (k.x < marginX) steerX += (marginX - k.x) / marginX;
      else if (k.x > viewW - marginX) steerX -= (k.x - (viewW - marginX)) / marginX;
      if (k.y < marginY) steerY += (marginY - k.y) / marginY;
      else if (k.y > viewH - marginY) steerY -= (k.y - (viewH - marginY)) / marginY;

      if (steerX !== 0 || steerY !== 0) {
        const edgeAngle = Math.atan2(steerY, steerX);
        const edgeDiff = wrapAngle(edgeAngle - k.heading);
        turnRate += edgeDiff * 1.85;
      }

      // Boids separation + gentle alignment
      let sepX = 0;
      let sepY = 0;
      let alignX = 0;
      let alignY = 0;
      let alignCount = 0;
      const sepRadius = 140;
      const alignRadius = 230;

      for (let j = 0; j < koiList.length; j += 1) {
        if (i === j) continue;
        const other = koiList[j];
        const dx = k.x - other.x;
        const dy = k.y - other.y;
        const dist = Math.hypot(dx, dy) || 0.001;

        if (dist < sepRadius) {
          const weight = (sepRadius - dist) / sepRadius;
          sepX += (dx / dist) * weight * weight;
          sepY += (dy / dist) * weight * weight;
        }
        if (dist > 60 && dist < alignRadius) {
          alignX += Math.cos(other.heading);
          alignY += Math.sin(other.heading);
          alignCount += 1;
        }
      }

      if (sepX !== 0 || sepY !== 0) {
        const sepAngle = Math.atan2(sepY, sepX);
        const sepDiff = wrapAngle(sepAngle - k.heading);
        turnRate += sepDiff * 2.35;
      }

      if (alignCount > 0) {
        const alignAngle = Math.atan2(alignY / alignCount, alignX / alignCount);
        const alignDiff = wrapAngle(alignAngle - k.heading);
        turnRate += alignDiff * 0.34;
      }

      k.heading = wrapAngle(k.heading + clamp(turnRate, -2.2, 2.2) * dt);
      k.x += Math.cos(k.heading) * k.speed * dt;
      k.y += Math.sin(k.heading) * k.speed * dt;

      // Hard safety clamp
      k.x = clamp(k.x, 18, Math.max(24, viewW - 18));
      k.y = clamp(k.y, 18, Math.max(24, viewH - 18));

      // Advance swim cadence proportionally to speed
      k.swimPhase += (2.5 + (k.speed / 45) * 2.4) * dt;

      // Record position history when moved enough
      const headHist = k.history[0];
      if (Math.hypot(k.x - headHist.x, k.y - headHist.y) >= 2.5) {
        k.history.unshift({ x: k.x, y: k.y });
        const maxHist = Math.ceil((k.bodyLen * 1.4) / 2.5) + 12;
        if (k.history.length > maxHist) {
          k.history.length = maxHist;
        }
      } else {
        headHist.x = k.x;
        headHist.y = k.y;
      }

      computeKoiSpine(k);
    }
  }

  function computeKoiSpine(k) {
    const hist = k.history;
    const spine = k.spine;
    const segLen = k.segLen;

    spine[0].x = k.x;
    spine[0].y = k.y;

    let hIdx = 0;
    let prevX = k.x;
    let prevY = k.y;
    let distCarried = 0;

    for (let i = 1; i < SPINE_COUNT; i += 1) {
      let needed = segLen;
      while (hIdx + 1 < hist.length) {
        const nextPt = hist[hIdx + 1];
        const segDx = nextPt.x - prevX;
        const segDy = nextPt.y - prevY;
        const d = Math.hypot(segDx, segDy);
        if (d >= needed - distCarried && d > 1e-6) {
          const frac = (needed - distCarried) / d;
          prevX += segDx * frac;
          prevY += segDy * frac;
          distCarried = 0;
          break;
        }
        distCarried += d;
        hIdx += 1;
        prevX = nextPt.x;
        prevY = nextPt.y;
      }
      spine[i].x = prevX;
      spine[i].y = prevY;
    }

    // Compute local tangent and apply quadratic tail flex: ((i / 31)^2 * sin(...))
    const tailAmp = 14.5 * k.scale * (1 + k.startleBoost * 0.45);
    const flexX = new Float32Array(SPINE_COUNT);
    const flexY = new Float32Array(SPINE_COUNT);

    for (let i = 0; i < SPINE_COUNT; i += 1) {
      const a = spine[Math.max(0, i - 1)];
      const b = spine[Math.min(SPINE_COUNT - 1, i + 1)];
      let tx = a.x - b.x;
      let ty = a.y - b.y;
      const len = Math.hypot(tx, ty) || 1;
      tx /= len;
      ty /= len;
      const nx = -ty;
      const ny = tx;

      const u = i / (SPINE_COUNT - 1);
      const wave = u * u * tailAmp * Math.sin(k.swimPhase - i * 0.24);
      flexX[i] = spine[i].x + nx * wave;
      flexY[i] = spine[i].y + ny * wave;
    }

    for (let i = 0; i < SPINE_COUNT; i += 1) {
      spine[i].x = flexX[i];
      spine[i].y = flexY[i];
    }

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

  function koiHalfWidthAt(u, maxHalfW) {
    if (u < 0.16) {
      return maxHalfW * (0.34 + 0.66 * Math.sin((u / 0.16) * (Math.PI * 0.5)));
    }
    if (u < 0.45) {
      return maxHalfW * (1.0 - 0.14 * ((u - 0.16) / 0.29));
    }
    const tailT = (u - 0.45) / 0.55;
    return maxHalfW * (0.86 * Math.pow(1 - tailT, 1.05) + 0.08);
  }

  function pickKoiColor(k, u, vNorm, shade) {
    // vNorm in [-1, 1] across body width; shade in [0, 1]
    const n1 = Math.sin(u * 13.5 + vNorm * 3.1 + k.id * 2.3);
    const n2 = Math.cos(u * 21.0 - vNorm * 4.2 + k.id * 1.7);
    const spot = Math.sin(u * 26.0 + vNorm * 5.0 + k.id * 4.1);

    const tone = (c0, c1, c2) => (shade < 0.34 ? c0 : shade < 0.72 ? c1 : c2);

    if (k.variety === 'kohaku') {
      const hasCoral = u < 0.21 || (n1 + n2 * 0.45 > 0.12 && u < 0.85);
      return hasCoral
        ? tone(C.CORAL_0, C.CORAL_1, C.CORAL_2)
        : tone(C.IVORY_0, C.IVORY_1, C.IVORY_2);
    }

    if (k.variety === 'sanke') {
      if (u > 0.24 && spot > 0.68 && n2 < 0.1) {
        return shade < 0.45 ? C.SUMI_0 : C.SUMI_1;
      }
      const hasCoral = u < 0.19 || (n1 > 0.18 && u < 0.82);
      return hasCoral
        ? tone(C.CORAL_0, C.CORAL_1, C.CORAL_2)
        : tone(C.IVORY_0, C.IVORY_1, C.IVORY_2);
    }

    if (k.variety === 'vermilion') {
      return tone(C.VERM_0, C.VERM_1, C.VERM_2);
    }

    if (k.variety === 'yamabuki') {
      return tone(C.GOLD_0, C.GOLD_1, C.GOLD_2);
    }

    // showa: dark charcoal base with white and coral marbling
    if (n1 + n2 * 0.5 > 0.32) {
      return tone(C.CORAL_0, C.CORAL_1, C.CORAL_2);
    }
    if (n2 - n1 * 0.4 > 0.26) {
      return tone(C.IVORY_0, C.IVORY_1, C.IVORY_2);
    }
    return shade < 0.5 ? C.SUMI_0 : C.SUMI_1;
  }

  function drawKoiShadows() {
    const { cols, rows, cellW, cellH, glyphIdx, colorIdx } = grid;
    const offX = 10;
    const offY = 14;

    for (let f = 0; f < state.koi.length; f += 1) {
      const k = state.koi[f];
      const spine = k.spine;

      for (let i = 0; i < SPINE_COUNT; i += 1) {
        const pt = spine[i];
        const u = i / (SPINE_COUNT - 1);
        const hw = koiHalfWidthAt(u, k.maxHalfWidth) * 0.92;
        const sx = pt.x + offX;
        const sy = pt.y + offY;

        const minC = Math.max(0, Math.floor((sx - hw) / cellW));
        const maxC = Math.min(cols - 1, Math.ceil((sx + hw) / cellW));
        const minR = Math.max(0, Math.floor((sy - hw) / cellH));
        const maxR = Math.min(rows - 1, Math.ceil((sy + hw) / cellH));

        for (let r = minR; r <= maxR; r += 1) {
          const wy = r * cellH + cellH * 0.5;
          for (let c = minC; c <= maxC; c += 1) {
            const wx = c * cellW + cellW * 0.5;
            const d = Math.hypot(wx - sx, wy - sy);
            if (d <= hw) {
              const idx = r * cols + c;
              if (colorIdx[idx] === 0) {
                glyphIdx[idx] = G['.'];
                colorIdx[idx] = C.SHADOW_SOFT;
              } else if (colorIdx[idx] >= C.SLATE_0 && colorIdx[idx] <= C.MOSS_2) {
                colorIdx[idx] = C.SHADOW_DEEP;
              }
            }
          }
        }
      }
    }
  }

  function drawFinRay(x0, y0, x1, y1, finColor, tipGlyph) {
    const { cellW, cellH } = grid;
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(2, Math.ceil(dist / (Math.min(cellW, cellH) * 0.65)));
    const charSym = directionalChar(x1 - x0, y1 - y0);

    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      const wx = lerp(x0, x1, t);
      const wy = lerp(y0, y1, t);
      const col = Math.floor(wx / cellW);
      const row = Math.floor(wy / cellH);
      const gChar = s === steps ? tipGlyph : s > steps * 0.6 ? ':' : charSym;
      setCell(col, row, G[gChar], finColor);
    }
  }

  function drawKoiFins(k) {
    const finColor = k.variety === 'yamabuki' ? C.FIN_GOLD : C.FIN_IVORY;

    // Paired oscillating pectoral fins at segment 6
    const pAnchor = k.spine[6];
    const pHeading = Math.atan2(pAnchor.ty, pAnchor.tx);
    const pSweep = Math.sin(k.swimPhase - 0.8) * 0.24;
    const pLen = 28 * k.scale;

    for (let side = -1; side <= 1; side += 2) {
      const baseAngle = pHeading + side * (Math.PI * 0.63 + pSweep * side);
      for (let ray = -1; ray <= 1; ray += 1) {
        const rayAngle = baseAngle + ray * 0.16;
        const rayLen = pLen * (ray === 0 ? 1.0 : 0.82);
        const rx = pAnchor.x + Math.cos(rayAngle) * rayLen;
        const ry = pAnchor.y + Math.sin(rayAngle) * rayLen;
        drawFinRay(
          pAnchor.x + Math.cos(rayAngle) * (k.maxHalfWidth * 0.45),
          pAnchor.y + Math.sin(rayAngle) * (k.maxHalfWidth * 0.45),
          rx,
          ry,
          finColor,
          '.'
        );
      }
    }

    // Small pelvic fins at segment 15
    const vAnchor = k.spine[15];
    const vHeading = Math.atan2(vAnchor.ty, vAnchor.tx);
    const vLen = 15 * k.scale;
    for (let side = -1; side <= 1; side += 2) {
      const vAng = vHeading + side * (Math.PI * 0.72 + pSweep * 0.45 * side);
      drawFinRay(
        vAnchor.x,
        vAnchor.y,
        vAnchor.x + Math.cos(vAng) * vLen,
        vAnchor.y + Math.sin(vAng) * vLen,
        finColor,
        '.'
      );
    }

    // Forked caudal tail fin behind segment 31 opening/closing with swim beat
    const tailPt = k.spine[SPINE_COUNT - 1];
    const tailBackAngle = Math.atan2(-tailPt.ty, -tailPt.tx);
    const beat = Math.abs(Math.cos(k.swimPhase - (SPINE_COUNT - 1) * 0.24));
    const forkSpread = 0.22 + 0.24 * beat;
    const lobeLen = 30 * k.scale;

    for (let side = -1; side <= 1; side += 2) {
      for (let sub = 0; sub < 3; sub += 1) {
        const subAng = tailBackAngle + side * (forkSpread * (0.45 + sub * 0.3));
        const subLen = lobeLen * (sub === 1 ? 1.0 : 0.86);
        drawFinRay(
          tailPt.x,
          tailPt.y,
          tailPt.x + Math.cos(subAng) * subLen,
          tailPt.y + Math.sin(subAng) * subLen,
          finColor,
          sub === 2 ? '~' : ':'
        );
      }
    }
  }

  function drawKoiBodies() {
    const { cols, rows, cellW, cellH, glyphIdx, colorIdx } = grid;
    const bodyChars = [G['.'], G[':'], G['+'], G['c'], G['o'], G['O'], G['@']];

    for (let f = 0; f < state.koi.length; f += 1) {
      const k = state.koi[f];
      drawKoiFins(k);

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

      const pad = k.maxHalfWidth + cellW * 2;
      const minC = Math.max(0, Math.floor((minX - pad) / cellW));
      const maxC = Math.min(cols - 1, Math.ceil((maxX + pad) / cellW));
      const minR = Math.max(0, Math.floor((minY - pad) / cellH));
      const maxR = Math.min(rows - 1, Math.ceil((maxY + pad) / cellH));

      for (let r = minR; r <= maxR; r += 1) {
        const wy = r * cellH + cellH * 0.5;
        const rowOffset = r * cols;

        for (let c = minC; c <= maxC; c += 1) {
          const wx = c * cellW + cellW * 0.5;

          let bestDistSq = Infinity;
          let bestIdx = 0;
          for (let i = 0; i < SPINE_COUNT; i += 1) {
            const dx = wx - spine[i].x;
            const dy = wy - spine[i].y;
            const dSq = dx * dx + dy * dy;
            if (dSq < bestDistSq) {
              bestDistSq = dSq;
              bestIdx = i;
            }
          }

          const u = bestIdx / (SPINE_COUNT - 1);
          const hw = koiHalfWidthAt(u, k.maxHalfWidth);
          const dist = Math.sqrt(bestDistSq);
          if (dist > hw) continue;

          const sp = spine[bestIdx];
          const nx = -sp.ty;
          const ny = sp.tx;
          const lateral = (wx - sp.x) * nx + (wy - sp.y) * ny;
          const vNorm = clamp(lateral / Math.max(1, hw), -1, 1);

          // Cylindrical top-left highlight
          const nz = Math.sqrt(Math.max(0, 1 - vNorm * vNorm));
          const lightDot = -0.55 * (nx * vNorm) - 0.55 * (ny * vNorm) + 0.63 * nz;
          const shade = clamp(0.32 + lightDot * 0.68, 0.08, 0.99);

          const idx = rowOffset + c;
          const gSlot = Math.min(bodyChars.length - 1, Math.floor(shade * bodyChars.length));
          glyphIdx[idx] = bodyChars[gSlot];
          colorIdx[idx] = pickKoiColor(k, u, vNorm, shade);
        }
      }

      // Paired eyes near head segment 2
      const eyePt = spine[2];
      const enx = -eyePt.ty;
      const eny = eyePt.tx;
      const eyeOffset = koiHalfWidthAt(2 / (SPINE_COUNT - 1), k.maxHalfWidth) * 0.62;
      for (let side = -1; side <= 1; side += 2) {
        const ex = eyePt.x + enx * eyeOffset * side;
        const ey = eyePt.y + eny * eyeOffset * side;
        setCell(Math.floor(ex / cellW), Math.floor(ey / cellH), G['o'], C.EYE);
      }
    }
  }

  // --- Layer 4: Concentric Ripples (Raindrops + Clicks) ---

  function spawnRipple(x, y, maxR, duration) {
    state.ripples.push({
      x,
      y,
      age: 0,
      maxR: maxR || 95 + Math.random() * 55,
      duration: duration || 2.1 + Math.random() * 0.8,
      seed: Math.random() * 10,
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
      spawnRipple(rx, ry, 72 + Math.random() * 50, 2.2 + Math.random() * 0.7);
    }

    for (let i = state.ripples.length - 1; i >= 0; i -= 1) {
      const rp = state.ripples[i];
      rp.age += dt / rp.duration;
      if (rp.age >= 1) {
        state.ripples.splice(i, 1);
      }
    }
  }

  function rippleArcGlyph(dx, dy, fade) {
    if (fade < 0.28) return G['.'];
    if (fade < 0.5) return G[':'];
    const ang = Math.atan2(dy, dx);
    const absCos = Math.abs(Math.cos(ang));
    const absSin = Math.abs(Math.sin(ang));
    if (absCos > 0.86) return dx >= 0 ? G[')'] : G['('];
    if (absSin > 0.86) return G['~'];
    return dx * dy >= 0 ? G['/'] : G['\\'];
  }

  function drawRipples() {
    const { cols, rows, cellW, cellH, glyphIdx, colorIdx } = grid;
    const bandWidth = Math.max(cellW, cellH) * 0.78;

    for (let i = 0; i < state.ripples.length; i += 1) {
      const rp = state.ripples[i];
      const age = clamp(rp.age, 0, 1);
      // Exact decelerating expansion formula
      const outerR = rp.maxR * (1 - Math.pow(1 - age, 1.6));
      const innerR = outerR * 0.66;
      const fade = 1 - age;
      if (fade <= 0.04) continue;

      const rings = outerR > 26 ? [outerR, innerR] : [outerR];
      for (let rIdx = 0; rIdx < rings.length; rIdx += 1) {
        const ringR = rings[rIdx];
        const ringFade = rIdx === 0 ? fade : fade * 0.65;
        const reach = ringR + bandWidth * 2;
        const minC = Math.max(0, Math.floor((rp.x - reach) / cellW));
        const maxC = Math.min(cols - 1, Math.ceil((rp.x + reach) / cellW));
        const minR = Math.max(0, Math.floor((rp.y - reach) / cellH));
        const maxR = Math.min(rows - 1, Math.ceil((rp.y + reach) / cellH));

        for (let r = minR; r <= maxR; r += 1) {
          const wy = r * cellH + cellH * 0.5;
          const dy = wy - rp.y;
          const rowOffset = r * cols;
          for (let c = minC; c <= maxC; c += 1) {
            const wx = c * cellW + cellW * 0.5;
            const dx = wx - rp.x;
            const d = Math.hypot(dx, dy);
            if (Math.abs(d - ringR) > bandWidth) continue;

            // Organic broken crest modulation
            const ang = Math.atan2(dy, dx);
            const crest =
              Math.sin(ang * 5 + rp.seed + age * 2.2) +
              0.6 * Math.cos(ang * 9 - rp.seed * 1.7);
            if (crest < -0.55 + age * 0.7) continue;

            const idx = rowOffset + c;
            glyphIdx[idx] = rippleArcGlyph(dx, dy, ringFade);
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
        const awayAngle = Math.atan2(dy, dx);
        const diff = wrapAngle(awayAngle - k.heading);
        k.heading = wrapAngle(k.heading + diff * (0.45 + 0.35 * strength));
        k.startleBoost = Math.min(1.15, k.startleBoost + 0.55 + 0.55 * strength);
      }
    }
  }

  // --- Layer 5: Floating Lily Pads & Lotus Blossoms (Top Layer) ---

  function initLilyPads() {
    const { viewW, viewH } = grid;
    const scale = clamp(Math.sqrt((viewW * viewH) / (1280 * 720)), 0.78, 1.25);

    const anchors = [
      { nx: 0.13, ny: 0.2, r: 44, notch: 0.65, lotus: 'rose' },
      { nx: 0.19, ny: 0.28, r: 34, notch: 2.35, lotus: null },
      { nx: 0.85, ny: 0.22, r: 46, notch: 3.7, lotus: 'cream' },
      { nx: 0.79, ny: 0.16, r: 32, notch: 5.1, lotus: null },
      { nx: 0.16, ny: 0.79, r: 42, notch: -0.9, lotus: null },
      { nx: 0.84, ny: 0.78, r: 45, notch: 2.75, lotus: 'rose' },
      { nx: 0.76, ny: 0.85, r: 31, notch: 4.3, lotus: null },
    ];

    const padCount = viewW < 640 ? 5 : anchors.length;
    state.pads = [];
    for (let i = 0; i < padCount; i += 1) {
      const a = anchors[i];
      state.pads.push({
        baseX: a.nx * viewW,
        baseY: a.ny * viewH,
        x: a.nx * viewW,
        y: a.ny * viewH,
        r: a.r * scale,
        baseNotch: a.notch,
        notchAngle: a.notch,
        phase: i * 1.45,
        lotus: a.lotus,
      });
    }
  }

  function updateLilyPads() {
    for (let i = 0; i < state.pads.length; i += 1) {
      const p = state.pads[i];
      p.x = p.baseX + Math.sin(state.time * 0.55 + p.phase) * 3.5;
      p.y = p.baseY + Math.cos(state.time * 0.43 + p.phase * 1.3) * 2.8;
      p.notchAngle = p.baseNotch + Math.sin(state.time * 0.31 + p.phase) * 0.08;
    }
  }

  function drawLilyPadsAndLotus() {
    const { cols, rows, cellW, cellH, glyphIdx, colorIdx } = grid;

    for (let i = 0; i < state.pads.length; i += 1) {
      const p = state.pads[i];
      const padR = p.r;
      const shX = p.x + 7;
      const shY = p.y + 9;

      // Soft rim shadow beneath floating pad
      const sMinC = Math.max(0, Math.floor((shX - padR) / cellW));
      const sMaxC = Math.min(cols - 1, Math.ceil((shX + padR) / cellW));
      const sMinR = Math.max(0, Math.floor((shY - padR) / cellH));
      const sMaxR = Math.min(rows - 1, Math.ceil((shY + padR) / cellH));

      for (let r = sMinR; r <= sMaxR; r += 1) {
        const wy = r * cellH + cellH * 0.5;
        const rowOffset = r * cols;
        for (let c = sMinC; c <= sMaxC; c += 1) {
          const wx = c * cellW + cellW * 0.5;
          const dx = wx - shX;
          const dy = wy - shY;
          const d = Math.hypot(dx, dy);
          if (d <= padR) {
            const ang = Math.atan2(dy, dx);
            if (Math.abs(wrapAngle(ang - p.notchAngle)) < 0.32) continue;
            const idx = rowOffset + c;
            if (colorIdx[idx] === 0) {
              glyphIdx[idx] = G['.'];
              colorIdx[idx] = C.SHADOW_SOFT;
            } else {
              colorIdx[idx] = C.SHADOW_DEEP;
            }
          }
        }
      }

      // Pad blade with V-notch and radial veins
      const minC = Math.max(0, Math.floor((p.x - padR - cellW) / cellW));
      const maxC = Math.min(cols - 1, Math.ceil((p.x + padR + cellW) / cellW));
      const minR = Math.max(0, Math.floor((p.y - padR - cellH) / cellH));
      const maxR = Math.min(rows - 1, Math.ceil((p.y + padR + cellH) / cellH));

      for (let r = minR; r <= maxR; r += 1) {
        const wy = r * cellH + cellH * 0.5;
        const dy = wy - p.y;
        const rowOffset = r * cols;
        for (let c = minC; c <= maxC; c += 1) {
          const wx = c * cellW + cellW * 0.5;
          const dx = wx - p.x;
          const d = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          const wobble = Math.sin(ang * 6 + p.phase) * 1.8;
          const edgeR = padR + wobble;
          if (d > edgeR) continue;

          // Notched V-cutout
          const relAng = Math.abs(wrapAngle(ang - p.notchAngle));
          if (relAng < 0.34 && d > edgeR * 0.14) continue;

          const normR = d / edgeR;
          const idx = rowOffset + c;

          // Radial veins (8 spokes)
          const spokePhase = Math.abs(Math.sin((ang - p.notchAngle) * 4.0));
          const isVein = spokePhase < 0.11 && normR > 0.18 && normR < 0.9;
          const isTopLeftRim = normR > 0.86 && dx + dy < 0;

          if (normR < 0.16 && !p.lotus) {
            glyphIdx[idx] = G['+'];
            colorIdx[idx] = C.PAD_3;
          } else if (isTopLeftRim) {
            glyphIdx[idx] = G['~'];
            colorIdx[idx] = C.PAD_4;
          } else if (normR > 0.88) {
            glyphIdx[idx] = G[','];
            colorIdx[idx] = C.PAD_2;
          } else if (isVein) {
            glyphIdx[idx] = G[directionalChar(dx, dy)];
            colorIdx[idx] = C.PAD_3;
          } else {
            const tex = hash2D(c, r);
            glyphIdx[idx] = tex > 0.65 ? G['o'] : tex > 0.32 ? G[':'] : G['.'];
            colorIdx[idx] = dx + dy < 0 ? C.PAD_2 : tex > 0.45 ? C.PAD_1 : C.PAD_0;
          }
        }
      }

      if (p.lotus) {
        drawLotusBlossom(p);
      }
    }
  }

  function drawLotusBlossom(pad) {
    const { cols, rows, cellW, cellH, glyphIdx, colorIdx } = grid;
    const fx = pad.x - Math.cos(pad.notchAngle) * (pad.r * 0.16);
    const fy = pad.y - Math.sin(pad.notchAngle) * (pad.r * 0.16);
    const flowerR = pad.r * 0.48;

    const minC = Math.max(0, Math.floor((fx - flowerR - cellW) / cellW));
    const maxC = Math.min(cols - 1, Math.ceil((fx + flowerR + cellW) / cellW));
    const minR = Math.max(0, Math.floor((fy - flowerR - cellH) / cellH));
    const maxR = Math.min(rows - 1, Math.ceil((fy + flowerR + cellH) / cellH));

    const cOuter = pad.lotus === 'rose' ? C.ROSE_0 : C.CREAM_0;
    const cMid = pad.lotus === 'rose' ? C.ROSE_1 : C.CREAM_1;
    const cInner = pad.lotus === 'rose' ? C.ROSE_2 : C.CREAM_2;

    for (let r = minR; r <= maxR; r += 1) {
      const wy = r * cellH + cellH * 0.5;
      const dy = wy - fy;
      const rowOffset = r * cols;
      for (let c = minC; c <= maxC; c += 1) {
        const wx = c * cellW + cellW * 0.5;
        const dx = wx - fx;
        const d = Math.hypot(dx, dy);
        if (d > flowerR) continue;

        const idx = rowOffset + c;
        if (d < flowerR * 0.24) {
          glyphIdx[idx] = d < flowerR * 0.12 ? G['*'] : G['o'];
          colorIdx[idx] = C.STAMEN;
          continue;
        }

        const ang = Math.atan2(dy, dx) + pad.phase * 0.2;
        const outerLobe = 0.55 + 0.45 * Math.abs(Math.cos(ang * 4.0));
        const innerLobe = 0.52 + 0.48 * Math.abs(Math.cos(ang * 4.0 + Math.PI / 4));
        const normD = d / flowerR;

        if (normD <= innerLobe * 0.66) {
          glyphIdx[idx] = normD < 0.42 ? G['v'] : G['o'];
          colorIdx[idx] = cInner;
        } else if (normD <= outerLobe) {
          glyphIdx[idx] = normD > outerLobe * 0.85 ? G['^'] : G['@'];
          colorIdx[idx] = normD > outerLobe * 0.8 ? cOuter : cMid;
        }
      }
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
    const revealR = maxRevealR * (1 - Math.pow(1 - p, 1.45));
    const crestHalf = 22;
    const wakeOffset = 28;
    const fade = 1 - p * 0.68;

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
          if (norm > 0.62) {
            glyphIdx[idx] = rippleArcGlyph(dx, dy, 0.9);
            colorIdx[idx] = fade > 0.45 ? C.DROPLET_PEAK : C.RIPPLE_2;
          } else if (norm > 0.28) {
            glyphIdx[idx] = G[':'];
            colorIdx[idx] = C.RIPPLE_2;
          } else {
            glyphIdx[idx] = G['.'];
            colorIdx[idx] = C.RIPPLE_1;
          }
        } else if (revealR > 48 && Math.abs(dist - (revealR - wakeOffset)) <= crestHalf * 0.45) {
          glyphIdx[idx] = rippleArcGlyph(dx, dy, 0.45);
          colorIdx[idx] = C.RIPPLE_1;
        }
      }
    }
  }

  // --- Frame Render Pipeline (Color-bucketed for minimal fillStyle switches) ---

  function renderFrame() {
    const {
      cols,
      rows,
      cellW,
      cellH,
      viewW,
      viewH,
      font,
      glyphIdx,
      colorIdx,
      stoneGlyph,
      stoneColor,
      bucketHead,
      bucketNext,
    } = grid;

    // 1. Submerged river stones
    glyphIdx.set(stoneGlyph);
    colorIdx.set(stoneColor);

    // 2. Ambient water currents & glints
    drawWaterCurrents(state.time);

    // 3. Articulated koi flock (shadows then fins & bodies)
    drawKoiShadows();
    drawKoiBodies();

    // 4. Concentric ripples
    drawRipples();

    // 5. Floating lily pads & lotus blossoms (top layer; koi swim underneath)
    drawLilyPadsAndLotus();

    // 6. Intro expanding droplet reveal
    applyIntroDropletReveal();

    // Paint background once
    ctx.fillStyle = PALETTE[0];
    ctx.fillRect(0, 0, viewW, viewH);

    // Bucket cells by color index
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
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    for (let c = 1; c < PALETTE.length; c += 1) {
      let idx = bucketHead[c];
      if (idx === -1) continue;
      ctx.fillStyle = PALETTE[c];
      while (idx !== -1) {
        const row = (idx / cols) | 0;
        const col = idx - row * cols;
        ctx.fillText(GLYPHS[glyphIdx[idx]], col * cellW, row * cellH);
        idx = bucketNext[idx];
      }
    }
  }

  // --- Canvas Sizing & Debounced Resize ---

  function rebuildGrid(isInitial) {
    const viewW = Math.max(320, window.innerWidth || 1280);
    const viewH = Math.max(240, window.innerHeight || 720);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    canvas.style.width = `${viewW}px`;
    canvas.style.height = `${viewH}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `${FONT_SIZE}px ${FONT_FAMILY}`;
    const measuredW = ctx.measureText('M').width || 8.4;
    const cellW = Math.max(7, Math.round(measuredW));
    const cellH = FONT_SIZE + 1;

    const prevW = grid.viewW;
    const prevH = grid.viewH;

    grid.viewW = viewW;
    grid.viewH = viewH;
    grid.dpr = dpr;
    grid.cellW = cellW;
    grid.cellH = cellH;
    grid.cols = Math.ceil(viewW / cellW);
    grid.rows = Math.ceil(viewH / cellH);
    grid.font = `${FONT_SIZE}px ${FONT_FAMILY}`;

    const total = grid.cols * grid.rows;
    grid.glyphIdx = new Uint8Array(total);
    grid.colorIdx = new Uint8Array(total);
    grid.stoneGlyph = new Uint8Array(total);
    grid.stoneColor = new Uint8Array(total);
    grid.bucketNext = new Int32Array(total);

    buildStoneFloor();
    initLilyPads();

    if (isInitial || state.koi.length === 0) {
      initKoiFlock();
    } else if (prevW > 0 && prevH > 0) {
      const sx = viewW / prevW;
      const sy = viewH / prevH;
      for (let i = 0; i < state.koi.length; i += 1) {
        const k = state.koi[i];
        k.x = clamp(k.x * sx, 20, viewW - 20);
        k.y = clamp(k.y * sy, 20, viewH - 20);
        for (let h = 0; h < k.history.length; h += 1) {
          k.history[h].x *= sx;
          k.history[h].y *= sy;
        }
        computeKoiSpine(k);
      }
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
    updateRipples(dt);
    updateLilyPads();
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

  function loadShortcuts() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.shortcuts);
      if (!raw) return DEFAULT_SHORTCUTS.slice();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return DEFAULT_SHORTCUTS.slice();
      return parsed
        .filter(
          (item) =>
            item &&
            typeof item.name === 'string' &&
            typeof item.url === 'string' &&
            /^https?:\/\//i.test(item.url)
        )
        .slice(0, MAX_SHORTCUTS);
    } catch {
      return DEFAULT_SHORTCUTS.slice();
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
      const rect = canvas.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      spawnRipple(x, y, 125, 2.3);
      startleNearbyKoi(x, y);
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
