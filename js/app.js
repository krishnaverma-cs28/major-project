/**
 * AgriTrace 360 - L2 Application Logic: Controller (app.js)
 *
 * Layered Architecture Mapping (Fig. 1):
 * - Responsibilities:
 *     1. Validate          : Validates W2 batch data & stage transition payloads before W3
 *     2. Stage transitions : Advances batches sequentially across supply chain stages via W3
 *     3. Cold-chain alerts : Detects thermal threshold breaches across telemetry & stage logs
 *     4. Trace routing     : Routes R2 decoded batch IDs via R4 integrity check to R3 views
 * - Interfaces:
 *     W2 (from Mint wizard) -> W3 (to ledger.js)
 *     R2 (from qr-scanner.js) -> R4 (with ledger.js) -> R3 (to Trace view & Explorer)
 */

document.addEventListener("DOMContentLoaded", async () => {
  const DEFAULT_TEMP_MIN = 2.0;
  const DEFAULT_TEMP_MAX = 8.0;

  const STAGE_BLUEPRINTS = [
    { stageIndex: 1, title: "Farm Cultivation & Harvest", icon: "sprout", defaultBadge: "Harvest Verified" },
    { stageIndex: 2, title: "Packhouse QA & Ozonated Washing", icon: "check-circle", defaultBadge: "QA Pass 100%" },
    { stageIndex: 3, title: "Smart Cold Storage & IoT Hub", icon: "thermometer", defaultBadge: "Temp Maintained" },
    { stageIndex: 4, title: "Refrigerated Freight & Transit", icon: "truck", defaultBadge: "Reefer Verified" },
    { stageIndex: 5, title: "Retail Freshness Shelf (Store)", icon: "store", defaultBadge: "Available on Shelf" }
  ];

  // Application State
  const state = {
    currentBatchId: "AGRI-2026-MNG-9842",
    soundEnabled: true,
    activeView: "view-trace",
    scanner: null,
    currentDirectoryCategory: "ALL"
  };

  // Bootstrap L4 Ledger Store with initial seed batches if empty
  if (window.seedInitialLedgerIfEmpty) {
    await window.seedInitialLedgerIfEmpty();
  }

  // Initialize L1 QR Scanner -> emits R2 Decoded batch ID into Controller trace routing
  state.scanner = new AgriQRScanner({
    videoElement: document.getElementById("scanner-video"),
    onScanSuccess: (decodedBatchId) => {
      closeScannerModal();
      routeTrace(decodedBatchId, { source: "qr-scanner" });
    }
  });

  // DOM Elements
  const tabButtons = document.querySelectorAll(".nav-tab-btn");
  const viewSections = document.querySelectorAll(".view-section");
  const sampleBatchesContainer = document.getElementById("sample-batches-container");
  const advanceBatchList = document.getElementById("advance-batch-list");
  const chainStagesContainer = document.getElementById("chain-stages-container");
  const telemetryChartContainer = document.getElementById("telemetry-chart-container");
  const routeMapContainer = document.getElementById("route-map-container");

  // Search & Scan Inputs
  const searchInput = document.getElementById("input-batch-search");
  const btnSubmitSearch = document.getElementById("btn-submit-search");
  const btnOpenCameraScanner = document.getElementById("btn-open-camera-scanner");
  const btnUploadQrImage = document.getElementById("btn-upload-qr-image");
  const qrFileInput = document.getElementById("qr-file-input");
  const btnSoundToggle = document.getElementById("btn-sound-toggle");
  const btnThemeToggle = document.getElementById("btn-theme-toggle");

  /* ==========================================================================
     Theme Management (Light / Dark Mode)
     ========================================================================== */
  const THEME_STORAGE_KEY = "agritrace_theme_v1";

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    const moonIcon = document.getElementById("theme-icon-moon");
    const sunIcon = document.getElementById("theme-icon-sun");
    if (moonIcon) moonIcon.style.display = isDark ? "none" : "block";
    if (sunIcon) sunIcon.style.display = isDark ? "block" : "none";
  }

  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "light";
    applyTheme(savedTheme);
  } catch (e) {
    applyTheme("light");
  }

  if (btnThemeToggle) {
    btnThemeToggle.addEventListener("click", () => {
      const currentDark = document.documentElement.getAttribute("data-theme") === "dark";
      const nextTheme = currentDark ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch (e) {}
      showToast(nextTheme === "dark" ? "Dark mode enabled" : "Light mode enabled");
    });
  }

  // Modals
  const modalCameraScanner = document.getElementById("modal-camera-scanner");
  const btnCloseScannerModal = document.getElementById("btn-close-scanner-modal");
  const btnModalStopCamera = document.getElementById("btn-modal-stop-camera");

  const modalPrintableLabel = document.getElementById("modal-printable-label");
  const btnCloseLabelModal = document.getElementById("btn-close-label-modal");
  const btnPrintLabelModal = document.getElementById("btn-print-label-modal");
  const btnTriggerPrint = document.getElementById("btn-trigger-print");
  const btnDownloadQrPng = document.getElementById("btn-download-qr-png");

  const modalFarmerTip = document.getElementById("modal-farmer-tip");
  const btnCloseTipModal = document.getElementById("btn-close-tip-modal");
  const btnOpenTipModal = document.getElementById("btn-open-tip-modal");
  const btnCardTip = document.getElementById("btn-card-tip");
  const btnSubmitFarmerTip = document.getElementById("btn-submit-farmer-tip");

  const btnVerifyBlockchain = document.getElementById("btn-verify-blockchain");
  const btnLedgerReverify = document.getElementById("btn-ledger-reverify");
  const btnCopyBatchId = document.getElementById("btn-copy-batch-id");

  // Mint Wizard Form
  const createBatchForm = document.getElementById("create-batch-form");
  const directorySearchInput = document.getElementById("directory-search-input");

  /* ==========================================================================
     1. CONTROLLER: VALIDATE (W2 Validated batch data)
     ========================================================================== */
  function sanitizeText(val) {
    return String(val || "").replace(/[<>]/g, "").trim();
  }

  function validateMintInput(raw) {
    const errors = [];
    const farm = sanitizeText(raw.farm);
    const farmLoc = sanitizeText(raw.farmLoc);
    const harvestDate = sanitizeText(raw.harvestDate) || new Date(Date.now() - 3 * 86400000).toISOString().split("T")[0];

    if (farm.length < 2) {
      errors.push("Farm Name is required (minimum 2 characters).");
    }
    if (farmLoc.length < 2) {
      errors.push("Farm Location is required (minimum 2 characters).");
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(harvestDate) || Number.isNaN(Date.parse(harvestDate))) {
      errors.push("Harvest Date must be a valid YYYY-MM-DD date.");
    }

    const tempMin = raw.tempMin !== "" && raw.tempMin !== undefined ? Number(raw.tempMin) : DEFAULT_TEMP_MIN;
    const tempMax = raw.tempMax !== "" && raw.tempMax !== undefined ? Number(raw.tempMax) : DEFAULT_TEMP_MAX;
    const coldTemp = raw.coldTemp !== "" && raw.coldTemp !== undefined ? Number(raw.coldTemp) : 4.2;

    if (!Number.isFinite(tempMin) || !Number.isFinite(tempMax) || tempMin >= tempMax || tempMin < -25 || tempMax > 45) {
      errors.push("Cold-chain safe range must have Min Temp < Max Temp within -25°C to 45°C.");
    }
    if (!Number.isFinite(coldTemp) || coldTemp < -30 || coldTemp > 55) {
      errors.push("Recorded Cold-Chain Temperature must be a valid number between -30°C and 55°C.");
    }

    const mintMode = raw.mintMode === "stage1" ? "stage1" : "complete";

    return {
      valid: errors.length === 0,
      errors,
      data: {
        farm,
        farmLoc,
        farmer: sanitizeText(raw.farmer) || "Local Indian Farmer",
        harvestDate,
        name: sanitizeText(raw.name) || `${farm} Fresh Harvest`,
        variety: sanitizeText(raw.variety) || "Desi Farm Select",
        category: sanitizeText(raw.category) || "Fruits",
        image: sanitizeText(raw.image) || "assets/images/mango.jpg",
        storeName: sanitizeText(raw.storeName) || "Blinkit Fresh Hub / Reliance Fresh",
        storeLoc: sanitizeText(raw.storeLoc) || "Bandra West, Mumbai 400050",
        tempMin,
        tempMax,
        coldTemp,
        mintMode
      }
    };
  }

  function validateStageTransitionInput(batch, rawTransition) {
    const errors = [];
    if (!batch) {
      errors.push("Target batch not found.");
      return { valid: false, errors };
    }
    const nextStageIndex = (batch.stages?.length || 0) + 1;
    if (nextStageIndex > 5) {
      errors.push("Batch has already completed all 5 supply chain stages.");
    }

    const facility = sanitizeText(rawTransition.facility);
    const location = sanitizeText(rawTransition.location);
    const notes = sanitizeText(rawTransition.notes);
    const tempRaw = rawTransition.temperatureC;
    const temperatureC = tempRaw !== "" && tempRaw !== undefined && tempRaw !== null ? Number(tempRaw) : null;

    if (facility.length < 2) {
      errors.push("Facility name is required for stage transition.");
    }
    if (location.length < 2) {
      errors.push("Facility location is required for stage transition.");
    }
    if (temperatureC !== null && (!Number.isFinite(temperatureC) || temperatureC < -30 || temperatureC > 55)) {
      errors.push("Stage temperature must be a valid number between -30°C and 55°C.");
    }

    return {
      valid: errors.length === 0,
      errors,
      data: {
        nextStageIndex,
        facility,
        location,
        temperatureC,
        notes
      }
    };
  }

  /* ==========================================================================
     2. CONTROLLER: COLD-CHAIN ALERTS
     ========================================================================== */
  function evaluateColdChain(batch) {
    const threshold = batch?.temperatureThreshold || { min: DEFAULT_TEMP_MIN, max: DEFAULT_TEMP_MAX, unit: "°C" };
    const unit = threshold.unit || "°C";
    const alerts = [];
    const readings = [];

    if (Array.isArray(batch?.telemetryHistory)) {
      batch.telemetryHistory.forEach((pt) => {
        if (typeof pt.temp === "number" && Number.isFinite(pt.temp)) {
          readings.push(pt.temp);
          if (pt.temp > threshold.max) {
            alerts.push({
              point: pt.time,
              temp: pt.temp,
              type: "HIGH",
              delta: +(pt.temp - threshold.max).toFixed(1),
              message: `${pt.time}: ${pt.temp}${unit} exceeded max ${threshold.max}${unit} (+${(pt.temp - threshold.max).toFixed(1)}${unit})`
            });
          } else if (pt.temp < threshold.min) {
            alerts.push({
              point: pt.time,
              temp: pt.temp,
              type: "LOW",
              delta: +(threshold.min - pt.temp).toFixed(1),
              message: `${pt.time}: ${pt.temp}${unit} dropped below min ${threshold.min}${unit} (-${(threshold.min - pt.temp).toFixed(1)}${unit})`
            });
          }
        }
      });
    }

    if (Array.isArray(batch?.stages)) {
      batch.stages.forEach((s) => {
        if (typeof s.temperatureC === "number" && Number.isFinite(s.temperatureC)) {
          const alreadyLogged = alerts.some((a) => Math.abs(a.temp - s.temperatureC) < 0.01);
          readings.push(s.temperatureC);
          if (!alreadyLogged) {
            if (s.temperatureC > threshold.max) {
              alerts.push({
                point: `Stage ${s.stageIndex} (${s.title})`,
                temp: s.temperatureC,
                type: "HIGH",
                delta: +(s.temperatureC - threshold.max).toFixed(1),
                message: `Stage ${s.stageIndex}: ${s.temperatureC}${unit} exceeded max ${threshold.max}${unit}`
              });
            } else if (s.temperatureC < threshold.min) {
              alerts.push({
                point: `Stage ${s.stageIndex} (${s.title})`,
                temp: s.temperatureC,
                type: "LOW",
                delta: +(threshold.min - s.temperatureC).toFixed(1),
                message: `Stage ${s.stageIndex}: ${s.temperatureC}${unit} below min ${threshold.min}${unit}`
              });
            }
          }
        }
      });
    }

    return {
      hasAlert: alerts.length > 0,
      severity: alerts.length > 0 ? "breach" : "ok",
      alerts,
      safeRange: `${threshold.min}${unit} – ${threshold.max}${unit}`,
      minObserved: readings.length ? Math.min(...readings) : null,
      maxObserved: readings.length ? Math.max(...readings) : null
    };
  }

  /* ==========================================================================
     3. CONTROLLER: STAGE TRANSITIONS (W3 Append Request to L3 -> L4)
     ========================================================================== */
  function buildStageRecord(stageIndex, v, dates) {
    const bp = STAGE_BLUEPRINTS[stageIndex - 1];
    if (stageIndex === 1) {
      return {
        id: "stage-1",
        stageIndex: 1,
        title: bp.title,
        facility: v.farm,
        location: v.farmLoc,
        date: v.harvestDate,
        time: "06:30 IST",
        operator: v.farmer,
        status: "completed",
        badge: bp.defaultBadge,
        icon: bp.icon,
        temperatureC: +(Math.min(v.tempMax, Math.max(v.tempMin, v.coldTemp + 1.2))).toFixed(1),
        humidityPct: 88,
        metrics: [
          { label: "Origin Soil", value: "6.5 Loam Soil", sub: "Tested Indian Loam" },
          { label: "Quality Grade", value: "Grade A+ Certified", sub: "Origin Confirmed" }
        ],
        notes: `Harvested at ${v.farm}, ${v.farmLoc}.`,
        certificates: ["NPOP India Organic", "IndiaGAP"]
      };
    }
    if (stageIndex === 2) {
      return {
        id: "stage-2",
        stageIndex: 2,
        title: bp.title,
        facility: `${v.farm} Packhouse & Grading`,
        location: v.farmLoc,
        date: dates.packhouseD,
        time: "11:15 IST",
        operator: "FSSAI QA Inspector",
        status: "completed",
        badge: bp.defaultBadge,
        icon: bp.icon,
        temperatureC: +(Math.min(v.tempMax, Math.max(v.tempMin, v.coldTemp + 0.5))).toFixed(1),
        humidityPct: 89,
        metrics: [
          { label: "Sanitization", value: "Clean Water Wash", sub: "Residue Free" },
          { label: "Pesticide Check", value: "0.00 ppm Pass", sub: "FSSAI Clean" }
        ],
        notes: "Washed, sorted, and sealed in food-grade crates with QR batch label.",
        certificates: ["FSSAI Certified", "APEDA Packhouse"]
      };
    }
    if (stageIndex === 3) {
      const breached = v.coldTemp > v.tempMax || v.coldTemp < v.tempMin;
      return {
        id: "stage-3",
        stageIndex: 3,
        title: bp.title,
        facility: "APMC Regional Cold Hub #04",
        location: `${v.farmLoc} Cold Terminal`,
        date: dates.coldHubD,
        time: "18:45 IST",
        operator: "Cold Hub IoT Node",
        status: "completed",
        badge: breached ? "Thermal Alert Logged" : bp.defaultBadge,
        icon: bp.icon,
        temperatureC: v.coldTemp,
        humidityPct: 90,
        metrics: [
          { label: "Chamber Temp", value: `${v.coldTemp}°C`, sub: breached ? `Outside ${v.tempMin}–${v.tempMax}°C` : "Controlled climate" },
          { label: "Relative Humidity", value: "90% RH", sub: "Moisture lock" }
        ],
        notes: breached
          ? `Cold-chain excursion (${v.coldTemp}°C vs ${v.tempMin}–${v.tempMax}°C) flagged by IoT gateway at APMC Regional Cold Hub #04.`
          : "Stored in temperature-controlled chamber. Zero thermal breaches detected.",
        certificates: ["NCCD Cold-Chain Compliant"]
      };
    }
    if (stageIndex === 4) {
      return {
        id: "stage-4",
        stageIndex: 4,
        title: bp.title,
        facility: "Bharat Cold-Fleet Express",
        location: `Highway Corridor: ${v.farmLoc} to City`,
        date: dates.transitD,
        time: "07:20 IST",
        operator: "Reefer Fleet Lead",
        status: "completed",
        badge: bp.defaultBadge,
        icon: bp.icon,
        temperatureC: v.coldTemp,
        humidityPct: 89,
        metrics: [
          { label: "Transit Temp", value: `${v.coldTemp}°C`, sub: "Reefer active" },
          { label: "Tamper Seal", value: "SEAL-INTACT", sub: "Cryptographic lock" }
        ],
        notes: "Refrigerated express delivery via Bharat Cold-Fleet with tamper seal verified intact.",
        certificates: ["GPS Reefer Verified"]
      };
    }
    return {
      id: "stage-5",
      stageIndex: 5,
      title: bp.title,
      facility: v.storeName,
      location: v.storeLoc,
      date: dates.storeD,
      time: "09:30 IST",
      operator: "Store Produce Manager",
      status: "completed",
      badge: bp.defaultBadge,
      icon: bp.icon,
      temperatureC: +(Math.min(v.tempMax, Math.max(v.tempMin, v.coldTemp + 0.3))).toFixed(1),
      humidityPct: 88,
      metrics: [
        { label: "Display Bay", value: "Fresh Chill Rack", sub: "Store / Dark Store" },
        { label: "Consumer QR", value: "Active on Pack", sub: "Scan to verify" }
      ],
      notes: `Available at ${v.storeName} (${v.storeLoc}) for quick delivery and in-store purchase.`,
      certificates: ["FSSAI Retail Approved"]
    };
  }

  async function advanceBatchStage(batchId, rawTransition) {
    const batch = LedgerEngine.getBatchById(batchId);
    const validation = validateStageTransitionInput(batch, rawTransition);
    if (!validation.valid) {
      showToast(validation.errors[0], "alert");
      return null;
    }

    const { nextStageIndex, facility, location, temperatureC, notes } = validation.data;
    const bp = STAGE_BLUEPRINTS[nextStageIndex - 1];
    const threshold = batch.temperatureThreshold || { min: DEFAULT_TEMP_MIN, max: DEFAULT_TEMP_MAX, unit: "°C" };
    const measuredTemp = temperatureC !== null ? temperatureC : +(((threshold.min + threshold.max) / 2).toFixed(1));
    const isBreach = measuredTemp > threshold.max || measuredTemp < threshold.min;
    const today = new Date().toISOString().split("T")[0];
    const timeStr = new Date().toTimeString().slice(0, 5) + " UTC";

    const stagePayload = {
      id: `stage-${nextStageIndex}`,
      stageIndex: nextStageIndex,
      title: bp.title,
      facility,
      location,
      date: today,
      time: timeStr,
      operator: "Verified Supply Chain Operator",
      status: nextStageIndex === 5 ? "completed" : "active",
      badge: isBreach ? "Thermal Alert Logged" : bp.defaultBadge,
      icon: bp.icon,
      temperatureC: measuredTemp,
      humidityPct: 89,
      metrics: [
        {
          label: "Recorded Temp",
          value: `${measuredTemp}°C`,
          sub: isBreach ? `Breach (${threshold.min}–${threshold.max}°C)` : `Safe (${threshold.min}–${threshold.max}°C)`
        },
        {
          label: "Stage Transition",
          value: `Stage ${nextStageIndex} of 5`,
          sub: "Parent-hash linked"
        }
      ],
      notes:
        notes ||
        (isBreach
          ? `Stage ${nextStageIndex} recorded thermal excursion (${measuredTemp}°C) outside ${threshold.min}–${threshold.max}°C.`
          : `Stage ${nextStageIndex} (${bp.title}) verified at ${facility} and appended to L4 ledger.`),
      certificates: ["L4 Append-Only Verified"]
    };

    // W3: Append request -> L3 hashes & parent-links -> L4 append
    const appendedBlock = await LedgerEngine.appendStageBlock(batch.id, stagePayload);

    // Update non-block telemetry & status profile
    const updatedTelemetry = (batch.telemetryHistory || []).concat({
      time: bp.title.split(" ")[0] + " S" + nextStageIndex,
      temp: measuredTemp,
      humidity: 89
    });
    const isComplete = nextStageIndex >= 5;
    LedgerEngine.updateBatchProfile(batch.id, {
      stageCount: nextStageIndex,
      status: isComplete ? "retail" : "transit",
      statusLabel: isComplete ? "Available on Shelf" : `In Transit (Stage ${nextStageIndex}/5)`,
      telemetryHistory: updatedTelemetry
    });

    playBlockSound();
    updateHeaderLedgerPill();
    renderAdvanceBatchList();
    renderSampleBatches();

    if (isBreach) {
      showToast(`Block #${appendedBlock.index} appended — Cold-Chain Alert: ${measuredTemp}°C exceeds safe range!`, "alert");
    } else {
      showToast(`Stage ${nextStageIndex}/5 transitioned & sealed as Block #${appendedBlock.index}!`);
    }

    await routeTrace(batch.id, { view: "view-trace", scroll: true });
    return appendedBlock;
  }

  /* ==========================================================================
     4. CONTROLLER: TRACE ROUTING (R2 -> R4 -> R3)
     ========================================================================== */
  async function routeTrace(rawBatchId, options = {}) {
    const cleanId = state.scanner ? state.scanner.decodeBatchId(rawBatchId) : String(rawBatchId || "").trim();
    if (!cleanId) return;

    const found = LedgerEngine.getBatchById(cleanId);
    if (!found) {
      showToast(`Batch "${cleanId}" not found in L4 ledger.`, "alert");
      return;
    }

    state.currentBatchId = found.id;

    // R4: Chain integrity check (Recompute and compare in L3)
    const integrity = await LedgerEngine.verifyBatchChain(found);
    // Cold-chain alert evaluation in L2
    const coldChain = evaluateColdChain(found);

    // R3: Deliver trace results to L1 views
    const resultsContainer = document.getElementById("trace-results-container");
    if (resultsContainer) {
      resultsContainer.style.display = "block";
      if (options.scroll !== false) {
        setTimeout(() => {
          resultsContainer.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 80);
      }
    }

    renderIntegrityBanner(integrity);
    renderColdChainAlertBanner(coldChain);
    renderProduceHero(found, integrity);
    renderStepper(found);
    renderChainTimeline(found);
    renderTelemetryChart(found, coldChain);
    renderRouteMap(found);
    renderFarmerStory(found);
    renderPrintableLabel(found);
    renderSampleBatches();
    updateHeaderLedgerPill();

    if (options.view) {
      switchView(options.view);
    } else if (state.activeView !== "view-trace") {
      switchView("view-trace");
    }

    if (options.source === "qr-scanner") {
      showToast(
        integrity.valid
          ? `Verified ${found.name} (${found.id}) — ${integrity.blockCount} blocks intact`
          : `Integrity warning on ${found.id}: ${integrity.reason}`,
        integrity.valid ? "success" : "alert"
      );
    }
  }

  /* ==========================================================================
     Tab Navigation Management (L1 View Switching & Explorer R3 Refresh)
     ========================================================================== */
  function switchView(viewId) {
    state.activeView = viewId;
    tabButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewId);
    });
    viewSections.forEach((section) => {
      section.classList.toggle("active", section.id === viewId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (viewId === "view-directory") {
      renderDirectoryBatches(directorySearchInput ? directorySearchInput.value : "");
    } else if (viewId === "view-register") {
      renderAdvanceBatchList();
    } else if (viewId === "view-ledger") {
      renderLedgerExplorer();
    }
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      switchView(btn.dataset.view);
    });
  });

  async function updateHeaderLedgerPill() {
    const syncText = document.getElementById("ledger-sync-text");
    if (!syncText) return;
    const blocks = LedgerEngine.getAllBlocks();
    syncText.textContent = `L4 Ledger Synced • ${blocks.length} Blocks`;
  }

  /* ==========================================================================
     Audio & Toast Notifications
     ========================================================================== */
  btnSoundToggle.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    btnSoundToggle.style.color = state.soundEnabled ? "var(--emerald-400)" : "var(--text-muted)";
    showToast(state.soundEnabled ? "Audio chime feedback enabled" : "Audio muted");
  });

  function playBlockSound() {
    if (state.soundEnabled && state.scanner) {
      state.scanner.playBlockConfirmationSound();
    }
  }

  function showToast(message, tone = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    const iconColor = tone === "alert" ? "var(--amber-400)" : "var(--emerald-400)";
    if (tone === "alert") {
      toast.style.borderColor = "rgba(245, 158, 11, 0.5)";
    }
    toast.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="color: ${iconColor}; flex-shrink: 0;">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
      <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      toast.style.transition = "all 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    }, 3400);
  }
  window.showToast = showToast;

  /* ==========================================================================
     R1 / R2 QR Scanner & Manual Search Bindings
     ========================================================================== */
  btnOpenCameraScanner.addEventListener("click", async () => {
    modalCameraScanner.classList.add("open");
    try {
      const video = document.getElementById("scanner-video");
      await state.scanner.startCamera(video);
    } catch (err) {
      showToast(err.message || "Could not access webcam camera.", "alert");
    }
  });

  function closeScannerModal() {
    state.scanner.stopCamera();
    modalCameraScanner.classList.remove("open");
  }

  btnCloseScannerModal.addEventListener("click", closeScannerModal);
  btnModalStopCamera.addEventListener("click", closeScannerModal);

  btnUploadQrImage.addEventListener("click", () => {
    qrFileInput.click();
  });

  qrFileInput.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      showToast("Decoding uploaded QR code image...");
      const decodedBatchId = await state.scanner.decodeImageFile(file);
      await routeTrace(decodedBatchId, { source: "qr-scanner" });
    } catch (err) {
      showToast(err.message, "alert");
    }
    qrFileInput.value = "";
  });

  btnSubmitSearch.addEventListener("click", () => {
    const val = searchInput.value.trim();
    if (!val) {
      showToast("Please enter a Batch ID (e.g. AGRI-2026-MNG-9842) or scan a QR tag", "alert");
      return;
    }
    routeTrace(val, { source: "search" });
  });

  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      btnSubmitSearch.click();
    }
  });

  /* ==========================================================================
     Quick-Scan Pack QR Strip (R1 Simulated Pack Scan)
     ========================================================================== */
  function renderSampleBatches() {
    if (!sampleBatchesContainer) return;
    const batches = LedgerEngine.getAllBatches();
    sampleBatchesContainer.innerHTML = "";

    batches.slice(0, 4).forEach((batch) => {
      const cold = evaluateColdChain(batch);
      const card = document.createElement("div");
      card.className = `sample-batch-card ${batch.id === state.currentBatchId ? "active-selected" : ""}`;
      card.innerHTML = `
        <img class="sample-batch-thumb" src="${batch.image}" alt="${batch.name}">
        <div class="sample-batch-info">
          <h4>${batch.name}</h4>
          <p>${batch.id} ${cold.hasAlert ? '• <span style="color: var(--amber-400);">Cold-Chain Alert</span>' : ""}</p>
        </div>
        <div class="sample-batch-scan-tag">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          Scan QR
        </div>
      `;
      card.addEventListener("click", () => {
        state.scanner.simulateScan(batch.id, (decodedId) => {
          routeTrace(decodedId, { source: "qr-scanner" });
        });
      });
      sampleBatchesContainer.appendChild(card);
    });
  }

  /* ==========================================================================
     R3 Rendering: Integrity Banner, Cold-Chain Alert Banner, Hero, Stepper, Timeline
     ========================================================================== */
  function renderIntegrityBanner(integrity) {
    const el = document.getElementById("trace-integrity-banner");
    if (!el) return;

    if (integrity.valid) {
      el.className = "status-alert-banner banner-ok";
      el.innerHTML = `
        <div class="banner-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            <polyline points="9 12 11 14 15 10"></polyline>
          </svg>
        </div>
        <div class="banner-body">
          <strong>L3 Chain Verification Passed (Recompute &amp; Compare)</strong>
          <span>${integrity.verifiedCount}/${integrity.blockCount} blocks verified in L4 append-only store • SHA-256 &amp; parent-hash linkage intact • Merkle: <code class="mono-hash" style="padding: 1px 6px;">${integrity.merkleRoot.slice(0, 14)}...</code></span>
        </div>
      `;
    } else {
      el.className = "status-alert-banner banner-danger";
      el.innerHTML = `
        <div class="banner-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
        </div>
        <div class="banner-body">
          <strong>L3 Tamper Detected — Chain Integrity Check Failed</strong>
          <span>${integrity.reason}</span>
        </div>
      `;
    }
  }

  function renderColdChainAlertBanner(coldChain) {
    const el = document.getElementById("cold-chain-alert-banner");
    if (!el) return;

    if (!coldChain.hasAlert) {
      el.className = "status-alert-banner banner-info";
      el.innerHTML = `
        <div class="banner-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"></path>
          </svg>
        </div>
        <div class="banner-body">
          <strong>Cold-Chain Compliant (No Thermal Alerts)</strong>
          <span>All sensor readings stayed within safe envelope ${coldChain.safeRange}${coldChain.minObserved !== null ? ` (Observed: ${coldChain.minObserved}°C – ${coldChain.maxObserved}°C)` : ""}.</span>
        </div>
      `;
    } else {
      el.className = "status-alert-banner banner-warn";
      el.innerHTML = `
        <div class="banner-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
        </div>
        <div class="banner-body">
          <strong>Cold-Chain Alert: ${coldChain.alerts.length} Thermal Excursion(s) Detected</strong>
          <span>Safe envelope ${coldChain.safeRange} • ${coldChain.alerts.map((a) => a.message).join(" | ")}</span>
        </div>
      `;
    }
  }

  function renderProduceHero(batch, integrity) {
    document.getElementById("produce-hero-img").src = batch.image;
    document.getElementById("produce-hero-img").alt = batch.name;
    document.getElementById("produce-badge-text").textContent = batch.badge || "Verified Produce";
    document.getElementById("produce-batch-id").textContent = batch.id;
    document.getElementById("produce-name").textContent = batch.name;
    document.getElementById("produce-variety").textContent = `${batch.variety} • ${batch.category}`;

    document.getElementById("produce-stat-farm").textContent = batch.farmer.farm;
    document.getElementById("produce-stat-harvest").textContent = batch.harvestDate;
    document.getElementById("produce-stat-grade").textContent = batch.grade || "Grade A+";

    const trustEl = document.getElementById("produce-stat-trust");
    trustEl.querySelector("span").textContent = integrity && !integrity.valid ? "TAMPERED" : `${batch.trustScore}%`;
    trustEl.style.color = integrity && !integrity.valid ? "#f87171" : "";

    const statusPill = document.getElementById("produce-status-pill");
    statusPill.textContent = batch.statusLabel || "In Supply Chain";
    statusPill.className = `stage-badge ${batch.status === "retail" ? "badge-completed" : "badge-active"}`;

    const thumbContainer = document.getElementById("produce-qr-thumb-canvas");
    thumbContainer.innerHTML = "";
    if (window.QRCode) {
      new QRCode(thumbContainer, {
        text: `https://agritrace.io/verify?batch=${batch.id}`,
        width: 58,
        height: 58,
        colorDark: "#047857",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.M
      });
    }
  }

  btnCopyBatchId.addEventListener("click", () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(state.currentBatchId);
    }
    showToast("Batch ID copied to clipboard!");
  });

  document.getElementById("produce-qr-thumbnail-btn").addEventListener("click", () => {
    openPrintableLabelModal();
  });

  function renderStepper(batch) {
    const stages = batch.stages || [];
    const totalStages = 5;
    const completedCount = stages.filter((s) => s.status === "completed").length;
    const activeCount = stages.filter((s) => s.status === "active").length;

    const progressFill = document.getElementById("stepper-progress-fill");
    const summaryBadge = document.getElementById("stepper-summary-badge");

    const reached = stages.length;
    const percent = reached >= totalStages ? 100 : Math.max(12, ((reached - 1) / (totalStages - 1)) * 100);
    progressFill.style.width = `${percent}%`;
    summaryBadge.textContent = `${reached} of ${totalStages} Stages Sealed`;
    summaryBadge.className = `stage-badge ${reached >= totalStages ? "badge-completed" : "badge-active"}`;

    const nodes = document.querySelectorAll(".stepper-node");
    nodes.forEach((node, index) => {
      const stage = stages[index];
      node.classList.remove("completed", "active", "pending");
      if (stage) {
        node.classList.add(stage.status === "active" ? "active" : "completed");
      } else {
        node.classList.add("pending");
      }
      node.onclick = () => {
        if (!stage) return;
        const targetCard = document.getElementById(`stage-card-${stage.id}`);
        if (targetCard) {
          targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
          targetCard.style.outline = "2px solid var(--emerald-400)";
          setTimeout(() => (targetCard.style.outline = "none"), 1500);
        }
      };
    });
  }

  function renderChainTimeline(batch) {
    chainStagesContainer.innerHTML = "";
    const stages = batch.stages || [];

    stages.forEach((stage) => {
      const card = document.createElement("article");
      card.id = `stage-card-${stage.id}`;
      card.className = `stage-card glass-panel ${stage.status}`;

      let badgeClass = "badge-completed";
      let badgeLabel = "Verified";
      if (stage.status === "active") {
        badgeClass = "badge-active";
        badgeLabel = "Active Stage";
      } else if (stage.status === "pending") {
        badgeClass = "badge-pending";
        badgeLabel = "Pending";
      }

      let metricsHtml = "";
      if (stage.metrics && stage.metrics.length > 0) {
        metricsHtml = `
          <div class="stage-metrics-grid">
            ${stage.metrics
              .map(
                (m) => `
              <div class="stage-metric-card">
                <div class="metric-label">${m.label}</div>
                <div class="metric-val">${m.value}</div>
                <div class="metric-sub">${m.sub}</div>
              </div>
            `
              )
              .join("")}
          </div>
        `;
      }

      const certsHtml = (stage.certificates || []).map((c) => `<span class="cert-tag">${c}</span>`).join(" ");

      card.innerHTML = `
        <div class="stage-card-header">
          <div class="stage-meta-left">
            <div class="stage-icon-circle">
              <span style="font-weight: 800; font-size: 1.1rem;">#${stage.stageIndex}</span>
            </div>
            <div class="stage-titles">
              <h4>
                ${stage.title}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="color: var(--emerald-400);">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </h4>
              <p>${stage.facility} ${stage.blockIndex !== undefined ? `• L4 Block #${stage.blockIndex}` : ""}</p>
            </div>
          </div>

          <div class="stage-meta-right">
            <span class="stage-badge ${badgeClass}">${stage.badge || badgeLabel}</span>
            <div class="stage-timestamp">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <span>${stage.date} • ${stage.time}</span>
            </div>
          </div>
        </div>

        <div class="stage-actor-bar">
          <div class="location-pin">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            ${stage.location}
          </div>
        </div>

        ${metricsHtml}

        <p class="stage-notes-text">
          ${stage.notes || "Process recorded and verified under FSSAI food safety protocols."}
        </p>

        <div class="stage-block-footer">
          <div class="block-links" style="flex-wrap: wrap;">
            <span style="color: var(--text-muted); font-size: 0.74rem; font-weight: 700;">h(block):</span>
            <span class="mono-hash" title="${stage.blockHash || ""}">${stage.blockHash ? stage.blockHash.slice(0, 16) + "..." + stage.blockHash.slice(-6) : "Pending"}</span>
            <span style="color: var(--text-muted); font-size: 0.74rem; font-weight: 700; margin-left: 6px;">prev:</span>
            <span class="mono-hash" style="color: var(--text-secondary); background: var(--bg-subtle); border-color: var(--border-subtle);" title="${stage.prevHash || ""}">${stage.prevHash ? stage.prevHash.slice(0, 12) + "..." : "0x000..."}</span>
            <button class="copy-icon-btn" onclick="if(navigator.clipboard) navigator.clipboard.writeText('${stage.blockHash}'); showToast('Block hash copied!');" title="Copy Full Hash">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          </div>

          <div class="block-links">
            ${certsHtml}
          </div>
        </div>
      `;

      chainStagesContainer.appendChild(card);
    });

    // Show awaiting pending stages if batch is still in transit (< 5 stages)
    for (let sIdx = stages.length + 1; sIdx <= 5; sIdx++) {
      const bp = STAGE_BLUEPRINTS[sIdx - 1];
      const pendingCard = document.createElement("article");
      pendingCard.className = "stage-card glass-panel pending";
      pendingCard.style.opacity = "0.65";
      pendingCard.innerHTML = `
        <div class="stage-card-header">
          <div class="stage-meta-left">
            <div class="stage-icon-circle" style="border-style: dashed;">
              <span style="font-weight: 800; font-size: 1.05rem;">#${sIdx}</span>
            </div>
            <div class="stage-titles">
              <h4>${bp.title}</h4>
              <p>Awaiting stage transition in Producer Portal</p>
            </div>
          </div>
          <div class="stage-meta-right">
            <span class="stage-badge badge-pending">Pending Transition</span>
          </div>
        </div>
      `;
      chainStagesContainer.appendChild(pendingCard);
    }
  }

  /* ==========================================================================
     Interactive Cold-Chain Telemetry Chart & Route Map
     ========================================================================== */
  function renderTelemetryChart(batch) {
    if (!telemetryChartContainer) return;
    const data = batch.telemetryHistory || [];
    if (data.length === 0) {
      telemetryChartContainer.innerHTML = `<div style="padding: 20px; color: var(--text-muted);">No telemetry points recorded.</div>`;
      return;
    }

    const threshold = batch.temperatureThreshold || { min: DEFAULT_TEMP_MIN, max: DEFAULT_TEMP_MAX };
    const width = 560;
    const height = 180;
    const padding = 32;

    const temps = data.map((d) => d.temp);
    const minTemp = Math.min(...temps, threshold.min) - 1.5;
    const maxTemp = Math.max(...temps, threshold.max) + 1.5;

    const getX = (idx) => (data.length === 1 ? width / 2 : padding + (idx / (data.length - 1)) * (width - padding * 2));
    const getY = (val) => height - padding - ((val - minTemp) / (maxTemp - minTemp)) * (height - padding * 2);

    const thresholdMinY = getY(threshold.min);
    const thresholdMaxY = getY(threshold.max);
    const thresholdHeight = Math.abs(thresholdMinY - thresholdMaxY);
    const thresholdTop = Math.min(thresholdMinY, thresholdMaxY);

    const points = data.map((d, i) => `${getX(i)},${getY(d.temp)}`).join(" ");
    const areaPoints = `${getX(0)},${height - padding} ` + points + ` ${getX(data.length - 1)},${height - padding}`;

    telemetryChartContainer.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" style="width: 100%; height: 100%;" preserveAspectRatio="none">
        <defs>
          <linearGradient id="telemetryGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0284c7" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#0284c7" stop-opacity="0.02"/>
          </linearGradient>
        </defs>

        <rect x="${padding}" y="${thresholdTop}" width="${width - padding * 2}" height="${thresholdHeight}" fill="rgba(16, 185, 129, 0.1)" stroke="var(--emerald-400)" stroke-opacity="0.45" stroke-dasharray="4 4" rx="4"/>
        <text x="${width - padding - 8}" y="${Math.max(14, thresholdTop + 13)}" fill="var(--emerald-400)" font-size="10" text-anchor="end" font-weight="700">Safe Range: ${threshold.min}°C – ${threshold.max}°C</text>

        <line x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}" stroke="var(--border-subtle)" stroke-width="1"/>
        <line x1="${padding}" y1="${padding}" x2="${width - padding}" y2="${padding}" stroke="var(--border-subtle)" stroke-width="1"/>

        ${data.length > 1 ? `<polygon points="${areaPoints}" fill="url(#telemetryGrad)"/>` : ""}
        ${data.length > 1 ? `<polyline points="${points}" fill="none" stroke="var(--cyan-400)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>` : ""}

        ${data
          .map((d, i) => {
            const isOut = d.temp > threshold.max || d.temp < threshold.min;
            const strokeColor = isOut ? "#ef4444" : "var(--cyan-400)";
            const fillColor = isOut ? "#fecaca" : "#ffffff";
            return `
              <circle cx="${getX(i)}" cy="${getY(d.temp)}" r="${isOut ? 5.5 : 4}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="2.2">
                <title>${d.time}: ${d.temp}°C, ${d.humidity}% RH${isOut ? " (ALERT)" : ""}</title>
              </circle>
              <text x="${getX(i)}" y="${getY(d.temp) - 9}" fill="${isOut ? "#ef4444" : "var(--text-main)"}" font-size="9" text-anchor="middle" font-weight="700">${d.temp}°C</text>
              <text x="${getX(i)}" y="${height - 10}" fill="var(--text-muted)" font-size="9" text-anchor="middle">${String(d.time).split(" ")[0]}</text>
            `;
          })
          .join("")}
      </svg>
    `;
  }

  function renderRouteMap(batch) {
    if (!routeMapContainer) return;
    const totalNodes = 5;
    const stages = batch.stages || [];
    const width = 560;
    const height = 180;
    const stepX = (width - 80) / (totalNodes - 1);
    const posY = height / 2;
    const completedIndex = Math.max(0, stages.length - 1);

    routeMapContainer.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" style="width: 100%; height: 100%;">
        <line x1="40" y1="${posY}" x2="${width - 40}" y2="${posY}" stroke="var(--border-subtle)" stroke-width="4" stroke-dasharray="6 6"/>
        <line x1="40" y1="${posY}" x2="${40 + completedIndex * stepX}" y2="${posY}" stroke="var(--emerald-400)" stroke-width="4"/>

        ${STAGE_BLUEPRINTS.map((bp, idx) => {
          const s = stages[idx];
          const cx = 40 + idx * stepX;
          const isDone = s && s.status === "completed";
          const isActive = s && s.status === "active";
          const fillColor = isDone ? "var(--emerald-400)" : isActive ? "var(--amber-400)" : "#9ca3af";
          const topLabel = s ? s.title.split(" ")[0] : `Stage ${idx + 1}`;
          const botLabel = s ? s.location.split(",")[0].slice(0, 14) : "Pending";

          return `
            <g transform="translate(${cx}, ${posY})">
              ${
                isActive
                  ? `<circle cx="0" cy="0" r="16" fill="none" stroke="var(--amber-400)" stroke-width="2" opacity="0.7">
                      <animate attributeName="r" values="10;22;10" dur="2s" repeatCount="indefinite"/>
                      <animate attributeName="opacity" values="0.8;0;0.8" dur="2s" repeatCount="indefinite"/>
                    </circle>`
                  : ""
              }
              <circle cx="0" cy="0" r="10" fill="${fillColor}" stroke="#ffffff" stroke-width="2"/>
              <text x="0" y="-18" fill="var(--text-main)" font-size="10" text-anchor="middle" font-weight="700">${topLabel}</text>
              <text x="0" y="24" fill="var(--text-muted)" font-size="9" text-anchor="middle">${botLabel}</text>
            </g>
          `;
        }).join("")}
      </svg>
    `;
  }

  /* ==========================================================================
     Farmer Story & Printable Label
     ========================================================================== */
  function renderFarmerStory(batch) {
    const f = batch.farmer;
    document.getElementById("farmer-avatar-letter").textContent = f.name.charAt(0);
    document.getElementById("farmer-name").textContent = f.name;
    document.getElementById("farmer-role-location").textContent = `${f.role} • ${f.farm}`;
    document.getElementById("farmer-quote").textContent = `"${f.quote}"`;
    document.getElementById("farmer-tip-count").textContent = `${f.tipCount || 140} Consumers thanked this grower`;

    document.getElementById("modal-tip-farmer-name").textContent = f.name;
    document.getElementById("modal-tip-farm-name").textContent = `${f.farm} (${f.location})`;
  }

  function renderPrintableLabel(batch) {
    document.getElementById("label-produce-name").textContent = batch.name;
    document.getElementById("label-produce-farm").textContent = batch.farmer.farm;
    document.getElementById("label-batch-id").textContent = batch.id;
    document.getElementById("label-harvest-date").textContent = batch.harvestDate;
    document.getElementById("label-expiry-date").textContent = batch.expiryDate;
    document.getElementById("label-quality-grade").textContent = batch.grade || "Grade A+";
    document.getElementById("label-temp-range").textContent = batch.statusLabel || "Available in Store";

    const latestStage = (batch.stages || []).filter((s) => s.blockHash && s.blockHash.startsWith("0x")).slice(-1)[0];
    document.getElementById("label-mini-hash").textContent = latestStage ? latestStage.blockHash.slice(0, 16) + "..." : "0xVerified";

    const labelQrContainer = document.getElementById("printable-qr-code-canvas");
    labelQrContainer.innerHTML = "";
    if (window.QRCode) {
      new QRCode(labelQrContainer, {
        text: `https://agritrace.io/verify?batch=${batch.id}`,
        width: 100,
        height: 100,
        colorDark: "#111827",
        colorLight: "#f3f4f6",
        correctLevel: QRCode.CorrectLevel.H
      });
    }
  }

  function openPrintableLabelModal(batchId) {
    const batch = LedgerEngine.getBatchById(batchId || state.currentBatchId);
    if (!batch) return;
    renderPrintableLabel(batch);
    modalPrintableLabel.classList.add("open");
  }

  btnPrintLabelModal.addEventListener("click", () => openPrintableLabelModal());
  btnCloseLabelModal.addEventListener("click", () => modalPrintableLabel.classList.remove("open"));
  btnTriggerPrint.addEventListener("click", () => window.print());

  btnDownloadQrPng.addEventListener("click", () => {
    const canvas = document.querySelector("#printable-qr-code-canvas canvas") || document.querySelector("#printable-qr-code-canvas img");
    if (canvas) {
      const link = document.createElement("a");
      link.download = `QR-LABEL-${state.currentBatchId}.png`;
      link.href = canvas.src || canvas.toDataURL("image/png");
      link.click();
      showToast("QR code downloaded!");
    }
  });

  function openFarmerTipModal() {
    modalFarmerTip.classList.add("open");
  }

  btnOpenTipModal.addEventListener("click", openFarmerTipModal);
  btnCardTip.addEventListener("click", openFarmerTipModal);
  btnCloseTipModal.addEventListener("click", () => modalFarmerTip.classList.remove("open"));

  btnSubmitFarmerTip.addEventListener("click", () => {
    const updated = LedgerEngine.incrementFarmerTip(state.currentBatchId);
    if (updated) {
      renderFarmerStory(updated);
      playBlockSound();
      showToast("Thank-you gratitude note delivered directly to the farmer!");
      modalFarmerTip.classList.remove("open");
      document.getElementById("input-farmer-note").value = "";
    }
  });

  /* ==========================================================================
     R4: Ledger Verification Button Actions
     ========================================================================== */
  btnVerifyBlockchain.addEventListener("click", async () => {
    const batch = LedgerEngine.getBatchById(state.currentBatchId);
    const result = await LedgerEngine.verifyBatchChain(batch);
    renderIntegrityBanner(result);
    playBlockSound();
    if (result.valid) {
      showToast(`Recompute & Compare passed: ${result.verifiedCount}/${result.blockCount} blocks verified!`);
    } else {
      showToast(`Verification failed: ${result.reason}`, "alert");
    }
  });

  btnLedgerReverify.addEventListener("click", async () => {
    const report = await LedgerEngine.verifyFullLedger();
    playBlockSound();
    if (report.valid) {
      showToast(`R4 Full Ledger Check Passed: ${report.verifiedCount}/${report.totalBlocks} blocks recomputed & parent-linked!`);
    } else {
      showToast(`Ledger Integrity Alert: ${report.reason}`, "alert");
    }
    await renderLedgerExplorer();
  });

  /* ==========================================================================
     L1 EXPLORER (READ-ONLY): Produce Directory View
     ========================================================================== */
  function renderDirectoryBatches(filterText = "") {
    const listContainer = document.getElementById("directory-batches-list");
    if (!listContainer) return;
    const batches = LedgerEngine.getAllBatches();
    listContainer.innerHTML = "";

    const filtered = batches.filter((b) => {
      if (state.currentDirectoryCategory !== "ALL" && b.category.toLowerCase() !== state.currentDirectoryCategory.toLowerCase()) {
        return false;
      }
      if (!filterText) return true;
      const q = filterText.toLowerCase();
      return (
        b.name.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.farmer.farm.toLowerCase().includes(q) ||
        b.farmer.location.toLowerCase().includes(q)
      );
    });

    const countBadge = document.getElementById("directory-count-badge");
    if (countBadge) {
      countBadge.textContent = `Showing ${filtered.length} of ${batches.length} Batches`;
    }

    if (filtered.length === 0) {
      listContainer.innerHTML = `
        <div class="glass-panel" style="padding: 36px; text-align: center; color: var(--text-muted);">
          No produce batches found matching "${filterText || state.currentDirectoryCategory}".
        </div>
      `;
      return;
    }

    filtered.forEach((batch) => {
      const cold = evaluateColdChain(batch);
      const row = document.createElement("div");
      row.className = "directory-row-item";
      row.innerHTML = `
        <div class="dir-col-produce">
          <img src="${batch.image}" alt="${batch.name}" class="dir-produce-thumb">
          <div class="dir-produce-text">
            <h4>${batch.name}</h4>
            <p>${batch.variety} • <span class="cert-tag" style="font-size: 0.65rem; padding: 2px 6px;">${batch.category}</span></p>
          </div>
        </div>

        <div>
          <span class="mono-hash" style="font-size: 0.74rem; cursor: pointer;" title="Click to copy Batch ID">${batch.id}</span>
        </div>

        <div class="dir-col-farm">
          <div class="farm-name">${batch.farmer.farm}</div>
          <div class="farm-loc">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            ${batch.farmer.location.split("(")[0]}
          </div>
        </div>

        <div class="dir-col-date">
          <div class="date-main">${batch.harvestDate}</div>
          <div class="date-expiry">Exp: ${batch.expiryDate}</div>
        </div>

        <div class="dir-col-status">
          <span class="dir-status-pill ${batch.status === "retail" ? "badge-completed" : "badge-active"}">
            <span class="pulse-dot" style="width: 6px; height: 6px; ${batch.status !== "retail" ? "background: var(--amber-400); box-shadow: 0 0 6px var(--amber-400);" : ""}"></span>
            ${batch.statusLabel}
          </span>
          <span style="font-size: 0.7rem; color: ${cold.hasAlert ? "var(--amber-400)" : "var(--emerald-400)"}; font-weight: 600;">
            ${cold.hasAlert ? `Thermal Alert (${cold.alerts.length})` : `Cold Chain OK (${cold.safeRange})`}
          </span>
        </div>

        <div class="dir-col-action">
          <button class="btn-primary" style="padding: 7px 14px; font-size: 0.78rem;" data-trace-id="${batch.id}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            Trace Batch
          </button>
        </div>
      `;

      const monoEl = row.querySelector(".mono-hash");
      monoEl.addEventListener("click", (e) => {
        e.stopPropagation();
        if (navigator.clipboard) navigator.clipboard.writeText(batch.id);
        showToast(`Copied ${batch.id} to clipboard!`);
      });

      row.addEventListener("click", () => {
        state.scanner.simulateScan(batch.id, (decodedId) => {
          routeTrace(decodedId, { source: "directory", view: "view-trace" });
        });
      });

      listContainer.appendChild(row);
    });
  }

  const chipButtons = document.querySelectorAll("#directory-category-chips .directory-chip-btn");
  chipButtons.forEach((chip) => {
    chip.addEventListener("click", () => {
      chipButtons.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      state.currentDirectoryCategory = chip.dataset.category;
      const searchVal = directorySearchInput ? directorySearchInput.value : "";
      renderDirectoryBatches(searchVal);
    });
  });

  if (directorySearchInput) {
    directorySearchInput.addEventListener("input", (e) => {
      renderDirectoryBatches(e.target.value);
    });
  }

  /* ==========================================================================
     L1 MINT WIZARD (W1 -> W2 Validated Batch Data -> W3 Append Request)
     ========================================================================== */
  const harvestDateInput = document.getElementById("form-harvest-date");
  if (harvestDateInput && !harvestDateInput.value) {
    harvestDateInput.value = new Date(Date.now() - 3 * 86400000).toISOString().split("T")[0];
  }

  const btnAutofillFacilities = document.getElementById("btn-autofill-facilities");
  const SAMPLE_IN_STORE_PRESETS = [
    {
      farm: "Godavari Krishi Organic Farms",
      farmLoc: "Nashik, Maharashtra",
      farmer: "Rajesh Deshmukh",
      name: "Nashik Vine Cherry Tomatoes",
      variety: "Desi Vine-Ripened Organic",
      category: "Vegetables & Tubers",
      image: "assets/images/strawberry.jpg",
      storeName: "Blinkit Fresh Hub — Powai",
      storeLoc: "Hiranandani Gardens, Powai, Mumbai",
      tempMin: "2.0",
      tempMax: "8.0",
      coldTemp: "4.4"
    },
    {
      farm: "Sutlej Valley High-Altitude Orchards",
      farmLoc: "Kinnaur, Himachal Pradesh",
      farmer: "Vikram Thakur",
      name: "Himachal Kinnaur Apples",
      variety: "Crisp Mountain Royal Delicious",
      category: "Fruits",
      image: "assets/images/mango.jpg",
      storeName: "Modern Bazaar Fresh",
      storeLoc: "Vasant Vihar, New Delhi 110057",
      tempMin: "1.0",
      tempMax: "6.0",
      coldTemp: "3.2"
    },
    {
      farm: "Nilgiri Agro Hydroponic Greens",
      farmLoc: "Ooty, Tamil Nadu",
      farmer: "Meenakshi Nair",
      name: "Ooty Hydroponic Spinach (Palak)",
      variety: "Zero-Pesticide Tender Leaf",
      category: "Vegetables & Tubers",
      image: "assets/images/lettuce.jpg",
      storeName: "Swiggy Instamart — Koramangala",
      storeLoc: "4th Block, Koramangala, Bengaluru",
      tempMin: "1.5",
      tempMax: "5.5",
      coldTemp: "3.8"
    }
  ];

  let currentPresetIndex = 0;
  if (btnAutofillFacilities) {
    btnAutofillFacilities.addEventListener("click", () => {
      const preset = SAMPLE_IN_STORE_PRESETS[currentPresetIndex % SAMPLE_IN_STORE_PRESETS.length];
      currentPresetIndex++;

      document.getElementById("form-farm").value = preset.farm;
      document.getElementById("form-location").value = preset.farmLoc;
      document.getElementById("form-farmer").value = preset.farmer;
      document.getElementById("form-harvest-date").value = new Date(Date.now() - 3 * 86400000).toISOString().split("T")[0];
      document.getElementById("form-name").value = preset.name;
      document.getElementById("form-variety").value = preset.variety;
      document.getElementById("form-category").value = preset.category;
      document.getElementById("form-image-preset").value = preset.image;
      document.getElementById("form-store-name").value = preset.storeName;
      document.getElementById("form-store-loc").value = preset.storeLoc;
      if (document.getElementById("form-temp-min")) document.getElementById("form-temp-min").value = preset.tempMin;
      if (document.getElementById("form-temp-max")) document.getElementById("form-temp-max").value = preset.tempMax;
      if (document.getElementById("form-cold-temp")) document.getElementById("form-cold-temp").value = preset.coldTemp;

      playBlockSound();
      showToast(`Autofilled "${preset.name}" — ready to validate & mint!`);
    });
  }

  if (createBatchForm) {
    createBatchForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      // W2: Validate batch entry data in L2 Controller
      const validation = validateMintInput({
        farm: document.getElementById("form-farm")?.value,
        farmLoc: document.getElementById("form-location")?.value,
        farmer: document.getElementById("form-farmer")?.value,
        harvestDate: document.getElementById("form-harvest-date")?.value,
        name: document.getElementById("form-name")?.value,
        variety: document.getElementById("form-variety")?.value,
        category: document.getElementById("form-category")?.value,
        image: document.getElementById("form-image-preset")?.value,
        storeName: document.getElementById("form-store-name")?.value,
        storeLoc: document.getElementById("form-store-loc")?.value,
        tempMin: document.getElementById("form-temp-min")?.value,
        tempMax: document.getElementById("form-temp-max")?.value,
        coldTemp: document.getElementById("form-cold-temp")?.value,
        mintMode: document.getElementById("form-mint-mode")?.value
      });

      if (!validation.valid) {
        showToast(validation.errors[0], "alert");
        return;
      }

      const v = validation.data;
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const codePrefix = v.name.replace(/[^a-zA-Z]/g, "").slice(0, 3).toUpperCase() || "CRV";
      const batchId = `AGRI-2026-${codePrefix}-${randomSuffix}`;
      const today = new Date().toISOString().split("T")[0];

      const harvestD = new Date(v.harvestDate);
      const dates = {
        packhouseD: new Date(harvestD.getTime() + 1 * 86400000).toISOString().split("T")[0],
        coldHubD: new Date(harvestD.getTime() + 2 * 86400000).toISOString().split("T")[0],
        transitD: new Date(harvestD.getTime() + 2.5 * 86400000).toISOString().split("T")[0],
        storeD: today
      };

      const stageCountToMint = v.mintMode === "stage1" ? 1 : 5;
      const stagesToMint = [];
      for (let i = 1; i <= stageCountToMint; i++) {
        stagesToMint.push(buildStageRecord(i, v, dates));
      }

      const telemetryHistory = stagesToMint.map((s) => ({
        time: s.title.split(" ")[0],
        temp: s.temperatureC,
        humidity: s.humidityPct || 88
      }));

      const newProfile = {
        id: batchId,
        name: v.name,
        variety: v.variety,
        category: v.category,
        grade: "Grade A+ Certified Organic",
        badge: stageCountToMint === 5 ? "In-Store Verified Produce" : "Harvested (Stage 1/5)",
        image: v.image,
        status: stageCountToMint === 5 ? "retail" : "transit",
        statusLabel: stageCountToMint === 5 ? "Available on Shelf" : "Harvested (Stage 1/5)",
        trustScore: 99.9,
        harvestDate: v.harvestDate,
        expiryDate: new Date(Date.now() + 12 * 86400000).toISOString().split("T")[0],
        packaging: "Compostable Certified Punnet",
        carbonSavings: "-22% CO₂ vs Global Supply Average",
        waterSaved: "340 Liters",
        temperatureThreshold: { min: v.tempMin, max: v.tempMax, unit: "°C" },
        telemetryHistory,
        farmer: {
          name: v.farmer,
          role: "Lead Grower & Agronomist",
          farm: v.farm,
          location: v.farmLoc,
          coordinates: "51.5074° N, 0.1278° W",
          experience: "Certified Organic Agriculturist",
          quote: `Sustainably cultivated and hand-picked with care at ${v.farm}.`,
          tipCount: 1
        },
        specs: {
          weightPerUnit: "Standard Retail Punnet",
          pesticideDetection: "0.00 ppm Organic Pass",
          ripenessWindow: "Peak Freshness"
        },
        qrPayload: batchId,
        createdAtMs: Date.now()
      };

      // W3: Append request -> L3 SHA-256 hashing & parent-hash linking -> L4 append-only store
      const mintedBatch = await LedgerEngine.mintBatch(newProfile, stagesToMint);
      const cold = evaluateColdChain(mintedBatch);

      playBlockSound();
      if (cold.hasAlert) {
        showToast(`Minted ${mintedBatch.id} (${stageCountToMint} block(s)) — Cold-Chain Alert detected!`, "alert");
      } else {
        showToast(`Minted ${mintedBatch.id} (${stageCountToMint} block(s) sealed in L4 ledger)!`);
      }

      renderAdvanceBatchList();
      await routeTrace(mintedBatch.id, { source: "mint-wizard", view: "view-trace", scroll: true });

      setTimeout(() => {
        openPrintableLabelModal(mintedBatch.id);
      }, 350);
    });
  }

  /* ==========================================================================
     Producer Stage Transition & Market Status List
     ========================================================================== */
  function renderAdvanceBatchList() {
    if (!advanceBatchList) return;
    const batches = LedgerEngine.getAllBatches();
    advanceBatchList.innerHTML = "";

    batches.forEach((batch) => {
      const stageCount = batch.stages.length;
      const isComplete = stageCount >= 5;
      const nextBlueprint = !isComplete ? STAGE_BLUEPRINTS[stageCount] : null;
      const cold = evaluateColdChain(batch);

      const card = document.createElement("div");
      card.className = "glass-panel";
      card.style.padding = "18px";
      card.style.display = "flex";
      card.style.flexDirection = "column";
      card.style.gap = "14px";

      card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
          <div style="display: flex; align-items: center; gap: 14px;">
            <img src="${batch.image}" style="width: 52px; height: 52px; border-radius: var(--radius-sm); object-fit: cover;">
            <div>
              <div style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--emerald-400);">${batch.id}</div>
              <div style="font-weight: 700; font-size: 1.05rem;">${batch.name}</div>
              <div style="font-size: 0.8rem; color: var(--text-secondary);">
                ${batch.farmer.farm} • <strong style="color: ${isComplete ? "var(--emerald-400)" : "var(--amber-400)"};">${batch.statusLabel}</strong>
                ${cold.hasAlert ? ' • <span style="color: #dc2626; font-weight: 700;">Cold-Chain Alert</span>' : ""}
              </div>
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <span class="stage-badge ${isComplete ? "badge-completed" : "badge-active"}">
              ${isComplete ? `Out in Market (${stageCount}/5 Verified)` : `In Transit (${stageCount}/5 Stages)`}
            </span>
            <button class="btn-secondary" style="padding: 8px 14px; font-size: 0.82rem;" data-scan-market-id="${batch.id}">
              View Trace &amp; QR
            </button>
          </div>
        </div>

        ${
          !isComplete && nextBlueprint
            ? `
          <div class="stage-transition-box">
            <div style="font-size: 0.82rem; font-weight: 700; color: var(--amber-400); margin-bottom: 10px;">
              Next Stage Transition (W3 Append Request): Stage ${nextBlueprint.stageIndex} — ${nextBlueprint.title}
            </div>
            <div class="transition-inputs-grid">
              <input type="text" class="form-control" data-field="facility" placeholder="Facility Name" value="${nextBlueprint.stageIndex === 5 ? "Blinkit Fresh Hub / Reliance Fresh" : `${batch.farmer.farm} Logistics Partner`}">
              <input type="text" class="form-control" data-field="location" placeholder="Location" value="${nextBlueprint.stageIndex === 5 ? "Indiranagar, Bengaluru" : batch.farmer.location}">
              <input type="number" step="0.1" class="form-control" data-field="temp" placeholder="Temp °C" value="${batch.temperatureThreshold ? ((batch.temperatureThreshold.min + batch.temperatureThreshold.max) / 2).toFixed(1) : "5.0"}">
              <button type="button" class="btn-primary" style="padding: 9px 14px; font-size: 0.82rem; white-space: nowrap;" data-advance-id="${batch.id}">
                Append Stage ${nextBlueprint.stageIndex} Block
              </button>
            </div>
          </div>
        `
            : ""
        }
      `;

      const scanBtn = card.querySelector(`[data-scan-market-id="${batch.id}"]`);
      if (scanBtn) {
        scanBtn.addEventListener("click", () => {
          routeTrace(batch.id, { source: "producer-portal", view: "view-trace" });
        });
      }

      const advanceBtn = card.querySelector(`[data-advance-id="${batch.id}"]`);
      if (advanceBtn) {
        advanceBtn.addEventListener("click", async () => {
          const box = advanceBtn.closest(".stage-transition-box");
          const facility = box.querySelector('[data-field="facility"]').value;
          const location = box.querySelector('[data-field="location"]').value;
          const temperatureC = box.querySelector('[data-field="temp"]').value;
          await advanceBatchStage(batch.id, { facility, location, temperatureC });
        });
      }

      advanceBatchList.appendChild(card);
    });
  }

  /* ==========================================================================
     L1 EXPLORER (READ-ONLY): Ledger Explorer View (L4 Block 0 -> Block N)
     ========================================================================== */
  async function renderLedgerExplorer() {
    const blocksList = document.getElementById("ledger-blocks-list");
    if (!blocksList) return;

    const blocks = LedgerEngine.getAllBlocks();
    const report = await LedgerEngine.verifyFullLedger();
    const batchesById = {};
    LedgerEngine.getAllBatches().forEach((b) => {
      batchesById[b.id] = b;
    });

    blocksList.innerHTML = "";

    const totalEl = document.getElementById("ledger-total-blocks");
    if (totalEl) totalEl.textContent = `${blocks.length} Blocks (0..${Math.max(0, blocks.length - 1)})`;

    const tamperEl = document.getElementById("ledger-tamper-status");
    if (tamperEl) {
      tamperEl.textContent = report.valid ? "100% Intact" : `Broken @ #${report.brokenIndex}`;
      tamperEl.className = `hero-stat-value ${report.valid ? "verified" : ""}`;
      tamperEl.style.color = report.valid ? "" : "#f87171";
    }

    const merkleEl = document.getElementById("ledger-merkle-root");
    if (merkleEl && report.merkleRoot) {
      merkleEl.textContent = `${report.merkleRoot.slice(0, 10)}...${report.merkleRoot.slice(-4)}`;
      merkleEl.title = report.merkleRoot;
    }

    blocks.forEach((blk, idx) => {
      const check = report.blockResults[idx] || { valid: false };
      const isGenesis = blk.index === 0 || blk.type === "GENESIS";
      const batch = batchesById[blk.batchId];
      const blockCard = document.createElement("div");
      blockCard.className = "glass-panel";
      blockCard.style.padding = "18px";
      blockCard.style.borderLeft = check.valid
        ? isGenesis
          ? "4px solid var(--cyan-400)"
          : "4px solid var(--emerald-400)"
        : "4px solid #ef4444";

      blockCard.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 8px;">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <span class="stage-badge ${isGenesis ? "badge-active" : "badge-completed"}">
              ${isGenesis ? "Block 0 • Genesis" : `Block ${blk.index} • Stage ${blk.stageIndex}`}
            </span>
            <span style="font-weight: 700; font-size: 1.02rem;">
              ${isGenesis ? blk.data.title : batch ? batch.name : blk.batchId}
            </span>
            ${!isGenesis ? `<span style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--amber-400);">${blk.batchId}</span>` : ""}
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="stage-badge ${check.valid ? "badge-completed" : "badge-danger"}">
              ${check.valid ? "Recompute &amp; Compare: Valid" : "TAMPER DETECTED"}
            </span>
            <span style="font-size: 0.78rem; color: var(--text-muted);">${blk.data?.date || blk.timestamp.slice(0, 10)}</span>
          </div>
        </div>

        <div style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 10px;">
          ${isGenesis ? `${blk.data.protocol} (${blk.data.network})` : `${blk.data.title} • Facility: <strong>${blk.data.facility}</strong>`}
        </div>

        <div style="display: flex; flex-direction: column; gap: 6px; font-size: 0.78rem;">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span style="color: var(--text-muted); font-weight: 700;">h = SHA256(B${blk.index}):</span>
            <span class="mono-hash">${blk.hash}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span style="color: var(--text-muted); font-weight: 700;">prev = ${isGenesis ? "0x000... (Genesis)" : `h(B${blk.index - 1})`}:</span>
            <span class="mono-hash" style="color: var(--text-secondary); background: var(--bg-subtle); border-color: var(--border-subtle);">${blk.prevHash}</span>
          </div>
        </div>
      `;

      blocksList.appendChild(blockCard);
    });
  }

  // Expose Controller API for automated verification
  window.AgriController = {
    validateMintInput,
    validateStageTransitionInput,
    evaluateColdChain,
    advanceBatchStage,
    routeTrace
  };

  /* ==========================================================================
     Initial App Bootstrap
     ========================================================================== */
  await updateHeaderLedgerPill();
  renderSampleBatches();

  const urlParams = new URLSearchParams(window.location.search);
  const paramBatch = urlParams.get("batch");
  if (paramBatch) {
    await routeTrace(paramBatch, { source: "url-param", scroll: false });
  }
});
