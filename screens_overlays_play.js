// Eclipse 2.0 Big Picture Interactive Pilot — Overlays, Launch Flow, Play HUD, Pause Menu & Modals
// Uses modern console phrasing ("Eject disc", "Core", "Emulator Core"); zero internal board IDs.

window.PilotScreensOverlays = (() => {
  const esc = (s) => window.PilotArt.escHtml(s);

  function renderLaunchMarquee(state) {
    const mq = state.launchMarquee;
    if (!mq) return "";
    const game = state.games.find(g => g.id === mq.gameId) || state.games[0];
    const sys = state.systems.find(s => s.id === game.systemId) || state.systems[0];
    const core = mq.coreOverride || game.coreOverride || sys.defaultCore;
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    const pct = Math.min(100, Math.round((mq.elapsedMs / 3000) * 100));

    return `
      <div style="position:absolute;inset:0;z-index:75;background:radial-gradient(circle at 50% 42%, rgba(246,231,216,0.22) 0%, rgba(243,201,210,0.08) 34%, transparent 66%), linear-gradient(160deg, #05060B 0%, #0A0D18 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;">
        <div style="width:320px;height:320px;border-radius:50%;background:radial-gradient(circle, rgba(246,231,216,0.14) 0%, transparent 72%);border:2px solid rgba(246,231,216,0.40);box-shadow:0 0 80px rgba(246,231,216,0.24);display:flex;align-items:center;justify-content:center;">
          ${mq.emptyBios ? PilotArt.planetSphere(sys.planet, 140) : PilotArt.renderBox3D(game, 186, 238)}
        </div>
        <div style="text-align:center;">
          ${mq.emptyBios ? `<h1 style="font-size:44px;font-weight:700;color:#F4F1EC;">${esc(sys.name)} System BIOS</h1>` : PilotArt.renderMarquee(game, 38)}
          <div style="margin-top:12px;font-size:16px;color:#B9BED0;">
            ${esc(sys.name)} · <strong style="color:#F6E7D8;">${PilotArt.coreWithSymbol(core, 14, { suffix: " Core" })}</strong> · ${esc(PilotScreensToolsSettings.shaderShortName(PilotScreensToolsSettings.getActiveShaderId(state, sys.id)))} · ${esc(mq.modeLabel)}
          </div>
        </div>
        <div style="width:460px;display:flex;align-items:center;gap:14px;">
          <div style="flex:1;height:6px;border-radius:999px;background:rgba(255,255,255,0.16);overflow:hidden;">
            <div style="width:${pct}%;height:100%;background:#F6E7D8;"></div>
          </div>
          <button type="button" class="btn-pill secondary sm clickable" data-focus="mq-cancel" data-focus-default="true" data-action="cancel-launch">
            <span class="pad-glyph light-ring">${glyphs.back}</span>
            <span>Cancel</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderPlayingSession(state) {
    const ps = state.playSession;
    const game = state.games.find(g => g.id === ps.gameId) || state.games[0];
    const sys = state.systems.find(s => s.id === game.systemId) || state.systems[0];
    const core = game.coreOverride || sys.defaultCore;
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    const activeShaderId = PilotScreensToolsSettings.getActiveShaderId(state, sys.id);
    const activeShaderPreset = PilotData.SHADERS.presets.find(p => p.id === activeShaderId) || PilotData.SHADERS.presets[0];
    const effShaderParams = PilotScreensToolsSettings.getEffectiveShaderParams(state, sys.id, activeShaderPreset);
    const isCrtShader = !!(activeShaderPreset && activeShaderPreset.cat === "CRT");
    const fps = ps.speed === 100 ? "60.0" : ps.speed === 300 ? "180.0" : "15.0";

    return `
      <div style="position:absolute;inset:0;z-index:30;background:#030408;display:flex;align-items:center;justify-content:center;overflow:hidden;">
        <canvas id="playing-canvas" width="1600" height="1000"
          style="width:${state.aspect==='16x9'?'1600px':'1520px'};height:${state.aspect==='16x9'?'900px':'1080px'};max-width:100%;max-height:100%;border-radius:${effShaderParams.cornerRadius || 8}px;border:1px solid rgba(255,255,255,0.12);filter:saturate(${(effShaderParams.saturation || 100) / 100});"></canvas>
        ${isCrtShader ? `<div style="position:absolute;inset:0;pointer-events:none;opacity:${(effShaderParams.scanlines ?? 68) / 100};background:repeating-linear-gradient(0deg, rgba(0,0,0,0.34) 0px, rgba(0,0,0,0.34) 1px, transparent 1px, transparent 3px);"></div>` : ""}

        ${state.settings.ShowFpsBar ? `
          <div class="mono" style="position:absolute;top:24px;left:32px;padding:7px 14px;border-radius:999px;background:rgba(7,8,15,0.84);border:1px solid rgba(69,196,158,0.45);color:#7EE3C2;font-size:13px;font-weight:700;">
            ${fps} FPS · ${ps.speed}% · ${PilotArt.coreWithSymbol(core, 12, { suffix: " Core" })}
          </div>
        ` : ""}

        <div style="position:absolute;top:24px;right:32px;display:flex;gap:10px;align-items:center;">
          ${state.settings.GuideChords !== "Off" && !state.hideGuidePill ? `
            <button type="button" class="badge-pill badge-neutral clickable" data-action="dismiss-guide-pill" style="font-size:11.5px;padding:6px 12px;" title="Dismiss">
              Guide+Up Save · Guide+Down Load · Guide+R1 Shot ✕
            </button>
          ` : ""}
          <button type="button" class="btn-pill secondary sm clickable" data-action="open-rewind-overlay" data-return="play">Rewind (R / ${glyphs.select})</button>
          <button type="button" class="btn-pill primary sm clickable" data-action="open-overlay" data-overlay="pause">Pause Menu (${glyphs.start})</button>
        </div>

        ${state.settings.ShowStatusText ? `
          <div style="position:absolute;bottom:24px;left:32px;padding:8px 16px;border-radius:999px;background:rgba(7,8,15,0.82);border:1px solid rgba(255,255,255,0.14);font-size:13.5px;color:#F4F1EC;">
            ${ps.emptyBios ? `${esc(sys.name)} BIOS — No disc inserted` : `${esc(game.title)} · Move: D-Pad/Arrows · Action: ${glyphs.confirm}/Space`}
            ${ps.discStatus ? ` · <strong style="color:var(--corona);">${esc(ps.discStatus)}</strong>` : ""}
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderPauseOverlay(state) {
    const ps = state.playSession;
    const game = state.games.find(g => g.id === ps.gameId) || state.games[0];
    const sys = state.systems.find(s => s.id === game.systemId) || state.systems[0];
    const core = game.coreOverride || sys.defaultCore;
    const page = state.pausePage || "main";
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    const isOptical = ["psx", "ps2", "saturn", "dreamcast", "mcd"].includes(game.systemId);
    const hasCards = !!sys.saveMedia;
    const is2P = game.players && game.players.includes("-");
    const curSlotBase = state.pauseSlotWin || 1; // 1 | 4 | 7

    let drawerBody = "";
    if (page === "main") {
      const winSlots = [curSlotBase, curSlotBase + 1, curSlotBase + 2].filter(n => n <= 8);
      drawerBody = `
        <div style="display:flex;flex-direction:column;gap:7px;overflow-y:auto;">
          <button type="button" class="set2-row focused clickable" data-focus="pm-resume" data-focus-default="true" data-action="close-overlay" style="background:var(--corona);color:var(--corona-ink);padding:10px 14px;">
            <span style="font-weight:700;">Resume Game</span>
            <span class="pad-glyph dark-on-light">${glyphs.confirm}</span>
          </button>

          <div style="padding:9px 11px;border-radius:12px;background:var(--surface-raised);border:1px solid var(--line-soft);display:flex;flex-direction:column;gap:7px;">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
              <strong style="color:var(--ink);">Quick State Strip (Slots ${winSlots[0]}–${winSlots[winSlots.length-1]})</strong>
              <div style="display:flex;gap:5px;">
                <button type="button" class="subtab-pill clickable" data-action="step-pause-slot-win" data-dir="-1" style="padding:2px 8px;font-size:11px;">◀</button>
                <button type="button" class="subtab-pill clickable" data-action="step-pause-slot-win" data-dir="1" style="padding:2px 8px;font-size:11px;">▶</button>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;">
              ${winSlots.map(n => {
                const st = game.states.find(s => s.slot === n);
                return `
                  <div style="border-radius:9px;border:1px solid var(--line);padding:5px;background:rgba(0,0,0,0.28);display:flex;flex-direction:column;gap:4px;">
                    ${st ? PilotArt.renderScreenshot(game, 130, 56, n % 4, true) : `<div style="height:56px;border-radius:6px;border:1px dashed var(--outline);display:flex;align-items:center;justify-content:center;font-size:10.5px;color:var(--dim);">Slot ${n}</div>`}
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;">
                      <span>S${n}</span>
                      <div style="display:flex;gap:3px;">
                        <button type="button" class="subtab-pill clickable" data-action="pause-save-slot" data-slot="${n}" style="padding:1px 6px;font-size:10px;">Save</button>
                        ${st ? `<button type="button" class="subtab-pill clickable" data-action="pause-load-slot" data-slot="${n}" style="padding:1px 6px;font-size:10px;background:var(--corona);color:var(--corona-ink);">Load</button>` : ""}
                      </div>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">
            <button type="button" class="set2-row clickable" data-focus="pm-save" data-action="set-pause-page" data-page="save" style="padding:8px 11px;">
              <span style="font-weight:600;">Save State…</span><span style="color:var(--corona);font-size:12px;">All 8 ›</span>
            </button>
            <button type="button" class="set2-row clickable" data-focus="pm-load" data-action="set-pause-page" data-page="load" style="padding:8px 11px;">
              <span style="font-weight:600;">Load State…</span><span style="color:var(--corona);font-size:12px;">${game.states.length} Ready ›</span>
            </button>
          </div>

          <button type="button" class="set2-row clickable" data-focus="pm-reel" data-action="open-rewind-overlay" data-return="pause" style="padding:9px 12px;">
            <div><div style="font-weight:600;">Rewind</div><div style="font-size:11.5px;color:var(--dim);">Preview captured states & scrub timeline (96 MiB buffer)</div></div>
            <span style="color:var(--corona);">-30s Timeline ›</span>
          </button>

          ${(() => {
            const cs = state.cheatSearch || {};
            const sameGame = cs.gameId === game.id;
            const fzCount = sameGame ? (cs.freezes || []).filter(f => f.enabled).length : 0;
            const activeBadge = sameGame && (cs.step > 0 || fzCount > 0)
              ? `<span class="badge-pill badge-corona">${(cs.totalHits || 0).toLocaleString()} Hits · ${fzCount} Frozen</span>`
              : `<span style="color:var(--corona);font-size:12.5px;font-weight:600;">Search ›</span>`;
            return `
              <button type="button" class="set2-row clickable" data-focus="pm-cheat-search" data-action="open-cheat-search-from-pause" style="padding:9px 12px;">
                <div><div style="font-weight:600;">Cheat Search</div><div style="font-size:11.5px;color:var(--dim);">Find HP, gold, or timers in live console RAM</div></div>
                ${activeBadge}
              </button>
            `;
          })()}

          ${isOptical ? `
            <button type="button" class="set2-row clickable" data-focus="pm-disc" data-action="set-pause-page" data-page="disc" style="padding:9px 12px;">
              <div><div style="font-weight:600;">Change Disc / Eject Disc</div><div style="font-size:11.5px;color:var(--dim);">Swap discs, insert another game, or eject</div></div>
              <span style="color:var(--corona);">${esc(ps.discStatus || (game.discs ? `Disc ${(game.activeDisc || 0) + 1}` : "Drive"))} ›</span>
            </button>
          ` : is2P ? `
            <button type="button" class="set2-row clickable" data-focus="pm-swap" data-action="swap-players-pause" style="padding:9px 12px;">
              <div><div style="font-weight:600;">Swap Players 1 and 2</div><div style="font-size:11.5px;color:var(--dim);">Trade controller ports instantly for alternating co-op</div></div>
              <span class="badge-pill badge-neutral">P1 ↔ P2</span>
            </button>
          ` : ""}

          <button type="button" class="set2-row clickable" data-focus="pm-speed" data-action="cycle-play-speed" style="padding:9px 12px;">
            <div><div style="font-weight:600;">Emulation Speed</div><div style="font-size:11.5px;color:var(--dim);">Step 25% / 100% / 300% fast forward</div></div>
            <span class="mono badge-pill badge-corona">${ps.speed}%</span>
          </button>
          <button type="button" class="set2-row clickable" data-focus="pm-shot" data-action="take-play-screenshot" style="padding:9px 12px;">
            <div><div style="font-weight:600;">Take Screenshot</div><div style="font-size:11.5px;color:var(--dim);">Save current frame to Game Media</div></div>
            <span style="color:var(--muted);">Capture</span>
          </button>
          <button type="button" class="set2-row clickable" data-focus="pm-opts" data-action="set-pause-page" data-page="options" style="padding:9px 12px;">
            <div><div style="font-weight:600;">Game Options</div><div style="font-size:11.5px;color:var(--dim);">Cheats, Controllers, Display Levers, Sound${hasCards ? ', Cards' : ''}</div></div>
            <span style="color:var(--corona);">5 Sub-Pages ›</span>
          </button>
          <button type="button" class="set2-row clickable" data-focus="pm-leave" data-action="set-pause-page" data-page="leave" style="padding:9px 12px;border-color:rgba(224,108,117,0.4);">
            <div><div style="font-weight:600;color:#F59E9E;">Leave Game</div><div style="font-size:11.5px;color:var(--dim);">Back to Library, Restart, or Quit EmuSen</div></div>
            <span style="color:#F59E9E;">›</span>
          </button>
        </div>
      `;
    } else if (page === "save" || page === "load") {
      const isSave = page === "save";
      drawerBody = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:20px;font-weight:700;">${isSave ? "Save State (8 Slots)" : "Load State (8 Slots)"}</h3>
          <button type="button" class="btn-pill secondary sm clickable" data-action="set-pause-page" data-page="main">← Back</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;overflow-y:auto;">
          ${[1,2,3,4,5,6,7,8].map(n => {
            const st = game.states.find(s => s.slot === n);
            return `
              <button type="button" class="state-card clickable" data-focus="pslot-${n}" ${n===1?'data-focus-default="true"':''} data-action="${isSave ? 'pause-save-slot' : 'pause-load-slot'}" data-slot="${n}">
                ${st ? PilotArt.renderScreenshot(game, 210, 86, n % 4, true) : `<div style="height:86px;border-radius:8px;border:1px dashed var(--outline);display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--dim);">Empty Slot ${n}</div>`}
                <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:600;">
                  <span>Slot ${n}</span>
                  <span style="color:var(--dim);">${st ? esc(st.when) : (isSave ? "Click to Save" : "Empty")}</span>
                </div>
              </button>
            `;
          }).join("")}
        </div>
      `;
    } else if (page === "disc") {
      const discs = game.discs || [{ num: 1, label: `${game.title} (Disc 1)`, file: game.pkg.path }];
      const otherConsoleGames = state.games.filter(g => g.systemId === game.systemId && g.id !== game.id);
      const curDisc = ps.ejected ? 0 : ((game.activeDisc || 0) + 1);
      drawerBody = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:20px;font-weight:700;">Change Disc / Eject Disc</h3>
          <button type="button" class="btn-pill secondary sm clickable" data-action="set-pause-page" data-page="main">← Back</button>
        </div>
        <div style="display:flex;align-items:center;gap:14px;padding:12px;border-radius:12px;background:rgba(0,0,0,0.28);border:1px solid var(--line-soft);">
          ${curDisc > 0 && !ps.emptyBios ? PilotArt.renderPhysicalMedia(game, 72, 72, curDisc) : `<div style="width:72px;height:72px;border-radius:50%;border:2px dashed var(--outline);display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--dim);">No Disc</div>`}
          <div>
            <div style="font-weight:700;font-size:15px;">${ps.emptyBios || curDisc === 0 ? "No disc inserted" : `Disc ${curDisc} Inserted`}</div>
            <div style="font-size:12px;color:var(--muted);margin-top:2px;">${esc(sys.name)} optical drive · Hot swap enabled</div>
          </div>
        </div>
        <div class="wb-scroll" style="gap:7px;">
          ${!ps.emptyBios ? `
            <div class="wb-sec-label">Game Discs</div>
            ${discs.map(d => `
              <button type="button" class="set2-row clickable ${curDisc === d.num ? 'focused' : ''}" data-action="insert-disc" data-disc="${d.num}" data-label="${esc(d.label)}" style="padding:8px 11px;">
                <div style="min-width:0;"><div style="font-weight:600;">${esc(d.label)}</div><div class="mono" style="font-size:11px;color:var(--dim);">${esc(d.file)}</div></div>
                <span class="badge-pill ${curDisc === d.num ? 'badge-success' : 'badge-neutral'}">${curDisc === d.num ? "In Drive" : "Insert"}</span>
              </button>
            `).join("")}
          ` : ""}
          <button type="button" class="set2-row clickable" data-action="eject-disc" style="padding:8px 11px;border-color:rgba(240,180,90,0.45);">
            <div><div style="font-weight:600;color:#F7CA7E;">Eject disc</div><div style="font-size:11.5px;color:var(--dim);">Leave the disc slot empty cleanly</div></div>
            <span class="badge-pill badge-warn">Eject</span>
          </button>
          <div class="wb-sec-label" style="margin-top:4px;">Insert Other ${esc(sys.short)} Games</div>
          ${otherConsoleGames.map(og => `
            <button type="button" class="set2-row clickable" data-action="swap-disc-game" data-game="${og.id}" style="padding:8px 11px;">
              <div><div style="font-weight:600;">${esc(og.title)}</div><div class="mono" style="font-size:11px;color:var(--dim);">${esc(og.pkg.path)}</div></div>
              <span style="color:var(--corona);font-size:12px;">Insert ›</span>
            </button>
          `).join("")}
        </div>
      `;
    } else if (page === "options") {
      drawerBody = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:20px;font-weight:700;">Game Options</h3>
          <button type="button" class="btn-pill secondary sm clickable" data-action="set-pause-page" data-page="main">← Back</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${game.cheats.length > 0 ? `<button type="button" class="set2-row clickable" data-focus="go-cheats" data-focus-default="true" data-action="set-pause-page" data-page="opt-cheats"><div><div style="font-weight:600;">Cheats</div><div style="font-size:12px;color:var(--dim);">Master switch & live RAM cheats</div></div><span style="color:var(--corona);">${game.cheats.filter(c=>c.on).length} On ›</span></button>` : ""}
          <button type="button" class="set2-row clickable" data-focus="go-ctrl" data-action="set-pause-page" data-page="opt-ctrl"><div><div style="font-weight:600;">Controllers</div><div style="font-size:12px;color:var(--dim);">Seats, game profile, live binding diagram & Swap</div></div><span style="color:var(--corona);">Configure ›</span></button>
          <button type="button" class="set2-row clickable" data-focus="go-disp" data-action="set-pause-page" data-page="opt-disp"><div><div style="font-weight:600;">Display & Shader Levers</div><div style="font-size:12px;color:var(--dim);">Picture shape & active shader parameters</div></div><span style="color:var(--corona);">${esc(PilotScreensToolsSettings.shaderShortName(PilotScreensToolsSettings.getActiveShaderId(state, sys.id)))} ›</span></button>
          <button type="button" class="set2-row clickable" data-focus="go-snd" data-action="set-pause-page" data-page="opt-sound"><div><div style="font-weight:600;">Sound</div><div style="font-size:12px;color:var(--dim);">Game volume & audio output device</div></div><span style="color:var(--corona);">${Math.round(Number(state.settings.Volume)*100)}% ›</span></button>
          ${hasCards ? `<button type="button" class="set2-row clickable" data-focus="go-cards" data-action="set-pause-page" data-page="opt-cards"><div><div style="font-weight:600;">Memory Cards</div><div style="font-size:12px;color:var(--dim);">Slot A/B cards, mode & block inspection</div></div><span style="color:var(--corona);">${esc(sys.saveMedia)} ›</span></button>` : ""}
        </div>
      `;
    } else if (page === "opt-cheats") {
      drawerBody = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:19px;font-weight:700;">Game Options › Cheats</h3>
          <button type="button" class="btn-pill secondary sm clickable" data-action="set-pause-page" data-page="options">← Options</button>
        </div>
        <button type="button" class="set2-row clickable" data-action="toggle-cheat-master" style="padding:8px 11px;">
          <span style="font-weight:600;">Master Cheats Switch</span>
          <div class="set2-toggle ${state.cheatDb.master?'on':'off'}"><div class="set2-toggle-knob"></div></div>
        </button>
        <div class="wb-scroll">
          ${game.cheats.map(ch => `
            <button type="button" class="set2-row clickable" data-action="toggle-game-cheat" data-game="${game.id}" data-cheat="${ch.id}" style="padding:8px 11px;">
              <div><div style="font-size:13px;font-weight:600;">${esc(ch.desc)}</div><div class="mono" style="font-size:11px;color:var(--dim);">${esc(ch.codec)} · ${esc(ch.effect)}</div></div>
              <div class="set2-toggle ${ch.on?'on':'off'}"><div class="set2-toggle-knob"></div></div>
            </button>
          `).join("")}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" class="btn-pill secondary sm clickable" data-action="open-cheat-search-from-pause" style="justify-content:center;">Search for Cheats… ›</button>
          <button type="button" class="btn-pill secondary sm clickable" data-action="open-tool-from-pause" data-tool="cheats" data-game="${game.id}" style="justify-content:center;">All Cheats… ›</button>
        </div>
      `;
    } else if (page === "opt-ctrl") {
      const profiles = state.profiles[sys.id] || [{ name: "Default" }];
      const actProf = game.profileOverride || (profiles.find(p => p.isDefault) || profiles[0]).name;
      drawerBody = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:19px;font-weight:700;">Game Options › Controllers</h3>
          <button type="button" class="btn-pill secondary sm clickable" data-action="set-pause-page" data-page="options">← Options</button>
        </div>
        <div class="wb-scroll">
          <button type="button" class="set2-row clickable" data-action="cycle-game-profile" data-game="${game.id}" style="padding:9px 11px;">
            <div><div style="font-weight:600;">Per-Game Profile</div><div style="font-size:11.5px;color:var(--dim);">Applied to ${esc(game.title)}</div></div>
            <span class="badge-pill badge-corona">${esc(actProf)} ◀▶</span>
          </button>
          <button type="button" class="set2-row clickable" data-action="swap-players-pause" style="padding:9px 11px;">
            <span>Swap Players 1 and 2</span>
            <span class="badge-pill badge-neutral">Swap Ports</span>
          </button>
          <div style="padding:10px;border-radius:12px;background:var(--surface-raised);border:1px solid var(--line-soft);">
            <div style="font-size:11px;font-weight:700;color:var(--dim);margin-bottom:4px;">LIVE CONSOLE BINDINGS OVERLAY (${esc(sys.short)})</div>
            ${PilotArt.renderConsoleController(sys.controllerLayout, { width: 440, height: 220 })}
          </div>
        </div>
      `;
    } else if (page === "opt-disp") {
      const activeId = PilotScreensToolsSettings.getActiveShaderId(state, sys.id);
      const activePreset = PilotData.SHADERS.presets.find(p => p.id === activeId) || PilotData.SHADERS.presets[0];
      const effParams = PilotScreensToolsSettings.getEffectiveShaderParams(state, sys.id, activePreset);
      const dynParams = (activePreset.params || []).slice(0, 4);
      drawerBody = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:19px;font-weight:700;">Game Options › Display</h3>
          <button type="button" class="btn-pill secondary sm clickable" data-action="set-pause-page" data-page="options">← Options</button>
        </div>
        <div class="wb-scroll">
          <button type="button" class="set2-row clickable" data-action="open-tool-from-pause" data-tool="shaders" data-system="${sys.id}" style="padding:8px 11px;">
            <div><div style="font-weight:600;">Active Shader</div><div style="font-size:11.5px;color:var(--dim);">${esc(activePreset.name)} (${esc(sys.short)})</div></div>
            <span class="badge-pill badge-corona">Change ›</span>
          </button>
          <button type="button" class="set2-row clickable" data-action="step-setting" data-key="GraphicsConfig.Consoles.PictureShape" data-dir="1" style="padding:8px 11px;">
            <span>Picture Shape</span>
            <span class="badge-pill badge-neutral">${state.settings["GraphicsConfig.Consoles.PictureShape"] === "tv" ? "TV Shape" : "Square"}</span>
          </button>
          ${dynParams.length === 0 ? `
            <div style="padding:12px;border-radius:11px;border:1px dashed var(--outline);font-size:12px;color:var(--dim);text-align:center;">
              This shader exposes no adjustable parameters
            </div>
          ` : dynParams.map(p => {
            const curVal = effParams[p.key] ?? p.def;
            if (p.kind === "switch") {
              return `
                <button type="button" class="set2-row clickable" data-action="toggle-shader-param" data-scope="${sys.id}" data-key="${p.key}" style="padding:8px 11px;">
                  <span style="font-size:13px;font-weight:600;">${esc(p.label)}</span>
                  <div class="set2-toggle ${curVal ? 'on' : 'off'}" style="transform:scale(0.86);"><div class="set2-toggle-knob"></div></div>
                </button>
              `;
            }
            if (p.kind === "choice") {
              return `
                <button type="button" class="set2-row clickable" data-action="cycle-shader-choice" data-scope="${sys.id}" data-key="${p.key}" data-choices="${esc(p.choices.join('|'))}" style="padding:8px 11px;">
                  <span style="font-size:13px;font-weight:600;">${esc(p.label)}</span>
                  <div class="set2-step" style="font-size:12px;"><span>◀</span><span>${esc(String(curVal))}</span><span>▶</span></div>
                </button>
              `;
            }
            return `
              <div class="set2-row clickable" data-focus="pd-${p.key}" data-range-step="shader-param:${sys.id}:${p.key}" style="padding:8px 11px;">
                <span style="min-width:128px;max-width:155px;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(p.label)}</span>
                <input type="range" class="ec-range" min="${p.min}" max="${p.max}" step="${p.step}" value="${curVal}" data-action="set-shader-param" data-scope="${sys.id}" data-key="${p.key}">
                <span class="mono" style="min-width:48px;text-align:right;font-size:12px;">${curVal}${esc(p.unit || "")}</span>
              </div>
            `;
          }).join("")}
          <button type="button" class="btn-pill secondary sm clickable" data-action="open-tool-from-pause" data-tool="shaders" data-system="${sys.id}" style="justify-content:center;margin-top:6px;">Open Shaders (${esc(sys.short)}) ›</button>
        </div>
      `;
    } else if (page === "opt-sound") {
      drawerBody = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:19px;font-weight:700;">Game Options › Sound</h3>
          <button type="button" class="btn-pill secondary sm clickable" data-action="set-pause-page" data-page="options">← Options</button>
        </div>
        <button type="button" class="set2-row clickable" data-action="step-setting" data-key="Volume" data-dir="1">
          <span>Game Audio Volume</span><span class="badge-pill badge-corona">${Math.round(Number(state.settings.Volume)*100)}% ◀▶</span>
        </button>
        <button type="button" class="set2-row clickable" data-action="step-setting" data-key="SoundOutputDevice" data-dir="1">
          <span>Output Device</span><span style="color:var(--muted);font-size:12.5px;">${esc(state.settings.SoundOutputDevice)}</span>
        </button>
      `;
    } else if (page === "opt-cards") {
      const conCards = state.memoryCards.filter(c => c.systemId === sys.id);
      drawerBody = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:19px;font-weight:700;">Game Options › Memory Cards</h3>
          <button type="button" class="btn-pill secondary sm clickable" data-action="set-pause-page" data-page="options">← Options</button>
        </div>
        <div class="wb-scroll">
          ${conCards.map(c => `
            <div class="set2-row" style="padding:9px 11px;">
              <div><div style="font-weight:600;">${esc(c.name)}</div><div class="mono" style="font-size:11px;color:var(--dim);">${esc(c.port)} · ${c.usedBlocks}/${c.maxUnits} ${esc(c.unitLabel)}</div></div>
              <span class="badge-pill badge-success" style="font-size:10px;">Read-Only Inspect</span>
            </div>
          `).join("")}
        </div>
      `;
    } else if (page === "leave") {
      drawerBody = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:20px;font-weight:700;">Leave Game</h3>
          <button type="button" class="btn-pill secondary sm clickable" data-action="set-pause-page" data-page="main">← Back</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <button type="button" class="set2-row clickable" data-focus="lv-quit" data-focus-default="true" data-action="quit-to-library">
            <div><div style="font-weight:600;">Save Auto-State & Back to Library</div><div style="font-size:12px;color:var(--dim);">Saves an auto-resume snapshot cleanly before closing.</div></div>
            <span class="badge-pill badge-corona">Library</span>
          </button>
          <button type="button" class="set2-row clickable" data-focus="lv-restart" data-action="restart-game-prompt">
            <div><div style="font-weight:600;">Restart Game…</div><div style="font-size:12px;color:var(--dim);">Asks confirmation before resetting power.</div></div>
            <span class="badge-pill badge-warn">Restart…</span>
          </button>
          <button type="button" class="set2-row clickable" data-focus="lv-power" data-action="open-overlay" data-overlay="power" style="border-color:rgba(224,108,117,0.4);">
            <div><div style="font-weight:600;color:#F59E9E;">Quit EmuSen / System Power…</div><div style="font-size:12px;color:var(--dim);">Save progress and open Power options</div></div>
            <span class="badge-pill badge-danger">Power</span>
          </button>
        </div>
      `;
    }

    return `
      <div class="overlay-backdrop" style="justify-content:flex-start;">
        <aside class="pause-drawer">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--line-soft);padding-bottom:12px;">
            <div>
              <div style="font-size:19px;font-weight:700;color:var(--ink);">${ps.emptyBios ? `${esc(sys.name)} BIOS` : esc(game.title)}</div>
              <div style="font-size:12.5px;color:var(--dim);">${esc(sys.short)} · ${esc(core)} Core · Speed ${ps.speed}%</div>
            </div>
            <span class="badge-pill badge-rose">${esc(PilotScreensToolsSettings.shaderShortName(PilotScreensToolsSettings.getActiveShaderId(state, sys.id)))}</span>
          </div>
          <div style="flex:1;min-height:0;display:flex;flex-direction:column;gap:12px;">${drawerBody}</div>
          <div style="display:flex;justify-content:space-between;font-size:12.5px;color:var(--dim);border-top:1px solid var(--line-soft);padding-top:10px;">
            <span>[${glyphs.back}] Close Pause Menu</span>
            <span>Auto-Save Enabled</span>
          </div>
        </aside>
      </div>
    `;
  }

  function renderHomeCardOverlay(state) {
    const sub = state.homeCardSub || "main";
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    const bootableSystems = state.systems.filter(s => s.startsEmpty);
    const suspendedGame = state.games.find(g => g.states && g.states.length > 0 && g.id === state.homeHeroId) || state.games.find(g => g.states && g.states.length > 0);
    const selectedGame = state.games.find(g => g.id === (state.route.screen === "library" ? state.lib.selectedGameId : state.homeHeroId)) || state.games[0];
    const hasAttn = PilotArt.hasToolAttention(state);
    const totalGames = PilotScreensMain.totalIndexedGames(state);

    return `
      <div class="overlay-backdrop" style="justify-content:flex-start;">
        <aside class="pause-drawer">
          <div style="display:flex;flex-direction:column;gap:8px;border-bottom:1px solid var(--line-soft);padding-bottom:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge-pill badge-corona">QUICK MENU</span>
              <div style="display:flex;align-items:center;gap:10px;">
                <span style="font-size:12.5px;color:var(--muted);">82% · 9:41 PM</span>
                <button type="button" class="btn-pill secondary sm clickable" data-action="${sub === 'start-console' ? 'home-card-sub' : 'close-overlay'}" data-sub="main">
                  <span class="pad-glyph light-ring">${glyphs.back}</span><span>${sub === "start-console" ? "Back" : "Close"}</span>
                </button>
              </div>
            </div>
            <h2 style="font-size:21px;font-weight:700;margin:0;">${sub === "start-console" ? "Start Console (Empty BIOS Boot)" : "EmuSen Quick Menu"}</h2>
          </div>

          <div style="flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">
          ${sub === "start-console" ? `
            <p style="font-size:13.5px;color:var(--muted);margin:0;">Boot a console BIOS/OSDSYS with no disc inserted. Insert a game disc anytime via Pause Menu › Change Disc.</p>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${bootableSystems.map((s, i) => `
                <button type="button" class="set2-row clickable" data-focus="scb-${s.id}" ${i===0?'data-focus-default="true"':''} data-action="boot-empty-console" data-system="${s.id}">
                  <div style="display:flex;align-items:center;gap:12px;">
                    ${PilotArt.planetSphere(s.planet, 28)}
                    <div><div style="font-weight:700;">${esc(s.name)}</div><div style="font-size:12px;color:var(--dim);">Core: ${PilotArt.coreWithSymbol(s.defaultCore, 12)}</div></div>
                  </div>
                  <span style="color:var(--corona);font-weight:600;">Boot BIOS ›</span>
                </button>
              `).join("")}
            </div>
          ` : `
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${suspendedGame ? `
                <button type="button" class="set2-row clickable" data-focus="hc-cont" data-focus-default="true" data-action="launch-game" data-game="${suspendedGame.id}" data-mode="resume" style="background:rgba(246,231,216,0.10);border-color:rgba(246,231,216,0.40);">
                  <div style="display:flex;align-items:center;gap:12px;">
                    <div style="width:38px;height:48px;border-radius:6px;overflow:hidden;">${PilotArt.renderCover2D(suspendedGame, 38, 48, { compact: true })}</div>
                    <div><div style="font-weight:700;color:var(--corona);">Continue ${esc(suspendedGame.title)}</div><div style="font-size:12px;color:var(--muted);">Suspended · ${esc(suspendedGame.consoleShort)} · ${esc(suspendedGame.states[0].place)}</div></div>
                  </div>
                  <span class="pad-glyph dark-on-light">${glyphs.confirm}</span>
                </button>
              ` : ""}
              <button type="button" class="set2-row clickable" data-focus="hc-game" data-action="open-game" data-game="${selectedGame.id}">
                <span>Game Page (${esc(selectedGame.title)})</span><span style="color:var(--corona);">Open ›</span>
              </button>
              <button type="button" class="set2-row clickable" data-focus="hc-search" data-action="open-overlay" data-overlay="search">
                <span>Search (${totalGames.toLocaleString()} Games)</span><span style="color:var(--corona);">${glyphs.select} ›</span>
              </button>
              ${state.route.screen !== "home" ? `
                <button type="button" class="set2-row clickable" data-focus="hc-home" data-action="nav-from-overlay" data-screen="home">
                  <span>Home</span><span style="color:var(--corona);">Open ›</span>
                </button>
              ` : ""}
              <button type="button" class="set2-row clickable" data-focus="hc-lib" data-action="nav-from-overlay" data-screen="library">
                <span>Library & Consoles</span><span style="color:var(--corona);">Open ›</span>
              </button>
              <button type="button" class="set2-row clickable" data-focus="hc-startcon" data-action="home-card-sub" data-sub="start-console">
                <span>Start Console (BIOS Without Disc)</span><span style="color:var(--corona);">${bootableSystems.length} Systems ›</span>
              </button>
              <button type="button" class="set2-row clickable" data-focus="hc-set" data-action="nav-from-overlay" data-screen="settings">
                <span>Settings & Tools ${hasAttn ? '<span class="badge-pill badge-warn" style="font-size:10px;padding:1px 7px;margin-left:6px;">Needs Check</span>' : ''}</span><span style="color:var(--corona);">7 Sections · Tools ›</span>
              </button>
              <button type="button" class="set2-row clickable" data-focus="hc-tools" data-action="open-settings-sec-from-overlay" data-section="tools">
                <span>Tools Hub</span><span style="color:var(--corona);">9 Tools ›</span>
              </button>
              <button type="button" class="set2-row clickable" data-focus="hc-power" data-action="open-overlay" data-overlay="power" style="border-color:rgba(224,108,117,0.4);">
                <span style="color:#F59E9E;font-weight:600;">Power & Quit EmuSen</span><span style="color:#F59E9E;">›</span>
              </button>
            </div>
          `}
          </div>
          <div style="display:flex;justify-content:space-between;font-size:12.5px;color:var(--dim);border-top:1px solid var(--line-soft);padding-top:10px;">
            <span>[${glyphs.confirm}] Choose</span>
            <span>[${glyphs.back}] ${sub === "start-console" ? "Back" : "Close"}</span>
          </div>
        </aside>
      </div>
    `;
  }

  function renderListCardOverlay(state) {
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    const sortObj = PilotData.SORT_OPTIONS.find(s => s.id === state.lib.sort) || PilotData.SORT_OPTIONS[0];
    const sub = state.listCardSub || "main";
    const bootable = state.systems.filter(s => s.startsEmpty);

    return `
      <div class="overlay-backdrop">
        <div class="card-modal" style="width:660px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div><span class="badge-pill badge-corona">LIBRARY OPTIONS</span><h2 style="font-size:24px;font-weight:700;margin-top:6px;">${sub === "filter" ? "Filter Library or Pick Collection" : "Sort, Jump & Filter"}</h2></div>
            <button type="button" class="btn-pill secondary sm clickable" data-action="${sub==='filter'?'set-list-card-sub':'close-overlay'}" data-sub="main"><span class="pad-glyph light-ring">${glyphs.back}</span><span>${sub === "filter" ? "Back" : "Close"}</span></button>
          </div>
          ${sub === "filter" ? `
            <div style="display:flex;flex-direction:column;gap:8px;max-height:480px;overflow-y:auto;">
              <button type="button" class="set2-row clickable" data-action="set-lib-filter-val" data-filter="every"><span>Every Game</span><span class="badge-pill badge-neutral">All</span></button>
              <button type="button" class="set2-row clickable" data-action="set-lib-filter-val" data-filter="fav"><span>Favorites Only</span><span style="color:var(--rose);">♥ ${state.games.filter(g=>g.fav).length}</span></button>
              <button type="button" class="set2-row clickable" data-action="set-lib-filter-val" data-filter="unplayed"><span>Not Played Yet</span><span class="badge-pill badge-neutral">${state.games.filter(g=>g.playedMin===0).length}</span></button>
              <div class="wb-sec-label">Collections</div>
              ${state.collections.map(c => `
                <button type="button" class="set2-row clickable" data-action="set-lib-system" data-system="col:${c.id}">
                  <span>${esc(c.name)}</span><span class="badge-pill ${c.badgeClass}" style="font-size:10px;">${PilotScreensMain.getCollectionGameIds(state, c).length}</span>
                </button>
              `).join("")}
            </div>
          ` : `
            <div style="display:flex;flex-direction:column;gap:9px;">
              <button type="button" class="set2-row clickable" data-focus="lc-search" data-action="open-overlay" data-overlay="search"><span>Search Library</span><span style="color:var(--corona);">Search ›</span></button>
              <button type="button" class="set2-row clickable" data-focus="lc-sort" data-focus-default="true" data-action="cycle-lib-sort"><span>Sort Order (20 Modes)</span><span class="badge-pill badge-corona">${esc(sortObj.label)} ◀▶</span></button>
              <button type="button" class="set2-row clickable" data-focus="lc-filt" data-action="set-list-card-sub" data-sub="filter"><span>Filter & Collections</span><span style="color:var(--corona);">Pick Filter ›</span></button>
              <button type="button" class="set2-row clickable" data-focus="lc-letter" data-action="step-lib-letter"><span>Jump to Letter</span><span class="badge-pill badge-neutral">Current: ${esc(state.lib.letter)} ▶</span></button>
              <button type="button" class="set2-row clickable" data-focus="lc-rand" data-action="jump-random-game"><span>Jump to Random Game</span><span style="color:var(--corona);">Surprise Me ›</span></button>
              <button type="button" class="set2-row clickable" data-focus="lc-bios" data-action="launch-bios" data-system="${bootable[0].id}"><span>Start Console (Empty BIOS Boot)</span><span style="color:var(--corona);">PS1 / PS2 / Sega CD ›</span></button>
              <button type="button" class="set2-row clickable" data-focus="lc-col" data-action="nav-from-overlay" data-screen="collections"><span>Open Collections Hub</span><span style="color:var(--corona);">Collections ›</span></button>
            </div>
          `}
        </div>
      </div>
    `;
  }

  function renderSearchOverlay(state) {
    const q = state.searchQuery || "";
    const low = q.trim().toLowerCase();
    const sysFilt = state.searchSys || "all";
    const matches = state.games.filter(g => !g.hidden && (sysFilt === "all" || g.systemId === sysFilt) && (!low || g.title.toLowerCase().includes(low) || g.console.toLowerCase().includes(low) || g.consoleShort.toLowerCase().includes(low) || g.genre.toLowerCase().includes(low))).slice(0, 6);
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    const keys = state.oskNumeric
      ? [..."1234567890!@#$%^&*()_+-=/?.,:;"]
      : [..."QWERTYUIOPASDFGHJKL'ZXCVBNM-."];

    return `
      <div class="overlay-backdrop">
        <div class="card-modal" style="width:1360px;max-width:92%;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <span class="badge-pill badge-corona">INSTANT SEARCH</span>
              <h2 style="font-size:24px;font-weight:700;margin-top:4px;">Search Games, Systems & Genres</h2>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <span class="mono" style="font-size:12px;color:var(--dim);">[${glyphs.l2}/${glyphs.r2}] Toggle Keys ↔ Results</span>
              <button type="button" class="btn-pill secondary sm clickable" data-action="close-overlay"><span class="pad-glyph light-ring">${glyphs.back}</span><span>Close</span></button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1.1fr 1fr;gap:26px;">
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:14px;background:rgba(0,0,0,0.45);border:2px solid var(--corona);">
                ${PilotArt.searchIconSvg(20)}
                <input type="text" id="search-text-input" value="${esc(q)}" placeholder="Type or click keys below…" style="flex:1;background:none;border:none;outline:none;font-size:20px;font-weight:600;color:var(--ink);">
                <span class="mono" style="font-size:12.5px;color:var(--dim);">${matches.length} Shown</span>
              </div>

              <div class="kb-grid">
                ${keys.map(k => `<button type="button" class="kb-key clickable" data-action="osk-key" data-ch="${esc(k)}">${esc(k)}</button>`).join("")}
              </div>

              <div style="display:flex;gap:8px;">
                <button type="button" class="kb-key clickable" data-action="osk-space" style="flex:1.5;">Space</button>
                <button type="button" class="kb-key clickable" data-action="osk-back" style="flex:1.2;">Backspace</button>
                <button type="button" class="kb-key clickable" data-action="osk-toggle-num" style="flex:1;">${state.oskNumeric ? "ABC" : "123"}</button>
                <button type="button" class="kb-key clickable" data-action="osk-clear" style="flex:0.9;">Clear</button>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:9px;">
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                ${[["all","All"],["snes","SNES"],["psx","PS1"],["n64","N64"],["md","Genesis"],["nes","NES"],["saturn","Saturn"]].map(([k,l]) => `
                  <button type="button" class="subtab-pill clickable ${sysFilt===k?'active':''}" data-action="set-search-sys" data-system="${k}" style="padding:3px 10px;font-size:11.5px;">${l}</button>
                `).join("")}
              </div>
              ${matches.length === 0 ? `<div style="padding:36px;text-align:center;color:var(--muted);border:1px dashed var(--line);border-radius:14px;">No games matched "${esc(q)}".</div>` :
                matches.map((g, i) => `
                  <button type="button" class="set2-row clickable" data-focus="srch-${g.id}" ${i===0?'data-focus-default="true"':''} data-action="open-game" data-game="${g.id}">
                    <div style="display:flex;align-items:center;gap:12px;min-width:0;">
                      <div style="width:42px;height:54px;border-radius:6px;overflow:hidden;flex-shrink:0;">${PilotArt.renderCover2D(g, 42, 54, { compact: true })}</div>
                      <div style="min-width:0;">
                        <div style="font-size:15.5px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(g.title)}</div>
                        <div style="font-size:12.5px;color:var(--dim);">${esc(g.consoleShort)} · ${g.year} · ${esc(g.genre)}</div>
                      </div>
                    </div>
                    <span class="pad-glyph dark-on-light" style="background:var(--corona);color:var(--corona-ink);">${glyphs.confirm}</span>
                  </button>
                `).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // DOCKED LEFT RAIL & FULLSCREEN STAGE RESUME OVERLAY (R-20261126-83)
  function renderResumeOverlay(state) {
    const rp = state.resumePrompt;
    if (!rp) return "";
    const game = state.games.find(g => g.id === rp.gameId) || state.games[0];
    const sys = state.systems.find(s => s.id === game.systemId) || state.systems[0];
    const core = game.coreOverride || sys.defaultCore;
    const autoState = game.states[0];
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);

    return `
      <div class="overlay-backdrop" style="padding:0;">
        <div class="docked-resume-stage">
          <div style="position:absolute;inset:0;opacity:0.65;">${PilotArt.renderScreenshot(game, 1920, 1200, 1, sys.isTv)}</div>
          <div style="position:absolute;inset:0;background:linear-gradient(90deg, rgba(7,8,15,0.96) 24%, rgba(7,8,15,0.45) 68%, rgba(7,8,15,0.22) 100%);"></div>

          <aside class="docked-resume-rail">
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div style="display:flex;align-items:center;gap:10px;">
                ${PilotArt.planetSphere(sys.planet, 26)}
                <span style="font-size:13px;font-weight:700;color:var(--corona);letter-spacing:0.08em;">${esc(sys.name.toUpperCase())} · ${PilotArt.coreWithSymbol(core, 13, { upper: true, suffix: " CORE" })}</span>
              </div>
              ${PilotArt.renderMarquee(game, 34)}
              <div class="badge-pill badge-success" style="align-self:flex-start;">
                Auto-Save Ready${autoState ? ` · ${esc(autoState.place)} (${esc(autoState.when)})` : ""}
              </div>
              <p style="font-size:14px;color:var(--muted);line-height:1.5;">Choose whether to resume immediately from your suspended snapshot, start cleanly from power-on, or pick another saved slot.</p>
            </div>

            <div style="display:flex;flex-direction:column;gap:10px;">
              <button type="button" class="btn-pill primary clickable" data-focus="res-yes" data-focus-default="true" data-action="launch-game" data-game="${game.id}" data-mode="resume" data-bypass="1" style="justify-content:center;">
                <span class="pad-glyph dark-on-light">${glyphs.confirm}</span>
                <span>Resume Where You Left Off</span>
              </button>
              <button type="button" class="btn-pill secondary clickable" data-focus="res-fresh" data-action="launch-game" data-game="${game.id}" data-mode="fresh" data-bypass="1" style="justify-content:center;">
                <span class="pad-glyph light-ring">${glyphs.north}</span>
                <span>Start From Beginning</span>
              </button>
              <button type="button" class="btn-pill secondary clickable" data-focus="res-states" data-action="open-game-states" data-game="${game.id}" style="justify-content:center;">
                <span>Pick State Slot (1–8)</span>
              </button>
              <button type="button" class="btn-pill secondary sm clickable" data-focus="res-cancel" data-action="close-overlay" style="justify-content:center;">
                <span class="pad-glyph light-ring">${glyphs.back}</span>
                <span>Cancel</span>
              </button>
            </div>
          </aside>

          <div class="docked-resume-preview">
            <div style="align-self:flex-end;padding:12px 18px;border-radius:14px;background:rgba(7,8,15,0.82);border:1px solid rgba(255,255,255,0.16);display:flex;align-items:center;gap:14px;">
              ${PilotArt.renderBox3D(game, 64, 82)}
              <div>
                <div style="font-size:16px;font-weight:700;color:#F4F1EC;">${esc(game.title)}</div>
                <div style="font-size:12.5px;color:#B9BED0;">Slot 0 Snapshot · Played ${esc(game.played)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderPowerOverlay(state) {
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    return `
      <div class="overlay-backdrop">
        <div class="corona-disc-modal power-disc">
          ${PilotArt.crescentSvg(56)}
          <div>
            <span class="badge-pill badge-rose">SYSTEM POWER</span>
            <h2 style="font-size:32px;font-weight:700;margin-top:10px;">Power Options</h2>
            <p style="font-size:14.5px;color:var(--muted);margin-top:6px;">Active gameplay saves automatically before any power action runs.</p>
          </div>
          <div style="width:100%;display:flex;flex-direction:column;gap:10px;">
            <button type="button" class="set2-row clickable" data-focus="pwr-sleep" data-focus-default="true" data-action="power-action" data-what="Sleep Device"><span>Sleep Device</span><span class="badge-pill badge-corona">Recommended</span></button>
            <button type="button" class="set2-row clickable" data-focus="pwr-desk" data-action="power-action" data-what="Return to Desktop"><span>Return to Desktop</span><span style="color:var(--muted);">Close Big Picture</span></button>
            <button type="button" class="set2-row clickable" data-focus="pwr-reboot" data-action="power-action" data-what="Restart Device"><span>Restart Device</span><span style="color:var(--muted);">Reboot</span></button>
            <button type="button" class="set2-row clickable" data-focus="pwr-off" data-action="power-action" data-what="Shut Down" style="border-color:rgba(224,108,117,0.45);"><span style="color:#F59E9E;">Shut Down</span><span style="color:#F59E9E;">Power Off</span></button>
          </div>
          <button type="button" class="btn-pill secondary sm clickable" data-action="close-overlay"><span class="pad-glyph light-ring">${glyphs.back}</span><span>Cancel</span></button>
        </div>
      </div>
    `;
  }

  function renderQuestionOverlay(state) {
    const q = state.questionDialog;
    if (!q) return "";
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    return `
      <div class="overlay-backdrop">
        <div class="corona-disc-modal">
          <span class="badge-pill ${q.danger ? 'badge-danger' : 'badge-warn'}">${esc(q.badge || "CONFIRM")}</span>
          <div>
            <h2 style="font-size:28px;font-weight:700;">${esc(q.title)}</h2>
            <p style="font-size:14.5px;color:var(--muted);line-height:1.5;margin-top:12px;">${esc(q.body)}</p>
            ${q.extraMono ? `<div class="mono" style="margin-top:10px;font-size:11.5px;padding:8px 12px;border-radius:10px;background:rgba(0,0,0,0.35);color:var(--corona);">${esc(q.extraMono)}</div>` : ""}
          </div>
          <div style="width:100%;display:flex;flex-direction:column;gap:10px;">
            <button type="button" class="btn-pill ${q.danger ? 'danger' : 'primary'} clickable" data-focus="q-yes" data-focus-default="true" data-action="confirm-question" style="justify-content:center;">
              <span class="pad-glyph ${q.danger ? 'light-ring' : 'dark-on-light'}">${glyphs.confirm}</span>
              <span>${esc(q.confirmLabel || "Confirm")}</span>
            </button>
            ${q.altLabel ? `
              <button type="button" class="btn-pill secondary clickable" data-focus="q-alt" data-action="alt-question" style="justify-content:center;">
                <span>${esc(q.altLabel)}</span>
              </button>
            ` : ""}
            <button type="button" class="btn-pill secondary sm clickable" data-focus="q-no" data-action="close-overlay" style="justify-content:center;">
              <span class="pad-glyph light-ring">${glyphs.back}</span>
              <span>Cancel</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderTextInputOverlay(state) {
    const ti = state.textInputModal;
    if (!ti) return "";
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    return `
      <div class="overlay-backdrop">
        <div class="card-modal" style="width:680px;">
          <div>
            <span class="badge-pill badge-corona">${esc(ti.badge || "EDIT")}</span>
            <h2 style="font-size:24px;font-weight:700;margin-top:6px;">${esc(ti.title)}</h2>
            <p style="font-size:13.5px;color:var(--muted);margin-top:4px;">${esc(ti.prompt)}</p>
          </div>
          <input type="text" id="modal-text-input" value="${esc(ti.value || "")}" placeholder="${esc(ti.placeholder || "")}"
            style="width:100%;padding:14px 16px;border-radius:12px;background:rgba(0,0,0,0.4);border:2px solid var(--corona);font-size:18px;font-weight:600;color:var(--ink);outline:none;">
          <div style="display:flex;gap:12px;justify-content:flex-end;">
            <button type="button" class="btn-pill secondary sm clickable" data-action="close-overlay"><span class="pad-glyph light-ring">${glyphs.back}</span><span>Cancel</span></button>
            <button type="button" class="btn-pill primary sm clickable" data-action="submit-text-input"><span class="pad-glyph dark-on-light">${glyphs.confirm}</span><span>Save</span></button>
          </div>
        </div>
      </div>
    `;
  }

  function renderAddToCollectionOverlay(state) {
    const gid = state.addToColGameId;
    const game = state.games.find(g => g.id === gid);
    if (!game) return "";
    const customCols = state.collections.filter(c => c.kind === "Custom");
    return `
      <div class="overlay-backdrop">
        <div class="card-modal" style="width:580px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 style="font-size:22px;font-weight:700;">Add "${esc(game.title)}" to Collection</h2>
            <button type="button" class="btn-pill secondary sm clickable" data-action="close-overlay">Done</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;max-height:420px;overflow-y:auto;">
            ${customCols.map(c => {
              const has = c.gameIds.includes(gid);
              return `
                <button type="button" class="set2-row clickable" data-action="toggle-game-in-col" data-col="${c.id}" data-game="${gid}">
                  <span style="font-weight:600;">${esc(c.name)}</span>
                  <span class="badge-pill ${has ? 'badge-success' : 'badge-neutral'}">${has ? "✓ Included" : "+ Add"}</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderCollectionEditorOverlay(state) {
    const ed = state.collectionEditorModal;
    if (!ed) return "";
    const isSmart = ed.mode === "smart";
    if (isSmart) {
      const r = ed.smartRules;
      const previewCount = PilotScreensMain.getCollectionGameIds(state, { kind: "Smart", smartRules: r }).length;
      return `
        <div class="overlay-backdrop">
          <div class="card-modal" style="width:740px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div><span class="badge-pill badge-warn">SMART RULE COLLECTION [PLANNED]</span><h2 style="font-size:24px;font-weight:700;margin-top:6px;">Build Dynamic Filter Collection</h2></div>
              <button type="button" class="btn-pill secondary sm clickable" data-action="close-overlay">Cancel</button>
            </div>
            <div><div style="font-size:12px;color:var(--dim);margin-bottom:4px;">Collection Name</div><input id="col-ed-name" class="wb-input" value="${esc(ed.name)}"></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <button type="button" class="set2-row clickable" data-action="step-smart-rule" data-rule="system"><span>Console</span><span class="badge-pill badge-corona">${esc(r.system.toUpperCase())} ◀▶</span></button>
              <button type="button" class="set2-row clickable" data-action="step-smart-rule" data-rule="genre"><span>Genre</span><span class="badge-pill badge-neutral">${esc(r.genre)} ◀▶</span></button>
              <button type="button" class="set2-row clickable" data-action="step-smart-rule" data-rule="minRating"><span>Min Rating</span><span class="badge-pill badge-neutral">★ ${esc(r.minRating)}+ ◀▶</span></button>
              <button type="button" class="set2-row clickable" data-action="toggle-smart-rule" data-rule="onlyUnplayed"><span>Unplayed Only</span><div class="set2-toggle ${r.onlyUnplayed?'on':'off'}"><div class="set2-toggle-knob"></div></div></button>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge-pill badge-success">${previewCount} Games Match Rules Live</span>
              <button type="button" class="btn-pill primary sm clickable" data-action="save-collection-editor">Create Smart Collection</button>
            </div>
          </div>
        </div>
      `;
    }
    const selSet = new Set(ed.gameIds || []);
    return `
      <div class="overlay-backdrop">
        <div class="card-modal" style="width:780px;max-height:85%;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div><span class="badge-pill badge-corona">CUSTOM COLLECTION</span><h2 style="font-size:24px;font-weight:700;margin-top:6px;">${ed.existingId ? "Edit Collection Games" : "New Custom Collection"}</h2></div>
            <button type="button" class="btn-pill secondary sm clickable" data-action="close-overlay">Cancel</button>
          </div>
          <div><div style="font-size:12px;color:var(--dim);margin-bottom:4px;">Name</div><input id="col-ed-name" class="wb-input" value="${esc(ed.name)}"></div>
          <div class="wb-scroll" style="max-height:380px;">
            ${state.games.map(g => {
              const inc = selSet.has(g.id);
              return `
                <button type="button" class="set2-row clickable" data-action="toggle-col-editor-game" data-game="${g.id}" style="padding:7px 11px;">
                  <span>${esc(g.title)} <span style="font-size:11.5px;color:var(--dim);">(${esc(g.consoleShort)})</span></span>
                  <span class="badge-pill ${inc ? 'badge-success' : 'badge-neutral'}">${inc ? "✓ Selected" : "+ Pick"}</span>
                </button>
              `;
            }).join("")}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="mono" style="font-size:13px;color:var(--muted);">${selSet.size} Games Selected</span>
            <button type="button" class="btn-pill primary sm clickable" data-action="save-collection-editor">Save Collection</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderCheatSearchOverlay(state) {
    const cs = state.cheatSearch;
    const game = state.games.find(g => g.id === cs.gameId) || state.games[0];
    const sys = state.systems.find(s => s.id === cs.systemId) || state.systems[0];
    const sysMeta = PilotApp.getSysMemMeta(cs.systemId);
    const sp = PilotApp.getSpaceMeta(cs.systemId, cs.space);
    const isLe = PilotApp.isCsLittleEndian(cs);
    const endianLabel = cs.endianMode === "auto" ? `Auto: ${sysMeta.endian.toUpperCase()}` : (cs.endianMode === "le" ? "Force: LE" : "Force: BE");
    const isFirst = cs.step === 0;
    const isFloat = cs.valType === "float";
    const lockValInput = cs.mode === "unknown" || ["unknown", "changed", "unchanged", "inc", "dec"].includes(cs.op);
    const rows = isFirst ? [] : PilotApp.getCandidateRows(100);
    const selRow = rows.find(r => r.addr === cs.selectedAddr) || null;
    const activeAddr = cs.selectedAddr || (cs.freezes[0] && cs.freezes[0].addr) || (rows[0] && rows[0].addr) || sp.simBase;
    const activeHex = PilotApp.formatRamHexAddr(activeAddr, cs.systemId);
    const selValForEncode = selRow ? selRow.liveVal : ((cs.freezes.find(f => f.addr === activeAddr) || {}).val ?? (isFloat ? 99.0 : 99));
    const encoded = PilotApp.encodeDefaultCheatForAddr(cs.systemId, activeAddr, selValForEncode, cs.width, cs.valType);
    const hexRows = PilotApp.buildMemHexDumpRows(activeAddr, 32);
    const canStaticRomScan = ["nes", "snes", "gb", "gbc", "md", "sms", "sg1000"].includes(cs.systemId);
    const backLabel = cs.returnTo === "tools" ? "← Back to Cheat Codes" : "← Back to Pause";
    const historyChain = cs.history.length ? cs.history.map(n => n.toLocaleString()).join(" -> ") + " Hits" : "Ready · No scan yet";

    const opDefs = [
      { id: "unknown", label: "Unknown", firstOnly: true },
      { id: "eq", label: "=" },
      { id: "ne", label: "!=" },
      { id: "lt", label: "<" },
      { id: "gt", label: ">" },
      { id: "between", label: "Between" },
      { id: "changed", label: "Changed", nextOnly: true },
      { id: "unchanged", label: "Unchanged", nextOnly: true },
      { id: "inc", label: "Inc", nextOnly: true },
      { id: "dec", label: "Dec", nextOnly: true },
      { id: "incby", label: "+N", nextOnly: true },
      { id: "decby", label: "-N", nextOnly: true }
    ];

    const padRows = [
      ["7", "8", "9", "A", "B", "C"],
      ["4", "5", "6", "D", "E", "F"],
      ["1", "2", "3", ".", "sign", "back"],
      ["0", "clear", "ok"]
    ];

    return `
      <div class="cheat-search-stage">
        <div class="wb-top-bar">
          <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;">
            <button type="button" class="btn-pill secondary sm clickable" data-action="close-cheat-search" data-focus="cs-back" style="height:32px;font-size:12px;padding:0 12px;">${backLabel}</button>
            <span style="font-weight:700;font-size:15px;color:var(--ink);">${esc(game.title)}</span>
            <span class="badge-pill badge-neutral" style="font-size:11px;">${esc(sys.short)}</span>
            <button type="button" class="subtab-pill clickable" data-action="cs-cycle-endian" style="padding:4px 10px;font-size:11.5px;" title="Cycle hardware endianness override">${endianLabel} ▾</button>
            <button type="button" class="subtab-pill clickable" data-action="cs-cycle-space" style="padding:4px 10px;font-size:11.5px;">Space: <strong>${esc(sp.name)} (${esc(sp.sizeLabel)})</strong> ${sysMeta.spaces.length > 1 ? "▾" : ""}</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge-pill ${cs.step > 0 ? "badge-corona" : "badge-neutral"}" style="font-size:11.5px;">${esc(historyChain)}</span>
            <button type="button" class="btn-pill secondary sm clickable" data-action="cs-undo" style="height:32px;font-size:12px;padding:0 11px;">Undo Scan</button>
            <button type="button" class="btn-pill secondary sm clickable" data-action="cs-reset" style="height:32px;font-size:12px;padding:0 11px;">Reset</button>
            <button type="button" class="btn-pill secondary sm clickable" data-action="cs-advance-play" style="height:32px;font-size:12px;padding:0 12px;border-color:rgba(126,227,194,0.45);color:#7EE3C2;">Advance +2s Play</button>
            <button type="button" class="btn-pill primary sm clickable" data-action="resume-play-from-cs" style="height:32px;font-size:12px;padding:0 14px;">Resume Game to Play ››</button>
          </div>
        </div>

        <div class="workbench-3col cs-wb">
          <!-- LEFT ZONE: Mode, Operators, Format, Value/Keypad & Scan CTA -->
          <aside class="wb-pane" style="justify-content:space-between;">
            <div class="wb-scroll" style="gap:9px;">
              <div>
                <div class="wb-sec-label" style="margin-bottom:4px;">Search Mode</div>
                <div class="cs-fmt-row">
                  ${[["unknown", "Unknown"], ["exact", "Exact"], ["aob", "AOB"], ["pointer", "Pointer"]].map(([m, lbl]) => `
                    <button type="button" class="cs-fmt-btn clickable ${cs.mode === m ? "active" : ""}" data-action="cs-set-mode" data-mode="${m}" ${m === "unknown" && !isFirst ? "disabled title=\"Reset scan chain to run Unknown\"" : ""}>${lbl}</button>
                  `).join("")}
                </div>
              </div>

              ${cs.mode === "unknown" || cs.mode === "exact" ? `
                <div>
                  <div class="wb-sec-label" style="margin-bottom:4px;">Comparison Operator ${isFirst ? "(First Scan)" : "(Next Scan)"}</div>
                  <div class="cs-op-grid">
                    ${opDefs.map(od => {
                      const dis = (od.firstOnly && !isFirst) || (od.nextOnly && isFirst);
                      return `<button type="button" class="cs-op-btn clickable ${cs.op === od.id ? "active" : ""}" data-action="cs-set-op" data-op="${od.id}" ${dis ? "disabled" : ""}>${esc(od.label)}</button>`;
                    }).join("")}
                  </div>
                </div>
              ` : ""}

              <div>
                <div class="wb-sec-label" style="margin-bottom:4px;">Data Format</div>
                <div style="display:flex;flex-direction:column;gap:5px;">
                  <div class="cs-fmt-row">
                    ${[[1, "8-bit"], [2, "16-bit"], [4, "32-bit"], ["float", "Float"]].map(([w, lbl]) => {
                      const active = w === "float" ? isFloat : (!isFloat && cs.width === w);
                      return `<button type="button" class="cs-fmt-btn clickable ${active ? "active" : ""}" data-action="cs-set-width" data-w="${w}">${lbl}</button>`;
                    }).join("")}
                  </div>
                  <div class="cs-fmt-row">
                    <button type="button" class="cs-fmt-btn clickable ${cs.valType === "unsigned" ? "active" : ""}" data-action="cs-set-sign" data-sign="unsigned" ${isFloat ? "disabled" : ""}>Unsigned</button>
                    <button type="button" class="cs-fmt-btn clickable ${cs.valType !== "unsigned" ? "active" : ""}" data-action="cs-set-sign" data-sign="signed" ${isFloat ? "disabled title=\"Float is always IEEE-754 signed\"" : ""}>Signed</button>
                    <button type="button" class="cs-fmt-btn clickable ${cs.base === "dec" ? "active" : ""}" data-action="cs-set-base" data-base="dec">Dec</button>
                    <button type="button" class="cs-fmt-btn clickable ${cs.base === "hex" ? "active" : ""}" data-action="cs-set-base" data-base="hex" ${isFloat ? "disabled" : ""}>Hex</button>
                  </div>
                  <div class="cs-fmt-row">
                    <button type="button" class="cs-fmt-btn clickable ${cs.aligned ? "active" : ""}" data-action="cs-toggle-aligned">Aligned (${cs.width}B)</button>
                    <button type="button" class="cs-fmt-btn clickable ${!cs.aligned ? "active" : ""}" data-action="cs-toggle-aligned">1-Byte Unaligned</button>
                  </div>
                </div>
              </div>

              ${cs.mode === "aob" ? `
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                    <div class="wb-sec-label" style="margin:0;">Byte Array Pattern</div>
                    <button type="button" class="cs-act-btn clickable" data-action="cs-aob-sample" style="height:22px;font-size:10.5px;">Sample Bytes</button>
                  </div>
                  <input id="cs-aob-input" class="wb-input mono" value="${esc(cs.aobPattern || "")}" placeholder="e.g. 63 00 ?? 00" style="padding:7px 10px;font-size:12.5px;">
                </div>
              ` : cs.mode === "pointer" ? `
                <div style="display:flex;flex-direction:column;gap:6px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <div class="wb-sec-label" style="margin:0;">Pointer Target (1-Lv)</div>
                    <button type="button" class="cs-act-btn clickable" data-action="cs-use-selected-ptr" style="height:22px;font-size:10.5px;">Use Selected</button>
                  </div>
                  <input id="cs-ptr-target" class="wb-input mono" value="${esc(cs.ptrTargetStr || "")}" placeholder="Target 0x..." style="padding:7px 10px;font-size:12.5px;">
                  <div style="display:flex;align-items:center;gap:6px;">
                    <span style="font-size:11px;color:var(--dim);white-space:nowrap;">Max Offset:</span>
                    <input id="cs-ptr-off" class="wb-input mono" value="${esc(cs.ptrMaxOffStr || "0x200")}" style="padding:5px 8px;font-size:12px;">
                  </div>
                </div>
              ` : `
                <div style="display:flex;flex-direction:column;gap:6px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <div class="wb-sec-label" style="margin:0;">${cs.op === "between" ? "Bounds (Low / High)" : "Search Value"}</div>
                    <button type="button" class="cs-act-btn clickable ${cs.padOpen ? "on" : ""}" data-action="cs-toggle-pad" style="height:22px;font-size:10.5px;">${cs.padOpen ? "Hide Pad" : "Pad ⌨"}</button>
                  </div>
                  <div style="display:flex;gap:5px;">
                    <input id="cs-value-input" class="wb-input mono" value="${esc(cs.valueStr || "")}" ${lockValInput ? "disabled" : ""} placeholder="${lockValInput ? "Auto (No value)" : (cs.base === "hex" ? "Hex value..." : "Enter value...")}" style="padding:7px 10px;font-size:13px;${lockValInput ? "opacity:0.42;" : ""}">
                    ${cs.op === "between" ? `<input id="cs-hi-input" class="wb-input mono" value="${esc(cs.hiStr || "")}" placeholder="High" style="width:92px;padding:7px 8px;font-size:13px;">` : ""}
                  </div>
                  <div class="cs-nudge-row">
                    ${[-10, -1, 1, 10].map(d => `<button type="button" class="cs-nudge-btn clickable" data-action="cs-nudge" data-delta="${d}" ${lockValInput ? "disabled" : ""}>${d > 0 ? `+${d}` : d}</button>`).join("")}
                  </div>
                  ${cs.padOpen && !lockValInput ? `
                    <div class="cs-keypad">
                      ${padRows.flat().map(k => {
                        const isHexLetter = /^[A-F]$/.test(k);
                        const dis = (isHexLetter && cs.base !== "hex") || (k === "." && !isFloat) || (k === "sign" && cs.valType === "unsigned");
                        const lbl = k === "sign" ? "+/-" : k === "back" ? "⌫" : k === "clear" ? "Clr" : k === "ok" ? "OK" : k;
                        const span2 = (k === "clear" || k === "ok") ? "grid-column: span 2;" : (k === "0" ? "grid-column: span 2;" : "");
                        return `<button type="button" class="cs-pad-key clickable ${k === "ok" ? "primary" : ""}" data-action="cs-pad-key" data-key="${k}" style="${span2}" ${dis ? "disabled" : ""}>${lbl}</button>`;
                      }).join("")}
                    </div>
                  ` : ""}
                </div>
              `}
            </div>

            <button type="button" class="btn-pill primary clickable" data-action="cs-run-scan" data-focus="cs-scan-btn" data-focus-default="true" style="width:100%;justify-content:center;height:40px;font-size:14px;flex-shrink:0;">
              ${isFirst ? "First Scan" : "Next Scan"}
            </button>
          </aside>

          <!-- CENTER ZONE: Pre-scan Guide OR Live Candidate Table -->
          <section class="wb-pane">
            ${isFirst ? `
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px 36px;gap:16px;">
                <span class="badge-pill badge-corona">${esc(sys.short)} · ${esc(sp.name)} · ${isLe ? "Little-Endian" : "Big-Endian"}</span>
                <h2 style="font-size:26px;font-weight:700;color:var(--ink);">Live Memory Cheat Search</h2>
                <p style="font-size:14px;color:var(--muted);max-width:560px;line-height:1.55;">
                  Inspect live emulator memory for <strong style="color:var(--ink);">${esc(game.title)}</strong> with no setup required. Find changing health, ammo, timers, or floats cleanly across any console.
                </p>
                <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;width:100%;max-width:740px;text-align:left;margin-top:4px;">
                  <div style="padding:14px;border-radius:14px;background:var(--surface-raised);border:1px solid var(--line-soft);">
                    <div class="badge-pill badge-corona" style="font-size:10px;margin-bottom:6px;">Step 1 · Baseline</div>
                    <div style="font-size:13px;font-weight:700;margin-bottom:4px;">Start With First Scan</div>
                    <div style="font-size:12px;color:var(--dim);">Choose <strong style="color:var(--ink);">Unknown</strong> for unknown bars/timers or <strong style="color:var(--ink);">Exact</strong> if you know the current value.</div>
                  </div>
                  <div style="padding:14px;border-radius:14px;background:var(--surface-raised);border:1px solid var(--line-soft);">
                    <div class="badge-pill badge-neutral" style="font-size:10px;margin-bottom:6px;">Step 2 · Mutate RAM</div>
                    <div style="font-size:13px;font-weight:700;margin-bottom:4px;">Play or Advance +2s</div>
                    <div style="font-size:12px;color:var(--dim);">Click <strong style="color:var(--ink);">Resume Game to Play</strong> or test instantly with <strong style="color:var(--ink);">Advance +2s Play</strong>.</div>
                  </div>
                  <div style="padding:14px;border-radius:14px;background:var(--surface-raised);border:1px solid var(--line-soft);">
                    <div class="badge-pill badge-success" style="font-size:10px;margin-bottom:6px;">Step 3 · Lock & Save</div>
                    <div style="font-size:13px;font-weight:700;margin-bottom:4px;">Narrow, Freeze & Save</div>
                    <div style="font-size:12px;color:var(--dim);">Filter with <strong style="color:var(--ink);">Dec / Inc / Exact</strong>, freeze the target, and graduate straight to <strong style="color:var(--ink);">Yours</strong>.</div>
                  </div>
                </div>
                <div class="mono" style="font-size:11.5px;color:var(--dim);margin-top:4px;">
                  Active Space: ${esc(sp.name)} · Base ${PilotApp.formatRamHexAddr(sp.base, cs.systemId)} · Size ${esc(sp.sizeLabel)} · Width ${isFloat ? "f32" : `${cs.width * 8}-bit`}
                </div>
              </div>
            ` : `
              <div style="display:flex;justify-content:space-between;align-items:center;flex-shrink:0;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <div class="wb-sec-label" style="margin:0;">Candidate Addresses</div>
                  <span class="badge-pill badge-corona" style="font-size:11px;">${cs.totalHits.toLocaleString()} Matches</span>
                  ${cs.totalHits > rows.length ? `<span style="font-size:11.5px;color:var(--dim);">Showing ${rows.length} prioritized rows — narrow further</span>` : ""}
                </div>
                <span class="mono" style="font-size:11px;color:var(--dim);">${isFloat ? "Float32" : `${cs.width * 8}-bit ${cs.valType}`} · ${isLe ? "LE" : "BE"} · ${cs.base.toUpperCase()}</span>
              </div>

              <div class="cs-table-head">
                <span>Address (Space)</span>
                <span>Live</span>
                <span>Previous</span>
                <span>Delta</span>
                <span>Actions</span>
              </div>

              <div class="wb-scroll">
                ${rows.length === 0 ? `
                  <div style="padding:36px;text-align:center;color:var(--dim);">
                    No candidates survived this filter. Click <strong style="color:var(--ink);">Undo Scan</strong> to step back or <strong style="color:var(--ink);">Reset</strong>.
                  </div>
                ` : rows.map((r, i) => {
                  const isSel = r.addr === activeAddr;
                  const isFrozen = cs.freezes.some(f => f.enabled && f.addr === r.addr && f.space === r.space);
                  const isWatched = cs.watch.active && cs.watch.addr === r.addr && cs.watch.space === r.space;
                  const deltaColor = r.delta > 0 ? "#7EE3C2" : (r.delta < 0 ? "#F59E9E" : "var(--dim)");
                  const showPoke = cs.pokeAddr === r.addr;
                  return `
                    <div class="cs-row clickable ${isSel ? "selected" : ""}" data-action="cs-select-row" data-addr="${r.addr}" data-focus="csrow-${i}">
                      <div style="min-width:0;display:flex;align-items:center;gap:6px;">
                        <span class="mono" style="font-size:12.5px;font-weight:700;color:var(--corona);">${esc(r.addrHex)}</span>
                        <span style="font-size:11px;color:var(--dim);">(${esc(r.space)})</span>
                        ${cs.totalHits <= 32 && r.label ? `<span style="font-size:10.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">· ${esc(r.label)}</span>` : ""}
                      </div>
                      <span class="mono" style="font-size:13px;font-weight:700;color:var(--ink);">${esc(r.liveText)}</span>
                      <span class="mono" style="font-size:12.5px;color:var(--muted);">${esc(r.prevText)}</span>
                      <span class="mono" style="font-size:12px;font-weight:700;color:${deltaColor};">${esc(r.deltaText)}</span>
                      <div style="display:flex;gap:4px;justify-content:flex-end;">
                        <button type="button" class="cs-act-btn clickable ${showPoke ? "on" : ""}" data-action="cs-open-poke" data-addr="${r.addr}">Poke</button>
                        <button type="button" class="cs-act-btn clickable ${isFrozen ? "on" : ""}" data-action="cs-freeze-addr" data-addr="${r.addr}">${isFrozen ? "Frozen" : "Freeze"}</button>
                        <button type="button" class="cs-act-btn clickable ${isWatched ? "on" : ""}" data-action="cs-watch-addr" data-addr="${r.addr}">Watch</button>
                        <button type="button" class="cs-act-btn clickable" data-action="cs-save-row" data-addr="${r.addr}">Save</button>
                      </div>
                    </div>
                    ${showPoke ? `
                      <div style="display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:10px;background:rgba(246,231,216,0.10);border:1px solid rgba(246,231,216,0.45);flex-shrink:0;">
                        <span class="mono" style="font-size:11.5px;color:var(--corona);">Poke ${esc(r.addrHex)}:</span>
                        <input id="cs-poke-input" class="wb-input mono" value="${esc(cs.pokeStr || "")}" style="width:140px;padding:4px 8px;font-size:12px;">
                        <button type="button" class="btn-pill primary sm clickable" data-action="cs-apply-poke" data-addr="${r.addr}" style="height:26px;font-size:11px;padding:0 10px;">Apply</button>
                        <button type="button" class="btn-pill secondary sm clickable" data-action="cs-cancel-poke" style="height:26px;font-size:11px;padding:0 9px;">Cancel</button>
                      </div>
                    ` : ""}
                  `;
                }).join("")}
              </div>
            `}
          </section>

          <!-- RIGHT ZONE: Top Active Freezes + Bottom 3-Tab Inspector -->
          <aside class="wb-pane" style="gap:10px;">
            <div style="display:flex;flex-direction:column;gap:6px;padding:10px 11px;border-radius:13px;background:var(--surface-raised);border:1px solid var(--line-soft);flex-shrink:0;max-height:220px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <div class="wb-sec-label" style="margin:0;">Active Freezes (${cs.freezes.length})</div>
                <span class="badge-pill badge-neutral" style="font-size:10px;">Per-Frame Hold</span>
              </div>
              ${cs.freezes.length === 0 ? `
                <div style="font-size:12px;color:var(--dim);padding:4px 0;">No addresses frozen yet. Freeze a candidate to lock its value during gameplay.</div>
              ` : `
                <div class="wb-scroll" style="gap:6px;">
                  ${cs.freezes.map(fz => `
                    <div style="padding:7px 9px;border-radius:10px;background:rgba(0,0,0,0.28);border:1px solid ${fz.enabled ? "rgba(126,227,194,0.45)" : "var(--line-soft)"};display:flex;flex-direction:column;gap:5px;">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                        <div style="min-width:0;display:flex;align-items:center;gap:6px;">
                          <span class="mono" style="font-size:12px;font-weight:700;color:var(--corona);">${esc(PilotApp.formatRamHexAddr(fz.addr, cs.systemId))}</span>
                          <span class="badge-pill badge-neutral" style="font-size:9.5px;padding:1px 5px;">${fz.valType === "float" ? "f32" : `${fz.width * 8}b`} ${esc(fz.endian)}</span>
                          <span class="badge-pill ${fz.blocked > 0 ? "badge-success" : "badge-neutral"}" style="font-size:9.5px;padding:1px 6px;">${fz.blocked} blocked</span>
                        </div>
                        <button type="button" class="set2-toggle ${fz.enabled ? "on" : "off"} clickable" data-action="cs-toggle-freeze" data-id="${esc(fz.id)}" style="transform:scale(0.8);"><div class="set2-toggle-knob"></div></button>
                      </div>
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                        <div style="display:flex;align-items:center;gap:4px;">
                          <button type="button" class="cs-act-btn clickable" data-action="cs-step-freeze-val" data-id="${esc(fz.id)}" data-delta="-1" style="height:22px;padding:0 6px;">-1</button>
                          <span class="mono" style="font-size:12px;font-weight:700;color:var(--ink);min-width:44px;text-align:center;">${esc(PilotApp.formatRamValue(fz.val, fz.width, fz.valType, cs.base))}</span>
                          <button type="button" class="cs-act-btn clickable" data-action="cs-step-freeze-val" data-id="${esc(fz.id)}" data-delta="1" style="height:22px;padding:0 6px;">+1</button>
                        </div>
                        <div style="display:flex;gap:4px;">
                          <button type="button" class="cs-act-btn clickable" data-action="cs-graduate-freeze" data-id="${esc(fz.id)}" style="height:22px;font-size:10.5px;">-&gt; Cheat</button>
                          <button type="button" class="cs-act-btn clickable" data-action="cs-remove-freeze" data-id="${esc(fz.id)}" style="height:22px;font-size:10.5px;color:#F59E9E;">✕</button>
                        </div>
                      </div>
                    </div>
                  `).join("")}
                </div>
              `}
            </div>

            <div style="display:flex;gap:6px;flex-shrink:0;">
              ${[["save", "Save Cheat"], ["watch", "Writers & Hex"], ["cli", "DianaSh CLI"]].map(([tb, lbl]) => `
                <button type="button" class="subtab-pill clickable ${cs.rightTab === tb ? "active" : ""}" data-action="cs-set-right-tab" data-tab="${tb}" style="flex:1;padding:6px 6px;font-size:11.5px;text-align:center;">${lbl}</button>
              `).join("")}
            </div>

            <div style="flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;">
              ${cs.rightTab === "save" ? `
                <div class="wb-scroll" style="gap:8px;">
                  <div style="padding:9px 11px;border-radius:11px;background:rgba(0,0,0,0.32);border:1px solid var(--line-soft);display:flex;flex-direction:column;gap:5px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <span class="mono" style="font-size:11.5px;color:var(--corona);">Target ${esc(activeHex)}</span>
                      <span class="badge-pill ${encoded.supported ? "badge-success" : "badge-warn"}" style="font-size:10px;">${esc(encoded.codec)}</span>
                    </div>
                    <div class="mono" style="font-size:12px;font-weight:700;color:var(--ink);white-space:pre-line;">${esc(encoded.code)}</div>
                    <div style="font-size:11px;color:var(--dim);">${esc(encoded.note)}</div>
                  </div>

                  <div>
                    <div style="font-size:11px;color:var(--dim);margin-bottom:3px;">Cheat Title</div>
                    <input id="cs-title-input" class="wb-input" value="${esc(cs.saveTitle || `Lock ${activeHex}`)}" style="padding:7px 10px;font-size:12.5px;">
                  </div>
                  <div>
                    <div style="font-size:11px;color:var(--dim);margin-bottom:3px;">Notes</div>
                    <input id="cs-notes-input" class="wb-input" value="${esc(cs.saveNotes || "")}" placeholder="Optional reminder or compatibility note" style="padding:7px 10px;font-size:12px;">
                  </div>
                  <button type="button" class="set2-row clickable" data-action="cs-toggle-save-enable" style="padding:8px 10px;">
                    <span style="font-size:12.5px;font-weight:600;">Also add & enable now</span>
                    <div class="set2-toggle ${cs.saveAndEnable ? "on" : "off"}"><div class="set2-toggle-knob"></div></div>
                  </button>
                </div>
                <button type="button" class="btn-pill primary clickable" data-action="cs-save-to-yours" style="width:100%;justify-content:center;height:38px;font-size:13.5px;flex-shrink:0;">
                  Save to Yours
                </button>
              ` : cs.rightTab === "watch" ? `
                <div class="wb-scroll" style="gap:8px;">
                  <div style="padding:9px 11px;border-radius:11px;background:var(--surface-raised);border:1px solid var(--line-soft);display:flex;flex-direction:column;gap:6px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <span style="font-size:12px;font-weight:700;">Write Watchpoint (${esc(activeHex)})</span>
                      <span class="badge-pill ${cs.watch.active ? "badge-success" : "badge-neutral"}" style="font-size:9.5px;">${cs.watch.active ? "Armed" : "Idle"}</span>
                    </div>
                    <div style="display:flex;gap:5px;flex-wrap:wrap;">
                      <button type="button" class="cs-act-btn clickable" data-action="cs-start-watch" data-addr="${activeAddr}">${cs.watch.active ? "Re-Arm" : "Start Write Watch"}</button>
                      <button type="button" class="cs-act-btn clickable" data-action="cs-refresh-watch">Refresh Summary</button>
                      ${cs.watch.active ? `<button type="button" class="cs-act-btn clickable" data-action="cs-clear-watch">Clear</button>` : ""}
                      ${canStaticRomScan ? `<button type="button" class="cs-act-btn clickable" data-action="cs-rom-scan">Static ROM Scan</button>` : ""}
                    </div>
                    ${cs.watch.hits.length ? cs.watch.hits.map(h => `
                      <div class="mono" style="font-size:11px;display:flex;justify-content:space-between;padding:4px 6px;border-radius:6px;background:rgba(0,0,0,0.28);">
                        <span style="color:#7EE3C2;">PC=${esc(h.pc)} (${esc(h.op)})</span>
                        <span style="color:var(--corona);">${h.count} write${h.count === 1 ? "" : "s"}</span>
                      </div>
                    `).join("") : `<div style="font-size:11px;color:var(--dim);">Arm Write Watch then play/advance to capture writing PC instructions.</div>`}
                    ${cs.watch.romMatches && cs.watch.romMatches.length ? cs.watch.romMatches.map(rm => `
                      <div class="mono" style="font-size:10.5px;padding:4px 6px;border-radius:6px;background:rgba(246,231,216,0.08);color:var(--muted);">
                        ROM ${esc(rm.romOff)}: <strong style="color:var(--ink);">${esc(rm.disasm)}</strong>
                      </div>
                    `).join("") : ""}
                  </div>

                  <div style="padding:9px 11px;border-radius:11px;background:rgba(0,0,0,0.36);border:1px solid var(--line-soft);display:flex;flex-direction:column;gap:5px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <span class="mono" style="font-size:11px;color:var(--dim);">mem "${esc(sp.name)}" ${esc(activeHex)} 32</span>
                      <span class="mono" style="font-size:10.5px;color:var(--corona);">${cs.width}B Highlight</span>
                    </div>
                    ${hexRows.map(hr => `
                      <div class="mono" style="font-size:10.5px;display:flex;align-items:center;gap:6px;white-space:nowrap;">
                        <span style="color:var(--dim);min-width:74px;">${esc(hr.addrHex)}</span>
                        <span style="letter-spacing:0.2px;">${hr.bytes.map(b => `<span class="cs-hex-byte ${b.highlight ? "hl" : ""}">${b.hex}</span>`).join("")}</span>
                        <span style="color:var(--dim);margin-left:auto;">${esc(hr.ascii)}</span>
                      </div>
                    `).join("")}
                  </div>
                </div>
              ` : `
                <div style="display:flex;gap:5px;flex-wrap:wrap;flex-shrink:0;">
                  <button type="button" class="cs-act-btn clickable" data-action="cs-cli-preset" data-cmd="search &quot;${esc(sp.name)}&quot; dec -w ${cs.width}">search dec</button>
                  <button type="button" class="cs-act-btn clickable" data-action="cs-cli-preset" data-cmd="mem &quot;${esc(sp.name)}&quot; ${esc(activeHex)} 32">mem</button>
                  <button type="button" class="cs-act-btn clickable" data-action="cs-cli-preset" data-cmd="freeze list">freeze list</button>
                  <button type="button" class="cs-act-btn clickable" data-action="cs-cli-preset" data-cmd="help">help</button>
                </div>
                <div class="cs-cli-log">
                  ${cs.cliLog.map(entry => {
                    const col = entry.kind === "cmd" ? "var(--corona)" : entry.kind === "ok" ? "#7EE3C2" : entry.kind === "err" ? "#F59E9E" : "var(--dim)";
                    const pre = entry.kind === "cmd" ? "&gt; " : "";
                    return `<div style="color:${col};word-break:break-word;">${pre}${esc(entry.text)}</div>`;
                  }).join("")}
                </div>
                <div style="display:flex;gap:6px;flex-shrink:0;">
                  <input id="cs-cli-input" class="wb-input mono" value="${esc(cs.cliInput || "")}" placeholder="search / cheat poke / freeze add / mem / watch…" style="padding:7px 10px;font-size:12px;">
                  <button type="button" class="btn-pill primary sm clickable" data-action="cs-submit-cli" style="height:34px;font-size:12px;padding:0 12px;">Run</button>
                </div>
              `}
            </div>
          </aside>
        </div>
      </div>
    `;
  }

  function renderRewindOverlay(state) {
    PilotApp.ensureRewindBuffer(state.playSession.gameId);
    const ps = state.playSession;
    const game = state.games.find(g => g.id === ps.gameId) || state.games[0];
    const sys = state.systems.find(s => s.id === game.systemId) || state.systems[0];
    const buf = state.rewindBuffer || [];
    const idx = Math.max(0, Math.min(buf.length - 1, state.rewindIdx ?? (buf.length - 2)));
    const st = buf[idx] || buf[0];
    const prevSt = idx > 0 ? buf[idx - 1] : null;
    const nextSt = idx < buf.length - 1 ? buf[idx + 1] : null;
    const pct = buf.length > 1 ? Math.round((idx / (buf.length - 1)) * 100) : 100;
    const isRw = state.rewindHolding || state.rewindModeLabel === "REWINDING";
    const modeText = isRw ? "● REWINDING" : (state.rewindModeLabel === "SCRUBBING" ? "● SCRUBBING" : "PAUSED AT STATE");
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);

    return `
      <div class="overlay-backdrop rewind-backdrop">
        <div class="rewind-window">
          <!-- Header Telemetry Strip -->
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;flex-shrink:0;">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <h2 style="font-size:21px;font-weight:700;color:var(--ink);">${esc(game.title)} · Rewind</h2>
              <span class="badge-pill badge-neutral" style="font-size:11px;">${esc(sys.short)}</span>
              <span class="badge-pill badge-neutral" style="font-size:11px;">96 MiB Ring Buffer · ${buf.length} States · 2s Stride</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span id="rw-mode-badge" class="badge-pill ${isRw ? "badge-corona" : "badge-success"}" style="font-size:11px;">${modeText}</span>
              <span id="rw-state-badge" class="mono badge-pill badge-neutral" style="font-size:11.5px;">State ${idx + 1} / ${buf.length} · ${esc(st.timeLabel)} · Frame ${st.frame.toLocaleString()}</span>
            </div>
          </div>

          <!-- Top Preview Stage: Adjacent -1 Peek | Large State Viewport | Adjacent +1 Peek -->
          <div class="rewind-stage">
            <button type="button" id="rw-peek-prev" class="rewind-peek clickable" data-action="step-rewind" data-dir="-1" ${!prevSt ? "disabled" : ""}>
              <div style="font-size:10.5px;font-weight:700;color:var(--dim);letter-spacing:0.6px;text-transform:uppercase;display:flex;justify-content:space-between;">
                <span>◀ Earlier State</span>
                <span id="rw-peek-prev-time" class="mono">${prevSt ? esc(prevSt.timeLabel) : "--"}</span>
              </div>
              <canvas id="rewind-prev-canvas" width="220" height="138" style="width:100%;height:auto;border-radius:8px;background:#04050B;display:block;"></canvas>
              <div id="rw-peek-prev-lbl" style="font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${prevSt ? `${esc(prevSt.timeLabel)} · ${esc(prevSt.place)}` : "Buffer Start"}</div>
            </button>

            <div class="rewind-main-frame">
              <canvas id="rewind-main-canvas" width="960" height="600" style="width:100%;height:100%;object-fit:contain;display:block;"></canvas>
              <div id="rw-main-hud" class="mono" style="position:absolute;bottom:12px;left:14px;padding:5px 11px;border-radius:999px;background:rgba(7,8,15,0.86);border:1px solid rgba(246,231,216,0.34);color:var(--corona);font-size:12px;font-weight:700;">
                ${esc(st.timeLabel)} · ${esc(st.place)} · HP ${st.hp} · Score ${st.score.toLocaleString()}
              </div>
              <div id="rw-main-idx" class="mono" style="position:absolute;bottom:12px;right:14px;padding:5px 11px;border-radius:999px;background:rgba(7,8,15,0.86);border:1px solid rgba(255,255,255,0.16);color:#F4F1EC;font-size:12px;">
                State ${idx + 1} / ${buf.length}
              </div>
            </div>

            <button type="button" id="rw-peek-next" class="rewind-peek clickable" data-action="step-rewind" data-dir="1" ${!nextSt ? "disabled" : ""}>
              <div style="font-size:10.5px;font-weight:700;color:var(--dim);letter-spacing:0.6px;text-transform:uppercase;display:flex;justify-content:space-between;">
                <span>Later State ▶</span>
                <span id="rw-peek-next-time" class="mono">${nextSt ? esc(nextSt.timeLabel) : "--"}</span>
              </div>
              <canvas id="rewind-next-canvas" width="220" height="138" style="width:100%;height:auto;border-radius:8px;background:#04050B;display:block;"></canvas>
              <div id="rw-peek-next-lbl" style="font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${nextSt ? `${esc(nextSt.timeLabel)} · ${esc(nextSt.place)}` : "Buffer End"}</div>
            </button>
          </div>

          <!-- Interactive Scrubbable Timeline Directly Below Preview Window -->
          <div class="rewind-timeline-box">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;">
              <span class="mono" style="color:var(--dim);">${esc(buf[0] ? buf[0].timeLabel : "-30s")} (Oldest)</span>
              <span id="rw-timeline-current" style="font-weight:700;color:var(--corona);">${esc(st.timeLabel)} · ${esc(st.place)}</span>
              <span class="mono" style="color:var(--dim);">Now (Latest)</span>
            </div>

            <div class="rewind-track-wrap">
              <input id="rewind-timeline-slider" type="range" class="ec-range rewind-slider" min="0" max="${Math.max(0, buf.length - 1)}" step="1" value="${idx}"
                data-focus="rw-slider" data-focus-default="true" data-range-step="rewind" data-action="scrub-rewind-idx"
                style="--rw-pct:${pct}%;">
            </div>

            <div class="rewind-filmstrip">
              ${buf.map((item, i) => `
                <button type="button" class="rw-thumb clickable ${i === idx ? "active" : ""}" data-action="select-rewind-moment" data-idx="${i}" title="${esc(item.timeLabel)} · ${esc(item.place)}">
                  ${item.milestone ? `<span class="rw-milestone-dot"></span>` : ""}
                  <canvas class="rw-thumb-canvas" data-ridx="${i}" width="128" height="80" style="width:100%;height:auto;border-radius:6px;display:block;"></canvas>
                  <span class="mono" style="font-size:10px;font-weight:700;color:${i === idx ? "var(--corona)" : "var(--muted)"};">${esc(item.timeLabel)}</span>
                </button>
              `).join("")}
            </div>
          </div>

          <!-- Interactive Controls Footer -->
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;flex-shrink:0;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" id="rw-hold-btn" class="btn-pill secondary sm rw-hold-btn clickable ${state.rewindHolding ? "holding" : ""}" data-action="hold-rewind-click" style="height:36px;font-size:12.5px;padding:0 14px;border-color:rgba(246,231,216,0.45);">
                ◀◀ Hold to Rewind
              </button>
              <button type="button" class="btn-pill secondary sm clickable" data-action="step-rewind" data-dir="-1" style="height:36px;font-size:12.5px;padding:0 12px;">◀ -1 State</button>
              <button type="button" class="btn-pill secondary sm clickable" data-action="step-rewind" data-dir="1" style="height:36px;font-size:12.5px;padding:0 12px;">+1 State ▶</button>
              <span class="mono" style="font-size:11px;color:var(--dim);margin-left:4px;">[←/→ or LB/RB] Scrub</span>
            </div>

            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-pill secondary sm clickable" data-action="rewind-save-slot" style="height:36px;font-size:12.5px;padding:0 14px;">Save State to Slot…</button>
              <button type="button" class="btn-pill secondary sm clickable" data-action="close-rewind" style="height:36px;font-size:12.5px;padding:0 14px;">
                <span class="pad-glyph light-ring">${glyphs.back}</span>
                <span>${state.rewindReturnTo === "pause" ? "Back to Pause" : "Cancel"}</span>
              </button>
              <button type="button" class="btn-pill primary sm clickable" data-action="apply-rewind-moment" data-focus="rw-resume" style="height:36px;font-size:13px;padding:0 16px;">
                <span class="pad-glyph dark-on-light">${glyphs.confirm}</span>
                <span id="rw-resume-label">Resume From ${esc(st.timeLabel)}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderActiveOverlay(state) {
    if (!state.overlay) return "";
    switch (state.overlay) {
      case "rewind": return renderRewindOverlay(state);
      case "cheat-search": return renderCheatSearchOverlay(state);
      case "pause": return renderPauseOverlay(state);
      case "home-card": return renderHomeCardOverlay(state);
      case "list-card": return renderListCardOverlay(state);
      case "search": return renderSearchOverlay(state);
      case "resume": return renderResumeOverlay(state);
      case "power": return renderPowerOverlay(state);
      case "question": return renderQuestionOverlay(state);
      case "text-input": return renderTextInputOverlay(state);
      case "add-to-col": return renderAddToCollectionOverlay(state);
      case "col-editor": return renderCollectionEditorOverlay(state);
      default: return "";
    }
  }

  return {
    renderLaunchMarquee,
    renderPlayingSession,
    renderActiveOverlay
  };
})();
