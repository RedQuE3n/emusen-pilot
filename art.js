// Eclipse 2.0 Big Picture Interactive Pilot — Standalone Artwork, Chrome & Canvas Renderer
// Zero dependency on parent directory files; self-contained for file:// and LAN http.server.

window.PilotArt = (() => {
  let uidCounter = 0;
  const nextUid = (prefix = "u") => `${prefix}_${++uidCounter}`;

  const ECLIPSE_MOON = { cx: 230, cy: 226, r: 116 };

  function parseHexRgb(hex) {
    const clean = String(hex || "").replace("#", "").trim();
    if (clean.length === 3) {
      return [
        parseInt(clean[0] + clean[0], 16) || 0,
        parseInt(clean[1] + clean[1], 16) || 0,
        parseInt(clean[2] + clean[2], 16) || 0
      ];
    }
    if (clean.length >= 6) {
      return [
        parseInt(clean.slice(0, 2), 16) || 0,
        parseInt(clean.slice(2, 4), 16) || 0,
        parseInt(clean.slice(4, 6), 16) || 0
      ];
    }
    return [246, 231, 216];
  }

  function mixHex(hexA, hexB, t) {
    const k = Math.max(0, Math.min(1, t));
    const [r1, g1, b1] = parseHexRgb(hexA);
    const [r2, g2, b2] = parseHexRgb(hexB);
    const r = Math.round(r1 + (r2 - r1) * k);
    const g = Math.round(g1 + (g2 - g1) * k);
    const b = Math.round(b1 + (b2 - b1) * k);
    return `#${[r, g, b].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("")}`;
  }

  function hexRgba(hex, a) {
    const [r, g, b] = parseHexRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  function evalSplineRidge(ctrlPts, x) {
    if (x <= ctrlPts[0][0]) return ctrlPts[0][1];
    const last = ctrlPts[ctrlPts.length - 1];
    if (x >= last[0]) return last[1];
    for (let i = 0; i < ctrlPts.length - 1; i++) {
      const [x0, y0] = ctrlPts[i];
      const [x1, y1] = ctrlPts[i + 1];
      if (x >= x0 && x <= x1) {
        const t = (x - x0) / Math.max(1, x1 - x0);
        const k = 0.5 - 0.5 * Math.cos(t * Math.PI);
        return y0 + (y1 - y0) * k;
      }
    }
    return last[1];
  }

  function evalAlpineRidge(ctrlPts, x) {
    if (x <= ctrlPts[0][0]) return ctrlPts[0][1];
    const last = ctrlPts[ctrlPts.length - 1];
    if (x >= last[0]) return last[1];
    for (let i = 0; i < ctrlPts.length - 1; i++) {
      const [x0, y0] = ctrlPts[i];
      const [x1, y1] = ctrlPts[i + 1];
      if (x >= x0 && x <= x1) {
        const t = (x - x0) / Math.max(1, x1 - x0);
        // Slightly eased linear slope preserves crisp alpine shoulders while softening vertices
        const ease = t < 0.14
          ? 0.5 * Math.pow(t / 0.14, 1.45) * 0.14
          : t > 0.86
            ? 1 - 0.5 * Math.pow((1 - t) / 0.14, 1.45) * 0.14
            : 0.07 + ((t - 0.14) / 0.72) * 0.86;
        return y0 + (y1 - y0) * ease;
      }
    }
    return last[1];
  }

  function buildPineTreePath(cx, baseY, h, w, seed = 1, species = "spruce") {
    let s = (Math.imul(seed | 0, 1664525) + 1013904223) >>> 0;
    const rnd = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };

    const isSpruce = species === "spruce";
    const isYoung = species === "young";
    const tiers = h > 190 ? (isSpruce ? 11 : 9) : h > 115 ? (isSpruce ? 9 : 8) : h > 65 ? 6 : 4;
    const lean = (rnd() - 0.5) * w * (isSpruce ? 0.11 : 0.08);
    const topX = cx + lean;
    const topY = baseY - h;
    const trunkAt = (f) => cx + lean * (1 - f);
    const detailed = h > 90;

    const rCmds = [];
    const lTiers = [];

    // Organic spire shoot at crown apex
    const rShootX = topX + w * (0.055 + rnd() * 0.025);
    const rShootY = topY + h * (0.065 + rnd() * 0.018);
    const rShootInX = topX + w * (0.028 + rnd() * 0.014);
    const rShootInY = rShootY + h * 0.012;
    rCmds.push(`L ${rShootX.toFixed(1)},${rShootY.toFixed(1)}`);
    rCmds.push(`L ${rShootInX.toFixed(1)},${rShootInY.toFixed(1)}`);

    const lShootX = topX - w * (0.055 + rnd() * 0.025);
    const lShootY = topY + h * (0.068 + rnd() * 0.018);
    const lShootInX = topX - w * (0.028 + rnd() * 0.014);
    const lShootInY = lShootY + h * 0.012;

    for (let i = 1; i <= tiers; i++) {
      const t = i / tiers;
      const f = 0.09 + t * 0.87;
      const env = isSpruce
        ? Math.pow(f, 0.76) * (0.86 + 0.16 * Math.sin(f * Math.PI * 1.2))
        : isYoung
          ? Math.pow(f, 0.60) * (0.92 + 0.10 * Math.sin(f * Math.PI))
          : Math.pow(f, 0.68) * (0.88 + 0.15 * Math.sin(f * Math.PI * 1.1));
      const cX = trunkAt(f);

      // Right bough: fuller core, downward-sweeping conifer angle, natural needle tuft
      const rSpan = w * 0.5 * env * (0.84 + rnd() * 0.30);
      const rTipY = topY + h * (f + 0.030 + rnd() * 0.018);
      const rTipX = cX + rSpan;
      const rMidX = cX + rSpan * (0.58 + rnd() * 0.14);
      const rMidY = topY + h * (f - 0.012 + (rnd() - 0.5) * 0.012);
      const rNotchX = cX + rSpan * (0.42 + rnd() * 0.18);
      const rNotchY = rTipY - h * (0.020 + rnd() * 0.012);

      if (detailed) {
        const rTuftX = rMidX - w * (0.016 + rnd() * 0.012);
        const rTuftY = rMidY + h * (0.012 + rnd() * 0.008);
        const rCtrlX = (rTuftX + rTipX) * 0.5;
        const rCtrlY = (rTuftY + rTipY) * 0.5 - h * 0.006;
        rCmds.push(`L ${rMidX.toFixed(1)},${rMidY.toFixed(1)}`);
        rCmds.push(`L ${rTuftX.toFixed(1)},${rTuftY.toFixed(1)}`);
        rCmds.push(`Q ${rCtrlX.toFixed(1)},${rCtrlY.toFixed(1)} ${rTipX.toFixed(1)},${rTipY.toFixed(1)}`);
      } else {
        rCmds.push(`L ${rMidX.toFixed(1)},${rMidY.toFixed(1)}`);
        rCmds.push(`L ${rTipX.toFixed(1)},${rTipY.toFixed(1)}`);
      }
      if (i < tiers) {
        rCmds.push(`L ${rNotchX.toFixed(1)},${rNotchY.toFixed(1)}`);
      }

      // Left bough: independent roll
      const lSpan = w * 0.5 * env * (0.84 + rnd() * 0.30);
      const lTipY = topY + h * (f + 0.030 + rnd() * 0.018);
      const lTipX = cX - lSpan;
      const lMidX = cX - lSpan * (0.58 + rnd() * 0.14);
      const lMidY = topY + h * (f - 0.012 + (rnd() - 0.5) * 0.012);
      const lNotchX = cX - lSpan * (0.42 + rnd() * 0.18);
      const lNotchY = lTipY - h * (0.020 + rnd() * 0.012);
      const lTuftX = lMidX + w * (0.016 + rnd() * 0.012);
      const lTuftY = lMidY + h * (0.012 + rnd() * 0.008);

      lTiers.push({ lTipX, lTipY, lMidX, lMidY, lTuftX, lTuftY, lNotchX, lNotchY });
    }

    const lCmds = [];
    for (let i = tiers - 1; i >= 0; i--) {
      const cur = lTiers[i];
      if (detailed) {
        const lCtrlX = (cur.lTuftX + cur.lTipX) * 0.5;
        const lCtrlY = (cur.lTuftY + cur.lTipY) * 0.5 - h * 0.006;
        lCmds.push(`L ${cur.lTipX.toFixed(1)},${cur.lTipY.toFixed(1)}`);
        lCmds.push(`Q ${lCtrlX.toFixed(1)},${lCtrlY.toFixed(1)} ${cur.lTuftX.toFixed(1)},${cur.lTuftY.toFixed(1)}`);
        lCmds.push(`L ${cur.lMidX.toFixed(1)},${cur.lMidY.toFixed(1)}`);
      } else {
        lCmds.push(`L ${cur.lTipX.toFixed(1)},${cur.lTipY.toFixed(1)}`);
        lCmds.push(`L ${cur.lMidX.toFixed(1)},${cur.lMidY.toFixed(1)}`);
      }
      if (i > 0) {
        const above = lTiers[i - 1];
        lCmds.push(`L ${above.lNotchX.toFixed(1)},${above.lNotchY.toFixed(1)}`);
      }
    }
    lCmds.push(`L ${lShootInX.toFixed(1)},${lShootInY.toFixed(1)}`);
    lCmds.push(`L ${lShootX.toFixed(1)},${lShootY.toFixed(1)}`);

    const skirtW = Math.max(4.5, w * 0.16);
    const trunkTopY = baseY + 2;
    const trunkBotY = baseY + 20;
    const dParts = [
      `M ${topX.toFixed(1)},${topY.toFixed(1)}`,
      ...rCmds,
      `L ${(cx + skirtW).toFixed(1)},${trunkTopY.toFixed(1)}`,
      `L ${(cx + skirtW * 0.85).toFixed(1)},${trunkBotY.toFixed(1)}`,
      `L ${(cx - skirtW * 0.85).toFixed(1)},${trunkBotY.toFixed(1)}`,
      `L ${(cx - skirtW).toFixed(1)},${trunkTopY.toFixed(1)}`,
      ...lCmds,
      "Z"
    ];
    return dParts.join(" ");
  }

  function buildAlpineMountainPath(ctrlPts, clipH, seed = 1) {
    const pts = [`M -10,${clipH}`, `L -10,${evalAlpineRidge(ctrlPts, 0).toFixed(1)}`];
    for (let x = 0; x <= 1920; x += 18) {
      const base = evalAlpineRidge(ctrlPts, x);
      const crag = Math.sin(x * 0.025 + seed) * 4.8
        + Math.sin(x * 0.063 + seed * 1.9) * 2.4
        + Math.cos(x * 0.128 + seed * 0.7) * 1.1;
      pts.push(`L ${x},${(base + crag).toFixed(1)}`);
    }
    pts.push(`L 1930,${evalAlpineRidge(ctrlPts, 1920).toFixed(1)}`);
    pts.push(`L 1930,${clipH}`, "Z");
    return pts.join(" ");
  }

  function buildSmoothHillPath(ctrlPts, clipH, seed = 1) {
    const pts = [`M -10,${clipH}`, `L -10,${evalSplineRidge(ctrlPts, 0).toFixed(1)}`];
    for (let x = 0; x <= 1920; x += 24) {
      const base = evalSplineRidge(ctrlPts, x);
      const undul = Math.sin(x * 0.015 + seed) * 3.5;
      pts.push(`L ${x},${(base + undul).toFixed(1)}`);
    }
    pts.push(`L 1930,${evalSplineRidge(ctrlPts, 1920).toFixed(1)}`);
    pts.push(`L 1930,${clipH}`, "Z");
    return pts.join(" ");
  }

  function buildForestedRidgePath(ctrlPts, clipH, seed = 101) {
    let s = (Math.imul(seed | 0, 1664525) + 1013904223) >>> 0;
    const rnd = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    const pts = [`M -16,${clipH}`, `L -16,${(evalSplineRidge(ctrlPts, 0) + 12).toFixed(1)}`];
    let x = -10;
    while (x <= 1930) {
      const step = 7.5 + rnd() * 5.0;
      const ry = evalSplineRidge(ctrlPts, Math.max(0, Math.min(1920, x)));
      const th = 14 + rnd() * 20 + (rnd() > 0.76 ? 8 : 0);
      const tw = th * (0.44 + rnd() * 0.14);
      const tipY = ry - th;
      const midY = ry - th * 0.56;
      const lowY = ry - th * 0.18;
      pts.push(`L ${(x - tw * 0.58).toFixed(1)},${(ry + 2).toFixed(1)}`);
      pts.push(`L ${(x - tw * 0.44).toFixed(1)},${lowY.toFixed(1)}`);
      pts.push(`L ${(x - tw * 0.28).toFixed(1)},${midY.toFixed(1)}`);
      pts.push(`L ${x.toFixed(1)},${tipY.toFixed(1)}`);
      pts.push(`L ${(x + tw * 0.28).toFixed(1)},${midY.toFixed(1)}`);
      pts.push(`L ${(x + tw * 0.44).toFixed(1)},${lowY.toFixed(1)}`);
      pts.push(`L ${(x + tw * 0.58).toFixed(1)},${(ry + 2).toFixed(1)}`);
      x += step;
    }
    pts.push(`L 1936,${(evalSplineRidge(ctrlPts, 1920) + 12).toFixed(1)}`, `L 1936,${clipH}`, "Z");
    return pts.join(" ");
  }

  function renderEclipseBackdrop(state, opts = {}) {
    const uid = nextUid("ecl");
    const dimmed = !!opts.dimmed;
    const forHome = !!opts.forHome;
    const showLandscape = opts.showLandscape !== false;

    const games = (state && state.games) || [];
    const heroGame = games.find(g => g.id === (state && state.homeHeroId)) || games[0] || { accent: "#F7C862", c2: "#E86F2C", c3: "#5BC0EB" };
    const rawAccent = opts.accentOverride || heroGame.accent || "#F6E7D8";
    const rawC2 = opts.accentOverride || heroGame.c2 || "#F3C9D2";

    const isLight = state && state.settings && state.settings.Appearance === "light";
    const lightTone = (state && state.lightPreset) || "dawn";
    const isDusk = lightTone === "dusk";

    if (!showLandscape) {
      const plainBg = isLight
        ? (isDusk
            ? "linear-gradient(180deg, #271940 0%, #6D375C 52%, #DF9874 100%)"
            : "linear-gradient(180deg, #352352 0%, #9E5174 52%, #F3BE92 100%)")
        : "linear-gradient(180deg, #05060C 0%, #0B0E1D 58%, #131730 100%)";
      return `<div class="screen-backdrop" style="background:${plainBg};"></div>`;
    }

    const pal = isLight ? {
      sky0: isDusk ? "#1E1133" : "#2B1A45",
      sky1: isDusk ? "#432050" : "#562E60",
      sky2: isDusk ? "#83385F" : "#984B6E",
      sky3: isDusk ? "#BF5E63" : "#CE7574",
      sky4: isDusk ? "#E8966F" : "#F3B688",
      horizonGlow: mixHex(isDusk ? "#F2A174" : "#FAD39E", rawAccent, 0.24),
      nebulaA: isDusk ? "#88426E" : "#9E537F",
      nebulaB: isDusk ? "#CF7478" : "#E39084",
      cloudFill: isDusk ? "#D47F84" : "#EBB098",
      coronaCore: mixHex("#FFF8EC", rawAccent, 0.24),
      coronaMid: mixHex(isDusk ? "#FFA878" : "#FFC588", rawAccent, 0.44),
      coronaOuter: mixHex(isDusk ? "#E87A88" : "#F5989B", rawAccent, 0.46),
      coronaEdge: mixHex("#DA6F84", rawAccent, 0.36),
      moonHi: "#3C2952",
      moonMid: "#241736",
      moonCore: "#140C22",
      m1Top: mixHex(isDusk ? "#64345A" : "#7B4668", rawAccent, 0.12),
      m1Bot: mixHex(isDusk ? "#864A6A" : "#9F5E76", rawAccent, 0.16),
      m2Top: mixHex(isDusk ? "#48244C" : "#5B3259", rawAccent, 0.10),
      m2Bot: mixHex(isDusk ? "#64345A" : "#7A4568", rawAccent, 0.14),
      m3Top: mixHex(isDusk ? "#351A3E" : "#44264C", rawAccent, 0.08),
      m3Bot: mixHex(isDusk ? "#4A2750" : "#5C355E", rawAccent, 0.12),
      mistFar: isDusk ? "#D67E72" : "#EA9E84",
      valleyGlow: mixHex(isDusk ? "#F09E73" : "#F8C392", rawAccent, 0.26),
      mistInter: isDusk ? "#DC8A75" : "#EEAC87",
      mistLow: isDusk ? "#A85966" : "#C06C76",
      mistDeep: isDusk ? "#663250" : "#7A3F5B",
      pineMidBack: isDusk ? "#2B173B" : "#372045",
      pineMid: isDusk ? "#1E102E" : "#271638",
      pineNear: isDusk ? "#150B23" : "#1C0F2C",
      pineFore: isDusk ? "#0E0719" : "#130A20",
      pineEdge: isDusk ? "#07030D" : "#0A0512",
      pineRim: mixHex(isDusk ? "#8E4B68" : "#A25E74", rawAccent, 0.18),
      starAlphaScale: 0.40
    } : {
      sky0: "#04060D",
      sky1: "#090D1C",
      sky2: "#101530",
      sky3: "#181C3E",
      sky4: "#23234D",
      horizonGlow: mixHex("#343978", rawAccent, 0.30),
      nebulaA: mixHex("#45387A", rawAccent, 0.32),
      nebulaB: mixHex("#8B568A", rawAccent, 0.40),
      cloudFill: mixHex("#4B548C", rawAccent, 0.22),
      coronaCore: mixHex("#FFF8EE", rawAccent, 0.36),
      coronaMid: mixHex("#F6E7D8", rawAccent, 0.72),
      coronaOuter: mixHex("#F3C9D2", rawAccent, 0.78),
      coronaEdge: mixHex(rawC2, rawAccent, 0.56),
      moonHi: mixHex("#1B2340", rawAccent, 0.15),
      moonMid: "#0B0E1D",
      moonCore: "#04060D",
      m1Top: mixHex("#20264C", rawAccent, 0.14),
      m1Bot: mixHex("#2D3466", rawAccent, 0.20),
      m2Top: mixHex("#171C3C", rawAccent, 0.12),
      m2Bot: mixHex("#212750", rawAccent, 0.18),
      m3Top: mixHex("#10152F", rawAccent, 0.10),
      m3Bot: mixHex("#181E40", rawAccent, 0.16),
      mistFar: mixHex("#343B74", rawAccent, 0.24),
      valleyGlow: mixHex("#505D9E", rawAccent, 0.42),
      mistInter: mixHex("#354078", rawAccent, 0.30),
      mistLow: mixHex("#202850", rawAccent, 0.24),
      mistDeep: mixHex("#151B3A", rawAccent, 0.20),
      pineMidBack: "#0D132B",
      pineMid: "#080D1F",
      pineNear: "#050916",
      pineFore: "#03060F",
      pineEdge: "#020308",
      pineRim: mixHex("#2E3A6A", rawAccent, 0.28),
      starAlphaScale: 1.0
    };

    const cx = opts.moonX ?? ECLIPSE_MOON.cx;
    const cy = opts.moonY ?? ECLIPSE_MOON.cy;
    const r = opts.moonR ?? ECLIPSE_MOON.r;

    // Seeded starfield + galactic micro-dust
    let seed = 0x5E4C195E;
    const rnd = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const iSeed = (v) => Math.abs(Math.round(v * 37)) + 17;

    let starsSvg = "";
    for (let i = 0; i < 185; i++) {
      const sx = Math.round(14 + rnd() * 1892);
      const sy = Math.round(8 + rnd() * 470);
      if (Math.hypot(sx - cx, sy - cy) < r + 14) continue;
      const sr = (0.65 + rnd() * 1.50).toFixed(2);
      const skyFade = Math.max(0.18, 1 - (sy / 540) * 0.72);
      const op = ((0.24 + rnd() * 0.65) * skyFade * pal.starAlphaScale).toFixed(2);
      const col = i % 11 === 0 ? pal.coronaMid : i % 7 === 0 ? "#CFE2FF" : "#FFF8F0";
      starsSvg += `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${col}" opacity="${op}"/>`;
    }
    for (let i = 0; i < 70; i++) {
      const t = rnd();
      const bx = 380 + t * 1510;
      const by = 480 - (bx - 380) * 0.28 + (rnd() - 0.5) * 130;
      if (by < 12 || by > 475 || Math.hypot(bx - cx, by - cy) < r + 24) continue;
      const sr = (0.55 + rnd() * 1.05).toFixed(2);
      const op = ((0.16 + rnd() * 0.42) * pal.starAlphaScale).toFixed(2);
      starsSvg += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${sr}" fill="${i % 3 === 0 ? pal.coronaMid : '#E8EEFF'}" opacity="${op}"/>`;
    }
    const sparkles = [[620, 92, 5.5], [1085, 66, 6.2], [1420, 144, 4.8], [1690, 88, 6.8], [1815, 212, 5.0], [842, 188, 4.4]];
    sparkles.forEach(([kx, ky, ks], idx) => {
      const sop = ((0.55 + (idx % 3) * 0.15) * pal.starAlphaScale).toFixed(2);
      const scol = idx % 2 === 0 ? "#FFF9F0" : pal.coronaMid;
      starsSvg += `<path d="M ${kx} ${ky - ks} Q ${kx} ${ky} ${kx + ks} ${ky} Q ${kx} ${ky} ${kx} ${ky + ks} Q ${kx} ${ky} ${kx - ks} ${ky} Q ${kx} ${ky} ${kx} ${ky - ks} Z" fill="${scol}" opacity="${sop}"/>`;
    });

    // Wispy flat-vector night clouds across mid-upper sky
    const cloudsSvg = `
      <g opacity="${isLight ? '0.24' : '0.14'}">
        <path d="M 470,174 Q 515,156 575,164 Q 625,146 688,162 Q 748,154 795,174 Z" fill="${pal.cloudFill}"/>
        <path d="M 520,180 Q 645,174 755,180 Q 645,188 520,180 Z" fill="${pal.cloudFill}" opacity="0.65"/>
        <path d="M 960,126 Q 1030,104 1110,116 Q 1185,96 1272,118 Q 1345,112 1412,126 Z" fill="${pal.cloudFill}"/>
        <path d="M 1030,132 Q 1185,127 1340,132 Q 1185,139 1030,132 Z" fill="${pal.cloudFill}" opacity="0.55"/>
        <path d="M 1340,262 Q 1405,244 1485,254 Q 1560,236 1645,256 Q 1715,246 1785,262 Z" fill="${pal.cloudFill}"/>
        <path d="M 730,282 Q 805,268 885,276 Q 960,264 1035,282 Z" fill="${pal.cloudFill}" opacity="0.72"/>
      </g>
    `;

    // Mountain Range 1: Far Misty Alpine Massif (crisp alpine shoulders, ZERO snowy facets)
    const m1Ctrl = [[0, 444], [210, 464], [435, 442], [585, 408], [755, 344], [890, 398], [975, 422], [1165, 326], [1345, 392], [1415, 382], [1580, 342], [1765, 394], [1920, 422]];
    const m1Path = buildAlpineMountainPath(m1Ctrl, 720, 1.3);

    // Mountain Range 2: Mid-Far Alpine Massif (stepped darker, smooth vertical gradient)
    const m2Ctrl = [[0, 452], [185, 428], [320, 462], [450, 492], [665, 412], [845, 468], [975, 488], [1140, 446], [1310, 402], [1510, 424], [1675, 384], [1920, 438]];
    const m2Path = buildAlpineMountainPath(m2Ctrl, 760, 4.7);

    // Range 3: Distant Forested Ridge (continuous serrated conifer canopy along crest)
    const r3Ctrl = [[0, 494], [235, 474], [530, 514], [790, 480], [1040, 522], [1375, 472], [1710, 458], [1920, 490]];
    const r3ForestedPath = buildForestedRidgePath(r3Ctrl, 820, 307);

    // Organic clustered tree placement helper (varies spacing, widths, species & heights)
    function placeClusteredTrees(ridgeCtrl, xStart, xEnd, avgStep, cfg) {
      let out = "";
      let x = xStart;
      let idx = 0;
      while (x <= xEnd) {
        const jx = x + (rnd() - 0.5) * avgStep * 0.45;
        const clampedX = Math.max(0, Math.min(1920, jx));
        const by = evalSplineRidge(ridgeCtrl, clampedX) + (cfg.sinkY || 28);
        const hMul = cfg.scaleFn ? cfg.scaleFn(clampedX, idx) : 1.0;
        const baseH = cfg.minH + rnd() * (cfg.maxH - cfg.minH);
        const ph = baseH * hMul;
        const spRoll = rnd();
        const sp = spRoll < 0.46 ? "spruce" : spRoll < 0.80 ? "fir" : "young";
        const wRatio = sp === "spruce" ? (0.34 + rnd() * 0.09) : sp === "fir" ? (0.45 + rnd() * 0.11) : (0.50 + rnd() * 0.12);
        const pw = ph * wRatio;
        out += `<path d="${buildPineTreePath(jx, by, ph, pw, iSeed(jx * 3 + cfg.seedOff + idx * 13), sp)}" fill="${cfg.fill}"/>`;
        // Cluster tight pair ~35% of the time with a shorter companion tree
        if (rnd() < 0.36) {
          const cx2 = jx + (rnd() < 0.5 ? -1 : 1) * (8 + rnd() * 10);
          const ph2 = ph * (0.58 + rnd() * 0.26);
          const pw2 = ph2 * (0.46 + rnd() * 0.12);
          out += `<path d="${buildPineTreePath(cx2, by + 6, ph2, pw2, iSeed(cx2 * 5 + cfg.seedOff + 77), "young")}" fill="${cfg.fill}"/>`;
        }
        // Irregular organic step (tight grove then slight breathing space)
        x += avgStep * (0.62 + rnd() * 0.82);
        idx++;
      }
      return out;
    }

    // Mid-ground Forest Valley (2 overlapping layers rising cleanly through y ~ 445..635)
    const midBackCtrl = [[0, 578], [340, 566], [675, 594], [965, 616], [1295, 590], [1645, 564], [1920, 576]];
    const midBackPines = placeClusteredTrees(midBackCtrl, -12, 1932, 26, {
      minH: 85, maxH: 150, sinkY: 26, seedOff: 410, fill: pal.pineMidBack,
      scaleFn: (x, i) => (x > 700 && x < 1210) ? (1.06 + (i % 3) * 0.09) : (x > 340 && x <= 700) ? 0.86 : 1.00
    });

    const midMainCtrl = [[0, 598], [380, 588], [735, 620], [1020, 634], [1380, 602], [1720, 580], [1920, 594]];
    const midMainPines = placeClusteredTrees(midMainCtrl, -14, 1934, 22, {
      minH: 82, maxH: 158, sinkY: 28, seedOff: 950, fill: pal.pineMid,
      scaleFn: (x, i) => {
        const sent = (i % 3 === 0) ? 1.18 : 0.90;
        const zone = (x > 720 && x < 1200) ? 1.15 : (x > 290 && x <= 720) ? 0.80 : 1.00;
        return sent * zone;
      }
    });

    // Near-midground Pine Slope (rooted cleanly into hill crest — zero picket-fence trunks!)
    const nearCtrl = [[0, 684], [360, 704], [760, 738], [1160, 736], [1560, 698], [1920, 678]];
    const nearPinesSvg = placeClusteredTrees(nearCtrl, -16, 1936, 25, {
      minH: 96, maxH: 185, sinkY: 16, seedOff: 1530, fill: pal.pineNear,
      scaleFn: (x) => (x < 410 || x > 1470) ? 1.22 : 0.96
    });

    // Foreground Forest Floor & Tall Framing Pines (left x=-20..360, right x=1520..1940, base y=600..1200)
    const foreFloorCtrl = [[0, 748], [340, 782], [760, 815], [1160, 812], [1580, 778], [1920, 740]];
    const foreFloorPath = buildSmoothHillPath(foreFloorCtrl, 1210, 9.4);

    let foreRimPinesSvg = "";
    let forePinesSvg = "";
    const addForeTree = (tx, baseY, h, w, treeSeed, species, rimDir = 0) => {
      const dStr = buildPineTreePath(tx, baseY, h, w, treeSeed, species);
      if (rimDir !== 0) {
        const dx = rimDir > 0 ? 2.2 : -2.2;
        foreRimPinesSvg += `<path d="${dStr}" fill="${pal.pineRim}" transform="translate(${dx},-1.1)" opacity="0.28"/>`;
      }
      forePinesSvg += `<path d="${dStr}" fill="${pal.pineFore}"/>`;
    };

    // Left Framing Forest Grove (x = -22..360: towering at x=-20..88 outside Hero left pad, varied natural cascade across 98..360)
    const leftSentinels = [
      [-18, 765, 425, 146, 3101, "spruce", 1],
      [14,  770, 440, 152, 3107, "fir",    1],
      [44,  776, 385, 134, 3113, "spruce", 1],
      [72,  782, 345, 110, 3119, "spruce", 1],
      [96,  786, 295, 108, 3121, "young",  1],
      // Varied natural cascade tucked gracefully below Hero CTA buttons (y = 470+)
      [126, 790, 312, 114, 3127, "spruce", 1],
      [164, 794, 272, 112, 3133, "fir",    1],
      [206, 798, 304, 106, 3139, "spruce", 1],
      [246, 802, 258, 108, 3143, "young",  1],
      [292, 806, 292, 104, 3151, "spruce", 1],
      [338, 810, 260, 106, 3157, "fir",    1]
    ];
    leftSentinels.forEach(([tx, by, h, w, ts, sp, rdir]) => addForeTree(tx, by, h, w, ts, sp, rdir));

    // Right Framing Forest Grove (x = 1520..1940: varied cascade under Video Preview, towering at x=1830..1940)
    const rightSentinels = [
      [1536, 800, 258, 104, 3203, "fir",    -1],
      [1584, 796, 292, 106, 3209, "spruce", -1],
      [1632, 790, 252, 106, 3217, "young",  -1],
      [1686, 786, 302, 108, 3221, "spruce", -1],
      [1738, 780, 268, 110, 3229, "fir",    -1],
      [1792, 776, 306, 106, 3233, "spruce", -1],
      // Far-right tall framing sentinels
      [1840, 770, 362, 122, 3241, "spruce", -1],
      [1876, 764, 405, 140, 3251, "fir",    -1],
      [1912, 760, 375, 134, 3257, "spruce", -1],
      [1942, 758, 398, 142, 3263, "fir",    -1]
    ];
    rightSentinels.forEach(([tx, by, h, w, ts, sp, rdir]) => addForeTree(tx, by, h, w, ts, sp, rdir));

    // Center foreground conifer skyline across x = 365..1510 (organic clustered groves, varied heights)
    forePinesSvg += placeClusteredTrees(foreFloorCtrl, 365, 1510, 28, {
      minH: 110, maxH: 235, sinkY: 36, seedOff: 2400, fill: pal.pineFore,
      scaleFn: (_x, i) => (i % 4 === 0) ? 1.18 : (i % 3 === 1) ? 0.85 : 1.00
    });

    // Deepest foreground misty grove spanning bottom y = 840..1200 (gives rich depth in unobstructed art!)
    const edgeFloorCtrl = [[0, 995], [380, 1035], [960, 1065], [1540, 1030], [1920, 990]];
    const edgeFloorPath = buildSmoothHillPath(edgeFloorCtrl, 1215, 11.2);
    const edgePinesSvg = placeClusteredTrees(edgeFloorCtrl, -18, 1938, 38, {
      minH: 135, maxH: 265, sinkY: 44, seedOff: 4100, fill: pal.pineEdge,
      scaleFn: (x) => (x < 240 || x > 1680) ? 1.32 : 0.94
    });

    const diamondX = cx + Math.round(r * Math.cos(-44 * Math.PI / 180));
    const diamondY = cy + Math.round(r * Math.sin(-44 * Math.PI / 180));

    const svg = `
      <svg class="eclipse-backdrop-svg ${dimmed ? 'is-dimmed' : ''}" viewBox="0 0 1920 1200" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${pal.sky0}"/>
            <stop offset="22%" stop-color="${pal.sky1}"/>
            <stop offset="46%" stop-color="${pal.sky2}"/>
            <stop offset="70%" stop-color="${pal.sky3}"/>
            <stop offset="100%" stop-color="${pal.sky4}"/>
          </linearGradient>
          <radialGradient id="${uid}_hglow" cx="56%" cy="54%" r="54%">
            <stop offset="0%" stop-color="${pal.horizonGlow}" stop-opacity="${isLight ? '0.46' : '0.32'}"/>
            <stop offset="56%" stop-color="${pal.horizonGlow}" stop-opacity="${isLight ? '0.16' : '0.09'}"/>
            <stop offset="100%" stop-color="${pal.horizonGlow}" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${uid}_neb_band" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${pal.nebulaA}" stop-opacity="0"/>
            <stop offset="28%" stop-color="${pal.nebulaA}" stop-opacity="${isLight ? '0.08' : '0.12'}"/>
            <stop offset="50%" stop-color="${pal.nebulaB}" stop-opacity="${isLight ? '0.12' : '0.18'}"/>
            <stop offset="72%" stop-color="${pal.nebulaA}" stop-opacity="${isLight ? '0.08' : '0.12'}"/>
            <stop offset="100%" stop-color="${pal.nebulaA}" stop-opacity="0"/>
          </linearGradient>
          <radialGradient id="${uid}_co" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${pal.coronaMid}" stop-opacity="${isLight ? '0.32' : '0.28'}"/>
            <stop offset="36%" stop-color="${pal.coronaOuter}" stop-opacity="${isLight ? '0.20' : '0.16'}"/>
            <stop offset="68%" stop-color="${pal.coronaEdge}" stop-opacity="0.05"/>
            <stop offset="100%" stop-color="${pal.coronaEdge}" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="${uid}_cm" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${pal.coronaCore}" stop-opacity="${isLight ? '0.58' : '0.54'}"/>
            <stop offset="46%" stop-color="${pal.coronaMid}" stop-opacity="${isLight ? '0.36' : '0.34'}"/>
            <stop offset="74%" stop-color="${pal.coronaOuter}" stop-opacity="0.11"/>
            <stop offset="100%" stop-color="${pal.coronaOuter}" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="${uid}_ci" cx="50%" cy="50%" r="50%">
            <stop offset="68%" stop-color="#FFFDF8" stop-opacity="${isLight ? '0.84' : '0.78'}"/>
            <stop offset="82%" stop-color="${pal.coronaCore}" stop-opacity="0.48"/>
            <stop offset="100%" stop-color="${pal.coronaMid}" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="${uid}_md" cx="68%" cy="34%" r="72%">
            <stop offset="0%" stop-color="${pal.moonHi}"/>
            <stop offset="56%" stop-color="${pal.moonMid}"/>
            <stop offset="100%" stop-color="${pal.moonCore}"/>
          </radialGradient>
          <clipPath id="${uid}_mclip">
            <circle cx="${cx}" cy="${cy}" r="${r - 1}"/>
          </clipPath>
          <radialGradient id="${uid}_dfl" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.96"/>
            <stop offset="28%" stop-color="${pal.coronaCore}" stop-opacity="0.60"/>
            <stop offset="100%" stop-color="${pal.coronaMid}" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${uid}_flh" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
            <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="${uid}_flv" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
            <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.90"/>
            <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
          </linearGradient>

          <!-- Atmospheric Firewatch Mountain & Mist Gradients -->
          <linearGradient id="${uid}_m1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${pal.m1Top}"/>
            <stop offset="100%" stop-color="${pal.m1Bot}"/>
          </linearGradient>
          <linearGradient id="${uid}_m2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${pal.m2Top}"/>
            <stop offset="100%" stop-color="${pal.m2Bot}"/>
          </linearGradient>
          <linearGradient id="${uid}_m3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${pal.m3Top}"/>
            <stop offset="100%" stop-color="${pal.m3Bot}"/>
          </linearGradient>
          <linearGradient id="${uid}_mist1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${pal.mistFar}" stop-opacity="0"/>
            <stop offset="52%" stop-color="${pal.mistFar}" stop-opacity="${isLight ? '0.38' : '0.32'}"/>
            <stop offset="100%" stop-color="${pal.mistFar}" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="${uid}_vglow_v" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${pal.valleyGlow}" stop-opacity="0"/>
            <stop offset="48%" stop-color="${pal.valleyGlow}" stop-opacity="${isLight ? '0.62' : '0.50'}"/>
            <stop offset="100%" stop-color="${pal.valleyGlow}" stop-opacity="0"/>
          </linearGradient>
          <radialGradient id="${uid}_vglow_r" cx="50%" cy="52%" r="54%">
            <stop offset="0%" stop-color="${pal.valleyGlow}" stop-opacity="${isLight ? '0.46' : '0.38'}"/>
            <stop offset="65%" stop-color="${pal.valleyGlow}" stop-opacity="${isLight ? '0.16' : '0.12'}"/>
            <stop offset="100%" stop-color="${pal.valleyGlow}" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${uid}_mist_inter" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${pal.mistInter}" stop-opacity="0"/>
            <stop offset="50%" stop-color="${pal.mistInter}" stop-opacity="${isLight ? '0.42' : '0.34'}"/>
            <stop offset="100%" stop-color="${pal.mistInter}" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="${uid}_mist_low" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${pal.mistLow}" stop-opacity="0"/>
            <stop offset="52%" stop-color="${pal.mistLow}" stop-opacity="${isLight ? '0.32' : '0.26'}"/>
            <stop offset="100%" stop-color="${pal.mistLow}" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="${uid}_mist_deep" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${pal.mistDeep}" stop-opacity="0"/>
            <stop offset="50%" stop-color="${pal.mistDeep}" stop-opacity="${isLight ? '0.26' : '0.22'}"/>
            <stop offset="100%" stop-color="${pal.mistDeep}" stop-opacity="0"/>
          </linearGradient>
        </defs>

        <!-- 1. Sky & Horizon Atmospheric Glow -->
        <rect x="0" y="0" width="1920" height="860" fill="url(#${uid}_sky)"/>
        <rect x="0" y="0" width="1920" height="780" fill="url(#${uid}_hglow)"/>

        <!-- 2. Soft Feathered Diagonal Galactic Nebula Band -->
        <g transform="rotate(-17 1100 280)">
          <rect x="-250" y="130" width="2600" height="310" fill="url(#${uid}_neb_band)"/>
        </g>

        <!-- 3. Seeded Starfield & Wispy Flat-Vector Sky Clouds -->
        <g>${starsSvg}</g>
        ${cloudsSvg}

        <!-- 4. Upper-Left Eclipsed Moon (cx=230, cy=226, r=116) -->
        <g id="${forHome ? 'home-svg-moon-group' : uid + '_moon'}" class="eclipse-moon-group">
          <circle cx="${cx}" cy="${cy}" r="450" fill="url(#${uid}_co)"/>
          <ellipse cx="${cx}" cy="${cy}" rx="295" ry="152" fill="url(#${uid}_cm)" transform="rotate(-24 ${cx} ${cy})" opacity="0.34"/>
          <ellipse cx="${cx}" cy="${cy}" rx="240" ry="132" fill="url(#${uid}_cm)" transform="rotate(15 ${cx} ${cy})" opacity="0.26"/>
          <circle cx="${cx}" cy="${cy}" r="275" fill="url(#${uid}_cm)"/>
          <circle cx="${cx}" cy="${cy}" r="165" fill="url(#${uid}_ci)"/>
          <circle cx="${cx + 3.8}" cy="${cy - 3.2}" r="${r + 1.5}" fill="#FFF9F0" opacity="0.94"/>
          <circle cx="${cx}" cy="${cy}" r="${r + 1.2}" fill="none" stroke="${pal.coronaMid}" stroke-width="2.2" opacity="0.88"/>
          <circle cx="${cx}" cy="${cy}" r="${r - 1}" fill="url(#${uid}_md)"/>
          <g clip-path="url(#${uid}_mclip)" opacity="0.18">
            <circle cx="${cx - 32}" cy="${cy - 18}" r="44" fill="${pal.moonCore}"/>
            <circle cx="${cx + 28}" cy="${cy + 36}" r="52" fill="${pal.moonCore}"/>
            <circle cx="${cx - 18}" cy="${cy + 42}" r="24" fill="${pal.moonHi}"/>
          </g>
          <g opacity="0.92">
            <circle cx="${diamondX}" cy="${diamondY}" r="48" fill="url(#${uid}_dfl)"/>
            <rect x="${diamondX - 72}" y="${diamondY - 1.1}" width="144" height="2.2" fill="url(#${uid}_flh)"/>
            <rect x="${diamondX - 1.1}" y="${diamondY - 52}" width="2.2" height="104" fill="url(#${uid}_flv)"/>
            <circle cx="${diamondX}" cy="${diamondY}" r="4.2" fill="#FFFFFF"/>
          </g>
        </g>

        <!-- 5. Atmospheric Firewatch Mountains, Mist Ribbons & Multi-Layer Conifer Forest -->
        <g id="${forHome ? 'home-terrain-group' : uid + '_terrain'}" class="eclipse-terrain-group">
          <!-- Distant Non-Snowy Alpine Mountain Massifs -->
          <path d="${m1Path}" fill="url(#${uid}_m1)"/>
          <rect x="0" y="365" width="1920" height="215" fill="url(#${uid}_mist1)"/>
          <path d="${m2Path}" fill="url(#${uid}_m2)"/>
          <rect x="0" y="420" width="1920" height="215" fill="url(#${uid}_mist1)" opacity="0.88"/>

          <!-- Distant Forested Mountain Ridge (Continuous Conifer Canopy) -->
          <path d="${r3ForestedPath}" fill="url(#${uid}_m3)"/>

          <!-- Luminous Accent-Tuned Valley Mist Glow Behind Mid-Ground Forest -->
          <rect x="0" y="440" width="1920" height="265" fill="url(#${uid}_vglow_v)"/>
          <ellipse cx="950" cy="542" rx="920" ry="168" fill="url(#${uid}_vglow_r)"/>

          <!-- Mid-Ground Pine Forest Valley (Two Overlapping Organic Canopy Layers) -->
          <path d="${buildSmoothHillPath(midBackCtrl, 960, 5.2)}" fill="${pal.pineMidBack}"/>
          <g>${midBackPines}</g>
          <path d="${buildSmoothHillPath(midMainCtrl, 980, 7.1)}" fill="${pal.pineMid}"/>
          <g>${midMainPines}</g>

          <!-- Soft Inter-Forest Mist Ribbon -->
          <rect x="0" y="545" width="1920" height="205" fill="url(#${uid}_mist_inter)"/>

          <!-- Near-Midground Rolling Pine Slope -->
          <path d="${buildSmoothHillPath(nearCtrl, 1050, 8.3)}" fill="${pal.pineNear}"/>
          <g>${nearPinesSvg}</g>

          <!-- Foreground Valley Mist Veil -->
          <rect x="0" y="640" width="1920" height="195" fill="url(#${uid}_mist_low)"/>

          <!-- Tall Framing Foreground Pine Forest & Conifer Floor -->
          <g>${foreRimPinesSvg}</g>
          <path d="${foreFloorPath}" fill="${pal.pineFore}"/>
          <g>${forePinesSvg}</g>

          <!-- Subtle Lower Misty Understory & Bottom Silhouette Edge -->
          <rect x="0" y="830" width="1920" height="225" fill="url(#${uid}_mist_deep)"/>
          <path d="${edgeFloorPath}" fill="${pal.pineEdge}"/>
          <g>${edgePinesSvg}</g>
        </g>
      </svg>
    `;

    return `
      <div class="screen-backdrop ${dimmed ? 'is-dimmed-backdrop' : 'is-home-backdrop'}">
        ${svg}
        ${dimmed ? `<div class="eclipse-dim-veil"></div>` : `<div class="home-eclipse-vignette"></div>`}
      </div>
    `;
  }

  function crescentSvg(size = 32, color = "var(--corona)") {
    return `<svg width="${size}" height="${size}" viewBox="0 0 34 34" fill="none" style="flex-shrink:0;">
      <path d="M24 4.5A13.5 13.5 0 1 0 24 29.5 10.5 10.5 0 1 1 24 4.5Z" fill="${color}" fill-rule="evenodd"/>
    </svg>`;
  }

  function searchIconSvg(size = 18) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
      <circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>
    </svg>`;
  }

  function batterySvg(pct = 84) {
    const fillW = Math.round(18 * Math.min(pct, 100) / 100);
    return `<svg width="28" height="16" viewBox="0 0 30 18" fill="none">
      <rect x="1" y="1" width="24" height="16" rx="4" stroke="currentColor" stroke-width="2"/>
      <rect x="4" y="4" width="${fillW}" height="10" rx="2" fill="currentColor"/>
      <rect x="27" y="6" width="2.5" height="6" rx="1" fill="currentColor"/>
    </svg>`;
  }

  function padSvg(size = 18) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="2" y="6" width="20" height="12" rx="6"/>
      <path d="M7 10v4M5 12h4M15.5 11h.01M17.5 13h.01"/>
    </svg>`;
  }

  // Controller button label mapping honoring ControllerType & SwapPadButtons
  function padGlyphs(settings, activePadType = "Xbox") {
    const mode = (settings && settings.ControllerType) || "Automatic";
    const eff = mode === "Automatic" ? activePadType : mode;
    const swap = !!(settings && settings.SwapPadButtons);

    if (eff === "PlayStation") {
      return {
        confirm: swap ? "○" : "×",
        back: swap ? "×" : "○",
        west: swap ? "△" : "□",
        north: swap ? "□" : "△",
        southRaw: "×", eastRaw: "○", westRaw: "□", northRaw: "△",
        l1: "L1", r1: "R1", l2: "L2", r2: "R2",
        select: "Share", start: "Options"
      };
    }
    if (eff === "Nintendo") {
      return {
        confirm: swap ? "A" : "B",
        back: swap ? "B" : "A",
        west: swap ? "X" : "Y",
        north: swap ? "Y" : "X",
        southRaw: "B", eastRaw: "A", westRaw: "Y", northRaw: "X",
        l1: "L", r1: "R", l2: "ZL", r2: "ZR",
        select: "-", start: "+"
      };
    }
    return {
      confirm: swap ? "B" : "A",
      back: swap ? "A" : "B",
      west: swap ? "Y" : "X",
      north: swap ? "X" : "Y",
      southRaw: "A", eastRaw: "B", westRaw: "X", northRaw: "Y",
      l1: "LB", r1: "RB", l2: "LT", r2: "RT",
      select: "Select", start: "Start"
    };
  }

  function planetSphere(place = 0, size = 24) {
    if (place === -1) {
      const uid = nextUid("lr");
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;flex-shrink:0;">
        <defs>
          <radialGradient id="${uid}" cx="35%" cy="32%" r="70%">
            <stop offset="0%" stop-color="#F6E7D8"/>
            <stop offset="52%" stop-color="#A78BFA"/>
            <stop offset="100%" stop-color="#2E1B5B"/>
          </radialGradient>
        </defs>
        <circle cx="12" cy="12" r="8.2" fill="url(#${uid})"/>
        <ellipse cx="12" cy="12" rx="11" ry="3.3" fill="none" stroke="#F3C9D2" stroke-width="1.3" transform="rotate(-18 12 12)" opacity="0.85"/>
      </svg>`;
    }
    const p = window.PilotData.PLANETS[((place % 8) + 8) % 8];
    const uid = nextUid("ps");
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;flex-shrink:0;filter:drop-shadow(0 0 6px ${p.mid}55);">
      <defs>
        <radialGradient id="${uid}" cx="32%" cy="30%" r="72%">
          <stop offset="0%" stop-color="${p.light}"/>
          <stop offset="52%" stop-color="${p.mid}"/>
          <stop offset="100%" stop-color="${p.shade}"/>
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="10.2" fill="url(#${uid})" stroke="rgba(255,255,255,0.16)" stroke-width="0.6"/>
    </svg>`;
  }

  function libretroMark(size = 20, ink = "#B9BED0", cut = "#0F121D") {
    const alien = "M1 1.5h1v1h-1zM9 1.5h1v1h-1zM2 2.5h1v1h-1zM8 2.5h1v1h-1zM2 3.5h7v1h-7zM1 4.5h2v1h-2zM4 4.5h3v1h-3zM8 4.5h2v1h-2zM1 5.5h9v1h-9zM2 6.5h2v1h-2zM7 6.5h2v1h-2zM2 7.5h1v1h-1zM8 7.5h1v1h-1zM1 8.5h2v1h-2zM8 8.5h2v1h-2z";
    return `<svg width="${size}" height="${size}" viewBox="0 0 11 11" style="display:inline-block;vertical-align:middle;flex-shrink:0;">
      <path d="M1.6 0h7.8a1.6 1.6 0 0 1 1.6 1.6v7.8a1.6 1.6 0 0 1-1.6 1.6h-7.8a1.6 1.6 0 0 1-1.6-1.6v-7.8a1.6 1.6 0 0 1 1.6-1.6z" fill="${ink}"/>
      <path d="${alien}" fill="${cut}"/>
    </svg>`;
  }

  function coreSymbolSpec(coreName) {
    const k = String(coreName || "").trim().replace(/\s*\(rust\)$/i, "").replace(/rt$/i, "").toLowerCase();
    const table = {
      moon:     { kind: "moon",     color: "#E8ECF4" },
      mercury:  { kind: "mercury",  color: "#7FA6D9" },
      venus:    { kind: "venus",    color: "#E8B34B" },
      mars:     { kind: "mars",     color: "#EE5D4B" },
      jupiter:  { kind: "jupiter",  color: "#58C48A" },
      uranus:   { kind: "uranus",   color: "#63B8E8" },
      endou:    { kind: "shard",    color: "#4FD19B" },
      nephrite: { kind: "shard",    color: "#7ED957" },
      jadeite:  { kind: "shard",    color: "#45C49E" },
      zoisite:  { kind: "shard",    color: "#A98DF7" },
      kunzite:  { kind: "shard",    color: "#E882C8" },
      diamond:  { kind: "gem",      color: "#8FD8FF" },
      sapphire: { kind: "gem",      color: "#5C8DFF" },
    };
    if (table[k]) return table[k];
    if (k) return { kind: "libretro", color: "" };
    return null;
  }

  function coreSymbolSvg(coreName, size = 13, fallbackInk = "#B9BED0", cutInk = "#0D101B") {
    const spec = coreSymbolSpec(coreName);
    if (!spec) return "";
    if (spec.kind === "libretro") {
      return libretroMark(size, fallbackInk, cutInk);
    }
    const paths = {
      moon:    "M15 3.5a8.5 8.5 0 1 0 0 17a7 7 0 1 1 0-17z",
      mercury: "M8 3a4 4 0 0 0 8 0M12 6.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9M12 15.5V22M9 19h6",
      venus:   "M12 3a5 5 0 1 0 0 10a5 5 0 1 0 0-10M12 13v9M8.5 18.5h7",
      mars:    "M10 9a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11M14 10l6-6M15 4h5v5",
      jupiter: "M6 8.5a4 4 0 1 1 6 3.5V19M5 15.5h12M15 5v14",
      uranus:  "M7 5v11M17 5v11M7 10.5h10M12 5v7M12 12a3.2 3.2 0 1 0 0 6.4a3.2 3.2 0 1 0 0-6.4",
      shard:   "M12 3l3.5 17h-7zM6 10l2 10M18 9l-2 11",
      gem:     "M4 9l3.5-4.5h9L20 9l-8 11zM4 9h16",
    };
    const d = paths[spec.kind];
    if (!d) return "";
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${spec.color || fallbackInk}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;flex-shrink:0;"><path d="${d}"/></svg>`;
  }

  function coreWithSymbol(coreName, size = 13, opts = {}) {
    const label = opts.upper ? String(coreName || "").toUpperCase() : String(coreName || "");
    const suffix = opts.suffix ? String(opts.suffix) : "";
    const sym = coreSymbolSvg(coreName, size, opts.fallbackInk || "currentColor", opts.cutInk || "#0D101B");
    return `<span style="display:inline-flex;align-items:center;gap:${opts.gap || 5}px;vertical-align:middle;"><span>${escHtml(label)}</span>${sym}${suffix ? `<span>${escHtml(suffix)}</span>` : ""}</span>`;
  }

  function hasToolAttention(state) {
    if (!state || !state.systems || !state.games) return false;
    const coreAttn = state.systems.some(sys =>
      sys.cores.some(c => (c.hasUpdate && c.status === "Installed") || (c.status === "Installed" && !c.approved)) ||
      sys.firmware.some(f => f.required && f.status === "Missing required")
    );
    const pkgAttn = state.games.some(g => g.pkg && (g.pkg.status === "changed" || g.pkg.status === "missing"));
    return coreAttn || pkgAttn;
  }

  function renderStatusPill(state) {
    const g = padGlyphs(state.settings, state.pad.type);
    const padConnected = state.pad.connected;
    const p1Slot = state.playerSlots && state.playerSlots.find(s => s.seat === 1 && s.connected);
    const padLabel = padConnected
      ? `P1 · ${state.pad.type}`
      : (p1Slot ? `KB · Seat 1` : "KB+Mouse");
    const padDotColor = padConnected ? "#45C49E" : "#F6E7D8";
    const sJob = state.tools && state.tools.scrapeJob;
    const onScraperPage = state.route.screen === "tools" && state.tools.activeTool === "scraper";
    const showBgScrape = sJob && (sJob.active || sJob.paused) && !onScraperPage;

    return `
      <div class="ec-status-pill">
        ${showBgScrape ? `
          <button type="button" id="hdr-scrape-pill" class="ec-scrape-pill clickable" data-action="open-tool" data-tool="scraper" title="Open Live Scraper Monitor">
            <span class="scrape-pulse-dot" style="${sJob.paused ? 'animation:none;opacity:0.5;' : ''}"></span>
            <span>${sJob.paused ? "Paused" : "Scraping"} ${sJob.done}/${sJob.total} · ${state.scraperQuota.threads}T</span>
          </button>
        ` : ""}
        <button type="button" class="ec-search-trigger clickable" data-action="open-overlay" data-overlay="search">
          ${searchIconSvg(16)}
          <span>Search</span>
          <span class="ec-search-kbd">${g.select} /</span>
        </button>
        <button type="button" class="ec-pad-pill clickable" data-action="open-overlay" data-overlay="home-card" title="Open Quick Menu (Start / M)">
          <span style="width:8px;height:8px;border-radius:50%;background:${padDotColor};box-shadow:0 0 8px ${padDotColor};"></span>
          ${padSvg(17)}
          <span>${escHtml(padLabel)}</span>
        </button>
        <div class="ec-status-metric">${batterySvg(84)}<span class="mono" style="font-size:15px;">84%</span></div>
        <div class="ec-status-clock" id="live-clock">${escHtml(state.clockStr || "9:41 PM")}</div>
      </div>
    `;
  }

  function renderHeader(state) {
    const activeSection = state.route.screen;
    const g = padGlyphs(state.settings, state.pad.type);
    const attn = hasToolAttention(state);
    const sections = [
      { key: "home", label: "Home" },
      { key: "library", label: "Library" },
      { key: "collections", label: "Collections" },
      { key: "settings", label: "Settings & Tools", attn }
    ];

    const breadcrumb = state.route.breadcrumb;
    let leftHtml = "";
    if (breadcrumb && breadcrumb.length > 0) {
      leftHtml = `
        <div class="ec-header-left">
          <button type="button" class="ec-brand clickable" data-action="nav" data-screen="home" title="Return Home">
            ${crescentSvg(34)}<span class="ec-brand-name">EmuSen</span>
          </button>
          <div class="ec-breadcrumb">
            ${breadcrumb.map((part, idx) =>
              idx < breadcrumb.length - 1
                ? `<button type="button" class="bc-parent clickable" data-action="crumb" data-idx="${idx}">${escHtml(part)}</button><span class="bc-sep">/</span>`
                : `<span class="bc-current">${escHtml(part)}</span>`
            ).join("")}
          </div>
        </div>
      `;
    } else {
      leftHtml = `
        <div class="ec-header-left">
          <button type="button" class="ec-brand clickable" data-action="nav" data-screen="home">
            ${crescentSvg(34)}<span class="ec-brand-name">EmuSen</span>
          </button>
          <nav class="ec-nav" aria-label="Main Sections">
            ${sections.map(s => `
              <button type="button" class="ec-nav-item clickable ${s.key === activeSection ? 'active' : ''}" data-action="nav" data-screen="${s.key}">
                ${escHtml(s.label)}${s.attn ? `<span class="tool-attn-dot" title="Core updates, approvals, or firmware attention"></span>` : ""}
              </button>
            `).join("")}
            <span class="ec-nav-hint">${g.l1} / ${g.r1}</span>
          </nav>
        </div>
      `;
    }

    return `
      <header class="ec-header">
        ${leftHtml}
        ${renderStatusPill(state)}
      </header>
    `;
  }

  function renderFooter(state, items, rightHtml = "") {
    const g = padGlyphs(state.settings, state.pad.type);
    const mapKey = (k) => {
      if (k === "CONFIRM") return g.confirm;
      if (k === "BACK") return g.back;
      if (k === "WEST") return g.west;
      if (k === "NORTH") return g.north;
      if (k === "LB / RB") return `${g.l1} / ${g.r1}`;
      if (k === "LT / RT") return `${g.l2} / ${g.r2}`;
      if (k === "Start") return g.start;
      if (k === "Select") return g.select;
      return k;
    };
    return `
      <footer class="ec-footer">
        <div class="ec-help-list">
          ${items.map(it => {
            const labelKey = mapKey(it.key);
            const gClass = it.primary ? "pad-glyph dark-on-light" : (it.pill || labelKey.length > 2 ? "pad-glyph pill-key" : "pad-glyph light-ring");
            const attrs = it.action ? `data-action="${it.action}" ${it.arg ? `data-arg="${it.arg}"` : ""}` : "";
            return `
              <button type="button" class="ec-help-item ${it.action ? "clickable" : ""}" ${attrs}>
                <span class="${gClass}">${labelKey}</span>
                <span>${it.label}</span>
              </button>
            `;
          }).join("")}
        </div>
        ${rightHtml ? `<div class="ec-footer-right">${rightHtml}</div>` : ""}
      </footer>
    `;
  }

  function sceneMotifSvg(g, w, h, uid) {
    const cx = w * 0.52;
    const cy = h * 0.45;
    switch (g.theme) {
      case "time":
        return `
          <circle cx="${cx}" cy="${cy}" r="${Math.min(w,h)*0.34}" fill="none" stroke="${g.accent}" stroke-width="3" opacity="0.55" stroke-dasharray="10 6"/>
          <circle cx="${cx}" cy="${cy}" r="${Math.min(w,h)*0.24}" fill="url(#glow_${uid})" opacity="0.75"/>
          <polygon points="${cx},${cy-h*0.26} ${cx+w*0.09},${cy} ${cx},${cy+h*0.26} ${cx-w*0.09},${cy}" fill="${g.c3}" opacity="0.85"/>
          <path d="M0 ${h*0.76} Q${w*0.3} ${h*0.58} ${w*0.65} ${h*0.72} T${w} ${h*0.64} L${w} ${h} L0 ${h} Z" fill="${g.c1}" opacity="0.92"/>
        `;
      case "gothic":
        return `
          <circle cx="${w*0.68}" cy="${h*0.28}" r="${Math.min(w,h)*0.18}" fill="#F6E7D8" opacity="0.86"/>
          <circle cx="${w*0.68}" cy="${h*0.28}" r="${Math.min(w,h)*0.28}" fill="${g.c2}" opacity="0.32"/>
          <path d="M${w*0.14} ${h} L${w*0.14} ${h*0.42} L${w*0.20} ${h*0.32} L${w*0.26} ${h*0.42} L${w*0.26} ${h*0.56} L${w*0.42} ${h*0.56} L${w*0.42} ${h*0.26} L${w*0.49} ${h*0.15} L${w*0.56} ${h*0.26} L${w*0.56} ${h*0.52} L${w*0.72} ${h*0.52} L${w*0.72} ${h*0.36} L${w*0.80} ${h*0.44} L${w*0.80} ${h} Z" fill="#0B0614"/>
        `;
      case "mako":
        return `
          <circle cx="${w*0.55}" cy="${h*0.32}" r="${Math.min(w,h)*0.32}" fill="url(#glow_${uid})" opacity="0.65"/>
          <rect x="${w*0.45}" y="${h*0.20}" width="${w*0.10}" height="${h*0.68}" fill="#091318"/>
          <rect x="${w*0.22}" y="${h*0.46}" width="${w*0.56}" height="${h*0.42}" fill="#0C1920"/>
          <rect x="${w*0.48}" y="${h*0.28}" width="${w*0.04}" height="${h*0.5}" fill="${g.accent}" opacity="0.8"/>
          <path d="M${w*0.62} ${h*0.18} L${w*0.65} ${h*0.72} L${w*0.60} ${h*0.72} Z" fill="#94A3B8"/>
        `;
      case "racing":
        return `
          <path d="M0 ${h*0.62} L${w} ${h*0.62} L${w} ${h} L0 ${h} Z" fill="#1C2333"/>
          <polygon points="${w*0.38},${h*0.62} ${w*0.62},${h*0.62} ${w*0.92},${h} ${w*0.08},${h}" fill="#2E364D"/>
          <line x1="${w*0.5}" y1="${h*0.62}" x2="${w*0.5}" y2="${h}" stroke="#FACC15" stroke-width="4" stroke-dasharray="14 10"/>
          <circle cx="${w*0.5}" cy="${h*0.35}" r="${Math.min(w,h)*0.24}" fill="${g.c3}" opacity="0.9"/>
        `;
      case "desert":
        return `
          <circle cx="${w*0.45}" cy="${h*0.32}" r="${Math.min(w,h)*0.22}" fill="${g.c3}" opacity="0.85"/>
          <path d="M0 ${h*0.70} Q${w*0.35} ${h*0.58} ${w*0.7} ${h*0.68} T${w} ${h*0.65} L${w} ${h} L0 ${h} Z" fill="#2A1724"/>
          <path d="M${w*0.35} ${h*0.40} L${w*0.62} ${h*0.28} L${w*0.56} ${h*0.42} L${w*0.74} ${h*0.46} L${w*0.52} ${h*0.48} L${w*0.44} ${h*0.60} Z" fill="#09070D"/>
        `;
      case "speed":
        return `
          <circle cx="${cx}" cy="${cy}" r="${Math.min(w,h)*0.28}" fill="none" stroke="${g.c3}" stroke-width="8"/>
          <circle cx="${cx}" cy="${cy}" r="${Math.min(w,h)*0.20}" fill="${g.c2}" opacity="0.7"/>
          <rect x="0" y="${h*0.75}" width="${w}" height="${h*0.25}" fill="#1E3A1E"/>
          <rect x="0" y="${h*0.75}" width="${w}" height="${h*0.06}" fill="#22C55E"/>
        `;
      default:
        return `
          <circle cx="${w*0.62}" cy="${h*0.36}" r="${Math.min(w,h)*0.28}" fill="url(#glow_${uid})" opacity="0.85"/>
          <circle cx="${w*0.62}" cy="${h*0.36}" r="${Math.min(w,h)*0.16}" fill="${g.c2}" opacity="0.72"/>
          <ellipse cx="${w*0.62}" cy="${h*0.36}" rx="${Math.min(w,h)*0.28}" ry="${Math.min(w,h)*0.07}" fill="none" stroke="${g.accent}" stroke-width="2.5" opacity="0.75" transform="rotate(-14 ${w*0.62} ${h*0.36})"/>
          <path d="M0 ${h*0.74} L${w*0.25} ${h*0.56} L${w*0.46} ${h*0.68} L${w*0.72} ${h*0.50} L${w} ${h*0.66} L${w} ${h} L0 ${h} Z" fill="#060913" opacity="0.92"/>
          <circle cx="${w*0.22}" cy="${h*0.24}" r="2.2" fill="#FFF"/>
          <circle cx="${w*0.38}" cy="${h*0.18}" r="1.8" fill="#FFF"/>
          <circle cx="${w*0.82}" cy="${h*0.20}" r="2.4" fill="${g.accent}"/>
        `;
    }
  }

  function escHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // Real scraped artwork wrapper with seamless inline SVG fallback on error
  function realImgWrap(src, fallbackHtml, styleStr = "", imgStyle = "width:100%;height:100%;object-fit:cover;display:block;") {
    return `
      <div style="position:relative;${styleStr}">
        <img src="${escHtml(src)}" alt="" style="${imgStyle}" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';">
        <div style="display:none;width:100%;height:100%;">${fallbackHtml}</div>
      </div>
    `;
  }

  function renderCover2D(game, w = 220, h = 290, opts = {}) {
    const uid = nextUid("cov");
    const spineColor = game.consoleShort === "PS1" || game.consoleShort === "PS2" ? "#11131A" : game.consoleShort === "Genesis" ? "#161B26" : "#1D2233";
    const words = game.title.split(":")[0];
    const sub = game.title.includes(":") ? game.title.split(":")[1].trim() : game.tagline;
    const compact = opts.compact || w < 90;
    const titleStr = words.length > 17 ? words.slice(0, 16) + "…" : words;
    const titleFont = titleStr.length > 13 ? Math.max(11, Math.round(w * 0.068)) : Math.max(12, Math.round(w * 0.079));
    const subStr = sub.length > 22 ? sub.slice(0, 21) + "…" : sub;
    const sizeAttr = opts.fluid ? `width="100%" height="100%" preserveAspectRatio="xMidYMid slice"` : `width="${w}" height="${h}"`;
    const svgHtml = `
      <svg ${sizeAttr} viewBox="0 0 ${w} ${h}" style="display:block;border-radius:${opts.radius ?? 14}px;">
        <defs>
          <linearGradient id="bg_${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${game.c1}"/>
            <stop offset="58%" stop-color="${game.c2}"/>
            <stop offset="100%" stop-color="#090B12"/>
          </linearGradient>
          <radialGradient id="glow_${uid}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${game.accent}" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="${game.c2}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="${w}" height="${h}" fill="url(#bg_${uid})"/>
        ${sceneMotifSvg(game, w, h, uid)}
        ${compact ? `
          <rect x="0" y="0" width="${w*0.16}" height="${h}" fill="${spineColor}" opacity="0.92"/>
          <rect x="${w*0.16}" y="0" width="1.5" height="${h}" fill="${game.accent}" opacity="0.8"/>
          <rect x="0.5" y="0.5" width="${w-1}" height="${h-1}" rx="${opts.radius ?? 14}" fill="none" stroke="rgba(255,255,255,0.18)"/>
        ` : `
          <rect x="0" y="0" width="${w*0.12}" height="${h}" fill="${spineColor}" opacity="0.94"/>
          <rect x="${w*0.12}" y="0" width="2" height="${h}" fill="${game.accent}" opacity="0.75"/>
          <text x="${w*0.06}" y="${h*0.5}" fill="#F4F1EC" font-family="JetBrains Mono" font-size="${Math.max(10, Math.round(w*0.05))}" font-weight="700" text-anchor="middle" transform="rotate(-90 ${w*0.06} ${h*0.5})" letter-spacing="1.5">${escHtml(game.consoleShort.toUpperCase())}</text>
          <rect x="${w*0.12}" y="${h*0.64}" width="${w*0.88}" height="${h*0.36}" fill="rgba(5,6,11,0.62)"/>
          <text x="${w*0.18}" y="${h*0.77}" fill="#FFFFFF" font-family="Sora" font-weight="700" font-size="${titleFont}" letter-spacing="-0.02em">${escHtml(titleStr)}</text>
          <text x="${w*0.18}" y="${h*0.87}" fill="${game.accent}" font-family="Sora" font-weight="600" font-size="${Math.max(8.5, Math.round(w*0.038))}" letter-spacing="0.04em">${escHtml(subStr.toUpperCase())}</text>
          <text x="${w*0.92}" y="${h*0.94}" fill="rgba(246,231,216,0.62)" font-family="JetBrains Mono" font-size="${Math.max(7.5, Math.round(w*0.036))}" font-weight="700" text-anchor="end">${game.year}</text>
          <rect x="0.5" y="0.5" width="${w-1}" height="${h-1}" rx="${opts.radius ?? 14}" fill="none" stroke="rgba(255,255,255,0.16)"/>
        `}
      </svg>
    `;
    if (game.realMedia && game.realMedia.cover) {
      if (opts.naturalBleed) {
        const rPx = opts.radius ?? 0;
        const boxStyle = `width:100%;height:100%;border-radius:${rPx}px;overflow:hidden;background:linear-gradient(145deg, ${game.c1}, #07080F);`;
        return `
          <div style="position:relative;${boxStyle}">
            <img src="${escHtml(game.realMedia.cover)}" alt="${escHtml(game.title)}" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:${rPx}px;" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';">
            <div style="display:none;width:100%;height:100%;">${svgHtml}</div>
          </div>
        `;
      }
      const boxStyle = opts.fluid
        ? `width:100%;height:100%;border-radius:${opts.radius ?? 14}px;overflow:hidden;background:linear-gradient(145deg, ${game.c1}, #07080F);`
        : `width:${w}px;height:${h}px;border-radius:${opts.radius ?? 14}px;overflow:hidden;background:linear-gradient(145deg, ${game.c1}, #07080F);flex-shrink:0;`;
      const pad = w < 90 ? "2px" : "8px";
      return `
        <div style="position:relative;${boxStyle}">
          <img src="${escHtml(game.realMedia.cover)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(16px) brightness(0.42);transform:scale(1.22);" onerror="this.style.display='none';">
          <img src="${escHtml(game.realMedia.cover)}" alt="${escHtml(game.title)}" style="position:relative;z-index:1;width:100%;height:100%;object-fit:contain;padding:${pad};display:block;filter:drop-shadow(0 8px 18px rgba(0,0,0,0.75));" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';">
          <div style="display:none;position:relative;z-index:1;width:100%;height:100%;">${svgHtml}</div>
        </div>
      `;
    }
    return svgHtml;
  }

  function renderBox3D(game, w = 220, h = 270, opts = {}) {
    const spineW = Math.round(w * 0.16);
    const frontW = w - spineW - 8;
    const frontH = h - 14;
    const uid = nextUid("b3d");
    const words = game.title.split(":")[0];
    const compact = opts.compact || w < 120;
    const titleStr = words.length > 16 ? words.slice(0, 15) + "…" : words;
    const fontSz = titleStr.length > 13 ? Math.max(10, Math.round(frontW * 0.072)) : Math.max(11, Math.round(frontW * 0.085));
    const svgHtml = `
      <div style="position:relative;width:${w}px;height:${h}px;filter:drop-shadow(0 18px 28px rgba(0,0,0,0.72));flex-shrink:0;">
        <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;">
          <defs>
            <linearGradient id="front_${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${game.c1}"/>
              <stop offset="60%" stop-color="${game.c2}"/>
              <stop offset="100%" stop-color="#07080F"/>
            </linearGradient>
            <radialGradient id="glow_${uid}" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="${game.accent}" stop-opacity="0.9"/>
              <stop offset="100%" stop-color="${game.c2}" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="sheen_${uid}" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stop-color="rgba(255,255,255,0.22)"/>
              <stop offset="45%" stop-color="rgba(255,255,255,0.03)"/>
              <stop offset="100%" stop-color="rgba(255,255,255,0.08)"/>
            </linearGradient>
          </defs>
          <polygon points="${spineW},8 ${w-8},0 ${w-4},10 ${spineW},16" fill="#2A3045"/>
          <polygon points="4,14 ${spineW},8 ${spineW},${h-6} 4,${h-12}" fill="#121521" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>
          ${compact ? "" : `<text x="${spineW*0.54}" y="${h*0.52}" fill="#F6E7D8" font-family="Sora" font-size="${Math.max(8, Math.round(w*0.048))}" font-weight="600" text-anchor="middle" transform="rotate(-90 ${spineW*0.54} ${h*0.52})">${escHtml(words.slice(0,16))}</text>`}
          <g transform="translate(${spineW}, 8)">
            <clipPath id="clip_${uid}">
              <polygon points="0,0 ${frontW},6 ${frontW},${frontH-4} 0,${frontH}"/>
            </clipPath>
            <g clip-path="url(#clip_${uid})">
              <rect width="${frontW}" height="${frontH}" fill="url(#front_${uid})"/>
              ${sceneMotifSvg(game, frontW, frontH, uid)}
              ${compact ? "" : `
                <rect x="0" y="${frontH*0.64}" width="${frontW}" height="${frontH*0.36}" fill="rgba(5,6,11,0.58)"/>
                <text x="12" y="${frontH*0.79}" fill="#FFF" font-family="Sora" font-weight="700" font-size="${fontSz}">${escHtml(titleStr)}</text>
                <text x="12" y="${frontH*0.89}" fill="${game.accent}" font-family="JetBrains Mono" font-weight="700" font-size="${Math.max(8, Math.round(frontW*0.052))}">${escHtml(game.consoleShort)} · ${game.year}</text>
              `}
              <rect width="${frontW}" height="${frontH}" fill="url(#sheen_${uid})"/>
            </g>
            <polygon points="0,0 ${frontW},6 ${frontW},${frontH-4} 0,${frontH}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/>
          </g>
        </svg>
      </div>
    `;
    if (game.realMedia && game.realMedia.box3d) {
      return realImgWrap(
        game.realMedia.box3d,
        svgHtml,
        `width:${w}px;height:${h}px;flex-shrink:0;filter:drop-shadow(0 18px 28px rgba(0,0,0,0.78));`,
        "width:100%;height:100%;object-fit:contain;display:block;"
      );
    }
    return svgHtml;
  }

  function renderMarquee(game, size = 34) {
    const main = game.title.split(":")[0].toUpperCase();
    const sub = game.title.includes(":") ? game.title.split(":")[1].trim().toUpperCase() : "";
    const textHtml = `
      <div style="display:inline-flex;flex-direction:column;gap:4px;">
        <div style="font-size:${size}px;font-weight:700;letter-spacing:-0.02em;line-height:1.02;background:linear-gradient(180deg, #FFFFFF 20%, ${game.accent} 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 4px 16px rgba(0,0,0,0.65));">${escHtml(main)}</div>
        ${sub ? `<div style="font-size:${Math.max(11, Math.round(size*0.35))}px;font-weight:600;letter-spacing:0.20em;color:var(--rose);text-shadow:0 2px 10px rgba(0,0,0,0.6);">${escHtml(sub)}</div>` : ""}
      </div>
    `;
    if (game.realMedia && game.realMedia.marquee) {
      const h = Math.max(46, Math.round(size * 2.1));
      const maxW = Math.round(size * 11);
      return `
        <div style="display:inline-flex;align-items:center;max-width:${maxW}px;max-height:${h}px;">
          <img src="${escHtml(game.realMedia.marquee)}" alt="${escHtml(game.title)}" style="max-width:${maxW}px;max-height:${h}px;width:auto;height:auto;object-fit:contain;display:block;filter:drop-shadow(0 0 10px rgba(246,231,216,0.30)) drop-shadow(0 6px 18px rgba(0,0,0,0.92));" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';">
          <div style="display:none;">${textHtml}</div>
        </div>
      `;
    }
    return textHtml;
  }

  function renderConsoleSlice(sys, w = 378, h = 548) {
    const id = sys && sys.id ? String(sys.id).toLowerCase() : "nes";
    const uid = nextUid("cslice");
    const scenes = {
      all:       { g1: "#14293A", g2: "#5B2E68", g3: "#0B1628", hi: "#F6E7D8", fg: "#45C49E", tag: "EVERY INDEXED TITLE", motif: "all" },
      nes:       { g1: "#183B1F", g2: "#E6B978", g3: "#0F1C14", hi: "#F6D34A", fg: "#5DBB48", tag: "HYRULE OVERWORLD", motif: "zelda" },
      snes:      { g1: "#12301C", g2: "#276B35", g3: "#09180D", hi: "#F7C948", fg: "#8C5225", tag: "JUNGLE HIJINXS", motif: "dkc" },
      gb:        { g1: "#E4ECE0", g2: "#A9BE9E", g3: "#5C7354", hi: "#2D3D2B", fg: "#3F543B", tag: "GREEN GREENS", motif: "kirby" },
      gbc:       { g1: "#3EC7C2", g2: "#7DF0DE", g3: "#185E63", hi: "#FFCC33", fg: "#8C3B2B", tag: "MUSIC BOX WORLD", motif: "wario" },
      n64:       { g1: "#0C163B", g2: "#1B3F8A", g3: "#070B1E", hi: "#52FF8F", fg: "#9EB4E0", tag: "CORNERIA SKIES", motif: "starfox" },
      sms:       { g1: "#25D8F5", g2: "#1684D9", g3: "#092D5C", hi: "#FFD14D", fg: "#3CC94F", tag: "MONSTER COAST", motif: "wb3" },
      sg1000:    { g1: "#176E2E", g2: "#2BA84A", g3: "#0C3817", hi: "#6CD9FF", fg: "#F5DA58", tag: "FLICKY GARDEN", motif: "flicky" },
      md:        { g1: "#1D8040", g2: "#17B8B8", g3: "#0B2942", hi: "#FFD93D", fg: "#2E6CFF", tag: "ANGEL ISLAND", motif: "sonic3" },
      mcd:       { g1: "#1C5A4C", g2: "#4B97B8", g3: "#12213B", hi: "#F7E29C", fg: "#A7B9CE", tag: "BURG SHRINE", motif: "lunar" },
      "32x":     { g1: "#2E6BE6", g2: "#8CC4FF", g3: "#282C3D", hi: "#FF3B3B", fg: "#F6C945", tag: "HIGHLAND CIRCUIT", motif: "vr32x" },
      saturn:    { g1: "#2E40B8", g2: "#6EE7B7", g3: "#191547", hi: "#FFE066", fg: "#B67CFF", tag: "SPRING VALLEY", motif: "nights" },
      dreamcast: { g1: "#338BFF", g2: "#8AD4FF", g3: "#23293A", hi: "#FFD426", fg: "#33DF5E", tag: "COAST HIGHWAY", motif: "taxi" },
      psx:       { g1: "#B68CF7", g2: "#73D26B", g3: "#2D235C", hi: "#F7C443", fg: "#9254DE", tag: "ARTISANS REALM", motif: "spyro" },
      ps2:       { g1: "#2E659E", g2: "#74C7B8", g3: "#122238", hi: "#FFD770", fg: "#A974E8", tag: "KILIKA FOREST", motif: "ffx" },
      gba:       { g1: "#7B5B82", g2: "#C2A2B8", g3: "#2B1E3D", hi: "#FF9F1C", fg: "#39C66B", tag: "CRATERIA RIDGE", motif: "metroid" },
      gc:        { g1: "#4B732B", g2: "#87B54A", g3: "#1B2E12", hi: "#FF5A4E", fg: "#DDE8F0", tag: "IMPACT SITE", motif: "pikmin" },
    };
    const sc = scenes[id] || scenes.nes;
    let bodySvg = "";
    switch (sc.motif) {
      case "zelda":
        bodySvg = `
          <rect x="0" y="0" width="${w}" height="${h*0.24}" fill="#44A832"/>
          <rect x="0" y="${h*0.24}" width="${w}" height="${h*0.58}" fill="#F6D59B"/>
          <circle cx="${w*0.28}" cy="${h*0.42}" r="22" fill="#E3492D"/>
          <circle cx="${w*0.68}" cy="${h*0.54}" r="18" fill="#44A832"/>
          <polygon points="${w*0.68},${h*0.49} ${w*0.74},${h*0.58} ${w*0.62},${h*0.58}" fill="${sc.hi}"/>
          <rect x="0" y="${h*0.82}" width="${w}" height="${h*0.18}" fill="#2F8021"/>
        `;
        break;
      case "dkc":
        bodySvg = `
          <ellipse cx="${w*0.25}" cy="${h*0.26}" rx="${w*0.44}" ry="${h*0.22}" fill="#296F33"/>
          <ellipse cx="${w*0.78}" cy="${h*0.32}" rx="${w*0.42}" ry="${h*0.24}" fill="#1E5929"/>
          <rect x="${w*0.52}" y="0" width="12" height="${h*0.78}" fill="#4A2A15"/>
          <path d="M0,${h*0.66} Q${w*0.45},${h*0.54} ${w},${h*0.74} L${w},${h} L0,${h} Z" fill="#593218"/>
          <circle cx="${w*0.44}" cy="${h*0.56}" r="26" fill="#7A3E1D"/>
          <circle cx="${w*0.28}" cy="${h*0.59}" r="17" fill="#C9412A"/>
        `;
        break;
      case "kirby":
        bodySvg = `
          <ellipse cx="${w*0.32}" cy="${h*0.24}" rx="70" ry="30" fill="#F8FAF5" stroke="${sc.hi}" stroke-width="4"/>
          <ellipse cx="${w*0.74}" cy="${h*0.38}" rx="56" ry="24" fill="#F8FAF5" stroke="${sc.hi}" stroke-width="4"/>
          <rect x="0" y="${h*0.70}" width="${w}" height="6" fill="${sc.hi}"/>
          <rect x="0" y="${h*0.70}" width="${w}" height="${h*0.30}" fill="#A7B89D"/>
          <circle cx="${w*0.42}" cy="${h*0.62}" r="28" fill="#FFFFFF" stroke="${sc.hi}" stroke-width="4"/>
        `;
        break;
      case "wario":
        bodySvg = `
          <path d="M0,${h*0.38} L${w*0.68},${h*0.12} L${w},${h*0.28} L${w},${h} L0,${h} Z" fill="#4BD9C5"/>
          <rect x="0" y="${h*0.68}" width="${w}" height="${h*0.32}" fill="#6E331F"/>
          <circle cx="${w*0.48}" cy="${h*0.46}" r="26" fill="${sc.hi}" stroke="#1E1824" stroke-width="3"/>
          <rect x="${w*0.41}" y="${h*0.42}" width="32" height="16" rx="5" fill="#7B35C9"/>
        `;
        break;
      case "starfox":
        bodySvg = `
          <polygon points="0,${h*0.65} ${w*0.28},${h*0.44} ${w*0.62},${h*0.48} ${w},${h*0.68} ${w},${h} 0,${h}" fill="#1E2B4D"/>
          <polygon points="${w*0.50},${h*0.28} ${w*0.24},${h*0.44} ${w*0.76},${h*0.44}" fill="#DCE6FA"/>
          <polygon points="${w*0.50},${h*0.26} ${w*0.42},${h*0.45} ${w*0.58},${h*0.45}" fill="#2E6BE6"/>
          <line x1="${w*0.42}" y1="${h*0.45}" x2="${w*0.52}" y2="${h*0.72}" stroke="${sc.hi}" stroke-width="5"/>
          <line x1="${w*0.58}" y1="${h*0.45}" x2="${w*0.64}" y2="${h*0.70}" stroke="${sc.hi}" stroke-width="5"/>
        `;
        break;
      case "sonic3":
        bodySvg = `
          <ellipse cx="${w*0.42}" cy="${h*0.20}" rx="${w*0.56}" ry="${h*0.22}" fill="#28A428"/>
          <rect x="${w*0.20}" y="${h*0.20}" width="18" height="${h*0.62}" fill="#9E622B"/>
          <path d="M0,${h*0.68} Q${w*0.5},${h*0.60} ${w},${h*0.72} L${w},${h} L0,${h} Z" fill="#1F8A24"/>
          <circle cx="${w*0.68}" cy="${h*0.56}" r="12" fill="none" stroke="${sc.hi}" stroke-width="4.5"/>
          <circle cx="${w*0.84}" cy="${h*0.59}" r="12" fill="none" stroke="${sc.hi}" stroke-width="4.5"/>
          <circle cx="${w*0.46}" cy="${h*0.62}" r="22" fill="${sc.fg}"/>
        `;
        break;
      case "vr32x":
        bodySvg = `
          <ellipse cx="${w*0.56}" cy="${h*0.44}" rx="${w*0.48}" ry="${h*0.18}" fill="#C7A876"/>
          <polygon points="${w*0.18},${h} ${w*0.42},${h*0.48} ${w*0.58},${h*0.48} ${w*0.88},${h}" fill="#4A4E5D"/>
          <polygon points="${w*0.26},${h*0.76} ${w*0.46},${h*0.64} ${w*0.66},${h*0.64} ${w*0.78},${h*0.76}" fill="#E6322E"/>
          <rect x="${w*0.30}" y="${h*0.74}" width="${w*0.44}" height="10" fill="#FFFFFF"/>
        `;
        break;
      case "nights":
        bodySvg = `
          <path d="M${w*0.18},${h} Q${w*0.66},${h*0.38} ${w},${h*0.24} L${w},${h} Z" fill="#32B862"/>
          <circle cx="${w*0.62}" cy="${h*0.28}" r="28" fill="none" stroke="${sc.hi}" stroke-width="5"/>
          <circle cx="${w*0.82}" cy="${h*0.20}" r="22" fill="none" stroke="${sc.hi}" stroke-width="4"/>
          <polygon points="${w*0.40},${h*0.42} ${w*0.56},${h*0.34} ${w*0.48},${h*0.56}" fill="#8B4CE8"/>
        `;
        break;
      case "taxi":
        bodySvg = `
          <rect x="${w*0.10}" y="${h*0.36}" width="${w*0.80}" height="${h*0.18}" fill="#8A6444"/>
          <polygon points="${w*0.08},${h} ${w*0.40},${h*0.50} ${w*0.62},${h*0.50} ${w*0.92},${h}" fill="#4A5061"/>
          <polygon points="${w*0.50},${h*0.30} ${w*0.34},${h*0.20} ${w*0.66},${h*0.20}" fill="${sc.fg}"/>
          <polygon points="${w*0.28},${h*0.72} ${w*0.42},${h*0.56} ${w*0.72},${h*0.56} ${w*0.80},${h*0.72}" fill="${sc.hi}"/>
        `;
        break;
      case "spyro":
        bodySvg = `
          <path d="M0,${h*0.48} Q${w*0.5},${h*0.36} ${w},${h*0.48} L${w},${h} L0,${h} Z" fill="#3DA34D"/>
          <polygon points="${w*0.28},${h*0.38} ${w*0.36},${h*0.16} ${w*0.44},${h*0.38}" fill="#8BA4F0"/>
          <polygon points="${w*0.60},${h*0.40} ${w*0.68},${h*0.22} ${w*0.76},${h*0.40}" fill="#A7BCEF"/>
          <ellipse cx="${w*0.50}" cy="${h*0.44}" rx="28" ry="22" fill="#4AD482"/>
          <ellipse cx="${w*0.48}" cy="${h*0.60}" rx="18" ry="20" fill="${sc.fg}"/>
        `;
        break;
      case "ffx":
        bodySvg = `
          <rect x="${w*0.12}" y="${h*0.06}" width="16" height="${h*0.82}" fill="#2E4A2C"/>
          <rect x="${w*0.74}" y="${h*0.08}" width="18" height="${h*0.80}" fill="#2A442E"/>
          <polygon points="${w*0.54},${h*0.24} ${w*0.32},${h*0.50} ${w*0.82},${h*0.44}" fill="#E69E5C" opacity="0.88"/>
          <circle cx="${w*0.58}" cy="${h*0.68}" r="14" fill="#9D73F5"/>
          <circle cx="${w*0.42}" cy="${h*0.38}" r="7" fill="${sc.hi}" opacity="0.9"/>
        `;
        break;
      case "all":
        bodySvg = `
          <g transform="skewY(-6)">
            <rect x="-20" y="${h*0.02}" width="${w+40}" height="${h*0.24}" fill="#14293A"/>
            <rect x="-20" y="${h*0.27}" width="${w+40}" height="${h*0.24}" fill="#8C3E67"/>
            <rect x="-20" y="${h*0.52}" width="${w+40}" height="${h*0.24}" fill="#2E6B4E"/>
            <rect x="-20" y="${h*0.77}" width="${w+40}" height="${h*0.26}" fill="#D9A825"/>
          </g>
        `;
        break;
      default:
        bodySvg = `
          <path d="M0,${h*0.58} Q${w*0.45},${h*0.44} ${w},${h*0.62} L${w},${h} L0,${h} Z" fill="${sc.fg}" opacity="0.82"/>
          <circle cx="${w*0.52}" cy="${h*0.44}" r="${Math.round(w*0.15)}" fill="${sc.hi}" opacity="0.88"/>
          <rect x="0" y="${h*0.66}" width="${w}" height="6" fill="${sc.hi}" opacity="0.72"/>
        `;
        break;
    }
    const svgHtml = `
      <svg width="100%" height="100%" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" style="display:block;">
        <defs>
          <linearGradient id="cs_${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${sc.g1}"/>
            <stop offset="56%" stop-color="${sc.g2}"/>
            <stop offset="100%" stop-color="${sc.g3}"/>
          </linearGradient>
        </defs>
        <rect width="${w}" height="${h}" fill="url(#cs_${uid})"/>
        ${bodySvg}
      </svg>
    `;
    if (sys && sys.id) {
      const slug = encodeURIComponent(id);
      const remoteUrl = `https://raw.githubusercontent.com/RedQuE3n/emusen-themes/a663490bc97fc3947e6b3dc74c490e06b9f3ba3a/packs/eclipse-console-art/${slug}.png`;
      const isLocal = typeof window !== "undefined" && (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost");
      const primaryUrl = isLocal ? `_local_consoles/${slug}.png` : remoteUrl;
      const errHandler = isLocal
        ? `if(!this.dataset.triedRemote){this.dataset.triedRemote='1';this.src='${remoteUrl}';return;}this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';`
        : `this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';`;
      return `
        <div style="position:relative;width:100%;height:100%;background:${sc.g3};">
          <img src="${primaryUrl}" alt="${escHtml(sys.name)}" style="width:100%;height:100%;object-fit:cover;object-position:center center;display:block;image-rendering:auto;" onerror="${errHandler}">
          <div style="display:none;width:100%;height:100%;">${svgHtml}</div>
        </div>
      `;
    }
    return svgHtml;
  }

  function renderFanart(game, w = 1280, h = 720) {
    const uid = nextUid("fan");
    const svgHtml = `
      <svg width="100%" height="100%" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" style="display:block;">
        <defs>
          <linearGradient id="bg_${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${game.c1}"/>
            <stop offset="55%" stop-color="${game.c2}"/>
            <stop offset="100%" stop-color="#07080F"/>
          </linearGradient>
          <radialGradient id="glow_${uid}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${game.accent}" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="${game.c2}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="${w}" height="${h}" fill="url(#bg_${uid})"/>
        ${sceneMotifSvg(game, w, h, uid)}
      </svg>
    `;
    if (game.realMedia && game.realMedia.fanart) {
      return realImgWrap(game.realMedia.fanart, svgHtml, "width:100%;height:100%;", "width:100%;height:100%;object-fit:cover;display:block;");
    }
    return svgHtml;
  }

  function renderScreenshot(game, w = 260, h = 160, variant = 0, crt = false) {
    const uid = nextUid("ss");
    const shift = variant * 18;
    const scanlines = crt
      ? `repeating-linear-gradient(0deg, rgba(0,0,0,0.34) 0px, rgba(0,0,0,0.34) 1px, transparent 1px, transparent 3px)`
      : `none`;
    const svgHtml = `
      <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;">
        <defs>
          <linearGradient id="sky_${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${game.c1}"/>
            <stop offset="100%" stop-color="${game.c2}"/>
          </linearGradient>
        </defs>
        <rect width="${w}" height="${h}" fill="url(#sky_${uid})"/>
        <rect x="0" y="0" width="${w}" height="${Math.max(12, h*0.14)}" fill="rgba(4,5,10,0.85)"/>
        <rect x="8" y="${Math.max(3, h*0.04)}" width="${w*0.24}" height="${Math.max(4, h*0.05)}" rx="2" fill="${game.accent}"/>
        <rect x="${w*0.72}" y="${Math.max(3, h*0.04)}" width="${w*0.20}" height="${Math.max(4, h*0.05)}" rx="2" fill="#F6E7D8" opacity="0.7"/>
        <rect x="0" y="${h*0.74}" width="${w}" height="${h*0.26}" fill="#141826"/>
        <rect x="0" y="${h*0.74}" width="${w}" height="4" fill="${game.accent}"/>
        <rect x="${w*0.18 + shift*0.2}" y="${h*0.52}" width="${w*0.26}" height="8" rx="2" fill="${game.c3}"/>
        <rect x="${w*0.24}" y="${h*0.60}" width="${Math.max(8,w*0.05)}" height="${Math.max(12,h*0.14)}" rx="2" fill="#F4F1EC"/>
        <circle cx="${w*0.68}" cy="${h*0.54}" r="${Math.max(8,h*0.11)}" fill="${game.c3}" opacity="0.9"/>
        <line x1="${w*0.30}" y1="${h*0.64}" x2="${w*0.58}" y2="${h*0.56}" stroke="${game.accent}" stroke-width="2.5" stroke-dasharray="6 4"/>
      </svg>
    `;
    const innerContent = (game.realMedia && game.realMedia.screenshot && variant % 2 === 0)
      ? `<img src="${escHtml(game.realMedia.screenshot)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';"><div style="display:none;width:100%;height:100%;">${svgHtml}</div>`
      : svgHtml;
    return `
      <div style="position:relative;width:${w}px;height:${h}px;overflow:hidden;border-radius:8px;background:#080B14;">
        ${innerContent}
        <div style="position:absolute;inset:0;background:${scanlines};pointer-events:none;"></div>
      </div>
    `;
  }

  function renderBackCover(game, w = 200, h = 260) {
    const svgHtml = `
      <div style="width:${w}px;height:${h}px;border-radius:10px;background:linear-gradient(155deg, ${game.c1}, #090B12);border:1px solid rgba(255,255,255,0.16);padding:10px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;">
        <div>
          <div style="font-size:8.5px;font-weight:700;letter-spacing:0.10em;color:${game.accent};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(game.tagline)}</div>
          <div style="margin-top:6px;display:grid;grid-template-columns:1fr 1fr;gap:5px;">
            ${renderScreenshot(game, Math.floor((w-26)/2), 44, 1)}
            ${renderScreenshot(game, Math.floor((w-26)/2), 44, 2)}
          </div>
          <div style="margin-top:7px;font-size:9px;line-height:1.35;color:#D8DBE6;">
            ${escHtml(game.description.slice(0, 92))}…
          </div>
        </div>
        <div style="display:flex;align-items:flex-end;justify-content:space-between;border-top:1px solid rgba(255,255,255,0.12);padding-top:6px;">
          <div class="mono" style="font-size:8px;color:#B9BED0;">${escHtml(game.players)}P<br>${game.year}</div>
          <div style="background:#F4F1EC;padding:2px 5px;border-radius:3px;display:flex;gap:1.5px;height:14px;align-items:center;">
            <span style="width:2px;height:9px;background:#07080F;"></span>
            <span style="width:1px;height:9px;background:#07080F;"></span>
            <span style="width:3px;height:9px;background:#07080F;"></span>
            <span style="width:1px;height:9px;background:#07080F;"></span>
            <span style="width:2px;height:9px;background:#07080F;"></span>
          </div>
        </div>
      </div>
    `;
    if (game.realMedia && game.realMedia.backcover) {
      return realImgWrap(game.realMedia.backcover, svgHtml, `width:${w}px;height:${h}px;border-radius:10px;overflow:hidden;`, "width:100%;height:100%;object-fit:cover;display:block;");
    }
    return svgHtml;
  }

  function renderTitleScreen(game, w = 260, h = 160) {
    const svgHtml = `
      <div style="position:relative;width:${w}px;height:${h}px;border-radius:10px;overflow:hidden;background:radial-gradient(circle at 50% 35%, ${game.c2}, #05060B 82%);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;text-align:center;border:1px solid rgba(255,255,255,0.12);">
        <div style="font-size:${Math.max(11, Math.round(w*0.065))}px;font-weight:700;color:#FFF;letter-spacing:0.04em;text-shadow:0 2px 12px ${game.accent};">${escHtml(game.title.split(":")[0].toUpperCase())}</div>
        <div class="mono" style="margin-top:12px;font-size:${Math.max(8, Math.round(w*0.036))}px;color:#F6E7D8;letter-spacing:0.16em;">PRESS START</div>
        <div class="mono" style="position:absolute;bottom:8px;font-size:8px;color:#8E94AB;">© ${game.year} ${escHtml(game.dev.split('/')[0].toUpperCase())}</div>
      </div>
    `;
    if (game.realMedia && game.realMedia.titlescreen) {
      return realImgWrap(game.realMedia.titlescreen, svgHtml, `width:${w}px;height:${h}px;border-radius:10px;overflow:hidden;`, "width:100%;height:100%;object-fit:cover;display:block;");
    }
    return svgHtml;
  }

  function renderMiximage(game, w = 260, h = 180) {
    const svgHtml = `
      <div style="position:relative;width:${w}px;height:${h}px;border-radius:12px;overflow:hidden;background:linear-gradient(135deg, ${game.c1}, #080A12);border:1px solid rgba(255,255,255,0.14);">
        <div style="position:absolute;inset:0;opacity:0.35;">${renderFanart(game, w, h)}</div>
        <div style="position:absolute;right:10px;top:12px;border:2px solid rgba(255,255,255,0.22);border-radius:6px;overflow:hidden;">
          ${renderScreenshot(game, Math.round(w*0.58), Math.round(h*0.56), 1)}
        </div>
        <div style="position:absolute;left:8px;bottom:8px;">
          ${renderBox3D(game, Math.round(w*0.36), Math.round(h*0.72), { compact: true })}
        </div>
        <div style="position:absolute;right:10px;bottom:10px;max-width:${Math.round(w*0.56)}px;text-align:right;">
          <div style="font-size:11.5px;font-weight:700;color:#FFF;text-shadow:0 2px 8px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(game.title.split(':')[0])}</div>
        </div>
      </div>
    `;
    if (game.realMedia && game.realMedia.miximage) {
      return realImgWrap(game.realMedia.miximage, svgHtml, `width:${w}px;height:${h}px;border-radius:12px;overflow:hidden;`, "width:100%;height:100%;object-fit:contain;display:block;");
    }
    return svgHtml;
  }

  function renderPhysicalMedia(game, w = 136, h = 136, discNum = 1) {
    const isDisc = ["psx", "ps2", "saturn", "dreamcast", "mcd"].includes(game.systemId);
    const uid = nextUid("pm");
    const svgHtml = isDisc ? `
      <svg width="${w}" height="${h}" viewBox="0 0 160 160" style="display:block;flex-shrink:0;">
        <defs>
          <linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${game.c2}"/>
            <stop offset="50%" stop-color="${game.c1}"/>
            <stop offset="100%" stop-color="${game.c3}"/>
          </linearGradient>
        </defs>
        <circle cx="80" cy="80" r="68" fill="url(#${uid})" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
        <circle cx="80" cy="80" r="56" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
        <circle cx="80" cy="80" r="22" fill="#07080F" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
        <circle cx="80" cy="80" r="10" fill="#151826"/>
        <text x="80" y="46" fill="#FFF" font-family="Sora" font-size="9.5" font-weight="700" text-anchor="middle">${escHtml(game.title.split(':')[0].slice(0,14).toUpperCase())}</text>
        <text x="80" y="124" fill="#F6E7D8" font-family="JetBrains Mono" font-size="9" text-anchor="middle">${escHtml(game.consoleShort)} DISC ${discNum}</text>
      </svg>
    ` : `
      <svg width="${w}" height="${h}" viewBox="0 0 160 160" style="display:block;flex-shrink:0;">
        <rect x="20" y="18" width="120" height="124" rx="10" fill="#4B5563" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
        <rect x="28" y="24" width="104" height="16" rx="3" fill="#374151"/>
        <rect x="34" y="48" width="92" height="72" rx="6" fill="${game.c1}" stroke="${game.accent}" stroke-width="1.5"/>
        <text x="80" y="78" fill="#FFF" font-family="Sora" font-size="10.5" font-weight="700" text-anchor="middle">${escHtml(game.title.split(':')[0].slice(0,13))}</text>
        <text x="80" y="96" fill="${game.accent}" font-family="JetBrains Mono" font-size="9" text-anchor="middle">${escHtml(game.consoleShort)} CART</text>
      </svg>
    `;
    if (game.realMedia && game.realMedia.physical && discNum === 1) {
      return realImgWrap(game.realMedia.physical, svgHtml, `width:${w}px;height:${h}px;flex-shrink:0;`, "width:100%;height:100%;object-fit:contain;display:block;");
    }
    return svgHtml;
  }

  function renderVideoStage(game, w, h, canvasId, playVideos, muted) {
    const hasMp4 = !!(playVideos && game.realMedia && game.realMedia.video);
    if (hasMp4) {
      const shotHtml = game.realMedia.screenshot
        ? `<img src="${escHtml(game.realMedia.screenshot)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;" onerror="this.style.display='none';">`
        : "";
      return `
        <div style="position:relative;width:100%;height:100%;overflow:hidden;">
          ${shotHtml}
          <video class="live-video-canvas" data-pilot-video="1" src="${escHtml(game.realMedia.video)}#t=3" autoplay loop ${muted ? "muted" : ""} playsinline
            style="position:relative;width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity 180ms ease;"
            onloadedmetadata="if(this.duration>4&&this.currentTime<2)this.currentTime=3;"
            onseeked="if(this.currentTime>=1.5)this.style.opacity='1';"
            ontimeupdate="if(this.currentTime>=1.5||(this.duration>0&&this.duration<=3))this.style.opacity='1';"
            onerror="this.style.display='none';var c=document.getElementById('${canvasId}');if(c&&(!this.previousElementSibling||this.previousElementSibling.style.display==='none'))c.style.display='block';"></video>
          <canvas class="live-video-canvas" id="${canvasId}" width="${w}" height="${h}" style="display:none;"></canvas>
        </div>
      `;
    }
    if (game.realMedia && game.realMedia.screenshot) {
      return `
        <img src="${escHtml(game.realMedia.screenshot)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.style.display='none';var c=document.getElementById('${canvasId}');if(c)c.style.display='block';">
        <canvas class="live-video-canvas" id="${canvasId}" width="${w}" height="${h}" style="display:none;"></canvas>
      `;
    }
    return `<canvas class="live-video-canvas" id="${canvasId}" width="${w}" height="${h}"></canvas>`;
  }

  function renderManualThumb(game, w = 220, h = 150) {
    return `
      <div style="width:${w}px;height:${h}px;border-radius:10px;background:#EAE5DC;color:#151826;padding:12px;display:flex;flex-direction:column;justify-content:space-between;border:1px solid rgba(255,255,255,0.2);">
        <div>
          <div style="font-size:9px;font-weight:700;letter-spacing:0.12em;color:#6B2138;">INSTRUCTION BOOKLET</div>
          <div style="font-size:13px;font-weight:700;margin-top:4px;line-height:1.15;">${escHtml(game.title.split(':')[0])}</div>
          <div style="margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:8.5px;color:#33394D;">
            <div style="padding:5px;border:1px solid #C5BEB2;border-radius:4px;"><b>D-PAD</b><br>Move / Aim</div>
            <div style="padding:5px;border:1px solid #C5BEB2;border-radius:4px;"><b>ACTION</b><br>Jump / Confirm</div>
          </div>
        </div>
        <div class="mono" style="font-size:8.5px;color:#5A6076;display:flex;justify-content:space-between;"><span>PDF · 44 PAGES</span><span>P. 1</span></div>
      </div>
    `;
  }

  // Live <canvas> retro gameplay renderer for Home preview, Library preview, and Interactive Gameplay
  function drawGameplayCanvas(ctx, w, h, game, animSec, opts = {}) {
    const playerX = opts.playerX ?? 0; // -1..1 offset during live gameplay
    const playerY = opts.playerY ?? 0;
    const actionFlash = opts.actionFlash ?? 0;
    const isInteractive = !!opts.interactive;
    const crop = opts.crop || { left: 0, right: 0, top: 0, bottom: 0 };

    // Sky / Atmosphere gradient from game palette
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, game.c1);
    sky.addColorStop(0.58, game.c2);
    sky.addColorStop(1, "#0B0E1A");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Parallax mountain/cavern silhouettes
    const scrollX = (animSec * (isInteractive ? 28 : 20)) % w;
    ctx.fillStyle = "rgba(7, 9, 18, 0.56)";
    for (let rep = -1; rep <= 1; rep++) {
      const ox = -scrollX + rep * w;
      ctx.beginPath();
      ctx.moveTo(ox, h);
      ctx.lineTo(ox + w * 0.14, h * 0.48);
      ctx.lineTo(ox + w * 0.28, h * 0.64);
      ctx.lineTo(ox + w * 0.46, h * 0.39);
      ctx.lineTo(ox + w * 0.65, h * 0.60);
      ctx.lineTo(ox + w * 0.85, h * 0.44);
      ctx.lineTo(ox + w, h * 0.58);
      ctx.lineTo(ox + w, h);
      ctx.closePath();
      ctx.fill();
    }

    // Floating particles
    for (let i = 0; i < 16; i++) {
      const px = ((i * 97 + animSec * (18 + (i % 4) * 5)) % (w + 30)) - 15;
      const py = h * 0.25 + Math.sin(animSec * 1.4 + i) * h * 0.16 + (i % 4) * 14;
      ctx.fillStyle = i % 2 === 0 ? game.accent : game.c3;
      ctx.globalAlpha = 0.52;
      ctx.beginPath();
      ctx.arc(px, py, 1.6 + (i % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Ground floor & platforms
    ctx.fillStyle = "#121626";
    ctx.fillRect(0, h * 0.74, w, h * 0.26);
    ctx.fillStyle = game.accent;
    ctx.fillRect(0, h * 0.74, w, Math.max(3, h * 0.01));

    ctx.fillStyle = game.c3;
    ctx.fillRect(w * 0.16, h * 0.52, w * 0.24, Math.max(6, h * 0.022));
    ctx.fillRect(w * 0.58, h * 0.44, w * 0.18, Math.max(6, h * 0.022));

    // Hero sprite (moves with playerX/Y during live play!)
    const bob = Math.sin(animSec * 3.8) * (h * 0.008);
    const sx = w * 0.24 + playerX * (w * 0.22);
    const sy = h * 0.59 + bob + playerY * (h * 0.12);
    ctx.fillStyle = game.c2 === "#D93848" ? "#E85D3F" : "#F4F1EC";
    ctx.fillRect(sx, sy, w * 0.044, h * 0.13);
    ctx.fillStyle = game.c3;
    ctx.fillRect(sx - 4, sy - 6, w * 0.056, h * 0.045);
    ctx.fillStyle = game.accent;
    ctx.fillRect(sx + w * 0.026, sy - 1, w * 0.018, h * 0.014);
    ctx.fillRect(sx + w * 0.04, sy + h * 0.04, w * 0.024, h * 0.022);

    // Target boss / goal orb
    const targetX = w * 0.71;
    const targetY = h * 0.50 + Math.sin(animSec * 2.1) * (h * 0.05);
    const cannonX = sx + w * 0.064;
    const cannonY = sy + h * 0.048;

    const beamCount = actionFlash > 0 ? 5 : 3;
    for (let b = 0; b < beamCount; b++) {
      const p = ((animSec * (actionFlash > 0 ? 2.2 : 1.45) + b * (1 / beamCount)) % 1);
      const bx = cannonX + (targetX - 16 - cannonX) * p;
      const by = cannonY + (targetY - cannonY) * p;
      const grad = ctx.createRadialGradient(bx, by, 1, bx, by, Math.max(10, h * 0.04));
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(0.45, game.accent);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by, Math.max(10, h * 0.04), 0, Math.PI * 2);
      ctx.fill();
    }

    const orbR = Math.round(h * 0.11);
    const aura = ctx.createRadialGradient(targetX, targetY, orbR * 0.3, targetX, targetY, orbR * 1.9);
    aura.addColorStop(0, game.accent);
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.45 + actionFlash * 0.35;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(targetX, targetY, orbR * 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = game.c3;
    ctx.beginPath();
    ctx.arc(targetX, targetY, orbR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = game.accent;
    ctx.lineWidth = Math.max(2, h * 0.006);
    ctx.stroke();

    // Retro top HUD inside game canvas
    const hpFrac = Math.max(0.08, Math.min(1, opts.hpFrac ?? 0.85));
    const scoreFrac = Math.max(0.08, Math.min(1, opts.scoreFrac ?? 0.65));
    ctx.fillStyle = "rgba(4, 5, 10, 0.84)";
    ctx.fillRect(0, 0, w, Math.round(h * 0.13));
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.fillRect(14, Math.round(h * 0.046), w * 0.24, Math.max(4, h * 0.018));
    ctx.fillStyle = game.accent;
    ctx.fillRect(14, Math.round(h * 0.046), w * 0.24 * hpFrac, Math.max(4, h * 0.018));
    ctx.fillStyle = "rgba(246, 231, 216, 0.78)";
    ctx.fillRect(w * 0.74, Math.round(h * 0.046), w * 0.20 * scoreFrac, Math.max(4, h * 0.018));

    // Apply live overscan edge crop mask if requested
    if (crop.left || crop.right || crop.top || crop.bottom) {
      ctx.fillStyle = "#030408";
      if (crop.left > 0) ctx.fillRect(0, 0, crop.left * 2, h);
      if (crop.right > 0) ctx.fillRect(w - crop.right * 2, 0, crop.right * 2, h);
      if (crop.top > 0) ctx.fillRect(0, 0, w, crop.top * 2);
      if (crop.bottom > 0) ctx.fillRect(0, h - crop.bottom * 2, w, crop.bottom * 2);
    }
  }

  function renderMeter(pct, valText, caption, size = 240) {
    const r = (size / 2) - 16;
    const cx = size / 2;
    const cy = size / 2;
    const circ = 2 * Math.PI * r;
    const arcLen = circ * 0.75;
    const fillLen = arcLen * Math.max(0, Math.min(1, pct / 100));
    const uid = nextUid("mtr");
    return `
      <div style="position:relative;width:${size}px;height:${size}px;margin:0 auto;">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
          <defs>
            <linearGradient id="${uid}" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#F3C9D2"/>
              <stop offset="100%" stop-color="#F6E7D8"/>
            </linearGradient>
          </defs>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line)" stroke-width="14" stroke-linecap="round"
            stroke-dasharray="${arcLen} ${circ}" transform="rotate(135 ${cx} ${cy})"/>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#${uid})" stroke-width="14" stroke-linecap="round"
            stroke-dasharray="${fillLen} ${circ}" transform="rotate(135 ${cx} ${cy})"
            style="filter:drop-shadow(0 0 12px rgba(240,180,196,0.45));"/>
        </svg>
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding-top:10px;">
          <div style="font-size:${Math.round(size * 0.23)}px;font-weight:700;letter-spacing:-0.03em;color:var(--ink);line-height:1;">${escHtml(valText)}</div>
          <div style="font-size:${Math.max(12, Math.round(size * 0.062))}px;color:var(--muted);margin-top:6px;">${escHtml(caption)}</div>
        </div>
      </div>
    `;
  }

  function renderGamepad(opts = {}) {
    const w = opts.width || 560;
    const h = opts.height || 360;
    const focused = opts.focused || "";
    const held = new Set(opts.held || []);
    const lx = opts.lx || 0;
    const ly = opts.ly || 0;
    const rx = opts.rx || 0;
    const ry = opts.ry || 0;
    const labels = opts.labels || { north: "Y", east: "B", south: "A", west: "X", l1: "LB", r1: "RB", l2: "LT", r2: "RT" };

    const fillOf = (id, def = "#1B1F30") => held.has(id) ? "#F6E7D8" : (focused === id ? "rgba(246, 231, 216, 0.28)" : def);
    const strokeOf = (id, def = "#5A6076") => (held.has(id) || focused === id) ? "#F6E7D8" : def;
    const inkOf = (id, def = "#F4F1EC") => held.has(id) ? "#07080F" : def;
    const glowStyle = (id) => (held.has(id) || focused === id) ? "filter:drop-shadow(0 0 10px rgba(246,231,216,0.75));" : "";
    const clickAttr = (id) => opts.interactive ? `class="clickable" data-action="pad-region" data-region="${id}" style="cursor:pointer;${glowStyle(id)}"` : `style="${glowStyle(id)}"`;

    return `
      <svg width="${w}" height="${h}" viewBox="0 0 560 380" fill="none" style="display:block;margin:0 auto;">
        <defs>
          <linearGradient id="padShellPilot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1D2234"/>
            <stop offset="100%" stop-color="#0E111B"/>
          </linearGradient>
        </defs>
        <g ${clickAttr("L2")}>
          <rect x="116" y="18" width="76" height="24" rx="10" fill="${fillOf("L2", "#141826")}" stroke="${strokeOf("L2")}" stroke-width="2"/>
          <text x="154" y="34" fill="${inkOf("L2", "#B9BED0")}" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">${escHtml(labels.l2)}</text>
        </g>
        <g ${clickAttr("R2")}>
          <rect x="368" y="18" width="76" height="24" rx="10" fill="${fillOf("R2", "#141826")}" stroke="${strokeOf("R2")}" stroke-width="2"/>
          <text x="406" y="34" fill="${inkOf("R2", "#B9BED0")}" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">${escHtml(labels.r2)}</text>
        </g>

        <g ${clickAttr("L1")}>
          <path d="M104 54 C118 40, 182 40, 196 54 L196 68 L104 68 Z" fill="${fillOf("L1", "#171B2A")}" stroke="${strokeOf("L1")}" stroke-width="2"/>
          <text x="150" y="60" fill="${inkOf("L1", "#B9BED0")}" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">${escHtml(labels.l1)}</text>
        </g>
        <g ${clickAttr("R1")}>
          <path d="M364 54 C378 40, 442 40, 456 54 L456 68 L364 68 Z" fill="${fillOf("R1", "#171B2A")}" stroke="${strokeOf("R1")}" stroke-width="2"/>
          <text x="410" y="60" fill="${inkOf("R1", "#B9BED0")}" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">${escHtml(labels.r1)}</text>
        </g>

        <path d="M110 68 C170 62, 390 62, 450 68 C504 74, 530 132, 522 214 C514 286, 488 344, 446 346 C412 348, 390 296, 366 268 C346 254, 214 254, 194 268 C170 296, 148 348, 114 346 C72 344, 46 286, 38 214 C30 132, 56 74, 110 68 Z"
          fill="url(#padShellPilot)" stroke="rgba(246, 231, 216, 0.25)" stroke-width="2.2"/>

        <g ${clickAttr("Up")}><rect x="128" y="106" width="28" height="28" rx="5" fill="${fillOf("Up")}" stroke="${strokeOf("Up")}" stroke-width="1.8"/><path d="M142 114 L137 123 L147 123 Z" fill="${inkOf("Up", "#B9BED0")}"/></g>
        <g ${clickAttr("Down")}><rect x="128" y="162" width="28" height="28" rx="5" fill="${fillOf("Down")}" stroke="${strokeOf("Down")}" stroke-width="1.8"/><path d="M142 182 L137 173 L147 173 Z" fill="${inkOf("Down", "#B9BED0")}"/></g>
        <g ${clickAttr("Left")}><rect x="100" y="134" width="28" height="28" rx="5" fill="${fillOf("Left")}" stroke="${strokeOf("Left")}" stroke-width="1.8"/><path d="M108 148 L117 143 L117 153 Z" fill="${inkOf("Left", "#B9BED0")}"/></g>
        <g ${clickAttr("Right")}><rect x="156" y="134" width="28" height="28" rx="5" fill="${fillOf("Right")}" stroke="${strokeOf("Right")}" stroke-width="1.8"/><path d="M176 148 L167 143 L167 153 Z" fill="${inkOf("Right", "#B9BED0")}"/></g>
        <rect x="128" y="134" width="28" height="28" fill="#171B2A"/>

        <g ${clickAttr("Select")}><rect x="218" y="134" width="28" height="14" rx="7" fill="${fillOf("Select")}" stroke="${strokeOf("Select")}" stroke-width="1.8"/></g>
        <g ${clickAttr("Start")}><rect x="314" y="134" width="28" height="14" rx="7" fill="${fillOf("Start")}" stroke="${strokeOf("Start")}" stroke-width="1.8"/></g>
        <circle cx="280" cy="144" r="14" fill="#141826" stroke="rgba(246,231,216,0.4)" stroke-width="1.8"/>
        <path d="M283 136 A8 8 0 1 0 283 152 6 6 0 1 1 283 136Z" fill="#F6E7D8" fill-rule="evenodd"/>

        <g ${clickAttr("LeftStick")}>
          <circle cx="204" cy="216" r="34" fill="#0B0E17" stroke="${strokeOf("LeftStick", "#383E54")}" stroke-width="2"/>
          <circle cx="${204 + lx * 16}" cy="${216 + ly * 16}" r="22" fill="${fillOf("LeftStick", "#23283E")}" stroke="${strokeOf("LeftStick", "#6C738F")}" stroke-width="2"/>
        </g>
        <g ${clickAttr("RightStick")}>
          <circle cx="356" cy="216" r="34" fill="#0B0E17" stroke="${strokeOf("RightStick", "#383E54")}" stroke-width="2"/>
          <circle cx="${356 + rx * 16}" cy="${216 + ry * 16}" r="22" fill="${fillOf("RightStick", "#23283E")}" stroke="${strokeOf("RightStick", "#6C738F")}" stroke-width="2"/>
        </g>

        <g ${clickAttr("North")}>
          <circle cx="418" cy="112" r="19" fill="${fillOf("North")}" stroke="${strokeOf("North")}" stroke-width="2"/>
          <text x="418" y="118" fill="${inkOf("North")}" font-family="Sora" font-size="15" font-weight="700" text-anchor="middle">${escHtml(labels.north)}</text>
        </g>
        <g ${clickAttr("East")}>
          <circle cx="456" cy="148" r="19" fill="${fillOf("East")}" stroke="${strokeOf("East")}" stroke-width="2"/>
          <text x="456" y="154" fill="${inkOf("East")}" font-family="Sora" font-size="15" font-weight="700" text-anchor="middle">${escHtml(labels.east)}</text>
        </g>
        <g ${clickAttr("South")}>
          <circle cx="418" cy="184" r="19" fill="${fillOf("South")}" stroke="${strokeOf("South")}" stroke-width="2"/>
          <text x="418" y="190" fill="${inkOf("South")}" font-family="Sora" font-size="15" font-weight="700" text-anchor="middle">${escHtml(labels.south)}</text>
        </g>
        <g ${clickAttr("West")}>
          <circle cx="380" cy="148" r="19" fill="${fillOf("West")}" stroke="${strokeOf("West")}" stroke-width="2"/>
          <text x="380" y="154" fill="${inkOf("West")}" font-family="Sora" font-size="15" font-weight="700" text-anchor="middle">${escHtml(labels.west)}</text>
        </g>
      </svg>
    `;
  }

  // Per-Console Authentic SVG Controller Diagrams across all 14 systems + interactive hotspots
  function renderConsoleController(layoutId, opts = {}) {
    const lay = window.PilotData.CONTROLLER_LAYOUTS[layoutId] || window.PilotData.CONTROLLER_LAYOUTS.snes;
    const shape = lay.shape || "snes";
    const w = opts.width || 540;
    const h = opts.height || 360;
    const focused = opts.focused || "";
    const boundMap = opts.boundMap || {};
    const uid = nextUid("conpad");

    let silhouette = "";
    if (shape === "nes") {
      silhouette = `
        <rect x="64" y="106" width="432" height="172" rx="14" fill="url(#${uid})" stroke="rgba(246,231,216,0.32)" stroke-width="2.2"/>
        <rect x="78" y="120" width="404" height="144" rx="8" fill="#171A26" stroke="#2D3348" stroke-width="1.5"/>
        <rect x="210" y="138" width="110" height="44" rx="6" fill="#10121B" stroke="#292E42"/>
      `;
    } else if (shape === "snes") {
      silhouette = `
        <path d="M98 62 L176 62 L192 84 L368 84 L384 62 L462 62 C502 82, 520 144, 514 214 C508 264, 466 300, 412 292 C368 286, 352 248, 330 248 L230 248 C208 248, 192 286, 148 292 C94 300, 52 264, 46 214 C40 144, 58 82, 98 62 Z"
          fill="url(#${uid})" stroke="rgba(246,231,216,0.32)" stroke-width="2.2"/>
        <circle cx="130" cy="184" r="46" fill="#141826" stroke="#2C3247"/>
        <circle cx="424" cy="184" r="64" fill="#141826" stroke="#2C3247"/>
      `;
    } else if (shape === "gb") {
      silhouette = `
        <rect x="104" y="24" width="352" height="328" rx="22" fill="url(#${uid})" stroke="rgba(246,231,216,0.32)" stroke-width="2.2"/>
        <rect x="134" y="46" width="292" height="112" rx="10" fill="#131824" stroke="#2F384E" stroke-width="2"/>
        <rect x="166" y="58" width="228" height="86" rx="4" fill="#1F2E22" stroke="#364C3A"/>
        <text x="280" y="106" fill="#7FA6D9" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">DOT MATRIX LCD</text>
      `;
    } else if (shape === "n64") {
      silhouette = `
        <path d="M92 48 L158 48 L184 82 L376 82 L402 48 L468 48 C504 86, 518 168, 494 252 C480 288, 444 294, 424 268 C400 232, 370 218, 344 218 L322 332 C304 352, 256 352, 238 332 L216 218 C190 218, 160 232, 136 268 C116 294, 80 288, 66 252 C42 168, 56 86, 92 48 Z"
          fill="url(#${uid})" stroke="rgba(246,231,216,0.32)" stroke-width="2.2"/>
        <polygon points="280,192 310,204 322,232 310,260 280,272 250,260 238,232 250,204" fill="#0B0E18" stroke="#4D5570" stroke-width="1.8"/>
      `;
    } else if (shape === "sms") {
      silhouette = `
        <rect x="64" y="102" width="432" height="168" rx="14" fill="url(#${uid})" stroke="rgba(246,231,216,0.32)" stroke-width="2.2"/>
        <rect x="80" y="118" width="400" height="136" rx="8" fill="#121622" stroke="#D93848" stroke-width="1.5"/>
        <rect x="228" y="138" width="104" height="72" rx="6" fill="#0E111A" stroke="#30364D"/>
      `;
    } else if (shape === "sg1000") {
      silhouette = `
        <rect x="74" y="88" width="412" height="200" rx="18" fill="url(#${uid})" stroke="rgba(246,231,216,0.32)" stroke-width="2.2"/>
        <circle cx="148" cy="176" r="54" fill="#0E111B" stroke="#4FA87A" stroke-width="2"/>
        <circle cx="148" cy="176" r="18" fill="#273248" stroke="#F6E7D8" stroke-width="1.6"/>
      `;
    } else if (shape === "md3" || shape === "md6" || shape === "saturn") {
      silhouette = `
        <path d="M108 66 C174 52, 386 52, 452 66 C504 82, 526 146, 514 224 C502 284, 464 316, 424 300 C382 282, 356 244, 280 244 C204 244, 178 282, 136 300 C96 316, 58 284, 46 224 C34 146, 56 82, 108 66 Z"
          fill="url(#${uid})" stroke="rgba(246,231,216,0.32)" stroke-width="2.2"/>
        <circle cx="134" cy="184" r="46" fill="#101421" stroke="#303850"/>
      `;
    } else if (shape === "dreamcast") {
      silhouette = `
        <path d="M106 48 C178 36, 382 36, 454 48 C504 68, 524 146, 502 246 C488 308, 454 344, 412 318 C374 294, 356 276, 280 276 C204 276, 186 294, 148 318 C106 344, 72 308, 58 246 C36 146, 56 68, 106 48 Z"
          fill="url(#${uid})" stroke="rgba(246,231,216,0.32)" stroke-width="2.2"/>
        <rect x="234" y="64" width="92" height="58" rx="8" fill="#121827" stroke="#3E5678" stroke-width="1.8"/>
        <text x="280" y="96" fill="#7FA6D9" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">VMU WINDOW</text>
      `;
    } else {
      // PlayStation Digital / DualShock silhouette
      silhouette = `
        <path d="M110 64 C170 58, 390 58, 450 64 C504 70, 528 134, 520 214 C512 284, 486 344, 444 344 C410 344, 388 294, 364 266 C344 252, 216 252, 196 266 C172 294, 150 344, 116 344 C74 344, 48 284, 40 214 C32 134, 56 70, 110 64 Z"
          fill="url(#${uid})" stroke="rgba(246,231,216,0.32)" stroke-width="2.2"/>
        ${shape === "psx-ds" ? `<circle cx="204" cy="218" r="32" fill="#0B0E17" stroke="#383E54" stroke-width="2"/><circle cx="356" cy="218" r="32" fill="#0B0E17" stroke="#383E54" stroke-width="2"/>` : ""}
      `;
    }

    const hotspots = lay.controls.map(c => {
      const isFoc = focused === c.id;
      const fill = isFoc ? "#F6E7D8" : "#1C2135";
      const stroke = isFoc ? "#F6E7D8" : "#68708C";
      const ink = isFoc ? "#07080F" : "#F4F1EC";
      const bound = boundMap[c.id] || c.canonPad || "—";
      const lblRaw = c.label;
      let shortLbl = lblRaw
        .replace("D-Pad Up", "▲").replace("D-Pad Down", "▼").replace("D-Pad Left", "◀").replace("D-Pad Right", "▶")
        .replace("Left Stick Up", "▲").replace("Left Stick Down", "▼").replace("Left Stick Left", "◀").replace("Left Stick Right", "▶")
        .replace("Right Stick Up", "▲").replace("Right Stick Down", "▼").replace("Right Stick Left", "◀").replace("Right Stick Right", "▶")
        .replace("Z Trigger (Center)", "Z")
        .replace("Pause (Console)", "Pause")
        .replace("Console Reset", "Reset")
        .replace("C Up", "C▲").replace("C Down", "C▼").replace("C Left", "C◀").replace("C Right", "C▶")
        .replace(" Button", "").replace(" Shoulder", "").replace(" Trigger", "")
        .replace("Stick Click", "Click");
      if (shortLbl.length > 6) shortLbl = shortLbl.slice(0, 5);
      const r = c.id.includes("Stick") || c.id.startsWith("Left") || c.id.startsWith("Right") ? 13 : 16;
      const pillY = c.y < 76 ? c.y + 20 : c.y - 34;
      const pillTextY = pillY + 11;
      return `
        <g class="clickable" data-action="focus-ctrl-row" data-ctrl-id="${escHtml(c.id)}" style="cursor:pointer;${isFoc ? 'filter:drop-shadow(0 0 10px rgba(246,231,216,0.8));' : ''}">
          <circle cx="${c.x}" cy="${c.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isFoc ? 2.5 : 1.7}"/>
          <text x="${c.x}" y="${c.y + 4}" fill="${ink}" font-family="JetBrains Mono" font-size="${shortLbl.length > 4 ? 9.5 : 11}" font-weight="700" text-anchor="middle">${escHtml(shortLbl)}</text>
          ${isFoc ? `<rect x="${c.x - 42}" y="${pillY}" width="84" height="16" rx="5" fill="#F6E7D8"/><text x="${c.x}" y="${pillTextY}" fill="#07080F" font-family="JetBrains Mono" font-size="9.5" font-weight="700" text-anchor="middle">${escHtml(String(bound).slice(0, 12))}</text>` : ""}
        </g>
      `;
    }).join("");

    return `
      <svg width="${w}" height="${h}" viewBox="0 0 560 365" fill="none" style="display:block;margin:0 auto;">
        <defs>
          <linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#20263B"/>
            <stop offset="100%" stop-color="#0D101B"/>
          </linearGradient>
        </defs>
        ${silhouette}
        ${hotspots}
      </svg>
    `;
  }

  function renderStickScope(x = 0, y = 0, deadzone = 0.5, label = "Left Stick") {
    const r = 46;
    const dzR = Math.max(4, Math.round(r * deadzone));
    const dx = Math.max(-1, Math.min(1, x)) * (r - 6);
    const dy = Math.max(-1, Math.min(1, y)) * (r - 6);
    const overDz = Math.hypot(x, y) >= deadzone;
    return `
      <div style="display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:var(--surface-raised);border:1px solid var(--line-soft);">
        <svg width="108" height="108" viewBox="0 0 108 108">
          <circle cx="54" cy="54" r="${r}" fill="#0B0E17" stroke="rgba(246,231,216,0.28)" stroke-width="1.5"/>
          <line x1="8" y1="54" x2="100" y2="54" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
          <line x1="54" y1="8" x2="54" y2="100" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
          <circle cx="54" cy="54" r="${dzR}" fill="rgba(240,180,90,0.10)" stroke="#F0B45A" stroke-dasharray="3 3" stroke-width="1.3"/>
          <line x1="54" y1="54" x2="${54 + dx}" y2="${54 + dy}" stroke="${overDz ? '#45C49E' : '#F6E7D8'}" stroke-width="2"/>
          <circle cx="${54 + dx}" cy="${54 + dy}" r="6" fill="${overDz ? '#45C49E' : '#F6E7D8'}"/>
        </svg>
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div style="font-size:13px;font-weight:700;color:var(--ink);">${escHtml(label)}</div>
          <div class="mono" style="font-size:12px;color:var(--muted);">X: ${x.toFixed(2)} · Y: ${y.toFixed(2)}</div>
          <div style="font-size:11.5px;color:#F7CA7E;">Deadzone: ${Math.round(deadzone * 100)}%</div>
          <div style="font-size:11px;color:${overDz ? '#7EE3C2' : 'var(--dim)'};">${overDz ? "Active Travel" : "Inside Deadzone"}</div>
        </div>
      </div>
    `;
  }

  function renderThemePreview(theme, opts = {}) {
    const pv = theme.preview || { bg: "#0B0C14", accent: "#F6E7D8", card: "#181C2B", style: "eclipse" };
    const isLight = (opts.colorScheme || "").toLowerCase().includes("light") || (opts.colorScheme || "").toLowerCase().includes("latte") || (opts.colorScheme || "").toLowerCase().includes("cream") || (opts.colorScheme || "").toLowerCase().includes("snow") || (opts.colorScheme || "").toLowerCase().includes("paper");
    const bg = isLight ? "#EEF1F6" : pv.bg;
    const fg = isLight ? "#141826" : "#F4F1EC";
    const cardBg = isLight ? "#FFFFFF" : pv.card;
    const accent = isLight && pv.accent === "#F6E7D8" ? "#1E293B" : pv.accent;
    const ratio = opts.aspectRatio || "16:10";
    const fontScale = opts.fontSize === "Large" || opts.fontSize === "Larger" ? 1.12 : opts.fontSize === "Small" ? 0.92 : 1.0;
    const viewMode = opts.viewMode || "home";
    const splashPool = opts.splashPool || "Eclipse";
    const variant = opts.variant || "Default";

    if (viewMode === "splash") {
      const moonOnly = splashPool === "Moonrise";
      return `
        <div style="width:100%;height:230px;border-radius:14px;background:${moonOnly ? 'radial-gradient(circle at 38% 54%, #1A2848 0%, #060912 72%)' : 'radial-gradient(circle at 38% 50%, #231C2E 0%, #05060B 72%)'};border:1px solid var(--line);position:relative;overflow:hidden;padding:18px;display:flex;align-items:center;justify-content:space-around;">
          <div style="width:110px;height:110px;border-radius:50%;background:#06070C;box-shadow:0 0 36px ${moonOnly ? 'rgba(126,200,255,0.45)' : 'rgba(246,231,216,0.55)'};border:2px solid ${moonOnly ? '#7EC8FF' : '#F6E7D8'};position:relative;">
            ${moonOnly ? `<div style="position:absolute;left:18px;top:10px;width:96px;height:96px;border-radius:50%;background:#0B1224;"></div>` : `<div style="position:absolute;right:-6px;top:14px;width:24px;height:24px;border-radius:50%;background:radial-gradient(circle,#FFF,transparent);"></div>`}
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            <span class="badge-pill ${moonOnly ? 'badge-neutral' : 'badge-corona'}">${escHtml(splashPool)} Pool [Planned]</span>
            <div style="font-size:24px;font-weight:700;letter-spacing:0.14em;color:#F6E7D8;">EMUSEN</div>
            <div style="font-size:12px;color:#B9BED0;">${moonOnly ? "Nocturnal blue-silver lunar crescent rise" : "Solar photosphere occlusion & corona morph"}</div>
          </div>
        </div>
      `;
    }

    const innerW = ratio === "4:3" ? "76%" : ratio === "16:9" ? "96%" : "100%";
    const isGrid = variant.toLowerCase().includes("grid") || variant.toLowerCase().includes("tile") || pv.style === "grid";
    return `
      <div style="width:100%;height:230px;border-radius:14px;background:#05060B;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;padding:8px;overflow:hidden;">
        <div style="width:${innerW};height:100%;border-radius:10px;background:${bg};color:${fg};padding:12px 14px;display:flex;flex-direction:column;justify-content:space-between;border:1px solid rgba(255,255,255,0.14);overflow:hidden;">
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:${Math.round(11 * fontScale)}px;font-weight:700;">
            <span style="color:${accent};">● ${escHtml(theme.name)} (${escHtml(ratio)})</span>
            <span style="opacity:0.7;">${escHtml(variant)} · ${escHtml(opts.transitions || "Slide")} · ${escHtml(opts.language || "English")}</span>
          </div>
          ${viewMode === "gamelist" || isGrid ? `
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0;">
              ${["Chrono Trigger","Ocarina of Time","Super Metroid","Sonic CD"].map((t, idx) => `
                <div style="background:${cardBg};border:1.5px solid ${idx===0?accent:'rgba(128,128,150,0.28)'};border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:4px;">
                  <div style="height:44px;border-radius:5px;background:linear-gradient(135deg,${accent}33,${cardBg});"></div>
                  <div style="font-size:${Math.round(9.5 * fontScale)}px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${t}</div>
                </div>
              `).join("")}
            </div>
          ` : `
            <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:10px;align-items:center;flex:1;">
              <div style="display:flex;flex-direction:column;gap:5px;">
                <div style="font-size:${Math.round(17 * fontScale)}px;font-weight:700;color:${accent};">Chrono Trigger</div>
                <div style="font-size:${Math.round(10 * fontScale)}px;opacity:0.78;line-height:1.35;">Super Nintendo · VenusRT · 1995</div>
                <div style="display:inline-flex;align-self:flex-start;padding:4px 10px;border-radius:999px;background:${accent};color:${isLight?'#FFF':'#0B0C14'};font-size:10px;font-weight:700;">Resume Play</div>
              </div>
              <div style="height:105px;border-radius:9px;background:${cardBg};border:1px solid ${accent}66;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:${accent};">16:9 Live Preview</div>
            </div>
          `}
          <div style="display:flex;justify-content:space-between;font-size:10px;opacity:0.72;border-top:1px solid rgba(128,128,150,0.22);padding-top:6px;">
            <span>Palette: ${escHtml(opts.colorScheme || "Dark")} · Font: ${escHtml(opts.fontSize || "Default")}</span>
            <span>${escHtml(theme.format || "ES-DE")}</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderThemeThumbnail(theme, inUse = false) {
    const pv = theme.preview || { bg: "#141826", accent: "#F6E7D8", card: "#22273A", style: "eclipse" };
    const st = pv.style || "eclipse";
    let scene = "";

    if (st === "eclipse") {
      scene = `
        <div style="position:absolute;inset:0;background:radial-gradient(circle at 74% 34%, ${pv.accent}36 0%, transparent 56%);"></div>
        <div style="position:absolute;right:14px;top:12px;width:44px;height:44px;border-radius:50%;background:#06070C;border:1.5px solid ${pv.accent};box-shadow:0 0 18px ${pv.accent}66;"></div>
        <div style="position:relative;z-index:2;display:flex;flex-direction:column;justify-content:space-between;height:100%;">
          <div style="display:flex;flex-direction:column;gap:4px;max-width:62%;">
            <div style="height:6px;width:48px;border-radius:999px;background:${pv.accent};"></div>
            <div style="height:9px;width:96px;border-radius:4px;background:rgba(244,241,236,0.85);"></div>
            <div style="height:5px;width:74px;border-radius:3px;background:rgba(244,241,236,0.35);"></div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
            ${[0,1,2,3].map(i => `<div style="height:30px;border-radius:5px;background:${pv.card};border:1.5px solid ${i===0?pv.accent:'rgba(255,255,255,0.12)'};"></div>`).join("")}
          </div>
        </div>
      `;
    } else if (st === "reference") {
      scene = `
        <div style="display:grid;grid-template-columns:1.15fr 1fr;gap:8px;height:100%;">
          <div style="display:flex;flex-direction:column;justify-content:center;gap:4px;">
            ${[0,1,2,3,4].map(i => `<div style="height:9px;border-radius:3px;background:${i===1?pv.accent:pv.card};opacity:${i===1?0.95:0.8};border-left:3px solid ${i===1?pv.accent:'transparent'};"></div>`).join("")}
          </div>
          <div style="border-radius:6px;background:${pv.card};border:1px solid ${pv.accent}66;display:flex;flex-direction:column;justify-content:space-between;padding:6px;">
            <div style="height:40px;border-radius:4px;background:linear-gradient(135deg,${pv.accent}33,transparent);border:1px solid rgba(255,255,255,0.1);"></div>
            <div style="height:5px;width:70%;border-radius:3px;background:${pv.accent};opacity:0.85;"></div>
          </div>
        </div>
      `;
    } else if (st === "artbook") {
      scene = `
        <div style="display:flex;flex-direction:column;justify-content:space-between;height:100%;gap:6px;">
          <div style="flex:1;border-radius:6px;background:linear-gradient(125deg,${pv.accent}38,${pv.card} 62%, #07080F);border:1px solid rgba(255,255,255,0.12);padding:8px;display:flex;align-items:flex-end;justify-content:space-between;">
            <div style="height:10px;width:82px;border-radius:4px;background:${pv.accent};"></div>
            <div style="width:24px;height:30px;border-radius:4px;background:${pv.card};border:1px solid ${pv.accent};"></div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;height:20px;">
            ${[0,1,2,3,4].map(i => `<div style="border-radius:4px;background:${pv.card};border:1px solid ${i===2?pv.accent:'rgba(255,255,255,0.12)'};"></div>`).join("")}
          </div>
        </div>
      `;
    } else if (st === "grid") {
      scene = `
        <div style="display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(2,1fr);gap:6px;height:100%;">
          ${Array.from({length: 8}, (_, i) => `
            <div style="border-radius:5px;background:${i===1?`linear-gradient(135deg,${pv.accent}44,${pv.card})`:pv.card};border:1.5px solid ${i===1?pv.accent:'rgba(255,255,255,0.12)'};display:flex;align-items:flex-end;padding:4px;">
              <div style="height:4px;width:65%;border-radius:2px;background:${i===1?pv.accent:'rgba(255,255,255,0.28)'};"></div>
            </div>
          `).join("")}
        </div>
      `;
    } else if (st === "iconic") {
      scene = `
        <div style="display:flex;flex-direction:column;justify-content:space-between;align-items:center;height:100%;">
          <div style="flex:1;width:100%;display:flex;align-items:center;justify-content:center;gap:14px;">
            <div style="width:42px;height:42px;border-radius:50%;background:${pv.card};border:2px solid ${pv.accent};box-shadow:0 0 14px ${pv.accent}55;"></div>
            <div style="display:flex;flex-direction:column;gap:4px;">
              <div style="height:8px;width:72px;border-radius:4px;background:${pv.accent};"></div>
              <div style="height:5px;width:54px;border-radius:3px;background:rgba(255,255,255,0.35);"></div>
            </div>
          </div>
          <div style="width:100%;height:14px;border-radius:999px;background:${pv.card};border:1px solid rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:space-around;padding:0 12px;">
            ${[0,1,2,3,4].map(i => `<span style="width:14px;height:5px;border-radius:3px;background:${i===2?pv.accent:'rgba(255,255,255,0.24)'};"></span>`).join("")}
          </div>
        </div>
      `;
    } else {
      // linear / NX carousel showcase belt
      scene = `
        <div style="display:flex;flex-direction:column;justify-content:space-between;height:100%;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="height:6px;width:58px;border-radius:3px;background:${pv.accent};"></span>
            <span style="height:5px;width:30px;border-radius:3px;background:rgba(255,255,255,0.25);"></span>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;gap:6px;flex:1;">
            <div style="width:36px;height:36px;border-radius:5px;background:${pv.card};opacity:0.6;border:1px solid rgba(255,255,255,0.1);"></div>
            <div style="width:52px;height:46px;border-radius:6px;background:linear-gradient(135deg,${pv.accent}40,${pv.card});border:1.5px solid ${pv.accent};"></div>
            <div style="width:36px;height:36px;border-radius:5px;background:${pv.card};opacity:0.6;border:1px solid rgba(255,255,255,0.1);"></div>
          </div>
          <div style="height:5px;width:100%;border-radius:3px;background:linear-gradient(90deg,transparent,${pv.accent}99,transparent);"></div>
        </div>
      `;
    }

    return `
      <div style="position:relative;height:98px;border-radius:9px;background:${pv.bg};border:1px solid rgba(255,255,255,0.14);padding:10px;overflow:hidden;">
        ${scene}
        <span class="badge-pill ${inUse ? 'badge-success' : 'badge-neutral'}" style="position:absolute;top:7px;right:7px;z-index:3;font-size:9.5px;padding:2px 7px;backdrop-filter:blur(8px);">${inUse ? "In Use" : escHtml(theme.format || "ES-DE")}</span>
      </div>
    `;
  }

  function renderShaderSplitPreview(game, preset, paramsMap = {}, splitPct = 52, height = 225) {
    const p = preset || { id: "effect.CRT.balanced", name: "Serenity CRT (Balanced)", cat: "CRT", scopeType: "tv" };
    const isOff = p.id === "effect.None.nearest";
    const isLcd = p.cat === "LCD Handheld" || p.scopeType === "handheld";
    const isBezel = p.id === "bezel/mega-bezel-adv.slangp";
    const sat = Number(paramsMap.saturation ?? (paramsMap.ntsc_sat ? paramsMap.ntsc_sat * 100 : (p.lcdTint === "gbc" ? 86 : 102))) / 100;
    const scanPct = Number(paramsMap.scanlines ?? (paramsMap.hardScan !== undefined ? Math.min(100, Math.abs(paramsMap.hardScan) * 6.5) : (paramsMap.scanline1 !== undefined ? paramsMap.scanline1 * 8 : (p.id === "effect.CRT.performance" ? 45 : 64))));
    const maskDepth = Number(paramsMap.maskDepth ?? (paramsMap.maskLight ? 58 : 52));
    const vigPct = Number(paramsMap.vignette ?? 18);
    const curvePx = Math.round(Number(paramsMap.curvature ?? (paramsMap.R ? 18 : 10)) * 0.6);

    let filterCss = `saturate(${sat.toFixed(2)})`;
    let overlayBg = "none";
    let frameStyle = "";

    if (!isOff && isLcd) {
      const tint = p.lcdTint || "gbc";
      const gridAlpha = Math.max(0.12, Math.min(0.65, Number(paramsMap.lcdGrid ?? paramsMap.grid_strength * 100 ?? 65) / 150));
      if (tint === "dmg") filterCss = "grayscale(1) sepia(0.88) hue-rotate(36deg) saturate(1.8) contrast(1.12) brightness(0.92)";
      else if (tint === "pocket") filterCss = "grayscale(1) contrast(1.22) brightness(1.04)";
      else if (tint === "light") filterCss = "grayscale(1) sepia(0.8) hue-rotate(128deg) saturate(1.9) contrast(1.08) brightness(0.95)";
      else if (tint === "gbc") filterCss = "saturate(0.82) contrast(1.06)";
      overlayBg = `repeating-linear-gradient(0deg, rgba(6,8,12,${gridAlpha.toFixed(2)}) 0px, rgba(6,8,12,${gridAlpha.toFixed(2)}) 1px, transparent 1px, transparent 3px), repeating-linear-gradient(90deg, rgba(6,8,12,${(gridAlpha * 0.85).toFixed(2)}) 0px, rgba(6,8,12,${(gridAlpha * 0.85).toFixed(2)}) 1px, transparent 1px, transparent 3px)`;
    } else if (!isOff) {
      const scanA = Math.max(0.08, Math.min(0.55, scanPct / 170));
      const maskA = paramsMap.mask === "None" ? 0 : Math.max(0.04, Math.min(0.28, maskDepth / 340));
      const bloomStr = p.id === "effect.CRT.accurate" || p.id.includes("royale") ? "brightness(1.07) contrast(1.09)" : "contrast(1.05)";
      filterCss = `${filterCss} ${bloomStr}`;
      overlayBg = [
        `radial-gradient(ellipse at center, transparent 54%, rgba(0,0,0,${(vigPct / 50 + 0.14).toFixed(2)}) 100%)`,
        `repeating-linear-gradient(0deg, rgba(0,0,0,${scanA.toFixed(2)}) 0px, rgba(0,0,0,${scanA.toFixed(2)}) 1px, transparent 1px, transparent 3px)`,
        maskA > 0 ? `repeating-linear-gradient(90deg, rgba(255,70,70,${maskA.toFixed(2)}) 0px, rgba(70,255,90,${maskA.toFixed(2)}) 1px, rgba(70,130,255,${maskA.toFixed(2)}) 2px, transparent 3px)` : ""
      ].filter(Boolean).join(", ");
      frameStyle = isBezel
        ? `box-shadow:inset 0 0 0 14px rgba(18,21,34,0.92), inset 0 0 28px rgba(246,231,216,0.22);border-radius:${Math.max(12, curvePx)}px;`
        : curvePx > 6 ? `border-radius:${curvePx}px;` : "";
    }

    const rawShot = renderScreenshot(game, 490, height, 0, false).replace(/width="\d+"/g, 'width="100%" style="width:100%;height:100%;display:block;"').replace(/width:\d+px;height:\d+px;/g, 'width:100%;height:100%;');
    return `
      <div style="position:relative;width:100%;height:${height}px;border-radius:14px;overflow:hidden;border:1.5px solid var(--line);background:#05060B;">
        <div style="position:absolute;inset:0;filter:${filterCss};${frameStyle}overflow:hidden;">
          <div style="width:100%;height:100%;">${rawShot}</div>
          <div style="position:absolute;inset:0;background:${overlayBg};pointer-events:none;"></div>
        </div>
        <div style="position:absolute;inset:0;clip-path:inset(0 ${100 - splitPct}% 0 0);image-rendering:pixelated;">
          ${rawShot}
        </div>
        <div style="position:absolute;top:0;bottom:0;left:${splitPct}%;width:2px;background:var(--corona);box-shadow:0 0 12px rgba(0,0,0,0.85);pointer-events:none;"></div>
        <div style="position:absolute;left:10px;top:10px;" class="badge-pill badge-neutral">RAW PIXELS</div>
        <div style="position:absolute;right:10px;top:10px;max-width:54%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" class="badge-pill badge-corona">${escHtml(p.name)}</div>
      </div>
    `;
  }

  return {
    ECLIPSE_MOON,
    mixHex,
    hexRgba,
    escHtml,
    hasToolAttention,
    crescentSvg,
    searchIconSvg,
    batterySvg,
    padSvg,
    padGlyphs,
    planetSphere,
    libretroMark,
    coreSymbolSvg,
    coreWithSymbol,
    renderEclipseBackdrop,
    renderStatusPill,
    renderHeader,
    renderFooter,
    renderCover2D,
    renderBox3D,
    renderBackCover,
    renderMarquee,
    renderFanart,
    renderConsoleSlice,
    renderScreenshot,
    renderTitleScreen,
    renderMiximage,
    renderPhysicalMedia,
    renderManualThumb,
    renderVideoStage,
    drawGameplayCanvas,
    renderMeter,
    renderGamepad,
    renderConsoleController,
    renderStickScope,
    renderThemeThumbnail,
    renderThemePreview,
    renderShaderSplitPreview
  };
})();
