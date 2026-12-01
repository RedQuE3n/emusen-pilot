// Eclipse 2.0 Big Picture Interactive Pilot — Central App Controller, Router, Timeline & Action Store

window.PilotApp = (() => {
  const MAIN_TABS = ["home", "library", "collections", "settings"];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  const SCRAPE_STAGES = [
    { label: "CRC32 / SHA-1 Lookup", mediaKind: null },
    { label: "Game Metadata", mediaKind: null },
    { label: "Downloading Cover Art", mediaKind: "Cover Art" },
    { label: "Downloading 3D Box", mediaKind: "3D Box" },
    { label: "Fetching Screenshot", mediaKind: "Screenshot" },
    { label: "Downloading Clear Logo", mediaKind: "Clear Logo" },
    { label: "Fetching Fan Art", mediaKind: "Fan Art" },
    { label: "Fetching Video Clip", mediaKind: "Video Clip" },
    { label: "Verifying Cache", mediaKind: null }
  ];

  function makeEmptyScrapeJob() {
    return {
      active: false, paused: false, completed: false,
      total: 0, done: 0, failed: 0,
      queue: [], workers: [], itemStatus: {}, log: [],
      quotaDelta: 0, rpm: 0
    };
  }

  function scraperStamp() {
    const s = Math.floor(wallMs / 1000) % 60;
    const m = (41 + Math.floor(wallMs / 60000)) % 60;
    return `09:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  // Agnostic Cheat Search Runtime (real per-console LE/BE RAM buffers, candidates, snapshots, watches)
  const cheatMemRuntime = {
    gameId: null,
    systemId: null,
    spaces: {},        // spaceName -> Uint8Array
    scanBaseSpace: null,
    scanBaseBuf: null, // Uint8Array snapshot from last scan
    candOffsets: new Int32Array(0),
    undoStack: [],
    decoys: [],        // deterministic background cells that drift during gameplay
    playAccMs: 0,
    simTickCount: 0
  };

  function getSysMemMeta(systemId) {
    return PilotData.CONSOLE_MEM_SPACES[systemId] || PilotData.CONSOLE_MEM_SPACES.snes;
  }

  function getSpaceMeta(systemId, spaceName) {
    const meta = getSysMemMeta(systemId);
    return meta.spaces.find(s => s.name === spaceName) || meta.spaces.find(s => s.primary) || meta.spaces[0];
  }

  function createInitialCheatSearchState(systemId = "snes", gameId = "chrono_trigger") {
    const sp = getSpaceMeta(systemId, null);
    return {
      returnTo: "pause",
      gameId,
      systemId,
      space: sp.name,
      endianMode: "auto",   // auto | le | be
      mode: "unknown",      // unknown | exact | aob | pointer
      op: "unknown",        // unknown | eq | ne | lt | gt | between | changed | unchanged | inc | dec | incby | decby
      width: 2,             // 1 | 2 | 4
      valType: "unsigned",  // unsigned | signed | float
      base: "dec",          // dec | hex
      aligned: true,
      valueStr: "",
      hiStr: "",
      aobPattern: "63 00 63 00",
      ptrTargetStr: "",
      ptrMaxOffStr: "0x200",
      padOpen: false,
      padTarget: "lo",
      rightTab: "save",     // save | watch | cli
      step: 0,
      totalHits: 0,
      history: [],
      selectedAddr: null,
      pokeAddr: null,
      pokeStr: "",
      freezes: [],
      watch: { active: false, addr: null, space: null, hits: [], romMatches: [] },
      saveTitle: "",
      saveTitleTouched: false,
      saveNotes: "",
      saveAndEnable: true,
      cliLog: [
        { kind: "info", text: `Attached ${gameId} · ${systemId.toUpperCase()} (${sp.name}, ${getSysMemMeta(systemId).endian.toUpperCase()}). Type "help" for DianaSh commands.` }
      ],
      cliInput: "",
      ramRevision: 0
    };
  }

  function isCsLittleEndian(cs = state.cheatSearch) {
    if (cs.endianMode === "le") return true;
    if (cs.endianMode === "be") return false;
    return getSysMemMeta(cs.systemId).endian !== "be";
  }

  function readTypedFromBuf(buf, offset, width, valType, isLe) {
    if (!buf || offset < 0 || offset + width > buf.length) return 0;
    const dv = new DataView(buf.buffer, buf.byteOffset + offset, width);
    if (valType === "float" && width === 4) {
      const f = dv.getFloat32(0, isLe);
      return Number.isFinite(f) ? f : 0;
    }
    if (width === 1) return valType === "signed" ? dv.getInt8(0) : dv.getUint8(0);
    if (width === 2) return valType === "signed" ? dv.getInt16(0, isLe) : dv.getUint16(0, isLe);
    return valType === "signed" ? dv.getInt32(0, isLe) : dv.getUint32(0, isLe);
  }

  function writeTypedToBuf(buf, offset, width, valType, isLe, val) {
    if (!buf || offset < 0 || offset + width > buf.length) return;
    const dv = new DataView(buf.buffer, buf.byteOffset + offset, width);
    if (valType === "float" && width === 4) {
      dv.setFloat32(0, Number(val) || 0, isLe);
    } else if (width === 1) {
      dv.setUint8(0, (Math.trunc(Number(val) || 0)) & 0xFF);
    } else if (width === 2) {
      dv.setUint16(0, (Math.trunc(Number(val) || 0)) & 0xFFFF, isLe);
    } else {
      dv.setUint32(0, (Math.trunc(Number(val) || 0)) >>> 0, isLe);
    }
  }

  function formatRamHexAddr(addr, systemId) {
    const pad = ["psx", "ps2", "n64", "saturn", "dreamcast", "32x"].includes(systemId) ? 8 : (systemId === "nes" ? 4 : 6);
    return `0x${(addr >>> 0).toString(16).toUpperCase().padStart(pad, "0")}`;
  }

  function formatRamValue(val, width, valType, base) {
    if (valType === "float" && width === 4) {
      const rounded = Math.round(val * 100) / 100;
      return Number.isInteger(rounded) ? `${rounded}.0` : `${rounded}`;
    }
    if (base === "hex") {
      const mask = width === 1 ? 0xFF : width === 2 ? 0xFFFF : 0xFFFFFFFF;
      const digits = width * 2;
      return `0x${((Math.trunc(val) & mask) >>> 0).toString(16).toUpperCase().padStart(digits, "0")}`;
    }
    return String(Math.trunc(val));
  }

  function parseUserNumber(str, width, valType, base) {
    const raw = (str || "").trim();
    if (!raw) return null;
    if (valType === "float" && width === 4) {
      const f = Number(raw);
      return Number.isFinite(f) ? f : null;
    }
    let n;
    if (raw.startsWith("0x") || raw.startsWith("0X") || raw.startsWith("$")) {
      n = parseInt(raw.replace(/^\$/, ""), 16);
    } else if (base === "hex" && /^[+-]?[0-9a-fA-F]+$/.test(raw)) {
      n = parseInt(raw, 16);
    } else {
      n = parseInt(raw, 10);
    }
    return Number.isFinite(n) ? n : null;
  }

  function parseAddrInput(str) {
    const clean = (str || "").trim().replace(/^0x/i, "").replace(/^\$/, "");
    if (!/^[0-9a-fA-F]{1,8}$/.test(clean)) return null;
    return parseInt(clean, 16) >>> 0;
  }

  function encodeDefaultCheatForAddr(systemId, addr, val, width, valType) {
    return PilotData.encodeRamCheat(systemId, addr, val, width, valType);
  }

  function updateSaveDefaultsForAddr(addr) {
    const cs = state.cheatSearch;
    if (!addr || cs.saveTitleTouched) return;
    const sp = getSpaceMeta(cs.systemId, cs.space);
    const bp = PilotData.getCheatSearchBlueprint(cs.systemId, cs.gameId);
    const preset = bp.vars.find(v => v.addr === addr);
    const off = addr - sp.simBase;
    const buf = cheatMemRuntime.spaces[sp.name];
    const isLe = isCsLittleEndian(cs);
    const val = buf && off >= 0 && off + cs.width <= buf.length ? readTypedFromBuf(buf, off, cs.width, cs.valType, isLe) : 99;
    const valDisp = formatRamValue(val, cs.width, cs.valType, "dec");
    cs.saveTitle = preset ? `Freeze ${preset.label}` : `Lock ${formatRamHexAddr(addr, cs.systemId)} = ${valDisp}`;
  }

  function ensureGameRamInitialized(gameId) {
    const game = state.games.find(g => g.id === gameId) || state.games[0];
    if (!game) return;
    const sysId = game.systemId;
    if (cheatMemRuntime.gameId === game.id && cheatMemRuntime.spaces && Object.keys(cheatMemRuntime.spaces).length > 0) {
      return;
    }
    const meta = getSysMemMeta(sysId);
    const bp = PilotData.getCheatSearchBlueprint(sysId, game.id);
    const isLe = meta.endian !== "be";

    cheatMemRuntime.gameId = game.id;
    cheatMemRuntime.systemId = sysId;
    cheatMemRuntime.spaces = {};
    cheatMemRuntime.decoys = [];
    cheatMemRuntime.undoStack = [];
    cheatMemRuntime.simTickCount = 0;

    meta.spaces.forEach(sp => {
      const buf = new Uint8Array(sp.simSize);
      // Seed realistic repeating struct & static/decoy cells across simulation RAM
      let seed = 0x13572468 ^ game.id.split("").reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0);
      const nextRand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed; };
      for (let off = 0; off < Math.min(sp.simSize, 4096); off += 2) {
        const r = nextRand() % 100;
        if (r < 68) {
          buf[off] = 0; if (off + 1 < buf.length) buf[off + 1] = 0;
        } else if (r < 88) {
          writeTypedToBuf(buf, off, 2, "unsigned", isLe, [99, 100, 25, 42, 16, 255, 128][r % 7]);
        } else {
          writeTypedToBuf(buf, off, 2, "unsigned", isLe, (nextRand() % 240) + 1);
        }
      }
      // Track 14 decoy decreasing/increasing background timers outside preset vars
      if (sp.primary) {
        const reserved = new Set(bp.vars.map(v => v.addr));
        for (let i = 0; i < 14; i++) {
          const decOff = 0x0020 + i * 0x14;
          const decAddr = sp.simBase + decOff;
          if (decOff + 2 <= buf.length && !reserved.has(decAddr)) {
            const initVal = [99, 80, 64, 50, 99, 120, 42, 75, 110, 60, 48, 35, 90, 99][i];
            writeTypedToBuf(buf, decOff, 2, "unsigned", isLe, initVal);
            cheatMemRuntime.decoys.push({
              space: sp.name, offset: decOff, addr: decAddr, init: initVal,
              kind: i < 8 ? "dec" : "inc", step: (i % 3) + 1, writePc: bp.vars[0] ? bp.vars[0].writePc : "0x800100"
            });
          }
        }
      }
      cheatMemRuntime.spaces[sp.name] = buf;
    });

    // Write authentic preset game variables + 1-level pointer base into primary space
    const priSp = meta.spaces.find(s => s.primary) || meta.spaces[0];
    const priBuf = cheatMemRuntime.spaces[priSp.name];
    bp.vars.forEach(v => {
      const off = v.addr - priSp.simBase;
      if (off >= 0 && off + v.width <= priBuf.length) {
        writeTypedToBuf(priBuf, off, v.width, v.type, isLe, v.init);
      }
    });
    if (bp.ptrBaseOffset !== undefined && bp.ptrBaseOffset + 4 <= priBuf.length) {
      writeTypedToBuf(priBuf, bp.ptrBaseOffset, 4, "unsigned", isLe, bp.ptrTargetAddr - 0x10);
    }

    cheatMemRuntime.scanBaseSpace = priSp.name;
    cheatMemRuntime.scanBaseBuf = new Uint8Array(priBuf);
    cheatMemRuntime.candOffsets = new Int32Array(0);

    // Reset UI state attached to this game cleanly
    state.cheatSearch = createInitialCheatSearchState(sysId, game.id);
    if (bp.vars[0]) {
      const sAddr = bp.vars[0].addr;
      state.cheatSearch.aobPattern = Array.from(priBuf.slice(sAddr - priSp.simBase, sAddr - priSp.simBase + 4)).map(b => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
      state.cheatSearch.ptrTargetStr = formatRamHexAddr(bp.ptrTargetAddr, sysId);
    }
  }

  function advanceGameRam(rounds = 1) {
    const cs = state.cheatSearch;
    ensureGameRamInitialized(state.playSession.gameId || cs.gameId);
    const meta = getSysMemMeta(cs.systemId);
    const bp = PilotData.getCheatSearchBlueprint(cs.systemId, cs.gameId);
    const priSp = meta.spaces.find(s => s.primary) || meta.spaces[0];
    const buf = cheatMemRuntime.spaces[priSp.name];
    if (!buf) return;
    const isLe = meta.endian !== "be";

    for (let r = 0; r < rounds; r++) {
      cheatMemRuntime.simTickCount++;
      let trueHpVal = null;

      // 1. Apply game mutations across preset variables + track write watchpoints & freezes
      for (const v of bp.vars) {
        if (v.behavior === "mirror_hp") continue;
        const off = v.addr - priSp.simBase;
        if (off < 0 || off + v.width > buf.length) continue;
        const cur = readTypedFromBuf(buf, off, v.width, v.type, isLe);
        let nxt = cur;
        if (v.behavior === "dec_damage" || v.behavior === "dec_ammo") {
          const step = Math.abs(v.deltaStep || 5);
          nxt = cur - step;
          if (nxt < (v.min ?? 1)) nxt = v.init;
        } else if (v.behavior === "dec_cycle") {
          nxt = cur - Math.abs(v.deltaStep || 8);
          if (nxt <= (v.min ?? 0)) nxt = v.max ?? 60;
        } else if (v.behavior === "inc_timer" || v.behavior === "inc_score" || v.behavior === "inc_float") {
          nxt = cur + (v.deltaStep || 1);
        } else if (v.behavior === "oscillate" || v.behavior === "oscillate_float") {
          const sign = (cheatMemRuntime.simTickCount % 4 < 2) ? 1 : -1;
          nxt = cur + sign * (v.deltaStep || 1);
          if (v.min !== undefined && nxt < v.min) nxt = v.min + Math.abs(v.deltaStep || 1);
          if (v.max !== undefined && nxt > v.max) nxt = v.max - Math.abs(v.deltaStep || 1);
        }

        const froze = cs.freezes.find(f => f.enabled && f.space === priSp.name && f.addr === v.addr);
        if (nxt !== cur) {
          if (cs.watch.active && cs.watch.addr === v.addr && cs.watch.space === priSp.name) {
            const hit = cs.watch.hits.find(h => h.pc === v.writePc);
            if (hit) hit.count++;
            else cs.watch.hits.push({ pc: v.writePc, count: 1, op: v.label });
          }
          if (froze) {
            froze.blocked++;
            const fLe = froze.endian ? (froze.endian === "LE") : isLe;
            writeTypedToBuf(buf, off, froze.width, froze.valType, fLe, froze.val);
          } else {
            writeTypedToBuf(buf, off, v.width, v.type, isLe, nxt);
          }
        }
        if (v.key === "hp" || v.key === "rings") {
          trueHpVal = readTypedFromBuf(buf, off, v.width, v.type, isLe);
        }
      }

      // 2. Sync HUD display copies after true HP updates
      for (const v of bp.vars) {
        if (v.behavior !== "mirror_hp" || trueHpVal === null) continue;
        const off = v.addr - priSp.simBase;
        if (off < 0 || off + v.width > buf.length) continue;
        const cur = readTypedFromBuf(buf, off, v.width, v.type, isLe);
        const froze = cs.freezes.find(f => f.enabled && f.space === priSp.name && f.addr === v.addr);
        if (trueHpVal !== cur) {
          if (cs.watch.active && cs.watch.addr === v.addr && cs.watch.space === priSp.name) {
            const hit = cs.watch.hits.find(h => h.pc === v.writePc);
            if (hit) hit.count++;
            else cs.watch.hits.push({ pc: v.writePc, count: 1, op: v.label });
          }
          if (froze) {
            froze.blocked++;
            const fLe = froze.endian ? (froze.endian === "LE") : isLe;
            writeTypedToBuf(buf, off, froze.width, froze.valType, fLe, froze.val);
          } else {
            writeTypedToBuf(buf, off, v.width, v.type, isLe, trueHpVal);
          }
        }
      }

      // 3. Tick background decoys & clamp any frozen decoy
      for (const d of cheatMemRuntime.decoys) {
        const dBuf = cheatMemRuntime.spaces[d.space];
        if (!dBuf) continue;
        const cur = readTypedFromBuf(dBuf, d.offset, 2, "unsigned", isLe);
        let nxt = d.kind === "dec" ? (cur <= 2 ? d.init : cur - d.step) : cur + d.step;
        const froze = cs.freezes.find(f => f.enabled && f.space === d.space && f.addr === d.addr);
        if (froze) {
          froze.blocked++;
          const fLe = froze.endian ? (froze.endian === "LE") : isLe;
          writeTypedToBuf(dBuf, d.offset, froze.width, froze.valType, fLe, froze.val);
        } else {
          writeTypedToBuf(dBuf, d.offset, 2, "unsigned", isLe, nxt);
        }
      }
    }
    cs.ramRevision++;
  }

  function getCandidateRows(limit = 100) {
    const cs = state.cheatSearch;
    const sp = getSpaceMeta(cs.systemId, cs.space);
    const liveBuf = cheatMemRuntime.spaces[sp.name];
    const prevBuf = cheatMemRuntime.scanBaseSpace === sp.name ? cheatMemRuntime.scanBaseBuf : liveBuf;
    const bp = PilotData.getCheatSearchBlueprint(cs.systemId, cs.gameId);
    const presetByAddr = new Map(bp.vars.map(v => [v.addr, v]));
    const isLe = isCsLittleEndian(cs);
    const offs = cheatMemRuntime.candOffsets;
    const total = offs.length;

    // When thousands of raw offsets exist right after Unknown, surface non-zero & preset rows at the top first
    const chosenIndices = [];
    if (total > limit) {
      const prio = [];
      const rest = [];
      for (let i = 0; i < total; i++) {
        const off = offs[i];
        const addr = sp.simBase + off;
        const lv = readTypedFromBuf(liveBuf, off, cs.width, cs.valType, isLe);
        const pv = readTypedFromBuf(prevBuf, off, cs.width, cs.valType, isLe);
        if (presetByAddr.has(addr) || lv !== pv || (lv !== 0 && prio.length < 40)) {
          prio.push(off);
        } else if (rest.length < limit) {
          rest.push(off);
        }
      }
      chosenIndices.push(...prio.slice(0, limit));
      for (let i = 0; chosenIndices.length < limit && i < rest.length; i++) chosenIndices.push(rest[i]);
      chosenIndices.sort((a, b) => a - b);
    } else {
      for (let i = 0; i < total; i++) chosenIndices.push(offs[i]);
    }

    return chosenIndices.map(off => {
      const addr = sp.simBase + off;
      const lv = readTypedFromBuf(liveBuf, off, cs.width, cs.valType, isLe);
      const pv = readTypedFromBuf(prevBuf, off, cs.width, cs.valType, isLe);
      const diff = cs.valType === "float" ? Math.round((lv - pv) * 100) / 100 : (lv - pv);
      const preset = presetByAddr.get(addr);
      return {
        offset: off,
        addr,
        addrHex: formatRamHexAddr(addr, cs.systemId),
        space: sp.name,
        liveVal: lv,
        prevVal: pv,
        liveText: formatRamValue(lv, cs.width, cs.valType, cs.base),
        prevText: formatRamValue(pv, cs.width, cs.valType, cs.base),
        delta: diff,
        deltaText: diff === 0 ? "0" : (diff > 0 ? `+${diff}` : `${diff}`),
        label: preset ? preset.label : "",
        hint: preset ? preset.hint : ""
      };
    });
  }

  function buildSearchCliLine(cs) {
    const typeFlag = cs.valType === "float" ? " -t float" : (cs.valType === "signed" ? " -t signed" : "");
    const alignFlag = cs.aligned ? " --aligned" : " --unaligned";
    const endFlag = cs.endianMode === "auto" ? "" : ` --${cs.endianMode}`;
    if (cs.mode === "aob") return `search "${cs.space}" aob "${cs.aobPattern}" --json`;
    if (cs.mode === "pointer") return `search "${cs.space}" ptr ${cs.ptrTargetStr || "0x0"} --max-offset ${cs.ptrMaxOffStr || "0x200"} --json`;
    const opName = {
      unknown: "unknown", eq: "exact", ne: "ne", lt: "lt", gt: "gt", between: "range",
      changed: "changed", unchanged: "unchanged", inc: "inc", dec: "dec", incby: "inc-by", decby: "dec-by"
    }[cs.op] || cs.op;
    const needsVal = ["eq", "ne", "lt", "gt", "between", "incby", "decby"].includes(cs.op);
    const valPart = cs.op === "between" ? ` ${cs.valueStr || "0"} ${cs.hiStr || "100"}` : (needsVal ? ` ${cs.valueStr || "0"}` : "");
    return `search "${cs.space}" ${opName}${valPart} -w ${cs.width}${typeFlag}${alignFlag}${endFlag} --json`;
  }

  function runCheatSearchScan(logOverride = null) {
    const cs = state.cheatSearch;
    ensureGameRamInitialized(cs.gameId);
    const sp = getSpaceMeta(cs.systemId, cs.space);
    const liveBuf = cheatMemRuntime.spaces[sp.name];
    if (!liveBuf) return false;
    const isLe = isCsLittleEndian(cs);
    const stride = cs.aligned ? cs.width : 1;

    // Validate value inputs before clearing/committing scan
    let vLo = null;
    let vHi = null;
    if (cs.mode === "exact" && ["eq", "ne", "lt", "gt", "between", "incby", "decby"].includes(cs.op)) {
      vLo = parseUserNumber(cs.valueStr, cs.width, cs.valType, cs.base);
      if (vLo === null) {
        showNotice("Enter a Valid Value", "Type a number or open the Keypad [Pad]", "badge-warn");
        return false;
      }
      if (cs.op === "between") {
        vHi = parseUserNumber(cs.hiStr, cs.width, cs.valType, cs.base);
        if (vHi === null) {
          showNotice("Enter Upper Bound", "Between requires both low and high bounds", "badge-warn");
          return false;
        }
        if (vLo > vHi) { const tmp = vLo; vLo = vHi; vHi = tmp; }
      }
    }

    // Save undo state
    if (cs.step > 0) {
      cheatMemRuntime.undoStack.push({
        candOffsets: new Int32Array(cheatMemRuntime.candOffsets),
        scanBaseBuf: new Uint8Array(cheatMemRuntime.scanBaseBuf),
        scanBaseSpace: cheatMemRuntime.scanBaseSpace,
        step: cs.step,
        totalHits: cs.totalHits,
        history: [...cs.history],
        mode: cs.mode,
        op: cs.op
      });
      if (cheatMemRuntime.undoStack.length > 8) cheatMemRuntime.undoStack.shift();
    }

    let nextOffs = [];
    if (cs.mode === "aob") {
      const tokens = (cs.aobPattern || "").trim().split(/\s+/).filter(Boolean);
      const parsed = tokens.map(t => (t === "??" || t === "**" || t === "*") ? null : parseInt(t, 16));
      if (parsed.length === 0 || parsed.some(x => x !== null && Number.isNaN(x))) {
        showNotice("Invalid AOB Pattern", "Use hex bytes like 63 00 ?? 00", "badge-warn");
        return false;
      }
      const maxOff = liveBuf.length - parsed.length;
      for (let off = 0; off <= maxOff; off++) {
        let ok = true;
        for (let k = 0; k < parsed.length; k++) {
          if (parsed[k] !== null && liveBuf[off + k] !== (parsed[k] & 0xFF)) { ok = false; break; }
        }
        if (ok) nextOffs.push(off);
      }
    } else if (cs.mode === "pointer") {
      const target = parseAddrInput(cs.ptrTargetStr);
      const maxOff = parseUserNumber(cs.ptrMaxOffStr || "0x200", 4, "unsigned", "hex") ?? 0x200;
      if (target === null) {
        showNotice("Enter Pointer Target Address", "e.g. 0x7E09C2 or click a row first", "badge-warn");
        return false;
      }
      for (let off = 0; off + 4 <= liveBuf.length; off += 4) {
        const ptrVal = readTypedFromBuf(liveBuf, off, 4, "unsigned", isLe);
        const diff = target - ptrVal;
        if (diff >= 0 && diff <= maxOff) nextOffs.push(off);
      }
    } else if (cs.step === 0 || cs.op === "unknown") {
      const prevOffs = [];
      const limit = liveBuf.length - cs.width;
      if (cs.op === "unknown") {
        for (let off = 0; off <= limit; off += stride) prevOffs.push(off);
        nextOffs = prevOffs;
      } else {
        for (let off = 0; off <= limit; off += stride) {
          const lv = readTypedFromBuf(liveBuf, off, cs.width, cs.valType, isLe);
          if (matchCompareOp(cs.op, lv, lv, vLo, vHi, cs.valType)) nextOffs.push(off);
        }
      }
    } else {
      const baseBuf = cheatMemRuntime.scanBaseSpace === sp.name ? cheatMemRuntime.scanBaseBuf : liveBuf;
      const src = cheatMemRuntime.candOffsets;
      for (let i = 0; i < src.length; i++) {
        const off = src[i];
        if (off + cs.width > liveBuf.length) continue;
        const lv = readTypedFromBuf(liveBuf, off, cs.width, cs.valType, isLe);
        const pv = readTypedFromBuf(baseBuf, off, cs.width, cs.valType, isLe);
        if (matchCompareOp(cs.op, lv, pv, vLo, vHi, cs.valType)) nextOffs.push(off);
      }
    }

    const cliCmd = logOverride || buildSearchCliLine(cs);
    cheatMemRuntime.candOffsets = new Int32Array(nextOffs);
    cheatMemRuntime.scanBaseSpace = sp.name;
    cheatMemRuntime.scanBaseBuf = new Uint8Array(liveBuf);
    cs.step++;
    cs.totalHits = nextOffs.length;
    cs.history.push(nextOffs.length);
    if (cs.history.length > 5) cs.history = cs.history.slice(-5);

    // Transition Unknown first-scan into ready Next Scan exact/dec context cleanly
    if (cs.step === 1 && (cs.mode === "unknown" || cs.op === "unknown")) {
      cs.mode = "exact";
      cs.op = "dec";
    }

    const rows = getCandidateRows(20);
    if (rows.length > 0 && (!cs.selectedAddr || !nextOffs.includes(cs.selectedAddr - sp.simBase))) {
      cs.selectedAddr = rows[0].addr;
      updateSaveDefaultsForAddr(cs.selectedAddr);
    }
    cs.cliLog.push({ kind: "cmd", text: cliCmd });
    cs.cliLog.push({ kind: "ok", text: `Scan step ${cs.step}: ${nextOffs.length.toLocaleString()} hit${nextOffs.length === 1 ? "" : "s"} in ${sp.name}` });
    if (cs.cliLog.length > 40) cs.cliLog = cs.cliLog.slice(-40);
    return true;
  }

  function matchCompareOp(op, lv, pv, lo, hi, valType) {
    const eps = valType === "float" ? 0.01 : 0;
    switch (op) {
      case "eq": return Math.abs(lv - lo) <= eps;
      case "ne": return Math.abs(lv - lo) > eps;
      case "lt": return lv < lo - eps;
      case "gt": return lv > lo + eps;
      case "between": return lv >= lo - eps && lv <= hi + eps;
      case "changed": return Math.abs(lv - pv) > eps;
      case "unchanged": return Math.abs(lv - pv) <= eps;
      case "inc": return lv > pv + eps;
      case "dec": return lv < pv - eps;
      case "incby": return Math.abs((lv - pv) - lo) <= eps;
      case "decby": return Math.abs((pv - lv) - lo) <= eps;
      default: return false;
    }
  }

  function undoCheatSearchScan() {
    const prev = cheatMemRuntime.undoStack.pop();
    if (!prev) { showNotice("Nothing to Undo", "At initial scan baseline", "badge-neutral"); return; }
    const cs = state.cheatSearch;
    cheatMemRuntime.candOffsets = prev.candOffsets;
    cheatMemRuntime.scanBaseBuf = prev.scanBaseBuf;
    cheatMemRuntime.scanBaseSpace = prev.scanBaseSpace;
    cs.step = prev.step;
    cs.totalHits = prev.totalHits;
    cs.history = prev.history;
    cs.mode = prev.mode;
    cs.op = prev.op;
    cs.cliLog.push({ kind: "info", text: `Undo -> restored step ${cs.step} (${cs.totalHits.toLocaleString()} hits)` });
    render();
  }

  function resetCheatSearch() {
    const cs = state.cheatSearch;
    const sp = getSpaceMeta(cs.systemId, cs.space);
    const buf = cheatMemRuntime.spaces[sp.name];
    cheatMemRuntime.candOffsets = new Int32Array(0);
    cheatMemRuntime.undoStack = [];
    if (buf) {
      cheatMemRuntime.scanBaseSpace = sp.name;
      cheatMemRuntime.scanBaseBuf = new Uint8Array(buf);
    }
    cs.step = 0;
    cs.totalHits = 0;
    cs.history = [];
    cs.mode = "unknown";
    cs.op = "unknown";
    cs.valueStr = "";
    cs.hiStr = "";
    cs.selectedAddr = null;
    cs.pokeAddr = null;
    cs.cliLog.push({ kind: "info", text: `Reset scan state on ${sp.name}. Ready for First Scan.` });
    render();
  }

  function pokeRamAddress(addr, rawValStr) {
    const cs = state.cheatSearch;
    const sp = getSpaceMeta(cs.systemId, cs.space);
    const buf = cheatMemRuntime.spaces[sp.name];
    const parsed = typeof rawValStr === "number" ? rawValStr : parseUserNumber(rawValStr, cs.width, cs.valType, cs.base);
    if (!buf || parsed === null) {
      showNotice("Invalid Poke Value", "Enter a valid numeric or hex value", "badge-warn");
      return false;
    }
    const off = addr - sp.simBase;
    if (off < 0 || off + cs.width > buf.length) return false;
    const isLe = isCsLittleEndian(cs);
    writeTypedToBuf(buf, off, cs.width, cs.valType, isLe, parsed);
    // Keep any existing freeze synced if poking frozen addr
    const fz = cs.freezes.find(f => f.addr === addr && f.space === sp.name);
    if (fz) fz.val = parsed;
    cs.ramRevision++;
    cs.cliLog.push({ kind: "cmd", text: `cheat poke ${formatRamHexAddr(addr, cs.systemId)} ${formatRamValue(parsed, cs.width, cs.valType, cs.base)} -w ${cs.width}` });
    cs.cliLog.push({ kind: "ok", text: `Wrote ${formatRamValue(parsed, cs.width, cs.valType, cs.base)} to ${sp.name}:${formatRamHexAddr(addr, cs.systemId)}` });
    showNotice("RAM Poked", `${formatRamHexAddr(addr, cs.systemId)} = ${formatRamValue(parsed, cs.width, cs.valType, cs.base)}`, "badge-success");
    return true;
  }

  function addFreezeForAddr(addr) {
    const cs = state.cheatSearch;
    const sp = getSpaceMeta(cs.systemId, cs.space);
    const buf = cheatMemRuntime.spaces[sp.name];
    const off = addr - sp.simBase;
    if (!buf || off < 0 || off + cs.width > buf.length) return;
    const isLe = isCsLittleEndian(cs);
    const val = readTypedFromBuf(buf, off, cs.width, cs.valType, isLe);
    const bp = PilotData.getCheatSearchBlueprint(cs.systemId, cs.gameId);
    const preset = bp.vars.find(v => v.addr === addr);
    const existing = cs.freezes.find(f => f.addr === addr && f.space === sp.name);
    if (existing) {
      existing.enabled = true;
      existing.val = val;
      showNotice("Freeze Updated", `${formatRamHexAddr(addr, cs.systemId)} locked at ${val}`, "badge-corona");
    } else {
      cs.freezes.push({
        id: `fz_${Date.now()}_${cs.freezes.length}`,
        space: sp.name,
        addr,
        offset: off,
        width: cs.width,
        valType: cs.valType,
        endian: isLe ? "LE" : "BE",
        val,
        enabled: true,
        blocked: 0,
        label: preset ? preset.label : `RAM ${formatRamHexAddr(addr, cs.systemId)}`,
        writePc: preset ? preset.writePc : "0x8004A1"
      });
      cs.cliLog.push({ kind: "cmd", text: `freeze add "${sp.name}" ${formatRamHexAddr(addr, cs.systemId)} ${formatRamValue(val, cs.width, cs.valType, cs.base)} -w ${cs.width}` });
      cs.cliLog.push({ kind: "ok", text: `Freeze active on ${formatRamHexAddr(addr, cs.systemId)} = ${formatRamValue(val, cs.width, cs.valType, cs.base)}` });
      showNotice("Address Frozen", `${formatRamHexAddr(addr, cs.systemId)} pinned at ${formatRamValue(val, cs.width, cs.valType, cs.base)}`, "badge-corona");
    }
    cs.selectedAddr = addr;
    updateSaveDefaultsForAddr(addr);
  }

  function startWatchOnAddr(addr) {
    const cs = state.cheatSearch;
    const sp = getSpaceMeta(cs.systemId, cs.space);
    const bp = PilotData.getCheatSearchBlueprint(cs.systemId, cs.gameId);
    const preset = bp.vars.find(v => v.addr === addr);
    cs.selectedAddr = addr;
    cs.rightTab = "watch";
    cs.watch = {
      active: true,
      addr,
      space: sp.name,
      hits: preset ? [{ pc: preset.writePc, count: 1, op: preset.label }] : [],
      romMatches: []
    };
    cs.cliLog.push({ kind: "cmd", text: `watch add "${sp.name}" ${formatRamHexAddr(addr, cs.systemId)} --write` });
    cs.cliLog.push({ kind: "ok", text: `Write watchpoint armed on ${formatRamHexAddr(addr, cs.systemId)}` });
    showNotice("Write Watch Armed", `${sp.name}:${formatRamHexAddr(addr, cs.systemId)}`, "badge-corona");
  }

  function runStaticRomScan() {
    const cs = state.cheatSearch;
    const addr = cs.selectedAddr;
    if (!addr) return;
    const bp = PilotData.getCheatSearchBlueprint(cs.systemId, cs.gameId);
    const preset = bp.vars.find(v => v.addr === addr);
    const pcHex = preset ? preset.writePc : "0x8291A4";
    const h = formatRamHexAddr(addr, cs.systemId).replace(/^0x/, "");
    cs.watch.romMatches = [
      { romOff: "0x0111A4", disasm: cs.systemId === "snes" ? `STA $${h}  (8D ${h.slice(-2)} ${h.slice(-4, -2)})` : `SW r2, 0x${h.slice(-4)}(r4)`, pc: pcHex },
      { romOff: "0x019BF2", disasm: cs.systemId === "snes" ? `DEC $${h}  (CE ${h.slice(-2)} ${h.slice(-4, -2)})` : `ADDI r2, r2, -1`, pc: "0x809BF2" }
    ];
    cs.cliLog.push({ kind: "cmd", text: `rom-scan write "${formatRamHexAddr(addr, cs.systemId)}"` });
    cs.cliLog.push({ kind: "ok", text: `Found 2 cartridge opcodes referencing ${formatRamHexAddr(addr, cs.systemId)}` });
    render();
  }

  function saveCheatFromSearch(freezeOverride = null) {
    const cs = state.cheatSearch;
    const game = state.games.find(g => g.id === cs.gameId);
    if (!game) return;
    const sp = getSpaceMeta(cs.systemId, cs.space);
    const buf = cheatMemRuntime.spaces[sp.name];
    const targetAddr = freezeOverride ? freezeOverride.addr : (cs.selectedAddr || (cs.freezes[0] && cs.freezes[0].addr) || (getCandidateRows(1)[0] && getCandidateRows(1)[0].addr));
    if (!targetAddr) {
      showNotice("Select an Address First", "Run a scan or freeze an address to save as a cheat", "badge-warn");
      return;
    }
    const width = freezeOverride ? freezeOverride.width : cs.width;
    const valType = freezeOverride ? freezeOverride.valType : cs.valType;
    const isLe = isCsLittleEndian(cs);
    const off = targetAddr - sp.simBase;
    const curVal = freezeOverride ? freezeOverride.val : (buf && off >= 0 && off + width <= buf.length ? readTypedFromBuf(buf, off, width, valType, isLe) : 99);
    const enc = encodeDefaultCheatForAddr(cs.systemId, targetAddr, curVal, width, valType);

    const tEl = document.getElementById("cs-title-input");
    const nEl = document.getElementById("cs-notes-input");
    const title = ((tEl ? tEl.value : cs.saveTitle) || `Lock ${formatRamHexAddr(targetAddr, cs.systemId)}`).trim();
    const notes = ((nEl ? nEl.value : cs.saveNotes) || enc.note).trim();

    const newId = `cs_${Date.now()}`;
    const newCheat = {
      id: newId,
      desc: title,
      code: enc.code,
      codec: enc.codec,
      effect: enc.effect,
      source: "Custom",
      on: !!cs.saveAndEnable,
      notes: `${notes} · ${sp.name} ${formatRamHexAddr(targetAddr, cs.systemId)}`
    };
    game.cheats.push(newCheat);
    state.tools.cheatGameId = game.id;
    state.tools.selectedCheatId = newId;
    cs.cliLog.push({ kind: "cmd", text: `cheat from-freeze 0 --title "${title}" ${cs.saveAndEnable ? "--enable" : ""}`.trim() });
    cs.cliLog.push({ kind: "ok", text: `Saved "${title}" (${enc.codec}: ${enc.code.replace(/\n/g, ", ")}) to Yours (Custom)` });
    showNotice("Saved to Yours (Custom)", `${title} · ${enc.codec}`, "badge-success");
    render();
  }

  function submitDianashCli(rawInput) {
    const cs = state.cheatSearch;
    const cmd = (rawInput || "").trim();
    if (!cmd) return;
    cs.cliInput = "";
    cs.cliLog.push({ kind: "cmd", text: cmd });
    const parts = cmd.match(/"[^"]+"|\S+/g) || [];
    const clean = (s) => s ? s.replace(/^"|"$/g, "") : "";
    const verb = clean(parts[0]).toLowerCase();
    const sp = getSpaceMeta(cs.systemId, cs.space);

    if (verb === "help") {
      cs.cliLog.push({ kind: "info", text: "Commands: search [space] <op> [val] [-w 1|2|4] | write <addr> <val> | freeze add <addr> <val> | watch <addr> | mem <addr> [len] | cheat poke <addr> <val> | cheat from-freeze <idx> | undo | reset" });
    } else if (verb === "undo") {
      undoCheatSearchScan(); return;
    } else if (verb === "reset") {
      resetCheatSearch(); return;
    } else if (verb === "search") {
      let i = 1;
      const sysSpaces = getSysMemMeta(cs.systemId).spaces.map(s => s.name.toLowerCase());
      if (parts[i] && sysSpaces.includes(clean(parts[i]).toLowerCase())) {
        const matchSp = getSysMemMeta(cs.systemId).spaces.find(s => s.name.toLowerCase() === clean(parts[i]).toLowerCase());
        if (matchSp) cs.space = matchSp.name;
        i++;
      }
      const opArg = clean(parts[i] || "unknown").toLowerCase();
      i++;
      const opMap = { unknown: "unknown", exact: "eq", "=": "eq", eq: "eq", ne: "ne", "!=": "ne", lt: "lt", "<": "lt", gt: "gt", ">": "gt", range: "between", between: "between", changed: "changed", unchanged: "unchanged", inc: "inc", dec: "dec", "inc-by": "incby", incby: "incby", "dec-by": "decby", decby: "decby", aob: "aob", ptr: "pointer" };
      const mapped = opMap[opArg] || "eq";
      if (mapped === "aob") {
        cs.mode = "aob"; cs.aobPattern = clean(parts[i] || cs.aobPattern);
      } else if (mapped === "pointer") {
        cs.mode = "pointer"; cs.ptrTargetStr = clean(parts[i] || cs.ptrTargetStr);
      } else {
        cs.mode = mapped === "unknown" ? "unknown" : "exact";
        cs.op = mapped;
        if (parts[i] && !clean(parts[i]).startsWith("-")) { cs.valueStr = clean(parts[i]); i++; }
        if (mapped === "between" && parts[i] && !clean(parts[i]).startsWith("-")) { cs.hiStr = clean(parts[i]); i++; }
      }
      for (; i < parts.length; i++) {
        const tk = clean(parts[i]);
        if (tk === "-w" && parts[i + 1]) { const w = Number(parts[++i]); if ([1, 2, 4].includes(w)) cs.width = w; }
        else if (tk === "-t" && parts[i + 1]) { const tp = clean(parts[++i]); if (tp === "float") { cs.valType = "float"; cs.width = 4; } else if (tp === "signed") cs.valType = "signed"; else cs.valType = "unsigned"; }
        else if (tk === "--aligned") cs.aligned = true;
        else if (tk === "--unaligned") cs.aligned = false;
        else if (tk === "--le") cs.endianMode = "le";
        else if (tk === "--be") cs.endianMode = "be";
      }
      if (runCheatSearchScan(cmd)) cs.cliLog.pop(); // prevent duplicate cmd line
      render(); return;
    } else if (verb === "write" || verb === "poke" || (verb === "cheat" && ["poke", "write"].includes(clean(parts[1]).toLowerCase()))) {
      const idx = verb === "cheat" ? 2 : 1;
      const addr = parseAddrInput(clean(parts[idx]));
      const val = clean(parts[idx + 1]);
      if (addr !== null && val) {
        pokeRamAddress(addr, val);
        cs.cliLog.splice(cs.cliLog.length - 2, 1); // avoid duplicate cmd echo
      } else {
        cs.cliLog.push({ kind: "err", text: "Usage: cheat poke <hexAddr> <val>" });
      }
    } else if (verb === "freeze") {
      const sub = clean(parts[1]).toLowerCase();
      if (sub === "add") {
        const offIdx = getSysMemMeta(cs.systemId).spaces.some(s => s.name.toLowerCase() === clean(parts[2]).toLowerCase()) ? 3 : 2;
        const addr = parseAddrInput(clean(parts[offIdx]));
        const val = parseUserNumber(clean(parts[offIdx + 1]), cs.width, cs.valType, cs.base);
        if (addr !== null) {
          if (val !== null) pokeRamAddress(addr, val);
          addFreezeForAddr(addr);
        } else {
          cs.cliLog.push({ kind: "err", text: "Usage: freeze add <hexAddr> [val]" });
        }
      } else if (sub === "list") {
        cs.cliLog.push({ kind: "ok", text: cs.freezes.length ? cs.freezes.map((f, idx) => `Slot ${idx}: ${formatRamHexAddr(f.addr, cs.systemId)}=${f.val} (${f.blocked} blocked)`).join(" | ") : "No active freezes." });
      } else if (sub === "clear") {
        cs.freezes = [];
        cs.cliLog.push({ kind: "ok", text: "Cleared all active freezes." });
      } else {
        cs.cliLog.push({ kind: "err", text: "Usage: freeze add <addr> <val> | freeze list | freeze clear" });
      }
    } else if (verb === "watch") {
      const sub = clean(parts[1]).toLowerCase();
      if (sub === "clear") { cs.watch.active = false; cs.cliLog.push({ kind: "ok", text: "Watchpoint cleared." }); }
      else {
        const addr = parseAddrInput(clean(sub === "add" ? parts[2] : parts[1]));
        if (addr !== null) startWatchOnAddr(addr);
        else cs.cliLog.push({ kind: "err", text: "Usage: watch <hexAddr> | watch clear" });
      }
    } else if (verb === "mem") {
      const aStr = getSysMemMeta(cs.systemId).spaces.some(s => s.name.toLowerCase() === clean(parts[1]).toLowerCase()) ? clean(parts[2]) : clean(parts[1]);
      const addr = parseAddrInput(aStr) ?? (cs.selectedAddr || sp.simBase);
      const buf = cheatMemRuntime.spaces[sp.name];
      const baseOff = Math.max(0, Math.min(buf.length - 16, addr - sp.simBase));
      cs.selectedAddr = sp.simBase + baseOff;
      const lineBytes = Array.from(buf.slice(baseOff, baseOff + 16)).map(b => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
      cs.cliLog.push({ kind: "ok", text: `${formatRamHexAddr(sp.simBase + baseOff, cs.systemId)}: ${lineBytes}` });
    } else if (verb === "cheat" && clean(parts[1]).toLowerCase() === "from-freeze") {
      saveCheatFromSearch(cs.freezes[Number(parts[2]) || 0] || null);
      return;
    } else {
      cs.cliLog.push({ kind: "err", text: `Unknown command "${verb}". Type "help".` });
    }
    if (cs.cliLog.length > 40) cs.cliLog = cs.cliLog.slice(-40);
    render();
  }

  function openCheatSearch(returnTo = "pause", targetGameId = null) {
    const gId = targetGameId || state.playSession.gameId || state.tools.cheatGameId || "super_metroid";
    if (state.playSession.gameId !== gId) {
      state.playSession.gameId = gId;
      state.playSession.emptyBios = false;
    }
    ensureGameRamInitialized(gId);
    state.cheatSearch.returnTo = returnTo;
    state.overlay = "cheat-search";
    render();
  }

  function closeCheatSearch() {
    if (state.cheatSearch.returnTo === "pause") {
      state.overlay = "pause";
    } else {
      state.overlay = null;
    }
    render();
  }

  function buildMemHexDumpRows(addr, totalBytes = 32) {
    const cs = state.cheatSearch;
    const sp = getSpaceMeta(cs.systemId, cs.space);
    const buf = cheatMemRuntime.spaces[sp.name];
    if (!buf || !addr) return [];
    const targetOff = Math.max(0, addr - sp.simBase);
    const startOff = Math.max(0, Math.min(buf.length - totalBytes, (targetOff - 8) & ~0x07));
    const rows = [];
    for (let r = 0; r < totalBytes; r += 8) {
      const rowOff = startOff + r;
      const rowAddr = sp.simBase + rowOff;
      const bytes = [];
      let ascii = "";
      for (let b = 0; b < 8; b++) {
        const boff = rowOff + b;
        const val = boff < buf.length ? buf[boff] : 0;
        const inTarget = boff >= targetOff && boff < targetOff + cs.width;
        bytes.push({ hex: val.toString(16).toUpperCase().padStart(2, "0"), highlight: inTarget });
        ascii += (val >= 32 && val <= 126) ? String.fromCharCode(val) : ".";
      }
      rows.push({ addrHex: formatRamHexAddr(rowAddr, cs.systemId), bytes, ascii });
    }
    return rows;
  }

  // Dedicated 16-State Rewind Ring Buffer & Interactive Scrub Controller
  const REWIND_PLACES = [
    { place: "Entry Corridor", milestone: true, px: -0.74, py: 0.10, hp: 100, score: 1200, flash: 0.0 },
    { place: "West Shaft", milestone: false, px: -0.64, py: -0.05, hp: 100, score: 1280, flash: 0.1 },
    { place: "Upper Ledge", milestone: false, px: -0.55, py: -0.22, hp: 100, score: 1360, flash: 0.0 },
    { place: "Laser Gate", milestone: false, px: -0.44, py: -0.14, hp: 96, score: 1450, flash: 0.4 },
    { place: "Descent Tunnel", milestone: false, px: -0.32, py: 0.06, hp: 94, score: 1620, flash: 0.0 },
    { place: "Mid-Boss Entry", milestone: true, px: -0.18, py: 0.02, hp: 94, score: 1850, flash: 0.7 },
    { place: "First Volley", milestone: false, px: -0.08, py: -0.18, hp: 88, score: 2040, flash: 0.9 },
    { place: "Evade Leap", milestone: false, px: 0.02, py: -0.34, hp: 88, score: 2150, flash: 0.2 },
    { place: "Damage Taken", milestone: true, px: 0.12, py: 0.24, hp: 62, score: 2300, flash: 0.85 },
    { place: "Counter Beam", milestone: false, px: 0.21, py: 0.08, hp: 62, score: 2560, flash: 0.95 },
    { place: "Platform Dodge", milestone: false, px: 0.28, py: -0.16, hp: 58, score: 2820, flash: 0.3 },
    { place: "Charged Shot", milestone: true, px: 0.34, py: -0.28, hp: 58, score: 3100, flash: 1.0 },
    { place: "Core Breach", milestone: false, px: 0.41, py: -0.08, hp: 68, score: 3390, flash: 0.6 },
    { place: "Room Transition", milestone: true, px: 0.48, py: 0.05, hp: 76, score: 3600, flash: 0.2 },
    { place: "Corridor Exit", milestone: false, px: 0.53, py: -0.02, hp: 74, score: 3780, flash: 0.1 },
    { place: "Current Frame", milestone: false, px: 0.58, py: -0.06, hp: 74, score: 3920, flash: 0.0 }
  ];

  function rebuildRewindLabels(buf) {
    const len = buf.length;
    buf.forEach((st, i) => {
      const secsAgo = (len - 1 - i) * 2;
      st.idx = i;
      st.timeLabel = secsAgo === 0 ? "Now" : `-${secsAgo}s`;
    });
  }

  function ensureRewindBuffer(gameId) {
    const gId = gameId || state.playSession.gameId || "chrono_trigger";
    if (state.rewindGameId === gId && Array.isArray(state.rewindBuffer) && state.rewindBuffer.length === 16) {
      const last = state.rewindBuffer[15];
      if (state.playSession.gameId === gId) {
        last.px = state.playSession.px ?? last.px;
        last.py = state.playSession.py ?? last.py;
      }
      return;
    }
    const baseFrame = 2520;
    const buf = REWIND_PLACES.map((p, i) => ({
      idx: i,
      timeLabel: i === 15 ? "Now" : `-${(15 - i) * 2}s`,
      place: p.place,
      milestone: p.milestone,
      frame: baseFrame + i * 120,
      animSec: 8 + i * 2.25,
      px: p.px,
      py: p.py,
      hp: p.hp,
      score: p.score,
      actionFlash: p.flash
    }));
    state.rewindGameId = gId;
    state.rewindBuffer = buf;
    state.rewindIdx = 14;
  }

  function captureLiveRewindState(tSec) {
    ensureRewindBuffer(state.playSession.gameId);
    const buf = state.rewindBuffer;
    const prev = buf[buf.length - 1];
    const hpFromMem = (() => {
      try {
        const bp = PilotData.getCheatSearchBlueprint(state.cheatSearch.systemId, state.cheatSearch.gameId);
        const sp = getSpaceMeta(state.cheatSearch.systemId, state.cheatSearch.space);
        const memBuf = cheatMemRuntime.spaces[sp.name];
        if (bp.vars[0] && memBuf) {
          return Math.round(readTypedFromBuf(memBuf, bp.vars[0].addr - sp.simBase, bp.vars[0].width, bp.vars[0].type, isCsLittleEndian()));
        }
      } catch {}
      return prev ? prev.hp : 74;
    })();
    buf.shift();
    buf.push({
      idx: 15,
      timeLabel: "Now",
      place: "Live Play",
      milestone: false,
      frame: (prev ? prev.frame : 4320) + 120,
      animSec: tSec || ((prev ? prev.animSec : 40) + 2.0),
      px: state.playSession.px,
      py: state.playSession.py,
      hp: hpFromMem,
      score: (prev ? prev.score : 3920) + 80,
      actionFlash: state.playSession.actionFlash
    });
    rebuildRewindLabels(buf);
  }

  function drawRewindSingleState(canvas, game, st, crop) {
    if (!canvas || !game || !st) return;
    PilotArt.drawGameplayCanvas(canvas.getContext("2d"), canvas.width, canvas.height, game, st.animSec, {
      interactive: true,
      playerX: st.px,
      playerY: st.py,
      actionFlash: st.actionFlash || 0,
      hpFrac: Math.max(0.12, Math.min(1, (st.hp || 80) / 100)),
      scoreFrac: Math.max(0.15, Math.min(1, (st.score || 2000) / 4200)),
      crop
    });
  }

  function drawRewindCanvases(skipFilmstrip = false) {
    if (state.overlay !== "rewind") return;
    const ps = state.playSession;
    const game = state.games.find(g => g.id === ps.gameId) || state.games[0];
    const cs = state.consoleSettings[game.systemId];
    const crop = game.crop || (cs ? cs.crop : null);
    const buf = state.rewindBuffer || [];
    const idx = Math.max(0, Math.min(buf.length - 1, state.rewindIdx ?? (buf.length - 2)));

    drawRewindSingleState(document.getElementById("rewind-main-canvas"), game, buf[idx], crop);
    if (idx > 0) drawRewindSingleState(document.getElementById("rewind-prev-canvas"), game, buf[idx - 1], crop);
    if (idx < buf.length - 1) drawRewindSingleState(document.getElementById("rewind-next-canvas"), game, buf[idx + 1], crop);

    if (!skipFilmstrip) {
      document.querySelectorAll(".rw-thumb-canvas").forEach(cv => {
        const ti = Number(cv.dataset.ridx);
        if (buf[ti]) drawRewindSingleState(cv, game, buf[ti], crop);
      });
    }
  }

  function updateRewindDomInPlace() {
    if (state.overlay !== "rewind") return;
    const buf = state.rewindBuffer || [];
    const idx = Math.max(0, Math.min(buf.length - 1, state.rewindIdx ?? 0));
    const st = buf[idx];
    if (!st) return;

    const slider = document.getElementById("rewind-timeline-slider");
    const pct = buf.length > 1 ? Math.round((idx / (buf.length - 1)) * 100) : 100;
    if (slider) {
      slider.value = String(idx);
      slider.style.setProperty("--rw-pct", `${pct}%`);
    }

    const badgeEl = document.getElementById("rw-state-badge");
    if (badgeEl) badgeEl.textContent = `State ${idx + 1} / ${buf.length} · ${st.timeLabel} · Frame ${st.frame.toLocaleString()}`;

    const modeEl = document.getElementById("rw-mode-badge");
    if (modeEl) {
      const isRw = state.rewindHolding || state.rewindModeLabel === "REWINDING";
      modeEl.textContent = isRw ? "● REWINDING" : (state.rewindModeLabel === "SCRUBBING" ? "● SCRUBBING" : "PAUSED AT STATE");
      modeEl.className = `badge-pill ${isRw ? "badge-corona" : "badge-success"}`;
    }

    const curLbl = document.getElementById("rw-timeline-current");
    if (curLbl) curLbl.textContent = `${st.timeLabel} · ${st.place}`;

    const mainHud = document.getElementById("rw-main-hud");
    if (mainHud) mainHud.textContent = `${st.timeLabel} · ${st.place} · HP ${st.hp} · Score ${st.score.toLocaleString()}`;

    const mainCount = document.getElementById("rw-main-idx");
    if (mainCount) mainCount.textContent = `State ${idx + 1} / ${buf.length}`;

    const resumeTxt = document.getElementById("rw-resume-label");
    if (resumeTxt) resumeTxt.textContent = `Resume From ${st.timeLabel}`;

    const prevBtn = document.getElementById("rw-peek-prev");
    const nextBtn = document.getElementById("rw-peek-next");
    const prevLbl = document.getElementById("rw-peek-prev-lbl");
    const nextLbl = document.getElementById("rw-peek-next-lbl");
    const prevTime = document.getElementById("rw-peek-prev-time");
    const nextTime = document.getElementById("rw-peek-next-time");
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx >= buf.length - 1;
    if (prevLbl) prevLbl.textContent = idx > 0 ? `${buf[idx - 1].timeLabel} · ${buf[idx - 1].place}` : "Buffer Start";
    if (nextLbl) nextLbl.textContent = idx < buf.length - 1 ? `${buf[idx + 1].timeLabel} · ${buf[idx + 1].place}` : "Buffer End";
    if (prevTime) prevTime.textContent = idx > 0 ? buf[idx - 1].timeLabel : "--";
    if (nextTime) nextTime.textContent = idx < buf.length - 1 ? buf[idx + 1].timeLabel : "--";

    document.querySelectorAll(".rw-thumb").forEach(btn => {
      const active = Number(btn.dataset.idx) === idx;
      btn.classList.toggle("active", active);
    });

    const holdBtn = document.getElementById("rw-hold-btn");
    if (holdBtn) holdBtn.classList.toggle("holding", !!state.rewindHolding);

    drawRewindCanvases(true);
  }

  function stepRewindBy(dir) {
    ensureRewindBuffer(state.playSession.gameId);
    const maxIdx = Math.max(0, state.rewindBuffer.length - 1);
    const cur = state.rewindIdx ?? maxIdx;
    const nxt = Math.max(0, Math.min(maxIdx, cur + dir));
    state.rewindIdx = nxt;
    state.rewindModeLabel = dir < 0 ? "REWINDING" : "SCRUBBING";
    if (document.getElementById("rewind-main-canvas")) updateRewindDomInPlace();
    else render();
  }

  function startHoldRewind() {
    if (state.overlay !== "rewind") return;
    state.rewindHolding = true;
    state.rewindHoldAccMs = 0;
    state.rewindModeLabel = "REWINDING";
    stepRewindBy(-1);
  }

  function stopHoldRewind() {
    if (!state.rewindHolding) return;
    state.rewindHolding = false;
    state.rewindModeLabel = "PAUSED AT STATE";
    updateRewindDomInPlace();
  }

  function saveRewindStateToSlot() {
    ensureRewindBuffer(state.playSession.gameId);
    const g = state.games.find(x => x.id === state.playSession.gameId);
    const st = state.rewindBuffer[state.rewindIdx ?? 0];
    if (!g || !st) return;
    let slot = 1;
    for (let n = 1; n <= 8; n++) {
      if (!g.states.some(s => s.slot === n)) { slot = n; break; }
    }
    const ex = g.states.find(s => s.slot === slot);
    const labelPlace = `${st.place} (${st.timeLabel})`;
    if (ex) { ex.place = labelPlace; ex.when = "Just now (Rewind)"; }
    else g.states.push({ slot, label: `Slot ${slot}`, place: labelPlace, when: "Just now (Rewind)", kind: "metroid_0" });
    showNotice(`Saved to Slot ${slot}`, `${st.timeLabel} · ${st.place}`, "badge-success");
  }

  function openRewindOverlay(returnTo = "pause") {
    ensureRewindBuffer(state.playSession.gameId);
    state.rewindReturnTo = returnTo;
    state.rewindIdx = Math.max(0, state.rewindBuffer.length - 2);
    state.rewindHolding = false;
    state.rewindModeLabel = "PAUSED AT STATE";
    state.overlay = "rewind";
    render();
  }

  function closeRewindOverlay() {
    state.rewindHolding = false;
    if (state.rewindReturnTo === "pause") {
      state.overlay = "pause";
      state.pausePage = "main";
    } else {
      state.overlay = null;
    }
    render();
  }

  function createInitialState() {
    const systems = deepClone(PilotData.SYSTEMS);
    const consoleSettings = {};
    systems.forEach(s => {
      consoleSettings[s.id] = {
        core: s.defaultCore,
        overscan: s.id === "psx" ? "tv" : "off",
        shape: "tv",
        crt: s.id === "n64" ? "Performance" : "Balanced",
        lcd: "Classic Olive",
        crop: s.id === "psx" ? { left: 4, right: 4, top: 2, bottom: 2 } : { left: 0, right: 0, top: 0, bottom: 0 },
        fwPref: "auto"
      };
    });

    const themeOptions = {};
    [...PilotData.THEMES, ...PilotData.THEME_CATALOG].forEach(t => {
      themeOptions[t.id] = {
        variant: (t.variants && t.variants[0]) || "Default",
        colorScheme: (t.colorSchemes && t.colorSchemes[0]) || "Dark",
        aspectRatio: (t.aspectRatios && t.aspectRatios[0]) || "16:10",
        fontSize: (t.fontSizes && t.fontSizes[0]) || "Default",
        transitions: (t.transitions && t.transitions[0]) || "Slide",
        language: (t.languages && t.languages[0]) || "English"
      };
    });

    const totalGames = systems.reduce((n, s) => n + s.gameCount, 0);

    return {
      aspect: "16x10",
      lightPreset: "dawn",
      toolbarHidden: false,
      clockStr: "9:41 PM",
      route: {
        screen: "splash",
        settingsSection: "controllers",
        settingsSub: null,
        consoleId: "snes",
        consoleSub: "",
        consoleFocusId: "snes",
        breadcrumb: null
      },
      history: [],
      overlay: null,
      pausePage: "main",
      pauseSlotWin: 1,
      homeCardSub: "main",
      listCardSub: "main",
      rewindIdx: 14,
      rewindBuffer: [],
      rewindGameId: null,
      rewindReturnTo: "pause",
      rewindHolding: false,
      rewindHoldAccMs: 0,
      rewindPlayAccMs: 0,
      rewindModeLabel: "PAUSED AT STATE",
      searchQuery: "",
      searchSys: "all",
      oskNumeric: false,
      previewMuted: true,
      hideGuidePill: false,
      homeHeroId: "chrono_trigger",
      selectedColId: "favorites",
      colFilter: "all",
      autoCollectionsVisible: true,
      collectionEditorModal: null,
      focusedKey: null,
      settingsFocusKey: "ControllerType",
      consolesFilter: "all",
      consolesMaker: "All",
      firmwareOpenPolicy: "Auto",

      pad: { connected: false, count: 0, type: "Xbox" },
      heldKeys: new Set(),
      tester: { held: [], lx: 0, ly: 0, rx: 0, ry: 0, holdPct: 0, seat: 1 },
      rebindListen: null,

      splash: { t: 0, playing: true, durationSec: 3.8 },

      lib: {
        system: "snes",
        filter: "every",
        genre: "All",
        sort: "last, descending",
        region: "USA / World",
        viewMode: "consoles",
        consoleShow: "all",
        consoleSort: "count",
        consoleFocusId: "snes",
        letter: "★",
        selectedGameId: "chrono_trigger"
      },

      gamePage: {
        id: "chrono_trigger",
        tab: "overview",
        subpage: "",
        scrapeQuery: "",
        viewerIdx: 4,
        pdfPage: 0,
        pdfZoom: 100
      },

      tools: {
        activeTool: null,
        focusedToolKey: "cores",
        sub: "",
        coreSystemId: "snes",
        coreFilter: "all",
        selectedCoreId: "venusrt",
        scrapeProvider: "Auto Fallback (ScreenScraper -> OpenEmu)",
        scrapeConsole: "all",
        scrapeFilter: "all",
        scrapeSearch: "",
        scrapeSelectedIds: [],
        scrapeGameId: "dkc",
        scrapeRightTab: "media",
        scrapeJob: makeEmptyScrapeJob(),
        pkgConsole: "all",
        pkgFilter: "all",
        pkgGameId: "super_metroid",
        pkgSelectedIds: [],
        libConsole: "all",
        libFilter: "all",
        libSort: "finding",
        libSelectedId: "chrono_trigger",
        libMgrResult: `Last Check: ${totalGames.toLocaleString()} Scanned`,
        chdConsole: "all",
        chdFilter: "all",
        chdCodec: "Best",
        chdDest: "Compressed Folder",
        chdGameId: "ff7",
        themeMode: "installed",
        themeFormat: "all",
        themeCompat: "all",
        themeLicence: "all",
        themeSearch: "",
        selectedThemeId: "Eclipse 2.0",
        themePreviewView: "home",
        cardSysFilter: "all",
        cardId: "psx_slot1",
        targetCardId: "psx_slot2",
        cheatSys: "all",
        cheatFilter: "all",
        cheatGameId: "super_metroid",
        selectedCheatId: "sm_inf_missiles",
        chtBrowseSys: "all",
        chtBrowseMatch: "all",
        chtBrowseQuery: "",
        chtBrowseFileId: "cht_super_metroid",
        chtTargetGameId: null,
        chtCheckedMap: {}
      },

      ctrlPage: {
        consoleId: "snes",
        mode: "pad",
        variantOverride: null,
        profileName: "Default",
        seat: 1,
        ctrlId: "Up",
        showAllSeats: false
      },

      shaderUi: {
        packInstalled: true,
        source: "all",
        folder: "all",
        scope: "snes",
        search: "",
        paramSearch: "",
        recentIds: ["effect.CRT.balanced", "crt/crt-royale.slangp", "ntsc/ntsc-adaptive.slangp", "effect.CRT.lottes", "effect.LCD.gb_dmg"],
        favIds: ["effect.CRT.balanced", "effect.CRT.performance", "effect.LCD.gb_dmg", "effect.LCD.gbc", "crt/crt-royale.slangp", "deblur/n64-vi-deblur.slangp"],
        consoleActiveShader: {},
        paramOverrides: {},
        presetId: "effect.CRT.balanced",
        splitPct: 52
      },

      scraperAccount: { user: "" },
      scraperQuota: { used: 1842, max: 20000, tier: "Embedded Shared Key", threads: 4 },
      cheatDb: { ...deepClone(PilotData.CHEAT_DB_DEFAULTS), master: true },
      notice: null,
      launchMarquee: null,
      resumePrompt: null,
      questionDialog: null,
      textInputModal: null,
      addToColGameId: null,
      playSession: {
        gameId: "chrono_trigger",
        emptyBios: false,
        speed: 100,
        ejected: false,
        discStatus: "",
        px: 0,
        py: 0,
        padVx: 0,
        padVy: 0,
        actionFlash: 0
      },
      cheatSearch: createInitialCheatSearchState("snes", "chrono_trigger"),

      systems,
      games: deepClone(PilotData.GAMES),
      unrecognisedFiles: deepClone(PilotData.UNRECOGNISED_FILES),
      settings: deepClone(PilotData.DEFAULT_SETTINGS),
      hotkeys: deepClone(PilotData.DEFAULT_HOTKEYS),
      profiles: deepClone(PilotData.DEFAULT_PROFILES),
      playerSlots: deepClone(PilotData.DEFAULT_PLAYER_SLOTS),
      collections: deepClone(PilotData.COLLECTIONS),
      memoryCards: deepClone(PilotData.MEMORY_CARDS),
      themes: deepClone(PilotData.THEMES),
      themeOptions,
      coreOptions: {},
      consoleSettings
    };
  }

  let state = createInitialState();
  let lastFrameMs = null;
  let wallMs = 0;
  let noticeTimer = null;

  function getScraperFilteredGames() {
    const scCon = state.tools.scrapeConsole || "all";
    const scFilt = state.tools.scrapeFilter || "all";
    const scQ = (state.tools.scrapeSearch || "").toLowerCase();
    return state.games.filter(g => {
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
  }

  function rebalanceScrapeWorkers() {
    const job = state.tools.scrapeJob;
    if (!job || !job.active) return;
    const targetThreads = Math.max(1, Math.min(6, state.scraperQuota.threads || 4));
    while (job.workers.length > targetThreads) {
      const removed = job.workers.pop();
      job.queue.unshift(removed.gameId);
      job.itemStatus[removed.gameId] = { state: "queued", slot: 0, stage: "Queued", mediaKind: null, pct: 0, addedCount: 0 };
      job.log.unshift({ ts: scraperStamp(), slot: removed.slot, sys: removed.consoleShort, text: `T${removed.slot} yielded ${removed.title} back to queue (${targetThreads}T limit)` });
    }
    while (job.workers.length < targetThreads && job.queue.length > 0) {
      const usedSlots = new Set(job.workers.map(w => w.slot));
      let slot = 1;
      while (usedSlots.has(slot)) slot++;
      const gid = job.queue.shift();
      const g = state.games.find(x => x.id === gid);
      if (!g) continue;
      const sys = state.systems.find(s => s.id === g.systemId);
      const st0 = SCRAPE_STAGES[0];
      const w = {
        slot, gameId: gid, title: g.title, systemId: g.systemId,
        consoleShort: g.consoleShort, planet: sys ? sys.planet : 0,
        stageIdx: 0, stage: st0.label, mediaKind: st0.mediaKind,
        mediaIdx: 1, mediaTotal: SCRAPE_STAGES.length, pct: Math.round(100 / SCRAPE_STAGES.length), msAccum: 0
      };
      job.workers.push(w);
      job.itemStatus[gid] = { state: "scraping", slot, stage: st0.label, mediaKind: st0.mediaKind, pct: w.pct, addedCount: 0 };
      job.log.unshift({ ts: scraperStamp(), slot, sys: g.consoleShort, text: `T${slot} started ${g.title} (${g.consoleShort})` });
    }
    job.workers.sort((a, b) => a.slot - b.slot);
    if (job.log.length > 80) job.log.length = 80;
    job.rpm = job.paused ? 0 : Math.min(90, job.workers.length * 22);
  }

  function startScrapeJob(mode = "filtered") {
    const filt = getScraperFilteredGames();
    let targets = [];
    if (mode === "selected") {
      targets = state.games.filter(g => state.tools.scrapeSelectedIds.includes(g.id) && !g.nomultiscrape);
      if (!targets.length) {
        const cur = state.games.find(g => g.id === state.tools.scrapeGameId);
        if (cur && !cur.nomultiscrape) targets = [cur];
      }
    } else if (mode === "all") {
      targets = state.games.filter(g => !g.nomultiscrape);
    } else {
      targets = filt.filter(g => !g.nomultiscrape && g.scrapeMissing && g.scrapeMissing.length > 0);
      if (!targets.length) targets = filt.filter(g => !g.nomultiscrape);
      if (!targets.length) targets = state.games.filter(g => !g.nomultiscrape);
    }
    const job = makeEmptyScrapeJob();
    job.active = targets.length > 0;
    job.total = targets.length;
    job.queue = targets.map(g => g.id);
    targets.forEach(g => {
      job.itemStatus[g.id] = { state: "queued", slot: 0, stage: "Queued", mediaKind: null, pct: 0, addedCount: 0 };
    });
    job.log.unshift({ ts: scraperStamp(), slot: 0, sys: "DB", text: `[${state.tools.scrapeProvider}] Queued ${targets.length} titles across ${state.scraperQuota.threads} threads` });
    state.tools.scrapeJob = job;
    state.tools.activeTool = "scraper";
    state.tools.sub = "";
    rebalanceScrapeWorkers();
    if (job.workers[0]) state.tools.scrapeGameId = job.workers[0].gameId;
    navigate("tools");
  }

  function renderPreservingCaret() {
    const active = document.activeElement;
    const focusId = active && (active.id === "tool-scrape-search" || active.id === "search-text-input") ? active.id : null;
    const caret = focusId ? active.selectionStart : null;
    render();
    if (focusId) {
      const fresh = document.getElementById(focusId);
      if (fresh) { fresh.focus(); if (caret !== null) fresh.setSelectionRange(caret, caret); }
    }
  }

  function tickScrapeJob(dtMs) {
    const job = state.tools.scrapeJob;
    if (!job || !job.active || job.paused) return;
    let changed = false;
    const completedWorkers = [];
    for (const w of job.workers) {
      w.msAccum += dtMs;
      const stepMs = 285 + ((w.slot - 1) % 3) * 45;
      if (w.msAccum >= stepMs) {
        w.msAccum = 0;
        if (w.stageIdx + 1 < SCRAPE_STAGES.length) {
          w.stageIdx++;
          const st = SCRAPE_STAGES[w.stageIdx];
          w.stage = st.label;
          w.mediaKind = st.mediaKind;
          w.mediaIdx = w.stageIdx + 1;
          w.pct = Math.round(((w.stageIdx + 1) / SCRAPE_STAGES.length) * 100);
          state.scraperQuota.used = Math.min(state.scraperQuota.max, state.scraperQuota.used + 1);
          job.quotaDelta++;
          job.itemStatus[w.gameId] = { state: "scraping", slot: w.slot, stage: w.stage, mediaKind: w.mediaKind, pct: w.pct, addedCount: 0 };
          changed = true;
        } else {
          completedWorkers.push(w);
          changed = true;
        }
      }
    }
    if (completedWorkers.length) {
      for (const cw of completedWorkers) {
        const g = state.games.find(x => x.id === cw.gameId);
        const added = g && g.scrapeMissing && g.scrapeMissing.length ? g.scrapeMissing.length : 1;
        if (g) g.scrapeMissing = [];
        job.done++;
        job.itemStatus[cw.gameId] = { state: "done", slot: cw.slot, stage: "Cached", mediaKind: null, pct: 100, addedCount: added };
        job.log.unshift({ ts: scraperStamp(), slot: cw.slot, sys: cw.consoleShort, text: `T${cw.slot} ✓ ${cw.title} (+${added} media cached)` });
        job.workers = job.workers.filter(x => x.slot !== cw.slot);
      }
      rebalanceScrapeWorkers();
      if (job.workers.length === 0 && job.queue.length === 0) {
        job.active = false;
        job.completed = true;
        job.rpm = 0;
        job.log.unshift({ ts: scraperStamp(), slot: 0, sys: "DB", text: `Batch complete: ${job.done} scraped, ${job.failed} failed (+${job.quotaDelta} quota)` });
        showNotice("Batch Scrape Complete", `${job.done} titles cached cleanly`, "badge-success");
      }
    }
    if (changed) {
      if (state.route.screen === "tools" && state.tools.activeTool === "scraper") {
        renderPreservingCaret();
      } else {
        const pill = document.getElementById("hdr-scrape-pill");
        if (pill) {
          const spanEl = pill.querySelector("span:last-child");
          if (spanEl) spanEl.textContent = `${job.paused ? "Paused" : "Scraping"} ${job.done}/${job.total} · ${state.scraperQuota.threads}T`;
        }
      }
    }
  }

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp01((t - a) / (b - a));
  const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const easeInOut = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  function computeScreenId() {
    if (state.overlay === "rewind") return "rewind";
    if (state.overlay === "cheat-search") return "cheat-search";
    if (state.overlay === "pause") return `pause/${state.pausePage}`;
    if (state.overlay) return `overlay/${state.overlay}`;
    if (state.launchMarquee) return "launch-marquee";
    const r = state.route;
    if (r.screen === "splash") return "splash";
    if (r.screen === "home") return "home";
    if (r.screen === "library") return state.lib.viewMode === "consoles" ? "library/consoles" : `library/games/${state.lib.system}`;
    if (r.screen === "game") return state.gamePage.subpage ? `game-details/${state.gamePage.subpage}` : `game-details/${state.gamePage.tab}`;
    if (r.screen === "collections") return "collections";
    if (r.screen === "tools") return state.tools.activeTool ? `tools/${state.tools.activeTool}${state.tools.sub ? "/" + state.tools.sub : ""}` : "settings/tools";
    if (r.screen === "settings") {
      if (r.settingsSub === "console-page") return `settings/consoles/${r.consoleId}${r.consoleSub ? "/" + r.consoleSub : ""}`;
      return r.settingsSub ? `settings/${r.settingsSection}/${r.settingsSub}` : `settings/${r.settingsSection}`;
    }
    if (r.screen === "playing") return "playing";
    return r.screen;
  }

  function applyThemeAttrs() {
    const html = document.documentElement;
    const app = state.settings.Appearance;
    html.dataset.appearance = app === "light" ? "light" : "dark";
    html.dataset.lightTone = state.lightPreset || "dawn";
    html.dataset.textSize = state.settings.TextSize || "default";
    html.dataset.reducedMotion = state.settings.ReducedMotion === "on" ? "on" : "off";
    const stage = document.getElementById("stage-frame");
    if (stage) {
      stage.classList.toggle("aspect-16x9", state.aspect === "16x9");
      stage.classList.toggle("aspect-16x10", state.aspect !== "16x9");
    }
    updateViewportScale();
  }

  function updateViewportScale() {
    const stage = document.getElementById("stage-frame");
    if (!stage) return;
    const sw = 1920;
    const sh = state.aspect === "16x9" ? 1080 : 1200;
    const scale = Math.min(window.innerWidth / sw, window.innerHeight / sh);
    stage.style.transform = `scale(${scale})`;
  }

  function syncToolbar() {
    const tb = document.getElementById("pilot-toolbar");
    if (!tb) return;
    tb.classList.toggle("hidden", state.toolbarHidden);
    const b10 = document.getElementById("pt-16x10");
    const b9 = document.getElementById("pt-16x9");
    const bNight = document.getElementById("pt-night");
    const bDawn = document.getElementById("pt-dawn");
    const bDusk = document.getElementById("pt-dusk");
    const bRm = document.getElementById("pt-rm");
    const pid = document.getElementById("pt-screen-id");
    if (b10) b10.classList.toggle("on", state.aspect === "16x10");
    if (b9) b9.classList.toggle("on", state.aspect === "16x9");
    const isLight = state.settings.Appearance === "light";
    const tone = state.lightPreset || "dawn";
    if (bNight) bNight.classList.toggle("on", !isLight);
    if (bDawn) bDawn.classList.toggle("on", isLight && tone === "dawn");
    if (bDusk) bDusk.classList.toggle("on", isLight && tone === "dusk");
    if (bRm) {
      const rmOn = state.settings.ReducedMotion === "on";
      bRm.classList.toggle("on", rmOn);
      bRm.textContent = `Reduced Motion: ${rmOn ? "On" : "Off"}`;
    }
    if (pid) pid.textContent = `Screen: ${computeScreenId()}`;
  }

  function showNotice(title, body = "", badgeClass = "badge-corona") {
    state.notice = { title, body, badgeClass };
    renderNotice();
    if (noticeTimer) clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      state.notice = null;
      renderNotice();
    }, 3200);
  }

  function renderNotice() {
    const layer = document.getElementById("notice-layer");
    if (!layer) return;
    if (!state.notice) { layer.innerHTML = ""; return; }
    layer.innerHTML = `
      <div class="notice-toast">
        <span class="badge-pill ${state.notice.badgeClass || 'badge-corona'}">${PilotArt.escHtml(state.notice.title)}</span>
        ${state.notice.body ? `<span style="font-size:13.5px;color:#F4F1EC;">${PilotArt.escHtml(state.notice.body)}</span>` : ""}
      </div>
    `;
  }

  function refreshHeaderStatus() {
    const pill = document.querySelector(".ec-pad-pill span:last-child");
    if (pill) {
      const p1 = state.playerSlots && state.playerSlots.find(s => s.seat === 1 && s.connected);
      pill.textContent = state.pad.connected ? `P1 · ${state.pad.type}` : (p1 ? "KB · Seat 1" : "KB+Mouse");
    }
  }

  function render() {
    applyThemeAttrs();
    syncToolbar();

    const screenLayer = document.getElementById("screen-layer");
    const splashMount = document.getElementById("splash-mount");
    const overlayLayer = document.getElementById("overlay-layer");

    if (state.route.screen === "splash") {
      splashMount.innerHTML = PilotScreensMain.renderSplashHtml(state);
      screenLayer.innerHTML = PilotScreensMain.renderHome(state);
      renderSplashFrame(state.splash.t);
    } else {
      splashMount.innerHTML = "";
      screenLayer.style.opacity = "1";
      if (state.route.screen === "home") screenLayer.innerHTML = PilotScreensMain.renderHome(state);
      else if (state.route.screen === "library") screenLayer.innerHTML = PilotScreensMain.renderLibrary(state);
      else if (state.route.screen === "game") screenLayer.innerHTML = PilotScreensMain.renderGameDetails(state);
      else if (state.route.screen === "collections") screenLayer.innerHTML = PilotScreensMain.renderCollections(state);
      else if (state.route.screen === "tools") screenLayer.innerHTML = PilotScreensToolsSettings.renderTools(state);
      else if (state.route.screen === "settings") screenLayer.innerHTML = PilotScreensToolsSettings.renderSettings(state);
      else if (state.route.screen === "playing") screenLayer.innerHTML = PilotScreensOverlays.renderPlayingSession(state);
    }

    if (state.launchMarquee) overlayLayer.innerHTML = PilotScreensOverlays.renderLaunchMarquee(state);
    else if (state.overlay) overlayLayer.innerHTML = PilotScreensOverlays.renderActiveOverlay(state);
    else overlayLayer.innerHTML = "";

    if (state.overlay === "rewind") drawRewindCanvases(false);

    renderNotice();

    const active = document.activeElement;
    if (!active || !["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName)) {
      PilotInput.ensureFocus();
    }
  }

  function renderSplashFrame(rawT) {
    if (state.route.screen !== "splash") return;
    const t = clamp01(rawT);
    const is16x9 = state.aspect === "16x9";
    const W = 1920;
    const H = is16x9 ? 1080 : 1200;

    const screenLayer = document.getElementById("screen-layer");
    const cosmos = document.getElementById("splash-cosmos-bg");
    const stars = document.getElementById("stars-layer");
    const pill = document.getElementById("splash-status-pill");
    const orbitWrap = document.getElementById("orbit-ring-wrap");
    const mainEl = document.getElementById("orbit-main-ellipse");
    const innerEl = document.getElementById("orbit-inner-ellipse");
    const anchor = document.getElementById("eclipse-anchor");
    const solar = document.getElementById("solar-disc");
    const moon = document.getElementById("moon-disc");
    const rim = document.getElementById("corona-rim");
    const mid = document.getElementById("corona-mid");
    const outer = document.getElementById("corona-outer");
    const flare = document.getElementById("diamond-flare");
    const lockup = document.getElementById("brand-lockup");
    const rule = document.getElementById("lockup-rule");
    const earlySkip = document.getElementById("btn-early-skip");
    if (!anchor || !cosmos) return;

    const homeMoonGroup = document.getElementById("home-svg-moon-group");
    const homeTerrainGroup = document.getElementById("home-terrain-group");
    const reduced = state.settings.ReducedMotion === "on";
    if (reduced) {
      const fade = easeOut(span(t, 0.25, 0.9));
      cosmos.style.opacity = (1 - fade).toFixed(3);
      stars.style.opacity = (1 - fade).toFixed(3);
      pill.style.opacity = (1 - fade).toFixed(3);
      orbitWrap.style.opacity = "0";
      anchor.style.opacity = (1 - fade).toFixed(3);
      lockup.style.opacity = (1 - fade).toFixed(3);
      earlySkip.style.opacity = "0";
      screenLayer.style.opacity = fade.toFixed(3);
      if (homeMoonGroup) homeMoonGroup.style.opacity = "1";
      if (homeTerrainGroup) homeTerrainGroup.style.transform = "";
      return;
    }

    const shiftLeft = easeInOut(span(t, 0.36, 0.58));
    const morph = easeInOut(span(t, 0.76, 1.00));
    const preX = lerp(W * 0.50, 492, shiftLeft);
    const preY = lerp(H * 0.47, is16x9 ? H * 0.445 : H * 0.438, shiftLeft);
    const moonTarget = PilotArt.ECLIPSE_MOON || { cx: 230, cy: 215, r: 125 };
    const ex = lerp(preX, moonTarget.cx, morph);
    const ey = lerp(preY, moonTarget.cy, morph);
    const targetScale = moonTarget.r / 154;
    const sc = lerp(1.0, targetScale, morph);
    anchor.style.transform = `translate3d(${ex.toFixed(1)}px, ${ey.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;

    const sunAlpha = easeOut(span(t, 0, 0.07)) * (1 - easeOut(span(t, 0.19, 0.27)));
    if (state.settings["AppSettings.EmuSenSplash"] !== "Moonrise") solar.style.opacity = sunAlpha.toFixed(3);
    const moonX = t < 0.09 ? lerp(-68, -10, easeOut(span(t, 0, 0.09))) : lerp(-10, 0, easeOut(span(t, 0.09, 0.23)));
    const moonY = t < 0.09 ? lerp(-18, -3, easeOut(span(t, 0, 0.09))) : lerp(-3, 0, easeOut(span(t, 0.09, 0.23)));
    moon.style.transform = `translate3d(${moonX.toFixed(1)}px, ${moonY.toFixed(1)}px, 0)`;

    const handoverOut = easeInOut(span(t, 0.90, 1.00));
    const handoverIn = easeInOut(span(t, 0.88, 0.98));
    moon.style.opacity = (1 - handoverOut).toFixed(3);
    if (homeMoonGroup) homeMoonGroup.style.opacity = handoverIn.toFixed(3);

    const terrainRise = easeInOut(span(t, 0.76, 0.97));
    if (homeTerrainGroup) {
      homeTerrainGroup.style.opacity = terrainRise.toFixed(3);
      homeTerrainGroup.style.transform = `translate3d(0, ${lerp(56, 0, terrainRise).toFixed(1)}px, 0)`;
    }

    const heroGame = state.games.find(g => g.id === state.homeHeroId) || state.games[0];
    if (heroGame && heroGame.accent && state.settings["AppSettings.EmuSenSplash"] !== "Moonrise") {
      const isLight = state.settings.Appearance === "light";
      const midTint = PilotArt.mixHex(isLight ? "#FFC588" : "#F6E7D8", heroGame.accent, morph * (isLight ? 0.44 : 0.72));
      const outerTint = PilotArt.mixHex(isLight ? "#F5989B" : "#F3C9D2", heroGame.accent, morph * (isLight ? 0.46 : 0.78));
      mid.style.background = `radial-gradient(circle, rgba(255,248,238,0.44) 0%, ${PilotArt.hexRgba(midTint, 0.28)} 44%, ${PilotArt.hexRgba(outerTint, 0.12)} 64%, transparent 78%)`;
      outer.style.background = `radial-gradient(circle, ${PilotArt.hexRgba(midTint, 0.24)} 0%, ${PilotArt.hexRgba(outerTint, 0.18)} 28%, ${PilotArt.hexRgba(outerTint, 0.05)} 54%, transparent 78%)`;
    }

    const coronaRise = easeOut(span(t, 0.08, 0.25));
    rim.style.opacity = (coronaRise * (1 - handoverOut)).toFixed(3);
    mid.style.opacity = (coronaRise * (1 - handoverOut)).toFixed(3);
    outer.style.opacity = (coronaRise * (1 - handoverOut)).toFixed(3);

    stars.style.opacity = (easeOut(span(t, 0, 0.08)) * (1 - easeInOut(span(t, 0.74, 0.92)))).toFixed(3);
    cosmos.style.opacity = (1 - easeInOut(span(t, 0.76, 0.94))).toFixed(3);
    pill.style.opacity = (easeOut(span(t, 0.04, 0.16)) * (1 - easeOut(span(t, 0.74, 0.85)))).toFixed(3);

    const orbitIn = easeOut(span(t, 0.17, 0.30));
    const orbitOut = easeInOut(span(t, 0.74, 0.88));
    const rx = lerp(452, 358, shiftLeft) * lerp(1, 0.92, morph);
    const ry = lerp(208, 196, shiftLeft) * lerp(1, 0.92, morph);
    mainEl.setAttribute("rx", rx.toFixed(1));
    mainEl.setAttribute("ry", ry.toFixed(1));
    innerEl.setAttribute("rx", lerp(254, 240, shiftLeft).toFixed(1));
    innerEl.setAttribute("ry", lerp(254, 240, shiftLeft).toFixed(1));
    orbitWrap.style.opacity = (orbitIn * (1 - orbitOut)).toFixed(3);
    orbitWrap.style.transform = `translate3d(${ex.toFixed(1)}px, ${ey.toFixed(1)}px, 0)`;

    const sweepDeg = t * state.splash.durationSec * (360 / 5.0);
    const turnRad = -9 * Math.PI / 180;
    PilotScreensMain.ORBIT_SYSTEMS.forEach((p, idx) => {
      const el = document.getElementById(`pnode-${idx}`);
      const cap = document.getElementById(`pcap-${idx}`);
      if (!el || !cap) return;
      const stag = easeOut(span(t, 0.18 + idx * 0.02, 0.31 + idx * 0.02));
      const theta = ((p.baseDeg + sweepDeg) * Math.PI) / 180;
      const ox = rx * Math.cos(theta);
      const oy = ry * Math.sin(theta);
      const px = ex + ox * Math.cos(turnRad) - oy * Math.sin(turnRad);
      const py = ey + ox * Math.sin(turnRad) + oy * Math.cos(turnRad);
      el.style.opacity = (stag * (1 - orbitOut)).toFixed(3);
      el.style.zIndex = Math.sin(theta) >= 0 ? 14 : 9;
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${lerp(0.82, 1.1, (Math.sin(theta)+1)*0.5).toFixed(3)})`;
      cap.classList.toggle("flip-left", ox < -36);
    });

    const flareRise = easeOut(span(t, 0.46, 0.58));
    flare.style.opacity = (flareRise * lerp(1.0, 0.72, morph) * (1 - handoverOut)).toFixed(3);

    const lockIn = easeOut(span(t, 0.49, 0.65));
    const lockOut = easeInOut(span(t, 0.74, 0.86));
    lockup.style.opacity = (lockIn * (1 - lockOut)).toFixed(3);
    lockup.style.transform = `translate3d(0, ${(lerp(26,0,lockIn) - lerp(0,18,lockOut)).toFixed(1)}px, 0)`;
    rule.style.transform = `scaleX(${easeOut(span(t, 0.52, 0.68)).toFixed(3)})`;
    earlySkip.style.opacity = (easeOut(span(t, 0.14, 0.24)) * (1 - easeOut(span(t, 0.48, 0.56)))).toFixed(3);

    screenLayer.style.opacity = easeInOut(span(t, 0.76, 0.97)).toFixed(3);
  }

  function pushHistory() {
    state.history.push(deepClone({
      route: state.route,
      tools: { activeTool: state.tools.activeTool, sub: state.tools.sub },
      gamePage: { id: state.gamePage.id, tab: state.gamePage.tab, subpage: state.gamePage.subpage }
    }));
    if (state.history.length > 20) state.history.shift();
  }

  function navigate(screen, opts = {}) {
    pushHistory();
    state.overlay = null;
    state.route.screen = screen;
    state.route.breadcrumb = null;
    if (opts.settingsSection) state.route.settingsSection = opts.settingsSection;
    if (opts.settingsSub !== undefined) state.route.settingsSub = opts.settingsSub;
    if (opts.consoleId) state.route.consoleId = opts.consoleId;
    if (opts.consoleSub !== undefined) state.route.consoleSub = opts.consoleSub;
    render();
  }

  function skipSplash() {
    if (state.route.screen !== "splash") return;
    state.splash.t = 1;
    state.splash.playing = false;
    state.route.screen = "home";
    render();
  }

  function replaySplash() {
    state.overlay = null;
    state.launchMarquee = null;
    state.route.screen = "splash";
    state.splash.t = 0;
    state.splash.playing = true;
    render();
  }

  function goBack() {
    if (state.rebindListen) { state.rebindListen = null; render(); return; }
    if (state.launchMarquee) { state.launchMarquee = null; showNotice("Launch Cancelled", "", "badge-neutral"); render(); return; }
    if (state.overlay) {
      if (state.overlay === "rewind") {
        closeRewindOverlay();
        return;
      }
      if (state.overlay === "cheat-search") {
        closeCheatSearch();
        return;
      }
      if (state.overlay === "pause") {
        if (state.pausePage.startsWith("opt-")) { state.pausePage = "options"; render(); return; }
        if (state.pausePage !== "main") { state.pausePage = "main"; render(); return; }
      }
      if (state.overlay === "home-card" && state.homeCardSub !== "main") { state.homeCardSub = "main"; render(); return; }
      if (state.overlay === "list-card" && state.listCardSub !== "main") { state.listCardSub = "main"; render(); return; }
      state.overlay = null;
      render();
      return;
    }
    if (state.route.screen === "game" && state.gamePage.subpage) { state.gamePage.subpage = ""; render(); return; }
    if (state.route.screen === "tools" && state.tools.sub) { state.tools.sub = ""; render(); return; }
    if (state.route.screen === "tools" && state.tools.activeTool) {
      state.tools.activeTool = null;
      if (state.history.length > 0) {
        const prev = state.history.pop();
        state.route = prev.route;
        state.gamePage.id = prev.gamePage.id;
        state.gamePage.tab = prev.gamePage.tab;
        state.gamePage.subpage = prev.gamePage.subpage;
        if (state.route.screen === "splash") state.route.screen = "home";
        render();
        return;
      }
      navigate("settings", { settingsSection: "tools", settingsSub: null });
      return;
    }
    if (state.route.screen === "library" && state.lib.viewMode !== "consoles") {
      const prev = state.history.length > 0 ? state.history[state.history.length - 1] : null;
      if (state.lib.system.startsWith("col:") && prev && prev.route.screen === "collections") {
        // Fall through to history pop back to collections
      } else {
        if (state.lib.system !== "all" && !state.lib.system.startsWith("col:") && state.lib.system !== "fav") {
          state.lib.consoleFocusId = state.lib.system;
        } else if (state.lib.system === "all") {
          state.lib.consoleFocusId = "all";
        }
        state.lib.viewMode = "consoles";
        render();
        return;
      }
    }
    if (state.route.screen === "settings") {
      if (state.route.settingsSub === "console-page" && state.route.consoleSub) { state.route.consoleSub = ""; render(); return; }
      if (state.route.settingsSub) { state.route.settingsSub = null; render(); return; }
    }
    if (state.history.length > 0) {
      const prev = state.history.pop();
      state.route = prev.route;
      state.tools.activeTool = prev.tools.activeTool;
      state.tools.sub = prev.tools.sub;
      state.gamePage.id = prev.gamePage.id;
      state.gamePage.tab = prev.gamePage.tab;
      state.gamePage.subpage = prev.gamePage.subpage;
      if (state.route.screen === "splash") state.route.screen = "home";
      render();
      return;
    }
    if (state.route.screen !== "home") navigate("home");
    else openOverlay("home-card");
  }

  function stepLibraryConsole(dir) {
    const ids = ["all", ...state.systems.map(s => s.id)];
    const curIdx = ids.indexOf(state.lib.system);
    const baseIdx = curIdx >= 0 ? curIdx : 0;
    const next = ids[(baseIdx + dir + ids.length) % ids.length];
    state.lib.system = next;
    state.lib.viewMode = "games";
    state.lib.letter = "★";
    if (next !== "all") state.lib.consoleFocusId = next;
    else state.lib.consoleFocusId = "all";
    const gList = PilotScreensMain.getFilteredLibraryGames(state);
    if (gList.length && !gList.some(g => g.id === state.lib.selectedGameId)) {
      state.lib.selectedGameId = gList[0].id;
    }
    render();
  }

  function cycleMainTab(dir) {
    if (state.overlay || state.route.screen === "playing" || state.route.screen === "splash") return;
    if (state.route.screen === "library" && state.lib.viewMode !== "consoles") {
      stepLibraryConsole(dir);
      return;
    }
    const cur = state.route.screen === "game" ? "library" : state.route.screen;
    const idx = MAIN_TABS.indexOf(cur);
    const next = MAIN_TABS[(Math.max(0, idx) + dir + MAIN_TABS.length) % MAIN_TABS.length];
    if (next === "library") state.lib.viewMode = "consoles";
    if (next === "tools") state.tools.activeTool = null;
    if (next === "settings") state.route.settingsSub = null;
    navigate(next);
  }

  function cycleSubTab(dir) {
    if (state.overlay === "rewind") {
      stepRewindBy(dir);
      return;
    }
    if (state.overlay === "cheat-search") {
      const tabs = ["save", "watch", "cli"];
      const idx = Math.max(0, tabs.indexOf(state.cheatSearch.rightTab || "save"));
      state.cheatSearch.rightTab = tabs[(idx + dir + tabs.length) % tabs.length];
      render();
      return;
    }
    if (state.overlay === "pause") {
      const pages = ["main","save","load","options","leave"];
      const idx = Math.max(0, pages.indexOf(state.pausePage));
      state.pausePage = pages[(idx + dir + pages.length) % pages.length];
      render();
      return;
    }
    if (state.overlay) return;
    if (state.route.screen === "library") {
      if (state.lib.viewMode === "consoles") {
        const items = PilotScreensMain.getConsolesListing ? PilotScreensMain.getConsolesListing(state) : [];
        const keys = items.map(it => it.key);
        if (keys.length) {
          const curIdx = Math.max(0, keys.indexOf(state.lib.consoleFocusId || keys[0]));
          const nxtIdx = Math.max(0, Math.min(keys.length - 1, curIdx + dir * 4));
          state.lib.consoleFocusId = keys[nxtIdx];
          render();
        }
      } else {
        const lets = PilotScreensMain.getAvailableLetters ? PilotScreensMain.getAvailableLetters(state) : ["★", "#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
        const curIdx = Math.max(0, lets.indexOf(state.lib.letter || "★"));
        state.lib.letter = lets[(curIdx + dir + lets.length) % lets.length];
        const gList = PilotScreensMain.getFilteredLibraryGames(state);
        if (gList.length) state.lib.selectedGameId = gList[0].id;
        render();
      }
    } else if (state.route.screen === "game" && !state.gamePage.subpage) {
      const tabs = ["overview","states","media","details","options","cheats"];
      state.gamePage.tab = tabs[(tabs.indexOf(state.gamePage.tab) + dir + tabs.length) % tabs.length];
      render();
    } else if (state.route.screen === "game" && state.gamePage.subpage === "viewer") {
      const mediaList = PilotData.MEDIA_KINDS.filter(m => m.key !== "manual");
      state.gamePage.viewerIdx = ((state.gamePage.viewerIdx || 0) + dir + mediaList.length) % mediaList.length;
      render();
    } else if (state.route.screen === "game" && state.gamePage.subpage === "pdf") {
      state.gamePage.pdfPage = Math.max(0, Math.min(PilotData.MANUAL_PAGES.length - 1, (state.gamePage.pdfPage || 0) + dir));
      render();
    } else if (state.route.screen === "collections") {
      const fs = ["all","smart","custom"];
      state.colFilter = fs[(fs.indexOf(state.colFilter || "all") + dir + fs.length) % fs.length];
      render();
    } else if (state.route.screen === "tools" && state.tools.activeTool === "shaders") {
      const scopes = state.systems.map(s => s.id);
      const curIdx = Math.max(0, scopes.indexOf(state.shaderUi.scope || "snes"));
      const nextScope = scopes[(curIdx + dir + scopes.length) % scopes.length];
      state.shaderUi.scope = nextScope;
      state.shaderUi.presetId = PilotScreensToolsSettings.getActiveShaderId(state, nextScope);
      state.shaderUi.folder = "all";
      render();
    } else if (state.route.screen === "settings") {
      if (state.route.settingsSection === "controllers" && state.route.settingsSub === "bindings") {
        const sIds = state.systems.map(s => s.id);
        const idx = Math.max(0, sIds.indexOf(state.ctrlPage.consoleId));
        state.ctrlPage.consoleId = sIds[(idx + dir + sIds.length) % sIds.length];
        state.ctrlPage.variantOverride = null;
        state.ctrlPage.profileName = "Default";
        render();
      } else if (state.route.settingsSection === "controllers" && state.route.settingsSub) {
        const subs = ["players","bindings","hotkeys","tester"];
        state.route.settingsSub = subs[(Math.max(0, subs.indexOf(state.route.settingsSub)) + dir + subs.length) % subs.length];
        render();
      } else if (!state.route.settingsSub) {
        const ids = PilotScreensToolsSettings.SECTIONS_META.map(s => s.id);
        state.route.settingsSection = ids[(ids.indexOf(state.route.settingsSection) + dir + ids.length) % ids.length];
        render();
      }
    }
  }

  function openOverlay(name, opts = {}) {
    state.overlay = name;
    if (name === "pause") {
      state.pausePage = opts.page || "main";
      ensureGameRamInitialized(state.playSession.gameId);
    }
    if (name === "home-card") state.homeCardSub = "main";
    if (name === "list-card") state.listCardSub = "main";
    render();
  }

  function closeOverlay() {
    state.overlay = null;
    state.questionDialog = null;
    state.textInputModal = null;
    state.collectionEditorModal = null;
    render();
  }

  function actuallyLaunchGame(gameId, mode, coreOverride) {
    const game = state.games.find(g => g.id === gameId);
    if (!game) return;
    if (mode === "ask" && game.states.length > 0 && state.settings.ResumeOnLaunch === "Ask") {
      state.resumePrompt = { gameId };
      openOverlay("resume");
      return;
    }
    const modeLabel = mode === "fresh" ? "Fresh Boot" : (mode.startsWith("slot:") ? `Loading Slot ${mode.split(":")[1]}` : (game.states.length ? "Resuming Auto-Save" : "Fresh Boot"));
    state.overlay = null;
    state.resumePrompt = null;
    state.launchMarquee = { gameId, emptyBios: false, elapsedMs: 0, modeLabel, coreOverride: coreOverride || null };
    render();
  }

  // Real Pre-Launch Gate: Core SHA-256 Approval + Required BIOS Check before 3s Marquee
  function launchGame(gameId, mode = "ask", bypassGates = false) {
    const game = state.games.find(g => g.id === gameId);
    if (!game) return;
    const sys = state.systems.find(s => s.id === game.systemId) || state.systems[0];
    const activeCoreName = game.coreOverride || sys.defaultCore;
    const coreObj = sys.cores.find(c => c.name === activeCoreName) || sys.cores[0];
    const skipGates = bypassGates || (state.overlay === "resume" && state.resumePrompt && state.resumePrompt.gameId === gameId);

    if (!skipGates && coreObj && coreObj.status === "Installed" && !coreObj.approved) {
      state.questionDialog = {
        badge: "CORE APPROVAL REQUIRED",
        title: `Trust ${coreObj.name}?`,
        body: `Hosted core "${coreObj.name}" (${coreObj.license}) runs inside EmuSen's Landlock sandbox. Review its binary SHA-256 before first launch.`,
        extraMono: `SHA-256: ${coreObj.sha256} · ${coreObj.binaryPath}`,
        confirmLabel: "Approve & Launch",
        altLabel: "Not Now (Cancel)",
        onConfirm: () => {
          coreObj.approved = true;
          showNotice("Core Approved", `${coreObj.name} trusted by SHA-256`, "badge-success");
          launchGame(gameId, mode, false);
        },
        onAlt: () => { state.overlay = null; state.questionDialog = null; render(); }
      };
      openOverlay("question");
      return;
    }

    const missingFw = sys.firmware.find(f => f.required && f.status === "Missing required");
    if (!skipGates && missingFw) {
      state.questionDialog = {
        badge: "MISSING REQUIRED FIRMWARE",
        title: `${missingFw.file} Missing`,
        body: `${sys.name} requires retail firmware "${missingFw.file}" (${missingFw.sizeLabel}) inside ${state.settings["AppSettings.FirmwareDirectory"] || sys.firmwareDir}.`,
        extraMono: `Expected MD5: ${missingFw.md5}`,
        confirmLabel: "Open Firmware Settings",
        altLabel: "Launch Anyway (Demo)",
        onConfirm: () => {
          state.overlay = null;
          state.questionDialog = null;
          navigate("settings", { settingsSection: "consoles", settingsSub: "console-page", consoleId: sys.id, consoleSub: "firmware" });
        },
        onAlt: () => actuallyLaunchGame(gameId, mode)
      };
      openOverlay("question");
      return;
    }

    actuallyLaunchGame(gameId, mode);
  }

  function bootEmptyConsole(systemId) {
    const sys = state.systems.find(s => s.id === systemId) || state.systems[0];
    const game = state.games.find(g => g.systemId === systemId) || state.games[0];
    state.overlay = null;
    state.launchMarquee = { gameId: game.id, systemId: sys.id, emptyBios: true, elapsedMs: 0, modeLabel: `Booting ${sys.short} BIOS (No Disc)` };
    render();
  }

  function stepSettingByKey(key, dir) {
    const def = PilotData.SETTING_DEFS[key];
    if (!def) return;
    if (def.kind === "switch") {
      state.settings[key] = !state.settings[key];
      if (key === "SwapPadButtons") {
        showNotice("Controls Updated", state.settings[key] ? "Nintendo A/B & X/Y menu swap enabled" : "Standard menu buttons restored", "badge-corona");
      }
      render();
      return;
    }
    if (def.choices && def.choices.length) {
      const cur = String(state.settings[key]);
      const idx = Math.max(0, def.choices.indexOf(cur));
      state.settings[key] = def.choices[(idx + dir + def.choices.length) % def.choices.length];
      render();
    }
  }

  function setShaderParamValue(key, val, explicitScope = null) {
    const scope = explicitScope || state.shaderUi.scope || "snes";
    const activeId = PilotScreensToolsSettings.getActiveShaderId(state, scope);
    const mapKey = `${scope}::${activeId}`;
    if (!state.shaderUi.paramOverrides[mapKey]) state.shaderUi.paramOverrides[mapKey] = {};
    state.shaderUi.paramOverrides[mapKey][key] = val;
    if (scope === "snes" && activeId.startsWith("effect.CRT.") && activeId !== "effect.CRT.lottes") {
      state.settings.ShaderParameters[key] = val;
    }
  }

  function importChtEntries(fileId, gameId, onlyChecked) {
    const f = (PilotData.LIBRETRO_CHT_CATALOG || []).find(x => x.id === fileId);
    const g = state.games.find(x => x.id === gameId);
    if (!f || !g) return;
    const checked = new Set(state.tools.chtCheckedMap[f.id] || f.entries.map(e => e.idx));
    const chosen = onlyChecked ? f.entries.filter(e => checked.has(e.idx)) : f.entries;
    const existing = new Set(g.cheats.map(c => c.code));
    let added = 0;
    let lastId = null;
    chosen.forEach((ent, n) => {
      if (!existing.has(ent.code)) {
        const nid = `imp_${f.id}_${ent.idx}_${Date.now()}_${n}`;
        g.cheats.push({ id: nid, desc: ent.desc, code: ent.code, codec: ent.codec, effect: ent.effect, source: "Database", on: false, notes: `Imported from ${f.filename}` });
        existing.add(ent.code);
        added++;
        lastId = nid;
      }
    });
    state.tools.cheatGameId = g.id;
    if (lastId) state.tools.selectedCheatId = lastId;
    showNotice(added ? `Imported ${added} Cheat${added===1?'':'s'}` : "All Cheats Already Present", `${g.title} · ${f.filename}`, added ? "badge-success" : "badge-neutral");
    render();
  }

  function stepRangeByTag(tag, dir) {
    if (tag === "rewind") {
      stepRewindBy(dir);
    } else if (tag === "shader-split") {
      state.shaderUi.splitPct = Math.max(10, Math.min(90, (state.shaderUi.splitPct ?? 52) + dir * 4));
      render();
    } else if (tag.startsWith("crop:")) {
      const edge = tag.split(":")[1];
      const g = state.games.find(x => x.id === state.gamePage.id);
      if (g) {
        if (!g.crop) g.crop = { mode: "custom", left: 0, right: 0, top: 0, bottom: 0 };
        g.crop.mode = "custom";
        g.crop[edge] = Math.max(0, Math.min(24, (g.crop[edge] || 0) + dir * 2));
        render();
      }
    } else if (tag.startsWith("console-crop:")) {
      const edge = tag.split(":")[1];
      const c = state.consoleSettings[state.route.consoleId];
      if (c) {
        c.overscan = "custom";
        c.crop[edge] = Math.max(0, Math.min(24, (c.crop[edge] || 0) + dir * 2));
        render();
      }
    } else if (tag.startsWith("shader-param:")) {
      const parts = tag.split(":");
      const scope = parts.length === 3 ? parts[1] : (state.shaderUi.scope || "snes");
      const key = parts.length === 3 ? parts[2] : parts[1];
      const activeId = PilotScreensToolsSettings.getActiveShaderId(state, scope);
      const preset = PilotData.SHADERS.presets.find(p => p.id === activeId);
      const def = preset && (preset.params || []).find(p => p.key === key);
      if (def && def.kind === "range") {
        const eff = PilotScreensToolsSettings.getEffectiveShaderParams(state, scope, preset);
        const cur = Number(eff[key] ?? def.def);
        const nxt = Math.max(def.min, Math.min(def.max, +(cur + dir * def.step).toFixed(4)));
        setShaderParamValue(key, nxt, scope);
        render();
      }
    } else if (tag.startsWith("serenity:")) {
      const key = tag.split(":")[1];
      const allP = [...PilotData.SHADERS.boardOrderParams, ...PilotData.SHADERS.extraParams];
      const def = allP.find(p => p.key === key);
      if (def && def.kind === "range") {
        const cur = Number(state.settings.ShaderParameters[key] ?? def.def);
        const nxt = Math.max(def.min, Math.min(def.max, +(cur + dir * def.step).toFixed(2)));
        state.settings.ShaderParameters[key] = nxt;
        render();
      }
    }
  }

  function handleFocusChange(el) {
    const act = el.dataset.onfocusAction;
    if (act === "set-home-hero" && el.dataset.game && state.homeHeroId !== el.dataset.game) {
      state.homeHeroId = el.dataset.game;
      render();
    } else if (act === "select-lib-game" && el.dataset.game && state.lib.selectedGameId !== el.dataset.game) {
      state.lib.selectedGameId = el.dataset.game;
      render();
    } else if (act === "select-lib-console" && el.dataset.system && state.lib.consoleFocusId !== el.dataset.system) {
      state.lib.consoleFocusId = el.dataset.system;
      render();
    } else if (act === "select-col" && el.dataset.col && state.selectedColId !== el.dataset.col) {
      state.selectedColId = el.dataset.col;
      render();
    } else if (act === "focus-setting" && el.dataset.focusKey && state.settingsFocusKey !== el.dataset.focusKey) {
      state.settingsFocusKey = el.dataset.focusKey;
      render();
    } else if (act === "focus-console-tile" && el.dataset.system && state.route.consoleFocusId !== el.dataset.system) {
      state.route.consoleFocusId = el.dataset.system;
      render();
    } else if (act === "focus-tool-row" && el.dataset.tool && state.tools.focusedToolKey !== el.dataset.tool) {
      state.tools.focusedToolKey = el.dataset.tool;
      render();
    }
  }

  function handleWestAction() {
    if (state.route.screen === "home") {
      navigate("game");
      state.gamePage.id = state.homeHeroId;
      state.gamePage.tab = "overview";
      state.gamePage.subpage = "";
      render();
    } else if (state.route.screen === "library") {
      if (state.lib.viewMode === "consoles") {
        if (!state.lib.consoleFocusId || state.lib.consoleFocusId === "all") {
          const allG = PilotScreensMain.getFilteredLibraryGames({ ...state, lib: { ...state.lib, system: "all", letter: "★" } });
          if (allG.length) {
            const pick = allG[Math.floor(Math.random() * allG.length)];
            state.lib.system = "all";
            state.lib.viewMode = "games";
            state.lib.selectedGameId = pick.id;
            showNotice("Random Game", pick.title, "badge-corona");
            render();
          }
        } else {
          navigate("settings", { settingsSection: "consoles", settingsSub: "console-page", consoleId: state.lib.consoleFocusId || "snes", consoleSub: "" });
        }
      } else {
        navigate("game");
        state.gamePage.id = state.lib.selectedGameId;
        state.gamePage.tab = "overview";
        state.gamePage.subpage = "";
        render();
      }
    }
  }

  function handleNorthAction() {
    if (state.route.screen === "home") launchGame(state.homeHeroId, "fresh");
    else if (state.route.screen === "library") {
      if (state.lib.viewMode === "consoles") {
        const orders = ["count", "name", "year"];
        state.lib.consoleSort = orders[(Math.max(0, orders.indexOf(state.lib.consoleSort || "count")) + 1) % orders.length];
        render();
      } else {
        const g = state.games.find(x => x.id === state.lib.selectedGameId);
        if (g) {
          g.fav = !g.fav;
          showNotice(g.fav ? "Added to Favorites" : "Removed from Favorites", g.title, "badge-rose");
          render();
        }
      }
    }
    else if (state.route.screen === "collections") openNewCollectionModal();
  }

  function openNewCollectionModal() {
    state.collectionEditorModal = {
      mode: "custom",
      existingId: null,
      name: `Custom List ${state.collections.filter(c => c.kind === "Custom").length + 1}`,
      gameIds: ["chrono_trigger"]
    };
    openOverlay("col-editor");
  }

  function togglePreviewMute() {
    state.previewMuted = !state.previewMuted;
    showNotice("Preview Clip Audio", state.previewMuted ? "Muted" : "Unmuted", "badge-neutral");
    render();
  }

  function toggleToolbar() { state.toolbarHidden = !state.toolbarHidden; syncToolbar(); }
  function quickSaveInPlay() {
    const g = state.games.find(x => x.id === state.playSession.gameId);
    if (g) {
      const existing = g.states.find(s => s.slot === 1);
      if (existing) existing.when = "Just now";
      else g.states.push({ slot: 1, label: "Slot 1", place: "Live Save", when: "Just now", kind: "metroid_0" });
    }
    showNotice("Saved Slot 1", g ? g.title : "", "badge-success");
  }

  function appendOskChar(ch) { state.searchQuery += ch; render(); }
  function backspaceOskChar() { state.searchQuery = state.searchQuery.slice(0, -1); render(); }
  function submitTextInput() {
    const inp = document.getElementById("modal-text-input");
    const val = inp ? inp.value : (state.textInputModal ? state.textInputModal.value : "");
    const cb = state.textInputModal && state.textInputModal.onSubmit;
    state.overlay = null; state.textInputModal = null;
    if (cb) cb(val);
    render();
  }

  function commitPadRebind(btnName) {
    if (!state.rebindListen) return;
    const { region } = state.rebindListen;
    const conId = state.ctrlPage.consoleId;
    const prof = (state.profiles[conId] || state.profiles.snes).find(p => p.name === state.ctrlPage.profileName);
    if (prof) prof.bindings[region] = btnName;
    state.rebindListen = null;
    showNotice("Binding Saved", `${region} → ${btnName}`, "badge-success");
    render();
  }

  function commitKeyRebind(keyStr) {
    if (!state.rebindListen) return;
    if (state.rebindListen.hotkeyId) {
      const hk = state.hotkeys.find(h => h.id === state.rebindListen.hotkeyId);
      if (hk) { hk.key = keyStr; showNotice("Hotkey Updated", `${hk.label} → ${keyStr}`, "badge-success"); }
    } else if (state.rebindListen.region) {
      const conId = state.ctrlPage.consoleId;
      const prof = (state.profiles[conId] || state.profiles.snes).find(p => p.name === state.ctrlPage.profileName);
      if (prof) prof.keys[state.rebindListen.region] = keyStr;
      showNotice("Key Bound", `${state.rebindListen.region} → ${keyStr}`, "badge-success");
    }
    state.rebindListen = null;
    render();
  }

  function updateTesterDom() {
    const host = document.getElementById("tester-svg-host");
    const scopes = document.getElementById("tester-scopes");
    const switches = document.getElementById("tester-switches");
    const pctEl = document.getElementById("tester-hold-label");
    const barEl = document.getElementById("tester-hold-bar");
    if (!host) return;
    const glyphs = PilotArt.padGlyphs(state.settings, state.pad.type);
    const t = state.tester;
    host.innerHTML = PilotArt.renderGamepad({
      width: 530, height: 320, held: t.held, lx: t.lx, ly: t.ly, rx: t.rx, ry: t.ry,
      labels: { north: glyphs.northRaw, east: glyphs.eastRaw, south: glyphs.southRaw, west: glyphs.westRaw, l1: glyphs.l1, r1: glyphs.r1, l2: glyphs.l2, r2: glyphs.r2 }
    });
    const dz = Number(state.settings.StickDeadzone || 0.5);
    if (scopes) scopes.innerHTML = PilotArt.renderStickScope(t.lx, t.ly, dz, "Left Stick") + PilotArt.renderStickScope(t.rx, t.ry, dz, "Right Stick");
    if (switches) {
      switches.innerHTML = ["South","East","West","North","L1","R1","L2","R2","L3","R3","Start","Select"].map(b => {
        const on = t.held.includes(b);
        return `<div class="fact-chip" style="text-align:center;font-size:11px;${on?'background:var(--success);color:#07080F;font-weight:700;':''}">${b}</div>`;
      }).join("");
    }
    if (pctEl) pctEl.textContent = `${Math.round(t.holdPct || 0)}%`;
    if (barEl) barEl.style.width = `${t.holdPct || 0}%`;
    if (state.playerSlots && state.playerSlots[0]) state.playerSlots[0].heldButtons = [...t.held];
  }

  function handleActionClick(el) {
    const act = el.dataset.action;
    if (!act) return;
    PilotInput.playUiTone("confirm");

    switch (act) {
      case "skip-splash": skipSplash(); break;
      case "nav":
        if (el.dataset.screen === "tools") {
          state.tools.activeTool = null;
          navigate("settings", { settingsSection: "tools", settingsSub: null });
        } else {
          if (el.dataset.screen === "library") state.lib.viewMode = "consoles";
          if (el.dataset.screen === "settings") state.route.settingsSub = null;
          navigate(el.dataset.screen);
        }
        break;
      case "nav-from-overlay":
        state.overlay = null;
        if (el.dataset.screen === "tools") {
          state.tools.activeTool = null;
          navigate("settings", { settingsSection: "tools", settingsSub: null });
        } else {
          if (el.dataset.screen === "library") state.lib.viewMode = "consoles";
          navigate(el.dataset.screen);
        }
        break;
      case "open-settings-sec-from-overlay":
        state.overlay = null;
        state.tools.activeTool = null;
        navigate("settings", { settingsSection: el.dataset.section || "tools", settingsSub: null });
        break;
      case "back": goBack(); break;
      case "open-overlay": openOverlay(el.dataset.overlay, { page: el.dataset.page }); break;
      case "close-overlay": closeOverlay(); break;
      case "home-card-sub": state.homeCardSub = el.dataset.sub; render(); break;
      case "set-list-card-sub": state.listCardSub = el.dataset.sub; render(); break;
      case "toggle-preview-mute": togglePreviewMute(); break;
      case "dismiss-guide-pill": state.hideGuidePill = true; render(); break;
      case "crumb": {
        const idx = Number(el.dataset.idx);
        if (state.route.screen === "game") {
          if (idx === 0) { state.lib.viewMode = "consoles"; navigate("library"); }
          else if (idx === 1) { state.lib.system = state.games.find(g => g.id === state.gamePage.id).systemId; state.lib.viewMode = "games"; navigate("library"); }
          else { state.gamePage.subpage = ""; render(); }
        } else if (state.route.screen === "tools") {
          if (idx === 0) { state.tools.activeTool = null; state.tools.sub = ""; navigate("settings", { settingsSection: "controllers", settingsSub: null }); }
          else if (idx === 1) { state.tools.activeTool = null; state.tools.sub = ""; navigate("settings", { settingsSection: "tools", settingsSub: null }); }
          else if (idx === 2 && state.tools.sub) { state.tools.sub = ""; render(); }
        } else if (state.route.screen === "settings") {
          if (idx === 0) { state.route.settingsSub = null; state.route.consoleSub = ""; render(); }
          else if (idx === 1) { state.route.consoleSub = ""; render(); }
        }
        break;
      }

      // Launch & Home
      case "launch-or-focus-home":
        if (state.homeHeroId === el.dataset.game) launchGame(el.dataset.game, "ask");
        else { state.homeHeroId = el.dataset.game; render(); }
        break;
      case "launch-game": launchGame(el.dataset.game, el.dataset.mode || "ask", el.dataset.bypass === "1"); break;
      case "launch-bios": case "boot-empty-console": bootEmptyConsole(el.dataset.system); break;
      case "cancel-launch": state.launchMarquee = null; showNotice("Launch Cancelled"); render(); break;
      case "open-all-games":
        state.lib.system = "all";
        state.lib.viewMode = "games";
        state.lib.letter = "★";
        state.lib.consoleFocusId = "all";
        navigate("library");
        break;
      case "open-consoles-view": navigate("library"); state.lib.viewMode = "consoles"; render(); break;
      case "open-console-monolith": {
        const sysKey = el.dataset.system || "snes";
        state.lib.consoleFocusId = sysKey;
        state.lib.system = sysKey;
        state.lib.viewMode = "games";
        state.lib.letter = "★";
        const gList = PilotScreensMain.getFilteredLibraryGames(state);
        if (gList.length) state.lib.selectedGameId = gList[0].id;
        render();
        break;
      }
      case "set-console-show": {
        state.lib.consoleShow = el.dataset.show || "all";
        const items = PilotScreensMain.getConsolesListing(state);
        if (items.length && !items.some(it => it.key === state.lib.consoleFocusId)) {
          state.lib.consoleFocusId = items[0].key;
        }
        render();
        break;
      }
      case "cycle-console-sort": {
        const orders = ["count", "name", "year"];
        state.lib.consoleSort = orders[(Math.max(0, orders.indexOf(state.lib.consoleSort || "count")) + 1) % orders.length];
        render();
        break;
      }
      case "step-lib-console":
        stepLibraryConsole(Number(el.dataset.dir) || 1);
        break;
      case "open-settings-sec": navigate("settings", { settingsSection: el.dataset.section || "controllers", settingsSub: null }); break;
      case "open-ctrl-mapping": navigate("settings", { settingsSection: "controllers", settingsSub: "bindings" }); if (el.dataset.system) { state.ctrlPage.consoleId = el.dataset.system; state.ctrlPage.profileName = "Default"; } render(); break;

      case "open-game": {
        state.overlay = null;
        state.resumePrompt = null;
        state.gamePage.id = el.dataset.game;
        state.gamePage.tab = "overview";
        state.gamePage.subpage = "";
        state.gamePage.scrapeQuery = "";
        navigate("game");
        break;
      }
      case "open-game-states": {
        state.overlay = null; state.resumePrompt = null;
        state.gamePage.id = el.dataset.game; state.gamePage.tab = "states"; state.gamePage.subpage = "";
        navigate("game");
        break;
      }
      case "open-game-match": {
        state.gamePage.id = el.dataset.game; state.gamePage.subpage = "scrape"; state.gamePage.scrapeQuery = "";
        navigate("game");
        break;
      }
      case "toggle-fav": {
        const g = state.games.find(x => x.id === el.dataset.game);
        if (g) { g.fav = !g.fav; showNotice(g.fav ? "Added to Favorites" : "Removed from Favorites", g.title, "badge-rose"); render(); }
        break;
      }
      case "jump-system": {
        state.lib.system = el.dataset.system;
        if (el.dataset.system && el.dataset.system !== "all") state.lib.consoleFocusId = el.dataset.system;
        state.lib.viewMode = "games";
        state.lib.letter = "★";
        const gList = PilotScreensMain.getFilteredLibraryGames(state);
        if (gList.length) state.lib.selectedGameId = gList[0].id;
        navigate("library");
        break;
      }

      // Library
      case "set-lib-system":
        if (el.dataset.system === "consoles") { state.lib.viewMode = "consoles"; }
        else {
          state.lib.viewMode = "games";
          state.lib.system = el.dataset.system;
          state.lib.letter = "★";
          const gList = PilotScreensMain.getFilteredLibraryGames(state);
          if (gList.length) state.lib.selectedGameId = gList[0].id;
        }
        state.overlay = null;
        render();
        break;
      case "cycle-lib-system": cycleSubTab(Number(el.dataset.dir) || 1); break;
      case "cycle-lib-filter": {
        const fs = ["every","fav","unplayed","packaged","patched","multidisc","missing"];
        state.lib.filter = fs[(fs.indexOf(state.lib.filter || "every") + 1) % fs.length];
        const gList = PilotScreensMain.getFilteredLibraryGames(state);
        if (gList.length && !gList.some(g => g.id === state.lib.selectedGameId)) state.lib.selectedGameId = gList[0].id;
        render();
        break;
      }
      case "set-lib-filter-val": {
        state.lib.filter = el.dataset.filter;
        state.lib.viewMode = "games";
        state.overlay = null;
        const gList = PilotScreensMain.getFilteredLibraryGames(state);
        if (gList.length && !gList.some(g => g.id === state.lib.selectedGameId)) state.lib.selectedGameId = gList[0].id;
        render();
        break;
      }
      case "cycle-lib-genre": {
        const gs = ["All","Role-Playing","Action","Platformer","Racing","Fighting"];
        state.lib.genre = gs[(gs.indexOf(state.lib.genre) + 1) % gs.length];
        render();
        break;
      }
      case "cycle-lib-sort": {
        const sIds = PilotData.SORT_OPTIONS.map(s => s.id);
        state.lib.sort = sIds[(Math.max(0, sIds.indexOf(state.lib.sort)) + 1) % sIds.length];
        render();
        break;
      }
      case "set-lib-view":
        state.lib.viewMode = el.dataset.mode === "consoles" ? "consoles" : "games";
        render();
        break;
      case "set-lib-letter": {
        state.lib.letter = el.dataset.letter;
        const gList = PilotScreensMain.getFilteredLibraryGames(state);
        if (gList.length && !gList.some(g => g.id === state.lib.selectedGameId)) state.lib.selectedGameId = gList[0].id;
        render();
        break;
      }
      case "step-lib-letter": {
        const lets = PilotScreensMain.getAvailableLetters ? PilotScreensMain.getAvailableLetters(state) : ["★", "#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
        state.lib.letter = lets[(Math.max(0, lets.indexOf(state.lib.letter)) + 1) % lets.length];
        const gList = PilotScreensMain.getFilteredLibraryGames(state);
        if (gList.length && !gList.some(g => g.id === state.lib.selectedGameId)) state.lib.selectedGameId = gList[0].id;
        render();
        break;
      }
      case "clear-lib-filters": state.lib.genre = "All"; state.lib.letter = "★"; state.lib.filter = "every"; render(); break;
      case "launch-or-focus-lib":
        if (state.lib.selectedGameId === el.dataset.game) {
          launchGame(el.dataset.game, "ask");
        } else {
          state.lib.selectedGameId = el.dataset.game;
          render();
        }
        break;
      case "lib-card-activate":
        if (state.lib.selectedGameId === el.dataset.game) {
          state.gamePage.id = el.dataset.game; state.gamePage.tab = "overview"; state.gamePage.subpage = ""; navigate("game");
        } else { state.lib.selectedGameId = el.dataset.game; render(); }
        break;
      case "jump-random-game": {
        const list = PilotScreensMain.getFilteredLibraryGames(state);
        if (list.length) {
          const pick = list[Math.floor(Math.random() * list.length)];
          state.lib.selectedGameId = pick.id; state.overlay = null;
          showNotice("Random Jump", pick.title, "badge-corona"); render();
        }
        break;
      }

      // Game Details & 7 Sub-pages
      case "set-game-tab": state.gamePage.tab = el.dataset.tab; render(); break;
      case "game-subpage": state.gamePage.subpage = el.dataset.sub; render(); break;
      case "open-media-viewer": state.gamePage.subpage = "viewer"; state.gamePage.viewerIdx = Number(el.dataset.idx) || 0; render(); break;
      case "step-viewer": {
        const mediaList = PilotData.MEDIA_KINDS.filter(m => m.key !== "manual");
        state.gamePage.viewerIdx = ((state.gamePage.viewerIdx || 0) + Number(el.dataset.dir) + mediaList.length) % mediaList.length;
        render();
        break;
      }
      case "set-cover-from-viewer": {
        const g = state.games.find(x => x.id === state.gamePage.id);
        if (g) g.coverInUse = el.dataset.kind;
        showNotice("Shelf Cover Updated", el.dataset.kind, "badge-success");
        render();
        break;
      }
      case "viewer-delete-prompt":
        state.questionDialog = { badge: "MEDIA CACHE", title: "Delete Cached Media?", body: "Removes the scraped artwork cache file for this game. Your ROM file stays untouched.", confirmLabel: "Delete Media", danger: true, onConfirm: () => showNotice("Media Removed", "Cleared from local artwork cache", "badge-warn") };
        openOverlay("question");
        break;
      case "open-pdf-viewer": state.gamePage.subpage = "pdf"; state.gamePage.pdfPage = 0; render(); break;
      case "pdf-step": state.gamePage.pdfPage = Math.max(0, Math.min(PilotData.MANUAL_PAGES.length - 1, (state.gamePage.pdfPage || 0) + Number(el.dataset.dir))); render(); break;
      case "pdf-zoom": state.gamePage.pdfZoom = Math.max(70, Math.min(130, (state.gamePage.pdfZoom || 100) + Number(el.dataset.delta))); render(); break;
      case "cycle-game-controller-icon": {
        const g = state.games.find(x => x.id === el.dataset.game);
        if (g) {
          const idx = PilotData.CONTROLLER_ICONS.indexOf(g.controllerIcon);
          g.controllerIcon = PilotData.CONTROLLER_ICONS[(Math.max(0, idx) + 1) % PilotData.CONTROLLER_ICONS.length];
          render();
        }
        break;
      }
      case "toggle-game-field": {
        const g = state.games.find(x => x.id === (el.dataset.game || state.gamePage.id));
        if (g) { g[el.dataset.field] = !g[el.dataset.field]; render(); }
        break;
      }
      case "edit-game-text": {
        const g = state.games.find(x => x.id === state.gamePage.id);
        const fKey = el.dataset.field;
        if (!g) break;
        state.textInputModal = {
          badge: "EDIT METADATA", title: `Edit ${el.dataset.label}`, prompt: `Update ${el.dataset.label} in games.db.`,
          value: String(fKey === "name" ? g.title : (g[fKey] ?? "")),
          onSubmit: (v) => { if (fKey === "name") g.title = v || g.title; else g[fKey] = v; showNotice("Metadata Saved", el.dataset.label, "badge-success"); }
        };
        openOverlay("text-input");
        break;
      }
      case "restore-scraped-game": showNotice("Scraped Metadata Restored", "Original ScreenScraper fields restored.", "badge-success"); break;
      case "choose-game-cover": {
        const g = state.games.find(x => x.id === state.gamePage.id);
        if (g) { g.coverInUse = el.dataset.label; showNotice("Cover Art Set", el.dataset.label, "badge-success"); render(); }
        break;
      }
      case "apply-scrape-query": {
        const inp = document.getElementById("scrape-match-query");
        state.gamePage.scrapeQuery = inp ? inp.value : "";
        render();
        break;
      }
      case "apply-scrape-match": showNotice("Match Applied", `Scraped ${el.dataset.match}`, "badge-success"); state.gamePage.subpage = ""; render(); break;
      case "set-game-crop-mode": {
        const g = state.games.find(x => x.id === state.gamePage.id);
        if (g) {
          const m = el.dataset.mode;
          g.crop = m === "tv" ? { mode: "tv", left: 6, right: 6, top: 4, bottom: 4 } : m === "off" ? { mode: "off", left: 0, right: 0, top: 0, bottom: 0 } : { ...(g.crop || { left: 4, right: 4, top: 2, bottom: 2 }), mode: "custom" };
          render();
        }
        break;
      }
      case "delete-state-prompt": {
        const g = state.games.find(x => x.id === el.dataset.game);
        const slot = Number(el.dataset.slot);
        state.questionDialog = {
          badge: "SAVE STATE", title: `Delete Slot ${slot}?`, body: `Remove saved state Slot ${slot} for ${g ? g.title : "this game"}?`,
          confirmLabel: "Delete Slot", danger: true,
          onConfirm: () => { if (g) g.states = g.states.filter(s => s.slot !== slot); showNotice("Slot Deleted", `Slot ${slot}`, "badge-warn"); }
        };
        openOverlay("question");
        break;
      }
      case "set-game-disc": case "cycle-game-disc": {
        const g = state.games.find(x => x.id === el.dataset.game);
        if (g && g.discs) {
          g.activeDisc = el.dataset.disc !== undefined ? Number(el.dataset.disc) : ((g.activeDisc || 0) + 1) % g.discs.length;
          showNotice("Active Disc Selected", `Disc ${g.activeDisc + 1}`, "badge-corona");
          render();
        }
        break;
      }
      case "toggle-game-face": {
        const g = state.games.find(x => x.id === el.dataset.game);
        const s = state.systems.find(x => x.id === (g ? g.systemId : ""));
        const c = s && s.cores.find(x => x.name === (g.coreOverride || s.defaultCore));
        if (c && c.twoFacesLive) {
          state.coreOptions.sapphire_face = state.coreOptions.sapphire_face === "Cycle Reference (0)" ? "Byte Batched (Live)" : "Cycle Reference (0)";
          showNotice("Sapphire Execution Face", state.coreOptions.sapphire_face, "badge-success");
          render();
        } else {
          showNotice("Two Faces Status", "Cycle Reference active now · Byte Face [Planned]", "badge-neutral");
        }
        break;
      }
      case "cycle-handheld-lcd": {
        const f = PilotData.SHADERS.lcdFilters.map(x => x.name);
        const idx = f.indexOf(state.settings.ShaderParameters.lcdPreset || f[0]);
        state.settings.ShaderParameters.lcdPreset = f[(Math.max(0, idx) + 1) % f.length];
        render();
        break;
      }
      case "verify-game-package": showNotice("Package Verified", "Base ROM + patch layer CRC32 passed 100%.", "badge-success"); break;
      case "pkg-make-self": {
        const g = state.games.find(x => x.id === el.dataset.game);
        if (g) { g.pkg.mode = "self-contained"; g.pkg.status = "ok"; showNotice("Self-Contained Package Created", `${g.title} copied into Packages/`, "badge-success"); render(); }
        break;
      }
      case "pkg-migrate": {
        const g = state.games.find(x => x.id === el.dataset.game);
        if (g) { g.pkg.migrated = true; showNotice("Migrated Saves & Art", `${g.title} assets copied cleanly into package`, "badge-success"); render(); }
        break;
      }
      case "pkg-export-zip": {
        const g = state.games.find(x => x.id === el.dataset.game);
        if (g) { g.pkg.zipped = true; showNotice(".zip Exported", `${g.title}.zip archived cleanly`, "badge-success"); render(); }
        break;
      }
      case "toggle-pkg-identity": {
        const g = state.games.find(x => x.id === el.dataset.game);
        if (g) { g.pkg.identity = g.pkg.identity === "patched" ? "original" : "patched"; showNotice("Scraper Identity", g.pkg.identity === "patched" ? "Using Patched Output Hash" : "Using Original ROM Hash", "badge-corona"); render(); }
        break;
      }
      case "toggle-hide-game": {
        const g = state.games.find(x => x.id === el.dataset.game);
        if (g) { g.hidden = !g.hidden; showNotice(g.hidden ? "Hidden from Library" : "Restored to Library", g.title, "badge-neutral"); render(); }
        break;
      }
      case "cycle-game-core": {
        const g = state.games.find(x => x.id === el.dataset.game);
        const s = state.systems.find(x => x.id === g.systemId);
        const opts = [null, ...s.cores.filter(c => c.status === "Installed").map(c => c.name)];
        g.coreOverride = opts[(opts.indexOf(g.coreOverride) + 1) % opts.length];
        render();
        break;
      }
      case "cycle-game-profile": {
        const g = state.games.find(x => x.id === el.dataset.game);
        const pNames = [null, ...(state.profiles[g.systemId] || []).map(p => p.name)];
        g.profileOverride = pNames[(pNames.indexOf(g.profileOverride) + 1) % pNames.length];
        render();
        break;
      }
      case "cycle-game-standard": {
        const g = state.games.find(x => x.id === el.dataset.game);
        const stds = ["Auto","NTSC","PAL"];
        g.standard = stds[(stds.indexOf(g.standard) + 1) % stds.length];
        render();
        break;
      }
      case "toggle-game-cheat": {
        const g = state.games.find(x => x.id === el.dataset.game);
        const ch = g && g.cheats.find(c => c.id === el.dataset.cheat);
        if (ch) {
          ch.on = !ch.on;
          if (ch.on && ch.notWith && ch.notWith.length) {
            g.cheats.forEach(other => { if (ch.notWith.includes(other.id) && other.on) other.on = false; });
          }
          render();
        }
        break;
      }

      // Collections
      case "open-add-to-col": state.addToColGameId = el.dataset.game; openOverlay("add-to-col"); break;
      case "toggle-game-in-col": {
        const c = state.collections.find(x => x.id === el.dataset.col);
        const gid = el.dataset.game;
        if (c) {
          if (!c.gameIds) c.gameIds = [];
          if (c.gameIds.includes(gid)) c.gameIds = c.gameIds.filter(x => x !== gid);
          else c.gameIds.push(gid);
          render();
        }
        break;
      }
      case "set-col-filter": state.colFilter = el.dataset.filter; render(); break;
      case "toggle-auto-collections": state.autoCollectionsVisible = !state.autoCollectionsVisible; render(); break;
      case "open-collection": state.lib.system = `col:${el.dataset.col}`; state.lib.viewMode = "games"; state.lib.letter = "★"; navigate("library"); break;
      case "new-collection-modal": openNewCollectionModal(); break;
      case "new-smart-collection-modal":
        state.collectionEditorModal = { mode: "smart", name: "RPG Gems (4.8+)", smartRules: { system: "all", genre: "Role-Playing", minRating: "4.8", onlyUnplayed: false } };
        openOverlay("col-editor");
        break;
      case "edit-collection-games-modal": {
        const c = state.collections.find(x => x.id === el.dataset.col);
        if (c) { state.collectionEditorModal = { mode: "custom", existingId: c.id, name: c.name, gameIds: [...(c.gameIds || [])] }; openOverlay("col-editor"); }
        break;
      }
      case "toggle-col-editor-game": {
        const ed = state.collectionEditorModal;
        if (ed) {
          const gid = el.dataset.game;
          ed.gameIds = ed.gameIds.includes(gid) ? ed.gameIds.filter(x => x !== gid) : [...ed.gameIds, gid];
          const inp = document.getElementById("col-ed-name");
          if (inp) ed.name = inp.value;
          render();
        }
        break;
      }
      case "step-smart-rule": {
        const ed = state.collectionEditorModal;
        if (!ed || !ed.smartRules) break;
        const r = ed.smartRules;
        if (el.dataset.rule === "system") {
          const opts = ["all", ...state.systems.map(s => s.id)];
          r.system = opts[(opts.indexOf(r.system) + 1) % opts.length];
        } else if (el.dataset.rule === "genre") {
          const opts = ["all","Role-Playing","Action","Platformer","Racing"];
          r.genre = opts[(opts.indexOf(r.genre) + 1) % opts.length];
        } else if (el.dataset.rule === "minRating") {
          const opts = ["4.0","4.5","4.8"];
          r.minRating = opts[(opts.indexOf(r.minRating) + 1) % opts.length];
        }
        render();
        break;
      }
      case "toggle-smart-rule": {
        const ed = state.collectionEditorModal;
        if (ed && ed.smartRules) { ed.smartRules[el.dataset.rule] = !ed.smartRules[el.dataset.rule]; render(); }
        break;
      }
      case "save-collection-editor": {
        const ed = state.collectionEditorModal;
        const inp = document.getElementById("col-ed-name");
        const nm = (inp && inp.value.trim()) || (ed && ed.name) || "My Collection";
        if (ed && ed.mode === "smart") {
          const id = `smart_${Date.now()}`;
          state.collections.push({ id, name: nm, kind: "Smart", smartRules: { ...ed.smartRules }, badgeClass: "badge-warn", pinned: false, desc: `Dynamic rule collection [Planned]: ${ed.smartRules.genre} · ★${ed.smartRules.minRating}+`, glow: "#F0B45A" });
          state.selectedColId = id;
        } else if (ed && ed.existingId) {
          const ex = state.collections.find(c => c.id === ed.existingId);
          if (ex) { ex.name = nm; ex.gameIds = [...ed.gameIds]; }
        } else if (ed) {
          const id = `col_${Date.now()}`;
          state.collections.push({ id, name: nm, kind: "Custom", badgeClass: "badge-corona", pinned: false, desc: "Player-curated collection.", gameIds: [...ed.gameIds], glow: "#F6E7D8" });
          state.selectedColId = id;
        }
        state.overlay = null; state.collectionEditorModal = null;
        showNotice("Collection Saved", nm, "badge-success"); render();
        break;
      }
      case "rename-collection-modal": {
        const c = state.collections.find(x => x.id === el.dataset.col);
        if (!c) break;
        state.textInputModal = { badge: "RENAME", title: "Rename Collection", prompt: "Enter new name.", value: c.name, onSubmit: (v) => { if (v.trim()) c.name = v.trim(); } };
        openOverlay("text-input");
        break;
      }
      case "toggle-pin-collection": {
        const c = state.collections.find(x => x.id === el.dataset.col);
        if (c) { c.pinned = !c.pinned; showNotice(c.pinned ? "Pinned to Home" : "Unpinned", c.name, "badge-corona"); render(); }
        break;
      }
      case "delete-collection-prompt": {
        const c = state.collections.find(x => x.id === el.dataset.col);
        if (!c) break;
        state.questionDialog = {
          badge: "COLLECTION", title: `Delete "${c.name}"?`, body: "Removes this list only. All ROM files and saves remain untouched.", confirmLabel: "Delete List", danger: true,
          onConfirm: () => { state.collections = state.collections.filter(x => x.id !== c.id); state.selectedColId = state.collections[0].id; showNotice("Collection Deleted", c.name, "badge-neutral"); }
        };
        openOverlay("question");
        break;
      }

      // Tools Hub & 8 Tool Suites
      case "open-tool":
        state.tools.activeTool = el.dataset.tool;
        state.tools.sub = el.dataset.sub || "";
        if (el.dataset.system && el.dataset.tool === "shaders") {
          state.shaderUi.scope = el.dataset.system;
          state.shaderUi.folder = "all";
          state.shaderUi.presetId = PilotScreensToolsSettings.getActiveShaderId(state, el.dataset.system);
        } else if (el.dataset.tool === "shaders") {
          state.shaderUi.presetId = PilotScreensToolsSettings.getActiveShaderId(state, state.shaderUi.scope || "snes");
        }
        if (el.dataset.game) {
          state.tools.pkgGameId = el.dataset.game;
          state.tools.cheatGameId = el.dataset.game;
          const g = state.games.find(x => x.id === el.dataset.game);
          if (g && g.cheats.length) state.tools.selectedCheatId = g.cheats[0].id;
        }
        navigate("tools");
        break;
      case "scan-library": showNotice("Library Scan Complete", `${PilotScreensMain.totalIndexedGames(state).toLocaleString()} games verified · ~/Documents/Roms read-only`, "badge-success"); break;
      case "update-all-cores": state.systems.forEach(s => s.cores.forEach(c => { c.hasUpdate = false; })); showNotice("Cores Updated", "All installed cores are up to date", "badge-success"); render(); break;

      // Tool 1: Cores & BIOS
      case "set-core-filter": state.tools.coreFilter = el.dataset.filter; render(); break;
      case "set-core-sys": {
        state.tools.coreSystemId = el.dataset.system;
        const s = state.systems.find(x => x.id === el.dataset.system);
        if (s && s.cores[0]) state.tools.selectedCoreId = s.cores[0].id;
        render();
        break;
      }
      case "select-core": state.tools.selectedCoreId = el.dataset.core; render(); break;
      case "make-default-core": {
        const s = state.systems.find(x => x.id === el.dataset.system);
        if (s) { s.defaultCore = el.dataset.core; if (state.consoleSettings[s.id]) state.consoleSettings[s.id].core = el.dataset.core; showNotice("Default Core Set", `${s.short} → ${el.dataset.core}`, "badge-success"); render(); }
        break;
      }
      case "approve-core-prompt": {
        const s = state.systems.find(x => x.id === el.dataset.system);
        const c = s && s.cores.find(x => x.id === el.dataset.core);
        if (!c) break;
        state.questionDialog = {
          badge: "APPROVE HOSTED CORE", title: `Trust ${c.name}?`,
          body: `Allow ${c.name} (${c.license}) inside EmuSen's Landlock sandbox. Approval records this exact binary digest.`,
          extraMono: `SHA-256: ${c.sha256}`, confirmLabel: "Approve SHA-256",
          onConfirm: () => { c.approved = true; showNotice("Core Approved", `${c.name} ready to launch`, "badge-success"); }
        };
        openOverlay("question");
        break;
      }
      case "verify-core": showNotice("Core SHA-256 Verified", "Binary digest matches signed EmuSen manifest", "badge-success"); break;
      case "install-core": case "update-core": {
        const s = state.systems.find(x => x.id === el.dataset.system);
        const c = s && s.cores.find(x => x.id === el.dataset.core);
        if (c) { c.status = "Installed"; c.hasUpdate = false; showNotice(act === "install-core" ? "Core Installed" : "Core Updated", c.name, "badge-success"); render(); }
        break;
      }
      case "rollback-core": showNotice("Rolled Back Core", "Restored previous signed build cleanly", "badge-corona"); break;
      case "remove-core-prompt": {
        const s = state.systems.find(x => x.id === el.dataset.system);
        const c = s && s.cores.find(x => x.id === el.dataset.core);
        if (!c) break;
        state.questionDialog = {
          badge: "REMOVE CORE", title: `Remove ${c.name}?`, body: "Removes this hosted binary only. Saves and ROM files stay untouched.", confirmLabel: "Remove Core", danger: true,
          onConfirm: () => { c.status = "Available"; if (s.defaultCore === c.name) s.defaultCore = s.nativeCore; showNotice("Core Removed", c.name, "badge-warn"); }
        };
        openOverlay("question");
        break;
      }
      case "toggle-core-opt": state.coreOptions[el.dataset.opt] = (state.coreOptions[el.dataset.opt] === "true" ? "false" : "true"); render(); break;
      case "step-core-opt": {
        const ch = (el.dataset.choices || "").split("|");
        const cur = state.coreOptions[el.dataset.opt] || ch[0];
        state.coreOptions[el.dataset.opt] = ch[(Math.max(0, ch.indexOf(cur)) + 1) % ch.length];
        render();
        break;
      }
      case "cycle-open-replacement": {
        const ps = ["Auto","Always","Never"];
        state.firmwareOpenPolicy = ps[(ps.indexOf(state.firmwareOpenPolicy) + 1) % ps.length];
        render();
        break;
      }
      case "pick-firmware-dir":
        state.textInputModal = { badge: "FIRMWARE FOLDER", title: "Custom Firmware Directory", prompt: "Set an additional external BIOS scan folder.", value: state.settings["AppSettings.FirmwareDirectory"] || "~/Documents/BIOS", onSubmit: (v) => { state.settings["AppSettings.FirmwareDirectory"] = v.trim(); showNotice("Firmware Folder Updated", v.trim() || "Default", "badge-success"); } };
        openOverlay("text-input");
        break;
      case "clear-firmware-dir": state.settings["AppSettings.FirmwareDirectory"] = ""; showNotice("Firmware Folder", "Using EmuSen's folder alone", "badge-neutral"); render(); break;
      case "recheck-firmware": showNotice("Firmware Rechecked", "MD5 & SHA-1 sums verified against system manifest", "badge-success"); break;

      // Tool 2: Scraper
      case "cycle-scrape-provider": {
        const ps = ["Auto Fallback (ScreenScraper -> OpenEmu)","ScreenScraper Only","OpenEmu Only"];
        state.tools.scrapeProvider = ps[(ps.indexOf(state.tools.scrapeProvider) + 1) % ps.length];
        render();
        break;
      }
      case "set-scrape-console": state.tools.scrapeConsole = el.dataset.system; render(); break;
      case "set-scrape-filter": state.tools.scrapeFilter = el.dataset.filter; render(); break;
      case "select-scrape-game": state.tools.scrapeGameId = el.dataset.game; render(); break;
      case "toggle-scrape-select": {
        const id = el.dataset.game;
        state.tools.scrapeSelectedIds = state.tools.scrapeSelectedIds.includes(id) ? state.tools.scrapeSelectedIds.filter(x => x !== id) : [...state.tools.scrapeSelectedIds, id];
        render();
        break;
      }
      case "scrape-select-all": state.tools.scrapeSelectedIds = state.games.map(g => g.id); render(); break;
      case "scrape-clear-select": state.tools.scrapeSelectedIds = []; render(); break;
      case "scrape-batch-exclude":
        state.games.forEach(g => { if (state.tools.scrapeSelectedIds.includes(g.id)) g.nomultiscrape = !g.nomultiscrape; });
        showNotice("Updated Multi-Scrape Exclusions", `${state.tools.scrapeSelectedIds.length} games toggled`, "badge-corona");
        render();
        break;
      case "start-scraper": case "start-scraper-from-settings":
        startScrapeJob(el.dataset.mode || "filtered");
        break;
      case "toggle-scrape-pause":
        if (state.tools.scrapeJob) {
          state.tools.scrapeJob.paused = !state.tools.scrapeJob.paused;
          state.tools.scrapeJob.rpm = state.tools.scrapeJob.paused ? 0 : Math.min(90, state.tools.scrapeJob.workers.length * 22);
          render();
        }
        break;
      case "cancel-scraper":
        state.tools.scrapeJob = makeEmptyScrapeJob();
        showNotice("Scrape Stopped", "Queue cleared safely", "badge-neutral");
        render();
        break;
      case "focus-scrape-worker":
        state.tools.scrapeGameId = el.dataset.game;
        render();
        break;
      case "set-scrape-right-tab":
        state.tools.scrapeRightTab = el.dataset.tab;
        render();
        break;
      case "retry-scrape-item": {
        const gid = el.dataset.game;
        const g = state.games.find(x => x.id === gid);
        const job = state.tools.scrapeJob;
        if (g && job) {
          if (!job.queue.includes(gid) && !job.workers.some(w => w.gameId === gid)) {
            if (job.itemStatus[gid] && job.itemStatus[gid].state === "failed" && job.failed > 0) job.failed--;
            else job.total++;
            job.queue.push(gid);
            job.itemStatus[gid] = { state: "queued", slot: 0, stage: "Queued", mediaKind: null, pct: 0, addedCount: 0 };
            job.active = true; job.completed = false; job.paused = false;
            rebalanceScrapeWorkers();
            render();
          }
        }
        break;
      }

      // Tool 3: Packages & Soft-Patches
      case "set-pkg-console": state.tools.pkgConsole = el.dataset.system; render(); break;
      case "set-pkg-filter": state.tools.pkgFilter = el.dataset.filter; render(); break;
      case "select-pkg-game": state.tools.pkgGameId = el.dataset.game; render(); break;
      case "toggle-pkg-select": {
        const id = el.dataset.game;
        state.tools.pkgSelectedIds = state.tools.pkgSelectedIds.includes(id) ? state.tools.pkgSelectedIds.filter(x => x !== id) : [...state.tools.pkgSelectedIds, id];
        render();
        break;
      }
      case "pkg-batch-action": {
        const ids = state.tools.pkgSelectedIds.length ? state.tools.pkgSelectedIds : [state.tools.pkgGameId];
        const op = el.dataset.op;
        state.games.forEach(g => {
          if (!ids.includes(g.id)) return;
          if (op === "linked") { g.pkg.mode = "linked"; g.pkg.status = "ok"; }
          else if (op === "self") { g.pkg.mode = "self-contained"; g.pkg.status = "ok"; }
          else if (op === "zip") { g.pkg.zipped = true; }
        });
        showNotice("Batch Package Op Complete", `${op.toUpperCase()} applied to ${ids.length} item(s)`, "badge-success");
        render();
        break;
      }
      case "pkg-attach-patch": {
        const g = state.games.find(x => x.id === el.dataset.game);
        if (g) {
          g.pkg.layers.push({ id: `lay_${Date.now()}`, name: "Custom Patch Layer.bps", format: "BPS", sourceCrc32: g.crc32, targetCrc32: "9F14A20C", crcMatch: true, enabled: true });
          g.pkg.saveIsolation = `${g.title.replace(/[:/]/g, "")}.patched-9f14a20c.srm`;
          showNotice("Attached BPS Layer", "Isolated save file path created automatically", "badge-success");
          render();
        }
        break;
      }
      case "pkg-layer-move": {
        const g = state.games.find(x => x.id === el.dataset.game);
        if (!g) break;
        const arr = g.pkg.layers;
        const i = arr.findIndex(x => x.id === el.dataset.layer);
        const ni = i + Number(el.dataset.dir);
        if (i >= 0 && ni >= 0 && ni < arr.length) {
          const tmp = arr[i]; arr[i] = arr[ni]; arr[ni] = tmp;
          showNotice("Layer Stack Reordered", `${tmp.name} → Position ${ni + 1}`, "badge-corona");
          render();
        }
        break;
      }
      case "pkg-layer-remove": {
        const g = state.games.find(x => x.id === el.dataset.game);
        if (g) {
          g.pkg.layers = g.pkg.layers.filter(x => x.id !== el.dataset.layer);
          if (g.pkg.layers.length === 0) g.pkg.saveIsolation = null;
          showNotice("Removed Patch Layer", "Base ROM file stays untouched", "badge-warn");
          render();
        }
        break;
      }

      // Tool 4: Library Manager
      case "set-libmgr-filter": state.tools.libFilter = el.dataset.filter; render(); break;
      case "set-libmgr-console": state.tools.libConsole = el.dataset.system; render(); break;
      case "cycle-libmgr-sort": { const ss = ["finding","name","console","size"]; state.tools.libSort = ss[(ss.indexOf(state.tools.libSort)+1)%ss.length]; render(); break; }
      case "select-libmgr-item": state.tools.libSelectedId = el.dataset.id; render(); break;
      case "run-lib-check": state.tools.libMgrResult = `Verified ${PilotScreensMain.totalIndexedGames(state).toLocaleString()} Dumps · 2 Issues Flagged`; showNotice("Dump Check Complete", "ROM directory kept strictly read-only", "badge-success"); render(); break;
      case "find-lib-dups": state.tools.libFilter = "same_dump"; render(); break;

      // Tool 5: Compressed Discs (CHD)
      case "toggle-chd-codec": state.tools.chdCodec = state.tools.chdCodec === "Best" ? "Fast" : "Best"; render(); break;
      case "toggle-chd-dest": state.tools.chdDest = state.tools.chdDest === "Compressed Folder" ? "Beside Originals" : "Compressed Folder"; render(); break;
      case "set-chd-console": state.tools.chdConsole = el.dataset.system; render(); break;
      case "set-chd-filter": state.tools.chdFilter = el.dataset.filter; render(); break;
      case "select-chd-game": state.tools.chdGameId = el.dataset.game; render(); break;
      case "convert-chd-one": {
        const g = state.games.find(x => x.id === el.dataset.game);
        if (g && g.chd) { g.chd.status = "verified"; g.chd.chdMb = Math.round(g.chd.rawMb * 0.62); g.chd.verify3Way = { chdman: true, toc: true, sectorSha1: true }; showNotice("CHD 3-Way Verified", `${g.title} compressed cleanly`, "badge-success"); render(); }
        break;
      }
      case "convert-chd-queue":
        state.games.forEach(g => { if (g.chd && g.chd.status === "uncompressed") { g.chd.status = "verified"; g.chd.chdMb = Math.round(g.chd.rawMb * 0.62); g.chd.verify3Way = { chdman: true, toc: true, sectorSha1: true }; } });
        showNotice("Queue Converted & 3-Way Verified", "Linked packages updated cleanly", "badge-success"); render();
        break;
      case "verify-chd-all": showNotice("MAME 0.289 3-Way Verify", "All converted CHDs passed TOC + Sector SHA-1 checks", "badge-success"); break;

      // Tool 6: Themes & ES-DE
      case "set-themes-mode": state.tools.themeMode = el.dataset.mode; render(); break;
      case "set-themes-format": state.tools.themeFormat = el.dataset.val; render(); break;
      case "set-themes-compat": state.tools.themeCompat = el.dataset.val; render(); break;
      case "set-themes-licence": state.tools.themeLicence = el.dataset.val; render(); break;
      case "set-splash-pool": state.settings["AppSettings.EmuSenSplash"] = el.dataset.pool; showNotice("Splash Pool Updated", `${el.dataset.pool} Splash [Planned]`, "badge-corona"); render(); break;
      case "select-theme-item": state.tools.selectedThemeId = el.dataset.theme; render(); break;
      case "set-theme-preview-view": state.tools.themePreviewView = el.dataset.view; render(); break;
      case "cycle-theme-opt": {
        const tid = el.dataset.theme;
        const axis = el.dataset.axis;
        const pools = {
          variant: ["Carousel","Tiles Grid","Minimal List","Editorial"],
          colorScheme: ["Dark","Light","Eclipse Corona","Nord Slate"],
          aspectRatio: ["16:10","16:9","4:3"],
          fontSize: ["Default","Small","Large"],
          transitions: ["Slide","Fade","Instant"],
          language: ["English","Japanese","French","Spanish"]
        };
        const arr = pools[axis] || ["Default"];
        const cur = state.themeOptions[tid][axis];
        state.themeOptions[tid][axis] = arr[(Math.max(0, arr.indexOf(cur)) + 1) % arr.length];
        render();
        break;
      }
      case "verify-theme": showNotice("Theme Check Clean", `${el.dataset.theme} passed layout & token audit`, "badge-success"); break;
      case "check-all-themes": showNotice("Theme Verifier Complete", `${state.themes.length} installed themes checked clean`, "badge-success"); break;
      case "apply-theme": {
        state.settings["AppSettings.EmuSenTheme"] = el.dataset.theme;
        showNotice("Theme Applied", el.dataset.theme, "badge-success"); render();
        break;
      }
      case "install-catalog-theme": {
        const cat = PilotData.THEME_CATALOG.find(t => t.id === el.dataset.theme);
        if (cat && !state.themes.some(t => t.id === cat.id)) {
          state.themes.push({ ...deepClone(cat), kind: "ES-DE", format: "ES-DE (.xml)", version: cat.commit, splashes: ["Eclipse","Moonrise"], supportsLight: true, aspectRatios: ["16:10","16:9","4:3"], fontSizes: ["Small","Medium","Large"], transitions: ["Slide","Fade","Instant"], languages: ["English"] });
          state.tools.themeMode = "installed";
          state.tools.selectedThemeId = cat.id;
          showNotice("Installed From Catalog [Planned]", `${cat.name} added cleanly`, "badge-success");
          render();
        }
        break;
      }

      // Tool 7: Memory Cards & Saves
      case "set-card-sys": state.tools.cardSysFilter = el.dataset.system; render(); break;
      case "select-card": state.tools.cardId = el.dataset.card; render(); break;
      case "cycle-card-mode": {
        const c = state.memoryCards.find(x => x.id === el.dataset.card);
        const ms = ["Shared by Console","Named Slots","Per Game"];
        if (c) { c.mode = ms[(ms.indexOf(c.mode) + 1) % ms.length]; render(); }
        break;
      }
      case "assign-card-port": {
        const c = state.memoryCards.find(x => x.id === el.dataset.card);
        const ps = ["Port 1","Port 2","Drawer"];
        if (c) { c.port = ps[(Math.max(0, ps.indexOf(c.port)) + 1) % ps.length]; render(); }
        break;
      }
      case "new-card-modal": {
        state.textInputModal = {
          badge: "FORMAT BLANK CARD", title: "Create Formatted Memory Card", prompt: "Name for the new formatted PS1 (.mcr) card:", value: "RPG Backup Slot 2",
          onSubmit: (v) => {
            const id = `mc_${Date.now()}`;
            state.memoryCards.push({ id, systemId: "psx", medium: "psx.card", name: v.trim() || "New PS1 Card", mode: "Named Slots", port: "Drawer", unitLabel: "Blocks", maxUnits: 15, capacity: "15 Blocks (128 KiB)", usedBlocks: 0, heldBy: null, path: `~/.local/share/emusen/saves/psx/${id}.mcr`, saves: [] });
            state.tools.cardId = id;
            showNotice("Formatted Card Ready", v.trim(), "badge-success");
          }
        };
        openOverlay("text-input");
        break;
      }
      case "import-per-game-saves": showNotice("Per-Game Saves Imported", "Copied legacy .srm/.mcr files into shared card", "badge-success"); break;
      case "card-save-op": {
        const src = state.memoryCards.find(c => c.id === el.dataset.card);
        const sv = src && src.saves.find(s => s.id === el.dataset.save);
        const dst = state.memoryCards.find(c => c.id !== src.id && c.systemId === src.systemId);
        if (!sv || !dst) { showNotice("No Target Card", "Create a second card for this console first", "badge-warn"); break; }
        dst.saves.push({ ...deepClone(sv), id: `sv_${Date.now()}` });
        dst.usedBlocks += sv.blocks;
        if (el.dataset.op === "move") { src.saves = src.saves.filter(s => s.id !== sv.id); src.usedBlocks = Math.max(0, src.usedBlocks - sv.blocks); }
        showNotice(el.dataset.op === "move" ? "Moved Save" : "Copied Save", `${sv.game} → ${dst.name}`, "badge-success");
        render();
        break;
      }
      case "delete-card-save-prompt": {
        const c = state.memoryCards.find(x => x.id === el.dataset.card);
        const sv = c && c.saves.find(s => s.id === el.dataset.save);
        if (!sv) break;
        state.questionDialog = {
          badge: "MEMORY CARD", title: `Delete "${sv.game}" Save?`, body: `Remove ${sv.blocks} ${c.unitLabel} permanently from ${c.name}?`, confirmLabel: "Delete Save", danger: true,
          onConfirm: () => { c.saves = c.saves.filter(s => s.id !== sv.id); c.usedBlocks = Math.max(0, c.usedBlocks - sv.blocks); showNotice("Save Removed", sv.game, "badge-warn"); }
        };
        openOverlay("question");
        break;
      }
      case "duplicate-card": {
        const c = state.memoryCards.find(x => x.id === el.dataset.card);
        if (c) { const cp = deepClone(c); cp.id = `cp_${Date.now()}`; cp.name = `${c.name} (Copy)`; cp.port = "Drawer"; state.memoryCards.push(cp); showNotice("Card Duplicated", cp.name, "badge-success"); render(); }
        break;
      }
      case "format-card-prompt": {
        const c = state.memoryCards.find(x => x.id === el.dataset.card);
        if (!c) break;
        state.questionDialog = {
          badge: "FORMAT CARD", title: `Format ${c.name}?`, body: `Erases all ${c.saves.length} saves cleanly via savemedia::format.`, confirmLabel: "Format Blank", danger: true,
          onConfirm: () => { c.saves = []; c.usedBlocks = 0; showNotice("Card Formatted", c.name, "badge-warn"); }
        };
        openOverlay("question");
        break;
      }

      // Tool 8: Cheat Codes
      case "toggle-cheat-master": state.cheatDb.master = !state.cheatDb.master; showNotice("Master Cheats", state.cheatDb.master ? "Enabled live" : "Muted globally", "badge-corona"); render(); break;
      case "toggle-cheat-autotrim": state.cheatDb.autoTrim = !state.cheatDb.autoTrim; render(); break;
      case "update-cheat-db": state.cheatDb.lastUpdated = "Just now"; showNotice("Cheat DB Updated", "Downloaded & verified atomic staged cheats archive", "badge-success"); render(); break;
      case "trim-cheat-db-prompt":
        state.questionDialog = {
          badge: "AUTOMATIC LIBRARY TRIM", title: "Trim Unowned Cheats Now?",
          body: `Keep ${state.cheatDb.ownedMatched} matched game files for your library and remove ${state.cheatDb.unownedFiles.toLocaleString()} unowned database entries to reclaim ~${state.cheatDb.reclaimedMb} MB.`,
          confirmLabel: "Trim Unowned Files",
          onConfirm: () => { state.cheatDb.pruned = true; showNotice("Database Trimmed", `Reclaimed ${state.cheatDb.reclaimedMb} MB cleanly`, "badge-success"); }
        };
        openOverlay("question");
        break;
      case "set-cheat-sys": state.tools.cheatSys = el.dataset.system; render(); break;
      case "set-cheat-filter": state.tools.cheatFilter = el.dataset.filter; render(); break;
      case "select-cheat-game": {
        state.tools.cheatGameId = el.dataset.game;
        const g = state.games.find(x => x.id === el.dataset.game);
        state.tools.selectedCheatId = (g && g.cheats[0]) ? g.cheats[0].id : null;
        render();
        break;
      }
      case "select-cheat-item": state.tools.selectedCheatId = el.dataset.cheat; render(); break;
      case "browse-cht-files": {
        state.tools.sub = "browse-cht";
        const curGid = el.dataset.game || state.tools.cheatGameId;
        const matchFile = (PilotData.LIBRETRO_CHT_CATALOG || []).find(f => f.matchedGameId === curGid);
        if (matchFile) state.tools.chtBrowseFileId = matchFile.id;
        state.tools.chtTargetGameId = null;
        render();
        break;
      }
      case "close-browse-cht": state.tools.sub = ""; render(); break;
      case "set-cht-match-mode": state.tools.chtBrowseMatch = el.dataset.mode; render(); break;
      case "set-cht-browse-sys": state.tools.chtBrowseSys = el.dataset.system; render(); break;
      case "select-cht-file": state.tools.chtBrowseFileId = el.dataset.file; state.tools.chtTargetGameId = null; render(); break;
      case "toggle-cht-entry-check": {
        const fid = el.dataset.file;
        const idx = Number(el.dataset.idx);
        const f = (PilotData.LIBRETRO_CHT_CATALOG || []).find(x => x.id === fid);
        if (f) {
          const cur = state.tools.chtCheckedMap[fid] || f.entries.map(e => e.idx);
          state.tools.chtCheckedMap[fid] = cur.includes(idx) ? cur.filter(x => x !== idx) : [...cur, idx];
          render();
        }
        break;
      }
      case "import-cht-selected": importChtEntries(el.dataset.file, el.dataset.game, true); break;
      case "import-cht-all": importChtEntries(el.dataset.file, el.dataset.game, false); break;
      case "disable-all-cheats": {
        const g = state.games.find(x => x.id === el.dataset.game);
        if (g) { g.cheats.forEach(c => { c.on = false; }); showNotice("All Cheats Disabled", g.title, "badge-neutral"); render(); }
        break;
      }
      case "new-cheat-editor": {
        const g = state.games.find(x => x.id === el.dataset.game);
        const s = state.systems.find(x => x.id === (g ? g.systemId : ""));
        if (g) {
          const id = `usr_${Date.now()}`;
          g.cheats.push({ id, desc: "New Custom Cheat", code: "7E09C2:63", codec: (s && s.cheatsCodecs[0]) || "snes.par", effect: "RAM Write", source: "Custom", on: false, notes: "" });
          state.tools.selectedCheatId = id;
          render();
        }
        break;
      }
      case "save-cheat-editor": {
        const g = state.games.find(x => x.id === el.dataset.game);
        const ch = g && g.cheats.find(c => c.id === el.dataset.cheat);
        if (ch) {
          const dEl = document.getElementById("cheat-ed-desc");
          const cEl = document.getElementById("cheat-ed-codec");
          const vEl = document.getElementById("cheat-ed-code");
          const nEl = document.getElementById("cheat-ed-notes");
          if (dEl) ch.desc = dEl.value.trim() || ch.desc;
          if (cEl) { ch.codec = cEl.value; ch.effect = ch.codec.endsWith(".gg") ? "ROM Patch" : ch.codec === "ps2.pnach" ? "PNACH [Planned]" : "RAM Write"; }
          if (vEl) ch.code = vEl.value.trim() || ch.code;
          if (nEl) ch.notes = nEl.value;
          showNotice("Cheat Saved", `${ch.desc} (${ch.codec})`, "badge-success");
          render();
        }
        break;
      }
      case "duplicate-cheat": {
        const g = state.games.find(x => x.id === el.dataset.game);
        const ch = g && g.cheats.find(c => c.id === el.dataset.cheat);
        if (ch) {
          const copy = { ...deepClone(ch), id: `dup_${Date.now()}`, desc: `${ch.desc} (Copy)`, source: "Custom", on: false };
          g.cheats.push(copy); state.tools.selectedCheatId = copy.id;
          showNotice("Cheat Duplicated", copy.desc, "badge-corona"); render();
        }
        break;
      }
      case "delete-cheat-prompt": {
        const g = state.games.find(x => x.id === el.dataset.game);
        const ch = g && g.cheats.find(c => c.id === el.dataset.cheat);
        if (!ch) break;
        state.questionDialog = {
          badge: "DELETE CHEAT", title: `Delete "${ch.desc}"?`, body: "Removes this custom cheat code from your library.", confirmLabel: "Delete", danger: true,
          onConfirm: () => { g.cheats = g.cheats.filter(x => x.id !== ch.id); state.tools.selectedCheatId = (g.cheats[0] && g.cheats[0].id) || null; showNotice("Cheat Deleted", ch.desc, "badge-warn"); }
        };
        openOverlay("question");
        break;
      }
      case "reset-cheat-default": showNotice("Reset to DB Default [Planned]", "Database entries keep upstream checksum codes", "badge-neutral"); break;

      // Settings & Coherent Controllers Workspace
      case "set-settings-section": state.route.settingsSection = el.dataset.section; state.route.settingsSub = null; state.route.consoleSub = ""; render(); break;
      case "open-settings-sub":
        if (el.dataset.sec) state.route.settingsSection = el.dataset.sec;
        state.route.settingsSub = el.dataset.sub || null;
        render();
        break;
      case "toggle-setting": stepSettingByKey(el.dataset.key, 1); break;
      case "step-setting": stepSettingByKey(el.dataset.key, Number(el.dataset.dir) || 1); break;
      case "set-appearance-preset":
        state.settings.Appearance = el.dataset.mode === "light" ? "light" : "dark";
        if (el.dataset.tone) state.lightPreset = el.dataset.tone;
        render();
        break;

      // Controllers 2-level actions
      case "toggle-show-seats-5-8": state.ctrlPage.showAllSeats = !state.ctrlPage.showAllSeats; render(); break;
      case "step-player-seat": {
        const seat = Number(el.dataset.seat);
        const idx = state.playerSlots.findIndex(s => s.seat === seat);
        const nextIdx = (idx + 1) % state.playerSlots.length;
        const a = state.playerSlots[idx]; const b = state.playerSlots[nextIdx];
        const tmp = { deviceName: a.deviceName, family: a.family, guid: a.guid, connected: a.connected, reserved: a.reserved };
        Object.assign(a, { deviceName: b.deviceName, family: b.family, guid: b.guid, connected: b.connected, reserved: b.reserved });
        Object.assign(b, tmp);
        showNotice("Seats Swapped", `Player ${a.seat} ↔ Player ${b.seat}`, "badge-corona"); render();
        break;
      }
      case "forget-seat-reservation": {
        const sl = state.playerSlots.find(s => s.seat === Number(el.dataset.seat));
        if (sl) { sl.reserved = false; sl.deviceName = ""; sl.guid = ""; showNotice("Reservation Forgotten", `Player ${sl.seat} freed`, "badge-neutral"); render(); }
        break;
      }
      case "set-ctrl-mode": state.ctrlPage.mode = el.dataset.mode; render(); break;
      case "set-ctrl-console": state.ctrlPage.consoleId = el.dataset.system; state.ctrlPage.variantOverride = null; state.ctrlPage.profileName = "Default"; state.ctrlPage.ctrlId = null; render(); break;
      case "set-ctrl-variant": state.ctrlPage.variantOverride = el.dataset.variant; render(); break;
      case "set-ctrl-seat": state.ctrlPage.seat = Number(el.dataset.seat); render(); break;
      case "set-ctrl-profile": state.ctrlPage.profileName = el.dataset.name; render(); break;
      case "focus-ctrl-row": state.ctrlPage.ctrlId = el.dataset.ctrlId; render(); break;
      case "start-rebind": state.rebindListen = { kind: el.dataset.kind, region: el.dataset.region }; render(); break;
      case "start-bind-wizard": {
        const sys = state.systems.find(s => s.id === state.ctrlPage.consoleId) || state.systems[0];
        const first = (PilotData.CONTROLLER_LAYOUTS[sys.controllerLayout] || { controls: [] }).controls[0];
        if (first) { state.ctrlPage.ctrlId = first.id; state.rebindListen = { kind: state.ctrlPage.mode || "pad", region: first.id }; render(); }
        break;
      }
      case "clear-single-ctrl": {
        const prof = (state.profiles[state.ctrlPage.consoleId] || []).find(p => p.name === state.ctrlPage.profileName);
        if (prof) {
          if (el.dataset.kind === "key") prof.keys[el.dataset.region] = "Unbound";
          else prof.bindings[el.dataset.region] = "Unbound";
          render();
        }
        break;
      }
      case "new-ctrl-profile": {
        const sysId = el.dataset.system;
        state.textInputModal = {
          badge: "NEW PROFILE", title: `New ${sysId.toUpperCase()} Profile`, prompt: "Name this controller preset.", value: "Custom Pad",
          onSubmit: (v) => {
            const nm = v.trim() || "Custom Pad";
            const base = state.profiles[sysId][0];
            state.profiles[sysId].push({ name: nm, isDefault: false, bindings: deepClone(base.bindings), keys: deepClone(base.keys) });
            state.ctrlPage.profileName = nm;
            showNotice("Profile Created", nm, "badge-success");
          }
        };
        openOverlay("text-input");
        break;
      }
      case "default-ctrl-profile": {
        const list = state.profiles[el.dataset.system] || [];
        list.forEach(p => { p.isDefault = p.name === el.dataset.name; });
        showNotice("Console Default Profile", `${el.dataset.name} starts ${el.dataset.system.toUpperCase()} games`, "badge-success");
        render();
        break;
      }
      case "delete-ctrl-profile-prompt": {
        const sysId = el.dataset.system; const nm = el.dataset.name;
        state.questionDialog = {
          badge: "DELETE PROFILE", title: `Delete "${nm}"?`, body: `Removes custom profile "${nm}" for ${sysId.toUpperCase()}.`, confirmLabel: "Delete Profile", danger: true,
          onConfirm: () => { state.profiles[sysId] = state.profiles[sysId].filter(p => p.name !== nm); state.ctrlPage.profileName = "Default"; showNotice("Profile Deleted", nm, "badge-warn"); }
        };
        openOverlay("question");
        break;
      }
      case "reset-console-bindings-prompt": case "reset-all-bindings-prompt":
        state.questionDialog = {
          badge: "RESET BINDINGS", title: "Restore Default Bindings?", body: "Restores factory Endymion pad and keyboard mappings cleanly.", confirmLabel: "Reset Bindings", danger: true,
          onConfirm: () => { state.profiles = deepClone(PilotData.DEFAULT_PROFILES); showNotice("Bindings Restored", "Default controller profiles restored", "badge-corona"); }
        };
        openOverlay("question");
        break;
      case "start-hotkey-rebind": state.rebindListen = { kind: "key", hotkeyId: el.dataset.hotkey }; render(); break;
      case "cycle-hotkey-chord": {
        const hk = state.hotkeys.find(h => h.id === el.dataset.hotkey);
        const chs = ["Unbound","Guide + Up","Guide + Down","Guide + R1","Guide + L2","Guide + R2","Start + Select"];
        if (hk) { hk.pad = chs[(Math.max(0, chs.indexOf(hk.pad)) + 1) % chs.length]; render(); }
        break;
      }
      case "reset-hotkeys-prompt":
        state.questionDialog = {
          badge: "RESET HOTKEYS", title: "Restore Default Hotkeys?", body: "Resets all 9 global keyboard and Guide chord shortcuts.", confirmLabel: "Reset Hotkeys", danger: true,
          onConfirm: () => { state.hotkeys = deepClone(PilotData.DEFAULT_HOTKEYS); showNotice("Hotkeys Restored", "", "badge-corona"); }
        };
        openOverlay("question");
        break;
      case "step-tester-seat": state.tester.seat = ((state.tester.seat || 1) % 4) + 1; render(); break;
      case "test-rumble-motor": showNotice(`${el.dataset.motor} Motor Pulse [Planned]`, `Sent 400ms haptic pulse to Player ${state.tester.seat || 1}`, "badge-corona"); break;

      // Shaders Workbench
      case "set-shader-scope": {
        const sc = el.dataset.scope;
        state.shaderUi.scope = sc;
        state.shaderUi.presetId = PilotScreensToolsSettings.getActiveShaderId(state, sc);
        const sys = state.systems.find(s => s.id === sc);
        if (sys && !sys.isTv && state.shaderUi.folder && !["all","handheld/","scalers/"].includes(state.shaderUi.folder)) {
          state.shaderUi.folder = "all";
        } else if ((!sys || sys.isTv) && state.shaderUi.folder === "handheld/") {
          state.shaderUi.folder = "all";
        }
        render();
        break;
      }
      case "apply-shader-scope-all": {
        const scope = state.shaderUi.scope || "snes";
        const scopeSys = state.systems.find(s => s.id === scope) || state.systems[0];
        const activeId = PilotScreensToolsSettings.getActiveShaderId(state, scope);
        const srcOv = state.shaderUi.paramOverrides[`${scope}::${activeId}`];
        const targets = state.systems.filter(s => Boolean(s.isTv) === Boolean(scopeSys.isTv));
        targets.forEach(s => {
          state.shaderUi.consoleActiveShader[s.id] = activeId;
          if (srcOv) state.shaderUi.paramOverrides[`${s.id}::${activeId}`] = { ...srcOv };
        });
        showNotice("Shader Applied Across Consoles", `${PilotScreensToolsSettings.shaderShortName(activeId)} → ${targets.length} ${scopeSys.isTv ? "TV" : "Handheld"} systems`, "badge-rose");
        render();
        break;
      }
      case "set-shader-source": state.shaderUi.source = el.dataset.src; render(); break;
      case "set-shader-folder": state.shaderUi.folder = el.dataset.folder; render(); break;
      case "select-shader": {
        const id = el.dataset.id;
        const scope = state.shaderUi.scope || "snes";
        state.shaderUi.consoleActiveShader[scope] = id;
        state.shaderUi.presetId = id;
        state.shaderUi.recentIds = [id, ...(state.shaderUi.recentIds || []).filter(x => x !== id)].slice(0, 5);
        if (scope === "snes") {
          if (id === "effect.CRT.performance") state.settings.ScreenFilter = "Performance";
          else if (id === "effect.CRT.balanced") state.settings.ScreenFilter = "Balanced";
          else if (id === "effect.CRT.accurate") state.settings.ScreenFilter = "Accurate";
          else if (id === "effect.None.nearest") state.settings.ScreenFilter = "Off";
        }
        showNotice("Shader Applied", `${scope.toUpperCase()} → ${id}`, "badge-rose");
        render();
        break;
      }
      case "clear-console-shader-override": {
        const sid = el.dataset.system;
        delete state.shaderUi.consoleActiveShader[sid];
        Object.keys(state.shaderUi.paramOverrides).forEach(k => { if (k.startsWith(`${sid}::`)) delete state.shaderUi.paramOverrides[k]; });
        state.shaderUi.presetId = PilotScreensToolsSettings.getActiveShaderId(state, sid);
        showNotice("Console Shader Reset", `${sid.toUpperCase()} restored to console default`, "badge-neutral");
        render();
        break;
      }
      case "toggle-shader-fav": {
        const id = el.dataset.id;
        state.shaderUi.favIds = state.shaderUi.favIds.includes(id) ? state.shaderUi.favIds.filter(x => x !== id) : [...state.shaderUi.favIds, id];
        render();
        break;
      }
      case "download-shader-pack":
        state.shaderUi.packInstalled = true;
        showNotice("Libretro Pack Ready", `${PilotData.SHADERS.packMeta.count} .slangp presets synced (${PilotData.SHADERS.packMeta.sizeLabel})`, "badge-success");
        render();
        break;
      case "remove-shader-pack-prompt":
        state.questionDialog = {
          badge: "LIBRETRO SHADER PACK", title: "Remove Libretro Shader Pack?",
          body: "Removes downloaded .slangp presets from ~/.local/share/emusen/shaders while keeping Built-in Serenity & Handheld LCD presets intact.",
          confirmLabel: "Remove Pack", danger: true,
          onConfirm: () => {
            state.shaderUi.packInstalled = false;
            state.shaderUi.source = state.shaderUi.source === "packs" ? "all" : state.shaderUi.source;
            state.shaderUi.folder = "all";
            Object.keys(state.shaderUi.consoleActiveShader).forEach(k => {
              const pObj = PilotData.SHADERS.presets.find(x => x.id === state.shaderUi.consoleActiveShader[k]);
              if (pObj && pObj.source === "Packs") delete state.shaderUi.consoleActiveShader[k];
            });
            state.shaderUi.presetId = PilotScreensToolsSettings.getActiveShaderId(state, state.shaderUi.scope || "snes");
            showNotice("Pack Removed", "Built-in Serenity & Handheld LCD remain available", "badge-warn");
          }
        };
        openOverlay("question");
        break;
      case "toggle-shader-param": {
        const scope = el.dataset.scope || state.shaderUi.scope || "snes";
        const activeId = PilotScreensToolsSettings.getActiveShaderId(state, scope);
        const preset = PilotData.SHADERS.presets.find(p => p.id === activeId);
        const eff = PilotScreensToolsSettings.getEffectiveShaderParams(state, scope, preset);
        setShaderParamValue(el.dataset.key, !eff[el.dataset.key], scope);
        render();
        break;
      }
      case "cycle-shader-choice": {
        const ch = (el.dataset.choices || "").split("|");
        const k = el.dataset.key;
        const scope = el.dataset.scope || state.shaderUi.scope || "snes";
        const activeId = PilotScreensToolsSettings.getActiveShaderId(state, scope);
        const preset = PilotData.SHADERS.presets.find(p => p.id === activeId);
        const eff = PilotScreensToolsSettings.getEffectiveShaderParams(state, scope, preset);
        const nxt = ch[(Math.max(0, ch.indexOf(String(eff[k]))) + 1) % ch.length];
        setShaderParamValue(k, nxt, scope);
        render();
        break;
      }
      case "cycle-serenity-choice": {
        const ch = (el.dataset.choices || "").split("|");
        const k = el.dataset.key;
        state.settings.ShaderParameters[k] = ch[(Math.max(0, ch.indexOf(state.settings.ShaderParameters[k])) + 1) % ch.length];
        render();
        break;
      }
      case "set-lcd-preset": state.settings.ShaderParameters.lcdPreset = el.dataset.preset; render(); break;
      case "reset-shader-params": {
        const scope = state.shaderUi.scope || "snes";
        const activeId = PilotScreensToolsSettings.getActiveShaderId(state, scope);
        delete state.shaderUi.paramOverrides[`${scope}::${activeId}`];
        if (scope === "snes" && activeId.startsWith("effect.CRT.") && activeId !== "effect.CRT.lottes") {
          state.settings.ShaderParameters = deepClone(PilotData.DEFAULT_SETTINGS.ShaderParameters);
        }
        showNotice("Parameters Reset", `Restored defaults for ${activeId}`, "badge-corona");
        render();
        break;
      }

      // Sound
      case "select-sound-device": state.settings.SoundOutputDevice = el.dataset.device; showNotice("Audio Sink Selected", el.dataset.device, "badge-success"); render(); break;
      case "test-sound-cue": PilotInput.playUiTone("confirm"); showNotice("48 kHz Cue Played [Planned]", state.settings.SoundOutputDevice, "badge-corona"); break;

      // Consoles Settings
      case "set-consoles-filter": state.consolesFilter = el.dataset.filter; render(); break;
      case "set-consoles-maker": state.consolesMaker = el.dataset.maker; render(); break;
      case "open-console-settings": navigate("settings", { settingsSection: "consoles", settingsSub: "console-page", consoleId: el.dataset.system, consoleSub: "" }); break;
      case "set-console-sub": state.route.consoleSub = el.dataset.sub || ""; render(); break;
      case "step-console-crt": {
        const c = state.consoleSettings[el.dataset.system];
        const opts = ["Performance","Balanced","Accurate","Off"];
        if (c) { c.crt = opts[(opts.indexOf(c.crt) + 1) % opts.length]; render(); }
        break;
      }
      case "step-console-lcd": {
        const c = state.consoleSettings[el.dataset.system];
        const opts = PilotData.SHADERS.lcdFilters.map(x => x.name);
        if (c) { c.lcd = opts[(Math.max(0, opts.indexOf(c.lcd)) + 1) % opts.length]; render(); }
        break;
      }
      case "step-console-overscan": {
        const c = state.consoleSettings[el.dataset.system];
        const opts = ["off","tv","custom"];
        if (c) { c.overscan = opts[(opts.indexOf(c.overscan) + 1) % opts.length]; render(); }
        break;
      }
      case "step-console-shape": {
        const c = state.consoleSettings[el.dataset.system];
        if (c) { c.shape = c.shape === "tv" ? "square" : "tv"; render(); }
        break;
      }
      case "reset-console-defaults-prompt": {
        const sid = el.dataset.system;
        const sys = state.systems.find(s => s.id === sid);
        state.questionDialog = {
          badge: "RESET CONSOLE", title: `Reset ${sys.short}?`, body: `Restores factory core, BIOS policy, and display defaults for ${sys.name}.`, confirmLabel: "Reset Console", danger: true,
          onConfirm: () => { state.consoleSettings[sid] = { core: sys.nativeCore || sys.defaultCore, overscan: "off", shape: "tv", crt: "Balanced", lcd: "Classic Olive", crop: { left: 0, right: 0, top: 0, bottom: 0 } }; showNotice("Console Reset", sys.name, "badge-corona"); }
        };
        openOverlay("question");
        break;
      }

      // Library Settings Folders & ScreenScraper Account
      case "pick-folder-modal": {
        const key = el.dataset.key;
        state.textInputModal = { badge: "FOLDER PATH", title: el.dataset.title, prompt: "ROM & shared media folders remain read-only.", value: state.settings[key] || "~/Documents/Roms", onSubmit: (v) => { state.settings[key] = v.trim(); showNotice("Folder Saved", v.trim() || "Default", "badge-success"); } };
        openOverlay("text-input");
        break;
      }
      case "open-screenscraper-signin":
        state.textInputModal = { badge: "SCREENSCRAPER ACCOUNT", title: "Sign In to ScreenScraper", prompt: "Enter your ScreenScraper username (password encrypted at rest mode 0o600).", value: state.scraperAccount.user || "red_queen", onSubmit: (v) => { state.scraperAccount.user = v.trim(); state.scraperQuota = { used: 1842, max: 50000, tier: "Contributor", threads: 4 }; showNotice("Signed In", `@${state.scraperAccount.user} · 4 Threads Ready`, "badge-success"); } };
        openOverlay("text-input");
        break;
      case "signout-screenscraper": state.scraperAccount.user = ""; state.scraperQuota = { used: 1842, max: 20000, tier: "Embedded Shared Key", threads: 1 }; showNotice("Signed Out", "Reverted to shared embedded key", "badge-neutral"); render(); break;
      case "step-scrape-threads":
        state.scraperQuota.threads = (state.scraperQuota.threads % 6) + 1;
        rebalanceScrapeWorkers();
        render();
        break;
      case "notice-open-folder": showNotice("Opened Folder", el.dataset.path, "badge-neutral"); break;

      // Pause Drawer & Modals
      case "set-pause-page": state.pausePage = el.dataset.page; render(); break;
      case "step-pause-slot-win": {
        const ws = [1, 4, 7];
        state.pauseSlotWin = ws[(ws.indexOf(state.pauseSlotWin || 1) + Number(el.dataset.dir) + ws.length) % ws.length];
        render();
        break;
      }
      case "cycle-play-speed": { const s = [100,300,25]; state.playSession.speed = s[(s.indexOf(state.playSession.speed)+1)%s.length]; render(); break; }
      case "take-play-screenshot": showNotice("Screenshot Captured", "Added cleanly to Game Details › Media", "badge-success"); break;
      case "pause-save-slot": {
        const slot = Number(el.dataset.slot);
        const g = state.games.find(x => x.id === state.playSession.gameId);
        if (g) {
          const ex = g.states.find(s => s.slot === slot);
          if (ex) ex.when = "Just now";
          else g.states.push({ slot, label: `Slot ${slot}`, place: "Live Session", when: "Just now", kind: "metroid_0" });
        }
        showNotice(`Saved Slot ${slot}`, g ? g.title : "", "badge-success");
        state.pausePage = "main"; render();
        break;
      }
      case "pause-load-slot": {
        const slot = Number(el.dataset.slot);
        const g = state.games.find(x => x.id === state.playSession.gameId);
        const has = g && g.states.find(s => s.slot === slot);
        if (has) { state.overlay = null; showNotice(`Loaded Slot ${slot}`, has.place, "badge-corona"); render(); }
        else showNotice(`Slot ${slot} Is Empty`, "", "badge-warn");
        break;
      }
      case "insert-disc": {
        const g = state.games.find(x => x.id === state.playSession.gameId);
        if (g) g.activeDisc = Number(el.dataset.disc) - 1;
        state.playSession.ejected = false; state.playSession.emptyBios = false;
        state.playSession.discStatus = `Disc ${el.dataset.disc} Inserted`;
        showNotice("Disc Swapped", el.dataset.label, "badge-success");
        state.pausePage = "main"; render();
        break;
      }
      case "swap-disc-game": {
        state.playSession.gameId = el.dataset.game; state.playSession.emptyBios = false; state.playSession.ejected = false;
        state.playSession.discStatus = "Disc Inserted";
        showNotice("Hot-Inserted Disc", (state.games.find(g => g.id === el.dataset.game) || {}).title || "", "badge-success");
        state.pausePage = "main"; render();
        break;
      }
      case "eject-disc": state.playSession.ejected = true; state.playSession.discStatus = "No disc inserted"; showNotice("Disc Ejected", "Optical drive empty", "badge-warn"); render(); break;
      case "open-rewind-overlay": openRewindOverlay(el.dataset.return || "pause"); break;
      case "close-rewind": closeRewindOverlay(); break;
      case "step-rewind": stepRewindBy(Number(el.dataset.dir) || -1); break;
      case "select-rewind-moment":
        state.rewindIdx = Number(el.dataset.idx);
        state.rewindModeLabel = "PAUSED AT STATE";
        updateRewindDomInPlace();
        break;
      case "hold-rewind-click":
        // Single click/tap fallback steps 1 state back cleanly; mousedown+hold steps continuously
        if (!state.rewindHolding) stepRewindBy(-1);
        break;
      case "rewind-save-slot": saveRewindStateToSlot(); break;
      case "apply-rewind-moment": {
        ensureRewindBuffer(state.playSession.gameId);
        const target = state.rewindBuffer[state.rewindIdx ?? 0];
        if (target) {
          state.playSession.px = target.px;
          state.playSession.py = target.py;
          state.playSession.actionFlash = target.actionFlash || 0;
        }
        state.rewindHolding = false;
        state.overlay = null;
        showNotice("Rewound Session", target ? `Resumed from ${target.timeLabel} (${target.place})` : "Resumed from selected moment", "badge-success");
        render();
        break;
      }
      case "swap-players-pause": showNotice("Players Swapped", "Controller Ports 1 and 2 swapped cleanly", "badge-corona"); break;
      case "open-tool-from-pause":
        state.overlay = null;
        state.tools.activeTool = el.dataset.tool;
        if (el.dataset.game) state.tools.cheatGameId = el.dataset.game;
        if (el.dataset.system && el.dataset.tool === "shaders") {
          state.shaderUi.scope = el.dataset.system;
          state.shaderUi.folder = "all";
          state.shaderUi.presetId = PilotScreensToolsSettings.getActiveShaderId(state, el.dataset.system);
        }
        navigate("tools");
        break;
      case "open-cheat-search-from-pause":
        openCheatSearch("pause", state.playSession.gameId);
        break;
      case "open-cheat-search-from-tools":
        openCheatSearch("tools", el.dataset.game || state.tools.cheatGameId);
        break;
      case "close-cheat-search":
        closeCheatSearch();
        break;
      case "resume-play-from-cs":
        state.overlay = null;
        if (state.route.screen !== "playing") {
          state.playSession.gameId = state.cheatSearch.gameId;
          state.playSession.emptyBios = false;
          state.route.screen = "playing";
        }
        render();
        break;
      case "cs-advance-play": {
        advanceGameRam(3);
        const fzBlocked = state.cheatSearch.freezes.reduce((n, f) => n + (f.enabled ? f.blocked : 0), 0);
        showNotice("Simulated +2s Gameplay", fzBlocked > 0 ? `RAM updated · ${fzBlocked} frozen writes blocked` : "Live RAM counters & variables updated", "badge-corona");
        render();
        break;
      }
      case "cs-cycle-space": {
        const cs = state.cheatSearch;
        const spaces = getSysMemMeta(cs.systemId).spaces;
        const idx = Math.max(0, spaces.findIndex(s => s.name === cs.space));
        cs.space = spaces[(idx + 1) % spaces.length].name;
        resetCheatSearch();
        break;
      }
      case "cs-cycle-endian": {
        const modes = ["auto", "le", "be"];
        const cs = state.cheatSearch;
        cs.endianMode = modes[(modes.indexOf(cs.endianMode || "auto") + 1) % modes.length];
        render();
        break;
      }
      case "cs-set-mode": {
        const cs = state.cheatSearch;
        const m = el.dataset.mode;
        if (m === "unknown" && cs.step > 0) {
          showNotice("Scan Chain Active", "Use Reset to run a new Unknown baseline scan", "badge-neutral");
          break;
        }
        cs.mode = m;
        if (m === "unknown") cs.op = "unknown";
        else if (m === "exact" && cs.op === "unknown") cs.op = "eq";
        render();
        break;
      }
      case "cs-set-op": {
        const cs = state.cheatSearch;
        const op = el.dataset.op;
        if (op === "unknown" && cs.step > 0) break;
        if (cs.step === 0 && ["changed", "unchanged", "inc", "dec", "incby", "decby"].includes(op)) {
          showNotice("Run First Scan First", "Relative operators unlock after your baseline scan", "badge-neutral");
          break;
        }
        cs.op = op;
        cs.mode = op === "unknown" ? "unknown" : "exact";
        render();
        break;
      }
      case "cs-set-width": {
        const cs = state.cheatSearch;
        const w = el.dataset.w;
        if (w === "float") {
          cs.width = 4;
          cs.valType = "float";
          cs.base = "dec";
        } else {
          cs.width = Number(w) || 2;
          if (cs.valType === "float") cs.valType = "unsigned";
        }
        render();
        break;
      }
      case "cs-set-sign": {
        const cs = state.cheatSearch;
        if (cs.valType === "float") break;
        cs.valType = el.dataset.sign;
        render();
        break;
      }
      case "cs-set-base": {
        const cs = state.cheatSearch;
        if (cs.valType === "float") break;
        cs.base = el.dataset.base;
        render();
        break;
      }
      case "cs-toggle-aligned":
        state.cheatSearch.aligned = !state.cheatSearch.aligned;
        render();
        break;
      case "cs-nudge": {
        const cs = state.cheatSearch;
        if (["unknown", "changed", "unchanged", "inc", "dec"].includes(cs.op) || cs.mode !== "exact") break;
        const delta = Number(el.dataset.delta) || 0;
        const cur = parseUserNumber(cs.valueStr || "0", cs.width, cs.valType, cs.base) ?? 0;
        const next = cur + delta;
        cs.valueStr = cs.valType === "float" ? String(Math.round(next * 100) / 100) : (cs.base === "hex" ? (Math.max(0, next) >>> 0).toString(16).toUpperCase() : String(next));
        render();
        break;
      }
      case "cs-toggle-pad":
        state.cheatSearch.padOpen = !state.cheatSearch.padOpen;
        render();
        break;
      case "cs-set-pad-target":
        state.cheatSearch.padTarget = el.dataset.target || "lo";
        state.cheatSearch.padOpen = true;
        render();
        break;
      case "cs-pad-key": {
        const cs = state.cheatSearch;
        const key = el.dataset.key;
        const field = cs.padTarget === "hi" ? "hiStr" : "valueStr";
        let cur = cs[field] || "";
        if (key === "ok") {
          cs.padOpen = false;
        } else if (key === "clear") {
          cs[field] = "";
        } else if (key === "back") {
          cs[field] = cur.slice(0, -1);
        } else if (key === "sign") {
          if (cs.valType === "signed" || cs.valType === "float") {
            cs[field] = cur.startsWith("-") ? cur.slice(1) : `-${cur}`;
          }
        } else if (key === ".") {
          if (cs.valType === "float" && !cur.includes(".")) cs[field] = (cur || "0") + ".";
        } else {
          const isHexDigit = /^[A-F]$/.test(key);
          if (!isHexDigit || cs.base === "hex") cs[field] = cur + key;
        }
        render();
        break;
      }
      case "cs-run-scan":
        if (runCheatSearchScan()) render();
        break;
      case "cs-undo":
        undoCheatSearchScan();
        break;
      case "cs-reset":
        resetCheatSearch();
        break;
      case "cs-select-row": {
        const addr = Number(el.dataset.addr);
        state.cheatSearch.selectedAddr = addr;
        state.cheatSearch.saveTitleTouched = false;
        updateSaveDefaultsForAddr(addr);
        render();
        break;
      }
      case "cs-open-poke": {
        const cs = state.cheatSearch;
        const addr = Number(el.dataset.addr);
        cs.selectedAddr = addr;
        cs.pokeAddr = cs.pokeAddr === addr ? null : addr;
        const sp = getSpaceMeta(cs.systemId, cs.space);
        const buf = cheatMemRuntime.spaces[sp.name];
        const off = addr - sp.simBase;
        if (buf && off >= 0 && off + cs.width <= buf.length) {
          const lv = readTypedFromBuf(buf, off, cs.width, cs.valType, isCsLittleEndian(cs));
          cs.pokeStr = formatRamValue(lv, cs.width, cs.valType, cs.base);
        }
        render();
        break;
      }
      case "cs-cancel-poke":
        state.cheatSearch.pokeAddr = null;
        render();
        break;
      case "cs-apply-poke": {
        const addr = Number(el.dataset.addr);
        const pInput = document.getElementById("cs-poke-input");
        const valStr = pInput ? pInput.value : state.cheatSearch.pokeStr;
        if (pokeRamAddress(addr, valStr)) {
          state.cheatSearch.pokeAddr = null;
          render();
        }
        break;
      }
      case "cs-freeze-addr":
        addFreezeForAddr(Number(el.dataset.addr));
        render();
        break;
      case "cs-watch-addr":
        startWatchOnAddr(Number(el.dataset.addr));
        render();
        break;
      case "cs-save-row": {
        const addr = Number(el.dataset.addr);
        state.cheatSearch.selectedAddr = addr;
        state.cheatSearch.rightTab = "save";
        state.cheatSearch.saveTitleTouched = false;
        updateSaveDefaultsForAddr(addr);
        render();
        break;
      }
      case "cs-set-right-tab":
        state.cheatSearch.rightTab = el.dataset.tab;
        render();
        break;
      case "cs-toggle-freeze": {
        const fz = state.cheatSearch.freezes.find(f => f.id === el.dataset.id);
        if (fz) { fz.enabled = !fz.enabled; render(); }
        break;
      }
      case "cs-remove-freeze":
        state.cheatSearch.freezes = state.cheatSearch.freezes.filter(f => f.id !== el.dataset.id);
        render();
        break;
      case "cs-step-freeze-val": {
        const fz = state.cheatSearch.freezes.find(f => f.id === el.dataset.id);
        if (fz) {
          fz.val = fz.valType === "float" ? Math.round((fz.val + Number(el.dataset.delta)) * 100) / 100 : (fz.val + Number(el.dataset.delta));
          const sp = getSpaceMeta(state.cheatSearch.systemId, fz.space);
          const buf = cheatMemRuntime.spaces[sp.name];
          if (buf) writeTypedToBuf(buf, fz.offset, fz.width, fz.valType, fz.endian === "LE", fz.val);
          state.cheatSearch.ramRevision++;
          render();
        }
        break;
      }
      case "cs-graduate-freeze": {
        const fz = state.cheatSearch.freezes.find(f => f.id === el.dataset.id);
        if (fz) {
          state.cheatSearch.selectedAddr = fz.addr;
          state.cheatSearch.rightTab = "save";
          state.cheatSearch.saveTitleTouched = false;
          updateSaveDefaultsForAddr(fz.addr);
          render();
        }
        break;
      }
      case "cs-start-watch": {
        const addr = Number(el.dataset.addr) || state.cheatSearch.selectedAddr;
        if (addr) { startWatchOnAddr(addr); render(); }
        else showNotice("Select a Candidate Row First", "", "badge-neutral");
        break;
      }
      case "cs-refresh-watch":
        advanceGameRam(1);
        render();
        break;
      case "cs-clear-watch":
        state.cheatSearch.watch.active = false;
        state.cheatSearch.watch.hits = [];
        render();
        break;
      case "cs-rom-scan":
        runStaticRomScan();
        break;
      case "cs-toggle-save-enable":
        state.cheatSearch.saveAndEnable = !state.cheatSearch.saveAndEnable;
        render();
        break;
      case "cs-save-to-yours":
        saveCheatFromSearch(null);
        break;
      case "cs-submit-cli": {
        const inp = document.getElementById("cs-cli-input");
        submitDianashCli(inp ? inp.value : state.cheatSearch.cliInput);
        break;
      }
      case "cs-cli-preset":
        submitDianashCli(el.dataset.cmd);
        break;
      case "cs-use-selected-ptr":
        if (state.cheatSearch.selectedAddr) {
          state.cheatSearch.ptrTargetStr = formatRamHexAddr(state.cheatSearch.selectedAddr, state.cheatSearch.systemId);
          render();
        }
        break;
      case "cs-aob-sample": {
        const cs = state.cheatSearch;
        const sp = getSpaceMeta(cs.systemId, cs.space);
        const bp = PilotData.getCheatSearchBlueprint(cs.systemId, cs.gameId);
        const buf = cheatMemRuntime.spaces[sp.name];
        if (bp.vars[0] && buf) {
          const off = bp.vars[0].addr - sp.simBase;
          cs.aobPattern = Array.from(buf.slice(off, off + 4)).map(b => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
        }
        render();
        break;
      }
      case "restart-game-prompt":
        state.questionDialog = {
          badge: "RESTART GAME", title: "Restart Game?", body: "Unsaved progress since your last save state will be lost.", confirmLabel: "Restart Now", danger: true,
          onConfirm: () => { state.overlay = null; state.playSession.px = 0; state.playSession.py = 0; showNotice("Game Restarted", "Power-on reset complete", "badge-warn"); }
        };
        openOverlay("question");
        break;
      case "quit-to-library": state.overlay = null; navigate("library"); showNotice("Auto-State Saved", "Returned cleanly to Library", "badge-success"); break;
      case "power-action": state.overlay = null; showNotice(`System Action: ${el.dataset.what}`, "Auto-saved safely", "badge-rose"); render(); break;

      case "set-search-sys": state.searchSys = el.dataset.system; render(); break;
      case "osk-key": appendOskChar(el.dataset.ch); break;
      case "osk-space": appendOskChar(" "); break;
      case "osk-back": backspaceOskChar(); break;
      case "osk-toggle-num": state.oskNumeric = !state.oskNumeric; render(); break;
      case "osk-clear": state.searchQuery = ""; render(); break;
      case "submit-text-input": submitTextInput(); break;
      case "confirm-question": {
        const cb = state.questionDialog && state.questionDialog.onConfirm;
        state.overlay = null; state.questionDialog = null;
        if (cb) cb();
        render();
        break;
      }
      case "alt-question": {
        const cb = state.questionDialog && state.questionDialog.onAlt;
        state.overlay = null; state.questionDialog = null;
        if (cb) cb();
        render();
        break;
      }
    }
  }

  function handleRangeInput(el) {
    const act = el.dataset.action;
    const v = Number(el.value);
    if (act === "scrub-rewind-idx") {
      state.rewindIdx = v;
      state.rewindModeLabel = "SCRUBBING";
      updateRewindDomInPlace();
    } else if (act === "set-shader-split") { state.shaderUi.splitPct = v; render(); }
    else if (act === "set-shader-param") { setShaderParamValue(el.dataset.key, v, el.dataset.scope || null); render(); }
    else if (act === "set-serenity-param") { state.settings.ShaderParameters[el.dataset.key] = v; render(); }
    else if (act === "set-game-crop-edge") {
      const g = state.games.find(x => x.id === state.gamePage.id);
      if (g) {
        if (!g.crop) g.crop = { mode: "custom", left: 0, right: 0, top: 0, bottom: 0 };
        g.crop.mode = "custom"; g.crop[el.dataset.edge] = v; render();
      }
    } else if (act === "set-console-crop-edge") {
      const c = state.consoleSettings[el.dataset.system];
      if (c) { c.overscan = "custom"; c.crop[el.dataset.edge] = v; render(); }
    }
  }

  function tick(now) {
    if (lastFrameMs === null) lastFrameMs = now;
    const dtMs = Math.min(50, now - lastFrameMs);
    lastFrameMs = now;
    wallMs += dtMs;

    PilotInput.pollGamepads(now);

    if (state.route.screen === "splash" && state.splash.playing) {
      const dtNorm = (dtMs / 1000) / state.splash.durationSec;
      state.splash.t = Math.min(1, state.splash.t + dtNorm);
      renderSplashFrame(state.splash.t);
      if (state.splash.t >= 1) {
        state.splash.playing = false;
        state.route.screen = "home";
        render();
      }
    }

    if (state.launchMarquee) {
      state.launchMarquee.elapsedMs += dtMs;
      if (state.launchMarquee.elapsedMs >= 3000) {
        const mq = state.launchMarquee;
        state.launchMarquee = null;
        state.playSession = {
          gameId: mq.gameId, emptyBios: mq.emptyBios, speed: 100, ejected: false,
          discStatus: mq.emptyBios ? "No disc inserted" : "", px: 0, py: 0, padVx: 0, padVy: 0, actionFlash: 0
        };
        ensureGameRamInitialized(mq.gameId);
        ensureRewindBuffer(mq.gameId);
        state.route.screen = "playing";
        render();
      } else {
        const bar = document.querySelector("#overlay-layer div[style*='height:100%;background:#F6E7D8']");
        if (bar) bar.style.width = `${Math.min(100, Math.round((state.launchMarquee.elapsedMs / 3000) * 100))}%`;
      }
    }

    tickScrapeJob(dtMs);

    const tSec = wallMs * 0.001;
    const heroVid = document.querySelector(".hero-media video");
    const vFill = document.getElementById("hero-video-fill");
    const vTime = document.getElementById("hero-video-time");
    if (heroVid && vFill && vTime && heroVid.duration > 0) {
      const cur = Math.floor(heroVid.currentTime);
      const dur = Math.floor(heroVid.duration);
      vFill.style.width = `${((heroVid.currentTime / heroVid.duration) * 100).toFixed(1)}%`;
      vTime.textContent = `0:${String(cur).padStart(2, "0")} / 0:${String(dur).padStart(2, "0")}`;
    }

    [["hero-preview-canvas", state.homeHeroId], ["lib-preview-canvas", state.lib.selectedGameId], ["gd-preview-canvas", state.gamePage.id]].forEach(([cid, gid]) => {
      const cv = document.getElementById(cid);
      if (cv && cv.style.display !== "none") {
        const g = state.games.find(x => x.id === gid) || state.games[0];
        PilotArt.drawGameplayCanvas(cv.getContext("2d"), cv.width, cv.height, g, tSec);
      }
    });
    const cropCanvas = document.getElementById("crop-preview-canvas");
    if (cropCanvas) {
      const g = state.games.find(x => x.id === state.gamePage.id) || state.games[0];
      PilotArt.drawGameplayCanvas(cropCanvas.getContext("2d"), cropCanvas.width, cropCanvas.height, g, tSec, { crop: g.crop || {} });
    }
    const conCropCanvas = document.getElementById("console-crop-canvas");
    if (conCropCanvas) {
      const c = state.consoleSettings[state.route.consoleId] || { crop: {} };
      const g = state.games.find(x => x.systemId === state.route.consoleId) || state.games[0];
      PilotArt.drawGameplayCanvas(conCropCanvas.getContext("2d"), conCropCanvas.width, conCropCanvas.height, g, tSec, { crop: c.crop });
    }

    const playCanvas = document.getElementById("playing-canvas");
    if (playCanvas && state.route.screen === "playing") {
      const ps = state.playSession;
      if (!state.overlay) {
        let vx = ps.padVx || 0; let vy = ps.padVy || 0;
        if (state.heldKeys.has("arrowleft") || state.heldKeys.has("a")) vx -= 1;
        if (state.heldKeys.has("arrowright") || state.heldKeys.has("d")) vx += 1;
        if (state.heldKeys.has("arrowup") || state.heldKeys.has("w")) vy -= 1;
        if (state.heldKeys.has("arrowdown") || state.heldKeys.has("s")) vy += 1;
        ps.px = Math.max(-0.85, Math.min(0.85, ps.px + vx * (dtMs / 1000) * 1.4));
        ps.py = Math.max(-0.85, Math.min(0.85, ps.py + vy * (dtMs / 1000) * 1.4));
        ps.actionFlash = Math.max(0, ps.actionFlash - (dtMs / 1000) * 2.5);
        cheatMemRuntime.playAccMs += dtMs * (ps.speed / 100);
        if (cheatMemRuntime.playAccMs >= 650) {
          cheatMemRuntime.playAccMs = 0;
          advanceGameRam(1);
        }
        state.rewindPlayAccMs = (state.rewindPlayAccMs || 0) + dtMs * (ps.speed / 100);
        if (state.rewindPlayAccMs >= 2000) {
          state.rewindPlayAccMs = 0;
          captureLiveRewindState(tSec);
        }
      }
      if (state.overlay === "rewind" && state.rewindHolding) {
        state.rewindHoldAccMs = (state.rewindHoldAccMs || 0) + dtMs;
        if (state.rewindHoldAccMs >= 175) {
          state.rewindHoldAccMs = 0;
          if ((state.rewindIdx ?? 0) > 0) stepRewindBy(-1);
          else stopHoldRewind();
        }
      }
      const g = state.games.find(x => x.id === ps.gameId) || state.games[0];
      const cs = state.consoleSettings[g.systemId];
      const crop = g.crop || (cs ? cs.crop : null);
      PilotArt.drawGameplayCanvas(playCanvas.getContext("2d"), playCanvas.width, playCanvas.height, g, tSec * (ps.speed / 100), {
        interactive: true, playerX: ps.px, playerY: ps.py, actionFlash: ps.actionFlash, crop
      });
    }

    requestAnimationFrame(tick);
  }

  function applyQueryParams() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("aspect") === "16x9" || params.get("aspect") === "16:9") state.aspect = "16x9";
    if (params.get("hud") === "0") state.toolbarHidden = true;
    if (params.get("appearance") === "light" || params.get("appearance") === "dark") state.settings.Appearance = params.get("appearance");
    if (params.get("tone") === "dawn" || params.get("tone") === "dusk") state.lightPreset = params.get("tone");
    if (params.get("hero")) state.homeHeroId = params.get("hero");
    const scr = params.get("screen");
    if (scr === "splash") { state.route.screen = "splash"; }
    else if (scr === "home") { state.route.screen = "home"; state.splash.playing = false; state.splash.t = 1; }
    else if (scr === "library") {
      state.route.screen = "library";
      if (params.get("system")) {
        state.lib.system = params.get("system");
        if (state.lib.system !== "all") state.lib.consoleFocusId = state.lib.system;
        state.lib.viewMode = params.get("view") === "consoles" ? "consoles" : "games";
      } else if (params.get("view")) {
        state.lib.viewMode = params.get("view") === "consoles" ? "consoles" : "games";
      } else {
        state.lib.viewMode = "consoles";
      }
      if (params.get("game")) state.lib.selectedGameId = params.get("game");
      else {
        const gList = PilotScreensMain.getFilteredLibraryGames(state);
        if (gList.length && !gList.some(g => g.id === state.lib.selectedGameId)) state.lib.selectedGameId = gList[0].id;
      }
      state.splash.playing = false;
    }
    else if (scr === "collections") { state.route.screen = "collections"; state.splash.playing = false; }
    else if (scr === "tools") {
      const tParam = params.get("tool") || null;
      if (tParam) {
        state.route.screen = "tools";
        state.tools.activeTool = tParam;
        if (params.get("system") && state.tools.activeTool === "shaders") {
          state.shaderUi.scope = params.get("system");
          state.shaderUi.presetId = PilotScreensToolsSettings.getActiveShaderId(state, state.shaderUi.scope);
        }
      } else {
        state.route.screen = "settings";
        state.route.settingsSection = "tools";
        state.route.settingsSub = null;
        state.tools.activeTool = null;
      }
      state.splash.playing = false;
    }
    else if (scr === "settings") {
      state.route.screen = "settings";
      state.route.settingsSection = params.get("section") || "controllers";
      state.route.settingsSub = params.get("sub") || null;
      if (params.get("console")) state.route.consoleId = params.get("console");
      state.splash.playing = false;
    } else if (scr === "game") {
      state.route.screen = "game";
      if (params.get("id")) state.gamePage.id = params.get("id");
      if (params.get("tab")) state.gamePage.tab = params.get("tab");
      if (params.get("sub")) state.gamePage.subpage = params.get("sub");
      state.splash.playing = false;
    } else if (scr === "pause") {
      state.route.screen = "playing";
      if (params.get("game")) state.playSession.gameId = params.get("game");
      ensureGameRamInitialized(state.playSession.gameId);
      ensureRewindBuffer(state.playSession.gameId);
      state.overlay = "pause";
      state.pausePage = params.get("page") || "main";
      state.splash.playing = false;
    } else if (scr === "rewind") {
      state.route.screen = "playing";
      if (params.get("game")) state.playSession.gameId = params.get("game");
      ensureGameRamInitialized(state.playSession.gameId);
      openRewindOverlay(params.get("return") || "pause");
      state.splash.playing = false;
    } else if (scr === "cheat-search") {
      state.route.screen = "playing";
      if (params.get("game")) state.playSession.gameId = params.get("game");
      ensureGameRamInitialized(state.playSession.gameId);
      state.overlay = "cheat-search";
      state.cheatSearch.returnTo = params.get("return") || "pause";
      state.splash.playing = false;
    } else if (scr === "search") {
      state.route.screen = "home"; state.overlay = "search"; state.splash.playing = false;
    }
    if (params.get("t")) { state.splash.playing = false; state.splash.t = clamp01(parseFloat(params.get("t"))); }
  }

  function init() {
    applyQueryParams();

    document.addEventListener("click", (e) => {
      const target = e.target.closest("[data-action]");
      if (target) {
        e.stopPropagation();
        if (target.dataset.focus) PilotInput.setFocusedEl(target, false);
        handleActionClick(target);
      }
    });

    document.addEventListener("mousedown", (e) => {
      const holdBtn = e.target.closest && e.target.closest("#rw-hold-btn");
      if (holdBtn) startHoldRewind();
    });
    window.addEventListener("mouseup", () => {
      if (state.rewindHolding) stopHoldRewind();
    });

    document.addEventListener("input", (e) => {
      const id = e.target.id;
      if (id === "search-text-input" || id === "tool-scrape-search" || id === "theme-search-input" || id === "shader-search-input" || id === "shader-param-search" || id === "cht-browse-search") {
        const val = e.target.value;
        const caret = e.target.selectionStart;
        if (id === "search-text-input") state.searchQuery = val;
        else if (id === "tool-scrape-search") state.tools.scrapeSearch = val;
        else if (id === "theme-search-input") state.tools.themeSearch = val;
        else if (id === "shader-search-input") state.shaderUi.search = val;
        else if (id === "shader-param-search") state.shaderUi.paramSearch = val;
        else if (id === "cht-browse-search") state.tools.chtBrowseQuery = val;
        render();
        const fresh = document.getElementById(id);
        if (fresh) { fresh.focus(); fresh.setSelectionRange(caret, caret); }
      } else if (id && id.startsWith("cs-")) {
        const val = e.target.value;
        if (id === "cs-value-input") state.cheatSearch.valueStr = val;
        else if (id === "cs-hi-input") state.cheatSearch.hiStr = val;
        else if (id === "cs-aob-input") state.cheatSearch.aobPattern = val;
        else if (id === "cs-ptr-target") state.cheatSearch.ptrTargetStr = val;
        else if (id === "cs-ptr-off") state.cheatSearch.ptrMaxOffStr = val;
        else if (id === "cs-poke-input") state.cheatSearch.pokeStr = val;
        else if (id === "cs-title-input") { state.cheatSearch.saveTitle = val; state.cheatSearch.saveTitleTouched = true; }
        else if (id === "cs-notes-input") state.cheatSearch.saveNotes = val;
        else if (id === "cs-cli-input") state.cheatSearch.cliInput = val;
      } else if (e.target.dataset.action) {
        handleRangeInput(e.target);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const id = e.target && e.target.id;
      if (id === "cs-cli-input") {
        e.preventDefault();
        submitDianashCli(e.target.value);
      } else if (id === "cs-value-input" || id === "cs-hi-input" || id === "cs-aob-input" || id === "cs-ptr-target") {
        e.preventDefault();
        if (runCheatSearchScan()) render();
      } else if (id === "cs-poke-input" && state.cheatSearch.pokeAddr) {
        e.preventDefault();
        if (pokeRamAddress(state.cheatSearch.pokeAddr, e.target.value)) { state.cheatSearch.pokeAddr = null; render(); }
      }
    });

    document.addEventListener("change", (e) => {
      if (e.target.id === "cht-target-game") {
        state.tools.chtTargetGameId = e.target.value;
        render();
      }
    });

    document.getElementById("pt-16x10").addEventListener("click", () => { state.aspect = "16x10"; render(); });
    document.getElementById("pt-16x9").addEventListener("click", () => { state.aspect = "16x9"; render(); });
    document.getElementById("pt-night").addEventListener("click", () => { state.settings.Appearance = "dark"; render(); });
    document.getElementById("pt-dawn").addEventListener("click", () => { state.settings.Appearance = "light"; state.lightPreset = "dawn"; render(); });
    document.getElementById("pt-dusk").addEventListener("click", () => { state.settings.Appearance = "light"; state.lightPreset = "dusk"; render(); });
    document.getElementById("pt-replay").addEventListener("click", replaySplash);
    document.getElementById("pt-rm").addEventListener("click", () => {
      state.settings.ReducedMotion = state.settings.ReducedMotion === "on" ? "off" : "on";
      render();
    });
    document.getElementById("pt-reset").addEventListener("click", () => {
      cheatMemRuntime.gameId = null;
      state = createInitialState();
      state.route.screen = "home";
      state.splash.playing = false;
      showNotice("Pilot State Reset", "All settings & libraries restored to defaults", "badge-corona");
      render();
    });
    document.getElementById("pt-hide").addEventListener("click", toggleToolbar);

    window.addEventListener("resize", updateViewportScale);

    PilotInput.init(publicApi);
    render();
    requestAnimationFrame(tick);
  }

  const publicApi = {
    get state() { return state; },
    render,
    refreshHeaderStatus,
    showNotice,
    navigate,
    goBack,
    skipSplash,
    cycleMainTab,
    cycleSubTab,
    openOverlay,
    closeOverlay,
    stepSettingByKey,
    stepRangeByTag,
    handleFocusChange,
    handleWestAction,
    handleNorthAction,
    togglePreviewMute,
    toggleToolbar,
    quickSaveInPlay,
    appendOskChar,
    backspaceOskChar,
    submitTextInput,
    commitPadRebind,
    commitKeyRebind,
    updateTesterDom,
    ensureGameRamInitialized,
    openCheatSearch,
    advanceGameRam,
    getCandidateRows,
    getSysMemMeta,
    getSpaceMeta,
    isCsLittleEndian,
    formatRamHexAddr,
    formatRamValue,
    buildMemHexDumpRows,
    encodeDefaultCheatForAddr,
    buildSearchCliLine,
    runCheatSearchScan,
    submitDianashCli,
    openRewindOverlay,
    closeRewindOverlay,
    stepRewindBy,
    startHoldRewind,
    stopHoldRewind,
    ensureRewindBuffer
  };

  window.addEventListener("DOMContentLoaded", init);
  return publicApi;
})();
