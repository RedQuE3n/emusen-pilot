// Eclipse 2.0 Big Picture Interactive Pilot — Triple Input Handler
// Web Gamepad API (rAF polling + deadzone + live tester telemetry), Keyboard, and Mouse/Pointer.

window.PilotInput = (() => {
  let appRef = null;
  let audioCtx = null;

  // Gamepad polling state
  const repeatTimers = {};
  const prevButtons = {};
  const INITIAL_DELAY = 320;
  const REPEAT_RATE = 105;
  let holdBStartMs = null;

  const STD_BUTTON_MAP = {
    0: "South",
    1: "East",
    2: "West",
    3: "North",
    4: "L1",
    5: "R1",
    6: "L2",
    7: "R2",
    8: "Select",
    9: "Start",
    10: "LeftStick",
    11: "RightStick",
    12: "Up",
    13: "Down",
    14: "Left",
    15: "Right",
    16: "Guide"
  };

  function playUiTone(kind = "move") {
    if (!appRef) return;
    const s = appRef.state.settings;
    if (!s.NavigationSounds) return;
    const navVol = Number(s["BigPictureInterface.NavigationVolume"] ?? 60) / 100;
    if (navVol <= 0.01) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") return; // only play after user gesture
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const freqs = { move: 420, confirm: 660, back: 310, tab: 540 };
      osc.type = "sine";
      osc.frequency.setValueAtTime(freqs[kind] || 440, now);
      if (kind === "confirm") osc.frequency.exponentialRampToValueAtTime(880, now + 0.07);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045 * navVol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } catch (_) {}
  }

  function unlockAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
    } catch (_) {}
  }

  function activeScopeEl() {
    const ov = document.querySelector("#overlay-layer > .overlay-backdrop:last-child");
    if (ov && ov.innerHTML.trim() !== "") return ov;
    return document.getElementById("screen-layer");
  }

  function getFocusables() {
    const scope = activeScopeEl();
    if (!scope) return [];
    return [...scope.querySelectorAll("[data-focus]")].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 2 && r.height > 2 && el.offsetParent !== null;
    });
  }

  function ensureFocus() {
    const list = getFocusables();
    if (!list.length) return null;
    let cur = list.find(el => el.classList.contains("is-focused") || el.classList.contains("focused"));
    if (!cur) {
      cur = list.find(el => el.dataset.focusDefault === "true") || list[0];
      setFocusedEl(cur, false);
    } else {
      cur.classList.add("is-focused");
      if (cur.scrollIntoView) {
        cur.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
    return cur;
  }

  function setFocusedEl(el, sound = false) {
    if (!el) return;
    getFocusables().forEach(n => n.classList.remove("is-focused"));
    el.classList.add("is-focused");
    appRef.state.focusedKey = el.dataset.focus || null;
    if (el.scrollIntoView) {
      el.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    if (sound) playUiTone("move");
    // Fire optional dwell hook (e.g., Home / Library card preview updates when focus moves)
    if (el.dataset.onfocusAction && appRef) {
      appRef.handleFocusChange(el);
    }
  }

  function moveFocus(dir) {
    const list = getFocusables();
    if (!list.length) return false;
    const cur = ensureFocus();
    if (!cur) return false;

    const cr = cur.getBoundingClientRect();
    const cx = cr.left + cr.width / 2;
    const cy = cr.top + cr.height / 2;

    let best = null;
    let bestScore = Infinity;

    for (const cand of list) {
      if (cand === cur) continue;
      const r = cand.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const dx = x - cx;
      const dy = y - cy;

      let primary = 0;
      let ortho = 0;
      if (dir === "left") {
        if (dx >= -6) continue;
        primary = -dx;
        ortho = Math.abs(dy);
      } else if (dir === "right") {
        if (dx <= 6) continue;
        primary = dx;
        ortho = Math.abs(dy);
      } else if (dir === "up") {
        if (dy >= -6) continue;
        primary = -dy;
        ortho = Math.abs(dx);
      } else if (dir === "down") {
        if (dy <= 6) continue;
        primary = dy;
        ortho = Math.abs(dx);
      }

      const score = primary + ortho * 2.4;
      if (score < bestScore) {
        bestScore = score;
        best = cand;
      }
    }

    if (best) {
      setFocusedEl(best, true);
      return true;
    }
    return false;
  }

  // Dispatch logical Eclipse UI command
  function dispatchCommand(cmd, source = "kb") {
    if (!appRef) return;
    unlockAudio();
    const st = appRef.state;

    // 1. Splash skip on any primary input
    if (st.route.screen === "splash" && st.splash.t < 0.99 && !st.overlay) {
      appRef.skipSplash();
      return;
    }

    // 2. Listen-for-rebind mode inside Controller Bindings / Hotkeys
    if (st.rebindListen && source === "pad" && cmd.rawPadBtn) {
      appRef.commitPadRebind(cmd.rawPadBtn);
      return;
    }

    // 3. In-game active session (when Pause Drawer & overlays are closed)
    if (st.route.screen === "playing" && !st.overlay) {
      if (cmd === "START" || cmd === "BACK") {
        appRef.openOverlay("pause");
        playUiTone("confirm");
        return;
      }
      if (cmd === "CONFIRM" || cmd === "WEST") {
        st.playSession.actionFlash = 1.0;
        return;
      }
      if (cmd === "NORTH") {
        appRef.quickSaveInPlay();
        return;
      }
      if (cmd === "SELECT") {
        appRef.openRewindOverlay("play");
        playUiTone("confirm");
        return;
      }
      return;
    }

    // 4. Global navigation & context actions
    if (cmd === "LB") {
      appRef.cycleMainTab(-1);
      playUiTone("tab");
      return;
    }
    if (cmd === "RB") {
      appRef.cycleMainTab(1);
      playUiTone("tab");
      return;
    }
    if (cmd === "LT") {
      appRef.cycleSubTab(-1);
      playUiTone("tab");
      return;
    }
    if (cmd === "RT") {
      appRef.cycleSubTab(1);
      playUiTone("tab");
      return;
    }
    if (cmd === "START") {
      if (st.overlay === "pause") {
        appRef.closeOverlay();
      } else if (st.route.screen === "playing") {
        appRef.openOverlay("pause");
      } else if (st.overlay === "home-card") {
        appRef.closeOverlay();
      } else {
        appRef.openOverlay("home-card");
      }
      playUiTone("confirm");
      return;
    }
    if (cmd === "SELECT") {
      if (st.overlay === "search") {
        appRef.closeOverlay();
      } else if (st.route.screen === "library" && !st.overlay) {
        appRef.openOverlay("list-card");
      } else {
        appRef.openOverlay("search");
      }
      playUiTone("confirm");
      return;
    }
    if (cmd === "R3") {
      appRef.togglePreviewMute();
      return;
    }

    // Directional navigation / setting stepping / range slider stepping
    if (cmd === "UP" || cmd === "DOWN" || cmd === "LEFT" || cmd === "RIGHT") {
      const cur = ensureFocus();
      if ((cmd === "LEFT" || cmd === "RIGHT") && cur) {
        if (cur.dataset.stepKey) {
          appRef.stepSettingByKey(cur.dataset.stepKey, cmd === "RIGHT" ? 1 : -1, cur.dataset.stepScope);
          playUiTone("move");
          return;
        }
        if (cur.dataset.rangeStep && appRef.stepRangeByTag) {
          appRef.stepRangeByTag(cur.dataset.rangeStep, cmd === "RIGHT" ? 1 : -1);
          playUiTone("move");
          return;
        }
      }
      moveFocus(cmd.toLowerCase());
      return;
    }

    if (cmd === "CONFIRM") {
      const cur = ensureFocus();
      if (cur) {
        cur.click();
        playUiTone("confirm");
      }
      return;
    }

    if (cmd === "BACK") {
      playUiTone("back");
      appRef.goBack();
      return;
    }

    if (cmd === "WEST") {
      appRef.handleWestAction();
      playUiTone("confirm");
      return;
    }

    if (cmd === "NORTH") {
      appRef.handleNorthAction();
      playUiTone("confirm");
      return;
    }
  }

  function mapRawPadCommand(btnName) {
    const swap = !!(appRef && appRef.state.settings.SwapPadButtons);
    if (btnName === "South") return swap ? "BACK" : "CONFIRM";
    if (btnName === "East") return swap ? "CONFIRM" : "BACK";
    if (btnName === "West") return swap ? "NORTH" : "WEST";
    if (btnName === "North") return swap ? "WEST" : "NORTH";
    if (btnName === "L1") return "LB";
    if (btnName === "R1") return "RB";
    if (btnName === "L2") return "LT";
    if (btnName === "R2") return "RT";
    if (btnName === "Start") return "START";
    if (btnName === "Select") return "SELECT";
    if (btnName === "RightStick") return "R3";
    if (btnName === "Up") return "UP";
    if (btnName === "Down") return "DOWN";
    if (btnName === "Left") return "LEFT";
    if (btnName === "Right") return "RIGHT";
    return null;
  }

  // Keyboard Handler
  function onKeyDown(e) {
    if (!appRef) return;
    unlockAudio();
    const st = appRef.state;

    // Hotkey or keyboard-key capture mode
    if (st.rebindListen && st.rebindListen.kind === "key") {
      e.preventDefault();
      if (e.key === "Escape") {
        st.rebindListen = null;
        appRef.render();
      } else {
        appRef.commitKeyRebind(e.key);
      }
      return;
    }

    // Pilot toolbar toggle (always H unless typing in input)
    const activeTag = document.activeElement ? document.activeElement.tagName : "";
    const inTextInput = activeTag === "INPUT" || activeTag === "TEXTAREA";

    if ((e.key === "h" || e.key === "H") && !inTextInput && !st.overlay) {
      e.preventDefault();
      appRef.toggleToolbar();
      return;
    }

    // Physical typing inside Search or Text modal
    if (st.overlay === "search" || st.overlay === "text-input") {
      if (e.key === "Escape") {
        e.preventDefault();
        dispatchCommand("BACK");
        return;
      }
      if (!inTextInput && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === "/") { e.preventDefault(); return; }
        e.preventDefault();
        appRef.appendOskChar(e.key);
        return;
      }
      if (!inTextInput && e.key === "Backspace") {
        e.preventDefault();
        appRef.backspaceOskChar();
        return;
      }
      if (inTextInput && e.key === "Enter") {
        e.preventDefault();
        appRef.submitTextInput();
        return;
      }
      if (inTextInput) return; // let browser handle normal typing in <input>
    }

    // Allow normal typing/editing inside any focused INPUT, TEXTAREA, or SELECT on tool/settings/modal pages
    if (inTextInput || activeTag === "SELECT") {
      if (e.key === "Escape") {
        e.preventDefault();
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      }
      return;
    }

    // In-game live continuous movement & instant Rewind hotkey (R)
    if (st.route.screen === "playing" && !st.overlay) {
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        appRef.openRewindOverlay("play");
        playUiTone("confirm");
        return;
      }
      if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","a","d","w","s","A","D","W","S"].includes(e.key)) {
        st.heldKeys.add(e.key.toLowerCase());
        e.preventDefault();
        return;
      }
    }

    // Direct bindings
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") { e.preventDefault(); dispatchCommand("UP"); }
    else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") { e.preventDefault(); dispatchCommand("DOWN"); }
    else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { e.preventDefault(); dispatchCommand("LEFT"); }
    else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { e.preventDefault(); dispatchCommand("RIGHT"); }
    else if (e.key === "Enter") { e.preventDefault(); dispatchCommand("CONFIRM"); }
    else if (e.key === " ") {
      e.preventDefault();
      dispatchCommand("CONFIRM");
    }
    else if (e.key === "Escape" || e.key === "Backspace") { e.preventDefault(); dispatchCommand("BACK"); }
    else if (e.key === "x" || e.key === "X") { e.preventDefault(); dispatchCommand("WEST"); }
    else if (e.key === "y" || e.key === "Y") { e.preventDefault(); dispatchCommand("NORTH"); }
    else if (e.key === "q" || e.key === "Q") { e.preventDefault(); dispatchCommand("LB"); }
    else if (e.key === "e" || e.key === "E") { e.preventDefault(); dispatchCommand("RB"); }
    else if (e.key === "[") { e.preventDefault(); dispatchCommand("LT"); }
    else if (e.key === "]") { e.preventDefault(); dispatchCommand("RT"); }
    else if (e.key === "/") { e.preventDefault(); dispatchCommand("SELECT"); }
    else if (e.key === "m" || e.key === "M") { e.preventDefault(); dispatchCommand("START"); }
  }

  function onKeyUp(e) {
    if (!appRef) return;
    appRef.state.heldKeys.delete(e.key.toLowerCase());
  }

  // Web Gamepad API rAF Polling
  function pollGamepads(nowMs) {
    if (!appRef) return;
    const st = appRef.state;
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
    const wasConn = st.pad.connected;
    const prevCount = st.pad.count;
    st.pad.connected = pads.length > 0;
    st.pad.count = pads.length;

    if (pads.length > 0) {
      const idLow = (pads[0].id || "").toLowerCase();
      st.pad.type = idLow.includes("dualsense") || idLow.includes("dualshock") || idLow.includes("sony")
        ? "PlayStation"
        : idLow.includes("nintendo") || idLow.includes("pro controller") || idLow.includes("joy-con")
        ? "Nintendo"
        : "Xbox";
    }

    if (wasConn !== st.pad.connected || prevCount !== st.pad.count) {
      if (st.settings.ControllerNotifications && st.pad.connected && !wasConn) {
        appRef.showNotice("Controller Connected", `${pads[0].id.slice(0, 38)} · Ready`, "badge-success");
      }
      appRef.refreshHeaderStatus();
    }

    const deadzone = Number(st.settings.StickDeadzone || 0.5);
    const heldNames = [];
    let lx = 0, ly = 0, rx = 0, ry = 0;

    if (pads.length > 0) {
      const activePads = st.settings.FirstControllerOnly ? [pads[0]] : pads;
      const p0 = activePads[0];

      lx = Math.abs(p0.axes[0] || 0) > 0.12 ? (p0.axes[0] || 0) : 0;
      ly = Math.abs(p0.axes[1] || 0) > 0.12 ? (p0.axes[1] || 0) : 0;
      rx = Math.abs(p0.axes[2] || 0) > 0.12 ? (p0.axes[2] || 0) : 0;
      ry = Math.abs(p0.axes[3] || 0) > 0.12 ? (p0.axes[3] || 0) : 0;

      // Read raw buttons
      activePads.forEach((pad, pIdx) => {
        pad.buttons.forEach((btn, bIdx) => {
          const name = STD_BUTTON_MAP[bIdx];
          if (!name) return;
          const pressed = btn.pressed || btn.value > 0.5;
          if (pressed && pIdx === 0) heldNames.push(name);
          const key = `${pIdx}_${name}`;
          const was = !!prevButtons[key];

          // Input Tester mode intercepts all presses without navigating away
          if (st.route.screen === "settings" && st.route.settingsSub === "tester") {
            prevButtons[key] = pressed;
            return;
          }

          if (pressed && !was) {
            if (st.rebindListen && st.rebindListen.kind === "pad") {
              dispatchCommand({ rawPadBtn: name }, "pad");
            } else {
              const cmd = mapRawPadCommand(name);
              if (cmd) dispatchCommand(cmd, "pad");
            }
            if (["Up","Down","Left","Right"].includes(name)) {
              repeatTimers[key] = nowMs + INITIAL_DELAY;
            }
          } else if (pressed && ["Up","Down","Left","Right"].includes(name)) {
            if (repeatTimers[key] && nowMs >= repeatTimers[key]) {
              const cmd = mapRawPadCommand(name);
              if (cmd) dispatchCommand(cmd, "pad");
              repeatTimers[key] = nowMs + REPEAT_RATE;
            }
          } else if (!pressed) {
            delete repeatTimers[key];
          }
          prevButtons[key] = pressed;
        });
      });

      // Left stick as D-Pad if enabled (and not in Input Tester)
      if (st.settings.AnalogStickAsDpad && !(st.route.screen === "settings" && st.route.settingsSub === "tester") && st.route.screen !== "playing") {
        const stickDirs = {
          StickLeft: (p0.axes[0] || 0) < -deadzone,
          StickRight: (p0.axes[0] || 0) > deadzone,
          StickUp: (p0.axes[1] || 0) < -deadzone,
          StickDown: (p0.axes[1] || 0) > deadzone
        };
        const dirToCmd = { StickLeft: "LEFT", StickRight: "RIGHT", StickUp: "UP", StickDown: "DOWN" };
        for (const [sk, active] of Object.entries(stickDirs)) {
          const was = !!prevButtons[sk];
          if (active && !was) {
            dispatchCommand(dirToCmd[sk], "pad");
            repeatTimers[sk] = nowMs + INITIAL_DELAY;
          } else if (active && repeatTimers[sk] && nowMs >= repeatTimers[sk]) {
            dispatchCommand(dirToCmd[sk], "pad");
            repeatTimers[sk] = nowMs + REPEAT_RATE;
          } else if (!active) {
            delete repeatTimers[sk];
          }
          prevButtons[sk] = active;
        }
      }

      // Playing session stick movement
      if (st.route.screen === "playing" && !st.overlay) {
        st.playSession.padVx = Math.abs(lx) > 0.15 ? lx : (heldNames.includes("Right") ? 1 : heldNames.includes("Left") ? -1 : 0);
        st.playSession.padVy = Math.abs(ly) > 0.15 ? ly : (heldNames.includes("Down") ? 1 : heldNames.includes("Up") ? -1 : 0);
      }
    }

    // Update Input Tester live state & Hold-B-1000ms exit check
    if (st.route.screen === "settings" && st.route.settingsSub === "tester") {
      st.tester.held = heldNames;
      st.tester.lx = lx;
      st.tester.ly = ly;
      st.tester.rx = rx;
      st.tester.ry = ry;
      const holdingB = heldNames.includes("East");
      if (holdingB) {
        if (!holdBStartMs) holdBStartMs = nowMs;
        const pct = Math.min(100, ((nowMs - holdBStartMs) / 1000) * 100);
        st.tester.holdPct = pct;
        if (pct >= 100) {
          holdBStartMs = null;
          st.tester.holdPct = 0;
          appRef.goBack();
        }
      } else {
        holdBStartMs = null;
        st.tester.holdPct = 0;
      }
      appRef.updateTesterDom();
    }
  }

  function init(app) {
    appRef = app;
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("pointerdown", unlockAudio, { passive: true });
    window.addEventListener("gamepadconnected", (e) => {
      if (appRef.state.settings.ControllerNotifications) {
        appRef.showNotice("Gamepad Connected", e.gamepad.id.slice(0, 42), "badge-success");
      }
    });
    window.addEventListener("gamepaddisconnected", () => {
      if (appRef.state.settings.ControllerNotifications) {
        appRef.showNotice("Gamepad Disconnected", "Switched to Keyboard + Mouse", "badge-warn");
      }
    });
  }

  return {
    init,
    pollGamepads,
    ensureFocus,
    setFocusedEl,
    moveFocus,
    dispatchCommand,
    playUiTone
  };
})();
