/**
 * AgriTrace 360 - Agribase Demo Seed Catalog (10 Diverse Pan-India Entries)
 * 5 North India + 5 South India batches covering all 7 crop categories.
 * Batch ID Format: AGRI-(YEAR)-(FIRST 3 LETTERS OF CITY)-(RANDOM CODE)
 */

const DEFAULT_BATCHES = [
  // 1. NORTH INDIA - FRUITS (Kinnaur, Himachal Pradesh -> New Delhi)
  {
    id: "AGRI-2026-HIM-1041",
    name: "Himachal Kinnaur Apples",
    variety: "High-Altitude Royal Delicious",
    category: "Fruits",
    region: "North India",
    grade: "Grade A+ Mountain Select",
    badge: "North India • Verified Origin",
    image: "assets/images/apple.svg",
    status: "retail",
    statusLabel: "On Shelf • New Delhi",
    trustScore: 99.8,
    harvestDate: "2026-10-22",
    expiryDate: "2026-12-05",
    packaging: "Cushioned Honey-Comb Carton",
    farmer: {
      name: "Vikram Singh Thakur",
      role: "Orchardist & Cooperative Lead",
      farm: "Sutlej Valley High Orchards",
      location: "Kinnaur, Himachal Pradesh",
      coordinates: "31.5892° N, 78.4750° E",
      experience: "22 Years Mountain Horticulture",
      quote: "Crisp Himalayan air at 2,400m builds natural sugar and crunch without wax coatings.",
      tipCount: 218
    },
    specs: {
      weightPerUnit: "180g ± 15g",
      pesticideDetection: "0.00 ppm (FSSAI Clean)",
      ripenessWindow: "Extra Crisp (Fresh 30 days)"
    },
    qrPayload: "AGRI-2026-HIM-1041",
    createdAtMs: 1793000000000,
    stages: [
      {
        id: "stage-1",
        stageIndex: 1,
        title: "Farm Cultivation & Harvest",
        facility: "Sutlej Valley High Orchards",
        location: "Kinnaur, Himachal Pradesh",
        date: "2026-10-22",
        time: "07:00 IST",
        operator: "Vikram Singh Thakur",
        status: "completed",
        badge: "Harvest Verified",
        icon: "sprout",
        metrics: [
          { label: "Origin", value: "Kinnaur, HP", sub: "2,400m Altitude" },
          { label: "Method", value: "Hand-Picked", sub: "Zero wax coat" }
        ],
        notes: "Harvested at peak Brix sweetness from snow-fed Sutlej terraces.",
        certificates: ["IndiaGAP Certified", "GI Kinnaur Apple"]
      },
      {
        id: "stage-2",
        stageIndex: 2,
        title: "Packhouse Washing & Grading",
        facility: "Parwanoo Apple Packhouse",
        location: "Parwanoo, Solan, Himachal Pradesh",
        date: "2026-10-23",
        time: "13:15 IST",
        operator: "Himachal QA Lead",
        status: "completed",
        badge: "FSSAI Pass",
        icon: "check-circle",
        metrics: [
          { label: "Grading", value: "Optical Size-A", sub: "Zero bruising" },
          { label: "Residue", value: "0.00 ppm", sub: "FSSAI Clean" }
        ],
        notes: "Washed in ozonated spring water and cushioned in pulp trays.",
        certificates: ["FSSAI Approved"]
      },
      {
        id: "stage-3",
        stageIndex: 3,
        title: "Regional Distribution Hub",
        facility: "Azadpur Agro Terminal",
        location: "Azadpur Mandi, New Delhi",
        date: "2026-10-24",
        time: "05:30 IST",
        operator: "Delhi Hub Node",
        status: "completed",
        badge: "Staged for City",
        icon: "thermometer",
        metrics: [
          { label: "Hub", value: "Azadpur Mandi", sub: "Delhi NCR" },
          { label: "Crate Seal", value: "Verified", sub: "Intact" }
        ],
        notes: "Audited and staged at Azadpur regional hub for Delhi NCR dispatch.",
        certificates: ["APEDA Verified"]
      },
      {
        id: "stage-4",
        stageIndex: 4,
        title: "Transport & Freight Transit",
        facility: "NorthStar Agro Express",
        location: "Azadpur to South Delhi",
        date: "2026-10-25",
        time: "08:00 IST",
        operator: "Delhi City Fleet",
        status: "completed",
        badge: "Transit Verified",
        icon: "truck",
        metrics: [
          { label: "Route", value: "City Express", sub: "Direct delivery" },
          { label: "Seal", value: "Intact", sub: "Tamper-free" }
        ],
        notes: "Early morning direct dispatch to South Delhi.",
        certificates: ["GPS Tracked"]
      },
      {
        id: "stage-5",
        stageIndex: 5,
        title: "Store Shelf & Quick-Commerce",
        facility: "Modern Bazaar Fresh — Vasant Vihar",
        location: "Vasant Vihar, New Delhi 110057",
        date: "2026-10-25",
        time: "10:15 IST",
        operator: "Delhi Store Lead",
        status: "completed",
        badge: "Available Now",
        icon: "store",
        metrics: [
          { label: "Store Status", value: "In Stock", sub: "Produce aisle" },
          { label: "Freshness", value: "Crisp Grade A+", sub: "Ready for delivery" }
        ],
        notes: "Available on produce shelves with scannable Agribase QR.",
        certificates: ["FSSAI Retail"]
      }
    ]
  },

  // 2. SOUTH INDIA - VEGETABLES & TUBERS (Coonoor, Tamil Nadu -> Bengaluru)
  {
    id: "AGRI-2026-TAM-7304",
    name: "Nilgiri Hydroponic Lettuce",
    variety: "Ooty Crisp Butterhead",
    category: "Vegetables & Tubers",
    region: "South India",
    grade: "Grade AA Ultra Pure",
    badge: "South India • 95% Less Water",
    image: "assets/images/lettuce.jpg",
    status: "retail",
    statusLabel: "On Shelf • Bengaluru",
    trustScore: 99.9,
    harvestDate: "2026-10-25",
    expiryDate: "2026-11-08",
    packaging: "Recycled Breathable Clamshell",
    farmer: {
      name: "Dr. Kavitha Subramanian",
      role: "Hydroponics Agronomist",
      farm: "GreenLeaf Vertical Farms",
      location: "Coonoor, Nilgiris, Tamil Nadu",
      coordinates: "11.3530° N, 76.7959° E",
      experience: "12 Years Precision Farming",
      quote: "Grown in UV-filtered Nilgiri spring water inside clean polyhouses with zero chemical sprays.",
      tipCount: 96
    },
    specs: {
      weightPerUnit: "190g with live root",
      pesticideDetection: "0.00 ppm (Zero Spray)",
      ripenessWindow: "Living Root (Fresh 10+ days)"
    },
    qrPayload: "AGRI-2026-TAM-7304",
    createdAtMs: 1792950000000,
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
        metrics: [
          { label: "Farm Origin", value: "Nilgiris, TN", sub: "Hill Polyhouse" },
          { label: "Harvest", value: "Root-Intact", sub: "Longer freshness" }
        ],
        notes: "Harvested with live root plug preserved for crispness.",
        certificates: ["IndiaGAP Certified", "Zero-Pesticide Pass"]
      },
      {
        id: "stage-2",
        stageIndex: 2,
        title: "Cleanroom Packaging",
        facility: "Ooty Fresh Pack Suite",
        location: "Coonoor-Ooty Road, Tamil Nadu",
        date: "2026-10-25",
        time: "07:45 IST",
        operator: "Packhouse QA",
        status: "completed",
        badge: "Eco-Sealed",
        icon: "check-circle",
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
        title: "Regional Distribution Hub",
        facility: "Coimbatore Agro Hub",
        location: "Coimbatore, Tamil Nadu",
        date: "2026-10-25",
        time: "10:15 IST",
        operator: "Coimbatore Hub Node",
        status: "completed",
        badge: "Staged Ready",
        icon: "thermometer",
        metrics: [
          { label: "Staging Hub", value: "Coimbatore", sub: "Fast dispatch" },
          { label: "Quality", value: "Grade AA", sub: "Verified" }
        ],
        notes: "Consolidated at Coimbatore regional hub for Bengaluru dispatch.",
        certificates: ["ISO 22000 Hub"]
      },
      {
        id: "stage-4",
        stageIndex: 4,
        title: "Electric Express Transit",
        facility: "Deccan EV Courier",
        location: "Coimbatore to Bengaluru",
        date: "2026-10-26",
        time: "05:45 IST",
        operator: "EV Express Fleet",
        status: "completed",
        badge: "Zero-Emissions",
        icon: "truck",
        metrics: [
          { label: "Transit", value: "EV Cargo Van", sub: "Overnight express" },
          { label: "Seal", value: "Intact", sub: "Direct route" }
        ],
        notes: "Overnight zero-emission delivery into Bengaluru.",
        certificates: ["Clean Urban Freight"]
      },
      {
        id: "stage-5",
        stageIndex: 5,
        title: "Dark Store & Retail Shelf",
        facility: "Blinkit Fresh Hub — Indiranagar",
        location: "Indiranagar, Bengaluru, Karnataka",
        date: "2026-10-26",
        time: "08:30 IST",
        operator: "Indiranagar Store Lead",
        status: "completed",
        badge: "10-Min Ready",
        icon: "store",
        metrics: [
          { label: "Store Status", value: "Available", sub: "Fresh produce rack" },
          { label: "Freshness", value: "1 Day Old", sub: "Living root" }
        ],
        notes: "Stocked in Indiranagar quick-commerce store.",
        certificates: ["FSSAI Retail Verified"]
      }
    ]
  },

  // 3. NORTH INDIA - CEREALS & MILLETS (Kapurthala, Punjab -> Gurugram)
  {
    id: "AGRI-2026-PUN-2184",
    name: "Punjab Heritage Basmati Rice",
    variety: "Aged 1121 Extra-Long Grain",
    category: "Cereals & Millets",
    region: "North India",
    grade: "Export Aged Gold",
    badge: "North India • GI Certified",
    image: "assets/images/basmati.svg",
    status: "retail",
    statusLabel: "On Shelf • Gurugram",
    trustScore: 99.6,
    harvestDate: "2026-10-12",
    expiryDate: "2027-10-12",
    packaging: "Breathable Jute & Kraft Pouch",
    farmer: {
      name: "Harpreet Singh Gill",
      role: "Progressive Grain Grower",
      farm: "Doaba Heritage Grain Farms",
      location: "Kapurthala, Punjab",
      coordinates: "31.3801° N, 75.3800° E",
      experience: "26 Years DSR Cultivation",
      quote: "Direct-seeded rice saves 30% groundwater while preserving authentic Punjab Basmati aroma.",
      tipCount: 165
    },
    specs: {
      weightPerUnit: "5 kg Family Pack",
      pesticideDetection: "0.00 ppm (APEDA Clean)",
      ripenessWindow: "12-Month Aged Aroma"
    },
    qrPayload: "AGRI-2026-PUN-2184",
    createdAtMs: 1792900000000,
    stages: [
      {
        id: "stage-1",
        stageIndex: 1,
        title: "Farm Cultivation & Harvest",
        facility: "Doaba Heritage Grain Farms",
        location: "Kapurthala, Punjab",
        date: "2026-10-12",
        time: "08:00 IST",
        operator: "Harpreet Singh Gill",
        status: "completed",
        badge: "DSR Sustainable",
        icon: "sprout",
        metrics: [
          { label: "Moisture", value: "12.8%", sub: "Optimal dry grain" },
          { label: "Method", value: "Direct Seeded", sub: "30% less water" }
        ],
        notes: "Harvested from alluvial Beas-Sutlej basin fields.",
        certificates: ["GI Basmati Punjab", "NPOP Organic"]
      },
      {
        id: "stage-2",
        stageIndex: 2,
        title: "Milling & Optical Sortex",
        facility: "Khanna Grain Mill & Sortex",
        location: "Khanna, Ludhiana, Punjab",
        date: "2026-10-15",
        time: "14:00 IST",
        operator: "Mill QA Officer",
        status: "completed",
        badge: "Sortex Pure",
        icon: "check-circle",
        metrics: [
          { label: "Grain Length", value: "8.3 mm", sub: "Extra-long" },
          { label: "Broken %", value: "< 0.5%", sub: "Optical sorted" }
        ],
        notes: "Dehusked and color-sorted without artificial polishing.",
        certificates: ["APEDA Registered", "FSSAI Certified"]
      },
      {
        id: "stage-3",
        stageIndex: 3,
        title: "Regional Grain Silo Hub",
        facility: "Karnal Grain Terminal",
        location: "Karnal, Haryana",
        date: "2026-10-18",
        time: "11:30 IST",
        operator: "Karnal Silo Node",
        status: "completed",
        badge: "Aroma Sealed",
        icon: "thermometer",
        metrics: [
          { label: "Humidity", value: "52% RH", sub: "Zero mold risk" },
          { label: "Grading", value: "Export Gold", sub: "Aged 12 mo" }
        ],
        notes: "Aerated grain silo storage preserving authentic aroma.",
        certificates: ["WDRA Warehouse Standard"]
      },
      {
        id: "stage-4",
        stageIndex: 4,
        title: "Sealed Freight Transit",
        facility: "NH-44 Agro Carrier",
        location: "Karnal to Gurugram, NCR",
        date: "2026-10-21",
        time: "07:15 IST",
        operator: "NCR Logistics",
        status: "completed",
        badge: "Transit Verified",
        icon: "truck",
        metrics: [
          { label: "Corridor", value: "NH-44 Express", sub: "Sealed pallet" },
          { label: "Seal", value: "Intact", sub: "Verified" }
        ],
        notes: "Direct pallet delivery to Gurugram fulfillment hub.",
        certificates: ["GPS Verified"]
      },
      {
        id: "stage-5",
        stageIndex: 5,
        title: "Store Shelf & Quick-Commerce",
        facility: "BigBasket Fresh Hub — DLF Phase 4",
        location: "Gurugram, Haryana 122002",
        date: "2026-10-22",
        time: "09:45 IST",
        operator: "Gurugram Hub Lead",
        status: "completed",
        badge: "Available Now",
        icon: "store",
        metrics: [
          { label: "Pack Size", value: "5 kg Jute", sub: "In stock" },
          { label: "Purity", value: "100% Single-Origin", sub: "Verified" }
        ],
        notes: "Ready for NCR delivery with Agribase QR batch seal.",
        certificates: ["FSSAI Retail"]
      }
    ]
  },

  // 4. SOUTH INDIA - SPICES & CONDIMENTS (Kumily, Idukki, Kerala -> Kochi)
  {
    id: "AGRI-2026-KER-9048",
    name: "Idukki Malabar Black Pepper",
    variety: "Tellicherry Garbled Special (TGSEB)",
    category: "Spices & Condiments",
    region: "South India",
    grade: "TGSEB Export Bold",
    badge: "South India • Spice Board GI",
    image: "assets/images/pepper.svg",
    status: "retail",
    statusLabel: "On Shelf • Kochi",
    trustScore: 99.8,
    harvestDate: "2026-10-16",
    expiryDate: "2028-04-16",
    packaging: "UV-Safe Glass & Kraft Seal",
    farmer: {
      name: "Joseph Mathew",
      role: "Spice Estate Grower",
      farm: "Periyar Spice Terraces",
      location: "Kumily, Idukki, Kerala",
      coordinates: "9.6031° N, 77.1615° E",
      experience: "28 Years Cardamom & Pepper",
      quote: "Sun-dried on bamboo mats in the Cardamom Hills for rich piperine bite and natural oils.",
      tipCount: 244
    },
    specs: {
      weightPerUnit: "250g Whole Peppercorns",
      pesticideDetection: "0.00 ppm (Spices Board)",
      ripenessWindow: "4.8% Piperine Potency"
    },
    qrPayload: "AGRI-2026-KER-9048",
    createdAtMs: 1792850000000,
    stages: [
      {
        id: "stage-1",
        stageIndex: 1,
        title: "Hill Estate Harvest",
        facility: "Periyar Spice Terraces",
        location: "Kumily, Idukki, Kerala",
        date: "2026-10-16",
        time: "07:30 IST",
        operator: "Joseph Mathew",
        status: "completed",
        badge: "Single-Estate",
        icon: "sprout",
        metrics: [
          { label: "Piperine", value: "4.8%", sub: "High potency" },
          { label: "Drying", value: "Sun-Dried", sub: "Bamboo mats" }
        ],
        notes: "Hand-picked mature spikes sun-dried to 10.5% moisture.",
        certificates: ["Spices Board India", "GI Malabar Pepper"]
      },
      {
        id: "stage-2",
        stageIndex: 2,
        title: "Garbling & Steam Cleaning",
        facility: "Kochi Spice Park QA",
        location: "Puttady-Kochi Corridor, Kerala",
        date: "2026-10-18",
        time: "11:00 IST",
        operator: "Spices Board QA",
        status: "completed",
        badge: "TGSEB Bold",
        icon: "check-circle",
        metrics: [
          { label: "Berry Size", value: "4.75 mm+", sub: "TGSEB Grade" },
          { label: "Bulk Density", value: "610 g/L", sub: "Export bold" }
        ],
        notes: "Size-graded and steam-cleaned without chemical fumigants.",
        certificates: ["ISO 22000 Spice QA", "FSSAI"]
      },
      {
        id: "stage-3",
        stageIndex: 3,
        title: "Regional Spice Hub",
        facility: "Ernakulam Spice Vault",
        location: "Ernakulam, Kerala",
        date: "2026-10-20",
        time: "16:00 IST",
        operator: "Kochi Vault Node",
        status: "completed",
        badge: "Aroma Sealed",
        icon: "thermometer",
        metrics: [
          { label: "Humidity", value: "50% RH", sub: "Oil lock" },
          { label: "Vault", value: "Ernakulam", sub: "Airtight bins" }
        ],
        notes: "Stored in dehumidified vault to preserve essential oils.",
        certificates: ["Spices Board Vault"]
      },
      {
        id: "stage-4",
        stageIndex: 4,
        title: "Sealed City Transit",
        facility: "Malabar Fresh Logistics",
        location: "Ernakulam to Edappally, Kochi",
        date: "2026-10-23",
        time: "09:15 IST",
        operator: "Kochi Fleet",
        status: "completed",
        badge: "Transit Verified",
        icon: "truck",
        metrics: [
          { label: "Transit", value: "Express Van", sub: "Moisture barrier" },
          { label: "Seal", value: "Intact", sub: "Tamper-proof" }
        ],
        notes: "Delivered to retail hub in moisture-barrier cartons.",
        certificates: ["GPS Verified"]
      },
      {
        id: "stage-5",
        stageIndex: 5,
        title: "Store Shelf & Retail",
        facility: "Lulu Hypermarket — Edappally",
        location: "Edappally, Kochi, Kerala 682024",
        date: "2026-10-24",
        time: "11:00 IST",
        operator: "Kochi Retail Lead",
        status: "completed",
        badge: "Available Now",
        icon: "store",
        metrics: [
          { label: "Pack", value: "250g Whole", sub: "On shelf" },
          { label: "Origin", value: "Idukki Hills", sub: "Verified" }
        ],
        notes: "Available on Kerala spice aisle with Agribase QR seal.",
        certificates: ["FSSAI Retail"]
      }
    ]
  },

  // 5. SOUTH INDIA - FRUITS (Madikeri, Coorg, Karnataka -> In-Transit Stage 3/5)
  {
    id: "AGRI-2026-KAR-6120",
    name: "Coorg Hass Avocados",
    variety: "Kodagu Shade-Grown Hass",
    category: "Fruits",
    region: "South India",
    grade: "Grade A Estate Select",
    badge: "South India • In Transit (3/5)",
    image: "assets/images/avocado.jpg",
    status: "transit",
    statusLabel: "In Transit (Stage 3/5)",
    trustScore: 99.4,
    harvestDate: "2026-10-27",
    expiryDate: "2026-11-14",
    packaging: "Ventilated Kraft Ripening Crate",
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
    qrPayload: "AGRI-2026-KAR-6120",
    createdAtMs: 1792800000000,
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
        title: "Packhouse Grading & Packing",
        facility: "Mysuru Agro Packhouse #1",
        location: "Hebbal Industrial Area, Mysuru",
        date: "2026-10-27",
        time: "13:30 IST",
        operator: "Mysuru QA Team",
        status: "completed",
        badge: "QA Pass",
        icon: "check-circle",
        metrics: [
          { label: "Grading", value: "Estate Select", sub: "Zero blemishes" },
          { label: "Crate", value: "Kraft Ventilated", sub: "Padded" }
        ],
        notes: "Sorted and packed into ventilated ripening crates.",
        certificates: ["FSSAI Certified"]
      },
      {
        id: "stage-3",
        stageIndex: 3,
        title: "Regional Distribution Hub",
        facility: "Nelamangala Agro Terminal #02",
        location: "Nelamangala, Bengaluru Rural, KA",
        date: "2026-10-28",
        time: "04:15 IST",
        operator: "Nelamangala Hub",
        status: "active",
        badge: "Staged for Transit",
        icon: "thermometer",
        metrics: [
          { label: "Hub", value: "Nelamangala", sub: "Bengaluru Rural" },
          { label: "Seal", value: "Verified", sub: "Ready for Stage 4" }
        ],
        notes: "Staged at Nelamangala hub awaiting Stage 4 dispatch to Bengaluru retail.",
        certificates: ["APEDA Monitored"]
      }
    ]
  },

  // 6. NORTH INDIA - PULSES (LEGUMES) (Jhansi, Uttar Pradesh -> Lucknow)
  {
    id: "AGRI-2026-UTT-3092",
    name: "Bundelkhand Organic Toor Dal",
    variety: "Unpolished Desi Arhar",
    category: "Pulses (Legumes)",
    region: "North India",
    grade: "Grade A Unpolished",
    badge: "North India • Zero Polish",
    image: "assets/images/pulses.svg",
    status: "retail",
    statusLabel: "On Shelf • Lucknow",
    trustScore: 99.5,
    harvestDate: "2026-10-14",
    expiryDate: "2027-08-14",
    packaging: "Food-Grade Cotton-Lined Pouch",
    farmer: {
      name: "Mahendra Pratap Verma",
      role: "Pulse Cooperative Farmer",
      farm: "Betwa Krishi Sangh",
      location: "Jhansi, Uttar Pradesh",
      coordinates: "25.4484° N, 78.5685° E",
      experience: "20 Years Rainfed Pulses",
      quote: "Unpolished Arhar dal stone-split in small batches so natural protein and earthy aroma stay intact.",
      tipCount: 119
    },
    specs: {
      weightPerUnit: "1 kg Pouch",
      pesticideDetection: "0.00 ppm (Clean Screen)",
      ripenessWindow: "23% Natural Protein"
    },
    qrPayload: "AGRI-2026-UTT-3092",
    createdAtMs: 1792750000000,
    stages: [
      {
        id: "stage-1",
        stageIndex: 1,
        title: "Rainfed Crop Harvest",
        facility: "Betwa Krishi Sangh",
        location: "Jhansi, Uttar Pradesh",
        date: "2026-10-14",
        time: "07:15 IST",
        operator: "Mahendra Pratap Verma",
        status: "completed",
        badge: "Rainfed Organic",
        icon: "sprout",
        metrics: [
          { label: "Protein", value: "23.2%", sub: "Lab verified" },
          { label: "Polish", value: "None", sub: "Zero oil/marble dust" }
        ],
        notes: "Nitrogen-fixing rainfed crop harvested in Bundelkhand.",
        certificates: ["NPOP India Organic"]
      },
      {
        id: "stage-2",
        stageIndex: 2,
        title: "Stone Splitting & Sortex",
        facility: "Jhansi Dal Mill & Sortex",
        location: "Jhansi Agro Park, UP",
        date: "2026-10-16",
        time: "12:30 IST",
        operator: "Mill QA Lead",
        status: "completed",
        badge: "Unpolished Pass",
        icon: "check-circle",
        metrics: [
          { label: "Moisture", value: "10.2%", sub: "Safe dry spec" },
          { label: "Purity", value: "99.9%", sub: "Sortex cleaned" }
        ],
        notes: "Split on traditional chakki rollers and optically cleaned.",
        certificates: ["FSSAI Approved"]
      },
      {
        id: "stage-3",
        stageIndex: 3,
        title: "Regional Grain Hub",
        facility: "Kanpur Dry Storage Node",
        location: "Kanpur, Uttar Pradesh",
        date: "2026-10-19",
        time: "10:00 IST",
        operator: "Kanpur Hub Node",
        status: "completed",
        badge: "Dry-Stored",
        icon: "thermometer",
        metrics: [
          { label: "Hub", value: "Kanpur Node", sub: "Hermetic bins" },
          { label: "Humidity", value: "49% RH", sub: "Pest-free" }
        ],
        notes: "Hermetic dry storage in Kanpur logistics hub.",
        certificates: ["WDRA Standard"]
      },
      {
        id: "stage-4",
        stageIndex: 4,
        title: "Express City Dispatch",
        facility: "Awadh Agro Freight",
        location: "Kanpur to Lucknow, UP",
        date: "2026-10-21",
        time: "08:30 IST",
        operator: "UP Freight",
        status: "completed",
        badge: "Transit Verified",
        icon: "truck",
        metrics: [
          { label: "Route", value: "NH-27 Express", sub: "90 km direct" },
          { label: "Seal", value: "Intact", sub: "Verified" }
        ],
        notes: "Direct regional dispatch to Lucknow dark store.",
        certificates: ["GPS Tracked"]
      },
      {
        id: "stage-5",
        stageIndex: 5,
        title: "Store Shelf & Quick-Commerce",
        facility: "Blinkit Store — Gomti Nagar",
        location: "Gomti Nagar, Lucknow, UP 226010",
        date: "2026-10-22",
        time: "10:00 IST",
        operator: "Lucknow Store Lead",
        status: "completed",
        badge: "Available Now",
        icon: "store",
        metrics: [
          { label: "Pack", value: "1 kg Sealed", sub: "In stock" },
          { label: "Freshness", value: "New Crop", sub: "Verified" }
        ],
        notes: "Available for quick home delivery in Lucknow.",
        certificates: ["FSSAI Retail"]
      }
    ]
  },

  // 7. NORTH INDIA - OILSEEDS (Bharatpur, Rajasthan -> Jaipur)
  {
    id: "AGRI-2026-RAJ-4415",
    name: "Bharatpur Yellow Mustard Seeds",
    variety: "Pusa Bold High-Oil Sarson",
    category: "Oilseeds",
    region: "North India",
    grade: "42% Oil Content Select",
    badge: "North India • Cold-Press Grade",
    image: "assets/images/mustard.svg",
    status: "retail",
    statusLabel: "On Shelf • Jaipur",
    trustScore: 99.4,
    harvestDate: "2026-10-15",
    expiryDate: "2027-06-15",
    packaging: "Moisture-Lock Kraft Sack",
    farmer: {
      name: "Dharampal Chaudhary",
      role: "Oilseed Grower",
      farm: "Brijbhoomi Kisan Cooperative",
      location: "Bharatpur, Rajasthan",
      coordinates: "27.2152° N, 77.5030° E",
      experience: "25 Years Mustard Cultivation",
      quote: "Rajasthan dry winter sunshine yields bold yellow mustard seeds rich in natural pungent oil.",
      tipCount: 88
    },
    specs: {
      weightPerUnit: "2 kg Seed Pack",
      pesticideDetection: "0.00 ppm (FSSAI Clean)",
      ripenessWindow: "42.4% Natural Oil"
    },
    qrPayload: "AGRI-2026-RAJ-4415",
    createdAtMs: 1792700000000,
    stages: [
      {
        id: "stage-1",
        stageIndex: 1,
        title: "Field Harvest & Winnowing",
        facility: "Brijbhoomi Kisan Cooperative",
        location: "Bharatpur, Rajasthan",
        date: "2026-10-15",
        time: "07:45 IST",
        operator: "Dharampal Chaudhary",
        status: "completed",
        badge: "Harvest Verified",
        icon: "sprout",
        metrics: [
          { label: "Oil Content", value: "42.4%", sub: "Kachi Ghani grade" },
          { label: "Moisture", value: "7.8%", sub: "Sun-cured" }
        ],
        notes: "Cleanly winnowed bold yellow sarson seeds from Bharatpur.",
        certificates: ["Agmark Grade-I"]
      },
      {
        id: "stage-2",
        stageIndex: 2,
        title: "Gravity Cleaning & Lab Test",
        facility: "Alwar Oilseed Grading Center",
        location: "Alwar, Rajasthan",
        date: "2026-10-17",
        time: "14:00 IST",
        operator: "Alwar Lab QA",
        status: "completed",
        badge: "Lab Tested",
        icon: "check-circle",
        metrics: [
          { label: "Aflatoxin", value: "Not Detected", sub: "Lab cleared" },
          { label: "Foreign Matter", value: "< 0.1%", sub: "Gravity cleaned" }
        ],
        notes: "Gravity-separated and lab tested for oil content.",
        certificates: ["FSSAI Approved"]
      },
      {
        id: "stage-3",
        stageIndex: 3,
        title: "Dry Storage Terminal",
        facility: "Jaipur Agro Dry Terminal",
        location: "Vishwakarma Industrial Area, Jaipur",
        date: "2026-10-19",
        time: "11:00 IST",
        operator: "Jaipur Terminal",
        status: "completed",
        badge: "Stored Dry",
        icon: "thermometer",
        metrics: [
          { label: "Terminal", value: "Jaipur VKI", sub: "Dry silos" },
          { label: "Humidity", value: "45% RH", sub: "Dry lock" }
        ],
        notes: "Stored in low-humidity bins for retail dispatch.",
        certificates: ["WDRA Warehouse"]
      },
      {
        id: "stage-4",
        stageIndex: 4,
        title: "City Store Delivery",
        facility: "PinkCity Agro Fleet",
        location: "VKI to C-Scheme, Jaipur",
        date: "2026-10-21",
        time: "09:00 IST",
        operator: "Jaipur Dispatch",
        status: "completed",
        badge: "Transit Verified",
        icon: "truck",
        metrics: [
          { label: "Route", value: "Jaipur City", sub: "Direct van" },
          { label: "Seal", value: "Intact", sub: "Verified" }
        ],
        notes: "Delivered in sealed kraft sacks to Jaipur retail store.",
        certificates: ["GPS Verified"]
      },
      {
        id: "stage-5",
        stageIndex: 5,
        title: "Retail Shelf Display",
        facility: "Reliance Fresh — C-Scheme",
        location: "C-Scheme, Jaipur, Rajasthan 302001",
        date: "2026-10-22",
        time: "10:30 IST",
        operator: "Jaipur Store Lead",
        status: "completed",
        badge: "Available Now",
        icon: "store",
        metrics: [
          { label: "Pack", value: "2 kg Sealed", sub: "In stock" },
          { label: "Grade", value: "Kachi Ghani", sub: "Ready" }
        ],
        notes: "Stocked at Reliance Fresh Jaipur with Agribase QR.",
        certificates: ["FSSAI Retail"]
      }
    ]
  },

  // 8. SOUTH INDIA - CEREALS & MILLETS (Mandya, Karnataka -> Bengaluru)
  {
    id: "AGRI-2026-KAR-8156",
    name: "Mandya Organic Foxtail Millet",
    variety: "Navane Heritage Millet",
    category: "Cereals & Millets",
    region: "South India",
    grade: "Shree Anna Certified",
    badge: "South India • Shree Anna",
    image: "assets/images/millet.svg",
    status: "retail",
    statusLabel: "On Shelf • Bengaluru",
    trustScore: 99.7,
    harvestDate: "2026-10-17",
    expiryDate: "2027-07-17",
    packaging: "Recyclable Kraft Stand-Pouch",
    farmer: {
      name: "Nanjundaswamy Gowda",
      role: "Millet Collective Farmer",
      farm: "Cauvery Rainfed Collective",
      location: "Mandya, Karnataka",
      coordinates: "12.5218° N, 76.8951° E",
      experience: "18 Years Millet Farming",
      quote: "Foxtail millet thrives on minimal rain and builds farmer resilience with high fiber and iron.",
      tipCount: 176
    },
    specs: {
      weightPerUnit: "1 kg Unpolished",
      pesticideDetection: "0.00 ppm (Organic Pass)",
      ripenessWindow: "8.2g Fiber / 100g"
    },
    qrPayload: "AGRI-2026-KAR-8156",
    createdAtMs: 1792650000000,
    stages: [
      {
        id: "stage-1",
        stageIndex: 1,
        title: "Rainfed Millet Harvest",
        facility: "Cauvery Rainfed Collective",
        location: "Mandya, Karnataka",
        date: "2026-10-17",
        time: "07:00 IST",
        operator: "Nanjundaswamy Gowda",
        status: "completed",
        badge: "Shree Anna",
        icon: "sprout",
        metrics: [
          { label: "Water Saved", value: "70% Less", sub: "Vs paddy rice" },
          { label: "Cultivar", value: "Navane", sub: "Heirloom seed" }
        ],
        notes: "Harvested by Mandya smallholders without chemical inputs.",
        certificates: ["NPOP Organic", "Shree Anna Initiative"]
      },
      {
        id: "stage-2",
        stageIndex: 2,
        title: "Gentle De-Hulling & Grading",
        facility: "Mysuru Millet Processing Unit",
        location: "Mysuru, Karnataka",
        date: "2026-10-19",
        time: "11:45 IST",
        operator: "Millet Mill QA",
        status: "completed",
        badge: "Bran Intact",
        icon: "check-circle",
        metrics: [
          { label: "Processing", value: "Single-Hull", sub: "Bran retained" },
          { label: "Moisture", value: "10.6%", sub: "Dry safe" }
        ],
        notes: "De-hulled gently to keep nutrient-rich bran intact.",
        certificates: ["FSSAI Certified"]
      },
      {
        id: "stage-3",
        stageIndex: 3,
        title: "Regional Grain Hub",
        facility: "Bengaluru South Grain Hub",
        location: "Electronic City, Bengaluru",
        date: "2026-10-21",
        time: "15:20 IST",
        operator: "Bengaluru Grain Node",
        status: "completed",
        badge: "Verified Hub",
        icon: "thermometer",
        metrics: [
          { label: "Hub", value: "Bengaluru South", sub: "Dry grain hub" },
          { label: "Humidity", value: "50% RH", sub: "Sealed" }
        ],
        notes: "Staged at Bengaluru dry grain hub.",
        certificates: ["ISO 22000"]
      },
      {
        id: "stage-4",
        stageIndex: 4,
        title: "Urban EV Dispatch",
        facility: "Namma Green Courier",
        location: "Electronic City to Koramangala",
        date: "2026-10-23",
        time: "08:00 IST",
        operator: "Bengaluru EV Fleet",
        status: "completed",
        badge: "Zero-Emissions",
        icon: "truck",
        metrics: [
          { label: "Fleet", value: "Electric Van", sub: "Intra-city" },
          { label: "Seal", value: "Intact", sub: "Compliant" }
        ],
        notes: "Zero-emission urban delivery to Koramangala.",
        certificates: ["Clean Freight"]
      },
      {
        id: "stage-5",
        stageIndex: 5,
        title: "Quick-Commerce Shelf",
        facility: "Swiggy Instamart — Koramangala",
        location: "4th Block, Koramangala, Bengaluru",
        date: "2026-10-23",
        time: "10:15 IST",
        operator: "Instamart Lead",
        status: "completed",
        badge: "10-Min Ready",
        icon: "store",
        metrics: [
          { label: "Pack", value: "1 kg Pouch", sub: "In stock" },
          { label: "Origin", value: "Mandya, KA", sub: "Verified" }
        ],
        notes: "Ready for 10-minute delivery in South Bengaluru.",
        certificates: ["FSSAI Retail"]
      }
    ]
  },

  // 9. SOUTH INDIA - CASH & FIBRE CROPS (Guntur, Andhra Pradesh -> Hyderabad)
  {
    id: "AGRI-2026-AND-9812",
    name: "Guntur Extra-Long Staple Cotton",
    variety: "MCU-5 Sustainable Organic Bale",
    category: "Cash & Fibre Crops",
    region: "South India",
    grade: "29mm+ Long Staple",
    badge: "South India • Traceable Fibre",
    image: "assets/images/cotton.svg",
    status: "retail",
    statusLabel: "At Depot • Hyderabad",
    trustScore: 99.3,
    harvestDate: "2026-10-10",
    expiryDate: "2028-10-10",
    packaging: "Organic Cotton Bale Wrap",
    farmer: {
      name: "Subba Rao Kamineni",
      role: "Cotton Cooperative Lead",
      farm: "Krishna Delta Fibre Farms",
      location: "Guntur, Andhra Pradesh",
      coordinates: "16.3067° N, 80.4365° E",
      experience: "23 Years Better Cotton",
      quote: "Hand-picked clean cotton free from plastic contamination so weavers get pure long-staple yarn.",
      tipCount: 74
    },
    specs: {
      weightPerUnit: "170 kg Standard Bale",
      pesticideDetection: "GOTS Organic Compliant",
      ripenessWindow: "29.5 mm Staple Length"
    },
    qrPayload: "AGRI-2026-AND-9812",
    createdAtMs: 1792600000000,
    stages: [
      {
        id: "stage-1",
        stageIndex: 1,
        title: "Clean Hand-Picked Harvest",
        facility: "Krishna Delta Fibre Farms",
        location: "Guntur, Andhra Pradesh",
        date: "2026-10-10",
        time: "07:00 IST",
        operator: "Subba Rao Kamineni",
        status: "completed",
        badge: "Hand-Picked",
        icon: "sprout",
        metrics: [
          { label: "Staple", value: "29.5 mm", sub: "Long fibre" },
          { label: "Trash %", value: "< 1.8%", sub: "Hand-sorted" }
        ],
        notes: "Hand-picked into cotton sacks to avoid polypropylene contamination.",
        certificates: ["GOTS Organic", "Better Cotton India"]
      },
      {
        id: "stage-2",
        stageIndex: 2,
        title: "Roller Ginning & Bale QA",
        facility: "Guntur Modern Ginning Mill",
        location: "Guntur Industrial Park, AP",
        date: "2026-10-13",
        time: "14:20 IST",
        operator: "CCI Fibre Grader",
        status: "completed",
        badge: "Micronaire 4.1",
        icon: "check-circle",
        metrics: [
          { label: "Micronaire", value: "4.1 µg/in", sub: "Fine yarn grade" },
          { label: "Strength", value: "29.2 g/tex", sub: "High tensile" }
        ],
        notes: "Roller-ginned and HVI-tested for fibre strength.",
        certificates: ["CCI Graded", "ISO 9001"]
      },
      {
        id: "stage-3",
        stageIndex: 3,
        title: "Dry Fibre Logistics Hub",
        facility: "Vijayawada Fibre Terminal",
        location: "Vijayawada, Andhra Pradesh",
        date: "2026-10-16",
        time: "11:00 IST",
        operator: "AP Terminal Node",
        status: "completed",
        badge: "Dry-Locked",
        icon: "thermometer",
        metrics: [
          { label: "Terminal", value: "Vijayawada", sub: "Covered yard" },
          { label: "Humidity", value: "46% RH", sub: "Moisture safe" }
        ],
        notes: "Covered dry storage awaiting handloom mill dispatch.",
        certificates: ["WDRA Warehouse"]
      },
      {
        id: "stage-4",
        stageIndex: 4,
        title: "Interstate Freight Corridor",
        facility: "Deccan Highway Freight",
        location: "Vijayawada to Hyderabad",
        date: "2026-10-19",
        time: "06:45 IST",
        operator: "Deccan Fleet",
        status: "completed",
        badge: "Transit Verified",
        icon: "truck",
        metrics: [
          { label: "Corridor", value: "NH-65 Express", sub: "Sealed container" },
          { label: "Seal", value: "Intact", sub: "Compliant" }
        ],
        notes: "Transported in weather-sealed container to Telangana.",
        certificates: ["GPS Verified"]
      },
      {
        id: "stage-5",
        stageIndex: 5,
        title: "Textile Craft Depot",
        facility: "Hyderabad Handloom & Fibre Depot",
        location: "Madhapur, Hyderabad, Telangana",
        date: "2026-10-20",
        time: "10:30 IST",
        operator: "Depot Manager",
        status: "completed",
        badge: "Ready for Spinning",
        icon: "store",
        metrics: [
          { label: "Bale ID", value: "AP-MCU5-09", sub: "In depot" },
          { label: "Traceability", value: "100%", sub: "Farm-to-Mill" }
        ],
        notes: "Delivered to Telangana spinning cooperative with QR bale tag.",
        certificates: ["Handloom Mark Ready"]
      }
    ]
  },

  // 10. NORTH INDIA - VEGETABLES & TUBERS (Agra, Uttar Pradesh -> In-Transit Stage 3/5)
  {
    id: "AGRI-2026-UTT-5270",
    name: "Agra Himalayan Red Potatoes",
    variety: "Kufri Sindhuri Red-Skin",
    category: "Vegetables & Tubers",
    region: "North India",
    grade: "Grade A Table Select",
    badge: "North India • In Transit (3/5)",
    image: "assets/images/potato.svg",
    status: "transit",
    statusLabel: "In Transit (Stage 3/5)",
    trustScore: 99.1,
    harvestDate: "2026-10-26",
    expiryDate: "2026-12-10",
    packaging: "Ventilated Mesh Crate",
    farmer: {
      name: "Raghavendra Singh",
      role: "Tuber Specialist Farmer",
      farm: "Yamuna Alluvial Farms",
      location: "Agra, Uttar Pradesh",
      coordinates: "27.1767° N, 78.0081° E",
      experience: "21 Years Seed & Table Potato",
      quote: "Sandy Yamuna loam produces firm, earthy red-skinned potatoes ideal for roasting and curries.",
      tipCount: 64
    },
    specs: {
      weightPerUnit: "2 kg Mesh Pack",
      pesticideDetection: "0.00 ppm (Clean Screen)",
      ripenessWindow: "Firm Table Grade"
    },
    qrPayload: "AGRI-2026-UTT-5270",
    createdAtMs: 1792550000000,
    stages: [
      {
        id: "stage-1",
        stageIndex: 1,
        title: "Alluvial Loam Harvest",
        facility: "Yamuna Alluvial Farms",
        location: "Agra, Uttar Pradesh",
        date: "2026-10-26",
        time: "06:45 IST",
        operator: "Raghavendra Singh",
        status: "completed",
        badge: "Harvest Verified",
        icon: "sprout",
        metrics: [
          { label: "Origin", value: "Agra, UP", sub: "Yamuna basin" },
          { label: "Dry Matter", value: "21.4%", sub: "Low sugar" }
        ],
        notes: "Cured naturally for skin set before grading.",
        certificates: ["IndiaGAP Certified"]
      },
      {
        id: "stage-2",
        stageIndex: 2,
        title: "Brushing & Size Grading",
        facility: "Agra Tuber Packhouse",
        location: "Fatehabad Rd, Agra, UP",
        date: "2026-10-27",
        time: "12:00 IST",
        operator: "Agra QA Team",
        status: "completed",
        badge: "QA Pass",
        icon: "check-circle",
        metrics: [
          { label: "Sorting", value: "Dry-Brushed", sub: "Zero soil" },
          { label: "Size", value: "45–60 mm", sub: "Uniform pack" }
        ],
        notes: "Dry-brushed and packed into breathable mesh crates.",
        certificates: ["FSSAI Certified"]
      },
      {
        id: "stage-3",
        stageIndex: 3,
        title: "Regional Distribution Hub",
        facility: "Kundli Agro Terminal",
        location: "Kundli, Sonipat, Haryana",
        date: "2026-10-28",
        time: "05:30 IST",
        operator: "Kundli Hub",
        status: "active",
        badge: "Staged for Transit",
        icon: "thermometer",
        metrics: [
          { label: "Hub", value: "Kundli Terminal", sub: "NCR Gateway" },
          { label: "Seal", value: "Verified", sub: "Ready for Stage 4" }
        ],
        notes: "Consolidated at Kundli hub and awaiting Stage 4 dispatch to NCR stores.",
        certificates: ["APEDA Verified"]
      }
    ]
  }
];

/**
 * Seeds the 10-entry Pan-India Agribase catalog into L4 LedgerStore on first launch.
 */
async function seedInitialLedgerIfEmpty() {
  if (!window.LedgerEngine || !window.LedgerStore) return;
  try {
    if (typeof localStorage !== "undefined") {
      [
        "agritrace_batches_db_v3",
        "agritrace_l4_blocks_v4",
        "agritrace_l4_profiles_v4",
        "agritrace_l4_blocks_v5",
        "agritrace_l4_profiles_v5",
        "agribase_l4_blocks_v1",
        "agribase_l4_profiles_v1",
        "agribase_l4_blocks_v2",
        "agribase_l4_profiles_v2"
      ].forEach((legacyKey) => localStorage.removeItem(legacyKey));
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
