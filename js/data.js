/**
 * AgriTrace 360 - Indian Farm Produce Seed Catalog & Ledger Bootstrap
 * Seeds initial Indian produce batches into the L4 Append-Only Ledger Store via L3 LedgerEngine.
 */

const DEFAULT_BATCHES = [
  {
    id: "AGRI-2026-MNG-9842",
    name: "Ratnagiri Alphonso Mangoes",
    variety: "GI-Tagged Organic Hapus",
    category: "Fruits",
    grade: "Grade A+ Export Select",
    badge: "GI Tagged Organic",
    image: "assets/images/mango.jpg",
    status: "retail",
    statusLabel: "On Shelf • Mumbai",
    trustScore: 99.8,
    harvestDate: "2026-10-23",
    expiryDate: "2026-11-06",
    packaging: "Biodegradable Honeycomb Pulp Box",
    carbonSavings: "-24% CO₂ Direct Farm Corridor",
    waterSaved: "410 Liters",
    temperatureThreshold: { min: 10.0, max: 14.5, unit: "°C" },
    telemetryHistory: [
      { time: "Ratnagiri", temp: 13.8, humidity: 85 },
      { time: "Packhouse", temp: 12.6, humidity: 88 },
      { time: "Vashi Hub", temp: 11.8, humidity: 90 },
      { time: "Reefer", temp: 12.1, humidity: 89 },
      { time: "Bandra Store", temp: 13.2, humidity: 86 }
    ],
    farmer: {
      name: "Rameshwar Patil",
      role: "Lead Grower & Agronomist",
      farm: "Sahyadri Bio-Orchards",
      location: "Ratnagiri, Maharashtra",
      coordinates: "16.9902° N, 73.3120° E",
      experience: "24 Years Organic Cultivation",
      quote: "We hand-pick each Hapus mango at sunrise when the natural sap seal forms. Zero carbide, pure coastal soil.",
      tipCount: 184
    },
    specs: {
      weightPerUnit: "265g ± 15g",
      pesticideDetection: "0.00 ppm (FSSAI Clean)",
      ripenessWindow: "Peak Flavor (Ready to Eat)"
    },
    qrPayload: "AGRI-2026-MNG-9842",
    createdAtMs: 1792713600000,
    stages: [
      {
        id: "stage-1",
        stageIndex: 1,
        title: "Farm Cultivation & Harvest",
        facility: "Sahyadri Bio-Orchards",
        location: "Ratnagiri, Maharashtra, India",
        date: "2026-10-23",
        time: "06:15 IST",
        operator: "Rameshwar Patil",
        status: "completed",
        badge: "Harvest Verified",
        icon: "sprout",
        temperatureC: 13.8,
        humidityPct: 85,
        metrics: [
          { label: "Origin", value: "Ratnagiri, MH", sub: "GI-Tagged Soil" },
          { label: "Harvest Method", value: "Hand-Picked", sub: "Sunrise harvest" }
        ],
        notes: "Hand-picked at sunrise under Konkan coastal climate conditions. Zero artificial ripening.",
        certificates: ["NPOP India Organic", "GI Tag #GI-AP-2018-01"]
      },
      {
        id: "stage-2",
        stageIndex: 2,
        title: "Packhouse Washing & Grading",
        facility: "Ratnagiri Agro-Export Packhouse",
        location: "MIDC Mirjole, Ratnagiri, Maharashtra",
        date: "2026-10-23",
        time: "14:45 IST",
        operator: "QA Inspection Lead",
        status: "completed",
        badge: "FSSAI Pass",
        icon: "check-circle",
        temperatureC: 12.6,
        humidityPct: 88,
        metrics: [
          { label: "Sanitization", value: "Pure Water Wash", sub: "Residue-free" },
          { label: "Packaging", value: "Molded Pulp Box", sub: "100% Recyclable" }
        ],
        notes: "Cleared FSSAI pesticide residue screen (0.00 ppm) and packed in ventilated pulp crates.",
        certificates: ["FSSAI Approved", "APEDA Packhouse"]
      },
      {
        id: "stage-3",
        stageIndex: 3,
        title: "Cold Storage Hub",
        facility: "Vashi APMC Cold Terminal #03",
        location: "Navi Mumbai, Maharashtra",
        date: "2026-10-24",
        time: "03:30 IST",
        operator: "Vashi Cold Node #03",
        status: "completed",
        badge: "Temp Verified",
        icon: "thermometer",
        temperatureC: 11.8,
        humidityPct: 90,
        metrics: [
          { label: "Hub", value: "Vashi APMC Hub", sub: "Navi Mumbai" },
          { label: "Chamber Temp", value: "11.8°C", sub: "Safe 10.0–14.5°C" }
        ],
        notes: "Staged in climate-controlled chamber at Vashi Hub with continuous IoT monitoring.",
        certificates: ["NCCD Cold-Chain Compliant"]
      },
      {
        id: "stage-4",
        stageIndex: 4,
        title: "Refrigerated Transit",
        facility: "Sahyadri Cold-Fleet Express",
        location: "Navi Mumbai to Bandra West",
        date: "2026-10-25",
        time: "16:20 IST",
        operator: "Mumbai Reefer Dispatch",
        status: "completed",
        badge: "Transit Verified",
        icon: "truck",
        temperatureC: 12.1,
        humidityPct: 89,
        metrics: [
          { label: "Route", value: "Express Reefer", sub: "Direct city dispatch" },
          { label: "Transit Temp", value: "12.1°C", sub: "No breach" }
        ],
        notes: "Direct chilled van delivery across Mumbai with tamper seal intact.",
        certificates: ["GPS Reefer Tracked"]
      },
      {
        id: "stage-5",
        stageIndex: 5,
        title: "Store Shelf & Quick-Commerce",
        facility: "FreshMart & Instamart Hub",
        location: "Bandra West, Mumbai 400050",
        date: "2026-10-26",
        time: "10:15 IST",
        operator: "Store Produce Lead",
        status: "completed",
        badge: "Available Now",
        icon: "store",
        temperatureC: 13.2,
        humidityPct: 86,
        metrics: [
          { label: "Store Status", value: "In Stock", sub: "Ready for delivery" },
          { label: "Freshness", value: "Peak Ripeness", sub: "Scan to verify" }
        ],
        notes: "Available on shelf and quick-delivery dark store with scannable batch QR seal.",
        certificates: ["FSSAI Retail Hygiene"]
      }
    ]
  },

  {
    id: "AGRI-2026-LET-4109",
    name: "Nilgiri Hydroponic Lettuce",
    variety: "Ooty Crisp Butterhead",
    category: "Vegetables & Tubers",
    grade: "Grade AA Ultra Pure",
    badge: "95% Less Water",
    image: "assets/images/lettuce.jpg",
    status: "retail",
    statusLabel: "On Shelf • Bengaluru",
    trustScore: 99.9,
    harvestDate: "2026-10-25",
    expiryDate: "2026-11-08",
    packaging: "Recycled Breathable Clamshell",
    carbonSavings: "-38% CO₂ EV Hub Delivery",
    waterSaved: "620 Liters",
    temperatureThreshold: { min: 1.5, max: 5.5, unit: "°C" },
    telemetryHistory: [
      { time: "Coonoor", temp: 5.0, humidity: 92 },
      { time: "Ooty QA", temp: 4.1, humidity: 94 },
      { time: "Coimbatore", temp: 3.4, humidity: 93 },
      { time: "EV Van", temp: 3.8, humidity: 92 },
      { time: "Bengaluru", temp: 4.2, humidity: 91 }
    ],
    farmer: {
      name: "Dr. Kavitha Subramanian",
      role: "Controlled-Environment Agronomist",
      farm: "GreenLeaf Vertical Farms",
      location: "Coonoor, Nilgiris, Tamil Nadu",
      coordinates: "11.3530° N, 76.7959° E",
      experience: "12 Years Hydroponics",
      quote: "Grown in UV-filtered Nilgiri spring water inside clean polyhouses with zero chemical sprays.",
      tipCount: 96
    },
    specs: {
      weightPerUnit: "190g with live root",
      pesticideDetection: "0.00 ppm (Zero Spray)",
      ripenessWindow: "Living Root (Fresh 10+ days)"
    },
    qrPayload: "AGRI-2026-LET-4109",
    createdAtMs: 1792800000000,
    stages: [
      {
        id: "stage-1",
        stageIndex: 1,
        title: "Polyhouse Hydroponic Harvest",
        facility: "GreenLeaf Vertical Farms #02",
        location: "Coonoor, Tamil Nadu",
        date: "2026-10-25",
        time: "05:30 IST",
        operator: "Dr. Kavitha Subramanian",
        status: "completed",
        badge: "Clean Harvest",
        icon: "sprout",
        temperatureC: 5.0,
        humidityPct: 92,
        metrics: [
          { label: "Farm Origin", value: "Nilgiris, TN", sub: "Hill Polyhouse" },
          { label: "Harvest", value: "Root-Intact", sub: "Longer freshness" }
        ],
        notes: "Harvested with live root plug preserved for crispness.",
        certificates: ["IndiaGAP Certified", "Zero-Pesticide Lab Pass"]
      },
      {
        id: "stage-2",
        stageIndex: 2,
        title: "Cleanroom Packaging",
        facility: "Ooty Fresh Pack Suite",
        location: "Coonoor-Ooty Road, Tamil Nadu",
        date: "2026-10-25",
        time: "07:45 IST",
        operator: "Packhouse QA Officer",
        status: "completed",
        badge: "Eco-Sealed",
        icon: "check-circle",
        temperatureC: 4.1,
        humidityPct: 94,
        metrics: [
          { label: "Packaging", value: "Food-Grade Box", sub: "Breathable seal" },
          { label: "Inspection", value: "Passed", sub: "Zero defects" }
        ],
        notes: "Sealed in breathable food-grade clamshell packs.",
        certificates: ["FSSAI Certified"]
      },
      {
        id: "stage-3",
        stageIndex: 3,
        title: "Cold Staging Hub",
        facility: "Coimbatore Agro Cold Hub",
        location: "Coimbatore, Tamil Nadu",
        date: "2026-10-25",
        time: "10:15 IST",
        operator: "Coimbatore Cold Node",
        status: "completed",
        badge: "Chilled Ready",
        icon: "thermometer",
        temperatureC: 3.4,
        humidityPct: 93,
        metrics: [
          { label: "Staging Hub", value: "Coimbatore", sub: "Pre-cooled" },
          { label: "Chamber Temp", value: "3.4°C", sub: "Optimal chill" }
        ],
        notes: "Pre-cooled to 3.4°C before dispatch to Bengaluru.",
        certificates: ["ISO 22000 Cold Hub"]
      },
      {
        id: "stage-4",
        stageIndex: 4,
        title: "Electric Chilled Transit",
        facility: "Deccan EV Cold Courier",
        location: "Coimbatore to Bengaluru",
        date: "2026-10-26",
        time: "05:45 IST",
        operator: "EV Cold Fleet",
        status: "completed",
        badge: "Zero-Emissions",
        icon: "truck",
        temperatureC: 3.8,
        humidityPct: 92,
        metrics: [
          { label: "Transit", value: "EV Reefer Van", sub: "Overnight express" },
          { label: "Transit Temp", value: "3.8°C", sub: "Within 1.5–5.5°C" }
        ],
        notes: "Overnight zero-emission reefer delivery into Bengaluru.",
        certificates: ["Clean Urban Freight"]
      },
      {
        id: "stage-5",
        stageIndex: 5,
        title: "Dark Store & Retail Shelf",
        facility: "Blinkit Fresh Hub — Indiranagar",
        location: "100 Feet Rd, Indiranagar, Bengaluru",
        date: "2026-10-26",
        time: "08:30 IST",
        operator: "Indiranagar Store Lead",
        status: "completed",
        badge: "10-Min Ready",
        icon: "store",
        temperatureC: 4.2,
        humidityPct: 91,
        metrics: [
          { label: "Store Status", value: "Available", sub: "Chilled rack" },
          { label: "Freshness", value: "1 Day Old", sub: "Living root" }
        ],
        notes: "Stocked in Indiranagar quick-commerce chill bay with scannable QR tag.",
        certificates: ["FSSAI Retail Verified"]
      }
    ]
  },

  {
    id: "AGRI-2026-STR-7731",
    name: "Mahabaleshwar Strawberries",
    variety: "Winter Dawn Hill Berry",
    category: "Fruits",
    grade: "Extra Sweet Select",
    badge: "Picked at 6:30 AM",
    image: "assets/images/strawberry.jpg",
    status: "retail",
    statusLabel: "On Shelf • Pune",
    trustScore: 99.7,
    harvestDate: "2026-10-26",
    expiryDate: "2026-11-01",
    packaging: "Ventilated Berry Punnet",
    carbonSavings: "-29% CO₂ Regional Dispatch",
    waterSaved: "280 Liters",
    temperatureThreshold: { min: 1.0, max: 5.0, unit: "°C" },
    telemetryHistory: [
      { time: "Bhilar Farm", temp: 4.8, humidity: 90 },
      { time: "Wai QA", temp: 3.6, humidity: 91 },
      { time: "Chakan Hub", temp: 2.5, humidity: 92 },
      { time: "Express Van", temp: 2.9, humidity: 91 },
      { time: "Pune Store", temp: 3.4, humidity: 89 }
    ],
    farmer: {
      name: "Suresh Bhosale",
      role: "Berry Grower",
      farm: "Sahyadri Berry Meadows",
      location: "Mahabaleshwar, Satara, Maharashtra",
      coordinates: "17.9307° N, 73.6477° E",
      experience: "16 Years Strawberry Cultivation",
      quote: "Cool Sahyadri mist gives Mahabaleshwar berries their natural ruby color and aroma. Picked at dawn.",
      tipCount: 312
    },
    specs: {
      weightPerUnit: "200g Punnet",
      pesticideDetection: "0.00 ppm FSSAI Pass",
      ripenessWindow: "Peak Sweetness (3–4 days)"
    },
    qrPayload: "AGRI-2026-STR-7731",
    createdAtMs: 1792886400000,
    stages: [
      {
        id: "stage-1",
        stageIndex: 1,
        title: "Morning Dew Hand-Harvest",
        facility: "Sahyadri Berry Meadows",
        location: "Bhilar, Mahabaleshwar, Maharashtra",
        date: "2026-10-26",
        time: "06:30 IST",
        operator: "Suresh Bhosale",
        status: "completed",
        badge: "Sunrise Harvest",
        icon: "sprout",
        temperatureC: 4.8,
        humidityPct: 90,
        metrics: [
          { label: "Origin", value: "Mahabaleshwar", sub: "GI Hill Berry" },
          { label: "Harvest", value: "Direct Punnet", sub: "Minimal handling" }
        ],
        notes: "Picked directly into ventilated punnets at sunrise.",
        certificates: ["GI Tag Mahabaleshwar", "India Organic"]
      },
      {
        id: "stage-2",
        stageIndex: 2,
        title: "On-Farm Quality Screening",
        facility: "Wai Berry Packhouse",
        location: "Wai, Satara, Maharashtra",
        date: "2026-10-26",
        time: "08:00 IST",
        operator: "Wai QA Lead",
        status: "completed",
        badge: "Purity Confirmed",
        icon: "check-circle",
        temperatureC: 3.6,
        humidityPct: 91,
        metrics: [
          { label: "Grading", value: "Ruby Grade A", sub: "Zero bruising" },
          { label: "Temp", value: "3.6°C", sub: "Pre-cooled" }
        ],
        notes: "Visual & sweetness inspection cleared.",
        certificates: ["FSSAI Certified"]
      },
      {
        id: "stage-3",
        stageIndex: 3,
        title: "Cold Staging Hub",
        facility: "Pune Chakan Cold Hub",
        location: "Chakan MIDC, Pune",
        date: "2026-10-26",
        time: "10:15 IST",
        operator: "Pune Cold Node",
        status: "completed",
        badge: "Dispatched",
        icon: "thermometer",
        temperatureC: 2.5,
        humidityPct: 92,
        metrics: [
          { label: "Staging", value: "Chakan Hub", sub: "Same-day hub" },
          { label: "Chamber Temp", value: "2.5°C", sub: "Optimal berry chill" }
        ],
        notes: "Sealed in cold chamber for express Pune delivery.",
        certificates: ["Safe Food Logistics"]
      },
      {
        id: "stage-4",
        stageIndex: 4,
        title: "Express Courier to Market",
        facility: "Sahyadri Express Reefer",
        location: "Chakan to Koregaon Park, Pune",
        date: "2026-10-26",
        time: "12:00 IST",
        operator: "Pune Fleet Driver",
        status: "completed",
        badge: "Same-Day",
        icon: "truck",
        temperatureC: 2.9,
        humidityPct: 91,
        metrics: [
          { label: "Speed", value: "Same-Day", sub: "Under 6 hrs" },
          { label: "Transit Temp", value: "2.9°C", sub: "Air-ride van" }
        ],
        notes: "Same-day farm-to-city chilled transit.",
        certificates: ["Cold Freight Verified"]
      },
      {
        id: "stage-5",
        stageIndex: 5,
        title: "Store Display & Quick Delivery",
        facility: "Swiggy Instamart & Star Fresh",
        location: "Koregaon Park, Pune 411001",
        date: "2026-10-26",
        time: "13:15 IST",
        operator: "Pune Store Lead",
        status: "completed",
        badge: "Picked Today",
        icon: "store",
        temperatureC: 3.4,
        humidityPct: 89,
        metrics: [
          { label: "Market Status", value: "On Display", sub: "Same-day fresh" },
          { label: "Harvest Age", value: "7 Hours Ago", sub: "Ultra-fresh" }
        ],
        notes: "Available on display with QR tag for instant origin verification.",
        certificates: ["FSSAI Approved Retailer"]
      }
    ]
  },

  {
    id: "AGRI-2026-AVO-5518",
    name: "Coorg Hass Avocados",
    variety: "Kodagu Shade-Grown Hass",
    category: "Fruits",
    grade: "Grade A Estate Select",
    badge: "In Transit (Stage 3/5)",
    image: "assets/images/avocado.jpg",
    status: "transit",
    statusLabel: "In Cold Hub (Stage 3/5)",
    trustScore: 96.4,
    harvestDate: "2026-10-27",
    expiryDate: "2026-11-14",
    packaging: "Ventilated Kraft Ripening Crate",
    carbonSavings: "-18% CO₂ Regional Reefer",
    waterSaved: "360 Liters",
    temperatureThreshold: { min: 4.0, max: 8.0, unit: "°C" },
    telemetryHistory: [
      { time: "Madikeri", temp: 7.5, humidity: 86 },
      { time: "Mysuru QA", temp: 6.4, humidity: 88 },
      { time: "Nelamangala", temp: 9.8, humidity: 84 }
    ],
    farmer: {
      name: "Bopanna Cariappa",
      role: "Estate Cooperative Grower",
      farm: "Kodagu Cloud Forest Estates",
      location: "Madikeri, Coorg, Karnataka",
      coordinates: "12.4244° N, 75.7382° E",
      experience: "19 Years Agroforestry",
      quote: "Shade-grown in Western Ghats coffee estates with rich organic mulch and zero synthetic sprays.",
      tipCount: 142
    },
    specs: {
      weightPerUnit: "210g ± 20g",
      pesticideDetection: "0.00 ppm (Clean Screen)",
      ripenessWindow: "Maturing in Transit"
    },
    qrPayload: "AGRI-2026-AVO-5518",
    createdAtMs: 1792972800000,
    stages: [
      {
        id: "stage-1",
        stageIndex: 1,
        title: "Estate Orchard Harvest",
        facility: "Kodagu Cloud Forest Estates",
        location: "Madikeri, Coorg, Karnataka",
        date: "2026-10-27",
        time: "07:00 IST",
        operator: "Bopanna Cariappa",
        status: "completed",
        badge: "Harvest Verified",
        icon: "sprout",
        temperatureC: 7.5,
        humidityPct: 86,
        metrics: [
          { label: "Origin", value: "Coorg, KA", sub: "Western Ghats" },
          { label: "Dry Matter", value: "24.5%", sub: "Creamy maturity" }
        ],
        notes: "Selective maturity harvest from Coorg shade-grown trees.",
        certificates: ["IndiaGAP Certified", "Rainforest Safe"]
      },
      {
        id: "stage-2",
        stageIndex: 2,
        title: "Packhouse Grading & Cooling",
        facility: "Mysuru Agro Packhouse #1",
        location: "Hebbal Industrial Area, Mysuru",
        date: "2026-10-27",
        time: "13:30 IST",
        operator: "Mysuru QA Team",
        status: "completed",
        badge: "QA Pass",
        icon: "check-circle",
        temperatureC: 6.4,
        humidityPct: 88,
        metrics: [
          { label: "Pre-Cooling", value: "6.4°C", sub: "Within safe band" },
          { label: "Grade", value: "Estate Select", sub: "Zero blemishes" }
        ],
        notes: "Hydro-cooled and packed in ventilated kraft crates.",
        certificates: ["FSSAI Certified"]
      },
      {
        id: "stage-3",
        stageIndex: 3,
        title: "Regional Cold Storage Hub",
        facility: "Nelamangala Cold Terminal #02",
        location: "Nelamangala, Bengaluru Rural, KA",
        date: "2026-10-28",
        time: "04:15 IST",
        operator: "Nelamangala IoT Node",
        status: "active",
        badge: "Thermal Alert Logged",
        icon: "thermometer",
        temperatureC: 9.8,
        humidityPct: 84,
        metrics: [
          { label: "Chamber Temp", value: "9.8°C", sub: "Above 8.0°C max!" },
          { label: "Alert", value: "+1.8°C Spike", sub: "Bay door check" }
        ],
        notes: "Brief loading bay temperature spike (9.8°C) flagged by IoT sensor; cooling restored. Ready for Stage 4 transit.",
        certificates: ["NCCD Monitored"]
      }
    ]
  }
];

/**
 * Seeds DEFAULT_BATCHES into L4 LedgerStore through L3 LedgerEngine on first launch.
 */
async function seedInitialLedgerIfEmpty() {
  if (!window.LedgerEngine || !window.LedgerStore) return;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("agritrace_batches_db_v3");
      localStorage.removeItem("agritrace_l4_blocks_v4");
      localStorage.removeItem("agritrace_l4_profiles_v4");
    }
  } catch (e) {}
  if (LedgerStore.hasData()) return;

  await LedgerEngine.ensureGenesis();
  for (const batch of DEFAULT_BATCHES) {
    const { stages, ...profile } = batch;
    await LedgerEngine.mintBatch(profile, stages);
  }
}

function loadBatches() {
  return window.LedgerEngine ? LedgerEngine.getAllBatches() : DEFAULT_BATCHES;
}

function getBatchById(id) {
  return window.LedgerEngine ? LedgerEngine.getBatchById(id) : null;
}

window.DEFAULT_BATCHES = DEFAULT_BATCHES;
window.seedInitialLedgerIfEmpty = seedInitialLedgerIfEmpty;
window.loadBatches = loadBatches;
window.getBatchById = getBatchById;
