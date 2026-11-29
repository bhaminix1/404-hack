/* ==========================================================================
   THE LOST ARCHIVE — RECOVERY ROOM 404
   Vanilla JavaScript Controller (Homepage CRT Controls + 404 Recovery OS)
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. SHARED CRT PHYSICAL MONITOR CONTROLS (index.html & 404.html)
     ------------------------------------------------------------------------ */
  function initCrtHardwareControls() {
    const housing = document.getElementById("crt-housing") || document.querySelector(".crt-housing");
    const screen = document.getElementById("crt-screen");
    const scanBtn = document.querySelector('[data-crt-action="scanlines"]');
    const degaussBtn = document.querySelector('[data-crt-action="degauss"]');
    const phosphorBtn = document.querySelector('[data-crt-action="phosphor"]');
    const glitchLine = document.getElementById("crt-glitch-line");

    const scanLevels = [0.24, 0.42, 0.06];
    let scanIndex = 0;
    let phosphorHigh = false;

    if (degaussBtn && housing) {
      degaussBtn.addEventListener("click", () => {
        if (prefersReducedMotion) return;
        housing.classList.remove("is-degaussing");
        void housing.offsetWidth;
        housing.classList.add("is-degaussing");
      });
    }

    if (scanBtn) {
      scanBtn.addEventListener("click", () => {
        scanIndex = (scanIndex + 1) % scanLevels.length;
        document.documentElement.style.setProperty("--scanline-alpha", String(scanLevels[scanIndex]));
        scanBtn.classList.toggle("is-active", scanIndex !== 0);
      });
    }

    if (phosphorBtn) {
      phosphorBtn.addEventListener("click", () => {
        phosphorHigh = !phosphorHigh;
        document.documentElement.style.setProperty("--phosphor-boost", phosphorHigh ? "1.14" : "1");
        phosphorBtn.classList.toggle("is-active", phosphorHigh);
      });
    }

    if (glitchLine && !prefersReducedMotion) {
      const scheduleGlitch = () => {
        const delay = 6500 + Math.random() * 7500;
        window.setTimeout(() => {
          glitchLine.style.top = `${10 + Math.floor(Math.random() * 78)}%`;
          glitchLine.classList.remove("is-active");
          void glitchLine.offsetWidth;
          glitchLine.classList.add("is-active");
          window.setTimeout(() => glitchLine.classList.remove("is-active"), 240);
          scheduleGlitch();
        }, delay);
      };
      scheduleGlitch();
    }

    if (screen && window.location.pathname && document.getElementById("missing-route-label")) {
      const rawPath = window.location.pathname || "/unknown";
      const safePath = rawPath.length > 26 ? `${rawPath.slice(0, 23)}...` : rawPath;
      document.getElementById("missing-route-label").textContent = `DIR: ${safePath} [404]`;
    }
  }

  /* ------------------------------------------------------------------------
     2. 404 RECOVERY ENVIRONMENT
     ------------------------------------------------------------------------ */
  function initRecoveryOs() {
    const crtScreen = document.getElementById("crt-screen");
    const bootScreen = document.getElementById("boot-screen");
    const bootLog = document.getElementById("boot-log");
    const skipBootBtn = document.getElementById("skip-boot-btn");
    const desktop = document.getElementById("desktop");

    if (!crtScreen || !bootScreen || !desktop) {
      return;
    }

    // Application State
    const state = {
      bootDone: false,
      lensEnabled: true,
      explorerOpen: false,
      activeFile: "CASE_NOTES.TXT",
      viewedFiles: new Set(),
      mapDiscovered: false,
      datRecovered: false,
      recovering: false,
      skipRecoveryRequested: false,
      warningsActive: [],
      warningTimers: [],
    };

    // DOM References
    const surveyCursor = document.getElementById("survey-cursor");
    const lensCoords = document.getElementById("lens-coords");
    const toggleLensBtn = document.getElementById("toggle-lens-btn");
    const iconRecovery = document.getElementById("icon-recovery");
    const explorerWindow = document.getElementById("explorer-window");
    const explorerPath = document.getElementById("explorer-path");
    const explorerPreview = document.getElementById("explorer-preview");
    const clueTracker = document.getElementById("clue-tracker");
    const fileList = document.getElementById("file-list");
    const mapFileStatus = document.getElementById("map-file-status");
    const datFileStatus = document.getElementById("dat-file-status");
    const taskbarRecoveryTab = document.getElementById("taskbar-recovery-tab");
    const clearWarningsBtn = document.getElementById("clear-warnings-btn");
    const warningCountEl = document.getElementById("warning-count");
    const warningLayer = document.getElementById("warning-layer");
    const utilityWindow = document.getElementById("utility-window");
    const utilityTitle = document.getElementById("utility-title");
    const utilityBody = document.getElementById("utility-body");
    const sysMenuBtn = document.getElementById("sys-menu-btn");
    const sysMenu = document.getElementById("sys-menu");
    const fxCanvas = document.getElementById("fx-canvas");
    const taskbarStatus = document.getElementById("taskbar-status");

    /* ----------------------------------------------------------------------
       A. BOOT SEQUENCE
       ---------------------------------------------------------------------- */
    const requestedPath = window.location.pathname || "/lost-directory";
    const bootLines = [
      "KESTREL-OS v2.41 // EMERGENCY RECOVERY KERNEL",
      "MEMORY TEST ................... 640K OK",
      "MOUNTING DRIVE A: (OUTPOST_04) . READ-ONLY",
      "--------------------------------------------",
      "SYSTEM RECOVERY INITIALIZED",
      "USER: UNKNOWN",
      "LAST SESSION: 03:17 AM",
      "ARCHIVE STATUS: DAMAGED",
      `REQUESTED DIRECTORY: ${requestedPath}`,
      "STATUS: NOT FOUND [HTTP 404]",
      "--------------------------------------------",
      "LOADING DESKTOP ENVIRONMENT...",
    ];

    let bootTimer = null;

    function finishBoot() {
      if (state.bootDone) return;
      state.bootDone = true;
      if (bootTimer) {
        window.clearTimeout(bootTimer);
        bootTimer = null;
      }
      bootScreen.hidden = true;
      desktop.hidden = false;
      startWarningSequence();
      if (iconRecovery) {
        iconRecovery.focus();
      }
    }

    function runBootSequence() {
      if (prefersReducedMotion) {
        bootLog.textContent = bootLines.join("\n");
        bootTimer = window.setTimeout(finishBoot, 900);
        return;
      }

      let lineIdx = 0;
      const appendNext = () => {
        if (state.bootDone) return;
        if (lineIdx < bootLines.length) {
          bootLog.textContent += (lineIdx === 0 ? "" : "\n") + bootLines[lineIdx];
          lineIdx += 1;
          bootTimer = window.setTimeout(appendNext, lineIdx === 4 ? 260 : 155);
        } else {
          bootTimer = window.setTimeout(finishBoot, 450);
        }
      };
      appendNext();
    }

    skipBootBtn.addEventListener("click", finishBoot);

    document.addEventListener("keydown", (event) => {
      if (!state.bootDone && (event.key === "Escape" || event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        finishBoot();
      } else if (event.key === "Escape" && !sysMenu.hidden) {
        toggleSysMenu(false);
        sysMenuBtn.focus();
      }
    });

    /* ----------------------------------------------------------------------
       B. CIRCULAR SPOTLIGHT + INVERTED CROSSHAIR SURVEYING CURSOR
       ---------------------------------------------------------------------- */
    function updateScannerPosition(clientX, clientY) {
      const rect = crtScreen.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, clientY - rect.top));

      crtScreen.style.setProperty("--spot-x", `${x.toFixed(1)}px`);
      crtScreen.style.setProperty("--spot-y", `${y.toFixed(1)}px`);

      if (lensCoords) {
        const lat = (44.82 - (y / rect.height) * 0.24).toFixed(2);
        const lon = (12.68 + (x / rect.width) * 0.28).toFixed(2);
        lensCoords.textContent = `${lat}N ${lon}E`;
      }

      if (state.lensEnabled && surveyCursor) {
        surveyCursor.classList.add("is-visible");
      }
    }

    crtScreen.addEventListener("pointermove", (event) => {
      updateScannerPosition(event.clientX, event.clientY);
    });

    crtScreen.addEventListener("pointerdown", (event) => {
      updateScannerPosition(event.clientX, event.clientY);
    });

    crtScreen.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse" && surveyCursor) {
        surveyCursor.classList.remove("is-visible");
      }
    });

    function setLensEnabled(enabled) {
      state.lensEnabled = enabled;
      if (surveyCursor) {
        surveyCursor.classList.toggle("is-disabled", !enabled);
        if (!enabled) surveyCursor.classList.remove("is-visible");
      }
      if (toggleLensBtn) {
        toggleLensBtn.textContent = enabled ? "LENS: ON" : "LENS: OFF";
        toggleLensBtn.classList.toggle("is-active", enabled);
        toggleLensBtn.setAttribute("aria-pressed", String(enabled));
      }
    }

    if (toggleLensBtn) {
      toggleLensBtn.addEventListener("click", () => setLensEnabled(!state.lensEnabled));
    }

    /* ----------------------------------------------------------------------
       C. STAGGERED SYSTEM WARNING POP-UPS (9 OVERLAPPING OS ALERTS)
       ---------------------------------------------------------------------- */
    const warningSpecs = [
      { title: "SYSTEM ERROR 0x01", msg: "FILE NOT FOUND", code: "PATH: /MISSING_SECTOR", left: 16, top: 8, width: 255 },
      { title: "DISK ALERT", msg: "ARCHIVE DAMAGED", code: "SECTOR 04 UNREADABLE", left: 32, top: 18, width: 268 },
      { title: "KERNEL NOTICE", msg: "USER DIRECTORY MISSING", code: "OWNER: MAREN_L [UNLINKED]", left: 46, top: 10, width: 275 },
      { title: "RECOVERY DAEMON", msg: "RECOVERY FAILED", code: "CRC MISMATCH AT 03:17", left: 22, top: 34, width: 250 },
      { title: "I/O PORT COM2", msg: "UNKNOWN DEVICE DETECTED", code: "ACOUSTIC PROBE // SUB-LEVEL", left: 52, top: 28, width: 278 },
      { title: "FS_CHECK", msg: "DIRECTORY CORRUPTED", code: "FAT CLUSTER OVERFLOW", left: 12, top: 48, width: 260 },
      { title: "SESSION WATCHDOG", msg: "SESSION INTERRUPTED", code: "HALTED: 03:17:02 AM", left: 38, top: 44, width: 265 },
      { title: "BLOCK READ ERR", msg: "SUBJECT_017.DAT DAMAGED", code: "HEX OFFSET 0x0417", left: 56, top: 52, width: 268 },
      { title: "ARCHIVE GUARD", msg: "CHECKSUM MISMATCH", code: "ORIGINAL INDEX AVAILABLE AT /", left: 28, top: 60, width: 282 },
    ];

    function syncWarningUi() {
      const count = state.warningsActive.length;
      if (warningCountEl) warningCountEl.textContent = String(count);
      if (clearWarningsBtn) clearWarningsBtn.hidden = count === 0;
    }

    function dismissWarning(id) {
      const idx = state.warningsActive.findIndex((item) => item.id === id);
      if (idx === -1) return;
      const [entry] = state.warningsActive.splice(idx, 1);
      if (entry && entry.el && entry.el.parentNode) {
        entry.el.parentNode.removeChild(entry.el);
      }
      syncWarningUi();
    }

    function clearAllWarnings() {
      state.warningTimers.forEach((t) => window.clearTimeout(t));
      state.warningTimers = [];
      state.warningsActive.forEach((entry) => {
        if (entry.el && entry.el.parentNode) {
          entry.el.parentNode.removeChild(entry.el);
        }
      });
      state.warningsActive = [];
      syncWarningUi();
    }

    function spawnWarning(spec, index) {
      if (!warningLayer) return;
      const id = `warn-${index}`;
      const dialog = document.createElement("div");
      dialog.className = "warning-dialog";
      dialog.setAttribute("role", "alertdialog");
      dialog.setAttribute("aria-label", spec.msg);

      const isCompact = crtScreen.clientWidth < 620;
      const widthPx = isCompact ? Math.min(276, crtScreen.clientWidth - 24) : spec.width;
      const leftPct = isCompact ? 4 + (index % 3) * 4 : spec.left;
      const topPct = isCompact ? 6 + (index % 5) * 11 : spec.top;

      dialog.style.width = `${widthPx}px`;
      dialog.style.left = `min(${leftPct}%, calc(100% - ${widthPx}px))`;
      dialog.style.top = `min(${topPct}%, calc(100% - 118px))`;
      dialog.style.zIndex = String(32 + index);

      dialog.innerHTML = `
        <div class="warning-titlebar">
          <span>! ${spec.title}</span>
          <button type="button" class="win-ctrl" data-dismiss="${id}" aria-label="Dismiss ${spec.msg}">X</button>
        </div>
        <div class="warning-body">
          <p class="warning-msg">${spec.msg}</p>
          <span class="warning-code">${spec.code}</span>
          <div class="warning-actions">
            <button type="button" class="retro-btn" data-dismiss="${id}">DISMISS</button>
            <a class="retro-btn retro-btn-primary" href="/">GO HOME</a>
          </div>
        </div>
      `;

      dialog.addEventListener("click", (event) => {
        const target = event.target.closest("[data-dismiss]");
        if (target) {
          dismissWarning(id);
        }
      });

      warningLayer.appendChild(dialog);
      state.warningsActive.push({ id, el: dialog });
      syncWarningUi();
    }

    function startWarningSequence() {
      const stepDelay = prefersReducedMotion ? 80 : 380;
      warningSpecs.forEach((spec, idx) => {
        const timer = window.setTimeout(() => {
          spawnWarning(spec, idx);
        }, 280 + idx * stepDelay);
        state.warningTimers.push(timer);
      });
    }

    if (clearWarningsBtn) {
      clearWarningsBtn.addEventListener("click", clearAllWarnings);
    }

    /* ----------------------------------------------------------------------
       D. DESKTOP ICONS & UTILITY DIALOGS
       ---------------------------------------------------------------------- */
    const utilityDocs = {
      sys: {
        title: "SYSTEM.CFG — HARDWARE DIAGNOSTICS",
        body:
          "TERMINAL ID   : KR-04-TERM\n" +
          "OPERATOR      : M. LINDQVIST (MISSING)\n" +
          "SYSTEM CLOCK  : 03:17 AM [HALTED]\n" +
          "DRIVE A:      : 3.5\" RECOVERY FLOPPY [4 FILES]\n" +
          "DRIVE C:      : INDEX CORRUPTED [HTTP 404]\n\n" +
          "NOTE: Open the yellow RECOVERY folder to inspect surviving evidence.",
      },
      memo: {
        title: "DISPATCH.MEM — FIELD HANDOVER",
        body:
          "FROM : REGIONAL FORESTRY DISPATCH\n" +
          "TO   : INVESTIGATOR ON SITE\n\n" +
          "Outpost 04 went silent at 03:17 AM on Oct 14. Her terminal was left powered on.\n" +
          "Recover what remains in C:\\OUTPOST_04\\RECOVERY before wiping the unit.",
      },
      corrupt: {
        title: "SECTOR_00.ERR — RAW HEX DUMP",
        body:
          "0x0040: 4D 41 52 45 4E 20 53 45  41 4C 45 44 20 48 41 54\n" +
          "0x0050: 43 48 20 41 54 20 34 34  2E 37 4E 20 31 32 2E 38\n" +
          "0x0060: 45 20 2F 2F 20 4B 45 59  3A 20 30 34 31 37 00 00\n\n" +
          "[PARTIAL ASCII RECOVERED — SEE LOCATION.MAP IN RECOVERY FOLDER]",
      },
    };

    function openUtility(key) {
      const doc = utilityDocs[key];
      if (!doc) return;
      utilityTitle.textContent = doc.title;
      utilityBody.textContent = doc.body;
      utilityWindow.hidden = false;
    }

    document.getElementById("utility-close").addEventListener("click", () => {
      utilityWindow.hidden = true;
    });

    const desktopIcons = document.querySelectorAll("[data-desktop-icon]");
    desktopIcons.forEach((btn) => {
      const type = btn.getAttribute("data-desktop-icon");

      btn.addEventListener("click", (event) => {
        desktopIcons.forEach((item) => item.classList.remove("is-selected"));
        btn.classList.add("is-selected");

        // Open immediately on keyboard activation (detail === 0), touch tap, or compact mobile viewport
        const isKeyboard = event.detail === 0;
        if (isKeyboard || event.pointerType === "touch" || crtScreen.clientWidth < 680) {
          if (type === "recovery") openExplorer();
          else openUtility(type);
        }
      });

      btn.addEventListener("dblclick", () => {
        if (type === "recovery") openExplorer();
        else openUtility(type);
      });
    });

    /* ----------------------------------------------------------------------
       E. EXPLORER WINDOW & COHERENT EVIDENCE FILES
       ---------------------------------------------------------------------- */
    function updateClueTracker() {
      const clueCount = ["CASE_NOTES.TXT", "LOCATION.MAP", "LAST_CALL.LOG"].filter((f) =>
        state.viewedFiles.has(f)
      ).length;
      const keyState = state.mapDiscovered ? "KEY 0417 FOUND" : "KEY: ?";
      clueTracker.textContent = `CLUES: ${clueCount}/3 | ${keyState}`;
    }

    function openExplorer() {
      explorerWindow.hidden = false;
      taskbarRecoveryTab.hidden = false;
      taskbarRecoveryTab.classList.add("is-active");
      // Keep warning dialogs below active Explorer so they never trap the user
      if (warningLayer) warningLayer.style.zIndex = "15";
      renderFilePreview(state.activeFile);
      explorerPreview.focus();
    }

    function closeExplorer() {
      explorerWindow.hidden = true;
      taskbarRecoveryTab.hidden = true;
      taskbarRecoveryTab.classList.remove("is-active");
      if (warningLayer) warningLayer.style.zIndex = "32";
    }

    function minimizeExplorer() {
      explorerWindow.hidden = true;
      taskbarRecoveryTab.hidden = false;
      taskbarRecoveryTab.classList.remove("is-active");
      if (warningLayer) warningLayer.style.zIndex = "32";
    }

    document.getElementById("explorer-close").addEventListener("click", closeExplorer);
    document.getElementById("explorer-minimize").addEventListener("click", minimizeExplorer);
    taskbarRecoveryTab.addEventListener("click", () => {
      if (explorerWindow.hidden) openExplorer();
      else minimizeExplorer();
    });

    function toggleSysMenu(forceState) {
      const nextHidden = typeof forceState === "boolean" ? !forceState : !sysMenu.hidden;
      sysMenu.hidden = nextHidden;
      sysMenuBtn.setAttribute("aria-expanded", String(!nextHidden));
    }

    sysMenuBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleSysMenu();
    });
    document.addEventListener("click", (event) => {
      if (!sysMenu.hidden && !sysMenu.contains(event.target) && event.target !== sysMenuBtn) {
        toggleSysMenu(false);
      }
    });
    document.getElementById("menu-open-recovery").addEventListener("click", () => {
      toggleSysMenu(false);
      openExplorer();
    });
    document.getElementById("menu-toggle-lens").addEventListener("click", () => {
      toggleSysMenu(false);
      setLensEnabled(!state.lensEnabled);
    });
    document.getElementById("menu-clear-warnings").addEventListener("click", () => {
      toggleSysMenu(false);
      clearAllWarnings();
    });

    function renderFilePreview(filename) {
      state.activeFile = filename;
      explorerPath.textContent = `C:\\OUTPOST_04\\RECOVERY\\${filename}`;

      fileList.querySelectorAll(".file-entry").forEach((entry) => {
        const match = entry.getAttribute("data-file") === filename;
        entry.classList.toggle("is-selected", match);
        entry.setAttribute("aria-selected", String(match));
      });

      if (filename !== "SUBJECT_017.DAT") {
        state.viewedFiles.add(filename);
      }
      updateClueTracker();

      if (filename === "CASE_NOTES.TXT") {
        explorerPreview.innerHTML = `
          <div class="preview-header">
            <h3 class="preview-title">CASE_NOTES.TXT</h3>
            <span class="preview-meta">MODIFIED: 1989-10-14 02:44 AM // 1.4 KB</span>
          </div>
          <pre class="doc-terminal"><span class="doc-highlight">FIELD INVESTIGATOR SUMMARY — CASE #KR-04-ML</span>
SUBJECT     : Maren Lindqvist (Age 26, Acoustic Researcher)
LOCATION    : Kestrel Ridge Forestry Outpost (Station 04)
LAST SEEN   : Oct 14, 02:40 AM — terminal left running at 03:17 AM.

NOTES ON TERMINAL DESK:
- Maren had been logging a repeating 14 Hz sub-surface pulse
  beneath the eastern cedar line behind Outpost 04.
- Official forestry blueprints show empty forest past Corridor B,
  yet her handwritten margin note reads:
  <span class="doc-cyan">"UNMARKED HATCH BEHIND CEDAR LINE — CHECK LOCATION.MAP"</span>
- Her final audio/text recording was saved to <span class="doc-red">SUBJECT_017.DAT</span>
  using a 4-digit survey sector key taken from the hidden map marker.</pre>
          <p class="doc-block">
            Inspect <span class="doc-cyan">LOCATION.MAP</span> and <span class="doc-green">LAST_CALL.LOG</span>
            to locate the unmarked hatch coordinates before recovering <span class="doc-red">SUBJECT_017.DAT</span>.
          </p>
        `;
        return;
      }

      if (filename === "LAST_CALL.LOG") {
        explorerPreview.innerHTML = `
          <div class="preview-header">
            <h3 class="preview-title">LAST_CALL.LOG</h3>
            <span class="preview-meta">VHF CHANNEL 04 // SIGNAL LOST 03:17:02 AM</span>
          </div>
          <pre class="doc-terminal"><span class="doc-green">[03:14:08]</span> OUTPOST_04 -> DISPATCH_01:
"Dispatch, this is Lindqvist. Are you copying?"

<span class="doc-green">[03:14:29]</span> DISPATCH_01 -> OUTPOST_04:
"Copy, Maren. Readings from your ridge array are spiking. Stay inside."

<span class="doc-green">[03:15:11]</span> OUTPOST_04 -> DISPATCH_01:
"It's not weather. I followed the cable out past Corridor B along
the cedar line. Found a steel survey hatch at <span class="doc-highlight">44.7N, 12.8E</span>."

<span class="doc-green">[03:16:18]</span> OUTPOST_04 -> DISPATCH_01:
"It's not on the forestry blueprint. Someone welded a cipher plate
over the shaft: <span class="doc-cyan">BOREHOLE 17</span>. The 14 Hz pulse is coming from below—"

<span class="doc-red">[03:17:00]</span> --- CARRIER DROP / TAPE WARBLE ---
<span class="doc-red">[03:17:02]</span> CONNECTION TERMINATED. TERMINAL CLOCK FROZEN.</pre>
        `;
        return;
      }

      if (filename === "LOCATION.MAP") {
        explorerPreview.innerHTML = `
          <div class="preview-header">
            <h3 class="preview-title">LOCATION.MAP</h3>
            <span class="preview-meta">TOPOGRAPHIC + OUTPOST 04 BLUEPRINT</span>
          </div>
          <p class="doc-block">
            Scan <span class="doc-highlight">Sector E-4 (lower-right cedar ridge)</span> with your cursor
            or tap near the damaged hatch grid to reveal the concealed survey marker.
          </p>
          <div class="map-viewer">
            <div class="map-viewer-canvas" id="map-viewer-canvas">
              <svg class="map-viewer-svg" viewBox="0 0 640 360" aria-label="Interactive survey map of Kestrel Ridge Outpost 04">
                <rect width="640" height="360" fill="#131517"/>
                <g stroke="#E0A64B" stroke-opacity="0.22" stroke-width="0.8">
                  <line x1="0" y1="90" x2="640" y2="90"/>
                  <line x1="0" y1="180" x2="640" y2="180"/>
                  <line x1="0" y1="270" x2="640" y2="270"/>
                  <line x1="160" y1="0" x2="160" y2="360"/>
                  <line x1="320" y1="0" x2="320" y2="360"/>
                  <line x1="480" y1="0" x2="480" y2="360"/>
                </g>
                <g fill="none" stroke="#E0A64B" stroke-width="1.2" stroke-opacity="0.65">
                  <path d="M 10 85 C 120 65, 220 115, 360 88 C 480 62, 560 95, 630 80"/>
                  <path d="M 10 155 C 140 135, 260 185, 390 150 C 510 120, 570 145, 630 135"/>
                  <path d="M 10 245 C 150 220, 290 275, 430 240 C 530 215, 585 235, 630 230"/>
                </g>
                <path d="M 40 315 L 180 230 L 295 160 L 420 205 L 474 227" fill="none" stroke="#79A77A" stroke-width="1.6" stroke-dasharray="6 4"/>
                <!-- Outpost 04 Blueprint -->
                <g transform="translate(220, 75)" fill="none" stroke="#55B9C5" stroke-width="1.6">
                  <rect x="0" y="0" width="145" height="90"/>
                  <line x1="72" y1="0" x2="72" y2="90"/>
                  <line x1="0" y1="48" x2="145" y2="48"/>
                </g>
                <rect x="422" y="188" width="110" height="78" fill="rgba(166,76,69,0.16)" stroke="#A64C45" stroke-dasharray="4 3"/>
                <g fill="#E8DCC5" font-family="monospace" font-size="10">
                  <text x="16" y="24" fill="#E0A64B">QUADRANT 04-N // SURVEY OVERLAY</text>
                  <text x="228" y="96" fill="#55B9C5">ARCHIVE</text>
                  <text x="298" y="96" fill="#55B9C5">RADIO</text>
                  <text x="228" y="146" fill="#55B9C5">CORRIDOR B</text>
                  <text x="72" y="290" fill="#79A77A">CEDAR LINE TRAIL</text>
                  <text x="430" y="206" fill="#A64C45">SECTOR E-4 [OBSCURED]</text>
                </g>
              </svg>
              <button
                type="button"
                class="hidden-marker-btn ${state.mapDiscovered ? "is-revealed" : ""}"
                id="hidden-marker-btn"
                aria-label="Inspect concealed survey marker at Grid 44.7N 12.8E"
              >
                <span class="marker-ping" aria-hidden="true"></span>
                <span class="marker-tooltip" id="marker-tooltip" ${state.mapDiscovered ? "" : "hidden"}>
                  BOREHOLE 17 // CLICK
                </span>
              </button>
            </div>
          </div>
          <div class="map-discovery-box" id="map-discovery-box" ${state.mapDiscovered ? "" : "hidden"}>
            <strong class="doc-cyan">HIDDEN MARKER UNLOCKED — BOREHOLE 17 (44.7N, 12.8E)</strong><br>
            Sub-level hatch concealed 18m beneath Sector E-4.<br>
            Cipher Plate Key: <span class="doc-highlight">0417</span> — Annotation: <em>"DO NOT LOG ON MAIN ARCHIVE."</em>
          </div>
        `;

        const mapCanvas = document.getElementById("map-viewer-canvas");
        const markerBtn = document.getElementById("hidden-marker-btn");
        const markerTooltip = document.getElementById("marker-tooltip");
        const discoveryBox = document.getElementById("map-discovery-box");

        const revealNearbyMarker = (event) => {
          const rect = mapCanvas.getBoundingClientRect();
          const relX = (event.clientX - rect.left) / rect.width;
          const relY = (event.clientY - rect.top) / rect.height;
          const nearMarker = Math.hypot(relX - 0.74, relY - 0.63) < 0.18;
          if (nearMarker || state.mapDiscovered) {
            markerBtn.classList.add("is-revealed");
            markerTooltip.hidden = false;
          }
        };

        mapCanvas.addEventListener("pointermove", revealNearbyMarker);
        mapCanvas.addEventListener("pointerdown", revealNearbyMarker);

        markerBtn.addEventListener("click", () => {
          state.mapDiscovered = true;
          markerBtn.classList.add("is-revealed");
          markerTooltip.hidden = false;
          discoveryBox.hidden = false;
          mapFileStatus.textContent = "KEY 0417";
          mapFileStatus.className = "file-status status-ok";
          updateClueTracker();
        });
        return;
      }

      if (filename === "SUBJECT_017.DAT") {
        if (state.datRecovered) {
          renderRecoveredFragment();
          return;
        }

        const keyNote = state.mapDiscovered
          ? `<span class="doc-cyan">SURVEY KEY 0417 DETECTED FROM LOCATION.MAP — READY TO DECRYPT.</span>`
          : `<span class="doc-highlight">TIP:</span> Inspect <code>LOCATION.MAP</code> first for the Borehole 17 key, or run emergency recovery now.`;

        explorerPreview.innerHTML = `
          <div class="preview-header">
            <h3 class="preview-title">SUBJECT_017.DAT</h3>
            <span class="preview-meta">STATUS: CORRUPTED // HEADER DAMAGED</span>
          </div>
          <div class="corrupt-box">
            <pre class="sigil-art" aria-hidden="true">  /\\     [0x0417 :: CORRUPTED SECTOR]     /\\
 &lt;--&gt;---/\\/\\--- BOREHOLE_17 ---/\\/\\---&lt;--&gt;
  \\/     SIGIL CHECKSUM: F9-A2-0417       \\/</pre>
            <p class="doc-block">${keyNote}</p>
            <pre class="doc-terminal">0000: 4B 45 53 54 ?? ?? ?? 42 4F 52 45 48 4F 4C 45 31 37
0010: ?? 14 ?? 48 5A ?? 50 55 4C 53 45 ?? 30 33 3A 31 37
0020: [SECTOR INTEGRITY 19% — DATA FRAGMENTATION DETECTED]</pre>
            <div class="recovery-progress-wrap" id="recovery-progress-wrap" hidden>
              <div id="recovery-stage-label">INITIALIZING RECOVERY...</div>
              <div class="recovery-progress-bar">
                <div class="recovery-progress-fill" id="recovery-progress-fill"></div>
              </div>
            </div>
            <div class="recovery-actions">
              <button type="button" class="retro-btn retro-btn-primary" id="start-recovery-btn">
                [ ATTEMPT FILE RECOVERY ]
              </button>
              <button type="button" class="retro-btn" id="skip-recovery-btn" hidden>
                [ SKIP ANIMATION ]
              </button>
            </div>
          </div>
        `;

        document.getElementById("start-recovery-btn").addEventListener("click", runSubjectRecovery);
        document.getElementById("skip-recovery-btn").addEventListener("click", () => {
          state.skipRecoveryRequested = true;
        });
      }
    }

    function renderRecoveredFragment() {
      state.datRecovered = true;
      datFileStatus.textContent = "RECOVERED";
      datFileStatus.className = "file-status status-ok";
      if (taskbarStatus) {
        taskbarStatus.innerHTML =
          '<span class="status-dot status-ok" aria-hidden="true"></span> FRAGMENT RECOVERED';
      }

      const bonusTelemetry = state.mapDiscovered
        ? `\n<span class="doc-cyan">[KEY 0417 VERIFIED] SUB-LEVEL DEPTH: 18M // VAULT DOOR SEALED FROM INSIDE.</span>`
        : "";

      explorerPreview.innerHTML = `
        <div class="preview-header">
          <h3 class="preview-title">SUBJECT_017.DAT [RECOVERED]</h3>
          <span class="badge badge-green">FRAGMENT ISOLATED</span>
        </div>
        <pre class="sigil-art" aria-hidden="true">   [  /\\  ]   RECOVERED STREAM :: 03:17:19 AM   [  /\\  ]
   ===&lt;*&gt;===  BOREHOLE 17 // KESTREL RIDGE      ===&lt;*&gt;===</pre>
        <pre class="doc-terminal"><span class="doc-highlight">RECOVERED AUDIO-TEXT FRAGMENT — M. LINDQVIST [03:17:19 AM]</span>
"If anyone pulls this off the drive: Borehole 17 isn't a forestry well.
There's a pre-station concrete vault 18 meters under the cedar ridge.
The 14 Hz pulse is a magnetic tape loop—stamped 1961—playing my own
station call-sign back before Outpost 04 ever existed.

I locked the upper hatch behind me until dawn so nothing surfaces.
Do not trace this directory further. Return to the main archive."${bonusTelemetry}</pre>

        <div class="final-ending-box">
          <p class="final-ending-status">
            ARCHIVE INCOMPLETE.<br>
            ORIGINAL DIRECTORY AVAILABLE.
          </p>
          <a class="retro-btn retro-btn-primary" href="/404-hack/">
            [ RETURN TO HOME DIRECTORY ]
          </a>
        </div>
      `;
    }

    /* ----------------------------------------------------------------------
       F. SIGNATURE RECOVERY ANIMATION (GLITCH + PARTICLES + HYPERSPACE TUNNEL)
       ---------------------------------------------------------------------- */
    function sleepOrSkip(ms) {
      return new Promise((resolve) => {
        const start = performance.now();
        const tick = () => {
          if (state.skipRecoveryRequested || performance.now() - start >= ms) {
            resolve();
          } else {
            window.requestAnimationFrame(tick);
          }
        };
        window.requestAnimationFrame(tick);
      });
    }

    function playParticleAndTunnelCanvas() {
      return new Promise((resolve) => {
        if (prefersReducedMotion || state.skipRecoveryRequested || !fxCanvas) {
          resolve();
          return;
        }

        const rect = crtScreen.getBoundingClientRect();
        fxCanvas.width = Math.max(320, Math.floor(rect.width));
        fxCanvas.height = Math.max(240, Math.floor(rect.height));
        fxCanvas.hidden = false;

        const ctx = fxCanvas.getContext("2d");
        const w = fxCanvas.width;
        const h = fxCanvas.height;

        // Phase 1: Particle Disintegration from center preview area (900ms)
        const particles = [];
        const colors = ["#E0A64B", "#A64C45", "#55B9C5", "#E8DCC5", "#79A77A"];
        for (let i = 0; i < 140; i += 1) {
          const px = w * 0.34 + Math.random() * (w * 0.48);
          const py = h * 0.25 + Math.random() * (h * 0.45);
          particles.push({
            x: px,
            y: py,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.6) * 5,
            size: 2 + Math.floor(Math.random() * 4),
            color: colors[i % colors.length],
          });
        }

        const startTime = performance.now();
        const phase1Duration = 850;
        const totalDuration = 2250;

        function frame(now) {
          if (state.skipRecoveryRequested) {
            fxCanvas.hidden = true;
            resolve();
            return;
          }

          const elapsed = now - startTime;
          if (elapsed >= totalDuration) {
            fxCanvas.hidden = true;
            resolve();
            return;
          }

          ctx.fillStyle = "rgba(23, 25, 27, 0.34)";
          ctx.fillRect(0, 0, w, h);

          if (elapsed < phase1Duration) {
            for (let i = 0; i < particles.length; i += 1) {
              const p = particles[i];
              p.x += p.vx;
              p.y += p.vy;
              ctx.fillStyle = p.color;
              ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
            }
          } else {
            // Phase 2: Short digital wireframe hyperspace tunnel
            const t = (elapsed - phase1Duration) / (totalDuration - phase1Duration);
            const cx = w / 2;
            const cy = h / 2;
            ctx.fillStyle = "rgba(16, 17, 19, 0.45)";
            ctx.fillRect(0, 0, w, h);

            for (let ring = 0; ring < 10; ring += 1) {
              const progress = (ring / 10 + t * 2.2) % 1;
              const scale = Math.pow(progress, 2.1);
              const rw = Math.max(12, w * scale * 1.15);
              const rh = Math.max(10, h * scale * 1.15);
              ctx.strokeStyle = ring % 3 === 0 ? "#55B9C5" : "#E0A64B";
              ctx.lineWidth = 1.5;
              ctx.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh);
            }

            // Tunnel radial corner lines
            ctx.strokeStyle = "rgba(121, 167, 122, 0.45)";
            ctx.beginPath();
            ctx.moveTo(0, 0); ctx.lineTo(cx, cy);
            ctx.moveTo(w, 0); ctx.lineTo(cx, cy);
            ctx.moveTo(0, h); ctx.lineTo(cx, cy);
            ctx.moveTo(w, h); ctx.lineTo(cx, cy);
            ctx.stroke();

            ctx.fillStyle = "#E8DCC5";
            ctx.font = "bold 12px monospace";
            ctx.textAlign = "center";
            ctx.fillText("TRAVERSING CORRUPTED SECTOR 0x0417...", cx, cy + 4);
          }

          window.requestAnimationFrame(frame);
        }

        window.requestAnimationFrame(frame);
      });
    }

    async function runSubjectRecovery() {
      if (state.recovering) return;
      state.recovering = true;
      state.skipRecoveryRequested = false;

      const startBtn = document.getElementById("start-recovery-btn");
      const skipBtn = document.getElementById("skip-recovery-btn");
      const progressWrap = document.getElementById("recovery-progress-wrap");
      const progressFill = document.getElementById("recovery-progress-fill");
      const stageLabel = document.getElementById("recovery-stage-label");

      if (startBtn) startBtn.disabled = true;
      if (skipBtn) skipBtn.hidden = false;
      if (progressWrap) progressWrap.hidden = false;

      if (prefersReducedMotion) {
        if (progressFill) progressFill.style.width = "100%";
        if (stageLabel) stageLabel.textContent = "RECOVERY COMPLETE.";
        await sleepOrSkip(300);
        state.recovering = false;
        renderRecoveredFragment();
        return;
      }

      const stages = [
        { pct: "28%", text: "ISOLATING SECTOR 0x0417..." },
        { pct: "64%", text: "RECONSTRUCTING DAMAGED HEX STREAM..." },
        { pct: "100%", text: "DISINTEGRATING CORRUPTED SHELL..." },
      ];

      const glitchLine = document.getElementById("crt-glitch-line");
      if (glitchLine) {
        glitchLine.style.top = "44%";
        glitchLine.classList.add("is-active");
      }

      for (const stage of stages) {
        if (state.skipRecoveryRequested) break;
        if (progressFill) progressFill.style.width = stage.pct;
        if (stageLabel) stageLabel.textContent = stage.text;
        await sleepOrSkip(420);
      }

      if (glitchLine) glitchLine.classList.remove("is-active");

      await playParticleAndTunnelCanvas();
      state.recovering = false;
      renderRecoveredFragment();
    }

    fileList.addEventListener("click", (event) => {
      const btn = event.target.closest(".file-entry");
      if (!btn || state.recovering) return;
      const filename = btn.getAttribute("data-file");
      if (filename) renderFilePreview(filename);
    });

    // Boot
    runBootSequence();
  }

  initCrtHardwareControls();
  initRecoveryOs();
})();
