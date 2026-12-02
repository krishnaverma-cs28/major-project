/**
 * AgriTrace 360 - Agribase Initial Seed Dataset (Pan-India Diverse 35-Item Demo)
 *
 * Covers 35 Indian produce items across 17 states (North, South, East, West & Central India),
 * 5 items per category across all 7 crop categories, using simple produce names and
 * state-based Batch IDs: AGRI-(YEAR)-(STATE3)-(RANDOM4).
 * Seeded cleanly into L4 Agribase LedgerStore when local storage is empty.
 */

const CATALOG_SPECS = [
  // 1. FRUITS (5)
  {
    id: "AGRI-2026-HIM-1041",
    name: "Apples",
    variety: "Kinnaur Royal Delicious",
    category: "Fruits",
    region: "North India",
    image: "assets/images/apple.svg",
    farmer: "Vikram Singh Thakur",
    farm: "Sutlej Valley High Orchards",
    location: "Kinnaur, Himachal Pradesh",
    harvestDate: "2026-10-22",
    expiryDate: "2026-12-15",
    store: "Modern Bazaar Fresh",
    storeLoc: "Vasant Vihar, New Delhi",
    stageCount: 5,
    statusLabel: "On Shelf • New Delhi"
  },
  {
    id: "AGRI-2026-MAH-2104",
    name: "Mangoes",
    variety: "Ratnagiri Alphonso Hapus",
    category: "Fruits",
    region: "West India",
    image: "assets/images/mango.jpg",
    farmer: "Prakash Sawant",
    farm: "Sahyadri Bio-Orchards",
    location: "Ratnagiri, Maharashtra",
    harvestDate: "2026-10-24",
    expiryDate: "2026-12-10",
    store: "Blinkit Fresh Hub — Powai",
    storeLoc: "Powai, Mumbai, Maharashtra",
    stageCount: 5,
    statusLabel: "On Shelf • Mumbai"
  },
  {
    id: "AGRI-2026-MAH-3318",
    name: "Oranges",
    variety: "Nagpur Loose-Jacket Santra",
    category: "Fruits",
    region: "West India",
    image: "assets/images/mango.jpg",
    farmer: "Suresh Deshmukh",
    farm: "Vidarbha Citrus Growers",
    location: "Nagpur, Maharashtra",
    harvestDate: "2026-10-26",
    expiryDate: "2026-12-18",
    store: "Reliance Fresh Mart",
    storeLoc: "Koregaon Park, Pune",
    stageCount: 5,
    statusLabel: "On Shelf • Pune"
  },
  {
    id: "AGRI-2026-TAM-4120",
    name: "Bananas",
    variety: "Yelakki Hill Select",
    category: "Fruits",
    region: "South India",
    image: "assets/images/mango.jpg",
    farmer: "Murugan Pandian",
    farm: "Vaigai Green Groves",
    location: "Theni, Tamil Nadu",
    harvestDate: "2026-10-28",
    expiryDate: "2026-12-09",
    store: "Swiggy Instamart — Adyar",
    storeLoc: "Adyar, Chennai, Tamil Nadu",
    stageCount: 5,
    statusLabel: "On Shelf • Chennai"
  },
  {
    id: "AGRI-2026-KAR-6120",
    name: "Avocados",
    variety: "Coorg Shade-Grown Hass",
    category: "Fruits",
    region: "South India",
    image: "assets/images/avocado.jpg",
    farmer: "Bopanna Cariappa",
    farm: "Kodagu Cloud Forest Estates",
    location: "Madikeri, Karnataka",
    harvestDate: "2026-10-27",
    expiryDate: "2026-12-14",
    store: "BigBasket Fresh Hub",
    storeLoc: "Koramangala, Bengaluru",
    stageCount: 3,
    statusLabel: "In Transit (Stage 3/5)"
  },

  // 2. VEGETABLES & TUBERS (5)
  {
    id: "AGRI-2026-TAM-7304",
    name: "Lettuce",
    variety: "Nilgiri Crisp Butterhead",
    category: "Vegetables & Tubers",
    region: "South India",
    image: "assets/images/lettuce.jpg",
    farmer: "Dr. Kavitha Subramanian",
    farm: "GreenLeaf Vertical Farms",
    location: "Coonoor, Tamil Nadu",
    harvestDate: "2026-10-25",
    expiryDate: "2026-12-08",
    store: "Swiggy Instamart — Indiranagar",
    storeLoc: "Indiranagar, Bengaluru",
    stageCount: 5,
    statusLabel: "On Shelf • Bengaluru"
  },
  {
    id: "AGRI-2026-UTT-5270",
    name: "Potatoes",
    variety: "Agra Ruby Red Skin",
    category: "Vegetables & Tubers",
    region: "North India",
    image: "assets/images/potato.svg",
    farmer: "Raghavendra Singh",
    farm: "Yamuna Doab Cold-Loam Farms",
    location: "Agra, Uttar Pradesh",
    harvestDate: "2026-10-26",
    expiryDate: "2027-01-25",
    store: "Blinkit Dark Store — Noida",
    storeLoc: "Pari Chowk, Greater Noida",
    stageCount: 3,
    statusLabel: "In Transit (Stage 3/5)"
  },
  {
    id: "AGRI-2026-MAH-5542",
    name: "Tomatoes",
    variety: "Nashik Vine-Ripened Organic",
    category: "Vegetables & Tubers",
    region: "West India",
    image: "assets/images/strawberry.jpg",
    farmer: "Rajesh Deshmukh",
    farm: "Godavari Krishi Farms",
    location: "Nashik, Maharashtra",
    harvestDate: "2026-10-27",
    expiryDate: "2026-12-11",
    store: "Blinkit Fresh Hub — Bandra",
    storeLoc: "Bandra West, Mumbai",
    stageCount: 5,
    statusLabel: "On Shelf • Mumbai"
  },
  {
    id: "AGRI-2026-MAH-6081",
    name: "Onions",
    variety: "Lasalgaon Red Gavran",
    category: "Vegetables & Tubers",
    region: "West India",
    image: "assets/images/potato.svg",
    farmer: "Vilas Pawar",
    farm: "Nifad Agro Collective",
    location: "Lasalgaon, Maharashtra",
    harvestDate: "2026-10-20",
    expiryDate: "2027-02-15",
    store: "Reliance Smart Bazaar",
    storeLoc: "Aundh, Pune, Maharashtra",
    stageCount: 5,
    statusLabel: "On Shelf • Pune"
  },
  {
    id: "AGRI-2026-TAM-6419",
    name: "Spinach",
    variety: "Ooty Tender Baby Palak",
    category: "Vegetables & Tubers",
    region: "South India",
    image: "assets/images/lettuce.jpg",
    farmer: "Meenakshi Nair",
    farm: "Nilgiri Hydroponic Greens",
    location: "Ooty, Tamil Nadu",
    harvestDate: "2026-10-29",
    expiryDate: "2026-12-07",
    store: "Swiggy Instamart — HSR",
    storeLoc: "HSR Layout, Bengaluru",
    stageCount: 5,
    statusLabel: "On Shelf • Bengaluru"
  },

  // 3. CEREALS & MILLETS (5)
  {
    id: "AGRI-2026-PUN-2184",
    name: "Basmati Rice",
    variety: "Aged 1121 Extra-Long Grain",
    category: "Cereals & Millets",
    region: "North India",
    image: "assets/images/basmati.svg",
    farmer: "Harpreet Singh Gill",
    farm: "Doaba Heritage Grain Farms",
    location: "Kapurthala, Punjab",
    harvestDate: "2026-10-12",
    expiryDate: "2027-10-12",
    store: "Reliance Fresh Signature",
    storeLoc: "CyberHub, Gurugram",
    stageCount: 5,
    statusLabel: "On Shelf • Gurugram"
  },
  {
    id: "AGRI-2026-KAR-8156",
    name: "Foxtail Millet",
    variety: "Unpolished Siridhanya Kangni",
    category: "Cereals & Millets",
    region: "South India",
    image: "assets/images/millet.svg",
    farmer: "Nanjundaswamy Gowda",
    farm: "Cauvery Rainfed Collective",
    location: "Mandya, Karnataka",
    harvestDate: "2026-10-17",
    expiryDate: "2027-07-17",
    store: "BigBasket Organic Mart",
    storeLoc: "Koramangala, Bengaluru",
    stageCount: 5,
    statusLabel: "On Shelf • Bengaluru"
  },
  {
    id: "AGRI-2026-MAD-7125",
    name: "Wheat",
    variety: "Sharbati Golden Amber",
    category: "Cereals & Millets",
    region: "Central India",
    image: "assets/images/basmati.svg",
    farmer: "Kamal Patidar",
    farm: "Malwa Plateau Grain Co-op",
    location: "Sehore, Madhya Pradesh",
    harvestDate: "2026-10-11",
    expiryDate: "2027-09-30",
    store: "Blinkit Fresh Express",
    storeLoc: "Vijay Nagar, Indore",
    stageCount: 5,
    statusLabel: "On Shelf • Indore"
  },
  {
    id: "AGRI-2026-KAR-7490",
    name: "Ragi",
    variety: "Organic Finger Millet",
    category: "Cereals & Millets",
    region: "South India",
    image: "assets/images/millet.svg",
    farmer: "Shivanna Hegde",
    farm: "Hoysala Millet Producer Society",
    location: "Hassan, Karnataka",
    harvestDate: "2026-10-14",
    expiryDate: "2027-08-20",
    store: "Reliance Smart — Mysuru",
    storeLoc: "VV Mohalla, Mysuru",
    stageCount: 5,
    statusLabel: "On Shelf • Mysuru"
  },
  {
    id: "AGRI-2026-RAJ-7832",
    name: "Bajra",
    variety: "Marwar Desert Pearl Millet",
    category: "Cereals & Millets",
    region: "North India",
    image: "assets/images/millet.svg",
    farmer: "Bhawani Rathore",
    farm: "Thar Dryland Organic Farms",
    location: "Jodhpur, Rajasthan",
    harvestDate: "2026-10-19",
    expiryDate: "2027-08-19",
    store: "Reliance Fresh Mart",
    storeLoc: "C-Scheme, Jaipur",
    stageCount: 3,
    statusLabel: "In Transit (Stage 3/5)"
  },

  // 4. PULSES (LEGUMES) (5)
  {
    id: "AGRI-2026-UTT-3092",
    name: "Toor Dal",
    variety: "Unpolished Bundelkhand Arhar",
    category: "Pulses (Legumes)",
    region: "North India",
    image: "assets/images/pulses.svg",
    farmer: "Mahendra Pratap Verma",
    farm: "Betwa Krishi Sangh",
    location: "Jhansi, Uttar Pradesh",
    harvestDate: "2026-10-14",
    expiryDate: "2027-08-14",
    store: "Blinkit Fresh — Lucknow",
    storeLoc: "Gomti Nagar, Lucknow",
    stageCount: 5,
    statusLabel: "On Shelf • Lucknow"
  },
  {
    id: "AGRI-2026-MAD-3410",
    name: "Chana Dal",
    variety: "Desi Split Bengal Gram",
    category: "Pulses (Legumes)",
    region: "Central India",
    image: "assets/images/pulses.svg",
    farmer: "Devendra Chouhan",
    farm: "Betwa Valley Pulses Collective",
    location: "Vidisha, Madhya Pradesh",
    harvestDate: "2026-10-16",
    expiryDate: "2027-09-16",
    store: "BigBasket Fresh Hub",
    storeLoc: "Arera Colony, Bhopal",
    stageCount: 5,
    statusLabel: "On Shelf • Bhopal"
  },
  {
    id: "AGRI-2026-RAJ-3754",
    name: "Moong Dal",
    variety: "Marwari Green & Yellow Split",
    category: "Pulses (Legumes)",
    region: "North India",
    image: "assets/images/pulses.svg",
    farmer: "Kailash Bishnoi",
    farm: "Nagaur Organic Legumes Co-op",
    location: "Nagaur, Rajasthan",
    harvestDate: "2026-10-13",
    expiryDate: "2027-09-10",
    store: "Reliance Smart — Jaipur",
    storeLoc: "Malviya Nagar, Jaipur",
    stageCount: 5,
    statusLabel: "On Shelf • Jaipur"
  },
  {
    id: "AGRI-2026-BIH-3911",
    name: "Masoor Dal",
    variety: "Gangetic Red Lentils",
    category: "Pulses (Legumes)",
    region: "East India",
    image: "assets/images/pulses.svg",
    farmer: "Arvind Kumar Sinha",
    farm: "Magadh Alluvial Farms",
    location: "Patna, Bihar",
    harvestDate: "2026-10-15",
    expiryDate: "2027-08-28",
    store: "Reliance Fresh — Patna",
    storeLoc: "Boring Road, Patna",
    stageCount: 5,
    statusLabel: "On Shelf • Patna"
  },
  {
    id: "AGRI-2026-UTT-4028",
    name: "Rajma",
    variety: "Harsil Himalayan Red Kidney",
    category: "Pulses (Legumes)",
    region: "North India",
    image: "assets/images/pulses.svg",
    farmer: "Trilok Singh Rawat",
    farm: "Bhagirathi Alpine Growers",
    location: "Harsil, Uttarakhand",
    harvestDate: "2026-10-10",
    expiryDate: "2027-10-10",
    store: "Modern Bazaar Select",
    storeLoc: "Khan Market, New Delhi",
    stageCount: 5,
    statusLabel: "On Shelf • New Delhi"
  },

  // 5. OILSEEDS (5)
  {
    id: "AGRI-2026-RAJ-4415",
    name: "Mustard Seeds",
    variety: "Bharatpur Pusa Bold Yellow",
    category: "Oilseeds",
    region: "North India",
    image: "assets/images/mustard.svg",
    farmer: "Dharampal Chaudhary",
    farm: "Brijbhoomi Kisan Cooperative",
    location: "Bharatpur, Rajasthan",
    harvestDate: "2026-10-15",
    expiryDate: "2027-06-15",
    store: "Reliance Smart Bazaar",
    storeLoc: "C-Scheme, Jaipur",
    stageCount: 5,
    statusLabel: "On Shelf • Jaipur"
  },
  {
    id: "AGRI-2026-GUJ-4622",
    name: "Groundnuts",
    variety: "Saurashtra Bold Peanuts",
    category: "Oilseeds",
    region: "West India",
    image: "assets/images/mustard.svg",
    farmer: "Bhavesh Patel",
    farm: "Sorath Oilseed Farmers Union",
    location: "Junagadh, Gujarat",
    harvestDate: "2026-10-18",
    expiryDate: "2027-07-18",
    store: "Reliance Fresh Mart",
    storeLoc: "Satellite, Ahmedabad",
    stageCount: 5,
    statusLabel: "On Shelf • Ahmedabad"
  },
  {
    id: "AGRI-2026-GUJ-4890",
    name: "Sesame Seeds",
    variety: "Unjha Pure White Til",
    category: "Oilseeds",
    region: "West India",
    image: "assets/images/mustard.svg",
    farmer: "Mahesh Desai",
    farm: "Mehsana Gold Seed Collective",
    location: "Unjha, Gujarat",
    harvestDate: "2026-10-19",
    expiryDate: "2027-08-15",
    store: "BigBasket Fresh Hub",
    storeLoc: "Vesu, Surat, Gujarat",
    stageCount: 5,
    statusLabel: "On Shelf • Surat"
  },
  {
    id: "AGRI-2026-MAD-5014",
    name: "Soybeans",
    variety: "Malwa Non-GMO Golden Soya",
    category: "Oilseeds",
    region: "Central India",
    image: "assets/images/pulses.svg",
    farmer: "Rajendra Patidar",
    farm: "Narmada Krishi Kendra",
    location: "Indore, Madhya Pradesh",
    harvestDate: "2026-10-21",
    expiryDate: "2027-07-21",
    store: "Blinkit Fresh Hub",
    storeLoc: "Palasia, Indore",
    stageCount: 3,
    statusLabel: "In Transit (Stage 3/5)"
  },
  {
    id: "AGRI-2026-KAR-5198",
    name: "Sunflower Seeds",
    variety: "Cold-Press High Oleic",
    category: "Oilseeds",
    region: "South India",
    image: "assets/images/mustard.svg",
    farmer: "Basavaraj Patil",
    farm: "Tungabhadra Agro Farms",
    location: "Raichur, Karnataka",
    harvestDate: "2026-10-16",
    expiryDate: "2027-06-30",
    store: "BigBasket Organic Mart",
    storeLoc: "Jayanagar, Bengaluru",
    stageCount: 5,
    statusLabel: "On Shelf • Bengaluru"
  },

  // 6. SPICES & CONDIMENTS (5)
  {
    id: "AGRI-2026-KER-9048",
    name: "Black Pepper",
    variety: "Tellicherry Bold TGSEB",
    category: "Spices & Condiments",
    region: "South India",
    image: "assets/images/pepper.svg",
    farmer: "Joseph Mathew",
    farm: "Periyar Spice Terraces",
    location: "Kumily, Idukki, Kerala",
    harvestDate: "2026-10-16",
    expiryDate: "2028-04-16",
    store: "Lulu Hypermarket Fresh",
    storeLoc: "Edappally, Kochi, Kerala",
    stageCount: 5,
    statusLabel: "On Shelf • Kochi"
  },
  {
    id: "AGRI-2026-TAM-9162",
    name: "Turmeric",
    variety: "GI-Tagged Erode Manjal Haldi",
    category: "Spices & Condiments",
    region: "South India",
    image: "assets/images/pepper.svg",
    farmer: "Senthil Kumar",
    farm: "Bhavani Spice Growers",
    location: "Erode, Tamil Nadu",
    harvestDate: "2026-10-14",
    expiryDate: "2028-04-14",
    store: "Swiggy Instamart — Mylapore",
    storeLoc: "Mylapore, Chennai",
    stageCount: 5,
    statusLabel: "On Shelf • Chennai"
  },
  {
    id: "AGRI-2026-KER-9275",
    name: "Cardamom",
    variety: "Idukki 8mm Green Elaichi",
    category: "Spices & Condiments",
    region: "South India",
    image: "assets/images/pepper.svg",
    farmer: "Thomas Varghese",
    farm: "Cardamom Hills Estate",
    location: "Munnar, Kerala",
    harvestDate: "2026-10-18",
    expiryDate: "2028-03-18",
    store: "Lulu Fresh — Trivandrum",
    storeLoc: "Akkulam, Thiruvananthapuram",
    stageCount: 5,
    statusLabel: "On Shelf • Trivandrum"
  },
  {
    id: "AGRI-2026-AND-9381",
    name: "Red Chilli",
    variety: "Guntur Teja Sun-Dried",
    category: "Spices & Condiments",
    region: "South India",
    image: "assets/images/pepper.svg",
    farmer: "Subba Rao Kamineni",
    farm: "Krishna Delta Spice Co-op",
    location: "Guntur, Andhra Pradesh",
    harvestDate: "2026-10-20",
    expiryDate: "2027-12-20",
    store: "BigBasket Fresh Hub",
    storeLoc: "Madhapur, Hyderabad",
    stageCount: 3,
    statusLabel: "In Transit (Stage 3/5)"
  },
  {
    id: "AGRI-2026-JAM-9496",
    name: "Saffron",
    variety: "Pampore Mongra Grade A1",
    category: "Spices & Condiments",
    region: "North India",
    image: "assets/images/pepper.svg",
    farmer: "Ghulam Nabi Bhat",
    farm: "Karewa Heritage Saffron Growers",
    location: "Pampore, Jammu and Kashmir",
    harvestDate: "2026-10-23",
    expiryDate: "2028-10-23",
    store: "Modern Bazaar Select",
    storeLoc: "Jor Bagh, New Delhi",
    stageCount: 5,
    statusLabel: "On Shelf • New Delhi"
  },

  // 7. CASH & FIBRE CROPS (5)
  {
    id: "AGRI-2026-TEL-9812",
    name: "Cotton",
    variety: "Deccan Extra-Long Staple",
    category: "Cash & Fibre Crops",
    region: "South India",
    image: "assets/images/cotton.svg",
    farmer: "Venkateshwarlu Reddy",
    farm: "Kakatiya Black-Soil Collective",
    location: "Warangal, Telangana",
    harvestDate: "2026-10-15",
    expiryDate: "2028-10-15",
    store: "Bharat Handloom & Agro Hub",
    storeLoc: "Madhapur, Hyderabad",
    stageCount: 5,
    statusLabel: "On Shelf • Hyderabad"
  },
  {
    id: "AGRI-2026-WES-9620",
    name: "Darjeeling Tea",
    variety: "First Flush Whole Leaf",
    category: "Cash & Fibre Crops",
    region: "East India",
    image: "assets/images/lettuce.jpg",
    farmer: "Tenzing Sherpa",
    farm: "Kurseong Mist Tea Estate",
    location: "Darjeeling, West Bengal",
    harvestDate: "2026-10-17",
    expiryDate: "2027-10-17",
    store: "Spencer's Fresh Market",
    storeLoc: "Park Street, Kolkata",
    stageCount: 5,
    statusLabel: "On Shelf • Kolkata"
  },
  {
    id: "AGRI-2026-KAR-9734",
    name: "Coffee",
    variety: "Chikmagalur Arabica Estate",
    category: "Cash & Fibre Crops",
    region: "South India",
    image: "assets/images/pepper.svg",
    farmer: "Raghavendra Gowda",
    farm: "Baba Budangiri Shade Estates",
    location: "Chikmagalur, Karnataka",
    harvestDate: "2026-10-19",
    expiryDate: "2027-11-19",
    store: "Swiggy Instamart — Bengaluru",
    storeLoc: "Sadashivanagar, Bengaluru",
    stageCount: 5,
    statusLabel: "On Shelf • Bengaluru"
  },
  {
    id: "AGRI-2026-WES-9845",
    name: "Jute",
    variety: "Bengal Golden Fibre Grade TD2",
    category: "Cash & Fibre Crops",
    region: "East India",
    image: "assets/images/cotton.svg",
    farmer: "Subrata Chatterjee",
    farm: "Hooghly Delta Fibre Co-op",
    location: "Hooghly, West Bengal",
    harvestDate: "2026-10-12",
    expiryDate: "2028-10-12",
    store: "Bengal Eco-Fibre Depot",
    storeLoc: "Salt Lake, Kolkata",
    stageCount: 5,
    statusLabel: "On Shelf • Kolkata"
  },
  {
    id: "AGRI-2026-GOA-9951",
    name: "Cashews",
    variety: "Goan Whole W180 Roasted",
    category: "Cash & Fibre Crops",
    region: "West India",
    image: "assets/images/mustard.svg",
    farmer: "Dattaraj Naik",
    farm: "Konkan Laterite Orchards",
    location: "Mapusa, Goa",
    harvestDate: "2026-10-21",
    expiryDate: "2027-09-21",
    store: "Blinkit Fresh — Panaji",
    storeLoc: "Miramar, Panaji, Goa",
    stageCount: 5,
    statusLabel: "On Shelf • Goa"
  }
];

function shiftIsoDate(isoDate, daysOffset) {
  const dt = new Date(isoDate + "T00:00:00Z");
  dt.setUTCDate(dt.getUTCDate() + daysOffset);
  return dt.toISOString().split("T")[0];
}

function makeSeedBatch(spec, idx) {
  const isComplete = spec.stageCount >= 5;
  const stage1 = {
    id: "stage-1",
    stageIndex: 1,
    title: "Farm Cultivation & Harvest",
    facility: spec.farm,
    location: spec.location,
    date: spec.harvestDate,
    time: "06:30 IST",
    operator: spec.farmer,
    status: "completed",
    badge: "Harvest Verified",
    icon: "sprout",
    metrics: [
      { label: "Origin Soil", value: "Tested Indian Loam", sub: spec.region },
      { label: "Quality Grade", value: "Grade A+ Certified", sub: spec.variety }
    ],
    notes: `Harvested at ${spec.farm}, ${spec.location}.`,
    certificates: ["NPOP India Organic", "IndiaGAP"]
  };

  const stage2 = {
    id: "stage-2",
    stageIndex: 2,
    title: "Packhouse QA & Cleaning",
    facility: `${spec.farm} Packhouse`,
    location: spec.location,
    date: shiftIsoDate(spec.harvestDate, 1),
    time: "11:00 IST",
    operator: "FSSAI QA Inspector",
    status: "completed",
    badge: "QA Pass 100%",
    icon: "check-circle",
    metrics: [
      { label: "Residue Screen", value: "0.00 ppm Pass", sub: "FSSAI Certified" },
      { label: "Grading", value: "Sorted & Sealed", sub: "Food-Grade Crate" }
    ],
    notes: "Cleaned, graded, and sealed with QR batch label.",
    certificates: ["FSSAI Certified", "APEDA Packhouse"]
  };

  const stage3 = {
    id: "stage-3",
    stageIndex: 3,
    title: "Regional Distribution Hub",
    facility: "APMC Regional Hub",
    location: spec.location,
    date: shiftIsoDate(spec.harvestDate, 2),
    time: "16:30 IST",
    operator: "Hub Dispatch Lead",
    status: isComplete ? "completed" : "active",
    badge: "Hub Inspected",
    icon: "warehouse",
    metrics: [
      { label: "Lot Status", value: "AGMARK Verified", sub: "Pallet Sealed" },
      { label: "Stage Check", value: "Stage 3 of 5", sub: "Parent-hash linked" }
    ],
    notes: `Consolidated and verified at regional distribution hub from ${spec.location}.`,
    certificates: ["AGMARK Lot Checked"]
  };

  const stage4 = {
    id: "stage-4",
    stageIndex: 4,
    title: "Transport & Freight Transit",
    facility: "Bharat Express Agro-Freight",
    location: `${spec.location.split(",")[0]} to ${spec.storeLoc.split(",")[0]}`,
    date: shiftIsoDate(spec.harvestDate, 3),
    time: "07:15 IST",
    operator: "Fleet Captain",
    status: "completed",
    badge: "Transit Verified",
    icon: "truck",
    metrics: [
      { label: "Dispatch Mode", value: "Insulated Carrier", sub: "GPS Tracked" },
      { label: "Tamper Seal", value: "SEAL-INTACT", sub: "Verified intact" }
    ],
    notes: "Delivered safely via intercity agro-freight corridor.",
    certificates: ["GPS Route Verified"]
  };

  const stage5 = {
    id: "stage-5",
    stageIndex: 5,
    title: "Retail Freshness Shelf (Store)",
    facility: spec.store,
    location: spec.storeLoc,
    date: shiftIsoDate(spec.harvestDate, 4),
    time: "09:30 IST",
    operator: "Store Produce Manager",
    status: "completed",
    badge: "Available on Shelf",
    icon: "store",
    metrics: [
      { label: "Retail Hub", value: spec.store, sub: "Store / Dark Store" },
      { label: "Consumer QR", value: "Active on Pack", sub: "Scan to verify" }
    ],
    notes: `Available at ${spec.store} (${spec.storeLoc}).`,
    certificates: ["FSSAI Retail Approved"]
  };

  const stages = isComplete ? [stage1, stage2, stage3, stage4, stage5] : [stage1, stage2, stage3];

  return {
    id: spec.id,
    name: spec.name,
    variety: spec.variety,
    category: spec.category,
    region: spec.region,
    grade: "Grade A+ Certified",
    badge: isComplete ? `${spec.region} • Verified` : "In Transit",
    image: spec.image,
    status: isComplete ? "retail" : "transit",
    statusLabel: spec.statusLabel,
    trustScore: +(99.4 + ((idx % 5) * 0.1)).toFixed(1),
    harvestDate: spec.harvestDate,
    expiryDate: spec.expiryDate,
    packaging: "Food-Grade Eco Pack",
    carbonSavings: "-22% CO₂ vs National Avg",
    waterSaved: `${280 + (idx % 6) * 40} Liters`,
    farmer: {
      name: spec.farmer,
      role: "Lead Grower & Producer",
      farm: spec.farm,
      location: spec.location,
      coordinates: "20.5937° N, 78.9629° E",
      experience: "18+ Years",
      quote: `Grown with care at ${spec.farm}, ${spec.location}.`,
      tipCount: 80 + idx * 7
    },
    specs: {
      weightPerUnit: "Standard Pack",
      pesticideDetection: "0.00 ppm Pass",
      ripenessWindow: "Peak Freshness"
    },
    qrPayload: spec.id,
    createdAtMs: 1760000000000 + idx * 1000,
    stages
  };
}

const DEFAULT_BATCHES = CATALOG_SPECS.map((spec, idx) => makeSeedBatch(spec, idx));

/**
 * Seeds the L4 Ledger Store with Genesis + all 35 Indian demo harvests
 * if local storage has no valid Agribase blocks yet.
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
        "agribase_l4_profiles_v2",
        "agribase_l4_blocks_v3",
        "agribase_l4_profiles_v3"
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
