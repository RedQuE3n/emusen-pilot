// Eclipse 2.0 Big Picture Interactive Pilot — 9 Tool Suites & Complete 6-Section Settings
// Zero internal board numbers; strictly "Core"/"Emulator Core" & "Eject disc" terminology.

window.PilotScreensToolsSettings = (() => {
  const esc = (s) => window.PilotArt.escHtml(s);

  function defaultShaderForConsole(sysId) {
    if (sysId === "gb") return "effect.LCD.gb_dmg";
    if (sysId === "gbc") return "effect.LCD.gbc";
    return "effect.CRT.balanced";
  }

  function getActiveShaderId(state, scopeKey) {
    const key = scopeKey || "snes";
    const map = (state.shaderUi && state.shaderUi.consoleActiveShader) || {};
    return map[key] || defaultShaderForConsole(key);
  }

  function isShaderOverridden(state, sysId) {
    const map = (state.shaderUi && state.shaderUi.consoleActiveShader) || {};
    const curId = map[sysId];
    if (curId && curId !== defaultShaderForConsole(sysId)) return true;
    const activeId = getActiveShaderId(state, sysId);
    const ov = state.shaderUi && state.shaderUi.paramOverrides && state.shaderUi.paramOverrides[`${sysId}::${activeId}`];
    return Boolean(ov && Object.keys(ov).length > 0);
  }

  function shaderShortName(presetId) {
    if (!presetId) return "Serenity CRT";
    if (presetId === "effect.CRT.balanced") return "Serenity CRT";
    if (presetId === "effect.CRT.performance") return "Serenity CRT · Fast";
    if (presetId === "effect.CRT.accurate") return "Serenity CRT · Acc";
    if (presetId === "effect.CRT.lottes") return "Serenity Lottes";
    if (presetId === "effect.None.nearest") return "Off";
    if (presetId === "effect.LCD.gb_dmg") return "Game Boy LCD";
    if (presetId === "effect.LCD.gb_pocket") return "GB Pocket LCD";
    if (presetId === "effect.LCD.gb_light") return "GB Light LCD";
    if (presetId === "effect.LCD.gbc") return "GB Color LCD";
    if (presetId === "effect.LCD.gba") return "GBA LCD";
    if (presetId === "effect.LCD.gba_sp101") return "GBA SP LCD";
    return presetId.split("/").pop().replace(".slangp", "");
  }

  function getEffectiveShaderParams(state, scopeKey, preset) {
    const out = {};
    if (!preset) return out;
    (preset.params || []).forEach(p => { out[p.key] = p.def; });
    const ov = (state.shaderUi && state.shaderUi.paramOverrides && state.shaderUi.paramOverrides[`${scopeKey}::${preset.id}`]) || {};
    Object.assign(out, ov);
    return out;
  }

  const SECTIONS_META = [
    { id: "controllers", name: "Controllers", desc: "Pads, mapping, hotkeys & tester", accent: "#60A5FA" },
    { id: "display",     name: "Display",     desc: "Picture shape, overscan, theme & HUD", accent: "#F3C9D2" },
    { id: "sound",       name: "Sound",       desc: "Volumes & audio output device", accent: "#A78BFA" },
    { id: "consoles",    name: "Consoles",    desc: "Per-system cores, BIOS & cards", accent: "#E8B34B" },
    { id: "library",     name: "Library",     desc: "Folders, themes, collections & viewer", accent: "#45C49E" },
    { id: "emusen",      name: "EmuSen",      desc: "Saves, startup & system info", accent: "#EE4E66" },
    { id: "tools",       name: "Tools",       desc: "Cores, scraper, packages, cards, cheats & shaders", accent: "#F6E7D8" }
  ];

  function renderSettingRow(state, key, focusId) {
    const def = PilotData.SETTING_DEFS[key];
    if (!def || def.hiddenByRuling) return "";
    const val = state.settings[key];
    const badge = def.applies === "next-launch"
      ? `<span class="badge-pill badge-warn" style="font-size:10.5px;padding:2px 8px;">Next Launch</span>`
      : def.applies === "immediate"
      ? `<span class="badge-pill badge-success" style="font-size:10.5px;padding:2px 8px;">Live</span>`
      : "";

    if (def.kind === "switch") {
      return `
        <button type="button" class="set2-row clickable" data-focus="${focusId}" data-onfocus-action="focus-setting" data-focus-key="${key}" data-step-key="${key}" data-action="toggle-setting" data-key="${key}">
          <div style="min-width:0;flex:1;">
            <div style="font-size:15.5px;font-weight:600;color:var(--ink);display:flex;align-items:center;gap:8px;"><span>${esc(def.label)}</span>${badge}</div>
            <div style="font-size:12px;color:var(--dim);margin-top:2px;">${esc(def.hint)}</div>
          </div>
          <div class="set2-toggle ${val ? 'on' : 'off'}"><div class="set2-toggle-knob"></div></div>
        </button>
      `;
    }

    if (def.kind === "door") {
      return `
        <button type="button" class="set2-row clickable" data-focus="${focusId}" data-onfocus-action="focus-setting" data-focus-key="${key}" data-action="open-settings-sub" data-sub="output">
          <div style="min-width:0;flex:1;">
            <div style="font-size:15.5px;font-weight:600;color:var(--ink);display:flex;align-items:center;gap:8px;"><span>${esc(def.label)}</span>${badge}</div>
            <div style="font-size:12px;color:var(--dim);margin-top:2px;">${esc(def.hint)}</div>
          </div>
          <span style="color:var(--corona);font-weight:600;font-size:13.5px;">${esc(String(val))} ›</span>
        </button>
      `;
    }

    const idx = Math.max(0, def.choices.indexOf(String(val)));
    const dispLabel = (def.labels && def.labels[idx]) ? def.labels[idx] : String(val);
    return `
      <div class="set2-row clickable" data-focus="${focusId}" data-onfocus-action="focus-setting" data-focus-key="${key}" data-step-key="${key}" data-action="step-setting" data-key="${key}" data-dir="1">
        <div style="min-width:0;flex:1;">
          <div style="font-size:15.5px;font-weight:600;color:var(--ink);display:flex;align-items:center;gap:8px;"><span>${esc(def.label)}</span>${badge}</div>
          <div style="font-size:12px;color:var(--dim);margin-top:2px;">${esc(def.hint)}</div>
        </div>
        <div class="set2-step">
          <button type="button" class="set2-step-btn" data-action="step-setting" data-key="${key}" data-dir="-1">◀</button>
          <span style="min-width:96px;text-align:center;">${esc(dispLabel)}</span>
          <button type="button" class="set2-step-btn" data-action="step-setting" data-key="${key}" data-dir="1">▶</button>
        </div>
      </div>
    `;
  }

  function renderDoorRow(focusId, title, desc, rightText, action, extraAttrs = "", focusKey = "") {
    return `
      <button type="button" class="set2-row clickable" data-focus="${focusId}" ${focusKey ? `data-onfocus-action="focus-setting" data-focus-key="${focusKey}"` : ""} data-action="${action}" ${extraAttrs}>
        <div style="min-width:0;flex:1;">
          <div style="font-size:15.5px;font-weight:600;color:var(--ink);">${esc(title)}</div>
          <div style="font-size:12px;color:var(--dim);margin-top:2px;">${esc(desc)}</div>
        </div>
        <span style="color:var(--corona);font-weight:600;font-size:13.5px;white-space:nowrap;">${esc(rightText)} ›</span>
      </button>
    `;
  }

  // =========================================================================
  // TOOLS PANEL (Inside Settings & Tools -> Tools; Standard 2-Pane List + Aside)
  // =========================================================================
  function renderToolsHubPane(state) {
    const totalGames = PilotScreensMain.totalIndexedGames(state);

    const updateCount = state.systems.reduce((n, s) => n + s.cores.filter(c => c.hasUpdate).length, 0);
    const unapprovedCount = state.systems.reduce((n, s) => n + s.cores.filter(c => c.status === "Installed" && !c.approved).length, 0);
    const missingBiosCount = state.systems.reduce((n, s) => n + s.firmware.filter(f => f.required && f.status === "Missing required").length, 0);
    const coreBadge = unapprovedCount > 0 ? `${unapprovedCount} Approval · ${updateCount} Updates` : updateCount > 0 ? `${updateCount} Updates Ready` : `${state.systems.length} Systems Clean`;

    const scrapedComplete = state.games.filter(g => !g.scrapeMissing || g.scrapeMissing.length === 0).length;
    const missingScrape = state.games.length - scrapedComplete;
    const packagedCount = state.games.filter(g => g.pkg && g.pkg.mode !== "loose").length;
    const patchedCount = state.games.filter(g => g.pkg && g.pkg.layers && g.pkg.layers.length > 0).length;
    const looseCount = state.games.length - packagedCount;
    const changedPkg = state.games.filter(g => g.pkg && g.pkg.status === "changed").length;
    const libIssues = state.games.filter(g => g.libraryFinding).length + state.unrecognisedFiles.length;
    const chdConvertible = state.games.filter(g => g.chd && g.chd.status === "uncompressed").length;
    const chdEstGib = (state.games.filter(g => g.chd && g.chd.status === "uncompressed").reduce((s, g) => s + ((g.chd.rawMb || 600) * 0.38), 0) / 1024).toFixed(2);
    const activeCheatsCount = state.games.reduce((n, g) => n + g.cheats.filter(c => c.on).length, 0);
    const tvShaderShort = shaderShortName(getActiveShaderId(state, (state.shaderUi && state.shaderUi.scope) || "snes"));
    const packOn = !!(state.shaderUi && state.shaderUi.packInstalled);

    const tools = [
      { key: "cores", title: "Emulator Cores & BIOS", summary: "Install, verify SHA-256 sandboxes, switch default cores & BIOS hashes.", badge: coreBadge, cls: (unapprovedCount || missingBiosCount) ? "badge-warn" : "badge-success", icon: "◉", foot: "8 Native · 10 Libretro" },
      { key: "scraper", title: "Artwork & Metadata Scraper", summary: "ScreenScraper + OpenEmu fallback, account quota & 11 media kinds.", badge: `${scrapedComplete}/${state.games.length} Complete`, cls: missingScrape ? "badge-corona" : "badge-success", icon: "✦", foot: state.scraperAccount.user ? `@${state.scraperAccount.user}` : "Embedded Key Active" },
      { key: "packages", title: "Packages & Soft-Patches", summary: "Linked or Self-Contained packages, .zip export & IPS/BPS/UPS layers.", badge: changedPkg ? `${changedPkg} Needs Verify` : `${packagedCount} Packaged`, cls: changedPkg ? "badge-warn" : "badge-neutral", icon: "▤", foot: `${looseCount} Loose ROMs · ${patchedCount} Patched` },
      { key: "library", title: "Library Manager", summary: "Audit SHA-1 identical dumps, region variants, CHDs & unrecognised files.", badge: `${libIssues} Findings`, cls: libIssues ? "badge-warn" : "badge-success", icon: "≡", foot: `${totalGames.toLocaleString()} Indexed · ROMs Read-Only` },
      { key: "compressed", title: "Compressed Discs (CHD)", summary: "Convert PS1, Sega CD & PS2 optical discs to verified lossless CHD.", badge: `${chdConvertible} Convertible`, cls: chdConvertible ? "badge-corona" : "badge-success", icon: "◎", foot: `~${chdEstGib} GiB est. savings · MAME 0.289` },
      { key: "themes", title: "Themes & ES-DE", summary: "Preview EmuSen & ES-DE themes live, Splash pool & 69 catalog entries.", badge: state.settings["AppSettings.EmuSenTheme"], cls: "badge-rose", icon: "◈", foot: `${state.themes.length} Installed · 69 Catalog [Planned]` },
      { key: "cards", title: "Memory Cards & Saves", summary: "Assign Port 1/2 slots, format virtual cards & transfer blocks/pages.", badge: `${state.memoryCards.length} Virtual Media`, cls: "badge-neutral", icon: "▥", foot: "PS1 · PS2 · N64 · Sega CD" },
      { key: "cheats", title: "Cheat Codes", summary: "Browse 13 console codecs, trim Libretro DB & sync live to Pause Menu.", badge: `${activeCheatsCount} Active · ${state.cheatDb.master ? "On" : "Muted"}`, cls: activeCheatsCount ? "badge-success" : "badge-neutral", icon: "★", foot: `${state.cheatDb.libretroFiles.toLocaleString()} DB Files` },
      { key: "shaders", title: "Shaders", summary: "Select active shader presets per console and live shader parameters.", badge: `${tvShaderShort} · ${packOn ? `${PilotData.SHADERS.packMeta.count} .slangp` : "Built-in"}`, cls: "badge-corona", icon: "◐", foot: packOn ? "Built-in · Libretro Pack" : "Built-in Presets Only" }
    ];

    const focusedKey = (state.tools && state.tools.focusedToolKey) || tools[0].key;
    const focused = tools.find(t => t.key === focusedKey) || tools[0];

    const centerHtml = `
      <div class="set2-pane-head">
        <div>
          <h1 style="font-size:28px;font-weight:700;">Tools</h1>
          <p style="font-size:13.5px;color:var(--muted);">Every helper runs inside EmuSen. Your ROM folder stays strictly read-only (${totalGames.toLocaleString()} games indexed).</p>
        </div>
      </div>
      <div class="set2-rows">
        ${tools.map((t, idx) => `
          <button type="button" class="set2-row clickable ${t.key === focused.key ? "focused" : ""}" data-focus="tool-${t.key}" ${idx === 0 ? 'data-focus-default="true"' : ''} data-onfocus-action="focus-tool-row" data-tool="${t.key}" data-action="open-tool">
            <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
              <span style="width:32px;height:32px;border-radius:9px;background:rgba(255,255,255,0.05);border:1px solid var(--line-soft);display:flex;align-items:center;justify-content:center;font-size:16px;color:var(--corona);flex-shrink:0;">${t.icon}</span>
              <div style="min-width:0;flex:1;">
                <div style="font-size:15.5px;font-weight:600;color:var(--ink);">${esc(t.title)}</div>
                <div style="font-size:12px;color:var(--dim);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(t.summary)}</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-shrink:0;">
              <span class="badge-pill ${t.cls}" style="font-size:11px;">${esc(t.badge)}</span>
              <span style="color:var(--corona);font-weight:600;font-size:15px;">›</span>
            </div>
          </button>
        `).join("")}
      </div>
    `;

    const asideHtml = `
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span class="badge-pill ${focused.cls}">${esc(focused.badge)}</span>
          <span style="font-size:24px;color:var(--corona);">${focused.icon}</span>
        </div>
        <h3 style="font-size:21px;font-weight:700;color:var(--ink);">${esc(focused.title)}</h3>
        <p style="font-size:13px;color:var(--muted);line-height:1.5;">${esc(focused.summary)}</p>
        <div style="padding:10px 12px;border-radius:11px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:12px;color:var(--dim);">
          ${esc(focused.foot)}
        </div>
        <button type="button" class="btn-pill primary sm clickable" data-action="open-tool" data-tool="${focused.key}" style="justify-content:center;">Open ${esc(focused.title)} ›</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:7px;padding-top:10px;border-top:1px solid var(--line-soft);">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:var(--dim);">QUICK ACTIONS</div>
        <button type="button" class="btn-pill secondary sm clickable" data-action="scan-library" style="justify-content:center;">Scan Library for Changes</button>
        <button type="button" class="btn-pill secondary sm clickable" data-action="update-all-cores" style="justify-content:center;">Update Cores</button>
        <button type="button" class="btn-pill secondary sm clickable" data-action="open-tool" data-tool="scraper" style="justify-content:center;">Open Scraper</button>
      </div>
    `;

    return { centerHtml, asideHtml };
  }

  function renderToolDetail(state) {
    const tool = state.tools.activeTool;
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    const titles = {
      cores: "Emulator Cores & BIOS",
      scraper: "Artwork & Metadata Scraper",
      packages: "Packages & Soft-Patches",
      library: "Library Manager",
      compressed: "Compressed Discs (CHD)",
      themes: "Themes & ES-DE",
      cards: "Memory Cards & Saves",
      cheats: "Cheat Codes",
      shaders: "Shaders"
    };
    const breadcrumb = tool === "cheats" && state.tools.sub === "browse-cht"
      ? ["Settings & Tools", "Tools", "Cheat Codes", "Browse Libretro Cheats"]
      : ["Settings & Tools", "Tools", titles[tool] || "Tool"];
    let bodyHtml = "";
    let footerHints = [
      { key: "CONFIRM", label: "Select", primary: true },
      { key: "BACK", label: "Back to Tools" },
      { key: "LT / RT", label: "Cycle Item / Tab", pill: true }
    ];
    let footerRight = titles[tool] || "";

    // 1. EMULATOR CORES & BIOS (3-Zone Workbench)
    if (tool === "cores") {
      const cf = state.tools.coreFilter || "all";
      const filtSystems = state.systems.filter(s => {
        if (cf === "native") return s.cores.some(c => c.kind === "EmuSen Native Core");
        if (cf === "updates") return s.cores.some(c => c.hasUpdate);
        if (cf === "approval") return s.cores.some(c => c.status === "Installed" && !c.approved);
        if (cf === "bios") return s.firmware.some(f => f.required && f.status === "Missing required");
        return true;
      });
      const sys = state.systems.find(s => s.id === state.tools.coreSystemId) || filtSystems[0] || state.systems[0];
      const coreObj = sys.cores.find(c => c.id === state.tools.selectedCoreId) || sys.cores.find(c => c.name === sys.defaultCore) || sys.cores[0];
      const openPolicy = state.firmwareOpenPolicy || "Auto";

      bodyHtml = `
        <div class="workbench-3col">
          <aside class="wb-pane">
            <div class="wb-sec-label">Status Filters</div>
            <div style="display:flex;flex-direction:column;gap:4px;">
              ${[["all",`All Systems (${state.systems.length})`],["native","EmuSen Native (8)"],["updates","Updates Ready"],["approval","Awaiting Approval"],["bios","BIOS Attention"]].map(([k, l]) => `
                <button type="button" class="sidebar-filter-item clickable ${cf===k?'active':''}" data-action="set-core-filter" data-filter="${k}"><span>${l}</span></button>
              `).join("")}
            </div>
            <div class="wb-sec-label" style="margin-top:6px;">Consoles (${filtSystems.length})</div>
            <div class="wb-scroll">
              ${filtSystems.map((s, idx) => {
                const missBios = s.firmware.some(f => f.required && f.status === "Missing required");
                const unapp = s.cores.some(c => c.status === "Installed" && !c.approved);
                const upd = s.cores.some(c => c.hasUpdate);
                return `
                  <button type="button" class="sidebar-filter-item clickable ${s.id===sys.id?'active':''}" data-focus="tc-sys-${s.id}" ${idx===0?'data-focus-default="true"':''} data-action="set-core-sys" data-system="${s.id}">
                    <span style="display:flex;align-items:center;gap:8px;min-width:0;">${PilotArt.planetSphere(s.planet, 15)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(s.short)} · ${PilotArt.coreWithSymbol(s.defaultCore, 12)}</span></span>
                    ${(missBios || unapp || upd) ? `<span style="width:7px;height:7px;border-radius:50%;background:${unapp||missBios?'#F0B45A':'#60A5FA'};flex-shrink:0;"></span>` : ""}
                  </button>
                `;
              }).join("")}
            </div>
          </aside>

          <section class="wb-pane">
            <div class="set2-pane-head">
              <div style="display:flex;align-items:center;gap:12px;">
                ${PilotArt.planetSphere(sys.planet, 34)}
                <div>
                  <h2 style="font-size:21px;font-weight:700;">${esc(sys.name)} Cores</h2>
                  <p style="font-size:12.5px;color:var(--muted);">Active Default: <strong>${PilotArt.coreWithSymbol(sys.defaultCore, 13)}</strong> · Hosted Libretro cores require explicit SHA-256 trust approval.</p>
                </div>
              </div>
            </div>
            <div class="wb-scroll">
              ${sys.cores.map((c, idx) => {
                const isDef = sys.defaultCore === c.name;
                const isSel = coreObj && coreObj.id === c.id;
                const isNative = c.kind.includes("Native");
                return `
                  <div class="set2-row clickable ${isSel ? 'focused' : ''}" data-focus="tc-core-${c.id}" data-action="select-core" data-core="${c.id}" style="flex-direction:column;align-items:stretch;gap:8px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                      <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                        ${isNative ? PilotArt.planetSphere(sys.planet, 24) : PilotArt.libretroMark(24)}
                        <div style="min-width:0;">
                          <div style="font-size:16px;font-weight:700;color:var(--ink);display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                            <span>${PilotArt.coreWithSymbol(c.name, 14)}</span>
                            <span class="badge-pill badge-neutral" style="font-size:10px;padding:1px 7px;">${esc(c.version)}</span>
                            ${isDef ? `<span class="badge-pill badge-success" style="font-size:10px;padding:1px 7px;">Default</span>` : ""}
                            ${c.status === "Installed" && !c.approved ? `<span class="badge-pill badge-warn" style="font-size:10px;padding:1px 7px;">Needs SHA-256 Approval</span>` : ""}
                            ${c.hasUpdate ? `<span class="badge-pill badge-corona" style="font-size:10px;padding:1px 7px;">Update Ready</span>` : ""}
                          </div>
                          <div style="font-size:12px;color:var(--muted);margin-top:2px;">${esc(c.kind)} · ${esc(c.renderer)}</div>
                        </div>
                      </div>
                      <div style="display:flex;gap:6px;flex-shrink:0;">
                        ${c.status === "Installed" && !c.approved ? `<button type="button" class="btn-pill primary sm clickable" data-action="approve-core-prompt" data-system="${sys.id}" data-core="${c.id}" style="height:32px;font-size:12px;padding:0 12px;">Approve Core…</button>` : ""}
                        ${c.status === "Installed" && !isDef ? `<button type="button" class="btn-pill secondary sm clickable" data-action="make-default-core" data-system="${sys.id}" data-core="${esc(c.name)}" style="height:32px;font-size:12px;padding:0 12px;">Make Default</button>` : ""}
                        ${c.status === "Available" ? `<button type="button" class="btn-pill primary sm clickable" data-action="install-core" data-system="${sys.id}" data-core="${c.id}" style="height:32px;font-size:12px;padding:0 12px;">Install</button>` : ""}
                        ${c.hasUpdate ? `<button type="button" class="btn-pill primary sm clickable" data-action="update-core" data-system="${sys.id}" data-core="${c.id}" style="height:32px;font-size:12px;padding:0 12px;">Update</button>` : ""}
                      </div>
                    </div>
                    <div style="font-size:12px;color:var(--dim);">${esc(c.desc)}</div>
                  </div>
                `;
              }).join("")}
            </div>
          </section>

          <aside class="wb-pane">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div class="wb-sec-label" style="margin:0;">Core Details & Options</div>
              <span class="badge-pill ${coreObj.approved ? 'badge-success' : 'badge-warn'}" style="font-size:10.5px;">${coreObj.approved ? "Approved · Verified" : coreObj.status === "Reserved" ? "Reserved Slot" : "Awaiting Approval"}</span>
            </div>
            <div class="wb-scroll">
              <div style="padding:10px 12px;border-radius:12px;background:var(--surface-raised);border:1px solid var(--line-soft);display:flex;flex-direction:column;gap:5px;font-size:12px;">
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Licence / Authors</span><span>${esc(coreObj.license)} · ${esc(coreObj.authors)}</span></div>
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Build / Index CRC32</span><span class="mono">${esc(coreObj.buildDate)} · ${esc(coreObj.indexCrc32)}</span></div>
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">SHA-256 Digest</span><span class="mono">${esc(coreObj.sha256)}</span></div>
                ${coreObj.sandboxPerms ? `<div style="color:var(--muted);margin-top:2px;">${esc(coreObj.sandboxPerms)}</div>` : ""}
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn-pill secondary sm clickable" data-action="verify-core" data-system="${sys.id}" data-core="${coreObj.id}" style="height:32px;font-size:12px;padding:0 11px;">Verify Hash</button>
                ${coreObj.hasRollback ? `<button type="button" class="btn-pill secondary sm clickable" data-action="rollback-core" data-system="${sys.id}" data-core="${coreObj.id}" style="height:32px;font-size:12px;padding:0 11px;">Roll Back…</button>` : ""}
                <button type="button" class="btn-pill secondary sm clickable" data-action="notice-open-folder" data-path="${esc(coreObj.binaryPath)}" style="height:32px;font-size:12px;padding:0 11px;">Open Folder</button>
                ${coreObj.status === "Installed" && !coreObj.kind.includes("Native") ? `<button type="button" class="btn-pill danger sm clickable" data-action="remove-core-prompt" data-system="${sys.id}" data-core="${coreObj.id}" style="height:32px;font-size:12px;padding:0 11px;">Remove…</button>` : ""}
              </div>

              <div class="wb-sec-label" style="margin-top:6px;">Core Options (${esc(coreObj.name)})</div>
              ${coreObj.options.length === 0 ? `<div style="font-size:12px;color:var(--dim);padding:6px 0;">Zero custom overrides needed; uses hardware-exact defaults.</div>` :
                coreObj.options.map(opt => {
                  const val = state.coreOptions[opt.key] ?? opt.default;
                  return opt.kind === "switch" ? `
                    <button type="button" class="set2-row clickable" data-action="toggle-core-opt" data-opt="${opt.key}" style="padding:8px 11px;">
                      <div style="font-size:13px;font-weight:600;">${esc(opt.label)}</div>
                      <div class="set2-toggle ${val === 'true' ? 'on' : 'off'}"><div class="set2-toggle-knob"></div></div>
                    </button>
                  ` : `
                    <button type="button" class="set2-row clickable" data-action="step-core-opt" data-opt="${opt.key}" data-choices="${esc(opt.choices.join('|'))}" style="padding:8px 11px;">
                      <div style="font-size:13px;font-weight:600;">${esc(opt.label)}</div>
                      <span class="badge-pill badge-corona" style="font-size:11px;">${esc(val)} ◀▶</span>
                    </button>
                  `;
                }).join("")}

              <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;">
                <div class="wb-sec-label" style="margin:0;">Firmware / BIOS</div>
                <button type="button" class="subtab-pill clickable" data-action="cycle-open-replacement" style="padding:3px 9px;font-size:11px;">Open Replacement: ${esc(openPolicy)}</button>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn-pill secondary sm clickable" data-action="pick-firmware-dir" style="height:30px;font-size:11.5px;padding:0 10px;">Firmware Folder…</button>
                <button type="button" class="btn-pill secondary sm clickable" data-action="recheck-firmware" style="height:30px;font-size:11.5px;padding:0 10px;">Check Again</button>
                <button type="button" class="btn-pill secondary sm clickable" data-action="notice-open-folder" data-path="${esc(state.settings['AppSettings.FirmwareDirectory'] || sys.firmwareDir)}" style="height:30px;font-size:11.5px;padding:0 10px;">Open Folder</button>
              </div>
              ${sys.firmware.length === 0 ? `<div style="font-size:12px;color:var(--dim);">No BIOS files required for ${esc(sys.short)}.</div>` :
                sys.firmware.map(fw => `
                  <div class="set2-row" style="padding:8px 11px;">
                    <div style="min-width:0;">
                      <div class="mono" style="font-size:12.5px;font-weight:700;">${esc(fw.file)} <span style="color:var(--dim);font-weight:400;">(${esc(fw.sizeLabel)})</span></div>
                      <div style="font-size:11px;color:var(--muted);margin-top:2px;">${esc(fw.note)}</div>
                    </div>
                    <span class="badge-pill ${fw.status === 'Present' || fw.status === 'Open replacement' ? 'badge-success' : fw.status === 'Missing required' ? 'badge-danger' : 'badge-neutral'}" style="font-size:10px;padding:2px 7px;flex-shrink:0;">${esc(fw.status)}</span>
                  </div>
                `).join("")}
            </div>
          </aside>
        </div>
      `;
    }

    // 2. ARTWORK & METADATA SCRAPER SUITE (Inline Multi-Worker Live Monitor + 3-Zone Workbench)
    else if (tool === "scraper") {
      const scCon = state.tools.scrapeConsole || "all";
      const scFilt = state.tools.scrapeFilter || "all";
      const scQ = (state.tools.scrapeSearch || "").toLowerCase();
      const filtGames = state.games.filter(g => {
        if (scCon !== "all" && g.systemId !== scCon) return false;
        const miss = g.scrapeMissing || [];
        if (scFilt === "missing" && miss.length === 0) return false;
        if (scFilt === "never" && (g.realMedia || miss.length < 2)) return false;
        if (scFilt === "incomplete" && (miss.length === 0 || miss.length >= 9)) return false;
        if (scFilt === "novideo" && !miss.includes("Video Clip")) return false;
        if (scFilt === "excluded" && !g.nomultiscrape) return false;
        if (scQ && !g.title.toLowerCase().includes(scQ)) return false;
        return true;
      });
      const selGame = filtGames.find(g => g.id === state.tools.scrapeGameId) || filtGames[0] || state.games[0];
      const selSet = new Set(state.tools.scrapeSelectedIds || []);
      const missingCountAll = filtGames.filter(g => !g.nomultiscrape && g.scrapeMissing && g.scrapeMissing.length > 0).length;
      const allNonExcl = state.games.filter(g => !g.nomultiscrape).length;
      const quotaPct = Math.round((state.scraperQuota.used / state.scraperQuota.max) * 100);
      const threads = Math.max(1, Math.min(6, state.scraperQuota.threads || 4));
      const job = state.tools.scrapeJob || { active: false, paused: false, completed: false, total: 0, done: 0, failed: 0, queue: [], workers: [], itemStatus: {}, log: [], quotaDelta: 0, rpm: 0 };
      const showMonitor = job.active || job.paused || job.completed;
      const remaining = Math.max(0, job.total - job.done - job.failed);
      const avgWorkerFrac = job.workers.reduce((acc, w) => acc + ((w.pct || 0) / 100), 0);
      const overallPct = job.total > 0 ? Math.min(100, Math.round(((job.done + avgWorkerFrac * 0.7) / job.total) * 100)) : 0;
      const rightTab = state.tools.scrapeRightTab || "media";
      const activeWorkerForSel = job.workers.find(w => w.gameId === selGame.id) || null;
      const activeBySys = {};
      job.workers.forEach(w => { activeBySys[w.systemId] = (activeBySys[w.systemId] || 0) + 1; });

      bodyHtml = `
        <div class="wb-shell">
          <div class="wb-top-bar">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" class="subtab-pill clickable ${state.settings.Scraping ? 'active' : ''}" data-action="toggle-setting" data-key="Scraping">ScreenScraper: <strong>${state.settings.Scraping ? "Enabled" : "Disabled"}</strong></button>
              <button type="button" class="subtab-pill clickable" data-action="cycle-scrape-provider">Provider: <strong>${esc(state.tools.scrapeProvider)}</strong></button>
              <button type="button" class="subtab-pill clickable ${state.settings.OpenEmuFallback ? 'active' : ''}" data-action="toggle-setting" data-key="OpenEmuFallback">OpenEmu Fallback: <strong>${state.settings.OpenEmuFallback ? "On" : "Off"}</strong></button>
              <button type="button" class="subtab-pill clickable" data-action="step-scrape-threads" title="Adjust concurrent scrape workers">Threads: <strong>${threads}T</strong></button>
              <button type="button" class="subtab-pill clickable" data-action="open-screenscraper-signin">
                <span>${state.scraperAccount.user ? `@${esc(state.scraperAccount.user)}` : "Embedded Key (Sign In…)"}</span>
                <span class="mono" style="margin-left:6px;color:var(--corona);">${state.scraperQuota.used.toLocaleString()}/${state.scraperQuota.max.toLocaleString()} (${quotaPct}%)</span>
              </button>
              ${state.scraperAccount.user ? `<button type="button" class="subtab-pill clickable" data-action="signout-screenscraper" style="padding:4px 9px;font-size:11px;">Sign Out</button>` : ""}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${selSet.size > 0 ? `<button type="button" class="btn-pill secondary sm clickable" data-action="start-scraper" data-mode="selected">Scrape Selected (${selSet.size})</button>` : ""}
              <button type="button" class="btn-pill secondary sm clickable" data-action="start-scraper" data-mode="all">Scrape All (${allNonExcl})</button>
              <button type="button" class="btn-pill primary sm clickable" data-focus="scr-run" data-action="start-scraper" data-mode="filtered">Scrape Filtered Missing (${missingCountAll})</button>
            </div>
          </div>

          ${showMonitor ? `
            <div class="scrape-monitor-card">
              <div class="scrape-metrics-row">
                <div class="scrape-metrics-stats">
                  <span style="display:inline-flex;align-items:center;gap:7px;font-weight:700;color:var(--ink);">
                    ${job.active && !job.paused ? `<span class="scrape-pulse-dot"></span>` : ""}
                    <span>${job.completed ? "Batch Complete" : job.paused ? "Scrape Paused" : "Scraping"} ${job.done} / ${job.total} (${overallPct}%)</span>
                  </span>
                  <span class="badge-pill badge-success" style="font-size:10.5px;">${job.done} Done</span>
                  <span class="badge-pill badge-neutral" style="font-size:10.5px;">${remaining} Left</span>
                  <span class="badge-pill badge-corona" style="font-size:10.5px;">${job.workers.length} / ${threads} Active</span>
                  <span class="badge-pill ${job.failed > 0 ? 'badge-warn' : 'badge-neutral'} mono" style="font-size:10.5px;">${job.failed} Failed · +${job.quotaDelta} req · ${job.rpm || 0}% RPM Cap</span>
                </div>
                <div style="display:flex;gap:6px;align-items:center;">
                  ${job.active ? `<button type="button" class="btn-pill secondary sm clickable" data-action="toggle-scrape-pause" style="height:28px;font-size:11.5px;padding:0 11px;">${job.paused ? "Resume" : "Pause"}</button>` : ""}
                  <button type="button" class="btn-pill ${job.completed ? 'secondary' : 'danger'} sm clickable" data-action="cancel-scraper" style="height:28px;font-size:11.5px;padding:0 11px;">${job.completed ? "Clear" : "Cancel"}</button>
                </div>
              </div>
              <div class="scrape-progress-track"><div class="scrape-progress-fill" style="width:${overallPct}%;"></div></div>
              ${job.workers.length > 0 ? `
                <div class="scrape-workers-grid">
                  ${job.workers.map(w => {
                    const wg = state.games.find(x => x.id === w.gameId) || selGame;
                    const isFocus = selGame.id === w.gameId;
                    return `
                      <button type="button" class="scrape-worker-card clickable" data-action="focus-scrape-worker" data-game="${esc(w.gameId)}" style="${isFocus ? 'border-color:var(--corona);box-shadow:0 0 12px var(--glow-ring);' : ''}">
                        <span class="badge-pill badge-corona mono" style="font-size:10px;padding:2px 6px;flex-shrink:0;">T${w.slot}</span>
                        <div style="width:24px;height:32px;border-radius:4px;overflow:hidden;flex-shrink:0;">${PilotArt.renderCover2D(wg, 24, 32, { compact: true })}</div>
                        <div style="min-width:0;flex:1;">
                          <div style="display:flex;align-items:center;gap:5px;">
                            ${PilotArt.planetSphere(w.planet, 11)}
                            <span style="font-size:12px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(w.title)}</span>
                          </div>
                          <div style="font-size:10.5px;color:var(--muted);display:flex;justify-content:space-between;gap:6px;margin-top:1px;">
                            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(w.stage)} (${w.mediaIdx}/${w.mediaTotal})</span>
                            <span class="mono" style="color:var(--corona);font-weight:700;">${w.pct}%</span>
                          </div>
                        </div>
                        <div class="scrape-worker-bar" style="width:${w.pct}%;"></div>
                      </button>
                    `;
                  }).join("")}
                </div>
              ` : ""}
            </div>
          ` : ""}

          <div class="workbench-3col">
            <aside class="wb-pane">
              <div class="wb-sec-label">Systems (${state.systems.length})</div>
              <div class="wb-scroll">
                <button type="button" class="sidebar-filter-item clickable ${scCon==='all'?'active':''}" data-action="set-scrape-console" data-system="all">
                  <span>All Systems</span><span class="mono">${state.games.length}</span>
                </button>
                ${state.systems.map(s => {
                  const cnt = state.games.filter(g => g.systemId === s.id).length;
                  const miss = state.games.filter(g => g.systemId === s.id && g.scrapeMissing && g.scrapeMissing.length > 0).length;
                  const actSys = activeBySys[s.id] || 0;
                  return `
                    <button type="button" class="sidebar-filter-item clickable ${scCon===s.id?'active':''}" data-action="set-scrape-console" data-system="${s.id}">
                      <span style="display:flex;align-items:center;gap:7px;">${PilotArt.planetSphere(s.planet, 14)}<span>${esc(s.short)}</span></span>
                      <span style="display:flex;align-items:center;gap:5px;">
                        ${actSys > 0 ? `<span class="badge-pill badge-corona" style="font-size:9.5px;padding:1px 6px;"><span class="scrape-pulse-dot" style="width:5px;height:5px;margin-right:4px;"></span>${actSys} active</span>` : ""}
                        <span class="mono" style="font-size:11.5px;">${miss ? `${miss} miss` : cnt}</span>
                      </span>
                    </button>
                  `;
                }).join("")}
              </div>
            </aside>

            <section class="wb-pane">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                ${[["all","All"],["missing","Missing Art"],["never","Never Scraped"],["incomplete","Incomplete"],["novideo","Video Missing"],["excluded","Excluded"]].map(([k, l]) => `
                  <button type="button" class="subtab-pill clickable ${scFilt===k?'active':''}" data-action="set-scrape-filter" data-filter="${k}" style="padding:5px 11px;font-size:12px;">${l}</button>
                `).join("")}
                <input id="tool-scrape-search" class="wb-input" value="${esc(state.tools.scrapeSearch || "")}" placeholder="Search games..." style="width:190px;padding:6px 10px;font-size:12.5px;margin-left:auto;">
              </div>

              <div class="wb-scroll">
                ${filtGames.map(g => {
                  const checked = selSet.has(g.id);
                  const miss = g.scrapeMissing || [];
                  const cachedCnt = 11 - miss.length;
                  const st = job.itemStatus && job.itemStatus[g.id];
                  const isScraping = st && st.state === "scraping";
                  const qPos = st && st.state === "queued" ? job.queue.indexOf(g.id) + 1 : 0;
                  return `
                    <div class="set2-row clickable ${selGame.id === g.id ? 'focused' : ''} ${isScraping ? 'scrape-row-active' : ''}" data-action="select-scrape-game" data-game="${g.id}" style="padding:8px 11px;">
                      <button type="button" class="check-box ${checked ? 'checked' : ''}" data-action="toggle-scrape-select" data-game="${g.id}">${checked ? "✓" : ""}</button>
                      <div style="width:30px;height:40px;border-radius:5px;overflow:hidden;flex-shrink:0;">${PilotArt.renderCover2D(g, 30, 40, { compact: true })}</div>
                      <div style="min-width:0;flex:1;">
                        <div style="font-size:14px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(g.title)}</div>
                        <div style="font-size:11.5px;color:var(--dim);">${esc(g.consoleShort)} · ${g.year} · ${g.nomultiscrape ? "Excluded" : `${cachedCnt}/11 Media`}</div>
                      </div>
                      <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                        ${isScraping ? `<span class="badge-pill badge-corona mono" style="font-size:10px;padding:2px 8px;">● T${st.slot} · ${esc(st.stage)} · ${st.pct}%</span>`
                          : st && st.state === "queued" ? `<span class="badge-pill badge-neutral" style="font-size:10px;padding:2px 8px;">Queued · Pos ${qPos}</span>`
                          : st && st.state === "done" ? `<span class="badge-pill badge-success" style="font-size:10px;padding:2px 8px;">✓ Scraped (+${st.addedCount})</span>`
                          : st && st.state === "failed" ? `<button type="button" class="btn-pill danger sm clickable" data-action="retry-scrape-item" data-game="${g.id}" style="height:26px;font-size:10.5px;padding:0 9px;">⚠ Retry</button>`
                          : ""}
                        <span class="badge-pill ${g.nomultiscrape ? 'badge-neutral' : miss.length === 0 ? 'badge-success' : 'badge-warn'}" style="font-size:10.5px;padding:2px 8px;">${g.nomultiscrape ? "Excluded" : miss.length === 0 ? "11/11" : `${cachedCnt}/11`}</span>
                        <button type="button" class="btn-pill secondary sm clickable" data-action="open-game-match" data-game="${g.id}" style="height:28px;font-size:11.5px;padding:0 10px;">Match</button>
                      </div>
                      ${isScraping ? `<div class="scrape-row-progress" style="width:${st.pct}%;"></div>` : ""}
                    </div>
                  `;
                }).join("")}
              </div>

              ${selSet.size > 0 ? `
                <div class="wb-batch-bar">
                  <span style="font-size:13px;font-weight:700;">${selSet.size} Selected</span>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="btn-pill primary sm clickable" data-action="start-scraper" data-mode="selected" style="height:30px;font-size:12px;padding:0 12px;">Scrape Selected</button>
                    <button type="button" class="btn-pill secondary sm clickable" data-action="scrape-batch-exclude" style="height:30px;font-size:12px;padding:0 12px;">Toggle Exclude</button>
                    <button type="button" class="btn-pill secondary sm clickable" data-action="scrape-clear-select" style="height:30px;font-size:12px;padding:0 12px;">Clear</button>
                  </div>
                </div>
              ` : `
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--dim);">
                  <span>${filtGames.length} shown of ${state.games.length} catalog entries</span>
                  <button type="button" class="subtab-pill clickable" data-action="scrape-select-all" style="padding:3px 10px;font-size:11.5px;">Select All Shown</button>
                </div>
              `}
            </section>

            <aside class="wb-pane">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <div class="wb-sec-label" style="margin:0;">3-Tile Preview (${esc(selGame.consoleShort)})</div>
                <span class="mono" style="font-size:11px;color:var(--dim);">CRC 0x${esc(selGame.crc32)}</span>
              </div>
              <div style="display:grid;grid-template-columns:86px 1fr 1fr;gap:8px;height:102px;flex-shrink:0;">
                <div style="border-radius:8px;overflow:hidden;border:1px solid var(--line);">${PilotArt.renderCover2D(selGame, 86, 102, { compact: true })}</div>
                <div style="border-radius:8px;overflow:hidden;border:1px solid var(--line);">${PilotArt.renderScreenshot(selGame, 150, 102, 0, true)}</div>
                <div style="border-radius:8px;overflow:hidden;border:1px solid var(--line);position:relative;">${PilotArt.renderVideoStage(selGame, 150, 102, "scr-aside-vid", true, true)}</div>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <div class="segmented-toggle" style="flex:1;">
                  <button type="button" class="seg-opt clickable ${rightTab==='media'?'active':''}" data-action="set-scrape-right-tab" data-tab="media" style="flex:1;padding:4px 8px;font-size:11px;">Media & Rules</button>
                  <button type="button" class="seg-opt clickable ${rightTab==='account'?'active':''}" data-action="set-scrape-right-tab" data-tab="account" style="flex:1;padding:4px 8px;font-size:11px;">Account & Quota</button>
                  <button type="button" class="seg-opt clickable ${rightTab==='log'?'active':''}" data-action="set-scrape-right-tab" data-tab="log" style="flex:1;padding:4px 8px;font-size:11px;">Live Log (${job.log.length})</button>
                </div>
              </div>
              ${rightTab === "log" ? `
                <div class="wb-scroll" style="gap:5px;">
                  ${job.log.length === 0 ? `<div style="font-size:12px;color:var(--dim);padding:16px;text-align:center;">Start a batch scrape to watch real-time worker telemetry.</div>` :
                    job.log.map(entry => `
                      <div class="mono" style="font-size:11px;padding:6px 9px;border-radius:8px;background:var(--surface-raised);color:${entry.text.includes('✓') ? '#7EE3C2' : 'var(--muted)'};display:flex;gap:7px;">
                        <span style="color:var(--dim);flex-shrink:0;">${esc(entry.ts)}</span>
                        <span>${esc(entry.text)}</span>
                      </div>
                    `).join("")}
                </div>
              ` : rightTab === "account" ? `
                <div class="wb-scroll" style="gap:8px;">
                  <div style="display:flex;align-items:center;gap:12px;">
                    ${PilotArt.renderMeter(quotaPct, `${quotaPct}%`, `${state.scraperQuota.used.toLocaleString()}/${state.scraperQuota.max.toLocaleString()} Req`, 122)}
                    <div style="flex:1;display:flex;flex-direction:column;gap:4px;font-size:12px;">
                      <div><strong>${state.scraperAccount.user ? `@${esc(state.scraperAccount.user)}` : "Embedded Key"}</strong> <span class="badge-pill badge-neutral" style="font-size:9.5px;">${esc(state.scraperQuota.tier)}</span></div>
                      <div style="color:var(--dim);">Bandwidth Today: <span class="mono">428 / 2,048 MB</span></div>
                      <div style="color:var(--dim);">Reset: <span class="mono">Paris Midnight (02h 18m)</span></div>
                      <div style="display:flex;gap:6px;margin-top:3px;">
                        <button type="button" class="btn-pill primary sm clickable" data-action="open-screenscraper-signin" style="height:28px;font-size:11px;padding:0 10px;">${state.scraperAccount.user ? "Switch Account" : "Sign In…"}</button>
                        ${state.scraperAccount.user ? `<button type="button" class="btn-pill secondary sm clickable" data-action="signout-screenscraper" style="height:28px;font-size:11px;padding:0 10px;">Sign Out</button>` : ""}
                      </div>
                    </div>
                  </div>
                  <button type="button" class="set2-row clickable" data-action="toggle-setting" data-key="Scraping" style="padding:7px 10px;">
                    <div><div style="font-size:12.5px;font-weight:600;">Use ScreenScraper</div><div style="font-size:11px;color:var(--dim);">Verify hashes, box art & videos</div></div>
                    <div class="set2-toggle ${state.settings.Scraping?'on':'off'}" style="transform:scale(0.84);"><div class="set2-toggle-knob"></div></div>
                  </button>
                  <button type="button" class="set2-row clickable" data-action="toggle-setting" data-key="OpenEmuFallback" style="padding:7px 10px;">
                    <div><div style="font-size:12.5px;font-weight:600;">OpenEmu / Libretro Fallback</div><div style="font-size:11px;color:var(--dim);">Fallback box art when ScreenScraper is down</div></div>
                    <div class="set2-toggle ${state.settings.OpenEmuFallback?'on':'off'}" style="transform:scale(0.84);"><div class="set2-toggle-knob"></div></div>
                  </button>
                  <button type="button" class="set2-row clickable" data-action="step-scrape-threads" style="padding:7px 10px;">
                    <div><div style="font-size:12.5px;font-weight:600;">Concurrent Workers</div><div style="font-size:11px;color:var(--dim);">Up to tier limit (90% RPM cap)</div></div>
                    <span class="badge-pill badge-corona mono">${threads} Threads ◀▶</span>
                  </button>
                </div>
              ` : `
                <div class="wb-sec-label" style="margin-top:0;">All 11 Media Kinds (${PilotData.MEDIA_KINDS.filter(m => state.settings[m.scrapeKey]).length}/11 Enabled)</div>
                <div class="chip-grid" style="overflow-y:auto;">
                  ${PilotData.MEDIA_KINDS.map(m => {
                    const on = !!state.settings[m.scrapeKey];
                    const isFetching = activeWorkerForSel && activeWorkerForSel.mediaKind === m.label;
                    return `<button type="button" class="media-chip-btn clickable ${on?'on':''} ${isFetching?'fetching':''}" data-action="toggle-setting" data-key="${m.scrapeKey}" style="padding:5px 8px;font-size:11.5px;"><span>${esc(m.label)}</span><span>${isFetching ? "↓" : on ? "✓" : "–"}</span></button>`;
                  }).join("")}
                </div>
                <div class="wb-sec-label">Active Rules</div>
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  <button type="button" class="subtab-pill clickable" data-action="step-setting" data-key="ScrapeRegion" data-dir="1" style="padding:4px 8px;font-size:11px;">Region: ${esc(state.settings.ScrapeRegion)}</button>
                  <button type="button" class="subtab-pill clickable" data-action="toggle-setting" data-key="ScrapeRegionFallback" style="padding:4px 8px;font-size:11px;">Fallback: ${state.settings.ScrapeRegionFallback ? "On" : "Off"}</button>
                  <button type="button" class="subtab-pill clickable" data-action="step-setting" data-key="ScrapeLanguage" data-dir="1" style="padding:4px 8px;font-size:11px;">Lang: ${esc(state.settings.ScrapeLanguage)}</button>
                  <button type="button" class="subtab-pill clickable" data-action="toggle-setting" data-key="ScrapeGameNames" style="padding:4px 8px;font-size:11px;">Titles: ${state.settings.ScrapeGameNames ? "On" : "Off"}</button>
                  <button type="button" class="subtab-pill clickable" data-action="toggle-setting" data-key="ScrapeRefresh" style="padding:4px 8px;font-size:11px;">Overwrite: ${state.settings.ScrapeRefresh ? "On" : "Off"}</button>
                </div>
              `}
            </aside>
          </div>
        </div>
      `;
    }

    // 3. PACKAGES LIBRARY & SOFT-PATCHES SUITE (Truthful Linked/Self-Contained/IPS/BPS/UPS vs Planned)
    else if (tool === "packages") {
      const pCon = state.tools.pkgConsole || "all";
      const pf = state.tools.pkgFilter || "all";
      const filtPkgs = state.games.filter(g => {
        if (pCon !== "all" && g.systemId !== pCon) return false;
        const p = g.pkg;
        if (pf === "loose") return p.mode === "loose";
        if (pf === "packaged") return p.mode !== "loose";
        if (pf === "patched") return p.layers && p.layers.length > 0;
        if (pf === "linked") return p.mode === "linked";
        if (pf === "self") return p.mode === "self-contained";
        if (pf === "zip") return !!p.zipped;
        if (pf === "verify") return p.status === "changed" || p.status === "missing";
        return true;
      });
      const sel = filtPkgs.find(g => g.id === state.tools.pkgGameId) || filtPkgs[0] || state.games[0];
      const selSys = state.systems.find(s => s.id === sel.systemId) || state.systems[0];
      const isDiscSys = ["psx","ps2","saturn","dreamcast","mcd"].includes(sel.systemId);
      const selIds = new Set(state.tools.pkgSelectedIds || []);
      const layers = (sel.pkg && sel.pkg.layers) || [];

      const cntPackaged = state.games.filter(g => g.pkg.mode !== "loose").length;
      const cntLinked = state.games.filter(g => g.pkg.mode === "linked").length;
      const cntSelf = state.games.filter(g => g.pkg.mode === "self-contained").length;
      const cntPatched = state.games.filter(g => g.pkg.layers.length > 0).length;
      const cntLoose = state.games.length - cntPackaged;

      bodyHtml = `
        <div class="wb-shell">
          <div class="wb-top-bar">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="badge-pill badge-success">${cntPackaged} Packaged</span>
              <span class="badge-pill badge-neutral">${cntLinked} Linked · ${cntSelf} Self-Contained</span>
              <span class="badge-pill badge-rose">${cntPatched} Soft-Patched</span>
              <span class="badge-pill badge-warn">${cntLoose} Loose ROMs</span>
            </div>
            <button type="button" class="btn-pill secondary sm clickable" data-action="notice-open-folder" data-path="~/.local/share/emusen/Packages">Open Packages Folder</button>
          </div>

          <div class="workbench-3col pkg-wb">
            <aside class="wb-pane">
              <div class="wb-sec-label">Storage & Integrity</div>
              <div style="display:flex;flex-direction:column;gap:3px;">
                ${[["all","All Entries"],["loose","Loose ROMs (Unpackaged)"],["packaged","Folder Package (package.json)"],["patched","Has Soft-Patches"],["linked","Linked Mode"],["self","Self-Contained"],["zip",".zip Archive"],["verify","Needs Verify (Changed/Missing)"]].map(([k,l]) => `
                  <button type="button" class="sidebar-filter-item clickable ${pf===k?'active':''}" data-action="set-pkg-filter" data-filter="${k}" style="padding:5px 10px;font-size:12px;"><span>${l}</span></button>
                `).join("")}
              </div>
              <div class="wb-sec-label" style="margin-top:4px;">Consoles (${state.systems.length})</div>
              <div class="wb-scroll">
                <button type="button" class="sidebar-filter-item clickable ${pCon==='all'?'active':''}" data-action="set-pkg-console" data-system="all" style="padding:5px 10px;font-size:12px;"><span>All Consoles</span><span>${state.games.length}</span></button>
                ${state.systems.map(s => `
                  <button type="button" class="sidebar-filter-item clickable ${pCon===s.id?'active':''}" data-action="set-pkg-console" data-system="${s.id}" style="padding:5px 10px;font-size:12px;">
                    <span style="display:flex;align-items:center;gap:7px;">${PilotArt.planetSphere(s.planet, 13)}<span>${esc(s.short)}</span></span>
                    <span>${state.games.filter(g => g.systemId === s.id).length}</span>
                  </button>
                `).join("")}
              </div>
            </aside>

            <section class="wb-pane">
              <div class="wb-scroll">
                ${filtPkgs.map(g => {
                  const chk = selIds.has(g.id);
                  const p = g.pkg;
                  return `
                    <div class="set2-row clickable ${sel.id===g.id?'focused':''}" data-action="select-pkg-game" data-game="${g.id}" style="padding:8px 11px;">
                      <button type="button" class="check-box ${chk?'checked':''}" data-action="toggle-pkg-select" data-game="${g.id}">${chk?"✓":""}</button>
                      <div style="min-width:0;flex:1;">
                        <div style="font-size:14.5px;font-weight:600;color:var(--ink);">${esc(g.title)} <span style="font-size:11.5px;color:var(--dim);">(${esc(g.consoleShort)})</span></div>
                        <div class="mono" style="font-size:11px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(p.path)}</div>
                      </div>
                      <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                        ${p.layers.length ? `<span class="badge-pill badge-rose" style="font-size:10px;padding:2px 7px;">${p.layers.length}L (${esc(p.layers[0].format)})</span>` : ""}
                        <span class="badge-pill ${p.status==='changed'?'badge-danger':p.mode==='loose'?'badge-warn':'badge-success'}" style="font-size:10px;padding:2px 7px;">${esc(p.status==='changed'?'Changed':p.mode)}</span>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
              <div class="wb-batch-bar">
                <span style="font-size:12px;font-weight:700;">${selIds.size || 1} Target</span>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn-pill primary sm clickable" data-action="pkg-batch-action" data-op="linked" style="height:28px;font-size:11px;padding:0 10px;">Make Linked</button>
                  <button type="button" class="btn-pill secondary sm clickable" data-action="pkg-batch-action" data-op="self" style="height:28px;font-size:11px;padding:0 10px;">Make Self-Contained</button>
                  <button type="button" class="btn-pill secondary sm clickable" data-action="pkg-batch-action" data-op="verify" style="height:28px;font-size:11px;padding:0 10px;">Verify</button>
                  <button type="button" class="btn-pill secondary sm clickable" data-action="pkg-batch-action" data-op="zip" style="height:28px;font-size:11px;padding:0 10px;">Export .zip</button>
                  <span class="badge-pill badge-neutral" style="font-size:10px;padding:3px 8px;">Unpack / .emu [Planned]</span>
                </div>
              </div>
            </section>

            <aside class="wb-pane">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <h3 style="font-size:17px;font-weight:700;">${esc(sel.title)}</h3>
                <span class="badge-pill ${sel.pkg.mode==='loose'?'badge-warn':'badge-success'}" style="font-size:10.5px;">${esc(sel.pkg.mode.toUpperCase())}</span>
              </div>
              <div class="wb-scroll">
                <div style="padding:10px 12px;border-radius:11px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:11.5px;display:flex;flex-direction:column;gap:4px;">
                  <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Base CRC32 / Size</span><span class="mono">0x${esc(sel.pkg.baseCrc32)} · ${esc(sel.pkg.size)}</span></div>
                  <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Patched Output</span><span class="mono">0x${esc(sel.pkg.patchedCrc32)}</span></div>
                  <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Save Isolation</span><span class="mono" style="color:var(--rose);">${esc(sel.pkg.saveIsolation || "Vanilla (.srm / Card)")}</span></div>
                </div>

                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn-pill secondary sm clickable" data-action="toggle-pkg-identity" data-game="${sel.id}" style="height:30px;font-size:11.5px;padding:0 10px;">Scraper ID: <strong>${sel.pkg.identity === "patched" ? "Patched" : "Original"}</strong></button>
                  <button type="button" class="btn-pill secondary sm clickable" data-action="pkg-make-self" data-game="${sel.id}" style="height:30px;font-size:11.5px;padding:0 10px;">Self-Contained</button>
                  <button type="button" class="btn-pill secondary sm clickable" data-action="pkg-migrate" data-game="${sel.id}" style="height:30px;font-size:11.5px;padding:0 10px;">Migrate Saves/Art</button>
                  <button type="button" class="btn-pill secondary sm clickable" data-action="verify-game-package" data-game="${sel.id}" style="height:30px;font-size:11.5px;padding:0 10px;">Verify</button>
                </div>

                <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;">
                  <div class="wb-sec-label" style="margin:0;">Soft-Patch Layers (IPS · BPS · UPS ≤ 64 MiB)</div>
                  ${!isDiscSys ? `<button type="button" class="btn-pill primary sm clickable" data-action="pkg-attach-patch" data-game="${sel.id}" style="height:28px;font-size:11px;padding:0 10px;">+ Attach Patch</button>` : `<span class="badge-pill badge-warn" style="font-size:10px;">Disc [Planned]</span>`}
                </div>

                ${isDiscSys ? `
                  <div style="padding:12px;border-radius:11px;background:rgba(240,180,90,0.10);border:1px solid rgba(240,180,90,0.35);font-size:12px;color:var(--muted);line-height:1.45;">
                    ${esc(selSys.short)} is an optical disc system. Soft-patching currently applies in-memory to cartridge ROMs (IPS/BPS/UPS up to 64 MiB); optical disc patching & .xdelta are <strong>[Planned]</strong>.
                  </div>
                ` : layers.length === 0 ? `
                  <div style="padding:14px;border-radius:11px;border:1px dashed var(--outline);font-size:12.5px;color:var(--dim);text-align:center;">No soft-patch layers attached. Add .ips, .bps, or .ups files cleanly without altering ~/Documents/Roms.</div>
                ` : layers.map((ly, idx) => `
                  <div class="set2-row" style="flex-direction:column;align-items:stretch;gap:6px;padding:9px 11px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                      <div style="font-size:13px;font-weight:700;color:var(--ink);">Layer ${idx + 1} · ${esc(ly.name)}</div>
                      <div style="display:flex;gap:4px;">
                        <span class="badge-pill badge-corona" style="font-size:10px;padding:1px 6px;">${esc(ly.format)}</span>
                        <span class="badge-pill ${ly.crcMatch ? 'badge-success' : 'badge-warn'}" style="font-size:10px;padding:1px 6px;">${ly.crcMatch ? "CRC ✓" : "Mismatch"}</span>
                      </div>
                    </div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11.5px;">
                      <span style="color:var(--dim);">Source 0x${esc(ly.sourceCrc32)} → 0x${esc(ly.targetCrc32)}</span>
                      <div style="display:flex;gap:4px;">
                        <button type="button" class="subtab-pill clickable" data-action="pkg-layer-move" data-game="${sel.id}" data-layer="${ly.id}" data-dir="-1" style="padding:2px 7px;font-size:11px;">↑</button>
                        <button type="button" class="subtab-pill clickable" data-action="pkg-layer-move" data-game="${sel.id}" data-layer="${ly.id}" data-dir="1" style="padding:2px 7px;font-size:11px;">↓</button>
                        <button type="button" class="subtab-pill clickable" data-action="pkg-layer-remove" data-game="${sel.id}" data-layer="${ly.id}" style="padding:2px 7px;font-size:11px;color:#F59E9E;">✕</button>
                      </div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--dim);">
                      <span>Mute Switch / Notes [Planned]</span>
                      <span class="badge-pill badge-neutral" style="font-size:9.5px;padding:1px 6px;">.xdelta [Planned]</span>
                    </div>
                  </div>
                `).join("")}
              </div>
            </aside>
          </div>
        </div>
      `;
    }

    // 4. LIBRARY MANAGER (5 Real Finding Kinds + Sorting + Read-Only Guarantee)
    else if (tool === "library") {
      const lf = state.tools.libFilter || "all";
      const lCon = state.tools.libConsole || "all";
      const lSort = state.tools.libSort || "finding";

      const allEntries = [
        ...state.games.map(g => ({
          id: g.id, isFileOnly: false, game: g, name: g.title, path: g.pkg.path, systemId: g.systemId,
          consoleShort: g.consoleShort, size: g.pkg.size, sha1: g.sha1,
          finding: g.hidden ? "hidden" : (g.libraryFinding || "ok"),
          reason: g.libraryFinding === "same_dump" ? "Byte-identical SHA-1 dump found in secondary folder"
            : g.libraryFinding === "same_game" ? "Multi-region variant shares game title with USA release"
            : g.libraryFinding === "broken_sheet" ? "Cuesheet / header metadata warning detected"
            : g.hidden ? "Hidden in games.db (excluded from Library & Home)"
            : "Verified checksum matches clean No-Intro / Redump record"
        })),
        ...state.unrecognisedFiles.map(u => ({
          id: u.id, isFileOnly: true, game: null, name: u.name, path: u.path, systemId: u.systemId,
          consoleShort: (state.systems.find(s => s.id === u.systemId) || {}).short || "ROM",
          size: u.size, sha1: u.sha1, finding: u.kind, reason: u.reason
        }))
      ];

      let shown = allEntries.filter(e => {
        if (lCon !== "all" && e.systemId !== lCon) return false;
        if (lf === "same_dump") return e.finding === "same_dump";
        if (lf === "same_game") return e.finding === "same_game";
        if (lf === "broken") return e.finding.startsWith("broken");
        if (lf === "unrecognised") return e.finding === "unrecognised";
        if (lf === "hidden") return e.finding === "hidden";
        return true;
      });
      shown = [...shown].sort((a, b) => {
        if (lSort === "name") return a.name.localeCompare(b.name);
        if (lSort === "console") return a.consoleShort.localeCompare(b.consoleShort);
        if (lSort === "size") return a.size.localeCompare(b.size);
        return (a.finding === "ok" ? 1 : 0) - (b.finding === "ok" ? 1 : 0);
      });
      const focusItem = shown.find(e => e.id === state.tools.libSelectedId) || shown[0] || allEntries[0];

      bodyHtml = `
        <div class="wb-shell">
          <div class="wb-top-bar">
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <button type="button" class="btn-pill primary sm clickable" data-action="run-lib-check" style="height:34px;font-size:12.5px;padding:0 14px;">Check Every Dump</button>
              <button type="button" class="btn-pill secondary sm clickable" data-action="find-lib-dups" style="height:34px;font-size:12.5px;padding:0 14px;">Find Duplicates</button>
              <button type="button" class="btn-pill secondary sm clickable" data-action="scan-library" style="height:34px;font-size:12.5px;padding:0 14px;">Scan New Files</button>
              <button type="button" class="subtab-pill clickable" data-action="cycle-libmgr-sort">Sort: <strong>${esc(lSort.toUpperCase())}</strong></button>
            </div>
            <span class="badge-pill badge-success">${esc(state.tools.libMgrResult)} · ~/Documents/Roms Read-Only</span>
          </div>

          <div class="workbench-3col">
            <aside class="wb-pane">
              <div class="wb-sec-label">5 Finding Categories</div>
              <div style="display:flex;flex-direction:column;gap:3px;">
                ${[
                  ["all", `All Scanned (${allEntries.length})`],
                  ["same_dump", `Byte-Identical Dumps (${allEntries.filter(e=>e.finding==='same_dump').length})`],
                  ["same_game", `Multi-Region / Same Game (${allEntries.filter(e=>e.finding==='same_game').length})`],
                  ["broken", `Broken / Failed Verify (${allEntries.filter(e=>e.finding.startsWith('broken')).length})`],
                  ["unrecognised", `Unrecognised Files (${allEntries.filter(e=>e.finding==='unrecognised').length})`],
                  ["hidden", `Hidden Titles (${allEntries.filter(e=>e.finding==='hidden').length})`]
                ].map(([k, l]) => `
                  <button type="button" class="sidebar-filter-item clickable ${lf===k?'active':''}" data-action="set-libmgr-filter" data-filter="${k}" style="padding:6px 10px;font-size:12.5px;"><span>${l}</span></button>
                `).join("")}
              </div>
              <div class="wb-sec-label" style="margin-top:4px;">Consoles (${state.systems.length})</div>
              <div class="wb-scroll">
                <button type="button" class="sidebar-filter-item clickable ${lCon==='all'?'active':''}" data-action="set-libmgr-console" data-system="all" style="padding:5px 10px;font-size:12px;"><span>All Systems</span><span>${allEntries.length}</span></button>
                ${state.systems.map(s => `
                  <button type="button" class="sidebar-filter-item clickable ${lCon===s.id?'active':''}" data-action="set-libmgr-console" data-system="${s.id}" style="padding:5px 10px;font-size:12px;">
                    <span style="display:flex;align-items:center;gap:6px;">${PilotArt.planetSphere(s.planet, 13)}<span>${esc(s.short)}</span></span>
                    <span>${allEntries.filter(e => e.systemId === s.id).length}</span>
                  </button>
                `).join("")}
              </div>
            </aside>

            <section class="wb-pane">
              <div class="wb-scroll">
                ${shown.map(e => `
                  <button type="button" class="set2-row clickable ${focusItem.id === e.id ? 'focused' : ''}" data-action="select-libmgr-item" data-id="${e.id}" style="padding:8px 11px;">
                    <div style="min-width:0;flex:1;">
                      <div style="font-size:14.5px;font-weight:600;color:var(--ink);">${esc(e.name)} <span style="font-size:11.5px;color:var(--dim);">(${esc(e.consoleShort)} · ${esc(e.size)})</span></div>
                      <div class="mono" style="font-size:11px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(e.path)}</div>
                    </div>
                    <span class="badge-pill ${e.finding==='ok'?'badge-success':e.finding.startsWith('broken')?'badge-danger':'badge-warn'}" style="font-size:10px;padding:2px 8px;">${esc(e.finding.toUpperCase())}</span>
                  </button>
                `).join("")}
              </div>
            </section>

            <aside class="wb-pane">
              <div class="wb-sec-label">Finding Inspector</div>
              <h3 style="font-size:19px;font-weight:700;">${esc(focusItem.name)}</h3>
              <p style="font-size:13px;color:var(--muted);line-height:1.45;">${esc(focusItem.reason)}</p>
              <div style="padding:10px 12px;border-radius:11px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:12px;display:flex;flex-direction:column;gap:4px;">
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Console / Size</span><span>${esc(focusItem.consoleShort)} · ${esc(focusItem.size)}</span></div>
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">SHA-1</span><span class="mono">${esc(focusItem.sha1)}</span></div>
                <div style="color:var(--dim);margin-top:2px;">Path: <span class="mono">${esc(focusItem.path)}</span></div>
              </div>
              <div style="display:flex;flex-direction:column;gap:8px;margin-top:auto;">
                ${focusItem.game ? `
                  <button type="button" class="btn-pill primary sm clickable" data-action="toggle-hide-game" data-game="${focusItem.game.id}">${focusItem.game.hidden ? "Unhide in Catalog" : "Hide in Catalog (games.db)"}</button>
                  <button type="button" class="btn-pill secondary sm clickable" data-action="open-game" data-game="${focusItem.game.id}">Open Game Details ›</button>
                ` : ""}
                <button type="button" class="btn-pill secondary sm clickable" data-action="notice-open-folder" data-path="${esc(focusItem.path)}">Open Containing Folder</button>
              </div>
            </aside>
          </div>
        </div>
      `;
    }

    // 5. COMPRESSED DISCS (CHD — MAME 0.289 3-Way Verify, M3U Guard, Destination & Codec)
    else if (tool === "compressed") {
      const chCon = state.tools.chdConsole || "all";
      const chFilt = state.tools.chdFilter || "all";
      const discGames = state.games.filter(g => g.chd && g.chd.applicable && (chCon === "all" || g.systemId === chCon) && (
        chFilt === "all" ? true : chFilt === "uncompressed" ? g.chd.status === "uncompressed" : chFilt === "verified" ? g.chd.status !== "uncompressed" : g.chd.m3uProtected
      ));
      const sel = discGames.find(g => g.id === state.tools.chdGameId) || discGames[0] || state.games.find(g => g.chd);
      const totalSavedMb = state.games.filter(g => g.chd && g.chd.status !== "uncompressed").reduce((s, g) => s + ((g.chd.rawMb || 0) - (g.chd.chdMb || 0)), 0);
      const potentialMb = state.games.filter(g => g.chd && g.chd.status === "uncompressed").reduce((s, g) => s + Math.round((g.chd.rawMb || 600) * 0.38), 0);

      bodyHtml = `
        <div class="wb-shell">
          <div class="wb-top-bar">
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <button type="button" class="subtab-pill clickable" data-action="toggle-chd-codec">Codec: <strong>${esc(state.tools.chdCodec || "Best Compression")}</strong></button>
              <button type="button" class="subtab-pill clickable" data-action="toggle-chd-dest">Destination: <strong>${esc(state.tools.chdDest || "Compressed Folder")}</strong></button>
              <span class="badge-pill badge-success">Free Space Guard: 142 GiB Free (≥ 64 MiB Safe)</span>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn-pill secondary sm clickable" data-action="verify-chd-all">3-Way Verify All</button>
              <button type="button" class="btn-pill primary sm clickable" data-action="convert-chd-queue">Convert Uncompressed Queue</button>
            </div>
          </div>

          <div class="workbench-3col">
            <aside class="wb-pane">
              <div class="wb-sec-label">Optical Systems</div>
              <div style="display:flex;flex-direction:column;gap:3px;">
                ${[["all","All Disc Systems"],["psx","PlayStation (PS1)"],["mcd","Sega CD"],["ps2","PlayStation 2 (DVD)"],["saturn","Sega Saturn (.chd)"]].map(([k,l]) => `
                  <button type="button" class="sidebar-filter-item clickable ${chCon===k?'active':''}" data-action="set-chd-console" data-system="${k}" style="padding:6px 10px;font-size:12.5px;"><span>${l}</span></button>
                `).join("")}
              </div>
              <div class="wb-sec-label" style="margin-top:6px;">Status Filter</div>
              <div style="display:flex;flex-direction:column;gap:3px;">
                ${[["all","All Disc Sets"],["uncompressed","Uncompressed (.cue/.bin/.iso/.gdi)"],["verified","Converted & 3-Way Verified"],["m3u","Multi-Disc (.m3u Protected)"]].map(([k,l]) => `
                  <button type="button" class="sidebar-filter-item clickable ${chFilt===k?'active':''}" data-action="set-chd-filter" data-filter="${k}" style="padding:6px 10px;font-size:12.5px;"><span>${l}</span></button>
                `).join("")}
              </div>
              <div style="margin-top:auto;padding:10px 12px;border-radius:11px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:12px;">
                <div style="font-weight:700;color:var(--ink);">Savings Telemetry</div>
                <div style="color:var(--success);margin-top:4px;">Already Saved: ${(totalSavedMb / 1024).toFixed(2)} GiB</div>
                <div style="color:var(--corona);margin-top:2px;">Queue Potential: ~${(potentialMb / 1024).toFixed(2)} GiB</div>
              </div>
            </aside>

            <section class="wb-pane">
              <div class="wb-scroll">
                ${discGames.map((g, idx) => `
                  <button type="button" class="set2-row clickable ${sel && sel.id === g.id ? 'focused' : ''}" data-focus="chd-${g.id}" ${idx===0?'data-focus-default="true"':''} data-action="select-chd-game" data-game="${g.id}" style="padding:9px 12px;">
                    <div style="min-width:0;flex:1;">
                      <div style="font-size:15px;font-weight:600;color:var(--ink);display:flex;align-items:center;gap:7px;">
                        <span>${esc(g.title)}</span>
                        ${g.chd.m3uProtected ? `<span class="badge-pill badge-warn" style="font-size:10px;padding:1px 7px;">.m3u Protected</span>` : ""}
                      </div>
                      <div style="font-size:12px;color:var(--dim);margin-top:2px;">${esc(g.consoleShort)} · ${esc(g.chd.sourceFormat)} · Raw ${g.chd.rawMb} MiB ${g.chd.chdMb ? `→ CHD ${g.chd.chdMb} MiB` : ""}</div>
                    </div>
                    <div style="display:flex;gap:8px;align-items:center;">
                      <span class="badge-pill ${g.chd.status==='uncompressed'?'badge-warn':'badge-success'}" style="font-size:10.5px;">${g.chd.status === "uncompressed" ? "Ready" : "3-Way Verified"}</span>
                    </div>
                  </button>
                `).join("")}
              </div>
            </section>

            ${sel ? `
              <aside class="wb-pane">
                <div class="wb-sec-label">MAME 0.289 3-Way Verify & Inspector</div>
                <h3 style="font-size:18px;font-weight:700;">${esc(sel.title)}</h3>
                <div style="padding:10px 12px;border-radius:11px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:12px;display:flex;flex-direction:column;gap:5px;">
                  <div>1. <span class="mono">chdman verify</span>: <strong>${sel.chd.verify3Way.chdman ? "✓ Pass" : "Pending conversion"}</strong></div>
                  <div>2. TOC / DVD Geometry: <strong>${sel.chd.verify3Way.toc ? "✓ Matches sheet" : "Pending"}</strong></div>
                  <div>3. Sector-by-Sector SHA-1: <strong>${sel.chd.verify3Way.sectorSha1 ? "✓ Rebuilt identical" : "Pending"}</strong></div>
                </div>
                <div class="mono" style="padding:9px 11px;border-radius:9px;background:rgba(0,0,0,0.28);font-size:11px;color:var(--muted);">
                  chdman ${sel.systemId === "ps2" ? "createdvd" : "createcd"} ${state.tools.chdCodec === "Fast" ? "--compression zstd" : ""} -i "${esc(sel.pkg.path)}"
                </div>
                <p style="font-size:12px;color:var(--dim);line-height:1.45;">
                  ${sel.chd.m3uProtected ? "Multi-disc .m3u sets keep cue/playlist references intact so Pause Menu disc swaps never break." : "Creates a Linked package pointing to the verified CHD automatically after completion."}
                </p>
                <div style="display:flex;flex-direction:column;gap:8px;margin-top:auto;">
                  ${sel.chd.status === "uncompressed" ? `<button type="button" class="btn-pill primary sm clickable" data-action="convert-chd-one" data-game="${sel.id}">Convert ${esc(sel.title)} to CHD</button>` : ""}
                  <button type="button" class="btn-pill secondary sm clickable" data-action="notice-open-folder" data-path="${esc(sel.pkg.path)}">Open Output Folder</button>
                </div>
              </aside>
            ` : ""}
          </div>
        </div>
      `;
    }

    // 6. THEMES & ES-DE SUITE (Dual-Mode Installed + 69 Catalog [Planned] + Live 6-Axis Preview)
    else if (tool === "themes") {
      const mode = state.tools.themeMode || "installed"; // installed | catalog
      const tf = state.tools.themeFormat || "all";
      const tc = state.tools.themeCompat || "all";
      const tl = state.tools.themeLicence || "all";
      const tq = (state.tools.themeSearch || "").toLowerCase();
      const splashPool = state.settings["AppSettings.EmuSenSplash"] || "Eclipse";
      const poolList = mode === "installed" ? state.themes : PilotData.THEME_CATALOG;

      const filtered = poolList.filter(t => {
        if (tf !== "all" && (t.format || "ES-DE (.xml)").indexOf(tf === "qml" ? "QML" : "ES-DE") === -1) return false;
        if (tc !== "all" && t.compat.toLowerCase() !== tc) return false;
        if (tl === "oss" && !["MIT","CC0","GPL-3.0","EmuSen Built-In"].some(x => t.licence.includes(x))) return false;
        if (tl === "nc" && !t.licence.includes("NC")) return false;
        if (tq && !t.name.toLowerCase().includes(tq) && !t.author.toLowerCase().includes(tq)) return false;
        return true;
      });
      const sel = filtered.find(t => t.id === state.tools.selectedThemeId) || filtered[0] || poolList[0];
      const opts = state.themeOptions[sel.id] || {
        variant: (sel.variants && sel.variants[0]) || "Default",
        colorScheme: (sel.colorSchemes && sel.colorSchemes[0]) || "Dark",
        aspectRatio: (sel.aspectRatios && sel.aspectRatios[0]) || "16:10",
        fontSize: (sel.fontSizes && sel.fontSizes[0]) || "Default",
        transitions: (sel.transitions && sel.transitions[0]) || "Slide",
        language: (sel.languages && sel.languages[0]) || "English"
      };
      const isInstalled = state.themes.some(t => t.id === sel.id);
      const isCurrent = state.settings["AppSettings.EmuSenTheme"] === sel.id;

      bodyHtml = `
        <div class="wb-shell">
          <div class="wb-top-bar">
            <div class="subtab-bar">
              <button type="button" class="subtab-pill clickable ${mode==='installed'?'active':''}" data-action="set-themes-mode" data-mode="installed">Installed Themes (${state.themes.length})</button>
              <button type="button" class="subtab-pill clickable ${mode==='catalog'?'active':''}" data-action="set-themes-mode" data-mode="catalog">Theme Catalog (69 ES-DE) <span class="badge-pill badge-warn" style="font-size:10px;padding:1px 6px;margin-left:4px;">Planned</span></button>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <input id="theme-search-input" class="wb-input" value="${esc(state.tools.themeSearch || "")}" placeholder="Filter themes or authors..." style="width:210px;padding:6px 10px;font-size:12.5px;">
              <button type="button" class="btn-pill secondary sm clickable" data-action="check-all-themes" style="height:34px;font-size:12px;padding:0 12px;">Check All Clean</button>
              <button type="button" class="btn-pill secondary sm clickable" data-action="notice-open-folder" data-path="~/.local/share/emusen/Themes" style="height:34px;font-size:12px;padding:0 12px;">Open Themes Folder</button>
            </div>
          </div>

          <div class="workbench-3col themes-wb">
            <aside class="wb-pane">
              <div class="wb-sec-label">Format</div>
              <div style="display:flex;flex-direction:column;gap:2px;">
                ${[["all","All Formats"],["qml","EmuSen QML"],["esde","ES-DE (.xml)"]].map(([k,l]) => `
                  <button type="button" class="sidebar-filter-item clickable ${tf===k?'active':''}" data-action="set-themes-format" data-val="${k}" style="padding:5px 10px;font-size:12px;"><span>${l}</span></button>
                `).join("")}
              </div>
              <div class="wb-sec-label" style="margin-top:4px;">ES-DE Survey Compatibility</div>
              <div style="display:flex;flex-direction:column;gap:2px;">
                ${[["all","All (71 Tested)"],["verified","Verified Clean (58/71)"],["compatible","Compatible (Minor Notes)"],["experimental","Experimental"]].map(([k,l]) => `
                  <button type="button" class="sidebar-filter-item clickable ${tc===k?'active':''}" data-action="set-themes-compat" data-val="${k}" style="padding:5px 10px;font-size:12px;"><span>${l}</span></button>
                `).join("")}
              </div>
              <div class="wb-sec-label" style="margin-top:4px;">Licence</div>
              <div style="display:flex;flex-direction:column;gap:2px;">
                ${[["all","All Licences"],["oss","Open Source (MIT/GPL/CC0)"],["nc","Non-Commercial (CC BY-NC-SA)"]].map(([k,l]) => `
                  <button type="button" class="sidebar-filter-item clickable ${tl===k?'active':''}" data-action="set-themes-licence" data-val="${k}" style="padding:5px 10px;font-size:12px;"><span>${l}</span></button>
                `).join("")}
              </div>
              <div class="wb-sec-label" style="margin-top:4px;">Startup Splash Pool <span class="badge-pill badge-warn" style="font-size:9.5px;padding:1px 6px;">Planned</span></div>
              <div style="display:flex;gap:6px;">
                ${["Eclipse","Moonrise"].map(sp => `
                  <button type="button" class="subtab-pill clickable ${splashPool===sp?'active':''}" data-action="set-splash-pool" data-pool="${sp}" style="flex:1;padding:6px 8px;font-size:12px;text-align:center;">${sp}</button>
                `).join("")}
              </div>
            </aside>

            <section class="wb-pane">
              <div class="wb-scroll">
                <div class="theme-grid-cards">
                  ${filtered.map(t => {
                    const isAct = t.id === sel.id;
                    const inUse = state.settings["AppSettings.EmuSenTheme"] === t.id;
                    return `
                      <button type="button" class="theme-card clickable ${isAct ? 'active' : ''}" data-action="select-theme-item" data-theme="${esc(t.id)}">
                        ${PilotArt.renderThemeThumbnail(t, inUse)}
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                          <span style="font-size:14px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(t.name)}</span>
                          <span class="badge-pill ${t.compat === 'Verified' ? 'badge-success' : 'badge-warn'}" style="font-size:9.5px;padding:1px 6px;flex-shrink:0;">${esc(t.licence)}</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;color:var(--muted);">
                          <span>by ${esc(t.author)}</span>
                          <span>${esc((t.variants && t.variants[0]) || "Default")}</span>
                        </div>
                      </button>
                    `;
                  }).join("")}
                </div>
              </div>
            </section>

            <aside class="wb-pane">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <h3 style="font-size:18px;font-weight:700;">${esc(sel.name)}</h3>
                  <div style="font-size:11.5px;color:var(--muted);">${esc(sel.author)} · ${esc(sel.commit || "main")} · ${esc(sel.licence)}</div>
                </div>
                <div style="display:flex;gap:4px;">
                  ${[["home","Home"],["gamelist","Gamelist"],["splash","Splash"]].map(([k,l]) => `
                    <button type="button" class="subtab-pill clickable ${(state.tools.themePreviewView||'home')===k?'active':''}" data-action="set-theme-preview-view" data-view="${k}" style="padding:4px 9px;font-size:11px;">${l}</button>
                  `).join("")}
                </div>
              </div>

              ${PilotArt.renderThemePreview(sel, { ...opts, viewMode: state.tools.themePreviewView || "home", splashPool })}

              <div class="wb-sec-label">6 Live ES-DE Theme Axes</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                ${[
                  ["variant", "Variant", opts.variant],
                  ["colorScheme", "Color Scheme", opts.colorScheme],
                  ["aspectRatio", "Aspect Ratio", opts.aspectRatio],
                  ["fontSize", "Font Size", opts.fontSize],
                  ["transitions", "Transitions", opts.transitions],
                  ["language", "Language", opts.language]
                ].map(([ak, al, av]) => `
                  <button type="button" class="set2-row clickable" data-action="cycle-theme-opt" data-theme="${esc(sel.id)}" data-axis="${ak}" style="padding:6px 9px;">
                    <span style="font-size:11.5px;color:var(--dim);">${al}</span>
                    <span style="font-size:12px;font-weight:700;color:var(--corona);">${esc(av)} ◀▶</span>
                  </button>
                `).join("")}
              </div>

              <div style="font-size:11.5px;color:var(--muted);">${esc(sel.surveyStatus)}</div>

              <div style="display:flex;gap:8px;margin-top:auto;">
                ${isInstalled ? `
                  <button type="button" class="btn-pill secondary sm clickable" data-action="verify-theme" data-theme="${esc(sel.id)}" style="height:36px;font-size:12px;">Verify Clean</button>
                  <button type="button" class="btn-pill primary sm clickable" data-action="apply-theme" data-theme="${esc(sel.id)}" style="flex:1;justify-content:center;height:36px;font-size:12.5px;">${isCurrent ? "Active Theme ✓" : "Apply Theme"}</button>
                ` : `
                  <button type="button" class="btn-pill primary sm clickable" data-action="install-catalog-theme" data-theme="${esc(sel.id)}" style="flex:1;justify-content:center;height:36px;font-size:12.5px;">Download & Install [Planned]</button>
                `}
              </div>
            </aside>
          </div>
        </div>
      `;
    }

    // 7. MEMORY CARDS & SAVES SUITE (Real psx.card, ps2.card, n64.pak, mcd.backup, mcd.ramcart)
    else if (tool === "cards") {
      const cSys = state.tools.cardSysFilter || "all";
      const cards = state.memoryCards.filter(c => cSys === "all" || c.systemId === cSys);
      const card = cards.find(c => c.id === state.tools.cardId) || cards[0] || state.memoryCards[0];
      const targetCards = state.memoryCards.filter(c => c.id !== card.id && c.systemId === card.systemId);
      const targetCard = targetCards.find(c => c.id === state.tools.targetCardId) || targetCards[0] || null;
      const freeUnits = Math.max(0, card.maxUnits - card.usedBlocks);
      const locked = !!card.heldBy;

      bodyHtml = `
        <div class="wb-shell">
          <div class="wb-top-bar">
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              ${[["all","All Card Consoles"],["psx","PS1 (.card)"],["ps2","PS2 (8 MiB)"],["n64","N64 (.pak)"],["mcd","Sega CD (BRAM/Cart)"]].map(([k,l]) => `
                <button type="button" class="subtab-pill clickable ${cSys===k?'active':''}" data-action="set-card-sys" data-system="${k}" style="padding:5px 11px;font-size:12px;">${l}</button>
              `).join("")}
              <span class="badge-pill badge-neutral" style="font-size:10.5px;">Saturn/Dreamcast Card Editing [Planned]</span>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn-pill secondary sm clickable" data-action="import-per-game-saves" style="height:34px;font-size:12px;padding:0 12px;">Import Per-Game Saves</button>
              <button type="button" class="btn-pill primary sm clickable" data-action="new-card-modal" style="height:34px;font-size:12px;padding:0 12px;">+ New Formatted Card</button>
            </div>
          </div>

          <div class="workbench-3col">
            <aside class="wb-pane">
              <div class="wb-sec-label">Active Port Assignments</div>
              <div style="padding:9px 11px;border-radius:11px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:12px;display:flex;flex-direction:column;gap:5px;">
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Port 1 / Slot A</span><strong>${esc((state.memoryCards.find(c=>c.systemId===card.systemId && (c.port.includes('1') || c.port.includes('Internal'))) || card).name)}</strong></div>
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Port 2 / Slot B</span><strong>${esc((state.memoryCards.find(c=>c.systemId===card.systemId && (c.port.includes('2') || c.port.includes('Cart'))) || {}).name || "Unplugged")}</strong></div>
              </div>
              <div class="wb-sec-label" style="margin-top:4px;">Virtual Card Drawer (${cards.length})</div>
              <div class="wb-scroll">
                ${cards.map(c => `
                  <button type="button" class="sidebar-filter-item clickable ${c.id===card.id?'active':''}" data-action="select-card" data-card="${c.id}" style="padding:8px 10px;">
                    <div style="min-width:0;">
                      <div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.name)}</div>
                      <div style="font-size:11px;opacity:0.78;">${esc(c.medium)} · ${c.usedBlocks}/${c.maxUnits} ${esc(c.unitLabel)}</div>
                    </div>
                    ${c.heldBy ? `<span class="badge-pill badge-warn" style="font-size:9.5px;padding:1px 6px;">Locked</span>` : ""}
                  </button>
                `).join("")}
              </div>
            </aside>

            <section class="wb-pane">
              <div class="set2-pane-head">
                <div>
                  <h2 style="font-size:20px;font-weight:700;">${esc(card.name)} ${locked ? `<span class="badge-pill badge-warn" style="font-size:11px;margin-left:6px;">In use by ${esc(card.heldBy)}</span>` : ""}</h2>
                  <p class="mono" style="font-size:11.5px;color:var(--dim);margin-top:2px;">${esc(card.path)} · ${freeUnits} ${esc(card.unitLabel)} Free</p>
                </div>
                <button type="button" class="subtab-pill clickable" data-action="cycle-card-mode" data-card="${card.id}">Mode: <strong>${esc(card.mode)}</strong></button>
              </div>

              ${card.medium === "psx.card" ? `
                <div>
                  <div style="font-size:11px;color:var(--dim);margin-bottom:5px;">15-Block Occupancy Map <span class="badge-pill badge-neutral" style="font-size:9.5px;padding:1px 6px;">Visual Grid [Planned]</span></div>
                  <div class="occ-blocks">
                    ${Array.from({ length: 15 }, (_, idx) => {
                      const filled = idx < card.usedBlocks;
                      return `<div class="occ-blk" style="${filled ? 'background:rgba(246,231,216,0.52);border-color:var(--corona);' : ''}"></div>`;
                    }).join("")}
                  </div>
                </div>
              ` : `
                <div style="height:10px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;">
                  <div style="height:100%;width:${Math.min(100, Math.round((card.usedBlocks / card.maxUnits) * 100))}%;background:var(--corona);"></div>
                </div>
              `}

              <div class="wb-scroll">
                ${card.saves.length === 0 ? `<div style="padding:24px;text-align:center;color:var(--dim);">Blank formatted card — ready for saves.</div>` :
                  card.saves.map(s => `
                    <div class="set2-row" style="padding:9px 12px;">
                      <div style="display:flex;align-items:center;gap:12px;min-width:0;">
                        <span style="width:14px;height:34px;border-radius:4px;background:${s.color};flex-shrink:0;"></span>
                        <div style="min-width:0;">
                          <div style="font-weight:600;color:var(--ink);">${esc(s.game)} <span class="mono" style="font-size:11px;color:var(--dim);">(${esc(s.code)})</span></div>
                          <div style="font-size:11.5px;color:var(--muted);">${esc(s.info)} · ${s.blocks} ${esc(card.unitLabel)} · ${esc(s.updated)}</div>
                        </div>
                      </div>
                      <div style="display:flex;gap:6px;flex-shrink:0;">
                        <button type="button" class="btn-pill secondary sm clickable" data-action="card-save-op" data-op="copy" data-card="${card.id}" data-save="${s.id}" style="height:30px;font-size:11.5px;padding:0 10px;">Copy ›</button>
                        <button type="button" class="btn-pill secondary sm clickable" data-action="card-save-op" data-op="move" data-card="${card.id}" data-save="${s.id}" style="height:30px;font-size:11.5px;padding:0 10px;">Move ›</button>
                        <button type="button" class="btn-pill danger sm clickable" data-action="delete-card-save-prompt" data-card="${card.id}" data-save="${s.id}" style="height:30px;font-size:11.5px;padding:0 10px;">Del</button>
                      </div>
                    </div>
                  `).join("")}
              </div>
            </section>

            <aside class="wb-pane">
              <div class="wb-sec-label">Target Card Transfer Bay</div>
              ${targetCard ? `
                <div style="padding:11px 12px;border-radius:12px;background:var(--surface-raised);border:1px solid var(--line-soft);display:flex;flex-direction:column;gap:6px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong style="font-size:14px;">${esc(targetCard.name)}</strong>
                    <span class="badge-pill badge-success" style="font-size:10px;">Ready Target</span>
                  </div>
                  <div style="font-size:12px;color:var(--muted);">Free Capacity: ${Math.max(0, targetCard.maxUnits - targetCard.usedBlocks)} / ${targetCard.maxUnits} ${esc(targetCard.unitLabel)}</div>
                  <div style="font-size:11.5px;color:var(--dim);">${targetCard.saves.length} saves stored (${esc(targetCard.port)})</div>
                </div>
              ` : `
                <div style="padding:12px;border-radius:11px;border:1px dashed var(--outline);font-size:12.5px;color:var(--dim);">
                  Create a second formatted ${esc(card.medium)} card to enable side-by-side save transfers.
                </div>
              `}
              <div class="wb-sec-label" style="margin-top:6px;">Card Management</div>
              <div style="display:flex;flex-direction:column;gap:8px;">
                <button type="button" class="btn-pill secondary sm clickable" data-action="assign-card-port" data-card="${card.id}" style="justify-content:space-between;"><span>Port Assignment</span><strong>${esc(card.port)} ◀▶</strong></button>
                <button type="button" class="btn-pill secondary sm clickable" data-action="duplicate-card" data-card="${card.id}">Duplicate Card Backup</button>
                <button type="button" class="btn-pill danger sm clickable" data-action="format-card-prompt" data-card="${card.id}">Format Blank Card…</button>
              </div>
            </aside>
          </div>
        </div>
      `;
    }

    // 8. CHEAT CODES SUITE & BROWSE LIBRETRO CHEATS (.cht / .pnach)
    else if (tool === "cheats" && state.tools.sub === "browse-cht") {
      const cat = PilotData.LIBRETRO_CHT_CATALOG || [];
      const bSys = state.tools.chtBrowseSys || "all";
      const matchMode = state.tools.chtBrowseMatch || "all"; // matched | all
      const bQuery = (state.tools.chtBrowseQuery || "").trim().toLowerCase();
      const cheatSystems = state.systems.filter(s => s.cheatsCodecs && s.cheatsCodecs.length > 0);

      const visibleFiles = cat.filter(f => {
        if (bSys !== "all" && f.sys !== bSys) return false;
        if (matchMode === "matched" && !f.matchedGameId) return false;
        if (bQuery && !f.filename.toLowerCase().includes(bQuery) && !f.title.toLowerCase().includes(bQuery) && !f.region.toLowerCase().includes(bQuery)) return false;
        return true;
      });
      const selFile = visibleFiles.find(f => f.id === state.tools.chtBrowseFileId) || visibleFiles[0] || cat[0];

      // Determine target game for import (explicit selection or matched library game or first same-system game)
      const sameSysGames = state.games.filter(g => selFile && g.systemId === selFile.sys);
      const targetGame = state.games.find(g => g.id === state.tools.chtTargetGameId)
        || (selFile && selFile.matchedGameId && state.games.find(g => g.id === selFile.matchedGameId))
        || sameSysGames[0]
        || state.games[0];
      const existingCodes = new Set(((targetGame && targetGame.cheats) || []).map(c => c.code));

      // Per-file entry check map (defaults all entries checked when absent)
      const checkedIndices = selFile ? (state.tools.chtCheckedMap[selFile.id] || selFile.entries.map(e => e.idx)) : [];
      const checkedSet = new Set(checkedIndices);

      footerHints = [
        { key: "CONFIRM", label: "Select File / Toggle Cheat", primary: true },
        { key: "BACK", label: "Back to Cheat Codes" }
      ];
      footerRight = `Browse Libretro Cheats · ${visibleFiles.length} Catalog Files · Target: ${targetGame ? targetGame.title : ""}`;

      bodyHtml = `
        <div class="wb-shell">
          <div class="wb-top-bar">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn-pill secondary sm clickable" data-action="close-browse-cht" style="height:32px;font-size:12px;padding:0 12px;">← Back to Cheat Codes</button>
              <span class="badge-pill badge-neutral" style="font-size:11px;">Libretro cht/ · ${state.cheatDb.libretroFiles.toLocaleString()} files + CheatDevicePS2 · ~1,480 PNACH [Planned]</span>
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <div class="segmented-toggle">
                <button type="button" class="seg-opt clickable ${matchMode==='matched'?'active':''}" data-action="set-cht-match-mode" data-mode="matched" style="padding:4px 10px;font-size:11.5px;">Library Matches Only</button>
                <button type="button" class="seg-opt clickable ${matchMode==='all'?'active':''}" data-action="set-cht-match-mode" data-mode="all" style="padding:4px 10px;font-size:11.5px;">Full Database</button>
              </div>
              <input id="cht-browse-search" class="wb-input" value="${esc(state.tools.chtBrowseQuery || "")}" placeholder="Search game title, region, or .cht filename…" style="width:270px;padding:5px 10px;font-size:12px;">
            </div>
          </div>

          <div class="workbench-3col cheats-wb">
            <aside class="wb-pane">
              <div class="wb-sec-label" style="margin-top:0;">Database Systems</div>
              <div class="wb-scroll">
                <button type="button" class="sidebar-filter-item clickable ${bSys==='all'?'active':''}" data-action="set-cht-browse-sys" data-system="all" style="padding:5px 10px;font-size:12px;">
                  <span>All Systems</span>
                  <span class="mono" style="font-size:10.5px;">${cat.filter(f=>f.matchedGameId).length}/${cat.length}</span>
                </button>
                ${cheatSystems.map(s => {
                  const sFiles = cat.filter(f => f.sys === s.id);
                  const sMatch = sFiles.filter(f => f.matchedGameId).length;
                  const sDbTotal = (sFiles[0] && sFiles[0].dbSystemFiles) || 0;
                  return `
                    <button type="button" class="sidebar-filter-item clickable ${bSys===s.id?'active':''}" data-action="set-cht-browse-sys" data-system="${s.id}" style="padding:5px 10px;font-size:12px;">
                      <span style="display:flex;align-items:center;gap:6px;">${PilotArt.planetSphere(s.planet, 13)}<span>${esc(s.short)}</span>${s.id==='ps2'?`<span style="font-size:9px;color:#F7CA7E;">PNACH [Planned]</span>`:""}</span>
                      <span class="mono" style="font-size:10.5px;opacity:0.85;">${sMatch} lib${sDbTotal ? ` · ${sDbTotal.toLocaleString()}` : ""}</span>
                    </button>
                  `;
                }).join("")}
              </div>
            </aside>

            <section class="wb-pane">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <div class="wb-sec-label" style="margin:0;">${matchMode === "matched" ? "Library Matched" : "Libretro"} Cheat Archives (${visibleFiles.length})</div>
                <span class="mono" style="font-size:11px;color:var(--dim);">~/.local/share/emusen/cheats/</span>
              </div>
              <div class="wb-scroll">
                ${visibleFiles.length === 0 ? `
                  <div style="padding:36px;text-align:center;color:var(--dim);">No cheat files match this console or search query.</div>
                ` : visibleFiles.map((f, i) => {
                  const isSel = selFile && selFile.id === f.id;
                  const sysObj = state.systems.find(x => x.id === f.sys);
                  const impCount = targetGame && f.matchedGameId ? f.entries.filter(e => ((state.games.find(g => g.id === f.matchedGameId) || {}).cheats || []).some(c => c.code === e.code)).length : 0;
                  return `
                    <button type="button" class="set2-row clickable ${isSel?'focused':''}" data-focus="chtf-${i}" data-action="select-cht-file" data-file="${esc(f.id)}" style="padding:9px 11px;">
                      <div style="min-width:0;flex:1;">
                        <div class="mono" style="font-size:12.5px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(f.filename)}</div>
                        <div style="display:flex;align-items:center;gap:6px;margin-top:3px;flex-wrap:wrap;">
                          <span class="badge-pill badge-neutral" style="font-size:9.5px;padding:1px 6px;">${esc(sysObj ? sysObj.short : f.sys)}</span>
                          <span class="badge-pill badge-neutral" style="font-size:9.5px;padding:1px 6px;">${esc(f.region)}</span>
                          <span class="badge-pill badge-neutral" style="font-size:9.5px;padding:1px 6px;">${esc(f.codec)}</span>
                          <span style="font-size:11px;color:var(--dim);">${f.entries.length} cheat${f.entries.length===1?'':'s'}</span>
                          ${f.planned ? `<span class="badge-pill badge-warn" style="font-size:9.5px;padding:1px 6px;">Planned</span>` : ""}
                        </div>
                      </div>
                      ${impCount > 0 ? `<span class="badge-pill badge-corona" style="font-size:10px;">Imported (${impCount})</span>` : f.matchedGameId ? `<span class="badge-pill badge-success" style="font-size:10px;">In Library</span>` : `<span class="badge-pill badge-neutral" style="font-size:10px;">Unowned DB</span>`}
                    </button>
                  `;
                }).join("")}
              </div>
            </section>

            <aside class="wb-pane">
              ${selFile ? `
                <div>
                  <div class="wb-sec-label" style="margin:0;">Archive Contents (${selFile.entries.length})</div>
                  <div class="mono" style="font-size:12.5px;font-weight:700;color:var(--ink);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(selFile.filename)}</div>
                </div>
                <div>
                  <div style="font-size:11px;color:var(--dim);margin-bottom:3px;">Import Target Game ${selFile.matchedGameId ? `<span style="color:#7EE3C2;">(Auto-Matched)</span>` : `(Assign Library Title)`}</div>
                  <select id="cht-target-game" class="wb-select" data-action="set-cht-target-game" style="padding:6px 9px;font-size:12px;">
                    ${state.games.map(g => `<option value="${esc(g.id)}" ${targetGame && g.id===targetGame.id?'selected':''}>${esc(g.title)} (${esc(g.consoleShort)})</option>`).join("")}
                  </select>
                </div>
                <div class="wb-scroll">
                  ${selFile.entries.map(ent => {
                    const isChk = checkedSet.has(ent.idx);
                    const alreadyIn = existingCodes.has(ent.code);
                    return `
                      <div class="set2-row clickable ${isChk?'focused':''}" data-action="toggle-cht-entry-check" data-file="${esc(selFile.id)}" data-idx="${ent.idx}" style="padding:8px 10px;align-items:flex-start;">
                        <div class="check-box ${isChk?'on':''}" style="margin-top:2px;">${isChk ? "✓" : ""}</div>
                        <div style="min-width:0;flex:1;">
                          <div style="font-size:12.5px;font-weight:600;color:var(--ink);display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                            <span>${esc(ent.desc)}</span>
                            <span class="badge-pill badge-neutral" style="font-size:9px;padding:1px 5px;">${esc(ent.codec)}</span>
                            <span class="badge-pill ${ent.effect==='RAM Write'?'badge-success':'badge-warn'}" style="font-size:9px;padding:1px 5px;">${esc(ent.effect)}</span>
                            ${alreadyIn ? `<span class="badge-pill badge-corona" style="font-size:9px;padding:1px 5px;">In Game</span>` : ""}
                          </div>
                          <div class="mono" style="font-size:11px;color:var(--dim);margin-top:3px;white-space:pre-line;">${esc(ent.code)}</div>
                        </div>
                      </div>
                    `;
                  }).join("")}
                </div>
                <div style="display:flex;gap:8px;margin-top:auto;">
                  <button type="button" class="btn-pill primary sm clickable" data-action="import-cht-selected" data-file="${esc(selFile.id)}" data-game="${targetGame ? targetGame.id : ''}" style="flex:1;justify-content:center;height:36px;font-size:12px;">Import Selected (${checkedSet.size})</button>
                  <button type="button" class="btn-pill secondary sm clickable" data-action="import-cht-all" data-file="${esc(selFile.id)}" data-game="${targetGame ? targetGame.id : ''}" style="height:36px;font-size:12px;padding:0 12px;">Import All Cheats</button>
                </div>
              ` : `<div style="padding:24px;color:var(--dim);">Select a .cht file to preview its cheats.</div>`}
            </aside>
          </div>
        </div>
      `;
    }

    else if (tool === "cheats") {
      const chSys = state.tools.cheatSys || "all";
      const chFilt = state.tools.cheatFilter || "all";
      const cheatSystems = state.systems.filter(s => s.cheatsCodecs && s.cheatsCodecs.length > 0);
      const cheatGames = state.games.filter(g => {
        if (chSys !== "all" && g.systemId !== chSys) return false;
        if (chFilt === "active") return g.cheats.some(c => c.on);
        if (chFilt === "db") return g.cheats.some(c => c.source === "Database");
        if (chFilt === "custom") return g.cheats.some(c => c.source === "Custom");
        return true;
      });
      const cGame = cheatGames.find(g => g.id === state.tools.cheatGameId) || cheatGames[0] || state.games[0];
      const cSysObj = state.systems.find(s => s.id === cGame.systemId) || state.systems[0];
      const codecsForSys = PilotData.CHEAT_CODECS.filter(c => cSysObj.cheatsCodecs.includes(c.id));
      const allCheats = cGame.cheats || [];
      const dbCheats = allCheats.filter(c => c.source !== "Custom");
      const userCheats = allCheats.filter(c => c.source === "Custom");
      const activeCheat = allCheats.find(c => c.id === state.tools.selectedCheatId) || allCheats[0] || null;

      const decodePreview = (ch) => {
        if (!ch) return "";
        if (ch.codec === "ps2.pnach") return "EE Memory Patch · CheatDevicePS2 / PCSX2 PNACH [Planned]";
        if (ch.effect === "ROM Patch") return `Cartridge ROM Patch · Verified ${ch.codec} · Applies on Launch`;
        return `CpuBus RAM Write · ${ch.codec} · Syncs Live with Pause Menu`;
      };

      bodyHtml = `
        <div class="wb-shell">
          <div class="wb-top-bar">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <button type="button" class="subtab-pill clickable ${state.cheatDb.master?'active':''}" data-action="toggle-cheat-master">Master Cheats: <strong>${state.cheatDb.master ? "ON" : "MUTED"}</strong></button>
              <span class="badge-pill badge-neutral" style="font-size:11px;">Libretro DB [Live] + emusen-cheats [Planned]: ${state.cheatDb.pruned ? `${state.cheatDb.ownedMatched} Owned Kept (Trimmed)` : `${state.cheatDb.libretroFiles.toLocaleString()} .cht + ~1,480 PNACH`}</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-pill secondary sm clickable" data-action="open-cheat-search-from-tools" data-game="${cGame.id}" style="height:34px;font-size:12px;padding:0 12px;border-color:rgba(246,231,216,0.55);color:var(--corona);">Live Cheat Search</button>
              <button type="button" class="subtab-pill clickable ${state.cheatDb.autoTrim?'active':''}" data-action="toggle-cheat-autotrim">Auto-Trim DB [Planned]: ${state.cheatDb.autoTrim ? "On" : "Off"}</button>
              <button type="button" class="btn-pill secondary sm clickable" data-action="trim-cheat-db-prompt" style="height:34px;font-size:12px;padding:0 12px;">Trim Unowned Games Now</button>
              <button type="button" class="btn-pill primary sm clickable" data-action="update-cheat-db" style="height:34px;font-size:12px;padding:0 12px;">Download / Update DB</button>
            </div>
          </div>

          <div class="workbench-3col cheats-wb">
            <aside class="wb-pane">
              <div class="wb-sec-label">Cheat Filters</div>
              <div style="display:flex;flex-direction:column;gap:2px;">
                ${[["all","All Games"],["active","Has Active Cheats"],["db","Has DB Cheats"],["custom","Has Custom Cheats"]].map(([k,l]) => `
                  <button type="button" class="sidebar-filter-item clickable ${chFilt===k?'active':''}" data-action="set-cheat-filter" data-filter="${k}" style="padding:5px 10px;font-size:12px;"><span>${l}</span></button>
                `).join("")}
              </div>
              <div class="wb-sec-label" style="margin-top:4px;">System Select</div>
              <div class="wb-scroll">
                <button type="button" class="sidebar-filter-item clickable ${chSys==='all'?'active':''}" data-action="set-cheat-sys" data-system="all" style="padding:5px 10px;font-size:12px;"><span>All Systems</span><span>${state.games.length}</span></button>
                ${cheatSystems.map(s => `
                  <button type="button" class="sidebar-filter-item clickable ${chSys===s.id?'active':''}" data-action="set-cheat-sys" data-system="${s.id}" style="padding:5px 10px;font-size:12px;">
                    <span style="display:flex;align-items:center;gap:6px;">${PilotArt.planetSphere(s.planet, 13)}<span>${esc(s.short)}</span>${s.id==='ps2'?`<span style="font-size:9.5px;color:#F7CA7E;">PNACH</span>`:""}</span>
                    <span>${esc(s.cheatsCodecs[0])}</span>
                  </button>
                `).join("")}
              </div>
            </aside>

            <section class="wb-pane">
              <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;border-bottom:1px solid var(--line-soft);flex-shrink:0;">
                ${cheatGames.map(g => `
                  <button type="button" class="subtab-pill clickable ${g.id===cGame.id?'active':''}" data-action="select-cheat-game" data-game="${g.id}" style="white-space:nowrap;padding:5px 11px;font-size:12px;">
                    ${esc(g.title.split(':')[0])} (${g.cheats.filter(c=>c.on).length}/${g.cheats.length})
                  </button>
                `).join("")}
              </div>

              <div class="wb-scroll">
                <div class="wb-sec-label">From Database (${dbCheats.length})</div>
                ${dbCheats.length === 0 ? `<div style="font-size:12.5px;color:var(--dim);padding:8px 0;">No database cheats cached for this title.</div>` : dbCheats.map(ch => `
                  <div class="set2-row clickable ${activeCheat && activeCheat.id===ch.id?'focused':''}" data-action="select-cheat-item" data-cheat="${ch.id}" style="padding:8px 11px;">
                    <div style="min-width:0;flex:1;">
                      <div style="font-weight:600;font-size:13.5px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                        <span>${esc(ch.desc)}</span>
                        <span class="badge-pill badge-neutral" style="font-size:9.5px;padding:1px 6px;">${esc(ch.codec)}</span>
                        <span class="badge-pill ${ch.effect==='RAM Write'?'badge-success':'badge-warn'}" style="font-size:9.5px;padding:1px 6px;">${esc(ch.effect)}</span>
                        ${ch.notWith && ch.notWith.length ? `<span class="badge-pill badge-danger" style="font-size:9.5px;padding:1px 6px;">⚠ Not with ${esc(ch.notWith[0])}</span>` : ""}
                      </div>
                      <div class="mono" style="font-size:11.5px;color:var(--dim);margin-top:2px;">${esc(ch.code)}</div>
                    </div>
                    <button type="button" class="set2-toggle ${ch.on?'on':'off'}" data-action="toggle-game-cheat" data-game="${cGame.id}" data-cheat="${ch.id}"><div class="set2-toggle-knob"></div></button>
                  </div>
                `).join("")}

                <div class="wb-sec-label" style="margin-top:6px;">Yours (Custom) (${userCheats.length})</div>
                ${userCheats.length === 0 ? `<div style="font-size:12.5px;color:var(--dim);padding:6px 0;">No custom cheats yet — add one below.</div>` : userCheats.map(ch => `
                  <div class="set2-row clickable ${activeCheat && activeCheat.id===ch.id?'focused':''}" data-action="select-cheat-item" data-cheat="${ch.id}" style="padding:8px 11px;">
                    <div style="min-width:0;flex:1;">
                      <div style="font-weight:600;font-size:13.5px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                        <span>${esc(ch.desc)}</span>
                        <span class="badge-pill badge-rose" style="font-size:9.5px;padding:1px 6px;">${esc(ch.codec)}</span>
                        ${ch.notWith && ch.notWith.length ? `<span class="badge-pill badge-danger" style="font-size:9.5px;padding:1px 6px;">⚠ Not with ${esc(ch.notWith[0])}</span>` : ""}
                      </div>
                      <div class="mono" style="font-size:11.5px;color:var(--dim);margin-top:2px;">${esc(ch.code)}</div>
                    </div>
                    <button type="button" class="set2-toggle ${ch.on?'on':'off'}" data-action="toggle-game-cheat" data-game="${cGame.id}" data-cheat="${ch.id}"><div class="set2-toggle-knob"></div></button>
                  </div>
                `).join("")}
              </div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn-pill primary sm clickable" data-action="new-cheat-editor" data-game="${cGame.id}" style="height:32px;font-size:12px;padding:0 12px;">+ Add Custom Cheat</button>
                <button type="button" class="btn-pill secondary sm clickable" data-action="browse-cht-files" data-game="${cGame.id}" style="height:32px;font-size:12px;padding:0 12px;">Browse Libretro Cheats</button>
                <button type="button" class="btn-pill secondary sm clickable" data-action="disable-all-cheats" data-game="${cGame.id}" style="height:32px;font-size:12px;padding:0 12px;">Disable All</button>
              </div>
            </section>

            <aside class="wb-pane">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <div class="wb-sec-label" style="margin:0;">Code Inspector & Editor</div>
                <span class="badge-pill badge-success" style="font-size:10px;">Live Pause Sync</span>
              </div>
              ${activeCheat ? `
                <div class="wb-scroll" style="gap:9px;">
                  <div>
                    <div style="font-size:11.5px;color:var(--dim);margin-bottom:3px;">Description / Title</div>
                    <input id="cheat-ed-desc" class="wb-input" value="${esc(activeCheat.desc)}">
                  </div>
                  <div>
                    <div style="font-size:11.5px;color:var(--dim);margin-bottom:3px;">Console Codec (${esc(cSysObj.short)})</div>
                    <select id="cheat-ed-codec" class="wb-select">
                      ${codecsForSys.map(cd => `<option value="${esc(cd.id)}" ${activeCheat.codec===cd.id?'selected':''}>${esc(cd.full)}${cd.planned ? ' [Planned]' : ''}</option>`).join("")}
                    </select>
                  </div>
                  <div>
                    <div style="font-size:11.5px;color:var(--dim);margin-bottom:3px;">Multi-Line Code</div>
                    <textarea id="cheat-ed-code" class="wb-textarea">${esc(activeCheat.code)}</textarea>
                    <div class="mono" style="font-size:11px;color:#7EE3C2;margin-top:4px;">${esc(decodePreview(activeCheat))}</div>
                  </div>
                  <div>
                    <div style="font-size:11.5px;color:var(--dim);margin-bottom:3px;">Notes <span class="badge-pill badge-warn" style="font-size:9px;padding:1px 5px;">Planned</span></div>
                    <input id="cheat-ed-notes" class="wb-input" value="${esc(activeCheat.notes || "")}" placeholder="Optional author note...">
                  </div>
                </div>
                <div style="display:flex;gap:7px;flex-wrap:wrap;">
                  <button type="button" class="btn-pill primary sm clickable" data-action="save-cheat-editor" data-game="${cGame.id}" data-cheat="${activeCheat.id}" style="flex:1;justify-content:center;height:34px;font-size:12px;">Save Changes</button>
                  <button type="button" class="btn-pill secondary sm clickable" data-action="duplicate-cheat" data-game="${cGame.id}" data-cheat="${activeCheat.id}" style="height:34px;font-size:12px;padding:0 11px;">Duplicate</button>
                  ${activeCheat.source === "Custom" ? `<button type="button" class="btn-pill danger sm clickable" data-action="delete-cheat-prompt" data-game="${cGame.id}" data-cheat="${activeCheat.id}" style="height:34px;font-size:12px;padding:0 11px;">Delete</button>` : `<button type="button" class="btn-pill secondary sm clickable" data-action="reset-cheat-default" style="height:34px;font-size:12px;padding:0 11px;">Reset [Planned]</button>`}
                </div>
              ` : `<div style="padding:24px;color:var(--dim);">Select or add a cheat code to inspect and edit.</div>`}
            </aside>
          </div>
        </div>
      `;
    }

    // 9. SHADERS WORKBENCH (Serenity CRT/LCD + Libretro .slangp Folders & Dynamic Parameters)
    else if (tool === "shaders") {
      const sh = state.shaderUi;
      const packOn = !!sh.packInstalled;
      const packMeta = PilotData.SHADERS.packMeta;
      const scope = (sh.scope && state.systems.some(s => s.id === sh.scope)) ? sh.scope : "snes";
      const scopeSys = state.systems.find(s => s.id === scope) || state.systems[0];
      const scopeIsHandheld = !scopeSys.isTv;
      const tvSystems = state.systems.filter(s => s.isTv);
      const hhSystems = state.systems.filter(s => !s.isTv);

      const srcFilter = sh.source || "all"; // all | recent | builtin | packs | favorites
      const folderFilter = sh.folder || "all"; // all | crt/ | handheld/ | ntsc/ | scalers/ | deblur/ | bezel/
      const searchQ = (sh.search || "").trim().toLowerCase();
      const paramSearchQ = (sh.paramSearch || "").trim().toLowerCase();
      const splitPct = sh.splitPct ?? 52;
      const recentIds = sh.recentIds || [];
      const favIds = sh.favIds || [];

      const activeId = getActiveShaderId(state, scope);
      const allPresets = PilotData.SHADERS.presets;
      const activePreset = allPresets.find(p => p.id === activeId)
        || allPresets.find(p => p.id === (scopeIsHandheld ? "effect.LCD.gb_dmg" : "effect.CRT.balanced"))
        || allPresets[0];

      const effectiveParams = getEffectiveShaderParams(state, scope, activePreset);
      const allDeclaredParams = activePreset.params || [];
      const modCount = allDeclaredParams.filter(p => effectiveParams[p.key] !== undefined && String(effectiveParams[p.key]) !== String(p.def)).length;

      // Scope + source + folder + search filtering
      const matchesScopeAndSearch = (p) => {
        if (p.source === "Packs" && !packOn) return false;
        if (scopeIsHandheld && p.scopeType === "tv") return false;
        if (!scopeIsHandheld && p.scopeType === "handheld") return false;
        if (folderFilter !== "all" && p.folder !== folderFilter) return false;
        if (srcFilter === "recent" && !recentIds.includes(p.id)) return false;
        if (srcFilter === "builtin" && p.source !== "Built-in") return false;
        if (srcFilter === "packs" && p.source !== "Packs") return false;
        if (srcFilter === "favorites" && !favIds.includes(p.id)) return false;
        if (searchQ && !p.name.toLowerCase().includes(searchQ) && !p.desc.toLowerCase().includes(searchQ) && !p.cat.toLowerCase().includes(searchQ)) return false;
        return true;
      };

      const filteredPresets = allPresets.filter(matchesScopeAndSearch);
      const recentPresets = (srcFilter === "all" && folderFilter === "all" && !searchQ)
        ? recentIds.map(id => filteredPresets.find(p => p.id === id)).filter(Boolean)
        : [];
      const builtinPresets = filteredPresets.filter(p => p.source === "Built-in");
      const folderGroups = [];
      ["crt/", "handheld/", "ntsc/", "scalers/", "deblur/", "bezel/"].forEach(f => {
        const items = filteredPresets.filter(p => p.folder === f);
        if (items.length) folderGroups.push([f, items]);
      });

      const renderPresetRow = (p, i, prefix) => {
        const isFav = favIds.includes(p.id);
        const isAct = activePreset.id === p.id;
        return `
          <div class="set2-row clickable ${isAct ? 'focused' : ''}" data-focus="sh-${prefix}-${i}" data-action="select-shader" data-id="${esc(p.id)}" style="padding:8px 11px;">
            <div style="min-width:0;flex:1;">
              <div style="font-size:13.5px;font-weight:700;color:var(--ink);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span>${esc(p.name)}</span>
                <span class="badge-pill badge-neutral" style="font-size:9.5px;padding:1px 6px;">${p.passes} pass${p.passes === 1 ? '' : 'es'}</span>
                <span class="mono" style="font-size:10.5px;color:var(--dim);">${esc(p.cost)}</span>
                ${p.spirv ? `<span class="badge-pill badge-success" style="font-size:9.5px;padding:1px 6px;">SPIR-V Cached</span>` : `<span class="badge-pill badge-neutral" style="font-size:9.5px;padding:1px 6px;">Compile on Load</span>`}
                ${p.planned ? `<span class="badge-pill badge-warn" style="font-size:9.5px;padding:1px 6px;">Planned</span>` : ""}
              </div>
              <div style="font-size:11.5px;color:var(--dim);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(p.desc)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:7px;flex-shrink:0;">
              <button type="button" class="subtab-pill clickable" data-action="toggle-shader-fav" data-id="${esc(p.id)}" style="padding:3px 8px;font-size:12px;">${isFav ? "★" : "☆"}</button>
              ${isAct ? `<span class="badge-pill badge-corona" style="font-size:10px;">Active</span>` : `<span style="font-size:11.5px;color:var(--corona);font-weight:600;">Apply</span>`}
            </div>
          </div>
        `;
      };

      const previewGame = (scopeSys && (state.games.find(g => g.systemId === scopeSys.id && g.realMedia && g.realMedia.screenshot) || state.games.find(g => g.systemId === scopeSys.id)))
        || state.games.find(g => g.systemId === "snes")
        || state.games[0];

      // Group dynamic parameters for currently selected shader
      const visibleParams = allDeclaredParams.filter(p => !paramSearchQ || p.label.toLowerCase().includes(paramSearchQ) || p.key.toLowerCase().includes(paramSearchQ) || p.group.toLowerCase().includes(paramSearchQ));
      const paramGroups = [];
      const seenParamGrp = new Map();
      visibleParams.forEach(p => {
        if (!seenParamGrp.has(p.group)) {
          const arr = [];
          seenParamGrp.set(p.group, arr);
          paramGroups.push([p.group, arr]);
        }
        seenParamGrp.get(p.group).push(p);
      });

      footerHints = [
        { key: "CONFIRM", label: "Apply Shader / Adjust", primary: true },
        { key: "BACK", label: "Back to Tools" },
        { key: "LT / RT", label: "Switch Console", pill: true }
      ];
      footerRight = `Shaders · ${scopeSys.short} · ${activePreset.name}`;

      bodyHtml = `
        <div class="wb-shell">
          <div class="wb-top-bar">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn-pill secondary sm clickable" data-action="crumb" data-idx="1" style="height:32px;font-size:12px;padding:0 12px;">← Tools</button>
              <span class="badge-pill ${packOn ? 'badge-success' : 'badge-warn'}">
                ${packOn ? `Libretro slang-shaders: Installed · ${packMeta.count} .slangp · ${packMeta.sizeLabel}` : "Libretro Pack: Not Downloaded"}
              </span>
              ${packOn ? `<span class="badge-pill badge-neutral mono">SPIR-V Cache: ${packMeta.compiledSpirv} compiled</span>` : `<span class="badge-pill badge-neutral">Built-in Serenity & Handheld LCD Active</span>`}
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <button type="button" class="btn-pill secondary sm clickable" data-action="apply-shader-scope-all" style="height:32px;font-size:12px;padding:0 12px;">${scopeIsHandheld ? "Apply to All Handhelds" : "Apply to All TV Consoles"}</button>
              <button type="button" class="btn-pill primary sm clickable" data-action="download-shader-pack" style="height:32px;font-size:12px;padding:0 14px;">${packOn ? "Download / Update Libretro Pack" : "Download Libretro Pack (18.4 MiB)"}</button>
              ${packOn ? `<button type="button" class="btn-pill danger sm clickable" data-action="remove-shader-pack-prompt" style="height:32px;font-size:12px;padding:0 12px;">Remove Pack…</button>` : ""}
            </div>
          </div>

          <div class="workbench-3col shaders-wb">
            <aside class="wb-pane">
              <div class="wb-scroll">
                <div class="wb-sec-label" style="margin-top:0;">TV Consoles (${tvSystems.length})</div>
                ${tvSystems.map(s => {
                  const hasOv = isShaderOverridden(state, s.id);
                  const shBadge = shaderShortName(getActiveShaderId(state, s.id));
                  return `
                    <button type="button" class="sidebar-filter-item clickable ${scope===s.id?'active':''}" data-action="set-shader-scope" data-scope="${s.id}" style="padding:5px 9px;font-size:12px;gap:6px;">
                      <span style="display:flex;align-items:center;gap:6px;min-width:0;">${PilotArt.planetSphere(s.planet, 13)}<span>${esc(s.short)}</span>${hasOv ? `<span style="width:6px;height:6px;border-radius:50%;background:#F0B45A;flex-shrink:0;" title="Custom console shader"></span>` : ""}</span>
                      <span class="mono" style="font-size:10px;opacity:0.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:142px;">${esc(shBadge)}</span>
                    </button>
                  `;
                }).join("")}

                <div class="wb-sec-label" style="margin-top:8px;">Handheld Consoles (${hhSystems.length})</div>
                ${hhSystems.map(s => {
                  const hasOv = isShaderOverridden(state, s.id);
                  const shBadge = shaderShortName(getActiveShaderId(state, s.id));
                  return `
                    <button type="button" class="sidebar-filter-item clickable ${scope===s.id?'active':''}" data-action="set-shader-scope" data-scope="${s.id}" style="padding:5px 9px;font-size:12px;gap:6px;">
                      <span style="display:flex;align-items:center;gap:6px;min-width:0;">${PilotArt.planetSphere(s.planet, 13)}<span>${esc(s.short)}</span>${hasOv ? `<span style="width:6px;height:6px;border-radius:50%;background:#F0B45A;flex-shrink:0;" title="Custom console shader"></span>` : ""}</span>
                      <span class="mono" style="font-size:10px;opacity:0.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:142px;">${esc(shBadge)}</span>
                    </button>
                  `;
                }).join("")}
              </div>
            </aside>

            <section class="wb-pane">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  ${[
                    ["all", "All"],
                    ["recent", `Recent (${recentIds.length})`],
                    ["builtin", "Built-in Serenity"],
                    ["packs", "Libretro Pack"],
                    ["favorites", "★ Favorites"]
                  ].map(([k, l]) => `
                    <button type="button" class="subtab-pill clickable ${srcFilter===k?'active':''}" data-action="set-shader-source" data-src="${k}" style="padding:4px 10px;font-size:11.5px;">${l}</button>
                  `).join("")}
                </div>
                <input id="shader-search-input" class="wb-input" value="${esc(sh.search || "")}" placeholder="Search presets…" style="width:180px;padding:5px 10px;font-size:12px;">
              </div>

              <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
                <span class="mono" style="font-size:10.5px;color:var(--dim);">Folders:</span>
                ${PilotData.SHADERS.folders.map(f => `
                  <button type="button" class="subtab-pill clickable ${folderFilter===f?'active':''}" data-action="set-shader-folder" data-folder="${f}" style="padding:3px 9px;font-size:11px;">${f === "all" ? "All Folders" : f}</button>
                `).join("")}
                ${isShaderOverridden(state, scopeSys.id) ? `<button type="button" class="subtab-pill clickable" data-action="clear-console-shader-override" data-system="${scopeSys.id}" style="margin-left:auto;padding:3px 9px;font-size:11px;color:#F7CA7E;">Reset Console Default</button>` : ""}
              </div>

              <div class="wb-scroll">
                ${filteredPresets.length === 0 ? `
                  <div style="padding:34px;text-align:center;color:var(--muted);border:1px dashed var(--line);border-radius:14px;display:flex;flex-direction:column;gap:10px;align-items:center;">
                    <div>${!packOn && (srcFilter === "packs" || folderFilter !== "all") ? "Libretro slang-shaders pack is currently removed." : "No presets match this scope and filter."}</div>
                    ${!packOn ? `<button type="button" class="btn-pill primary sm clickable" data-action="download-shader-pack">Download Libretro Pack (${packMeta.count} Presets)</button>` : ""}
                  </div>
                ` : `
                  ${recentPresets.length ? `<div class="wb-sec-label">Recent</div>${recentPresets.map((p, i) => renderPresetRow(p, i, "rec")).join("")}` : ""}
                  ${builtinPresets.length ? `<div class="wb-sec-label">Built-in Serenity</div>${builtinPresets.map((p, i) => renderPresetRow(p, i, "bi")).join("")}` : ""}
                  ${folderGroups.map(([folder, items]) => `<div class="wb-sec-label">Libretro · ${esc(folder)}</div>${items.map((p, i) => renderPresetRow(p, i, folder)).join("")}`).join("")}
                `}
              </div>
            </section>

            <aside class="wb-pane">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div style="min-width:0;">
                  <div style="font-size:15px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(activePreset.name)}</div>
                  <div style="font-size:11px;color:var(--dim);">${esc(scopeSys.name)} · ${activePreset.passes} pass${activePreset.passes===1?'':'es'} · ${esc(activePreset.cost)} · ${activePreset.spirv ? "SPIR-V Cached" : "Compile on Load"}</div>
                </div>
                <span class="mono" style="font-size:11.5px;color:var(--corona);flex-shrink:0;">Split ${splitPct}%</span>
              </div>

              ${PilotArt.renderShaderSplitPreview(previewGame, activePreset, effectiveParams, splitPct, 186)}

              <div class="set2-row clickable" data-focus="sh-split" data-range-step="shader-split" style="padding:7px 11px;gap:10px;">
                <span style="font-size:11.5px;color:var(--dim);white-space:nowrap;">Compare Split</span>
                <input type="range" class="ec-range" min="10" max="90" value="${splitPct}" data-action="set-shader-split">
                <span class="mono" style="font-size:11.5px;font-weight:700;color:var(--corona);min-width:34px;text-align:right;">${splitPct}%</span>
              </div>

              <div style="display:flex;align-items:center;gap:6px;padding-top:4px;border-top:1px solid var(--line-soft);">
                <input id="shader-param-search" class="wb-input" value="${esc(sh.paramSearch || "")}" placeholder="Search parameters…" style="flex:1;padding:5px 9px;font-size:11.5px;">
                <span class="badge-pill ${modCount > 0 ? 'badge-corona' : 'badge-neutral'}" style="font-size:10px;padding:2px 8px;">Modified (${modCount})</span>
                <button type="button" class="btn-pill secondary sm clickable" data-action="reset-shader-params" style="height:28px;font-size:11px;padding:0 10px;">Reset Defaults</button>
              </div>

              <div class="wb-scroll">
                ${allDeclaredParams.length === 0 ? `
                  <div style="padding:20px;text-align:center;color:var(--dim);font-size:12.5px;">Off (Sharp Nearest Pixels) renders integer pixels with zero shader parameters.</div>
                ` : paramGroups.length === 0 ? `
                  <div style="padding:18px;text-align:center;color:var(--dim);font-size:12px;">No parameters match "${esc(sh.paramSearch)}".</div>
                ` : paramGroups.map(([gName, plist]) => `
                  <div class="wb-sec-label" style="margin-top:3px;">${esc(gName)}</div>
                  ${plist.map(p => {
                    const curVal = effectiveParams[p.key] ?? p.def;
                    const isMod = String(curVal) !== String(p.def);
                    const tierCls = p.tier === "Structural" ? "badge-warn" : "badge-success";
                    if (p.kind === "switch") {
                      return `
                        <button type="button" class="set2-row clickable" data-action="toggle-shader-param" data-key="${p.key}" style="padding:6px 10px;">
                          <div style="min-width:0;">
                            <div style="font-size:12.5px;font-weight:600;display:flex;align-items:center;gap:5px;"><span>${esc(p.label)}</span>${isMod ? `<span style="color:var(--corona);">●</span>` : ""}<span class="badge-pill ${tierCls}" style="font-size:9px;padding:1px 5px;">${esc(p.tier || "Live Uniform")}</span></div>
                          </div>
                          <div class="set2-toggle ${curVal ? 'on' : 'off'}" style="transform:scale(0.84);"><div class="set2-toggle-knob"></div></div>
                        </button>
                      `;
                    }
                    if (p.kind === "choice") {
                      return `
                        <button type="button" class="set2-row clickable" data-action="cycle-shader-choice" data-key="${p.key}" data-choices="${esc(p.choices.join('|'))}" style="padding:6px 10px;">
                          <div style="min-width:0;">
                            <div style="font-size:12.5px;font-weight:600;display:flex;align-items:center;gap:5px;"><span>${esc(p.label)}</span>${isMod ? `<span style="color:var(--corona);">●</span>` : ""}<span class="badge-pill ${tierCls}" style="font-size:9px;padding:1px 5px;">${esc(p.tier || "Live Uniform")}</span></div>
                          </div>
                          <div class="set2-step" style="font-size:11.5px;"><span>◀</span><span>${esc(String(curVal))}</span><span>▶</span></div>
                        </button>
                      `;
                    }
                    return `
                      <div class="set2-row clickable" data-focus="shp-${p.key}" data-range-step="shader-param:${p.key}" style="padding:6px 10px;gap:8px;">
                        <div style="min-width:148px;max-width:165px;">
                          <div style="font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(p.label)} ${isMod ? `<span style="color:var(--corona);">●</span>` : ""}</div>
                          <span class="badge-pill ${tierCls}" style="font-size:8.5px;padding:0px 5px;">${esc(p.tier || "Live Uniform")}</span>
                        </div>
                        <div style="flex:1;"><input type="range" class="ec-range" min="${p.min}" max="${p.max}" step="${p.step}" value="${curVal}" data-action="set-shader-param" data-key="${p.key}"></div>
                        <span class="mono" style="min-width:54px;text-align:right;font-size:11.5px;font-weight:700;color:var(--corona);">${curVal}${esc(p.unit || "")}</span>
                      </div>
                    `;
                  }).join("")}
                `).join("")}
              </div>
            </aside>
          </div>
        </div>
      `;
    }

    const toolAccents = {
      cores: "#E8B34B",
      scraper: "#60A5FA",
      patches: "#45C49E",
      library: "#45C49E",
      chd: "#A78BFA",
      themes: "#F3C9D2",
      saves: "#60A5FA",
      cheats: "#EE4E66",
      shaders: "#F6E7D8"
    };
    const toolGlow = toolAccents[tool] || "#F6E7D8";

    return `
      ${PilotArt.renderEclipseBackdrop(state, { dimmed: true, accentOverride: toolGlow })}
      <div class="screen-root">
        ${PilotArt.renderHeader({ ...state, route: { ...state.route, breadcrumb } })}
        <div class="screen-body">${bodyHtml}</div>
        ${PilotArt.renderFooter(state, footerHints, `<span>${esc(footerRight)}</span>`)}
      </div>
    `;
  }

  function renderTools(state) {
    return state.tools.activeTool
      ? renderToolDetail(state)
      : renderSettings({ ...state, route: { ...state.route, screen: "settings", settingsSection: "tools", settingsSub: null } });
  }

  // =========================================================================
  // SETTINGS — 6 COHERENT SECTIONS & ALL SUB-PAGES (Zero #NN, Dynamic Asides)
  // =========================================================================
  function renderControllersRootAside(state) {
    const k = state.settingsFocusKey || "ControllerType";
    const g = PilotArt.padGlyphs(state.settings, state.pad.type);
    if (k === "StickDeadzone" || k === "AnalogStickAsDpad") {
      const dz = Math.round(Number(state.settings.StickDeadzone || 0.5) * 100);
      return `
        <div>
          <span class="badge-pill badge-rose">STICK & DEADZONE</span>
          <h3 style="font-size:21px;font-weight:700;margin-top:8px;">Radial Deadzone (${dz}%)</h3>
        </div>
        ${PilotArt.renderStickScope(0.28, -0.18, dz / 100, "Stick Travel Preview")}
        <p style="font-size:13px;color:var(--muted);">Inputs inside the dashed orange threshold ring are ignored cleanly so worn thumbsticks don't drift.</p>
      `;
    }
    if (k === "Rumble") {
      return `
        <div>
          <span class="badge-pill ${state.settings.Rumble ? 'badge-success' : 'badge-neutral'}">FORCE FEEDBACK</span>
          <h3 style="font-size:21px;font-weight:700;margin-top:8px;">Controller Vibration</h3>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          ${["GB","GBC","N64","PS1","PS2","Dreamcast"].map(s => `<div class="fact-chip" style="text-align:center;">${s}</div>`).join("")}
        </div>
        <p style="font-size:13px;color:var(--muted);">Rumble activates automatically on the 6 systems with native/cartridge haptic feedback. Test motors inside Input Tester.</p>
        <button type="button" class="btn-pill secondary sm clickable" data-action="open-settings-sub" data-sub="tester" style="margin-top:auto;justify-content:center;">Open Input & Rumble Tester ›</button>
      `;
    }
    if (k === "GuideChords") {
      return `
        <div>
          <span class="badge-pill badge-corona">GUIDE BUTTON CHORDS</span>
          <h3 style="font-size:21px;font-weight:700;margin-top:8px;">${esc(state.settings.GuideChords)} Mode</h3>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${[["Guide + Up","Quick Save State"],["Guide + Down","Quick Load State"],["Guide + R1","Capture Screenshot"],["Guide + R2 / L2","Fast Forward / Rewind"]].map(([c, a]) => `
            <div class="set2-row" style="padding:8px 11px;"><strong class="mono" style="font-size:12px;">${c}</strong><span style="font-size:12.5px;color:var(--muted);">${a}</span></div>
          `).join("")}
        </div>
        <p style="font-size:12.5px;color:var(--dim);">Auto disables overlapping shortcuts when running inside Steam / SteamOS.</p>
      `;
    }
    if (k === "players") {
      return `
        <div>
          <span class="badge-pill badge-corona">8-SEAT ROUTER</span>
          <h3 style="font-size:21px;font-weight:700;margin-top:8px;">Players 1–8 Snapshot</h3>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${state.playerSlots.slice(0, 4).map(sl => `
            <div class="set2-row" style="padding:8px 11px;">
              <span>Player ${sl.seat}</span>
              <span class="badge-pill ${sl.connected ? 'badge-success' : sl.reserved ? 'badge-warn' : 'badge-neutral'}" style="font-size:10px;">${sl.connected ? esc(sl.family) : sl.reserved ? "Reserved" : "Empty"}</span>
            </div>
          `).join("")}
        </div>
        <p style="font-size:12.5px;color:var(--muted);">Disconnected pads keep their seat reservation by GUID + USB path until forgotten.</p>
      `;
    }
    if (k === "bindings") {
      const cSys = state.systems.find(s => s.id === state.ctrlPage.consoleId) || state.systems[0];
      return `
        <div>
          <span class="badge-pill badge-corona">14-CONSOLE MAPPING</span>
          <h3 style="font-size:21px;font-weight:700;margin-top:8px;">${esc(cSys.name)}</h3>
        </div>
        ${PilotArt.renderConsoleController(cSys.controllerLayout, { width: 390, height: 220 })}
        <p style="font-size:12.5px;color:var(--muted);">Unified Gamepad & Keyboard remapping across all 14 active consoles with inline Profile creation.</p>
      `;
    }
    return `
      <div>
        <span class="badge-pill badge-rose">LIVE GLYPH PREVIEW</span>
        <h3 style="font-size:22px;font-weight:700;margin-top:8px;">${esc(state.settings.ControllerType)} Prompts</h3>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="set2-row" style="justify-content:center;gap:10px;"><span class="pad-glyph dark-on-light">${g.confirm}</span><span>Confirm</span></div>
        <div class="set2-row" style="justify-content:center;gap:10px;"><span class="pad-glyph light-ring">${g.back}</span><span>Back</span></div>
        <div class="set2-row" style="justify-content:center;gap:10px;"><span class="pad-glyph light-ring">${g.west}</span><span>Details</span></div>
        <div class="set2-row" style="justify-content:center;gap:10px;"><span class="pad-glyph light-ring">${g.north}</span><span>Actions</span></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--muted);">
        <span>Swap A/B & X/Y: <strong>${state.settings.SwapPadButtons ? "On" : "Off"}</strong></span>
        <span>Rumble: <strong>${state.settings.Rumble ? "On" : "Off"}</strong></span>
      </div>
    `;
  }

  function renderControllersSideNav(sub, compact = false) {
    const padSty = compact ? "padding:4px 9px;font-size:11.5px;" : "padding:7px 11px;font-size:13px;";
    const navItems = [
      ["players", "Players & Seats (1–8)"],
      ["bindings", "Button & Key Mapping"],
      ["hotkeys", "Global Hotkeys"],
      ["tester", "Input & Rumble Tester"]
    ];
    return `
      <div class="ctrl-sidenav" style="display:flex;flex-direction:column;gap:${compact ? '3px' : '5px'};padding-bottom:${compact ? '8px' : '10px'};border-bottom:1px solid var(--line-soft);flex-shrink:0;">
        <button type="button" class="sidebar-filter-item clickable" data-action="open-settings-sub" data-sub="" style="${padSty}color:var(--corona);">
          <span>← Controllers Overview</span>
        </button>
        <div class="wb-sec-label" style="margin-top:${compact ? '2px' : '4px'};">Controller Setup</div>
        ${navItems.map(([k, l]) => `
          <button type="button" class="sidebar-filter-item clickable ${sub === k ? 'active' : ''}" data-action="open-settings-sub" data-sub="${k}" style="${padSty}">
            <span>${l}</span>
          </button>
        `).join("")}
      </div>
    `;
  }

  function renderControllersWorkspace(state) {
    const sub = state.route.settingsSub; // players | bindings | hotkeys | tester
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    const connCount = state.playerSlots.filter(s => s.connected).length;

    const subRailSummary = `
      <div style="margin-top:auto;padding:10px 12px;border-radius:12px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:12px;color:var(--muted);display:flex;flex-direction:column;gap:4px;">
        <div style="font-weight:700;color:var(--ink);">${connCount} Controller${connCount===1?'':'s'} Connected</div>
        <div>Prompts: ${esc(state.settings.ControllerType)}</div>
        <div>Deadzone: ${Math.round(Number(state.settings.StickDeadzone || 0.5) * 100)}%</div>
      </div>
    `;

    let inner = "";
    if (sub === "players") {
      const showAll = !!state.ctrlPage.showAllSeats;
      const shownSeats = state.playerSlots.slice(0, showAll ? 8 : 4);
      inner = `
        <div class="workbench-3col ctrl-sub">
          <aside class="wb-pane">
            ${renderControllersSideNav(sub, false)}
            ${subRailSummary}
          </aside>
          <div class="wb-pane">
            <div class="set2-pane-head">
              <div><h1 style="font-size:24px;font-weight:700;">Players & Seats (1–8)</h1><p style="font-size:13px;color:var(--muted);">Press any button on a connected controller to identify it with a live ● badge.</p></div>
              <button type="button" class="subtab-pill clickable" data-action="toggle-show-seats-5-8">${showAll ? "Show Seats 1–4" : "Expand Seats 5–8"}</button>
            </div>
            <div class="wb-scroll">
              ${shownSeats.map((sl, i) => `
                <div class="set2-row clickable" data-focus="seat-${sl.seat}" ${i===0?'data-focus-default="true"':''}>
                  <div style="min-width:0;">
                    <div style="font-weight:600;display:flex;align-items:center;gap:8px;">
                      <span>Player ${sl.seat}</span>
                      ${sl.connected ? `<span class="badge-pill badge-success" style="font-size:10px;">Connected · ${esc(sl.family)}</span>` : sl.reserved ? `<span class="badge-pill badge-warn" style="font-size:10px;">Disconnected · Reserved</span>` : `<span class="badge-pill badge-neutral" style="font-size:10px;">Open Seat</span>`}
                      ${sl.heldButtons && sl.heldButtons.length ? `<span class="badge-pill badge-corona" style="font-size:10px;">● Pressed</span>` : ""}
                    </div>
                    <div style="font-size:12px;color:var(--dim);margin-top:2px;">${esc(sl.deviceName || "Waiting for controller plug-in")}</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                    ${sl.reserved && !sl.connected ? `<button type="button" class="btn-pill secondary sm clickable" data-action="forget-seat-reservation" data-seat="${sl.seat}" style="height:30px;font-size:11.5px;padding:0 10px;">Forget Reservation</button>` : ""}
                    <button type="button" class="btn-pill secondary sm clickable" data-action="step-player-seat" data-seat="${sl.seat}" data-dir="1" style="height:30px;font-size:11.5px;padding:0 10px;">Swap Seat ›</button>
                  </div>
                </div>
              `).join("")}
              ${renderSettingRow(state, "KeyboardPlayer", "set-kbplayer")}
            </div>
          </div>
          <aside class="wb-pane">
            <span class="badge-pill badge-corona" style="align-self:flex-start;">SEAT RESERVATION RULES</span>
            <h3 style="font-size:20px;font-weight:700;">Automatic Port Memory</h3>
            <p style="font-size:13.5px;color:var(--muted);line-height:1.5;">When a controller disconnects mid-session, its Player seat remains reserved by hardware GUID + USB path so reconnecting restores the exact player port.</p>
            <div style="padding:12px;border-radius:12px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:12.5px;color:var(--muted);">
              Moving a controller onto an occupied seat swaps both seats cleanly. Forget a disconnected reservation to free that port.
            </div>
          </aside>
        </div>
      `;
    } else if (sub === "bindings") {
      const cMode = state.ctrlPage.mode || "pad"; // pad | key
      const sysId = state.ctrlPage.consoleId || "snes";
      const sys = state.systems.find(s => s.id === sysId) || state.systems[0];
      const layoutId = state.ctrlPage.variantOverride && PilotData.CONTROLLER_LAYOUTS[state.ctrlPage.variantOverride] && PilotData.CONTROLLER_LAYOUTS[state.ctrlPage.variantOverride].systemId === sysId
        ? state.ctrlPage.variantOverride
        : sys.controllerLayout;
      const layout = PilotData.CONTROLLER_LAYOUTS[layoutId] || PilotData.CONTROLLER_LAYOUTS.snes;
      const profiles = state.profiles[sysId] || [{ name: "Default", isDefault: true, bindings: {}, keys: {} }];
      const curProf = profiles.find(p => p.name === state.ctrlPage.profileName) || profiles.find(p => p.isDefault) || profiles[0];
      const seat = state.ctrlPage.seat || 1;
      const curCtrlId = state.ctrlPage.ctrlId || (layout.controls[0] && layout.controls[0].id) || "South";
      const mapObj = cMode === "pad" ? (curProf.bindings || {}) : (curProf.keys || {});

      const groups = [];
      const seenGrp = new Map();
      layout.controls.forEach(c => {
        if (!seenGrp.has(c.group)) {
          const arr = [];
          seenGrp.set(c.group, arr);
          groups.push([c.group, arr]);
        }
        seenGrp.get(c.group).push(c);
      });

      const hotkeyClashes = new Set(state.hotkeys.map(h => h.key.toLowerCase()));

      inner = `
        <div class="workbench-3col ctrl-map">
          <aside class="wb-pane">
            ${renderControllersSideNav(sub, true)}

            <div class="segmented-toggle" style="width:100%;flex-shrink:0;">
              <button type="button" class="seg-opt clickable ${cMode==='pad'?'active':''}" data-action="set-ctrl-mode" data-mode="pad" style="flex:1;padding:4px 8px;font-size:12px;">Gamepad</button>
              <button type="button" class="seg-opt clickable ${cMode==='key'?'active':''}" data-action="set-ctrl-mode" data-mode="key" style="flex:1;padding:4px 8px;font-size:12px;">Keyboard</button>
            </div>

            <div class="wb-sec-label">Profile (${esc(sys.short)})</div>
            <div style="display:flex;flex-direction:column;gap:3px;flex-shrink:0;">
              ${profiles.map(p => `
                <button type="button" class="sidebar-filter-item clickable ${p.name===curProf.name?'active':''}" data-action="set-ctrl-profile" data-name="${esc(p.name)}" style="padding:5px 10px;font-size:12px;">
                  <span>${esc(p.name)}</span>
                  ${p.isDefault ? `<span style="font-size:10px;opacity:0.8;">● Starts</span>` : ""}
                </button>
              `).join("")}
              <div style="display:flex;gap:5px;margin-top:2px;">
                <button type="button" class="subtab-pill clickable" data-action="new-ctrl-profile" data-system="${sysId}" style="flex:1;padding:4px 6px;font-size:11px;text-align:center;">+ New</button>
                <button type="button" class="subtab-pill clickable" data-action="default-ctrl-profile" data-system="${sysId}" data-name="${esc(curProf.name)}" style="flex:1;padding:4px 6px;font-size:11px;text-align:center;">Default</button>
                ${curProf.name !== "Default" ? `<button type="button" class="subtab-pill clickable" data-action="delete-ctrl-profile-prompt" data-system="${sysId}" data-name="${esc(curProf.name)}" style="padding:4px 8px;font-size:11px;color:#F59E9E;">Del</button>` : ""}
              </div>
            </div>

            ${cMode === "pad" ? `
              <div class="wb-sec-label">Player Seat (Max ${sys.maxPlayers})</div>
              <div style="display:flex;gap:4px;flex-wrap:wrap;">
                ${Array.from({ length: sys.maxPlayers }, (_, i) => i + 1).map(n => `
                  <button type="button" class="subtab-pill clickable ${seat===n?'active':''}" data-action="set-ctrl-seat" data-seat="${n}" style="padding:4px 9px;font-size:11.5px;">P${n}</button>
                `).join("")}
              </div>
            ` : ""}

            <div class="wb-sec-label">All 14 Consoles</div>
            <div class="wb-scroll">
              ${state.systems.map(s => {
                const cnt = (PilotData.CONTROLLER_LAYOUTS[s.controllerLayout] || { controls: [] }).controls.length;
                return `
                  <button type="button" class="sidebar-filter-item clickable ${s.id===sysId?'active':''}" data-action="set-ctrl-console" data-system="${s.id}" style="padding:5px 9px;font-size:12px;">
                    <span style="display:flex;align-items:center;gap:7px;">${PilotArt.planetSphere(s.planet, 13)}<span>${esc(s.short)}</span></span>
                    <span class="mono" style="font-size:11px;opacity:0.75;">${cnt}</span>
                  </button>
                `;
              }).join("")}
            </div>
          </aside>

          <section class="wb-pane" style="align-items:center;justify-content:space-between;">
            <div style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div>
                <h2 style="font-size:20px;font-weight:700;">${esc(layout.name)}</h2>
                <div style="font-size:12px;color:var(--muted);">${cMode === "pad" ? `Player ${seat} · Profile: ${esc(curProf.name)}` : `Keyboard Map · Shared across seats`} · ${layout.controls.length} Inputs</div>
              </div>
              ${layout.variants ? `
                <div class="segmented-toggle">
                  ${layout.variants.map(v => `<button type="button" class="seg-opt clickable ${layout.id===v?'active':''}" data-action="set-ctrl-variant" data-variant="${v}" style="padding:4px 10px;font-size:11.5px;">${v.includes('ds') ? 'DualShock' : v === 'md6' ? '6-Btn' : v === 'md3' ? '3-Btn' : 'Digital'}</button>`).join("")}
                </div>
              ` : ""}
            </div>

            ${PilotArt.renderConsoleController(layout.id, { width: 510, height: 340, focused: curCtrlId, boundMap: mapObj })}

            <div style="width:100%;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--dim);">
              <span>Click any button on the console or list to focus & rebind</span>
              <span class="badge-pill badge-neutral" style="font-size:10.5px;">${esc(state.settings.ControllerType)} Prompts</span>
            </div>
          </section>

          <aside class="wb-pane">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <h3 style="font-size:16px;font-weight:700;">All ${layout.controls.length} Controls</h3>
              <div style="display:flex;gap:6px;">
                <button type="button" class="btn-pill primary sm clickable" data-action="start-bind-wizard" data-system="${sysId}" style="height:30px;font-size:11.5px;padding:0 11px;">Step-Through</button>
                <button type="button" class="btn-pill danger sm clickable" data-action="reset-console-bindings-prompt" data-system="${sysId}" style="height:30px;font-size:11.5px;padding:0 10px;">Reset All</button>
              </div>
            </div>
            <div class="wb-scroll">
              ${groups.map(([gName, ctrls]) => `
                <div class="wb-sec-label" style="margin-top:4px;">${esc(gName)}</div>
                ${ctrls.map(c => {
                  const isFoc = c.id === curCtrlId;
                  const listening = state.rebindListen && state.rebindListen.region === c.id;
                  const boundVal = mapObj[c.id] || (cMode === "pad" ? c.canonPad : c.canonKey) || "Unbound";
                  const clashes = cMode === "key" && hotkeyClashes.has(String(boundVal).toLowerCase());
                  return `
                    <div class="set2-row clickable ${isFoc ? 'focused' : ''}" data-focus="bind-${c.id}" data-action="focus-ctrl-row" data-ctrl-id="${esc(c.id)}" style="padding:7px 10px;">
                      <div style="min-width:0;flex:1;">
                        <div style="font-size:13.5px;font-weight:600;color:var(--ink);">${esc(c.label)}</div>
                        <div style="font-size:11px;color:${clashes ? '#F7CA7E' : 'var(--dim)'};">${clashes ? "⚠ Clashes with global Hotkey" : `${esc(sys.short)} · ${esc(c.id)}`}</div>
                      </div>
                      <span class="badge-pill ${listening ? 'badge-rose' : boundVal === 'Unbound' ? 'badge-neutral' : 'badge-corona'}" style="font-size:11px;padding:3px 9px;">${listening ? "Press Input…" : esc(boundVal)}</span>
                      <button type="button" class="btn-pill secondary sm clickable" data-action="start-rebind" data-kind="${cMode}" data-region="${esc(c.id)}" style="height:28px;font-size:11px;padding:0 9px;">Rebind</button>
                      <button type="button" class="subtab-pill clickable" data-action="clear-single-ctrl" data-kind="${cMode}" data-region="${esc(c.id)}" title="Unbind" style="padding:3px 7px;font-size:11px;">✕</button>
                    </div>
                  `;
                }).join("")}
              `).join("")}
            </div>
          </aside>
        </div>
      `;
    } else if (sub === "hotkeys") {
      const boundKeysSet = new Set();
      Object.values(state.profiles).forEach(plist => plist.forEach(p => Object.values(p.keys || {}).forEach(k => boundKeysSet.add(String(k).toLowerCase()))));
      inner = `
        <div class="workbench-3col ctrl-sub">
          <aside class="wb-pane">
            ${renderControllersSideNav(sub, false)}
            ${subRailSummary}
          </aside>
          <div class="wb-pane">
            <div class="set2-pane-head">
              <div><h1 style="font-size:24px;font-weight:700;">Global Hotkeys & Pad Chords</h1><p style="font-size:13px;color:var(--muted);">Held vs edge-triggered shortcuts active during play. Click a key to rebind or cycle Guide chord.</p></div>
              <button type="button" class="btn-pill danger sm clickable" data-action="reset-hotkeys-prompt" style="height:34px;font-size:12px;">Reset Hotkeys</button>
            </div>
            <div class="wb-scroll">
              ${state.hotkeys.map((hk, i) => {
                const listen = state.rebindListen && state.rebindListen.hotkeyId === hk.id;
                const clash = boundKeysSet.has(hk.key.toLowerCase());
                return `
                  <div class="set2-row clickable" data-focus="hk-${hk.id}" ${i===0?'data-focus-default="true"':''}>
                    <div>
                      <div style="font-weight:600;">${esc(hk.label)} <span class="badge-pill badge-neutral" style="font-size:10px;padding:1px 6px;margin-left:5px;">${esc(hk.mode)}</span></div>
                      ${clash ? `<div style="font-size:11px;color:#F7CA7E;">⚠ Key also used in a console Keyboard Map</div>` : ""}
                    </div>
                    <div style="display:flex;gap:8px;align-items:center;">
                      <button type="button" class="btn-pill secondary sm clickable" data-action="start-hotkey-rebind" data-hotkey="${hk.id}" style="height:30px;font-size:12px;padding:0 11px;">Key: <strong class="mono" style="margin-left:4px;">${listen ? "Press Key…" : esc(hk.key)}</strong></button>
                      <button type="button" class="subtab-pill clickable" data-action="cycle-hotkey-chord" data-hotkey="${hk.id}" style="font-size:12px;">Chord: ${esc(hk.pad)}</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
          <aside class="wb-pane">
            <span class="badge-pill badge-corona" style="align-self:flex-start;">GUIDE CHORD REFERENCE</span>
            <h3 style="font-size:20px;font-weight:700;">Held vs Edge Shortcuts</h3>
            <p style="font-size:13.5px;color:var(--muted);line-height:1.5;">Fast Forward and Rewind act while held; Save, Load, Pause, Screenshot, and Frame Advance trigger cleanly on edge press.</p>
            <div style="padding:12px;border-radius:12px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:12.5px;display:flex;flex-direction:column;gap:5px;">
              <div><strong>Guide + Up</strong> — Quick Save State</div>
              <div><strong>Guide + Down</strong> — Quick Load State</div>
              <div><strong>Guide + R1</strong> — Capture Screenshot</div>
              <div><strong>Guide Chords Setting</strong> — ${esc(state.settings.GuideChords)}</div>
            </div>
          </aside>
        </div>
      `;
    } else if (sub === "tester") {
      const dz = Number(state.settings.StickDeadzone || 0.5);
      const t = state.tester;
      const rumbleOn = !!state.settings.Rumble;
      const g = glyphs;
      inner = `
        <div class="workbench-3col ctrl-sub">
          <aside class="wb-pane">
            ${renderControllersSideNav(sub, false)}
            ${subRailSummary}
          </aside>
          <div class="wb-pane" style="align-items:center;justify-content:space-between;">
            <div style="width:100%;display:flex;justify-content:space-between;align-items:center;">
              <div>
                <h2 style="font-size:22px;font-weight:700;">Input & Rumble Tester</h2>
                <div style="font-size:12.5px;color:var(--muted);">${state.pad.connected ? `${state.pad.count} Connected (${state.pad.type})` : "Connect a gamepad or press keyboard keys"}</div>
              </div>
              <button type="button" class="subtab-pill clickable" data-action="step-tester-seat">Testing: <strong>Player ${t.seat || 1}</strong></button>
            </div>
            <div id="tester-svg-host" style="width:100%;">${PilotArt.renderGamepad({ width: 530, height: 320, held: t.held, lx: t.lx, ly: t.ly, rx: t.rx, ry: t.ry, labels: { north: g.northRaw, east: g.eastRaw, south: g.southRaw, west: g.westRaw, l1: g.l1, r1: g.r1, l2: g.l2, r2: g.r2 } })}</div>
            <div style="width:100%;padding:10px 14px;border-radius:12px;background:var(--surface-raised);border:1px solid var(--line-soft);">
              <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:5px;"><span>Hold B / East for 1s (or Esc) to Exit Safely</span><span class="mono" id="tester-hold-label">${Math.round(t.holdPct || 0)}%</span></div>
              <div style="height:6px;border-radius:999px;background:rgba(255,255,255,0.12);overflow:hidden;"><div id="tester-hold-bar" style="height:100%;width:${t.holdPct || 0}%;background:var(--corona);"></div></div>
            </div>
          </div>
          <aside class="wb-pane">
            <div class="wb-sec-label">Live Vector Scopes & Triggers</div>
            <div id="tester-scopes" style="display:flex;flex-direction:column;gap:8px;">
              ${PilotArt.renderStickScope(t.lx, t.ly, dz, "Left Stick")}
              ${PilotArt.renderStickScope(t.rx, t.ry, dz, "Right Stick")}
            </div>
            <div class="wb-sec-label" style="margin-top:4px;">Digital Switch Matrix</div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;" id="tester-switches">
              ${["South","East","West","North","L1","R1","L2","R2","L3","R3","Start","Select"].map(b => {
                const on = t.held.includes(b);
                return `<div class="fact-chip" style="text-align:center;font-size:11px;${on?'background:var(--success);color:#07080F;font-weight:700;':''}">${b}</div>`;
              }).join("")}
            </div>
            <div class="wb-sec-label" style="margin-top:4px;">Haptic Motors <span class="badge-pill badge-warn" style="font-size:9.5px;padding:1px 6px;">Planned</span></div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn-pill secondary sm clickable" data-action="test-rumble-motor" data-motor="Strong" ${rumbleOn ? "" : "disabled"} style="flex:1;justify-content:center;${rumbleOn?'':'opacity:0.5;'}">Test Strong Motor</button>
              <button type="button" class="btn-pill secondary sm clickable" data-action="test-rumble-motor" data-motor="Weak" ${rumbleOn ? "" : "disabled"} style="flex:1;justify-content:center;${rumbleOn?'':'opacity:0.5;'}">Test Weak Motor</button>
            </div>
            <div style="font-size:11.5px;color:var(--dim);">${rumbleOn ? "Pulses vibration test on active controller when hardware supports haptics." : "Enable Controller Vibration in Controllers settings to test haptic motors."}</div>
          </aside>
        </div>
      `;
    }

    return `
      ${PilotArt.renderEclipseBackdrop(state, { dimmed: true, accentOverride: "#60A5FA" })}
      <div class="screen-root">
        ${PilotArt.renderHeader({ ...state, route: { ...state.route, breadcrumb: ["Settings & Tools", "Controllers", sub === "players" ? "Players" : sub === "bindings" ? "Mapping" : sub === "hotkeys" ? "Hotkeys" : "Tester"] } })}
        <div class="screen-body"><div class="wb-shell">${inner}</div></div>
        ${PilotArt.renderFooter(state, [
          { key: "CONFIRM", label: sub === "bindings" ? "Rebind / Select" : "Select", primary: true },
          { key: "BACK", label: "Back", action: "back" },
          { key: "LT / RT", label: "Switch Console / View", pill: true }
        ], `<span>Settings & Tools › Controllers · Only entry point for Pad Mapping & Tester</span>`)}
      </div>
    `;
  }

  function renderDisplayRootAside(state) {
    const k = state.settingsFocusKey || "GraphicsConfig.Consoles.PictureShape";
    if (k === "TextSize") {
      return `
        <div>
          <span class="badge-pill badge-rose">INTERFACE TEXT SCALE</span>
          <h3 style="font-size:21px;font-weight:700;margin-top:8px;">Active: ${esc(state.settings.TextSize)}</h3>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${[["default","Default (1.0x)","Sharp desktop & handheld density"],["large","Large (1.09x)","Balanced living-room couch view"],["larger","Larger (1.18x)","Maximum 10-foot legibility"]].map(([sz, lbl, sub]) => `
            <div class="set2-row" style="padding:10px 12px;${state.settings.TextSize===sz?'border-color:var(--corona);':''}">
              <div><div style="font-size:${sz==='larger'?18:sz==='large'?16:14}px;font-weight:700;">${lbl}</div><div style="font-size:11.5px;color:var(--dim);">${sub}</div></div>
              ${state.settings.TextSize===sz?`<span class="badge-pill badge-success" style="font-size:10px;">Active</span>`:""}
            </div>
          `).join("")}
        </div>
      `;
    }
    if (k === "Appearance") {
      const app = state.settings.Appearance;
      const tone = state.lightPreset || "dawn";
      return `
        <div>
          <span class="badge-pill badge-rose">THEME APPEARANCE</span>
          <h3 style="font-size:21px;font-weight:700;margin-top:8px;">${app === 'light' ? (tone === 'dusk' ? 'DUSK (LIGHT)' : 'DAWN (LIGHT)') : esc(app.toUpperCase())}</h3>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
          <button type="button" class="clickable" data-action="set-appearance-preset" data-mode="dark" style="padding:12px;border-radius:12px;background:linear-gradient(180deg,#080C1B,#1E1D44);color:#F4F1EC;border:2px solid ${app!=='light'?'#F6E7D8':'rgba(255,255,255,0.14)'};"><strong>Night</strong><div style="font-size:10.5px;opacity:0.78;margin-top:4px;">Dark Cosmos</div></button>
          <button type="button" class="clickable" data-action="set-appearance-preset" data-mode="light" data-tone="dawn" style="padding:12px;border-radius:12px;background:linear-gradient(180deg,#5B3466,#DF8A7D 65%,#F6C596);color:#FFF9F4;border:2px solid ${app==='light'&&tone==='dawn'?'#2A1D3D':'rgba(255,255,255,0.22)'};"><strong>Dawn</strong><div style="font-size:10.5px;opacity:0.9;margin-top:4px;">Apricot Light</div></button>
          <button type="button" class="clickable" data-action="set-appearance-preset" data-mode="light" data-tone="dusk" style="padding:12px;border-radius:12px;background:linear-gradient(180deg,#301944,#9E4463 65%,#ED9E73);color:#FFF9F4;border:2px solid ${app==='light'&&tone==='dusk'?'#2A1D3D':'rgba(255,255,255,0.22)'};"><strong>Dusk</strong><div style="font-size:10.5px;opacity:0.9;margin-top:4px;">Twilight Light</div></button>
        </div>
        <p style="font-size:13px;color:var(--muted);">Changes apply instantaneously across the Eclipse landscape, UI chrome, and all sub-pages.</p>
      `;
    }
    const shapeLabel = state.settings["GraphicsConfig.Consoles.PictureShape"] === "tv" ? "TV Shape (4:3)" : "Square Pixels";
    return `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <span class="badge-pill badge-rose" style="align-self:flex-start;">LIVE DISPLAY PREVIEW</span>
        <h3 style="font-size:19px;font-weight:700;">${esc(shapeLabel)} · ${esc(state.settings.Appearance.toUpperCase())}</h3>
        ${PilotArt.renderScreenshot(state.games[0], 392, 224, 2, false)}
        <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--muted);">
          <span>Text Size: <strong>${esc(state.settings.TextSize)}</strong></span>
          <span>Motion: <strong>${esc(state.settings.ReducedMotion)}</strong></span>
        </div>
      </div>
      <div style="font-size:12.5px;color:var(--dim);">Geometry, overscan crop, theme appearance, and HUD indicators apply live across screens.</div>
    `;
  }

  function renderAboutSub(state) {
    const totalGames = PilotScreensMain.totalIndexedGames(state);
    return `
      <div class="set2-pane-head">
        <div><h1 style="font-size:26px;font-weight:700;">About EmuSen</h1><p style="font-size:13.5px;color:var(--muted);">Version telemetry, native boundaries, and open-source notices.</p></div>
        <button type="button" class="btn-pill secondary sm clickable" data-action="open-settings-sub" data-sub="">← Settings & Tools</button>
      </div>
      <div class="set2-rows">
        <div class="set2-row"><span>EmuSen Release</span><strong class="mono">0.9.0-stage9</strong></div>
        <div class="set2-row"><span>Native Core ABI (emusen_core.h)</span><span class="badge-pill badge-success mono">v1.19</span></div>
        <div class="set2-row"><span>Platform C ABI (emusen_platform.h)</span><span class="badge-pill badge-success mono">v50</span></div>
        <div class="set2-row"><span>Crystal Frontend API (emusen_crystal.h)</span><span class="badge-pill badge-success mono">v2.1</span></div>
        <div class="set2-row"><span>Theme Schema API</span><span class="badge-pill badge-neutral mono">v1.23</span></div>
        <div class="set2-row"><span>Frontend & Compositor Stack</span><span class="mono">Rust + Qt 6.11 · Wayland · Vulkan</span></div>
        <div class="set2-row"><span>ROM Safety Policy</span><span class="badge-pill badge-success">~/Documents/Roms Read-Only</span></div>
        <div class="set2-row"><div><div style="font-weight:600;">Open Source Licences & Attribution</div><div style="font-size:12px;color:var(--dim);">Serenity CRT, ES-DE Theme Catalog, Libretro & CheatDevicePS2 credits</div></div><span class="badge-pill badge-warn">Viewer [Planned]</span></div>
      </div>
    `;
  }

  function renderSettings(state) {
    const secId = state.route.settingsSection || "controllers";
    const sub = state.route.settingsSub;

    if (secId === "controllers" && sub) return renderControllersWorkspace(state);
    if (secId === "consoles" && sub === "console-page") return renderConsoleSettingsPage(state);

    const activeSec = SECTIONS_META.find(s => s.id === secId) || SECTIONS_META[0];
    let centerHtml = "";
    let asideHtml = "";

    if (secId === "controllers") {
      const pCount = state.playerSlots.filter(s => s.connected).length;
      centerHtml = `
        <div class="set2-pane-head">
          <div><h1 style="font-size:28px;font-weight:700;">Controllers</h1><p style="font-size:13.5px;color:var(--muted);">Seats, unified per-console mapping, hotkeys, and live input testing.</p></div>
        </div>
        <div class="set2-rows">
          ${renderDoorRow("set-players", "Players & Seats (1–8)", "Connected devices, disconnected seat reservation, and port swapping.", `${pCount} Connected`, "open-settings-sub", 'data-sub="players"', "players")}
          ${renderDoorRow("set-bindings", "Button & Key Mapping", "Configure Gamepad buttons, Keyboard keys, and Console Profiles across all 14 systems.", "14 Consoles", "open-settings-sub", 'data-sub="bindings"', "bindings")}
          ${renderDoorRow("set-hotkeys", "Global Hotkeys & Chords", "Fast forward, rewind, save/load states, screenshot, and Guide chords.", "9 Hotkeys", "open-settings-sub", 'data-sub="hotkeys"', "hotkeys")}
          ${renderDoorRow("set-tester", "Input & Rumble Tester", "Live switches, stick deadzone vector scopes, triggers, and motor pulse tests.", "Live Test", "open-settings-sub", 'data-sub="tester"', "tester")}
          ${renderSettingRow(state, "Rumble", "set-rumble")}
          ${renderSettingRow(state, "SwapPadButtons", "set-swap")}
          ${renderSettingRow(state, "GuideChords", "set-chords")}
          ${renderSettingRow(state, "ControllerType", "set-glyphs")}
          ${renderSettingRow(state, "AnalogStickAsDpad", "set-stickdpad")}
          ${renderSettingRow(state, "StickDeadzone", "set-deadzone")}
          ${renderSettingRow(state, "MirrorPlayer1ToPlayer2", "set-mirror")}
          ${renderSettingRow(state, "FirstControllerOnly", "set-p1only")}
          ${renderSettingRow(state, "ControllerNotifications", "set-padnotice")}
          <button type="button" class="set2-row clickable" data-focus="set-resetall" data-action="reset-all-bindings-prompt" style="border-color:rgba(224,108,117,0.4);">
            <div><div style="font-weight:600;color:#F59E9E;">Reset Every Binding</div><div style="font-size:12px;color:var(--dim);">Restore factory console pad, keyboard, and hotkey maps</div></div>
            <span style="color:#F59E9E;font-weight:600;">Reset…</span>
          </button>
        </div>
      `;
      asideHtml = renderControllersRootAside(state);
    } else if (secId === "display") {
      centerHtml = `
        <div class="set2-pane-head">
          <div><h1 style="font-size:28px;font-weight:700;">Display</h1><p style="font-size:13.5px;color:var(--muted);">Picture shape, overscan crop, appearance, text scale, and HUD indicators.</p></div>
        </div>
        <div class="set2-rows">
          ${renderSettingRow(state, "GraphicsConfig.Consoles.PictureShape", "set-shape")}
          ${renderSettingRow(state, "GraphicsConfig.Consoles.Overscan", "set-overscan")}
          ${renderSettingRow(state, "TextSize", "set-textsize")}
          ${renderSettingRow(state, "ReducedMotion", "set-motion")}
          ${renderSettingRow(state, "StartupSplash", "set-splash")}
          ${renderSettingRow(state, "Appearance", "set-appearance")}
          ${renderSettingRow(state, "PlayVideos", "set-playvideos")}
          ${renderSettingRow(state, "GraphicsConfig.SyncToDisplay", "set-sync")}
          ${renderSettingRow(state, "ShowStatusBar", "set-statusbar")}
          ${renderSettingRow(state, "ShowStatusText", "set-statustext")}
          ${renderSettingRow(state, "ShowFpsBar", "set-fps")}
        </div>
      `;
      asideHtml = renderDisplayRootAside(state);
    } else if (secId === "sound") {
      if (sub === "output") {
        const devices = PilotData.SETTING_DEFS.SoundOutputDevice.choices;
        centerHtml = `
          <div class="set2-pane-head">
            <div><h1 style="font-size:26px;font-weight:700;">Audio Output Device</h1><p style="font-size:13.5px;color:var(--muted);">Disconnected devices fall back cleanly to System default.</p></div>
            <button type="button" class="btn-pill secondary sm clickable" data-action="open-settings-sub" data-sub="">Back</button>
          </div>
          <div class="set2-rows">
            ${devices.map((dev, i) => `
              <button type="button" class="set2-row clickable ${state.settings.SoundOutputDevice===dev?'focused':''}" data-focus="snd-dev-${i}" data-action="select-sound-device" data-device="${esc(dev)}">
                <span style="font-weight:600;">${esc(dev)}</span>
                ${state.settings.SoundOutputDevice === dev ? `<span class="badge-pill badge-success">Active</span>` : `<span style="color:var(--dim);">Select</span>`}
              </button>
            `).join("")}
          </div>
        `;
        asideHtml = `
          <div><span class="badge-pill badge-corona">AUDIO PIPELINE</span><h3 style="font-size:20px;font-weight:700;margin-top:8px;">${esc(state.settings.SoundOutputDevice)}</h3></div>
          <div style="padding:12px;border-radius:12px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:12.5px;display:flex;flex-direction:column;gap:5px;">
            <div><strong>Menu Cues:</strong> 48 kHz Dedicated Stream</div>
            <div><strong>Display Resampler:</strong> DynamicRateControl ±0.5%</div>
            <div><strong>Hot-Unplug Policy:</strong> Fallback to System default</div>
          </div>
          <button type="button" class="btn-pill primary sm clickable" data-action="test-sound-cue" style="margin-top:auto;justify-content:center;">Play Test Cue [Planned]</button>
        `;
      } else {
        const isNavFocus = state.settingsFocusKey === "BigPictureInterface.NavigationVolume" || state.settingsFocusKey === "NavigationSounds";
        const pct = isNavFocus ? Number(state.settings["BigPictureInterface.NavigationVolume"] || 60) : Math.round(Number(state.settings.Volume || 1) * 100);
        centerHtml = `
          <div class="set2-pane-head"><div><h1 style="font-size:28px;font-weight:700;">Sound</h1><p style="font-size:13.5px;color:var(--muted);">Independent game audio, UI cues, and output sink selection.</p></div></div>
          <div class="set2-rows">
            ${renderSettingRow(state, "Volume", "set-vol")}
            ${renderSettingRow(state, "NavigationSounds", "set-navsnd")}
            ${renderSettingRow(state, "BigPictureInterface.NavigationVolume", "set-navvol")}
            ${renderSettingRow(state, "SoundOutputDevice", "set-outdev")}
          </div>
        `;
        asideHtml = `
          <div><span class="badge-pill badge-corona">${isNavFocus ? "NAVIGATION VOLUME" : "GAME VOLUME"}</span></div>
          ${PilotArt.renderMeter(pct, `${pct}%`, isNavFocus ? "Menu Audio Cues" : "Master Game Audio", 220)}
          <div style="font-size:13px;color:var(--muted);text-align:center;">Active Sink: <strong>${esc(state.settings.SoundOutputDevice)}</strong> · Sync: ${state.settings["GraphicsConfig.SyncToDisplay"] ? "±0.5% Active" : "Fixed"}</div>
        `;
      }
    } else if (secId === "consoles") {
      const cf = state.consolesFilter || "all"; // all | with-games
      const maker = state.consolesMaker || "All";
      const shownSys = state.systems.filter(s => {
        if (cf === "with-games" && !state.games.some(g => g.systemId === s.id)) return false;
        if (maker !== "All" && s.maker !== maker) return false;
        return true;
      });
      const focusSys = state.systems.find(s => s.id === (state.route.consoleFocusId || "snes")) || state.systems[0];
      const missBios = focusSys.firmware.some(f => f.required && f.status === "Missing required");
      centerHtml = `
        <div class="set2-pane-head" style="flex-wrap:wrap;gap:8px;">
          <div><h1 style="font-size:28px;font-weight:700;">Consoles (${shownSys.length})</h1><p style="font-size:13px;color:var(--muted);">Configure per-console default Core, BIOS/firmware, and Memory Cards.</p></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="subtab-pill clickable ${cf==='all'?'active':''}" data-action="set-consoles-filter" data-filter="all" style="padding:5px 10px;font-size:11.5px;">All (${state.systems.length})</button>
            <button type="button" class="subtab-pill clickable ${cf==='with-games'?'active':''}" data-action="set-consoles-filter" data-filter="with-games" style="padding:5px 10px;font-size:11.5px;">With Games</button>
            ${["All","Nintendo","Sony","Sega"].map(m => `<button type="button" class="subtab-pill clickable ${maker===m?'active':''}" data-action="set-consoles-maker" data-maker="${m}" style="padding:5px 10px;font-size:11.5px;">${m}</button>`).join("")}
          </div>
        </div>
        <div class="consoles-grid">
          ${shownSys.map((s, idx) => `
            <button type="button" class="console-card clickable ${s.id===focusSys.id?'focused':''}" data-focus="con-${s.id}" ${idx===0?'data-focus-default="true"':''} data-onfocus-action="focus-console-tile" data-system="${s.id}" data-action="open-console-settings">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="display:flex;align-items:center;gap:10px;">
                  ${PilotArt.planetSphere(s.planet, 26)}
                  <div><div style="font-size:16px;font-weight:700;color:var(--ink);">${esc(s.short)}</div><div style="font-size:11.5px;color:var(--dim);">${esc(s.maker)} · ${s.gameCount}</div></div>
                </div>
                <span class="badge-pill badge-neutral" style="font-size:10.5px;">${PilotArt.coreWithSymbol(s.defaultCore, 12)}</span>
              </div>
              <div style="font-size:11.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(s.name)}</div>
            </button>
          `).join("")}
        </div>
      `;
      asideHtml = `
        <div style="display:flex;align-items:center;gap:12px;">
          ${PilotArt.planetSphere(focusSys.planet, 38)}
          <div>
            <div style="font-size:11.5px;color:var(--dim);font-weight:700;letter-spacing:0.08em;">${esc(focusSys.maker.toUpperCase())} · ${focusSys.releaseYear}</div>
            <h3 style="font-size:21px;font-weight:700;">${esc(focusSys.name)}</h3>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:7px;font-size:13px;">
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Active Core</span><strong>${PilotArt.coreWithSymbol(focusSys.defaultCore, 13)}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Display Hardware</span><span>${focusSys.isTv ? "Television (4:3 / 16:9 · Overscan)" : "Handheld Console"}</span></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Save Media</span><span>${esc(focusSys.saveMedia || "Cartridge Battery")}</span></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--dim);">Firmware Health</span><span style="color:${missBios?'#F7CA7E':'var(--success)'};">${missBios ? "Missing Required" : focusSys.firmware.length ? "Ready / Open" : "None Needed"}</span></div>
        </div>
        <button type="button" class="btn-pill primary sm clickable" data-action="open-console-settings" data-system="${focusSys.id}" style="margin-top:auto;justify-content:center;">Configure ${esc(focusSys.short)} ›</button>
      `;
    } else if (secId === "library") {
      if (sub === "collections") {
        centerHtml = `
          <div class="set2-pane-head"><div><h1 style="font-size:26px;font-weight:700;">Collections Settings</h1></div><button type="button" class="btn-pill secondary sm clickable" data-action="open-settings-sub" data-sub="">Back</button></div>
          <div class="set2-rows">
            ${renderSettingRow(state, "BigPictureCollections.DefaultSortOrder", "cs-sort")}
            ${renderSettingRow(state, "BigPictureCollections.FavoritesFirst", "cs-fav1")}
            ${renderSettingRow(state, "BigPictureCollections.FavoritesFirstCustom", "cs-fav2")}
            ${renderSettingRow(state, "BigPictureCollections.GroupCustomCollections", "cs-grp")}
            ${renderSettingRow(state, "BigPictureCollections.StarsCustom", "cs-star")}
            ${renderSettingRow(state, "BigPictureCollections.FoldersOnTop", "cs-fold")}
            ${renderSettingRow(state, "BigPictureCollections.RandomEntryButton", "cs-rnd")}
          </div>
        `;
        asideHtml = `
          <div><span class="badge-pill badge-rose">LIVE LIST OUTPUT SAMPLE</span><h3 style="font-size:19px;font-weight:700;margin-top:8px;">${esc(state.settings["BigPictureCollections.DefaultSortOrder"])}</h3></div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${state.games.slice(0, 4).map(g => `
              <div class="set2-row" style="padding:8px 11px;">
                <span style="font-size:13px;font-weight:600;">${esc(g.title)}</span>
                <span>${g.fav && state.settings["BigPictureCollections.StarsCustom"] ? "♥" : esc(g.consoleShort)}</span>
              </div>
            `).join("")}
          </div>
        `;
      } else if (sub === "viewer") {
        const hp = state.settings["BigPictureInterface.MediaViewerHelpPrompts"];
        const showType = state.settings["BigPictureInterface.MediaViewerShowTypes"];
        const blur = state.settings["BigPictureInterface.MediaViewerVideoBlur"];
        centerHtml = `
          <div class="set2-pane-head"><div><h1 style="font-size:26px;font-weight:700;">Media Viewer</h1></div><button type="button" class="btn-pill secondary sm clickable" data-action="open-settings-sub" data-sub="">Back</button></div>
          <div class="set2-rows">
            ${renderSettingRow(state, "BigPictureInterface.MediaViewerHelpPrompts", "mv-hp")}
            ${renderSettingRow(state, "BigPictureInterface.MediaViewerShowTypes", "mv-st")}
            ${renderSettingRow(state, "BigPictureInterface.MediaViewerKeepVideoRunning", "mv-kv")}
            ${renderSettingRow(state, "BigPictureInterface.MediaViewerStretchVideos", "mv-sv")}
            ${renderSettingRow(state, "BigPictureInterface.MediaViewerVideoBlur", "mv-vb")}
            ${renderSettingRow(state, "BigPictureInterface.MediaViewerVideoAudio", "mv-va")}
          </div>
        `;
        asideHtml = `
          <div><span class="badge-pill badge-corona">LIVE VIEWER STAGE PREVIEW</span></div>
          <div style="height:220px;border-radius:12px;background:#040509;border:1.5px solid var(--line);padding:10px;display:flex;flex-direction:column;justify-content:space-between;">
            ${hp === "top" ? `<div style="font-size:10.5px;color:#B9BED0;display:flex;justify-content:space-between;"><span>[LT/RT] Next</span>${showType ? '<span style="color:var(--corona);">BOX COVER</span>' : ''}<span>[B] Back</span></div>` : "<div></div>"}
            <div style="flex:1;margin:6px 0;border-radius:8px;overflow:hidden;${blur ? 'filter:blur(0.8px);' : ''}">${PilotArt.renderScreenshot(state.games[0], 360, 140, 1, true)}</div>
            ${hp === "bottom" ? `<div style="font-size:10.5px;color:#B9BED0;display:flex;justify-content:space-between;"><span>[LT/RT] Next</span>${showType ? '<span style="color:var(--corona);">BOX COVER</span>' : ''}<span>[B] Back</span></div>` : "<div></div>"}
          </div>
          <div style="font-size:12px;color:var(--muted);">Help bar: <strong>${esc(hp)}</strong> · Soften video blur: <strong>${blur ? "On" : "Off"}</strong></div>
        `;
      } else {
        const lastGame = [...state.games].sort((a, b) => (b.lastPlayedTs || 0) - (a.lastPlayedTs || 0))[0] || state.games[0];
        const fk = state.settingsFocusKey || "romdir";
        centerHtml = `
          <div class="set2-pane-head"><div><h1 style="font-size:28px;font-weight:700;">Library, Media & Themes</h1><p style="font-size:13.5px;color:var(--muted);">Read-only ROM directories, themes, collections, and media viewer options.</p></div></div>
          <div class="set2-rows">
            ${renderDoorRow("lib-rom", "ROM Folder (Read-Only)", state.settings["AppSettings.RomDirectory"], `${PilotScreensMain.totalIndexedGames(state).toLocaleString()} Games`, "pick-folder-modal", 'data-key="AppSettings.RomDirectory" data-title="ROM Library Folder"', "romdir")}
            ${renderDoorRow("lib-art", "Artwork Folder", state.settings["AppSettings.ArtworkDirectory"] || "EmuSen Default Folder", "Browse", "pick-folder-modal", 'data-key="AppSettings.ArtworkDirectory" data-title="Artwork Cache Folder"', "artdir")}
            ${renderDoorRow("lib-esart", "ES-DE Downloaded Media", state.settings["AppSettings.EsdeMediaDirectory"], "Read-Only Share", "pick-folder-modal", 'data-key="AppSettings.EsdeMediaDirectory" data-title="ES-DE Shared Media Folder"', "esartdir")}
            ${renderDoorRow("lib-estheme", "External Theme Folder", state.settings["AppSettings.BigPictureTheme"] || "Built-in + User Themes", "Browse", "pick-folder-modal", 'data-key="AppSettings.BigPictureTheme" data-title="External Themes Folder"', "themedir")}
            ${renderDoorRow("lib-themes", "Themes & ES-DE Suite", "Live visual theme previewer, 6 ES-DE axes, and Splash pool.", state.settings["AppSettings.EmuSenTheme"], "open-tool", 'data-tool="themes"')}
            ${renderDoorRow("lib-col", "Collections Settings", "Sorting, favorites-first, and thumbstick random jump.", "Configure", "open-settings-sub", 'data-sub="collections"')}
            ${renderSettingRow(state, "ShowHiddenGames", "lib-hidden")}
            ${renderDoorRow("lib-cheats", `Quick Cheats (${lastGame.title.split(':')[0]})`, "Jump directly to the most recently played game's cheat codes.", `${lastGame.cheats.length} Codes`, "open-tool", `data-tool="cheats" data-game="${lastGame.id}"`)}
            ${renderDoorRow("lib-mv", "Media Viewer Options", "Help prompt bar, video audio, blur softening, and stretching.", "6 Options", "open-settings-sub", 'data-sub="viewer"')}
          </div>
        `;
        const pathVal = fk === "artdir" ? (state.settings["AppSettings.ArtworkDirectory"] || "~/.local/share/emusen/artwork")
          : fk === "esartdir" ? state.settings["AppSettings.EsdeMediaDirectory"]
          : fk === "themedir" ? (state.settings["AppSettings.BigPictureTheme"] || "~/.local/share/emusen/Themes")
          : state.settings["AppSettings.RomDirectory"];
        asideHtml = `
          <div><span class="badge-pill badge-success">FOLDER INSPECTOR</span><h3 style="font-size:20px;font-weight:700;margin-top:8px;">Read-Only ROM Safety</h3></div>
          <div style="padding:11px 12px;border-radius:11px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:12px;">
            <div style="color:var(--dim);">Focused Folder Path</div>
            <div class="mono" style="margin-top:4px;word-break:break-all;color:var(--corona);">${esc(pathVal)}</div>
          </div>
          <p style="font-size:13px;color:var(--muted);">EmuSen never modifies, renames, or deletes files inside your ROM or shared ES-DE media folders.</p>
          <div style="display:flex;gap:8px;margin-top:auto;">
            <button type="button" class="btn-pill secondary sm clickable" data-action="notice-open-folder" data-path="${esc(pathVal)}" style="flex:1;justify-content:center;">Open Folder</button>
          </div>
        `;
      }
    } else if (secId === "emusen") {
      if (sub === "about") {
        centerHtml = renderAboutSub(state);
        asideHtml = `
          <div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;margin:auto 0;">
            ${PilotArt.crescentSvg(84)}
            <h2 style="font-size:28px;font-weight:700;letter-spacing:0.12em;">EMUSEN</h2>
            <p style="font-size:13.5px;color:var(--muted);line-height:1.5;">${state.systems.length} Active Systems · 8 Native + 10 Libretro Cores · Two Faces Architecture · 65 Verified Settings Keys</p>
          </div>
        `;
      } else if (sub === "saves") {
        centerHtml = `
          <div class="set2-pane-head"><div><h1 style="font-size:26px;font-weight:700;">Saves & States</h1><p style="font-size:13.5px;color:var(--muted);">Auto-resume prompt behavior and idle session tracking caps.</p></div><button type="button" class="btn-pill secondary sm clickable" data-action="open-settings-sub" data-sub="">Back</button></div>
          <div class="set2-rows">
            ${renderSettingRow(state, "ResumeOnLaunch", "sv-res")}
            ${renderSettingRow(state, "MaxPlayTimeTracking", "sv-max")}
          </div>
        `;
        asideHtml = `
          <div><span class="badge-pill badge-success">SAVE & REWIND TELEMETRY</span><h3 style="font-size:20px;font-weight:700;margin-top:8px;">Protected Save Storage</h3></div>
          <div style="padding:11px 12px;border-radius:11px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:12px;display:flex;flex-direction:column;gap:5px;">
            <div><strong>Rewind Ring:</strong> 4-frame interval · 96 MiB delta · 32 MiB Moments</div>
            <div><strong>Categories:</strong> Battery (.srm), Memory Cards, Slots 1–8, Slot 0 Auto-Save</div>
            <div><strong>Patch Isolation:</strong> Automatic <span class="mono">.patched-&lt;8hex&gt;</span> separation</div>
          </div>
          <button type="button" class="btn-pill secondary sm clickable" data-action="notice-open-folder" data-path="~/.local/share/emusen/saves" style="margin-top:auto;justify-content:center;">Open Saves Folder</button>
        `;
      } else {
        centerHtml = `
          <div class="set2-pane-head"><div><h1 style="font-size:28px;font-weight:700;">EmuSen</h1><p style="font-size:13.5px;color:var(--muted);">Startup behavior, saves & states, and build diagnostics.</p></div></div>
          <div class="set2-rows">
            ${renderSettingRow(state, "BigScreen", "emu-big")}
            ${renderSettingRow(state, "PauseInBackground", "emu-pause")}
            ${renderDoorRow("emu-saves", "Saves & States", "Auto-resume behavior, rewind ring buffer telemetry, and session cap.", state.settings.ResumeOnLaunch, "open-settings-sub", 'data-sub="saves"')}
            ${renderDoorRow("emu-about", "About EmuSen", "Release build, Core ABI v1.19, Platform C ABI v50, Crystal v2.1, and licences.", "0.9.0-stage9", "open-settings-sub", 'data-sub="about"')}
          </div>
        `;
        asideHtml = `
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${PilotArt.crescentSvg(56)}
            <h3 style="font-size:22px;font-weight:700;">Eclipse 2.0 Pilot</h3>
            <p style="font-size:13.5px;color:var(--muted);line-height:1.5;">Pure Rust cores & Platform ABI paired with Qt 6.11 Wayland Big Picture. Open <strong>About EmuSen</strong> for complete build hashes & ABI versions.</p>
          </div>
        `;
      }
    } else if (secId === "tools") {
      const tp = renderToolsHubPane(state);
      centerHtml = tp.centerHtml;
      asideHtml = tp.asideHtml;
    }

    return `
      ${PilotArt.renderEclipseBackdrop(state, { dimmed: true, accentOverride: activeSec.accent })}
      <div class="screen-root">
        ${PilotArt.renderHeader(sub ? { ...state, route: { ...state.route, breadcrumb: ["Settings & Tools", activeSec.name, sub] } } : state)}
        <div class="screen-body">
          <div class="set2-main">
            <nav class="set2-rail">
              <div style="font-size:11.5px;font-weight:700;letter-spacing:0.12em;color:var(--dim);padding:6px 12px;">SETTINGS & TOOLS</div>
              ${SECTIONS_META.map(sec => `
                <button type="button" class="set2-sec clickable ${sec.id===secId?'active':''}" data-action="set-settings-section" data-section="${sec.id}">
                  <div style="display:flex;align-items:center;gap:10px;">
                    <span style="width:9px;height:9px;border-radius:50%;background:${sec.id===secId?'var(--corona-ink)':sec.accent};"></span>
                    <div style="font-size:16px;font-weight:600;">${esc(sec.name)}</div>
                  </div>
                  <div style="font-size:11.5px;opacity:0.78;padding-left:19px;">${esc(sec.desc)}</div>
                </button>
              `).join("")}
              <div style="margin-top:auto;padding:12px;border-radius:12px;background:var(--surface-raised);border:1px solid var(--line-soft);font-size:12px;">
                <div style="display:flex;justify-content:space-between;"><strong style="color:var(--ink);">Legion Go S</strong><span style="color:var(--success);">Wayland</span></div>
                <div style="color:var(--dim);margin-top:3px;">1920×1200 / 1080 · Vulkan</div>
              </div>
            </nav>
            <section class="set2-pane">${centerHtml}</section>
            <aside class="set2-aside">${asideHtml}</aside>
          </div>
        </div>
        ${PilotArt.renderFooter(state, [
          { key: "CONFIRM", label: "Change / Open", primary: true },
          { key: "LT / RT", label: "Next Section", pill: true },
          { key: "BACK", label: "Back", action: "back" }
        ], `<span>7 Sections · Tools List Inside · ${Object.keys(PilotData.DEFAULT_SETTINGS).length} Schema Settings</span>`)}
      </div>
    `;
  }

  // PER-CONSOLE SETTINGS PAGE (System capability aware: LCD on GB/GBC vs CRT/Overscan on TVs, inline Firmware & Cards!)
  function renderConsoleSettingsPage(state) {
    const sys = state.systems.find(s => s.id === state.route.consoleId) || state.systems[0];
    const cs = state.consoleSettings[sys.id] || { core: sys.defaultCore, crt: "Balanced", overscan: "off", shape: "tv", lcd: "Classic Olive", crop: { left: 0, right: 0, top: 0, bottom: 0 } };
    const activeCoreObj = sys.cores.find(c => c.name === cs.core) || sys.cores[0];
    const sub = state.route.consoleSub || "";
    const openPolicy = state.firmwareOpenPolicy || "Auto";

    let content = "";
    if (!sub) {
      content = `
        <div class="set2-main-2col">
          <div class="set2-pane">
            <div class="set2-pane-head">
              <div style="display:flex;align-items:center;gap:14px;">
                ${PilotArt.planetSphere(sys.planet, 38)}
                <div><h1 style="font-size:26px;font-weight:700;">${esc(sys.name)}</h1><p style="font-size:13px;color:var(--muted);">Per-console defaults inherited by every ${esc(sys.short)} game unless overridden.</p></div>
              </div>
              <button type="button" class="btn-pill secondary sm clickable" data-action="open-settings-sub" data-sub="">← Consoles</button>
            </div>
            <div class="set2-rows">
              ${renderDoorRow("cp-core", "1 · Emulator Core", "Default native or hosted Libretro core", cs.core, "set-console-sub", 'data-sub="core"')}
              ${renderDoorRow("cp-fw", "2 · Firmware / BIOS", "Inspect BIOS hashes, open replacement policy & folder", sys.firmware.length ? `${sys.firmware.length} File(s)` : "None Needed", "set-console-sub", 'data-sub="firmware"')}
              ${sys.saveMedia ? renderDoorRow("cp-cards", "3 · Memory Cards", sys.saveNote, sys.saveMediaLabel || sys.saveMedia, "set-console-sub", 'data-sub="cards"') : `<div class="set2-row"><div><div style="font-weight:600;">3 · Save Media</div><div style="font-size:12px;color:var(--dim);">${esc(sys.saveNote)}</div></div><span class="badge-pill badge-neutral">Cartridge Battery</span></div>`}
              ${(activeCoreObj.options || []).map((opt, idx) => {
                const val = state.coreOptions[opt.key] ?? opt.default;
                return opt.kind === "switch"
                  ? `<button type="button" class="set2-row clickable" data-action="toggle-core-opt" data-opt="${opt.key}"><div><div style="font-weight:600;">${4+idx} · ${esc(opt.label)}</div><div style="font-size:12px;color:var(--dim);">${esc(opt.hint)}</div></div><div class="set2-toggle ${val==='true'?'on':'off'}"><div class="set2-toggle-knob"></div></div></button>`
                  : `<button type="button" class="set2-row clickable" data-action="step-core-opt" data-opt="${opt.key}" data-choices="${esc(opt.choices.join('|'))}"><div><div style="font-weight:600;">${4+idx} · ${esc(opt.label)}</div><div style="font-size:12px;color:var(--dim);">${esc(opt.hint)}</div></div><div class="set2-step"><span>◀</span><span>${esc(val)}</span><span>▶</span></div></button>`;
              }).join("")}
              ${sys.isTv ? `
                <button type="button" class="set2-row clickable" data-action="step-console-overscan" data-system="${sys.id}">
                  <div><div style="font-weight:600;">Crop Overscan</div><div style="font-size:12px;color:var(--dim);">Whole picture, TV overscan, or custom edges</div></div>
                  <div class="set2-step"><span>◀</span><span>${esc(cs.overscan)}</span><span>▶</span></div>
                </button>
                ${renderDoorRow("cp-crop", "Custom Overscan Edges", "Fine-tune pixel crop per edge", `L${cs.crop.left}/R${cs.crop.right}/T${cs.crop.top}/B${cs.crop.bottom}`, "set-console-sub", 'data-sub="crop"')}
              ` : ``}
              <button type="button" class="set2-row clickable" data-action="step-console-shape" data-system="${sys.id}">
                <div><div style="font-weight:600;">Picture Shape</div><div style="font-size:12px;color:var(--dim);">TV 4:3 shape or Square pixels</div></div>
                <div class="set2-step"><span>◀</span><span>${cs.shape === "tv" ? "TV Shape (4:3)" : "Square Pixels"}</span><span>▶</span></div>
              </button>
              <button type="button" class="set2-row clickable" data-action="reset-console-defaults-prompt" data-system="${sys.id}" style="border-color:rgba(224,108,117,0.4);">
                <div><div style="font-weight:600;color:#F59E9E;">Reset ${esc(sys.short)} to Defaults</div><div style="font-size:12px;color:var(--dim);">Restore factory core, firmware policy, display, and aspect settings</div></div>
                <span style="color:#F59E9E;font-weight:600;">Reset…</span>
              </button>
            </div>
          </div>
          <aside class="set2-aside">
            <span class="badge-pill badge-corona" style="align-self:flex-start;">${sys.isTv ? "TV CONSOLE PREVIEW" : "HANDHELD CONSOLE PREVIEW"}</span>
            ${PilotArt.renderScreenshot(state.games.find(g=>g.systemId===sys.id) || state.games[0], 392, 224, 0, false)}
            <div style="font-size:13px;color:var(--muted);">Core: <strong>${esc(cs.core)}</strong> · Picture: <strong>${cs.shape === "tv" ? "4:3" : "Square"}</strong></div>
          </aside>
        </div>
      `;
    } else if (sub === "core") {
      content = `
        <div class="set2-pane">
          <div class="set2-pane-head"><div><h1 style="font-size:24px;font-weight:700;">${esc(sys.short)} Emulator Core</h1></div><button type="button" class="btn-pill secondary sm clickable" data-action="set-console-sub" data-sub="">Back</button></div>
          <div class="set2-rows">
            ${sys.cores.map(c => `
              <button type="button" class="set2-row clickable" data-action="make-default-core" data-system="${sys.id}" data-core="${esc(c.name)}">
                <div style="display:flex;align-items:center;gap:12px;">
                  ${c.kind.includes("Native") ? PilotArt.planetSphere(sys.planet, 24) : PilotArt.libretroMark(24)}
                  <div><div style="font-weight:700;">${esc(c.name)} (${esc(c.version)})</div><div style="font-size:12px;color:var(--dim);">${esc(c.desc)}</div></div>
                </div>
                ${cs.core === c.name ? `<span class="badge-pill badge-success">Default</span>` : `<span style="color:var(--corona);">Use Default</span>`}
              </button>
            `).join("")}
          </div>
        </div>
      `;
    } else if (sub === "firmware") {
      content = `
        <div class="set2-pane">
          <div class="set2-pane-head">
            <div><h1 style="font-size:24px;font-weight:700;">${esc(sys.short)} Firmware & Open Replacement</h1><p style="font-size:12.5px;color:var(--muted);">Folder: <span class="mono">${esc(state.settings["AppSettings.FirmwareDirectory"] || sys.firmwareDir)}</span></p></div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="subtab-pill clickable" data-action="cycle-open-replacement">Open Replacement: <strong>${esc(openPolicy)}</strong></button>
              <button type="button" class="btn-pill secondary sm clickable" data-action="set-console-sub" data-sub="">Back</button>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-pill secondary sm clickable" data-action="pick-firmware-dir">Choose Custom Firmware Folder…</button>
            <button type="button" class="btn-pill secondary sm clickable" data-action="clear-firmware-dir">Use EmuSen's Folder Alone</button>
            <button type="button" class="btn-pill secondary sm clickable" data-action="recheck-firmware">Check Again</button>
            <button type="button" class="btn-pill secondary sm clickable" data-action="notice-open-folder" data-path="${esc(state.settings['AppSettings.FirmwareDirectory'] || sys.firmwareDir)}">Open Folder</button>
          </div>
          <div class="set2-rows">
            ${sys.firmware.length === 0 ? `<div class="set2-row"><span>No BIOS files required for ${esc(sys.name)}.</span><span class="badge-pill badge-success">Clean</span></div>` :
              sys.firmware.map(fw => `
                <div class="set2-row">
                  <div><div class="mono" style="font-weight:700;">${esc(fw.file)} (${esc(fw.sizeLabel)})</div><div style="font-size:12px;color:var(--dim);margin-top:2px;">${esc(fw.note)} · MD5: ${esc(fw.md5)}</div></div>
                  <span class="badge-pill ${fw.status==='Missing required'?'badge-danger':'badge-success'}">${esc(fw.status)}</span>
                </div>
              `).join("")}
          </div>
        </div>
      `;
    } else if (sub === "cards") {
      const conCards = state.memoryCards.filter(c => c.systemId === sys.id);
      const curCard = conCards[0] || state.memoryCards[0];
      content = `
        <div class="set2-main-2col">
          <div class="set2-pane">
            <div class="set2-pane-head">
              <div><h1 style="font-size:24px;font-weight:700;">${esc(sys.short)} Memory Cards</h1><p style="font-size:12.5px;color:var(--muted);">Inline port assignment, mode switching, and virtual card drawer.</p></div>
              <button type="button" class="btn-pill secondary sm clickable" data-action="set-console-sub" data-sub="">Back</button>
            </div>
            <div class="set2-rows">
              <button type="button" class="set2-row clickable" data-action="cycle-card-mode" data-card="${curCard.id}">
                <div><div style="font-weight:600;">Memory Card Mode</div><div style="font-size:12px;color:var(--dim);">Shared across console, Named slots, or Per-game automatic cards</div></div>
                <span class="badge-pill badge-corona">${esc(curCard.mode)}</span>
              </button>
              ${conCards.map(c => `
                <div class="set2-row">
                  <div><div style="font-weight:600;">${esc(c.name)}</div><div class="mono" style="font-size:11.5px;color:var(--dim);">${esc(c.port)} · ${c.usedBlocks}/${c.maxUnits} ${esc(c.unitLabel)}</div></div>
                  <button type="button" class="btn-pill secondary sm clickable" data-action="assign-card-port" data-card="${c.id}" style="height:30px;font-size:11.5px;">Port: ${esc(c.port)}</button>
                </div>
              `).join("")}
            </div>
          </div>
          <aside class="set2-aside">
            <h3 style="font-size:18px;font-weight:700;">Saves & Transfers</h3>
            <p style="font-size:13px;color:var(--muted);">Create new formatted cards or inspect & move individual save blocks across your drawer.</p>
            <button type="button" class="btn-pill primary sm clickable" data-action="new-card-modal">+ New Formatted Card</button>
            <button type="button" class="btn-pill secondary sm clickable" data-action="open-tool" data-tool="cards">Open Cross-Card Save Manager ›</button>
          </aside>
        </div>
      `;
    } else if (sub === "crop") {
      content = `
        <div class="set2-main-2col">
          <div class="set2-pane">
            <div class="set2-pane-head"><div><h1 style="font-size:24px;font-weight:700;">${esc(sys.short)} Custom Overscan Edges</h1></div><button type="button" class="btn-pill secondary sm clickable" data-action="set-console-sub" data-sub="">Back</button></div>
            <div class="set2-rows">
              ${[["left","Left Edge"],["right","Right Edge"],["top","Top Edge"],["bottom","Bottom Edge"]].map(([edge, lbl]) => `
                <div class="set2-row clickable" data-focus="ccrop-${edge}" data-range-step="console-crop:${edge}">
                  <div style="min-width:130px;font-weight:600;">${lbl}</div>
                  <div style="flex:1;padding:0 14px;"><input type="range" class="ec-range" min="0" max="24" value="${cs.crop[edge]}" data-action="set-console-crop-edge" data-system="${sys.id}" data-edge="${edge}"></div>
                  <span class="mono" style="min-width:52px;text-align:right;color:var(--corona);font-weight:700;">${cs.crop[edge]} px</span>
                </div>
              `).join("")}
            </div>
          </div>
          <aside class="set2-aside" style="align-items:center;justify-content:center;">
            <canvas id="console-crop-canvas" width="410" height="300" style="border-radius:12px;border:2px solid var(--corona);background:#05060B;"></canvas>
            <div style="font-size:12px;color:var(--dim);">D-Pad Left/Right or slider drags trim overscan live.</div>
          </aside>
        </div>
      `;
    }

    return `
      ${PilotArt.renderEclipseBackdrop(state, { dimmed: true, accentOverride: "#4A7890" })}
      <div class="screen-root">
        ${PilotArt.renderHeader({ ...state, route: { ...state.route, breadcrumb: ["Settings & Tools", "Consoles", sys.short] } })}
        <div class="screen-body">${content}</div>
        ${PilotArt.renderFooter(state, [{ key: "CONFIRM", label: "Change / Open", primary: true }, { key: "BACK", label: "Back", action: "back" }], `<span>${esc(sys.name)} · Core: ${esc(cs.core)}</span>`)}
      </div>
    `;
  }

  return {
    SECTIONS_META,
    getActiveShaderId,
    getEffectiveShaderParams,
    shaderShortName,
    renderTools,
    renderSettings
  };
})();
