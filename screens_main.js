// Eclipse 2.0 Big Picture Interactive Pilot — Primary Screens
// Splash -> Home morph, Home, Unified Library, Game Details (+6 tabs & 7 sub-pages), and Collections.

window.PilotScreensMain = (() => {
  const esc = (s) => window.PilotArt.escHtml(s);

  const ORBIT_SYSTEMS = [
    { sys: "NES",     core: "MoonRT",    light: "#FFF8FB", mid: "#F3CFE3", shade: "#A9789F", baseDeg: 0 },
    { sys: "SNES",    core: "VenusRT",   light: "#FFEBB5", mid: "#E8B34B", shade: "#7A5416", baseDeg: 45 },
    { sys: "GB/GBC",  core: "MercuryRT", light: "#DCF1FF", mid: "#4E9CEB", shade: "#1F3A7A", baseDeg: 90 },
    { sys: "N64",     core: "MarsRT",    light: "#FFD3D8", mid: "#EE4E66", shade: "#7E1A38", baseDeg: 135 },
    { sys: "SMS/SG",  core: "Endou",     light: "#C8F0DA", mid: "#4FA87A", shade: "#1C4A36", baseDeg: 180 },
    { sys: "Genesis", core: "Nephrite",  light: "#D9F5C4", mid: "#6FAE5A", shade: "#274A1E", baseDeg: 225 },
    { sys: "PS1",     core: "Diamond",   light: "#D6E6FF", mid: "#60A5FA", shade: "#2C4670", baseDeg: 270 },
    { sys: "PS2·Dev", core: "Sapphire",  light: "#CFE0FF", mid: "#3F6FE0", shade: "#162C6B", baseDeg: 315 }
  ];

  function totalIndexedGames(state) {
    return state.systems.reduce((sum, s) => sum + (s.gameCount || 0), 0);
  }

  function getCollectionGameIds(state, col) {
    if (!col) return [];
    const vis = state.games.filter(g => state.settings.ShowHiddenGames === "true" || !g.hidden);
    if (col.kind === "Smart") {
      if (col.smartType === "favorites") return vis.filter(g => g.fav).map(g => g.id);
      if (col.smartType === "recent") return [...vis].filter(g => g.timesPlayed > 0).sort((a, b) => (b.lastPlayedTs || 0) - (a.lastPlayedTs || 0)).slice(0, 8).map(g => g.id);
      if (col.smartType === "unplayed") return vis.filter(g => g.playedMin === 0 || g.timesPlayed === 0).map(g => g.id);
      if (col.smartType === "coop") return vis.filter(g => g.players && g.players.includes("-")).map(g => g.id);
      if (col.smartRules) {
        return vis.filter(g => {
          const r = col.smartRules;
          if (r.system && r.system !== "all" && g.systemId !== r.system) return false;
          if (r.genre && r.genre !== "all" && !g.genre.toLowerCase().includes(r.genre.toLowerCase())) return false;
          if (r.minRating && parseFloat(g.displayRating) < parseFloat(r.minRating)) return false;
          if (r.onlyUnplayed && g.playedMin > 0) return false;
          if (r.onlyPatched && (!g.pkg || !g.pkg.layers || !g.pkg.layers.length)) return false;
          return true;
        }).map(g => g.id);
      }
    }
    return col.gameIds || [];
  }

  function buildStarfieldSvg() {
    let s = 0x4d6f6f6e;
    const rnd = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    let out = "";
    for (let i = 0; i < 140; i++) {
      const x = Math.round(rnd() * 1920);
      const y = Math.round(rnd() * 1200);
      const r = (0.8 + rnd() * 1.65).toFixed(2);
      const op = (0.22 + rnd() * 0.62).toFixed(2);
      const col = i % 9 === 0 ? "#F6E7D8" : i % 13 === 0 ? "#F3C9D2" : "#E9ECF7";
      out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="${op}"/>`;
    }
    return out;
  }

  function renderSplashHtml(state) {
    const isMoonrise = state.settings["AppSettings.EmuSenSplash"] === "Moonrise";
    const totalGames = totalIndexedGames(state);
    return `
      <div class="splash-layer ${isMoonrise ? 'splash-moonrise' : ''}" id="splash-layer" style="display:${state.route.screen === 'splash' ? 'block' : 'none'};pointer-events:${state.route.screen === 'splash' ? 'auto' : 'none'};">
        <div class="splash-cosmos-bg" id="splash-cosmos-bg"></div>
        <svg class="stars-layer" id="stars-layer" viewBox="0 0 1920 1200" preserveAspectRatio="none">${buildStarfieldSvg()}</svg>

        <div class="splash-status-pill" id="splash-status-pill">
          <span style="display:inline-flex;align-items:center;gap:8px;font-size:14px;color:#B9BED0;">
            <span style="width:8px;height:8px;border-radius:50%;background:#45C49E;box-shadow:0 0 10px #45C49E;"></span>
            ${state.pad.connected ? "Controller Ready" : "Legion Go S · Wayland"}
          </span>
          <span style="width:1px;height:15px;background:#262A3A;"></span>
          <span style="display:inline-flex;align-items:center;gap:7px;font-size:14px;color:#F4F1EC;">${PilotArt.batterySvg(84)} 84%</span>
          <span style="font-size:14px;font-weight:600;color:#F4F1EC;">${esc(state.clockStr)}</span>
        </div>

        <div class="orbit-ring-wrap" id="orbit-ring-wrap">
          <svg class="orbit-ellipse-svg" viewBox="-540 -260 1080 520">
            <defs>
              <linearGradient id="orbTrackGradP" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#F6E7D8" stop-opacity="0.52"/>
                <stop offset="50%" stop-color="#F3C9D2" stop-opacity="0.16"/>
                <stop offset="100%" stop-color="#F6E7D8" stop-opacity="0.45"/>
              </linearGradient>
            </defs>
            <g transform="rotate(-9)">
              <ellipse id="orbit-main-ellipse" cx="0" cy="0" rx="440" ry="184" fill="none" stroke="url(#orbTrackGradP)" stroke-width="2"/>
              <ellipse id="orbit-inner-ellipse" cx="0" cy="0" rx="250" ry="250" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1" stroke-dasharray="4 9"/>
            </g>
          </svg>
        </div>

        <div id="planets-container">
          ${ORBIT_SYSTEMS.map((p, idx) => `
            <div class="planet-node" id="pnode-${idx}">
              <div class="planet-orb" style="background:radial-gradient(circle at 32% 30%, ${p.light}, ${p.mid} 52%, ${p.shade});box-shadow:0 0 18px 3px ${p.mid}88;"></div>
              <div class="planet-capsule" id="pcap-${idx}">
                <span style="font-size:12.5px;font-weight:700;color:#F4F1EC;">${p.sys}</span>
                <span style="color:rgba(255,255,255,0.32);">·</span>
                <span class="mono" style="font-size:11.5px;font-weight:700;color:#F6E7D8;">${p.core}</span>
              </div>
            </div>
          `).join("")}
        </div>

        <div class="eclipse-anchor" id="eclipse-anchor">
          <div class="corona-outer-halo" id="corona-outer"></div>
          <div class="corona-mid-halo" id="corona-mid"></div>
          <div class="solar-photosphere" id="solar-disc" style="${isMoonrise ? 'opacity:0;' : ''}"></div>
          <div class="corona-rim-ring" id="corona-rim"></div>
          <div class="moon-disc" id="moon-disc"></div>
          <div class="diamond-flare" id="diamond-flare">
            <div class="flare-bloom"></div>
            <div class="flare-h"></div>
            <div class="flare-v"></div>
          </div>
        </div>

        <section class="brand-lockup-wrap" id="brand-lockup">
          <div style="display:inline-flex;align-items:center;gap:10px;padding:7px 16px;border-radius:999px;background:rgba(246,231,216,0.09);border:1px solid rgba(246,231,216,0.26);font-size:13px;font-weight:600;letter-spacing:0.14em;color:#F6E7D8;text-transform:uppercase;margin-bottom:20px;">
            <span style="width:8px;height:8px;border-radius:50%;background:#F6E7D8;"></span>
            <span>${isMoonrise ? "Moonrise Arrival" : "Eclipse 2.0 Big Picture"}</span>
          </div>
          <h1 class="lockup-title">EMUSEN</h1>
          <div class="lockup-rule" id="lockup-rule"></div>
          <p style="font-size:23px;color:#B9BED0;margin-bottom:26px;">Every system synced. Native and Libretro Cores ready.</p>
          <div class="telemetry-row">
            <div class="telemetry-pill"><span class="telemetry-val" id="count-games">${totalGames.toLocaleString()}</span><span class="telemetry-lbl">Games Indexed</span></div>
            <div class="telemetry-pill"><span class="telemetry-val" id="count-systems">${state.systems.length}</span><span class="telemetry-lbl">Active Systems</span></div>
            <div class="telemetry-pill"><span class="telemetry-val" id="count-cores">8 + 10</span><span class="telemetry-lbl">Native & Libretro Cores</span></div>
          </div>
          <button type="button" class="btn-pill secondary clickable" data-action="skip-splash" style="background:rgba(246,231,216,0.10);border-color:rgba(246,231,216,0.35);color:#F4F1EC;">
            <span class="pad-glyph dark-on-light" style="background:#F6E7D8;color:#07080F;">A</span>
            <span>Press Any Key / [A] to Enter Home</span>
          </button>
        </section>

        <button type="button" class="early-skip-hint clickable" id="btn-early-skip" data-action="skip-splash">
          <span class="pad-glyph dark-on-light" style="width:25px;height:25px;font-size:12px;background:#F6E7D8;color:#07080F;">A</span>
          <span>Press Any Key to Skip</span>
        </button>
      </div>
    `;
  }

  function renderHome(state) {
    const homeGames = state.games.filter(g => !g.hidden && g.timesPlayed > 0).slice(0, 6);
    const heroGame = state.games.find(g => g.id === state.homeHeroId) || homeGames[0] || state.games[0];
    const sys = state.systems.find(s => s.id === heroGame.systemId);
    const activeCore = heroGame.coreOverride || (sys ? sys.defaultCore : "VenusRT");
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    const is16x9 = state.aspect === "16x9";
    const hasResume = heroGame.states && heroGame.states.length > 0;

    const topSystems = state.systems.slice(0, 5);
    const favMinis = state.games.filter(g => g.fav && !g.hidden).slice(0, 4);

    return `
      ${PilotArt.renderEclipseBackdrop(state, { dimmed: false, showLandscape: true, forHome: true })}

      <div class="screen-root home-screen-root">
        ${PilotArt.renderHeader(state)}

        <div class="screen-body" style="justify-content:space-between;">
          <section class="hero-content">
            <div class="hero-left">
              <div class="hero-eyebrow">
                <span style="width:8px;height:8px;border-radius:50%;background:var(--success);box-shadow:0 0 8px var(--success);"></span>
                <span>${heroGame.timesPlayed > 0 ? "CONTINUE PLAYING" : "FEATURED"} · ${esc(heroGame.console.toUpperCase())} · ${esc(activeCore.toUpperCase())} CORE</span>
              </div>

              ${PilotArt.renderMarquee(heroGame, is16x9 ? 44 : 50)}

              <div class="hero-meta">
                <span>${heroGame.year}</span>
                <span class="meta-dot"></span>
                <span>${esc(heroGame.genre)}</span>
                <span class="meta-dot"></span>
                <span>${esc(heroGame.players)} Player${heroGame.players === "1" ? "" : "s"}</span>
                <span class="meta-dot"></span>
                <span>Played ${esc(heroGame.played)}</span>
                ${hasResume ? `<span class="badge-pill badge-success">● Auto-Save Ready · ${esc(heroGame.states[0].when)}</span>` : ""}
              </div>

              <p class="hero-blurb">${esc(heroGame.description)}</p>

              <div class="hero-actions">
                <button type="button" class="btn-pill primary clickable" data-focus="home-cta-play" data-focus-default="true" data-action="launch-game" data-game="${heroGame.id}" data-mode="${hasResume ? 'ask' : 'fresh'}">
                  <span class="pad-glyph dark-on-light">${glyphs.confirm}</span>
                  <span>${hasResume ? "Resume Game" : "Play Game"}</span>
                </button>
                <button type="button" class="btn-pill secondary clickable" data-focus="home-cta-fresh" data-action="launch-game" data-game="${heroGame.id}" data-mode="fresh">
                  <span class="pad-glyph light-ring">${glyphs.north}</span>
                  <span>Launch Fresh</span>
                </button>
                <button type="button" class="btn-pill secondary clickable" data-focus="home-cta-details" data-action="open-game" data-game="${heroGame.id}">
                  <span class="pad-glyph light-ring">${glyphs.west}</span>
                  <span>Game Details</span>
                </button>
                <button type="button" class="fav-btn clickable ${heroGame.fav ? 'active' : ''}" data-focus="home-cta-fav" data-action="toggle-fav" data-game="${heroGame.id}" title="Toggle Favorite">♥</button>
              </div>
            </div>

            <div class="hero-media">
              <div class="hero-box-overlay">${PilotArt.renderBox3D(heroGame, is16x9 ? 168 : 192, is16x9 ? 216 : 246)}</div>
              <div class="live-video-frame clickable" data-action="open-game" data-game="${heroGame.id}">
                ${PilotArt.renderVideoStage(heroGame, is16x9 ? 576 : 640, is16x9 ? 324 : 360, "hero-preview-canvas", state.settings.PlayVideos, state.previewMuted)}
                <div class="live-video-scanlines"></div>
                <div class="live-video-vignette"></div>
                <div class="video-badge-live">
                  <span style="width:7px;height:7px;border-radius:50%;background:${state.settings.PlayVideos ? '#45C49E' : '#F0B45A'};"></span>
                  <span>${state.settings.PlayVideos ? "VIDEO PREVIEW" : "SCREENSHOT STILL"}</span>
                </div>
                <button type="button" class="video-badge-mute clickable" data-action="toggle-preview-mute" title="Toggle Preview Mute (R3)">
                  <span>${state.previewMuted ? "Muted (R3)" : "Audio On (R3)"}</span>
                </button>
                <div class="video-progress-row">
                  <div class="video-track"><div class="video-fill" id="hero-video-fill"></div></div>
                  <span class="mono" id="hero-video-time" style="font-size:11.5px;color:#F4F1EC;">0:14 / 0:42</span>
                </div>
              </div>
            </div>
          </section>

          <section class="shelf-section">
            <div class="shelf-header">
              <div>
                <span class="shelf-title">Continue Playing</span>
                <span class="shelf-sub">Focus any game to preview artwork & clip; press A to resume</span>
              </div>
              <button type="button" class="badge-pill badge-neutral clickable" data-action="open-all-games">View All ${totalIndexedGames(state).toLocaleString()} Games →</button>
            </div>
            <div class="shelf-row">
              ${homeGames.map(g => {
                const gs = state.systems.find(x => x.id === g.systemId);
                const gCore = g.coreOverride || (gs ? gs.defaultCore : "");
                const isSel = g.id === heroGame.id;
                return `
                  <button type="button" class="game-tile clickable ${isSel ? 'focused' : ''}" data-focus="home-tile-${g.id}" data-onfocus-action="set-home-hero" data-game="${g.id}" data-action="launch-or-focus-home">
                    <div class="tile-cover-wrap">
                      ${PilotArt.renderCover2D(g, 260, is16x9 ? 210 : 252, { radius: 13, fluid: true })}
                      <div class="tile-status-tag">${g.states.length ? `${g.states.length} State${g.states.length > 1 ? 's' : ''}` : g.consoleShort}</div>
                    </div>
                    <div class="tile-title">${esc(g.title)}</div>
                    <div class="tile-sub"><span>${esc(g.consoleShort)} · ${esc(gCore)}</span><span>${esc(g.played)}</span></div>
                  </button>
                `;
              }).join("")}
            </div>
          </section>

          <section class="below-fold">
            <div class="peek-panel">
              <div class="peek-head">
                <span class="peek-heading">Jump to System</span>
                <button type="button" class="peek-hint clickable" data-action="open-consoles-view">Browse All ${state.systems.length} Consoles →</button>
              </div>
              <div class="system-chips">
                ${topSystems.slice(0, 4).map(s => `
                  <button type="button" class="sys-chip clickable" data-focus="home-sys-${s.id}" data-action="jump-system" data-system="${s.id}">
                    ${PilotArt.planetSphere(s.planet, 22)}
                    <div style="min-width:0;">
                      <div class="sys-chip-name">${esc(s.short)}</div>
                      <div class="sys-chip-count">${s.gameCount} games</div>
                    </div>
                  </button>
                `).join("")}
                <button type="button" class="sys-chip clickable" data-focus="home-sys-all" data-action="open-consoles-view" style="border-color:rgba(246,231,216,0.34);">
                  <span style="width:22px;height:22px;border-radius:50%;background:rgba(246,231,216,0.14);display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:var(--corona);">14</span>
                  <div style="min-width:0;">
                    <div class="sys-chip-name">All 14</div>
                    <div class="sys-chip-count">Console Gallery ›</div>
                  </div>
                </button>
              </div>
            </div>

            <div class="peek-panel">
              <div class="peek-head">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="peek-heading">Pinned & Favorites</span>
                  ${(state.settings["AppSettings.CollectionPins"] || []).slice(0, 2).map(pn => {
                    const col = state.collections.find(c => c.name === pn);
                    return col ? `<button type="button" class="badge-pill badge-rose clickable" style="font-size:10.5px;padding:2px 8px;" data-action="open-collection" data-col="${col.id}">📌 ${esc(col.name)}</button>` : "";
                  }).join("")}
                </div>
                <button type="button" class="peek-hint clickable" data-action="nav" data-screen="collections">Open Collections →</button>
              </div>
              <div class="fav-mini-row">
                ${favMinis.map(g => `
                  <button type="button" class="fav-mini-card clickable" data-focus="home-fav-${g.id}" data-action="open-game" data-game="${g.id}">
                    <div style="width:38px;height:50px;border-radius:6px;overflow:hidden;flex-shrink:0;">
                      ${PilotArt.renderCover2D(g, 38, 50, { compact: true, radius: 5 })}
                    </div>
                    <div style="min-width:0;">
                      <div style="font-size:12.5px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(g.title.split(':')[0])}</div>
                      <div style="font-size:11px;color:var(--dim);margin-top:2px;">${esc(g.consoleShort)} · ★ ${esc(g.displayRating)}</div>
                    </div>
                  </button>
                `).join("")}
              </div>
            </div>
          </section>
        </div>

        ${PilotArt.renderFooter(state, [
          { key: "CONFIRM", label: "Resume / Play", primary: true },
          { key: "NORTH", label: "Launch Fresh" },
          { key: "WEST", label: "Game Details" },
          { key: "LB / RB", label: "Switch Tab", pill: true },
          { key: "Start", label: "Quick Menu", pill: true }
        ], `<span>${totalIndexedGames(state).toLocaleString()} Games · ${state.systems.length} Systems · 8 Native + 10 Libretro Cores</span>`)}
      </div>
    `;
  }

  function sortLabelFor(sortId) {
    const found = PilotData.SORT_OPTIONS.find(s => s.id === sortId);
    if (found) return found.label;
    const legacy = { name: "Name (A–Z)", last: "Last Played (Newest)", rating: "Rating (High–Low)", year: "Release Date (Oldest)", played: "Play Time (Longest)" };
    return legacy[sortId] || "Last Played (Newest)";
  }

  function getFilteredLibraryGames(state) {
    const showHidden = state.settings.ShowHiddenGames === "true";
    let list = state.games.filter(g => showHidden || !g.hidden);

    if (state.lib.system === "fav") {
      list = list.filter(g => g.fav);
    } else if (state.lib.system.startsWith("col:")) {
      const cid = state.lib.system.slice(4);
      const col = state.collections.find(c => c.id === cid);
      const ids = getCollectionGameIds(state, col);
      if (col) list = list.filter(g => ids.includes(g.id));
    } else if (state.lib.system !== "all" && state.lib.system !== "consoles") {
      list = list.filter(g => g.systemId === state.lib.system);
    }

    const lf = state.lib.filter || "every";
    if (lf === "fav") list = list.filter(g => g.fav);
    else if (lf === "unplayed") list = list.filter(g => g.playedMin === 0 || g.timesPlayed === 0);
    else if (lf === "packaged") list = list.filter(g => g.pkg && g.pkg.mode !== "loose");
    else if (lf === "patched") list = list.filter(g => g.pkg && g.pkg.layers && g.pkg.layers.length > 0);
    else if (lf === "multidisc") list = list.filter(g => g.discs && g.discs.length > 1);
    else if (lf === "missing") list = list.filter(g => g.scrapeMissing && g.scrapeMissing.length > 0);

    if (state.lib.genre !== "All") {
      list = list.filter(g => g.genre.toLowerCase().includes(state.lib.genre.toLowerCase()));
    }
    if (state.lib.letter && state.lib.letter !== "★" && state.lib.letter !== "#") {
      list = list.filter(g => g.title.toUpperCase().startsWith(state.lib.letter));
    }

    const favFirst = state.settings["BigPictureCollections.FavoritesFirst"];
    const sortKey = state.lib.sort || "last, descending";
    const [field, dir] = sortKey.includes(",") ? sortKey.split(",").map(s => s.trim()) : [sortKey, sortKey === "name" ? "ascending" : "descending"];
    const mul = dir === "ascending" ? 1 : -1;

    list = [...list].sort((a, b) => {
      if (favFirst && a.fav !== b.fav) return a.fav ? -1 : 1;
      if (field === "last" || field === "last played") return mul * ((a.lastPlayedTs || 0) - (b.lastPlayedTs || 0));
      if (field === "rating") return mul * (parseFloat(a.displayRating) - parseFloat(b.displayRating));
      if (field === "year" || field === "release date") return mul * ((a.year || 0) - (b.year || 0));
      if (field === "played" || field === "play time") return mul * ((a.playedMin || 0) - (b.playedMin || 0));
      if (field === "times played") return mul * ((a.timesPlayed || 0) - (b.timesPlayed || 0));
      if (field === "developer") return mul * (a.dev || "").localeCompare(b.dev || "");
      if (field === "publisher") return mul * (a.publisher || "").localeCompare(b.publisher || "");
      if (field === "genre") return mul * (a.genre || "").localeCompare(b.genre || "");
      if (field === "players") return mul * (parseInt((a.players || "1").split("-").pop(), 10) - parseInt((b.players || "1").split("-").pop(), 10));
      return mul * a.sortName.localeCompare(b.sortName);
    });
    return list;
  }

  const SYSTEM_VISUALS = {
    all:       { hue: "#F6E7D8", coreHue: "#F6E7D8", boxRatio: [0.75, 1], ratioLabel: "MIXED BOX ART" },
    snes:      { hue: "#E8B34B", coreHue: "#FFEBB5", boxRatio: [1.37, 1], ratioLabel: "SNES BOX · 1.37 : 1" },
    psx:       { hue: "#7CC7F0", coreHue: "#BFE3F5", boxRatio: [1, 1],    ratioLabel: "PS1 JEWEL · 1.00 : 1" },
    n64:       { hue: "#EE4E66", coreHue: "#FFC2A8", boxRatio: [1.37, 1], ratioLabel: "N64 BOX · 1.37 : 1" },
    md:        { hue: "#6FAE5A", coreHue: "#D9F5C4", boxRatio: [0.71, 1], ratioLabel: "GENESIS CASE · 0.71 : 1" },
    nes:       { hue: "#E07A9B", coreHue: "#F3CFE3", boxRatio: [0.73, 1], ratioLabel: "NES BOX · 0.73 : 1" },
    gb:        { hue: "#7FA6D9", coreHue: "#D6E6FF", boxRatio: [1, 1],    ratioLabel: "GB BOX · 1.00 : 1" },
    gbc:       { hue: "#5CA8E6", coreHue: "#DCF1FF", boxRatio: [1, 1],    ratioLabel: "GBC BOX · 1.00 : 1" },
    ps2:       { hue: "#3F6FE0", coreHue: "#CFE0FF", boxRatio: [0.71, 1], ratioLabel: "PS2 DVD · 0.71 : 1" },
    saturn:    { hue: "#9D8DF2", coreHue: "#E4DDFF", boxRatio: [0.64, 1], ratioLabel: "SATURN CASE · 0.64 : 1" },
    dreamcast: { hue: "#F09B59", coreHue: "#FFE3C4", boxRatio: [1, 1],    ratioLabel: "DC JEWEL · 1.00 : 1" },
    sms:       { hue: "#4FA87A", coreHue: "#C8F0DA", boxRatio: [0.71, 1], ratioLabel: "SMS CASE · 0.71 : 1" },
    mcd:       { hue: "#58B982", coreHue: "#D9F5C4", boxRatio: [0.68, 1], ratioLabel: "SEGA CD · 0.68 : 1" },
    "32x":     { hue: "#E88B5A", coreHue: "#FFD5BE", boxRatio: [0.71, 1], ratioLabel: "32X BOX · 0.71 : 1" },
    sg1000:    { hue: "#4FA87A", coreHue: "#C8F0DA", boxRatio: [0.71, 1], ratioLabel: "SG-1000 · 0.71 : 1" }
  };

  function getSystemVisuals(sysId) {
    return SYSTEM_VISUALS[sysId] || SYSTEM_VISUALS.all;
  }

  function getConsolesListing(state) {
    const show = state.lib.consoleShow || "all";
    const order = state.lib.consoleSort || "count";
    let list = [...state.systems];
    if (show === "tv") list = list.filter(s => s.isTv);
    else if (show === "handheld") list = list.filter(s => !s.isTv);
    else if (show === "bios") list = list.filter(s => s.startsEmpty);

    if (order === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    else if (order === "year") list.sort((a, b) => a.releaseYear - b.releaseYear || a.name.localeCompare(b.name));
    else list.sort((a, b) => b.gameCount - a.gameCount || a.name.localeCompare(b.name));

    const items = list.map(s => ({ key: s.id, sys: s }));
    if (show === "all" && items.length > 0) {
      items.unshift({ key: "all", sys: null });
    }
    return items;
  }

  function getAvailableLetters(state) {
    const showHidden = state.settings.ShowHiddenGames === "true";
    let list = state.games.filter(g => showHidden || !g.hidden);
    if (state.lib.system === "fav") {
      list = list.filter(g => g.fav);
    } else if (state.lib.system.startsWith("col:")) {
      const col = state.collections.find(c => c.id === state.lib.system.slice(4));
      const ids = getCollectionGameIds(state, col);
      if (col) list = list.filter(g => ids.includes(g.id));
    } else if (state.lib.system !== "all" && state.lib.system !== "consoles") {
      list = list.filter(g => g.systemId === state.lib.system);
    }
    const present = new Set();
    let hasDigit = false;
    list.forEach(g => {
      const ch = (g.title || "").trim().charAt(0).toUpperCase();
      if (ch >= "A" && ch <= "Z") present.add(ch);
      else if (ch) hasDigit = true;
    });
    const sorted = Array.from(present).sort();
    return hasDigit ? ["★", "#", ...sorted] : ["★", ...sorted];
  }

  function starMarkSvg(filled = true, size = 16, color = "currentColor") {
    return filled
      ? `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}" style="display:block;flex-shrink:0;"><path d="M12 2.4l2.9 6 6.6.9-4.8 4.6 1.2 6.6L12 17.3l-5.9 3.2 1.2-6.6-4.8-4.6 6.6-.9L12 2.4z"/></svg>`
      : `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" style="display:block;flex-shrink:0;"><path d="M12 3.2l2.6 5.4 6 .8-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6-4.3-4.2 6-.8L12 3.2z"/></svg>`;
  }

  function tileIconSvg(kind) {
    switch (kind) {
      case "chip": return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>`;
      case "shader": return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/></svg>`;
      case "cal": return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>`;
      case "clock": return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.8 2M9 2h6"/></svg>`;
      case "save": return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/></svg>`;
      default: return `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.4l2.9 6 6.6.9-4.8 4.6 1.2 6.6L12 17.3l-5.9 3.2 1.2-6.6-4.8-4.6 6.6-.9L12 2.4z"/></svg>`;
    }
  }

  function renderMonolithArtwork(state, sys, isFocused) {
    if (!sys) {
      const picks = ["chrono_trigger", "castlevania_sotn", "ocarina_of_time", "sonic_2"]
        .map(id => state.games.find(g => g.id === id))
        .filter(Boolean);
      const list = picks.length >= 4 ? picks : state.games.slice(0, 4);
      return `
        <div class="con2-all-prism">
          ${list.slice(0, 4).map(g => `
            <div class="con2-prism-slice">${PilotArt.renderFanart(g, 380, 170)}</div>
          `).join("")}
        </div>
      `;
    }
    const cGames = state.games.filter(g => g.systemId === sys.id && !g.hidden);
    if (cGames.length >= 2) {
      const picks = cGames.slice(0, 3);
      return `
        <div class="con2-slices" style="grid-template-rows:repeat(${picks.length}, 1fr);">
          ${picks.map(g => `
            <div class="con2-slice">${PilotArt.renderFanart(g, isFocused ? 400 : 340, 220)}</div>
          `).join("")}
        </div>
      `;
    }
    const onlyGame = cGames[0] || state.games[0];
    return `<div class="con2-single-art">${PilotArt.renderFanart(onlyGame, isFocused ? 400 : 340, 560)}</div>`;
  }

  function renderConsolesScreen(state, allVisibleGames) {
    const is16x9 = state.aspect === "16x9";
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    const items = getConsolesListing(state);
    const showKey = state.lib.consoleShow || "all";
    const sortKey = state.lib.consoleSort || "count";
    const focusKey = items.some(it => it.key === state.lib.consoleFocusId)
      ? state.lib.consoleFocusId
      : (items[0] ? items[0].key : "all");
    const focusItem = items.find(it => it.key === focusKey) || items[0] || { key: "all", sys: null };
    const focusSys = focusItem.sys;
    const focusVis = getSystemVisuals(focusItem.key);
    const totalGames = totalIndexedGames(state);

    const chips = [
      { key: "all", label: "Every Console", count: state.systems.length },
      { key: "tv", label: "TV Consoles", count: state.systems.filter(s => s.isTv).length },
      { key: "handheld", label: "Handhelds", count: state.systems.filter(s => !s.isTv).length },
      { key: "bios", label: "Bootable BIOS", count: state.systems.filter(s => s.startsEmpty).length }
    ];
    const sortLabels = { count: "Most Games", name: "Name (A–Z)", year: "Release Year" };
    const focusIdx = Math.max(0, items.findIndex(it => it.key === focusItem.key));

    return `
      ${PilotArt.renderEclipseBackdrop(state, { dimmed: true, showLandscape: true, moonX: 1036, moonY: 206, moonR: 112, accentOverride: focusVis.hue })}

      <div class="screen-root con2-root">
        ${PilotArt.renderHeader(state)}

        <div class="con2-utility-bar">
          <div class="con2-chips">
            ${chips.map(ch => `
              <button type="button" class="con2-chip clickable ${ch.key === showKey ? 'active' : ''}" data-action="set-console-show" data-show="${ch.key}">
                <span>${esc(ch.label)}</span>
                <span class="con2-chip-cnt">${ch.count}</span>
              </button>
            `).join("")}
            <button type="button" class="con2-sort-pill clickable" data-action="cycle-console-sort">
              <span class="pad-glyph pill-key" style="min-width:22px;height:22px;font-size:11px;">${glyphs.north}</span>
              <span>Sort: <strong>${esc(sortLabels[sortKey] || "Most Games")}</strong></span>
            </button>
          </div>

          <div class="con2-focus-wrap">
            ${focusSys && focusSys.startsEmpty ? `
              <button type="button" class="sys-opt-btn clickable" data-action="launch-bios" data-system="${focusSys.id}" style="border-color:rgba(69,196,158,0.45);">
                <span>Start Console (BIOS)</span>
              </button>
            ` : ""}
            <div class="con2-focus-pill">
              ${focusSys ? PilotArt.planetSphere(focusSys.planet, 18) : PilotArt.crescentSvg(18)}
              <span style="font-weight:600;color:var(--ink);">${esc(focusSys ? focusSys.name : "All Games")}</span>
              <span class="mono" style="font-size:12px;color:var(--dim);">${focusSys ? `${focusSys.gameCount} games` : `${totalGames.toLocaleString()} games`}</span>
            </div>
          </div>
        </div>

        <main class="con2-shelf" aria-label="Consoles Shelf">
          ${items.map(it => {
            const s = it.sys;
            const isAll = !s;
            const isFocused = it.key === focusItem.key;
            const vis = getSystemVisuals(it.key);
            const activeCore = s ? s.defaultCore : "8 Native + 10 Libretro";
            const missBios = s && s.firmware.some(f => f.required && f.status === "Missing required");
            const countNum = s ? s.gameCount : totalGames;
            const topTag = s ? `${s.maker.toUpperCase()} · ${s.releaseYear}` : `${state.systems.length} SYSTEMS`;
            const eyebrow = s
              ? `${s.short}${s.startsEmpty ? " · Empty BIOS Boot" : (s.isTv ? " · Home Console" : " · Handheld")}`
              : "Every Indexed Title";
            const titleText = s ? s.name : "All Games";

            return `
              <button type="button"
                class="con2-monolith clickable ${isFocused ? 'focused' : ''}"
                data-focus="con-plate-${it.key}"
                ${isFocused ? 'data-focus-default="true"' : ''}
                data-onfocus-action="select-lib-console"
                data-system="${it.key}"
                data-action="open-console-monolith"
                style="--sys-hue:${vis.hue};--sys-core-hue:${vis.coreHue};">
                <div class="con2-art">${renderMonolithArtwork(state, s, isFocused)}</div>
                <div class="con2-shade"></div>
                <div class="con2-hue-glow" style="background:${vis.hue};"></div>

                <div class="con2-top">
                  ${s ? PilotArt.planetSphere(s.planet, isFocused ? 40 : 32) : PilotArt.crescentSvg(isFocused ? 36 : 30)}
                  <span class="con2-tag">${esc(topTag)}</span>
                </div>

                <div class="con2-bottom">
                  <div class="con2-eyebrow">${esc(eyebrow)}</div>
                  <h2 class="con2-title">${esc(titleText)}</h2>
                  <div class="con2-rule"></div>
                  <div class="con2-meta">
                    <span class="con2-core ${missBios ? 'warn' : ''}">${missBios ? "BIOS Needed" : esc(activeCore)}</span>
                    <span class="con2-count">${countNum.toLocaleString()} games</span>
                  </div>
                  ${isFocused ? `
                    <div class="con2-cta">
                      <span class="con2-cta-glyph">${glyphs.confirm}</span>
                      <span>Browse ${countNum.toLocaleString()} Games</span>
                    </div>
                  ` : ""}
                </div>
              </button>
            `;
          }).join("")}
        </main>

        ${PilotArt.renderFooter(state, [
          { key: "CONFIRM", label: "Open Console", primary: true },
          { key: "WEST", label: focusSys ? "Console Settings" : "Random Game" },
          { key: "NORTH", label: "Sort Consoles" },
          { key: "◀ / ▶", label: "Browse Gallery", pill: true },
          { key: "LT / RT", label: "Jump System", pill: true },
          { key: "LB / RB", label: "Section", pill: true }
        ], `
          <div class="con2-scrub-dots">
            ${items.slice(0, 10).map((it, idx) => `
              <span class="con2-scrub-dot ${idx === Math.min(focusIdx, 9) ? 'active' : ''}"></span>
            `).join("")}
          </div>
          <span class="mono" style="margin-left:6px;">${String(focusIdx + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")} · ${totalGames.toLocaleString()} Games</span>
        `)}
      </div>
    `;
  }

  function renderGamesScreen(state, allVisibleGames) {
    const is16x9 = state.aspect === "16x9";
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    const isAll = state.lib.system === "all";
    const isCol = state.lib.system.startsWith("col:");
    const isFavSection = state.lib.system === "fav";
    const colObj = isCol ? state.collections.find(c => c.id === state.lib.system.slice(4)) : null;
    const sectionSys = (!isAll && !isCol && !isFavSection) ? (state.systems.find(s => s.id === state.lib.system) || null) : null;

    const games = getFilteredLibraryGames(state);
    const focused = games.find(g => g.id === state.lib.selectedGameId) || games[0] || allVisibleGames[0];
    const focusSys = (focused && state.systems.find(s => s.id === focused.systemId)) || state.systems[0];
    const sectionVis = getSystemVisuals(sectionSys ? sectionSys.id : focusSys.id);
    const cardVis = getSystemVisuals(focusSys.id);
    const activeCore = (focused && focused.coreOverride) || focusSys.defaultCore;
    const sectionCore = sectionSys ? sectionSys.defaultCore : activeCore;
    const shaderName = PilotScreensToolsSettings.shaderShortName(PilotScreensToolsSettings.getActiveShaderId(state, focusSys.id));
    const focusMissingBios = focusSys.firmware.some(f => f.required && f.status === "Missing required");
    const layerCnt = focused && focused.pkg && focused.pkg.layers ? focused.pkg.layers.length : 0;

    // Console stepper labels (<LB] Prev · Next [RB>) matching Games.qml
    const stepIds = ["all", ...state.systems.map(s => s.id)];
    const stepCurIdx = Math.max(0, stepIds.indexOf(sectionSys ? sectionSys.id : "all"));
    const prevId = stepIds[(stepCurIdx - 1 + stepIds.length) % stepIds.length];
    const nextId = stepIds[(stepCurIdx + 1) % stepIds.length];
    const stepLabel = (id) => id === "all" ? "All Games" : (state.systems.find(s => s.id === id)?.short || id);

    // Filter labels & A-Z letters
    const filterLabels = {
      every: "Every Game", fav: "Favorites", unplayed: "Not Played",
      packaged: "Packaged", patched: "Soft-Patched", multidisc: "Multi-Disc", missing: "Missing Media"
    };
    const letters = getAvailableLetters(state);

    // Natural-aspect bottom-anchored Cover Hero math (R-20261130-5)
    const colMaxW = is16x9 ? 416 : 446;
    const colTop = is16x9 ? 118 : 136;
    const colBottom = is16x9 ? 992 : 1098;
    const footH = is16x9 ? 116 : 128;
    const borderPx = 6;
    const artMaxH = (colBottom - colTop) - footH - borderPx;
    const ratio = cardVis.boxRatio[0] / cardVis.boxRatio[1];
    const artW = Math.round(Math.min(colMaxW, artMaxH * ratio));
    const artH = Math.round(artW / ratio);
    const cardTop = colBottom - (artH + footH + borderPx);
    const moonR = cardTop > 540 ? 78 : cardTop > 430 ? 68 : 56;
    const moonY = Math.round(Math.max(114, Math.min(cardTop * 0.52, cardTop - 138)));
    const moonX = 944;

    const headingTitle = sectionSys ? sectionSys.name : (colObj ? colObj.name : (isFavSection ? "Favorites" : "All Games"));
    const sectionCount = sectionSys ? sectionSys.gameCount : games.length;
    const focusedIndex = focused ? Math.max(0, games.findIndex(g => g.id === focused.id)) : 0;
    const ratingVal = focused ? Math.round(parseFloat(focused.displayRating) || 5) : 5;
    const videoH = is16x9 ? 256 : 318;

    return `
      ${PilotArt.renderEclipseBackdrop(state, { dimmed: true, showLandscape: true, moonX, moonY, moonR, accentOverride: sectionVis.hue })}

      <div class="gl2-shell" style="--sys-hue:${sectionVis.hue};--sys-core-hue:${sectionVis.coreHue};">
        <!-- Left Sidebar Monolith -->
        <aside class="gl2-left">
          <div class="gl2-crumb-bar">
            <button type="button" class="gl2-crumb-trail clickable" data-action="open-consoles-view" title="Back to Console Selection">
              ${PilotArt.crescentSvg(21)}
              <span>Library</span>
              <span style="color:var(--dim);">/</span>
              <span style="color:var(--ink);font-weight:600;">Consoles</span>
            </button>
            <div class="gl2-console-step">
              <button type="button" class="gl2-step-btn clickable" data-action="step-lib-console" data-dir="-1">
                <span>◀ ${esc(glyphs.l1)}</span>
                <span class="gl2-step-name">${esc(stepLabel(prevId))}</span>
              </button>
              <span style="color:var(--dim);">·</span>
              <button type="button" class="gl2-step-btn clickable" data-action="step-lib-console" data-dir="1">
                <span class="gl2-step-name">${esc(stepLabel(nextId))}</span>
                <span>${esc(glyphs.r1)} ▶</span>
              </button>
            </div>
          </div>

          <div class="gl2-console-header">
            ${sectionSys ? PilotArt.planetSphere(sectionSys.planet, 46) : PilotArt.crescentSvg(42)}
            <div class="gl2-console-text">
              <h1 class="gl2-console-title">${esc(headingTitle)}</h1>
              <div class="gl2-console-sub">
                <span style="color:var(--ink);font-weight:600;">${sectionCount} ${sectionCount === 1 ? "game" : "games"}</span>
                ${sectionSys ? `
                  <span style="color:var(--dim);">·</span>
                  <span class="gl2-core-badge" style="color:${sectionVis.coreHue};background:${sectionVis.hue}26;border-color:${sectionVis.hue}80;">${esc(sectionCore)}</span>
                ` : ""}
                <button type="button" class="gl2-filter-pill clickable" data-action="cycle-lib-filter">${esc(filterLabels[state.lib.filter || "every"] || "Every Game")}</button>
                ${sectionSys && sectionSys.startsEmpty ? `
                  <button type="button" class="gl2-filter-pill clickable" data-action="launch-bios" data-system="${sectionSys.id}" style="border-color:rgba(69,196,158,0.45);color:var(--success);">BIOS</button>
                ` : ""}
              </div>
            </div>
          </div>

          <div class="gl2-workspace">
            <div class="gl2-az-rail" aria-label="Alphabetical Jump">
              <button type="button" class="gl2-az-trig clickable" data-action="cycle-lib-system" data-dir="-1">${esc(glyphs.l2)}</button>
              <div class="gl2-az-letters">
                ${letters.map(ch => `
                  <button type="button" class="gl2-az-letter clickable ${(state.lib.letter || "★") === ch ? 'active' : ''}" data-action="set-lib-letter" data-letter="${ch}">${ch}</button>
                `).join("")}
              </div>
              <button type="button" class="gl2-az-trig clickable" data-action="cycle-lib-system" data-dir="1">${esc(glyphs.r2)}</button>
            </div>

            <div class="gl2-game-list">
              ${games.length === 0 ? `
                <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:var(--muted);text-align:center;padding:24px;">
                  <div style="font-size:20px;font-weight:600;color:var(--ink);">No matching games</div>
                  <p style="font-size:14px;">Clear the active letter or quick filter to restore titles.</p>
                  <button type="button" class="btn-pill primary sm clickable" data-action="clear-lib-filters" data-focus="lib-clear" data-focus-default="true">Reset Filters</button>
                </div>
              ` : `
                <div class="gl2-rows">
                  ${games.map(g => {
                    const isSel = focused && g.id === focused.id;
                    const tag = g.states && g.states.length > 0 ? "Paused" : (isAll || isCol || isFavSection ? g.consoleShort : "");
                    return `
                      <button type="button"
                        class="gl2-row clickable ${isSel ? 'selected focused' : ''}"
                        data-focus="lib-game-${g.id}"
                        ${isSel ? 'data-focus-default="true"' : ''}
                        data-onfocus-action="select-lib-game"
                        data-game="${g.id}"
                        data-action="launch-or-focus-lib">
                        <div class="gl2-row-left">
                          <span class="gl2-row-icon">
                            ${g.fav ? starMarkSvg(true, 16, isSel ? "var(--corona-ink)" : "var(--corona)") : ""}
                          </span>
                          <span class="gl2-row-title">${esc(g.title)}</span>
                        </div>
                        ${tag ? `<span class="gl2-row-tag">${esc(tag)}</span>` : ""}
                      </button>
                    `;
                  }).join("")}
                </div>
              `}

              <div class="gl2-counter-bar">
                <button type="button" class="clickable" data-action="cycle-lib-sort" style="color:inherit;text-transform:uppercase;">SORT: ${esc(sortLabelFor(state.lib.sort))}</button>
                <span style="color:var(--ink);font-weight:700;">${String(focusedIndex + 1).padStart(3, "0")} / ${String(games.length).padStart(3, "0")}</span>
              </div>
            </div>
          </div>
        </aside>

        <!-- Right Stage (~64%): Landscape backdrop + Center natural-ratio cover hero + Telemetry monolith -->
        <main class="gl2-right">
          <div class="gl2-right-topbar">
            ${PilotArt.renderStatusPill(state)}
          </div>

          <div class="gl2-ground-glow" style="background:${cardVis.hue};"></div>

          <div class="gl2-hero-col">
            <article class="gl2-card" style="width:${artW + 4}px;box-shadow:0 0 0 5px ${cardVis.hue}26, 0 0 48px ${cardVis.hue}66, 0 32px 76px rgba(0,0,0,0.82);">
              <div class="gl2-art" style="width:${artW}px;height:${artH}px;">
                ${PilotArt.renderCover2D(focused, artW, artH, { radius: 0, naturalBleed: true })}
                <div class="gl2-art-pills">
                  ${focused.states && focused.states.length > 0
                    ? `<span class="gl2-badge"><span class="live-dot" style="background:#F0B45A;box-shadow:0 0 8px #F0B45A;"></span>Paused · ${focused.states.length} ${focused.states.length === 1 ? "save" : "saves"}</span>`
                    : `<span class="gl2-badge" style="color:var(--muted);">Ready to play</span>`}
                  ${focused.fav ? `<span class="gl2-badge fav">${starMarkSvg(true, 13, "#F6E7D8")}Favourite</span>` : ""}
                </div>
              </div>

              <div class="gl2-foot">
                <div class="gl2-foot-hue" style="background:${cardVis.hue};"></div>
                <div class="gl2-foot-row">
                  <span class="gl2-foot-eyebrow">Cover Art · ${esc(focusSys.short)}</span>
                  <span class="gl2-ratio">${esc(cardVis.ratioLabel)}</span>
                </div>
                <div class="gl2-foot-row">
                  <h2 class="gl2-title">${esc(focused.title)}</h2>
                  <span class="gl2-core-chip" style="color:${cardVis.coreHue};background:${cardVis.hue}26;border:1px solid ${cardVis.hue}80;">${esc(activeCore)}</span>
                </div>
                <div class="gl2-foot-row">
                  <span class="gl2-rate">${[0,1,2,3,4].map(i => starMarkSvg(i < ratingVal, 15, i < ratingVal ? "var(--corona)" : "var(--dim)")).join("")}<b>${esc(focused.displayRating)}</b></span>
                  <button type="button" class="gl2-yhint clickable" data-action="toggle-fav" data-game="${focused.id}">
                    <span class="pad-glyph light-ring" style="width:22px;height:22px;font-size:11px;">${glyphs.north}</span>
                    <span>${focused.fav ? "Favourited" : "Favourite"}</span>
                  </button>
                </div>
              </div>
            </article>
          </div>

          <section class="gl2-tele">
            <div class="gl2-tele-head">
              <span class="gl2-tele-lbl">
                <span class="live-dot" style="background:${state.settings.PlayVideos ? "#45C49E" : "#8E94AB"};${state.settings.PlayVideos ? "" : "box-shadow:none;"}"></span>
                <span>${state.settings.PlayVideos ? "Gameplay preview" : "Screenshot preview"}</span>
              </span>
              <div style="display:flex;align-items:center;gap:8px;">
                <div class="gl2-src-chain">
                  <span class="${state.settings.PlayVideos ? "on" : ""}">Video</span>
                  <i>▸</i>
                  <span>Fanart</span>
                  <i>▸</i>
                  <span class="${!state.settings.PlayVideos ? "on" : ""}">Cover</span>
                </div>
                <button type="button" class="gl2-mute-btn clickable" data-action="toggle-preview-mute">${state.previewMuted ? "Muted" : "Audio On"}</button>
              </div>
            </div>

            <div class="gl2-video" style="height:${videoH}px;box-shadow:0 0 0 1.5px ${cardVis.hue}4D, 0 0 36px ${cardVis.hue}33, 0 18px 42px rgba(0,0,0,0.58);">
              ${PilotArt.renderVideoStage(focused, 598, videoH, "lib-preview-canvas", state.settings.PlayVideos, state.previewMuted)}
              <div class="live-video-scanlines"></div>
              <div class="gl2-video-bar">
                <span>${state.settings.PlayVideos ? "CLIP" : "STILL"}</span>
                <div class="gl2-vtrack"><div></div></div>
                <span>${state.previewMuted ? "Muted" : "Audio On"}</span>
              </div>
            </div>

            <div class="gl2-tiles">
              <div class="gl2-tile hl" style="background:${cardVis.hue}14;border-color:${cardVis.hue}4D;"><span class="k">${tileIconSvg("chip")}CORE</span><span class="v">${esc(activeCore)}</span></div>
              <div class="gl2-tile"><span class="k">${tileIconSvg("shader")}SHADER</span><span class="v">${esc(shaderName)}</span></div>
              <div class="gl2-tile"><span class="k">${tileIconSvg("cal")}RELEASED</span><span class="v">${focused.year} · ${esc(focused.players)}P</span></div>
              <div class="gl2-tile"><span class="k">${tileIconSvg("clock")}PLAYED</span><span class="v">${esc(focused.played)}</span></div>
              <div class="gl2-tile"><span class="k">${tileIconSvg("save")}SAVES</span><span class="v">${focused.states && focused.states.length ? `${focused.states.length} ${focused.states.length === 1 ? "state" : "states"}` : "None"}</span></div>
              <div class="gl2-tile"><span class="k">${tileIconSvg("star")}RATING</span><span class="v">${esc(focused.displayRating)} / 5</span></div>
            </div>

            <p class="gl2-syn">${esc(focused.description)}</p>

            <div class="gl2-badges">
              ${focused.states && focused.states.length
                ? `<span class="badge-pill badge-success" style="font-size:11.5px;">● Auto-Save Ready</span>`
                : `<span class="badge-pill badge-neutral" style="font-size:11.5px;">No saves yet</span>`}
              ${layerCnt > 0 ? `<span class="badge-pill badge-rose" style="font-size:11.5px;">${layerCnt} Patch Layer${layerCnt > 1 ? "s" : ""}</span>` : ""}
              ${focused.discs ? `<span class="badge-pill badge-warn" style="font-size:11.5px;">Disc ${(focused.activeDisc || 0) + 1}/${focused.discs.length}</span>` : ""}
              ${focused.chd && focused.chd.status === "verified" ? `<span class="badge-pill badge-success" style="font-size:11.5px;">CHD Verified</span>` : ""}
              ${focusMissingBios ? `<span class="badge-pill badge-danger" style="font-size:11.5px;">BIOS Missing</span>` : ""}
            </div>

            <div class="gl2-act">
              <button type="button" class="btn-pill primary clickable" data-action="launch-game" data-game="${focused.id}" data-mode="${focused.states && focused.states.length ? 'ask' : 'fresh'}" style="flex:1.2;justify-content:center;">
                <span class="pad-glyph dark-on-light">${glyphs.confirm}</span>
                <span>${focused.states && focused.states.length ? "Play / Resume" : "Play"}</span>
              </button>
              <button type="button" class="btn-pill secondary clickable" data-action="open-game" data-game="${focused.id}" style="flex:1;justify-content:center;">
                <span class="pad-glyph light-ring">${glyphs.west}</span>
                <span>Game Page</span>
              </button>
              <button type="button" class="btn-pill secondary clickable" data-action="open-overlay" data-overlay="list-card" style="flex:0.85;justify-content:center;">
                <span class="pad-glyph pill-key">${glyphs.select}</span>
                <span>Options</span>
              </button>
            </div>
          </section>
        </main>

        <div class="gl2-footer-wrap">
          ${PilotArt.renderFooter(state, [
            { key: "CONFIRM", label: focused.states && focused.states.length ? "Play / Resume" : "Play", primary: true },
            { key: "BACK", label: "Consoles", action: "open-consoles-view" },
            { key: "WEST", label: "Game Page" },
            { key: "NORTH", label: "Favourite" },
            { key: "LB / RB", label: "Console", pill: true },
            { key: "LT / RT", label: "Letter", pill: true },
            { key: "Select", label: "Options", pill: true }
          ], `
            ${PilotArt.planetSphere(focusSys.planet, 20)}
            <span>${esc(focusSys.name)}</span>
            <span class="mono" style="color:var(--ink);font-weight:700;">${String(focusedIndex + 1).padStart(3, "0")} / ${String(games.length).padStart(3, "0")}</span>
          `)}
        </div>
      </div>
    `;
  }

  function renderLibrary(state) {
    const allVisibleGames = state.games.filter(g => state.settings.ShowHiddenGames === "true" || !g.hidden);
    if (allVisibleGames.length === 0) {
      return `
        ${PilotArt.renderEclipseBackdrop(state, { dimmed: true, showLandscape: true })}
        <div class="screen-root">
          ${PilotArt.renderHeader(state)}
          <div class="wb-pane" style="flex:1;align-items:center;justify-content:center;text-align:center;gap:16px;">
            ${PilotArt.crescentSvg(64)}
            <h2 style="font-size:28px;font-weight:700;">No Games Indexed Yet</h2>
            <p style="max-width:560px;font-size:15px;color:var(--muted);line-height:1.55;">
              Point EmuSen at your ROM library folder (strictly read-only), or boot a disc/cartridge-free console directly into its system menu.
            </p>
            <div style="display:flex;gap:12px;">
              <button type="button" class="btn-pill primary clickable" data-action="open-settings-sec" data-section="library">Configure ROM Folder</button>
              <button type="button" class="btn-pill secondary clickable" data-action="launch-bios" data-system="psx">Start Console Without Disc</button>
              <button type="button" class="btn-pill secondary clickable" data-action="scan-library">Scan Library</button>
            </div>
          </div>
          ${PilotArt.renderFooter(state, [
            { key: "CONFIRM", label: "Configure", primary: true },
            { key: "LB / RB", label: "Section", pill: true }
          ], `<span>0 Games · Read-Only Library Scan</span>`)}
        </div>
      `;
    }
    if (state.lib.viewMode === "consoles") {
      return renderConsolesScreen(state, allVisibleGames);
    }
    return renderGamesScreen(state, allVisibleGames);
  }

  function renderGameDetails(state) {
    const game = state.games.find(g => g.id === state.gamePage.id) || state.games[0];
    const sys = state.systems.find(s => s.id === game.systemId) || state.systems[0];
    const activeCore = game.coreOverride || sys.defaultCore;
    const is16x9 = state.aspect === "16x9";
    const subpage = state.gamePage.subpage; // null | 'edit' | 'cover' | 'scrape' | 'viewer' | 'pdf' | 'crop' | 'package'
    const tab = state.gamePage.tab; // 'overview' | 'states' | 'media' | 'details' | 'options' | 'cheats'
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);

    // Fullscreen Media & Video Viewer (11d)
    if (subpage === "viewer") {
      const idx = state.gamePage.viewerIdx || 0;
      const mediaList = PilotData.MEDIA_KINDS.filter(m => m.key !== "manual");
      const m = mediaList[idx] || mediaList[0];
      const showTypes = state.settings["BigPictureInterface.MediaViewerShowTypes"];
      const helpPos = state.settings["BigPictureInterface.MediaViewerHelpPrompts"];
      const stretch = state.settings["BigPictureInterface.MediaViewerStretchVideos"];
      const blur = state.settings["BigPictureInterface.MediaViewerVideoBlur"];
      return `
        <div style="position:absolute;inset:0;background:#040509;display:flex;flex-direction:column;justify-content:space-between;padding:28px 64px;z-index:50;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:14px;">
              <button type="button" class="btn-pill secondary sm clickable" data-focus="viewer-back" data-focus-default="true" data-action="game-subpage" data-sub="">
                <span class="pad-glyph light-ring">${glyphs.back}</span><span>Back</span>
              </button>
              <span style="font-size:20px;font-weight:700;color:#F4F1EC;">${esc(game.title)}</span>
              ${showTypes ? `<span class="badge-pill badge-corona">${esc(m.label)}</span>` : ""}
              <span class="mono" style="font-size:13px;color:#8E94AB;">${idx + 1} of ${mediaList.length} · ${esc(m.res)}</span>
            </div>
            <div style="display:flex;gap:10px;">
              <button type="button" class="btn-pill secondary sm clickable" data-focus="viewer-setcover" data-action="set-cover-from-viewer" data-kind="${esc(m.label)}">Set as Cover Art</button>
              <button type="button" class="btn-pill danger sm clickable" data-focus="viewer-del" data-action="viewer-delete-prompt">Delete Media</button>
            </div>
          </div>

          <div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:28px;padding:18px 0;">
            <button type="button" class="btn-pill secondary sm clickable" data-focus="viewer-prev" data-action="step-viewer" data-dir="-1">◀ Prev</button>
            <div style="max-width:1280px;max-height:820px;border-radius:16px;overflow:hidden;border:1.5px solid rgba(255,255,255,0.16);box-shadow:0 24px 70px rgba(0,0,0,0.85);${blur && m.key === 'video' ? 'filter:blur(0.7px);' : ''}">
              ${m.key === "cover" ? PilotArt.renderCover2D(game, 540, 720) :
                m.key === "box3d" ? PilotArt.renderBox3D(game, 540, 680) :
                m.key === "backcover" ? PilotArt.renderBackCover(game, 520, 700) :
                m.key === "marquee" ? `<div style="padding:120px 140px;background:#0A0D18;">${PilotArt.renderMarquee(game, 64)}</div>` :
                m.key === "titlescreen" ? PilotArt.renderTitleScreen(game, 960, 680) :
                m.key === "miximage" ? PilotArt.renderMiximage(game, 920, 680) :
                m.key === "physical" ? `<div style="padding:100px;background:#0A0D18;">${PilotArt.renderPhysicalMedia(game, 420, 420)}</div>` :
                m.key === "fanart" ? `<div style="width:1160px;height:660px;">${PilotArt.renderFanart(game, 1160, 660)}</div>` :
                m.key === "video" ? `<div style="width:${stretch ? 1240 : 1080}px;height:640px;">${PilotArt.renderVideoStage(game, stretch ? 1240 : 1080, 640, "viewer-video-canvas", true, !state.settings["BigPictureInterface.MediaViewerVideoAudio"])}</div>` :
                PilotArt.renderScreenshot(game, 1040, 680, 2, true)}
            </div>
            <button type="button" class="btn-pill secondary sm clickable" data-focus="viewer-next" data-action="step-viewer" data-dir="1">Next ▶</button>
          </div>

          ${helpPos === "disabled" ? "<div></div>" : `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 18px;border-radius:999px;background:rgba(17,19,28,0.86);border:1px solid rgba(255,255,255,0.12);">
              <span style="font-size:14px;color:#F4F1EC;">${esc(m.label)} · Saved in Scraped Media · Modified Nov 27, 2026</span>
              <span class="mono" style="font-size:13px;color:#B9BED0;">[LT/RT] Turn Slide · [B] Close Viewer</span>
            </div>
          `}
        </div>
      `;
    }

    // Fullscreen PDF Manual Viewer (11e)
    if (subpage === "pdf") {
      const pIdx = state.gamePage.pdfPage || 0;
      const pages = PilotData.MANUAL_PAGES;
      const curPage = pages[pIdx] || pages[0];
      const zoom = state.gamePage.pdfZoom || 100;
      return `
        <div style="position:absolute;inset:0;background:#06070D;display:flex;flex-direction:column;justify-content:space-between;padding:28px 72px;z-index:50;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:14px;">
              <button type="button" class="btn-pill secondary sm clickable" data-focus="pdf-back" data-focus-default="true" data-action="game-subpage" data-sub="">
                <span class="pad-glyph light-ring">${glyphs.back}</span><span>Back to Media</span>
              </button>
              <span style="font-size:20px;font-weight:700;color:#F4F1EC;">${esc(game.title)} · Instruction Booklet</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <button type="button" class="btn-pill secondary sm clickable" data-action="pdf-zoom" data-delta="-15">Zoom -</button>
              <span class="badge-pill badge-corona mono">${zoom}%</span>
              <button type="button" class="btn-pill secondary sm clickable" data-action="pdf-zoom" data-delta="15">Zoom +</button>
              <span class="badge-pill badge-neutral mono">Page ${curPage.page} / ${pages.length}</span>
            </div>
          </div>

          <div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:30px;">
            <button type="button" class="btn-pill secondary clickable" data-focus="pdf-prev" data-action="pdf-step" data-dir="-1">◀ Prev Page</button>
            <div style="width:${Math.round(580 * zoom / 100)}px;height:${Math.round(760 * zoom / 100)}px;max-height:820px;border-radius:14px;background:#EFEAE0;color:#141824;padding:44px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 28px 80px rgba(0,0,0,0.85);">
              <div>
                <div class="mono" style="font-size:12px;font-weight:700;letter-spacing:0.14em;color:#7C2D45;">OFFICIAL INSTRUCTION BOOKLET · ${esc(game.consoleShort)}</div>
                <h2 style="font-size:30px;font-weight:700;margin-top:12px;color:#0F172A;">${esc(curPage.heading)}</h2>
                <div style="height:3px;width:96px;background:#7C2D45;margin:16px 0 22px;"></div>
                <p style="font-size:18px;line-height:1.65;color:#1E293B;">${esc(curPage.body)}</p>
                <div style="margin-top:28px;padding:24px;border-radius:12px;background:#E2DDD2;border:1px solid #C5BEB2;display:flex;align-items:center;justify-content:space-between;">
                  <div>
                    <div style="font-size:13px;font-weight:700;color:#334155;">${esc(game.title)}</div>
                    <div style="font-size:12px;color:#475569;margin-top:4px;">Section Diagram · ${esc(curPage.diagram)}</div>
                  </div>
                  ${PilotArt.renderPhysicalMedia(game, 86, 86)}
                </div>
              </div>
              <div class="mono" style="display:flex;justify-content:space-between;font-size:13px;color:#475569;border-top:1px solid #CBC4B6;padding-top:12px;">
                <span>${esc(game.dev)}</span><span>PAGE ${curPage.page} OF ${pages.length}</span>
              </div>
            </div>
            <button type="button" class="btn-pill secondary clickable" data-focus="pdf-next" data-action="pdf-step" data-dir="1">Next Page ▶</button>
          </div>

          <div style="text-align:center;color:#B9BED0;font-size:14px;">Use Left / Right or LT / RT to turn pages · Zoom scales cleanly without clipping</div>
        </div>
      `;
    }

    // Standard Sub-pages inside Game Details shell (Edit 17 fields + Controller Icon, Cover Picker, Scrape Match, Crop, Package)
    const memberCols = state.collections.filter(c => getCollectionGameIds(state, c).includes(game.id));
    let subpageContentHtml = "";
    if (subpage === "edit") {
      subpageContentHtml = `
        <div class="set2-pane" style="flex:1;">
          <div class="set2-pane-head">
            <div>
              <div style="font-size:12.5px;font-weight:700;color:var(--rose);letter-spacing:0.08em;text-transform:uppercase;">Details Sub-Page · 17 Metadata Fields + Controller Icon</div>
              <h2 style="font-size:24px;font-weight:700;">Edit Details — ${esc(game.title)}</h2>
            </div>
            <div style="display:flex;gap:10px;align-items:center;">
              <span class="badge-pill badge-success" style="font-size:11px;">Saved to games.db</span>
              <button type="button" class="btn-pill secondary sm clickable" data-action="restore-scraped-game" data-game="${game.id}">Clear Scraped / Restore</button>
              <button type="button" class="btn-pill primary sm clickable" data-focus="edit-done" data-focus-default="true" data-action="game-subpage" data-sub="">Done Editing</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;overflow-y:auto;padding-right:4px;">
            <button type="button" class="set2-row clickable" data-focus="edit-ctrlicon" data-action="cycle-game-controller-icon" data-game="${game.id}">
              <div style="min-width:0;">
                <div style="font-size:13px;color:var(--dim);">Controller Icon</div>
                <div style="font-size:14.5px;font-weight:600;color:var(--ink);">${esc(game.controllerIcon || "Default System Pad")}</div>
              </div>
              <div class="set2-step"><span>◀</span><span>Cycle Icon</span><span>▶</span></div>
            </button>
            ${PilotData.EDIT_FIELDS.map(f => {
              const val = f.key === "name" ? game.title : game[f.key];
              if (f.type === "bool") {
                return `
                  <button type="button" class="set2-row clickable" data-focus="edit-${f.key}" data-action="toggle-game-field" data-field="${f.key}">
                    <div class="set2-row-lbl"><span>${esc(f.label)}</span></div>
                    <div class="set2-toggle ${val ? 'on' : 'off'}"><div class="set2-toggle-knob"></div></div>
                  </button>
                `;
              }
              return `
                <button type="button" class="set2-row clickable" data-focus="edit-${f.key}" data-action="edit-game-text" data-field="${f.key}" data-label="${esc(f.label)}">
                  <div style="min-width:0;">
                    <div style="font-size:13px;color:var(--dim);">${esc(f.label)}</div>
                    <div style="font-size:14.5px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:620px;">${esc(String(val ?? ""))}</div>
                  </div>
                  <span style="color:var(--corona);font-size:13px;font-weight:600;">Edit ›</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      `;
    } else if (subpage === "cover") {
      const choices = [
        { label: "Scraped Box Cover", kind: "cover", sourceGroup: "Found / Scraped" },
        { label: "3D Box Render", kind: "box3d", sourceGroup: "Own (Packaged)" },
        { label: "Gameplay Screenshot", kind: "screenshot", sourceGroup: "Borrowed / Media" },
        { label: "Title Screen Capture", kind: "titlescreen", sourceGroup: "Borrowed / Media" }
      ];
      subpageContentHtml = `
        <div class="set2-main-2col">
          <div class="set2-pane">
            <div class="set2-pane-head">
              <div><h2 style="font-size:24px;font-weight:700;">Cover Art Picker</h2><p style="font-size:13.5px;color:var(--muted);">Pick from Found (Scraped), Own (Packaged), or Borrowed gameplay captures.</p></div>
              <button type="button" class="btn-pill secondary sm clickable" data-action="game-subpage" data-sub="">Back</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:8px;">
              ${choices.map((c, i) => {
                const active = game.coverInUse === c.label;
                return `
                  <button type="button" class="media-tile clickable ${active ? 'focused' : ''}" data-focus="cov-${i}" ${i===0?'data-focus-default="true"':''} data-action="choose-game-cover" data-label="${esc(c.label)}">
                    <div style="font-size:10.5px;font-weight:700;color:var(--dim);text-transform:uppercase;letter-spacing:0.06em;">${esc(c.sourceGroup)}</div>
                    <div class="media-thumb" style="height:240px;">
                      ${c.kind === "cover" ? PilotArt.renderCover2D(game, 200, 236, { fluid: true }) :
                        c.kind === "box3d" ? PilotArt.renderBox3D(game, 180, 220) :
                        c.kind === "titlescreen" ? PilotArt.renderTitleScreen(game, 220, 170) :
                        PilotArt.renderScreenshot(game, 220, 170, 2, true)}
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <span style="font-size:12.5px;font-weight:600;color:var(--ink);">${esc(c.label)}</span>
                      ${active ? `<span class="badge-pill badge-success" style="font-size:10px;">In Use</span>` : ""}
                    </div>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
          <div class="set2-aside">
            <div>
              <div style="font-size:12px;font-weight:700;color:var(--dim);letter-spacing:0.08em;">ACTIVE SHELF COVER</div>
              <h3 style="font-size:22px;font-weight:700;margin-top:6px;">${esc(game.coverInUse)}</h3>
            </div>
            <div style="display:flex;justify-content:center;">${PilotArt.renderCover2D(game, 240, 320)}</div>
            <p style="font-size:13px;color:var(--muted);">Selecting an image updates Home, Library, and Collections immediately without modifying ROM files.</p>
          </div>
        </div>
      `;
    } else if (subpage === "scrape") {
      const candidates = PilotData.buildScrapeCandidates(game, state.gamePage.scrapeQuery || "");
      subpageContentHtml = `
        <div class="set2-pane" style="max-width:1240px;width:100%;margin:0 auto;">
          <div class="set2-pane-head">
            <div>
              <h2 style="font-size:24px;font-weight:700;">Scrape Match Picker — ${esc(game.title)}</h2>
              <p style="font-size:13.5px;color:var(--muted);">Search ScreenScraper or OpenVGDB by title or ROM CRC32 (0x${esc(game.crc32)}).</p>
            </div>
            <button type="button" class="btn-pill secondary sm clickable" data-action="game-subpage" data-sub="">Back</button>
          </div>
          <div style="display:flex;gap:10px;align-items:center;">
            <input id="scrape-match-query" class="wb-input" value="${esc(state.gamePage.scrapeQuery || game.title)}" placeholder="Search catalog title..." style="flex:1;">
            <button type="button" class="btn-pill secondary sm clickable" data-action="apply-scrape-query">Re-Query Catalog</button>
            <span class="badge-pill badge-success">${state.settings.Scraping ? "ScreenScraper Connected" : state.settings.OpenEmuFallback ? "OpenEmu Fallback" : "Scrapers Off"}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${candidates.map((cand, i) => `
              <button type="button" class="set2-row clickable" data-focus="sm-${i}" ${i===0?'data-focus-default="true"':''} data-action="apply-scrape-match" data-match="${esc(cand.title)}">
                <div style="display:flex;align-items:center;gap:14px;">
                  <div style="width:48px;height:64px;border-radius:7px;overflow:hidden;flex-shrink:0;">${PilotArt.renderCover2D(game, 48, 64, { compact: true })}</div>
                  <div>
                    <div style="font-size:16px;font-weight:700;color:var(--ink);">${esc(cand.title)} <span class="badge-pill badge-neutral">${esc(cand.idNum)}</span></div>
                    <div style="font-size:13px;color:var(--muted);margin-top:3px;">${esc(cand.system)} · ${esc(cand.year)} · ${esc(cand.region)} · ${esc(cand.confidence)}</div>
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:12px;">
                  <span class="badge-pill badge-corona">${esc(cand.mediaCount)}</span>
                  <span style="font-weight:600;color:var(--corona);">Apply Match ›</span>
                </div>
              </button>
            `).join("")}
          </div>
        </div>
      `;
    } else if (subpage === "crop") {
      const crop = game.crop || { mode: "off", left: 0, right: 0, top: 0, bottom: 0 };
      subpageContentHtml = `
        <div class="set2-main-2col">
          <div class="set2-pane">
            <div class="set2-pane-head">
              <div><h2 style="font-size:24px;font-weight:700;">Per-Game Overscan Edge Crop</h2><p style="font-size:13.5px;color:var(--muted);">Override the system's default overscan crop for ${esc(game.title)} (D-Pad Left/Right adjusts focused slider).</p></div>
              <button type="button" class="btn-pill secondary sm clickable" data-action="game-subpage" data-sub="">Back</button>
            </div>
            <div class="set2-rows">
              <div class="set2-row">
                <div><div style="font-weight:600;">Overscan Preset</div><div style="font-size:12px;color:var(--dim);">Whole picture, TV safe area, or custom edge pixel crop</div></div>
                <div class="segmented-toggle">
                  ${[["off","Off"],["tv","TV"],["custom","Custom"]].map(([k,l]) => `<button type="button" class="seg-opt clickable ${crop.mode===k?'active':''}" data-action="set-game-crop-mode" data-mode="${k}">${l}</button>`).join("")}
                </div>
              </div>
              ${[["left","Left Edge"],["right","Right Edge"],["top","Top Edge"],["bottom","Bottom Edge"]].map(([edge, lbl]) => `
                <div class="set2-row clickable" data-focus="crop-${edge}" data-range-step="crop:${edge}">
                  <div style="min-width:140px;font-weight:600;">${lbl}</div>
                  <div style="flex:1;padding:0 14px;">
                    <input type="range" class="ec-range" min="0" max="24" value="${crop[edge]}" data-action="set-game-crop-edge" data-edge="${edge}">
                  </div>
                  <span class="mono" style="min-width:54px;text-align:right;font-weight:700;color:var(--corona);">${crop[edge]} px</span>
                </div>
              `).join("")}
            </div>
          </div>
          <div class="set2-aside" style="align-items:center;justify-content:center;">
            <div style="width:100%;display:flex;justify-content:space-between;font-size:13px;color:var(--dim);">
              <span>LIVE OVERSCAN PREVIEW</span>
              <span class="mono">L:${crop.left} R:${crop.right} T:${crop.top} B:${crop.bottom}</span>
            </div>
            <canvas id="crop-preview-canvas" width="420" height="315" style="border-radius:12px;border:2px solid var(--corona);background:#05060B;"></canvas>
            <div style="font-size:12.5px;color:var(--muted);text-align:center;">Dark border shows trimmed edge scanlines applied during gameplay.</div>
          </div>
        </div>
      `;
    } else if (subpage === "package") {
      const pkg = game.pkg;
      subpageContentHtml = `
        <div class="set2-main-2col">
          <div class="set2-pane">
            <div class="set2-pane-head">
              <div><h2 style="font-size:24px;font-weight:700;">Game Package — ${esc(game.title)}</h2><p style="font-size:13.5px;color:var(--muted);">Package manifest (package.json), storage mode, scraper identity, and save isolation.</p></div>
              <button type="button" class="btn-pill secondary sm clickable" data-action="game-subpage" data-sub="">Back</button>
            </div>
            <div class="set2-rows">
              <div class="set2-row"><span>Package Mode</span><span class="badge-pill ${pkg.mode==='loose'?'badge-warn':'badge-success'}">${esc(pkg.mode.toUpperCase())}${pkg.zipped ? " + .ZIP" : ""}</span></div>
              <div class="set2-row"><span>Source ROM (Read-Only)</span><span class="mono" style="font-size:12.5px;color:var(--muted);">${esc(pkg.path)}</span></div>
              <div class="set2-row"><span>Base CRC32 & SHA-1</span><span class="mono" style="font-size:12.5px;">0x${esc(pkg.baseCrc32)} · ${esc(pkg.baseSha1)}</span></div>
              <button type="button" class="set2-row clickable" data-action="toggle-pkg-identity" data-game="${game.id}">
                <div><div style="font-weight:600;">Scraper Identity</div><div style="font-size:12px;color:var(--dim);">Identify by original ROM hash or patched output hash</div></div>
                <span class="badge-pill badge-corona">${pkg.identity === "patched" ? "Patched Output" : "Original Base"}</span>
              </button>
              <div class="set2-row">
                <div><div style="font-weight:600;">Save Isolation Path</div><div class="mono" style="font-size:11.5px;color:var(--muted);">${esc(pkg.saveIsolation || "Vanilla battery/card path (no patch layers)")}</div></div>
                <span class="badge-pill ${pkg.saveIsolation ? 'badge-rose' : 'badge-neutral'}">${pkg.layers.length} Layer(s)</span>
              </div>
            </div>
          </div>
          <div class="set2-aside">
            <h3 style="font-size:18px;font-weight:700;">Package Actions</h3>
            <div style="display:flex;flex-direction:column;gap:9px;">
              <button type="button" class="btn-pill primary clickable" data-focus="pkg-verify" data-focus-default="true" data-action="verify-game-package" data-game="${game.id}">Verify Checksums & Manifest</button>
              <button type="button" class="btn-pill secondary clickable" data-action="pkg-make-self" data-game="${game.id}">${pkg.mode === "self-contained" ? "Self-Contained Copy Ready ✓" : "Make Self-Contained Copy"}</button>
              <button type="button" class="btn-pill secondary clickable" data-action="pkg-migrate" data-game="${game.id}">${pkg.migrated ? "Saves & Art Migrated ✓" : "Migrate Saves, States & Art"}</button>
              <button type="button" class="btn-pill secondary clickable" data-action="pkg-export-zip" data-game="${game.id}">Export .zip Package</button>
              <button type="button" class="btn-pill secondary clickable" data-action="open-tool" data-tool="packages" data-game="${game.id}">Manage Soft-Patch Layers (${pkg.layers.length}) ›</button>
            </div>
          </div>
        </div>
      `;
    }

    // Tab body when not inside a sub-page
    let tabHtml = "";
    if (!subpage) {
      if (tab === "overview") {
        const coreObj = sys.cores.find(c => c.name === activeCore) || sys.cores[0];
        tabHtml = `
          <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:22px;height:100%;">
            <div class="set2-pane">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                <h3 style="font-size:19px;font-weight:600;">About This Game</h3>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${memberCols.slice(0, 3).map(mc => `<button type="button" class="badge-pill badge-rose clickable" style="font-size:11px;padding:3px 9px;" data-action="open-collection" data-col="${mc.id}">${esc(mc.name)}</button>`).join("")}
                </div>
              </div>
              <p style="font-size:15.5px;line-height:1.56;color:var(--muted);">${esc(game.description)}</p>
              ${game.discs && game.discs.length > 1 ? `
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;border-radius:12px;background:var(--surface-raised);border:1px solid var(--line-soft);">
                  <span style="font-size:12px;font-weight:700;color:var(--dim);text-transform:uppercase;">Active Disc:</span>
                  ${game.discs.map((d, di) => `
                    <button type="button" class="subtab-pill clickable ${(game.activeDisc || 0) === di ? 'active' : ''}" data-action="set-game-disc" data-game="${game.id}" data-disc="${di}" style="padding:4px 11px;font-size:12px;">Disc ${di + 1}</button>
                  `).join("")}
                </div>
              ` : ""}
              <div style="margin-top:auto;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
                <div class="preview-specs" style="grid-template-columns:1fr;"><div><div class="spec-item-lbl">Developer</div><div class="spec-item-val">${esc(game.dev)}</div></div></div>
                <div class="preview-specs" style="grid-template-columns:1fr;"><div><div class="spec-item-lbl">Release</div><div class="spec-item-val">${esc(game.releaseDate)}</div></div></div>
                <div class="preview-specs" style="grid-template-columns:1fr;"><div><div class="spec-item-lbl">Emulator Core</div><div class="spec-item-val">${esc(activeCore)}</div><div style="font-size:10.5px;color:var(--dim);margin-top:2px;">${coreObj && coreObj.twoFacesLive ? "Cycle / Byte [Live]" : "Cycle Ref"}</div></div></div>
                <div class="preview-specs" style="grid-template-columns:1fr;"><div><div class="spec-item-lbl">Package Mode</div><div class="spec-item-val">${esc(game.pkg.mode)}</div></div></div>
              </div>
            </div>
            <div class="set2-pane" style="justify-content:space-between;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <h3 style="font-size:18px;font-weight:600;">Gameplay Preview</h3>
                <button type="button" class="badge-pill badge-corona clickable" data-action="open-media-viewer" data-idx="4">Open Fullscreen ↗</button>
              </div>
              <div style="border-radius:14px;overflow:hidden;border:1px solid var(--line);">${PilotArt.renderScreenshot(game, 540, is16x9 ? 200 : 235, 2, sys.isTv)}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:var(--muted);">
                <span>${game.states.length ? `Auto-Save Ready (${esc(game.states[0].when)})` : "No Auto-Save Yet"}</span>
                <span>${esc(sys.saveMediaLabel || "Cartridge Battery (.srm)")}</span>
              </div>
            </div>
          </div>
        `;
      } else if (tab === "states") {
        const slots = [0, 1, 2, 3, 4, 5, 6, 7, 8];
        tabHtml = `
          <div style="display:flex;flex-direction:column;gap:10px;height:100%;">
            ${game.pkg.saveIsolation ? `<div class="badge-pill badge-rose" style="align-self:flex-start;">Patch Save Isolation Active: <span class="mono" style="margin-left:6px;">${esc(game.pkg.saveIsolation)}</span></div>` : ""}
            <div class="states-grid" style="flex:1;">
              ${slots.map(n => {
                const found = game.states.find(s => s.slot === n);
                if (found) {
                  return `
                    <div class="state-card">
                      <button type="button" class="clickable" data-focus="gd-state-${n}" data-action="launch-game" data-game="${game.id}" data-mode="slot:${n}" style="text-align:left;display:flex;flex-direction:column;gap:6px;">
                        ${PilotArt.renderScreenshot(game, 260, 118, n % 5, sys.isTv)}
                        <div style="display:flex;justify-content:space-between;align-items:center;">
                          <strong style="font-size:13.5px;color:var(--ink);">${esc(found.label)}</strong>
                          <span class="badge-pill badge-success" style="font-size:10px;">Load</span>
                        </div>
                        <div style="font-size:11.5px;color:var(--muted);">${esc(found.place)} · ${esc(found.when)}</div>
                      </button>
                      <button type="button" class="btn-pill danger sm clickable" data-action="delete-state-prompt" data-game="${game.id}" data-slot="${n}" style="height:28px;font-size:11px;justify-content:center;padding:0 10px;">Delete Slot</button>
                    </div>
                  `;
                }
                return `
                  <div class="state-card" style="opacity:0.56;">
                    <div style="height:118px;border-radius:8px;border:1px dashed var(--outline);display:flex;align-items:center;justify-content:center;color:var(--dim);font-size:12.5px;">Empty Slot ${n}</div>
                    <strong style="font-size:13.5px;">Slot ${n}</strong>
                    <div style="font-size:11.5px;color:var(--dim);">Save anytime via Pause Menu</div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
      } else if (tab === "media") {
        const missingSet = new Set((game.scrapeMissing || []).map(x => x.toLowerCase()));
        tabHtml = `
          <div class="media-gallery-grid">
            ${PilotData.MEDIA_KINDS.map((m, i) => {
              const isMissing = missingSet.has(m.label.toLowerCase()) || (m.key === "manual" && missingSet.has("manual"));
              return `
                <button type="button" class="media-tile clickable" data-focus="gd-med-${i}" data-action="${m.key === 'manual' ? 'open-pdf-viewer' : 'open-media-viewer'}" data-idx="${i}">
                  <div class="media-thumb">
                    ${m.key === "cover" ? PilotArt.renderCover2D(game, 130, 140) :
                      m.key === "backcover" ? PilotArt.renderBackCover(game, 120, 140) :
                      m.key === "box3d" ? PilotArt.renderBox3D(game, 120, 138, { compact: true }) :
                      m.key === "marquee" ? `<div style="padding:8px;">${PilotArt.renderMarquee(game, 17)}</div>` :
                      m.key === "titlescreen" ? PilotArt.renderTitleScreen(game, 190, 132) :
                      m.key === "miximage" ? PilotArt.renderMiximage(game, 190, 132) :
                      m.key === "physical" ? PilotArt.renderPhysicalMedia(game, 118, 118) :
                      m.key === "fanart" ? PilotArt.renderFanart(game, 200, 136) :
                      m.key === "manual" ? PilotArt.renderManualThumb(game, 180, 130) :
                      m.key === "video" ? `<div style="position:relative;width:100%;height:100%;">${PilotArt.renderVideoStage(game, 196, 132, "gd-media-vid", true, true)}<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;"><span style="width:32px;height:32px;border-radius:50%;background:rgba(246,231,216,0.92);color:#07080F;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;">▶</span></div></div>` :
                      PilotArt.renderScreenshot(game, 196, 132, 0, false)}
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:12.5px;font-weight:600;color:var(--ink);">${esc(m.label)}</span>
                    <span class="badge-pill ${isMissing ? 'badge-warn' : 'badge-success'}" style="font-size:9.5px;padding:2px 7px;">${isMissing ? "Missing" : m.key === "manual" ? "PDF" : "Cached"}</span>
                  </div>
                </button>
              `;
            }).join("")}
          </div>
        `;
      } else if (tab === "details") {
        tabHtml = `
          <div class="set2-main-2col">
            <div class="set2-pane">
              <div class="set2-rows">
                <button type="button" class="set2-row clickable" data-focus="det-scrape" data-action="game-subpage" data-sub="scrape">
                  <div><div style="font-weight:600;">Scrape This Game</div><div style="font-size:12px;color:var(--dim);">Search ScreenScraper for verified metadata and artwork</div></div>
                  <span style="color:var(--corona);font-weight:600;">Pick Match ›</span>
                </button>
                <button type="button" class="set2-row clickable" data-focus="det-edit" data-action="game-subpage" data-sub="edit">
                  <div><div style="font-weight:600;">Edit Details</div><div style="font-size:12px;color:var(--dim);">Edit all 17 metadata fields & controller icon</div></div>
                  <span style="color:var(--corona);font-weight:600;">17+ Fields ›</span>
                </button>
                <button type="button" class="set2-row clickable" data-focus="det-cover" data-action="game-subpage" data-sub="cover">
                  <div><div style="font-weight:600;">Cover Art</div><div style="font-size:12px;color:var(--dim);">Choose Found, Own, or Borrowed shelf artwork</div></div>
                  <span style="color:var(--muted);">${esc(game.coverInUse)} ›</span>
                </button>
                <button type="button" class="set2-row clickable" data-focus="det-nomulti" data-action="toggle-game-field" data-field="nomultiscrape">
                  <div><div style="font-weight:600;">Exclude from Multi-Scraper</div><div style="font-size:12px;color:var(--dim);">Keep manual metadata untouched during batch scrapes</div></div>
                  <div class="set2-toggle ${game.nomultiscrape ? 'on' : 'off'}"><div class="set2-toggle-knob"></div></div>
                </button>
                <button type="button" class="set2-row clickable" data-focus="det-folder" data-action="notice-open-folder" data-path="${esc(game.pkg.path)}">
                  <div><div style="font-weight:600;">Open Containing Folder</div><div style="font-size:12px;color:var(--dim);">${esc(game.pkg.path)}</div></div>
                  <span style="color:var(--muted);">Reveal ›</span>
                </button>
                <button type="button" class="set2-row clickable" data-focus="det-hide" data-action="toggle-hide-game" data-game="${game.id}">
                  <div><div style="font-weight:600;">${game.hidden ? "Unhide Game" : "Hide from Library"}</div><div style="font-size:12px;color:var(--dim);">Hides from Library and Home without deleting ROM files</div></div>
                  <span class="badge-pill ${game.hidden ? 'badge-warn' : 'badge-neutral'}">${game.hidden ? "Hidden" : "Visible"}</span>
                </button>
              </div>
            </div>
            <div class="set2-aside">
              <h3 style="font-size:17px;font-weight:700;">Metadata & File Identity</h3>
              <div style="display:flex;flex-direction:column;gap:7px;font-size:13.5px;">
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Genre</span><span>${esc(game.genre)}</span></div>
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Developer / Pub</span><span>${esc(game.dev)} / ${esc(game.publisher)}</span></div>
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Release / Players</span><span>${esc(game.releaseDate)} · ${esc(game.players)}P</span></div>
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">CRC32 / Size</span><span class="mono">0x${esc(game.crc32)} · ${esc(game.pkg.size)}</span></div>
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Package Status</span><span>${esc(game.pkg.mode)} (${game.chd && game.chd.status === "verified" ? "CHD Verified" : "Standard"})</span></div>
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Collections</span><span>${memberCols.length} List(s)</span></div>
              </div>
              <button type="button" class="btn-pill secondary sm clickable" data-action="restore-scraped-game" data-game="${game.id}">Restore Scraped Info</button>
            </div>
          </div>
        `;
      } else if (tab === "options") {
        const coreObj = sys.cores.find(c => c.name === activeCore) || sys.cores[0];
        const missBios = sys.firmware.some(f => f.required && f.status === "Missing required");
        const faceLabel = coreObj && coreObj.twoFacesLive
          ? (state.coreOptions.sapphire_face || "Byte Batched (Live)")
          : "Cycle Reference [Live] · Byte Face [Planned]";
        tabHtml = `
          <div class="set2-main-2col">
            <div class="set2-pane">
              <div class="set2-rows">
                <button type="button" class="set2-row clickable" data-focus="opt-core" data-action="cycle-game-core" data-game="${game.id}">
                  <div><div style="font-weight:600;">Emulator Core</div><div style="font-size:12px;color:var(--dim);">Override the default console core for this game</div></div>
                  <div class="set2-step"><span>◀</span><span>${esc(game.coreOverride ? `${game.coreOverride} (Override)` : `Console Default (${sys.defaultCore})`)}</span><span>▶</span></div>
                </button>
                <button type="button" class="set2-row clickable" data-focus="opt-face" data-action="toggle-game-face" data-game="${game.id}">
                  <div><div style="font-weight:600;">Execution Face <span class="badge-pill ${coreObj && coreObj.twoFacesLive ? 'badge-success' : 'badge-neutral'}" style="font-size:10px;padding:1px 7px;margin-left:5px;">${coreObj && coreObj.twoFacesLive ? "Live" : "Planned"}</span></div><div style="font-size:12px;color:var(--dim);">Exact Cycle Reference vs Batched Byte face</div></div>
                  <span style="color:var(--corona);font-weight:600;">${esc(faceLabel)}</span>
                </button>
                <button type="button" class="set2-row clickable" data-focus="opt-prof" data-action="cycle-game-profile" data-game="${game.id}">
                  <div><div style="font-weight:600;">Controller Profile</div><div style="font-size:12px;color:var(--dim);">Controller mapping used for this game</div></div>
                  <div class="set2-step"><span>◀</span><span>${esc(game.profileOverride || "Console Default")}</span><span>▶</span></div>
                </button>
                ${sys.isTv ? `
                  <button type="button" class="set2-row clickable" data-focus="opt-std" data-action="cycle-game-standard" data-game="${game.id}">
                    <div><div style="font-weight:600;">Television Standard</div><div style="font-size:12px;color:var(--dim);">Timing mode: Auto, NTSC (60 Hz), or PAL (50 Hz)</div></div>
                    <div class="set2-step"><span>◀</span><span>${esc(game.standard)}</span><span>▶</span></div>
                  </button>
                ` : ``}
                <button type="button" class="set2-row clickable" data-focus="opt-shader" data-action="open-tool" data-tool="shaders" data-system="${sys.id}">
                  <div><div style="font-weight:600;">Active Shader (${esc(sys.short)})</div><div style="font-size:12px;color:var(--dim);">Configure active shader preset & live parameters in Tools › Shaders</div></div>
                  <span style="color:var(--corona);font-weight:600;">${esc(PilotScreensToolsSettings.shaderShortName(PilotScreensToolsSettings.getActiveShaderId(state, sys.id)))} ›</span>
                </button>
                ${sys.isTv ? `
                  <button type="button" class="set2-row clickable" data-focus="opt-crop" data-action="game-subpage" data-sub="crop">
                    <div><div style="font-weight:600;">Per-Game Overscan Crop</div><div style="font-size:12px;color:var(--dim);">Trim edge overscan lines for this game</div></div>
                    <span style="color:var(--corona);font-weight:600;">${game.crop ? `${game.crop.mode.toUpperCase()} (${game.crop.left}/${game.crop.right}/${game.crop.top}/${game.crop.bottom})` : "Console Default"} ›</span>
                  </button>
                ` : ""}
                <button type="button" class="set2-row clickable" data-focus="opt-pkg" data-action="game-subpage" data-sub="package">
                  <div><div style="font-weight:600;">Game Package & Patch Layers</div><div style="font-size:12px;color:var(--dim);">Storage mode, integrity, and non-destructive IPS/BPS/UPS layers</div></div>
                  <span style="color:var(--corona);font-weight:600;">${esc(game.pkg.mode.toUpperCase())} · ${game.pkg.layers.length} Layers ›</span>
                </button>
                ${game.discs && game.discs.length > 1 ? `
                  <button type="button" class="set2-row clickable" data-focus="opt-disc" data-action="cycle-game-disc" data-game="${game.id}">
                    <div><div style="font-weight:600;">Active Boot Disc (M3U)</div><div style="font-size:12px;color:var(--dim);">Select which disc mounts when launching</div></div>
                    <div class="set2-step"><span>◀</span><span>Disc ${(game.activeDisc || 0) + 1} of ${game.discs.length}</span><span>▶</span></div>
                  </button>
                ` : ""}
              </div>
            </div>
            <aside class="set2-aside">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span class="badge-pill ${missBios ? 'badge-warn' : 'badge-success'}">${missBios ? "Firmware Needed" : "Core & BIOS Ready"}</span>
                <span class="mono" style="font-size:11.5px;color:var(--dim);">${esc(sys.short)}</span>
              </div>
              <div style="display:flex;align-items:center;gap:10px;">
                ${PilotArt.planetSphere(sys.planet, 30)}
                <div>
                  <div style="font-size:17px;font-weight:700;">${esc(activeCore)}</div>
                  <div style="font-size:12px;color:var(--muted);">${esc(coreObj ? coreObj.renderer : "Cycle Reference")}</div>
                </div>
              </div>
              <div style="padding:10px 12px;border-radius:11px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:12.5px;">
                <div style="font-weight:700;color:var(--ink);">Save & Patch Isolation</div>
                <div class="mono" style="font-size:11.5px;color:var(--muted);margin-top:4px;">${esc(game.pkg.saveIsolation || sys.saveMediaLabel || "Cartridge Battery (.srm)")}</div>
              </div>
              <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;">
                ${PilotArt.renderScreenshot(game, 190, 108, 1, sys.isTv)}
                <div style="font-size:12px;color:var(--muted);display:flex;flex-direction:column;gap:4px;">
                  <span>Profile: <strong>${esc(game.profileOverride || "Default")}</strong></span>
                  <span>Pad: <strong>${esc(game.controllerIcon || sys.name)}</strong></span>
                  <button type="button" class="btn-pill secondary sm clickable" data-action="open-ctrl-mapping" data-system="${sys.id}" style="height:30px;font-size:11.5px;padding:0 10px;margin-top:4px;">Edit Pad Map ›</button>
                </div>
              </div>
            </aside>
          </div>
        `;
      } else if (tab === "cheats") {
        tabHtml = `
          <div class="set2-main-2col">
            <div class="set2-pane">
              <div class="set2-pane-head">
                <div style="display:flex;align-items:center;gap:12px;">
                  <h3 style="font-size:19px;font-weight:600;">Cheats for ${esc(game.title)}</h3>
                  <button type="button" class="subtab-pill clickable ${state.cheatDb.master ? 'active' : ''}" data-action="toggle-cheat-master">Master: ${state.cheatDb.master ? "On" : "Off"}</button>
                </div>
                <button type="button" class="btn-pill secondary sm clickable" data-action="open-tool" data-tool="cheats" data-game="${game.id}">Open Full Cheats Suite ›</button>
              </div>
              <div class="set2-rows">
                ${game.cheats.length === 0 ? `<div style="padding:24px;color:var(--muted);">No cheats in local database for this title yet. Add custom codes in the Cheats suite.</div>` :
                  game.cheats.map((ch, idx) => `
                    <button type="button" class="set2-row clickable" data-focus="gd-cheat-${idx}" data-action="toggle-game-cheat" data-game="${game.id}" data-cheat="${ch.id}">
                      <div style="min-width:0;">
                        <div style="font-weight:600;display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                          <span>${esc(ch.desc)}</span>
                          <span class="badge-pill badge-neutral" style="font-size:10px;padding:1px 7px;">${esc(ch.codec)}</span>
                          <span class="badge-pill ${ch.effect === 'RAM Write' ? 'badge-success' : 'badge-warn'}" style="font-size:10px;padding:1px 7px;">${esc(ch.effect)}</span>
                          ${ch.notWith && ch.notWith.length ? `<span class="badge-pill badge-danger" style="font-size:10px;padding:1px 7px;">⚠ Not with ${esc(ch.notWith[0])}</span>` : ""}
                        </div>
                        <div class="mono" style="font-size:12px;color:var(--dim);margin-top:2px;">${esc(ch.code)} · ${esc(ch.source)}</div>
                      </div>
                      <div class="set2-toggle ${ch.on ? 'on' : 'off'}"><div class="set2-toggle-knob"></div></div>
                    </button>
                  `).join("")}
              </div>
            </div>
            <div class="set2-aside">
              <h3 style="font-size:17px;font-weight:700;">Synced with Pause Menu</h3>
              <p style="font-size:14px;color:var(--muted);line-height:1.5;">RAM Write codes toggle live during gameplay via Pause Menu › Game Options › Cheats. ROM Patch codes (Game Genie) apply cleanly on launch.</p>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <span class="badge-pill badge-success">${game.cheats.filter(c=>c.on).length} Active Cheats</span>
                <span class="badge-pill badge-neutral">Master ${state.cheatDb.master ? "Enabled" : "Muted"}</span>
              </div>
            </div>
          </div>
        `;
      }
    }

    return `
      <div class="screen-backdrop">
        <div style="position:absolute;inset:0;height:60%;opacity:0.42;">${PilotArt.renderFanart(game, 1920, 720)}</div>
        <div class="home-backdrop-vignette"></div>
      </div>

      <div class="screen-root">
        ${PilotArt.renderHeader({ ...state, route: { ...state.route, breadcrumb: ["Library", game.consoleShort, game.title, ...(subpage ? [subpage.toUpperCase()] : [])] } })}

        <div class="screen-body">
          ${!subpage ? `
            <section class="gd-hero">
              <div class="gd-cover-stack">
                ${PilotArt.renderBox3D(game, is16x9 ? 196 : 220, is16x9 ? 250 : 282)}
                <div class="gd-phys-badge">${PilotArt.renderPhysicalMedia(game, 108, 108)}</div>
              </div>

              <div class="gd-info" style="display:flex;flex-direction:column;gap:10px;min-width:0;">
                <div style="display:flex;align-items:center;gap:10px;">
                  ${PilotArt.planetSphere(sys.planet, 20)}
                  <span style="font-size:13.5px;font-weight:600;color:var(--corona);letter-spacing:0.06em;">${esc(game.console.toUpperCase())} · ${esc(activeCore.toUpperCase())} CORE</span>
                </div>
                ${PilotArt.renderMarquee(game, is16x9 ? 36 : 42)}
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:14.5px;color:var(--muted);">
                  <span>${game.year}</span><span>·</span><span>${esc(game.genre)}</span><span>·</span><span>★ ${esc(game.displayRating)}</span><span>·</span><span>Played ${esc(game.played)}</span>
                  ${game.discs ? `<span class="badge-pill badge-warn" style="font-size:11px;padding:2px 8px;">Disc ${(game.activeDisc || 0) + 1} / ${game.discs.length}</span>` : ""}
                </div>
                <div style="display:flex;align-items:center;gap:10px;margin-top:6px;">
                  <button type="button" class="btn-pill primary clickable" data-focus="gd-play" data-focus-default="true" data-action="launch-game" data-game="${game.id}" data-mode="${game.states.length ? 'ask' : 'fresh'}">
                    <span class="pad-glyph dark-on-light">${glyphs.confirm}</span>
                    <span>${game.states.length ? "Resume" : "Play"}</span>
                  </button>
                  <button type="button" class="btn-pill secondary clickable" data-focus="gd-fresh" data-action="launch-game" data-game="${game.id}" data-mode="fresh">
                    <span class="pad-glyph light-ring">${glyphs.north}</span>
                    <span>Launch Fresh</span>
                  </button>
                  <button type="button" class="btn-pill secondary clickable" data-focus="gd-fav" data-action="toggle-fav" data-game="${game.id}">
                    <span>${game.fav ? "♥ Favorited" : "♡ Favorite"}</span>
                  </button>
                  <button type="button" class="btn-pill secondary sm clickable" data-focus="gd-addcol" data-action="open-add-to-col" data-game="${game.id}">+ Collection (${memberCols.length})</button>
                </div>
              </div>

              <div class="live-video-frame" style="width:${is16x9 ? 400 : 440}px;height:${is16x9 ? 225 : 248}px;">
                ${PilotArt.renderVideoStage(game, 440, 248, "gd-preview-canvas", state.settings.PlayVideos, state.previewMuted)}
                <div class="live-video-scanlines"></div>
              </div>
            </section>

            <nav class="gd-tabs">
              <div class="gd-tab-list">
                ${[["overview","Overview"],["states",`States (${game.states.length})`],["media","Media (11)"],["details","Details"],["options","Options"],["cheats",`Cheats (${game.cheats.length})`]].map(([k, lbl]) => `
                  <button type="button" class="gd-tab clickable ${tab === k ? 'active' : ''}" data-action="set-game-tab" data-tab="${k}">${lbl}</button>
                `).join("")}
              </div>
              <span class="ec-nav-hint">${glyphs.l2} / ${glyphs.r2} Switch Tab</span>
            </nav>

            <div class="gd-lower">${tabHtml}</div>
          ` : subpageContentHtml}
        </div>

        ${PilotArt.renderFooter(state, [
          { key: "CONFIRM", label: "Select", primary: true },
          { key: "BACK", label: "Back" },
          { key: "LT / RT", label: "Switch Tab", pill: true }
        ], `<span>${esc(game.title)} · ${esc(activeCore)}</span>`)}
      </div>
    `;
  }

  function renderCollections(state) {
    const filter = state.colFilter || "all";
    const showAuto = state.autoCollectionsVisible !== false;
    const list = state.collections.filter(c => {
      if (!showAuto && c.kind === "Smart") return false;
      return filter === "all" || (filter === "smart" ? c.kind === "Smart" : c.kind === "Custom");
    });
    const focused = list.find(c => c.id === state.selectedColId) || list[0];
    const focusedIds = focused ? getCollectionGameIds(state, focused) : [];
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);

    return `
      ${PilotArt.renderEclipseBackdrop(state, { dimmed: true, accentOverride: "#F3C9D2" })}
      <div class="screen-root">
        ${PilotArt.renderHeader(state)}

        <div class="screen-body">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-shrink:0;gap:10px;flex-wrap:wrap;">
            <div class="subtab-bar">
              ${[["all",`All Collections (${state.collections.length})`],["smart",`Smart Lists (${state.collections.filter(c=>c.kind==='Smart').length})`],["custom",`My Lists (${state.collections.filter(c=>c.kind==='Custom').length})`]].map(([k,l]) => `
                <button type="button" class="subtab-pill clickable ${filter===k?'active':''}" data-action="set-col-filter" data-filter="${k}">${l}</button>
              `).join("")}
              <button type="button" class="subtab-pill clickable ${showAuto ? 'on' : ''}" data-action="toggle-auto-collections" style="${showAuto ? 'border-color:rgba(69,196,158,0.5);' : ''}">Auto-Lists: ${showAuto ? "Visible" : "Hidden"}</button>
            </div>
            <div style="display:flex;gap:10px;">
              <button type="button" class="btn-pill secondary sm clickable" data-focus="col-smart" data-action="new-smart-collection-modal">
                <span>+ Smart Rule</span>
                <span class="badge-pill badge-warn" style="font-size:10px;padding:1px 7px;">Planned</span>
              </button>
              <button type="button" class="btn-pill primary sm clickable" data-focus="col-new" data-action="new-collection-modal">
                <span class="pad-glyph dark-on-light">${glyphs.north}</span>
                <span>+ New Custom List</span>
              </button>
            </div>
          </div>

          <div class="set2-main-2col">
            <section class="col-grid">
              ${list.map((c, idx) => {
                const isSel = focused && c.id === focused.id;
                const gIds = getCollectionGameIds(state, c);
                const covers = [0, 1, 2].map(i => state.games.find(g => g.id === gIds[i]) || state.games[i]);
                return `
                  <button type="button" class="col-card clickable ${isSel ? 'focused' : ''}" data-focus="col-${c.id}" ${idx===0?'data-focus-default="true"':''} data-onfocus-action="select-col" data-col="${c.id}" data-action="open-collection" >
                    <div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 20%, ${c.glow}33, transparent 70%);pointer-events:none;"></div>
                    <div class="fan-stage">
                      <div class="fan-cover left">${PilotArt.renderCover2D(covers[1], 108, 146, { radius: 9 })}</div>
                      <div class="fan-cover right">${PilotArt.renderCover2D(covers[2], 108, 146, { radius: 9 })}</div>
                      <div class="fan-cover center">${PilotArt.renderCover2D(covers[0], 122, 166, { radius: 10 })}</div>
                    </div>
                    <div style="position:relative;z-index:2;display:flex;flex-direction:column;gap:5px;">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                        <span style="font-size:19px;font-weight:700;color:var(--ink);">${esc(c.name)}</span>
                        <span class="badge-pill ${c.badgeClass}">${c.smartRules ? "Smart Rule" : esc(c.kind)}</span>
                      </div>
                      <div style="font-size:13px;color:var(--muted);">${gIds.length} Games · ${c.pinned ? "Pinned to Home" : "Library List"}</div>
                    </div>
                  </button>
                `;
              }).join("")}
            </section>

            ${focused ? `
              <aside class="set2-aside">
                <div style="display:flex;flex-direction:column;gap:12px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span class="badge-pill ${focused.badgeClass}">${focused.smartRules ? "SMART RULE [PLANNED]" : `${focused.kind.toUpperCase()} COLLECTION`}</span>
                    <span class="mono" style="font-size:12.5px;color:var(--dim);">${focusedIds.length} GAMES</span>
                  </div>
                  <div>
                    <h2 style="font-size:26px;font-weight:700;">${esc(focused.name)}</h2>
                    <p style="font-size:13.5px;color:var(--muted);line-height:1.48;margin-top:6px;">${esc(focused.desc)}</p>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:8px;">
                    ${focusedIds.slice(0, 4).map(gid => {
                      const g = state.games.find(x => x.id === gid);
                      if (!g) return "";
                      return `
                        <button type="button" class="fav-mini-card clickable" data-action="open-game" data-game="${g.id}" style="width:100%;">
                          <div style="width:36px;height:46px;border-radius:6px;overflow:hidden;flex-shrink:0;">${PilotArt.renderCover2D(g, 36, 46, { compact: true })}</div>
                          <div style="min-width:0;flex:1;">
                            <div style="font-size:14px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(g.title)}</div>
                            <div style="font-size:12px;color:var(--dim);">${esc(g.consoleShort)} · ${esc(g.played)}</div>
                          </div>
                        </button>
                      `;
                    }).join("")}
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:9px;">
                  <button type="button" class="btn-pill primary clickable" data-action="open-collection" data-col="${focused.id}" style="justify-content:center;">
                    <span class="pad-glyph dark-on-light">${glyphs.confirm}</span>
                    <span>Open ${esc(focused.name)}</span>
                  </button>
                  <div style="display:flex;gap:8px;">
                    <button type="button" class="btn-pill secondary sm clickable" data-action="toggle-pin-collection" data-col="${focused.id}" style="flex:1;justify-content:center;">${focused.pinned ? "Unpin Home" : "Pin to Home"}</button>
                    ${focused.kind === "Custom" ? `
                      <button type="button" class="btn-pill secondary sm clickable" data-action="edit-collection-games-modal" data-col="${focused.id}" style="flex:1;justify-content:center;">Edit Games</button>
                      <button type="button" class="btn-pill secondary sm clickable" data-action="rename-collection-modal" data-col="${focused.id}" style="flex:1;justify-content:center;">Rename</button>
                      <button type="button" class="btn-pill danger sm clickable" data-action="delete-collection-prompt" data-col="${focused.id}" style="justify-content:center;">Delete</button>
                    ` : ""}
                  </div>
                </div>
              </aside>
            ` : ""}
          </div>
        </div>

        ${PilotArt.renderFooter(state, [
          { key: "CONFIRM", label: "Open Collection", primary: true },
          { key: "NORTH", label: "New Collection" },
          { key: "LB / RB", label: "Switch Tab", pill: true }
        ], `<span>${state.collections.length} Collections · Editing lists never deletes ROM files</span>`)}
      </div>
    `;
  }

  return {
    ORBIT_SYSTEMS,
    totalIndexedGames,
    getCollectionGameIds,
    renderSplashHtml,
    renderHome,
    renderLibrary,
    renderGameDetails,
    renderCollections,
    getFilteredLibraryGames,
    getConsolesListing,
    getAvailableLetters
  };
})();
