/**
 * AgriTrace 360 - L2 Application Logic: Controller (app.js)
 *
 * Layered Architecture Mapping (Fig. 1):
 * - Responsibilities:
 *     1. Validate          : Validates W2 batch data & stage transition payloads before W3
 *     2. Stage transitions : Advances batches sequentially across supply chain stages via W3
 *     3. Stage integrity   : Verifies supply-chain checkpoint continuity across stages
 *     4. Trace routing     : Routes R2 decoded batch IDs via R4 integrity check to R3 views
 * - Interfaces:
 *     W2 (from Mint wizard) -> W3 (to ledger.js)
 *     R2 (from qr-scanner.js) -> R4 (with ledger.js) -> R3 (to Trace view & Explorer)
 */

document.addEventListener("DOMContentLoaded", async () => {
  const STAGE_BLUEPRINTS = [
    { stageIndex: 1, title: "Farm Cultivation & Harvest", icon: "sprout", defaultBadge: "Harvest Verified" },
    { stageIndex: 2, title: "Packhouse QA & Cleaning", icon: "check-circle", defaultBadge: "QA Pass 100%" },
    { stageIndex: 3, title: "Regional Distribution Hub", icon: "warehouse", defaultBadge: "Hub Inspected" },
    { stageIndex: 4, title: "Transport & Freight Transit", icon: "truck", defaultBadge: "Transit Verified" },
    { stageIndex: 5, title: "Retail Freshness Shelf (Store)", icon: "store", defaultBadge: "Available on Shelf" }
  ];

  const INDIAN_STATES_LIST = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa",
    "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala",
    "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland",
    "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal", "Jammu and Kashmir", "Ladakh",
    "Puducherry", "Chandigarh", "Delhi"
  ];

  const CITY_TO_STATE = {
    mumbai: "Maharashtra", pune: "Maharashtra", nashik: "Maharashtra", nagpur: "Maharashtra", ratnagiri: "Maharashtra",
    bengaluru: "Karnataka", bangalore: "Karnataka", mysuru: "Karnataka", coorg: "Karnataka", madikeri: "Karnataka", mandya: "Karnataka",
    chennai: "Tamil Nadu", coimbatore: "Tamil Nadu", ooty: "Tamil Nadu", coonoor: "Tamil Nadu", madurai: "Tamil Nadu", nilgiris: "Tamil Nadu",
    kochi: "Kerala", idukki: "Kerala", kumily: "Kerala", wayanad: "Kerala", munnar: "Kerala", ernakulam: "Kerala",
    hyderabad: "Telangana", warangal: "Telangana", guntur: "Andhra Pradesh", vijayawada: "Andhra Pradesh",
    jaipur: "Rajasthan", bharatpur: "Rajasthan", udaipur: "Rajasthan", jodhpur: "Rajasthan",
    lucknow: "Uttar Pradesh", agra: "Uttar Pradesh", jhansi: "Uttar Pradesh", kanpur: "Uttar Pradesh", varanasi: "Uttar Pradesh",
    amritsar: "Punjab", ludhiana: "Punjab", kapurthala: "Punjab", jalandhar: "Punjab",
    karnal: "Haryana", gurugram: "Haryana", gurgaon: "Haryana", sonipat: "Haryana",
    kinnaur: "Himachal Pradesh", shimla: "Himachal Pradesh", solan: "Himachal Pradesh", kullu: "Himachal Pradesh",
    kolkata: "West Bengal", darjeeling: "West Bengal", siliguri: "West Bengal",
    ahmedabad: "Gujarat", surat: "Gujarat", junagadh: "Gujarat", vadodara: "Gujarat",
    indore: "Madhya Pradesh", bhopal: "Madhya Pradesh", jorhat: "Assam", guwahati: "Assam", patna: "Bihar", ranchi: "Jharkhand", dehradun: "Uttarakhand"
  };

  function extractStateCode(locationStr) {
    const raw = String(locationStr || "").replace(/\([^)]*\)/g, "").replace(/\b\d{6}\b/g, "").trim();
    const lower = raw.toLowerCase();

    for (const st of INDIAN_STATES_LIST) {
      if (lower.includes(st.toLowerCase())) {
        return st.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();
      }
    }

    if (raw.includes(",")) {
      const lastPart = raw.split(",").pop().trim().replace(/[^A-Za-z]/g, "");
      if (lastPart.length >= 2) {
        return lastPart.slice(0, 3).toUpperCase().padEnd(3, "X");
      }
    }

    for (const [city, st] of Object.entries(CITY_TO_STATE)) {
      if (lower.includes(city)) {
        return st.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();
      }
    }

    const fallback = raw.replace(/[^A-Za-z]/g, "").toUpperCase();
    return (fallback.slice(0, 3) || "IND").padEnd(3, "X");
  }

  function generateBatchId(locationStr, harvestDate) {
    const yearMatch = String(harvestDate || "").match(/^(\d{4})/);
    const year = yearMatch ? yearMatch[1] : String(new Date().getFullYear());
    const state3 = extractStateCode(locationStr);
    const rand4 = Math.floor(1000 + Math.random() * 9000);
    return `AGRI-${year}-${state3}-${rand4}`;
  }

  // Application State
  const state = {
    currentBatchId: "AGRI-2026-HIM-1041",
    soundEnabled: true,
    activeView: "view-trace",
    scanner: null,
    currentDirectoryCategory: "ALL",
    latestWeather: null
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

    if (facility.length < 2) {
      errors.push("Facility name is required for stage transition.");
    }
    if (location.length < 2) {
      errors.push("Facility location is required for stage transition.");
    }

    return {
      valid: errors.length === 0,
      errors,
      data: {
        nextStageIndex,
        facility,
        location,
        notes
      }
    };
  }

  /* ==========================================================================
     2. CONTROLLER: STAGE TRANSITIONS (W3 Append Request to L3 -> L4)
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
        metrics: [
          { label: "Sanitization", value: "Clean Water Wash", sub: "Residue Free" },
          { label: "Pesticide Check", value: "0.00 ppm Pass", sub: "FSSAI Clean" }
        ],
        notes: "Washed, sorted, and sealed in food-grade crates with QR batch label.",
        certificates: ["FSSAI Certified", "APEDA Packhouse"]
      };
    }
    if (stageIndex === 3) {
      return {
        id: "stage-3",
        stageIndex: 3,
        title: bp.title,
        facility: "APMC Regional Distribution Hub",
        location: `${v.farmLoc} Logistics Terminal`,
        date: dates.hubD,
        time: "18:45 IST",
        operator: "APMC Yard Inspector",
        status: "completed",
        badge: bp.defaultBadge,
        icon: bp.icon,
        metrics: [
          { label: "Lot Handling", value: "Standard Pallet", sub: "Sorted & Dispatched" },
          { label: "Moisture Check", value: "Optimal Range", sub: "Quality Sealed" }
        ],
        notes: "Inspected, weighed, and consolidated at regional APMC logistics hub.",
        certificates: ["AGMARK Lot Checked"]
      };
    }
    if (stageIndex === 4) {
      return {
        id: "stage-4",
        stageIndex: 4,
        title: bp.title,
        facility: "Bharat Express Agro-Freight",
        location: `Highway Corridor: ${v.farmLoc} to City`,
        date: dates.transitD,
        time: "07:20 IST",
        operator: "Freight Fleet Lead",
        status: "completed",
        badge: bp.defaultBadge,
        icon: bp.icon,
        metrics: [
          { label: "Dispatch Mode", value: "Insulated Van", sub: "Route tracked" },
          { label: "Tamper Seal", value: "SEAL-INTACT", sub: "Cryptographic lock" }
        ],
        notes: "Express intercity delivery via Bharat Express Agro-Freight with tamper seal verified intact.",
        certificates: ["GPS Route Verified"]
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
      metrics: [
        { label: "Display Bay", value: "Fresh Harvest Rack", sub: "Store / Dark Store" },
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

    const { nextStageIndex, facility, location, notes } = validation.data;
    const bp = STAGE_BLUEPRINTS[nextStageIndex - 1];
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
      badge: bp.defaultBadge,
      icon: bp.icon,
      metrics: [
        {
          label: "Verification",
          value: "Checkpoint Logged",
          sub: `Stage ${nextStageIndex} sealed`
        },
        {
          label: "Stage Transition",
          value: `Stage ${nextStageIndex} of 5`,
          sub: "Parent-hash linked"
        }
      ],
      notes: notes || `Stage ${nextStageIndex} (${bp.title}) verified at ${facility} and appended to Agribase L4 ledger.`,
      certificates: ["L4 Append-Only Verified"]
    };

    // W3: Append request -> L3 hashes & parent-links -> L4 append
    const appendedBlock = await LedgerEngine.appendStageBlock(batch.id, stagePayload);

    const isComplete = nextStageIndex >= 5;
    LedgerEngine.updateBatchProfile(batch.id, {
      stageCount: nextStageIndex,
      status: isComplete ? "retail" : "transit",
      statusLabel: isComplete ? "Available on Shelf" : `In Transit (Stage ${nextStageIndex}/5)`
    });

    playBlockSound();
    updateHeaderLedgerPill();
    renderAdvanceBatchList();
    renderSampleBatches();

    showToast(`Stage ${nextStageIndex}/5 transitioned & sealed as Block #${appendedBlock.index}!`);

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
    renderProduceHero(found, integrity);
    renderStepper(found);
    renderChainTimeline(found);
    renderRouteMap(found);
    renderFarmerStory(found);
    renderPrintableLabel(found);
    renderSampleBatches();
    updateHeaderLedgerPill();
    fetchWeeklyWeatherForBatch(found);
    document.dispatchEvent(new CustomEvent("agritrace:batch-traced", { detail: { batch: found, integrity } }));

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
    const batches = LedgerEngine.getAllBatches();
    syncText.textContent = `Agribase • ${batches.length} Batches`;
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
    const camStatus = document.getElementById("scanner-camera-status");
    if (camStatus) {
      camStatus.textContent = "Starting camera — point at any batch QR label...";
      camStatus.style.color = "";
    }
    modalCameraScanner.classList.add("open");
    try {
      const video = document.getElementById("scanner-video");
      await state.scanner.startCamera(video);
      if (camStatus) camStatus.textContent = "Live camera active — hold QR code steady inside frame.";
    } catch (err) {
      const msg = err.message || "Could not access webcam camera.";
      if (camStatus) {
        camStatus.textContent = `Camera unavailable (${msg}). Use Upload QR Image Instead.`;
        camStatus.style.color = "#dc2626";
      }
      showToast(msg, "alert");
    }
  });

  function closeScannerModal() {
    state.scanner.stopCamera();
    modalCameraScanner.classList.remove("open");
  }

  btnCloseScannerModal.addEventListener("click", closeScannerModal);
  btnModalStopCamera.addEventListener("click", closeScannerModal);

  const btnModalUploadQr = document.getElementById("btn-modal-upload-qr");
  if (btnModalUploadQr) {
    btnModalUploadQr.addEventListener("click", () => {
      closeScannerModal();
      qrFileInput.click();
    });
  }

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
      showToast("Please enter a Batch ID (e.g. AGRI-2026-HIM-1041) or scan a QR tag", "alert");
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
      const card = document.createElement("div");
      card.className = `sample-batch-card ${batch.id === state.currentBatchId ? "active-selected" : ""}`;
      card.innerHTML = `
        <img class="sample-batch-thumb" src="${batch.image}" alt="${batch.name}">
        <div class="sample-batch-info">
          <h4>${batch.name}</h4>
          <p>${batch.id}</p>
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
     R3 Rendering: Integrity Banner, Hero, Stepper, Timeline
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
          <strong>Verified Authentic • Chain Intact</strong>
          <span>${integrity.verifiedCount} of ${integrity.blockCount} supply-chain checkpoints verified <button type="button" class="inline-link-btn" onclick="window.AgriController.openSettingsModal('blocks')">View hashes in Settings</button></span>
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
          <div class="block-links">
            <span class="stage-badge badge-completed" style="text-transform: none;">Checkpoint #${stage.stageIndex} Sealed</span>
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
     Interactive Supply Route Map
     ========================================================================== */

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
    document.getElementById("label-mini-hash").textContent = "SHA-256 Chain Sealed";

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
    const srcEl = document.querySelector("#printable-qr-code-canvas canvas") || document.querySelector("#printable-qr-code-canvas img");
    if (srcEl) {
      const exportSize = 320;
      const pad = 24;
      const outCanvas = document.createElement("canvas");
      outCanvas.width = exportSize;
      outCanvas.height = exportSize;
      const ctx = outCanvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, exportSize, exportSize);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(srcEl, pad, pad, exportSize - pad * 2, exportSize - pad * 2);

      const link = document.createElement("a");
      link.download = `QR-LABEL-${state.currentBatchId}.png`;
      link.href = outCanvas.toDataURL("image/png");
      link.click();
      showToast("High-res scannable QR code downloaded!");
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
        b.farmer.location.toLowerCase().includes(q) ||
        (b.region && b.region.toLowerCase().includes(q))
      );
    });

    const countBadge = document.getElementById("directory-count-badge");
    if (countBadge) {
      countBadge.textContent = `Showing ${filtered.length} of ${batches.length} Agribase Entries`;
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
      const row = document.createElement("div");
      row.className = "directory-row-item";
      row.innerHTML = `
        <div class="dir-col-produce">
          <img src="${batch.image}" alt="${batch.name}" class="dir-produce-thumb">
          <div class="dir-produce-text">
            <h4>${batch.name}</h4>
            <p>${batch.variety} • <span class="cert-tag" style="font-size: 0.65rem; padding: 2px 6px;">${batch.category}</span>${batch.region ? ` <span class="stage-badge badge-pending" style="font-size: 0.62rem; padding: 1px 6px;">${batch.region}</span>` : ""}</p>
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
          <span style="font-size: 0.7rem; color: var(--emerald-400); font-weight: 600;">
            ${batch.stages.length}/5 Checkpoints Verified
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
      storeLoc: "Hiranandani Gardens, Powai, Mumbai"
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
      storeLoc: "Vasant Vihar, New Delhi 110057"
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
      storeLoc: "4th Block, Koramangala, Bengaluru"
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
        mintMode: document.getElementById("form-mint-mode")?.value
      });

      if (!validation.valid) {
        showToast(validation.errors[0], "alert");
        return;
      }

      const v = validation.data;
      const batchId = generateBatchId(v.farmLoc, v.harvestDate);
      const today = new Date().toISOString().split("T")[0];

      const harvestD = new Date(v.harvestDate);
      const dates = {
        packhouseD: new Date(harvestD.getTime() + 1 * 86400000).toISOString().split("T")[0],
        hubD: new Date(harvestD.getTime() + 2 * 86400000).toISOString().split("T")[0],
        transitD: new Date(harvestD.getTime() + 2.5 * 86400000).toISOString().split("T")[0],
        storeD: today
      };

      const stageCountToMint = v.mintMode === "stage1" ? 1 : 5;
      const stagesToMint = [];
      for (let i = 1; i <= stageCountToMint; i++) {
        stagesToMint.push(buildStageRecord(i, v, dates));
      }

      const newProfile = {
        id: batchId,
        name: v.name,
        variety: v.variety,
        category: v.category,
        region: "Pan-India",
        grade: "Grade A+ Certified Organic",
        badge: stageCountToMint === 5 ? "In-Store Verified Produce" : "Harvested (Stage 1/5)",
        image: v.image,
        status: stageCountToMint === 5 ? "retail" : "transit",
        statusLabel: stageCountToMint === 5 ? "Available on Shelf" : "Harvested (Stage 1/5)",
        trustScore: 99.9,
        harvestDate: v.harvestDate,
        expiryDate: new Date(Date.now() + 12 * 86400000).toISOString().split("T")[0],
        packaging: "Food-Grade Eco Pack",
        carbonSavings: "-22% CO₂ vs National Avg",
        waterSaved: "340 Liters",
        farmer: {
          name: v.farmer,
          role: "Lead Grower & Agronomist",
          farm: v.farm,
          location: v.farmLoc,
          coordinates: "20.5937° N, 78.9629° E",
          experience: "Certified Organic Agriculturist",
          quote: `Sustainably cultivated and hand-picked with care at ${v.farm}.`,
          tipCount: 1
        },
        specs: {
          weightPerUnit: "Standard Retail Pack",
          pesticideDetection: "0.00 ppm Organic Pass",
          ripenessWindow: "Peak Freshness"
        },
        qrPayload: batchId,
        createdAtMs: Date.now()
      };

      // W3: Append request -> L3 SHA-256 hashing & parent-hash linking -> L4 append-only store
      const mintedBatch = await LedgerEngine.mintBatch(newProfile, stagesToMint);

      playBlockSound();
      showToast(`Minted ${mintedBatch.id} (${stageCountToMint} block(s) sealed in Agribase)!`);

      renderAdvanceBatchList();
      renderSampleBatches();
      renderDirectoryBatches();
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
          await advanceBatchStage(batch.id, { facility, location });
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
      merkleEl.textContent = "SHA-256 Sealed";
      merkleEl.title = report.merkleRoot;
    }

    blocks.forEach((blk, idx) => {
      const check = report.blockResults[idx] || { valid: false };
      const isGenesis = blk.index === 0 || blk.type === "GENESIS";
      const batch = batchesById[blk.batchId];
      const blockCard = document.createElement("div");
      blockCard.className = "glass-panel";
      blockCard.style.padding = "16px";
      blockCard.style.borderLeft = check.valid
        ? isGenesis
          ? "4px solid var(--cyan-400)"
          : "4px solid var(--emerald-400)"
        : "4px solid #ef4444";

      blockCard.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 6px;">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <span class="stage-badge ${isGenesis ? "badge-active" : "badge-completed"}">
              ${isGenesis ? "Genesis Record" : `Checkpoint #${blk.index} • Stage ${blk.stageIndex}`}
            </span>
            <span style="font-weight: 700; font-size: 1rem;">
              ${isGenesis ? blk.data.title : batch ? batch.name : blk.batchId}
            </span>
            ${!isGenesis ? `<span style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--amber-400);">${blk.batchId}</span>` : ""}
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="stage-badge ${check.valid ? "badge-completed" : "badge-danger"}">
              ${check.valid ? "Verified ✓" : "TAMPER DETECTED"}
            </span>
            <span style="font-size: 0.78rem; color: var(--text-muted);">${blk.data?.date || blk.timestamp.slice(0, 10)}</span>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 0.84rem; color: var(--text-secondary);">
          <span>${isGenesis ? `${blk.data.protocol}` : `${blk.data.title} • <strong>${blk.data.facility}</strong>`}</span>
          <button type="button" class="inline-link-btn" onclick="window.AgriController.openSettingsModal('blocks')">Inspect Hash in Settings</button>
        </div>
      `;

      blocksList.appendChild(blockCard);
    });
  }

  /* ==========================================================================
     Weekly Weather Report (Fetched live every page load via Open-Meteo)
     ========================================================================== */
  const WEATHER_DEFAULT = { lat: 31.5892, lon: 78.475, label: "Kinnaur, Himachal Pradesh" };
  let activeWeatherLocation = { ...WEATHER_DEFAULT };

  function parseFarmCoords(coordStr) {
    if (!coordStr || typeof coordStr !== "string") return null;
    const match = coordStr.match(/([\d.]+)\s*°?\s*([NS])?,\s*([\d.]+)\s*°?\s*([EW])?/i);
    if (!match) return null;
    let lat = parseFloat(match[1]);
    let lon = parseFloat(match[3]);
    if (match[2] && match[2].toUpperCase() === "S") lat = -lat;
    if (match[4] && match[4].toUpperCase() === "W") lon = -lon;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return { lat, lon };
  }

  function decodeWmoWeather(code) {
    if (code === 0) return { icon: "☀️", label: "Sunny" };
    if (code <= 3) return { icon: "⛅", label: "Partly Cloudy" };
    if (code === 45 || code === 48) return { icon: "🌫️", label: "Misty" };
    if (code >= 51 && code <= 67) return { icon: "🌦️", label: "Light Rain" };
    if (code >= 71 && code <= 77) return { icon: "❄️", label: "Frost/Snow" };
    if (code >= 80 && code <= 82) return { icon: "🌧️", label: "Showers" };
    if (code >= 95) return { icon: "⛈️", label: "Thunder" };
    return { icon: "🌤️", label: "Clear" };
  }

  function buildOfflineWeeklyEstimate() {
    const days = [];
    const base = new Date();
    const patterns = [
      { code: 0, max: 32, min: 22, rain: 5 },
      { code: 1, max: 31, min: 21, rain: 10 },
      { code: 2, max: 30, min: 21, rain: 20 },
      { code: 0, max: 32, min: 22, rain: 5 },
      { code: 61, max: 29, min: 20, rain: 45 },
      { code: 1, max: 31, min: 21, rain: 15 },
      { code: 0, max: 33, min: 22, rain: 5 }
    ];
    for (let i = 0; i < 7; i++) {
      const d = new Date(base.getTime() + i * 86400000);
      const p = patterns[i];
      days.push({
        date: d.toISOString().split("T")[0],
        code: p.code,
        max: p.max,
        min: p.min,
        rain: p.rain
      });
    }
    return days;
  }

  function renderWeeklyWeather(days, locationLabel, isLive) {
    const grid = document.getElementById("weekly-weather-grid");
    const titleEl = document.getElementById("weather-location-title");
    const subEl = document.getElementById("weather-status-subtitle");
    const badgeEl = document.getElementById("weather-source-badge");
    if (!grid) return;

    if (titleEl) titleEl.textContent = `7-Day Farm Weather • ${locationLabel}`;
    const nowTime = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
    if (subEl) {
      subEl.textContent = isLive
        ? `Live 7-day agricultural forecast • Updated ${nowTime} IST`
        : `Offline regional estimate (network unavailable) • ${nowTime}`;
    }
    if (badgeEl) {
      badgeEl.textContent = isLive ? "Live Forecast" : "Offline Mode";
      badgeEl.className = `stage-badge ${isLive ? "badge-completed" : "badge-active"}`;
    }

    grid.innerHTML = days
      .map((day, idx) => {
        const dt = new Date(day.date + "T00:00:00");
        const dayName = idx === 0 ? "Today" : dt.toLocaleDateString("en-IN", { weekday: "short" });
        const shortDate = dt.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
        const info = decodeWmoWeather(day.code);
        return `
          <div class="weather-day-card ${idx === 0 ? "today" : ""}">
            <div class="weather-day-name">${dayName} <span class="weather-day-date">${shortDate}</span></div>
            <div class="weather-day-icon" title="${info.label}">${info.icon}</div>
            <div class="weather-day-temps"><strong>${Math.round(day.max)}°</strong> / ${Math.round(day.min)}°C</div>
            <div class="weather-day-meta">${info.label} • 💧${day.rain}%</div>
          </div>
        `;
      })
      .join("");
  }

  async function fetchWeeklyWeather(lat, lon, label) {
    activeWeatherLocation = { lat, lon, label };
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=7&_t=${Date.now()}`;
    try {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
      const resp = await fetch(url, {
        cache: "no-store",
        signal: controller ? controller.signal : undefined
      });
      if (timer) clearTimeout(timer);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      if (!json.daily || !Array.isArray(json.daily.time)) throw new Error("Invalid weather payload");

      const days = json.daily.time.map((dateStr, i) => ({
        date: dateStr,
        code: json.daily.weather_code[i] ?? 0,
        max: json.daily.temperature_2m_max[i] ?? 30,
        min: json.daily.temperature_2m_min[i] ?? 20,
        rain: json.daily.precipitation_probability_max?.[i] ?? 0
      }));
      state.latestWeather = { live: true, label, days };
      renderWeeklyWeather(days, label, true);
      return { live: true, days };
    } catch (e) {
      const fallbackDays = buildOfflineWeeklyEstimate();
      state.latestWeather = { live: false, label, days: fallbackDays };
      renderWeeklyWeather(fallbackDays, label, false);
      return { live: false, days: fallbackDays };
    }
  }

  function fetchWeeklyWeatherForBatch(batch) {
    if (!batch || !batch.farmer) return;
    const parsed = parseFarmCoords(batch.farmer.coordinates);
    if (parsed) {
      return fetchWeeklyWeather(parsed.lat, parsed.lon, batch.farmer.location || batch.farmer.farm);
    }
    return fetchWeeklyWeather(WEATHER_DEFAULT.lat, WEATHER_DEFAULT.lon, batch.farmer.location || WEATHER_DEFAULT.label);
  }

  const btnRefreshWeather = document.getElementById("btn-refresh-weather");
  if (btnRefreshWeather) {
    btnRefreshWeather.addEventListener("click", () => {
      fetchWeeklyWeather(activeWeatherLocation.lat, activeWeatherLocation.lon, activeWeatherLocation.label);
      showToast("Refreshing 7-day farm weather...");
    });
  }

  /* ==========================================================================
     Settings, Database & Hashes Inspector Modal
     ========================================================================== */
  const modalSettings = document.getElementById("modal-settings");
  const btnSettingsModal = document.getElementById("btn-settings-modal");
  const btnCloseSettingsModal = document.getElementById("btn-close-settings-modal");
  const settingsTabBlocks = document.getElementById("settings-tab-blocks");
  const settingsTabBatches = document.getElementById("settings-tab-batches");
  let activeSettingsTab = "blocks";

  async function renderSettingsInspector() {
    const container = document.getElementById("settings-inspector-content");
    if (!container) return;

    const blocks = LedgerEngine.getAllBlocks();
    const batches = LedgerEngine.getAllBatches();
    const report = await LedgerEngine.verifyFullLedger();

    const blocksEl = document.getElementById("settings-total-blocks");
    const batchesEl = document.getElementById("settings-total-batches");
    const statusEl = document.getElementById("settings-chain-status");
    const merkleEl = document.getElementById("settings-merkle-root");

    if (blocksEl) blocksEl.textContent = `${blocks.length} (0..${Math.max(0, blocks.length - 1)})`;
    if (batchesEl) batchesEl.textContent = `${batches.length}`;
    if (statusEl) {
      statusEl.textContent = report.valid ? "100% Intact" : `Broken @ #${report.brokenIndex}`;
      statusEl.style.color = report.valid ? "var(--emerald-400)" : "#dc2626";
    }
    if (merkleEl) {
      merkleEl.textContent = report.merkleRoot ? `${report.merkleRoot.slice(0, 14)}...` : "N/A";
      merkleEl.title = report.merkleRoot || "";
    }

    if (activeSettingsTab === "blocks") {
      container.innerHTML = blocks
        .map((blk, idx) => {
          const check = report.blockResults[idx] || { valid: false };
          const isGenesis = blk.index === 0 || blk.type === "GENESIS";
          return `
            <div class="inspector-item-card">
              <div class="inspector-item-top">
                <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                  <span class="stage-badge ${isGenesis ? "badge-active" : "badge-completed"}">
                    ${isGenesis ? "Block 0 • Genesis" : `Block ${blk.index} • Stage ${blk.stageIndex}`}
                  </span>
                  <strong>${isGenesis ? blk.data.title : blk.batchId}</strong>
                </div>
                <span class="stage-badge ${check.valid ? "badge-completed" : "badge-danger"}">
                  ${check.valid ? "Recompute: Valid" : "Tamper Detected"}
                </span>
              </div>
              <div class="inspector-meta-line">${isGenesis ? blk.data.protocol : `${blk.data.title} • ${blk.data.facility}`}</div>
              <div class="inspector-hash-rows">
                <div class="inspector-hash-row">
                  <span class="hash-key">h = SHA256(B${blk.index}):</span>
                  <code class="mono-hash">${blk.hash}</code>
                </div>
                <div class="inspector-hash-row">
                  <span class="hash-key">prev = h(parent):</span>
                  <code class="mono-hash">${blk.prevHash}</code>
                </div>
                ${
                  !isGenesis
                    ? `<div class="inspector-hash-row"><span class="hash-key">stagePrevHash:</span><code class="mono-hash">${blk.stagePrevHash}</code></div>`
                    : ""
                }
              </div>
            </div>
          `;
        })
        .join("");
    } else {
      container.innerHTML = batches
        .map((b) => {
          return `
            <div class="inspector-item-card">
              <div class="inspector-item-top">
                <div>
                  <strong>${b.name}</strong>
                  <span class="mono-hash" style="margin-left: 6px;">${b.id}</span>
                </div>
                <span class="stage-badge ${b.status === "retail" ? "badge-completed" : "badge-active"}">${b.statusLabel}</span>
              </div>
              <div class="inspector-meta-line">
                Category: <strong>${b.category}</strong> • Region: <strong>${b.region || "India"}</strong> • Farm: <strong>${b.farmer.farm}</strong> (${b.farmer.location}) • Stages Sealed: <strong>${b.stages.length}/5</strong>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  async function openSettingsModal(tab = "blocks") {
    activeSettingsTab = tab;
    if (settingsTabBlocks && settingsTabBatches) {
      settingsTabBlocks.classList.toggle("active", tab === "blocks");
      settingsTabBatches.classList.toggle("active", tab === "batches");
    }
    await renderSettingsInspector();
    if (modalSettings) modalSettings.classList.add("open");
  }

  if (btnSettingsModal) {
    btnSettingsModal.addEventListener("click", () => openSettingsModal(activeSettingsTab));
  }
  if (btnCloseSettingsModal) {
    btnCloseSettingsModal.addEventListener("click", () => modalSettings.classList.remove("open"));
  }
  if (settingsTabBlocks) {
    settingsTabBlocks.addEventListener("click", () => openSettingsModal("blocks"));
  }
  if (settingsTabBatches) {
    settingsTabBatches.addEventListener("click", () => openSettingsModal("batches"));
  }

  const btnSettingsTheme = document.getElementById("btn-settings-theme");
  if (btnSettingsTheme && btnThemeToggle) {
    btnSettingsTheme.addEventListener("click", () => btnThemeToggle.click());
  }

  const btnSettingsReverify = document.getElementById("btn-settings-reverify");
  if (btnSettingsReverify) {
    btnSettingsReverify.addEventListener("click", async () => {
      const report = await LedgerEngine.verifyFullLedger();
      await renderSettingsInspector();
      playBlockSound();
      showToast(
        report.valid
          ? `Recompute & Compare passed: ${report.verifiedCount}/${report.totalBlocks} blocks verified!`
          : `Integrity mismatch at Block #${report.brokenIndex}`,
        report.valid ? "success" : "alert"
      );
    });
  }

  const btnSettingsExportJson = document.getElementById("btn-settings-export-json");
  if (btnSettingsExportJson) {
    btnSettingsExportJson.addEventListener("click", () => {
      const exportData = {
        database: "Agribase",
        exportedAt: new Date().toISOString(),
        blocks: LedgerEngine.getAllBlocks(),
        batches: LedgerEngine.getAllBatches()
      };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "agribase-database.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Exported Agribase database JSON!");
    });
  }

  const btnSettingsResetDb = document.getElementById("btn-settings-reset-db");
  if (btnSettingsResetDb) {
    btnSettingsResetDb.addEventListener("click", async () => {
      LedgerStore.resetForTest();
      await seedInitialLedgerIfEmpty();
      await updateHeaderLedgerPill();
      renderSampleBatches();
      renderDirectoryBatches();
      renderAdvanceBatchList();
      await renderLedgerExplorer();
      await renderSettingsInspector();
      showToast("Reset to 10-entry Pan-India Agribase demo!");
    });
  }

  // Expose Controller API for AI Agents & automated verification
  window.AgriController = {
    validateMintInput,
    validateStageTransitionInput,
    extractStateCode,
    generateBatchId,
    advanceBatchStage,
    routeTrace,
    openSettingsModal,
    fetchWeeklyWeather,
    getState: () => ({ ...state, activeWeatherLocation }),
    showToast
  };

  /* ==========================================================================
     Initial App Bootstrap
     ========================================================================== */
  await updateHeaderLedgerPill();
  renderSampleBatches();
  // Fetch live 7-day weekly weather every time the website is loaded
  fetchWeeklyWeather(WEATHER_DEFAULT.lat, WEATHER_DEFAULT.lon, WEATHER_DEFAULT.label);

  const urlParams = new URLSearchParams(window.location.search);
  const paramBatch = urlParams.get("batch");
  if (paramBatch) {
    await routeTrace(paramBatch, { source: "url-param", scroll: false });
  }
});
