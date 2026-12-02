/**
 * AgriTrace 360 - AgroAi Customer Care Agents (ai-agents.js)
 *
 * Uses a separate free keyless open-model agent chain (Mistral -> Gemini
 * via Pollinations open endpoint, plus instant smart offline fallback)
 * behind a clean customer-care interface named "AgroAi".
 *
 * 1. AgroAi Produce Support (Home):
 *    - Helps shoppers & staff learn about Indian produce, origin states,
 *      freshness, storage, and kitchen uses from Agribase.
 * 2. AgroAi Harvest Entry Support (Add & Mint):
 *    - Parses user instructions or edits, checks accuracy (Indian state,
 *      duplicates, required fields), displays a structured confirmation
 *      card inside chat, allows unlimited inline/chat changes, and only
 *      mints into Agribase after explicit user confirmation.
 */

(function () {
  "use strict";

  const AGROAI_FREE_MODELS = [
    { url: "https://text.pollinations.ai/openai", model: "mistral" },
    { url: "https://gen.pollinations.ai/v1/chat/completions", model: "gemini" }
  ];
  const AGROAI_TIMEOUT_MS = 8500;

  const VALID_CATEGORIES = [
    "Fruits",
    "Vegetables & Tubers",
    "Cereals & Millets",
    "Pulses (Legumes)",
    "Oilseeds",
    "Spices & Condiments",
    "Cash & Fibre Crops"
  ];

  const VALID_IMAGES = [
    "assets/images/strawberry.jpg",
    "assets/images/mango.jpg",
    "assets/images/lettuce.jpg",
    "assets/images/avocado.jpg",
    "assets/images/apple.svg",
    "assets/images/basmati.svg",
    "assets/images/millet.svg",
    "assets/images/pulses.svg",
    "assets/images/mustard.svg",
    "assets/images/pepper.svg",
    "assets/images/potato.svg",
    "assets/images/cotton.svg"
  ];

  const STATE_CATALOG = [
    { state: "Maharashtra", cities: ["nagpur", "nashik", "pune", "ratnagiri", "mumbai", "kolhapur"], defaultCity: "Nagpur", store: "Blinkit Fresh Hub — Bandra", storeLoc: "Bandra West, Mumbai, Maharashtra" },
    { state: "Himachal Pradesh", cities: ["kinnaur", "shimla", "kullu", "solan", "manali"], defaultCity: "Shimla", store: "Modern Bazaar Fresh", storeLoc: "Vasant Vihar, New Delhi" },
    { state: "Tamil Nadu", cities: ["ooty", "coonoor", "coimbatore", "madurai", "chennai", "salem", "nilgiris"], defaultCity: "Ooty", store: "Swiggy Instamart — Adyar", storeLoc: "Adyar, Chennai, Tamil Nadu" },
    { state: "Kerala", cities: ["wayanad", "idukki", "kumily", "kochi", "munnar", "ernakulam"], defaultCity: "Wayanad", store: "Lulu Hypermarket Fresh", storeLoc: "Edappally, Kochi, Kerala" },
    { state: "Karnataka", cities: ["coorg", "madikeri", "mandya", "mysuru", "bengaluru", "bangalore"], defaultCity: "Madikeri", store: "Swiggy Instamart — Koramangala", storeLoc: "4th Block, Koramangala, Bengaluru" },
    { state: "Punjab", cities: ["kapurthala", "amritsar", "ludhiana", "jalandhar", "patiala"], defaultCity: "Kapurthala", store: "Reliance Smart Bazaar", storeLoc: "CyberHub, Gurugram, Haryana" },
    { state: "Uttar Pradesh", cities: ["agra", "jhansi", "lucknow", "kanpur", "varanasi", "meerut"], defaultCity: "Lucknow", store: "Blinkit Fresh — Gomti Nagar", storeLoc: "Gomti Nagar, Lucknow, Uttar Pradesh" },
    { state: "Rajasthan", cities: ["bharatpur", "jaipur", "udaipur", "jodhpur", "kota", "alwar"], defaultCity: "Jaipur", store: "Reliance Fresh Signature", storeLoc: "C-Scheme, Jaipur, Rajasthan" },
    { state: "Andhra Pradesh", cities: ["guntur", "vijayawada", "tirupati", "visakhapatnam"], defaultCity: "Guntur", store: "BigBasket Fresh Hub", storeLoc: "Madhapur, Hyderabad, Telangana" },
    { state: "West Bengal", cities: ["darjeeling", "kolkata", "siliguri", "kalimpong"], defaultCity: "Darjeeling", store: "Spencer's Fresh Market", storeLoc: "Park Street, Kolkata, West Bengal" },
    { state: "Gujarat", cities: ["junagadh", "surat", "ahmedabad", "anand", "rajkot"], defaultCity: "Junagadh", store: "Reliance Fresh Mart", storeLoc: "Satellite, Ahmedabad, Gujarat" },
    { state: "Assam", cities: ["jorhat", "guwahati", "dibrugarh", "tezpur"], defaultCity: "Jorhat", store: "BigBasket Instant Hub", storeLoc: "GS Road, Guwahati, Assam" },
    { state: "Madhya Pradesh", cities: ["indore", "bhopal", "ujjain", "sehore"], defaultCity: "Sehore", store: "Blinkit Fresh Express", storeLoc: "Vijay Nagar, Indore, Madhya Pradesh" },
    { state: "Bihar", cities: ["muzaffarpur", "patna", "bhagalpur"], defaultCity: "Muzaffarpur", store: "Reliance Fresh", storeLoc: "Boring Road, Patna, Bihar" },
    { state: "Jammu and Kashmir", cities: ["srinagar", "pampore", "sopore", "anantnag"], defaultCity: "Pampore", store: "Modern Bazaar Select", storeLoc: "Connaught Place, New Delhi" }
  ];

  const CROP_KNOWLEDGE = [
    {
      keywords: ["apple", "kinnaur", "seb"],
      name: "Himachal Kinnaur Apples",
      category: "Fruits",
      variety: "High-Altitude Royal Delicious",
      image: "assets/images/apple.svg",
      storage: "Keep unwashed in a cool, airy basket; rinse just before slicing.",
      nutrition: "Rich in soluble fibre, vitamin C, and natural antioxidants.",
      pairing: "Great fresh, in apple chutney, or stewed with cinnamon."
    },
    {
      keywords: ["orange", "santra", "nagpur", "mandarin", "citrus"],
      name: "Nagpur Santra Oranges",
      category: "Fruits",
      variety: "GI-Tagged Loose-Jacket Santra",
      image: "assets/images/mango.jpg",
      storage: "Store in a ventilated mesh bag away from direct heat for up to 7 days.",
      nutrition: "Rich in vitamin C and refreshing citrus flavonoids.",
      pairing: "Ideal for fresh cold-pressed juice and winter chaat salads."
    },
    {
      keywords: ["mango", "alphonso", "ratnagiri", "hapus", "kesar"],
      name: "Ratnagiri Alphonso Mangoes",
      category: "Fruits",
      variety: "GI-Certified Hapus",
      image: "assets/images/mango.jpg",
      storage: "Keep in breathable paper or hay box until fragrant, then chill briefly before serving.",
      nutrition: "Loaded with vitamin A (beta-carotene), vitamin C, and natural nectar.",
      pairing: "Delicious as aamras, mango lassi, or fresh slices."
    },
    {
      keywords: ["grape", "nashik", "berry", "strawberry", "berries"],
      name: "Nashik Valley Fresh Grapes",
      category: "Fruits",
      variety: "Thompson Seedless Organic",
      image: "assets/images/strawberry.jpg",
      storage: "Keep unwashed with stems intact; rinse lightly just before eating.",
      nutrition: "Contains heart-friendly polyphenols and hydrating natural energy.",
      pairing: "Ideal for crisp snacking and fruit salads."
    },
    {
      keywords: ["avocado", "coorg", "hass"],
      name: "Coorg Hass Avocados",
      category: "Fruits",
      variety: "Single-Origin Shade-Grown",
      image: "assets/images/avocado.jpg",
      storage: "Let ripen at room temperature for 2–3 days until softly yielding.",
      nutrition: "High in healthy monounsaturated fats, potassium, and folate.",
      pairing: "Great on multigrain toast, in salads, or whipped into dips."
    },
    {
      keywords: ["lettuce", "spinach", "palak", "greens", "hydroponic", "nilgiri"],
      name: "Nilgiri Hydroponic Greens",
      category: "Vegetables & Tubers",
      variety: "Zero-Pesticide Tender Leaf",
      image: "assets/images/lettuce.jpg",
      storage: "Wrap loosely in dry kitchen paper inside an airtight container.",
      nutrition: "Provides iron, vitamin K, and clean mineral electrolytes.",
      pairing: "Perfect for crisp bowls, wraps, and quick garlic sautés."
    },
    {
      keywords: ["potato", "alu", "aloo", "agra", "tuber", "tomato", "onion"],
      name: "Agra Himalayan Red Potatoes",
      category: "Vegetables & Tubers",
      variety: "Thin-Skinned Ruby Red",
      image: "assets/images/potato.svg",
      storage: "Keep in a cool, dark breathable sack away from moisture.",
      nutrition: "Provides vitamin B6, potassium, and steady energy.",
      pairing: "Excellent for jeera aloo, roasting, and stuffed parathas."
    },
    {
      keywords: ["basmati", "rice", "chawal", "punjab", "cereal"],
      name: "Punjab Heritage Basmati Rice",
      category: "Cereals & Millets",
      variety: "24-Month Aged Extra-Long",
      image: "assets/images/basmati.svg",
      storage: "Store airtight in a cool dry pantry for peak aged aroma.",
      nutrition: "Naturally gluten-free long-grain aromatic carbohydrate.",
      pairing: "Soak 25 minutes for fluffy biryani, pulao, or steamed rice."
    },
    {
      keywords: ["millet", "foxtail", "ragi", "jowar", "bajra", "kangni", "mandya"],
      name: "Mandya Organic Foxtail Millet",
      category: "Cereals & Millets",
      variety: "Unpolished Siridhanya Grade",
      image: "assets/images/millet.svg",
      storage: "Store in a sealed dry jar; light dry-roasting brings out nutty notes.",
      nutrition: "High in plant protein, iron, and gut-friendly fibre.",
      pairing: "Wonderful for khichdi, South Indian pongal, or crispy dosas."
    },
    {
      keywords: ["dal", "toor", "arhar", "pulse", "pulses", "lentil", "bundelkhand", "chana"],
      name: "Bundelkhand Organic Toor Dal",
      category: "Pulses (Legumes)",
      variety: "Rain-Fed Unpolished Arhar",
      image: "assets/images/pulses.svg",
      storage: "Keep dry in a sealed jar; soak 20–30 minutes before cooking.",
      nutrition: "Rich plant protein, folate, iron, and magnesium.",
      pairing: "Great for homestyle tadka dal and sambar."
    },
    {
      keywords: ["mustard", "sarson", "oilseed", "bharatpur", "groundnut", "sesame"],
      name: "Bharatpur Yellow Mustard Seeds",
      category: "Oilseeds",
      variety: "High-Oil Non-GMO Cultivar",
      image: "assets/images/mustard.svg",
      storage: "Store whole seeds airtight away from stove steam.",
      nutrition: "Natural omega fatty acids, selenium, and wholesome spice oils.",
      pairing: "Ideal for tadka tempering, pickles, and kasundi."
    },
    {
      keywords: ["pepper", "turmeric", "haldi", "cardamom", "spice", "chilli", "tea", "coffee", "saffron"],
      name: "Idukki Malabar Black Pepper",
      category: "Spices & Condiments",
      variety: "High-Piperine Bold Tellicherry",
      image: "assets/images/pepper.svg",
      storage: "Store whole spices in airtight jars out of direct sunlight.",
      nutrition: "Natural piperine / curcumin compounds rich in protective antioxidants.",
      pairing: "Enhances rasam, curries, haldi milk, and spiced brews."
    },
    {
      keywords: ["cotton", "fibre", "guntur", "jute"],
      name: "Guntur Extra-Long Staple Cotton",
      category: "Cash & Fibre Crops",
      variety: "32mm Extra-Long Staple Lint",
      image: "assets/images/cotton.svg",
      storage: "Kept dry and baled for textile purity.",
      nutrition: "100% biodegradable natural cellulose fibre.",
      pairing: "Spun into breathable organic fabrics."
    }
  ];

  const EXTRA_MINT_IDEAS = [
    {
      name: "Wayanad Organic Lakadong Turmeric",
      variety: "High-Curcumin Whole Dried Haldi",
      category: "Spices & Condiments",
      farm: "Sahyadri Tribal Spice Co-op",
      location: "Wayanad, Kerala",
      farmer: "Anitha Kumari",
      image: "assets/images/pepper.svg",
      storeName: "Lulu Hypermarket Fresh",
      storeLoc: "Edappally, Kochi, Kerala",
      mintMode: "complete"
    },
    {
      name: "Darjeeling First Flush Spring Tea",
      variety: "Single-Estate Whole Leaf",
      category: "Cash & Fibre Crops",
      farm: "Kurseong Mist Organic Garden",
      location: "Darjeeling, West Bengal",
      farmer: "Tenzing Sherpa",
      image: "assets/images/lettuce.jpg",
      storeName: "Spencer's Fresh Market",
      storeLoc: "Park Street, Kolkata, West Bengal",
      mintMode: "complete"
    },
    {
      name: "Nagpur Santra Mandarin Oranges",
      variety: "GI-Tagged Loose-Jacket Santra",
      category: "Fruits",
      farm: "Vidarbha Citrus Krishi Farms",
      location: "Nagpur, Maharashtra",
      farmer: "Suresh Deshmukh",
      image: "assets/images/mango.jpg",
      storeName: "Blinkit Fresh Hub — Powai",
      storeLoc: "Powai, Mumbai, Maharashtra",
      mintMode: "complete"
    },
    {
      name: "Junagadh Gir Kesar Mangoes",
      variety: "Naturally Hay-Ripened Kesar",
      category: "Fruits",
      farm: "Saurashtra Gir Orchard Collective",
      location: "Junagadh, Gujarat",
      farmer: "Bhavesh Patel",
      image: "assets/images/mango.jpg",
      storeName: "Reliance Fresh Mart",
      storeLoc: "Satellite, Ahmedabad, Gujarat",
      mintMode: "stage1"
    }
  ];

  let extraIdeaIdx = 0;

  /* ==========================================================================
     AgroAi Free Open-Model Connector (Mistral -> Gemini -> Smart Support)
     ========================================================================== */
  async function callAgroAiModel(messages, options = {}) {
    for (const target of AGROAI_FREE_MODELS) {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), AGROAI_TIMEOUT_MS) : null;
      try {
        const resp = await fetch(target.url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            model: options.model || target.model,
            messages,
            temperature: options.temperature ?? 0.45
          }),
          signal: controller ? controller.signal : undefined
        });
        if (timer) clearTimeout(timer);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

        const rawText = await resp.text();
        let content = rawText;
        try {
          const parsed = JSON.parse(rawText);
          content = parsed?.choices?.[0]?.message?.content || parsed?.text || rawText;
        } catch (jsonErr) {
          // Non-JSON plain response
        }

        const clean = String(content || "").trim();
        if (clean.length > 0) {
          return { live: true, model: target.model, text: clean };
        }
      } catch (err) {
        if (timer) clearTimeout(timer);
      }
    }

    return { live: false, model: "local-support", text: "" };
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatSafeSupportHtml(rawText, batches) {
    const escaped = escapeHtml(rawText);
    const formatted = escaped
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");

    const mentionedIds = [];
    const idMatches = rawText.match(/AGRI-\d{4}-[A-Z]{3}-\d{4}/g) || [];
    idMatches.forEach((id) => {
      if (!mentionedIds.includes(id) && batches.some((b) => b.id === id)) {
        mentionedIds.push(id);
      }
    });

    const paragraphs = formatted
      .split(/\n{2,}/)
      .map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`)
      .join("");

    const tracePills = mentionedIds.length
      ? `<div class="ai-pill-wrap">${mentionedIds
          .map((id) => `<button type="button" class="ai-trace-pill" data-ai-trace-id="${escapeHtml(id)}">View ${escapeHtml(id)}</button>`)
          .join("")}</div>`
      : "";

    return paragraphs + tracePills;
  }

  function findStateMatch(text) {
    const lower = String(text || "").toLowerCase();
    for (const entry of STATE_CATALOG) {
      if (lower.includes(entry.state.toLowerCase())) {
        const matchedCity = entry.cities.find((c) => lower.includes(c));
        const cityLabel = matchedCity ? matchedCity.charAt(0).toUpperCase() + matchedCity.slice(1) : entry.defaultCity;
        return { ...entry, resolvedLocation: `${cityLabel}, ${entry.state}` };
      }
      const matchedCity = entry.cities.find((c) => lower.includes(c));
      if (matchedCity) {
        const cityLabel = matchedCity.charAt(0).toUpperCase() + matchedCity.slice(1);
        return { ...entry, resolvedLocation: `${cityLabel}, ${entry.state}` };
      }
    }
    return null;
  }

  function findCropKnowledge(text, fallbackCategory) {
    const lower = String(text || "").toLowerCase();
    for (const crop of CROP_KNOWLEDGE) {
      if (crop.keywords.some((k) => lower.includes(k))) {
        return crop;
      }
    }
    if (fallbackCategory) {
      return CROP_KNOWLEDGE.find((c) => c.category === fallbackCategory) || CROP_KNOWLEDGE[0];
    }
    return null;
  }

  function scoreBatchMatch(batch, queryLower) {
    let score = 0;
    const fields = [
      batch.id,
      batch.name,
      batch.variety,
      batch.category,
      batch.region,
      batch.farmer?.farm,
      batch.farmer?.location,
      batch.farmer?.name
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (queryLower.includes(batch.id.toLowerCase())) score += 100;
    const tokens = queryLower.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((t) => t.length >= 3);
    tokens.forEach((tok) => {
      if (fields.includes(tok)) score += 3;
      if (batch.name.toLowerCase().includes(tok)) score += 5;
      if ((batch.farmer?.location || "").toLowerCase().includes(tok)) score += 4;
    });
    return score;
  }

  function appendChatBubble(container, role, htmlContent) {
    if (!container) return null;
    const wrapper = document.createElement("div");
    wrapper.className = `ai-msg-row ${role === "user" ? "ai-msg-user" : "ai-msg-bot"}`;
    wrapper.innerHTML = `<div class="ai-msg-bubble">${htmlContent}</div>`;
    container.appendChild(wrapper);
    container.scrollTop = container.scrollHeight;
    return wrapper;
  }

  function setSupportStatus(pillEl, mode) {
    if (!pillEl) return;
    pillEl.classList.remove("ai-thinking-pill");
    if (mode === "thinking") {
      pillEl.textContent = "• Typing...";
      pillEl.classList.add("ai-thinking-pill");
    } else {
      pillEl.textContent = "• Online";
    }
  }

  /* ==========================================================================
     1. HOME SUPPORT AGENT: AgroAi Fresh Produce Customer Care
     ========================================================================== */
  function buildAgribaseContextSummary() {
    const batches = window.LedgerEngine ? window.LedgerEngine.getAllBatches() : [];
    const ctrlState = window.AgriController ? window.AgriController.getState() : {};
    const activeBatch = batches.find((b) => b.id === ctrlState.currentBatchId) || batches[0] || null;
    const weatherToday = ctrlState.latestWeather?.days?.[0]
      ? `Today origin weather (${ctrlState.latestWeather.label}): high ${Math.round(ctrlState.latestWeather.days[0].max)}C, low ${Math.round(ctrlState.latestWeather.days[0].min)}C.`
      : "";

    const catalogLines = batches.map((b) => {
      return `- ${b.id}: ${b.name} (${b.variety}), Category: ${b.category}, Origin: ${b.farmer?.farm}, ${b.farmer?.location} (${b.region || "India"}), Farmer: ${b.farmer?.name}, Harvested: ${b.harvestDate}, Status: ${b.statusLabel}`;
    });

    return {
      batches,
      activeBatch,
      systemPrompt: [
        "You are AgroAi, a friendly customer care representative helping shoppers understand Indian farm produce.",
        "Speak simply, warmly, and concisely like helpful customer care (short paragraphs, easy to read).",
        "Use ONLY the produce records below when referencing stored batches and include their Batch ID.",
        "Do NOT use technical crypto/hash jargon.",
        activeBatch ? `Currently viewed item: ${activeBatch.id} (${activeBatch.name} from ${activeBatch.farmer?.location}).` : "",
        weatherToday,
        `Produce Inventory (${batches.length} items):\n${catalogLines.join("\n")}`
      ]
        .filter(Boolean)
        .join("\n\n")
    };
  }

  function buildOfflineHomeSupportReply(userText) {
    const q = String(userText || "").trim();
    const qLower = q.toLowerCase();
    const batches = window.LedgerEngine ? window.LedgerEngine.getAllBatches() : [];
    const ctrlState = window.AgriController ? window.AgriController.getState() : {};
    const currentBatch = batches.find((b) => b.id === ctrlState.currentBatchId) || batches[0] || null;

    if (/^(hi|hello|hey|namaste|help|good morning|good evening)/i.test(qLower)) {
      return `
        <p>Hi there! Welcome to <strong>AgroAi Support</strong>. How can I help you today?</p>
        <p>You can ask me about any of our <strong>${batches.length} produce items</strong> — farm origin, freshness, storage tips, or cooking ideas.</p>
      `;
    }

    if (/(list|all produce|all batches|available|what do you have|catalog|items)/i.test(qLower)) {
      const makeTags = (arr) =>
        arr.map((b) => `<button type="button" class="ai-trace-pill" data-ai-trace-id="${escapeHtml(b.id)}">${escapeHtml(b.name)}</button>`).join("");
      return `
        <p>We currently have <strong>${batches.length} verified harvests</strong> ready to view:</p>
        <div class="ai-pill-wrap">${makeTags(batches)}</div>
        <p style="font-size:0.78rem; color: var(--text-muted);">Tap any produce item above to view its full farm journey.</p>
      `;
    }

    let bestBatch = null;
    let bestScore = 0;
    batches.forEach((b) => {
      const s = scoreBatchMatch(b, qLower);
      if (s > bestScore) {
        bestScore = s;
        bestBatch = b;
      }
    });

    if (!bestBatch && /(this|current|fresh|store|storage|tip|recipe|cook|nutrition)/i.test(qLower)) {
      bestBatch = currentBatch;
    }

    if (bestBatch) {
      const info = findCropKnowledge(`${bestBatch.name} ${q}`, bestBatch.category);
      const lastStage = bestBatch.stages[bestBatch.stages.length - 1];
      return `
        <p>Here are the details for <strong>${escapeHtml(bestBatch.name)}</strong> (${escapeHtml(bestBatch.id)}):</p>
        <p>It comes from <strong>${escapeHtml(bestBatch.farmer.farm)}</strong> in <strong>${escapeHtml(bestBatch.farmer.location)}</strong> (farmer: ${escapeHtml(bestBatch.farmer.name)}), harvested on <strong>${escapeHtml(bestBatch.harvestDate)}</strong> and currently <strong>${escapeHtml(bestBatch.statusLabel)}</strong>${lastStage ? ` at ${escapeHtml(lastStage.facility)}` : ""}.</p>
        ${info ? `<p><strong>Care &amp; Tips:</strong> ${escapeHtml(info.storage)} ${escapeHtml(info.nutrition)} <em>Best for:</em> ${escapeHtml(info.pairing)}</p>` : ""}
        <div class="ai-pill-wrap"><button type="button" class="ai-trace-pill" data-ai-trace-id="${escapeHtml(bestBatch.id)}">View ${escapeHtml(bestBatch.name)} Details</button></div>
      `;
    }

    const genericCrop = findCropKnowledge(q);
    if (genericCrop) {
      return `
        <p>I checked our current produce list and <strong>"${escapeHtml(q)}"</strong> isn't added yet — though you can add it anytime in the <strong>Add &amp; Mint</strong> tab!</p>
        <p><strong>Helpful info:</strong> ${escapeHtml(genericCrop.storage)} ${escapeHtml(genericCrop.nutrition)}</p>
      `;
    }

    return `
      <p>Happy to help! You can ask me about any item in our store (such as <em>Himachal Kinnaur Apples</em>, <em>Idukki Black Pepper</em>, or <em>Punjab Basmati Rice</em>), how fresh it is, or how to store it.</p>
    `;
  }

  function initHomeAgroAi() {
    const messagesEl = document.getElementById("home-ai-messages");
    const formEl = document.getElementById("home-ai-form");
    const inputEl = document.getElementById("home-ai-input");
    const sendBtn = document.getElementById("btn-home-ai-send");
    const clearBtn = document.getElementById("btn-home-ai-clear");
    const promptsWrap = document.getElementById("home-ai-prompts");
    const statusEl = document.getElementById("home-ai-provider-pill");
    if (!messagesEl || !formEl || !inputEl) return;

    const chatHistory = [];

    function seedGreeting() {
      messagesEl.innerHTML = "";
      chatHistory.length = 0;
      const batches = window.LedgerEngine ? window.LedgerEngine.getAllBatches() : [];
      appendChatBubble(
        messagesEl,
        "bot",
        `<p>Hi! I'm <strong>AgroAi</strong>, your fresh produce customer care assistant. We currently track <strong>${batches.length} Indian harvests</strong> — ask me anything about origin, freshness, or storage!</p>`
      );
      setSupportStatus(statusEl, "online");
    }

    async function askHomeAI(promptText) {
      const clean = String(promptText || "").trim();
      if (!clean) return;

      appendChatBubble(messagesEl, "user", `<p>${escapeHtml(clean)}</p>`);
      inputEl.value = "";
      if (sendBtn) sendBtn.disabled = true;
      setSupportStatus(statusEl, "thinking");

      const typingEl = appendChatBubble(
        messagesEl,
        "bot",
        `<p class="ai-typing-indicator">AgroAi is checking that for you...</p>`
      );

      const { batches, systemPrompt } = buildAgribaseContextSummary();
      chatHistory.push({ role: "user", content: clean });

      const llmRes = await callAgroAiModel(
        [{ role: "system", content: systemPrompt }, ...chatHistory.slice(-6)],
        { temperature: 0.45 }
      );

      if (typingEl && typingEl.parentNode) {
        typingEl.parentNode.removeChild(typingEl);
      }

      if (llmRes.live) {
        chatHistory.push({ role: "assistant", content: llmRes.text });
        appendChatBubble(messagesEl, "bot", formatSafeSupportHtml(llmRes.text, batches));
      } else {
        appendChatBubble(messagesEl, "bot", buildOfflineHomeSupportReply(clean));
      }

      setSupportStatus(statusEl, "online");
      if (sendBtn) sendBtn.disabled = false;
      return llmRes;
    }

    seedGreeting();

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      askHomeAI(inputEl.value);
    });

    if (promptsWrap) {
      promptsWrap.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-prompt]");
        if (chip) askHomeAI(chip.getAttribute("data-prompt"));
      });
    }

    if (clearBtn) clearBtn.addEventListener("click", seedGreeting);

    messagesEl.addEventListener("click", (e) => {
      const traceBtn = e.target.closest("[data-ai-trace-id]");
      if (traceBtn && window.AgriController) {
        const id = traceBtn.getAttribute("data-ai-trace-id");
        window.AgriController.routeTrace(id, { source: "agroai-support", view: "view-trace", scroll: true });
      }
    });

    document.addEventListener("agritrace:batch-traced", (e) => {
      const batch = e.detail?.batch;
      if (!batch) return;
      const firstChip = promptsWrap?.querySelector(".ai-prompt-chip");
      if (firstChip) {
        firstChip.textContent = `About ${batch.name.split(" ").slice(0, 3).join(" ")}`;
        firstChip.setAttribute("data-prompt", `Tell me about ${batch.id} (${batch.name}) — origin, freshness and tips.`);
      }
    });

    window.AgriAIAgents = window.AgriAIAgents || {};
    window.AgriAIAgents.askHomeAI = askHomeAI;
    window.AgriAIAgents.callAgroAiModel = callAgroAiModel;
  }

  /* ==========================================================================
     2. ADD & MINT SUPPORT AGENT: AgroAi Verify, Edit & Confirm Workflow
     ========================================================================== */
  function readDraftFromForm() {
    return {
      farm: document.getElementById("form-farm")?.value?.trim() || "",
      location: document.getElementById("form-location")?.value?.trim() || "",
      farmer: document.getElementById("form-farmer")?.value?.trim() || "",
      harvestDate: document.getElementById("form-harvest-date")?.value?.trim() || new Date(Date.now() - 2 * 86400000).toISOString().split("T")[0],
      name: document.getElementById("form-name")?.value?.trim() || "",
      variety: document.getElementById("form-variety")?.value?.trim() || "",
      category: document.getElementById("form-category")?.value || "Fruits",
      image: document.getElementById("form-image-preset")?.value || "assets/images/mango.jpg",
      storeName: document.getElementById("form-store-name")?.value?.trim() || "",
      storeLoc: document.getElementById("form-store-loc")?.value?.trim() || "",
      mintMode: document.getElementById("form-mint-mode")?.value || "complete"
    };
  }

  function applyDraftToMintForm(draft) {
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.value = val;
    };
    setVal("form-farm", draft.farm);
    setVal("form-location", draft.location);
    setVal("form-farmer", draft.farmer);
    setVal("form-harvest-date", draft.harvestDate);
    setVal("form-name", draft.name);
    setVal("form-variety", draft.variety);
    setVal("form-category", draft.category);
    setVal("form-image-preset", draft.image);
    setVal("form-store-name", draft.storeName);
    setVal("form-store-loc", draft.storeLoc);
    setVal("form-mint-mode", draft.mintMode);
  }

  function validateDraftAccuracy(draft, explicitStateMentioned = true) {
    const warnings = [];
    const existing = window.LedgerEngine ? window.LedgerEngine.getAllBatches() : [];
    const dup = existing.find((b) => b.name.toLowerCase() === (draft.name || "").toLowerCase());
    if (dup) {
      warnings.push(`A produce item named "${draft.name}" (${dup.id}) is already in Agribase. You can rename it or still add this as a new batch.`);
    }
    if (!explicitStateMentioned) {
      warnings.push(`State wasn't specified, so I used "${draft.location}". You can change the state if needed.`);
    }
    if (!draft.farmer || draft.farmer.length < 2) {
      warnings.push("Farmer name is empty — please verify or change it.");
    }
    if (!draft.farm || draft.farm.length < 2) {
      warnings.push("Farm name is required.");
    }
    if (!draft.location || !draft.location.includes(",")) {
      warnings.push("Please make sure Location includes 'City, State' so the state Batch ID is accurate.");
    }
    return warnings;
  }

  function parseDraftOrEdit(promptText, baseDraft) {
    const text = String(promptText || "").trim();
    const lower = text.toLowerCase();

    // Suggestion shortcut
    if (!baseDraft && /(suggest|recommend|idea|sample|example)/i.test(lower)) {
      const pick = EXTRA_MINT_IDEAS[extraIdeaIdx % EXTRA_MINT_IDEAS.length];
      extraIdeaIdx++;
      return {
        isEdit: false,
        explicitStateMentioned: true,
        assistantNote: `Here's a suggested produce batch for <strong>${escapeHtml(pick.location)}</strong>. Please check if everything looks right before adding:`,
        draft: { ...pick, harvestDate: new Date(Date.now() - 2 * 86400000).toISOString().split("T")[0] }
      };
    }

    const current = baseDraft ? { ...baseDraft } : readDraftFromForm();
    const isEditMode =
      Boolean(baseDraft) &&
      (/\b(change|edit|update|set|replace|make it|switch|rename|actually|instead|wrong|fix|modify)\b/i.test(lower) ||
        /^(farmer|farm|state|location|city|name|produce|category|store|date|stage)\b/i.test(lower));

    const matchedState = findStateMatch(text);
    const matchedCrop = findCropKnowledge(text);

    const nextDraft = { ...current };
    const changedFields = [];

    if (!isEditMode) {
      let extractedName = "";
      const addMatch = text.match(/(?:add|mint|create|register|new)\s+([a-zA-Z][a-zA-Z\s&-]{2,42}?)(?=\s+(?:from|in|at|by|grown|farmer|for|stage|ready|as)\b|$)/i);
      if (addMatch) {
        extractedName = addMatch[1]
          .replace(/\b(a|an|the|batch|produce|crop|some|organic)\b/gi, "")
          .replace(/\s+/g, " ")
          .trim();
      }
      nextDraft.name = extractedName.length >= 3
        ? extractedName.split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
        : matchedCrop
        ? matchedCrop.name
        : current.name || "Organic Indian Harvest";

      nextDraft.location = matchedState ? matchedState.resolvedLocation : current.location || "Nashik, Maharashtra";
      const cityOnly = nextDraft.location.split(",")[0].trim();

      const farmerMatch = text.match(/(?:grown by|grower|farmer(?:\s+name)?(?:\s+is|:)?|by)\s+([a-zA-Z]+(?:\s+[a-zA-Z]+){0,2})/i);
      if (farmerMatch && !/^(stage|market|store|farm|india)$/i.test(farmerMatch[1].trim())) {
        const cleanFarmer = farmerMatch[1].replace(/^farmer\s+/i, "").trim();
        nextDraft.farmer = cleanFarmer.split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
      } else if (!nextDraft.farmer) {
        nextDraft.farmer = "Rajesh Deshmukh";
      }

      const farmMatch = text.match(/(?:farm\s*name\s*[:=-]\s*|at\s+)([a-zA-Z][a-zA-Z\s&'-]{2,40}?(?:farms?|orchards?|estate|garden|co-op|agro))/i);
      nextDraft.farm = farmMatch ? farmMatch[1].trim() : `${cityOnly} Green Krishi Farms`;

      nextDraft.variety = matchedCrop ? matchedCrop.variety : current.variety || "Farm Fresh Desi Select";
      nextDraft.image = matchedCrop ? matchedCrop.image : current.image;
      nextDraft.category = detectCategory(lower, matchedCrop ? matchedCrop.category : current.category);
      nextDraft.storeName = matchedState ? matchedState.store : current.storeName || "Blinkit Fresh Hub — Powai";
      nextDraft.storeLoc = matchedState ? matchedState.storeLoc : current.storeLoc || "Powai, Mumbai, Maharashtra";
      nextDraft.mintMode = /stage\s*1|transit|harvest only/i.test(lower) ? "stage1" : "complete";
      nextDraft.harvestDate = /today/i.test(lower)
        ? new Date().toISOString().split("T")[0]
        : current.harvestDate || new Date(Date.now() - 2 * 86400000).toISOString().split("T")[0];

      return {
        isEdit: false,
        explicitStateMentioned: Boolean(matchedState),
        assistantNote: "I've prepared the details below. Please confirm if everything is correct, or tell me what you'd like to change:",
        draft: nextDraft
      };
    }

    // Targeted edit parsing on an existing pending draft
    const farmerEdit = text.match(/(?:farmer(?:\s+name)?\s+(?:to|as|is)|by)\s+([a-zA-Z][a-zA-Z\s.]{1,34})$/i);
    if (farmerEdit) {
      nextDraft.farmer = farmerEdit[1].trim().split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
      changedFields.push(`Farmer -> ${nextDraft.farmer}`);
    }

    const farmEdit = text.match(/(?:farm(?:\s+name)?\s+(?:to|as|is))\s+([a-zA-Z0-9\s&'-]{2,45})$/i);
    if (farmEdit && !/farmer/i.test(lower.slice(0, 12))) {
      nextDraft.farm = farmEdit[1].trim();
      changedFields.push(`Farm -> ${nextDraft.farm}`);
    }

    const nameEdit = text.match(/(?:rename(?:\s+it)?|produce(?:\s+name)?|name|item|crop)\s+(?:to|as|is)\s+([a-zA-Z0-9\s&-]{2,45})$/i);
    if (nameEdit && !/farmer|farm|store/i.test(nameEdit[0].split(/\s+/)[0])) {
      nextDraft.name = nameEdit[1].trim().split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
      const reCrop = findCropKnowledge(nextDraft.name);
      if (reCrop) {
        nextDraft.category = reCrop.category;
        nextDraft.image = reCrop.image;
      }
      changedFields.push(`Produce -> ${nextDraft.name}`);
    }

    if (matchedState || /(?:state|location|city)\s+(?:to|as|is)/i.test(lower)) {
      if (matchedState) {
        nextDraft.location = matchedState.resolvedLocation;
        const newCity = matchedState.resolvedLocation.split(",")[0].trim();
        if (!farmEdit) nextDraft.farm = `${newCity} Green Krishi Farms`;
        nextDraft.storeName = matchedState.store;
        nextDraft.storeLoc = matchedState.storeLoc;
      } else {
        const locEdit = text.match(/(?:state|location|city)\s+(?:to|as|is)\s+([a-zA-Z,\s]{2,40})$/i);
        if (locEdit) nextDraft.location = locEdit[1].trim();
      }
      changedFields.push(`Origin -> ${nextDraft.location}`);
    }

    const dateMatch = text.match(/\b(\d{4}-\d{2}-\d{2})\b/);
    if (dateMatch) {
      nextDraft.harvestDate = dateMatch[1];
      changedFields.push(`Harvest Date -> ${nextDraft.harvestDate}`);
    } else if (/today/i.test(lower)) {
      nextDraft.harvestDate = new Date().toISOString().split("T")[0];
      changedFields.push(`Harvest Date -> ${nextDraft.harvestDate}`);
    } else if (/yesterday/i.test(lower)) {
      nextDraft.harvestDate = new Date(Date.now() - 86400000).toISOString().split("T")[0];
      changedFields.push(`Harvest Date -> ${nextDraft.harvestDate}`);
    }

    if (/stage\s*1|transit/i.test(lower)) {
      nextDraft.mintMode = "stage1";
      changedFields.push("Workflow -> Stage 1 Only");
    } else if (/5[- ]?stage|complete|market|shelf|full/i.test(lower)) {
      nextDraft.mintMode = "complete";
      changedFields.push("Workflow -> Full 5-Stage Market Ready");
    }

    const storeEdit = text.match(/(?:store(?:\s+name)?\s+(?:to|as|is))\s+([a-zA-Z0-9\s&'-]{2,40})$/i);
    if (storeEdit) {
      nextDraft.storeName = storeEdit[1].trim();
      changedFields.push(`Store -> ${nextDraft.storeName}`);
    }

    const detectedCat = detectCategory(lower, "");
    if (detectedCat && /category/i.test(lower)) {
      nextDraft.category = detectedCat;
      changedFields.push(`Category -> ${detectedCat}`);
    }

    return {
      isEdit: true,
      explicitStateMentioned: true,
      changedFields,
      assistantNote: changedFields.length
        ? `Updated (${changedFields.join(", ")}). Please confirm the updated details below:`
        : "I reviewed your update — here are the latest details to confirm:",
      draft: nextDraft
    };
  }

  function detectCategory(lower, fallback) {
    if (/fruit|apple|mango|orange|grape|banana|avocado|berry/i.test(lower)) return "Fruits";
    if (/veg|tomato|potato|spinach|palak|lettuce|onion|tuber|greens/i.test(lower)) return "Vegetables & Tubers";
    if (/rice|basmati|wheat|millet|ragi|jowar|bajra|cereal|grain/i.test(lower)) return "Cereals & Millets";
    if (/dal|pulse|lentil|arhar|toor|chana|moong/i.test(lower)) return "Pulses (Legumes)";
    if (/mustard|oil|groundnut|sesame|soybean/i.test(lower)) return "Oilseeds";
    if (/spice|pepper|turmeric|haldi|chilli|chili|cardamom|saffron|clove|ginger/i.test(lower)) return "Spices & Condiments";
    if (/cotton|tea|coffee|jute|sugarcane|fibre/i.test(lower)) return "Cash & Fibre Crops";
    return fallback;
  }

  function extractJsonFromText(rawText) {
    const trimmed = String(rawText || "").trim();
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fenced ? fenced[1].trim() : trimmed;
    const startIdx = candidate.indexOf("{");
    const endIdx = candidate.lastIndexOf("}");
    if (startIdx === -1 || endIdx <= startIdx) return null;
    try {
      return JSON.parse(candidate.slice(startIdx, endIdx + 1));
    } catch (e) {
      return null;
    }
  }

  function initMintAgroAi() {
    const messagesEl = document.getElementById("mint-ai-messages");
    const formEl = document.getElementById("mint-ai-form");
    const inputEl = document.getElementById("mint-ai-input");
    const sendBtn = document.getElementById("btn-mint-ai-send");
    const clearBtn = document.getElementById("btn-mint-ai-clear");
    const promptsWrap = document.getElementById("mint-ai-prompts");
    const mintFormEl = document.getElementById("create-batch-form");
    const statusEl = document.getElementById("mint-ai-provider-pill");
    if (!messagesEl || !formEl || !inputEl) return;

    let pendingDraft = null;

    function seedSupportGreeting() {
      messagesEl.innerHTML = "";
      pendingDraft = null;
      appendChatBubble(
        messagesEl,
        "bot",
        `<p>Hi! I'm <strong>AgroAi Support</strong>. Tell me what produce you'd like to add (crop, farmer, state), and I'll verify the details with you so you can edit anything before saving.</p>`
      );
      setSupportStatus(statusEl, "online");
    }

    function renderConfirmationCard(draft, noteHtml, warnings) {
      const stateCode = window.AgriController?.extractStateCode
        ? window.AgriController.extractStateCode(draft.location)
        : "IND";
      const year = (draft.harvestDate || "2026").slice(0, 4);

      const warnHtml = warnings.length
        ? `<div class="agroai-warn-box"><strong>Quick Check:</strong> ${warnings.map(escapeHtml).join(" ")}</div>`
        : "";

      return `
        <p>${noteHtml}</p>
        <div class="agroai-confirm-card">
          <div class="agroai-confirm-row"><span>Produce</span><strong>${escapeHtml(draft.name)} (${escapeHtml(draft.category)})</strong></div>
          <div class="agroai-confirm-row"><span>Farm</span><strong>${escapeHtml(draft.farm)}</strong></div>
          <div class="agroai-confirm-row"><span>Location (State)</span><strong>${escapeHtml(draft.location)}</strong></div>
          <div class="agroai-confirm-row"><span>Farmer</span><strong>${escapeHtml(draft.farmer)}</strong></div>
          <div class="agroai-confirm-row"><span>Harvest Date</span><strong>${escapeHtml(draft.harvestDate)}</strong></div>
          <div class="agroai-confirm-row"><span>Store &amp; Stages</span><strong>${escapeHtml(draft.storeName)} • ${draft.mintMode === "stage1" ? "Stage 1 Only" : "Full 5 Stages"}</strong></div>
          <div class="agroai-confirm-row"><span>New Batch ID</span><code>AGRI-${escapeHtml(year)}-${escapeHtml(stateCode)}-XXXX</code></div>
          ${warnHtml}
        </div>
        <div class="ai-pill-wrap">
          <button type="button" class="btn-primary" data-agroai-confirm="1" style="padding:7px 14px; font-size:0.8rem;">
            Yes, Confirm &amp; Add Produce
          </button>
          <button type="button" class="btn-secondary" data-agroai-edit-menu="1" style="padding:6px 12px; font-size:0.78rem;">
            Make a Change
          </button>
        </div>
      `;
    }

    function executeConfirmedMint() {
      if (!mintFormEl) return;
      if (pendingDraft) applyDraftToMintForm(pendingDraft);
      mintFormEl.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      const addedName = pendingDraft?.name || document.getElementById("form-name")?.value || "produce batch";
      pendingDraft = null;
      appendChatBubble(
        messagesEl,
        "bot",
        `<p>Confirmed and added <strong>${escapeHtml(addedName)}</strong> to Agribase! Need help adding another harvest?</p>`
      );
    }

    async function handleMintSupportMessage(promptText) {
      const clean = String(promptText || "").trim();
      if (!clean) return;

      appendChatBubble(messagesEl, "user", `<p>${escapeHtml(clean)}</p>`);
      inputEl.value = "";

      // Explicit confirmation via text reply when a draft is waiting
      if (pendingDraft && /^(yes|yep|yeah|confirm|correct|looks good|ok|okay|save it|add it|mint it|proceed)\b/i.test(clean.toLowerCase())) {
        executeConfirmedMint();
        return { confirmed: true };
      }

      if (sendBtn) sendBtn.disabled = true;
      setSupportStatus(statusEl, "thinking");

      const typingEl = appendChatBubble(
        messagesEl,
        "bot",
        `<p class="ai-typing-indicator">AgroAi is checking those details...</p>`
      );

      const fallbackParsed = parseDraftOrEdit(clean, pendingDraft);
      const todayIso = new Date().toISOString().split("T")[0];
      const draftContext = pendingDraft ? `Current pending draft JSON:\n${JSON.stringify(pendingDraft)}` : "No draft yet.";

      const systemPrompt = [
        "You are AgroAi, a friendly customer-care intake agent helping a user add or edit Indian produce details BEFORE saving.",
        "Return ONLY valid JSON with these keys:",
        '{"farm":string,"location":"City, State","farmer":string,"harvestDate":"YYYY-MM-DD","name":string,"variety":string,"category":"one of: Fruits | Vegetables & Tubers | Cereals & Millets | Pulses (Legumes) | Oilseeds | Spices & Condiments | Cash & Fibre Crops","image":"one of: ' + VALID_IMAGES.join(", ") + '","storeName":string,"storeLoc":string,"mintMode":"complete or stage1","assistantNote":"short polite customer-care message asking user to confirm or edit"}',
        `Today's date is ${todayIso}.`,
        "If the user is asking to edit/change part of the current pending draft, preserve all other fields from the pending draft and ONLY update what the user asked to change.",
        draftContext
      ].join("\n");

      const llmRes = await callAgroAiModel(
        [
          { role: "system", content: systemPrompt },
          { role: "user", content: clean }
        ],
        { temperature: 0.25 }
      );

      if (typingEl && typingEl.parentNode) {
        typingEl.parentNode.removeChild(typingEl);
      }

      let finalDraft = { ...fallbackParsed.draft };
      let note = fallbackParsed.assistantNote;

      // Keep local edit precision if user gave explicit "change <field> to ..." so fields never accidentally drift,
      // otherwise blend free model intelligence safely!
      if (llmRes.live && !fallbackParsed.isEdit) {
        const parsedJson = extractJsonFromText(llmRes.text);
        if (parsedJson) {
          finalDraft = {
            farm: parsedJson.farm && parsedJson.farm.length >= 2 ? String(parsedJson.farm) : fallbackParsed.draft.farm,
            location: parsedJson.location && parsedJson.location.length >= 2 ? String(parsedJson.location) : fallbackParsed.draft.location,
            farmer: parsedJson.farmer ? String(parsedJson.farmer) : fallbackParsed.draft.farmer,
            harvestDate: /^\d{4}-\d{2}-\d{2}$/.test(parsedJson.harvestDate || "") ? parsedJson.harvestDate : fallbackParsed.draft.harvestDate,
            name: parsedJson.name ? String(parsedJson.name) : fallbackParsed.draft.name,
            variety: parsedJson.variety ? String(parsedJson.variety) : fallbackParsed.draft.variety,
            category: VALID_CATEGORIES.includes(parsedJson.category) ? parsedJson.category : fallbackParsed.draft.category,
            image: VALID_IMAGES.includes(parsedJson.image) ? parsedJson.image : fallbackParsed.draft.image,
            storeName: parsedJson.storeName ? String(parsedJson.storeName) : fallbackParsed.draft.storeName,
            storeLoc: parsedJson.storeLoc ? String(parsedJson.storeLoc) : fallbackParsed.draft.storeLoc,
            mintMode: parsedJson.mintMode === "stage1" ? "stage1" : fallbackParsed.draft.mintMode
          };
          if (parsedJson.assistantNote) note = escapeHtml(String(parsedJson.assistantNote));
        }
      }

      pendingDraft = finalDraft;
      applyDraftToMintForm(finalDraft);

      const warnings = validateDraftAccuracy(finalDraft, fallbackParsed.explicitStateMentioned || Boolean(pendingDraft?.location?.includes(",")));
      appendChatBubble(messagesEl, "bot", renderConfirmationCard(finalDraft, note, warnings));

      if (window.AgriController?.showToast) {
        window.AgriController.showToast(`AgroAi ready to confirm "${finalDraft.name}"`);
      }

      setSupportStatus(statusEl, "online");
      if (sendBtn) sendBtn.disabled = false;
      return { llmLive: llmRes.live, draft: finalDraft };
    }

    seedSupportGreeting();

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      handleMintSupportMessage(inputEl.value);
    });

    if (promptsWrap) {
      promptsWrap.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-mint-prompt]");
        if (chip) handleMintSupportMessage(chip.getAttribute("data-mint-prompt"));
      });
    }

    if (clearBtn) clearBtn.addEventListener("click", seedSupportGreeting);

    // Handle Confirm & Change buttons directly inside support bubbles
    messagesEl.addEventListener("click", (e) => {
      const confirmBtn = e.target.closest("[data-agroai-confirm]");
      if (confirmBtn) {
        executeConfirmedMint();
        return;
      }

      const editMenuBtn = e.target.closest("[data-agroai-edit-menu]");
      if (editMenuBtn) {
        appendChatBubble(
          messagesEl,
          "bot",
          `
            <p>Sure! Just tell me what to change (for example: <em>"Change farmer to Suresh"</em>, <em>"Change state to Gujarat"</em>, or <em>"Make it Stage 1 only"</em>), or pick a quick change:</p>
            <div class="ai-pill-wrap">
              <button type="button" class="ai-trace-pill" data-quick-edit="Change state to Gujarat">Change State</button>
              <button type="button" class="ai-trace-pill" data-quick-edit="Make it Stage 1 only">Switch to Stage 1</button>
              <button type="button" class="ai-trace-pill" data-quick-edit="Make it Full 5 stages">Switch to 5 Stages</button>
              <button type="button" class="ai-trace-pill" data-focus-form="1">Edit in Form Below</button>
            </div>
          `
        );
        return;
      }

      const quickEditBtn = e.target.closest("[data-quick-edit]");
      if (quickEditBtn) {
        handleMintSupportMessage(quickEditBtn.getAttribute("data-quick-edit"));
        return;
      }

      const focusFormBtn = e.target.closest("[data-focus-form]");
      if (focusFormBtn && mintFormEl) {
        mintFormEl.scrollIntoView({ behavior: "smooth", block: "start" });
        document.getElementById("form-name")?.focus();
      }
    });

    // Keep pendingDraft synced if user edits form fields manually below
    if (mintFormEl) {
      mintFormEl.addEventListener("input", () => {
        if (pendingDraft) {
          pendingDraft = readDraftFromForm();
        }
      });
    }

    window.AgriAIAgents = window.AgriAIAgents || {};
    window.AgriAIAgents.runCopilotPrompt = handleMintSupportMessage;
    window.AgriAIAgents.confirmMintDraft = executeConfirmedMint;
    window.AgriAIAgents.getPendingDraft = () => (pendingDraft ? { ...pendingDraft } : null);
  }

  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
      initHomeAgroAi();
      initMintAgroAi();
    }, 120);
  });
})();
