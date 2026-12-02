"""
Patch js/app.js:
1. Remove 'Operator: ...' from renderChainTimeline actor-bar
2. Remove 'Operator: <strong>...' from ledger explorer
3. Replace SAMPLE_IN_STORE_PRESETS with simplified presets
4. Replace autofill listener (populate only the new simplified fields)
5. Replace form submit listener (read only simplified fields, build clean stages)
6. Fix renderPrintableLabel to show 'Available in Store' instead of temp range
"""
import re

with open("js/app.js", "r", encoding="utf-8") as f:
    js = f.read()

# 1. Remove actor-name div with operator from chain timeline
old_actor = """        <div class="stage-actor-bar">
          <div class="actor-name">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            Operator: ${stage.operator}
          </div>
          <div class="location-pin">"""
new_actor = """        <div class="stage-actor-bar">
          <div class="location-pin">"""
js = js.replace(old_actor, new_actor)

# 2. Remove 'Operator: <strong>...' from ledger explorer block card
old_ledger_op = "            ${stage.title} &bull; Facility: <strong>${stage.facility}</strong> &bull; Operator: <strong>${stage.operator}</strong>"
js = js.replace(old_ledger_op, "            ${stage.title} &bull; Facility: <strong>${stage.facility}</strong>")

# Also try without html entities (the actual file may use unicode bullets)
old_ledger_op2 = "            ${stage.title} • Facility: <strong>${stage.facility}</strong> • Operator: <strong>${stage.operator}</strong>"
js = js.replace(old_ledger_op2, "            ${stage.title} • Facility: <strong>${stage.facility}</strong>")

# 3. Replace the renderPrintableLabel temperature line
old_temp_label = "    document.getElementById(\"label-temp-range\").textContent = `${batch.temperatureThreshold.min}°C - ${batch.temperatureThreshold.max}°C`;"
new_temp_label = "    document.getElementById(\"label-temp-range\").textContent = \"Available in Store\";"
js = js.replace(old_temp_label, new_temp_label)

# 4. Replace SAMPLE_IN_STORE_PRESETS
old_presets_start = "  const SAMPLE_IN_STORE_PRESETS = ["
old_presets_end = "  ];\n\n  let currentPresetIndex = 0;"
idx_start = js.index(old_presets_start)
idx_end = js.index(old_presets_end) + len(old_presets_end)

new_presets = """  const SAMPLE_IN_STORE_PRESETS = [
    {
      farm: "Sunny Brook Organic Terraces",
      farmLoc: "Devon Organic Valley, UK",
      farmer: "Arthur Pendelton",
      name: "Heirloom Cherry Tomatoes",
      variety: "Sweet SunGold Vine-Ripened",
      category: "Vine Vegetable",
      image: "assets/images/strawberry.jpg",
      storeName: "Artisan Fresh Organic Supermarket",
      storeLoc: "Kensington High Street, London W8"
    },
    {
      farm: "Cascade Crest Highland Orchards",
      farmLoc: "Yakima Valley, Washington, USA",
      farmer: "David Miller",
      name: "Crisp Washington Fuji Apples",
      variety: "Highland Late Harvest Honey-Crisp",
      category: "Orchard Fruit",
      image: "assets/images/mango.jpg",
      storeName: "Whole Harvest Artisan Market",
      storeLoc: "450 Market Street, San Francisco, CA"
    },
    {
      farm: "SkyHarvest Vertical Hydroponic Greenhouse",
      farmLoc: "Kent Sustainable Bio-Park, UK",
      farmer: "Elena Wood",
      name: "Hydroponic Butterhead Lettuce",
      variety: "Zero-Pesticide Clean Crisphead",
      category: "Leafy Greens",
      image: "assets/images/lettuce.jpg",
      storeName: "GreenGrocer Premier Food Hall",
      storeLoc: "Covent Garden Market Hall, London WC2E"
    }
  ];

  let currentPresetIndex = 0;"""
js = js[:idx_start] + new_presets + js[idx_end:]

# 5. Replace autofill click listener content
old_autofill = """      const preset = SAMPLE_IN_STORE_PRESETS[currentPresetIndex % SAMPLE_IN_STORE_PRESETS.length];
      currentPresetIndex++;

      // Crop Info
      document.getElementById("form-name").value = preset.name;
      document.getElementById("form-variety").value = preset.variety;
      document.getElementById("form-category").value = preset.category;
      document.getElementById("form-image-preset").value = preset.image;
      document.getElementById("form-grade").value = preset.grade;
      document.getElementById("form-brix").value = preset.brix;
      document.getElementById("form-soil").value = preset.soil;
      document.getElementById("form-farmer-quote").value = preset.quote;

      // Facility 1: Farm
      document.getElementById("form-farm").value = preset.farm;
      document.getElementById("form-farmer").value = preset.farmer;
      document.getElementById("form-location").value = preset.farmLoc;
      const hDate = new Date(Date.now() - 3 * 86400000).toISOString().split("T")[0];
      document.getElementById("form-harvest-date").value = hDate;

      // Facility 2: Packhouse
      document.getElementById("form-packhouse-name").value = preset.packhouseName;
      document.getElementById("form-packhouse-loc").value = preset.packhouseLoc;
      document.getElementById("form-packhouse-operator").value = preset.packhouseOperator;
      document.getElementById("form-packhouse-notes").value = preset.packhouseNotes;

      // Facility 3: Cold Hub
      document.getElementById("form-cold-hub-name").value = preset.coldHubName;
      document.getElementById("form-cold-hub-loc").value = preset.coldHubLoc;
      document.getElementById("form-cold-hub-temp").value = preset.coldHubTemp;
      document.getElementById("form-cold-hub-operator").value = preset.coldHubOperator;

      // Facility 4: Transit
      document.getElementById("form-transit-carrier").value = preset.transitCarrier;
      document.getElementById("form-transit-route").value = preset.transitRoute;
      document.getElementById("form-transit-temp").value = preset.transitTemp;
      document.getElementById("form-transit-operator").value = preset.transitOperator;

      // Facility 5: Store
      document.getElementById("form-store-name").value = preset.storeName;
      document.getElementById("form-store-loc").value = preset.storeLoc;
      document.getElementById("form-store-shelf").value = preset.storeShelf;
      document.getElementById("form-store-operator").value = preset.storeOperator;

      playBlockSound();
      showToast(`Autofilled "${preset.name}" with complete 5-facility in-store journey!`);"""

new_autofill = """      const preset = SAMPLE_IN_STORE_PRESETS[currentPresetIndex % SAMPLE_IN_STORE_PRESETS.length];
      currentPresetIndex++;

      document.getElementById("form-farm").value = preset.farm;
      document.getElementById("form-location").value = preset.farmLoc;
      document.getElementById("form-farmer").value = preset.farmer;
      const hDate = new Date(Date.now() - 3 * 86400000).toISOString().split("T")[0];
      document.getElementById("form-harvest-date").value = hDate;
      document.getElementById("form-name").value = preset.name;
      document.getElementById("form-variety").value = preset.variety;
      document.getElementById("form-category").value = preset.category;
      document.getElementById("form-image-preset").value = preset.image;
      document.getElementById("form-store-name").value = preset.storeName;
      document.getElementById("form-store-loc").value = preset.storeLoc;

      playBlockSound();
      showToast(`Autofilled "${preset.name}" — ready to mint!`);"""
js = js.replace(old_autofill, new_autofill)

# 6. Replace the entire submit handler body from "Read Facility 1" to end of newBatch object + addBatch call
old_submit = """      // Read Facility 1: Where it was Farmed (Required)
      const farm = document.getElementById("form-farm").value.trim();
      const farmLoc = document.getElementById("form-location").value.trim();

      if (!farm || !farmLoc) {
        showToast("Please specify where the produce was farmed (Farm Name and Farm Location are required).");
        return;
      }

      // Read Crop Details (All optional with intelligent defaults)
      const inputName = document.getElementById("form-name")?.value.trim();
      const name = inputName || `${farm} Farm Fresh Harvest`;
      const inputVariety = document.getElementById("form-variety")?.value.trim();
      const variety = inputVariety || "Heritage Harvest Select";
      const category = document.getElementById("form-category")?.value || "Orchard Fruit";
      const image = document.getElementById("form-image-preset")?.value || "assets/images/mango.jpg";
      const grade = document.getElementById("form-grade")?.value.trim() || "Grade A+ Certified Organic";
      const brix = document.getElementById("form-brix")?.value.trim() || "11.2° Bx";
      const soil = document.getElementById("form-soil")?.value.trim() || "6.5 Loam Soil";
      const quote = document.getElementById("form-farmer-quote")?.value.trim() || `Sustainably cultivated and hand-picked with care at ${farm}.`;

      const farmer = document.getElementById("form-farmer")?.value.trim() || "Local Master Grower & Agronomist";
      const harvestDateVal = document.getElementById("form-harvest-date")?.value || new Date(Date.now() - 3 * 86400000).toISOString().split("T")[0];

      // Read Facility 2: Packhouse (Optional with intelligent defaults)
      const packhouseName = document.getElementById("form-packhouse-name")?.value.trim() || `${farm} Sorting & Processing Hub`;
      const packhouseLoc = document.getElementById("form-packhouse-loc")?.value.trim() || farmLoc;
      const packhouseOperator = document.getElementById("form-packhouse-operator")?.value.trim() || "Chief Food Safety Inspector";
      const packhouseNotes = document.getElementById("form-packhouse-notes")?.value.trim() || "Ozonated micro-bubble wash, optical NIR sorting & eco-packaging.";

      // Read Facility 3: Cold Storage Hub (Optional with intelligent defaults)
      const coldHubName = document.getElementById("form-cold-hub-name")?.value.trim() || "Regional Fresh Climate Hub #04";
      const coldHubLoc = document.getElementById("form-cold-hub-loc")?.value.trim() || `${farmLoc} Inland Logistics Center`;
      const coldHubTemp = document.getElementById("form-cold-hub-temp")?.value.trim() || "4.2°C";
      const coldHubOperator = document.getElementById("form-cold-hub-operator")?.value.trim() || "Automated Climate Gateway Node";

      // Read Facility 4: Refrigerated Transit (Optional with intelligent defaults)
      const transitCarrier = document.getElementById("form-transit-carrier")?.value.trim() || "GreenLine Eco-Reefer Freight Fleet";
      const transitRoute = document.getElementById("form-transit-route")?.value.trim() || `Interstate Freight Corridor: ${farmLoc} to Central Retail Market`;
      const transitTemp = document.getElementById("form-transit-temp")?.value.trim() || "4.5°C";
      const transitOperator = document.getElementById("form-transit-operator")?.value.trim() || "Temperature-Controlled Logistics Lead";

      // Read Facility 5: Destination Supermarket (Optional with intelligent defaults)
      const storeName = document.getElementById("form-store-name")?.value.trim() || "Artisan Fresh Organic Supermarket";
      const storeLoc = document.getElementById("form-store-loc")?.value.trim() || "Kensington High Street, London W8 5SA";
      const storeShelf = document.getElementById("form-store-shelf")?.value.trim() || "Aisle 1 - Organic Fresh Produce Island #B-3";
      const storeOperator = document.getElementById("form-store-operator")?.value.trim() || "Markus Davies (Department Manager)";

      // Generate Unique Batch ID
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const codePrefix = name.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || "CRV";
      const batchId = `AGRI-2026-${codePrefix}-${randomSuffix}`;
      const today = new Date().toISOString().split("T")[0];

      // Sequential chronological dates across the journey
      const harvestD = new Date(harvestDateVal);
      const packhouseD = new Date(harvestD.getTime() + 1 * 86400000).toISOString().split("T")[0];
      const coldHubD = new Date(harvestD.getTime() + 2 * 86400000).toISOString().split("T")[0];
      const transitD = new Date(harvestD.getTime() + 2.5 * 86400000).toISOString().split("T")[0];
      const storeD = today;

      // 1. Genesis Block: Farm Harvest
      const block1 = await LedgerEngine.createBlock(
        batchId,
        1,
        "Farm Cultivation & Harvest",
        farm,
        farmer,
        "0x0000000000000000000000000000000000000000000000000000000000000000",
        { brix, soil, farmLoc, harvestDate: harvestDateVal }
      );

      // 2. Block 2: Packhouse QA & Washing
      const block2 = await LedgerEngine.createBlock(
        batchId,
        2,
        "Packhouse QA & Ozonated Washing",
        packhouseName,
        packhouseOperator,
        block1.blockHash,
        { packhouseLoc, packhouseNotes, date: packhouseD }
      );

      // 3. Block 3: Cold Storage Hub
      const block3 = await LedgerEngine.createBlock(
        batchId,
        3,
        "Smart Cold Storage & IoT Hub",
        coldHubName,
        coldHubOperator,
        block2.blockHash,
        { coldHubLoc, temp: coldHubTemp, date: coldHubD }
      );

      // 4. Block 4: Refrigerated Freight Transit
      const block4 = await LedgerEngine.createBlock(
        batchId,
        4,
        "Refrigerated Freight & Transit",
        transitCarrier,
        transitOperator,
        block3.blockHash,
        { transitRoute, temp: transitTemp, date: transitD }
      );

      // 5. Block 5: Retail Supermarket Shelf (Where Scanned)
      const block5 = await LedgerEngine.createBlock(
        batchId,
        5,
        "Retail Freshness Shelf (Store)",
        storeName,
        storeOperator,
        block4.blockHash,
        { storeLoc, storeShelf, date: storeD }
      );

      const newBatch = {
        id: batchId,
        name,
        variety,
        category,
        grade,
        badge: "In-Store Verified Produce",
        image,
        status: "retail",
        statusLabel: "Available on Store Shelf",
        trustScore: 99.9,
        harvestDate: harvestDateVal,
        expiryDate: new Date(Date.now() + 12 * 86400000).toISOString().split("T")[0],
        packaging: "Compostable Certified Punnet",
        carbonSavings: "-22% CO₂ vs Global Supply Average",
        waterSaved: "340 Liters",
        farmer: {
          name: farmer,
          role: "Lead Grower & Agronomist",
          farm,
          location: farmLoc,
          coordinates: "51.5074° N, 0.1278° W",
          experience: "Certified Organic Agriculturist",
          quote,
          tipCount: 1
        },
        specs: {
          brixSweetness: brix,
          weightPerUnit: "Standard Retail Punnet",
          pesticideDetection: "0.00 ppm Organic Pass",
          ripenessWindow: "Peak Freshness (Ready to Eat)"
        },
        qrPayload: batchId,
        temperatureThreshold: { min: 3.5, max: 8.0, unit: "°C" },
        stages: [
          {
            id: "stage-1",
            stageIndex: 1,
            title: "Farm Cultivation & Harvest",
            facility: farm,
            location: farmLoc,
            coords: [51.5074, 0.1278],
            date: harvestDateVal,
            time: "06:30 Sunrise",
            operator: farmer,
            status: "completed",
            badge: "Harvest Verified",
            icon: "sprout",
            metrics: [
              { label: "Cultivation Soil", value: soil, sub: "Tested Loam" },
              { label: "Brix Sweetness", value: brix, sub: "Natural Sweetness" },
              { label: "Quality Grade", value: grade, sub: "Origin Confirmed" },
              { label: "Harvest Method", value: "Hand Picked", sub: "Gentle handling" }
            ],
            notes: `Harvested at ${farm}. ${quote}`,
            certificates: ["Certified Organic Farm Origin", "GlobalGAP Compliance"],
            blockHash: block1.blockHash,
            prevHash: block1.prevHash
          },
          {
            id: "stage-2",
            stageIndex: 2,
            title: "Packhouse QA & Ozonated Washing",
            facility: packhouseName,
            location: packhouseLoc,
            coords: [51.5120, 0.1340],
            date: packhouseD,
            time: "11:15 Morning",
            operator: packhouseOperator,
            status: "completed",
            badge: "QA Pass 100%",
            icon: "check-circle",
            metrics: [
              { label: "Sanitization", value: "Ozonated Wash", sub: "Residue Free" },
              { label: "Sorting Calibration", value: "Optical NIR Scan", sub: "Uniform size & color" },
              { label: "Inspection Status", value: "Pesticide 0.00ppm", sub: "Safety clearance" },
              { label: "Packaging Type", value: "Eco Pulp Punnet", sub: "100% Recyclable" }
            ],
            notes: `${packhouseNotes} Packaging sealed with cryptographic batch label.`,
            certificates: ["ISO 22000 Food Safety", "HACCP Certified Facility"],
            blockHash: block2.blockHash,
            prevHash: block2.prevHash
          },
          {
            id: "stage-3",
            stageIndex: 3,
            title: "Smart Cold Storage & IoT Hub",
            facility: coldHubName,
            location: coldHubLoc,
            coords: [51.5200, 0.1400],
            date: coldHubD,
            time: "18:45 Evening",
            operator: coldHubOperator,
            status: "completed",
            badge: "Temp Maintained",
            icon: "thermometer",
            metrics: [
              { label: "Chamber Temp", value: coldHubTemp, sub: "Controlled climate" },
              { label: "Relative Humidity", value: "90% RH", sub: "Moisture lock" },
              { label: "Ethylene Level", value: "< 0.05 ppm", sub: "Catalytic scrub" },
              { label: "Telemetry Node", value: "Active IoT", sub: "100% packet uptime" }
            ],
            notes: `Stored in automated climate-controlled chamber at ${coldHubName}. Zero temperature breaches detected.`,
            certificates: ["GDP Cold Chain Compliance", "IoT Gateway Audited"],
            blockHash: block3.blockHash,
            prevHash: block3.prevHash
          },
          {
            id: "stage-4",
            stageIndex: 4,
            title: "Refrigerated Freight & Transit",
            facility: transitCarrier,
            location: transitRoute,
            coords: [51.5300, 0.1500],
            date: transitD,
            time: "07:20 Morning",
            operator: transitOperator,
            status: "completed",
            badge: "Reefer Verified",
            icon: "truck",
            metrics: [
              { label: "Transit Temp", value: transitTemp, sub: "Reefer active" },
              { label: "Corridor Route", value: transitRoute, sub: "GPS monitored" },
              { label: "Tamper Seal", value: "SEAL-INTACT", sub: "Cryptographic lock" },
              { label: "Transit Health", value: "Optimal Freshness", sub: "Shock-padded" }
            ],
            notes: `Refrigerated transit via ${transitCarrier} along ${transitRoute}. Cargo seal verified upon store delivery.`,
            certificates: ["Refrigerated Logistics Standard", "Cold Freight Certified"],
            blockHash: block4.blockHash,
            prevHash: block4.prevHash
          },
          {
            id: "stage-5",
            stageIndex: 5,
            title: "Retail Freshness Shelf (Where Scanned)",
            facility: storeName,
            location: storeLoc,
            coords: [51.5014, -0.1919],
            date: storeD,
            time: "09:30 Morning",
            operator: storeOperator,
            status: "completed",
            badge: "Active on Shelf",
            icon: "store",
            metrics: [
              { label: "Store Facility", value: storeName, sub: "Verified Retailer" },
              { label: "Store Location", value: storeLoc, sub: "Market address" },
              { label: "Consumer QR", value: "Active on Display", sub: "Scannable in store" },
              { label: "Freshness Window", value: "Peak Quality", sub: "Ready for consumer" }
            ],
            notes: `Merchandised on store shelf at ${storeName}. Available for consumer purchase and instant QR traceability.`,
            certificates: ["Certified Retail Partner", "Store Freshness Guarantee"],
            blockHash: block5.blockHash,
            prevHash: block5.prevHash
          }
        ],
        telemetryHistory: [
          { time: "Farm Harvest", temp: 8.0, humidity: 88 },
          { time: "Packhouse Wash", temp: 6.2, humidity: 89 },
          { time: "Cold Hub Storage", temp: 4.2, humidity: 90 },
          { time: "Reefer Transit", temp: 4.5, humidity: 89 },
          { time: "Store Delivery", temp: 5.0, humidity: 88 }
        ]
      };"""

new_submit = """      // Read Farm Details (Required)
      const farm = document.getElementById("form-farm").value.trim();
      const farmLoc = document.getElementById("form-location").value.trim();

      if (!farm || !farmLoc) {
        showToast("Please enter where the produce was farmed (Farm Name and Location are required).");
        return;
      }

      // Read remaining fields (all optional with smart defaults)
      const farmer = document.getElementById("form-farmer")?.value.trim() || "Local Master Grower";
      const harvestDateVal = document.getElementById("form-harvest-date")?.value || new Date(Date.now() - 3 * 86400000).toISOString().split("T")[0];

      const inputName = document.getElementById("form-name")?.value.trim();
      const name = inputName || `${farm} Fresh Harvest`;
      const inputVariety = document.getElementById("form-variety")?.value.trim();
      const variety = inputVariety || "Heritage Harvest Select";
      const category = document.getElementById("form-category")?.value || "Orchard Fruit";
      const image = document.getElementById("form-image-preset")?.value || "assets/images/mango.jpg";
      const grade = "Grade A+ Certified Organic";

      const storeName = document.getElementById("form-store-name")?.value.trim() || "Artisan Fresh Organic Supermarket";
      const storeLoc = document.getElementById("form-store-loc")?.value.trim() || "High Street Market";

      // Intelligent defaults for internal stages (not shown in form)
      const packhouseName = `${farm} Processing Hub`;
      const packhouseLoc = farmLoc;
      const coldHubName = "Regional Fresh Distribution Hub";
      const coldHubLoc = `${farmLoc} Logistics Centre`;
      const transitCarrier = "GreenLine Fresh Freight";
      const transitRoute = `${farmLoc} to ${storeLoc}`;

      // Generate Unique Batch ID
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const codePrefix = name.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || "CRV";
      const batchId = `AGRI-2026-${codePrefix}-${randomSuffix}`;
      const today = new Date().toISOString().split("T")[0];

      // Sequential chronological dates
      const harvestD = new Date(harvestDateVal);
      const packhouseD = new Date(harvestD.getTime() + 1 * 86400000).toISOString().split("T")[0];
      const coldHubD = new Date(harvestD.getTime() + 2 * 86400000).toISOString().split("T")[0];
      const transitD = new Date(harvestD.getTime() + 2.5 * 86400000).toISOString().split("T")[0];
      const storeD = today;

      // Create cryptographic blocks
      const block1 = await LedgerEngine.createBlock(
        batchId, 1, "Farm Cultivation & Harvest", farm, farmer,
        "0x0000000000000000000000000000000000000000000000000000000000000000",
        { farmLoc, harvestDate: harvestDateVal }
      );
      const block2 = await LedgerEngine.createBlock(
        batchId, 2, "Packhouse Inspection & Washing", packhouseName, "",
        block1.blockHash, { packhouseLoc, date: packhouseD }
      );
      const block3 = await LedgerEngine.createBlock(
        batchId, 3, "Distribution Hub", coldHubName, "",
        block2.blockHash, { coldHubLoc, date: coldHubD }
      );
      const block4 = await LedgerEngine.createBlock(
        batchId, 4, "Transit to Store", transitCarrier, "",
        block3.blockHash, { transitRoute, date: transitD }
      );
      const block5 = await LedgerEngine.createBlock(
        batchId, 5, "Retail Store Shelf", storeName, "",
        block4.blockHash, { storeLoc, date: storeD }
      );

      const newBatch = {
        id: batchId,
        name,
        variety,
        category,
        grade,
        badge: "In-Store Verified Produce",
        image,
        status: "retail",
        statusLabel: "Available on Store Shelf",
        trustScore: 99.9,
        harvestDate: harvestDateVal,
        expiryDate: new Date(Date.now() + 12 * 86400000).toISOString().split("T")[0],
        packaging: "Compostable Certified Punnet",
        carbonSavings: "-22% CO\u2082 vs Global Average",
        waterSaved: "340 Liters",
        farmer: {
          name: farmer,
          role: "Lead Grower",
          farm,
          location: farmLoc,
          coordinates: "0° N, 0° E",
          experience: "Certified Organic Grower",
          quote: `Sustainably cultivated and hand-picked with care at ${farm}.`,
          tipCount: 1
        },
        specs: {
          weightPerUnit: "Standard Retail Punnet",
          pesticideDetection: "0.00 ppm Organic Pass",
          ripenessWindow: "Peak Freshness (Ready to Eat)"
        },
        qrPayload: batchId,
        stages: [
          {
            id: "stage-1", stageIndex: 1,
            title: "Farm Cultivation & Harvest",
            facility: farm, location: farmLoc,
            date: harvestDateVal, time: "06:30 Sunrise",
            status: "completed", badge: "Harvest Verified",
            metrics: [
              { label: "Origin Farm", value: farm, sub: "Verified source" },
              { label: "Location", value: farmLoc, sub: "Farm region" },
              { label: "Quality Grade", value: grade, sub: "Origin confirmed" },
              { label: "Harvest Method", value: "Hand Picked", sub: "Gentle handling" }
            ],
            notes: `Harvested at ${farm}, ${farmLoc}. Produce certified organic.`,
            certificates: ["Certified Organic Farm Origin", "GlobalGAP Compliance"],
            blockHash: block1.blockHash, prevHash: block1.prevHash
          },
          {
            id: "stage-2", stageIndex: 2,
            title: "Packhouse Inspection & Washing",
            facility: packhouseName, location: packhouseLoc,
            date: packhouseD, time: "11:15 Morning",
            status: "completed", badge: "QA Pass 100%",
            metrics: [
              { label: "Sanitization", value: "Purified Water Wash", sub: "Residue free" },
              { label: "Sorting", value: "Optical Grade Scan", sub: "Uniform quality" },
              { label: "Inspection", value: "Pesticide 0.00ppm", sub: "Safety clearance" },
              { label: "Packaging", value: "Eco Pulp Punnet", sub: "100% Recyclable" }
            ],
            notes: "Full quality screening cleared. Sealed in eco-friendly protective packaging.",
            certificates: ["ISO 22000 Food Safety", "HACCP Certified Facility"],
            blockHash: block2.blockHash, prevHash: block2.prevHash
          },
          {
            id: "stage-3", stageIndex: 3,
            title: "Distribution Hub",
            facility: coldHubName, location: coldHubLoc,
            date: coldHubD, time: "18:45 Evening",
            status: "completed", badge: "Staged & Verified",
            metrics: [
              { label: "Hub", value: coldHubName, sub: "Regional logistics" },
              { label: "Inspection", value: "Passed", sub: "Crate seals intact" },
              { label: "Freshness", value: "Maintained", sub: "Quality locked" },
              { label: "Security", value: "Tamper-free", sub: "Cryptographic seal" }
            ],
            notes: "Consignment staged and audited at regional distribution hub. Packaging verified intact.",
            certificates: ["Safe Food Logistics Standard"],
            blockHash: block3.blockHash, prevHash: block3.prevHash
          },
          {
            id: "stage-4", stageIndex: 4,
            title: "Transit to Store",
            facility: transitCarrier, location: transitRoute,
            date: transitD, time: "07:20 Morning",
            status: "completed", badge: "Transit Verified",
            metrics: [
              { label: "Carrier", value: transitCarrier, sub: "Verified fleet" },
              { label: "Route", value: transitRoute, sub: "Direct delivery" },
              { label: "Tamper Seal", value: "Intact", sub: "Unbroken" },
              { label: "Freshness", value: "Optimal", sub: "On-time delivery" }
            ],
            notes: `Direct express delivery to ${storeName}. Seals verified unbroken upon retail arrival.`,
            certificates: ["Certified Freight Standard"],
            blockHash: block4.blockHash, prevHash: block4.prevHash
          },
          {
            id: "stage-5", stageIndex: 5,
            title: "Retail Store Shelf",
            facility: storeName, location: storeLoc,
            date: storeD, time: "09:30 Morning",
            status: "completed", badge: "Available on Shelf",
            metrics: [
              { label: "Store", value: storeName, sub: "Verified retailer" },
              { label: "Location", value: storeLoc, sub: "Market address" },
              { label: "Consumer QR", value: "Active", sub: "Scannable in store" },
              { label: "Freshness", value: "Peak Quality", sub: "Ready for purchase" }
            ],
            notes: `Available on supermarket shelf at ${storeName}. Scan QR to view full provenance.`,
            certificates: ["Certified Retail Partner", "Store Freshness Guarantee"],
            blockHash: block5.blockHash, prevHash: block5.prevHash
          }
        ]
      };"""

js = js.replace(old_submit, new_submit)

with open("js/app.js", "w", encoding="utf-8") as f:
    f.write(js)

print("Done patching app.js")

# Verify key changes
checks = {
    "Operator removed from actor-bar": "Operator: ${stage.operator}" not in js,
    "Operator removed from ledger": ("Operator: <strong>${stage.operator}" not in js),
    "temperatureThreshold removed from label": "temperatureThreshold.min" not in js,
    "Available in Store label": '"Available in Store"' in js,
    "Simplified presets": '"farm": "Sunny Brook' not in js and "farm: \"Sunny Brook" in js,
    "Old autofill fields gone": "form-packhouse-name" not in js,
    "Old submit fields gone": "form-cold-hub-name" not in js,
    "New simple autofill present": "form-store-loc" in js,
}
for k, v in checks.items():
    print(f"  {'OK' if v else 'FAIL'}  {k}")
